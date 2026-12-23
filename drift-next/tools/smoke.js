// Does the game run, hold you in, and keep its doors off you? node drift-next/tools/smoke.js     NODE_PATH=$(npm root -g)
//   starts the game as a player would, plays the story by script, walks into walls at 30, 60 and 144 frames a second, opens and
//   shuts every door with you and then somebody in the way, times our own code, and checks the sounds.
//   --only walls,doors,sound,story,boot   --walks N (walls, per frame rate; default 70). Exit 1 on any FAIL.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2),
  val = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d),
  only = val("--only", "") ? val("--only").split(",") : null,
  want = k => !only || only.includes(k);
let failed = 0;
// one line per check, in plain words
const report = (ok, what, more = []) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
  for (const m of more.slice(0, 8)) console.log("        " + m);
  if (more.length > 8) console.log(`        ... ${more.length - 8} more`);
};

// ---------- in the page ----------
// helpers that drive the real loop without drawing: each call of step() is one frame at `fps`
function pageTools() {
  const T = (window.SMOKE = { now: 1000, times: [], draw: window.drawFrame });
  T.quiet = () => {
    window.drawFrame = () => {};
    window.requestAnimationFrame = () => 0;
    if (typeof menuShut === "function") menuShut();
    if (typeof QUEST !== "undefined") QUEST.on = false;
    PLAYING = true;
    frame((T.now += 16));
    // time each part of the loop on its own, to name the slow one
    T.worst = {};
    for (const n of ["bodyStep", "useTick", "sceneTick", "questTick", "hudTick", "useLook", "handsPlace"]) {
      const f = window[n];
      if (typeof f !== "function" || f.timed) continue;
      window[n] = function (...a) {
        const t = performance.now(),
          out = f.apply(this, a),
          d = performance.now() - t;
        if (d > (T.worst[n]?.ms || 0)) T.worst[n] = { ms: d, frame: T.times.length };
        return out;
      };
      window[n].timed = true;
    }
  };
  T.keys = list => {
    for (const k of Object.keys(KEYS)) KEYS[k] = false;
    for (const k of list) KEYS[k] = true;
    if (typeof INPUT !== "undefined") {
      INPUT.f = (KEYS.KeyW ? 1 : 0) - (KEYS.KeyS ? 1 : 0);
      INPUT.s = (KEYS.KeyD ? 1 : 0) - (KEYS.KeyA ? 1 : 0);
      INPUT.run = !!KEYS.ShiftLeft;
      INPUT.low = !!KEYS.KeyC;
    }
  };
  T.lost = []; // where the body stopped being a number
  T.step = fps => {
    const was = [BODY.x, BODY.z],
      t = performance.now();
    frame((T.now += 1000 / fps));
    T.times.push(performance.now() - t);
    if (Number.isFinite(was[0] + was[1]) && !Number.isFinite(BODY.x + BODY.z) && T.lost.length < 3)
      T.lost.push(`your body is lost (not a number) after standing at ${was.map(v => v.toFixed(2))}, yaw ${BODY.yaw}, keys ${Object.keys(KEYS).filter(k => KEYS[k])}, people near: ${bodyPeople().filter(q => q.at && Math.hypot(q.at[0] - was[0], q.at[q.at.length - 1] - was[1]) < 1).map(q => q.id + " " + JSON.stringify(q.at) + " r " + q.r)}`); // prettier-ignore
  };
  T.stand = () => {
    BODY.pose = null;
    PLAYING = true;
    if (typeof ACT !== "undefined" && ACT) useStop();
  };
  // how deep the body is in anything solid at body height (m), and what
  T.depth = (x = BODY.x, z = BODY.z) => {
    let deep = 0;
    const top = BODY.y + lerp(BODY.tall, 1.15, BODY.low);
    for (const s of solidNear(x, z)) {
      if (s[4] <= BODY.y + WALK.stepUp + 0.01 || s[1] >= top - 0.01) continue;
      const d = Math.hypot(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5]));
      deep = Math.max(deep, BODY.r - d);
    }
    return deep;
  };
  // does the straight way from a to b go through something solid?
  T.through = (a, b, y) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.02);
    for (let i = 1; i <= n; i++) {
      const x = lerp(a[0], b[0], i / n),
        z = lerp(a[1], b[1], i / n);
      for (const s of solidNear(x, z, 0.1))
        if (x > s[0] && x < s[3] && z > s[2] && z < s[5] && s[1] < y + 1.5 && s[4] > y + WALK.stepUp + 0.01) return true;
    }
    return false;
  };
  // the ground you can walk to from the spawn, every 15 cm
  T.ground = () => {
    const G = 0.15,
      seen = new Set(),
      out = [],
      [sx, sz] = PLACE.spawn,
      todo = [[0, 0]];
    while (todo.length && out.length < 20000) {
      const [i, k] = todo.pop(),
        key = i * 10000 + k;
      if (seen.has(key)) continue;
      seen.add(key);
      const x = sx + i * G,
        z = sz + k * G;
      BODY.y = 0;
      BODY.low = 0;
      if (T.depth(x, z) > 0.001 || ![...solidNear(x, z)].some(s => s[4] <= 0.32 && s[4] > -0.5 && x >= s[0] && x <= s[3] && z >= s[2] && z <= s[5])) continue; // prettier-ignore
      out.push([x, z]);
      todo.push([i + 1, k], [i - 1, k], [i, k + 1], [i, k - 1]);
    }
    return out;
  };
}
// walk into things from everywhere, at this frame rate: never in, never through, and always able to back out
function walkWalls(fps, walks) {
  const T = SMOKE,
    ground = T.ground(),
    bad = [];
  const at = () => `${BODY.x.toFixed(2)}, ${BODY.z.toFixed(2)}`;
  for (let w = 0; w < walks; w++) {
    const [x, z] = ground[Math.floor(hash(w * 7 + 1) * ground.length)],
      yaw = ((w % 16) / 16) * Math.PI * 2 + hash(w) * 0.3,
      run = w % 3 !== 0,
      low = w % 11 === 5;
    T.stand();
    bodyPlace(x, z, yaw);
    T.keys(["KeyW", ...(run ? ["ShiftLeft"] : []), ...(low ? ["KeyC"] : []), ...(w % 4 === 1 ? ["KeyD"] : [])]);
    let was = [x, z],
      deepest = 0,
      passed = false;
    for (let i = 0; i < fps * 1.6; i++) {
      T.step(fps);
      deepest = Math.max(deepest, T.depth());
      if (T.through(was, [BODY.x, BODY.z], BODY.y)) passed = true;
      was = [BODY.x, BODY.z];
    }
    if (passed) bad.push(`went THROUGH something near ${at()} (from ${x.toFixed(2)}, ${z.toFixed(2)})`);
    else if (deepest > 0.03) bad.push(`sank ${(deepest * 100).toFixed(0)} cm into something near ${at()}`);
    if (BODY.y < -0.6) bad.push(`fell out of the floor near ${at()}`);
    // back out: any of back, left, right must get you away
    const stop = [BODY.x, BODY.z];
    let free = false;
    for (const key of ["KeyS", "KeyA", "KeyD", "KeyW"]) {
      T.keys([key]);
      for (let i = 0; i < fps * 0.6; i++) T.step(fps);
      if (Math.hypot(BODY.x - stop[0], BODY.z - stop[1]) > 0.2) {
        free = true;
        break;
      }
    }
    if (!free) bad.push(`STUCK at ${at()} (walked in from ${x.toFixed(2)}, ${z.toFixed(2)})`);
    T.keys([]);
  }
  return { bad, ground: ground.length };
}
// every door: it works, you can pass, and it never shuts into you or into somebody
function tryDoors(fps) {
  const T = SMOKE,
    bad = [],
    doors = PLACE.movers.filter(m => m.want !== undefined && Number.isFinite(m.shut)); // (a cupboard door swings: no doorway)
  const run = secs => {
    for (let i = 0; i < secs * fps; i++) T.step(fps);
  };
  const set = (d, v) => {
    d.want = v;
  };
  // is the leaf inside a round body at p?
  const cuts = (d, p, r) =>
    d.list.some(b => {
      if (!b.solid) return false;
      const q = [b.a[0] + d.at[0], b.a[2] + d.at[2], b.b[0] + d.at[0], b.b[2] + d.at[2]];
      return Math.hypot(p[0] - clamp(p[0], q[0], q[2]), p[1] - clamp(p[1], q[1], q[3])) < r - 0.03;
    });
  for (const d of doors) {
    const u = d.axis === 2 ? 2 : 0,
      w = 2 - u,
      name = `${d.name || "door"} at ${d.at[0].toFixed(1)}, ${d.at[2].toFixed(1)}`,
      spot = (side, along = d.shut) => (u ? [d.at[w] + side, along] : [along, d.at[w] + side]),
      // a doorway you walk through: not a cupboard door, and not the lift's two leaves
      walkIn = !d.fixed && Math.abs(d.wide) >= 0.7,
      was = { want: d.want, locked: d.locked };
    d.locked = false;
    T.stand();
    bodyPlace(...spot(-0.8), 0);
    T.keys([]);
    set(d, 1);
    run(1.8);
    if (d.open < 0.99) bad.push(`${name}: does not open`);
    const someone = bodyPeople().find(
      q => q.at && !q.hidden && Math.hypot(q.at[0] - spot(0)[0], q.at[q.at.length - 1] - spot(0)[1]) < 1.2,
    );
    if (!walkIn || someone) {
      Object.assign(d, was);
      d.open = d.want;
      d.tick && d.tick(0);
      continue;
    }
    // you in the doorway
    const [x, z] = spot(0);
    bodyPlace(x, z, 0);
    set(d, 0);
    let hit = false;
    for (let i = 0; i < 1.5 * fps; i++) {
      T.step(fps);
      if (cuts(d, [BODY.x, BODY.z], BODY.r)) hit = true;
    }
    if (hit) bad.push(`${name}: shut into you`);
    if (Math.hypot(BODY.x - x, BODY.z - z) > 0.3) bad.push(`${name}: threw you out of the doorway`);
    // somebody else in the doorway
    bodyPlace(...spot(-1.5, d.shut + 1.2), 0);
    set(d, 1);
    run(1.2);
    const who = { id: "smoke", at: [x, 0, z], yaw: 0, r: 0.24, head: () => [x, 1.6, z] };
    let cut = false;
    const list = typeof PEOPLE !== "undefined" ? PEOPLE : null;
    if (list) {
      list.push(who);
      set(d, 0);
      for (let i = 0; i < 1.5 * fps; i++) {
        T.step(fps);
        if (cuts(d, [x, z], 0.24)) cut = true;
      }
      list.splice(list.indexOf(who), 1);
      if (cut) bad.push(`${name}: shut into a person`);
    }
    bodyPlace(...spot(-1.5, d.shut + 1.2), 0);
    set(d, 0);
    run(1.6);
    if (d.open > 0.01) bad.push(`${name}: does not shut again`);
    // walk through, open; and not through, shut
    const face = side => (u ? (side < 0 ? 0 : Math.PI) : side < 0 ? Math.PI / 2 : -Math.PI / 2);
    for (const open of [1, 0])
      for (const side of [-1, 1]) {
        set(d, open);
        run(1.6);
        const from = spot(side * 0.75);
        bodyPlace(from[0], from[1], face(side));
        if (T.depth() > 0.01) continue; // no room to stand on that side (a lift shaft, the void)
        T.keys(["KeyW"]);
        run(1.3);
        T.keys([]);
        const now = (u ? BODY.x : BODY.z) - d.at[w];
        if (open && now * side > -0.3) bad.push(`${name}: cannot walk through it open (from side ${side})`);
        if (!open && now * side < 0) bad.push(`${name}: walked through it shut (from side ${side})`);
      }
    Object.assign(d, was);
    d.open = d.want;
    d.tick && d.tick(0);
  }
  return { bad, n: doors.length, people: typeof PEOPLE !== "undefined" };
}

// ---------- outside ----------
(async () => {
  const t0 = Date.now();
  const browser = await chromium.launch({
    args: [
      "--use-gl=angle",
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
      "--autoplay-policy=no-user-gesture-required",
    ],
  });
  const errors = [];
  let pages = 0;
  const page = async () => {
    const n = ++pages,
      p = await browser.newPage({ viewport: { width: 480, height: 270 } });
    p.on("pageerror", e =>
      errors.push(
        e.message +
          "  " +
          (e.stack || "")
            .split("\n")
            .find(l => /file:/.test(l))
            ?.trim(),
      ),
    );
    p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GroupMarker|swiftshader/i.test(m.text()) && errors.push(m.text().slice(0, 200))); // prettier-ignore
    await p.goto("file://" + path.join(ROOT, "index.html"));
    await p.addScriptTag({ content: [pageTools, walkWalls, tryDoors, playStory].map(String).join("\n") + "\npageTools();" });
    return p;
  };

  // boot: as a player would
  const p = await page();
  if (want("boot")) {
    const ok = await p.evaluate(() => typeof PLACE !== "undefined" && !!PLACE && PLACE.rooms.length > 0);
    await p.mouse.click(240, 135);
    await p.waitForTimeout(1500);
    const s = await p.evaluate(() => ({ frames: FRAMES.length, sound: AC ? AC.state : "none" }));
    report(ok && s.frames > 2, `the game starts and draws (${s.frames} frames in 1.5 s, sound ${s.sound})`);
  }
  await p.evaluate(() => SMOKE.quiet());

  if (want("walls")) {
    const walks = +val("--walks", 70);
    for (const fps of [30, 60, 144]) {
      const r = await p.evaluate(([f, n]) => walkWalls(f, n), [fps, walks]);
      report(
        !r.bad.length,
        `walls at ${fps} frames a second: ${walks} walks over ${r.ground} spots, never in, through or stuck`,
        r.bad,
      );
    }
  }
  if (want("doors")) {
    const r = await p.evaluate(() => tryDoors(60));
    report(!r.bad.length, `${r.n} doors open, shut, let you pass, never shut into you${r.people ? " or a person" : ""}`, r.bad);
  }
  if (want("walls") || want("doors")) {
    const t = await p.evaluate(() => {
      const a = SMOKE.times.slice(5).sort((x, y) => x - y);
      const worst = Object.entries(SMOKE.worst || {})
        .filter(([, w]) => w.ms > 2)
        .sort((a, b) => b[1].ms - a[1].ms)
        .map(([n, w]) => `${n} took ${w.ms.toFixed(1)} ms once (frame ${w.frame})`);
      return a.length
        ? {
            max: a[a.length - 1],
            p50: a[a.length >> 1],
            p90: a[Math.floor(a.length * 0.9)],
            p99: a[Math.floor(a.length * 0.99)],
            p999: a[Math.floor(a.length * 0.999)],
            n: a.length,
            worst,
          }
        : null;
    });
    // (long frames here are mostly memory sweeps and other programs: they are told, the pass is on 9 frames of 10)
    const load = require("os").loadavg()[0],
      busy = load > require("os").cpus().length ? ` [machine busy, load ${load.toFixed(0)}: long times are too high]` : "";
    if (t) report(t.p90 < 2, `our own work in a frame, drawing aside: half under ${t.p50.toFixed(2)} ms, 9 of 10 under ${t.p90.toFixed(2)}, 99 of 100 under ${t.p99.toFixed(1)}, longest ${t.max.toFixed(1)} ms (${t.n} frames)${busy}`, t.worst); // prettier-ignore
  }

  const lost = await p.evaluate(() => SMOKE.lost);
  if (want("walls") || want("doors")) report(!lost.length, "your body never gets lost while walking and working doors", lost);
  if (want("sound")) {
    const m = await p.evaluate(() => soundMeasure());
    const bad = Object.entries(m)
      .filter(([, v]) => !(v.peak > 0.02 && v.peak <= 0.6 && v.onset < 0.01 && v.tail < 0.001))
      .map(([k, v]) => `${k}: ${JSON.stringify(v)}`);
    const loud = Math.max(...Object.values(m).map(v => v.peak));
    report(!bad.length, `${Object.keys(m).length} sounds: all heard, loudest peak ${loud}, none clicks at start or end`, bad);
    const known = await p.evaluate(() => [...Object.keys(SFX), "talk"]);
    const used = new Set();
    for (const dir of ["js", "content"])
      for (const f of fs.readdirSync(path.join(ROOT, dir)))
        for (const x of fs.readFileSync(path.join(ROOT, dir, f), "utf8").matchAll(/\bsfx\(([^;\n]*?)(?:,|\))/g))
          for (const q of x[1].matchAll(/(?<![=!]== )"([A-Za-z]+)"/g)) used.add(q[1]);
    const missing = [...used].filter(n => !known.includes(n));
    report(!missing.length, `every sound the game asks for has a recipe (${used.size} names)`, missing);
    const live = await p.evaluate(() => {
      soundStart();
      const names = [...Object.keys(SFX), "nothing-by-this-name"];
      const t = performance.now();
      for (const n of names) sfx(n, [BODY.x + 3, 1, BODY.z], 1);
      voiceSay("Who is at the door?", [BODY.x + 2, 1.6, BODY.z], "old", "smoke");
      const each = (performance.now() - t) / (names.length + 1);
      soundTick();
      const took = [];
      for (let i = 0; i < 40; i++) {
        const a = performance.now();
        soundTick();
        took.push(performance.now() - a);
      }
      const tick = took.sort((a, b) => a - b)[36]; // 9 of 10
      return { each, tick };
    });
    report(live.each < 2 && live.tick < 2, `starting a sound takes ${live.each.toFixed(2)} ms, the room sound's tick ${live.tick.toFixed(2)} ms (9 of 10)`); // prettier-ignore
  }

  if (want("story")) {
    const fresh = await page(); // (the tests above have left doors and people anyhow)
    await fresh.evaluate(() => SMOKE.quiet());
    await story(fresh, report);
  }

  report(!errors.length, "no errors or warnings from the page", [...new Set(errors)]);
  console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(2);
});

// the story by script, from waking to the end card, walking the whole way as a player would
async function story(p, report) {
  const there = await p.evaluate(() => typeof STORY !== "undefined" && typeof playFresh === "function" && STORY.length > 0);
  if (!there) return console.log("SKIP  story: the steps are not in 15-quest.js yet");
  const r = await p.evaluate(() => playStory());
  report(r.ok, r.ok ? `the story plays from waking to the end card (${r.secs} s of game, ${r.walked} m walked)` : `the story stops at "${r.step}": ${r.why}`, r.log); // prettier-ignore
}
// in the page
function playStory() {
  const T = SMOKE,
    log = [];
  let frames = 0,
    walked = 0;
  const step = () => {
    const x = BODY.x,
      z = BODY.z;
    T.step(60);
    frames++;
    walked += Math.hypot(BODY.x - x, BODY.z - z);
  };
  const until = (what, secs, cond) => {
    for (let i = 0; i < secs * 60; i++) {
      if (cond()) return true;
      step();
    }
    if (cond()) return true;
    throw new Error(`waited ${secs} s for ${what}`);
  };
  const wait = secs => {
    for (let i = 0; i < secs * 60; i++) step();
  };
  // a way over the floor to within `tol` of (x, z), then walk it
  const walkTo = (x, z, tol, what) => {
    // people walk about: when somebody is in the way, wait for them
    for (let tries = 0; ; tries++) {
      try {
        return walkOnce(x, z, tol, what);
      } catch (e) {
        T.keys([]);
        if (tries >= 6) throw e;
        wait(3);
      }
    }
  };
  const walkOnce = (x, z, tol, what) => {
    const G = 0.1,
      sx = BODY.x,
      sz = BODY.z,
      from = new Map([[0, null]]),
      todo = [[0, 0]];
    let end = null,
      best = 1e9;
    for (let h = 0; h < todo.length && h < 60000 && !end; h++) {
      const [i, k] = todo[h];
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ]) {
        // prettier-ignore
        const n = [i + a, k + b],
          key = n[0] * 100000 + n[1],
          px = sx + n[0] * G,
          pz = sz + n[1] * G;
        if (from.has(key) || T.depth(px, pz) > 0.004) continue;
        if (bodyPeople().some(q => q.at && !q.hidden && Math.hypot(px - q.at[0], pz - q.at[q.at.length - 1]) < BODY.r + (q.r || 0.24))) continue; // prettier-ignore
        from.set(key, i * 100000 + k);
        todo.push(n);
        const d = Math.hypot(px - x, pz - z);
        best = Math.min(best, d);
        if (d <= tol) {
          end = key;
          break;
        }
      }
    }
    if (end === null) throw new Error(`no way to ${what} at ${x.toFixed(1)}, ${z.toFixed(1)} from ${sx.toFixed(1)}, ${sz.toFixed(1)} (nearest ${best.toFixed(2)} m)`); // prettier-ignore
    const path = [];
    for (let k = end; k !== null && k !== 0; k = from.get(k)) {
      const n = Math.round(k / 100000);
      path.unshift([sx + n * G, sz + (k - n * 100000) * G]);
    }
    for (let j = 0; j < path.length; j += 3) {
      const [px, pz] = path[Math.min(path.length - 1, j + 2)];
      let n = 0;
      while (Math.hypot(px - BODY.x, pz - BODY.z) > 0.08) {
        BODY.yaw = Math.atan2(pz - BODY.z, px - BODY.x);
        BODY.pitch = 0;
        T.keys(["KeyW"]);
        step();
        if (++n > 180) {
          T.keys([]);
          if (Math.hypot(px - BODY.x, pz - BODY.z) < 0.3) break;
          throw new Error(`stuck on the way to ${what} at ${BODY.x.toFixed(2)}, ${BODY.z.toFixed(2)}`);
        }
      }
    }
    T.keys([]);
    wait(0.3);
  };
  // turn to a point and press use, stepping nearer if it is not offered
  const useAt = (point, what) => {
    const at = () => (typeof point === "function" ? point() : point);
    for (let tries = 0; tries < 3; tries++) {
      PLAYTEST.look(...at());
      step();
      if (USE && USE.say()) {
        const words = USE.say();
        usePress();
        log.push(`${what}: "${words}"`);
        return wait(0.2);
      }
      T.keys(["KeyW"]);
      wait(0.15);
      T.keys([]);
      wait(0.3);
    }
    throw new Error(`nothing offered when looking at ${what} (${at().map(v => v.toFixed(2)).join(", ")}) from ${BODY.x.toFixed(2)}, ${BODY.z.toFixed(2)}`); // prettier-ignore
  };
  const front = (o, far = 0.65) => [o.at[0] + (o.n?.[0] || 0) * far, o.at[2] + (o.n?.[2] || 0) * far];
  const is = id => QUEST.step === id;
  try {
    playFresh();
    wait(1);
    if (!is("wake")) throw new Error("a new game does not begin with waking");
    wait(9);
    PLAYTEST.use();
    until("getting out of bed", 8, () => is("dress"));
    const L = spot("locker");
    walkTo(...front(L), 0.3, "the locker");
    if (L.door) {
      useAt(val(L.at), "the locker");
      until("the locker door", 4, () => L.door.open > 0.9);
    }
    useAt(val(L.hang) || val(L.at), "your clothes");
    until("being dressed", 9, () => is("knock") || is("hob"));
    wait(2);
    const D = spot("doorCell"),
      u = PLACE.uses.find(q => q.door === D),
      side = Math.sign(BODY.z - D.at[2]) || 1;
    if (is("knock")) {
      walkTo(D.shut, D.at[2] + side * 0.9, 0.25, "your door");
      useAt(() => val(u.at), "your door");
    }
    until("Hob at the open door", 12, () => is("hob") || is("lift"));
    for (let i = 0; i < 40 && is("hob"); i++) {
      until("Hob to go on talking", 30, () => (TALK.on && TALK.ready) || !is("hob"));
      if (TALK.on) {
        talkPick(0);
        wait(0.1);
      }
    }
    until("Hob to leave", 15, () => is("lift"));
    const lift = spot("lift");
    wait(3);
    walkTo(...front(lift.call), 0.3, "the lift button");
    useAt(val(lift.call.at), "the lift button");
    until("the lift doors", 8, () => lift.doors.every(d => d.open > 0.95));
    const b = lift.box;
    walkTo((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0.35, "the lift car");
    until("being in the lift", 4, () => is("car"));
    walkTo(...front(lift.panel, 0.55), 0.3, "the lift panel");
    useAt(val(lift.panel.at), "the panel");
    until("the ride and the end card", 25, () => HUD.end);
    return { ok: true, secs: Math.round(frames / 60), walked: Math.round(walked), log: [] };
  } catch (e) {
    T.keys([]);
    return { ok: false, step: QUEST.step, why: e.message, log };
  }
}

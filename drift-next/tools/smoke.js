// Does the game run, hold you in, and keep its doors off you? node drift-next/tools/smoke.js     NODE_PATH=$(npm root -g)
//   starts the game as a player would, plays the story by script (every talk choice, save and go on, start over from the end
//   card, storage refused), walks into walls at 30, 60 and 144 frames a second, opens and shuts every door with you and then
//   somebody in the way, times our own code and counts the memory it makes, renders the sounds, and checks that what you see
//   in a scene is heard in the same moment.
//   --only boot,perf,walls,doors,sound,scenes,story   --walks N (walls, per frame rate; default 70). Exit 1 on any FAIL.
require("./fast.js"); // (draws five times faster here)
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const ROOT = path.resolve(__dirname, "..");
const args = process.argv.slice(2),
  val = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d),
  only = val("--only", "") ? val("--only").split(",") : null,
  want = k => !only || only.includes(k);
const SHOW = +val("--show", 8); // (how many lines under a check)
let failed = 0;
// one line per check, in plain words
const report = (ok, what, more = []) => {
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
  for (const m of more.slice(0, SHOW)) console.log("        " + m);
  if (more.length > SHOW) console.log(`        ... ${more.length - SHOW} more`);
};

// ---------- in the page ----------
// helpers that drive the real loop without drawing: each call of step() is one frame at `fps`
function pageTools() {
  const T = (window.SMOKE = { now: 1000, times: [], draw: window.drawFrame });
  // stop the page's own clock and drawing; `menu` true leaves the start menu up, to be clicked
  T.quiet = menu => {
    window.drawFrame = () => {};
    window.requestAnimationFrame = () => 0;
    if (!menu) {
      if (typeof WHO !== "undefined" && WHO.on) whoShut(false); // (boot's click opened the mirror, and it holds you)
      menuShut();
      QUEST.on = false;
      PLAYING = true;
    }
    frame((T.now += 16));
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
  const tools = [pageTools, walkWalls, tryDoors, playStory, clickRow, gameState, timedRun, sceneSounds].map(String).join("\n") + "\npageTools();"; // prettier-ignore
  let pages = 0;
  const page = async first => {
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
    if (first) await p.addInitScript(first);
    await p.goto("file://" + path.join(ROOT, "index.html"));
    await p.addScriptTag({ content: tools });
    return p;
  };
  // after a reload, or to stop a page's own clock: the helpers, then quiet
  const ready = async (p, quiet) => {
    if (!(await p.evaluate(() => typeof SMOKE !== "undefined"))) await p.addScriptTag({ content: tools });
    await p.evaluate(menu => SMOKE.quiet(menu), !quiet);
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
  const lost = await p.evaluate(() => SMOKE.lost);
  if (want("walls") || want("doors")) report(!lost.length, "your body never gets lost while walking and working doors", lost);
  if (want("sound")) {
    const m = await p.evaluate(() => soundMeasure());
    const loops = ["hum", "buzz", "busy"],
      one = Object.entries(m).filter(([k]) => !loops.includes(k)),
      bad = one.filter(([, v]) => !(v.peak > 0.02 && v.peak <= 0.6 && v.onset < 0.01 && v.tail < 0.001)).map(([k, v]) => `${k}: ${JSON.stringify(v)}`); // prettier-ignore
    report(
      !bad.length,
      `${one.length} sounds: all heard, loudest peak ${Math.max(...one.map(([, v]) => v.peak))}, none clicks at start or end`,
      bad,
    );
    const { hum, buzz, busy, step } = m;
    report(hum.loud <= step.loud - 8 && buzz.loud <= step.loud - 8 && busy.peak <= 0.9 && busy.onset < 0.01,
      `loudness (dB, loudest quarter second): step ${step.loud}, hum ${hum.loud}, lamp buzz ${buzz.loud}, a busy moment ${busy.loud} with peak ${busy.peak}`); // prettier-ignore
    const known = await p.evaluate(() => [...Object.keys(SFX), "talk"]);
    const used = new Set();
    for (const dir of ["js", "content"])
      for (const f of fs.readdirSync(path.join(ROOT, dir)).filter(f => f.endsWith(".js")))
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

  if (want("scenes")) {
    const q = await page();
    await ready(q, true);
    const r = await q.evaluate(() => sceneSounds(240));
    report(!r.miss.length, `what you see in a scene is heard with it (${Object.entries(r.count).map(([k, n]) => `${n}x ${k}`).join(", ")})`, r.miss); // prettier-ignore
    await q.close();
  }
  if (want("perf")) await perf(page, ready);
  if (want("story")) await stories(page, ready);
  report(!errors.length, "no errors or warnings from the page", [...new Set(errors)]);
  console.log(`(${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => {
  console.error(e);
  process.exit(2);
});

// ---------- the story, in the page ----------
// from where the game is (or a new one) to the end card (after the first fight in space, which is not fought here), walking the whole way. o: { on: go on, not anew; until: stop at a step;
// pick: which talk choice to click }
function playStory(o = {}) {
  const pick = o.pick || 0,
    chose = [],
    offered = [];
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
        log.push(`${what}: "${words}" (you ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)})`);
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
  const done = () => ({
    ok: true,
    secs: Math.round(frames / 60),
    walked: Math.round(walked),
    chose,
    offered,
    step: QUEST.step,
    log: [],
  });
  const stop = () => o.until && is(o.until);
  try {
    if (!o.on) playFresh();
    wait(1);
    if (is("dress")) {
      // you are up in your pajamas: the front door waits, your clothes hang in the locker
      if (HANDS.wear !== "night" || QUEST.dressed) throw new Error("you do not begin in your night clothes");
      walkTo(12.9, 8.2, 0.3, "the washroom's door");
      walkTo(spot("locker").stand[0], spot("locker").stand[1], 0.3, "the locker");
      useAt(() => val(spot("locker").at), "the locker's door");
      wait(1.5);
      useAt(() => val(spot("locker").hang), "your clothes");
      until("you are dressed", 12, () => is("knock"));
      if (HANDS.wear !== "day") throw new Error("dressed, and still in night clothes");
    }
    if (stop()) return done();
    if (is("knock") || is("hob")) {
      wait(2);
      const D = spot("doorCell"),
        u = PLACE.uses.find(q => q.door === D),
        side = Math.sign(BODY.z - D.at[2]) || 1;
      if (is("knock") && !D.want) {
        walkTo(D.shut, D.at[2] + side * 0.9, 0.25, "your door");
        useAt(() => val(u.at), "your door");
      }
      until("Hob at the open door", 20, () => is("hob") || is("lift"));
      for (let i = 0; i < 40 && is("hob"); i++) {
        until("Hob to go on talking", 30, () => (TALK.on && TALK.ready) || !is("hob"));
        if (!TALK.on) continue;
        const rows = [...document.querySelectorAll("#opts button")];
        if (!rows.length) talkPick(0);
        else {
          const names = rows.map(b => `${TALK.node}: ${b.textContent.replace(/^\d\W*/, "").trim()}`),
            k = Math.min(pick, rows.length - 1);
          offered.push(...names);
          chose.push(names[k]);
          rows[k].click();
        }
        wait(0.2);
      }
      until("Hob to leave", 15, () => is("lift"));
      wait(3);
      if (!fact("row.hob") || !(QUEST.cells >= 0)) throw new Error(`after Hob: ${fact("row.hob")}, ${QUEST.cells} cells`); // (every answer: tools/choices.js)
    }
    if (stop()) return done();
    const go = (...pts) => {
      for (const [x, z] of pts) if (PLAYTEST.walk(x, z) !== true && !HUD.end) throw new Error(`stuck in ${PLACE.id} on the way to ${x}, ${z} at ${BODY.x.toFixed(1)}, ${BODY.y.toFixed(1)}, ${BODY.z.toFixed(1)}`); // prettier-ignore
    };
    const door = d => () => val(PLACE.uses.find(u => u.door === PLACE.doors[d]).at);
    // his questions, then "come back with a gun"; the gun on his table, and he comes along (every answer: tools/choices.js)
    const hear = step => {
      until("the man to speak", 75, () => TALK.on);
      for (let i = 0; i < 40 && is(step); i++) {
        until("the man to go on talking", 30, () => (TALK.on && TALK.ready) || !is(step));
        const O = TALK.on ? TALK.opts.filter(o => !/^(Get up and|Give me a|No\. Find)/.test(o[0])) : [];
        if (TALK.on) talkPick(TALK.opts.indexOf(O[Math.min(pick, O.length - 1)]));
        wait(0.2);
      }
    };
    const toWell = () => {
        go([3.4, 7.3], [2.2, 7.8]);
        if (!LOCK.on && !PLACE.doors.street.want) useAt(door("street"), "the bar's door");
        wait(1.2);
        go([2.1, 10.5]);
        if (!LOCK.on && !PLACE.doors.stair.want) useAt(door("stair"), "the porch's door to the Well");
        until("the Well", 15, () => PLACE.id === "well" && PLACE.doors.stair.open > 0.9);
        go([2.1, 13], [4.8, 12.9], [4.8, 1.8]);
        if (!PLACE.movers.find(m => m.name === "bigA").want) useAt([5.76, 1.2, 1.78], "the big door from inside");
        wait(2.4);
        go([8, 1.8]);
      },
      toBar = () => {
        go([7.1, 1.7]);
        if (!PLACE.movers.find(m => m.name === "bigA").want) useAt([6, 1.2, 1.78], "the big door");
        wait(2.4);
        go([4.8, 1.8], [4.8, 12.9], [2.2, 13]);
        if (!LOCK.on && !PLACE.doors.stair.want) useAt(door("stair"), "the stair door");
        wait(1.2);
        go([2.1, 10.3]);
        if (!LOCK.on && !PLACE.doors.street.want) useAt(door("street"), "the porch's other door");
        until("the bar", 12, () => is("show") && PLACE.id === "bar" && PLACE.doors.street.open > 0.9);
        go([2.1, 8.2], [4.1, 7.1]);
      };
    if (!is("gun")) {
    const lift = spot("lift");
    if (is("lift")) {
      walkTo(...front(lift.call), 0.3, "the lift button");
      useAt(val(lift.call.at), "the lift button");
      until("the lift doors", 8, () => lift.doors.every(d => d.open > 0.95));
      const b = lift.box;
      walkTo((b[0] + b[2]) / 2, (b[1] + b[3]) / 2, 0.35, "the lift car");
      until("being in the lift", 4, () => is("car"));
    }
    if (stop()) return done();
    walkTo(...front(lift.panel, 0.55), 0.3, "the lift panel");
    useAt(val(lift.panel.at), "the panel");
    until("the ride down to the Well", 45, () => is("well"));
    log.push("out of the lift, and down both flights to the bar");
    go([50, 1.7], [31.2, 1.7], [24.4, 0.6], [7.1, 1.7]);
    useAt([6, 1.2, 1.78], "the big door");
    wait(2.4);
    log.push("through the passage to the porch, and into the bar");
    go([4.8, 1.8], [4.8, 12.9], [2.2, 13]);
    if (!LOCK.on && !PLACE.doors.stair.want) useAt(door("stair"), "the stair door");
    wait(1.2);
    go([2.1, 10.3]);
    if (!LOCK.on && !PLACE.doors.street.want) useAt(door("street"), "the porch's other door");
    until("the bar", 12, () => (is("wait") || is("bar")) && PLACE.doors.street.open > 0.9);
    go([2.1, 8.2], [4.1, 7.1]);
    if (o.back) {
      // turn round, and all the way back to Berth Row
      go([2.2, 7.8]);
      if (!LOCK.on && !PLACE.doors.street.want) useAt(door("street"), "the bar's door");
      wait(1.2);
      go([2.1, 10.4]);
      if (!LOCK.on && !PLACE.doors.stair.want) useAt(door("stair"), "the porch's door to the Well");
      until("the Well", 12, () => PLACE.id === "well" && PLACE.doors.stair.open > 0.9);
      go([2.1, 13], [4.8, 12.9], [4.8, 1.8]);
      if (!PLACE.movers.find(m => m.name === "bigA").want) useAt([5.76, 1.2, 1.78], "the big door from inside");
      wait(2.4);
      go([8, 1.8], [24.4, 0.6], [31.2, 1.7], [50, 1.7], [57.4, 1.75]);
      useAt(() => PLACE.lift.panel.at, "the panel in the car");
      until("Berth Row again", 50, () => PLACE.id === "berth-row" && spot("lift").doors.every(d => d.open > 0.9));
      go([52, 1.7]);
      return done();
    }
    useAt(() => spot("man").chair.at, "the chair");
    hear("test");
    until("being sent for a gun", 8, () => is("gun") && !BODY.pose);
    }
    if (stop()) return done();
    // the gun (content/grand/tamo.js): the marker goes with what you were told; Brakka, Tamo, the lever, one way down, up with it, and back
    const said = words => {
        until(`somebody to talk to about "${words}"`, 25, () => TALK.on);
        for (let i = 0; i < 40; i++) {
          until("the next answer", 30, () => TALK.on && TALK.ready);
          const k = TALK.opts.findIndex(o => o[0].startsWith(words));
          if (TALK.opts.length > 4) throw new Error("more than three answers and a way out: " + TALK.opts.map(o => o[0]).join(" / "));
          if (k < 0) throw new Error(`no answer "${words}": ${TALK.opts.map(o => o[0]).join(" / ")}`);
          return (talkPick(k), wait(0.2));
        }
      },
      row = name => () => val(PLACE.uses.find(u => u.name === name && val(u.say)).at),
      task = r => r.test(HUD.line) || fail(`the task says "${HUD.line}", not ${r}`),
      fail = why => {
        throw new Error(why);
      };
    wait(0.5);
    if (!questMark()) fail("you are to get a gun, and there is no marker");
    task(/gun/);
    const K = choiceWho("keeper");
    walkTo(K.pos[0], K.pos[2], 1.75, "Brakka");
    wait(0.5);
    useAt(() => K.neck.p, "Brakka");
    said("I need a gun");
    said("Nothing");
    until("the end of the talk", 6, () => !TALK.on);
    if (!fact("story.asked.keeper") || !fact("story.knows.pawn")) fail("she told you, and you don't know it");
    task(/ask Tamo/);
    toWell();
    go([11.1, -4.9], [11.1, -6.9], [14.2, -7.0], [16.2, -7.6], [21.7, -8.4], [23.6, -10.8]);
    const mark = questMark();
    if (!mark || Math.hypot(mark[0] - 24, mark[2] + 11.75) > 1.5) fail("the marker is not at Tamo's counter: " + mark);
    until("Tamo at his counter", 60, () => PLACE.uses.some(u => u.name === "Tamo" && val(u.say)));
    useAt(row("Tamo"), "Tamo");
    said("I need a gun");
    // paid for (coming by the money: tools/journey.js), or with the letter from his store (tools/heist.js plays the ways down there)
    if (pick) factSet("heist.letter", true);
    else QUEST.cells = Math.max(QUEST.cells, 30);
    said("Let me think");
    until("the end of that talk", 9, () => !TALK.on);
    task(/Get the gun/);
    useAt(row("Tamo"), "Tamo, again");
    said(pick ? "I found this letter" : "Here are thirty");
    until("the deal", 9, () => fact("tamo.won"));
    wait(0.2);
    task(/coming up/);
    if (is("show")) fail("the story thinks you have the gun already");
    until("the gun on the counter", 60, () => SCENES.items.tackgun.show && !SCENES.items.tackgun.by);
    wait(1);
    useAt(() => [23.14, 1.02, -11.81], "your gun");
    until("the way back to him", 6, () => is("show"));
    if (!gearHas("tack") || fact("heist.gun") !== (pick ? "secret" : "bought")) fail(`you have ${storyGun() || "no gun"}, by ${fact("heist.gun")}`);
    go([21.7, -8.4], [16.2, -7.6], [14.2, -7.0], [11.1, -6.9], [11.1, -4.9]);
    log.push("the gun, and back to the bar");
    toBar();
    useAt(() => spot("man").chair.at, "the chair, with a gun");
    hear("lay");
    until("both of you up from the table", 12, () => is("docks") && !BODY.pose && WITH.up);
    // he walks with you: measured every tick from here on (he is never before you while you walk, never jumps, keeps up)
    const M = (o.man = { n: 0, front: 0, far: 0, jump: 0 }),
      old = mateTick;
    let was = null, turned = 0, yaw = 0; // prettier-ignore
    mateTick = dt => {
      old(dt);
      const m = MATE.p,
        x = m.pos[0] - BODY.x,
        z = m.pos[2] - BODY.z,
        d = Math.hypot(x, z);
      turned = Math.abs(turnTo(yaw, BODY.yaw)) > 0.015 ? 0.8 : turned - dt; // (you turning round at him is not him getting in your way)
      yaw = BODY.yaw;
      M.n++;
      if (Math.hypot(BODY.vx, BODY.vz) > 0.5 && Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))) < 0.6 && d < 4 && turned < 0) M.front++;
      M.far = Math.max(M.far, d);
      // (from one place to the next your own spot moves on as well: he is measured from you)
      const j = was ? Math.hypot(x - was[0], z - was[1]) : 0;
      if (j > M.jump) ((M.jump = j), (M.where = `${PLACE.id} ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}`));
      was = [x, z];
    };
    log.push("back through the porch and the passage with him, and over the plaza to the docks' door");
    go([3.4, 7.3], [2.2, 7.8]);
    if (!LOCK.on && !PLACE.doors.street.want) useAt(door("street"), "the bar's door");
    wait(1.2);
    go([2.1, 10.5]);
    if (!LOCK.on && !PLACE.doors.stair.want) useAt(door("stair"), "the porch's door to the Well");
    until("the Well with him", 15, () => PLACE.id === "well" && PLACE.doors.stair.open > 0.9);
    go([2.1, 13], [4.8, 12.9], [4.8, 1.8]);
    if (!PLACE.movers.find(m => m.name === "bigA").want) useAt([5.76, 1.2, 1.78], "the big door from inside");
    wait(2.4);
    go([8, 1.8], [22, -3.15], [31, -3.15]);
    if (!LOCK.on && !PLACE.doors.dock.want) useAt(door("dock"), "the door to the docks");
    wait(1.2);
    go([36.4, -3.15]);
    if (!LOCK.on && PLACE.id === "well" && !PLACE.doors.quay.want) useAt(door("quay"), "the lock's other door");
    until("the docks", 20, () => PLACE.id === "docks" && PLACE.doors.quay.open > 0.9);
    log.push("over the quay, past the gate, aboard");
    go([-45, 13.5], [-33.2, 13.2]);
    until("the gate's bar to go up", 12, () => PLACE.bar.up > 0.95);
    go([-26, 12.8], [-8, 11.5], [-3.3, 9.6], [-3.3, 1], [-2.4, -0.3]);
    until("him aboard", 15, () => is("board"));
    if (stop()) return done();
    wait(3);
    go([-3.2, 0.9]);
    useAt(door("hatch"), "the hatch");
    until("the ship in space", 25, () => PLACE.id === "lane");
    mateTick = old;
    if (M.front > M.n * 0.01) throw new Error(`walking with you he was before you in ${M.front} of ${M.n} ticks`);
    if (M.jump > 0.15 || M.far > 6) throw new Error(`he jumped ${M.jump.toFixed(2)} m (${M.where}), and was ${M.far.toFixed(1)} m away at most`);
    log.push("the helm, and out");
    const helm = PLACE.uses.find(u => u.say && !(u.off && u.off()) && u.say() === "Take the helm");
    if (!helm) throw new Error("the helm is not offered");
    helm.go();
    until("the clamps to let go", 20, () => HELM.away.k !== "berth");
    T.keys(["KeyW"]);
    until("the way out of the bay", 30, () => HELM.away.k !== "free");
    T.keys(["KeyW", "ShiftLeft"]);
    wait(0.1);
    T.keys(["KeyW"]);
    until("the end of the lane, and his talk (js/39b-fall.js)", 120, () => (TALK.on && TALK.ready && (T.keys([]), talkPick(TALK.opts.length - 1)), is("cross") && !TALK.on && fact("cross.talked")));
    T.keys([]);
    // (the crossing has a test of its own, tools/grand-cross.js: here only its last watch, the marks on the glass)
    crossTry("marks");
    if (!HELM.on) helmSit();
    until("the marks on the glass, then the fight", 40, () => is("raid"));
    until("the first raider", 8, () => RAIDERS.some(e => e.on));
    HELM.won = HELM.t; // (the fight itself is tested by tools/flight.js)
    until("the end card, or what comes after the fight", 12, () => HUD.end || /^ad-/.test(QUEST.step));
    if (!HUD.end) questGo("end"); // (js/39-adrift.js goes on from here; it has a test of its own)
    until("the end card", 12, () => HUD.end);
    return done();
  } catch (e) {
    T.keys([]);
    return { ok: false, step: QUEST.step, why: e.message + (/undefined|null/.test(e.message) ? " " + e.stack.split("\n").slice(1, 4).join(" ") : ""), log, chose, offered };
  }
}

// click a row of the menu that is up, by how it starts
function clickRow(words) {
  const b = [...document.querySelectorAll("#mrows button")].find(b => b.textContent.startsWith(words));
  if (!b || el("mrows").closest("[hidden]")) return false;
  b.click();
  if (typeof WHO !== "undefined" && WHO.on) whoShut(); // (the character builder: go on as you are)
  return true;
}
// what should be the same after a save, or after starting over
function gameState() {
  return {
    step: QUEST.step,
    cells: QUEST.cells,
    dressed: QUEST.dressed,
    at: [BODY.x, BODY.z].map(v => +v.toFixed(1)).join(),
    doors: PLACE.movers
      .filter(m => m.want !== undefined)
      .map(d => `${d.name}${d.want ? " open" : ""}${d.locked ? " locked" : ""}`)
      .join(),
    hidden: PLACE.movers.filter(m => m.name === "clothes").map(m => !!m.hidden).join(), // prettier-ignore
  };
}
// the ways in which two states differ
const differ = (a, b) =>
  Object.keys(a)
    .filter(k => a[k] !== b[k])
    .map(k => {
      if (k !== "doors") return `${k}: ${a[k]} before, ${b[k]} after`;
      const x = a[k].split(","),
        y = b[k].split(",");
      return "doors: " + x.map((v, i) => (v !== y[i] ? `${v} before, ${y[i]} after` : "")).filter(Boolean).join("; "); // prettier-ignore
    });

// every way through the game: both talk choices, save and go on, start over from the end card, storage refused
async function stories(page, ready) {
  const why = r => (r.ok ? [] : [`stops at "${r.step}": ${r.why}`, ...r.log]);
  // 1: the whole way, first choices; then start over from the end card and go again, last choices
  let p = await page();
  await ready(p);
  const fresh = await p.evaluate(() => ((OPENING.off = true), clickRow("Start"), SMOKE.step(60), gameState()));
  const a = await p.evaluate(() => playStory({ on: true, pick: 0 }));
  report(a.ok, a.ok ? `the story plays from the mirror to the end card (${a.secs} s of game, ${a.walked} m walked)` : "the story does not play through", why(a)); // prettier-ignore
  const r2 = await page();
  await ready(r2);
  const back = await r2.evaluate(() => ((OPENING.off = true), clickRow("Start"), playStory({ on: true, back: true })));
  report(back.ok, "from the bar back through the Well and up to Berth Row", why(back));
  await r2.close();
  const again = await p.evaluate(() => ((OPENING.off = true) && clickRow("Start over") ? (SMOKE.step(60), gameState()) : null));
  if (!again) report(false, 'the end card has no working "Start over"');
  else {
    const b = await p.evaluate(() => playStory({ on: true, pick: 1 }));
    const d = differ(fresh, again);
    report(!d.length && b.ok, "start over from the end card: all as new, and it plays through again", [...d, ...why(b)]);
  }
  await p.close();
  // the film before a new game: its words come, one key ends it, and nothing of it stays; "Start over" has it too
  const f = await page();
  await ready(f);
  const film = await f.evaluate(() => {
    const press = () => (dispatchEvent(new KeyboardEvent("keydown", { code: "Space" })), dispatchEvent(new KeyboardEvent("keyup", { code: "Space" })));
    clickRow("Start");
    for (let i = 0; i < 80 && OPENING.t < 3; i++) SMOKE.step(3);
    const on = OPENING.on, t = OPENING.t; // prettier-ignore
    press();
    for (let i = 0; i < 40 && OPENING.on; i++) SMOKE.step(3);
    SMOKE.step(10);
    return { on, t, over: !OPENING.on, who: WHO.on, page: WHO.page, since: WHO.morning && WHO.morning.since, space: !!PLACE.space, out: !!STAGE.sp.on };
  });
  const good = film.on && film.t > 2 && film.over && film.who && film.page === "radio" && film.since < 0 && !film.space && !film.out;
  report(good, "the opening film plays, one key skips it, and the washroom begins clean", good ? [] : [JSON.stringify(film)]);
  await f.close();
  // 2: save in the middle, load the page again, go on
  for (const at of ["knock", "lift", "gun"]) {
    p = await page();
    await ready(p);
    const r = await p.evaluate(at => ((OPENING.off = true), clickRow("Start"), playStory({ on: true, until: at })), at);
    if (!r.ok) {
      report(false, `save at "${at}": never got there`, why(r));
      continue;
    }
    const before = await p.evaluate(() => (saveNow(), gameState()));
    await p.reload();
    await ready(p);
    const after = await p.evaluate(() => (clickRow("Go on") ? (SMOKE.step(60), gameState()) : null));
    if (!after) {
      report(false, `save at "${at}": the start menu offers no "Go on"`);
      continue;
    }
    const d = differ(before, after);
    const end = await p.evaluate(() => playStory({ on: true }));
    report(!d.length && end.ok, `save at "${at}", load the page again, go on: the same place, and it plays to the end`, [...d, ...why(end)]); // prettier-ignore
    await p.close();
  }
  // 3: a browser that refuses to keep anything
  p = await page(() =>
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("refused", "SecurityError");
      },
    }),
  );
  await ready(p);
  const r = await p.evaluate(() => ((OPENING.off = true), clickRow("Start"), playStory({ on: true })));
  report(r.ok, "with storage refused the game starts and plays to the end", why(r));
  await p.close();
}

// ---------- our own time and memory per frame ----------
// in the page: a fixed walk up and down the row with everybody at it, at 1/60 s; each part of the loop timed in every frame
function timedRun(frames) {
  const T = SMOKE,
    parts = [
      "bodyStep",
      "bodyGazeTick",
      "useTick",
      "sceneTick",
      "questTick",
      "hudTick",
      "saveTick",
      "useLook",
      "handsPlace",
      "selfPlace",
    ];
  let now = {};
  for (const n of parts) {
    const f = window[n];
    if (typeof f !== "function") continue;
    window[n] = function (...a) {
      const t = performance.now(),
        out = f.apply(this, a);
      now[n] = (now[n] || 0) + performance.now() - t;
      return out;
    };
  }
  const all = [];
  bodyPlace(PLACE.spawn[0], 1.7, 0);
  for (let i = 0; i < frames; i++) {
    if (BODY.x > 45) BODY.yaw = Math.PI;
    if (BODY.x < 4) BODY.yaw = 0;
    if (i % 90 === 0) BODY.yaw += (hash(i) - 0.5) * 0.6;
    T.keys(["KeyW"]);
    now = {};
    const t = performance.now();
    T.step(60);
    all.push({ ms: performance.now() - t, parts: now });
  }
  all.splice(0, 60); // the first second: things made once
  const by = [...all].sort((a, b) => a.ms - b.ms),
    top = f => {
      const [n, ms] = Object.entries(f.parts).sort((a, b) => b[1] - a[1])[0] || ["", 0];
      return ms > f.ms * 0.4 ? n : "no part of ours (a memory sweep, or the machine)";
    };
  // who is behind the slowest hundredth
  const slow = {};
  for (const f of by.slice(Math.floor(by.length * 0.99))) slow[top(f)] = (slow[top(f)] || 0) + 1;
  const worst = by[by.length - 1];
  return {
    p50: by[by.length >> 1].ms,
    p99: by[Math.floor(by.length * 0.99)].ms,
    max: worst.ms,
    worst: top(worst),
    slow: Object.entries(slow).sort((a, b) => b[1] - a[1]).map(([n, c]) => `${n} ${c}`).join(", "), // prettier-ignore
  };
}
async function perf(page, ready) {
  const runs = [];
  for (let i = 0; i < 3; i++) {
    const p = await page();
    await ready(p, true);
    runs.push(await p.evaluate(() => timedRun(1500)));
    await p.close();
  }
  const best = runs.sort((a, b) => a.p99 - b.p99)[0],
    load = require("os").loadavg()[0].toFixed(0);
  report(best.p99 < 2, `our own work per frame, drawing aside, best of 3 runs: half under ${best.p50.toFixed(2)} ms, 99 of 100 under ${best.p99.toFixed(2)} ms (the three: ${runs.map(r => r.p99.toFixed(1)).join(", ")}; load ${load})`, // prettier-ignore
    [`slowest frame ${best.max.toFixed(1)} ms: ${best.worst}`, `behind the slowest hundredth: ${best.slow}`]); // prettier-ignore
  // memory made, by the browser's own count, with what has been swept away included
  const p = await page();
  await ready(p, true);
  await p.evaluate(() => timedRun(300));
  const c = await p.context().newCDPSession(p);
  await c.send("HeapProfiler.enable");
  await c.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); // prettier-ignore
  await p.evaluate(() => {
    for (let i = 0; i < 1800; i++) (SMOKE.keys(["KeyW"]), (BODY.yaw = BODY.x > 45 ? Math.PI : BODY.x < 4 ? 0 : BODY.yaw), SMOKE.step(60)); // prettier-ignore
  });
  const { profile } = await c.send("HeapProfiler.stopSampling"),
    by = {};
  let all = 0;
  const walk = n => {
    const f = n.callFrame,
      where = f.url ? `${f.functionName || "(anon)"} (${f.url.split("/").pop()}:${f.lineNumber + 1})` : null;
    if (where) ((by[where] = (by[where] || 0) + n.selfSize), (all += n.selfSize));
    n.children.forEach(walk);
  };
  walk(profile.head);
  const kb = all / 1800 / 1024;
  report(kb < 20, `memory made per frame: ${kb.toFixed(1)} KB (aim: under 20)`, Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([n, v]) => `${(v / 1800 / 1024).toFixed(1)} KB ${n}`)); // prettier-ignore
  await p.close();
}

// ---------- what a scene shows is heard in the same moment ----------
// in the page: run everybody's days for a while and hold each thing seen against the sounds made
function sceneSounds(secs) {
  const seen = [],
    heard = [];
  const clock = () => SCENES.clock;
  const wrap = (obj, key, after) => {
    const f = obj[key];
    obj[key] = function (...a) {
      const out = f.apply(this, a);
      after(out, ...a);
      return out;
    };
  };
  wrap(STEPS, "touch", (out, p, A, i, at, n, dur, curl, grip) => {
    if (out && grip === "fist") seen.push({ who: p.id, what: "a fist lands", t: clock(), key: "fist" });
  });
  wrap(STEPS, "put", (out, p, A, i, name) => out && /^c\d/.test(name) && seen.push({ who: p.id, what: "a cell goes into the tin", t: clock() })); // prettier-ignore
  wrap(window, "itemThrow", (out, it, from, to, yaw, dur = 0.7) => seen.push({ who: null, what: "a die lands", t: clock() + dur * 0.6 })); // prettier-ignore
  wrap(STEPS, "sfx", (out, p, A, name) => heard.push({ who: p.id, name, t: clock() }));
  if (typeof scenePlay === "function") scenePlay("hobknock", () => {});
  for (let i = 0; i < secs * 60; i++) sceneTick(1 / 60);
  const miss = {};
  for (const e of seen) {
    if (e.t > clock() - 1) continue;
    const near = heard
      .filter(h => !e.who || h.who === e.who)
      .map(h => ({ ...h, d: h.t - e.t }))
      .sort((a, b) => Math.abs(a.d) - Math.abs(b.d))[0];
    if (near && Math.abs(near.d) <= 0.1) continue;
    const k = `${e.who || "dice"}: ${e.what}`;
    (miss[k] ||= { n: 0, d: near && Math.abs(near.d) < 1.5 ? near.d : null, name: near?.name }).n++;
  }
  const count = {};
  for (const e of seen) count[e.what] = (count[e.what] || 0) + 1;
  return {
    count,
    names: [...new Set(heard.map(h => `${h.who} ${h.name}`))],
    miss: Object.entries(miss).map(([k, v]) => `${k}: ${v.n} times ${v.d === null ? "with no sound" : `the "${v.name}" comes ${Math.abs(v.d).toFixed(2)} s ${v.d < 0 ? "early" : "late"}`}`), // prettier-ignore
  };
}

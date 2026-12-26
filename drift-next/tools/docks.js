// The docks and the way out, played from the lock to the first raider: node drift-next/tools/docks.js [--pics DIR] (NODE_PATH=$(npm root -g)), about 30 s.
// Measured: the man who walks with you is never before you, never jumps, keeps up; the gate; the hatch; the change to space (nothing moves);
// the storm plates, the clamps, the door, out, down the lane, and the fight begins.
const { chromium } = require("playwright");
const pics = process.argv.includes("--pics") ? process.argv[process.argv.indexOf("--pics") + 1] : null,
  bad = [],
  say = (ok, words) => (ok || bad.push(words), console.log(`${ok ? "ok  " : "FAIL"} ${words}`));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on("pageerror", e => say(false, e.message + (e.stack || "").split("\n")[1]));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + require("path").resolve(__dirname, "../index.html") + "#place-docks");
  await p.exposeFunction("save", (n, d) => pics && require("fs").writeFileSync(`${pics}/${n}.png`, Buffer.from(d.split(",")[1], "base64")));
  const o = await p.evaluate(async pics => {
    document.getElementById("start").hidden = true;
    PLAYING = true;
    HUD.menu = null;
    const M = { n: 0, front: 0, near: 9, far: 0, jump: 0, frame: 0, inPath: 0 }, out = { M }, man = () => PEOPLE.find(q => q.id === "man"); // prettier-ignore
    let was = null, watch = false, yaw = 0, turned = 0; // prettier-ignore
    const shot = async n => pics && (await save(n, PLAYTEST.draw())),
      st = n => {
        for (let i = 0; i < n; i++) {
          time += 1 / 60;
          const t = performance.now();
          tick(1 / 60);
          if (watch) M.frame = Math.max(M.frame, performance.now() - t);
          const m = man();
          if (!m || !watch) continue;
          const x = m.pos[0] - BODY.x, z = m.pos[2] - BODY.z, d = Math.hypot(x, z), a = Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))); // prettier-ignore
          turned = Math.abs(BODY.yaw - yaw) * 60 > 0.9 ? 0.8 : turned - 1 / 60; // (you turning round at him is not him getting in your way)
          yaw = BODY.yaw;
          M.n++;
          if (Math.hypot(BODY.vx, BODY.vz) > 0.5 && a < 0.7 && d < 5 && turned < 0) M.front++;
          M.near = Math.min(M.near, d);
          M.far = Math.max(M.far, d);
          if (was) M.jump = Math.max(M.jump, Math.hypot(m.pos[0] - was[0], m.pos[2] - was[1]) * 60);
          was = [m.pos[0], m.pos[2]];
        }
      },
      to = (x, z, run) => {
        for (let k = 0; k < 1500; k++) {
          const dx = x - BODY.x, dz = z - BODY.z, t = turnTo(BODY.yaw, Math.atan2(dz, dx)); // prettier-ignore
          if (Math.hypot(dx, dz) < 0.35) break;
          BODY.yaw += clamp(t * 5, -3, 3) / 60;
          KEYS.KeyW = Math.abs(t) < 1;
          KEYS.ShiftLeft = !!run;
          st(1);
        }
        KEYS.KeyW = KEYS.ShiftLeft = false;
      };
    st(3);
    watch = true;
    to(-44, 13.4);
    st(60);
    BODY.yaw += 0.8 * MATE.side;
    st(30);
    await shot("walk1");
    to(-36, 13.2);
    out.shut = PLACE.bar.up;
    to(-33, 13.2);
    out.held = BODY.x < DOCK.gate;
    st(280);
    out.up = PLACE.bar.up;
    await shot("gate");
    to(-26, 12.8);
    to(-30, 13.6); // back and forth, a quick turn, a run, a circle
    to(-22, 12.5);
    st(50);
    BODY.yaw += 0.8 * MATE.side;
    st(30);
    await shot("walk2");
    to(-13, 13, true);
    to(-11, 11.6);
    for (let i = 0; i < 8; i++) to(-9 + 1.8 * Math.cos(i), 13.4 + 1.8 * Math.sin(i));
    to(-10.5, 13.6);
    st(40);
    BODY.yaw = -0.75;
    st(70);
    await shot("berth");
    to(-3.3, 9.6);
    to(-3.3, 5);
    await shot("plank");
    to(-3.3, 1);
    to(-2.2, -0.2);
    watch = false;
    out.no = PLACE.doors.hatch.guard();
    BODY.yaw = 0.15;
    st(300);
    out.ready = worldReady("lane");
    const u = PLACE.uses.find(q => q.door);
    out.words = u.say();
    u.go();
    let n = 0, before = null; // prettier-ignore
    while (PLACE.id === "docks" && n++ < 600) ((before = [BODY.x, BODY.z, man().pos[0], man().pos[2], man().yaw]), st(1));
    drawNow();
    const after = [BODY.x, BODY.z, man().pos[0], man().pos[2], man().yaw];
    out.pairs = JSON.stringify([before, after]);
    Object.assign(out, { place: PLACE.id, wait: n / 60, swap: WORLD.swap, moved: Math.max(...after.map((v, i) => Math.abs(i === 4 ? turnTo(v, before[i]) : v - before[i]))), worst: WORLD.worst });
    out.helm = PLACE.uses.some(q => q.say && !(q.off && q.off()) && q.say() === "Take the helm");
    helmSit();
    st(60);
    out.dark = PLACE.movers.filter(m => m.name === "shutter" && !m.hidden).length;
    let k = 0;
    while (HELM.away.k === "berth" && k++ < 900) st(1);
    out.off = [k / 60, PLACE.movers.filter(m => m.name === "shutter" && !m.hidden).length];
    await shot("bay");
    let wall = 0, slip = 0, at = [...SPACE.ship.at]; // prettier-ignore
    const fly = () => {
      st(1);
      const S = SPACE.ship.at, x = S[0] - BAY_AT[0]; // prettier-ignore
      if (x < 46 && (Math.abs(S[2]) > 4.5 || Math.abs(S[1] - BAY_AT[1]) > 4.5)) wall++;
      if (x > 38 && x < 48 && HELM.away && HELM.away.door < 0.8) wall++;
      slip = Math.max(slip, Math.hypot(S[0] - at[0], S[1] - at[1], S[2] - at[2]) * 60);
      at = [...S];
    };
    KEYS.KeyW = KEYS.KeyD = true; // (and hard to the right, at the wall)
    for (k = 0; HELM.away.k === "free" && k < 1800; k++) (fly(), k === 170 && (await shot("door")));
    out.out = k / 60;
    KEYS.KeyD = false;
    KEYS.ShiftLeft = true;
    fly();
    fly();
    KEYS.ShiftLeft = false;
    let top = 0;
    for (k = 0; HELM.away && k < 1800; k++) (fly(), (top = Math.max(top, SPACE.ship.vel[0])), k === 250 && (await shot("lane")));
    Object.assign(out, { run: k / 60, top, wall, slip, end: len3(...SPACE.ship.vel) });
    KEYS.KeyW = false;
    // (first she glides, and he talks: js/39b-fall.js)
    for (k = 0; !HELM.raid && k < 7200; k++) (TALK.on && TALK.ready && talkPick(TALK.opts.length - 1), st(1));
    st(240);
    out.foes = RAIDERS.filter(e => e.on).length;
    return out;
  }, pics);
  const M = o.M;
  say(!M.front, `walking, he was before you in ${M.front} of ${M.n} frames`);
  say(M.jump < 4.4 && M.near > 0.4 && M.far < 5, `he goes at most ${M.jump.toFixed(1)} m a second (you run 3.7), ${M.near.toFixed(2)} to ${M.far.toFixed(1)} m from you`);
  say(o.shut < 0.1 && o.held && o.up > 0.95, "the gate's bar holds you, then goes up");
  say(M.frame < 16, `the longest step while you walk and the next place is made: ${M.frame.toFixed(1)} ms`);
  say(!!o.no || o.ready, `the hatch waits for him ("${o.no}"), the next place is ready: ${o.ready}`);
  say(o.place === "lane" && o.moved < 0.02 && o.swap < 12, `${o.moved > 0.02 ? o.pairs + " " : ""}hatch shut, over in ${o.swap.toFixed(1)} ms; you and he moved ${(o.moved * 1000).toFixed(0)} mm`);
  say(o.helm && o.dark === 4 && !o.off[1], `the plates are shut, then all up; she is free ${o.off[0].toFixed(1)} s after you sit`);
  say(!o.wall, `flown out in ${o.out.toFixed(1)} s, pushing at the wall all the way: ${o.wall} frames in it or in the door`);
  say(o.slip < 460 && o.top > 250 && o.end < 60, `down the lane in ${o.run.toFixed(1)} s, at most ${Math.round(o.top)} m a second, ${Math.round(o.end)} at the end, no jump`);
  say(o.foes === 1, "and the first one comes");
  await b.close();
  console.log(bad.length ? `${bad.length} FAILED` : "all well");
  process.exit(bad.length ? 1 : 0);
})();

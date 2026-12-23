// The fighting, tried by a machine: node drift-next/tools/fight.js            two bots fight in the arena at 60 steps a second: one dodges and shoots and
// must win, one stands still and must lose; then what a fight costs in time. --shots DIR "code" ...: run code, take a picture after each
const { chromium } = require("playwright");
const path = require("path"),
  fs = require("fs");
const args = process.argv.slice(2),
  shots = args[0] === "--shots" ? args.slice(1) : null;
// runs in the page: plays a fight to its end. how: "dodge" or "still"; gun: which gun
function bot({ how, gun, most }) {
  const T = PLAYTEST,
    B = BODY;
  PLAYING = true;
  T.hold();
  placeStart("arena");
  T.step(0.1);
  if (gun !== "tack") (gunTake(gun), T.step(0.7));
  const times = [];
  let t = 0,
    next = 0,
    side = 1,
    turn = 0;
  for (; t < most && !FIGHT.down && !(FIGHT.won > 0.2); t += 1 / 60) {
    // the nearest one it can see, else the nearest
    let best = null,
      bd = 1e9;
    for (const f of FOES.list) {
      if (f.dead) continue;
      const d = Math.hypot(f.p.x - B.x, f.p.z - B.z) + (f.see ? 0 : 12);
      if (d < bd) ((bd = d), (best = f));
    }
    if (best) {
      const p = best.p,
        at = [p.x, p.pelvis.p[1] + 0.32, p.z],
        yaw = Math.atan2(at[2] - B.z, at[0] - B.x),
        d = Math.hypot(at[0] - B.x, at[2] - B.z),
        pitch = Math.atan2(at[1] - (B.y + 1.62 - 0.64 * B.low), d);
      // (a hand's speed: at most 6 radians a second)
      // (and it is not steady: it wanders some 4 degrees round the target)
      const wx = Math.sin(t * 2.3) * 0.05 + Math.sin(t * 5.1 + 1) * 0.035,
        wy = Math.sin(t * 1.9 + 2) * 0.03 + Math.sin(t * 4.3) * 0.02;
      B.yaw += Math.max(-0.1, Math.min(0.1, turnTo(B.yaw, yaw + wx)));
      B.pitch += Math.max(-0.1, Math.min(0.1, pitch + wy - B.pitch));
      const on = Math.abs(turnTo(B.yaw, yaw)) < 0.09 && best.see;
      if (gun === "maul") GUN.firing = on && how === "dodge";
      else if (on && how === "dodge" && GUN.rest <= 0 && Math.random() < 0.12) (fightMouse(0, true), fightMouse(0, false));
      if (how === "dodge") {
        if ((turn -= 1 / 60) < 0) ((turn = 0.7 + Math.random()), (side = Math.random() < 0.5 ? -1 : 1));
        const near = bd < 4.5,
          keys = [side > 0 ? "KeyD" : "KeyA"];
        if (near) keys.push("KeyS");
        else if (!best.see || bd > 9) keys.push("KeyW");
        const pit = (x, z) => x > 11.4 && x < 14.8 && z > 4.1;
        const c = Math.cos(B.yaw), q = Math.sin(B.yaw), s = side; // prettier-ignore
        if (pit(B.x - q * s * 1.9, B.z + c * s * 1.9)) ((side = -side), (keys[0] = side > 0 ? "KeyD" : "KeyA"));
        if (keys[1] === "KeyW" && pit(B.x + c * 1.6, B.z + q * 1.6)) keys[1] = B.z > 5 ? "ShiftLeft" : "KeyW";
        T.hold(keys.join(" "));
        next -= 1 / 60;
        if (next < 0 && dangerSoon(0.36, 0.2)) (inputRead(), moveDodge() && (next = 0.12));
      }
    }
    const a = performance.now();
    T.step(1 / 60);
    times.push(performance.now() - a);
  }
  times.sort((a, b) => a - b);
  const r = { how, gun, won: FIGHT.won > 0, lost: !!FIGHT.down, secs: +t.toFixed(1), hp: FIGHT.hp, ...FIGHT.stats, left: FOES.live, middle: +times[times.length >> 1].toFixed(2), slow99: +times[Math.floor(times.length * 0.99)].toFixed(2) };
  T.hold();
  GUN.firing = false;
  return r;
}
// runs in the page: the moves one by one, in numbers
function moves() {
  const T = PLAYTEST,
    B = BODY,
    out = {};
  PLAYING = true;
  const from = (x, z, yaw) => {
    placeStart("arena");
    T.hold();
    T.step(0.05);
    for (const f of FOES.list) f.p.hidden = true;
    FOES.list = [];
    PEOPLE.length = 0;
    bodyPlace(x, z, yaw);
    T.step(0.4);
  };
  const far = (x, z) => +Math.hypot(B.x - x, B.z - z).toFixed(2);
  from(3, 8.2, 0);
  T.hold("KeyD");
  T.step(0.02);
  let [x, z] = [B.x, B.z];
  fightKey("KeyQ");
  T.hold();
  let safe = 0;
  for (let i = 0; i < 40; i++) (T.step(1 / 60), (safe += MOVE.safe > 0 ? 1 / 60 : 0));
  out.dodge = { m: far(x, z), safe: +safe.toFixed(2), breath: +FIGHT.breath.toFixed(1) };
  // over the gap: running, and leaping at its edge
  from(7, 14, 0);
  T.hold("KeyW ShiftLeft");
  let top = 0;
  for (let i = 0; i < 200 && B.x < 16; i++) (B.x > 11.55 && B.ground && !out.gap && (fightKey("Space"), (out.gap = {})), T.step(1 / 60), (top = Math.max(top, B.y)));
  out.gap = { over: B.x > 14.3 && B.y > -0.1, up: +top.toFixed(2), hp: FIGHT.hp };
  // into the gap: one mark, and back at its edge
  from(9, 14, 0);
  T.hold("KeyW");
  for (let i = 0; i < 300 && FIGHT.hp > 4; i++) T.step(1 / 60);
  T.hold();
  T.step(0.5);
  out.pit = { hp: FIGHT.hp, y: +B.y.toFixed(2), x: +B.x.toFixed(1) };
  // a slide
  from(2, 9.3, 0);
  T.hold("KeyW ShiftLeft");
  T.step(0.9);
  [x, z] = [B.x, B.z];
  fightKey("KeyC");
  T.hold("KeyW ShiftLeft KeyC");
  T.step(0.25);
  const low = B.low;
  T.step(0.55);
  out.slide = { m: far(x, z), low: +low.toFixed(2) };
  // the Maul's push: straight down from standing, then away in the air
  from(9, 8.2, 0);
  gunTake("maul");
  T.step(0.8);
  [x, z] = [B.x, B.z];
  B.pitch = -0.6;
  fightMouse(2, true);
  top = 0;
  for (let i = 0; i < 90; i++) (T.step(1 / 60), (top = Math.max(top, B.y)));
  out.push = { m: far(x, z), up: +top.toFixed(2) };
  return out;
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--enable-precise-memory-info", "--js-flags=--expose-gc"] }),
    p = await b.newPage({ viewport: { width: shots ? 1600 : 640, height: shots ? 900 : 360 } });
  let bad = 0;
  p.on("pageerror", e => (bad++, console.log("ERR", e.message)));
  p.on("console", m => m.type() === "error" && (bad++, console.log(m.text().slice(0, 500))));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html") + "#place-arena");
  await p.evaluate(() => ((document.getElementById("start").hidden = true), (HUD.menu = null), (DRAW.auto = false), (PLAYING = true), (settingsApply()), $("hud").classList.add("live")));
  if (shots) {
    const [dir, ...codes] = shots;
    fs.mkdirSync(dir, { recursive: true });
    let i = 0;
    for (const c of codes) {
      const v = await p.evaluate(c => { const r = eval(c); fightHud(); drawNow(); return typeof r === "object" ? JSON.stringify(r) : r; }, c); // prettier-ignore
      if (v !== undefined) console.log(i, v);
      await p.evaluate(() => drawNow());
      await p.screenshot({ path: path.join(dir, `${i++}.png`) });
    }
  } else {
    const say = (ok, what) => (console.log((ok ? "ok   " : "BAD  ") + what), ok || bad++);
    const show = r => `${r.gun}, ${r.how}: ${r.won ? "won" : r.lost ? "lost" : "neither"} in ${r.secs} s, ${r.hits} hurt, ${r.dodges} dodges, ${r.slow} slow, ${r.shots} shots, ${r.left} left; script ${r.middle} ms a step (99 of 100 under ${r.slow99})`;
    const m = await p.evaluate(moves);
    say(m.dodge.m > 1.2 && m.dodge.m < 2.2 && m.dodge.safe > 0.18, `dodge ${m.dodge.m} m, nothing touches you for ${m.dodge.safe} s`);
    say(m.gap.over && m.gap.hp === 5, `a running leap gets over the gap, ${m.gap.up} m high`);
    say(m.pit.hp === 4 && m.pit.y > -0.05, `falling in costs one mark and puts you back at x ${m.pit.x}`);
    say(m.slide.m > 2.5 && m.slide.low > 0.9, `slide ${m.slide.m} m, low at once (${m.slide.low})`);
    say(m.push.m > 2, `the Maul's pressure throws you ${m.push.m} m back, ${m.push.up} m up`);
    let won = 0;
    for (const gun of ["tack", "tack", "maul", "maul"]) {
      const r = await p.evaluate(bot, { how: "dodge", gun, most: 90 });
      won += r.won ? 1 : 0;
      console.log("     " + show(r));
    }
    say(won >= 3, `the dodging bot won ${won} of 4`);
    const r = await p.evaluate(bot, { how: "still", gun: "tack", most: 90 });
    say(r.lost, show(r));
    // memory made per step in a fight
    const kb = await p.evaluate(() => {
      placeStart("arena");
      PLAYTEST.step(3);
      const a = performance.memory.usedJSHeapSize;
      for (let i = 0; i < 300; i++) ((FIGHT.hp = 5), PLAYTEST.step(1 / 60));
      return (performance.memory.usedJSHeapSize - a) / 300 / 1024;
    });
    console.log(`     about ${kb.toFixed(1)} KB of memory a step (below 0: it was swept)`);
  }
  await b.close();
  process.exit(bad ? 1 : 0);
})();

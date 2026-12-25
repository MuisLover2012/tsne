// The fight test room and the impact of hits: node drift-next/tools/testroom.js [--pics DIR] (NODE_PATH=$(npm root -g)), about a minute
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null; // prettier-ignore
let bad = 0;
const say = (ok, words, more) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`, ok ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); // prettier-ignore
  p.on("pageerror", e => say(false, "page: " + e.message));
  p.on("console", m => m.type() === "error" && say(false, m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async n => { if (!pics) return; await p.evaluate(() => { for (const x of HUD.bubbles) x.t = 0; hudTell("", 0.01); frameDt = 0.001; hudTick(0.02); drawNow(); drawNow(); }); await p.waitForTimeout(400); await p.screenshot({ path: `${pics}/${n}.png` }); }; // prettier-ignore
  let r = await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.S = t => PLAYTEST.step(t, 60);
    menuOpen("start");
    const row = MENUS.start()[1].some(q => q[0] === "Test the fighting"), out = []; // prettier-ignore
    TRY_WHO.forEach((w, i) => [0, 1, 2].forEach(mood => {
      if (!w[1]) return;
      Object.assign(TRY, { who: i, mood });
      tryBegin();
      S(0.5);
      const n = FOES.live, awake = FOES.list.filter(f => f.awake).length; // prettier-ignore
      S(1.5);
      for (const f of FOES.list) foeHurt(f, 99, [1, 0, 0], [f.p.x, 1.2, f.p.z], false, true);
      S(4.6);
      if (n !== w[1].length || FOES.live !== n || awake !== (mood ? 0 : n)) out.push([w[0], mood, n, awake, FOES.live]);
    })); // prettier-ignore
    for (const [x, z] of TRY_AT) if (!clearAt(x, z, 0.35) || !(useRay([x, 1.2, z], [0.001, -1, 0.001], 4) < 1.35)) out.push(["no floor to stand on", x, z]);
    return { row, out };
  });
  say(r.row && !r.out.length, "on the start menu; every choice brings who it says, and they stand up again after a breath", r);
  r = await p.evaluate(() => {
    const out = {}, blow = () => ((FIGHT.mercy = MOVE.safe = 0), fightHurt(1)); // prettier-ignore
    Object.assign(TRY, { who: 0, safe: 1, skills: 1 });
    tryBegin();
    S(0.2);
    for (let i = 0; i < 9; i++) blow();
    out.safe = FIGHT.hp > 0 && !FIGHT.down;
    out.lent = SKILLED.lent;
    TRY.safe = 0;
    for (let i = 0; i < 9; i++) blow();
    out.beaten = FIGHT.down > 0;
    fightAgain();
    S(0.2);
    out.again = TRY.on && !FIGHT.down;
    playPart("ship");
    S(0.2);
    out.back = !SKILLED.lent && !TRY.on;
    return out;
  });
  say(Object.values(r).every(Boolean), "you can or can't be beaten, skills are lent, and all of it ends when you leave", r);
  r = await p.evaluate(() => {
    Object.assign(TRY, { who: 2, mood: 2, safe: 1, skills: 0 });
    tryBegin();
    S(0.4);
    const f = FOES.list[1], out = {}, x0 = f.p.x; // prettier-ignore
    bodyPlace(f.p.x - 2.6, f.p.z + 0.3, 0);
    S(0.4);
    PLAYTEST.look(f.p.x, 1.3, f.p.z);
    foeHurt(f, 2, [1, 0, 0], [f.p.x - 0.15, 1.35, f.p.z], false);
    out.stop = f.lag;
    out.world = IMPACT.stop;
    const t0 = FOES.t;
    S(0.03);
    out.still = FOES.t - t0;
    out.bits = IMPACT.bits.filter(b => b.on).length;
    S(0.13);
    window.F0 = f;
    S(0.01);
    out.moved = f.p.x - x0;
    return out;
  });
  say(r.stop > 0.02 && r.world < 0.03 && r.still > 0.02 && r.bits > 5 && r.moved > 0.1, `a hit: he stops for ${(r.stop * 1000).toFixed(0)} ms, the room goes on, ${r.bits} bits fly, he is moved ${(r.moved * 100).toFixed(0)} cm`, r); // prettier-ignore
  await shot("hit");
  r = await p.evaluate(() => {
    const x0 = F0.p.x;
    foeHurt(F0, 5, [1, 0, 0], [F0.p.x - 0.15, 1.35, F0.p.z], false);
    const stop = IMPACT.stop;
    S(0.3);
    return [stop, F0.dead, F0.rag.a[0] - x0];
  });
  await shot("last");
  say(r[0] > 0.03 && r[0] < 0.08 && r[1] && r[2] > 0.4, `the last hit: ${(r[0] * 1000).toFixed(0)} ms, and he flies ${r[2].toFixed(1)} m in the first 0.3 s`, r);
  r = await p.evaluate(() => { BODY.yaw += 0.5; for (let i = 0; i < 4; i++) (gunFire(GUNS[GUN.id]), S(0.12), (BODY.yaw += 0.05)); return IMPACT.marks.filter(m => m.t > 0).length; }); // prettier-ignore
  await shot("wall");
  say(r === 4, "four shots leave four marks", r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();

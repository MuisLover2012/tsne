// Crates and lamps that break: node drift-next/tools/break.js [--pics DIR] (NODE_PATH=$(npm root -g)), about a minute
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
  const shot = async n => { if (!pics) return; await p.evaluate(() => { for (const x of HUD.bubbles) x.t = 0; hudTell("", 0.01); frameDt = 0.001; hudTick(0.02); for (let i = 0; i < 6; i++) drawNow(); }); await p.waitForTimeout(300); await p.screenshot({ path: `${pics}/${n}.png` }); }; // prettier-ignore
  let r = await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.S = t => PLAYTEST.step(t, 60);
    Object.assign(TRY, { who: 0, mood: 2, safe: 1, skills: 0 });
    tryBegin();
    S(0.4);
    bodyPlace(9.9, 7.6, -Math.PI / 2);
    const u = (window.U = crateAt(10, 0.5, 5.9)), out = { sturdy: PLACE.rooms[0].units.filter(crateHolds).length, n: PLACE.rooms[0].units.length }; // prettier-ignore
    PLAYTEST.look(10, 0.6, 5.9);
    S(0.3);
    return { ...out, hp: u && u.hp, way: clearAt(10, 5.3, 0.2) };
  });
  say(r.hp > 3 && !r.sturdy && !r.way, `${r.n} crates in the room, all of them can break; this one takes ${r.hp && r.hp.toFixed(1)}`, r);
  await shot("1-whole");
  r = await p.evaluate(() => {
    let n = 0;
    GUN.load[GUN.id] = 99;
    const strips = U.list.filter(b => b.gone).length;
    while (!U.broken && n < 40) (n === 3 && (window.MID = U.list.filter(b => b.gone).length - strips), gunFire(GUNS[GUN.id]), n++, S(0.3));
    return { n, mid: MID, flying: PLACE.scrap.filter(s => s.on && !s.still).length };
  });
  say(r.n > 3 && r.n < 12 && r.mid > 0, `it breaks at shot ${r.n}, after ${r.mid} parts came off in the first three`, r);
  await p.evaluate(() => S(0.12)), await shot("2-breaks");
  r = await p.evaluate(() => {
    S(3);
    const on = PLACE.scrap.filter(s => s.on), way = clearAt(10, 5.3, 0.2), N = FOES.nav, c = navCell(10, 5.3); // prettier-ignore
    return { on: on.length, still: on.filter(s => s.still).length, under: on.filter(s => s.y < -0.01).length, up: on.filter(s => s.y > 0.15).length, way, nav: c === Math.floor((5.3 - N.z) / NAV_S) * N.w + Math.floor((10 - N.x) / NAV_S), ray: useRay([10, 0.5, 7], [0, 0, -1], 3) };
  });
  say(r.on > 8 && r.still === r.on && !r.under && !r.up && r.way && r.nav && r.ray > 2, `${r.on} pieces lie still on the floor; you, they and shots go through where it stood`, r); // prettier-ignore
  await shot("3-lies");
  r = await p.evaluate(() => {
    const low = crateAt(25, 0.6, 12.8), top = crateAt(25, 1.7, 12.7); // prettier-ignore
    crateHurt(low, 99, 25, 0.6, 11.8, [0, 0, 1]);
    S(0.3);
    const both = low !== top && top.broken, V = crateAt(8.9, 0.5, 11);
    armBurst(8.9, 0.5, 9.2, 3, 3, 0);
    S(0.2);
    return { both, burst: V.broken };
  });
  say(r.both && r.burst, "the crate on top comes down with the one under it; a burst breaks them", r);
  r = await p.evaluate(() => {
    bodyPlace(5.6, 11, -Math.PI / 2);
    const l = DRAW.lamps.find(l => l.face && Math.abs(l.at[0] - 5.6) < 0.1 && Math.abs(l.at[2] - 8.4) < 0.1), out = { was: lightAt(5.6, 1, 8.4) }; // prettier-ignore
    window.L = l;
    PLAYTEST.look(5.6, 3.69, 8.4);
    S(0.4);
    return out;
  });
  await shot("4-lamp-on");
  const r2 = await p.evaluate(() => {
    gunFire(GUNS[GUN.id]);
    const own = L.fail === "broken";
    S(0.5);
    drawNow();
    lampsFail(FLICK.t + 0.5);
    return { own, now: lightAt(5.6, 1, 8.4), flick: L.flick };
  });
  await shot("5-lamp-off");
  say(r2.own && r2.flick === 0 && r2.now < r.was * 0.5, `a lamp shot from the hand goes out: the light under it ${r.was.toFixed(2)}, then ${r2.now.toFixed(2)}`, [r, r2]);
  r = await p.evaluate(() => {
    const t = [];
    for (const u of PLACE.rooms[0].units) if (!u.broken) { const t0 = performance.now(); crateBreak(u, [1, 0, 0], 1.5); t.push(performance.now() - t0); S(0.1); } // prettier-ignore
    S(4);
    // (a piece may lie on a crate or a gallery, but it lies on something, and never above the ceiling)
    const lost = PLACE.scrap.filter(s => s.on && !(s.y > -0.01 && s.y < 3 && s.y - scrapFloor(s.x, s.y, s.z) < 0.6)).length, moving = PLACE.scrap.filter(s => s.on && !s.still).length; // prettier-ignore
    tryBegin();
    S(0.2);
    return { ms: Math.max(...t), lost, moving, back: !PLACE.rooms[0].units.some(u => u.broken) && !PLACE.scrap.some(s => s.on) && !DRAW.lamps.some(l => l.fail === "broken") };
  });
  say(!r.lost && !r.moving && r.back, `all of them broken: at most ${r.ms.toFixed(1)} ms each, no piece lost in a wall; begun again all is whole`, r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();

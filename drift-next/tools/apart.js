// Bodies that come apart, holes in things, leaking pipes, columns that blow: node drift-next/tools/apart.js [--pics DIR] (NODE_PATH=$(npm root -g)), about two minutes
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), pics = args.includes("--pics") ? args[args.indexOf("--pics") + 1] : null; // prettier-ignore
let bad = 0;
const say = (ok, words, more) => (ok || bad++, console.log(`${ok ? "ok   " : "FAULT"} ${words}`, ok ? "" : JSON.stringify(more)));
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); // prettier-ignore
  p.on("pageerror", e => say(false, "page: " + e.message + (e.stack || "").slice(0, 300)));
  p.on(
    "console",
    m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && say(false, m.text().slice(0, 400)),
  );
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const shot = async n => { if (!pics) return; await p.evaluate(() => { for (const x of HUD.bubbles) x.t = 0; hudTell("", 0.01); frameDt = 0.001; hudTick(0.02); for (let i = 0; i < 4; i++) drawNow(); }); await p.screenshot({ path: `${pics}/${n}.jpg`, type: "jpeg", quality: 88 }); }; // prettier-ignore
  await p.evaluate(() => {
    cv.requestPointerLock = null;
    window.S = t => PLAYTEST.step(t, 60);
    // one of `kind` 2.6 m before you, standing still, looking at you
    window.ALONE = (who, far = 2.3) => {
      Object.assign(TRY, { who, mood: 2, safe: 1, skills: 0 });
      tryBegin();
      S(0.2);
      const f = FOES.list[0];
      bodyPlace(7 - far, 8.7, 0);
      personPlace(f.p, 7, 8.7, Math.PI);
      f.home = [7, 8.7, Math.PI];
      S(0.4);
      PLAYTEST.look(f.p.x, 1.25, f.p.z);
      drawNow();
      return (window.F = f);
    };
    // a shot of n at a point of him
    window.HIT1 = (n, at, head) => {
      const d = vunit(vadd(v3(), at, EYEP, -1));
      foeHurt(F, n, d, [...at], head);
    };
    gunAim();
  });
  // an arm of one who lives
  let r = await p.evaluate(() => {
    ALONE(1);
    GUN.id = "warrant";
    gunAim();
    const a = F.p.arms[0], K = F.K; // prettier-ignore
    let n = 0;
    F.awake = true;
    while (!F.p.gib?.arm[0] && n < 6 && !F.dead) (HIT1(1, vmix(v3(), a.el, a.wr, 0.3)), n++, S(0.05));
    return { n, dead: F.dead, arm: F.p.gib.arm, sure: F.K.sure, was: K.sure };
  });
  say(!r.dead && r.arm[0] && r.sure < r.was, `an arm comes off after ${r.n} hits and he still stands; he aims worse`, r);
  (await p.evaluate(() => S(0.12)), await shot("1-arm"));
  (await p.evaluate(() => (S(2), PLAYTEST.look(F.p.x, 0.9, F.p.z))), await shot("2-arm-later"));
  r = await p.evaluate(() => {
    const q = F.p.gib.loose[0], y = q.a[1]; // prettier-ignore
    foeAway(F);
    foeBack(F, 7, 8.7, Math.PI);
    S(0.3);
    return { y, still: q.still, gib: !!F.p.gib, whole: F.p.movers.every(m => !m.whole), sure: F.K.sure };
  });
  say(
    r.y > 0 && r.y < 0.4 && r.still > 0 && !r.gib && r.whole && r.sure === 1,
    "the arm lies still on the deck; called back he is whole again",
    r,
  );
  await shot("3-whole");
  // what ends him, one after the other
  for (const [name, n, where, gun, want] of [
    ["leg", 3, "leg", "elder", () => F.p.gib.leg[0] === 2 || F.p.gib.leg[1] === 2],
    ["head", 11, "head", "marcher", () => F.p.gib.head === 2],
    ["trunk", 5.5, "chest", "widow", () => F.p.gib.arm[0] + F.p.gib.arm[1] >= 2],
    ["scatter", 4.5, "chest", "broom", () => F.p.gib.arm[0] + F.p.gib.arm[1] >= 1],
  ]) {
    r = await p.evaluate(([n, where, gun, want]) => {
      ALONE(1);
      GUN.id = gun;
      gunAim();
      F.awake = true;
      F.hp = Math.min(F.hp, n);
      const at = where === "leg" ? vmix(v3(), F.p.feet[0].hip, F.p.feet[0].knee, 0.6) : where === "head" ? toWorld(v3(), F.p.neck, 0, 0.13, 0) : vmix(v3(), F.p.pelvis.p, F.p.neck.p, 0.7);
      HIT1(n, at, where === "head");
      S(0.1);
      return { dead: F.dead, ok: eval("(" + want + ")()"), bits: PLACE.bits.filter(s => s.on).length, g: [F.p.gib.arm, F.p.gib.leg, F.p.gib.head] };
    }, [n, where, gun, String(want)]); // prettier-ignore
    say(r.dead && r.ok && r.bits > 8, `${name}: comes off, ${r.bits} cubes fly`, r);
    await shot(`4-${name}-a`);
    r = await p.evaluate(
      () =>
        // (until all lies still; not much longer than 3 s, for then the arena sends the next ones)
        (
          S(2.4),
          [...Array(6)].forEach(() => F.p.gib.loose.every(q => q.still > 0.4) || S(0.1)),
          PLAYTEST.look(F.p.pos[0], 0.2, F.p.pos[2]),
          {
            rest: F.p.gib.loose.every(q => q.still > 0.4),
            under: F.p.gib.loose.some(q => q.a[1] < -0.02),
            bits: PLACE.bits.filter(s => s.on && !s.still).length,
            rag: F.rag.still,
          }
        ),
    );
    say(r.rest && !r.under, `${name}: all of it comes to rest`, r);
    await shot(`4-${name}-b`);
  }
  r = await p.evaluate(() => {
    ALONE(1, 4.5);
    GUN.id = "lob";
    F.awake = true;
    armBurst(F.p.x + 0.4, 0.4, F.p.z + 0.3, 3, 6, 0);
    S(0.14);
    return { all: F.p.gib.all, n: F.p.gib.loose.length };
  });
  say(r.all && r.n >= 4, `a burst at his feet leaves nothing whole: ${r.n} pieces`, r);
  await shot("5-burst-a");
  (await p.evaluate(() => S(2.5)), await shot("5-burst-b"));
  // fists and sticks, and the setting
  r = await p.evaluate(() => {
    ALONE(1);
    GUN.id = "baton";
    F.awake = true;
    HIT1(9, F.p.arms[0].el);
    const blunt = F.p.gib && F.p.gib.loose.length;
    SET.gore = 0;
    ALONE(1);
    GUN.id = "widow";
    HIT1(9, F.p.arms[0].el);
    const off = !F.p.gib;
    SET.gore = 1;
    return { blunt, off };
  });
  say(!r.blunt && r.off, "a stick takes nothing off; with the setting off nobody comes apart", r);
  // things
  r = await p
    .evaluate(() => {
      ALONE(0);
      return 0;
    })
    .catch(() => 0);
  r = await p.evaluate(() => {
    Object.assign(TRY, { who: 0, mood: 2 });
    tryBegin();
    S(0.4);
    bodyPlace(9.9, 7.9, -Math.PI / 2);
    PLAYTEST.look(10, 0.6, 5.9);
    S(0.4);
    const u = (window.U = crateAt(10, 0.5, 5.9)), t = []; // prettier-ignore
    for (const [x, y] of [[-0.3, 0.75], [0.25, 0.6], [0, 0.3]]) { PLAYTEST.look(10 + x, y, 5.9); GUN.load[GUN.id] = 9; gunFire(GUNS[GUN.id]); const t0 = performance.now(); S(0.02); t.push(performance.now() - t0); S(0.3); } // prettier-ignore
    return {
      holes: u.holes,
      broken: u.broken,
      boxes: u.m && u.m.list.length,
      solid: useRay([10, 0.5, 7.5], [0, 0, -1], 3),
      ms: Math.max(...t),
    };
  });
  say(
    r.holes === 3 && !r.broken && r.solid < 1.7,
    `three shots, three holes (${r.boxes} boxes, ${r.ms.toFixed(1)} ms at most); it still stands`,
    r,
  );
  await shot("6-holes");
  r = await p.evaluate(() => {
    crateHurt(U, 9, 10, 0.5, 5.9, [0, 0, -1]);
    S(0.12);
    return { gone: U.m.hidden, solid: useRay([10, 0.5, 7.5], [0, 0, -1], 3), broken: U.broken };
  });
  say(r.broken && r.gone && r.solid > 2, "then it breaks, and you go through", r);
  await shot("7-crate");
  // a column
  r = await p.evaluate(() => {
    bodyPlace(15.4, 6.9, 0);
    PLAYTEST.look(20.3, 1.4, 5.7);
    S(0.4);
    window.C1 = columnsOf().find(u => Math.abs(u.column.x - 20.3) < 0.1);
    return { n: columnsOf().length, hp: C1.hp };
  });
  await shot("8-column");
  r = await p.evaluate(() => {
    let n = 0;
    while (C1.column.t < 0 && n < 40) { PLAYTEST.look(20.3, 1 + (n % 5) * 0.2, 5.6 + (n % 3) * 0.1); GUN.load[GUN.id] = 9; gunFire(GUNS[GUN.id]); n++; S(0.25); if (C1.hp < 7 && !window.LK) (window.LK = LEAKS.list.length); } // prettier-ignore
    return { n, leaks: LK, holes: C1.holes, broken: C1.broken };
  });
  say(
    r.n > 7 && r.n < 20 && r.leaks && !r.broken,
    `the column holds ${r.n} shots, leaks from ${r.leaks} places, and begins to hiss`,
    r,
  );
  (await p.evaluate(() => S(0.4)), await shot("9-column-hiss"));
  r = await p.evaluate(() => {
    for (let i = 0; i < 80 && !C1.broken; i++) S(0.02);
    S(0.07);
    return { broken: C1.broken, ray: useRay([18, 1, 5.7], [1, 0, 0], 5) };
  });
  await shot("10-column-blows");
  say(r.broken && r.ray > 4.5, "it blows, and the way is clear", r);
  (await p.evaluate(() => S(3)), await shot("11-column-gone"));
  r = await p.evaluate(() => {
    const q = PLACE.rooms[0].pipes.find(q => q.a[1] > 4.7 && q.b[0] > 20), z = q.a[2]; // prettier-ignore
    bodyPlace(19, 12.6, Math.PI / 2);
    PLAYTEST.look(19, q.a[1], z);
    const was = LEAKS.list.length;
    GUN.load[GUN.id] = 9;
    gunFire(GUNS[GUN.id]);
    S(0.5);
    return { was, now: LEAKS.list.length };
  });
  say(r.now > r.was, "a pipe that is shot leaks", r);
  await shot("12-leak");
  r = await p.evaluate(
    () => (
      tryBegin(),
      S(0.2),
      {
        u: PLACE.rooms[0].units.every(u => !u.broken && !u.m),
        leaks: LEAKS.list.length,
        bits: PLACE.bits.filter(s => s.on).length,
      }
    ),
  );
  say(r.u && !r.leaks && !r.bits, "begun again all is whole", r);
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();

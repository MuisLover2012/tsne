// One quick check of the whole game (about a minute): node drift-fp/tools/smoke.js
// Loads the page, quick-starts, walks the Vigil, crosses on a spacewalk, flies, pauses. Prints PASS or the failures.
// Add a line here when you add a feature; keep it fast. Screenshots: pass --shots to save them in /tmp.
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const SHOTS = process.argv.includes("--shots");
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [],
    fails = [];
  pg.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n")[1]));
  const ev = (f, a) => pg.evaluate(f, a);
  const check = (name, ok, info) => {
    console.log((ok ? "ok   " : "FAIL ") + name + (info !== undefined ? "  " + JSON.stringify(info) : ""));
    if (!ok) fails.push(name);
  };
  const shot = async n => SHOTS && pg.screenshot({ path: "/tmp/smoke-" + n + ".png" });
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  check("title loads", (await ev(() => MODE)) === "title");
  await ev(() => {
    openCreator();
    $("cGo").click();
  });
  await pg.waitForTimeout(400);
  await pg.keyboard.press("Enter");
  await pg.waitForTimeout(1500);
  check("prologue starts in the wreck", (await ev(() => [MODE, CUR.id].join())) === "walk,wreck");
  check("content files loaded", await ev(() => !!(PLACE_DEFS.wreck && QI.tally && PLACE_DEFS.testrooms)));
  check(
    "save round-trip",
    await ev(() => {
      if (!saveGame(true)) return false;
      const d = readSave();
      return d && d.lvl === "wreck" && Math.abs(d.x - P.x) < 0.01;
    }),
  );
  // walking: the Vigil, a render and a frame of updates, timing included
  const t = await ev(() => {
    S.f.pro = 3;
    S.armed = true;
    useLevel(getLevel("vigil"));
    HOSTILE = false;
    goWalk(31.5, 12.5, -2.6);
    while (LAZY.length) LAZY.pop().faces;
    renderWalk(); // builds the wall dressing in view
    while (LAZY.length) LAZY.pop().faces;
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) {
      updWalk(1 / 60);
      renderWalk();
      present();
    }
    return (performance.now() - t0) / 20;
  });
  check("vigil renders", t > 0, { msPerFrame: +t.toFixed(1) });
  check("walls carry sparse 3D dressing", (await ev(() => (CUR.dress || []).length)) > 10);
  check("textures have height maps", await ev(() => !!(WTEX.H.h && FLT[0][0].h)));
  check("dot dither is on", await ev(() => DITH > 0 && DPAL.length > 40));
  await shot("vigil");
  // stealth: one guard seeing you only puts that guard on you; the compass and the health bar are up
  check(
    "one guard spotting you is not the whole deck",
    await ev(() => {
      const e = ENEMIES.find(o => !o.dead);
      spotted(e);
      const one = e.aggro && !HOSTILE && ENEMIES.filter(o => o.aggro).length === 1;
      e.aggro = false;
      e.sus = 0;
      return one && stealthStat() >= 1;
    }),
  );
  check(
    "compass and health bar show",
    await ev(() => $("comp").style.display === "block" && !!document.querySelector("#hud .bt")),
  );
  // spacewalk: thrust, shoot a sentry, reach the lock
  await ev(() => {
    S.f.proGun = S.f.proSuit = 1;
    S.mag = 12;
    S.maxHp = S.hp = 30;
    goEVA("pro");
    keys.KeyW = true;
  });
  check("spacewalk starts facing the lock", await ev(() => dot(SUIT.f, norm(sub(VIGIL_HATCH(), SUIT.p))) > 0.99));
  await pg.waitForTimeout(800);
  check("spacewalk moves", await ev(() => len(SUIT.v) > 3));
  // looking hard up for a while must not turn you upside down
  for (let i = 0; i < 20; i++) await ev(() => (mdy -= 60));
  await pg.waitForTimeout(300);
  check("spacewalk view stays upright", await ev(() => dot(SUIT.u, evaUp()) > 0.1));
  await shot("eva");
  await ev(() => {
    keys.KeyW = false;
    const e = EVAE[0];
    SUIT.p = add(e.p, mul(e.f, -1.5));
  });
  await pg.keyboard.press("KeyQ");
  await pg.waitForTimeout(200);
  check("spacewalk takedown", await ev(() => EVAE[0].dead));
  await ev(() => {
    SUIT.p = add(VIGIL_HATCH(), mul(VIGIL.u, -3));
    SUIT.v = [0, 0, 0];
  });
  await pg.waitForTimeout(300);
  await pg.keyboard.press("KeyE");
  await pg.waitForTimeout(600);
  check("enter the Vigil", (await ev(() => CUR.id)) === "vigil");
  // flight
  await ev(() => goFly("station"));
  await pg.waitForTimeout(500);
  check("flight", (await ev(() => MODE)) === "fly");
  await shot("fly");
  // pause
  await pg.keyboard.press("KeyP");
  await pg.waitForTimeout(200);
  check("pause opens", await ev(() => PAUSEO));
  await pg.keyboard.press("KeyP");
  // test rooms: one guard, unaware, and no saving
  await ev(() => start("test"));
  await pg.waitForTimeout(300);
  check(
    "test rooms start",
    await ev(() => CUR.id === "testrooms" && ENEMIES.length === 1 && !HOSTILE && S.armed && saveGame(true) === false),
  );
  // the suit menu: Tab opens it, M jumps to the map hologram, Esc closes it
  await pg.keyboard.press("Tab");
  await pg.waitForTimeout(150);
  check("suit menu opens on equipment", await ev(() => INVO && ITAB === 0 && !!document.querySelector("#sScr .rack")));
  await pg.keyboard.press("KeyM");
  await pg.waitForTimeout(400);
  check(
    "map hologram draws",
    await ev(() => {
      const d = HOLO.c.getContext("2d").getImageData(0, 0, HOLO.c.width, HOLO.c.height).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 4) n += d[i] > 0;
      return ITAB === 3 && n > 5000;
    }),
  );
  await pg.keyboard.press("Escape");
  await pg.waitForTimeout(100);
  check("suit menu closes", await ev(() => !INVO));
  check("no page errors", errs.length === 0, errs.slice(0, 3));
  console.log(fails.length ? "FAILED: " + fails.join(", ") : "PASS");
  await b.close();
  process.exit(fails.length ? 1 : 0);
})();

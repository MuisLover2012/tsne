// Stairs (05e-stairs): stills of the Well's grand stair from the foot, the landing and the flank, and the draw time there.
//   node drift-game/tools/stairs.js [OUTDIR] [--perf] [--shots] [--spot name,x,y,a[,pitch]]
// Same luck every run, so two commits give the same picture except where the change shows. --perf prints renderWalk's average
// milliseconds at each spot (and at one looking away from the stair, which must not change).
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html#intro");
const args = process.argv.slice(2),
  OUT = args[0] && !args[0].startsWith("--") ? args[0] : "/tmp/stairs";
const SPOTS = [
  ["foot-up", 16, 7.5, Math.PI / 2, 0.05],
  ["foot-near", 16, 9.2, Math.PI / 2, 0.15],
  ["top-down", 16, 16.4, -Math.PI / 2, 0.1],
  ["flank", 12.3, 11.6, 0, 0.05],
  ["flank-hi", 16, 13.2, 0, 0.1],
  ["deck-down", 16, 24.5, -Math.PI / 2, 0.1],
  ["landing-up", 16, 16.9, Math.PI / 2, 0.08],
  ["away", 16, 6, -Math.PI / 2, 0],
];
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let s = 7;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await ctx.newPage();
  pg.on("pageerror", e => console.log("PAGE ERROR", e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    INTRO.on = true;
    introQuest(true);
    INTRO.step = 6;
    INTRO.met = true;
    INTRO.docks = 1;
    INTRO.manLv = 1;
    introGo("well");
    INTRO.lock = null;
    introFade(0);
    INTRO.seen = { well: 1, "berth-row": 1 };
    for (let i = 0; i < 60; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      updWalk(1 / 60);
    }
  });
  for (const [name, x, y, a, pitch] of SPOTS) {
    await pg.evaluate(
      s => {
        for (let i = 0; i < 4; i++) {
          Object.assign(P, { x: s.x, y: s.y, ex: s.x, ey: s.y, a: s.a, pitch: s.pitch, cr: 0, jz: 0, vx: 0, vy: 0 });
          TIME += 1 / 60;
          FDT = 1 / 60;
          updWalk(1 / 60);
        }
        Object.assign(P, { x: s.x, y: s.y, ex: s.x, ey: s.y, a: s.a, pitch: s.pitch, cr: 0, jz: 0 });
        $("toast").style.display = "none";
        introFade(0);
        renderWalk();
        present();
      },
      { x, y, a, pitch },
    );
    if (args.includes("--shots")) await pg.screenshot({ path: `${OUT}/${name}.png` });
    if (args.includes("--perf")) {
      const ms = await pg.evaluate(() => {
        const t = performance.now();
        for (let i = 0; i < 150; i++) renderWalk();
        return (performance.now() - t) / 150;
      });
      console.log(name.padEnd(12), ms.toFixed(2), "ms");
    }
  }
  await b.close();
})();

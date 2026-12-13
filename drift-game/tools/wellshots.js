// Stills of the Well from four fixed spots (lift arrival, landing parapet, ramp corner, plaza with the bar), the same every run:
// node drift-game/tools/wellshots.js [outdir] [--prefix x-] [--deck]  (default outdir /tmp; --deck also prints a hash of
// training deck frames, to see whether an engine change kept them identical)
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html#intro");
const args = process.argv.slice(2),
  arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d),
  OUT = args[0] && !args[0].startsWith("--") ? args[0] : "/tmp",
  PRE = arg("--prefix", "well-");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let s = 7;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  if (args.includes("--deck")) {
    // two stills of the training deck, looking down its long hall
    for (const [i, [x, y, a]] of [
      [2.5, 7.5, 0],
      [43.5, 3.5, Math.PI],
    ].entries()) {
      await pg.evaluate(
        ([x, y, a]) => {
          useLevel("training");
          resetRoom(0);
          while (LAZY.length) warmModels(50);
          introFade(0);
          Object.assign(P, { x, y, a, vx: 0, vy: 0 });
          renderWalk();
          present();
        },
        [x, y, a],
      );
      await pg.screenshot({ path: path.join(OUT, PRE + "deck-" + (i + 1) + ".png") });
    }
    console.log(
      "deck hash",
      await pg.evaluate(() => {
        useLevel("training");
        resetRoom(0);
        while (LAZY.length) warmModels(50);
        let h = 0;
        for (const [x, y, a] of [
          [3.5, 3.5, 0],
          [5.5, 8.5, 1.2],
          [10.5, 4.5, 3],
          [8.5, 12.5, -2],
        ]) {
          Object.assign(P, { x, y, a, vx: 0, vy: 0 });
          renderWalk();
          for (let i = 0; i < FB.length; i++) h = (h * 31 + FB[i]) | 0;
        }
        return h;
      }),
    );
  }
  const spots = await pg.evaluate(() => {
    INTRO.lock = null;
    INTRO.step = 3;
    INTRO.dressed = true;
    introGo("well");
    INTRO.lock = null;
    introFade(0);
    while (LAZY.length) warmModels(50);
    const G = WELL_GEO,
      [sx, sy] = LEVEL.spawn,
      bar = G.unit.bar.at(-7, -0.8);
    return [
      ["1-lift-arrival", sx, sy, -Math.PI / 2],
      ["2-landing-parapet", G.C - 3.5, G.C + 11.5, -Math.PI * 0.72],
      ["3-ramp-corner", ...G.at(G.foot - 30, 0.6), -0.35],
      ["4-plaza-bar", bar[0], bar[1], G.unit.bar.fa + Math.PI + 0.1],
    ];
  });
  for (const [n, x, y, a] of spots) {
    await pg.evaluate(
      ([x, y, a]) => {
        for (let i = 0; i < 90; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          Object.assign(P, { x, y, a, vx: 0, vy: 0 });
          INTRO.lock = null;
          updWalk(1 / 60);
          mdx = mdy = 0;
        }
        Object.assign(P, { x, y, a, vx: 0, vy: 0 });
        introFade(0);
        for (const id of ["toast", "prompt", "bark"]) $(id).style.visibility = "hidden";
        renderWalk();
        updHud(0);
        present();
      },
      [x, y, a],
    );
    await pg.screenshot({ path: path.join(OUT, PRE + n + ".png") });
  }
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();

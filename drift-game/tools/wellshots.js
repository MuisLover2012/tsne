// Stills of the Well from twenty fixed spots (lift arrival, the deck, the docks corridor and gate, the stair, the landing, the
// plaza's stalls and shops, the bar door), the same every run:
// node drift-game/tools/wellshots.js [outdir] [--prefix x-] [--deck]  (default outdir /tmp; --deck also prints a hash of
// training deck frames, to see whether an engine change kept them identical)
// --wear L [--up U]: try a level-wide `wear: { level: L, up: U }` on the Well (js/04h-wear.js) without editing its file;
// --only 02,11: just those spots
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html#intro");
const args = process.argv.slice(2),
  arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d),
  OUT = args[0] && !args[0].startsWith("--") ? args[0] : "/tmp",
  PRE = arg("--prefix", "well-");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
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
  const spots = await pg.evaluate(
    ([wl, up]) => {
      if (wl) LEVELS.well.wear = { level: +wl, up: +up, seed: 1 };
      INTRO.lock = null;
      INTRO.step = 3;
      INTRO.dressed = true;
      introGo("well");
      INTRO.lock = null;
      introFade(0);
      S.armed = false;
      while (LAZY.length) warmModels(50);
      const [sx, sy] = LEVEL.spawn,
        N = -Math.PI / 2;
      // name, x, y, facing, pitch (pixels up or down)
      return [
        ["01-lift-arrival", sx, sy, N, 0],
        ["02-deck-stair-top", 16, 24.6, N, -14],
        ["03-deck-to-docks", 19.5, 25.5, 0, 0],
        ["04-docks-corridor", 31, 25.5, 0, 0],
        ["05-docks-gate", 36.5, 25.5, 0, 0],
        ["06-top-gallery-west", 3.6, 25.2, N - 0.12, 0],
        ["07-flight-a", 16, 20.5, N, -10],
        ["08-landing", 16, 16.5, N, -10],
        ["09-landing-west", 15.5, 16.4, Math.PI - 0.45, 0],
        ["10-flight-b", 16, 12.5, N, -8],
        ["11-plaza-bar", 16, 9.4, N, 0],
        ["12-west-row", 16.2, 7.3, Math.PI, 0],
        ["13-east-row", 15.8, 7.3, 0, 0],
        ["14-noodle-counter", 11.8, 12.4, 1.65, 0],
        ["15-repair-shop", 11.6, 12.3, Math.PI - 0.1, 0],
        ["16-water-and-pawn", 12.4, 6.3, -2.35, 0],
        ["17-parts-and-suits", 20.9, 10.2, 0.45, 0],
        ["18-job-boards", 21, 6.6, N, 0],
        ["19-plaza-back", 16, 4.6, -N, 6],
        ["20-over-the-rail", 4.55, 12.5, 0.5, -40],
      ];
    },
    [arg("--wear", ""), arg("--up", "0")],
  );
  const only = arg("--only", "") && arg("--only", "").split(",");
  for (const [n, x, y, a, pitch] of spots) {
    if (only && !only.some(o => n.startsWith(o))) continue;
    await pg.evaluate(
      ([x, y, a, pitch]) => {
        for (let i = 0; i < 90; i++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          Object.assign(P, { x, y, a, pitch, vx: 0, vy: 0 });
          INTRO.lock = null;
          updWalk(1 / 60);
          mdx = mdy = 0;
        }
        Object.assign(P, { x, y, a, pitch, vx: 0, vy: 0 });
        introFade(0);
        for (const id of ["toast", "prompt", "bark"]) $(id).style.visibility = "hidden";
        renderWalk();
        updHud(0);
        present();
      },
      [x, y, a, pitch],
    );
    await pg.screenshot({ path: path.join(OUT, PRE + n + ".png") });
  }
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();

// Frame time of the ambush flight, drawn: node drift-game/tools/flighttime.js [--secs 30]
// Plays the flight with the test bot (tools/spacebot.js) and times update + draw + post pass of every frame once the
// fight has come (and, apart, the quiet lane before it). Prints average, 95th percentile and worst, in ms, per part.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const arg = (n, d) => (process.argv.includes(n) ? +process.argv[process.argv.indexOf(n) + 1] : d);
const SECS = arg("--secs", 30);
(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 960, height: 540 } });
  await c.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let a = 777;
    Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await c.newPage();
  pg.on("pageerror", e => console.log("PAGE ERROR", e.message));
  await pg.goto(URL + "#ambush=flight");
  await pg.waitForTimeout(1200);
  await pg.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "spacebot.js"), "utf8") });
  const out = await pg.evaluate(secs => {
    const slow = [],
      quiet = [],
      fight = [],
      st = {};
    let t0 = null;
    for (let i = 0; i < (secs + 80) * 60; i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      if (SF.came) botFlight((t0 ??= TIME) && TIME - t0, st);
      const a = performance.now();
      (MODES[MODE] || MODES.walk).upd(1 / 60);
      mdx = mdy = 0;
      (MODES[MODE] || MODES.walk).draw(1 / 60);
      present();
      const ms = performance.now() - a;
      (SF.came ? fight : quiet).push(ms);
      if (SF.came && ms > 16) slow.push([+(TIME - t0).toFixed(1), +ms.toFixed(0)]);
      if (MODE !== "ship" || SF.dead > 0 || shipHull() <= 0) break;
      if (t0 !== null && TIME - t0 > secs) break;
    }
    const s = a => {
      a = a.slice().sort((x, y) => x - y);
      return a.length
        ? {
            n: a.length,
            avg: +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2),
            p95: +a[Math.floor(a.length * 0.95)].toFixed(2),
            worst: +a[a.length - 1].toFixed(2),
          }
        : null;
    };
    return {
      quiet: s(quiet),
      fight: s(fight),
      slow: slow
        .slice(0, 40)
        .map(a => a.join("s:") + "ms")
        .join(" "),
    };
  }, SECS);
  console.log("frame ms (update+draw+present)", JSON.stringify(out));
  await b.close();
})();

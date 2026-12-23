// The first space fight, played by scripted pilots at 60 steps a second: node drift-next/tools/flight.js [seeds] (NODE_PATH=$(npm root -g)), about 5 s.
// One that dodges must win, one that flies straight on must lose; "novice" (sways, half blind) shows how hard it is.
const { chromium } = require("playwright");
const seeds = (process.argv[2] || "7,21,99").split(",").map(Number);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 480, height: 270 } }),
    bad = [];
  p.on("pageerror", e => bad.push(e.message));
  p.on("console", m => m.type() === "error" && bad.push(m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + require("path").resolve(__dirname, "../index.html") + "#place-flight");
  const out = await p.evaluate(seeds => ((PLAYING = true), (HUD.menu = null), seeds.flatMap(s => ["dodge", "novice", "straight"].map(w => HELMTEST.play(w, 240, s)))), seeds);
  for (const o of out) {
    const ok = o.who === "novice" || o.end === (o.who === "dodge" ? "won" : "lost");
    if (!ok) bad.push(o.who + " " + o.end);
    console.log(`${ok ? "ok  " : "FAIL"} ${o.who.padEnd(8)} ${o.end} after ${o.secs} s, ${o.plates} plates left, ${o.hits} hits, ${o.past} close passes`);
  }
  bad.forEach(e => console.log("FAIL", e));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();

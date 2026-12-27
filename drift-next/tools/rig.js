// Every body in the game by one set of rules (BODIES.md): node drift-next/tools/rig.js [--only berth-row,bar,you] [--secs 12] [--pics DIR] (NODE_PATH=$(npm root -g))
// Loose joints, hands off what they hold, wrists and necks bent too far, limbs in the room, in the body itself or in somebody else. Exit 1 on a fault
// that is not in tools/rig-known.json (what we looked at and left as it is). About a minute: the places are shared out over four pages.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), secs = +(arg("--secs") || 12); // prettier-ignore
const FLAGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], INDEX = "file://" + path.resolve(__dirname, "../index.html"); // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: FLAGS });
  let bad = 0;
  const page = async () => {
    const p = await b.newPage({ viewport: { width: 480, height: 270 } });
    p.on("pageerror", e => (bad++, console.log("ERR", e.message, (e.stack || "").split("\n")[1])));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto(INDEX);
    await p.evaluate(() => (saveNow = () => {}));
    await p.addScriptTag({ path: path.join(__dirname, "rig-page.js") });
    return p;
  };
  const first = await page(), all = await first.evaluate(() => Object.keys(PLACES).filter(id => !/test|^ship$|flight|breakfly/.test(id))), jobs = all.filter(id => !only.length || only.includes(id)); // prettier-ignore
  jobs.sort((x, y) => /well|berth|lung/.test(y) - /well|berth|lung/.test(x)); // (the full ones first)
  const work = async p => {
    for (let id; (id = jobs.shift()); ) {
      const t0 = Date.now();
      const n = await p.evaluate(([id, s]) => RIG.place(id, s), [id, secs]).catch(e => (bad++, "FAIL " + e.message.slice(0, 300)));
      const r = await p.evaluate(() => RIG.told());
      bad += r.rows.length;
      console.log(`${id}: ${n} people, ${r.rows.length} faults (${((Date.now() - t0) / 1000).toFixed(0)} s)` + r.rows.map(l => "\n   " + l).join(""));
      if (pics && r.pic) fs.writeFileSync(path.join(pics, `rig-${id}.jpg`), Buffer.from(r.pic.split(",")[1], "base64"));
    }
  };
  if (pics) fs.mkdirSync(pics, { recursive: true });
  await Promise.all([first, ...(await Promise.all(Array.from({ length: Math.min(3, jobs.length - 1) }, page)))].map(work));
  await b.close();
  process.exit(bad ? 1 : 0);
})();

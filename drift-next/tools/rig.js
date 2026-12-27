// Every body in the game by one set of rules (BODIES.md): node drift-next/tools/rig.js [--only berth-row,bar,you,talk,grand:lung] [--secs 12] [--pics DIR] (NODE_PATH=$(npm root -g))
// Loose joints, hands off what they hold, wrists and necks bent too far, limbs in the room, in the body itself or in somebody else. Exit 1 on a fault
// that is not in tools/rig-known.json (what we looked at and left as it is). The places, a talk with everybody, the chapters of the big quests and all you do yourself, shared out over four pages: about two minutes; --only for what you changed.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--only").split(",").filter(Boolean), pics = arg("--pics"), secs = +(arg("--secs") || 12); // prettier-ignore
const FLAGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], KNOWN = require("./rig-known.json"), INDEX = "file://" + path.resolve(__dirname, "../index.html"); // prettier-ignore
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
  const first = await page(), all = await first.evaluate(() => Object.keys(PLACES).filter(id => !/test|^ship$|flight|breakfly/.test(id)).concat(["you 0 6", "you 6 12", "you 12 14", "you 14 17", "stairs 0", "stairs 1", "stairs 2", "stairs 3", "stairs 4"], ["berth-row", "well", "bar", "docks", "lung", "gather"].map(id => "talk:" + id), PARTS.map(q => q[1]).filter(id => id.startsWith("grand:")))), jobs = all.filter(id => !only.length || only.some(o => id === o || id.split(/[ :]/)[0] === o)); // prettier-ignore
  jobs.sort((x, y) => /well|berth|lung/.test(y) - /well|berth|lung/.test(x)); // (the full ones first)
  const work = async p => {
    for (let id; (id = jobs.shift()); ) {
      const t0 = Date.now();
      const n = await p.evaluate(([id, s]) => (id.startsWith("you") ? RIG.own(id.split(" ").slice(1)) : id.startsWith("stairs") ? RIG.stairs(+id.slice(7)) : RIG.place(id, s)), [id, secs]).catch(e => (bad++, "FAIL " + e.message.slice(0, 300)));
      const r = await p.evaluate(() => RIG.told());
      r.rows = r.rows.filter(l => !Object.entries(KNOWN).some(([k, v]) => k && k.split(" + ").every(q => l.includes(q)) && +l.split(": ").pop().split(" ")[0] <= v[0]));
      bad += r.rows.length;
      console.log(`${id}: ${n} people, ${r.rows.length} faults (${((Date.now() - t0) / 1000).toFixed(0)} s)` + r.rows.map(l => "\n   " + l).join(""));
      if (pics && r.pic) fs.writeFileSync(path.join(pics, `rig-${id.replace(/[ :]/g, "-")}.jpg`), Buffer.from(r.pic.split(",")[1], "base64"));
    }
  };
  if (pics) fs.mkdirSync(pics, { recursive: true });
  await Promise.all([first, ...(await Promise.all(Array.from({ length: Math.min(3, jobs.length - 1) }, page)))].map(work));
  await b.close();
  process.exit(bad ? 1 : 0);
})();

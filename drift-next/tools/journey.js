// The first half of the story in one go, on foot, from the mirror to the docks, as three kinds of player: node drift-next/tools/journey.js [--who hauler,thief,guard]
// [--no-saves] [--pics DIR] (NODE_PATH=$(npm root -g)), about 2 minutes each. Nothing is skipped: every door, lift and lock by its own use, the first
// space fight by the pilot of js/31, the ambush, the walk outside. Watched all the way: where you get stuck and who stands there, two voices at once,
// marks that point elsewhere than where a step ends, steps that begin twice, saves (each loaded in a page of its own), and the slowest frames and why. (from the mirror to the ship leaving the docks; the rest: journey-b.js)
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), only = arg("--who"), pics = arg("--pics"), GO = require("./journey-ways.js"), TOOLS = require("./journey-hands.js"); // prettier-ignore
const FLAGS = ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], INDEX = "file://" + path.resolve(__dirname, "../index.html"); // prettier-ignore
let bad = 0;
const say = (ok, words) => (ok || bad++, console.log(`${ok ? "ok  " : "FAIL"} ${words}`));

const page = async b => {
  const p = await b.newPage({ viewport: { width: 640, height: 360 } }), errors = []; // prettier-ignore
  p.on("pageerror", e => errors.push(e.message + (e.stack || "").split("\n").slice(1, 3).join(" ")));
  p.on("console", m => m.type() === "error" && errors.push(m.text().slice(0, 400)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  return Object.assign(p, { errors });
};
(async () => {
  const b = await chromium.launch({ args: FLAGS });
  for (const who of Object.keys(GO.players).filter(w => !only || only.split(",").includes(w))) {
    console.log(`\n===== ${who} =====`);
    const p = await page(b), saves = [], t0 = Date.now(); // prettier-ignore
    await p.goto(INDEX);
    await p.evaluate(() => localStorage.clear());
    await p.evaluate(TOOLS);
    await p.evaluate(GO.TOOLS);
    let ok = true, n = 0; // prettier-ignore
    const from = +arg("--from") || 0, keep = (n, text) => fs.writeFileSync(path.join(require("os").tmpdir(), `journey-${who}-${n}.json`), text); // (--from N: go on after part N of the last run) // prettier-ignore
    if (from) await p.evaluate(t => { localStorage.setItem(SAVE_KEY, t); saveLoad(); menuShut(); PLAYING = true; J.loading = true; J.s(3); J.loading = false; }, fs.readFileSync(path.join(require("os").tmpdir(), `journey-${who}-${from}.json`), "utf8")); // prettier-ignore
    for (const [name, f, a] of GO.players[who]) {
      if (n++ < from) continue;
      const r = await p.evaluate(f, a).catch(e => ({ err: e.message.split("\n").slice(0, 4).join(" ").replace("page.evaluate: ", "") }));
      const err = r && r.err;
      const st = await p.evaluate(() => J.state()).catch(() => ({}));
      say(!err, `${name}: ${err || `${st.place} ${st.at}, ${st.step}, ${st.cells} cells`}`);
      if (pics && fs.existsSync(pics)) fs.writeFileSync(`${pics}/${who}-${name.replace(/\W+/g, "-")}.png`, Buffer.from((await p.evaluate(() => (drawNow(), PLAYTEST.draw()))).split(",")[1], "base64")); // prettier-ignore
      if (err) { ok = false; break; } // prettier-ignore
      if (/mirror|bed/.test(name)) continue;
      saves.push([name, st, await p.evaluate(() => J.save())]);
      if (saves[saves.length - 1][2].text) keep(n, saves[saves.length - 1][2].text);
    }
    const end = await p.evaluate(() => ({ log: J.log, frames: J.frames.sort((a, b) => b.ms - a.ms), n: J.n, clock: J.clock, facts: Object.entries(LEDGER.facts).filter(([k, v]) => typeof v !== "object").map(([k, v]) => k + "=" + v).join(" "), steps: Object.keys(J.steps).join(" ") })); // prettier-ignore
    console.log(`${ok ? "to the end" : "NOT to the end"}: ${Math.round(end.clock)} s of game in ${Math.round((Date.now() - t0) / 1000)} s`);
    console.log("facts: " + end.facts);
    for (const l of end.log) console.log("  " + l);
    const seen = {};
    for (const f of end.frames) { const k = f.at + f.why.split(" ")[0]; if (!seen[k]) ((seen[k] = 1), Object.keys(seen).length < 14 && console.log(`  frame ${f.ms.toFixed(0)} ms, ${f.at}, "${f.step}": ${f.why}`)); } // prettier-ignore
    console.log(`  over 9 ms: ${end.frames.length} of ${end.n} frames`);
    for (const e of [...new Set(p.errors)].slice(0, 8)) say(false, "the page: " + e);
    await p.close();
    if (args.includes("--no-saves")) continue;
    // every save, opened as a player would
    for (const [name, st, s] of saves) {
      if (!s.text) { say(false, `save after "${name}": there is none`); continue; } // prettier-ignore
      const q = await page(b);
      await q.addInitScript(t => localStorage.setItem("drift-next:1", t), s.text);
      await q.goto(INDEX);
      const r = await q.evaluate(was => {
        const row = [...document.querySelectorAll("#mrows button")].find(b => b.textContent.startsWith("Go on"));
        if (!row) return { err: "no Go on" };
        row.click();
        PLAYTEST.step(3);
        const x = BODY.x, z = BODY.z, open = bodyPeople().filter(p => p.at && !p.hidden && len2(p.at[0] - x, p.at[p.at.length - 1] - z) < 0.3).map(p => p.id), m = PEOPLE.find(p => p.id === "man"); // prettier-ignore
        return { back: STORY.find(q => q.id === was)?.back, place: PLACE.id, step: QUEST.step, at: [x, BODY.y, z].map(v => +v.toFixed(1)), cells: QUEST.cells, wear: HANDS.wear, man: WITH.on, near: m && !m.hidden ? +len2(m.pos[0] - x, m.pos[2] - z).toFixed(1) : null, in: open, solid: !clearAt(x, z, 0.2), line: (el("line") || {}).textContent || "" }; // prettier-ignore
      }, JSON.parse(s.text).quest.step).catch(e => ({ err: e.message.slice(0, 200) })); // prettier-ignore
      const kept = JSON.parse(s.text), w = []; // prettier-ignore
      if (r.err) w.push(r.err);
      else {
        if (r.place !== kept.place) w.push(`place ${r.place}, saved ${kept.place}`);
        if (r.step !== kept.quest.step && r.step !== r.back) w.push(`step ${r.step}, saved ${kept.quest.step}`);
        if (Math.hypot(r.at[0] - kept.at[0], r.at[2] - kept.at[1]) > 0.6 && !/^ad-|board|out|raid/.test(r.step)) w.push(`you stand at ${r.at}, saved ${kept.at}`);
        if (r.cells !== kept.quest.cells) w.push(`${r.cells} cells, saved ${kept.quest.cells}`);
        if (st.man && ["docks"].includes(r.step) && kept.place !== "raid" && !(r.near < 3)) w.push(`he is ${r.near} m away`);
        if (r.in.length) w.push("you stand in " + r.in);
        if (r.wear !== st.wear) w.push(`you wear ${r.wear}, before ${st.wear}`);
      }
      w.push(...[...new Set(q.errors)].slice(0, 3));
      say(!w.length, `save after "${name}" (${kept.place}, ${kept.quest.step}${kept.quest.step !== st.step ? ", you were at " + st.step : ""})${w.length ? ": " + w.join("; ") : ""}`);
      await q.close();
    }
  }
  await b.close();
  console.log(bad ? `\n${bad} FAILED` : "\nall well");
  process.exit(bad ? 1 : 0);
})();

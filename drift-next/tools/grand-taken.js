// Plays chapter D (js/77-taken.js) from the first breath to the open door of the room with the table: every end that leads here, one line each: ok or what is wrong.
// NODE_PATH=$(npm root -g) nice node tools/grand-taken.js [--only WORDS] [--pics DIR] [--size 640x360]      LOG=1: all that was said
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2), take = k => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : null); // prettier-ignore
const only = take("--only"), pics = take("--pics"), size = (take("--size") || "640x360").split("x").map(Number); // prettier-ignore
const AFTER = { "fall.choice": "after", "adrift.next": "after" };
// the whole chapter in one go, by somebody who does one thing and otherwise lets it come (what else you can do in each event: tools/lived/taken.js)
// how: "burn" away from the line, "shoot" it, nothing; near: walks to the door by themselves
const RUNS = {
  "out with him, fought, from Run's own ship": { drift: true, how: "burn", facts: { ...AFTER, "big.end": "out", "big.man": "with" }, want: { "taken.man": "sold", "taken.line": "fought" } },
  "out with him, cut": { how: "shoot", door: true, facts: { ...AFTER, "big.end": "out", "big.man": "with", "you.from": "tinker" }, want: { "taken.man": "sold", "taken.line": "cut" } },
  "deal, he stays": { facts: { ...AFTER, "big.end": "deal", "big.man": "stays", "you.from": "choir" }, want: { "taken.man": "stayed", "taken.line": "still", "taken.act": "quiet", "taken.deal": "nothing", "taken.ate": "no" } },
  "he is dead": { how: "burn", door: true, facts: { ...AFTER, "big.end": "out", "big.man": "dead", "you.from": "guard" }, want: { "taken.man": "dead" } },
  "turned for home, alone": { how: "shoot", facts: { "fall.choice": "home", "adrift.next": "home", "you.from": "thief" }, want: { "taken.man": "never", "taken.line": "cut" } },
  "saved on the way, and opened": { save: "line", facts: { ...AFTER, "big.end": "out", "big.man": "with" }, want: { "taken.man": "sold" } },
  "saved at the table, and opened": { save: "table", facts: { ...AFTER, "big.end": "out", "big.man": "with" }, want: { "taken.man": "sold", "taken.at": "up" } },
}; // prettier-ignore
function tools() {
  cv.requestPointerLock = null;
  window.takenPlay = (r, name) => {
    if (STAGE.on) ((STAGE.on.done = null), stageStop(true));
    TAKEN.k = "";
    TAKENT.on = false;
    LEDGER.facts = {};
    for (const k in r.facts) factSet(k, r.facts[k]);
    placeStart("docks" in PLACES ? "docks" : PLACE.id);
    if (r.drift) awayDrift();
    window.R = { r, name, t: 0, log: [], told: new Set(), picks: [], seen: "", ms: 0 };
    grandTry("taken");
  };
  // goes on until `stop` (js) is true, the chapter is over, or it hangs
  window.takenOn = (stop, wall) => {
    const f = stop && new Function("return " + stop), t0 = performance.now(); // prettier-ignore
    while (performance.now() - t0 < wall) {
      const a = performance.now(), fight = TAKEN.k === "fight" && !TAKEN.over; // prettier-ignore
      KEYS.KeyS = fight && R.r.how === "burn";
      HELM.trig = fight && R.r.how === "shoot" && !TAKEN.freeAt;
      if (HELM.trig) ((HELM.aim[0] = 0.035), (HELM.aim[1] = 0.07));
      if (R.r.door && TAKENT.on && TAKENT.k === "feet") { if (!R.stood) ((R.stood = true), bodyPlace(23.6, 28, 0)); if (TAKENT.seen.open) bodyPlace(26, 28, 0); } // prettier-ignore
      PLAYTEST.step(0.1, 30);
      R.t += 0.1;
      R.ms = Math.max(R.ms, performance.now() - a);
      const now = TAKEN.k + (STAGE.on ? ":" + STAGE.on.id : "");
      if (now !== R.seen) (R.log.push(`${now}@${R.t.toFixed(0)}`), (R.seen = now), (R.since = R.t));
      for (const b of HUD.bubbles) if (b.t > 0 && !R.told.has(b.text)) (R.told.add(b.text), R.log.push(`"${b.text}"`));
      if (QUEST.step !== "taken") return "end";
      if (f && f()) return "at";
      if (R.t - R.since > 170) return "stuck";
      if (TALK.on && TALK.ready) {
        const i = R.picks.findIndex(p => TALK.opts.some(o => o[0].includes(p))), n = i < 0 ? 0 : TALK.opts.findIndex(o => o[0].includes(R.picks[i])); // prettier-ignore
        if (i >= 0) R.picks.splice(i, 1);
        R.log.push("> " + TALK.opts[n][0]);
        talkPick(n);
      } else if (TALK.on) talkNext();
    }
    return "more";
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let bad = 0;
  try {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } }), errs = []; // prettier-ignore
    p.on("pageerror", e => errs.push("ERR " + e.message));
    p.on("console", m => ["error", "warning"].includes(m.type()) && !/GL Driver|GPU stall/.test(m.text()) && errs.push(m.text().slice(0, 400)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    p.setDefaultTimeout(200000);
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.waitForFunction(() => typeof takenGo === "function" && typeof PLACE === "object" && !!PLACE);
    await p.evaluate(tools);
    await p.evaluate(() => drawNow());
    if (pics) fs.mkdirSync(pics, { recursive: true });
    const on = async stop => { let g; const t0 = Date.now(); do g = await p.evaluate(q => takenOn(q, 8000), stop); while (g === "more" && Date.now() - t0 < 400000); return g; }; // prettier-ignore
    for (const name in RUNS) {
      const r = RUNS[name], wrong = [], t0 = Date.now(); // prettier-ignore
      if (only && !name.includes(only)) continue;
      errs.length = 0;
      await p.evaluate(([r, name]) => takenPlay(r, name), [r, name]);
      if (r.save) {
        const at = await on(r.save === "table" ? "TAKEN.k==='table' && TAKENT.on && TAKENT.t > 4" : "TAKEN.k==='line'");
        const ok = await p.evaluate(() => { const was = fact("taken.at"); if (!was) saveNow(); if (STAGE.on) ((STAGE.on.done = null), stageStop(true)); if (TALK.on) ((TALK.done = null), talkShut()); TAKEN.k = ""; TAKENT.on = false; HELM.on = false; const ok = saveLoad(); playGo(); PLAYTEST.step(0.5); return [ok, QUEST.step, fact("taken.at") === was]; }); // prettier-ignore
        if (at !== "at" || !ok[0] || ok[1] !== "taken" || !ok[2]) wrong.push("the save: " + JSON.stringify([at, ok]));
      }
      const got = await on(null);
      if (pics) fs.writeFileSync(`${pics}/${name.replace(/\W+/g, "-")}.jpg`, Buffer.from((await p.evaluate(() => (drawNow(), cv.toDataURL("image/jpeg", 0.9)))).split(",")[1], "base64"));
      const o = await p.evaluate(() => ({ t: R.t, log: R.log, seen: R.seen, place: PLACE.id, step: QUEST.step, pose: !!BODY.pose, stage: STAGE.on && STAGE.on.id, ring: fact("ring.on"), done: fact("grand.taken"), at: [BODY.x, BODY.z].map(v => +v.toFixed(1)), left: R.picks, facts: Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => /^taken\.|folk\.toll$/.test(k))), helm: HELM.on, out: CHASE.out }));
      if (got !== "end") wrong.push(`stuck in ${o.seen}`);
      if (o.place !== "gather" || !o.ring || !o.done || o.helm || o.out) wrong.push("world: " + JSON.stringify(o));
      if (got === "end" && (o.at[0] < 14 || o.at[0] > 30 || o.at[1] < 22 || o.at[1] > 34.3)) wrong.push("you stand at " + o.at);
      if (o.left.length) wrong.push("never offered: " + o.left);
      for (const k in r.want) if (o.facts[k] !== r.want[k]) wrong.push(`${k} is ${o.facts[k]}`);
      wrong.push(...new Set(errs));
      if (wrong.length) bad++;
      console.log(`${wrong.length ? "WRONG" : "ok   "} ${name}: ${o.t.toFixed(0)} s, ${JSON.stringify(o.facts)} ${wrong.join("; ")} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
      if (process.env.LOG) console.log("   " + o.log.join(" | "));
    }
  } catch (e) { console.log("TOOL", e.message); bad = 1; } finally { await b.close(); } // prettier-ignore
  process.exit(bad ? 1 : 0);
})();

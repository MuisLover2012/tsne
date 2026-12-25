// Plays the small jobs (content/jobs.js) by every way, and says what came of it and what you then see. node tools/jobs.js [--only shove,heat] [--pics DIR]
// NODE_PATH=$(npm root -g). Exit 1 if a way does not end where it should.
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null),
  only = take("--only") && take("--only").split(","),
  pics = take("--pics");
// ---------- in the page ----------
function tools() {
  const T = (window.JT = {});
  // a game in the middle: this background, these cells and facts, in this place
  T.begin = (from, cells, facts, place, at) => {
    if (TALK.on) ((TALK.done = null), talkShut());
    HUD.bubbles.forEach(b => (b.t = 0));
    menuShut();
    PLAYING = true;
    LEDGER.facts = {};
    mindsNew();
    JOBNOW.at = null;
    if (from) factSet("you.from", from);
    Object.assign(QUEST, { on: false, dressed: true, cells, beats: [], step: "free", busy: false, seated: false });
    for (const k in facts) factSet(k, facts[k]);
    T.go(place, at);
  };
  T.go = (place, at) => {
    for (const n of SCENES.keeps || []) delete KEPT[n]; // (a place opened from a script leaves its keeps behind)
    placeStart(place);
    HANDS.wear = "day";
    QUEST.on = true;
    WITH.on = false;
    if (at) bodyPlace(at[0], at[1], at[2], at[4]);
    BODY.pitch = 0;
    PLAYTEST.step(0.5, 30);
  };
  T.at = (x, z, yaw, pitch, y) => (bodyPlace(x, z, yaw, y), (BODY.pitch = pitch || 0), PLAYTEST.step(0.1, 30));
  T.step = s => PLAYTEST.step(s, 30);
  T.use = (id, words) => {
    if (words === "Talk to Venn" && jobWho("venn") && jobWho("venn").shut) words = "Wake Venn";
    // the row that says this, wherever it is; false if nothing says it
    const [w, by] = words.split("@"); // ("Talk@w1": that person's)
    words = w;
    const far = u => ((q = val(u.at)) => len3(q[0] - BODY.x, q[1] - BODY.y - 1, q[2] - BODY.z))();
    const u = PLACE.uses.filter(u => (!by || u.who === by) && ((u.say && u.say() === words) || (u.say2 && u.say2() === words))).sort((a, b) => far(a) - far(b))[0]; // (the nearest)
    if (!u) return false;
    const second = u.say() !== words;
    USE = u;
    second ? u.go2() : u.go();
    PLAYTEST.step(0.1, 30);
    return true;
  };
  T.pick = words => {
    for (let i = 0; i < 400 && TALK.on && !TALK.ready; i++) PLAYTEST.step(0.05, 30), !TALK.ready && TALK.on && (TALK.t = 0);
    const i = (TALK.opts || []).findIndex(o => o[0].startsWith(words));
    if (!TALK.on || i < 0) return "no such choice: " + words + " | " + (TALK.on ? TALK.opts.map(o => o[0]).join(" / ") : "no talk");
    talkPick(i);
    PLAYTEST.step(0.05, 30);
    return true;
  };
  T.end = () => {
    for (let i = 0; i < 400 && TALK.on; i++) TALK.ready ? talkPick(TALK.opts.length - 1) : ((TALK.t = 0), PLAYTEST.step(0.05, 30));
    PLAYTEST.step(0.1, 30);
  };
  // who stands where, for the report
  T.see = ids =>
    ids
      .map(id => {
        const p = jobWho(id);
        return p ? `${id} ${p.hidden ? "gone" : p.pos[0].toFixed(1) + "," + p.pos[2].toFixed(1) + (p.sitting ? " sits" : "")}` : id + " -";
      })
      .join("; ");
  T.shot = at => {
    if (at) (bodyPlace(at[0], at[1], at[2], at[5]), (BODY.pitch = at[3] || 0), (BODY.low = at[4] || 0));
    document.getElementById("start").hidden = true;
    const cam = bodyCam(1);
    useLook(cam);
    if (!at || !at[6]) (handsPlace(cam), selfPlace(cam));
    hudTick(0.001);
    drawFrame(cam, 0);
    drawFrame(cam, 0.1);
  };
}
// ---------- the ways: [job, way, where it ends, from, cells, facts, steps] ; a step: ["go", place, at] ["use", words] ["pick", words] ["end"] ["wait", s] ["at", x, z, yaw] ["see", ids] ["pic", name, at] ----------
const HALL = ["go", "berth-row", [29.2, 1.6, -0.9]],
  SHOVED = [HALL, ["wait", 45], ["see", ["tarn", "venn"]]],
  AGAIN = ["go", "berth-row", [33, 2, -2.6]],
  OUT = { "job.shove.seen": true };
const WAYS = [
  ["shove", "pay", "in", "", 5, {}, [...SHOVED, ["pic", "shove-floor", [30.4, 2.5, -2.45, -0.28]], ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "Here. Four"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 22], ["see", ["tarn", "venn"]], ["pic", "shove-in", [30.1, -0.55, -1.0, -0.2]], AGAIN, ["see", ["tarn", "venn"]], ["pic", "shove-in-again", [30.1, -0.55, -1.0, -0.2]]]],
  ["shove", "talk", "in", "", 1, {}, [...SHOVED, ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "He can't earn"], ["wait", 0.3], ["end"], ["at", 28, 2.6, -0.6], ["wait", 20], ["see", ["tarn", "venn"]]]],
  ["shove", "guard", "in", "guard", 1, {}, [HALL, ["at", 30.3, 0.9, -1.75], ["wait", 1.6], ["pic", "shove-stepin", [30.3, 1.0, -1.75, -0.1]], ["use", "Step in"], ["pick", "The rounds"], ["end"], ["wait", 12], ["see", ["tarn", "venn"]]]],
  ["shove", "hauler", "in", "hauler", 1, {}, [...SHOVED, ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "My old crew"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 20], ["see", ["tarn", "venn"]]]],
  ["shove", "choir", "in", "choir", 1, {}, [...SHOVED, ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "The Drift"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 20], ["see", ["tarn", "venn"]]]],
  ["shove", "bought", "mine", "", 5, {}, [...SHOVED, ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "And if I"], ["pick", "Four cells"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 12], ["see", ["tarn", "venn"]], ["pic", "shove-mine", [31.4, 2.6, -0.9, -0.15]], ["at", 29, 1.8, -1.7], ["use", "Talk to Venn"], ["pick", "The hall"], ["end"]]],
  ["shove", "gift", "in", "", 5, {}, [...SHOVED, ["at", 30.2, -0.2, -1.8], ["use", "Talk to Tarn"], ["pick", "And if I"], ["pick", "Four cells"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 12], ["at", 29, 1.8, -1.7], ["use", "Talk to Venn"], ["pick", "It's your bed"], ["end"], ["at", 28, 2.6, -0.6], ["wait", 20], ["see", ["tarn", "venn"]]]],
  ["shove", "tin", "well", "thief", 1, {}, [...SHOVED, ["use", "Talk to Venn"], ["pick", "Did you leave"], ["end"], ["at", 31.4, -2.9, 0], ["use", "Take the tin"], ["wait", 1.5], ["at", 30, 1.6, -2], ["use", "Talk to Venn"], ["end"], ["wait", 30], ["see", ["tarn", "venn"]], ["go", "well", [44.9, -3.0, -0.7]], ["see", ["venn"]], ["pic", "shove-well", [48.6, -3.0, -2.4, -0.12, 0, 6.6]], ["use", "Talk to Venn"], ["end"]]],
  ["shove", "told", "tarnout", "", 1, {}, [...SHOVED, ["use", "Talk to Venn"], ["pick", "How can he"], ["end"], ["wait", 3], ["js", "{ const h = jobWho('hob'); JT.at(h.pos[0] + 0.5, h.pos[2] + 1.2, -1.8); }"], ["use", "Ask whose name is on 25"], ["pick", "Venn is in"], ["end"], ["wait", 45], ["see", ["hob", "tarn", "venn"]], ["pic", "shove-tarnout", [31.2, 2.6, -0.75, -0.12]]]],
  ["heat", "quiet", "kept", "", 1, {}, [["go", "berth-row", [18.6, 5.6, 2.6]], ["use", "Look at it"], ["wait", 0.5], ["use", "Look closer"], ["pic", "heat-dead", [19.6, 5.0, 2.65, -0.42]], ["at", 18.8, 1.2, -1.57], ["use", "Hold a hand to it"], ["pic", "heat-door", [19.6, 1.9, -2.0, -0.3]], ["at", 52.5, 1.4, 1], ["use", "Talk to Odd"], ["pick", "There was broom"], ["pic", "heat-odd", null], ["pick", "I never saw"], ["end"], AGAIN, ["see", ["odd", "dena", "w3"]], ["pic", "heat-cup", [52.6, 0.55, -1.75, -0.45]], ["at", 52.5, -0.3, -1.6], ["use", "Drink"], ["wait", 3]]],
  ["heat", "asked", "back", "", 1, { "job.heat.straw": true }, [["go", "berth-row", [52.5, 1.4, 1]], ["use", "Talk to Odd"], ["pick", "There was broom"], ["pick", "Put it back"], ["end"], ["at", 54, 1.4, 1], ["wait", 50], ["see", ["odd", "dena", "w3"]], ["pic", "heat-back", [20.1, 5.1, 2.9, -0.3]]]],
  ["heat", "choir", "back", "choir", 1, { "job.heat.light": true }, [["go", "berth-row", [52.5, 1.4, 1]], ["use", "Talk to Odd"], ["pick", "It is warm"], ["pick", "The old words"], ["end"], AGAIN, ["see", ["odd", "dena", "w3"]]]],
  ["heat", "line", "told", "", 1, { "job.heat.straw": true, "job.heat.light": true }, [["go", "berth-row", [18.9, 1.5, 1.9]], ["use", "Talk@w1"], ["pick", "It was Odd"], ["end"], ["wait", 8], ["pic", "heat-told", [20.6, 1.9, 3.7, -0.12]], ["wait", 32], ["see", ["w1", "odd", "dena"]], ["pic", "heat-broom", [52, 0.9, 0.75, -0.42]]]],
  ["heat", "coil", "both", "", 4, { "job.heat.seen": true }, [["go", "berth-row", [37.4, 1.6, -1.2]], ["pic", "heat-patch", [37.0, 1.5, -0.8, -0.1]], ["use", "Talk@patch"], ["pick", "Three cells"], ["end"], ["at", 18.4, 5.9, 3.1], ["use", "Put the coil in"], ["wait", 4], ["see", ["w1", "odd", "dena"]], ["pic", "heat-both", [19.9, 5.2, 2.75, -0.3]]]],
  ["heat", "tinker", "both", "tinker", 0, {}, [["go", "berth-row", [18.6, 5.6, 2.6]], ["use", "Look at it"], ["use", "Wake the old winding"], ["wait", 4], ["see", ["odd", "dena", "w3"]]]],
  ["box", "shut", "straight", "", 0, {}, [["go", "well", [49.6, 19.8, 1.57, 0, 6.6]], ["pic", "box-hesk", [49.9, 19.55, 1.62, -0.36, 0, 6.6]], ["use", "Ask about it"], ["pick", "I'll carry"], ["end"], ["wait", 1.5], ["at", 24, 2, 3.1], ["wait", 0.5], ["walk", 18, 2.5], ["walk", 12, 1], ["wait", 5], ["see", ["pell"]], ["pic", "box-pell", "back"], ["at", 28.4, -4.4, -1.6], ["use", "Put the box down"], ["wait", 1], ["pic", "box-tess", [28.35, -4.45, -1.6, -0.22]], ["end"], ["wait", 20], ["see", ["pell", "tess"]], ["go", "well", [28.8, -3.6, -1.6]], ["use", "Drink"], ["wait", 3]]],
  ["box", "looked", "straight", "", 0, { "job.box.is": "shut" }, [["go", "well", [8, -4, 2.4]], ["use", "Look inside", 1], ["wait", 0.8], ["pic", "box-open", "down"], ["pick", "Shut it"], ["wait", 2], ["at", 28.4, -4.4, -1.6], ["use", "Put the box down"], ["wait", 1], ["pick", "Do you know"], ["end"]]],
  ["box", "honest", "straight", "", 0, { "job.box.is": "open", "job.box.seen": true }, [["go", "well", [28.4, -4.4, -1.6]], ["use", "Put the box down"], ["wait", 1], ["pick", "I did"], ["end"]]],
  ["box", "lied", "cheat", "", 0, { "job.box.is": "open", "job.box.seen": true }, [["go", "well", [28.4, -4.4, -1.6]], ["use", "Put the box down"], ["wait", 1], ["pick", "Pell says"], ["end"]]],
  ["box", "tinker", "straight", "tinker", 0, { "job.box.is": "shut" }, [["go", "well", [8, -4, 2.4]], ["use", "Look inside", 1], ["wait", 0.8], ["pick", "The lid leaks"], ["wait", 2], ["at", 28.4, -4.4, -1.6], ["use", "Put the box down"], ["wait", 1], ["end"]]],
  ["box", "swap", "bolt", "", 0, { "job.box.is": "shut" }, [["go", "well", [8, -4, 2.4]], ["use", "Look inside", 1], ["wait", 0.8], ["pick", "Pocket the pea"], ["wait", 2], ["at", 28.4, -4.4, -1.6], ["use", "Put the box down"], ["wait", 1], ["end"], ["at", 11.9, -7.6, -1.6, 0, 0], ["use", "Show him the pea"], ["pick", "Eight cells"], ["end"], ["go", "well", [25.6, -2.2, -0.9]], ["see", ["tess", "hesk", "bram"]], ["pic", "box-row", [47.9, 19.6, 0.65, -0.14, 0, 6.6]]]],
  ["box", "pawn", "sold", "", 0, { "job.box.is": "shut" }, [["go", "well", [11.9, -7.6, -1.6, 0, 0]], ["use", "Put the box down"], ["wait", 1], ["pic", "box-pawn", [11.9, -7.35, -1.6, -0.25, 0, 0]], ["pick", "Eight cells"], ["end"], ["go", "well", [25.6, -2.2, -0.9]], ["see", ["tess", "bram"]], ["pic", "box-shut", [25.9, -2.3, -0.95, -0.05]]]],
  ["shove", "bed", "lent", "", 0, {}, [HALL, ["js", "QUEST.step = 'lift'"], ["wait", 13], ["at", 55.3, 3.2, -2], ["wait", 20], ["js", "{ const v = jobWho('venn'); if (v.pos[0] < 53) throw new Error('Venn did not come after you: ' + v.pos[0]); JT.at(v.pos[0] + 0.9, v.pos[2] + 1, -2.3); }"], ["pic", "shove-lift", [55.6, 2.6, -2.3, -0.1]], ["use", "Talk to Venn"], ["pick", "It's empty"], ["end"], ["wait", 75], ["see", ["venn"]], ["pic", "shove-lent", [13.2, 5.4, 0.7, -0.15]], AGAIN, ["see", ["venn"]]]],
  ["shove", "told", "tarnout", "thief", 0, { "row.berth": "locked" }, [HALL, ["js", "QUEST.step = 'lift'"], ["wait", 13], ["at", 55.3, 3.2, -2], ["wait", 20], ["js", "{ const v = jobWho('venn'); if (v.pos[0] < 53) throw new Error('Venn did not come after you: ' + v.pos[0]); JT.at(v.pos[0] + 0.9, v.pos[2] + 1, -2.3); }"], ["pic", "shove-lift2", [55.6, 2.6, -2.3, -0.1]], ["use", "Talk to Venn"], ["pick", "Whose name"], ["end"], ["wait", 75], ["see", ["tarn", "venn"]]]],
  ["debt", "boots", "squeezed", "", 0, { "card.debt": 13, "card.debtLate": true, "story.gunWanted": true }, [["go", "bar", [4.4, 3.4, -2.2]], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "Then let me"], ["pick", "I'll go"], ["end"], ["at", 4.4, 3.4, -2.2], ["use", "Talk to Dorrel"], ["pick", "What have you"], ["end"], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "Four cells"], ["end"], ["js", "if (keshOwed() || QUEST.cells !== 2 || !fact('story.knows.paid')) throw new Error('not even: owes ' + keshOwed() + ', ' + QUEST.cells + ' cells')"]]],
  ["debt", "boots", "squeezed", "", 0, {}, [["go", "bar", [4.4, 3.4, -2.2]], ["pic", "debt-orrin", [4.9, 3.5, -2.35, -0.12]], ["use", "Talk@drinker"], ["pick", "He is"], ["pick", "What have you"], ["end"], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "Four cells. Here"], ["end"], ["wait", 25], ["see", ["drinker"]], ["go", "well", [28, 6.4, -1.6]], ["see", ["drinker"]], ["pic", "debt-beggar", [28.1, 6.9, -1.6, -0.28]]]],
  ["debt", "kept", "squeezed", "", 0, {}, [["go", "bar", [4.4, 3.4, -2.2]], ["pic", "debt-kept-orrin", [4.9, 3.5, -2.35, -0.12]], ["use", "Talk@drinker"], ["pick", "He is"], ["pick", "What have you"], ["end"], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "There was nothing"], ["end"], ["wait", 25], ["see", ["drinker"]], ["go", "well", [28, 6.4, -1.6]], ["see", ["drinker"]], ["pic", "debt-kept-beggar", [28.1, 6.9, -1.6, -0.28]]]],
  ["debt", "now", "gone", "", 4, {}, [["go", "bar", [4.4, 3.4, -2.2]], ["use", "Talk@drinker"], ["pick", "He is"], ["pick", "Three cells. Take"], ["end"], ["wait", 5.5], ["pic", "debt-leaves", [5.4, 5.2, 2.7, -0.08]], ["wait", 15], ["see", ["drinker"]], ["go", "docks", [-24, 13.6, 1.3]], ["see", ["drinker"]], ["pic", "debt-docks", [-23.6, 14.4, 1.27, -0.2]]]],
  ["debt", "later", "gone", "", 4, {}, [["go", "bar", [4.4, 3.4, -2.2]], ["use", "Talk@drinker"], ["pick", "He is"], ["pick", "Three cells for"], ["end"], ["go", "well", [8, 1.7, 0]], ["go", "bar", [4.4, 3.4, -2.2]], ["see", ["drinker"]]]],
  ["debt", "crew", "gone", "hauler", 0, {}, [["go", "bar", [4.4, 3.4, -2.2]], ["use", "Talk@drinker"], ["pick", "He is"], ["pick", "Tell the dock"], ["end"], ["wait", 20], ["see", ["drinker"]]]],
  ["debt", "paid", "won", "", 9, { "job.debt.met": true }, [["go", "bar", [4.4, 3.4, -2.2]], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "Eight cells"], ["end"], ["at", 4.7, 3.2, -1.8], ["wait", 2], ["see", ["drinker"]], ["pic", "debt-won", [5.1, 3.4, -2.4, -0.25]], ["at", 4.7, 2.8, -1.6], ["use", "Drink"], ["wait", 3], ["use", "Talk to Dorrel"], ["end"]]],
  ["debt", "held", "won", "", 0, { "job.debt.met": true }, [["go", "bar", [4.4, 3.4, -2.2]], ["js", "mindTake('kesh', 'held', 'kesh')"], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "I know what"], ["end"]]],
  ["debt", "guard", "won", "guard", 0, { "job.debt.met": true }, [["go", "bar", [4.4, 3.4, -2.2]], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "Four cells is"], ["end"]]],
  ["debt", "cards", "won", "", 6, { "job.debt.met": true }, [["go", "bar", [4.4, 3.4, -2.2]], ["js", "{ const k = jobWho('kesh'); JT.at(k.pos[0] - 1.1, k.pos[2] - 0.9, 0.7); }"], ["use", "Talk to Kesh"], ["pick", "About"], ["wait", 0.3], ["pick", "I'll play"], ["end"], ["js", "cardsSit(4); PLAYTEST.step(4, 30); CARDS.on.G.seats.find(p => p.id === 'you').stack = CARDS.on.start + 12; cardsLeave(); PLAYTEST.step(8, 30)"], ["see", ["drinker"]]]],
];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  let bad = 0;
  const fault = t => (bad++, console.log("   FAIL " + t));
  p.on("pageerror", e => fault("page: " + e.message));
  p.on("console", m => ["error"].includes(m.type()) && fault("console: " + m.text().slice(0, 300)));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(tools);
  for (const [job, way, want, from, cells, facts, steps] of WAYS) {
    if (only && !only.includes(job) && !only.includes(job + "." + way)) continue;
    console.log(`${job} / ${way}${from ? " (" + from + ")" : ""}`);
    let first = true;
    for (const [what, a, c, d, e, f] of steps) {
      if (what === "go") first ? await p.evaluate(q => JT.begin(...q), [from, cells, facts, a, c]) : await p.evaluate(q => JT.go(...q), [a, c]);
      first = false;
      if (what === "wait") await p.evaluate(s => JT.step(s), a);
      if (what === "js") await p.evaluate(a);
      if (what === "at") await p.evaluate(q => JT.at(...q), [a, c, d, e, f]);
      if (what === "walk") await p.evaluate(q => PLAYTEST.walk(...q), [a, c]);
      if (what === "end") await p.evaluate(() => JT.end());
      if (what === "see") console.log("   see: " + (await p.evaluate(ids => JT.see(ids), a)));
      if (what === "use") {
        if (c) await p.evaluate(() => (PLAYTEST.hold("KeyC"), JT.step(0.8)));
        if (!(await p.evaluate(w => JT.use(null, w), a))) fault("nothing says: " + a);
        await p.evaluate(() => PLAYTEST.hold(""));
      }
      if (what === "pick") {
        const r = await p.evaluate(w => JT.pick(w), a);
        if (r !== true) fault(r);
      }
      if (what === "pic" && pics) {
        if (c === "back") await p.evaluate(() => { const q = jobWho("pell"); JT.at(BODY.x, BODY.z, Math.atan2(q.z - BODY.z, q.x - BODY.x), -0.1); JT.step(0.8); JT.shot(); });
        else if (c === "down") await p.evaluate(() => (JT.step(0.6), JT.shot([BODY.x, BODY.z, BODY.yaw, -0.85, 1])));
        else await p.evaluate(q => JT.shot(q), c);
        await p.screenshot({ path: path.join(pics, a + ".png") });
      }
    }
    const got = await p.evaluate(j => ({ end: jobIs(j), way: fact("job." + j + ".way"), cells: QUEST.cells, facts: Object.entries(LEDGER.facts).filter(([k]) => k.startsWith("job." + j)).map(([k, v]) => k.slice(4) + "=" + v).join(" "), notes: (JOURNAL.lines().find(q => q.id === j) || { text: [] }).text }), job); // prettier-ignore
    if (got.end !== want || got.way !== way) fault(`ends in "${got.end}" by "${got.way}", not "${want}"`);
    console.log(`   ${got.end} by ${got.way}, ${got.cells} cells   ${got.facts}`);
    console.log("   last note: " + got.notes[got.notes.length - 1]);
  }
  await b.close();
  console.log(bad ? bad + " faults" : "all ways end where they should");
  process.exit(bad ? 1 : 0);
})();

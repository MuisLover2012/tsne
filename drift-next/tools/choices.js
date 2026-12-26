// Every answer the story takes, and what comes of it. node tools/choices.js [--pics DIR] [--only hob,bar,ask,table,lane,berth,truth]   NODE_PATH=$(npm root -g)
// Each part is played in the real loop without drawing; prints the facts of each branch and what is different in the places afterwards.
const { chromium } = require("playwright"), path = require("path"), fs = require("fs");
const args = process.argv.slice(2), arg = k => (args.includes(k) ? args[args.indexOf(k) + 1] : ""), pics = arg("--pics"), only = arg("--only"), want = k => !only || only.split(",").includes(k); // prettier-ignore
let bad = 0;
const say = (ok, what) => (ok || bad++, console.log((ok ? "PASS  " : "FAIL  ") + what));
function tools() {
  const P = PLAYTEST, T = (window.CT = {}); // prettier-ignore
  window.requestAnimationFrame = () => 0;
  T.step = P.step;
  // a new story, at this step in this place, as this one, with these facts and cells
  T.start = (place, step, facts = {}, cells = 3) => {
    HUD.end = false;
    if (TALK.on) ((TALK.done = null), talkShut());
    menuShut();
    $("hud").classList.add("live");
    mindsNew();
    WORLD.mem = {};
    WITH.on = false;
    MATE.on = false;
    Object.assign(QUEST, { on: true, step: "", dressed: true, cells, beats: [], busy: false, seated: false, calls: 0, said: 0 });
    BODY.pose = null;
    HANDS.wear = "day";
    ledgerIn(facts);
    (placeStart(place), place !== "berth-row" && ["shove", "vos"].forEach(k => delete KEPT[k]));
    BODY.pose = null;
    QUEST.beats.length = 0;
    CHANGES.place = null;
    questGo(step);
    PLAYING = true;
    P.step(0.3);
  };
  // every tree that is opened: does each answer lead somewhere?
  const open0 = talkOpen;
  T.holes = new Set();
  talkOpen = (p, tree, done) => {
    for (const [id, n] of Object.entries(tree.nodes || {})) for (const to of [n.next, ...(n.opts || []).map(o => (o ? o[1] : "(no choice)"))]) if (to && !tree.nodes[to]) T.holes.add(`${p.id} ${id} -> ${to}`);
    return open0(p, tree, done);
  };
  T.gun = () => gearGive(Object.keys(THINGS).find(isGunThing), 1);
  // answer by the first words of a choice; "" takes the first. Runs until the talk is over
  T.talk = (picks, secs = 60) => {
    const said = [];
    let node = null, n = 0; // prettier-ignore
    for (let t = 0; t < secs * 10; t++) {
      P.step(0.1);
      if (!TALK.on) { if (n && n >= picks.length) break; if (n && t > 40) break; continue; } // prettier-ignore
      if (TALK.node !== node) ((node = TALK.node), said.push(...node.say.map(val)));
      if (!TALK.ready) { if (TALK.t > 0.1) TALK.t = 0.1; continue; } // prettier-ignore
      const w = picks[n++], i = w ? TALK.opts.findIndex(o => o[0].startsWith(w)) : 0; // prettier-ignore
      if (i < 0) return { stuck: `"${w}" is not offered: ${TALK.opts.map(o => o[0]).join(" / ")}`, said };
      talkPick(i);
    }
    return TALK.on ? { stuck: "the talk does not end at " + TALK.id, said } : { said };
  };
  T.facts = () => JSON.stringify(Object.fromEntries(Object.entries(LEDGER.facts).filter(([k]) => !/^(you\.|gear)/.test(k))));
  // how the places stand now for somebody who comes back
  T.after = () => {
    const F = { ...LEDGER.facts }, out = []; // prettier-ignore
    for (const id of ["berth-row", "well", "bar"]) {
      T.start(id, "free", { ...F }, QUEST.cells);
      WITH.on = false;
      const base = { hob: 1, ilse: 1, kesh: 1, newone: 0, ilseout: 0 };
      for (const k in base) { const p = choiceWho(k); if (p && +!p.hidden !== base[k]) out.push(`${id}: ${k} is ${p.hidden ? "gone" : "there"}`); } // prettier-ignore
      if (id === "berth-row") {
        if (spot("doorCell").locked) out.push("your door is locked");
        if (PLACE.movers.some(m => m.name === "mark:door")) out.push("a mark by your door");
      }
      const g = choiceWho("gorm");
      if (g && !/^(Not|Mind|Full|One|Behave yourself)/.test(g.lines[0])) out.push(`doorman: "${g.lines[0]}"`);
      if (id === "well") out.push(`guard: "${laneLine()}"`);
    }
    ledgerIn(F);
    return out;
  };
}
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 960, height: 540 } }), errors = []; // prettier-ignore
  p.on("pageerror", e => errors.push(e.message + (e.stack || "").split("\n")[1]));
  p.on("console", m => m.type() === "error" && errors.push(m.text().slice(0, 300)));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate("(" + tools + ")()");
  const shot = async name => { if (!pics) return; fs.mkdirSync(pics, { recursive: true }); await p.evaluate(() => drawNow()); await p.screenshot({ path: `${pics}/${name}.png` }); }; // prettier-ignore
  const run = (f, a) => p.evaluate(f, a).catch(e => ({ stuck: e.message.split("\n").slice(0, 3).join(" ") }));
  const tell = async (name, r, after = true) => {
    say(!r.stuck, `${name}: ${r.stuck || r.facts}`);
    if (!r.stuck && after) console.log("        later: " + (r2 => r2.stuck || r2 || "as it was")(await run(() => (fact("bar.way") || factSet("bar.way", "his"), CT.after().join("; ")))));
  };
  // ---- Hob ----
  const hob = (from, picks) => run(([from, picks]) => {
    CT.start("berth-row", "hob", from === "OWES" ? { "you.owes": "hob" } : from ? { "you.from": from } : {}, from === "thief" ? 5 : 3);
    const d = spot("doorCell"); Object.assign(d, { want: 1, open: 1 }); d.tick(0);
    bodyPlace(13.2, 4.5, -Math.PI / 2);
    const r = CT.talk(picks); CT.step(6);
    if (!r.stuck && QUEST.step !== "lift") r.stuck = "the story stays at " + QUEST.step;
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [from, picks]); // prettier-ignore
  if (want("hob")) {
    const J = ["I'll go and", "Take them"];
    for (const [n, from, k] of [["honest, asks everything, gives it back", "", ["I don't have", "Why me", "What do you", "I'll go and", "Keep them"]], ["part of it", "", ["Here are", ...J]], ["your first month was free", "OWES", ["I don't have", ...J]], ["not now, still goes", "", ["Not now", ...J]], ["not now, and no", "", ["Not now", "No."]], ["paid some, and no", "", ["Here are", "No."]],
      ["hauler", "hauler", ["I carried", ...J]], ["fallen", "fallen", ["You hide", ...J]], ["guard", "guard", ["I was a", ...J]], ["thief", "thief", ["Five cells", ...J]], ["choir", "choir", ["The choir", ...J]], ["tinker", "tinker", ["Your heater", ...J]]]) await tell("Hob, " + n, await hob(from, k)); // prettier-ignore
    const many = await run(() => { const L = Object.entries(HOB_DOOR.nodes).map(([id, n]) => { if (!n.opts) return 0; let most = 0; for (const from of Object.keys(BACKGROUNDS)) for (const cells of [1, 5]) { factSet("you.from", from); factSet("row.rent", "owed"); QUEST.cells = cells; PUT_ONCE.clear(); most = Math.max(most, n.opts.filter(o => !o[3] || !o[3].need || o[3].need()).length); } return most; }); return { stuck: Math.max(...L) > 4 ? "more than three answers and a way to leave: " + L : "", facts: "most answers at once: " + Math.max(...L) }; }); // prettier-ignore
    await tell("Hob, how many answers", many, false);
    // (what a no looks like in his body, and what you find later)
    await run(() => { CT.start("berth-row", "hob", { "you.from": "hauler" }); const d = spot("doorCell"); factSet("you.owes", "hob"); Object.assign(d, { want: 1, open: 1 }); d.tick(0); bodyPlace(13.2, 4.6, -Math.PI / 2); for (let i = 0; i < 90 && !TALK.ready; i++) (CT.step(0.1), TALK.on && (TALK.t = Math.min(TALK.t, 0.1))); CT.step(1); }); // prettier-ignore
    await shot("hob-answers");
    await run(() => { talkPick(TALK.opts.findIndex(o => o[0].startsWith("Not now"))); CT.step(1); }); // prettier-ignore
    await shot("hob-notnow");
    const walk = await run(() => { CT.start("berth-row", "hob"); const d = spot("doorCell"); Object.assign(d, { want: 1, open: 1 }); d.tick(0); bodyPlace(13.2, 4.6, -Math.PI / 2); CT.step(2); bodyPlace(17.4, 1.7, 0); CT.step(3); return { stuck: QUEST.step === "lift" && !TALK.on ? "" : "still at " + QUEST.step, facts: CT.facts() }; }); // prettier-ignore
    await tell("Hob, walk out on him", walk, false);
    await run(() => { CT.start("berth-row", "free", { "row.hob": "threat", "row.berth": "given", "row.putOut": "ilse", "walk.wanted": true, "bar.way": "threat", "row.hobFeels": "afraid", "row.rent": "waived" }, 8); CT.step(1); bodyPlace(12.7, 1.2, 1.75); BODY.pitch = -0.05; CT.step(0.5); }); // prettier-ignore
    await shot("row-given-and-mark");
    await run(() => { bodyPlace(13.4, 5.6, 0.7); BODY.pitch = -0.2; CT.step(0.5); }); // prettier-ignore
    await shot("row-newone");
  }
  // ---- the man: his questions, and what he sends you for ----
  const H = { "row.hob": "honest", "row.job": "taken" };
  const sit = (facts, cells, picks, o = {}) => run(([facts, cells, picks, o]) => {
    CT.start("bar", o.step || "bar", facts, cells); if (o.gun) CT.gun(); CT.step(1);
    const c = spot("man").chair; bodyPlace(...c.out, c.yaw); questSit();
    const r = CT.talk(picks); CT.step(o.secs || 4);
    if (!r.stuck && QUEST.step !== o.ends) r.stuck = `the story is at ${QUEST.step}, not ${o.ends}`;
    if (!r.stuck && o.ends !== "docks" && o.ends !== "lay" && BODY.pose) r.stuck = "you still sit";
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [facts, cells, picks, o]); // prettier-ignore
  if (want("bar")) {
    const G = { ends: "gun" }, E = ["I shut", "No", "I'll find"]; // prettier-ignore
    for (const [n, f, k, o] of [["sent by Hob", H, ["He did. He said", "I've never", ...E], G], ["owes rent, a way out", H, ["He did. I owe", "I get you", "I look", "No", "Why? Who", "Where would", "With what", "And you", "I'll find"], G], ["paid Hob", { ...H, "story.hobPaid": true }, ["He did. And you", "Depends", "I see what", "Of course", "Then get"], G],
      ["nobody sends me", { "row.job": "refused" }, ["Nobody", "I hit", "You haven't", "I'm quicker", "I'll find"], G], ["who's asking", H, ["Who's", "I've never", ...E], G], ["Hob who", H, ["Hob who", "I've never", ...E], G], ["Brakka and the marker", { ...H, "bar.word": true, "bar.marker": true }, ["He did. He", "I've never", "I have your marker", "No", "I'll find"], G], ["Brakka", { ...H, "bar.word": true }, ["He did. He", "I've never", "Ask Brakka", "No", "I'll find"], G],
      ...[["guard", "Back to"], ["fallen", "You hold"], ["thief", "Your cells"], ["choir", "You're counting"], ["hauler", "You set"], ["tinker", "It ticks"]].map(([b, w]) => [b, { ...H, "you.from": b }, [w, b === "guard" ? "I ask" : "I've never", ...E], G]),
      ["leaves at once", H, ["Get up"], { ends: "bar" }], ["leaves at his question", H, ["He did. He", "Get up"], { ends: "bar" }], ["has a gun already", H, ["He did. He", "I've never", "I shut", "Yes, but", "Here, then"], { ends: "lay", gun: 1, secs: 2 }], ["empty hands", { ...H, "story.gunWanted": true, "story.knows.price": "eyes" }, ["Nobody tells", "It costs", "Who is", "You haven't", "I'll be"], { step: "gun", ends: "gun" }]]) await tell("the man, " + n, await sit(f, 8, k, o), false); // prettier-ignore
  }
  // ---- asking around ----
  if (want("ask")) {
    const ask = async (place, id, f, cells, k, know) => {
      const r = await run(([place, id, f, cells, k, know]) => {
        CT.start(place, "gun", { "story.gunWanted": true, ...f }, cells); CT.step(0.6);
        const before = !!gunWay(), p = choiceWho(id);
        if (id === "keeper") keeperTalk();
        else if (id === "kesh") CARD_HOST.welcome();
        else { const u = PLACE.uses.find(u => { const a = val(u.at); return a && len2(a[0] - p.neck.p[0], a[2] - p.neck.p[2]) < 0.1 && u.say(); }); if (!u || !/ask/i.test(u.say())) return { stuck: "nothing to ask: " + (u && u.say()) }; bodyPlace(p.pos[0] + Math.cos(p.yaw) * 1.5, p.pos[2] + Math.sin(p.yaw) * 1.5, p.yaw + Math.PI, p.base); u.go(); }
        const r = CT.talk(k, 40), got = Object.keys(LEDGER.facts).filter(q => q.startsWith("story.knows.")).map(q => q.slice(12)).sort().join(" ");
        CT.step(0.2);
        if (!r.stuck && got !== know) r.stuck = `you know "${got}", not "${know}"`;
        if (!r.stuck && before) r.stuck = "there was a marker before anybody told you";
        if (!r.stuck && /pawn|false/.test(know) !== !!gunWay()) r.stuck = "the marker does not go with what you know";
        return { ...r, facts: `${got || "nothing"}; marker ${!!gunWay()}; "${HUD.line}"; ${JOURNAL.lines().find(j => j.id === "gun").text.length} lines; cells ${QUEST.cells}` };
      }, [place, id, f, cells, k, know]); // prettier-ignore
      await tell(`ask ${id}: ${k.join(" / ")}`, r, false);
    };
    const B = b => ({ "you.from": b });
    for (const q of [["bar", "keeper", {}, 3, ["I need", "It's for", "Nothing"], "pawn"], ["bar", "keeper", {}, 3, ["I need", "Two cells", "Nothing"], "pawn"], ["bar", "keeper", B("guard"), 0, ["I need", "Which shop", "Nothing"], "pawn"], ["bar", "keeper", {}, 3, ["I need", "Nothing"], ""], ["bar", "kesh", { "card.debt": 13, "card.debtLate": true }, 0, ["Then let", "I'll go"], ""], ["bar", "kesh", { "card.debt": 13, "card.debtLate": true, "job.debt": "gone" }, 0, ["Then let", "Not tonight"], "back"], ["bar", "kesh", {}, 3, ["Where does", "Thanks"], "false"], ["bar", "kesh", {}, 3, ["Where does", "You smiled", "Not tonight"], "pawn poker price"], ["bar", "kesh", B("thief"), 1, ["Where does", "You touched", "Not"], "pawn poker price"],
      ["bar", "drinker", {}, 3, ["Who sells", "Here"], "back"], ["bar", "drinker", B("hauler"), 0, ["Bay Two"], "back"], ["bar", "drinker", {}, 0, ["Never"], ""], ["well", "tess", {}, 0, ["Who around", "No. Who"], "back"], ["well", "tess", B("tinker"), 0, ["Your pump"], "back"], ["well", "hale", {}, 0, ["Did you", "What else", "Stand up"], "pawn secret"], ["well", "hale", B("choir"), 0, ["Who sits"], "pawn secret"], ["well", "hale", {}, 2, ["Here"], "pawn secret"],
      ["well", "noor", {}, 2, ["Two cells"], "back secret"], ["well", "noor", { "story.hobPaid": true }, 0, ["Hob is"], "back secret"], ["well", "noor", { "row.putOut": "ilse" }, 0, ["Hob put"], "back secret"], ["well", "noor", {}, 0, ["There's a man"], "back secret"], ["well", "noor", B("fallen"), 0, ["House"], "back secret"], ["well", "oke", {}, 0, ["And guns"], "paid pawn"], ["well", "lane2", {}, 0, ["What's the", "And where"], "pawn"], ["well", "lane2", B("guard"), 0, ["Off the"], "pawn"], ["berth-row", "maret", {}, 0, ["I'm looking", "For a man"], "paid pawn"], ["berth-row", "maret", {}, 0, ["I'm looking", "None"], ""]]) await ask(...q); // prettier-ignore
    const task = await run(() => {
      // the task: his price as he last named it, your cells, a way you know; and the J page begins with it
      CT.start("well", "gun", { "story.gunWanted": true, "story.knows.pawn": "oke", "story.knows.price": "eyes" }, 2); CT.step(1);
      const a = HUD.line; storyKnow("back", "tess"); factSet("heist.price", [9, 6]); CT.step(1);
      const b = HUD.line, first = PAGES.tasks.rows()[0].name;
      return { stuck: /wants 30 cells, you have 2/.test(a) && /wants 9 cells, you have 2.*kettle/.test(b) && first === b ? "" : `it says "${a}", then "${b}", the page "${first}"`, facts: b };
    }); // prettier-ignore
    await tell("the task names his price, your cells and a way", task, false);
    const hints = await run(() => {
      CT.start("arena", "free", {}, 2); const said = [], h = hudTell; hudTell = (t, s) => (said.push(t), h(t, s));
      const tack = GUN.id; GUN.load[GUN.id] = 1; CT.step(16); const f = FOES.list.find(f => !f.dead); if (f) for (let i = 0; i < 20; i++) ((f.awake = f.see = true), (FIGHT.hp = FIGHT.max), CT.step(0.5)); hudTell = h;
      const L = said.filter(t => /^(Left mouse|R:|Q:)/.test(t)); return { stuck: L.length === 3 && new Set(L).size === 3 && fact("hint.dodge") ? "" : `gun ${tack}, foe ${!!f}, said: ${said}`, facts: L.join(" | ") };
    }); // prettier-ignore
    await tell("shoot, load and dodge, each named once", hints, false);
    const heard = await run(() => { CT.start("bar", "gun", { "story.gunWanted": true }, 3); CT.step(1); bodyPlace(8.6, 6.6, 2.4); CT.step(20); return { stuck: fact("story.knows.pawn") === "bench" ? "" : "you hear nothing", facts: CT.facts() }; }); // prettier-ignore
    await tell("overhear the bench", heard, false);
    const shop = await run(() => { CT.start("well", "gun", { "story.gunWanted": true }, 3); bodyPlace(11.4, -7.6, -1.57, 0); CT.step(1); return { stuck: fact("story.knows.pawn") && fact("story.knows.price") && gunWay() ? "" : "you see nothing", facts: CT.facts() + HUD.line }; }); // prettier-ignore
    await tell("walk into the pawnshop by yourself", shop, false);
  }
  // ---- the gun on the table ----
  if (want("table")) {
    const W = "All right. Then", D = { ends: "docks", step: "show", gun: 1, secs: 14 }, S = { ...H, "story.gunWanted": true }; // prettier-ignore
    for (const [n, f, k, o] of [["straight on", S, ["Does it", W], D], ["everything asked", S, ["You said", "Hob said", "Why not", "What's in", "Open it", "It looked", "Who are", "I work", W], D], ["stolen, and told", { ...S, "gun.way": "stolen" }, ["I'd rather", "What's in", "Then keep", W], D], ["by force", { ...S, "gun.way": "force" }, ["You said", W], D], ["blackmail", { ...S, "gun.way": "blackmail" }, ["Does it", W], D], ["thief", { ...S, "gun.way": "stolen", "you.from": "thief" }, ["Nobody saw", W], D], ["tinker", { ...S, "gun.way": "bought", "you.from": "tinker" }, ["I've cleaned", W], D],
      ["leaves in the middle", S, ["Does it", "Give me"], { ...D, ends: "show", secs: 4 }], ["comes back to it", { ...S, "story.gunShown": true, "story.coming": true }, [W], D]]) await tell("the table, " + n, await sit(f, 8, k, o), false); // prettier-ignore
    const back = await run(() => ({ stuck: MATE.p && SCENES.items.hispack && SCENES.items.hispack.on === MATE.p && !SCENES.items.parcel.show && storyGun() ? "" : "the package is not on his back, or your gun is gone", facts: "" })); // prettier-ignore
    await tell("the package is on his back, and you have your gun", back, false);
  }
  // ---- Berth 4 ----
  if (want("berth")) for (const [n, f, k] of [["not me", {}, ["Not me", "Then we"]], ["finds out it was Hob", { "story.hobPaid": true, "row.hob": "honest" }, ["Not me", "Paid by", "Show me", "That's how", "Does she", "Then we"]], ["a lie", {}, ["Of course", "Then we"]]]) // prettier-ignore
    await tell("Berth 4, " + n, await run(([f, k]) => {
      CT.start("docks", "docks", { "bar.way": "his", "story.packed": true, "walk.check": "talk", "with.truth": "told", ...f }, 8);
      CT.step(1); bodyPlace(-9, 11.5, 0); CT.step(0.4); withHere(); docksMeet(choiceWho("man")); CT.step(0.4); PLAYTEST.walk(-6.8, 10.9);
      const r = CT.talk(k); for (const q of [[-3.3, 9.6], [-3.3, 1], [-2.4, -0.3]]) PLAYTEST.walk(...q); CT.step(6);
      if (!r.stuck && QUEST.step !== "board") r.stuck = "not aboard: " + QUEST.step;
      return { ...r, facts: CT.facts() };
    }, [f, k]), false); // prettier-ignore
  // ---- the lane ----
  const lane = (facts, picks, how) => run(([facts, picks, how]) => {
    CT.start("well", "docks", { "bar.way": "his", "story.packed": true, "with.view": 2, ...facts }, 8);
    bodyPlace(21.5, -3.15, 0); CT.step(0.6); withHere(); CT.step(0.6);
    const go = (x, z, keys) => { const r = PLAYTEST.walk(x, z, keys, 14); return r === true || r; }, ends = () => fact("walk.check") || "";
    let r = {};
    if (how === "decoy" || how === "water") {
      if (how === "decoy") (go(24, -1.4), go(20, 0.6), laneDecoy()); else (go(25.2, -4.2), go(26.2, -5), go(27.6, -5.05), laneWater());
      r = CT.talk(picks); CT.step(how === "decoy" ? 7 : 3); window.CTHOLD = !!HANDS.hold;
      if (how === "water" && !HANDS.hold) r.stuck = "no can in your hand";
      go(24.5, -3.2); go(29.6, -3.25); go(31.2, -3.2);
    } else if (how === "sneak") {
      go(24, -1.1);
      for (let i = 0; i < 300 && !LANE.away; i++) CT.step(0.1);
      PLAYWITH.low = true; go(28.6, -1.25); go(31.2, -2.6); PLAYWITH.low = false;
    } else if (how === "ignore") { go(26.5, -3.2); go(31.2, -3.2); }
    else { PLAYTEST.walk(26, -3.2, "", 6); r = CT.talk(picks); if (!r.stuck && how === "back") { if (ends()) r.stuck = "it was settled though you turned away"; go(22, -3.2); CT.step(3); } go(29.6, -3.25); go(31.2, -3.2); }
    CT.step(5);
    if (!r.stuck && !ends()) r.stuck = `not past them: at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}, ${TALK.on ? TALK.id : "no talk"}`;
    if (!r.stuck && HANDS.hold) r.stuck = "the can is still in your hand";
    const d = PLACE.doors.dock; if (!r.stuck && d.locked) r.stuck = "the docks' door is locked";
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [facts, picks, how]); // prettier-ignore
  if (want("lane")) {
    const few = arg("--few");
    for (const [n, f, k, h] of [["talk, his name", {}, ["Stove", "The hooded"]], ["talk, Hob's name", { "row.hob": "honest", "row.hobFeels": "warm" }, ["Stove", "Hob"]], ["bribe, Kesh's name", {}, ["3 cells", "Kesh"]], ["cheaper bribe (Hob warned you), empty line", { "row.hobWarned": true }, ["2 cells", "No name"]], ["talk, a made up name", {}, ["Stove", "Make"]], ["no name for free", {}, ["Stove", "You don't"]],
      ["Hob told on you", { "row.hobTold": true }, ["Stove", "Then ask", "Make"]], ["push through", {}, ["Push"]], ["walk past them", {}, [], "ignore"], ["guard", { "you.from": "guard" }, ["Fourth"]], ["choir", { "you.from": "choir" }, ["It is for", "No name"]], ["hauler", { "you.from": "hauler" }, ["Dock crew", "Make"]], ["fallen", { "you.from": "fallen" }, ["You will", "Make"]],
      ["send them to the traders", {}, ["She told"], "decoy"], ["carry water in", {}, ["I'll carry"], "water"], ["creep past", {}, [], "sneak"], ["turn round, then push", {}, ["Turn round"], "back"]].filter(r => !few || r[0].match(few))) await tell("the lane, " + n, await lane(f, k, h)); // prettier-ignore
    const at = async (name, f, a) => (await run(f, a), await shot(name));
    await at("lane-stop", () => { CT.start("well", "docks", { "bar.way": "his", "story.packed": true }, 8); bodyPlace(25.6, -3.3, 0); CT.step(0.4); withHere(); for (let i = 0; i < 90 && !TALK.ready; i++) CT.step(0.1); }); // prettier-ignore
    await at("lane-wait", () => { talkShut(); CT.start("well", "well", {}, 8); bodyPlace(24, -2.2, 0); for (let i = 0; i < 200 && !LANE.away; i++) CT.step(0.1); CT.step(1.5); }); // prettier-ignore
    await at("water", () => { CT.start("well", "docks", { "bar.way": "his", "story.packed": true }, 8); bodyPlace(27.5, -4.95, -1.2); CT.step(0.4); withHere(); laneWater(); CT.talk(["I'll carry"]); CT.step(2.5); BODY.yaw = 0; BODY.pitch = -0.35; bodyPlace(25.6, -3.3, 0); BODY.pitch = -0.4; CT.step(1); }); // prettier-ignore
    await at("counter", () => { CT.start("well", "well", {}, 8); bodyPlace(27.2, -3.9, -1.2); BODY.pitch = -0.2; CT.step(0.6); }); // prettier-ignore
    await at("ilse-out", () => { CT.start("well", "free", { "bar.way": "his", "story.packed": true, "row.putOut": "ilse" }, 8); CT.step(1); bodyPlace(28.4, 6.4, -1.3); BODY.pitch = -0.3; CT.step(0.6); }); // prettier-ignore
  }
  // ---- the question, and who comes ----
  if (want("truth")) for (const [n, f, k] of [["the truth about the light", { "bar.opened": true, "with.view": 0 }, "Yes"], ["a lie", { "bar.opened": true, "row.hobFeels": "warm" }, "No"], ["keep it, wanted", { "walk.wanted": true, "walk.named": "false" }, "That's mine"], ["you named him, and say sorry", { "walk.named": "man", "with.view": -1 }, "I was"], ["you named him, and lie", { "walk.named": "man", "with.view": -1 }, "You heard"], ["a lie, opened, cold Hob", { "bar.opened": true, "row.hobFeels": "cold" }, "No"], ["say nothing and board", { "story.shipPaid": true }, null]]) // prettier-ignore
    await tell("his question, " + n, await run(([f, k]) => {
      CT.start("docks", "docks", { "bar.way": "his", "story.packed": true, "story.shipPaid": true, "with.view": 1, "walk.check": "talk", ...f }, 8);
      CT.step(1); bodyPlace(-22, 12.6, 0); CT.step(0.4); withHere(); docksMeet(choiceWho("man")); CT.step(0.4);
      const r = k ? CT.talk([k]) : (CT.step(2), TALK.on ? {} : { stuck: "he never asks" });
      for (const q of [[-8, 11.5], [-3.3, 9.6], [-3.3, 1], [-2.4, -0.3]]) PLAYTEST.walk(...q);
      CT.step(6);
      if (!r.stuck && QUEST.step !== "board") r.stuck = "not aboard: " + QUEST.step;
      return { ...r, facts: CT.facts() };
    }, [f, k]), false); // prettier-ignore
  const holes = await run(() => [...CT.holes]);
  say(!holes.length, "every answer leads somewhere" + (holes.length ? ": " + holes.join("; ") : ""));
  say(!errors.length, "no errors from the page" + (errors.length ? ": " + [...new Set(errors)].slice(0, 6).join("\n        ") : ""));
  await b.close();
  process.exit(bad ? 1 : 0);
})();

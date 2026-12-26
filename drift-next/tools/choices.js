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
    CT.start("berth-row", "hob", from === "OWES" ? { "you.owes": "hob" } : from ? { "you.from": from } : {});
    const d = spot("doorCell"); Object.assign(d, { want: 1, open: 1 }); d.tick(0);
    bodyPlace(13.2, 4.5, -Math.PI / 2);
    const r = CT.talk(picks); CT.step(6);
    if (!r.stuck && QUEST.step !== "lift") r.stuck = "the story stays at " + QUEST.step;
    return { ...r, facts: CT.facts() + ` cells ${QUEST.cells}` };
  }, [from, picks]); // prettier-ignore
  if (want("hob")) {
    const J = ["I'll go and", "Take them"];
    for (const [n, from, k] of [["honest, asks everything", "", ["I haven't", "Nobody would", "Why today", "And what", "You climbed", "Then ten", "I'll go and", "Keep them"]], ["part of it", "", ["Take three", ...J]], ["bargain", "", ["One more", ...J]], ["thanks", "OWES", ["You let my", ...J]], ["sweet", "", ["You look", ...J]], ["threat, and half of it", "", ["Knock here", "And what", "You've oiled", "Half", "I'll go"]], ["cold, asks a share", "", ["One more", "And what", "You climbed", "Then ten", ...J]], ["sold me", "", ["One more", "And what", "You climbed", "You sold", ...J]], ["believes him", "", ["One more", "And what", "Fine", ...J]],
      ["silent", "", ["Say nothing", "Say nothing", "I'm not"]], ["silent, then for Ilse", "", ["Say nothing", "Leave her", ...J]], ["own way", "", ["I haven't", "I'm not"]], ["hauler", "hauler", ["I carried", ...J]], ["fallen", "fallen", ["Thirty", "I'll go"]],
      ["guard", "guard", ["I wore", ...J]], ["thief", "thief", ["Feel", "I'll go"]], ["choir", "choir", ["Who is", ...J]], ["tinker", "tinker", ["Your heater", ...J]]]) await tell("Hob, " + n, await hob(from, k)); // prettier-ignore
    // (what a threat looks like in his body, and what you find later)
    await run(() => { CT.start("berth-row", "hob", { "you.from": "hauler" }); const d = spot("doorCell"); factSet("you.owes", "hob"); Object.assign(d, { want: 1, open: 1 }); d.tick(0); bodyPlace(13.2, 4.6, -Math.PI / 2); for (let i = 0; i < 90 && !TALK.ready; i++) (CT.step(0.1), TALK.on && (TALK.t = Math.min(TALK.t, 0.1))); CT.step(1); }); // prettier-ignore
    await shot("hob-answers");
    await run(() => { talkPick(TALK.opts.findIndex(o => o[0].startsWith("Knock here"))); CT.step(1); }); // prettier-ignore
    await shot("hob-threat");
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
    const G = { ends: "gun" }, F = ["What do you want", "My ship", "No. Where", "I'll get it"]; // prettier-ignore
    for (const [n, f, k, o] of [["straight on", H, F, G], ["everything asked", H, ["How did they", "A machine", "What do you want", "What do I get", "Is somebody", "My ship", "Why do we", "No. Where", "Why don't", "Then I'll"], G],
      ...[["guard", "I was a guard"], ["fallen", "My house"], ["thief", "Nobody ever"], ["choir", "The Drift"], ["hauler", "I've carried"], ["tinker", "I mend"]].map(([b, w]) => [b, { ...H, "you.from": b }, ["What do you want", w, "No. Where", "I'll get it"], G]),
      ["leaves at once", H, ["Get up"], { ends: "bar" }], ["leaves at the second question", H, ["What do you want", "Get up"], { ends: "bar" }], ["has a gun already", H, ["What do you want", "My ship", "Yes. Here"], { ends: "lay", gun: 1, secs: 2 }], ["empty hands", { ...H, "story.gunWanted": true }, ["Where was", "I can't", "Is somebody", "I'll be"], { ends: "gun", step: "gun" }]]) await tell("the man, " + n, await sit(f, 5, k, o), false); // prettier-ignore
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
    const W = "Come on, then", D = { ends: "docks", step: "show", gun: 1, secs: 14 }, S = { ...H, "story.gunWanted": true }; // prettier-ignore
    for (const [n, f, k, o] of [["straight on", S, [W], D], ["everything asked", S, ["Open the case", "Is that", W], D], ["stolen, and told", { ...S, "gun.way": "stolen" }, ["Yes. I'm not", W], D], ["by force", { ...S, "gun.way": "force" }, ["Does it", W], D], ["blackmail", { ...S, "gun.way": "blackmail" }, [W], D], ["bought", { ...S, "gun.way": "bought" }, [W], D], ["somebody died for it", { ...S, "pledge.sethe": "dead" }, ["Yes. I'm not", W], D],
      ["leaves in the middle", S, ["Give me"], { ...D, ends: "show", secs: 4 }], ["comes back to it", { ...S, "story.gunShown": true, "story.coming": true }, [W], D]]) await tell("the table, " + n, await sit(f, 8, k, o), false); // prettier-ignore
    const back = await run(() => ({ stuck: MATE.p && SCENES.items.hispack && SCENES.items.hispack.on === MATE.p && !SCENES.items.parcel.show && storyGun() ? "" : "the package is not on his back, or your gun is gone", facts: "" })); // prettier-ignore
    await tell("the package is on his back, and you have your gun", back, false);
  }
  // ---- Berth 4 ----
  if (want("berth")) await tell("Berth 4, she knows you, and he sits down beside your seat", await run(() => {
      const said = [], h = say; say = (p, t, q) => (said.push(t), h(p, t, q));
      CT.start("docks", "docks", { "bar.way": "his", "story.packed": true, "walk.check": "talk", "with.truth": "told" }, 8);
      CT.step(1); bodyPlace(-9, 11.5, 0); CT.step(0.4); withHere(); docksMeet(choiceWho("man")); CT.step(0.4); PLAYTEST.walk(-6.8, 10.9); CT.step(2);
      for (const q of [[-3.3, 9.6], [-3.3, 1], [-2.4, -0.3]]) PLAYTEST.walk(...q);
      CT.step(14); say = h;
      const m = choiceWho("man"), it = SCENES.items.hispack;
      return { stuck: TALK.on ? "a talk is open" : QUEST.step !== "board" ? "not aboard: " + QUEST.step : !m.sitting || m.sit < 0.99 ? "he does not sit" : it.on || it.by || it.F.p[1] > 0.2 ? "the case does not stand on the floor" : said.some(t => /filled your tanks/.test(t)) ? "" : "she says nothing: " + said.join(" / "), facts: CT.facts() };
    }), false); // prettier-ignore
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
    for (const [n, f, k, h] of [["lie, his name", {}, ["Stove", "His"]], ["lie, Hob's name", { "row.hob": "honest", "row.hobFeels": "warm" }, ["Stove", "Hob"]], ["lie, a made up name", {}, ["Stove", "Arlen"]], ["bribe", {}, ["3 cells"]], ["cheaper bribe (Hob warned you)", { "row.hobWarned": true }, ["2 cells"]], ["push through", {}, ["Push"]], ["walk past them", {}, [], "ignore"],
      ["guard", { "you.from": "guard" }, ["I stood"]], ["choir", { "you.from": "choir" }, ["It's for"]], ["hauler", { "you.from": "hauler" }, ["Dock crew"]], ["fallen", { "you.from": "fallen" }, ["Stand up"]],
      ["send them to the traders", {}, ["She told"], "decoy"], ["carry water in", {}, ["I'll carry"], "water"], ["creep past", {}, [], "sneak"], ["turn round, then push", {}, ["Turn round"], "back"]].filter(r => !few || r[0].match(few))) await tell("the lane, " + n, await lane(f, k, h)); // prettier-ignore
    const at = async (name, f, a) => (await run(f, a), await shot(name));
    await at("lane-stop", () => { CT.start("well", "docks", { "bar.way": "his", "story.packed": true }, 8); bodyPlace(25.6, -3.3, 0); CT.step(0.4); withHere(); for (let i = 0; i < 90 && !TALK.ready; i++) CT.step(0.1); }); // prettier-ignore
    await at("lane-wait", () => { talkShut(); CT.start("well", "well", {}, 8); bodyPlace(24, -2.2, 0); for (let i = 0; i < 200 && !LANE.away; i++) CT.step(0.1); CT.step(1.5); }); // prettier-ignore
    await at("water", () => { CT.start("well", "docks", { "bar.way": "his", "story.packed": true }, 8); bodyPlace(27.5, -4.95, -1.2); CT.step(0.4); withHere(); laneWater(); CT.talk(["I'll carry"]); CT.step(2.5); BODY.yaw = 0; BODY.pitch = -0.35; bodyPlace(25.6, -3.3, 0); BODY.pitch = -0.4; CT.step(1); }); // prettier-ignore
    await at("counter", () => { CT.start("well", "well", {}, 8); bodyPlace(27.2, -3.9, -1.2); BODY.pitch = -0.2; CT.step(0.6); }); // prettier-ignore
    await at("ilse-out", () => { CT.start("well", "free", { "bar.way": "his", "story.packed": true, "row.putOut": "ilse" }, 8); CT.step(1); bodyPlace(28.4, 6.4, -1.3); BODY.pitch = -0.3; CT.step(0.6); }); // prettier-ignore
  }
  // ---- the question, and who comes ----
  if (want("truth")) for (const [n, f, k] of [["the truth about the light", { "bar.opened": true, "with.view": 0 }, "Yes"], ["a lie", { "bar.opened": true }, "No"], ["why you came", {}, "I needed"], ["keep it, wanted", { "walk.wanted": true, "walk.named": "false" }, "That's my"], ["you named him, and say sorry", { "walk.named": "man", "with.view": -1 }, "I was"], ["you named him, and lie", { "walk.named": "man", "with.view": -1 }, "I didn't"], ["say nothing and board", {}, null]]) // prettier-ignore
    await tell("his question, " + n, await run(([f, k]) => {
      CT.start("docks", "docks", { "bar.way": "his", "story.packed": true, "with.view": 1, "walk.check": "talk", ...f }, 8);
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

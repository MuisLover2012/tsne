// Every answer the story takes, and what comes of it. node tools/choices.js [--pics DIR] [--only hob,bar,wait,ask,table,lane,berth,truth]   NODE_PATH=$(npm root -g)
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
    const J = ["All right. Where"];
    for (const [n, from, k] of [["honest, asks everything", "", ["What happens", "I don't have", "What does he", "Why me", "What do you", ...J]], ["part of it", "", ["Here are", ...J]], ["your first month was free", "OWES", ["I don't have", ...J]], ["not now, still goes", "", ["What happens", "Not now", ...J]], ["not now, and no", "", ["What happens", "Not now", "No."]], ["paid some, and no", "", ["Here are", "No."]],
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
    const G = { ends: "gun" }, F = ["Yes. She's old", "I'm in", "No. Where", "I'll get it"]; // prettier-ignore
    for (const [n, f, k, o] of [["straight on", H, F, G], ["everything asked", H, ["Who's asking", "Slow down", "Where are", "Is somebody", "What's in", "That's enough", "I'm in", "Why do we", "No. Where", "Why don't", "Then I'll"], G],
      ...[["guard", "I was a guard"], ["fallen", "My house"], ["thief", "Nobody ever"], ["choir", "The Drift"], ["hauler", "I've carried"], ["tinker", "I mend"]].map(([b, w]) => [b, { ...H, "you.from": b }, [w, "I'm in", "No. Where", "I'll get it"], G]),
      ["leaves at once", H, ["Get up"], { ends: "bar" }], ["says no", H, ["Yes. She's old", "No. Find"], { ends: "bar" }], ["says no after asking", H, ["Yes. She's old", "Slow down", "What's in", "That's enough", "No. Find"], { ends: "bar" }], ["has a gun already", H, ["Yes. She's old", "I'm in", "Yes. Here"], { ends: "lay", gun: 1, secs: 2 }], ["empty hands", { ...H, "story.gunWanted": true }, ["Where was", "I can't", "Is somebody", "I'll be"], { ends: "gun", step: "gun" }]]) await tell("the man, " + n, await sit(f, 5, k, o), false); // prettier-ignore
  }
  // ---- you wait for him: at his table, at the cards, on your feet; a save made while he walks in; and what a no does to the task ----
  if (want("wait")) {
    for (const how of ["table", "cards", "feet", "saved"]) await tell("waiting for him, " + how, await run(how => {
      CT.start("well", "well", { "row.hob": "honest", "row.job": "taken" }, 5);
      (placeStart("bar"), (BODY.pose = null)); bodyPlace(2.1, 7.4, -Math.PI / 2); CT.step(0.5);
      const m = () => choiceWho("man"), P = PLAYTEST; // prettier-ignore
      if (QUEST.step !== "wait") return { stuck: "the story is at " + QUEST.step };
      if (!m().hidden || SCENES.items.parcel.show) return { stuck: "he is there already" };
      const c = spot("man").chair;
      CT.step(2);
      if (how === "table") { bodyPlace(...c.out, c.yaw); questSit(); }
      if (how === "cards") cardsSit(2);
      let t = 0, came = 0, asked = 0, worst = 0, was = null; // prettier-ignore
      for (; t < 240 && !(how === "table" ? TALK.on && TALK.person.id === "man" : QUEST.step === "bar"); t += 0.1) {
        CT.step(0.1);
        if (how === "cards" && CARDS.on && TALK.on && TALK.ready) (asked++, talkPick(0));
        else if (how === "cards" && CARDS.on && CARDS.on.opts) (asked++, cardsChoose && document.querySelector("#opts button") && document.querySelector("#opts button").click());
        if (fact("bar.manIn") && !came) came = t;
        if (was && !m().hidden) worst = Math.max(worst, Math.hypot(m().pos[0] - was[0], m().pos[2] - was[2]));
        was = m().hidden ? null : [...m().pos];
        if (how === "saved" && came && t > came + 4) { const F = { ...LEDGER.facts }; CT.start("bar", "wait", F, 5); CT.step(1); how = "loaded"; }
      }
      if (t >= 240) return { stuck: `he never came (${came}); step ${QUEST.step}, hand ${CARDS.on && CARDS.on.hand}, asked ${asked}` };
      if (!m().sitting || m().hidden || !SCENES.items.parcel.show) return { stuck: "he does not sit there with his case" };
      if (how !== "loaded" && worst > 0.2) return { stuck: "he jumps " + worst.toFixed(2) + " m" };
      return { facts: `in at ${came.toFixed(0)} s, ready at ${t.toFixed(0)} s, hand ${CARDS.on ? CARDS.on.hand : 0}; task "${HUD.line}"` };
    }, how), false); // prettier-ignore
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
        if (!r.stuck && !(before && gunWay())) r.stuck = "no marker: where do you go?";
        return { ...r, facts: `${got || "nothing"}; marker ${!!gunWay()}; "${HUD.line}"; ${JOURNAL.lines().find(j => j.id === "gun").text.length} lines; cells ${QUEST.cells}` };
      }, [place, id, f, cells, k, know]); // prettier-ignore
      await tell(`ask ${id}: ${k.join(" / ")}`, r, false);
    };
    const B = b => ({ "you.from": b });
    for (const q of [["bar", "keeper", {}, 3, ["I need", "Nothing"], "pawn"], ["bar", "kesh", {}, 3, ["Where does", "Not tonight"], "pawn poker"], ["bar", "kesh", { "card.debt": 13, "card.debtLate": true }, 0, ["Then let", "I'll go"], ""],
      ["well", "hale", {}, 0, ["What did you", "Where are", "Thank"], "pawn secret"], ["well", "hale", {}, 0, ["Not now"], ""]]) await ask(...q); // prettier-ignore
    const task = await run(() => {
      // the task: what to do next, then the ways you know; and the J page begins with it
      CT.start("well", "gun", { "story.gunWanted": true }, 2); CT.step(1);
      const L = [HUD.line], next = (...f) => { for (const k of f) factSet(k, "eyes"); CT.step(1); L.push(HUD.line); }; // prettier-ignore
      next("story.knows.pawn"); next("tamo.asked"); next("story.knows.back", "story.knows.secret"); // prettier-ignore
      const first = PAGES.tasks.rows()[0].name, ok = [/Ask Brakka/, /ask Tamo/, /pay Tamo 30 cells.*ask around/, /pay.*letter.*locker/].every((r, i) => r.test(L[i])); // prettier-ignore
      return { stuck: ok && first === L[3] ? "" : `it says ${JSON.stringify(L)}, the page "${first}"`, facts: L[3] };
    }); // prettier-ignore
    await tell("the task says what to do, then the ways you know", task, false);
    const hints = await run(() => {
      CT.start("arena", "free", {}, 2); const said = [], h = hudTell; hudTell = (t, s) => (said.push(t), h(t, s));
      const tack = GUN.id; GUN.load[GUN.id] = 1; CT.step(16); const f = FOES.list.find(f => !f.dead); if (f) for (let i = 0; i < 20; i++) ((f.awake = f.see = true), (FIGHT.hp = FIGHT.max), CT.step(0.5)); hudTell = h;
      const L = said.filter(t => /^(Left mouse|R:|Q:)/.test(t)); return { stuck: L.length === 3 && new Set(L).size === 3 && fact("hint.dodge") ? "" : `gun ${tack}, foe ${!!f}, said: ${said}`, facts: L.join(" | ") };
    }); // prettier-ignore
    await tell("shoot, load and dodge, each named once", hints, false);
    const shop = await run(() => { CT.start("well", "gun", { "story.gunWanted": true }, 3); bodyPlace(11.4, -7.6, -1.57, 0); CT.step(1); return { stuck: fact("story.knows.pawn") && gunWay() ? "" : "you see nothing", facts: CT.facts() + HUD.line }; }); // prettier-ignore
    await tell("walk into the pawnshop by yourself", shop, false);
  }
  // ---- the gun on the table ----
  if (want("table")) {
    const W = "Come on, then", D = { ends: "docks", step: "show", gun: 1, secs: 14 }, S = { ...H, "story.gunWanted": true }; // prettier-ignore
    for (const [n, f, k, o] of [["straight on", S, [W], D], ["everything asked", S, ["Open the case", "Is it", W], D], ["stolen, and told", { ...S, "gun.way": "stolen" }, ["Yes. I'm not", W], D], ["by force", { ...S, "gun.way": "force" }, ["Does it", W], D], ["blackmail", { ...S, "gun.way": "blackmail" }, [W], D], ["bought", { ...S, "gun.way": "bought" }, [W], D], ["somebody died for it", { ...S, "pledge.sethe": "dead" }, ["Yes. I'm not", W], D],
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
  if (want("truth")) for (const [n, f, k] of [["why you came", {}, "I needed"], ["keep it, wanted", { "walk.wanted": true, "walk.named": "false" }, "That's my"], ["you named him, and say sorry", { "walk.named": "man", "with.view": -1 }, "I was"], ["you named him, and lie", { "walk.named": "man", "with.view": -1 }, "I didn't"], ["say nothing and board", {}, null]]) // prettier-ignore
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

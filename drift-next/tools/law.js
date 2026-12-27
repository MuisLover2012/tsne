// Plays the law (js/41-law.js, content/cell.js) by each way and says what came of it. node tools/law.js [--only stop,cell] [--pics DIR]. NODE_PATH=$(npm root -g). Exit 1 on a fault
const { chromium } = require("playwright");
const path = require("path");
const args = process.argv.slice(2),
  take = k => (args.includes(k) ? args[args.indexOf(k) + 1] : null),
  only = take("--only") && take("--only").split(","),
  pics = take("--pics");
function tools() {
  const T = (window.JT = {});
  T.begin = (from, cells, facts, place, at) => {
    if (TALK.on) ((TALK.done = null), talkShut());
    menuShut();
    LAW.fade = null;
    PLAYING = true;
    LEDGER.facts = {};
    mindsNew();
    Object.assign(LAW, { mode: "", place: null, clock: 0, quiet: 0, tell: null, soon: null, nod: null, eyed: null });
    if (from) factSet("you.from", from);
    Object.assign(QUEST, { on: false, dressed: true, cells, beats: [], step: "free", busy: false, seated: false });
    for (const k in facts) factSet(k, facts[k]);
    for (const n of SCENES.keeps || []) delete KEPT[n];
    placeStart(place);
    HANDS.wear = "day";
    QUEST.on = true;
    WITH.on = false;
    if (at) bodyPlace(...at);
    T.step(0.5);
  };
  T.step = s => PLAYTEST.step(s, 30);
  T.till = (f, most = 40) => {
    for (let t = 0; t < most; t += 0.1) {
      if (f()) return true;
      T.step(0.1);
    }
    return !!f();
  };
  T.skip = () => T.till(() => !TALK.on || TALK.ready || ((TALK.t = 0), false), 10);
  T.pick = words => {
    T.skip();
    const i = (TALK.opts || []).findIndex(o => o[0].startsWith(words));
    if (!TALK.on || i < 0) return "no such choice: " + words + " | " + (TALK.on ? TALK.opts.map(o => o[0]).join(" / ") : "no talk");
    talkPick(i);
    T.skip();
    return true;
  };
  T.use = words => {
    const u = PLACE.uses.filter(u => u.say && u.say() === words)[0];
    if (!u) return "no row: " + words + " | " + PLACE.uses.map(u => u.say && u.say()).filter(Boolean).join(" / ");
    u.go();
    T.step(0.1);
    return true;
  };
  T.jail = (from, cells, facts, mark = 3) => {
    T.begin(from, cells, facts, "well", [25, 0, 0]);
    factSet("law.mark", mark), factSet("law.fine", 6);
    lawCell("along");
    return T.till(() => PLACE.id === "cell" && !LAW.fade, 5) && (T.step(1), true);
  };
  T.out = () => T.till(() => PLACE.id === "well", 6) && (T.step(0.5), true);
  T.must = (ok, what) => {
    if (!ok) throw new Error("not so: " + what);
    return true;
  };
  // a step or two before somebody, face to face
  T.before = (id, d = 1.5) => {
    const p = mindBody(id);
    bodyPlace(p.pos[0] + Math.cos(p.yaw) * d, p.pos[2] + Math.sin(p.yaw) * d, p.yaw + Math.PI);
    PLAYTEST.look(p.pos[0], 1.45, p.pos[2]);
    return p;
  };
  // point a gun at them, by the key of it
  T.point = id => {
    BODY.gaze = null; // (your eyes still on whom you talked to before)
    T.before(id);
    (armGive("skip"), gearShow("arm.skip"));
    T.step(0.8);
    const p = T.before(id);
    T.step(0.2);
    T.must(USE && USE.say2 && USE.say2() === "Point it at them", "a row to point it at " + id);
    USE.go2();
    return p;
  };
  // a round at the chest of somebody, or the head
  T.shoot = (id, head) => {
    const p = mindBody(id);
    if (len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) > 3 || head) T.before(id, 1.6);
    // (from a side where nobody stands between)
    for (let i = 0; i < 16; i++) {
      const h = p.head(), a = i * 0.4, x = p.pos[0] + Math.cos(a) * 1.6, z = p.pos[2] + Math.sin(a) * 1.6, y = h[1] - (head ? 0.14 : 0.45), d = vunit([h[0] - x, y - 1.6, h[2] - z]); // prettier-ignore
      TOWNGUN.live = true;
      const hit = clearAt(x, z, 0.3) && useRay([x, 1.6, z], d, 3) > 1.4 && foesRay([x, 1.6, z], d, 3);
      TOWNGUN.live = false;
      if (hit && hit.foe.p === p) { bodyPlace(x, z, a + Math.PI); break; } // prettier-ignore
    }
    const h = p.head();
    PLAYTEST.look(h[0], head ? h[1] - 0.14 : h[1] - 0.45, h[2]);
    BODY.gaze = null;
    T.step(0.1);
    fightMouse(0, true);
    T.step(0.06);
    fightMouse(0, false);
    T.step(0.1);
  };
  T.say = () => HUD.bubbles.filter(b => b.t > 0).map(b => b.person.id + ": " + b.text);
}
const CASES = {
  stop: [
    ["stopped and paid", () => (JT.begin("hauler", 20, {}, "well", [25, -3, 0]), (lawKnow("theft", 6)), lawGuardsCome([BODY.x, 0, BODY.z], 0.5), [JT.till(() => TALK.on, 20), JT.pick("Pay"), JT.till(() => !TALK.on, 8), lawHeat(), QUEST.cells])],
    ["bribe", () => (JT.begin("hauler", 20, {}, "well", [25, -3, 0]), lawKnow("theft", 6), lawGuardsCome(null, 0.5), [JT.till(() => TALK.on, 20), JT.skip(), JT.pick(TALK.opts.find(o => /no list/.test(o[0]))[0]), TALK.node && TALK.node.say, lawHeat(), QUEST.cells])],
    ["talk", () => (JT.begin("choir", 2, {}, "well", [25, -3, 0]), lawKnow("trespass", 2), lawStop("lane2"), [JT.pick("I was on shift"), TALK.node && TALK.node.say, lawHeat()])],
    ["blame", () => (JT.begin("choir", 2, {}, "well", [25, -3, 0]), lawKnow("theft", 4), lawStop("lane1"), [JT.pick("It was Wick"), JT.till(() => !TALK.on, 8), fact("law.blamed"), lawHeat(), JT.jail("choir", 0, { "law.blamed": "wick" }), !!mindBody("wick"), JT.use("Talk to Wick"), JT.pick("It was me"), JT.pick("Brask"), fact("law.blamed")])],
    ["row, guards come by the lift", () => (JT.begin("guard", 2, {}, "berth-row", [38, 1.7, 0]), lawKnow("theft", 4), lawGuardsCome(null, 1), [JT.till(() => TALK.on, 40), JT.pick("Fourth watch"), JT.till(() => !TALK.on, 8), lawHeat(), JT.till(() => mindBody("lane1") === undefined, 60)])],
    ["bar, by the door", () => (JT.begin("thief", 2, {}, "bar", [6, 4.2, 0]), lawKnow("theft", 4), lawGuardsCome(null, 1), [JT.till(() => TALK.on, 30), JT.pick("Lift the cells"), lawHeat(), TALK.on && TALK.node.say])],
    ["in Tamo's shop", () => (JT.begin("hauler", 2, {}, "well", [23.6, -10.8, -1.57]), crimeDone("theft", { of: "tamo", seen: true, worth: 20 }), [LAW.tell && LAW.tell.id, JT.till(() => TALK.on, 60), TALK.person && TALK.person.id, LAW.mode, LAW.men.map(p => [p.id, p.x, p.z]), lawFine()])],
    ["docks", () => (JT.begin("thief", 2, {}, "docks", [-38, 13.5, 0]), lawKnow("theft", 4), lawGuardsCome(null, 1), [JT.till(() => TALK.on, 40), LAW.men.map(p => p.id)])],
  ],
  tell: [
    ["a pocket, seen", () => (JT.begin("hauler", 20, {}, "well", [19.5, 0.8, Math.PI]), [crimeDone("pocket", { of: "dov", seen: true }), LAW.tell && LAW.tell.id, LAW.tell && LAW.tell.walk, JT.step(4), LAW.tell && JT.use(LAW.tell.use && LAW.tell.use.say()), JT.skip(), TALK.on && TALK.opts.map(o => o[0])])],
    ["and told", () => (JT.begin("hauler", 20, {}, "well", [19.5, 0.8, Math.PI]), crimeDone("theft", { of: "dov", seen: true, worth: 3 }), [JT.till(() => lawHeat() > 0, 40), lawHeat(), lawFine(), JT.till(() => TALK.on, 30), LAW.mode])],
    ["unseen, missed later", () => (JT.begin("thief", 20, {}, "well", [19.5, 0.8, Math.PI]), crimeDone("theft", { of: "dov", seen: false, thing: "fuse" }), [lawHeat(), JT.till(() => lawHeat() > 0, 90), JT.say()])],
  ],
  run: [
    ["run, caught when you stand", () => (JT.begin("hauler", 20, {}, "well", [22, -1, Math.PI]), lawKnow("theft", 6), lawStop("lane1"), JT.pick("Run"), [JT.till(() => TALK.on, 20), TALK.on && TALK.node.say])],
    ["ducked beside a friend", () => (JT.begin("hauler", 20, { "law.kind.well": 5 }, "well", [30.9, 6.7, 0]), lawKnow("theft", 6), (LAW.men = lawMen()), lawRun(), (PLAYWITH.low = true), [lawStand("well"), JT.till(() => LAW.mode !== "run", 25), fact("law.hid"), JT.say(), (PLAYWITH.low = false)])],
    ["fight, and you go down", () => (JT.begin("hauler", 20, {}, "well", [22, -1, Math.PI]), lawKnow("theft", 6), lawStop("lane1"), JT.pick("Hit him"), [LAW.mode, FIGHT.on, FOES.list.length, GUN.id, JT.till(() => FIGHT.hp < FIGHT.max, 25), JT.till(() => PLACE.id === "cell", 60), FIGHT.on, lawHeat()])],
    ["fight, and they go down", () => (JT.begin("hauler", 20, {}, "well", [22, -1, Math.PI]), lawKnow("theft", 6), lawStop("lane1"), JT.pick("Hit him"), JT.step(1), FOES.list.forEach(f => foeFall(f, [1, 0, 0], 1, false)), [JT.till(() => LAW.mode === "", 12), FIGHT.on, lawHeat(), lawStand("guard")])],
  ],
  cell: [
    ["served", () => [JT.jail("hauler", 12, { "row.rent": "owed" }), QUEST.cells, fact("law.locker").cells, JT.use("Lie down and let the time go by"), JT.till(() => cellIs().done && !LAW.fade, 6), JT.step(1), bodyPlace(6.35, 2.9, 1.57), PLAYTEST.walk(6.35, 4.6), JT.use("Take your things"), bodyPlace(1, 6.4, 3.1), JT.use("Go out to the Well"), JT.out(), fact("law.out"), fact("row.rent"), QUEST.cells, lawHeat()]],
    ["paid", () => [JT.jail("hauler", 20, {}), bodyPlace(6.35, 3, 1.57), cellCall(), JT.step(5), JT.use("Call the turnkey"), JT.pick("Pay"), JT.till(() => !TALK.on, 6), cellIs().done, PLACE.doors.gate.want, cellLeave(cellIs().done), JT.out(), QUEST.cells]],
    ["friend", () => [JT.jail("hauler", 5, { "row.ilsePaid": true }), JT.use("Call the turnkey"), cellBrask(), JT.pick("Send word"), JT.till(() => cellIs().done, 14), !!mindBody("ilse"), JT.say(), cellLeave(cellIs().done), JT.out(), fact("law.out"), QUEST.cells]],
    ["nobody", () => [JT.jail("hauler", 5, {}), cellBrask(), JT.pick("Send word"), JT.pick("..."), JT.till(() => !TALK.on, 8)]],
    ["pin", () => [JT.jail("thief", 5, {}), bodyPlace(6.5, 3.0, 1.57), [0, 1, 2].map(i => (JT.till(() => !jobSees("brask", 11) && !cellHears(), 30), JT.use(["Feel for the first pin", "The second pin", "The last pin"][i]))), cellIs().gate, JT.till(() => mindBody("brask").x > 10.2 && !mindBody("brask").path && !jobSees("brask", 11), 40), (PLAYWITH.low = true), PLAYTEST.walk(6.35, 4.5), PLAYTEST.walk(1, 6.4), (PLAYWITH.low = false), cellIs().gate, JT.use("Go out to the Well"), JT.out(), fact("law.out"), lawHeat(), fact("law.fine")]],
    ["grate", () => [JT.jail("tinker", 5, {}), bodyPlace(7.6, 1.0, -1.57), JT.use("Pull at the grate"), cellIs().heard, [1, 2, 3, 4].map(() => (JT.till(() => CELL.knock > 0.3, 30), JT.use("Pull at the grate"))), cellIs().grate, (PLAYWITH.low = true), PLAYTEST.walk(7.65, -0.6), PLAYTEST.walk(7.65, -2), PLAYTEST.walk(13.5, -2), PLAYTEST.walk(13.5, 5), JT.use("Reach into your locker from behind"), PLAYTEST.walk(13.5, 7.6), (PLAYWITH.low = false), QUEST.cells, JT.use("Push the hatch open"), JT.out(), fact("law.out"), lawHeat()]],
    ["trick", () => [JT.jail("hauler", 5, {}), bodyPlace(7.4, 2.9, 1.57), cellBrask(), JT.pick("I'm sick"), JT.till(() => CELL.sick === 2, 20), PLAYTEST.walk(6.4, 4.5), JT.use("Shut the cage on him"), JT.step(4), JT.say(), cellIs().shutIn, [mindBody("brask").x, mindBody("brask").z], JT.use("Take your things"), cellLeave("pick"), JT.out(), fact("law.out"), fact("law.tricked")]],
    ["deal", () => [JT.jail("hauler", 5, {}), cellBrask(), JT.pick("What if"), JT.pick("The stall keeper"), JT.till(() => cellIs().done, 8), cellLeave("deal"), JT.out(), fact("law.told"), !!mindBody("sava"), lawStand("well"), lawStand("guard")]],
    ["saved and opened again", () => [JT.jail("hauler", 12, {}), JT.till(() => !BODY.pose && !TALK.on, 20), saveNow(), placeStart("well"), saveLoad(), JT.step(1), PLACE.id, [BODY.x, BODY.z], lawFine(), QUEST.cells, PLACE.uses.map(u => u.say && u.say()).filter(Boolean), JT.say()]],
    ["the man walks with you", () => [JT.begin("hauler", 5, { "walk.check": "talk" }, "well", [20, 2, 0]), (QUEST.step = "docks"), withHere(), JT.step(1), WITH.on, lawKnow("theft", 5), lawCell(), JT.till(() => PLACE.id === "cell" && !LAW.fade, 6), WITH.on, JT.step(1), cellFree("served"), cellLeave("served"), JT.out(), JT.step(4), WITH.on, QUEST.step, !!mindBody("man"), JT.say()]],
  ],
  // what you do in front of people, and what they make of it (js/69b-town.js)
  town: [
    ["guards go and look", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before("ulm"), JT.step(0.5), crimeDone("theft", { of: "ulm", seen: true }), JT.must(JT.till(() => LAW.mode === "come", 45), "they come"), bodyPlace(9.5, 7, 0), JT.must(JT.till(() => LAW.men.some(p => len2(p.x - LAW.at[0], p.z - LAW.at[2]) < 2.6), 25), "they walk to where it was"))],
    ["and stop you if you stayed", () => ["ulm"].map(id => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before(id), JT.step(0.5), crimeDone("theft", { of: id, seen: true }), JT.must(JT.till(() => TALK.on, 60), "stopped for " + id)))],
    ["the sign: crouched, seen, after you", () => { const word = () => (JT.step(0.3), SIGN.box.hidden ? "" : SIGN.word.textContent); JT.begin("hauler", 5, {}, "well", [14, 2, 0]); const a = word(); PLAYTEST.hold("KeyC"); JT.step(0.8); const b = word(); PLAYTEST.hold(); JT.step(0.8); bodyPlace(20, 0, 0); lawKnow("theft", 5); lawGuardsCome(null, 1, true); JT.step(1.5); const c = word(); return JT.must(a === "" && b === "Crouched" && /They see you|looking for you/.test(c), "the sign: " + [a, b, c]); }],
    ["behind Tamo's counter", () => { JT.begin("hauler", 5, {}, "well", [14, 2, 0]); const p = mindBody("tamo"); bodyPlace(p.x, p.z - 1.1, 1.57); JT.step(3); JT.must(!fact("law.did.trespass"), "a word first"); return JT.must(JT.till(() => fact("law.did.trespass") && (LAW.soon || LAW.mode), 8), "and then the guards"); }],
    ["a threat with empty hands", () => [["edda", 1], ["dag", 0]].map(([id, gives]) => { JT.begin("hauler", 5, {}, "well", [14, 2, 0]); JT.before(id); JT.step(0.3); JT.must(fistRow(mindBody(id)), "you can"); fistThreat(mindBody(id)); JT.step(2); return JT.must(gives ? QUEST.cells > 5 : TOWNGUN.foes.some(D => D.p.id === id) && QUEST.cells === 5, id); })],
    ["who is brave comes at you", () => ["issa", "gorm"].map(id => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before(id), JT.step(0.5), (WITNESS.t = -9), crimeDone("theft", { of: id, seen: true }), JT.must(JT.till(() => TOWNGUN.foes.some(D => D.p.id === id), 4), "attacked by " + id), folkHolster(), true))],
    ["a gun at a steady one", () => (JT.begin("hauler", 5, {}, "docks"), [JT.point("dock2"), JT.step(1), JT.must(TOWN.held.dock2 && TOWN.held.dock2.mode !== "look", "hands up"), JT.must(lawNum("law.did.threat"), "booked"), JT.step(6), JT.must(TOWN.held.dock2, "as long as it points"), USE.go2(), JT.must(JT.till(() => !TOWN.held.dock2, 20), "and then on with the work")].length)],
    ["a gun at a timid one", () => (JT.begin("hauler", 5, {}, "docks"), ((p, x, z) => [JT.step(3), JT.must(len2(p.x - x, p.z - z) > 2, "off they go"), bodyPlace(-48, 14, 0), JT.must(JT.till(() => !TOWN.held.dock1 && !LAW.tell, 90), "and home again")].length)(JT.point("dock1"), mindBody("dock1").x, mindBody("dock1").z))],
    ["first words, and the story still told", () => ["theft", "threat", "assault"].map(k => (JT.begin("hauler", 9, {}, "berth-row"), (TOWN.place = null), JT.before("w1", 1.2), JT.step(0.3), (LAW.quiet = 60), crimeDone(k, { of: "w1", seen: true }), (LAW.tell = null), JT.step(0.2), PLACE.uses.find(u => u.say && /^Talk/.test(u.say()) && len2(val(u.at)[0] - mindBody("w1").pos[0], val(u.at)[2] - mindBody("w1").pos[2]) < 0.6).go(), JT.must(TALK.on && Object.values(TOWN_WORDS).flat().includes(TALK.node.say[0]), "a sour word"), ((first, on) => [first, JT.must(TALK.on === on && TALK.id !== "townword" && TALK.opts.length > 1, "and the rest"), TALK.opts.length])(TALK.node.say[0], TALK.on, JT.till(() => TALK.id !== "townword" && TALK.ready, 15))))],
    ["a crowd", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before("issa"), JT.step(0.5), (LAW.quiet = 60), crimeDone("assault", { of: "issa", seen: true }), JT.step(1.2), ((n, far) => [n, JT.must(n > 1, "they turn to it"), JT.must(TOWN.quiet > 5, "it goes quiet"), JT.must(JT.till(() => TOWN.quiet <= 0, 40) && JT.till(() => !Object.keys(TOWN.held).length || LAW.mode, 60), "and it passes")])(Object.keys(TOWN.held).length))],
    ["an errand, and back to the stall", () => (JT.begin("hauler", 5, {}, "well", [15.4, 2.4, 1.57]), (TOWN.trip = 0), (TOWN.go = 1), JT.must(JT.till(() => townAway("sava"), 8), "off she goes"), JT.must(JT.till(() => mindBody("sava").x > 30, 40), "to the cook"), JT.must(JT.till(() => !TOWN.held.sava, 60) && len2(mindBody("sava").x - 13.4, mindBody("sava").z - 6.14) < 0.15, "and home"))],
    ["bumped, stared at, heard twice", () => (JT.begin("hauler", 5, {}, "docks"), JT.before("dock2", 1.6), PLAYTEST.hold("KeyW ShiftLeft"), JT.step(1.2), PLAYTEST.hold(""), JT.must(TOWN.bumps.dock2 && mindOf("dock2").anger > 0, "a bump is minded"), JT.begin("hauler", 5, {}, "docks"), JT.before("dock2", 1.6), JT.step(9), JT.must(TOWN.looked.dock2, "a stare is noticed"), (TOWN.quiet = 0), [1, 2, 3].map(() => townHush(mindBody("dock2"), "x")).join() === "false,false,true" || JT.must(false, "twice, then rest"))],
  ],
  // your gun among people who are no enemies (js/69d-folk.js)
  folk: [
    ["draw, shoot once, and again", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), armGive("tack"), JT.step(0.5), ((t0, ok) => [Math.round(performance.now() - t0) + " ms to draw", JT.must(ok && TOWNGUN.on && GUN.id, "a gun in your hand")])(performance.now(), folkKey("Digit1")), JT.step(0.6), JT.shoot("issa"), JT.must(lawNum("law.did.shot") === 1, "booked"), JT.must(!mindBody("issa").lies && mindBody("issa").reacts, "hurt, and does something"), mindBody("issa").reacts, JT.step(0.4), JT.shoot("issa"), JT.must(mindBody("issa").lies, "down"), JT.step(1.5), [mindBody("issa").neck.p[1].toFixed(2), JT.must(mindBody("issa").neck.p[1] < 0.6, "on the deck")], JT.must(LAW.soon || LAW.mode || LAW.tell || lawHeat() > 1, "the guards know"), (LAW.quiet = 0), JT.till(() => LAW.mode === "stop", 60), JT.must(!TOWNGUN.on, "put away as they stop you"), lawFine())],
    ["and up again", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), armGive("tack"), folkKey("Digit1"), JT.step(0.6), JT.shoot("issa", true), JT.must(mindBody("issa").lies, "a head: down at once"), folkKey("Digit1"), JT.must(!TOWNGUN.on && !FIGHT.on, "away"), ((x, z) => [bodyPlace(9.5, 7, 0), JT.must(JT.till(() => (LAW.mode === "stop" && ((TALK.done = null), talkShut(), (LAW.mode = "")), !mindBody("issa").lies), 110), "back on their feet"), JT.step(1), JT.must(!!SCENES.actors.issa && mindBody("issa").neck.p[1] > 1.1, "and at it again"), len2(mindBody("issa").x - x, mindBody("issa").z - z).toFixed(2), mindMood("issa")])(mindBody("issa").x, mindBody("issa").z))],
    ["a guard", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), armGive("tack"), folkKey("Digit1"), JT.step(0.6), JT.shoot("lane1"), JT.must(LAW.mode === "fight" && FOES.list.length === 2 && GUN.id, "a fight, with the gun out"), [FOES.list.length, FOES.list[0].hp < FOES.list[0].K.hp])],
    ["each by their temper", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), PEOPLE.filter(p => p.feet && p.id !== "man").map(p => p.id + " " + personWould(p, "saw")).join(", "))],
    ["somebody hits back", () => (JT.begin("hauler", 5, {}, "docks"), armGive("tack"), addMind("dock2", { nerve: 95, temper: 95, pride: 90 }), folkKey("Digit1"), JT.step(0.6), JT.shoot("dock2"), JT.must(TOWNGUN.foes.length === 1 && FOES.list.length === 1, "comes at you"), JT.step(1.5), ((f, p) => [foeHurt(f, 9, [1, 0, 0], [...f.p.neck.p], false), JT.step(2.5), JT.must(p.lies && !FOES.list.length, "down, a person again"), folkKey("Digit1"), JT.must(!FIGHT.on, "gun away"), JT.step(1), p.neck.p[1].toFixed(2), folkUp(TOWNGUN.down[0]), JT.step(1), JT.must(mindBody("dock2") === p && p.neck.p[1] > 1 && SCENES.actors.dock2, "and up")])(FOES.list[0], FOES.list[0].p))],
    ["leave with it out, and a talk", () => (JT.begin("hauler", 5, {}, "docks"), armGive("tack"), folkKey("Digit1"), JT.step(0.3), placeStart("bar"), JT.step(0.5), JT.must(!FIGHT.on && !TOWNGUN.on, "away in the next place"), folkKey("Digit1"), JT.step(0.3), talkOpen(PEOPLE.find(p => p.feet && !p.hidden), { start: "a", nodes: { a: { say: ["x"], opts: [["y", null]] } } }), JT.step(0.2), JT.must(!TOWNGUN.on && TALK.on, "a talk puts it away"), PLACE.id)],
    ["who walks with you", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), armGive("tack"), folkKey("Digit1"), JT.step(0.5), ((p, id) => ((p.id = "man"), folkHurt(p, 5, [1, 0, 0], p.head_, true), (p.id = id), JT.must(!p.lies, "never goes down")))(mindBody("issa"), "issa"))],
  ],
  says: [["page", () => (JT.begin("choir", 5, { "job.box": "straight", "row.ilsePaid": true, "row.believer": true }, "well", [25, -3, 0]), Object.keys(GROUPS).map(g => g + " " + lawStand(g)).concat(lawPage().length, MENUS.says()[1].length))]],
}; // prettier-ignore
const SHOTS = {
  stopped: () => (JT.begin("hauler", 20, {}, "well", [24.5, -3.0, 0.1]), lawKnow("theft", 6), lawGuardsCome(null, 0.3), JT.till(() => TALK.on, 20), JT.skip(), JT.step(1.4)),
  cell: () => (JT.jail("hauler", 12, {}), bodyPlace(7.75, 0.75, 2.05), JT.step(4)),
  cell2: () => (JT.jail("hauler", 12, {}), bodyPlace(5.6, 3.0, 3.0), JT.step(9)),
  locker: () => (JT.begin("hauler", 12, {}, "well", [25, 0, 0]), gearGive("bandage"), gearGive("wrench"), gearGive("ration"), factSet("law.mark", 3), lawCell(), JT.till(() => PLACE.id === "cell" && !LAW.fade, 5), JT.step(1), jobPut("brask", 3, 6, 0), cellFree("served"), JT.step(1), bodyPlace(10.6, 4.75, 0.12), (BODY.pitch = -0.12), JT.step(0.3)),
  out: () => (JT.jail("hauler", 12, {}), cellFree("served"), cellLeave("served"), JT.out(), JT.step(1.5)),
  drawing: () => (JT.begin("hauler", 12, {}, "well", [24.3, -4.35, -1.6]), lawKnow("robbery", 6), (LAW.quiet = 60), JT.step(0.4)),
  drawrow: () => (JT.begin("hauler", 12, {}, "berth-row", [52, 0.7, -1.5]), lawKnow("robbery", 6), (LAW.quiet = 60), JT.step(0.4)),
  shutter: () => (JT.begin("hauler", 12, {}, "well", [27, 6.2, 0.1]), lawKnow("robbery", 6), (LAW.quiet = 60), JT.step(3)),
  says: () => (JT.begin("choir", 5, { "job.box": "straight", "row.ilsePaid": true, "row.believer": true }, "well", [25, -3, 0]), lawKnow("theft", 5), menuOpen("says")),
}; // prettier-ignore
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }),
    p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  let bad = 0;
  p.on("pageerror", e => (bad++, console.log("ERR", e.stack.slice(0, 500))));
  p.on("console", m => m.type() === "error" && (bad++, console.log("  !", m.text().slice(0, 600))));
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(tools);
  if (!pics)
    for (const g in CASES) {
      if (only && !only.includes(g)) continue;
      for (const [name, f] of CASES[g]) {
        const t = Date.now(),
          r = await p.evaluate(`JSON.stringify((${f})())`).catch(e => (bad++, "FAULT " + e.message.slice(0, 400)));
        console.log(`${g} / ${name} (${((Date.now() - t) / 1000).toFixed(1)} s): ${r}`);
      }
    }
  else
    for (const n in SHOTS) {
      if (only && !only.includes(n)) continue;
      await p.evaluate(`void (${SHOTS[n]})()`);
      await p.evaluate(() => { document.getElementById("start").hidden ||= !HUD.menu; document.getElementById("hud").classList.add("live"); for (let i = 0; i < 3; i++) drawNow(); }); // prettier-ignore
      await p.waitForTimeout(700);
      await p.evaluate(() => drawNow());
      await p.screenshot({ path: `${pics}/${n}.png`, timeout: 60000 });
      console.log(n);
    }
  await b.close();
  process.exit(bad ? 1 : 0);
})();

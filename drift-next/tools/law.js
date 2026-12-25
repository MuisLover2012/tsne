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
    ["in Tamo's shop", () => (JT.begin("hauler", 2, {}, "well", [11.4, -7.3, -1.5]), crimeDone("theft", { of: "tamo", seen: true, worth: 20 }), [LAW.tell && LAW.tell.id, JT.till(() => TALK.on, 60), TALK.person && TALK.person.id, LAW.mode, LAW.men.map(p => [p.id, p.x, p.z]), lawFine()])],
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
  // what you do in front of people, and what they make of it
  town: [
    ["guards go and look", () => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before("issa"), JT.step(0.5), crimeDone("theft", { of: "issa", seen: true }), JT.must(JT.till(() => LAW.mode === "come", 45), "they come"), bodyPlace(9.5, 7, 0), JT.must(JT.till(() => LAW.men.some(p => len2(p.x - LAW.at[0], p.z - LAW.at[2]) < 2.6), 25), "they walk to where it was"))],
    ["and stop you if you stayed", () => ["issa", "ulm", "gorm"].map(id => (JT.begin("hauler", 5, {}, "well", [20, 0, 0]), JT.before(id), JT.step(0.5), crimeDone("theft", { of: id, seen: true }), JT.must(JT.till(() => TALK.on, 60), "stopped for " + id)))],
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

// ===== choices: the story's talks with their real answers, the check at the docks' door, and what is different afterwards. Facts: 27-ledger =====
// CHANGES: when a place opens, every row that is true is carried out there: change("place", () => is it so, () => what is different now).
// The keys of all facts written here stand in NOTES-3.md ("Choices").
const CHANGES = { list: [], place: null };
const change = (place, when, now) => CHANGES.list.push({ place, when, now });
const choiceWho = id => PEOPLE.find(p => p.id === id);
const choiceOpt = (tag, words, next, run) => [words, next, run, { need: () => isFrom(tag), tag: BACKGROUNDS[tag].name }];
const choicePay = n => ((QUEST.cells -= n), (QUEST.showCells = 4), sfx("cell", null, 0.6));
// somebody is not here any more, or is again
function choiceGone(id, things = []) {
  const p = choiceWho(id);
  if (p) ((p.hidden = true), delete SCENES.actors[id]);
  for (const n of things) if (SCENES.items[n]) ((SCENES.items[n].show = false), (SCENES.items[n].by = null));
}
// a door shut and locked, whoever left it open
const choiceShut = d => d && (Object.assign(d, { want: 0, open: 0, locked: true }), d.tick && d.tick(0));

// ===== 1. Hob at your door =====
// his body for lines the row's own scene has no gestures for (his board stays in his left hand)
const HOB_ACTS = {
  soft: [["look", "you"], ["set", "leanWant", 0.06], ["set", "tiltWant", 0.08], ["hold", 1, [-0.3, -0.08, 0.3], [0.1, -0.2, 1], [0, 1, 0], 0.7, 0.3], ["wait", 1.2], ["set", "tiltWant", 0], ["nod"], ["rest", 1, 0.7]],
  back: [["look", "you"], ["set", "leanWant", -0.2], ["hold", 1, [-0.24, 0.28, 0.32], [0, 1, 0.25], [0, 0, 1], 0.28, 0.12], ["wait", 1.5], ["look", [16, 1.4, 1.7]], ["wait", 0.7], ["look", "you"], ["set", "leanWant", -0.08], ["rest", 1, 0.9]],
  hard: [["look", "you"], ["set", "leanWant", 0.14], ["hold", 1, [-0.12, 0.2, 0.42], [0.1, 0.05, 1], [0, -1, 0], 0.4, 0.7], ["wait", 0.3], ["hold", 1, [-0.12, 0.14, 0.42], [0.1, -0.1, 1], [0, -1, 0], 0.2, 0.7], ["wait", 1.2], ["set", "leanWant", 0], ["rest", 1, 0.7]],
  away: [["look", [24, 1.2, 0.2]], ["set", "twistWant", 0.35], ["hold", 1, [-0.34, 0.14, 0.26], [-0.7, 0, 0.7], [0.6, -0.4, 0.6], 0.8, 0.6], ["wait", 1.6], ["set", "twistWant", 0], ["look", "you"], ["rest", 1, 0.7]],
  laugh: [["look", "you"], ["set", "leanWant", -0.1], ["hold", 1, [-0.06, -0.04, 0.29], [0.9, 0.1, 0.2], [0, 0, -1], 0.6, 0.2], ["wait", 0.9], ["set", "leanWant", 0.05], ["nod"], ["wait", 0.6], ["rest", 1, 0.7]],
}; // prettier-ignore
// how you dealt with him, what he feels, and what comes of it
function hobDeal(how, feels, rent, more = {}) {
  factSet("row.hob", how);
  factSet("row.hobFeels", feels);
  factSet("row.rent", rent);
  for (const k in more) factSet("row." + k, more[k]);
  mindFeel("hob", { warm: { trust: 25 }, cold: { trust: -18, anger: 14 }, afraid: { fear: 70, trust: -25 } }[feels]);
}
const HOB_DOOR = {
  start: "hello",
  part: id => {
    const n = HOB_DOOR.nodes[id];
    if (n && n.act) actorRun("hob", HOB_ACTS[n.act]);
    else if (typeof scenePart === "function") scenePart("hobdoor", (n && n.scene) || id);
  },
  nodes: {
    hello: {
      say: ["Rent. You're late again.", "I like you, kid. But I can't have everyone know I keep a freeloader."],
      opts: [
        ["I haven't got it. That's the truth", "honest", () => hobDeal("honest", "warm", "owed", { hobWarned: true })],
        ["Take three cells now. The rest after", "part", () => (choicePay(3), hobDeal("part", "warm", "part")), { need: () => QUEST.cells >= 3 }],
        ["One more day, and I pay double", "bargain", () => hobDeal("bargain", "cold", "double")],
        ["You look worn out, Hob. Have they fed you?", "sweet", () => hobDeal("sweet", "warm", "owed", { hobWarned: true })],
        ["Knock here again and I break that hand", "threat", () => hobDeal("threat", "afraid", "waived", { hobTold: true, berth: "given", putOut: "ilse" })],
        ["You let my first month go. I haven't forgotten", "thanks", () => hobDeal("thanks", "warm", "owed", { hobWarned: true }), { need: () => fact("you.owes") === "hob" }],
        ["Say nothing", "silent", () => hobDeal("silent", "cold", "owed", { putOut: "ilse" })],
        choiceOpt("hauler", "I carried your stove up nine decks. For nothing", "hauler", () => hobDeal("hauler", "warm", "waived")),
        choiceOpt("fallen", "Thirty berths. You report twenty-eight. I can count", "fallen", () => hobDeal("fallen", "afraid", "waived", { hobTold: true })),
        choiceOpt("guard", "I wore the coat, Hob. I know who you pay up there", "guard", () => hobDeal("guard", "afraid", "waived", { hobWarned: true })),
        choiceOpt("thief", "Feel in your left pocket. Those cells are yours", "thief", () => hobDeal("thief", "cold", "waived", { berth: "locked" })),
        choiceOpt("choir", "Who is carried, carries. You sang that once", "choir", () => hobDeal("choir", "warm", "owed", { hobWarned: true })),
        choiceOpt("tinker", "Your heater died in the last dark. I can wake it", "tinker", () => hobDeal("tinker", "warm", "waived")),
      ],
    },
    honest: { act: "soft", say: ["...First one today who just says it."], next: "job" },
    thanks: { act: "soft", say: ["Not so loud. They'll all want one."], next: "job" },
    part: { act: "soft", say: ["Three. Better than a story. I'll write it down as half."], next: "job" },
    bargain: { act: "hard", say: ["Double. You heard yourself say that? Good. I did too."], next: "job" },
    sweet: { act: "laugh", say: ["Hah. Don't butter me, there's too much of me already.", "...Nobody asks that. Fine."], next: "job" },
    threat: { act: "back", say: ["All right. All right! Keep it.", "Somebody pays, though. If it's not you, it's Ilse."], next: "jobcold" },
    silent: { act: "away", say: ["Nothing. You just stand there.", "Then I ask Ilse. She's old, she won't stand there long."], opts: [["Leave her out of it. I'll take your job", "job", () => (factSet("row.putOut", ""), factSet("row.hob", "honest"))], ["Say nothing", "jobcold"]] }, // prettier-ignore
    hauler: { act: "laugh", say: ["And I still can't lift it. No. That's fair. We're even."], next: "job" },
    fallen: { act: "back", say: ["...Not so loud. Your rent's paid. It was always paid."], next: "jobcold" },
    guard: { act: "back", say: ["That was a long time ago. For both of us.", "Your word up there is still worth a month, I suppose."], next: "job" },
    thief: { act: "hard", say: ["You little... These are MINE.", "Out by tonight. I'm changing the lock."], next: "jobcold" },
    choir: { act: "soft", say: ["Don't. My mother sang that.", "...Go on, then. After the job."], next: "job" },
    tinker: { act: "soft", say: ["Quiet! You want the whole row to hear?", "...Tonight. When they sleep. And we say no more about rent."], next: "job" },
    job: {
      say: ["Listen. There's a job. It pays well, but it's today.", "A man in the Dry Cell has a package and nobody to carry it."],
      opts: [["Why are you helping me?", "why"], ["I'll take it", "where"], ["No. I'll find my own way", "own", () => factSet("row.job", "refused")]],
    },
    jobcold: { scene: "job", say: ["There's a man in the Dry Cell with a package. Go carry it, and stay out of my hall."], opts: [["I'll go", "wherecold"], ["I'm not your runner", "own", () => factSet("row.job", "refused")]] }, // prettier-ignore
    why: { say: ["Not many people want a runner who works alone. I was one.", "Nobody helped me. I didn't like it."], opts: [["Where's the bar?", "where"], ["I'll still find my own way", "own", () => factSet("row.job", "refused")]] }, // prettier-ignore
    where: { run: () => factSet("row.job", "taken"), say: ["Bottom of the Well. You can't miss it. Lift's at the end of the row."], next: "warn" },
    warn: { act: "soft", say: ["And watch the docks' door. Two lane guards. They like cells more than questions."], next: "bye" },
    wherecold: { run: () => factSet("row.job", "taken"), scene: "where", say: ["Bottom of the Well. Lift's that way."], next: "gone" },
    own: { act: "hard", say: ["Your own way. The last one in this berth said that.", "She was a runner too. Lift's that way."], next: "gone" },
    bye: {
      say: ["Here. Five cells. For some grog."],
      opts: [["Take them", null, () => questTake()], ["Keep them. Take it off the rent", "offrent", () => (factSet("row.rent", fact("row.rent") === "waived" ? "waived" : "part"), factSet("row.gaveBack", true))]],
    },
    offrent: { act: "hobkeep", say: ["...Well. Look at you."], next: "gone" },
    gone: { act: "leave", say: ["Shut your door. It lets the warm out."] },
  },
}; // prettier-ignore
HOB_ACTS.hobkeep = [["hold", 1, [-0.24, 0.06, 0.26], [1, -0.2, 0], [0, 0, -1], 0.7, 0.5], ["stow", 1, "cells"], ["nod"], ["rest", 1, 0.6]];
HOB_ACTS.leave = [["look", "you"], ["wait", 0.5]];
// the talk is over, or you walked out of it: he goes on with his day
function hobDone() {
  if (!fact("row.hob")) (hobDeal("silent", "cold", "owed", { putOut: "ilse" }), choiceWho("hob") && say(choiceWho("hob"), "Fine. I'll ask Ilse, then.", 2.6));
  if (QUEST.busy === "take") return;
  QUEST.busy = false;
}
// he comes by again (the row, later): what he says now, and the rent you can still pay
const hobOwes = () => ({ owed: 5, part: 2, double: 10 })[fact("row.rent")] || 0;
function hobAgain() {
  const p = choiceWho("hob"),
    owes = hobOwes(),
    feels = fact("row.hobFeels") || "cold",
    out = fact("row.berth") === "locked" || fact("row.berth") === "given",
    pay = () => {
      choicePay(owes);
      factSet("row.rent", "waived");
      factSet("row.berth", "yours");
      factSet("row.hobFeels", "warm");
      mindDid("paid", "hob");
      const d = spot("doorCell");
      if (d.at) d.locked = false;
      choiceGone("newone", ["newbag"]);
    };
  personLook(p, "you");
  p.nod = 1;
  talkOpen(p, {
    start: "a",
    nodes: {
      a: {
        say: [fact("walk.named") === "nobody" && fact("row.hobTold") ? "They came back and asked again. You gave them nothing. ...Huh." : { warm: "There you are, kid. Still in one piece.", cold: "You. I still have a list.", afraid: "I don't want trouble. I'm only walking." }[feels]],
        opts: [
          [`Here's the rent. ${owes} cells`, "paid", pay, { need: () => owes > 0 && QUEST.cells >= owes }],
          ["My door. Open it", "door", null, { need: () => out }],
          ["Give Ilse her berth back. I'll pay hers. Four cells", "ilse", () => (choicePay(4), factSet("row.putOut", ""), factSet("row.ilsePaid", true), mindDid("helped", "ilse")), { need: () => fact("row.putOut") === "ilse" && QUEST.cells >= 4 }],
          ["Mind how you go, Hob", null],
        ],
      },
      paid: { say: ["All of it. I'll be damned.", "Thirty-one's yours. I'll even oil the door."] },
      door: { say: [fact("row.berth") === "given" ? "Somebody sleeps there now. Somebody who pays." : "New lock. Old debt."], opts: [["Then I'll sleep on my ship", null], [`Here. ${owes || 5} cells`, "paid", () => (owes ? pay() : (factSet("row.rent", "owed"), pay())), { need: () => QUEST.cells >= (owes || 5) }]] },
      ilse: { say: ["For Ilse? She never even liked you.", "I'll go and tell her."] },
    },
  }, () => personLook(p, null)); // prettier-ignore
}

// ===== 2. the man with the package =====
const manView = () => fact("with.view") || 0;
// what he thinks of what you do; now and then he says so
function withJudge(n, line, after = 1.2) {
  factAdd("with.view", n);
  const m = choiceWho("man");
  if (line && m && !m.hidden) worldAfter(after, () => !TALK.on && say(m, line, 2.6));
}
// you have it now: how that came about
function parcelWay(way) {
  factSet("bar.way", way);
  const [feels, view] = { talk: ["trusts", 2], sent: ["trusts", 1], given: ["wary", 0], cards: ["wary", 0], bought: ["wary", 0], stolen: ["angry", -1], threat: ["afraid", -3] }[way]; // prettier-ignore
  factSet("bar.man", feels);
  factSet("with.view", view);
}
// his talk at the table, once you sit across from him
function manDeal(done) {
  const m = choiceWho("man"),
    K = MINDS.keep,
    cells = () => QUEST.cells,
    has = parcelGone(),
    refused = fact("row.job") === "refused",
    take = way => () => (parcelWay(way), way === "threat" ? mindDid("threatened", "man") : mindDid("fair", "man")),
    look = () => {
      factSet("bar.opened", true);
      const it = SCENES.items.peek;
      if (!it) return;
      it.show = true;
      sfx("hum", null, 0.3);
      worldAfter(3.4, () => (it.show = false));
    },
    ways = [
      ["Hob sent me. I carry it, you point", "sent", take("sent"), { need: () => fact("row.job") !== "refused" }],
      ["You haven't slept. Put it down. I'll carry it a while", "talk", take("talk"), { need: () => !mindKnows("man", "threatened") }],
      ["Brakka says I'm safe. Ask her", "word", take("sent"), { need: () => !!fact("bar.word") }],
      ["Kesh's marker. You owe it to me now", "marker", take("cards"), { need: () => !!fact("bar.marker") }],
      ["Four cells, and the package is mine to carry", "buy", () => (choicePay(4), take("bought")()), { need: () => cells() >= 4 }],
      ["Slide it over, or the whole room hears you have it", "threat", take("threat")],
      ["Open it first. I don't carry blind", "open", null, { need: () => !fact("bar.opened") }],
      ["Not today", "leave", () => (K.left = true)],
    ],
    go = [
      ["All right. Where to?", "where"],
      ["Who are you, really?", "who"],
    ],
    met = K.left && !has;
  personLook(m, "you");
  talkOpen(
    m,
    {
      start: has ? (fact("bar.way") === "stolen" ? "robbed" : "has") : met ? "again" : "hello",
      nodes: {
        hello: { say: [refused ? "You're not the one I was told to wait for. Good. Sit." : "You're Hob's runner. Sit. Don't look at the door.", "This has to be on a ship today. And where it goes, I go."], opts: ways },
        again: { say: ["You came back. I counted on it. I had nobody else to count on."], opts: ways },
        sent: { say: ["Then we have both been sent. Take it. Both hands."], opts: go },
        talk: { say: ["...Three watches. You can see that?", "Here. Careful. It gets heavier when you're afraid."], opts: go },
        word: { say: ["She said that? She threw me out twice.", "Then take it."], opts: go },
        marker: { say: ["He gave you that. For one bad hand.", "Then I'm paying. Take it. But I come with it."], opts: go },
        buy: { say: ["Four cells. It's worth a ship. ...It covers the berth. Done."], opts: go },
        threat: { say: ["No. Don't. Quietly. Take it.", "I have to come with it. I'm sorry. I have to."], opts: go },
        open: { say: ["Don't. ...A finger's width. No more."], next: "opened", run: () => sfx("cloth", null, 0.6) },
        opened: {
          run: look,
          say: ["You see? Nothing. Just a light.", "...It has never followed anybody before."],
          opts: [["It looked at me. What is it?", "what"], ...ways.slice(0, 6), ways[7]],
        },
        what: { say: ["Old. Older than the coat laws. That's all I was told, and it was too much."], opts: [...ways.slice(0, 6), ways[7]] },
        has: { say: ["You have it already. Good. Then we leave now. Both of us."], opts: go },
        robbed: { say: ["You took it off my table.", "Keep it. You're quick, and I need quick. But where it goes, I go."], opts: [["I'm sorry. I'd have asked", "where", () => withJudge(1)], ["Then keep up", "where"], ["Who are you, really?", "who"]] },
        who: { say: ["Somebody people vote for. Or did.", "Say a wrong name, if anyone asks. Not mine."], next: "where" },
        where: { say: ["The docks. Berth 4. She's old, and she's ours.", "There are guards at that door. Walk. Don't run."] },
        leave: { say: ["Then I sit here. I'm good at that by now."] },
      },
      away: () => (K.left = true),
    },
    () => {
      personLook(m, null);
      const left = K.left && !fact("bar.way");
      if (left) return done(false);
      if (!fact("bar.way")) parcelWay("given");
      if (!parcelGone()) parcelTake("given");
      done(true);
    },
  ); // prettier-ignore
}

// ===== a look inside, on your own: look down at your coat in a quiet spot =====
const PEEK = { t: 0, it: null, lid: null };
ITEM_SHAPES.peek = m => {
  m.box(-0.1, 0, -0.012, 0.1, 0.005, 0.012, [0.45, 0.95, 1], { glow: 0.9 });
  m.box(-0.02, 0.004, -0.02, 0.02, 0.012, 0.02, [0.85, 1, 1], { glow: 1.4 });
};
const peekMay = () => fact("bar.way") && !fact("bar.opened") && !PEEK.t && !BODY.pose && !ACT && !TALK.on && !HANDS.hold && BODY.pitch < -0.72 && ["bar", "well", "docks"].includes(PLACE.id);
const peekAt = (o, up = 0) => vset(o, BODY.x + Math.cos(BODY.yaw) * 0.44, BODY.y + 1.12 + up, BODY.z + Math.sin(BODY.yaw) * 0.44);
function peekGo() {
  const at = [0, 0, 0];
  PEEK.t = 0.01;
  PEEK.it = itemMake({ name: "yours", kind: "parcel", at: [...peekAt(at)], yaw: BODY.yaw });
  PEEK.lid = itemMake({ name: "yourlight", kind: "peek", at: [...peekAt(at, 0.09)], yaw: BODY.yaw, hidden: true });
  sfx("cloth", null, 0.8);
  for (const s of [-1, 1]) handTouch(s, { at: () => [PEEK.it.F.p[0] - Math.sin(BODY.yaw) * 0.124 * s, PEEK.it.F.p[1], PEEK.it.F.p[2] + Math.cos(BODY.yaw) * 0.124 * s], n: () => [-Math.sin(BODY.yaw) * s, 0, Math.cos(BODY.yaw) * s], form: "flat" }, 0.4); // prettier-ignore
}
function peekTick(dt) {
  if (!PEEK.t) return;
  const was = PEEK.t,
    at = (PEEK.at ||= [0, 0, 0]);
  PEEK.t += dt;
  const once = s => was < s && PEEK.t >= s;
  if (SCENES.items.yours !== PEEK.it) return void (PEEK.t = 0); // (another place)
  itemSet(PEEK.it, peekAt(at), BODY.yaw);
  itemSet(PEEK.lid, peekAt(at, 0.092), BODY.yaw);
  if (once(1)) {
    PEEK.lid.show = true;
    factSet("bar.opened", true);
    hudTell("It stops ticking. A small light goes over your face, once, as if it reads", 4.5);
    const m = choiceWho("man");
    if (WITH.on && m && !m.hidden && len2(m.pos[0] - BODY.x, m.pos[2] - BODY.z) < 4) (factSet("with.saw", true), withJudge(-1, "I asked one thing of you. Shut it.", 1.6));
  }
  if (PEEK.t < 4.4) return;
  PEEK.t = 0;
  PEEK.it.show = PEEK.lid.show = false;
  handFree(-1);
  handFree(1);
  sfx("cloth", null, 0.6);
}

// ===== 3. two lane guards before the docks' door =====
const LANE = { away: false, asked: false, pass: 0, jug: false, seenAt: 0 };
Object.assign(FOLK, {
  lane1: { voice: "low", name: "Lane guard", look: { ...FOLK.dguard.look, h: 1.8, fat: 0.3, skin: 4, stubble: 0.6, side: -1 } },
  lane2: { voice: "woman", name: "Lane guard", look: { ...FOLK.dguard.look, h: 1.72, fem: true, broad: 0.98, build: 1, skin: 13, stubble: 0, style: "bun", chin: "strong", nose: "straight" } },
  newone: { voice: "high", name: "Somebody", look: { ...FOLK.buyer.look, h: 1.7, fat: -0.5, build: 0, skin: 12, beard: undefined, style: "short", suit: DYE.teal, patch: DYE.bone }, lines: null },
});
addMind("lane1", { greed: 80, pride: 40, nerve: 60, temper: 40, loyal: 30, ties: ["lane2"] });
addMind("lane2", { greed: 25, pride: 65, nerve: 75, temper: 45, loyal: 75, ties: ["lane1"] });
const laneNow = () => PLACE.id === "well" && QUEST.on && WITH.on && !fact("walk.check");
const laneSay = (id, text, secs = 2.4) => choiceWho(id) && say(choiceWho(id), text, secs);
// you are past them, this way
function laneDone(way, named = "nobody") {
  factSet("walk.check", way);
  if (!fact("walk.named")) factSet("walk.named", named);
  if (way === "run") factSet("walk.wanted", true);
  hudTell("", 0.1);
}
// both of them turn to look at a thing, then back
const laneTurn = at => { for (const id of ["lane1", "lane2"]) personLook(choiceWho(id), at); }; // prettier-ignore
function laneStop(again) {
  const g = choiceWho("lane1"),
    known = fact("row.hobTold"),
    cheap = fact("row.hobWarned") ? 2 : 3,
    name = (who, next) => [{ man: "The hooded one. It's his", hob: "Hob, on Berth Row", kesh: "Kesh. Card table, Dry Cell" }[who], next, () => laneName(who)],
    pass = way => () => (LANE.how = way);
  LANE.asked = true;
  delete SCENES.actors.lane1;
  delete SCENES.actors.lane2;
  g.face = Math.atan2(BODY.z - g.pos[2], BODY.x - g.pos[0]);
  laneTurn("you");
  armHold(g, 1, [-0.2, 0.26, 0.42], [0, 1, 0.3], [0, 0, 1], 0.4, 0.1);
  worldAfter(1.6, () => armRest(g, 1, 0.8));
  talkOpen(
    g,
    {
      start: "a",
      nodes: {
        a: {
          say: [again ? "You again. Same coat. Same bulge." : known ? "Berth 31, isn't it? Hob told us about you." : "Stop there. What's under the coat?"],
          opts: [
            ["Stove parts, for Berth 4", known ? "nostove" : "stove", pass("talk")],
            [`${cheap} cells, and you saw nobody`, "bribe", () => (choicePay(cheap), pass("bribe")(), mindDid("tip", "lane1"), withJudge(0, "Cheap, too.", 3)), { need: () => QUEST.cells >= cheap }],
            ["Relief. Post four. You're off early", "relief", pass("badge"), { need: () => typeof gearLooks === "function" && gearLooks("guard", true) }],
            choiceOpt("guard", "Fourth watch, and your collar's open. Who has your post list?", "badge", pass("badge")),
            choiceOpt("choir", "It is for the long singing. You may ask, or you may be blessed", "bless", pass("choir")),
            choiceOpt("hauler", "Dock crew. You want to carry it? No? Then shift", "crew", pass("hauler")),
            choiceOpt("fallen", "You will address me properly, or your captain will hear it", "proper", pass("talk")),
            ["Push him aside and go", null, laneRun],
            ["Turn round and walk away", "later"],
          ],
        },
        stove: { say: ["Stove parts. They all have stove parts today."], next: "name" },
        nostove: { say: ["He said you'd say something like that. Try harder."], opts: [["Then ask the man who owns it", "name"], ["Push him aside and go", null, laneRun], ["Turn round and walk away", "later"]] },
        bribe: { say: ["I see a good many nobodies. Slow day for them."], next: "name" },
        bless: { say: ["...No blessing. My wife goes. She'd ask me about it."], next: "name" },
        crew: { say: ["I've a bad back."], next: "name" },
        proper: { say: ["...Yes. Of course. Only the list, then."], next: "name" },
        badge: { say: ["...Walked off, didn't you? We still tell that one.", "Go. You weren't here. Again."], run: () => laneDone("badge") },
        relief: { say: ["Early? Nobody's ever early. ...I'm not asking."], run: () => laneDone("badge") },
        name: {
          run: () => (TALK.person = choiceWho("lane2")),
          say: ["One moment. I need a name for the list. Whose is it?"],
          opts: [
            name("man", "nman"),
            name("hob", "nhob"),
            name("kesh", "nkesh"),
            ["Make one up", "nfalse", () => laneName("false")],
            ["No name. Two cells for an empty line", "nnone", () => (choicePay(2), laneName("nobody")), { need: () => QUEST.cells >= 2 }],
            ["You don't need a name", "nstare", () => (laneName("nobody"), factSet("walk.wanted", true))],
          ],
        },
        nman: { say: ["You. Hood back. ...Oh. I know that face. Go on, both of you."] },
        nhob: { say: ["The rent man. Good. We'll go and ask him."] },
        nkesh: { say: ["Kesh. I've waited years to write that one down."] },
        nfalse: { say: [isFrom("thief") || isFrom("fallen") ? "Arlen Toss, two s's. Fine. Go." : "Arlen Toss. Hm. We had an Arlen Toss. We'll look him up."] },
        nnone: { say: ["An empty line. It happens. The ink runs."] },
        nstare: { say: ["No. I have your face. Go on."] },
        later: { run: () => (LANE.how = null), say: ["Good. Try it with less coat."] },
      },
      away: () => (LANE.how = null),
    },
    () => {
      laneTurn(null);
      if (fact("walk.named") && !fact("walk.check")) laneDone(LANE.how || "talk");
      sceneStart("lanes");
      LANE.pass = fact("walk.check") ? 0 : 4; // (they let you go before they ask again)
      if (!fact("walk.check")) worldAfter(1.5, () => laneNow() && say(choiceWho("man"), LANE.tip++ ? "Water goes in all day. Nobody asks water." : "They only look one way at a time. Or give them something to look at.", 3.4));
    },
  ); // prettier-ignore
}
function laneName(who) {
  factSet("walk.named", who);
  if (who === "false" && !isFrom("thief") && !isFrom("fallen")) factSet("walk.wanted", true);
  if (who === "man") withJudge(-3, "You gave me to them. Just like that.", 5);
  else if (who === "nobody") withJudge(1);
  else if (who !== "false") withJudge(-1, "Somebody will pay for that name.", 4.5);
}
// you shove past: he staggers, they shout, and they keep your face
function laneRun() {
  const g = choiceWho("lane1");
  laneDone("run");
  withJudge(-1, "I said walk!", 7);
  handTouch(1, { at: () => [g.pos[0], 1.32, g.pos[2]], n: () => [Math.cos(BODY.yaw + Math.PI), 0, Math.sin(BODY.yaw + Math.PI)], form: "flat" }, 0.2);
  worldAfter(0.22, () => (sfx("stagger", g.pos, 0.8), actorRun("lane1", [["set", "leanWant", -0.3], ["walk", [[g.pos[0] + 0.1, -1.35]], 1.8, null], ["set", "leanWant", 0], ["look", "you"], ["say", "Hey! I have your face, runner!", 2.6], ["wait", 4]], false, () => sceneStart("lanes")))); // prettier-ignore
  worldAfter(0.55, () => handFree(1));
  // and she comes after you: as far as the docks' door, not further
  delete SCENES.actors.lane2;
  LANE.chase = { t: 0, next: 0, near: 0, over: 0 };
}
// how fast she runs, how long she is startled first, where the docks' door stops her
const LANE_RUN = { pace: 2.9, wait: 2, stop: 31.1 };
function laneChase(dt) {
  const C = LANE.chase,
    g = choiceWho("lane2"),
    d = g && len2(g.pos[0] - BODY.x, g.pos[2] - BODY.z);
  if (!g) return void (LANE.chase = null);
  C.t += dt;
  if (C.over) {
    // a last look, then back to her post
    if ((C.over -= dt) > 0) return;
    LANE.chase = null;
    if (!SCENES.actors.lane1 || SCENES.actors.lane1.loop) return sceneStart("lanes");
    return actorRun("lane2", [["look", null], ["walk", [[28.6, -4.2]], 1, Math.PI]]);
  }
  personLook(g, "you");
  if (C.t < LANE_RUN.wait) return;
  if (!C.said && C.t > 4.4) ((C.said = true), laneSay("lane2", "Stop! Stop that one!", 1.8));
  if ((C.next -= dt) <= 0 && d > 0.7) {
    C.next = 0.3;
    const x = Math.min(BODY.x, LANE_RUN.stop), z = clamp(BODY.z, -5.4, -0.9); // prettier-ignore
    if (len2(x - g.pos[0], z - g.pos[2]) > 0.3) personWalk(g, [[x, z]], LANE_RUN.pace);
  }
  C.near = d < 0.95 && BODY.y < 1 ? C.near + dt : 0;
  if (C.near > 0.35) {
    // she has your sleeve: you tear loose, and something stays in her hand
    const n = Math.min(2, QUEST.cells);
    g.path = null;
    sfx("cloth", null, 1);
    armHold(g, 1, [-0.12, 0.2, 0.5], [0, 1, 0.3], [0, 0, 1], 0.2, 0.1);
    worldAfter(0.7, () => armRest(g, 1, 0.8));
    BODY.vx += (BODY.x - g.pos[0]) * 2.5;
    BODY.vz += (BODY.z - g.pos[2]) * 2.5;
    if (n) (choicePay(n), hudTell(n > 1 ? "She tears two cells off your belt" : "She tears a cell off your belt", 3.5));
    laneSay("lane2", n ? "I'll keep these, then. Run, runner." : "Nothing on you. Not even that. Run, then.", 2.8);
    return void (C.over = 3.2);
  }
  if (C.t > 9 || BODY.x < 20 || (BODY.x > 32.6 && g.pos[0] > LANE_RUN.stop - 0.5)) {
    laneSay("lane2", BODY.x > 32 ? "Let them run. It's a dock. Where would they go?" : "Go on, run! I have your face!", 2.8);
    C.over = 3;
  }
}
// the two traders again, a little helped: the guards go and look
function laneDecoy() {
  const d = choiceWho("dov"),
    i = choiceWho("issa");
  d.nod = 1;
  talkOpen(d, {
    start: "a",
    nodes: {
      a: { say: ["What? I'm busy being robbed."], opts: [["She told the whole bar you'd pay twice for a dead one", "b"], ["Nothing. Go on", null]] },
      b: { say: ["She said WHAT?"], run: () => {
        laneDone("decoy");
        LANE.empty = true;
        withJudge(0, "That was not kind. It was quick.", 6);
        worldAfter(1.6, () => laneSay("issa", "Put that hand down, Dov!", 2.4));
        worldAfter(3, () => laneSay("lane1", "Oi! You two!", 2));
        actorRun("lane1", [["wait", 2.6], ["look", () => d.head_], ["walk", [[24, -1.2], [19.9, 0.7]], 1.25, Math.PI - 0.3], ["wait", 40], ["look", null], ["walk", [[24, -1.2], [28.6, -2.35]], 0.9, Math.PI]], false, () => sceneStart("lanes")); // prettier-ignore
        actorRun("lane2", [["wait", 3.4], ["look", () => i.head_], ["walk", [[24, -2.4], [19.6, -0.4], [17.8, 0.1]], 1.2, Math.PI / 2], ["wait", 40], ["look", null], ["walk", [[19.6, -0.4], [24, -3], [28.6, -4.2]], 0.9, Math.PI]]); // prettier-ignore
      } },
    },
  }); // prettier-ignore
}
// carry a can of water in for Tess: nobody stops water
ITEM_SHAPES.jug = m => {
  m.box(-0.11, -0.3, -0.08, 0.11, -0.04, 0.08, [0.2, 0.46, 0.62], { kind: "rubber" });
  m.box(-0.115, -0.2, -0.085, 0.115, -0.15, 0.085, [0.62, 0.66, 0.68]);
  m.box(-0.07, -0.04, -0.014, -0.045, 0.02, 0.014, [0.3, 0.3, 0.36]);
  m.box(0.045, -0.04, -0.014, 0.07, 0.02, 0.014, [0.3, 0.3, 0.36]);
  m.box(-0.07, 0.01, -0.014, 0.07, 0.035, 0.014, [0.3, 0.3, 0.36]);
};
function laneWater() {
  const t = choiceWho("tess");
  personLook(t, "you");
  talkOpen(t, {
    start: "a",
    nodes: {
      a: { say: ["Two cells a can. Or carry one in to the quay for me, and we're friends."], opts: [["I'll carry one in", "b", () => {
        LANE.jug = true;
        LANE.can = SCENES.items.jug;
        const at = LANE.can.F.p;
        worldAfter(0.3, () => useTouch({ at: vec.add(at, [0, 0.03, 0]), n: [0, 1, 0], form: "take", hold: 0.2, s: 1 }, () => (handsGrab(1, LANE.can.m, true), sfx("cell", null, 0.5), worldAfter(0.3, () => handTouch(1, { at: () => vec.add(USE_CAM.eye, [Math.cos(BODY.yaw) * 0.36 - Math.sin(BODY.yaw) * 0.22, -0.5, Math.sin(BODY.yaw) * 0.36 + Math.cos(BODY.yaw) * 0.22]), n: [0, 1, 0], form: "take" }, 0.5)))));
      }], ["Not now", null]] },
      b: { say: ["Set it down by the door inside. Mind your back."] },
    },
  }, () => personLook(t, null)); // prettier-ignore
}
function laneSetDown() {
  if (!LANE.can) return;
  LANE.jug = false;
  HANDS.hold = null;
  handFree(1);
  LANE.can.m.mat = new Float32Array(16);
  itemSet(LANE.can, [31.55, 0.3, -4.35], 0);
  sfx("locker", LANE.can.F.p, 0.4);
  LANE.can = null;
}
// does a guard notice you: before their eyes, or close behind them and not creeping
const laneSees = p => {
  const x = BODY.x - p.pos[0], z = BODY.z - p.pos[2], l = len2(x, z) || 1; // prettier-ignore
  return l < 3.7 && ((x * Math.cos(p.yaw) + z * Math.sin(p.yaw)) / l > 0.3 || (l < 2 && BODY.low < 0.5));
};
function laneTick(dt) {
  if (PLACE.id !== "well") return void (LANE.chase = null);
  if (LANE.chase) laneChase(dt);
  if (LANE.jug && BODY.x > 30.9) (laneSetDown(), laneNow() && laneDone("water"), withJudge(1, "...Water. I should have thought of water.", 2.5));
  if (!laneNow() || BODY.y > 1 || BODY.z > -0.4 || BODY.z < -6) return;
  const g = choiceWho("lane1");
  if (!g || BODY.x < 25.6) return;
  LANE.pass = Math.max(0, LANE.pass - dt);
  if (LANE.jug) {
    if (!LANE.waved && BODY.x > 26) ((LANE.waved = true), laneTurn("you"), laneSay("lane1", "Water. Go on, go on.", 2), worldAfter(3, () => laneTurn(null)));
    return;
  }
  if (BODY.x > 30.6) {
    // past them: seen, then you ran; or they never knew
    if (TALK.on && TALK.person && /^lane/.test(TALK.person.id)) ((TALK.done = null), talkShut(), laneTurn(null), laneRun());
    else if (LANE.asked === "seen") laneRun();
    else (laneDone("sneak"), withJudge(1, "I have voted on laws against people like you.", 2.5));
    return;
  }
  if (TALK.on || LANE.pass > 0 || BODY.z < -4.75 || !(laneSees(g) || laneSees(choiceWho("lane2")))) return;
  laneStop(!!LANE.asked);
  LANE.asked = "seen";
}

// ===== 4. he asks you one thing, on the quay =====
const TRUTH = { on: false };
function truthAsk() {
  const m = choiceWho("man"),
    named = fact("walk.named"),
    what = fact("bar.opened") ? "open" : named && !["nobody", "man"].includes(named) ? "name" : "hob",
    told = n => () => (factSet("with.truth", "told"), factAdd("with.view", n)),
    lied = () => (factSet("with.truth", "lied"), factAdd("with.view", fact("with.saw") ? -2 : 0)),
    kept = () => factSet("with.truth", "kept"),
    Q = {
      open: ["It's stopped ticking. Did you look inside?", "Yes. It looked back", "No. It just stopped"],
      name: ["Those guards wrote something down. Whose name?", { hob: "Hob's. My landlord", kesh: "Kesh's, from the card table", false: "One I made up" }[named], "Nobody's"],
      hob: ["Did you know who I was, when you sat down?", "No. I needed the cells", "Of course I did"],
    }[what];
  TRUTH.on = true;
  personLook(m, "you");
  talkOpen(
    m,
    {
      start: "a",
      nodes: {
        a: { say: ["One thing, before I get on a ship with you.", named === "man" ? "You gave them my face. Why?" : Q[0]], opts: named === "man" ? [["I was scared. I'm sorry", "sorry", told(3)], ["You heard wrong", "lie", lied], ["Get on the ship", "keep", kept]] : [[Q[1], "true", told(2)], [Q[2], "lie", lied], ["That's mine to know", "keep", kept]] },
        true: { say: [what === "open" ? "It did that to me once. I haven't slept since. ...Thank you." : "...Thank you. I hear that about once a year."] },
        sorry: { say: ["So was I. Every day of it. ...All right."] },
        lie: { say: [fact("with.saw") || named === "man" ? "I was standing next to you." : "Hm. Good."] },
        keep: { say: ["Then we both have something."] },
      },
      away: kept,
    },
    () => (personLook(m, null), fact("with.truth") || kept()),
  ); // prettier-ignore
}
// who comes for you after the first fight (39-adrift asks these two)
function afterSet() {
  const F = [
    [fact("with.truth") === "told" && manView() >= 0, "friend", "with.truth"],
    [fact("walk.wanted") || fact("walk.named") === "man", "guards", "walk.named"],
    [fact("row.hobFeels") === "warm" && fact("walk.named") !== "hob", "hob", "row.hob"],
    [fact("bar.opened"), "raiders", "bar.opened"],
    [true, "nobody", "with.truth"],
  ].find(f => f[0]);
  factSet("after.meets", F[1]);
  factSet("after.why", F[2]);
}
// what the guard at the docks' bar says: [he asks, you are answered for, he lets you by]
const docksWords = () =>
  fact("walk.check") === "run" ? ["You. They called down about you.", "Berth 4. We're late.", "Then be gone before I hear them twice."]
  : fact("walk.named") === "man" ? ["Berth 4. They said. Hood and all.", "...Yes.", "Safe trip, sir. Everybody knows you're here."]
  : fact("walk.check") === "water" ? ["Water?", "Berth 4.", "About time. Mind the edge."]
  : isFrom("hauler") ? ["Wait. You're on the crew list. Which berth?", "Four.", "Go. Slowly. I'm looking at your hands."]
  : isFrom("guard") ? ["I know you. You put the coat down. Which berth?", "Four.", "Go on, then. I didn't see you. That's twice now."]
  : ["Which berth?", "Four.", "Mind the edge."]; // prettier-ignore

// ===== 5. what is different when you come (back) into a place =====
const laterOn = () => !!fact("bar.way"); // (some hours have gone by)
const wordsOf = (id, lines) => { const p = choiceWho(id); if (p && p.lines) p.lines.splice(0, 9, ...lines); }; // prettier-ignore
const loopSay = (id, text, look = "you") => sceneStart(id) !== undefined && actorRun(id, [["look", look], ["wait", 2.5], ["say", text, 2.6], ["wait", 9], ["look", null], ["wait", 5]], true);

// ---- Berth Row ----
change("berth-row", () => laterOn() && fact("walk.named") === "hob", () => {
  choiceGone("hob", ["tally", "stylus", "cells"]);
  wordsOf("maret", ["They took Hob. Two coats, no noise.", "Somebody gave them his name."]);
  wordsOf("ketch", ["No Hob, no rent. No Hob, no heat either."]);
}); // prettier-ignore
change("berth-row", () => laterOn() && fact("row.putOut") === "ilse", () => {
  choiceGone("ilse", ["boot", "needle", "thread"]);
  choiceShut(PLACE.doors && PLACE.doors.N4);
  wordsOf("sill", ["He put Ilse out. For your rent, they say.", "Forty years she mended here."]);
}); // prettier-ignore
change("berth-row", () => !laterOn() && fact("row.putOut") === "ilse", () => wordsOf("ilse", ["Hob says I'm out tomorrow. Do you know anything about that?", "...No. You just stand there."])); // prettier-ignore
change("berth-row", () => fact("row.ilsePaid"), () => wordsOf("ilse", ["Give me your boots some time. No cells. Not from you."])); // prettier-ignore
change("berth-row", () => laterOn() && fact("row.berth") === "locked", () => choiceShut(spot("doorCell"))); // prettier-ignore
change("berth-row", () => laterOn() && fact("row.berth") === "given", () => {
  const p = choiceWho("newone"),
    d = spot("doorCell");
  if (!p) return;
  p.hidden = false;
  if (d.at) (Object.assign(d, { want: 1, open: 1 }), d.tick(0));
  SCENES.items.newbag.show = true;
}); // prettier-ignore
change("berth-row", () => laterOn() && fact("walk.wanted"), () => {
  // a mark painted beside your door: they know where you live
  const m = new Mover("mark:door", roomAt(12, 1.4, 3) || PLACE.rooms[0], [12.06, 1.62, 3.33]),
    c = [0.85, 0.2, 0.12];
  const o = { solid: false, glow: 0.05 };
  m.box(-0.2, -0.2, -0.006, 0.2, -0.155, 0.004, c, o);
  m.box(-0.2, 0.155, -0.006, 0.2, 0.2, 0.004, c, o);
  for (const t of [-0.78, 0.78]) m.box(-0.22, -0.024, -0.008, 0.22, 0.024, 0.004, c, { ...o, turn: [0, 0, t], pivot: [0, 0, 0] });
  m.box(0.1, -0.42, -0.005, 0.125, -0.2, 0.003, c, o);
  PLACE.movers.push(m);
}); // prettier-ignore
change("berth-row", () => true, () => {
  const hob = choiceWho("hob");
  PLACE.uses.unshift(
    { at: () => (hob && !hob.hidden ? hob.neck.p : [0, -50, 0]), near: 1.8, say: () => (QUEST.on && laterOn() && !hob.hidden && !TALK.on ? "Talk to Hob" : ""), go: hobAgain },
    { at: () => (choiceWho("newone") || hob).neck.p, near: 2, say: () => (choiceWho("newone") && !choiceWho("newone").hidden && !TALK.on ? "Talk" : ""), go: newoneTalk },
  );
}); // prettier-ignore
function newoneTalk() {
  const p = choiceWho("newone");
  personLook(p, "you");
  talkOpen(p, {
    start: "a",
    nodes: {
      a: { say: ["Hob said thirty-one was free. ...It isn't, is it?"], opts: [["Stay tonight. I've a ship", "b", () => (factSet("row.berthLent", true), mindDid("helped", "newone"))], ["It's mine. Find another", "c", () => (factSet("row.berth", "yours"), worldAfter(4, () => p.hidden || actorRun("newone", [["stand"], ["look", null], ["walk", [[14.2, 6.2], [13.2, 4.9], [13.2, 2.4], [7, 1.7]], 0.9, null], ["call", () => choiceGone("newone")]])), (SCENES.items.newbag.show = false))]] },
      b: { say: ["I folded your blanket. I hope that's all right."] },
      c: { say: ["Right. Yes. Sorry. I'll just... yes."] },
    },
  }, () => personLook(p, null)); // prettier-ignore
}
// ---- the Well ----
change("well", () => laterOn() && fact("row.putOut") === "ilse", () => {
  const p = choiceWho("ilseout");
  if (!p) return;
  p.hidden = false;
  SCENES.items.outbag.show = true;
  PLACE.uses.unshift({ at: () => p.neck.p, near: 2.1, say: () => (p.hidden || TALK.on ? "" : "Talk to Ilse"), go: ilseTalk });
}); // prettier-ignore
function ilseTalk() {
  const p = choiceWho("ilseout");
  personLook(p, "you");
  talkOpen(p, {
    start: fact("row.ilseHelped") ? "again" : "a",
    nodes: {
      a: { say: ["Forty years on that row. Out before the kettle boiled."], opts: [
        ["That was my rent he took it for. I'm sorry", "sorry", () => (factSet("row.ilseKnows", true), withJudge(1))],
        ["Here. Three cells", "cells", () => (choicePay(3), factSet("row.ilseHelped", true), mindDid("helped", "ilse"), withJudge(1, "That was well done.", 4)), { need: () => QUEST.cells >= 3 }],
        ["Bad luck", "luck", () => withJudge(-1)],
      ] },
      sorry: { say: ["I know whose it was, child. The walls are thin.", "Sit up straight when you say it to him."] },
      cells: { say: ["That's four nights with a door. Go, before I say thank you."] },
      luck: { say: ["Luck. Yes. That's what he called it."] },
      again: { say: ["Go on. I've a bed. I'm only resting my feet."] },
    },
  }, () => personLook(p, null)); // prettier-ignore
}
// who wore the coat sees where the two of them will go when they are drawn away, and back (36-who)
change("well", () => canDo("rounds"), () => {
  const far = (p, x) => !p || !p.path || len2(p.path[p.path.length - 1][0] - x, 0) > 0.5,
    ways = { lane1: [[28.6, -2.35], [24, -1.2], [19.9, 0.7]], lane2: [[28.6, -4.2], [24, -2.4], [19.6, -0.4], [17.8, 0.1]] };
  whoRounds(Object.entries(ways).flatMap(([id, way]) => [way, [...way].reverse()].map(route => ({ p: choiceWho(id), route, once: true, off: () => far(choiceWho(id), route[route.length - 1][0]) }))));
  if (laneNow()) worldAfter(6, () => hudTell("The two at the docks' door watch the water stall every few breaths. They always did.", 5));
}); // prettier-ignore
change("well", () => fact("walk.wanted"), () => { LANE.wanted = true; wordsOf("gorm", ["Your face is on a list. In you go, before I read it."]); wordsOf("hale", ["They asked me about you. I said you were taller."]); }); // prettier-ignore
change("well", () => fact("walk.named") === "kesh", () => wordsOf("gorm", ["Quiet in there without Kesh. Too quiet to pay me."])); // prettier-ignore
change("well", () => fact("bar.way") === "threat", () => wordsOf("gorm", ["You're the one who scared the hooded man. Behave."])); // prettier-ignore
change("well", () => true, () => {
  Object.assign(LANE, { away: false, asked: false, pass: 0, jug: false, can: null, waved: false, tip: 0, how: null, empty: false });
  const at = id => () => (choiceWho(id) ? choiceWho(id).neck.p : [0, -50, 0]);
  PLACE.uses.unshift(
    { at: at("lane1"), near: 2.4, say: () => (TALK.on ? "" : laneNow() ? "Speak to the guard" : "Talk"), go: () => (laneNow() ? (laneStop(!!LANE.asked), (LANE.asked = "seen")) : laneSay("lane1", laneLine())) },
    { at: at("dov"), near: 2.1, say: () => (laneNow() && !TALK.on ? "Say something to Dov" : ""), go: laneDecoy },
    { at: at("tess"), near: 2.4, say: () => (laneNow() && !LANE.jug && !TALK.on ? "Ask about the water" : ""), go: laneWater },
  );
}); // prettier-ignore
const laneLine = () =>
  fact("walk.wanted") ? "That's the face. ...I'm off in an hour. Walk on."
  : fact("walk.check") === "bribe" ? "Evening. I see nobody. Same price next time."
  : ["man", "hob", "kesh"].includes(fact("walk.named")) ? "Our helpful friend. Any more names?"
  : fact("walk.check") === "badge" ? "You were never here. Twice now."
  : "Docks are watched today. Have your coat open."; // prettier-ignore
// ---- the bar ----
change("bar", () => fact("walk.named") === "kesh", () => {
  choiceGone("kesh");
  wordsOf("imre", ["They came for Kesh. Two coats. Somebody said his name.", "Nobody deals now. Nobody knows how."]);
  wordsOf("vash", ["You sit very easy, runner."]);
}); // prettier-ignore
change("bar", () => WITH.on !== true && fact("bar.way") === "threat" && QUEST.step === "free", () => { choiceGone("b1", ["cellA"]); choiceGone("b2"); }); // prettier-ignore
// ---- the docks ----
change("docks", () => true, () => (TRUTH.on = false)); // prettier-ignore

// people and things these rows need: they are there from the start, unseen until it is so
function lifeMore(place, more) {
  const old = LIFE[place];
  addLife(place, S => {
    const L = old(S),
      M = more(L);
    L.people.push(...(M.people || []));
    (L.items ||= []).push(...(M.items || []));
    Object.assign(L.scenes, M.scenes || {});
    return L;
  });
}
lifeMore("berth-row", () => ({
  people: [{ id: "newone", ...FOLK.newone, hidden: true, x: 15.2, z: 7, yaw: Math.PI, seat: { x: 15.3, z: 7.0, h: 0.48, yaw: Math.PI }, arms: ["lap", "lap"], stance: { stoop: 0.14 } }],
  items: [{ name: "newbag", kind: "bag", at: [14.9, 0.34, 7.75], yaw: 0.4, hidden: true }],
})); // prettier-ignore
lifeMore("well", () => ({
  people: [
    { id: "ilseout", ...FOLK.ilse, lines: null, hidden: true, x: 25.4, z: 4.6, yaw: Math.PI / 2, seat: { x: 29.1, z: 4.25, h: 0.06, yaw: Math.PI / 2 }, arms: ["lap", "lap"], drop: 0.3 },
    { id: "lane1", ...FOLK.lane1, x: 28.6, z: -2.35, yaw: Math.PI, stance: { width: 0.16, toe: 0.2 } },
    { id: "lane2", ...FOLK.lane2, x: 28.6, z: -4.2, yaw: Math.PI, stance: { on: -1, shift: 0.04, free: [0.03, 0.05] } },
  ],
  items: [{ name: "outbag", kind: "bag", at: [29.62, 0.34, 4.3], yaw: 0.2, hidden: true }, { name: "jug", kind: "jug", at: [28.06, 1.287, -5.64], yaw: 0 }],
  scenes: {
    // they watch the plaza; then both look at the water stall for a while, and there is your moment
    lanes: {
      auto: true,
      loop: true,
      acts: {
        lane1: [["call", () => (LANE.away = false)], ["face", Math.PI], ["look", null], ["all", ["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]], ["wait", 5], ["call", p => LANE.wanted && !laneNow() && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < 6 && (personLook(p, "you"), say(p, "That's the face.", 2))], ["wait", 2], ["signal", "turn"], ["face", -Math.PI / 2 - 0.2], ["look", [28.4, 1.2, -6]], ["call", () => (LANE.away = true)], ["wait", 7.5]],
        lane2: [["until", "turn"], ["look", [28.4, 1.2, -6]], ["face", -Math.PI / 2 + 0.2], ["wait", 6.8], ["face", Math.PI], ["look", null]],
      },
    },
  },
})); // prettier-ignore
lifeMore("bar", () => { const t = PLACE.story.man.table; return { items: [{ name: "peek", kind: "peek", at: [t[0] - 0.16, 0.74 + 0.172, t[2]], hidden: true }] }; }); // prettier-ignore

// carry out what is true for this place (once, as soon as its people are there)
function changesRun() {
  CHANGES.place = PLACE;
  if (!QUEST.on) return;
  for (const c of CHANGES.list) if (c.place === PLACE.id && c.when()) callSafe("change " + c.place, c.now);
}
// walking off is an answer too: more than 3.4 m from who you talk with, and the talk is over
function talkAway() {
  const p = TALK.on && !BODY.pose && TALK.person;
  if (!p || !p.feet || typeof TALK.on.start !== "string" || (CARDS.on && !TALK.on.away)) return;
  if (TALK.on.from !== TALK.on.start) Object.assign(TALK.on, { from: TALK.on.start, fx: BODY.x, fz: BODY.z }); // (they may walk about; it is you who leaves)
  if (len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < 3.4 || len2(TALK.on.fx - BODY.x, TALK.on.fz - BODY.z) < 1) return;
  if (TALK.on.away) TALK.on.away();
  talkShut();
}
function choicesTick(dt) {
  if (SCENES.place === PLACE && CHANGES.place !== PLACE) changesRun();
  if (!QUEST.on) return;
  talkAway();
  laneTick(dt);
  peekTick(dt);
  if (!!peekMay() !== !!PEEK.use) {
    if (PEEK.use) (PLACE.uses.splice(PLACE.uses.indexOf(PEEK.use) >>> 0, 1), (PEEK.use = null));
    else PLACE.uses.unshift((PEEK.use = { at: () => peekAt((PEEK.see ||= [0, 0, 0])), near: 2, say: () => "Look inside the package", go: peekGo }));
  }
  if (PLACE.id === "docks" && QUEST.step === "docks") {
    if (!TRUTH.on && !fact("with.truth") && WITH.on && DOCKS.step === "walk" && !TALK.on && BODY.x > -24 && BODY.x < -8 && MATE.p && len2(MATE.p.pos[0] - BODY.x, MATE.p.pos[2] - BODY.z) < 3) truthAsk();
  } else if (TRUTH.on && TALK.on && TALK.person.id === "man") (talkShut(), (TRUTH.on = false));
}
{
  const step = sceneTick;
  sceneTick = dt => (step(dt), choicesTick(dt));
}

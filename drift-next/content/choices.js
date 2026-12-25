// ===== choices: the story's talks with their real answers, the check at the docks' door, and what is different afterwards. Facts: 27-ledger =====
// CHANGES: when a place opens, every row that is true is carried out there: change("place", () => is it so, () => what is different now).
// The keys of all facts written here stand in NOTES-3.md ("Choices").
const CHANGES = { list: [], place: null };
const change = (place, when, now) => CHANGES.list.push({ place, when, now });
const choiceWho = id => PEOPLE.find(p => p.id === id);
const choiceOpt = (tag, words, next, run) => [words, next, run, { need: () => isFrom(tag), tag: BACKGROUNDS[tag].name }];
// a question you can put once in a talk: gone from the list when you have asked it (`PUT_ONCE` is emptied when a talk of the story begins)
const PUT_ONCE = new Set();
const askOnce = (key, words, next, run, more = {}) => [words, next, () => (PUT_ONCE.add(key), run && run()), { ...more, need: () => !PUT_ONCE.has(key) && (!more.need || more.need()) }];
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
// your share of what the man in the hood pays him: he gives it when he likes you or is afraid of you; half only out of fear
function hobShare(n) {
  const f = fact("row.hobFeels"),
    yes = f === "afraid" || (n <= 10 && f === "warm");
  factSet("story.share", yes ? n : 0);
  mindFeel("hob", yes ? { trust: -4 } : { anger: 10 });
}
// what you can ask before you go: each once
const HOB_ASKS = way => [
  askOnce("miss", "Nobody would miss?", "miss", () => way && (HOB_DOOR.way = way)),
  askOnce("gets", "And what do you get out of it?", "gets", () => way && (HOB_DOOR.way = way)),
  askOnce("today", "Why today?", "today", () => way && (HOB_DOOR.way = way)),
  ["I'll go and see him", "where", null, { need: () => (way || HOB_DOOR.way) !== "jobcold" }],
  ["I'll go", "wherecold", null, { need: () => (way || HOB_DOOR.way) === "jobcold" }],
  ["I'm not your runner", "own", () => factSet("row.job", "refused")],
];
// you don't believe him
const HOB_PRESS = [
  ["You climbed nine decks for one month's rent?", "slip"],
  ["You've oiled your hair, Hob. How much?", "slip"],
  choiceOpt("guard", "I took statements for six years. Try again", "slip"),
  choiceOpt("thief", "Your right pocket hangs lower than your left. That's not rent", "slip"),
  ["Fine. Your rent", "whatever"],
];
const HOB_DOOR = {
  start: "hello",
  part: id => {
    const n = HOB_DOOR.nodes[id];
    if (n && n.act) actorRun("hob", HOB_ACTS[n.act]);
    else if (typeof scenePart === "function") scenePart("hobdoor", (n && n.scene) || id);
  },
  nodes: {
    hello: {
      run: () => (PUT_ONCE.clear(), (HOB_DOOR.way = "")),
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
    // he says the first reason; the second only slips out when you press him
    job: {
      say: ["Now listen. There's a way to clear the slate, and it's today.", "Man in a hood, corner of the Dry Cell. He wants a runner nobody would miss."],
      opts: HOB_ASKS("job"),
    },
    jobcold: { scene: "job", say: ["You want to be rid of me? Then earn.", "Man in a hood, corner of the Dry Cell. He wants a runner nobody would miss. I thought of you at once."], opts: HOB_ASKS("jobcold") }, // prettier-ignore
    miss: { act: "away", say: ["No crew. No house. Nobody who comes asking if you don't come home.", "He said those words. I said, I've got one of those in thirty-one."], opts: HOB_ASKS() }, // prettier-ignore
    today: { say: ["He's sat there since the lamps came on. Won't take the hood off. Won't sleep.", "A man like that doesn't sit for two days. Somebody comes for him, or he goes."], opts: HOB_ASKS() }, // prettier-ignore
    gets: { act: "soft", say: ["Me? My rent. What else would I get."], opts: HOB_PRESS },
    slip: {
      act: "back",
      run: () => factSet("story.hobPaid", true),
      say: ["...All right. All right! He paid me. To find somebody.", "Half in my hand, half when you're gone. It's a lot. It's more than this whole row pays in a month."],
      opts: [
        ["Then ten of it is mine", "share", () => hobShare(10)],
        ["Half. Or you carry his package yourself", "half", () => hobShare(20)],
        ["You sold me", "sold"],
        ["Keep it. Just say it next time", "kept", () => (factSet("story.share", 0), mindFeel("hob", { trust: 20 }))],
      ],
    },
    share: { act: "hard", say: [() => (fact("story.share") ? "Ten. ...Ten! When you're back. If you're back." : "Yours? You owe me and you want change? No.")], opts: HOB_ASKS() }, // prettier-ignore
    half: { act: "back", say: [() => (fact("story.share") ? "Half?! ...Keep your voice down. Half. When you're back. I'll want to see you walk in here." : "Half. Hah! Then I go and knock on somebody else. Thirty berths, kid. You get nothing.")], opts: HOB_ASKS() }, // prettier-ignore
    sold: { act: "away", say: ["I found you work. It's the same thing with a nicer coat on.", "...I asked him if you'd come back from it. He said he hoped so."], opts: HOB_ASKS() }, // prettier-ignore
    whatever: { act: "soft", say: ["My rent. Yes. ...You don't ask much, do you? He'll like that."], opts: HOB_ASKS() },
    kept: { act: "soft", say: ["...You're a strange one to rent to."], opts: HOB_ASKS() },
    where: { run: () => factSet("row.job", "taken"), say: ["He'll ask if I sent you. Say what you like, but don't waste his time.", "Bottom of the Well, the big door. Lift's at the end of the row."], next: "warn" }, // prettier-ignore
    warn: { act: "soft", say: ["And watch the docks' door. Two lane guards. They like cells more than questions."], next: "bye" },
    wherecold: { run: () => factSet("row.job", "taken"), scene: "where", say: ["Bottom of the Well, the big door. Lift's that way."], next: "gone" },
    own: { act: "hard", say: ["Your own way. The last one in this berth said that.", "She was a runner too. He'll be sitting there anyway, when you're hungry."], next: "gone" },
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
          [`My share, Hob. ${fact("story.share")} cells`, "share", () => (jobCells(fact("story.share")), factSet("story.share", 0)), { need: () => fact("story.share") > 0 && laterOn() }],
          ["You had that ship ready for us. You", "ship", null, { need: () => fact("story.hobShip") }],
          ["My door. Open it", "door", null, { need: () => out }],
          ["Give Ilse her berth back. I'll pay hers. Four cells", "ilse", () => (choicePay(4), factSet("row.putOut", ""), factSet("row.ilsePaid", true), mindDid("helped", "ilse")), { need: () => fact("row.putOut") === "ilse" && QUEST.cells >= 4 }],
          ["Mind how you go, Hob", null],
        ],
      },
      share: { say: ["You came back. ...I had it counted out. I'd have kept it, you know. Another week."] },
      ship: { say: ["Ship? What ship. ...She was cheap. And you'd have walked round that dock all night.", "Half of what he gave me went into her tanks. Don't tell the row."] },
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
// what he is to you now, by what he thinks of you. Asked once he has said that he comes along
function manFeels() {
  factSet("bar.man", manView() >= 2 ? "trusts" : manView() <= -2 ? "afraid" : "wary");
  factSet("bar.way", "his"); // (the package stays with him: others only ask if the story is past this table)
}
const MAN_ACTS = {
  door: [["look", [2.1, 1.5, 9]], ["wait", 1.1], ["look", "you"]],
  near: [["look", "you"], ["set", "leanWant", 0.26], ["wait", 2.2], ["set", "leanWant", 0.16]],
  back: [["look", "you"], ["set", "leanWant", 0.02], ["wait", 2.4], ["set", "leanWant", 0.16]],
  box: [["look", () => SCENES.items.parcel.F.p], ["wait", 1.4], ["look", "you"]],
  nod: [["look", "you"], ["nod"], ["wait", 1]],
}; // prettier-ignore
// he turns to you while you talk, and back to the door after
const manTurn = on => { const m = choiceWho("man"); m.twistWant = on ? 0.45 : 0; m.leanWant = on ? 0.16 : 0.34; }; // prettier-ignore
const manPart = tree => ({ ...tree, part: id => { const n = tree.nodes[id]; if (n.act) (actorRun("man", MAN_ACTS[n.act]), (choiceWho("man").shut = false)); } }); // prettier-ignore
const manThinks = (n, key, v) => () => (n && factAdd("with.view", n), key && factSet(key, v));
// his talk at the table: did Hob send you, two questions of his, and then: are you armed? `done(gun)`: true when you lay one down now
function manTest(done) {
  const m = choiceWho("man"),
    a = (id, n) => manThinks(n, "story.answer", id),
    K = MINDS.keep,
    up = ["Get up and leave", null, () => (K.left = true)], // (you can always go; he is still there when you come back)
    asks = [
      askOnce("why", "Why? Who's coming?", "why"),
      askOnce("whereto", "Where would I get one?", "whereto"),
      askOnce("cells", "With what cells?", "cells"),
      askOnce("armed", "And you? Are you armed?", "armedyou"),
      ["I'll find one", "go"],
      ["Then get somebody else", "else", manThinks(-1)],
    ],
    tree = {
      start: fact("story.gunWanted") ? "send" : K.left ? "again" : "hello",
      nodes: {
        hello: {
          act: "door",
          say: ["Sit, if you're sitting. Don't look at the door. I do that.", "Did Hob send you?"],
          opts: [
            ["He did. He said you need a runner", "hob", a("hob", 1), { need: () => fact("row.job") !== "refused" }],
            ["He did. I owe him rent", "rent", a("rent", 1), { need: () => fact("row.job") !== "refused" }],
            ["He did. And you paid him well for it", "paidhob", a("paid", 1), { need: () => !!fact("story.hobPaid") }],
            ["Nobody sends me", "nobody", a("nobody", fact("row.job") === "refused" ? 1 : 0)],
            ["Who's asking?", "asking", a("who", 0)],
            ["Hob who?", "hobwho", a("cheek", -1)],
            choiceOpt("guard", "Back to the wall, eyes on the door. Who are you running from?", "xguard", a("guard", 1)),
            choiceOpt("fallen", "You hold a cup like somebody else washes it. Upper rings", "xfallen", a("fallen", 0)),
            choiceOpt("thief", "Your cells are on the left, inside. You touch them when you're afraid", "xthief", a("thief", 0)),
            choiceOpt("choir", "You're counting under your breath. That's the long singing", "xchoir", a("choir", 1)),
            choiceOpt("hauler", "You set that box down like it's asleep", "xhauler", a("hauler", 1)),
            choiceOpt("tinker", "It ticks off the beat. That's no clock", "xtinker", a("tinker", 1)),
            up,
          ],
        },
        again: { act: "door", say: ["You came back. I counted on it. I had nobody else to count on.", "So. Did Hob send you, or not?"], opts: [["He did", "hob", a("hob", 0)], ["I'm here. Does it matter?", "nobody", a("nobody", 0)], up] },
        hob: { act: "nod", say: ["He said somebody would come. He wouldn't say who. I liked that."], next: "one" },
        rent: { act: "nod", say: ["Rent. ...Good. People who owe are on time."], next: "one" },
        paidhob: { act: "back", say: ["He told you that? No. You asked him. Most people don't ask."], next: "one" },
        nobody: { say: ["Then you're the first in here who says so out loud."], next: "one" },
        asking: { act: "back", say: ["Somebody who's been sitting here since the lamps came on, with one cup."], next: "one" },
        hobwho: { say: ["Big coat. Small pencil. Smells of soup.", "You're not a good liar. That's all right. I've known good ones."], next: "one" },
        xguard: { act: "back", say: ["...You stand like them. But you came in alone. They never do."], next: "one" },
        xfallen: { act: "back", say: ["Lower your voice. ...You had a house too, then. How long did it take before nobody knew your name?"], next: "one" },
        xthief: { act: "back", say: ["And you tell me, instead of taking them. Why?", "...No. Don't answer. I'll take it as a kindness."], next: "one" },
        xchoir: { act: "box", say: ["I don't sing. It's the only thing I know that's longer than a night."], next: "one" },
        xhauler: { act: "box", say: ["You've carried things. ...Then you know they can be asleep."], next: "one" },
        xtinker: { act: "box", say: ["Don't say that word in here. Not that loud.", "...You can hear it from there?"], next: "one" },
        one: {
          act: "door",
          say: ["I'll ask you two things. There's no right answer. There are wrong ones.", "That door opens now, and somebody asks for me. What do you do?"],
          opts: [
            ["I've never seen you", "q1a", manThinks(1, "story.test1", "quiet")],
            ["I get you out past the bar. There's a back door", "q1b", manThinks(1, "story.test1", "out")],
            ["I hit the first one", "q1c", manThinks(0, "story.test1", "hit")],
            ["Depends what they pay", "q1d", manThinks(-1, "story.test1", "pay")],
            choiceOpt("guard", "I ask for their post number. They hate that", "q1e", manThinks(1, "story.test1", "guard")),
            up,
          ],
        },
        q1a: { act: "nod", say: ["Good. I've never seen you either."], next: "two" },
        q1b: { act: "near", say: ["Locked. She has the key on her belt. ...But you looked."], next: "two" },
        q1c: { say: ["And the second one?"], next: "two" },
        q1d: { act: "back", say: ["At least I'd know the price."], next: "two" },
        q1e: { act: "nod", say: ["Hah. ...Sorry. It's been some days since I did that."], next: "two" },
        two: {
          act: "box",
          say: ["The other thing. This falls. It's open, and you're alone with it."],
          opts: [
            ["I shut it. It isn't mine", "q2a", manThinks(1, "story.test2", "shut")],
            ["I look. I'd want to know", "q2b", manThinks(0, "story.test2", "look")],
            ["I see what it would fetch", "q2c", manThinks(-2, "story.test2", "sell")],
            ["Ask Brakka what I'd do. She knows me", "q2d", manThinks(2, "story.test2", "brakka"), { need: () => !!fact("bar.word") }],
            ["I have your marker from Kesh. I didn't sell that either", "q2e", manThinks(2, "story.test2", "marker"), { need: () => !!fact("bar.marker") }],
            ["You haven't slept for days. Let's start there", "q2f", manThinks(1, "story.test2", "sleep")],
            up,
          ],
        },
        q2a: { act: "nod", say: ["I didn't. I wish I had."], next: "armed" },
        q2b: { act: "near", say: ["Yes. So did I. That's how I came to be sitting here."], next: "armed" },
        q2c: { act: "back", say: ["Nothing. It would fetch nothing, and then it would fetch you."], next: "armed" },
        q2d: { act: "nod", say: ["She threw me out twice. She doesn't lie, then."], next: "armed" },
        q2e: { act: "back", say: ["He gave you that. For one bad hand. ...Tear it up. Please. Good."], run: () => factSet("bar.marker", undefined), next: "armed" },
        q2f: { act: "back", say: ["Three watches. You can see that?"], next: "armed" },
        armed: {
          act: "near",
          say: ["Last thing. Are you armed?"],
          opts: [
            ["Yes. Here", "yes", () => (BARS.lay = true), { need: () => !!storyGun() }],
            ["Yes, but not where people can see it", "wait", null, { need: () => !!storyGun() }],
            ["No", "send"],
            ["I'm quicker without", "quick"],
            ["Of course I am", "lie", manThinks(-1), { need: () => !storyGun() }],
            up,
          ],
        },
        yes: { act: "door", say: ["On the table. Slowly. As if it's a cup."] },
        wait: { act: "nod", say: ["Good. Then you know this room. ...I still have to see it."], opts: [["Here, then", "yes", () => (BARS.lay = true)]] },
        lie: { act: "near", say: ["Then lay it here.", "...No. I didn't think so."], next: "send" },
        quick: { say: ["The last one said that. He was quick. He's still out there somewhere, going the same way as the rest of us."], next: "send" },
        send: {
          act: "near",
          run: () => factSet("story.gunWanted", true),
          say: ["I don't go into that lane with somebody unarmed. I did it once. There were two of us then.", "Come back with a gun."],
          opts: asks,
        },
        why: { act: "door", say: ["I don't know. If I knew, I'd know which way to look."], opts: asks },
        whereto: { say: ["If I knew that, I'd have one.", "People down here know things. They won't shout them."], opts: asks },
        cells: { say: ["I had cells. Hob has them now.", "I'm not proud of it. Beg, win, borrow. I won't ask."], opts: asks },
        armedyou: { act: "back", say: ["I signed a paper once, against carrying. A good paper. It got nine votes too many."], opts: asks },
        go: { act: "door", say: ["I'll be here. I'm good at that by now."] },
        else: { act: "back", say: ["There is nobody else. That's not praise."] },
      },
      away: () => (K.left = true),
    };
  PUT_ONCE.clear();
  BARS.lay = false;
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart(tree), () => (manTurn(false), sceneStart("manwait"), done(BARS.lay))); // prettier-ignore
}
// you sit down again, and you still have none
function manEmpty(done) {
  const m = choiceWho("man"),
    k = storyKnown().length,
    shell = typeof gearHas === "function" && gearHas("tackshell"),
    asks = [
      askOnce("nobody", "Nobody tells me anything", "nobody"),
      askOnce("thirty", "It costs thirty cells", "thirty", null, { need: () => !!fact("story.knows.price") }),
      askOnce("after", "Who is after you?", "after"),
      askOnce("drink", "You haven't touched that cup", "drink"),
      ["I'll be back", null],
    ];
  PUT_ONCE.clear();
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart({
    start: "a",
    nodes: {
      a: { act: "door", say: shell ? ["Put it away. Under the table.", "...It has no hammer. Even I can see that, and I only ever voted on them."] : [k > 2 ? "You know a lot by now. Your hands are still empty." : "You're back. Your hands are empty."], opts: asks },
      nobody: { say: ["Who pours hears everything. Who begs sees everything.", "And who sits near you often talks louder than they think."], opts: asks },
      thirty: { act: "back", say: ["Thirty. I spent that on supper once. ...I can't help you. I would."], opts: asks },
      after: { act: "door", say: ["People I've never met. That's the worst kind. They only know my name."], opts: asks },
      drink: { say: ["I paid for the chair. The cup came with it."], opts: asks },
    },
  }), () => (manTurn(false), sceneStart("manwait"), done())); // prettier-ignore
}
// how you came by it, as he sees it: { say: his words, opts: yours }
const GUN_CAME = {
  bought: { say: "You paid for this. All of it? ...Then you want something. Good.", view: 1 },
  haggled: { say: "He sold it to you. Tamo. For less than he said. I'd like you on my side of a table.", view: 1 },
  stolen: { say: "There's still his string on the guard. You didn't pay for this.", view: -1 },
  force: { say: "There's blood on the grip. It isn't old.", view: -2 },
  blackmail: { say: "He gave it to you? Tamo gives nothing. ...What do you know about him?", view: 0 },
  own: { say: "This is yours. The grip knows your hand.", view: 1 },
};
// what came of it, under the shop (js/72-pledge.js, content/grand/tamo.js): [when, what he sees or has heard, how he takes it]. The first that is true
const GUN_BELOW = [
  [() => fact("pledge.sethe") === "dead", "They carried a tall woman past that door just now. Under a coat that wasn't hers. ...Was that for this?", -2],
  [() => fact("pledge.sethe") === "caught" && fact("tamo.sethe") === "promised", "Two guards went by with a tall one between them. She was saying a number, over and over. She looked in here as if she was looking for somebody.", -2],
  [() => fact("pledge.sethe") === "caught", "Two guards went by with a tall one between them. She was saying a number, over and over.", -1],
  [() => fact("pledge.tamo") === "left", "There's dust on you. Somebody under that shop was calling for help, they said at the bar. A long time.", -2],
  [() => fact("pledge.tamo") === "helped", "The floor shook in here. The cups walked. They say somebody pulled the pawnbroker out by his arms. ...You've dust on both sleeves.", 2],
  [() => fact("pledge.sethe") === "friend", "There's a number on it, somebody has rubbed it clean. And there's a woman outside who said good evening to me. Because of you, she said.", 1],
  [() => fact("pledge.sethe") === "gone", "Somebody came through here with cells in her fist. She bought three suppers and ate one. She said a runner had been fair to her.", 1],
  [() => fact("pledge.sethe") === "beaten", "You've somebody's blood on your cuff. She's walking, they say. Good.", 0],
  [() => !!fact("pledge.fell"), "The floor shook in here. The cups walked. ...I counted to a hundred, and then you came in.", 0],
];
const gunBelow = () => GUN_BELOW.find(r => r[0]());
// the gun is on the table, and he has looked at it. Now he says it: he comes along, and the package stays with him
function manReveal(done) {
  const m = choiceWho("man"),
    how = fact("story.gunHow") || "own",
    came = GUN_CAME[how],
    look = () => {
      factSet("bar.opened", true);
      const it = SCENES.items.peek;
      if (!it) return;
      it.show = true;
      sfx("hum", null, 0.3);
      worldAfter(3.4, () => (it.show = false));
    },
    asks = [
      askOnce("hobsaid", "Hob said carry a package. Not a man", "hobsaid"),
      askOnce("why", "Why not just give it to me?", "why"),
      askOnce("whatis", "What's in it?", "whatis"),
      askOnce("who", "Who are you?", "who"),
      askOnce("alone", "I work alone", "alone", manThinks(-1)),
      ["All right. Then we walk", "where"],
      ["Give me a moment", null],
    ];
  PUT_ONCE.clear();
  if (!fact("story.coming")) factAdd("with.view", came.view + (gunBelow() ? gunBelow()[2] : 0));
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart({
    start: fact("story.coming") ? "again" : "gun",
    nodes: {
      again: { act: "door", say: ["Well? It's still ticking, and I'm still coming with you."], opts: asks },
      gun: {
        say: ["Old. Clean. Somebody loved it.", came.say, ...(gunBelow() ? [gunBelow()[1]] : [])],
        opts: [
          ["The hammer was somewhere else. It took a while", "hammer", null, { need: () => !!fact("tamo.up") }],
          ["Nobody was supposed to get hurt", "hurt", null, { need: () => !!gunBelow() && gunBelow()[2] < 0 }],
          ["It had a number on it. I want it read out one day", "numbered", manThinks(1), { need: () => !!fact("tamo.hers") && fact("pledge.sethe") !== "dead" }],
          ["I'd rather you heard it from me", "told", manThinks(-came.view, "story.gunTruth", "told"), { need: () => came.view <= 0 }],
          ["You said you wouldn't ask", "didsay"],
          ["Does it do?", "does"],
          choiceOpt("thief", "Nobody saw me. That's all it cost", "does", manThinks(0, "story.gunTruth", "told")),
          choiceOpt("tinker", "I've cleaned the contact. It won't stick", "tinkered", manThinks(1)),
        ],
      },
      hammer: { act: "near", say: ["He takes the hammers out? ...Then there's one person down here who has thought about what he sells.", "Take it back. Keep it where I can't see it."], next: "tell" },
      hurt: { act: "back", say: ["No. Nobody ever is. I've sat in the room where they say that.", "Take it back. I asked you for it. So half of it is mine."], next: "tell" },
      numbered: { act: "nod", say: ["Four, four, seven, one. ...I'll remember it. I'm good at numbers that belong to somebody.", "Take it back. Keep it where I can't see it."], next: "tell" },
      told: { act: "nod", say: ["...All right. I've heard worse told better.", "Take it back. Keep it where I can't see it."], next: "tell" },
      didsay: { act: "nod", say: ["I did. Take it back. Keep it where I can't see it."], next: "tell" },
      does: { say: ["I hope we never find out. Take it back. Keep it where I can't see it."], next: "tell" },
      tinkered: { act: "nod", say: ["You can do that? ...We may need that more than the gun. Take it back."], next: "tell" },
      tell: {
        act: "box",
        run: () => (gunBack(), factSet("story.coming", true)),
        say: ["Now the thing I didn't tell you. You're not carrying this. I am.", "Where it goes, I go. You're not bringing a package. You're bringing me."],
        opts: asks,
      },
      hobsaid: { act: "back", say: ["Hob knows what I paid him to know. If I'd said a man, he'd have asked which man."], run: () => factSet("story.hobPaid", true), opts: asks },
      why: {
        act: "near",
        say: ["There's a room, a long way from here. Forty people sit in it, and they decide who gets warm.", "They have voted against this thing for years. Not one of them has seen it. I want to put it on their table.", "The rest I'll keep for later. If they catch you, you'll be glad."],
        run: () => factSet("story.why", true),
        opts: asks,
      },
      whatis: { act: "box", say: ["Old. Older than the laws about it. It ticks when it's quiet, so I sit where it's loud."], opts: [["Open it. I don't travel blind", "open"], ["Then keep it shut", "shut", manThinks(1)]] },
      shut: { act: "nod", say: ["Gladly."], opts: asks },
      open: { act: "box", say: ["Don't. ...A finger's width. No more."], run: () => sfx("cloth", null, 0.6), next: "opened" },
      opened: { run: look, say: ["You see? Nothing. Just a light.", "...It has never followed anybody before."], opts: [["It looked at me", "looked"], ["Shut it", "shut"]] },
      looked: { act: "back", say: ["Yes. It does that. You get used to it. No. You don't."], opts: asks },
      who: { act: "door", say: ["Somebody people vote for. Or did.", "If anyone asks, say a wrong name. Not mine."], opts: asks },
      alone: { act: "back", say: ["So did I. Then it started ticking."], opts: asks },
      where: {
        run: manFeels,
        act: "near",
        say: ["The docks. Berth 4. That's all my paper says, and I don't know who wrote it.", "There are guards at that door. So we walk. We don't run."],
      },
    },
    away: () => factSet("story.coming", true),
  }), () => (manTurn(false), sceneStart("manwait"), done())); // prettier-ignore
}

// ===== on the way: you can talk to him while he walks with you =====
function manWalkTalk() {
  const m = choiceWho("man"),
    asks = [
      askOnce("hob", "Hob sold me to you. How much?", "hob", null, { need: () => !!fact("story.hobPaid") }),
      askOnce("room", "Those forty people. What do they do when they see it?", "room", null, { need: () => !!fact("story.why") }),
      askOnce("last", "There were two of you before. What happened?", "last"),
      askOnce("fear", "Are you afraid?", "fear"),
      askOnce("me", "What do you think of me?", "me"),
      askOnce("carry", "Is it heavy?", "carry"),
      ["Come on", null],
    ];
  PUT_ONCE.clear();
  personLook(m, "you");
  talkOpen(m, {
    start: "a",
    nodes: {
      a: { say: [manView() >= 2 ? "Ask. It's better than listening to it tick." : "Quickly, then."], opts: asks },
      hob: { say: ["Forty. He asked for fifty. He said you were the best he had.", "Then he said you were the only one he had."], opts: asks },
      room: { say: ["Half of them will be afraid of it. The other half will want one.", "I don't know yet which half is worse."], opts: asks },
      last: { say: ["He drove. I sat in the back and read my papers. A small ship came alongside, very politely.", "I was under the bench. He wasn't. ...That's what happened."], run: () => factSet("story.last", true), opts: asks },
      fear: { say: ["All the time. You stop noticing, like the pumps."], opts: asks },
      me: { say: [manView() >= 3 ? "I think I'd have voted for you. That's a bad sign, usually." : manView() <= -1 ? "I think you'd do most things for thirty cells. I hope I'm wrong." : "I think you haven't decided yet. That's all right. Nor have I."], opts: asks },
      carry: { say: [isFrom("hauler") ? "You're looking at the straps. They're wrong, aren't they? ...Thank you. Better." : "It gets heavier when I'm afraid. I know how that sounds."], opts: asks },
    },
  }, () => personLook(m, null)); // prettier-ignore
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
          say: [again ? "You two again. Same hood. Same box." : known ? "Berth 31, isn't it? Hob told us about you." : "Stop there. What's that on his back?"],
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
        nostove: { say: ["He said you'd say something like that. Try harder."], opts: [["Then ask the man who carries it", "name"], ["Push him aside and go", null, laneRun], ["Turn round and walk away", "later"]] },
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
        later: { run: () => (LANE.how = null), say: ["Good. Try it with less luggage."] },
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
    lied = () => (factSet("with.truth", "lied"), factAdd("with.view", what === "open" ? -1 : 0)),
    kept = () => factSet("with.truth", "kept"),
    Q = {
      open: ["When I opened it for you. It looked at you. Were you afraid?", "Yes. I still am", "No. It's a light"],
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
        lie: { say: [named === "man" ? "I was standing next to you." : what === "open" ? "Your hands say something else." : "Hm. Good."] },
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
// the light in the package, when he opens it a finger's width for you
ITEM_SHAPES.peek = m => {
  m.box(-0.1, 0, -0.012, 0.1, 0.005, 0.012, [0.45, 0.95, 1], { glow: 0.9 });
  m.box(-0.02, 0.004, -0.02, 0.02, 0.012, 0.02, [0.85, 1, 1], { glow: 1.4 });
};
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
  if (PLACE.id === "docks" && QUEST.step === "docks") {
    if (!TRUTH.on && !fact("with.truth") && WITH.on && DOCKS.step === "walk" && !TALK.on && BODY.x > -24 && BODY.x < -8 && MATE.p && len2(MATE.p.pos[0] - BODY.x, MATE.p.pos[2] - BODY.z) < 3) truthAsk();
  } else if (TRUTH.on && TALK.on && TALK.person.id === "man") (talkShut(), (TRUTH.on = false));
}
{
  const step = sceneTick;
  sceneTick = dt => (step(dt), choicesTick(dt));
}

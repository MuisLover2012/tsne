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
// a list of answers of which only the first n that may be given now stand there: at most so many at once (what leaves the talk is added after it)
const firstFew = (n, list) => {
  const may = o => !o[3] || !o[3].need || o[3].need();
  return list.map((o, i) => [o[0], o[1], o[2], { ...o[3], need: () => may(o) && list.slice(0, i).filter(may).length < n }]);
};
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
// yes (always the first, so its number stays), what you can ask before you go (each once, two at a time), and no
const HOB_ASKS = () => [
  ["All right. Where is he?", "bye", () => factSet("row.job", "taken")],
  askOnce("job", "What does he want me to carry?", "what"),
  askOnce("me", "Why me?", "me"),
  askOnce("gets", "What do you get out of it?", "gets", () => factSet("story.hobPaid", true), { need: () => PUT_ONCE.has("job") || PUT_ONCE.has("me") }),
  ["No. Find somebody else", "own", () => factSet("row.job", "refused")],
];
// the ship's light goes down and comes back: every lamp of the row, for `secs`. Nobody explains it; it is what the rent is for
function hobLights(secs = 2.6) {
  const place = PLACE, L = place.rooms.flatMap(r => r.lamps).filter(l => l.on > 0.004).map(l => [l, l.on]), t0 = time; // prettier-ignore
  sfx("lampdip", [BODY.x, 2.6, BODY.z], 0.7);
  const go = () => {
    const t = (time - t0) / secs, k = t >= 1 || PLACE !== place ? 1 : 1 - 0.86 * smooth(Math.min(1, Math.min(t * 5, (1 - t) * 3.4))) * (0.93 + 0.07 * Math.sin(time * 23)); // prettier-ignore
    for (const [l, on] of L) l.on = on * k;
    if (t < 1 && PLACE === place) worldAfter(0.02, go);
  };
  go();
}
// The talk at the door explains one thing: who you are and what your trouble is. The rent (heat, air, light), the lights that go down before you have
// answered, your ship, what a runner does, and the work he found. What your background can say stands in the third place. Every answer ends another way: hobDeal.
const HOB_DOOR = {
  start: "hello",
  part: id => {
    const n = HOB_DOOR.nodes[id];
    if (n && n.act) actorRun("hob", HOB_ACTS[n.act]);
    else if (typeof scenePart === "function") scenePart("hobdoor", (n && n.scene) || id);
  },
  nodes: {
    hello: {
      run: () => PUT_ONCE.clear(),
      say: [() => (fact("you.owes") === "hob" ? "Your first month was a gift, kid. This month is five cells." : "Rent day, kid. Five cells."), "That pays for your heat, your air and your light."],
      next: "dip",
    },
    // the lights go down; he looks up, waits until they are back, and says it
    dip: { act: "dip", quiet: 2.9, run: () => hobLights(), say: ["You see? If nobody pays, that's what we all get."], next: "rent" },
    rent: {
      act: "soft",
      say: ["So. Do you have it?"],
      opts: [
        ["I don't have it. I haven't flown in weeks", "honest", () => hobDeal("honest", "warm", "owed", { hobWarned: true })],
        ["Here are three cells. The rest later", "part", () => (choicePay(3), hobDeal("part", "warm", "part")), { need: () => QUEST.cells >= 3 }],
        choiceOpt("hauler", "I carried your stove up here, Hob. Alone", "hauler", () => hobDeal("hauler", "warm", "waived")),
        choiceOpt("fallen", "You hide two rooms from the guards. I noticed", "fallen", () => hobDeal("fallen", "afraid", "waived", { hobTold: true })),
        choiceOpt("guard", "I was a guard. I can keep them off your row", "guard", () => hobDeal("guard", "warm", "waived", { hobWarned: true })),
        choiceOpt("thief", "Five cells. I stole them from you last week", "thief", () => (choicePay(5), hobDeal("thief", "cold", "waived"))),
        choiceOpt("choir", "The choir would sing for your mother, if I ask", "choir", () => hobDeal("choir", "warm", "part", { hobWarned: true })),
        choiceOpt("tinker", "Your heater is broken. I can fix it tonight", "tinker", () => hobDeal("tinker", "warm", "waived")),
        askOnce("cant", "What happens if I can't pay?", "cant"),
        ["Not now, Hob", "later", () => hobDeal("silent", "cold", "owed", { putOut: "ilse" }), { need: () => PUT_ONCE.has("cant") }],
      ],
    },
    honest: { act: "soft", next: "work", say: ["I know. I was a runner for twenty years. I know what broke is."] },
    part: { act: "soft", next: "work", say: ["Three. That helps. Thank you, kid."] },
    hauler: { act: "soft", next: "work", say: ["And I still can't lift it. All right. We're even."] },
    fallen: { act: "soft", next: "work", say: ["Keep your voice down! Fine. Your rent is paid."] },
    guard: { act: "soft", next: "work", say: ["They'd listen to you, too. Good. Then we're even."] },
    thief: { act: "soft", next: "work", say: ["That was you? I looked for those for days.", "Well. You brought them back."] },
    choir: { act: "soft", next: "work", say: ["You'd do that? She would have liked that.", "Then two cells is enough."] },
    tinker: { act: "soft", next: "work", say: ["Would you? I've slept in my coat all month. We're even."] },
    later: { act: "soft", next: "work", say: ["Then I have to ask old Ilse. She has even less."] },
    work: { act: "soft", say: ["You have your own ship, and you carry things for people.", () => (fact("row.rent") === "waived" ? "And next month there's rent again. So I found you some work." : "So I found you some work.")], next: "job" },
    job: {
      say: ["A man came aboard yesterday. He needs a runner who flies alone.", "He pays well, but it's risky."],
      opts: HOB_ASKS(),
    },
    what: { act: "back", say: ["He wouldn't tell me the details. I don't know why."], opts: HOB_ASKS() },
    me: { act: "soft", say: ["You fly alone, and nobody asks where you go.", () => (fact("row.rent") === "waived" ? "And you're good at it, kid." : "And you need the money, kid.")], opts: HOB_ASKS() },
    gets: { act: "back", say: ["He gave me ten cells for your name. I won't lie about it.", "And then you can pay your rent again."], opts: HOB_ASKS() },
    bye: { scene: "where", say: ["I'll tell him you said yes. Wait for him down at the bar.", "Take the lift, at the end of the row."], next: "gone" },
    own: { act: "away", say: ["Fair enough. But without cells your ship goes nowhere, kid.", "He'll be in the bar later, if you change your mind."], next: "gone" },
    gone: { act: "leave", say: ["Look after yourself, kid."] },
  },
}; // prettier-ignore
HOB_DOOR.nodes.cant = { act: "away", say: ["Then I have to turn off your heat. After that, your light.", "I don't want to, kid. I like having you here."], opts: HOB_DOOR.nodes.rent.opts };
// he looks up at the lamp, waits for it to come back, and looks at you again
HOB_ACTS.dip = [["set", "leanWant", -0.06], ["look", [12.2, 3.1, 4.1]], ["wait", 2.3], ["look", "you"], ["set", "leanWant", 0], ["nod"], ["wait", 0.6]];
SFX.lampdip = k => (k.tone("triangle", 104, 58, 0.9, 0.1, 0), k.tone("triangle", 56, 102, 0.6, 0.08, 1.8), k.nz(0.12, 300, 200, 0.05, "lowpass", 1, 2.3));
HOB_ACTS.leave = [["look", "you"], ["wait", 0.5]];
// the talk is over, or you walked out of it: he goes on with his day
function hobDone() {
  if (!fact("row.hob")) hobDeal("silent", "cold", "owed", { putOut: "ilse" });
  if (!fact("row.job")) (factSet("row.job", "taken"), choiceWho("hob") && say(choiceWho("hob"), "There's work for you, kid! Wait for the man in the bar!", 3.4));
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
        say: [fact("walk.named") === "nobody" && fact("row.hobTold") ? "The guards asked about me, and you said nothing. Thank you." : { warm: "There you are, kid. Still in one piece.", cold: "You. We still have something to settle.", afraid: "I don't want trouble. I'm only walking." }[feels]],
        // (the three that matter most now)
        opts: [
          [`Here's the rent. ${owes} cells`, "paid", pay, { need: () => owes > 0 && QUEST.cells >= owes }],
          [`You promised me a share. ${fact("story.share")} cells`, "share", () => (jobCells(fact("story.share")), factSet("story.share", 0)), { need: () => fact("story.share") > 0 && laterOn() }],
          ["I want my room back", "door", null, { need: () => out }],
          ["Let Ilse back in. I'll pay her four cells", "ilse", () => (choicePay(4), factSet("row.putOut", ""), factSet("row.ilsePaid", true), mindDid("helped", "ilse")), { need: () => fact("row.putOut") === "ilse" && QUEST.cells >= 4 }],
          ["How is the row?", "row", null, { need: () => !out }],
        ].filter(o => !o[3].need || o[3].need()).slice(0, 3).concat([["See you, Hob", null]]),
      },
      row: { say: [fact("row.putOut") === "ilse" ? "Quiet, without Ilse's hammer. I don't sleep well." : "Half empty. It was full when I flew. But it's home."] },
      share: { say: ["You came back! I had it counted out for you."] },
      paid: { say: ["All of it. Thank you, kid.", "Thirty-one is yours again. I'll even oil the door."] },
      door: { say: [fact("row.berth") === "given" ? "Somebody sleeps there now. I told you I'd have to." : "Pay me, and it's open."], opts: [["Then I'll sleep on my ship", null], [`Here. ${owes || 5} cells`, "paid", () => (owes ? pay() : (factSet("row.rent", "owed"), pay())), { need: () => QUEST.cells >= (owes || 5) }]] },
      ilse: { say: ["For Ilse? You have a good heart, kid.", "I'll go and tell her myself."] },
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
const manTurn = on => { const m = choiceWho("man"); m.leanWant = on ? 0.16 : 0.34; }; // prettier-ignore
const manPart = tree => ({ ...tree, part: id => { const n = tree.nodes[id]; if (n.act) (actorRun("man", MAN_ACTS[n.act]), (choiceWho("man").shut = false)); } }); // prettier-ignore
const manThinks = (n, key, v) => () => (n && factAdd("with.view", n), key && factSet(key, v));
// ---- the first talk: he wants to be somewhere with his case, he pays a great deal, and he says no more than that. What is in the case, who he is and
// who is after him: he doesn't tell. You learn it much later, aboard the big ship (js/44-boarding.js) ----
const MAN_PAYS = 200;
// your answer when he asks whether you fly alone. A background has words of its own there, and he an answer to them
const MAN_OWN = {
  guard: ["I was a guard once. I know how they search a ship", "Then you know what to hide. Good."],
  fallen: ["My house is gone. Nobody owns me", "Then nobody will ask where you went."],
  thief: ["Nobody ever sees me leave", "That's what I need."],
  choir: ["The Drift raised me. I belong to nobody", "Then nobody will come asking for you."],
  hauler: ["I've carried freight for nine years. Alone", "Then a few days with me won't be hard."],
  tinker: ["I mend my ship myself. No dock has touched her", "Then nobody has hidden anything in her. Good."],
};
const manOwns = () => [
  ["Yes. She's old, but she's mine. Nobody tracks her", "offer", manThinks(1), { need: () => !Object.keys(MAN_OWN).some(isFrom) }],
  ...Object.entries(MAN_OWN).map(([id, [words]]) => choiceOpt(id, words, "own" + id, manThinks(1))),
];
// `done(gun)`: true when you lay one down now
function manTest(done) {
  const m = choiceWho("man"),
    K = MINDS.keep,
    left = () => (K.left = true), // (you can always go; he is still there when you come back)
    no = ["No. Find somebody else", "no", () => (left(), factSet("story.manNo", true))],
    offer = [
      ["I'm in", "armed", () => factSet("story.manNo", false)],
      ["Slow down. I want some details first", "ask", manThinks(1), { need: () => !PUT_ONCE.has("asked") }],
      ["Tell me again what I should know", "ask", null, { need: () => PUT_ONCE.has("asked") && ["where", "after", "case"].some(k => !PUT_ONCE.has(k)) }],
      no,
    ],
    asks = [
      askOnce("where", "Where are we going?", "where"),
      askOnce("after", "Is somebody after you?", "after"),
      askOnce("case", "What's in the case?", "case"),
      ["That's enough", "sowhat"],
    ],
    third = [
      ["Yes. Here it is", "yes", () => (BARS.lay = true), { need: () => !!storyGun() }],
      ["No. Where do I get one?", "gun", null, { need: () => !storyGun() }],
      askOnce("need", "Why do we need one?", "need"),
      ["Get up and leave", null, left],
    ],
    tree = {
      start: K.left ? "again" : "hello",
      nodes: {
        hello: { act: "near", say: ["You're the runner Hob told me about.", "You have your own ship? And you fly alone?"], opts: [...manOwns(), ["Who's asking?", "who"], ["Get up and leave", null, left]] },
        who: { act: "back", say: ["Somebody who pays. That has to be enough."], next: "offer" },
        again: { act: "nod", say: ["You came back.", `${MAN_PAYS} cells, when we arrive. That still stands.`], opts: offer },
        ...Object.fromEntries(Object.entries(MAN_OWN).map(([id, [, his]]) => ["own" + id, { act: "nod", say: [his], next: "offer" }])),
        offer: { act: "box", say: ["I have to get to another ship, and nobody may know. Me and this case.", `You get ${MAN_PAYS} cells when we arrive. Hob says that's three years of rent.`], opts: offer },
        ask: { act: "nod", run: () => PUT_ONCE.add("asked"), say: ["Fair. Ask."], opts: asks },
        where: { act: "near", say: ["To another ship, a few days from here.", "You get the course when we've left."], opts: asks },
        after: { act: "door", quiet: 1.2, say: ["I don't want to talk about that."], opts: asks },
        case: { act: "box", say: [`That's not part of the job. The ${MAN_PAYS} cells are.`], opts: asks },
        sowhat: { act: "near", say: ["So. Will you fly me?"], opts: offer },
        no: { act: "nod", say: ["Then I'll wait here. You know where I am."] },
        armed: { act: "near", say: ["Good. But it's risky, and I won't go out there unarmed.", "Do you have a gun?"], opts: third },
        need: { act: "door", say: ["I hope we don't. But I won't leave without one."], opts: third },
        yes: { act: "door", say: ["Lay it on the table. Slowly."] },
        gun: {
          act: "near",
          run: () => (factSet("story.gunWanted", true), storyKnow("pawn", "man")),
          say: ["The Exchange has one. It's here in the Well. Ask for Tamo.", "Bring it to me, and we leave."],
          opts: [["I'll get it", "go"], askOnce("cells", "Why don't you buy it?", "cells")],
        },
        cells: { act: "back", say: ["Your money is waiting where we're going. I don't carry it on me."], opts: [["Then I'll get it", "go"]] },
        go: { act: "nod", say: ["I'll wait here."] },
      },
      away: left,
    }; // prettier-ignore
  PUT_ONCE.clear();
  BARS.lay = false;
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart(tree), () => (manTurn(false), sceneStart("manwait"), done(BARS.lay))); // prettier-ignore
}
// you sit down again, and you still have none
function manEmpty(done) {
  const m = choiceWho("man"),
    asks = [
      askOnce("where", "Where was it again?", "where"),
      askOnce("cells", "I can't pay for it", "cells"),
      askOnce("after", "Is somebody after you?", "after"),
      ["I'll be back", null],
    ];
  PUT_ONCE.clear();
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart({
    start: "a",
    nodes: {
      a: { act: "near", say: ["You're back. Do you have the gun?"], opts: asks },
      where: { say: ["In the Exchange, here in the Well. Ask for Tamo."], opts: asks },
      cells: { act: "back", say: ["I can't pay you before we arrive. Sell something.", "Or ask around. Tamo must have a weak spot."], opts: asks },
      after: { act: "door", say: ["I don't want to talk about that."], opts: asks },
    },
  }), () => (manTurn(false), sceneStart("manwait"), done())); // prettier-ignore
}
// how you came by it, as he takes it: his words and what he thinks of it. What everybody in the bar talks about goes first: the first that is true
const GUN_CAME = [
  [() => fact("story.gunHow") === "stolen", "You didn't pay for this, did you?", -1],
  [() => fact("story.gunHow") === "force", "Somebody got hurt for this, didn't they?", -2],
  [() => fact("story.gunHow") === "blackmail", "And Tamo just gave it to you? I won't ask how.", 0],
  [() => ["bought", "haggled"].includes(fact("story.gunHow")), "And you paid for it yourself. I won't forget that.", 1],
  [() => true, "Then we have what we need.", 0],
];
const gunCame = () => GUN_CAME.find(r => r[0]());
// the gun is on the table, and he has looked at it. Now he says it: he comes along, with the case
function manReveal(done) {
  const m = choiceWho("man"),
    came = gunCame(),
    asks = [
      ["Come on, then. My ship is at the docks", "where"],
      askOnce("open", "Open the case first. I want to see it", "open"),
      askOnce("safe", "Is it dangerous?", "safe"),
      ["Give me a moment", null],
    ];
  PUT_ONCE.clear();
  if (!fact("story.coming")) factAdd("with.view", came[2]);
  personLook(m, "you");
  manTurn(true);
  talkOpen(m, manPart({
    start: fact("story.coming") ? "again" : "gun",
    nodes: {
      again: { act: "nod", say: ["Are you ready? Then I'm coming with you."], opts: asks },
      gun: {
        say: ["It's old, but it works. That will do.", came[1]],
        ...(came[2] < 0
          ? { opts: [["Yes. I'm not proud of it", "told", manThinks(-came[2], "story.gunTruth", "told")], ["Does it matter?", "matter"]] }
          : { next: "tell" }),
      },
      told: { act: "nod", say: ["Thank you for telling me."], next: "tell" },
      matter: { act: "back", say: ["Not today. One day it will."], next: "tell" },
      tell: {
        act: "box",
        run: () => (gunBack(), factSet("story.coming", true)),
        say: ["Take it back. Keep it under your coat.", "I'm coming with you. The case stays with me."],
        opts: asks,
      },
      safe: { act: "back", say: ["Not if it stays shut."], opts: asks },
      open: { act: "box", say: ["No. It stays shut until we're there.", "Don't ask me that again."], opts: asks },
      where: { run: manFeels, act: "near", say: ["Your own ship. Good. Nobody looks twice at an old ship.", "There are guards at the docks' door. We walk, we don't run."] },
    },
    away: () => factSet("story.coming", true),
  }), () => (manTurn(false), sceneStart("manwait"), done())); // prettier-ignore
}

// ===== on the way: you can talk to him while he walks with you =====
function manWalkTalk() {
  const m = choiceWho("man"),
    asks = [
      askOnce("whom", "Who is waiting for you there?", "whom"),
      askOnce("heavy", "Shall I carry the case?", "heavy"),
      askOnce("fear", "Are you all right?", "fear"),
      ["Come on", null],
    ];
  PUT_ONCE.clear();
  personLook(m, "you");
  talkOpen(m, {
    start: "a",
    nodes: {
      a: { say: [manView() >= 2 ? "Yes? Ask. I like it better than the quiet." : "Yes? Quickly, then."], opts: asks },
      whom: { say: ["Nobody yet. I'll tell you more when we've left."], opts: asks },
      heavy: { say: ["No. Thank you. I'm used to it."], opts: asks },
      fear: { say: ["No. But I can walk."], opts: asks },
    },
  }, () => personLook(m, null)); // prettier-ignore
}

// ===== 3. two lane guards before the docks' door =====
const LANE = { away: false, asked: false, pass: 0, jug: false, seenAt: 0 };
Object.assign(FOLK, {
  lane1: { voice: "low", name: "Guard", look: { ...FOLK.dguard.look, h: 1.8, fat: 0.3, skin: 4, stubble: 0.6, side: -1 } },
  lane2: { voice: "woman", name: "Guard", look: { ...FOLK.dguard.look, h: 1.72, fem: true, broad: 0.98, build: 1, skin: 13, stubble: 0, style: "bun", chin: "strong", nose: "straight" } },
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
// what your background says there instead of the lie: [your words, theirs, the way it is written down]
const LANE_OWN = {
  guard: ["I stood at this door for six years. Let us through", "...I know you. Go on, then. I didn't see you.", "badge"],
  choir: ["It's for the long singing. Will you pray with us?", "No. ...No. Go on through.", "choir"],
  hauler: ["Dock crew. Do you want to carry it for him?", "With my back? No. Go on.", "hauler"],
  fallen: ["Stand up straight when you talk to me", "...Yes. Sorry. Go on through.", "talk"],
};
const laneDressed = () => typeof gearLooks === "function" && gearLooks("guard", true); // (you wear a guard's coat)
const laneTags = (words, next, run, tag, need) => [words, next, run, { tag, ...(need && { need }) }]; // (behind each answer: what it costs you, or what it risks)
function laneStop(again) {
  const g = choiceWho("lane1"),
    cheap = fact("row.hobWarned") ? 2 : 3,
    own = Object.keys(LANE_OWN).find(isFrom),
    lie = () => !own && !laneDressed();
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
          say: [again ? "You two again. What's in the case?" : "Stop. What's in the case on his back?"],
          opts: [
            laneTags(`${cheap} cells, and you never saw us`, "bribe", () => (choicePay(cheap), mindDid("tip", "lane1")), `Costs ${cheap} cells`, () => QUEST.cells >= cheap),
            laneTags("Stove parts, for my ship", "stove", null, "They'll want a name", lie),
            ["I'm here to take over. You can go", "relief", null, { need: laneDressed, tag: "Guard's coat" }],
            ...(own && !laneDressed() ? [choiceOpt(own, LANE_OWN[own][0], "own")] : []),
            laneTags("Push him aside and run", null, laneRun, "They'll look for you"),
            ["Turn round and walk away", "later"],
          ],
        },
        bribe: { say: ["Saw who? Go on."], run: () => laneDone("bribe") },
        own: { say: [own ? LANE_OWN[own][1] : ""], run: () => laneDone(LANE_OWN[own][2]) },
        relief: { say: ["Already? I'm not complaining. Go on in."], run: () => laneDone("badge") },
        stove: {
          run: () => ((TALK.person = choiceWho("lane2")), (LANE.how = "talk")),
          say: ["Then I write down a name. Whose stove is it?"],
          opts: [
            laneTags("His. Ask him", "nman", () => laneName("man"), "They'll know his face"),
            laneTags("Hob's, on Berth Row", "nhob", () => laneName("hob"), "They'll go to Hob"),
            laneTags("Arlen Toss", "nfalse", () => laneName("false"), "A made up name"),
            ["Turn round and walk away", "later"],
          ],
        },
        nman: { say: ["You. Hood back. ...I'll remember that face. Go on."] },
        nhob: { say: ["The landlord. We'll go and ask him. Go on."] },
        nfalse: { say: [isFrom("thief") || isFrom("fallen") ? "Arlen Toss, two s's. Fine. Go on." : "Toss? Never heard of him. I'll look him up. Go on."] },
        later: { run: () => (LANE.how = null), say: ["Good. Go home."] },
      },
      away: () => (LANE.how = null),
    },
    () => {
      laneTurn(null);
      if (fact("walk.named") && !fact("walk.check")) laneDone(LANE.how || "talk");
      sceneStart("lanes");
      LANE.pass = fact("walk.check") ? 0 : 4; // (they let you go before they ask again)
      if (!fact("walk.check")) worldAfter(1.5, () => laneNow() && say(choiceWho("man"), LANE.tip++ ? "Those two by the stall are shouting. Could we make it worse?" : "They look at the water stall now and then. We could walk past behind them.", 3.6));
    },
  ); // prettier-ignore
}
function laneName(who) {
  factSet("walk.named", who);
  if (who === "false" && !isFrom("thief") && !isFrom("fallen")) factSet("walk.wanted", true);
  if (who === "man") withJudge(-3, "You gave them my face. Why?", 5);
  else if (who === "nobody") withJudge(1);
  else if (who !== "false") withJudge(-1, "Now they go to Hob. That was your friend.", 4.5);
}
// you shove past: he staggers, they shout, and they keep your face
function laneRun() {
  const g = choiceWho("lane1");
  laneDone("run");
  withJudge(-1, "I said walk, not run!", 7);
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
        withJudge(0, "That wasn't kind. But it works. Come.", 6);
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
  if (LANE.jug && BODY.x > 30.9) (laneSetDown(), laneNow() && laneDone("water"), withJudge(1, "Nobody stops a can of water. That was clever.", 2.5));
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
    else (laneDone("sneak"), withJudge(1, "They never saw us. You've done that before.", 2.5));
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
    what = named && !["nobody", "man"].includes(named) ? "name" : "job",
    told = n => () => (factSet("with.truth", "told"), factAdd("with.view", n)),
    lied = () => (factSet("with.truth", "lied"), factAdd("with.view", 0)),
    kept = () => factSet("with.truth", "kept"),
    Q = {
      name: ["Those guards wrote something down. Whose name?", { hob: "Hob's. My landlord", kesh: "Kesh's, from the card table", false: "One I made up" }[named], "Nobody's"],
      job: ["Why did you say yes to me?", "I needed the rent. That's all", "Because you asked"],
    }[what];
  TRUTH.on = true;
  personLook(m, "you");
  talkOpen(
    m,
    {
      start: "a",
      nodes: {
        a: { say: ["One question, before I get on your ship.", named === "man" ? "You gave those guards my face. Why?" : Q[0]], opts: named === "man" ? [["I was scared. I'm sorry", "sorry", told(3)], ["I didn't. You heard wrong", "lie", lied], ["That's my business", "keep", kept]] : [[Q[1], "true", told(2)], [Q[2], "lie", lied], ["That's my business", "keep", kept]] },
        true: { say: ["Thank you. I'd rather hear it than guess."] },
        sorry: { say: ["So was I. All right. Come."] },
        lie: { say: [named === "man" ? "I was standing next to you." : "Hm. I don't believe you."] },
        keep: { say: ["Then we both have a secret."] },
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
    [true, "nobody", "with.truth"],
  ].find(f => f[0]);
  factSet("after.meets", F[1]);
  factSet("after.why", F[2]);
}
// what the guard at the docks' bar says: [he asks, you are answered for, he lets you by]
const docksWords = () =>
  fact("walk.check") === "run" ? ["You two. They called me about you.", "Berth 4. We're leaving.", "Then leave, before they call again."]
  : fact("walk.named") === "man" ? ["Berth 4? They told me about the hood.", "...Yes. That's me.", "Go on. Everybody knows you're here now."]
  : isFrom("hauler") ? ["I know you from the low quay. Which berth?", "Four.", "Your own ship? Go on."]
  : isFrom("guard") ? ["You? I thought you'd left us. Which berth?", "Four.", "Go on, then. I didn't see you."]
  : ["Which berth?", "Four.", "Go on. Mind the edge."]; // prettier-ignore

// ===== 5. what is different when you come (back) into a place =====
const laterOn = () => !!fact("bar.way"); // (some hours have gone by)
const wordsOf = (id, lines) => { const p = choiceWho(id); if (p && p.lines) p.lines.splice(0, 9, ...lines); }; // prettier-ignore
const loopSay = (id, text, look = "you") => sceneStart(id) !== undefined && actorRun(id, [["look", look], ["wait", 2.5], ["say", text, 2.6], ["wait", 9], ["look", null], ["wait", 5]], true);

// ---- Berth Row ----
change("berth-row", () => laterOn() && fact("walk.named") === "hob", () => {
  choiceGone("hob", ["tally", "stylus", "cells"]);
  wordsOf("maret", ["They took Hob. Two guards, no noise.", "Somebody gave them his name."]);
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
  wordsOf("imre", ["They came for Kesh. Two guards. Somebody said his name.", "Nobody deals now. Nobody knows how."]);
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

// ===== story: "Come back with a gun": who knows what, the gun on his table, the package on his back, and the hand at Berth 4 =====
// Facts and how other files use them: NOTES-4.md, "Story". The talks with Hob, with the man himself and with the guards: content/choices.js
// The steps: js/15-quest.js. A thing you learn is a fact `story.knows.KEY` = who told you; it gives a line in the journal, and only then a marker.
const storyKnow = (key, who = "eyes") => {
  if (fact("story.knows." + key)) return;
  factSet("story.knows." + key, who);
  if (GUN_NOTES[key]) hudTell("You remember that", 2.4);
};
// ---------- the gun as a thing you have ----------
const isGunThing = id => THINGS[id] && (THINGS[id].kind === "gun" || !!THINGS[id].gun || (!!THINGS[id].arm && !GUNS[THINGS[id].arm].slot));
// the id of a gun you carry, or ""
const storyGun = () => (typeof gearHas === "function" && Object.keys(THINGS).find(id => isGunThing(id) && gearHas(id) > 0)) || "";
// (until other files bring guns as things, there is a plain one)
addEventListener("load", () => Object.keys(THINGS).some(isGunThing) || addThing("runnergun", { name: "Old pistol", say: "It pulls a little to the left.", kind: "gun", gun: "tack", worth: 30, grip: ["palm"], make: m => gunFlat(m, "tack", 0.018) }));
// how you got it, in the word he goes by (GUN_CAME, choices.js), from what the shop wrote down
function gunHow() {
  const w = String(fact("gun.way") || "");
  return /steal|stole|sneak/.test(w) ? "stolen" : /force|fight|threat|rob/.test(w) ? "force" : /black|secret/.test(w) ? "blackmail" : /haggl|trad|debt|tick/.test(w) ? "haggled" : /buy|bought|paid/.test(w) ? "bought" : "own"; // prettier-ignore
}
// a gun lying on its side, from its parts in GUNS; `up`: its middle so far over the table
function gunFlat(m, id, up = 0) {
  const flat = (x0, y0, z0, x1, y1, z1, c, o = {}) => m.box(x0, z0 + up, -y1, x1, z1 + up, -y0, c, { ...o, ...(o.turn && { turn: [o.turn[0], o.turn[2], -o.turn[1]], pivot: [o.pivot[0], o.pivot[2] + up, -o.pivot[1]] }) });
  (GUNS[id] || GUNS.tack).build(() => ({ box: (...a) => (a[7] && a[7].turn && !a[7].pivot ? null : flat(...a)) }));
}
ITEM_SHAPES.yourgun = m => gunFlat(m, (THINGS[storyGun()] || {}).gun || (THINGS[storyGun()] || {}).arm || "tack");
HOLDS.yourgun = { ...HOLDS.pistol };

// ---------- what you know, in your own words ----------
const GUN_NOTES = {
  false: { kesh: "Kesh says the mender in the Well has guns under his bench. Kesh smiled when he said it." },
  pawn: {
    man: "The Exchange in the Well has a gun. I have to ask for Tamo.",
    keeper: "Brakka: Tamo, at the pawnshop in the Well, has a pistol hanging in his cage.",
    bench: "The two on the bench were talking about a pistol in Tamo's pawnshop. They didn't see me listening.",
    lane2: "Even the guard at the docks' door knows: the pawnshop has a pistol. She told me so I'd know that she knows.",
    maret: "Maret's man won a pistol off a guard at cards, and pawned it the same night. It still hangs in Tamo's cage, in the Well.",
    oke: "Kesh lied. The mender only mends. But he cleaned a pistol for Tamo, at the pawnshop.",
    hale: "The old one by the wall used to carry a gun. Tamo has it now. Tamo has everybody's.",
    kesh: "Kesh pawned his spare with Tamo once. There's always one hanging there, he says.",
    eyes: "There's a pistol in the pawnshop, in the cage behind Tamo.",
  },
  price: { bench: "It costs thirty cells. For a thing that pulls to the left.", kesh: "Tamo wants thirty for it. He won't say why. Kesh knows: because people pay it.", eyes: "The paper under the pistol says thirty." }, // prettier-ignore
  poker: { kesh: "Thirty cells is a good night at Kesh's table. That's what he wants me to think." },
  paid: { kesh: "Kesh says Tamo gave four cells for that pistol. He says I should look at him when I say it.", maret: "Tamo gave four cells for it. Four. He should be reminded of that.", oke: "It cost Tamo four cells, and two to have it cleaned." },
  back: { kesh: "Kesh: when Tamo's kettle sings, nobody minds the counter. He never said that.", tess: "When Tamo's kettle is on he goes in the back, and he stays there till it's drunk.", drinker: "Dorrel: Tamo goes in the back for his kettle, and nobody watches the shop.", noor: "Noor has counted: Tamo goes in the back a good many times a day. Then the counter is empty." }, // prettier-ignore
  secret: {
    noor: "Every tenth night two guards stand at Tamo's hatch. He talks, and they write. Then somebody gets taken.",
    hale: "Tamo tells the guards who pawned what. That's how they found Varrok's crew. If the Well knew that...",
  },
};
const storyKnown = () => Object.keys(GUN_NOTES).filter(k => k !== "false" && k !== "empty" && fact("story.knows." + k));
const noteOf = k => { const N = GUN_NOTES[k]; return N[fact("story.knows." + k)] || N.eyes || Object.values(N)[0]; }; // prettier-ignore
addJob("hood", {
  name: "The man in the hood",
  notes: [
    [() => !!fact("row.job"), "Hob knows a man who needs a runner with a ship. He sits in the Dry Cell, the bar at the bottom of the Well. It clears my rent."],
    [() => fact("story.hobPaid"), "He paid Hob to find me. Half before, half when I'm gone."],
    [() => fact("story.share") > 0, "Hob owes me a share of it, when I'm back."],
    [() => fact("story.gunWanted"), "He is a scientist. He helped build a machine that thinks, and it's in his case. Everybody else who built it is dead. He wants to bring it to people who will use it well."],
    [() => fact("story.gunWanted"), "He won't go out there unarmed. I need a gun first."],
    [() => fact("story.coming"), "He comes along on my ship, and the case stays with him. She lies at Berth 4, at the docks."],
  ],
  ends: {},
  places: {},
});
addJob("gun", {
  name: "A gun",
  notes: [[() => fact("story.gunWanted"), "The man in the hood wants to see a gun before we go."], [() => !!fact("heist.again") && !fact("story.gunShown"), "The guards have my gun. No. Had. They sell what they take, and Tamo buys. It'll hang in his cage again."], ...Object.keys(GUN_NOTES).map(k => [() => !!fact("story.knows." + k), () => noteOf(k)])],
  ends: { shown: "It lay on his table. He gave it back." },
  places: {},
});

// ---------- asking around ----------
// are you looking for one?
const gunAsk = () => !!fact("story.gunWanted") && !fact("story.gunShown") && !storyGun();
const asked = id => () => factSet("story.asked." + id, true);
const gunTalk = (id, nodes, start = "a") => jobTalk(id, start, nodes);
// a row for somebody you can ask: gone once they have told you all they will
const askRow = (id, words, go, near = 2.3) => ({ at: () => (choiceWho(id) ? choiceWho(id).neck.p : [0, -50, 0]), near, say: () => (!gunAsk() || fact("story.asked." + id) || TALK.on || BODY.pose || !choiceWho(id) || choiceWho(id).hidden ? "" : words), go }); // prettier-ignore
const bye = ["Never mind", null];
// Brakka: she tells who she trusts, who drinks, or who says who it is for
const gunKeeper = back => ({
  gun: {
    say: ["Not so loud. ...I pour. I don't sell those, and I don't like them drawn in here."],
    opts: [
      ["It's for the man in the corner. He won't leave without one", "gunman"],
      ["Two cells for the name of somebody who does", "gunpaid", () => choicePay(2), { need: () => QUEST.cells >= 2 }],
      ["You know me, Brakka", "gunknow", null, { need: () => barTrust("keeper", 50) }],
      choiceOpt("guard", "Which shop do the guards look away from?", "gunpaid"),
      ...back,
    ],
  },
  gunman: { run: () => (asked("keeper")(), storyKnow("pawn", "keeper")), say: ["Him? Then he'll finally give me my table back.", "Tamo. The pawnshop, first door on the left when you go out to the plaza. There's one in his cage. You didn't get that from a woman with a bar to lose."], opts: back },
  gunpaid: { run: () => (asked("keeper")(), storyKnow("pawn", "keeper")), say: ["Tamo. The pawnshop. There's a pistol in the cage behind him.", "Count your fingers when you come out."], opts: back },
  gunknow: { run: () => (asked("keeper")(), storyKnow("pawn", "keeper")), say: ["I do. That's why I'd rather you didn't.", "...Tamo, at the pawnshop. In the cage. Don't let him tell you it's rare."], opts: back },
}); // prettier-ignore
// Kesh: a lie for nothing, the truth for two cells
const gunKesh = no => ({
  gun: {
    say: ["A gun. Look at this one. Try the mender, up by the water. Under his bench."],
    opts: [
      ["Thanks", null, () => (asked("kesh")(), storyKnow("false", "kesh"))],
      ["You smiled. Again, but the truth. Two cells", "guntrue", () => choicePay(2), { need: () => QUEST.cells >= 2 }],
      choiceOpt("thief", "You touched your ear. You do that when you've nothing in your hand", "guntrue"),
    ],
  },
  guntrue: {
    run: () => (asked("kesh")(), storyKnow("pawn", "kesh"), storyKnow("price", "kesh"), storyKnow("poker", "kesh")),
    say: ["Hah. All right. Tamo, at the pawnshop. He'll ask thirty, because people pay it.", "Thirty is one good night in this chair. I'm only saying."],
    opts: [no],
  },
}); // prettier-ignore
function askDrinker() {
  gunTalk("drinker", {
    a: { say: ["A gun? I can't even find my cup. ...It's that one. It's empty."], opts: [["Here. One cell, fill it", "cup", () => choicePay(1), { need: () => QUEST.cells >= 1 }], choiceOpt("hauler", "Bay Two sends its greetings, old man", "cup"), ["Who sells them?", "who"], bye] }, // prettier-ignore
    who: { say: ["Sells. Nobody sells. They hang somewhere and people look at them."], opts: [["Here. One cell, fill it", "cup", () => choicePay(1), { need: () => QUEST.cells >= 1 }], bye] },
    cup: { run: () => (asked("drinker")(), storyKnow("back", "drinker"), mindDid("helped", "drinker")), say: ["You're a good... whatever you are.", "I sleep behind the pawnshop. Warm pipe. When Tamo's kettle goes, he goes in the back with it, and he talks to it. Nobody in the shop. Nobody!", "I never took a thing. I only thought about it."] }, // prettier-ignore
  });
}
function askTess() {
  gunTalk("tess", {
    a: { say: ["I sell water. Ask me about water."], opts: [["Then who drinks the most?", "tea"], ["Who around here has a gun?", "no"], choiceOpt("tinker", "Your pump knocks. It's the second valve. ...Who has a gun?", "tea"), bye] },
    no: { say: ["The guards over there. Shall I call them over for you?"], opts: [["No. Who drinks the most water?", "tea"], bye] },
    tea: { run: () => (asked("tess")(), storyKnow("back", "tess")), say: ["Tamo, the pawnshop. Four cans a day, all for his kettle.", "It sings, he runs to the back, and he won't come out till the pot's dry. I've stood at that hatch shouting."] }, // prettier-ignore
  });
}
function askHale() {
  gunTalk("hale", {
    a: { say: ["You look at people's hands. Then at their belts. You want one of those, do you."], opts: [
      ["Did you ever have one?", "had"],
      ["Here. One cell. Tell me", "tell", () => (choicePay(1), mindDid("helped", "hale")), { need: () => QUEST.cells >= 1 }],
      choiceOpt("choir", "Who sits lowest, sees longest. Tell me what you saw", "tell"),
      bye,
    ] },
    had: { run: () => storyKnow("pawn", "hale"), say: ["Forty years, under this coat. Tamo has it now. It bought me nine suppers."], opts: [["What else does Tamo have?", "price"], ["Here. One cell. Go on", "tell", () => (choicePay(1), mindDid("helped", "hale")), { need: () => QUEST.cells >= 1 }], bye] },
    price: { say: ["That one costs something. Not much. But I don't give it away, or it's worth nothing."], opts: [["Here. One cell", "tell", () => (choicePay(1), mindDid("helped", "hale")), { need: () => QUEST.cells >= 1 }], ["Stand up. I'll walk you to the warm pipe, and you talk", "tell"], bye] },
    tell: { run: () => (asked("hale")(), storyKnow("pawn", "hale"), storyKnow("secret", "hale")), say: ["Tamo writes down who brings what. And when the guards ask him, he reads it to them.", "That's how they found Varrok's crew. One pawned a ring. I sat right here.", "If I shout that, I'm a mad old man. If you say it to HIM, quietly... well."] },
  }); // prettier-ignore
}
function askNoor() {
  gunTalk("noor", {
    a: { say: ["I see the whole Well from here. I know who you've been talking to. What do I get?"], opts: [
      ["Hob is walking the row late, and he oiled his hair", "hob", null, { need: () => !!fact("story.hobPaid") }],
      ["Hob put Ilse out. Over my rent", "ilse", null, { need: () => fact("row.putOut") === "ilse" }],
      ["There's a man in the Dry Cell who never touches his cup", "man", () => factAdd("with.view", -1)],
      ["Two cells", "tell", () => choicePay(2), { need: () => QUEST.cells >= 2 }],
      choiceOpt("fallen", "House Emmer eats alone these days. They don't say why", "hob"),
      bye,
    ] },
    hob: { say: ["No! Him?"], next: "tell" },
    ilse: { say: ["Ilse. With her needles. ...I'll remember who told me, and whose rent it was."], next: "tell" },
    man: { say: ["The hood. So he's still there. Somebody asked me that this morning. I'll have something to tell them."], run: () => factSet("story.noorTold", true), next: "tell" },
    tell: { run: () => (asked("noor")(), storyKnow("back", "noor"), storyKnow("secret", "noor")), say: ["Then watch the pawnshop. His kettle sings, he's gone, the counter's bare.", "And every tenth night, two coats at his hatch. He talks. They write. Next morning somebody's berth is empty."] },
  }); // prettier-ignore
}
function askOke() {
  const lie = fact("story.knows.false");
  gunTalk("oke", {
    a: { say: [lie ? "Kesh sent you. Don't say it, I can see it. Under the bench. Look. Go on." : "I mend stoves. Pumps. Once a leg."], opts: [["There's only rags there", "rags", null, { need: () => !!lie }], ["And guns?", "rags", null, { need: () => !lie }], choiceOpt("tinker", "That's gun oil on your cloth", "rags"), bye] },
    rags: { run: () => (asked("oke")(), storyKnow("pawn", "oke"), storyKnow("paid", "oke")), say: ["I cleaned one, last month. For Tamo, in the pawnshop. Two cells he gave me, and he cried about it.", "He'd paid four for the thing. Remember that when he names his price."] },
  }); // prettier-ignore
}
function askLane() {
  gunTalk("lane2", {
    a: { say: ["You want to ask me something. Go on. Slowly."], opts: [
      ["Where would somebody buy a gun?", "say"],
      choiceOpt("guard", "Off the list. Where do you send people who need one?", "off"),
      ["What's the fine for carrying one?", "fine"],
      ["Nothing", null],
    ] },
    say: { run: () => (asked("lane2")(), storyKnow("pawn", "lane2"), factSet("story.guardKnows", true)), say: ["You ask a guard. That's either very stupid or very honest.", "Pawnshop. There's one in the cage. We know it's there, and now we know you know."] },
    off: { run: () => (asked("lane2")(), storyKnow("pawn", "lane2")), say: ["...You'd have made watch leader. Tamo's cage. Keep it under the coat, and I've seen a coat."] },
    fine: { say: ["Eight cells if it's under your coat. More if it isn't."], opts: [["And where would somebody buy one?", "say"], ["Good to know", null]] },
  }); // prettier-ignore
}
function askMaret() {
  gunTalk("maret", {
    a: { say: ["What do you want? If it's about soup, there isn't any."], opts: [["I'm looking for a gun", "why"], bye] },
    why: { say: ["...Who is it for? Don't lie. I've had it with that this week."], opts: [["For me. I'm going out past the lane", "tell"], ["For a man who's frightened", "tell"], ["None of your business", "no"]] },
    no: { say: ["Then look for it by yourself."] },
    tell: { run: () => (asked("maret")(), storyKnow("pawn", "maret"), storyKnow("paid", "maret")), say: ["He had one. For one night, my man. Won it at cards, off a watch leader in a good coat. He took it down to Tamo, in the Well. For four cells, and he drank three.", "If you get it, don't bring it past my door."] },
  }); // prettier-ignore
}
// (Kesh's errand comes first: both rows sit at Dorrel's face)
change("bar", () => true, () => PLACE.uses.unshift((row => ({ ...row, say: () => (keshWaits() && debtErrand() ? "" : row.say()) }))(askRow("drinker", "Ask him about a gun", askDrinker)))); // prettier-ignore
change("well", () => true, () => PLACE.uses.unshift(askRow("tess", "Ask about a gun", askTess, 2.4), askRow("hale", "Ask about a gun", askHale), askRow("noor", "Ask what she has seen", askNoor), askRow("oke", "Ask about a gun", askOke, 2.4), askRow("lane2", "Ask her something", askLane, 2.4))); // prettier-ignore
change("berth-row", () => true, () => PLACE.uses.unshift(askRow("maret", "Ask Maret about a gun", askMaret))); // prettier-ignore

// ---------- what you hear without asking: the two on the bench ----------
const BENCH = { t: 0, n: -1 };
const BENCH_SAY = [
  ["b1", "Thirty. For that thing in the cage."],
  ["b2", "It pulls to the left. Tamo told you that?"],
  ["b1", "Tamo told me it's a keepsake."],
  ["b2", "It's a pistol. In a pawnshop. It keeps nobody."],
];
function benchTick(dt) {
  if (PLACE.id !== "bar" || !gunAsk() || fact("story.asked.bench") || TALK.on || CARDS.on) return;
  const d = len2(BODY.x - 7.2, BODY.z - 7.8);
  if (d > 3.3) return void (BENCH.n < 0 && (BENCH.t = 0)); // (you have to stand near, and stay)
  if ((BENCH.t -= dt) > 0 || (BENCH.n < 0 && hudSpeaking(null))) return;
  if (++BENCH.n < BENCH_SAY.length) {
    const [id, text] = BENCH_SAY[BENCH.n];
    say(choiceWho(id), text, 2.6);
    BENCH.t = 3;
    return;
  }
  BENCH.n = -1;
  asked("bench")();
  storyKnow("pawn", "bench");
  storyKnow("price", "bench");
}
// ---------- or your own eyes: you walk into the pawnshop and there it hangs ----------
function pawnTick() {
  if (PLACE.id !== "well" || !gunAsk() || fact("story.knows.price") || BODY.y > 1 || TALK.on) return;
  if (BODY.x > PAWN.x0 && BODY.x < PAWN.x1 && BODY.z > PAWN.cage - 0.5 && BODY.z < PAWN.z1 - 0.7) (storyKnow("pawn", "eyes"), storyKnow("price", "eyes"));
}
// where to look for it: only what somebody told you, true or not
function gunWay() {
  const at = fact("story.knows.pawn") ? [(PAWN.door[0] + PAWN.door[1]) / 2, 1.4, PAWN.z1] : fact("story.knows.false") && !fact("story.asked.oke") ? [21.6, 1.4, -6] : null;
  if (!at) return null;
  if (PLACE.id === "well") return at;
  if (PLACE.id === "bar") return withWay();
  return PLACE.id === "berth-row" ? val((spot("lift").call || {}).at) : null;
}
// what Tamo wants for it now: the thirty people talk of, until he named his own price; then what you brought it down to
const PRICE = { n: 30, of: null, heist: null };
function gunPrice() {
  const deal = gearData().deals && gearData().deals.tamo,
    cut = fact("heist.price");
  if (!deal && !cut) return 30;
  if (deal === PRICE.of && cut === PRICE.heist) return PRICE.n; // (his moods change it by the minute; what he said last is what you know)
  const full = cut ? cut[0] : shopPrice("tamo", "tack"),
    least = cut ? cut[1] : Math.max(1, Math.round(full * (SHOPS.tamo.trade.least || 0.6)));
  return Object.assign(PRICE, { of: deal, heist: cut, n: Math.round(between(least, full, deal ? deal.k : 1)) }).n;
}
// the ways you know that need fewer cells, the one that waits for you first; "" when you know none
function gunOther() {
  const boots = fact("job.debt.plan") === "boots" && QUEST.cells >= 4;
  if (keshWaits()) return boots ? "Kesh waits for what was in the boots" : "Kesh wants what is in Dorrel's boots";
  if (fact("story.knows.secret") && !fact("heist.said") && (fact("story.knows.paid") || isFrom("guard"))) return "Or say to him what you know";
  if (fact("story.knows.back")) return "Or wait till his kettle sings";
  if (fact("story.knows.secret") && !fact("heist.said")) return "You know something about him. One more thing, and he'd listen";
  if (QUEST.cells < 4) return fact("story.asked.kesh") || fact("card.debt") ? "Kesh, at the cards, may have something for you" : "Ask around: cells are not the only way";
  return "";
}
const TASK = { t: 0, line: "" };
function gunTask() {
  // (he sold it, or you took it, and there is no hammer in it: the rest is under the shop)
  if (fact("tamo.won") && !fact("tamo.up")) return ["stolen", "force"].includes(fact("tamo.won")) ? "The gun is empty. The rest of it is under the pawnshop: the tin shutter in the back" : "The gun is empty. Go down with Tamo, the rest hangs under his shop";
  if (!fact("story.knows.pawn")) return "Find a gun. Somebody will know where";
  if (!fact("story.knows.price")) return "Get a gun: Tamo's pawnshop has one";
  if (TASK.line && (CARDS.on || TRADE.on || TALK.on)) return TASK.line; // (your cells lie on a table: it can wait)
  if (TASK.line && Math.abs(MINDS.clock - TASK.t) < 0.5) return TASK.line;
  TASK.t = MINDS.clock;
  const n = gunPrice(),
    has = QUEST.cells,
    more = has < n ? gunOther() : "";
  return (TASK.line = `Get the gun from Tamo's pawnshop. ${n ? `He wants ${n} ${n === 1 ? "cell" : "cells"}, you have ${has || "none"}` : "He'll let you have it"}${more && ". " + more}`);
}
// back to his table
function manWay() {
  if (PLACE.id === "bar") return val((spot("man").chair || {}).at);
  return PLACE.id === "well" ? val(spot("bar").at) : PLACE.id === "berth-row" ? val((spot("lift").call || {}).at) : null;
}

// ---------- the gun on his table ----------
const LAY = { it: null, look: null, t: 0 };
// sitting, your eyes go to a point by themselves (bodyGaze is for when you stand)
const seatLook = (at, secs) => Object.assign(LAY, { look: at, t: secs });
function seatTick(dt) {
  if (!LAY.look || (LAY.t -= dt) < 0 || !BODY.pose) return void (LAY.look = null);
  const p = val(LAY.look), e = USE_CAM.eye, k = 1 - Math.exp(-4 * dt), x = p[0] - e[0], z = p[2] - e[2]; // prettier-ignore
  BODY.yaw += turnTo(BODY.yaw, Math.atan2(z, x)) * k;
  BODY.pitch += (Math.atan2(p[1] - e[1], len2(x, z)) - BODY.pitch) * k;
}
const layAt = () => { const t = PLACE.story.man.table; return [t[0] + 0.12, t[1] + 0.02, t[2] + 0.16]; }; // prettier-ignore
const layNear = () => { const c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), e = USE_CAM.eye; return [e[0] + c * 0.24 - s * 0.2, e[1] - 0.4, e[2] + s * 0.24 + c * 0.2]; }; // prettier-ignore
// out of your coat, onto the table, his to look at: he takes it, turns it to the light, and lays it back before you
function gunLay(then) {
  const at = layAt(),
    m = choiceWho("man"),
    it = (LAY.it = itemMake({ name: "yourgun", kind: "yourgun", at, yaw: 0.35, hidden: true }));
  factSet("story.gunHow", gunHow());
  sfx("cloth", null, 0.8);
  handTouch(1, { at: layNear, n: [0, 1, 0], form: "take" }, 0.4);
  worldAfter(0.45, () => {
    const p = layNear();
    itemSet(it, [p[0], p[1] - 0.02, p[2]], 0.35);
    it.show = true;
    it.m.hidden = false;
    handsGrab(1, it.m, true);
    HANDS.hold.off = [0.12, -0.095, -0.01]; // (under your palm, wherever that is on its way by now)
    handTouch(1, { at: vec.add(at, [0, 0.03, 0]), n: [0, 1, 0], form: "take" }, 0.85);
  });
  seatLook(at, 2.1);
  worldAfter(2.4, () => seatLook(() => vec.add(m.head(), [0.12, -0.28, 0]), 3.4)); // (then to him, and what he does with it)
  worldAfter(1.4, () => {
    HANDS.hold = null;
    it.m.mat = new Float32Array(16);
    itemSet(it, at, 0.35);
    sfx("locker", at, 0.35);
  });
  worldAfter(1.8, () => handFree(1, 0.6));
  personLook(m, at);
  worldAfter(1.9, () =>
    actorRun("man", [["look", at], ["set", "leanWant", 0.5], ["wait", 0.5], ["grab", 1, "yourgun", 0.7], ["set", "leanWant", 0.16], ["hold", 1, [-0.06, 0.3, 0.32], [0.45, 0.5, 0.75], [0.7, 0, -0.6], 0.7, 0.45], ["wait", 0.8], ["hold", 1, [-0.02, 0.32, 0.32], [0.8, 0.4, 0.4], [0.4, 0, 0.9], 0.6, 0.45], ["sfx", "switch", 0.5], ["wait", 0.7], ["set", "leanWant", 0.5], ["put", 1, "yourgun", at, 0.35, 0.8], ["sfx", "locker", 0.3, at], ["set", "leanWant", 0.2], SCENES.list.manwait.acts.man.find(q => q[0] === "touch"), ["look", "you"], ["call", () => (factSet("story.gunShown", true), jobEnd("gun", "shown", "table"), then())]]), // prettier-ignore
  );
}
// back into your coat
function gunBack() {
  const it = LAY.it;
  if (!it || !it.show) return;
  LAY.it = null;
  handTouch(1, { at: vec.add(it.F.p, [0, 0.03, 0]), n: [0, 1, 0], form: "take" }, 0.5);
  seatLook(it.F.p, 0.9);
  worldAfter(1, () => seatLook(() => vec.add(choiceWho("man").head(), [0.3, -0.12, 0]), 1.6));
  worldAfter(0.6, () => (handsGrab(1, it.m, true), handTouch(1, { at: layNear, n: [0, 1, 0], form: "take" }, 0.5)));
  worldAfter(1.15, () => ((HANDS.hold = null), (it.show = false), handFree(1), sfx("cloth", null, 0.6)));
}

// ---------- the package on his back: a strap over his shoulder, wherever he walks with you ----------
ITEM_SHAPES.hispack = m => {
  const c = [0.4, 0.3, 0.19], b = [0.16, 0.12, 0.11], strap = { kind: "rubber" }; // prettier-ignore
  m.box(-0.16, -0.12, -0.085, 0.16, 0.12, 0.085, c, { kind: "cloth" });
  for (const x of [-0.1, 0.07]) m.box(x, -0.125, -0.09, x + 0.024, 0.125, 0.0855, b, strap);
  m.box(-0.165, -0.012, -0.09, 0.165, 0.012, 0.0855, b, strap);
  m.box(-0.03, 0.03, -0.1, 0.02, 0.08, -0.089, [0.5, 0.17, 0.12], strap);
  for (const x of [-0.055, 0.045]) m.box(x, 0.12, -0.012, x + 0.01, 0.152, 0.012, b, strap); // (the loop to lift it by)
  m.box(-0.055, 0.15, -0.012, 0.055, 0.16, 0.012, b, strap);
};
// (in a hand it hangs from the loop on its top)
HOLDS.hispack = { at: [0, 0.21, 0.01], y: [0, -1, 0], z: [0, 0, 1], curl: 0.8, grip: "fist" };
const PACK_AT = [0, 0.27, -0.235];
function packOn() {
  const m = choiceWho("man");
  if (!WITH.on || !fact("story.packed") || !m || !["bar", "well", "docks", "lane"].includes(PLACE.id)) return;
  let it = SCENES.items.hispack;
  if (!it) it = itemMake({ name: "hispack", kind: "hispack", at: [m.pos[0], 1.2, m.pos[2]] });
  if (it.on !== m) itemWear(it, m, PACK_AT);
}
// from his hands onto his back: the same case, lying on another side (its long edge goes across his back, its seal outward)
function packSling(p) {
  factSet("story.packed", true);
  packOn();
  const m = choiceWho("man"), F = p.F, up = vdot(F.x, m.chest.y) < 0 ? -1 : 1; // prettier-ignore
  itemSlings(SCENES.items.hispack, { p: [...F.p], y: [...F.x].map(v => v * up), z: [...F.y].map(v => -v) }, 0.85);
}
// ---------- aboard: the seat that folds out of the wall beside yours is his. The case comes off his back and stands beside it ----------
const CASE_BY = [0.9, 0.125, -1.36];
function manAboard() {
  const it = SCENES.items.hispack,
    down = !it || it.on !== choiceWho("man") ? [] : [
      ["look", () => CASE_BY],
      ["hold", 1, [-0.2, 0.5, 0.1], [0, 0.3, 1], [0, 0, 1], 0.5, 0.5],
      ["call", p => itemUnsling(it, p, 1)],
      ["hold", 1, [-0.12, 0.1, 0.34], [0, 0.3, 1], [0, 0, 1], 0.9, 0.5],
      ["set", "leanWant", 0.5],
      ["when", () => !it.on],
      ["put", 1, "hispack", CASE_BY, 0.12, 0.9],
      ["set", "leanWant", 0],
      ["rest", 1, 0.5],
    ]; // prettier-ignore
  mateStop();
  actorRun("man", [["walk", [[-1.5, 0.35], [-0.05, 0.02], [0.32, -0.62], [0.95, -0.76]], 0.9, -1.5], ...down, ["sit", FALL_SEAT], ["lap", 0, 0.7], ["lap", 1, 0.7], ["look", [6, 1.4, 1]]]); // prettier-ignore
}
// (in the next piece of the same ship he sits and it stands as they did here)
function manAboardNow(m) {
  delete SCENES.actors.man;
  personSeated(m, FALL_SEAT);
  const f = seatFront(m, FALL_SEAT);
  m.pos[0] = f[0];
  m.pos[2] = f[2];
  for (const i of [0, 1]) (armLap(m, i, 0.05), (m.arms[i].t = 1));
  personPose(m, 1 / 60);
  personLook(m, [6, 1.4, 1]);
  if (fact("story.packed") || !QUEST.on) itemMake({ name: "hispack", kind: "hispack", at: CASE_BY, yaw: 0.12 });
}
// he gets up first, takes it from the table with both hands and has it on his back before you stand; the room sees it
function manShoulders() {
  const s = PLACE.story.man.seat,
    P = () => SCENES.items.parcel,
    look = id => { const p = choiceWho(id); if (p && !p.hidden && !(CARDS.on && id !== "keeper")) mindGlance(p, choiceWho("man").head_, 5); }; // prettier-ignore
  for (const [t, id] of [[1.6, "keeper"], [2.1, "b2"], [2.5, "b1"], [2.9, "kesh"], [3.2, "imre"], [3.6, "vash"]]) worldAfter(t, () => PLACE.id === "bar" && look(id)); // prettier-ignore
  actorRun("man", [["wait", 0.4], ["set", "leanWant", 0.1], ["all", ["rest", 0, 0.5], ["rest", 1, 0.5]], ["stand"], ["look", () => P().F.p], ["set", "leanWant", 0.4], ["grab", 1, "parcel", 0.8], ["set", "leanWant", 0], ["sfx", "cloth", 0.8], ["hold", 1, [-0.24, 0.42, 0.2], [0.1, 0.6, 0.7], [1, 0, 0], 0.6, 0.3], ["call", () => packSling(P())], ["stow", 1, "parcel"], ["hold", 1, [-0.3, 0.56, 0.02], [0.1, 0.9, -0.4], [1, 0, 0], 0.3, 0.3], ["hold", 1, [-0.12, 0.28, 0.2], [0.5, 0.7, 0.2], [0, 0, -1], 0.6, 0.7], ["sfx", "cloth", 0.6], ["look", [2.1, 1.5, 9]], ["wait", 0.5], ["rest", 1, 0.6], ["look", "you"], ["walk", [[s.x + Math.cos(s.yaw) * 0.36 - Math.sin(s.yaw) * 0.95, s.z + Math.sin(s.yaw) * 0.36 + Math.cos(s.yaw) * 0.95]], 0.9, null], ["call", () => withJoin()]]); // prettier-ignore
}

// ---------- on the way ----------
// what he says where (asked as he comes into the place)
const STORY_SHOWS = {
  well: () => [
    { at: [11.5, 1.7], r: 3, say: "Not too fast. I haven't walked this far in weeks.", secs: 3 },
    { at: [18.6, -1], r: 3, see: [31, 1.4, -3.15], say: "There. Two guards at the docks' door. They'll ask about the case.", secs: 3.8 },
  ],
};
// with him beside you, past the pawnshop: if you took it without a sound, this is when Tamo looks at his case (his own words and hands: heist.js)
function lossTick() {
  if (PLACE.id !== "well" || !heistGone() || HEIST.mode !== "front" || TALK.on || HUD.bubbles.some(b => !b.gone && b.person === choiceWho("man"))) return;
  if (len2(BODY.x - (PAWN.door[0] + PAWN.door[1]) / 2, BODY.z - PAWN.z1) < 9 && heistZone() === "hall") HEIST.miss = Math.min(HEIST.miss || 1, 0.2);
}
const IDLE_SAY = ["Let's go on. Your ship, before they shut the docks.", "I don't like to stand still. Come."];
const IDLE_ABOARD = "Shut the door behind us, please."; // (he is in, and the hatch still stands open)
const WALKED = { still: 0, n: 0, use: null };
function wayTick(dt) {
  if (!WITH.on || !WITH.up || !["well", "docks"].includes(PLACE.id)) return;
  const inside = PLACE.id === "docks" && DOCKS.step !== "walk"; // (in there it comes off his back: manAboard)
  if (!inside) packOn();
  lossTick();
  WALKED.still = len2(BODY.vx, BODY.vz) > 0.2 || TALK.on ? 0 : WALKED.still + dt;
  if (inside) return void (choiceWho("man").sitting && WALKED.still > 14 && !WALKED.shut && DOCKS.step === "in" && ((WALKED.shut = true), say(choiceWho("man"), IDLE_ABOARD, 3)));
  if (WALKED.still > 14 && WALKED.n < IDLE_SAY.length && !HUD.bubbles.length) ((WALKED.still = 0), say(choiceWho("man"), IDLE_SAY[WALKED.n++], 3));
}
const walkRow = () => ({ at: () => (choiceWho("man") ? choiceWho("man").neck.p : [0, -50, 0]), near: 2, say: () => (WITH.on && WITH.up && !TALK.on && !choiceWho("man").hidden && QUEST.step === "docks" ? "Talk to him" : ""), go: manWalkTalk }); // prettier-ignore
change("well", () => true, () => PLACE.uses.push(walkRow())); // prettier-ignore

// ---------- Berth 4: your ship. The woman who looks after the berth knows you ----------
Object.assign(FOLK, {
  berthhand: { voice: "woman", name: "Berth hand", look: { h: 1.7, fat: 0.35, broad: 1.02, fem: true, build: 1, skin: 3, hair: [0.4, 0.38, 0.36], style: "bun", chin: "square", nose: "broad", old: true, top: "vest", suit: DYE.teal, under: DYE.ash, patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, wraps: true, knees: true }, lines: ["She's old, but she holds. You know that better than I do."] }, // prettier-ignore
});
lifeMore("docks", () => ({
  people: [{ id: "berthhand", ...FOLK.berthhand, x: -5.1, z: 9.7, yaw: 2.4, stance: { width: 0.14, toe: 0.15 } }],
  scenes: { berthhand: { auto: true, loop: true, acts: { berthhand: [["look", [-3.3, 1.2, 3]], ["all", ["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]], ["wait", 5], ["look", [-20, 1.4, 12.6]], ["wait", 4]] } } }, // prettier-ignore
}));
const BERTH = { said: false };
change("docks", () => true, () => ((BERTH.said = false), PLACE.uses.push(walkRow()))); // prettier-ignore
// she sees you come, and nods at the plank
function berthTick() {
  if (PLACE.id !== "docks" || QUEST.step !== "docks" || BERTH.said || TALK.on || HUD.bubbles.some(b => !b.gone && b.t > 0.3)) return;
  const h = choiceWho("berthhand");
  if (!h || len2(BODY.x - h.pos[0], BODY.z - h.pos[2]) > 4) return;
  BERTH.said = true;
  actorRun("berthhand", [["look", "you"], ["say", "There you are. I filled your tanks.", 2.6], ["nod"], ["wait", 1.6], ["look", [-3.3, 1.2, 3]], ["wait", 3]], false, () => sceneStart("berthhand")); // prettier-ignore
}
// ---------- every tick of the story ----------
{
  const step = sceneTick;
  sceneTick = dt => {
    step(dt);
    if (!QUEST.on || SCENES.place !== PLACE) return;
    benchTick(dt);
    pawnTick();
    wayTick(dt);
    berthTick();
    seatTick(dt);
  };
}

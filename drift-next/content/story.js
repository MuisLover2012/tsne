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
  pawn: {
    man: "The man in the hood says the Exchange in the Well has a gun.",
    keeper: "Brakka says: ask Tamo, at the Exchange in the Well. He sells guns.",
    kesh: "Kesh says Tamo sells a gun, at the Exchange in the Well.",
    hale: "Tamo has a gun, at the Exchange in the Well.",
    sethe: "Tamo has a gun, at the Exchange in the Well. It used to be Sethe's.",
    eyes: "Tamo has a gun, at the Exchange in the Well.",
  },
  price: { eyes: "PAY. Tamo wants thirty cells for the gun. I can sell him things." },
  poker: { eyes: "PAY. I can win cells at Kesh's card table, in the bar." },
  secret: { eyes: "PRESS HIM. Tamo tells the guards who sells him what. He won't want people to hear that." },
  back: { eyes: "SNEAK. When Tamo's kettle sings he goes to the back room. Then nobody watches the counter." },
};
const storyKnown = () => Object.keys(GUN_NOTES).filter(k => fact("story.knows." + k));
const noteOf = k => { const N = GUN_NOTES[k]; return N[fact("story.knows." + k)] || N.eyes || Object.values(N)[0]; }; // prettier-ignore
addJob("hood", {
  name: "The man in the hood",
  notes: [
    [() => !!fact("row.job"), "Hob knows a man who needs a runner nobody would miss. He sits in the corner of the Dry Cell, at the bottom of the Well."],
    [() => fact("story.hobPaid"), "He paid Hob to find me. Half before, half when I'm gone."],
    [() => fact("story.share") > 0, "Hob owes me a share of it, when I'm back."],
    [() => fact("story.gunWanted"), "He won't go into the lane with somebody unarmed. He told me about the one who was with him before me."],
    [() => fact("story.coming"), "He carries the package himself, and he comes along. I'm not bringing a box. I'm bringing him."],
    [() => fact("story.why"), "Forty people in a room decide who gets warm. He wants to put that thing on their table."],
    [() => fact("story.shipPaid"), "The ship at Berth 4 was paid for. Not by him, and not by me."],
    [() => fact("story.hobShip"), "The mark on the ship's paper was Hob's. He never said a word about it."],
  ],
  ends: {},
  places: {},
});
addJob("gun", {
  name: "A gun",
  notes: [[() => fact("story.gunWanted"), "He won't go without a gun. I have to get one."], [() => !!fact("heist.again") && !fact("story.gunShown"), "The guards took my gun, and sold it to Tamo."], ...Object.keys(GUN_NOTES).map(k => [() => !!fact("story.knows." + k), () => noteOf(k)])],
  ends: { shown: "It lay on his table. He gave it back." },
  places: {},
});

// ---------- asking around: three people, one short talk each. Brakka says where, Kesh how to win the money, Hale what Tamo doesn't want known ----------
// are you looking for one?
const gunAsk = () => !!fact("story.gunWanted") && !fact("story.gunShown") && !storyGun();
const asked = id => () => factSet("story.asked." + id, true);
// Brakka (her talk: content/bar-life.js)
const gunKeeper = back => ({
  gun: { run: () => (asked("keeper")(), storyKnow("pawn", "keeper")), say: ["Not from me. Ask Tamo, at the Exchange. He trades in everything.", "Out of this door, and across the Well."], opts: back },
}); // prettier-ignore
// Kesh, at his table
const gunKesh = no => ({
  gun: { run: () => (asked("kesh")(), storyKnow("pawn", "kesh"), storyKnow("poker", "kesh")), say: ["Tamo has one, at the Exchange. He wants thirty cells for it.", "You can win thirty cells here. Sit down with me."], opts: [no] },
}); // prettier-ignore
// Hale, on the floor by the stair in the Well
function askHale() {
  const them = [
    ["What did he do to you?", "why", null, { need: () => !fact("story.asked.hale") }],
    ["Thank you", null],
  ];
  jobTalk("hale", "a", {
    a: { say: ["I'm Hale. I flew with a good crew once. Tamo finished us."], opts: [["What did he do?", "why"], ["Not now", null]] },
    why: { run: () => (asked("hale")(), storyKnow("pawn", "hale"), storyKnow("secret", "hale")), say: ["We sold him some things. He told the guards who we were.", "He still does that, with everybody. Tell him you know. He'll be afraid."], opts: them },
  }); // prettier-ignore
}
change("well", () => true, () => PLACE.uses.unshift({ name: "Hale", at: () => (choiceWho("hale") ? choiceWho("hale").neck.p : [0, -50, 0]), near: 2.3, say: () => (!gunAsk() || fact("story.asked.hale") || TALK.on || BODY.pose || !choiceWho("hale") || choiceWho("hale").hidden ? "" : "Ask about Tamo"), go: askHale })); // prettier-ignore

// ---------- or your own eyes: you walk into the shop ----------
function pawnTick() {
  if (PLACE.id === "well" && gunAsk() && !fact("story.knows.pawn") && !TALK.on && HEIST.place === PLACE && heistZone() === "shop") storyKnow("pawn", "eyes");
}
// where it is: Tamo's hatch; when the way down is yours, the shutter in his back room
function gunWay() {
  if (PLACE.id === "bar") return fact("story.knows.pawn") ? withWay() : choiceWho("keeper") ? choiceWho("keeper").neck.p : withWay();
  if (PLACE.id === "berth-row") return val((spot("lift").call || {}).at);
  if (PLACE.id !== "well") return null;
  if (fact("tamo.won") && !fact("tamo.up")) return [11.7, 1.3, -14.6];
  return [PAWN.hatch, 1.4, PAWN.cage];
}
// the task, in plain words: what to do next, and after the chain has jammed the ways you know
function gunTask() {
  if (fact("tamo.won") && !fact("tamo.up")) return fact("tamo.won") === "stolen" ? "Take the lift down from Tamo's back room, and free your gun" : "Follow Tamo to his back room";
  const n = `${QUEST.cells || "none"}`;
  if (fact("tamo.up")) return `Tamo has your gun again. He wants 30 cells, you have ${n}`;
  if (!fact("story.knows.pawn")) return "Get a gun. Ask Brakka in the bar who sells one";
  if (!fact("tamo.asked")) return "Get a gun: ask Tamo, at the Exchange in the Well";
  if (!fact("tamo.jam")) return TAMO.step === "run" ? "The chain brings your gun up. Wait at the counter" : "Pull the lever on Tamo's counter, to bring the gun up";
  const ways = [`pay Tamo 30 cells (you have ${n})`];
  if (fact("story.knows.secret")) ways.push("tell him you know his secret");
  if (fact("story.knows.back")) ways.push("slip past when his kettle sings");
  if (!fact("story.knows.secret") && fact("tamo.other")) ways.push("ask Hale, by the stair, about him");
  return `Get down to the gun: ${ways.length > 1 ? ways.slice(0, -1).join(", ") + ", or " + ways.at(-1) : ways[0]}`;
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
const layAt = () => { const t = PLACE.story.man.table; return [t[0] - 0.02, t[1] + 0.02, t[2] + 0.29]; }; // prettier-ignore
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
};
const PACK_AT = [0, 0.27, -0.235];
function packOn() {
  const m = choiceWho("man");
  if (!WITH.on || !fact("story.packed") || !m || !["bar", "well", "docks", "lane"].includes(PLACE.id)) return;
  let it = SCENES.items.hispack;
  if (!it) it = itemMake({ name: "hispack", kind: "hispack", at: [m.pos[0], 1.2, m.pos[2]] });
  if (it.on !== m) itemWear(it, m, PACK_AT);
}
// he gets up first, takes it from the table with both hands and has it on his back before you stand; the room sees it
function manShoulders() {
  const s = PLACE.story.man.seat,
    P = () => SCENES.items.parcel,
    look = id => { const p = choiceWho(id); if (p && !p.hidden && !(CARDS.on && id !== "keeper")) mindGlance(p, choiceWho("man").head_, 5); }; // prettier-ignore
  for (const [t, id] of [[1.6, "keeper"], [2.1, "b2"], [2.5, "b1"], [2.9, "kesh"], [3.2, "imre"], [3.6, "vash"]]) worldAfter(t, () => PLACE.id === "bar" && look(id)); // prettier-ignore
  worldAfter(5.2, () => PLACE.id === "bar" && choiceWho("keeper") && say(choiceWho("keeper"), "That's the first time I've seen the other side of him.", 3));
  actorRun("man", [["wait", 0.4], ["set", "leanWant", 0.1], ["all", ["rest", 0, 0.5], ["rest", 1, 0.5]], ["stand"], ["look", () => P().F.p], ["set", "leanWant", 0.4], ["grab", 1, "parcel", 0.8], ["set", "leanWant", 0], ["sfx", "cloth", 0.8], ["hold", 1, [-0.24, 0.42, 0.2], [0.1, 0.6, 0.7], [1, 0, 0], 0.6, 0.3], ["stow", 1, "parcel"], ["call", () => (factSet("story.packed", true), packOn())], ["hold", 1, [-0.12, 0.28, 0.2], [0.5, 0.7, 0.2], [0, 0, -1], 0.5, 0.7], ["sfx", "cloth", 0.6], ["look", [2.1, 1.5, 9]], ["wait", 0.5], ["rest", 1, 0.6], ["look", "you"], ["walk", [[s.x + 0.36, s.z + 0.95]], 0.9, null], ["call", () => withJoin()]]); // prettier-ignore
}

// ---------- on the way ----------
// what he says where, by what you did (asked as he comes into the place)
const STORY_SHOWS = {
  well: () =>
    [
      { at: [6.6, 2.4], r: 3, say: { friend: "He's waving at you. The pawnbroker. He's grey all over, like somebody forgot to dust him.", caught: "There were three of them by that awning when I came down. Now it's two, and they don't talk." }[fact("pledge.tamo") === "helped" ? "friend" : fact("pledge.sethe")] || { stolen: "That's the pawnshop, over there. Don't look at it.", force: "Somebody is sweeping glass in the pawnshop. ...You did that.", blackmail: "Tamo is watching you go. What did you say to him?" }[fact("story.gunHow")], secs: 3.2 }, // prettier-ignore
      { at: [11.5, 1.7], r: 3, say: "I came down here once to give a speech. They'd swept the floor for it.", secs: 3.6 },
      { at: [17.5, 0.2], r: 3, say: fact("story.noorTold") ? "That woman up there is pointing at us. Did you talk to her?" : fact("row.putOut") === "ilse" && !fact("row.ilseHelped") ? "There's an old woman on the floor back there. She knows your name." : "Nobody looks at me. It's very restful.", secs: 3.4 }, // prettier-ignore
      { at: [20.6, -1.4], r: 3, see: [32, 1.4, -3.15], say: "That door. It goes to the docks.", secs: 3 },
    ].filter(q => q.say),
};
const IDLE_SAY = ["Is this where you think, or where you're lost?", "It ticks faster when we stand still.", "I can wait. I'm only saying that others can't."];
const WALKED = { still: 0, n: 0, use: null };
function wayTick(dt) {
  if (!WITH.on || !WITH.up || !["well", "docks"].includes(PLACE.id)) return;
  packOn();
  WALKED.still = len2(BODY.vx, BODY.vz) > 0.2 || TALK.on ? 0 : WALKED.still + dt;
  if (WALKED.still > 14 && WALKED.n < IDLE_SAY.length && !HUD.bubbles.length) ((WALKED.still = 0), say(choiceWho("man"), IDLE_SAY[WALKED.n++], 3));
}
const walkRow = () => ({ at: () => (choiceWho("man") ? choiceWho("man").neck.p : [0, -50, 0]), near: 2, say: () => (WITH.on && WITH.up && !TALK.on && !choiceWho("man").hidden && QUEST.step === "docks" ? "Talk to him" : ""), go: manWalkTalk }); // prettier-ignore
change("well", () => true, () => PLACE.uses.push(walkRow())); // prettier-ignore

// ---------- Berth 4: the ship is paid for, and neither of you did it ----------
Object.assign(FOLK, {
  berthhand: { voice: "woman", name: "Berth hand", look: { h: 1.7, fat: 0.35, broad: 1.02, fem: true, build: 1, skin: 3, hair: [0.4, 0.38, 0.36], style: "bun", chin: "square", nose: "broad", old: true, top: "vest", suit: DYE.teal, under: DYE.ash, patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, wraps: true, knees: true }, lines: null }, // prettier-ignore
});
lifeMore("docks", () => ({
  people: [{ id: "berthhand", ...FOLK.berthhand, x: -5.1, z: 9.7, yaw: 2.4, stance: { width: 0.14, toe: 0.15 } }],
  scenes: { berthhand: { auto: true, loop: true, acts: { berthhand: [["look", [-3.3, 1.2, 3]], ["all", ["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]], ["wait", 5], ["look", [-20, 1.4, 12.6]], ["wait", 4]] } } }, // prettier-ignore
}));
function berthTalk() {
  const m = choiceWho("man"),
    h = choiceWho("berthhand"),
    he = () => ((TALK.person = m), bodyGaze(m.head, 2.2, 0, -0.32, 3.2)),
    her = () => ((TALK.person = h), bodyGaze(h.head, 2.2, 0, -0.32, 3.2)),
    counts = fact("story.hobPaid") || isFrom("guard") || isFrom("thief"),
    asks = [
      askOnce("who", "Paid by who?", "who"),
      askOnce("mark", "Show me the mark", "mark", null, { need: () => PUT_ONCE.has("who") }),
      askOnce("holds", "Does she hold air?", "holds"),
      ["Then we're going aboard", "go"],
    ];
  PUT_ONCE.clear();
  factSet("story.shipPaid", true);
  delete SCENES.actors.berthhand;
  for (const i of [0, 1]) armRest(h, i, 0.6);
  h.face = Math.atan2(BODY.z - h.pos[2], BODY.x - h.pos[0]);
  personLook(h, "you");
  personLook(m, h.head_);
  talkOpen(h, {
    start: "a",
    nodes: {
      a: { say: ["Berth 4? At last. She's fuelled, she's warm, and she's paid for."], next: "him" },
      him: { run: he, say: ["Paid. ...That was you?"], next: "you" },
      you: { run: her, say: ["You two should talk more."], opts: [["Not me. I thought it was you", "notme"], ["Of course it was", "lied", () => withJudge(0)], ...asks] },
      notme: { run: he, say: ["I had a paper with a number on it. No ship. No name.", "I don't like presents."], next: "back" },
      lied: { run: he, say: ["You can't pay for a cup."], next: "back" },
      back: { run: her, say: ["Paid is paid. I don't ask cells where they've been."], opts: asks },
      who: { say: ["No name. Came down before the lamps, all in small cells, counted twice. Left a mark on the sheet."], opts: asks },
      mark: { say: ["There. Four strokes, and a line through them."], opts: [["That's how Hob counts rent", "hob", () => (factSet("story.hobShip", true), factSet("story.hobPaid", true)), { need: () => counts || !!fact("row.hob") }], ["Means nothing to me", "back2"]] },
      hob: { run: he, say: ["The rent man bought us a ship? With my cells?", "...Then he wants you back. Or he wants us both a long way off."], next: "back" },
      back2: { say: ["Nor to me. It's a mark."], opts: asks },
      holds: { say: ["She did this morning. She's old. She holds what she likes."], opts: asks },
      go: { say: ["Up the plank. Watch the sill, everybody trips on it once."] },
    },
  }, () => (personLook(h, null), personLook(m, null), sceneStart("berthhand"), (BERTH.done = true))); // prettier-ignore
}
const BERTH = { done: false, on: false };
change("docks", () => true, () => {
  BERTH.on = BERTH.done = false;
  PLACE.uses.push(walkRow(), { at: () => (choiceWho("berthhand") ? choiceWho("berthhand").neck.p : [0, -50, 0]), near: 2.4, say: () => (TALK.on || QUEST.step !== "docks" ? "" : "Talk"), go: berthTalk });
}); // prettier-ignore
function berthTick() {
  if (PLACE.id !== "docks" || QUEST.step !== "docks" || BERTH.on || TALK.on || !WITH.on || fact("story.shipPaid")) return;
  const h = choiceWho("berthhand"),
    m = MATE.p;
  if (!h || !m || len2(BODY.x - h.pos[0], BODY.z - h.pos[2]) > 2.7 || len2(m.pos[0] - BODY.x, m.pos[2] - BODY.z) > 3) return;
  BERTH.on = true;
  berthTalk();
}
// ---------- every tick of the story ----------
{
  const step = sceneTick;
  sceneTick = dt => {
    step(dt);
    if (!QUEST.on || SCENES.place !== PLACE) return;
    pawnTick();
    wayTick(dt);
    berthTick();
    seatTick(dt);
  };
}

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
  price: { eyes: () => `PAY. Tamo wants ${tamoCells().toLowerCase()} for the gun. I can sell him things.` },
  poker: { eyes: "PAY. Kesh, in the bar, lends cells. I can win some at his card table too." },
  secret: { eyes: () => (hasLetter() ? "PRESS HIM. I have a letter from another woman to Tamo. His wife mustn't see it." : "PRESS HIM. Tamo hides letters from another woman. They are in the pocket of a red coat, down in his store.") },
  back: { eyes: "SNEAK. The gun is in a locker, down the round stair behind Tamo. Only the people who work for him go there.", sethe: "SNEAK. The gun is in a locker, down the round stair behind Tamo. With an apron and a box I look like one of his people. Or Tamo has to leave his counter." },
};
const storyKnown = () => Object.keys(GUN_NOTES).filter(k => fact("story.knows." + k));
const noteOf = k => { const N = GUN_NOTES[k]; return val(N[fact("story.knows." + k)] || N.eyes || Object.values(N)[0]); }; // prettier-ignore
addJob("hood", {
  get name() { return fact("bar.manIn") || fact("story.gunWanted") ? "The man in the hood" : "Hob's man, in the bar"; }, // (you have not seen him yet)
  notes: [
    [() => !!fact("row.job"), "A man came aboard yesterday, looking for a runner who flies alone. Hob gave him my name. He pays well, but it's risky. We meet in the Dry Cell, the bar at the bottom of the Well."],
    [() => fact("story.hobPaid"), "He paid Hob ten cells to find me."],
    [() => fact("story.share") > 0, "Hob owes me a share of it, when I'm back."],
    [() => fact("story.gunWanted"), "He needs to get to another ship, quietly, with a case. 200 cells when we arrive. He won't say what is in the case, or who is after him."],
    [() => fact("story.gunWanted"), "He won't go out there unarmed. I need a gun first."],
    [() => fact("story.coming"), "He comes along on my ship, and the case stays with him. She lies at Berth 4, at the docks."],
  ],
  ends: {},
  places: {},
});
addJob("gun", {
  name: "A gun",
  notes: [[() => fact("story.gunWanted"), "He won't go without a gun. I have to get one."], [() => !!fact("heist.again") && !fact("story.gunShown"), () => (fact("heist.again") === "lost" ? "My gun is back at Tamo's." : "The guards took my gun, and sold it to Tamo.")], ...Object.keys(GUN_NOTES).map(k => [() => !!fact("story.knows." + k), () => noteOf(k)])],
  ends: { shown: "It lay on his table. He gave it back." },
  places: {},
});

// ---------- asking around: three people, one short talk each. Brakka says where, Kesh how to win the money, Hale what Tamo hides from his wife ----------
// are you looking for one?
const gunAsk = () => !!fact("story.gunWanted") && !fact("story.gunShown") && !storyGun();
const asked = id => () => factSet("story.asked." + id, true);
// Brakka (her talk: content/bar-life.js)
const gunKeeper = back => ({
  gun: { run: () => (asked("keeper")(), storyKnow("pawn", "keeper")), say: ["Not from me. Ask Tamo, at the Exchange. He trades in everything.", "Out of this door, and across the Well."], opts: back },
}); // prettier-ignore
// Kesh, at his table
const gunKesh = no => ({
  gun: { run: () => (asked("kesh")(), storyKnow("pawn", "kesh"), storyKnow("poker", "kesh")), say: ["Tamo has one, at the Exchange. He wants a lot of cells for it.", "I lend cells. Or win some from me, at cards."], opts: [...keshGunLoan(), no] },
}); // prettier-ignore
// Hale, on the floor by the stair in the Well
function askHale() {
  const them = [
    ["Where are they?", "where"],
    ["Thank you", null],
  ];
  jobTalk("hale", "a", {
    a: { say: ["I'm Hale. I worked in Tamo's store, until I knew too much."], opts: [["What did you know?", "why"], ["Not now", null]] },
    why: { run: () => (asked("hale")(), storyKnow("pawn", "hale"), storyKnow("secret", "hale")), say: ["He has another woman. She writes him letters.", "His wife works in the same shop. He'd give you anything to keep her from reading one."], opts: them },
    where: { say: ["Down in his store, in the last row of coats. A red one. He thinks nobody looks in the pockets."], opts: [["Thank you", null]] },
  }); // prettier-ignore
}
change("well", () => true, () => PLACE.uses.unshift({ name: "Hale", at: () => (choiceWho("hale") ? choiceWho("hale").neck.p : [0, -50, 0]), near: 2.3, say: () => (!gunAsk() || fact("story.asked.hale") || TALK.on || BODY.pose || !choiceWho("hale") || choiceWho("hale").hidden ? "" : "Ask about Tamo"), go: askHale })); // prettier-ignore

// ---------- or your own eyes: you walk into the shop ----------
function pawnTick() {
  if (PLACE.id === "well" && gunAsk() && !fact("story.knows.pawn") && !TALK.on && HEIST.place === PLACE && ["hall", "west"].includes(heistZone())) storyKnow("pawn", "eyes");
}
// where it is: at Tamo's counter
function gunWay() {
  if (PLACE.id === "bar") return fact("story.knows.pawn") ? withWay() : choiceWho("keeper") ? choiceWho("keeper").neck.p : withWay();
  if (PLACE.id === "berth-row") return val((spot("lift").call || {}).at);
  if (PLACE.id !== "well") return null;
  // behind his counter, once you know what is down there: the low gate of the round stair
  if (BODY.y < -0.5) return null;
  // too dear, and you know no other way yet: the old man who knows him
  const hale = fact("tamo.asked") && !fact("tamo.won") && QUEST.cells < tamoPrice() && !fact("story.knows.secret") && choiceWho("hale");
  if (hale && !hale.hidden) return hale.neck.p;
  if (!HEIST.said.no && (fact("story.knows.back") || fact("story.knows.secret")) && BODY.z < -14 && BODY.x > 17) return [22.3, 1, -19.2];
  // himself, wherever he stands
  const p = choiceWho("tamo");
  return p && !p.hidden ? p.neck.p : [PAWN.hatch, 1.4, PAWN.cage];
}
// the task, in plain words: what to do next, and once he has told you his price the ways you know
function gunTask() {
  if (fact("tamo.won") && !fact("tamo.up")) return "Wait at Tamo's counter. Your gun is coming up";
  const n = `${QUEST.cells || "none"}`;
  if (fact("tamo.up")) return `Tamo has your gun again. He wants ${tamoPrice()} cells, you have ${n}`;
  if (!fact("story.knows.pawn")) return "Get a gun. Ask Brakka in the bar who sells one";
  if (!fact("tamo.asked")) return PLACE.id === "bar" ? "Get a gun: leave the bar, and ask Tamo at the Exchange in the Well" : "Get a gun: ask Tamo, at the Exchange in the Well";
  const ways = [`pay Tamo ${tamoPrice()} cells (you have ${n}${QUEST.cells < tamoPrice() && !keshOwed() ? `, Kesh in the bar lends ${GUN_LOAN.gives}` : ""})`];
  if (fact("story.knows.secret")) ways.push(hasLetter() ? "show him the letter" : "find a letter in the red coat, down in his store");
  if (fact("story.knows.back")) ways.push("take it from the locker in his store");
  if (ways.length < 3 && !fact("story.knows.secret")) ways.push("ask old Hale, who sits by the big stair, what Tamo hides");
  return `Get the gun: ${ways.length > 1 ? ways.slice(0, -1).join(", ") + ", or " + ways.at(-1) : ways[0]}`;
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
const IDLE_SAY = ["Let's go on. Your ship, before they shut the docks.", "I don't like to stand still. Come."];
const IDLE_ABOARD = "Shut the door behind us, please."; // (he is in, and the hatch still stands open)
const WALKED = { still: 0, n: 0, use: null };
function wayTick(dt) {
  if (!WITH.on || !WITH.up || !["well", "docks"].includes(PLACE.id)) return;
  const inside = PLACE.id === "docks" && DOCKS.step !== "walk"; // (in there it comes off his back: manAboard)
  if (!inside) packOn();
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
    pawnTick();
    wayTick(dt);
    berthTick();
    seatTick(dt);
  };
}

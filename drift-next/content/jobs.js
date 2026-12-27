// ===== jobs: small jobs in Berth Row, the Well and the bar. You find them by seeing something; each has several ways and endings you see later =====
// A job is data: addJob(id, { name, ways: { id: how }, ends: { id: what came of it }, notes: [[when, line]], places: { place: { uses, settle, tick } } }).
//   facts   "job.ID" is how it ended (one of `ends`), "job.ID.way" how you did it; whatever else you found out is "job.ID.what"
//   notes   what you know, in your own words: a line is there as soon as its `when()` is true. Nothing else about them is kept
//   places  what a place gets when it opens: uses() gives rows for PLACE.uses, settle() stands everybody where the ending has them, tick(dt)
// People, things and boxes the jobs bring along come in by lifeAdd and boxesAdd, so no other file changes. JOURNAL.lines() is for the "tasks" page.
const JOBS = {},
  JOBNOW = { place: null, later: null, trail: [], n: 0, t: 0, follow: false, box: null };
const addJob = (id, d) => (JOBS[id] = { id, ...d });
// how did job `id` end ("" while it is open), and end it
const jobIs = id => fact("job." + id) || "";
function jobEnd(id, end, way) {
  if (jobIs(id)) return;
  factSet("job." + id + ".way", way);
  factSet("job." + id, end);
}
const JOURNAL = {
  // what you know: [{ name, done, text: [lines] }], open ones first
  lines: () =>
    Object.values(JOBS)
      .map(j => ({ id: j.id, name: j.name, done: !!jobIs(j.id), text: [...j.notes.filter(n => n[0]()).map(n => val(n[1])), ...(jobIs(j.id) ? [val(j.ends[jobIs(j.id)])] : [])] }))
      .filter(j => j.text.length)
      .sort((a, b) => a.done - b.done),
};
// ---------- small helpers ----------
const jobWho = id => PEOPLE.find(p => p.id === id && p.feet),
  jobThing = n => SCENES.items[n],
  jobCells = n => ((QUEST.cells += n), (QUEST.showCells = 4), sfx("cell", null, 0.6)),
  jobHas = id => typeof gearHas === "function" && typeof THINGS !== "undefined" && !!THINGS[id] && gearHas(id) > 0,
  jobGive = id => typeof gearGive === "function" && typeof THINGS !== "undefined" && THINGS[id] && gearGive(id, 1),
  jobTake = id => jobHas(id) && gearTake(id, 1),
  jobDone = id => !SCENES.actors[id] || !SCENES.actors[id].steps.length;
// can this person see you now: before them, near, nothing between
function jobSees(id, far = 7) {
  const p = jobWho(id);
  if (!p || p.hidden || p.shut) return false;
  const e = p.head(),
    x = BODY.x - e[0],
    z = BODY.z - e[2],
    l = len2(x, z) || 1;
  return l < far && (p.look_ === "you" || (x * Math.cos(p.yaw) + z * Math.sin(p.yaw)) / l > 0.25) && useSees([...e], USE_CAM.eye);
}
// would you see it if something changed at (x, z)?
function jobInView(x, z) {
  const dx = x - BODY.x,
    dz = z - BODY.z,
    l = len2(dx, dz) || 1;
  return l < 2.5 || (l < 34 && (dx * Math.cos(BODY.yaw) + dz * Math.sin(BODY.yaw)) / l > 0.3 && useSees(USE_CAM.eye, [x, BODY.y + 1.3, z]));
}
// do it as soon as you do not look at any of these spots (or have left the place: then `settle` does it)
const jobUnseen = (spots, then) => worldWhen(t => t > 1 && !TALK.on && !spots.some(s => jobInView(s[0], s[1])), then);
// talk with somebody: nodes as in 14-hud; they look at you while it lasts. `then` runs when it is over
function jobTalk(id, start, nodes, then) {
  const p = jobWho(id),
    was = p.look_;
  p.shut = false;
  p.dropWant = 0;
  p.lookBack = 0;
  personLook(p, "you");
  talkOpen(p, { start, nodes }, () => (personLook(p, was === "you" ? null : was), then && then()));
}
// give somebody new steps at once, whatever they were at
const jobAct = (id, steps, loop, then) => (delete SCENES.actors[id], actorRun(id, steps, loop, then));
// stand or seat somebody there now (only out of your sight)
function jobPut(id, x, z, yaw, seat, floor) {
  const p = jobWho(id);
  if (!p) return null;
  if (floor !== undefined && floor !== p.base) {
    p.base = p.at[1] = p.spot[1] = floor; // (up to another floor, all of them)
    for (const m of p.movers) m.at[1] = floor;
  }
  delete SCENES.actors[id];
  Object.assign(p, { hipY: BONE.hip * p.k + p.base, hidden: false, sitting: false, sit: 0, seat: null, leanWant: 0, twistWant: 0, tiltWant: 0, dropWant: 0, crouchWant: 0, shut: false, look_: null });
  for (const i of [0, 1]) (armRest(p, i, 0.05), (p.arms[i].t = 1));
  if (seat) {
    personSeated(p, seat);
    for (const i of [0, 1]) (armLap(p, i, 0.05), (p.arms[i].t = 1));
  } else personPlace(p, x, z, yaw);
  vset(p.pos, p.x, 0, p.z);
  return p;
}
const jobHide = id => {
  const p = jobWho(id);
  if (p) (delete SCENES.actors[id], (p.hidden = true));
};
// more people, things and scenes for a place that has its life already
function lifeAdd(place, add) {
  const make = LIFE[place];
  if (!make) return;
  addLife(place, S => {
    const L = make(S);
    for (const k of ["people", "items", "furniture"]) L[k] ||= [];
    add(L);
    return L;
  });
}
// more boxes, lamps and movers for a place: add(P) runs when it stands, before it is packed for drawing
function boxesAdd(place, add) {
  const make = PLACES[place];
  if (!make) return;
  addPlaceSteps(place, function* () {
    const P = make.steps ? yield* make.steps() : make();
    yield;
    add(P);
    return P;
  });
}
// a row for uses at a person's face; `far`: how near you must be
const jobFace = (id, words, go, far = 1.9) => ({ who: id, at: () => (jobWho(id) ? jobWho(id).neck.p : [0, -50, 0]), near: far, say: () => (jobWho(id) && !jobWho(id).hidden && !TALK.on ? val(words) : ""), go });
// your hand goes to a thing and it is yours: into your coat
function jobPocket(name, then) {
  const it = jobThing(name);
  itemPut(it, [...it.F.p], 0);
  handsGrab(1, it.m, true);
  sfx("pickup", null, 0.7);
  worldAfter(0.1, () => handTouch(1, { at: () => vec.add(USE_CAM.eye, [Math.cos(BODY.yaw) * 0.34, -0.42, Math.sin(BODY.yaw) * 0.34]), n: [0, 1, 0], form: "take" }, 0.5));
  worldAfter(0.7, () => ((HANDS.hold = null), (it.show = false), handFree(1), sfx("cloth", null, 0.5), then && then()));
}
const jobTouch = (name, up = 0.05) => () => ({ at: vec.add(jobThing(name).F.p, [0, up, 0]), n: [0, 1, 0], form: "take", hold: 0.05, s: 1 });
// a cup somebody left for you: drink it, once
const jobCup = (name, key, line) => ({
  at: () => (jobThing(name) ? jobThing(name).F.p : [0, -50, 0]),
  near: 1.8,
  say: () => (jobThing(name) && jobThing(name).show && !HANDS.hold && !fact(key) ? "Drink" : ""),
  touch: jobTouch(name),
  go: () => {
    const it = jobThing(name),
      at = [...it.F.p];
    factSet(key);
    handsGrab(1, it.m, true);
    worldAfter(0.12, () => handTouch(1, { at: () => vec.add(USE_CAM.eye, [Math.cos(BODY.yaw) * 0.33, -0.16, Math.sin(BODY.yaw) * 0.33]), n: [0, 1, 0], form: "take" }, 0.55));
    worldAfter(0.9, () => sfx("drip", null, 0.7));
    worldAfter(1.5, () => handTouch(1, { at: vec.add(at, [0, 0.05, 0]), n: [0, 1, 0], form: "take" }, 0.5));
    worldAfter(2.05, () => ((HANDS.hold = null), itemSet(it, at, 0), sfx("cell", at, 0.4), handFree(1), hudTell(line)));
  },
});
// ---------- the page of what you know (js/14b-ui.js) ----------
if (typeof uiPage === "function")
  uiPage("tasks", {
    tab: "What I know",
    title: "What I know",
    say: "",
    // what you are on comes first, in the words of the corner of your view; then everything else you know
    rows: () => [...(HUD.line ? [{ name: HUD.line, note: "Now", text: questMark() ? "You see the way at the edge of your view after a while." : "", go: () => playGo() }] : []), ...JOURNAL.lines().map(j => ({ name: j.name, note: j.done ? "Over" : "", off: j.done, text: j.text.join("<br><br>") }))],
    empty: "Nothing yet. Keep your eyes open.",
  });
// ---------- what you carry for them (js/38-gear.js) ----------
if (typeof addThing === "function") {
  addThing("venntin", { name: "Venn's tin", say: "Blue lid. It rattles: a few cells, and a lift ticket.", kind: "keepsake", worth: 3, grip: ["side", 0.05], make: m => ITEM_SHAPES.bluetin(m) });
  addThing("heskbox", { name: "Hesk's box", say: "Small, and much too heavy. It goes to the water kiosk.", kind: "keepsake", worth: 8, grip: ["both", 0.08, 0.06], make: m => ITEM_SHAPES.leadbox(m) });
}
Object.assign(HOLDS, {
  bluetin: { at: [0, 0.06, 0.02], y: [0, 0, 1], z: [0, 1, 0], curl: 0.15, grip: "palm" },
  leadbox: { at: [0, 0.06, 0.02], y: [0, 0, 1], z: [0, 1, 0], curl: 0.15, grip: "palm" },
});
const LEAD = { kind: "rubber", wear: 0.4 },
  LEAD_PALE = [0.74, 0.72, 0.7], // (lighter than lead is: it has to be found on a dark deck)
  LEAD_LID = [0.88, 0.86, 0.82];
Object.assign(ITEM_SHAPES, {
  // a flat tin with a blue lid, standing on zero
  bluetin: m => {
    m.box(-0.07, 0, -0.045, 0.07, 0.045, 0.045, [0.46, 0.44, 0.42], { wear: 1 });
    m.box(-0.074, 0.045, -0.049, 0.074, 0.06, 0.049, [0.16, 0.36, 0.58], { wear: 0.6 });
  },
  // a small lead box with two straps, standing on zero
  leadbox: m => {
    m.box(-0.085, 0, -0.06, 0.085, 0.085, 0.06, LEAD_PALE, LEAD);
    m.box(-0.092, 0.085, -0.067, 0.092, 0.112, 0.067, LEAD_LID, LEAD);
    for (const x of [-0.05, 0.03]) m.box(x, -0.001, -0.07, x + 0.02, 0.115, 0.07, [0.8, 0.42, 0.16], LEAD);
    m.box(-0.016, 0.07, 0.06, 0.012, 0.1, 0.074, [0.95, 0.7, 0.3], { wear: 0.4, glow: 0.04 }); // its brass catch
  },
  // the same one open: its lid beside it, a grey pea in the middle with a ring of light round it
  leadopen: m => {
    m.box(-0.085, 0, -0.06, 0.085, 0.02, 0.06, LEAD_PALE, LEAD);
    for (const [a, b, x, z] of [[-0.085, -0.06, -0.06, 0.06], [0.06, -0.06, 0.085, 0.06], [-0.06, -0.06, 0.06, -0.035], [-0.06, 0.035, 0.06, 0.06]]) m.box(a, 0.02, b, x, 0.085, z, LEAD_PALE, LEAD); // prettier-ignore
    m.box(-0.05, 0.02, -0.03, 0.05, 0.026, 0.03, [0.5, 0.85, 1], { glow: 0.8, noShadow: true });
    disc((...q) => m.box(...q), 0, 0, 0.021, 0.026, 0.064, [0.95, 0.9, 0.78], { wear: 0, glow: 0.06 }); // the pea
    m.box(0.12, 0, -0.067, 0.147, 0.134, 0.117, LEAD_LID, { ...LEAD, turn: [0, 0.2, 0] });
  },
});
FOLK.dena = { voice: "woman", name: "Dena", look: { h: 1.6, fat: -0.5, broad: 0.88, fem: true, build: 0, skin: 3, hair: [0.3, 0.28, 0.27], style: "bob", chin: "pointed", nose: "small", gaunt: 0.7, top: "coat", suit: DYE.umber, patch: DYE.ash, under: DYE.bone, dark: DYE.mud, side: 1, scarf: DYE.rust } }; // prettier-ignore
addMind("tarn", { greed: 70, pride: 60, nerve: 55, temper: 60, loyal: 35 });
addMind("venn", { greed: 30, pride: 40, nerve: 25, loyal: 65, ties: ["tarn"] });
addMind("odd", { greed: 10, nerve: 40, loyal: 90 });
addMind("w1", { greed: 45, temper: 60, loyal: 55, ties: ["w2", "w3"] });
addMind("tess", { greed: 40, pride: 55, nerve: 65, loyal: 70, ties: ["hesk"] });
addMind("hesk", { greed: 60, pride: 70, nerve: 60, loyal: 55, ties: ["tess", "pell"] });
addMind("pell", { greed: 55, nerve: 25, loyal: 35, ties: ["hesk"] });
const JPI = Math.PI,
  JARMS = [["hold", 1, [0.078, 0.145, 0.262], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3], ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3]], // folded
  JFREE = [["rest", 0, 0.6], ["rest", 1, 0.6]],
  jobFlap = i => ["hold", i, [i ? -0.34 : 0.34, 0.24, 0.26], [i ? -0.5 : 0.5, 0.2, 0.8], [0, 1, 0], 0.35, 0.15]; // a hand thrown out

// =====================================================================================================================
// 1. The shove at N5: Tarn puts Venn out of the berth
// =====================================================================================================================
const N5 = {
  floor: { x: 28.72, z: 0.31, h: 0.06, yaw: JPI / 2 }, // where Venn sleeps when nobody does anything: on the deck, back to the wall
  bed: { x: 31.98, z: -3.7, h: 0.49, yaw: JPI },
  bag: [28.24, 0.335, 0.5],
  bagIn: [31.5, 0.335, -2.75],
  tin: [32.35, 0.5, -3.05],
  out: [33.0, 0.62],
};
// Tarn in the berth: looks out at the hall a while, then has his back to it and goes through the locker
const tarnIdle = [["all", ...JFREE], ["walk", [[30, -2.1]], 0.7, JPI / 2], ["look", null], ["wait", 7], ["walk", [[29.75, -1.75]], 0.6, JPI], ["look", [28.9, 1.1, -1.7]], ["set", "leanWant", 0.16], ["wait", 9], ["set", "leanWant", 0]];
const tarnSulks = [["look", null], ["all", ...JARMS], ["wait", 6], ["look", [30, 1.4, 0]], ["wait", 4]];
const vennFloor = [["set", "dropWant", 0.15], ["look", null], ["wait", 5], ["set", "dropWant", 0.6], ["set", "shut", true], ["wait", 12], ["set", "shut", false], ["set", "dropWant", 0.1], ["look", "you"], ["wait", 2]];
const vennBed = [["look", [30, 1, 0]], ["wait", 4], ["look", null], ["wait", 6]];
const vennBagArm = ["hold", 0, [0.27, -0.02, 0.1], [0, -1, 0.1], [-1, 0, 0], 0.6, 0.7];
// Venn goes back in with the bag and sits on the bed
function vennIn(wait = 0) {
  const v = jobWho("venn");
  jobAct("venn", [["set", "shut", false], ["set", "dropWant", 0], ["look", "you"], ["wait", wait], ...(v.sitting ? [["stand"], ["look", N5.bag], ["set", "crouchWant", 0.9], ["set", "leanWant", 0.35], ["wait", 0.4], ["grab", 0, "bag", 0.8], ["set", "crouchWant", 0], ["set", "leanWant", 0], vennBagArm] : []), ["look", null], ["walk", [[29.75, 0.95], [30, 0.4], [30.1, -1.0], [31.15, -2.6]], 0.85, 0.2], ["look", N5.bagIn], ["set", "crouchWant", 0.9], ["set", "leanWant", 0.3], ["put", 0, "bag", N5.bagIn, 0.4, 0.8], ["set", "crouchWant", 0], ["set", "leanWant", 0], ["rest", 0, 0.5], ["sit", N5.bed], ["look", "you"], ["wait", 1], ["say", "Still warm. Thank you.", 2.2], ["wait", 2]], false, () => jobAct("venn", vennBed, true)); // prettier-ignore
}
// Tarn goes out and stands down the hall
const tarnOut = say => jobAct("tarn", [["look", "you"], ["set", "leanWant", 0], ["say", say, 2.4], ["wait", 1.4], ["look", null], ["walk", [[30, -0.6], [30.2, 0.75], [32.6, 1.0], N5.out], 1.05, JPI / 2]], false, () => jobAct("tarn", tarnSulks, true));
function tarnTalk() {
  const early = !jobWho("venn").gone,
    no = ["Nothing", null],
    pay = way => () => (jobCells(-4), mindDid("paid", "tarn"), jobEnd("shove", "in", way)),
    ways = [
      ["Here. Four cells. He stays", "fine", pay("pay"), { need: () => QUEST.cells >= 4 }],
      ["He can't earn it out in the hall. Let him sleep and work", null, () => (JOBNOW.said = mindPush("tarn", "gain", { hard: 60 }) ? "talked" : "nothing"), { need: () => mindOpen("tarn") }],
      ["Out of the door. Now", null, () => (JOBNOW.said = mindPush("tarn", "threat") ? "talked" : "orwhat")],
      ["The rounds start early tonight. No trouble in a doorway", "rounds", () => jobEnd("shove", "in", "guard"), { need: () => isFrom("guard"), tag: "Guard" }],
      ["My old crew needs a back tomorrow. I'll send him", "crew", () => jobEnd("shove", "in", "hauler"), { need: () => isFrom("hauler"), tag: "Hauler" }],
      ["The Drift gave one roof for the two of you", "choir", () => jobEnd("shove", "in", "choir"), { need: () => isFrom("choir"), tag: "Choir" }],
    ],
    bed = ["And if I take the berth?", "price"];
  jobTalk(
    "tarn",
    JOBNOW.said || (mindKnows("tarn", "caught") ? "caught" : "hello"),
    {
      hello: { say: [early ? "This is between me and him." : "You want something?", "He owes six cells. He eats for two and works for none."], opts: [...ways, bed, no] },
      caught: { say: ["Hands in your pockets. What?"], opts: [...ways, bed, no] },
      nothing: { say: ["Heard that one. From him."], opts: [...ways.filter(w => w !== ways[1]), bed, no] },
      orwhat: { say: ["Or what? There's one of you."], opts: [...ways.filter(w => w !== ways[2]), bed, no] },
      talked: { say: ["...One week. Then I carry the bed out with him in it."], run: () => jobEnd("shove", "in", "talk") },
      fine: { say: ["Four. All right. Four buys him a month of me saying nothing."] },
      rounds: { say: ["You people. Fine. He can stand inside then."] },
      crew: { say: ["Paid work? Him?", "If he comes back with cells, he has a bed."] },
      choir: { say: ["Don't sing at me.", "...One roof. Fine. One roof."] },
      price: {
        say: ["The berth? Four cells and it's yours. I've a brother in the next row.", "What you do with him is your problem then."],
        opts: [["Four cells. Give me the key", "sold", () => (jobCells(-4), jobEnd("shove", "mine", "bought")), { need: () => QUEST.cells >= 4 }], ["Not now", null]],
      },
      sold: { say: ["Pleasure. The heater kicks. So does he, in his sleep."] },
    },
    () => {
      const next = JOBNOW.said;
      JOBNOW.said = null;
      if (next && !jobIs("shove") && next !== "again") return ((JOBNOW.said = next), worldAfter(0.02, tarnTalk));
      if (jobIs("shove") === "in") shoveIn();
      if (jobIs("shove") === "mine") tarnOut("Mind the drip.");
    },
  );
}
// he may stay: Tarn makes room, Venn goes in (or never went out)
function shoveIn() {
  SCENES.flags = { ...SCENES.flags, venn1: 0, shoved: 0, thrown: 0, told: 0 };
  jobAct("tarn", [["set", "leanWant", 0], ["rest", 1, 0.5], ["walk", [[29.7, -2.6]], 0.7, 0.4]], false, () => jobAct("tarn", [["look", null], ["all", ...JARMS], ["wait", 8], ["look", () => jobWho("venn").neck.p], ["wait", 3]], true));
  const v = jobWho("venn");
  if (jobThing("bag").by === jobWho("tarn")) itemPut(jobThing("bag"), [29.4, 0.335, -1.9], 0.3);
  if (v.gone) return vennIn(0.8);
  jobAct("venn", [["set", "twistWant", 0], ["all", ...JFREE], ["look", "you"], ["wait", 0.6], ["say", "I'll be quiet. You won't know I'm here.", 2.4], ["wait", 1.6], ["look", null], ["walk", [[31.1, -2.4]], 0.8, null], ["sit", N5.bed]], false, () => jobAct("venn", vennBed, true));
}
// Hob comes down the row with his board and Tarn goes
function hobAtN5() {
  const hob = jobWho("hob");
  mindFeel("tarn", { anger: 40, trust: -30 });
  jobAct("hob", [["set", "leanWant", 0], ["look", null], ["walk", [[30.35, 1.05]], 1.15, -JPI / 2], ["look", () => jobWho("tarn").neck.p], ["say", "Tarn. Whose name's on this door? Not yours.", 3], ["wait", 2.6], ["call", () => (tarnOut("I paid for that light. I paid for all of it."), worldAfter(5, () => vennIn(0.2)))], ["walk", [[29.0, 1.5]], 0.7, -0.6], ["wait", 6], ["say", "Paper's paper.", 1.8], ["wait", 2]], false, () => sceneStart("hobround")); // prettier-ignore
  return hob;
}
function vennTalk() {
  const end = jobIs("shove"),
    has = fact("job.shove.tin") === "have",
    bye = ["Rest", null],
    ask = [
      ["How can he put you out?", "paper", () => factSet("job.shove.paper")],
      ["Did you leave anything in there?", "tin", () => fact("job.shove.tin") || factSet("job.shove.tin", "told")],
    ];
  if (end === "in" || end === "tarnout") return jobTalk("venn", "a", { a: { say: [{ pay: "Four cells. I'll find them. I will.", guard: "He thinks you still wear the coat.", hauler: "I start tomorrow. My back already knows.", gift: "I sleep in a bed that's yours. Tell me if I snore.", choir: "He's humming now. I don't know if that's better.", told: "He stands out there and looks at my door. I sleep fine." }[fact("job.shove.way")] || "He even left me the good end of the bed."] } });
  if (vennAsks()) return vennAsked();
  if (end === "lent") return jobTalk("venn", "a", { a: { say: fact("job.shove.thanked") ? ["Quiet up here. I'd forgotten quiet."] : ["You're back. I'm up, I'm up.", "Somebody knocked twice. I said nobody lives here."], opts: [["Stay. I've a ship to sleep on", "stay"], ["Good that you slept", null]], run: () => factSet("job.shove.thanked") }, stay: { say: ["...Then I'll oil your door. It screams."] } });
  if (end === "mine") return jobTalk("venn", "a", { a: { say: ["So it's your door now."], opts: [["It's your bed. Go in", "go", () => (factSet("job.shove", "in"), factSet("job.shove.way", "gift"))], ["The hall is warm enough", "cold", () => mindDid("insulted", "venn")]] }, go: { say: ["...You bought it. To do that?", "You're the worst landlord on this row."] }, cold: { say: ["No. It isn't."] } }, () => jobIs("shove") === "in" && vennIn()); // prettier-ignore
  jobTalk(
    "venn",
    has ? "back" : fact("job.shove.met") ? "again" : "a",
    {
      a: { say: ["Six cells. Nobody ever died of six cells.", "I'm fine here. It's only the draught."], opts: [...ask, bye], run: () => factSet("job.shove.met") },
      again: { say: ["Still here. The deck's softer than it looks."], opts: [...ask, bye] },
      paper: { say: ["He can't. It's my name on the berth. Hob has it written down.", "Tarn only shouts louder than paper."], opts: [ask[1], ["Then Hob should hear it", null], bye] },
      tin: { say: ["A tin. Blue lid, at the foot of the bed. It's what I had put by.", "With that I'd go down to the Well and never look at this door again."], opts: [ask[0], bye] },
      back: { say: ["That's my... he'll go mad.", "It's enough. I'm going down. Tonight.", "If you come through the Well, look for me."], run: () => (jobTake("venntin"), jobEnd("shove", "well", "tin")) },
    },
    () => jobIs("shove") === "well" && vennLeaves(),
  );
}
// ---- you walked on: he comes after you to the lift and asks you himself ----
const vennAsks = () => !jobIs("shove") && fact("job.shove.called") === "lift" && ["lift", "car"].includes(QUEST.step);
// once he is out in the hall with his bag and you are past him, on your way down
function vennRuns() {
  const v = jobWho("venn");
  if (fact("job.shove.called") || fact("job.shove.met") || jobIs("shove") || !v || !v.gone || v.sitting || !["lift", "car"].includes(QUEST.step) || BODY.x < 37 || TALK.on || jobThing("bag").by !== v || v.crouchWant > 0) return;
  factSet("job.shove.called", "lift");
  say(v, "Runner! Hold the lift!", 2.4);
  // (as far as you have got: beside the lift's door, never in it)
  jobAct("venn", [["set", "dropWant", 0], ["set", "leanWant", 0.12], ["look", null], ["walk", [[36, 2.2], [50.2, 2.2], [54.2, 0.8]], 2.1, 0.6], ["set", "leanWant", 0], ["look", "you"], ["say", "You're thirty-one. You're going down. Is somebody in your bed?", 3.6], ["wait", 9]], false, () => vennAsks() && !TALK.on && vennBack("...No. Of course.")); // prettier-ignore
}
// back up the hall: to his place on the deck, to your berth, or to his own door
function vennBack(words, then) {
  jobAct("venn", [["look", "you"], ...(words ? [["say", words, 2], ["wait", 1.4]] : []), ["look", null], ["walk", [[50.2, 2.2], [36, 2.2], [29.6, 1.5], [28.3, 0.95]], 1.15, 1.2]], false, then || (() => vennDown())); // prettier-ignore
}
function vennDown() {
  jobAct("venn", [["look", N5.bag], ["set", "crouchWant", 0.9], ["set", "leanWant", 0.35], ["put", 0, "bag", N5.bag, 0.4, 0.9], ["set", "crouchWant", 0], ["set", "leanWant", 0], ["rest", 0, 0.5], ["look", null], ["sit", N5.floor]], false, () => jobAct("venn", vennFloor, true));
}
const VENN31 = { x: 15.3, z: 7.0, h: 0.48, yaw: JPI }; // your bed, and where his bag then stands
function vennAsked() {
  const mine = !["locked", "given"].includes(fact("row.berth"));
  let then = () => vennBack("");
  jobTalk("venn", "a", {
    a: {
      say: ["I only need to lie down before the next watch. An hour. Two."],
      opts: [
        ["It's empty till I'm back. Go and lie down", "lent", () => (jobEnd("shove", "lent", "bed"), factSet("row.berthLent"), mindDid("helped", "venn"), (then = () => vennBack("", vennHome))), { need: () => mine }],
        ["I've no bed either, since this morning", "none", null, { need: () => !mine }],
        ["Whose name is on yours? Hob is up there with the paper", "paper", () => (factSet("job.shove.paper"), jobEnd("shove", "tarnout", "told"), (then = () => vennBack("", hobAtN5)))],
        ["I'm late. I'm sorry", "late"],
      ],
    },
    lent: { say: ["...You don't know me. You know I snore.", "I'll leave it as I found it."] },
    none: { say: ["You too? What a morning for this row."] },
    paper: { say: ["Mine. It's mine!", "He'll hate me for it. Tarn. He'll hate you more."] },
    late: { say: ["Everybody's late. Go on, it's waiting for you."] },
  }, () => (factSet("job.shove.called", "asked"), factSet("job.shove.met"), then())); // prettier-ignore
}
// into thirty-one, the bag by the bed, and down on it
function vennHome() {
  const D = spot("doorCell"), z = D.at[2], s = Math.sign(VENN31.z - z) || 1; // prettier-ignore
  jobAct("venn", [["walk", [[D.shut, 2.4], [D.shut, z - s * 0.9]], 1.1, (s * JPI) / 2], ["call", () => doorSet(D, true)], ["wait", 0.9], ["walk", [[D.shut, z + s * 0.9], [14.4, 6.2]], 0.9, 0], ["call", () => doorSet(D, false)], ["look", null]], false, vennAbed); // prettier-ignore
}
function vennAbed() {
  jobPut("venn", 0, 0, 0, VENN31);
  const bag = jobThing("bag");
  if (bag.by) ((bag.by.arms[bag.arm].holding = null), (bag.by = null));
  (itemSet(bag, [14.9, 0.34, 7.75], 0.4), (bag.settle = 1), (bag.show = true));
  jobAct("venn", vennBed31, true);
}
const vennBed31 = [["set", "dropWant", 0.35], ["look", null], ["wait", 9], ["set", "dropWant", 0.05], ["look", "you"], ["wait", 3], ["look", null]];
// Venn takes the bag and walks to the lift
function vennLeaves() {
  jobAct("venn", [["set", "shut", false], ["set", "dropWant", 0], ["stand"], ["look", N5.bag], ["set", "crouchWant", 0.9], ["set", "leanWant", 0.35], ["wait", 0.4], ["grab", 0, "bag", 0.8], ["set", "crouchWant", 0], ["set", "leanWant", 0], vennBagArm, ["look", "you"], ["hold", 1, [-0.3, 0.46, 0.2], [-0.1, 1, 0.2], [0, 0, 1], 0.4, 0.1], ["wait", 0.8], ["rest", 1, 0.5], ["look", null], ["walk", [[29, 1.5], [36, 2.2], [50.2, 2.2], [55, 1.2]], 1.15, 0]], false, () => jobUnseen([[55, 1.2]], () => (jobHide("venn"), (jobThing("bag").show = false)))); // prettier-ignore
}
// the tin on the bed: yours if Tarn does not look (a thief's hand is quick enough while he does)
function tinTake() {
  const quick = isFrom("thief") && len2(jobWho("tarn").pos[0] - BODY.x, jobWho("tarn").pos[2] - BODY.z) > 0.8;
  if (!jobIs("shove") && jobSees("tarn", 5) && !quick) {
    mindDid("caught", "tarn");
    return jobAct("tarn", [["look", "you"], ["face", Math.atan2(BODY.z - jobWho("tarn").z, BODY.x - jobWho("tarn").x)], ["hold", 1, [-0.12, 0.3, 0.44], [0.1, 0.1, 1], [0, -1, 0], 0.3, 0.7], ["say", "Leave that. It's mine till he pays.", 2.4], ["wait", 3.5], ["rest", 1, 0.5]], false, () => jobAct("tarn", tarnIdle, true));
  }
  factSet("job.shove.tin", "have");
  factSet("job.shove.quick", quick);
  jobPocket("venntin", () => (jobGive("venntin"), hudTell("A blue tin. It rattles")));
}
addJob("shove", {
  name: "The berth at 25",
  ways: { pay: "pay Tarn four cells", talk: "talk Tarn round", guard: "the rounds are early (guard)", hauler: "work with your old crew (hauler)", choir: "one roof (choir)", bought: "buy the berth yourself", gift: "buy it, and give it to Venn", tin: "get Venn's tin past Tarn", told: "tell Hob whose name is on the door", bed: "lend Venn your own bed" },
  ends: {
    in: () => (fact("job.shove.way") === "gift" ? "I bought the berth at 25 and gave Venn the bed. Tarn thinks I am a fool." : "Venn sleeps in a bed again. Tarn sleeps in the same room and does not look happy."),
    lent: "Venn sleeps in my bed till I am back. Tarn has the berth at 25 to himself.",
    mine: "The berth at 25 is mine. Venn still sleeps on the deck in front of it.",
    well: "Venn took the lift down with a bag and a tin. The bed at 25 is Tarn's now, all of it.",
    tarnout: "Hob read out his own paper, and Tarn went. He stands in the hall and looks at the door.",
  },
  notes: [
    [() => fact("job.shove.seen"), "Tarn threw Venn out of berth 25, and his bag after him. Six cells, he says."],
    [() => fact("job.shove.paper"), "It is Venn's name on that berth, not Tarn's. Hob has it on his board."],
    [() => fact("job.shove.tin"), "Venn left a tin with a blue lid at the foot of the bed. Tarn turns his back to go through the locker."],
  ],
  places: {
    "berth-row": {
      uses: () => [
        jobFace("tarn", () => (fact("job.shove.seen") && !jobWho("tarn").path && !fact("job.shove") ? (jobWho("venn").gone ? "Talk to Tarn" : "Step in") : jobIs("shove") && !jobWho("tarn").path ? "Talk" : ""), () => (jobIs("shove") ? say(jobWho("tarn"), { in: "One week. I count days.", mine: "Changed your mind? No refunds.", lent: "He sleeps in your bed? Then you feed him.", well: "Took his tin. I should have looked in it first.", tarnout: "You read other people's paper. I'll remember that." }[jobIs("shove")], 2.6) : tarnTalk()), 2.9), // prettier-ignore
        jobFace("venn", () => (jobWho("venn").gone && !jobWho("venn").path && jobIs("shove") !== "well" && (jobIs("shove") || jobWho("venn").sitting || vennAsks()) ? (jobWho("venn").shut ? "Wake Venn" : "Talk to Venn") : ""), vennTalk, 2.1),
        { at: () => jobThing("venntin").F.p, near: 1.9, name: "Tin", say: () => (jobThing("venntin").show && fact("job.shove.seen") && !fact("job.shove.quick") ? "Take the tin" : ""), touch: jobTouch("venntin"), go: tinTake },
        { at: () => (jobThing("tally") ? jobThing("tally").F.p : [0, -50, 0]), near: 2.1, say: () => (fact("job.shove.paper") && !jobIs("shove") && !["knock", "hob"].includes(QUEST.step) && jobThing("tally").show ? "Ask whose name is on 25" : ""), go: hobTold },
      ],
      settle() {
        const v = jobWho("venn"),
          t = jobWho("tarn"),
          bag = jobThing("bag"),
          tin = jobThing("venntin"),
          end = jobIs("shove");
        tin.show = fact("job.shove.tin") !== "have" && end !== "well" && end !== "mine";
        if (!v.gone && !end) return;
        v.gone = 1;
        if (bag.by) ((bag.by.arms[bag.arm].holding = null), (bag.by = null));
        const bagTo = at => (itemSet(bag, at, 0.4), (bag.settle = 1), (bag.show = true));
        if (end === "well") (jobHide("venn"), (bag.show = false));
        else if (end === "lent") vennAbed();
        else if (end === "in" || end === "tarnout") (jobPut("venn", 0, 0, 0, N5.bed), bagTo(N5.bagIn), jobAct("venn", vennBed, true));
        else (jobPut("venn", 0, 0, 0, N5.floor), bagTo(N5.bag), jobAct("venn", vennFloor, true));
        if (end === "mine" || end === "tarnout" || fact("job.shove.way") === "gift") (jobPut("tarn", ...N5.out, JPI / 2), jobAct("tarn", tarnSulks, true));
        else if (end === "in") (jobPut("tarn", 29.7, -2.6, 0.4), jobAct("tarn", [["all", ...JARMS], ["wait", 8], ["look", () => v.neck.p], ["wait", 3], ["look", null]], true));
        else (jobPut("tarn", 30, -2.1, JPI / 2), jobAct("tarn", tarnIdle, true));
      },
      tick() {
        const v = jobWho("venn");
        vennRuns();
        if (!fact("job.shove.seen") && v && (v.gone || (SCENES.actors.venn && SCENES.actors.venn.i > 2)) && BODY.z > -0.3 && v.pos && len2(v.pos[0] - BODY.x, v.pos[2] - BODY.z) < 8 && useSees(USE_CAM.eye, v.head())) factSet("job.shove.seen"); // (you know of it when you have seen it)
      },
    },
  },
});
function hobTold() {
  const h = jobWho("hob");
  h.path = null;
  jobAct("hob", [["set", "leanWant", 0], ["face", Math.atan2(BODY.z - h.z, BODY.x - h.x)], ["wait", 99]]);
  jobTalk("hob", "a", {
    a: { say: ["Twenty-five? That's... Venn. Why?"], opts: [["Venn is in the hall, and Tarn is in the bed", "b", () => jobEnd("shove", "tarnout", "told")], ["No reason", null]] },
    b: { say: ["Is he now. Tarn never paid me one cell for that bed.", "I don't like to walk. But I like that less."] },
  }, () => (jobIs("shove") ? hobAtN5() : sceneStart("hobround"))); // prettier-ignore
}
lifeAdd("berth-row", L => {
  for (const p of L.people) if (["tarn", "venn", "w1", "patch", "odd"].includes(p.id)) p.lines = null; // (their words are the jobs' now)
  L.people.push({ id: "dena", ...FOLK.dena, x: 18.6, z: 6.2, yaw: JPI, hidden: true });
  L.items.push({ name: "venntin", kind: "bluetin", at: N5.tin, yaw: 0.5 }, { name: "oddcup", kind: "cup", at: [52.45, 0.506, -1.0], hidden: true });
  // Venn does not stand about for ever: down on the deck, back to the wall, the bag beside
  const S = L.scenes.shove.acts;
  S.venn.splice(-1, 1, ["walk", [[28.3, 0.95]], 0.55, 1.2], ["look", N5.bag], ["set", "dropWant", 0], ["set", "crouchWant", 0.9], ["set", "leanWant", 0.35], ["put", 0, "bag", N5.bag, 0.4, 0.9], ["set", "crouchWant", 0], ["set", "leanWant", 0], ["rest", 0, 0.5], ["look", null], ["sit", N5.floor], ["call", () => jobAct("venn", vennFloor, true)]);
  S.tarn.push(["call", () => jobAct("tarn", tarnIdle, true)]);
});

// =====================================================================================================================
// 2. The dead heater in the washroom: somebody cut its coil out
// =====================================================================================================================
const HEAT = { at: [17.62, 0.75, 6.0], straw: [18.02, 0.02, 6.12], sit: { x: 18.32, z: 5.0, h: 0.06, yaw: 0 }, fx: null, gap: null, coil: null };
boxesAdd("berth-row", P => {
  const r = P.room("S3"),
    hall = P.room("hall3"),
    [x, , z] = HEAT.at,
    C = [0.4, 0.3, 0.24];
  // a wall heater: a case on two feet, its cover hung open on one hinge, ribs, and an empty bracket with two cut ends
  r.box(17.521, 0.222, z - 0.358, 17.6, 1.238, z + 0.358, [0.17, 0.16, 0.18], { wear: 1 });
  for (const [a, b, c, d] of [[0.22, 0.3, -0.36, 0.36], [1.16, 1.24, -0.36, 0.36], [0.3, 1.16, -0.36, -0.29], [0.3, 1.16, 0.29, 0.36]]) r.box(17.52, a, z + c, 17.76, b, z + d, C, { wear: 1 }); // prettier-ignore
  for (const q of [-0.3, 0.22]) r.box(17.56, 0, z + q, 17.72, 0.22, z + q + 0.08, 15);
  r.box(17.74, 0.3, z + 0.345, 17.765, 1.16, z + 0.93, C, { wear: 1, solid: false, turn: [0, 0.75, 0], pivot: [17.75, 0.7, z + 0.345] });
  for (const h of [0.42, 1.0]) r.box(17.6, h, z - 0.2, 17.68, h + 0.04, z + 0.2, 13, SOFT);
  for (const [q, h] of [[-0.12, 0.96], [0.1, 0.47]]) r.box(17.66, h, z + q, 17.79, h + 0.014, z + q + 0.014, [0.75, 0.42, 0.2], { solid: false, turn: [0, 0.5 * Math.sign(q), 0.3] });
  // straw of a broom under it
  for (let i = 0; i < 9; i++) r.box(HEAT.straw[0] - 0.09 + hash(i) * 0.1, 0.004, HEAT.straw[2] - 0.12 + hash(i + 5) * 0.2, HEAT.straw[0] + 0.02 + hash(i) * 0.1, 0.01, HEAT.straw[2] - 0.114 + hash(i + 5) * 0.2, [0.62, 0.5, 0.24], { ...SOFT, turn: [0, hash(i * 3) * 3, 0] });
  // the coil when it is back: six windings that glow, and their light
  const coil = (HEAT.coil = new Mover("heatcoil", r, [x + 0.04, 0, z]));
  for (let i = 0; i < 6; i++) coil.box(-0.03, 0.46 + i * 0.092, -0.21, 0.03, 0.5 + i * 0.092, 0.21, [1, 0.42, 0.14], { glow: 0.26, solid: false, noShadow: true });
  coil.hidden = true;
  P.movers.push(coil);
  HEAT.warm = r.lamp(17.84, 0.95, z, { c: [1, 0.46, 0.16], power: 2.6, reach: 5, cone: 115, dir: [1, 0.85, -0.1], fill: 0.9, on: 0, shadow: false, lampless: true, pure: true, bare: true });
  // Dena's door over the hall: a line of warm light under it, and a little on the deck before it
  const line = (HEAT.line = new Mover("denaline", hall, [18.8, 0, -0.14]));
  line.box(-0.47, 0.004, 0, 0.47, 0.022, 0.012, [1, 0.5, 0.18], { glow: 0.6, solid: false, noShadow: true });
  P.movers.push(line);
  HEAT.sill = hall.lamp(18.8, 0.06, 0.05, { c: [1, 0.46, 0.16], power: 1.6, reach: 1.7, cone: 175, dir: [0, -0.2, 1], fill: 0.3, on: 1, shadow: false, pure: true, bare: true });
});
// is the coil back in the washroom, and is there warmth behind Dena's door?
function heatLook() {
  const e = jobIs("heat"),
    bath = e === "back" || e === "told" || e === "both",
    dena = !e || e === "kept" || e === "both";
  HEAT.coil.hidden = !bath;
  HEAT.warm.on = bath ? 1 : 0;
  HEAT.line.hidden = !dena;
  HEAT.sill.on = dena ? 1 : 0;
}
// you put a coil in, or wake the old winding: it ticks, and glows
function heatMend(way) {
  sfx("spark", HEAT.at, 0.8);
  worldAfter(0.5, () => {
    jobEnd("heat", "both", way);
    HEAT.coil.hidden = false;
    sfx("switch", HEAT.at, 0.8);
    worldWhen(t => ((HEAT.warm.on = Math.min(1, t / 2)), t >= 2), () => heatLook());
    hudTell("It ticks. Then it is warm");
    const w = jobWho("w1");
    worldAfter(1.6, () => (say(w, "Is that... is that WARM?", 2.4), jobAct("w1", [["look", HEAT.at], ["nod"], ["wait", 2], ["look", "you"], ["all", jobFlap(0), jobFlap(1)], ["wait", 1.4], ["all", ...JFREE], ["wait", 2]], false, () => sceneStart("line"))));
  });
}
function oddTalk() {
  const e = jobIs("heat"),
    clue = fact("job.heat.straw") || fact("job.heat.light"),
    bye = ["Leave him to it", null],
    lines = {
      kept: ["She slept four hours. I listened.", "There's a cup on the bench. It's for you."],
      back: ["It's warm in there for the whole line now. She sits right by it.", "You were right. I didn't like it, but you were right."],
      both: ["Two warm rooms. On this row!", "There's a cup on the bench. It's for you."],
    };
  if (e) return jobTalk("odd", "a", { a: { say: lines[e] || ["..."] } });
  jobTalk("odd", clue ? "b" : "a", {
    a: { say: ["Every watch. Same dirt.", "It's something to do with my hands."], opts: [["Do you sweep the washroom too?", "wash"], bye] },
    wash: { say: ["No. Not in there. Why, did somebody say so?"], opts: [bye] },
    b: {
      say: ["Mind the pile."],
      opts: [["There was broom straw under the heater", "c", null, { need: () => fact("job.heat.straw") }], ["It is warm under Dena's door. Nobody has warm air", "c", null, { need: () => fact("job.heat.light") }], bye],
    },
    c: {
      say: ["...You've good eyes.", "Dena coughs. Hear it? The men in that line only shiver. So I cut it out for her."],
      run: () => factSet("job.heat.odd"),
      opts: [
        ["I never saw any straw", "kept", () => jobEnd("heat", "kept", "quiet")],
        ["Put it back. Let her sit there with everybody", "back", () => jobEnd("heat", "back", "asked")],
        ["The old words say: one fire, all hands round it", "choir", () => jobEnd("heat", "back", "choir"), { need: () => isFrom("choir"), tag: "Choir" }],
        ["And if there were two coils?", "two", () => factSet("job.heat.two")],
        ["Let me think", null],
      ],
    },
    kept: { say: ["Then there wasn't any.", "Sit on that bench on your way past. I'll see to it there's something hot."] },
    back: { say: ["In there? With them looking at her?", "...It has a wall. And a stool. All right. Give me a while."] },
    choir: { say: ["My mother said that. Every cold watch.", "All right. I'll bring her down to it myself."] },
    two: { say: ["Then I'd sleep as well. The one at the burnt panel winds them. She wants cells for it.", "Or a mender down in the Well has one."] },
  }, () => jobIs("heat") === "back" && oddCarries()); // prettier-ignore
}
// Odd walks up the row, and when you look away the coil is back and Dena sits by it
function oddCarries() {
  for (const n of ["broom", "bristles"]) jobThing(n).show = false;
  jobAct("odd", [["set", "leanWant", 0], ["set", "twistWant", 0], ["all", ...JFREE], ["look", null], ["walk", [[50.2, 2.1], [22, 2.1], [19.2, 0.75]], 1.2, -JPI / 2], ["touch", 1, [18.96, 1.42, -0.17], [0, 0, -1], 0.4, 1, "fist", [0, 1, 0]], ["sfx", "knock", 0.7], ["wait", 1], ["rest", 1, 0.5]], false, () => jobUnseen([[18.8, 0.5], [18, 5.5]], () => HEATJOB.settle())); // prettier-ignore
}
function lineTalk() {
  const e = jobIs("heat"),
    bye = ["I'll let you shiver", null];
  if (e) return jobTalk("w1", "a", { a: { say: [{ kept: "Four watches cold. You get used to it. No, you don't.", back: "There's a woman on the floor in there. Leave her be. She was cold.", told: "Warm again. The old man? Gone. Didn't even take his broom.", both: "You did that? With your hands? Go in front of me." }[e]] } });
  jobTalk("w1", "a", {
    a: {
      say: ["Pump's slow, and the heater's dead. Four watches, now.", "Somebody had the coil out of it. If I find them, they can stand here in their skin."],
      run: () => factSet("job.heat.line"),
      opts: [
        ["It was Odd. The coil is behind Dena's door", "told", () => jobEnd("heat", "told", "line"), { need: () => fact("job.heat.odd") || (fact("job.heat.straw") && fact("job.heat.light")) }],
        ["Who sweeps in there?", "sweeps"],
        bye,
      ],
    },
    sweeps: { say: ["Nobody. Look at it."], opts: [bye] },
    told: { say: ["The broom man? ...That old rat.", "Here. Two cells, from the line. Hold my place."], run: () => jobCells(2) },
  }, () => jobIs("heat") === "told" && lineFetches()); // prettier-ignore
}
// the first in line goes over to Dena's door himself
function lineFetches() {
  const raps = [0, 1, 2].flatMap(() => [["hold", 1, [-0.25, 0.32, 0.2], [0, 1, 0.1], [0.3, 0, 1], 0.24, 1], ["touch", 1, [18.96, 1.42, -0.17], [0, 0, -1], 0.13, 1, "fist", [0, 1, 0]], ["sfx", "knock", 1, [18.96, 1.42, -0.17]]]);
  jobAct("w1", [["set", "leanWant", 0], ["set", "twistWant", 0], ["set", "tiltWant", 0], ["all", ...JFREE], ["look", null], ["walk", [[18.8, 0.42]], 1.1, -JPI / 2], ...raps, ["say", "Out with it! We know it's in there!", 2.6], ["wait", 2.2], ["call", () => ((HEAT.line.hidden = true), (HEAT.sill.on = 0), sfx("switch", [18.8, 0.5, 0], 0.7), say(voiceAt("Dena", "behind the door", [18.8, 1.4, -0.4], "woman"), "Take it. Take it, then.", 2.6))], ["wait", 2.4], ["rest", 1, 0.5], ["walk", [[18.8, 1.6], [18.8, 4.4], [18.5, 5.9]], 0.95, JPI], ["look", HEAT.at], ["set", "crouchWant", 0.5], ["set", "leanWant", 0.3], ["touch", 1, [17.72, 0.8, 6.0], [-1, 0, 0], 0.6, 0.4, "palm"], ["wait", 1], ["call", () => (heatLook(), sfx("switch", HEAT.at, 0.7))], ["wait", 0.8], ["rest", 1, 0.5], ["set", "crouchWant", 0], ["set", "leanWant", 0], ["walk", [[18.8, 4.4], [18.8, 2.6], [18.45, 2.82]], 0.95, JPI / 2], ["say", "Next one pays.", 1.8]], false, () => sceneStart("line")); // prettier-ignore
  jobUnseen([[53, 2.3]], () => ((HEATJOB.gone = 1), oddGone()));
}
// nobody sweeps the lobby any more: the broom lies where it fell
function oddGone() {
  jobHide("odd");
  for (const n of ["broom", "bristles"]) jobThing(n).show = false;
  HEAT.broom.hidden = false;
}
boxesAdd("berth-row", P => {
  const m = (HEAT.broom = new Mover("oddbroom", P.room("lobby"), [53.3, 0, 2.1]));
  m.box(-0.62, 0.04, -0.014, 0.5, 0.068, 0.014, [0.48, 0.34, 0.2], { solid: false });
  m.box(0.5, 0, -0.11, 0.66, 0.09, 0.11, [0.55, 0.44, 0.22], { kind: "cloth", solid: false });
  for (let i = 0; i < 14; i++) m.box(0.75 + hash(i) * 0.5, 0, -0.3 + hash(i + 9) * 0.6, 0.79 + hash(i) * 0.5, 0.012 + 0.02 * hash(i * 2), -0.26 + hash(i + 9) * 0.6, [0.2, 0.17, 0.15], { ...SOFT, turn: [0, i, 0] });
  m.hidden = true;
  P.movers.push(m);
});
function patchTalk() {
  const bye = ["Mind your fingers", null],
    coil = way => () => (jobGive("coil"), factSet("job.heat.coil", way));
  jobTalk("patch", fact("job.heat.seen") && !jobIs("heat") && !fact("job.heat.coil") ? "b" : "a", {
    a: { say: [jobIs("heat") === "both" ? "I felt the hall get warmer. Nice winding, that." : "Stand clear of the sparks. If they're blue, run."] },
    b: {
      say: ["The washroom coil? Cut out with a hook knife. Badly. Not mine.", "I can wind you another. Three cells, for the wire."],
      opts: [
        ["Three cells", "ok", () => (jobCells(-3), coil("bought")()), { need: () => QUEST.cells >= 3 }],
        ["I hold the lamp, you finish an hour early", "swap", coil("helped"), { need: () => isFrom("tinker"), tag: "Tinker" }],
        ["I'll carry the scrap down for you. All of it", "carry", coil("carried"), { need: () => isFrom("hauler"), tag: "Hauler" }],
        bye,
      ],
    },
    ok: { say: ["Here. Red end up. If it hums, you did it right."] },
    swap: { say: ["You've done this before. Don't tell me where.", "Here. Red end up."] },
    carry: { say: ["All of it? You've seen it? ...Done.", "Here. Red end up."] },
  }); // prettier-ignore
}
// out of the patcher's belt while she looks at her panel
function patchLift() {
  const at = [...jobWho("patch").chest.p];
  if (!isFrom("thief") && (jobSees("patch", 4) || BODY.low < 0.4)) {
    mindDid("caught", "patch");
    return say(jobWho("patch"), "That's my belt. Those are my things.", 2.4);
  }
  mindDid("robbed", "patch", { unseen: true, at });
  sfx("cloth", null, 0.3);
  jobGive("coil");
  factSet("job.heat.coil", "lifted");
  hudTell("A coil, wound tight. She didn't feel it");
}
const HEATJOB = {
  settle() {
    const e = jobIs("heat"),
      odd = jobWho("odd"),
      cup = jobThing("oddcup");
    heatLook();
    HEAT.broom.hidden = e !== "told";
    cup.show = e === "kept" || e === "both";
    if (e === "told") oddGone();
    else if (e === "back") {
      const d = jobPut("dena", 0, 0, 0, HEAT.sit);
      jobAct("dena", [["look", null], ["wait", 6], ["look", HEAT.at], ["wait", 4]], true);
      d.lines = null;
    }
    if (e === "back" && odd.x < 40) {
      jobPut("odd", 53.4, 2.3, 0.6);
      for (const n of ["broom", "bristles"]) jobThing(n).show = true;
      sceneStart("sweep");
    }
    if (e === "back" || e === "both") jobHide("w3"); // (the line is shorter now)
    if (e === "back" || e === "both") jobThing("towel").show = false;
  },
};
const heatHasCoil = () => jobHas("coil") || (!!fact("job.heat.coil") && !(typeof THINGS !== "undefined" && THINGS.coil));
addJob("heat", {
  name: "Cold water",
  ways: { quiet: "say nothing", asked: "ask Odd to put it back", choir: "one fire, all hands (choir)", line: "tell the line who did it", coil: "put a second coil in", tinker: "wake the old winding (tinker)" },
  ends: {
    kept: "I never saw any straw. The line stays cold, and Dena sleeps.",
    back: "The coil is back in the washroom, and Dena sits beside it with everybody else.",
    told: "I told the line. They have their coil. Dena's door is dark and Odd is gone; his broom is not.",
    both: "There are two coils now. The washroom is warm and so is Dena.",
  },
  notes: [
    [() => fact("job.heat.seen") || fact("job.heat.line"), "The washroom has been cold for four watches. The heater's coil is gone: cut out, not burnt."],
    [() => fact("job.heat.straw"), "There is broom straw under the heater. Nobody sweeps in there."],
    [() => fact("job.heat.light"), "Warm light comes from under Dena's door, right across the hall. She coughs."],
    [() => fact("job.heat.odd"), "Odd took it, for Dena. He is not sorry."],
    [() => fact("job.heat.two") && !jobIs("heat"), "With a second coil nobody has to be cold. The one at the burnt panel winds them; menders sell them."],
  ],
  places: {
    "berth-row": {
      uses: () => [
        { at: HEAT.at, near: 1.9, name: "Heater", say: () => (jobIs("heat") ? "" : heatHasCoil() ? "Put the coil in" : isFrom("tinker") && fact("job.heat.seen") ? "Wake the old winding" : fact("job.heat.seen") ? "" : "Look at it"), touch: () => (heatHasCoil() || fact("job.heat.seen") ? { at: [17.68, 0.8, 6.0], n: [1, 0, 0], form: "press", hold: 0.7, stand: [18.32, 5.9] } : null), go: () => { // prettier-ignore
          if (heatHasCoil()) return (jobTake("coil"), heatMend("coil"));
          if (fact("job.heat.seen")) return heatMend("tinker");
          factSet("job.heat.seen");
          hudTell(isFrom("tinker") ? "The coil is cut out. But there's an older winding behind it, and it isn't dead" : "The coil is gone. Cut out, not burnt", 4);
        } },
        { at: HEAT.straw, near: 2.1, name: "Straw", say: () => (fact("job.heat.straw") || jobIs("heat") ? "" : "Look closer"), go: () => (factSet("job.heat.straw"), hudTell("Straw from a broom. Nobody sweeps in here", 4)) },
        { at: [18.8, 0.12, 0.02], near: 2.4, name: "Warm light", say: () => (fact("job.heat.light") || jobIs("heat") ? "" : "Hold a hand to it"), touch: { at: [18.8, 0.18, -0.02], n: [0, 0, 1], form: "flat", hold: 0.8 }, go: () => (factSet("job.heat.light"), hudTell("Warm air. Nobody on this row has warm air", 4), worldAfter(1.2, () => say(voiceAt("Dena", "behind the door", [18.8, 1.2, -0.5], "woman"), "Odd? Is that you?", 2.2))) },
        jobFace("odd", () => (jobWho("odd").path ? "" : "Talk to Odd"), oddTalk, 2.1),
        jobFace("w1", () => (jobWho("w1").path ? "" : "Talk"), lineTalk, 1.9),
        { ...jobFace("patch", "Talk", patchTalk, 1.9), say2: () => (fact("job.heat.seen") && !jobIs("heat") && !fact("job.heat.coil") && !TALK.on ? "Lift a coil" : ""), go2: patchLift },
        jobFace("dena", "Talk to Dena", () => jobTalk("dena", "a", { a: { say: ["It's loud in here. And warm. I'll take loud.", "Odd says it was your idea."] } }), 2),
        jobCup("oddcup", "job.heat.drunk", "Hot. Odd must have carried it the whole length of the row"),
      ],
      settle: () => HEATJOB.settle(),
      // (as long as the coil is with Dena, the line gets colder and the light under her door breathes)
      tick() {
        if (!HEAT.line.hidden) HEAT.sill.on = 0.85 + 0.15 * Math.sin(SCENES.clock * 1.3);
      },
    },
  },
});

// =====================================================================================================================
// 3. The small heavy box: from Hesk's store to the water kiosk, shut
// =====================================================================================================================
const BOXJOB = {
  start: [STORE.count[0] - 0.05, WELL.deck + 0.921, STORE.count[1] - 0.17],
  kiosk: [28.22, 0.986, -5.74],
  hatch: [PAWN.hatch + 0.28, 0.981, PAWN.cage + 0.1],
  shut: null, // what closes the kiosk when it is over with it
};
const boxState = () => fact("job.box.is") || "", // "shut", "open" (you have looked), "right" (you mended its lid), "bolt" (its fuel is in your pocket)
  boxCarried = () => !!boxState() && !jobIs("box");
function heskTalk() {
  jobTalk("hesk", "a", {
    a: { say: ["That one isn't a tin.", "It goes to the water kiosk, down on the plaza. Tess pays three cells. It stays shut."], opts: [["I'll carry it", "go", boxTake], ["What's in it?", "what"], ["That's a house seal on the strap", "house", null, { need: () => isFrom("fallen"), tag: "Fallen house" }], ["Not me", null]] },
    what: { say: ["A job for somebody who doesn't ask."], opts: [["I'll carry it", "go", boxTake], ["Then carry it yourself", null]] },
    house: { say: ["Then you know what they do to people who read seals out loud."], opts: [["I read nothing. I'll carry it", "go", boxTake], ["Not me", null]] },
    go: { say: ["Straight there. Don't shake it.", "Twenty... now I've lost count."] },
  }, () => boxCarried() && jobPocket("leadbox", () => (jobGive("heskbox"), hudTell("Small. It weighs as much as a boot full of bolts")))); // prettier-ignore
}
function boxTake() {
  factSet("job.box.is", "shut");
  JOBNOW.n = 0;
}
// Pell from the galley walks after you with his bowl: ten steps behind, on the very spots you walked
function pellFollow(dt) {
  const p = jobWho("pell");
  if (!p || p.hidden) return;
  const on = boxCarried() && !fact("job.box.pell") && BODY.y < 1;
  if (!on) {
    if (JOBNOW.follow) {
      JOBNOW.follow = false;
      if (BODY.y < 1) jobAct("pell", [["look", null], ["walk", [[25.2, 5.2], [31.3, 6.6]], 0.95, 0]], false, () => sceneStart("pell"));
      else jobUnseen([[p.x, p.z], [31.3, 6.6]], () => (jobPut("pell", 31.3, 6.6, 0), pellBowl(0.05), sceneStart("pell")));
    }
    return;
  }
  if (BODY.x > 25 && !JOBNOW.follow) return;
  if (!JOBNOW.follow) {
    JOBNOW.follow = true;
    JOBNOW.trail = [[25.2, 5.2]];
    delete SCENES.actors.pell;
    p.leanWant = 0;
    armRest(p, 1, 0.5);
  }
  const T = JOBNOW.trail,
    last = T[T.length - 1];
  if (len2(BODY.x - last[0], BODY.z - last[1]) > 0.8) (T.push([BODY.x, BODY.z]), T.length > 60 && T.shift());
  const far = len2(BODY.x - p.x, BODY.z - p.z);
  if (p.path && far < 3.2) ((p.path = null), (p.v = 0));
  if (!p.path && far > 4.4 && T.length > 4) {
    const i = Math.max(0, T.findIndex(q => len2(q[0] - p.x, q[1] - p.z) < 1.2) + 1);
    if (T.length - 3 > i || !i) personWalk(p, T.slice(i, Math.max(i + 1, T.length - 3)).map(q => [...q]), far > 8 ? 1.5 : 1.05, null);
  }
  // you turn round: he has eyes only for his bowl
  const back = (p.x - BODY.x) * Math.cos(BODY.yaw) + (p.z - BODY.z) * Math.sin(BODY.yaw) > far * 0.5;
  p.look_ = back ? jobThing("bowl").F.p : "you";
  if (back && far < 7 && !fact("job.box.noticed")) (factSet("job.box.noticed"), say(p, "Mm. Good broth.", 1.8));
}
const pellBowl = dur => armHold(jobWho("pell"), 0, [0.09, 0.2, 0.26], [-0.6, 0.1, 0.8], [0, 1, 0], dur, 0.5);
function pellTalk() {
  if (!boxCarried() || fact("job.box.pell")) return jobTalk("pell", "a", { a: { say: [jobIs("box") ? "Next box, walk slower. I spilled half." : "Hot is hot."] } });
  jobTalk("pell", "a", {
    a: { say: ["Me? I'm eating."], opts: [["You eat a lot of steps", "b"], ["Fine", null]] },
    b: { say: ["...Hesk. She has me walk after every runner. I get broth for it."], run: () => factSet("job.box.hesk"), opts: [["Here's a cell. You saw me walk straight", "paid", () => (jobCells(-1), factSet("job.box.pell", "paid")), { need: () => QUEST.cells >= 1 }], ["Then eat it here. While it's hot", null, () => (JOBNOW.said = mindPush("pell", "gain", { hard: 40 }) || mindPush("pell", "threat") ? "stays" : "wont")], ["Walk beside me, then. It looks less stupid", "beside", () => factSet("job.box.pell", "beside")]] },
    paid: { say: ["Straight as a pipe, you walked."] },
    beside: { say: ["That's... yes. All right. Nobody ever asked.", "I'll say you were straight. You are, aren't you?"] },
    stays: { say: ["It is getting cold. Go on, then. I lost you by the stairs."], run: () => factSet("job.box.pell", "stays") },
    wont: { say: ["No broth if I lose you. I like broth."] },
  }, () => { const n = JOBNOW.said; JOBNOW.said = null; if (n) jobTalk("pell", "x", { x: n === "stays" ? { say: ["It is getting cold. Go on, then. I lost you by the stairs."], run: () => factSet("job.box.pell", "stays") } : { say: ["No broth if I lose you. I like broth."] } }); }); // prettier-ignore
}
const BOXSPOT = [0, 0, 0];
// down on your knees with it: the lid off
function boxOpen() {
  const at = [BODY.x + Math.cos(BODY.yaw) * 0.62, BODY.y, BODY.z + Math.sin(BODY.yaw) * 0.62],
    shut = jobThing("leadbox"),
    open = jobThing("leadopen"),
    seen = jobSees("pell", 11) && !fact("job.box.pell"),
    you = { id: "you", name: "In the box", at: vec.add(at, [0, 0.1, 0]), voice: "none" },
    close = () => ((open.show = false), itemSet(shut, at, BODY.yaw), (shut.show = true), worldAfter(0.25, () => jobPocket("leadbox")));
  if (boxState() === "shut") factSet("job.box.is", "open");
  if (seen) factSet("job.box.seen");
  itemSet(open, at, BODY.yaw);
  open.show = true;
  shut.show = false;
  sfx("locker", at, 0.4);
  bodyGaze(at, 1.2);
  worldAfter(0.6, () => {
    talkOpen(you, {
      start: "a",
      nodes: {
        a: {
          say: ["A grey pea in a cup of lead. It is warm.", seen ? "Fuel. And somebody with a bowl has stopped eating." : "Fuel. A year of light for a whole row, or one bad burn."],
          opts: [
            ["Shut it again", null, close],
            ["The lid leaks. Seat it right, then shut it", null, () => (factSet("job.box.is", "right"), close()), { need: () => isFrom("tinker"), tag: "Tinker" }],
            ["Pocket the pea, and put a bolt in the cup", null, () => (factSet("job.box.is", "bolt"), close())],
          ],
        },
      },
    });
  });
}
function tessTalk() {
  const is = boxState(),
    seen = fact("job.box.seen") && !fact("job.box.pell"),
    end = (e, w, n) => () => (jobEnd("box", e, w), n && jobCells(n));
  jobTalk("tess", is === "bolt" ? "bolt" : is === "right" ? "right" : seen ? "seen" : "a", {
    a: {
      say: ["From Hesk? Shut. Good.", "Three cells. And a cup, any time you're dry."],
      run: end("straight", is === "open" ? "looked" : "shut", 3),
      opts: is === "open" ? [["Do you know what's in it?", "know"], ["Any time", null]] : null,
    },
    know: { say: ["How do you think I get it clean? Boiled on a wish?", "One pea, one year. Nobody has to know, and nobody has to drink dirt."] },
    seen: { say: ["Pell says you had the lid off."], opts: [["I did. I know what it is", "honest", end("straight", "honest", 2)], ["Pell says a lot for soup", "lie", end("cheat", "lied")]] },
    honest: { say: ["And you still brought it.", "Two cells. One less, for the fright. The cup's free."] },
    lie: { say: ["He does. He also doesn't lie.", "Keep walking. Hesk can send somebody else."] },
    right: { say: ["This lid sits right. They never sit right.", "I've had burns from every one of those. ...Four cells. And a cup, any time."], run: end("straight", "tinker", 4) },
    bolt: { say: ["Three cells. Shut. Good."], run: end("bolt", "swap", 3) },
  }); // prettier-ignore
}
// the box stands on the counter, then she has it under it
function boxDown(at, then) {
  const it = jobThing("leadbox");
  jobTake("heskbox");
  itemSet(it, at, 0);
  it.show = true;
  sfx("cell", at, 0.7);
  worldAfter(0.5, then);
}
function tamoBuys(fuel) {
  jobTalk("tamo", "a", {
    a: {
      say: fuel ? ["Where did... no. Don't.", "Eight cells, and you were never here."] : ["That's lead. Lead means one thing.", "Eight cells. I never saw you, and I never saw a kiosk go dry either."],
      opts: [["Eight cells", "sold", () => (jobCells(8), fuel ? factSet("job.box.pea", "sold") : (jobEnd("box", "sold", "pawn"), jobTake("heskbox"), mindTake("tess", "robbed", "tess"), mindTake("hesk", "robbed", "hesk")))], ["Not for that", null]],
    },
    sold: { say: ["Go out slowly. People who run have something."] },
  }, () => jobIs("box") !== "sold" && !fuel && boxCarried() && worldAfter(0.1, () => jobPocket("leadbox"))); // prettier-ignore
}
const tessRow = [["look", () => jobWho("hesk").neck.p], ["hold", 1, [-0.12, 0.3, 0.3], [0.1, 0.1, 1], [0, -1, 0], 0.22, 0.75], ["hold", 1, [-0.08, 0.28, 0.5], [0.1, -0.05, 1], [0, -1, 0], 0.14, 0.7], ["wait", 0.2], ["hold", 1, [-0.12, 0.3, 0.3], [0.1, 0.1, 1], [0, -1, 0], 0.22, 0.75], ["hold", 1, [-0.08, 0.28, 0.5], [0.1, -0.05, 1], [0, -1, 0], 0.14, 0.7], ["say", "A BOLT, Hesk. I boiled a bolt.", 2.4], ["wait", 1.5], ["rest", 1, 0.6], ["wait", 5]];
const heskRow = [["set", "leanWant", 0], ["look", () => jobWho("tess").neck.p], ["wait", 4.5], ["all", jobFlap(0), jobFlap(1)], ["say", "It left here heavy. Ask your runner.", 2.4], ["wait", 1.6], ["all", ...JFREE], ["wait", 2]];
boxesAdd("well", P => {
  // planks and a hanging cloth that shut the water kiosk when there is no water: at its front, over the counter
  const m = (BOXJOB.shut = new Mover("kioskshut", P.room("plaza"), [28.6, 0, -5.78]));
  for (let i = 0; i < 6; i++) m.box(-1.34, 1.02 + i * 0.215, -0.05 + 0.012 * (i % 2), 1.34, 1.215 + i * 0.215, -0.012 + 0.012 * (i % 2), [0.33 - 0.03 * (i % 3), 0.24, 0.17], { wear: 1, solid: false, turn: [0, 0, 0.012 * ((i % 3) - 1)] });
  for (const x of [-1.0, 0.94]) m.box(x, 1.0, 0, x + 0.07, 2.34, 0.03, [0.27, 0.27, 0.3], { wear: 1, solid: false });
  m.hidden = true;
  P.movers.push(m);
  BOXJOB.lamps = P.rooms.flatMap(r => r.lamps).filter(l => Math.abs(l.at[0] - 28.6) < 1.6 && l.at[2] < -5 && l.at[2] > -8 && l.at[1] < 3);
  BOXJOB.power = BOXJOB.lamps.map(l => l.on);
});
lifeAdd("well", L => {
  L.people.find(p => p.id === "pell").lines = null;
  L.people.push(
    { id: "venn", ...FOLK.venn, x: 46.6, z: -4.6, yaw: 0.6, y: WELL.deck, hidden: true, lines: null },
    { id: "drinker", ...FOLK.drinker, name: "Dorrel", x: 28.55, z: 4.45, yaw: JPI / 2, hidden: true, lines: null },
  );
  L.items.push(
    { name: "leadbox", kind: "leadbox", at: BOXJOB.start, yaw: 0.2 },
    { name: "leadopen", kind: "leadopen", at: BOXJOB.start, yaw: 0, hidden: true },
    { name: "tesscup", kind: "cup", at: [29.35, 1.032, -5.72], yaw: 0, hidden: true },
    { name: "halecup", kind: "cup", at: [27.95, 0.046, 4.75], yaw: 0, hidden: true },
    { name: "wellbag", kind: "bag", at: [46.95, WELL.deck + 0.335, -4.95], yaw: 0.4, hidden: true },
  );
});
const boxKioskOpen = () => !["sold", "bolt"].includes(jobIs("box"));
addJob("box", {
  name: "Hesk's box",
  ways: { shut: "carry it straight", looked: "look inside, unseen", honest: "look, be seen, say so", tinker: "mend its lid (tinker)", lied: "look, be seen, lie", swap: "keep what is in it", pawn: "sell it at the pawn shop" },
  ends: {
    straight: "Tess has her box. The kiosk runs, and there is a cup for me on its counter.",
    cheat: "I looked, Pell saw, and I lied about it. Tess took the box and keeps her cups.",
    bolt: "Tess boiled a bolt. She is up at Hesk's counter about it, and nobody sells water.",
    sold: "I sold the box to the pawn shop. The water kiosk is boarded up.",
  },
  notes: [
    [() => boxState(), "Hesk's box goes to Tess at the water kiosk, down on the plaza. Three cells. Shut."],
    [() => boxState() && !jobIs("box"), "If I want to know what is in it, I should get down low somewhere nobody looks."],
    [() => fact("job.box.noticed"), "A man with a bowl walks where I walk."],
    [() => fact("job.box.hesk"), "Pell follows Hesk's runners, for broth."],
    [() => ["open", "right", "bolt"].includes(boxState()), "It is fuel. One warm grey pea of it, in lead."],
    [() => boxState() === "bolt" && fact("job.box.pea") !== "sold", "I have the pea. The pawn shop does not ask."],
  ],
  places: {
    well: {
      uses: () => [
        { at: () => jobThing("leadbox").F.p, near: 2.2, name: "A small heavy box", say: () => (!boxState() && !TALK.on ? "Ask about it" : ""), go: heskTalk },
        { at: () => vset(BOXSPOT, BODY.x + Math.cos(BODY.yaw) * 0.7, BODY.y + 0.35, BODY.z + Math.sin(BODY.yaw) * 0.7), near: 1.9, name: "Hesk's box", say: () => (boxCarried() && ["shut", "open"].includes(boxState()) && BODY.low > 0.6 && !TALK.on && !HANDS.hold && !jobThing("leadopen").show ? "Look inside" : ""), go: boxOpen },
        { at: [28.3, 1.1, -5.8], near: 2, name: "Kiosk counter", say: () => (boxCarried() && !TALK.on ? "Put the box down" : ""), go: () => boxDown(BOXJOB.kiosk, tessTalk) },
        { at: [PAWN.hatch + 0.28, 1.08, PAWN.cage + 0.12], near: 1.9, name: "The hatch", say: () => (TALK.on ? "" : boxCarried() && boxState() !== "bolt" ? "Put the box down" : boxState() === "bolt" && jobIs("box") && fact("job.box.pea") !== "sold" ? "Show him the pea" : ""), go: () => (boxCarried() ? boxDown(BOXJOB.hatch, () => tamoBuys(false)) : tamoBuys(true)) },
        jobFace("pell", () => (JOBNOW.follow ? "Ask why he follows you" : "Talk"), pellTalk, 2.6),
        jobCup("tesscup", "job.box.drunk", "Cold, and clean all the way down"),
        jobFace("venn", "Talk to Venn", () => jobTalk("venn", "a", { a: fact("job.shove.thanked") ? { say: ["Two loads today. My hands are flat. Look."] } : { say: ["You! I'm on the water crew. They needed a back.", "I sleep where the pipes are. It's warm. Here, that's yours."], run: () => (factSet("job.shove.thanked"), jobCells(2)) } })),
        jobFace("drinker", "Talk to Dorrel", () => jobTalk("drinker", "a", { a: { say: ["He got his four cells. I got the floor.", "It's all right. He showed me where the warm air comes out."], opts: [["Here. One cell", "b", () => (jobCells(-1), mindDid("helped", "drinker")), { need: () => QUEST.cells > 0 }], ["Dorrel...", null]] }, b: { say: ["For the lift. Yes. This time for the lift."] } }), 2.2),
      ],
      settle() {
        const e = jobIs("box"),
          box = jobThing("leadbox"),
          free = e === "straight";
        box.show = !boxState();
        JOBNOW.follow = false;
        BOXJOB.shut.hidden = boxKioskOpen();
        BOXJOB.lamps.forEach((l, i) => (l.on = boxKioskOpen() ? BOXJOB.power[i] : 0));
        jobThing("tesscup").show = jobThing("halecup").show = free;
        if (e === "sold" || e === "bolt") (jobHide("tess"), jobPut("bram", 26.75, -4.75, 1.2), jobAct("bram", [["look", [28.6, 1.4, -5.8]], ["all", ...JARMS], ["wait", 5], ["say", "Now it's nothing a cup.", 2.2], ["look", null], ["wait", 6]], true));
        if (e === "bolt") {
          const h = STORE.count;
          jobPut("tess", h[0] + 0.15, h[1] - 0.66, JPI / 2, null, WELL.deck);
          jobAct("tess", tessRow, true);
          jobPut("hesk", h[0] - 0.02, h[1] + 0.62, -JPI / 2);
          jobAct("hesk", heskRow, true);
          for (const i of [0, 1, 2]) jobThing("can" + i).by = null;
        }
        // (Venn, when the tin came back; Dorrel, when Kesh had his last cells)
        if (jobIs("shove") === "well") (jobPut("venn", 46.6, -4.6, 0.6), jobAct("venn", [["look", null], ["wait", 5], ["look", "you"], ["hold", 1, [-0.3, 0.5, 0.16], [-0.1, 1, 0.2], [0, 0, 1], 0.4, 0.1], ["wait", 0.9], ["rest", 1, 0.6], ["look", null], ["wait", 9]], true), (jobThing("wellbag").show = true));
        if (jobIs("debt") === "squeezed") (jobPut("drinker", 0, 0, 0, { x: 28.55, z: 4.25, h: 0.06, yaw: JPI / 2 }), jobAct("drinker", [["set", "dropWant", 0.45], ["look", null], ["wait", 7], ["set", "dropWant", 0.1], ["look", "you"], ["wait", 3]], true));
      },
      tick: pellFollow,
    },
  },
});

// =====================================================================================================================
// 4. Dorrel's twelve: the old man at the bar's counter owes Kesh
// =====================================================================================================================
FOLK.drinker.name = "Dorrel";
const DEBT = { stool: null };
// ---- when you can't sit at Kesh's table any more: what he wants instead of cells ----
const DEBT_USED = ["boots", "spared", "now", "later", "crew"]; // (what you did with Dorrel already, so his boots are no errand any more)
const debtErrand = () => !jobIs("debt") && !DEBT_USED.includes(fact("job.debt.plan"));
const keshWaits = () => !!fact("job.debt.work") && !jobIs("debt") && fact("job.debt.plan") !== "spared";
// has he something for you: Dorrel's boots, or, once, time to pay
const keshHasWork = () => (debtErrand() && !fact("job.debt.work")) || (!keshWaits() && !fact("card.after"));
// his words for it, as nodes of his talk (content/bar-life.js: welcome)
function keshWork(no) {
  const owe = keshOwed(),
    spared = fact("job.debt.plan") === "spared";
  if (debtErrand())
    return {
      work: {
        say: ["The old man at the counter. Dorrel. Twelve cells, and a year of stories.", owe ? "He keeps something in his boots. Bring it, and you and I are even." : "He keeps something in his boots. Bring it, and half is yours."],
        opts: [["I'll go and sit with him", null, () => (factSet("job.debt.work"), factSet("job.debt.met"))], ["Not that", null]],
      },
    };
  return {
    work: {
      run: () => (factSet("card.after"), owe && (factSet("card.debtLate", false), (MINDS.keep.debtAt = MINDS.clock + 3600)), gunAsk() && storyKnow("back", "kesh")),
      say: [spared ? "Nothing in his boots, I hear. You've a soft hand, runner." : "Dorrel was all the work I had.", ...(owe ? ["Then after your run. Somebody pays you, and you pay me."] : []), ...(gunAsk() ? ["And Tamo, at the Exchange: when his kettle sings, nobody minds the counter."] : ["Come back with cells."])],
      opts: [no],
    },
  };
}
function orrinTalk() {
  const e = jobIs("debt"),
    way = fact("job.debt.plan"),
    bye = ["Drink up", null];
  if (e === "won") return jobTalk("drinker", "a", { a: { say: ["Twelve cells. Gone. I slept with both eyes shut.", "That cup's yours. Brakka put it on my slate. I have a slate again!"] } });
  jobTalk("drinker", fact("job.debt.met") ? "again" : "a", {
    a: {
      say: ["That one's empty too.", "Don't turn round. The big one behind you, with the cards: is he looking at me?"],
      opts: [["He is. What do you owe him?", "owe", () => factSet("job.debt.met")], ["Nobody is looking at you", "nobody"]],
    },
    nobody: { say: ["Then I'm drunker than I thought. Good."] },
    owe: { say: ["Twelve. It was four. It grew.", "He'll ask for my boots next. I've only the one pair."], opts: orrinWays(bye) },
    again: { say: [way === "stake" ? "You're playing him? For me? Watch his right hand. Everybody loses to his right hand." : "Still twelve. Unless it's thirteen."], opts: orrinWays(bye) },
    boots: { say: ["Four cells. It's the lift, home. I've had them in there since the cold watches.", "...Here. Tell him it's a start."], run: () => (factSet("job.debt.plan", "boots"), jobCells(4)) },
    go: { say: ["Three cells for a deck bunk? On a ship?", "I loaded ships before you had teeth. ...I'm going. Now. Before I sit down again."] },
    crew: { say: ["The loaders? Old Bay Two?", "I taught half of them to tie a strap. ...I'm going. Now."] },
    spared: { say: ["He sent you, and you say so. ...You're a good whatever you are.", "I sleep behind the Exchange. When Tamo's kettle sings, he goes to the back. Nobody watches the counter then."] },
    later: { say: ["When you're out of the door, and he's looking at you. That's not stupid.", "If I'm not on this stool when you come back, drink something for me."] },
  }, () => ["now", "crew"].includes(fact("job.debt.plan")) && !jobIs("debt") && orrinGoes()); // prettier-ignore
}
const orrinWays = bye => [
  ["What have you got in those boots?", "boots", null, { need: () => !fact("job.debt.plan") || (keshWaits() && debtErrand()) }],
  ["Kesh wants your boots. Keep them on. I need a gun, not four cells", "spared", () => (factSet("job.debt.plan", "spared"), asked("drinker")(), storyKnow("back", "drinker"), mindDid("helped", "drinker")), { need: () => keshWaits() && debtErrand() && gunAsk() }],
  ["Three cells. Take a bunk on a ship and go, now", "go", () => (jobCells(-3), factSet("job.debt.plan", "now")), { need: () => QUEST.cells >= 3 }],
  ["Three cells for a ship. But go after I've left", "later", () => (jobCells(-3), factSet("job.debt.plan", "later")), { need: () => QUEST.cells >= 3 && fact("job.debt.plan") !== "later" }],
  ["Tell the dock crew my name. They'll find you a bunk", "crew", () => factSet("job.debt.plan", "crew"), { need: () => isFrom("hauler"), tag: "Hauler" }],
  bye,
];
// down off the stool and out of the door; Kesh may well see it
function orrinGoes() {
  const seen = !CARDS.on && !jobWho("kesh").hidden;
  jobAct("drinker", [["set", "leanWant", 0], ["all", ...JFREE], ["stand"], ["look", null], ["walk", [[3.5, 3.5], [2.3, 6.4], [2.1, 8.2]], 0.85, JPI / 2], ["call", () => doorSet(PLACE.doors.street, true)], ["wait", 0.9], ["walk", [[2.1, 10.4]], 0.85, JPI / 2], ["call", () => doorSet(PLACE.doors.street, false)]], false, () => worldWhen(() => PLACE.doors.street.open === 0, () => jobHide("drinker")));
  jobEnd("debt", "gone", fact("job.debt.plan"));
  if (!seen) return;
  factSet("job.debt.keshknows");
  mindTake("kesh", "insulted", "kesh");
  worldAfter(3.2, () => (personLook(jobWho("kesh"), jobWho("drinker").neck.p), say(jobWho("kesh"), "Dorrel! ...Sit down, Vash. Let him run. The runner pays.", 3.4)));
  worldAfter(7, () => personLook(jobWho("kesh"), "you"));
}
// you did what he asked: you owe him nothing, and he tells you something about the pistol
function keshEven() {
  if (keshOwed()) keshPaid();
  if (gunAsk()) storyKnow("pawn", "kesh");
}
function keshDebt() {
  const holds = ["held", "called"].some(k => mindKnows("kesh", k)),
    won = why => () => (jobEnd("debt", "won", why), worldAfter(0.4, orrinFree)),
    boots = fact("job.debt.plan") === "boots",
    work = !!fact("job.debt.work"); // (he sent you)
  if (jobIs("debt")) return jobTalk("kesh", "a", { a: { say: [{ won: "Clean. I crossed him out. Don't ask me to be happy.", gone: fact("job.debt.keshknows") ? "Twelve cells walked out of that door. You held it open." : "Dorrel? Haven't seen him. You haven't either, I suppose.", squeezed: "Four. It's a start, he says. It's always a start." }[jobIs("debt")]] } });
  jobTalk("kesh", boots ? "boots" : "a", {
    a: {
      say: ["Dorrel. Twelve cells, and a year of stories.", "He keeps something in his boots. Get it out of them and half is yours."],
      opts: [
        ["I'll play you for it", "play", () => factSet("job.debt.plan", "stake"), { need: () => fact("job.debt.plan") !== "stake" }],
        ["Eight cells, now, and it's done", "pay", () => (jobCells(-8), mindDid("paid", "kesh"), won("paid")()), { need: () => QUEST.cells >= 8 }],
        ["I know what your right hand does. Cross him out", "hold", won("held"), { need: () => holds, tag: "You saw it" }],
        ["Four cells is what he borrowed. The rounds would like your sums", "guard", won("guard"), { need: () => isFrom("guard"), tag: "Guard" }],
        ["Not my work", null],
      ],
    },
    boots: { say: ["Well? Boots?"], opts: [["Four cells. Here", "four", () => (jobCells(-2), mindDid("paid", "kesh"), jobEnd("debt", "squeezed", "boots"), work && keshEven()), { need: () => QUEST.cells >= 4 }], ["There was nothing in them", "none", () => (mindFeel("kesh", { trust: -10 }), jobEnd("debt", "squeezed", "kept"))]] },
    four: { say: work ? ["Two for you, two for me. And everybody saw him pull them off. That's worth more to me than cells.", "We're even. Your chair's free.", ...(gunAsk() ? ["And Tamo has a gun, at the Exchange. Thirty cells. Win it here."] : [])] : ["Two for you, two for me. See? Easy.", "He can drink somewhere cheaper now."] },
    none: { say: ["Nothing? Then he has nothing to sit here with either."] },
    play: { say: ["Hah! Sit. Get up with ten chips of ours, and he's clean.", "Get up with less, and I'll still like your cells."] },
    pay: { say: ["Eight? For him? ...Your cells. He's clean."] },
    hold: { say: ["Keep your voice down.", "He's clean. He was always clean. Are we done?"] },
    guard: { say: ["You wore that coat. It shows.", "Fine. He's clean."] },
  }, () => ["squeezed"].includes(jobIs("debt")) && orrinOut()); // prettier-ignore
}
// he is told: no more sitting here
function orrinOut() {
  jobAct("drinker", [["look", () => jobWho("kesh").neck.p], ["wait", 1], ["set", "leanWant", 0], ["all", ...JFREE], ["stand"], ["look", "you"], ["wait", 1.4], ["look", null], ["set", "dropWant", 0.35], ["walk", [[3.5, 3.5], [2.3, 6.4], [2.1, 8.2]], 0.55, JPI / 2], ["call", () => doorSet(PLACE.doors.street, true)], ["wait", 0.9], ["walk", [[2.1, 10.4]], 0.6, JPI / 2], ["call", () => doorSet(PLACE.doors.street, false)]], false, () => worldWhen(() => PLACE.doors.street.open === 0, () => jobHide("drinker")));
}
function orrinFree() {
  const p = jobWho("drinker");
  if (!p || p.hidden) return;
  jobThing("orrincup").show = true;
  personLook(p, "you");
  say(p, "Clean? He said clean?", 2.4);
}
// at the table for his debt: enough of their chips when you get up, and it is gone
{
  const left = CARD_HOST.left,
    welcome = CARD_HOST.welcome;
  CARD_HOST.left = on => {
    const got = on.G.seats.find(p => p.id === "you").stack - on.start;
    left(on);
    if (fact("job.debt.plan") !== "stake" || jobIs("debt")) return;
    if (got >= 10) (jobEnd("debt", "won", "cards"), worldAfter(3.2, () => (say(jobWho("kesh"), "Ten. That's Dorrel's name off my board.", 3), worldAfter(3, orrinFree))));
    else worldAfter(3.2, () => say(jobWho("kesh"), "Not ten. He still owes me.", 2.6));
  };
  CARD_HOST.welcome = () => {
    if (!fact("job.debt.met")) return welcome();
    let next = null;
    jobTalk("kesh", "a", { a: { say: ["Cells, or words?"], opts: [["The table", null, () => (next = welcome)], ["About Dorrel", null, () => (next = keshDebt)], ["Nothing", null]] } }, () => next && next());
  };
}
lifeAdd("bar", L => {
  L.people.find(p => p.id === "drinker").lines = null;
  L.items.push({ name: "orrincup", kind: "cup", at: [4.72, 1.126, 2.1], hidden: true });
});
const DOCKSEAT = { x: -22.9, z: 16.9, h: 0.46, yaw: -JPI / 2 };
lifeAdd("docks", L => {
  L.people.push({ id: "drinker", ...FOLK.drinker, name: "Dorrel", x: -22.9, z: 16.3, yaw: -JPI / 2, hidden: jobIs("debt") !== "gone", lines: null });
  if (jobIs("debt") === "gone") (L.furniture.push({ kind: "crate", x: DOCKSEAT.x, z: DOCKSEAT.z + 0.08, h: DOCKSEAT.h, w: 0.8, d: 0.6 }), L.items.push({ name: "deckcup", kind: "cup", at: [-22.4, 0.506, 16.9] }));
});
addJob("debt", {
  name: "Dorrel's twelve",
  ways: { boots: "take what is in his boots, give it to Kesh", kept: "take it and keep it", now: "a bunk on a ship, at once", later: "the same, after you have left", crew: "your old crew takes him (hauler)", cards: "win it back at the table", held: "you saw Kesh's hand", paid: "pay Kesh eight", guard: "Kesh's sums (guard)" },
  ends: {
    squeezed: "Dorrel's boots are empty and so is his stool. I know where the four cells went.",
    gone: "Dorrel is off the stool and out of the bar, to where the ships are.",
    won: "Dorrel is off Kesh's board. He sits where he sat, and he sits straight.",
  },
  notes: [
    [() => fact("job.debt.met"), "Dorrel, at the counter of the bar, owes Kesh twelve cells. It was four."],
    [() => keshWaits() && fact("job.debt.plan") !== "boots", "Kesh wants what Dorrel keeps in his boots. Then I can sit at his table again."],
    [() => fact("job.debt.plan") === "spared", "Dorrel still has his boots, and Kesh knows why."],
    [() => fact("card.after") && fact("card.debt") > 0, "Kesh waits for his cells till after the run."],
    [() => fact("job.debt.plan") === "boots" && !jobIs("debt"), "I have what was in his boots, four cells. Kesh waits for them."],
    [() => fact("job.debt.plan") === "stake" && !jobIs("debt"), "If I get up from Kesh's table with ten chips more than I sat down with, Dorrel is clean."],
    [() => fact("job.debt.plan") === "later" && !jobIs("debt"), "Dorrel leaves for the docks as soon as I am out of the bar."],
    [() => fact("job.debt.keshknows"), "Kesh saw him go, and saw who paid for it."],
  ],
  places: {
    bar: {
      uses: () => [jobFace("drinker", () => (jobWho("drinker").path || (jobIs("debt") && jobIs("debt") !== "won") ? "" : fact("job.debt.met") ? "Talk to Dorrel" : "Talk"), orrinTalk, 2.1), jobCup("orrincup", "job.debt.drunk", "Strong enough to clean a pipe with")],
      settle() {
        const e = jobIs("debt");
        if (e === "gone" || e === "squeezed") jobHide("drinker");
        jobThing("orrincup").show = e === "won";
      },
    },
    docks: {
      uses: () => [jobFace("drinker", "Talk to Dorrel", () => jobTalk("drinker", "a", { a: { say: [isFrom("hauler") ? "They remembered me! One of them remembered me." : "First cold air in a year. Smell that. It's terrible.", "She goes out next watch, and I'm on her. Kesh can have the stool."] } }), 2.4)],
      settle() {
        if (jobIs("debt") !== "gone") return jobHide("drinker");
        jobPut("drinker", 0, 0, 0, DOCKSEAT);
        jobAct("drinker", [["look", [-20, 3, 6]], ["wait", 6], ["look", "you"], ["wait", 2], ["look", null], ["wait", 5]], true);
      },
    },
  },
});
onFact("job.debt.plan", v => v === "later" && worldWhen(() => BODY.z > 8.9, () => 0)); // (it happens when the place is left: jobsLeft)

// ---------- every place: when it opens, and every tick ----------
// you left the place: what was only waiting for that has now happened
function jobsLeft(from) {
  if (from === "bar" && fact("job.debt.plan") === "later") jobEnd("debt", "gone", "later");
}
function jobsOpen() {
  const was = JOBNOW.at;
  JOBNOW.place = PLACE;
  JOBNOW.at = PLACE.id;
  JOBNOW.said = null;
  if (was && was !== PLACE.id) jobsLeft(was);
  for (const id in JOBS) {
    const P = JOBS[id].places[PLACE.id];
    if (!P) continue;
    callSafe("job " + id, () => (P.uses && PLACE.uses.push(...P.uses()), P.settle && P.settle()));
  }
  for (const p of PEOPLE) if (p.feet && !p.hidden) personPose(p, 1 / 60);
  itemsStep(0.01);
}
function jobsTick(dt) {
  if (PLACE !== SCENES.place || !PEOPLE.length) return;
  if (JOBNOW.place !== PLACE) jobsOpen();
  for (const id in JOBS) {
    const P = JOBS[id].places[PLACE.id];
    if (P && P.tick) P.tick(dt);
  }
}
{
  const step = sceneTick,
    start = questStart;
  sceneTick = dt => (step(dt), jobsTick(dt));
  questStart = () => (start(), (JOBNOW.at = null));
}

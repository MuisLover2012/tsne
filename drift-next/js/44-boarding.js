// ===== boarding: you go into the ship that took him. The place: content/bigship.js. Facts: NOTES-4.md, "Boarding" =====
// The ways through:
//   dark    ways, crawlway to the shrine, stair to the loft: lie on the grating and hear them; when she goes, you lift it and drop in to him
//   people  a coat from the cold hold, the deck, a child who shows the crawlway behind the school, or the cook's bowl that opens the red door
//   loud    whoever stands in the way; then the ship is awake, and Ren comes for you in the last hall
// What is done with him is a talk (bigVadaTalk, bigManTalk) or a shot. The way out is the spine: guarded, or let go in silence.
const BIG = { foes: [] };
const BIG_NAMES = { vada: "Vada", ren: "Ren" };

// ---------- who fights here ----------
// Ren's shots. rosette: a slow turning flower, walk round with it; combs: three rows with a gap that wanders; bells: rows at the shins and the chest
SHAPES.bigRosette = {
  shots: Array.from({ length: 15 }, (_, k) =>
    [0, 1, 2, 3, 4].map(i => ({ a: i * 1.2566 + k * 0.2, t: k * 0.17, v: 4.3, h: "you" })),
  ).flat(),
};
SHAPES.bigCombs = { shots: [-4, 3, -1].flatMap((g, k) => Array.from({ length: 17 }, (_, i) => i - 8).filter(i => i !== g && i !== g + 1).map(i => ({ a: i * 0.105, t: k * 0.72, v: 5, h: "you" }))) }; // prettier-ignore
SHAPES.bigBells = {
  shots: [0, 1, 2, 3].flatMap(k =>
    Array.from({ length: 13 }, (_, i) => ({ a: (i - 6) * 0.1, t: k * 0.6, v: 5.2, h: k % 2 ? 1.38 : 0.3 })),
  ),
};
SHAPES.bigTwin = { shots: Array.from({ length: 18 }, (_, k) => [1, -1].flatMap(s => [0, 1].map(i => ({ a: s * (0.25 + k * 0.155) + i * Math.PI, t: k * 0.13, v: 4.6, h: "you" })))).flat() }; // prettier-ignore
{
  const slow = (B, t) => B.keys.map(([, ...k], i) => [t[i], ...k]);
  BLOWS.bigSlam = { ...BLOWS.slam, wind: 0.95, hit: 1.08, end: 2.3, n: 19, gap: 0.3 };
  for (const [id, cast, end, from] of [
    ["bigRosette", "bigRosette", 4.4, "back"],
    ["bigCombs", "bigCombs", 3.4, "sweep"],
    ["bigBells", "bigBells", 3.7, "back"],
    ["bigTwin", "bigTwin", 4.2, "sweep"],
  ]) {
    const n = BLOWS[from].keys.length; // prettier-ignore
    BLOWS[id] = { ...BLOWS[from], wind: 0.95, hit: 1.1, end, cast: SHAPES[cast], keys: slow(BLOWS[from], n === 8 ? [0, 0.6, 0.96, 1.07, 1.16, 1.5, end - 0.5, end] : [0, 0.6, 0.95, 1.08, 1.17, end - 0.6, end]) }; // prettier-ignore
  }
}
FOE_KINDS.ren = {
  hp: 34, poise: 9, pace: 2.1, rush: 3.4, reach: 2.15, tool: "bar", plate: 0.5, rest: [0.45, 0.85], blows: ["sweep", "back"], casts: ["bigCombs", "wheel"],
  looks: [{ h: 1.93, fat: 0, broad: 1.12, fem: true, build: 2, skin: 12, hair: [0.55, 0.52, 0.48], style: "rows", chin: "square", nose: "broken", wide: 1.04, gaunt: 0.3, top: "coat", long: false, suit: [0.36, 0.13, 0.1], under: [0.4, 0.35, 0.28], patch: [0.52, 0.36, 0.16], dark: [0.14, 0.13, 0.15], side: -1, strap: true, knees: true, glove: "full", wraps: true, scarf: [0.55, 0.38, 0.17] }],
}; // prettier-ignore
const REN_PHASES = [
  { blows: ["sweep", "back"], casts: ["bigCombs", "wheel"], rest: [0.5, 0.9], say: "He came to us. You came to take." },
  {
    blows: ["bigSlam", "sweep", "back"],
    casts: ["bigRosette", "bigBells"],
    rest: [0.45, 0.8],
    say: "My mother froze in the hall you are standing in.",
  },
  {
    blows: ["sweep", "bigSlam", "back"],
    casts: ["bigTwin", "bigCombs", "bigRosette"],
    rest: [0.35, 0.65],
    say: "Then in the dark. I know it. You don't.",
  },
];
// where each part of that fight is: the frame that shuts it in to the west, where Ren and you begin it
const REN_AT = [
  { ren: [42.4, 49.8], you: [48.6, 49.9] },
  { ren: [28.6, 49.8], you: [38.4, 49.9] },
  { ren: [14.8, 49.8], you: [24.6, 49.9] },
];
const BIG_FOES = [
  { id: "w1", kind: "gunner", name: "Watch", x: 3, z: 33, yaw: -Math.PI / 2, way: [[3, 33, -Math.PI / 2, 5], [3, 24.4, 0, 3], [10, 26.4, Math.PI / 2, 8], [3, 24, Math.PI / 2, 1]] },
  { id: "w2", kind: "watchman", name: "Watch", x: 9.4, z: 37.4, yaw: Math.PI / 2, way: [[9.4, 37.4, Math.PI / 2, 5], [9.6, 33, -Math.PI / 2, 5]] },
  { id: "s1", kind: "trooper", name: "Watch", x: 23, z: 37.6, yaw: 0, way: [[23, 37.6, -0.4, 4], [23, 29, 0, 4], [27, 26.4, Math.PI / 2, 4], [23, 29, Math.PI, 1]] },
  { id: "s2", kind: "drummer", name: "Watch", x: 39.4, z: 39.6, yaw: Math.PI, way: [[39.4, 39.4, Math.PI, 6], [33.6, 41.6, Math.PI, 3], [27.4, 41, -Math.PI / 2, 3]] },
  { id: "r1", kind: "sweeper", name: "Watch", x: 45, z: 26, yaw: Math.PI / 2, way: [[45, 26, Math.PI / 2, 3], [45, 37.4, 0, 3], [52, 38, Math.PI / 2, 4], [45, 38, -Math.PI / 2, 1]] },
  { id: "r2", kind: "warden", name: "Watch", x: 56, z: 31, yaw: Math.PI / 2, way: [[56, 31.4, Math.PI / 2, 4], [55.6, 26.8, Math.PI, 4], [48.4, 26.8, Math.PI, 5], [55.6, 26.8, 0, 1]] },
  { id: "r3", kind: "hauler", name: "Doorman", x: 51.9, z: 37.2, yaw: Math.PI / 2, way: [[51.9, 37.2, Math.PI / 2, 9], [54.6, 42.6, 0, 16]] },
  { id: "ren", kind: "ren", name: "Ren", x: 50, z: 46.4, yaw: Math.PI / 2, later: 1 },
]; // prettier-ignore
// the doors you came through: [box, where you stand again, height of your feet]
const BIG_BACK = [
  [[-3.5, 44, 5, 49.5], [1.6, 47.4, -0.2], 0],
  [[3, 18.6, 6, 21.6], [4, 20.4, -Math.PI / 2], 0],
  [[16, 14, 18.6, 18], [17.4, 16, 0], 0],
  [[27.4, 20.4, 31.6, 23], [29.4, 21.6, Math.PI / 2], 0],
  [[18, 29, 20.2, 32.4], [19, 30.6, 0], 0],
  [[42.5, 36.8, 44.6, 40.4], [43.4, 38.5, 0], 0],
  [[44.8, 22, 46.6, 24], [45.6, 22.8, Math.PI / 2], 0],
  [[40, 30, 42.4, 34], [41, 32.4, 0], 3],
  [[47.4, 28.9, 53.6, 35.6], [50.5, 34.7, -Math.PI / 2], 0],
];

// ---------- small tools ----------
const bigWho = id => (BIG.all ||= PEOPLE.filter(p => p.feet)).find(p => p.id === id);
// who is far away rests: they are drawn as they stand, but nothing of them is worked out (all: everybody is needed now)
function bigNear(all) {
  const R = BIG;
  bigWho("");
  for (const p of R.all) {
    const far = !all && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) > 26 && !(p.id === "vada" && R.vada === "walk") && !(p.id === "man" && R.man === "with"), i = PEOPLE.indexOf(p); // prettier-ignore
    if (far && i >= 0) PEOPLE.splice(i, 1);
    else if (!far && i < 0) PEOPLE.push(p);
  }
  for (const f of R.foes) {
    const far = !all && !f.dead && !f.awake && f.state === "idle" && !f.post.later && len2(f.p.x - BODY.x, f.p.z - BODY.z) > 30, i = FOES.list.indexOf(f); // prettier-ignore
    if (far && i >= 0) FOES.list.splice(i, 1);
    else if (!far && i < 0) FOES.list.push(f);
  }
}
const bigIn = (b, x = BODY.x, z = BODY.z) => x > b[0] && z > b[1] && x < b[2] && z < b[3];
const BIG_DECK = [16, 0, 42, 20.2], BIG_SHRINE = [18, 20.2, 42, 44.5], BIG_RING = [42.4, 21.8, 58, 44.5], BIG_HOLD = [47.4, 28.9, 53.6, 35.7], BIG_SPINE = [5.4, 44.9, 60, 54.6]; // prettier-ignore
const BIG_PIPES = { name: "The pipes", where: "all along the ship", at: [40, 3, 30], voice: "old", id: "vada" };
const bigFact = (k, v = true) => factSet("big." + k, v);
const bigCells = n => ((QUEST.cells = Math.max(0, (QUEST.cells || 0) + n)), (QUEST.showCells = 4));
const bigFood = () => ["ration", "flatbread", "tin", "broth"].find(id => typeof gearHas === "function" && gearHas(id));
// how much he thinks of you: what you were to him before, and what you know now
const bigTrust = () =>
  (fact("with.view") || 0) + (fact("fall.gave") === "ring" ? 2 : 0) + (BIG.heard ? 1 : 0) + (fact("big.asked") ? 1 : 0);
const bigAwake = () => FOES.list.some(f => !f.dead && f.awake);
// a thing to use. more: near, secs (how long your hands are busy), loud (how far that is heard), touch
function bigUse(at, say, go, more = {}) {
  const u = {
    near: 1.8, ...more, at,
    say: () => (BIG.busy || BIG.over ? "" : val(say)),
    go: () => {
      const secs = val(more.secs) || 0;
      if (!secs) return go();
      BIG.busy = { t: 0, secs, x: BODY.x, z: BODY.z, go, loud: val(more.loud) || 0, at: [...val(at)] };
      sfx("rattle", BIG.busy.at, 0.6);
    },
  }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
// use somebody: talk with them
const bigTalkTo = (id, when, tree, near = 2.2) => {
  const at = [0, 0, 0];
  bigUse(() => { const p = bigWho(id); return p ? vset(at, p.pos[0], p.neck.p[1], p.pos[2]) : vset(at, 0, -9, 0); }, () => (when() && bigWho(id) && !bigWho(id).hidden && !BIG.alarm ? "Talk" : ""), () => talkOpen(bigWho(id), tree()), { near, name: () => (bigWho(id) || {}).name }); // prettier-ignore
};
// out of the scene and free to walk
function bigFree(p) {
  delete SCENES.actors[p.id];
  for (const i of [0, 1]) p.sitting || armRest(p, i, 0.4);
  personLook(p, null);
}
// put somebody somewhere at once (only while you can't see it)
function bigPut(p, x, z, yaw) {
  delete SCENES.actors[p.id];
  Object.assign(p, {
    hidden: false,
    sitting: false,
    sit: 0,
    seat: null,
    leanWant: 0,
    dropWant: 0,
    crouchWant: 0,
    path: null,
    hipY: BONE.hip * p.k,
  });
  for (const i of [0, 1]) (armRest(p, i, 0.05), (p.arms[i].t = 1));
  personPlace(p, x, z, yaw);
}

// ---------- coming in ----------
function bigReady() {
  const P = PLACE, L = P.L, D = P.doors, R = BIG, T = isFrom("tinker"), H = isFrom("hauler"), Q = isFrom("thief"); // prettier-ignore
  for (const k in R) delete R[k];
  Object.assign(R, {
    t: 0,
    foes: [],
    alarm: 0,
    heat: 0,
    shots: 0,
    tries: 0,
    stare: 0,
    vada: "room",
    listen: 0,
    line: 0,
    man: "",
    pack: "",
    phase: 0,
    fight: "",
    zone: 0,
    lit: 1,
  });
  QUEST.cells ??= 8;
  P.uses.length = 0;
  while (FOES.shots.length < 110) FOES.shots.push({ on: false, mine: false, x: 0, y: 0, z: 0, vx: 0, vz: 0, h: 0, vy: 0, t: 0 });
  raidStop(5.5, 0.7, 54.6, 60, 8, 54.8); // (the panes of the long windows)
  const st = (n, ...b) => (R.stops[n] = raidStop(...b)); // prettier-ignore
  R.stops = {};
  (st("in", 2.5, 0, 45.2, 3.5, 2.05, 45.3),
    st("spine", 5.2, 0, 47, 5.3, 2.05, 48),
    st("cold", 3.5, 0, 21.7, 4.5, 2.05, 21.8),
    st("deck", 15.7, 0, 15.5, 15.8, 2.05, 16.5));
  (st("ring", 42.2, 0, 38, 42.3, 2.05, 39), st("gate", 49.5, 0, 44.7, 50.5, 2.05, 44.8), st("hold", 50, 0, 35.8, 51, 2.05, 35.9));
  (st("gduct", 11.9, 0, 30, 12, 1.2, 31.2), st("gshrine", 18, 0, 30, 18.1, 1.2, 31.2), st("gvent", 45, 0, 22, 46.2, 1.2, 22.06));
  L.cuts.forEach((m, i) => (st("cut" + i, m.x - 0.12, 0, 46, m.x + 0.12, 3.4, 53.5), R.stops["cut" + i](false)));
  for (const k of ["in", "cold", "deck", "ring", "hold"]) doorUse(D[k]);
  // the bar on the spine's door is on its own side; the gate has a wheel
  bigUse(
    [5.25, 1.2, 47.5],
    () => (D.spine.want ? "" : BODY.x > 5.3 ? "Lift the bar" : "Try the door"),
    () => {
      if (BODY.x > 5.3) return doorSet(D.spine, true);
      D.spine.shake = 0.45;
      sfx("locked", D.spine.at);
      hudTell("Barred from the other side. That is the short way, for later.", 4);
    },
  );
  bigUse([50, 1.2, 44.75], () => (D.gate.want || R.jam ? "" : BODY.z < 44.8 ? "Turn the wheel of the gate" : ""), () => (doorSet(D.gate, true), hudLine("Back to your ship: the long hall along her windows")), { secs: () => (R.peace ? 0.3 : H ? 1.2 : 2.2), loud: 3}); // prettier-ignore
  // the crawlways' grates
  const aside = (m, to, stop) => () => (
    (m.at[0] = to[0]),
    (m.at[2] = to[2]),
    (m.aside = true),
    R.stops[stop](false),
    sfx("toolFall", m.at, 0.5)
  );
  const slow = () => (Q || T ? 0.7 : 2);
  bigUse([11.95, 0.75, 30.6], () => (L.gDuct.aside ? "" : "Take the grate off"), aside(L.gDuct, [11.9, 0, 32], "gduct"), {
    secs: slow,
    loud: 2.6,
  });
  bigUse([18, 0.7, 30.6], () => (L.gShrine.aside ? "" : "Push the grate out"), aside(L.gShrine, [18.12, 0, 29.2], "gshrine"), {
    secs: 0.8,
    loud: 2,
  });
  bigUse([45.6, 0.7, 22], () => (L.gVent.aside ? "" : "Push the grate out"), aside(L.gVent, [47, 0, 22.12], "gvent"), {
    secs: 0.8,
    loud: 2,
  });
  bigUse([50.5, 3, 32.3], () => (L.lid.aside || BODY.y < 2 ? "" : R.vada === "room" ? "Lie still and listen" : "Lift the grating"), () => { // prettier-ignore
    if (R.vada === "room") return hudTell("They are right under you. Keep low, and hear them out.", 3);
    L.lid.aside = true;
    vset(L.lid.at, 50.5, 3.06, 34.5);
    sfx("toolFall", [50.5, 3, 32], 0.4);
  }, { near: 2.6, secs: () => (R.vada === "room" ? 0 : 1.2), loud: 2 }); // prettier-ignore
  // the coat
  bigUse([15.3, 1.3, 18.6], () => (R.coat ? "" : "Put on the patched coat"), () => ((R.coat = true), (L.coat.hidden = true), sfx("cloth", null, 1), hudTell("It smells of somebody's supper. In it you are one more tired person. Walk, and keep your hands empty.", 6))); // prettier-ignore
  // the fuses of the ring: its lamps
  bigUse([42.6, 1.45, 35.6], () => (L.r1.on || L.r3.on ? "Pull the fuses" : ""), () => { for (const l of [L.r1, L.r2, L.r3, L.r5, L.r6]) l.on = 0; sfx("lightsOut", [43, 1.4, 35], 0.6); const f = R.foes.filter(f => !f.dead && !f.awake && bigIn(BIG_RING, f.p.x, f.p.z)).sort((a, b) => len2(a.p.x - 43, a.p.z - 35) - len2(b.p.x - 43, b.p.z - 35))[0]; if (f) foeHears(f, 43.4, 35.6, 0.8); }); // prettier-ignore
  // the case on the table
  bigUse([48.8, 0.9, 29.85], () => (R.pack || R.vada === "room" ? "" : "Take the case"), () => { R.pack = "you"; L.pack.hidden = true; L.packLamp.on = 0; sfx("pickup", null, 1); hudTell(fact("big.truth") ? "It hums against your ribs, like something thinking." : "Heavier than it looks. It is warm.", 4); }, { near: 2 }); // prettier-ignore
  // people
  (bigTalkTo("tove", () => true, bigToveTalk),
    bigTalkTo("oda", () => true, bigOdaTalk, 2.5),
    bigTalkTo("pim", () => !R.kidGo, bigPimTalk),
    bigTalkTo("yun", () => true, bigYunTalk),
    bigTalkTo("ferro", () => true, bigFerroTalk, 2.4));
  (bigTalkTo("man", () => !R.man && R.vada !== "room", bigManTalk, 2.3),
    bigTalkTo("vada", () => R.vada === "room" && !R.man, bigVadaTalk, 2.6));
  // home
  bigUse([-1.95, 1.2, 45.4], () => ((R.left || R.man || R.alone || R.pack) && D.mine.open > 0.5 ? "Go aboard your ship" : ""), bigEnd, { near: 2.2 });
  hudLine("Find where they keep him");
}
// they are made a little a frame while you stand in the lock
function* bigMake() {
  const n = {};
  for (const d of BIG_FOES) {
    const i = (n[d.kind] = (n[d.kind] ?? -1) + 1), p = yield* personSteps(foeWho(d, i)), f = foeMake(d, i, p); // prettier-ignore
    f.post = d;
    if (d.later) foeAway(f);
    if ((BIG.gone || []).includes(d.id)) foeAway(f);
    BIG.foes.push(f);
    yield;
  }
}
const bigFoe = id => BIG.foes.find(f => f.post.id === id);

// ---------- what they hear and see ----------
function bigNotice(f, d) {
  const R = BIG;
  if (R.peace) return 0;
  if (R.fight === "on" && f.kind !== "ren") return 0; // (Ren fights alone: they stand back, and the red lamps wait)
  if (R.alarm || GRAB.f || FIGHT.t - (R.shotAt ?? -9) < 5) return 1;
  const odd = BODY.low > 0.5 || BODY.pace > 1.6;
  if (!R.coat) return 1;
  if (odd) return 0.6;
  if (R.bowl) return 0;
  return bigIn(BIG_RING) ? (d < 3 ? 0.9 : 0.4) : d < 1.4 ? 0.1 : 0;
}
// the ship wakes: red lamps, everybody who is left comes looking, the people of the deck pull their children in
function bigShout(why) {
  const R = BIG;
  if (R.alarm || R.peace || R.over) return;
  bigNear(true);
  R.alarm = 0.001;
  R.bowl = false;
  bigFact("alarm");
  say(BIG_PIPES, why || "Strangers aboard. Doors shut. Children in.", 3.4);
  sfx("raidHorn", null, 0.8);
  for (const id of ["tove", "oda", "pim", "yun", "bigkid", "bigq1", "ferro"]) {
    const p = bigWho(id), to = { tove: [18.4, 15.2], oda: [27, 4.2], pim: [41, 17.6], yun: [40.4, 15.4], bigkid: [40.4, 17.4], bigq1: [25.4, 4.6], ferro: [23.4, 24.4] }[id]; // prettier-ignore
    if (!p || p.hidden) continue;
    bigFree(p);
    p.sitting && personStand(p);
    personWalk(p, [to], 1.6, to[1] < 10 ? Math.PI / 2 : -Math.PI / 2);
    p.crouchWant = 0.45;
  }
  for (const f of FOES.list) if (!f.dead && !f.off && !f.awake && f.kind !== "ren") foeHears(f, BODY.x, BODY.z, 0.85);
}
// peace: nobody lifts a hand any more, the gate opens, and people come to the long hall to see you go
function bigPeace(words) {
  const R = BIG;
  bigNear(true);
  R.peace = true;
  R.alarm = 0;
  R.calmT = 0;
  for (const f of FOES.list)
    if (!f.dead && !f.off)
      Object.assign(f, { awake: false, wary: false, seen: 0, state: "idle", blow: null, charge: 0, ways: 0, wayN: -1 });
  for (const s of FOES.shots) s.on = false;
  worldAfter(1.6, () => say(BIG_PIPES, words || "Let them pass. All of you. Let them pass.", 3.4));
  (doorSet(PLACE.doors.hold, true), doorSet(PLACE.doors.gate, true));
  hudLine("The gate is open. Go home");
  const row = [["tove", 44, 47.2], ["oda", 36, 47.4], ["bigq1", 32, 52.4], ["pim", 24.6, 48.9], ["bigkid", 23.4, 52.3], ["yun", 22.2, 52.6], ["ferro", 10.4, 47.4]]; // prettier-ignore
  for (const [id, x, z] of row) { const p = bigWho(id); if (p) (bigPut(p, x, z, z < 50 ? Math.PI / 2 : -Math.PI / 2), personLook(p, "you")); } // prettier-ignore
}
// the hearth takes: every lamp on the ship comes up
function bigWake() {
  BIG.hearth = 0.001;
  sfx("lightsOn", null, 1);
}

// ---------- the last hall ----------
function bigSpine(dt) {
  const R = BIG, L = PLACE.L, D = PLACE.doors, f = bigFoe("ren"); // prettier-ignore
  if (R.peace || !f) return;
  if (!R.fight) {
    if (!bigIn(BIG_SPINE) || BODY.z < 45.9) return;
    R.left = true;
    if (R.kid === "friend" && !R.alarm && !fact("big.alarm")) {
      // the child keeps a promise: Ren stands behind a shut gate
      if (BODY.x > 47.6) return;
      R.fight = "jam";
      R.jam = true;
      doorSet(D.gate, false);
      const at = [50, 1.4, 44.9], ren = { name: "Ren", where: "behind the gate", at, voice: "low", id: "ren" }; // prettier-ignore
      worldAfter(
        0.8,
        () => (
          say({ name: "Pim", where: "behind the gate", at, voice: "child", id: "pim" }, "I put the pin in! Go!", 2),
          sfx("slam", at, 0.8)
        ),
      );
      worldAfter(3.2, () => (sfx("slam", at, 1), say(ren, "Pim! Open this gate! Pim!", 2.6)));
      worldAfter(6.5, () => sfx("slam", at, 0.9));
      worldAfter(9, () => say(ren, "...Runner. Look after him, then. If you can.", 3));
      bigFact("ren", "never");
      R.dim = 0.001;
      return;
    }
    if (BODY.x > 47.4) return;
    R.fight = "on";
    R.phase = -1;
    renPhase(0);
    return;
  }
  if (R.dim) {
    // her lamps go out one after the other behind you
    R.dim += dt;
    L.p.forEach(l => l.at[0] > BODY.x + 4 && l.on && ((l.on = 0), sfx("lightsOut", l.at, 0.5)));
  }
  if (R.fight === "on") renTick(f, dt);
}
function renPhase(n) {
  const R = BIG, L = PLACE.L, f = bigFoe("ren"), A = REN_AT[n], P = REN_PHASES[n]; // prettier-ignore
  R.phase = n;
  R.through = false;
  L.cuts.forEach((m, i) => (m.go = i === n || i === n - 1 ? 1 : 0));
  if (n) L.cuts[n - 1].go = 0; // (it comes down when both of you are through)
  if (f.off || f.dead) (foeBack(f, 50, 46.2, Math.PI / 2), (f.hp = FOE_KINDS.ren.hp), doorSet(PLACE.doors.gate, true));
  f.K = { ...FOE_KINDS.ren, blows: P.blows, casts: P.casts, rest: P.rest };
  f.blowN = f.castN = 0;
  f.awake = true;
  f.lx = BODY.x;
  f.lz = BODY.z;
  say(f.p, n ? P.say : "Runner. " + P.say, 3);
  if (n === 2) for (const l of L.p) ((l.on = 0), sfx("lightsOut", [18, 3, 50], 0.7));
  if (!n) for (const q of R.foes) if (q !== f && !q.dead && !q.off && !bigIn(BIG_SPINE, q.p.x, q.p.z)) (foeBack(q, q.post.x, q.post.z, q.post.yaw), Object.assign(q, { awake: false, wary: false, state: "idle", wayN: 0, stay: 1.5 })); // prettier-ignore
  if (!n)
    (sfx("slam", [40, 3, 50], 1),
      (FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1)),
      hudTell("Ren, who keeps the gate. Read the flower, and walk with it.", 4));
}
function renTick(f, dt) {
  const R = BIG, L = PLACE.L, max = FOE_KINDS.ren.hp, n = R.phase; // prettier-ignore
  if (f.dead) return renDown(f, true);
  f.wary = true;
  if (!FIGHT.down && !f.awake) ((f.awake = true), (f.state = "think"), (f.lx = BODY.x), (f.lz = BODY.z));
  if (R.move) {
    // between two parts: Ren goes on ahead of you, and nothing hurts either of you
    R.move += dt;
    f.hp = Math.max(f.hp, R.hp);
    const A = REN_AT[n + 1],
      c = L.cuts[n];
    f.blow = null;
    f.charge = 0;
    if (R.move < 1.3) return void Object.assign(f, { state: "stagger", t: 0, wait: 1 });
    f.state = "go";
    f.fast = 5;
    f.t = 0;
    f.castT = 3;
    f.stepT = 9; // prettier-ignore
    if (!f.ways && len2(f.p.x - A.ren[0], f.p.z - A.ren[1]) > 1) navWay(f, ...A.ren);
    if (R.move > 7 && f.p.x >= c.x - 1.6) personPlace(f.p, ...A.ren, 0);
    if (BODY.x < c.x - 1.6 && f.p.x < c.x - 1.6)
      ((R.move = 0), renPhase(n + 1), (c.go = 1), sfx("slam", c.at, 1), bigMateThrough(c.x));
    return;
  }
  const floor = n < 2 ? (max * (2 - n)) / 3 : 1;
  if (f.hp > floor) return;
  if (n < 2) {
    f.hp = R.hp = floor;
    R.move = 0.001;
    L.cuts[n].go = 0;
    for (const s of FOES.shots) s.on = false;
    FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 2);
    sfx("lift", L.cuts[n].at, 1);
    foeStagger(f, [-1, 0, 0], 1);
    say(f.p, ["Further. I'm not done.", "...Good. You're good. Further."][n], 2.2);
    hudTell("The plate goes up. After her.", 3);
  } else renDown(f, false);
}
// she is beaten: on her knees, unless your last blow was too much
function renDown(f, dead) {
  const R = BIG;
  R.fight = "over";
  for (const s of FOES.shots) s.on = false;
  for (const c of PLACE.L.cuts) c.go = 0;
  PLACE.L.p.forEach(l => (l.on = 1));
  bigFact("ren", dead ? "dead" : "beaten");
  sfx("lift", [12.8, 2, 50], 1);
  hudLine("Back to your ship");
  if (dead) return;
  f.hp = 1;
  Object.assign(f, { state: "stagger", t: 0, wait: 1e9, blow: null, charge: 0, kickX: 0, kickZ: 0 });
  R.kneel = f;
  worldAfter(
    1.4,
    () =>
      R.kneel &&
      say(
        f.p,
        R.man === "dead" ? "He is dead and you won. Look how it looks." : "Enough. ...Enough. Go. Tell them we are still here.",
        4,
      ),
  );
}
// whoever walks with you is never shut out by a plate
function bigMateThrough(x) {
  const m = MATE.p;
  if (!MATE.on || !m || m.pos[0] < x - 0.8) return;
  bigPut(m, x - 1.6, clamp(BODY.z + 1.4, 46.8, 53), Math.PI);
  mateStart(m);
}

// ---------- the clock of it ----------
function bigTick(dt) {
  const R = BIG, P = PLACE, L = P.L, D = P.doors; // prettier-ignore
  R.t += dt;
  if (!R.came && R.t > 1.1) ((R.came = true), doorSet(D.mine, true));
  for (const k of ["in", "spine", "cold", "deck", "ring", "gate", "hold"]) R.stops[k](D[k].open < 0.5);
  L.cuts.forEach((m, i) => { if (m.k !== m.go) ((m.k += clamp(m.go - m.k, -dt * 0.7, dt * 2.2)), (m.at[1] = 3.5 * (1 - m.k)), m.k === 1 && sfx("slam", m.at, 1)); R.stops["cut" + i](m.k > 0.4); }); // prettier-ignore
  bigLamps(dt);
  if (FIGHT.place !== P) return;
  if (!R.made) {
    R.work ||= bigMake();
    const t0 = performance.now();
    do if (R.work.next().done) ((R.made = true), R.snap || bigSnap(0));
    while (!R.made && performance.now() - t0 < 2.4);
    return;
  }
  if ((R.nearT = (R.nearT || 0) - dt) < 0) ((R.nearT = 0.4), bigNear(!!R.alarm && !R.left));
  if (R.busy) {
    const b = R.busy;
    if (len2(BODY.x - b.x, BODY.z - b.z) > 0.8 || FIGHT.down) R.busy = null;
    else {
      const k = Math.floor((b.t += dt) / 0.7);
      if (k !== b.k && b.loud) ((b.k = k), sfx("rattle", b.at, 0.35), noiseMake(b.at[0], b.at[2], b.loud, 0.4));
      if (b.t >= b.secs) ((R.busy = null), b.go());
    }
  }
  if (FIGHT.stats.shots !== R.shots) ((R.shots = FIGHT.stats.shots), (R.shotAt = FIGHT.t), bigShot());
  // among people who have not seen you for what you are, the gun stays under the coat until you raise it
  const calm = !bigAwake() && !R.alarm && R.fight !== "on" && !GUN.held && !GUN.firing && (R.peace || BODY.y > 2.7 && bigIn(BIG_HOLD) || (R.coat && (bigIn(BIG_DECK) || bigIn(BIG_SHRINE)))); // prettier-ignore
  R.low = clamp((R.low || 0) + (calm ? dt : -dt * 3) / 0.6, 0, 1);
  if (R.low > 0) GUN.up = Math.min(GUN.up, 1 - R.low);
  const up = bigAwake();
  if (up && !R.alarm && !R.peace && R.fight !== "on" && (R.heat += dt) > 5) bigShout();
  if (!up) R.heat = Math.max(0, R.heat - dt * 0.5);
  if (R.alarm) {
    R.alarm += dt;
    R.calmT = up ? 0 : (R.calmT || 0) + dt;
    if (R.calmT > 20)
      ((R.alarm = 0),
        (R.heat = 0),
        R.fight || say(BIG_PIPES, "Quiet again. Keep your eyes open. Nobody goes near the red room.", 3.4));
  }
  (bigDeck(dt), bigListen(dt), bigSpine(dt));
  // the last door you came through, while nobody is after you
  if (!up && !R.alarm && !FIGHT.down && BODY.ground && R.fight !== "on") {
    const z = BIG_BACK.findIndex(q => bigIn(q[0]) && Math.abs(BODY.y - q[2]) < 0.4);
    if (z >= 0 && z !== R.zone) ((R.zone = z), bigSnap(z));
  }
  // you step into the red room while she is there
  if (R.vada === "room" && !R.met && !R.man && !TALK.on && BODY.y < 1 && bigIn(BIG_HOLD) && !FIGHT.down)
    ((R.met = true), talkOpen(bigWho("vada"), bigVadaTalk()));
  // he walks with you
  const m = bigWho("man");
  if (R.man === "with" && m) {
    if (R.rise && !m.sitting && m.sit <= 0) ((R.rise = false), bigFree(m), mateStart(m));
    const hide = R.fight === "on" && !R.move && !R.rise && !FIGHT.down; // (while Ren fights you he keeps down by the windows, out of your line)
    if (hide !== !!R.hid) {
      R.hid = hide;
      m.crouchWant = hide ? 1 : 0;
      if (hide) (mateStop(), personWalk(m, [[REN_AT[R.phase].you[0] + 3.4, 52.9]], 2.1, Math.PI));
    }
    if (hide) m.crouch += ((m.path ? 0.3 : 1) - m.crouch) * Math.min(1, dt * 3);
    else if (R.rise || !MATE.on) m.sit > 0 || mateStart(m);
    else mateTick(dt);
    if (MATE.on && len2(m.pos[0] - BODY.x, m.pos[2] - BODY.z) > 11 && BODY.y < 0.5) (bigPut(m, BODY.x - Math.cos(BODY.yaw) * 2, BODY.z - Math.sin(BODY.yaw) * 2, BODY.yaw), clearAt(m.pos[0], m.pos[2], 0.2) ? mateStart(m) : bigPut(m, BODY.x, BODY.z, BODY.yaw), mateStart(m)); // prettier-ignore
  }
  if (R.kneel) { const p = R.kneel.p; p.crouchWant = 1; p.crouch += (1 - p.crouch) * Math.min(1, dt * 3); p.leanWant = 0.35; if (R.kneel.dead) ((R.kneel = null), bigFact("ren", "dead")); } // prettier-ignore
  if (bigIn(BIG_SPINE) && BODY.z > 45.9) R.left = true;
  if (R.peace && R.left && !R.said && BODY.x < 27)
    ((R.said = true), bigWho("pim") && say(bigWho("pim"), R.man === "stays" ? "He's staying! Vada said!" : "Bye, runner.", 2.4));
}
// lamps: the alarm's red, and the hearth
function bigLamps(dt) {
  const R = BIG, L = PLACE.L, red = R.alarm || (R.fight === "on" && R.phase === 2) ? 0.5 + 0.35 * Math.sin(R.t * 3.2) : 0; // prettier-ignore
  for (const l of L.red) l.on += (red - l.on) * Math.min(1, dt * 5);
  if (!R.hearth) return;
  R.hearth = Math.min(1, R.hearth + dt / 5);
  const k = smooth(R.hearth), low = R.faint ? 0.45 : 1; // prettier-ignore
  L.heart.hidden = k < 0.15 || (k < 0.7 && Math.sin(R.t * 40) > k * 2);
  L.heartLamp.on = k * low * (0.94 + 0.06 * Math.sin(R.t * 2));
  for (const key of [
    "d1",
    "d2",
    "d3",
    "d4",
    "d5",
    "d6",
    "kitchen",
    "school",
    "mend",
    "w1",
    "w2",
    "w3",
    "c1",
    "c2",
    "r1",
    "r2",
    "r3",
  ])
    L[key].on = lerp(1, 1.5, k * low);
  for (const l of L.p) l.on = lerp(1, 1.45, k * low);
}
// a shot of yours: the whole deck hears it; in the red room he stands between
function bigShot() {
  const R = BIG;
  if (R.peace && R.man !== "dead" && !bigIn(BIG_SPINE)) return;
  const m = bigWho("man");
  if (bigIn(BIG_HOLD) && BODY.y < 2 && m && !R.man && R.vada === "room" && AIMD) {
    const x = m.pos[0] - BODY.x, z = m.pos[2] - BODY.z, v = bigWho("vada"), vx = v.pos[0] - BODY.x, vz = v.pos[2] - BODY.z, off = (a, b) => Math.abs(turnTo(BODY.yaw, Math.atan2(b, a))); // prettier-ignore
    if (off(x, z) < 0.35 || off(vx, vz) < 0.45) return bigKilled();
  }
  if (!R.alarm && !R.peace) bigIn(BIG_DECK) || bigIn(BIG_HOLD) ? bigShout() : (R.heat += 2);
}
function bigKilled() {
  const R = BIG, m = bigWho("man"), v = bigWho("vada"); // prettier-ignore
  if (R.man === "dead") return;
  if (TALK.on) talkShut();
  R.man = "dead";
  R.vada = "still";
  bigFact("man", "dead");
  m.dropWant = 0.9;
  m.leanWant = 0.75;
  m.shut = true;
  m.leanV = (m.leanV || 0) + 3;
  delete SCENES.actors.man;
  sfx("grunt", m.pos, 1);
  delete SCENES.actors.vada;
  worldAfter(
    0.7,
    () => (
      say(v, "No. No, no. He was getting up. He was getting up to stop us both.", 4),
      personWalk(v, [[50.2, 31.7]], 1.1, -0.6)
    ),
  );
  worldAfter(
    5.2,
    () => (
      say(v, "Take your case, runner. Take it and see if it warms you.", 3.4),
      (R.vada = "still"),
      bigShout("He is dead. The runner killed him. Shut every door.")
    ),
  );
  hudLine("Get out: the gate south of the red room");
}

// the people of the deck look at strangers
function bigDeck(dt) {
  const R = BIG;
  if (!bigIn(BIG_DECK) || BODY.y > 2 || R.peace || R.alarm || TALK.on) return void (R.stare = Math.max(0, R.stare - dt * 0.2));
  const odd = R.coat ? (BODY.pace > 2.6 ? 0.5 : 0) : 1;
  let who = null, d = 8; // prettier-ignore
  for (const id of ["tove", "oda", "yun", "bigq1"]) { const p = bigWho(id); if (!p || p.hidden) continue; const l = len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z); if (l < d && (l < 2 || Math.abs(turnTo(p.yaw, Math.atan2(BODY.z - p.pos[2], BODY.x - p.pos[0]))) < 1.35) && seesYou(p.pos[0], 1.5, p.pos[2])) ((d = l), (who = p)); } // prettier-ignore
  if (!who || !odd) return void (R.stare = Math.max(0, R.stare - dt * 0.12));
  const was = R.stare;
  R.stare += dt * odd * lerp(0.35, 1, SNEAK.light) * lerp(1, 0.45, BODY.low) * (d < 3 ? 0.2 : 0.11);
  if (R.stare > 0.3 && was <= 0.3)
    (personLook(who, "you"),
      say(
        who,
        who.id === "tove"
          ? "You'll freeze like that. Where's your coat? ...Whose are you?"
          : "Who's that? That's not one of ours.",
        3,
      ));
  if (R.stare > 0.75 && was <= 0.75) say(who, "You're not from here. I'm calling. I am calling now.", 2.4);
  if (R.stare > 1.05) bigShout();
}

// ---------- over their heads ----------
const BIG_HEAR = [
  ["vada", "You have eaten nothing since they brought you.", 3], ["man", "I saw the queue for it.", 2.4], ["vada", "Then you saw why you're here. Say the word to it. It wakes, and it lights the hearth.", 4.6],
  ["man", "It is not a lamp, Vada. It is a mind. The last ship that asked it for fire burned. Forty thousand people.", 5.2], ["vada", "That's what the Upper Rings told you.", 2.6], ["man", "I was there. I carried it out.", 2.8],
  ["vada", "And then you carried it past my door. With one runner, and no guard.", 3.8], ["man", "...So that you could take it from me. If I give it, they hang everyone who knows my name. If I'm robbed, they don't.", 5.6],
  ["vada", "So you meant us to have it.", 2.2], ["man", "Until I saw you have children here.", 3], ["vada", "And your runner? Did your runner know?", 2.6], ["man", "No. That one is on me.", 2.8],
  ["vada", "I ask you once more at the next bell. Then I open it without you. Ren sits at the gate, and Ren doesn't sleep.", 5],
]; // prettier-ignore
function bigListen(dt) {
  const R = BIG;
  if (R.vada === "walk") {
    // she goes to the hearth, to ask it what to do
    const v = bigWho("vada"), D = PLACE.doors; // prettier-ignore
    if (len2(v.pos[0] - 50.5, v.pos[2] - 35.8) < 1.6) doorSet(D.hold, true);
    if (len2(v.pos[0] - 42.3, v.pos[2] - 38.5) < 1.6) doorSet(D.ring, true);
    R.walkT = (R.walkT || 0) + dt;
    if (v.path && R.walkT > 26 && len2(v.pos[0] - BODY.x, v.pos[2] - BODY.z) > 6) ((v.path = null), bigPut(v, 34.6, 36.6, -2.4)); // (somebody stood in her way)
    if (!v.path) ((R.vada = "out"), personLook(v, [30, 4, 32.6]), doorSet(D.ring, false));
    return;
  }
  const near = BODY.y > 2.7 && bigIn([46.4, 28.9, 53.6, 35.6]);
  if (R.vada !== "room" || R.man || R.met || !near || R.alarm) return;
  if ((R.listen -= dt) > 0) return;
  if (R.line < BIG_HEAR.length) {
    const [id, words, secs] = BIG_HEAR[R.line++];
    if (R.line === 1) hudLine("Keep still. Hear them out");
    if (R.line === 8) (bigFact("truth"), (R.heard = true));
    say(bigWho(id), words, secs);
    R.listen = HUD.bubbles[HUD.bubbles.length - 1].t + 0.25; // (each lets the other finish)
    return;
  }
  const v = bigWho("vada");
  R.vada = "walk";
  R.heard = true;
  bigFree(v);
  personWalk(
    v,
    [
      [50.5, 34.4],
      [50.5, 37.4],
      [46, 38.5],
      [43.4, 38.5],
      [41, 38.5],
      [37, 38.2],
      [34.6, 36.6],
    ],
    1.25,
    -2.4,
  );
  hudLine("She is gone. He is alone down there");
}

// ---------- falling, and up again ----------
function bigSnap(z) {
  const R = BIG;
  R.snap = { z, coat: R.coat, bowl: R.bowl };
  if (R.made && QUEST.on) saveNow();
}
// up again at the last door: who has fallen stays down; against Ren you stand up at the start of the part you were in
function bigAgain() {
  const R = BIG, S = R.snap || { z: 0 }, boss = R.fight === "on"; // prettier-ignore
  R.tries++;
  bigNear(true);
  if (GRAB.f) grabEnd();
  for (const s of FOES.shots) s.on = false;
  for (const f of R.foes) {
    if ((f.dead && !f.off) || f.post.later || f.off) continue;
    foeBack(f, f.post.x, f.post.z, f.post.yaw);
    Object.assign(f, {
      awake: false,
      wary: false,
      state: "idle",
      hp: f.K.hp,
      wayN: 0,
      stay: 1.5,
      lx: f.post.x,
      lz: f.post.z,
      asked: false,
    });
    f.p.look_ = null;
  }
  Object.assign(R, { alarm: 0, heat: 0, calmT: 0, stare: 0, busy: null, coat: S.coat || R.coat, bowl: S.bowl });
  let [, at, y] = BIG_BACK[S.z]; // prettier-ignore
  if (boss) {
    const n = R.phase, A = REN_AT[n], f = bigFoe("ren"); // prettier-ignore
    at = [...A.you, Math.PI];
    y = 0;
    R.move = 0;
    foeBack(f, ...A.ren, 0);
    f.hp = (FOE_KINDS.ren.hp * (3 - n)) / 3;
    f.castT = 2;
    f.wait = 1.6;
  }
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, down: 0, mercy: 1.4, hurt: 0 });
  for (const id of GUN.have || []) if (GUNS[id] && GUNS[id].load) GUN.load[id] = GUNS[id].load;
  GUN.state = "ready";
  KEYS.Mouse0 = GUN.firing = false;
  bodyPlace(at[0], at[1], at[2], y);
  (vset(MOVE.ok, at[0], y, at[1]), vset(MOVE.ok2, at[0], y, at[1]));
  if (boss)
    (renPhaseAgain(), R.man === "with" && (bigPut(bigWho("man"), at[0] + 1.6, at[1] + 1.2, Math.PI), mateStart(bigWho("man"))));
  if (R.tries === 2 && !boss)
    hudTell("The steam hides you. A coat, a crawlway, a child who knows the ship: there is more than one way in.", 7);
}
const renPhaseAgain = () => PLACE.L.cuts.forEach((m, i) => (m.go = i === BIG.phase || i === BIG.phase - 1 ? 1 : 0));

// ---------- what is done with him ----------
// how: "quiet" "talk" "fight"
const bigHow = () =>
  BIG.foes.filter(f => f.dead && !f.off).length > 3 || BIG.man === "dead" || ["beaten", "dead"].includes(fact("big.ren"))
    ? "fight"
    : BIG.peace || BIG.bowl || BIG.met
      ? "talk"
      : "quiet";
function bigCome() {
  const R = BIG, m = bigWho("man"); // prettier-ignore
  R.man = "with";
  R.rise = true;
  bigFact("man", "with");
  delete SCENES.actors.man;
  personLook(m, "you");
  personStand(m);
  hudLine(R.peace ? "The gate is open. Go home, both of you" : "Get him out: the gate south of the red room");
}
function bigStay(faint) {
  const R = BIG;
  R.man = "stays";
  R.pack ||= "them";
  R.faint = faint;
  bigFact("man", "stays");
  worldAfter(3, bigWake);
}
// a talk with both of them: a part with `by` is said by that one, and your eyes go to who speaks
function bigTwo(tree) {
  for (const n of Object.values(tree.nodes)) {
    const run = n.run, id = n.by || "vada"; // prettier-ignore
    n.run = () => {
      const p = bigWho(id);
      if (TALK.person !== p) ((TALK.person = p), bodyGaze(p.head, 1.6, 0, -0.1, 2.4));
      if (run) run();
    };
  }
  return tree;
}
function bigVadaTalk() {
  const R = BIG, m = () => bigWho("man"), knows = () => !!fact("big.truth"), word = v => bigFact("vada", v); // prettier-ignore
  const ask = [
    ["What is in that case?", "what", null, { need: () => !knows() }],
    ["I heard you both. Through the roof", "heard", null, { need: () => !!R.heard && !R.told }],
    ["What do you people need him for?", "need", null, { need: () => !R.askedNeed }],
    ["Ask him what he wants. Nobody has", "asked", () => bigFact("asked"), { need: () => knows() && !fact("big.asked") }],
    ["Keep the case. He comes with me", "deal", null, { need: knows }],
    ["Then he stays, and it stays. Light your hearth", "side", null, { need: knows }],
    ["Your rods are cracked, not dead. Give me a minute with the drawings", "tinker", null, { need: () => isFrom("tinker"), tag: "Tinker" }],
    ["My house put its name under the paper that took your vote", "fallen", null, { need: () => isFrom("fallen"), tag: "Fallen house" }],
    ["The Drift takes who it takes. It never asked for help", "choir", null, { need: () => isFrom("choir"), tag: "Child of the choir" }],
    ["I walked past seven of yours to get here. Count who could be next", "guard", null, { need: () => isFrom("guard") || isFrom("thief"), tag: isFrom("guard") ? "Guard" : "Thief" }],
    ["He's coming with me. Now", "gun"],
    ["I shouldn't have come. I'm going", "go"],
  ]; // prettier-ignore
  return bigTwo({
    start: "start",
    nodes: {
      start: {
        say: [
          R.bowl
            ? "Put the bowl down, Oda's girl. ...You are not Oda's girl."
            : "Stand still. ...I know that jacket. You're the runner.",
          "We left you air. You had a whole dark to go home through. And you came in here.",
        ],
        opts: ask,
      },
      what: {
        say: [
          "A mind. Older than all of this. It knows how to light a fire that does not go out.",
          "It wakes for one voice. His. And he will not speak to it.",
          "Tell your runner why, then. Go on.",
        ],
        next: "whatHim",
      },
      whatHim: { by: "man", say: ["The last ship that asked it for fire burned. Forty thousand people. I carried it out."], run: () => bigFact("truth"), opts: ask }, // prettier-ignore
      heard: {
        say: ["Then you know more than my own guard.", "You know he put himself in my way on purpose. And you in it with him."],
        run: () => (R.told = true),
        next: "heardHim",
      },
      heardHim: { by: "man", say: ["I'm sorry, runner. I needed to be robbed by somebody honest."], opts: ask },
      need: {
        say: [
          R.need
            ? "You sat with Ferro. So you know. One more winter, he says. He's kind. It's less."
            : "Eleven thousand people behind that door, one cold hearth, and no vote in what we are given.",
          "We don't want your ships. We want to be warm without asking.",
        ],
        run: () => (R.askedNeed = true),
        opts: ask,
      },
      asked: {
        say: ["...No. Nobody has.", "Well? What do you want?"],
        next: "askedHim",
      },
      askedHim: { by: "man", say: ["I want it lit by somebody who is afraid of it. I think that's you, Vada.", "I'd have to stay and be sure."], opts: ask },
      deal:
        fact("fall.gave") === "key" || bigTrust() >= 1
          ? {
              say: [
                "A case without his word is a box.",
                fact("fall.gave") === "key"
                  ? "...That's the key. He gave you the key."
                  : "...He's nodding at you. Forty hours I have asked, and he nods at you.",
              ],
              opts: [
                ["Say the word to it. Then we go home", "dealt"],
                ["No. Not yet", "back"],
              ],
            }
          : {
              say: [
                "A case without his word is a box. And he won't say it for you. Look at him.",
                "You carried him. You never asked him one thing.",
              ],
              opts: ask,
            },
      dealt: {
        say: [
          "Listen. It's counting. ...It's warm.",
          "Take him. Before I ask for more. And runner: I give you my word, and you give me yours. Nobody hears where it is.",
        ],
        run: () => ((R.pack = "them"), word("word"), bigFact("end", "deal")),
        next: "dealtHim",
      },
      dealtHim: { by: "man", say: ["If it goes wrong you will see it, from wherever you are."], next: "dealt2" },
      dealt2: { say: ["Go. They'll let you by."], run: () => (bigPeace(), bigCome(), worldAfter(2, bigWake)), next: null },
      side: {
        say: ["...You mean it.", "I had a speech ready for you. I had it since the lock."],
        next: "sideHim",
      },
      sideHim: { by: "man", say: ["Thank you, runner. ...Tell them I was robbed."], opts: [["Tell them yourself, one day", "sided"], ["Wait. I take that back", "back"]] }, // prettier-ignore
      sided: {
        say: ["There's a berth here with your number on it, if you ever have none.", "Open the gate for the runner!"],
        run: () => (
          word("word"),
          bigFact("end", "stay"),
          bigStay(false),
          bigPeace("Let the runner pass. The runner is one of ours tonight.")
        ),
        next: null,
      },
      tinker: {
        say: [
          "Ferro said that once. Then his hands went.",
          "...Sleeves up to the shoulder, and it knocks. It knocks! You've given me a winter. I won't need to be brave for a winter.",
          "Take him, and his box. We're not thieves when we're warm.",
        ],
        run: () => ((R.pack = "man"), word("word"), bigFact("end", "deal"), (R.faint = true)),
        next: "freed",
      },
      fallen: {
        say: [
          "Which house?",
          "...Say it out loud, in the lane, when you get home. Say it where they can hear, and he can walk out of here.",
          "I'd rather have one of you saying that than ten of him saying nothing.",
        ],
        opts: [
          ["I'll say it. You have my name on that", "swear"],
          ["I can't promise that", "back"],
        ],
      },
      swear: {
        say: ["Then you've paid more than they ever did. Take him. The box stays till I hear it said."],
        run: () => ((R.pack = "them"), word("word"), bigFact("swore"), bigFact("end", "deal")),
        next: "freed",
      },
      choir: {
        say: [
          "Don't you sing that at me. I buried my daughter to it.",
          "...No. Go on. The second part. She liked the second part.",
          "...He can go. He can go. I'd forgotten how it ended.",
        ],
        run: () => ((R.pack = "them"), word("word"), bigFact("end", "deal")),
        next: "freed",
      },
      guard: { say: ["Seven. ...And you hurt " + (BIG.foes.some(f => f.dead && !f.off) ? "some of them." : "none of them."), BIG.foes.some(f => f.dead && !f.off) ? "Then it was never a talk, was it? Ren!" : "I'd be a fool to call the eighth. Take him. The box is mine. And I will move my watch."], run: () => { if (BIG.foes.some(f => f.dead && !f.off)) return void (R.quarrel = true); R.pack = "them"; word("word"); bigFact("end", "deal"); }, next: BIG.foes.some(f => f.dead && !f.off) ? "ren" : "freed" }, // prettier-ignore
      freed: {
        say: ["Up. You're going home with your runner."],
        run: () => (bigPeace(), bigCome(), R.faint && worldAfter(2.5, bigWake)),
        next: null,
      },
      gun: {
        say: [
          "Then you'll have to shoot past him. He's sitting right there, and he's quick for a tired man.",
          "Look where your hand is. Then tell me again.",
        ],
        opts: [
          ["Leave my hand where it is. Get up, we're going", "ren"],
          ["Put my hand down", "back"],
          ["Shoot", null, () => ((FIGHT.stats.shots = R.shots = FIGHT.stats.shots + 1), sfx("spit", null, 1), bigKilled())],
        ],
      },
      ren: {
        say: ["Ren! The gate!", "Take him, then. See how far that is."],
        run: () => (word("alive"), (R.pack ||= "them"), bigCome(), bigShout("The runner has him. Shut the long hall.")),
        next: null,
      },
      back: { say: ["Then talk. I have until the bell."], opts: ask },
      go: {
        say: ["Go, then. The way you came. I haven't seen you.", "It's what everybody does."],
        run: () => (
          word("alive"),
          (R.alone = true),
          hudLine("Go back to your ship, the way you came. Or change your mind")
        ),
        next: "goHim",
      },
      goHim: { by: "man", say: ["It's all right, runner. Go home."], next: null },
    },
  });
}
// he is alone in there
function bigManTalk() {
  const R = BIG, asks = [
    ["Come. She'll be back", "come"],
    ["Why did you let them take you?", "why", null, { need: () => !R.why }],
    ["What do you want?", "want", () => bigFact("asked"), { need: () => !!fact("big.truth") && !fact("big.asked") }],
    ["Stay, then. Teach them to be careful with it", "stay", null, { need: () => !!fact("big.truth") }],
    ["I'm taking the case. You do what you like", "case", null, { need: () => !!fact("big.truth") && !R.pack }],
  ]; // prettier-ignore
  return {
    start: "start",
    nodes: {
      start: { say: [R.asked1 ? "Quick. What is it?" : "...Runner. I told them you were dead, so they'd stop looking.", ...(R.asked1 ? [] : [fact("fall.trust") === "yes" || bigTrust() > 1 ? "I hoped I was lying." : "I half believed it."])], run: () => (R.asked1 = true), opts: asks },
      why: { say: ["Because a gift hangs people, and a robbery doesn't. I needed to be robbed, and I needed a runner nobody would ask about.", "That thing in the case is a mind. It can light their hearth. The last ship it lit burned, all forty thousand.", "I should have told you in the bar. I am telling you now."], run: () => ((R.why = true), bigFact("truth")), opts: asks },
      want: { say: ["Nobody has asked me that since the fire.", "I want to stop carrying it. I don't mind which way, so long as somebody looks me in the eye while I do it."], opts: asks },
      come: bigTrust() >= 0 || fact("big.asked") || fact("big.truth")
        ? { say: [fact("big.truth") ? "You know what I did to you, and you came down through a roof. ...All right." : "You don't even know what I did to you. ...All right. I'll tell you on the way."], run: bigCome, next: null }
        : { say: ["No. Not for you. You've never told me a true thing, and I've had enough of being carried.", "Ask me why I'm here first."], opts: asks },
      stay: { say: ["...Yes. I think that's what I've been sitting here trying to say.", "Go by the gate. I'll call her, and tell her the runner was never here. And runner? Thank you for the walk."], run: () => (bigFact("end", "stay"), bigFact("vada", "alive"), bigStay(true), bigPeace("Leave the gate. ...Leave it. He has said the word.")), next: null },
      case: { say: ["They'll freeze, and you'll have a box that won't talk to you.", "Go on, then. I won't shout."], run: () => ((R.alone = true), (R.pack = "you"), (PLACE.L.pack.hidden = true), (PLACE.L.packLamp.on = 0), sfx("pickup", null, 1), hudLine("Back to your ship: the gate south of here")), next: null },
    },
  }; // prettier-ignore
}

// ---------- the people ----------
function bigToveTalk() {
  const R = BIG;
  return {
    start: "start",
    nodes: {
      start: { say: R.coat ? ["That's Joren's coat. ...No. Keep it. He'd want it walking about."] : ["Come in or go out, the cold comes with you.", "You've no coat. Take my brother's, by the door in the hold. He doesn't need it now."], opts: [["What happened to him?", "him"], ["Where do they keep the man they brought?", "where"], ["Thank you", null]] },
      him: { say: ["Third winter after the hearth went out. He gave his blanket to a boy who wasn't even ours.", "We tie a cloth to it for each one. Go and look. I never could count them."], opts: [["Where do they keep the man they brought?", "where"], ["I'm sorry", null]] },
      where: { say: ["In the red room, past the hearth. Oda sends his bowl in. He sends it back full.", "And he's thin as a wire. That's what I don't like about it."], next: null },
    },
  }; // prettier-ignore
}
function bigOdaTalk() {
  const R = BIG,
    food = bigFood();
  const give = [
    ["I brought something for the pot", "food", () => (gearTake(food, 1), (R.oda = true)), { need: () => !!food && !R.oda }],
    ["Four cells, for tomorrow's pot", "cells", () => (bigCells(-4), (R.oda = true)), { need: () => (QUEST.cells || 0) >= 4 && !R.oda }],
    ["Let me carry a load for you", "food", () => (R.oda = true), { need: () => isFrom("hauler") && !R.oda, tag: "Dock hauler" }],
    ["Tove says he sends his bowl back. Let me try", "bowl", null, { need: () => !!R.oda || R.kid === "friend" }],
    ["Who gets to eat first?", "first"],
    ["Nothing", null],
  ]; // prettier-ignore
  return {
    start: "start",
    nodes: {
      start: { say: [R.bowl ? "Still here? It's getting cold. Everything is." : R.coat ? "Queue's that way. Half a bowl, and don't argue, I didn't make the winter." : "You're no one I've fed. And I've fed everyone."], opts: give },
      food: { say: ["...That's real. That is real. Don't show it to the queue.", "All right. You've a kind face, or a clever one. What do you want?"], opts: give },
      cells: { say: ["Four. That's a warm stove till the bell after next.", "People who pay want something. What?"], opts: give },
      first: { say: ["Children. Then whoever carried. Then whoever's left. I'm whoever's left."], opts: give },
      bowl: { say: ["You think he'd eat for you? ...Here. Both hands. Through the hearth hall, the red door, straight on.", "Say it's from Oda. Walk slowly. They'd forgive a stranger before they'd forgive spilling."], run: () => ((R.bowl = R.coat = true), (PLACE.L.coat.hidden = true), hudLine("Carry the bowl to the red room, slowly"), hudTell("With Oda's bowl, and a coat she puts round you, the watch will let you by. Don't run.", 5)), next: null },
    },
  }; // prettier-ignore
}
function bigPimTalk() {
  const R = BIG,
    food = bigFood();
  const go = () => { R.kid = "friend"; R.kidGo = true; bigFact("kid", "friend"); const p = bigWho("pim"); bigFree(p); personWalk(p, [[33.4, 14.4], [38, 16.8], [40.9, 17.9]], 1.7, 0); hudLine("After the child, behind the school's cloth"); }; // prettier-ignore
  return {
    start: "start",
    nodes: {
      start: { say: ["You walk like you've got real soles. You're off the small ship.", "I saw it die. Ren cried. Don't tell Ren."], opts: [
        ["Here. Eat this slowly", "fed", () => gearTake(food, 1), { need: () => !!food }],
        ["Is there a way to the red room that isn't a door?", "way"],
        ["Where I'm from, thieves show each other the good holes", "way2", null, { need: () => isFrom("thief"), tag: "Thief" }],
        ["Are you going to shout?", "shout"], ["Never mind", null]] },
      fed: { say: ["...", "...There's another one in here. That's for my sister.", "Come on. Behind the school. We lie on the grating over the red room and listen. It's the best place on the whole ship."], run: go, next: null },
      way: { say: ["Maybe. What do I get?"], opts: [["What would you like?", "like"], ["I leave, and nobody gets hurt", "way2"], ["Nothing", null]] },
      like: { say: ["To see it. Your ship. From inside. Just to sit in it."], opts: [["When there's a next time, you sit in my seat", "promise"], ["You wouldn't like it. It's cold", "way2"]] },
      promise: { say: ["Swear. ...Good.", "Behind the school. And when you run, use the gate. I know how to put the pin in it, behind you. Ren hates that."], run: go, next: null },
      way2: { say: ["Behind the school's yellow cloth, then. It comes out by the watch, so look first.", "Or up the stair in the cold hold and all along the top. That one goes right over his head."], run: () => (R.kid ||= "met"), next: null },
      shout: { say: ["If I shout they lock the deck, and then there's no supper."], opts: [["Is there a way to the red room that isn't a door?", "way"], ["Good thinking", null]] },
    },
  }; // prettier-ignore
}
const bigYunTalk = () => ({
  start: "start",
  nodes: {
    start: { say: ["Sit, if you're staying. We're counting how many ships there are.", "They say hundreds of thousands. Then I ask which of them asked us anything, and we count that."], opts: [["What do they answer?", "zero"], ["You teach them that?", "teach"], ["I'll let you go on", null]] },
    zero: { say: ["The little one held up a fist. I said: that's not a number. She said: I know."], next: null },
    teach: { say: ["I teach them to read a gauge. That one's only so they know why it's low."], next: null },
  },
}); // prettier-ignore
function bigFerroTalk() {
  const R = BIG;
  const o = [
    ["What was it?", "was"],
    ["Can it be lit again?", "lit"],
    ["The rods. You've tried turning them?", "rods", null, { need: () => isFrom("tinker"), tag: "Tinker" }],
    ["Leave him with it", null],
  ];
  return {
    start: "start",
    nodes: {
      start: { say: ["Mind the little flames. People get upset."], opts: o },
      was: { say: ["The hearth. Three thousand years it could have run, if somebody had shown me how to be its friend. I was the last who'd touched it.", "Now I say I pray here. I'm listening for a knock."], run: () => (R.need = true), opts: o },
      lit: { say: ["By me? No. By what's in that man's case, Vada thinks. Maybe.", "One more winter, I tell them. It's half that. I can't say it to her face."], run: () => (R.need = true), opts: o },
      rods: { say: ["...Turning them? Who are you? No. Cracked, I thought. I thought cracked was dead.", "Tell Vada that. Tell her exactly like that."], run: () => (R.need = true), opts: o },
    },
  }; // prettier-ignore
}

// ---------- the end ----------
function bigEnd() {
  const R = BIG;
  if (R.over || R.ending) return;
  R.ending = true;
  const m = bigWho("man"), man = R.man || "left"; // prettier-ignore
  bigFact("how", bigHow());
  if (!R.man) bigFact("man", "left");
  bigFact("package", R.pack === "you" ? "you" : R.pack === "man" ? "man" : R.pack === "them" || !R.pack ? "them" : R.pack);
  bigFact("hurt", BIG.foes.filter(f => f.dead && !f.off && !f.yield).length);
  if (!fact("big.end")) bigFact("end", { with: "out", stays: "stay", dead: "dead", left: "alone" }[man]);
  if (!fact("big.vada")) bigFact("vada", "alive");
  hudLine("");
  const last = {
    with: fact("big.vada") === "word" ? "I keep looking back. Isn't that strange? I keep thinking I left something." : "You came in there. For me. I don't know what one says to that.",
    stays: "", dead: "", left: "",
  }[man]; // prettier-ignore
  if (last && m) say(m, last, 4);
  else hudTell({ stays: "You put your hand on the empty seat, and take it away again.", dead: "You sit down across from the empty seat. The case hums. It asks for him, by name.", left: R.pack === "you" ? "The case hums on the empty seat. It is asking for somebody. It isn't you." : "The empty seat is still warm, or you think so." }[man], 5); // prettier-ignore
  worldAfter(4.6, bigDone);
}
// the picture is over: on to the end card, in the story or in the part by itself
function bigDone() {
  BIG.over = true;
  if (!QUEST.on) ((HUD.end = true), playStop("end"));
}
// what your choices here did, in plain words
function bigSum() {
  const f = k => fact("big." + k), safe = [], not = [], know = [], out = []; // prettier-ignore
  const man = f("man"),
    pack = f("package");
  if (man === "with")
    safe.push(
      f("vada") === "word"
        ? "He came home with you, and nobody was sent after him"
        : "He came home with you. They will want him back",
    );
  else if (man === "stays") safe.push("He stayed. The hearth is lit, and somebody who is afraid of it sits beside it");
  else if (man === "dead") not.push("He is dead. He stood up between you and her");
  else not.push("He is still in the red room. The bell has rung by now");
  if (pack === "you") not.push("The case is with you. It talks at night, to him");
  else if (pack === "man") safe.push("The case. He has it, and he told you what it is");
  else if (man === "with" || man === "stays")
    f("end") === "out"
      ? not.push("The case is theirs, without his word. They will try it anyway")
      : safe.push("The case is theirs. It is warm on that ship for the first time in years");
  else not.push("The case is theirs, without his word");
  if (f("ren") === "beaten") not.push("Ren. Alive, on her knees, and she knows your face");
  else if (f("ren") === "dead") not.push("Ren. There will be one more cloth on the hearth");
  else if (f("ren") === "never") safe.push("Ren. Shut behind a gate by a child");
  if (f("hurt"))
    not.push(
      f("hurt") === 1
        ? "One of the watch. They will tie a cloth for that too"
        : `${f("hurt")} of the watch. They will tie cloths for them`,
    );
  if (f("kid") === "friend") out.push("You promised a child a seat in your ship");
  if (f("swore")) out.push("You gave your word to say your house's name out loud");
  know.push(
    f("alarm")
      ? "Eleven thousand people, by the pipes"
      : f("vada") === "word"
        ? "Vada. She will not say it"
        : f("how") === "talk" && man === "left"
          ? "Vada. She let you walk out, and she will remember that you did"
        : "Nobody. They found an open grate, and a coat gone",
  );
  return [
    ["Safe", safe],
    ["Not safe", not],
    ["Who knows you were there", know],
    ["Still open", out],
  ].filter(q => q[1].length);
}
const BIG_TITLES = {
  out: "Two aboard",
  deal: "A word for a word",
  stay: "The hearth is lit",
  dead: "One aboard",
  alone: "One aboard",
};

// ---------- the story, the save, the row in the menu ----------
function bigGo() {
  // out of the runner's own lock: the same metal round you, no cut
  if (typeof adHere === "function" && adHere() && FALL.docked)
    return worldJoin("bigship", { move: BIGLOCK, then: () => QUEST.on && QUEST.step !== "big" && questGo("big") });
  if (PLACE.id !== "bigship") placeStart("bigship");
  if (QUEST.on && QUEST.step !== "big") questGo("big");
}
STORY.splice(STORY.findIndex(s => s.id === "end"), 0, {
  id: "big",
  line: "",
  begin: () => {
    if (bigSkip()) return;
    if (PLACE.id !== "bigship") placeStart("bigship");
    if (!BIG.left) hudLine("Find where they keep him");
  },
  done: () => bigSkip() || !!BIG.over,
}); // prettier-ignore
const bigSkip = () => PLACE.id !== "bigship" && (fact("fall.choice") || fact("adrift.next")) !== "after";
addEventListener("DOMContentLoaded", () => {
  // lying on the grating you see through it, not your own knees and hands
  const place = selfPlace, hands = handsPlace, lies = () => PLACE.id === "bigship" && BODY.y > 2.7 && BODY.low > 0.5 && bigIn([46.4, 28.9, 53.6, 35.6]) && !ACT && !BIG.busy; // prettier-ignore
  selfPlace = cam => {
    place(cam);
    if (lies() && SELF.all) for (const m of SELF.all) m.hidden = true;
  };
  handsPlace = cam => {
    hands(cam);
    if (lies()) for (const s of [-1, 1]) for (const m of HANDS.arms[s].list) m.hidden = true;
  };
  const end = MENUS.end;
  MENUS.end = () =>
    PLACE.id !== "bigship" ? end() : [
      [BIG_TITLES[fact("big.end")] || "One aboard", bigSum().map(([h, all]) => `<b>${h}</b><br>${all.join(".<br>")}.`).join("<br><br>")],
      QUEST.on ? [["Stay aboard", () => questStay()], ["Start over", () => playFresh()]] : [["Once more", () => (bigForget(), playPart("bigship"))], ["Back to the start", () => ((HUD.end = false), menuOpen("start"))]],
      "",
    ]; // prettier-ignore
});
// a clean try of the part
const bigForget = () => Object.keys(LEDGER.facts).forEach(k => k.startsWith("big.") && delete LEDGER.facts[k]);
PARTS.push([
  "The big ship",
  "bigship",
  "Find where they keep him · E use, talk, grab from behind · C crouch · Q dodge · mouse shoot · there are three ways in",
]);
BEDS.bigship = { tones: [73.4, 110, 146.8], air: 1.1, dark: 260, people: 0.25, loud: 1 };
// what the save keeps of it (hung in by addLife's `keeps`)
const bigSave = () => {
  const R = BIG;
  return { coat: R.coat, bowl: R.bowl, kid: R.kid, kidGo: R.kidGo, oda: R.oda, need: R.need, heard: R.heard, vada: R.vada, met: R.met, man: R.man, pack: R.pack, alone: R.alone, peace: R.peace, hearth: R.hearth ? 1 : 0, faint: R.faint, left: R.left, fight: R.fight === "on" ? "" : R.fight, zone: R.zone, gone: R.foes.filter(f => f.dead && !f.off).map(f => f.post.id).concat(R.gone || []), grates: ["gDuct", "gShrine", "gVent", "lid"].filter(k => PLACE.L[k].aside) }; // prettier-ignore
};
function bigLoad(s) {
  const R = BIG, L = PLACE.L, m = bigWho("man"), v = bigWho("vada"); // prettier-ignore
  if (!s) return;
  Object.assign(R, s, { came: true, vada: s.vada === "walk" ? "out" : s.vada });
  R.snap = { z: s.zone, coat: s.coat, bowl: s.bowl };
  doorSet(PLACE.doors.mine, true);
  L.coat.hidden = !!s.coat;
  L.pack.hidden = !!s.pack && s.pack !== "them";
  if (L.pack.hidden) L.packLamp.on = 0;
  for (const [k, at, stop] of [["gDuct", [11.9, 0, 32], "gduct"], ["gShrine", [18.12, 0, 29.2], "gshrine"], ["gVent", [47, 0, 22.12], "gvent"], ["lid", [50.5, 3.06, 34.5]]]) if (s.grates.includes(k)) (vset(L[k].at, ...at), (L[k].aside = true), stop && R.stops[stop](false)); // prettier-ignore
  if (R.vada === "out") bigPut(v, 34.6, 36.6, -2.4);
  if (s.kidGo) bigPut(bigWho("pim"), 40.9, 17.9, 0);
  if (s.peace) (bigPeace(), (R.peace = true));
  if (s.man === "with") (bigPut(m, BODY.x - Math.cos(BODY.yaw), BODY.z - Math.sin(BODY.yaw), BODY.yaw), mateStart(m));
  // (the task line is not kept: say again what is next)
  hudLine(R.peace ? "The gate is open. Go home" : R.man || R.alone || R.pack === "you" || R.left ? "Back to your ship" : R.bowl ? "Carry the bowl to the red room, slowly" : R.kidGo && R.vada === "room" ? "After the child, behind the school's cloth" : R.vada === "out" ? "She is gone. He is alone down there" : "Find where they keep him");
  if (s.man === "dead") (delete SCENES.actors.man, Object.assign(m, { dropWant: 0.9, leanWant: 0.75, shut: true }));
}

// ---------- who is where, and what they do all day ----------
addLife("bigship", () => {
  const So = Math.PI / 2, No = -So, down = [0, -1, 0]; // prettier-ignore
  return {
    people: [
      { id: "vada", ...FOLK.vada, x: 50.4, z: 33, yaw: No },
      { id: "man", ...FOLK.man, x: 50.6, z: 31, yaw: So, seat: { x: 50.6, z: 30.8, h: 0.45, yaw: So }, arms: ["lap", "lap"], drop: 0.12 },
      { id: "tove", ...FOLK.tove, x: 19.6, z: 13.9, yaw: No },
      { id: "oda", ...FOLK.oda, x: 28.2, z: 4.72, yaw: So },
      { id: "bigq1", ...FOLK.bigq1, x: 28.4, z: 6.7, yaw: No },
      { id: "pim", ...FOLK.pim, x: 32.2, z: 12.9, yaw: Math.PI },
      { id: "yun", ...FOLK.yun, x: 40.8, z: 13.2, yaw: Math.PI },
      { id: "bigkid", ...FOLK.bigkid, x: 39.2, z: 14.7, yaw: 0, seat: { x: 38.78, z: 14.7, h: 0.42, yaw: 0 }, arms: ["lap", "lap"] },
      { id: "ferro", ...FOLK.ferro, x: 24.6, z: 25.9, yaw: So, seat: { x: 24.6, z: 25.4, h: 0.45, yaw: So }, arms: ["lap", "lap"], drop: 0.2 },
    ],
    items: [],
    furniture: [],
    keeps: { big: { save: bigSave, load: bigLoad } },
    scenes: {
      ask: { auto: true, loop: true, acts: { vada: [["look", [50.6, 1.2, 30.8]], ["wait", 6], ["walk", [[49.2, 32.4]], 0.7, -0.9], ["wait", 5], ["walk", [[50.4, 33]], 0.7, No], ["wait", 4]] } },
      held: { auto: true, loop: true, acts: { man: [["look", [50.2, 1.6, 33]], ["wait", 5], ["look", [48.8, 0.9, 29.9]], ["wait", 4], ["look", [50.4, 0.2, 32]], ["wait", 5]] } },
      wash: { auto: true, loop: true, acts: { tove: [["touch", 0, [19.5, 1.45, 13.5], [0, 0, 1], 0.8, 0.5, "palm", [0, 1, 0]], ["wait", 2.4], ["rest", 0, 0.7], ["look", [17, 1.4, 16]], ["wait", 3], ["look", null], ["wait", 2]] } },
      cook: { auto: true, loop: true, acts: { oda: [["touch", 0, [28.2, 1.5, 5.25], down, 0.8, 0.8, "palm", [0, 0, 1]], ["look", [28.2, 1.3, 5.5]], ["wait", 4], ["rest", 0, 0.7], ["look", [28.4, 1.5, 7]], ["wait", 3]] } },
      queue: { auto: true, loop: true, acts: { bigq1: [["look", [28.2, 1.3, 5.5]], ["wait", 5], ["look", [31, 1, 9]], ["wait", 3]] } },
      play: { auto: true, loop: true, acts: { pim: [["walk", [[32.2, 12.9]], 1, Math.PI], ["wait", 4], ["walk", [[30.6, 13.8]], 1.3, 2.4], ["wait", 3], ["look", "you"], ["wait", 3]] } },
      teach: { auto: true, loop: true, acts: { yun: [["touch", 1, [41.5, 1.62, 13.9], [-1, 0, 0], 0.9, 0.3, "palm", [0, 1, 0]], ["look", [39, 1, 14.5]], ["wait", 5], ["rest", 1, 0.8], ["wait", 4]] } },
      sit: { auto: true, loop: true, acts: { bigkid: [["look", [41.5, 1.7, 13.8]], ["wait", 7], ["look", [36, 1, 13]], ["wait", 2]] } },
      pray: { auto: true, loop: true, acts: { ferro: [["look", [30, 3, 32]], ["wait", 9], ["look", [27, 0.4, 28]], ["wait", 5]] } },
    },
  }; // prettier-ignore
});

// ===== acting in cutscenes: people who really touch what they hold, and move like they mean it =====
// Every frame each person's body is worked out as numbers from the scene's clock and built with the posable body
// (03b-rig): arms that ease from pose to pose (the elbow first, the hand a beat behind), a head that turns on the
// neck to look (the eyes first), a spine that leans and twists, breathing, weight shifting from leg to leg, a mood
// that shapes all of it, short reactions, a mouth that moves with the words, and hands that are put ON things.
// Touch is exact by construction: a hand's palm is placed on a point of the real voxel surface of the thing or body
// it touches, and a carried thing is placed from the one who holds it, so it cannot float, clip or slide on its own.
// A thing changes hands only while both pairs of hands are on it.
//
// Cues (18m hands them here; the full list with examples is in ACTING.md):
//   ID look at PLACE|SOMEONE|THING [over D] · ID look ahead|away|down|up|free · ID glance at X [for D]
//   ID feel MOOD [K] [over D]            MOODS: calm tired wary tense afraid angry sad proud hurt drunk cold bored curious pleased
//   ID react NAME [at X] [for D]         REACTS: nod shake shrug flinch startle recoil sigh laugh scoff gasp bow wince lookaround
//   ID lean in|back|left|right|straight [K] [over D]
//   ID touch L|R|both TARGET [flat|grip|fist] [over D] · ID release L|R|both [over D]
//        TARGET: X Y Z (a point: the palm rests on it), a THING [top|under|side|front|back], or SOMEONE.PART
//   ID hold THING [STYLE] [left] [over D] · ID take THING [STYLE] [left] [over D] · ID give THING to SOMEONE [STYLE] [over D]
//   ID put THING at X Y Z [face DIR] [over D] · ID put THING down · ID push THING to X Y Z [left] [over D]
//        STYLES (CARRY): front cradle chest out under side high cloak
//   ID carry SOMEONE with MATE [over D]  (ID at the feet, MATE at the head; 18r hands it here)

const ACT = {
  rate: 30, // bodies are worked out this many times a second (their place and facing every frame)
  keep: 300, // models kept per person
  pose: 0.5, // seconds to ease into a pose
  look: 0.45, // seconds to turn the head
  reach: 0.55, // seconds for a hand to reach what it touches
  yaw: 1.2, // how far a head turns to either side, radians
  cycle: (2 * GAIT.walk * PSY * VS) / GAIT.stance, // cells walked in one full walk cycle at full reach: the feet never slide
  ramp: 0.24, // cells over which a walk's first and last steps grow and shrink
  off: 4, // a touch is off when its gap or depth is over this many centimetres (or the arm can't reach) for longer than a blink
  gap: 0.64, // how far apart two carriers walk with a body between them, cells
  near: 9, // the level's life (18v) is acted only this close to you, cells; further off people use their plain frames
  lifeRate: 12, // and at most this many times a second
  turnTo: null, // someone turning their head to you as you talk to them (18w): { sc, id, x, y, z, k: 0..1 }
  budget: 1, // new bodies built a frame for the level's life; past that a person keeps the body they had a moment longer
  buildGap: 0.1, // and at least this many seconds between two of them (a build costs a frame or two of its own)
};
// this frame's count of bodies built for the level's life (actBuild), and whether the body being worked out is one of them
const ACT_BUILD = { t: -1, n: 0, life: false, last: -1, calm: false }; // last: when the last body for the life was built
const ACT_VERBS = ["look", "glance", "feel", "react", "lean", "touch", "release", "hold", "take", "give", "put", "push", "raw"];
const ACT_HANDS = ACT_VERBS.slice(5); // the verbs that put hands on someone or something (a scene with any is acted at once)
// how a mood changes a body: lean and side (spine, radians), pitch and roll (head), shrug (shoulders up, plan voxels),
// breath [breaths a second, depth], sway (how much the weight shifts), tempo (how fast gestures go), size (how big
// they are), shake (a tremble), and the face and hands it tends to
const MOOD0 = { lean: 0, side: 0, pitch: 0, roll: 0, shrug: 0, breath: [0.24, 0.7], sway: 1, tempo: 1, size: 1, shake: 0 };
const MOODS = {
  calm: {},
  tired: { lean: 0.14, pitch: 0.2, shrug: -0.5, breath: [0.17, 1.1], sway: 0.8, tempo: 0.7, size: 0.7, blink: 2 },
  wary: { lean: 0.04, pitch: 0.05, shrug: 0.9, breath: [0.36, 0.6], sway: 0.4, tempo: 1.15, brow: "angry", dart: 1 },
  tense: { lean: 0.05, shrug: 1.2, breath: [0.4, 0.6], sway: 0.3, tempo: 1.2, brow: "angry", hands: "fist" },
  afraid: {
    lean: -0.07,
    pitch: 0.08,
    shrug: 1.7,
    breath: [0.75, 1],
    sway: 0.5,
    tempo: 1.3,
    shake: 0.35,
    brow: "worried",
    mouth: "open",
    dart: 1,
  },
  angry: {
    lean: 0.1,
    pitch: 0.1,
    shrug: 0.5,
    breath: [0.45, 1],
    sway: 0.4,
    tempo: 1.3,
    size: 1.3,
    brow: "angry",
    mouth: "frown",
    hands: "fist",
  },
  sad: {
    lean: 0.18,
    pitch: 0.32,
    shrug: -0.8,
    breath: [0.18, 0.9],
    sway: 0.5,
    tempo: 0.6,
    size: 0.5,
    brow: "worried",
    mouth: "frown",
  },
  proud: { lean: -0.06, pitch: -0.08, shrug: -0.2, tempo: 0.9, size: 1.1 },
  pleased: { pitch: -0.03, tempo: 1.05, size: 1.1, mouth: "smile" },
  hurt: { lean: 0.28, side: 0.12, pitch: 0.15, shrug: 0.8, breath: [0.7, 0.8], sway: 1.4, brow: "worried", mouth: "open" },
  drunk: { lean: 0.06, roll: 0.12, breath: [0.2, 1], sway: 2.6, tempo: 0.7, blink: 2 },
  cold: { lean: 0.08, shrug: 1.6, sway: 0.4, shake: 0.5 },
  bored: { lean: 0.05, pitch: 0.06, roll: 0.14, breath: [0.16, 1.2], tempo: 0.7, size: 0.6 },
  curious: { lean: 0.08, pitch: -0.03, roll: 0.12, brow: "up" },
};
// a bell that rises over the first share a of its time and falls over the rest
const bell01 = (u, a) => (u < a ? smooth01(u / a) : 1 - smooth01((u - a) / (1 - a)));
// short things a body does (react): d seconds long; f adds to the body's numbers o at u (0..1 through it)
const REACTS = {
  nod: { d: 0.9, f: (u, o) => (o.pitch += 0.32 * Math.sin(u * PI * 2) ** 2 * (1 - u * 0.45)) },
  shake: { d: 1.1, f: (u, o) => (o.yaw += 0.42 * Math.sin(u * PI * 5) * (1 - u)) },
  shrug: {
    d: 1.2,
    f: (u, o) => {
      const b = bell01(u, 0.3);
      o.shrug[0] += 2.2 * b;
      o.shrug[1] += 2.2 * b;
      o.roll += 0.1 * b;
      o.arms = ["shrug", b];
      if (b > 0.4) o.face.brow = "up";
    },
  },
  // a blow, a bang, a shot close by: the body pulls in and back before it thinks
  flinch: {
    d: 0.8,
    f: (u, o) => {
      const b = bell01(u, 0.12);
      o.lean -= 0.16 * b;
      o.shrug[0] += 2 * b;
      o.shrug[1] += 2 * b;
      o.pitch += 0.22 * b;
      o.squat += 1.6 * b;
      o.arms = ["guard", b * 0.8];
      if (b > 0.3) o.face.eyes = "shut";
    },
  },
  startle: {
    d: 0.9,
    f: (u, o) => {
      const b = bell01(u, 0.1);
      o.lean -= 0.1 * b;
      o.shrug[0] += 1.6 * b;
      o.shrug[1] += 1.6 * b;
      o.squat += 0.8 * b;
      o.see = b;
      if (b > 0.25) Object.assign(o.face, { brow: "up", mouth: "open" });
    },
  },
  recoil: {
    d: 1.4,
    f: (u, o) => {
      const b = bell01(u, 0.15);
      o.lean -= 0.24 * b;
      o.pitch -= 0.08 * b;
      o.shrug[0] += 1.2 * b;
      o.shrug[1] += 1.2 * b;
      o.arms = ["guard", b * 0.6];
    },
  },
  // the shoulders come up with the breath in and drop with the breath out, the head after them
  sigh: {
    d: 1.8,
    f: (u, o) => {
      const up = bell01(u, 0.4),
        dn = smooth01((u - 0.4) / 0.3) * (1 - smooth01((u - 0.8) / 0.2));
      o.shrug[0] += 1.4 * up - 0.7 * dn;
      o.shrug[1] += 1.4 * up - 0.7 * dn;
      o.lean += -0.04 * up + 0.06 * dn;
      o.pitch += 0.14 * dn;
    },
  },
  laugh: {
    d: 1.5,
    f: (u, o) => {
      const b = bell01(u, 0.2),
        j = b * (0.7 + 0.7 * Math.sin(u * 1.5 * PI * 11));
      o.pitch -= 0.14 * b;
      o.lean -= 0.05 * b;
      o.shrug[0] += j;
      o.shrug[1] += j;
      if (b > 0.25) o.face.mouth = Math.sin(u * 1.5 * PI * 11) > 0 ? "wide" : "smile";
    },
  },
  scoff: {
    d: 0.9,
    f: (u, o) => {
      const b = bell01(u, 0.25);
      o.yaw += 0.3 * b;
      o.pitch -= 0.06 * b;
      if (b > 0.3) o.face.mouth = "frown";
    },
  },
  gasp: {
    d: 0.9,
    f: (u, o) => {
      const b = bell01(u, 0.12);
      o.lean -= 0.08 * b;
      o.shrug[0] += 1.3 * b;
      o.shrug[1] += 1.3 * b;
      if (b > 0.25) Object.assign(o.face, { brow: "up", mouth: "wide" });
    },
  },
  bow: {
    d: 1.5,
    f: (u, o) => {
      const b = bell01(u, 0.4);
      o.lean += 0.45 * b;
      o.pitch += 0.25 * b;
    },
  },
  wince: {
    d: 0.7,
    f: (u, o) => {
      const b = bell01(u, 0.15);
      o.shrug[0] += b;
      o.shrug[1] += b;
      o.roll += 0.1 * b;
      if (b > 0.3) Object.assign(o.face, { eyes: "shut", brow: "worried" });
    },
  },
  // shoved hard: thrown back off balance (with a walk back: `walk to ... back ease stumble`), arms flailing for a hold, the
  // head snapping forward a beat behind the chest, then righting
  stumble: {
    d: 1.3,
    f: (u, o) => {
      const b = bell01(u, 0.12),
        w = Math.sin(u * PI * 3.2); // the arms go round, slowing as the balance comes back
      o.lean -= 0.36 * b;
      o.pitch += 0.22 * bell01(u, 0.2);
      o.side += 0.06 * w * b;
      o.shrug[0] += 1.4 * b;
      o.shrug[1] += 1.4 * b;
      o.squat += 1.2 * b;
      o.arms = [`flailA~flailB~${(Math.round((0.5 + 0.5 * w) * 8) / 8).toFixed(3)}`, b];
      o.armsMv = true;
      if (b > 0.2) Object.assign(o.face, { brow: "up", mouth: "open" });
    },
  },
  lookaround: { d: 2.4, f: (u, o) => (o.yaw += 0.9 * Math.sin(u * PI * 2) * bell01(u, 0.2)) },
};
// ways to carry a thing: where its middle sits on the one who carries it ([across, forward, height] in their body
// plan, for the right side), how it is turned (yaw, radians from their facing), and where each hand goes on it (a
// contact of thingContact). `left` mirrors a style to the other side; hidden: it can't be seen (inside a coat)
const CARRY = {
  front: { at: [0, 9.4, 31.5], yaw: 0, hands: { L: "sideL", R: "sideR" } }, // in both hands at the belly, a palm on each end
  cradle: { at: [0, 8.6, 30.5], yaw: 0, hands: { L: "underL", R: "underR" } }, // lying on both palms
  chest: { at: [0, 6.6, 35.5], yaw: 0, hands: { L: "frontL", R: "frontR" } }, // hugged to the chest
  out: { at: [0, 14.5, 33.5], yaw: 0, hands: { L: "sideL", R: "sideR" } }, // held out to someone
  high: { at: [0, 9.5, 40], yaw: 0, hands: { L: "sideL", R: "sideR" } }, // held up to look at
  under: { at: [8.4, 2.2, 31.2], yaw: -PI / 2, hands: { R: "underR" } }, // tucked under an arm, the hand under its front end
  side: { at: [8.6, 0.6, 21], yaw: -PI / 2, hands: { R: "hang" } }, // hanging from one hand at the thigh
  offer: { at: [5, 13.5, 33], yaw: -PI / 2, hands: { R: "under" } }, // held out on one palm
  cloak: { at: [-2.6, 3, 34], yaw: 0, hands: {}, hidden: true }, // inside the coat, against the chest
};
// places on someone's body a hand can go. at: a point of the body plan ([across, forward, height] from between the
// feet) or a joint of the pose as built (j: limb, which, joint 0..2; to: the far end of the stretch it sits on, k: how
// far along). from: the way the hand comes at it, in the body's own directions (else from wherever the toucher is).
// grip: the hand closes round it, this thick (half, in grid voxels); cup: it lies in the palm
const ACT_PARTS = {
  shoulderL: { at: [-6.2, 0.4, 40.6], from: [-0.4, -0.2, 1] },
  shoulderR: { at: [6.2, 0.4, 40.6], from: [0.4, -0.2, 1] },
  armL: { j: ["arms", 0, 0], to: 1, k: 0.55, grip: 2.3 },
  armR: { j: ["arms", 1, 0], to: 1, k: 0.55, grip: 2.3 },
  armpitL: { j: ["arms", 0, 0], to: 1, k: 0.3, from: [0, -1, 0], cup: true },
  armpitR: { j: ["arms", 1, 0], to: 1, k: 0.3, from: [0, -1, 0], cup: true },
  wristL: { j: ["arms", 0, 1], to: 2, k: 0.85, grip: 1.8 },
  wristR: { j: ["arms", 1, 1], to: 2, k: 0.85, grip: 1.8 },
  handL: { j: ["arms", 0, 2] },
  handR: { j: ["arms", 1, 2] },
  chest: { at: [0, 3.2, 35.5], from: [0, 1, 0] },
  back: { at: [0, -3.2, 35.5], from: [0, -1, 0] },
  collar: { at: [0, -2.2, 41], from: [0, -1, 0.4], grip: 1.2 },
  head: { at: [0, 1, 48.5], from: [0, 0, 1] },
  hipL: { at: [-4.4, 0, 25.5], from: [-1, 0, 0] },
  hipR: { at: [4.4, 0, 25.5], from: [1, 0, 0] },
  kneeL: { j: ["legs", 0, 1], grip: 2.5 },
  kneeR: { j: ["legs", 1, 1], grip: 2.5 },
  ankleL: { j: ["legs", 0, 1], to: 2, k: 0.82, grip: 2 },
  ankleR: { j: ["legs", 1, 1], to: 2, k: 0.82, grip: 2 },
};
// what the hands do in a pose (ARM_POSES): [left, right], each a rig hand (shape; n: the way the palm faces and f: the
// way the fingers point, in the body's own directions). Poses not listed: a raised hand opens, a low one hangs loose
const PALM_UP = { shape: "flat", n: [0, 0.2, 1], f: [0, 1, 0.1] },
  PALM_DOWN = { shape: "flat", n: [0, 0, -1], f: [0, 1, 0] },
  PALM_OUT = { shape: "flat", n: [0, 1, 0], f: [0, 0, 1] },
  PALM_IN = side => ({ shape: "flat", n: [-side, 0, 0], f: [0, 1, 0] });
const POSE_HANDS = {
  hands: [PALM_OUT, PALM_OUT],
  wave: [null, PALM_OUT],
  wave2: [null, PALM_OUT],
  point: [null, { shape: "point", n: [-1, 0, 0] }],
  explain: [null, PALM_UP],
  shrug: [PALM_UP, PALM_UP],
  give: [PALM_UP, PALM_UP],
  think: [null, { shape: "fist" }],
  hips: [
    { shape: "flat", n: [1, 0, 0], f: [0, 0.6, -1] },
    { shape: "flat", n: [-1, 0, 0], f: [0, 0.6, -1] },
  ],
  cross: [
    { shape: "flat", n: [0, -1, 0], f: [1, 0, 0.2] },
    { shape: "flat", n: [0, -1, 0], f: [-1, 0, 0.2] },
  ],
  deal: [null, PALM_IN(1)],
  guard: [PALM_OUT, PALM_OUT],
  grab: [{ shape: "grip", wrap: 1.5, n: [0, 1, 0] }, { shape: "fist" }],
  windup: [{ shape: "grip", wrap: 1.5, n: [0, 1, 0] }, { shape: "fist" }],
  strike: [{ shape: "grip", wrap: 1.5, n: [0, 1, 0] }, { shape: "fist" }],
  ...Object.fromEntries(
    ["bar", "reachBar", "reachLow", "nudge", "table", "leanTable", "rest", "keysA", "keysB", "perch", "sit", "work", "slump"].map(
      k => [k, [PALM_DOWN, PALM_DOWN]],
    ),
  ),
  ...Object.fromEntries(["package", "hug", "parcel", "hold", "lift"].map(k => [k, [PALM_IN(-1), PALM_IN(1)]])),
};

// ---- reading the cues ----
// one acting cue for a person (from actorCue, 18m). Verbs that move things put cues of their own on the thing and on
// whoever else takes part
function actCue(sc, a, c, cue) {
  const w = c.words,
    v = w[1],
    bad = c.bad,
    t0 = c.t0,
    A = (cue.act = { k: v, t0 }),
    cast = (id, thing) => {
      const b = sc.actors[id];
      if (!b || b.ship || !!(b.prop || b.item) !== !!thing)
        bad(`${a.id} ${v}: '${id}' is not ${thing ? "a thing (a prop or an item)" : "someone"} in the cast`);
      return b;
    },
    sides = x => (x === "both" ? ["L", "R"] : x === "L" || x === "R" ? [x] : bad(`${a.id} ${v} L, R or both`)),
    shapeOf = o => ["flat", "grip", "fist", "cup", "point"].find(k => o[k]);
  if (a.prop || a.item || a.ship) bad(`${a.id} is a thing: only people ${v}`);
  if (v === "look" || v === "glance") {
    const i = w[2] === "at" ? 3 : 2,
      mode = ["ahead", "away", "down", "up", "free"].includes(w[i]) && !sc.actors[w[i]] && !sc.marks[w[i]] ? w[i] : null,
      r = mode ? { i: i + 1 } : posWords(w, i),
      o = r ? optsOf(w.slice(r.i), bad) : {};
    if (!r) bad(`${a.id} ${v} at SOMEONE, a THING or a place, or ${v} ahead, away, down, up, free`);
    A.to = mode ? { mode } : r.p;
    A.over = o.over ?? ACT.look;
    if (v === "glance") cue.t1 = t0 + (A.d = o.for ?? 1);
  } else if (v === "feel") {
    if (!MOODS[w[2]]) bad(`${a.id} feel MOOD (moods: ${Object.keys(MOODS).join(" ")})`);
    const num = typeof w[3] === "string" && !isNaN(+w[3]);
    A.mood = w[2];
    A.amt = num ? +w[3] : 1;
    A.over = optsOf(w.slice(num ? 4 : 3), bad).over ?? 1.2;
  } else if (v === "react") {
    if (!REACTS[w[2]]) bad(`${a.id} react NAME (reactions: ${Object.keys(REACTS).join(" ")})`);
    const o = optsOf(w.slice(3), bad);
    A.name = w[2];
    A.to = o.at;
    cue.t1 = t0 + (A.d = o.for ?? REACTS[w[2]].d);
  } else if (v === "lean") {
    const way = { in: [0.24, 0], back: [-0.16, 0], left: [0, 0.2], right: [0, -0.2], straight: [0, 0] }[w[2]],
      num = typeof w[3] === "string" && !isNaN(+w[3]);
    if (!way) bad(`${a.id} lean in, back, left, right or straight`);
    A.bend = way.map(x => x * (num ? +w[3] : 1));
    A.over = optsOf(w.slice(num ? 4 : 3), bad).over ?? 0.8;
  } else if (v === "touch" || v === "release") {
    let tgt = null,
      i = 3;
    if (v === "touch") {
      const T = actTarget(sc, a, w, 3, bad);
      tgt = T.tgt;
      i = T.i;
    }
    const o = optsOf(w.slice(i), bad),
      d = o.over ?? ACT.reach;
    for (const h of sides(w[2])) actHand(a, h, t0, d, tgt, shapeOf(o));
    cue.t1 = t0 + d;
  } else if (v === "raw") {
    // raw "{'spine':[0.2,0,0]}": numbers straight into the rig, over everything else (for trying things out)
    const q = w.find(x => typeof x === "object");
    try {
      A.rig = JSON.parse(q.q.replace(/'/g, '"'));
    } catch (e) {
      bad(`${a.id} raw needs JSON in quotes, with ' for ": raw "{'spine':[0.2,0,0]}"`);
    }
  } else actThingCue(sc, a, c, cue, cast);
}
// what a hand is to touch, read from word i: X Y Z, a thing in the cast (then maybe which face of it), or SOMEONE.PART
function actTarget(sc, a, w, i, bad) {
  const x = w[i];
  if (typeof x === "string" && x.includes(".") && isNaN(+x)) {
    const [who, part] = x.split("."),
      b = sc.actors[who];
    if (!b || b.prop || b.item || b.ship || !ACT_PARTS[part])
      bad(`${a.id} touch SOMEONE.PART (parts: ${Object.keys(ACT_PARTS).join(" ")})`);
    return { tgt: { who, part }, i: i + 1 };
  }
  const b = sc.actors[x];
  if (b && (b.prop || b.item)) {
    const face = ["top", "under", "side", "front", "back", "hang"].includes(w[i + 1]) ? w[i + 1] : null;
    return { tgt: { thing: x, c: face || "top" }, i: i + (face ? 2 : 1) };
  }
  const r = posWords(w, i);
  if (!r || r.p.path) bad(`${a.id} touch L|R|both X Y Z, a thing in the cast, or SOMEONE.PART`);
  // `palm N|E|S|W`: the palm faces that way, fingers up (a hand on a wall or a door frame); else it rests on top
  const j = w.indexOf("palm", r.i);
  if (j < 0) return { tgt: { p: r.p }, i: r.i };
  const n = { N: [0, -1, 0], E: [1, 0, 0], S: [0, 1, 0], W: [-1, 0, 0] }[w[j + 1]];
  if (!n) bad(`${a.id} touch ... palm N, E, S or W`);
  w.splice(j, 2); // (read here, not as an option)
  return { tgt: { p: r.p, n }, i: r.i };
}
// put a cue on someone's (or something's) track
function actPush(b, q) {
  b.cues.push({ t0: q.t0, t1: q.t0 + (q.d || 0), act: q });
  b.cues.sort((p, r) => p.t0 - r.t0);
}
// from t0, over d seconds, hand h (L or R) of a goes to tgt (null: lets go and goes back to its pose)
const actHand = (a, h, t0, d, tgt, shape) => actPush(a, { k: "hand", h, t0, d, tgt, shape });
// the contact a hand takes on a thing carried in a style: the style's own for that hand, swapped over for a left carry
function carryHands(style, left) {
  const H = CARRY[style].hands,
    sw = n => (left ? n.replace(/[LR]$/, m => (m === "L" ? "R" : "L")) : n),
    out = {};
  for (const h of ["L", "R"]) {
    const from = left ? (h === "L" ? "R" : "L") : h;
    if (H[from]) out[h] = sw(H[from]);
  }
  return out;
}
// hold, take, give, put and push: who has a thing, and whose hands are on it
function actThingCue(sc, a, c, cue, cast) {
  const w = c.words,
    v = w[1],
    bad = c.bad,
    t0 = c.t0,
    T = cast(w[2], true),
    styleAt = i => (CARRY[w[i]] ? w[i] : null),
    held = h => {
      const s = actorAt(sc, a.id, t0),
        q = s.hands && s.hands[h] && s.hands[h].now;
      return q && q.tgt && q.tgt.thing === T.id;
    },
    letGo = (b, at, d) => {
      const s = actorAt(sc, b.id, at);
      for (const h of ["L", "R"]) {
        const q = s.hands && s.hands[h] && s.hands[h].now;
        if (q && q.tgt && q.tgt.thing === T.id) actHand(b, h, at, d, null);
      }
    },
    // a's hands onto the thing for a style: those already on the right contact stay
    grasp = (b, style, left, at, d) => {
      const H = carryHands(style, left),
        s = actorAt(sc, b.id, at);
      for (const h of ["L", "R"]) {
        const q = s.hands && s.hands[h] && s.hands[h].now,
          on = q && q.tgt && q.tgt.thing === T.id;
        if (H[h] && !(on && q.tgt.c === H[h])) actHand(b, h, at, d, { thing: T.id, c: H[h] });
        else if (!H[h] && on) actHand(b, h, at, d, null);
      }
    };
  cue.act = null; // the work is in the cues it makes
  if (v === "hold") {
    // hold THING [STYLE] [left] [over D]: it is in their hands (at once unless told), or moves to another way of carrying
    const style = styleAt(3) || "front",
      o = optsOf(w.slice(styleAt(3) ? 4 : 3), bad),
      d = o.over ?? 0;
    actPush(T, { k: "place", t0, d, by: a.id, style, left: !!o.left });
    grasp(a, style, !!o.left, t0, d * 0.8);
    cue.t1 = t0 + d;
  } else if (v === "take") {
    // take THING [STYLE] [left] [over D]: the hands go to it where it is, close on it, and bring it in
    const style = styleAt(3) || "front",
      o = optsOf(w.slice(styleAt(3) ? 4 : 3), bad),
      d = o.over ?? 1.3,
      was = actorAt(sc, T.id, t0),
      from = was.pl && was.pl.now.by && sc.actors[was.pl.now.by];
    grasp(a, style, !!o.left, t0, d * 0.45);
    actPush(T, { k: "place", t0: t0 + d * 0.45, d: d * 0.55, by: a.id, style, left: !!o.left, arc: 0.012 });
    if (from && from !== a) letGo(from, t0 + d * 0.5, d * 0.35); // taken out of someone's hands
    cue.t1 = t0 + d;
  } else if (v === "give") {
    // give THING to SOMEONE [STYLE] [left] [over D]: held out, their hands come onto it, and only then it changes hands
    if (w[3] !== "to") bad(`${a.id} give THING to SOMEONE`);
    const b = cast(w[4]),
      style = styleAt(5) || "cradle",
      o = optsOf(w.slice(styleAt(5) ? 6 : 5), bad),
      d = o.over ?? 1.9,
      now = actorAt(sc, T.id, t0).pl,
      mine = now && now.now.by === a.id ? now.now : { style: "front", left: false },
      one = Object.keys(carryHands(mine.style, mine.left)).length < 2;
    if (!now || now.now.by !== a.id) bad(`${a.id} give ${T.id}: ${a.id} isn't holding it (hold or take it first)`);
    actPush(T, { k: "place", t0, d: d * 0.32, by: a.id, style: one ? "offer" : "out", left: mine.left, toward: b.id });
    grasp(a, one ? "offer" : "out", mine.left, t0, d * 0.25);
    grasp(b, style, !!o.left, t0 + d * 0.2, d * 0.42);
    actPush(T, { k: "place", t0: t0 + d * 0.64, d: d * 0.36, by: b.id, style, left: !!o.left });
    letGo(a, t0 + d * 0.7, d * 0.3);
    cue.t1 = t0 + d;
  } else if (v === "put") {
    // put THING at X Y Z [face DIR] [over D], or put THING down: set down with the hands on it, then they let go
    const o = optsOf(w.slice(3), bad),
      d = o.over ?? 1.1,
      s = actorAt(sc, a.id, t0),
      now = actorAt(sc, T.id, t0),
      p = o.at ? placeOf(sc, o.at, t0, bad) : { x: s.x + Math.cos(s.fa) * 0.3, y: s.y + Math.sin(s.fa) * 0.3, z: s.up || 0 };
    if (!o.at && !o.down) bad(`${a.id} put THING at X Y Z, or put THING down`);
    // a hand under it would be caught beneath: it comes round to the end before the thing lands
    for (const h of ["L", "R"]) {
      const q = s.hands && s.hands[h] && s.hands[h].now;
      if (q && q.tgt && q.tgt.thing === T.id && /^under/.test(q.tgt.c))
        actHand(a, h, t0, d * 0.4, { thing: T.id, c: q.tgt.c.replace("under", "side") + (/[LR]$/.test(q.tgt.c) ? "" : h) });
    }
    actPush(T, {
      k: "place",
      t0,
      d: d * 0.72,
      w: { x: p.x, y: p.y, z: p.z ?? 0, fa: o.face ? dirOf(sc, o.face, p, t0, bad) : now.fa },
      arc: 0.01,
    });
    letGo(a, t0 + d * 0.74, d * 0.26);
    cue.t1 = t0 + d;
  } else if (v === "push") {
    // push THING to X Y Z [left] [over D]: a hand goes flat on it and stays on it while it slides
    const o = optsOf(w.slice(3), bad),
      d = o.over ?? 1,
      h = o.left ? "L" : "R",
      now = actorAt(sc, T.id, t0),
      p = o.to && placeOf(sc, o.to, t0, bad);
    if (!p) bad(`${a.id} push THING to X Y Z`);
    if (!held(h)) actHand(a, h, t0, 0.4, { thing: T.id, c: "top" }, "flat");
    actPush(T, { k: "place", t0: t0 + 0.4, d, w: { x: p.x, y: p.y, z: p.z ?? now.z ?? 0, fa: now.fa }, ease: "inout" });
    actHand(a, h, t0 + 0.4 + d + 0.15, 0.4, null);
    cue.t1 = t0 + 0.4 + d;
  }
}
// PROP with SOMEONE (the old way to say hold): in both their hands, at once, held the way their pose suggests
function actWith(sc, T, by, t0) {
  const b = sc.actors[by],
    s = actorAt(sc, by, t0),
    style = s.pose.endsWith("hug") ? "chest" : "front";
  actPush(T, { k: "place", t0, d: 0, by, style, left: false });
  for (const [h, c] of Object.entries(carryHands(style, false))) actHand(b, h, t0, 0, { thing: T.id, c });
}
// a thing let go where it is (PROP down, or dropped): every hand on it opens
function actLetGo(sc, T, t0, d = 0.3) {
  for (const id of sc.order) {
    const b = sc.actors[id];
    if (b.prop || b.item || b.ship) continue;
    const s = actorAt(sc, id, t0);
    for (const h of ["L", "R"]) {
      const q = s.hands && s.hands[h] && s.hands[h].now;
      if (q && q.tgt && q.tgt.thing === T.id) actHand(b, h, t0, d, null);
    }
  }
}
// one acting cue passed (actorAt, 18m): what each channel holds now and held before, to ease between them
function actState(s, c, t) {
  const q = c.act,
    step = (k, v) => (s[k] = { now: v, was: s[k] && s[k].now });
  if (!q) return;
  if (q.k === "look") step("look", q);
  else if (q.k === "glance") t < q.t0 + q.d && (s.glance = q);
  else if (q.k === "feel") step("mood", q);
  else if (q.k === "lean") step("bend", q);
  else if (q.k === "react") t < q.t0 + q.d && (s.reacts = [...(s.reacts || []), q]);
  else if (q.k === "hand") s.hands = { ...s.hands, [q.h]: { now: q, was: s.hands && s.hands[q.h] && s.hands[q.h].now } };
  else if (q.k === "place") step("pl", q);
  else if (q.k === "raw") s.raw = q.rig;
  else if (q.k === "carrier") s.carrier = q;
  else if (q.k === "limp") s.limp = q;
}

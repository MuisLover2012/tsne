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
  hop: 0.45, // seconds to ease from one scene, or one moment of it, to another (18wb lifeHop)
  kneel: 0.6, // seconds to go down on one knee, or get up again
  look: 0.45, // seconds to turn the head
  reach: 0.55, // seconds for a hand to reach what it touches
  yaw: 1.2, // how far a head turns to either side, radians
  cycle: (2 * GAIT.walk * PSY * VS) / GAIT.stance, // cells walked in one full walk cycle at full reach: the feet never slide
  ramp: 0.24, // cells over which a walk's first and last steps grow and shrink
  off: 4, // a touch is off when its gap or depth is over this many centimetres (or the arm can't reach) for longer than a blink
  gap: 0.8, // how far apart two carriers walk with a body between them, cells: the head hangs clear of the one behind it
  footRoom: 0.1, // and how far past the feet the one who takes the ankles stands, cells
  headRoom: 0.02, // how far past the top of a lying body's head the one who lifts it under the arms stands, cells
  near: 9, // the level's life (18v) is acted only this close to you, cells; further off people use their plain frames
  lifeRate: 12, // and at most this many times a second
  turnTo: null, // someone turning their head to you as you talk to them (18w): { sc, id, x, y, z, k: 0..1, part: when their part of the talk began }
  budget: 1, // new bodies built a frame for the level's life; past that a person keeps the body they had a moment longer
  buildGap: 0.1, // and at least this many seconds between two of them (a build costs a frame or two of its own)
  actedBudget: [1, 0, true], // both for a scene marked `acted` (18v), whose new bodies are shown at once (true: they change too fast to wait a frame for their faces)
};
// this frame's count of bodies built for the level's life (actBuild), and whether the body being worked out is one of them
const ACT_BUILD = { t: -1, n: 0, life: false, last: -1, calm: false, most: 1, gap: 0, whole: false, line: new Map() }; // last: when the last body for the life was built; most, gap, whole: the budget of the scene it is in; line: who waits for one, since when
const ACT_VERBS = [
  "look",
  "glance",
  "feel",
  "react",
  "lean",
  "touch",
  "release",
  "hold",
  "take",
  "give",
  "put",
  "push",
  "raw",
  "body",
];
const ACT_HANDS = ACT_VERBS.slice(5); // the verbs that put hands on someone or something (a scene with any is acted at once; body: handled by others, 18tb)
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
  cradle: { at: [0, 8.6, 31.5], yaw: 0, hands: { L: "underL", R: "underR" } }, // lying on both palms
  chest: { at: [0, 6.6, 35.5], yaw: 0, hands: { L: "frontL", R: "frontR" } }, // hugged to the chest
  out: { at: [0, 14.5, 33.5], yaw: 0, hands: { L: "sideL", R: "sideR" } }, // held out to someone
  high: { at: [0, 9.5, 40], yaw: 0, hands: { L: "sideL", R: "sideR" } }, // held up to look at
  under: { at: [8.4, 2.2, 31.2], yaw: -PI / 2, hands: { R: "underR" } }, // tucked under an arm, the hand under its front end
  side: { at: [8.6, 0.6, 21], yaw: -PI / 2, hands: { R: "hang" } }, // hanging from one hand at the thigh
  offer: { at: [5, 13.5, 35], yaw: -PI / 2, hands: { R: "under" } }, // held out on one palm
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
  hush: [null, { shape: "point", n: [-1, 0, 0], f: [0, 0, 1] }],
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
  } else if (v === "body")
    bodyCue(sc, a, c, cue); // others have hold of them (18tb)
  else actThingCue(sc, a, c, cue, cast);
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
  // `palm N|E|S|W`: the palm faces that way, fingers up (a hand on a wall or a door frame); `palm up`: an open hand
  // held out; else it rests on top
  const j = w.indexOf("palm", r.i);
  if (j < 0) return { tgt: { p: r.p }, i: r.i };
  const n = { N: [0, -1, 0], E: [1, 0, 0], S: [0, 1, 0], W: [-1, 0, 0], up: [0, 0, 1] }[w[j + 1]];
  if (!n) bad(`${a.id} touch ... palm N, E, S, W or up`);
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
  else if (q.k === "body") s.body = { now: q, was: s.body, from: { x: s.x, y: s.y, fa: s.fa } }; // others have hold of them (18tb)
}

// ---- things: where a thing is ----
// a thing's own place (from its at, slide and fall cues) or the place its last hold, put or push gives it, eased from
// the one before; s: its state from actorAt. Returns { x, y, z, fa, vis }
function thingPose(sc, a, s, t) {
  const free = { x: s.x, y: s.y, z: s.z || 0, fa: s.fa, hid: 0 },
    P = s.pl;
  if (!P) return free;
  const at = q => (!q || q.free ? free : q.by ? carryAt(sc, a, q, t) : { ...q.w, hid: 0 }),
    B = at(P.now),
    k = P.now.d > 0 ? clamp((t - P.now.t0) / P.now.d, 0, 1) : 1;
  if (k >= 1) return { ...B, vis: s.vis && B.hid < 0.5 };
  const A = at(P.was),
    e = EASE[P.now.ease || "inout"](k),
    hid = A.hid + (B.hid - A.hid) * e;
  return {
    x: A.x + (B.x - A.x) * e,
    y: A.y + (B.y - A.y) * e,
    z: A.z + (B.z - A.z) * e + (P.now.arc || 0) * Math.sin(PI * e),
    fa: A.fa + angDiff(A.fa, B.fa) * e,
    hid,
    vis: s.vis && hid < 0.6,
  };
}
// where a carried thing sits: its middle at the style's place on the one who carries it, turned with them
function carryAt(sc, a, q, t) {
  const H = actorAt(sc, q.by, t),
    B = sc.actors[q.by],
    st = CARRY[q.style],
    sg = q.left ? -1 : 1,
    step = stairWalk(B, H), // on steps the body takes the stair's legs and sits lower (actPose), and what it carries with it
    U = posePre(step ? stairLegs(step) : actLegs(H), null).U,
    m = a.look,
    hgt = m.Z * m.s;
  let fwd = st.at[1];
  if (q.toward) {
    // held out to someone: as far toward them as leaves them room to take it
    const O = actorAt(sc, q.toward, t),
      d = Math.hypot(O.x - H.x, O.y - H.y);
    fwd = clamp((d * 0.5) / (PSY * VS * (H.size || 1)), 11, 17);
  }
  const p = bodyPoint(actFrame(B, H), U, [st.at[0] * sg, fwd, st.at[2]]);
  const drop = step && step.k ? (STAIR.rise / 2) * step.k : 0;
  return { x: p[0], y: p[1], z: p[2] - hgt / 2 - drop, fa: H.fa + st.yaw * sg, hid: st.hidden ? 1 : 0 };
}
// a point on a thing's surface for a hand, found on its real voxels and kept with the model: p (in its grid), n (the
// way into it), kind, and wrap (half its thickness there, in a person's grid voxels, for a hand that closes round it)
function thingContact(m, name) {
  const C = m.contacts || (m.contacts = {});
  if (C[name]) return C[name];
  const G = m.raw || m.grid || m,
    { X, Y, Z } = G,
    solid = p => {
      const x = Math.floor(p[0]),
        y = Math.floor(p[1]),
        z = Math.floor(p[2]);
      return x >= 0 && y >= 0 && z >= 0 && x < X && y < Y && z < Z && G.g[(z * Y + y) * X + x] !== 255;
    },
    kind = name.replace(/[LR]$/, ""),
    sd = name.endsWith("L") ? -1 : name.endsWith("R") ? 1 : 0,
    ax = X * (0.5 + 0.24 * sd),
    vox = (m.s * (m.X / X)) / VS, // one of its voxels in a person's
    // where to start outside it and which way to go in
    [p0, d, wrap] = {
      side: [[sd < 0 ? -0.5 : X + 0.5, Y / 2, Z / 2], [-sd || 1, 0, 0], (Z * vox) / 2],
      under: [[ax, Y / 2, -0.5], [0, 0, 1], (Y * vox) / 2],
      top: [[ax, Y / 2, Z + 0.5], [0, 0, -1], (Y * vox) / 2],
      front: [[ax, Y + 0.5, Z / 2], [0, -1, 0], (Z * vox) / 2],
      back: [[ax, -0.5, Z / 2], [0, 1, 0], (Z * vox) / 2],
      hang: [[X / 2, -0.5, Z / 2], [0, 1, 0], (Z * vox) / 2],
    }[kind] || [[X / 2, Y / 2, Z + 0.5], [0, 0, -1], 2];
  let p = p0;
  for (let i = 0; i < (X + Y + Z) * 4 && !solid(add3(p, mul3(d, 0.25))); i++) p = add3(p, mul3(d, 0.25));
  return (C[name] = { p, n: d, kind, wrap });
}

// ---- turning on a walk (the life scenes' walks, 18m actorAt): the facing never snaps ----
// the way leg i of a walk goes (a leg too short to show one, under a tenth of a cell, takes the one before it, else the one after)
function walkHeading(c, i) {
  const P = c.pts,
    h = j => Math.atan2(P[j].y - P[j - 1].y, P[j].x - P[j - 1].x) + (c.back ? PI : 0), // stepping back: facing away from where they go
    ok = j => Math.hypot(P[j].x - P[j - 1].x, P[j].y - P[j - 1].y) > 0.1;
  for (let j = i; j >= 1; j--) if (ok(j)) return h(j);
  for (let j = i + 1; j < P.length; j++) if (ok(j)) return h(j);
  return h(i); // (nothing but a short step)
}
// the turn a walk starts with, from the facing before it to its first leg: how long it takes (tt) and how long the steps
// wait for it (lag; they catch up on the way)
function walkTurn(c, fa0) {
  if (c.turn && c.turn.fa0 === fa0) return c.turn;
  const d = Math.abs(angDiff(fa0, walkHeading(c, 1))),
    tt = d > 0.15 ? 0.2 + (0.45 * d) / PI : 0;
  return (c.turn = { fa0, tt, lag: Math.min(tt * 0.7, 0.3 * (c.t1 - c.t0)) });
}
// which way someone on a walk faces at t: turning into it, round its corners over a few steps, and at its end to the way
// they were told to face. i: the leg they are on, d: how far along it
function walkFacing(c, fa0, i, d, t) {
  const T = walkTurn(c, fa0),
    R = 0.18,
    p = c.pts[i - 1],
    q = c.pts[i],
    L = Math.hypot(q.x - p.x, q.y - p.y),
    mix = (a, b, k) => a + angDiff(a, b) * k;
  let fa = walkHeading(c, i);
  if (i > 1 && d < R) fa = mix(walkHeading(c, i - 1), fa, 0.5 + (0.5 * d) / R);
  else if (i < c.pts.length - 1 && L - d < R) fa = mix(fa, walkHeading(c, i + 1), (0.5 * (R - L + d)) / R);
  if (T.tt && t < c.t0 + T.tt) fa = mix(fa0, fa, smooth01((t - c.t0) / T.tt));
  if (t >= c.t1 && c.endFa !== null) {
    const e = Math.abs(angDiff(fa, c.endFa));
    fa = mix(fa, c.endFa, smooth01((t - c.t1) / (0.2 + (0.45 * e) / PI)));
  }
  return fa;
}

// ---- the body's numbers ----
// between two sets of arms: each elbow goes first and its hand follows a beat behind, so an arm doesn't move as a
// stick; the hand runs a little past and settles (more for big, quick moves: over)
function mixArms(A, B, k, over = 0) {
  const ke = smooth01(Math.min(1, k * 1.15)),
    u = Math.max(0, k * 1.15 - 0.15),
    kh = smooth01(u) + over * Math.sin(Math.min(1, u) * PI) * Math.min(1, u) * 0.5;
  return A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * (i % 2 ? kh : ke)));
}
// the arms a pose's name stands for (null: they swing or aim with the legs' pose)
const poseArms = p => {
  const a = poseParts(p)[1];
  return a ? ARM_POSES[armName(a)] : p === "idle" ? ARM_POSES.down : null;
};
// someone's arms before any touch: easing from the pose before, round a loop, talking with the hands, or held in a
// walk; M: their mood. Returns [rows, name of the pose the hands take]
function actArms(s, M) {
  if (s.mv) return [s.hold ? ARM_POSES[s.hold] : null, s.hold];
  if (s.loop) {
    const L = s.loop,
      n = L.poses.length,
      i = Math.floor(s.lt / L.every),
      a = i ? L.poses[(i - 1) % n] : L.from,
      b = L.poses[i % n],
      A = poseArms(a),
      B = poseArms(b),
      k = (s.lt - i * L.every) / Math.min(L.every, 0.7);
    return [A && B ? mixArms(A, B, k) : B, poseParts(k < 0.5 ? a : b)[1]];
  }
  const to = poseArms(s.pose);
  if (!to) return [null, null];
  if (s.talk && (s.pose === "idle" || s.pose === "perch" || s.pose === "sit")) {
    // a new movement of the hands every second or so (quicker and bigger in some moods), back to rest as the line ends
    const B = 1.1 / M.tempo,
      i = Math.floor(s.talk / B),
      name = j => (j <= 0 || j % 4 === 3 ? null : TALK_MOVES[(s.seed + j * 3) % 4]),
      g = j => (name(j) ? to.map((p, r) => p.map((v, c) => v + (ARM_POSES[name(j)][r][c] - ARM_POSES.down[r][c]) * M.size)) : to),
      k = (s.talk - i * B) / (0.5 / M.tempo),
      now = mixArms(g(i - 1), g(i), k, 0.25);
    return [s.left < 0.45 ? mixArms(now, to, 1 - s.left / 0.45) : now, name(k < 0.5 ? i - 1 : i) || poseParts(s.pose)[1]];
  }
  const from = s.from && poseArms(s.from),
    d = ACT.pose / M.tempo;
  return [from && s.pt < d ? mixArms(from, to, s.pt / d, 0.2) : to, poseParts(from && s.pt < d * 0.5 ? s.from : s.pose)[1]];
}
// a walk's stride this moment: [where in its cycle (0 to 1, by the distance walked: the feet never slide), how long the steps are
// (the first and last steps of a walk grow and shrink)]
function walkStride(s) {
  const edge = Math.min(s.dist, s.wlen - s.dist) / ACT.ramp,
    full = clamp((s.wspd || 0.9) / 0.95, 0.55, 1.1);
  return [(s.dist / (ACT.cycle * full * (s.size || 1))) % 1, Math.round(full * smooth01(edge) * (1 - (s.halt || 0)) * 20) / 20]; // (halt: stopped in the middle of a walk, 18v)
}
// the legs' name this frame: a moment of the walk, or what the pose says
function actLegs(s) {
  if (s.mv && s.mode === "walk") {
    const [c, reach] = walkStride(s),
      u = Math.round(c * 48) / 48,
      ph = s.back ? (1 - u) % 1 : u; // stepping back: the cycle runs backwards, so the planted foot still stays put
    return `wk:${ph}:${reach}`;
  }
  if (s.tread) return `wk:${Math.round(s.tread[0] * 48) / 48}:${Math.round(s.tread[1] * 20) / 20}`; // turning on their feet (18w)
  if (s.loop) return poseParts(s.loop.poses[0])[0];
  const k = s.mv ? 0 : kneelAt(s);
  return k > 0.02 ? "kn:" + Math.round(k * 24) / 24 : poseParts(s.pose || "idle")[0];
}
// how far down on one knee someone is now (0 standing .. 1), for the poses that are low: going down and getting up take a moment
const KNEELS = { crouch: 1, half: 0.5 };
function kneelAt(s) {
  const to = KNEELS[s.pose] || 0,
    from = s.from && s.pt < ACT.kneel ? KNEELS[s.from] || 0 : to;
  return from === to ? to : from + (to - from) * smooth01(s.pt / ACT.kneel);
}
// a scene's walker in a level with steps (05e-stairs): their step cycle at this moment of a forward walk, or null where the level
// has no steps. a.stw is the walker's own state: the place, ph (the step cycle in footfalls: the walk's own on the flat, one
// footfall a tread on a flight, walkPhase), stair and stN (the flight underfoot) and dir (the last one's way: up or down), off
// (how far the walk's cycle has shifted: each gait takes over from the other where it left off), run (cells walked on this
// flight), k (how much of the stair gait shows, in quarters: it comes in over the first half tread of a flight and goes over the
// last, or over the first half tread past it when they turn off the flight) and reach (the walk's step length now).
// A jump in place (a loop's start, a still) starts it afresh; asked again for the same moment, or one just passed, it stays
function stairWalk(a, s) {
  if (!(s.mv && s.mode === "walk") || s.back || !CUR || !CUR.stairs) return null;
  const W =
      a.stw || (a.stw = { x: 0, y: 0, ph: 0, off: 0, stair: 0, stN: 4, dir: 1, run: 0, ease: 0, k: 0, reach: 0, fresh: true }),
    hx = Math.cos(s.fa),
    hy = Math.sin(s.fa),
    dx = s.x - W.x,
    dy = s.y - W.y,
    moved = Math.hypot(dx, dy),
    [c, reach] = walkStride(s);
  W.reach = reach;
  if (W.fresh || moved > 0.6) {
    Object.assign(W, { x: s.x, y: s.y, ph: 2 * c, off: 0, stair: 0, run: 9, ease: 0, fresh: false });
    walkPhase(W, hx * 0.5, hy * 0.5, 0.5, 0); // (a long enough step that a cycle on a flight is set by the place at once)
  } else if (moved > 1e-6 && dx * hx + dy * hy >= 0) {
    const was = W.stair;
    if (!was) W.ph = 2 * ((c + W.off) % 1);
    W.x = s.x;
    W.y = s.y;
    walkPhase(W, dx, dy, moved, 0);
    if (was && !W.stair) W.off = (((W.ph / 2 - c) % 1) + 1) % 1;
    W.run = W.stair && was ? W.run + moved : 0;
  } else return W;
  const D = 0.5 / W.stN; // half a tread
  let k = 0;
  if (W.stair) {
    W.dir = W.stair;
    let left = 0; // how much of the next half tread is still the flight
    for (let i = 1; i <= 4; i++) if (stairAt(s.x + (hx * D * i) / 4, s.y + (hy * D * i) / 4)) left++;
    k = Math.min(W.run / D, left / 4);
  }
  W.ease = clamp(Math.max(k, W.ease - moved / D), 0, 1);
  W.k = Math.round(W.ease * 4) / 4;
  return W;
}
// the legs' name of a walker's step cycle (stairWalk): the stair gait on a flight, the walk off it, part of each at a flight's ends
function stairLegs(W) {
  const u = (((W.ph / 2) % 1) + 1) % 1,
    st = `st:${Math.round(u * STAIR.frames) % STAIR.frames}:${W.dir}:${W.stN}`;
  return W.k >= 1 ? st : W.k > 0 ? `${st}:${W.k}:${W.reach}` : `wk:${Math.round(u * 48) / 48}:${W.reach}`;
}
// a mood's numbers at time t: eased from the one before, each as strong as it was asked for
function moodAt(s, t) {
  const of = q => {
      const m = { ...MOOD0, ...(q ? MOODS[q.mood] : {}) },
        k = q ? q.amt : 0,
        o = { ...m };
      for (const key of ["lean", "side", "pitch", "roll", "shrug", "shake"]) o[key] = m[key] * k;
      for (const key of ["sway", "tempo", "size"]) o[key] = 1 + (m[key] - 1) * k;
      o.breath = [MOOD0.breath[0] + (m.breath[0] - MOOD0.breath[0]) * k, MOOD0.breath[1] + (m.breath[1] - MOOD0.breath[1]) * k];
      return o;
    },
    M = s.mood;
  if (!M) return of(null);
  const B = of(M.now),
    k = smooth01((t - M.now.t0) / (M.now.over || 0.01));
  if (k >= 1) return B;
  const A = of(M.was),
    o = { ...(k < 0.5 ? A : B) };
  for (const key of ["lean", "side", "pitch", "roll", "shrug", "shake", "sway", "tempo", "size"])
    o[key] = A[key] + (B[key] - A[key]) * k;
  o.breath = [0, 1].map(i => A.breath[i] + (B.breath[i] - A.breath[i]) * k);
  return o;
}
// which leg carries the weight, -1 to 1: held for a few seconds, then shifted over about a second, each in their own time
function weightAt(t, ph) {
  const P = 5 + (ph % 3),
    u = t / P + ph,
    i = Math.floor(u),
    side = j => (luck(j, ph * 7.3) < 0.5 ? -1 : 1) * (0.45 + luck(j, ph) * 0.55);
  return side(i - 1) + (side(i) - side(i - 1)) * smooth01((u - i) / 0.2);
}
// a number of someone's own, to put them out of step with everyone else
const actSeed = id => id.length * 1.7 + id.charCodeAt(0) * 0.37 + id.charCodeAt(id.length - 1) * 0.11;

// ---- looking ----
// who someone would look at left to themselves at time t: the one who is speaking, or, speaking, the one they speak
// to; and since when
function autoLook(sc, id, t) {
  let q = null,
    prev = null;
  for (const r of sc.says) {
    if (r.off || r.t0 > t) continue;
    if (t < r.t1 + 1.4) {
      prev = q;
      q = r;
    } else prev = r;
  }
  if (!q) return { to: null, since: prev ? prev.t1 + 1.4 : 0 };
  if (q.who !== id) return { to: q.who, since: q.t0 };
  // speaking: to whoever they were told, else whoever spoke before them, else the nearest
  let to = q.to && q.to.name;
  if (!to) {
    for (const r of sc.says) if (r.t0 < q.t0 && r.who !== id && !r.off && q.t0 - r.t1 < 14) to = r.who;
  }
  if (!to) {
    const me = actorAt(sc, id, q.t0);
    let best = 3.5;
    for (const o of sc.order) {
      const b = sc.actors[o];
      if (o === id || b.prop || b.item || b.ship) continue;
      const s = actorAt(sc, o, q.t0),
        d = Math.hypot(s.x - me.x, s.y - me.y);
      if (s.vis && !s.down && d < best && Math.abs(angDiff(me.fa, Math.atan2(s.y - me.y, s.x - me.x))) < 1.7) {
        best = d;
        to = o;
      }
    }
  }
  return { to, since: q.t0 };
}
// how far the head must turn to look at a target from s: [yaw to their left, pitch down], or null when it is behind
// them or there is nothing to look at. to: { mode } | a place | the name of someone or something
function lookAngles(sc, s, to, t, seed) {
  if (!to) return null;
  if (to.mode)
    return { ahead: [0, 0], down: [0, 0.45], up: [0, -0.35], away: [(seed % 2 < 1 ? 1 : -1) * 0.75, 0.12], free: null }[to.mode];
  const who = to.name && sc.actors[to.name],
    W = who ? actorAt(sc, to.name, t) : null,
    p = W || placeOf(sc, to, t, () => {});
  if (!p || (W && !W.vis)) return null;
  const z = who && !who.prop && !who.item ? headZ(W) : W ? (W.z || 0) + (who.look.Z * who.look.s) / 2 : (p.z ?? 0.6),
    d = Math.hypot(p.x - s.x, p.y - s.y) || 0.01,
    yaw = -angDiff(s.fa, Math.atan2(p.y - s.y, p.x - s.x));
  return [yaw, clamp(Math.atan2(headZ(s) - z, d), -0.5, 0.7)];
}
// where the head points at time t: [yaw, pitch, eyes] (eyes: -1 or 1 while they run ahead of the head, to their left
// or right). A look cue wins; else people look at who speaks, a moment late, each in their own time
function actLook(sc, id, s, t) {
  const T = ACT.turnTo,
    B = actLookOwn(sc, id, s, t);
  if (!T || T.sc !== sc || T.id !== id || !(T.k > 0)) return glanceFrom(sc, id, s, t, B);
  // turning to you as you talk to them (18w): the head and chest only, as far round as a neck and a twist go. A look their part of the
  // talk gives them (since T.part) takes them off you, and back to you when it lets go
  const d = Math.hypot(T.x - s.x, T.y - s.y) || 0.01,
    far = ACT.yaw + 0.5,
    you = [clamp(-angDiff(s.fa, Math.atan2(T.y - s.y, T.x - s.x)), -far, far), clamp(Math.atan2(headZ(s) - T.z, d), -0.5, 0.7)],
    L = s.look,
    at = q => (q && q.to.mode !== "free" && q.t0 >= T.part && lookAngles(sc, s, q.to, t, actSeed(id))) || you,
    u = L ? smooth01((t - L.now.t0) / L.now.over) : 1,
    [was, now] = L ? [at(L.was), at(L.now)] : [you, you],
    k = smooth01(T.k),
    to = i => clamp(was[i] + (now[i] - was[i]) * u, -far, far),
    yaw = to(0);
  return glanceFrom(sc, id, s, t, [
    B[0] + (yaw - B[0]) * k,
    B[1] + (to(1) - B[1]) * k,
    Math.abs(yaw) > ACT.yaw && k < 1 ? (yaw > 0 ? -1 : 1) : 0,
  ]);
}
// a glance on top of where the head points ([yaw, pitch, eyes]): there and back, the eyes going first
function glanceFrom(sc, id, s, t, [yaw, pitch, eyes]) {
  const g = s.glance;
  if (!g || (s.loop && !(s.look && s.look.now.to.mode !== "free"))) return [yaw, pitch, eyes]; // (busy with a loop: only on a look of their own)
  const G = lookAngles(sc, s, g.to, t, actSeed(id)) || [0, 0],
    u = (t - g.t0) / g.d,
    b = bell01(u, Math.min(0.4, 0.3 / g.d));
  if (u < 0.25 || u > 0.8) eyes = G[0] > yaw ? -1 : 1;
  return [clamp(yaw + (G[0] - yaw) * b, -ACT.yaw, ACT.yaw), pitch + (G[1] - pitch) * b, eyes];
}
// does someone stay where they are when they turn to you: seated, perched, low, or with their hands on something (a bar,
// a table, a panel) that would swing round with them
function actAnchored(s) {
  const p = s.loop ? s.loop.poses[0] : s.pose || "idle",
    [legs, arms] = poseParts(p);
  return legs !== "idle" || /^(crouch|kneel|work|lean|bar|table|drink|rest|lips)/.test(arms || p);
}
// where the head points by the scene alone (actLook without a talk's turn, or a glance)
function actLookOwn(sc, id, s, t) {
  const seed = actSeed(id),
    L = s.look,
    explicit = L && !(L.now.to.mode === "free"),
    of = (to, at) => lookAngles(sc, s, to, at, seed) || [0, 0];
  let A, B, k;
  if (explicit) {
    A = L.was && L.was.to.mode !== "free" ? of(L.was.to, t) : of(null);
    B = of(L.now.to, t);
    k = smooth01((t - L.now.t0) / L.now.over);
  } else if (s.loop) return [0, 0, 0];
  else {
    // on their own: turn to the speaker about a third of a second after they start
    const lag = 0.15 + (seed % 1) * 0.35,
      N = autoLook(sc, id, t - lag),
      W = autoLook(sc, id, N.since - 0.01);
    A = of(W.to && { name: W.to }, t);
    B = of(N.to && { name: N.to }, t);
    k = smooth01((t - lag - N.since) / 0.55);
  }
  let yaw = A[0] + (B[0] - A[0]) * k,
    pitch = A[1] + (B[1] - A[1]) * k,
    eyes = k > 0.02 && k < 0.6 && Math.abs(B[0] - A[0]) > 0.35 ? (B[0] > A[0] ? -1 : 1) : 0;
  // what a neck can't reach the eyes finish
  if (Math.abs(yaw) > ACT.yaw + 0.15 && Math.abs(yaw) < 2.2) eyes = yaw > 0 ? -1 : 1;
  if (Math.abs(yaw) >= 2.2) yaw = 0; // behind them: they don't try
  return [clamp(yaw, -ACT.yaw, ACT.yaw), pitch, eyes];
}

// ---- the mouth ----
// is the mouth open at this moment of a line: once for each syllable the voice makes (02c-mumble), as cutVoice times them
function lipOpen(sc, a, q, t) {
  if (!q.lip) {
    const V = voiceFor({ voice: a.voice, name: a.name }),
      P = mumblePlan(q.text, V),
      k = Math.min(1.25, (q.t1 - q.t0 - 0.25) / P.len);
    q.lip = (P.syl || []).map(y => q.t0 + 0.05 + y.t * k);
  }
  return q.lip.some(y => t >= y - 0.03 && t < y + 0.085);
}

// ---- touching ----
// how someone is drawn for working out a touch: where they stand, upright (any model of theirs gives the grid)
function actFrame(a, s) {
  if (!a.set) a.set = personSet(a.look, true);
  return { m: a.set.idle, x: s.x, y: s.y, fa: s.fa, oz: s.up || 0, lean: null };
}
// what a hand's cue asks of it at time t, in the world: { at, n (the way the palm faces), f (the way the fingers
// point), shape, wrap }, or null (free). me: the toucher's state, side: -1 their left hand, 1 their right
function handGoal(sc, me, side, q, t) {
  const g = q && q.tgt;
  if (!g) return null;
  const fw = [Math.cos(me.fa), Math.sin(me.fa), 0],
    right = [-Math.sin(me.fa), Math.cos(me.fa), 0];
  if (g.thing) {
    const T = sc.actors[g.thing],
      P = actorAt(sc, g.thing, t),
      F = rigFrame({ m: T.look, x: P.x, y: P.y, fa: P.fa, oz: P.z || 0, lean: null }),
      c = thingContact(T.look, g.c),
      n = frameDir(F, c.n),
      // the fingers: across to the other side for the far face, down for a hanging carry, else the way they face
      f = c.kind === "front" ? mul3(right, -side) : c.kind === "hang" ? [0, 0, -1] : c.kind === "back" ? [0, 0, 1] : fw,
      shape = q.shape || { under: "cup", hang: "grip" }[c.kind] || "flat";
    return { at: frameWorld(F, c.p), n, f, shape, wrap: c.wrap / (me.size || 1) };
  }
  if (g.who) {
    const B = castBody(sc, g.who, actorAt(sc, g.who, t), t),
      F = rigFrame(B),
      part = ACT_PARTS[g.part],
      L = B.m.limbs || { arms: [], legs: [], U: 0 },
      joint = k => (L[part.j[0]][part.j[1]] || [])[k];
    let c, axis;
    if (part.j) {
      const p0 = joint(part.j[2]);
      if (!p0) return null;
      const p1 = part.to !== undefined ? joint(part.to) : null;
      c = frameWorld(F, planGrid(p1 ? mix3(p0, p1, part.k) : p0));
      if (p1) axis = unit3(sub3(frameWorld(F, planGrid(p1)), frameWorld(F, planGrid(p0))));
    } else {
      const p = [11.5 + part.at[0], 11 + part.at[1], part.at[2] + (L.U || 0)];
      c = frameWorld(F, planGrid(L.warp ? L.warp.body(p) : p));
    }
    // come at it from the side the toucher is on (or the part's own), and stop on its surface
    const mine = [me.x - right[0] * -side * 0.08, me.y - right[1] * -side * 0.08, (me.up || 0) + 0.58],
      out = part.from ? frameDir(F, planDir(part.from)) : unit3(sub3(mine, c)),
      at = touchSurface(F, add3(c, mul3(out, 0.16)), mul3(out, -1), 0.2) || c,
      n = mul3(out, -1),
      f = axis ? square3(cross3(n, axis), n, fw) : fw;
    return {
      at,
      n,
      f: axis && dot3(f, [0, 0, 1]) < -0.2 ? mul3(f, -1) : f,
      shape: q.shape || (part.grip ? "grip" : part.cup ? "cup" : "flat"),
      wrap: part.grip || 1.5,
    };
  }
  // a point: the palm rests on it, facing down, or (palm DIR) against it that way with the fingers up (palm up: ahead)
  const p = placeOf(sc, g.p, t, () => {});
  return {
    at: [p.x, p.y, p.z ?? 0.45],
    n: g.n || [0, 0, -1],
    f: g.n && !g.n[2] ? [0, 0, 1] : fw,
    shape: q.shape || "flat",
    wrap: 1.5,
  };
}
// each hand's touch this moment: where the palm must be (easing from where it was, in an arc, coming onto the surface
// from outside), how it is shaped (open on the way, closing as it arrives) and what it reaches for; rows: the arms
// their pose gives, b and U their frame
function actGoals(sc, a, s, t, rows, b, U) {
  const out = [null, null];
  if (!s.hands) return out;
  ["L", "R"].forEach((h, i) => {
    const st = s.hands[h];
    if (!st) return;
    const side = i ? 1 : -1,
      now = st.now,
      k = now.d > 0 ? smooth01((t - now.t0) / now.d) : 1,
      N = handGoal(sc, s, side, now, t),
      // letting go: from where the hand was when it let go (it doesn't chase a body that is moving away: a shove)
      W = k < 1 && st.was ? handGoal(sc, s, side, st.was, N ? t : now.t0) : null;
    if (!N && !W) return;
    // free: where the pose has the hand, palm toward the body
    const F = rigFrame(b),
      row = rows[i * 2 + 1],
      free = {
        at: bodyPoint(b, U, row),
        n: frameDir(F, [-side, 0, 0]),
        f: frameDir(F, [0, 0.3, -1]),
        shape: "relaxed",
        wrap: 1.5,
      },
      A = W || free,
      B = N || free,
      on = N ? k : 1 - k, // how far onto its target the hand is
      g = N || W,
      lift = Math.sin(PI * k),
      at = add3(mix3(A.at, B.at, k), add3([0, 0, 0.022 * lift], mul3(g.n, -0.03 * lift))),
      closing = smooth01((on - 0.6) / 0.4);
    out[i] = {
      at,
      n: unit3(mix3(A.n, B.n, k)),
      f: unit3(mix3(A.f, B.f, k)),
      hand: {
        shape: on > 0.55 ? g.shape : g.shape === "grip" || g.shape === "cup" ? "flat" : on > 0.2 ? g.shape : "relaxed",
        wrap: g.wrap + (1 - closing) * 1.2,
      },
      reach: N && k < 1 ? N.at : null,
      on,
    };
  });
  return out;
}

// ---- the body this frame ----
// can this person be acted now (else 18m's own frames draw them: running, sneaking, knocked down, a body on a shoulder)
const actable = (a, s) =>
  !(a.prop || a.item || a.ship) &&
  (s.body ||
    (!(s.down && !s.limp) && !(s.mv && s.mode !== "walk") && s.lift === undefined && !(s.stoop > 0) && !(s.fall && !s.limp)));
// the model for a person this frame (castBody and castHands, 18m): their body at the nearest worked-out moment
function actModel(sc, id, t) {
  const acted = sc.acted && !sc.vip, // (a scene with many people, played close by: 18v)
    rate = sc.rate ? Math.min(sc.rate, sc.vip || acted ? ACT.rate : ACT.lifeRate) : ACT.rate, // the level's life is worked out less often (18v LIFE_LOD); a scene you are made to watch (vip, 18v-focus) as often as a cutscene
    idle = sc.idle || 0, // how long its clock has waited so far (18v): their bodies lived on meanwhile
    live = rate ? Math.round((t + idle) * rate) / rate : t + idle,
    tq = live - idle,
    M = sc.act && sc.act.t === live ? sc.act : (sc.act = { t: live, by: {}, busy: {} });
  if (M.by[id] !== undefined && !(ACT.turnTo && ACT.turnTo.sc === sc)) return M.by[id]; // one turning to you: every frame
  const a = sc.actors[id],
    s = actorAt(sc, id, tq);
  if (s.mv && sc.halt) s.halt = sc.halt; // stopped in the middle of a walk (18v): the feet draw in
  stageArms(a, s.stowed); // a gun put away (18r)
  if (!actable(a, s) || (sc.rate && Math.hypot(s.x - P.x, s.y - P.y) > ACT.near)) return (M.by[id] = null); // far life: plain frames
  if (acted && s.mv && !s.hands && !s.hold && !s.body) return (M.by[id] = null); // ...and whoever only walks, in a crowded scene: each step would be a new body
  ACT_BUILD.life = !!sc.rate && !sc.vip; // the watched scene is built outside the life's budget
  [ACT_BUILD.most, ACT_BUILD.gap, ACT_BUILD.whole] = acted ? ACT.actedBudget : [ACT.budget, ACT.buildGap, false];
  if (sc.handy === undefined) sc.handy = sc.order.some(k => sc.actors[k].cues.some(c => ACT_HANDS.includes(c.v)));
  ACT_BUILD.calm = !sc.handy && !s.hold; // nobody's hands on anything: a first body may wait a few frames (actBuild)
  if (M.busy[id]) return s.body ? bodyBuilt(sc, a, { ...s, hands: null }, tq) : actPose(sc, a, s, tq, true); // two people touching each other: this one first without its touches
  M.busy[id] = true;
  const r = s.limp ? limpPose(sc, a, s, tq) : s.body ? bodyBuilt(sc, a, s, tq) : actPose(sc, a, s, tq, false);
  M.busy[id] = false;
  return (M.by[id] = r);
}
// someone's body at time t as numbers, built: { m, oz, act: the numbers }. bare: without their touches
function actPose(sc, a, s, t, bare) {
  const id = a.id,
    live = t + (sc.idle || 0), // what a body does by itself (breathing, swaying, blinking) goes on while its scene waits
    seed = actSeed(id),
    M = moodAt(s, t),
    step = stairWalk(a, s),
    legs = step ? stairLegs(step) : actLegs(s),
    stand = legs === "idle" && !s.mv,
    seat = legs === "sit" || legs === "perch" || legs.startsWith("floor"),
    BW = [0.88, 1, 1.12][a.look.build ?? 1],
    o = {
      lean: M.lean,
      side: M.side,
      twist: 0,
      yaw: 0,
      pitch: M.pitch,
      roll: M.roll,
      shrug: [M.shrug, M.shrug],
      hip: [0, 0],
      squat: 0,
      face: {},
      arms: null,
      see: 0,
    };
  let [rows, handPose] = actArms(s, M);
  if (legs.startsWith("floor")) o.lean += POSES[legs].sp[0]; // back against what is behind them (or leaning into getting up)
  // breathing: the shoulders rise and the chest opens a little with each breath in
  const br = 0.5 - 0.5 * Math.cos(2 * PI * (live * M.breath[0] + seed));
  o.shrug[0] += M.breath[1] * br;
  o.shrug[1] += M.breath[1] * br;
  o.lean -= 0.02 * M.breath[1] * br;
  // never quite still: the weight goes from leg to leg, the shoulders tip the other way, the head rights itself
  if (stand) {
    const wgt = weightAt(live, seed) * M.sway;
    o.hip[0] = 1.5 * wgt;
    o.side += 0.035 * wgt * 1.5;
    o.roll -= 0.03 * wgt;
  }
  o.lean += 0.012 * M.sway * Math.sin(live * 0.83 + seed) * (seat ? 0.5 : 1);
  if (s.mv) o.lean += 0.05; // into the walk
  if (M.shake) {
    o.shrug[0] += M.shake * Math.sin(live * 53 + seed);
    o.shrug[1] += M.shake * Math.sin(live * 47 + seed * 2);
  }
  // a lean asked for (lean in, lean back ...), eased from the one before
  if (s.bend) {
    const k = smooth01((t - s.bend.now.t0) / s.bend.now.over),
      A = s.bend.was ? s.bend.was.bend : [0, 0],
      B = s.bend.now.bend;
    o.lean += A[0] + (B[0] - A[0]) * k;
    o.side += A[1] + (B[1] - A[1]) * k;
  }
  // short reactions
  for (const r of s.reacts || []) {
    REACTS[r.name].f((t - r.t0) / r.d, o);
    if (r.to && o.see) o.seeTo = r.to;
  }
  if (o.arms && (rows || o.armsMv) && armPose(o.arms[0])) {
    rows = mixArms(rows || ARM_POSES.down, armPose(o.arms[0]), o.arms[1]); // armsMv: the reaction takes the arms on a walk too
    if (o.arms[1] > 0.5) handPose = o.arms[0];
  }
  // the old nod and tilt, and a loop's bob, now in the neck
  o.pitch += (s.nod || 0) * 4.4;
  o.roll += (s.tilt || 0) * 3.5;
  // looking
  const [ly, lp, eyes] = actLook(sc, id, s, t);
  let yaw = ly + o.yaw,
    pitch = lp + o.pitch;
  if (o.seeTo) {
    const G = lookAngles(sc, s, o.seeTo, t, seed);
    if (G) {
      yaw += (clamp(G[0], -ACT.yaw, ACT.yaw) - yaw) * o.see;
      pitch += (G[1] - pitch) * o.see;
    }
  }
  // talking: the mouth on each syllable, the head with it, the brows up at the end of a question
  const q = s.q || (s.talk ? sc.says.find(r => r.who === id && t >= r.t0 && t < r.t1) : null); // (s.q: a line said to you, 18w)
  if (q) {
    if (lipOpen(sc, a, q, s.q ? TIME : t)) {
      o.face.mouth = o.face.mouth || (/!\s*$/.test(q.text) ? "wide" : "open");
      pitch += 0.035;
    }
    if (/\?\s*$/.test(q.text) && s.left < (q.t1 - q.t0) * 0.4) o.face.brow = o.face.brow || "up";
    pitch += 0.04 * Math.sin(s.talk * 2.9 + seed);
    yaw += 0.04 * Math.sin(s.talk * 1.7 + seed);
  }
  yaw += 0.03 * Math.sin(live * 0.43 + seed);
  // the chest takes a share of a long look
  const turn = ACT.turnTo && ACT.turnTo.sc === sc && ACT.turnTo.id === id, // turning to you as you talk: more of the chest
    twist = turn ? clamp(yaw * 0.4, -0.6, 0.6) : clamp(yaw * (seat ? 0.15 : 0.25), -0.35, 0.35);
  o.twist += twist;
  const head = [clamp(yaw - twist, -ACT.yaw, ACT.yaw), clamp(pitch, -0.6, 0.8), o.roll];
  // the face: the mood's, a blink every few seconds (and at the start of a look), the eyes ahead of the head
  const blinkP = 3.1 + (seed % 1.7),
    bt = (live + seed * 3) % blinkP;
  if (bt < 0.11 * (M.blink || 1)) o.face.eyes = o.face.eyes || "shut";
  if (M.brow && !o.face.brow) o.face.brow = M.brow;
  if (M.mouth && !o.face.mouth) o.face.mouth = M.mouth;
  if (eyes) o.face.gaze = eyes;
  else if (M.dart && (live * 0.9 + seed) % 2.3 < 0.5) o.face.gaze = Math.floor(live * 0.9 + seed) % 2 ? 1 : -1; // darting eyes
  // the hands: what the pose says, else a raised hand opens and a low one hangs loose (or makes a fist, in some moods)
  const PH = (handPose && POSE_HANDS[handPose]) || [null, null],
    hands = [0, 1].map(i => {
      if (PH[i]) return { ...PH[i] };
      const r = rows && rows[i * 2 + 1],
        side = i ? 1 : -1;
      if (r && r[2] > 30.5 && r[1] > 4) return { shape: "flat", n: [-side * 0.5, 0.2, 0.8], f: [0, 1, 0.2] };
      if (a.look.gun && i === 1) return { shape: "fist" };
      return M.hands ? { shape: M.hands } : null;
    });
  const rig = { spine: [o.lean, o.side, o.twist], hip: o.hip, shrug: o.shrug, squat: o.squat, hands, face: o.face };
  // touches: each hand that has somewhere to be is put there, the body bending and sinking as far as it takes to reach
  let U = posePre(legs, rig).U;
  if (!bare && s.hands) {
    const b = actFrame(a, s);
    if (step && step.k) b.oz -= (STAIR.rise / 2) * step.k; // (the hands are solved where the body will be drawn)
    rows = (rows || ARM_POSES.down).map(r => [...r]);
    const goals = actGoals(sc, a, s, t, rows, b, posePre(legs, null).U);
    if (goals[0] || goals[1]) {
      rig.touch = true;
      for (let pass = 0; pass < 6; pass++) {
        U = posePre(legs, rig).U;
        let far = 0;
        goals.forEach((g, i) => {
          if (!g) return;
          const r = touchArm(b, U, BW, i, g.at, g.n, g.f, g.hand, null, rig, head);
          g.arm = r;
          if (r.over < 0.25) return;
          far = Math.max(far, r.over);
          // down for what is low (the knees and the back share it), forward and sideways for what is far, and the
          // shoulder of the reaching arm comes round
          const e = Math.min(r.over, 6),
            d = r.away;
          const low = Math.max(0, -d[2]);
          if (low > 0.3 && !seat && g.at[2] - (b.oz || 0) < 0.42) rig.squat = Math.min(22, rig.squat + e * 1.3 * low);
          rig.spine[0] = clamp(
            rig.spine[0] + e * (0.035 * Math.max(0, d[1]) + (d[1] > 0.1 ? 0.02 * low : 0)),
            -0.3,
            seat ? 0.5 : 0.3 + 0.75 * Math.min(1, rig.squat / 15),
          );
          rig.spine[1] = clamp(rig.spine[1] - e * 0.03 * d[0], -0.45, 0.45);
          rig.spine[2] = clamp(rig.spine[2] + (i ? 1 : -1) * e * 0.03 * Math.max(0, d[1]), -0.6, 0.6);
        });
        if (far < 0.25) break;
      }
      goals.forEach((g, i) => {
        if (!g) return;
        rows[i * 2] = g.arm.el;
        rows[i * 2 + 1] = g.arm.ha;
        rig.hands[i] = g.arm.hand;
        if (g.on >= 1 && g.arm.short > 0.004) (rig.short || (rig.short = [0, 0]))[i] = g.arm.short;
      });
      // they look at what a hand is reaching for
      const g = goals.find(x => x && x.reach);
      if (g && !s.look && !q) {
        const G = lookAngles(sc, s, { x: g.reach[0], y: g.reach[1], z: g.reach[2] }, t, seed),
          w = Math.sin(PI * clamp(g.on, 0, 1)) * 0.8;
        if (G) {
          head[0] += (clamp(G[0], -ACT.yaw, ACT.yaw) - head[0]) * w;
          head[1] += (G[1] - head[1]) * w;
        }
      }
    }
  }
  if (s.raw) Object.assign(rig, s.raw);
  if (a.hop && !bare) rows = actHop(a, rows, head, rig);
  const B = actBuild(a, legs, rows, s.raw && s.raw.head ? s.raw.head : head, rig, !!rig.touch);
  return B && step && step.k ? { ...B, oz: B.oz - (STAIR.rise / 2) * step.k } : B; // on steps the body sits half a riser under the ramp: the lower foot on its tread
}
// someone whose scene jumped to another moment, or handed them over to another scene (18wb lifeHop): from the numbers they stood in then
// (a.hop) to where they are now, in ACT.hop seconds. Changes head and rig, returns the arms
function actHop(a, rows, head, rig) {
  const { act: was, t0 } = a.hop,
    k = smooth01((TIME - t0) / ACT.hop),
    mix = (to, from) => to.forEach((v, i) => (to[i] = from[i] + (v - from[i]) * k));
  if (k >= 1 || TIME < t0) return ((a.hop = null), rows);
  mix(head, was.head);
  for (const q of ["spine", "hip", "shrug"]) mix(rig[q], was.rig[q]);
  rig.squat = (was.rig.squat || 0) + ((rig.squat || 0) - (was.rig.squat || 0)) * k;
  if (k < 0.5) rig.hands = was.rig.hands;
  return rows || was.rows ? mixArms(was.rows || ARM_POSES.down, rows || ARM_POSES.down, k) : rows;
}
// the model for these legs, arms, head and rig: kept by what it shows, the oldest dropped. Numbers are rounded to
// what a voxel can show, so a body that barely moves isn't rebuilt
function actBuild(a, legs, rows, head, rig, fine) {
  const r = (v, k) => Math.round(v * k) / k,
    c = fine ? 1 : 0.5, // a body with a hand on something is built to the finest step; the rest move in steps twice as big
    A = rows && rows.map(p => p.map(v => r(v, 4 * c))),
    H = head.map(v => r(v, 25 * c)),
    R = {
      ...rig,
      spine: rig.spine.map(v => r(v, 50 * c)),
      hip: rig.hip.map(v => r(v, 4 * c)),
      shrug: rig.shrug.map(v => r(v, 4 * c)),
      squat: r(rig.squat || 0, 4),
      far: rig.spine[0] > 0.15 || rig.squat > 3 || legs.startsWith("floor") || !!(A && A.some(p => p[1] > 11.5)),
      hands: rig.hands.map(
        h =>
          h && {
            ...h,
            wrap: h.wrap !== undefined ? r(h.wrap, 2) : undefined,
            f: h.f && h.f.map(v => r(v, 8)),
            n: h.n && h.n.map(v => r(v, 8)),
          },
      ),
    },
    key = legs + "|" + JSON.stringify([A, H, R]),
    C = a.act || (a.act = new Map());
  let m = C.get(key);
  if (ACT_BUILD.t !== TIME) ((ACT_BUILD.t = TIME), (ACT_BUILD.n = 0));
  // building a body is two big steps, each a budget's worth: its voxels (voxPerson), then, the first time it's drawn,
  // its faces (03 vmodel). For the level's life they fall in different frames: a body just built waits for the next one
  // someone not yet acted (just come near, or a crowd seen at once) waits for a frame with room too, in their plain frames
  // (null), unless hands are on something in their scene; then shows the body at once (its voxels and faces in one frame)
  const wait = ACT_BUILD.life && (a.actLast || (!fine && ACT_BUILD.calm)),
    over = wait && (ACT_BUILD.n + aheadOf(a) >= ACT_BUILD.most || (a.actLast && Math.abs(TIME - ACT_BUILD.last) < ACT_BUILD.gap));
  if (m) {
    C.delete(key); // seen again: back to the newest end
    C.set(key, m);
    if (ACT_BUILD.life && !ACT_BUILD.whole && m.built === false) {
      if (over) return actWait(a); // its faces are still to make, and this frame has no room
      ACT_BUILD.n++;
      ACT_BUILD.last = TIME;
    }
  } else if (over)
    return actWait(a); // over this frame's budget
  else {
    const later = ACT_BUILD.life && !ACT_BUILD.whole && a.actLast; // shown (and its faces made) in a later frame
    if (ACT_BUILD.life) (ACT_BUILD.n++, (ACT_BUILD.last = TIME));
    if (later && a.made) {
      // the one made before is still to be shown: it goes first, or somebody who is never quite still would stay as they are for good
      ACT_BUILD.line.delete(a);
      a.actLast = a.made;
      a.made = null;
      return a.actLast;
    }
    m = voxPerson(a.look, legs, A, H, R);
    if (LAZY[LAZY.length - 1] === m) LAZY.pop(); // its faces are made when it's first drawn (above), not in spare time (03 warmModels)
    C.set(key, m);
    if (C.size > ACT.keep) for (const k of [...C.keys()].slice(0, 80)) C.delete(k);
    if (later) return ((a.made = { m, oz: 0, act: { legs, rows: A, head: H, rig: R } }), a.actLast);
  }
  ACT_BUILD.line.delete(a);
  a.made = null;
  return (a.actLast = { m, oz: 0, act: { legs, rows: A, head: H, rig: R } });
}
// no room for a new body this frame: they wait in line, and show the one they have
function actWait(a) {
  if (!ACT_BUILD.line.has(a)) ACT_BUILD.line.set(a, { from: TIME });
  ACT_BUILD.line.get(a).at = TIME;
  return a.actLast || null;
}
// how many have waited longer than this one, and still do: they go first
function aheadOf(a) {
  const me = ACT_BUILD.line.get(a);
  let n = 0;
  for (const [b, w] of ACT_BUILD.line)
    if (Math.abs(TIME - w.at) > 0.1)
      ACT_BUILD.line.delete(b); // (out of sight, or no longer in need)
    else if (b !== a && (!me || w.from < me.from)) n++;
  return n;
}

// ---- a limp body carried between two ----
// how a carried body hangs: the hips sag between the hands at the ankles and under the arms, the knees ride up, the
// head lolls back and the arms trail. legs: [knee, ankle] each, [across, forward, height] from between the feet
const LIMP = {
  spine: [0.34, 0, 0],
  head: [0.25, -0.5, 0.12],
  legs: [
    [
      [-4.7, 4.2, 14],
      [-6.9, 6.2, 4.4],
    ],
    [
      [4.7, 4.2, 14],
      [6.9, 6.2, 4.4],
    ],
  ],
  arms: [
    [-8, -4.5, 37],
    [-9.2, -10.5, 32.5],
    [7.6, -2, 36.5],
    [5.5, 3.5, 30.5],
  ], // the left trails, the right lies across the belly
  feet: [0, -2.5, 27], // where the one at the feet holds the ankles: at the hips, one each side (their body plan)
  arms0: [0, 10, 40], // where the one at the head holds them up under the arms: in front of the chest
};
// LEAD and MATE carry BODY between them from t0, lifted over d: they step to its ends (the lead over the shins
// facing the way the feet point, the mate at the head), crouch, take hold, and stand up with it; the mate then walks
// in the lead's steps
function actCarry(sc, lead, mate, body, t0, d) {
  const B = castBody(sc, body.id, actorAt(sc, body.id, t0), t0),
    an = planPoint(B, [0, 0, 4]),
    top = planPoint(B, [0, 0, 54]),
    l = Math.hypot(top[0] - an[0], top[1] - an[1]) || 1,
    u = [(top[0] - an[0]) / l, (top[1] - an[1]) / l],
    fa = Math.atan2(-u[1], -u[0]),
    t1 = t0 + d * 0.3,
    step = (a, x, y) => {
      const s = actorAt(sc, a.id, t0),
        pts = [
          { x: s.x, y: s.y, z: undefined },
          { x, y, z: undefined },
        ],
        len = Math.hypot(x - s.x, y - s.y);
      if (len > 0.02) a.cues.push({ t0, t1, v: "walk", pts, len, mode: "walk", endFa: fa, ln: 0 });
      else a.cues.push({ t0, t1, v: "face", d: { deg: (fa * 180) / PI }, from: s.fa, ln: 0 });
      return { x, y };
    };
  step(lead, an[0] - u[0] * ACT.footRoom, an[1] - u[1] * ACT.footRoom); // past the feet, not standing on the shins
  const start = step(mate, top[0] + u[0] * ACT.headRoom, top[1] + u[1] * ACT.headRoom); // past the head: their feet and knees clear of it
  mate.cues.push({
    t0: t1,
    t1,
    stage: "follow",
    lead: lead.id,
    start,
    gap: l + ACT.footRoom + ACT.headRoom,
    gap1: ACT.gap,
    g0: t0 + d * 0.4,
    d: d * 0.6,
  });
  for (const h of ["L", "R"]) {
    actHand(lead, h, t1, d * 0.3, { who: body.id, part: "ankle" + h });
    actHand(mate, h, t1, d * 0.3, { who: body.id, part: "armpit" + h });
  }
  actPush(body, { k: "limp", t0: t0 + d * 0.4, d: d * 0.6, lead: lead.id, mate: mate.id });
  for (const a of [lead, mate, body]) a.cues.sort((p, q) => p.t0 - q.t0);
}
// a carried body at time t: built limp, and placed whole so its ankles are at the lead's hips and its shoulders in
// front of the mate's chest, face up. Through the lift it comes up from where it lay
function limpPose(sc, a, s, t) {
  const q = s.limp,
    k = smooth01((t - q.t0) / (q.d || 0.01)),
    was = k < 1 ? actorAt(sc, a.id, (s.carried ? s.carried.t0 : q.t0) - 0.001) : null, // before the carry began: where they lay (carried, 18r moves them)
    N = was && was.body ? bodyNow(sc, a, was.body, q.t0) : null, // others had them in a pose (18tb): it comes up out of that one
    r = (v, w = [0, 0, 0]) => v.map((x, i) => w[i] + (x - w[i]) * k),
    rig = {
      spine: r(LIMP.spine, N ? N.spine : undefined),
      hip: [0, 0],
      shrug: [0, 0],
      squat: 0,
      hands: [null, null],
      face: { eyes: "shut" },
      legs: N
        ? LIMP.legs.map((l, i) => l.map((p, j) => mix3(N.legs[i][j], p, k)))
        : k > 0.02
          ? LIMP.legs.map(l => l.map((p, j) => mix3(j ? [p[0] * 0.55, 0, 2.6] : [p[0] * 0.75, 0.5, 13], p, k)))
          : null,
      far: true,
    },
    B = actBuild(a, "idle", mixArms(N ? N.arms : ARM_POSES.down, LIMP.arms, k), r(LIMP.head, N ? N.head : undefined), rig, true),
    L = B.m.limbs,
    mid = (A, j) => planGrid(mix3(A[0][j], A[1][j], 0.5)),
    at = (id, p) => {
      const H = actorAt(sc, id, t);
      return bodyPoint(actFrame(sc.actors[id], H), posePre(actLegs(H), null).U, p);
    },
    pA = mid(L.legs, 2),
    pB = mid(L.arms, 0),
    wA = at(q.lead, LIMP.feet),
    wB = at(q.mate, LIMP.arms0);
  if (k >= 1) return { ...B, place: fitFrame(B.m, pA, pB, wA, wB, [0, 1, 0], [0, 0, 1]) };
  // the lift: the ankles and the shoulders each rise from where they lay to the hands that hold them, so the body
  // comes up whole between the two and never swings through either of them
  const from = was.fall ? actorFall(a, was, t) : { m: actFrame(a, was).m, x: was.x, y: was.y, fa: was.fa, oz: 0, lean: [0, 0] },
    up = smooth01(Math.min(1, k * 1.4)), // off the deck a little ahead of moving across
    lift = (w0, w1) => [w0[0] + (w1[0] - w0[0]) * k, w0[1] + (w1[1] - w0[1]) * k, w0[2] + (w1[2] - w0[2]) * up];
  let ends = N ? null : [planPoint(from, [0, 0, 2.6]), planPoint(from, [0, 0, 40])]; // its ankles and shoulders where they lay
  if (N) {
    const lay = bodyBuilt(sc, a, { ...was, hands: null }, q.t0),
      A = lay.m.limbs;
    ends = [mid(A.legs, 2), mid(A.arms, 0)].map(p => frameWorld(rigFrame({ m: lay.m, ...lay.place }), p));
  }
  return {
    ...B,
    place: fitFrame(B.m, pA, pB, lift(ends[0], wA), lift(ends[1], wB), [0, 1, 0], [0, 0, 1]),
  };
}

// ---- checking ----
// every finished touch at time t, measured on the voxels as drawn: who, which hand, on what, the gap left between the
// hand and its surface and how deep the hand sits in it (centimetres), and short, how far the arm could not reach
function actTouches(sc, t) {
  const out = [],
    tq = ACT.rate ? Math.round(t * ACT.rate) / ACT.rate : t;
  for (const id of sc.order) {
    const a = sc.actors[id];
    if (a.prop || a.item || a.ship) continue;
    const s = actorAt(sc, id, tq);
    if (!s.hands || !s.vis || !actable(a, s)) continue;
    const B = castBody(sc, id, s, tq);
    ["L", "R"].forEach((h, i) => {
      const q = s.hands[h] && s.hands[h].now;
      if (!q || !q.tgt || tq < q.t0 + q.d) return;
      const g = q.tgt,
        P = g.thing ? actorAt(sc, g.thing, tq) : null,
        T = g.thing
          ? { m: sc.actors[g.thing].look, x: P.x, y: P.y, fa: P.fa, oz: P.z || 0, lean: null }
          : g.who
            ? castBody(sc, g.who, actorAt(sc, g.who, tq), tq)
            : null,
        on = g.thing ? `${g.thing} ${g.c}` : g.who ? `${g.who}.${g.part}` : "a point",
        hf = handFrame(B, i);
      let r;
      if (T) r = touchGap(B, i, T);
      else {
        const p = placeOf(sc, g.p, tq, () => {});
        r = { gap: +(Math.hypot(hf.at[0] - p.x, hf.at[1] - p.y, hf.at[2] - (p.z ?? 0.45)) * CM).toFixed(1), deep: 0, inside: 0 };
      }
      const am = actModel(sc, id, tq),
        sh = am && am.act.rig.short;
      if (r) out.push({ who: id, hand: h, on, ...r, short: sh ? +(sh[i] * CM).toFixed(1) : 0 });
    });
  }
  return out;
}
// who cuts into what at time t (the standard: ANIMATION.md): each person against everyone near them (each pair once)
// and against the room's props and the scene's things near them; a hand on someone or something is left to the touch
// measure. Rows { who, part (of who: hand, arm, leg, head, body), into, n (voxels inside), deep (cm) } for every overlap
function actClips(sc, t) {
  const out = [],
    tq = ACT.rate ? Math.round(t * ACT.rate) / ACT.rate : t,
    ppl = sc.order
      .filter(id => !(sc.actors[id].prop || sc.actors[id].item || sc.actors[id].ship))
      .map(id => ({ id, s: actorAt(sc, id, tq) }))
      .filter(p => p.s.vis)
      .map(p => ({ ...p, b: castBody(sc, p.id, p.s, tq) })),
    things = sc.order
      .filter(id => sc.actors[id].prop && !sc.actors[id].ship)
      .map(id => ({ id, s: actorAt(sc, id, tq) }))
      .filter(p => p.s.vis)
      .map(p => ({ id: p.id, b: { m: sc.actors[p.id].look, x: p.s.x, y: p.s.y, fa: p.s.fa, oz: p.s.z || 0, lean: null } }));
  ppl.forEach((A, i) => {
    const near = q => Math.hypot(q.b.x - A.b.x, q.b.y - A.b.y) < 0.7,
      held = new Set(
        ["L", "R"].map(h => A.s.hands && A.s.hands[h] && A.s.hands[h].now.tgt).flatMap(g => (g ? [g.who || g.thing] : [])),
      ),
      hands = (A.b.m.limbs && A.b.m.limbs.hands) || [],
      grip = new Set(
        ["L", "R"].flatMap((h, k) =>
          A.s.hands && A.s.hands[h] && A.s.hands[h].now.tgt && hands[k] ? hands[k].cells.map(c => c.join()) : [],
        ),
      ),
      ts = [
        ...ppl.slice(i + 1).filter(near),
        ...things.filter(near),
        ...PROPS.filter(
          p =>
            p.mm &&
            !p.gone &&
            !p.mm.thru &&
            Math.hypot(p.x - A.b.x, p.y - A.b.y) < 0.4 + (Math.hypot(p.mm.X, p.mm.Y) * p.mm.s) / 2,
        ).map(p => ({
          id: p.m,
          b: { m: p.mm, x: p.x, y: p.y, fa: p.fa || 0, oz: p.z || 0, lean: null },
        })),
      ];
    if (!ts.length) return;
    clipDepths(
      A.b,
      ts.map(q => q.b),
      k => (held.has(ts[k].id) ? grip : null),
    ).forEach((r, k) => {
      const part = r.n && bodyPart(A.b.m, r.cell);
      if (r.n && !(part === "hand" && held.has(ts[k].id))) out.push({ who: A.id, part, into: ts[k].id, n: r.n, deep: r.deep });
    });
  });
  return out;
}
// a scene's touches checked through its whole length: for each hand on each thing the worst gap and depth, and for
// each carried thing how far it slips in the hand that holds it (it should not move there at all); with clips, also
// everyone cutting into someone or something (actClips, every `clips` seconds)
function actCheck(name, step = 0.1, clips = 0) {
  const sc = compileScene(name),
    worst = {};
  if (clips)
    for (let t = 0; t <= sc.dur; t += clips)
      for (const r of actClips(sc, t)) {
        const k = `${r.who}'s ${r.part} cuts into ${r.into}`,
          w = worst[k] || (worst[k] = { touch: k, gap: 0, deep: 0, inside: 0, short: 0, bad: 0, from: t, to: t, clip: true });
        w.to = t;
        w.inside = Math.max(w.inside, r.n);
        if (r.deep > w.deep) ((w.deep = r.deep), (w.deepAt = +t.toFixed(2)));
        if (r.deep > ACT.off) w.bad = +(w.bad + clips).toFixed(2);
      }
  for (let t = 0; t <= sc.dur; t += step)
    for (const r of actTouches(sc, t)) {
      const k = `${r.who} ${r.hand} on ${r.on}`,
        w = worst[k] || (worst[k] = { touch: k, gap: 0, deep: 0, inside: 0, short: 0, bad: 0, from: t, to: t });
      w.to = t;
      if (r.gap > w.gap) ((w.gap = r.gap), (w.gapAt = +t.toFixed(2)));
      if (r.deep > w.deep) ((w.deep = r.deep), (w.deepAt = +t.toFixed(2)));
      w.inside = Math.max(w.inside, r.inside);
      w.short = Math.max(w.short, r.short);
      if (r.gap > ACT.off || r.deep > ACT.off || r.short > 0) w.bad = +(w.bad + step).toFixed(2); // seconds it is off for
    }
  return Object.values(worst);
}

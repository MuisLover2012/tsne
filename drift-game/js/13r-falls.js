// ===== falls and hit reactions: a shot body loses its legs, a hit one jolts where it was struck =====
// A fall is a style (buckle, thrown, spin, slump) picked from how someone died: a table of moments (FALLS), each a posed
// body (FALL_POSES, built by voxPerson) with how far the whole body has tipped and turned. The posed models step; tip,
// turn and height run continuously, and the lowest voxel always rests on the deck. A hit on the living (REACT) blends a
// posed model and a lean in and out. Drawing only: nothing here changes what anyone does or where a gun fires from.

// a pose's limbs as directions [outward, forward, up] from the joint: a leg is [thigh, shin], an arm [upper, forearm]
const FLEG = {
  firm: [
    [0.08, 0.1, -1],
    [0, -0.05, -1],
  ],
  soft: [
    [0.08, 0.3, -1],
    [0, -0.3, -1],
  ],
  sag: [
    [0.12, 0.65, -0.75],
    [0, -0.6, -0.8],
  ],
  kneel: [
    [0.15, 0.4, -0.9],
    [0, -1, -0.05],
  ],
  give: [
    [0.1, 0.75, -0.65],
    [0, -0.8, -0.6],
  ],
  deep: [
    [0.2, 0.85, -0.5],
    [0, -0.95, -0.3],
  ],
  sat: [
    [0.25, 1, -0.2],
    [0.05, -1, -0.05],
  ],
  bent: [
    [0.05, 0.6, -0.8],
    [0, -0.55, -0.83],
  ],
  eased: [
    [0.05, 0.25, -1],
    [0, -0.3, -1],
  ],
  straight: [
    [0.12, 0, -1],
    [0.08, -0.05, -1],
  ],
  curl: [
    [0.05, 0.9, -0.45],
    [0, -0.8, -0.6],
  ],
  step: [
    [0.1, 0.6, -0.8],
    [0, 0, -1],
  ],
  drag: [
    [0.1, 0.2, -1],
    [0, -0.5, -0.85],
  ],
  up: [
    [0.2, 0.85, -0.55],
    [0, -0.2, -1],
  ],
  raised: [
    [0.3, 0.55, -0.85],
    [0.05, -0.35, -0.94],
  ],
  splay: [
    [0.4, 0.05, -0.9],
    [0.25, -0.1, -1],
  ],
  cross: [
    [-0.1, 0.45, -0.9],
    [-0.15, -0.5, -0.85],
  ],
  frog: [
    [0.65, 0.3, -0.7],
    [-0.45, -0.1, -0.9],
  ],
  over: [
    [-0.05, 0.75, -0.65],
    [0, -0.75, -0.65],
  ],
};
const FARM = {
  hang: [
    [0.25, 0, -1],
    [0.1, 0.2, -1],
  ],
  loose: [
    [0.45, 0.1, -0.9],
    [0.15, 0.45, -0.85],
  ],
  flare: [
    [0.8, 0.15, -0.55],
    [0.35, 0.55, -0.65],
  ],
  fling: [
    [0.9, 0.3, 0.1],
    [0.4, 0.55, 0.6],
  ],
  high: [
    [0.7, 0.35, 0.6],
    [0.3, 0.4, 0.85],
  ],
  wide: [
    [1, 0.1, 0.25],
    [0.55, 0.15, 0.8],
  ],
  flat: [
    [0.95, 0, -0.2],
    [0.75, 0, 0.55],
  ],
  over: [
    [0.75, 0, 0.6],
    [0.05, 0, 1],
  ],
  side: [
    [0.45, 0, -0.9],
    [0.3, 0, -0.95],
  ],
  belly: [
    [0.4, 0.15, -0.9],
    [-0.75, 0.55, -0.2],
  ],
  brace: [
    [0, 0.9, -0.35],
    [-0.2, 0.7, 0.55],
  ],
  under: [
    [-0.05, 0.95, -0.25],
    [-0.15, 0.55, 0.8],
  ],
  drape: [
    [0.15, 0.55, -0.8],
    [-0.5, 0.75, -0.3],
  ],
  back: [
    [0.6, -0.65, -0.35],
    [0.45, -0.3, -0.8],
  ],
  across: [
    [0.15, 0.75, -0.55],
    [-0.85, 0.45, 0],
  ],
};
// a posed body: s spine [forward, to their left, twist], h head [yaw, pitch down, roll], l r legs, a b arms (left, right)
const FP = (s, h, l, r, a, b) => ({ s, h, l: FLEG[l], r: FLEG[r], a: FARM[a], b: FARM[b] });
const FALL_POSES = {
  jolt: FP([0.15, 0, 0], [0, 0.35, 0], "soft", "firm", "hang", "loose"),
  sag: FP([0.22, 0.08, 0.1], [0.2, 0.5, 0.15], "sag", "soft", "loose", "loose"),
  knees: FP([0.3, 0.1, 0.15], [0.2, 0.45, 0.2], "kneel", "deep", "loose", "flare"),
  hips: FP([0.35, 0.15, 0.2], [0.1, 0.3, 0.2], "sat", "deep", "flare", "loose"),
  chestSide: FP([0.2, 0.1, 0.1], [0, 0.15, 0.1], "curl", "bent", "side", "across"),
  downSide: FP([0.1, 0, 0], [0, -0.1, 0], "curl", "eased", "under", "drape"),
  restSide: FP([0.2, -0.1, 0], [0.3, 0.3, 0.35], "over", "drag", "under", "drape"),
  restSide2: FP([0.05, -0.1, -0.1], [-0.2, 0.15, 0.4], "sat", "straight", "brace", "side"),
  chestFront: FP([0.12, 0.06, 0.1], [0.4, 0.1, 0.15], "bent", "eased", "back", "wide"),
  downFront: FP([0, 0.03, 0], [0.8, -0.1, 0.1], "frog", "eased", "wide", "side"),
  restFront: FP([0, 0.05, 0], [1.2, 0, 0.1], "frog", "straight", "over", "side"),
  restFront2: FP([0, -0.05, 0], [1.2, 0.05, 0], "straight", "splay", "flat", "side"),
  hit: FP([-0.3, 0, 0], [0, -0.55, 0], "soft", "firm", "fling", "fling"),
  flung: FP([-0.15, 0, 0], [0, -0.4, 0], "step", "drag", "high", "high"),
  seat: FP([0.55, 0, 0], [0, 0.4, 0], "up", "up", "wide", "high"),
  land: FP([0.22, 0, 0], [0, 0.15, 0], "up", "raised", "wide", "wide"),
  bounce: FP([0, 0, 0], [0, -0.2, 0], "raised", "eased", "flat", "wide"),
  restBack: FP([0, 0.08, 0], [0.7, 0, 0.3], "frog", "straight", "over", "flat"),
  restBack2: FP([0, -0.08, 0], [-0.7, 0.1, -0.2], "splay", "raised", "belly", "flat"),
  wrench: FP([-0.05, 0.05, 0.5], [0.5, -0.15, 0.1], "soft", "firm", "back", "across"),
  wind: FP([0.15, 0.12, 0.6], [0.3, 0.2, 0.2], "cross", "sag", "back", "across"),
  fold: FP([0.3, 0.2, 0.4], [0.2, 0.4, 0.25], "deep", "kneel", "flare", "across"),
  nod: FP([0.2, 0, 0], [0.1, 0.6, 0.2], "soft", "soft", "hang", "hang"),
  drop: FP([0.3, 0.1, 0], [0.2, 0.55, 0.25], "kneel", "sag", "hang", "loose"),
  heels: FP([0.4, 0.1, 0], [0.2, 0.6, 0.3], "sat", "deep", "loose", "belly"),
  over: FP([0.6, 0.15, 0], [0.2, 0.5, 0.3], "sat", "deep", "drape", "belly"),
  curlSide: FP([0.4, 0, 0], [0.2, 0.4, 0.3], "curl", "bent", "under", "drape"),
  curlFront: FP([0, 0.2, 0], [1.0, 0.1, 0], "splay", "drag", "flat", "side"),
  laid: FP([0, 0, 0], [0, 0, 0], "straight", "straight", "side", "side"),
  restSpin: FP([0.05, -0.05, -0.3], [-0.3, 0.2, 0.35], "drag", "over", "brace", "back"),
};
// each style's moments: [seconds, pose (null: as they stood), tip (of a quarter turn), turn (of the way round), along the
// shot (cells)]. A pose name ending "*" is the one for how it lands (Side or Front). The hips are
// down first, then the shoulders (the tip reaches 1), then the head and arms (the last pose), with one small settle
const FALLS = {
  buckle: [
    [0, null, 0, 0, 0],
    [0.07, "jolt", 0.03, 0.08, 0],
    [0.16, "sag", 0.06, 0.22, 0],
    [0.27, "knees", 0.12, 0.42, 0.01],
    [0.4, "hips", 0.32, 0.64, 0.02],
    [0.53, "chest*", 0.72, 0.86, 0.03],
    [0.64, "down*", 1, 1, 0.04],
    [0.73, "down*", 0.94, 1, 0.04],
    [0.85, "rest*", 1, 1, 0.04],
  ],
  thrown: [
    [0, null, 0, 0, 0],
    [0.06, "hit", 0.13, 0.25, 0.04],
    [0.16, "flung", 0.38, 0.6, 0.11],
    [0.29, "seat", 0.76, 0.9, 0.17],
    [0.42, "land", 1, 1, 0.21],
    [0.52, "land", 0.93, 1, 0.22],
    [0.64, "bounce", 1, 1, 0.23],
    [0.86, "restBack", 1, 1, 0.23],
  ],
  spin: [
    [0, null, 0, 0, 0],
    [0.08, "wrench", 0.03, 0.3, 0],
    [0.2, "wind", 0.09, 0.62, 0.02],
    [0.34, "fold", 0.24, 0.85, 0.03],
    [0.5, "chestSide", 0.66, 0.97, 0.05],
    [0.64, "downSide", 1, 1, 0.06],
    [0.73, "downSide", 0.94, 1, 0.06],
    [0.86, "restSpin", 1, 1, 0.06],
  ],
  slump: [
    [0, null, 0, 0, 0],
    [0.11, "nod", 0, 0.1, 0],
    [0.26, "drop", 0.02, 0.3, -0.04],
    [0.42, "heels", 0.06, 0.55, -0.1],
    [0.56, "over", 0.3, 0.75, -0.17],
    [0.7, "curl*", 1, 1, -0.3],
    [0.8, "curl*", 0.93, 1, -0.3],
    [0.92, "curl*", 1, 1, -0.3],
  ],
};
// how falls are chosen and fitted. long: how far a body lies from its feet; wall: the styles with a wall that near;
// back: the furthest the feet slide the other way to make room
// takedowns (13z): the legs give as you take their weight, and they are laid down on their side; a quick one twists
// them round and puts them down in one go
FALLS.lowered = [
  [0, null, 0.02, 0, 0],
  [0.16, "sag", 0.03, 0, 0],
  [0.34, "knees", 0.14, 0, 0],
  [0.5, "hips", 0.36, 0, 0],
  [0.66, "chest*", 0.7, 0, 0],
  [0.8, "down*", 0.96, 0, 0],
  [0.92, "rest*", 1, 0, 0],
];
FALLS.snapped = [
  [0, null, 0, 0, 0],
  [0.14, null, 0, 0, 0],
  [0.22, "wrench", 0.03, 0, 0],
  [0.32, "knees", 0.14, 0, 0],
  [0.43, "hips", 0.4, 0, 0],
  [0.51, "chest*", 0.76, 0, 0],
  [0.58, "down*", 1, 0, 0],
  [0.64, "rest*", 1, 0, 0],
];
const FALL = { long: 0.82, back: 0.42, near: 2.2, heavy: 60, off: 0.035, wall: ["buckle", "slump"], lo: -0.3 };
// a number from 0 to 1 that is this body's own (from where it went down), k picking which one
const bodyRand = (seed, k) => (((Math.sin(seed * 91.7 + k * 12.9898) * 43758.5453) % 1) + 1) % 1;
// a pose seen in a mirror: left and right swapped
const mirrorPose = p => ({
  s: [p.s[0], -p.s[1], -p.s[2]],
  h: [-p.h[0], p.h[1], -p.h[2]],
  l: p.r,
  r: p.l,
  a: p.b,
  b: p.a,
});

// the pose's legs as the rig takes them, and how far the hips come down so the lower foot or knee is on the deck
function fallLegs(p) {
  const d = [p.l, p.r].map((leg, i) => leg.map(v => unit3([v[0] * (i ? 1 : -1), v[1], v[2]]))),
    hipz = clamp(
      Math.max(...d.map(([t, s]) => Math.max(2.6 - LEG_LEN[0] * t[2] - LEG_LEN[1] * s[2], 2 - LEG_LEN[0] * t[2]))),
      4,
      24,
    );
  const legs = d.map(([t, s], i) => {
    const hip = [(i ? 1 : -1) * 2.3, 0, hipz],
      knee = add3(hip, mul3(t, LEG_LEN[0]));
    return [knee, add3(knee, mul3(s, LEG_LEN[1]))];
  });
  return { legs, squat: 24 - hipz };
}
// a posed pair of arms, hung from wherever the shoulders went (voxArms calls this); the pistol stays in the right hand
const fallArms = p => (q, arm, sL, sR) => {
  const hang = (sh, dirs, side) => {
    const [u, f] = dirs.map(v => unit3([v[0] * side, v[1], v[2]])),
      el = add3(sh, mul3(u, ARM_LEN[0]));
    return arm(sh, el, add3(el, mul3(f, ARM_LEN[1])), false, true);
  };
  hang(sL, p.a, -1);
  const hand = hang(sR, p.b, 1);
  if (q.o.gun) voxHandGun(q, hand);
};
// one person model posed for a fall or a flinch: only the plain mesh is made now (a fine one costs too much mid-fight)
function fallVox(look, name, arms, head, rig) {
  const m = voxPerson(look, name, arms, head, rig);
  if (LAZY[LAZY.length - 1] === m) LAZY.pop();
  Object.assign(m.lo, { raw: m.raw, limbs: m.limbs });
  void m.lo.faces;
  return m;
}
// a set's model for a fall pose ("name" or mirrored "name~"), built the first time it's needed
function fallModel(v, key) {
  const c = v.falls || (v.falls = {});
  if (!c[key]) {
    const name = key.replace("~", ""),
      p = key === name ? FALL_POSES[name] : mirrorPose(FALL_POSES[name]),
      { legs, squat } = fallLegs(p);
    c[key] = fallVox(v.look, "idle", fallArms(p), p.h, { spine: p.s, squat, legs, face: { eyes: "shut", mouth: "open" } });
  }
  return c[key];
}
// run fn in spare time: after everything already waiting to be meshed, or (soon) before it (03-voxels warmModels)
function warmLater(fn, soon) {
  const job = {
    get faces() {
      return fn();
    },
  };
  soon ? LAZY.push(job) : LAZY.unshift(job);
}
// every model a guard's set may need, made ahead in spare time so no fight has to build one
function warmFalls(v) {
  if (v.fallsWarm) return;
  v.fallsWarm = true;
  warmPoses(v); // their gaits, side-steps and slide first (03)
  for (const n of Object.keys(FALL_POSES)) for (const key of [n, n + "~"]) warmLater(() => fallModel(v, key));
  for (const base of ["idle", "aim"])
    for (const part of Object.keys(REACT)) for (let n = 1; n <= REACT_STEPS; n++) warmLater(() => reactModel(v, base, part, n));
}

// how far the floor is clear from a body toward (dx, dy), up to a body's length
function fallRoom(o, dx, dy) {
  for (let d = 0.15; d < 1.1; d += 0.08) {
    const x = o.x + dx * d,
      y = o.y + dy * d;
    if (solid(x, y) || propAt(x, y, 0.1)) return d - 0.08;
  }
  return 1.1;
}
// which way of falling fits how they went: by the takedown, the crouch, the shot's weight and place, or their own luck
function fallStyle(o, rel, seed) {
  const h = o.hit,
    luck = bodyRand(seed, 1),
    facing = Math.abs(rel) > Math.PI / 2; // toward the shooter, so thrown means onto their back
  if (o.struck) return "thrown";
  if (o.killHow === "takedown" || o.killHow === "choke" || o.crouch) return "slump";
  if (!h) return ["buckle", "slump", facing ? "thrown" : "buckle", "spin"][(luck * 4) | 0];
  if (facing && (h.part === "head" || h.dmg >= FALL.heavy || (h.range < FALL.near && luck < 0.7))) return "thrown";
  return h.off > FALL.off ? "spin" : "buckle";
}
// settle how this body falls, once: the style, the side, where it turns to, and the room it has
function fallPick(o, v, dx, dy) {
  const fa = o.fa ?? Math.PI / 2,
    rel = angDiff(fa, Math.atan2(dy, dx)), // which way they face, seen from the way they go
    seed = bodyRand(o.x * 7.31 + o.y * 3.17 + fa, 0),
    free = fallRoom(o, dx, dy);
  let style = fallStyle(o, rel, seed);
  if (free < FALL.long && !FALL.wall.includes(style)) style = FALL.wall[(bodyRand(seed, 2) * 2) | 0];
  const lr = bodyRand(seed, 3) < 0.5 ? 1 : -1,
    jit = (bodyRand(seed, 4) - 0.5) * 0.5;
  let end = "Side",
    to, // the way they face once down, seen from the way they fell: 0 on the front, ±90° a side, 180° the back
    flip;
  if (style === "thrown") ((to = Math.PI + jit), (end = "Back"), (flip = lr < 0));
  else if (style === "spin") {
    // the hit shoulder goes back and round
    const side = o.hit && o.hit.side ? o.hit.side : lr;
    to = (side * Math.PI) / 2 + jit;
    flip = side < 0; // hit on the right: the mirror of the poses drawn for the left, ending on the right side
  } else if (Math.abs(rel) < 0.9) ((to = jit), (end = "Front"), (flip = lr < 0));
  else {
    const s = Math.abs(rel) > Math.PI - 0.25 ? lr : Math.sign(rel);
    to = (s * Math.PI) / 2 + jit; // +: onto their left side, as the side poses are drawn
    flip = s < 0;
  }
  const keys = FALLS[style],
    reach = FALL.long + keys[keys.length - 1][4];
  return {
    style,
    end,
    to,
    flip,
    alt: bodyRand(seed, 5) < 0.5,
    tip: 1 - bodyRand(seed, 6) * 0.02,
    pace: 0.94 + bodyRand(seed, 7) * 0.12,
    skew: (bodyRand(seed, 8) - 0.5) * 0.45, // not quite straight along the shot
    room: Math.max(-FALL.back, Math.min(0, free - reach)), // the feet slide back this far if something is in the way
    from: o.crouch && v.crouch ? v.crouch : v.idle,
    dur: keys[keys.length - 1][0],
  };
}
// a cutscene's knock-down goes exactly along the script, without turning, and ends laid out straight: the people who
// lift it were placed for that (18t)
function fallStaged(F, rel) {
  const back = Math.abs(rel) > Math.PI / 2;
  Object.assign(F, { style: back ? "thrown" : "buckle", end: back ? "Back" : "Front", to: rel, laid: true });
  Object.assign(F, { flip: false, tip: 1, pace: 1, skew: 0, room: 0, dur: FALLS[F.style][FALLS[F.style].length - 1][0] });
  return F;
}
// the pose key a moment of a fall uses (null: still as they stood)
function fallKey(F, k) {
  const keys = FALLS[F.style];
  let name = keys[k][1];
  if (!name) return null;
  if (F.laid && k === keys.length - 1) return "laid";
  name = name.replace("*", F.end);
  if (F.alt && k === keys.length - 1 && FALL_POSES[name + "2"]) name += "2";
  return F.flip ? name + "~" : name;
}
// a dead body this frame (a guard, one of the market's people, a cutscene's): { m, x, y, fa, oz, lean }
function fallBody(o, v) {
  const fa0 = o.fa ?? Math.PI / 2,
    t = o.dieT ?? 1;
  if (t <= 0 && !o.fall) return { m: v.idle, x: o.x, y: o.y, fa: fa0, oz: 0, lean: [0, 0] }; // still up (a killcam's grip)
  let dx = o.ddx ?? -Math.cos(fa0),
    dy = o.ddy ?? -Math.sin(fa0);
  const dl = Math.hypot(dx, dy) || 1;
  ((dx /= dl), (dy /= dl));
  let F = o.fall;
  if (!F) {
    F = fallPick(o, v, dx, dy);
    if (o.staged) fallStaged(F, angDiff(fa0, Math.atan2(dy, dx)));
    o.fall = F;
    // its poses move to the front of the queue, first moment first
    if (t < F.dur) for (let k = FALLS[F.style].length - 1; k > 1; k--) warmLater(() => fallModel(v, fallKey(F, k)), true);
  }
  [dx, dy] = [dx * Math.cos(F.skew) - dy * Math.sin(F.skew), dx * Math.sin(F.skew) + dy * Math.cos(F.skew)];
  const keys = FALLS[F.style],
    s = clamp(t * F.pace, 0, F.dur);
  let i = 0;
  while (i < keys.length - 2 && s >= keys[i + 1][0]) i++;
  const A = keys[i],
    B = keys[i + 1],
    u = clamp((s - A[0]) / (B[0] - A[0]), 0, 1),
    w = B[2] < A[2] || A[2] >= 0.9 ? smooth01(u) : u, // the fall itself gathers pace; the settle is soft
    at = n => A[n] + (B[n] - A[n]) * w,
    key = fallKey(F, u < 0.5 ? i : i + 1),
    pm = key && fallModel(v, key),
    m = pm ? (pm.sharp ? pm : pm.lo) : F.from, // (a takedown makes the fine one: it's right under your eye)
    th = at(2) * F.tip * (Math.PI / 2),
    held = F.lean0 ? 1 - smooth01(s / 0.35) : 0, // laid down from your grip (13z): from the lean they were held at
    fa =
      F.turnFrom != null
        ? F.turnFrom + angDiff(F.turnFrom, fa0) * smooth01(s / 0.16)
        : fa0 + angDiff(Math.atan2(dy, dx) + F.to, fa0) * at(3),
    lean = held ? [dx * th + F.lean0[0] * held, dy * th + F.lean0[1] * held] : [dx * th, dy * th],
    along = F.laid ? 0 : at(4) + F.room * at(2 + (F.style === "slump" ? 1 : 0)),
    memo = F.memo;
  // rest the lowest point on the deck (kept while nothing moves)
  if (!memo || memo.m !== m || memo.fa !== fa || memo.th !== th || memo.dx !== dx)
    F.memo = { m, fa, th, dx, z: -voxLowest(m, fa, lean) };
  return { m, x: o.x + dx * along, y: o.y + dy * along, fa, oz: F.memo.z + (F.lift0 || 0) * held, lean };
}

// ---- hit reactions ----
// by where the round struck: the spine, the head, the legs (bent knees), and how far the whole body rocks away (radians)
const REACT = {
  head: { s: [-0.13, 0, 0], h: [0.15, -0.5, 0.1], lean: 0.12 },
  chestL: { s: [0.13, -0.08, 0.45], h: [0.15, 0.25, 0], lean: 0.09 },
  chestR: { s: [0.13, 0.08, -0.45], h: [-0.15, 0.25, 0], lean: 0.09 },
  legL: { s: [0.12, 0.16, 0], h: [0, 0.2, 0], legs: ["give", "sag"], lean: 0.05 },
  legR: { s: [0.12, -0.16, 0], h: [0, 0.2, 0], legs: ["sag", "give"], lean: 0.05 },
};
const REACT_STEPS = 2, // posed models on the way to the full flinch
  REACT_T = { dur: 0.32, up: 0.06 };
// how far into the flinch someone is at time t after the hit, 0 to 1: in fast, out softer, to nothing
const reactK = t => (t < REACT_T.up ? smooth01(t / REACT_T.up) : 1 - smooth01((t - REACT_T.up) / (REACT_T.dur - REACT_T.up)));
// remember where a round or a blow caught someone: (ix, iy, iz) a point on its line, going (dx, dy)
function noteHit(o, ix, iy, iz, dx, dy, dmg) {
  const fa = o.fa ?? Math.PI / 2,
    l = Math.hypot(dx, dy) || 1,
    along = ((ix - o.x) * dx + (iy - o.y) * dy) / (l * l),
    ox = ix - o.x - dx * along, // how far the line passes from their middle
    oy = iy - o.y - dy * along,
    across = oy * Math.cos(fa) - ox * Math.sin(fa), // along the model's x, where their left is at minus
    k = o.crouch ? 0.73 : 1,
    side = across < -0.01 ? 1 : across > 0.01 ? -1 : 0, // +1: their left
    at = iz > NECK_Z * k ? "head" : iz < NECK_Z * k * 0.45 ? "legs" : "chest";
  o.hit = { part: at, side, off: Math.abs(across), dmg, range: Math.hypot(o.x - P.x, o.y - P.y) };
  o.react = {
    t: 0,
    part:
      at === "head"
        ? at
        : (at === "legs" ? "leg" : "chest") + ((side || (bodyRand(o.x + o.y, 1) < 0.5 ? 1 : -1)) > 0 ? "L" : "R"),
    dx: dx / l,
    dy: dy / l,
  };
}
// the posed model of a flinch over a standing pose, step n of REACT_STEPS
function reactModel(v, base, part, n) {
  const c = v.flinch || (v.flinch = {}),
    key = base + " " + part + n;
  if (!c[key]) {
    const R = REACT[part],
      k = n / REACT_STEPS,
      rig = { spine: R.s.map(a => a * k), hands: [{ shape: "fist" }, { shape: "fist" }] };
    if (R.legs && !base.startsWith("crouch")) {
      const bend = R.legs.map(name => FLEG[name].map((d, j) => d.map((a, i) => FLEG.firm[j][i] + (a - FLEG.firm[j][i]) * k)));
      Object.assign(rig, fallLegs({ l: bend[0], r: bend[1] }));
    }
    c[key] = fallVox(
      v.look,
      base,
      undefined,
      R.h.map(a => a * k),
      rig,
    );
  }
  return c[key];
}
// a living body's flinch this frame laid over how it's drawn (b: { m, lean }); v its set, base the standing pose it's in
// (none while it moves: then only the lean). Heavies take it about half as hard
function reactBody(o, b, v, base) {
  const r = o.react,
    heavy = o.heavy ? 0.5 : 1,
    k = reactK(r.t),
    n = Math.round(k * heavy * REACT_STEPS),
    lean = REACT[r.part].lean * k * heavy;
  if (n && base) b.m = reactModel(v, base, r.part, n).lo;
  b.lean = [b.lean[0] + r.dx * lean, b.lean[1] + r.dy * lean];
  return b;
}
// the standing pose a flinch can be laid over (null: moving, or doing something with its own shape)
const reactBase = (o, v, m) => ["idle", "aim", "crouch", "crouchAim", "half", "halfAim"].find(n => !o.mv && v[n] === m) || null;

on("kill", ({ who, how }) => {
  who.killHow = how;
});
on("tick", ({ dt }) => {
  for (const list of [ENEMIES, PEOPLE]) for (const o of list) if (o.react && (o.react.t += dt) >= REACT_T.dur) o.react = null;
  for (const e of ENEMIES) if (!e.dead) warmFalls(e.vox || EV);
});

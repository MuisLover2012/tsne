// ---- two people lift and carry a man (scene cue `carry ... with`) ----
// LEAD (in front) stands between his legs with their back to him, a hand hooked under each knee; MATE (the strong one,
// behind) squats at his head, arms under his armpits and hands on his chest, his back against their belly. So he hangs in
// a sagging sitting curve: hips lowest, head on the rear one's shoulder, feet dangling. He is awake and fights weakly.
//   LEAD carry B with MATE [over D] [resist R]   they step to him, squat, grip, dip and stand up with him (D 1.8 s)
//   LEAD carry B down [over D]                   they squat and lay him down on his back as he began (D 1.6 s)
// R: 0 limp .. 1 struggling (0.5). While LEAD walks, MATE follows along the same path, the feet out of step.
// Loaded after 18t; 18r hands the cue here. All numbers are body plan voxels unless said (1 cell = 71 of them).
const CARRY2 = {
  lift: 2,
  lower: 1.6,
  resist: 0.5,
  // where things are along the line from the lead's feet toward the rear one (0: under the lead), and how high
  knee: [5, 25.93], // the lead's hands hook under here
  shoulder: [20.06, 34.75], // and his shoulders lie here, against the rear one
  mate: 30, // where the rear one's feet are while they carry
  lie: { knee: -1.8, shoulder: 22.2, mate: 45, side: 19 }, // lying: his knees, his shoulders, where the rear one squats; side: the lead steps in from here
  // the two carriers' squat (hips down), stance (feet apart) and bow, and how high the lead's knees are lifted to be gripped
  lead: { squat: 10, wide: 12, bow: 0.55, carry: 0.1 },
  rear: { squat: 8, wide: 8, bow: 0.43, carry: -0.09 },
  coat: { splay: 0, gap: 0.8 }, // and more room for a coat or cloak hanging from him
  grip: 9,
  hook: 0.72,
  deepest: 17,
  apart: [
    [-11, 2, 34],
    [-12, 8, 29],
    [11, 2, 34],
    [12, 8, 29],
  ],
  gap: 30.96, // lead to rear while carrying
  heavy: { gap: 14.6, splay: 12 }, // how much more for each 1.0 the rear one (gap) or the front one (knees held out) is wider than a middle build
  every: [1.5, 1], // a struggle every 1.5 to 2.5 s
  fight: 0.8, // and how long each lasts
};
const CARRY2_U = PSY * VS, // a plan voxel along the ground, and up, in cells
  CARRY2_Z = PS * VS;
// the limp man while carried: his trunk curls, the head rolls onto the rear one's shoulder; legs: knee and ankle for his
// right (-x) and left leg; arms: the near one pushed out and trailing, the other across the belly
const LIMP = {
  spine: [0.19, 0, 0],
  head: [0.9, 0.1, -1.04],
  arms: [
    [-12.5, -1, 34],
    [-13.5, -4, 26],
    [12.5, 1, 34],
    [13, 7, 28],
  ],
  paw: [
    [13, 6, 35],
    [8, 12, 35],
  ], // his right arm when he claws at the arm on his chest
  thigh: -0.62, // his thighs and shins in his own frame (radians from straight ahead), as he is tipped back about 45 degrees
  shin: -2.79,
  splay: 5.26, // how far out his knees are held (the lead stands between them)
  shrug: 0,
  swing: 0.22, // how far his legs swing behind their steps
  up: [0, 0.73, 0.68], // the direction of his own that looks at the ceiling
};
// a lead and rear who stand at L and M (cells) facing their way: the point `along` plan voxels from the lead toward the
// rear one, `z` plan voxels up
const carry2At = (L, n, along, z, up = 0) => [L.x + n[0] * along * CARRY2_U, L.y + n[1] * along * CARRY2_U, z * CARRY2_Z + up];
// LEAD and MATE take BODY between them from t0 over d seconds (18r parses the line)
function actCarry(sc, lead, mate, body, t0, d, resist = CARRY2.resist) {
  const B = castBody(sc, body.id, actorAt(sc, body.id, t0), t0),
    an = planPoint(B, [0, 0, 13]),
    top = planPoint(B, [0, 0, 40]),
    l = Math.hypot(top[0] - an[0], top[1] - an[1]) || 1,
    n = [(top[0] - an[0]) / l, (top[1] - an[1]) / l], // from his knees toward his head
    fa = Math.atan2(-n[1], -n[0]), // both look the way his feet point
    at = k => ({
      x: an[0] - n[0] * CARRY2.lie.knee * CARRY2_U + n[0] * k * CARRY2_U,
      y: an[1] - n[1] * CARRY2.lie.knee * CARRY2_U + n[1] * k * CARRY2_U,
    }),
    L = at(0),
    side = sc.order.includes(lead.id) ? carry2Side(actorAt(sc, lead.id, t0), L, n) : 1,
    S = { x: L.x - n[1] * side * CARRY2.lie.side * CARRY2_U, y: L.y + n[0] * side * CARRY2.lie.side * CARRY2_U },
    M0 = at(CARRY2.lie.mate),
    BW = c => [0.88, 1, 1.12][sc.actors[c.id].look.build ?? 1] - 1,
    H = {
      id: body.id,
      lead: lead.id,
      mate: mate.id,
      L,
      S,
      M0,
      n,
      fa,
      side,
      t0,
      d,
      dir: 1,
      resist,
      lw: BW(lead),
      mw: BW(mate),
      coat: !!sc.actors[body.id].look.coat,
    };
  carry2Step(sc, lead, S, t0, d * 0.22, fa);
  carry2Step(sc, mate, M0, t0, d * 0.22, fa);
  for (const [a, role] of [
    [lead, "lead"],
    [mate, "mate"],
  ]) {
    a.cues.push({ t0: t0 + d * 0.22, t1: t0 + d, stage: "haul", role, H, ln: 0 });
    for (const h of ["L", "R"])
      actHand(a, h, t0 + d * (role === "lead" ? CARRY2.hook : 0.45), d * 0.12, {
        who: body.id,
        part: (role === "lead" ? "hook" : "chest") + h,
      });
  }
  H.follow = {
    t0: t0 + d,
    t1: t0 + d,
    stage: "follow",
    lead: lead.id,
    start: carry2XY(H, carry2Gap(H)),
    gap: carry2Gap(H) * CARRY2_U,
    ln: 0,
  };
  mate.cues.push(H.follow);
  actPush(body, { k: "limp", t0: t0 + d * 0.3, d: d * 0.3, H });
  for (const a of [lead, mate, body]) a.cues.sort((p, q) => p.t0 - q.t0);
}
// which side of him the lead comes in from: the side they stand on
const carry2Side = (s, L, n) => (-(s.x - L.x) * n[1] + (s.y - L.y) * n[0] < 0 ? -1 : 1);
// a carrier walks to their spot (or just turns) before they squat
function carry2Step(sc, a, to, t0, d, fa) {
  const s = actorAt(sc, a.id, t0),
    len = Math.hypot(to.x - s.x, to.y - s.y);
  if (len > 0.02)
    a.cues.push({
      t0,
      t1: t0 + d,
      v: "walk",
      pts: [
        { x: s.x, y: s.y },
        { x: to.x, y: to.y },
      ],
      len,
      mode: "walk",
      endFa: fa,
      ln: 0,
    });
  else a.cues.push({ t0, t1: t0 + d, v: "face", d: { deg: (fa * 180) / PI }, from: s.fa, ln: 0 });
}
// while he is carried the one in front keeps their back to him, also round a corner: they face away from the rear one
function carry2Face(sc, s, t) {
  const h = s.haul;
  if (!h || h.role !== "lead" || h.H.dir < 0 || t <= h.H.follow.t0 || sc.hauling) return;
  sc.hauling = true; // (the rear one's track is made of the front one's places)
  s.fa = trailPoint(sc, h.H.follow, t).fa;
  sc.hauling = false;
}
// their arms while they squat for him or lay him down, the hands not on him: held out wide of his legs and chest
function carry2Arms(s, rows) {
  const h = s.haul;
  if (!h || h.u >= 1 || h.down) return rows;
  return mixArms(rows || ARM_POSES.down, CARRY2.apart, carry2E(h.u, 0.2, 0.4));
}
// they lay him down where they stand: on his back, the way he was carried
function actSetDown(sc, lead, body, t0, d) {
  let was = null;
  for (const c of body.cues) if (c.act && c.act.k === "limp" && c.t0 <= t0) was = c.act.H;
  if (!was) return;
  const L = actorAt(sc, lead.id, t0),
    mate = sc.actors[was.mate],
    M = actorAt(sc, was.mate, t0),
    l = Math.hypot(M.x - L.x, M.y - L.y) || 1,
    n = [(M.x - L.x) / l, (M.y - L.y) / l],
    at = { x: L.x, y: L.y },
    S = { x: at.x - n[1] * was.side * CARRY2.lie.side * CARRY2_U, y: at.y + n[0] * was.side * CARRY2.lie.side * CARRY2_U }, // where the lead steps out to
    H = { ...was, L: at, S, n, fa: Math.atan2(-n[1], -n[0]), t0, d, dir: -1 };
  for (const [a, role] of [
    [lead, "lead"],
    [mate, "mate"],
  ]) {
    a.cues.push({ t0, t1: t0 + d, stage: "haul", role, H, ln: 0 });
    for (const h of ["L", "R"]) actHand(a, h, t0 + d * 0.72, d * 0.15, null);
  }
  actPush(body, { k: "limp", t0, d, H });
  for (const a of [lead, mate, body]) a.cues.sort((p, q) => p.t0 - q.t0);
}
// how far through the lift someone is at t: 0 lying .. 1 carried (a put-down runs it backwards)
const carry2U = (H, t) => {
  const u = clamp((t - H.t0) / H.d, 0, 1);
  return H.dir > 0 ? u : 1 - u * 0.78;
};
const carry2E = (u, a, b) => smooth01((u - a) / (b - a));
// where each carrier is and how they hold themselves at the lift's moment u: { x, y, legs, squat, bow, roll }
function carry2Carrier(H, role, u) {
  const R = CARRY2[role === "lead" ? "lead" : "rear"],
    down = carry2E(u, 0.27, 0.48),
    up = carry2E(u, 0.63, 0.96),
    dip = Math.sin(PI * clamp((u - 0.6) / 0.09, 0, 1)),
    squat = R.squat * down * (1 - up) + 1.6 * dip,
    bow = R.bow * down * (1 - carry2E(u, 0.62, 0.85)) + R.carry * up; // the trunk comes up a beat before the knees
  let pos = H.L,
    wide = 2.3 + (R.wide - 2.3) * down * (1 - carry2E(u, 0.68, 0.98)),
    feet = [-wide, wide], // across from under them
    lift = [0, 0];
  if (role === "lead") {
    // step in between his legs from the side: the near foot goes over them first, then the other follows
    const from = -CARRY2.lie.side * H.side,
      stand = 3,
      at = [-1, 1].map(sd => {
        const w = sd === H.side ? [0.22, 0.34] : [0.32, 0.43],
          k = carry2E(u, w[0], w[1]);
        return {
          k,
          x: (from + sd * stand) * (1 - k) + sd * wide * k,
          up: Math.sin(PI * clamp((u - w[0]) / (w[1] - w[0]), 0, 1)),
        };
      }),
      mid = u < 0.43 ? (at[0].x + at[1].x) / 2 : 0;
    pos = carry2XY(H, 0);
    pos = { x: pos.x + H.n[1] * mid * CARRY2_U, y: pos.y - H.n[0] * mid * CARRY2_U }; // (their right is [n1, -n0])
    feet = u < 0.43 ? at.map(f => f.x - mid) : feet;
    lift = at.map(f => f.up * 12);
  } else {
    const k = carry2E(u, 0.68, 0.94),
      m0 = H.dir > 0 ? H.M0 : carry2XY(H, CARRY2.lie.mate),
      m1 = carry2XY(H, carry2Gap(H));
    pos = { x: m0.x + (m1.x - m0.x) * k, y: m0.y + (m1.y - m0.y) * k };
    lift = [Math.sin(PI * clamp((u - 0.68) / 0.13, 0, 1)) * 3, Math.sin(PI * clamp((u - 0.81) / 0.13, 0, 1)) * 3];
  }
  const q = v => Math.round(v * 2) / 2,
    legs =
      u < 0.999 && u > 0.22
        ? [-1, 1].map((sd, i) => [
            [q(feet[i] + sd * down * 1.5), q(1 + down * 6 * (1 - up)), 13 + lift[i] / 2],
            [q(feet[i]), 0, q(2.6 + lift[i])],
          ])
        : null;
  return { ...pos, legs, squat: q(squat), bow, up };
}
const carry2Gap = H => CARRY2.gap + CARRY2.heavy.gap * H.mw + (H.coat ? CARRY2.coat.gap : 0);
const carry2XY = (H, along) => ({ x: H.L.x + H.n[0] * along * CARRY2_U, y: H.L.y + H.n[1] * along * CARRY2_U });
// a haul cue passed (actorAt, 18m): where they are and what their body does this moment
function carry2Haul(sc, s, c, t) {
  const H = c.H,
    u = carry2U(H, t),
    over = t >= c.t1;
  const C = carry2Carrier(H, c.role, over && H.dir > 0 ? 1 : u);
  s.x = C.x;
  s.y = C.y;
  s.fa = H.fa;
  s.mv = false;
  s.settle = undefined;
  s.tread = undefined;
  s.haul = { H, role: c.role, u, down: H.dir < 0 && over };
  if (H.dir < 0) {
    s.follow = null;
    s.hold = null;
  }
}
// the struggle at t: { e: 0..1 (how hard just now), kind: 0 twist, 1 kick, 2 paw, side }, after he's up and before he's down
function carry2Fight(H, t) {
  const t1 = H.t0 + H.d,
    none = { e: 0, hitch: 0, kind: 0, side: 1 };
  if (H.dir < 0 || t < t1 + 0.2 || H.resist <= 0) return none;
  const seed = actSeed(H.id);
  let at = t1 + 0.3 + luck(seed, 1) * 0.6;
  for (let i = 0; at <= t; i++) {
    const next = at + CARRY2.every[0] + luck(seed, i + 2) * CARRY2.every[1];
    if (t < next) {
      const x = (t - at) / CARRY2.fight;
      return {
        e: x < 1 ? Math.sin(PI * x) * H.resist : 0,
        hitch: x > 1 && x < 1.6 ? Math.sin(PI * ((x - 1) / 0.6)) * H.resist : 0, // the rear one heaves him up again after
        kind: (i + Math.floor(seed)) % 3,
        side: i % 2 ? -1 : 1,
      };
    }
    at = next;
  }
  return none;
}
// what carrying him does to a carrier's body this moment (actPose, 18t): a squat and bow, the feet planted wide while
// they lift, a lean against the weight while they walk, the rear one's head aside and a hitch when he fights
function carry2Rig(s, rig, head, t) {
  const h = s.haul;
  if (!h) return;
  if (h.down) return;
  const C = carry2Carrier(h.H, h.role, h.u),
    F = carry2Fight(h.H, t);
  rig.firm = h.u < 1 ? CARRY2.deepest : 0; // (lifting: the reach solver sinks them no further than this)
  rig.squat = Math.max(rig.squat || 0, C.squat + 1.4 * F.e + (h.role === "mate" ? -1 * F.hitch : 0));
  rig.spine[0] += C.bow + (h.role === "mate" ? -0.08 * F.hitch : 0.05 * F.e);
  if (C.legs && !s.mv) rig.legs = C.legs;
  if (h.role === "mate") {
    head[0] += -0.55 * C.up;
    head[2] += -0.3 * C.up;
    head[1] += 0.1 * C.up;
  }
}
// the limp man at time t: built in his hanging shape and placed whole by where his two carriers have their hands
function limpPose(sc, a, s, t) {
  const H = s.limp.H,
    u = carry2U(H, t),
    after = H.dir < 0 && t >= H.t0 + H.d,
    curl = carry2E(u, 0.55, 0.9), // the trunk and legs take their shape
    F = carry2Fight(H, t),
    L = actorAt(sc, H.lead, t),
    M = actorAt(sc, H.mate, t),
    was = H.dir > 0 && curl < 1 ? actorAt(sc, a.id, H.t0 - 0.001) : null, // others had him in a pose (18tb): he comes up out of that one
    N = was && was.body ? bodyNow(sc, a, was.body, H.t0) : null,
    r = (v, w = [0, 0, 0]) => v.map((x, i) => w[i] + (x - w[i]) * curl),
    e = F.e,
    // his walking carriers: the weight swings behind their steps
    swing = L.mv ? Math.sin(PI * L.ph - 1.2) * LIMP.swing : 0,
    bob = L.mv ? -0.7 * Math.abs(Math.sin(PI * L.ph)) : 0,
    bobM = M.mv ? -0.7 * Math.abs(Math.sin(PI * M.ph)) : 0,
    splay = LIMP.splay + CARRY2.heavy.splay * Math.max(0, H.lw) + (H.coat ? CARRY2.coat.splay : 0),
    legs = [-1, 1].map((sd, i) => {
      const kick = F.kind === 1 && F.side === sd ? e : 0,
        th = LIMP.thigh + 0.25 * kick + (i ? 0.04 : -0.04),
        sh = LIMP.shin + 1.0 * kick + swing * (i ? 1 : 0.7),
        hip = [sd * 2.3, 0, 24],
        span = Math.sqrt(Math.max(1, LEG_LEN[0] ** 2 - (splay - 2.3) ** 2)),
        knee = [sd * splay, Math.cos(th) * span, hip[2] + Math.sin(th) * span],
        ank = [sd * (splay + 0.5), knee[1] + Math.cos(sh) * LEG_LEN[1], knee[2] + Math.sin(sh) * LEG_LEN[1]],
        flat = [
          [sd * 2.3, 0, 13],
          [sd * 2.3, 0, 2.6],
        ], // (a knee drawn up goes down as the lead steps over him)
        lie = N ? flat.map((p, j) => mix3(N.legs[i][j], p, carry2E(u, 0.02, 0.26))) : flat;
      return [mix3(lie[0], knee, curl), mix3(lie[1], ank, curl)];
    }),
    q = v => v.map(x => Math.round(x * 2) / 2),
    arms = mixArms(N ? N.arms : ARM_POSES.down, LIMP.arms, curl).map(v => [...v]);
  if (e && F.kind === 2) {
    arms[2] = mix3(arms[2], LIMP.paw[0], e);
    arms[3] = mix3(arms[3], LIMP.paw[1], e);
  }
  const twist = F.kind === 0 ? e * F.side : 0,
    spine = r(LIMP.spine, N ? N.spine : undefined);
  spine[2] += 0.3 * twist;
  spine[1] += 0.1 * twist;
  const head = r(LIMP.head, N ? N.head : undefined);
  head[0] += 0.15 * twist;
  head[1] += 0.3 * (F.kind === 2 ? e : 0);
  const rig = {
      spine,
      hip: [0, 0],
      shrug: r([LIMP.shrug, LIMP.shrug]), // (held under the arms, his shoulders ride up)
      squat: 0,
      hands: [null, null],
      face: { eyes: e > 0.3 ? "open" : "shut", mouth: e > 0.5 ? "open" : undefined },
      legs: curl > 0.02 || N ? legs.map(l => l.map(q)) : null,
      far: true,
    },
    B = actBuild(a, "idle", arms, head, rig, true),
    Lm = B.m.limbs,
    mid = (A, j) => planGrid(mix3(A[0][j], A[1][j], 0.5)),
    pA = mid(Lm.legs, 1),
    pB = mid(Lm.arms, 0),
    // where his knees and shoulders are: lying, then raised to be gripped, then up (the shoulders a beat before the knees)
    n = H.n,
    lie = CARRY2.lie,
    grip = carry2E(u, 0.44, 0.56),
    upS = carry2E(u, 0.63, 0.9),
    upK = carry2E(u, 0.68, 0.96),
    walking = !after && u >= 1,
    lp = walking ? L : H.L,
    mp = walking ? M : null,
    dir = walking ? unit3([M.x - L.x, M.y - L.y, 0]) : [n[0], n[1], 0],
    ground = L.up || 0,
    kneeZ = 3 + (CARRY2.grip - 3) * grip + (CARRY2.knee[1] - CARRY2.grip) * upK + bob,
    shZ = 3.5 + (CARRY2.grip - 3.5) * grip + (CARRY2.shoulder[1] - CARRY2.grip) * upS + bobM + 1.6 * F.hitch - 0.8 * e,
    wA = carry2At(lp, dir, lie.knee + (CARRY2.knee[0] - lie.knee) * upK, kneeZ, ground),
    wB = mp
      ? carry2At(mp, dir, -(carry2Gap(H) - CARRY2.shoulder[0]), shZ, mp.up || 0)
      : carry2At(lp, dir, lie.shoulder + (CARRY2.shoulder[0] - lie.shoulder) * upS, shZ, ground);
  return { ...B, place: fitFrame(B.m, pA, pB, wA, wB, mix3([0, 1, 0], LIMP.up, curl), [0, 0, 1]) };
}

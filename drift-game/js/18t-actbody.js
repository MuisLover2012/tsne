// ===== acting: the body this frame, a limp body carried between two, and checks =====
// ---- the body this frame ----
// can this person be acted now (else 18m's own frames draw them: running, sneaking, knocked down, a body on a shoulder)
const actable = (a, s) =>
  !(a.prop || a.item || a.ship) &&
  !(s.down && !s.limp) &&
  !(s.mv && s.mode !== "walk") &&
  s.lift === undefined &&
  !(s.stoop > 0) &&
  !(s.fall && !s.limp);
// the model for a person this frame (castBody and castHands, 18m): their body at the nearest worked-out moment
function actModel(sc, id, t) {
  const rate = sc.rate ? Math.min(sc.rate, sc.vip ? ACT.rate : ACT.lifeRate) : ACT.rate, // the level's life is worked out less often (18v LIFE_LOD); a scene you are made to watch (vip, 18v-focus) as often as a cutscene
    tq = rate ? Math.round(t * rate) / rate : t,
    M = sc.act && sc.act.t === tq ? sc.act : (sc.act = { t: tq, by: {}, busy: {} });
  if (M.by[id] !== undefined && !(ACT.turnTo && ACT.turnTo.sc === sc)) return M.by[id]; // one turning to you: every frame
  const a = sc.actors[id],
    s = actorAt(sc, id, tq);
  if (!actable(a, s) || (sc.rate && Math.hypot(s.x - P.x, s.y - P.y) > ACT.near)) return (M.by[id] = null); // far life: plain frames
  ACT_BUILD.life = !!sc.rate && !sc.vip; // the watched scene is built outside the life's budget
  if (sc.handy === undefined) sc.handy = sc.order.some(k => sc.actors[k].cues.some(c => ACT_HANDS.includes(c.v)));
  ACT_BUILD.calm = !sc.handy && !s.hold; // nobody's hands on anything: a first body may wait a few frames (actBuild)
  if (M.busy[id]) return actPose(sc, a, s, tq, true); // two people touching each other: this one first without its touches
  M.busy[id] = true;
  const r = s.limp ? limpPose(sc, a, s, tq) : actPose(sc, a, s, tq, false);
  M.busy[id] = false;
  return (M.by[id] = r);
}
// someone's body at time t as numbers, built: { m, oz, act: the numbers }. bare: without their touches
function actPose(sc, a, s, t, bare) {
  const id = a.id,
    seed = actSeed(id),
    M = moodAt(s, t),
    legs = actLegs(s),
    stand = legs === "idle" && !s.mv,
    seat = legs === "sit" || legs === "perch",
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
  // breathing: the shoulders rise and the chest opens a little with each breath in
  const br = 0.5 - 0.5 * Math.cos(2 * PI * (t * M.breath[0] + seed));
  o.shrug[0] += M.breath[1] * br;
  o.shrug[1] += M.breath[1] * br;
  o.lean -= 0.02 * M.breath[1] * br;
  // never quite still: the weight goes from leg to leg, the shoulders tip the other way, the head rights itself
  if (stand) {
    const wgt = weightAt(t, seed) * M.sway;
    o.hip[0] = 1.5 * wgt;
    o.side += 0.035 * wgt * 1.5;
    o.roll -= 0.03 * wgt;
  }
  o.lean += 0.012 * M.sway * Math.sin(t * 0.83 + seed) * (seat ? 0.5 : 1);
  if (s.mv) o.lean += 0.05; // into the walk
  if (M.shake) {
    o.shrug[0] += M.shake * Math.sin(t * 53 + seed);
    o.shrug[1] += M.shake * Math.sin(t * 47 + seed * 2);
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
  const q = s.talk ? sc.says.find(r => r.who === id && t >= r.t0 && t < r.t1) : null;
  if (q) {
    if (lipOpen(sc, a, q, t)) {
      o.face.mouth = o.face.mouth || (/!\s*$/.test(q.text) ? "wide" : "open");
      pitch += 0.035;
    }
    if (/\?\s*$/.test(q.text) && s.left < (q.t1 - q.t0) * 0.4) o.face.brow = o.face.brow || "up";
    pitch += 0.04 * Math.sin(s.talk * 2.9 + seed);
    yaw += 0.04 * Math.sin(s.talk * 1.7 + seed);
  }
  yaw += 0.03 * Math.sin(t * 0.43 + seed);
  // the chest takes a share of a long look
  const turn = ACT.turnTo && ACT.turnTo.sc === sc && ACT.turnTo.id === id, // turning to you as you talk: more of the chest
    twist = turn ? clamp(yaw * 0.4, -0.6, 0.6) : clamp(yaw * (seat ? 0.15 : 0.25), -0.35, 0.35);
  o.twist += twist;
  const head = [clamp(yaw - twist, -ACT.yaw, ACT.yaw), clamp(pitch, -0.6, 0.8), o.roll];
  // the face: the mood's, a blink every few seconds (and at the start of a look), the eyes ahead of the head
  const blinkP = 3.1 + (seed % 1.7),
    bt = (t + seed * 3) % blinkP;
  if (bt < 0.11 * (M.blink || 1)) o.face.eyes = o.face.eyes || "shut";
  if (M.brow && !o.face.brow) o.face.brow = M.brow;
  if (M.mouth && !o.face.mouth) o.face.mouth = M.mouth;
  if (eyes) o.face.gaze = eyes;
  else if (M.dart && (t * 0.9 + seed) % 2.3 < 0.5) o.face.gaze = Math.floor(t * 0.9 + seed) % 2 ? 1 : -1; // darting eyes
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
  return actBuild(a, legs, rows, s.raw && s.raw.head ? s.raw.head : head, rig, !!rig.touch);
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
      far: rig.spine[0] > 0.15 || rig.squat > 3 || !!(A && A.some(p => p[1] > 11.5)),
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
    over = wait && (ACT_BUILD.n >= ACT.budget || (a.actLast && Math.abs(TIME - ACT_BUILD.last) < ACT.buildGap));
  if (m) {
    C.delete(key); // seen again: back to the newest end
    C.set(key, m);
    if (ACT_BUILD.life && m.built === false) {
      if (over) return a.actLast || null; // its faces are still to make, and this frame has no room
      ACT_BUILD.n++;
      ACT_BUILD.last = TIME;
    }
  } else if (over)
    return a.actLast || null; // over this frame's budget
  else {
    if (ACT_BUILD.life) (ACT_BUILD.n++, (ACT_BUILD.last = TIME));
    m = voxPerson(a.look, legs, A, H, R);
    if (LAZY[LAZY.length - 1] === m) LAZY.pop(); // its faces are made when it's first drawn (above), not in spare time (03 warmModels)
    C.set(key, m);
    if (C.size > ACT.keep) for (const k of [...C.keys()].slice(0, 80)) C.delete(k);
    if (ACT_BUILD.life && a.actLast) return a.actLast; // shown (and its faces made) in a later frame
  }
  return (a.actLast = { m, oz: 0, act: { legs, rows: A, head: H, rig: R } });
}

// ---- a limp body carried between two ----
// how a carried body hangs: the hips sag between the hands at the ankles and under the arms, the knees ride up, the
// head lolls back and the arms trail. legs: [knee, ankle] each, [across, forward, height] from between the feet
const LIMP = {
  spine: [0.34, 0, 0],
  head: [0.25, -0.5, 0.12],
  legs: [
    [
      [-4.6, 4.2, 14],
      [-6.6, 6.2, 4.4],
    ],
    [
      [4.6, 4.2, 14],
      [6.6, 6.2, 4.4],
    ],
  ],
  arms: [
    [-8, -4.5, 37],
    [-9.2, -10.5, 32.5],
    [7.6, -2, 36.5],
    [5.5, 3.5, 30.5],
  ], // the left trails, the right lies across the belly
  feet: [0, 0.5, 24.5], // where the one at the feet holds the ankles: at the hips, one each side (their body plan)
  arms0: [0, 8.2, 31], // where the one at the head holds them up under the arms: in front of the chest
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
  step(lead, an[0] + u[0] * 0.1, an[1] + u[1] * 0.1);
  const start = step(mate, top[0] - u[0] * 0.02, top[1] - u[1] * 0.02);
  mate.cues.push({
    t0: t1,
    t1,
    stage: "follow",
    lead: lead.id,
    start,
    gap: l * (50 / 54) + 0.09,
    gap1: ACT.gap,
    g0: t0 + d * 0.6,
    d: d * 0.4,
  });
  for (const h of ["L", "R"]) {
    actHand(lead, h, t1, d * 0.3, { who: body.id, part: "ankle" + h });
    actHand(mate, h, t1, d * 0.3, { who: body.id, part: "armpit" + h });
  }
  actPush(body, { k: "limp", t0: t0 + d * 0.6, d: d * 0.4, lead: lead.id, mate: mate.id });
  for (const a of [lead, mate, body]) a.cues.sort((p, q) => p.t0 - q.t0);
}
// a carried body at time t: built limp, and placed whole so its ankles are at the lead's hips and its shoulders in
// front of the mate's chest, face up. Through the lift it comes up from where it lay
function limpPose(sc, a, s, t) {
  const q = s.limp,
    k = smooth01((t - q.t0) / (q.d || 0.01)),
    r = v => v.map(x => x * k),
    rig = {
      spine: r(LIMP.spine),
      hip: [0, 0],
      shrug: [0, 0],
      squat: 0,
      hands: [null, null],
      face: { eyes: "shut" },
      legs: k > 0.02 ? LIMP.legs.map(l => l.map((p, j) => mix3(j ? [p[0] * 0.55, 0, 2.6] : [p[0] * 0.75, 0.5, 13], p, k))) : null,
      far: true,
    },
    B = actBuild(a, "idle", mixArms(ARM_POSES.down, LIMP.arms, k), r(LIMP.head), rig, true),
    L = B.m.limbs,
    mid = (A, j) => planGrid(mix3(A[0][j], A[1][j], 0.5)),
    at = (id, p) => {
      const H = actorAt(sc, id, t);
      return bodyPoint(actFrame(sc.actors[id], H), posePre(actLegs(H), null).U, p);
    },
    to = fitFrame(B.m, mid(L.legs, 2), mid(L.arms, 0), at(q.lead, LIMP.feet), at(q.mate, LIMP.arms0), [0, 1, 0], [0, 0, 1]);
  if (k >= 1) return { ...B, place: to };
  // the lift: from lying where they fell
  const was = actorAt(sc, a.id, q.t0 - 0.001),
    from = was.fall ? fallBody(a, was, t) : { x: was.x, y: was.y, fa: was.fa, oz: 0, lean: [0, 0] },
    lf = Math.hypot(...from.lean),
    lt = Math.hypot(...to.lean),
    af = Math.atan2(from.lean[1], from.lean[0]),
    la = af + angDiff(af, Math.atan2(to.lean[1], to.lean[0])) * k,
    lm = lf + (lt - lf) * k;
  return {
    ...B,
    place: {
      m: B.m,
      x: from.x + (to.x - from.x) * k,
      y: from.y + (to.y - from.y) * k,
      fa: from.fa + angDiff(from.fa, to.fa) * k,
      oz: from.oz + (to.oz - from.oz) * k,
      lean: [Math.cos(la) * lm, Math.sin(la) * lm],
    },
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
// a scene's touches checked through its whole length: for each hand on each thing the worst gap and depth, and for
// each carried thing how far it slips in the hand that holds it (it should not move there at all)
function actCheck(name, step = 0.1) {
  const sc = compileScene(name),
    worst = {};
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

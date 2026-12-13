// ===== acting in cutscenes: people who move like people =====
// Every frame each person's body is worked out from the scene's clock: the arms ease from pose to pose (the hand a
// beat behind the elbow), the head turns on the neck to look at someone (look), nods and tilts, hands go to a real
// place and stay on it (grip: a package, a bar top, someone's shoulder), a walk plants each foot and swings the other
// through (voxPerson's "wk:" legs), and a standing body breathes and shifts its weight. Models are built as needed
// (about half a millisecond each) and the last few hundred per person are kept.
// Cues (18m hands them here): ID look at PLACE|SOMEONE [over D] / ID look ahead; ID grip L|R|both TARGET [over D]
// (TARGET: X Y Z, a thing in the cast, or SOMEONE.PART); ID release L|R|both [over D].

const ACT = {
  pose: 0.55, // seconds to ease into a pose (pose ... over D to change it)
  look: 0.55, // seconds to turn the head
  grip: 0.45, // seconds for a hand to reach what it grips
  yaw: 1.25, // how far a head turns to either side, radians
  cycle: 0.309, // cells walked in one full walk cycle at full reach (two strides: the feet never slide)
  ramp: 0.24, // cells over which a walk's first and last steps grow and shrink
  keep: 260, // models kept per person
  sway: [0.007, 0.005], // a standing body's slow sway: forward and back, side to side (radians)
  breath: 0.0016, // and how far it rises and falls with each breath (cells)
};
const ACT_VERBS = ["look", "grip", "release"];
// places on someone's body a hand can go, in the body plan ([across, forward, height] from between the feet)
const ACT_PARTS = {
  shoulderL: [-6, 0.5, 40.5],
  shoulderR: [6, 0.5, 40.5],
  armL: [-7.4, 0, 35],
  armR: [7.4, 0, 35],
  chest: [0, 3.4, 35],
  back: [0, -3.4, 35],
  head: [0, 1, 47],
  hipL: [-3.6, 0, 25],
  hipR: [3.6, 0, 25],
  kneeL: [-2.6, 1, 13.5],
  kneeR: [2.6, 1, 13.5],
  ankleL: [-2.6, 0, 4],
  ankleR: [2.6, 0, 4],
};
let ACT_DEPTH = 0; // how deep one person's grip on another is being worked out (no deeper than one)

// ---- reading the cues ----
// look, grip and release for a person (from actorCue, 18m)
function actCue(sc, a, c, cue) {
  const w = c.words,
    v = w[1],
    bad = c.bad;
  if (a.prop || a.item || a.ship) bad(`${a.id} is a thing: only people ${v}`);
  if (v === "look") {
    // look at PLACE|SOMEONE [over D], or look ahead: the head turns (as far as a neck does) and keeps following
    const ahead = w[2] === "ahead",
      r = ahead ? { i: 3 } : posWords(w, w[2] === "at" ? 3 : 2);
    if (!r) bad(`${a.id} look at SOMEONE or a place, or look ahead`);
    cue.act = { k: "look", to: ahead ? null : r.p, over: optsOf(w.slice(r.i), bad).over ?? ACT.look, t0: c.t0 };
    return;
  }
  const sides = w[2] === "both" ? ["L", "R"] : ["L", "R"].includes(w[2]) ? [w[2]] : bad(`${a.id} ${v} L, R or both`);
  if (v === "release") {
    cue.act = { k: "grip", sides, tgt: null, over: optsOf(w.slice(3), bad).over ?? ACT.grip, t0: c.t0 };
    return;
  }
  // grip L|R|both TARGET [over D]: X Y Z, a thing in the cast, or SOMEONE.PART (shoulderL, ankleR, handL...)
  let tgt, i;
  if (typeof w[3] === "string" && w[3].includes(".") && isNaN(+w[3])) {
    const [who, part] = w[3].split(".");
    if (!sc.actors[who] || !(ACT_PARTS[part] || part === "handL" || part === "handR"))
      bad(`${a.id} grip SOMEONE.PART (parts: ${Object.keys(ACT_PARTS).join(" ")} handL handR)`);
    tgt = { who, part };
    i = 4;
  } else if (sc.actors[w[3]] && (sc.actors[w[3]].prop || sc.actors[w[3]].item)) {
    tgt = { thing: w[3] };
    i = 4;
  } else {
    const r = posWords(w, 3);
    if (!r) bad(`${a.id} grip L|R|both X Y Z, a thing in the cast, or SOMEONE.PART`);
    tgt = { p: r.p };
    i = r.i;
  }
  cue.act = { k: "grip", sides, tgt, over: optsOf(w.slice(i), bad).over ?? ACT.grip, t0: c.t0 };
}
// one acting cue passed (actorAt, 18m): what the head follows now and before, what each hand holds now and before
function actState(s, c) {
  const q = c.act;
  if (q.k === "look") {
    s.lookWas = s.lookNow;
    s.lookNow = q;
  } else {
    s.grip = { ...s.grip };
    for (const h of q.sides) s.grip[h] = { now: q, was: s.grip[h] && s.grip[h].now };
  }
}

// ---- the body this frame ----
const smooth = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
// between two sets of arms: each elbow goes first and its hand follows a beat behind, so an arm doesn't move as a stick
function mixArms(A, B, k) {
  const ke = smooth(Math.min(1, k * 1.15)),
    kh = smooth(Math.max(0, k * 1.15 - 0.15));
  return A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * (i % 2 ? kh : ke)));
}
// the arms a pose's name stands for (null: they swing or aim with the legs' pose)
const poseArms = p => {
  const a = poseParts(p)[1];
  return a ? ARM_POSES[armName(a)] : p === "idle" ? ARM_POSES.down : null;
};
// someone's arms before any grip: easing from the pose before, round a loop, talking with the hands, or held in a walk
function actArms(s) {
  if (s.mv) return s.hold ? ARM_POSES[s.hold] : null;
  if (s.loop) {
    const L = s.loop,
      n = L.poses.length,
      i = Math.floor(s.lt / L.every),
      A = poseArms(i ? L.poses[(i - 1) % n] : L.from),
      B = poseArms(L.poses[i % n]);
    return A && B ? mixArms(A, B, (s.lt - i * L.every) / Math.min(L.every, 0.9)) : B;
  }
  let to = poseArms(s.pose);
  if (!to) return null;
  if (s.talk && s.pose === "idle") {
    // a new movement of the hands about every 1.1 s, easing over half a second; back to rest as the line ends
    const B = 1.1,
      i = Math.floor(s.talk / B),
      g = j => ARM_POSES[j <= 0 || j % 4 === 3 ? "down" : TALK_MOVES[(s.seed + j * 3) % 4]],
      now = mixArms(g(i - 1), g(i), (s.talk - i * B) / 0.5);
    return s.left < 0.45 ? mixArms(now, ARM_POSES.down, 1 - s.left / 0.45) : now;
  }
  const from = s.from && poseArms(s.from),
    d = s.pd ?? ACT.pose;
  return from && s.pt < d ? mixArms(from, to, s.pt / d) : to;
}
// the legs' name this frame: a moment of the walk, or what the pose says
function actLegs(s) {
  if (s.mv) {
    const edge = Math.min(s.dist, s.wlen - s.dist) / ACT.ramp,
      full = clamp((s.wspd || 0.9) / 0.95, 0.55, 1.1),
      reach = Math.round(full * smooth(edge) * 20) / 20,
      ph = Math.round(((s.dist / (ACT.cycle * full)) % 1) * 48) / 48;
    return `wk:${ph}:${reach}`;
  }
  if (s.loop) return poseParts(s.loop.poses[0])[0];
  return poseParts(s.pose)[0];
}
// where the head points, [yaw, pitch] to follow what it looks at (null: straight ahead)
function lookAngles(sc, s, q, t) {
  if (!q || !q.to) return [0, 0];
  const who = q.to.name && sc.actors[q.to.name],
    W = who && !who.prop && !who.item && !who.ship ? actorAt(sc, q.to.name, t) : null,
    p = W || placeOf(sc, q.to, t, () => {}),
    z = W ? headZ(W) : (p.z ?? 0.6),
    d = Math.hypot(p.x - s.x, p.y - s.y) || 0.01;
  return [
    clamp(-angDiff(s.fa, Math.atan2(p.y - s.y, p.x - s.x)), -ACT.yaw, ACT.yaw),
    clamp(Math.atan2(headZ(s) - z, d), -0.4, 0.5),
  ];
}
// the head this frame, [yaw, pitch, roll]: following its look, nodding, tilting, moving a little with speech, and
// never quite still
function actHead(sc, id, s, t) {
  const q = s.lookNow,
    A = lookAngles(sc, s, s.lookWas, t),
    B = lookAngles(sc, s, q, t),
    k = q ? smooth((t - q.t0) / q.over) : 1,
    ph = id.length * 1.7 + id.charCodeAt(0),
    say = s.talk ? Math.min(1, s.talk / 0.3, s.left / 0.3) : 0;
  return [
    A[0] + (B[0] - A[0]) * k + 0.05 * Math.sin(t * 0.43 + ph) + say * 0.05 * Math.sin(s.talk * 3.3),
    A[1] + (B[1] - A[1]) * k + (s.nod || 0) * 4 + say * 0.05 * Math.sin(s.talk * 6.1 + 1),
    (s.tilt || 0) * 4.5,
  ];
}
// a world point in someone's body plan (the other way round from planPoint), for a hand that must reach it
function planOf(b, w) {
  const { ax, ay, az, o } = voxAxes(b.m, b.x, b.y, b.fa, b.oz, b.lean),
    d = w.map((v, i) => v - o[i]),
    on = a => (d[0] * a[0] + d[1] * a[1] + d[2] * a[2]) / (a[0] * a[0] + a[1] * a[1] + a[2] * a[2]),
    K = b.m.X / VX;
  return [(on(ax) / K - PCX) / PSX, (on(ay) / K - PCY) / PSY, on(az) / (PS * K) - ((b.m.limbs || {}).U || 0)];
}
// where a grip's target is in the world at time t (side: which hand asks, -1 their left, 1 their right)
function gripPoint(sc, g, me, side, t) {
  if (g.p) {
    const p = placeOf(sc, g.p, t, () => {});
    return [p.x, p.y, p.z ?? 0.45];
  }
  if (g.thing) {
    // a thing: its top, each hand a little to its own side when both hold it
    const A = sc.actors[g.thing],
      S = actorAt(sc, g.thing, t),
      p = A.prop && S.with ? heldAt(sc, A, S.with, t, S.hand) : S,
      off = side * 0.028;
    return [p.x - Math.sin(me.fa) * off, p.y + Math.cos(me.fa) * off, (p.z || 0) + A.look.Z * A.look.s + 0.012];
  }
  const B = castBody(sc, g.who, actorAt(sc, g.who, t), t);
  if (ACT_PARTS[g.part]) return planPoint(B, ACT_PARTS[g.part]);
  const h = castHands(sc, g.who, t)[g.part === "handL" ? 0 : 1];
  return [h.x, h.y, h.z];
}
// the arms with every gripping hand on its target: each hand eases there from where its pose had it (and back when
// released); the elbow bends to fit (limbReach)
function actGrips(sc, a, s, t, arms, legs, head) {
  if (!s.grip || ACT_DEPTH > 0) return arms;
  const out = (arms || ARM_POSES.down).map(p => [...p]),
    BW = [0.88, 1, 1.12][a.look.build ?? 1],
    b = { m: actBuild(a, legs, arms, head), x: s.x, y: s.y, fa: s.fa, oz: s.up || 0, lean: castLean(s) };
  ACT_DEPTH++;
  for (const h of ["L", "R"]) {
    const g = s.grip[h];
    if (!g) continue;
    const i = h === "L" ? 1 : 3,
      side = h === "L" ? -1 : 1,
      k = smooth((t - g.now.t0) / g.now.over),
      at = q => {
        if (!q || !q.tgt) return out[i]; // free: where the pose has it
        const p = planOf(b, gripPoint(sc, q.tgt, s, side, t));
        return [p[0] / BW, p[1] - (p[1] > 2 ? (BW - 1) * 4 : 0), p[2]];
      },
      A = at(g.was),
      B = at(g.now),
      hand = A.map((v, j) => v + (B[j] - v) * k);
    // the elbow comes along: out to the side and a little down from halfway to the hand
    const sh = [side * 5.5, 0, 40],
      w = g.now.tgt ? k : 1 - k;
    out[i - 1] = out[i - 1].map(
      (v, j) => v + ([(sh[0] + hand[0]) / 2 + side * 2.5, (sh[1] + hand[1]) / 2 - 1, (sh[2] + hand[2]) / 2 - 3][j] - v) * w,
    );
    out[i] = hand;
  }
  ACT_DEPTH--;
  return out;
}
// the model for these legs, arms and head: kept by what it shows, the oldest dropped
function actBuild(a, legs, arms, head) {
  const A = arms && arms.map(p => p.map(v => Math.round(v * 4) / 4)),
    H = head.map(v => Math.round(v * 25) / 25),
    key = legs + "|" + (A ? A.join(",") : "") + "|" + H.join(","),
    C = a.act || (a.act = new Map());
  let m = C.get(key);
  if (m) {
    C.delete(key); // seen again: back to the newest end
    C.set(key, m);
    return m;
  }
  m = voxPerson(a.look, legs, A, H);
  C.set(key, m);
  if (C.size > ACT.keep) for (const k of [...C.keys()].slice(0, 80)) C.delete(k);
  return m;
}
// the model for a person this frame (castBody and castHands, 18m). Running, sneaking and the staging holds (18r:
// carrying, stooping to lift) keep their own frames
function actModel(sc, id, s, t) {
  const a = sc.actors[id];
  if ((s.mv && s.mode !== "walk") || s.stoop > 0.3 || s.lift < 0.6 || (s.hold && !s.mv) || s.down) return actorModel(a, s);
  const legs = actLegs(s),
    head = actHead(sc, id, s, t),
    arms = actArms(s);
  return { m: actBuild(a, legs, actGrips(sc, a, s, t, arms, legs, head), head), oz: 0 };
}
// a standing or sitting body is never quite still: a slow sway and the rise and fall of breathing, each person in
// their own time ([lean forward, lean to their left, lift])
function actSway(id, s, t) {
  if (s.mv || s.down) return [0, 0, 0];
  const ph = id.length * 2.3 + id.charCodeAt(id.length - 1),
    k = s.pose.startsWith("sit") || s.pose.startsWith("perch") ? 0.5 : 1;
  return [
    ACT.sway[0] * k * Math.sin(t * 0.83 + ph),
    ACT.sway[1] * k * Math.sin(t * 0.57 + ph * 1.3),
    ACT.breath * (1 + Math.sin(t * 1.9 + ph)),
  ];
}

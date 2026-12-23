// ===== your hands: two arms of boxes with real bones (upper arm, forearm, palm, fingers), that reach for what you touch =====
// A hand's own axes: x along the fingers, y out of the back of the hand, z to its right. s: 1 the right arm, -1 the left.
const ARM = { up: 0.3, fore: 0.27, palm: 0.092, thick: 0.018 };
const CUFF = { at: 0.225, top: 0.032 }; // the orange cuff of the work jacket: how far down the forearm, how high above its bone
// the four fingers from the thumb's side out: where they start across the palm, the lengths of their two parts
const FINGERS = [
  [-0.0325, 0.044, 0.038],
  [-0.011, 0.049, 0.041],
  [0.011, 0.046, 0.038],
  [0.0325, 0.036, 0.031],
];
// how a hand is held. curl: [root, middle] turn of each finger, thumb: [out, in]; on: which part lies on the thing
// (tip: the end of the first finger; pad: the middle finger's soft side; knuckle: the front of a fist; palm)
const FORMS = {
  rest: { curl: [[0.35, 0.5], [0.42, 0.55], [0.48, 0.6], [0.55, 0.65]], thumb: [0.35, 0.25] }, // prettier-ignore
  fist: { curl: [[1.45, 1.55], [1.48, 1.55], [1.5, 1.55], [1.5, 1.55]], thumb: [-0.25, 0.9], on: "knuckle" }, // prettier-ignore
  loose: { curl: [[0.5, 0.6], [0.6, 0.7], [0.7, 0.75], [0.75, 0.8]], thumb: [0.15, 0.4], on: "pad" }, // prettier-ignore
  hook: { curl: [[0.3, 0.45], [0.26, 0.4], [0.28, 0.42], [0.36, 0.5]], thumb: [0.35, 0.3], on: "hook" }, // prettier-ignore
  press: { curl: [[0.06, 0.1], [1.15, 1.5], [1.3, 1.5], [1.35, 1.5]], thumb: [0.05, 0.75], on: "tip" }, // prettier-ignore
  flat: { curl: [[0.12, 0.06], [0.11, 0.06], [0.12, 0.06], [0.14, 0.08]], thumb: [0.75, -0.6], on: "pad" }, // prettier-ignore
  take: { curl: [[0.5, 0.7], [0.5, 0.7], [0.55, 0.7], [0.6, 0.75]], thumb: [0.4, 0.6], on: "pad" }, // prettier-ignore
  offer: { curl: [[0.25, 0.3], [0.2, 0.3], [0.22, 0.3], [0.3, 0.35]], thumb: [0.7, 0.2], on: "palm" }, // prettier-ignore
};
// one hand's state: what it goes for (goal), how far it is there (k), the pose it left from, and its parts
const HANDS = { wear: "night", hold: null, arms: {}, lean: 0.22 };
// Small arrays for one frame's sums: while the pool is open, `vec` and the frames below lend from it instead of making new ones.
// What must outlive the frame is copied out
const POOL = { on: 0, v: [], n: 0, f: [], m: 0 };
function poolOpen() {
  if (!POOL.on++) POOL.n = POOL.m = 0;
}
const poolShut = () => POOL.on--;
function vecOf(x, y, z) {
  if (!POOL.on) return [x, y, z];
  const v = POOL.v[POOL.n] || (POOL.v[POOL.n] = [0, 0, 0]);
  POOL.n++;
  v[0] = x;
  v[1] = y;
  v[2] = z;
  return v;
}
function vecTo(o, a) {
  o[0] = a[0];
  o[1] = a[1];
  o[2] = a[2];
  return o;
}
const vec = {
  add: (a, b, k = 1) => vecOf(a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k),
  sub: (a, b) => vecOf(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  scale: (a, k) => vecOf(a[0] * k, a[1] * k, a[2] * k),
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  len: a => Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]),
  cross: (a, b) => vecOf(a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]),
  unit: a => {
    const l = vec.len(a) || 1;
    return vecOf(a[0] / l, a[1] / l, a[2] / l);
  },
  mix: (a, b, k) => vecOf(lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)),
};
// a frame: a place p and three axes
function frameOf(p, x, y, z) {
  if (!POOL.on) return { p, x, y, z };
  const f = POOL.f[POOL.m] || (POOL.f[POOL.m] = { p: null, x: null, y: null, z: null });
  POOL.m++;
  f.p = p;
  f.x = x;
  f.y = y;
  f.z = z;
  return f;
}
// a frame that is kept, and one written into it
const frameKept = () => ({ p: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] });
function frameTo(o, f) {
  vecTo(o.p, f.p);
  vecTo(o.x, f.x);
  vecTo(o.y, f.y);
  vecTo(o.z, f.z);
  return o;
}
// a point (or, w = 0, a direction) that rides on a mover: from where it is now, as a function of where the mover goes
function handRide(m, v, w = 1) {
  const M = m.mat || matMove(...m.at),
    d = [0, 1, 2].map(i => v[i] - w * M[12 + i]),
    q = [0, 1, 2].map(i => d[0] * M[i * 4] + d[1] * M[i * 4 + 1] + d[2] * M[i * 4 + 2]);
  return () => {
    const N = m.mat || matMove(...m.at);
    return [0, 1, 2].map(i => N[i] * q[0] + N[4 + i] * q[1] + N[8 + i] * q[2] + w * N[12 + i]);
  };
}
// a frame at p with x as given and y as near to `up` as it can be
function handFrame(p, x, up) {
  x = vec.unit(x);
  const z = vec.unit(vec.cross(x, up));
  return frameOf(p, x, vec.cross(z, x), z);
}
// the place in the world of a point given in a frame
const handPut = (f, x, y, z) =>
  vecOf(f.p[0] + f.x[0] * x + f.y[0] * y + f.z[0] * z, f.p[1] + f.x[1] * x + f.y[1] * y + f.z[1] * z, f.p[2] + f.x[2] * x + f.y[2] * y + f.z[2] * z);
const handOut = (f, v) => handPut(f, v[0], v[1], v[2]);
// a frame at a point of frame f, turned by a towards the palm, written into `o`
function handBend(o, f, x, y, z, a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  for (let i = 0; i < 3; i++) {
    const X = f.x[i],
      Y = f.y[i],
      Z = f.z[i];
    o.p[i] = f.p[i] + X * x + Y * y + Z * z;
    o.x[i] = X * c - Y * s;
    o.y[i] = Y * c + X * s;
    o.z[i] = Z;
  }
  return o;
}
// a part of the body as 12a builds it (its bone runs down -y, the palm looks along z), laid along your arm: x to the fingers, y out of the
// back of the hand
function armTurned(m, side) {
  const rounds = new Map(),
    line = r => (rounds.has(r) || rounds.set(r, [-r[1], -r[2], r[0], -r[4], -r[5], r[3]]), rounds.get(r));
  return { name: "arm" + -side, box: (x0, y0, z0, x1, y1, z1, c, o) => m.box(-y1, -z1, x0, -y0, -z0, x1, c, { ...o, round: o.round && line(o.round) }) }; // prettier-ignore
}
// a finger's bone from x 0 to l, `w` wide and `h` high: rounded by a core with thinner sides
function fingerBone(m, x0, l, w, h, c, dark) {
  const R = [0, 0, 0, l, 0, 0],
    at = (a, b, hh, ww, col) => bit(m, (a + b) / 2, 0, 0, b - a, hh, ww, col, undefined, R);
  at(x0, l, h, w * 0.66, c);
  at(x0, l - 0.0012, h * 0.68, w, c);
  at(x0 + 0.004, l - 0.004, h * 0.88, w * 0.86, c);
  // the skin's darker folds over the joint
  for (const u of [0.001, 0.0045]) bit(m, u, h / 2, 0, 0.0014, 0.0012, w * 0.5, dark, undefined, R);
}
// the end of a finger: narrower, rounded off, with its nail
function fingerTip(m, l, w, h, c, dark, nail) {
  const R = [0, 0, 0, l - 0.004, 0, 0];
  fingerBone(m, -0.003, l - 0.006, w, h, c, dark);
  bit(m, l - 0.0045, -0.0006, 0, 0.009, h * 0.72, w * 0.62, c, undefined, R);
  bit(m, l - 0.0075, h / 2 - 0.0008, 0, 0.0105, 0.0022, w * 0.6, nail, undefined, R);
  bit(m, l - 0.0135, h / 2 - 0.0002, 0, 0.0022, 0.0016, w * 0.62, dark, undefined, R);
}
// the palm: narrow at the wrist, wide and flat at the knuckles, rounded at both edges, the ball of the thumb below
function palmBuild(m, C, s) {
  const v = 0.0078,
    R = [-0.01, 0, 0, ARM.palm, 0, 0];
  voxels(m, v, -2 * v, -3 * v, -6 * v, 12 * v, 2 * v, 6 * v, (x, y, z) => {
    if (x > ARM.palm) return null;
    const half = prof([[-0.012, 0.027], [0.01, 0.029], [0.04, 0.04], [0.075, 0.0432], [0.092, 0.041]], x), // prettier-ignore
      t = Math.abs(z) / half,
      ball = z * s < 0 && y < 0 && x < 0.058 ? 0.006 * Math.sin((clamp(x, 0, 0.058) / 0.058) * Math.PI) : 0;
    if (t > 1) return null;
    if (y > 0 ? y > 0.0155 * Math.sqrt(1 - t * t * 0.55) : -y > (0.0165 + ball) * Math.sqrt(1 - t * t * 0.45)) return null;
    return y < -0.006 && blotch(x * 2, y, z * 2) < 0.22 ? "skin2" : "skin";
  }, C, R); // prettier-ignore
  for (const [z] of FINGERS) {
    bit(m, ARM.palm - 0.006, 0.0125, z, 0.013, 0.0075, 0.0125, C.skin, undefined, R); // a knuckle
    bit(m, ARM.palm - 0.006, 0.0165, z, 0.007, 0.0012, 0.0085, C.skinL, undefined, R);
    bit(m, ARM.palm - 0.045, 0.0137, z * 0.72, 0.05, 0.0024, 0.0028, C.skinL, [0, z * 3.4, 0], R); // the cord that runs to it
  }
}
// the parts of both arms, as things that move in front of your eyes
function handsBuild(room) {
  const all = [];
  for (const s of [-1, 1]) {
    const parts = {},
      add = name => {
        const m = new Mover("hand:" + name, room, [0, 0, 0]);
        Object.assign(m, { eye: true, hidden: true, mat: matMove(0, -9, 0) });
        all.push((parts[name] = m));
        return m;
      },
      T = ARM.thick;
    let C;
    for (const w in WEARS) {
      C = lookColours(WEARS[w]);
      buildUpper(armTurned(add("up:" + w), s), WEARS[w], C, ARM.up / BONE.upper, 1, -s);
      buildFore(armTurned(add("fore:" + w), s), WEARS[w], C, 1, 1);
    }
    const nail = [C.skin[0].map((v, i) => v * 0.7 + [0.3, 0.26, 0.23][i]), "skin"];
    palmBuild(add("palm"), C, s);
    for (let i = 0; i < 4; i++) {
      const [, a, b] = FINGERS[i],
        slim = [1, 1.02, 0.98, 0.88][i];
      fingerBone(add("a" + i), -0.006, a + 0.003, 0.0198 * slim, T + 0.0015, C.skin, C.skin2);
      fingerTip(add("b" + i), b, 0.0178 * slim, T - 0.001, C.skin, C.skin2, nail);
    }
    fingerBone(add("t0"), -0.01, 0.041, 0.0235, 0.0215, C.skin, C.skin2);
    fingerTip(add("t1"), 0.034, 0.0208, 0.0182, C.skin, C.skin2, nail);
    const frames = {};
    for (const name in parts) ((frames[name.split(":")[0]] ||= frameKept()), (parts[name].frame = frames[name.split(":")[0]]), (parts[name].wear = name.split(":")[1] || ""));
    HANDS.arms[s] = { s, parts, list: Object.values(parts), frames, k: 0, speed: 0, goal: null, from: null, last: poseKept(), has: false, short: 0 };
  }
  return all;
}
const F4 = [0, 1, 2, 3].map(i => ["a" + i, "b" + i]),
  THUMB = frameKept();
// the frames of a hand's parts, from the frame of its palm and how its fingers are turned; written into `out`
function handParts(out, f, s, curl, thumb) {
  frameTo(out.palm, f);
  for (let i = 0; i < 4; i++) {
    const a = out[F4[i][0]];
    handBend(a, f, ARM.palm - 0.004, 0.001, FINGERS[i][0] * s, curl[i][0]);
    handBend(out[F4[i][1]], a, FINGERS[i][1], 0, 0, curl[i][1]);
  }
  // the thumb starts at the ball of the hand and points forward and out
  const c = Math.cos(thumb[0]),
    q = Math.sin(thumb[0]) * -s,
    T = THUMB;
  for (let i = 0; i < 3; i++) {
    T.p[i] = f.p[i] + f.x[i] * 0.03 - f.y[i] * 0.008 - f.z[i] * 0.04 * s;
    T.x[i] = f.x[i] * c + f.z[i] * q;
    T.y[i] = f.y[i];
  }
  T.z[0] = T.x[1] * T.y[2] - T.x[2] * T.y[1];
  T.z[1] = T.x[2] * T.y[0] - T.x[0] * T.y[2];
  T.z[2] = T.x[0] * T.y[1] - T.x[1] * T.y[0];
  handBend(out.t0, T, 0, 0, 0, 0.25 + thumb[1] * 0.3);
  handBend(out.t1, out.t0, 0.038, 0, 0, thumb[1]);
  return out;
}
// the point of a held hand that lies on the thing, in the palm's own axes (worked out once for each way of holding)
function handSpot(form, s) {
  const F = FORMS[form],
    out = {};
  for (const n of ["palm", "t0", "t1", ...F4.flat()]) out[n] = frameKept();
  const p = handParts(out, frameKept(), s, F.curl, F.thumb);
  if (F.on === "tip") return [...handPut(p.b0, FINGERS[0][2], -ARM.thick * 0.3, 0)];
  if (F.on === "hook") return [...handPut(p.b1, FINGERS[1][2], -ARM.thick * 0.3, 0)];
  if (F.on === "pad") {
    // under the middle finger, as low as the lowest finger comes, so none goes into the thing
    const low = [0, 1, 2, 3].map(i => handPut(p["b" + i], FINGERS[i][2], -ARM.thick / 2, 0)[1]),
      at = handPut(p.b1, FINGERS[1][2] * 0.7, 0, 0);
    return [at[0], Math.min(...low), at[2]];
  }
  if (F.on === "knuckle") return [...handPut(p.a1, 0.012, ARM.thick / 2 + 0.001, 0)];
  return [0.05, -0.0165, 0];
}
// how a hand is held: the frame of its palm, the turns of its fingers and thumb. Kept ones, and copying into them
const poseKept = () => ({ f: frameKept(), curl: [[0, 0], [0, 0], [0, 0], [0, 0]], thumb: [0, 0] }); // prettier-ignore
function poseMix(o, a, b, k) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.curl[i][j] = lerp(a.curl[i][j], b.curl[i][j], k);
  for (let j = 0; j < 2; j++) o.thumb[j] = lerp(a.thumb[j], b.thumb[j], k);
  if (k <= 0) frameTo(o.f, a.f);
  else if (k >= 1) frameTo(o.f, b.f);
  else frameTo(o.f, handFrame(vec.mix(a.f.p, b.f.p, k), vec.mix(a.f.x, b.f.x, k), vec.mix(a.f.y, b.f.y, k)));
  return o;
}
const HAND_SPOT = {};
// which way your chest looks: along with your eyes, but in bed it stays as the body lies
const handYaw = cam => (BODY.pose ? bodyPoseAt(BODY.pose.keys, BODY.pose.t, 4) : cam.yaw);
// how far you lie back (1 flat, 0 upright), and the way from your head to your feet as you do
const handLie = () => (BODY.pose ? 1 - smooth(clamp(BODY.pose.t / 1.2, 0, 1)) : 0);
function handDown(yaw) {
  const r = handLie();
  return r ? vec.unit(vecOf(Math.cos(yaw) * r, -(1 - r) - 0.12 * r, Math.sin(yaw) * r)) : vecOf(0, -1, 0);
}
// how much your hands lie on the mattress: until you stand up from it
const handBed = () => (BODY.pose && BODY.pose.bed ? 1 - smooth(clamp((BODY.pose.t - 2.2) / 0.9, 0, 1)) : 0);
// how much a hand at x, z has the mattress under it: 1 over it, 0 when it is a forearm's width past its edge
function handOver(x, z) {
  const e = BODY.pose && BODY.pose.edge;
  return e ? 1 - smooth(clamp(((x - e[0]) * e[2] + (z - e[1]) * e[3] - 0.07) / 0.13, 0, 1)) : 0;
}
// your two shoulders, for where your eyes are
const handShoulder = (cam, s) => {
  const yaw = handYaw(cam),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    D = handDown(yaw),
    r = 0.18 * s;
  return vecOf(cam.eye[0] + D[0] * 0.23 - q * r - c * 0.04, cam.eye[1] + D[1] * 0.23, cam.eye[2] + D[2] * 0.23 + c * r - q * 0.04);
};
const GOALS = { 1: { f: null, curl: null, thumb: null, at: null, n: null }, "-1": { f: null, curl: null, thumb: null, at: null, n: null } };
// where the palm must be so that the hand lies on the thing: goal { at, n, form, along: the way the
// fingers point }, all may be functions
function handGoal(g, cam, s) {
  const at = val(g.at),
    n = val(g.n),
    F = FORMS[g.form],
    o = GOALS[s],
    c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw);
  if (g.pose) return g.pose; // (a hand on a gun: 21-guns says where)
  let f;
  if (g.still)
    // a hand held up in front of you, on nothing: still = the way its fingers point [ahead, right, up]
    f = handFrame(at, vecOf(c * g.still[0] - q * g.still[1], g.still[2], q * g.still[0] + c * g.still[1]), n);
  else {
    if (F.on === "tip" || F.on === "hook" || F.on === "knuckle") {
      const to = vec.unit(vec.sub(at, handShoulder(cam, s)));
      f = handFrame(at, vec.mix(to, vec.scale(n, -1), F.on === "knuckle" ? 0.75 : 0.45), vecOf(0, 1, 0));
    } else {
      // the palm to it: fingers up and in on a wall, forward and in on something flat
      const k = 0.35 * s,
        x = g.along ? val(g.along) : Math.abs(n[1]) > 0.7 ? vecOf(c + q * k, 0, q - c * k) : vecOf(0.55 * s * q, 1, -0.55 * s * c);
      f = handFrame(at, vec.add(x, n, -vec.dot(x, n)), n);
    }
    const v = (HAND_SPOT[g.form + s] ||= handSpot(g.form, s)),
      lift = g.lift || 0,
      p = handPut(f, -v[0], -v[1], -v[2]);
    f.p = lift ? vec.add(p, n, lift) : p;
  }
  o.f = f;
  o.curl = F.curl;
  o.thumb = F.thumb;
  o.at = at;
  o.n = n;
  return o;
}
const RESTS = { 1: poseKept(), "-1": poseKept() };
// how your arms hang and swing when they do nothing: low by your sides, up in fists when you run
function handRest(cam, s) {
  const b = BODY,
    o = RESTS[s],
    run = smooth(clamp((b.pace - 1.15) / 0.6, 0, 1)),
    walk = Math.min(1, b.pace) * (1 - run),
    swing = Math.sin(b.step * Math.PI) * s,
    yaw = handYaw(cam),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    D = handDown(yaw),
    fwd = Math.min(0.05 + swing * 0.09 * walk + run * (0.25 + swing * 0.1), HANDS.room ?? 9),
    side = 0.165 - run * 0.02 - run * swing * 0.03,
    down = 0.72 - run * (0.36 + swing * 0.05) - Math.abs(swing) * 0.02 * walk,
    p = vecOf(cam.eye[0] + D[0] * down + c * fwd - q * side * s, cam.eye[1] + D[1] * down, cam.eye[2] + D[2] * down + q * fwd + c * side * s),
    bed = Math.max(handBed(), handOver(p[0], p[2])),
    out = 0.18 * run * s,
    ahead = lerp(0.12, 0.86, run),
    hang = vecOf(c * ahead + q * out, lerp(-1, 0.42, run), q * ahead - c * out),
    x = bed ? vec.mix(hang, vecOf(c, 0, q), bed) : hang,
    back = bed ? vec.mix(vecOf(-q * s, 0, c * s), vecOf(0, 1, 0), bed) : vecOf(-q * s, 0.25 * run, c * s), // the back of the hand looks out to the side
    A = FORMS.rest,
    B = FORMS.fist;
  if (bed) p[1] = Math.max(p[1], lerp(0, b.pose.bed + 0.085, bed));
  frameTo(o.f, handFrame(p, x, back));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.curl[i][j] = lerp(A.curl[i][j], B.curl[i][j], run);
  for (let j = 0; j < 2; j++) o.thumb[j] = lerp(A.thumb[j], B.thumb[j], run);
  return o;
}
// send a hand to a thing: goal { at, n, form }, there in `time` seconds
function handTouch(s, goal, time = 0.34) {
  const h = HANDS.arms[s];
  if (!h) return;
  h.from = h.k > 0.02 ? { ...poseMix(poseKept(), h.last, h.last, 0), eye: [...HANDS.eye] } : null;
  Object.assign(h, { goal, k: 0, speed: 1 / time });
}
// let go: the hand drops back to your side
function handFree(s, time = 0.38) {
  const h = HANDS.arms[s];
  if (!h || !h.goal) return;
  if (h.from) {
    // (it was on its way from another thing: go home from where it is)
    h.from = null;
  }
  h.speed = -1 / time;
}
const handsReach = () => ARM.up + ARM.fore; // shoulder to wrist, at most
// the hands' clocks
function handsTick(dt) {
  for (const s of [-1, 1]) {
    const h = HANDS.arms[s];
    if (!h || !h.goal) continue;
    h.k = clamp(h.k + h.speed * dt, 0, 1);
    if (h.k <= 0 && h.speed < 0) h.goal = h.from = null;
  }
}
// two bones from the shoulder to the wrist: where the elbow is
function handElbow(a, w, pole) {
  const d = vec.sub(w, a),
    l = clamp(vec.len(d), 0.08, (ARM.up + ARM.fore) * 0.999),
    x = vec.unit(d),
    along = (ARM.up ** 2 - ARM.fore ** 2 + l * l) / (2 * l),
    out = Math.sqrt(Math.max(0, ARM.up ** 2 - along ** 2)),
    side = vec.unit(vec.add(pole, x, -vec.dot(pole, x)));
  return vec.add(vec.add(a, x, along), side, out);
}
// your eye's own axes (right, up, back), and a frame as seen from them: hands are drawn in eye space (06-draw)
const EYE = frameKept();
function handEyeAxes(cam) {
  const c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw),
    a = Math.cos(cam.pitch),
    b = Math.sin(cam.pitch),
    cr = Math.cos(cam.roll || 0),
    sr = Math.sin(cam.roll || 0),
    E = EYE;
  vecTo(E.p, cam.eye);
  E.x[0] = -q * cr - c * b * sr;
  E.x[1] = a * sr;
  E.x[2] = c * cr - q * b * sr;
  E.y[0] = -c * b * cr + q * sr;
  E.y[1] = a * cr;
  E.y[2] = -q * b * cr - c * sr;
  E.z[0] = -c * a;
  E.z[1] = -b;
  E.z[2] = -q * a;
  return E;
}
// frame f as the eye E sees it, straight into the matrix m
function handEyeMat(f, E, m) {
  const x = f.p[0] - E.p[0],
    y = f.p[1] - E.p[1],
    z = f.p[2] - E.p[2];
  for (let i = 0; i < 3; i++) {
    const e = i === 0 ? E.x : i === 1 ? E.y : E.z;
    m[i] = f.x[0] * e[0] + f.x[1] * e[1] + f.x[2] * e[2];
    m[4 + i] = f.y[0] * e[0] + f.y[1] * e[1] + f.y[2] * e[2];
    m[8 + i] = f.z[0] * e[0] + f.z[1] * e[1] + f.z[2] * e[2];
    m[12 + i] = x * e[0] + y * e[1] + z * e[2];
  }
  m[15] = 1;
}
// put every part of both arms where it is this frame
function handsPlace(cam) {
  poolOpen();
  HANDS.eye = cam.eye;
  const room = roomAt(cam.eye[0], cam.eye[1], cam.eye[2]) || PLACE.rooms[0],
    c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw),
    E = handEyeAxes(cam),
    bed = handBed();
  if (typeof gunsPlace === "function") gunsPlace(cam, E, room);
  HANDS.room = handsAhead(cam); // how far a swinging hand may go before it meets a wall
  for (let s = -1; s < 2; s += 2) {
    const h = HANDS.arms[s];
    if (!h) continue;
    const pose = h.last,
      F = h.frames;
    let rest = handRest(cam, s),
      busy = 0;
    if (h.goal) {
      const g = handGoal(h.goal, cam, s),
        k = smooth(h.k);
      if (h.from) {
        // it was on its way from another thing: that place goes along with you
        rest = h.from;
        for (let i = 0; i < 3; i++) ((rest.f.p[i] += cam.eye[i] - rest.eye[i]), (rest.eye[i] = cam.eye[i]));
      }
      poseMix(pose, rest, g, k);
      const off = Math.sin(Math.PI * k) * 0.05; // it comes in from in front of the thing, not along it
      for (let i = 0; i < 3; i++) pose.f.p[i] += g.n[i] * off;
      busy = g.n[1] > 0.7 ? 0 : k;
    } else poseMix(pose, rest, rest, 0);
    // the shoulder goes along with a long reach: you lean in, up to HANDS.lean
    let sh = handShoulder(cam, s);
    const d = vec.sub(pose.f.p, sh),
      l = vec.len(d),
      far = l - handsReach() * 0.985;
    if (far > 0) sh = vec.add(sh, d, Math.min(far, HANDS.lean) / l);
    const reach = l - Math.max(0, Math.min(far, HANDS.lean));
    h.short = Math.max(0, reach - handsReach());
    if (h.short > 0) vecTo(pose.f.p, vec.add(sh, d, (handsReach() * 0.999) / l)); // arms never stretch
    const wide = lerp(lerp(0.3, 0.75, busy), 1, bed), // (elbows down, out to the side when they reach, more so in bed)
      pole = vecOf(-c * 0.35 - q * s * wide, lerp(-1, 0.25, bed), -q * 0.35 + c * s * wide),
      el = handElbow(sh, pose.f.p, pole);
    frameTo(F.up, handFrame(sh, vec.sub(el, sh), vecOf(0.01, 1, 0.01)));
    // looking down past arms that hang, only the half by the elbow shows: so near your eyes the rest fills the corners of the picture
    const cut = 0.45 * smooth(clamp((-cam.pitch - 0.45) / 0.4, 0, 1)) * (1 - busy) * (1 - smooth(clamp((BODY.pace - 1.15) / 0.6, 0, 1)));
    for (let i = 0; i < 3; i++) ((F.up.p[i] += (el[i] - sh[i]) * cut), (F.up.x[i] *= 1 - cut));
    frameTo(F.fore, handFrame(el, vec.sub(pose.f.p, el), pose.f.y));
    handParts(F, pose.f, s, pose.curl, pose.thumb);
    for (let i = 0; i < h.list.length; i++) {
      const m = h.list[i];
      m.room = room;
      m.hidden = m.wear !== "" && m.wear !== HANDS.wear;
      if (!m.hidden) handEyeMat(m.frame, E, m.mat);
    }
  }
  poolShut();
  if (HANDS.hold) handsCarry();
}
// a thing goes along with a hand from where it is now; `hang`: it stays upright and does not turn with the wrist
function handsGrab(s, mover, hang) {
  const M = mover.mat || matMove(...mover.at),
    f = HANDS.arms[s].last.f,
    own = v => (hang ? [...v] : [vec.dot(v, f.x), vec.dot(v, f.y), vec.dot(v, f.z)]),
    d = [M[12] - f.p[0], M[13] - f.p[1], M[14] - f.p[2]];
  HANDS.hold = { s, mover, hang, off: [vec.dot(d, f.x), vec.dot(d, f.y), vec.dot(d, f.z)], axes: [0, 4, 8].map(i => own([M[i], M[i + 1], M[i + 2]])) }; // prettier-ignore
}
// what is in a hand goes where the hand goes
function handsCarry() {
  const { s, mover, hang, off, axes } = HANDS.hold,
    f = HANDS.arms[s].last.f,
    M = (mover.mat ||= matMove(0, 0, 0));
  for (let j = 0; j < 3; j++) {
    const a = axes[j];
    for (let i = 0; i < 3; i++) M[j * 4 + i] = hang ? a[i] : f.x[i] * a[0] + f.y[i] * a[1] + f.z[i] * a[2];
  }
  for (let i = 0; i < 3; i++) mover.at[i] = M[12 + i] = f.p[i] + f.x[i] * off[0] + f.y[i] * off[1] + f.z[i] * off[2];
}
// free room ahead of you at the height of your hands, less the length of a fist
function handsAhead(cam) {
  return useRay(vecOf(cam.eye[0], cam.eye[1] - 0.45, cam.eye[2]), vecOf(Math.cos(cam.yaw), 0, Math.sin(cam.yaw)), 0.8) - 0.17;
}
// how far the touching hand is from the face it touches, measured on the drawn boxes: { off: along the face, gap: above (+) or in (-) }
function handGap(s) {
  const h = HANDS.arms[s];
  if (!h || !h.goal || h.k < 1) return null;
  const { at, n } = handGoal(h.goal, USE_CAM, s),
    on = FORMS[h.goal.form].on,
    m = h.parts[{ tip: "b0", hook: "b1", pad: "b1", knuckle: "a1", palm: "palm" }[on]];
  let gap = 9,
    off = 9;
  for (const b of m.list)
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? b.a[0] : b.b[0], i & 2 ? b.a[1] : b.b[1], i & 4 ? b.a[2] : b.b[2]],
        p = handOut(m.frame, v),
        d = vec.dot(vec.sub(p, at), n);
      gap = Math.min(gap, d);
      off = Math.min(off, vec.len(vec.add(vec.sub(p, at), n, -d)));
    }
  return { gap, off, short: h.short };
}

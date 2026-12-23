// ===== your hands: two arms of boxes with real bones (upper arm, forearm, palm, fingers), that reach for what you touch =====
// A hand's own axes: x along the fingers, y out of the back of the hand, z to its right. s: 1 the right arm, -1 the left.
const ARM = { up: 0.3, fore: 0.27, palm: 0.092, thick: 0.018 };
const SKIN = [0.66, 0.44, 0.32],
  SKIN2 = [0.56, 0.36, 0.26],
  NAIL = [0.8, 0.6, 0.48];
// what you wear, as your arms show it: sleeve, its darker half, the cuff, how far down the forearm it comes, how wide it is
const SLEEVES = {
  night: { c: [0.42, 0.47, 0.56], c2: [0.34, 0.38, 0.47], cuff: [0.52, 0.56, 0.63], to: 0.15, w: 0.034 },
  day: { c: [0.2, 0.2, 0.28], c2: [0.14, 0.145, 0.21], cuff: [0.62, 0.34, 0.16], to: 0.235, w: 0.036 },
};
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
  press: { curl: [[0.06, 0.1], [1.15, 1.5], [1.3, 1.5], [1.35, 1.5]], thumb: [0.05, 0.75], on: "tip" }, // prettier-ignore
  flat: { curl: [[0.05, 0.06], [0.04, 0.06], [0.05, 0.06], [0.07, 0.08]], thumb: [0.75, 0.1], on: "pad" }, // prettier-ignore
  take: { curl: [[0.5, 0.7], [0.5, 0.7], [0.55, 0.7], [0.6, 0.75]], thumb: [0.4, 0.6], on: "pad" }, // prettier-ignore
  offer: { curl: [[0.25, 0.3], [0.2, 0.3], [0.22, 0.3], [0.3, 0.35]], thumb: [0.7, 0.2], on: "palm" }, // prettier-ignore
};
// one hand's state: what it goes for (goal), how far it is there (k), the pose it left from, and its parts
const HANDS = { wear: "night", hold: null, arms: {} };
const vec = {
  add: (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  unit: a => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  mix: (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)],
};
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
// a frame { p, x, y, z } with x as given and y as near to `up` as it can be
function handFrame(p, x, up) {
  x = vec.unit(x);
  const z = vec.unit(vec.cross(x, up));
  return { p, x, y: vec.cross(z, x), z };
}
// the place in the world of a point given in a frame
const handOut = (f, v) => [0, 1, 2].map(i => f.p[i] + f.x[i] * v[0] + f.y[i] * v[1] + f.z[i] * v[2]);
// a frame at point v of frame f, turned by a towards the palm
function handBend(f, v, a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return { p: handOut(f, v), x: vec.add(f.x.map(q => q * c), f.y, -s), y: vec.add(f.y.map(q => q * c), f.x, s), z: f.z }; // prettier-ignore
}
function handMat(f, m = new Float32Array(16)) {
  for (let i = 0; i < 3; i++) ((m[i] = f.x[i]), (m[4 + i] = f.y[i]), (m[8 + i] = f.z[i]), (m[12 + i] = f.p[i]));
  m[15] = 1;
  return m;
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
      o = { solid: false, kind: "cloth", wear: 0.15 },
      bare = { solid: false, kind: "skin", wear: 0.1 },
      T = ARM.thick / 2;
    for (const [k, w] of Object.entries(SLEEVES)) {
      const u = add("up:" + k),
        f = add("fore:" + k);
      u.box(-0.03, -0.045, -0.045, ARM.up + 0.02, 0.045, 0.045, w.c, o);
      f.box(-0.035, -w.w - 0.006, -w.w - 0.006, 0.1, w.w + 0.006, w.w + 0.006, w.c, o);
      f.box(0.1, -w.w, -w.w, w.to, w.w, w.w, w.c, o);
      f.box(0.02, w.w - 0.002, -w.w * 0.5, w.to - 0.03, w.w + 0.0075, w.w * 0.5, w.c2, o); // a seam along the top
      f.box(w.to - 0.03, -w.w - 0.004, -w.w - 0.004, w.to + 0.006, w.w + 0.004, w.w + 0.004, w.cuff, o);
      f.box(w.to - 0.02, -0.021, -0.028, ARM.fore + 0.012, 0.021, 0.028, SKIN2, bare); // the bare wrist
    }
    const palm = add("palm");
    palm.box(-0.012, -0.015, -0.031, 0.03, 0.014, 0.031, SKIN2, bare);
    palm.box(0.016, -0.0165, -0.0425, ARM.palm, 0.0145, 0.0425, SKIN, bare);
    palm.box(0.008, -0.023, Math.min(-0.043 * s, -0.012 * s), 0.05, -0.008, Math.max(-0.043 * s, -0.012 * s), SKIN2, bare); // the ball of the thumb
    for (let i = 0; i < 4; i++) {
      const [, a, b] = FINGERS[i],
        a0 = add("a" + i),
        b0 = add("b" + i);
      a0.box(-0.006, -T - 0.001, -0.0098, a + 0.003, T + 0.001, 0.0098, i % 2 ? SKIN2 : SKIN, bare);
      b0.box(-0.003, -T, -0.0088, b, T - 0.001, 0.0088, i % 2 ? SKIN2 : SKIN, bare);
      b0.box(b - 0.013, T - 0.002, -0.006, b - 0.002, T, 0.006, NAIL, bare);
    }
    add("t0").box(-0.008, -0.011, -0.0115, 0.042, 0.01, 0.0115, SKIN2, bare);
    const t1 = add("t1");
    t1.box(-0.003, -0.0095, -0.0105, 0.033, 0.0085, 0.0105, SKIN, bare);
    t1.box(0.02, 0.007, -0.007, 0.031, 0.0095, 0.007, NAIL, bare);
    HANDS.arms[s] = { s, parts, k: 0, speed: 0, goal: null, from: null, last: null, gap: null };
  }
  return all;
}
// the frames of a hand's parts, from the frame of its palm and how its fingers are turned
function handParts(f, s, curl, thumb) {
  const out = { palm: f };
  for (let i = 0; i < 4; i++) {
    const [z, a] = FINGERS[i];
    out["a" + i] = handBend(f, [ARM.palm - 0.004, 0.001, z * s], curl[i][0]);
    out["b" + i] = handBend(out["a" + i], [a, 0, 0], curl[i][1]);
  }
  // the thumb starts at the ball of the hand and points forward and out
  const c = Math.cos(thumb[0]),
    q = Math.sin(thumb[0]) * -s,
    x = vec.add(f.x.map(v => v * c), f.z, q), // prettier-ignore
    t = { p: handOut(f, [0.03, -0.008, -0.04 * s]), x, y: f.y, z: vec.cross(x, f.y) };
  out.t0 = handBend(t, [0, 0, 0], 0.25 + thumb[1] * 0.3);
  out.t1 = handBend(out.t0, [0.038, 0, 0], thumb[1]);
  return out;
}
// the point of a held hand that lies on the thing, in the palm's own axes
function handSpot(form, s) {
  const F = FORMS[form],
    p = handParts({ p: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, s, F.curl, F.thumb);
  if (F.on === "tip") return handOut(p.b0, [FINGERS[0][2], -ARM.thick * 0.3, 0]);
  if (F.on === "pad") {
    // under the middle finger, as low as the lowest finger comes, so none goes into the thing
    const low = [0, 1, 2, 3].map(i => handOut(p["b" + i], [FINGERS[i][2], -ARM.thick / 2, 0])[1]),
      at = handOut(p.b1, [FINGERS[1][2] * 0.7, 0, 0]);
    return [at[0], Math.min(...low), at[2]];
  }
  if (F.on === "knuckle") return handOut(p.a1, [0.012, ARM.thick / 2 + 0.001, 0]);
  return [0.05, -0.0165, 0];
}
const HAND_SPOT = {};
// which way your chest looks: along with your eyes, but in bed it stays as the body lies
const handYaw = cam => (BODY.pose ? bodyPoseAt(BODY.pose.keys, BODY.pose.t, 4) : cam.yaw);
// how far you lie back (1 flat, 0 upright), and the way from your head to your feet as you do
const handLie = () => (BODY.pose ? 1 - smooth(clamp(BODY.pose.t / 1.2, 0, 1)) : 0);
function handDown(yaw) {
  const r = handLie();
  return r ? vec.unit([Math.cos(yaw) * r, -(1 - r) - 0.12 * r, Math.sin(yaw) * r]) : [0, -1, 0];
}
// how much your hands lie on the mattress: until you stand up from it
const handBed = () => (BODY.pose && BODY.pose.bed ? 1 - smooth(clamp((BODY.pose.t - 2.2) / 0.9, 0, 1)) : 0);
// your two shoulders, for where your eyes are
const handShoulder = (cam, s) => {
  const yaw = handYaw(cam),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    D = handDown(yaw),
    r = 0.18 * s;
  return [cam.eye[0] + D[0] * 0.23 - q * r - c * 0.04, cam.eye[1] + D[1] * 0.23, cam.eye[2] + D[2] * 0.23 + c * r - q * 0.04];
};
// where the palm must be so that the hand lies on the thing: goal { at, n, form, along: the way the
// fingers point }, all may be functions
function handGoal(g, cam, s) {
  const at = typeof g.at === "function" ? g.at() : g.at,
    n = typeof g.n === "function" ? g.n() : g.n,
    from = handShoulder(cam, s),
    to = vec.unit(vec.sub(at, from)),
    right = [-Math.sin(cam.yaw), 0, Math.cos(cam.yaw)],
    F = FORMS[g.form];
  let f;
  if (g.still) {
    // a hand held up in front of you, on nothing: still = the way its fingers point [ahead, right, up]
    const [a, r, u] = g.still;
    return { f: handFrame(at, vec.add([Math.cos(cam.yaw) * a, u, Math.sin(cam.yaw) * a], right, r), n), curl: F.curl, thumb: F.thumb, at, n };
  }
  if (F.on === "tip" || F.on === "knuckle") f = handFrame(at, vec.mix(to, n.map(v => -v), F.on === "tip" ? 0.45 : 0.75), [0, 1, 0]); // prettier-ignore
  else {
    // the palm to it: fingers up and in on a wall, forward and in on something flat
    const lie = Math.abs(n[1]) > 0.7,
      x = g.along ? val(g.along) : lie ? vec.add([Math.cos(cam.yaw), 0, Math.sin(cam.yaw)], right, -0.35 * s) : vec.add([0, 1, 0], right, -0.55 * s),
      flat = vec.add(x, n, -vec.dot(x, n));
    f = handFrame(at, flat, n);
  }
  const key = g.form + s,
    c = (HAND_SPOT[key] ||= handSpot(g.form, s));
  // (fingers that are bent stand on their tips: turn the hand up so the pad still meets the face)
  f.p = vec.sub(at, vec.sub(handOut(f, c), f.p));
  if (g.lift) f.p = vec.add(f.p, n, g.lift);
  return { f, curl: F.curl, thumb: F.thumb, at, n };
}
// how your arms hang and swing when they do nothing: low by your sides, up in fists when you run
function handRest(cam, s) {
  const b = BODY,
    run = smooth(clamp((b.pace - 1.15) / 0.6, 0, 1)),
    walk = Math.min(1, b.pace) * (1 - run),
    swing = Math.sin(b.step * Math.PI) * s,
    yaw = handYaw(cam),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    D = handDown(yaw),
    bed = handBed(),
    fwd = Math.min(0.05 + swing * 0.09 * walk + run * (0.25 + swing * 0.1), HANDS.room ?? 9),
    side = 0.165 - run * 0.02 - run * swing * 0.03,
    down = 0.72 - run * (0.36 + swing * 0.05) - Math.abs(swing) * 0.02 * walk,
    p = [cam.eye[0] + D[0] * down + c * fwd - q * side * s, cam.eye[1] + D[1] * down, cam.eye[2] + D[2] * down + q * fwd + c * side * s],
    hang = [c * lerp(0.12, 0.86, run) - q * -s * 0.18 * run, lerp(-1, 0.42, run), q * lerp(0.12, 0.86, run) + c * -s * 0.18 * run],
    x = bed ? vec.mix(hang, [c, 0, q], bed) : hang,
    back = bed ? vec.mix([-q * s, 0, c * s], [0, 1, 0], bed) : [-q * s, 0.25 * run, c * s], // the back of the hand looks out to the side
    A = FORMS.rest,
    B = FORMS.fist;
  if (bed) p[1] = Math.max(p[1], lerp(0, b.pose.bed + 0.07, bed));
  return {
    f: handFrame(p, x, back),
    curl: A.curl.map((v, i) => [lerp(v[0], B.curl[i][0], run), lerp(v[1], B.curl[i][1], run)]),
    thumb: [lerp(A.thumb[0], B.thumb[0], run), lerp(A.thumb[1], B.thumb[1], run)],
  };
}
// halfway between two poses of a hand
function handMix(a, b, k) {
  if (k <= 0) return a;
  if (k >= 1) return b;
  return {
    f: handFrame(vec.mix(a.f.p, b.f.p, k), vec.mix(a.f.x, b.f.x, k), vec.mix(a.f.y, b.f.y, k)),
    curl: a.curl.map((v, i) => [lerp(v[0], b.curl[i][0], k), lerp(v[1], b.curl[i][1], k)]),
    thumb: [lerp(a.thumb[0], b.thumb[0], k), lerp(a.thumb[1], b.thumb[1], k)],
  };
}
// send a hand to a thing: goal { at, n, form }, there in `time` seconds
function handTouch(s, goal, time = 0.34) {
  const h = HANDS.arms[s];
  if (!h) return;
  h.from = h.k > 0.02 && h.last ? { ...h.last, eye: HANDS.eye } : null;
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
    l = clamp(Math.hypot(...d), 0.08, (ARM.up + ARM.fore) * 0.999),
    x = vec.unit(d),
    along = (ARM.up ** 2 - ARM.fore ** 2 + l * l) / (2 * l),
    out = Math.sqrt(Math.max(0, ARM.up ** 2 - along ** 2)),
    side = vec.unit(vec.add(pole, x, -vec.dot(pole, x)));
  return vec.add(vec.add(a, x, along), side, out);
}
// your eye's own axes (right, up, back), and a frame as seen from them: hands are drawn in eye space (06-draw)
function handEyeAxes(cam) {
  const c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw),
    a = Math.cos(cam.pitch),
    b = Math.sin(cam.pitch),
    cr = Math.cos(cam.roll || 0),
    sr = Math.sin(cam.roll || 0),
    r = [-q, 0, c],
    u = [-c * b, a, -q * b];
  return { p: cam.eye, x: vec.add(r.map(v => v * cr), u, sr), y: vec.add(u.map(v => v * cr), r, -sr), z: [-c * a, -b, -q * a] }; // prettier-ignore
}
function handEye(f, E) {
  const t = v => [vec.dot(v, E.x), vec.dot(v, E.y), vec.dot(v, E.z)];
  return { p: t(vec.sub(f.p, E.p)), x: t(f.x), y: t(f.y), z: t(f.z) };
}
// put every part of both arms where it is this frame
function handsPlace(cam) {
  HANDS.eye = cam.eye;
  const room = roomAt(...cam.eye) || PLACE.rooms[0],
    c = Math.cos(cam.yaw),
    q = Math.sin(cam.yaw);
  const E = handEyeAxes(cam);
  HANDS.room = handsAhead(cam); // how far a swinging hand may go before it meets a wall
  for (const s of [-1, 1]) {
    const h = HANDS.arms[s];
    if (!h) continue;
    let pose = handRest(cam, s);
    if (h.goal) {
      const g = handGoal(h.goal, cam, s),
        k = smooth(h.k);
      if (h.from) {
        const d = vec.sub(cam.eye, h.from.eye);
        pose = { ...h.from, f: { ...h.from.f, p: vec.add(h.from.f.p, d) } };
      }
      pose = handMix(pose, g, k);
      const off = Math.sin(Math.PI * k) * 0.05; // it comes in from in front of the thing, not along it
      pose.f = { ...pose.f, p: vec.add(pose.f.p, g.n, off) };
      h.want = g;
    }
    h.last = pose;
    // the shoulder goes along with a long reach, up to 14 cm
    let sh = handShoulder(cam, s);
    const far = Math.hypot(...vec.sub(pose.f.p, sh)) - handsReach() * 0.985;
    if (far > 0) sh = vec.add(sh, vec.unit(vec.sub(pose.f.p, sh)), Math.min(far, 0.14));
    const reach = Math.hypot(...vec.sub(pose.f.p, sh));
    h.short = Math.max(0, reach - handsReach());
    if (h.short > 0) pose.f = { ...pose.f, p: vec.add(sh, vec.unit(vec.sub(pose.f.p, sh)), handsReach() * 0.999) }; // arms never stretch
    const bed = handBed(),
      wide = lerp(0.3, 1, bed), // (elbows down, in bed out to the sides)
      pole = [-c * 0.35 - q * s * wide, lerp(-1, 0.25, bed), -q * 0.35 + c * s * wide],
      el = handElbow(sh, pose.f.p, pole),
      up = handFrame(sh, vec.sub(el, sh), [0.01, 1, 0.01]),
      fore = handFrame(el, vec.sub(pose.f.p, el), pose.f.y),
      parts = handParts(pose.f, s, pose.curl, pose.thumb);
    for (const w in SLEEVES) ((parts["up:" + w] = up), (parts["fore:" + w] = fore));
    for (const name in h.parts) {
      const m = h.parts[name],
        w = name.split(":")[1];
      m.room = room;
      m.hidden = (!!w && w !== HANDS.wear) || !!BODY.hideHands;
      if (!m.hidden) ((m.frame = parts[name]), handMat(handEye(parts[name], E), m.mat));
    }
  }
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
    [x, y, z] = hang ? axes : axes.map(v => vec.sub(handOut(f, v), f.p));
  mover.mat = handMat({ p: handOut(f, off), x, y, z }, mover.mat || undefined);
  for (let i = 0; i < 3; i++) mover.at[i] = mover.mat[12 + i];
}
// free room ahead of you at the height of your hands, less the length of a fist
function handsAhead(cam) {
  const d = [Math.cos(cam.yaw), 0, Math.sin(cam.yaw)],
    y = cam.eye[1] - 0.45;
  return useRay([cam.eye[0], y, cam.eye[2]], d, 0.8) - 0.17;
}
// how far the touching hand is from the face it touches, measured on the drawn boxes: { off: along the face, gap: above (+) or in (-) }
function handGap(s) {
  const h = HANDS.arms[s];
  if (!h || !h.goal || h.k < 1) return null;
  const { at, n } = handGoal(h.goal, USE_CAM, s),
    on = FORMS[h.goal.form].on,
    m = h.parts[{ tip: "b0", pad: "b1", knuckle: "a1", palm: "palm" }[on]];
  let gap = 9,
    off = 9;
  for (const b of m.list)
    for (let i = 0; i < 8; i++) {
      const v = [i & 1 ? b.a[0] : b.b[0], i & 2 ? b.a[1] : b.b[1], i & 4 ? b.a[2] : b.b[2]],
        p = handOut(m.frame, v),
        d = vec.dot(vec.sub(p, at), n);
      gap = Math.min(gap, d);
      off = Math.min(off, Math.hypot(...vec.add(vec.sub(p, at), n, -d)));
    }
  return { gap, off, short: h.short };
}

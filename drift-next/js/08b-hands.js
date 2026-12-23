// ===== your hands: two arms of boxes with real bones (upper arm, forearm, palm, fingers), that reach for what you touch =====
// A hand's own axes: x along the fingers, y out of the back of the hand, z to its right. s: 1 the right arm, -1 the left.
const ARM = { up: 0.3, fore: 0.27, palm: 0.09, thick: 0.0185 };
const CUFF = { at: 0.222, top: 0.0405 }; // the cuff of the sleeve: how far down the forearm, how high above its bone
// the four fingers from the thumb's side out: how far along the palm and where across it they start, the lengths of their three parts
const FINGERS = [
  [0.0885, -0.0312, 0.036, 0.0225, 0.0195],
  [0.0925, -0.0104, 0.0395, 0.0255, 0.0205],
  [0.0895, 0.0104, 0.037, 0.024, 0.02],
  [0.082, 0.0302, 0.029, 0.0185, 0.0175],
];
const TIP_BEND = 0.62; // the last joint of a finger goes along with its middle one, this much
const THUMB_LONG = [0.036, 0.031, 0.0255];
// how a hand is held. curl: [root, middle] turn of each finger; thumb: [out to the side, bent, brought across under the palm]; on: which
// part lies on the thing (tip: the end of the first finger; pad: the middle finger's soft side; knuckle: the front of a fist; palm)
const FORMS = {
  rest: { curl: [[0.3, 0.42], [0.38, 0.5], [0.46, 0.56], [0.54, 0.6]], thumb: [0.5, 0.3, 0.45] }, // prettier-ignore
  fist: { curl: [[1.36, 1.62], [1.42, 1.62], [1.46, 1.6], [1.5, 1.56]], thumb: [-0.05, 0.95, 1.25], on: "knuckle" }, // prettier-ignore
  loose: { curl: [[0.5, 0.6], [0.62, 0.7], [0.72, 0.75], [0.82, 0.8]], thumb: [0.42, 0.45, 0.6], on: "pad" }, // prettier-ignore
  hook: { curl: [[0.62, 1.12], [0.66, 1.15], [0.7, 1.15], [0.76, 1.15]], thumb: [0.3, 0.5, 0.95], on: "hook" }, // prettier-ignore
  press: { curl: [[0.08, 0.14], [1.2, 1.5], [1.32, 1.52], [1.4, 1.5]], thumb: [0, 0.85, 1.2], on: "tip" }, // prettier-ignore
  flat: { curl: [[0.1, 0.07], [0.08, 0.06], [0.1, 0.07], [0.14, 0.1]], thumb: [0.62, 0.12, 0.12], on: "pad" }, // prettier-ignore
  take: { curl: [[0.72, 0.5], [0.7, 0.55], [0.78, 0.6], [0.88, 0.66]], thumb: [0.42, 0.3, 1.0], on: "pad" }, // prettier-ignore
  offer: { curl: [[0.22, 0.26], [0.2, 0.28], [0.24, 0.32], [0.32, 0.36]], thumb: [0.75, 0.2, 0.2], on: "palm" }, // prettier-ignore
  round: { curl: [[0.62, 0.72], [0.66, 0.74], [0.7, 0.78], [0.78, 0.8]], thumb: [0.42, 0.42, 1.25], on: "palm" }, // (round a cup) prettier-ignore
};
// what your own hands and sleeves look like; `ownLook` changes it. skin: a name of SKINS (12a), "rrggbb" or [r, g, b]; glove: null or a
// colour, open: its fingertips are bare; sleeve, cuff: null (as WEARS says, 08c) or a colour; build: how thick your arms and hands are (1);
// dirt: 0 clean to 1; mark: null, "band" (a cloth round the left palm), "scar" (across the back of the right hand)
const OWN = { skin: "you", glove: null, open: true, sleeve: null, cuff: null, build: 1, dirt: 0.6, mark: "band" };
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
// ---- how they are built: a few clean boxes each, every face flat; no curved light, so knuckles and gaps stay sharp ----
const OWN_BOX = { kind: "skin", wear: 0.2, seed: 0.37, solid: false, rim: 0 };
const ownBox = (m, x0, x1, y0, y1, z0, z1, c, turn) => m.box(x0, y0, z0, x1, y1, z1, c[0], { ...OWN_BOX, kind: c[1], turn });
// the colours of your hands and of one set of clothes, from OWN
function ownColours(w) {
  const rgb = c => (typeof c === "string" ? rgbHex(SKINS[c] || c) : typeof c === "number" ? PAL[c] : c),
    W = WEARS[w],
    skin = rgb(OWN.skin).map((v, i) => v * [0.8, 0.83, 0.88][i]),
    top = OWN.sleeve ? rgb(OWN.sleeve) : W.suit,
    dull = c => c.map(v => (v * 0.62 + ((c[0] + c[1] + c[2]) / 3) * 0.38) * 0.66), // (worn and greasy: never the colour of your skin)
    cuff = W.top !== "jersey" ? dull((OWN.cuff && rgb(OWN.cuff)) || W.acc || top) : tone(top, 1.25),
    hide = OWN.glove ? rgb(OWN.glove) : null,
    s = (r, g, b) => [[skin[0] * r, skin[1] * g, skin[2] * b], "skin"],
    glove = f => [tone(hide, f), "rubber"],
    bare = { base: s(1, 1, 1), back: s(1.07, 1.06, 1.05), low: s(0.88, 0.82, 0.8), gap: s(0.6, 0.49, 0.46), joint: s(1.0, 0.84, 0.78), nail: s(1.2, 1.22, 1.22), dirt: s(0.9, 0.86, 0.84) }, // prettier-ignore
    worn = hide && { base: glove(1), back: glove(1.14), low: glove(0.84), gap: glove(0.42), joint: glove(1.3), nail: glove(1), dirt: glove(0.72) }; // prettier-ignore
  return {
    palm: worn || bare,
    root: worn || bare,
    tip: worn && !OWN.open ? worn : bare,
    gloved: !!hide,
    top: [top, "cloth"],
    topL: [tone(top, 1.14), "cloth"],
    topS: [tone(top, 0.88), "cloth"],
    fold: [tone(top, 0.72), "cloth"],
    seam: [tone(top, 0.5), "cloth"],
    cuff: [cuff, "cloth"],
    cuffD: [tone(cuff, 0.72), "cloth"],
    cuffL: [tone(cuff, 1.2), "cloth"],
    dark: [tone(top, 0.22), "cloth"],
    patch: [W.patch ? tone(W.patch, 1.15) : tone(top, 0.75), "cloth"],
    band: [[0.42, 0.37, 0.3], "cloth"],
    bandD: [[0.3, 0.26, 0.21], "cloth"],
  };
}
// one part of finger i, l long, `n` which part (0 at the root, 2 the tip): a block, darker cloth of skin in the gaps between the fingers, and
// at the tip a narrower end with a nail
function fingerPart(m, i, n, l, s, K, b) {
  const w = [0.0183, 0.0176, 0.0166][n] * (i === 3 ? 0.91 : 1) * b,
    h = [0.0188, 0.0174, 0.0156][n] * (i === 3 ? 0.92 : 1) * b,
    back = -h * 0.28,
    end = n < 2 ? l + h * 0.2 : l,
    side = 0.0104;
  if (n < 2) ownBox(m, back, end, -h / 2, h / 2, -w / 2, w / 2, K.base);
  else {
    ownBox(m, back, l - 0.0045, -h / 2, h / 2, -w / 2, w / 2, K.base);
    ownBox(m, l - 0.0045, l, -h * 0.4, h * 0.3, -w * 0.38, w * 0.38, K.base);
    ownBox(m, l * 0.42, l - 0.0018, h * 0.3, h * 0.5 + 0.0007, -w * 0.31, w * 0.31, K.nail);
  }
  ownBox(m, back, end, -h / 2 - 0.0006, -h * 0.2, -w * 0.42, w * 0.42, K.low); // its soft side
  if (n) ownBox(m, back * 0.9, h * 0.2, 0, h / 2 + 0.0006, -w * 0.36, w * 0.36, K.joint); // the skin over the joint
  // the gap to the next one: never a hole you can look through
  const z0 = i > 0 ? -side : 0,
    z1 = i < 3 ? side : 0;
  if (n < 2) ownBox(m, back, l, -h * 0.34, h * 0.3, Math.min(z0 * s, z1 * s), Math.max(z0 * s, z1 * s), K.gap);
}
function thumbPart(m, n, l, s, K, b) {
  const w = [0.0245, 0.0208, 0.0198][n] * b,
    h = [0.0235, 0.0192, 0.017][n] * b,
    back = n ? -h * 0.28 : -0.01;
  if (n < 2) ownBox(m, back, l + h * 0.2, -h / 2, h / 2, -w / 2, w / 2, K.base);
  else {
    ownBox(m, back, l - 0.005, -h / 2, h / 2, -w / 2, w / 2, K.base);
    ownBox(m, l - 0.005, l, -h * 0.4, h * 0.3, -w * 0.36, w * 0.36, K.base);
    ownBox(m, l * 0.4, l - 0.002, h * 0.3, h / 2 + 0.0008, -w * 0.33, w * 0.33, K.nail);
  }
  if (n) ownBox(m, back * 0.9, h * 0.22, 0, h / 2 + 0.0006, -w * 0.36, w * 0.36, K.joint);
}
// the palm: narrow at the wrist, fuller to the knuckles; the ball of the thumb and the heel of the hand below
function palmBuild(m, C, s, b) {
  const K = C.palm,
    p = (x0, x1, y0, y1, z0, z1, c) => ownBox(m, x0, x1, y0 * b, y1 * b, Math.min(z0 * s, z1 * s), Math.max(z0 * s, z1 * s), c);
  p(-0.03, 0.02, -0.0145, 0.0125, -0.0265, 0.0265, C.tip.base); // the wrist
  p(-0.03, 0.012, -0.011, 0.0095, -0.0295, 0.0295, C.tip.base);
  p(0.006, 0.05, -0.0135, 0.0115, -0.0345, 0.0355, K.base);
  p(0.034, 0.079, -0.0135, 0.0108, -0.0405, 0.0392, K.base);
  p(0.018, 0.074, 0.0105, 0.0138, -0.028, 0.026, K.back); // its back, a step higher
  p(0.074, 0.087, -0.0125, 0.0072, -0.0395, 0.0285, K.gap); // between the roots of the fingers it is dark
  for (let i = 0; i < 4; i++) {
    const [x, z] = FINGERS[i],
      w = i === 3 ? 0.0084 : 0.0092;
    p(x - 0.028, x + 0.002, 0, 0.0128, z - w + 0.0006, z + w - 0.0006, K.back); // a ridge to each knuckle
    p(x - 0.0135, x + 0.0015, 0.006, 0.0152, z - w * 0.86, z + w * 0.86, K.joint);
    if (i) p(0.062, 0.0865, 0.0095, 0.0122, z - 0.0113, z - 0.0093, K.gap); // the hollow between two knuckles
    p(x - 0.02, x + 0.004, -0.0165, -0.006, z - w, z + w, K.low); // the pads under the fingers
  }
  p(0.006, 0.054, -0.0235, -0.011, -0.037, -0.003, K.low); // the ball of the thumb
  p(0.004, 0.06, -0.0205, -0.011, 0.004, 0.0355, K.low); // the heel
  p(0.03, 0.066, -0.012, 0.0055, -0.0455, -0.038, K.base); // the skin between thumb and finger
  if (OWN.dirt > 0.2) {
    p(0.03, 0.041, 0.0135, 0.0142, 0.006, 0.02, K.dirt);
    p(0.041, 0.049, 0.0135, 0.0142, 0.012, 0.024, K.dirt);
    p(0.052, 0.058, 0.0135, 0.0142, -0.022, -0.01, K.dirt);
    p(0.012, 0.02, 0.0112, 0.0119, -0.02, -0.004, K.dirt);
  }
  if (C.gloved) (p(-0.012, 0.008, -0.0165, 0.0145, -0.032, 0.032, C.palm.joint), p(-0.0005, 0.0045, 0.0145, 0.0157, -0.012, 0.012, C.palm.gap)); // prettier-ignore
  else if (OWN.mark === "band" && s < 0) for (let i = 0; i < 3; i++) p(0.026 + i * 0.0125, 0.0385 + i * 0.0125, -0.0245 + i * 0.002, 0.0152 + (i & 1) * 0.0008, -0.0372 - i * 0.002, 0.0372 + i * 0.0014, i & 1 ? C.bandD : C.band); // prettier-ignore
  else if (OWN.mark === "scar" && s > 0) for (let i = 0; i < 4; i++) p(0.03 + i * 0.009, 0.041 + i * 0.009, 0.0135, 0.0145, -0.018 + i * 0.007, -0.0145 + i * 0.007, K.nail); // prettier-ignore
}
// a length of sleeve from x0 to x1 along the bone, carved from small voxels as everybody's clothes are (12a). R: [[at, radius], ...].
// Cloth lies in folds that run askew round the arm, deep near the elbow; `look(x, a)` may name another colour for a spot
function sleeveBuild(m, x0, x1, R, C, seed, b, look, v = 0.0122) {
  const step = v * 3, // (a fold is three voxels long, so that few boxes will do)
    g = wholes(0.066 * b, v);
  m.bend = 0.75;
  voxels(m, v, x0, -g, -g, x0 + wholes(x1 - x0, v), g, g, (x, y, z) => {
    const a = Math.atan2(z, y),
      own = look && look(x, a);
    x = x0 + (Math.floor((x - x0) / step + (Math.floor((a / Math.PI) * 4) & 1) * 0.34) + 0.5) * step;
    const f = Math.sin(x * 88 + Math.sin(a + seed) * 1.7 + seed) + 0.5 * Math.sin(x * 41 - a * 2 + seed * 2),
      r = (prof(R, x) + f * 0.0024) * b;
    if (!oval(y, z, r, r, 2.2)) return null;
    return own || (f < -1.05 ? "fold" : f > 0.95 ? "topL" : blotch(x + seed, y * 0.6, z * 0.6) < 0.1 ? "topS" : "top");
  }, C, [0, 0, 0, ARM.fore, 0, 0]); // prettier-ignore
}
function foreBuild(m, C, w, s, b) {
  const day = WEARS[w].top !== "jersey",
    R = day ? [[-0.05, 0.05], [0.02, 0.0495], [0.1, 0.046], [0.17, 0.0395], [0.205, 0.0365]] : [[-0.05, 0.044], [0.04, 0.0445], [0.12, 0.039], [0.21, 0.0335]], // prettier-ignore
    r = (day ? CUFF.top + 0.0015 : 0.037) * b,
    line = [0, 0, 0, ARM.fore, 0, 0],
    v = 0.009,
    ring = (x0, x1, r, name) => voxels(m, v, x0, -0.045 * b, -0.045 * b, x1, 0.045 * b, 0.045 * b, (x, y, z) => (oval(y, z, r, r, 2.4) ? name : null), C, line); // prettier-ignore
  // a sewn-on patch by the left elbow
  sleeveBuild(m, -0.043, 0.206, R, C, s * 1.3 + 2, b, day && s < 0 ? (x, a) => (x > 0.06 && x < 0.128 && Math.abs(a - 0.35) < 0.62 ? (x < 0.072 || x > 0.116 || Math.abs(a - 0.35) > 0.42 ? "seam" : "patch") : null) : null); // prettier-ignore
  ring(0.204, 0.213, r, "cuffD");
  ring(0.213, 0.24, r, "cuff");
  ring(0.24, 0.249, r, "cuffL");
  ownBox(m, 0.249, 0.2505, -r * 0.78, r * 0.78, -r * 0.78, r * 0.78, C.dark); // the shade inside it
  if (!day) return;
  ownBox(m, 0.215, 0.238, r * 0.9, r + 0.0022, -0.0075, 0.0075, C.cuffD); // its strap and button
  ownBox(m, 0.223, 0.23, r, r + 0.004, -0.0035, 0.0035, [[0.46, 0.41, 0.33], "steel"]);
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
      names = ["palm", "t0", "t1", "t2"];
    for (const w in WEARS) names.push("up:" + w, "fore:" + w);
    for (let i = 0; i < 4; i++) names.push("a" + i, "b" + i, "c" + i);
    for (const n of names) add(n);
    handsShape(parts, s);
    const frames = {};
    for (const name in parts) ((frames[name.split(":")[0]] ||= frameKept()), (parts[name].frame = frames[name.split(":")[0]]), (parts[name].wear = name.split(":")[1] || ""));
    HANDS.arms[s] = { s, parts, list: Object.values(parts), frames, k: 0, speed: 0, goal: null, from: null, last: poseKept(), has: false, short: 0 };
  }
  return all;
}
// the boxes of one arm's parts, from OWN
function handsShape(parts, s) {
  const b = OWN.build;
  let C;
  for (const n in parts) parts[n].list.length = 0;
  for (const w in WEARS) {
    C = ownColours(w);
    sleeveBuild(parts["up:" + w], -0.02, ARM.up + 0.02, [[0, 0.056], [0.15, 0.053], [0.3, 0.05]], C, s + 4, b, null, 0.0165);
    foreBuild(parts["fore:" + w], C, w, s, b);
  }
  palmBuild(parts.palm, C, s, 0.5 + b * 0.5);
  for (let i = 0; i < 4; i++) for (let n = 0; n < 3; n++) fingerPart(parts["abc"[n] + i], i, n, FINGERS[i][2 + n], s, n ? C.tip : C.root, 0.6 + b * 0.4); // prettier-ignore
  for (let n = 0; n < 3; n++) thumbPart(parts["t" + n], n, THUMB_LONG[n], s, n < 2 ? C.root : C.tip, 0.6 + b * 0.4);
}
// change how your own hands and sleeves look (see OWN), at once: ownLook({ skin: "6f4a3c", sleeve: [0.3, 0.2, 0.2], glove: null }).
// Your body's clothes and skin (08c) go along, unless `body` is false (that part is slow: a third of a second or so)
function ownLook(o = {}, body = true) {
  Object.assign(OWN, o);
  const D = WEARS.day,
    rgb = c => (typeof c === "string" ? rgbHex(SKINS[c] || c) : c);
  if (o.skin && o.skin !== "you") SKINS.you = SKINS[o.skin] || (typeof o.skin === "string" ? o.skin : o.skin.map(v => Math.round(v * 255).toString(16).padStart(2, "0")).join("")); // prettier-ignore
  OWN.skin = "you"; // (SKINS.you is your skin, for hands, neck and feet)
  if (o.sleeve) D.suit = rgb(o.sleeve);
  if (o.cuff) D.acc = rgb(o.cuff);
  for (const s of [-1, 1]) {
    const h = HANDS.arms[s];
    if (!h) continue;
    handsShape(h.parts, s);
    for (const m of h.list) m.gpu = null; // (06-draw packs them again at the next picture)
  }
  if (body) selfShape();
  return OWN;
}
const F4 = [0, 1, 2, 3].map(i => ["a" + i, "b" + i, "c" + i]),
  THUMB = frameKept();
// the frames of a hand's parts, from the frame of its palm and how its fingers are turned; written into `out`
function handParts(out, f, s, curl, thumb) {
  frameTo(out.palm, f);
  for (let i = 0; i < 4; i++) {
    const [x, z, la, lb] = FINGERS[i],
      a = out[F4[i][0]],
      b = out[F4[i][1]],
      fan = (i - 1.35) * 0.055 * s * clamp(1 - curl[i][0], 0, 1); // open fingers spread a little
    handBend(a, f, x, 0.0005, z * s, curl[i][0]);
    for (let j = 0; j < 3; j++) ((HT3[j] = a.x[j]), (a.x[j] += a.z[j] * fan), (a.z[j] -= HT3[j] * fan));
    handBend(b, a, la, 0, 0, curl[i][1]);
    handBend(out[F4[i][2]], b, lb, 0, 0, curl[i][1] * TIP_BEND);
  }
  // the thumb starts low at the wrist on its own side. It is turned over a little, so that it bends across the palm, not down
  const c = Math.cos(thumb[0]),
    q = Math.sin(thumb[0]) * -s,
    d = thumb[2] || 0,
    cd = Math.cos(d),
    sd = Math.sin(d),
    r = 0.75 + d * 0.35,
    cr = Math.cos(r),
    sr = Math.sin(r) * -s,
    T = THUMB;
  for (let i = 0; i < 3; i++) {
    T.p[i] = f.p[i] + f.x[i] * 0.02 - f.y[i] * 0.0075 - f.z[i] * 0.0285 * s;
    T.x[i] = (f.x[i] * c + f.z[i] * q) * (0.55 + 0.45 * cd) - f.y[i] * sd * 0.8;
    T.y[i] = f.y[i] * cr + f.z[i] * sr;
  }
  vunitIn(T.x);
  const k = T.x[0] * T.y[0] + T.x[1] * T.y[1] + T.x[2] * T.y[2];
  for (let i = 0; i < 3; i++) T.y[i] -= T.x[i] * k;
  vunitIn(T.y);
  T.z[0] = T.x[1] * T.y[2] - T.x[2] * T.y[1];
  T.z[1] = T.x[2] * T.y[0] - T.x[0] * T.y[2];
  T.z[2] = T.x[0] * T.y[1] - T.x[1] * T.y[0];
  handBend(out.t0, T, 0, 0, 0, 0);
  handBend(out.t1, out.t0, THUMB_LONG[0], 0, 0, 0.1 + thumb[1] * 0.75);
  handBend(out.t2, out.t1, THUMB_LONG[1], 0, 0, thumb[1] * 0.8);
  return out;
}
const HT3 = [0, 0, 0];
function vunitIn(a) {
  const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1;
  a[0] /= l;
  a[1] /= l;
  a[2] /= l;
}
// the point of a held hand that lies on the thing, in the palm's own axes (worked out once for each way of holding)
function handSpot(form, s) {
  const F = FORMS[form],
    out = {};
  for (const n of ["palm", "t0", "t1", "t2", ...F4.flat()]) out[n] = frameKept();
  const p = handParts(out, frameKept(), s, F.curl, F.thumb);
  if (F.on === "tip") return [...handPut(p.c0, FINGERS[0][4], -ARM.thick * 0.2, 0)];
  if (F.on === "hook") return [...handPut(p.b1, FINGERS[1][3] * 0.55, -ARM.thick * 1.05, 0)]; // (the bar lies in the bend of the fingers)
  if (F.on === "pad") {
    // under the middle finger, as low as the lowest finger comes, so none goes into the thing
    const low = [0, 1, 2, 3].map(i => handPut(p["c" + i], FINGERS[i][4], -ARM.thick / 2, 0)[1]),
      at = handPut(p.c1, FINGERS[1][4] * 0.5, 0, 0);
    return [at[0], Math.min(...low), at[2]];
  }
  if (F.on === "knuckle") return [...handPut(p.a1, 0.012, ARM.thick / 2, 0)];
  return [0.055, -0.0225, 0];
}
// how a hand is held: the frame of its palm, the turns of its fingers and thumb. Kept ones, and copying into them
const poseKept = () => ({ f: frameKept(), curl: [[0, 0], [0, 0], [0, 0], [0, 0]], thumb: [0, 0, 0] }); // prettier-ignore
function poseMix(o, a, b, k) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.curl[i][j] = lerp(a.curl[i][j], b.curl[i][j], k);
  for (let j = 0; j < 3; j++) o.thumb[j] = lerp(a.thumb[j] || 0, b.thumb[j] || 0, k);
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
      const hook = F.on === "hook"; // (round an upright bar: the thumb up, the back of the hand to the outside)
      f = handFrame(at, vec.mix(to, vec.scale(n, -1), hook ? 0.6 : F.on === "knuckle" ? 0.75 : 0.45), hook ? vecOf(-q * s, 0.45, c * s) : vecOf(0, 1, 0));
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
    fwd = Math.min(0.02 + swing * 0.1 * walk + run * (0.33 + swing * 0.1), HANDS.room ?? 9),
    side = 0.2 - run * 0.06 - run * swing * 0.03,
    down = 0.72 - run * (0.36 + swing * 0.05) - Math.abs(swing) * 0.02 * walk,
    p = vecOf(cam.eye[0] + D[0] * down + c * fwd - q * side * s, cam.eye[1] + D[1] * down, cam.eye[2] + D[2] * down + q * fwd + c * side * s),
    bed = Math.max(handBed(), handOver(p[0], p[2])),
    out = 0.18 * run * s,
    ahead = lerp(0.24, 0.86, run),
    hang = vecOf(c * ahead + q * out, lerp(-1, 0.42, run), q * ahead - c * out),
    x = bed ? vec.mix(hang, vecOf(c, 0, q), bed) : hang,
    turn = 1.1 * (1 - run),
    back = bed ? vec.mix(vecOf(-q * s, 0, c * s), vecOf(0, 1, 0), bed) : vecOf(c * turn - q * s, 0.25 * run, q * turn + c * s), // the back of the hand looks out to the side, and ahead while it hangs
    A = FORMS.rest,
    B = FORMS.fist;
  if (bed) p[1] = Math.max(p[1], lerp(0, b.pose.bed + 0.085, bed));
  frameTo(o.f, handFrame(p, x, back));
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) o.curl[i][j] = lerp(A.curl[i][j], B.curl[i][j], run);
  for (let j = 0; j < 3; j++) o.thumb[j] = lerp(A.thumb[j], B.thumb[j], run);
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
// which way the elbow should lie from the middle of the arm for a straight wrist: behind the hand, as long as that is a place for an elbow
function handStraight(sh, f) {
  const v = vecOf(0, 0, 0);
  for (let i = 0; i < 3; i++) v[i] = (f.p[i] - f.x[i] * ARM.fore - (sh[i] + f.p[i]) / 2) * 5;
  v[1] = Math.min(v[1], 0.12);
  return v;
}
const WRIST_EASE = 0.5; // radians
// swing the elbow round the wrist until the wrist is bent no more than WRIST_EASE; the elbow stays under `top`
function handEase(el, f, top, k) {
  const d = vec.unit(vec.sub(f.p, el)),
    c = clamp(vec.dot(d, f.x), -1, 1),
    a = Math.acos(c);
  if (a <= WRIST_EASE || k <= 0) return;
  // (turn d towards the hand's way by what is too much)
  const t = (a - WRIST_EASE) * k,
    side = vec.unit(vec.add(f.x, d, -c)),
    e = vec.add(vec.scale(d, Math.cos(t)), side, Math.sin(t));
  for (let i = 0; i < 3; i++) el[i] = f.p[i] - e[i] * ARM.fore;
  if (el[1] > top && f.p[1] < top + 0.1) {
    el[1] = top;
    const g = vec.unit(vec.sub(f.p, el));
    for (let i = 0; i < 3; i++) el[i] = f.p[i] - g[i] * ARM.fore;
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
      el = handElbow(sh, pose.f.p, vec.add(pole, handStraight(sh, pose.f), 1.6 * (1 - bed)));
    // no wrist bends further than a real one does at ease: past that the elbow gives way, and the shoulder, which you never see, with it
    handEase(el, pose.f, cam.eye[1] - 0.17, 1 - bed);
    vecTo(sh, vec.add(el, vec.unit(vec.sub(sh, el)), ARM.up));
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
    m = h.parts[{ tip: "c0", hook: "c1", pad: "c1", knuckle: "a1", palm: "palm" }[on]];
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

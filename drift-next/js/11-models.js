// ===== models: furniture and clutter. A model stands on y 0 with its back at z 0 and its front looking along +z, x across its middle =====
// the voxel models brought over, by name (their data stands at the end of this file)
const BROUGHT = {};
// how a model turns when it stands with its back to a wall of that side (see wallFace): local (x, z) to the place's
const FACING = { N: (x, z) => [x, z], S: (x, z) => [-x, -z], W: (x, z) => [z, -x], E: (x, z) => [-z, x] };
// put a model in a room (or in a Mover, round its zero). (x, y, z): where the middle of its back foot goes. o: yaw (radians, on top of the
// side), solid, scale, plus what the model itself reads
function modelAt(room, name, x, y, z, side = "N", o = {}) {
  const t = FACING[side],
    k = o.scale || 1,
    kx = o.flip ? -k : k, // flip: left and right changed over
    put = (x0, y0, z0, x1, y1, z1, c, p = {}) => {
      const a = t(x0 * kx, z0 * k),
        b = t(x1 * kx, z1 * k),
        q = { ...p };
      if (c === BLACK && q.rim === undefined) q.rim = 0;
      if (o.solid === false) q.solid = false;
      if (p.turn) {
        const f = o.flip ? -1 : 1,
          v = t(p.turn[0], p.turn[2] * f);
        q.turn = [v[0], p.turn[1] * f, v[1]];
        if (p.pivot) {
          const w = t(p.pivot[0] * kx, p.pivot[2] * k);
          q.pivot = [x + w[0], y + p.pivot[1] * k, z + w[1]];
        }
      } else if (o.yaw) Object.assign(q, { turn: [0, o.yaw, 0], pivot: [x, y, z] });
      return room.box(x + a[0], y + y0 * k, z + a[1], x + b[0], y + y1 * k, z + b[1], c, q);
    };
  if (MODELS[name]) return MODELS[name](put, o);
  const m = BROUGHT[name];
  if (!m) throw new Error("no model " + name);
  if (!m.list) m.list = m.b.split(" ").map(q => q.split(".").map(v => parseInt(v, 36)));
  const s = m.s,
    w = (m.size[0] * s) / 2;
  for (const [a, b, c, d, e, f, col] of m.list)
    put(a * s - w, b * s, c * s, d * s - w, e * s, f * s, OLD_PAINT[col] || BROUGHT_GLOW[col], { solid: o.solid ?? true, kind: m.kind, ...(OLD_PAINT[col] ? {} : { glow: 0.05, lampless: true }) }); // prettier-ignore
}
// the first game's paints, a little dirtier; and what glowed in it
const OLD_PAINT = PAL.map(c => {
  const l = (c[0] + c[1] + c[2]) / 3;
  return c.map(v => (l + (v - l) * 0.85) * 0.86);
});
OLD_PAINT[27] = [0.58, 0.37, 0.17]; // (a label)
const BROUGHT_GLOW = { 19: [1, 0.6, 0.25], 20: [1, 0.75, 0.4], 23: [0.3, 0.6, 0.65], 24: [0.35, 0.45, 0.8], 26: [0.4, 0.8, 0.8] };
const CLOTHS = { teal: [0.16, 0.36, 0.4], rust: [0.52, 0.25, 0.17], grey: [0.36, 0.37, 0.44], sand: [0.6, 0.52, 0.4], night: [0.15, 0.18, 0.32], moss: [0.27, 0.36, 0.24], wine: [0.4, 0.15, 0.2] }; // prettier-ignore
const PAPER = [0.72, 0.68, 0.58],
  WHITE = [0.68, 0.7, 0.72],
  TINNY = [0.5, 0.5, 0.55];
const C = { kind: "cloth" },
  LOOSE = { solid: false },
  LCLOTH = { kind: "cloth", solid: false };
// a flat round thing of radius r with its middle at (x, z), from y0 to y1: one square in the middle and thin slices on its four sides, so
// its edge reads round and few seams cross it
function disc(m, x, z, r, y0, y1, c, o = {}) {
  const e = r * Math.SQRT1_2,
    n = Math.max(6, Math.round((e * 2) / 0.022)),
    p = { ...o, solid: false, rim: 0 },
    at = i => -e + (2 * e * i) / n;
  m(x - e, y0, z - e, x + e, y1, z + e, c, { ...o, rim: 0 });
  for (let i = 0; i < n; i++) {
    const [a, b] = [at(i), at(i + 1)],
      h = Math.sqrt(r * r - ((a + b) / 2) ** 2);
    for (const s of [-1, 1]) {
      m(x + a, y0, z + s * e, x + b, y1, z + s * h, c, p);
      m(x + s * e, y0, z + a, x + s * h, y1, z + b, c, p);
    }
  }
}
// models by name: (put, o) lays the boxes. Heights are for real bodies: seats 0.45, tables 0.74, mattress 0.48
const MODELS = {
  // a berth's bed: 0.95 wide (x), 2.02 long (z), its head at the back. The mattress top is at 0.48. o: cloth, bare, made, noMattress
  bed(m, o) {
    const c = CLOTHS[o.cloth || "teal"],
      f = [0.3, 0.31, 0.38];
    for (const x of [-0.455, 0.395]) for (const z of [0.02, 0.98, 1.94]) m(x, 0, z, x + 0.06, 0.3, z + 0.06, 15); // legs
    m(-0.475, 0.264, 0, -0.43, 0.38, 2.02, f, { wear: 0.9 });
    m(0.43, 0.264, 0, 0.475, 0.38, 2.02, f, { wear: 0.9 });
    m(-0.43, 0.26, 0, 0.43, 0.38, 0.05, f);
    m(-0.43, 0.26, 1.97, 0.43, 0.38, 2.02, f, { wear: 0.9 });
    const low = o.thin ? 0.4 : 0.33; // (o.thin: a mattress worn to a hand's width, on slats set higher)
    for (let z = 0.16; z < 1.9; z += 0.22) m(-0.43, low - 0.03, z, 0.43, low, z + 0.07, 15); // slats
    for (const x of [-0.475, 0.435]) m(x, 0.38, 0, x + 0.04, 0.83, 0.04, f); // the head end
    m(-0.48, 0.82, -0.004, 0.48, 0.86, 0.045, f, { wear: 1 });
    m(-0.435, 0.5, 0.01, 0.435, 0.78, 0.03, [0.24, 0.25, 0.33], LOOSE);
    if (o.noMattress) return;
    m(-0.43, low, 0.05, 0.43, 0.48, 1.97, [0.47, 0.44, 0.4], C);
    for (const z of [0.5, 0.96, 1.42]) m(-0.432, 0.43, z, 0.432, 0.442, z + 0.02, [0.3, 0.28, 0.27], LCLOTH); // seams
    if (o.bare) return;
    // the pillow, pressed in the middle
    m(-0.3, 0.48, 0.09, 0.3, 0.545, 0.42, PAPER, LCLOTH);
    m(-0.27, 0.545, 0.12, 0.27, 0.563, 0.39, PAPER, LCLOTH);
    m(-0.14, 0.555, 0.17, 0.12, 0.568, 0.34, [0.6, 0.57, 0.5], LCLOTH);
    if (o.made) {
      m(-0.42, 0.475, 0.62, 0.42, 0.515, 1.96, c, LCLOTH);
      m(-0.462, 0.375, 0.66, -0.415, 0.505, 1.96, c, LCLOTH);
      m(0.415, 0.375, 0.7, 0.462, 0.505, 1.958, c, LCLOTH);
      m(-0.487, 0.2, 0.68, -0.46, 0.505, 1.94, c, LCLOTH);
      m(-0.424, 0.478, 0.58, 0.424, 0.528, 0.78, PAPER, LCLOTH);
    } else {
      // thrown back: a flat part at the foot, folds, a corner hanging over the free side
      m(-0.42, 0.475, 1.16, 0.42, 0.51, 1.96, c, LCLOTH);
      m(-0.462, 0.375, 1.18, -0.415, 0.505, 1.96, c, LCLOTH);
      m(0.415, 0.375, 1.17, 0.462, 0.505, 1.958, c, LCLOTH);
      m(-0.43, 0.475, 1.12, 0.43, 0.58, 1.3, c, LCLOTH);
      m(-0.4, 0.58, 1.15, 0.38, 0.61, 1.26, c, LCLOTH);
      m(-0.1, 0.51, 1.3, 0.44, 0.545, 1.52, c, LCLOTH);
      m(0.05, 0.48, 0.98, 0.42, 0.53, 1.13, c, LCLOTH);
      m(-0.36, 0.51, 1.62, 0.02, 0.53, 1.74, c, LCLOTH);
      m(-0.486, 0.16, 1.24, -0.455, 0.505, 1.78, c, LCLOTH);
      m(-0.5, 0.12, 1.36, -0.48, 0.44, 1.6, c, LCLOTH);
      if (o.mended)
        for (const [x, z, w, d, i] of [
          [0.1, 1.58, 0.24, 0.2, 0],
          [-0.3, 1.79, 0.2, 0.13, 1],
          [-0.06, 1.33, 0.17, 0.15, 2],
        ]) {
          // patches of other cloth, with their stitches
          const y = i === 2 ? 0.545 : 0.51;
          m(
            x,
            y - 0.03,
            z,
            x + w,
            y + 0.004,
            z + d,
            [CLOTHS.sand, CLOTHS.grey, CLOTHS.rust][i].map(q => q * 0.7),
            LCLOTH,
          );
          for (let q = 0.02; q < w - 0.01; q += 0.04)
            for (const e of [z - 0.008, z + d - 0.012])
              m(x + q, y - 0.02, e, x + q + 0.012, y + 0.0055, e + 0.02, [0.13, 0.17, 0.18], LCLOTH);
        }
    }
  },
  // a desk, 1.2 x 0.58, its top at 0.74: a drawer block on the right as you sit, a leg frame on the left, a panel at the back
  desk(m, o) {
    const w = [0.42, 0.3, 0.2],
      s = [0.27, 0.28, 0.35];
    m(-0.6, 0.705, 0, 0.6, 0.74, 0.58, w, { wear: 0.9, rim: 0.4 });
    m(-0.6, 0.69, 0.01, 0.6, 0.705, 0.57, 15);
    m(-0.6, 0.74, 0, 0.6, 0.78, 0.018, w, LOOSE); // the lip at the back
    m(0.2, 0.06, 0.03, 0.57, 0.69, 0.54, s, { wear: 0.8 });
    m(0.22, 0, 0.06, 0.55, 0.06, 0.5, 15);
    for (const [a, b] of [
      [0.09, 0.36],
      [0.38, 0.52],
      [0.54, 0.68],
    ]) {
      // prettier-ignore
      m(0.215, a, 0.54, 0.555, b, 0.556, [0.34, 0.34, 0.41], { solid: false, wear: 0.9 });
      m(0.33, (a + b) / 2 - 0.012, 0.556, 0.44, (a + b) / 2 + 0.012, 0.575, RIM, LOOSE);
    }
    if (!o.propped) for (const z of [0.03, 0.49]) m(-0.57, 0, z, -0.52, 0.69, z + 0.05, 15); // (o.propped: its legs are gone, crates stand there)
    m(-0.57, 0.06, 0.08, -0.52, 0.1, 0.49, 15);
    m(-0.52, 0.3, 0.03, 0.2, 0.68, 0.045, [0.2, 0.21, 0.28], LOOSE);
  },
  // a chair, seat at 0.45, 0.42 wide, 0.44 deep; you sit looking along +z, the back rest at z 0. o.c: its seat's paint
  chair(m, o) {
    const s = [0.33, 0.33, 0.4],
      c = o.c || [0.55, 0.28, 0.16];
    for (const x of [-0.2, 0.17]) {
      m(x, 0, 0.36, x + 0.03, 0.42, 0.39, s);
      m(x, 0, 0.03, x + 0.03, 0.86, 0.065, s, { wear: 0.9 });
      m(x + 0.005, 0.18, 0.05, x + 0.025, 0.2, 0.37, s, LOOSE);
    }
    m(-0.18, 0.2, 0.37, 0.18, 0.22, 0.385, s, LOOSE);
    m(-0.205, 0.415, 0.02, 0.205, 0.436, 0.435, s);
    m(-0.21, 0.435, 0.035, 0.21, 0.45, 0.44, c, { wear: 1, rim: 0.9 });
    m(-0.195, 0.62, 0.055, 0.195, 0.84, 0.078, c, { wear: 1 });
    for (const x of [-0.13, 0.11]) for (const y of [0.65, 0.79]) m(x, y, 0.078, x + 0.02, y + 0.02, 0.084, RIM, LOOSE);
  },
  // a stool, seat at 0.45, 0.34 across
  stool(m, o) {
    for (const x of [-0.15, 0.12]) for (const z of [0.02, 0.29]) m(x, 0, z, x + 0.03, 0.42, z + 0.03, 15);
    m(-0.12, 0.15, 0.03, 0.12, 0.17, 0.045, 15, LOOSE);
    m(-0.12, 0.15, 0.3, 0.12, 0.17, 0.315, 15, LOOSE);
    m(-0.17, 0.42, 0, 0.17, 0.45, 0.34, o.c || [0.5, 0.3, 0.19], { wear: 1 });
  },
  // the body of a locker, 0.6 wide, 0.52 deep, 1.92 high, open at the front (its door is a mover: lockerDoor). A shelf at 1.6, a rail at 1.52
  lockerBody(m, o) {
    const c = [0.25, 0.27, 0.36];
    m(-0.3, 0, 0, 0.3, 0.07, 0.5, 15);
    m(-0.3, 0.07, 0, -0.275, 1.92, 0.5, c, { wear: 0.8 });
    m(0.275, 0.07, 0, 0.3, 1.92, 0.5, c, { wear: 0.8 });
    m(-0.275, 1.895, 0, 0.275, 1.92, 0.5, c);
    m(-0.275, 0.07, 0, 0.275, 1.895, 0.02, [0.13, 0.14, 0.2], LOOSE);
    m(-0.275, 0.07, 0.02, 0.275, 0.09, 0.48, c);
    m(-0.275, 1.6, 0.02, 0.275, 1.62, 0.46, c, LOOSE);
    m(-0.275, 1.515, 0.24, 0.275, 1.535, 0.26, WORN, LOOSE);
    for (let y = 0.2; y < 1.7; y += 0.14) for (const x of [-0.302, 0.3]) m(x, y, 0.1, x + 0.002, y + 0.05, 0.36, BLACK, LOOSE);
  },
  // a shut locker, whole. o.n: its number
  locker(m, o) {
    MODELS.lockerBody(m, o);
    MODELS.lockerDoor((x0, y0, z0, x1, y1, z1, c, p) => m(x0 + 0.29, y0, z0 + 0.5, x1 + 0.29, y1, z1 + 0.5, c, p), {
      ...o,
      left: false,
    });
  },
  // its door, built from its hinge on the right (x 0) to x -0.58, z 0 to 0.03; the handle's middle at (-0.5, 1.05, 0.055)
  // (o.left: its hinge is on the left, it runs to x 0.58)
  lockerDoor(put, o) {
    const s = o.left ? -1 : 1,
      m = (x0, y0, z0, x1, y1, z1, c, p) => put(x0 * s, y0, z0, x1 * s, y1, z1, c, p);
    const c = o.c || [0.29, 0.31, 0.41];
    m(-0.58, 0.08, 0, 0, 1.9, 0.02, c, { wear: 0.9 });
    m(-0.58, 0.08, 0.02, -0.54, 1.9, 0.028, c, { solid: false, wear: 1 });
    m(-0.04, 0.08, 0.02, 0, 1.9, 0.028, c, { solid: false, wear: 1 });
    for (const v of [0.3, 1.55])
      for (let i = 0; i < 5; i++) m(-0.46, v + i * 0.045, 0.02, -0.12, v + i * 0.045 + 0.02, 0.027, BLACK, LOOSE);
    m(-0.525, 0.96, 0.02, -0.475, 1.14, 0.03, 15, LOOSE);
    for (const y of [0.98, 1.1]) m(-0.51, y, 0.03, -0.49, y + 0.02, 0.055, 13, LOOSE);
    m(-0.512, 0.97, 0.05, -0.488, 1.13, 0.068, 13, { solid: false, wear: 1 });
    m(-0.4, 1.3, 0.02, -0.18, 1.42, 0.026, [0.5, 0.5, 0.55], LOOSE);
    digits(put, o.n ?? 31, -0.29 * s, 1.32, 0.026, 0.08, 15, 1);
    for (const y of [0.3, 1.7]) m(-0.03, y, -0.01, 0.012, y + 0.1, 0.034, RIM, LOOSE);
  },
  // the runner's clothes on their hanger: built round the hook (y 0), 0.53 wide, looking along +z. A jacket hanging open over a pale
  // shirt: sloping shoulders, a stand-up collar, sleeves as the ones you wear later (WEARS in 08c); the trousers hang under it
  clothes(m, o) {
    const c = [0.27, 0.275, 0.36], // (the same cloths as WEARS.day in 08c, a little lighter: they hang in the dark)
      d = [0.17, 0.175, 0.24],
      e = [0.6, 0.34, 0.17],
      t = [0.32, 0.245, 0.2],
      under = [0.55, 0.51, 0.43];
    m(-0.008, -0.05, -0.008, 0.008, 0.02, 0.008, 13, LOOSE);
    m(-0.15, -0.085, -0.01, 0.15, -0.065, 0.01, 13, LOOSE);
    m(-0.2, -0.6, -0.055, 0.2, -0.13, -0.01, d, LCLOTH); // the jacket's back and lining
    m(-0.085, -0.57, -0.01, 0.085, -0.1, 0.025, under, LCLOTH); // the shirt
    m(-0.006, -0.56, 0.025, 0.006, -0.12, 0.028, [0.5, 0.46, 0.38], LCLOTH);
    m(-0.06, -0.1, -0.02, 0.06, -0.075, 0.022, under, LCLOTH);
    for (const s of [-1, 1]) {
      m(s * 0.062, -0.59, -0.012, s * 0.203, -0.125, 0.046, c, LCLOTH); // a front
      m(s * 0.055, -0.62, -0.058, s * 0.206, -0.585, 0.05, d, LCLOTH); // the hem
      m(s * 0.05, -0.59, 0.044, s * 0.082, -0.1, 0.0525, d, LCLOTH); // the dark band along its edge
      m(s * 0.05, -0.135, -0.056, s * 0.225, -0.085, 0.047, c, { ...LCLOTH, turn: [0, 0, -s * 0.3] }); // a shoulder
      m(s * 0.055, -0.1, -0.05, s * 0.085, -0.03, 0.035, d, { ...LCLOTH, turn: [0, 0, -s * 0.15] }); // the collar's side
      const arm = { ...LCLOTH, turn: [0, 0, s * 0.05], pivot: [s * 0.23, -0.13, 0] };
      m(s * 0.207, -0.6, -0.045, s * 0.262, -0.125, 0.035, c, arm); // a sleeve
      m(s * 0.203, -0.655, -0.05, s * 0.266, -0.595, 0.04, e, arm); // its cuff
      m(s * 0.206, -0.36, -0.046, s * 0.263, -0.33, 0.037, d, arm); // a band at the elbow
      m(s * 0.09, -0.5, 0.045, s * 0.185, -0.4, 0.056, d, LCLOTH); // pockets
      m(s * 0.086, -0.42, 0.05, s * 0.189, -0.395, 0.061, c, LCLOTH);
      m(s * 0.012, -1.17, -0.04, s * 0.15, -0.6, 0.028, t, LCLOTH); // a trouser leg
      m(s * 0.03, -0.93, 0.025, s * 0.132, -0.8, 0.036, [0.26, 0.2, 0.17], LCLOTH); // its knee
      m(s * 0.008, -1.18, -0.044, s * 0.154, -1.14, 0.032, [0.26, 0.2, 0.17], LCLOTH);
    }
    m(-0.21, -0.615, -0.059, 0.21, -0.59, -0.056, d, LCLOTH);
    m(-0.058, -0.095, -0.058, 0.058, -0.034, -0.035, d, LCLOTH); // the collar's back
    m(0.1, -0.26, 0.044, 0.17, -0.225, 0.05, e, LCLOTH); // a tag on the chest
  },
  // a mender's things, on a crate's top 0.44 wide: a spool of thread, an awl, a boot with its sole half off (toe along +x)
  mending(m, o) {
    const l = [0.42, 0.25, 0.15],
      B = { kind: "rubber", solid: false };
    m(-0.2, 0, 0.02, -0.14, 0.008, 0.08, [0.45, 0.3, 0.18], LOOSE); // the spool
    m(-0.192, 0.008, 0.028, -0.148, 0.05, 0.072, [0.75, 0.6, 0.36], LCLOTH);
    m(-0.2, 0.05, 0.02, -0.14, 0.058, 0.08, [0.45, 0.3, 0.18], LOOSE);
    m(-0.19, 0, 0.2, -0.11, 0.024, 0.224, [0.6, 0.24, 0.14], { solid: false, turn: [0, 0.5, 0] }); // the awl
    m(-0.115, 0.009, 0.178, -0.035, 0.014, 0.183, 13, { solid: false, turn: [0, 0.5, 0] });
    m(-0.08, 0, 0.07, 0.2, 0.024, 0.165, [0.13, 0.12, 0.13], B); // the boot
    m(-0.075, 0.024, 0.074, 0.19, 0.095, 0.161, l, B);
    m(-0.075, 0.095, 0.074, 0.045, 0.27, 0.161, l, B);
    m(-0.079, 0.235, 0.07, 0.049, 0.255, 0.165, [0.3, 0.17, 0.11], B);
    m(-0.055, 0.2705, 0.09, 0.025, 0.272, 0.145, BLACK, LOOSE);
    for (let i = 0; i < 4; i++) m(0.052 + i * 0.026, 0.095, 0.1, 0.06 + i * 0.026, 0.101, 0.135, PAPER, LOOSE); // its laces
  },
  // a hand lamp on its hook, hung from the wall (the hook at y 0): a last cell, a cage, a weak bulb. Its light hangs at (0, -0.2, 0.09)
  handLamp(m, o) {
    m(-0.02, -0.03, 0, 0.02, 0.04, 0.012, 13, LOOSE);
    m(-0.006, -0.004, 0.012, 0.006, 0.008, 0.1, 13, LOOSE);
    m(-0.006, 0.008, 0.088, 0.006, 0.03, 0.1, 13, LOOSE);
    for (const s of [-1, 1]) m(s * 0.036, -0.13, 0.085, s * 0.044, -0.012, 0.095, 13, LOOSE); // the handle
    m(-0.044, -0.014, 0.084, 0.044, -0.004, 0.096, 13, LOOSE);
    m(-0.05, -0.16, 0.04, 0.05, -0.13, 0.14, [0.5, 0.3, 0.16], { solid: false, wear: 1 });
    for (const [x, z] of [[-0.04, 0.05], [0.034, 0.05], [-0.04, 0.124], [0.034, 0.124]]) m(x, -0.25, z, x + 0.006, -0.16, z + 0.006, 13, LOOSE); // prettier-ignore
    m(-0.05, -0.33, 0.04, 0.05, -0.25, 0.14, [0.3, 0.32, 0.36], { solid: false, wear: 1 });
    return m(-0.022, -0.235, 0.068, 0.022, -0.165, 0.112, [1, 0.66, 0.34], { glow: 0.35, solid: false });
  },
  // a pair of boots, toes along +z
  boots(m, o) {
    const c = o.c || [0.2, 0.17, 0.17];
    for (const s of [-1, 1]) {
      const x = s * 0.075,
        z = s > 0 ? 0 : (o.off ?? 0.05);
      m(x - 0.05, 0, z, x + 0.05, 0.03, z + 0.28, BLACK, { kind: "rubber", solid: false });
      m(x - 0.046, 0.03, z + 0.005, x + 0.046, 0.1, z + 0.27, c, { kind: "rubber", solid: false });
      m(x - 0.046, 0.1, z + 0.005, x + 0.046, 0.26, z + 0.12, c, { kind: "rubber", solid: false });
      m(x - 0.03, 0.262, z + 0.02, x + 0.03, 0.264, z + 0.1, BLACK, LOOSE);
      m(x - 0.05, 0.225, z, x + 0.05, 0.245, z + 0.125, RIM, LOOSE);
    }
  },
  // a wall shelf, 0.9 long, 0.22 deep, on two brackets; its top at y 0. o.things: what stands on it (books, tins, empty)
  shelf(m, o) {
    const w = o.w || 0.9;
    m(-w / 2, -0.03, 0, w / 2, 0, 0.22, [0.4, 0.29, 0.2], { solid: false, wear: 0.9 });
    for (const x of [-w / 2 + 0.1, w / 2 - 0.12]) {
      m(x - 0.003, -0.185, 0, x + 0.023, -0.029, 0.021, 15, LOOSE);
      m(x + 0.001, -0.055, 0.015, x + 0.019, -0.029, 0.18, 15, LOOSE);
      m(x + 0.002, -0.11, 0.015, x + 0.018, -0.05, 0.08, 15, LOOSE);
    }
    if (o.things === "empty") return;
    let x = -w / 2 + 0.05;
    const seed = o.seed || 1,
      paints = Object.values(CLOTHS);
    for (let i = 0; x < w / 2 - 0.1; i++) {
      const r = hash(seed * 3 + i),
        q = hash(seed + i * 7);
      if (o.things === "tins" || r > 0.72) {
        m(x, 0, 0.05, x + 0.085, 0.09 + 0.05 * q, 0.14, TINNY, LOOSE);
        m(x - 0.002, 0.03, 0.048, x + 0.087, 0.03 + 0.045 + 0.02 * q, 0.142, paints[Math.floor(q * 7)], LOOSE);
        x += 0.11 + r * 0.06;
      } else {
        const t = 0.022 + 0.03 * q;
        m(x, 0, 0.03, x + t, 0.17 + 0.06 * r, 0.17, paints[Math.floor(q * 97) % 7], LCLOTH);
        m(x - 0.0005, 0.04, 0.17, x + t + 0.0005, 0.05, 0.172, RIM, LOOSE);
        x += t + 0.003;
      }
    }
  },
  // a lamp on a jointed arm that stands on a desk: foot, two arms, a hood looking down at the front; its glass at (0, 0.36, 0.2)
  deskLamp(m, o) {
    m(-0.07, 0, 0.01, 0.07, 0.02, 0.13, 15, LOOSE);
    m(-0.012, 0.02, 0.05, 0.012, 0.3, 0.074, WORN, LOOSE);
    m(-0.018, 0.28, 0.045, 0.018, 0.32, 0.08, RIM, LOOSE);
    m(-0.01, 0.3, 0.07, 0.01, 0.42, 0.09, WORN, LOOSE);
    m(-0.009, 0.4, 0.075, 0.009, 0.419, 0.2, WORN, LOOSE);
    m(-0.075, 0.37, 0.13, 0.075, 0.41, 0.27, o.c || [0.62, 0.3, 0.15], { solid: false, wear: 1 });
    return m(
      -0.055,
      0.36,
      0.15,
      0.055,
      0.37,
      0.25,
      o.dead ? [0.2, 0.2, 0.22] : [1, 0.85, 0.6],
      o.dead ? LOOSE : { glow: 0.3, solid: false },
    );
  },
  // a tin cup with an ear, 8 cm across
  mug(m, o) {
    const c = o.c || TINNY;
    m(-0.04, 0, 0.006, 0.04, 0.0895, 0.074, c, LOOSE);
    m(-0.034, 0.001, 0, 0.034, 0.0875, 0.08, c, LOOSE);
    m(-0.03, 0.0901, 0.01, 0.03, 0.0915, 0.07, [0.12, 0.07, 0.05], { solid: false, rim: 0 });
    m(0.04, 0.02, 0.035, 0.062, 0.03, 0.047, c, LOOSE);
    m(0.04, 0.065, 0.035, 0.062, 0.075, 0.047, c, LOOSE);
    m(0.055, 0.03, 0.035, 0.064, 0.065, 0.047, c, LOOSE);
  },
  // a bottle. o.c its glass
  bottle(m, o) {
    const c = o.c || [0.2, 0.36, 0.3];
    m(-0.035, 0, 0, 0.035, 0.17, 0.07, c, { kind: "rubber", solid: false });
    m(-0.022, 0.17, 0.013, 0.022, 0.2, 0.057, c, { kind: "rubber", solid: false });
    m(-0.013, 0.2, 0.022, 0.013, 0.26, 0.048, c, { kind: "rubber", solid: false });
    m(-0.036, 0.05, -0.001, 0.036, 0.12, 0.071, PAPER, LCLOTH);
  },
  // a small receiver: a case, a cloth field, two dials, a needle of light
  radio(m, o) {
    m(-0.15, 0.01, 0, 0.15, 0.18, 0.1, [0.42, 0.25, 0.17], { solid: false, wear: 1 });
    m(-0.13, 0.03, 0.1, 0.02, 0.16, 0.104, [0.2, 0.19, 0.2], LCLOTH);
    m(0.04, 0.12, 0.1, 0.135, 0.15, 0.104, [1, 0.6, 0.25], { glow: 0.03, solid: false, lampless: true });
    for (const x of [0.05, 0.1]) m(x, 0.04, 0.1, x + 0.035, 0.075, 0.115, TINNY, LOOSE);
    m(-0.12, 0.18, 0.045, 0.12, 0.2, 0.055, 15, LOOSE);
    m(0.13, 0.18, 0.02, 0.136, 0.5, 0.026, 13, LOOSE);
  },
  // a wall basin: a steel bowl on two brackets, its rim at 0.86, a tap, its drain going into the wall. 0.52 wide, 0.4 deep
  // o.ledge: a steel shelf so long at the rim's height, out of its +x side
  basin(m, o) {
    const c = [0.5, 0.53, 0.56];
    if (o.ledge) {
      const x = 0.26 + o.ledge;
      m(0.26, 0.835, 0, x, 0.86, 0.19, c, { wear: 0.7 });
      m(0.26, 0.86, 0, x, 0.875, 0.008, c, LOOSE);
      m(x - 0.04, 0.68, 0, x - 0.02, 0.835, 0.025, 15, LOOSE);
      m(x - 0.04, 0.815, 0.025, x - 0.02, 0.835, 0.16, 15, LOOSE);
      m(x - 0.04, 0.76, 0.02, x - 0.02, 0.8, 0.08, 15, LOOSE);
    }
    m(-0.26, 0.68, 0, 0.26, 0.7, 0.4, c);
    m(-0.26, 0.7, 0, 0.26, 0.86, 0.06, c, { wear: 0.8 });
    m(-0.26, 0.7, 0.37, 0.26, 0.86, 0.4, c, { wear: 0.8 });
    m(-0.26, 0.7, 0.06, -0.22, 0.86, 0.37, c, { wear: 0.8 });
    m(0.22, 0.7, 0.06, 0.26, 0.86, 0.37, c, { wear: 0.8 });
    m(-0.22, 0.7, 0.06, 0.22, 0.705, 0.37, [0.3, 0.33, 0.36], { solid: false, wet: 0.5 });
    m(-0.025, 0.705, 0.2, 0.025, 0.709, 0.25, BLACK, LOOSE);
    m(-0.02, 0.86, 0.015, 0.02, 0.99, 0.045, 13, LOOSE); // the tap
    m(-0.015, 0.965, 0.04, 0.015, 0.985, 0.17, 13, LOOSE);
    m(-0.012, 0.945, 0.145, 0.012, 0.97, 0.168, 13, LOOSE);
    for (const s of [-1, 1]) {
      m(s * 0.09 - 0.012, 0.86, 0.02, s * 0.09 + 0.012, 0.9, 0.04, 15, LOOSE);
      m(s * 0.09 - 0.03, 0.9, 0.01, s * 0.09 + 0.03, 0.915, 0.05, s < 0 ? [0.2, 0.4, 0.5] : [0.6, 0.25, 0.15], LOOSE);
      m(s * 0.2 - 0.02, 0.5, 0, s * 0.2 + 0.02, 0.68, 0.03, 15, LOOSE);
      m(s * 0.2 - 0.02, 0.64, 0.03, s * 0.2 + 0.02, 0.68, 0.3, 15, LOOSE);
    }
    m(-0.025, 0.46, 0.18, 0.025, 0.68, 0.23, TINNY, LOOSE); // the trap
    m(-0.035, 0.42, 0.17, 0.035, 0.48, 0.24, TINNY, LOOSE);
    m(-0.025, 0.43, 0, 0.025, 0.47, 0.18, TINNY, LOOSE);
  },
  // the old radio on your sink: worn wood with a stepped round top, a cloth grille behind thin slats, an amber dial, two brass knobs, tiny feet.
  // 0.24 wide, 0.19 high, 0.11 deep, its front to +z. o.dial: the list its dial glass goes into (the lamp's face). Its key and needle move by themselves
  radioOld(m, o) {
    const wood = [0.46, 0.26, 0.13],
      dark = [0.3, 0.16, 0.08],
      brass = [0.78, 0.6, 0.28],
      B = { solid: false, wear: 1, rim: 0.3 },
      S = { solid: false, wear: 0.3, rim: 0 };
    for (const x of [-0.1, 0.082]) for (const z of [0.01, 0.075]) m(x, 0, z, x + 0.018, 0.012, z + 0.018, brass, S);
    m(-0.12, 0.012, 0, 0.12, 0.15, 0.1, wood, B);
    for (const [w, a, b] of [[0.11, 0.15, 0.17], [0.095, 0.17, 0.182], [0.068, 0.182, 0.19]]) m(-w, a, 0, w, b, 0.1, wood, B); // prettier-ignore
    m(-0.121, 0.012, -0.001, 0.121, 0.019, 0.102, dark, S);
    m(-0.108, 0.052, 0.1, 0.012, 0.158, 0.1025, [0.55, 0.45, 0.3], { kind: "cloth", solid: false, rim: 0 }); // the grille
    for (let i = 0; i < 6; i++) m(-0.0975 + i * 0.019, 0.052, 0.1025, -0.0915 + i * 0.019, 0.158, 0.108, wood, S);
    for (const y of [0.046, 0.158]) m(-0.113, y, 0.1, 0.017, y + 0.006, 0.11, dark, S);
    for (const x of [-0.113, 0.011]) m(x, 0.052, 0.1, x + 0.006, 0.158, 0.11, dark, S);
    for (const [w, h] of [[0.043, 0.027], [0.036, 0.036], [0.027, 0.043]]) m(0.065 - w, 0.116 - h, 0.1, 0.065 + w, 0.116 + h, 0.105 - (h - 0.027) * 0.075, brass, S); // prettier-ignore
    for (const [w, h] of [[0.036, 0.021], [0.03, 0.03], [0.021, 0.036]]) {
      const g = m(0.065 - w, 0.116 - h, 0.102, 0.065 + w, 0.116 + h, 0.108 + (h - 0.021) * 0.14, [0.7, 0.45, 0.16], { solid: false, rim: 0, wear: 0, glow: 0.3 }); // prettier-ignore
      o.dial && o.dial.push(g);
    }
    for (let i = -2; i < 3; i++) m(0.0642 + i * 0.012, 0.138 - Math.abs(i) * 0.004, 0.108, 0.0658 + i * 0.012, 0.146 - Math.abs(i) * 0.004, 0.1118, dark, S); // its marks
    for (const x of [0.04, 0.09]) {
      m(x - 0.014, 0.032, 0.1, x + 0.014, 0.06, 0.108, brass, S);
      m(x - 0.009, 0.037, 0.108, x + 0.009, 0.055, 0.118, brass, S);
      m(x - 0.0015, 0.047, 0.118, x + 0.0015, 0.055, 0.119, dark, S);
    }
  },
  // its play key, round its own zero on the case's front: chunky ivory, a small play triangle cut into it
  radioKey(m) {
    const ivory = [0.86, 0.8, 0.63],
      S = { solid: false, wear: 0.3 };
    m(-0.033, -0.015, 0, 0.033, 0.015, 0.018, ivory, S);
    m(-0.029, -0.012, 0.018, 0.029, 0.012, 0.022, ivory, S);
    for (let i = 0; i < 4; i++) m(-0.009 + i * 0.0045, -0.009 + i * 0.0024, 0.022, -0.0045 + i * 0.0045, 0.009 - i * 0.0024, 0.0224, [0.2, 0.13, 0.08], { solid: false, rim: 0, wear: 0 }); // prettier-ignore
  },
  // a mirror cabinet: hang it with its foot at 1.25; 0.5 wide, 0.6 high; the glass faces +z at 0.128
  mirror(m, o) {
    if (o.glass) {
      // only a steel frame round real glass of so wide and high (08d), which hangs 0.053 out
      const [w, h] = o.glass,
        x = w / 2,
        c = [0.31, 0.33, 0.39],
        S = { solid: false, wear: 0.9 };
      m(-x - 0.028, -0.028, 0, x + 0.028, h + 0.028, 0.05, [0.14, 0.14, 0.17], S);
      m(-x - 0.03, -0.03, 0.05, x + 0.03, 0.004, 0.072, c, S);
      m(-x - 0.03, h - 0.004, 0.05, x + 0.03, h + 0.03, 0.072, c, S);
      m(-x - 0.03, 0.004, 0.05, -x + 0.004, h - 0.004, 0.071, c, S);
      m(x - 0.004, 0.004, 0.05, x + 0.03, h - 0.004, 0.071, c, S);
      return;
    }
    m(-0.25, 0, 0, 0.25, 0.6, 0.12, [0.33, 0.36, 0.42], { solid: false, wear: 0.9 });
    m(-0.225, 0.025, 0.12, 0.225, 0.575, 0.128, [0.5, 0.62, 0.68], { solid: false, rim: 0, wear: 0.15, wet: 0.5 });
    for (const [x, w] of [[-0.09, 0.03], [-0.03, 0.012], [0.12, 0.04]]) m(x - w, 0.03, 0.128, x + w, 0.57, 0.129, [0.62, 0.74, 0.8], { solid: false, rim: 0, wear: 0 }); // prettier-ignore
    m(-0.004, 0.025, 0.128, 0.004, 0.575, 0.13, BLACK, LOOSE);
    if (o.crack) for (const [x, y, a] of [[0.1, 0.4, 0.7], [0.14, 0.33, -0.4], [0.06, 0.3, 1.2]]) m(x - 0.1, y, 0.128, x + 0.1, y + 0.004, 0.13, WHITE, { solid: false, turn: [0, 0, a] }); // prettier-ignore
  },
  // a steel toilet, its seat at 0.42, a cistern on the wall with a pull
  toilet(m, o) {
    const c = [0.52, 0.55, 0.57];
    m(-0.12, 0, 0.12, 0.12, 0.2, 0.46, c, { wear: 0.8 });
    m(-0.18, 0.2, 0.08, 0.18, 0.38, 0.56, c, { wear: 0.8 });
    m(-0.2, 0.38, 0.1, 0.2, 0.42, 0.2, 15);
    m(-0.2, 0.38, 0.5, 0.2, 0.42, 0.58, 15);
    m(-0.2, 0.38, 0.2, -0.12, 0.42, 0.5, 15);
    m(0.12, 0.38, 0.2, 0.2, 0.42, 0.5, 15);
    m(-0.12, 0.38, 0.2, 0.12, 0.385, 0.5, BLACK, { solid: false, wet: 0.8 });
    m(-0.19, 0.42, 0.105, 0.19, 0.8, 0.13, [0.3, 0.31, 0.38], { solid: false, turn: [-0.1, 0, 0], pivot: [0, 0.42, 0.105] }); // the lid
    m(-0.035, 0.3, 0.02, 0.035, 0.98, 0.09, TINNY, LOOSE);
    m(-0.21, 0.98, 0, 0.21, 1.28, 0.15, c, { solid: false, wear: 0.9 });
    m(-0.22, 1.28, 0, 0.22, 1.3, 0.16, 15, LOOSE);
    m(0.15, 0.78, 0.075, 0.158, 0.98, 0.083, BLACK, LOOSE);
    m(0.138, 0.73, 0.063, 0.17, 0.78, 0.095, RIM, LOOSE);
  },
  // a towel rail with a towel over it, on the wall: the bar at y 0
  towel(m, o) {
    for (const x of [-0.26, 0.24]) m(x, -0.02, 0, x + 0.02, 0.02, 0.08, 15, LOOSE);
    m(-0.27, -0.011, 0.061, 0.27, 0.009, 0.0785, 13, LOOSE);
    const c = CLOTHS[o.cloth || "sand"];
    m(-0.17, -0.5, 0.08, 0.14, 0.014, 0.095, c, LCLOTH);
    m(-0.17, -0.36, 0.045, 0.14, 0.014, 0.06, c, LCLOTH);
    m(-0.17, 0.01, 0.045, 0.14, 0.022, 0.095, c, LCLOTH);
    m(-0.171, -0.44, 0.095, 0.141, -0.41, 0.097, CLOTHS.rust, LCLOTH);
  },
  // a row of hooks on the wall (the bar at y 0) with a coat on one. o.bare: only the hooks
  hooks(m, o) {
    m(-0.3, -0.03, 0, 0.3, 0.03, 0.02, [0.4, 0.29, 0.2], LOOSE);
    for (const x of [-0.22, 0, 0.22])
      (m(x - 0.01, -0.02, 0.02, x + 0.01, 0, 0.08, 13, LOOSE), m(x - 0.01, 0, 0.065, x + 0.01, 0.03, 0.08, 13, LOOSE));
    if (o.bare) return;
    const c = CLOTHS[o.cloth || "moss"];
    m(-0.36, -0.86, 0.022, -0.06, -0.05, 0.12, c, LCLOTH);
    m(-0.3, -0.06, 0.03, -0.12, 0.01, 0.1, c, LCLOTH);
    m(-0.43, -0.7, 0.03, -0.35, -0.12, 0.1, c, LCLOTH);
    m(-0.07, -0.68, 0.03, 0.01, -0.12, 0.1, c, LCLOTH);
    m(-0.215, -0.84, 0.12, -0.2, -0.1, 0.126, BLACK, LCLOTH);
    m(
      -0.33,
      -0.55,
      0.12,
      -0.24,
      -0.42,
      0.128,
      c.map(v => v * 0.8),
      LCLOTH,
    );
  },
  // a workbench, 1.5 x 0.62, top at 0.74 (for a seated worker): thick top, a vice, a lower shelf. o.w
  bench(m, o) {
    const w = (o.w || 1.5) / 2;
    m(-w, 0.68, 0, w, 0.74, 0.62, [0.4, 0.28, 0.18], { wear: 1, rim: 0.4 });
    for (const x of [-w + 0.02, w - 0.09]) for (const z of [0.03, 0.52]) m(x, 0, z, x + 0.07, 0.68, z + 0.07, 15);
    for (const x of [-w + 0.03, w - 0.08]) m(x, 0.16, 0.1, x + 0.05, 0.2, 0.52, 15, LOOSE);
    m(-w + 0.03, 0.2, 0.04, w - 0.03, 0.22, 0.3, [0.3, 0.24, 0.2], LOOSE);
    m(-w, 0.74, 0, w, 0.8, 0.02, [0.4, 0.28, 0.18], LOOSE);
  },
  // a round table, 0.76 across, top at 0.74, on one foot
  roundTable(m, o) {
    const c = [0.4, 0.27, 0.18];
    disc(m, 0, 0, 0.38, 0.7, 0.74, c, { rim: 0, wear: 0.2, seed: 7 });
    m(-0.2, 0.67, -0.2, 0.2, 0.701, 0.2, 15);
    m(-0.04, 0.04, -0.04, 0.04, 0.67, 0.04, 15);
    m(-0.26, 0, -0.05, 0.26, 0.04, 0.05, 15);
    m(-0.05, 0, -0.26, 0.05, 0.042, 0.26, 15);
  },
  // a shoemaker's last with a boot upside down on it, sole up at 0.24
  lastBoot(m, o) {
    m(-0.07, 0, 0, 0.07, 0.03, 0.16, 15, LOOSE);
    m(-0.018, 0.03, 0.06, 0.018, 0.14, 0.096, 13, LOOSE);
    m(-0.046, 0.12, -0.04, 0.046, 0.21, 0.23, [0.36, 0.21, 0.13], { kind: "rubber", solid: false });
    m(-0.046, 0.02, -0.04, 0.046, 0.12, 0.06, [0.36, 0.21, 0.13], { kind: "rubber", solid: false });
    m(-0.05, 0.21, -0.045, 0.05, 0.24, 0.235, [0.13, 0.12, 0.13], { kind: "rubber", solid: false });
  },
  // a waste bin, 0.34 across, 0.42 high, open, with paper in it
  bin(m, o) {
    const c = o.c || [0.27, 0.3, 0.36];
    m(-0.165, 0, 0.004, 0.165, 0.022, 0.336, 15);
    for (const [a, b, d, e] of [[-0.17, 0, 0.17, 0.02], [-0.17, 0.32, 0.17, 0.34], [-0.17, 0.02, -0.15, 0.32], [0.15, 0.02, 0.17, 0.32]]) m(a, 0.02, b, d, 0.42, e, c, { wear: 1 }); // prettier-ignore
    for (const [a, b, d, e] of [[-0.185, -0.001, 0.185, 0.025], [-0.185, 0.315, 0.185, 0.35], [-0.18, 0.025, -0.145, 0.315], [0.145, 0.025, 0.18, 0.315]]) m(a, 0.4, b, d, 0.43, e, WORN, LOOSE); // prettier-ignore
    m(-0.15, 0.02, 0.02, 0.15, 0.3, 0.32, [0.2, 0.19, 0.2], LOOSE);
    m(-0.1, 0.3, 0.08, 0.02, 0.36, 0.2, PAPER, { ...LCLOTH, turn: [0.3, 0.5, 0.2] });
    m(0.0, 0.29, 0.15, 0.11, 0.37, 0.25, [0.5, 0.28, 0.18], { ...LCLOTH, turn: [0.1, 0.9, 0.4] });
  },
  // a bucket with water in it, 0.3 across, its rim at 0.3, the handle down
  bucket(m, o) {
    const c = o.c || [0.46, 0.47, 0.5];
    disc(m, 0, 0.15, 0.14, 0, 0.03, c, { rim: 0 });
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        p = [0.142 * Math.cos(a), 0.15, 0.15 + 0.142 * Math.sin(a)];
      m(p[0] - 0.007, 0, p[2] - 0.062, p[0] + 0.007, 0.3, p[2] + 0.062, c, { turn: [0, -a, 0], wear: 1, pivot: p });
    }
    disc(m, 0, 0.15, 0.131, 0.029, 0.215, [0.05, 0.08, 0.12], { wet: 1, rim: 0, solid: false, seed: 3 });
    m(-0.15, 0.27, 0.14, -0.142, 0.285, 0.16, RIM, LOOSE);
  },
  // a meal tray: a tin tray with a brick of ration and a tin
  tray(m, o) {
    m(-0.17, 0, 0, 0.17, 0.012, 0.24, TINNY, LOOSE);
    for (const x of [-0.17, 0.16]) m(x, 0.012, 0, x + 0.01, 0.03, 0.24, TINNY, LOOSE);
    m(-0.12, 0.012, 0.05, 0.0, 0.05, 0.16, [0.6, 0.44, 0.28], LCLOTH);
    m(0.03, 0.012, 0.06, 0.12, 0.06, 0.15, [0.44, 0.24, 0.16], LOOSE);
  },
  // a row of power cells in a rack; o.lit how many still glow
  cellRow(m, o) {
    const n = o.n || 5;
    m(-n * 0.035, 0, 0, n * 0.035, 0.015, 0.09, 15, LOOSE);
    for (let i = 0; i < n; i++) {
      const x = (i - n / 2 + 0.5) * 0.068;
      m(x - 0.024, 0.015, 0.02, x + 0.024, 0.12, 0.068, TINNY, LOOSE);
      m(x - 0.026, 0.05, 0.018, x + 0.026, 0.085, 0.07, i < (o.lit ?? n) ? [0.35, 0.9, 0.85] : [0.12, 0.14, 0.2], i < (o.lit ?? n) ? { glow: 0.04, solid: false, lampless: true } : LOOSE); // prettier-ignore
      m(x - 0.012, 0.12, 0.032, x + 0.012, 0.13, 0.056, RIM, LOOSE);
    }
  },
  // a hand's worth of tools lying on a bench: a hammer, an awl, a pair of tongs, a coil of thread
  tools(m, o) {
    m(-0.3, 0, 0.05, -0.058, 0.02, 0.075, [0.45, 0.3, 0.18], { solid: false, turn: [0, 0.2, 0] });
    m(-0.09, 0, 0.0, -0.05, 0.035, 0.11, 15, { solid: false, turn: [0, 0.2, 0] });
    m(0.02, 0, 0.12, 0.17, 0.014, 0.13, 13, LOOSE);
    m(0.17, 0, 0.11, 0.25, 0.026, 0.14, [0.55, 0.28, 0.15], LOOSE);
    m(-0.24, 0, 0.17, -0.02, 0.012, 0.185, 13, { solid: false, turn: [0, -0.15, 0] });
    m(-0.24, 0, 0.2, -0.02, 0.012, 0.215, 13, { solid: false, turn: [0, 0.1, 0] });
    m(0.1, 0, 0.0, 0.16, 0.05, 0.06, CLOTHS.sand, LCLOTH);
    m(0.09, 0, -0.01, 0.17, 0.008, 0.07, 15, LOOSE);
    m(0.09, 0.05, -0.01, 0.17, 0.058, 0.07, 15, LOOSE);
  },
};
// <brought from the first game by tools/bring.js>
// prettier-ignore
{
BROUGHT.chest = { s: 0.06875, size: [28,12,14], b: "o.0.0.r.8.e.e m.0.0.o.c.e.d 6.0.0.m.8.d.e 4.0.0.6.c.e.d 1.0.0.4.8.e.e r.0.1.s.6.d.e 0.0.1.1.6.d.e 6.0.d.m.5.e.e g.5.d.m.8.e.e c.5.d.g.7.e.d 6.5.d.c.8.e.e r.6.1.s.8.5.e 0.6.1.1.8.5.e r.6.5.s.8.9.c 0.6.5.1.8.9.c r.6.9.s.8.d.e 0.6.9.1.8.d.e f.7.d.g.a.e.d d.7.d.f.8.e.4 c.7.d.d.a.e.d o.8.1.r.b.d.0 6.8.1.m.b.d.0 1.8.1.4.b.d.0 d.8.d.f.a.e.d o.9.0.r.b.1.f 6.9.0.m.b.1.f 1.9.0.4.b.1.f r.9.1.s.b.d.f 0.9.1.1.b.d.f o.9.d.r.b.e.f g.9.d.m.b.e.f 6.9.d.c.b.e.f 1.9.d.4.b.e.f c.a.d.g.b.e.f o.b.1.r.c.d.f 6.b.1.m.c.d.f 1.b.1.4.c.d.f" };
BROUGHT.potStove = { s: 0.03438, size: [28,13,12], b: "c.0.0.s.4.b.f 0.0.2.8.1.a.c c.0.b.s.1.c.f 1.1.3.7.6.9.d q.1.b.s.4.c.f e.1.b.q.3.c.j c.1.b.e.4.c.f 0.2.2.8.3.3.c 7.2.3.8.3.a.c 0.2.3.1.3.a.c 1.2.9.7.3.a.c e.3.b.q.4.c.f d.4.1.r.c.b.d 0.4.2.8.5.3.c 7.4.3.8.5.a.c 0.4.3.1.5.a.c 1.4.9.7.5.a.c 0.6.2.8.7.a.c r.9.4.s.b.8.f c.9.4.d.b.8.f d.c.1.r.d.2.e q.c.2.r.d.b.e e.c.2.q.d.a.4 d.c.2.e.d.b.e e.c.a.q.d.b.e" };
BROUGHT.jugs = { s: 0.06875, size: [16,8,5], b: "b.0.0.g.6.5.a 5.0.0.a.6.5.d 0.0.0.5.6.5.a c.6.1.f.7.4.9 6.6.1.9.7.4.9 1.6.1.4.7.4.9 d.7.2.e.8.3.c 7.7.2.8.8.3.c 2.7.2.3.8.3.c" };
BROUGHT.scrapHeap = { s: 0.06875, size: [20,11,16], b: "0.0.2.k.3.e.f 7.3.0.i.6.a.e 1.3.6.7.5.g.d h.3.a.j.a.g.e 7.3.a.b.5.g.d 3.5.3.7.8.8.3 7.6.3.9.8.8.3 a.6.4.g.9.d.f 4.8.4.8.9.7.2 c.9.6.e.b.8.r" };
BROUGHT.scrap = { s: 0.06875, size: [16,4,11], b: "1.0.0.9.1.6.2 b.0.1.g.2.5.e 5.0.6.d.2.a.7 0.0.7.4.3.b.3 3.1.1.8.2.5.f c.2.2.f.3.4.d 1.3.8.3.4.a.j" };
BROUGHT.trashPile = { s: 0.03438, size: [23,10,18], b: "1.0.0.4.1.2.2 4.0.2.8.8.8.0 8.0.3.9.8.7.0 3.0.3.4.8.7.0 f.0.4.h.a.a.f 9.0.4.a.8.6.0 2.0.4.3.8.6.0 h.0.5.i.a.9.f e.0.5.f.a.9.f i.0.6.j.a.8.f d.0.6.e.a.8.f 9.0.a.d.6.e.8 d.0.b.e.6.d.8 8.0.b.9.6.d.8 0.0.c.2.4.e.d h.0.e.l.1.g.c c.0.f.e.1.i.4 3.1.1.9.7.2.0 8.1.2.a.7.3.0 2.1.2.4.7.3.0 d.1.3.j.9.4.f a.1.3.b.7.7.0 9.1.3.a.7.4.0 1.1.3.3.7.4.0 j.1.4.k.9.a.f h.1.4.j.9.5.f c.1.4.f.9.5.f 1.1.4.2.7.7.0 k.1.5.l.9.9.f i.1.5.j.9.6.f b.1.5.e.9.6.f b.1.6.d.9.9.f 9.1.6.a.7.8.0 2.1.6.3.7.8.0 8.1.7.9.7.9.0 3.1.7.4.7.9.0 i.1.8.j.9.b.f d.1.8.e.9.9.f 4.1.8.8.7.9.0 h.1.9.i.9.b.f e.1.9.f.9.a.f 8.1.9.e.5.a.8 f.1.a.h.9.b.f e.1.a.f.5.e.8 d.1.a.e.8.b.8 7.1.a.9.5.b.8 7.1.b.8.5.e.8 d.1.d.e.5.f.8 8.1.d.9.5.f.8 9.1.e.d.5.f.8 4.2.0.8.6.1.0 9.2.1.a.6.2.0 2.2.1.3.6.2.0 d.2.2.j.8.3.f a.2.2.b.6.3.0 1.2.2.2.6.3.0 j.2.3.k.8.4.f c.2.3.d.8.4.f k.2.4.l.8.5.f b.2.4.c.7.5.0 0.2.4.1.6.6.0 l.2.5.m.8.9.f a.2.7.b.7.8.0 1.2.7.2.6.8.0 9.2.8.b.5.9.8 2.2.8.3.6.9.0 k.2.9.l.8.a.f 7.2.9.8.5.a.8 4.2.9.7.6.a.0 j.2.a.k.8.b.f 6.2.a.7.4.e.8 g.2.b.j.8.c.f f.2.b.g.4.e.8 e.2.e.f.4.f.8 7.2.e.8.4.f.8 9.2.f.d.4.g.8 8.3.0.9.5.1.0 3.3.0.4.5.1.0 e.3.1.i.7.2.f j.3.2.k.7.3.f c.3.2.d.7.3.f k.3.3.l.7.4.f b.3.3.c.6.4.0 0.3.3.1.5.4.0 l.3.4.m.7.5.f m.3.6.n.7.8.f 0.3.6.1.5.7.0 l.3.9.m.7.a.f 3.3.9.4.5.a.0 k.3.a.l.7.b.f j.3.b.k.7.c.f g.3.c.i.7.d.f i.4.1.j.6.2.f d.4.1.e.6.2.f k.4.2.l.6.3.f b.4.2.c.6.3.f l.4.3.m.6.4.f m.4.5.n.6.6.f m.4.8.n.6.9.f l.4.a.m.6.b.f k.4.b.l.6.c.f i.4.c.j.6.d.f f.4.b.g.7.d.f 9.5.8.b.6.9.0 a.5.9.e.7.a.f 7.5.9.8.6.a.0 e.5.a.f.7.d.f b.6.3.c.7.4.f a.6.8.b.8.9.f b.6.a.d.7.b.f c.6.b.e.7.c.f b.7.4.c.8.5.f a.7.5.b.8.8.f b.7.9.e.8.a.f c.7.a.d.8.b.f d.7.b.g.8.c.f c.8.9.e.9.a.f d.8.a.f.9.b.f" };
BROUGHT.crateStack = { s: 0.03438, size: [22,41,22], b: "i.0.0.m.1.4.f 4.0.0.i.1.2.1 0.0.0.4.1.4.f k.0.4.m.2.8.1 1.0.4.2.i.i.1 0.0.4.1.2.b.1 l.0.8.m.1.9.3 k.0.8.l.i.i.1 l.0.9.m.2.a.1 l.0.a.m.1.b.3 l.0.b.m.2.i.1 0.0.b.1.1.c.3 0.0.c.1.2.i.1 i.0.i.m.4.k.f 0.0.i.4.4.l.f l.0.k.m.1.l.3 k.0.k.l.u.l.f i.0.k.k.8.l.f 4.0.k.i.i.l.1 i.0.l.m.1.m.f 4.0.l.i.1.m.1 0.0.l.4.1.m.f l.1.0.m.4.4.f j.1.0.l.3.4.d i.1.0.j.4.4.f g.1.0.i.2.k.1 f.1.0.g.2.2.d 7.1.0.f.2.k.1 6.1.0.7.2.2.d 4.1.0.6.2.k.1 3.1.0.4.4.4.f 1.1.0.3.3.4.d 0.1.0.1.3.4.f f.1.2.g.h.k.1 6.1.2.7.h.k.1 i.1.4.k.h.i.1 2.1.4.4.h.i.1 l.1.8.m.2.9.1 l.1.a.m.2.b.1 0.1.b.1.2.c.1 l.1.k.m.3.m.f j.1.l.l.3.m.d i.1.l.j.4.m.f g.1.l.i.2.m.1 f.1.l.g.2.m.d 7.1.l.f.2.m.1 6.1.l.7.2.m.d 4.1.l.6.2.m.1 3.1.l.4.4.m.f 1.1.l.3.3.m.d 0.1.l.1.4.m.f g.2.1.i.h.k.1 4.2.1.g.i.2.1 k.2.4.l.i.8.1 j.3.0.l.4.4.f h.3.0.i.5.1.1 4.3.0.h.4.1.3 1.3.0.3.4.4.f 0.3.0.1.4.1.3 0.3.1.1.4.4.f l.3.4.m.8.i.3 0.3.4.1.8.i.3 l.3.k.m.4.l.f l.3.l.m.4.m.3 j.3.l.l.4.m.f h.3.l.i.5.m.1 4.3.l.h.4.m.3 1.3.l.3.4.m.f k.4.0.m.7.2.1 i.4.0.k.8.4.3 g.4.0.h.5.1.1 2.4.0.g.5.1.3 0.4.0.2.e.2.1 k.4.2.m.8.4.3 0.4.2.6.8.4.3 i.4.i.m.8.k.3 0.4.i.6.8.k.3 l.4.k.m.e.m.1 0.4.k.4.e.l.1 k.4.l.l.e.m.1 i.4.l.k.8.m.3 g.4.l.h.5.m.1 2.4.l.g.5.m.3 0.4.l.2.d.m.1 g.5.0.i.8.1.3 e.5.0.g.6.1.1 2.5.0.e.6.1.3 g.5.l.i.8.m.3 e.5.l.g.6.m.1 2.5.l.e.6.m.3 f.6.0.g.8.1.3 d.6.0.f.7.1.1 2.6.0.d.7.1.3 f.6.l.g.8.m.3 d.6.l.f.7.m.1 2.6.l.d.7.m.3 l.7.0.m.8.1.3 k.7.0.l.e.2.1 e.7.0.f.8.1.3 c.7.0.e.8.1.1 2.7.0.c.8.1.3 l.7.1.m.e.2.1 e.7.l.f.8.m.3 c.7.l.e.8.m.1 2.7.l.c.8.m.3 l.8.0.m.e.1.1 b.8.0.d.9.1.1 i.8.1.k.h.4.1 2.8.1.4.h.4.1 k.8.2.l.i.4.1 1.8.2.2.i.4.1 i.8.i.l.h.k.1 1.8.i.6.h.k.1 i.8.k.k.i.l.1 8.8.l.h.a.m.d f.9.0.k.e.1.3 e.9.0.f.c.1.0 d.9.0.e.e.1.3 c.9.0.d.c.1.0 b.9.0.c.e.1.3 a.9.0.b.c.1.0 9.9.0.a.b.1.1 8.9.0.9.c.1.0 2.9.0.8.b.1.3 l.9.2.m.e.k.3 0.9.2.1.e.k.3 h.9.l.k.e.m.3 2.9.l.8.b.m.3 g.a.l.h.f.m.d f.a.l.g.b.m.0 e.a.l.f.c.m.d 9.a.l.e.b.m.0 8.a.l.9.f.m.d 9.b.0.a.e.1.3 7.b.0.8.d.1.1 2.b.0.7.c.1.3 f.b.l.g.f.m.d 9.b.l.e.c.m.d 7.b.l.8.d.m.1 2.b.l.7.c.m.3 e.c.0.f.e.1.3 c.c.0.d.e.1.3 a.c.0.b.e.1.3 8.c.0.9.e.1.3 6.c.0.7.d.1.1 2.c.0.6.d.1.3 c.c.l.f.d.m.0 a.c.l.c.f.m.d 9.c.l.a.d.m.0 6.c.l.7.d.m.1 2.c.l.6.d.m.3 6.d.0.8.e.1.3 4.d.0.6.e.1.1 2.d.0.4.e.1.3 c.d.l.f.f.m.d 9.d.l.a.f.m.d 6.d.l.8.e.m.3 4.d.l.6.e.m.1 2.d.l.4.e.m.3 1.d.l.2.e.m.1 0.d.l.1.e.m.3 l.e.0.m.h.4.f i.e.0.l.f.1.f 4.e.0.5.f.1.1 3.e.0.4.i.1.f 1.e.0.3.f.1.f 0.e.0.1.f.1.3 0.e.1.1.h.4.f l.e.i.m.h.l.f 0.e.i.1.i.m.f l.e.l.m.g.m.3 i.e.l.l.f.m.f 4.e.l.5.f.m.1 3.e.k.4.i.m.f 1.e.k.3.f.m.f j.f.0.l.h.1.d i.f.0.j.i.1.f 1.f.0.3.h.1.d 0.f.0.1.i.1.f j.f.l.l.h.m.d i.f.l.j.i.m.f 1.f.k.3.h.m.d g.g.0.i.i.1.1 f.g.0.g.h.1.d 7.g.0.f.h.1.1 6.g.0.7.h.1.d 4.g.0.6.i.1.1 7.2.2.f.h.k.1 4.8.2.6.h.i.1 l.g.4.m.i.i.1 0.g.4.1.h.i.1 l.g.l.m.i.m.f g.g.l.i.h.m.1 f.g.l.g.h.m.d 9.g.l.f.i.m.1 7.g.l.9.h.m.1 6.g.l.7.h.m.d 4.g.l.6.i.m.1 l.h.0.m.i.3.f k.h.0.l.i.2.3 j.h.0.k.i.4.f f.h.0.g.i.1.3 b.h.0.f.i.1.1 a.h.0.b.i.1.3 6.h.0.a.i.1.1 2.h.0.3.i.4.f 1.h.0.2.i.2.3 0.h.1.1.i.3.f d.h.2.j.i.k.2 6.h.2.c.i.k.3 3.h.2.5.i.k.3 l.h.3.m.i.4.3 0.h.3.1.i.4.3 0.h.4.1.i.5.1 0.h.5.1.i.6.3 0.h.6.1.i.8.1 0.h.8.1.i.9.3 0.h.9.1.i.f.1 0.h.f.1.i.g.3 0.h.g.1.i.i.1 k.h.i.m.i.k.3 j.h.i.k.q.k.f 2.h.i.3.q.k.f l.h.k.m.i.l.3 j.h.l.l.i.m.f h.h.l.i.i.m.3 f.h.l.h.i.m.1 8.h.l.9.i.m.3 7.h.l.8.i.m.1 6.h.l.7.i.m.3 2.h.k.3.i.m.3 1.h.i.2.i.m.f j.i.1.l.j.7.f i.i.1.j.j.4.7 h.i.1.i.m.5.f g.i.1.h.k.3.f f.i.1.g.j.2.7 2.i.1.f.j.3.f 1.i.1.2.j.2.7 f.i.2.g.k.3.f 1.i.2.2.w.3.f 1.i.3.5.m.5.f i.i.4.j.w.5.f 2.i.5.3.k.i.f 1.i.5.2.k.7.f k.i.7.l.j.8.7 j.i.7.k.k.i.f 1.i.7.2.j.8.7 k.i.8.l.k.g.f 1.i.8.2.k.j.f k.i.g.l.j.h.7 k.i.h.l.m.k.f h.i.h.j.w.j.f 3.i.h.5.w.j.f 3.i.j.j.k.k.f 1.i.j.2.j.k.7 c.i.k.k.j.l.f b.i.k.c.j.l.7 1.i.k.b.j.l.f k.j.1.l.k.8.f i.j.1.k.l.4.d f.j.1.g.k.2.f e.j.1.f.k.3.d 8.j.1.e.k.3.f 7.j.1.8.k.3.d 4.j.1.7.k.3.f 2.j.1.4.l.3.d 1.j.1.2.w.2.f 5.j.3.h.v.j.0 h.j.5.j.v.h.0 3.j.5.5.v.h.0 1.j.7.2.k.8.f k.j.g.l.k.h.f 1.j.j.2.w.k.f i.j.k.k.l.l.d f.j.k.i.k.l.f e.j.k.f.k.l.d 8.j.k.e.k.l.f 7.j.k.8.k.l.d 4.j.k.7.k.l.f 2.j.k.4.l.l.d 1.j.k.2.m.l.f k.k.1.l.l.2.7 4.k.1.5.m.3.f k.k.2.l.w.3.f 5.k.2.h.v.3.0 k.k.3.l.m.5.f j.k.4.k.v.i.0 2.k.5.3.v.i.0 1.k.h.2.m.j.f 3.k.j.j.v.k.0 h.k.k.i.m.l.f 4.k.k.5.m.l.f j.l.1.l.n.2.f i.l.1.j.m.4.f g.l.1.h.m.2.f 5.l.1.g.m.2.7 2.l.1.4.m.3.f k.l.5.l.q.h.7 1.l.5.2.q.h.7 j.l.k.k.t.l.f i.l.k.j.m.l.f g.l.k.h.m.l.f 5.l.k.g.m.l.7 2.l.k.4.m.l.f h.m.1.j.q.4.7 g.m.1.h.q.2.7 e.m.1.g.n.2.f 3.m.1.e.n.2.7 2.m.1.3.q.5.f j.m.3.l.q.4.7 1.m.3.2.q.5.7 k.m.4.l.q.5.7 k.m.h.l.q.j.7 1.m.h.2.q.j.7 k.m.j.l.w.k.f h.m.k.j.q.l.7 g.m.k.h.o.l.7 e.m.k.g.n.l.f 3.m.k.e.n.l.7 2.m.k.3.t.l.f 1.m.k.2.n.l.7 k.n.1.l.o.2.7 j.n.1.k.t.3.f f.n.1.g.q.2.4 e.n.1.f.o.2.f d.n.1.e.q.2.4 c.n.1.d.o.2.7 b.n.1.c.q.2.4 a.n.1.b.p.2.7 9.n.1.a.q.2.4 3.n.1.9.q.2.7 f.n.k.g.o.l.7 d.n.k.f.o.l.f 3.n.k.d.o.l.7 1.n.k.2.w.l.f k.o.1.l.w.2.f e.o.1.f.q.2.7 c.o.1.d.p.2.f 8.o.k.h.q.l.d 3.o.k.8.q.l.7 c.p.1.d.q.2.7 a.p.1.b.q.2.f 7.q.1.9.r.2.f 2.q.1.3.t.3.f h.q.2.j.v.4.0 3.m.2.5.v.5.0 j.q.3.k.v.4.0 2.q.3.3.v.5.0 j.q.i.k.v.k.0 2.q.i.3.v.k.0 g.q.k.h.v.l.d e.q.k.g.r.l.0 d.q.k.e.s.l.d c.q.k.d.r.l.0 b.q.k.c.s.l.d 9.q.k.b.r.l.0 8.q.k.9.v.l.d 7.q.k.8.s.l.f 8.r.1.j.s.2.7 6.r.1.8.s.2.f 3.r.1.6.s.2.7 k.r.3.l.s.j.7 1.r.3.2.s.j.7 h.r.k.j.s.l.7 e.r.k.g.s.l.d c.r.k.d.s.l.d 9.r.k.b.s.l.d 6.r.k.7.s.l.f 3.r.k.6.s.l.7 h.s.1.j.t.2.f 6.s.1.h.t.2.7 3.s.1.6.t.2.f k.s.3.l.w.5.f 1.s.3.2.w.5.f k.s.5.l.t.h.7 1.s.5.2.t.h.7 k.s.h.l.w.j.f 1.s.h.2.w.j.f h.s.k.j.t.l.f 9.s.k.g.t.l.0 6.s.k.8.t.l.7 3.s.k.6.t.l.f i.t.1.k.v.2.d h.t.1.i.w.2.f 4.t.1.5.w.2.f 2.t.1.4.v.2.d i.t.k.k.v.l.d h.t.k.i.w.l.f 9.t.k.g.v.l.d 4.t.k.5.w.l.f 2.t.k.4.v.l.d f.u.1.h.w.2.f e.u.1.f.v.2.d a.u.1.e.w.2.f 8.u.1.a.v.2.f 7.u.1.8.v.2.d 5.u.1.7.w.2.f k.u.5.l.v.h.f 1.u.5.2.w.h.f k.u.k.l.v.l.7 7.u.k.8.v.l.d 5.u.k.7.w.l.f j.v.1.k.w.l.f i.v.1.j.w.4.f e.v.1.f.w.3.f 8.v.1.a.w.2.7 7.v.1.8.w.3.f 2.v.1.4.w.4.f f.v.2.i.w.3.f 8.v.2.e.w.3.f 4.v.2.7.w.3.f h.v.3.i.w.5.f c.v.3.h.w.j.7 5.v.3.b.w.j.7 4.v.3.5.w.5.f b.v.4.c.y.5.0 3.v.4.4.y.5.0 2.v.4.3.w.l.f k.v.5.l.w.6.7 h.v.5.i.w.h.7 k.v.6.l.w.c.f k.v.c.l.w.d.7 k.v.d.l.w.e.f k.v.e.l.w.f.7 k.v.f.l.w.h.f 3.v.j.j.w.k.f k.v.k.l.w.l.f i.v.k.j.w.l.f b.v.k.h.w.l.f a.v.k.b.w.l.7 7.v.k.a.w.l.f 3.v.k.4.w.l.f f.w.4.h.x.6.f d.w.4.f.x.6.3 c.w.4.d.y.6.1 a.w.4.b.x.6.1 9.w.4.a.y.5.0 8.w.4.9.14.8.f 5.w.4.8.x.8.f b.w.5.c.14.6.1 9.w.5.a.14.6.1 e.w.6.h.x.7.3 d.w.6.e.14.8.f e.w.7.h.14.8.f f.w.8.h.y.a.1 6.w.8.7.13.f.1 5.w.8.6.y.c.1 g.w.a.h.x.b.3 f.w.a.g.13.f.1 g.w.b.h.y.c.1 g.w.c.h.14.d.f d.w.c.f.14.f.f 7.w.c.9.14.f.f 5.w.c.6.x.d.3 g.w.d.h.x.e.3 5.w.d.6.13.g.f g.w.e.h.14.f.f 9.w.e.d.14.f.1 e.w.f.h.x.g.f d.w.f.e.x.g.3 9.w.f.d.x.g.1 8.w.f.9.z.g.f 7.w.f.8.x.g.f 6.w.f.7.x.g.3 g.x.4.h.y.7.f e.x.4.g.z.7.d d.x.4.e.14.6.f a.x.4.b.y.6.d 6.x.4.8.z.8.d 5.x.4.6.y.5.3 5.x.5.6.14.8.f 9.x.6.d.13.e.1 d.x.8.f.13.c.1 7.x.8.9.13.c.1 g.x.a.h.y.b.1 5.x.c.6.14.d.f g.x.d.h.14.e.f g.x.f.h.z.g.f e.x.f.g.11.g.d d.x.f.e.z.g.f c.x.f.d.y.g.1 a.x.f.c.y.g.d 9.x.f.a.y.g.1 6.x.f.8.z.g.d g.y.4.h.z.5.3 5.y.4.6.14.5.f g.y.5.h.14.7.f c.y.5.d.14.6.1 a.y.5.b.14.6.1 f.y.8.g.14.a.1 e.z.4.h.11.5.f c.z.4.d.10.5.1 a.z.4.c.11.5.2 9.z.4.a.10.5.2 6.z.4.8.11.8.f g.z.8.h.11.c.2 5.z.8.6.11.c.2 g.z.f.h.12.g.d 8.z.f.e.11.g.d 6.z.f.8.11.g.f c.10.4.d.11.5.2 9.10.4.a.11.5.1 g.11.4.h.14.5.f e.11.4.g.13.7.d 6.11.4.8.13.8.d f.11.f.g.13.g.d d.11.f.f.12.g.0 c.11.f.d.13.g.d 9.11.f.c.12.g.0 6.11.f.9.13.g.d c.12.4.d.14.5.1 a.12.4.c.13.5.d 9.12.4.a.14.5.1 g.12.8.h.14.c.1 5.12.8.6.14.c.1 g.12.f.h.14.g.3 e.12.f.f.15.g.d d.12.f.e.13.g.d 9.12.f.c.13.g.d e.13.4.g.14.7.f b.13.4.c.14.5.3 a.13.4.b.14.5.1 6.13.4.8.14.8.f 9.13.6.d.14.e.3 d.13.8.e.14.c.3 8.13.8.9.14.c.3 6.13.8.7.14.c.1 f.13.a.g.14.c.1 f.13.c.g.14.f.f 6.13.c.7.14.g.f 5.13.d.6.14.e.f 5.13.e.6.14.g.3 f.13.f.g.14.g.0 c.13.f.e.14.g.0 b.13.f.c.15.g.d a.13.f.b.14.g.3 9.13.f.a.14.g.0 8.13.f.9.15.g.d 7.13.f.8.14.g.f f.14.f.h.15.g.d c.14.f.e.15.g.d 9.14.f.b.15.g.d" };
BROUGHT.cargoBox = { s: 0.06875, size: [21,21,21], b: "0.0.0.l.1.1.f k.0.1.l.1.l.f 1.0.1.k.l.k.e 0.0.1.1.1.l.f 1.0.k.k.1.l.f k.1.0.l.l.1.f g.1.0.k.2.1.4 1.1.0.g.g.1.e 0.1.0.1.l.1.f k.1.1.l.9.k.e 0.1.1.1.9.k.e k.1.k.l.l.l.f g.1.k.k.2.l.4 1.1.k.g.c.l.e 0.1.k.1.l.l.f h.2.0.k.3.1.4 g.2.0.h.k.1.e h.2.k.k.3.l.4 g.2.k.h.k.l.e i.3.0.k.4.1.4 h.3.0.i.k.1.e i.3.k.k.4.l.4 h.3.k.i.k.l.e j.4.0.k.5.1.4 i.4.0.j.k.1.e j.4.k.k.5.l.4 i.4.k.j.k.l.e j.5.0.k.k.1.e j.5.k.k.k.l.e k.9.1.l.k.8.e 0.9.1.1.k.8.e k.9.8.l.c.d.7 0.9.8.1.c.d.7 k.9.d.l.k.k.e 0.9.d.1.k.k.e k.c.8.l.k.d.e 0.c.8.1.k.d.e d.c.k.g.k.l.e 8.c.k.d.e.l.r 1.c.k.8.g.l.e 8.e.k.d.k.l.e 5.g.0.g.k.1.e 2.g.0.5.h.1.e 1.g.0.2.k.1.4 5.g.k.8.k.l.e 2.g.k.5.h.l.e 1.g.k.2.k.l.4 3.h.0.5.i.1.e 2.h.0.3.k.1.4 3.h.k.5.i.l.e 2.h.k.3.k.l.4 4.i.0.5.j.1.e 3.i.0.4.k.1.4 4.i.k.5.j.l.e 3.i.k.4.k.l.4 4.j.0.5.k.1.4 4.j.k.5.k.l.4 1.k.0.k.l.1.f k.k.1.l.l.k.f 0.k.1.1.l.k.f 1.k.k.k.l.l.f" };
BROUGHT.package = { s: 0.03438, size: [9,4,6], b: "4.0.0.9.1.6.f 3.0.0.4.4.6.d 0.0.0.3.1.6.f 4.1.0.8.3.6.3 1.1.0.3.3.6.3 8.1.1.9.3.5.3 0.1.1.1.3.5.3 4.3.1.8.4.5.3 1.3.1.3.4.5.3" };
BROUGHT.bedroll = { s: 0.03438, size: [30,6,12], b: "0.0.0.u.1.4.f t.0.4.u.1.c.f m.0.4.t.6.8.e k.0.4.m.6.8.3 a.0.4.k.6.8.e 8.0.4.a.6.8.3 1.0.4.8.5.8.e 0.0.4.1.1.c.f 1.0.8.t.1.c.f m.1.3.t.5.4.e k.1.3.m.5.4.3 a.1.3.k.5.4.e 8.1.3.a.5.4.3 1.1.3.8.5.4.e m.1.8.t.5.9.e k.1.8.m.5.9.3 a.1.8.k.5.9.e 8.1.8.a.5.9.3 1.1.8.8.5.9.e 0.4.1.6.6.3.d 0.4.3.1.6.b.d 1.4.9.6.6.b.d 1.5.3.6.6.9.d 6.5.4.8.6.8.e" };
BROUGHT.cup = { s: 0.03438, size: [4,5,4], b: "1.0.0.3.4.4.d 3.0.1.4.5.3.d 0.0.1.1.5.3.d 1.4.0.3.5.1.d 1.4.1.3.5.3.0 1.4.3.3.5.4.d" };
BROUGHT.binS = { s: 0.03438, size: [11,13,11], b: "3.0.1.8.1.a.f 8.0.2.9.1.9.f 2.0.2.3.1.9.f 9.0.3.a.1.8.f 1.0.3.2.1.8.f 3.1.1.8.c.a.e 8.1.2.9.c.9.e 2.1.2.3.c.9.e 9.1.3.a.5.8.e 1.1.3.2.5.8.e 9.5.3.a.7.4.f 1.5.3.2.7.4.f 9.5.4.a.c.8.e 1.5.4.2.c.8.e 9.7.3.a.c.4.e 1.7.3.2.c.4.e 3.b.0.8.d.1.d 8.b.1.9.d.2.d 2.b.1.3.d.2.d 9.b.2.a.d.3.d 1.b.2.2.d.3.d a.b.3.b.d.8.d 0.b.3.1.d.8.d 9.b.8.a.d.9.d 1.b.8.2.d.9.d 8.b.9.9.d.a.d 2.b.9.3.d.a.d 3.b.a.8.d.b.d 7.c.1.8.d.2.d 3.c.1.4.d.2.d 4.c.2.7.d.4.0 9.c.3.a.d.4.d 7.c.3.8.d.4.0 3.c.3.4.d.6.0 1.c.3.2.d.4.d 8.c.4.9.d.7.0 5.c.4.8.d.7.c 4.c.4.5.d.6.0 2.c.4.3.d.7.0 3.c.6.5.d.9.4 9.c.7.a.d.8.d 5.c.7.8.d.8.0 1.c.7.2.d.8.d 5.c.8.7.d.9.0 7.c.9.8.d.a.d 3.c.9.4.d.a.d" };
BROUGHT.bucketLeak = { s: 0.03438, size: [11,12,11], b: "3.0.0.8.1.b.7 8.0.1.9.b.3.7 2.0.1.3.b.3.7 9.0.2.a.b.4.7 1.0.2.2.b.4.7 a.0.3.b.b.8.7 8.0.3.9.1.a.7 2.0.3.3.1.a.7 0.0.3.1.b.8.7 9.0.4.a.1.9.7 1.0.4.2.1.9.7 3.1.0.8.b.1.7 7.1.1.8.b.2.7 3.1.1.4.b.2.7 9.1.7.a.b.9.7 1.1.7.2.b.9.7 8.1.8.9.b.a.7 2.1.8.3.b.a.7 7.1.9.8.b.b.7 3.1.9.4.b.b.7 4.1.a.7.b.b.7 4.6.1.7.7.4.8 7.6.2.8.7.9.8 3.6.2.4.7.9.8 8.6.3.9.7.8.8 2.6.3.3.7.8.8 9.6.4.a.7.7.8 6.6.4.7.7.5.a 4.6.4.6.7.a.8 1.6.4.2.7.7.8 6.6.5.7.7.a.8 0.b.5.b.c.6.d" };
BROUGHT.wallShelf = { s: 0.03438, size: [29,9,7], b: "q.0.0.t.2.6.e o.0.0.q.1.7.f 5.0.0.o.2.6.e 3.0.0.5.1.7.f 0.0.0.3.2.6.e q.0.6.t.2.7.f 5.0.6.o.2.7.f 0.0.6.3.2.7.f o.1.0.q.2.6.e 3.1.0.5.2.6.e o.1.6.q.2.7.f 3.1.6.5.2.7.f p.2.1.r.9.6.9 n.2.1.p.9.6.7 k.2.1.n.8.6.2 i.2.1.k.9.6.4 7.2.1.e.6.5.e 1.2.2.5.5.5.d 7.2.5.e.4.6.e d.4.5.e.6.6.e b.4.5.d.5.6.j 7.4.5.b.6.6.e b.5.5.d.6.6.e" };
BROUGHT.jacket = { s: 0.03438, size: [10,15,4], b: "1.0.1.9.d.3.7 8.0.3.9.d.4.7 6.0.3.8.8.4.8 2.0.3.6.1.4.8 1.0.3.2.d.4.7 9.1.1.a.a.4.7 0.1.1.1.a.4.7 4.1.3.6.c.4.d 2.1.3.4.8.4.8 6.8.3.8.d.4.7 2.8.3.4.d.4.7 4.c.3.6.d.4.7 2.d.0.8.f.1.f" };
BROUGHT.framePic = { s: 0.03438, size: [8,10,2], b: "0.0.0.8.a.1.f 7.0.1.8.a.2.f 0.0.1.7.1.2.f 6.1.1.7.9.2.d 1.1.1.6.2.2.d 0.1.1.1.a.2.f 2.2.1.6.5.2.e 1.2.1.2.9.2.d 2.5.1.6.6.2.d 5.6.1.6.9.2.d 3.6.1.5.8.2.c 2.6.1.3.9.2.d 3.8.1.5.9.2.d 1.9.1.7.a.2.f" };
BROUGHT.fanStopped = { s: 0.03438, size: [21,21,5], b: "7.0.0.e.2.4.e e.1.0.g.3.4.e 5.1.0.7.3.4.e g.2.0.h.4.4.e d.2.0.e.3.4.e 8.2.0.d.8.1.0 7.2.0.8.3.4.e 4.2.0.5.4.4.e h.3.0.i.6.4.e f.3.0.g.4.4.e d.3.0.f.i.1.0 6.3.0.8.i.1.0 5.3.0.6.4.4.e 3.3.0.4.6.4.e 9.3.2.e.4.3.d i.4.0.j.8.4.e f.4.0.h.h.1.0 4.4.0.6.h.1.0 2.4.0.3.8.4.e a.4.2.d.6.3.d 9.4.2.a.5.3.d j.5.0.k.g.4.e 1.5.0.2.g.4.e 4.5.4.h.6.5.f h.6.0.i.f.1.0 3.6.0.4.f.1.0 a.6.2.c.8.3.d k.7.0.l.e.4.e 0.7.0.1.e.4.e i.8.0.j.d.1.0 b.8.0.d.9.1.0 a.8.0.b.d.4.f 8.8.0.a.9.1.0 2.8.0.3.d.1.0 c.9.0.d.a.1.0 b.9.0.c.c.4.f 9.9.0.a.c.4.f 8.9.0.9.a.1.0 2.9.4.j.a.5.f c.a.0.d.b.4.f 8.a.0.9.b.4.f c.b.0.d.j.1.0 8.b.0.9.j.1.0 3.b.2.9.c.3.d c.b.3.d.d.4.d b.c.0.c.j.1.0 9.c.0.a.j.1.0 3.c.2.8.d.3.d d.c.3.g.d.4.d i.d.0.j.h.4.e a.d.0.b.j.1.0 2.d.0.3.h.4.e 3.d.2.7.e.3.d d.d.3.f.e.4.d 3.d.4.i.e.5.f 4.e.2.6.f.3.d d.e.3.e.f.4.d 5.e.4.8.i.5.7 h.f.0.i.i.4.e 3.f.0.4.i.4.e f.h.0.h.j.4.e 4.h.0.6.j.4.e 8.h.4.f.i.5.f d.i.0.f.k.4.e 6.i.0.8.k.4.e f.j.0.g.k.4.e 8.j.0.d.l.4.e 5.j.0.6.k.4.e d.k.0.e.l.4.e 7.k.0.8.l.4.e" };
BROUGHT.packCrate = { s: 0.01719, size: [26,20,18], b: "1.0.0.p.3.i.7 p.0.1.q.c.h.7 0.0.1.1.c.h.7 1.3.0.p.c.2.7 o.3.2.p.d.h.7 1.3.2.2.d.h.7 k.3.3.n.5.6.f g.3.3.j.5.6.f c.3.3.f.5.6.f 8.3.3.b.5.6.f 4.3.3.7.5.6.f k.3.7.n.5.a.f g.3.7.j.5.a.f c.3.7.f.5.a.f 8.3.7.b.5.a.f 4.3.7.7.5.a.f k.3.b.n.5.e.f g.3.b.j.5.e.f c.3.b.f.5.e.f 8.3.b.b.5.e.f 4.3.b.7.5.e.f 2.3.g.o.d.h.7 g.3.h.p.c.i.7 1.3.h.g.5.i.7 k.5.3.n.6.6.r g.5.3.j.6.6.r c.5.3.f.6.6.r 8.5.3.b.6.6.r 4.5.3.7.6.6.r k.5.7.n.6.a.r g.5.7.j.6.a.r c.5.7.f.6.a.r 8.5.7.b.6.a.r 4.5.7.7.6.a.r k.5.b.n.6.e.r g.5.b.j.6.e.r c.5.b.f.6.e.r 8.5.b.b.6.e.r 4.5.b.7.6.e.r b.5.h.g.8.i.c 1.5.h.b.c.i.7 k.6.3.n.a.6.f g.6.3.j.a.6.f c.6.3.f.a.6.f 8.6.3.b.a.6.f 4.6.3.7.a.6.f k.6.7.n.a.a.f g.6.7.j.a.a.f c.6.7.f.a.a.f 8.6.7.b.a.a.f 4.6.7.7.a.a.f k.6.b.n.a.e.f g.6.b.j.a.e.f c.6.b.f.a.e.f 8.6.b.b.a.e.f 4.6.b.7.a.e.f b.8.h.g.c.i.7 l.a.4.m.b.5.d h.a.4.i.b.5.d d.a.4.e.b.5.d 9.a.4.a.b.5.d 5.a.4.6.b.5.d l.a.8.m.b.9.d h.a.8.i.b.9.d d.a.8.e.b.9.d 9.a.8.a.b.9.d 5.a.8.6.b.9.d l.a.c.m.b.d.d h.a.c.i.b.d.d d.a.c.e.b.d.d 9.a.c.a.b.d.d 5.a.c.6.b.d.d 1.c.1.p.d.2.7 0.d.0.q.k.1.6" };
BROUGHT.toolTray = { s: 0.03438, size: [20,24,14], b: "i.0.1.j.l.2.e 1.0.1.2.l.2.e i.0.c.j.l.d.e 1.0.c.2.l.d.e 0.k.0.k.m.1.d j.k.1.k.m.e.d 2.k.1.i.m.e.d 0.k.1.1.m.e.d i.k.2.j.m.c.d 1.k.2.2.m.c.d i.k.d.j.m.e.d 1.k.d.2.m.e.d i.l.1.j.m.2.d 1.l.1.2.m.2.d i.l.c.j.m.d.d 1.l.c.2.m.d.d 0.m.0.k.n.1.e j.m.1.k.n.e.e 0.m.1.1.n.e.e 6.m.2.8.o.6.c 8.m.3.9.o.5.c 5.m.3.6.o.5.c d.m.4.h.o.a.c h.m.5.i.o.9.c c.m.5.d.o.9.c b.m.8.c.n.d.d 9.m.8.a.n.d.c 7.m.8.8.n.d.d 5.m.8.6.n.d.c f.m.b.i.o.d.2 1.m.d.j.n.e.e" };
BROUGHT.broom = { s: 0.06875, size: [6,36,6], b: "0.0.0.6.9.1.3 5.0.1.6.9.6.3 1.0.1.5.8.5.4 0.0.1.1.9.6.3 1.0.5.5.9.6.3 1.8.1.5.9.5.3 2.9.2.4.10.4.2" };
BROUGHT.cells = { s: 0.03438, size: [9,7,6], b: "0.0.0.9.1.6.f 4.1.0.5.7.6.f 5.1.1.8.2.5.d 1.1.1.4.2.5.d 5.1.5.8.6.6.k 1.1.5.4.3.6.k 5.2.1.8.3.5.e 1.2.1.4.3.5.e 5.3.1.8.4.5.d 1.3.1.4.4.5.d 3.3.5.4.6.6.2 1.3.5.3.6.6.k 5.4.1.8.5.5.e 1.4.1.4.5.5.e 5.5.1.8.6.5.d 1.5.1.4.6.5.d" };
BROUGHT.brick = { s: 0.03438, size: [8,4,5], b: "1.0.0.7.3.4.3 7.0.1.8.3.4.3 0.0.1.1.3.4.3 1.0.4.7.1.5.3 6.1.4.7.3.5.3 2.1.4.6.3.5.4 1.1.4.2.3.5.3 1.3.1.7.4.4.3" };
BROUGHT.pack = { s: 0.03438, size: [8,4,5], b: "1.0.0.7.3.4.f 7.0.1.8.3.4.f 0.0.1.1.3.4.f 1.0.4.7.1.5.f 4.1.4.7.3.5.k 3.1.4.4.3.5.f 1.1.4.3.3.5.j 1.3.1.7.4.4.f" };
BROUGHT.ventRound = { s: 0.03438, size: [19,19,3], b: "6.0.0.d.j.2.e d.1.0.f.i.2.e 4.1.0.6.i.2.e a.1.2.b.3.3.d 9.1.2.a.2.3.c 8.1.2.9.3.3.d f.2.0.g.h.2.e 3.2.0.4.h.2.e b.2.2.e.3.3.d 9.2.2.a.8.3.f 5.2.2.8.3.3.d g.3.0.h.g.2.e 2.3.0.3.g.2.e d.3.2.f.4.3.d a.3.2.d.5.3.0 6.3.2.9.5.3.0 4.3.2.6.4.3.d h.4.0.i.f.2.e 1.4.0.2.f.2.e e.4.2.g.5.3.d d.4.2.e.5.3.0 5.4.2.6.5.3.0 3.4.2.5.5.3.d g.5.2.h.e.3.d f.5.2.g.6.3.d a.5.2.f.6.3.f 4.5.2.9.6.3.f 2.5.2.4.6.3.d i.6.0.j.d.2.e 0.6.0.1.d.2.e a.6.2.g.7.3.0 3.6.2.9.7.3.0 2.6.2.3.e.3.d a.7.2.g.8.3.f 3.7.2.9.8.3.f h.8.2.i.9.3.d b.8.2.g.9.3.0 8.8.2.b.b.3.d 3.8.2.8.9.3.0 1.8.2.2.9.3.d h.9.2.i.a.3.c b.9.2.g.a.3.f 3.9.2.8.a.3.f 1.9.2.2.a.3.c h.a.2.i.b.3.d b.a.2.g.b.3.0 3.a.2.8.b.3.0 1.a.2.2.b.3.d 3.b.2.g.c.3.f a.c.2.g.d.3.0 9.c.2.a.h.3.f 3.c.2.9.d.3.0 f.d.2.g.f.3.d a.d.2.f.e.3.f 4.d.2.9.e.3.f 3.d.2.4.f.3.d e.e.2.f.g.3.d a.e.2.e.f.3.0 6.e.2.9.g.3.0 5.e.2.6.f.3.0 4.e.2.5.g.3.d d.f.2.e.h.3.d a.f.2.d.g.3.0 5.f.2.6.h.3.d a.g.2.d.h.3.d 6.g.2.9.h.3.d a.h.2.b.i.3.d 9.h.2.a.i.3.c 8.h.2.9.i.3.d" };
BROUGHT.crateDump = { s: 0.03438, size: [40,27,28], b: "0.0.0.h.2.6.e m.0.2.13.8.k.e 13.0.3.14.8.k.e l.0.3.m.8.k.e 8.0.8.k.1.n.f 3.0.j.6.2.m.c l.0.k.14.2.l.f 7.0.n.b.3.r.d h.0.o.l.4.s.7 2.0.o.3.4.r.d 3.0.p.4.4.q.d 1.0.p.2.4.q.d 8.1.8.k.3.m.e i.1.m.k.3.n.f 9.1.m.i.3.n.e 8.1.m.9.5.n.f 12.2.k.14.i.l.f n.2.k.12.8.l.e l.2.k.n.i.l.f 7.3.8.j.5.m.e h.3.m.j.5.n.f 9.3.m.h.5.n.e 7.3.m.8.7.n.f 6.5.8.i.7.m.e g.5.m.i.7.n.f 8.5.m.g.7.n.e 6.5.m.7.9.n.f 5.7.8.h.8.m.e f.7.m.h.9.n.f 7.7.m.f.8.n.e 5.7.m.6.c.n.f l.8.2.14.a.k.f 5.8.8.h.9.m.f n.8.k.12.a.l.f 7.8.m.f.9.n.f 4.9.8.g.c.m.e e.9.m.g.c.n.f 6.9.m.e.c.n.e 4.9.m.5.e.n.f m.a.2.13.h.k.e 13.a.3.14.h.k.e l.a.3.m.h.k.e z.a.k.12.g.l.e n.a.k.z.b.l.e s.b.k.z.f.l.4 n.b.k.s.g.l.e 3.c.8.f.e.m.e d.c.m.f.e.n.f 5.c.m.d.e.n.e 3.c.m.4.i.n.f 2.e.8.e.g.m.e c.e.m.e.g.n.f 4.e.m.c.g.n.e 2.e.m.3.i.n.f s.f.k.z.g.l.e 1.g.8.d.i.m.f n.g.k.12.i.l.f 4.g.m.d.i.n.f 1.g.m.2.i.n.f m.h.3.13.i.k.e q.i.6.10.q.h.f 10.i.7.11.q.g.f p.i.7.q.q.g.f q.q.7.10.r.g.f" };
BROUGHT.tarp = { s: 0.03438, size: [36,28,28], b: "4.0.0.w.1.s.f w.0.1.y.1.r.f 2.0.1.4.1.r.f y.0.2.z.1.q.f 1.0.2.2.1.q.f z.0.4.10.1.o.f 0.0.4.1.1.o.f r.1.0.w.7.s.7 o.1.0.r.9.r.8 i.1.0.o.9.r.7 f.1.0.i.9.r.8 9.1.0.f.9.r.7 6.1.0.9.9.r.8 4.1.0.6.7.r.7 w.1.1.y.7.q.7 2.1.1.4.7.r.7 y.1.2.z.7.o.8 1.1.2.2.7.q.7 z.1.4.10.7.8.8 0.1.4.1.7.b.8 z.1.8.10.9.n.7 0.1.b.1.9.n.7 z.1.n.10.7.o.7 0.1.n.1.7.o.7 y.1.o.z.7.q.7 w.1.q.y.7.r.8 p.1.r.r.9.s.7 n.1.r.p.9.s.8 g.1.r.n.9.s.7 e.1.r.g.9.s.8 7.1.r.e.9.s.7 5.1.r.7.9.s.8 4.1.r.5.7.s.7 r.7.0.v.9.s.7 5.7.0.6.9.r.7 v.7.1.x.b.q.7 3.7.1.5.b.r.7 x.7.2.y.c.o.7 2.7.2.3.c.q.7 y.7.3.z.b.4.8 1.7.3.2.9.p.7 y.7.4.z.d.o.7 z.7.5.10.9.8.8 0.7.5.1.9.b.8 x.7.o.z.b.p.7 x.7.p.y.c.q.8 w.7.q.x.b.r.8 v.7.q.w.d.r.7 q.9.0.r.a.s.3 9.9.0.a.a.s.3 r.9.1.v.e.r.7 p.9.1.q.e.q.8 i.9.1.p.e.q.7 g.9.1.i.e.q.8 a.9.1.g.e.q.7 7.9.1.9.e.q.8 5.9.1.7.e.q.7 1.9.3.2.b.7.7 1.9.7.2.e.e.8 1.9.e.2.e.n.7 1.9.n.2.b.p.7 p.9.q.q.e.r.7 n.9.q.p.e.r.8 g.9.q.n.e.r.7 e.9.q.g.e.r.8 a.9.q.e.e.r.7 7.9.q.9.e.r.7 5.9.q.7.e.r.8 q.a.1.r.e.q.8 9.a.1.a.e.r.7 q.a.q.r.e.r.7 v.b.1.w.d.q.7 4.b.1.5.d.r.7 w.b.2.x.f.p.7 3.b.2.4.f.q.7 1.b.4.2.d.7.7 1.b.n.2.d.o.7 x.b.o.y.f.p.8 w.b.p.x.f.q.8 x.c.3.y.f.o.7 2.c.3.3.e.p.7 v.d.2.w.h.q.7 4.d.2.5.h.q.7 y.d.5.z.e.n.7 1.d.5.2.e.7.7 q.e.1.r.f.r.3 9.e.1.a.f.r.3 r.e.2.v.i.q.7 p.e.2.q.i.p.8 i.e.2.p.i.p.7 g.e.2.i.i.p.8 a.e.2.g.i.p.7 7.e.2.9.i.p.8 5.e.2.7.i.p.7 2.e.3.3.f.a.7 2.e.a.3.i.i.8 2.e.i.3.i.n.7 2.e.n.3.h.o.7 2.e.o.3.f.p.7 p.e.p.q.i.q.7 n.e.p.p.i.q.8 g.e.p.n.i.q.7 e.e.p.g.i.q.8 a.e.p.e.i.q.7 7.e.p.9.i.q.7 5.e.p.7.i.q.8 q.f.2.r.i.p.8 9.f.2.a.i.q.7 w.f.3.x.i.n.7 3.f.3.4.i.p.7 x.f.4.y.h.o.7 2.f.4.3.h.a.7 w.f.n.x.i.p.8 q.f.p.r.i.q.7 v.h.3.w.k.o.7 4.h.3.5.k.o.7 x.h.5.y.i.n.7 2.h.5.3.i.a.7 v.h.o.w.k.p.8 4.h.o.5.k.p.8 q.i.2.r.j.q.3 9.i.2.a.j.q.3 s.i.3.v.k.p.7 r.i.3.s.l.o.8 p.i.3.q.l.o.8 j.i.3.p.l.o.7 g.i.3.j.l.o.8 a.i.3.g.l.o.7 7.i.3.9.l.o.8 5.i.3.7.k.o.7 w.i.4.x.k.l.7 3.i.4.4.k.e.7 3.i.e.4.l.l.8 w.i.l.x.k.o.8 3.i.l.4.k.o.7 r.i.o.s.l.p.7 p.i.o.q.l.p.7 m.i.o.p.l.p.8 g.i.o.m.l.p.7 d.i.o.g.l.p.8 a.i.o.d.l.p.7 7.i.o.9.l.p.7 5.i.o.7.k.p.8 q.j.3.r.l.o.8 9.j.3.a.l.o.8 q.j.o.r.l.p.7 9.j.o.a.l.p.7 s.k.3.u.l.p.7 6.k.3.7.l.o.7 u.k.4.w.m.h.7 5.k.4.6.n.n.7 4.k.4.5.m.h.7 w.k.6.x.l.l.7 3.k.6.4.l.e.7 u.k.l.x.l.m.8 3.k.l.5.l.m.7 u.k.m.w.n.n.8 4.k.m.5.m.o.8 v.k.n.w.m.o.8 u.k.n.v.n.o.7 5.k.n.6.n.o.8 6.k.o.7.l.p.8 q.l.3.r.m.p.3 9.l.3.a.m.p.3 s.l.4.u.n.o.7 r.l.4.s.n.n.8 j.l.4.q.n.n.7 h.l.4.j.n.n.8 a.l.4.h.n.n.7 8.l.4.9.n.n.8 6.l.4.8.n.o.7 u.k.h.w.n.l.8 4.k.h.5.n.l.8 u.l.l.w.n.m.8 4.l.l.5.n.m.8 r.l.n.s.n.o.7 o.l.n.q.n.o.7 m.l.n.o.n.o.8 f.l.n.m.n.o.7 d.l.n.f.n.o.8 a.l.n.d.n.o.7 8.l.n.9.n.o.7 u.m.4.v.n.h.7 q.m.4.r.n.n.8 9.m.4.a.n.n.8 v.m.5.w.n.h.7 4.m.5.5.n.h.7 4.m.m.5.n.n.8 q.m.n.r.n.o.7 9.m.n.a.n.o.7 q.n.4.r.o.o.3 9.n.4.a.o.o.3 s.n.5.v.p.e.7 r.n.5.s.p.i.8 o.n.5.q.p.n.7 m.n.5.o.p.m.7 l.n.5.m.o.e.7 k.n.5.l.o.a.7 j.n.5.k.o.7.7 i.n.5.j.o.m.8 h.n.5.i.o.8.8 a.n.5.h.o.l.7 8.n.5.9.o.m.8 5.n.5.8.p.l.7 j.n.7.k.o.m.8 h.n.8.i.o.n.7 k.n.a.l.o.m.8 s.n.e.v.p.j.8 l.n.e.m.o.m.8 r.n.j.v.o.m.8 f.n.l.h.o.n.7 a.n.l.f.o.m.8 5.n.l.8.p.m.8 r.n.m.v.p.n.7 m.n.m.o.p.n.8 i.n.m.m.p.n.7 d.n.m.f.p.n.8 a.n.m.d.p.n.7 6.n.m.9.p.n.7 5.n.m.6.p.n.8 q.o.5.r.p.m.8 j.o.5.m.p.6.7 h.o.5.j.p.6.8 a.o.5.h.p.6.7 9.o.5.a.p.m.8 8.o.5.9.p.8.8 a.o.6.g.p.a.7 g.o.8.h.p.j.7 8.o.8.9.p.m.7 h.o.a.i.p.k.7 b.o.a.g.p.c.7 a.o.a.b.p.f.8 i.o.b.j.p.m.7 c.o.c.g.p.e.7 b.o.c.c.p.i.8 j.o.d.k.p.f.8 d.o.e.g.p.f.7 c.o.e.d.p.m.8 k.o.f.l.p.i.8 j.o.f.k.p.m.7 f.o.f.g.p.h.7 d.o.f.e.p.h.7 a.o.f.b.p.m.7 l.o.g.m.p.m.8 d.o.h.e.p.m.8 r.o.i.s.p.m.7 k.o.i.l.p.m.7 b.o.i.c.p.m.7 t.o.j.v.p.l.8 s.o.j.t.p.m.7 u.o.l.v.p.m.8 t.o.l.u.p.m.7 q.o.m.r.p.n.7 f.o.m.i.p.n.7 9.o.m.a.p.n.7 q.p.5.r.q.e.3 9.p.5.a.q.7.3 s.p.6.t.q.7.7 r.p.6.s.q.e.8 m.p.6.q.q.9.7 d.p.6.e.r.c.7 c.p.6.d.q.e.7 a.p.6.c.r.7.7 8.p.6.9.q.7.8 t.p.7.u.q.a.7 s.p.7.t.q.g.8 9.p.7.c.q.8.8 b.p.8.c.q.a.7 9.p.8.b.q.9.8 o.p.9.q.q.d.7 n.p.9.o.q.b.7 a.p.9.b.q.a.8 9.p.9.a.q.g.3 t.p.a.u.q.i.8 b.p.a.c.q.c.8 6.p.b.7.q.m.7 d.p.c.e.q.f.7 7.p.c.8.q.m.7 p.p.d.q.q.e.7 q.p.e.s.q.g.7 8.p.e.9.q.m.7 r.p.g.t.q.i.7 q.p.g.r.q.n.3 m.p.g.n.q.h.7 9.p.g.a.q.m.7 m.p.h.n.q.m.8 a.p.h.b.q.m.7 t.p.i.u.q.l.7 s.p.i.t.q.j.7 n.p.i.o.q.l.7 b.p.j.c.q.m.7 o.p.k.p.q.m.7 p.p.l.q.q.m.7 n.p.l.o.r.m.8 c.p.l.d.q.m.8 9.p.m.a.q.n.3 q.q.6.r.r.b.8 n.q.6.q.r.8.7 c.q.6.d.r.a.7 9.q.6.a.r.9.3 r.q.7.s.r.b.8 b.q.7.c.r.8.7 p.q.8.q.r.b.7 o.q.8.p.r.9.7 s.q.9.t.r.f.8 t.q.b.u.r.i.8 q.q.b.s.r.d.7 r.q.d.s.r.e.7 q.q.d.r.r.g.3 6.q.e.7.r.l.7 s.q.f.t.r.g.7 9.q.g.a.r.j.3 7.q.g.8.r.m.7 8.q.h.9.r.m.7 9.q.j.a.r.m.7 m.q.k.n.r.m.8 a.q.l.b.r.m.7 q.r.6.r.s.d.3 9.r.j.a.s.m.3" };
BROUGHT.tableR = { s: 0.03438, size: [21,22,21], b: "a.0.7.b.2.e.f b.0.8.d.2.d.f 8.0.8.a.2.d.f d.0.a.e.2.b.f 7.0.a.8.2.b.f a.2.9.b.l.c.d b.2.a.c.l.b.d 9.2.a.a.l.b.d 7.k.0.e.m.1.d f.k.1.g.m.2.d 6.k.1.f.l.9.f 5.k.1.6.m.2.d g.k.2.h.m.3.d f.k.2.g.l.j.f 5.k.2.6.l.j.f 4.k.2.5.m.3.d g.k.3.i.l.i.f 3.k.3.5.l.i.f i.k.4.j.m.5.d 2.k.4.3.m.5.d j.k.5.k.m.6.d i.k.5.j.l.g.f 2.k.5.3.l.g.f 1.k.5.2.m.6.d j.k.6.k.l.f.f 1.k.6.2.l.f.f k.k.7.l.m.e.d 0.k.7.1.m.e.d c.k.9.f.l.k.f b.k.9.c.l.a.f 6.k.9.a.l.a.f 6.k.a.9.l.k.f b.k.b.c.l.k.f 9.k.b.a.l.k.f a.k.c.b.l.k.f j.k.f.k.m.g.d 1.k.f.2.m.g.d i.k.g.j.m.h.d 2.k.g.3.m.h.d g.k.i.h.m.j.d 4.k.i.5.m.j.d f.k.j.g.m.k.d 5.k.j.6.m.k.d 7.k.k.e.m.l.d e.l.1.f.m.2.1 7.l.1.e.m.k.2 6.l.1.7.m.2.1 e.l.2.g.m.j.2 5.l.2.7.m.j.2 h.l.3.i.m.4.1 g.l.3.h.m.i.2 4.l.3.5.m.i.2 3.l.3.4.m.4.1 h.l.4.i.m.h.2 3.l.4.4.m.h.2 i.l.5.j.m.g.2 2.l.5.3.m.g.2 j.l.6.k.m.7.1 1.l.6.2.m.7.1 j.l.7.k.m.e.2 1.l.7.2.m.e.2 j.l.e.k.m.f.1 1.l.e.2.m.f.1 h.l.h.i.m.i.1 3.l.h.4.m.i.1 e.l.j.f.m.k.1 6.l.j.7.m.k.1" };
BROUGHT.rattleBin = { s: 0.01719, size: [28,28,23], b: "1.0.0.r.4.n.f r.0.1.s.o.m.f 0.0.1.1.o.m.f 1.4.0.r.o.2.f q.4.2.r.p.m.f 1.4.2.2.p.m.f 2.4.l.q.p.m.f 1.4.m.r.6.n.f 0.6.m.s.8.n.3 1.8.m.r.e.n.f n.e.m.r.o.n.f i.e.m.n.l.n.e 1.e.m.i.o.n.f l.k.3.n.m.9.f 7.k.3.9.m.9.f n.k.4.o.m.8.f k.k.4.l.m.8.f 9.k.4.a.m.8.f 6.k.4.7.m.8.f o.k.5.p.m.7.f j.k.5.k.m.7.f a.k.5.b.m.7.f 5.k.5.6.m.7.f 5.k.c.7.m.i.f 7.k.d.8.m.h.f 4.k.d.5.m.h.f 8.k.e.9.m.g.f 3.k.e.4.m.g.f e.l.4.g.n.a.f g.l.5.h.n.9.f d.l.5.e.n.9.f h.l.6.i.n.8.f c.l.6.d.n.8.f j.l.b.l.n.h.f l.l.c.m.n.g.f i.l.c.j.n.g.f m.l.d.n.n.f.f h.l.d.i.n.f.f d.l.f.f.n.l.f f.l.g.g.n.k.f c.l.g.d.n.k.f g.l.h.h.n.j.f b.l.h.c.n.j.f i.l.m.n.o.n.f k.m.4.o.n.6.e 6.m.4.a.n.6.e m.m.6.o.n.8.e l.m.6.m.n.7.k k.m.6.l.n.8.e 8.m.6.a.n.8.e 7.m.6.8.n.7.k 6.m.6.7.n.8.e l.m.7.m.n.8.e 7.m.7.8.n.8.e b.m.b.d.o.g.f d.m.c.e.o.f.f a.m.c.b.o.g.f e.m.d.f.o.f.f 9.m.d.a.o.f.f 4.m.d.8.n.f.e 6.m.f.8.n.h.e 5.m.f.6.n.g.k 4.m.f.5.n.h.e b.m.g.c.o.h.f 5.m.g.6.n.h.e d.n.5.h.o.7.e g.n.7.i.p.d.f f.n.7.g.o.a.e e.n.7.f.o.8.k d.n.7.e.o.9.e i.n.8.j.p.c.f e.n.8.f.o.9.e j.n.9.k.p.b.f e.n.9.f.p.b.f f.n.a.g.p.c.f i.n.c.m.o.e.e k.n.e.m.o.g.e j.n.e.k.o.f.k i.n.e.j.o.g.e j.n.f.k.o.g.e d.n.f.e.o.g.f c.n.g.g.o.i.e e.n.i.g.o.k.e d.n.i.e.o.j.k c.n.i.d.o.k.e d.n.j.e.o.k.e 1.o.1.r.p.2.f 9.o.7.b.q.d.f f.o.8.g.p.a.f b.o.8.c.q.c.f 8.o.8.9.q.c.f c.o.9.d.q.b.f 7.o.9.8.q.b.f c.o.c.e.p.g.e b.o.c.c.p.e.e a.o.d.b.p.g.e b.o.e.c.p.f.k b.o.f.c.p.g.e f.p.8.j.q.a.e h.p.a.j.q.c.e g.p.a.h.q.b.k f.p.a.g.q.c.e g.p.b.h.q.c.e n.p.h.p.r.n.f p.p.i.q.r.m.f m.p.i.n.r.m.f q.p.j.r.r.l.f l.p.j.m.r.l.f 8.q.8.c.r.a.e a.q.a.c.r.c.e 9.q.a.a.r.b.k 8.q.a.9.r.c.e 9.q.b.a.r.c.e m.r.i.q.s.k.e o.r.k.q.s.m.e n.r.k.o.s.l.k m.r.k.n.s.m.e n.r.l.o.s.m.e" };
}
// </brought>

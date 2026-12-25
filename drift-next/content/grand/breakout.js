// ===== breakout: the way out through the dead fleet (its hulls, its narrows), the Whole as she goes, the lamps of the living; and what is said on the last night (Breakout) =====
// The course runs along x from 0 to 6500 in place "breakfly". breakWay(x) is the line she follows, breakWide(x) how far from it you may be.
//   0     the yard lets go: two hulls of it roll over each other before you
//   520   the field: hulls across your way
//   1380  the ribs: right through what is left of a carrier
//   2060  the rollers: three hulls that turn end over end
//   3080  the slit: two hulls come together, you between them
//   4020  the clearing: the Whole goes by
//   5080  the pull: everything falls after you, one hole ahead (a drive bell)
//   5760  open
const BREAKX = {
  yard: 0,
  field: 520,
  ribs: 1380,
  turn: 2060,
  slit: 3080,
  clear: 4020,
  pull: 5080,
  bell: 5660,
  miss: 5722,
  open: 5760,
  end: 6420,
};
// how much she may wander here (0 where the way is straight)
const breakCalm = x => { let k = smooth(clamp(x / 500, 0, 1)); for (const [a, b] of [[BREAKX.slit - 160, BREAKX.clear + 60], [BREAKX.bell - 260, 9e9]]) k *= 1 - smooth(clamp((x - a + 160) / 160, 0, 1)) * (1 - smooth(clamp((x - b) / 200, 0, 1))); return k; }; // prettier-ignore
const BREAKC = new Float64Array(2);
// the middle of the way at x: BREAKC = [y, z]
function breakWay(x) {
  const k = breakCalm(x);
  BREAKC[0] = k * (30 * Math.sin(x / 233 + 0.4) + 14 * Math.sin(x / 101));
  BREAKC[1] = k * (46 * Math.sin(x / 291 + 2) + 16 * Math.sin(x / 127 + 1));
  return BREAKC;
}
const BREAKW = [[-400, 40], [0, 46], [430, 70], [560, 105], [1300, 100], [1385, 21], [2010, 21], [2090, 110], [3000, 90], [3090, 60], [3960, 60], [4080, 150], [5000, 150], [5420, 80], [5630, 14.5], [5700, 14.5], [5800, 400], [9000, 400]]; // prettier-ignore
function breakWide(x) {
  let i = 1;
  while (i < BREAKW.length - 1 && BREAKW[i][0] < x) i++;
  const [a, p] = BREAKW[i - 1], [b, q] = BREAKW[i]; // prettier-ignore
  return lerp(p, q, clamp((x - a) / (b - a), 0, 1));
}

// ---------- the hulls: a few shapes, used many times ----------
let BREAK_MESHES = null;
function* breakMeshSteps() {
  if (BREAK_MESHES) return BREAK_MESHES;
  const M = {}, o = { wear: 1 }; // prettier-ignore
  // a hauler, whole but for her skin; a tanker, short and round; a long one with her back broken; the two that come together
  oldHull((M.haul = new Boxes()), {
    x0: -190,
    x1: 190,
    R: 34,
    seed: 41,
    step: 24,
    tint: [0.4, 0.36, 0.36],
    at: x => (x > 130 ? 1 - (x - 130) / 110 : x < -160 ? 0.7 : 1),
    broken: x => (Math.abs(x - 40) < 40 ? 0.6 : 0.12),
  });
  oldTower(M.haul, -110, 32, 0, 0.8, 5, 0);
  yield;
  oldHull((M.tank = new Boxes()), {
    x0: -100,
    x1: 100,
    R: 27,
    seed: 17,
    step: 18,
    tint: [0.42, 0.29, 0.25],
    at: x => (Math.abs(x) > 78 ? 0.7 : 1),
    broken: x => (x > 40 ? 0.45 : 0.1),
  });
  oldTruss(M.tank, 80, 150, 0, 0, 8);
  yield;
  oldHull((M.long = new Boxes()), {
    x0: -250,
    x1: 250,
    R: 25,
    seed: 63,
    step: 24,
    tint: [0.33, 0.35, 0.41],
    at: x => (Math.abs(x) > 215 ? 0.6 : 1),
    broken: x => Math.max(0.08, 1 - Math.abs(x) / 90),
  });
  oldTruss(M.long, -90, 90, 0, 0, 9);
  oldTower(M.long, 160, 23, 0, 0.6, 8, 0);
  yield;
  oldHull((M.wall = new Boxes()), {
    x0: -430,
    x1: 430,
    R: 92,
    seed: 29,
    step: 33,
    tint: [0.37, 0.35, 0.38],
    at: x => (Math.abs(x) > 400 ? 0.93 : 1),
    broken: x => 0.1 + 0.25 * hash(Math.floor(x / 66)),
  });
  yield;
  // what still stands out of her side and will meet the other's
  for (let i = 0; i < 26; i++) { const x = -390 + i * 31 + 9 * hash(i), y = (hash(i * 3) - 0.5) * 56, l = 3 + 5 * hash(i * 7); M.wall.box(x, y, 90, x + 1.4, y + 1.4, 93 + l, [0.36, 0.28, 0.22], { rim: 1, turn: [0.3 * (hash(i * 5) - 0.5), 0, 0.2] }); } // prettier-ignore
  // one hoop of the carrier: eight thick bones, plates between some of them, wire
  for (const [n, seed] of [
    ["ribA", 3],
    ["ribB", 11],
    ["ribC", 27],
  ]) {
    const B = (M[n] = new Boxes()), R = 29, w = R * Math.tan(Math.PI / 8); // prettier-ignore
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * 6.2832, h = j => hash(seed + k * 3.1 + j * 7.7), q = { turn: [a, 0, 0], pivot: [0, 0, 0], wear: 1 }; // prettier-ignore
      if (h(1) > 0.12 || k % 4 === 0) B.box(-2, R - 0.4, -w - 0.8, 2, R + 5, w + 0.8, [0.4, 0.31, 0.25], { ...q, rim: 1 });
      else B.box(-2, R - 0.4, -w - 0.8, 2, R + 5, -w * 0.2, [0.4, 0.31, 0.25], { ...q, rim: 1 });
      B.box(-0.7, R - 1.5, -w, 0.7, R - 0.4, w, [0.27, 0.24, 0.26], { ...q, rim: 1 });
      if (h(2) > 0.42) for (let j = 0; j < 2; j++) if (h(3 + j) > 0.3) B.box(2 + j * 21, R + 1.6, -w * 0.96, 22 + j * 21, R + 3.4, w * 0.96, [0.33, 0.33, 0.38].map(v => v * (0.7 + 0.5 * h(5 + j))), q); // prettier-ignore
      B.box(2, R + 0.4, w * 0.55, 44, R + 1.7, w * 0.55 + 1.4, [0.35, 0.24, 0.18], { ...q, rim: 1 });
      if (h(8) > 0.6) B.box(6, R - 6 * h(9) - 2, -0.25, 6.6, R, 0.25, [0.2, 0.18, 0.2], { ...q, rim: 1 }); // (a line that hangs in)
    }
    yield;
  }
  // a bone that has come loose and lies across
  M.bone = new Boxes();
  M.bone.box(-31, -1.7, -1.7, 31, 1.7, 1.7, [0.42, 0.31, 0.24], { rim: 1, wear: 1 });
  for (let i = 0; i < 7; i++)
    M.bone.box(-28 + i * 9, -2.3, -2.3, -26.6 + i * 9, 2.3, 2.3, [0.3, 0.27, 0.28], { rim: 1, wear: 1 });
  // the drive bell: a ring as wide as a street, soot in it
  const D = (M.bell = new Boxes());
  for (let k = 0; k < 20; k++) for (const [x0, x1, r, d, c] of [[-34, -8, 24, 3, [0.3, 0.27, 0.28]], [-8, 14, 20.6, 3, [0.36, 0.3, 0.27]], [14, 32, 18, 4, [0.44, 0.32, 0.24]]]) D.box(x0, r, -r * 0.165, x1, r + d, r * 0.165, c.map(v => v * (0.85 + 0.3 * hash(k * 3 + x0))), { ...o, turn: [(k / 20) * 6.2832, 0, 0], pivot: [0, 0, 0], rim: 1 }); // prettier-ignore
  yield;
  // what she sat in: torn plates all round, so that there is no way but through
  M.fold = new Boxes();
  for (let i = 0; i < 150; i++) {
    const a = i * 2.39996, r = 27 + 11.5 * Math.sqrt(i), h = k => hash(i * 5.1 + k), s = 9 + 9 * h(1); // prettier-ignore
    M.fold.box(
      -3 - 40 * h(2),
      r - s,
      -s * 0.8,
      3 + 20 * h(2),
      r + s,
      s * 0.8,
      [0.34, 0.31, 0.32].map((v, j) => v * (0.6 + 0.6 * h(3)) * (j ? 1 : 1.1)),
      { turn: [a, (h(4) - 0.5) * 0.9, (h(5) - 0.5) * 0.8], pivot: [0, 0, 0], wear: 1, rim: 0.6 },
    );
  }
  yield;
  oldScrap((M.scrap = new Boxes()), 150, [-210, -75, -75], [210, 75, 75], 9, 0.9);
  M.scrap.list = M.scrap.list.filter(b => len2((b.a[1] + b.b[1]) / 2, (b.a[2] + b.b[2]) / 2) > 20);
  // the Marrow as you see her from outside: Bett's tug, a fat short thing with one lamp
  const T = (M.tug = new Boxes());
  T.box(-9, -2.6, -3.4, 6, 3, 3.4, [0.42, 0.32, 0.18], o);
  T.box(6, -1.6, -2.6, 9, 2, 2.6, [0.36, 0.27, 0.17], o);
  T.box(1, 3, -2.2, 6, 5.4, 2.2, [0.16, 0.3, 0.3], o);
  T.box(6, 3.7, -1.8, 6.1, 4.8, 1.8, [1, 0.7, 0.35], { glow: 0.12 }); // prettier-ignore
  for (const q of [-1, 1]) (T.box(-13, -1.6, q * 3.6 - 1.5, -4, 1.4, q * 3.6 + 1.5, [0.3, 0.27, 0.28], o), T.box(-14, -1.1, q * 3.6 - 1.1, -13, 0.9, q * 3.6 + 1.1, [1, 0.55, 0.2], { glow: 0.2 }), T.box(9, -0.4, q * 2 - 0.3, 14, 0.2, q * 2 + 0.3, [0.5, 0.33, 0.14], { ...o, rim: 1 })); // prettier-ignore
  yield;
  yield* breakWholeSteps(M);
  for (const [k, p, c] of [["haul", 0.5, 90], ["tank", 0.45, 80], ["long", 0.45, 90], ["wall", 0.8, 110], ["ribA", 0.35, 0], ["ribB", 0.35, 0], ["ribC", 0.35, 0], ["bone", 0.25, 0], ["bell", 0.4, 0], ["fold", 0.7, 0], ["scrap", 0.3, 120], ["tug", 0.12, 0], ["whole", 0.5, 70]]) Object.assign(M[k], { pixel: p, cell: c }); // prettier-ignore
  return (BREAK_MESHES = M);
}
// the Whole from outside, bow along x: forty ships' best pieces, no two alike, and every one of her windows lit
function* breakWholeSteps(M) {
  const B = (M.whole = new Boxes()),
    C = [[0.33, 0.2, 0.15], [0.17, 0.24, 0.26], [0.34, 0.3, 0.24], [0.25, 0.26, 0.31], [0.29, 0.23, 0.18], [0.22, 0.24, 0.23]], // prettier-ignore
    n = 13;
  for (let i = 0; i < n; i++) {
    const x = -78 + i * 12, r = 15 * Math.sin(0.5 + (i / n) * 2.35) + 3, h = k => hash(i * 7.3 + k * 1.7); // prettier-ignore
    for (let k = 0; k < 8; k++) {
      const q = { turn: [(k / 8) * 6.2832, 0, 0], pivot: [x, 0, 0], wear: 0.5, rim: 1 }, w = r * 0.42, c = C[Math.floor(hash(i * 3.3 + k * 5.7) * 5.99)], u = 0.5 + 1.3 * hash(i + k * 9); // prettier-ignore
      B.box(x + 0.4, r - 1.5, -w, x + 11.7, r + u, w, c, q);
      B.box(x - 0.5, r - 1, -w - 0.4, x + 0.7, r + 2.1, w + 0.4, [0.5, 0.36, 0.2], q);
      // her windows: each from another ship, each another size
      if (hash(i * 5 + k * 3.1) < 0.86) for (let j = 0, m = 1 + Math.floor(3 * hash(i + k * 2.7)); j < m; j++) { const a = x + 1.4 + (j * 9.4) / m, l = (6.4 / m) * (0.6 + 0.4 * hash(j + k)), v = (hash(i * 2 + j + k) - 0.5) * w * 0.9, z = 0.7 + 1.2 * hash(i + j * 4 + k); B.box(a, r + u, v - z, a + l, r + u + 0.14, v + z, [[1, 0.66, 0.3], [1, 0.8, 0.52], [1, 0.52, 0.2], [0.85, 0.85, 0.75]][Math.floor(3.99 * hash(i + k + j * 6))], { ...q, glow: 0.16 }); } // prettier-ignore
    }
    if (h(1) > 0.5) B.box(x + 3, r + 1, -1, x + 5, r + 7 + 8 * h(2), 1, C[i % 6], { wear: 0.7, rim: 1 });
    yield;
  }
  // the lens in her head, the valve's bright ring, her four bells
  for (let k = 0; k < 12; k++)
    (B.box(82, 8, -2.3, 88, 10, 2.3, [0.55, 0.4, 0.2], { turn: [(k / 12) * 6.2832, 0, 0], pivot: [85, 0, 0], rim: 1 }),
      B.box(-12, 21, -5.9, -8, 23, 5.9, [0.62, 0.44, 0.2], { turn: [(k / 12) * 6.2832, 0, 0], pivot: [-10, 0, 0], rim: 1 }));
  for (const t of [0, 0.7854]) B.box(84, -5.6, -5.6, 85, 5.6, 5.6, [1, 0.86, 0.6], { turn: [t, 0, 0], glow: 0.3 });
  for (const [y, z] of [[7, 7], [7, -7], [-7, 7], [-7, -7]]) for (let k = 0; k < 8; k++) (B.box(-100, 4.4, -1.9, -78, 5.6, 1.9, [0.32, 0.27, 0.27], { turn: [(k / 8) * 6.2832, 0, 0], pivot: [-90, 0, 0].map((v, j) => (j === 1 ? y : j ? z : v)), rim: 1 }), 0); // prettier-ignore
  yield;
}

// ---------- the course ----------
// a hull in it. mesh, where (x along the way, y and z off its middle there), how it lies, how it turns (radians a second), its solid line along its own x: [from, to, thick]
const BREAK_HULLS = [
  // the yard lets go: they roll over one another, and you go out under them
  { m: "haul", x: 330, y: 74, z: -30, turn: [1.2, 0, 0], spin: [-0.02, 0, 0.12], go: [0, -2.6, 2.4], hit: [-185, 160, 34], from: 0 },
  { m: "tank", x: 400, y: -62, z: 40, turn: [1.9, 0.2, 0], spin: [0.02, 0.01, -0.16], go: [0, 1.6, -2], hit: [-100, 100, 27], from: 0 },
  { m: "long", x: 200, y: 20, z: -105, turn: [0.12, 0.05, 1], spin: [0.012, 0, 0.1], hit: [-245, 245, 25], from: 0 },
  { m: "haul", x: 120, y: -40, z: 108, turn: [-0.1, -0.04, 2], spin: [-0.01, 0, -0.08], hit: [-185, 160, 34], from: 0 },
  // the field
  { m: "long", x: 640, y: -52, z: 0, turn: [1.5, 0.12, 0.4], spin: [0, 0, 0.03], hit: [-245, 245, 25] },
  { m: "haul", x: 760, y: 58, z: 20, turn: [1.1, -0.1, 0.2], spin: [0.006, 0, 0.02], hit: [-185, 160, 34] },
  { m: "tank", x: 860, y: -8, z: -58, turn: [0.5, 1.2, 0], spin: [0.02, 0.02, 0.02], hit: [-100, 100, 27] },
  { m: "haul", x: 960, y: 6, z: 72, turn: [1.4, 1.35, 0], spin: [0, 0, 0.03], hit: [-185, 160, 34] },
  { m: "long", x: 1060, y: 14, z: -56, turn: [1.75, 1.2, 0], spin: [0, 0.004, 0.02], hit: [-245, 245, 25] },
  { m: "tank", x: 1150, y: -46, z: 18, turn: [1.2, 0.2, 0], spin: [0.03, 0, 0.05], hit: [-100, 100, 27] },
  { m: "haul", x: 1250, y: 66, z: 0, turn: [1.9, 0.1, 1], spin: [0.004, 0, 0.02], hit: [-185, 160, 34] },
  // bones lie across the ribs
  ...[[1520, 0.3, 8, 0], [1610, 1.6, -4, 9], [1700, 2.5, 2, -8], [1782, 0.9, -9, 2], [1864, 2.0, 7, 7], [1946, 1.35, 4, -7]].map(([x, a, y, z]) => ({ m: "bone", x, y, z, turn: [Math.PI / 2, a, 0], hit: [-31, 31, 2] })), // prettier-ignore
  // the rollers: end over end, like the hands of a clock, one after the other
  { m: "long", x: 2280, y: 0, z: 0, turn: [Math.PI / 2, 0.2, 0], spin: [0, 0.36, 0], hit: [-245, 245, 25], off: 34 },
  { m: "haul", x: 2520, y: 0, z: 0, turn: [Math.PI / 2, 1.8, 0], spin: [0, -0.42, 0], hit: [-185, 160, 34], off: -46 },
  { m: "long", x: 2760, y: 0, z: 0, turn: [Math.PI / 2, 0.9, 0], spin: [0, 0.5, 0], hit: [-245, 245, 25], off: 30 },
  // round the clearing, for the eye
  { m: "haul", x: 4300, y: -150, z: -170, turn: [0.6, 0.1, 0], hit: [-185, 160, 34] },
  { m: "long", x: 4700, y: 170, z: -140, turn: [0.2, -0.2, 0], hit: [-245, 245, 25] },
  { m: "tank", x: 4900, y: -120, z: 130, turn: [1.2, 0.3, 0], hit: [-100, 100, 27] },
  // the pull: they come in from all sides
  { m: "tank", x: 5210, y: 70, z: 30, turn: [1.0, 0.5, 0], spin: [0.08, 0.05, 0.1], go: [6, -5, -3], hit: [-100, 100, 27], from: 5000 },
  { m: "haul", x: 5330, y: -84, z: -20, turn: [1.4, 0.2, 0], spin: [0.03, 0, 0.1], go: [5, 4.5, 2], hit: [-185, 160, 34], from: 5000 },
  { m: "tank", x: 5440, y: 10, z: -80, turn: [0.4, 0.9, 0], spin: [0.05, 0.05, 0.1], go: [4, 0, 5], hit: [-100, 100, 27], from: 5060 },
]; // prettier-ignore

// ---------- what is said ----------
// who they are, until Folk's rows are there (content/grand/folk.js)
const BREAK_FOLK = {
  toll: { voice: "woman", name: "Toll", look: { h: 1.74, fat: -0.4, broad: 0.94, fem: true, skin: 2, hair: [0.62, 0.6, 0.58], style: "bun", chin: "strong", nose: "straight", old: true, gaunt: 0.3, top: "coat", long: true, suit: [0.26, 0.27, 0.3], under: [0.44, 0.41, 0.36], dark: [0.14, 0.14, 0.17], glove: "full" } },
  hadek: { voice: "deep", name: "Hadek", look: { h: 1.9, fat: 0.4, broad: 1.16, build: 2, skin: 4, hair: [0.2, 0.18, 0.17], style: "buzz", chin: "square", nose: "broken", beard: "short", top: "apron", suit: [0.32, 0.24, 0.18], under: [0.24, 0.27, 0.3], dark: [0.16, 0.15, 0.17], knees: true } },
  bett: { voice: "tired", name: "Bett", look: { h: 1.62, fat: 0.4, broad: 1, fem: true, skin: 4, hair: [0.5, 0.46, 0.42], style: "bun", chin: "round", nose: "broad", old: true, top: "jacket", suit: [0.42, 0.3, 0.16], under: [0.3, 0.22, 0.18], scarf: [0.5, 0.2, 0.13], dark: [0.18, 0.16, 0.16] } },
  oru: { voice: "old", name: "Oru", look: { h: 1.68, fat: -0.5, broad: 0.9, skin: 11, hair: [0.72, 0.7, 0.66], style: "monk", chin: "pointed", nose: "broad", old: true, gaunt: 0.5, beard: "short", top: "vest", suit: [0.28, 0.31, 0.26], under: [0.42, 0.37, 0.3], dark: [0.17, 0.16, 0.17] } },
  ammet: { voice: "low", name: "Ammet", look: { h: 1.77, fat: 0, broad: 1.02, skin: 8, hair: [0.12, 0.1, 0.1], style: "short", chin: "square", nose: "straight", goggles: true, top: "apron", suit: [0.24, 0.3, 0.31], under: [0.36, 0.24, 0.17], dark: [0.14, 0.14, 0.17], glove: "open" } },
  lisk: { voice: "high", name: "Lisk", look: { h: 1.66, fat: -0.4, broad: 0.92, fem: true, skin: 6, hair: [0.3, 0.17, 0.11], style: "ponytail", chin: "pointed", nose: "straight", top: "jersey", suit: [0.4, 0.23, 0.15], under: [0.42, 0.4, 0.35], dark: [0.17, 0.16, 0.19] } },
  sethe: { voice: "woman", name: "Sethe", look: { h: 1.75, fat: -0.1, broad: 1.02, fem: true, skin: 7, hair: [0.15, 0.13, 0.13], style: "short", chin: "strong", nose: "broken", top: "vest", suit: [0.17, 0.2, 0.26], under: [0.3, 0.29, 0.3], dark: [0.13, 0.13, 0.16] } },
}; // prettier-ignore
// three more who wear one, for whom there was never time
const BREAK_REST = {
  breaka: { voice: "low", name: "Corr", look: { h: 1.8, fat: 0.1, broad: 1.04, skin: 5, hair: [0.16, 0.12, 0.1], style: "short", chin: "strong", nose: "broad", stubble: 0.6, top: "jacket", suit: [0.3, 0.26, 0.24], under: [0.24, 0.3, 0.32], dark: [0.16, 0.15, 0.17] } },
  breakb: { voice: "woman", name: "Maddo", look: { h: 1.64, fat: 0.3, broad: 0.96, fem: true, skin: 10, hair: [0.2, 0.17, 0.16], style: "bun", chin: "round", nose: "straight", top: "vest", suit: [0.36, 0.31, 0.2], under: [0.32, 0.2, 0.16], dark: [0.17, 0.15, 0.16] } },
  breakc: { voice: "mid", name: "Yev", look: { h: 1.72, fat: -0.4, broad: 0.95, skin: 1, hair: [0.44, 0.34, 0.24], style: "short", chin: "pointed", nose: "broken", gaunt: 0.4, top: "jersey", suit: [0.21, 0.27, 0.33], under: [0.38, 0.35, 0.3], dark: [0.15, 0.15, 0.18] } },
}; // prettier-ignore
const breakFolk = id => (typeof FOLK === "object" && FOLK[id]) || BREAK_FOLK[id] || BREAK_REST[id];
const breakSpeaker = id => { const f = breakFolk(id) || {}; return { id, name: f.name || id, voice: f.voice || "mid" }; }; // prettier-ignore

// ---- in the flight: [x, who (the first who is with you), words, more: from when it is true]. "ship": whoever sits beside you
const BREAK_FLY = [
  [
    14,
    "bett",
    "She's patched, not mended. Go gently. No. Forget that. Go.",
    () => breakCame("bett") && breakIs("end") !== "alone",
  ],
  [14, "bett", "", () => breakIs("end") === "alone"],
  [
    120,
    "ship",
    "It's stuffy in here. ...Where's your air plant? You gave it to who? All right. All right. Then we don't talk much.",
    () => fact("lung.third") === "plant",
  ],
  [250, "ship", "Under. Under them, not over!"],
  [560, "ship", "They're all moving. They never move.", () => 1],
  [
    680,
    "bett",
    "I've nineteen in my hold, and not one of them's making a sound. They're used to holding their breath.",
    () => fact("folk.told.sefa") && fact("lung.folk") === "out",
  ],
  [1880, "ship", "My lips are cold. Is that the air? Don't answer. Fly.", () => fact("lung.third") === "plant"],
  [
    780,
    "oru",
    "That dark one, she's the one that breathed. There was a lamp in her. There isn't now.",
    () => fact("lung.folk") === "lost",
  ],
  [1000, "bett", "It was holding all of it. Her yard. One knot, and all those ships on it."],
  [1290, "ship", "There's a carrier across the way. What is left of one. Straight through her ribs."],
  [1760, "oru", "Bones lying loose in here. I counted six from the window, once."],
  [2080, "ship", "Out. Now the big ones. They turn. Wait for the end to go by, then in."],
  [2960, "bett", "Those two are coming together. Don't look at the walls, look at the dark between."],
  [3420, "ship", "Faster. Faster than that!"],
  [4110, "", ""], // (the Whole: breakWholeSay)
  [
    5090,
    "bett",
    "It has got us by the coat, all of it. There's a drive bell ahead, in that fold. It's a hole. It's the only one.",
  ],
  [5480, "ship", "Through the bell! Middle of it!"],
];
// while the Whole goes by: seconds after the clearing opens
const BREAK_WHOLE = {
  all: [[2, "ship", "Look. Up there. She's got every lamp on."], [7, "toll", "I said I would never again be on a ship that somebody could be put off of."], [14, "toll", "It turns out there is only one way to build that. You go alone."], [21, "toll", "Your ring was the best I ever heard. I wanted to say so."]],
  word: [[2, "ship", "There she goes."], [6, "toll", "All windows. I counted them this morning, and I shall count them tonight."], [13, "toll", "I kept it, runner. To the letter. Tell somebody that, who writes things down."], [20, "ship", "She did, you know. She did keep it."]],
  chair: [[2, "ship", "She has taken her out by herself."], [7, "toll", "You have my chair. I have my ship. I think we both paid too much."], [14, "toll", "This iron is cold. In all these years not one of you told me it was cold."]],
  alone: [[2, "", "Every window is lit. There are people in them, at a long table. Some of them are standing."], [9, "toll", "I had thirty seconds to decide whether to ring for you. I didn't ring for you."], [17, "toll", "They have no iron on. They are staying for supper. Think of us, if you like."]],
}; // prettier-ignore
const BREAK_PICKS = {
  again: ["Breathe. She still flies.", "Again. The same hole, only faster.", "I've got you. I've got you. Go on."],
  hit: ["That was a piece of us.", "Hold on back there!", "She'll take one more of those. Maybe one."],
  miss: ["Down! Down, down, down...", "It's coming down on the hole! Go!"],
  slit: ["We are through. We are through!"],
};
const breakPick = k => BREAK_PICKS[k][Math.floor(Math.random() * BREAK_PICKS[k].length)];
// who sits beside you
const breakMate = () =>
  breakIs("end") === "alone"
    ? ""
    : [...(breakIs("mine") || []), "oru", "sethe", "lisk", "ammet", "hadek"].find(breakCame) || (breakCame("bett") ? "bett" : "");
const breakVoice = id => breakSpeaker((id && id !== "ship" && (breakCame(id) || id === "toll") && id) || breakMate() || "bett");
function breakVoices(x, dt) {
  const F = BREAKF;
  if (F.dead) return;
  for (const l of BREAK_FLY)
    if (x > l[0] && x < l[0] + 160 && !F.said.has(l)) {
      F.said.add(l);
      if (!l[2] || (l[3] && !l[3]()) || (!breakMate() && l[1] !== "toll")) continue;
      if (l[1] !== "ship" && !breakCame(l[1]) && !breakMate()) continue;
      stageSub(l[2], breakVoice(l[1]), 2.4);
    }
  if (x > BREAKX.clear - 40 && x < BREAKX.pull) {
    F.ct = (F.ct || 0) + dt;
    for (const l of BREAK_WHOLE[breakIs("end")] || BREAK_WHOLE.all) if (F.ct > l[0] && !F.said.has(l)) (F.said.add(l), stageSub(l[2], l[1] ? breakVoice(l[1]) : null, 3)); // prettier-ignore
  } else F.ct = 0;
  if (
    F.mood !== (F.mood = x > BREAKX.clear - 40 && x < BREAKX.pull - 60 ? "awe" : x >= BREAKX.pull - 60 ? "last" : "chase") &&
    typeof score === "function"
  )
    score({ awe: "wonder", last: "boss", chase: "run" }[F.mood], F.mood === "awe" ? 4 : 1); // (the last stretch: all of it at once)
}

// the last minute: [seconds after the last hull, who, words, how long]
function breakLast() {
  const solo = breakIs("end") === "alone", bett = breakSpeaker("bett"), mate = solo ? bett : breakVoice("ship"), out = []; // prettier-ignore
  const say = (t, who, words, secs) => out.push([t, who, words, secs]);
  if (solo) say(3.4, null, "Nobody says anything. There is nobody to say it.", 3);
  else say(3.4, mate, "Listen. ...Nothing. Nothing's falling.", 3);
  if (fact("eye.signal") === "fleet")
    say(
      9.5,
      solo ? null : mate,
      solo
        ? "Then, very far ahead, one lamp. Three long. Three long. You sent that, once. Somebody wrote it down."
        : "There. One lamp. It's blinking. Three long. ...That's what you sent them. They're holding a door.",
      5.5,
    );
  else
    say(
      9.5,
      solo ? null : mate,
      solo ? "Then, very far ahead, one lamp. Then ten. Then all of them." : "There. One lamp. No. Oh. Oh, look at them.",
      4,
    );
  if (fact("lung.third") === "plant")
    say(
      15.5,
      bett,
      solo
        ? "Runner? It's Bett. Don't shoot. I've a tug and no collar on, and you've no air plant, you fool. Hold still. That bump's the hose."
        : "Hold still, runner. You gave your air away, so you're having some of mine. That bump's the hose.",
      6,
    );
  else if (solo)
    say(
      15.5,
      bett,
      "Runner? It's Bett. Don't shoot. I have a tug, and I've got no collar on, and I don't know where one goes.",
      6,
    );
  else if (breakCame("oru"))
    say(
      15.5,
      breakSpeaker("oru"),
      "Thirty-one years I've counted hulls, and never one with a light in it. I've lost count. Let me have lost count.",
      6,
    );
  else say(15.5, bett, "Forty years behind them, and I never once saw them all. Look how slow they go.", 5);
  // and somebody from the beginning
  const man = fact("taken.man"), f = { crackle: { name: "The open channel", voice: "old", id: "far:hob" } }; // prettier-ignore
  out.push([22, null, "", 0, () => sfx("adsplutter" in SFX ? "adsplutter" : "whizz", null, 0.4)]);
  if (man === "sold" || man === "stayed" || (!man && fact("big.man") !== "dead")) {
    const him = { name: "The open channel", voice: (FOLK.man && FOLK.man.voice) || "low", id: "man" };
    say(22.6, him, "...every third watch, on this channel. I'm calling a runner. Small ship. No house.", 4.6);
    out.push([
      28,
      him,
      fact("cross.job.pot")
        ? "I've cooked. It's worse than yours. I've put two bowls out all the same. That's all. I'll call again."
        : "I don't know if you hear this. I've kept your seat. That's all. I'll call again.",
      5.5,
    ]);
    out.push([34.5, solo ? bett : mate, "Is that for you?", 2.5]);
  } else {
    const hob = { name: "The open channel", voice: "hob", id: "hob" };
    say(22.6, hob, "...Kid? You in there? It's Hob. Berth Thirty-one. I ask this every third watch, they think I'm soft.", 5);
    out.push([29, hob, "I haven't given your berth away. It's not about the rent.", 4.5]);
    out.push([35, solo ? bett : mate, "Is that for you?", 2.5]);
  }
  return out;
}

// ---------- the end card of the whole story ----------
const BREAK_TITLES = { all: ["Nobody's scrap", "Every light went out at once, and nobody was alone in the dark."], alone: ["One got out", "You went through the steam, and you did not say goodbye."], word: ["To the letter", "She kept it. You held her to it, out loud, in front of everybody."], chair: ["The chair", "You had the keys in your hand, and everybody was looking at you."] }; // prettier-ignore
// the label she wrote for you. (On the first day she could not yet tell what you were.)
const BREAK_LABEL = {
  all: "Let go of everything. Worth more than the rest together.",
  alone: "Quick. Would not be kept.",
  word: "Remembers what was said.",
  chair: "Sat down. Got up again.",
};
const breakLabel = () =>
  breakIs("chair") === "kept" ? "She left it empty. You have her pen now." : BREAK_LABEL[breakIs("end")] || BREAK_LABEL.all;
const breakList = a => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1]);
// what you did over the whole story, in plain words
function breakSum() {
  const f = k => fact(k), end = breakIs("end"), kept = breakIs("chair") === "kept", free = [], not = [], know = [], open = []; // prettier-ignore
  const who = ["bett", "oru", "ammet", "lisk", "quill", "nell", "jory", "sethe", "breaka", "breakb"].filter(id => id !== "sethe" || f("pledge.sethe") === "caught" || breakCame("sethe")), name = id => breakFolk(id).name, came = who.filter(breakCame), left = who.filter(id => !breakCame(id)); // prettier-ignore
  // free
  if (kept) not.push("You. Nine people and a chair. You said it was only until you were out");
  else
    free.push(
      end === "word"
        ? "You. The iron came off with a click, like any other thing that is finished"
        : end === "all"
          ? "You. The ring is still round your neck, and it is only iron"
          : end === "chair"
            ? "You. You laid the fork down flat, and yours went dark with the others"
            : "You. You went a way you had looked for yourself",
    );
  if (came.length && !kept)
    free.push(
      end === "alone"
        ? "Bett. When the rings went dark she stood up, and took her tug, and came after you"
        : breakList(came.map(name)) + (came.length > 1 ? " came with you" : " came with you"),
    );
  if (kept && came.length)
    not.push(breakList(came.map(name)) + ". They came along. Nobody asked them, and nobody asked you to ask");
  if (left.length)
    not.push(
      end === "alone"
        ? breakList(left.map(name)) +
            ". Aboard the Whole, at a table, with no iron on. " +
            (left.some(id => breakAsked(id) === "yes") ? "They had said yes to you" : "You never asked them")
        : breakList(left.map(name)) + " went aboard the Whole. No iron, and no way home",
    );
  const h = breakIs("hadek");
  if (h === "with") free.push("Hadek. He held a gate up for all of you, and then somebody held it for him");
  else if (h === "stayed") not.push("Hadek. He held the gate until the last of you was under it");
  else if (h === "dead") not.push("Hadek. He walked her lines every night for nine years. Nobody walked them that night");
  else if (h === "whole")
    free.push("Hadek, he would say. He went with her because he wanted to. He was the first she ever asked");
  // the others, from before
  const lung = f("lung.end"), lf = f("lung.folk"); // prettier-ignore
  if (f("lung.third") === "plant") open.push("Your own ship has no air plant. She goes as far as a hose goes, from Bett's");
  if (lf === "out" && !f("folk.told.sefa"))
    free.push(
      "Nineteen people out of the Old Wind. Nobody told them which door, so they went aboard the Whole. She gave them the bunks by the pipe",
    );
  else if (lf === "out")
    free.push(
      f("lung.saved")
        ? `${f("lung.saved")} people out of the Old Wind. They have never seen a lamp that wasn't their own`
        : "The people out of the Old Wind",
    );
  else if (lung === "took" || lf === "lost") not.push("The people in the Old Wind. The lung stands still, and it was you");
  else if (lf === "thin") open.push("The Old Wind breathes on half a chest");
  else if (lung === "left" || lung === "third")
    free.push("The Old Wind still breathes, once every twenty seconds. Now you know for whom");
  const man = f("taken.man");
  if (man === "stayed" || f("big.man") === "stays")
    free.push("The man you carried for. He chose where he sits, and he calls every third watch");
  else if (man === "sold")
    open.push("The man you carried for was sold on, alive. He calls every third watch, and he doesn't say from where");
  else if (man === "dead" || f("big.man") === "dead")
    not.push("The man you carried for. You said his part of it, on the way, to nobody");
  // the gun, and the one it was taken from
  const s = f("pledge.sethe");
  if (s === "friend" && !who.includes("sethe"))
    know.push("Sethe Varn. She tells people the number on that gun, and who carries it");
  else if (s === "dead") not.push("Sethe Varn, over a gun that was hers");
  if (f("tamo.end") === "enemy") open.push("Tamo wants a door paid for");
  else if (f("pledge.fell")) open.push("Forty years of other people's lives lie on Tamo's floor. Some of them are being fetched");
  // who knows
  know.push(
    {
      all: `Orsa Toll. She went out${left.length || h === "whole" ? "" : " alone"}, in the only ship she ever trusted`,
      word: "Orsa Toll. She kept it to the letter, and she will want that remembered",
      alone: "Orsa Toll. She had the seconds to ring for you, and she let them go by",
      chair: "Orsa Toll, with her own iron on. She put it on herself",
    }[end],
  );
  if (breakIs("answer")) know.push("Somebody who calls every third watch. You said your name, and he had to sit down");
  if (f("big.vada") === "word") know.push("Vada. She won't say it");
  else if (f("big.alarm")) know.push("Eleven thousand people on one great ship");
  if (f("big.ren") === "beaten") know.push("Ren. She knows your face");
  // open
  if (f("quota.kept") && [].concat(f("quota.kept")).length) open.push("What you kept back from her list is under your bunk");
  if (f("eye.saw") || f("eye.end"))
    open.push(
      f("eye.end") === "burnt"
        ? "The Long Look is blind. Whoever cut the ships from the feed will be glad"
        : "Somebody could stand at the Long Look and count who is still on the feed",
    );
  open.push("Who struck those ships off the count. She didn't know either");
  open.push("Berth Thirty-one. Your lamp is still on");
  return [
    ["Free", free],
    ["Not free", not],
    ["Who knows you", know],
    ["Still open", open],
  ].filter(q => q[1].length);
}
const breakCard = () => [
  (BREAK_TITLES[breakIs("end")] || BREAK_TITLES.all)[0],
  `${(BREAK_TITLES[breakIs("end")] || BREAK_TITLES.all)[1]}<br><b>On your label:</b> ${breakLabel()}<br><br>` + breakSum().map(([h, all]) => `<b>${h}</b><br>${all.join(".<br>")}.`).join("<br><br>"), // prettier-ignore
];

// =====================================================================================================================
// ===== the last night: what stands in the hall for it, who sits where, and everything that is said =====
// =====================================================================================================================
// The place is "breaknight": the Gather as Yard built it, with her table in it. North is -z: Toll sits at the north end, Hadek stands at the south end
const BREAKT = { x: 51.1, z0: -2.2, z1: 6.8, y: 0.78, w: 50.1, e: 52.1, h: 0.46, toll: [51.1, -3.15, Math.PI / 2], hadek: [51.1, 7.95, -Math.PI / 2], you: { x: 50.1, z: 1.7, h: 0.46, yaw: 0 } }; // prettier-ignore
const BREAK_DESK = 0.8; // how high the top of her desk is
const breakSeat = (side, i) => ({ x: side ? BREAKT.e : BREAKT.w, z: -1.1 + i * 1.4, h: BREAKT.h, yaw: side ? Math.PI : 0 });
// who has which place at her table ([side: 1 east, 0 west; number from the north]); the last one on the west side is kept for somebody who is dead
const BREAK_SEATS = { oru: [1, 0], lisk: [1, 1], quill: [1, 2], ammet: [1, 3], jory: [1, 4], breaka: [1, 5], nell: [0, 0], sethe: [0, 1], bett: [0, 3], breakb: [0, 4] }; // prettier-ignore
// where they are before supper: [x, z, yaw] and what their hands do there
const BREAK_EVE = {
  toll: [47.2, 5.6, Math.PI, [["look", [39, 14, 0]], ["wait", 6], ["touch", 1, [46.9, 1.2, 5.6], [1, 0, 0], 0.6, 0.3, "palm"], ["wait", 1.5], ["rest", 1, 0.8], ["look", [51, 1, 2]], ["wait", 5]]],
  hadek: [51.1, 7.95, -Math.PI / 2, [["look", [39, 9, 6]], ["wait", 4], FOLK_POSE.neck, ["wait", 1.4], FOLK_POSE.low, ["look", [55, 2, 7]], ["wait", 5]]],
  oru: [22.9, -8.6, 0, [["look", [39, 14, 0]], ["wait", 6], FOLK_POSE.holdR, FOLK_POSE.holdL, ["wait", 1.2], FOLK_POSE.low, ["wait", 5]]],
  ammet: [61.6, -18.68, -Math.PI / 2, [["look", [62.8, 1.2, -20]], ["touch", 1, [61.8, 0.95, -19.86], [0, -1, 0], 0.6, 0.6, "pinch"], ["wait", 6], ["rest", 1, 0.6], ["wait", 4]], { x: 61.6, z: -18.68, h: 0.45, yaw: -Math.PI / 2 }],
  lisk: [29, 18.5, -Math.PI / 2, [["touch", 0, [28.8, 0.96, 19], [0, -1, 0], 0.8, 0.5, "palm"], ["look", [39, 22, 6]], ["wait", 9], FOLK_POSE.neck, ["wait", 2], FOLK_POSE.low, ["wait", 5]]],
  nell: [53.2, 4.4, Math.PI, [["touch", 1, [52.0, 0.82, 4.2], [0, -1, 0], 0.7, 0.4, "palm"], ["wait", 1.4], ["rest", 1, 0.6], ["look", [51, 0.8, 6]], ["wait", 2], ["walk", [[53.2, 2.4]], 0.7, Math.PI], ["touch", 0, [52.0, 0.82, 2.6], [0, -1, 0], 0.7, 0.4, "palm"], ["wait", 1.4], ["rest", 0, 0.6], ["walk", [[53.2, 4.4]], 0.7, Math.PI]]],
  quill: [48.9, -0.4, 0, [["touch", 1, [49.95, 0.5, -0.3], [0, -1, 0], 0.7, 0.4, "pinch"], ["look", [50, 0.5, -0.3]], ["wait", 4], ["rest", 1, 0.6], ["look", [39, 9, 0]], ["wait", 5]]],
  jory: [33.2, 9.6, 1.2, [["look", [33.9, 0.7, 11.1]], ["wait", 6], ["look", [39, 24, 4]], ["wait", 6]]],
  lungsefa: [5.2, -2.1, 1.2, [["look", [2, 1.4, 1.7]], ["wait", 7], ["look", [20, 1.6, 0]], ["wait", 5], FOLK_POSE.low, ["wait", 4]]],
  bett: [2.6, 1.7, 0, [["look", [0.6, 1.2, 0]], ["wait", 6], FOLK_POSE.neck, ["wait", 2], FOLK_POSE.low, ["wait", 4]]],
  sethe: [45.4, -16.4, 0.6, [["look", [51, 1, 2]], ["wait", 7], ["look", [39, 10, 0]], ["wait", 5]]],
  breaka: [52.1, 5.9, Math.PI, [["look", [51, 0.8, 5.8]], ["wait", 6], ["look", [39, 12, 0]], ["wait", 5]], breakSeat(1, 5)],
  breakb: [50.1, 4.5, 0, [["look", [52, 1.2, 5.9]], ["wait", 7], ["look", [51, 0.8, 4.5]], ["wait", 5]], breakSeat(0, 4)],
}; // prettier-ignore
const breakHere = id =>
  !!BREAK_EVE[id] &&
  (id !== "lungsefa" ||
    (!!fact("folk.told.sefa") && fact("lung.folk") === "out" && typeof FOLK === "object" && !!FOLK.lungsefa)) &&
  (id !== "sethe" || (typeof folkSetheHere === "function" && folkSetheHere()));
const breakRow = id =>
  typeof FOLK === "object" && FOLK[id] && typeof folkRow === "function"
    ? folkRow(id, 0, 0, 0, { ring: breakRinged(id) })
    : { id, ...breakFolk(id), ring: breakRinged(id) };
const breakRinged = id => id !== "toll" && id !== "lungsefa";

// what the evening needs in the hall. Called while the place is made
function* breakSet(P) {
  const r = P.rooms.find(q => q.name === "hall"), C = GATC, o = GATW, soft = GATS, T = BREAKT, L = P.L, N = (P.night = { falls: [], lit: [], bulbs: [], faces: [] }), mv = (name, at, room = r) => { const m = new Mover(name, room, at); m.mat = matMove(...at); P.movers.push(m); return m; }; // prettier-ignore
  // her table: three doors of three ships, laid end to end
  const third = (T.z1 - T.z0) / 3;
  [C.teal, C.bone, C.wine].forEach((c, i) => {
    const a = T.z0 + i * third + 0.01,
      b = a + third - 0.02;
    r.box(T.x - 0.5, T.y - 0.06, a, T.x + 0.5, T.y, b, gatDim(c, 0.9), o);
    r.box(T.x - 0.42, T.y, a + 0.12, T.x + 0.42, T.y + 0.004, b - 0.12, gatDim(c, 1.15), { ...soft });
    r.box(T.x - 0.44, 0, a + 0.3, T.x - 0.32, T.y - 0.06, a + 0.42, C.iron, o), r.box(T.x + 0.32, 0, a + 0.3, T.x + 0.44, T.y - 0.06, a + 0.42, C.iron, o), r.box(T.x - 0.32, 0.3, a + 0.33, T.x + 0.32, 0.36, a + 0.39, C.iron, soft); // prettier-ignore
  });
  for (const x of [T.w, T.e]) { r.box(x - 0.16, 0.38, T.z0 + 0.4, x + 0.16, 0.44, T.z1 - 0.3, C.old || C.rust, o); for (const z of [-1.5, 1, 3.6, 6.1]) r.box(x - 0.12, 0, z, x + 0.12, 0.38, z + 0.08, C.iron, o); } // prettier-ignore
  // two gates of pipe, and between them a string of whatever bulbs there were
  for (const z of [T.z0 - 0.62, T.z1 + 0.5]) { for (const x of [49.55, 52.65]) (r.box(x - 0.035, 0, z - 0.035, x + 0.035, 2.66, z + 0.035, C.ochre, o), r.box(x - 0.2, 0, z - 0.2, x + 0.2, 0.05, z + 0.2, 15, o)); r.box(49.5, 2.62, z - 0.035, 52.7, 2.69, z + 0.035, C.ochre, soft); } // prettier-ignore
  cable(r, [T.x, 2.6, T.z0 - 0.62], [T.x, 2.6, T.z1 + 0.5], 0.34, BLACK, 0.012);
  const span = T.z1 - T.z0 + 1.12, sag = z => 2.6 - 0.34 * 4 * ((z - T.z0 + 0.62) / span) * (1 - (z - T.z0 + 0.62) / span); // prettier-ignore
  const on = mv("breakbulbs", [T.x, 0, 0]),
    lit = { glow: 0.75, solid: false, lampless: true, noShadow: true };
  for (let i = 0; i < 9; i++) { const z = T.z0 + 0.1 + i * 1.12, y = sag(z), c = [[1, 0.8, 0.52], [1, 0.7, 0.4], [1, 0.88, 0.66]][i % 3], k = 0.03 + 0.012 * (i % 3); r.box(T.x - 0.02, y - 0.05, z - 0.02, T.x + 0.02, y, z + 0.02, 15, soft), on.box(-k, y - 0.05 - 2 * k, z - k, k, y - 0.05, z + k, c, lit); } // prettier-ignore
  N.on = on;
  N.bulbs = [-0.4, 2.3, 5].map(z =>
    r.lamp(T.x, sag(z) - 0.14, z, {
      power: 15,
      reach: 7,
      cone: 176,
      fill: 0.45,
      c: [1, 0.7, 0.4],
      shadow: z === 2.3,
      bare: true,
    }),
  );
  // the light their rings throw on them, when there is no other
  N.faces = [-1.1, 0.8, 2.4, 4, 5.8].map(z =>
    r.lamp(T.x, 0.84, z, {
      power: 13,
      reach: 3.2,
      cone: 150,
      fill: 0.05,
      dir: [0, 1, 0],
      c: [1, 0.44, 0.09],
      shadow: false,
      bare: true,
      on: 0,
    }),
  );
  // and on their backs and faces from the outside: the hoods by the table, turned down to it for tonight
  N.sides = [
    [54.3, 2.9, -1],
    [48.3, 3.2, 1],
  ].map(([x, z, d]) =>
    r.lamp(x, 2.45, z, {
      power: d < 0 ? 40 : 26,
      reach: 8,
      cone: 140,
      fill: 0.3,
      dir: [d * 0.72, -0.62, 0],
      c: [1, 0.66, 0.34],
      shadow: false,
      bare: true,
    }),
  );
  yield;
  // the switch: a post with a plate on it, the bar on its hinge, and the cable that goes to her
  {
    const S = BREAK_SWITCH, q = { ...o, turn: [0, Math.atan2(S.d[0], S.d[1]), 0], pivot: [S.x, 0, S.z] }, b = (x0, y0, z0, x1, y1, z1, c, m = {}) => r.box(S.x + x0, y0, S.z + z0, S.x + x1, y1, S.z + z1, c, { ...q, ...m }); // prettier-ignore
    (b(-0.06, 0, -0.06, 0.06, 1.5, 0.05, C.iron),
      b(-0.22, 0, -0.22, 0.22, 0.04, 0.22, 15),
      b(-0.13, 0.8, 0.045, 0.13, 1.46, 0.065, [0.05, 0.05, 0.055], { solid: false, rim: 0.4 }),
      b(-0.13, 0.76, 0.04, 0.13, 0.8, 0.08, [0.3, 0.2, 0.1], { solid: false }));
    for (const y of [0.86, 1.36])
      for (const k of [-1, 1])
        b(k * 0.045 - 0.012, y, 0.07, k * 0.045 + 0.012, y + 0.07, 0.13, [0.72, 0.42, 0.2], { solid: false }); // (what it bites into)
    for (const k of [-1, 1]) b(k * 0.045 - 0.01, S.y - 0.03, 0.06, k * 0.045 + 0.01, S.y + 0.03, 0.12, RIM, { solid: false });
    cable(r, [S.x, 0.05, S.z], [42.4, 0.04, -2.4], 0, BLACK, 0.022);
    N.bar = mv("breakbar", [S.x, S.y, S.z]);
    (N.bar.box(-0.03, -0.012, 0, 0.03, 0.012, S.l - 0.06, [0.72, 0.42, 0.2], soft),
      N.bar.box(-0.075, -0.018, S.l - 0.06, 0.075, 0.018, S.l + 0.02, 15, soft));
  }
  // one loaf; the same with a good deal of it gone; your label; the fork and the horn of her desk
  N.loaf = mv("breakloaf", [51, -20, 0]), N.loaf2 = mv("breakloaf2", [51, -20, 0]), N.label = mv("breaklabel", [51, -20, 0]); // prettier-ignore
  for (const [m, l] of [[N.loaf, 0.15], [N.loaf2, 0.085]]) { m.box(-l, -0.03, -0.065, 0.11, 0.035, 0.065, [0.5, 0.31, 0.15], soft), m.box(-l + 0.02, 0.035, -0.05, 0.09, 0.055, 0.05, [0.58, 0.38, 0.19], soft); for (let k = 0; k < 3; k++) m.box(-l + 0.05 + k * 0.05, 0.055, -0.04, -l + 0.06 + k * 0.05, 0.059, 0.04, [0.7, 0.52, 0.32], soft); m.box(-l - 0.006, -0.02, -0.05, -l, 0.03, 0.05, [0.76, 0.64, 0.45], soft); m.hidden = true; } // prettier-ignore
  (N.label.box(-0.055, 0, -0.035, 0.055, 0.003, 0.035, [0.74, 0.68, 0.54], soft),
    N.label.box(-0.035, 0.003, -0.014, 0.035, 0.004, -0.009, [0.2, 0.16, 0.14], soft),
    N.label.box(-0.035, 0.003, 0.005, 0.015, 0.004, 0.01, [0.2, 0.16, 0.14], soft));
  N.label.hidden = true;
  const dr = P.rooms.find(q => q.name === "gallery");
  N.fork = mv("breakfork", [50.24, BREAK_DESK, 28.8], dr);
  N.fork.box(-0.035, -0.012, -0.035, 0.035, 0.004, 0.035, C.iron, soft), N.fork.box(-0.008, 0.004, -0.008, 0.008, 0.1, 0.008, RIM, soft), N.fork.box(-0.032, 0.1, -0.007, 0.032, 0.114, 0.007, RIM, soft); // prettier-ignore
  for (const k of [-1, 1]) N.fork.box(k * 0.026 - 0.006, 0.114, -0.006, k * 0.026 + 0.006, 0.31, 0.006, RIM, soft);
  dr.box(49.68, BREAK_DESK, 28.8, 49.76, BREAK_DESK + 0.03, 28.88, C.iron, soft), dr.box(49.71, BREAK_DESK + 0.03, 28.83, 49.73, BREAK_DESK + 0.17, 28.85, WORN, soft); // prettier-ignore
  for (const [k, l] of [
    [0.03, 0.04],
    [0.05, 0.02],
    [0.07, 0],
  ])
    dr.box(
      49.72 - k,
      BREAK_DESK + 0.2 - k,
      28.74 + l,
      49.72 + k,
      BREAK_DESK + 0.2 + k,
      28.765 + l,
      k > 0.06 ? C.ochre : WORN,
      soft,
    );
  // two lines along the quay, at the height of a hand, to hold on to
  const qr = P.rooms.find(q => q.name === "quay");
  for (const z of [-1.42, 1.42]) { cable(qr, [0.55, 1.04, z], [10.4, 1.04, z], 0, [0.62, 0.44, 0.2], 0.014); for (const x of [0.62, 5.5, 10.3]) qr.box(x - 0.03, 0, z - 0.03, x + 0.03, 1.08, z + 0.03, C.rust, soft), qr.box(x - 0.09, 0, z - 0.09, x + 0.09, 0.03, z + 0.09, C.iron, soft); } // prettier-ignore
  yield;
  // twelve bowls, a pot as big as a drum, her chair at the head
  const bowls = mv("breakbowls", [0, 0, 0]);
  for (const s of [0, 1]) for (let i = 0; i < 6; i++) { gatherBowl(bowls, T.x + (s ? 0.27 : -0.27), T.y + 0.004, -1.1 + i * 1.4, false, [C.white, C.cream, C.rust, C.ash][(i + s * 2) % 4]); bowls.box(T.x + (s ? 0.13 : -0.4), T.y + 0.006, -0.9 + i * 1.4, T.x + (s ? 0.4 : -0.13), T.y + 0.014, -0.885 + i * 1.4, RIM, soft); } // prettier-ignore
  N.bowls = bowls;
  N.full = mv("breakfull", [0, 0, 0]);
  for (const s of [0, 1]) for (let i = 0; i < 6; i++) disc((...a) => N.full.box(a[0] + T.x + (s ? 0.27 : -0.27), a[1], a[2] - 1.1 + i * 1.4, a[3] + T.x + (s ? 0.27 : -0.27), a[4], a[5] - 1.1 + i * 1.4, a[6], a[7]), 0, 0, 0.074, T.y + 0.034, T.y + 0.054, [0.5, 0.3, 0.13], { solid: false, wet: 0.7 }); // prettier-ignore
  for (const [R, y0, y1, c] of [[0.23, 0, 0.3, C.iron], [0.25, 0.27, 0.31, C.ash], [0.2, 0.24, 0.312, [0.5, 0.3, 0.13]]]) for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) r.box(T.x - R * k, T.y + y0, 6.4 - R * l, T.x + R * k, T.y + y1 + k * 0.001, 6.4 + R * l, c, soft); // prettier-ignore
  r.box(50.8, 0.42, -3.75, 51.4, 0.48, -3.2, C.wine, GATL), r.box(50.78, 0, -3.78, 51.42, 0.42, -3.72, C.iron, o), r.box(50.78, 0.48, -3.8, 51.42, 1.3, -3.72, C.wine, GATL), r.box(50.82, 0, -3.28, 50.88, 0.42, -3.22, C.iron, o), r.box(51.32, 0, -3.28, 51.38, 0.42, -3.22, C.iron, o); // prettier-ignore
  yield;
  // her windows again, in six bands: tonight they come on from below
  for (let i = 0; i < 6; i++) { const m = mv("breaklit" + i, [GAT_X, 0, 0]); m.hidden = true; N.lit.push(m); } // prettier-ignore
  const band = y => N.lit[clamp(Math.floor((y - 4.4) / 4.2), 0, 5)], g = { glow: 0.46, solid: false, lampless: true }; // prettier-ignore
  let n = 0;
  for (const p of L.pieces) {
    for (const [a, y, w, h, d] of p.glass || [])
      (gatherOn(band(y), a, y, w, h, 0.012, d, n++ % 5 ? [1, 0.68, 0.32] : [1, 0.8, 0.5], g), n % 40 ? 0 : yield);
    for (const [a, y, R, u, v, d, w, h] of p.lit2 || []) { const D = R + d, x = Math.cos(a) * D - Math.sin(a) * u, z = Math.sin(a) * D + Math.cos(a) * u; band(y).box(x - w / 2, y + v, z - 0.004, x + w / 2, y + v + h, z + 0.004, [1, 0.7, 0.36], { ...g, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
  }
  yield;
  // and portholes, a row to a deck, all the way round: from under her it is these you see
  for (let i = 0; i < 6; i++) {
    for (let k = 0; k < 34; k++) { const h = j => hash(i * 9.1 + k * 3.7 + j); if (h(1) > 0.24) gatherOn(N.lit[i], (k / 34) * 6.2832 + 0.05 * h(2), 5.7 + i * 4.2 + (h(3) - 0.5) * 0.9, 0.24 + 0.4 * h(4), 0.3 + 0.24 * h(5), 0.05, 0.17, h(6) > 0.2 ? [1, 0.7, 0.36] : [1, 0.86, 0.6], { ...g, glow: 0.8 }); } // prettier-ignore
    yield;
  }
  // what comes down: plates and beams, hidden until then
  for (let i = 0; i < 12; i++) {
    const m = mv("breakfall" + i, [0, -30, 0]), w = 0.5 + 0.7 * hash(i * 3.1), d = 0.4 + 0.5 * hash(i * 5.7), c = gatDim([C.rust, C.ash, C.ochre, C.white, C.slate][i % 5], 0.9); // prettier-ignore
    if (i % 3) { m.box(-w, -0.05, -d, w, 0.05, d, c, soft); for (let k = -1; k < 2; k++) m.box(k * w * 0.7 - 0.05, 0.05, -d + 0.05, k * w * 0.7 + 0.05, 0.09, d - 0.05, gatDim(c, 0.7), soft); } // prettier-ignore
    else { m.box(-1.5, -0.09, -0.09, 1.5, -0.05, 0.09, c, soft), m.box(-1.5, 0.05, -0.09, 1.5, 0.09, 0.09, c, soft), m.box(-1.5, -0.05, -0.02, 1.5, 0.05, 0.02, gatDim(c, 0.8), soft); } // prettier-ignore
    m.hidden = true;
    N.falls.push({ m, on: false, at: [0, 0, 0], v: 0, turn: [0, 0, 0], spin: [0, 0, 0], flat: i % 3 ? 0.06 : 0.1 });
  }
  // the small lamp of each ring, as it burns when nothing else does
  N.ambers = Object.keys(BREAK_EVE).map(id => { const m = mv("breakamber:" + id, [0, -20, 0]); m.box(-0.036, -0.02, -0.014, 0.036, 0.02, 0.014, [1, 0.42, 0.06], { glow: 1.7, solid: false, lampless: true, noShadow: true }); m.hidden = true; return { m, id }; }); // prettier-ignore
  // what her windows throw on the table, when they are all there is
  N.warm = r.lamp(45.4, 5.4, 1.2, {
    power: 150,
    reach: 17,
    cone: 120,
    fill: 0.35,
    dir: [0.86, -0.5, 0.05],
    c: [1, 0.66, 0.36],
    shadow: false,
    bare: true,
    on: 0,
  });
  // the plate somebody lies under, and the gate of the quay
  N.pin = mv("breakpin", [28.6, 0, -2.2]);
  (N.pin.box(-1.1, 0.26, -0.8, 1.1, 0.36, 0.8, C.rust, { ...soft, turn: [0, 0.2, 0.1] }),
    N.pin.box(-1.0, 0.36, -0.1, 1.0, 0.46, 0.1, C.iron, { ...soft, turn: [0, 0.2, 0.1] }),
    N.pin.box(-1.2, 0, -0.7, -0.8, 0.24, 0.6, C.iron, soft));
  N.pin.hidden = true;
  N.gate = mv("breakgate", [20.25, 2.76, 0]);
  for (let i = 0; i < 9; i++)
    N.gate.box(-0.06, i * 0.3, -1.56, 0.06, i * 0.3 + 0.285, 1.56, gatDim(i % 2 ? C.ash : C.slate, 1), o);
  N.gate.box(-0.1, -0.06, -1.56, 0.1, 0.02, 1.56, C.ochre, { ...o, kind: "hazard" });
  // Ammet's long cutter, on its nail; nine teeth on nine hooks in Toll's room
  const am = P.rooms.find(q => q.name === "ammet"), gal = P.rooms.find(q => q.name === "gallery"); // prettier-ignore
  N.cutter = mv("breakcutter", [64.2, 1.1, -20.86], am);
  for (const s of [-1, 1])
    (N.cutter.box(s * 0.05 - 0.018, -0.42, -0.02, s * 0.05 + 0.018, 0.2, 0.02, C.wine, { ...soft, turn: [0, 0, s * 0.1] }),
      N.cutter.box(s * 0.035 - 0.03, 0.18, -0.022, s * 0.035 + 0.03, 0.42, 0.022, RIM, { ...soft, turn: [0, 0, s * -0.14] }));
  (N.cutter.box(-0.04, 0.13, -0.03, 0.04, 0.21, 0.03, 15, soft), am.box(64.1, 1.32, -20.95, 64.3, 1.36, -20.84, WORN, soft));
  const nk = wallFace(gal, "N", 22.5);
  nk(49.2, 1.72, 0.05, 50.9, 1.92, 0.08, C.old, soft);
  for (let i = 0; i < 9; i++) { const u = 49.32 + i * 0.18; nk(u - 0.01, 1.8, 0.08, u + 0.01, 1.83, 0.14, RIM, soft), nk(u - 0.006, 1.6, 0.1, u + 0.006, 1.8, 0.112, WORN, soft), nk(u, 1.6, 0.1, u + 0.03, 1.62, 0.112, WORN, soft), nk(u, 1.65, 0.1, u + 0.02, 1.665, 0.112, WORN, soft); } // prettier-ignore
  // where the cutter bites
  const mr = P.rooms.find(q => q.name === "mast");
  N.arc = mr.lamp(60.9, 1.2, 0, {
    power: 26,
    reach: 8,
    cone: 179,
    fill: 0.4,
    dir: [-1, 0, 0],
    c: [0.8, 0.9, 1],
    shadow: false,
    bare: true,
    on: 0,
  });
  N.bells = r.lamp(GAT_X, 2.4, 0, {
    power: 900,
    reach: 26,
    cone: 179,
    fill: 0.5,
    dir: [0, -1, 0],
    c: [1, 0.62, 0.3],
    shadow: false,
    bare: true,
    on: 0,
  });
}

// ---------- the evening: what they say when you go round ----------
const breakAsked = id => fact("break.ask." + id) || "";
const breakYes = id => breakSay("ask." + id, "yes");
const breakTrust = id => Math.max(breakWith(id), breakAsked(id) === "yes" ? 2 : 0);
const breakFor = (id, words, next, run) => [words, next, run, { need: () => isFrom(id), tag: { guard: "Guard", tinker: "Tinker", thief: "Row thief", hauler: "Dock hauler", fallen: "Fallen house", choir: "Child of the choir" }[id] }]; // prettier-ignore
const breakIf = (need, words, next, run) => [words, next, run, { need }];
// you wrote on the wall of the Gather with the light of the Long Look: they have all read it, and they stand ready (eye.signal "rack")
const BREAK_RACK = {
  oru: "It was on the wall over my bunk, in light. One word. Mast. I've counted my steps to it since.", ammet: "Somebody wrote mast on the wall with a lamp. I sat under it, and I thought, well, that's my work they mean.",
  lisk: "I woke up, and there was a word on the wall. I've been humming it. Don't worry, only the vowel.", quill: "I didn't write it down. The word on the wall. It's the first thing I ever didn't write down.",
  jory: "Saw the wall. Ready.", nell: "That was you, with the light? I can't read, dear. Four people came to tell me what it said.", bett: "They could read that wall from my tug. Good hand. I've had her warm since.",
}; // prettier-ignore
// one of them: hello by how well you know them; yes; the one who has to be won; no
function breakTree(id, w) {
  const t = breakTrust(id), got = breakAsked(id), ask = "Are you with me tonight?"; // prettier-ignore
  const bye = ["I'll be about", null],
    more = w.more || [];
  return {
    start: "hi",
    nodes: {
      hi: { say: got === "yes" ? w.again : BREAK_RACK[id] && t < 2 && fact("eye.signal") === "rack" ? [BREAK_RACK[id]] : w.hi[Math.min(t, w.hi.length - 1)], opts: [...(got === "yes" ? [] : [[ask, t >= 2 || (BREAK_RACK[id] && fact("eye.signal") === "rack") ? "yes" : t === 1 || !w.no ? "why" : "no"]]), ...more, bye] },
      yes: { say: w.yes, run: () => (breakYes(id), w.run && w.run()), opts: [...more, bye] },
      why: { say: w.why, opts: [...w.win.map(([words, by]) => (by ? breakFor(by, words, "yes") : [words, "yes"])), ["I can't promise you anything", w.plain ? "yes" : "later"]] },
      no: { say: w.no || [""], run: () => breakSay("ask." + id, "later"), opts: [...(w.no1 || []), ...more, bye] },
      later: { say: w.later, run: () => breakSay("ask." + id, "later"), opts: [...more, bye] },
      ...(w.nodes || {}),
    },
  }; // prettier-ignore
}
const BREAK_ASKS = {
  oru: () =>
    breakTree("oru", {
      hi: [
        ["You're number nine. I've been counting you anyway. I hope that's all right."],
        ["Runner. Stand here, it's the one spot she can't see from the table."],
        ["There you are. I've done nothing all day but count to you."],
      ],
      again: ["Four ways. I've only one pair of feet, so I'll take whichever is yours."],
      why: ["With you where? I've been carried off once already by somebody who meant well."],
      win: [
        ["Out. And then wherever your feet say"],
        ["I'll carry your cords if you get tired", "hauler"],
        ["Somebody has to say the count out loud, at the end", "choir"],
      ],
      plain: true,
      yes: ["Forty-one thousand and some steps, and all of them inside. Yes. I'd like to count one that goes out."],
      later: ["Then don't promise. I'll watch, and count, and see."],
      no: [
        "You never sat with me. I'm not cross. But I don't go through a door behind somebody I've not sat with.",
        "I'll tell you what I know, though. That's free.",
      ],
      more: [[breakIs("ways") ? "Tell me the ways again" : "How does anybody get out of here?", "ways"]],
      nodes: { ways: { say: ["Four ways out of a yard. I've counted them.", "The mast. Every ring listens to it. Cut it, and they've nothing to listen to. Everybody goes at once. Ammet has a cutter, and a crawlway behind her cot. Mind, it's also the one knot that holds this yard.", "The boiler room, behind the last bunk. She can't hear you in the steam. A thin pin and a steady hand, and you walk. Only you.", "Her word. I've tied a knot for it nine times: when she is whole, nobody aboard her wears a ring. Sit down at that table, and ask her for it out loud.", "And her chair. All the rings hear the chair. Quill has a key to that room. I'd think a long time about the chair."], run: () => { breakSay("ways"); if (typeof ringLearn === "function") ringLearn("mast"), ringLearn("steam"); hudLine("The mast, the steam, her word, her chair"); }, opts: [["I'll think about it", null]] } }, // prettier-ignore
    }),
  ammet: () =>
    breakTree("ammet", {
      hi: [
        ["If your neck hurts, sit. If it doesn't, I'm busy being ashamed."],
        ["You. Shut the door. No, leave it, she'd hear it shut."],
        ["I've cleaned every tool I have. I only do that before something."],
      ],
      again: ["The cutter's on the nail. The pin's in your sleeve. I've nothing left to hide behind."],
      why: ["I made nine of these. What do you want from somebody who made nine of these?"],
      win: [
        ["Your hands. The same ones"],
        ["Show me the seam. I'll do the left side, you do the right", "tinker"],
        ["I took a lot of orders too, in a good coat", "guard"],
      ],
      yes: [
        "Then listen. Three strands, low down, in the mast's foot. Not the bright one, that's only pretty. The grate behind my cot comes away if you know where it's glued.",
        "And if the steam is your way, here. It's only a pin. I made nine locks and one pin, and I never told anybody about the pin.",
      ],
      run: () => { breakSay("pin"); breakSay("duct"); if (typeof ringLearn === "function") ringLearn("mast"); }, // prettier-ignore
      later: ["No. Don't. It's a relief, honestly."],
      no: [
        "I don't know you well enough to be brave for you.",
        "But I'll turn my back. The cutter hangs on the nail there. There's a pin in the cup. I'm looking at the wall now.",
      ],
      no1: [["Thank you", null, () => (breakSay("pin"), breakSay("duct"), typeof ringLearn === "function" && ringLearn("mast"))]],
      more: [breakIf(() => !fact("folk.secret.ammet") && breakWith("ammet") > 0, "Is there one that isn't loaded?", "empty")],
      nodes: { empty: { say: ["Hadek's. She told me to leave it empty, and never to say. He asks me every spring if I've checked the charge.", "I say yes. I say it's fine."], run: () => factSet("folk.secret.ammet"), opts: [["He should know", null]] } }, // prettier-ignore
    }),
  lisk: () =>
    breakTree("lisk", {
      hi: [
        ["Mm. New one. You walk like somebody with a plan. Put it away."],
        ["Are we doing it? Don't tell me. If I know, it gets into the song."],
        ["I've had nothing but warm water since noon. Feel that? That's nerves."],
      ],
      again: ["Tell me when to stop. That's the one thing I never know."],
      why: ["What do you need, a voice or a body? People usually only want the one."],
      win: [
        ["Both. In that order"],
        ["Teach me the second verse on the way", "choir"],
        ["Something to walk quietly under", "thief"],
      ],
      plain: true,
      yes: [
        "Good. Then it's this. As soon as anything goes wrong, I sing. In all the rings at once, from the bottom of my boots. She can give orders all she likes. Nobody will hear a word.",
      ],
      run: () => factSet("folk.give.lisk"),
      later: ["That's the first thing anybody's said to me tonight that I believe."],
      no: ["With you? I don't know what you sound like when you're frightened. Come and find me when you do."],
    }),
  quill: () =>
    breakTree("quill", {
      hi: [
        ["Your place has a tag on it. I wrote 'runner'. I didn't know what else was true."],
        ["I've written everybody's place. I left one empty, at the end. Nobody's told me to take it away."],
        ["I'm glad it's you. My hands have been shaking so much that the sevens look like ones."],
      ],
      again: ["It's a small key. I wrote 'key' on it. In case."],
      why: ["What would I be, outside? I only know how to write down what things are."],
      win: [
        ["Then come out and see what there is"],
        ["We'll need somebody to read us the names at the end", "fallen"],
        ["My guild takes people who can write a seven", "tinker"],
      ],
      yes: [
        "All right. All right! Here. It opens her room. The teeth for all our rings hang by the door in there, and there's the chair.",
        "I've never sat in it. I've dusted it.",
      ],
      run: () => (factSet("folk.give.quill"), breakSay("key")),
      later: ["That's honest. I'd have written that on the back."],
      no: ["I'd be no use. I'd write it all down, and then she'd find it."],
      more: [
        breakIf(
          () => !fact("folk.word") && !!(fact("folk.promise") || breakIs("ways")),
          "What did she promise, the first day?",
          "word",
        ),
      ],
      nodes: { word: { say: ["When she is whole, nobody aboard her wears a ring. She said it while I was holding the pen.", "I wrote it on a label. It's what I do. Here. It has a hole for a string."], run: () => { factSet("folk.word"); if (typeof THINGS !== "undefined" && THINGS.wordlabel) gearGive("wordlabel"); }, opts: [["I'll read it to her", null]] } }, // prettier-ignore
    }),
  jory: () => breakTree("jory", { hi: [["...Evening."], ["Leg's all right. You?"], ["Good. You."]], again: ["Chain's ready."], why: ["What needs holding?"], win: [["Whatever comes down"], ["The heavy end. I'll take the other", "hauler"]], plain: true, yes: ["Whatever comes down. Yes. I can do that."], run: () => factSet("folk.give.jory"), later: ["Mm. See, then."], no: ["Don't know you. No harm in it."] }), // prettier-ignore
  nell: () =>
    breakTree("nell", {
      hi: [
        ["Sit where Quill's put you. There's enough. There's never been enough before, so mind you eat it."],
        ["It wants an hour, or it wants salt. I've got neither."],
        ["Taste that. No? You're right. Nobody could."],
      ],
      again: ["I've put a lid on it for the road. I know. I know we won't stop for the pot."],
      why: ["I've ten mouths. I don't leave with half of them."],
      win: [
        ["All of them, or as many as will come"],
        ["Then you count bowls and I'll count doors", "guard"],
        ["I'll carry the pot", "hauler"],
      ],
      yes: [
        "Then I'll tell you something. That place at the end, without a tag. It's for Dace. He isn't dead. I've fed him for two years out of what I say I drop.",
        "There's no ring on him. When the noise starts he'll be at the quay gate, from the outside, with a bar.",
      ],
      run: () => (factSet("folk.give.nell"), factSet("folk.secret.nell")),
      later: ["No. Well, somebody who says so, at least you know where the floor is."],
      no: ["You've never once brought your bowl back yourself. I notice things like that."],
    }),
  bett: () =>
    breakTree("bett", {
      hi: [
        ["Your ship's on the inside, there, behind the tug. She's patched. She isn't mended."],
        ["I've told her I'm charging your cells for the Whole. I'm charging them for you."],
        ["She'll start. Second try. Swear at her, but quietly."],
      ],
      again: ["Yours first, then mine. I'll be on your tail the whole way. Don't brake."],
      why: ["I've a tug and a ring, and one of them I like. What have you got?"],
      win: [
        ["A ship that starts at the second try"],
        ["Two hands that know a Marrow when it coughs", "tinker"],
        ["Nobody I'd rather have behind me in the dark", "thief"],
      ],
      plain: true,
      yes: [
        "Then I've had the pin of the tug out since noon. One pull, and she's loose.",
        "And here. This was on Toll's shelf, with a number on it. I said I needed it for the scales.",
      ],
      run: () => { factSet("folk.give.bett"); if (typeof storyGun === "function" && !storyGun() && THINGS.tack) gearGive("tack"); }, // prettier-ignore
      later: ["Then I'll do what I always do. I'll hang about near a door."],
      no: ["Ask me when you're aboard. I believe people who are aboard."],
    }),
  sethe: () => breakTree("sethe", { hi: [["Runner. I count one man on the lines, and tonight he's been told to sit. That's no watch at all."]], again: ["He looks left before he looks right. Always."], why: ["Why would I walk out behind the one who carries my gun?"], win: [["Because you know where he looks"], ["You were on the wrong end of a book. So was I", "guard"], ["You can hit me with it when we're out", "thief"]], plain: true, yes: ["Hm. That's an answer. Hadek is mine for twenty breaths, when you want them. After that he'll remember who he is."], run: () => factSet("folk.give.sethe"), later: ["Good. I've had promises."], no: ["No."] }), // prettier-ignore
  breaka: () => ({ start: "hi", nodes: { hi: { say: ["Corr. We've never spoken. I came in with the last tow. I say little, and then too much."], opts: [["If something happens tonight, get up and run", "go"], ["Eat well", null]] }, go: { say: ["Which way?", "...West. Right. West I can do."], run: () => breakYes("breaka"), opts: [["West", null]] } } }), // prettier-ignore
  breakb: () => ({ start: "hi", nodes: { hi: { say: ["Maddo. Is it true there's bread?"], opts: [["If something happens tonight, get up and run", "go"], ["There's bread", null]] }, go: { say: ["I've been sitting like this for eleven days. With one foot out. Say when."], run: () => breakYes("breakb"), opts: [["I'll say when", null]] } } }), // prettier-ignore
  lungsefa: () => ({ start: "hi", nodes: { hi: { say: ["Nineteen, behind that hatch, with their shoes on. You said when the bells go. We don't sleep much, we'll hear them."], opts: [["Whose hold is it?", "hold"], ["Stay by the tug", null]] }, hold: { say: ["Bett's. She said it's for scrap, and she looked at us, and she said it's been swept.", "Teo asked if it breathes. I said we'll do that ourselves, for once."], opts: [["Stay by the tug", null]] } } }), // prettier-ignore
  hadek: () => {
    const h = fact("folk.hadek") || "", w = breakWith("hadek"), mine = h === "yours" || breakAsked("hadek") === "yes", emptyKnown = !!fact("folk.secret.ammet") && !["told", "yours"].includes(h); // prettier-ignore
    return {
      start: "hi",
      nodes: {
        hi: { say: mine && fact("folk.told.dace") ? ["He's alive. Two years I've stepped round that spot in the lines.", "When it starts, I'm where the weight is. He'll be on the other side of it. I'd like to see that."] : mine ? ["It's all said. When it starts, I'm where the weight is."] : [h === "lame" ? "My foot tells me what the weather is in the lines. Tonight it's bad weather." : "She's told me to sit. Nine years I've walked the slack out of those lines, every night. Tonight I'm to sit.", "Hear that? That's the north one. She's got a hand of slack in her. It wants somebody."], opts: [
          ...(mine ? [] : [["When it starts, whose side are you on?", w >= 1 || h ? "side" : "hers"], breakIf(() => emptyKnown, "Your ring is empty, Hadek. It always was", "empty"), breakFor("guard", "I walked a line like that. I left, and it's still standing", "guard"), breakFor("hauler", "One hand of slack tonight is a snapped line by morning", "hauler")]),
          ["Then sit", null]] }, // prettier-ignore
        hers: { say: ["The side that has the plates counted. Go and eat."], opts: [["Go and eat, then", null]] },
        side: { say: ["The side things fall on. Somebody has to stand there.", "If you do something tonight, don't do it where I have to see it. That's as far as I've got."], run: () => breakSay("hadek.soft"), opts: [["That's further than yesterday", null]] },
        empty: { say: ["No. I've felt it get warm. I've stood there at the end of the line, and I've...", "(He knocks on it with one knuckle. He listens for a long time.)", "Nine years. I could have walked out on any one of them. She knew I'd never try it. ...She was right."], run: () => (factSet("folk.hadek", "told"), breakSay("hadek.soft")), opts: [["You could try it tonight", "mine"], ["I thought you should know", null]] },
        mine: { say: ["I don't know how to go. I know how to hold a thing up while other people go.", "Will that do?"], run: () => (factSet("folk.hadek", "yours"), breakYes("hadek")), opts: [["That will do", null]] },
        guard: { say: ["Is it? Still standing?", "...I'd always thought it would come down the first night."], run: () => breakSay("hadek.soft"), opts: [["Everybody thinks that", null]] },
        hauler: { say: ["You hear it as well. Good. I thought it was me.", "I told her. She said, one evening, Hadek. One evening they'll hold."], run: () => breakSay("hadek.soft"), opts: [["And will they?", "will"], ["Then we eat quickly", null]] },
        will: { say: ["No."], opts: [["No", null]] },
      },
    }; // prettier-ignore
  },
  toll: () => ({
    start: "hi",
    nodes: {
      hi: { say: [fact("eye.end") === "burnt" ? "I put a plain pane where her eye should be. From here you'd never know. I know." : "Don't stand there, stand here. From here you see every window.", "Forty bunks. I've made them up myself. I haven't done that since I was small."], opts: [["Is she finished?", "done"], ["What happens tomorrow?", "after"], breakIf(() => fact("folk.night") === "kept", "Did you sleep?", "slept"), breakIf(() => fact("folk.night") === "told", "You asked Ammet to cut the note again", "note"), breakFor("fallen", "My mother laid a table like that, the last year", "house"), ["I'll go and sit down", null]] },
      done: { say: ["She's whole. I walked round her twice to find something.", "There's always something. The hinge on the third hatch sings a little. I could do that tomorrow."], opts: [["You said something about when she's whole", "word"], ["It's a good table", "table"]] },
      word: { say: ["I say a lot of things to Quill, because he likes writing them down.", "Not now. Eat first. Ask me at the table, if you must, where I can sit down for it."], opts: [["At the table, then", null]] },
      table: { say: ["Three doors. I couldn't find a table long enough. It turns out nobody had ever thrown one away."], opts: [["I'll go and sit down", null]] },
      after: { say: ["Tomorrow we wake up in the same ship. All of us. And nobody has to be sent anywhere.", "I haven't thought further than that. It's a very big thing to think as far as."], opts: [["And the rings?", "word"], ["I'll go and sit down", null]] },
      note: { say: ["I did. She said yes, by morning. By morning. I've had all these years, and I ask her the night before."], opts: [["You asked", null]] },
      slept: { say: ["No. I sat with my door. It hums at anything, somebody told me.", "It was kind, that. I've listened to nine rings since, one after the other. They all hum at the same thing."], opts: [["I know", null], ["I'm sorry", null]] },
      house: { say: ["Did they come and sit at it?", "...No. Well. I've told mine they have to."], opts: [["That's one way", null]] },
    },
  }), // prettier-ignore
};
// what they call out by themselves in the evening
const BREAK_CHAT = [["quill", "I've tied the knots twice. The tags don't come off, now. I hope nobody minds."], ["nell", "Hands. Show me hands."], ["breaka", "Is that chair for somebody?"], ["nell", "It's for somebody."], ["hadek", "(He stands with his weight on one leg, listening to a line.)"]]; // prettier-ignore

// ---------- Hadek at the mast ----------
function breakHadekMast() {
  const h = fact("folk.hadek") || "", soft = breakIs("hadek.soft") || breakWith("hadek") >= 1, known = !!fact("folk.secret.ammet") && h !== "told"; // prettier-ignore
  const beside = () => (breakSay("hadek.now", "beside"), factSet("folk.hadek", "yours"));
  return {
    start: "hi",
    nodes: {
      hi: { say: ["Put that down.", "That's not a mast. That's the knot. All of it hangs on that. Every hull out there."], opts: [
        breakIf(() => known, "Knock on your ring, Hadek. It's empty", "empty"),
        breakIf(() => h === "told", "You know what you've got round your neck. Nothing", "nothing"),
        breakIf(() => soft && h !== "told", "You said the side things fall on. This is it", "side"),
        breakFor("guard", "You don't have to give the order. You only have to not give it", "guard"), breakFor("hauler", "Then you take the strain and I'll cut. You know how it's done", "hauler"),
        breakIf(() => !!fact("folk.give.sethe"), "Look behind you", "sethe"),
        ["There are ten people out there with iron on their necks", "ten"], ["Come and take it off me", "fight"]] },
      ten: { say: ["I know how many. I weigh them.", "And if the yard goes, they're under it. Did you count that as well?"], opts: [["Then help me get them out from under it", soft ? "beside" : "stand"], ["Step aside", "stand"]] },
      stand: { say: ["I can't. I've stood here too long. I don't know what the other way of standing is."], opts: [["Then I'm sorry", "fight"], breakIf(() => soft, "I'll show you. Hold this end", "beside")] },
      empty: { say: ["(He knocks. Once. You both hear that there is nothing in it.)", "Nine years. I asked for it myself, and she... she let me.", "Give me the heavy end of that."], next: null, run: beside },
      nothing: { say: ["Nothing. No.", "I keep going to the end of the line to feel it, and I keep not going over. Give me the heavy end. Before I think about it."], next: null, run: beside },
      side: { say: ["I did say that.", "...It's got to go in one go, then. All three. If you leave one strand it tears people in half. Give me the heavy end."], next: null, run: beside },
      guard: { say: ["Only not.", "I never knew that was one of the things you could do."], next: "beside" },
      hauler: { say: ["You brace against the shoe. Low. If she whips, she whips over us. ...I'd have done it standing up. Shows you."], next: "beside" },
      sethe: { say: ["(Sethe stands in the door with her thumbs where a belt was. She says it like a watch being changed: You're relieved.)", "...Nobody's ever said that to me."], next: null, run: () => breakSay("hadek.now", "aside") },
      beside: { say: ["All right. I've got it. I've got the weight. Cut."], next: null, run: beside },
      fight: { say: ["I was hoping you'd be somebody who runs."], next: null, run: () => breakSay("hadek.now", "fight") },
    },
  }; // prettier-ignore
}
// ---------- supper: hold her to her word ----------
// what each says when you look at them and they get up for you (js/83b: breakWordTick)
const BREAK_STAND = {
  oru: ["Nine times. I tied a knot for it every time she said it. Here. Feel them.", "stand"],
  quill: ["That's my hand on that label. I wrote it. I spelled 'nobody' right, I checked.", "stand"],
  ammet: ["I made them to open. All of them. I made sure, every one. They only want asking.", "stand"],
  lisk: ["You said it to me the first night, because I wouldn't stop crying. I've been singing on it ever since.", "stand"],
  nell: ["It's getting cold, Orsa. Say yes or no. Then they can eat.", "stand"],
  jory: ["...You did say.", "stand"],
  bett: ["I'm only here because of that sentence. I'd have rammed you, otherwise.", "stand"],
  sethe: ["An order holds for whoever gives it. Else it's only shouting.", "stand"],
};

// ---------- afterwards: Toll, when nothing is lit any more. She chooses; you may only ask ----------
function breakTollTalk(way) {
  const go = () => breakSay("toll", "aboard"), kept = breakIs("chair") === "kept"; // prettier-ignore
  const first = {
    all: [
      "So that's what it's like when nobody answers.",
      fact("folk.night") === "told"
        ? "You told me yourself what that note was. And I had the night to do it in. I had the whole night."
        : "I'd forgotten. I thought I'd made sure I'd never hear it again.",
    ],
    word: ["You see? They've not run. They're sitting there.", "Why don't they run?"],
    chair: kept
      ? ["Go on. They're waiting for you to say which foot.", "I'd help you, but I'm only one of them now."]
      : [
          "It's dark in here now, isn't it? Behind the ears. You get used to a noise.",
          "You got up. I never thought of that. In all that time I never thought of simply getting up.",
        ],
  }[way];
  const label = { all: "worth", word: "worth", chair: "worth" }[way];
  return {
    start: "hi",
    nodes: {
      hi: { say: first, opts: [["Come with us", "come"], ["The lines are going. Hadek sat down tonight", "lines"], ["It's over, Orsa", "over"], ["(say nothing)", "over"]] },
      come: { say: ["Where to? I've been out there. I've got it all on labels.", "You mean it, though. That's a terrible thing to be offered now."], next: label },
      lines: { say: ["I know. I heard the north one when you were still talking. I'd know it anywhere, I hung it.", "One evening, I said. One evening they'll hold."], next: label },
      over: { say: ["Is it? I've never been good at that part."], next: label },
      worth: { say: ["Here. This is yours. I had it blank on my desk for weeks, I couldn't tell what you were.", `It says: ${breakLabel()} You can throw it away. I'd rather you didn't.`, "There was a door once, and I was supposed to stand at it and let people in. I've had it the wrong way round ever since. You were all on the inside.", "Somebody should be at the door. Go. I'll hold it from in there."], opts: [["The bunks are all made up. For forty", "forty"], ["Then hold it well", null, go], ["I'll go", null, go]] },
      forty: { say: ["I'll sleep in all of them. One after the other.", "Go on. Before I remember something I still have to do."], opts: [["Goodbye, Orsa", null, go]] },
    },
  }; // prettier-ignore
}
const BREAK_AFTER = {
  oru: ["(He counts something under his breath. He gets to one, and stops.)", "One. ...One."], lisk: ["It's so quiet. Is it allowed to be this quiet?"], ammet: ["Don't touch the edges, they're sharp inside. I'm sorry. I'm sorry, all of you."], jory: ["Light. ...No. Not light. Gone."],
  nell: ["Nobody move till I've... no. No, you can move. You can all move."], quill: ["What do I write?"], bett: ["Runner. My lines at the quay are singing. That's not good singing."], sethe: ["On your feet. Quietly. West gate, two and two."], hadek: ["The north line. Orsa. The north line."], breaka: ["West. You said west."], breakb: ["Is that when?"],
}; // prettier-ignore
// on the way to the quay
const BREAK_RUN = [[1.2, "hadek", "There she goes. That's the north one."], [6, "nell", "Leave the pot! Leave it, who's got hold of the pot?"], [13, "oru", "Thirty steps to the gate. I've done it in the dark."], [22, "bett", "Yours is the inside one! The inside one!"], [34, "quill", "I left the pen. I left the pen on the..."]]; // prettier-ignore

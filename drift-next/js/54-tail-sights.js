// ===== tail-sights: what is behind the glass of the lock and the helm. Seven dead ships, each a shape you know from far off; the rest of the Tail, dark; the living fleet, a web of lamps =====
// tailSpace() makes it (for the tug and for the first deck of every hull); tailSight(hull, seed) puts the ship there you are going to; tailSightTick(dt, k) brings her near, k 0 (far ahead) .. 1 (her lock on yours).
// 55 calls tailNearer(k) while Bett sails. On a deck k is always 1: you look out along the flank of the ship you are in.
const TAIL_SIGHTS = {}; // the meshes: hull id and one of three looks -> Boxes
let TAIL_FAR = null;

// ---------- parts ----------
// a ring of n boxes round the x axis: from x0 to x1, R out, t thick, leaving out where skip(i) says so
function tailHoop(B, x0, x1, R, t, n, c, o = {}) {
  const w = R * Math.tan(Math.PI / n) * 1.04, m = [(x0 + x1) / 2 + (o.x || 0), o.y || 0, o.z || 0]; // prettier-ignore
  for (let i = 0; i < n; i++) if (!o.skip || !o.skip(i)) B.box(x0, m[1] + R - t, m[2] - w, x1, m[1] + R, m[2] + w, c.map(v => v * (0.75 + 0.4 * hash(i * 3.3 + R))), { wear: 1, turn: [(i / n) * 6.2832, 0, 0], pivot: m }); // prettier-ignore
}
// plates over a flat side: from (x0, a0) to (x1, a1), put(x, a, xx, aa, up, colour); some are gone
function tailSkin(x0, x1, a0, a1, step, seed, gone, c, put) {
  let n = 0;
  for (let x = x0; x < x1 - 0.5; x += step) for (let a = a0; a < a1 - 0.5; a += step * 0.7) { n++; const h = hash(seed + n * 1.7); if (h < gone) continue; const k = 0.7 + 0.5 * hash(seed + n * 5.1); put(x + 0.3, a + 0.3, Math.min(x1, x + step) - 0.2, Math.min(a1, a + step * 0.7) - 0.2, 0.3 + 0.9 * h, h > 0.93 ? [0.42, 0.21, 0.13] : c.map(v => v * k)); } // prettier-ignore
}
// a small lamp on a hull that still burns
const tailSpark = (B, x, y, z, s, c) => B.box(x - s, y - s, z - s, x + s, y + s, z + s, c, { glow: 0.6 });

// ---------- the seven. Each lies along x, about its middle; her lock is in her side at z = -side ----------
const TAIL_SHAPE = {
  // the hauler: a bare spine with boxes hung on it like teeth, some of them missing; a small house at one end, three great bells at the other
  hauler: { side: 20, y: 0, make(B, s) {
    const r = tailRnd(s), C = [[0.45, 0.2, 0.12], [0.2, 0.28, 0.36], [0.5, 0.36, 0.14], [0.36, 0.33, 0.3], [0.24, 0.32, 0.25]]; // prettier-ignore
    oldTruss(B, -150, 118, 0, 0, 7, [0.32, 0.24, 0.2]), B.box(-150, -2.4, -2.4, 118, 2.4, 2.4, [0.24, 0.2, 0.2], { wear: 1 });
    for (let x = -140; x < 104; x += 19.5) for (const z of [-1, 1]) for (const y of [-14, 1]) { const h = r(); if (h < 0.17 || (x > 10 && x < 45 && h < 0.7)) continue; const c = r.pick(C), a = [x + 1, y, z > 0 ? 7.6 : -19.6], t = h > 0.93 ? [0, 0.16, 0.12] : undefined; B.box(a[0], a[1], a[2], a[0] + 17.6, a[1] + 13, a[2] + 12, c.map(v => v * (0.75 + 0.4 * r())), { wear: 1, turn: t }); if (!t) for (let i = 1; i < 6; i++) B.box(a[0] + i * 2.9, a[1] + 0.6, a[2] - 0.35, a[0] + i * 2.9 + 0.8, a[1] + 12.4, a[2] + 12.35, c.map(v => v * 0.55), {}); } // prettier-ignore
    for (let x = -150; x <= 118; x += 38) B.box(x - 1.3, -16, -21, x + 1.3, 16, 21, [0.27, 0.23, 0.23], { wear: 1 });
    B.box(118, -17, -15, 150, 12, 15, [0.38, 0.3, 0.26], { wear: 1 }), oldTower(B, 134, 12, 0, 0.55, s, 0), tailSkin(120, 148, -14, 10, 7, s, 0.25, [0.4, 0.31, 0.26], (a, b, c, d, u, q) => [-1, 1].forEach(z => B.box(a, b, z * 15, c, d, z * (15 + u), q, { wear: 1 })));
    for (const [y, z] of [[9, -11], [9, 11], [-10, 0]]) for (let i = 0; i < 4; i++) tailHoop(B, -158 - i * 6, -152 - i * 6, 6.5 + i * 1.6, 1, 8, [0.27, 0.23, 0.22], { y, z, x: 0 });
    tailSpark(B, 151, -2, 9, 0.5, [1, 0.4, 0.13]);
  } }, // prettier-ignore
  // the crank ship: a fat drum with two toothed wheels round it as high as she is long, and the arms that turned them
  crank: { side: 23, y: 0, make(B, s) {
    const G = [0.24, 0.31, 0.25], I = [0.25, 0.24, 0.26], Q = [0.45, 0.33, 0.15]; // prettier-ignore
    oldHull(B, { x0: -62, x1: 62, R: 21, seed: s, step: 15, flat: 1, tint: G, at: x => (Math.abs(x) > 48 ? 0.74 : 1), broken: x => (x > 22 && x < 46 ? 0.6 : 0.07) });
    for (const [x, R, n] of [[-34, 44, 26], [30, 36, 22]]) { const gap = hash(s + x) * n; tailHoop(B, x - 3, x + 3, R, 3.4, n, I, { skip: i => R > 40 && Math.abs(i - gap) < 2.6 }); tailHoop(B, x - 1.8, x + 1.8, R + 3.6, 3.7, n, Q, { skip: i => i % 2 || (R > 40 && Math.abs(i - gap) < 3) }); for (let k = 0; k < 3; k++) B.box(x - 1, -R + 1, -1.7, x + 1, R - 1, 1.7, I, { wear: 1, turn: [k * 1.047 + hash(s) * 2, 0, 0], pivot: [x, 0, 0] }); } // prettier-ignore
    B.box(-38, 26, -3, 34, 29, 3, I, { wear: 1, turn: [0, 0, 0.06] }), B.box(62, -5, -5, 88, 5, 5, I, { wear: 1 }), tailHoop(B, 86, 91, 13, 3, 10, Q), tailHoop(B, -78, -62, 12, 2, 8, I), tailHoop(B, -88, -78, 15, 2, 8, I);
    for (let i = 0; i < 4; i++) B.box(-20 + i * 11, 20, -9 + 4 * hash(i), -18.4 + i * 11, 34 + 9 * hash(s + i), -7.4 + 4 * hash(i), I, { rim: 1 });
    tailSpark(B, 0, 22, -4, 0.5, [1, 0.62, 0.25]);
  } }, // prettier-ignore
  // the choir ship: thin as a blade and very high, pipes standing in a row along her back, tallest in the middle
  choir: { side: 9, y: -14, make(B, s) {
    const P = [0.33, 0.35, 0.44], D = [0.17, 0.18, 0.26]; // prettier-ignore
    for (let i = 0; i < 14; i++) { const x = -118 + i * 17, k = 1 - Math.abs(i - 6.5) / 8.4, lo = -26 - 26 * k, hi = 12 + 30 * k; B.box(x, lo, -6.5, x + 16.6, hi, 6.5, D, { wear: 1 }); tailSkin(x, x + 16.6, lo + 1, hi - 1, 8, s + i, i === 9 || i === 10 ? 0.55 : 0.12, P, (a, b, c, d, u, q) => [-1, 1].forEach(z => B.box(a, b, z * 6.5, c, d, z * (6.5 + u), q, { wear: 1 }))); for (const z of [-1, 1]) B.box(x - 0.8, lo - 3, z * 6, x + 0.8, hi + 3, z * 9.4, [0.27, 0.28, 0.35], { wear: 1 }); // prettier-ignore
      for (let j = 0; j < 4; j++) { const h = 10 + 46 * k * (0.75 + 0.35 * hash(s + i * 5 + j)), a = x + 1.4 + j * 4.1; if (hash(s + i * 3 + j * 11) < 0.12) continue; for (const t of [0, 0.785]) B.box(a, hi - 2, -1.2, a + 2.4, hi + h, 1.2, [0.42, 0.42, 0.47].map(v => v * (0.75 + 0.3 * hash(i + j))), { turn: [0, t, 0], wear: 1 }); B.box(a - 0.4, hi + h * 0.3, -1.6, a + 2.8, hi + h * 0.3 + 1.6, 1.6, D, {}); } } // prettier-ignore
    for (let i = 0; i < 9; i++) B.box(-96 + i * 22, -22 - 14 * (1 - Math.abs(i - 4) / 5), -7.4, -93 + i * 22, 6 + 14 * (1 - Math.abs(i - 4) / 5), 7.4, [0.05, 0.06, 0.1], { rim: 0.4 }); // (tall slits, dark)
    B.box(118, -10, -4, 156, -6, 4, P, { wear: 1 }), B.box(-150, -8, -4, -118, 4, 4, P, { wear: 1 }), tailSpark(B, -22, 60, 0, 0.6, [0.5, 0.7, 1]);
  } }, // prettier-ignore
  // the garden ship: low and broad, a roof of panes; what grew inside has come out through them and frozen there
  green: { side: 34, y: 3, make(B, s) {
    const r = tailRnd(s), W = [0.33, 0.37, 0.34]; // prettier-ignore
    B.box(-95, -9, -30, 95, 3, 30, [0.16, 0.18, 0.17], { wear: 1 }), tailSkin(-95, 95, -8, 3, 9, s, 0.1, W, (a, b, c, d, u, q) => [-1, 1].forEach(z => B.box(a, b, z * 30, c, d, z * (30 + u + 0.6), q, { wear: 1 }))), tailSkin(-95, 95, -30, 30, 12, s + 5, 0.14, W, (a, b, c, d, u, q) => B.box(a, -9 - u, b, c, -9, d, q, { wear: 1 }));
    for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) {
      const x = -88 + i * 16, z = -20 + k * 20, h = hash(s + i * 7 + k * 31), lit = h > 0.62 && h < 0.86; // prettier-ignore
      for (const g of [-1, 1]) (B.box(x, 3, z - 0.5, x + 14.4, 3.8, z + 9.6, h > 0.28 ? (lit ? [0.17, 0.29, 0.17] : [0.1, 0.17, 0.16]) : [0.05, 0.07, 0.06], { kind: h > 0.28 ? "glass" : undefined, glow: lit ? 0.05 : undefined, turn: [g * 0.62, g > 0 ? 0 : 0, 0], pivot: [x, 3.4 + 5.5, z] }), 0);
      B.box(x - 0.6, 2, z - 9.6, x + 0.6, 9.6, z - 8.4, W, {}), B.box(x, 8.6, z - 0.7, x + 14.4, 9.8, z + 0.7, W, { wear: 1 });
      if (h < 0.3) for (let j = 0; j < 26; j++) { const a = r() * 6.28, l = 2 + 13 * r(), y = 5 + 15 * r() * (1 - l / 20), q = 1.4 + 2.2 * r(); B.box(x + 7 + Math.cos(a) * l - q, y - 0.4, z + Math.sin(a) * l * 0.7 - q * 0.6, x + 7 + Math.cos(a) * l + q, y + 0.4, z + Math.sin(a) * l * 0.7 + q * 0.6, [[0.17, 0.32, 0.15], [0.25, 0.38, 0.17], [0.34, 0.33, 0.2], [0.42, 0.46, 0.44]][j % 4], { turn: [r() - 0.5, r() * 3, r() - 0.5] }); } // prettier-ignore
    }
    for (const z of [-1, 1]) for (let i = 0; i < 4; i++) (tailHoop(B, -66 + i * 40, -40 + i * 40, 6.4, 1.4, 8, [0.3, 0.32, 0.31], { y: -7, z: z * 34.5 }), tailHoop(B, -67.5 + i * 40, -66 + i * 40, 5.4, 5.4, 8, W, { y: -7, z: z * 34.5 }));
    B.box(95, -8, -12, 122, 6, 12, W, { wear: 1 }), tailSkin(96, 121, -7, 5, 8, s, 0.2, [0.38, 0.42, 0.38], (a, b, c, d, u, q) => [-1, 1].forEach(z => B.box(a, b, z * 12, c, d, z * (12 + u), q, {}))), B.box(-118, -7, -20, -95, 1, 20, [0.2, 0.22, 0.21], { wear: 1 });
  } }, // prettier-ignore
  // the cutter: a wedge, everything on her twice, one line of paint without a break, hard small lights in even rows
  lockup: { side: 17, y: 0, make(B, s) {
    const P = [0.44, 0.47, 0.51], D = [0.15, 0.17, 0.21], O = [0.62, 0.28, 0.08]; // prettier-ignore
    for (let i = 0; i < 9; i++) { const x = -80 + i * 17, w = i < 6 ? 16 : 16 - (i - 5) * 3.6, h = i < 6 ? 11 : 11 - (i - 5) * 2.4; B.box(x, -h, -w, x + 16.5, h, w, D, { wear: 1 }); for (const z of [-1, 1]) { for (const y of [-1, 1]) B.box(x + 0.4, y > 0 ? 1.4 : -h + 0.6, z * w, x + 16, y > 0 ? h - 0.6 : -1.4, z * (w + 0.9), P.map(v => v * (0.82 + 0.25 * hash(i * 3 + (y + 1) * 5 + s))), { wear: 0.6 }); B.box(x, -0.9, z * w, x + 16.5, 0.9, z * (w + 0.5), O, { wear: 0.7 }); for (let j = 0; j < 3; j++) if (hash(i * 5 + j + s) > 0.3) B.box(x + 3 + j * 5, 5.4, z * (w + 0.9), x + 4.6 + j * 5, 6, z * (w + 1.0), [0.8, 0.9, 1], { glow: 0.45 }); } for (const y of [-1, 1]) B.box(x + 0.4, y * h, -w + 1, x + 16, y * (h + 0.9), w - 1, P.map(v => v * (0.75 + 0.2 * hash(i + s + y))), { wear: 0.7 }); } // prettier-ignore
    for (const z of [-1, 1]) { B.box(-62, -4, z * 17, 8, 4, z * 26, P.map(v => v * 0.8), { wear: 0.8 }), B.box(-66, -5.5, z * 26, 14, 5.5, z * 31, P, { wear: 0.6 }), B.box(-66, -0.8, z * 31, 14, 0.8, z * 31.5, O, {}); for (const x of [-46, -8]) (B.box(x - 5, 5.5, z * 28.5 - 4, x + 5, 9, z * 28.5 + 4, P.map(v => v * 0.7), {}), [-1.6, 1.6].forEach(q => B.box(x + 4, 6.8, z * 28.5 + q - 0.6, x + 19, 8, z * 28.5 + q + 0.6, D, { rim: 1 }))); tailHoop(B, -96, -80, 6.5, 1.4, 8, D, { z: z * 8.5 }), tailHoop(B, -104, -96, 8, 1.4, 8, D, { z: z * 8.5 }); B.box(-30, 11.5, z * 9 - 5, 14, 19, z * 9 + 5, P, { wear: 0.7 }), B.box(14, 15, z * 9 - 4, 14.5, 17.6, z * 9 + 4, [0.05, 0.07, 0.1], {}); B.box(-12, 19, z * 9 - 0.5, -11, 34, z * 9 + 0.5, D, { rim: 1 }); } // prettier-ignore
  } }, // prettier-ignore
  // the waystation: a drum with a ring round it, spokes, arms out to nowhere, and lamps in every colour that somebody left on
  lamp: { side: 25, y: 0, make(B, s) {
    const r = tailRnd(s), C = [[0.42, 0.22, 0.14], [0.16, 0.32, 0.33], [0.48, 0.44, 0.37], [0.3, 0.17, 0.26], [0.5, 0.36, 0.14]], L = [[1, 0.35, 0.18], [1, 0.65, 0.25], [0.25, 0.9, 0.8], [1, 0.45, 0.55]]; // prettier-ignore
    // (its ring lies flat: built round y)
    const hoop = (y0, y1, R, t, n, skip) => { const w = R * Math.tan(Math.PI / n) * 1.05; for (let i = 0; i < n; i++) { if (skip && skip(i)) continue; const a = (i / n) * 6.2832; B.box(R - t, y0, -w, R, y1, w, r.pick(C).map(v => v * (0.7 + 0.4 * r())), { wear: 1, turn: [0, a, 0], pivot: [0, 0, 0] }); if (r() < 0.8) B.box(R, lerp(y0, y1, 0.35), -w * 0.6, R + 0.25, lerp(y0, y1, 0.6), w * 0.5, [0.2, 0.2, 0.25], { kind: "screen", wear: r() < 0.4 ? 0.7 : 0, turn: [0, a, 0], pivot: [0, 0, 0] }); } }; // prettier-ignore
    hoop(-7, 7, 24, 24, 12), hoop(7, 15, 17, 17, 10), hoop(-16, -7, 15, 15, 10), hoop(-5, 5, 62, 11, 30, i => i === 7 || i === 8), hoop(5, 6.4, 60, 7, 30, i => i > 5 && i < 10);
    for (let i = 0; i < 4; i++) B.box(20, -2.6, -2.6, 54, 2.6, 2.6, [0.33, 0.28, 0.27], { wear: 1, turn: [0, i * 1.5708 + 0.5, 0], pivot: [0, 0, 0] });
    for (const [a, l] of [[0.5, 60], [2.07, 34], [3.64, 72], [5.21, 48]]) { const c = r.pick(C), t = { wear: 1, turn: [0, a, 0], pivot: [0, 0, 0] }; B.box(62, -2, -2, 62 + l, 2, 2, [0.3, 0.27, 0.27], t); for (let j = 0; j < l / 14; j++) B.box(66 + j * 14, -5 - 2 * r(), 2.2 * (j % 2 ? 1 : -1), 75 + j * 14, 4 + 3 * r(), 11 * (j % 2 ? 1 : -1), c.map(v => v * (0.7 + 0.5 * r())), t); for (let j = 0; j < l / 5; j++) if (r() < 0.75) B.box(63 + j * 5, 3.4 - 1.2 * Math.sin((j / (l / 5)) * 3.14), -0.3, 63.7 + j * 5, 4.1 - 1.2 * Math.sin((j / (l / 5)) * 3.14), 0.3, r.pick(L), { ...t, glow: 0.6 }); } // prettier-ignore
    for (let i = 0; i < 44; i++) { const a = (i / 44) * 6.2832; if (r() < 0.7) B.box(62, 6.8 + 0.8 * Math.sin(i * 1.4), -0.35, 62.7, 7.5 + 0.8 * Math.sin(i * 1.4), 0.35, r.pick(L), { glow: 0.6, turn: [0, a, 0], pivot: [0, 0, 0] }); } // prettier-ignore
    for (let i = 0; i < 5; i++) { const h = 14 + 26 * r(), x = -8 + 16 * r(), z = -8 + 16 * r(); B.box(x - 0.5, 15, z - 0.5, x + 0.5, 15 + h, z + 0.5, [0.3, 0.28, 0.3], { rim: 1 }), r() < 0.7 && tailSpark(B, x, 15 + h, z, 0.7, r.pick(L)); } // prettier-ignore
  } }, // prettier-ignore
  // the water works: tanks as high as ships, stood in a ring round the highest of them, pipes from each to each; stairs up their sides, a long tongue of ice where one of them gave way
  cistern: { side: 47, y: 0, make(B, s) {
    const r = tailRnd(s), W = [0.5, 0.54, 0.51], G = [0.17, 0.35, 0.32], C = [0.48, 0.26, 0.15], D = [0.13, 0.16, 0.17]; // prettier-ignore
    const tank = (x, z, R, y0, y1, n, gone) => { const w = R * Math.tan(Math.PI / n) * 1.03, bands = Math.round((y1 - y0) / 9); for (let i = 0; i < n; i++) { const a = [0, (i / n) * 6.2832, 0]; B.box(x + R - 2, y0, z - w, x + R - 0.8, y1, z + w, D, { turn: a, pivot: [x, 0, z] }); for (let j = 0; j < bands; j++) { const h = hash(s + i * 3.1 + j * 7.7 + x), u = lerp(y0, y1, j / bands), v = lerp(y0, y1, (j + 1) / bands), low = j < bands * 0.4; if (h < gone) continue; B.box(x + R - 0.8, u + 0.3, z - w + 0.2, x + R, v - 0.2, z + w - 0.2, (low ? [0.34, 0.27, 0.19] : j % 3 === 2 ? G : W).map(q => q * (0.72 + 0.4 * h)), { wear: 1, turn: a, pivot: [x, 0, z] }); } for (const v of [y0, lerp(y0, y1, 0.4), y1 - 1.4]) B.box(x + R, v, z - w, x + R + 0.9, v + 1.4, z + w, C, { wear: 1, turn: a, pivot: [x, 0, z] }); } for (let i = 0; i < 3; i++) for (let k = 0; k < n / 2; k++) B.box(x - R * (0.96 - i * 0.26), y1 + i * 2.2 - 0.1 * k, z - R * (0.96 - i * 0.26) * Math.tan(Math.PI / n), x + R * (0.96 - i * 0.26), y1 + 2.2 + i * 2.2 - 0.1 * k, z + R * (0.96 - i * 0.26) * Math.tan(Math.PI / n), G.map(q => q * (0.7 + 0.2 * i)), { wear: 1, turn: [0, (k / n) * 6.2832, 0], pivot: [x, 0, z] }); }; // prettier-ignore
    // stairs that climb round a tank
    const stairs = (x, z, R, y0, y1, a0, l) => { for (let i = 0; i < l * 9; i++) { const a = a0 + (i / 9), y = lerp(y0, y1, i / (l * 9)); B.box(x + R + 0.6, y, z - 1.7, x + R + 2.8, y + 0.5, z + 1.7, [0.3, 0.36, 0.34], { turn: [0, -a, 0], pivot: [x, 0, z] }), i % 2 && B.box(x + R + 2.6, y, z - 0.15, x + R + 2.8, y + 3, z + 0.15, C, { turn: [0, -a, 0], pivot: [x, 0, z] }); } }; // prettier-ignore
    tank(0, 0, 25, -40, 46, 16, 0.05), stairs(0, 0, 25, -30, 44, hash(s) * 6, 7);
    const broke = r.int(0, 4), at = [[-52, -14], [-34, 25], [34, 25], [54, -12], [82, 20]]; // prettier-ignore
    at.forEach(([x, z], i) => { const R = 14 + 3 * hash(s + i), hi = 14 + 14 * hash(s * 3 + i); tank(x, z, R, -30, hi, 12, i === broke ? 0.4 : 0.07), i % 2 && stairs(x, z, R, -26, hi - 1, i * 2, 6); const l = Math.hypot(x, z), a = Math.atan2(z, x); for (const y of [-22, 4]) B.box(20, y - 2, -2, l - R + 1, y + 2, 2, y < 0 ? C : G, { wear: 1, turn: [0, -a, 0], pivot: [0, 0, 0] }); if (i === broke) for (let k = 0; k < 46; k++) { const f = k / 46, e = 1.2 + 5 * (1 - f) * r(); B.box(x + (r() - 0.5) * 9 - e, -12 - f * 46 - e, z - R - 3 - 14 * f * f + (r() - 0.5) * 5 - e * 0.6, x + (r() - 0.5) * 5 + e, -12 - f * 46 + e * 1.8, z - R - 3 - 14 * f * f + e * 0.6, [0.5, 0.63, 0.7].map(q => q * (0.75 + 0.4 * r())), { turn: [r() - 0.5, r() * 3, r() - 0.5], rim: 1 }); } }); // prettier-ignore
    // the works under them, the arm her lock is on, a row of round windows
    B.box(-62, -42, -20, 92, -31, 30, D, { wear: 1 }), tailSkin(-62, 92, -42, -31, 9, s, 0.12, C, (a, b, c, d, u, q) => [-20, 30].forEach(z => B.box(a, b, z - (z < 0 ? u + 0.5 : 0), c, d, z + (z > 0 ? u + 0.5 : 0), q, { wear: 1 })));
    B.box(-7, -5, -47, 7, 5, -24, G, { wear: 1 }), tailSkin(-7, 7, -5, 5, 5, s + 3, 0.1, W, (a, b, c, d, u, q) => B.box(a, b, -47.6, c, d, -47, q, {}));
    for (let i = 0; i < 16; i++) if (hash(s + i * 9) < 0.55) B.box(-58 + i * 9.5, -37.5, -21.8, -56 + i * 9.5, -35.5, -21.2, [0.4, 0.9, 0.95], { glow: hash(s + i) < 0.35 ? 0.35 : 0.02 });
    tailSpark(B, 0, 54, 0, 0.7, [0.4, 0.9, 0.95]), tailSpark(B, 62, -28, -21.4, 0.5, [1, 0.6, 0.24]);
  } }, // prettier-ignore
};

// ---------- the others ----------
// dozens of dark hulls in three clouds, each one mesh; and the fleet: a web of lamps, no ship of it to be made out
function* tailFarSteps() {
  if (TAIL_FAR) return TAIL_FAR;
  const M = { clouds: [] }, r = tailRnd(4471), T = [[0.26, 0.2, 0.18], [0.2, 0.22, 0.28], [0.24, 0.24, 0.26], [0.18, 0.24, 0.22]]; // prettier-ignore
  for (let k = 0; k < 3; k++) {
    const B = new Boxes();
    for (let i = 0; i < 22; i++) {
      // (never in the lane Bett comes by: x -2600..300, z -200..1100 near her height)
      let p;
      do p = [lerp(-3800, 3600, r()), lerp(-900, 700, r()), lerp(-3600, 3600, r())]; while (Math.hypot(p[0], p[1], p[2]) < 800 || (p[0] > -2700 && p[0] < 700 && p[2] > -420 && p[2] < 1300 && Math.abs(p[1]) < 330)); // prettier-ignore
      const l = 90 + 260 * r() ** 1.5, w = l * (0.07 + 0.1 * r()), c = r.pick(T), turn = [r() * 6, r() * 6, (r() - 0.5) * 1.4], o = { wear: 1, turn, pivot: p, rim: 1 }, n = r.int(3, 6), brk = r() < 0.4 ? r.int(1, n - 1) : -1; // prettier-ignore
      B.box(p[0] - l, p[1] - w * 0.25, p[2] - w * 0.25, p[0] + l, p[1] + w * 0.25, p[2] + w * 0.25, [0.12, 0.11, 0.13], o);
      for (let j = 0; j < n; j++) { if (j === brk) continue; const x = p[0] - l + ((j + 0.04) / n) * l * 2, e = ((l * 2) / n) * 0.94, h = w * (0.6 + 0.6 * r()), d = w * (0.6 + 0.6 * r()); B.box(x, p[1] - h, p[2] - d, x + e, p[1] + h, p[2] + d, c.map(v => v * (0.7 + 0.5 * r())), o); if (r() < 0.6) B.box(x + e * 0.2, p[1] + h, p[2] - d * 0.4, x + e * (0.4 + 0.4 * r()), p[1] + h + w * (0.3 + r()), p[2] + d * 0.4, c, o); if (r() < 0.4) B.box(x + e * 0.4, p[1] - h - w * 2 * r(), p[2] - 2, x + e * 0.4 + 4, p[1] - h, p[2] + 2, c, o); } // prettier-ignore
      if (r() < 0.22)
        B.box(
          p[0] - 2,
          p[1] + w * 1.3,
          p[2] - 2,
          p[0] + 2,
          p[1] + w * 1.3 + 4,
          p[2] + 2,
          r() < 0.7 ? [1, 0.38, 0.12] : [0.5, 0.7, 1],
          { glow: 0.5, turn, pivot: p },
        );
    }
    ((B.pixel = 3), (B.cell = 0));
    M.clouds.push(B);
    yield;
  }
  // loose plates close by, for the eye to feel that she moves
  (oldScrap((M.scrap = new Boxes()), 150, [-900, -160, 60], [260, 190, 620], 19, 0.8),
    oldScrap(M.scrap, 70, [-900, -160, -640], [260, 190, -60], 23, 0.8),
    (M.scrap.pixel = 0.4));
  // the fleet, eleven kilometres ahead (west and a little north): lamps in strings, strings between ships you cannot see
  const F = (M.fleet = new Boxes()), at = Array.from({ length: 15 }, () => [(r() - 0.5) * 5200, (r() - 0.5) * 900 * (0.4 + r()), (r() - 0.5) * 700]); // prettier-ignore
  const lamp = (x, y, z, s, k) =>
    F.box(x - s, y - s, z - s, x + s, y + s, z + s, r() < 0.82 ? [1 * k, 0.62 * k, 0.3 * k] : [0.6 * k, 0.8 * k, 1 * k], {
      glow: 0.6,
    });
  for (const p of at)
    for (let i = 0; i < 9; i++)
      lamp(p[0] + (r() - 0.5) * 420, p[1] + (r() - 0.5) * 60, p[2], 13 + 14 * r() ** 2, 0.6 + 0.6 * r());
  for (let i = 0; i < 24; i++) { const a = r.pick(at), b = r.pick(at), l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > 1900) continue; for (let j = 1; j < l / 90; j++) { const t = j / (l / 90); lamp(lerp(a[0], b[0], t), lerp(a[1], b[1], t) - 0.09 * l * 4 * t * (1 - t) * 0.5, lerp(a[2], b[2], t), 9, 0.45); } } // prettier-ignore
  ((F.pixel = 8), (F.cell = 0));
  return (TAIL_FAR = M);
}

// ---------- the place of it all ----------
// what is behind the glass, for the place that is being made
function* tailSpace() {
  const M = yield* tailFarSteps(), run = TAIL.run; // prettier-ignore
  const wreck = spaceThing(M.scrap, [0, 0, 0]), flood = { at: [6, 5, 4], c: [1, 0.72, 0.42], reach: 95, size: 2, on: 0 }; // prettier-ignore
  wreck.hidden = true;
  const S = spaceMake({
    things: [
      wreck,
      ...M.clouds.map(m => spaceThing(m, [0, 0, 0], [0, 0, 0], { noShade: true })),
      spaceThing(M.scrap, [0, 0, 0]),
      spaceThing(M.fleet, [-10800, 420, -2600], [Math.PI / 2 + 0.24, 0, 0.05], { noShade: true }),
    ],
    lights: [flood],
    middle: [40, 0, 60],
    reach: 320,
  });
  S.tail = { wreck, flood, scrap: S.things[4], clouds: S.things.slice(1, 4) };
  if (run && TAIL_SHAPE[run.hull]) (tailSight(run.hull, run.seed || 1, S), tailSightSet(S, 1));
  return S;
}
// the ship you go to: her shape is there from now on, far ahead (S: which space; the one you are in if left out)
function tailSight(hull, seed = 1, S = PLACE && PLACE.space) {
  if (!S || !S.tail) return;
  const D = TAIL_SHAPE[hull], look = Math.abs(Math.floor(seed)) % 3, id = hull + look; // prettier-ignore
  S.tail.hull = D ? hull : null;
  S.tail.wreck.hidden = !D;
  if (!D) return;
  if (!TAIL_SIGHTS[id]) (D.make((TAIL_SIGHTS[id] = new Boxes()), 5 + look * 17), (TAIL_SIGHTS[id].pixel = 0.35));
  if (S.tail.wreck.mesh !== TAIL_SIGHTS[id]) ((S.tail.wreck.mesh = TAIL_SIGHTS[id]), (SPACE.epoch = null)); // (upload the new one)
  // her lock is a short sleeve in her side, painted; it is drawn with her
  if (!TAIL_SIGHTS[id].sleeve)
    ((TAIL_SIGHTS[id].sleeve = true),
      TAIL_SIGHTS[id].box(-2.4, D.y - 2.6, -D.side - 1.2, 2.4, D.y + 2.2, -D.side + 8, [0.45, 0.3, 0.13], {
        kind: "hazard",
        wear: 1,
      }));
}
// where she is at k: she lies along z, her side to you. First small and far ahead to the south-west, then the whole of the big window, then her flank stands before your lock
function tailSightSet(S, k) {
  const T = S.tail, D = TAIL_SHAPE[T.hull]; // prettier-ignore
  T.k = k;
  if (!D) return;
  const e = D.side + 2.6, P = [[-2300, 150, 1250], [-520, 40, 620], [e + 95, 6, 330], [e, 0, 0]], t = 1 - (1 - k) ** 1.7, u = 1 - t, b = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t]; // prettier-ignore
  const at = [0, 1, 2].map(i => P[0][i] * b[0] + P[1][i] * b[1] + P[2][i] * b[2] + P[3][i] * b[3]), z = at[2] * at[2] < 1 ? 0 : at[2]; // prettier-ignore
  // (yaw 90: her own x runs south, her side -z looks west... her lock at yours)
  spacePose(T.wreck.mat, at[0], at[1] + 1.1 - D.y * 1, z, -Math.PI / 2, 0, 0.05 * u);
  // the rest slips by a little, as things far away do
  for (const c of T.clouds) spacePose(c.mat, (at[0] - e) * 0.09, 0, z * 0.09, 0, 0, 0);
  spacePose(T.scrap.mat, (at[0] - e) * 0.3, 0, z * 0.3, 0, 0, 0);
  T.flood.on = clamp((k - 0.55) / 0.3, 0, 1);
}
// every frame of the sail (or as 55 does it: tailNearer)
function tailSightTick(dt, k) {
  const S = PLACE && PLACE.space;
  if (!S || !S.tail) return;
  const run = TAIL.run;
  if (run && (S.tail.hull !== run.hull || S.tail.seed !== run.seed))
    ((S.tail.seed = run.seed), tailSight(run.hull, run.seed || 1, S));
  tailSightSet(S, k);
}
function tailNearer(k) {
  tailSightTick(0, k);
}

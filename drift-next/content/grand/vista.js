// ===== vista: the dead fleet as it is seen in space (Taken). Thousands of hulls that all go the same way (+x, bows forward) as fast as the living, not one lamp in them; and in the middle
// Orsa Toll's yard, with one yellow light. How to use it: GRAND-NOTES.md, "Taken" =====
// deadFleetSteps() makes the meshes once; deadFleet(space, o) puts a field of them in a space; gatherSightSteps(), gatherSight(space, at) the yard from outside.
let DEADF = null, GATHERF = null; // the meshes, kept
const DEAD_SUN = [0.93, 0.13, 0.36]; // where the faint light comes from: the lamps of the living, far ahead and to the side
const DEAD_TINT = [[0.31, 0.32, 0.36], [0.32, 0.27, 0.26], [0.26, 0.31, 0.36], [0.33, 0.33, 0.33], [0.28, 0.26, 0.29]];

// ---------- frost: thin pale sheets on the skin of a hull of radius R (at(x) of it), most of it on the side that sees no light ----------
function deadFrost(B, x0, x1, R, at, n, seed) {
  for (let i = 0; i < n; i++) {
    const h = k => hash(seed + i * 5.7 + k * 1.3), x = lerp(x0, x1, h(1)), r = R * at(x); // prettier-ignore
    if (r < 4) continue;
    const k = Math.floor(h(2) * 8), a = (k / 8) * 6.2832, half = r * 0.414, w = half * (0.2 + 0.7 * h(3)), l = 3 + 14 * h(4), z = (h(5) - 0.5) * (half - w); // prettier-ignore
    B.box(x, r + 1.2, z - w, x + l, r + 2.5, z + w, [0.6, 0.68, 0.76].map(v => v * (0.75 + 0.35 * h(6))), { wear: 0.5, rim: 0.4, turn: [a, 0, 0], pivot: [x, 0, 0] });
  }
}
// a rope of beams from a to b (cable between two hulls), hanging a little
function deadCable(B, a, b, t, sag = 0, n = 5, c = [0.24, 0.21, 0.2]) {
  let p = a;
  for (let i = 1; i <= n; i++) {
    const k = i / n, q = [0, 1, 2].map(j => lerp(a[j], b[j], k) - (j === 1 ? sag * 4 * k * (1 - k) : 0)), d = q.map((v, j) => v - p[j]), l = Math.hypot(...d), m = q.map((v, j) => (v + p[j]) / 2); // prettier-ignore
    B.box(m[0] - l / 2, m[1] - t, m[2] - t, m[0] + l / 2, m[1] + t, m[2] + t, c, { rim: 0.6, turn: deadTurn(d, l) });
    p = q;
  }
}
// the turn that lays x along d
const deadTurn = (d, l) => [0, -Math.asin(clamp(d[2] / l, -1, 1)), Math.atan2(d[1], d[0])];
// a small hull inside a bigger mesh, at p: its own oldHull, moved
function deadPart(B, p, roll, make) {
  const T = new Boxes();
  make(T);
  for (const b of T.list) {
    boxTurn(b);
    const q = quatTurn([roll, 0, 0]), m = b.a.map((v, i) => (v + b.b[i]) / 2), h = b.a.map((v, i) => (b.b[i] - v) / 2), at = quatPut(q, m); // prettier-ignore
    const n = B.box(...at.map((v, i) => v + p[i] - h[i]), ...at.map((v, i) => v + p[i] + h[i]), b.c, { ...b, lo: undefined, hi: undefined, pivot: null });
    n.a = at.map((v, i) => v + p[i] - h[i]);
    n.b = at.map((v, i) => v + p[i] + h[i]);
    n.quat = deadQ(q, b.quat || [0, 0, 0, 1]);
    n.turn = b.turn || [0, 0, 0];
    const ax = [0, 1, 2].map(i => quatPut(n.quat, [0, 1, 2].map(k => (k === i ? h[i] : 0)))), out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k])); // prettier-ignore
    n.lo = at.map((v, i) => v + p[i] - out[i]);
    n.hi = at.map((v, i) => v + p[i] + out[i]);
  }
}
const deadQ = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]]; // prettier-ignore

// ---------- the detailed ones ----------
const DEAD_KINDS = {
  // the long one: her back is broken, and she never noticed
  long(B) {
    const at = x => (x < -430 ? 0.7 : x > 380 ? 1 - (x - 380) / 260 : 1);
    oldHull(B, { x0: -520, x1: 540, R: 74, seed: 71, step: 30, tint: DEAD_TINT[0], at, broken: x => 1.05 * Math.max(0, 1 - Math.abs(x - 60) / 150) ** 0.7 + 0.09 });
    oldTower(B, -300, 70, 0, 1.9, 73, 0);
    oldTower(B, 250, 72, 12, 1.0, 74, 0);
    oldTruss(B, -80, 190, 8, 10, 12);
    for (const [y, z] of [[26, 30], [26, -30], [-28, 0]]) for (let i = 0; i < 3; i++) tailHoop(B, -532 - i * 16, -518 - i * 16, 17 + i * 3, 2.6, 8, [0.3, 0.24, 0.22], { y, z });
    deadFrost(B, -500, 420, 74, at, 46, 3);
    oldScrap(B, 60, [-120, -130, -140], [240, 130, 140], 6, 2.2);
    return { half: 540, wide: 80 };
  },
  // the hauler: a bare spine with her boxes still on it, most of them
  hauler(B) {
    const r = tailRnd(812), C = [[0.4, 0.18, 0.12], [0.2, 0.27, 0.34], [0.42, 0.32, 0.15], [0.33, 0.31, 0.3]]; // prettier-ignore
    oldTruss(B, -330, 250, 0, 0, 13, [0.3, 0.24, 0.21]);
    B.box(-330, -5, -5, 250, 5, 5, [0.22, 0.2, 0.21], { wear: 1 });
    for (let x = -300; x < 220; x += 40) for (const z of [-1, 1]) for (const y of [-29, 2]) { const h = r(); if (h < 0.24 || (x > 0 && x < 90 && h < 0.75)) continue; const c = r.pick(C).map(v => v * (0.7 + 0.45 * r())), t = h > 0.92 ? [0.1, 0.2, 0.18] : undefined, z0 = z > 0 ? 14 : -40; B.box(x, y, z0, x + 36, y + 27, z0 + 26, c, { wear: 1, turn: t }); if (!t) for (let i = 1; i < 5; i++) B.box(x + i * 7, y - 0.6, z0 - 0.8, x + i * 7 + 2, y + 27.6, z0 + 26.8, c.map(v => v * 0.55)); if (r() < 0.4) B.box(x + 3, y + 27, z0 + 3, x + 33, y + 28.4, z0 + 22, [0.55, 0.63, 0.7], { wear: 0.5 }); } // prettier-ignore
    for (let x = -330; x <= 250; x += 82) B.box(x - 2.6, -34, -44, x + 2.6, 34, 44, [0.27, 0.24, 0.25], { wear: 1 });
    B.box(250, -36, -30, 318, 26, 30, DEAD_TINT[3], { wear: 1 });
    for (let i = 0; i < 5; i++) (B.box(246, -32 + i * 11, -26, 251, -25 + i * 11, 26, DEAD_TINT[i % 5], { wear: 1 }), B.box(256 + i * 12, -38, -32, 260 + i * 12, 28, 32, [0.25, 0.23, 0.25], { wear: 1 }));
    oldTower(B, 284, 26, 0, 1.15, 91, 0);
    for (const [y, z] of [[20, -24], [20, 24], [-22, 0]]) for (let i = 0; i < 4; i++) tailHoop(B, -346 - i * 13, -333 - i * 13, 14 + i * 3.6, 2.2, 8, [0.27, 0.23, 0.22], { y, z });
    return { half: 350, wide: 46 };
  },
  // the drum: a fat round ship with two broken wheels about her
  drum(B) {
    const at = x => (Math.abs(x) > 120 ? 0.72 : 1);
    oldHull(B, { x0: -165, x1: 165, R: 54, seed: 31, step: 27, flat: 1, tint: DEAD_TINT[1], at, broken: x => (x > 50 && x < 120 ? 0.62 : 0.08) });
    for (const [x, R, n, g] of [[-85, 118, 30, 5], [62, 96, 26, 11]]) {
      tailHoop(B, x - 9, x + 9, R, 9, n, [0.3, 0.28, 0.3], { skip: i => Math.abs(i - g) < (R > 100 ? 3.5 : 1.5) });
      for (let k = 0; k < 4; k++) B.box(x - 2.5, -R + 3, -3.4, x + 2.5, k === 2 ? 10 : R - 3, 3.4, [0.26, 0.24, 0.26], { wear: 1, turn: [k * 0.785 + 0.3, 0, 0], pivot: [x, 0, 0] });
    }
    B.box(165, -13, -13, 262, 13, 13, [0.26, 0.25, 0.28], { wear: 1 });
    tailHoop(B, 250, 266, 30, 6, 10, [0.36, 0.26, 0.2]);
    for (const x of [-196, -180]) tailHoop(B, x, x + 14, 40, 5, 10, [0.28, 0.24, 0.23]);
    deadFrost(B, -150, 150, 54, at, 26, 8);
    return { half: 265, wide: 118 };
  },
  // the blade: thin and very high, a wall that goes by
  blade(B) {
    const r = tailRnd(55), c = DEAD_TINT[2]; // prettier-ignore
    for (let i = 0; i < 17; i++) {
      const x = -340 + i * 40, h = 150 * Math.sin(((i + 1.4) / 18.6) * 3.14) + 24, w = 13 + 9 * r(), gone = i > 10 && i < 13; // prettier-ignore
      B.box(x, -h * 0.6, -w * 0.6, x + 39, h * 0.9, w * 0.6, [0.07, 0.07, 0.09], { rim: 0.3 });
      for (let j = 0; j < 7; j++) for (const q of [-1, 1]) { if (gone && r() < 0.75) continue; if (r() < 0.08) continue; const y0 = lerp(-h * 0.62, h * 0.94, j / 7), y1 = lerp(-h * 0.62, h * 0.94, (j + 1) / 7) - 2; B.box(x + 1, y0, q > 0 ? w * 0.5 : -w - 3 * r(), x + 38, y1, q > 0 ? w + 3 * r() : -w * 0.5, c.map(v => v * (0.65 + 0.55 * r())), { wear: 1 }); if (r() < 0.25) B.box(x + 6, y0 + 4, q * w - 2, x + 10 + 18 * r(), y0 + 9, q * w + (q > 0 ? 6 : -6), [0.3, 0.25, 0.24], { wear: 1 }); if (r() < 0.1) B.box(x + 3, y0 + 2, q * (w + 3.4) - 0.6, x + 34, y1 - 3, q * (w + 3.4) + 0.6, [0.52, 0.6, 0.68], { wear: 0.6 }); } // prettier-ignore
      B.box(x - 2, -h * 0.68, -w - 2, x + 3, h * 1.02, w + 2, [0.24, 0.22, 0.24], { wear: 1, turn: [0, 0, gone ? 0.12 * (r() - 0.5) : 0] });
      if (i % 3 === 1) B.box(x + 14, h * 0.8, -1.4, x + 17, h * 0.9 + 60 * r(), 1.4, 15);
    }
    for (const y of [-30, 24]) for (let i = 0; i < 3; i++) tailHoop(B, -372 - i * 12, -360 - i * 12, 20 + i * 3, 3, 8, [0.27, 0.23, 0.22], { y });
    return { half: 380, wide: 30 };
  },
  // half of one: the bow of a liner, and behind it her ribs, and behind them nothing
  half(B) {
    const at = x => (x > 180 ? 1 - ((x - 180) / 190) ** 2 * 0.75 : 1);
    oldHull(B, { x0: -240, x1: 360, R: 98, seed: 17, step: 34, flat: 0.8, tint: DEAD_TINT[3], at, broken: x => clamp((40 - x) / 230, 0.05, 1.1) });
    for (let x = -330; x < 20; x += 30) tailHoop(B, x, x + 5, 98 - Math.max(0, (-200 - x) * 0.1), 7, 14, [0.3, 0.2, 0.17], { skip: i => hash(x * 3 + i * 7) < clamp((-60 - x) / 380, 0.05, 0.8) });
    for (let i = 0; i < 7; i++) B.box(-330 + 40 * hash(i), -60 + i * 18, -40 + 70 * hash(i + 3), 60, -58.5 + i * 18, -30 + 90 * hash(i + 5), [0.18, 0.16, 0.18], { wear: 1, turn: [0, 0, (hash(i + 8) - 0.5) * 0.06] });
    oldTower(B, 80, 94, 0, 2.1, 44, 0);
    oldScrap(B, 70, [-420, -150, -150], [-120, 150, 150], 61, 2.4);
    deadFrost(B, 30, 330, 98, at, 34, 12);
    return { half: 360, wide: 100 };
  },
  // three that somebody lashed together, long ago, so as not to be alone
  *lashed(B) {
    const L = [[[0, 0, 0], 0, 260, 34, 5], [[-60, -62, 58], 2.2, 210, 26, 6], [[40, 20, -72], 4.1, 170, 28, 9]];
    for (const [p, roll, l, R, seed] of L) { yield; deadPart(B, p, roll, T => { oldHull(T, { x0: -l, x1: l, R, seed, step: 26, tint: DEAD_TINT[seed % 5], at: x => (Math.abs(x) > l * 0.8 ? 0.7 : 1), broken: x => (hash(seed + Math.floor(x / 80)) > 0.75 ? 0.55 : 0.08) }); oldTower(T, l * 0.4, R - 2, 0, 0.7, seed, 0); }); } // prettier-ignore
    yield;
    for (const x of [-190, -120, -30, 60, 130]) { deadCable(B, [x, 0, 0], [x - 30 * hash(x), -62, 58], 2, 9); deadCable(B, [x, 4, 0], [x + 44 * hash(x + 3), 20, -72], 2, 7); } // prettier-ignore
    for (const x of [-150, 90]) { deadCable(B, [x, -8, 0], [x, -62, 58], 4.5, 0, 1, [0.36, 0.28, 0.22]); deadCable(B, [x + 20, 6, 0], [x + 20, 20, -72], 4.5, 0, 1, [0.36, 0.28, 0.22]); } // prettier-ignore
    return { half: 270, wide: 90 };
  },
  // the old mother: three kilometres, from the first days; something went through her once
  mother(B) {
    const at = x => (x > 1050 ? 1 - ((x - 1050) / 700) * 0.6 : x < -1200 ? 0.78 : 1);
    oldHull(B, { x0: -1500, x1: 1500, R: 235, seed: 83, step: 92, flat: 0.8, tint: DEAD_TINT[4], at, broken: x => Math.max(0.06, 0.95 - Math.abs(x + 260) / 260) });
    for (const [x, s, d] of [[-820, 6, 1], [420, 4.6, 2], [980, 3.4, 3]]) oldTower(B, x, 228, 0, s, 60 + d, 0);
    for (let i = 0; i < 9; i++) { const x = -1250 + i * 290, l = 90 + 240 * hash(i * 3 + 1); B.box(x, -228 - l, -14, x + 60, -200, 14, DEAD_TINT[i % 5], { wear: 1, turn: [0, 0, 0.1] }); } // prettier-ignore
    for (const y of [-90, 90]) for (const z of [-100, 100]) for (let i = 0; i < 3; i++) tailHoop(B, -1560 - i * 40, -1520 - i * 40, 62 + i * 8, 10, 10, [0.27, 0.23, 0.22], { y, z });
    deadFrost(B, -1400, 1200, 235, at, 60, 21);
    return { half: 1560, wide: 250, pixel: 1.8 };
  },
}; // prettier-ignore
const DEAD_HULLS = ["long", "hauler", "drum", "blade", "half", "lashed", "mother"];

// ---------- the many: a ring of plain hulls round the x axis, 3000 m long, r0 to r1 from the middle ----------
const DEAD_TILE = 3000;
const DEAD_AIR = [0.0115, 0.0125, 0.0185]; // the colour of the light between them (a field's own: F.air)
function* deadTile(seed, n, r0, r1, small) {
  const B = new Boxes(), r = tailRnd(seed); // prettier-ignore
  for (let i = 0; i < n; i++) {
    let y, z;
    do ((y = (r() * 2 - 1) * r1 * 0.62), (z = (r() * 2 - 1) * r1)); while (Math.hypot(y, z) < r0 || Math.hypot(y / 0.62, z) > r1); // prettier-ignore
    const far = Math.hypot(y, z), l = (small ? 44 : 110) + (small ? 170 : 430) * r() ** 2 + (far > 1500 && r() < 0.1 ? 420 : 0), w = Math.min(l * (0.08 + 0.08 * r()), 120), p = [r() * DEAD_TILE, y, z], c = r.pick(DEAD_TINT).map(v => v * (0.6 + 0.5 * r())); // prettier-ignore
    const o = { wear: 0.7, rim: 0.5, turn: [r() * 6.28, (r() - 0.5) * 0.14, (r() - 0.5) * 0.12], pivot: p }, b = (x0, y0, z0, x1, y1, z1, q = 1) => B.box(p[0] + x0, p[1] + y0, p[2] + z0, p[0] + x1, p[1] + y1, p[2] + z1, c.map(v => v * q), o); // prettier-ignore
    const kind = r();
    b(-l, -w * 0.22, -w * 0.22, l, w * 0.22, w * 0.22, 0.45);
    if (kind < 0.5) {
      // a hull in lengths; one of them may be gone
      const m = r.int(3, 5), brk = r() < 0.2 ? r.int(1, m - 1) : -1;
      for (let j = 0; j < m; j++) { if (j === brk) continue; const x = -l + (j / m) * 2 * l, e = (2 * l) / m - w * 0.06, k = j === m - 1 ? 0.6 : 0.8 + 0.4 * r(); b(x, -w * k * 0.8, -w * k, x + e, w * k * 0.8, w * k, 0.75 + 0.4 * r()); } // prettier-ignore
      b(-l * 0.6, w * 0.6, -w * 0.4, -l * 0.6 + l * 0.3, w * (1.3 + r()), w * 0.4);
      b(l * 0.2, w * 0.6, -w * 0.05, l * 0.2 + w * 0.12, w * (1.6 + 1.5 * r()), w * 0.05);
    } else if (kind < 0.7) {
      // boxes on a spine
      for (let j = 0; j < 6; j++) if (r() < 0.75) b(-l * 0.9 + j * l * 0.29, -w, j % 2 ? w * 0.25 : -w * 1.1, -l * 0.9 + (j + 0.9) * l * 0.29, w * (0.3 + 0.7 * r()), j % 2 ? w * 1.1 : -w * 0.25, 0.7 + 0.5 * r());
      b(l * 0.86, -w * 0.9, -w * 0.8, l * 1.05, w * 1.4, w * 0.8);
    } else if (kind < 0.82) {
      // a blade
      b(-l * 0.8, -w * 1.2, -w * 0.18, l * 0.3, w * 2.2, w * 0.18);
      b(l * 0.3, -w * 0.8, -w * 0.16, l * 0.85, w * 1.4, w * 0.16, 0.8);
    } else if (kind < 0.92) {
      // a wheel about a stem
      const R = w * 2.6, k = r.int(5, 8); // prettier-ignore
      b(-l * 0.5, -w * 0.6, -w * 0.6, l * 0.5, w * 0.6, w * 0.6);
      for (let j = 0; j < k; j++) if (r() > 0.14) { const a = (j / k) * 6.283, s = (R * 3.1416) / k, m = B.box(p[0] - w * 0.2, p[1] + R - w * 0.22, p[2] - s, p[0] + w * 0.2, p[1] + R + w * 0.22, p[2] + s, c, { ...o, turn: [o.turn[0] + a, 0, 0] }); if (!m) break; } // prettier-ignore
    } else {
      // two that hold each other
      for (const q of [-1, 1]) b(-l * (0.6 + 0.3 * r()), -w * 0.5, q * w * 1.2 - w * 0.55, l * (0.5 + 0.4 * r()), w * 0.5, q * w * 1.2 + w * 0.55, 0.8 + 0.3 * r());
      for (const x of [-0.4, 0.25]) b(l * x, -w * 0.1, -w, l * x + w * 0.25, w * 0.1, w, 0.6);
    }
    if (i % 40 === 39) yield;
  }
  B.pixel = 3;
  B.cell = 0;
  B.hulls = n;
  yield;
  return B;
}
function* deadFleetSteps() {
  if (DEADF) return DEADF;
  const M = { kinds: {}, inner: [], outer: [], scrap: null };
  for (const id of DEAD_HULLS) {
    const B = new Boxes(), q = DEAD_KINDS[id](B), d = q.next ? yield* q : q; // prettier-ignore
    M.kinds[id] = Object.assign(B, { pixel: 0.8, cell: id === "mother" ? 0 : 0, ...d, frozen: true });
    yield;
  }
  for (let i = 0; i < 2; i++) M.inner.push(yield* deadTile(100 + i, 105, 330, 1150, true));
  for (let i = 0; i < 3; i++) M.outer.push(yield* deadTile(200 + i, 150, 950, 3700, false));
  const s = (M.scrap = new Boxes());
  oldScrap(s, 170, [0, -260, -260], [1500, 260, 260], 401, 0.8);
  s.list = s.list.filter(b => Math.hypot((b.a[1] + b.b[1]) / 2, (b.a[2] + b.b[2]) / 2) > 55); // (nothing in the very middle)
  Object.assign(s, { pixel: 0.5, cell: 0 });
  yield;
  return (DEADF = M);
}
// where the big ones stand, seen along the field: [part of the way, how far off (times clear), angle about the line, kind]. The first is met alone
const DEAD_STAND = [[0.02, 1.35, 0.25, "long"], [0.13, 1.25, 3.0, "half"], [0.16, 1.5, 5.3, "hauler"], [0.24, 1.3, 0.75, "lashed"], [0.29, 3.6, 2.5, "mother"], [0.34, 1.2, 4.1, "drum"], [0.42, 1.35, 6.1, "blade"], [0.47, 1.25, 2.2, "hauler"], [0.55, 1.3, 3.6, "long"], [0.6, 1.2, 0.4, "half"], [0.67, 1.35, 5.0, "drum"], [0.7, 4.2, 0.2, "mother"], [0.76, 1.2, 2.8, "lashed"], [0.84, 1.3, 1.3, "blade"], [0.9, 1.25, 4.5, "long"], [0.95, 1.3, 3.2, "hauler"]]; // prettier-ignore
// a field of dead ships in space S. o: { near: how many detailed ones, far: how many plain ones, seed, at: where it begins, long: how far it goes along x, clear: metres free round that line, thin: 0..1 how
// much thinner it is at its beginning (first one hull, then ten, then thousands), haze: how much light hangs in it }
function deadFleet(S, o = {}) {
  const M = DEADF || runAll(deadFleetSteps()), { near = 14, far = 2600, seed = 3, at = [0, 0, 0], long = 9000, clear = 260, thin = 0, haze = 1 } = o, r = tailRnd(seed * 17 + 5); // prettier-ignore
  const F = { at, long, clear, things: [], big: [], glow: [], haze }, tiles = Math.max(1, Math.round(long / DEAD_TILE)), step = long / tiles; // prettier-ignore
  S.sun = [...DEAD_SUN];
  const put = (mesh, p, turn, q = {}) => { const t = spaceThing(mesh, p, turn, { noShade: true, ...q }); S.things.push(t); F.things.push(t); return t; }; // prettier-ignore
  for (let i = 0; i < near; i++) {
    const [k, off, a, id] = DEAD_STAND[i % DEAD_STAND.length], mesh = M.kinds[id], turnA = a + (seed % 7) * 0.9, d = clear * off + mesh.wide + (i >= DEAD_STAND.length ? 500 : 0); // prettier-ignore
    const p = [at[0] + long * k, at[1] + Math.sin(turnA) * d * 0.8, at[2] + Math.cos(turnA) * d], h = p[1] - at[1], w = p[2] - at[2], l = Math.hypot(h, w), m = Math.max(1, (clear + mesh.wide) / l); // prettier-ignore
    ((p[1] = at[1] + h * m), (p[2] = at[2] + w * m));
    const t = put(mesh, p, [(r() - 0.5) * 0.12, (r() - 0.5) * 0.1, r() * 6.28], { noShade: id === "mother", still: true });
    F.big.push(Object.assign(t, { kind: id, spot: p, half: mesh.half, wide: mesh.wide }));
  }
  let left = far;
  for (let i = 0; i < tiles && clear < 700; i++) {
    if (thin && i === 0 && tiles > 1) continue;
    const m = r.pick(M.inner), up = Math.max(1, clear / 330); // prettier-ignore
    left -= m.hulls;
    const t = put(m, [at[0] + i * step, at[1], at[2]], [0, 0, i * 3.1416]);
    if (up > 1) for (let j = 4; j < 11; j++) t.mat[j] *= up;
  }
  // the outer ones: spread over the length, thicker toward the far end if `thin`
  const n = Math.max(0, Math.round(left / 210));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, x = lerp(u, Math.sqrt(u) * 1.06 + 0.02, thin) * long - DEAD_TILE / 2; // prettier-ignore
    const t = put(M.outer[i % 3], [at[0] + x, at[1], at[2]], [0, 0, i * 2.2 + r()]), up = 1 + 0.25 * r() + (clear > 900 ? clear / 950 - 1 : 0); // prettier-ignore
    for (let j = 4; j < 11; j++) t.mat[j] *= up;
  }
  for (let i = 0; i < 3; i++) put(M.scrap, [at[0] + long * [0.14, 0.45, 0.74][i], at[1], at[2]], [0, 0, i * 2]).scrap = true;
  // the living, a day away: the great station's rings before its own light (it goes along with your eye)
  const old = typeof LANE_MESHES === "object" && LANE_MESHES && LANE_MESHES.concord;
  if (old && o.living !== false) F.living = put(old, [0, -9e4, 0], [0.55, 0.14, 0.2], { still: false });
  // light that hangs between them: old breath, frozen, going along
  for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26, a = r() * 6.28, d = 500 + 1900 * r(); F.glow.push([at[0] + long * lerp(u, 1, thin * 0.3), at[1] + Math.sin(a) * d * 0.5, at[2] + Math.cos(a) * d + long * 0.1 * u, 900 + 1500 * r(), 0.5 + 0.8 * r()]); } // prettier-ignore
  F.draw = () => {
    const E = SPACE.eye, w = F.haze; // prettier-ignore
    if (F.living) for (let i = 0; i < 3; i++) F.living.mat[12 + i] = E[i] + DEAD_SUN[i] * 12600; // (its light is not a sun: a lamp as big as a town)
    for (const [x, y, z, R, k] of F.glow) {
      const d = len3(x - E[0], y - E[1], z - E[2]), a = w * k * clamp((d - 500) / 2200, 0, 1); // (never one you are inside of)
      if (a > 0.01) spaceSprite(0, x, y, z, x, y, z, R, ...(F.air || DEAD_AIR), a);
    }
  };
  // away from the eye, or there
  F.hide = on => { for (const t of F.things) t.hidden = !!on; }; // prettier-ignore
  return F;
}

// ---------- the yard from outside: x along the spine, 700 m; the Whole hangs in the middle, under it ----------
function* gatherSightSteps() {
  if (GATHERF) return GATHERF;
  const M = { yard: new Boxes(), whole: [], crane: new Boxes() }, B = M.yard, steel = [0.36, 0.33, 0.32], rust = [0.42, 0.24, 0.15]; // prettier-ignore
  // the spine: two trusses with a tube between them, bent a little where hulls were joined on
  oldTruss(B, -350, 350, 0, 0, 13, steel);
  B.box(-350, -5, -5, 350, 5, 5, [0.25, 0.24, 0.27], { wear: 1 });
  for (let x = -350; x <= 350; x += 70) (B.box(x - 3, -19, -19, x + 3, 19, 19, rust, { wear: 1 }), B.box(x - 1, -32, -32, x + 1, 32, 32, [0.18, 0.17, 0.2], { wear: 1, turn: [0.785, 0, 0], pivot: [x, 0, 0] }));
  yield;
  // hulls lashed along it, each another kind of ship: [x, y, z, half length, R, roll, seed]
  const H = [[-250, 6, 66, 120, 30, 0.5, 11], [-60, -8, 78, 90, 36, 1.4, 12], [120, 14, 64, 100, 27, 2.2, 13], [280, -4, 60, 80, 24, 3.1, 14], [-280, 10, -62, 95, 28, 4.0, 15], [-110, 24, -74, 80, 33, 5.1, 16], [70, 2, -70, 105, 30, 0.9, 17], [262, 18, -58, 88, 26, 2.6, 18]];
  for (const [x, y, z, l, R, roll, seed] of H) {
    deadPart(B, [x, y, z], roll, T => { oldHull(T, { x0: -l, x1: l, R, seed, step: 21, tint: DEAD_TINT[seed % 5], at: u => (Math.abs(u) > l * 0.78 ? 0.68 : 1), broken: u => (hash(seed * 3 + Math.floor(u / 50)) > 0.8 ? 0.5 : 0.05) }); }); // prettier-ignore
    yield;
    for (const q of [-0.6, 0.1, 0.65]) (deadCable(B, [x + l * q, 8, Math.sign(z) * 12], [x + l * q + 8, y + R * 0.7, z], 1.1, 3, 4), deadCable(B, [x + l * q - 9, -8, Math.sign(z) * 12], [x + l * q, y - R * 0.5, z], 1.1, 2, 4));
    B.box(x - 5, Math.min(y, 0) - 4, z > 0 ? 10 : z + R * 0.6, x + 5, Math.max(y, 0) + 4, z > 0 ? z - R * 0.6 : -10, steel, { wear: 1 }); // the way across
    yield;
  }
  // the ribs of the slip under the spine, open below: what the Whole is built in
  for (let i = 0; i < 9; i++) { const x = -128 + i * 32; for (const q of [-1, 1]) (B.box(x - 2.4, -128, q * 58 - 3, x + 2.4, -14, q * 58 + 3, rust.map(v => v * (0.8 + 0.3 * hash(i))), { wear: 1 }), B.box(x - 2.4, -18, Math.min(q * 12, q * 61), x + 2.4, -12, Math.max(q * 12, q * 61), rust, { wear: 1 }), B.box(x - 2, -128, Math.min(q * 34, q * 58), x + 2, -123, Math.max(q * 34, q * 58), steel, { wear: 1 })); } // prettier-ignore
  for (const q of [-1, 1]) for (const y of [-100, -66, -34]) B.box(-130, y - 1.4, q * 61 - 1.4, 130, y + 1.4, q * 61 + 1.4, steel, { wear: 1 });
  yield;
  // the thin mast on top, as high as all of it is wide, stayed by wires
  for (let i = 0; i < 9; i++) B.box(-40 - (1.9 - i * 0.17), 14 + i * 27, -(1.9 - i * 0.17), -40 + (1.9 - i * 0.17), 41 + i * 27, 1.9 - i * 0.17, [0.5, 0.47, 0.46], { wear: 0.7 });
  for (const y of [90, 160, 214]) B.box(-46, y, -0.5, -34, y + 1.2, 0.5, [0.5, 0.47, 0.46]);
  for (const [x, z] of [[-150, 40], [-150, -40], [70, 40], [70, -40]]) deadCable(B, [-40, 236, 0], [x, 12, z], 0.35, 0, 1);
  // the lamp's arm, and small things: sheds, stacks of plate, a net of beams at the bow
  B.box(96, 13, -2, 100, 62, 2, steel, { wear: 1 });
  B.box(78, 58, -2, 100, 62, 2, steel, { wear: 1 });
  for (let i = 0; i < 40; i++) { const h = k => hash(i * 4.1 + k), x = -330 + 660 * h(1), s = 4 + 10 * h(2); B.box(x, 13, -9 + 14 * h(3), x + s * 1.6, 13 + s * (0.5 + h(4)), -9 + 14 * h(3) + s * 0.8, h(5) > 0.6 ? rust : steel.map(v => v * (0.6 + 0.6 * h(6))), { wear: 1 }); } // prettier-ignore
  Object.assign(B, { pixel: 0.45, cell: 0 });
  yield;
  // the crane: a beam that runs under the spine, its cable, its hook (drawn round its own middle: it can be moved)
  M.crane.box(-9, -21, -46, 9, -16, 46, [0.6, 0.4, 0.14], { kind: "hazard", wear: 1 });
  M.crane.box(-6, -27, -8, 6, -21, 8, steel, { wear: 1 });
  M.crane.box(-0.5, -70, -0.5, 0.5, -27, 0.5, [0.2, 0.2, 0.22]);
  M.crane.box(-3, -75, -1.4, 3, -70, 1.4, rust, { wear: 1 });
  M.crane.pixel = 0.3;
  // the Whole, in five stages; each adds to the one before. Every piece of her was once somebody else's
  const C = [[0.44, 0.4, 0.38], [0.46, 0.3, 0.2], [0.3, 0.37, 0.42], [0.5, 0.46, 0.4], [0.36, 0.38, 0.33], [0.42, 0.24, 0.2]], y0 = -72, half = x => (x > 60 ? 1 - ((x - 60) / 62) ** 2 * 0.8 : x < -95 ? 0.8 : 1); // prettier-ignore
  let all = [];
  for (let n = 0; n < 5; n++) {
    const W = new Boxes(), r = tailRnd(900 + n), fresh = []; // prettier-ignore
    W.list = all.slice();
    const add = (...a) => fresh.push(W.box(...a));
    if (n === 0) { add(-118, y0 - 25, -4, 112, y0 - 18, 4, steel, { wear: 0.8 }); for (let x = -115; x < 118; x += 11.5) tailHoop({ box: (...a) => { const b = W.box(...a); fresh.push(b); return b; } }, x, x + 2, 30 * half(x), 3, 12, [0.34, 0.28, 0.24], { y: y0 }); } // prettier-ignore
    const part = [[-115, -40], [-40, 20], [20, 84], [84, 120]][n - 1];
    if (part) for (let x = part[0]; x < part[1]; x += 11.5) for (let k = 0; k < 12; k++) { if (r() < 0.06) continue; const R = 30 * half(x + 5), w = R * 0.268 * 1.02, c = r.pick(C).map(v => v * (0.8 + 0.4 * r())), a = (k / 12) * 6.283; add(x + 0.5, y0 + R, -w, x + 11.2, y0 + R + 1 + 1.2 * r(), w, c, { wear: 0.6, turn: [a, 0, 0], pivot: [x, y0, 0] }); if (r() < 0.16) add(x + 2, y0 + R + 1, -w * 0.5, x + 9, y0 + R + 2.6, w * 0.5, [0.06, 0.07, 0.1], { rim: 1, turn: [a, 0, 0], pivot: [x, y0, 0] }); } // prettier-ignore
    if (n === 2) (add(-60, y0 + 28, -9, -20, y0 + 40, 9, C[3], { wear: 0.6 }), add(-52, y0 + 40, -6, -30, y0 + 47, 6, C[1], { wear: 0.6 }));
    if (n === 3) for (const [y, z] of [[-10, -11], [-10, 11], [11, 0]]) tailHoop({ box: (...a) => { const b = W.box(...a); fresh.push(b); return b; } }, -134, -114, 11, 1.6, 8, [0.4, 0.28, 0.2], { y: y0 + y, z }); // prettier-ignore
    if (n === 4) (add(20, y0 + 26, -14, 58, y0 + 34, 14, C[2], { wear: 0.5 }), add(116, y0 - 6, -6, 132, y0 + 6, 6, C[0], { wear: 0.5 }));
    all = all.concat(fresh);
    W.list = all.slice();
    M.whole.push(Object.assign(W, { pixel: 0.35, cell: 0 }));
    yield;
  }
  return (GATHERF = M);
}
// the yard at `at` in space S (nearer than 700 m of deadFleet's hulls: give the fleet `clear`). Gives { whole(n), lamp(k), hide(on), crane(x), at }
function gatherSight(S, at) {
  const M = GATHERF || runAll(gatherSightSteps()), T = (m, q = {}) => { const t = spaceThing(m, at, [0, 0, 0], q); S.things.push(t); return t; }; // prettier-ignore
  const yard = T(M.yard), crane = T(M.crane, { still: false }), whole = M.whole.map(m => T(m, { noShade: true, hidden: true })), G = { at, on: 1, n: 1, shown: true, yard, crane: null }; // prettier-ignore
  const l = { at: [at[0] + 79, at[1] + 55, at[2]], c: [2.6, 1.6, 0.45], reach: 330, size: 26 }; // (the only lamp for four thousand kilometres)
  const low = { at: [at[0] + 40, at[1] - 30, at[2] + 26], c: [1.1, 0.72, 0.28], reach: 150, size: 0.01 };
  S.lights.push(l, low);
  G.light = l;
  G.lamp = k => ((G.on = k), (l.on = k * (G.shown ? 1 : 0)), (low.on = l.on));
  G.whole = n => ((G.n = n), whole.forEach((t, i) => (t.hidden = !G.shown || i !== clamp(Math.round(n), 0, 4))));
  G.crane = x => spacePose(crane.mat, at[0] + x, at[1], at[2], 0, 0, 0);
  G.hide = on => ((G.shown = !on), (yard.hidden = crane.hidden = !!on), G.whole(G.n), G.lamp(G.on));
  // the lamp from far off: a soft yellow round it (call it in space.draw)
  G.draw = () => { if (l.on > 0) { const d = len3(l.at[0] - SPACE.eye[0], l.at[1] - SPACE.eye[1], l.at[2] - SPACE.eye[2]), w = clamp(d * 0.075, 40, 700); spaceSprite(0, ...l.at, ...l.at, w, 0.5, 0.27, 0.05, l.on); spaceSprite(0, ...l.at, ...l.at, Math.max(w * 0.14, 12), 3.6, 2.1, 0.5, l.on); } }; // prettier-ignore
  G.crane(-30);
  G.whole(1);
  G.lamp(1);
  return G;
}

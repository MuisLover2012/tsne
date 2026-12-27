// ===== the ships of the opening film (36d): the hundreds round the Concord, the old hulls close by, the one that goes dark, the runners' deck on the
// Holdfast's flank and what else she carries. All made by openingSteps(), a little at a time. Metres; every ship bows +x =====
// ---------- the ships ----------
// one lamp to be seen from far off (a sprite): where, its colour, how big, how strong
const openingLamp = (p, c, size, k, o = {}) => OPENING.lamps.push({ p, c, size, k, ...o });
// a plain old hull of length 2l and thickness w at p: a spine, lengths of other ships' plate, a bow, a stern, things on her back, rows of lit windows
function openingShip(B, r, p, l, w, lit, o = {}) {
  const box = (x0, y0, z0, x1, y1, z1, c, q = {}) => B.box(p[0] + x0, p[1] + y0, p[2] + z0, p[0] + x1, p[1] + y1, p[2] + z1, c, { wear: 0.8, rim: 0.6, ...q }); // prettier-ignore
  const C = [[0.36, 0.35, 0.39], [0.44, 0.27, 0.19], [0.27, 0.32, 0.38], [0.4, 0.37, 0.33], [0.3, 0.28, 0.3], [0.46, 0.33, 0.22]]; // prettier-ignore
  const main = r.pick(C), m = r.int(3, 6), ring = r() < 0.12; // prettier-ignore
  box(-l, -w * 0.25, -w * 0.25, l, w * 0.25, w * 0.25, [0.14, 0.13, 0.16]);
  for (let j = 0; j < m; j++) {
    const x = -l * 0.86 + (j / m) * l * 1.62, e = ((l * 1.62) / m) * (0.86 + 0.1 * r()), h = w * (0.55 + 0.5 * r()), z = w * (0.5 + 0.45 * r()), c = (r() < 0.3 ? r.pick(C) : main).map(v => v * (0.75 + 0.4 * r())); // prettier-ignore
    if (r() < 0.1) continue;
    box(x, -h, -z, x + e, h, z, c);
    box(x + e * 0.08, h, -z * 0.5, x + e * (0.3 + 0.5 * r()), h + w * 0.14, z * 0.5, c.map(v => v * 1.15));
    for (const q of [-1, 1])
      for (let row = 0; row < (o.rows || 2); row++) {
        if (r() > 0.75) continue;
        const y = h * (row ? -0.35 : 0.3) * (o.rows > 2 && row > 1 ? -2.1 : 1), step = Math.max(9, e / 9); // prettier-ignore
        for (let u = x + 3; u < x + e - 5; u += step)
          if (r() < lit) box(u, y, q * z, u + step * 0.55, y + Math.max(2.2, w * 0.06), q * (z + 0.7), r() < 0.85 ? OPEN_WARM : OPEN_PALE, { glow: (o.glow || 0.16) * (0.4 + r()), rim: 0 });
      }
  }
  box(l * 0.76, -w * 0.45, -w * 0.45, l, w * 0.4, w * 0.45, main.map(v => v * 0.9));
  box(-l, -w * 0.7, -w * 0.7, -l * 0.86, w * 0.7, w * 0.7, [0.24, 0.21, 0.22]);
  for (const q of [-1, 1]) box(-l * 1.06, q * w * 0.35 - w * 0.2, -w * 0.3, -l, q * w * 0.35 + w * 0.2, w * 0.3, [0.16, 0.15, 0.18]);
  const tx = -l * 0.5 + r() * l * 0.9;
  box(tx, w * 0.5, -w * 0.3, tx + l * 0.14, w * (1.3 + 0.8 * r()), w * 0.3, main);
  box(tx + l * 0.05, w * 1.3, -w * 0.03, tx + l * 0.05 + w * 0.07, w * (2 + 1.6 * r()), w * 0.03, [0.3, 0.28, 0.3]);
  if (r() < 0.5) box(-l * 0.4, -w * 1.5, -w * 0.08, -l * 0.4 + w * 0.2, 0, w * 0.08, [0.3, 0.25, 0.24]);
  if (r() < 0.35) box(-l * 0.55, -w * 0.3, -w * 2, -l * 0.55 + w * 0.5, w * 0.1, w * 2, [0.32, 0.27, 0.25]);
  if (ring) for (let k = 0, n = 14, R = w * 3.2, x = l * (r() - 0.5); k < n; k++) if (r() > 0.1) B.box(p[0] + x - w * 0.22, p[1] + R - w * 0.25, p[2] - (R * 3.3) / n, p[0] + x + w * 0.22, p[1] + R + w * 0.25, p[2] + (R * 3.3) / n, main, { wear: 0.8, rim: 0.5, turn: [(k / n) * 6.283, 0, 0], pivot: [p[0] + x, p[1], p[2]] }); // prettier-ignore
}
// is this spot clear of the camera's way, of the Holdfast, and of everything already placed?
function openingClear(way, taken, p, l) {
  const d = (a, b) => len3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  if (way.some(e => d(e, p) < l + 550)) return false;
  if (Math.hypot(Math.max(0, Math.abs(p[0] - OPEN_HDECK[0]) - 1300), p[1] - OPEN_HDECK[1], p[2] - OPEN_HDECK[2]) < l + 900) return false;
  // (nothing stands between you and the great station while she is looked at)
  if (way.some((e, i) => {
    if (i < 20 || i > 48) return false;
    const h = OPEN_HER.map((v, j) => v - e[j]), q = p.map((v, j) => v - e[j]), dh = len3(...h), dq = len3(...q); // prettier-ignore
    return dq < dh && Math.acos(clamp((h[0] * q[0] + h[1] * q[1] + h[2] * q[2]) / dh / dq, -1, 1)) < Math.asin(Math.min(1, 3600 / dh)) + l / dq;
  })) return false;
  return !taken.some(q => Math.abs(q[0] - p[0]) < q[3] + l + 80 && Math.abs(q[1] - p[1]) < 260 && Math.abs(q[2] - p[2]) < 320);
}
// all the hundreds round the Concord: about forty seated ships near her, well lit, and the poor ones far out, in one mesh
function* openingFleet(M) {
  const B = new Boxes(), r = tailRnd(4117), taken = [[...OPEN_DARK, 1300]], way = []; // prettier-ignore
  for (let t = 6; t <= 33; t += 0.25) (openingEye(t), way.push([...OPEN_EYE]));
  M.seated = [];
  const put = (n, lo, hi, make) => {
    for (let i = 0, tries = 0; i < n && tries < n * 30; tries++) {
      const u = r() * 2 - 1, a = r() * 6.283, d = lerp(lo, hi, r() ** 1.15), h = Math.sqrt(1 - u * u * 0.3), p = [Math.cos(a) * d * h * 1.15, u * d * 0.46, Math.sin(a) * d * h]; // prettier-ignore
      const s = make(p);
      if (!openingClear(way, taken, p, s.l)) continue;
      taken.push([...p, s.l]);
      s.go();
      i++;
    }
  };
  put(42, 4300, 9000, p => {
    const l = 170 + 260 * r() ** 2, w = l * (0.13 + 0.05 * r()); // prettier-ignore
    return { l, go: () => {
      openingShip(B, r, p, l, w, 0.8, { rows: 3, glow: 0.3 });
      M.seated.push({ p, l, w });
      for (let k = 0; k < 5; k++) openingLamp([p[0] + l * (k / 2.5 - 0.9), p[1] + w * (r() - 0.3) * 1.6, p[2] + (k % 2 ? 1 : -1) * w * 1.15], r() < 0.8 ? OPEN_WARM : OPEN_PALE, 6, 0.35 + 0.6 * r() ** 2);
    } }; // prettier-ignore
  });
  yield;
  for (let part = 0; part < 6; part++) {
    put(105, 8000, part < 4 ? 24000 : 34000, p => {
      const l = 60 + 200 * r() ** 2.2, w = l * (0.11 + 0.07 * r()), dark = r() < 0.2; // prettier-ignore
      return { l, go: () => {
        openingShip(B, r, p, l, w, dark ? 0 : 0.04 + 0.25 * r() ** 2);
        const n = dark ? 0 : r() < 0.55 ? 1 : r() < 0.7 ? 2 : 3;
        for (let k = 0; k < n; k++) openingLamp([p[0] + l * (r() * 1.8 - 0.9), p[1] + w * (r() * 1.6 - 0.5), p[2] + w * (r() < 0.5 ? -1.2 : 1.2)], r() < 0.85 ? OPEN_WARM : OPEN_PALE, 4, 0.07 + 0.6 * r() ** 3);
      } }; // prettier-ignore
    });
    yield;
  }
  Object.assign(B, { pixel: 2.5, cell: 4500 });
  M.fleet = B;
  // faint clusters far out past the rest
  for (let c = 0; c < 9; c++) {
    const a = c * 2.4 + r(), d = 33000 + 22000 * r(), at = [Math.cos(a) * d, (r() - 0.5) * 17000, Math.sin(a) * d]; // prettier-ignore
    for (let k = 0; k < 20; k++) openingLamp(at.map((v, i) => v + (r() + r() - 1) * [3600, 1300, 3600][i]), r() < 0.8 ? OPEN_WARM : OPEN_PALE, 5, 0.06 + 0.22 * r() ** 2);
  }
  // and nearer to you than any of them, specks of lamps you pass in the first seconds: dim, bigger, sliding by faster than the far ones
  const eye = [0, 0, 0], to = [0, 0, 0]; // prettier-ignore
  for (let i = 0; i < 200; i++) {
    openingEye(r() * 7, eye, to);
    const f = vec.unit(to.map((v, k) => v - eye[k])), s = vec.unit([-f[2], 0, f[0]]), d = 2500 + 17000 * r(), x = (r() * 2 - 1) * d * 0.75, y = (r() * 2 - 1) * d * 0.42; // prettier-ignore
    openingLamp(eye.map((v, k) => v + f[k] * d + s[k] * x + (k === 1 ? y : 0)), r() < 0.75 ? OPEN_WARM : OPEN_PALE, 16 + 40 * r() ** 2, 0.07 + 0.3 * r() ** 3, { near: 2.6 + 2.4 * r() });
  }
}
// an old ship seen close: a patched hull of one of the dead with her own towers, truss, tanks and plates stuck on from others
function openingNear(seed, l, R, lit) {
  const B = new Boxes(), r = tailRnd(seed); // prettier-ignore
  oldHull(B, { x0: -l, x1: l * 0.82, R, seed, step: 24, lit, tint: DEAD_TINT[seed % 5], at: x => (x > l * 0.55 ? 1 - (x - l * 0.55) / (l * 0.6) : x < -l * 0.86 ? 0.72 : 1), broken: x => (hash(seed + Math.floor(x / 90)) > 0.82 ? 0.5 : 0.05) }); // prettier-ignore
  oldTower(B, -l * 0.45, R - 3, 0, R / 42, seed + 3, lit);
  oldTower(B, l * 0.25, R - 3, 6, R / 80, seed + 5, lit);
  oldTruss(B, -l * 0.3, l * 0.5, -R * 1.25, 0, R * 0.14);
  for (let x = -l * 0.25; x < l * 0.45; x += R) B.box(x - 2, -R * 1.25, -3, x + 2, -R * 0.8, 3, [0.25, 0.22, 0.22]);
  for (let i = 0; i < 34; i++) {
    const a = r.int(0, 7) * 0.785, x = -l * 0.9 + r() * l * 1.5, s = R * (0.1 + 0.2 * r()), c = r.pick([[0.46, 0.2, 0.11], [0.22, 0.29, 0.37], [0.42, 0.34, 0.2], [0.5, 0.48, 0.46]]); // prettier-ignore
    B.box(x, R + 1.6, -s * 0.6, x + s * (1 + r()), R + 2.8 + r() * 3, s * 0.6, c, { wear: 1, rim: 0.9, turn: [a, 0, 0], pivot: [x, 0, 0] });
  }
  for (const q of [-1, 1]) for (let i = 0; i < 3; i++) tailHoop(B, -l - 26 - i * 14, -l - 12 - i * 14, R * (0.2 + i * 0.045), 3, 9, [0.3, 0.23, 0.2], { z: q * R * 0.42 });
  oldScrap(B, 46, [-l, -R * 2, -R * 1.9], [l, -R * 1.1, R * 1.9], seed + 9, 2);
  Object.assign(B, { pixel: 0.9, cell: 180 });
  return B;
}
// the ships close by the way in, and the one that goes dark as you pass: her windows in ten lengths, so they can go out from stern to bow
function* openingPassers(M) {
  const eye = [0, 0, 0], to = [0, 0, 0]; // prettier-ignore
  // a spot `ahead` metres before the camera at second t, `side` to its right and `up`
  const at = (t, ahead, side, up) => {
    openingEye(t, eye, to);
    const f = vec.unit(to.map((v, i) => v - eye[i])), s = vec.unit([-f[2], 0, f[0]]); // prettier-ignore
    return eye.map((v, i) => v + f[i] * ahead + s[i] * side + (i === 1 ? up : 0));
  };
  M.near = [openingNear(31, 330, 56, 0.45), openingNear(58, 250, 44, 0.25), openingNear(74, 420, 72, 0.6), openingNear(90, 220, 40, 0)];
  yield;
  // [which, second, ahead, side, up]
  M.passers = [[3, 20.8, 1900, -900, 560], [3, 18.0, 800, -330, -170], [2, 19.4, 1700, 800, 230], [1, 21.6, 900, 420, -200], [0, 23.4, 1500, -620, 280], [3, 25.2, 800, 360, -170]].map(([m, ...w]) => ({ m, p: at(...w) })); // prettier-ignore
  M.dark = OPEN_DARK;
  const hull = openingNear(47, 340, 52, 0);
  // (a long house of patched plate on her, flat, so that her windows can stand in rows)
  const r0 = tailRnd(48);
  for (let x = -310; x < 270; x += 29) hull.box(x, -36, -57, x + 28.4, 36, 57, [[0.3, 0.31, 0.37], [0.34, 0.25, 0.22], [0.24, 0.28, 0.35]][r0() < 0.62 ? 0 : r0.int(1, 2)].map(v => v * (0.8 + 0.35 * r0())), { wear: 0.8, rim: 0.7 });
  for (const y of [-39, -13, 11, 37]) hull.box(-312, y, -59, 270, y + 2, 59, [0.18, 0.18, 0.22]);
  M.darkHull = hull;
  M.darkRows = [];
  const r = tailRnd(912);
  for (let k = 0; k < 10; k++) {
    const B = new Boxes(), x0 = -340 + k * 60; // prettier-ignore
    for (const y of [-27, -2, 22])
      for (let x = x0; x < x0 + 56; x += 9.6)
        for (const z of [-1, 1]) if (x < 265 && r() < 0.86) B.box(x, y, z * 57, x + 5, y + 6, z * 58.2, r() < 0.85 ? OPEN_WARM : OPEN_PALE, { glow: 0.35 + 0.3 * r(), rim: 0 });
    Object.assign(B, { pixel: 0.9, cell: 0 });
    M.darkRows.push(B);
  }
  yield;
}
// the runners' deck: a yard of the Holdfast's flank, 260 m of rows of small windows, half of them dark, ledges, pipes and ladders, clamps with little
// courier ships on them, one worker with a lamp; and the window you go in by. Drawn round OPEN_HDECK + (0, -6, 154): x along her, y up, z out
function* openingDeck(M) {
  const B = new Boxes(), r = tailRnd(31), rust = [0.42, 0.22, 0.13], steel = [0.35, 0.33, 0.36], dark = [0.09, 0.09, 0.12]; // prettier-ignore
  const C = [[0.25, 0.24, 0.28], [0.27, 0.2, 0.18], [0.19, 0.22, 0.27], [0.24, 0.22, 0.22], [0.3, 0.16, 0.11]];
  const box = (x0, y0, z0, x1, y1, z1, c, q = {}) => B.box(x0, y0, z0, x1, y1, z1, c, { wear: 0.9, rim: 0.6, ...q });
  const lamps = (M.deckLamps = []);
  for (let x = -130; x < 130; x += 9) for (let y = -34; y < 34; y += 8.5) if (Math.abs(x) < 112 || r() < 0.5) box(x, y, -3, x + 8.85, y + 8.35, -0.2 + r() * 0.5, (r() < 0.82 ? C[0] : r.pick(C)).map(v => v * (0.8 + 0.3 * r())), { wear: 0.4 }); // prettier-ignore
  yield;
  // the rows: a sill, a frame, a pane that is lit, or dark, or half shut
  for (const y of [-27, -18.6, -10.2, -1.8 - 0.6, 6, 14.4, 22.8]) {
    const off = hash(y) * 3;
    box(-118, y - 1.5, 0, 118, y - 1.2, 1.7, steel.map(v => v * 0.85));
    for (let x = -114 + off; x < 112; x += 4.6) {
      if (y === -2.4 && x > 7.5 && x < 23.5) continue; // (your window stands there, and the worker)
      if (r() < 0.14) {
        box(x, y - 0.4, 0, x + 1.9, y + 1.9, 0.5 + r(), r.pick(C).map(v => v * 0.8));
        continue;
      }
      const on = r() < 0.48, c = r() < 0.82 ? OPEN_WARM : r() < 0.6 ? [1, 0.45, 0.2] : OPEN_PALE; // prettier-ignore
      box(x - 0.25, y - 0.25, 0, x + 1.85, y + 1.4, 0.75, dark);
      box(x, y, 0.75, x + 1.6, y + 1.15, 0.82, on ? c : [0.07, 0.09, 0.14], on ? { glow: 0.14 + 0.3 * r() ** 2, rim: 0 } : { rim: 0.2 });
      box(x + 0.76, y, 0.82, x + 0.84, y + 1.15, 0.9, dark, { rim: 0 });
      if (on && r() < 0.35) box(x, y + 0.55 + 0.4 * r(), 0.82, x + 1.6, y + 1.15, 0.88, [0.2, 0.12, 0.09], { kind: "cloth" });
      box(x - 0.3, y + 1.4, 0, x + 1.9, y + 1.55, 1.15, steel);
      if (on && lamps.length < 46 && r() < 0.16) lamps.push([x + 0.8, y + 0.6, 1.6, c]);
    }
    yield;
  }
  // pipes along her, down her, ladders, vents, hatches
  for (const [y, t, c] of [[-31, 0.9, rust], [-14.2, 0.35, steel], [10.4, 0.5, rust], [19, 0.3, steel], [29, 1.2, [0.22, 0.3, 0.34]]]) (box(-125, y, 1.2, 125, y + t, 1.2 + t, c, { rim: 1 }), [...Array(18)].forEach((_, i) => box(-122 + i * 14, y - 0.3, 0, -121.4 + i * 14, y + t + 0.3, 1.5 + t, dark))); // prettier-ignore
  for (const x of [-96, -61, -23, 31, 67, 102]) {
    box(x, -34, 1.4, x + 0.5, 33, 1.9, r() < 0.5 ? rust : steel, { rim: 1 });
    for (const u of [2.2, 3.4]) box(x + u, -34, 1, x + u + 0.12, 33, 1.2, steel);
    for (let y = -34; y < 33; y += 0.8) box(x + 2.2, y, 1.02, x + 3.5, y + 0.1, 1.16, steel);
  }
  for (let i = 0; i < 55; i++) {
    const x = -112 + 224 * r(), y = -33 + 62 * r(), w = 1.5 + 5 * r() ** 2; // prettier-ignore
    if (x > 1 && x < 24 && Math.abs(y + 3) < 8) continue;
    box(x, y, 0, x + w, y + 1 + 2 * r(), 0.9 + r() * 0.9, r.pick(C), { wear: 1 });
    for (let k = 0; k < 3; k++) box(x + 0.3, y + 0.25 + k * 0.45, 1.8, x + w - 0.3, y + 0.35 + k * 0.45, 1.9, dark);
  }
  yield;
  // a big dark beam over and under the yard, and the clamps: arms out of her, jaws round the little ships that hang there
  box(-134, 33, -2, 134, 37, 4, [0.3, 0.27, 0.28], { wear: 1 });
  box(-134, -39, -2, 134, -35, 5, [0.28, 0.25, 0.26], { wear: 1 });
  M.berths = [[-72, -45, 24], [-17, -44, 29], [46, -45, 32], [-86, 49, 20], [46, 48, 23]];
  for (const [x, y, z] of M.berths) {
    const top = y < 0 ? -37 : 35, jaw = y < 0 ? y + 8.6 : y - 6.4; // prettier-ignore
    for (const u of [-9, 6.4]) {
      box(x + u, top - 1, 0, x + u + 0.9, top + 1, z + 1.5, rust, { rim: 1 });
      box(x + u, Math.min(jaw, top), z - 0.6, x + u + 0.9, Math.max(jaw, top), z + 0.8, steel, { rim: 1 });
      box(x + u - 0.3, jaw - 0.8, z - 6.6, x + u + 1.2, jaw + 0.8, z + 6.6, [0.6, 0.4, 0.14], { kind: "hazard" });
    }
    box(x - 9, top - 0.4, z - 0.4, x + 7.3, top + 0.4, z + 0.4, steel);
    lamps.push([x + 4.6, top, z + 1.4, [1, 0.3, 0.12]]);
    lamps.push([x + 11, y + 7, z + 9, [1, 0.72, 0.42]]); // (a yard lamp over each, so you see her)
    box(x + 4.2, y + 1.6, z + 6.6, x + 7.4, y + 2.7, z + 6.9, OPEN_WARM, { glow: 0.2, rim: 0 }); // somebody's light in her
  }
  // the worker: a small figure in a suit on the ledge under your window, a lamp in their hand
  const [wx, wy] = [20.4, -3.6];
  box(wx - 2.6, wy - 0.3, 0, wx + 3.2, wy, 1.9, steel);
  for (const u of [-0.22, 0.08]) box(wx + u, wy, 1.1, wx + u + 0.16, wy + 0.85, 1.35, [0.5, 0.36, 0.18]);
  box(wx - 0.28, wy + 0.85, 1.02, wx + 0.3, wy + 1.55, 1.44, [0.56, 0.4, 0.19]);
  box(wx - 0.18, wy + 1.56, 1.1, wx + 0.2, wy + 1.92, 1.44, [0.42, 0.4, 0.4]);
  box(wx - 0.12, wy + 1.66, 1.44, wx + 0.14, wy + 1.8, 1.46, [0.5, 0.75, 1], { glow: 0.1 });
  box(wx - 0.75, wy + 1.25, 1.2, wx - 0.28, wy + 1.4, 1.35, [0.56, 0.4, 0.19]);
  box(wx - 0.95, wy + 1.12, 1.15, wx - 0.72, wy + 1.4, 1.4, [1, 0.8, 0.45], { glow: 0.7, rim: 0 });
  M.worker = [wx - 0.85, wy + 1.26, 1.7];
  // your window: a deep frame, a warm room behind the pane, a shelf, a jar, a hanging lamp, a curtain drawn back
  const [x, y] = [14, -2.4];
  for (const [x0, y0, x1, y1] of [[-1.5, -1.1, -1.15, 1.1], [1.15, -1.1, 1.5, 1.1], [-1.5, 0.85, 1.5, 1.1], [-1.5, -1.1, 1.5, -0.85]]) box(x + x0, y + y0, 0, x + x1, y + y1, 2.75, [0.26, 0.19, 0.17], { wear: 1, rim: 0.7 }); // prettier-ignore
  box(x - 1.9, y - 1.4, 0, x + 1.9, y - 1.1, 3.1, rust);
  box(x - 1.15, y - 0.85, 2.2, x + 1.15, y + 0.85, 2.25, [0.95, 0.55, 0.24], { glow: 0.1, rim: 0 });
  box(x - 0.95, y - 0.33, 2.27, x + 0.1, y - 0.28, 2.34, [0.2, 0.12, 0.08]);
  for (const [u, h, w] of [[-0.82, 0.26, 0.14], [-0.58, 0.17, 0.2], [-0.24, 0.33, 0.1], [-0.08, 0.14, 0.12]]) box(x + u, y - 0.28, 2.27, x + u + w, y - 0.28 + h, 2.32, [0.28, 0.14, 0.1]); // prettier-ignore
  box(x + 0.43, y + 0.42, 2.27, x + 0.45, y + 0.85, 2.29, dark);
  box(x + 0.3, y + 0.3, 2.27, x + 0.58, y + 0.44, 2.4, [0.3, 0.16, 0.1]);
  box(x + 0.36, y + 0.22, 2.3, x + 0.52, y + 0.3, 2.38, [1, 0.86, 0.55], { glow: 0.45, rim: 0 });
  box(x + 0.82, y - 0.85, 2.27, x + 1.15, y + 0.85, 2.36, [0.3, 0.13, 0.11], { kind: "cloth" });
  box(x - 1.15, y - 0.85, 2.27, x + 1.15, y - 0.66, 2.45, [0.24, 0.16, 0.12]);
  box(x - 0.66, y - 0.85, 2.5, x - 0.62, y + 0.85, 2.56, dark, { rim: 0 });
  Object.assign(B, { pixel: 0.16, cell: 40 });
  M.deck = B;
  yield;
}
// what breaks the Holdfast's long back and belly: a spine with bridges, tanks under her, the stern where her drives were, patches from dead ships
function openingKeel() {
  const B = new Boxes(), r = tailRnd(2500); // prettier-ignore
  const C = [[0.34, 0.33, 0.37], [0.4, 0.23, 0.15], [0.24, 0.29, 0.36], [0.36, 0.33, 0.3]];
  oldTruss(B, -1150, 900, 182, 0, 18);
  for (let x = -1150; x <= 900; x += 205) B.box(x - 6, 148, -20, x + 6, 184, 20, C[0], { wear: 1 });
  oldTruss(B, -700, 560, -196, 0, 26);
  for (let x = -700; x <= 560; x += 126) B.box(x - 5, -200, -8, x + 5, -148, 8, C[1], { wear: 1 });
  for (let x = -620; x < 480; x += 190) if (r() < 0.8) B.box(x, -186, -44, x + 130 + r() * 30, -154, 44, r.pick(C), { wear: 1, rim: 0.8 });
  for (const [y, z] of [[62, 0], [-48, 74], [-48, -74]]) for (let i = 0; i < 5; i++) tailHoop(B, -1372 - i * 34, -1340 - i * 34, 34 + i * 6, 6, 10, [0.27, 0.22, 0.2], { y, z });
  B.box(-1340, -100, -100, -1290, 100, 100, [0.2, 0.19, 0.22], { wear: 1 });
  B.box(-420, 150, -90, -250, 196, 10, C[3], { wear: 1, rim: 0.8 });
  B.box(560, 148, -30, 620, 232, 30, C[2], { wear: 1, rim: 0.8 });
  for (const [x, s] of [[-980, 1], [-240, 0.7], [120, 1.2], [1020, 0.6]]) (B.box(x, 150, -4, x + 7, 150 + 190 * s, 4, [0.28, 0.26, 0.3], { rim: 1 }), B.box(x - 30 * s, 150 + 130 * s, -2, x + 37 * s, 153 + 130 * s, 2, [0.28, 0.26, 0.3]));
  for (let i = 0; i < 46; i++) {
    const a = r.int(0, 7) * 0.785, x = -1200 + 2100 * r(), s = 16 + 40 * r() ** 2; // prettier-ignore
    B.box(x, 152, -s * 0.6, x + s * (1 + 1.5 * r()), 153 + r() * 9, s * 0.6, r.pick(C).map(v => v * (0.7 + 0.5 * r())), { wear: 1, rim: 0.9, turn: [a === 1.57 && Math.abs(x) < 220 ? 0 : a, 0, 0], pivot: [x, 0, 0] });
  }
  Object.assign(B, { pixel: 1.6, cell: 400 });
  return B;
}
// everything the film shows outside, made a little at a time (also behind the menu)
function* openingSteps() {
  const M = {};
  OPENING.lamps.length = 0;
  spaceLane(); // (the Holdfast and the Concord, and our own courier ship: the meshes of 31b and ship.js, made once and kept by them)
  chaseMeshes();
  yield;
  yield* openingFleet(M);
  yield* openingPassers(M);
  yield* openingDeck(M);
  M.keel = openingKeel();
  OPENING.M = M;
}

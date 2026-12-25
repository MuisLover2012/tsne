// ===== the docks: a cold bay in the Holdfast's flank where ships hang on clamps over a trough. Metres, in your ship's own measure: =====
// she lies at berth 4 with her cabin at zero, bow to the east (content/ship.js), so nothing has to be moved when you go from here to space.
//   x -46..44, z -34..22, roof at 18. THE QUAY  y 0, z 8..22, the whole length; the TROUGH y -9 beside it, z -34..8
//   the lock      x -52..-46, z 12..15: where you come in from the Well; the guard gate across the quay at x -31
//   your berth    the gangplank x -4.2..-2.4, z 2.6..8, to her side hatch; column 4 beside it
//   the big door  in the east wall, z -8..8, y -7..9: her bow points at it
// `dockBay` builds all that stands still into any list of boxes: the bay you walk in, and the same bay as a thing in space (js/34-depart.js).
const DOCK = { x0: -46, x1: 44, z0: -34, z1: 22, edge: 8, roof: 18, deep: -9, door: { z: 8, y0: -7, y1: 9 }, plank: [-4.2, -2.4], gate: -31 };
const DOCKC = { wall: [0.27, 0.27, 0.32], rust: [0.42, 0.25, 0.17], plate: [0.33, 0.31, 0.32], dark: [0.1, 0.1, 0.14], rib: [0.24, 0.24, 0.3], paint: [0.7, 0.46, 0.16], teal: [0.2, 0.31, 0.33], bone: [0.46, 0.41, 0.34] }; // prettier-ignore
// one great wall of big plates between two ribs. at(u0, v0, d0, u1, v1, d1, c, o): u along, v up, d out of the wall
function dockWall(at, u0, u1, v0, v1, seed, hole) {
  const C = DOCKC,
    n = Math.round((u1 - u0) / 3.2),
    m = Math.max(1, Math.round((v1 - v0) / 2.6)),
    w = (u1 - u0) / n,
    h = (v1 - v0) / m,
    out = (a, b, c, d) => hole && a < hole[2] && c > hole[0] && b < hole[3] && d > hole[1];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < m; j++) {
      const a = u0 + i * w, b = v0 + j * h, r = hash(seed + i * 3.7 + j * 11.3), t = hash(seed * 2 + i * 7.1 + j * 1.9); // prettier-ignore
      if (out(a, b, a + w, b + h)) continue;
      const c = r > 0.88 ? C.rust : r < 0.1 ? C.teal : C.wall.map(v => v * (0.75 + 0.45 * t));
      at(a + 0.05, b + 0.05, 0, a + w - 0.05, b + h - 0.05, 0.1 + 0.06 * Math.floor(r * 4), c, { wear: 1 });
      if (t > 0.8) at(a + 0.5, b + 0.5, 0.06, a + w - 0.5, b + 0.5 + h * 0.4, 0.36, C.rib, { wear: 1, solid: false });
      else if (t < 0.12) for (let q = 0; q < 4; q++) at(a + 0.63, b + 0.4 + q * 0.42, 0.06, a + w - 0.57, b + 0.58 + q * 0.42, 0.34, C.rib, { wear: 0.8, solid: false });
      if (r > 0.6 && r < 0.72) at(a + 0.4 + w * 0.5 * t, b - h * 0.9 * t, 0.06, a + 0.62 + w * 0.5 * t, b + h * 0.7, 0.28 + 0.02 * t, [0.2, 0.12, 0.085], { rim: 0, solid: false, wear: 1 }); // a run of rust
    }
}
// a ship on clamps, bow to the east: a blunt hull of plates round (x, y, z), l long, w wide, h high, with drives, a bridge and patches
function dockShip(B, x, y, z, l, w, h, seed, tint) {
  const C = DOCKC, R = i => hash(seed * 7.3 + i * 2.9), o = { wear: 1 }, n = Math.round(l / 3.4), s = l / n; // prettier-ignore
  B.box(x - l / 2, y - h * 0.38, z - w * 0.4, x + l / 2, y + h * 0.38, z + w * 0.4, C.dark, { wear: 0.5 });
  for (let i = 0; i < n; i++) {
    const a = x - l / 2 + i * s + 0.05, b = a + s - 0.1, k = i > n - 3 ? 1 - (i - n + 3) * 0.16 : i < 1 ? 0.86 : 1, c = q => (R(i * 5 + q) > 0.84 ? C.rust : tint.map(v => v * (0.75 + 0.45 * R(i * 3 + q)))); // prettier-ignore
    for (const q of [-1, 1]) {
      const zz = (u0, u1) => (q > 0 ? [z + u0, z + u1] : [z - u1, z - u0]),
        [s0, s1] = zz(w * 0.4 * k, w * 0.5 * k);
      B.box(a, y - h * 0.3 * k, s0, b, y + h * 0.05 * k, s1, c(q), o);
      B.box(a, y + h * 0.07 * k, s0, b, y + h * 0.3 * k, s1 - q * 0.1, c(q + 7), o);
      B.box(a, y + h * 0.36 * k, z + q * w * 0.36 * k - 0.12, b, y + h * 0.36 * k + 0.24, z + q * w * 0.36 * k + 0.12, C.rib, { ...o, solid: false });
      B.box(a, y + h * 0.29 * k, Math.min(z + q * w * 0.33 * k, z + q * w * 0.5 * k), b, y + h * 0.4 * k, Math.max(z + q * w * 0.33 * k, z + q * w * 0.5 * k), c(q + 3), { ...o, turn: [q * 0.55, 0, 0] }); // prettier-ignore
      if (R(i + q * 9) > 0.62) B.box(a + 0.5, y - h * 0.18, q > 0 ? s1 : s0 - 0.3, b - 0.6, y - h * 0.05, q > 0 ? s1 + 0.3 : s0, C.rib, o);
    }
    B.box(a, y + h * 0.36 * k, z - w * 0.33 * k, b, y + h * 0.45 * k, z + w * 0.33 * k, c(2), o);
    B.box(a, y - h * 0.46 * k, z - w * 0.34 * k, b, y - h * 0.36 * k, z + w * 0.34 * k, c(4), o);
  }
  const t = x + l * 0.24;
  B.box(t - 2.6, y + h * 0.44, z - w * 0.2, t + 2.4, y + h * 0.7, z + w * 0.2, tint, o);
  B.box(t + 2.4, y + h * 0.54, z - w * 0.17, t + 2.5, y + h * 0.63, z + w * 0.17, [1, 0.62, 0.28], { glow: 0.035, lampless: true, solid: false });
  B.box(t - 1.8, y + h * 0.7, z - 0.08, t - 1.64, y + h * 1.05, z + 0.08, C.rib, o);
  for (const q of [-1, 1]) {
    B.box(x - l / 2 - 2.2, y - h * 0.26, z + q * w * 0.23 - w * 0.17, x - l / 2, y + h * 0.26, z + q * w * 0.23 + w * 0.17, C.rib, o);
    B.box(x - l / 2 - 3, y - h * 0.2, z + q * w * 0.23 - w * 0.12, x - l / 2 - 2.2, y + h * 0.2, z + q * w * 0.23 + w * 0.12, C.rust, o);
    B.box(x - l / 2 - 3.02, y - h * 0.13, z + q * w * 0.23 - w * 0.07, x - l / 2 - 2.9, y + h * 0.13, z + q * w * 0.23 + w * 0.07, [0.04, 0.03, 0.04], { solid: false });
  }
}
// the skin of your own ship round her cabin (0.2 m off its walls everywhere): small, patched in five colours
function dockYours(B) {
  const C = DOCKC, o = { wear: 1 }, skin = [[0.4, 0.38, 0.37], [0.36, 0.3, 0.27], C.teal, [0.43, 0.29, 0.19], [0.34, 0.34, 0.4]], pick = i => skin[Math.floor(hash(i * 3.7 + 2) * 5)]; // prettier-ignore
  // the hold: two rows of plates each side, a hole for the hatch in the south one, a roof with slanted edges, a belly
  for (const q of [-1, 1]) {
    const put = (x0, y0, x1, y1, d, c, k = 0) => B.box(x0, y0, q > 0 ? 2.44 + k : -2.6 - d, x1, y1, q > 0 ? 2.6 + d : -2.44 - k, c, o);
    for (let i = 0; i < 4; i++) {
      const a = -6.4 + i * 1.6, b = a + 1.56; // prettier-ignore
      for (const [y0, y1, j] of [[-0.6, 0.72, 0], [0.76, 2.34, 1]]) { // prettier-ignore
        const c = pick(i * 7 + j * 3 + q), d = 0.02 * ((i + j) % 3); // prettier-ignore
        if (q < 0 || b < -4.02 || a > -2.58) put(a, y0, b, y1, d, c);
        else for (const [x0, x1] of [[a, Math.min(b, -4.02)], [Math.max(a, -2.58), b]]) if (x1 - x0 > 0.1) put(x0, y0, x1, y1, d, c); // prettier-ignore
      }
    }
    if (q > 0) (put(-4.02, 2.3, -2.58, 2.5, 0.05, C.paint), put(-4.02, -0.6, -2.58, -0.14, 0, C.rib));
    B.box(-6.4, 2.36, q * 2.2 - 0.34, -0.1, 2.5, q * 2.2 + 0.34, pick(q + 20), { ...o, turn: [q * 0.62, 0, 0], solid: false });
    // the helm's flanks under and over the windows
    B.box(-0.1, -0.5, q > 0 ? 1.8 : -1.94, 2.02, 0.94, q > 0 ? 1.94 : -1.8, pick(q + 31), o);
    B.box(-0.1, 1.94, q > 0 ? 1.8 : -1.94, 2.02, 2.34, q > 0 ? 1.94 : -1.8, pick(q + 37), o);
    B.box(-0.13, 0.9, q > 0 ? 1.77 : -1.96, 0.74, 1.98, q > 0 ? 1.96 : -1.77, C.rib, o);
    B.box(-0.36, -0.6, q > 0 ? 1.91 : -2.5, -0.108, 2.4, q > 0 ? 2.5 : -1.91, C.rib, o);
    B.box(-0.4, -0.42, q * 2.2 - 0.34, 3.9, 0.2, q * 2.2 + 0.2, [0.3, 0.28, 0.3], { ...o, turn: [0, q * 0.13, 0] }); // the tubes that carry the guns
    // tanks along her side, and the drives
    B.box(-9.6, 0.1, q > 0 ? 1.0 : -2.7, -6.6, 1.9, q > 0 ? 2.7 : -1.0, pick(q + 41), o);
    B.box(-10.7, 0.3, q > 0 ? 1.15 : -2.55, -9.6, 1.7, q > 0 ? 2.55 : -1.15, C.rust, o);
    B.box(-10.74, 0.55, q > 0 ? 1.4 : -2.3, -10.68, 1.45, q > 0 ? 2.3 : -1.4, [1, 0.42, 0.14], { glow: 0.02, lampless: true, solid: false });
    B.box(-9.2, 1.9, q * 1.85 - 0.1, -7.2, 3.5, q * 1.85 + 0.1, pick(q + 47), { ...o, turn: [0, 0, 0.35] });
  }
  // the frames that hold the skin off the cabin
  for (const q of [-1, 1]) for (const x of [-6.32, -4.72, -1.94, -0.6]) B.box(x, -0.5, q > 0 ? 2.12 : -2.47, x + 0.16, 2.31, q > 0 ? 2.47 : -2.12, C.dark, { solid: false });
  for (const x of [-5, -1.6]) B.box(x, 2.6, -1.9, x + 0.2, 2.72, 1.9, C.dark, { solid: false });
  for (let i = 0; i < 4; i++) B.box(-6.4 + i * 1.6, 2.68, -2.05, -4.84 + i * 1.6, 2.8 + 0.03 * (i % 2), 2.05, pick(i + 11), o);
  B.box(-0.06, 2.385, -1.77, 2.36, 2.56, 1.77, pick(50), o);
  B.box(-6.9, -0.52, -1.94, -6.3, 2.6, 1.94, C.rib, o);
  B.box(-6.4, -0.95, -1.9, 1.9, -0.36, 1.9, C.rib, o);
  B.box(1.9, -0.7, -1.3, 4.4, -0.32, 1.3, C.dark, o);
  B.box(-4.9, 2.86, -0.5, -3.4, 3.2, 0.5, C.rib, o); // what sits on her back: a box, a mast, a dish
  B.box(-1.9, 2.8, 0.9, -1.82, 4.6, 0.98, C.rib, { ...o, solid: false });
  B.box(-2.2, 4.1, 0.86, -1.5, 4.16, 1.02, C.rust, { ...o, solid: false });
}
function* dockBay(B, near) {
  const C = DOCKC, { x0, x1, z0, z1, edge, roof, deep, door, plank } = DOCK, o = { wear: 1 }; // prettier-ignore
  // ---- walls: a dark core, the plates, ribs up to the roof ----
  const N = (a, b, d, u, v, e, c, q) => B.box(a, b, z0 + d, u, v, z0 + e, c, q), S = (a, b, d, u, v, e, c, q) => B.box(a, b, z1 - e, u, v, z1 - d, c, q), W = (a, b, d, u, v, e, c, q) => B.box(x0 + d, b, a, x0 + e, v, u, c, q), E = (a, b, d, u, v, e, c, q) => B.box(x1 - e, b, a, x1 - d, v, u, c, q); // prettier-ignore
  B.box(x0 - 1, deep, z0 - 1, x1 + 1, roof + 1, z0, C.dark, { wear: 0.3 });
  B.box(x0 - 1, -0.3, z1, x1 + 1, roof + 1, z1 + 1, C.dark, { wear: 0.3 });
  // (the west wall has the lock's doorway in it, z 12.6..14.4; it stands clear of the lock's own wall)
  B.box(x0 - 0.79, deep, z0, x0, roof + 1, 12.6, C.dark, { wear: 0.3 });
  B.box(x0 - 0.79, -0.3, 14.4, x0, roof + 1, z1, C.dark, { wear: 0.3 });
  B.box(x0 - 0.79, 2.35, 12.6, x0, roof + 1, 14.4, C.dark, { wear: 0.3 });
  dockWall(N, x0, x1, deep, roof, 3);
  yield;
  dockWall(S, x0, x1, 0, roof, 17);
  dockWall(W, z0, edge, deep + 0.02, roof + 0.02, 29);
  dockWall(W, edge, z1, 0.02, roof + 0.02, 31, [12.2, -1, 14.8, 2.6]);
  yield;
  for (const [a, b, v0, v1] of [[z0, -door.z, deep, roof], [door.z, z1, deep, roof], [-door.z, door.z, door.y1, roof], [-door.z, door.z, deep, door.y0]]) (B.box(x1, v0, a, x1 + 1, v1, b, C.dark, { wear: 0.3 }), dockWall(E, a, b, v0 + 0.013, v1 + 0.013, a + 50)); // prettier-ignore
  for (let x = x0 + 6; x < x1; x += 8) (N(x - 0.4, deep, 0, x + 0.4, roof, 0.9, C.rib, o), S(x - 0.4, 0, 0, x + 0.4, roof, 0.6, C.rib, o));
  for (let z = z0 + 6; z < z1; z += 8) (z < 12 || z > 15) && W(z - 0.4, z < edge ? deep : 0, 0, z + 0.4, roof, 0.7, C.rib, o);
  // round the big door: a thick frame, painted in slants
  for (const q of [-1, 1]) B.box(x1 - 1.3, door.y0 - 1, q > 0 ? door.z - 0.04 : -door.z - 1.4, x1 + 1.46, door.y1 + 1.42, q > 0 ? door.z + 1.4 : -door.z + 0.04, C.paint, { wear: 1, kind: "hazard" });
  B.box(x1 - 1.35, door.y1 - 0.04, -door.z, x1 + 1.49, door.y1 + 1.4, door.z, C.paint, { wear: 1, kind: "hazard" });
  B.box(x1 - 1.35, door.y0 - 1.1, -door.z, x1 + 1.43, door.y0 + 0.04, door.z, C.plate, o);
  // ---- the roof: dark plates, deep beams, girders along, ducts ----
  B.box(x0 - 1.1, roof - 0.02, z0 - 1.1, x1 + 1.1, roof + 1.1, z1 + 1.1, C.dark, { wear: 0.3 });
  for (let x = x0 + 2; x < x1; x += 8) (B.box(x - 0.35, roof - 1.5, z0, x + 0.35, roof, z1, C.rib, o), B.box(x - 0.55, roof - 1.62, z0, x + 0.55, roof - 1.5, z1, C.plate, o));
  for (const z of [-26, -9, 6, 15]) B.box(x0, roof - 2.4, z - 0.25, x1, roof - 1.62, z + 0.25, C.rib, o);
  for (const [z, r, c] of [[19.4, 0.7, C.rust], [17.6, 0.45, C.teal], [-30, 0.9, C.plate]]) for (let x = x0; x < x1 - 1; x += 6) (B.box(x, 11 - r, z - r, x + 5.8, 11 + r, z + r, c, o), B.box(x + 5.6, 10.9 - r, z - r - 0.1, x + 6, 11.1 + r, z + r + 0.1, C.rib, o)); // prettier-ignore
  yield;
  // ---- the trough: its floor with pools of dark, the face of the quay with buttresses ----
  B.box(x0, deep - 0.6, z0, x1, deep, edge, [0.13, 0.13, 0.17], { wear: 0.8 });
  for (let i = 0; i < 70; i++) { const x = x0 + 2 + hash(i) * 84, z = z0 + 2 + hash(i * 3) * 36, s = 0.8 + hash(i * 5) * 2.4; B.box(x, deep, z, Math.min(x + s * 1.6, x1), deep + 0.04 + 0.0021 * i, z + s, hash(i * 7) > 0.7 ? C.rust : C.wall, o); } // prettier-ignore
  B.box(x0, deep, edge, x1, -0.32, edge + 1, C.dark, o);
  for (let x = x0 + 1; x < x1 - 3; x += 3.4) (B.box(x, deep + 0.3, edge - 0.16, x + 3.2, -4.6, edge, C.wall.map(v => v * (0.7 + 0.5 * hash(x))), o), B.box(x, -4.4, edge - 0.12, x + 3.2, -0.7, edge, hash(x * 3) > 0.8 ? C.rust : C.plate.map(v => v * 0.8), o));
  for (let x = x0 + 4; x < x1; x += 10.2) B.box(x, deep, edge - 1.2, x + 0.8, -0.5, edge, C.rib, o);
  // ---- the quay: big worn plates, a yellow edge, rails (a gap at your gangplank) ----
  B.box(x0, -0.5, edge, x1, -0.014, z1, C.dark, { wear: 0.4 });
  for (let i = 0; i < 38; i++) for (let j = 0; j < 6; j++) { const a = x0 + (i * 90) / 38, b = edge + 0.5 + (j * 13.5) / 6, r = hash(i * 3.3 + j * 7.7); B.box(a + 0.014, -0.05, b + 0.014, a + 90 / 38 - 0.014, 0, b + 2.25 - 0.014, [0.27, 0.27, 0.32].map(v => v * (0.82 + 0.34 * r)), { kind: "deck", wear: 0.8 }); } // prettier-ignore
  yield;
  B.box(x0, -0.5, edge - 0.02, x1, 0.001, edge + 0.5, C.paint, { kind: "hazard", wear: 1 });
  const rail = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / 1.7));
    for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); B.box(x - 0.035, 0, edge + 0.12, x + 0.033, 1.06, edge + 0.19, C.rib, o); } // prettier-ignore
    for (const y of [0.52, 1.06]) B.box(a - 0.039, y, edge + 0.115, b + 0.039, y + 0.06, edge + 0.195, y > 1 ? C.paint : C.rib, o);
    B.box(a, 0.01, edge + 0.14, b, 0.16, edge + 0.17, C.rib, o);
  };
  rail(x0 + 0.1, plank[0] - 0.05);
  rail(plank[1] + 0.05, x1 - 0.2);
  // ---- the ships on their clamps, and yours ----
  dockShip(B, -8, -1, -21, 46, 13, 11, 5, [0.36, 0.34, 0.36]);
  yield;
  dockShip(B, -31, -2.5, -1.5, 26, 7.5, 6.5, 12, [0.3, 0.35, 0.34]);
  dockShip(B, 30, -3, -23, 20, 7, 6, 23, [0.42, 0.33, 0.26]);
  dockYours(B);
  shipAtRest(B);
  yield;
  // cradles: legs out of the trough, a saddle under each ship
  for (const [x, z, w, y] of [[-22, -21, 13, -6.1], [6, -21, 13, -6.1], [-39, -1.5, 7.5, -5.6], [-24, -1.5, 7.5, -5.6], [25, -23, 7, -5.8], [36, -23, 7, -5.8], [-8.2, 0, 4, -1.3], [0.6, 0, 4, -1.3]]) { // prettier-ignore
    for (const q of [-1, 1]) (B.box(x - 0.6, deep, z + q * w * 0.36 - 0.5, x + 0.6, y, z + q * w * 0.36 + 0.5, C.rib, o), B.box(x - 0.2, deep + 0.6, z + q * w * 0.36 - 0.6, x + 0.2, y - 0.4, z + q * w * 0.36 + 0.6, C.rust, o));
    B.box(x - 0.8, y, z - w * 0.5, x + 0.8, y + 0.42, z + w * 0.5, C.paint, { wear: 1, kind: "hazard" });
  }
  // fuel lines hang to the ships from the roof
  for (const [x, z, y] of [[-14, -21, 4.2], [2, -21, 4.2], [-33, -1.5, 0.6], [30, -23, 0], [-4.2, 0, 3.2]]) (cable(B, [x, roof + 0.05, z + 0.4], [x, y, z], 0, BLACK, 0.09), cable(B, [x + 0.5, roof + 0.05, z + 5], [x + 0.5, y, z + 0.3], 2.4, [0.3, 0.13, 0.08], 0.07)); // prettier-ignore
  // the crane's rails, high on both sides
  for (const z of [z0 + 1.2, edge + 1.6]) (B.box(x0, 12.6, z - 0.3, x1, 13.2, z + 0.3, C.rib, o), B.box(x0, 13.2, z - 0.1, x1, 13.34, z + 0.1, C.plate, o));
  for (let x = x0 + 2; x < x1; x += 14) (B.box(x - 0.3, 13, edge + 1.33, x + 0.3, roof, edge + 1.87, C.rib, o));
  // ---- on the quay: stacks of cargo along the south wall ----
  const PAINTS = [[0.5, 0.25, 0.13], [0.2, 0.32, 0.35], [0.43, 0.37, 0.25], [0.33, 0.32, 0.36], [0.38, 0.2, 0.17]]; // prettier-ignore
  const crate = (x, y, z, w, h, d, i) => {
    const c = PAINTS[Math.floor(hash(i * 5.3) * 5)];
    B.box(x, y, z, x + w, y + h, z + d, c, o);
    for (const u of [0.04, w - 0.16]) B.box(x + u, y + 0.01, z - 0.05, x + u + 0.12, y + h - 0.01, z, C.rib, { ...o, solid: false });
    for (let q = 0.4; q < w - 0.4; q += 0.42) B.box(x + q, y + 0.18, z - 0.03, x + q + 0.2, y + h - 0.18, z, c.map(v => v * 0.8), { ...o, solid: false });
  };
  for (const [x, z, n] of [[-43, 17.6, 2], [-39.6, 18.6, 1], [-24.6, 17.8, 3], [-20.9, 17.8, 2], [-17.4, 18.8, 1], [7.4, 17.8, 2], [11.1, 17.8, 3], [15.6, 18.8, 1], [27, 17.3, 2], [31, 17.3, 2], [36, 18, 1]]) for (let k = 0; k < n; k++) crate(x + 0.16 * hash(x + k), k * 1.66, z + 0.2 * hash(x * 2 + k), 3.3, 1.66, 2.9, x + k * 3); // prettier-ignore
  for (const [x, z, s, i] of [[-13.6, 9.6, 1.1, 1], [-12.3, 9.9, 0.8, 2], [-13.25, 11, 0.7, 3], [4.6, 9.4, 1.2, 4], [6.2, 9.5, 0.9, 5], [20, 9.6, 1.2, 6], [21.5, 10, 1, 7], [-37, 9.7, 1.1, 8]]) crate(x, 0, z, s, s * 0.85, s, i * 7); // prettier-ignore
  // columns with the berths' numbers (plain digits)
  if (near) {
    const put = (z, sg) => (a, b, d, u, v, e, c, q) => B.box(Math.min(a, u), b, sg > 0 ? z + d : z - e, Math.max(a, u), v, sg > 0 ? z + e : z - d, c, q);
    for (const [x, n] of [[-33.6, 2], [-6.6, 4], [24, 5]]) { // prettier-ignore
      B.box(x - 0.4, 0, edge + 0.6, x + 0.4, 5.2, edge + 1.4, C.rib, o);
      B.box(x - 0.95, 2.5, edge + 1.4, x + 0.95, 4.7, edge + 1.5, C.plate, o);
      digits(put(edge + 1.5, 1), n, x, 2.75, 0, 1.7, [0.86, 0.56, 0.2], 1);
      B.box(x - 0.95, 2.5, edge + 0.5, x + 0.95, 4.7, edge + 0.6, C.plate, o);
      digits(put(edge + 0.5, -1), n, x, 2.75, 0, 1.7, [0.86, 0.56, 0.2], -1);
    }
  }
}
// half of the big door, its zero at the middle of the opening: slabs, ribs, a slanted yellow edge
function dockLeaf(box) {
  const C = DOCKC, { door } = DOCK, h = door.y1 - door.y0, o = { wear: 1 }; // prettier-ignore
  box(0, -h / 2, 0, 0.9, h / 2, door.z, C.plate, o);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) box(-0.2, -h / 2 + 0.3 + (i * h) / 5, 0.9 + j * 3.6, 0.05, -h / 2 + ((i + 0.86) * h) / 5, 4.2 + j * 3.6, hash(i * 3 + j) > 0.7 ? C.rust : C.wall, o); // prettier-ignore
  box(-0.24, -h / 2 + 0.05, 0.002, 1, h / 2 - 0.05, 0.7, C.paint, { kind: "hazard", wear: 1 });
}
// lamps of the bay: [x, y, z, power, reach, colour, more]. On posts by the rail, over the gate, floods under the roof
const DOCK_LAMPS = [
  [-41, 4.6, 10, 26, 12, 0, { shadow: true }], [-27, 4.6, 10, 24, 12, 0, { fail: "stutter", failing: 0.5 }], [-15.5, 4.6, 10, 26, 12, 0, {}], [-1.2, 4.6, 10, 30, 12, 0, { shadow: true }],
  [9.5, 4.6, 10, 24, 12, 0, { fail: "dip", failing: 0.5 }], [22.5, 4.6, 10, 26, 12, 0, {}], [36, 4.6, 10, 20, 12, 1, {}],
]; // prettier-ignore
const DOCK_FLOODS = [[-34, 15.4, -14, 1], [-12, 15.4, -10, 0], [12, 15.4, -14, 0], [32, 15.4, -8, 2], [-8, 15.4, 14, 0], [22, 15.4, 14, 1], [-36, 15.4, 13, 0]]; // prettier-ignore
const DOCK_C = [[1, 0.6, 0.27], [1, 0.46, 0.16], [0.42, 0.56, 1]]; // prettier-ignore

// ---------- the lock between the Well and the docks: the same room in both, LOCK_TO further on in the docks. Its door "dock" leads to the
// Well's plaza, its door "quay" to the bay. `well`, `bay`: the room outside, in the place that has it ----------
const LOCK_AT = [-52.2, 11.8, -46.8, 15.2, -0.5, 2.9], LOCK_AMB = [0.05, 0.05, 0.07], LOCK_TO = [-84.4, 16.65]; // prettier-ignore
// a sliding door in a wall that runs along z: 05-kit's, turned
function slideDoorZ(rooms, movers, x, z, o) {
  const turned = r => ({ box: (a, b, c, d, e, f, col, p) => r.box(x + c, b, z + a, x + f, e, z + d, col, p) }),
    main = rooms[0],
    d = new Mover(o.name, main, [x, 0, z]),
    list = [];
  slideDoor(rooms.map(turned), list, 0, 0, o);
  doorLeaf({ box: (a, b, c, d2, e, f, col, p) => d.box(c, b, a, f, e, d2, col, p) }, 1, 2.05, o.c, o);
  Object.assign(d, { axis: 2, shut: z, open: 0, want: 0, locked: false, wide: 0.94, stuck: false });
  d.touch = [[0.082, 1.08, -0.345, 1, 0, 0], [-0.082, 1.08, -0.345, -1, 0, 0]]; // prettier-ignore
  d.tick = dt => doorTick(d, dt);
  doorTick(d, 0);
  movers.push(d);
  return d;
}
function dockLock(r, movers, doors, well, bay) {
  // (built in the docks' metres; for the Well it is moved, so its plates and their wear are the same)
  const [mx, mz] = well ? LOCK_TO : [0, 0],
    C = DOCKC, W = [0.36, 0.34, 0.36], way = [[12.86, 14.14, 2.17]], h = 2.5, // prettier-ignore
    q = {
      bounds: LOCK_AT,
      name: "lock",
      box: (a, b, c, d, e, f, col, o) => r.box(a - mx, b, c - mz, d - mx, e, f - mz, col, o && o.pivot ? { ...o, pivot: [o.pivot[0] - mx, o.pivot[1], o.pivot[2] - mz] } : o),
      lamp: (x, y, z, o) => r.lamp(x - mx, y, z - mz, o),
    };
  deckAndRoof(q, -52, 12, -47, 15, h, { plate: 1.3, worn: 0.8, c: [0.26, 0.26, 0.31] });
  hullWall(q, "N", 12, -52, -47, h, [], { c: W, worn: 0.3 });
  hullWall(q, "S", 15, -52, -47, h, [], { c: W, worn: 0.3 });
  hullWall(q, "W", -52, 12, 15, h, way, { c: W, worn: 0.3, top: 2.21 });
  hullWall(q, "E", -47, 12, 15, h, way, { c: W, worn: 0.3, top: 2.21 });
  for (const x of [-51.9, -47.45]) q.box(x, 0, 12.9, x + 0.35, 0.005, 14.1, C.paint, { kind: "hazard", wear: 1, solid: false });
  ceilingLamp(q, -49.4, 13.5, h, { w: 1.2, d: 0.4, power: 7.5, reach: 7, fill: 0.36, c: [1, 0.7, 0.42], fail: "stutter", failing: 0.4 });
  doors.dock = slideDoorZ(well ? [well, r] : [r], movers, -52.2 - mx, 13.5 - mz, { name: "dock", c: [0.78, 0.36, 0.17], bare: 14 });
  doors.quay = slideDoorZ(bay ? [r, bay] : [r], movers, -46.8 - mx, 13.5 - mz, { name: "quay", c: [0.3, 0.36, 0.38], bare: 14 });
}
addPlaceSteps("docks", function* () {
  const C = DOCKC, o = { wear: 1 }, { edge, plank, gate, x0 } = DOCK, W = [0.36, 0.34, 0.36]; // prettier-ignore
  const ship = yield* shipSteps({ space: null, shutters: true }),
    movers = ship.movers,
    [helm, hold] = ship.rooms,
    bay = new Room("bay", [DOCK.x0 - 0.2, DOCK.z0 - 1, DOCK.x1 + 1, DOCK.z1 + 0.6, -10, 20], [0.088, 0.08, 0.108]),
    lock = new Room("lock", LOCK_AT, LOCK_AMB),
    doors = {},
    ticks = [...ship.kit.ticks];
  Object.assign(bay, { haze: 0.0022, cell: 8, tall: 9 });
  yield;
  (bay.sees.push(hold, lock), hold.sees.push(bay), lock.sees.push(bay));
  yield* dockBay(bay, true);
  // the big door, shut
  for (const q of [-1, 1]) dockLeaf((a, b, c, d, e, f, col, w) => bay.box(DOCK.x1 + 0.5 + a, 1 + b, Math.min(q * c, q * f), DOCK.x1 + 0.5 + d, 1 + e, Math.max(q * c, q * f), col, w));
  // ---- lamps ----
  for (const [x, y, z, power, reach, c, more] of DOCK_LAMPS) {
    bay.box(x - 0.07, 0, z - 1.0, x + 0.07, y + 0.4, z - 0.86, C.rib, o);
    bay.box(x - 0.06, y + 0.26, z - 0.95, x + 0.06, y + 0.38, z + 0.3, C.rib, { ...o, solid: false });
    bay.box(x - 0.42, y + 0.1, z - 0.18, x + 0.42, y + 0.26, z + 0.34, C.plate, { ...o, solid: false });
    const face = bay.box(x - 0.36, y + 0.05, z - 0.12, x + 0.36, y + 0.1, z + 0.28, [1, 0.86, 0.66], { glow: 0.5, solid: false });
    bay.lamp(x, y - 0.05, z + 0.08, { c: DOCK_C[c], power, reach, cone: 168, fill: 0.6, shadow: false, face, ...more });
  }
  for (const [x, y, z, c] of DOCK_FLOODS) {
    bay.box(x - 1.1, y + 0.2, z - 0.5, x + 1.1, y + 0.7, z + 0.5, C.plate, { ...o, solid: false });
    for (const q of [-0.8, 0.8]) bay.box(x + q - 0.04, y + 0.65, z - 0.04, x + q + 0.04, DOCK.roof + 0.02, z + 0.04, C.rib, { ...o, solid: false });
    const face = bay.box(x - 1, y + 0.12, z - 0.4, x + 1, y + 0.2, z + 0.4, [1, 0.85, 0.66], { glow: 0.6, solid: false });
    bay.lamp(x, y, z, { c: DOCK_C[c], power: 120, reach: 30, cone: 150, fill: 0.3, shadow: false, face, fail: x === -12 ? "dip" : undefined, failing: 0.3 });
  }
  yield;
  // low lamps on the south wall, so whoever walks here has light from both sides
  for (const [x, c] of [[-44.5, 0], [-28, 0], [-21.5, 1], [-15, 1], [-8, 0], [1, 0], [18, 0], [40, 1]]) { // prettier-ignore
    const z = DOCK.z1 - 0.5;
    bay.box(x - 0.5, 3.1, z - 0.2, x + 0.5, 3.45, z + 0.5, C.plate, { ...o, solid: false });
    const face = bay.box(x - 0.42, 3.02, z - 0.16, x + 0.42, 3.1, z + 0.2, [1, 0.86, 0.66], { glow: 0.45, solid: false });
    bay.lamp(x, 2.95, z - 0.25, { c: DOCK_C[c], power: 34, reach: 14, cone: 172, dir: [0, -0.45, -0.9], fill: 0.8, shadow: false, face });
  }
  // light on the hulls: lamps on the crane rail that look down across the trough, and work lamps left burning below
  for (const [x, dx, c, power] of [[-30, 0, 0, 60], [-9, 0.1, 0, 60], [3, -0.35, 1, 50], [-19, 0.2, 2, 34], [20, 0.4, 0, 60]]) { // prettier-ignore
    bay.box(x - 0.4, 12.1, edge + 1.2, x + 0.4, 12.6, edge + 1.8, C.plate, { ...o, solid: false });
    const face = bay.box(x - 0.34, 12.02, edge + 1.24, x + 0.34, 12.1, edge + 1.76, [1, 0.85, 0.66], { glow: 0.6, solid: false });
    bay.lamp(x, 11.9, edge + 1.1, { c: DOCK_C[c], power, reach: 30, cone: 120, dir: [dx, -0.75, -0.8], fill: 0.35, shadow: false, face });
  }
  for (const [x, z, c] of [[-30, 3.4, 1], [-4, 3.8, 1], [-16, -10.6, 0], [8, -11, 1], [28, -15, 2]]) { // prettier-ignore
    bay.box(x - 0.5, DOCK.deep, z - 0.35, x + 0.5, DOCK.deep + 0.7, z + 0.35, C.rib, o);
    const face = bay.box(x - 0.42, DOCK.deep + 0.7, z - 0.28, x + 0.42, DOCK.deep + 0.78, z + 0.28, [1, 0.8, 0.55], { glow: 0.5, solid: false });
    bay.lamp(x, DOCK.deep + 0.9, z, { c: DOCK_C[c], power: 40, reach: 16, cone: 170, dir: [0, 1, -0.15], fill: 0.4, shadow: false, face });
  }
  yield;
  // ---- your berth: the gangplank to her hatch, its rails, the lamp over the hatch ----
  const [a, b] = plank;
  bay.box(a, -0.16, 2.56, b, -0.006, edge + 0.02, C.plate, { ...o, kind: "deck" });
  bay.box(-4.05, -0.139, 2.38, -2.55, -0.001, 2.65, C.rib, { ...o, solid: false }); // (the sill her hatch's frame stands on)
  for (const x of [a - 0.05, b - 0.03]) {
    bay.box(x, -0.16, 2.7, x + 0.08, 0.1, edge, C.paint, { wear: 1 });
    for (const z of [2.757, 4.45, 6.15, 7.85]) bay.box(x + 0.008, 0.09, z, x + 0.072, 1, z + 0.08, C.rib, o);
    bay.box(x, 0.98, 2.75, x + 0.08, 1.05, 7.95, C.paint, { wear: 1 });
    bay.box(x + 0.02, 0.5, 2.75, x + 0.06, 0.55, 7.95, C.rib, o);
  }
  for (const z of [3, 5.2, 7.4]) bay.box(a + 0.1, 0, z, b - 0.1, 0.006, z + 0.16, C.paint, { kind: "hazard", wear: 1, solid: false });
  for (const z of [3.4, 6.6]) bay.box(a + 0.2, -0.5, z, b - 0.2, -0.16, z + 0.3, C.rib, o);
  bay.box(-3.62, 2.52, 2.6, -2.98, 2.66, 2.86, C.rib, { ...o, solid: false });
  const over = bay.box(-3.56, 2.47, 2.64, -3.04, 2.52, 2.82, [1, 0.72, 0.4], { glow: 0.4, solid: false });
  bay.lamp(-3.3, 2.4, 2.95, { c: DOCK_C[1], power: 8, reach: 6.5, cone: 160, fill: 0.35, shadow: false, face: over, dir: [0, -0.8, 0.5] });
  // ---- the lock you come in by, and the doorway to it ----
  dockLock(lock, movers, doors, null, bay);
  const tally = new Room("tally", RAID_HUT, LOCK_AMB); // (the hut with the lift to the Tally Hold: content/raid.js)
  (tally.sees.push(bay), bay.sees.push(tally));
  raidHut(bay, tally, movers, doors);
  bay.box(x0 - 0.5, -0.05, 12.6, x0, 0.002, 14.4, C.plate, { kind: "deck", wear: 1 });
  // the doorway's frame on the bay's side
  for (const z of [12.41, 14.41]) bay.box(x0 - 0.05, 0, z, x0 + 0.5, 2.5, z + 0.18, C.paint, { wear: 1, kind: "hazard" });
  bay.box(x0 - 0.05, 2.36, 12.4, x0 + 0.52, 2.62, 14.6, C.plate, o);
  yield;
  // ---- the guard gate: a fence across the quay, a bar over the way through, his box beside it ----
  const fence = (z0, z1) => {
    for (let z = z0; z <= z1 + 0.01; z += (z1 - z0) / Math.round((z1 - z0) / 1.5)) bay.box(gate - 0.06, 0, z - 0.05, gate + 0.06, 2.5, z + 0.05, C.rib, o);
    for (const y of [0.1, 1.2, 2.4]) bay.box(gate - 0.045, y, z0, gate + 0.045, y + 0.08, z1, C.rib, o);
    for (let z = z0 + 0.15; z < z1 - 0.05; z += 0.17) bay.box(gate - 0.012, 0.12, z, gate + 0.012, 2.44, z + 0.03, C.plate, { wear: 1, solid: false });
  };
  fence(edge + 0.3, 11.4);
  fence(17.2, DOCK.z1 - 0.7);
  bay.box(gate - 0.25, 0, 11.4, gate + 0.25, 1.15, 11.9, C.paint, { kind: "hazard", wear: 1 });
  bay.box(gate - 0.2, 0, 14.5, gate + 0.2, 1.02, 14.8, C.paint, { kind: "hazard", wear: 1 });
  const bar = new Mover("bar", bay, [gate, 1.02, 11.65]);
  bar.box(-0.05, -0.05, -0.5, 0.05, 0.09, 3.05, [0.75, 0.5, 0.18], { kind: "hazard", wear: 1, noShadow: true, solid: false });
  bar.box(-0.12, -0.16, -0.95, 0.12, 0.2, -0.42, C.rib, { wear: 1, noShadow: true, solid: false });
  const stop = new Mover("barstop", bay, [gate, 0, 13.2]); // (what holds you back while it is down)
  stop.box(-0.05, 0.9, -1.3, 0.05, 1.1, 1.3, C.dark, { noShadow: true });
  stop.hidden = true;
  movers.push(stop);
  Object.assign(bar, { stop }), Object.assign(bar, { mat: matMove(gate, 1.02, 11.65), up: 0, want: 0 });
  movers.push(bar);
  // his box: walls to the hip, posts, a roof, a desk and a lamp in it
  const G = [gate - 1.2, 14.8, gate + 1.2, 17.2];
  bay.box(G[0], 0, G[1], G[2], 1.05, G[1] + 0.12, W, o);
  bay.box(G[0], 0, G[3] - 0.12, G[2], 2.5, G[3], W, o);
  bay.box(G[2] - 0.12, 0, G[1] + 0.12, G[2], 1.05, G[3] - 0.12, C.teal, o);
  for (const [x, z] of [[G[0], G[1]], [G[2] - 0.12, G[1]]]) bay.box(x, 1.05, z, x + 0.12, 2.5, z + 0.12, C.rib, o);
  bay.box(G[0] - 0.25, 2.5, G[1] - 0.35, G[2] + 0.25, 2.64, G[3] + 0.05, C.plate, o);
  bay.box(G[0] + 0.1, 1.05, G[1] - 0.08, G[2] - 0.1, 1.09, G[1] + 0.3, C.rust, { ...o, solid: false });
  modelAt(bay, "radio", gate + 0.7, 1.09, G[1] + 0.14, "N");
  modelAt(bay, "mug", gate - 0.55, 1.09, G[1] + 0.12, "N");
  modelAt(bay, "stool", gate + 0.5, 0, 16.6, "S");
  ceilingLamp({ box: (...q) => bay.box(...q), lamp: (...q) => bay.lamp(...q) }, gate, 15.7, 2.54, { w: 0.8, d: 0.24, power: 5, reach: 5, c: [1, 0.72, 0.42], shadow: false });
  yield;
  // ---- the crane: a bridge that rolls along the rails, a load hanging from it ----
  const crane = new Mover("crane", bay, [6, 13.4, -13]),
    load = new Mover("load", bay, [6, 6.4, -2.2]),
    no = { wear: 1, noShadow: true, solid: false };
  for (const x of [-1.3, 1.3]) crane.box(x - 0.35, 0, -19.6, x + 0.35, 1.1, 22.4, C.paint, no);
  for (let z = -19; z < 22; z += 2.6) crane.box(-1.2, 0.35, z, 1.2, 0.6, z + 0.3, C.rib, no);
  for (const z of [-19.8, 22.6]) crane.box(-2.1, -0.06, z - 0.4, 2.1, 0.7, z + 0.4, C.rib, no);
  crane.box(-1.7, -0.9, 9.6, 1.7, 0.2, 12.4, C.rust, no);
  crane.box(-1.6, -2.4, 14, 0.4, 0.04, 16, C.plate, no); // the cabin, a man's height, lit
  crane.box(-1.64, -1.6, 14.2, -1.6, -0.8, 15.8, [1, 0.72, 0.4], { ...no, glow: 0.12, lampless: true });
  for (const [x, z] of [[-1.3, -0.9], [1.3, -0.9], [-1.3, 0.9], [1.3, 0.9]]) load.box(x - 0.03, 1.6, z - 0.03, x + 0.03, 6.9, z + 0.03, BLACK, { ...no, kind: "rubber" }); // prettier-ignore
  load.box(-1.65, 0, -1.2, 1.65, 1.66, 1.2, [0.5, 0.25, 0.13], no);
  for (const x of [-1.6, -0.2, 1.4]) load.box(x, -0.03, -1.24, x + 0.2, 1.7, 1.24, C.rib, no);
  for (const m of [crane, load]) ((m.mat = matMove(...m.at)), m.box && movers.push(m));
  let t = 0;
  ticks.push(dt => {
    // it rolls a stretch, stops, and rolls back; the load swings after it
    t += dt;
    const u = (t / 46) % 1, k = u < 0.4 ? smooth(u / 0.4) : u < 0.5 ? 1 : u < 0.9 ? 1 - smooth((u - 0.5) / 0.4) : 0, x = -16 + 30 * k; // prettier-ignore
    crane.at[0] = crane.mat[12] = x;
    const lag = clamp((crane.was ?? x) - x, -0.2, 0.2) / Math.max(dt, 1e-3);
    crane.was = x;
    crane.sway = (crane.sway || 0) + ((crane.sv = (crane.sv || 0) + (lag * 0.05 - (crane.sway || 0)) * 1.4 * dt - (crane.sv || 0) * 0.25 * dt), crane.sv) * dt * 1.4;
    const s = crane.sway * 0.5;
    load.at[0] = x;
    matSet(load.mat, x + Math.sin(s) * 6.5, 13 - Math.cos(s) * 6.6, -2.2, s);
  });
  // welding on the hauler's flank, over the trough; steam from a line at the quay's foot
  const arc = bay.lamp(-14, -1.2, -13.6, { bare: true, shadow: false, pure: true, on: 0, power: 26, reach: 14, c: [0.6, 0.78, 1], fill: 0.4, dir: [0, 0, 1] });
  ticks.push(sparks([-14, -1.4, -14.2], bay, arc, 1.3, 1));
  ticks.push(steam([-20.4, 0.3, 21.2], bay, [0.1, 1, -0.5], 10));
  // ---- what the people of the docks leave: a corner to sit out the wait by the gate, washing before the south wall, dirt, taped lines ----
  modelAt(bay, "bucket", -39.1, 0, 9.4, "N");
  puddle(bay, -39, 10, 1.5, 0.9);
  ticks.push(drip([-39.1, 10, 9.55], 0.24, bay, 2.9));
  modelAt(bay, "roundTable", -36.3, 0, 19.2, "N");
  modelAt(bay, "stool", -37.1, 0, 19.3, "W");
  modelAt(bay, "mug", -36.4, 0.74, 19.3, "S");
  modelAt(bay, "bottle", -36.1, 0.74, 19.1, "S");
  for (const x of [-37.9, -34.2]) bay.box(x - 0.04, 0, 20.2, x + 0.04, 2.35, 20.28, C.rib, o);
  washLine(bay, -37.9, 20.24, -34.2, 20.24, 2.3, 6, 4.4, 0.16);
  footDirt(bay, -45, 13.4, -32, 13.2, 0, 22);
  footDirt(bay, -29.6, 13.2, -5, 11.6, 0, 26);
  footDirt(bay, -3.3, 11.4, -3.3, 8.7, 0, 9);
  footDirt(bay, 3, 13.6, 24, 14.2, 0, 20);
  {
    pipeRun(bay, [[-22.6, 0.05, 21.3], [-22.6, 1.1, 21.3], [-18.2, 1.1, 21.3], [-18.2, 3.2, 21.3]], 0.09, C.teal);
    for (const x of [-21.6, -19.3]) pipeTape(bay, x, 1.1, 21.3, 0.09, 0.42);
  }
  // the dark east end: a warm lamp low on a stack of cargo, where the runner passes and stops
  bay.box(15.9, 2.35, 17.5, 16.3, 2.5, 18.85, C.rib, { ...o, solid: false });
  const low = bay.box(15.95, 2.29, 17.52, 16.25, 2.35, 17.8, [1, 0.8, 0.52], { glow: 0.45, solid: false });
  bay.box(16.06, 1.64, 18.7, 16.14, 2.4, 19.3, C.rib, { ...o, solid: false });
  bay.lamp(16.1, 2.24, 17.5, { c: DOCK_C[0], power: 26, reach: 11, cone: 170, dir: [0, -0.4, -0.9], fill: 0.5, shadow: false, face: low });
  if (bay.fx) movers.push(...bay.fx);
  const hatch = movers.find(m => m.name === "hatch");
  Object.assign(hatch, { locked: false, fixed: false, open: 1, want: 1 });
  hatch.tick(0);
  const P = {
    name: "The docks",
    rooms: [helm, hold, lock, tally, bay],
    movers,
    portals: [...ship.portals, { rooms: [hold, bay], box: [-3.8, 0, 2.0, -2.8, 2.05, 2.62], door: hatch }, { rooms: [lock, bay], box: [-47.05, 0, 13, -46.5, 2.05, 14], door: doors.quay }, { rooms: [tally, bay], box: [-2.5, 0, 17.4, -1.5, 2.05, 18.1], door: doors.hut }], // prettier-ignore
    doors: { ...doors, hatch },
    kit: ship.kit,
    bar,
    lock,
    tally,
    rounds: () => [{ p: docksWho("dguard"), route: [[-31.2, 15.35], ...DGUARD_WAY] }],
    spots: { lock: [-49.4, 13.4], gate: [gate - 2, 13.2], quay: [-16, 13], plank: [-3.3, 9.4], hold: [-3, 0.6] },
    spawn: [-50.6, 13.9, 0],
    next: [{ id: "lane", box: [-20, 2, 10, 20] }],
    uses: [],
    ready: () => docksReady(),
    tick: dt => {
      for (const f of ticks) f(dt);
      docksTick(dt);
    },
  };
  hatch.guard = () => (docksAboard() ? "" : "Not yet. He is still outside.");
  return P;
});
// a matrix at (x, y, z) leaning by s about z
function matSet(m, x, y, z, s) {
  const c = Math.cos(s), n = Math.sin(s); // prettier-ignore
  m[0] = c; m[1] = n; m[2] = 0; m[3] = 0; m[4] = -n; m[5] = c; m[6] = 0; m[7] = 0; m[8] = 0; m[9] = 0; m[10] = 1; m[11] = 0; m[12] = x; m[13] = y; m[14] = z; m[15] = 1; // prettier-ignore
}

// ---------- what happens: he walks you to her; the gate; aboard, and the hatch ----------
const DOCKS = { step: "", asked: false };
const docksWho = id => PEOPLE.find(p => p.id === id);
const aboard = (x, z) => x > -6 && x < 0 && z < 1.75 && z > -2;
const docksAboard = () => { const m = docksWho("man"); return !m || aboard(m.pos[0], m.pos[2]); }; // prettier-ignore
function docksReady() {
  Object.assign(DOCKS, { step: "walk", asked: false, met: false });
  mateStop();
  doorUse(PLACE.doors.hatch);
  lockUses(PLACE.doors.dock, PLACE.doors.quay, "well", PLACE.lock, [-LOCK_TO[0], 0, -LOCK_TO[1]]);
  raidDocks();
  doorSet(PLACE.doors.quay, true);
  hudTell("Berth 4. Walk with him.", 4);
}
// (the people of a place opened by itself are there a tick later)
function docksMeet(m) {
  DOCKS.met = true;
  mateStart(m, [
    { at: [-43, 13.4], r: 3, see: [-8, 3, -21], say: "The Holdfast lets its docks rot. The ships still come." },
    { at: [-22, 12.5], r: 4, see: [-14, 0, -14], say: "They mend them where they hang.", secs: 3 },
    { at: [-11, 12], r: 4.5, see: [-2, 1.4, 2], say: "Berth 4. That one. She's... old.", secs: 3 },
  ]);
}
function docksTick(dt) {
  const D = DOCKS, bar = PLACE.bar, m = docksWho("man"), g = docksWho("dguard"), x = BODY.x; // prettier-ignore
  if (!D.met && m && D.step === "walk") docksMeet(m);
  mateTick(dt);
  // the gate: he asks, he is told, the bar goes up; shut again once you are both through
  if (!D.asked && x > DOCK.gate - 5 && x < DOCK.gate && BODY.z > 9) {
    D.asked = true;
    const [ask, told, by] = docksWords(); // (content/choices.js: what he has heard of you)
    const a = 0.5 + ((g && say(g, ask, 1.8)) || 1.4); // (each waits for the other to have said it)
    if (g) personLook(g, "you");
    worldAfter(a, () => worldAfter(0.5 + ((m && say(m, told, 1)) || 1 + told.length * 0.045), () => ((bar.want = 1), g && say(g, by, 2), sfx("doorOpen", bar.at))));
    worldAfter(7, () => g && personLook(g, null));
  }
  const inWay = Math.abs(x - DOCK.gate) < 1.6 || (m && Math.abs(m.pos[0] - DOCK.gate) < 1.6);
  if (D.asked && !inWay && x > DOCK.gate + 7 && (!m || m.pos[0] > DOCK.gate + 3)) bar.want = 0;
  bar.up = clamp(bar.up + clamp(bar.want - bar.up, -dt * 0.7, dt * 0.7), 0, 1);
  const a = smooth(bar.up) * 1.4, c = Math.cos(a), s = Math.sin(a), M = bar.mat; // (it turns about x at its foot) // prettier-ignore
  M[5] = c; M[6] = -s; M[9] = s; M[10] = c; // prettier-ignore
  bar.stop.at[1] = bar.up < 0.5 ? 0 : -30;
  // aboard: he goes and stands behind the seat; the hatch shuts, and behind it the bay becomes the one you fly out of
  if (D.step === "walk" && aboard(x, BODY.z) && docksAboard()) {
    D.step = "in";
    if (m) mateTo([[-1.5, 0.35], [-0.72, 0.3]], 0, 0.9); // prettier-ignore
    hudTell("Shut the hatch, then take the helm.", 5);
  }
  if (D.step === "in" && PLACE.doors.hatch.open === 0 && aboard(x, BODY.z - 0.2) && (!m || !m.path)) { // (you may have stepped to the very sill to reach her edge)
    D.step = "go";
    PLACE.doors.hatch.locked = true;
    sfx("locked", PLACE.doors.hatch.at);
    worldNear("lane", true);
    const p = m && [m.pos[0], m.pos[2], m.yaw];
    worldJoin("lane", { then: () => { const q = docksWho("man"); if (q && p) (personPlace(q, ...p), personPose(q, 1 / 60)); } }); // prettier-ignore
  }
}
FOLK.dguard = { voice: "deep", name: "Guard", look: { h: 1.84, fat: 0.12, broad: 1.1, build: 2, skin: 12, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "square", nose: "broken", wide: 1.06, top: "vest", suit: DYE.ink, under: DYE.slate, patch: DYE.umber, dark: DYE.ink, side: 1, strap: true, knees: true, glove: "open", stubble: 0.4 }, lines: ["Move along."] }; // prettier-ignore
FOLK.dock1 = { voice: "mid", name: "Loader", look: { h: 1.8, fat: 0.7, broad: 1.05, build: 2, skin: 3, hair: [0.17, 0.13, 0.12], style: "bald", chin: "strong", nose: "broad", belly: 1, beard: "short", top: "overall", suit: DYE.rust, patch: DYE.mud, dark: DYE.ink, side: 1, pushed: true, under: DYE.ash, glove: "open" }, lines: ["Watch the load."] }; // prettier-ignore
FOLK.dock2 = { voice: "woman", name: "Loader", look: { h: 1.7, fat: -0.1, broad: 1, fem: true, skin: 13, hair: [0.13, 0.1, 0.1], style: "ponytail", chin: "pointed", nose: "straight", top: "vest", suit: DYE.sand, under: DYE.teal, patch: DYE.umber, dark: DYE.mud, side: -1, goggles: true, wraps: true, knees: true }, lines: ["Berth two is late again."] }; // prettier-ignore
FOLK.dock3 = { voice: "old", name: "Fitter", look: { h: 1.72, fat: -0.6, broad: 0.9, skin: 4, hair: [0.5, 0.47, 0.43], style: "short", chin: "long", nose: "hooked", old: true, gaunt: 0.4, top: "apron", suit: DYE.moss, patch: DYE.bone, dark: DYE.mud, side: 1, tools: true, pushed: true }, lines: ["She'll fly. They all fly once."] }; // prettier-ignore
FOLK.dock4 = { voice: "high", name: "Runner", look: { h: 1.76, fat: -0.4, broad: 0.96, build: 0, skin: 2, hair: [0.13, 0.1, 0.1], style: "afro", chin: "round", nose: "small", top: "jersey", suit: DYE.plum, patch: DYE.ash, dark: DYE.ink, side: -1, hoodDown: true, cap: DYE.mud, strap: true }, lines: ["Can't stop."] }; // prettier-ignore
// his round: out of the box, along the wall, back (36-who shows it to who once wore the coat)
const DGUARD_WAY = [[-32.9, 15.6], [-35.6, 14.9], [-39.2, 15.4], [-38.8, 17.3], [-34.6, 17.2], [-32.9, 15.7]]; // prettier-ignore
addLife("docks", () => {
  const N = -Math.PI / 2, So = Math.PI / 2, W = Math.PI, who = docksWho, face = id => () => who(id).neck.p, person = (id, x, z, yaw, o = {}) => ({ id, ...FOLK[id], x, z, yaw, ...o }), down = [0, -1, 0]; // prettier-ignore
  const folded = ["all", ["hold", 1, [0.078, 0.145, 0.262], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3], ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3]], hips = ["all", ["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]], free = ["all", ["rest", 0, 0.7], ["rest", 1, 0.7]], palm = ["hold", 0, [0.24, 0.12, 0.3], [0.2, 0.1, 1], [0, 1, 0], 0.6, 0.2]; // prettier-ignore
  return {
    people: [
      person("man", -49.6, 12.9, 0),
      person("dguard", -31.2, 15.35, N - 0.5),
      person("dock1", -20.4, 15.9, 0.2),
      person("dock2", -18.7, 16.1, W),
      person("dock3", 5.12, 11.13, N),
      person("dock4", 20, 14, W),
    ],
    items: [],
    furniture: [],
    scenes: {
      gateman: { auto: true, loop: true, acts: { dguard: [folded, ["wait", 7], free, ["touch", 1, [-31.5, 1.09, 14.95], down, 0.7, 0.2, "palm", [0, 0, -1]], ["wait", 6], ["rest", 1, 0.6], ["walk", DGUARD_WAY, 0.95, W], ["wait", 2], ["walk", [[-31.2, 15.35]], 0.9, N - 0.5]] } }, // prettier-ignore
      loaders: {
        auto: true,
        loop: true,
        acts: {
          dock1: [["look", face("dock2")], hips, ["wait", 5], ["say", "Three crates. I count two.", 2.4], ["wait", 5], free, ["look", [-24, 2, 18]], ["wait", 4]],
          dock2: [["look", face("dock1")], folded, ["wait", 9], ["say", "Then count again.", 2], free, palm, ["wait", 1.8], ["rest", 0, 0.7], ["wait", 6]],
        },
      },
      fitter: { auto: true, loop: true, acts: { dock3: [["look", [5.2, 1, 10]], ["set", "leanWant", 0.26], ["touch", 1, [5.3, 1.03, 10.52], down, 0.7, 0.3, "palm", [0, 0, -1]], ["wait", 1.4], ["touch", 1, [5.14, 1.03, 10.45], down, 0.5, 0.3, "palm", [0, 0, -1]], ["wait", 1.4], ["rest", 1, 0.7], ["set", "leanWant", 0], ["look", [-1, 2, 1]], ["wait", 4]] } }, // prettier-ignore
      runner: { auto: true, loop: true, acts: { dock4: [["walk", [[14, 14.6], [8, 14.4], [5, 15.6]], 1.15, So], ["look", [8, 1, 19]], ["wait", 3], ["look", null], ["walk", [[14, 15.4], [22, 14]], 1.15, W], ["wait", 4]] } }, // prettier-ignore
    },
  };
});

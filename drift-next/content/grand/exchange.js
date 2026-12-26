// ===== the Exchange (CLEAR.md, scene 4): the ship's centre of trade, grown round Tamo's counter. Metres, the Well's; built with the hall (content/well.js calls these) =====
// PLAN. Two rooms behind the plaza's north wall, under and behind the gallery:
//   exfront  x 15.4..31.4, z -9.9..-6.1, low (2.75): open to the plaza by one wide mouth and two counters; in its west wall a gate to Tamo's counter
//   exhall   x 15.4..31.4, z -20.4..-9.9, 6 m high: racks to the roof, the great balance in the middle, and the pit where the chain comes up from the store below
// How trade goes here, from left to right as you see it: you wait, you lay it on the taking-in counter, she weighs it and names a price, a man hangs it on
// the chain, the chain takes it round to the racks, down into the store, or over the wall to Tamo.
// THE CHAIN: one closed line (EXPATH) with a hook every metre and a half. It touches Tamo's own rail at EXJOIN, through a hole in the wall between them.
//   exchangeJam(true | false | null): it stands still (and everybody looks up), runs, or does what the story says: it stands from the moment
//   your gun jams it (`tamo.jam`, or an old save's `tamo.won`) until you are back up (`tamo.up`).
// Its people and what they do: the second half of this file.
const EX = { x0: 15.4, x1: 31.4, zs: -6.1, zm: -9.9, z0: -20.4, low: 2.75, high: 6, gate: [-8.25, -7.05], mouth: [22, 26.2], stalls: [[16, 18.6], [19.2, 21.4]], pit: [22.8, -19.5, 25.2, -17.3] };
const EXCHANGE = { s: 0, v: 0.34, jam: null, still: 0, hooks: [], room: null, len: 0, tilt: 0.16, tiltTo: 0.16, tiltV: 0, place: null, talk: 0 };
const EXC = { ink: [0.13, 0.13, 0.19], slate: [0.25, 0.27, 0.34], rust: [0.38, 0.26, 0.2], brown: [0.36, 0.29, 0.24], wood: [0.42, 0.3, 0.19], iron: [0.3, 0.29, 0.32], chain: [0.6, 0.36, 0.17], lamp: [1, 0.66, 0.32], deep: [1, 0.5, 0.18], cold: [0.4, 0.55, 1] };
const EXGOODS = [[0.42, 0.24, 0.17], [0.3, 0.33, 0.38], [0.24, 0.33, 0.34], [0.46, 0.38, 0.24], [0.33, 0.27, 0.22], [0.28, 0.3, 0.24], [0.5, 0.31, 0.16]];

// ---------- the chain's line: up out of the pit, west, down over the hanging counter, across the mouth, round by the racks, and down again ----------
const EXPATH = [[23.35, -5.4, -18.4], [23.35, 4.4, -18.4], [22.9, 4.85, -18.4], [17.3, 4.85, -18.4], [16.75, 4.8, -17.8], [16.7, 4.5, -13], [16.3, 4.2, -11.6], [16.75, 3.9, -11.3], [18.1, 2.3, -11.3], [20.7, 2.3, -11.3], [21.7, 3.3, -11.3], [22.9, 4.5, -11.3], [29.8, 4.8, -11.3], [30.4, 4.85, -11.9], [30.4, 4.85, -17.8], [29.8, 4.85, -18.4], [25.1, 4.85, -18.4], [24.65, 4.4, -18.4], [24.65, -5.4, -18.4]]; // prettier-ignore
const EXJOIN = [15.35, 4.14, -11.6]; // where it meets the hole in the wall, and Tamo's rail behind it
const EXSOFT = softLine(EXPATH, 0.55); // (as it is bent: no sharp corners)
const EXLINE = { at: [], len: 0, gap: 1.5 };
for (let i = 0; i <= EXSOFT.length; i++) {
  const a = EXSOFT[i % EXSOFT.length], b = EXSOFT[(i + 1) % EXSOFT.length]; // prettier-ignore
  EXLINE.at.push([EXLINE.len, a]);
  if (i < EXSOFT.length) EXLINE.len += Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
}
// the point so many metres along it; `o` gets it, and which way it runs there comes back
function exAlong(s, o) {
  s = ((s % EXLINE.len) + EXLINE.len) % EXLINE.len;
  let i = 0;
  while (EXLINE.at[i + 1][0] < s) i++;
  const [d, a] = EXLINE.at[i], [e, b] = EXLINE.at[i + 1], k = (s - d) / (e - d); // prettier-ignore
  for (let j = 0; j < 3; j++) o[j] = lerp(a[j], b[j], k);
  return Math.abs(b[0] - a[0]) + Math.abs(b[2] - a[2]) > 0.01 ? Math.atan2(b[2] - a[2], b[0] - a[0]) : null;
}

// ---------- parts ----------
// a crate, a sack, a drum, a row of tins: one thing on a shelf from (x0, y, z0), at most w x h x d. All of it plain boxes
function exGood(r, x0, y, z0, w, h, d, k, o = {}) {
  const c = EXGOODS[Math.floor(k * 97) % EXGOODS.length].map(v => v * (0.8 + 0.4 * hash(k * 31))),
    n = Math.floor(k * 53) % 5,
    s = { wear: 1, solid: !!o.solid };
  if (n === 3) {
    // sacks, one on the other
    r.box(x0 + 0.02, y, z0 + 0.02, x0 + w - 0.02, y + h * 0.45, z0 + d - 0.02, [0.38, 0.32, 0.22], { ...s, kind: "cloth" });
    r.box(x0 + w * 0.12, y + h * 0.45, z0 + d * 0.1, x0 + w * 0.9, y + h * 0.8, z0 + d * 0.86, [0.34, 0.3, 0.24], { ...s, kind: "cloth" });
    return;
  }
  r.box(x0, y, z0, x0 + w, y + h, z0 + d, c, s);
  if (n === 0 || n === 4) for (const q of [0.16, 0.74]) r.box(x0 - 0.004, y + h * q, z0 - 0.004, x0 + w + 0.004, y + h * q + 0.035, z0 + d + 0.004, EXC.iron, { solid: false, wear: 1 });
  if (n === 1) r.box(x0 + w * 0.3, y + h, z0 + d * 0.2, x0 + w * 0.8, y + h * 1.18, z0 + d * 0.8, c.map(v => v * 1.2), { solid: false, wear: 1 });
}
// a rack, `n` bays of 1.35 m along x (or z), from (x, z), `deep`, with boards at these heights. gap 0..1: how empty; both: seen from two sides
function exRack(r, alongX, x, z, n, deep, boards, seed, gap, o = {}) {
  const bay = o.bay || 1.35, top = boards[boards.length - 1] + (o.over ?? 0.55), // prettier-ignore
    put = (u0, y0, w0, u1, y1, w1, c, q) => (alongX ? r.box(x + u0, y0, z + w0, x + u1, y1, z + w1, c, q) : r.box(x + w0, y0, z + u0, x + w1, y1, z + u1, c, q));
  for (let i = 0; i <= n; i++) {
    for (const w of [0, deep - 0.05]) put(i * bay - 0.03, 0, w, i * bay + 0.03, top, w + 0.05, EXC.slate, { wear: 1 });
    for (let y = 0.5; y < top; y += 1.3) put(i * bay - 0.012, y, 0.05, i * bay + 0.012, y + 0.04, deep - 0.05, EXC.slate, SOFT);
  }
  for (const [j, y] of boards.entries()) {
    put(0.03, y - 0.05, 0.004, n * bay - 0.03, y, deep - 0.004, j ? EXC.wood : EXC.rust, { wear: 1, solid: y < 1.9 });
    for (let i = 0; i < n; i++)
      for (let u = i * bay + 0.08, m = 0; u < (i + 1) * bay - 0.25; m++) {
        const k = hash(seed + i * 7.3 + j * 3.1 + m * 1.7), room = (i + 1) * bay - 0.07 - u, w = Math.min(room, 0.28 + 0.5 * hash(k * 17)), h = Math.min((boards[j + 1] || y + 0.62) - y - 0.14, 0.2 + 0.5 * hash(k * 41)); // prettier-ignore
        if (hash(k * 71 + j) > gap && w > 0.2) {
          const d = Math.min(deep - 0.1, 0.3 + 0.4 * hash(k * 23)), w0 = (deep - d) * (0.2 + 0.6 * hash(k * 5)); // prettier-ignore
          alongX ? exGood(r, x + u, y, z + w0, w, h, d, k, { solid: y < 1.3 }) : exGood(r, x + w0, y, z + u, d, h, w, k, { solid: y < 1.3 });
        }
        u += w + 0.05 + 0.16 * hash(k * 3);
      }
  }
}
// a counter along x: its top at `y`, its front (s 1 south, -1 north) of old plates
function exCounter(r, x0, z0, x1, z1, s, y = 0.96) {
  const f = s > 0 ? z1 - 0.07 : z0 + 0.07, b = f - s * 0.06; // prettier-ignore
  r.box(x0 + 0.036, 0, Math.min(f, b), x1 - 0.036, y - 0.06, Math.max(f, b), EXC.brown, { wear: 1 });
  for (const x of [x0 + 0.03, x1 - 0.09]) r.box(x, 0, z0 + 0.06, x + 0.06, y - 0.06, z1 - 0.06, EXC.slate, { wear: 1 });
  r.box(x0, y - 0.06, z0, x1, y, z1, EXC.wood, { wear: 1 });
  r.box(x0 - 0.012, y - 0.066, z0 - 0.012, x1 + 0.012, y - 0.03, z1 + 0.012, EXC.iron, { wear: 1, solid: false });
  const n = Math.max(1, Math.round((x1 - x0) / 0.95));
  for (let i = 0; i < n; i++) r.box(lerp(x0 + 0.05, x1 - 0.05, i / n) + 0.03, 0.12, f, lerp(x0 + 0.05, x1 - 0.05, (i + 1) / n) - 0.03, y - 0.14, f + s * 0.02, [EXC.rust, EXC.brown, [0.27, 0.29, 0.28]][Math.floor(hash(x0 + i * 2.3) * 2.99)], { wear: 1, solid: false });
}
// a lamp under a tin hood on a long cord
function exLamp(r, x, y, z, roof, o = {}) {
  r.box(x - 0.008, y + 0.16, z - 0.008, x + 0.008, roof, z + 0.008, BLACK, SOFT);
  r.box(x - 0.1, y + 0.1, z - 0.1, x + 0.1, y + 0.17, z + 0.1, EXC.iron, SOFT);
  r.box(x - 0.24, y + 0.035, z - 0.24, x + 0.24, y + 0.1, z + 0.24, [0.24, 0.26, 0.27], { solid: false, wear: 1 });
  const c = o.c || EXC.lamp, face = r.box(x - 0.15, y, z - 0.15, x + 0.15, y + 0.036, z + 0.15, c.map(v => 0.5 + v * 0.5), { glow: 0.45, solid: false }); // prettier-ignore
  return r.lamp(x, y - 0.04, z, { c, power: 8, reach: 7, cone: 156, fill: 0.4, face, ...o });
}
// the wall of the tall hall over a man's height: big old plates, ribs, a ledge. holes [[u0, u1, y0, y1]]
function exHigh(r, side, line, a, b, y0, y1, holes = []) {
  const put = wallFace(r, side, line), n = Math.round((b - a) / 1.9); // prettier-ignore
  for (let i = 0; i < n; i++) {
    const p = lerp(a, b, i / n), q = lerp(a, b, (i + 1) / n), H = holes.find(h => h[0] < q && h[1] > p); // prettier-ignore
    const plates = H ? [[p, H[0], y0, y1], [H[1], q, y0, y1], [Math.max(p, H[0]), Math.min(q, H[1]), y0, H[2]], [Math.max(p, H[0]), Math.min(q, H[1]), H[3], y1]] : [[p, q, y0, y1]]; // prettier-ignore
    for (const [u, v, l, h] of plates) {
      if (v - u < 0.05 || h - l < 0.05) continue;
      put(u, l, -0.2, v, h, 0, EXC.ink.map(c => c * (0.8 + 0.5 * hash(i * 3.3 + line))), { wear: 0.8 });
      if (v - u > 0.5 && h - l > 0.9) put(u + 0.06, l + 0.08, 0, v - 0.06, h - 0.1, 0.036, [EXC.rust, EXC.brown, EXC.slate, [0.23, 0.2, 0.2]][Math.floor(hash(i * 5.7 + line * 1.3 + l) * 3.99)].map(c => c * 0.72), { wear: 1, solid: false });
    }
    if (!H && i) put(p - 0.07, y0, 0, p + 0.07, y1, 0.11, EXC.slate, { wear: 1, solid: false });
  }
}

// ---------- the building ----------
function* wellExchange(W) {
  const P = W.plaza, F = W.exfront, H = W.exhall, X = EX, C = EXC, pit = X.pit; // prettier-ignore
  F.haze = 0.0035;
  H.haze = 0.0035;
  // floors: worn plates; round the pit a rim of iron
  const flags = function* (r, x0, z0, x1, z1) {
    const nx = Math.round((x1 - x0) / 1.33), nz = Math.max(1, Math.round((z1 - z0) / 1.33)); // prettier-ignore
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const a = lerp(x0, x1, i / nx), b = lerp(z0, z1, j / nz), k = hash(a * 3.1 + b * 4.7); // prettier-ignore
        r.box(a + 0.012, -0.05, b + 0.012, lerp(x0, x1, (i + 1) / nx) - 0.012, 0, lerp(z0, z1, (j + 1) / nz) - 0.012, (k > 0.9 ? C.rust : [0.28, 0.25, 0.25]).map(v => v * (0.82 + 0.3 * k)), { kind: "deck", wear: 0.8 + 0.2 * k, wet: k < 0.05 ? 0.5 : 0 });
      }
      if (i % 4 === 3) yield;
    }
  };
  for (const [x0, z0, x1, z1] of [[X.x0, X.zm, 27, X.zs], [27, X.zm, X.x1, -7.9]]) (F.box(x0, -0.3, z0, x1, -0.014, z1, C.ink, { wear: 0.4 }), yield* flags(F, x0, z0, x1, z1));
  for (const [x0, z0, x1, z1] of [[X.x0, X.z0, pit[0], X.zm], [pit[2], X.z0, X.x1, X.zm], [pit[0], X.z0, pit[2], pit[1]], [pit[0], pit[3], pit[2], X.zm]]) (H.box(x0, -0.3, z0, x1, -0.014, z1, C.ink, { wear: 0.4 }), yield* flags(H, x0, z0, x1, z1));
  // the low roof under the gallery, its beams; the tall one, lost in the dark
  for (const [x0, z0, x1, z1] of [[X.x0, X.zm, 27, X.zs], [27, X.zm, X.x1, -7.9]]) F.box(x0, X.low, z0, x1, X.low + 0.07, z1, [0.15, 0.13, 0.14], { wear: 0.8 });
  for (let x = 16.6; x < 31; x += 2.4) F.box(x, X.low - 0.17, X.zm, x + 0.16, X.low, x > 26.9 ? -7.9 : X.zs, C.slate, SOFT);
  F.box(X.x0 - 0.01, X.low - 0.22, X.zm - 0.142, X.x1 + 0.01, X.low + 0.3, X.zm + 0.2, C.rust, { wear: 1 });
  H.box(X.x0, X.low + 0.06, X.zm - 0.13, X.x1, X.high, X.zm + 0.06, [0.15, 0.13, 0.14], { wear: 0.8 });
  H.box(X.x0, X.high, X.z0, X.x1, X.high + 0.1, X.zm, [0.07, 0.07, 0.1], { wear: 0.3 });
  for (let z = -11.6; z > X.z0; z -= 2.2) (H.box(X.x0, X.high - 0.3, z - 0.1, X.x1, X.high, z + 0.1, [0.17, 0.16, 0.2], { wear: 1, solid: false }), H.box(X.x0, X.high - 0.36, z - 0.16, X.x1, X.high - 0.3, z + 0.16, C.rust, { wear: 1, solid: false }));
  yield;
  // walls
  const L = { c: C.brown, worn: 0.45, mix: 0.35, plate: 1.5 };
  hullWall(F, "W", X.x0, X.zm, X.zs, X.low, [[...X.gate, 2.3]], { ...L, core: 0.19 });
  hullWall(F, "E", X.x1, X.zm, -7.9, X.low, [], L);
  hullWall(F, "S", -7.9, 27.012, X.x1, X.low, [], L);
  hullWall(F, "E", 27, -7.912, X.zs, X.low, [], { ...L, core: 0.12 });
  yield;
  // (its face towards the plaza is the plaza's own wall: content/well.js)
  const fronts = [...X.stalls.map(s => [...s, 2.5, 0.95]), [...X.mouth, 2.56]];
  const s = hullWall(F, "S", X.zs, X.x0, 27, X.low, fronts, { ...L, worn: 0.3, core: 0.09 });
  yield;
  for (const [side, line, a, b] of [["W", X.x0, X.z0, X.zm], ["E", X.x1, X.z0, X.zm], ["N", X.z0, X.x0, X.x1]]) (hullWall(H, side, line, a, b, 2.5, [], { ...L, c: side === "N" ? C.slate : C.brown }), yield);
  exHigh(H, "W", X.x0, X.z0, X.zm, 2.5, X.high, [[-12.1, -11.1, 3.62, 4.82]]);
  exHigh(H, "E", X.x1, X.z0, X.zm, 2.5, X.high);
  exHigh(H, "N", X.z0, X.x0, X.x1, 2.5, X.high);
  yield;
  // sills and thresholds between the two walls
  F.box(X.mouth[0], -0.05, X.zs, X.mouth[1], 0.003, -5.8, 15, { kind: "deck" });
  for (const [a, b] of X.stalls) F.box(a, 0.9, X.zs - 0.42, b, 0.96, -5.55, C.wood, { wear: 1 });
  F.box(15, -0.05, X.gate[0], X.x0, 0.003, X.gate[1], 15, { kind: "deck" });
  for (const z of [X.gate[0] - 0.12, X.gate[1]]) F.box(X.x0, 0, z, X.x0 + 0.1, 2.42, z + 0.12, C.chain, { wear: 1 });
  F.box(X.x0, 2.3, X.gate[0] - 0.16, X.x0 + 0.12, 2.46, X.gate[1] + 0.16, C.chain, { wear: 1, solid: false });
  // the hole high in the west wall: his rail and this chain are one road
  for (const z of [-12.2, -11.112]) H.box(15.19, 3.52, z, X.x0 + 0.12, 4.92, z + 0.112, C.chain, { wear: 1, solid: false });
  for (const y of [3.52, 4.808]) H.box(15.19, y, -12.088, X.x0 + 0.115, y + 0.112, -11.112, C.chain, { wear: 1, solid: false });
  yield;

  // ---------- the pit: a cage of bars round a hole with light in it ----------
  const [px, pz, qx, qz] = pit;
  for (const [a, b, c, d] of [[px, pz - 0.2, qx, pz], [px, qz, qx, qz + 0.2], [px - 0.2, pz, px, qz], [qx, pz, qx + 0.2, qz]]) H.box(a, -6, b, c, -0.301, d, [0.2, 0.17, 0.16], { wear: 1 });
  H.box(px, -6.1, pz, qx, -6, qz, [0.1, 0.08, 0.08]);
  for (let y = -5; y < -0.4; y += 1.1) for (const [a, b, c, d] of [[px, pz, qx, pz + 0.05], [px, pz, px + 0.05, qz], [qx - 0.05, pz, qx, qz], [px, qz - 0.05, qx, qz]]) H.box(a, y, b, c, y + 0.12, d, C.rust, SOFT);
  for (const [a, b, c, d] of [[px - 0.14, pz - 0.14, qx + 0.14, pz], [px - 0.14, qz, qx + 0.14, qz + 0.14], [px - 0.14, pz, px, qz], [qx, pz, qx + 0.14, qz]]) (H.box(a, 0, b, c, 0.13, d, C.chain, { kind: "hazard", wear: 1 }), H.box(a, 2.1, b, c, 2.2, d, C.iron, { wear: 1 }));
  for (const [x, z] of [[px - 0.07, pz - 0.07], [qx + 0.07, pz - 0.07], [px - 0.07, qz + 0.07], [qx + 0.07, qz + 0.07]]) H.box(x - 0.078, 0, z - 0.078, x + 0.078, 2.24, z + 0.078, C.slate, { wear: 1 });
  for (let x = px + 0.12; x < qx; x += 0.2) for (const z of [pz - 0.07, qz + 0.07]) H.box(x - 0.012, 0.13, z - 0.012, x + 0.012, 2.1, z + 0.012, C.iron, { wear: 1, solid: false });
  for (let z = pz + 0.12; z < qz; z += 0.2) for (const x of [px - 0.07, qx + 0.07]) H.box(x - 0.012, 0.13, z - 0.012, x + 0.012, 2.1, z + 0.012, C.iron, { wear: 1, solid: false });
  for (const [a, b, c, d] of [[px, pz - 0.09, qx, pz - 0.05], [px, qz + 0.05, qx, qz + 0.09], [px - 0.09, pz, px - 0.05, qz], [qx + 0.05, pz, qx + 0.09, qz]]) H.box(a, 1.1, b, c, 1.16, d, C.iron, { wear: 1 }); // (solid: nobody climbs in)
  H.lamp(24, -3.6, -17.75, { c: C.deep, dir: [0, 1, -0.1], power: 26, reach: 11, cone: 120, fill: 0.4, face: H.box(23.5, -3.8, -17.42, 24.5, -3.62, -17.3, [1, 0.7, 0.35], { glow: 0.6, solid: false }) });
  yield;

  // ---------- the chain: a double bar on rods from the roof, links between ----------
  // (the two bars keep level beside each other, round the corners too)
  const beside = i => {
    const a = EXSOFT[Math.max(0, i - 1)], b = EXSOFT[Math.min(EXSOFT.length - 1, i + 1)], x = b[0] - a[0], z = b[2] - a[2], l = Math.hypot(x, z); // prettier-ignore
    return l < 0.01 ? [0, 0, b[1] > a[1] ? -1 : 1] : [-z / l, 0, x / l];
  };
  for (let i = 0; i < EXSOFT.length - 1; i++) {
    const a = EXSOFT[i], b = EXSOFT[i + 1], u = beside(i), v = beside(i + 1); // prettier-ignore
    for (const d of [-0.05, 0.05]) cable(H, a.map((w, j) => w + u[j] * d), b.map((w, j) => w + v[j] * d), 0, C.chain, 0.024);
  }
  for (let i = 0; i < EXPATH.length - 1; i++) {
    const a = EXPATH[i], b = EXPATH[i + 1]; // prettier-ignore
    if (a[1] > 0 && b[1] > 0) {
      const n = Math.max(1, Math.round(Math.hypot(a[0] - b[0], a[2] - b[2]) / 2.2));
      for (let j = 0; j < n; j++) { const p = a.map((v, m) => lerp(v, b[m], (j + 0.5) / n)); (H.box(p[0] - 0.016, p[1] + 0.02, p[2] - 0.016, p[0] + 0.016, X.high - 0.3, p[2] + 0.016, C.iron, SOFT), H.box(p[0] - 0.08, p[1] - 0.02, p[2] - 0.08, p[0] + 0.08, p[1] + 0.035, p[2] + 0.08, C.iron, SOFT)); } // prettier-ignore
    }
  }
  // the side track to Tamo, with its points
  const join = [...EXSOFT.mid[6]];
  for (const d of [-0.05, 0.05]) (cable(H, [join[0], join[1], join[2] + d], [EXJOIN[0], EXJOIN[1], EXJOIN[2] + d], 0, C.chain, 0.024), cable(H, [EXJOIN[0], EXJOIN[1], EXJOIN[2] + d], [14.62, 3.96, -11.6 + d], 0, C.chain, 0.024));
  H.box(16.12, 4.24, -11.75, 16.5, 4.32, -11.45, C.iron, { solid: false, wear: 1 });
  yield;
  yield* exHooks(W);

  // ---------- the taking-in counter, and behind it the counter where things are hung on the chain ----------
  exCounter(F, 17.7, -9.6, 20.7, -9.0, 1);
  exCounter(H, 17.4, -11.6, 20.9, -11.0, 1, 0.9);
  // (low rails at its ends: this side is theirs)
  for (const [x, z0, z1] of [[17.42, -10.8, -9.62], [20.98, -10.8, -9.62]]) (H.box(x - 0.03, 0.88, z0, x + 0.03, 0.94, z1, C.chain, { wear: 1 }), H.box(x - 0.025, 0, z0 + 0.4, x + 0.025, 0.88, z0 + 0.45, C.slate, { wear: 1 }), H.box(x - 0.02, 0.4, z0, x + 0.02, 0.44, z1, C.slate, { wear: 1 }));
  // her small balance, her tray of cells
  F.box(20.05, 0.96, -9.42, 20.37, 0.99, -9.2, C.iron, SOFT);
  F.box(20.2, 0.99, -9.32, 20.22, 1.3, -9.3, [0.6, 0.45, 0.2], SOFT);
  F.box(19.98, 1.28, -9.32, 20.44, 1.3, -9.3, [0.6, 0.45, 0.2], SOFT);
  for (const x of [20, 20.42]) (F.box(x - 0.003, 1.1, -9.313, x + 0.003, 1.28, -9.307, BLACK, SOFT), F.box(x - 0.08, 1.085, -9.39, x + 0.08, 1.1, -9.23, [0.6, 0.45, 0.2], SOFT));
  F.box(17.95, 0.96, -9.5, 18.3, 1.02, -9.2, [0.3, 0.33, 0.3], { solid: false, wear: 1 });
  for (let i = 0; i < 5; i++) F.box(18 + i * 0.055, 1.0, -9.45 + 0.05 * (i % 2), 18.035 + i * 0.055, 1.045, -9.33 + 0.05 * (i % 2), i % 2 ? PAL[11] : [0.3, 0.34, 0.42], i % 2 ? { glow: 0.05, solid: false, lampless: true } : SOFT);
  // what has just come in, in heaps between the two counters
  for (const [x, z, w, h, d, k] of [[17.6, -10.7, 0.5, 0.42, 0.42, 0.31], [17.66, -10.66, 0.4, 0.34, 0.36, 0.74]]) exGood(H, x, k > 0.5 ? 0.42 : 0, z, w, h, d, k, { solid: true });
  for (const [x, w, h, k] of [[17.5, 0.42, 0.24, 0.12]]) exGood(H, x, 0.9, -11.42, w, h, 0.4, k);
  yield;

  // ---------- the great balance ----------
  // (its beam, pans and the weight are movers: exHooks) a gallows of two posts and a head
  for (const x of [22.35, 25.45]) (H.box(x - 0.08, 0, -14.72, x + 0.08, 3.5, -14.56, C.slate, { wear: 1 }), H.box(x - 0.2, 0, -14.84, x + 0.2, 0.12, -14.44, C.iron, { wear: 1 }));
  H.box(22.15, 3.5, -14.76, 25.65, 3.7, -14.52, C.rust, { wear: 1, solid: false });
  H.box(23.82, 3.42, -14.7, 23.98, 3.6, -13.5, C.rust, { wear: 1, solid: false });
  H.box(23.88, 3.08, -13.62, 23.92, 3.45, -13.58, C.iron, SOFT);
  // its iron weights, on the floor beside it, and rings worn in the floor
  for (let i = 0; i < 4; i++) exWeight(H, 23.55 + (i % 2) * 0.27, 0, -14.75 + Math.floor(i / 2) * 0.25);
  H.box(21.98, 0, -14.42, 22.3, 0.5, -14.0, C.wood, { wear: 1 }); // (the block she takes the big one from)
  yield;

  // ---------- racks ----------
  const HI = [0.12, 1.02, 1.92, 2.82, 3.7];
  exRack(H, true, 15.75, -20.3, 5, 0.62, HI, 3.1, 0.38, { bay: 1.36, over: 0.7 });
  yield;
  exRack(H, true, 25.7, -20.3, 4, 0.62, HI, 8.7, 0.45, { bay: 1.36, over: 0.7 });
  yield;
  exRack(H, false, 18.35, -18.1, 3, 0.85, HI, 5.3, 0.34);
  yield;
  exRack(H, false, 29.15, -17.6, 5, 0.75, HI, 12.9, 0.46);
  yield;
  exRack(H, false, 30.93, -19.2, 6, 0.42, HI.slice(0, 4), 21.3, 0.42);
  yield;
  exRack(H, false, 15.47, -17.4, 3, 0.5, HI.slice(0, 4), 17.7, 0.5);
  yield;
  // a ladder that has always stood there
  for (const z of [-15.62, -15.22]) H.box(28.72, 0, z, 28.78, 4.1, z + 0.05, C.wood, { wear: 1, solid: false, turn: [0, 0, -0.09], pivot: [28.75, 4, z] });
  for (let i = 0; i < 11; i++) H.box(28.4 + i * 0.033, 0.3 + i * 0.34, -15.6, 28.43 + i * 0.033, 0.34 + i * 0.34, -15.2, C.wood, SOFT);

  // ---------- the trader who sells what nobody fetched: a counter by the racks, things hung over it ----------
  const T = [27.35, -13.0, 27.95, -10.5];
  H.box(T[0] + 0.05, 0, T[1] + 0.05, T[0] + 0.11, 0.9, T[3] - 0.05, C.brown, { wear: 1 });
  for (const z of [T[1] + 0.04, T[3] - 0.1]) H.box(T[0] + 0.06, 0, z, T[2] - 0.06, 0.9, z + 0.06, C.slate, { wear: 1 });
  H.box(T[0], 0.9, T[1], T[2], 0.96, T[3], C.wood, { wear: 1 });
  for (let i = 0; i < 3; i++) H.box(T[0] + 0.03, 0.12, T[1] + 0.12 + i * 0.78, T[0] + 0.05, 0.82, T[1] + 0.82 + i * 0.78, [C.rust, [0.24, 0.3, 0.31], C.brown][i], { wear: 1, solid: false });
  for (const z of [T[1] + 0.02, T[3] - 0.08]) H.box(T[2] - 0.08, 0.96, z, T[2] - 0.02, 2.5, z + 0.06, C.slate, { wear: 1 });
  H.box(T[2] - 0.08, 2.44, T[1] + 0.08, T[2] - 0.02, 2.5, T[3] - 0.08, C.slate, SOFT);
  for (let i = 0; i < 6; i++) if (typeof tamoThing === "function") tamoThing(H, [T[2] - 0.05, 2.44, T[1] + 0.35 + i * 0.37], [2, 8, 11, 3, 9, 6][i], 0.06 + 0.08 * hash(i * 3.1), i * 2.7 + 1);
  for (let i = 0; i < 5; i++) if (i !== 2 && i !== 4) exGood(H, T[0] + 0.12, 0.96, T[1] + 0.12 + i * 0.49, 0.3, 0.08 + 0.12 * hash(i * 1.7), 0.24, hash(i * 9.1 + 4));
  yield;

  // ---------- the mender's bench, where he can see the whole hall ----------
  exCounter(F, 28.2, -9.3, 30.7, -8.72, -1);
  const back = wallFace(F, "S", -7.9);
  back(28.3, 1.15, 0.06, 30.6, 2.05, 0.09, [0.24, 0.19, 0.16], { solid: false, wear: 1 });
  for (let i = 0; i < 9; i++) (back(28.45 + i * 0.24, 1.9, 0.09, 28.47 + i * 0.24, 1.93, 0.14, C.iron, SOFT), back(28.43 + i * 0.24, 1.9 - 0.18 - 0.32 * hash(i * 2.3), 0.095, 28.47 + i * 0.24 + 0.05 * hash(i), 1.9, 0.125, i % 3 ? [0.4, 0.38, 0.4] : C.wood, SOFT));
  for (const [x, k] of [[28.35, 0.17], [30.2, 0.62]]) exGood(F, x, 0.96, -9.2, 0.34, 0.22, 0.3, k);
  F.box(29.2, 0.96, -9.1, 29.75, 0.985, -8.8, [0.42, 0.4, 0.42], { wear: 1, solid: false }); // (the plate he beats flat)
  exGood(F, 30.75, 0, -8.6, 0.5, 0.5, 0.45, 0.4, { solid: true });

  // ---------- where you wait: a long bench under the counters, crates, somebody's cup ----------
  F.box(16.05, 0.42, -6.86, 18.5, 0.47, -6.5, C.wood, { wear: 1 });
  for (const x of [16.2, 17.3, 18.3]) F.box(x, 0, -6.8, x + 0.07, 0.42, -6.56, C.slate, { wear: 1 });
  for (const [x, z, w, h, d, k] of [[20.76, -9.5, 0.46, 0.55, 0.5, 0.22], [20.8, -9.46, 0.38, 0.34, 0.4, 0.63], [26.45, -7.6, 0.5, 0.6, 0.6, 0.44], [19.3, -6.6, 0.55, 0.5, 0.4, 0.05]]) exGood(F, x, k === 0.63 ? 0.55 : 0, z, w, h, d, k, { solid: true });
  H.box(26, 0, -19.3, 26.9, 0.72, -18.75, C.rust, { wear: 1 }); // (where Tamsin sets down what she brings)
  for (const y of [0.1, 0.56]) H.box(25.99, y, -19.31, 26.91, y + 0.05, -18.74, C.iron, { solid: false, wear: 1 });
  yield;

  // ---------- light: amber pools, and two cold lamps far up ----------
  exLamp(F, 24.1, 2.2, -7.9, X.low, { power: 9, fill: 0.5 });
  exLamp(F, 19.3, 2.05, -9.05, X.low, { power: 8, reach: 6, c: [1, 0.78, 0.45], fill: 0.5 });
  exLamp(F, 29.4, 2.1, -8.9, X.low, { power: 6.5, reach: 6, fill: 0.5 });
  exLamp(H, 19.2, 2.75, -11.75, X.high, { power: 8, reach: 6.5, fill: 0.5 });
  exLamp(H, 23.9, 3.95, -12.6, X.high, { power: 15, reach: 9.5, fill: 0.4, c: [1, 0.76, 0.44] });
  exLamp(H, 28.25, 2.7, -11.8, X.high, { power: 7.5, reach: 6, fill: 0.55, c: [1, 0.72, 0.36] });
  exLamp(H, 17.5, 3.4, -15.8, X.high, { power: 9, reach: 8, c: C.deep, fail: "stutter", failing: 0.3 });
  exLamp(H, 27.2, 3.6, -17, X.high, { power: 14, reach: 9, c: C.deep });
  for (const [side, line, u] of [["N", X.z0, 24]]) wallLamp(wallFace(H, side, line), u, 5.1, { size: 2.2, c: C.cold, power: 13, reach: 11, fill: 0.5, glow: 0.4, shadow: false });
  yield;
  // what many feet and hands have done to it
  footDirt(F, 24, -6, 24, -9.8, 0, 9);
  footDirt(F, 23, -7.6, 16, -7.7, 0, 12);
  footDirt(H, 21.8, -10.4, 21.6, -16.6, 0, 10);
  footDirt(H, 26.3, -16.6, 26.3, -10.2, 0, 10);
  pipe(H, [X.x0 + 0.3, 5.5, -20.15], [X.x1 - 0.2, 5.5, -20.15], 0.12, C.rust, { joints: 2.6 });
  pipe(F, [X.x0 + 0.1, 2.44, -6.32], [26.9, 2.44, -6.32], 0.05, [0.3, 0.24, 0.2], { joints: 2.2 });
  void s;
  yield;

  // ---------- what is seen from where ----------
  const way = (a, b, box) => (W.portals.push({ rooms: [a, b], box }), a.sees.includes(b) || a.sees.push(b), b.sees.includes(a) || b.sees.push(a));
  way(P, F, [16, 0, -6.15, 26.2, 2.56, -5.75]);
  way(F, H, [X.x0, 0, X.zm - 0.05, X.x1, X.low, X.zm + 0.05]);
  way(F, W.pawn, [14.95, 0, X.gate[0], 15.45, 2.3, X.gate[1]]);
  if (W.pawnup) way(H, W.pawnup, [14.95, 3.62, -12.1, 15.45, 4.82, -11.1]);
  yield* exFront(W);
}
// the face it shows the plaza: one long hood with a row of lamps, posts painted like the chain, shutters half down, and over it the great scales
function* exFront(W) {
  const P = W.plaza, C = EXC, X = EX, put = wallFace(P, "N", -5.8), a = 15.7, b = 26.55; // prettier-ignore
  for (const [u, v] of [[a, 16], [18.6, 19.2], [21.4, 22], [26.2, b]]) {
    put(u, 0, 0.004, v, 2.74, 0.16, C.chain, { wear: 1 });
    put(u + 0.06, 0.14, 0.16, v - 0.06, 2.5, 0.185, C.rust, { wear: 1, solid: false });
    put(u - 0.03, 0, 0.004, v + 0.03, 0.12, 0.2, C.iron, { wear: 1, solid: false });
  }
  for (const [u, v] of X.stalls) {
    put(u, 0, 0.004, v, 0.89, 0.08, C.brown, { wear: 1, solid: false });
    for (let i = 0; i < 3; i++) put(lerp(u, v, i / 3) + 0.05, 0.14, 0.08, lerp(u, v, (i + 1) / 3) - 0.05, 0.8, 0.095, [C.rust, [0.26, 0.29, 0.28], C.rust][i], { wear: 1, solid: false });
    // its shutter, rolled up most of the way
    for (let i = 0; i < (u < 18 ? 5 : 2); i++) put(u + 0.01, 2.38 - i * 0.11, -0.12, v - 0.01, 2.48 - i * 0.11, -0.08, [0.36, 0.32, 0.31].map(c => c * (0.85 + 0.25 * hash(i + u))), { wear: 1, solid: false });
  }
  put(a - 0.02, 2.58, 0.006, b + 0.02, 2.8, 0.24, C.slate, { wear: 1, solid: false });
  put(a - 0.12, 2.8, 0.003, b + 0.12, 2.85, 1.15, C.rust, { wear: 1, solid: false });
  put(a - 0.12, 2.66, 1.12, b + 0.12, 2.86, 1.17, C.chain, { wear: 1, solid: false });
  for (const u of [a, 18.9, 21.7, b]) put(u - 0.03, 2.62, 0.2, u + 0.03, 2.8, 1.12, C.slate, SOFT);
  const bulbs = [];
  for (let i = 0; i < 11; i++) {
    const u = a + 0.45 + i * 1.0, dead = i === 2 || i === 7; // prettier-ignore
    put(u - 0.05, 2.7, 0.96, u + 0.05, 2.8, 1.06, C.iron, SOFT);
    const f = put(u - 0.06, 2.6, 0.95, u + 0.06, 2.7, 1.07, dead ? [0.25, 0.22, 0.2] : [1, 0.76, 0.42], dead ? SOFT : { glow: 0.5, solid: false });
    if (!dead) bulbs.push([u, f]);
  }
  const mine = (lo, hi) => bulbs.filter(q => q[0] >= lo && q[0] < hi).map(q => q[1]);
  for (const [u, lo, hi, power] of [[18.4, 15, 20.3, 9], [23.6, 20.3, 27, 13]]) { const f = mine(lo, hi); P.lamp(u, 2.56, -4.8, { c: EXC.lamp, dir: [0, -1, 0.12], power, reach: 7, cone: 165, fill: 0.45, face: f[0], faces: f.slice(1), shadow: u > 20 }); } // prettier-ignore
  yield;
  // things that would not fit inside
  for (const [x, z, w, h, d, k] of [[15.75, -5.5, 0.6, 0.6, 0.5, 0.21], [15.8, -5.46, 0.5, 0.45, 0.42, 0.83], [18.65, -5.5, 0.5, 0.42, 0.45, 0.47]]) exGood(P, x, k === 0.83 ? 0.6 : 0, z, w, h, d, k, { solid: true });
  footDirt(P, 24, -5.4, 25, 1, 0, 14);
  // the scales over the door: an arm out of the gallery's edge, a beam four metres long, two pans. No word needed
  const x = 24.1, z = -5.12, y = 5.2; // prettier-ignore
  const M = W.rooms.mid;
  M.box(x - 0.09, 3.0, -5.7, x + 0.09, 3.2, z + 0.09, C.slate, { wear: 1, solid: false });
  M.box(x - 0.07, 3.2, z - 0.07, x + 0.07, y + 0.1, z + 0.07, C.slate, { wear: 1, solid: false });
  M.box(x - 0.14, y - 0.02, z - 0.12, x + 0.14, y + 0.22, z + 0.12, C.chain, { wear: 1, solid: false });
  const beam = new Mover("exsign", M, [x, y + 0.1, z + 0.17]);
  beam.box(-2.05, -0.075, -0.05, 2.05, 0.075, 0.05, [0.8, 0.55, 0.26], { wear: 0.8, solid: false });
  beam.box(-0.16, -0.13, -0.05, 0.16, 0.13, 0.05, [0.8, 0.55, 0.26], { wear: 0.8, solid: false });
  beam.mat = new Float32Array(16);
  const pans = [-1, 1].map(i => {
    const m = new Mover("exsignpan" + i, M, [x + i * 2, y, z + 0.17]);
    for (const q of [-0.5, 0.5]) m.box(-0.012, -1.32, -0.012, 0.012, 0, 0.012, C.iron, { solid: false, turn: [0, 0, q * 0.74], pivot: [0, 0, 0] });
    disc((...q) => m.box(...q), 0, 0, 0.56, -1.3, -1.24, [0.78, 0.5, 0.24], { wear: 1, rim: 0.7 });
    if (i < 0) (m.box(-0.26, -1.24, -0.2, 0.2, -0.94, 0.2, EXGOODS[0], { wear: 1, solid: false }), m.box(-0.18, -0.94, -0.14, 0.1, -0.74, 0.14, EXGOODS[2], { wear: 1, solid: false }));
    else for (let j = 0; j < 3; j++) m.box(-0.3 + j * 0.2, -1.24, -0.1 + 0.05 * j, -0.14 + j * 0.2, -1.02 + 0.06 * (j % 2), 0.08 + 0.05 * j, C.iron, { wear: 1, solid: false });
    m.solo = true;
    return m;
  });
  M.lamp(x, 3.55, z + 0.75, { c: EXC.deep, dir: [0, 1, -0.25], power: 22, reach: 6, cone: 160, fill: 0.6, shadow: false, face: M.box(x - 0.5, 3.34, z + 0.62, x + 0.5, 3.42, z + 0.72, [1, 0.72, 0.4], { glow: 0.5, solid: false }) });
  M.box(x - 0.5, 3.28, z + 0.05, x + 0.5, 3.34, z + 0.74, C.iron, SOFT);
  M.box(x - 0.04, 3.2, z, x + 0.04, 3.28, z + 0.5, C.iron, SOFT);
  let t = 2;
  const set = dt => {
    const w = 0.075 * Math.sin((t += dt) * 0.55) + 0.05;
    exMat(beam, [x, y + 0.1, z + 0.17], 0, 0, w);
    pans.forEach((m, j) => { const i = j ? 1 : -1; ((m.at[0] = x + i * 2 * Math.cos(w)), (m.at[1] = y + 0.06 + i * 2 * Math.sin(w))); }); // prettier-ignore
  };
  set(0);
  W.movers.push(beam, ...pans);
  W.ticks.push(set);
  yield;
}
// ---------- what moves: the hooks of the chain, the great balance, the second gate ----------
// kinds of load, each hung from 0 down: a crate in a sling, a sack, a drum, a bundle of pipe, a wire basket of tins
const EXLOADS = [
  (b, c) => (b(-0.012, -0.36, -0.2, 0.012, 0, 0.2, EXC.iron), b(-0.3, -0.86, -0.22, 0.3, -0.36, 0.22, c), b(-0.31, -0.48, -0.23, 0.31, -0.44, 0.23, EXC.iron), b(-0.31, -0.78, -0.23, 0.31, -0.74, 0.23, EXC.iron)),
  b => (b(-0.03, -0.3, -0.03, 0.03, 0, 0.03, [0.3, 0.25, 0.18], "cloth"), b(-0.16, -0.5, -0.14, 0.16, -0.28, 0.14, [0.4, 0.34, 0.23], "cloth"), b(-0.24, -0.95, -0.2, 0.24, -0.48, 0.2, [0.38, 0.32, 0.22], "cloth")),
  (b, c) => (b(-0.012, -0.3, -0.17, 0.012, 0, 0.17, EXC.iron), b(-0.2, -0.88, -0.2, 0.2, -0.3, 0.2, c), b(-0.215, -0.5, -0.215, 0.215, -0.46, 0.215, EXC.iron), b(-0.215, -0.74, -0.215, 0.215, -0.7, 0.215, EXC.iron)),
  b => [-0.09, 0, 0.09].forEach((z, i) => (b(-0.55, -0.52 - (i % 2) * 0.09, z - 0.04, 0.5 + 0.08 * i, -0.44 - (i % 2) * 0.09, z + 0.04, [0.42, 0.36, 0.33]), i || (b(-0.3, -0.62, -0.14, -0.27, 0, 0.14, EXC.iron), b(0.27, -0.62, -0.14, 0.3, 0, 0.14, EXC.iron)))),
  (b, c) => (b(-0.012, -0.34, -0.18, 0.012, 0, 0.18, EXC.iron), b(-0.28, -0.7, -0.2, 0.28, -0.67, 0.2, EXC.iron), b(-0.28, -0.42, -0.2, 0.28, -0.4, -0.18, EXC.iron), b(-0.28, -0.42, 0.18, 0.28, -0.4, 0.2, EXC.iron), b(-0.28, -0.67, -0.2, -0.26, -0.34, 0.2, EXC.iron), b(0.26, -0.67, -0.2, 0.28, -0.34, 0.2, EXC.iron), [0, 1, 2, 3].forEach(i => b(-0.23 + i * 0.12, -0.67, -0.12, -0.14 + i * 0.12, -0.5 + 0.05 * (i % 2), 0.1, i % 2 ? c : [0.46, 0.42, 0.36]))),
]; // prettier-ignore
const EXPARCEL = [0.44, 0.34, 0.2]; // the packets the hanging man ties: all the same, so you see where they go
function* exHooks(W) {
  const H = W.exhall, n = Math.round(EXLINE.len / EXLINE.gap), step = EXLINE.len / n; // prettier-ignore
  H.hooks = [];
  for (let i = 0; i < n; i++) {
    const m = new Mover("exhook" + i, H, [0, -4, 0]), free = i % 4 === 2, bare = i % 9 === 4, k = hash(i * 4.3 + 1); // prettier-ignore
    const b = (x0, y0, z0, x1, y1, z1, c, kind = "steel") => m.box(x0, y0 - 0.05, z0, x1, y1 - 0.05, z1, c, { kind, solid: false, wear: 1 });
    b(-0.07, 0.03, -0.075, 0.07, 0.12, 0.075, EXC.iron);
    b(-0.014, -0.02, -0.014, 0.014, 0.05, 0.014, EXC.iron);
    for (const x of [-0.42, -0.3, -0.18, 0.18, 0.3, 0.42]) b(x - 0.045, 0.03, -0.018, x + 0.045, 0.07, 0.018, [0.5, 0.42, 0.34]);
    if (!free && !bare) EXLOADS[Math.floor(k * 4.99)](b, EXGOODS[Math.floor(k * 61) % EXGOODS.length]);
    m.mat = new Float32Array(16);
    m.solo = true;
    const h = { m, s: i * step, i, free, load: null, yaw: 0, p: [0, 0, 0] };
    if (free) {
      const q = (h.load = new Mover("exload" + i, H, [0, -4, 0]));
      exParcel((...v) => q.box(...v), 0);
      q.mat = new Float32Array(16);
      q.solo = true;
      q.hidden = h.s < 34;
      W.movers.push(q);
    }
    H.hooks.push(h);
    W.movers.push(m);
    if (i % 6 === 5) yield;
  }
  // the great balance: a beam that tips, two pans on chains, a crate on one, the iron weight that comes and goes on the other
  const at = [23.9, 3.06, -13.6], beam = new Mover("exbeam", H, at), brass = [0.62, 0.42, 0.2]; // prettier-ignore
  beam.box(-1.12, -0.05, -0.045, 1.12, 0.05, 0.045, brass, { wear: 1, solid: false });
  beam.box(-0.13, -0.11, -0.055, 0.13, 0.11, 0.055, brass, { wear: 1, solid: false });
  beam.box(-0.012, 0.1, -0.012, 0.012, 0.5, 0.012, C_(brass), { wear: 1, solid: false }); // (its needle)
  beam.mat = new Float32Array(16);
  const pans = [-1, 1].map(i => {
    const m = new Mover("expan" + i, H, [at[0] + i * 1.06, at[1], at[2]]);
    for (const [x, z] of [[-0.36, -0.36], [0.36, -0.36], [-0.36, 0.36], [0.36, 0.36]]) cable(m, [x * 0.08, -0.06, z * 0.08], [x, -2.57, z], 0, EXC.iron, 0.011);
    disc((...q) => m.box(...q), 0, 0, 0.47, -2.63, -2.57, brass, { wear: 1, rim: 0.7 });
    if (i > 0) exGood(m, -0.3, -2.57, -0.26, 0.6, 0.52, 0.52, 0.402);
    m.solo = true;
    return m;
  });
  Object.assign(H, { beam, pans, beamAt: at });
  W.movers.push(beam, ...pans);
  // (two dumb blocks, so that nobody walks through the pans)
  for (const i of [-1, 1]) H.box(at[0] + i * 1.06 - 0.3, 0, at[2] - 0.3, at[0] + i * 1.06 + 0.3, 0.09, at[2] + 0.3, [0.2, 0.18, 0.18], { wear: 1 });
  yield;
  // the gate to Tamo's counter on this side: it does what the one in his door does
  const g = new Mover("exgate", W.exfront, [15.32, 0, (EX.gate[0] + EX.gate[1]) / 2]);
  for (let z = -0.6; z < 0.6; z += 0.1) g.box(-0.012, 0.02, z, 0.012, 2.28, z + 0.022, [0.42, 0.36, 0.3], { wear: 1 });
  for (const y of [0.02, 0.75, 1.5, 2.22]) g.box(-0.018, y, -0.6, 0.018, y + 0.05, 0.6, [0.34, 0.3, 0.3], { wear: 1, solid: false });
  Object.assign(g, { shut: g.at[2], axis: 2, wide: 1.22, half: 0.8, rate: 2.6, open: 1, want: 1 });
  g.at[2] = g.shut + g.wide;
  g.tick = dt => (g.open !== g.want || g.speed) && doorTick(g, dt);
  W.movers.push(g);
  // the hand cart: its handle is at 0, the front ahead (x); it goes where its man goes
  const cart = (H.cart = new Mover("excart", H, [22, 0, -16]));
  cart.box(0.12, 0.2, -0.29, 1.0, 0.25, 0.29, EXC.wood, { wear: 1, solid: false });
  for (const z of [-0.29, 0.26]) (cart.box(0.12, 0.25, z, 0.16, 0.98, z + 0.03, EXC.iron, { wear: 1, solid: false }), cart.box(-0.02, 0.95, z, 0.16, 0.98, z + 0.03, EXC.iron, { wear: 1, solid: false }));
  cart.box(-0.02, 0.945, -0.29, 0.012, 0.985, 0.29, EXC.wood, { wear: 1, solid: false });
  for (const [x, z] of [[0.24, -0.33], [0.24, 0.27], [0.86, -0.33], [0.86, 0.27]]) (cart.box(x - 0.09, 0.035, z, x + 0.09, 0.165, z + 0.06, [0.12, 0.11, 0.12], { kind: "rubber", solid: false }), cart.box(x - 0.065, 0.01, z + 0.002, x + 0.065, 0.19, z + 0.058, [0.12, 0.11, 0.12], { kind: "rubber", solid: false }));
  exGood(cart, 0.2, 0.25, -0.25, 0.42, 0.4, 0.5, 0.601);
  exGood(cart, 0.64, 0.25, -0.22, 0.32, 0.3, 0.42, 0.33);
  exGood(cart, 0.3, 0.65, -0.18, 0.4, 0.2, 0.36, 0.7);
  cart.mat = new Float32Array(16);
  cart.solo = true;
  W.movers.push(cart);
  exMove(H, 0);
}
// an iron weight with a ring, on the floor at (x, z)
function exWeight(r, x, y, z) {
  r.box(x - 0.1, y, z - 0.09, x + 0.1, y + 0.15, z + 0.09, EXC.iron, { wear: 1, solid: false });
  r.box(x - 0.06, y + 0.15, z - 0.014, x + 0.06, y + 0.21, z + 0.014, EXC.iron, { wear: 1, solid: false });
}
const C_ = c => c.map(v => v * 1.15);
// a tied packet hung from (0, y, 0)
function exParcel(box, y) {
  box(-0.006, y - 0.24, -0.006, 0.006, y, 0.006, [0.5, 0.42, 0.28], { kind: "cloth", solid: false });
  box(-0.17, y - 0.46, -0.12, 0.17, y - 0.23, 0.12, EXPARCEL, { kind: "cloth", solid: false, wear: 1 });
  box(-0.174, y - 0.464, -0.014, 0.174, y - 0.226, 0.014, [0.24, 0.2, 0.16], { solid: false });
  box(-0.014, y - 0.464, -0.124, 0.014, y - 0.226, 0.124, [0.24, 0.2, 0.16], { solid: false });
}
// put mover m at p, turned (as quatTurn does it). It makes no garbage: sixty hooks ask for it every frame
function exMat(m, p, yaw, rx = 0, rz = 0) {
  const a = Math.sin(rx / 2), b = Math.cos(rx / 2), c = Math.sin(yaw / 2), d = Math.cos(yaw / 2), e = Math.sin(rz / 2), f = Math.cos(rz / 2), t = m.mat; // prettier-ignore
  const x = a * d * f - b * c * e, y = b * c * f + a * d * e, z = b * d * e - a * c * f, w = b * d * f + a * c * e; // prettier-ignore
  ((t[0] = 1 - 2 * (y * y + z * z)), (t[1] = 2 * (x * y + w * z)), (t[2] = 2 * (x * z - w * y)));
  ((t[4] = 2 * (x * y - w * z)), (t[5] = 1 - 2 * (x * x + z * z)), (t[6] = 2 * (y * z + w * x)));
  ((t[8] = 2 * (x * z + w * y)), (t[9] = 2 * (y * z - w * x)), (t[10] = 1 - 2 * (x * x + y * y)));
  for (let i = 0; i < 3; i++) t[12 + i] = m.at[i] = p[i];
  t[15] = 1;
}
const EXLOWP = [0, 0, 0], EXLOW = p => ((EXLOWP[0] = p[0]), (EXLOWP[1] = p[1] - 0.06), (EXLOWP[2] = p[2]), EXLOWP); // prettier-ignore
// every hook where the chain has it now, and the balance where it hangs
function exMove(H, dt) {
  const X = EXCHANGE;
  X.t = (X.t || 0) + dt;
  for (const h of H.hooks) {
    const yaw = exAlong(X.s + h.s, h.p), low = h.p[1] < -1.6; // prettier-ignore
    h.m.hidden = low;
    if (low) { if (h.load) h.load.hidden = h.off = true; continue; } // prettier-ignore
    if (yaw !== null) h.yaw += turnTo(h.yaw, yaw) * (dt ? Math.min(1, dt * 1.8) : 1);
    const sway = Math.min(1, X.v * 3) * 0.035;
    exMat(h.m, h.p, -h.yaw, sway * Math.sin(X.t * 1.7 + h.i), sway * Math.sin(X.t * 2.1 + h.i * 2.1));
    if (h.load) {
      h.off = false; // (what went down stays down: they come up empty)
      if (!h.load.hidden) exMat(h.load, EXLOW(h.p), -h.yaw, sway * Math.sin(X.t * 1.7 + h.i), sway * Math.sin(X.t * 2.1 + h.i * 2.1));
    }
  }
  // (it swings a little past, and comes to rest)
  X.tiltV += ((X.tiltTo - X.tilt) * 5 - X.tiltV * 1.5) * dt;
  X.tilt += X.tiltV * dt;
  const a = H.beamAt;
  exMat(H.beam, a, 0, 0, -X.tilt);
  H.pans.forEach((m, j) => { const i = j ? 1 : -1; ((m.at[0] = a[0] + i * 1.06 * Math.cos(X.tilt)), (m.at[1] = a[1] - i * 1.06 * Math.sin(X.tilt))); }); // prettier-ignore
}

// ---------- its people, and what they do. Each loop ends where it began: nothing is picked up that was not put down ----------
Object.assign(HOLDS, {
  exlamp: { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.6, grip: "pinch" },
  exiron: { at: [0.0032, 0.1, 0.031], y: [0, 0, -1], z: [0, 1, 0], curl: 0.7, grip: "pinch" },
  exparcel: { at: [0, 0.075, 0.018], y: [0, 0, 1], z: [0, 1, 0], curl: 0.2, grip: "palm" },
  excrate: { at: [0, 0.075, 0.018], y: [0, 0, 1], z: [0, 1, 0], curl: 0.2, grip: "palm" },
});
Object.assign(ITEM_SHAPES, {
  // a hand lamp, its ring at 0, its foot 0.27 under it
  exlamp: m => {
    m.box(-0.045, -0.012, -0.006, 0.045, 0.006, 0.006, EXC.iron);
    for (const x of [-0.045, 0.037]) m.box(x, -0.07, -0.005, x + 0.008, -0.004, 0.005, EXC.iron);
    m.box(-0.05, -0.1, -0.05, 0.05, -0.065, 0.05, [0.6, 0.42, 0.2]);
    m.box(-0.042, -0.21, -0.042, 0.042, -0.1, 0.042, [0.5, 0.46, 0.34], { kind: "glass" });
    m.box(-0.012, -0.19, -0.012, 0.012, -0.12, 0.012, [1, 0.7, 0.35], { glow: 0.1, lampless: true });
    m.box(-0.06, -0.27, -0.06, 0.06, -0.21, 0.06, [0.6, 0.42, 0.2]);
  },
  // an iron weight, its ring at 0, its foot 0.24 under it
  exiron: m => {
    m.box(-0.05, -0.014, -0.01, 0.05, 0.008, 0.01, EXC.iron);
    for (const x of [-0.05, 0.036]) m.box(x, -0.06, -0.01, x + 0.014, 0, 0.01, EXC.iron);
    m.box(-0.12, -0.24, -0.1, 0.12, -0.05, 0.1, [0.34, 0.31, 0.33]);
    m.box(-0.124, -0.16, -0.104, 0.124, -0.13, 0.104, [0.5, 0.3, 0.16]);
  },
  // the tied packet, its foot at 0
  exparcel: m => exParcel((a, b, c, d, e, f, col, o) => m.box(a, b + 0.464, c, d, e + 0.464, f, col, o), 0),
  // a flat box of goods, its foot at 0
  excrate: m => {
    m.box(-0.2, 0, -0.15, 0.2, 0.2, 0.15, [0.4, 0.29, 0.18]);
    for (const y of [0.03, 0.14]) m.box(-0.205, y, -0.155, 0.205, y + 0.03, 0.155, EXC.iron);
    m.box(-0.15, 0.2, -0.1, 0.16, 0.225, 0.11, [0.3, 0.33, 0.27], { kind: "cloth" });
  },
  extray: m => {
    m.box(-0.2, 0, -0.15, 0.2, 0.02, 0.15, [0.36, 0.34, 0.33]);
    for (const [a, b, c, d] of [[-0.2, -0.15, 0.2, -0.13], [-0.2, 0.13, 0.2, 0.15], [-0.2, -0.13, -0.18, 0.13], [0.18, -0.13, 0.2, 0.13]]) m.box(a, 0.02, b, c, 0.09, d, [0.36, 0.34, 0.33]);
    for (let i = 0; i < 6; i++) m.box(-0.15 + (i % 3) * 0.1, 0.02, -0.09 + (i > 2 ? 0.1 : 0), -0.08 + (i % 3) * 0.1, 0.1 + 0.03 * (i % 2), -0.02 + (i > 2 ? 0.1 : 0), EXGOODS[i]);
  },
});
HOLDS.extray = HOLDS.excrate;
Object.assign(FOLK, {
  sunna: { voice: "woman", name: "Taking-in clerk", look: { h: 1.7, fat: 0.2, broad: 0.98, fem: true, build: 1, skin: 13, hair: [0.42, 0.4, 0.38], style: "bun", chin: "strong", nose: "straight", top: "apron", suit: DYE.umber, patch: DYE.sand, under: DYE.bone, dark: DYE.ink, side: 1, pushed: true }, lines: ["Selling? Lay it here. We weigh it, we pay.", "Guns are Tamo's. Left, through the gate."] },
  tobb: { voice: "mid", name: "Seller", look: { h: 1.76, fat: -0.7, broad: 0.94, build: 0, skin: 3, hair: [0.17, 0.13, 0.12], style: "short", chin: "long", nose: "hooked", gaunt: 0.6, stubble: 0.5, top: "coat", suit: DYE.slate, patch: DYE.mud, under: DYE.ash, dark: DYE.ink, side: -1 }, lines: ["It was my mother's. It still burns."] },
  edda: { voice: "old", name: "Next in line", look: { h: 1.6, fat: 0.4, broad: 0.9, fem: true, skin: 4, hair: [0.55, 0.52, 0.48], style: "bob", chin: "round", nose: "broad", old: true, top: "wrap", suit: DYE.moss, patch: DYE.ash, under: DYE.umber, dark: DYE.mud, side: 1, scarf: DYE.rust }, lines: ["I'm after him. You're after me.", "Everything ends up here. Me too."] },
  dag: { voice: "deep", name: "Hook man", look: { h: 1.84, fat: 0.1, broad: 1.12, build: 2, skin: 12, hair: [0.13, 0.1, 0.1], style: "buzz", chin: "square", nose: "broken", beard: "short", top: "vest", suit: DYE.mud, under: DYE.sand, patch: DYE.rust, dark: DYE.ink, side: 1, pushed: true, strap: true, glove: "open" }, lines: ["It goes round, down to the store, and one day up again.", "If it stops, we all stop."] },
  orsa: { voice: "low", name: "Weigher", look: { h: 1.73, fat: 0.5, broad: 1.06, fem: true, build: 2, skin: 3, hair: [0.13, 0.1, 0.1], style: "short", chin: "strong", nose: "broad", top: "overall", suit: DYE.teal, patch: DYE.rust, dark: DYE.ink, side: -1, pushed: true, knees: true }, lines: ["The scale doesn't know you. That's why they trust it."] },
  bodo: { voice: "deep", name: "Crate's owner", look: { h: 1.79, fat: 0.7, broad: 1.02, build: 1, skin: 2, hair: [0.5, 0.47, 0.43], style: "monk", chin: "round", nose: "small", belly: 1, top: "jacket", suit: DYE.rust, patch: DYE.mud, under: DYE.bone, dark: DYE.umber, side: 1 }, lines: ["It was ninety when I packed it."] },
  kest: { voice: "mid", name: "Porter", look: { h: 1.77, fat: -0.2, broad: 1.06, build: 2, skin: 13, hair: [0.13, 0.1, 0.1], style: "short", chin: "strong", nose: "straight", stubble: 0.4, top: "overall", suit: DYE.sand, patch: DYE.slate, dark: DYE.ink, side: 1, pushed: true, knees: true, hat: "knit", cap: DYE.moss }, lines: ["Mind the wheels.", "In full, out empty. Lately the other way round."] },
  veya: { voice: "woman", name: "Trader", look: { h: 1.71, fat: -0.2, broad: 0.96, fem: true, skin: 12, hair: [0.3, 0.17, 0.1], style: "ponytail", chin: "pointed", nose: "straight", top: "vest", suit: DYE.plum, under: DYE.ash, patch: DYE.rust, dark: DYE.ink, side: -1, pushed: true, goggles: true }, lines: ["What nobody fetched, I sell.", "A gun? Not here. Tamo keeps them behind his wire."] },
  ness: { voice: "high", name: "Buyer", look: { h: 1.68, fat: -0.5, broad: 0.93, build: 0, skin: 4, hair: [0.17, 0.13, 0.12], style: "long", chin: "round", nose: "small", top: "jersey", suit: DYE.ash, patch: DYE.teal, dark: DYE.mud, side: 1 }, lines: ["It's dark where I sleep."] },
  lorn: { voice: "old", name: "Asleep", look: { h: 1.72, fat: -0.4, broad: 0.95, build: 0, skin: 12, hair: [0.6, 0.58, 0.55], style: "short", chin: "long", nose: "hooked", old: true, gaunt: 0.5, beard: "short", top: "coat", suit: DYE.mud, patch: DYE.ash, dark: DYE.ink, side: 1, hoodDown: true, cap: DYE.umber }, lines: ["...is it my turn?"] },
}); // prettier-ignore
// may somebody round you make small talk now? Never while a person of the story speaks or is about to, or while you are in a talk; and only one line in a while
const EXSTORY = ["tamo", "man", "sethe", "bren", "mott", "hale"];
function exHush(p) {
  if (TALK.on || TRADE.on || EXCHANGE.talk > 0 || hudSpeaking(p, 9)) return true;
  if (typeof TAMO === "object" && TAMO.shop && (TAMO.on || TAMO.step || TAMO.find || TAMO.quake) && len2(BODY.x - 12, BODY.z + 8) < 9) return true;
  if (HUD.bubbles.some(b => !b.gone && EXSTORY.includes(b.person.id))) return true;
  if (EXSTORY.some(id => { const q = PEOPLE.find(r => r.id === id); return q && q !== p && !q.hidden && id !== "tamo" && len2(q.pos[0] - BODY.x, q.pos[2] - BODY.z) < 3.4; })) return true; // prettier-ignore
  EXCHANGE.talk = 7;
  return false;
}
// a list of steps whose small talk waits for the story
const exQuiet = steps => steps.map(s => (s[0] === "say" ? ["call", p => exHush(p) || STEPS.say(p, { fresh: true, t: 9 }, s[1], s[2])] : s[0] === "all" ? ["all", ...exQuiet(s.slice(1))] : s));
const EXPAN = { F: { p: [22.84, 0.66, -13.6], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }, m: { room: null } }; // (the pan the weight stands on, as a thing other things can lie on)
const exHooked = x => EXCHANGE.room && EXCHANGE.room.hooks.find(h => h.load && h.load.hidden && !h.off && h.p[1] < 2.5 && h.p[1] > 1 && Math.abs(h.p[0] - x) < 0.16);
function exchangeLife() {
  const N = -Math.PI / 2, So = Math.PI / 2, We = Math.PI, down = [0, -1, 0]; // prettier-ignore
  const person = (id, x, z, yaw, o = {}) => ({ id, ...FOLK[id], x, z, yaw, ...o }),
    face = id => () => PEOPLE.find(p => p.id === id).neck.p,
    bend = v => ["set", "leanWant", v],
    rest = (dur = 0.7) => ["all", ["rest", 0, dur], ["rest", 1, dur]],
    folded = [["hold", 1, [0.078, 0.145, 0.262], [1, 0.25, -0.1], [0, 0, -1], 0.7, 0.3], ["hold", 0, [-0.085, 0.08, 0.27], [-1, 0.2, -0.1], [0, 0, -1], 0.7, 0.3]],
    hips = [["hold", 0, [0.23, 0, 0.03], [-0.35, -0.5, 0.8], [-1, 0, 0], 0.7, 0.35], ["hold", 1, [-0.23, 0, 0.03], [0.35, -0.5, 0.8], [1, 0, 0], 0.7, 0.35]],
    show = ["hold", 1, [-0.06, 0.2, 0.36], [0.2, 0, 1], down, 0.7, 0.6], // (a thing by its ring, before the chest)
    call = f => ["call", f];
  // ---------- the taking-in counter: he lays his mother's lamp down, she holds it to the light, shakes her head, and he takes it back ----------
  const L = [19.2, 0.96 + 0.27, -9.24],
    tobb = [
      ["look", face("sunna")], ["wait", 2.2], ["look", L], bend(0.12), ["put", 1, "motherlamp", L, 0, 0.9], ["sfx", "cell", 0.3, L], ["signal", "exlaid"], ["hold", 1, [-0.2, 0.12, 0.3], [0.1, 0, 1], down, 0.4, 0.3], bend(0), ["rest", 1, 0.6],
      ["look", face("sunna")], ["until", "exback"], ["say", "It still burns.", 1.8], ["wait", 2.2], ["look", L], bend(0.12), ["hold", 1, [-0.24, 0.16, 0.2], [0.1, 0.1, 1], down, 0.4, 0.3], ["grab", 1, "motherlamp", 0.9], bend(0), show, ["look", () => SCENES.items.motherlamp.F.p], ["set", "dropWant", 0.2], ["wait", 3.4], ["set", "dropWant", 0],
    ],
    sunna = [
      ["look", face("tobb")], ["touch", 0, [19.5, 0.965, -9.5], down, 0.7, 0.15, "palm", [0, 0, 1]], ["until", "exlaid"], ["wait", 0.8], ["look", L], bend(0.24), ["hold", 1, [-0.24, 0.16, 0.2], [0.1, 0.1, 1], down, 0.4, 0.3], ["grab", 1, "motherlamp", 0.9], bend(0.02),
      ["hold", 1, [-0.05, 0.36, 0.33], [0.2, 0.3, 1], down, 0.8, 0.6], ["look", () => SCENES.items.motherlamp.F.p], ["wait", 1.4], ["set", "tiltWant", 0.1], ["wait", 1.6], ["set", "tiltWant", 0], ["look", face("tobb")], ["say", "One cell. It's old.", 2.2], ["wait", 1.8],
      ["look", L], bend(0.24), ["put", 1, "motherlamp", L, 0, 0.9], ["sfx", "cell", 0.3, L], ["hold", 1, [-0.2, 0.12, 0.26], [0.1, 0, 1], down, 0.4, 0.3], bend(0), ["rest", 1, 0.7], ["signal", "exback"], ["look", face("tobb")], ["wait", 5],
    ],
    edda = [["look", face("sunna")], ["wait", 5], ["set", "twistWant", -0.2], ["look", [24, 1.4, -8]], ["wait", 2.6], ["set", "twistWant", 0], ["look", face("tobb")], ["wait", 4], ["set", "dropWant", 0.25], ["wait", 2.5], ["set", "dropWant", 0], ["say", "Is it always this slow?", 2.2], ["wait", 6]],
    lorn = [["set", "shut", true], ["set", "dropWant", 0.35], bend(0.06), ["wait", 7], ["set", "dropWant", 0.5], ["wait", 5], ["set", "dropWant", 0.05], ["set", "shut", false], ["look", face("sunna")], ["wait", 2.2], ["look", null], ["wait", 1]];
  // ---------- the hook man: a packet from under his counter, up, and onto the next empty hook that comes by ----------
  const under = h => { const o = h || EXCHANGE.mine; return o ? [o.p[0] - 0.02, o.p[1] - 0.06 - 0.464, o.p[2] - 0.02] : [19.4, 1.6, -11.3]; }; // prettier-ignore
  const follow = o => vcopy(o || [0, 0, 0], under()), beside = o => { const p = under(); return vset(o || [0, 0, 0], p[0] + 0.19, p[1] + 0.12, p[2] - 0.02); }; // prettier-ignore
  const dag = [
    ["look", [19.3, 0.5, -11.4]], ["set", "crouchWant", 0.32], bend(0.34), ["all", ["hold", 1, [-0.1, -0.22, 0.24], [0, -0.35, 1], [0, 1, 0], 0.8, 0.3], ["hold", 0, [0.17, -0.2, 0.24], [-0.1, -0.35, 1], [-1, 0, 0], 0.8, 0.3]], ["wait", 0.25], ["take", 1, "parcel"], ["show", "parcel", true],
    ["set", "crouchWant", 0], bend(0), ["all", ["hold", 1, [-0.02, 0.12, 0.33], [0.1, 0, 1], [0, 1, 0], 0.8, 0.25], ["hold", 0, [0.17, 0.22, 0.4], [-0.2, 0.1, 1], [-1, 0, 0], 0.8, 0.3]], ["look", () => [18.2, 2, -11.3]],
    ["when", () => EXCHANGE.v > 0.2 && !!(EXCHANGE.mine = exHooked(18.75))], ["look", () => under()],
    ["all", ["touch", 1, follow, [0, 1, 0], 0.75, 0.2, "palm", [0, 0, 1]], ["touch", 0, beside, [-1, 0, 0], 0.75, 0.3, "palm", [0, 0.3, 1]]],
    call(() => { const h = EXCHANGE.mine, it = SCENES.items.parcel, p = PEOPLE.find(q => q.id === "dag"); ((h.load.hidden = false), (it.show = false), (it.by = null), (p.arms[1].holding = null), sfx("locked", h.p, 0.35)); }),
    ["wait", 0.5], ["all", ["hold", 1, [-0.2, 0.3, 0.3], [0, 0.6, 0.8], [0, 0, 1], 0.5, 0.3], ["hold", 0, [0.24, 0.2, 0.3], [0, 0.5, 0.8], [0, 0, 1], 0.5, 0.3]], ["look", () => under()], rest(0.8), ["wait", 1.6], ["look", null], ["wait", 2],
  ];
  // ---------- the great balance: she sets the iron on the empty pan, the beam comes level, she reads it; its owner does not like it ----------
  const onPan = () => vecOf(EXPAN.F.p[0], EXPAN.F.p[1] + 0.24, EXPAN.F.p[2] - 0.12), block = [22.14, 0.74, -14.2], needle = [23.9, 3.4, -13.6]; // prettier-ignore
  const orsa = [
    ["look", block], bend(0.3), ["set", "twistWant", -0.25], ["set", "crouchWant", 0.12], ["grab", 1, "iron", 1], bend(0.08), ["set", "crouchWant", 0], ["set", "twistWant", 0], ["hold", 1, [-0.12, 0.05, 0.32], [0.1, 0, 1], down, 0.8, 0.7], ["look", onPan], bend(0.3), ["put", 1, "iron", onPan, 0, 1],
    call(() => { itemIn(SCENES.items.iron, EXPAN, [0, 0.24, -0.12]); EXCHANGE.tiltTo = -0.012; sfx("rattle", [22.84, 0.7, -13.6], 0.5); }), ["hold", 1, [-0.2, 0.14, 0.3], [0.1, 0.1, 1], down, 0.6, 0.4], bend(0), ["look", needle], ["rest", 1, 0.8], ["wait", 2.6],
    ["look", face("bodo")], ["say", "Eighty.", 1.6], ["signal", "exeighty"], ["all", ...hips], ["wait", 5], rest(0.8), ["look", onPan], bend(0.3), ["grab", 1, "iron", 1], call(() => (EXCHANGE.tiltTo = 0.16)), bend(0.08), ["hold", 1, [-0.14, 0.06, 0.32], [0.1, 0, 1], down, 0.8, 0.7],
    ["look", block], ["set", "twistWant", -0.25], bend(0.3), ["set", "crouchWant", 0.12], ["put", 1, "iron", block, 0, 1], ["sfx", "rattle", 0.4, block], ["hold", 1, [-0.22, 0.1, 0.24], [0.1, 0, 1], down, 0.5, 0.4], ["set", "crouchWant", 0], bend(0), ["set", "twistWant", 0], ["rest", 1, 0.8], ["look", null], ["wait", 5],
  ];
  const bodo = [["all", ...folded], ["look", needle], ["until", "exeighty"], ["look", face("orsa")], ["wait", 0.7], ["all", ["hold", 0, [0.36, 0.2, 0.26], [0.5, 0.2, 0.8], [0, 1, 0], 0.5, 0.15], ["hold", 1, [-0.36, 0.2, 0.26], [-0.5, 0.2, 0.8], [0, 1, 0], 0.5, 0.15]], ["say", "It was ninety at home.", 2.2], ["wait", 1.6], ["all", ...folded], ["look", [24.96, 0.8, -13.6]], ["wait", 4]];
  // ---------- the cart: a one-way round through the hall, out to the plaza and in again ----------
  const push = ["all", ["hold", 0, [0.235, -0.005, 0.38], [-0.1, -0.1, 1], [0.05, -1, 0.1], 0.6, 0.75], ["hold", 1, [-0.235, -0.005, 0.38], [0.1, -0.1, 1], [-0.05, -1, 0.1], 0.6, 0.75]], kest = [
    push, ["look", null], ["walk", [[21.6, -15.7], [23.9, -15.75]], 0.62], ["look", [24, 1.4, -18]], ["wait", 4], ["look", null], ["walk", [[25.95, -15.6], [25.95, -9.6], [24.9, -7], [24.8, -4.5], [23.9, -4.1]], 0.62], ["wait", 5], ["look", "you"], ["wait", 1.5], ["look", null], ["walk", [[22.9, -4.3], [22.9, -7.3], [21.7, -9.7], [21.6, -12.4]], 0.62], ["wait", 1.5],
  ]; // prettier-ignore
  // ---------- the trader and somebody who wants a light ----------
  const V = [27.62, 0.96 + 0.27, -11.75], stretch = ["hold", 1, [-0.1, 0.16, 0.46], [0.1, 0.1, 1], [0, 1, 0], 0.7, 0.2]; // prettier-ignore
  const veya = [
    ["look", face("ness")], ["wait", 2.5], ["look", V], bend(0.1), ["hold", 1, [-0.24, 0.16, 0.2], [0.1, 0.1, 1], down, 0.4, 0.3], ["grab", 1, "salelamp", 0.8], bend(0), ["hold", 1, [-0.05, 0.3, 0.36], [0.2, 0.2, 1], down, 0.7, 0.6], ["look", face("ness")], ["say", "Burns for a month. Four cells.", 2.4], ["signal", "exprice"], ["until", "exoffer"], ["wait", 0.5],
    ["hold", 1, [-0.16, 0.24, 0.24], [0.2, 0.1, 1], down, 0.6, 0.6], ["set", "tiltWant", -0.1], ["wait", 1.6], ["set", "tiltWant", 0], ["say", "Three. Not less.", 1.8], ["wait", 2.6], ["look", V], bend(0.1), ["put", 1, "salelamp", V, 0, 0.8], ["sfx", "cell", 0.25, V], ["hold", 1, [-0.2, 0.14, 0.22], [0.1, 0, 1], down, 0.4, 0.3], bend(0), ["rest", 1, 0.6], ["look", face("ness")], ["wait", 6],
  ];
  const ness = [["look", () => SCENES.items.salelamp.F.p], ["until", "exprice"], ["wait", 2], stretch, ["say", "Two?", 1.4], ["signal", "exoffer"], ["wait", 1.4], ["rest", 1, 0.8], ["wait", 2], ["look", face("veya")], ["wait", 1.6], ["hold", 1, [-0.03, 0.42, 0.17], [0.6, 0.8, 0.1], [0, 0, -1], 0.8, 0.5], ["wait", 3], ["rest", 1, 0.8], ["wait", 3]];
  // ---------- the carrier: a box in, a tray out, from the racks to the red stall and back ----------
  const two = ["all", ["hold", 1, [-0.12, 0.05, 0.33], [0.2, 0, 1], [0, 1, 0], 0.5, 0.25], ["hold", 0, [0.15, 0.06, 0.33], [-0.2, 0, 1], [0, 1, 0], 0.5, 0.25]], side = ["hold", 0, [0.17, 0.02, 0.36], [-0.1, -0.2, 1], [-0.7, 0.5, 0], 0.7, 0.3]; // prettier-ignore
  const racks = i => [26.24 + i * 0.42, 0.74, -18.98], stall = i => [15.2 + i * 0.42, 0.72, 5.32], // (two places at each end: one for what comes, one for what goes)
    toStall = [[26.5, -17.2], [25.95, -15.6], [25.95, -9.6], [24.7, -7], [24.3, -4.4], [22.4, -0.5], [16, -0.5], [14.2, 1.2], [14.3, 3.4], [15.4, 4.62]], toRacks = [[14.4, 3.2], [14.2, 1.2], [16, -0.5], [22, -0.5], [22.9, -4.4], [22.7, -7.3], [21.65, -9.8], [21.6, -15.3], [24, -15.9], [26, -16.6], [26.45, -18.08]]; // prettier-ignore
  const carry = (item, from, to, way, yaw) => [["look", from], bend(0.16), side, ["grab", 1, item, 0.8], bend(0), two, ["look", null], ["walk", way, 1, yaw], ["look", to], bend(0.16), ["put", 1, item, to, 0, 0.8], ["sfx", "rattle", 0.3, to], bend(0.05), rest(0.7), bend(0), ["wait", 1]];
  const tamsin = [...carry("crateA", racks(0), stall(0), toStall, So), ...carry("trayA", stall(1), racks(1), toRacks, N), ["wait", 3], ...carry("trayA", racks(1), stall(1), toStall, So), ...carry("crateA", stall(0), racks(0), toRacks, N), ["wait", 3]];
  // ---------- the mender, at his bench in here: up, down, up, down, then he looks ----------
  const strike = [["hold", 1, [-0.2, 0.42, 0.22], [0, 0.8, 0.6], [1, 0, 0], 0.32, 1], ["wait", 0.08], ["touch", 1, [29.55, 1.05, -8.94], down, 0.13, 1, "fist", [0, 0, -1]], ["sfx", "rattle", 0.7, [29.5, 1, -8.94]], ["wait", 0.12]];
  const oke = [["look", [29.5, 1, -9]], bend(0.16), ["touch", 0, [29.24, 0.965, -8.9], down, 0.6, 0.1, "palm", [0, 0, -1]], ...strike, ...strike, ...strike, ...strike, ...strike, bend(0.3), ["wait", 1.6], ["hold", 1, [-0.24, 0.16, 0.16], [0, 0.1, 1], down, 0.4, 0.4], bend(0.05), ["rest", 1, 0.5], ["wait", 2.5]];
  const loops = { tobb, sunna, edda, lorn, dag, orsa, bodo, kest, veya, ness, tamsin, oke };
  return {
    people: [
      person("sunna", 19.2, -10.02, So), person("tobb", 19.2, -8.56, N, { stance: { on: -1, shift: 0.04, free: [0.03, 0.05] } }), person("edda", 19.15, -7.62, N), person("lorn", 17.3, -6.95, N, { arms: ["lap", "lap"], seat: { x: 17.3, z: -6.64, h: 0.47, yaw: N } }),
      person("dag", 19.45, -12.0, So, { stance: { width: 0.17 } }), person("orsa", 22.78, -14.32, So, { stance: { width: 0.15 } }), person("bodo", 24.98, -14.36, So), person("kest", 21.6, -12.4, N),
      person("veya", 28.4, -11.75, We), person("ness", 26.88, -11.72, 0, { stance: { shift: 0.045, free: [0.03, 0.06] } }), person("tamsin", 26.45, -18.08, N), person("oke", 29.4, -8.36, N, { stance: { width: 0.14 } }),
    ],
    items: [
      { name: "motherlamp", kind: "exlamp", at: [19.2, 1.2, -8.9], yaw: 0, held: ["tobb", 1], pose: [[-0.06, 0.2, 0.36], [0.2, 0, 1], down] },
      { name: "wait1", kind: "pack", at: [19.2, 1, -7.9], yaw: 0, held: ["edda", 1], pose: [[-0.02, 0.06, 0.27], [0.75, 0, 0.6], [0, 1, 0]] },
      { name: "parcel", kind: "exparcel", at: [19.4, 0.3, -11.3], yaw: 0, hidden: true }, { name: "iron", kind: "exiron", at: block, yaw: 0 }, { name: "salelamp", kind: "exlamp", at: V, yaw: 1.57 },
      { name: "crateA", kind: "excrate", at: racks(0), yaw: 0 }, { name: "trayA", kind: "extray", at: stall(1), yaw: 0 },
    ],
    scenes: Object.fromEntries(Object.entries(loops).map(([id, steps]) => [id, { auto: true, loop: true, acts: { [id]: exQuiet(steps) } }])),
  }; // prettier-ignore
}

// ---------- every tick ----------
const exchangeJam = on => (EXCHANGE.jam = on);
const exJammed = () => EXCHANGE.jam ?? (!!(fact("tamo.jam") || fact("tamo.won")) && !fact("tamo.up"));
function exchangeTick(dt) {
  const X = EXCHANGE, near = BODY.x > 4 && BODY.x < 46 && BODY.z < 14; // prettier-ignore
  if (X.place !== PLACE) {
    Object.assign(X, { place: PLACE, room: PLACE.rooms.find(r => r.name === "exhall"), front: PLACE.rooms.find(r => r.name === "exfront"), gate: PLACE.movers.find(m => m.name === "exgate"), shop: PLACE.movers.find(m => m.name === "shopgate"), tilt: 0.16, tiltTo: 0.16, tiltV: 0, mine: null, cartYaw: null, clank: 0 });
    X.v = exJammed() ? 0 : 0.34;
    if (X.gate && X.shop) ((X.gate.open = X.gate.want = X.shop.want), (X.gate.at[2] = X.gate.shut + X.gate.wide * X.gate.open));
  }
  X.talk = Math.max(0, X.talk - dt);
  // his gate on this side does what the one in his door does; and coming from this side opens it as well (content/grand/tamo.js does it for the door)
  const g = X.gate, G = X.shop; // prettier-ignore
  if (g && G) {
    if (g.want !== G.want) doorSet(g, !!G.want);
    if (typeof TAMO === "object" && TAMO.pend && !G.want && BODY.y < 1.2 && len2(BODY.x - 15.6, BODY.z + 7.65) < 2.6) (doorSet(G, true), sfx("rattle", g.at, 1), (TAMO.walk = true));
  }
  if (!near || !X.room) return;
  // the chain. When it jams it stops hard, and everything on it swings
  const go = exJammed() ? 0 : 0.34; // prettier-ignore
  if (go < X.v - 0.2 && X.v > 0.3) (sfx("tamoquake" in SFX ? "tamoquake" : "rattle", [19, 3, -12], 0.8), exLookUp());
  X.v += clamp(go - X.v, -dt * 1.5, dt * 0.25);
  const was = Math.floor(X.s / 0.5);
  X.s += X.v * dt;
  if (Math.floor(X.s / 0.5) !== was && BODY.z < 2) sfx("tamorail", [clamp(BODY.x, 17, 30), 4.4, clamp(BODY.z, -18, -11.3)], 0.22);
  if (!X.room.seen || X.room.seen.on || (X.unseen = (X.unseen || 0) + 1) % 30 === 0) exMove(X.room, dt); // (nobody looks: now and then is enough)
  const q = X.room.pans[0].at;
  ((EXPAN.F.p[0] = q[0]), (EXPAN.F.p[1] = q[1] - 2.57), (EXPAN.F.p[2] = q[2]), (EXPAN.m.room = X.room));
  exCart(dt);
}
// it stands still: those who work at it look up
function exLookUp() {
  for (const id of ["sunna", "tobb", "edda", "dag", "veya", "oke"]) { const p = PEOPLE.find(r => r.id === id); if (p) mindGlance(p, [19.5, 4, -12], 3.5); } // prettier-ignore
}
// the cart goes before its man; it waits when you, or anybody, stand in its way
function exCart(dt) {
  const X = EXCHANGE, c = X.room.cart, p = PEOPLE.find(r => r.id === "kest"); // prettier-ignore
  if (!c || !p || !p.pos) return;
  X.cartYaw = X.cartYaw === null ? p.yaw : X.cartYaw + turnTo(X.cartYaw, p.yaw) * Math.min(1, dt * 14);
  const cx = Math.cos(X.cartYaw), cz = Math.sin(X.cartYaw), x = p.pos[0] + cx * X.reach, z = p.pos[2] + cz * X.reach; // prettier-ignore
  exMat(c, [x, 0, z], -X.cartYaw);
  c.room = z > -5.95 ? X.plaza || (X.plaza = PLACE.rooms.find(r => r.name === "plaza")) : z > EX.zm ? X.front : X.room;
  const inWay = (qx, qz, r) => { const u = (qx - x) * cx + (qz - z) * cz, v = Math.abs(-(qx - x) * cz + (qz - z) * cx); return u > -0.1 && u < 1.0 + r + 0.35 && v < 0.33 + r; }; // prettier-ignore
  let stop = BODY.y < 1.5 && inWay(BODY.x, BODY.z, 0.28);
  if (stop && !X.minded) ((X.minded = 9), exHush(p) || say(p, "Mind the wheels.", 1.8));
  X.minded = Math.max(0, (X.minded || 0) - dt);
  for (const r of PEOPLE) if (r !== p && r.pos && !r.hidden && !stop && Math.abs(r.pos[0] - x) < 2 && Math.abs(r.pos[2] - z) < 2) stop = inWay(r.pos[0], r.pos[2], 0.24);
  if (p.path) p.pace = stop ? 0 : 0.62;
}
EXCHANGE.reach = 0.42;

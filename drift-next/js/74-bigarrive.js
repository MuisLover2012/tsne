// ===== the way under the big ship and her first dark rooms, filmed (Arrive) =====
// Everything is lived, not watched (LIVED.md): no camera here but your own eyes.
// 1. the blow: what it does to the cabin, the lamps that bring out her side (arriveSize), what the crossing left.
// 2. under her (js/39b-fall.js calls arriveShadowTick): ARRIVE.u says where you are along her belly. ARRIVE_BELLY: what hangs there. Then the mooring.
// 3. aboard: the ways, the patrol under the grating, Sella's warm pipe, and the first look into the deck (arriveReveal). Place: content/bigship.js.
// Facts: GRAND-NOTES.md, "Arrive"
const ARRIVE = { u: null, things: null, smoke: [], sparks: [], t: 0 };
const arriveFact = (k, v) => (v === undefined ? fact("arrive." + k) : factSet("arrive." + k, v));

// a spot round your ship, in space
function arriveBy(x, y, z, o = []) {
  const S = SPACE.ship, c = Math.cos(S.yaw), s = Math.sin(S.yaw); // prettier-ignore
  o[0] = S.at[0] + c * x - s * z;
  o[1] = S.at[1] + y;
  o[2] = S.at[2] + s * x + c * z;
  return o;
}
{
  const puffs = puffsDraw, tick = chaseTick; // prettier-ignore
  // (V, your own choice, works under her too)
  chaseTick = dt => {
    const on = ADR.on;
    if (arriveUnder() && !ARRIVE.u.moor) ADR.on = null;
    tick(dt);
    ADR.on = on;
  };
  // smoke in your own cabin, by the same discs as the steam
  puffsDraw = t => {
    if (!adHere() || !ARRIVE.smoke.length) return puffs(t);
    const on = FIGHT.on, at = FIGHT.place, all = STEAM.all; // prettier-ignore
    Object.assign(FIGHT, { on: true, place: PLACE });
    STEAM.all = ARRIVE.smoke;
    puffs(t);
    Object.assign(FIGHT, { on, place: at });
    STEAM.all = all;
  };
}
addEventListener("DOMContentLoaded", () => {
  const world = worldTick;
  worldTick = dt => (world(dt), arriveTick(dt));
});

// ---------- under her: what hangs from her belly, in her own metres (x to her bow, y up, z to the right). Her plates begin at y -150 ----------
const ARRIVE_WAY = { y: -196, x0: -2150, x1: 478, wide: 14 }; // (x1: between two of her fins)
const ARRIVE_LOCK = { x: 473.5, y: -70.3, z: -232.9, ship: [478, -70, -236] };
// rooms with a window on the way: [middle x, side, long, what is in it]
const ARRIVE_ROOMS = [
  { x: -1660, q: 1, l: 20, kind: "pot" },
  { x: -1130, q: -1, l: 26, kind: "wash" },
  { x: -560, q: 1, l: 20, kind: "bunks" },
  { x: 118, q: -1, l: 34, kind: "street" },
  { x: 430, q: 1, l: 18, kind: "alone" },
];
// lamps that look for you: where they hang, how they swing [across, along, speed, phase]
const ARRIVE_LAMPS = [
  { x: -1390, z: 0, s: [34, 6, 0.62, 0] },
  { x: -880, z: -14, s: [36, 10, 0.72, 0] },
  { x: -790, z: 14, s: [36, 10, 0.72, 3.14] },
  { x: 215, z: 10, s: [32, 26, 0.95, 0] },
  { x: 290, z: -10, s: [32, 26, 0.95, 2.1] },
  { x: 360, z: 8, s: [34, 16, 1.1, 4.2] },
];
const ARRIVE_MOUTH = { x: -30, l: 78, w: 10.5 }; // the hangar: its light falls straight down
let ARRIVE_BELLY = null;
// somebody, 1.7 high, of plain boxes: arms [a, b] turned forward, sit, small
function arriveSoul(B, x, y, z, yaw, c, o = {}) {
  const k = o.k || 1, h = o.sit ? 0.42 : 0, p = [x, y, z], b = (x0, y0, z0, x1, y1, z1, col, q = {}) => B.box(x + x0 * k, y + (y0 - h) * k, z + z0 * k, x + x1 * k, y + (y1 - h) * k, z + z1 * k, col, { solid: false, rim: 0.3, wear: 0.2, ...(o.glow ? { glow: o.glow } : {}), turn: [0, yaw, 0], pivot: p, ...q }); // prettier-ignore
  const dark = c.map(v => v * 0.55), skin = o.skin || [0.55, 0.38, 0.28]; // prettier-ignore
  if (!o.sit) for (const s of [-0.1, 0.1]) b(-0.08, 0, s - 0.07, 0.08, 0.82, s + 0.07, dark);
  else for (const s of [-0.1, 0.1]) (b(-0.08, 0.78, s - 0.07, 0.46, 0.94, s + 0.07, dark), b(0.34, 0.42, s - 0.07, 0.48, 0.86, s + 0.07, dark));
  b(-0.13, 0.8, -0.2, 0.13, 1.4, 0.2, c);
  b(-0.1, 1.42, -0.09, 0.11, 1.68, 0.09, skin);
  b(-0.12, 1.56, -0.11, 0.05, 1.74, 0.11, o.hair || [0.08, 0.07, 0.07]);
  for (const [i, s] of [[0, -0.25], [1, 0.25]]) { if (o.arms && o.arms[i] === null) continue; const a = (o.arms || [0.1, 0.1])[i], X = x, Y = y + (1.34 - h) * k, sx = Math.sin(a), cy = Math.cos(a), l = 0.3 * k; b(sx * 0.3 - 0.06, 1.34 - cy * 0.3 - 0.3, s - 0.055, sx * 0.3 + 0.06, 1.34 - cy * 0.3 + 0.3, s + 0.055, c.map(v => v * 0.85), { turn: [0, yaw, a] }); void X, void Y, void l; } // prettier-ignore
}
function* arriveBellySteps() {
  if (ARRIVE_BELLY) return ARRIVE_BELLY;
  const B = new Boxes(), h = (a, b = 0) => hash(a * 2.71 + b * 5.13 + 9), o = { wear: 0.9 }, S = { solid: false }, P = (k, a = 1) => [0.2, 0.19, 0.22].map(v => v * (0.65 + 0.8 * k) * a), RUST = [0.36, 0.19, 0.11], Y = -163; // prettier-ignore
  // her underside: strakes, cross beams, pipes as thick as a street, drums and hatches
  for (let x = -1890, i = 0; x < 700; x += 25, i++) {
    const hurt = x > -430 && x < -170, mouth = Math.abs(x + 12 - ARRIVE_MOUTH.x) < ARRIVE_MOUTH.l / 2; // prettier-ignore
    if (hurt) {
      if (i % 2) B.box(x, Y - 3, -70, x + 5, Y + 6, 70, RUST, { ...o, turn: [0, (h(i) - 0.5) * 0.1, (h(i, 1) - 0.5) * 0.3] });
      for (let n = 0; n < 3; n++) { const z = (h(i, n) - 0.5) * 120, l = 6 + 24 * h(i, n + 4); if (Math.abs(z) > 24) B.box(x + 9 * h(n, i), Y - l, z, x + 9 * h(n, i) + 1.6, Y + 2, z + 0.9, RUST.map(v => v * 0.8), { ...o, turn: [(h(i, n + 9) - 0.5) * 0.9, 0, (h(i, n + 7) - 0.5) * 0.9] }); } // prettier-ignore
      continue;
    }
    for (let j = -4; j < 4; j++) {
      const z = j * 17, k = h(i, j + 9), low = k > 0.8 ? 4 : k > 0.6 ? 2 : 0; // prettier-ignore
      if (mouth && j >= -1 && j < 1) continue;
      B.box(x + 0.4, Y - low, z + 0.4, x + 24.6, Y + 12, z + 16.6, P(k), o);
      if (k < 0.22) B.box(x + 5, Y - 3, z + 4, x + 12 + 8 * h(j, i), Y, z + 10, P(h(i, j), 0.8), o);
      else if (k > 0.4 && k < 0.52) for (let n = 0; n < 4; n++) B.box(x + 3 + n * 5.4, Y - 1.2, z + 2, x + 5.4 + n * 5.4, Y, z + 15, P(0.15), o);
      else if (k > 0.52 && k < 0.6) B.box(x + 3, Y - 0.9, z + 5, x + 22, Y - 0.1, z + 8.4, [0.13, 0.12, 0.14], { kind: "screen", wear: 0.75 });
    }
    if (i % 2 === 0 && !mouth) for (const q of [-1, 1]) (B.box(x, Y - 7, q * 40 - 28, x + 3, Y, q * 40 + 28, P(0.6), o), B.box(x + 0.5, Y - 15, q * 66 - 3, x + 2.5, Y, q * 66 + 3, P(0.3), o));
    if (!mouth) for (const [z, r, y, c] of [[-29, 2.1, -9, RUST], [27, 1.4, -8, P(0.9)], [51, 2.8, -10, P(0.5)], [-54, 1.7, -9, [0.18, 0.25, 0.26]]]) for (const t of [0, 0.785]) B.box(x, Y + y - r * 0.92, z - r * 0.92, x + (h(i, z) > 0.94 ? 17 : 25.1), Y + y + r * 0.92, z + r * 0.92, c, { ...o, turn: [t, 0, 0] }); // prettier-ignore
    if (i % 3 === 1 && !mouth) B.box(x + 8, Y - 2.2, -1.1, x + 10.2, Y, 1.1, RUST, o);
    if (i % 12 === 0) yield;
  }
  // the rooms with their windows on the way
  for (const [n, R] of ARRIVE_ROOMS.entries()) {
    const { x, q, l } = R, y = ARRIVE_WAY.y - 1.4, z = q * 22, D = 7, H = 5, W = 0.5, wall = [0.44, 0.33, 0.24], lo = Math.min(z, z + q * D), hi = Math.max(z, z + q * D), x0 = x - l / 2, x1 = x + l / 2, F = (a, b, c, d, e, f, col, p) => B.box(a, y + b, z + q * Math.min(c, f) + (q < 0 ? -Math.abs(f - c) : 0), d, y + e, z + q * Math.min(c, f) + (q < 0 ? 0 : Math.abs(f - c)), col, { rim: 0.3, wear: 0.4, ...p }); // prettier-ignore
    B.box(x0 - 2, y - 2, lo - 1, x1 + 2, y, hi + 1, P(0.6), o); // floor, roof, ends, back
    B.box(x0 - 2, y + H, lo - 1, x1 + 2, y + H + 2, hi + 1, P(0.5), o);
    for (const e of [x0 - 2, x1]) B.box(e, y, lo, e + 2, y + H, hi, P(0.7), o);
    F(x0, 0, D - 0.6, x1, H, D, wall);
    F(x0, 0, 0, x1, 0.7, W, P(0.9), o);
    F(x0, H - 0.5, 0, x1, H, W, P(0.9), o);
    for (let u = 0; u <= Math.round(l / 6); u++) { const a = x0 + (l * u) / Math.round(l / 6); F(a - 0.18, 0, 0, a + 0.18, H, W, P(0.8), o); } // prettier-ignore
    for (const e of [x0 + 3, x1 - 3]) B.box(e - 1.6, y + H + 2, z + q * 2 - 1.5, e + 1.6, Y, z + q * 2 + 1.5 + 1, P(0.4), o); // what it hangs by
    for (let i = 0; i < 6; i++) B.box(x0 + l * h(n, i), y - 2.6, lo + 7 * h(i, n), x0 + l * h(n, i) + 2.4, y - 2, lo + 7 * h(i, n) + 1.4, P(h(i)), o);
    F(x - 1.2, H - 0.55, 3, x + 1.2, H - 0.45, 3.6, [1, 0.72, 0.4], { glow: 0.5, wear: 0.5 });
    const C = [[0.5, 0.24, 0.12], [0.24, 0.3, 0.33], [0.46, 0.38, 0.27], [0.36, 0.14, 0.13], [0.3, 0.32, 0.24]], zz = d => z + q * d; // prettier-ignore
    const soul = (a, d, yaw, c, p) => arriveSoul(B, a, y + (p && p.sit ? 0.65 : 0) + ((p && p.up) || 0), zz(d), yaw, C[c], { ...p, k: 1.55 }), cloth = { kind: "cloth", solid: false, rim: 0 }; // prettier-ignore
    if (R.kind === "pot") {
      F(x - 3.4, 0.8, 2.6, x + 3.4, 0.95, 4.6, [0.4, 0.29, 0.2]);
      for (const a of [-3.1, 2.9]) F(x + a, 0, 3.4, x + a + 0.2, 0.8, 3.8, P(0.3));
      F(x - 0.5, 0.95, 3.2, x + 0.5, 1.6, 4.1, [0.2, 0.2, 0.22]);
      for (let i = 0; i < 7; i++) F(x - 3 + i * 0.95, 0.95, i % 2 ? 2.8 : 4.1, x - 2.75 + i * 0.95, 1.06, i % 2 ? 3.05 : 4.35, [0.6, 0.55, 0.45]);
      for (const [a, d, w, c] of [[-2.6, 5.3, 1.57, 0], [-1, 5.4, 1.57, 1], [1.4, 5.3, 1.57, 2], [2.7, 5.4, 1.57, 3], [-3.9, 3.6, 0, 4]]) soul(a + x, d, q * w, c, { sit: true, arms: [1, 0.8] });
      soul(x + 0.2, 1.9, -q * 1.57, 2, { arms: [1.3, 1.1], hair: [0.6, 0.58, 0.55] });
      for (let i = 0; i < 9; i++) F(x - 8 + i * 1.9, 2.6, D - 0.9, x - 7.2 + i * 1.9, 2.6 + 0.5 + 0.5 * h(i, 3), D - 0.6, C[i % 5], cloth);
      for (let i = 0; i < 8; i++) F(x - 9 + i * 0.5, 3.9, D - 1.1, x - 8.7 + i * 0.5, 4.3, D - 0.7, [0.5, 0.42, 0.3]);
    } else if (R.kind === "wash") {
      for (const d of [2.2, 4.4, 6]) { F(x0, 4.1, d, x1, 4.14, d + 0.05, [0.1, 0.1, 0.1]); for (let i = 0; i < 13; i++) { const u = x0 + 1 + i * 1.95, w = 0.7 + 0.9 * h(i, d), v = 0.9 + 1.7 * h(d, i); if (h(i, d + 3) > 0.25 && Math.abs(u - x - 4) > 1.8) F(u, 4.1 - v, d - 0.02, u + w, 4.12, d + 0.05, [...C, [0.62, 0.58, 0.5]][Math.floor(6 * h(i, d + 7))], cloth); } } // prettier-ignore
      soul(x + 4, 2.7, 0.5, 0, { arms: [2.5, 2.3] });
      soul(x - 6, 1.6, -2.6, 2, { sit: true, arms: [0.9, 0.9] });
      F(x + 5.2, 0, 1.6, x + 6.4, 0.6, 2.6, [0.5, 0.36, 0.2]);
    } else if (R.kind === "bunks") {
      for (let i = 0; i < 6; i++) for (const v of [0.4, 1.7, 3.0]) { F(x0 + 0.4 + i * 3.2, v, D - 2.2, x0 + 3.2 + i * 3.2, v + 0.12, D - 0.6, [0.32, 0.25, 0.2]); if (h(i, v) > 0.25) F(x0 + 0.6 + i * 3.2, v + 0.12, D - 2.0, x0 + 2.8 + i * 3.2, v + 0.45, D - 0.8, C[Math.floor(5 * h(v, i))], cloth); if (h(i, v + 5) > 0.6) F(x0 + 0.4 + i * 3.2, v + 0.1, D - 2.25, x0 + 1.9 + i * 3.2, v + 1.25, D - 2.2, C[Math.floor(5 * h(v, i + 3))], cloth); } // prettier-ignore
      soul(x - 6.4, 4.6, -q * 1.57, 1, { sit: true, arms: [1.1, 1.1] });
    } else if (R.kind === "street") {
      for (let i = 0; i < 9; i++) { const u = x0 + 1.5 + i * 3.7; F(u, 0, D - 0.7, u + 1.5, 2.6, D - 0.55, [0.2, 0.15, 0.13]); F(u - 0.4, 2.7, D - 2.4, u + 2.2, 2.85, D - 0.6, C[i % 5], cloth); if (i % 2) F(u + 1.7, 0.9, D - 2, u + 3.2, 1.0, D - 0.8, [0.4, 0.3, 0.2]); } // prettier-ignore
      for (let i = 0; i < 9; i++) soul(x0 + 2 + i * 3.6 + h(i, 8), 2.2 + 3 * h(i, 9), i % 3 ? 0 : 3.14, i % 5, { arms: [0.4 - (i % 2) * 0.8, -0.4 + (i % 2) * 0.8], hair: h(i, 2) > 0.7 ? [0.6, 0.58, 0.55] : undefined });
      for (let i = 0; i < 7; i++) F(x0 + 2.5 + i * 5, 4.2, 2.4, x0 + 2.8 + i * 5, 4.5, 2.7, [1, 0.66, 0.32], { glow: 0.5 });
    } else {
      F(x + 1.5, 0.8, 3, x + 3.6, 0.92, 4.4, [0.4, 0.29, 0.2]);
      soul(x - 1.2, 1.1, -q * 1.57, 1, { arms: [0.2, 0.2], hair: [0.62, 0.6, 0.57] });
      F(x - 7, 0.4, D - 2.4, x - 3.6, 0.9, D - 0.7, C[3], cloth);
      F(x + 1.9, 0.92, 3.4, x + 2.2, 1.3, 3.7, [1, 0.66, 0.32], { glow: 0.4 });
    }
    yield;
  }
  // the hangar: a mouth with lit walls, small ships on racks in it
  {
    const M = ARRIVE_MOUTH, a = M.x - M.l / 2, b = M.x + M.l / 2, w = 17, // prettier-ignore
      T = Y + 62, in0 = [0.36, 0.28, 0.22]; // prettier-ignore
    for (const q of [-1, 1]) (B.box(a, Y - 5, q > 0 ? w : -w - 5, b, T, q > 0 ? w + 5 : -w, in0, o), B.box(a - 3, Y - 8, q > 0 ? w - 1 : -w - 3, b + 3, Y - 4, q > 0 ? w + 3 : -w + 1, [0.75, 0.5, 0.16], { ...o, kind: "hazard" }));
    for (const e of [a - 5, b]) B.box(e, Y - 6, -w - 5, e + 5, T, w + 5, in0, o);
    B.box(a, T, -w, b, T + 4, w, [0.24, 0.2, 0.18], o);
    for (let i = 0; i < 7; i++) (B.box(a + 5 + i * 11, Y, -w, a + 7 + i * 11, Y + 60, -w + 1.6, P(0.4), o), B.box(a + 5 + i * 11, Y, w - 1.6, a + 7 + i * 11, Y + 60, w, P(0.4), o), B.box(a + 5 + i * 11, Y + 24, -w, a + 6.4 + i * 11, Y + 25.4, w, P(0.8), o));
    for (const [u, z, v] of [[14, -9, 8], [34, 9, 12], [54, -8, 10], [22, 8, 34], [60, 8, 32], [44, -9, 36]]) { const X = a + u, V = Y + v; B.box(X - 6, V, z - 2, X + 6, V + 3.4, z + 2, P(0.9), o); B.box(X + 3, V + 0.4, z - 1.4, X + 9, V + 2.2, z + 1.4, RUST, o); B.box(X - 7, V + 1, z - 5, X - 3, V + 1.8, z + 5, P(0.6), o); B.box(X - 0.5, V + 3.4, z - 0.4, X + 0.5, V + 13, z + 0.4, P(0.3), o); B.box(X - 8, V - 0.6, z - 0.5, X + 8, V - 0.1, z + 0.5, [0.5, 0.36, 0.16], o); } // prettier-ignore
    for (let i = 0; i < 6; i++) for (const q of [-1, 1]) B.box(a + 9 + i * 12, Y + 44, q * (w - 0.8) - 0.3, a + 13 + i * 12, Y + 45, q * (w - 0.8) + 0.3, [1, 0.74, 0.42], { glow: 0.7, solid: false });
  }
  yield;
  // the lamps' housings; and the freight lock: an arm from her flank with a collar
  for (const L of ARRIVE_LAMPS) (B.box(L.x - 1.6, Y - 10, L.z - 1.6, L.x + 1.6, Y, L.z + 1.6, P(0.7), o), B.box(L.x - 2.6, Y - 13, L.z - 2.6, L.x + 2.6, Y - 9, L.z + 2.6, [0.5, 0.32, 0.14], o));
  {
    const L = ARRIVE_LOCK, x = L.x, y = L.y, z1 = -206; // prettier-ignore
    B.box(x - 2.2, y - 2.2, L.z + 0.6, x + 2.2, y + 2.2, z1, P(0.5), o);
    for (let i = 0; i < 5; i++) B.box(x - 2.9, y - 2.9, L.z + 1 + i * 5, x + 2.9, y + 2.9, L.z + 2 + i * 5, i ? P(0.8) : [0.75, 0.5, 0.16], { ...o, ...(i ? {} : { kind: "hazard" }) });
    for (const [a, b, c, d] of [[-1.9, -1.9, 1.9, -1.2], [-1.9, 1.2, 1.9, 1.9], [-1.9, -1.2, -0.8, 1.2], [0.8, -1.2, 1.9, 1.2]]) B.box(x + a, y + b, L.z, x + c, y + d, L.z + 0.8, P(0.9), o);
    for (const q of [-1, 1]) (B.box(x + q * 3 - 0.5, y - 0.6, L.z - 2.4, x + q * 3 + 0.5, y + 0.6, L.z + 6, RUST, o), B.box(x + q * 2.4 - 0.7, y - 0.4, L.z - 2.6, x + q * 2.4 + 0.7, y + 0.4, L.z - 1.6, [0.7, 0.5, 0.22], o));
    B.box(x - 0.9, y + 3, L.z + 0.4, x + 0.9, y + 3.5, L.z + 1.6, [1, 0.66, 0.32], { glow: 0.5, solid: false });
    // her side round it, close enough to be looked at: plates, a street of windows, ladders, a hose
    for (let i = -5; i < 5; i++) for (let j = -4; j < 4; j++) { const k = h(i, j + 40), a = x + i * 16, b = y + j * 15, d = 212 + 5 * k; if (!i && !j) continue; B.box(a + 0.4, b + 0.4, -d, a + 15.6, b + 14.6, -196, P(k, 1.1), o); if (k > 0.35 && k < 0.75) B.box(a + 1.6, b + 5, -d - 0.7, a + 14.4, b + 8.2, -d, [0.13, 0.12, 0.14], { kind: "screen", wear: 0.85 }); else if (k < 0.2) for (let n = 0; n < 3; n++) B.box(a + 2, b + 2 + n * 4, -d - 1, a + 14, b + 3.6 + n * 4, -d, P(0.2), o); else if (k > 0.85) B.box(a + 3, b + 3, -d - 4, a + 9, b + 9, -d, RUST, o); } // prettier-ignore
    for (const [u, r, c] of [[-21, 1.5, RUST], [27, 2.2, P(0.8)], [33, 1.1, [0.18, 0.25, 0.26]]]) for (const t of [0, 0.785]) B.box(x + u - r * 0.92, y - 62, -221 - r * 0.92, x + u + r * 0.92, y + 60, -221 + r * 0.92, c, { ...o, turn: [0, t, 0] });
  }
  B.pixel = 0.34;
  B.cell = 120;
  return (ARRIVE_BELLY = B);
}

// ---------- along her belly ----------
// what is made with the place "adrift" (39b calls it): the things of her belly
function* arriveBuild(P, hold) {
  const A = ARRIVE, mesh = yield* arriveBellySteps(); // prettier-ignore
  const thing = (m, o = {}) => { const t = spaceThing(m, [0, -9e4, 0], [0, 0, 0], { still: false, hidden: true, noShade: true, indoor: true, ...o }); P.space.things.push(t); return t; }; // prettier-ignore
  A.belly = thing(mesh);
  // the child at the window: hands down, and one hand up
  A.kids = [0, 1].map(i => { const B = new Boxes(); arriveSoul(B, 0, 0, 0, -1.57, [0.98, 0.8, 0.46], { k: 1.35, glow: 0.06, skin: [0.8, 0.56, 0.4], arms: i ? [null, 0.2] : [0.15, 0.15], hair: [0.12, 0.08, 0.06] }); if (i) for (const q of [0, 1]) B.box(0.3, q ? 2.42 : 1.72, -0.08, 0.46, q ? 2.6 : 2.42, 0.08, q ? [0.8, 0.56, 0.4] : [0.83, 0.68, 0.39], { solid: false, glow: 0.06, turn: [0, 0, -0.3], pivot: [0.38, 1.75, 0] }); B.pixel = 0.1; B.cell = 0; return thing(B); }); // prettier-ignore
  Object.assign(A, { u: null, edge: 0, smoke: [] });
  yield* arriveCabin(P, hold);
}
// you are at (x, y, z) of the big ship
function arriveHull(x, y, z, lit = 1) {
  const S = SPACE.ship, d = FALL.shadow.dir, w = FALL.shadow.side; // prettier-ignore
  hullPut(S.at[0] - d[0] * x - w[0] * z, S.at[1] - y, S.at[2] - d[2] * x - w[2] * z, FALL.shadow.yaw, lit, 0);
}
const arriveUnder = () => !!(ARRIVE.u && ARRIVE.u.on && !FALL.docked);
const ARRIVE_RADIO = { name: "Their radio", voice: "tired", id: "radio" };
// scraps of what they say to each other, by how far along you are: [x, words, voice]
const ARRIVE_SAY = [
  [-1880, "...and he says the drive is cold, and I say put your hand on it, then.", "low"],
  [-1640, "Half a bowl again. Pass it down. No, the child first.", "woman"],
  [-1080, "Whose is this? It has more holes than cloth.", "old"],
  [-640, "Pim. Away from that window. There is nothing out there.", "woman"],
  [-330, "Hold the rib. Hold it. My grandmother held this rib.", "deep"],
  [-20, "Six came back. Nobody says about the other two.", "tired"],
  [130, "Is it true about the man in the red room? They say he stood up straight.", "young"],
];
// your eyes under her are your own; the nose lies along her, and gives a little after them
function arriveEyes(dt, W) {
  const H = HELM, S = SPACE.ship, take = 1 - Math.exp(-FLY.ease * dt), ty = H.mx * take, tp = H.my * take; // prettier-ignore
  H.hold = 1;
  H.mx -= ty;
  H.my -= tp;
  H.rate[0] += (H.keyX * 1.4 - H.rate[0]) * (1 - Math.exp(-12 * dt));
  const dx = spTurn(W.yaw + clamp(spTurn(H.aim[0] - W.yaw), -0.16, 0.16) - S.yaw) * (1 - Math.exp(-1.2 * dt));
  S.yaw += dx;
  H.aim[0] = S.yaw + clamp(spTurn(H.aim[0] - S.yaw) + ty + H.rate[0] * dt, -1.5, 1.5);
  H.aim[1] = S.pitch + clamp(H.aim[1] - S.pitch + tp + H.keyY * dt, -0.6, 0.95);
  helmAxes();
}
function arriveShadowTick(dt, W) {
  const F = FALL, A = ADR, S = SPACE.ship, H = HELM, K = ARRIVE_WAY; // prettier-ignore
  W.t += dt;
  arriveEyes(dt, W);
  const U = (ARRIVE.u ||= { x: -5600, y: K.y + 520, z: 0, v: 300, vz: 0, on: false, seen: 0, hot: 0, stuck: 0, said: 0, swept: 0, roll: 0, blink: 0, kid: 0, moor: 0 }), t = W.t, once = adOnce, w = H.wish, lit = fallFact("shadow") === "lit"; // prettier-ignore
  F.wake.k = clamp(t / 2, 0, 1) * clamp((-2300 - U.x) / 900, 0, 1);
  F.eclipse = smooth(clamp((U.x + 3600) / 1700, 0, 1));
  if (U.moor) return arriveMoorTick(dt, U);
  if (t > 1.5) once("wake", () => (hudTell("Her wake. Still warm.", 3), score("dread", 5)));
  if (t > 6) once("shade", () => hudTell("There she is. She has not seen you. You are smaller than her lamps.", 4));
  if (t > 9.5 && !W.asked) {
    W.asked = t;
    const machine = !!adMeets().machine, say2 = (l, v, secs = 3) => stageSub(l, { ...ARRIVE_RADIO, voice: v || "tired", at: [2.1, 1.15, 0] }, secs); // prettier-ignore
    say2(machine ? "One small thing astern. Lit or not lit." : "There's something on the dish astern. Small.");
    if (!machine) worldAfter(3.4, () => W.asked && !W.answer && say2("Scrap. There's always scrap. Is it lit?", "young"));
    hudLine("Your lamps are burning");
    W.answer = "";
    stageAct({ say: "Switch your lamps off", most: 10, done: ok => arriveAnswer(W, ok ? "dark" : "lit") });
  }
  // (who knows how they talk to each other may answer them: hold R)
  if (W.asked && !W.answer && t > W.asked + 3.6 && (isFrom("hauler") || isFrom("guard"))) {
    adOnce("tenderhint", () => hudTell(adKeys("You know this talk. R: answer as tender nine.", "You know this talk. {X}: answer as tender nine.", "You know this talk."), 5));
    if (KEYS.KeyR) (stageActStop(), arriveAnswer(W, "tender"));
  }
  if (W.asked && !W.answer && KEYS.KeyF) (stageActStop(), arriveAnswer(W, "dark"));
  if (W.answer && !W.over && t > W.answerAt + 3.2) W.over = 1;
  const dark = fallFact("shadow") === "dark";
  if (dark) A.power = 0.05;
  PLACE.adrift.sun.on = 0; // (the lamp of the wreck's side: far behind)
  SPACE.lamp = U.blink > 0 ? (Math.floor(U.blink * 5) % 2 ? 1 : 0) : dark ? 0 : lit ? 1 : 0;
  U.blink = Math.max(0, U.blink - dt);
  // how fast: far off she comes at you; under her it is you who says
  const near = U.x > K.x0, go = !near ? (W.over || U.x < K.x0 - 700 ? clamp((K.x0 - U.x) * 0.3, 60, 420) : clamp((K.x0 - 60 - U.x) * 0.3, 0, 420)) : lit ? 46 + 14 * w[0] : w[0] > 0.2 ? 24 + 17 * w[0] : w[0] < -0.2 ? 24 + 25 * w[0] : 24; // prettier-ignore
  U.v += (go - U.v) * (1 - Math.exp(-(near ? 1.5 : 1.1) * dt));
  U.x += U.v * dt;
  for (let i = 0; i < 3; i++) S.vel[i] = W.dir[i] * Math.min(U.v, 60) * 0.4;
  if (near && !U.on) ((U.on = true), hudLine("Creep along under her. Keep out of the lamps"), hudTell(adKeys("A, D: to the side. Q, E: down, up. W: faster. S: stop.", "Left stick: to the side, faster, stop.", "Left thumb: to the side, faster, stop."), 6)); // prettier-ignore
  U.dive = clamp((U.dive || 0) + (U.on ? w[2] * 9 * dt : 0), -26, 7); // (down, away from her: her lamps throw wider there)
  U.y += (K.y + U.dive - U.y) * (1 - Math.exp(-(near ? 1.2 : clamp((U.x + 4200) / 2200, 0, 0.8)) * dt));
  U.vz += ((U.on ? w[1] * 17 : 0) - U.vz) * (1 - Math.exp(-2.4 * dt));
  U.z = clamp(U.z + U.vz * dt, -K.wide, K.wide);
  if (Math.abs(U.z) >= K.wide - 0.01 || (U.dive > 6.9 && w[2] > 0.3)) {
    U.vz *= 0.5;
    // (too near: something of hers scrapes along yours)
    if (U.on && (U.scrape = (U.scrape || 0) + dt) > 0.25 && t > (U.scrapeAt || 0)) ((U.scrapeAt = t + 2.2), (U.scrape = 0), sfx("adtear", null, 0.3), stageShake(0.35, 0.5), (A.joltV[0] += 0.7), (U.hot = Math.min(0.38, U.hot + 0.2)), once("scrape", () => hudTell("Her ribs, along your roof. They'll have felt that somewhere.", 3)));
  }
  U.roll += ((U.on ? w[1] * 0.12 : 0) - U.roll) * (1 - Math.exp(-3 * dt));
  S.roll = U.roll + Math.sin(t * 0.7) * 0.006;
  S.pitch += (0.09 - S.pitch) * (1 - Math.exp(-0.6 * dt));
  arriveHull(U.x, U.y + Math.sin(t * 0.5) * 0.6, U.z);
  if (!U.on) return;
  if (U.x > -1960) once("drives", () => (score("wonder", 4), sfx("adhum", null, 1), hudTell("Her drives. You feel them in your teeth.", 3.4)));
  while (U.said < ARRIVE_SAY.length && U.x > ARRIVE_SAY[U.said][0]) { const l = ARRIVE_SAY[U.said++]; stageSub(l[1], { ...ARRIVE_RADIO, voice: l[2], id: "radio" + U.said, at: [2.1, 1.15, 0] }, 4.6); } // prettier-ignore
  if (U.x > -1580) once("lamp1", () => (score("hunt", 4), hudTell(isFrom("guard") ? "You have swung a lamp like that, night after night. You know how long a tired hand takes to stop." : "A lamp, looking for something. Wait until it has gone by.", 4)));
  if (U.x > -440) once("wound", () => (sfx("adtear", null, 0.25), hudTell("Something went through her here once. Nobody has closed it.", 4)));
  if (U.x > ARRIVE_MOUTH.x - 110) once("mouth", () => (score("hunt", 4), hudTell("A hangar, open. Keep to the edge, out of its light.", 4)));
  // the child who looks out
  const kx = U.x + 562;
  if (kx > -75 && kx < 40) {
    if (!U.kid) ((U.kid = 1), score("wonder", 3), hudTell(adKeys("Somebody small looks straight at you. F: blink your lamp.", "Somebody small looks straight at you. X: blink your lamp.", "Somebody small looks straight at you."), 5)); // prettier-ignore
    const D = PLAYWITH.pad.down || H.pad;
    if ((KEYS.KeyF || D[2] || (H.touch && H.touch.net)) && U.kid === 1) ((U.kid = 2), (U.kidT = t), (U.blink = 1.2), arriveFact("wave", true), sfx("switch", null, 0.7), worldAfter(1.5, () => hudTell("A small hand goes up. Nobody else has seen it.", 3.4)));
  }
  arriveLook(dt, U, lit);
  if (U.x > K.x1 - 60) once("lock", () => (hudTell(fallFact("shadow") === "lit" ? "A freight lock, high on her side. Its lamp comes on." : "A freight lock, high on her side. Nobody at it.", 4), hudLine("")));
  if (U.x >= K.x1 - 6) arriveMoor(U);
}
// your hand was on the switch, or it was not
function arriveAnswer(W, how) {
  if (W.answer) return;
  const machine = !!adMeets().machine, said = { dark: machine ? "Cold. Scrap. Written down." : "Not lit. Scrap.", lit: machine ? "Warm. Warm. Telling somebody." : "It's warm, that thing. Go and wake somebody.", tender: "Nine? You're late. Lower lock." }[how]; // prettier-ignore
  W.answer = how;
  W.answerAt = W.t;
  fallFact("shadow", how === "lit" ? "lit" : "dark");
  if (how !== "lit") sfx("switch", null, 1);
  hudLine("");
  worldAfter(1, () => stageSub(said, { ...ARRIVE_RADIO, voice: "young", at: [2.1, 1.15, 0] }, 3));
}
// where lamp i throws its light now, at the height you fly at: [x, z]
function arriveSpot(i, t, o) {
  const L = ARRIVE_LAMPS[i], a = t * L.s[2] + L.s[3], U = ARRIVE.u; // prettier-ignore
  o[0] = L.x + Math.cos(a * 0.5) * L.s[1];
  o[1] = L.z * 0.3 + Math.sin(a) * L.s[0];
  // (it has you: it comes after you)
  if (L.on > 0 && U) ((o[0] = lerp(o[0], U.x, L.on)), (o[1] = lerp(o[1], U.z, L.on)));
  return o;
}
const ARRIVE_SP = [0, 0];
function arriveLook(dt, U, lit) {
  const t = (ARRIVE.t += dt), r = 11.5 - (U.dive || 0) * 0.22; // prettier-ignore
  let hit = 0;
  U.stuck = Math.max(0, U.stuck - dt);
  for (let i = 0; i < ARRIVE_LAMPS.length; i++) {
    const L = ARRIVE_LAMPS[i], p = arriveSpot(i, t, ARRIVE_SP), d = len2(p[0] - U.x, p[1] - U.z), near = Math.abs(L.x - U.x) < 130; // prettier-ignore
    if (d < r && !U.stuck) hit = Math.max(hit, 1);
    L.on = clamp((L.on || 0) + (near && (lit || (U.stuck > 0.6 && U.by === i)) ? dt * 1.6 : -dt * 0.7), 0, 1);
    if (d < r) U.lampBy = i;
  }
  const M = ARRIVE_MOUTH;
  if (Math.abs(U.x - M.x) < M.l / 2 - 4 && Math.abs(U.z) < M.w - 2) ((hit = Math.max(hit, 0.45)), (U.lampBy = -1));
  U.lightK = (U.lightK || 0) + (hit - (U.lightK || 0)) * (1 - Math.exp(-9 * dt)); // (it falls in through your window)
  U.hot = clamp(U.hot + (hit ? dt * hit : -dt * 0.6), 0, 1);
  if (hit && U.hot > 0.05 && !U.gasp) ((U.gasp = true), sfx("adheart", null, 1), sfx("shiplock", null, 0.4));
  if (!hit) U.gasp = false;
  if (U.hot < (isFrom("guard") ? 0.8 : 0.42) || lit) return; // (a guard knows how to go with a lamp)
  U.hot = 0;
  U.stuck = 5;
  U.by = U.lampBy;
  U.swept++;
  arriveFact("swept", Math.min(3, U.swept));
  sfx("raidHorn", null, 0.35);
  const words = U.swept === 1 ? ["There. Something moved. Low, astern.", "Scrap moves. Write it down."] : ["There it is again. Scrap does not steer.", "Wake the low lock. Quietly."]; // prettier-ignore
  stageSub(words[0], { ...ARRIVE_RADIO, voice: "young", at: [2.1, 1.15, 0] }, 2.4);
  worldAfter(2.7, () => stageSub(words[1], { ...ARRIVE_RADIO, at: [2.1, 1.15, 0] }, 3));
  if (U.swept >= 2) worldAfter(2.7, () => fallFact("shadow", "lit"));
  else hudTell("The light stays on you. Do nothing. ...It goes on.", 4);
}

// ---------- the mooring, by hand: out from under her between two fins, to the left, and up to the arm of the freight lock ----------
// the way there, in her metres; you may be so far off it before her plates are in your way
const ARRIVE_RUN = [[472, -196, 0], [480, -196, -70], [482, -192, -170], [482, -172, -268], [480, -110, -276], [478, -84, -258], [478, -70, -236]]; // prettier-ignore
const ARRIVE_NEAR = { k: 0, d: 0, p: [0, 0, 0], way: [0, 0, 0] };
// how far along it you are (0..6), and the nearest spot of it
function arriveAlong(p, o = ARRIVE_NEAR) {
  o.d = 1e9;
  for (let i = 0; i < ARRIVE_RUN.length - 1; i++) {
    const a = ARRIVE_RUN[i], b = ARRIVE_RUN[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = d[0] ** 2 + d[1] ** 2 + d[2] ** 2, u = clamp(((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1] + (p[2] - a[2]) * d[2]) / n, 0, 1), q = [a[0] + d[0] * u, a[1] + d[1] * u, a[2] + d[2] * u], l = len3(p[0] - q[0], p[1] - q[1], p[2] - q[2]); // prettier-ignore
    if (l < o.d) ((o.d = l), (o.k = i + u), (o.p = q), (o.way = d.map(v => v / Math.sqrt(n))));
  }
  return o;
}
function arriveMoor(U) {
  U.moor = 0.001;
  U.at = [U.x, U.y, U.z];
  U.sp = [Math.min(U.v, 30), 0, U.vz];
  U.idle = 0;
  score("wonder", 5);
  hudLine("Bring her to the lock: left, between the fins, then up");
  hudTell(adKeys("A: to the left. E: up. W, S: ahead, back. Touch her softly.", "Left stick: left. The cross: up.", "Left thumb: left. She rises by herself there."), 6);
}
function arriveMoorTick(dt, U) {
  const w = HELM.wish, S = SPACE.ship, p = U.at, v = U.sp, D = ARRIVE_LOCK.ship, still = Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) < 0.1, lit = fallFact("shadow") === "lit"; // prettier-ignore
  U.moor += dt;
  U.lightK = (U.lightK || 0) * Math.exp(-2 * dt);
  const N = arriveAlong(p), left = len3(p[0] - D[0], p[1] - D[1], p[2] - D[2]), slow = clamp(left / 40, 0.16, 1); // prettier-ignore
  U.idle = still ? U.idle + dt : Math.max(0, U.idle - dt * 3);
  const want = [w[0] * 12, w[2] * 15, w[1] * 24];
  // nobody at the stick: a winch of theirs finds you, and it isn't gentle
  if (U.idle > 14 && !U.winch) ((U.winch = true), sfx("shiplock", null, 0.8), stageShake(0.4, 0.8), hudTell("A line comes down out of the dark and has you. Their winch turns.", 4));
  // (and somebody who only runs her against her fins gets it too, and it doesn't let go again)
  if (N.k > (U.far || 0) + 0.04) ((U.far = N.k), (U.farAt = U.moor));
  if (U.winch !== 2 && !U.docking && U.moor > (U.farAt || 0) + 30) (U.winch || (sfx("shiplock", null, 0.8), stageShake(0.4, 0.8), hudTell("A line comes down out of the dark and has you. Their winch turns.", 4)), (U.winch = 2));
  if (U.winch === true && !still) ((U.winch = false), (U.idle = 0));
  if (U.winch) for (let i = 0; i < 3; i++) want[i] = left < 30 ? ((D[i] - p[i]) / left) * 7 : N.way[i] * 13 + (N.p[i] - p[i]) * 0.3; // (along the way, and in to the arm)
  else if (PLAYWITH.now === "touch" && N.k > 3) want[1] += 9; // (a thumb has no up)
  for (let i = 0; i < 3; i++) v[i] += (want[i] * (U.winch ? 1 : slow + 0.12) - v[i]) * (1 - Math.exp(-1.7 * dt));
  for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
  // her fins and plates: they throw you back
  const M = arriveAlong(p), room = M.k > 5 ? 7 : 17; // prettier-ignore
  if (M.d > room) {
    const e = 1 - Math.exp(-6 * dt) , hard = len3(v[0], v[1], v[2]); // prettier-ignore
    for (let i = 0; i < 3; i++) ((p[i] += (M.p[i] + ((p[i] - M.p[i]) * room) / M.d - p[i]) * e), (v[i] *= Math.exp(-3 * dt)));
    if (hard > 7 && U.moor > (U.bumpAt || 0)) ((U.bumpAt = U.moor + 1.6), (U.bumps = (U.bumps || 0) + 1), sfx("hullhit", null, 0.6), sfx("adtear", null, 0.3), stageShake(0.5, 0.6), (ADR.joltV[2] += 0.9));
  }
  S.roll += (clamp(v[2] * 0.012, -0.2, 0.2) - S.roll) * (1 - Math.exp(-2 * dt));
  S.pitch += (clamp(v[1] * 0.008, -0.1, 0.1) - S.pitch) * (1 - Math.exp(-2 * dt));
  U.clamp = Math.max(0, (U.clamp || 0) - dt * 0.8);
  for (let i = 0; i < 3; i++) S.vel[i] = 0;
  arriveHull(p[0], p[1], p[2]);
  U.x = p[0], U.z = p[2]; // prettier-ignore
  if (N.k > 2.7) adOnce("up", () => (score("dread", 5), hudLine("Up along her side to the lamp on the lock"), hudTell("Out from under her. Her side goes up and up.", 3.5)));
  if (left < 26) adOnce("arm", () => (hudLine("Lay her against the arm"), hudTell("Slowly now. The arm is on your right.", 3)));
  // against the arm: the clamps bite. How hard, and how often you hit her on the way, is heard inside
  if (left < 3.2 && !U.docking) {
    const hard = U.winch || len3(v[0], v[1], v[2]) > 4 || (U.bumps || 0) > 1;
    U.docking = 0.001;
    U.clamp = 1;
    arriveFact("knock", hard ? "hard" : "soft");
    sfx("fallclamp", null, hard ? 1 : 0.55);
    stageShake(hard ? 0.7 : 0.25, 0.8);
  }
  if (U.docking) {
    for (let i = 0; i < 3; i++) ((p[i] += (D[i] - p[i]) * (1 - Math.exp(-3 * dt))), (v[i] = 0));
    if ((U.docking += dt) > 1.7) (sfx("fallclamp", null, 0.5), arriveDocked(U));
  }
  void lit;
}
function arriveDocked(U) {
  const F = FALL, A = ADR, S = SPACE.ship, H = HELM; // prettier-ignore
  F.docked = true;
  U.on = false;
  S.roll = S.pitch = 0;
  H.hold = 0;
  A.power = 0.45;
  for (let i = 0; i < 3; i++) S.vel[i] = 0;
  U.at = [...ARRIVE_LOCK.ship];
  arriveHull(...ARRIVE_LOCK.ship);
  A.go = "docked";
  F.shadowEnd = true;
  if (!fallFact("shadow")) fallFact("shadow", "dark");
  PLACE.kit.lock.door.want = 1;
  PLACE.kit.lock.door.rate = 0.62;
  adRise();
  hudTell(fallFact("shadow") === "dark" && arriveFact("knock") !== "hard" ? "You hang on her like a crumb on a sleeve. Nobody has noticed." : arriveFact("knock") === "hard" && fallFact("shadow") === "dark" ? "They heard that, inside. Somebody over there is walking to this lock." : "Somebody over there is walking to this lock.", 4.5);
  hudLine("Go into the lock, and shut the door behind you");
  worldNear("bigship", true);
  if (QUEST.on) saveNow();
}

// ---------- what of it is drawn with the lights of space (39b calls it after its own) ----------
const ARRIVE_P = new Float64Array(3), ARRIVE_Q = new Float64Array(3); // prettier-ignore
// a light of hers at (x, y, z) of her own metres: a glow, and what it throws
function arriveLamp(x, y, z, size, c, on, reach = 0) {
  const p = hullAt(x, y, z, ARRIVE_P);
  if (size) spaceSprite(0, p[0], p[1], p[2], p[0], p[1], p[2], size, c[0] * on, c[1] * on, c[2] * on);
  if (reach) spaceLight(p[0], p[1], p[2], reach, c[0] * on, c[1] * on, c[2] * on);
}
const ARRIVE_AMBER = [1, 0.58, 0.24], ARRIVE_PALE = [0.62, 0.82, 1]; // prettier-ignore
// the first look at her from outside: eight wide, low lights far apart along her side bring out plate after plate (ARRIVE.edge: when they began)
function arriveSize(time) {
  if (!ARRIVE.edge || !FALL.big || !FALL.big.on) return;
  const k = 0.8 * smooth(clamp((time - ARRIVE.edge) / 1.8, 0.15, 1)); // prettier-ignore
  for (let i = 0; i < 8; i++) { const p = hullAt(lerp(BULK.x0 + 200, BULK.x1 - 200, i / 7), -40 + 120 * (i % 2), 430, ARRIVE_P); spaceLight(p[0], p[1], p[2], 640, 1.5 * k, 0.95 * k, 0.5 * k); } // prettier-ignore
}
function arriveDraw(time) {
  arriveSize(time);
  const A = ARRIVE, U = A.u, G = FALL.big; // prettier-ignore
  if (!A.belly) return;
  const show = !!U && adHere() && G && G.on && !!FALL.shadow && U.x > -4600;
  A.belly.hidden = !show;
  for (const [i, k] of A.kids.entries()) k.hidden = !show || U.x > -480 || U.x < -900 || (U.kid === 2 && time * 0 + FALL.shadow.t - U.kidT > 0.9 ? 1 : 0) !== i;
  if (!show) return;
  A.belly.mat.set(G.thing.mat);
  const ux = U.moor || FALL.docked ? U.at[0] : U.x, uz = U.moor || FALL.docked ? U.at[2] : U.z, Y = -163, m = G.thing.mat; // prettier-ignore
  { const e = hullAt(-564, ARRIVE_WAY.y - 1.4 + 0.72, 23.2, ARRIVE_P); for (const k of A.kids) { k.mat.set(m); for (let i = 0; i < 3; i++) k.mat[12 + i] = e[i]; } } // prettier-ignore
  // rows of small lamps along her keel, warm; every ninth is cold
  for (let i = Math.max(0, Math.floor((ux + 1850) / 50) - 2), n = 0; n < 16; i++, n++) {
    const x = -1850 + i * 50, q = i % 2 ? 1 : -1, c = i % 9 === 4 ? ARRIVE_PALE : ARRIVE_AMBER, on = hash(i * 7.7) > 0.86 ? 0.3 + 0.7 * spNoise(time, i) : 1; // prettier-ignore
    if (x > 640 || (x > -430 && x < -170) || Math.abs(x - ARRIVE_MOUTH.x) < 45) continue;
    arriveLamp(x, Y - 8, q * 11, 2.2, c, on, n < 7 ? 62 : 0);
    arriveLamp(x, Y - 8, q * 11, 0.5, [2, 1.5, 1], on);
  }
  for (const R of ARRIVE_ROOMS) {
    const d = Math.abs(R.x - ux);
    if (d > 420) continue;
    const alone = R.kind === "alone", c = R.kind === "bunks" ? [0.9, 0.42, 0.2] : alone ? [0.7, 0.42, 0.24] : [1.5, 0.95, 0.5]; // prettier-ignore
    arriveLamp(R.x, ARRIVE_WAY.y + 2.6, R.q * 25.2, 0, c, 2.6, 19);
    if (d > 45) arriveLamp(R.x, ARRIVE_WAY.y + 1.4, R.q * 22, 9, c, 0.14 * clamp((d - 45) / 60, 0, 1));
  }
  // the welders in the wound
  if (ux > -900 && ux < 0) for (let i = 0; i < 5; i++) { const x = -400 + i * 48 + 8 * hash(i), z = (hash(i * 3.3) - 0.5) * 96, y = Y - 4 + 14 * hash(i * 5.1), on = Math.sin(time * 1.1 + i * 2.2) > 0.1 && spNoise(time * 3, i * 9) > 0.3 ? 1 : 0; if (on) { arriveLamp(x, y, z, 5, [0.6, 0.85, 1.2], 1.2, 70); arriveLamp(x, y, z, 0.8, [3, 3.2, 3.4], 1); for (let j = 0; j < 7; j++) { const u = (time * (0.7 + hash(j)) + hash(j * 7 + i)) % 1, a = hash(j * 3 + i + Math.floor(time * 2)) * 6.28; arriveLamp(x + Math.cos(a) * 9 * u, y - 14 * u * u, z + Math.sin(a) * 9 * u, 0.35, [2.4, 1.3, 0.4], 1 - u); } } } // prettier-ignore
  // the hangar's light: a wall of warm haze that falls out of her
  const M = ARRIVE_MOUTH, md = Math.abs(ux - M.x); // prettier-ignore
  if (md < 700) {
    const k = 0.05 + 0.02 * Math.sin(time * 0.6);
    for (let i = 0; i < 6; i++) { const x = M.x - 32 + i * 13, a = hullAt(x, Y + 10, 0, ARRIVE_P), b = hullAt(x, Y - 95, 0, ARRIVE_Q); spaceSprite(0, a[0], a[1], a[2], b[0], b[1], b[2], 19, k * 1.5, k * 0.95, k * 0.5); } // prettier-ignore
    for (const x of [-22, 18]) arriveLamp(M.x + x, Y + 26, 0, 0, [1.9, 1.25, 0.7], 1.5, 90);
    // (somebody welds in there; a small craft goes home)
    if (spNoise(time * 2, 4) > 0.5) arriveLamp(M.x + 12, Y + 14, 9, 3, [0.6, 0.85, 1.2], 1.4, 40);
  }
  // her lamps: a housing, a beam in three lengths, a bright spot at its end
  if (!FALL.docked) for (let i = 0; i < ARRIVE_LAMPS.length; i++) {
    const L = ARRIVE_LAMPS[i];
    if (Math.abs(L.x - ux) > 900) continue;
    const s = arriveSpot(i, A.t, ARRIVE_SP), y0 = Y - 12, h = ARRIVE_WAY.y - y0, c = L.on > 0.3 ? [1.25, 0.8, 0.55] : [0.7, 0.88, 1.1]; // prettier-ignore
    for (const [a, b, w, k] of [[0, 1, 4, 0.34], [0.4, 2.2, 8.5, 0.2], [1.2, 4.6, 15, 0.11]]) { const p = hullAt(lerp(L.x, s[0], a), y0 + h * a, lerp(L.z, s[1], a), ARRIVE_P), q = hullAt(lerp(L.x, s[0], b), y0 + h * b, lerp(L.z, s[1], b), ARRIVE_Q); spaceSprite(0, p[0], p[1], p[2], q[0], q[1], q[2], w, c[0] * k, c[1] * k, c[2] * k); } // prettier-ignore
    arriveLamp(L.x, y0 - 1.5, L.z, 5, c, 1.3);
    arriveLamp(L.x, y0 - 1.5, L.z, 1.3, [2.6, 2.8, 3], 1, 45);
  }
  // it falls on you: the whole window goes white
  if (U.lightK > 0.02) { const f = SPACE.fwd, e = SPACE.eye, x = e[0] + f[0] * 6, y = e[1] + f[1] * 6 + 3, z = e[2] + f[2] * 6, k = U.lightK * (U.lampBy < 0 ? 0.22 : fallFact("shadow") === "lit" ? 0.22 : 0.5); spaceSprite(0, x, y, z, x, y, z, 17, 0.75 * k, 0.9 * k, 1.05 * k); } // prettier-ignore
  // (somebody once hung lamps along the way up to it; half of them still burn)
  if (U.moor && !FALL.docked) for (let i = 1; i < 13; i++) { const k = (i / 13) * 6, a = ARRIVE_RUN[Math.floor(k)], b = ARRIVE_RUN[Math.floor(k) + 1], e = k % 1, up = k > 3 ? 0 : 14; if (i % 4 === 1) continue; arriveLamp(lerp(a[0], b[0], e) + 20, lerp(a[1], b[1], e) + up, lerp(a[2], b[2], e) + (k > 3 ? 14 : 0), 1.5, ARRIVE_AMBER, 0.7 + 0.3 * Math.sin(time * 2 + i), 30); } // prettier-ignore
  // the freight lock's own lamp
  if (ux > 100) { const q = ARRIVE_LOCK, on = fallFact("shadow") === "lit" || U.clamp > 0 || FALL.docked ? 1 : 0.45; arriveLamp(q.x, q.y + 2.8, q.z - 0.6, 3, ARRIVE_AMBER, on); arriveLamp(q.x, q.y + 3, q.z - 5, 0, [1.4, 0.85, 0.42], on, 34); if (U.moor && !FALL.docked) for (const z of [-30, -80, -130, -180]) (arriveLamp(478 - 18, Y - 9, z, 2.4, ARRIVE_AMBER, 1, 74), arriveLamp(478 - 18, Y - 9, z, 0.5, [2, 1.5, 1], 1)); if (U.moor || FALL.docked) { arriveLamp(q.x - 34, q.y + 8, -226, 0, [1, 0.62, 0.32], 1, 60); arriveLamp(q.x + 36, q.y - 14, -228, 0, [0.5, 0.65, 0.85], 1, 60); if (U.clamp > 0) for (const s of [-1, 1]) arriveLamp(q.x + 2.6 * s, q.y, q.z - 1, 2.6, [1.8, 1.1, 0.5], U.clamp); } } // prettier-ignore
}
// the light of her lamps in your cabin
function arriveTick(dt) {
  if (typeof arriveBoard === "function") arriveBoard(dt);
  const A = ARRIVE;
  if (adHere()) arriveSmokeTick(dt);
  if (!A.glare || !adHere()) return;
  A.glare.on = A.u && !FALL.docked ? A.u.lightK * (A.u.lampBy < 0 ? 0.35 : 1) : 0;
}

// ---------- the two ships, from outside: once, while his words are still in the air ----------
// ---------- the cabin after the blow ----------
// the boarding remembers the crossing (cross.*): what they were told of you, and what the wall answers when they knock
const arriveLook0 = () => { const n = fact("cross.seen"); return n === 2 ? "The patrol counted two. I count one. Look round." : n === 1 ? "The patrol says one aboard. Patrols are lazy. Look round." : n === 0 ? "She's down as a dead ship. Look round anyway." : "Look round."; }; // prettier-ignore
function arriveKnock(grab) {
  const w = fact("cross.wall"), wall = [CRAWL.x, 0.6, -2.0]; // prettier-ignore
  if (!w || !grab) return;
  sfx("crossknock", wall, 1);
  if (w === "packed") worldAfter(2, () => hudTell("Three knocks. The pipe you packed says nothing.", 3));
  else worldAfter(1.9, () => (sfx("crossknock", w === "rigged" ? [-6, 1, 0.4] : wall, 0.7), hudTell(w === "rigged" ? "Three knocks. Three come back, from the stern." : "Three knocks. The pipe beside your ear gives three back.", 3)));
}
const arriveHeard = () => ({ packed: "Solid. Nothing in there.", rigged: "It's back there, by the drive. Not here.", left: "...It's a pipe. They all do that." })[fact("cross.wall")] || "Pipes. Nothing."; // prettier-ignore
const arriveKnows = () => !!fact("cross.wall") || !!fact("cross.job.knock");
function* arriveCabin(P, hold) {
  const A = ARRIVE, [helm] = P.rooms, S = { solid: false }, o = { wear: 1, solid: false }, K = [0.05, 0.045, 0.05], part = (name, room, at, f, q = {}) => { const m = Object.assign(new Mover(name, room, at), { mat: matMove(...at), hidden: true, ...q }); f((...a) => m.box(...a)); P.movers.push(m); return m; }; // prettier-ignore
  A.glare = helm.lamp(2.3, 2.1, 0, { bare: true, pure: true, shadow: false, on: 0, power: 26, reach: 7, dir: [-0.9, -0.5, 0], c: [0.8, 0.9, 1], fill: 0.5 });
  // a plate of the ceiling, down on one side; the wires that held it; a burnt hole in the wall with fire still in its edges
  A.plate = part("ar plate", hold, [-1.0, 2.16, 0.86], b => { b(-0.42, -0.72, -0.012, 0.42, 0, 0.012, [0.3, 0.27, 0.27], o); b(-0.4, -0.7, -0.03, 0.4, -0.66, 0.03, [0.55, 0.36, 0.18], o); for (const x of [-0.36, 0.3]) for (const y of [-0.6, -0.12]) b(x, y, -0.018, x + 0.05, y + 0.05, 0.018, RIM, S); b(-0.2, -0.5, -0.016, 0.1, -0.2, 0.016, K, { ...S, rim: 0 }); }); // prettier-ignore
  A.wires = [[-0.72, 0.62, 0.85, 0.2], [-0.8, 0.6, 0.62, -0.1], [-4.55, 1.2, 1.05, 0.1]].map(([x, z, l, a], i) => part("ar wire" + i, hold, [x, 2.2, z], b => { for (let k = 0; k < 6; k++) b(-0.008 + a * 0.04 * Math.sin(k), (-l * (k + 1)) / 6 - 0.005, -0.008 + 0.012 * Math.sin(k * 1.7 + i), 0.008 + a * 0.04 * Math.sin(k), (-l * k) / 6, 0.008 + 0.012 * Math.sin(k * 1.7 + i), [[0.45, 0.16, 0.1], [0.12, 0.12, 0.14], [0.5, 0.38, 0.16]][i], { ...S, kind: "rubber", rim: 0 }); b(-0.014, -l - 0.03, -0.014, 0.014, -l, 0.014, [0.75, 0.5, 0.25], S); })); // prettier-ignore
  A.gash = part("ar gash", hold, [-4.9, 1.45, 2.06], b => { b(-0.42, -0.34, -0.008, 0.38, 0.36, 0, K, { ...S, rim: 0 }); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, r = 0.3 + 0.12 * hash(i * 3), x = Math.cos(a) * r, y = Math.sin(a) * r * 0.86; b(x - 0.05, y - 0.02, -0.02 - 0.05 * hash(i), x + 0.05, y + 0.02, -0.006, i % 3 ? [0.26, 0.2, 0.19] : [1, 0.36, 0.09], { ...S, turn: [0, 0, a + 1.57], ...(i % 3 ? { wear: 1 } : { glow: 0.35, lampless: true }) }); } }); // prettier-ignore
  A.ember = hold.lamp(-4.9, 1.45, 1.8, { bare: true, pure: true, shadow: false, on: 0, power: 3, reach: 3.6, dir: [0, 0, -1], c: [1, 0.36, 0.1], fill: 0.4 });
  A.arc = hold.lamp(-0.72, 1.32, 0.6, { bare: true, pure: true, shadow: false, on: 0, power: 5, reach: 3.4, dir: [-0.4, -0.3, -0.6], c: [0.55, 0.8, 1], fill: 0.4 });
  yield;
}
const arriveCloud = (x, y, z, r, thick, life) => ARRIVE.smoke.push({ at: [x, y, z], r, top: thick, thick: 0, life, t: 0, seed: x * 3.1 + z, lit: [] });
// the blow has just landed (thrown: you sat at the helm). Also when a save opens there
function arriveHit(thrown) {
  const A = ARRIVE;
  A.smoke = [];
  A.edge = 0;
  A.swing = thrown ? 1.5 : 0.1;
  A.swingV = 0;
  A.hitT = thrown ? 0 : 8;
  if (thrown) (scoreHit("blow"), stageShake(1, 1.6));
  score("dread", 2);
  arriveCloud(1.0, 0.7, 0.2, 1.1, 0.26, 26);
  arriveCloud(-1.1, 0.75, 1.1, 0.9, 0.2, 48);
  arriveCloud(-4.8, 0.7, 1.3, 1.0, 0.3, 60);
}
// the inner door flies up: cold light, and what was in the lock rolls in along the floor
function arriveDoorGoes() {
  scoreHit("turn");
  stageNudge([-3.3, 1.15, 0.9], 1.4);
  arriveCloud(-3.3, 0.1, 2.0, 0.6, 0.42, 14);
  arriveCloud(-3.25, -0.5, 1.1, 0.7, 0.3, 11);
}
function arriveSmokeTick(dt) {
  const A = ARRIVE, i = adAt(), hurt = i >= 1 && i < 7; // prettier-ignore
  for (let k = A.smoke.length; k--; ) { const s = A.smoke[k]; s.t += dt; s.life -= dt; s.thick = s.top * Math.min(1, s.t * 0.9, Math.max(0, s.life / 6)); if (s.life <= 0 || i !== 1) A.smoke.splice(k, 1); } // prettier-ignore
  if (!A.plate) return;
  A.plate.hidden = A.gash.hidden = i < 1;
  for (const w of A.wires) w.hidden = i < 1;
  if (i < 1) return void (A.ember.on = A.arc.on = 0);
  A.hitT = (A.hitT || 0) + dt;
  // it swings out, and what little weight there is brings it back
  A.swingV = (A.swingV || 0) + (-(A.swing || 0) * (ADR.float ? 0.15 : 13) - (A.swingV || 0) * (ADR.float ? 0.1 : 0.55)) * dt + ADR.joltV[1] * dt * 0.8;
  A.swing = clamp((A.swing || 0) + A.swingV * dt, -0.5, 1.5);
  const m = A.plate.mat, c = Math.cos(A.swing), s = Math.sin(A.swing); // prettier-ignore
  spacePose(m, -1.0, 2.16, 0.86, 0.05, 0, 0);
  ((m[5] = c), (m[6] = s), (m[9] = -s), (m[10] = c), (m[4] = m[8] = 0));
  A.wires.forEach((w, k) => { const at = [[-0.72, 0.62], [-0.8, 0.6], [-4.55, 1.2]][k]; spacePose(w.mat, at[0], 2.2, at[1], k, 0, (A.swing * 0.35 + 0.04 * Math.sin(time * 1.3 + k)) * (k ? 1 : -1)); }); // prettier-ignore
  A.ember.on = hurt ? (0.5 + 0.35 * spNoise(time * 1.4, 3)) * clamp(1.2 - A.hitT / 70, 0.12, 1) : 0;
  const zap = i === 1 && spNoise(time * 0.9, 7) > 0.86 && Math.sin(time * 47) > -0.2 ? 1 : 0;
  if (zap && !A.zap && Math.random() < 0.5) sfx("rattle", [-0.72, 1.3, 0.6], 0.25);
  A.zap = zap;
  A.arc.on = zap;
}

// ================= aboard =================
// the floor of the ways over the low passage: bars you can look down through (content/bigship.js calls it). Two of the watch walk under it
const ARRIVE_PIT = { x0: 1, x1: 12, z0: 42.6, z1: 44.2, y: -2.6 };
function arriveTrench(r, movers, L) {
  const P = ARRIVE_PIT, o = { wear: 1 }, soft = { wear: 1, solid: false }, W = [0.27, 0.25, 0.27], RUST = [0.4, 0.23, 0.14], mid = (P.z0 + P.z1) / 2; // prettier-ignore
  r.bounds[4] = -2.9;
  r.box(P.x0, P.y - 0.2, P.z0 - 0.3, P.x1, P.y, P.z1 + 0.3, [0.2, 0.19, 0.21], { kind: "deck", wear: 1, solid: false });
  for (const [z, d] of [[P.z0 - 0.3, 0.12], [P.z1 + 0.18, 0.12]]) for (let x = P.x0; x < P.x1; x += 1.1) r.box(x + 0.01, P.y, z, x + 1.09, -0.3, z + d, W.map(v => v * (0.8 + 0.4 * hash(x + z))), soft); // prettier-ignore
  for (const x of [P.x0 - 0.1, P.x1]) r.box(x, P.y, P.z0 - 0.3, x + 0.1, -0.05, P.z1 + 0.3, [0.05, 0.05, 0.06], soft);
  for (const y of [-0.62, -2.1]) pipe(r, [P.x0, y, P.z0 - 0.08], [P.x1, y, P.z0 - 0.08], 0.09, y < -1 ? RUST : STEEL, { joints: 1.7 });
  // the bars, and what they lie on
  for (let x = P.x0 + 0.06; x < P.x1; x += 0.135) r.box(x, -0.05, P.z0, x + 0.035, 0, P.z1, [0.36, 0.32, 0.31], soft);
  for (const z of [P.z0, mid - 0.03, P.z1 - 0.06]) r.box(P.x0, -0.11, z, P.x1, -0.012, z + 0.06, RUST, soft);
  for (let x = P.x0 + 1.8; x < P.x1; x += 1.85) r.box(x, -0.26, P.z0 - 0.3, x + 0.09, -0.05, P.z1 + 0.3, [0.2, 0.19, 0.22], soft);
  for (const z of [P.z0 - 0.07, P.z1]) r.box(P.x0, 0, z, P.x1, 0.012, z + 0.07, [0.62, 0.42, 0.16], { kind: "hazard", solid: false });
  // their lantern: its light comes up through the bars and walks along the roof
  L.under = r.lamp(6.5, P.y + 0.75, mid, { bare: true, pure: true, shadow: true, on: 0, power: 26, reach: 9, cone: 132, dir: [0.05, 1, 0.02], c: [1, 0.66, 0.34], fill: 0.12 });
  L.under2 = r.lamp(6.5, P.y + 2.0, mid, { bare: true, pure: true, shadow: false, on: 0, power: 7, reach: 5, dir: [0, -1, 0], c: [1, 0.62, 0.32], fill: 0.5 });
  const m = (L.lantern = Object.assign(new Mover("ar lantern", r, [6.5, P.y + 0.7, mid]), { hidden: true })); // prettier-ignore
  for (const [y, w] of [[0, 0.07], [0.2, 0.07]]) m.box(-w, y, -w, w, y + 0.03, w, RUST, soft);
  m.box(-0.045, 0.03, -0.045, 0.045, 0.2, 0.045, [1, 0.74, 0.42], { glow: 0.7, solid: false, lampless: true, noShadow: true });
  m.box(-0.008, 0.23, -0.05, 0.008, 0.3, 0.05, [0.2, 0.19, 0.2], soft);
  movers.push(m);
}
// Sella's place: a shelf over the one warm pipe of the ways, and all she has
const ARRIVE_BED = { x: 1.08, z0: 29.9, z1: 31.9, y: 0.92, wheel: [1.32, 1.12, 32.75], bowl: [1.72, 0.55, 29.5] };
function arriveNook(r, movers, L) {
  const B = ARRIVE_BED, o = { wear: 1 }, soft = { wear: 1, solid: false }, cloth = { kind: "cloth", solid: false }, x = B.x, z = (B.z0 + B.z1) / 2; // prettier-ignore
  for (const t of [0, 0.785]) r.box(x + 0.02, 0.18, 29.2, x + 0.5, 0.66, 33.2, [0.44, 0.24, 0.14], { ...soft, turn: [0, 0, t] });
  r.box(x, 0, 29.2, x + 0.52, 0.68, 33.2, [0.2, 0.15, 0.13], { wear: 1, rim: 0 });
  r.box(x, B.y - 0.09, B.z0, x + 0.86, B.y - 0.02, B.z1, [0.33, 0.25, 0.2], o);
  for (const q of [B.z0 + 0.06, B.z1 - 0.12]) r.box(x + 0.74, 0, q, x + 0.8, B.y - 0.09, q + 0.06, 15, o);
  r.box(x + 0.03, B.y - 0.02, B.z0 + 0.03, x + 0.83, B.y + 0.07, B.z1 - 0.03, [0.42, 0.3, 0.2], cloth);
  r.box(x + 0.1, B.y + 0.07, B.z0 + 0.06, x + 0.7, B.y + 0.18, B.z0 + 0.42, [0.52, 0.46, 0.36], cloth);
  // a line with a curtain half drawn, pictures, a shelf with a row of small things, strokes for the nights
  r.box(x + 0.88, 2.02, B.z0 - 0.2, x + 0.9, 2.04, B.z1 + 0.2, BLACK, SOFT);
  for (let i = 0; i < 4; i++) r.box(x + 0.875 + 0.02 * (i % 2), 1.0 + 0.05 * hash(i), B.z1 - 0.62 + i * 0.2, x + 0.895 + 0.02 * (i % 2), 2.02, B.z1 - 0.42 + i * 0.2, [0.44, 0.17, 0.13].map(v => v * (0.8 + 0.3 * hash(i * 3))), cloth);
  r.box(x, 1.55, B.z0 + 0.1, x + 0.18, 1.58, B.z1 - 0.7, [0.33, 0.25, 0.2], soft);
  for (let i = 0; i < 6; i++) { const h = 0.05 + 0.1 * hash(i * 3.3), q = B.z0 + 0.2 + i * 0.17; r.box(x + 0.04, 1.58, q, x + 0.1 + 0.04 * hash(i), 1.58 + h, q + 0.07, [[0.55, 0.38, 0.17], [0.47, 0.41, 0.33], [0.36, 0.15, 0.14], [0.18, 0.29, 0.3]][i % 4], soft); } // prettier-ignore
  for (let i = 0; i < 3; i++) r.box(x - 0.01, 1.7 + 0.04 * (i % 2), B.z0 + 0.25 + i * 0.32, x + 0.012, 1.95 + 0.04 * (i % 2), B.z0 + 0.45 + i * 0.32, [0.6, 0.54, 0.44], { ...cloth, turn: [0.06 * (i - 1), 0, 0] });
  for (let i = 0; i < 29; i++) r.box(x - 0.01, 1.2 + 0.13 * Math.floor(i / 15), B.z1 + 0.15 + (i % 15) * 0.045, x + 0.006, 1.29 + 0.13 * Math.floor(i / 15), B.z1 + 0.163 + (i % 15) * 0.045, [0.72, 0.68, 0.6], SOFT);
  // a stool with her bowl under a cloth; her shoes, side by side
  r.box(1.5, 0.5, 29.28, 1.94, 0.55, 29.72, [0.4, 0.29, 0.2], o);
  for (const [a, b] of [[1.52, 29.3], [1.88, 29.3], [1.52, 29.66], [1.88, 29.66]]) r.box(a, 0, b, a + 0.04, 0.5, b + 0.04, 15, soft);
  for (const q of [30.7, 30.86]) (r.box(2.02, 0, q, 2.28, 0.08, q + 0.1, [0.2, 0.15, 0.12], cloth), r.box(2.02, 0.08, q, 2.14, 0.15, q + 0.1, [0.2, 0.15, 0.12], cloth));
  const bowl = (L.bowl = new Mover("ar bowl", r, B.bowl)); // prettier-ignore
  for (const [w, y] of [[0.07, 0], [0.095, 0.02], [0.105, 0.045]]) for (const t of [0, 0.785]) bowl.box(-w, y, -w, w, y + 0.03, w, [0.52, 0.45, 0.34], { ...soft, turn: [0, t, 0] });
  L.bowlCloth = new Mover("ar cloth", r, B.bowl);
  L.bowlCloth.box(-0.12, 0.075, -0.11, 0.12, 0.09, 0.12, [0.55, 0.22, 0.16], { ...cloth, turn: [0, 0.3, 0] });
  L.bread = Object.assign(new Mover("ar bread", r, [B.bowl[0] - 0.02, B.bowl[1], B.bowl[2] + 0.14]), { hidden: true });
  L.bread.box(-0.07, 0, -0.045, 0.07, 0.05, 0.045, [0.6, 0.42, 0.24], cloth);
  // the wheel of the pipe
  const w = (L.pipeWheel = Object.assign(new Mover("ar wheel", r, B.wheel), { mat: matMove(...B.wheel) })); // prettier-ignore
  for (let i = 0; i < 10; i++) w.box(-0.014, 0.12, -0.044, 0.014, 0.15, 0.044, [0.66, 0.2, 0.08], { ...soft, turn: [(i / 10) * 6.2832, 0, 0], pivot: [0, 0, 0] });
  for (const t of [0, 1.571]) w.box(-0.01, -0.13, -0.012, 0.01, 0.13, 0.012, [0.6, 0.18, 0.07], { ...soft, turn: [t, 0, 0], pivot: [0, 0, 0] });
  r.box(1.1, 0.6, B.wheel[2] - 0.05, 1.3, B.wheel[1] + 0.04, B.wheel[2] + 0.05, 15, soft);
  movers.push(bowl, L.bowlCloth, L.bread, w);
  const f = r.box(x + 0.05, 1.585, B.z1 - 0.62, x + 0.1, 1.68, B.z1 - 0.57, [1, 0.7, 0.36], { glow: 0.3, solid: false });
  L.nook = r.lamp(x + 0.5, 1.62, z + 0.1, { face: f, shadow: true, power: 5, reach: 4.4, cone: 178, dir: [0.4, -0.7, 0], c: [1, 0.6, 0.3], fill: 0.5 });
}
// ---------- the rail: up the dark stair of the cold hold, out over the deck, and nothing over you for ninety metres ----------
const ARRIVE_RAIL = { x0: 17.5, x1: 24.1, z0: 4.8, z1: 6.15, rope: [24.32, 5.5] };
function arriveRail(r, movers, L) {
  const A = ARRIVE_RAIL, G = BIG_G, o = { wear: 1 }, C = BIGC; // prettier-ignore
  // (the gallery's rail stands open here)
  r.list = r.list.filter(b => !(b.a[0] > 17.4 && b.b[0] < 17.7 && b.a[1] > G - 0.2 && b.a[2] > 1.7 && b.b[2] < 6.75 && b.b[1] < G + 1.1 && b.b[0] - b.a[0] < 0.12));
  raidRail(r, 17.55, 1.9, 17.55, A.z0, G), raidRail(r, 17.55, A.z1 + 0.05, 17.55, 6.6, G);
  raidWalk(r, A.x0, A.z0, A.x1, A.z1, G, []);
  for (const x of [18.3, 20.6, 23.4]) (r.box(x, G - 0.3, A.z0 - 0.05, x + 0.1, G - 0.06, A.z1 + 0.05, C.rust, { ...o, solid: false }), r.box(x + 0.02, G, A.z0 + 0.02, x + 0.05, 7.3, A.z0 + 0.05, C.old, { ...o, solid: false })); // (it hangs from the roof)
  for (const z of [A.z0 + 0.03, A.z1 - 0.03]) raidRail(r, A.x0 + 0.1, z, A.x1, z, G);
  raidRail(r, A.x1 - 0.03, A.z0, A.x1 - 0.03, A.z1, G);
  bigCloth(r, 0, 19.6, G + 0.99, A.z0 - 0.03, 1.0, 0.7, C.ochre), bigCloth(r, 0, 22.3, G + 0.99, A.z1 + 0.05, 0.9, 0.8, C.wine);
  // the rope of the bell: it goes up past thirty decks
  const m = (L.rope = Object.assign(new Mover("ar rope", r, [A.rope[0], G, A.rope[1]]), { mat: matMove(A.rope[0], G, A.rope[1]) })); // prettier-ignore
  for (let y = 0.75; y < 60; y += 3) m.box(-0.02, y, -0.02, 0.02, y + 3, 0.02, [0.66, 0.54, 0.36], { solid: false, kind: "cloth" });
  for (const y of [0.78, 1.2, 1.55]) m.box(-0.042, y, -0.042, 0.042, y + 0.09, 0.042, [0.7, 0.3, 0.16], { solid: false, kind: "cloth" });
  movers.push(m);
  // his own small lamp, on the hanger
  r.box(23.36, G + 2.12, A.z0 + 0.04, 23.5, G + 2.3, A.z0 + 0.18, C.old, { ...o, solid: false });
  L.bellLamp = r.lamp(23.43, G + 2.08, A.z0 + 0.16, { shadow: false, power: 5, reach: 4.6, cone: 170, dir: [0.25, -1, 0.35], c: [1, 0.62, 0.3], fill: 0.4 }); // prettier-ignore
}
// ---------- the well over the deck: thirty more decks round a square hole, one on another, all lived in ----------
const ARRIVE_WELL = { x0: 23, x1: 33, z0: 5, z1: 15, y: 7.4, step: 3.05, n: 30 };
function* arriveWell(deck, rooms, movers, L) {
  const W = ARRIVE_WELL, C = BIGC, o = { wear: 1, solid: false }, h = (a, b = 0) => hash(a * 3.71 + b * 7.13 + 2), cloth = { kind: "cloth", solid: false, rim: 0 }, top = W.y + W.step * W.n; // prettier-ignore
  arriveRail(deck, movers, L);
  // the hole in the roof: what lies there goes, and the roof comes back round it
  const inside = b => b.a[1] > W.y - 0.13 && b.a[0] < W.x1 && b.b[0] > W.x0 && b.a[2] < W.z1 && b.b[2] > W.z0, big = deck.list.filter(b => inside(b) && b.b[0] - b.a[0] > 12); // prettier-ignore
  deck.list = deck.list.filter(b => !inside(b));
  for (const b of big) for (const [x0, z0, x1, z1] of [[b.a[0], b.a[2], W.x0, b.b[2]], [W.x1, b.a[2], b.b[0], b.b[2]], [W.x0, b.a[2], W.x1, W.z0], [W.x0, W.z1, W.x1, b.b[2]]]) if (x1 > x0 && z1 > z0) deck.box(x0, b.a[1], z0, x1, b.b[1], z1, b.c, { wear: b.wear }); // prettier-ignore
  for (const [x0, z0, x1, z1] of [[W.x0 - 0.3, W.z0 - 0.3, W.x1 + 0.3, W.z0], [W.x0 - 0.3, W.z1, W.x1 + 0.3, W.z1 + 0.3], [W.x0 - 0.3, W.z0, W.x0, W.z1], [W.x1, W.z0, W.x1 + 0.3, W.z1]]) deck.box(x0, W.y - 0.35, z0, x1, W.y + 0.25, z1, C.rust, o);
  yield;
  const r = Object.assign(new Room("bigwell", [W.x0 - 5, W.z0 - 5, W.x1 + 5, W.z1 + 5, W.y + 0.2, top + 6], [0.13, 0.1, 0.105]), { haze: 0.0042, cell: 9, tall: 60 }); // prettier-ignore
  rooms.push(r), deck.sees.push(r), r.sees.push(deck);
  // one side in its own measure: u along it, d back from the edge. S(u0, y0, d0, u1, y1, d1)
  const sides = [0, 1, 2, 3].map(q => (u0, y0, d0, u1, y1, d1, c, p) => q < 2 ? r.box(W.x0 + u0, y0, q ? W.z1 + Math.min(d0, d1) : W.z0 - Math.max(d0, d1), W.x0 + u1, y1, q ? W.z1 + Math.max(d0, d1) : W.z0 - Math.min(d0, d1), c, { ...o, ...p }) : r.box(q > 2 ? W.x1 + Math.min(d0, d1) : W.x0 - Math.max(d0, d1), y0, W.z0 + u0, q > 2 ? W.x1 + Math.max(d0, d1) : W.x0 - Math.min(d0, d1), y1, W.z0 + u1, c, { ...o, ...p })); // prettier-ignore
  const DY = [C.ochre, C.wine, C.bone, C.teal, C.ash, C.rust, [0.5, 0.34, 0.16], [0.2, 0.24, 0.3]];
  for (let n = 0; n < W.n; n++) {
    const y = W.y + 0.25 + n * W.step, dim = n % 7 === 5; // prettier-ignore
    for (const [q, S] of sides.entries()) {
      const k = h(n, q), e = q < 2 ? 1.9 : 0; // prettier-ignore
      S(-e, y - 0.32, -0.02, 10 + e, y - 0.02, 1.9, [0.23, 0.2, 0.2].map(v => v * (0.8 + 0.5 * k)), {});
      S(-e, y - 0.4, -0.06, 10 + e, y + 0.1, 0.05, [C.rust, C.old, C.ash, C.old][(n + q) % 4]);
      S(0, y + 0.92, -0.02, 10, y + 0.98, 0.04, C.bone);
      for (let u = 0.6; u < 10; u += 2.2) S(u, y, -0.01, u + 0.05, y + 0.95, 0.03, C.ash);
      S(-e, y - 0.02, 1.82, 10 + e, y + W.step - 0.3, 1.9, [0.34, 0.28, 0.25].map(v => v * (0.7 + 0.4 * h(q, n))));
      // doors and windows with light behind, some shut
      for (let i = 0; i < 4; i++) { const u = 0.3 + i * 2.5 + h(n, i + q * 5) * 0.6, a = h(i + 11, n + q * 3); if (a > 0.88) continue; const lit = a < 0.62 && !dim; S(u, y, 1.78, u + 0.95, y + 1.95, 1.83, lit ? [1, 0.55 + 0.2 * a, 0.24] : [0.12, 0.1, 0.1], lit ? { glow: 0.16 + 0.3 * a, lampless: true } : {}); if (lit && a > 0.15) S(u, y + 0.5 * a, 1.74, u + 0.45, y + 1.95, 1.77, DY[Math.floor(a * 19) % 8], cloth); if (a < 0.2) S(u + 1.2, y + 0.9, 1.78, u + 1.9, y + 1.5, 1.83, [0.7, 0.62, 0.45], { glow: 0.22, lampless: true }); } // prettier-ignore
      // cloths over the rail, boxes, somebody who leans there
      for (let i = 0; i < 3; i++) { const u = 0.4 + 9 * h(n * 3 + i, q + 2), w = 0.5 + 0.9 * h(i, n + q), v = 0.4 + 0.9 * h(q, n + i * 3); if (h(i + 4, n * 2 + q) > 0.35) S(u, y + 0.98 - v, -0.05, u + w, y + 1.0, -0.02, DY[Math.floor(8 * h(n, i + q * 2 + 31))], cloth); } // prettier-ignore
      if (k > 0.45) S(2 + 5 * k, y, 0.9, 2.7 + 5 * k, y + 0.7, 1.7, DY[(n + q) % 8]);
      for (const g of [0, 1]) if (h(q + 9, n + g * 40) > (g ? 0.65 : 0.3)) { const u = (g ? 5.5 : 0.8) + 3.6 * h(n, q + 21 + g * 9), x = q < 2 ? W.x0 + u : q > 2 ? W.x1 + 0.35 : W.x0 - 0.35, z = q > 1 ? W.z0 + u : q ? W.z1 + 0.35 : W.z0 - 0.35; arriveSoul(r, x, y, z, [-1.57, 1.57, 0, 3.14][q], DY[Math.floor(8 * h(n, q + 17 + g * 5))], { arms: [0.9, 0.8], hair: h(n, q) > 0.8 ? [0.6, 0.58, 0.55] : undefined }); } // prettier-ignore
    }
    // a string of washing from side to side, a string of lamps, here and there a bridge
    if (n % 2 === 0) { const a = 1 + 8 * h(n, 50), ax = n % 4 ? 1 : 0, c0 = ax ? W.x0 + a : W.z0 + a; r.box(...(ax ? [c0, y + 1.5, W.z0, c0 + 0.02, y + 1.52, W.z1] : [W.x0, y + 1.5, c0, W.x1, y + 1.52, c0 + 0.02]), BLACK, SOFT); for (let i = 0; i < 9; i++) { const u = 0.5 + i * 1.03, w = 0.35 + 0.5 * h(i, n), l = 0.5 + 0.8 * h(n, i + 60); if (h(i, n + 70) > 0.25) r.box(...(ax ? [c0, y + 1.5 - l, W.z0 + u, c0 + 0.02, y + 1.5, W.z0 + u + w] : [W.x0 + u, y + 1.5 - l, c0, W.x0 + u + w, y + 1.5, c0 + 0.02]), DY[Math.floor(8 * h(i, n + 80))], cloth); } } // prettier-ignore
    if (n % 5 === 3) { const z = W.z0 + 1.2 + 6.5 * h(n, 90); r.box(W.x0, y - 0.2, z, W.x1, y, z + 0.9, C.old, o); for (const d of [0, 0.86]) r.box(W.x0, y + 0.9, z + d, W.x1, y + 0.95, z + d + 0.04, C.bone, o); arriveSoul(r, W.x0 + 2 + 5 * h(n, 91), y, z + 0.45, h(n) > 0.5 ? 0 : 3.14, DY[n % 8], { arms: [0.5, -0.4] }); } // prettier-ignore
    if (n % 4 === 1) for (let i = 0; i < 12; i++) { const t = (i + 0.5) / 12, y1 = y + 2.2 - 2 * t * (1 - t); r.box(lerp(W.x0, W.x1, t) - 0.04, y1, lerp(W.z0, W.z1, n % 8 > 4 ? t : 1 - t) - 0.04, lerp(W.x0, W.x1, t) + 0.04, y1 + 0.1, lerp(W.z0, W.z1, n % 8 > 4 ? t : 1 - t) + 0.04, [1, 0.66, 0.32], { glow: 0.14, solid: false, lampless: true }); } // prettier-ignore
    if (n % 2) yield;
  }
  for (const [x, z, c] of [[W.x0 + 0.25, W.z0 + 0.25, C.teal], [W.x1 - 0.25, W.z1 - 0.25, C.rust]]) pipe(r, [x, W.y, z], [x, top, z], 0.17, c, { joints: 4 });
  for (const q of [-0.7, 0.7]) r.box(W.x1 - 1.6 + q - 0.03, W.y - 0.2, W.z0 + 0.5, W.x1 - 1.6 + q + 0.03, top, W.z0 + 0.58, 15, o);
  r.box(W.x0 - 2, top + 1.4, W.z0 - 2, W.x1 + 2, top + 1.7, W.z1 + 2, [0.06, 0.06, 0.08], o);
  r.box(W.x0 + 2, top + 1.3, W.z0 + 4.6, W.x1 - 2, top + 1.4, W.z0 + 5.4, [0.62, 0.8, 1], { glow: 0.5, solid: false, lampless: true });
  // its light: nine lamps, warm by turns, from below to the top
  L.well = [];
  for (let i = 0; i < 8; i++) L.well[i] = r.lamp(i % 2 ? W.x0 + 1.2 : W.x1 - 1.2, W.y + 4.5 + i * 10.4, i % 4 < 2 ? W.z0 + 1.5 : W.z1 - 1.5, { bare: true, pure: true, shadow: false, power: 78 - i * 2, reach: 18, cone: 179, dir: [i % 2 ? 0.5 : -0.5, 0.35, i % 4 < 2 ? 0.5 : -0.5], c: i % 3 === 2 ? [0.95, 0.78, 0.6] : [1, 0.6, 0.3], fill: 0.75 }); // prettier-ignore
  yield;
  // a cage that goes up and down in it all day, with somebody in it
  const m = (L.cage = Object.assign(new Mover("ar cage", r, [W.x1 - 1.6, 12, W.z0 + 1.3]), {})); // prettier-ignore
  m.box(-0.65, 0, -0.6, 0.65, 0.08, 0.6, C.rust, o), m.box(-0.65, 2.2, -0.6, 0.65, 2.28, 0.6, C.rust, o);
  for (const x of [-0.62, 0.58]) for (const z of [-0.57, 0.53]) m.box(x, 0, z, x + 0.04, 2.2, z + 0.04, C.ash, o);
  m.box(-0.62, 0.95, 0.55, 0.62, 1.0, 0.58, C.bone, o), m.box(-0.1, 2.08, -0.1, 0.1, 2.2, 0.1, [1, 0.72, 0.4], { glow: 0.4, solid: false, lampless: true });
  arriveSoul(m, -0.1, 0.08, 0, 1.57, C.wine, { arms: [0.3, 0.9] });
  movers.push(m);
}

// ---------- who walks below, and who sleeps on the pipe ----------
Object.assign(FOLK, {
  arbell: { voice: "old", name: "At the rope", shut: true, look: { h: 1.72, fat: -0.5, broad: 0.95, build: 1, skin: 3, hair: HAIR.white, style: "bald", chin: "long", nose: "broad", brow: "thick", gaunt: 0.7, old: true, top: "wrap", suit: [0.3, 0.3, 0.33], patch: DYE.rust || DYE.sand, under: DYE.bone, dark: DYE.ink, side: 1, wraps: true, scarf: [0.5, 0.18, 0.13] } },
  sella: { voice: "old", name: "Sella", look: { h: 1.6, fat: -0.7, broad: 0.88, fem: true, build: 0, skin: 4, hair: HAIR.white, style: "bun", chin: "round", nose: "hooked", brow: "thin", gaunt: 0.8, old: true, top: "wrap", suit: [0.4, 0.2, 0.15], patch: DYE.sand, under: DYE.bone, dark: DYE.ink, side: 1, wraps: true, scarf: [0.44, 0.3, 0.18] } },
}); // prettier-ignore
{
  const life = LIFE.bigship, mid = (ARRIVE_PIT.z0 + ARRIVE_PIT.z1) / 2; // prettier-ignore
  LIFE.bigship = () => {
    const l = life(), look = (k, i) => FOE_KINDS[k].looks[i % FOE_KINDS[k].looks.length]; // prettier-ignore
    l.people.push(
      { id: "arlow1", voice: "deep", name: "Below", look: look("watchman", 0), x: 11, y: ARRIVE_PIT.y, z: mid, yaw: Math.PI },
      { id: "arlow2", voice: "low", name: "Below", look: look("watchman", 1), x: 11, y: ARRIVE_PIT.y, z: mid, yaw: Math.PI },
      { id: "arbell", ...FOLK.arbell, x: 23.55, y: BIG_G, z: 5.25, yaw: 0.5 },
      { id: "sella", ...FOLK.sella, x: 1.62, z: 30.9, yaw: 0, seat: { x: 1.42, z: 30.9, h: ARRIVE_BED.y + 0.07, yaw: 0 }, arms: ["lap", "lap"], drop: 0.55 },
    );
    return l;
  };
}
const arriveLow = () => (fact("fall.shot") ? [[0.6, 0, "They put nine stitches in his arm."], [3.2, 1, "Who shot him?"], [5, 0, "A wall, he says."], [7.2, 1, "Walls don't shoot."], [9, 0, "Tell that to his arm."]] : ARRIVE_LOW);
const ARRIVE_LOW = [
  [0.6, 0, "Double watch, half a bowl."],
  [3.4, 1, "My girl asked what a stranger looks like."],
  [6.4, 0, "What did you tell her?"],
  [8.6, 1, "Like us. Fatter."],
];
// ---------- every frame aboard ----------
let ARRIVE_AB = {};
function arriveReady() {
  ARRIVE_AB = { on: PLACE, t: 0, low: -1, wheel: 0, near: false, told: {} };
  const A = ARRIVE_AB, L = PLACE.L, B = ARRIVE_BED, food = () => bigFood(); // prettier-ignore
  const hide = id => { const p = bigWho(id); if (p) p.hidden = true; }; // prettier-ignore
  hide("arlow1"), hide("arlow2");
  L.bowlCloth.hidden = fact("arrive.bowl") === "ate";
  L.bread.hidden = fact("arrive.bowl") !== "gave";
  if (fact("arrive.pipe") === "cold") L.nook.on = 0.12;
  // two things to do at her bed, each said beforehand
  bigUse(B.wheel, () => (fact("arrive.pipe") ? "" : isFrom("tinker") ? "Open the drain by the wheel: steam, and her pipe stays warm" : "Shut her warm pipe: steam fills this whole way"), () => {
    const kind = isFrom("tinker"); // (somebody who mends things finds the drain)
    arriveFact("pipe", kind ? "bled" : "cold");
    A.wheelTo = kind ? 0 : 5;
    for (const [x, z, r] of [[3, 37.4, 2.2], [3, 31.6, 2.3], [3.2, 26.4, 2.2], [9.8, 30.2, 2.2], [6.5, 34.4, 2]]) STEAM.all.push({ at: [x, 0.1, z], r, thick: 0, life: 70, seed: x + z, lit: [] });
    sfx("cloud", null, 1);
    hudTell(kind ? "Steam, all along the way. The pipe under her stays warm. She smiles in her sleep." : "Steam, all along the way. Under it the pipe ticks, and grows cold.", 5);
    if (kind) return;
    const p = bigWho("sella");
    if (p) worldAfter(2.6, () => (armHold(p, 0, [-0.05, 0.0, 0.2], [0, 0, 1], [1, 0, 0], 0.9, 0.3), armHold(p, 1, [0.05, -0.05, 0.2], [0, 0, 1], [-1, 0, 0], 0.9, 0.3), (p.dropWant = 0.8)));
  }, { near: 1.9, secs: 1.4, loud: 0.8, touch: { form: "grip", at: B.wheel, n: [1, 0, 0], along: [0, 0, 1], hold: 1.3 } }); // prettier-ignore
  const hand = { form: "take", at: [B.bowl[0], B.bowl[1] + 0.08, B.bowl[2]], n: [0, 1, 0], hold: 0.4, d: 0.5 };
  bigUse([B.bowl[0], B.bowl[1] + 0.06, B.bowl[2]], () => (fact("arrive.bowl") ? "" : food() ? "Leave your bread by her bowl" : "Eat what is in her bowl"), () => {
    if (food()) (gearTake(food()), arriveFact("bowl", "gave"), (L.bread.hidden = false), sfx("cloth", null, 0.6), hudTell("Half a bowl, kept under a cloth. Now there is bread beside it.", 4));
    else (arriveFact("bowl", "ate"), (L.bowlCloth.hidden = true), (FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1)), sfx("cloth", null, 0.6), hudTell("Cold grain, a little salt. It was half a bowl. It was her half.", 4));
  }, { near: 1.7, touch: hand }); // prettier-ignore
}
function arriveBoard(dt) {
  if (PLACE.id !== "bigship" || !PLACE.L || !PLACE.L.under || !BIG.foes) return;
  if (ARRIVE_AB.on !== PLACE || ARRIVE_AB.big !== BIG.stops) (arriveReady(), (ARRIVE_AB.big = BIG.stops));
  const A = ARRIVE_AB, L = PLACE.L, D = PLACE.doors, B = ARRIVE_BED, x = BODY.x, z = BODY.z; // prettier-ignore
  A.t += dt;
  // the cage in the well
  if (L.cage) { const n = 26, y = ARRIVE_WELL.y + 2 + (0.5 - 0.5 * Math.cos(A.t * 0.055)) * ARRIVE_WELL.step * n; L.cage.at[1] = y; } // prettier-ignore
  A.wheel += ((A.wheelTo || 0) - A.wheel) * (1 - Math.exp(-1.6 * dt));
  if (A.wheelTo) { const w = L.pipeWheel, c = Math.cos(A.wheel), s = Math.sin(A.wheel), m = w.mat; ((m[5] = c), (m[6] = s), (m[9] = -s), (m[10] = c)); L.nook.on += (0.12 - L.nook.on) * (1 - Math.exp(-0.5 * dt)); } // prettier-ignore
  arriveLowTick(dt, A, L);
  const once = (k, f) => A.told[k] || ((A.told[k] = true), f()), up = bigAwake() || BIG.alarm; // prettier-ignore
  if (!BIG.came) return;
  if (A.t < 60 && z > 45.3 && !BIG.left) once("first", () => (score("dread", 4), hudTell("Old air. Rust, soup, and too many people.", 4)));
  // they saw something warm: somebody comes to look
  if (BIG.made && (fallFact("shadow") === "lit" || fact("arrive.knock") === "hard") && !fact("arrive.met") && !BIG.left && D.mine.open > 0.9)
    once("lit", () => { arriveFact("met", true); say(BIG_PIPES, fallFact("shadow") === "lit" ? "Something warm hangs on the low lock. Somebody go and look." : "Something knocked at the low lock. Somebody go and look.", 3.4); const f = bigFoe("w1"); if (f && !f.dead) worldAfter(5, () => !f.dead && !f.awake && foeHears(f, 3, 43.4, 0.5)); worldAfter(4, () => hudTell("They are coming to look. Be somewhere else when they do.", 4)); }); // prettier-ignore
  // at her bed
  const d = len2(x - 1.7, z - 30.9);
  const p = bigWho("sella");
  if (p && !BIG.left && d < 3.4 && BODY.y < 1) {
    once("sella", () => { p.shut = true; if (!fact("arrive.pipe") && !up) hudTell("Somebody old, asleep on the one warm pipe. Its wheel is by her feet.", 5); }); // prettier-ignore
    A.near = true;
  }
  if (p && A.near && d > 4.2 && !BIG.left) {
    A.near = false;
    if (!fact("arrive.pipe") && !up && z < 30) (arriveFact("pipe", "warm"), (p.shut = false), personLook(p, "you"), worldAfter(0.5, () => say(p, "Go on, then. I'm asleep.", 2.2)), worldAfter(4, () => ((p.shut = true), personLook(p, null)))); // prettier-ignore
  }
  arriveSella(A, p);
  if (A.film) for (const f of BIG.foes) if (!f.awake) ((f.seen = 0), (f.see = false), (f.seeT = 0.3)); // (nobody finds you while it is filmed)
  arriveBellTick(dt, A, L, up);
}
// two of the watch pass right under your boots
function arriveLowTick(dt, A, L) {
  const a = bigWho("arlow1"), b = bigWho("arlow2"), P = ARRIVE_PIT, x = BODY.x, z = BODY.z, mid = (P.z0 + P.z1) / 2; // prettier-ignore
  if (!a || !b) return;
  if (A.low < 0) {
    if (BIG.made && !BIG.left && !fact("arrive.under") && !BIG.alarm && z < 45.1 && z > 42 && x > 1 && x < 12) {
      A.low = 0;
      A.said = 0;
      for (const [p, u] of [[a, 11.4], [b, 12.6]]) ((p.hidden = false), PEOPLE.includes(p) || PEOPLE.push(p), personPlace(p, Math.min(11.7, u), mid, Math.PI), worldAfter((u - 11.4) * 1.1, () => personWalk(p, [[1.4, mid]], 0.85, Math.PI))); // prettier-ignore
      hudTell(isFrom("thief") ? "Steps, under the floor. Your feet know bars: walk on the edges." : "Steps, under the floor. Go low, or stand still.", 4);
    } else return void (L.under.on = L.under2.on = 0);
  }
  const t = (A.low += dt), l = L.under, on = A.lowEnd ? Math.max(0, 1 - (t - A.lowEnd)) : Math.min(1, t * 0.8), k = 0.85 + 0.15 * spNoise(time * 1.6, 5); // prettier-ignore
  l.on = on * k;
  L.under2.on = on;
  L.lantern.hidden = on <= 0;
  const lx = a.pos[0] - 0.42, ly = P.y + 0.72 + Math.sin(t * 5.4) * 0.02, lz = mid - 0.3 + Math.sin(t * 2.7) * 0.05; // prettier-ignore
  vset(L.lantern.at, lx, ly, lz);
  vset(l.at, lx, ly + 0.16, lz);
  vset(L.under2.at, lx - 0.5, P.y + 1.9, mid);
  l.stale = true;
  for (const say3 = arriveLow(); A.said < say3.length && t > say3[A.said][0] && !A.heard; ) { const [, who, words] = say3[A.said++]; stageSub(words, { name: "Below", voice: who ? "low" : "deep", id: "arlow" + (who + 1), at: (who ? b : a).pos }, 2.2); } // prettier-ignore
  if (!A.lowEnd && !A.heard && Math.abs(z - mid) < 0.95 && Math.abs(x - a.pos[0] + 0.4) < 2.6 && BODY.pace > (isFrom("thief") ? 3.4 : 1.6) && BODY.low < 0.5) {
    A.heard = t;
    arriveFact("under", "heard");
    for (const p of [a, b]) ((p.path = null), personLook(p, [x, 0.5, z]));
    sfx("rattle", [x, 0, z], 0.8);
    stageSub("Quiet. ...There is somebody on the bars.", { name: "Below", voice: "deep", id: "arlow1", at: a.pos }, 2.4);
    noiseMake(x, z, 13, 0.5);
  }
  if (A.heard && t > A.heard + 3.4 && !A.ran) ((A.ran = true), personWalk(a, [[1.4, mid]], 1.7, Math.PI), personWalk(b, [[1.9, mid]], 1.7, Math.PI));
  if (!A.lowEnd && a.pos[0] < 1.9 && b.pos[0] < 3.2) ((A.lowEnd = t), fact("arrive.under") || arriveFact("under", "quiet"));
  if (A.lowEnd && t > A.lowEnd + 1.2) ((a.hidden = b.hidden = true), (l.on = L.under2.on = 0), (A.low = -1), (L.lantern.hidden = true));
}
// she stands in the lock when you come back
function arriveSella(A, p) {
  if (!p || !BIG.left || BIG.alarm || BIG.over || BIG.fight === "on" || A.end) return;
  if (!A.stand && BODY.x > 7) ((A.stand = true), bigPut(p, 0.7, 48.2, -0.4), (p.shut = false), personLook(p, "you"), fact("arrive.pipe") === "cold" && ((p.dropWant = 0.35), armHold(p, 0, [-0.08, 0.02, 0.18], [0, 0, 1], [1, 0, 0], 0.6, 0.3), armHold(p, 1, [0.08, -0.04, 0.18], [0, 0, 1], [-1, 0, 0], 0.6, 0.3)));
  if (!A.stand || BODY.x > 4.6 || BODY.z < 45.4 || TALK.on) return;
  A.end = true;
  const cold = fact("arrive.pipe") === "cold", bowl = fact("arrive.bowl"), l = [fact("arrive.pipe") === "bled" ? "Steam everywhere, and my pipe still warm. You have good hands." : cold ? "My pipe went cold in the night. Somebody needed the steam." : fact("arrive.pipe") === "warm" ? "You walked past me on your toes. My brother used to do that." : "So that is what a stranger looks like."]; // prettier-ignore
  if (bowl === "gave") l.push("And there was bread by my bowl. In nineteen years, nobody.");
  else if (bowl === "ate") l.push("And my bowl was empty. I hope you were hungry.");
  else l.push(cold ? "I hope it was worth it to you. I can't feel my feet." : "Go, before I say good night to the whole ship.");
  say(p, l[0], 3.2);
  worldAfter(3.6, () => !p.hidden && say(p, l[1], 3));
}
// ---------- the count: every morning somebody pulls the rope, and deck after deck lights its lamp and says that it is still there ----------
// who: "you" pulled, "him" the old one did, "far" you are somewhere below, or never came
const ARRIVE_COUNT = [[2.2, "Two. We're here.", "woman"], [3.7, "Five.", "old"], [4.9, "Eight. Two sick.", "tired"], [6.3, "Eleven. Cold.", "deep"], [7.7, "Fourteen.", "young"]]; // prettier-ignore
function arriveBell(who) {
  const A = ARRIVE_AB, L = PLACE.L, W = ARRIVE_WELL, p = bigWho("arbell"), mx = (W.x0 + W.x1) / 2, mz = (W.z0 + W.z1) / 2, up = n => [mx + 3 * Math.sin(n), W.y + n * W.step, mz + 3 * Math.cos(n)], near = () => BODY.y > 2 && BODY.x > 17.6 && BODY.z > 4.6 && BODY.z < 6.5; // prettier-ignore
  if (A.bell || fact("arrive.seen")) return false;
  A.bell = 0.001;
  arriveFact("seen", true);
  arriveFact("bell", who);
  STAGE.act && STAGE.act.bell && stageActStop();
  hudLine("Find where they keep him");
  const deckSays = (n, l, v) => stageSub(l, { name: "Deck " + n, voice: v, id: "deck" + n, at: up(n) }, 1.9); // prettier-ignore
  stagePlay({
    id: "arrive-bell",
    beats: [
      [0.1, () => scoreHit("reveal")],
      [0.2, () => (sfx("crossknock", up(12), 1), score("wonder", 1))],
      [1.2, () => stageTitle("The big ship", "Eleven thousand, and one cold hearth", 5)],
      ...ARRIVE_COUNT.map(([t, l, v], i) => [t, () => deckSays([2, 5, 8, 11, 14][i], l.replace(/^\w+\.\s?/, "") || "Here.", v)]),
      // one of them does not answer
      [9.6, () => ((A.hush = true), score("dread", 0.6))],
      [11.2, () => p && !p.hidden && near() && say(p, "Seventeen. ...Seventeen?", 2)],
      [14.4, () => ((A.hush = false), deckSays(17, "Here. The lamp was dry.", "woman"), score("wonder", 2))],
      [16.6, () => deckSays(26, "Here. Here. All of us.", "young")],
      [19.4, () => near() && p && !p.hidden && (personLook(p, "you"), say(p, who === "you" ? "Thirty. You pull well. You're not from here. You breathe like somebody who looks up." : "Thirty. All of them. And one who stands behind me and looks up.", 4))],
      [24, () => near() && p && !p.hidden && (personLook(p, null), say(p, "I have no eyes, so I haven't seen you. Go on down.", 3))],
    ],
    done: () => ((A.bell = 99), (A.hush = false), arriveKidWaves()),
  });
  return true;
}
// (you blinked your lamp at her from outside: she knows who you are, and tells nobody)
function arriveKidWaves() {
  const pim = bigWho("pim");
  if (!fact("arrive.wave") || !pim || pim.hidden || BIG.alarm || !bigIn(BIG_DECK)) return;
  delete SCENES.actors.pim;
  personLook(pim, "you");
  armHold(pim, 1, [0.12, 0.42, 0.16], [0, 1, 0], [0, 0, 1], 0.5, 0.2);
  worldAfter(2.4, () => armRest(pim, 1, 0.5));
  worldAfter(1, () => hudTell("A child by the pillars lifts one hand. The one from the window. She says nothing to anybody.", 5));
}
const arriveReveal = () => arriveBell("far");
// every frame: the lamps of the well, the rope in somebody's hands, who begins it
function arriveBellTick(dt, A, L, up) {
  const seen = fact("arrive.seen"), x = BODY.x, z = BODY.z, R = ARRIVE_RAIL, p = bigWho("arbell"); // prettier-ignore
  if (!L.well) return;
  if (A.bell > 0 && A.bell < 90) A.bell += dt;
  L.well.forEach((l, i) => {
    const at = 1.3 + i * (i < 5 ? 1.35 : 0) + (i >= 5 ? 14.2 + (i - 5) * 0.6 - 1.3 : 0), to = !seen ? 0.05 : !(A.bell > 0) || A.bell > 90 ? 1 : A.bell > at ? 1 : 0.05; // prettier-ignore
    if (to === 1 && l.on < 0.06 && A.bell > 0 && A.bell < 90) sfx("runlamps", l.at, 0.5);
    l.on += (to - l.on) * (1 - Math.exp(-(to > l.on ? 4 : 1) * dt));
  });
  A.pull = (A.pull || 0) + ((A.pullTo || 0) - (A.pull || 0)) * (1 - Math.exp(-7 * dt));
  if (L.rope) (L.rope.mat[13] = BIG_G - 0.55 * A.pull);
  if (!p) return;
  if (up || BIG.left) return void (seen || !up || (p.shut = true));
  if (seen) return;
  const high = BODY.y > 2 && z > 3 && z < 7;
  if (high && x > 12 && !A.told.stair) ((A.told.stair = true), score("dread", 4), hudTell("Warm air, and a sound like a sea. It comes from above.", 4));
  if (high && x > 20.2 && !A.railAt) {
    A.railAt = A.t;
    personLook(p, "you");
    say(p, "You're late. My arms are done. Take the rope.", 3);
    A.film = true;
    hudLine("Pull the rope");
    stageAct({ bell: true, say: "Pull the rope", at: () => [R.rope[0], BIG_G + 1.35, R.rope[1]], near: 1.7, secs: 1.5, tick: k => { if (k > 0.02 && !A.hand) ((A.hand = true), handTouch(-1, { form: "grip", at: () => [R.rope[0], BIG_G + 1.55 - 0.55 * A.pull, R.rope[1]], n: [-1, 0, 0], along: [0, 1, 0] }, 0.3)); A.pullTo = k; }, done: ok => { if (!ok) return; (A.pullTo = 1), worldAfter(0.5, () => ((A.pullTo = 0), handFree(-1, 0.5))); arriveBell("you"); } }); // prettier-ignore
  }
  // you only stand there, or went off again: he does it himself, as every day
  if (A.railAt && A.t > A.railAt + 15) {
    A.railAt = 1e9;
    if (high && x > 17.6) say(p, "Then I'll do it. As always.", 2);
    armHold(p, 1, [0.1, 0.35, 0.3], [0, 1, 0], [0, 0, 1], 0.4, 1), (A.pullTo = 1);
    worldAfter(1.2, () => ((A.pullTo = 0), armRest(p, 1, 0.6), arriveBell("him")));
  }
  // you came in below, by the door: it begins over your head
  if (!A.railAt && bigIn(BIG_DECK) && BODY.y < 1 && (A.below = (A.below || 0) + dt) > (x > 21 ? 1.2 : 4)) arriveBell("far");
}

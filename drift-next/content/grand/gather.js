// ===== the Gather: Orsa Toll's yard, dead hulls lashed round a spine (Yard). Metres; yaw 0 looks along +x, PI/2 along +z; the plan: =====
//   lock     x -3..0, z -1.5..1.5: tailLock itself (content/tail/tug.js); door "ship" west is the tug's
//   quay     x 0.5..20, z -5..5, 5 high: what comes in is weighed: the scales (13, 0), Hadek's desk. East an open gate to the hall
//   hall     x 20.5..56.5, z -22..22, 36 high: the Whole hangs in the middle (39, 0). West gallery at y 5, from it a bridge to her door
//   inside   in the Whole, y 5..8, x 35.4..42.6, z -3.4..3.4: forty bunks. Shut until the last stage
//   mess     x 20.5..37.5, z -35..-22.5 · rack x 38..56.5, z -35..-22.5, opening between them (37.75, -28)
//   still    x 57..67, z -35..-22.5: the boilers; only by a crawlway from the rack (z -31) and one to Ammet's (x 65)
//   ammet    x 57..67, z -21..-8 · mast x 57..66, z -6..6, 14 high, locked; a crawlway from Ammet's (x 65)
//   lines    x 57..64.75, z 8..20: the winches; east of it the car (gatherCar at 65, 14)
//   gallery  x 26..56.5, z 22.5..34, 6 high: Toll's collection, her desk · table x 14..25.5, z 22.5..34: where you wake
// What happens there: js/78-gather.js
const GATC = { bone: [0.5, 0.45, 0.36], cream: [0.6, 0.55, 0.44], rust: [0.44, 0.24, 0.15], ochre: [0.57, 0.39, 0.17], wine: [0.38, 0.15, 0.14], ash: [0.35, 0.34, 0.36], slate: [0.24, 0.28, 0.35], teal: [0.18, 0.31, 0.32], moss: [0.27, 0.32, 0.22], white: [0.6, 0.62, 0.62], iron: [0.21, 0.2, 0.22], old: [0.33, 0.26, 0.22], wall: [0.34, 0.33, 0.35], amber: [1, 0.6, 0.22] }; // prettier-ignore
const GAT_X = 39, GAT_G = 5, GAT_LINE = 9, GAT_RAIL = 10.6, GAT_H = 36; // the Whole's middle; the gallery's height; the painted line; the crane's ring; the roof // prettier-ignore
const GATW = { wear: 1 }, GATS = { wear: 1, solid: false, rim: 0.34 }, GATL = { kind: "cloth", solid: false, wear: 1 }; // prettier-ignore
const gatDim = (c, k) => c.map(v => Math.min(1, v * k));

// ---------- small parts ----------
// a label tied to a thing: a pale tag on a string, a few lines, a plain number. (u, v) where the string is tied
function gatherTag(put, u, v, d, n, o = {}) {
  const s = o.size || 1;
  put(u - 0.003, v - 0.07 * s, d, u + 0.003, v, d + 0.006, [0.4, 0.34, 0.26], SOFT);
  put(u - 0.05 * s, v - 0.17 * s, d, u + 0.05 * s, v - 0.07 * s, d + 0.005, [0.74, 0.69, 0.55], { kind: "cloth", solid: false });
  if (n !== undefined && s > 0.9) digits(put, n, u, v - 0.145 * s, d + 0.005, 0.05 * s, [0.16, 0.12, 0.1], put.dir || 1);
}
// a chain hanging from y1 down to y0: flat links, every second one turned
function gatherChain(r, x, z, y0, y1, k = 1, c = [0.27, 0.25, 0.26]) {
  const l = 0.42 * k, n = Math.ceil((y1 - y0) / l), step = (y1 - y0) / n; // prettier-ignore
  for (let i = 0; i < n; i++) {
    const y = y0 + i * step, a = i % 2 ? 0.105 * k : 0.028 * k, b = i % 2 ? 0.028 * k : 0.105 * k; // prettier-ignore
    for (const s of [-1, 1]) (i % 2 ? r.box(x + s * a - 0.028 * k, y - 0.05 * k, z - b, x + s * a + 0.028 * k, y + step + 0.05 * k, z + b, c, GATS) : r.box(x - a, y - 0.05 * k, z + s * b - 0.028 * k, x + a, y + step + 0.05 * k, z + s * b + 0.028 * k, c, GATS));
  }
}
// the flank of the hall: dead ships lying one on another, each its own colour, bulging a little, lashed together. holes [[a, b, v0, v1]]
function gatherCliff(put, a, b, v0, v1, holes, seed) {
  const P = [GATC.slate, GATC.rust, GATC.ash, GATC.teal, GATC.bone, GATC.old, GATC.wine, GATC.moss, [0.3, 0.3, 0.38], GATC.ochre],
    cuts = [a, ...holes.flatMap(h => [h[0], h[1]]), b].sort((p, q) => p - q); // prettier-ignore
  for (let i = 0; i + 1 < cuts.length; i++) {
    const p = cuts[i], q = cuts[i + 1], h = holes.find(g => p >= g[0] - 1e-6 && q <= g[1] + 1e-6); // prettier-ignore
    if (q - p < 0.01) continue;
    if (!h) put(p, v0, -0.25, q, v1, 0, [0.07, 0.07, 0.1], { wear: 0.4 });
    else (h[2] > v0 + 0.01 && put(p, v0, -0.25, q, h[2], 0, [0.07, 0.07, 0.1], { wear: 0.4 }), h[3] < v1 - 0.01 && put(p, h[3], -0.25, q, v1, 0, [0.07, 0.07, 0.1], { wear: 0.4 }));
  }
  const open = (p, q, u, v) => holes.some(h => p < h[1] + 0.05 && q > h[0] - 0.05 && u < h[3] + 0.05 && v > h[2] - 0.05);
  let y = v0, k = 0; // prettier-ignore
  while (y < v1 - 1.5) {
    const s = seed * 3.7 + k * 5.1, H = Math.min(v1 - y, 5 + 2.6 * hash(s)), c = P[Math.floor(hash(s + 1) * 9.99)], rows = 3, w = 2.6 + 1.6 * hash(s + 2), n = Math.max(2, Math.round((b - a) / w)), lit = hash(s + 3) < 0.55; // prettier-ignore
    const end = hash(s + 4) < 0.5 ? a : b, cut = (b - a) * (0.06 + 0.2 * hash(s + 5)); // (where she stops: beyond it the next one shows, darker)
    for (let j = 0; j < rows; j++) {
      const u = y + 0.16 + ((H - 0.3) * j) / rows, v = y + 0.16 + ((H - 0.3) * (j + 1)) / rows - 0.05, out = [0.16, 0.5, 0.24][j]; // prettier-ignore
      for (let i = 0; i < n; i++) {
        const p = lerp(a, b, i / n) + 0.03, q = lerp(a, b, (i + 1) / n) - 0.03, m = (p + q) / 2, r = hash(s + i * 3.3 + j * 7.1); // prettier-ignore
        if (open(p, q, u, v)) continue;
        const far = end === a ? m < a + cut : m > b - cut, col = gatDim(far ? GATC.iron : c, (0.62 + 0.4 * r) * (j === 0 ? 0.8 : 1)), d = far ? 0.08 : out; // prettier-ignore
        if (r < 0.07 && !far) { put(p, u, 0, q, v, 0.004, BLACK, SOFT); for (let e = 0; e < 3; e++) put(lerp(p, q, 0.2 + e * 0.3) - 0.06, u, 0.004, lerp(p, q, 0.2 + e * 0.3) + 0.06, v, 0.12, GATC.old, GATS); continue; } // prettier-ignore
        put(p, u, 0, q, v, d, col, GATS);
        if (r > 0.78) put(p + 0.3, u + 0.25, d, q - 0.4, v - 0.3, d + 0.04, gatDim(col, 0.8), GATS);
        if (j === 1 && lit && !far && r > 0.35) {
          // a port: rim, dark glass; one in seven has a lamp behind it still
          put(m - 0.34, (u + v) / 2 - 0.3, d, m + 0.34, (u + v) / 2 + 0.3, d + 0.07, gatDim(col, 1.25), GATS);
          const on = hash(r * 91 + s) < 0.16;
          put(m - 0.22, (u + v) / 2 - 0.19, d + 0.07, m + 0.22, (u + v) / 2 + 0.19, d + 0.076, on ? [1, 0.62, 0.28] : [0.05, 0.06, 0.08], on ? { glow: 0.12, solid: false, lampless: true } : { solid: false, rim: 0 });
        }
        if (r > 0.45 && r < 0.62) streaks(put, m, v - 0.05, 0.9, (v - u) * 0.9, d, [0.23, 0.13, 0.09]);
      }
    }
    // her number, big and plain, if there is room
    if (hash(s + 6) < 0.6) { const at = lerp(a, b, 0.25 + 0.5 * hash(s + 7)); if (!open(at - 3, at + 3, y, y + H)) digits(put, 100 + Math.floor(hash(s + 8) * 800), at, y + H * 0.36, 0.505, H * 0.27, gatDim(c, 1.75).map(v => Math.min(v, 0.72)), put.dir, { wear: 1 }); } // prettier-ignore
    // the lashings: clamps and straps over the seam to the next one
    for (let i = 0; i < n; i += 2) { const p = lerp(a, b, (i + 0.8 + 0.5 * hash(s + i)) / n); if (p < b - 0.3 && !open(p - 0.2, p + 0.2, y + H - 0.9, y + H + 0.9)) (put(p - 0.13, y + H - 0.85, 0, p + 0.13, Math.min(v1, y + H + 0.85), 0.62, GATC.iron, GATS), put(p - 0.2, y + H - 0.15, 0.6, p + 0.2, Math.min(v1, y + H + 0.15), 0.72, GATC.ochre, GATS)); } // prettier-ignore
    y += H;
    k++;
  }
}

// ---------- the Whole ----------
const GAT_R = [[4.4, 5.0], [7, 5.4], [11, 5.8], [15, 5.65], [19, 5.0], [23, 4.1], [26, 3.2], [29.2, 2.3]]; // how wide she is at each height // prettier-ignore
const gatherWide = y => { for (let i = 1; i < GAT_R.length; i++) if (y <= GAT_R[i][0]) { const [a, b] = [GAT_R[i - 1], GAT_R[i]]; return lerp(a[1], b[1], clamp((y - a[0]) / (b[0] - a[0]), 0, 1)); } return GAT_R[GAT_R.length - 1][1]; }; // prettier-ignore
const GAT_N = 16, GAT_ROWS = 17, GAT_ROW = 1.459; // cells round her, rows of them, a row's height // prettier-ignore
// the ships she is made of: where on her their piece sits (cell, row), its colour, its make
const GAT_FROM = [
  [0.5, 1, "bone", "plate"], [3.5, 0.5, "slate", "rib"], [6.4, 1.5, "rust", "rivet"], [9.6, 0.6, "white", "plate"], [12.6, 1.8, "teal", "rib"], [15, 3.6, "ochre", "plate"], [1.8, 4.4, "wine", "rivet"],
  [6.2, 4.6, "cream", "port"], [8.8, 4, "ash", "plate"], [11.2, 5, "moss", "port"], [13.6, 5.8, "bone", "rivet"], [0.3, 6.6, "teal", "port"], [2.6, 8.2, "white", "tall"], [5.2, 7.8, "rust", "plate"], [7.8, 7.4, "slate", "port"],
  [10.2, 8.4, "ochre", "rib"], [12.8, 9, "cream", "tall"], [15.2, 9.8, "ash", "rivet"], [1.2, 11.2, "ochre", "rib"], [4, 11, "bone", "tall"], [7, 10.8, "teal", "rivet"], [9.6, 11.4, "wine", "plate"], [12.4, 12.2, "white", "port"],
  [15.4, 13.2, "rust", "plate"], [2.6, 13.8, "slate", "rivet"], [5.8, 14, "cream", "plate"], [9, 14.4, "ash", "rib"], [12.2, 15, "ochre", "plate"], [0.6, 15.8, "bone", "plate"], [7, 16.2, "white", "rib"],
]; // prettier-ignore
const gatherOf = (i, j) => { let best = 0, d = 1e9; GAT_FROM.forEach((f, k) => { let a = Math.abs(i - f[0]); a = Math.min(a, GAT_N - a); const l = a * a + (j - f[1]) ** 2 + hash(i * 3.1 + j * 7.7 + k) * 0.9; if (l < d) ((d = l), (best = k)); }); return best; }; // prettier-ignore
const gatherHeart = (i, j) => i >= 3 && i <= 5 && j >= 4 && j <= 6; // the hole in her side for the valve (she turns it to the south)
const gatherDoorCell = (i, j) => i === 8 && j < 2;
// at which stage a cell of her skin is there
function gatherStageOf(i, j) {
  const h = hash(i * 5.3 + j * 11.9);
  if (gatherHeart(i, j)) return 9;
  if (j <= 3) return h < 0.1 ? 1 : 0;
  if (j <= 6) return h < 0.5 ? 0 : 1;
  if (j <= 11) return h < 0.13 ? 0 : h < 0.24 ? 1 : h < 0.8 ? 2 : 3;
  return h < 0.09 ? 0 : h < 0.62 ? 3 : 4;
}
// a box laid on her at angle a, height y, out from her skin by d: w wide, h high, t thick
function gatherOn(m, a, y, w, h, t, d, c, o = GATS, up = 0) {
  const R = gatherWide(y) + d, dy = 0.4, tilt = Math.atan2(gatherWide(y + dy) - gatherWide(y - dy), dy * 2), x = Math.cos(a) * R, z = Math.sin(a) * R; // prettier-ignore
  return m.box(x - w / 2, y - h / 2 + up, z - t / 2, x + w / 2, y + h / 2 + up, z + t / 2, c, { ...o, turn: [tilt, Math.PI / 2 - a, 0] });
}
// one cell of skin: its plate and what that ship's builders put on it
function gatherCell(m, i, j) {
  const k = gatherOf(i, j), [, , paint, make] = GAT_FROM[k], a = (i / GAT_N) * 6.28319, y = 4.4 + (j + 0.5) * GAT_ROW, w = ((6.28319 * gatherWide(y)) / GAT_N) * 1.0, H = GAT_ROW, r = hash(i * 2.3 + j * 5.9); // prettier-ignore
  const c = gatDim(GATC[paint], 0.78 + 0.34 * r), t = 0.16 + 0.05 * (k % 3), on = (u, v, ww, hh, d, col, o) => { const q = a + u / gatherWide(y); return gatherOn(m, q, y + v, ww, hh, 0.06, t / 2 + d, col, o || GATS); }; // prettier-ignore
  gatherOn(m, a, y, w - 0.035, H - 0.035, t, 0, c, r > 0.86 ? { ...GATS, kind: "hazard" } : GATS);
  if (make === "rib") for (const u of [-0.32, 0, 0.32]) on(u * w, 0, 0.1, H - 0.1, 0.03, gatDim(c, 1.18));
  if (make === "rivet") for (const v of [-0.4, 0.4]) for (const u of [-0.36, -0.12, 0.12, 0.36]) on(u * w, v * H, 0.055, 0.055, 0.01, RIM);
  if (make === "port" || make === "tall") {
    const tall = make === "tall", W = tall ? 0.42 : 0.62, V = tall ? 1.02 : 0.62; // prettier-ignore
    on(0, 0, W + 0.16, V + 0.16, 0.03, gatDim(c, 1.3)), on(0, 0, W, V, 0.055, [0.035, 0.04, 0.055], { solid: false, rim: 0 });
    (m.glass ||= []).push([a, y, W * 0.86, V * 0.86, t / 2 + 0.09]);
    if (tall) on(0, 0, W, 0.04, 0.1, 15, SOFT);
    else on(0, 0, 0.04, V, 0.1, 15, SOFT);
  }
  if (r < 0.2) on(0.12 * w, -0.1, w * 0.4, H * 0.42, 0.02, gatDim(c, 0.7));
  // where one ship ends and the next begins: the weld, bright as the day it was made
  for (const [di, dj] of [[1, 0], [0, 1]]) { // prettier-ignore
    const n = gatherOf((i + di) % GAT_N, j + dj);
    if (n === k) continue;
    if (di) { const q = a + Math.PI / GAT_N; gatherOn(m, q, y, 0.13, H, 0.12, t / 2 - 0.02, [0.5, 0.45, 0.4], GATS); } // prettier-ignore
    else gatherOn(m, a, y + H / 2, w, 0.12, 0.12, t / 2 - 0.02, [0.5, 0.45, 0.4], GATS);
  }
  // her labels: every piece has one, tied on
  if (hash(i * 9.1 + j * 3.3) < 0.2) on(-0.3 * w, 0.1, 0.09, 0.14, 0.03, [0.74, 0.69, 0.55], { kind: "cloth", solid: false });
}
// a drive bell of another ship, its mouth down at y0
function gatherBell(m, x, z, y0, R, H, c, seed) {
  for (let j = 0; j < 5; j++) {
    const k = j / 5, q = R * (1 - 0.62 * k ** 0.7), n = 14; // prettier-ignore
    for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n) * 6.28319, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q, w = (6.4 * q) / n; m.box(X - w / 2, y0 + (H * j) / 5, Z - 0.05, X + w / 2, y0 + (H * (j + 1)) / 5 + 0.03, Z + 0.05, gatDim(j ? c : [0.17, 0.13, 0.12], 0.8 + 0.4 * hash(seed + i * 3 + j)), { ...GATS, turn: [-0.3, Math.PI / 2 - a, 0] }); } // prettier-ignore
    if (j) for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319, X = x + Math.cos(a) * (q + 0.07), Z = z + Math.sin(a) * (q + 0.07), w = (6.6 * q) / n; m.box(X - w / 2, y0 + (H * j) / 5 - 0.03, Z - 0.04, X + w / 2, y0 + (H * j) / 5 + 0.05, Z + 0.04, 15, { ...GATS, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
  }
  disc((...a) => m.box(a[0] + x, a[1], a[2] + z, a[3] + x, a[4], a[5] + z, a[6], a[7]), 0, 0, R * 0.42, y0 + H * 0.8, y0 + H, [0.07, 0.06, 0.07], { solid: false });
}
// what is always there: ribs, hoops, floors, bells, fins, the lugs of her chains
function* gatherBones(r) {
  const m = { box: (a, b, c, d, e, f, col, o) => r.box(a + GAT_X, b, c, d + GAT_X, e, f, col, o) }; // (built round her own middle)
  for (let j = 0; j < GAT_ROWS; j++) {
    const y = 4.4 + (j + 0.5) * GAT_ROW, w = (6.28319 * gatherWide(y + 0.72)) / GAT_N; // prettier-ignore
    for (let i = 0; i < GAT_N; i++) {
      const a = ((i + 0.5) / GAT_N) * 6.28319;
      if (!(gatherHeart(i, j) && i < 5)) gatherOn(m, a, y, 0.16, GAT_ROW + 0.08, 0.3, -0.24, GATC.old);
      if (!(gatherHeart(i, j) && j < 6) && !(i === 8 && j === 0)) gatherOn(m, (i / GAT_N) * 6.28319, y + GAT_ROW / 2, w, 0.13, 0.2, -0.24, [0.27, 0.22, 0.21]);
    }
    if (j % 4 === 3) yield;
  }
  // the floors in her, seen where she is still open
  for (const y of [8.1, 11.6, 15, 18.3, 21.6]) { const R = gatherWide(y) - 0.5; for (const [k, l] of [[1, 0.38], [0.92, 0.7], [0.7, 0.92], [0.38, 1]]) m.box(-R * k * 0.92, y - 0.14 - k * 0.01, -R * l * 0.92, R * k * 0.92, y - k * 0.01, R * l * 0.92, [0.16, 0.14, 0.15], GATS); } // prettier-ignore
  for (let i = 0; i < 9; i++) { const a = i * 2.4, R = 1.2 + 1.6 * hash(i); pipe(m, [Math.cos(a) * R, 8.2, Math.sin(a) * R], [Math.cos(a) * R, 20, Math.sin(a) * R], 0.09 + 0.1 * hash(i * 3), [GATC.rust, GATC.teal, STEEL][i % 3], { joints: 2.7 }); } // prettier-ignore
  yield;
  // her foot: a ring of old armour, four bells from four ships and one from a fifth
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28319; for (const [R, y0, y1, c] of [[4.85, 4.05, 4.5, GATC.iron], [4.2, 3.86, 4.1, GATC.rust]]) { const x = Math.cos(a) * R, z = Math.sin(a) * R, w = (6.5 * R) / 20; m.box(x - w / 2, y0, z - 0.4, x + w / 2, y1, z + 0.4, gatDim(c, 0.8 + 0.4 * hash(i + R)), { ...GATS, turn: [0, Math.PI / 2 - a, 0] }); } } // prettier-ignore
  for (const [k, l] of [[1, 0.42], [0.72, 0.72], [0.42, 1]]) m.box(-4.4 * k, 4.12 + k * 0.01, -4.4 * l, 4.4 * k, 4.38 + k * 0.01, 4.4 * l, [0.13, 0.12, 0.13], GATS); // prettier-ignore
  [[0, 0, 1.5, 1.5, GATC.old], [2.75, 0.2, 1.05, 1.25, GATC.slate], [-0.1, 2.8, 0.95, 1.5, GATC.rust], [-2.8, -0.1, 1.1, 1.15, GATC.bone], [0.15, -2.75, 1.0, 1.4, GATC.teal]].forEach(([x, z, R, H, c], i) => gatherBell(m, x, z, 4.12 - H, R, H, c, i * 7));
  yield;
  // four fins, no two of one ship
  [["ochre", 3.0, 7.4], ["white", 2.5, 8.6], ["wine", 3.2, 6.6], ["teal", 2.7, 8]].forEach(([c, out, high], i) => {
    const a = 0.785 + i * 1.5708, ca = Math.cos(a), sa = Math.sin(a); // prettier-ignore
    for (let j = 0; j < 6; j++) { const y0 = 4.1 + (high * j) / 6, y1 = 4.1 + (high * (j + 1)) / 6 - 0.03, l = out * (1 - (j / 6) ** 1.3 * 0.86), R = gatherWide(y0 + 0.5) - 0.2 + l / 2; const x = ca * R, z = sa * R; m.box(x - l / 2, y0, z - 0.11, x + l / 2, y1, z + 0.11, gatDim(GATC[c], 0.75 + 0.3 * hash(i * 5 + j)), { ...GATS, turn: [0, -a, 0] }); m.box(ca * (R + l / 2) - 0.06, y0, sa * (R + l / 2) - 0.15, ca * (R + l / 2) + 0.06, y1, sa * (R + l / 2) + 0.15, WORN, { ...GATS, turn: [0, -a, 0] }); } // prettier-ignore
  });
  // lugs and the six chains she hangs in
  for (let i = 0; i < 6; i++) {
    const a = 0.26 + (i / 6) * 6.28319, x = Math.cos(a) * 7.3, z = Math.sin(a) * 7.3, X = Math.cos(a) * 6.4, Z = Math.sin(a) * 6.4; // prettier-ignore
    for (const y of [13.6]) (m.box(X - 1.1, y - 0.24, Z - 0.2, X + 1.1, y + 0.24, Z + 0.2, GATC.iron, { ...GATS, turn: [0, -a, 0] }), m.box(x - 0.3, y - 0.36, z - 0.3, x + 0.3, y + 0.36, z + 0.3, GATC.ochre, { ...GATS, turn: [0, -a, 0] }));
    gatherChain(r, x + GAT_X, z, 13.9, GAT_H - 0.6, 1.5);
    r.box(x + GAT_X - 0.5, GAT_H - 0.7, z - 0.5, x + GAT_X + 0.5, GAT_H, z + 0.5, GATC.rust, GATS);
    yield;
  }
}
// the pieces that come later, each stage a mover of its own that stands round her middle
function* gatherPieces(hall, movers) {
  const out = [];
  const early = new Mover("whole0", hall, [GAT_X, 0, 0]);
  out[0] = early;
  for (let n = 1; n <= 4; n++) out[n] = new Mover("whole" + n, hall, [GAT_X, 0, 0]);
  for (let j = 0; j < GAT_ROWS; j++) {
    for (let i = 0; i < GAT_N; i++) {
      const n = gatherStageOf(i, j);
      if (n < 9 && !gatherDoorCell(i, j)) gatherCell(out[n], i, j);
    }
    if (j % 3 === 2) yield;
  }
  gatherGrow(out[0], 3.75, 11.2, "house"), gatherGrow(out[0], 0.35, 8.2, "bow"), gatherGrow(out[1], 5.55, 12.6, "tank"), gatherGrow(out[2], 2.5, 15.4, "bay"), gatherGrow(out[4], 0.9, 19.6, "house");
  return out;
}
// what stands out of her: a bow used as a balcony, a bridge house, a long glass bay, a lantern: so that she has no smooth side. a: where round, y: its foot
function gatherGrow(m, a, y, kind) {
  const ca = Math.cos(a), sa = Math.sin(a), R = gatherWide(y), b = (u0, v0, d0, u1, v1, d1, c, o) => { const u = (u0 + u1) / 2, d = R + (d0 + d1) / 2, x = ca * d - sa * u, z = sa * d + ca * u, w = (u1 - u0) / 2, t = (d1 - d0) / 2; return m.box(x - w, y + v0, z - t, x + w, y + v1, z + t, c, { ...GATS, ...o, turn: [0, Math.PI / 2 - a, 0] }); }; // prettier-ignore
  const pane = (u, v, d, w, h) => (b(u - w / 2 - 0.07, v - 0.07, d - 0.02, u + w / 2 + 0.07, v + h + 0.07, d + 0.05, WORN), b(u - w / 2, v, d + 0.03, u + w / 2, v + h, d + 0.058, [0.04, 0.045, 0.06], { rim: 0 }), (m.lit2 ||= []).push([a, y, R, u, v, d + 0.06, w * 0.88, h * 0.9])); // prettier-ignore
  if (kind === "house") {
    // the bridge house of a tug, whole, with its slanted front and its rail
    b(-1.9, 0, -0.6, 1.9, 2.2, 1.7, gatDim(GATC.white, 0.85)), b(-2.05, -0.22, -0.6, 2.05, 0, 2.3, GATC.rust), b(-2, 2.2, -0.7, 2, 2.45, 2.0, GATC.teal), b(-1.5, 2.45, -0.5, 0.2, 3.2, 0.9, GATC.white), b(0.7, 2.45, 0.2, 0.86, 4.4, 0.36, GATC.iron);
    for (const u of [-1.35, -0.45, 0.45, 1.35]) pane(u, 1.0, 1.7, 0.72, 0.8); for (const u of [-2, -0.7, 0.7, 2]) b(u - 0.03, 0, 2.2, u + 0.03, 0.9, 2.26, GATC.ochre); b(-2, 0.86, 2.2, 2, 0.92, 2.26, GATC.ochre); // prettier-ignore
  } else if (kind === "bow") {
    // the nose of a small cutter: five shells, each narrower, a hazard band, two dead lamps
    [[1.7, 0, 0.9], [1.5, 0.9, 1.7], [1.2, 1.7, 2.4], [0.8, 2.4, 3.0], [0.4, 3.0, 3.5]].forEach(([w, p, q], i) => b(-w, 0.14 * i, p - 0.4, w, 2.5 - 0.34 * i, q, i === 1 ? GATC.ochre : gatDim(GATC.wine, 0.8 + 0.12 * i), i === 1 ? { kind: "hazard" } : {}));
    for (const s of [-1, 1]) b(s * 0.9 - 0.2, 0.9, 2.3, s * 0.9 + 0.2, 1.3, 2.6, GATC.bone); pane(0, 1.5, 0.9, 1.2, 0.5); // prettier-ignore
  } else if (kind === "bay") {
    // a long bay of glass from a ship that grew things
    b(-1.5, -0.3, -0.5, 1.5, 0, 1.5, GATC.moss), b(-1.5, 5.2, -0.9, 1.5, 5.5, 1.3, GATC.moss);
    for (let j = 0; j < 4; j++) { for (const u of [-1, 0, 1]) pane(u, 0.12 + j * 1.3, 1.2 - j * 0.1, 0.82, 1.06); b(-1.5, 1.24 + j * 1.3, -0.5, 1.5, 1.36 + j * 1.3, 1.36 - j * 0.1, GATC.moss); } // prettier-ignore
    for (const u of [-1.5, 1.44]) b(u - 0.03, 0, -0.6, u + 0.09, 5.3, 1.24, gatDim(GATC.moss, 1.2));
  } else {
    // a tank with bands and a crooked ladder
    for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) b(-1.15 * k, 0, 0.9 - 1.15 * l, 1.15 * k, 3.6, 0.9 + 1.15 * l, gatDim(GATC.ochre, 0.75 + 0.2 * k)); for (const v of [0.5, 1.8, 3.1]) for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) b(-1.2 * k, v, 0.9 - 1.2 * l, 1.2 * k, v + 0.16, 0.9 + 1.2 * l, GATC.iron); // prettier-ignore
  }
}
// the great valve in its ring: petals that open and shut (its own zero in the middle, it looks along +z)
function gatherValve(name, room, at) {
  const m = new Mover(name, room, at);
  for (const [R, t, d, c, n] of [[1.72, 0.34, 0.5, GATC.iron, 20], [1.38, 0.2, 0.62, GATC.ochre, 18]]) for (let i = 0; i < n; i++) { const a = (i / n) * 6.28319, x = Math.cos(a) * R, y = Math.sin(a) * R, w = (6.6 * R) / n; m.box(x - t / 2, y - w / 2, -d / 2, x + t / 2, y + w / 2, d / 2, gatDim(c, 0.8 + 0.35 * hash(i + R)), { ...GATS, turn: [0, 0, a] }); } // prettier-ignore
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28319, x = Math.cos(a) * 0.72, y = Math.sin(a) * 0.72; m.box(x - 0.6, y - 0.3, -0.05 + (i % 3) * 0.03, x + 0.6, y + 0.3, 0.02 + (i % 3) * 0.03, gatDim([0.55, 0.36, 0.2], 0.75 + 0.4 * hash(i)), { ...GATS, turn: [0, 0, a + 0.5] }); } // prettier-ignore
  for (const [w, h] of [[0.26, 0.1], [0.19, 0.19], [0.1, 0.26]]) m.box(-w, -h, 0, w, h, 0.24, RIM, GATS);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28319 + 0.15, x = Math.cos(a) * 1.72, y = Math.sin(a) * 1.72; m.box(x - 0.07, y - 0.07, 0.25, x + 0.07, y + 0.07, 0.34, RIM, GATS); } // prettier-ignore
  return m;
}
// the great lens in its hoop, the same way round
function gatherLens(name, room, at) {
  const m = new Mover(name, room, at);
  for (let i = 0; i < 20; i++) { const a = (i / 20) * 6.28319, x = Math.cos(a) * 1.5, y = Math.sin(a) * 1.5, w = 0.5; m.box(x - 0.16, y - w / 2, -0.22, x + 0.16, y + w / 2, 0.22, gatDim(i % 5 ? GATC.iron : GATC.ochre, 0.9 + 0.2 * hash(i)), { ...GATS, turn: [0, 0, a] }); } // prettier-ignore
  for (const [R, d, c, g] of [[1.36, 0.05, [0.26, 0.42, 0.5], 0.1], [1.0, 0.13, [0.4, 0.62, 0.72], 0.16], [0.6, 0.2, [0.62, 0.84, 0.92], 0.24], [0.26, 0.25, [0.9, 0.98, 1], 0.4]]) for (const [k, l] of [[1, 0.4], [0.92, 0.7], [0.7, 0.92], [0.4, 1]]) m.box(-R * k, -R * l, -d - k * 0.004, R * k, R * l, d + k * 0.004, c, { glow: g, solid: false, lampless: true }); // prettier-ignore
  return m;
}
// the crane: a ring rail over the hall, a carriage on it with an arm to the middle, a chain, a hook. set(a, y, r): where round, how high the hook, how far from the middle
function gatherCrane(hall, movers) {
  const y = 31.4, car = new Mover("crane", hall, [GAT_X, y, 0]), chain = new Mover("cranechain", hall, [GAT_X, y, 0]), hook = new Mover("cranehook", hall, [GAT_X, 20, 0]), o = GATS; // prettier-ignore
  // (built along its own +x: the rail at GAT_RAIL)
  car.box(GAT_RAIL - 0.8, -0.1, -0.9, GAT_RAIL + 0.8, 0.5, 0.9, GATC.ochre, o), car.box(GAT_RAIL - 0.6, 0.5, -0.6, GAT_RAIL + 0.6, 1.3, 0.6, GATC.iron, o);
  for (const s of [-1, 1]) (car.box(5, -0.35, s * 0.34 - 0.09, GAT_RAIL + 4.4, -0.1, s * 0.34 + 0.09, GATC.ochre, o), car.box(5, -0.95, s * 0.34 - 0.06, GAT_RAIL + 4.4, -0.85, s * 0.34 + 0.06, GATC.old, o));
  for (let x = 5.2; x < GAT_RAIL + 4.2; x += 0.9) for (const s of [-1, 1]) car.box(x - 0.04, -0.95, s * 0.34 - 0.04, x + 0.04, -0.25, s * 0.34 + 0.04, GATC.old, { ...o, turn: [0, 0, 0.6] }); // prettier-ignore
  car.box(GAT_RAIL + 2.6, -1.6, -0.75, GAT_RAIL + 4.4, -0.35, 0.75, GATC.iron, o); // (the weight at its end)
  car.box(GAT_RAIL - 0.12, -0.3, 0.9, GAT_RAIL + 0.12, -0.12, 0.98, [1, 0.6, 0.2], { glow: 0.3, solid: false, lampless: true });
  for (const s of [-1, 1]) chain.box(s * 0.09 - 0.02, -1, -0.02, s * 0.09 + 0.02, 0, 0.02, [0.3, 0.27, 0.27], o);
  hook.box(-0.3, 0, -0.16, 0.3, 0.5, 0.16, GATC.ochre, o), hook.box(-0.05, -0.36, -0.05, 0.05, 0, 0.05, 15, o), hook.box(-0.05, -0.44, -0.05, 0.2, -0.34, 0.05, 15, o), hook.box(0.13, -0.44, -0.05, 0.22, -0.2, 0.05, 15, o);
  for (const m of [car, chain, hook]) ((m.mat = new Float32Array(16)), movers.push(m));
  const F = { car, chain, hook, a: 2.5, y: 22, r: GAT_RAIL - 2, load: null, at: [0, 0, 0] };
  const put = (m, x, yy, z, a, sy = 1) => { const c = Math.cos(a), s = Math.sin(a), M = m.mat; M.fill(0); M[0] = c; M[2] = s; M[5] = sy; M[8] = -s; M[10] = c; M[12] = x; M[13] = yy; M[14] = z; M[15] = 1; m.at[0] = x; m.at[1] = yy; m.at[2] = z; }; // prettier-ignore
  F.put = put;
  F.set = (a, h, rr) => {
    F.a = a, F.y = h, F.r = rr; // prettier-ignore
    const x = GAT_X + Math.cos(a) * rr, z = Math.sin(a) * rr; // prettier-ignore
    put(car, GAT_X, y, 0, a), put(chain, x, y - 0.4, z, a, y - 0.4 - h - 0.5), put(hook, x, h, z, a);
    ((F.at[0] = x), (F.at[1] = h - 0.4), (F.at[2] = z));
    if (F.load) F.load(F.at, a);
  };
  F.set(F.a, F.y, F.r);
  return F;
}
// what you work with (js/78-gather.js, "her pieces"): the covered way and the rail before Toll's door, the cradle with its lines, a pin, a guide line, the winch with its horn, the second pane, her lights by the piece.
// All of it hidden until the yard is opened by day: on the last night nobody works, and the floor is free (js/83b-breaknight.js)
function gatherRig(hall, movers, L, pieces, skin) {
  const C = GATC, o = { wear: 1 }, s = { wear: 1, solid: false }, mv = (name, at = [0, 0, 0]) => { const m = new Mover(name, hall, at); m.hidden = true; movers.push(m); return m; }, mat = m => ((m.mat = matMove(...m.at)), m); // prettier-ignore
  // the covered way: plate on posts, so that nothing falls on whoever comes out of that door. Then the rail
  const h = (L.hood = mv("hood"));
  for (const [a, b] of [[39.96, 40.04], [41.96, 42.04]]) for (let i = 0; i < 4; i++) { const z = 15.6 + i * 1.52; h.box(a, 0.05, z + 0.02, b, 2.3, z + 1.5, gatDim([C.rust, C.slate, C.old, C.teal][(i + (a > 41 ? 2 : 0)) % 4], 0.62), o), h.box(a - 0.05, 0, z - 0.04, b + 0.05, 2.42, z + 0.04, C.iron, s); } // prettier-ignore
  for (let i = 0; i < 4; i++) h.box(39.9, 2.34 + (i % 2) * 0.03, 15.55 + i * 1.53, 42.1, 2.4 + (i % 2) * 0.03, 17.1 + i * 1.53, gatDim([C.ash, C.rust, C.iron, C.old][i], 0.7), o);
  h.box(39.86, 2.1, 15.5, 42.14, 2.44, 15.56, C.ochre, { ...s, kind: "hazard" });
  for (const [x, l] of [[40.2, 0.34], [40.62, 0.5], [41.05, 0.3], [41.5, 0.46], [41.8, 0.38]]) h.box(x - 0.12, 2.12 - l, 15.6, x + 0.12, 2.12, 15.615, [0.42, 0.36, 0.28], GATL); // (what is left of a curtain)
  for (const x of [39.3, 41, 42.7]) h.box(x - 0.035, 0, 13.92, x + 0.035, 1.06, 13.99, C.iron, s), h.box(x - 0.12, 0, 13.85, x + 0.12, 0.03, 14.06, C.iron, s);
  h.box(39.24, 1.0, 13.91, 42.76, 1.07, 14.0, C.ochre, o), h.box(39.3, 0.5, 13.93, 42.7, 0.56, 13.98, C.ochre, o), h.box(39.3, 0.0, 13.94, 42.7, 0.14, 13.97, C.rust, o);
  const b = (L.bent = mv("railbent", [41.5, 1.03, 13.95])); // (what the plate leaves on it, if nobody holds it)
  b.box(-0.42, -0.09, -0.075, 0.42, 0.05, 0.02, [0.5, 0.42, 0.34], s), b.box(-0.2, -0.13, -0.06, 0.24, 0.02, 0.06, WORN, s);
  // the cradle: its middle, its floor at 0. The south side is open; what shuts there is js/78's
  const c = (L.cage = mat(mv("cradle", [36.15, 0, 7.45])));
  c.box(-0.75, 0, -0.7, 0.75, 0.06, 0.7, C.iron, { kind: "deck", wear: 1 });
  for (const x of [-0.72, 0.72]) for (const z of [-0.67, 0.67]) c.box(x - 0.025, 0.06, z - 0.025, x + 0.025, 2.2, z + 0.025, C.ochre, s);
  for (const v of [0.12, 0.58, 1.05]) (c.box(-0.72, v, -0.69, 0.72, v + 0.05, -0.65, C.ochre, s), c.box(-0.74, v, -0.67, -0.7, v + 0.05, 0.67, C.ochre, s), c.box(0.7, v, -0.67, 0.74, v + 0.05, 0.67, C.ochre, s));
  for (const x of [-0.72, 0.72]) c.box(x - 0.03, 2.16, -0.7, x + 0.03, 2.22, 0.7, C.rust, s); for (const z of [-0.67, 0.67]) c.box(-0.75, 2.16, z - 0.03, 0.75, 2.22, z + 0.03, C.rust, s); // prettier-ignore
  c.box(-0.7, 0.78, -0.62, -0.48, 1.02, -0.36, C.wine, s), c.box(-0.6, 1.02, -0.51, -0.57, 1.24, -0.48, WORN, s), c.box(-0.63, 1.22, -0.54, -0.54, 1.29, -0.45, [0.16, 0.12, 0.12], s);
  const line = (L.cageline = mat(mv("cradleline", [36.15, 35.9, 7.45]))); // (one metre long: put() makes it as long as it must be)
  for (const x of [-0.72, 0.72]) line.box(x - 0.012, -1, -0.012, x + 0.012, 0, 0.012, [0.24, 0.22, 0.22], s);
  // the pin: a bar as long as an arm, and a cross handle
  const p = (L.pin = mat(mv("gatpin", [39, 1, 9]))); p.box(-0.03, -0.03, -1.15, 0.03, 0.03, 0, WORN, s), p.box(-0.13, -0.028, -0.03, 0.13, 0.028, 0.028, C.ochre, s), p.box(-0.05, -0.05, -0.12, 0.05, 0.05, -0.07, C.iron, s); // prettier-ignore
  // the guide line, in two lengths
  L.rope = [0, 1].map(i => { const m = mat(mv("guideline" + i, [39, 1, 9])); m.box(-0.011, 0, -0.011, 0.011, 1, 0.011, [0.62, 0.52, 0.36], s); return m; });
  // the winch by the first stand's far side, its crank, and the horn on its post
  const w = (L.winch = mv("winch", [49.8, 0, 12.6]));
  w.box(-0.5, 0, -0.34, 0.5, 0.1, 0.34, C.iron, o), w.box(-0.44, 0.1, -0.26, -0.34, 1.12, 0.26, C.wine, o), w.box(0.34, 0.1, -0.26, 0.44, 1.12, 0.26, C.wine, o);
  for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) w.box(-0.32, 0.72 - 0.24 * k, -0.24 * l, 0.32, 0.72 + 0.24 * k, 0.24 * l, [0.3, 0.27, 0.26], o);
  w.box(-0.5, 0.1, -0.3, -0.44, 1.75, -0.24, C.iron, s), w.box(-0.56, 1.62, -0.42, -0.38, 1.8, -0.12, C.ochre, s), w.box(-0.6, 1.58, -0.12, -0.34, 1.84, -0.04, C.ochre, s), w.box(-0.485, 1.3, -0.29, -0.455, 1.62, -0.26, WORN, s), w.box(-0.53, 1.26, -0.31, -0.41, 1.31, -0.24, C.wine, s);
  const k = (L.crank = mat(mv("crank", [50.27, 0.86, 12.6]))); k.box(-0.02, -0.03, -0.03, 0.03, 0.03, 0.32, WORN, s), k.box(0.0, -0.028, 0.27, 0.2, 0.028, 0.33, C.ochre, s); // prettier-ignore
  // a plate as you carry it, and the two that lie on the second stand when you have
  const flat = (name, c, at) => { const m = mat(mv(name, at)); m.box(-0.24, -0.02, -0.42, 0.24, 0.02, 0.42, c, s), m.box(-0.19, 0.02, -0.36, 0.19, 0.026, -0.3, gatDim(c, 1.3), s), m.box(-0.19, 0.02, 0.3, 0.19, 0.026, 0.36, gatDim(c, 1.3), s); return m; }; // prettier-ignore
  L.carry = flat("carryplate", C.wine, [47.8, 1, 20]), (L.stack = [flat("stack0", C.wine, [45.5, 0.73, 10.95]), flat("stack1", C.old, [45.6, 0.775, 10.9])]);
  L.bits = Array.from({ length: 30 }, (_, i) => { const m = mv("gatbit"); m.box(-0.011, -0.011, -0.011, 0.011, 0.011, 0.011, i % 3 ? [1, 0.6, 0.25] : [1, 0.86, 0.6], { glow: 1, solid: false, lampless: true, noShadow: true }); return Object.assign(m, { v: [0, 0, 0], t: 0 }); }); // prettier-ignore
  // the big pane of the second piece: it stays
  L.pane = skin("pane", C.white), L.pane.hidden = true, movers.push(L.pane);
  // her lights, by the piece that brings them
  L.glow = [null, 1, 2, 3].map(n => { if (!n) return null; const m = mat(mv("wholeglow" + n, [GAT_X, 0, 0])); for (const q of n === 1 ? [pieces[0], pieces[1]] : [pieces[n]]) { for (const [a, y, ww, hh, d] of q.glass || []) gatherOn(m, a, y, ww, hh, 0.012, d, [1, 0.68, 0.32], { glow: 0.42, solid: false, lampless: true }); for (const [a, y, R, u, v, d, ww, hh] of q.lit2 || []) { const D = R + d, x = Math.cos(a) * D - Math.sin(a) * u, z = Math.sin(a) * D + Math.cos(a) * u; m.box(x - ww / 2, y + v, z - 0.004, x + ww / 2, y + v + hh, z + 0.004, [1, 0.7, 0.36], { glow: 0.42, solid: false, lampless: true, turn: [0, Math.PI / 2 - a, 0] }); } } return m; }); // prettier-ignore
  L.setlamp = hall.lamp(GAT_X, 12, 8.6, { power: 15, reach: 9, cone: 179, fill: 0.5, dir: [0, 0, -1], c: [1, 0.66, 0.34], shadow: false, bare: true, on: 0 });
}
// the car on the line: a closed cabin, its west side at x, its middle at z, the same wherever it stops. It hangs on a line and has one door, west
const GATCAR = { l: 2.5, w: 2.6, h: 2.4 };
function gatherCar(room, movers, x, z, outside) {
  const q = { bounds: room.bounds, name: room.name, list: room.list, box: (a, b, c, d, e, f, col, o) => room.box(a + x, b, c + z, d + x, e, f + z, col, o && o.pivot ? { ...o, pivot: [o.pivot[0] + x, o.pivot[1], o.pivot[2] + z] } : o), lamp: (a, b, c, o) => room.lamp(a + x, b, c + z, o) }, // prettier-ignore
    { l, w, h } = GATCAR, W = { c: GATC.ochre, worn: 0.15, mix: 0, top: 2.18, plate: 1.25 }; // prettier-ignore
  deckAndRoof(q, 0.25, -w / 2, l, w / 2, h, { plate: 1.25, worn: 1, c: [0.29, 0.25, 0.23], roof: [0.24, 0.2, 0.16] });
  hullWall(q, "W", 0.25, -w / 2, w / 2, h, [[-0.64, 0.64, 2.17]], { ...W, top: 2.21 });
  const n = hullWall(q, "N", -w / 2, 0.25, l, h, [], W), s = hullWall(q, "S", w / 2, 0.25, l, h, [], W), e = hullWall(q, "E", l, -w / 2, w / 2, h, [[-0.75, 0.75, 1.95, 1.05]], W); // prettier-ignore
  tailPane(e, 0, 1.05, 1.95, 1.5, 1);
  const lamp = ceilingLamp(q, 1.4, 0, h, { w: 0.6, d: 0.3, power: 4.2, reach: 4.6, c: [1, 0.66, 0.36], fail: "dip", failing: 0.2 });
  for (const p of [n, s]) (p(0.5, 0.98, 0.075, l - 0.2, 1.02, 0.115, 13, GATS), [0.6, 1.35, 2.1].forEach(u => p(u - 0.02, 0.96, 0, u + 0.02, 1.0, 0.09, 15, SOFT)));
  for (let i = 0; i < 9; i++) s(0.7 + i * 0.07, 1.4, 0.046, 0.715 + i * 0.07, 1.62 + 0.04 * hash(i), 0.05, [0.7, 0.68, 0.62], SOFT); // (somebody counted trips)
  const lever = new Mover("carlever", room, [x + 1.9, 1.15, z - w / 2 + 0.1]);
  lever.box(-0.02, -0.02, 0, 0.02, 0.34, 0.04, 15, SOFT), lever.box(-0.05, 0.3, -0.02, 0.05, 0.42, 0.07, [0.6, 0.18, 0.1], SOFT), movers.push(lever);
  n(1.75, 1.0, 0.045, 2.05, 1.3, 0.1, GATC.iron, GATS);
  const door = slideDoorZ(outside ? [outside, room] : [room], movers, x, z, { name: "car", c: [0.62, 0.4, 0.16], bare: 14, main: outside ? 1 : 0 });
  return { door, at: [x, z], lever, lamp, room, in: () => BODY.x > x + 0.2 && BODY.x < x + l + 0.1 && Math.abs(BODY.z - z) < w / 2 };
}
// a window of some dead ship, still in its own frame, and the frost it had when they cut it out. kind 0 round, 1 tall, 2 wide, 3 barred, 4 small
function gatherPane(put, u, v, kind, w, h, n) {
  const c = [GATC.bone, GATC.rust, GATC.white, GATC.teal, GATC.ochre, GATC.ash, GATC.wine][n % 7], k = hash(n * 3.7), g = [[0.2, 0.32, 0.42], [0.3, 0.38, 0.42], [0.17, 0.25, 0.36], [0.33, 0.37, 0.36]][n % 4], a = u - w / 2, b = u + w / 2, lo = v - h / 2, hi = v + h / 2, d = 0.06; // prettier-ignore
  if (kind === 0) {
    const R = Math.min(w, h) / 2; for (let i = 0; i < 14; i++) { const q = (i / 14) * 6.28319, x = u + Math.cos(q) * R, y = v + Math.sin(q) * R; put(x - 0.06, y - R * 0.235, 0, x + 0.06, y + R * 0.235, 0.16, gatDim(c, 0.85 + 0.3 * hash(i + n)), { ...GATS, turn: spin(put, put.side === "N" ? q : put.side === "S" ? q : put.side === "W" ? -q : -q) }); } // prettier-ignore
    for (const [p, q] of [[0.95, 0.4], [0.86, 0.62], [0.62, 0.86], [0.4, 0.95]]) put(u - R * p, v - R * q, 0.01, u + R * p, v + R * q, d + p * 0.004, g, { glow: 0.035, solid: false, lampless: true }); // prettier-ignore
  } else {
    panelFrame(put, a - 0.09, lo - 0.09, b + 0.09, hi + 0.09, 0.1, 0.17, c, GATS), panelBolts(put, a - 0.12, lo - 0.12, b + 0.12, hi + 0.12, 0.17);
    put(a, lo, 0.01, b, hi, d, g, { glow: 0.035, solid: false, lampless: true });
    if (kind === 1) put(a, v - 0.02, d, b, v + 0.02, 0.12, c, GATS);
    if (kind === 2) for (const q of [0.33, 0.67]) put(lerp(a, b, q) - 0.02, lo, d, lerp(a, b, q) + 0.02, hi, 0.12, c, GATS);
    if (kind === 3) for (const q of [0.2, 0.4, 0.6, 0.8]) put(lerp(a, b, q) - 0.018, lo, d + 0.03, lerp(a, b, q) + 0.018, hi, 0.13, 15, GATS);
  }
  // her frost: it grew from the corners, each window's its own way, and somebody once wiped a hole in some
  const R = kind === 0 ? 0.68 : 1;
  for (let i = 0; i < 13; i++) {
    const e = hash(n * 7 + i * 1.9), f = hash(n * 3 + i * 4.3), side = i % 4, l = (0.08 + 0.2 * e) * h, x = side < 2 ? lerp(a, b, f) : side === 2 ? lerp(a, u, f * 0.4) : lerp(b, u, f * 0.4), y = side === 0 ? lo + l * 0.3 : side === 1 ? hi - l * 0.3 : lerp(lo, hi, f); // prettier-ignore
    const X = u + (x - u) * R, Y = v + (y - v) * R, W = Math.min(0.03 + 0.09 * e, Math.abs(b - X), Math.abs(X - a)), Q = Math.min(l * 0.5, hi - Y, Y - lo); // prettier-ignore
    if (W > 0.01 && Q > 0.01) put(X - W, Y - Q, d, X + W, Y + Q, d + 0.004 + i * 0.0011, [0.5 + 0.2 * k, 0.58 + 0.16 * k, 0.62 + 0.14 * k], { glow: 0.012 + 0.02 * e, solid: false, lampless: true, turn: kind === 0 ? undefined : undefined });
  }
  gatherTag(put, b - 0.02, lo - 0.05, 0.15, n + 1, { size: 1.1 });
}
// one of the ship's bells: two cups and a lip, hung on a yoke. Its own mover, its zero at the yoke, so it can swing
function gatherBellMake(name, room, movers, x, y, z, R, c) {
  const m = new Mover(name, room, [x, y, z]);
  m.box(-0.02, -0.06, -0.02, 0.02, 0, 0.02, 15, GATS);
  for (const [r, a, b] of [[0.45, 0.06, 0.4], [0.7, 0.22, 0.95], [0.86, 0.8, 1.45], [1.04, 1.38, 1.62]]) for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) m.box(-R * r * k, -b * R - k * 0.002, -R * r * l, R * r * k, -a * R - k * 0.002, R * r * l, gatDim(c, 0.8 + 0.25 * r), GATS); // prettier-ignore
  m.box(-0.03, -1.86 * R, -0.03, 0.03, -1.55 * R, 0.03, GATC.iron, GATS);
  m.mat = matMove(x, y, z);
  Object.assign(m, { swing: 0, R }), movers.push(m);
  return m;
}
// a mesh wall: a frame with thin wires (they cast no shadow)
function gatherMesh(r, x0, y0, z0, x1, y1, z1, c = GATC.rust, gap = 0.16) {
  const along = x1 - x0 > z1 - z0, a = along ? x0 : z0, b = along ? x1 : z1, put = (p, u, q, v, t, col, o) => (along ? r.box(p, u, z0 - t, q, v, z0 + t, col, o) : r.box(x0 - t, u, p, x0 + t, v, q, col, o)); // prettier-ignore
  put(a, y0, b, y0 + 0.05, 0.025, c, GATW), put(a, y1 - 0.05, b, y1, 0.025, c, GATW), put(a, y0, a + 0.05, y1, 0.025, c, GATW), put(b - 0.05, y0, b, y1, 0.025, c, GATW);
  for (let u = a + gap; u < b - 0.06; u += gap) put(u - 0.005, y0, u + 0.005, y1, 0.005, [0.42, 0.38, 0.35], { solid: false, noShadow: true });
  for (let v = y0 + gap; v < y1 - 0.06; v += gap) put(a, v - 0.005, b, v + 0.005, 0.0065, [0.42, 0.38, 0.35], { solid: false, noShadow: true });
}
// a bowl and a spoon, a number on it
function gatherBowl(m, x, y, z, full, c = GATC.white) {
  disc((...a) => m.box(a[0] + x, a[1], a[2] + z, a[3] + x, a[4], a[5] + z, a[6], a[7]), 0, 0, 0.055, y, y + 0.02, c, { solid: false });
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28319, X = x + Math.cos(a) * 0.082, Z = z + Math.sin(a) * 0.082; m.box(X - 0.03, y + 0.015, Z - 0.007, X + 0.03, y + 0.07, Z + 0.007, c, { ...GATS, turn: [0.35, Math.PI / 2 - a, 0] }); } // prettier-ignore
  if (full) disc((...a) => m.box(a[0] + x, a[1], a[2] + z, a[3] + x, a[4], a[5] + z, a[6], a[7]), 0, 0, 0.074, y + 0.03, y + 0.05, [0.5, 0.3, 0.13], { solid: false, wet: 0.7 });
}

// ---------- the place ----------
addPlaceSteps("gather", function* () {
  const C = GATC, o = GATW, soft = GATS, H = GAT_H, G = GAT_G, movers = [], doors = {}, ticks = [], L = { day: [], night: [], hung: [], bells: [], bowls: [], tags: [] }, // prettier-ignore
    room = (n, b, a, more = {}) => Object.assign(new Room(n, b, a), more),
    quay = room("quay", [0.25, -5.25, 20.25, 5.25, -1, 5.3], [0.13, 0.11, 0.105], { haze: 0.004 }),
    lock = tailLock({ ship: null, tail: quay }, movers, doors),
    hall = room("hall", [20.25, -22.25, 56.75, 22.25, -1, H + 0.4], [0.15, 0.14, 0.18], { haze: 0.0011, cell: 9, tall: 30 }),
    inside = room("inside", [34.9, -3.6, 42.8, 3.6, 4.6, 8.2], [0.1, 0.085, 0.08]),
    mess = room("mess", [20.25, -35.25, 37.75, -22.25, -1, 3.6], [0.2, 0.165, 0.155], { haze: 0.004 }),
    rack = room("rack", [37.75, -35.25, 56.62, -22.25, -1, 4.9], [0.16, 0.143, 0.16], { haze: 0.004 }),
    duct = room("duct", [56.62, -31.8, 56.86, -30.2, -1, 2], [0.05, 0.04, 0.04]),
    still = room("still", [56.86, -35.25, 67.25, -22.6, -1, 5.3], [0.15, 0.09, 0.07], { haze: 0.009 }),
    duct2 = room("duct2", [64.2, -22.6, 65.8, -20.9, -1, 2], [0.06, 0.045, 0.04]),
    ammet = room("ammet", [56.75, -20.9, 67.25, -7.9, -1, 3.7], [0.15, 0.115, 0.1], { haze: 0.004 }),
    duct3 = room("duct3", [64.2, -7.9, 65.8, -6.1, -1, 2], [0.06, 0.045, 0.04]),
    mast = room("mast", [56.75, -6.1, 66.25, 6.25, -1, 14.4], [0.1, 0.085, 0.09], { haze: 0.005, cell: 6 }),
    lines = room("lines", [56.75, 7.75, 65, 20.25, -1, 4.6], [0.13, 0.11, 0.11], { haze: 0.004 }),
    cab = room("car", [65, 12.4, 67.8, 15.6, -1, 2.8], [0.085, 0.066, 0.06]),
    gallery = room("gallery", [25.75, 22.25, 56.75, 34.25, -1, 6.3], [0.19, 0.185, 0.225], { haze: 0.0032 }),
    table = room("table", [13.75, 22.25, 25.75, 34.25, -1, 3.8], [0.15, 0.14, 0.15], { haze: 0.004 }),
    rooms = [hall, quay, lock, inside, mess, rack, duct, still, duct2, ammet, duct3, mast, lines, cab, gallery, table]; // prettier-ignore
  const link = (a, b) => (a.sees.push(b), b.sees.push(a));
  link(quay, hall), link(hall, mess), link(hall, rack), link(mess, rack), link(rack, duct), link(duct, still), link(still, duct2), link(duct2, ammet), link(hall, ammet), link(ammet, duct3), link(duct3, mast), link(hall, mast), link(hall, lines), link(lines, cab), link(hall, gallery), link(gallery, table), link(hall, inside), link(lock, quay);
  yield;

  // ---- the quay: where things come in ----
  {
    const r = quay, h = 5, W = { c: C.wall, worn: 0.3, mix: 0.3, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 0.5, -5, 20, 5, h, { plate: 1.6, worn: 1, c: [0.29, 0.26, 0.26], roof: [0.15, 0.13, 0.15], hang: [[7, 3]] });
    yield;
    const n = bigWall(r, "N", -5, 0.5, 20, h, [], [], W, 11), s = bigWall(r, "S", 5, 0.5, 20, h, [], [], W, 13); // prettier-ignore
    yield;
    const w = bigWall(r, "W", 0.5, -5, 5, h, [[-0.64, 0.64, 2.17]], [], { ...W, top: 2.21 }, 17), e = bigWall(r, "E", 20, -5, 5, h, [[-1.5, 1.5, 2.7]], [], { ...W, plain: [[-5, 5]] }, 19); // prettier-ignore
    yield;
    for (const x of [3.4, 8.4, 18]) (bigRib(r, 1, x, 5, -1, h, 3, C.bone), bigRib(r, 1, x, -5, 1, h, 3, C.bone));
    raidArch(r, 2, 20.25, -1.5, 1.5, 2.72);
    // the scales: everything that comes in goes over them, you too. A plate in the floor, a post with a round face and one hand
    r.box(11.6, 0, -1.5, 14.4, 0.035, 1.5, C.iron, o), hazardStrip(r, 11.4, -1.6, 11.58, 1.6), hazardStrip(r, 14.42, -1.6, 14.6, 1.6);
    const plate = new Mover("scale", r, [13, 0.035, 0]);
    plate.box(-1.3, 0, -1.4, 1.3, 0.05, 1.4, [0.42, 0.38, 0.35], { kind: "deck", wear: 1, solid: false }), plate.box(-1.3, 0.05, -0.02, 1.3, 0.054, 0.02, C.ochre, soft);
    movers.push(plate), (L.scale = plate);
    r.box(12.7, 0, -2.3, 13.3, 0.2, -1.8, 15, o), r.box(12.86, 0.2, -2.16, 13.14, 2.0, -1.94, C.rust, o), r.box(12.93, 0.1, -1.9, 13.07, 0.14, -1.4, 15, soft);
    const dial = wallFace(r, "N", -2.0);
    for (const [k, l] of [[1, 0.4], [0.92, 0.7], [0.7, 0.92], [0.4, 1]]) (dial(13 - 0.72 * k, 2.55 - 0.72 * l, -0.1, 13 + 0.72 * k, 2.55 + 0.72 * l, 0.1 + k * 0.004, C.iron, soft), dial(13 - 0.63 * k, 2.55 - 0.63 * l, 0.1, 13 + 0.63 * k, 2.55 + 0.63 * l, 0.112 + k * 0.004, [0.72, 0.67, 0.55], soft)); // prettier-ignore
    for (let i = 0; i < 21; i++) { const a = -2.2 + (i / 20) * 4.4, l = i % 5 ? 0.05 : 0.1, x = 13 + Math.sin(a) * 0.55, y = 2.55 + Math.cos(a) * 0.55; dial(x - 0.008, y - l / 2, 0.116, x + 0.008, y + l / 2, 0.122, [0.2, 0.14, 0.11], { ...soft, turn: [0, 0, -a] }); } // prettier-ignore
    [0, 25, 50, 75, 100].forEach((q, i) => { const a = -2.2 + (i / 4) * 4.4; digits(dial, q, 13 + Math.sin(a) * 0.4, 2.5 + Math.cos(a) * 0.4, 0.116, 0.09, [0.2, 0.14, 0.11], 1); });
    const hand = new Mover("scalehand", r, [13, 2.55, -1.868]);
    hand.box(-0.014, -0.1, 0, 0.014, 0.52, 0.012, [0.5, 0.12, 0.07], soft), hand.box(-0.045, -0.045, 0, 0.045, 0.045, 0.02, 15, soft), (hand.mat = matMove(13, 2.55, -1.868)), movers.push(hand), (L.hand = hand);
    // his desk: a high one, he stands at it. The book of weights, a lamp, nine hooks with nine plates
    r.box(15.2, 0, -4.5, 17, 0.98, -3.7, C.old, o), r.box(15.1, 0.98, -4.6, 17.1, 1.04, -3.6, [0.4, 0.28, 0.18], o), r.box(15.6, 1.04, -4.3, 16.3, 1.075, -3.85, [0.72, 0.67, 0.55], GATL), r.box(15.94, 1.04, -4.3, 15.96, 1.079, -3.85, [0.3, 0.2, 0.14], soft);
    modelAt(r, "mug", 16.8, 1.04, -4.2, "N", { fixed: true, solid: false }), n(14.9, 1.3, 0.05, 17.3, 1.95, 0.09, [0.3, 0.22, 0.17], soft);
    for (let i = 0; i < 10; i++) { const u = 15.1 + (i % 5) * 0.46, v = i < 5 ? 1.82 : 1.5; n(u - 0.012, v, 0.09, u + 0.012, v + 0.03, 0.14, RIM, SOFT), n(u - 0.085, v - 0.15, 0.09, u + 0.085, v, 0.105, C.white, soft), digits(n, i + 1, u, v - 0.125, 0.105, 0.09, [0.14, 0.1, 0.1], 1); } // prettier-ignore
    L.q1 = raidHang(r, 13, 0.9, 3.5, h, { power: 24, reach: 9, c: [1, 0.66, 0.34] }), (L.q2 = shopLamp(r, 16.2, -3.4, 2.5, h, { c: [1, 0.68, 0.36], power: 9, reach: 6 })), (L.q3 = raidHang(r, 5.6, -1.4, 3.4, h, { power: 17, reach: 8.5, c: [1, 0.56, 0.26], fail: "dip", failing: 0.2 }));
    tubeLamp(s, 9, 2.6, 1.4, { power: 6, reach: 7, c: [0.62, 0.82, 1], shadow: false });
    // what came in this week, sorted: racks with plain numbers, pallets, a sledge with half a wing on it
    raidRack(r, "S", 5, 1.2, 3.1, 5), raidRack(r, "S", 5, 3.8, 5.7, 8), raidRack(r, "N", -5, 9, 11.2, 12);
    [2.15, 4.75].forEach((u, i) => numberPlate(s, u, 2.1, 41 + i, { d: 0.09 })), numberPlate(n, 10.1, 2.1, 43, { d: 0.09 });
    raidCrate(r, 6.2, 3.3, 1.5, 1.2, 1.1, C.rust, 0, 7), raidCrate(r, 1.2, -4.6, 1.3, 1.3, 1.05, C.teal, 0, 12), raidCrate(r, 1.3, -4.4, 1.0, 1.0, 0.8, C.ash, 1.05), raidCrate(r, 9.4, 3.4, 1.8, 1.3, 1, C.old, 0, 30);
    r.box(4, 0, -4.4, 7.4, 0.14, -2.9, C.iron, o); for (let i = 0; i < 5; i++) r.box(4.1 + i * 0.06, 0.14 + i * 0.12, -4.3 + i * 0.05, 7.2 - i * 0.5, 0.25 + i * 0.12, -3.0, gatDim(C.white, 0.75 + 0.05 * i), o); gatherTag(wallFace(r, "N", -3), 6.9, 0.3, 0, 118, { size: 1.3 }); // prettier-ignore
    for (const x of [8, 17.6]) r.box(x, 0, -2.6, x + 0.06, 0.006, 2.6, C.ochre, soft); // (one waits behind the line)
    footDirt(r, 1, 0, 19, 0, 0, 14), puddle(r, 3, 2.2, 1.2, 0.8), pipe(r, [0.5, 4.3, 4.3], [20, 4.3, 4.3], 0.14, C.teal, { joints: 3 }), pipe(r, [0.5, 4.5, 3.9], [20, 4.5, 3.9], 0.08, C.rust, { joints: 3 });
  }
  yield;

  // ---- the hall ----
  {
    const r = hall;
    deckAndRoof(r, 20.5, -22, 56.5, 22, H, { plate: 2, worn: 1, c: [0.27, 0.25, 0.26], roof: [0.1, 0.1, 0.13] });
    yield;
    const W = { c: [0.36, 0.33, 0.33], worn: 0.4, mix: 0.25, plate: 1.7 }, low = 2.75, D = c => [c - 0.64, c + 0.64, 2.17]; // prettier-ignore
    const n = hullWall(r, "N", -22, 20.5, 56.5, low, [D(29), D(47)], { ...W, top: 2.21 }), s = hullWall(r, "S", 22, 20.5, 56.5, low, [D(41)], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    const w = hullWall(r, "W", 20.5, -22, 22, low, [[-1.5, 1.5, 2.7]], W), e = hullWall(r, "E", 56.5, -22, 22, low, [D(-14), D(0), D(14)], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    gatherCliff(n, 20.5, 56.5, low, H, [], 3);
    yield;
    gatherCliff(w, -22, 22, low, H, [], 8);
    yield;
    gatherCliff(e, -22, 22, low, H, [], 14);
    yield;
    gatherCliff(s, 20.5, 56.5, low, H, [[27, 51, 9, 27]], 21);
    yield;
    // the big window on the dead fleet: the ribs of the ship it was, two sills
    for (let i = 0; i <= 8; i++) s(27 + i * 3 - (i % 4 ? 0.1 : 0.3), 9, -0.5, 27 + i * 3 + (i % 4 ? 0.1 : 0.3), 27, i % 4 ? 0.1 : 0.55, i % 4 ? C.iron : C.bone, soft);
    for (const v of [9, 14.9, 21, 27]) s(26.8, v - (v === 9 || v === 27 ? 0.4 : 0.1), -0.5, 51.2, v + (v === 9 || v === 27 ? 0.3 : 0.1), v === 9 || v === 27 ? 0.7 : 0.08, v === 9 || v === 27 ? C.rust : C.iron, soft);
    // the spine's ribs, as thick as a man is tall, leaning in under the roof
    for (const z of [-15.5, -7, 7, 15.5]) (bigRib(r, 0, z, 20.5, 1, H, 11, gatDim(C.bone, 0.72), { thick: 1.1 }), bigRib(r, 0, z, 56.5, -1, H, 11, gatDim(C.bone, 0.72), { thick: 1.1 }), r.box(20.5, H - 0.9, z - 0.35, 56.5, H - 0.04, z + 0.35, C.iron, soft));
    yield;
    // the crane's rail: a ring hung from the roof
    bigRing(r, GAT_X, 31.1, 0, GAT_RAIL, 44, (6.5 * GAT_RAIL) / 44, 0.3, 0.5, C.iron), bigRing(r, GAT_X, 31.4, 0, GAT_RAIL, 44, (6.5 * GAT_RAIL) / 44, 0.12, 0.8, C.ochre);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.28319 + 0.39, x = GAT_X + Math.cos(a) * (GAT_RAIL + 0.45), z = Math.sin(a) * (GAT_RAIL + 0.45); r.box(x - 0.09, 31.2, z - 0.09, x + 0.09, H, z + 0.09, C.iron, soft); } // prettier-ignore
    yield;
    yield* gatherBones(r);
    // what holds her still below: four lines to blocks in the floor
    for (let i = 0; i < 4; i++) { const a = 0.785 + 0.5 + i * 1.5708, x = GAT_X + Math.cos(a) * 8.1, z = Math.sin(a) * 8.1; cable(r, [GAT_X + Math.cos(a) * 4.9, 4.3, Math.sin(a) * 4.9], [x, 0.5, z], 0, [0.26, 0.23, 0.22], 0.05), r.box(x - 0.45, 0, z - 0.45, x + 0.45, 0.42, z + 0.45, C.iron, o), r.box(x - 0.14, 0.42, z - 0.14, x + 0.14, 0.62, z + 0.14, C.ochre, o); } // prettier-ignore
    // the line the rings mind, painted new every year; a plain number at each quarter
    bigRing(r, GAT_X, 0, 0, GAT_LINE, 60, (6.2 * GAT_LINE) / 60, 0.008, 0.16, [0.86, 0.55, 0.16], { kind: "steel" }), bigRing(r, GAT_X, 0, 0, GAT_LINE - 0.4, 60, (3.4 * GAT_LINE) / 60, 0.007, 0.06, [0.7, 0.42, 0.14]);
    // where the pieces will come from the crane: three stands, empty, each with its number
    L.stands = [[33.9, 11.1], [45.6, 10.3], [50.5, 4.2]];
    L.stands.forEach(([x, z], i) => { for (const [a, b] of [[-1.3, -1.3], [1.1, -1.3], [-1.3, 1.1], [1.1, 1.1]]) (r.box(x + a, 0, z + b, x + a + 0.2, 0.62, z + b + 0.2, C.rust, o), r.box(x + a - 0.05, 0.6, z + b - 0.05, x + a + 0.25, 0.7, z + b + 0.25, [0.2, 0.18, 0.18], { kind: "rubber", solid: false })); for (const q of [-1.2, 1.2]) (r.box(x - 1.1, 0.3, z + q - 0.05, x + 1.1, 0.4, z + q + 0.05, C.rust, soft), r.box(x + q - 0.05, 0.3, z - 1.1, x + q + 0.05, 0.4, z + 1.1, C.rust, soft)); const p = wallFace(r, "N", z + 1.32); r.box(x - 0.3, 0.42, z + 1.24, x + 0.3, 0.8, z + 1.32, C.white, soft), digits(p, i + 1, x, 0.47, 0.001, 0.27, [0.16, 0.1, 0.09], 1); }); // prettier-ignore
    yield;
    // rows of cut plates, doors and ribs, sorted by age, each heap behind its number
    [[51.5, -19.5, 3.6, 1.6, C.white], [39.6, -20.6, 4.8, 1.4, C.rust], [32.4, -20.8, 5, 1.3, C.slate], [22, -20.4, 2.4, 4, C.ochre], [52.4, 17.6, 3, 2.6, C.teal], [45.5, 19.8, 4.6, 1.4, C.wine], [24.6, 19.6, 6, 1.5, C.bone]].forEach(([x, z, ww, d, c], k) => {
      r.box(x, 0, z, x + ww, 0.12, z + d, C.iron, o);
      let y = 0.12;
      for (let i = 0; i < 6; i++) { const t = 0.09 + 0.1 * hash(k * 5 + i), a = 0.12 * hash(k + i * 3), b = 0.2 * hash(k * 3 + i); r.box(x + a, y, z + b * 0.6, x + ww - b, y + t, z + d - a, gatDim(i % 3 === 1 ? C.ash : c, 0.7 + 0.4 * hash(i * 7 + k)), { wear: 1 }); y += t; } // prettier-ignore
      r.box(x + ww / 2 - 0.02, y, z + d / 2 - 0.02, x + ww / 2 + 0.02, y + 0.35, z + d / 2 + 0.02, 15, SOFT);
      const f = wallFace(r, "N", z + d / 2 + 0.03); r.box(x + ww / 2 - 0.2, y + 0.3, z + d / 2 + 0.02, x + ww / 2 + 0.2, y + 0.58, z + d / 2 + 0.03, C.white, soft), digits(f, 200 + k * 31, x + ww / 2, y + 0.36, 0.001, 0.15, [0.16, 0.1, 0.09], 1); // prettier-ignore
    });
    yield;
    raidCrate(r, 35.6, 11.8, 0.62, 0.5, 0.55, C.old), r.box(35.34, 0.55, 11.6, 35.86, 0.59, 12.0, C.iron, o); // (Hadek's small plate, by the first stand)
    // nineteen people from the Old Wind, if you brought them: their beds under the gallery, in a row, and at night they lie in them
    { const cl = Object.values(CLOTHS), beds = new Mover("nineteen", r, [0, 0, 0]), lie = new Mover("nineteenlie", r, [0, 0, 0]), q = { solid: false, wear: 0.6 };
      for (let i = 0; i < 19; i++) { const z = 3.4 + i * 0.76, c = cl[(i * 5 + 1) % cl.length], k = [1, 1, 0.68][i % 5 === 2 ? 2 : 0], x = 20.75; // prettier-ignore
        beds.box(x, 0.005, z, x + 1.75 * k, 0.07, z + 0.56, gatDim(c, 0.7), q), beds.box(x + 0.04, 0.07, z + 0.08, x + 0.36, 0.17, z + 0.48, C.bone, q);
        if (i % 3 !== 1) beds.box(x + 1.0 * k, 0.07, z + 0.03, x + 1.4 * k, 0.2, z + 0.53, c, q); // (its blanket, folded)
        if (i % 4 === 1) beds.box(x + 0.5, 0.07, z + 0.2, x + 0.62, 0.17, z + 0.32, C.white, q); // (a cup)
        // (on their back or on their side, shoulders, hips, knees, feet: no two alike)
        const g = { ...GATL, rim: 0.12 }, u = (hash(i * 7.3) - 0.5) * 0.12, w = hash(i * 3.1) < 0.5 ? 0.05 : 0, m = z + 0.28; // prettier-ignore
        lie.box(x + 0.36 * k + 0.06, 0.07, m - 0.21 + w + u, x + 0.78 * k, 0.3 + w, m + 0.21 - w + u, c, g), lie.box(x + 0.74 * k, 0.07, m - 0.17 + u, x + 1.08 * k, 0.25 + w, m + 0.17 + u, gatDim(c, 0.92), g), lie.box(x + 1.02 * k, 0.07, m - 0.2 + u * 2, x + 1.34 * k, 0.21 + w * 2, m + 0.12 + u * 2, gatDim(c, 0.86), { ...g, turn: [0, u * 3, 0] }), lie.box(x + 1.3 * k, 0.07, m - 0.12, x + 1.66 * k, 0.17, m + 0.13, gatDim(c, 0.8), g);
        lie.box(x + 0.1, 0.15, m - 0.1 + u, x + 0.3, 0.34, m + 0.1 + u, [[0.16, 0.11, 0.09], [0.62, 0.6, 0.57], [0.3, 0.16, 0.08]][i % 3], g), lie.box(x + 0.27, 0.16, m - 0.08 + u, x + 0.345, 0.29, m + 0.08 + u, [[0.5, 0.33, 0.24], [0.62, 0.45, 0.35], [0.33, 0.21, 0.15]][(i * 2) % 3], g); }
      beds.hidden = lie.hidden = true; movers.push(beds, lie); L.nineteen = beds; L.nineteenLie = lie; } // prettier-ignore
    // the gallery at 5, its stair, and the bridge to her door
    raidWalk(r, 20.5, -21.5, 23, 21.5, G, [[22.9, -20], [22.9, -14], [22.9, -8.6], [22.9, -2.4], [22.9, 2.4], [22.9, 9.4], [22.9, 20]]), raidWalk(r, 23, 9.9, 24.95, 11.92, G, [[24.8, 10.1]]);
    bigStair(r, 23.2, 24.8, 18.01, -1, G), raidRail(r, 22.95, -21.3, 22.95, -1.0, G), raidRail(r, 22.95, 1.0, 22.95, 9.9, G), raidRail(r, 22.95, 12, 22.95, 21.3, G), raidRail(r, 23, 9.95, 24.9, 9.95, G), raidRail(r, 24.9, 10, 24.9, 11.9, G);
    raidWalk(r, 23, -0.85, 34.2, 0.85, G, [[27.8, -0.75], [27.8, 0.75]]), raidRail(r, 23.1, -0.82, 34, -0.82, G), raidRail(r, 23.1, 0.82, 34, 0.82, G);
    const gate = new Mover("bridgegate", r, [24.2, G, -0.8]);
    for (const v of [0.12, 0.55, 1.0]) gate.box(-0.03, v, 0, 0.03, v + 0.06, 1.6, C.ochre, o); for (let i = 0; i < 9; i++) gate.box(-0.015, 0.12, i * 0.195, 0.015, 1.04, i * 0.195 + 0.03, 15, o); // prettier-ignore
    gate.mat = matMove(24.2, G, -0.8), movers.push(gate), (L.gate = gate);
    // her door: a frame let into her foot, two steps deep
    r.box(33.9, 4.5, -1.1, 35.5, G, 1.1, C.iron, o); for (const z of [-0.95, 0.62]) r.box(33.85, G, z, 35.45, 7.35, z + 0.33, C.white, o); r.box(33.85, 7.1, -0.95, 35.45, 7.45, 0.95, C.white, o); // prettier-ignore
    gatherTag(wallFace(r, "E", 33.85), 0.78, 6.7, 0.01, 1, { size: 1.4 });
    yield;
    // a place to look from, a bench, a rail Lisk leans on; Oru's crate by the west wall with the strokes over it
    r.box(21.3, 0, -9.2, 22.5, 0.45, -8, C.old, o), r.box(21.35, 0.45, -9.15, 22.45, 0.5, -8.05, CLOTHS.rust, GATL);
    for (let i = 0; i < 160; i++) { const c = Math.floor(i / 5), k = i % 5; w(-10.8 + (c % 16) * 0.24 + k * 0.034, 1.25 + (c >> 4) * 0.3, 0.05, -10.79 + (c % 16) * 0.24 + k * 0.034, 1.44 + (c >> 4) * 0.3, 0.054, [0.72, 0.68, 0.6], SOFT); } // prettier-ignore
    raidRail(r, 26, 19, 32, 19, 0);
    // the welder's stage on her side, high up; ladders; hoses down to the floor
    for (const [a, y] of [[2.85, 13.2], [5.1, 18.4], [0.4, 9.4]]) { const R = gatherWide(y) + 0.9, x = GAT_X + Math.cos(a) * R, z = Math.sin(a) * R; r.box(x - 0.6, y, z - 1.3, x + 0.6, y + 0.07, z + 1.3, C.ochre, { ...soft, turn: [0, -a, 0] }); for (const u of [-1.2, 1.2]) { const X = x - Math.sin(a) * u, Z = z + Math.cos(a) * u; r.box(X - 0.012, y, Z - 0.012, X + 0.012, H, Z + 0.012, BLACK, soft); } for (const v of [0.5, 1]) r.box(x + Math.cos(a) * 0.55 - 0.02, y + v, z + Math.sin(a) * 0.55 - 1.3, x + Math.cos(a) * 0.55 + 0.02, y + v + 0.05, z + Math.sin(a) * 0.55 + 1.3, C.ochre, { ...soft, turn: [0, -a, 0] }); } // prettier-ignore
    yield;
    // light: low amber work lamps on posts all round, floods that look up at her, a cold shaft down one side, lamps high on the walls
    const post = (x, z, p, sh) => { r.box(x - 0.3, 0, z - 0.3, x + 0.3, 0.1, z + 0.3, 15, o), r.box(x - 0.045, 0.1, z - 0.045, x + 0.045, 3.3, z + 0.045, C.iron, o), r.box(x - 0.34, 3.3, z - 0.34, x + 0.34, 3.42, z + 0.34, C.rust, soft); const f = r.box(x - 0.24, 3.27, z - 0.24, x + 0.24, 3.3, z + 0.24, [1, 0.84, 0.6], { glow: 0.4, solid: false }); const l = r.lamp(x, 3.2, z, { power: p, reach: 11, cone: 158, fill: 0.4, face: f, c: [1, 0.6, 0.28], shadow: !!sh }); L.hung.push(l); return l; }; // prettier-ignore
    for (const [x, z, p, sh] of [[25, -13, 34, 0], [53.6, -9.2, 34, 0], [28, 10.4, 36, 1], [52.8, 8, 36, 0], [35.2, 16.2, 34, 1], [40, -16.6, 34, 0], [25.6, -4.8, 26, 0], [53, -3.4, 26, 0]]) post(x, z, p, sh);
    L.floods = [[29.4, -6.6, 1], [48.6, -6.6, 0], [29.8, 7.2, 1], [48.2, 7.2, 0]].map(([x, z, sh]) => { const dx = GAT_X - x, dz = -z, l = Math.hypot(dx, 13, dz); r.box(x - 0.4, 0, z - 0.4, x + 0.4, 0.34, z + 0.4, C.iron, o); const f = r.box(x - 0.26, 0.34, z - 0.26, x + 0.26, 0.38, z + 0.26, [1, 0.8, 0.52], { glow: 0.5, solid: false }); return r.lamp(x, 0.6, z, { power: 300, reach: 36, cone: 104, fill: 0.1, dir: [dx / l, 13 / l, dz / l], c: [1, 0.72, 0.46], face: f, shadow: !!sh, bare: true }); }); // prettier-ignore
    L.shaft = r.lamp(GAT_X + 9, H - 1, 12, { power: 900, reach: 46, cone: 46, fill: 0.12, dir: [-0.2, -0.95, -0.24], c: [0.55, 0.74, 1] });
    L.star = r.lamp(GAT_X, 20, 21, { power: 240, reach: 30, cone: 120, fill: 0.1, dir: [0, -0.35, -0.94], c: [0.5, 0.66, 1], shadow: false, bare: true });
    L.core = [[10, 0.7], [16.6, 2.6], [22.6, 4.4]].map(([y, a]) => r.lamp(GAT_X + Math.cos(a) * 0.8, y, Math.sin(a) * 0.8, { power: 120, reach: 17, cone: 179, fill: 0.5, dir: [Math.cos(a), 0.05, Math.sin(a)], c: [1, 0.56, 0.22], shadow: false, bare: true }));
    L.bellow = r.lamp(GAT_X, 0.4, 0, { power: 26, reach: 8, cone: 170, fill: 0.5, dir: [0, 1, 0], c: [1, 0.46, 0.17], shadow: false, bare: true }); // (warm on the mouths of her bells)
    L.high = [[21.6, 13, -14], [55.4, 15, 12], [55.4, 11, -15], [21.6, 17, 14], [46, 13, -21]].map(([x, y, z]) => { const put = wallFace(r, z === -21 ? "N" : x < 30 ? "W" : "E", z === -21 ? -21.3 : x < 30 ? 21.2 : 55.8); return wallLamp(put, z === -21 ? x : z, y, { size: 3.4, power: 60, reach: 13, c: [1, 0.44, 0.15], shadow: false }); }); // prettier-ignore
    wallLamp(w, 5, 2.3, { size: 1.5, power: 8, reach: 7, c: [1, 0.5, 0.2], shadow: false }), wallLamp(n, 29, 2.55, { size: 1.6, power: 9, reach: 6, c: [1, 0.64, 0.32], shadow: false }), wallLamp(n, 47, 2.55, { size: 1.6, power: 9, reach: 6, c: [1, 0.5, 0.2], shadow: false }), wallLamp(s, 41, 2.55, { size: 1.6, power: 9, reach: 6, c: [0.7, 0.86, 1], shadow: false }), wallLamp(e, 0, 2.55, { size: 1.6, power: 9, reach: 6, c: [1, 0.24, 0.1], shadow: false }), wallLamp(e, 14, 2.55, { size: 1.6, power: 9, reach: 6, c: [1, 0.55, 0.24], shadow: false }), wallLamp(e, -14, 2.55, { size: 1.6, power: 9, reach: 6, c: [1, 0.6, 0.28], shadow: false });
    [[n, 29, 2], [n, 47, 3], [s, 41, 1], [e, -14, 4], [e, 0, 5], [e, 14, 6]].forEach(([p, u, k]) => numberPlate(p, u + 1.0, 1.75, k, { d: 0.06 }));
    footDirt(r, 41, 21, 39, 9, 0, 10), footDirt(r, 29, -21, 36, -8, 0, 10), footDirt(r, 21, 0, 30, 0, 0, 8), puddle(r, 52, 6.4, 2, 1.4), puddle(r, 25.4, -16, 1.6, 1.2), tapedCable(r, 25, -12.6, 25, -5.2);
    doors.mess = slideDoor([mess, r], movers, 29, -22.25, { name: "mess", c: [0.62, 0.42, 0.18], bare: 14 });
    doors.rack = slideDoor([rack, r], movers, 47, -22.25, { name: "rack", c: [0.3, 0.34, 0.36], bare: 18 });
    doors.toll = slideDoor([r, gallery], movers, 41, 22.25, { name: "toll", c: [0.6, 0.58, 0.52], bare: 5 });
    doors.ammet = slideDoorZ([r, ammet], movers, 56.75, -14, { name: "ammet", c: [0.46, 0.26, 0.16], bare: 14 });
    doors.mast = slideDoorZ([r, mast], movers, 56.75, 0, { name: "mast", c: [0.42, 0.14, 0.1], bare: 6 });
    doors.lines = slideDoorZ([r, lines], movers, 56.75, 14, { name: "lines", c: [0.24, 0.34, 0.35], bare: 14 });
    doors.mast.locked = true;
  }
  yield;
  const pieces = yield* gatherPieces(hall, movers);
  L.crane = gatherCrane(hall, movers);
  yield;
  // the great parts, as they will sit in her: the valve in her south side, the lens in her head
  L.valve = gatherValve("valve", hall, [GAT_X, 12.4, 0]), (L.lens = gatherLens("lens", hall, [GAT_X, 30.9, 0]));
  L.valve.mat = new Float32Array(16), (L.lens.mat = new Float32Array(16)), movers.push(L.valve, L.lens);
  yield;
  // her windows, when somebody lights them; and a sheet of her skin for the crane to bring
  const lit = new Mover("wholelit", hall, [GAT_X, 0, 0]);
  for (const p of pieces) for (const [a, y, w, h, d] of p.glass || []) gatherOn(lit, a, y, w, h, 0.012, d, [1, 0.68, 0.32], { glow: 0.42, solid: false, lampless: true });
  for (const p of pieces) for (const [a, y, R, u, v, d, w, h] of p.lit2 || []) { const D = R + d, x = Math.cos(a) * D - Math.sin(a) * u, z = Math.sin(a) * D + Math.cos(a) * u; lit.box(x - w / 2, y + v, z - 0.004, x + w / 2, y + v + h, z + 0.004, [1, 0.7, 0.36], { glow: 0.42, solid: false, lampless: true, turn: [0, Math.PI / 2 - a, 0] }); } // prettier-ignore
  lit.hidden = true;
  const skin = (name, c) => {
  const sheet = new Mover(name, hall, [GAT_X, 10, 0]);
  { sheet.box(-1.7, -2.3, -0.1, 1.7, 0, 0.1, c, soft); for (const u of [-1.1, 0, 1.1]) (sheet.box(u - 0.42, -1.75, 0.1, u + 0.42, -0.5, 0.15, gatDim(c, 1.25), soft), sheet.box(u - 0.33, -1.66, 0.15, u + 0.33, -0.59, 0.156, [0.05, 0.06, 0.08], soft)); for (const u of [-1.5, 1.5]) sheet.box(u - 0.02, 0, -0.02, u + 0.02, 1.1, 0.02, BLACK, { ...soft, turn: [0, 0, u * 0.62], pivot: [u, 0, 0] }); } // prettier-ignore
  sheet.mat = new Float32Array(16);
  return sheet;
  }, sheet = skin("sheet", C.cream), half = (L.half = skin("half", C.teal));
  half.hidden = true;
  for (const m of pieces) ((m.mat = matMove(GAT_X, 0, 0)), movers.push(m));
  // the part that moves, as you set it down on the first stand
  { const p = (L.part = new Mover("part", hall, [35.6, 0.59, 11.8])); p.box(-0.04, 0, -0.04, 0.04, 0.42, 0.04, WORN, soft); for (const q of [-1, 1]) for (let i = 0; i < 5; i++) p.box(q * 0.05, 0.05 + i * 0.07, -0.012, q * (0.2 + 0.05 * Math.sin((i + 0.5) * 0.63)), 0.115 + i * 0.07, 0.012, [0.17, 0.16, 0.18], soft); p.hidden = true; movers.push(p); }
  (lit.mat = matMove(GAT_X, 0, 0)), movers.push(lit, sheet, half), Object.assign(L, { pieces, lit, sheet });
  yield;
  gatherRig(hall, movers, L, pieces, skin);
  yield;
  if (typeof sparks === "function") { L.weld = hall.lamp(GAT_X + Math.cos(2.85) * 7.2, 14.6, Math.sin(2.85) * 7.2, { power: 90, reach: 14, cone: 179, fill: 0.4, dir: [Math.cos(2.85), 0, Math.sin(2.85)], c: [0.75, 0.88, 1], shadow: false, bare: true, on: 0 }); L.sparks = sparks([GAT_X + Math.cos(2.85) * 6.4, 14.4, Math.sin(2.85) * 6.4], hall, L.weld, 4.5, 1); ticks.push(L.sparks); } // prettier-ignore
  yield;

  // ---- in her: forty bunks, no two alike ----
  {
    const r = inside, y = G, box = (a, b, c, d, e, f, col, q) => r.box(a, b + y, c, d, e + y, f, col, q); // prettier-ignore
    r.box(35.2, y - 0.2, -3.6, 42.8, y, 3.6, [0.3, 0.27, 0.25], { kind: "deck", wear: 1 }), box(35.2, 2.7, -3.6, 42.8, 2.9, 3.6, [0.14, 0.13, 0.15], o);
    for (const [a, b, c, d] of [[35.2, 3.4, 42.8, 3.6], [35.2, -3.6, 42.8, -3.4], [42.6, -3.4, 42.8, 3.4], [35.2, 0.62, 35.42, 3.4], [35.2, -3.4, 35.42, -0.62]]) box(a, 0, b, c, 2.7, d, [0.27, 0.25, 0.26], o); // prettier-ignore
    box(35.2, 2.1, -0.62, 35.42, 2.7, 0.62, [0.27, 0.25, 0.26], o);
    const P = [C.bone, C.rust, C.teal, C.ochre, C.slate, C.white, C.wine, C.moss], K = Object.values(CLOTHS); let n = 0; // prettier-ignore
    const bunk = (x, z, v, along, face) => { const i = n++, l = 1.95, d = 0.76, c = gatDim(P[(i * 5) % 8], 0.75 + 0.4 * hash(i * 3)), q = K[(i * 3) % K.length], X = along ? l : d, Z = along ? d : l; box(x, v, z, x + X, v + 0.05, z + Z, c, o), box(x + 0.03, v + 0.05, z + 0.03, x + X - 0.03, v + 0.13, z + Z - 0.03, gatDim(q, 0.8 + 0.4 * hash(i)), GATL); along ? box(x + 0.08, v + 0.13, z + 0.1, x + 0.4, v + 0.2, z + Z - 0.1, C.bone, GATL) : box(x + 0.1, v + 0.13, z + 0.08, x + X - 0.1, v + 0.2, z + 0.4, C.bone, GATL); const f = wallFace(r, face, along ? z + (face === "N" ? Z : 0) : x + (face === "W" ? X : 0)), u = along ? x + l / 2 : z + l / 2; f(u - 0.09, y + v - 0.06, 0, u + 0.09, y + v + 0.05, 0.012, C.white, soft), digits(f, i + 1, u, y + v - 0.04, 0.012, 0.075, [0.14, 0.1, 0.1], f.dir); }; // prettier-ignore
    for (const v of [0.25, 1.05, 1.85]) { for (let i = 0; i < 3; i++) (bunk(35.9 + i * 2.05, -3.4, v, true, "N"), bunk(35.9 + i * 2.05, 2.64, v, true, "S")); for (let i = 0; i < 2; i++) (bunk(37.2 + i * 1.98, -0.78, v, true, "S"), bunk(37.2 + i * 1.98, 0.02, v, true, "N")); } // prettier-ignore
    for (const v of [0.25, 1.05, 1.85]) for (let i = 0; i < 3; i++) bunk(41.84, -2.5 + i * 1.7 - (i === 2 ? 0.1 : 0) - 0.08, v, false, "E");
    bunk(35.5, 1.1, 0.25, false, "W");
    const l1 = ceilingLamp({ box, lamp: (a, b, c, q) => r.lamp(a, b + y, c, q) }, 36.4, 0, 2.7, { w: 0.5, d: 0.5, power: 7, reach: 7, c: [1, 0.72, 0.42] }), l2 = ceilingLamp({ box, lamp: (a, b, c, q) => r.lamp(a, b + y, c, q) }, 39.4, 1.7, 2.7, { w: 0.9, d: 0.26, power: 6, reach: 6, c: [1, 0.66, 0.34], shadow: false }), l3 = ceilingLamp({ box, lamp: (a, b, c, q) => r.lamp(a, b + y, c, q) }, 39.4, -1.7, 2.7, { w: 0.9, d: 0.26, power: 6, reach: 6, c: [1, 0.66, 0.34], shadow: false }); // prettier-ignore
    L.inside = [l1, l2, l3];
  }
  yield;

  // ---- the mess ----
  {
    const r = mess, h = 3.3, W = { c: [0.44, 0.37, 0.27], worn: 0.12, mix: 0.18, plate: 1.4 }; // prettier-ignore
    deckAndRoof(r, 20.5, -35, 37.5, -22.5, h, { plate: 1.4, worn: 0.8, c: [0.34, 0.29, 0.25], roof: [0.21, 0.18, 0.16] });
    yield;
    const n = hullWall(r, "N", -35, 20.5, 37.5, h, [[24.6, 33.4, 2.6, 1.1]], { ...W, top: 2.75 }), s = hullWall(r, "S", -22.5, 20.5, 37.5, h, [[28.36, 29.64, 2.17]], { ...W, top: 2.21 }), w = hullWall(r, "W", 20.5, -35, -22.5, h, [], { ...W, plain: [[-35, -28]] }), e = hullWall(r, "E", 37.5, -35, -22.5, h, [[-29, -27, 2.6]], W); // prettier-ignore
    yield;
    raidArch(r, 2, 37.75, -29, -27, 2.62);
    // the long window: five panes from five ships let into one frame
    n(24.5, 1.0, -0.3, 33.5, 1.12, 0.22, C.rust, o), n(24.5, 2.58, -0.3, 33.5, 2.72, 0.1, C.rust, soft); [24.6, 26.6, 28.2, 30.4, 31.7, 33.4].forEach((u, i) => n(u - 0.07, 1.1, -0.28, u + 0.07, 2.6, 0.08, [C.bone, C.teal, C.white, C.ochre, C.wine, C.bone][i], soft)); // prettier-ignore
    // the table: one long leaf that was a ship's ramp; benches; ten bowls, each with its number
    r.box(23.9, 0.7, -29.55, 34.1, 0.78, -28.45, [0.4, 0.28, 0.18], o), r.box(23.86, 0.66, -29.59, 34.14, 0.7, -28.41, C.iron, soft);
    for (const x of [24.4, 27.6, 30.6, 33.6]) (r.box(x - 0.06, 0, -29.3, x + 0.06, 0.7, -28.7, C.rust, o), r.box(x - 0.1, 0, -29.42, x + 0.1, 0.06, -28.58, 15, o));
// (a seat for each, from ten ships: nobody has to climb over anybody)
    for (let i = 0; i < 10; i++) { const x = 25 + (i % 5) * 2, z = i < 5 ? -30.18 : -27.82, c = [[0.38, 0.27, 0.18], C.wine, C.teal, C.ochre, C.ash, C.rust, C.bone][(i * 3) % 7], w = 0.2 + 0.05 * hash(i * 2.3), q = z < -29 ? -1 : 1; r.box(x - w, 0.4, z - 0.17, x + w, 0.46, z + 0.17, c, o); if (i % 3 === 1) (r.box(x - 0.05, 0.04, z - 0.05, x + 0.05, 0.4, z + 0.05, C.iron, o), r.box(x - 0.17, 0, z - 0.15, x + 0.17, 0.04, z + 0.15, C.iron, o)); else for (const a of [-1, 1]) (r.box(x + a * (w - 0.05) - 0.025, 0, z - 0.14, x + a * (w - 0.05) + 0.025, 0.4, z + 0.14, C.iron, o)); if (i % 4 === 2) (r.box(x - w, 0.46, z + q * 0.17 - 0.02, x + w, 0.8, z + q * 0.17 + 0.02, c, soft)); } // prettier-ignore
    for (let i = 0; i < 10; i++) { const m = new Mover("bowl" + i, r, [25 + (i % 5) * 2, 0.78, i < 5 ? -29.32 : -28.68]); gatherBowl(m, 0, 0, 0, true, [C.white, C.bone, C.ash, C.cream][i % 4]), m.box(0.1, 0, -0.1, 0.115, 0.012, 0.09, WORN, soft), movers.push(m), L.bowls.push(m); } // prettier-ignore
    for (const x of [26, 29, 32]) modelAt(r, "mug", x, 0.78, -29, "N", { fixed: true, solid: false });
    r.box(28.3, 0.78, -29.12, 28.7, 0.84, -28.9, C.old, soft), r.box(28.35, 0.84, -29.1, 28.6, 0.92, -28.93, [0.5, 0.36, 0.2], GATL);
    yield;
    // the stove: a pressure door laid on two drums, a fire under it, its wheel still on; pots; a hood to the roof
    r.box(20.9, 0, -32.4, 22.7, 0.74, -30.6, [0.2, 0.17, 0.17], o), r.box(22.7, 0.24, -31.9, 22.72, 0.6, -31.1, [1, 0.42, 0.12], { glow: 0.4, solid: false }), r.box(22.72, 0.2, -31.5, 22.76, 0.64, -31.46, 15, soft), r.box(22.72, 0.2, -31.74, 22.76, 0.64, -31.7, 15, soft), r.box(22.72, 0.2, -31.26, 22.76, 0.64, -31.22, 15, soft);
    for (const [k, l] of [[1, 0.5], [0.8, 0.8], [0.5, 1]]) r.box(21.8 - 1.15 * k, 0.74, -31.5 - 1.15 * l, 21.8 + 1.15 * k, 0.83 + k * 0.004, -31.5 + 1.15 * l, C.iron, { wear: 1, solid: k > 0.9 }); // prettier-ignore
    for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28319, x = 21.8 + Math.cos(a) * 0.98, z = -31.5 + Math.sin(a) * 0.98; r.box(x - 0.05, 0.83, z - 0.05, x + 0.05, 0.86, z + 0.05, RIM, soft); } // prettier-ignore
    for (const [x, z, R, hh, c, soup] of [[21.4, -31.9, 0.36, 0.5, C.ash, 1], [22.15, -31.05, 0.24, 0.3, C.rust, 1]]) (disc((...q) => r.box(q[0] + x, q[1], q[2] + z, q[3] + x, q[4], q[5] + z, q[6], q[7]), 0, 0, R, 0.84, 0.84 + hh, c, { solid: false }), disc((...q) => r.box(q[0] + x, q[1], q[2] + z, q[3] + x, q[4], q[5] + z, q[6], q[7]), 0, 0, R * 0.9, 0.84 + hh, 0.845 + hh, [0.5, 0.27, 0.1], { solid: false, wet: 0.8 }), r.box(x - R - 0.09, 0.8 + hh * 0.8, z - 0.05, x + R + 0.09, 0.83 + hh * 0.8, z + 0.05, 15, soft));
    r.box(21.75, 1.0, -31.95, 21.78, 1.75, -31.92, [0.4, 0.28, 0.18], { ...soft, turn: [0, 0, 0.35] }), r.box(20.6, 2.3, -32.5, 22.9, 2.5, -30.5, [0.25, 0.2, 0.18], soft), r.box(21, 2.5, -32.1, 22.4, h, -30.9, [0.22, 0.18, 0.17], soft);
    L.fire = r.lamp(22.95, 0.5, -31.5, { dir: [0.95, 0.05, 0.3], power: 8, reach: 6.5, cone: 175, fill: 0.6, c: [1, 0.42, 0.13], shadow: false, bare: true });
    // the counter where it is given out, the shelf with ten places, the board with ten hooks: who is out today
    r.box(20.9, 0, -29.6, 21.6, 0.92, -26.2, [0.36, 0.3, 0.24], o), r.box(20.85, 0.92, -29.7, 21.7, 0.98, -26.1, [0.44, 0.42, 0.42], o);
    for (let i = 0; i < 4; i++) gatherBowl(r, 21.25, 0.98 + i * 0.05, -26.6, false, C.white); modelAt(r, "bottle", 21.2, 0.98, -29.2, "N", { fixed: true, solid: false }), modelAt(r, "tray", 21.25, 0.98, -28, "N", { fixed: true, solid: false }); // prettier-ignore
    for (const v of [1.4, 1.9]) { w(-30.2, v - 0.04, 0.05, -25.6, v, 0.36, C.old, soft); for (let i = 0; i < 11; i++) if (hash(i * 3.3 + v) > 0.25) w(-30.05 + i * 0.4, v, 0.08, -29.8 + i * 0.4, v + 0.12 + 0.18 * hash(i + v * 7), 0.3, [C.rust, C.white, C.teal, TINNY, C.ochre][i % 5], soft); } // prettier-ignore
    s(31, 1.05, 0.045, 34.4, 2.0, 0.09, [0.26, 0.2, 0.16], soft); for (let i = 0; i < 10; i++) { const u = 34.1 - i * 0.31; s(u - 0.1, 1.62, 0.09, u + 0.1, 1.86, 0.1, C.white, soft), digits(s, i + 1, u, 1.66, 0.1, 0.14, [0.14, 0.1, 0.1], s.dir), s(u - 0.012, 1.42, 0.09, u + 0.012, 1.45, 0.15, RIM, SOFT); if (hash(i * 5.1) > 0.4 && i !== 8) s(u - 0.05, 1.2, 0.09, u + 0.05, 1.43, 0.11, C.ochre, soft); } // prettier-ignore
    L.m = [26.2, 29.6, 32.6].map((x, i) => shopLamp(r, x, -29, 1.98, h, { c: [1, 0.68, 0.36], power: i === 1 ? 15 : 12, reach: 7.5, shadow: i === 1 }));
    L.m2 = wallLamp(w, -24, 2, { size: 1.5, power: 8, reach: 6.5, c: [1, 0.5, 0.2], shadow: false }), wallLamp(e, -25.2, 2, { size: 1.5, power: 9, reach: 7, c: [1, 0.55, 0.24], shadow: false });
    // clean floor: a broom, a bucket, a rule of water marks; a plant that isn't dead
    modelAt(r, "bucket", 36.9, 0, -23, "S", { fixed: true }), r.box(36.4, 0.02, -22.62, 36.44, 1.6, -22.58, [0.46, 0.34, 0.2], { ...soft, turn: [0, 0, 0.08] }), r.box(36.2, 0, -22.75, 36.66, 0.09, -22.58, [0.5, 0.42, 0.24], GATL);
    raidCrate(r, 35.8, -34.8, 1.4, 1.1, 1, C.old), washLine(r, 34.4, -34.4, 37.2, -30.4, 2.6, 6, 9, 0.06), pipe(r, [20.5, 3.0, -34.6], [37.5, 3.0, -34.6], 0.08, C.teal, { joints: 2.6 }), footDirt(r, 29, -23, 27, -27, 0, 5);
  }
  yield;

  // ---- the rack: ten bunks behind mesh, each with one thing of its own ----
  {
    const r = rack, h = 4.6, W = { c: [0.3, 0.31, 0.35], worn: 0.3, mix: 0.25, plate: 1.5 }; // prettier-ignore
    deckAndRoof(r, 38, -35, 56.4, -22.5, h, { plate: 1.5, worn: 0.8, c: [0.28, 0.27, 0.29], roof: [0.14, 0.14, 0.17] });
    yield;
    const n = bigWall(r, "N", -35, 38, 56.4, h, [], [], W, 5), s = bigWall(r, "S", -22.5, 38, 56.4, h, [[46.36, 47.64, 2.17]], [], { ...W, top: 2.21 }, 9), w = bigWall(r, "W", 38, -35, -22.5, h, [[-29, -27, 2.6]], [], W, 15), e = bigWall(r, "E", 56.4, -35, -22.5, h, [[-31.6, -30.4, 1.22]], [], { ...W, plain: [[-35, -28]] }, 25); // prettier-ignore
    yield;
    L.own = [];
    for (let i = 0; i < 5; i++) {
      const x = 38.5 + i * 3.45, z0 = -35, z1 = -32.4, X = x + 2.9; // prettier-ignore
      for (const y of [0, 2.15]) {
        const no = i + 1 + (y ? 5 : 0), c = [CLOTHS.rust, CLOTHS.moss, CLOTHS.sand, CLOTHS.grey, CLOTHS.night, CLOTHS.teal, CLOTHS.wine, CLOTHS.sand, CLOTHS.grey, CLOTHS.rust][no - 1]; // prettier-ignore
        r.box(x, y + (y ? 0 : 0.42), -34.94, x + 2.1, y + (y ? 0 : 0.42) + 0.06, -34.0, C.old, o), r.box(x + 0.04, y + (y ? 0.06 : 0.48), -34.9, x + 2.06, y + (y ? 0.16 : 0.58), -34.05, c, GATL), r.box(x + 0.08, y + (y ? 0.16 : 0.58), -34.8, x + 0.45, y + (y ? 0.25 : 0.67), -34.15, C.bone, GATL), r.box(x + 0.9, y + (y ? 0.16 : 0.58), -34.86, x + 2.0, y + (y ? 0.24 : 0.66), -34.1, gatDim(c, 0.72), { ...GATL, turn: [0, 0.04, 0] });
        if (y) r.box(x - 0.1, 2.05, -35, X + 0.05, 2.15, z1, [0.25, 0.23, 0.24], { kind: "deck", wear: 1 });
        // front of mesh with a way in, left open: nobody is locked in here, that is what the ring is for
        gatherMesh(r, x - 0.1, y + (y ? 0.02 : 0.02), z1, X - 0.95, y + 2.0, z1, C.rust), gatherMesh(r, X - 0.05, y + 0.02, -35, X - 0.05, y + 2.0, z1, C.rust);
        const p = wallFace(r, "N", z1 + 0.03); p(x + 0.05, y + 1.55, 0, x + 0.45, y + 1.86, 0.02, C.white, soft), digits(p, no, x + 0.25, y + 1.6, 0.02, 0.2, [0.14, 0.1, 0.1], 1); // prettier-ignore
        L.own.push([x + 1.1, y + (y ? 0.95 : 1.35), -34.9, no]);
      }
      // a ladder to the upper one
      for (const u of [X - 0.86, X - 0.42]) r.box(u, 0, z1 + 0.06, u + 0.04, 3.0, z1 + 0.1, C.ochre, soft); for (let v = 0.3; v < 3; v += 0.3) r.box(X - 0.84, v, z1 + 0.065, X - 0.42, v + 0.03, z1 + 0.095, WORN, soft); // prettier-ignore
      yield;
    }
    // each one's own thing: strokes (Oru's), a glass with a light in it, a row of little wrenches, a folded coat, a picture of nothing, spoons, a string of nuts, a cup with no handle, yours: empty but for a hook, a plate with a map scratched in
    const own = (i, f) => { const [x, y, z] = L.own[i]; f((a, b, c, d, e2, f2, col, q) => r.box(x + a, y + b, z + c, x + d, y + e2, z + f2, col, { ...soft, ...q })); }; // prettier-ignore
    own(0, b => { for (let i = 0; i < 40; i++) b(-0.9 + (i % 20) * 0.07 + (i % 5) * 0.004, i < 20 ? 0 : -0.24, 0, -0.89 + (i % 20) * 0.07 + (i % 5) * 0.004, i < 20 ? 0.18 : -0.06, 0.006, [0.72, 0.68, 0.6]); }); // prettier-ignore
    own(1, b => (b(-0.2, 0, 0, 0.2, 0.03, 0.2, C.old), b(-0.05, 0.03, 0.06, 0.05, 0.16, 0.14, [1, 0.6, 0.25], { glow: 0.12, lampless: true })));
    own(2, b => (b(-0.3, 0.06, 0, -0.27, 0.12, 0.2, C.old), b(0.27, 0.06, 0, 0.3, 0.12, 0.2, C.old), b(-0.3, 0.04, 0, 0.3, 0.06, 0.2, C.old), [0, 1, 2, 3].forEach(i => b(-0.22 + i * 0.13, 0.06, 0.05, -0.18 + i * 0.13, 0.2 + i * 0.03, 0.09, WORN)))); // prettier-ignore
    own(3, b => (b(-0.7, 0.1, 0, -0.4, 0.13, 0.06, RIM), b(-0.72, -0.5, 0.02, -0.38, 0.1, 0.1, CLOTHS.wine, GATL)));
    own(4, b => (b(-0.25, -0.12, 0, 0.25, 0.26, 0.02, C.ochre), b(-0.21, -0.08, 0.02, 0.21, 0.22, 0.025, [0.05, 0.06, 0.09])));
    own(5, b => [0, 1, 2, 3, 4, 5, 6].forEach(i => (b(-0.3 + i * 0.09, 0, 0, -0.285 + i * 0.09, 0.16, 0.012, WORN), b(-0.312 + i * 0.09, 0.15, 0, -0.272 + i * 0.09, 0.21, 0.016, WORN))));
    own(6, b => [...Array(12).keys()].forEach(i => b(-0.5 + i * 0.09, 0.1 - Math.sin((i / 11) * 3.14) * 0.16, 0, -0.45 + i * 0.09, 0.15 - Math.sin((i / 11) * 3.14) * 0.16, 0.04, i % 3 ? RIM : WORN)));
    own(7, b => (b(-0.2, 0, 0, 0.2, 0.03, 0.18, C.old), b(-0.05, 0.03, 0.05, 0.05, 0.13, 0.15, [0.62, 0.6, 0.52])));
    own(8, b => b(-0.02, 0.1, 0, 0.02, 0.14, 0.08, RIM));
    own(9, b => (b(-0.26, -0.1, 0, 0.26, 0.24, 0.014, WORN), [0, 1, 2, 3, 4].forEach(i => b(-0.2 + i * 0.08, -0.04 + 0.05 * (i % 3), 0.014, -0.14 + i * 0.09, -0.03 + 0.05 * (i % 3), 0.017, BLACK))));
    // the strip somebody cut into your bunk's frame: nine strokes and a ring crossed out (what the last one learned: steel all round)
    { const x = 38.5 + 3 * 3.45, f = wallFace(r, "N", -34.0); for (let i = 0; i < 9; i++) f(x + 0.5 + i * 0.05, 2.17, 0, x + 0.508 + i * 0.05, 2.2, 0.004, [0.75, 0.7, 0.62], SOFT); } // prettier-ignore
    // who sleeps: a shape under the blanket, at night only
    L.sleep = []; for (let i = 0; i < 10; i++) { const x = 38.5 + (i % 5) * 3.45, y = i < 5 ? 0.58 : 2.31, m = new Mover("sleeper" + i, r, [x, y, -34.5]), c = gatDim([CLOTHS.rust, CLOTHS.moss, CLOTHS.sand, CLOTHS.grey, CLOTHS.night, CLOTHS.teal, CLOTHS.wine, CLOTHS.sand, CLOTHS.grey, CLOTHS.rust][i], 0.85); m.box(0.5, 0, -0.3, 1.15, 0.29, 0.3, c, GATL), m.box(1.1, 0, -0.24, 1.6, 0.24, 0.24, gatDim(c, 0.92), GATL), m.box(1.55, 0, -0.2, 1.98, 0.17, 0.2, gatDim(c, 0.86), GATL), m.box(0.44, 0.02, -0.33, 0.74, 0.25, 0.33, gatDim(c, 1.1), { ...GATL, turn: [0, 0, 0.12] }), m.box(0.15, 0.09, -0.12, 0.38, 0.28, 0.12, [0.16, 0.12, 0.1], GATL), (m.hidden = true), movers.push(m), L.sleep.push(m); } // prettier-ignore
    // in the middle: a bench of plate, a trough with a tap, towels with numbers, their boots in a row
    r.box(43, 0.42, -28.3, 49.6, 0.48, -27.8, [0.36, 0.26, 0.18], o); for (const x of [43.4, 46.2, 49.1]) r.box(x - 0.05, 0, -28.26, x + 0.05, 0.42, -27.84, C.iron, o); // prettier-ignore
    s(49.4, 0.62, 0.05, 53.4, 0.68, 0.5, WORN, o), s(49.4, 0.68, 0.44, 53.4, 0.86, 0.5, WORN, o), s(49.4, 0.68, 0.05, 49.46, 0.86, 0.5, WORN, o), s(53.34, 0.68, 0.05, 53.4, 0.86, 0.5, WORN, o), s(49.46, 0.68, 0.06, 53.34, 0.74, 0.44, [0.09, 0.14, 0.18], { solid: false, wet: 1 }); for (const u of [49.7, 53]) s(u, 0, 0.1, u + 0.1, 0.62, 0.4, 15, o); pipeRun(r, [[51.4, 0.95, -22.7], [51.4, 2.2, -22.7]], 0.035, C.teal); // prettier-ignore
    for (let i = 0; i < 10; i++) (s(39 + i * 0.6, 1.62, 0.045, 39.05 + i * 0.6, 1.66, 0.12, RIM, SOFT), s(38.88 + i * 0.6, 1.05, 0.06, 39.16 + i * 0.6, 1.6, 0.09, [C.bone, CLOTHS.sand, C.ash][i % 3], GATL), digits(s, 10 - i, 39.02 + i * 0.6, 1.72, 0.05, 0.09, [0.85, 0.65, 0.35], s.dir));
    for (let i = 0; i < 6; i++) modelAt(r, "boots", 39 + i * 0.62, 0, -22.75, "S", { fixed: true, solid: false });
    // the blanket over the way out behind bunk 10, and the grate under it
    L.grate = bigGrate("grate", r, movers, 56.38, -31, 1);
    const rug = new Mover("blanket", r, [56.3, 1.62, -31]);
    for (let i = 0; i < 6; i++) rug.box(-0.03 - 0.008 * (i % 2), -1.58 + 0.06 * hash(i), -0.84 + i * 0.28, 0.0, 0, -0.56 + i * 0.28, gatDim(CLOTHS.night, 0.8 + 0.4 * hash(i * 3)), GATL); // prettier-ignore
    rug.box(-0.04, -0.03, -0.9, 0.03, 0.02, 0.9, 15, soft), (rug.mat = matMove(56.3, 1.62, -31)), movers.push(rug), (L.rug = rug);
    { const m = (L.gift = new Mover("jorygift", r, [50.35, 2.47, -34.0])); m.box(-0.13, 0, -0.1, 0.13, 0.006, 0.1, [0.74, 0.69, 0.56], soft), m.box(-0.08, 0.006, -0.05, 0.07, 0.07, 0.045, [0.5, 0.33, 0.17], { solid: false, wear: 1 }), m.box(0.075, 0.006, -0.04, 0.12, 0.05, 0.03, [0.55, 0.38, 0.2], { solid: false, wear: 1 }); m.hidden = true; movers.push(m); } // (bread on a label, for whoever helped Jory)
    L.r = [[42.6, -29.4], [51, -29.4]].map(([x, z], i) => raidHang(r, x, z, 3.5, h, { power: 20, reach: 9.5, c: [1, 0.62, 0.32], shadow: true }));
    L.moon = [[44, -24.6], [52.4, -24.6]].map(([x, z]) => r.lamp(x, 4.5, z, { power: 34, reach: 14, cone: 130, fill: 0.35, dir: [0.05, -0.5, -0.86], c: [0.42, 0.58, 0.95], shadow: false, bare: true })); // (what comes in from the hall at night)
    L.rn = [wallLamp(w, -24.4, 2, { size: 1.4, power: 5, reach: 7, c: [1, 0.3, 0.12], shadow: false }), wallLamp(e, -25, 2, { size: 1.4, power: 6, reach: 7, c: [1, 0.34, 0.14], shadow: false }), wallLamp(n, 47.1, 1.95, { size: 0.9, power: 3, reach: 5, c: [1, 0.5, 0.2], shadow: false })];
    // the steam pipes to the still run along here; the cock (Folk)
    pipe(r, [38, 4.2, -23.1], [56.4, 4.2, -23.1], 0.13, C.rust, { joints: 2.4 }), valvePipe(e, -28.2, 2.4), footDirt(r, 47, -23, 47, -31, 0, 7), puddle(r, 51, -24.4, 1.2, 0.6);
    // (shorter than it is wide: so not bigCrawl, that would shut its two ends)
    { const c = [0.23, 0.2, 0.2], q = { wear: 1 }; duct.box(56.35, -0.3, -31.6, 57.02, 0, -30.4, c, { kind: "deck", wear: 1 }), duct.box(56.35, 1.224, -31.6, 57.02, 1.42, -30.4, c, q); for (const z of [-31.8, -30.4]) duct.box(56.35, -0.1, z, 57.02, 1.32, z + 0.2, c, q); }
  }
  yield;

  // ---- the still: boilers, steam, metal on every side. Nobody hears you here ----
  {
    const r = still, h = 5, W = { c: [0.4, 0.25, 0.18], worn: 0.5, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 57, -35, 67, -22.5, h, { plate: 1.4, worn: 1, c: [0.26, 0.21, 0.19], roof: [0.14, 0.1, 0.1], gone: [[62, -30]] });
    yield;
    const n = bigWall(r, "N", -35, 57, 67, h, [], [], W, 41), s = bigWall(r, "S", -22.5, 57, 67, h, [[64.4, 65.6, 1.22]], [], { ...W, plain: [[62, 67]] }, 43), w = bigWall(r, "W", 57, -35, -22.5, h, [[-31.6, -30.4, 1.22]], [], { ...W, plain: [[-33, -28]] }, 45), e = bigWall(r, "E", 67, -35, -22.5, h, [], [], W, 47); // prettier-ignore
    yield;
    bigPump(r, 60.2, -33.2, 4.8, 1.2, 4), bigPump(r, 61, -25.2, 3.4, 1.0, 8);
    for (const [x, z, c, R] of [[58, -34.3, C.rust, 0.18], [66.3, -29, C.teal, 0.2], [66.3, -28.2, C.rust, 0.14], [58, -24, C.teal, 0.16]]) pipe(r, [x, 0, z], [x, h, z], R, c, { joints: 1.7 }); // prettier-ignore
    for (const [z, y, R, c] of [[-31.8, 4.3, 0.2, C.rust], [-27.6, 4.4, 0.16, C.teal], [-28.4, 4.1, 0.1, STEEL]]) pipe(r, [57, y, z], [67, y, z], R, c, { joints: 2.2 }); // prettier-ignore
    // two seats and a tin: people come here to talk
    raidCrate(r, 60.4, -29.8, 0.9, 0.7, 0.46, C.old), raidCrate(r, 63, -29.4, 0.8, 0.8, 0.48, C.ash), r.box(61.7, 0, -29.7, 62.3, 0.3, -29.1, C.iron, o), modelAt(r, "mug", 61.9, 0.3, -29.4, "N", { fixed: true, solid: false }), modelAt(r, "bottle", 62.15, 0.3, -29.25, "N", { fixed: true, solid: false });
    // on the wall what they know: the yard from the side, scratched; the thin line on top of it struck through twice
    { const c = [0.78, 0.7, 0.58], q = (a, b, u, v) => e(a, b, 0.05, u, v, 0.055, c, SOFT); q(-31, 1.5, -28.2, 1.52), q(-30.6, 1.3, -30.58, 1.5), q(-28.8, 1.25, -28.78, 1.5), q(-30.2, 1.52, -29.4, 1.72), q(-29.62, 1.72, -29.6, 2.12), e(-29.8, 1.9, 0.05, -29.4, 1.915, 0.055, [0.8, 0.3, 0.14], { ...SOFT, turn: [0.5, 0, 0] }), e(-29.8, 1.98, 0.056, -29.4, 1.995, 0.06, [0.8, 0.3, 0.14], { ...SOFT, turn: [-0.5, 0, 0] }); for (let i = 0; i < 9; i++) q(-31 + i * 0.09, 1.02, -30.99 + i * 0.09, 1.14); } // prettier-ignore
    L.st = [r.lamp(63, 1.3, -31.4, { power: 14, reach: 8, cone: 178, fill: 0.6, dir: [0, 0.2, 1], c: [1, 0.36, 0.11], shadow: false, bare: true }), raidHang(r, 62, -28.6, 2.6, h, { power: 13, reach: 7.5, c: [1, 0.52, 0.22], fail: "dip", failing: 0.3 }), wallLamp(e, -25.4, 2.2, { size: 1.4, power: 8, reach: 7, c: [1, 0.4, 0.14], shadow: false })]; // prettier-ignore
    L.st.push(r.lamp(58.3, 0.5, -26.6, { power: 1.6, reach: 3, cone: 178, fill: 0.5, dir: [0.4, 0.2, -0.9], c: [1, 0.55, 0.2], shadow: false, bare: true })); // (Dace's lantern)
    r.box(61.4, 0.36, -32.02, 64, 0.9, -31.98, [1, 0.34, 0.09], { glow: 0.32, solid: false, lampless: true }); for (let i = 0; i < 9; i++) r.box(61.5 + i * 0.3, 0.32, -31.98, 61.56 + i * 0.3, 0.94, -31.93, 15, soft); // prettier-ignore
    if (typeof steam === "function") ticks.push(steam([59.4, 0.3, -27.4], r, [0.2, 1, 0]), steam([66, 1.4, -28.9], r, [-1, 0.6, 0]));
    puddle(r, 60, -27, 1.6, 1.2), puddle(r, 64.6, -24.4, 1.2, 0.8), footDirt(r, 58, -31, 61, -29.6, 0, 4);
    bigCrawl(duct2, 64.4, -22.52, 65.6, -20.98), (L.grate2 = bigGrate("grate2", ammet, movers, 65, -20.93, 0));
  }
  yield;

  // ---- Ammet's: where the rings were made ----
  {
    const r = ammet, h = 3.4, W = { c: [0.38, 0.3, 0.24], worn: 0.2, mix: 0.25 }; // prettier-ignore
    deckAndRoof(r, 57, -21, 67, -8, h, { plate: 1.3, worn: 1, c: [0.3, 0.26, 0.24], roof: [0.19, 0.16, 0.15] });
    yield;
    const n = hullWall(r, "N", -21, 57, 67, h, [[64.4, 65.6, 1.22]], { ...W, plain: [[58, 67]] }), s = hullWall(r, "S", -8, 57, 67, h, [[64.4, 65.6, 1.22]], { ...W, plain: [[62, 67]] }), w = hullWall(r, "W", 57, -21, -8, h, [[-14.64, -13.36, 2.17]], { ...W, top: 2.21 }), e = hullWall(r, "E", 67, -21, -8, h, [], W); // prettier-ignore
    yield;
    // the bench: heavy, burnt; a vice, a ring open in it, small tools in their order; a glass on an arm; over it eleven rings on a bar
    r.box(59.6, 0.82, -20.7, 63.8, 0.92, -19.75, [0.36, 0.25, 0.17], o); for (const x of [59.7, 63.5]) r.box(x, 0, -20.6, x + 0.22, 0.82, -19.85, C.iron, o); r.box(60.1, 0.14, -20.6, 63.4, 0.2, -19.9, C.old, o); // prettier-ignore
    for (let i = 0; i < 6; i++) r.box(60.3 + i * 0.5, 0.2, -20.5, 60.65 + i * 0.5, 0.36 + 0.24 * hash(i * 3), -20.05, [C.rust, C.teal, C.ash, C.ochre][i % 4], o);
    r.box(62.7, 0.92, -20.1, 62.95, 1.12, -19.75, C.iron, soft), r.box(62.55, 1.05, -20.05, 63.1, 1.16, -19.95, WORN, soft);
    const ringAt = (put, u, v, d, R, on, open) => { for (let i = 0; i < 14; i++) { if (open && i < 2) continue; const a = ((i + 0.5) / 14) * 6.28319, x = u + Math.cos(a) * R, y = v + Math.sin(a) * R; put(x - 0.012, y - 0.021 * (R / 0.08), d - 0.02, x + 0.012, y + 0.021 * (R / 0.08), d + 0.02, gatDim([0.3, 0.27, 0.26], 0.8 + 0.4 * hash(i)), { ...soft, turn: spin(put, put.side === "N" || put.side === "E" ? a : a) }); } put(u - 0.014, v - R - 0.012, d + 0.018, u + 0.014, v - R + 0.012, d + 0.028, on ? [1, 0.55, 0.16] : [0.12, 0.08, 0.06], on ? { glow: 0.3, solid: false, lampless: true } : SOFT); }; // prettier-ignore
    n(59.6, 1.95, 0.06, 63.8, 1.985, 0.095, WORN, soft); for (let i = 0; i < 11; i++) { const u = 59.85 + i * 0.37; if (i === 6) { n(u - 0.01, 1.86, 0.05, u + 0.01, 1.95, 0.1, RIM, SOFT); continue; } ringAt(n, u, 1.85, 0.08, 0.085, i === 2, i % 4 === 3); } // prettier-ignore
    ringAt(wallFace(r, "N", -20.05), 62.82, 1.24, 0, 0.09, true, true);
    for (let i = 0; i < 12; i++) n(60 + i * 0.2, 1.3, 0.05, 60.02 + i * 0.2, 1.42 + 0.14 * hash(i * 3.1), 0.07, i % 3 ? WORN : RIM, soft), n(59.985 + i * 0.2, 1.42 + 0.14 * hash(i * 3.1), 0.05, 60.035 + i * 0.2, 1.47 + 0.14 * hash(i * 3.1), 0.08, C.old, soft);
    // the dummy with half a head: one that went off, on purpose
    r.box(65.6, 0, -12.6, 66.2, 0.1, -12, 15, o), r.box(65.86, 0.1, -12.34, 65.94, 1.2, -12.26, C.iron, o), r.box(65.7, 1.0, -12.5, 66.1, 1.4, -12.1, CLOTHS.sand, GATL), r.box(65.82, 1.4, -12.38, 65.98, 1.5, -12.22, CLOTHS.sand, GATL), r.box(65.76, 1.5, -12.44, 66.0, 1.62, -12.16, [0.2, 0.15, 0.13], { ...GATL, turn: [0.2, 0, 0.3] }); for (let i = 0; i < 9; i++) e(-13.2 + 1.8 * hash(i), 1.1 + 1.1 * hash(i * 3), 0.05, -13.12 + 1.8 * hash(i), 1.16 + 1.1 * hash(i * 3), 0.053, BLACK, SOFT); // prettier-ignore
    // a small furnace, a block with a hammer, a cot she doesn't use, drawers with numbers
    r.box(65.4, 0, -18.8, 66.9, 1.5, -17.2, [0.24, 0.18, 0.17], o), r.box(65.38, 0.6, -18.3, 65.4, 1.0, -17.7, [1, 0.45, 0.14], { glow: 0.5, solid: false }), r.box(65.9, 1.5, -18.3, 66.4, h, -17.8, [0.22, 0.17, 0.16], o), r.box(63.4, 0, -17.9, 64, 0.62, -17.3, C.iron, o), r.box(63.3, 0.62, -17.95, 64.15, 0.76, -17.25, WORN, o), r.box(63.5, 0.76, -17.7, 63.6, 0.84, -17.4, 15, soft), r.box(63.53, 0.79, -17.8, 63.56, 0.82, -17.1, C.old, soft);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) (w(-12.6 + i * 0.7, 0.12 + j * 0.34, 0.05, -11.95 + i * 0.7, 0.42 + j * 0.34, 0.42, gatDim(C.teal, 0.8 + 0.4 * hash(i * 5 + j)), o), w(-12.32 + i * 0.7, 0.25 + j * 0.34, 0.42, -12.22 + i * 0.7, 0.28 + j * 0.34, 0.45, RIM, SOFT));
    bigBunk(r, 62.4, -8.92, 0.42, CLOTHS.grey, 7);
    L.am = [shopLamp(r, 61.6, -19.6, 1.9, h, { c: [1, 0.72, 0.42], power: 14, reach: 6.5 }), r.lamp(65.2, 0.8, -18, { power: 9, reach: 6.5, cone: 176, fill: 0.5, dir: [-1, 0, 0.1], c: [1, 0.4, 0.12], shadow: false, bare: true }), ceilingLamp(r, 61.5, -12, h, { w: 1, d: 0.34, power: 11, reach: 8, c: [1, 0.6, 0.3], fail: "stutter", failing: 0.25, shadow: false })]; // prettier-ignore
    raidCrate(r, 58, -9.6, 1.2, 1.1, 1, C.rust), footDirt(r, 58, -14, 61.5, -18.6, 0, 6), modelAt(r, "stool", 61.6, 0, -18.5, "N");
    bigCrawl(duct3, 64.4, -8.02, 65.6, -5.98), (L.grate3 = bigGrate("grate3", r, movers, 65, -8.07, 0));
  }
  yield;

  // ---- the mast's foot: what every ring listens to ----
  {
    const r = mast, h = 14, W = { c: [0.28, 0.27, 0.32], worn: 0.2, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 57, -6, 66, 6, h, { plate: 1.5, worn: 1, c: [0.25, 0.23, 0.24], roof: [0.09, 0.09, 0.12] });
    yield;
    bigWall(r, "N", -6, 57, 66, h, [[64.4, 65.6, 1.22]], [], { ...W, plain: [[62, 66]] }, 51), bigWall(r, "S", 6, 57, 66, h, [], [], W, 53), bigWall(r, "W", 57, -6, 6, h, [[-0.64, 0.64, 2.17]], [], { ...W, top: 2.21 }, 55), bigWall(r, "E", 66, -6, 6, h, [], [], W, 57);
    yield;
    const X = 62, Z = 0; // prettier-ignore
    bigRing(r, X, 0, Z, 1.7, 18, 0.62, 0.3, 0.8, C.iron, { solid: true }), bigRing(r, X, 0.3, Z, 1.35, 16, 0.56, 0.24, 0.6, C.rust, { solid: true });
    for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) r.box(X + a - 0.09, 0, Z + b - 0.09, X + a + 0.09, h, Z + b + 0.09, WORN, { wear: 1, solid: true });
    for (let i = 0; i < 14; i++) { const y = 0.7 + i * 0.95; for (const q of [-0.5, 0.5]) (r.box(X - 0.68, y, Z + q - 0.03, X + 0.68, y + 0.06, Z + q + 0.03, C.ash, { ...soft, turn: [0, 0, i % 2 ? 0.75 : -0.75] }), r.box(X + q - 0.03, y, Z - 0.68, X + q + 0.03, y + 0.06, Z + 0.68, C.ash, { ...soft, turn: [i % 2 ? 0.75 : -0.75, 0, 0] })); r.box(X - 0.56, y - 0.5, Z - 0.56, X + 0.56, y - 0.44, Z + 0.56, C.iron, soft); } // prettier-ignore
    r.box(X - 0.2, 0.3, Z - 0.2, X + 0.2, h, Z + 0.2, [0.12, 0.1, 0.11], { kind: "rubber" });
    // the thing that sings: a fork as tall as a man in the lattice, and ten small lamps, one a ring
    for (const s of [-1, 1]) r.box(X + s * 0.3 - 0.05, 1.4, Z - 0.06, X + s * 0.3 + 0.05, 3.6, Z + 0.06, [0.6, 0.5, 0.36], soft); r.box(X - 0.35, 1.26, Z - 0.06, X + 0.35, 1.42, Z + 0.06, [0.6, 0.5, 0.36], soft); // prettier-ignore
    L.ringLamps = []; for (let i = 0; i < 10; i++) { const m = new Mover("mastlamp" + i, r, [X - 1.28, 0.9 + (i % 5) * 0.24, Z + (i < 5 ? -0.13 : 0.13)]); m.box(-0.03, -0.05, -0.05, 0.02, 0.05, 0.05, [1, 0.55, 0.16], { glow: 0.3, solid: false, lampless: true }), movers.push(m), L.ringLamps.push(m); } r.box(X - 1.26, 0.5, Z - 0.3, X - 1.12, 2.1, Z + 0.3, C.iron, o); // prettier-ignore
    L.mast = r.lamp(X - 1.6, 1.6, Z, { power: 12, reach: 8, cone: 178, fill: 0.5, dir: [-1, 0, 0], c: [1, 0.5, 0.16], shadow: false, bare: true }), (L.mast2 = r.lamp(X + 1.5, 8, Z + 2.4, { power: 60, reach: 13, cone: 110, fill: 0.3, dir: [-0.2, -0.95, -0.2], c: [0.55, 0.72, 1] })), wallLamp(wallFace(r, "E", 66), 3, 2.3, { size: 1.6, power: 10, reach: 8, c: [1, 0.28, 0.1], shadow: false });
    for (let i = 0; i < 5; i++) cable(r, [X + 0.2, 6 + i, Z + 0.4], [65.8, 3 + i * 1.2, -5 + i * 2.4], 0.5, i % 2 ? BLACK : [0.4, 0.2, 0.12], 0.035);
    raidCrate(r, 57.6, 3.8, 1.3, 1.2, 1.1, C.old), fuseBox(wallFace(r, "S", 6), 63, 1.2, 2.7), puddle(r, 60, 3, 1, 0.8), hazardStrip(r, 59.4, -2.6, 59.6, 2.6);
  }
  yield;

  // ---- the line room, and the car ----
  {
    const r = lines, h = 4.3, W = { c: C.wall, worn: 0.3, mix: 0.3 }; // prettier-ignore
    deckAndRoof(r, 57, 8, 64.75, 20, h, { plate: 1.4, worn: 1, c: [0.28, 0.27, 0.27], roof: [0.15, 0.14, 0.16] });
    yield;
    const n = bigWall(r, "N", 8, 57, 64.75, h, [], [], W, 61), s = bigWall(r, "S", 20, 57, 64.75, h, [], [], W, 63), w = bigWall(r, "W", 57, 8, 20, h, [[13.36, 14.64, 2.17]], [], { ...W, top: 2.21 }, 65), e = bigWall(r, "E", 64.75, 8, 20, h, [[13.36, 14.64, 2.17]], [], { ...W, top: 2.21, plain: [[8, 20]] }, 67); // prettier-ignore
    yield;
    // two winches with their drums of line, each to a wreck; the ports they run out of; a third stands empty
    for (const [z, c, full] of [[9.9, C.ochre, 1], [18.1, C.rust, 1]]) { for (const q of [-0.9, 0.9]) (r.box(61.4, 0, z + q - 0.1, 63, 1.5, z + q + 0.1, c, o), r.box(61.3, 0, z + q - 0.16, 63.1, 0.12, z + q + 0.16, 15, o)); for (const [k, l] of [[1, 0.42], [0.92, 0.72], [0.72, 0.92], [0.42, 1]]) (r.box(62.2 - 0.66 * k, 0.95 - 0.66 * l, z - 0.8, 62.2 + 0.66 * k, 0.95 + 0.66 * l, z + 0.8, full ? [0.3, 0.27, 0.26] : C.iron, { wear: 1, solid: k === 1 })); for (let i = 0; i < 9; i++) for (const [k, l] of [[1, 0.42], [0.72, 0.92]]) r.box(62.2 - 0.69 * k, 0.95 - 0.69 * l, z - 0.74 + i * 0.17, 62.2 + 0.69 * k, 0.95 + 0.69 * l, z - 0.65 + i * 0.17, [0.4, 0.36, 0.34], soft); e(z - 0.4, 1.3, 0.05, z + 0.4, 1.9, 0.3, C.iron, soft), e(z - 0.28, 1.4, 0.3, z + 0.28, 1.8, 0.302, BLACK, SOFT), cable(r, [62.8, 1.35, z], [64.5, 1.6, z], 0, [0.4, 0.36, 0.34], 0.035); } // prettier-ignore
    [[n, 60.9, 1], [s, 60.9, 2]].forEach(([p, u, k]) => (p(u - 0.45, 1.5, 0.05, u + 0.45, 2.15, 0.08, C.white, soft), digits(p, k, u, 1.6, 0.08, 0.44, [0.14, 0.1, 0.1], p.dir)));
    // suits on hooks, bottles, the board where Quill writes who went and who came back
    for (let i = 0; i < 4; i++) { const u = 9 + i * 0.75, c = [C.ochre, C.ash, C.rust, C.bone][i]; w(u - 0.06, 1.78, 0.05, u + 0.06, 1.82, 0.2, RIM, SOFT), w(u - 0.22, 0.45, 0.07, u + 0.22, 1.62, 0.24, c, GATL), w(u - 0.13, 1.62, 0.08, u + 0.13, 1.8, 0.24, C.iron, soft), w(u - 0.3, 0.8, 0.1, u - 0.2, 1.55, 0.22, gatDim(c, 0.85), GATL), w(u + 0.2, 0.8, 0.1, u + 0.3, 1.55, 0.22, gatDim(c, 0.85), GATL); } // prettier-ignore
    w(16, 1.0, 0.05, 18.8, 2.0, 0.08, [0.1, 0.12, 0.12], soft); for (let i = 0; i < 6; i++) { digits(w, 9 - i, 16.3, 1.82 - i * 0.14, 0.08, 0.09, [0.8, 0.76, 0.64], w.dir); for (let j = 0; j < 9 - (i % 4) * 2; j++) w(16.6 + j * 0.2, 1.82 - i * 0.14, 0.08, 16.62 + j * 0.2, 1.9 - i * 0.14, 0.084, i === 3 && j === 2 ? [0.85, 0.3, 0.14] : [0.8, 0.76, 0.64], SOFT); } // prettier-ignore
    L.ln = [raidHang(r, 60, 14, 3.1, h, { power: 20, reach: 9, c: [1, 0.62, 0.32] }), wallLamp(e, 15.4, 2.3, { size: 1.5, power: 8, reach: 6, c: [1, 0.55, 0.22], shadow: false }), tubeLamp(s, 60.9, 2.55, 1.2, { power: 7, reach: 7, c: [0.62, 0.82, 1], shadow: false })];
    hazardStrip(r, 64.1, 13.3, 64.3, 14.7), raidCrate(r, 58, 18.6, 1.2, 1, 0.9, C.teal), footDirt(r, 58, 14, 64, 14, 0, 6), puddle(r, 59.4, 11.4, 1.1, 0.8);
    L.car = gatherCar(cab, movers, 65, 14, r), (doors.car = L.car.door);
  }
  yield;

  // ---- Toll's gallery ----
  {
    const r = gallery, h = 6, W = { c: [0.4, 0.38, 0.36], worn: 0.05, mix: 0.12, plate: 1.6 }; // prettier-ignore
    deckAndRoof(r, 26, 22.5, 56.5, 34, h, { plate: 1.5, worn: 0.5, c: [0.33, 0.31, 0.3], roof: [0.16, 0.15, 0.17] });
    yield;
    const n = bigWall(r, "N", 22.5, 26, 56.5, h, [[40.36, 41.64, 2.17]], [], { ...W, top: 2.21 }, 71), s = bigWall(r, "S", 34, 26, 56.5, h, [], [], W, 73), w = bigWall(r, "W", 26, 22.5, 34, h, [[27.36, 28.64, 2.17]], [], { ...W, top: 2.21 }, 75), e = bigWall(r, "E", 56.5, 22.5, 34, h, [], [], W, 77); // prettier-ignore
    yield;
    // forty doors, shoulder to shoulder, each with its label; no two of one height
    for (let i = 0; i < 40; i++) {
      const u = 26.15 + i * 0.755, H1 = 1.75 + 0.62 * hash(i * 3.7), c = gatDim([C.rust, C.white, C.teal, C.ochre, C.slate, C.bone, C.wine, C.ash, C.moss, C.cream][Math.floor(hash(i * 1.93) * 9.99)], 0.8 + 0.4 * hash(i * 5.3)), k = Math.floor(hash(i * 7.1) * 5), a = u + 0.025, b = u + 0.73, m = (a + b) / 2, d = 0.13; // prettier-ignore
      s(a, 0.02, 0.05, b, H1, d, c, { wear: 1, solid: false }), panelFrame(s, a, 0.02, b, H1, 0.055, d + 0.025, gatDim(c, 1.18), soft);
      if (k === 0) (s(m - 0.2, H1 - 0.62, d, m + 0.2, H1 - 0.3, d + 0.03, gatDim(c, 0.7), soft), s(m - 0.16, H1 - 0.58, d + 0.03, m + 0.16, H1 - 0.34, d + 0.034, [0.07, 0.09, 0.13], soft)); // prettier-ignore
      if (k === 1) { for (let q = 0; q < 10; q++) { const t = (q / 10) * 6.28319, x = m + Math.cos(t) * 0.17, y = 1.1 + Math.sin(t) * 0.17; s(x - 0.02, y - 0.055, d + 0.05, x + 0.02, y + 0.055, d + 0.08, WORN, { ...soft, turn: [0, 0, t] }); } s(m - 0.17, 1.085, d + 0.05, m + 0.17, 1.115, d + 0.075, WORN, soft), s(m - 0.03, 1.07, d, m + 0.03, 1.13, d + 0.09, RIM, soft); } // prettier-ignore
      if (k === 2) for (const v of [0.4, 0.8, 1.2, 1.6]) v < H1 - 0.2 && s(a + 0.06, v, d, b - 0.06, v + 0.08, d + 0.03, gatDim(c, 0.72), soft);
      if (k === 3) (s(a + 0.1, 0.2, d, b - 0.1, 0.9, d + 0.02, gatDim(c, 0.8), soft), s(a + 0.1, 1.02, d, b - 0.1, H1 - 0.12, d + 0.02, gatDim(c, 0.8), soft));
      if (k === 4) s(a + 0.06, H1 * 0.45, d, b - 0.06, H1 * 0.45 + 0.16, d + 0.012, C.ochre, { ...soft, kind: "hazard" });
      if (k !== 1) (s(b - 0.17, 0.96, d, b - 0.12, 1.2, d + 0.05, 13, soft));
      gatherTag(s, a + 0.17, 1.62, d + 0.036, 11 + ((i * 37) % 389), { size: 1 });
      if (i % 8 === 7) yield;
    }
    s(26, 0, 0.05, 56.5, 0.06, 0.4, C.iron, soft), s(26, 2.52, 0.03, 56.5, 2.6, 0.3, C.iron, soft);
    // windows of ships over them, and on the north and east walls: each still shows its own frost. Pale light behind, no more than breath
    const sizes = [[0, 1.3, 1.3], [1, 0.9, 1.9], [2, 1.9, 1.1], [3, 1.4, 1.2], [4, 0.8, 0.8], [1, 1.1, 1.7], [0, 1.6, 1.6]]; let no = 0, u = 27; // prettier-ignore
    while (u < 55.8) { const [k, a, b] = sizes[(no * 5 + 2) % 7]; gatherPane(s, u + a / 2, 4.2 + 0.18 * (hash(no * 3) - 0.5), k, a, b, no++), (u += a + 0.42); } // prettier-ignore
    yield;
    for (const [p, q] of [[27, 39.6], [42.6, 55.6]]) for (u = p; u < q - 1; ) { const [k, a, b] = sizes[(no * 3 + 1) % 7]; gatherPane(n, u + a / 2, 4.1, k, a, b, no++), (u += a + 0.5); } // prettier-ignore
    yield;
    for (const [z, v, k] of [[24, 1.7, 2], [26.6, 1.7, 1], [32.6, 1.7, 0], [24.2, 4.1, 0], [26.8, 4.2, 3], [29.4, 4.1, 2], [32.2, 4.2, 5]]) { const [q, a, b] = sizes[k]; gatherPane(e, z, v, q, a, b, no++); } // prettier-ignore
    L.panes = no;
    L.frost = [30, 39, 48].map((x, i) => r.lamp(x, 4.4, 33.2, { power: 26, reach: 11, cone: 176, fill: 0.4, dir: [0, -0.5, -0.86], c: [0.5, 0.72, 0.95], shadow: false, bare: true })), L.frost.push(r.lamp(55.8, 3.4, 28, { power: 22, reach: 10, cone: 176, fill: 0.4, dir: [-0.9, -0.3, 0], c: [0.5, 0.72, 0.95], shadow: false, bare: true }));
    // the bells: three rows on a frame at the west end, small ones above, one as big as a barrel
    for (const z of [22.95, 26.9]) r.box(26.55, 0, z - 0.06, 26.67, 4.9, z + 0.06, C.iron, o); for (const v of [4.72, 3.5, 2.36]) r.box(26.55, v, 22.9, 26.67, v + 0.1, 26.96, C.iron, soft); // prettier-ignore
    [[4.72, 7, 0.13], [3.5, 5, 0.22], [2.36, 4, 0.3]].forEach(([y, m, R], q) => { for (let i = 0; i < m; i++) { const z = 23.3 + ((i + 0.0) * 3.3) / (m - 1); L.bells.push(gatherBellMake("bell" + L.bells.length, r, movers, 26.61, y, z, R * (0.85 + 0.3 * hash(i * 3 + q)), [[0.55, 0.42, 0.2], [0.4, 0.42, 0.44], [0.48, 0.3, 0.18], [0.36, 0.4, 0.32]][(i + q) % 4])); } }); // prettier-ignore
    { const z = 31.4; for (const q of [-0.95, 0.95]) r.box(27.3, 0, z + q - 0.08, 27.5, 2.5, z + q + 0.08, C.rust, o); r.box(27.3, 2.42, z - 1.1, 27.5, 2.58, z + 1.1, C.rust, soft), L.bells.push(gatherBellMake("bigbell", r, movers, 27.4, 2.42, z, 0.74, [0.45, 0.36, 0.2])); r.box(28.2, 0, z - 0.3, 28.35, 0.9, z + 0.3, C.iron, o), numberPlate(wallFace(r, "W", 28.35), z, 0.7, 1, { d: 0.01 }); } // prettier-ignore
    L.bells.forEach((b, i) => i < 16 && gatherTag(wallFace(r, "W", 26.68), b.at[2] + 0.02, b.at[1] + 0.05, 0.002, 30 + i * 7, { size: 0.8 }));
    yield;
    // tables down the middle, covered in felt: wheels, cups, one glove, keys, each on its own square with its number
    for (const [x, z] of [[31.4, 28.6], [36, 28.6]]) { r.box(x, 0.74, z - 0.6, x + 3.4, 0.8, z + 0.6, C.old, o), r.box(x + 0.05, 0.8, z - 0.55, x + 3.35, 0.808, z + 0.55, [0.13, 0.19, 0.17], GATL); for (const a of [0.1, 3.2]) for (const b of [-0.5, 0.42]) r.box(x + a, 0, z + b, x + a + 0.1, 0.74, z + b + 0.1, C.iron, o); for (let i = 0; i < 12; i++) { const X = x + 0.35 + (i % 6) * 0.54, Z = z + (i < 6 ? -0.28 : 0.28), k = Math.floor(hash(x + i * 3.1) * 6), c = [C.ochre, C.white, C.rust, C.teal, RIM][i % 5]; r.box(X - 0.2, 0.808, Z - 0.21, X + 0.2, 0.811, Z + 0.21, [0.2, 0.27, 0.24], GATL), r.box(X - 0.06, 0.811, Z + 0.14, X + 0.06, 0.814, Z + 0.2, [0.74, 0.69, 0.55], GATL); if (k === 0) disc((...q) => r.box(q[0] + X, q[1], q[2] + Z, q[3] + X, q[4], q[5] + Z, q[6], q[7]), 0, -0.02, 0.05, 0.811, 0.92, c, soft); if (k === 1) for (let j = 0; j < 10; j++) { const t = (j / 10) * 6.283; r.box(X + Math.cos(t) * 0.12 - 0.04, 0.811, Z - 0.03 + Math.sin(t) * 0.12 - 0.011, X + Math.cos(t) * 0.12 + 0.04, 0.835, Z - 0.03 + Math.sin(t) * 0.12 + 0.011, WORN, { ...soft, turn: [0, Math.PI / 2 - t, 0] }); } if (k === 2) (r.box(X - 0.05, 0.811, Z - 0.12, X + 0.05, 0.84, Z + 0.02, C.wine, GATL), [-0.045, -0.015, 0.015, 0.045].forEach(q => r.box(X + q - 0.011, 0.811, Z - 0.19, X + q + 0.011, 0.832, Z - 0.12, C.wine, GATL))); if (k === 3) (r.box(X - 0.1, 0.811, Z - 0.02, X + 0.08, 0.822, Z + 0.0, RIM, soft), r.box(X + 0.05, 0.811, Z - 0.05, X + 0.11, 0.822, Z + 0.03, RIM, soft)); if (k === 4) r.box(X - 0.12, 0.811, Z - 0.1, X + 0.12, 0.85, Z + 0.06, c, soft); if (k === 5) (r.box(X - 0.03, 0.811, Z - 0.08, X + 0.03, 1.0, Z - 0.02, c, soft), r.box(X - 0.07, 0.95, Z - 0.09, X + 0.07, 0.99, Z - 0.01, WORN, soft)); } } // prettier-ignore
    // her desk: a hatch laid flat, the book of labels, string, a lamp, the steel fork in its cup, her chair from a bridge; a drawer of labels
    r.box(48.8, 0.72, 28.5, 51.4, 0.8, 29.7, [0.44, 0.3, 0.18], o), r.box(48.95, 0, 28.6, 49.5, 0.72, 29.6, C.old, o), r.box(50.7, 0, 28.6, 51.25, 0.72, 29.6, C.old, o); for (let j = 0; j < 3; j++) (r.box(50.74, 0.08 + j * 0.21, 29.6, 51.21, 0.26 + j * 0.21, 29.62, gatDim(C.old, 1.3), soft), r.box(50.93, 0.16 + j * 0.21, 29.62, 51.02, 0.18 + j * 0.21, 29.645, RIM, soft)); // prettier-ignore
    r.box(49.7, 0.8, 28.75, 50.5, 0.85, 29.25, [0.74, 0.69, 0.56], GATL), r.box(50.09, 0.8, 28.75, 50.11, 0.856, 29.25, [0.35, 0.2, 0.14], soft), r.box(49.05, 0.8, 28.8, 49.3, 0.9, 29.05, [0.6, 0.5, 0.34], GATL), r.box(51, 0.8, 28.8, 51.1, 0.92, 28.9, C.iron, soft); for (const q of [-1, 1]) r.box(51.05 + q * 0.018 - 0.006, 0.9, 28.844, 51.05 + q * 0.018 + 0.006, 1.06, 28.856, [0.72, 0.74, 0.76], soft); // prettier-ignore
    r.box(49.75, 0.42, 27.5, 50.45, 0.5, 28.15, C.wine, GATL), r.box(49.7, 0.3, 27.45, 50.5, 0.42, 28.2, C.iron, o), r.box(49.72, 0.5, 27.42, 50.48, 1.35, 27.54, C.wine, GATL), r.box(49.68, 0.46, 27.38, 50.52, 1.4, 27.46, C.iron, o), r.box(50, 0, 27.7, 50.2, 0.3, 27.95, 15, o), r.box(49.8, 0, 27.6, 50.4, 0.04, 28.05, 15, o); for (const q of [49.66, 50.46]) r.box(q, 0.66, 27.5, q + 0.09, 0.72, 28.1, C.old, o); // prettier-ignore
    // the first thing she ever kept: a door handle on a nail, with no number
    n(49.2, 1.3, 0.05, 51, 2.0, 0.08, C.old, soft), n(50.0, 1.78, 0.08, 50.03, 1.81, 0.13, RIM, soft);
    { const m = new Mover("firsthandle", r, [50.015, 1.62, 22.6]), c = [0.6, 0.55, 0.45]; m.box(-0.025, -0.14, -0.012, 0.025, 0.14, 0.012, c, soft), m.box(-0.025, -0.14, -0.012, 0.185, -0.09, 0.012, c, soft), movers.push(m); } // (Folk takes it off the nail)
    L.g = [shopLamp(r, 50.1, 29.0, 1.95, h, { c: [1, 0.72, 0.42], power: 13, reach: 6.5 }), raidHang(r, 33.1, 28.6, 2.7, h, { power: 15, reach: 8, c: [1, 0.68, 0.38], shadow: true }), raidHang(r, 41, 27.2, 3.1, h, { power: 15, reach: 8.5, c: [1, 0.66, 0.36], shadow: false }), raidHang(r, 28.8, 26, 3.6, h, { power: 17, reach: 8, c: [1, 0.64, 0.32], shadow: true })];
    for (const [x0, x1] of [[29, 40], [42, 47.6]]) r.box(x0, 0.0, 32.6, x1, 0.008, 32.66, [0.6, 0.56, 0.48], soft); // (as far as you may go)
    for (let x = 29; x < 48; x += 2.4) if (Math.abs(x - 41) > 0.8) (r.box(x - 0.02, 0, 32.55, x + 0.02, 0.8, 32.59, RIM, soft), r.box(x - 0.1, 0, 32.47, x + 0.1, 0.02, 32.67, 15, soft), x + 2.4 < 48 && cable(r, [x, 0.76, 32.57], [x + 2.4, 0.76, 32.57], 0.1, [0.4, 0.16, 0.13], 0.014));
    doors.table = slideDoorZ([table, r], movers, 25.75, 28, { name: "table", c: [0.5, 0.5, 0.5], bare: 5 });
  }
  yield;

  // ---- the table where you wake ----
  {
    const r = table, h = 3.5, W = { c: [0.42, 0.42, 0.42], worn: 0.06, mix: 0.12 }; // prettier-ignore
    deckAndRoof(r, 14, 22.5, 25.5, 34, h, { plate: 1.4, worn: 0.6, c: [0.34, 0.34, 0.35], roof: [0.2, 0.2, 0.22] });
    yield;
    const n = hullWall(r, "N", 22.5, 14, 25.5, h, [], W), s = hullWall(r, "S", 34, 14, 25.5, h, [], W), w = hullWall(r, "W", 14, 22.5, 34, h, [], W), e = hullWall(r, "E", 25.5, 22.5, 34, h, [[27.36, 28.64, 2.17]], { ...W, top: 2.21 }); // prettier-ignore
    yield;
    r.box(18.45, 0.72, 27.6, 20.55, 0.8, 28.4, [0.46, 0.46, 0.48], o), r.box(18.4, 0.68, 27.55, 20.6, 0.73, 28.45, C.iron, soft), r.box(18.5, 0.8, 27.66, 20.5, 0.815, 28.34, [0.4, 0.36, 0.3], GATL); for (const [a, b] of [[18.55, 27.68], [20.33, 27.68], [18.55, 28.2], [20.33, 28.2]]) r.box(a, 0, b, a + 0.12, 0.68, b + 0.12, 15, o); r.box(18.6, 0.18, 27.75, 20.4, 0.22, 28.25, C.iron, soft); // prettier-ignore
    // over it a lamp with six small eyes on an arm; a drain; a table for what was in your pockets, laid out in rows with labels
    { const y = 2.02; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283; r.box(19.5 + Math.cos(a) * 0.24 - 0.07, y, 28 + Math.sin(a) * 0.24 - 0.07, 19.5 + Math.cos(a) * 0.24 + 0.07, y + 0.02, 28 + Math.sin(a) * 0.24 + 0.07, [1, 0.94, 0.84], { glow: 0.5, solid: false, lampless: true }); } for (const [k, l] of [[1, 0.42], [0.75, 0.75], [0.42, 1]]) r.box(19.5 - 0.4 * k, y + 0.02 + k * 0.002, 28 - 0.4 * l, 19.5 + 0.4 * k, y + 0.1 + k * 0.002, 28 + 0.4 * l, C.white, soft); r.box(19.46, y + 0.1, 27.96, 19.54, h, 28.04, 15, soft); L.t0 = r.lamp(19.5, y - 0.04, 28, { power: 15, reach: 7, cone: 164, fill: 0.36, c: [1, 0.9, 0.74] }); } // prettier-ignore
    r.box(18.9, 0.7, 25.1, 20.9, 0.75, 25.8, C.old, o); for (const x of [18.95, 20.75]) r.box(x, 0, 25.4, x + 0.1, 0.7, 25.5, 15, o); r.box(19, 0.75, 25.15, 20.8, 0.754, 25.75, [0.66, 0.62, 0.52], GATL); for (let i = 0; i < 6; i++) (r.box(19.12 + i * 0.29, 0.754, 25.35, 19.2 + i * 0.29, 0.77 + 0.03 * hash(i), 25.42 + 0.12 * hash(i * 3), [WORN, C.rust, C.ochre, C.teal, RIM, C.white][i], soft), r.box(19.1 + i * 0.29, 0.754, 25.6, 19.2 + i * 0.29, 0.757, 25.68, [0.8, 0.75, 0.6], GATL)); // prettier-ignore
    // shelves of what waits to be named, each with an empty tag; helmets, one of them burst
    for (const v of [0.5, 1.05, 1.6]) { s(15, v - 0.04, 0.05, 24.6, v, 0.5, C.iron, soft); for (let i = 0; i < 14; i++) { const q = hash(i * 3.7 + v * 5), x = 15.2 + i * 0.67, a = 0.16 + 0.3 * q, b = 0.12 + 0.3 * hash(i + v * 9); s(x, v, 0.1, x + a, v + b, 0.42, gatDim([C.rust, C.teal, C.white, C.ochre, C.ash, C.wine][Math.floor(q * 97) % 6], 0.8 + 0.4 * q), GATW), gatherTag(s, x + a / 2, v + b * 0.8, 0.425, undefined, { size: 0.8 }); } } for (const x of [14.95, 19.8, 24.6]) s(x, 0, 0.05, x + 0.07, 1.95, 0.5, 15, o); // prettier-ignore
    for (let i = 0; i < 5; i++) { const x = 21.8 + i * 0.62, k = i === 3; n(x - 0.2, 1.3, 0.05, x + 0.2, 1.33, 0.4, C.iron, soft); if (k) (n(x - 0.13, 1.33, 0.1, x + 0.02, 1.5, 0.34, C.white, { ...soft, turn: [0.1, 0, 0.2] }), n(x + 0.05, 1.33, 0.14, x + 0.15, 1.42, 0.3, C.white, { ...soft, turn: [0, 0.3, -0.5] })); else (n(x - 0.14, 1.33, 0.09, x + 0.14, 1.6, 0.36, [C.white, C.ochre, C.ash, 0, C.rust][i], GATW), n(x - 0.1, 1.41, 0.36, x + 0.1, 1.53, 0.372, [0.06, 0.07, 0.1], soft)); } // prettier-ignore
    n(15, 0.72, 0.05, 17.4, 0.78, 0.55, WORN, o), n(15.1, 0, 0.1, 15.2, 0.72, 0.5, 15, o), n(17.2, 0, 0.1, 17.3, 0.72, 0.5, 15, o), modelAt(r, "basin", 16.2, 0, 22.55, "N"), modelAt(r, "stool", 21.6, 0, 29.2, "W"), modelAt(r, "stool", 18.2, 0, 26.6, "S");
    L.t1 = wallLamp(w, 28, 2.1, { size: 1.4, power: 6, reach: 6.5, c: [1, 0.55, 0.24], shadow: false }), (L.t2 = tubeLamp(s, 20, 2.5, 1.4, { power: 5, reach: 6.5, c: [0.6, 0.82, 1], shadow: false })), wallLamp(e, 29.6, 2.0, { size: 1.2, power: 5, reach: 5, c: [1, 0.6, 0.3], shadow: false });
    floorGrate(r, 19.9, 26.6, 20.5, 27.1), footDirt(r, 20.8, 28, 25, 28, 0, 4), puddle(r, 17, 24.6, 0.7, 0.5);
  }
  yield;
  for (const r of rooms) if (r.fx) for (const m of r.fx) movers.includes(m) || movers.push(m);
  // the window's space: the dead fleet, as Taken made it
  let space, fleet = null; // prettier-ignore
  if (typeof deadFleetSteps === "function") yield* deadFleetSteps();
  space = spaceMake({ things: [], lights: [], middle: [40, 10, 40], reach: 300 });
  if (typeof deadFleet === "function") fleet = deadFleet(space, { near: 8, far: 1800, seed: 5, at: [-2500, 0, 0], long: 5000, clear: 900 });
  if (fleet && fleet.draw) space.draw = t => fleet.draw(t);
  yield;
  const door = (a, b, x, z, ax, d) => ({ rooms: [a, b], box: ax ? [x - 0.3, 0, z - 0.52, x + 0.3, 2.08, z + 0.52] : [x - 0.52, 0, z - 0.3, x + 0.52, 2.08, z + 0.3], door: d });
  const P = {
    name: "The Gather",
    rooms, movers, doors, L, space,
    uses: [],
    portals: [
      { rooms: [quay, hall], box: [19.9, 0, -1.5, 20.6, 2.75, 1.5] }, door(lock, quay, 0.25, 0, 1, doors.tail), door(mess, hall, 29, -22.25, 0, doors.mess), door(rack, hall, 47, -22.25, 0, doors.rack),
      { rooms: [mess, rack], box: [37.4, 0, -29, 38.1, 2.65, -27] }, { rooms: [rack, duct], box: [56.3, 0, -31.6, 56.7, 1.24, -30.4] }, { rooms: [duct, still], box: [56.8, 0, -31.6, 57.1, 1.24, -30.4] },
      { rooms: [still, duct2], box: [64.4, 0, -22.65, 65.6, 1.24, -22.4] }, { rooms: [duct2, ammet], box: [64.4, 0, -21.1, 65.6, 1.24, -20.85] }, door(ammet, hall, 56.75, -14, 1, doors.ammet), { rooms: [ammet, duct3], box: [64.4, 0, -8.15, 65.6, 1.24, -7.85] }, { rooms: [duct3, mast], box: [64.4, 0, -6.15, 65.6, 1.24, -5.9] },
      door(mast, hall, 56.75, 0, 1, doors.mast), door(lines, hall, 56.75, 14, 1, doors.lines), door(lines, cab, 65, 14, 1, doors.car), door(gallery, hall, 41, 22.25, 0, doors.toll), door(gallery, table, 25.75, 28, 1, doors.table), { rooms: [inside, hall], box: [34.6, 5, -0.65, 35.5, 7.15, 0.65] },
    ],
    spawn: [41, 20.5, -Math.PI / 2],
    spots: {},
    table: { at: [19.5, 0.815, 28], yaw: 0, stand: [19.7, 26.7, Math.PI / 2], up: [19.6, 29.0, 0] },
    nav: [0, -35.2, 67.6, 34.2],
    foes: [], guns: [],
    shout: 12,
    ground: () => 0,
    steams: [{ at: [59.4, 0.1, -27.4], r: 1.6 }, { at: [65.6, 0.1, -28.9], r: 1.4 }],
    ringDeaf: [{ box: [57, -35, 67, -22.5], why: "steam" }, { box: [56.3, -31.8, 57, -30.2], why: "metal" }, { box: [64.2, -22.7, 65.8, -20.9], why: "metal" }, { box: [64.2, -8, 65.8, -6], why: "metal" }],
    notice: () => {},
    ready: () => typeof gatherReady === "function" && gatherReady(),
    tick: dt => (ticks.forEach(f => f(dt)), typeof gatherTick === "function" && gatherTick(dt)),
  }; // prettier-ignore
  return P;
});

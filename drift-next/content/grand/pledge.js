// ===== the Deep Pledge: the place (Vault). Forty years of what the Well could not buy back, on an endless rail. What happens there: js/72-pledge.js =====
// PLAN, metres; x east, z south. The hall is x 0..20, z 0..18, its roof at 15; in its middle a hole, x 4.4..15.6, z 4.2..13.8, that goes on down.
//   floor (0)      four galleries round the hole. West: the hoist's gate (z 9). South west: the switch house (z 12.2..15.2). North west corner: Tamo's bench.
//   first (3.6)    west and north as far as x 8. Stair A comes up to it along the south wall (foot x 8.2, top x 3.7)
//   second (7.2)   north from x 12.4, east. Stair B along the north wall (x 8 to 12.4)
//   third (10.8)   south, and west to the hoist's shaft with its ladder (z 9). Stair C along the east wall (z 11.2 to 15.6)
// THE RIVER (PLEDGE_WAY): out of a hole high in the east wall, down across the hole to the hoist's gate, north, round the bench's corner, over the hole again
// along x 10 at the height of the floor, east, north along the east gallery and out through the north wall. Three rings (PLEDGE_RINGS) go round over and under it.
var PLEDGE_MOVE = [-12.65, 0, 24.5]; // from the Well to here: the lift's car (PLEDGE_CAR) stands west of the wall, its east side open to the hall
var PLEDGE_CAR = { x0: -1.6, x1: -0.3, z0: 8.35, z1: 9.65, h: 2.2 }, PLEDGE_HOLE = [11.2, 12.2, 2.05]; // the car, here; and its mouth in the back wall of Tamo's back room, there
const PLEDGE_LV = [0, 3.6, 7.2, 10.8], PLEDGE_VOID = [4.4, 4.2, 15.6, 13.8], PLEDGE_H = 15, PLEDGE_NO = 2291; // prettier-ignore
const PLEDGEC = { rust: [0.42, 0.25, 0.16], old: [0.27, 0.25, 0.29], ochre: [0.55, 0.39, 0.18], bone: [0.52, 0.46, 0.37], teal: [0.18, 0.29, 0.31], wine: [0.38, 0.15, 0.14], ink: [0.15, 0.17, 0.24], moss: [0.27, 0.3, 0.19], brass: [0.62, 0.46, 0.2], iron: [0.34, 0.33, 0.37] }; // prettier-ignore
const PLEDGE_CLOTH = [[0.36, 0.17, 0.14], [0.2, 0.24, 0.34], [0.46, 0.38, 0.27], [0.27, 0.29, 0.19], [0.17, 0.27, 0.29], [0.5, 0.31, 0.16], [0.3, 0.27, 0.29], [0.42, 0.4, 0.38], [0.24, 0.17, 0.15], [0.44, 0.24, 0.2]]; // prettier-ignore

// ---------- the ways of the chains ----------
// points and round corners made into one line with even steps: at(s, out) writes where s metres on it is, and which way it goes
function pledgeLine(pts, shut) {
  const L = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p = pts[i], r = p[3] || 0, a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; // prettier-ignore
    if (!r || (!shut && (!i || i === n - 1))) { L.push([p[0], p[1], p[2]]); continue; } // prettier-ignore
    const d0 = [a[0] - p[0], a[2] - p[2]], d1 = [b[0] - p[0], b[2] - p[2]], l0 = len2(...d0), l1 = len2(...d1), y0 = lerp(p[1], a[1], r / l0), y1 = lerp(p[1], b[1], r / l1); // prettier-ignore
    for (let k = 0; k <= 10; k++) {
      const q = (k / 10) * Math.PI * 0.5, u = r * (1 - Math.sin(q)), v = r * (1 - Math.cos(q)); // (a quarter of a round, between two ways at right angles)
      L.push([p[0] + (d0[0] / l0) * u + (d1[0] / l1) * v, lerp(y0, y1, k / 10), p[2] + (d0[1] / l0) * u + (d1[1] / l1) * v]);
    }
  }
  if (shut) L.push(L[0]);
  const at = new Float64Array(L.length);
  for (let i = 1; i < L.length; i++) at[i] = at[i - 1] + len3(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1], L[i][2] - L[i - 1][2]);
  const long = at[L.length - 1];
  // (evenly: a table every 10 cm: x, y, z, and the way it goes)
  const N = Math.ceil(long * 10), T = new Float64Array((N + 1) * 6); // prettier-ignore
  for (let i = 0, k = 0; i <= N; i++) {
    const s = Math.min(long, i / 10);
    while (k < L.length - 2 && at[k + 1] < s) k++;
    const u = (s - at[k]) / (at[k + 1] - at[k] || 1);
    for (let j = 0; j < 3; j++) T[i * 6 + j] = lerp(L[k][j], L[k + 1][j], clamp(u, 0, 1));
  }
  for (let i = 0; i <= N; i++) {
    const a = shut ? (i + N - 4) % N : Math.max(0, i - 4), b = shut ? (i + 4) % N : Math.min(N, i + 4); // prettier-ignore
    const x = T[b * 6] - T[a * 6], y = T[b * 6 + 1] - T[a * 6 + 1], z = T[b * 6 + 2] - T[a * 6 + 2], l = len3(x, y, z) || 1; // prettier-ignore
    ((T[i * 6 + 3] = x / l), (T[i * 6 + 4] = y / l), (T[i * 6 + 5] = z / l));
  }
  return { long, N, T, shut, pts: L };
}
const PLEDGE_WAY = pledgeLine([[22.4, 10.1, 9], [17.7, 10.1, 9], [16.6, 9.8, 9], [5.6, 3.35, 9], [4.7, 3.0, 9], [2.6, 3.0, 9, 1.6], [2.6, 3.0, 2.2, 1.6], [10, 3.0, 2.2, 1.6], [10, 3.0, 15.8, 1.6], [17.2, 3.0, 15.8, 1.6], [17.2, 3.0, -2]]); // prettier-ignore
const PLEDGE_RINGS = [6.35, 13.9, -2.1].map((y, i) => pledgeLine([[4.7 - i * 0.02, y, 4.5, 2.2], [15.3, y, 4.5, 2.2], [15.3, y, 13.5, 2.2], [4.7, y, 13.5, 2.2]], true)); // prettier-ignore
const PLEDGE_STEP = 1.1, PLEDGE_HIDE = 40; // the length of one string of things; how much of the river is behind the walls

// ---------- what hangs there. Zero is the chain; x along it, y up, z across ----------
// b(x0, y0, z0, x1, y1, z1, colour, o) builds one, turned as it hangs. Each takes: b, a number that is its own, a colour of cloth
const PLEDGE_THINGS = {
  coat(b, k, c) {
    const l = 0.95 + 0.45 * k, w = 0.21 + 0.03 * k, d = c.map(v => v * 0.74); // prettier-ignore
    b(-0.012, -0.17, -w, 0.012, -0.15, w, PLEDGEC.rust);
    b(-0.075, -0.27, -w - 0.015, 0.075, -0.17, w + 0.015, c);
    b(-0.085, -0.27 - l * 0.5, -w + 0.015, 0.085, -0.26, w - 0.015, c);
    b(-0.1, -0.27 - l, -w - 0.01, 0.1, -0.27 - l * 0.5, w + 0.01, d);
    for (const s of [-1, 1]) b(-0.06, -0.85 - 0.1 * k, s * (w - 0.005), 0.06, -0.2, s * (w + 0.1), c.map(v => v * 0.88));
    b(-0.06, -0.2, -0.075, 0.075, -0.11, 0.075, d);
    b(0.086, -0.27 - l * 0.96, -0.012, 0.106, -0.28, 0.012, d);
  },
  smock(b, k, c) {
    b(-0.012, -0.16, -0.19, 0.012, -0.14, 0.19, PLEDGEC.iron);
    b(-0.05, -0.75, -0.18, 0.05, -0.16, 0.18, c);
    for (const s of [-1, 1]) (b(-0.055, -1.55 - 0.2 * k, s * 0.02, 0.055, -0.75, s * 0.17, c.map(v => v * 0.8)), b(-0.045, -0.7, s * 0.18, 0.045, -0.18, s * 0.26, c.map(v => v * 0.9)));
    b(0.05, -0.62, -0.08, 0.058, -0.42, 0.08, PLEDGEC.bone);
  },
  arm(b, k) {
    const m = k > 0.5 ? [0.52, 0.42, 0.33] : [0.4, 0.42, 0.46], j = [0.24, 0.22, 0.24]; // prettier-ignore
    b(-0.008, -0.2, -0.008, 0.008, -0.1, 0.008, j);
    b(-0.07, -0.42, -0.07, 0.07, -0.2, 0.07, m), b(-0.055, -0.5, -0.055, 0.055, -0.42, 0.055, m), b(-0.05, -0.6, -0.06, 0.05, -0.5, 0.06, j);
    b(-0.035, -0.84, -0.045, -0.008, -0.58, 0.02, m), b(0.01, -0.84, -0.02, 0.035, -0.58, 0.045, PLEDGEC.brass), b(-0.045, -0.88, -0.045, 0.045, -0.83, 0.045, j);
    b(-0.024, -0.97, -0.05, 0.024, -0.88, 0.05, m);
    for (let i = 0; i < 4; i++) (b(-0.012, -1.04 - 0.01 * (i % 3), -0.048 + i * 0.026, 0.014, -0.97, -0.028 + i * 0.026, m), b(0.004, -1.09, -0.047 + i * 0.026, 0.028, -1.03, -0.029 + i * 0.026, j));
    b(-0.02, -0.98, 0.05, 0.02, -0.92, 0.078, m);
  },
  leg(b, k) {
    const m = k > 0.4 ? [0.5, 0.36, 0.24] : [0.36, 0.38, 0.42], j = [0.22, 0.2, 0.22]; // prettier-ignore
    b(-0.09, -0.4, -0.09, 0.09, -0.12, 0.09, m), b(-0.07, -0.55, -0.07, 0.07, -0.4, 0.07, m), b(-0.06, -0.66, -0.06, 0.06, -0.54, 0.06, j);
    b(-0.02, -1.02, -0.02, 0.02, -0.64, 0.02, PLEDGEC.iron), b(-0.045, -0.95, -0.03, -0.02, -0.7, 0.03, m), b(-0.05, -1.1, -0.04, 0.15, -1.02, 0.04, j);
  },
  helmet(b, k) {
    const c = [[0.5, 0.33, 0.16], [0.4, 0.42, 0.44], [0.35, 0.18, 0.15]][Math.floor(k * 2.99)]; // prettier-ignore
    b(-0.006, -0.3, -0.006, 0.006, -0.1, 0.006, BLACK);
    b(-0.09, -0.36, -0.08, 0.09, -0.3, 0.08, c), b(-0.13, -0.56, -0.115, 0.13, -0.35, 0.115, c), b(-0.11, -0.62, -0.1, 0.11, -0.55, 0.1, c.map(v => v * 0.6));
    b(0.13, -0.53, -0.09, 0.14, -0.4, 0.09, [0.1, 0.13, 0.17], { wet: 0.8 }), b(-0.13, -0.57, -0.119, 0.05, -0.54, 0.119, PLEDGEC.iron);
  },
  lamp(b, k) {
    const c = [0.32, 0.27, 0.22], lit = k > 0.8; // prettier-ignore
    b(-0.006, -0.42, -0.006, 0.006, -0.08, 0.006, BLACK);
    b(-0.045, -0.46, -0.045, 0.045, -0.42, 0.045, c), b(-0.075, -0.5, -0.075, 0.075, -0.46, 0.075, c), b(-0.075, -0.75, -0.075, 0.075, -0.71, 0.075, c);
    for (const x of [-1, 1]) for (const z of [-1, 1]) b(x * 0.07 - 0.007, -0.72, z * 0.07 - 0.007, x * 0.07 + 0.007, -0.49, z * 0.07 + 0.007, c);
    lit ? b(-0.03, -0.69, -0.03, 0.03, -0.55, 0.03, [1, 0.62, 0.28], { glow: 0.35, lampless: true }) : b(-0.045, -0.7, -0.045, 0.045, -0.51, 0.045, [0.2, 0.22, 0.24], { wet: 0.7 });
  },
  bell(b, k) {
    const c = [0.55, 0.4, 0.17], h = 0.7 + 0.6 * k; // prettier-ignore
    b(-0.01, -0.3, -0.01, 0.01, -0.08, 0.01, PLEDGEC.iron), b(-0.03, -0.36, -0.06, 0.03, -0.29, 0.06, PLEDGEC.iron);
    for (const [w, y0, y1] of [[0.09, 0.36, 0.44], [0.13, 0.43, 0.6], [0.16, 0.58, 0.76], [0.21, 0.74, 0.83]]) (b(-w * h, -0.36 - (y1 - 0.36) * h, -w * h * 0.75, w * h, -0.36 - (y0 - 0.36) * h, w * h * 0.75, c), b(-w * h * 0.75, -0.36 - (y1 - 0.361) * h, -w * h, w * h * 0.75, -0.36 - (y0 - 0.361) * h, w * h, c)); // prettier-ignore
    b(-0.03, -0.42 - 0.47 * h, -0.03, 0.03, -0.36 - 0.44 * h, 0.03, BLACK);
  },
  tool(b, k) {
    const c = k > 0.5 ? [0.42, 0.4, 0.42] : [0.44, 0.28, 0.17], l = 0.6 + 0.5 * k; // prettier-ignore
    b(-0.02, -0.16 - l, -0.012, 0.02, -0.12, 0.012, c), b(-0.075, -0.3 - l, -0.02, -0.02, -0.14 - l, 0.02, c), b(0.02, -0.28 - l, -0.02, 0.07, -0.14 - l, 0.02, c), b(-0.075, -0.19 - l, -0.021, 0.07, -0.12 - l, 0.021, c), b(-0.028, -0.3, -0.018, 0.028, -0.12, 0.018, PLEDGEC.wine, { kind: "rubber" });
  },
  saw(b, k) {
    b(-0.012, -0.95, -0.05 - 0.05 * k, 0.012, -0.3, 0.09, [0.46, 0.45, 0.46]), b(-0.022, -0.32, -0.07, 0.022, -0.12, 0.1, [0.42, 0.26, 0.15]), b(-0.024, -0.25, -0.03, 0.024, -0.18, 0.06, BLACK);
  },
  lute(b, k, c) {
    const w = [0.5, 0.29, 0.15]; // prettier-ignore
    b(-0.02, -0.66, -0.025, 0.02, -0.1, 0.025, [0.3, 0.18, 0.11]), b(-0.03, -0.2, -0.05, 0.03, -0.1, 0.05, [0.26, 0.16, 0.1]);
    b(-0.05, -0.8, -0.1, 0.05, -0.64, 0.1, w), b(-0.055, -1.05, -0.15, 0.055, -0.78, 0.15, w), b(-0.05, -1.12, -0.11, 0.05, -1.04, 0.11, w);
    b(0.055, -0.9, -0.045, 0.058, -0.8, 0.045, BLACK), b(0.05, -1.02, -0.05, 0.07, -0.99, 0.05, [0.3, 0.18, 0.11]);
    for (const z of [-0.015, 0, 0.015]) b(0.064, -1.0, z - 0.0015, 0.067, -0.16, z + 0.0015, [0.8, 0.74, 0.6]);
  },
  horn(b, k) {
    const c = [0.6, 0.44, 0.18]; // prettier-ignore
    b(-0.012, -0.5, -0.012, 0.012, -0.12, 0.012, c), b(-0.02, -0.7, -0.02, 0.02, -0.48, 0.02, c), b(-0.04, -0.82, -0.04, 0.04, -0.69, 0.04, c), b(-0.075, -0.92, -0.075, 0.075, -0.81, 0.075, c), b(-0.12, -0.96, -0.12, 0.12, -0.91, 0.12, c);
    b(0.012, -0.42, -0.012, 0.09, -0.395, 0.012, c), b(0.066, -0.6, -0.012, 0.09, -0.4, 0.012, c), b(0.01, -0.6, -0.012, 0.09, -0.575, 0.012, c);
  },
  drum(b, k, c) {
    const w = 0.17 + 0.09 * k, h = 0.3 + 0.12 * k; // prettier-ignore
    for (const s of [-1, 1]) b(s * w * 0.6 - 0.006, -0.42, -0.006, s * w * 0.6 + 0.006, -0.1, 0.006, BLACK);
    for (const [p, q] of [[1, 0.42], [0.92, 0.72], [0.72, 0.92], [0.42, 1]]) b(-w * p, -0.42 - h, -w * q, w * p, -0.42, w * q, c);
    for (const y of [-0.44, -0.42 - h]) for (const [p, q] of [[1.03, 0.45], [0.75, 0.95], [0.45, 1.03]]) b(-w * p, y, -w * q, w * p, y + 0.03, w * q, PLEDGEC.bone);
  },
  kettle(b, k) {
    const c = k > 0.5 ? [0.44, 0.27, 0.16] : [0.36, 0.36, 0.39]; // prettier-ignore
    for (const s of [-1, 1]) b(-0.008, -0.34, s * 0.09 - 0.006, 0.008, -0.12, s * 0.09 + 0.006, BLACK);
    b(-0.11, -0.55, -0.09, 0.11, -0.36, 0.09, c), b(-0.09, -0.57, -0.11, 0.09, -0.35, 0.11, c), b(-0.05, -0.35, -0.05, 0.05, -0.32, 0.05, c), b(0.11, -0.44, -0.02, 0.17, -0.4, 0.02, c), b(0.15, -0.42, -0.015, 0.18, -0.34, 0.015, c);
  },
  pans(b, k) {
    for (let i = 0; i < 3; i++) { const x = -0.12 + i * 0.12, l = 0.3 + 0.13 * i, r = 0.08 + 0.02 * i; b(x - 0.008, -0.12 - l, -0.014, x + 0.008, -0.1, 0.014, PLEDGEC.iron), b(x - 0.018, -0.12 - l - r * 2, -r, x + 0.018, -0.12 - l, r, [0.3, 0.28, 0.29]); } // prettier-ignore
  },
  boots(b, k, c) {
    for (const [x, s] of [[-0.07, 1], [0.06, -1]]) (b(x - 0.045, -0.5, -0.055, x + 0.045, -0.2, 0.055, [0.24, 0.17, 0.13], { kind: "rubber" }), b(x - 0.045, -0.6, -0.055, x + 0.045, -0.5, 0.17, [0.24, 0.17, 0.13], { kind: "rubber" }), b(x - 0.05, -0.625, -0.06, x + 0.05, -0.6, 0.175, [0.5, 0.38, 0.24], { kind: "rubber" }), b(x - 0.005, -0.2, -0.005, x + 0.005, -0.1, 0.005, BLACK));
  },
  cart(b, k) {
    const c = [0.52, 0.2, 0.14]; // (a child's)
    b(-0.004, -0.5, -0.004, 0.004, -0.1, 0.004, PLEDGEC.bone);
    b(-0.13, -0.6, -0.08, 0.13, -0.5, 0.08, c), b(-0.11, -0.51, -0.06, 0.11, -0.49, 0.06, BLACK), b(0.02, -0.5, -0.07, 0.12, -0.4, 0.07, PLEDGEC.ochre);
    for (const x of [-0.08, 0.08]) for (const s of [-1, 1]) (b(x - 0.045, -0.645, s * 0.085 - 0.012, x + 0.045, -0.585, s * 0.085 + 0.012, [0.2, 0.18, 0.18]), b(x - 0.03, -0.66, s * 0.085 - 0.013, x + 0.03, -0.57, s * 0.085 + 0.013, [0.2, 0.18, 0.18]));
  },
  doll(b, k, c) {
    b(-0.004, -0.3, -0.004, 0.004, -0.1, 0.004, PLEDGEC.bone);
    b(-0.045, -0.4, -0.045, 0.045, -0.3, 0.045, [0.6, 0.45, 0.34], { kind: "cloth" }), b(-0.05, -0.34, -0.05, 0.03, -0.285, 0.05, [0.18, 0.13, 0.11]), b(-0.04, -0.58, -0.065, 0.04, -0.4, 0.065, c);
    for (const s of [-1, 1]) (b(-0.02, -0.7, s * 0.015, 0.02, -0.58, s * 0.05, [0.6, 0.45, 0.34], { kind: "cloth" }), b(-0.018, -0.55, s * 0.065, 0.018, -0.41, s * 0.095, c));
  },
  case(b, k, c) {
    const w = 0.24 + 0.1 * k, h = 0.26 + 0.1 * k; // prettier-ignore
    b(-0.05, -0.2, -0.012, -0.03, -0.1, 0.012, BLACK), b(0.03, -0.2, -0.012, 0.05, -0.1, 0.012, BLACK), b(-0.05, -0.2, -0.014, 0.05, -0.17, 0.014, BLACK);
    b(-w, -0.2 - h, -0.07, w, -0.2, 0.07, c, { kind: "rubber" });
    for (const s of [-1, 1]) (b(s * w * 0.55 - 0.02, -0.205 - h, -0.075, s * w * 0.55 + 0.02, -0.195, 0.075, [0.24, 0.16, 0.1]), b(s * w * 0.55 - 0.018, -0.3, 0.075, s * w * 0.55 + 0.018, -0.26, 0.085, PLEDGEC.brass));
  },
  chair(b, k, c) {
    const w = [0.4, 0.26, 0.15]; // (hung by its back, upside down as it was left)
    b(-0.19, -0.2, -0.02, 0.19, -0.14, 0.02, w);
    for (const s of [-1, 1]) (b(s * 0.18 - 0.02, -1.0, -0.02, s * 0.18 + 0.02, -0.14, 0.02, w), b(s * 0.18 - 0.02, -1.0, 0.32, s * 0.18 + 0.02, -0.56, 0.36, w));
    b(-0.2, -0.6, -0.02, 0.2, -0.55, 0.37, w), b(-0.17, -0.55, 0.02, 0.17, -0.52, 0.34, c), b(-0.18, -0.36, -0.015, 0.18, -0.31, 0.015, w);
  },
  cot(b, k, c) {
    const w = [0.46, 0.4, 0.33]; // prettier-ignore
    for (const x of [-0.26, 0.26]) for (const z of [-0.15, 0.15]) b(x - 0.006, -0.62, z - 0.006, x + 0.006, -0.08, z + 0.006, BLACK);
    b(-0.3, -0.9, -0.18, 0.3, -0.86, 0.18, w);
    for (const z of [-0.18, 0.165]) for (let i = 0; i < 6; i++) b(-0.29 + i * 0.113, -0.87, z, -0.265 + i * 0.113, -0.62, z + 0.015, w);
    for (const z of [-0.18, 0.165]) b(-0.3, -0.63, z - 0.004, 0.3, -0.6, z + 0.019, w);
    for (const x of [-0.3, 0.28]) b(x, -0.88, -0.17, x + 0.02, -0.55, 0.17, w);
    b(-0.27, -0.86, -0.15, 0.27, -0.8, 0.15, c);
  },
  mirror(b, k) {
    b(-0.16, -0.95, -0.02, 0.16, -0.2, 0.02, PLEDGEC.ochre), b(-0.13, -0.92, 0.02, 0.13, -0.23, 0.024, [0.42, 0.5, 0.54], { wet: 1 }), b(-0.13, -0.92, -0.024, 0.13, -0.23, -0.02, [0.2, 0.16, 0.13]), b(-0.005, -0.2, -0.005, 0.005, -0.08, 0.005, BLACK);
  },
  crutch(b, k) {
    const w = [0.42, 0.3, 0.19]; // prettier-ignore
    b(-0.015, -1.5, -0.015, 0.015, -0.85, 0.015, w), b(-0.02, -1.54, -0.02, 0.02, -1.5, 0.02, BLACK, { kind: "rubber" });
    for (const s of [-1, 1]) b(-0.013, -0.88, s * 0.05 - 0.012, 0.013, -0.18, s * 0.05 + 0.012, w);
    b(-0.025, -0.19, -0.1, 0.025, -0.13, 0.1, PLEDGEC.bone, { kind: "cloth" }), b(-0.02, -0.55, -0.05, 0.02, -0.52, 0.05, w);
  },
  clock(b, k) {
    const c = [0.36, 0.23, 0.14]; // prettier-ignore
    b(-0.01, -0.22, -0.01, 0.01, -0.09, 0.01, BLACK);
    for (const [p, q] of [[1, 0.42], [0.72, 0.8], [0.42, 1]]) b(-0.16 * p, -0.38 - 0.16 * q, -0.05, 0.16 * p, -0.38 + 0.16 * q, 0.05, c);
    for (const z of [-1, 1]) (b(-0.11, -0.47, z > 0 ? 0.05 : -0.054, 0.11, -0.29, z > 0 ? 0.054 : -0.05, PLEDGEC.bone), b(-0.006, -0.4, z > 0 ? 0.054 : -0.058, 0.006, -0.31, z > 0 ? 0.058 : -0.054, BLACK), b(-0.006, -0.39, z > 0 ? 0.054 : -0.058, 0.06, -0.375, z > 0 ? 0.058 : -0.054, BLACK));
  },
  // ---- the few that matter ----
  // a wire cradle under a ticket: hammer and slide, held as they sat in the gun; from a few steps off it is a pistol with nothing in it
  cradle(put) {
    // (a little larger than it is in your hand, and wiped: it has to be known from the lift)
    const b = (x0, y0, z0, x1, y1, z1, c, q) => put(x0 * 1.4, -1.1 + (y0 + 1.1) * 1.4, z0 * 1.5, x1 * 1.4, y1 > -0.1 ? y1 : -1.1 + (y1 + 1.1) * 1.4, z1 * 1.5, c, q);
    const w = [0.78, 0.62, 0.38], g = [0.5, 0.52, 0.6]; // prettier-ignore
    b(-0.012, -0.95, -0.012, 0.012, -0.08, 0.012, PLEDGEC.iron);
    for (const x of [-0.17, 0.17]) for (const z of [-0.06, 0.06]) b(x - 0.004, -1.42, z - 0.004, x + 0.004, -0.98, z + 0.004, w);
    for (const y of [-1.42, -0.98]) for (const z of [-0.06, 0.06]) b(-0.17, y - 0.004, z - 0.004, 0.17, y + 0.004, z + 0.004, w);
    for (const y of [-1.42, -0.98]) for (const x of [-0.17, 0, 0.17]) b(x - 0.004, y - 0.0045, -0.06, x + 0.004, y + 0.0045, 0.06, w);
    b(-0.012, -1.0, -0.06, 0.012, -0.94, 0.06, w);
    // (the slide, its worn edge, the hammer at the back, the bent wire that stands in for the grip)
    b(-0.13, -1.19, -0.018, 0.15, -1.125, 0.018, g, { wear: 1 }), b(-0.13, -1.125, -0.012, 0.15, -1.115, 0.012, [0.5, 0.42, 0.28], { wear: 1 }), b(0.15, -1.175, -0.011, 0.19, -1.145, 0.011, [0.34, 0.33, 0.36], { wear: 1 });
    b(-0.165, -1.165, -0.008, -0.125, -1.09, 0.008, PLEDGEC.brass, { wear: 1 }), b(-0.08, -1.215, -0.013, 0.1, -1.19, 0.013, g), b(-0.12, -1.36, -0.006, -0.108, -1.19, 0.006, w), b(-0.075, -1.36, -0.006, -0.063, -1.21, 0.006, w), b(-0.12, -1.364, -0.0065, -0.063, -1.352, 0.0065, w);
    for (const x of [-0.05, 0.07]) b(x - 0.003, -1.12, -0.003, x + 0.003, -0.985, 0.003, w);
  },
  clerk(b) { // a small pistol in an open tin
    b(-0.006, -1.0, -0.006, 0.006, -0.08, 0.006, BLACK), b(-0.14, -1.1, -0.09, 0.14, -1.085, 0.09, PLEDGEC.teal);
    for (const s of [-1, 1]) (b(-0.14, -1.09, s * 0.09 - 0.005, 0.14, -1.03, s * 0.09 + 0.005, PLEDGEC.teal), b(s * 0.14 - 0.005, -1.03, -0.09, s * 0.14 + 0.005, -0.99, 0.09, BLACK), b(-0.01, -1.0, s * 0.045 - 0.045, 0.01, -0.985, s * 0.045 + 0.045, BLACK));
    b(-0.06, -1.085, -0.03, 0.09, -1.055, 0.0, [0.42, 0.4, 0.4]), b(-0.06, -1.085, 0.0, -0.02, -1.06, 0.07, PLEDGEC.bone);
  },
  hammer(b) { // a wrecker's hammer
    b(-0.02, -1.25, -0.02, 0.02, -0.14, 0.02, [0.45, 0.31, 0.18]), b(-0.045, -1.4, -0.12, 0.045, -1.24, 0.12, [0.3, 0.3, 0.34]), b(-0.05, -1.4, -0.125, 0.05, -1.24, -0.09, [0.5, 0.42, 0.3]), b(-0.024, -0.3, -0.024, 0.024, -0.14, 0.024, PLEDGEC.wine, { kind: "cloth" });
  },
  baton(b) { // a guard's stick on its belt
    b(-0.012, -0.9, -0.14, 0.012, -0.12, -0.11, [0.2, 0.14, 0.1], { kind: "rubber" }), b(-0.012, -0.9, 0.11, 0.012, -0.12, 0.14, [0.2, 0.14, 0.1], { kind: "rubber" }), b(-0.013, -0.95, -0.14, 0.013, -0.89, 0.14, [0.2, 0.14, 0.1], { kind: "rubber" });
    b(-0.022, -1.3, -0.022, 0.022, -0.86, 0.022, [0.2, 0.22, 0.28]), b(-0.028, -1.36, -0.028, 0.028, -1.3, 0.028, PLEDGEC.brass), b(0.012, -0.94, -0.03, 0.02, -0.89, 0.03, PLEDGEC.brass);
  },
}; // prettier-ignore
const PLEDGE_MIX = ["coat", "coat", "tool", "coat", "smock", "helmet", "coat", "arm", "kettle", "coat", "lamp", "smock", "boots", "coat", "lute", "case", "coat", "bell", "leg", "coat", "cart", "pans", "coat", "horn", "smock", "crutch", "coat", "saw", "doll", "coat", "clock", "drum", "mirror", "chair", "coat", "cot"]; // prettier-ignore
const PLEDGE_WIDE = { cot: 0.68, chair: 0.5, case: 0.6, drum: 0.5, mirror: 0.42, pans: 0.42, horn: 0.32, cradle: 0.5, clerk: 0.36, helmet: 0.32, bell: 0.42, clock: 0.38, cart: 0.32, kettle: 0.38, coat: 0.25, smock: 0.2 }; // prettier-ignore
// the numbers on the strings that come before and after yours, and what the special ones carry (js/72 has their words)
const PLEDGE_SPECIAL = { 9: ["cradle"], 4: ["clerk"], 12: ["hammer"], 15: ["baton"], 6: ["bell"], 2: ["cot"], 18: ["lute"], 21: ["arm"], 24: ["doll"], 27: ["horn"], 31: ["case"], 35: ["helmet"], 39: ["clock"] }; // prettier-ignore
// one string of the river: number i, `long` metres of chain. o.lite: seen from far only. Returns the mover
function pledgeString(room, i, long, seed, o = {}) {
  const m = new Mover((o.name || "river") + i, room, [0, -30, 0]), S = o.lite ? null : PLEDGE_SPECIAL[i], shade = o.cast ? {} : { noShadow: true }; // prettier-ignore
  m.fx = true;
  let own = false;
  const hang = (kind, x, ry, k, c) => {
    const p = [x, 0, 0], cloth = /coat|smock/.test(kind); // prettier-ignore
    const b = (x0, y0, z0, x1, y1, z1, col, q = {}) => m.box(x + x0, y0, z0, x + x1, y1, z1, col, { solid: false, wear: 1, kind: cloth && col !== PLEDGEC.rust ? "cloth" : "steel", ...shade, ...q, turn: [0, ry, 0], pivot: p, own }); // prettier-ignore
    if (!o.lite || !cloth) b(-0.008, -0.17, -0.008, 0.008, -0.03, 0.008, PLEDGEC.iron);
    PLEDGE_THINGS[kind](b, k, c);
  };
  // the chain itself, link by link
  for (let x = -long / 2, n = 0; x < long / 2 - 0.02; x += o.lite ? 0.3 : 0.14, n++) m.box(x, n % 2 ? -0.03 : -0.012, n % 2 ? -0.012 : -0.03, x + (o.lite ? 0.24 : 0.15), n % 2 ? 0.03 : 0.012, n % 2 ? 0.012 : 0.03, [0.33, 0.3, 0.3], { solid: false, wear: 1, ...shade });
  m.kinds = [];
  let x = -long / 2 + 0.1, n = 0; // prettier-ignore
  while (x < long / 2 - 0.12) {
    const r = hash(seed * 3.7 + i * 7.13 + n * 2.71), k = hash(seed + i * 3.3 + n * 5.9), mid = S && x + 0.25 > 0 && !m.special; // prettier-ignore
    let kind = mid ? S[0] : PLEDGE_MIX[Math.floor(r * 0.9999 * PLEDGE_MIX.length)];
    if (S && !mid && !["coat", "smock"].includes(kind)) kind = "coat"; // (beside a special one only coats, thinly, so that you see it)
    const w = PLEDGE_WIDE[kind] || 0.24;
    if (x + w > long / 2 + 0.12) { if (n && w > 0.3) { x += 0.12; n++; continue; } } // prettier-ignore
    if ((own = !!mid)) (m.special = kind), (x = Math.max(x, S[0] === "cot" ? -0.34 : -0.25));
    if (!(S && !mid && Math.abs(x + w / 2) < 0.4)) (hang(kind, x + w / 2, mid ? 0 : /coat|smock/.test(kind) ? (k - 0.5) * 1.5 + (r > 0.6 ? 0.7 : 0) : (k - 0.5) * 1.1, k, PLEDGE_CLOTH[Math.floor(hash(seed * 2 + i * 1.9 + n * 4.3) * 9.99)]), m.kinds.push(kind));
    // (what is short hangs on a longer cord, and something else hangs over it: the river is as deep as a coat is long)
    const low = { helmet: 0.75, kettle: 0.8, boots: 0.75, cart: 0.9, doll: 0.75, lamp: 0.7, horn: 0.6, pans: 0.6, bell: 0.55, case: 0.8, clock: 0.9, drum: 0.6 }[kind]; // prettier-ignore
    if (low && !S && !o.lite) {
      const k2 = hash(i * 1.3 + n * 8.1), more = ["kettle", "boots", "lamp", "pans", "doll", "helmet", "tool", "horn"][Math.floor(k2 * 7.99)], from = m.list.length; // prettier-ignore
      hang(more, x + w / 2 + 0.02, (k2 - 0.5) * 2, k2, PLEDGE_CLOTH[Math.floor(k2 * 9.99)]);
      for (const b of m.list.slice(from)) ((b.a[1] -= low), (b.b[1] -= low));
      m.box(x + w / 2 + 0.017, -low - 0.1, -0.003, x + w / 2 + 0.023, -0.05, 0.003, BLACK, { solid: false, noShadow: true });
    }
    x += w + (o.lite ? 0.12 : 0.03) + (mid ? 0.1 : 0);
    n++;
  }
  if (S || (!o.lite && i % 3 === 0)) {
    // its ticket: a tin plate with the number, both ways
    const y = S ? -0.72 : -0.4, X = S && S[0] !== "cradle" ? 0.2 : 0.02, q = { solid: false, wear: 0.6, ...shade }, W = S && S[0] === "cradle" ? 0.15 : 0.1; // prettier-ignore
    if (S) q.own = true;
    if (S && S[0] !== "cradle") m.box(X - 0.004, y + 0.1, -0.004, X + 0.004, -0.02, 0.004, PLEDGEC.iron, q);
    if (S) {
      m.box(X - W, y - W * 0.42, -0.014, X + W, y + W * 0.5, 0.014, [0.66, 0.56, 0.38], q);
      for (const s of [-1, 1]) digits((u0, v0, d0, u1, v1, d1, c, z) => m.box(u0, v0, s * d0, u1, v1, s * d1, c, { ...z, ...q }), PLEDGE_NO + i - 9, X, y - W * 0.22, 0.0145, W * 0.5, [0.09, 0.06, 0.05], s); // prettier-ignore
    } else m.box(0.03, y - 0.05, -0.27, 0.15, y + 0.03, -0.265, [0.6, 0.52, 0.37], q);
  }
  return m;
}
// put string m at s metres on line L, swung aside by a (radians), its zero in the middle of it
function pledgeAt(m, L, s, a = 0) {
  const T = L.T, f = clamp(s * 10, 0, L.N), i = Math.min(L.N - 1, Math.floor(f)) * 6, u = f - i / 6, M = m.mat; // prettier-ignore
  const tx = T[i + 3], ty = T[i + 4], tz = T[i + 5], h = Math.sqrt(tx * tx + tz * tz) || 1, nx = -tz / h, nz = tx / h, sn = Math.sin(a), cs = Math.cos(a); // prettier-ignore
  M[0] = tx; M[1] = ty; M[2] = tz; // prettier-ignore
  M[4] = nx * sn; M[5] = cs; M[6] = nz * sn; // prettier-ignore
  M[8] = nx * cs; M[9] = -sn; M[10] = nz * cs; // prettier-ignore
  for (let k = 0; k < 3; k++) m.at[k] = M[12 + k] = T[i + k] + (T[i + 6 + k] - T[i + k]) * u;
}

// ---------- pieces of the hall ----------
// a stair whose steps climb along x: bigStair (content/bigship.js) with x and z changed over. y: the floor it starts from
const pledgeTurned = (r, y) => ({ box: (a, b, c, d, e, f, col, o) => r.box(c, b + y, a, f, e + y, d, col, o) });
const pledgeRaised = (r, y) => ({ box: (a, b, c, d, e, f, col, o) => r.box(a, b + y, c, d, e + y, f, col, o) });
// shelves on a wall, from a to b, `rows` heights, crammed: what is too small to hang
function pledgeShelf(put, a, b, rows, seed, deep = 0.42) {
  const foot = rows[0] - 0.02, top = rows[rows.length - 1] + 0.42; // prettier-ignore
  for (let u = a; u < b + 0.01; u += (b - a) / Math.max(1, Math.round((b - a) / 1.6))) put(u - 0.025, foot, 0.05, u + 0.025, top, deep, PLEDGEC.old, { wear: 1 });
  rows.forEach((v, j) => {
    put(a, v, 0.05, b, v + 0.025, deep, [0.31, 0.22, 0.15], { wear: 1 });
    for (let u = a + 0.05, i = 0; u < b - 0.08; i++) {
      const k = hash(seed + i * 3.1 + j * 7.7), w = 0.06 + 0.2 * k, h = 0.07 + 0.25 * hash(seed * 2 + i * 1.7 + j), q = hash(seed + i * 9.1 + j * 2.3); // prettier-ignore
      if (k > 0.08) put(u, v + 0.025, 0.09 + 0.08 * q, Math.min(u + w, b - 0.03), v + 0.025 + h, deep - 0.03 - 0.06 * k, q > 0.86 ? PLEDGEC.brass : PLEDGE_CLOTH[Math.floor(q * 11.5) % 10], { solid: false, wear: 1, kind: q < 0.4 ? "cloth" : "steel" });
      u += w + 0.015 + (k < 0.2 ? 0.08 : 0);
    }
  });
}
// a rail with things that hang still, from (x0, z0) to (x1, z1) at height y: `n` strings of the light kind, as boxes of the room
function pledgeStill(r, x0, z0, x1, z1, y, seed, low = 9) {
  const l = len2(x1 - x0, z1 - z0), a = Math.atan2(z1 - z0, x1 - x0), along = Math.abs(x1 - x0) > Math.abs(z1 - z0); // prettier-ignore
  along ? r.box(x0, y, z0 - 0.03, x1, y + 0.06, z0 + 0.03, 15, { wear: 1, solid: false }) : r.box(x0 - 0.03, y, z0, x0 + 0.03, y + 0.06, z1, 15, { wear: 1, solid: false });
  for (let u = 0.15, i = 0; u < l - 0.1; i++) {
    const k = hash(seed + i * 5.3), kind = PLEDGE_MIX[Math.floor(hash(seed * 1.7 + i * 2.9) * PLEDGE_MIX.length)], w = PLEDGE_WIDE[kind] || 0.24, p = [lerp(x0, x1, (u + w / 2) / l), y, lerp(z0, z1, (u + w / 2) / l)]; // prettier-ignore
    if (k > low) { u += 0.3; continue; } // prettier-ignore
    const cloth = /coat|smock/.test(kind);
    PLEDGE_THINGS[kind]((a0, b0, c0, a1, b1, c1, col, q = {}) => r.box(p[0] + a0, y + b0 + 0.04, p[2] + c0, p[0] + a1, y + b1 + 0.04, p[2] + c1, col, { solid: false, wear: 1, kind: cloth ? "cloth" : "steel", noShadow: Math.abs(b1 - b0) < 0.3, ...q, turn: [0, -a + (k - 0.5) * 0.9, 0], pivot: p }), k, PLEDGE_CLOTH[Math.floor(hash(seed + i * 1.3) * 9.99)]);
    u += w + 0.04;
  }
}
// the rail a chain runs in: a beam of short straight pieces over the line, with hangers up to `roof(x, y, z)` where there is something to hang from
function pledgeBeam(r, L, from, to, step = 0.9, c = PLEDGEC.rust) {
  const a = {}, b = {}; // prettier-ignore
  const get = (s, o) => { const i = Math.round(clamp(s, 0, L.long) * 10) * 6; o.x = L.T[i]; o.y = L.T[i + 1]; o.z = L.T[i + 2]; return o; }; // prettier-ignore
  for (let s = from; s < to - 0.01; s += step) {
    (get(s, a), get(Math.min(to, s + step), b));
    const l = len3(b.x - a.x, b.y - a.y, b.z - a.z) / 2 + 0.03, x = (a.x + b.x) / 2, y = (a.y + b.y) / 2 + 0.13, z = (a.z + b.z) / 2; // prettier-ignore
    const yaw = -Math.atan2(b.z - a.z, b.x - a.x), up = Math.asin(clamp((b.y - a.y) / (2 * (l - 0.03)), -1, 1)), t = pledgeTurn(yaw, up); // prettier-ignore
    r.box(x - l, y - 0.05, z - 0.035, x + l, y + 0.09, z + 0.035, c, { wear: 1, solid: false, ...t });
    r.box(x - l, y + 0.09, z - 0.07, x + l, y + 0.115, z + 0.07, PLEDGEC.old, { wear: 1, solid: false, ...t });
  }
}
// a turn about the upright, and then along: as the three angles a box takes (found by trying: boxes turn x, then y, then z)
const pledgeTurn = (yaw, up) => ({ turn: Math.abs(up) < 0.01 ? [0, yaw, 0] : Math.abs(Math.cos(yaw)) > 0.7 ? [0, 0, Math.cos(yaw) > 0 ? up : -up] : [Math.sin(yaw) > 0 ? up : -up, 0, 0] }); // prettier-ignore

// the lift's car, moved by (dx, dy, dz): iron walls, an open side east (the shaft goes by there; below, the hall), a mouth south with a shutter (Tamo's room; below it stays shut)
function pledgeLift(room, movers, dx, dy, dz) {
  const Q = PLEDGE_CAR, M = [0.36, 0.27, 0.21], L = { room, d: [dx, dy, dz] }; // prettier-ignore
  const c = { bounds: room.bounds, name: room.name, lamp: (x, y, z, o) => room.lamp(x + dx, y + dy, z + dz, o), box: (a, b, e, f, g, h, col, o) => room.box(a + dx, b + dy, e + dz, f + dx, g + dy, h + dz, col, o && o.pivot ? { ...o, pivot: [o.pivot[0] + dx, o.pivot[1] + dy, o.pivot[2] + dz] } : o) }; // prettier-ignore
  deckAndRoof(c, Q.x0, Q.z0, Q.x1, Q.z1, Q.h, { plate: 0.65, c: [0.3, 0.26, 0.25], roof: [0.2, 0.17, 0.17] });
  const n = hullWall(c, "N", Q.z0, Q.x0, Q.x1, Q.h, [], { mix: 0, top: 1.95, c: M, core: 0.1, plate: 0.7 }), w = hullWall(c, "W", Q.x0, Q.z0, Q.z1, Q.h, [], { mix: 0, top: 1.95, c: M, core: 0.1, plate: 0.7 }); // prettier-ignore
  for (const [x, z] of [[Q.x1 - 0.06, Q.z0], [Q.x1 - 0.06, Q.z1 - 0.06], [Q.x0, Q.z1 - 0.06]]) c.box(x, 0, z, x + 0.06, Q.h, z + 0.06, [0.3, 0.24, 0.2], { wear: 1 });
  c.box(Q.x1 - 0.08, 2.0, Q.z0, Q.x1, 2.14, Q.z1, PLEDGEC.ochre, { kind: "hazard", wear: 1, solid: false }), c.box(Q.x0, 2.05, Q.z1 - 0.05, Q.x1, 2.2, Q.z1, M, { wear: 1, solid: false });
  for (const y of [0.5, 1.0]) w(8.5, y, 0.06, 9.5, y + 0.03, 0.1, WORN, SOFT);
  c.box(Q.x1, -0.05, 8.42, Q.x1 + 0.06, 0.003, 9.58, 15, { kind: "deck" }), c.box(Q.x0 + 0.1, -0.05, Q.z1, Q.x1 - 0.1, 0.003, Q.z1 + 0.27, 15, { kind: "deck" });
  // what hangs in it: somebody's coat, a lamp on a wire, the chain you pull
  const face = c.box(-1.0, 1.9, 8.95, -0.86, 1.93, 9.09, [1, 0.8, 0.55], { glow: 0.4, solid: false });
  c.box(-0.945, 1.93, 9.005, -0.915, 2.18, 9.035, BLACK, SOFT), c.box(-1.03, 1.93, 8.92, -0.83, 1.97, 9.12, PLEDGEC.rust, SOFT);
  L.lamp = c.lamp(-0.93, 1.88, 9.02, { c: [1, 0.66, 0.34], power: 4.2, reach: 4.6, cone: 172, fill: 0.5, face });
  const pull = (L.pull = new Mover("pledgepull", room, [-1.42 + dx, 1.96 + dy, 8.6 + dz]));
  for (let i = 0; i < 9; i++) pull.box(-0.012, -0.08 * (i + 1), -0.012, 0.012, -0.08 * i - 0.01, 0.012, i % 2 ? WORN : PLEDGEC.iron, SOFT);
  pull.box(-0.03, -0.86, -0.03, 0.03, -0.72, 0.03, PLEDGEC.wine, { kind: "rubber", solid: false });
  movers.push(pull);
  // the shaft's side that goes by: a tall strip of plates, ribs and old numbers (its pattern repeats every 1.2 m)
  const rib = (L.rib = new Mover("pledgerib", room, [Q.x1 + 0.075 + dx, dy, dz]));
  for (let i = -3; i < 4; i++) {
    const y = i * 1.2;
    rib.box(0, y, 8.3, 0.025, y + 1.17, 9.7, [0.2, 0.17, 0.18], { wear: 1 }), rib.box(-0.02, y - 0.02, 8.3, 0, y + 0.14, 9.7, PLEDGEC.rust, SOFT), rib.box(-0.012, y + 0.5, 8.6, 0, y + 0.56, 9.4, PLEDGEC.old, SOFT);
  }
  movers.push(rib);
  // the shutter: iron slats, worn where forty years of hands took hold
  const sh = (L.shut = new Mover("pledgeshut", room, [dx, dy, Q.z1 + 0.05 + dz]));
  for (let i = 0; i < 14; i++) sh.box(Q.x0 + 0.1, i * 0.155, 0, Q.x1 - 0.1, i * 0.155 + 0.15, 0.03, i === 6 ? [0.46, 0.36, 0.28] : [0.3, 0.29, 0.31].map(v => v * (0.85 + 0.3 * hash(i * 3.1))), { wear: 1, solid: i > 0 });
  for (const z of [-0.012, 0.03]) sh.box(-1.15, 0.92, z, -0.75, 0.97, z + 0.012, PLEDGEC.brass, SOFT);
  Object.assign(sh, { up: 0, to: 0 }), movers.push(sh);
  L.y = dy;
  L.tick = dt => {
    if (sh.up !== sh.to) ((sh.up += clamp(sh.to - sh.up, -dt * 0.9, dt * 0.7)), (sh.at[1] = dy + sh.up * 2.08));
    if (L.v) (L.s = (L.s || 0) + L.v * dt), (rib.at[1] = dy + (L.away ? L.s : ((L.s % 1.2) + 1.2) % 1.2));
    if (L.v || L.shake) { const k = L.v ? 0.012 : L.shake; pull.at[0] = -1.42 + dx + Math.sin(performance.now() * 0.004) * k; } // prettier-ignore
  };
  sh.tick = dt => L.tick(dt);
  return L;
}
// up in the Well: the shaft behind the shutter with the car in it, and, when you have been down, what the fall left in his back room
function* pledgeWell(W) {
  const [x, y, z] = PLEDGE_MOVE, r = W.room("pawnlift", [10.95, -16.35, 12.45, -14.62, -0.5, 2.7], [0.05, 0.04, 0.036]), B = W.pawnback; // prettier-ignore
  B.lift = pledgeLift(r, W.movers, -x, -y, -z);
  B.sees.push(r), r.sees.push(B);
  W.portals.push({ rooms: [B, r], box: [PLEDGE_HOLE[0], 0, -14.85, PLEDGE_HOLE[1], PLEDGE_HOLE[2], -14.55] });
  for (const [a, b, c] of [[11.06, 11.2, 0], [12.2, 12.34, 0]]) B.box(a, 0, -14.62, b, 2.2, -14.5, PLEDGEC.ochre, { kind: "hazard", wear: 1 });
  B.box(11.06, 2.05, -14.62, 12.34, 2.24, -14.48, 15, { wear: 1 });
  yield;
  if (!fact("pledge.fell")) return;
  // dust from the floor up; three blankets, and on them what came up with you and after you: laid out, a ticket by each, for whoever comes
  for (let i = 0; i < 16; i++) { const a = 11.4 + 3.3 * hash(i * 2.7), b = -14.3 + 2.9 * hash(i * 3.9), w = 0.25 + 0.5 * hash(i); B.box(a, 0, b, Math.min(a + w, 14.4), 0.0035 + i * 0.0002, b + w * 0.6, [0.34, 0.31, 0.28], { solid: false, rim: 0, wear: 1 }); } // prettier-ignore
  const S = W.pawn, kept = fact("pledge.kept") || []; // prettier-ignore
  S.box(9.76, 0, -8.35, 11.34, 0.012, -6.9, [0.36, 0.2, 0.16], { kind: "cloth", solid: false }), S.box(9.8, 0.012, -8.31, 11.3, 0.016, -6.94, [0.42, 0.25, 0.19], { kind: "cloth", solid: false });
  if (fact("pledge.mirror") === "saved") { const M = (a, b, c, d, e, f, col, o = {}) => S.box(11.55 + a, b, -8.4 + c, 11.55 + d, e, -8.4 + f, col, { wear: 1, solid: false, ...o }); M(0, 0.02, -0.05, 1.5, 0.98, 0, [0.62, 0.42, 0.16]), M(0.08, 0.1, 0, 1.42, 0.9, 0.006, [0.5, 0.6, 0.66], { wet: 1 }); for (let i = 0; i < 9; i++) M(0.18 + i * 0.13, 0.88, 0.006, 0.24 + i * 0.13, 0.94, 0.012, PLEDGEC.wine, { kind: "cloth" }); } // prettier-ignore
  if (fact("pledge.books") === "kept") for (let i = 0; i < 14; i++) S.box(9.86 + 0.02 * hash(i), 0.016 + i * 0.05, -7.28 + 0.03 * hash(i * 3), 10.14 + 0.03 * hash(i * 5), 0.062 + i * 0.05, -7.04 + 0.02 * hash(i * 7), PLEDGE_CLOTH[(i * 7) % 10], { kind: "cloth", wear: 1, solid: false }); // prettier-ignore
  const lay = [["boots", 0.2], ["kettle", 0.5], ["lamp", 0.3], ["helmet", 0.4], ["clock", 0.4], ...kept.map(k => [k, 0.4])]; // prettier-ignore
  lay.slice(0, 8).forEach(([k, q], i) => {
    if (!PLEDGE_THINGS[k]) return;
    const px = 10.02 + (i % 4) * 0.36, pz = -8.02 + Math.floor(i / 4) * 0.66; // prettier-ignore
    // (on its back: what hung down now points south, its deep side up)
    PLEDGE_THINGS[k]((x0, y0, z0, x1, y1, z1, c, o = {}) => S.box(px + x0 * 0.85, 0.02 + (z0 + 0.12) * 0.7, pz - (y1 + 0.2) * 0.55, px + x1 * 0.85, 0.02 + (z1 + 0.12) * 0.7, pz - (y0 + 0.2) * 0.55, c, { solid: false, wear: 1, ...o }), q, PLEDGE_CLOTH[i]);
    S.box(px - 0.03, 0.017, pz - 0.06, px + 0.04, 0.02, pz - 0.02, [0.66, 0.6, 0.46], { kind: "cloth", solid: false });
  });
}
// ---------- what comes down when the chain breaks ----------
// each: a mover that waits unseen; `to` where its zero comes to lie, `at` how far on your way up (metres, js/72: PLEDGE_UP) it lets go
function* pledgeRuin(r, movers, L) {
  const o = { wear: 1 }, soft = { wear: 1, solid: false }, C = PLEDGEC; // prettier-ignore
  L.falls = [];
  const piece = (at, to, yaw, build, more = {}) => {
    const m = new Mover("pfall" + L.falls.length, r, [to[0], 60, to[2]]);
    build(m);
    if (yaw) for (const b of m.list) if (!b.turn) [b.a, b.b] = [[b.a[2] < -b.b[2] ? b.a[2] : -b.b[2], b.a[1], b.a[0]], [-b.a[2], b.b[1], b.b[0]]]; // (a quarter turn)
    Object.assign(m, { hidden: true, p: at, to, k: -1, high: 7, ...more }), movers.push(m), L.falls.push(m);
    return m;
  };
  const rack = m => {
    for (const x of [-0.8, 0.75]) for (const z of [-0.2, 0.15]) m.box(x, 0, z, x + 0.05, 0.62, z + 0.05, C.old, o);
    for (const y of [0.05, 0.4]) m.box(-0.8, y, -0.2, 0.8, y + 0.03, 0.2, [0.33, 0.23, 0.16], o);
    for (let i = 0; i < 11; i++) { const k = hash(i * 3.3); m.box(-0.75 + i * 0.135, i % 2 ? 0.43 : 0.08, -0.16, -0.64 + i * 0.135, (i % 2 ? 0.43 : 0.08) + 0.1 + 0.16 * k, 0.14, PLEDGE_CLOTH[i % 10], soft); } // prettier-ignore
  };
  const beam = l => m => (m.box(-l / 2, 0, -0.09, l / 2, 0.06, 0.09, C.rust, o), m.box(-l / 2, 0.06, -0.03, l / 2, 0.24, 0.03, C.rust, o), m.box(-l / 2, 0.24, -0.09, l / 2, 0.3, 0.09, C.rust, o), m.box(l / 2 - 0.5, 0.3, -0.05, l / 2 - 0.1, 0.42, 0.05, C.iron, soft));
  const pile = n => m => { for (let i = 0; i < n; i++) { const a = (hash(n + i * 1.7) - 0.5) * 1.1, b = (hash(n + i * 2.9) - 0.5) * 0.7, h = 0.12 + 0.3 * hash(i * 3.1), y = 0.3 * hash(i * 5.3); m.box(a - h, y, b - h * 0.7, a + h, y + 0.1 + 0.14 * hash(i), b + h * 0.7, PLEDGE_CLOTH[(i * 3 + n) % 10], { ...soft, kind: i % 3 ? "cloth" : "steel", turn: [0.3 * hash(i), i, 0.4 * hash(i * 2) - 0.2] }); } m.box(-0.35, 0, -0.25, 0.35, 0.4, 0.25, C.wine, { ...o, kind: "cloth" }); }; // prettier-ignore
  const bell = m => { for (const [w, a, b] of [[0.5, 0, 0.22], [0.42, 0.2, 0.62], [0.34, 0.6, 0.86], [0.2, 0.85, 1.0]]) (m.box(-w, a, -w * 0.72, w, b, w * 0.72, [0.56, 0.41, 0.18], o), m.box(-w * 0.72, a, -w, w * 0.72, b - 0.002, w, [0.56, 0.41, 0.18], soft)); m.box(-0.06, 0.98, -0.06, 0.06, 1.2, 0.06, C.iron, soft); }; // prettier-ignore
  const [, Y1, Y2, Y3] = PLEDGE_LV;
  piece(1.5, [6.9, 0, 15.3], 0, rack), piece(5, [2.7, Y1, 16.0], 0, pile(9)), piece(12.5, [1.95, Y1, 11.6], 1, beam(2.6)), piece(17, [1.9, Y1, 7.2], 1, rack);
  piece(24.5, [3.3, Y1, 1.75], 0, pile(12)), piece(28, [6.7, Y1, 1.85], 0, bell, { loud: true }), piece(38, [14.4, Y2, 1.75], 0, rack), piece(43.5, [16.6, Y2, 1.9], 0, pile(10));
  yield;
  L.trap = piece(-1, [19.15, Y2, 5.5], 0, m => { rack(m); for (let i = 0; i < 9; i++) m.box(-0.9 + i * 0.14, 0.63, -0.05 + 0.02 * (i % 2), -0.76 + i * 0.14, 0.69, 0.03 + 0.02 * (i % 2), C.iron, soft); }); // prettier-ignore
  L.pin = piece(-1, [0.8, Y1, 4.45], 1, rack);
  // the tall shelf with forty years of ticket books, that comes down across the foot of the last stair; and what comes down after it
  const books = m => {
    for (const x of [-1.02, 0.97]) m.box(x, 0, -0.22, x + 0.05, 1.75, 0.22, C.old, o);
    for (const [y, d] of [[0.06, 0.21], [0.5, 0.21], [0.94, 0.21], [1.38, 0.21], [1.72, 0.22]]) m.box(-1, y, -d, 1, y + 0.035, d, [0.33, 0.23, 0.16], o);
    m.box(-1, 0.06, 0.18, 1, 1.72, 0.2, [0.2, 0.15, 0.13], o);
    for (let j = 0; j < 4; j++) for (let i = 0, x = -0.95; x < 0.85; i++) { const k = hash(i * 3.7 + j * 9.1), w = 0.05 + 0.07 * k; if (k > 0.12) m.box(x, 0.095 + j * 0.44, -0.18, x + w - 0.006, 0.31 + j * 0.44 + 0.1 * hash(i + j * 5.3), 0.1, PLEDGE_CLOTH[(i * 7 + j) % 10], { ...soft, kind: "cloth" }), i % 3 || m.box(x + 0.008, 0.2 + j * 0.44, -0.183, x + w - 0.014, 0.25 + j * 0.44, -0.18, C.bone, { ...soft, kind: "cloth" }); x += w; } // prettier-ignore
  };
  L.books = piece(51.5, [18.78, Y2, 10.55], 0, books, { high: 5, loud: true });
  L.stood = piece(-1, [19.7, Y2, 9.6], 1, books); // (the same, on its feet against the wall)
  L.after = piece(-1, [18.75, Y2, 9.55], 0, pile(12));
  // what the rail sticks on: the mirror of a whole deck, with a chair and a coat in its cords. It hangs in the river in place of one string
  const K = (L.knot = new Mover("pknot", r, [0, -40, 0])), kq = { ...soft }; // prettier-ignore
  K.fx = true;
  for (let x = -0.55, n = 0; x < 0.54; x += 0.14, n++) K.box(x, n % 2 ? -0.03 : -0.012, n % 2 ? -0.012 : -0.03, x + 0.15, n % 2 ? 0.03 : 0.012, n % 2 ? 0.012 : 0.03, [0.33, 0.3, 0.3], { ...kq, noShadow: true });
  for (const x of [-0.42, 0.42]) K.box(x - 0.01, -0.5, -0.01, x + 0.01, 0, 0.01, C.brass, kq);
  for (const b of K.list) b.rail = true;
  K.box(-0.57, -1.55, -0.035, 0.57, -0.47, 0.03, [0.62, 0.42, 0.16], kq), K.box(-0.49, -1.47, 0.03, 0.49, -0.55, 0.036, [0.5, 0.6, 0.66], { ...kq, wet: 1 }), K.box(-0.51, -1.49, -0.042, 0.51, -0.53, -0.035, [0.24, 0.18, 0.14], kq);
  for (const x of [-1, 1]) for (const y of [-0.5, -1.52]) K.box(x * 0.54 - 0.06, y - 0.07, -0.045, x * 0.54 + 0.06, y + 0.07, 0.045, C.brass, kq);
  for (let i = 0; i < 9; i++) K.box(-0.48 + i * 0.12, -0.535, 0.036, -0.42 + i * 0.12, -0.49, 0.042, C.wine, { ...kq, kind: "cloth" }); // (ribbons somebody never took off)
  const nk = K.list.length;
  PLEDGE_THINGS.chair((a, b, c, d, e, f, col, q = {}) => K.box(a + 0.5, b - 0.1, c + 0.1, d + 0.5, e - 0.1, f + 0.1, col, { ...kq, ...q, turn: [0, 0.5, 0.35], pivot: [0.5, -0.5, 0.1] }), 0.5, PLEDGE_CLOTH[3]);
  PLEDGE_THINGS.coat((a, b, c, d, e, f, col, q = {}) => K.box(a - 0.5, b - 0.3, c - 0.24, d - 0.5, e - 0.3, f - 0.24, col, { ...kq, kind: "cloth", ...q, turn: [0, 1.3, -0.2], pivot: [-0.5, -0.4, -0.24] }), 0.6, PLEDGE_CLOTH[5]);
  for (const b of K.list.slice(nk)) b.tangle = true;
  (K.mat = matMove(0, -40, 0)), (K.hidden = true), movers.push(K);
piece(58, [19.3, Y3, 17.2], 0, pile(8)), piece(66, [13.2, Y3, 16.1], 0, rack), piece(70, [10.1, Y3, 17.3], 0, bell, { loud: true }), piece(75.5, [5.4, Y3, 16.15], 0, pile(13)), piece(80, [1.9, Y3, 13.6], 1, beam(2.4));
  yield;
  // the stretches of gallery that give way under you (js/72 pledgeSlabTick): the same boxes as one thing. `on`: how far on your way up the first crack comes, `warn` how long it holds then,
  // `hinge` the end that holds on, `e` which way the rest lies from there, `long`, `most` how far it swings down, `range` its stretch of the way up
  L.slabs = [
    { part: "west", on: 10.9, warn: 2.4, hinge: [1.2, Y1, 9.8], e: [0, 1], long: 5.8, most: 0.225, range: [9.9, 15.9], rests: true },
    { part: "north", on: 28, warn: 1.9, hinge: [8, Y1, 1.2], e: [-1, 0], long: 3.6, most: 0.8, range: [27.2, 30.8] },
    { part: "east", on: 44, warn: 1.1, hinge: [18.8, Y2, 8], e: [0, -1], long: 5.6, most: 0.85, range: [43.2, 48.9] },
    { part: "south", on: 61.5, warn: 3.3, hinge: [8.6, Y3, 16.8], e: [1, 0], long: 9, most: 0.48, range: [59.9, 69.2] },
  ].map(d => {
    const m = new Mover("pslab" + d.part, r, [...d.hinge]), rel = v => v.map((u, i) => u - d.hinge[i]); // prettier-ignore
    for (const b of L.parts[d.part]) m.box(...rel(b.a), ...rel(b.b), b.c, { kind: b.kind, wear: b.wear, solid: false, ...(b.turn ? { turn: b.turn, pivot: b.pivot ? rel(b.pivot) : null } : {}) });
    Object.assign(m, d, { hidden: true, k: -1, a: 0, mat: matMove(...d.hinge) }), movers.push(m);
    return m;
  }); // prettier-ignore
  yield;
  // the string you ride with: two coats and a bar between them
  const m = (L.rideM = new Mover("pride", r, [0, -40, 0]));
  m.fx = true;
  for (let x = -0.55, n = 0; x < 0.54; x += 0.14, n++) m.box(x, n % 2 ? -0.03 : -0.012, n % 2 ? -0.012 : -0.03, x + 0.15, n % 2 ? 0.03 : 0.012, n % 2 ? 0.012 : 0.03, [0.33, 0.3, 0.3], { ...soft, noShadow: true });
  m.box(-0.016, -0.916, -0.33, 0.016, -0.884, 0.33, [0.5, 0.36, 0.22], soft);
  for (const z of [-0.32, 0.32]) m.box(-0.008, -0.9, z - 0.008, 0.008, -0.03, z + 0.008, C.iron, soft);
  m.box(-0.012, -0.04, -0.33, 0.012, -0.016, 0.33, C.rust, soft);
  for (const [x, i, z] of [[0.05, 5, -0.8], [0.1, 2, 0.8]]) PLEDGE_THINGS.coat((a, b, c, d, e, f, col, q = {}) => m.box(x + a, b - 0.02, z + c, x + d, e - 0.02, z + f, col, { solid: false, wear: 1, kind: "cloth", noShadow: true, ...q }), 0.9, PLEDGE_CLOTH[i]);
  (m.mat = matMove(0, -40, 0)), (m.hidden = true), movers.push(m);
  // three great things that never fitted on a hook, on their own chains from the roof: they hang right beside the way of the coats over the drop, now on this side, now on that
  // (x: the middle; the inner edge is 12 cm off the line. pledgeHungTick, js/72)
  L.hung = [[10.62, 6.9, 1, "boiler"], [9.36, 10.1, -1, "bell"], [10.6, 12.2, 1, "winch"]].map(([x, z, side, name]) => {
    const h = new Mover("phung" + name, r, [x, PLEDGE_H - 0.5, z]), q = (a, b0, c, d, e, f, col, k = {}) => h.box(a, b0 - PLEDGE_H + 0.5, c, d, e - PLEDGE_H + 0.5, f, col, { ...soft, ...k }); // prettier-ignore
    for (let y = 2.5, i = 0; y < PLEDGE_H - 0.55; y += 0.32, i++) i % 2 ? q(-0.035, y, -0.014, 0.035, y + 0.34, 0.014, C.iron, { noShadow: true }) : q(-0.014, y, -0.035, 0.014, y + 0.34, 0.035, C.rust, { noShadow: true });
    q(-0.09, 2.42, -0.09, 0.09, 2.54, 0.09, C.rust);
    if (name === "bell") for (const [w, a, b] of [[0.5, 0.95, 1.16], [0.43, 1.16, 1.7], [0.35, 1.7, 2.1], [0.2, 2.1, 2.44]]) (q(-w, a, -w * 0.7, w, b, w * 0.7, [0.56, 0.41, 0.18]), q(-w * 0.7, a, -w, w * 0.7, b - 0.002, w, [0.56, 0.41, 0.18])), a < 1 && q(-0.07, 0.8, -0.07, 0.07, 1.0, 0.07, C.iron);
    if (name === "boiler") { for (const [w, a, b] of [[0.38, 0.75, 0.9], [0.5, 0.9, 2.1], [0.38, 2.1, 2.3], [0.16, 2.3, 2.44]]) (q(-w, a, -w * 0.62, w, b, w * 0.62, [0.33, 0.22, 0.17]), q(-w * 0.62, a, -w, w * 0.62, b - 0.002, w, [0.33, 0.22, 0.17])); for (const y of [1.05, 1.9]) q(-0.503, y, -0.33, 0.503, y + 0.06, 0.33, C.brass), q(-0.33, y, -0.503, 0.33, y + 0.06, 0.503, C.brass); } // prettier-ignore
    if (name === "winch") { q(-0.36, 1.1, -0.62, 0.36, 1.24, 0.62, C.old); for (const z1 of [-0.6, 0.5]) q(-0.4, 1.0, z1, 0.4, 1.95, z1 + 0.1, C.ochre); for (const [w, g] of [[0.34, 0.24], [0.24, 0.34]]) q(-w, 1.5 - g, -0.5, w, 1.5 + g, 0.5, C.iron); q(-0.05, 1.95, -0.55, 0.05, 2.44, -0.45, C.iron), q(-0.05, 1.95, 0.45, 0.05, 2.44, 0.55, C.iron), q(-0.06, 2.38, -0.55, 0.06, 2.46, 0.55, C.iron); } // prettier-ignore
    Object.assign(h, { fx: true, x, z, side, name, a: 0, v: 0, mat: matMove(x, PLEDGE_H - 0.5, z) }), movers.push(h);
    return h;
  });
  yield;
  // after the break: a chain that runs up past the galleries, with the weight of everything that falls at its other end
  const whip = (L.whip = new Mover("pwhip", r, [2.86, -40, 14.2]));
  whip.fx = true;
  for (let y = 0, i = 0; y < 11.4; y += 0.16, i++) i % 2 ? whip.box(-0.035, y, -0.012, 0.035, y + 0.18, 0.012, C.iron, { ...soft, noShadow: true }) : whip.box(-0.012, y, -0.035, 0.012, y + 0.18, 0.035, WORN, { ...soft, noShadow: true });
  whip.box(-0.02, -0.3, -0.02, 0.02, 0, 0.02, C.brass, soft), whip.box(-0.02, -0.34, -0.14, 0.02, -0.3, 0.02, C.brass, soft), whip.box(-0.02, -0.3, -0.14, 0.02, -0.16, -0.1, C.brass, soft);
  movers.push(whip);
  // what you carry from the rail to the bench: the hammer and the slide in their wire, the tin plate on it
  const held = (L.held = new Mover("pheld", r, [0, -40, 0]));
  held.fx = true;
  for (const z of [-0.035, 0.035]) (held.box(-0.12, -0.02, z - 0.003, 0.12, -0.014, z + 0.003, C.iron, soft), held.box(-0.12, 0.034, z - 0.003, 0.12, 0.04, z + 0.003, C.iron, soft)); // prettier-ignore
  for (const x of [-0.12, 0, 0.117]) (held.box(x, -0.02, -0.036, x + 0.005, 0.04, -0.031, C.iron, soft), held.box(x, -0.02, 0.031, x + 0.005, 0.04, 0.036, C.iron, soft), held.box(x, -0.02, -0.036, x + 0.005, -0.015, 0.036, C.iron, soft)); // prettier-ignore
  held.box(-0.105, -0.01, -0.02, 0.1, 0.02, 0.016, [0.34, 0.35, 0.38], soft), held.box(-0.08, 0.02, -0.014, 0.075, 0.03, 0.01, [0.44, 0.45, 0.48], soft), held.box(-0.09, 0.0, 0.017, -0.06, 0.03, 0.03, C.brass, soft);
  held.box(0.03, 0.041, -0.03, 0.115, 0.044, 0.024, [0.74, 0.7, 0.58], soft);
  for (let i = 0; i < 4; i++) held.box(0.04 + i * 0.018, 0.044, -0.016, 0.052 + i * 0.018, 0.0455, 0.01, [0.16, 0.14, 0.14], soft);
  (held.mat = matMove(0, -40, 0)), (held.hidden = true), movers.push(held);
  // (these four go about: built in the middle with a long reach, so that every part of the hall knows them; pledgeReady gives them their real one)
  // the three lamps they bring, and the ropes of light in front of them
  L.torch = [0, 1, 2].map(i => {
    const t = new Mover("ptorch" + i, r, [0, -40, 0]);
    t.fx = true;
    t.box(-0.1, -0.03, -0.03, 0.04, 0.03, 0.03, C.iron, { ...soft, noShadow: true }), t.box(0.04, -0.06, -0.06, 0.07, 0.06, 0.06, [1, 0.9, 0.7], { glow: 0.9, solid: false, lampless: true });
    (t.mat = matMove(0, -40, 0)), (t.hidden = true), movers.push(t);
    return { m: t, lamp: r.lamp(9 + i, 1.4, 9, { dir: [1, -0.1, 0], power: 42, reach: 18, cone: 46, fill: 0.12, c: [0.9, 0.93, 1], shadow: false, bare: true, first: true, on: 0 }) };
  });
  L.mark = r.lamp(10, 5, 9, { dir: [0, -1, 0.01], power: 9, reach: 18, cone: 175, fill: 0.5, c: [1, 0.76, 0.4], shadow: false, bare: true, first: true, on: 0 });
}

// ---------- the place ----------
addPlaceSteps("pledge", function* () {
  const C = PLEDGEC, o = { wear: 1 }, soft = { wear: 1, solid: false }, movers = [], doors = {}, L = {}, [, Y1, Y2, Y3] = PLEDGE_LV, V = PLEDGE_VOID, H = PLEDGE_H; // prettier-ignore
  const hall = new Room("pledge", [-0.2, -2.6, 23, 18.2, -16, H + 0.4], [0.15, 0.13, 0.15]), car = new Room("pledgecar", [-1.8, 8.1, -0.2, 9.95, -1, 3], [0.07, 0.056, 0.05]), r = hall; // prettier-ignore
  Object.assign(hall, { haze: 0.0032, cell: 6, tall: 12 });
  hall.sees.push(car), car.sees.push(hall);
  // ---- floors: the ground gallery, then the three above it ----
  const floor = (x0, z0, x1, z1, y) => {
    r.box(x0, y - 0.2, z0, x1, y - 0.03, z1, [0.15, 0.14, 0.17], { wear: 0.8 });
    const nx = Math.max(1, Math.round((x1 - x0) / 1.25)), nz = Math.max(1, Math.round((z1 - z0) / 1.25)); // prettier-ignore
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const a = lerp(x0, x1, i / nx), b = lerp(z0, z1, j / nz), k = hash(a * 3.3 + b * 5.1 + y); // prettier-ignore
      r.box(a + 0.012, y - 0.05, b + 0.012, lerp(x0, x1, (i + 1) / nx) - 0.012, y, lerp(z0, z1, (j + 1) / nz) - 0.012, k > 0.9 ? C.rust : [0.29, 0.265, 0.275].map(v => v * (0.82 + 0.3 * k)), { kind: "deck", wear: 1 });
    }
  };
  const edge = (x0, z0, x1, z1, y) => (r.box(Math.min(x0, x1) - 0.06, y - 0.42, Math.min(z0, z1) - 0.06, Math.max(x0, x1) + 0.06, y + 0.012, Math.max(z0, z1) + 0.06, [0.42, 0.29, 0.19], o));
  for (const q of [[0, 0, V[0], 18], [V[2], 0, 20, 18], [V[0], 0, V[2], V[1]], [V[0], V[3], V[2], 18]]) floor(...q, 0);
  yield;
  for (const q of [[V[0], V[1], V[2], V[1]], [V[0], V[3], V[2], V[3]], [V[0], V[1], V[0], V[3]], [V[2], V[1], V[2], V[3]]]) edge(...q, -0.001);
  // (what can fall later is kept by name: L.parts)
  L.parts = {};
  const part = (name, f) => { const from = r.list.length; f(); (L.parts[name] ||= []).push(...r.list.slice(from)); }; // prettier-ignore
  for (const q of [[0, 15.6, 3.72, 18], [0, 0, 2.4, 9.8], [2.4, 0, 4.4, 2.4]]) floor(...q, Y1);
  part("west", () => floor(0, 9.8, 2.4, 15.6, Y1)), part("north", () => floor(4.4, 0, 8, 2.4, Y1));
  for (const q of [[12.38, 0, 20, 2.4], [17.6, 8, 20, 11.2], [17.6, 11.2, 18.3, 15.6]]) floor(...q, Y2);
  part("east", () => floor(17.6, 2.4, 20, 8, Y2));
  for (const q of [[17.6, 15.58, 20, 18], [0, 15.6, 8.6, 18], [0, 8, 2.4, 15.6]]) floor(...q, Y3);
  part("south", () => floor(8.6, 15.6, 17.6, 18, Y3));
  yield;
  for (const [y, ...q] of [[Y1, 2.4, 2.46, 2.4, 9.8], [Y1, 2.46, 2.4, 4.4, 2.4], [Y1, 2.46, 15.6, 3.7, 15.6], [Y2, 12.4, 2.4, 17.54, 2.4], [Y2, 17.6, 8, 17.6, 15.6], [Y3, 2.46, 15.6, 8.6, 15.6], [Y3, 2.4, 8, 2.4, 15.54]]) edge(...q, y); // prettier-ignore
  part("west", () => edge(2.4, 9.86, 2.4, 15.54, Y1)), part("north", () => edge(4.46, 2.4, 8, 2.4, Y1)), part("east", () => edge(17.6, 2.46, 17.6, 7.94, Y2)), part("south", () => edge(8.66, 15.6, 17.6, 15.6, Y3));
  // legs under them, and brackets into the wall
  for (const [y, x, z, w] of [[Y2, 17.6, 8.2, 1], [Y2, 17.6, 13, 1], [Y3, 2.4, 11, -1], [Y1, 2.4, 5.2, -1], [Y1, 2.4, 10, -1]]) for (let i = 0; i < 5; i++) { const u = w > 0 ? x + i * 0.48 : x - i * 0.48; r.box(Math.min(u, u + w * 0.5), y - 0.3 - i * 0.24 - 0.16, z - 0.06, Math.max(u, u + w * 0.5), y - 0.2 - i * 0.24, z + 0.06, C.old, soft); } // prettier-ignore
  for (const [y, z, x] of [[Y3, 15.6, 3.4], [Y3, 15.6, 8.4], [Y2, 2.4, 15], [Y1, 2.4, 4.3]]) for (let i = 0; i < 5; i++) { const s = z > 9 ? 1 : -1, u = z + s * i * 0.48; r.box(x - 0.06, y - 0.36 - i * 0.24, Math.min(u, u + s * 0.5), x + 0.06, y - 0.2 - i * 0.24, Math.max(u, u + s * 0.5), C.old, soft); } // prettier-ignore
  yield;
  // ---- railings: open where the river goes over the edge ----
  const rail = (x0, z0, x1, z1, y) => raidRail(r, x0, z0, x1, z1, y);
  (rail(4.36, 4.2, 4.36, 7.9, 0), rail(4.36, 10.1, 4.36, 13.84, 0), rail(4.4, 4.16, 9, 4.16, 0), rail(11, 4.16, 15.6, 4.16, 0), rail(4.4, 13.84, 9, 13.84, 0), rail(11, 13.84, 15.6, 13.84, 0), rail(15.64, 4.2, 15.64, 13.8, 0));
  (rail(2.36, 2.5, 2.36, 9.7, Y1), rail(2.5, 2.36, 4.3, 2.36, Y1), rail(2.5, 15.64, 3.6, 15.64, Y1), rail(12.45, 2.36, 17.5, 2.36, Y2), rail(17.64, 10, 17.64, 15.5, Y2));
  part("west", () => rail(2.36, 9.9, 2.36, 15.5, Y1)), part("north", () => rail(4.5, 2.36, 7.9, 2.36, Y1)), part("east", () => rail(17.64, 2.5, 17.64, 7.9, Y2)), part("south", () => rail(8.7, 15.64, 17.6, 15.64, Y3));
  (rail(2.5, 15.64, 8.5, 15.64, Y3), rail(2.36, 8, 2.36, 15.5, Y3), rail(0.05, 8.04, 2.3, 8.04, Y3), rail(18.34, 11.2, 18.34, 15.5, Y2), rail(18.3, 11.24, 18.3, 11.24, Y2));
  for (const [a, b, c, d] of [[4.4, 8, 4.75, 10], [9.1, 3.8, 10.9, 4.15], [9.1, 13.85, 10.9, 14.2]]) hazardStrip(r, a > 4.3 && a < 4.5 ? 4.02 : a, b, a < 4.5 ? 4.36 : c, d);
  yield;
  // ---- stairs ----
  bigStair(pledgeTurned(r, 0), 16.45, 17.75, 8.2, -1, Y1);
  bigStair(pledgeTurned(r, Y1), 0.3, 1.6, 8, 1, Y2 - Y1);
  bigStair(pledgeRaised(r, Y2), 18.42, 19.75, 11.2, 1, Y3 - Y2);
  yield;
  // ---- walls, all the way up, and the hole's own walls all the way down ----
  const W = { c: [0.33, 0.29, 0.29], worn: 0.4, mix: 0.35 };
  const w = bigWall(r, "W", 0, 0, 18, H, [[8.5, 9.5, 2.2]], [[8.45, 9.55, Y3, Y3 + 2.2]], W, 3);
  yield;
  const e = bigWall(r, "E", 20, 0, 18, H, [], [[8, 10, 7.35, 10.75]], W, 7);
  yield;
  const n = bigWall(r, "N", 0, 0, 20, H, [[16.4, 18, 2.7]], [[16.4, 18, 2.75, 3.55]], W, 11);
  yield;
  const s = bigWall(r, "S", 18, 0, 20, H, [], [], W, 17);
  yield;
  // the two mouths: short dark ways the river comes out of and goes into, with thick lips
  r.box(20.2, 7.1, 7.8, 22.8, 7.35, 10.2, BLACK, soft), r.box(20.2, 10.75, 7.8, 22.8, 11, 10.2, BLACK, soft), r.box(20.2, 7.1, 7.75, 22.8, 11, 8, BLACK, soft), r.box(20.2, 7.1, 10, 22.8, 11, 10.25, BLACK, soft), r.box(22.7, 7.1, 7.8, 22.9, 11, 10.2, [0.02, 0.02, 0.03], soft);
  for (const [a, b, c, d] of [[7.8, 10.7, 10.2, 11.1], [7.8, 7.05, 10.2, 7.36], [7.62, 7.05, 8.0, 11.1], [10, 7.05, 10.38, 11.1]]) e(a, b, 0, c, d, 0.24, C.rust, soft);
  r.box(16.2, -0.1, -2.4, 18.2, 0, -0.2, [0.1, 0.1, 0.13], soft), r.box(16.2, 3.55, -2.4, 18.2, 3.8, -0.2, BLACK, soft), r.box(16.2, 0, -2.4, 16.4, 3.6, -0.2, BLACK, o), r.box(18, 0, -2.4, 18.2, 3.6, -0.2, BLACK, o), r.box(16.2, 0, -2.5, 18.2, 3.8, -2.4, [0.02, 0.02, 0.03], o);
  for (const [a, b, c, d] of [[16.15, 3.5, 18.25, 3.85], [16.15, 0, 16.42, 3.55], [17.98, 0, 18.25, 3.55]]) n(a, b, 0, c, d, 0.2, C.rust, o);
  for (let i = 0; i < 5; i++) n(16.52 + i * 0.32, 0, 0.02, 16.55 + i * 0.32, 0.75, 0.05, C.iron, o); // (a low fence: nobody walks in there)
  // the hole
  for (const [a, b, c, d] of [[V[0] - 0.3, V[1] - 0.3, V[2] + 0.3, V[1]], [V[0] - 0.3, V[3], V[2] + 0.3, V[3] + 0.3], [V[0] - 0.3, V[1], V[0], V[3]], [V[2], V[1], V[2] + 0.3, V[3]]]) r.box(a, -14, b, c, -0.42, d, [0.12, 0.115, 0.15], soft);
  for (let y = -1.4, i = 0; y > -13; y -= 1.5, i++)
    for (let u = 0; u < 7; u++) {
      const a = V[0] + 0.05 + u * 1.6, b = V[1] + 0.05 + u * 1.37, k = hash(i * 3.1 + u * 7.7), p = [0.27, 0.24, 0.26].map(v => v * (0.7 + 0.5 * k)); // prettier-ignore
      if (k < 0.12) continue;
      r.box(a, y - 1.4, V[3] - 0.05, a + 1.5, y, V[3], p, soft), r.box(a, y - 1.4, V[1], a + 1.5, y, V[1] + 0.05, p, soft), r.box(V[0], y - 1.4, b, V[0] + 0.05, y, b + 1.3, p, soft), r.box(V[2] - 0.05, y - 1.4, b, V[2], y, b + 1.3, p, soft);
    }
  yield;
  for (const y of [-3, -7.5]) for (const [a, b, c, d] of [[V[0], V[1], V[2], V[1] + 0.22], [V[0], V[3] - 0.22, V[2], V[3]], [V[0], V[1], V[0] + 0.22, V[3]], [V[2] - 0.22, V[1], V[2], V[3]]]) r.box(a, y, b, c, y + 0.24, d, C.rust, soft);
  r.box(V[0], -14, V[1], V[2], -13.6, V[3], [0.05, 0.05, 0.07], soft);
  // what fell in forty years, at the bottom
  for (let i = 0; i < 130; i++) {
    const a = 10 + (hash(i * 1.7) - 0.5) * 10.6, b = 9 + (hash(i * 2.3) - 0.5) * 9, d = 1 - len2((a - 10) / 6, (b - 9) / 5.2), h = 0.2 + 0.5 * hash(i * 3.7), z = -13.6 + Math.max(0, d) * 2.4 * hash(i * 5.1); // prettier-ignore
    r.box(a - h, z - 0.1, b - h * 0.6, a + h, z + 0.12 + 0.3 * hash(i), b + h * 0.6, PLEDGE_CLOTH[i % 10].map(v => v * 0.8), { ...soft, kind: i % 3 ? "cloth" : "steel", turn: [hash(i) - 0.5, i, hash(i * 3) - 0.5] });
  }
  yield;
  // ---- the roof: beams, and the great dark ----
  r.box(-0.2, H, -0.2, 20.2, H + 0.3, 18.2, [0.08, 0.08, 0.12], { wear: 0.4 });
  for (const z of [2, 5.6, 9, 12.4, 16]) (r.box(0, H - 0.55, z - 0.14, 20, H, z + 0.14, [0.25, 0.2, 0.19], soft), r.box(0, H - 0.6, z - 0.24, 20, H - 0.54, z + 0.24, C.old, soft));
  for (const x of [4.7, 10, 15.3]) r.box(x - 0.12, H - 0.42, 0, x + 0.12, H - 0.02, 18, [0.24, 0.2, 0.2], soft);
  for (const [x, z] of [[0.35, 4.9], [0.35, 14.2], [19.65, 5], [19.65, 14.4]]) r.box(x - 0.34, 0, z - 0.24, x + 0.34, H, z + 0.24, [0.27, 0.23, 0.23], o);
  for (const [z, x] of [[0.35, 5.4], [0.35, 14.7], [17.65, 10.6], [17.65, 15]]) r.box(x - 0.24, z > 9 && x < 8.4 ? 4 : 0, z - 0.34, x + 0.24, H, z + 0.34, [0.27, 0.23, 0.23], z < 1 && x < 6 ? o : o);
  for (const [x, y, q, c] of [[0.3, 6.6, 0.12, C.teal], [0.3, 6.95, 0.07, C.rust]]) pipe(r, [x, y, 0], [x, y, 18], q, c, { joints: 2.4 });
  yield;
  // ---- the rails ----
  const way = PLEDGE_WAY;
  pledgeBeam(r, way, 1.9, 28.9, 0.55), pledgeBeam(r, way, 32.75, way.long, 0.55);
  part("north", () => pledgeBeam(r, way, 28.9, 32.75, 0.55)); // (the river's rail runs right under it)
  yield;
  for (const R of PLEDGE_RINGS) pledgeBeam(r, R, 0, R.long, 0.75, C.old);
  yield;
  // (what they hang from: rods up to the next floor or beam)
  const rod = (x, y, z, top) => (r.box(x - 0.022, y, z - 0.022, x + 0.022, top, z + 0.022, C.iron, soft), r.box(x - 0.09, y - 0.03, z - 0.09, x + 0.09, y + 0.05, z + 0.09, C.old, soft));
  for (const [x, z, top] of [[2.6, 6.2, 3.62], [2.42, 4.3, 3.5], [4.6, 2.32, 3.5], [10, 3.0, H - 0.1], [10, 5.6, H - 0.1], [10, 9, 0], [10, 12.4, H - 0.1], [12.4, 15.9, 10.6], [15.2, 15.9, 10.6], [17.2, 14.6, 7.1], [17.4, 6, 7.1], [17.4, 3, 7.1]]) top && rod(x, 3.2, z, top); // prettier-ignore
  part("north", () => rod(7.4, 3.2, 2.32, 3.5));
  for (const R of [0, 1, 2]) for (const [x, z] of [[7.6, 4.5], [12.4, 4.5], [7.6, 13.5], [12.4, 13.5], [4.7, 5.6 + 1.6], [4.7, 12.4 - 1.6], [15.3, 7.2], [15.3, 10.8]]) { const y = [6.35, 13.9, -2.1][R]; R < 2 ? rod(x, y + 0.2, z, H - 0.05) : rod(x, y + 0.2, z, -0.3), R === 2 && r.box(Math.min(x, x < 5 ? 4.3 : x > 15 ? 15.2 : x - 0.05), -0.42, Math.min(z, z < 5 ? 4.1 : z > 13 ? 13.4 : z - 0.05), Math.max(x, x > 15 ? 15.7 : x < 5 ? 4.8 : x + 0.05), -0.3, Math.max(z, z > 13 ? 13.9 : z < 5 ? 4.6 : z + 0.05), C.old, soft); } // prettier-ignore
  for (const [x, y] of [[14.6, 8.9], [11.6, 7.1], [8.2, 5.1]]) rod(x, y + 0.0, 9, H - 0.5);
  yield;
  // ---- what doesn't move: shelves and still rails on every wall ----
  pledgeShelf(w, 1.3, 4.5, [0.25, 0.8, 1.35, 1.9], 3), pledgeShelf(w, 5.4, 7.9, [0.25, 0.8, 1.35, 1.9], 9);
  yield;
  pledgeShelf(n, 5.9, 14.3, [0.25, 0.8, 1.35, 1.9], 21), pledgeShelf(e, 5.5, 13.9, [0.25, 0.8, 1.35, 1.9], 33);
  yield;
  pledgeShelf(s, 10.9, 14.7, [0.25, 0.8, 1.35, 1.9], 41), pledgeShelf(s, 15.4, 19.5, [0.25, 0.8, 1.35, 1.9], 47), pledgeShelf(e, 14.8, 17.5, [0.25, 0.8, 1.35, 1.9], 51);
  yield;
  pledgeShelf(w, 0.5, 4.5, [Y1 + 0.3, Y1 + 0.85, Y1 + 1.4], 61), pledgeShelf(w, 5.4, 13.8, [Y1 + 0.3, Y1 + 0.85, Y1 + 1.4], 67), pledgeShelf(n, 1, 5, [Y1 + 0.3, Y1 + 0.85, Y1 + 1.4], 71);
  yield;
  pledgeShelf(n, 15, 19.5, [Y2 + 0.3, Y2 + 0.85, Y2 + 1.4], 77), pledgeShelf(e, 2.6, 7.4, [Y2 + 0.3, Y2 + 0.85, Y2 + 1.4], 81), pledgeShelf(s, 1, 10.2, [Y3 + 0.3, Y3 + 0.85, Y3 + 1.4], 87);
  yield;
  pledgeShelf(s, 11, 14.6, [Y3 + 0.3, Y3 + 0.85, Y3 + 1.4], 91), pledgeShelf(w, 10.4, 13.7, [Y3 + 0.3, Y3 + 0.85, Y3 + 1.4], 97);
  // (on bare walls over the galleries: rails full of coats, one over another, up into the dark)
  for (const [x0, x1, y, q] of [[4.6, 10.2, 7.0, 3], [1, 14, 13.6, 5]]) pledgeStill(r, x0, 0.4, x1, 0.4, y, q);
  yield;
  for (const [x0, x1, y, q] of [[3.9, 10.2, 6.2, 11], [11, 17.4, 6.4, 13]]) pledgeStill(r, x0, 17.55, x1, 17.55, y, q);
  part("south", () => pledgeStill(r, 11, 17.55, 17.4, 17.55, 9.4, 17));
  yield;
  for (const [z0, z1, y, q] of [[1, 7.6, 13.4, 23], [1, 7.6, 9.9, 29]]) pledgeStill(r, 0.75, z0, 0.75, z1, y, q);
  for (const [z0, z1, y, q] of [[0.8, 4.5, 13.3, 31], [5.5, 7.6, 13.3, 32], [10.6, 14, 14.2, 37], [8.2, 13.8, 5.9, 43]]) pledgeStill(r, 19.5, z0, 19.5, z1, y, q);
  part("east", () => pledgeStill(r, 19.5, 5.6, 19.5, 7.9, 5.9, 44));
  yield;
  // ---- Tamo's bench, in the corner by the river: his lamp, his vice, his tickets ----
  {
    const wd = [0.4, 0.27, 0.17], z0 = 0.62, z1 = 1.24, x0 = 3.0 - 2.6, x1 = 2.1; // prettier-ignore
    r.box(x0, 0.78, z0, x1, 0.86, z1, wd, o);
    for (const [x, z] of [[x0 + 0.05, z0 + 0.04], [x1 - 0.12, z0 + 0.04], [x0 + 0.05, z1 - 0.12], [x1 - 0.12, z1 - 0.12]]) r.box(x, 0, z, x + 0.08, 0.78, z + 0.08, wd, o);
    r.box(x0 + 0.06, 0.3, z0 + 0.03, x1 - 0.06, 0.34, z1 - 0.04, wd, o);
    raidCrate(r, x0 + 0.15, z0 + 0.06, 0.5, 0.42, 0.3, C.wine, 0.34), raidCrate(r, x0 + 0.95, z0 + 0.08, 0.4, 0.38, 0.24, C.teal, 0.34);
    r.box(1.72, 0.86, 0.8, 1.86, 1.0, 1.0, C.iron, soft), r.box(1.68, 0.96, 0.82, 1.9, 1.04, 0.87, C.iron, soft), r.box(1.68, 0.96, 0.93, 1.9, 1.04, 0.98, C.iron, soft), r.box(1.77, 0.9, 0.98, 1.8, 0.93, 1.2, WORN, soft); // (the vice)
    r.box(0.86, 0.86, 0.72, 1.42, 0.868, 1.16, [0.2, 0.09, 0.09], { kind: "cloth", solid: false }); // (dark cloth: here the gun is put together)
    for (let i = 0; i < 6; i++) r.box(0.5 + (i % 3) * 0.1, 0.86, 0.7 + Math.floor(i / 3) * 0.13, 0.58 + (i % 3) * 0.1, 0.9 + 0.03 * hash(i), 0.8 + Math.floor(i / 3) * 0.13, [C.brass, C.iron, C.ochre][i % 3], soft);
    for (let i = 0; i < 9; i++) n(0.45 + i * 0.17, 1.22, 0.05, 0.47 + i * 0.17, 1.26, 0.09, C.iron, SOFT), i % 4 !== 2 && n(0.42 + i * 0.17, 1.22 - 0.1 - 0.12 * hash(i * 3), 0.055, 0.5 + i * 0.17, 1.22, 0.075, [C.iron, C.rust, WORN][i % 3], SOFT);
    for (let i = 0; i < 14; i++) paperSheet(w, 0.52 + (i % 5) * 0.15, 1.32 + Math.floor(i / 5) * 0.2, 0.11, 0.15, 100 + i, { d: 0.05 });
    modelAt(r, "stool", 1.15, 0, 1.75, "N");
    L.bench = raidHang(r, 1.12, 1.0, 1.85, Y1 - 0.2, { power: 16, reach: 6.5, cone: 150, fill: 0.4, c: [1, 0.68, 0.36] });
    L.gunAt = [1.14, 0.87, 0.94];
    // (what you lay on the cloth: the gun, on its side)
    const G = (L.gunM = new Mover("pledgegun", r, [...L.gunAt]));
    GUNS.tack.build(() => G);
    G.mat = new Float32Array([Math.cos(0.4), 0, Math.sin(0.4), 0, -Math.sin(0.4), 0, Math.cos(0.4), 0, 0, -1, 0, 0, 1.1, 0.9, 0.9, 1]);
    G.hidden = true;
    movers.push(G);
  }
  yield;
  // ---- the switch house: three walls of glass and iron at the edge, a lever as long as an arm ----
  {
    const x1 = 1.95, z0 = 12.1, z1 = 14.0 - 0.1, h = 2.5, c = [0.36, 0.22, 0.16]; // prettier-ignore
    const post = (x, z) => r.box(x - 0.05, 0, z - 0.05, x + 0.05, h, z + 0.05, c, o);
    post(x1, z0), post(x1, z1), post(0.1, z1), post(0.75 - 0.6, z0), post(1.15, z0);
    r.box(0, h, z0 - 0.12, x1 + 0.12, h + 0.09, z1 + 0.12, C.old, o), r.box(0, h - 0.12, z0 - 0.04, x1 + 0.04, h, z0 + 0.04, c, o), r.box(x1 - 0.04, h - 0.12, z0, x1 + 0.04, h, z1, c, o);
    r.box(x1 - 0.03, 0, z0 + 0.05, x1 + 0.03, 0.85, z1 - 0.05, c, o), r.box(0.1, 0, z1 - 0.03, x1, h, z1 + 0.03, c, o), r.box(1.2, 0, z0 - 0.03, x1, 0.85, z0 + 0.03, c, o);
    for (const u of [12.7, 13.3]) r.box(x1 - 0.02, 0.85, u - 0.02, x1 + 0.02, h - 0.1, u + 0.02, c, o);
    r.box(x1 - 0.025, 1.6, z0, x1 + 0.025, 1.64, z1, c, soft);
    r.box(x1 - 0.35, 0.82, z0 + 0.25, x1 - 0.02, 0.88, z1 - 0.1, [0.3, 0.29, 0.32], o); // a desk under the glass: dials
    for (let i = 0; i < 4; i++) (r.box(x1 - 0.28, 0.88, 12.5 + i * 0.3, x1 - 0.1, 0.94, 12.68 + i * 0.3, [0.22, 0.21, 0.24], soft), r.box(x1 - 0.25, 0.94, 12.53 + i * 0.3, x1 - 0.13, 0.943, 12.65 + i * 0.3, i === 1 ? [1, 0.55, 0.2] : C.bone, i === 1 ? { glow: 0.12, solid: false, lampless: true } : SOFT));
    fuseBox(w, 13.4, 1.0, 2.2);
    r.box(0.55, 0, 12.95 + 0.4, 1.15, 0.16, 13.65, C.old, o); // the lever's foot
    const lev = (L.lever = new Mover("plever", r, [0.85, 0.16, 13.5]));
    lev.box(-0.025, 0, -0.03, 0.025, 1.0, 0.03, C.iron, soft), lev.box(-0.035, 0.98, -0.035, 0.035, 1.2, 0.035, C.wine, { ...soft, kind: "rubber" }), lev.box(-0.05, 0, -0.06, 0.05, 0.1, 0.06, C.rust, soft);
    lev.mat = matMove(0.85, 0.16, 13.5), (lev.a = -0.6), (lev.to = -0.6), movers.push(lev);
    L.house = wallLamp(w, 12.7, 1.95, { size: 1.2, power: 3.6, reach: 4, c: [1, 0.56, 0.26] });
  }
  yield;
  // ---- the lift down from Tamo's back room (pledgeLift: the same car up there) ----
  L.lift = pledgeLift(car, movers, 0, 0, 0);
  r.box(-0.3, -0.2, 8.5, 0, 0.004, 9.5, 15, { kind: "deck", wear: 1 });
  for (const [a, b, c, d] of [[8.32, 0, 8.52, 2.4], [9.48, 0, 9.68, 2.4], [8.32, 2.2, 9.68, 2.42]]) w(a, b, 0, c, d, 0.14, C.ochre, { kind: "hazard", wear: 1 });
  // its shaft goes on up: at the third gallery there is a way in, and a ladder
  r.box(-1.6, Y3 - 0.1, 8.4, 0, Y3, 9.6, 15, { kind: "deck", wear: 1 }), r.box(-1.75, Y3 - 0.2, 8.3, -1.6, H, 9.7, [0.1, 0.09, 0.11], o), r.box(-1.6, Y3, 8.2, 0, H, 8.4, [0.13, 0.12, 0.14], o), r.box(-1.6, Y3, 9.6, 0, H, 9.8, [0.13, 0.12, 0.14], o);
  for (const z of [8.75, 9.25]) r.box(-1.6, Y3, z - 0.025, -1.445, H, z + 0.025, C.iron, o);
  for (let y = Y3 + 0.25; y < H; y += 0.3) r.box(-1.488, y, 8.75, -1.452, y + 0.035, 9.25, WORN, SOFT); // (off the wall, so that fingers fit behind it)
  hall.bounds[0] = -0.2;
  const shaftUp = new Room("pledgeshaft", [-1.9, 8.1, -0.2, 9.9, Y3 - 0.3, H + 1], [0.1, 0.08, 0.08]);
  shaftUp.sees.push(hall), hall.sees.push(shaftUp);
  L.ladder = shaftUp.lamp(-0.8, H - 0.3, 9, { power: 5, reach: 6, c: [1, 0.66, 0.36], cone: 120, shadow: false, bare: true });
  yield;
  // ---- light: each floor its own few lamps (they go out one floor after another), and the river's one great lamp behind its mouth ----
  L.lv = [
    [L.bench, L.house, wallLamp(s, 9.6, 2.35, { size: 1.5, power: 21, reach: 10, c: [1, 0.52, 0.22] }), wallLamp(e, 10.5, 2.5, { size: 1.5, power: 21, reach: 10, c: [1, 0.5, 0.2], fail: "dip", failing: 0.3 }), wallLamp(n, 14.0, 2.5, { size: 1.5, power: 21, reach: 10, c: [1, 0.54, 0.24] }), wallLamp(w, 9.9, 2.35, { size: 1.3, power: 14, reach: 8, c: [1, 0.55, 0.25] })],
    [wallLamp(w, 5.1 + 0.15, Y1 + 2.3, { size: 1.6, power: 25, reach: 11, c: [1, 0.55, 0.25] }), wallLamp(w, 14.6, Y1 + 2.2, { size: 1.6, power: 21, reach: 10, c: [1, 0.55, 0.25] }), wallLamp(n, 5.9, Y1 + 2.2, { size: 1.6, power: 21, reach: 10, c: [1, 0.58, 0.28], shadow: false })],
    [wallLamp(e, 7.7, Y2 + 2.3, { size: 1.6, power: 23, reach: 11, c: [1, 0.55, 0.25], shadow: false }), wallLamp(n, 14.1, Y2 + 2.2, { size: 1.6, power: 25, reach: 11, c: [1, 0.55, 0.25] })],
    [wallLamp(s, 10.6, Y3 + 2.2, { size: 1.6, power: 28, reach: 12, c: [1, 0.55, 0.25] }), wallLamp(s, 3.2, Y3 + 2.2, { size: 1.6, power: 21, reach: 10, c: [1, 0.55, 0.25], shadow: false }), wallLamp(w, 7.7, Y3 + 1.9, { size: 1.6, power: 21, reach: 10, c: [1, 0.62, 0.32], shadow: false })],
  ]; // prettier-ignore
  const eye = r.box(19.55, 11.35, 8.6, 19.75, 11.95, 9.4, [1, 0.86, 0.62], { glow: 0.9, solid: false });
  r.box(19.7, 11.2, 8.45, 20, 12.1, 9.55, 15, soft);
  L.great = r.lamp(19.5, 11.65, 9, { dir: [-1, -0.5, 0], power: 175, reach: 30, cone: 86, fill: 0.2, c: [1, 0.78, 0.5], face: eye, on: 0 });
  L.over = [raidHang(r, 5.6, 7.2, 3.9, H - 0.5, { power: 34, reach: 9, c: [1, 0.66, 0.34], on: 0 }), raidHang(r, 10, 14.6, 3.9, H - 0.5, { power: 26, reach: 9, c: [1, 0.58, 0.28], on: 0 })];
  L.deep = r.lamp(10, -9.5, 9, { dir: [0, 1, 0.01], power: 60, reach: 16, cone: 160, fill: 0.4, c: [0.3, 0.5, 0.85], shadow: false, bare: true });
  L.side = raidHang(r, 0.95, 7.0, 2.35, Y1 - 0.2, { power: 17, reach: 7.5, cone: 160, fill: 0.5, c: [1, 0.66, 0.34] });
  L.lv[0].push(L.side);
  L.red = [wallLamp(n, 11.7, 9.6, { size: 2.2, power: 0.01, reach: 12, c: [1, 0.2, 0.07], shadow: false, on: 0 })];
  yield;
  // ---- the drive: wheels in the corners the chain goes round ----
  L.wheels = [[4.2, 3.0, 7.4], [4.2, 3.0, 3.8], [8.4, 3.0, 3.8], [11.6, 3.0, 14.2], [15.6, 3.0, 14.2]].map(([x, y, z], i) => {
    const m = new Mover("pwheel" + i, r, [x, y, z]), R = 1.44; // prettier-ignore
    m.fx = true;
    for (let k = 0; k < 16; k++) m.box(R - 0.12, -0.05, -0.3, R, 0.05, 0.3, C.rust, { ...soft, turn: [0, (k / 16) * 6.2832, 0], pivot: [0, 0, 0] });
    for (let k = 0; k < 3; k++) m.box(-R + 0.08, -0.03, -0.06, R - 0.08, 0.03, 0.06, C.old, { ...soft, turn: [0, (k / 3) * 3.1416, 0], pivot: [0, 0, 0] });
    m.box(-0.13, -0.16, -0.13, 0.13, 0.2, 0.13, C.iron, soft);
    (m.mat = matMove(x, y + 0.02, z)), movers.push(m);
    const top = i < 2 || i === 2 ? 3.42 : 10.4; // prettier-ignore
    r.box(x - 0.05, y + 0.15, z - 0.05, x + 0.05, top, z + 0.05, C.iron, soft);
    if (i < 3) r.box(Math.min(x, i ? x : 2.4) - 0.06, 3.3, Math.min(z, i ? 2.3 : z) - 0.06, x + 0.06, 3.42, z + 0.06, C.old, soft);
    return m;
  });
  // ---- the river itself ----
  L.river = [];
  const count = Math.floor((way.long + PLEDGE_HIDE) / PLEDGE_STEP);
  for (let i = 0; i < count; i++) {
    const m = pledgeString(r, i, PLEDGE_STEP, 5, { cast: false });
    (m.mat = matMove(0, -40, 0)), (m.hidden = true), L.river.push(m), movers.push(m);
    if (i % 3 === 2) yield;
  }
  L.rings = [];
  for (const [j, R] of PLEDGE_RINGS.entries()) {
    const k = Math.round(R.long / 1.5);
    for (let i = 0; i < k; i++) {
      const m = pledgeString(r, i, R.long / k, 60 + j * 17, { lite: true, name: "ring" + j + "_" });
      Object.assign(m, { mat: matMove(0, -40, 0), ring: R, s0: (i / k) * R.long, way: j === 1 ? -1 : 1 });
      L.rings.push(m), movers.push(m);
      if (i % 4 === 3) yield;
    }
  }
  yield* pledgeRuin(r, movers, L);
  if (hall.fx) for (const m of hall.fx) movers.includes(m) || movers.push(m);
  const P = {
    name: "The Deep Pledge", rooms: [hall, car, shaftUp], movers, doors, L, uses: [], spots: {}, spawn: [-1, 8.8, 0],
    nav: [0, 0, 20, 18], shout: 6, guns: [], foes: [], ground: () => 0,
    notice: (f, d) => pledgeNotice(f, d), again: () => pledgeAgain(), ready: () => pledgeReady(), tick: dt => pledgeTick(dt),
  }; // prettier-ignore
  fightReady(P);
  return P;
});

// ---------- who is there ----------
addLife("pledge", () => ({
  people: [{ id: "tamo", ...FOLK.tamo, lines: null, x: 1.5, z: 10.6, yaw: -0.6, hidden: true, stance: { width: 0.13 } }],
  items: [],
  scenes: {},
  keeps: { pledge: { save: () => pledgeKeep(), load: v => pledgeBack(v) } },
}));
{
  const was = wellBack;
  wellBack = function* (W) {
    yield* was(W);
    yield* pledgeWell(W);
  };
}
// ---------- what is said ----------
const PLEDGE_SAY = {
  shop: { one: "It carries one. I go first, it knows me. When it comes back up: chain on the left." },
  walk: {
    first: "Careful at the edge. It goes down further than you do.",
    squeezed: "You know what I am, then. Good. Now you can see what I've kept.",
    shelf: "Forty years. What the Well pawned and couldn't buy back.",
    coats: "They come in the same order, always. The spoons. The tools. And last the coat.",
    lever: "The big one. You do it. My shoulder counts the winters.", // (cold watches)
    wait: "It doesn't bite. It only wakes the rest.",
    rail: "To the rail with you. It goes over your head there. Let it.",
    evening: "...You said it. Good. It's heard worse from me.",
    self: "My shoulder, then. Stand away.",
    jamself: "No. I can't stand and look at it hang. Forgive me, sixth deck.",
    self2: "I've got her. My arm's old, but it knows this one. Here. Hold her.",
    wakes: "There. It wakes up angry, and after that it's the calmest thing in the lane.",
    number: "Twenty-two ninety-one. Tin ticket. Stand here and let it come to you.",
    river: "I say good evening to it. Don't tell anybody. You can't throw a thing out when you've said good evening to it.",
    river2: "I told them all: a year, then I sell. I never sold one down here. I tell upstairs I did.",
    comes: "Look. Under the tin plate, turning. That's her.",
    missed: "Gone by. No matter. Everything comes round here, that's the trouble with it.",
    jam: "No. No, no. That's the mirror. It catches on the third hanger, every winter.",
    jam2: "The sixth deck got married in front of that. All of them. They pawned it together, so nobody had to be the one.",
    jam3: "The lever, all the way over, shakes it off. Down the hole. Or somebody goes out along the chain and lifts it. I was forty when I went.",
    out: "Hand over hand. If it creaks, hang still. If it doesn't creak, still don't look down.",
    fell: "...That was a hundred and six weddings.",
    freed: "Hold on! Now it's coming, and so are you!",
    teeth: "Two teeth back. Who taught you that? That took me eleven years.",
    down: "That one goes up tonight. Into the lift with her. Mind her corners.",
    stood: "Nobody ever went out for one of those. The last time, I didn't either.",
    went: "It's gone round again. Well. It's used to it.",
    took: "You hold it. I hold it, and I start thinking again.",
    bench: "On the cloth. The slide goes on from the front. Gently, she remembers everything.",
    arm: "That's on the book too. ...No. It isn't. Take it.",
    keep: "Who for? ...Good. Somebody should.",
  },
  things: {
    bell: ["A ship's bell. The ship was struck off the count. The cook brought me that, and then he asked if he could ring it once.", "A ship's bell. The name has been polished away by hands"],
    cot: ["Don't stop that one. They had two of everything, and then they needed one of everything.", "A cot. The ticket has a date for coming back. It has another date under it, and another"],
    lute: ["She played it, so I'd hear that it worked. All of it, to the end. And then she gave it to me.", "Three strings. The wood is worn pale where a thumb went"],
    arm: ["A dockhand's. He pawned the arm to feed the other one.", "An arm, for the left side. Somebody has cut small lines in it, one for each day, and stopped"],
    doll: ["That one's waiting for somebody who's thirty by now.", "A doll with a new face sewn on over an older one"],
    horn: ["The shift horn from the ninth deck. When they shut the deck he blew it once more, in my shop. We both waited.", "A shift horn. The mouth of it is worn thin on one side"],
    case: ["He said, don't open it. So I didn't. You leave it one year, and after that it isn't yours to open.", "A case, tied shut twice. Something in it slides when you touch it"],
    helmet: ["The helmet came back. He asked me what I'd give him for only the helmet.", "A hull helmet. Inside, where the brow goes, a name in thread"],
    clock: ["It runs. It has never been wound here. I don't look at it for long.", "A clock. It runs, and it's right"],
  },
  night: {
    lamps: "...That's the top lamps. Who's at my lamps?",
    key: "Nobody has that key. Nobody but me and... no.",
    coats: "In among the coats! They go over to the stair. I know a hole. Go!",
    over: ["mott", "It's dark. Why's it dark?"],
    over2: ["bren", "You put it out."],
    over3: ["sethe", "Quiet. There's somebody down there."],
    come: ["Hands. ...Good. You came out by yourself. Nobody does that.", "Hands. ...It's you. You said I'd get to read it, and I came down here with a cutter. I'm sorry.", "You. You told him about me. He had his gate down before I'd turned round."],
    show: "Sethe Varn. Fourth watch. What you've got there was on my belt. Show me the side of it.",
    wait: "Well? Hold it up. I only want to see the number.",
    self: "...Then I'll look for myself. Keep still.",
    one: "Two. Two. Nine.",
    one2: "...One. So I didn't. I didn't lose it. Mott, I didn't lose it.",
    plate: "That's all it ever was. The gun can go to hell in your pocket.",
    by: "Go on. You showed it to me. That's more than the book did.",
    off: "No. Not with that in your hand. Bren. Mott. I'm sorry about this.",
    call: "Runner! I'm not here for you. I'm not here for him.",
    promised: "Runner! It's me. You said I could read it. I couldn't wait upstairs. I tried.",
    number: "There's a gun down here with two two nine one cut in it. I read it every morning for eleven years.",
    move: "Watch? The coats are moving.",
    always: "They always move, Mott. Look at what's between them.",
    bread: "There's tins on the shelf here. ...I only say it.",
    last: "I can wait. Waiting is the job. They never took me off that.",
    see: "I can't see through all this! Do I cut it?",
    stop: "Bren. Stop that rail before it takes somebody along.",
    enough: "Enough. ...Enough. That's my gun, and I'd have missed you with it too.",
    leave: "Don't! Leave her! She never even wanted to shoot it!",
    cut: ["bren", "I can't see a thing through it, watch. I'm cutting the chain."],
    brake: ["bren", "The brake's stuck. It's forty years stuck. It... stand back. Stand back!"],
    cutter: ["mott", "The cutter! It's still burning! It's in the chain!"],
  },
  up: {
    past: "Is that you? Going up? ...Good. Go. I know everybody in here.",
    pinned: "Runner! My legs. ...No. Go. Go on, I know everybody in here.",
    thanks: "It's only things. I've said it forty years, and today I hear it.",
    arm: ["It's got my arm. The chain. I can't... I had hold of your deal, and it had hold of me.", "You! It's got my arm. You needn't. I know what I came for.", "It's got my arm. You've won already. You can walk on."],
    free: ["Then I owe you a morning. Go! I'm behind you.", "Why? ...Go. Ask me somewhere else.", "I'd have walked on. I want you to know that. I'd have walked on."],
  },
  top: { whole: "The ladder shakes. Under you a deck full of people who aren't there comes down, one hook at a time.", fit: "On the ladder, in the dark, by feel, you push the slide home. The hammer clicks.", last: "The last thing you hear is a bell." },
}; // prettier-ignore
// Sethe, by her lamp. What your hands do (hold the number up, let her take the plate) is no line to pick: js/72 pledgeMeetTick. Here is only what is said, `read`: she has read it
function pledgeTalk(read) {
  const P = PLEDGE, N = fact("tamo.sethe"), deal = (k, more) => () => ((P.deal = k), factSet("pledge.told", true), more && more()); // prettier-ignore
  const cells = ["Eight cells. For all three of you, and you go", "cells", null, { need: () => (QUEST.cells || 0) >= 8 }];
  const ways = [["You came down here with two hungry people for a number?", "number", null, { need: () => !P.said.number }], cells, ["I paid for it. It's mine", "no"], ["Look at it, then", null]];
  return {
    start: read ? "read" : N === "sold" ? "sold" : "start",
    nodes: {
      start: { say: ["Say it, then. My arm gets tired, and Mott's gets nervous."], opts: ways },
      sold: { say: ["Say something good now."], opts: [["He'd have shut it for anybody. I was wrong about you", "wrong"], ...ways.slice(1)] },
      wrong: { say: ["...That's the first time anybody said that to me with their mouth.", "Go on, then."], opts: ways },
      number: { run: () => ((P.said.number = true), factSet("pledge.told", true)), say: ["My watch leader drank it. He sold it upstairs, and in the book he wrote: lost by S. Varn. One line.", "After that line there's no coat, no berth and no ration. I've started to think I did lose it. That's what I came for. I need to see that number."], opts: ways.slice(1) },
      read: { say: ["What."], opts: [
        ["I'll stand next to you when you read it to them", "job"],
        ["What gate did you have? I had the ninth", "guard", null, { need: () => isFrom("guard"), tag: "Guard" }],
        ["Now let me by", "no2"],
        ["Nothing", null],
      ] }, // prettier-ignore
      job: { run: deal("job"), say: ["Next to me. With your face showing.", "People say that sort of thing in the dark. Say it again upstairs."], next: null },
      guard: { run: deal("job"), say: ["The ninth. It leaks.", "...It does. Over the bench. Then you know what a line in that book does. Keep the gun, ninth. Come and say it with me."], next: null },
      cells: { run: deal("cells", () => ((QUEST.cells = Math.max(0, (QUEST.cells || 0) - 8)), (QUEST.showCells = 4))), say: ["Eight.", "...Mott, take it. Don't look at me, take it. It's food.", "I hope it shoots straight for you. It never did for me."], next: null },
      no2: { run: deal("gun"), say: ["I let you by. You showed it to me. That's more than the book did."], next: null },
      no: { run: () => pledgeWar(), say: ["It isn't. He sold you something that was never his.", "Bren. Mott. I'm sorry about this."], next: null },
    },
  }; // prettier-ignore
}

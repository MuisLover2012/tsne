// ===== pressure: the look "Pressure" (.ui7): a boiler room. Everything of metal is drawn here once, in big pixels, lit from the upper left =====
// How it works: a drawing is a grid of dots with a height and a light (prsArt); metals are rows of eight colours, dark to bright (PRS_METAL).
// Small parts become pictures for the style sheet (css/ui7.css: --prs-...); gauges, the cylinder of the shop and the boiler of the skills are canvases.
const PRS_METAL = Object.fromEntries(
  Object.entries({
    copper: "170806 351209 5c2210 8c3a18 b85526 dc7a3c f4a565 ffd9ac",
    brass: "1a0e05 3a2208 654110 936519 bd8829 dfb041 f5d272 fff3bf",
    iron: "050508 0c0d12 14151b 1d1e25 292a32 3d3e47 5c5b61 8c8781",
    steel: "0d0e12 1e2026 34363d 50525a 73747b 9b9b9f c4c3c2 f0eee8",
    red: "1c0304 430707 750f0c a8180f d42c18 f04f2c ff8d64 ffe0cc",
    green: "0c1f1b 18382f 28594a 3c7a65 589c80 82bc9f aed9bd ddf3e0",
    ivory: "4c3b24 80694a b39b72 d8c69c ebdfba f5edd0 fbf6e2 ffffff",
    hot: "3c0a04 7c1c06 c23c0a ee6c16 ffa03a ffcc70 ffeaa8 fffbe6",
  }).map(([k, v]) => [k, v.split(" ").map(c => [0, 2, 4].map(i => parseInt(c.substr(i, 2), 16)))]),
);
const PRS = { on: false, px: 2, gauges: new Set(), last: 0, sheets: {}, flow: [], still: false };
const PRS_DITHER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const prsHash = (x, y) => ((x = Math.imul(x ^ 0x5bd1e995, 374761393)), (x = Math.imul(x ^ (x >>> 15) ^ Math.imul(y + 101, 668265263), 1274126177)), (x = Math.imul(x ^ (x >>> 13), 1540483477)), ((x ^ (x >>> 15)) >>> 0) / 4294967296);
// ---------- the dots ----------
const prsArt = (w, h) => ({ w: (w = Math.ceil(w)), h: (h = Math.ceil(h)), c: new Uint8ClampedArray(w * h * 4), z: new Float32Array(w * h).fill(-1e6) });
// one dot: height z, light l (0 to 1), metal M
function prsDot(A, x, y, z, l, M) {
  if (x < 0 || y < 0 || x >= A.w || y >= A.h) return;
  const i = y * A.w + x;
  if (z < A.z[i]) return;
  A.z[i] = z;
  const c = M[Math.max(0, Math.min(7, Math.floor(l * 8 + (PRS_DITHER[(y & 3) * 4 + (x & 3)] / 16 - 0.5) * 0.55)))];
  A.c[i * 4] = c[0];
  A.c[i * 4 + 1] = c[1];
  A.c[i * 4 + 2] = c[2];
  A.c[i * 4 + 3] = 255;
}
// a shadow: what lies there gets darker
function prsDark(A, x, y, k) {
  if (x < 0 || y < 0 || x >= A.w || y >= A.h) return;
  const i = (y * A.w + x) * 4;
  if (!A.c[i + 3]) return;
  for (let j = 0; j < 3; j++) A.c[i + j] *= k;
}
// hammer marks: how the light changes at a dot. T: the pattern comes again after so many dots
function prsHammer(x, y, T = 1e6, s = 8) {
  const n = T / s, gx = Math.floor(x / s), gy = Math.floor(y / s), m = v => ((v % n) + n) % n; // prettier-ignore
  let best = 9, ox = 0, oy = 0; // prettier-ignore
  for (let j = -1; j < 2; j++)
    for (let i = -1; i < 2; i++) {
      const a = m(gx + i), b = m(gy + j), dx = x / s - gx - i - prsHash(a, b), dy = y / s - gy - j - prsHash(a + 77, b), d = dx * dx + dy * dy; // prettier-ignore
      if (d < best) ((best = d), (ox = dx), (oy = dy));
    }
  const k = Math.max(0, 1 - best * 1.9); // (each blow leaves a round dent)
  return (ox * 0.55 + oy * 0.85) * 0.42 * k - (k ? 0 : 0.03) + (prsHash(m(x) + 9, m(y) + 5) - 0.5) * 0.05;
}
// a plate. o: { l: how bright, bev, cut: corners, ham, tile, pat: patina, in: sunk instead of raised, z, grad, seed }
function prsSlab(A, x0, y0, w, h, M, o = {}) {
  const { l = 0.6, bev = 3, cut = 3, ham = 1, tile, pat = 0, z = 0, grad = 0, off = 0 } = o, G = PRS_METAL.green; // prettier-ignore
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const a = x, b = y, c = w - 1 - x, d = h - 1 - y, e = Math.min(a, c) + Math.min(b, d) - cut, m = Math.min(a, b, c, d, e); // prettier-ignore
      if (m < 0) continue;
      const lit = a + b < c + d ? Math.min(a, b) <= Math.min(c, d) : Math.min(a, b) < Math.min(c, d);
      let v = l + (ham ? prsHammer(x - off, y - off, tile) * ham : 0) + (0.5 - y / h) * grad, R = M; // prettier-ignore
      if (!m) v = 0.04;
      else if (m <= bev) v += ((m === e ? (a + b < c + d ? 1 : -1) : lit ? 1 : -1) * (o.in ? -1 : 1) * (m === 1 ? 0.34 : 0.2)) + (prsHash(x0 + x, y * 3) - 0.6) * 0.12; // prettier-ignore
      if (pat && m) {
        const q = Math.hypot(Math.min(a, c), Math.min(b, d)) / (pat * 22), s = prsHash(x >> 1, y >> 1) * 0.5 + prsHash(x >> 2, (y >> 2) + 40) * 0.7;
        if (q < s * 1.05 - 0.12) ((R = G), (v = v * 0.8 + 0.02));
      }
      prsDot(A, x0 + x, y0 + y, z, v, R);
    }
}
// light on a round thing whose surface looks to (nx, ny)
const prsLight = (nx, ny) => {
  const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), d = -nx * 0.5 - ny * 0.68 + nz * 0.53; // prettier-ignore
  return 0.1 + Math.max(0, d) * 0.68 + Math.max(0, d) ** 12 * 0.45;
};
// a ball, or the round head of a rivet (with the shadow it throws)
function prsBall(A, cx, cy, r, M, z = 5, shade = 0) {
  if (shade) for (let y = -r - 1; y <= r + 2; y++) for (let x = -r - 1; x <= r + 2; x++) if (x * x + y * y <= (r + 0.7) ** 2) prsDark(A, Math.round(cx + x + 1), Math.round(cy + y + 1), 0.5); // prettier-ignore
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const a = (x - cx) / r, b = (y - cy) / r, d = a * a + b * b; // prettier-ignore
      if (d <= 1.02) prsDot(A, x, y, z + Math.sqrt(Math.max(0, 1 - d)) * r, prsLight(a * 0.95, b * 0.95), M);
    }
}
const prsRivet = (A, x, y, r = 3, M = PRS_METAL.brass, z = 5) => prsBall(A, x, y, r, M, z, 1);
// a pipe along points, r thick. Where pipes cross the higher one is in front
function prsTube(A, pts, r, M, z = 0, k = 1) {
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], ux = pts[i][0] - ax, uy = pts[i][1] - ay, l = ux * ux + uy * uy || 1; // prettier-ignore
    for (let y = Math.floor(Math.min(ay, ay + uy) - r); y <= Math.max(ay, ay + uy) + r; y++)
      for (let x = Math.floor(Math.min(ax, ax + ux) - r); x <= Math.max(ax, ax + ux) + r; x++) {
        const t = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / l)), a = (x - ax - ux * t) / r, b = (y - ay - uy * t) / r, d = a * a + b * b; // prettier-ignore
        if (d < 1) prsDot(A, x, y, z + Math.sqrt(1 - d) * r, (prsLight(a, b) + (prsHash(x >> 1, y >> 1) - 0.5) * 0.07) * k, M);
      }
  }
}
// a ring of round metal
function prsRing(A, cx, cy, r, t, M, z = 4, k = 1) {
  for (let y = Math.floor(cy - r - t); y <= cy + r + t; y++)
    for (let x = Math.floor(cx - r - t); x <= cx + r + t; x++) {
      const D = Math.hypot(x - cx, y - cy), d = (D - r) / t; // prettier-ignore
      if (Math.abs(d) <= 1) prsDot(A, x, y, z + Math.sqrt(1 - d * d) * t, prsLight(((x - cx) / (D || 1)) * d, ((y - cy) / (D || 1)) * d) * k, M);
    }
}
// a flat round face
function prsDisc(A, cx, cy, r, M, l, z = 1, shade = 0) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const D = Math.hypot(x - cx, y - cy);
      if (D <= r) prsDot(A, x, y, z, l - (shade && D > r - 3 && x + y < cx + cy ? shade : 0), M);
    }
}
// the wheel of a valve, turned by a: six arms
function prsWheel(A, cx, cy, r, M, a = 0, z = 6) {
  const t = Math.max(1.5, r * 0.17);
  for (let i = 0; i < 6; i++) {
    const q = a + (i * Math.PI) / 3;
    prsTube(A, [[cx, cy], [cx + Math.cos(q) * r * 0.85, cy + Math.sin(q) * r * 0.85]], t * 0.62, M, z - 1); // prettier-ignore
  }
  prsRing(A, cx, cy, r - t, t, M, z);
  for (let i = 0; i < 6; i++) prsBall(A, cx + Math.cos(a + 0.52 + (i * Math.PI) / 3) * (r - t * 0.7), cy + Math.sin(a + 0.52 + (i * Math.PI) / 3) * (r - t * 0.7), t * 0.95, M, z + 0.7); // prettier-ignore
  prsBall(A, cx, cy, Math.max(2, r * 0.28), PRS_METAL.brass, z + 2);
}
// a gear, turned by a
function prsGear(A, cx, cy, r, n, M, a = 0, z = 1, k = 1) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++)
    for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      const dx = x - cx, dy = y - cy, D = Math.hypot(dx, dy), q = (((Math.atan2(dy, dx) - a) / (Math.PI * 2)) * n + n * 9) % 1, tooth = q < 0.5, R = tooth ? r : r * 0.83; // prettier-ignore
      if (D > R || D < r * 0.2 || (D > r * 0.36 && D < r * 0.64 && Math.abs(((((Math.atan2(dy, dx) - a) / (Math.PI * 2)) * 5 + 45) % 1) - 0.5) < 0.36)) continue; // prettier-ignore
      const e = R - D < 1.4 ? ((-dx - dy) / (D || 1)) * 0.22 : D > r * 0.64 && D < r * 0.7 ? ((dx + dy) / D) * 0.16 : 0;
      prsDot(A, x, y, z, (0.5 + e + (prsHash(x, y) - 0.5) * 0.08) * k, M);
    }
}
// the face of a gauge with its brass ring. o: { red: [from, to] 0..1, marks, rim }
function prsFace(A, cx, cy, r, o = {}) {
  const { red, marks = 6, rim = PRS_METAL.brass, face = PRS_METAL.ivory, l = 0.62, z = 1 } = o, t = Math.max(2, r * 0.11), I = PRS_METAL.iron, q = r - t * 2; // prettier-ignore
  prsDisc(A, cx, cy, r - t, face, l, z, 0.3);
  for (let y = -q; y <= q; y++)
    for (let x = -q; x <= q; x++) {
      const D = Math.hypot(x, y), a = ((Math.atan2(y, x) - Math.PI * 0.75 + Math.PI * 4) % (Math.PI * 2)) / (Math.PI * 1.5); // prettier-ignore
      if (red && a >= red[0] && a <= red[1] && D > q * 0.72 && D < q * 0.95) prsDot(A, Math.round(cx + x), Math.round(cy + y), z + 0.1, 0.56, PRS_METAL.red);
    }
  for (let i = 0; i <= marks * 2; i++) {
    if (r < 14 && i % 2) continue;
    const a = Math.PI * (0.75 + (1.5 * i) / marks / 2), w = i % 2 || r < 20 ? 0.6 : 1.1; // prettier-ignore
    prsTube(A, [[cx + Math.cos(a) * q * (i % 2 ? 0.84 : 0.7), cy + Math.sin(a) * q * (i % 2 ? 0.84 : 0.7)], [cx + Math.cos(a) * q * 0.95, cy + Math.sin(a) * q * 0.95]], Math.max(0.72, w), I, z + 0.3, 0.3); // prettier-ignore
  }
  prsRing(A, cx, cy, r - t, t, rim, z + 2);
  if (r > 26) for (let i = 0; i < 8; i++) prsRivet(A, Math.round(cx + Math.cos(i * 0.785 + 0.39) * (r - t)), Math.round(cy + Math.sin(i * 0.785 + 0.39) * (r - t)), Math.max(1.4, t * 0.42), PRS_METAL.copper, z + t + 2); // prettier-ignore
}
// dots to a canvas; to a picture for the style sheet
function prsPut(A, c = document.createElement("canvas")) {
  c.width = A.w;
  c.height = A.h;
  c.getContext("2d").putImageData(new ImageData(A.c, A.w, A.h), 0, 0);
  return c;
}
const prsVar = (name, A) => document.documentElement.style.setProperty("--prs-" + name, `url(${prsPut(A).toDataURL()})`);
// ---------- the small parts, once ----------
// a plate that can be any size: corners of S dots, and a middle of T dots that comes again and again. o: as prsSlab, and rivet: { at, r, M }
function prsNine(name, S, T, M, o = {}) {
  const A = prsArt(S * 2 + T, S * 2 + T), n = A.w; // prettier-ignore
  prsSlab(A, 0, 0, n, n, M, { tile: T, off: S, ...o });
  const R = o.rivet;
  if (R) for (const x of [R.at, n - 1 - R.at]) for (const y of [R.at, n - 1 - R.at]) prsRivet(A, x, y, R.r, R.M || PRS_METAL.brass);
  if (o.groove) for (let i = o.groove; i < n - o.groove; i++) for (const [x, y, k] of [[i, o.groove, 0.55], [o.groove, i, 0.55], [i, n - 1 - o.groove, 1.35], [n - 1 - o.groove, i, 1.35]]) prsDark(A, x, y, k); // prettier-ignore
  prsVar(name, A);
}
function prsParts() {
  if (PRS.made) return;
  PRS.made = true;
  const { copper, brass, iron, steel, red, hot, ivory } = PRS_METAL;
  prsNine("copper", 14, 48, copper, { l: 0.55, pat: 0.62, cut: 4, rivet: { at: 7, r: 3 } });
  prsNine("brass", 8, 32, brass, { l: 0.6, ham: 0.7, pat: 0.28, cut: 2, bev: 2 });
  prsNine("lit", 8, 32, brass, { l: 0.8, ham: 0.6, cut: 2, bev: 2 });
  prsNine("dull", 8, 32, copper, { l: 0.36, ham: 0.8, pat: 0.35, cut: 2, bev: 2 });
  prsNine("iron", 8, 32, iron, { l: 0.24, ham: 0.35, in: 1, cut: 2, bev: 2 });
  prsNine("red", 8, 32, red, { l: 0.5, ham: 0.15, cut: 2, bev: 2 });
  prsNine("wall", 14, 96, iron, { l: 0.33, ham: 0.9, bev: 2, cut: 0, rivet: { at: 6, r: 2, M: iron } });
  // pipes that go on for ever: one up and down, one along; every so often a flange with bolts
  for (const up of [1, 0]) {
    const A = prsArt(up ? 18 : 96, up ? 96 : 18), q = (a, b) => (up ? [a, b] : [b, a]); // prettier-ignore
    prsTube(A, [q(8.5, -20), q(8.5, 116)], 6.4, copper);
    for (const y of [40, 44]) prsTube(A, [q(2, y), q(15, y)], 2.2, brass, 6);
    for (const x of [3, 14]) prsBall(A, ...q(x, 42), 2, steel, 9);
    prsVar(up ? "pipe" : "main", A);
  }
  const rod = prsArt(16, 7);
  prsTube(rod, [[-9, 3], [30, 3]], 3, steel); // prettier-ignore
  prsVar("rod", rod);
  // wheels in six steps to the next arm: turning is a walk over the sheet
  for (const [name, M] of [["wheel", iron], ["redwheel", red]]) { // prettier-ignore
    const A = prsArt(34 * 6, 34);
    for (let i = 0; i < 6; i++) prsWheel(A, i * 34 + 16.5, 16.5, 16, M, (i * Math.PI) / 18);
    if (M === iron) for (let i = 0; i < A.c.length; i++) if (i % 4 < 3) A.c[i] = Math.min(255, A.c[i] * 1.5);
    prsVar(name, A);
  }
  // steam: eight steps of a puff
  const S = prsArt(40 * 8, 40);
  for (let f = 0; f < 8; f++)
    for (let i = 0; i < 9; i++) {
      const a = prsHash(i, 3) * 6.28, u = f / 7, d = u * (6 + prsHash(i, 5) * 9), r = (3 + prsHash(i, 9) * 4) * Math.sin(Math.min(1, u * 1.1 + 0.3) * Math.PI) ** 0.7; // prettier-ignore
      if (r > 0.8) prsBall(S, f * 40 + 20 + Math.cos(a) * d, 22 - u * 9 + Math.sin(a) * d * 0.7, r, PRS_METAL.ivory, 1);
    }
  for (let i = 3; i < S.c.length; i += 4) if (S.c[i]) S.c[i] = 185 - Math.floor(((i >> 2) % 320) / 40) * 16;
  PRS.puff = prsPut(S);
  prsVar("puff", S);
  // the small things
  const put = (name, w, h, f) => (f((name = [name, prsArt(w, h)])[1]), prsVar(...name));
  put("lamp", 14, 14, A => (prsRing(A, 6.5, 6.5, 5.4, 1.2, brass), prsDisc(A, 6.5, 6.5, 4.7, hot, 0.5), prsDisc(A, 6, 6, 3.2, hot, 0.68, 2), prsDisc(A, 5, 5, 1.4, hot, 0.95, 3)));
  put("out", 14, 14, A => (prsRing(A, 6.5, 6.5, 5, 1.5, copper, 4, 0.7), prsBall(A, 6.5, 6.5, 4, iron, 1)));
  put("stud", 20, 20, A => (prsDisc(A, 9.5, 9.5, 9.4, iron, 0.05), prsDisc(A, 9.5, 9.5, 8, iron, 0.3, 2, -0.2), prsRing(A, 9.5, 9.5, 8.2, 1.2, brass, 3)));
  put("dial", 26, 26, A => prsFace(A, 12.5, 12.5, 12.4, { marks: 0, l: 0.66 }));
  put("mark", 15, 15, A => { for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) { const d = Math.abs(x - 7) + Math.abs(y - 7); if (d < 8) prsDot(A, x, y, 1, d > 6 ? 0.03 : d > 3 ? (x + y < 14 ? 0.9 : 0.55) : 0.5, d > 3 ? brass : red); } }); // prettier-ignore
  for (const [name, n] of [["ring", 150], ["ringlet", 79]])
    put(name, n, n, A => {
      const m = (n - 1) / 2, t = n * 0.055, R = m - t - 0.5; // prettier-ignore
      prsDisc(A, m, m, R, iron, 0.1, 0);
      prsRing(A, m, m, R, t, brass);
      for (let i = 0; i < 12; i++) prsRivet(A, Math.round(m + Math.cos(i * 0.5236 + 0.26) * R), Math.round(m + Math.sin(i * 0.5236 + 0.26) * R), n * 0.017, copper, 30);
    });
  put("gauge", 117, 117, A => (prsFace(A, 58, 58, 57.6, { marks: 6, red: [0.72, 1] }), prsTube(A, [[52, 66], [80, 28]], 1.5, iron, 30, 0.4), prsBall(A, 58, 58, 5, brass, 40))); // prettier-ignore
}
// ---------- gauges that live ----------
// a gauge of r dots, its own canvas. set its wish with g.to = 0..1; the needle goes there and trembles
function prsGauge(r, o = {}) {
  const key = r + JSON.stringify({ ...o, rim: 0 }) + (o.rim ? "r" : ""), n = Math.ceil(r * 2 + 1); // prettier-ignore
  if (!PRS.sheets[key]) {
    const A = prsArt(n, n);
    prsFace(A, r, r, r - 0.4, o);
    PRS.sheets[key] = prsPut(A);
  }
  const c = document.createElement("canvas");
  c.width = c.height = n;
  c.className = "prsgauge";
  const G = { c, r, face: PRS.sheets[key], to: 0, v: 0, sp: 0, was: -1, shake: 0.006, g: c.getContext("2d") };
  PRS.gauges.add(G);
  prsNeedle(G);
  return G;
}
const prsGaugeOff = G => G && (PRS.gauges.delete(G), G.c.remove());
// a needle in whole dots onto g: the middle, how long, 0..1
function prsHand(g, cx, cy, len, v, dark = "#0b0a0c") {
  const a = Math.PI * (0.75 + 1.5 * v), x = Math.cos(a), y = Math.sin(a), w = len > 22 ? 3 : len > 9 ? 2 : 1; // prettier-ignore
  for (let s = 0; s < 2; s++) {
    g.fillStyle = s ? dark : "rgb(60 40 20 / .3)";
    for (let i = -len * 0.25; i < len; i += 0.6) {
      const q = i > len * 0.72 ? Math.max(1, w - 1) : w;
      g.fillRect(Math.round(cx + x * i - q / 2) + (s ? 0 : 1), Math.round(cy + y * i - q / 2) + (s ? 0 : 2), q, q);
    }
  }
  const h = Math.max(2, Math.round(len * 0.13));
  for (let y = -h; y <= h; y++) {
    const q = Math.round(Math.sqrt((h + 0.4) ** 2 - y * y)), dark = Math.abs(y) === h; // prettier-ignore
    g.fillStyle = "#5c2210";
    g.fillRect(Math.round(cx) - q, Math.round(cy) + y, q * 2 + 1, 1);
    if (!dark && q > 1) ((g.fillStyle = y < -h * 0.3 ? "#f5d272" : y < h * 0.4 ? "#dfb041" : "#936519"), g.fillRect(Math.round(cx) - q + 1, Math.round(cy) + y, q * 2 - 1, 1));
  }
}
function prsNeedle(G) {
  const v = Math.round(G.v * 200) / 200;
  if (v === G.was) return;
  G.was = v;
  G.g.clearRect(0, 0, G.c.width, G.c.height);
  G.g.drawImage(G.face, 0, 0);
  prsHand(G.g, G.r, G.r, G.r * 0.66, v);
}
// the one clock of the look: needles, the fire and steam of the start page. Sleeps when nothing of it is seen
function prsClock(now) {
  PRS.raf = 0;
  if (!PRS.on) return;
  const dt = Math.min(0.1, (now - PRS.last) / 1000);
  if (dt >= 0.03) {
    PRS.last = now;
    for (const G of PRS.gauges) {
      const to = G.to + (PRS.still ? 0 : (prsHash(Math.floor(now / 90), G.r * 7) - 0.5) * 2 * G.shake);
      if (PRS.still) G.v = to;
      else ((G.sp += ((to - G.v) * 190 - G.sp * 15) * Math.min(dt, 0.04)), (G.v += G.sp * Math.min(dt, 0.04)));
      G.v = clamp(G.v, -0.02, 1.02);
      prsNeedle(G);
    }
    if (PRS.front && !el("start").hidden) prsFrontLive(now);
  }
  prsWake();
}
const prsWake = () => !PRS.raf && PRS.on && (PRS.gauges.size || PRS.front) && (PRS.raf = requestAnimationFrame(prsClock));
// words in letters of riveted copper: a drawing of them, big
function prsWord(A, text, x0, y0, h, M) {
  const c = document.createElement("canvas"), g = c.getContext("2d", { willReadFrequently: true }), font = `${h * 1.38}px "Pressure Stamp"`; // prettier-ignore
  g.font = font;
  const gap = Math.round(h * 0.05), W = Math.ceil([...text].reduce((n, q) => n + g.measureText(q).width + gap, 8)), H = Math.ceil(h * 1.2); // prettier-ignore
  c.width = W;
  c.height = H;
  g.font = font;
  let px = 4;
  for (const q of text) (g.fillText(q, px, h * 1.08), (px += g.measureText(q).width + gap));
  const src = g.getImageData(0, 0, W, H).data, D = new Float32Array(W * H), at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H ? 0 : D[y * W + x]); // prettier-ignore
  for (let i = 0; i < W * H; i++) D[i] = src[i * 4 + 3] > 127 ? 99 : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[y * W + x]) D[y * W + x] = Math.min(D[y * W + x], at(x - 1, y) + 1, at(x, y - 1) + 1, at(x - 1, y - 1) + 1.4, at(x + 1, y - 1) + 1.4); // prettier-ignore
  for (let y = H; y--; ) for (let x = W; x--; ) if (D[y * W + x]) D[y * W + x] = Math.min(D[y * W + x], at(x + 1, y) + 1, at(x, y + 1) + 1, at(x + 1, y + 1) + 1.4, at(x - 1, y + 1) + 1.4); // prettier-ignore
  const deep = Math.max(3, Math.round(h * 0.07)), bev = Math.max(2, Math.round(h * 0.035)); // prettier-ignore
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (D[y * W + x]) for (let k = deep + 5; k; k--) k > deep ? prsDark(A, x0 + x + k, y0 + y + k, 0.86) : prsDot(A, x0 + x + k, y0 + y + k, 20 - k, k === deep ? 0.05 : 0.2 - k * 0.01, M); // prettier-ignore
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = D[y * W + x];
      if (!d) continue;
      const nx = at(x - 1, y) - at(x + 1, y), ny = at(x, y - 1) - at(x, y + 1); // prettier-ignore
      let v = 0.62 + prsHammer(x, y, 1e6, 9) * 1.1 + (0.5 - y / H) * 0.25, R = M; // prettier-ignore
      if (d <= bev) v += (nx + ny) * 0.17 + 0.08;
      if (d <= 1) v = nx + ny > 0 ? 0.95 : 0.1;
      if (d > 1 && y / H + prsHash(x >> 1, y >> 1) * 0.35 + prsHash(x >> 3, y >> 3) * 0.2 > 1.22) R = PRS_METAL.green;
      prsDot(A, x0 + x, y0 + y, 21, v, R);
    }
  const step = Math.max(11, Math.round(h * 0.16)), used = []; // prettier-ignore
  for (let y = 2; y < H; y++)
    for (let x = 2; x < W; x++) {
      const d = D[y * W + x], want = h * 0.082; // prettier-ignore
      if (Math.abs(d - want) > 0.6 || used.some(u => Math.hypot(u[0] - x, u[1] - y) < step)) continue;
      used.push([x, y]);
      prsRivet(A, x0 + x, y0 + y, Math.max(1.5, h * 0.032), PRS_METAL.brass, 22);
    }
  return W;
}
// how wide a word is in those letters, for a height of 1
function prsWide(text) {
  const g = document.createElement("canvas").getContext("2d");
  g.font = '100px "Pressure Stamp"';
  return [...text].reduce((n, q) => n + (g.measureText(q).width / 100) * 1.38 + 0.05, 0);
}
// ---------- the start page: the front of a boiler ----------
function prsFront() {
  const tall = innerWidth < innerHeight, low = innerHeight < 500, p = PRS.px, W = Math.ceil(innerWidth / p), H = Math.ceil(innerHeight / p), key = W + "x" + H; // prettier-ignore
  let c = $("prsfront");
  if (!c) ((c = uiMake("canvas", "", null)), (c.id = "prsfront"), $("start").prepend(c));
  if (PRS.front && PRS.front.key === key && PRS.front.letters === PRS.letters) return;
  const { copper, brass, iron, hot, red } = PRS_METAL, A = prsArt(W, H), R = (x, y, r, M) => prsRivet(A, Math.round(x), Math.round(y), r, M, 90); // prettier-ignore
  // the wall: big plates of iron, and pipes over them
  const s = low || tall ? 60 : 96;
  for (let y = 0; y < H; y += s) for (let x = -((y / s) % 2) * (s / 2); x < W; x += s) { prsSlab(A, Math.round(x), y, s, s, iron, { l: 0.36 + prsHash(x, y) * 0.1, bev: 1, cut: 0, ham: 1, z: -9 }); for (let i = 8; i < s; i += 16) for (const q of [5, s - 5]) (prsRivet(A, Math.round(x + i), y + q, 1.5, iron, -8)); } // prettier-ignore
  const w0 = tall ? W * 0.9 : low ? W * 0.56 : W * 0.63, cx = tall ? W * 0.485 : W * 0.04 + w0 / 2, hh = tall ? w0 * 0.34 : Math.min(H * 0.3, w0 * 0.3), top = tall ? H * 0.07 : H * 0.07; // prettier-ignore
  const fr = tall ? W * 0.255 : low ? H * 0.25 : H * 0.2, fx = tall ? W * 0.68 : W * 0.8, fy = tall ? H * 0.82 : H * 0.76, gr = tall ? W * 0.18 : low ? H * 0.21 : H * 0.215, gx = tall ? W * 0.2 : fx, gy = tall ? H * 0.68 : H * 0.29; // prettier-ignore
  // pipes: from the boiler to the gauge and the fire
  const t = low || tall ? 6 : 10;
  prsTube(A, [[-20, H * 0.965], [W + 20, H * 0.965]], t, copper, 0); // prettier-ignore
  prsTube(A, [[W * 0.965, -20], [W * 0.965, H + 20]], t * 1.2, copper, 6); // prettier-ignore
  if (!tall) (prsTube(A, [[gx, gy], [gx, fy]], t * 1.3, brass, 2), prsTube(A, [[cx, gy], [W + 9, gy]], t, copper, 1), prsTube(A, [[gx - gr * 1.45, H * 0.52], [gx - gr * 1.45, H + 9]], t * 0.8, copper, 2), prsTube(A, [[gx - gr * 1.45, H * 0.52], [gx, H * 0.52]], t * 0.8, copper, 2)); // prettier-ignore
  for (const q of tall ? [] : [0.12, 0.5, 0.9]) prsTube(A, [[W * 0.965 - t * 1.5, H * q], [W * 0.965 + t * 1.5, H * q]], 3.4, brass, 14); // prettier-ignore
  // gears behind the plate
  if (!tall) (prsGear(A, W * 0.655, H * 0.63, H * 0.12, 18, brass, 0.1, 1, 0.75), prsGear(A, W * 0.655 - H * 0.15, H * 0.72, H * 0.07, 11, copper, 0.2, 1, 0.9));
  // the plate the name is on
  const px = Math.round(cx - w0 / 2), py = Math.round(top), pw = Math.round(w0), L = prsWide("DRIFT"), rim = tall ? 7 : 11, lh = (pw - rim * 2 - (tall ? 12 : 34)) / (L + 0.12), ph = Math.round(lh * 1.3 + rim * 2 + 8); // prettier-ignore
  for (let y = 0; y < ph + 5; y++) for (let x = 0; x < pw; x++) prsDark(A, px + x + 5, py + y + 5, 0.4);
  prsSlab(A, px, py, pw, ph, brass, { l: 0.6, cut: Math.round(hh * 0.12), bev: 4, pat: 1.6, z: 15, grad: 0.2 });
  prsSlab(A, px + rim, py + rim, pw - rim * 2, ph - rim * 2, iron, { l: 0.27, cut: Math.round(hh * 0.1), bev: 3, in: 1, z: 16, ham: 0.5 });
  for (let i = 0; i <= 12; i++) for (const y of [rim * 0.55, ph - 1 - rim * 0.55]) R(px + hh * 0.12 + ((pw - hh * 0.24) * i) / 12, py + y, rim * 0.27, copper); // prettier-ignore
  A.z.forEach((z, i) => z > 15 && z < 21 && (A.z[i] = 15));
  prsWord(A, "DRIFT", Math.round(cx - (lh * (L + 0.05)) / 2), Math.round(py + ph / 2 - lh * 0.62), lh, copper);
  // the fire door: a ring of copper, the grate, the fire is drawn alive behind it
  prsDisc(A, fx, fy, fr * 1.1, copper, 0.5, 18);
  prsRing(A, fx, fy, fr * 1.02, fr * 0.13, copper, 20);
  prsDisc(A, fx, fy, fr * 0.84, iron, 0.1, 40);
  prsRing(A, fx, fy, fr * 0.84, fr * 0.06, brass, 41);
  for (let i = 0; i < 12; i++) R(fx + Math.cos(i * 0.5236) * fr * 1.02, fy + Math.sin(i * 0.5236) * fr * 1.02, Math.max(2, fr * 0.055), brass);
  for (const s of [-1, 1]) prsSlab(A, Math.round(fx + s * fr * 1.12 - 8), Math.round(fy - 7), 16, 14, brass, { z: 60, bev: 2 });
  // the great gauge, and a red wheel under it
  prsDisc(A, gx, gy, gr * 1.02, iron, 0.1, 30);
  prsFace(A, gx, gy, gr, { red: [0.74, 1], marks: 8, z: 50 });
  if (!tall) prsWheel(A, gx - gr * 1.45, H * 0.52, low ? 15 : 28, red, 0.2, 60);
  prsPut(A, c);
  PRS.front = { key, letters: PRS.letters, c, g: c.getContext("2d"), base: prsPut(A), fx, fy, fr, gx, gy, gr, v: 0.1, sp: 0 };
  document.documentElement.style.setProperty("--prs-under", Math.round((py + ph) * p) + "px");
  document.documentElement.style.setProperty("--prs-left", Math.round(px * p) + "px");
  prsFrontLive(performance.now());
}
// the needle, the fire behind its grate, steam from the pipe
function prsFrontLive(now) {
  const F = PRS.front, g = F.g, t = PRS.still ? 2 : now / 1000, r = F.fr * 0.78, q = 4; // prettier-ignore
  const cut = (x, y, R) => g.drawImage(F.base, Math.round(x - R), Math.round(y - R), Math.round(R * 2), Math.round(R * 2), Math.round(x - R), Math.round(y - R), Math.round(R * 2), Math.round(R * 2));
  cut(F.gx, F.gy, F.gr * 0.8);
  const to = 0.62 + Math.sin(t * 0.7) * 0.05 + Math.sin(t * 11) * 0.004;
  F.v += (to - F.v) * (PRS.still || F.v < 0.2 ? 1 : 0.12);
  prsHand(g, F.gx, F.gy, F.gr * 0.66, F.v);
  for (let y = -r; y < r; y += q)
    for (let x = -r; x < r; x += q) {
      if (x * x + y * y > r * r) continue;
      const n = prsHash(Math.round(x / q), Math.round(y / q - t * 5)) * 0.35 + (Math.sin(x * 0.12 + t * 2.1 + y * 0.03) + Math.sin(x * 0.07 - t * 1.4)) * 0.14, k = (y / r) * 0.62 + 0.42 + n - (Math.abs(x) / r) * 0.22; // prettier-ignore
      const M = PRS_METAL.hot[Math.max(0, Math.min(7, Math.floor(k * 7)))];
      g.fillStyle = k < 0.06 ? "#1a0604" : `rgb(${M[0]} ${M[1]} ${M[2]})`;
      g.fillRect(Math.round(F.fx + x), Math.round(F.fy + y), q, q);
    }
  for (let i = -3; i < 4; i++) {
    const x = Math.round(F.fx + (i * r) / 3.5), h = Math.sqrt(Math.max(0, r * r - ((i * r) / 3.5) ** 2)); // prettier-ignore
    g.fillStyle = "#0c0708";
    g.fillRect(x - 2, F.fy - h, 5, h * 2);
    g.fillStyle = "#7c2c10";
    g.fillRect(x - 2, F.fy - h, 1, h * 2);
  }
}
// ---------- a talk ----------
// each choice gets the rod that pushes it, its valve and its steam; the one of your own past a gauge
function prsChoices(opts) {
  const o = el("opts");
  o.style.setProperty("--n", opts.length);
  o.classList.toggle("many", opts.length > 6);
  [...o.children].forEach((b, i) => {
    if (b.querySelector(".prsrod")) return;
    for (const k of ["rod", "wheel", "puff"]) uiMake("i", "prs" + k, b);
    if (opts[i] && opts[i][3] && opts[i][3].tag) {
      b.classList.add("own");
      const G = (PRS.own = prsGauge(15, { red: [0.7, 1], marks: 4 }));
      G.to = 0.86;
      G.v = 0.5;
      b.insertBefore(G.c, b.querySelector(".prsrod"));
    }
  });
  prsWake();
}
function prsTalkOff() {
  for (const G of PRS.gauges) if (G === PRS.own || !G.c.isConnected) PRS.gauges.delete(G);
}
// ---------- the shop ----------
// what we put on it once: the gauge of the keeper's patience, and the cylinder
function prsTradeMake() {
  const e = TRADE.e, box = uiMake("div", "prspat", e), beam = TRADE.q(".beam"); // prettier-ignore
  PRS.pat = prsGauge(58, { red: [0.66, 1], marks: 6 });
  box.append(PRS.pat.c);
  uiMake("i", "prssteam", box);
  PRS.cyl = uiMake("div", "prscyl", beam);
  for (const k of ["back", "his", "mine", "glow", "glass"]) PRS["c" + k] = uiMake("canvas", "prsc" + k, PRS.cyl);
  PRS.nums = [uiMake("b", "prsn l", PRS.cyl), uiMake("b", "prsn r", PRS.cyl)];
}
// the cylinder, w by h dots: drawn when its size changes
function prsCylinder(w, h) {
  const { copper, brass, iron, steel, red, hot } = PRS_METAL, B = prsArt(w, h), m = (h - 1) / 2, cap = h * 0.5; // prettier-ignore
  prsSlab(B, Math.round(cap), 4, Math.round(w - cap * 2), h - 8, iron, { l: 0.13, in: 1, bev: 3, cut: 0, ham: 0.4 });
  prsPut(B, PRS.cback);
  const wide = Math.round(w - cap * 2); // the inside
  for (const [c, M, s] of [[PRS.chis, copper, 1], [PRS.cmine, brass, -1]]) { // prettier-ignore
    const A = prsArt(wide, h), hx = s > 0 ? wide - 1 : 0, r = (h - 14) / 2; // prettier-ignore
    prsTube(A, [[hx - s * 4, m], [hx - s * (wide + 20), m]], h * 0.1, steel, 0); // prettier-ignore
    // its head: a drum with two rings
    for (let x = 0; x < 20; x++) for (let y = -r; y <= r; y++) prsDot(A, Math.round(hx - s * x), Math.round(m + y), 20, x === 0 || x === 19 ? 0.08 : prsLight(0, (y / r) * 0.95) * (x === 5 || x === 6 || x === 12 || x === 13 ? 0.45 : 1.08) + prsHash(x, y + 90) * 0.05, x > 7 && x < 12 && s > 0 ? red : M); // prettier-ignore
    for (let x = 20; x < 28; x++) for (let y = -r * 0.5; y <= r * 0.5; y++) prsDot(A, Math.round(hx - s * x), Math.round(m + y), 19, prsLight(0, y / (r * 0.52)), steel);
    prsPut(A, c);
  }
  const L = prsArt(24, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < 24; x++) { const d = Math.hypot((x - 11.5) / 11, (y - m) / (h * 0.42)); if (d < 1 && prsHash(x >> 1, y >> 1) < 1.25 - d) prsDot(L, x, y, 1, 1 - d * 0.75, hot); } // prettier-ignore
  prsPut(L, PRS.cglow);
  // in front: the rims, the straps, and the two round ends that carry the sums
  const G = prsArt(w, h);
  for (const y of [4, h - 5]) prsTube(G, [[cap, y], [w - cap, y]], 3.6, copper, 0); // prettier-ignore
  for (const x of [w * 0.5 - wide * 0.27, w * 0.5 + wide * 0.27]) { prsSlab(G, Math.round(x - 4), 0, 8, h, brass, { z: 5, bev: 2, cut: 1 }); for (const y of [5, h - 6]) prsRivet(G, Math.round(x), y, 2, copper, 9); } // prettier-ignore
  for (const x of [cap, w - 1 - cap]) prsFace(G, x, m, cap, { marks: 0, l: 0.66, z: 20, rim: x === cap ? copper : brass });
  prsPut(G, PRS.cglass);
  const g = PRS.cglass.getContext("2d");
  g.fillStyle = "rgb(255 235 200 / .13)";
  g.fillRect(cap * 2, Math.round(h * 0.2), wide - cap * 2, 3);
  g.fillStyle = "rgb(255 235 200 / .3)";
  g.fillRect(cap * 2 + 8, Math.round(h * 0.2), 26, 2);
  PRS.wide = wide;
}
// after every change: where the pistons stand and how much he still takes
function prsTrade(T) {
  const D = T.on;
  if (!D) return;
  if (!PRS.pat || !PRS.cyl.isConnected) prsTradeMake();
  const p = PRS.px, W = Math.floor(PRS.cyl.clientWidth / p), H = Math.floor(PRS.cyl.clientHeight / p); // prettier-ignore
  if (W < 60 || H < 14) return;
  if (PRS.cw !== W + "x" + H) ((PRS.cw = W + "x" + H), prsCylinder(W, H));
  const s = dealSum(D), all = D.cells + s.mine + D.owe, any = s.his || all, miss = clamp(s.gap / Math.max(4, s.his, all), -1, 1), I = PRS.wide; // prettier-ignore
  const open = !any ? 0.62 : miss > 0 ? 0.05 + miss * 0.55 : 0, push = miss < 0 ? miss * 0.2 : 0, mid = 0.5 + push; // prettier-ignore
  const x1 = Math.round((mid - open / 2 - 1) * I) * p, x2 = Math.round((mid + open / 2) * I) * p; // prettier-ignore
  PRS.chis.style.transform = `translateX(${x1}px)`;
  PRS.cmine.style.transform = `translateX(${x2}px)`;
  PRS.cglow.style.transform = `translateX(${Math.round(mid * I - 12) * p}px)`;
  const even = any && s.gap <= 0;
  if (even && !PRS.even) (PRS.cyl.classList.remove("meet"), void PRS.cyl.offsetWidth, PRS.cyl.classList.add("meet"));
  PRS.even = even;
  PRS.cyl.classList.toggle("even", !!even);
  hudText(PRS.nums[0], String(s.his));
  hudText(PRS.nums[1], String(all));
  const v = 1 - D.pat / 6;
  if (PRS.was !== D.pat || PRS.who !== T.id) {
    const box = PRS.pat.c.parentNode;
    if (PRS.who === T.id && D.pat < PRS.was) (box.classList.remove("hit"), void box.offsetWidth, box.classList.add("hit"));
    PRS.was = D.pat;
    PRS.who = T.id;
    box.classList.toggle("hot", D.pat <= 2);
  }
  PRS.gauges.add(PRS.pat);
  PRS.pat.to = 0.04 + v * 0.93;
  PRS.pat.shake = 0.005 + v * v * 0.022;
  if (PRS.fresh !== T.id) ((PRS.fresh = T.id), (PRS.pat.v = PRS.pat.to), prsNeedle(PRS.pat));
  // the strip has as many columns as it has plates
  T.q(".moves").style.setProperty("--n", T.strip.length);
  prsWake();
}
// ---------- the skills: a boiler with eight mains ----------
const PRS_ROWS = { slow: [-1, 0], trickster: [-1, 1], pilot: [-1, 2], breacher: [-1, 3], talker: [1, 0], steamer: [1, 1], runner: [1, 2], rammer: [1, 3] };
const PRS_STEP = [0.62, 0.95, 1.28, 1.6]; // how far out the plates of a main stand
// where all plates stand (units: half the picture's height)
function prsLay(T) {
  const tall = innerWidth < innerHeight, pitch = (PRS.pitch = tall ? 0.8 : 0.625), fork = (PRS.fork = tall ? 0.17 : 0.145); // prettier-ignore
  for (const w in WAYS) {
    const [s, r] = PRS_ROWS[w], y = (r - 1.5) * pitch, W = TREE_WAYS[w]; // prettier-ignore
    W.x = s;
    W.y = y;
    W.tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t);
      L.forEach((k, j) => Object.assign(T.at[k.id], { x: s * PRS_STEP[i], y: y + (L.length > 1 ? (j ? fork : -fork) : 0), r: t === 4 ? 0.105 : 0.078 }));
    });
  }
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => PRS_ROWS[w]);
    Object.assign(T.at[b.id], p[0] === q[0] ? { x: p[0] * prsJoint(2), y: ((p[1] + q[1]) / 2 - 1.5) * pitch } : { x: 0, y: 1.5 * pitch + (tall ? 0.36 : 0.275) }, { r: 0.062 });
  }
}
const prsJoint = i => (i ? (PRS_STEP[i - 1] + PRS_STEP[i]) / 2 : 0.45);
function prsSize(T) {
  prsLay(T);
  const tall = T.w < T.h, low = T.h < 500; // prettier-ignore
  T.unit = tall ? Math.min(T.field[2] / 3.52, T.field[3] / 3.6) : Math.min(T.field[2] / 3.52, (T.h - (low ? 66 : 84)) / 2.5);
  T.my = tall ? T.field[3] * 0.615 : (T.h + (low ? 60 : 78)) / 2 - T.unit * 0.05;
  PRS.sig = "";
  const e = document.documentElement.style;
  e.setProperty("--prs-mx", Math.round(T.mx) + "px");
  e.setProperty("--prs-my", Math.round(T.my) + "px");
  e.setProperty("--prs-u", Math.round(T.unit) + "px");
}
const prsMine = id => SKILLED.lent || !!SKILLED.got[id];
// the still picture: the wall once for each size; the machine again when you have learned something
function prsMachine() {
  const T = TREE, p = PRS.px, W = Math.ceil(T.w / p), H = Math.ceil(T.h / p), U = T.unit / p, ox = T.mx / p, oy = T.my / p; // prettier-ignore
  const { copper, brass, iron, steel, hot, red, ivory } = PRS_METAL, X = x => ox + x * U, Y = y => oy + y * U; // prettier-ignore
  const sig = [W, H, U.toFixed(2), SKILLED.lent, T.order.map(id => (id === "you" ? "" : skillState(id)[0])).join("")].join();
  if (sig === PRS.sig) return;
  PRS.sig = sig;
  if (PRS.wallKey !== W + "x" + H) {
    PRS.wallKey = W + "x" + H;
    const A = prsArt(W, H), s = T.small ? 54 : 84; // prettier-ignore
    for (let y = 0, r = 0; y < H; y += s, r++)
      for (let x = r % 2 ? -s : 0; x < W; x += s * 2) {
        prsSlab(A, x, y, s * 2, s, iron, { l: 0.29 + prsHash(x, y) * 0.07, bev: 1, cut: 0, ham: 0.8 });
        for (let i = 7; i < s * 2; i += 14) for (const q of [4, s - 5]) prsRivet(A, x + i, y + q, 1.3, iron, 1);
      }
    PRS.wall = prsPut(A);
  }
  const A = prsArt(W, H), t = U * 0.034; // prettier-ignore
  PRS.flow = [];
  const run = (pts, lit, z = 0, k = 1) => {
    const P = pts.map(([x, y]) => [X(x), Y(y)]);
    prsTube(A, P, t * k, lit ? hot : copper, z, lit ? 0.86 : 0.78);
    if (lit) {
      let l = 0;
      const at = P.map((q, i) => (l += i ? Math.hypot(q[0] - P[i - 1][0], q[1] - P[i - 1][1]) : 0));
      PRS.flow.push({ P: pts, at, l });
    }
  }, clip = (x, y, up) => { // a flange across a pipe
    const a = X(x), b = Y(y), h = t * 1.65; // prettier-ignore
    prsTube(A, up ? [[a - h, b], [a + h, b]] : [[a, b - h], [a, b + h]], Math.max(1.8, t * 0.42), brass, 12); // prettier-ignore
  }; // prettier-ignore
  for (const w in WAYS) {
    const [s] = PRS_ROWS[w], W1 = TREE_WAYS[w], y = W1.y, n = wayCount(w) || SKILLED.lent; // prettier-ignore
    run([[s * 0.2, y], [s * prsJoint(0), y]], !!n, 1, 1.25); // prettier-ignore
    clip(s * 0.37, y);
    W1.tiers.forEach((q, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === q), a = s * prsJoint(i), last = i === W1.tiers.length - 1, b = s * (last ? PRS_STEP[i] : prsJoint(i + 1)), later = !last && WAYS[w].skills.some(k => k.tier > q && prsMine(k.id)); // prettier-ignore
      for (const k of L) {
        const m = prsMine(k.id), yy = T.at[k.id].y, x = T.at[k.id].x; // prettier-ignore
        run([[a, y], [a, yy], [x, yy]], m, m ? 3 : 0); // prettier-ignore
        if (!last) run([[x, yy], [b, yy], [b, y]], m, m ? 3 : 0); // prettier-ignore
      }
      // the valve of a fork
      if (L.length > 1) prsWheel(A, X(a), Y(y), U * 0.062, L.some(k => prsMine(k.id)) ? red : steel, L[0] && prsMine(L[0].id) ? 0.5 : 0, 20);
      else (clip(a + s * 0.05, y), later);
    });
  }
  for (const b of BRIDGES) {
    const n = T.at[b.id], m = prsMine(b.id); // prettier-ignore
    for (const w of b.of) {
      const [s] = PRS_ROWS[w], x = s * prsJoint(2), y = TREE_WAYS[w].y; // prettier-ignore
      if (n.x) run([[x, y], [n.x, n.y]], m, -9, 0.72), clip(x, (y * 0.42 + n.y * 0.58), true); // prettier-ignore
      else run([[x, y], [x, n.y], [0, n.y]], m, -9, 0.72), clip(x * 0.35, n.y); // prettier-ignore
    }
  }
  // the boiler: a tall drum of copper with hoops of brass
  const bw = 0.3 * U, y0 = Y(-1.5 * PRS.pitch - 0.2), y1 = Y(1.5 * PRS.pitch + 0.14), cx = ox, cap = bw * 0.62; // prettier-ignore
  for (let y = Math.floor(y0); y <= y1; y++) {
    const top = clamp((y - y0) / cap, 0, 1), bot = clamp((y1 - y) / (cap * 0.5), 0, 1), k = Math.sqrt(1 - (1 - top) ** 2) * Math.sqrt(1 - ((1 - bot) * 0.75) ** 2), r = Math.max(1, bw * k); // prettier-ignore
    for (let x = Math.ceil(cx - r); x <= cx + r; x++) {
      const a = (x - cx) / r, v = prsLight(a * 0.97, top < 1 ? -(1 - top) * 0.6 : 0) * 0.98 + prsHammer(x, y, 1e6, 9) * 0.8 - (1 - bot) * 0.12; // prettier-ignore
      const gr = prsHash(x >> 1, y >> 1) * 0.5 + prsHash(x >> 3, y >> 3) * 0.5 + Math.abs(a) * 0.35 + (y - y0) / (y1 - y0) * 0.12 > 1.13; // prettier-ignore
      prsDot(A, x, y, 40, Math.abs(a) > 0.985 ? 0.04 : v, gr ? PRS_METAL.green : copper);
    }
  }
  const hoop = yy => { const y = Math.round(Y(yy)); for (let j = -4; j <= 4; j++) for (let x = Math.ceil(cx - bw - 2); x <= cx + bw + 2; x++) prsDot(A, x, y + j, 42, Math.abs(j) === 4 ? 0.06 : prsLight(((x - cx) / (bw + 2)) * 0.97, j / 6), brass); for (let i = -4; i <= 4; i++) prsRivet(A, Math.round(cx + Math.sin((i / 4.6) * 1.5) * bw), y, 1.8, copper, 44); }; // prettier-ignore
  hoop(-1.5 * PRS.pitch + 0.24);
  hoop(0.1);
  hoop(1.5 * PRS.pitch - 0.02);
  // where each main leaves it
  for (const w in WAYS) { const s = PRS_ROWS[w][0]; prsTube(A, [[X(s * 0.3), Y(TREE_WAYS[w].y - 0.07)], [X(s * 0.3), Y(TREE_WAYS[w].y + 0.07)]], U * 0.026, brass, 50); } // prettier-ignore
  // the fire door
  const fy = Y(0.42), fr = U * 0.2; // prettier-ignore
  PRS.fire = { x: cx, y: fy, r: fr * 0.78 };
  prsDisc(A, cx, fy, fr, iron, 0.06, 60);
  prsRing(A, cx, fy, fr, fr * 0.16, brass, 61);
  for (let i = 0; i < 8; i++) prsRivet(A, Math.round(cx + Math.cos(i * 0.785) * fr), Math.round(fy + Math.sin(i * 0.785) * fr), Math.max(1.4, fr * 0.08), copper, 80);
  // the gauge of how far you are
  PRS.stage = { x: cx, y: Y(-0.24), r: U * 0.22 };
  prsFace(A, cx, PRS.stage.y, U * 0.22, { marks: 8, red: [0.8, 1], z: 60 });
  // the plates: gauges; the great ones stand as domes
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], K = SKILL_AT[id], st = skillState(id), m = prsMine(id), x = X(n.x), y = Y(n.y), r = n.r * U, z = 100; // prettier-ignore
    const rim = m || st === "yes" ? brass : st === "shut" ? iron : copper;
    if (K.tier === 4) {
      // a dome on a flange, with a small vent on top
      prsTube(A, [[x - r * 1.05, y + r * 0.95], [x + r * 1.05, y + r * 0.95]], r * 0.17, rim, z); // prettier-ignore
      prsTube(A, [[x, y - r * 1.3], [x, y - r * 0.7]], r * 0.2, brass, z); // prettier-ignore
      prsTube(A, [[x - r * 0.3, y - r * 1.3], [x + r * 0.3, y - r * 1.3]], r * 0.12, brass, z + 5); // prettier-ignore
      for (let yy = Math.floor(-r); yy <= r * 0.9; yy++) for (let xx = Math.floor(-r); xx <= r; xx++) { const a = xx / r, b = Math.min(0, yy / r); if (a * a + b * b < 1) prsDot(A, Math.round(x + xx), Math.round(y + yy), z + 8, (prsLight(a * 0.95, b * 0.95) + prsHammer(xx + 99, yy + 99, 1e6, 7) * 0.6) * (m ? 1.1 : 0.8), m ? brass : copper); } // prettier-ignore
      prsDisc(A, x, y + r * 0.05, r * 0.68, m ? ivory : iron, m ? 0.7 : 0.16, z + 30, m ? 0.25 : -0.12);
      prsRing(A, x, y + r * 0.05, r * 0.7, r * 0.1, rim, z + 30);
      for (const a of [-0.9, 0.9]) prsRivet(A, Math.round(x + a * r), Math.round(y + r * 0.95), Math.max(1.3, r * 0.1), steel, z + 40);
    } else {
      prsDisc(A, x, y, r * 0.9, m ? ivory : iron, m ? 0.68 : st === "yes" ? 0.24 : 0.14, z, m ? 0.3 : -0.1);
      prsRing(A, x, y, r * 0.88, r * 0.15, rim, z + 2, m || st === "yes" ? 1.05 : st === "shut" ? 1.4 : 0.72);
      if (K.bridge) for (const a of [0.785, 2.356, 3.927, 5.498]) prsRivet(A, Math.round(x + Math.cos(a) * r * 0.9), Math.round(y + Math.sin(a) * r * 0.9), Math.max(1.4, r * 0.14), copper, z + 20);
    }
  }
  // the shadow all of it throws on the wall, and the glow of hot pipes
  const c = (PRS.machine ||= document.createElement("canvas")), m = prsPut(A), g = (c.width = W, c.height = H, c.getContext("2d")); // prettier-ignore
  g.drawImage(PRS.wall, 0, 0);
  const sh = document.createElement("canvas"), q = (sh.width = W, sh.height = H, sh.getContext("2d")); // prettier-ignore
  q.drawImage(m, 0, 0);
  q.globalCompositeOperation = "source-in";
  q.fillStyle = "#000";
  q.fillRect(0, 0, W, H);
  g.globalAlpha = 0.6;
  g.drawImage(sh, Math.round(U * 0.02), Math.round(U * 0.03));
  g.globalAlpha = 1;
  g.globalCompositeOperation = "lighter";
  g.lineCap = g.lineJoin = "round";
  for (const [wide, o] of [[0.3, 0.07], [0.17, 0.12], [0.1, 0.2]]) { // prettier-ignore
    g.strokeStyle = `rgb(255 110 30 / ${o})`;
    g.lineWidth = U * wide;
    for (const f of PRS.flow) (g.beginPath(), f.P.forEach((v, i) => g[i ? "lineTo" : "moveTo"](X(v[0]), Y(v[1]))), g.stroke());
  }
  g.globalCompositeOperation = "source-over";
  g.drawImage(m, 0, 0);
}
// steam in whole puffs, up from a point: g, x, y in css pixels, size, a number of its own
function prsSteam(g, x, y, size, t, seed, many = 4) {
  for (let i = 0; i < many; i++) {
    const u = (t * 0.55 + i / many + seed) % 1, f = Math.min(7, Math.floor(u * 8)); // prettier-ignore
    g.drawImage(PRS.puff, f * 40, 0, 40, 40, Math.round(x - size / 2 + Math.sin(seed * 9 + i * 2 + u * 3) * size * 0.14), Math.round(y - size * 0.6 - u * size * 0.9), size, size);
  }
}
// every frame: the picture, and on it what moves
function prsTree(g, U, E, e, now) {
  prsMachine();
  const T = TREE, p = PRS.px, z = T.zoom, t = PRS.still ? 1 : T.t, sx = treeX(-T.mx / T.unit), sy = treeY(-T.my / T.unit), d = p * z, focus = T.at[T.sel]; // prettier-ignore
  g.imageSmoothingEnabled = false;
  g.fillStyle = "#0b0b0f";
  g.fillRect(0, 0, T.w, T.h);
  if (z > 1.01) for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, 1], [1, 1]]) g.drawImage(PRS.wall, sx + i * PRS.wall.width * d, sy + j * PRS.wall.height * d, PRS.wall.width * d, PRS.wall.height * d); // prettier-ignore
  g.drawImage(PRS.machine, sx, sy, PRS.machine.width * d, PRS.machine.height * d);
  // from here on a dot of the picture is d wide
  const S = (x, y) => [sx + x * d, sy + y * d];
  // the fire
  const F = PRS.fire, q = 3; // prettier-ignore
  for (let y = -F.r; y < F.r; y += q)
    for (let x = -F.r; x < F.r; x += q) {
      if (x * x + y * y > F.r * F.r) continue;
      const lit = 0.24 + skillStage() * 0.1 + (E && e < 0.4 ? 0.3 : 0), k = (y / F.r) * 0.55 + lit + prsHash(Math.round(x / q), Math.round(y / q - t * 6)) * 0.38 + Math.sin(x * 0.25 + t * 3) * 0.08; // prettier-ignore
      if (k < 0.05) continue;
      const M = PRS_METAL.hot[Math.min(7, Math.floor(k * 7))], P = S(F.x + x, F.y + y); // prettier-ignore
      g.fillStyle = `rgb(${M[0]} ${M[1]} ${M[2]})`;
      g.fillRect(P[0], P[1], q * d + 0.5, q * d + 0.5);
    }
  g.fillStyle = "#0a0608";
  for (let i = -2; i < 3; i++) { const h = Math.sqrt(F.r * F.r - (i * F.r * 0.36) ** 2), P = S(F.x + i * F.r * 0.36 - 1, F.y - h); g.fillRect(P[0], P[1], 2.4 * d, h * 2 * d); } // prettier-ignore
  // your gauge
  const G = PRS.stage, P = S(G.x, G.y), want = Math.min(1, skillCount() / 16) * 0.94 + 0.03 + (PRS.still ? 0 : Math.sin(t * 9) * 0.004) + (E ? Math.max(0, 0.16 - Math.abs(e - 0.3) * 0.5) : 0); // prettier-ignore
  PRS.sv = (PRS.sv ?? 0) + (want - (PRS.sv ?? 0)) * 0.12;
  g.save();
  g.translate(P[0], P[1]);
  g.scale(d, d);
  prsHand(g, 0, 0, G.r * 0.62, PRS.sv);
  g.restore();
  // pressure runs in the hot pipes
  for (const f of PRS.flow) {
    const n = Math.max(1, Math.round(f.l / 26));
    for (let i = 0; i < n; i++) {
      const at = ((t * 0.9 + i) % n) / n * f.l; // prettier-ignore
      let j = 1;
      while (j < f.at.length - 1 && at > f.at[j]) j++;
      const k = (at - f.at[j - 1]) / (f.at[j] - f.at[j - 1] || 1), x = lerp(f.P[j - 1][0], f.P[j][0], k), y = lerp(f.P[j - 1][1], f.P[j][1], k), w = f.P[j - 1][0] === f.P[j][0]; // prettier-ignore
      g.fillStyle = "#fff3bf";
      g.fillRect(Math.round(treeX(x) - (w ? 1 : 3) * d), Math.round(treeY(y) - (w ? 3 : 1) * d), (w ? 2 : 6) * d, (w ? 6 : 2) * d);
    }
  }
  // the drawings on the plates
  g.lineCap = g.lineJoin = "round";
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], st = skillState(id), m = prsMine(id), great = SKILL_AT[id].tier === 4, x = treeX(n.x), y = treeY(n.y) + (great ? n.r * U * 0.05 : 0), r = n.r * U * (great ? 0.62 : 0.72); // prettier-ignore
    if (x < -60 || y < -60 || x > T.w + 60 || y > T.h + 60) continue;
    const can = st === "yes" && !m;
    if (can) {
      // it can be opened: its rim beats
      g.strokeStyle = `rgb(255 200 90 / ${(0.45 + 0.4 * Math.sin(t * 4)).toFixed(2)})`;
      g.lineWidth = Math.max(2, U * 0.012);
      g.beginPath();
      g.arc(x, y, n.r * U * (great ? 0.86 : 1.1), 0, 7);
      g.stroke();
    }
    if (T.small && z < 1.4) {
      g.fillStyle = m ? "#14100c" : can ? "#ffd98a" : "#5c5b61"; // (from far off only a dot)
      g.fillRect(x - r * 0.3, y - r * 0.3, r * 0.6, r * 0.6);
      continue;
    }
    const s = (r * 1.44) / 24;
    g.save();
    g.translate(x - 12 * s, y - 12 * s);
    g.scale(s, s);
    g.lineWidth = Math.max(2, 1.6 / s);
    g.strokeStyle = m ? "#120d0a" : can ? "#ffe9bd" : st === "shut" ? "#7a3c2c" : "#98938c";
    g.stroke(iconPath(id));
    g.restore();
    if (st === "shut" && !m) ((g.fillStyle = "#c22a16"), g.save(), g.translate(x, y), g.rotate(-0.6), g.fillRect(-n.r * U * 1.1, -U * 0.012, n.r * U * 2.2, U * 0.024), g.restore());
    if (great && m) prsSteam(g, x, treeY(n.y - n.r * 1.35), 80 * z, t, n.y + 5);
  }
  // the chosen one: a red handwheel round it, that turns as you come
  if (T.sel !== "you" && focus) {
    if (PRS.sel !== T.sel) ((PRS.sel = T.sel), (PRS.turn = 1));
    PRS.turn = Math.max(0, (PRS.turn || 0) - 0.07);
    const R = focus.r * U * 1.42, x = treeX(focus.x), y = treeY(focus.y), a = PRS.turn * PRS.turn * 2.4 + (E && e < 0.3 ? e * 14 : 0); // prettier-ignore
    for (const [w, col] of [[0.036, "#2a0504"], [0.026, "#c02412"], [0.01, "#ff9a70"]]) { // prettier-ignore
      g.strokeStyle = col;
      g.lineWidth = Math.max(1, w * U);
      g.beginPath();
      g.arc(x, y, R, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const q = a + (i * Math.PI) / 4, k = Math.max(5, Math.round(U * 0.04)); // prettier-ignore
      g.fillStyle = "#2a0504";
      g.fillRect(Math.round(x + Math.cos(q) * R - k / 2 - 1), Math.round(y + Math.sin(q) * R - k / 2 - 1), k + 2, k + 2);
      g.fillStyle = "#e8452a";
      g.fillRect(Math.round(x + Math.cos(q) * R - k / 2), Math.round(y + Math.sin(q) * R - k / 2), k, k);
      g.fillStyle = "#ffc0a0";
      g.fillRect(Math.round(x + Math.cos(q) * R - k / 2), Math.round(y + Math.sin(q) * R - k / 2), k, Math.ceil(k / 4));
    }
  }
  // the names of the mains, over their first valve
  const px = T.small ? 13 : Math.max(16, Math.round(T.unit * 0.056));
  g.font = `${px}px "Pressure Stamp"`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  for (const w in WAYS) {
    const [s] = PRS_ROWS[w], on = focus && focus.way === w, has = wayCount(w) > 0, x = treeX(s * (T.small ? 0.62 : 0.52)), y = treeY(TREE_WAYS[w].y - PRS.fork - (T.small && z < 1.4 ? 0.13 : 0.125)), l = g.measureText(WAYS[w].name).width + px * 1.1, h = px * 1.6; // prettier-ignore
    if (T.small) (g.fillStyle = "rgb(10 9 12 / .85)", g.fillRect(x - l / 2, y - h / 2, l, h)); // prettier-ignore
    else {
      g.fillStyle = "#0a0607";
      g.fillRect(Math.round(x - l / 2) - 2, Math.round(y - h / 2) - 2, Math.round(l) + 4, Math.round(h) + 6);
      g.fillStyle = on ? "#f5d272" : has ? "#dfb041" : "#8c5a2c";
      g.fillRect(Math.round(x - l / 2), Math.round(y - h / 2), Math.round(l), Math.round(h));
      g.fillStyle = on ? "#fff3bf" : has ? "#f5d272" : "#b87c42";
      g.fillRect(Math.round(x - l / 2), Math.round(y - h / 2), Math.round(l), 2);
      g.fillStyle = on || has ? "#936519" : "#5c3416";
      g.fillRect(Math.round(x - l / 2), Math.round(y + h / 2) - 2, Math.round(l), 2);
    }
    g.fillStyle = T.small ? (on || has ? "#ffd98a" : "#cbb89a") : "#160b04";
    g.fillText(WAYS[w].name, x, y + 1);
  }
  prsSteam(g, treeX(0.12), treeY(-1.5 * PRS.pitch - 0.14), 70 * z, t * 0.7, 0.3, 3);
  if (E) prsLearn(g, U, E, e);
}
// the moment you learn: hot pressure runs from the boiler to the plate, then it blows; what you turned from goes cold with a clang
function prsLearn(g, U, E, e) {
  const T = TREE, n = T.at[E.id], K = SKILL_AT[E.id], w = K.way || K.of[0], y = TREE_WAYS[w].y, s = PRS_ROWS[w][0]; // prettier-ignore
  const u = clamp(e / 0.26, 0, 1), road = [[0, y], [n.x - (n.x ? s * 0.17 : 0), y], [n.x - (n.x ? s * 0.17 : 0), n.y], [n.x, n.y]]; // prettier-ignore
  if (u < 1)
    for (let i = 0; i < 26; i++) {
      const at = clamp(u * 1.25 - i * 0.012, 0, 1) * 3 * 0.999, j = Math.floor(at), k = at - j, x = treeX(lerp(road[j][0], road[j + 1][0], k)), yy = treeY(lerp(road[j][1], road[j + 1][1], k)), h = U * 0.07 * (1 - i / 30); // prettier-ignore
      g.fillStyle = i < 5 ? "#fffbe6" : i < 14 ? "#ffcc70" : "#ee6c16";
      g.fillRect(Math.round(x - h / 2), Math.round(yy - h / 2), h, h);
    }
  const v = clamp((e - 0.26) / 0.45, 0, 1);
  if (v <= 0 || v >= 1) return;
  const x = treeX(n.x), yy = treeY(n.y); // prettier-ignore
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * 6.283, d = U * (0.1 + (1 - (1 - v) ** 3) * 0.4), f = Math.min(7, Math.floor(v * 8)), z = U * 0.34; // prettier-ignore
    g.drawImage(PRS.puff, f * 40, 0, 40, 40, Math.round(x + Math.cos(a) * d - z / 2), Math.round(yy + Math.sin(a) * d - z / 2), z, z);
  }
  for (let i = 0; i < 30; i++) {
    const a = hash(i) * 6.283, d = U * (0.08 + (1 - (1 - v) ** 2) * (0.15 + hash(i * 3) * 0.45)), h = Math.max(2, U * 0.02 * (1 - v)); // prettier-ignore
    g.fillStyle = i % 2 ? "#ffa03a" : "#fffbe6";
    g.fillRect(Math.round(x + Math.cos(a) * d), Math.round(yy + Math.sin(a) * d + v * v * U * 0.12), h, h);
  }
}
// which main a finger means, from far off
function prsWayAt(x, y) {
  const T = TREE;
  if (Math.abs(x - treeX(0)) < T.unit * 0.31 || y > T.field[3] || x > T.field[2]) return null;
  const s = x > treeX(0) ? 1 : -1, r = clamp(Math.floor((y - treeY(0)) / (PRS.pitch * T.unit) + 2), 0, 3); // prettier-ignore
  return Object.keys(PRS_ROWS).find(w => PRS_ROWS[w][0] === s && PRS_ROWS[w][1] === r) || null;
}
// ---------- health and breath ----------
function prsVital() {
  if (!PRS.breath) {
    PRS.breath = prsGauge(15, { red: [0, 0.3], marks: 3 });
    PRS.breath.shake = 0;
    el("vital").append(PRS.breath.c);
  }
  const to = FIGHT.breath / (FIGHT.most || 1);
  if (PRS.breath.to !== to) ((PRS.breath.to = to), PRS.gauges.add(PRS.breath), prsWake());
}
// ---------- on and off ----------
// how big a dot is: 2 on most screens, 3 on very large ones; phones have half dots
const prsDotSize = () => (Math.min(innerWidth, innerHeight) < 560 ? ((window.devicePixelRatio || 1) >= 2 ? 1.5 : 1) : innerHeight > 1250 ? 3 : 2);
function prsResize() {
  if (!PRS.on) return;
  PRS.px = prsDotSize();
  document.documentElement.style.setProperty("--pp", PRS.px + "px");
  PRS.cw = "";
  if (TRADE.on) prsTrade(TRADE);
  if (HUD.menu === "start") prsFront();
}
function prsMenu() {
  const wall = !!HUD.menu && !UI.playing; // (before you play there is no world behind it: the boiler front stays)
  if (wall) prsFront();
  document.documentElement.classList.toggle("prswall", wall);
  prsWake();
}
addEventListener("resize", prsResize);
UI_LOOKS[7] = {
  cam: { wide: [0.9, 0.22, -0.01], tall: [0.94, 0, -0.33] },
  on() {
    PRS.on = true;
    PRS.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    prsParts();
    prsResize();
    if (!PRS.asked && document.fonts) ((PRS.asked = true), document.fonts.load('40px "Pressure Stamp"').then(() => ((PRS.letters = true), PRS.on && HUD.menu === "start" && prsFront())));
    if (TALK.ready && TALK.opts) prsChoices(TALK.opts);
    prsMenu();
  },
  off() {
    PRS.on = false;
    for (const e of document.querySelectorAll(".prsrod, .prswheel, .prspuff, #prsfront, .prspat, .prscyl, .prsgauge")) e.remove();
    for (const e of document.querySelectorAll("#opts .own")) e.classList.remove("own");
    PRS.gauges.clear();
    PRS.front = PRS.pat = PRS.cyl = PRS.breath = PRS.own = null;
    PRS.cw = PRS.sig = PRS.fresh = "";
    document.documentElement.classList.remove("prswall");
  },
  choices: prsChoices,
  talkOff: prsTalkOff,
  menu: prsMenu,
  menuOff: () => document.documentElement.classList.remove("prswall"),
  tick: () => FIGHT.on && prsVital(),
  trade: prsTrade,
  tradeOff: () => (PRS.gauges.delete(PRS.pat), (PRS.fresh = "")),
  treeLay: prsLay,
  treeSize: prsSize,
  treeDraw: prsTree,
  treeWayAt: prsWayAt,
};

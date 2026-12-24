// ===== steam glass (look 9): blown glass, copper and brass. All of it is painted here in big pixels; css/ui9.css says where it goes =====
// Pictures are made once, at one pixel each, and shown --p css pixels large. Teal is alive, rose is what you mean (or danger), violet is your past
const STG_INK = Object.fromEntries(
  Object.entries({
    cop: "170a08 34140e 5a2618 853f26 ad6039 d08a5a f0bd8c",
    brs: "150f08 322410 584219 866a2d b19348 d8bd70 f8e9b0",
    wood: "0c0605 140a07 1d0f0a 27150d 321c11 40261a",
    teal: "03191a 05302c 0a5247 168068 3bb58c 8fe2b4 e4ffe8",
    rose: "24060f 4c0c1c 85182c c4362f ee6a3c ffa964 ffeac0",
    vio: "130a2c 281551 47298a 6d48c0 9b7ae8 cbb6ff f3ecff",
    dead: "070908 0c100f 131a18 1b2523 26322f 33423d 4b5c55",
    iron: "0a0a0b 161618 26262a 3b3b40 56565c 7c7c80 a9a9a6",
  }).map(([k, v]) => [k, v.split(" ").map(h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)))]),
);
const STG = { on: false, p: 0, img: {}, key: "", still: null, raf: 0, last: 0, home: null, shop: null, sel: -1, wheel: 0 };
const STG_BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const stgCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
// a number from 0 to 1 that belongs to a place
const stgRnd = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};
// the same, but soft: neighbours are alike
function stgSoft(x, y) {
  const X = Math.floor(x), Y = Math.floor(y), u = x - X, v = y - Y, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); // prettier-ignore
  return (stgRnd(X, Y) * (1 - a) + stgRnd(X + 1, Y) * a) * (1 - b) + (stgRnd(X, Y + 1) * (1 - a) + stgRnd(X + 1, Y + 1) * a) * b;
}
// how bright (0 to 1) becomes one of a metal's few colours, with a little weave between two
const stgTone = (ink, v, x, y) => ink[Math.max(0, Math.min(ink.length - 1, Math.round(v * (ink.length - 1) + (STG_BAYER[(y & 3) * 4 + (x & 3)] / 15 - 0.5) * 0.5)))];
// an empty sheet to paint on, pixel by pixel
function stgSheet(w, h) {
  const im = new ImageData(Math.max(1, Math.ceil(w)), Math.max(1, Math.ceil(h)));
  return { w: im.width, h: im.height, im, d: im.data };
}
// one pixel, laid over what is there
function stgPut(S, x, y, c, a = 1) {
  if (x < 0 || y < 0 || x >= S.w || y >= S.h || a <= 0) return;
  const i = (y * S.w + x) * 4, d = S.d, b = d[i + 3] / 255, o = a + b * (1 - a); // prettier-ignore
  for (let k = 0; k < 3; k++) d[i + k] = (c[k] * a + d[i + k] * b * (1 - a)) / o;
  d[i + 3] = o * 255;
}
// a block of one colour
function stgBox(S, x, y, w, h, c, a) {
  for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) stgPut(S, i, j, c, a);
}
// the sheet as a canvas
function stgCanvas(S) {
  const c = document.createElement("canvas");
  c.width = S.w;
  c.height = S.h;
  c.getContext("2d").putImageData(S.im, 0, 0);
  return c;
}
// the skin of a round thing at one pixel: (nx, ny) from its middle to its edge (1). kind: a metal, or "glass" with o.liq inside
function stgSkin(S, x, y, nx, ny, r, kind, o) {
  const q = Math.hypot(nx, ny), nz = Math.sqrt(Math.max(0, 1 - q * q)), l = -nx * 0.42 - ny * 0.72 + nz * 0.55; // prettier-ignore
  if (kind !== "glass") {
    const n = stgSoft(x * 0.17 + 9, y * 0.17), edge = q > 1 - 1.1 / r, v = edge ? (l > 0.35 ? 0.4 : 0) : 0.14 + Math.max(0, l) * 0.62 + Math.max(0, l) ** 12 * 0.32 + (ny > 0.6 ? 0.1 : 0) - (n < 0.3 ? 0.1 : 0) + (o.up || 0); // prettier-ignore
    let c = stgTone(STG_INK[kind], v, x, y);
    if (kind !== "iron" && !edge && n > 0.7 && v < 0.62) c = [c[0] * 0.5 + 24, c[1] * 0.62 + 52, c[2] * 0.6 + 44]; // green where nobody rubs it
    return stgPut(S, x, y, c);
  }
  const shine = r > 18 ? l > 0.72 && q > 0.74 && q < 0.83 : l > 0.9 && l < 1.02 && q > 0.35 && q < 0.86, back = l < -0.28 && q > 0.62 && q < 0.86; // prettier-ignore
  if (o.liq) {
    const v = 0.84 - q * q * 0.62 + (stgSoft(x * 0.22, y * 0.22 + 40) - 0.5) * 0.3 - ny * 0.08 - (o.dim || 0);
    stgPut(S, x, y, stgTone(STG_INK[o.liq], v, x, y), o.a || 0.97);
  } else stgPut(S, x, y, stgTone(STG_INK.dead, 0.16 + q * q * 0.34, x, y), o.a || 0.9);
  if (q > 1 - 1.15 / r) stgPut(S, x, y, l > 0.2 ? [190, 226, 208] : [70, 104, 94], l > 0.2 ? 0.7 : 0.62);
  else if (shine) stgPut(S, x, y, [238, 255, 246], 0.5);
  else if (back) stgPut(S, x, y, [170, 220, 200], 0.2);
}
// a pipe or a tube along points. o: flat (its ends are cut off), liq, up, dim. Its pixels come back when o.keep
function stgPipe(S, P, r, kind, o = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, long = 0; // prettier-ignore
  const run = P.map((p, i) => (i && (long += Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1])), long)), keep = o.keep && []; // prettier-ignore
  for (const [x, y] of P) ((x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y)));
  for (let y = Math.max(0, Math.floor(y0 - r)); y <= Math.min(S.h - 1, y1 + r); y++)
    for (let x = Math.max(0, Math.floor(x0 - r)); x <= Math.min(S.w - 1, x1 + r); x++) {
      let bd = r * r, bx = 0, by = 0, s = -1; // prettier-ignore
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], ux = b[0] - a[0], uy = b[1] - a[1], L = ux * ux + uy * uy || 1; // prettier-ignore
        let t = ((x + 0.5 - a[0]) * ux + (y + 0.5 - a[1]) * uy) / L;
        if (o.flat && ((i === 1 && t < 0) || (i === P.length - 1 && t > 1))) continue;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const dx = x + 0.5 - a[0] - ux * t, dy = y + 0.5 - a[1] - uy * t, d = dx * dx + dy * dy; // prettier-ignore
        if (d < bd) ((bd = d), (bx = dx), (by = dy), (s = run[i - 1] + (run[i] - run[i - 1]) * t));
      }
      if (s < 0) continue;
      if (keep) keep.push({ x, y, q: Math.sqrt(bd) / r, s });
      stgSkin(S, x, y, bx / r, by / r, r, kind, o);
    }
  return keep;
}
// a ball, or an egg
function stgBall(S, cx, cy, rx, ry, kind, o = {}) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry; // prettier-ignore
      if (nx * nx + ny * ny > 1) continue;
      const wet = o.liq && (o.level === undefined || ny > o.level);
      stgSkin(S, x, y, nx, ny, Math.min(rx, ry), kind, wet || !o.liq ? o : { ...o, liq: "" });
      if (wet && o.level !== undefined && ny < o.level + 2 / ry) stgPut(S, x, y, STG_INK[o.liq][5], 0.7);
    }
}
// corners made round, as a pipe is bent
function stgBend(P, r) {
  const out = [P[0]];
  for (let i = 1; i < P.length - 1; i++) {
    const [a, b, c] = [P[i - 1], P[i], P[i + 1]], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min(r, la / 2, lc / 2); // prettier-ignore
    if (!la || !lc) continue;
    const p = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k], q = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k]; // prettier-ignore
    for (let t = 0; t <= 5; t++) { const u = t / 5, A = (1 - u) ** 2, B = 2 * u * (1 - u), C = u * u; out.push([A * p[0] + B * b[0] + C * q[0], A * p[1] + B * b[1] + C * q[1]]); } // prettier-ignore
  }
  out.push(P[P.length - 1]);
  return out;
}
// a brass cap across a tube: rings of [how long, how thick], along x or y
function stgCap(S, x, y, rings, up, ink = "brs") {
  let at = 0;
  for (const [l, r, k] of rings) {
    stgPipe(S, up ? [[x, y + at], [x, y + at + l]] : [[x + at, y], [x + at + l, y]], r, k || ink, { flat: true }); // prettier-ignore
    at += l;
  }
}
// a screw with its slot
function stgBolt(S, x, y, r = 2, ink = "brs") {
  stgBall(S, x + 0.5, y + 1.5, r + 1, r + 1, "iron", { up: -0.5 });
  stgBall(S, x + 0.5, y + 0.5, r + 0.5, r + 0.5, ink, { up: 0.08 });
  for (let i = -Math.round(r) + 1; i < r; i++) stgPut(S, x + i, y - (i > 0 ? 1 : 0) + (i < 0 ? 1 : 0), STG_INK.brs[0], 0.85);
}
// dark boards, along or upright
function stgWood(S, x, y, w, h, wide = 22, up = false, light = 0) {
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = up ? i : j, b = up ? j : i, n = Math.floor(a / wide), e = a % wide, g = stgSoft(a * 0.9 + n * 31, b * 0.05 + n * 7) * 0.5 + stgSoft(a * 0.35 + n * 9, b * 0.02 + 5) * 0.5; // prettier-ignore
      let v = 0.24 + g * 0.5 + stgRnd(n, 3) * 0.12 + light;
      if (e === 0) v = 0.02;
      else if (e === 1) v += 0.16;
      else if (e === wide - 1) v -= 0.16;
      stgPut(S, x + i, y + j, stgTone(STG_INK.wood, v, x + i, y + j));
    }
}
// a hand wheel with spokes
function stgWheel(r, ink = "cop", spokes = 5) {
  const S = stgSheet(r * 2 + 2, r * 2 + 2), c = r + 1, rim = []; // prettier-ignore
  for (let i = 0; i <= 28; i++) rim.push([c + Math.cos((i / 28) * 6.2832) * (r - 2.6), c + Math.sin((i / 28) * 6.2832) * (r - 2.6)]);
  for (let i = 0; i < spokes; i++) stgPipe(S, [[c, c], [c + Math.cos((i / spokes) * 6.2832) * (r - 3), c + Math.sin((i / spokes) * 6.2832) * (r - 3)]], Math.max(1.2, r * 0.1), ink); // prettier-ignore
  stgPipe(S, rim, 2.5, ink, { up: 0.05 });
  for (let i = 0; i < spokes; i++) stgBall(S, c + Math.cos(((i + 0.5) / spokes) * 6.2832) * (r - 2.6), c + Math.sin(((i + 0.5) / spokes) * 6.2832) * (r - 2.6), 1.6, 1.6, "brs", { up: 0.15 });
  stgBall(S, c, c, r * 0.28 + 1, r * 0.28 + 1, "brs", { up: 0.08 });
  return stgCanvas(S);
}
// ---- the pictures css asks for: each once, as --stg-name ----
const STG_ART = {
  // a tube to choose by: a stub, a cap with room for its number, glass, a cap. 9 slices: 6 above and below, 21 left, 9 right
  tube: () => stgTube(21, 9, 8, ""),
  row: () => stgTube(8, 8, 8, ""),
  rosy: () => stgTube(8, 8, 8, "rose"),
  green: () => stgTube(8, 8, 8, "teal"),
  liq: () => stgFill("rose"),
  own: () => stgFill("vio"),
  calm: () => stgFill("teal"),
  // wires of brass round a tube
  cage: () => {
    const S = stgSheet(72, 20);
    for (const y of [0.9, 19.1]) stgPipe(S, [[0, y], [72, y]], 1.3, "brs"); // prettier-ignore
    for (let x = 5; x < 72; x += 24) {
      for (const [a, b] of [[0, 5], [15, 20]]) stgPipe(S, [[x, a], [x, b]], 1.5, "brs", { flat: true, up: a ? -0.1 : 0.05 }); // prettier-ignore
      stgBall(S, x, 1.5, 2.4, 1.9, "brs", { up: 0.2 });
    }
    return S;
  },
  bub: () => {
    const S = stgSheet(64, 32);
    for (let i = 0; i < 17; i++) {
      const x = Math.floor(stgRnd(i, 1) * 62), y = Math.floor(stgRnd(i, 2) * 29), a = 0.35 + stgRnd(i, 4) * 0.35; // prettier-ignore
      if (i % 3) stgPut(S, x, y, [255, 240, 214], a);
      else for (const [u, v] of [[1, 0], [0, 1], [2, 1], [1, 2]]) stgPut(S, x + u, y + v, [255, 240, 214], a); // prettier-ignore
    }
    return S;
  },
  // a frame of copper pipe with bolted corners, dark inside. 14 a side
  frame: () => {
    const S = stgSheet(64, 64), D = [7, 5, 4]; // prettier-ignore
    stgBox(S, 5, 5, 54, 54, D);
    for (let i = 14; i < 50; i++) for (let j = 14; j < 50; j++) S.d[(j * 64 + i) * 4 + 3] = 0;
    const a = 5.5, b = 58.5; // prettier-ignore
    stgPipe(S, stgBend([[a, 32], [a, a], [b, a], [b, b], [a, b], [a, 32]], 8), 4, "cop"); // prettier-ignore
    for (const x of [a, b]) for (const y of [a, b]) {
      const s = x < 32 ? 1 : -1, t = y < 32 ? 1 : -1; // prettier-ignore
      stgPipe(S, stgBend([[x + s * 7, y], [x, y], [x, y + t * 7]], 7), 5, "brs", { flat: true }); // prettier-ignore
      stgPipe(S, [[x + s * 6.5, y], [x + s * 8.5, y]], 5.6, "brs", { flat: true, up: 0.1 }); // prettier-ignore
      stgPipe(S, [[x, y + t * 6.5], [x, y + t * 8.5]], 5.6, "brs", { flat: true, up: 0.1 }); // prettier-ignore
    }
    return S;
  },
  // the upright pipe all the tubes of a talk hang on
  riser: () => {
    const S = stgSheet(14, 40);
    stgPipe(S, [[7, -9], [7, 49]], 5, "cop"); // prettier-ignore
    return S;
  },
  plate: () => {
    const S = stgSheet(40, 16);
    for (let y = 0; y < 16; y++) for (let x = 0; x < 40; x++) {
      const e = Math.min(x, y, 39 - x, 15 - y), n = stgSoft(x * 0.3, y * 0.9); // prettier-ignore
      if (Math.min(x, 39 - x) + Math.min(y, 15 - y) < 1) continue;
      stgPut(S, x, y, stgTone(STG_INK.brs, e === 0 ? 0.04 : e === 1 ? (y < 8 && x < 38 ? 0.95 : 0.4) : 0.66 + n * 0.14, x, y));
    }
    for (const x of [4, 35]) stgBall(S, x + 0.5, 8, 1.6, 1.6, "cop", { up: -0.25 });
    return S;
  },
  wood: () => {
    const S = stgSheet(160, 88);
    stgWood(S, 0, 0, 160, 88);
    return S;
  },
  wall: () => {
    const S = stgSheet(132, 128);
    stgWood(S, 0, 0, 132, 128, 22, true, 0.02);
    return S;
  },
  // the edge of the shop's bench: a copper rail with bolts over the boards
  rail: () => {
    const S = stgSheet(96, 14);
    stgBox(S, 0, 9, 96, 5, [4, 2, 2], 0.6);
    stgPipe(S, [[-9, 5], [105, 5]], 4.6, "cop"); // prettier-ignore
    for (const x of [22, 70]) (stgPipe(S, [[x, 5], [x + 5, 5]], 5, "brs", { flat: true }), stgBolt(S, x + 2, 4, 1)); // prettier-ignore
    return S;
  },
  // a glass box for one thing on the shelf. 6 a side
  jar: () => stgJar(""),
  jarOn: () => stgJar("rose"),
  jarLaid: () => stgJar("teal"),
  // the bell a chosen thing turns in
  bell: () => {
    const S = stgSheet(92, 104);
    stgBox(S, 6, 95, 80, 7, [0, 0, 0], 0.4);
    for (let y = 0; y < 84; y++) for (let x = 0; x < 92; x++) {
      const cy = 40, ry = y < cy ? (y - cy) / 36 : 0, nx = (x + 0.5 - 46) / 37, q = Math.hypot(nx, ry); // prettier-ignore
      if (q > 1 || y < 4) continue;
      stgPut(S, x, y, stgTone(STG_INK.dead, 0.1 + q * q * 0.36 + (y > 66 ? (y - 66) * 0.012 : 0), x, y), 0.94);
      if (q > 0.965) stgPut(S, x, y, nx < 0.3 && ry <= 0.4 ? [196, 230, 212] : [80, 116, 106], 0.75);
      else if (q > 0.8 && q < 0.88 && nx < -0.35 && ry > -0.75 && (y < 58 || y > 66) && y < 74) stgPut(S, x, y, [238, 255, 246], 0.5);
      else if (q > 0.86 && q < 0.91 && nx > 0.5 && y > 20 && y < 78) stgPut(S, x, y, [160, 215, 195], 0.3);
      else if (y > 60 && stgRnd(x, y) > 0.985) stgPut(S, x, y, [200, 235, 220], 0.4); // (wet inside)
    }
    stgCap(S, 46, 0, [[3, 2.4], [2, 5], [3, 7]], true); // prettier-ignore
    stgCap(S, 46, 83, [[4, 41, "cop"], [3, 39, "brs"], [7, 43, "cop"], [2, 44, "brs"]], true); // prettier-ignore
    for (const x of [14, 34, 57, 77]) stgBolt(S, x, 92, 1.4);
    return S;
  },
  // one mark of health: a vial, empty; and what is in it
  vial: () => stgVial(""),
  vialR: () => stgVial("rose"),
  vialT: () => stgVial("teal"),
  boss: () => {
    const S = stgSheet(32, 32);
    stgBall(S, 16, 16, 16, 16, "brs");
    stgBall(S, 16, 16, 13, 13, "cop", { up: -0.1 });
    stgBall(S, 16, 16, 12, 12, "glass");
    return S;
  },
  // eight pictures of a wisp of steam, side by side
  steam: () => {
    const S = stgSheet(20 * 8, 30);
    for (let f = 0; f < 8; f++) for (let y = 0; y < 30; y++) for (let x = 0; x < 20; x++) {
      const up = (30 - y) / 30, w = 2 + up * 7, m = 10 + Math.sin(y * 0.22 + (f / 8) * 6.283) * up * 3, q = Math.abs(x - m) / w; // prettier-ignore
      const n = (stgSoft(x * 0.3, y * 0.24 + f * 0.9) * (8 - f) + stgSoft(x * 0.3, y * 0.24 + f * 0.9 - 7.2) * f) / 8; // prettier-ignore
      const a = (1 - q) * (n - 0.28) * 1.4 * Math.sin(Math.min(1, up * 1.02) * 3.14);
      if (a > 0.05) stgPut(S, f * 20 + x, y, [214, 232, 222], Math.round(Math.min(0.85, a * 1.5) * 6) / 6);
    }
    return S;
  },
}; // prettier-ignore
// a tube on its side with a cap at each end (16 high plus a pixel round it): L and R pixels of cap
function stgTube(L, R, r, liq) {
  const W = L + 72 + R, S = stgSheet(W, 20), y = 10; // prettier-ignore
  stgPipe(S, [[L - 3, y], [W - R + 3, y]], r, "glass", { flat: true, liq, a: 0.96, dim: liq ? 0.26 : 0 }); // prettier-ignore
  // calm in the middle, for the words; round at its edges, a long shine above, and a last film of liquid that never quite ran out
  if (!liq)
    for (let i = L - 3; i < W - R + 3; i++) {
      for (let j = 3; j < 17; j++) stgPut(S, i, j, [[62, 88, 80], [34, 52, 48], [19, 31, 29], [9, 15, 15]][Math.min(3, Math.min(j - 3, 16 - j))], 0.96);
      const k = (i - L) % 36;
      if (k !== 21 && k !== 24 && k < 33) stgPut(S, i, 4, [226, 248, 236], k < 21 ? 0.85 : 0.5);
      if (k > 2 && k < 15) stgPut(S, i, 5, [226, 248, 236], 0.28);
      const f = stgSoft(((i - L) / 72) * 8, 3) * 1.6;
      stgPut(S, i, 16, STG_INK.teal[3]);
      stgPut(S, i, 15, STG_INK.teal[f > 0.4 ? 4 : 3], 0.95);
      stgPut(S, i, 14, STG_INK.teal[f > 0.95 ? 5 : 2], f > 0.95 ? 0.8 : 0.5);
      if (stgRnd(i, 4) > 0.9) stgPut(S, i, 6 + Math.floor(stgRnd(i, 5) * 2), [200, 230, 216], 0.3); // (wet inside)
    }
  if (L > 12) stgCap(S, 0, y, [[4, 5, "cop"], [3, 9.6], [10, 8.8], [4, 9.8]]); // prettier-ignore
  else stgCap(S, 0, y, [[2, 6, "cop"], [3, 9.6], [3, 8.6]]); // prettier-ignore
  stgCap(S, W - R, y, R > 8 ? [[3, 9.8], [4, 8.6], [2, 5, "cop"]] : [[3, 8.6], [3, 9.6], [2, 6, "cop"]]); // prettier-ignore
  return S;
}
// what fills a tube: bright at its skin, deep in the middle where the words are
function stgFill(liq) {
  const S = stgSheet(72, 20), ink = STG_INK[liq]; // prettier-ignore
  for (let y = 2; y < 18; y++)
    for (let x = 0; x < 72; x++) {
      const q = Math.abs(y - 9.5) / 8, n = stgSoft(((x % 72) / 72) * 9, y * 0.3) * 0.12, v = y === 3 || y === 2 ? 0.88 : q > 0.6 ? 0.52 + (q - 0.6) * 0.5 : 0.27 + n * 0.9; // prettier-ignore
      stgPut(S, x, y, stgTone(ink, v, x, y));
      if (y === 4) stgPut(S, x, y, ink[6], x % 23 < 15 ? 0.75 : 0.2);
    }
  return S;
}
// a square jar with a brass foot
function stgJar(liq) {
  const S = stgSheet(40, 40);
  for (let y = 1; y < 38; y++)
    for (let x = 1; x < 39; x++) {
      const e = Math.min(x - 1, 38 - x), t = y - 1; // prettier-ignore
      if (e + t < 2) continue;
      stgPut(S, x, y, stgTone(STG_INK.dead, 0.12 + (e < 4 ? 0.14 : 0) + y * 0.004, x, y), 0.88);
      if (liq && y > 9) stgPut(S, x, y, stgTone(STG_INK[liq], 0.2 + (y / 38) * 0.36 + (e < 3 ? 0.14 : 0), x, y), y < 12 ? 0.45 : 0.85);
      if (!e || !t) stgPut(S, x, y, x < 20 || !t ? [190, 226, 208] : [90, 130, 118], 0.6);
      else if (e === 2 && x < 20 && y > 4 && y < 30) stgPut(S, x, y, [238, 255, 246], 0.42);
    }
  for (let x = 0; x < 40; x++) for (let y = 34; y < 40; y++) stgPut(S, x, y, stgTone(STG_INK[liq ? "brs" : "cop"], [0.75, 0.55, 0.42, 0.34, 0.22, 0][y - 34], x, y)); // prettier-ignore
  return S;
}
// a little upright vial
function stgVial(liq) {
  const S = stgSheet(9, 15);
  stgPipe(S, [[4.5, 5], [4.5, 10.4]], 4, "glass", { liq, a: 1 }); // prettier-ignore
  stgCap(S, 4.5, 0, [[2, 2.4], [2, 4]], true); // prettier-ignore
  return S;
}
// make the pictures css needs, once, and give them to it
function stgArt() {
  const R = document.documentElement.style;
  for (const k in STG_ART) R.setProperty("--stg-" + k, `url(${(STG.img[k] ||= stgCanvas(STG_ART[k]()).toDataURL())})`);
  STG.img.wheel ||= stgWheel(15).toDataURL();
  R.setProperty("--stg-wheel", `url(${STG.img.wheel})`);
}
// how many css pixels one of ours is
function stgSize() {
  const p = innerHeight < 720 || innerWidth < 720 ? 2 : innerHeight > 1250 ? 4 : 3;
  if (p !== STG.p) document.documentElement.style.setProperty("--p", (STG.p = p) + "px");
}
// ---- what moves: one slow clock for the start page and the shop ----
function stgRun() {
  if (STG.raf) return;
  const go = now => {
    STG.raf = 0;
    if (!STG.on || !(STG.home || STG.shop)) return;
    if (now - STG.last > 55) {
      const dt = Math.min(0.1, (now - STG.last) / 1000);
      STG.last = now;
      if (STG.home) stgHomeDraw(now / 1000);
      if (STG.shop) stgShopDraw(now / 1000, dt);
    }
    STG.raf = requestAnimationFrame(go);
  };
  STG.raf = requestAnimationFrame(go);
}
// a canvas of ours, w by h of our pixels
function stgLayer(cls, into, w, h, first) {
  const c = document.createElement("canvas");
  c.className = cls;
  c.width = w;
  c.height = h;
  c.style.width = w * STG.p + "px";
  c.style.height = h * STG.p + "px";
  first ? into.prepend(c) : into.append(c);
  return c;
}
// ---- the start page: a wall of a glass workshop, and the name bent out of tubes ----
const STG_WORD = [
  [[[0, 0], [0, 1]], [[0.2, 0], [0.38, 0], [0.64, 0.24], [0.64, 0.76], [0.38, 1], [0.2, 1]]],
  [[[0, 1], [0, 0], [0.42, 0], [0.58, 0.14], [0.58, 0.42], [0.42, 0.55], [0.16, 0.55]], [[0.3, 0.68], [0.6, 1]]],
  [[[0, 0], [0, 1]]],
  [[[0, 1], [0, 0], [0.56, 0]], [[0.15, 0.5], [0.46, 0.5]]],
  [[[0, 0], [0.7, 0]], [[0.35, 0.17], [0.35, 1]]],
]; // prettier-ignore
const STG_STEP = [0, 0.98, 1.92, 2.3, 3.16, 3.86];
// where the big round flask of the wall stands: middle and size
const stgPot = (W, H) => [W * 0.76, H * 0.69, Math.min(H * 0.2, 60)];
function stgHome() {
  stgHomeOff();
  const p = STG.p, W = Math.ceil(innerWidth / p), H = Math.ceil(innerHeight / p), tall = H > W, flat = !tall && innerHeight < 500; // prettier-ignore
  const S = stgSheet(W, H), h = tall ? W * 0.215 : flat ? H * 0.3 : Math.min(H * 0.31, W * 0.19), x0 = tall ? W * 0.085 : flat ? W * 0.05 : W * 0.075, y0 = tall ? H * 0.11 : flat ? H * 0.13 : H * 0.12, r = h * 0.105; // prettier-ignore
  stgWood(S, 0, 0, W, H, 26, true, -0.02);
  const pipe = (P, q = 5, ink = "cop") => {
    const B = stgBend(P, q * 3.2);
    stgPipe(S, B.map(([x, y]) => [x + 2, y + 5]), q, "iron", { up: -0.9 }); // (its shadow)
    stgPipe(S, B, q, ink); // prettier-ignore
  };
  const ring = (x, y, q, up) => stgCap(S, x, y, [[2, q + 1.6], [4, q + 0.8], [2, q + 1.6]], up); // prettier-ignore
  const [px, py, pr] = stgPot(W, H);
  // pipes along the wall
  pipe([[-9, H * 0.035], [W + 9, H * 0.035]], tall ? 4 : 6);
  for (let x = W * 0.14; x < W; x += W * 0.24) ring(x, H * 0.035, tall ? 4 : 6);
  if (!tall && !flat) {
    pipe([[W * 0.965, -9], [W * 0.965, H + 9]], 7);
    for (const y of [0.2, 0.55, 0.9]) ring(W * 0.965, H * y, 7, true);
    pipe([[W * 0.965, H * 0.6], [px + pr + 26, H * 0.6], [px + pr + 26, py], [px + pr - 4, py]], 4);
    pipe([[px, py - pr], [px, py - pr - 20], [px - pr - 30, py - pr - 20], [px - pr - 30, H * 0.52]], 3.4);
    // the shelf and the flasks on it
    const sy = Math.round(H * 0.925);
    stgBox(S, Math.round(W * 0.52), sy + 7, Math.round(W * 0.43), 6, [0, 0, 0], 0.45);
    stgWood(S, Math.round(W * 0.52), sy, Math.round(W * 0.43), 8, 8, false, 0.35);
    for (let x = W * 0.53; x < W * 0.95; x += 34) stgBolt(S, Math.round(x), sy + 3, 1.4);
    stgCap(S, px, py + pr - 5, [[3, pr * 0.4], [4, pr * 0.62, "cop"], [sy - py - pr - 2, pr * 0.5], [3, pr * 0.8, "cop"]], true); // prettier-ignore
    let i = 0;
    for (const [q, liq, k] of [[0.55, "vio", 9], [0.6, "teal", 13], [0.9, "rose", 9], [0.935, "teal", 7]]) {
      const x = W * q, neck = k * 0.42; // prettier-ignore
      stgPipe(S, [[x, sy - k * 3.1], [x, sy - k]], neck, "glass", { flat: true });
      stgBall(S, x, sy - k, k, k, "glass", { liq, level: -0.25 + 0.12 * i++, dim: 0.12 });
      stgCap(S, x, sy - k * 3.1 - 4, [[2, neck * 0.6], [3, neck + 1.4]], true); // prettier-ignore
    }
    // a wheel, and a dial that has seen better days
    const wx = px - pr - 30, wy = H * 0.57; // prettier-ignore
    stgBall(S, wx, wy, 17, 17, "brs");
    stgBall(S, wx, wy, 14, 14, "wood", { up: 0.3 });
    for (let a = 0; a < 9; a++) stgPut(S, Math.round(wx + Math.cos(2.5 + a * 0.52) * 11 - 0.5), Math.round(wy + Math.sin(2.5 + a * 0.52) * 11 - 0.5), a > 6 ? STG_INK.rose[4] : STG_INK.brs[6]); // prettier-ignore
  }
  // the name: a copper rail behind it, brackets, then the glass
  const word = [];
  for (const y of [0.16, 0.86]) {
    pipe([[x0 - r * 2.4, y0 + h * y], [x0 + STG_STEP[5] * h + r * 2.4, y0 + h * y]], Math.max(2, r * 0.42));
    for (const x of [x0 - r * 2.4, x0 + STG_STEP[5] * h + r * 2.4]) (stgBall(S, x, y0 + h * y, r * 0.95, r * 0.95, "brs"), stgBolt(S, Math.round(x), Math.round(y0 + h * y), Math.max(1, r * 0.3), "cop"));
  }
  STG_WORD.forEach((L, i) => {
    for (const P of L) {
      const q = stgBend(P.map(([x, y]) => [x0 + (STG_STEP[i] + x) * h, y0 + y * h]), h * 0.2); // prettier-ignore
      stgPipe(S, q.map(([x, y]) => [x + r * 0.45, y + r * 0.9]), r, "iron", { up: -0.9 }); // prettier-ignore
      const M = stgPipe(S, q, r, "glass", { keep: true, flat: true });
      for (const m of M) if (m.q < 0.88) word.push({ ...m, i });
      for (const [a, b] of [[q[0], q[1]], [q[q.length - 1], q[q.length - 2]]]) { // caps where a tube ends
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], to = (k, e) => [a[0] + u[0] * r * k, a[1] + u[1] * r * k]; // prettier-ignore
        stgPipe(S, [to(-0.75), to(0.35)], r * 1.12, "brs", { flat: true });
        stgPipe(S, [to(0.2), to(0.5)], r * 1.34, "brs", { flat: true, up: 0.1 });
        stgPipe(S, [to(-1), to(-0.7)], r * 0.7, "cop", { flat: true });
      }
    }
  });
  if (!tall && !flat) stgBall(S, px, py, pr, pr, "glass");
  // darker to the edges
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = Math.hypot((x / W - 0.45) * 0.95, (y / H - 0.4) * 1.05) - 0.36;
      if (v > 0) stgPut(S, x, y, [3, 2, 3], Math.min(0.72, v * 1.7));
    }
  const c = stgLayer("stg-home", el("start"), W, H, true), at = stgCanvas(S), bx = Math.floor(x0 - r * 2), by = Math.floor(y0 - r * 2), bw = Math.ceil(STG_STEP[5] * h + r * 4), bh = Math.ceil(h + r * 4); // prettier-ignore
  for (const m of word) ((m.hi = (m.x - bx + (m.y - by) * bw) * 4), (m.k = 1 - m.q * m.q));
  const pot = [];
  if (!tall && !flat)
    for (let y = -pr; y < pr; y++) for (let x = -pr; x < pr; x++) if (Math.hypot(x, y) < pr - 1.5) pot.push([Math.floor(x + pr), Math.floor(y + pr), Math.hypot(x, y) / pr, Math.atan2(y, x)]); // prettier-ignore
  STG.home = { c, g: c.getContext("2d"), at, word, bx, by, bw, bh, x0, y0, h, r, im: new ImageData(bw, bh), pot, px, py, pr, pim: pot.length && new ImageData(Math.ceil(pr * 2), Math.ceil(pr * 2)), glow: null };
  STG.home.word0 = document.createElement("canvas");
  Object.assign(STG.home.word0, { width: bw, height: bh });
  document.documentElement.style.setProperty("--stgy", Math.round((y0 + h + r * 3.5) * p) + "px");
  STG.last = 0;
  stgHomeDraw(performance.now() / 1000);
  stgRun();
}
// steam that glows goes round in the name, and a storm in the pot
function stgHomeDraw(t) {
  const N = STG.home, g = N.g, d = N.im.data, T = STG_INK.teal, R = STG_INK.rose; // prettier-ignore
  if (stgCalm()) t = 3;
  for (const m of N.word) {
    const f = stgSoft(m.s * 0.075 - t * 0.9 + m.i * 7, m.q * 1.6 + t * 0.5) * 0.62 + stgSoft(m.s * 0.24 - t * 1.6, m.y * 0.21) * 0.38, v = 0.2 + m.k * 0.3 + (f - 0.4) * 1.15, c = stgTone(T, v, m.x, m.y), w = m.q > 0.45 && m.q < 0.66 && STG_BAYER[(m.y & 3) * 4 + (m.x & 3)] > 11; // prettier-ignore
    d[m.hi] = c[0];
    d[m.hi + 1] = c[1];
    d[m.hi + 2] = c[2];
    d[m.hi + 3] = w ? 205 : 232;
  }
  g.globalCompositeOperation = "source-over";
  g.drawImage(N.at, 0, 0);
  const wg = (N.wg ||= N.word0.getContext("2d"));
  wg.putImageData(N.im, 0, 0);
  g.drawImage(N.word0, N.bx, N.by);
  // the shine on the glass goes over what is in it
  if (!N.shine) {
    const S = stgSheet(N.bw, N.bh);
    for (const m of N.word) {
      const at = N.word.length && m.q > 0.4 && m.q < 0.7;
      if (at) stgPut(S, m.x - N.bx, m.y - N.by, [255, 255, 255], 0);
    }
    STG_WORD.forEach((L, i) => {
      for (const P of L) stgPipe(S, stgBend(P.map(([x, y]) => [N.x0 - N.bx + (STG_STEP[i] + x) * N.h - N.r * 0.34, N.y0 - N.by + y * N.h - N.r * 0.42]), N.h * 0.2).slice(1, -1), Math.max(0.8, N.r * 0.13), "glass", { a: 0.01 }); // prettier-ignore
    });
    for (let i = 3; i < S.d.length; i += 4) if (S.d[i]) ((S.d[i - 3] = 240), (S.d[i - 2] = 255), (S.d[i - 1] = 248), (S.d[i] = 150));
    N.shine = stgCanvas(S);
    // the light it throws on the wall
    const G = document.createElement("canvas");
    Object.assign(G, { width: N.at.width, height: N.at.height });
    const q = G.getContext("2d");
    q.filter = `blur(${Math.round(N.r * 1.8)}px)`;
    q.drawImage(N.word0, N.bx, N.by);
    q.drawImage(N.word0, N.bx, N.by);
    N.glow = G;
  }
  g.drawImage(N.shine, N.bx, N.by);
  if (N.pot.length) {
    const e = N.pim.data, w = N.pim.width; // prettier-ignore
    for (const [x, y, q, a] of N.pot) {
      const f = stgSoft(Math.cos(a + q * 4 - t * 0.8) * q * 5 + 9, Math.sin(a + q * 4 - t * 0.8) * q * 5 + 9), c = stgTone(R, 0.86 - q * 0.62 + (f - 0.5) * 0.75, x, y), i = (y * w + x) * 4, s = q > 0.68 && q < 0.84 && a < -1.9 && a > -3; // prettier-ignore
      for (let j = 0; j < 3; j++) e[i + j] = s ? c[j] * 0.5 + [255, 240, 222][j] * 0.5 : c[j];
      e[i + 3] = 235;
    }
    const pc = (N.pc ||= Object.assign(document.createElement("canvas"), { width: w, height: N.pim.height }));
    pc.getContext("2d").putImageData(N.pim, 0, 0);
    g.drawImage(pc, Math.floor(N.px - N.pr), Math.floor(N.py - N.pr));
    if (!N.cage) {
      const S = stgSheet(N.pr * 2 + 14, N.pr * 2 + 14);
      stgCage(S, N.pr + 7, N.pr + 7, N.pr + 1.5, 1.7);
      N.cage = stgCanvas(S);
    }
    g.drawImage(N.cage, Math.floor(N.px - N.pr - 7), Math.floor(N.py - N.pr - 7));
  }
  g.globalCompositeOperation = "lighter";
  g.globalAlpha = 0.36 + 0.04 * Math.sin(t * 2.3) + 0.04 * Math.sin(t * 7.1);
  g.drawImage(N.glow, 0, 0);
  g.globalAlpha = 1;
}
function stgHomeOff() {
  if (STG.home) STG.home.c.remove();
  STG.home = null;
}
// a cage of brass wire round a ball
function stgCage(S, x, y, r, w = 1.2) {
  for (const k of [1, 0.52, 0]) {
    const P = [];
    for (let i = 0; i <= 24; i++) P.push([x + Math.cos((i / 24) * 6.2832) * r * k, y + Math.sin((i / 24) * 6.2832) * r]);
    stgPipe(S, P, w, "brs", { up: 0.05 });
  }
  const P = [];
  for (let i = 0; i <= 16; i++) P.push([x + Math.cos((i / 16) * 3.1416) * r, y + Math.sin((i / 16) * 3.1416) * r * 0.2]);
  stgPipe(S, P, w, "brs", { up: 0.1 });
  stgCap(S, x, y - r - w * 1.8, [[w * 1.6, w * 2.6], [w * 1.4, w * 3.8]], true); // prettier-ignore
  stgCap(S, x, y + r - w * 1.2, [[w * 1.4, w * 3.8], [w * 1.6, w * 2.6]], true); // prettier-ignore
}
// ---- the shop: a tall glass of patience, and a bent tube with their side and yours ----
function stgShop(T) {
  const D = T.on, N = STG.shop, box = T.q(".beam"), p = STG.p; // prettier-ignore
  if (!D) return;
  const s = dealSum(D), all = D.cells + s.mine + D.owe, tilt = s.his || all ? clamp((all - s.his) / Math.max(4, s.his, all), -1, 1) : 0, even = s.gap <= 0 && D.his.length + D.mine.length > 0; // prettier-ignore
  const w = Math.floor(box.clientWidth / p), h = Math.floor(box.clientHeight / p), H = Math.floor((innerHeight * (innerHeight < 500 ? 0.36 : innerHeight > innerWidth ? 0.24 : 0.47)) / p); // prettier-ignore
  if (!w || !h) return;
  if (!N || N.w !== w || N.h !== h || N.H !== H || N.deal !== D) {
    stgShopOff();
    const fresh = !N || N.deal !== D, small = p === 2; // prettier-ignore
    STG.shop = { deal: D, w, h, H, tilt: fresh ? tilt : N.tilt, v: 0, pat: fresh ? D.pat : N.pat, tone: even ? 1 : 0, burst: 0 };
    stgShopMake(STG.shop, T, small);
  }
  const M = STG.shop;
  if (M.toPat !== undefined && D.pat < M.toPat) ((M.burst = 1), M.glass.classList.remove("hit"), void M.glass.offsetWidth, M.glass.classList.add("hit"));
  Object.assign(M, { to: tilt, toPat: D.pat, even });
  T.e.style.setProperty("--stgd", tilt.toFixed(3));
  T.e.classList.toggle("stg-even", even);
  if (document.hidden || !M.drawn || stgCalm()) ((M.tilt = tilt), (M.pat = D.pat), (M.tone = even ? 1 : 0));
  stgShopDraw(performance.now() / 1000, 0);
  M.drawn = true;
  stgRun();
}
// its parts that stand still, and which pixels can be wet
function stgShopMake(N, T, small) {
  const { w, h, H } = N, r = small ? 8 : 12, S = stgSheet(w, h), ax = Math.round(Math.max(r + 6, w * 0.17)), top = Math.round(h * 0.47), low = h - r - 3; // prettier-ignore
  Object.assign(N, { r, ax, top, low, mid: Math.round((top + low - r) / 2 + 1) });
  N.reach = Math.max(3, low - r - N.mid);
  // a copper yoke holds it to the bench
  stgPipe(S, [[4, h - 3], [w - 4, h - 3]], 3, "cop"); // prettier-ignore
  const P = stgBend([[ax, top], [ax, low], [w - ax, low], [w - ax, top]], r * 1.9);
  N.wet = stgPipe(S, P, r, "glass", { flat: true, keep: true }).filter(m => m.q < 0.9);
  for (const m of N.wet) m.side = m.x < w * 0.5 ? -1 : 1;
  for (const x of [ax, w - ax]) {
    stgCap(S, x, top - 5, [[2, r + 3], [3, r + 1.6], [2, r + 2.6]], true); // prettier-ignore
    for (const o of [-1, 1]) for (let i = -4; i <= 4; i++) stgBox(S, x + o * (r - 2) - (o > 0 ? 0 : 3), N.mid + i * 4, i ? 3 : 5, 1, STG_INK.brs[i ? 4 : 6], i ? 0.45 : 1); // prettier-ignore
  }
  for (const x of [w * 0.36, w * 0.64]) (stgCap(S, x - 3, low, [[2, r + 1.4], [3, r + 0.8, "cop"], [2, r + 1.4]]), stgBolt(S, Math.round(x), low - r + 1, 1.4)); // prettier-ignore
  T.q(".mid").style.setProperty("--st", (top - 5) * STG.p + "px");
  T.q(".mid").style.setProperty("--sh", (low - r - top + 4) * STG.p + "px");
  N.at = stgCanvas(S);
  N.c = stgLayer("stg-u", T.q(".beam"), w, h, true);
  N.g = N.c.getContext("2d");
  N.im = new ImageData(w, h);
  N.o = Object.assign(document.createElement("canvas"), { width: w, height: h });
  // the pistons
  N.rodH = N.mid + N.reach - top + 6; // (at its lowest the plate stands just over the mouth)
  const F = stgSheet(r * 2 + 12, N.rodH);
  stgCap(F, r + 6, 0, [[2, r + 5], [3, r + 3, "cop"], [N.rodH - 14, 2.2], [3, r * 0.6], [4, r - 1.6, "cop"], [2, r - 1]], true); // prettier-ignore
  N.rod = stgCanvas(F);
  // the glass of patience
  const q = small ? 9 : 16, G = stgSheet(q * 2 + 12, H), cx = q + 6; // prettier-ignore
  N.q = q;
  N.py0 = small ? 10 : 18;
  N.py1 = H - (small ? 10 : 18);
  N.pat0 = stgPipe(G, [[cx, N.py0 - 4], [cx, N.py1 + 4]], q, "glass", { flat: true, keep: true, a: 0.86 }).filter(m => m.q < 0.94); // prettier-ignore
  for (const y of [0, 1]) stgCap(G, cx, y ? N.py1 : 0, y ? [[3, q + 4], [H - N.py1 - 6, q + 2, "cop"], [3, q + 5]] : [[3, q * 0.4], [4, q * 0.7, "cop"], [3, q + 5], [N.py0 - 13 > 0 ? N.py0 - 10 : 1, q + 2], [3, q + 4]], true); // prettier-ignore
  for (const x of [cx - q - 3, cx + q + 3]) stgPipe(G, [[x, N.py0 - 2], [x, N.py1 + 2]], 1.4, "brs"); // prettier-ignore
  for (let i = 1; i < 6; i++) {
    const y = Math.round(N.py1 - ((N.py1 - N.py0) * i) / 6);
    stgBox(G, cx - q - 3, y, q * 0.7 + 3, 2, STG_INK.brs[5]);
    stgBox(G, cx - q - 3, y + 2, q * 0.7 + 3, 1, STG_INK.brs[0], 0.7);
    stgBox(G, cx + q - 2, y, 5, 2, STG_INK.brs[4]);
  }
  N.glass = document.createElement("div");
  N.glass.className = "stg-pat";
  T.e.append(N.glass);
  N.pc = stgLayer("", N.glass, G.w, H);
  N.pg = N.pc.getContext("2d");
  N.pat1 = stgCanvas(G);
  N.pim = new ImageData(G.w, H);
  N.po = Object.assign(document.createElement("canvas"), { width: G.w, height: H });
}
// liquid that seeks its height, with a swing
function stgShopDraw(t, dt) {
  const N = STG.shop, { w, h, r } = N; // prettier-ignore
  N.v += ((N.to - N.tilt) * 90 - N.v * 11) * dt;
  N.tilt += N.v * dt;
  N.pat += (N.toPat - N.pat) * Math.min(1, dt * 5);
  N.tone += ((N.even ? 1 : 0) - N.tone) * Math.min(1, dt * 6);
  N.burst = Math.max(0, N.burst - dt * 1.4);
  const reach = N.reach, yl = N.mid - N.tilt * reach, yr = N.mid + N.tilt * reach, d = N.im.data, A = STG_INK.rose, B = STG_INK.teal; // prettier-ignore
  d.fill(0);
  for (const m of N.wet) {
    const y = m.side < 0 ? yl : yr;
    if (m.y < y) continue;
    const b = stgSoft(m.s * 0.09 + t * 0.5, m.q * 2 + t * 0.4), v = m.y < y + 1.6 ? 0.92 : 0.78 - m.q * m.q * 0.5 + (b - 0.5) * 0.4, k = stgRnd(m.x, m.y) < N.tone, c = stgTone(k ? B : A, v, m.x, m.y), i = (m.y * w + m.x) * 4; // prettier-ignore
    d[i] = c[0];
    d[i + 1] = c[1];
    d[i + 2] = c[2];
    d[i + 3] = 225;
  }
  const g = N.g;
  g.clearRect(0, 0, w, h);
  g.drawImage(N.at, 0, 0);
  N.o.getContext("2d").putImageData(N.im, 0, 0);
  g.drawImage(N.o, 0, 0);
  const ink = N.tone > 0.5 ? B : A, dot = (x, y, s, a) => ((g.fillStyle = `rgb(${ink[6].join(" ")} / ${a})`), g.fillRect(Math.round(x), Math.round(y), s, s)); // prettier-ignore
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1, u = (t * (0.16 + stgRnd(i, 2) * 0.2) + stgRnd(i, 3)) % 1, y0 = side < 0 ? yl : yr; // prettier-ignore
    dot((side < 0 ? N.ax : w - N.ax) + (stgRnd(i, 5) - 0.5) * r * 1.1, N.low - (N.low - y0 - 7) * u, i % 3 ? 1 : 2, 0.6);
  }
  g.save();
  g.beginPath();
  g.rect(0, 0, w, h);
  g.clip();
  for (const [x, y] of [[N.ax, yl], [w - N.ax, yr]]) g.drawImage(N.rod, Math.round(x - N.r - 6), Math.round(y - N.rodH)); // prettier-ignore
  g.restore();
  N.c.parentNode.style.setProperty("--l1", Math.round((yl - N.rodH) * STG.p) + "px");
  N.c.parentNode.style.setProperty("--l2", Math.round((yr - N.rodH) * STG.p) + "px");
  // patience
  const G = N.pg, W = N.pc.width, e = N.pim.data, k = N.pat / 6, y = N.py1 - (N.py1 - N.py0) * k, bad = N.pat < 2.5, I = bad ? A : B; // prettier-ignore
  e.fill(0);
  if (k > 0.004)
    for (const m of N.pat0) {
      const at = y + Math.sin(m.x * 0.32 + t * 3) * (0.5 + N.burst * 3);
      if (m.y < at) continue;
      const f = stgSoft(m.x * 0.13 + Math.sin(m.y * 0.05 + t) * 0.6, m.y * 0.07 + t * 0.7), v = m.y < at + 2 ? 0.95 : 0.76 - m.q * m.q * 0.52 + (f - 0.5) * 0.62, c = stgTone(I, v, m.x, m.y), i = (m.y * W + m.x) * 4; // prettier-ignore
      e[i] = c[0];
      e[i + 1] = c[1];
      e[i + 2] = c[2];
      e[i + 3] = 222;
    }
  G.clearRect(0, 0, W, N.H);
  G.drawImage(N.pat1, 0, 0);
  N.po.getContext("2d").putImageData(N.pim, 0, 0);
  G.drawImage(N.po, 0, 0);
  const many = Math.round(N.pat * 5 + N.burst * 14); // (fewer and fewer)
  for (let i = 0; i < many; i++) {
    const u = (t * (0.13 + stgRnd(i, 2) * 0.2 + N.burst * 0.3) + stgRnd(i, 3)) % 1, s = i % 4 ? 1 : i % 8 ? 2 : 3; // prettier-ignore
    G.fillStyle = `rgb(${I[6].join(" ")} / ${0.35 + stgRnd(i, 6) * 0.45})`;
    G.fillRect(Math.round(W / 2 + (stgRnd(i, 5) - 0.5) * N.q * 1.5 + Math.sin(t * 3 + i) * 0.8), Math.round(N.py1 - (N.py1 - y - 3) * u), s, s);
  }
  G.fillStyle = "rgb(240 255 248 / .5)";
  G.fillRect(Math.round(W / 2 - N.q * 0.62), N.py0 + 4, Math.max(1, Math.round(N.q * 0.16)), (N.py1 - N.py0) * 0.62);
  G.fillRect(Math.round(W / 2 - N.q * 0.62), Math.round(N.py0 + (N.py1 - N.py0) * 0.72), Math.max(1, Math.round(N.q * 0.16)), (N.py1 - N.py0) * 0.1);
}
function stgShopOff() {
  if (!STG.shop) return;
  STG.shop.c.remove();
  STG.shop.glass.remove();
  STG.shop = null;
}
// ---- the skills: one great still. You float in the flask; eight lines of glass leave it ----
const STG_ROW = { talker: [1, -0.84], steamer: [1, -0.28], runner: [1, 0.28], rammer: [1, 0.84], slow: [-1, -0.84], trickster: [-1, -0.28], pilot: [-1, 0.28], breacher: [-1, 0.84] }; // prettier-ignore
const STG_OUT = [0.64, 0.9, 1.16, 1.47],
  STG_BELLY = [0, 0.1, 0.37, 0.44];
// where the plates stand: four rows to each side, a fork above and below its row
function stgLay(T) {
  for (const w in WAYS) {
    const [s, y] = STG_ROW[w], tiers = [...new Set(WAYS[w].skills.map(k => k.tier))].sort(); // prettier-ignore
    tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t);
      L.forEach((k, j) => Object.assign(T.at[k.id], { x: s * STG_OUT[t === 4 ? 3 : i], y: y + (L.length > 1 ? (j ? 0.125 : -0.125) : 0), r: t === 4 ? 0.112 : 0.07 }));
    });
  }
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => STG_ROW[w]);
    Object.assign(T.at[b.id], p[0] === q[0] ? { x: p[0] * 1.03, y: (p[1] + q[1]) / 2, r: 0.06 } : { x: 0, y: 0.86, r: 0.066 });
  }
  STG.key = "";
}
// how big it is and where its middle stands
function stgTreeSize(T) {
  const tall = innerWidth < innerHeight, fw = T.field[2], fh = T.field[3]; // prettier-ignore
  T.unit = tall ? Math.min(fw / 3.36, fh / 2.5) : Math.min(fw / 3.36, T.small ? (fh - 84) / 2.24 : fh / 2.42);
  T.mx = fw / 2;
  T.my = tall ? fh * 0.6 : T.small ? 50 + T.unit * 1.1 : fh * 0.555;
  STG.key = "";
}
// the line from the flask to the first tap of a way, in units
function stgFrom(w) {
  const [s, y] = STG_ROW[w], x = s * 0.49; // prettier-ignore
  return y < -0.5 ? [[s * 0.06, y], [x, y]] : y < 0 ? [[s * 0.28, -0.12], [s * 0.42, -0.12], [s * 0.42, y], [x, y]] : y < 0.5 ? [[s * 0.33, y], [x, y]] : [[s * 0.17, 0.46], [s * 0.17, y], [x, y]]; // prettier-ignore
}
// all lines of glass, in units: { P, lit, w, id }: the row from tap to tap, and each side of a fork
function stgLines(hold) {
  const T = TREE, out = [], st = id => (id === hold ? "yes" : SKILLED.lent ? "got" : skillState(id)); // prettier-ignore
  const taps = [];
  for (const w in WAYS) {
    const [s, y] = STG_ROW[w], tiers = [...new Set(WAYS[w].skills.map(k => k.tier))].sort(); // prettier-ignore
    let p = stgFrom(w), was = true; // prettier-ignore
    tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t), x = Math.abs(T.at[L[0].id].x), tap = [s * (x - 0.125), y], end = [s * (x + 0.11), y], any = L.some(k => st(k.id) === "got"); // prettier-ignore
      out.push({ P: [...p, tap], lit: any, w, id: L.find(k => st(k.id) === "got")?.id });
      L.forEach((k, j) => {
        const n = T.at[k.id], mine = st(k.id) === "got"; // prettier-ignore
        if (L.length < 2) out.push({ P: [tap, [n.x, y]], lit: mine, w, id: k.id });
        else out.push({ P: [tap, [tap[0], n.y], [n.x, n.y]], lit: mine, w, id: k.id, shut: st(k.id) === "shut" });
        if (i < tiers.length - 1) out.push({ P: L.length < 2 ? [[n.x, y], end] : [[n.x, n.y], [end[0], n.y], end], lit: mine, w, id: k.id, after: true, shut: st(k.id) === "shut" }); // prettier-ignore
      });
      if (L.length > 1) taps.push({ at: tap, to: L.filter(k => st(k.id) === "got").map(k => Math.sign(T.at[k.id].y - y)), s });
      p = [end];
      was = any;
    });
  }
  for (const b of BRIDGES) {
    const n = T.at[b.id], lit = st(b.id) === "got"; // prettier-ignore
    for (const w of b.of) out.push({ P: n.x ? [[n.x, STG_ROW[w][1]], [n.x, n.y]] : [[STG_ROW[w][0] * 0.17, n.y], [0, n.y]], lit, thin: true, id: b.id });
  }
  return { out, taps };
}
// all that stands still, painted once for how things are now
function stgStill(hold) {
  const T = TREE, u = (T.unit * T.wantZ) / STG.p, W = Math.ceil(3.44 * u), H = Math.ceil(2.5 * u), S = stgSheet(W, H), X = x => W / 2 + x * u, Y = y => H * 0.5 + y * u, at = P => P.map(([x, y]) => [X(x), Y(y)]), r = Math.max(2, u * 0.021), { out, taps } = stgLines(hold); // prettier-ignore
  const shade = (P, q) => stgPipe(S, P.map(([x, y]) => [x + u * 0.02, y + u * 0.045]), q, "iron", { up: -0.9 }); // prettier-ignore
  // copper rails that carry it all, upright behind the rows
  for (const s of [-1, 1]) for (const x of [0.5, 1.32]) {
    shade([[X(s * x), Y(-1.04)], [X(s * x), Y(1.04)]], u * 0.022); // prettier-ignore
    stgPipe(S, [[X(s * x), Y(-1.04)], [X(s * x), Y(1.04)]], u * 0.022, "cop", { up: -0.16 }); // prettier-ignore
    for (const y of [-1.04, 1.04]) stgBall(S, X(s * x), Y(y), u * 0.04, u * 0.04, "brs", { up: -0.1 });
    for (const y of [-0.84, -0.28, 0.28, 0.84]) stgCap(S, X(s * x), Y(y) - u * 0.045, [[u * 0.09, u * 0.034]], true); // prettier-ignore
  }
  for (const y of [-0.98, 1.02]) (shade([[X(-1.32), Y(y)], [X(1.32), Y(y)]], u * 0.018), stgPipe(S, [[X(-1.32), Y(y)], [X(1.32), Y(y)]], u * 0.018, "cop", { up: -0.2 })); // prettier-ignore
  const flow = [];
  for (const l of [...out].sort((a, b) => a.lit - b.lit)) {
    const P = stgBend(at(l.P), u * 0.06), q = l.thin ? r * 0.72 : r; // prettier-ignore
    shade(P, q);
    stgPipe(S, P, q, l.shut ? "iron" : "glass", l.lit ? { liq: "teal" } : l.shut ? { up: -0.25 } : { a: 1 });
    if (l.lit) flow.push(stgRunOf(P.map(([x, y]) => [x - W / 2, y - H / 2])));
  }
  // the flask: legs and burner, belly, neck, head with its two arms
  const [bx, by, bw, bh] = STG_BELLY.map(v => v * u), cx = W / 2, cy = H / 2 + by, stage = skillStage(), level = [0.1, -0.2, -0.45, -0.7][stage]; // prettier-ignore
  stgPipe(S, [[cx, Y(-0.8)], [cx, cy - bh * 0.9]], u * 0.085, "glass", { flat: true, a: 1 }); // prettier-ignore
  shade([[cx, cy], [cx, cy]], bw);
  stgBall(S, cx, cy, bw, bh, "glass", { liq: "teal", level, dim: 0.5 - stage * 0.07, a: 1 });
  stgCap(S, cx, cy - bh - u * 0.03, [[u * 0.03, u * 0.12], [u * 0.05, u * 0.105, "cop"], [u * 0.03, u * 0.125]], true); // prettier-ignore
  stgCap(S, cx, cy + bh - u * 0.05, [[u * 0.03, u * 0.24], [u * 0.05, u * 0.21, "cop"], [u * 0.03, u * 0.26]], true); // prettier-ignore
  stgCap(S, cx, Y(-0.99), [[u * 0.05, u * 0.035], [u * 0.03, u * 0.1], [u * 0.17, u * 0.085, "cop"], [u * 0.03, u * 0.115]], true); // prettier-ignore
  for (const s of [-1, 1]) {
    stgCap(S, X(s * 0.12) - u * 0.02, Y(-0.84), [[u * 0.04, u * 0.05]]); // prettier-ignore
    stgCap(S, X(s * 0.345) - u * 0.025, Y(0.28), [[u * 0.05, u * 0.05]]); // prettier-ignore
    stgCap(S, X(s * 0.3) - u * 0.025, Y(-0.12), [[u * 0.05, u * 0.05]]); // prettier-ignore
    // a belt of copper with a wing nut
    for (const k of [0.62]) stgBall(S, cx + s * bw * 0.97, cy + bh * 0.02 * k, u * 0.03, u * 0.05, "brs", { up: 0.1 });
  }
  // a coil of copper round the neck
  for (let i = 0; i < 5; i++) stgPipe(S, [[cx - u * 0.115, Y(-0.7 + i * 0.062)], [cx + u * 0.115, Y(-0.68 + i * 0.062)]], u * 0.022, "cop", { up: 0.05 }); // prettier-ignore
  // the taps: their lever points where the liquid may go
  for (const { at: [x, y], to, s } of taps) {
    const a = X(x), b = Y(y), d = to.length === 1 ? to[0] : 0; // prettier-ignore
    stgBall(S, a, b, u * 0.044, u * 0.044, "brs", { up: 0.05 });
    stgPipe(S, d ? [[a - s * u * 0.012, b - d * u * 0.02], [a + s * u * 0.01, b + d * u * 0.075]] : [[a - s * u * 0.02, b], [a - s * u * 0.075, b]], Math.max(1.2, u * 0.014), d ? "rose" : "cop", { up: 0.25 }); // prettier-ignore
    stgBall(S, a, b, u * 0.018, u * 0.018, "cop", { up: 0.2 });
  }
  // the bulbs
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], K = SKILL_AT[id], st = id === hold ? "yes" : SKILLED.lent && !SKILLED.got[id] ? "lent" : skillState(id), x = X(n.x), y = Y(n.y), q = n.r * u, great = K.tier === 4, mine = st === "got"; // prettier-ignore
    shade([[x, y], [x + 0.1, y]], q); // prettier-ignore
    if (!n.bridge) for (const s of [-1, 1]) stgCap(S, x + s * (q + 0.5) - u * 0.016, y, [[u * 0.032, u * 0.038]]); // prettier-ignore
    else for (const s of [-1, 1]) stgCap(S, x, y + s * q - u * 0.016, [[u * 0.032, u * 0.04]], true); // prettier-ignore
    stgBall(S, x, y, q + (mine ? 1 : 0.4), q + (mine ? 1 : 0.4), mine ? "brs" : "cop", { up: mine ? 0.1 : 0.04 });
    stgBall(S, x, y, q - 0.8, q - 0.8, "glass", mine ? { liq: "teal", a: 1 } : st === "lent" ? { liq: "vio", dim: 0.32, a: 1 } : st === "yes" ? { liq: "teal", level: 0.46, dim: 0.12, a: 1 } : { a: 1 }); // prettier-ignore
    if (great) stgCage(S, x, y, q + 1, Math.max(1, u * 0.011));
    if (st === "shut") {
      // cracked, and black with soot
      let a = x - q * 0.7, b = y - q * 0.5; // prettier-ignore
      for (let i = 0; i < 6; i++) { const c = a + q * 0.27, e = b + (i % 2 ? -0.18 : 0.42) * q; stgPipe(S, [[a, b], [c, e]], 0.7, "rose", { up: -0.1 }); (a = c), (b = e); } // prettier-ignore
    }
  }
  return { c: stgCanvas(S), W, H, u, flow, key: STG.key };
}
// a run of points with its length, to send something along it
const stgRunOf = P => {
  const L = [0];
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { P, L, long: L[L.length - 1] };
};
const STG_AT = [0, 0];
// the point so far along a run
function stgAlong(R, d) {
  let i = 1;
  while (i < R.L.length - 1 && R.L[i] < d) i++;
  const k = (d - R.L[i - 1]) / (R.L[i] - R.L[i - 1] || 1);
  STG_AT[0] = R.P[i - 1][0] + (R.P[i][0] - R.P[i - 1][0]) * k;
  STG_AT[1] = R.P[i - 1][1] + (R.P[i][1] - R.P[i - 1][1]) * k;
  return STG_AT;
}
const stgInk = (n, i, a) => `rgb(${STG_INK[n][i].join(" ")} / ${a})`;
// every frame of the skills
function stgTree(g, U, E, e) {
  const T = TREE, p = STG.p, k = T.k, hold = E && e < 0.27 ? E.id : ""; // prettier-ignore
  const key = [T.unit, T.wantZ, p, hold, SKILLED.lent, SKILLED.great, Object.keys(SKILLED.got).length, skillPoints() > 0, skillStage()].join();
  if (STG.key !== key || !STG.still) ((STG.key = key), (STG.still = stgStill(hold)));
  const B = STG.still, z = U / (B.u * p), t = T.t, w = Math.ceil(T.w / p), h = Math.ceil(T.h / p); // prettier-ignore
  const D = (STG.dyn ||= document.createElement("canvas"));
  if (D.width !== w || D.height !== h) ((D.width = w), (D.height = h), (STG.dg = null));
  const d = (STG.dg ||= D.getContext("2d")), u = U / p, X = x => (T.mx + (x - T.cx) * U) / p, Y = y => (T.my + (y - T.cy) * U) / p; // prettier-ignore
  g.imageSmoothingEnabled = false;
  g.drawImage(B.c, T.mx - T.cx * U - (B.W / 2) * p * z, T.my - T.cy * U - (B.H / 2) * p * z, B.W * p * z, B.H * p * z);
  d.clearRect(0, 0, w, h);
  const blob = (x, y, s, c) => ((d.fillStyle = c), d.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s)); // prettier-ignore
  // you, floating in the flask: small cubes of light
  const cy = Y(STG_BELLY[1]), cx = X(0), S = u * 0.415, c = Math.cos(T.turn * 1.4), s = Math.sin(T.turn * 1.4), size = Math.max(1, Math.round(0.021 * S * 1.35)), lit = {}, bob = Math.sin(t * 0.9) * u * 0.008, flash = E ? Math.max(0, 1 - Math.abs(e - 0.1) * 8) + (E.stage ? Math.max(0, 1 - Math.abs(e - 0.6) * 4) : 0) : 0; // prettier-ignore
  T.vox ||= treeBody();
  for (const q in PART_WAY) lit[q] = Math.max(wayLit(PART_WAY[q]), flash);
  d.globalCompositeOperation = "source-over";
  for (const v of T.vox) {
    const nz = v.nz * c - v.nx * s;
    if (nz < -0.05) continue;
    const l = lit[v.part], a = 0.3 + (1 - Math.max(0, nz)) * 0.34 + Math.max(0, v.ny * 0.5 - v.nx * 0.4) * 0.3 + l * 0.42; // prettier-ignore
    d.fillStyle = `rgb(${STG_INK.teal[a > 0.84 ? 6 : a > 0.62 ? 5 : a > 0.46 ? 4 : 3]})`;
    d.fillRect(Math.round(cx + (v.x * c + v.z * s) * S), Math.round(cy - v.y * S + bob), size, size);
  }
  const stage = skillStage();
  for (let i = 0; i < 14 + stage * 9; i++) {
    const v = (t * (0.07 + stgRnd(i, 1) * 0.12) + stgRnd(i, 2)) % 1, a = (stgRnd(i, 3) - 0.5) * 1.5; // prettier-ignore
    const yy = STG_BELLY[1] + 0.38 - v * (0.42 + stage * 0.14), half = STG_BELLY[2] * Math.sqrt(Math.max(0, 1 - ((yy - STG_BELLY[1]) / STG_BELLY[3]) ** 2)); // prettier-ignore
    blob(X(a * half * 0.62), Y(yy), i % 4 ? 1 : 2, stgInk("teal", 6, 0.7 * Math.sin(v * 3.14)));
  }
  // steam from the head
  if (stage || flash)
    for (let i = 0; i < 9; i++) {
      const v = (t * 0.22 + i / 9) % 1;
      blob(cx + Math.sin(v * 6 + i * 2) * u * 0.03 * (1 + v), Y(-1.0 - v * 0.24), 2 + Math.round(v * 5), `rgb(214 232 222 / ${0.32 * (1 - v)})`);
    }
  // what runs in the lines you opened
  for (const R of B.flow) {
    const n = Math.max(1, Math.round(R.long / (B.u * 0.09)));
    for (let i = 0; i < n; i++) {
      const [x, y] = stgAlong(R, ((i / n + t * 0.13 / Math.max(0.12, R.long / B.u)) % 1) * R.long); // prettier-ignore
      blob(T.mx / p - T.cx * u + x * z, T.my / p - T.cy * u + y * z, i % 3 ? 2 : Math.max(2, Math.round(u * 0.026)), stgInk("teal", 6, 0.85));
    }
  }
  // the bulbs: bubbles, storms, what you may learn, what is chosen
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], x = X(n.x), y = Y(n.y), r = n.r * u, st = id === hold ? "yes" : skillState(id), mine = st === "got" || (SKILLED.lent && SKILL_AT[id].tier === 4); // prettier-ignore
    if (x < -r || y < -r || x > w + r || y > h + r) continue;
    if (mine) {
      d.globalCompositeOperation = "lighter";
      const G = d.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1);
      G.addColorStop(0, stgInk("teal", 4, 0.36));
      G.addColorStop(1, stgInk("teal", 4, 0));
      d.fillStyle = G;
      d.fillRect(x - r * 2.1, y - r * 2.1, r * 4.2, r * 4.2);
      d.globalCompositeOperation = "source-over";
    }
    if (mine && n.r > 0.1) {
      // a storm of light
      const seed = Math.floor(t * 9);
      for (let i = 0; i < 26; i++) { const a = i * 2.4 + t * (1.4 + (i % 3) * 0.7), q = r * 0.86 * Math.sqrt((i + 1) / 26); blob(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9, i % 3 ? 1 : 2, stgInk(i % 5 ? "teal" : "rose", 5, 0.9)); } // prettier-ignore
      d.strokeStyle = "#f4fff8";
      d.lineWidth = 1;
      d.beginPath();
      d.moveTo(x, y);
      for (let i = 1; i < 5; i++) d.lineTo(x + Math.cos(stgRnd(seed, 1) * 6.28 + (stgRnd(seed, i) - 0.5)) * r * 0.22 * i, y + Math.sin(stgRnd(seed, 1) * 6.28 + (stgRnd(seed, i) - 0.5)) * r * 0.22 * i);
      d.stroke();
    } else if (st === "yes")
      for (let i = 0; i < 4; i++) { const v = (t * 0.7 + i / 4 + n.x) % 1; blob(x + (stgRnd(i, n.x) - 0.5) * r * 1.1, y + r * (0.7 - v * 0.8), 1, stgInk("teal", 6, 0.9)); } // prettier-ignore
    if (st === "yes") {
      d.strokeStyle = stgInk("rose", 5, 0.55 + 0.4 * Math.sin(t * 4));
      d.lineWidth = 1.4;
      d.beginPath();
      d.arc(x, y, r + 1.4, 0, 7);
      d.stroke();
    }
    if (T.sel === id) {
      // chosen: a hot ring and three clamps that hold it
      d.globalCompositeOperation = "lighter";
      const G = d.createRadialGradient(x, y, r * 0.8, x, y, r * 2.2);
      G.addColorStop(0, stgInk("rose", 4, 0.6));
      G.addColorStop(1, stgInk("rose", 3, 0));
      d.fillStyle = G;
      d.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
      d.globalCompositeOperation = "source-over";
      d.strokeStyle = stgInk("rose", 0, 1);
      d.lineWidth = 5;
      d.beginPath();
      d.arc(x, y, r + 3, 0, 7);
      d.stroke();
      d.strokeStyle = stgInk("rose", 5, 1);
      d.lineWidth = 2.6;
      d.beginPath();
      d.arc(x, y, r + 3, 0, 7);
      d.stroke();
      for (let i = 0; i < 4; i++) blob(x + Math.cos(0.785 + i * 1.571) * (r + 3.5), y + Math.sin(0.785 + i * 1.571) * (r + 3.5), Math.max(3, Math.round(u * 0.035)), stgInk("rose", 6, 1));
    }
  }
  if (E) stgTreeEvent(d, blob, X, Y, u, E, e);
  g.drawImage(D, 0, 0, w * p, h * p);
  // their drawings, sharp
  g.lineCap = g.lineJoin = "round";
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], st = id === hold ? "yes" : skillState(id), x = treeX(n.x), y = treeY(n.y), q = (n.r * U * (n.r > 0.1 ? 1.0 : 1.24)) / 24; // prettier-ignore
    if (x < -40 || y < -40 || x > T.w + 40 || y > T.h + 40) continue;
    g.save();
    g.translate(x - 12 * q, y - 12 * q);
    g.scale(q, q);
    const path = iconPath(id);
    if (st === "got" || T.sel === id) ((g.strokeStyle = "rgb(2 18 16 / .85)"), (g.lineWidth = 6), g.stroke(path));
    g.lineWidth = Math.max(2, 1.3 / q);
    g.strokeStyle = st === "got" ? "#f2fff6" : st === "yes" || T.sel === id ? "#ffe9c8" : st === "shut" ? "#a4564a" : "#9db3a8";
    g.stroke(path);
    g.restore();
  }
  // the names of the ways, on plates under the big spheres
  const focus = T.at[T.sel] && T.at[T.sel].way, px = T.small ? 13 : Math.max(15, Math.round(T.h * 0.0195)); // prettier-ignore
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 ${px}px StgHead, sans-serif`;
  for (const q in WAYS) {
    const [a, b] = STG_ROW[q], half = (T.small && T.zoom < 1.4 && STG.wide && STG.wide[q + g.font] / 2 + px) || 0, big = WAYS[q].skills.some(k => k.tier === 4), x = Math.round(clamp(treeX(a * (big ? STG_OUT[3] : 1.45)), half || -9e3, half ? T.field[2] - half : 9e3)), y = Math.round(big ? treeY(b + 0.112) + px * 0.62 + p * 3 : treeY(b)), on = q === focus, W2 = Math.ceil((((STG.wide ||= {})[q + g.font] ||= g.measureText(WAYS[q].name).width) / 2 + px * 0.55) / p) * p, H2 = Math.round((px * 0.72) / p) * p; // prettier-ignore
    g.fillStyle = "#0c0705";
    g.fillRect(x - W2 - p, y - H2 - p, W2 * 2 + p * 2, H2 * 2 + p * 2);
    g.fillStyle = on ? "#c4362f" : wayCount(q) ? "#0b5a50" : "#3a2412";
    g.fillRect(x - W2, y - H2, W2 * 2, H2 * 2);
    g.fillStyle = on ? "#ffa964" : wayCount(q) ? "#34c4a4" : "#8a6034";
    g.fillRect(x - W2, y - H2, W2 * 2, p);
    g.fillStyle = on ? "#fff6e4" : "#f3e3c4";
    g.fillText(WAYS[q].name, x, y + 1);
  }
}
// learning: the line fills from the flask to the bulb, it bursts into light, and the other side of the fork cracks
function stgTreeEvent(d, blob, X, Y, u, E, e) {
  const n = TREE.at[E.id], K = SKILL_AT[E.id], w = K.way || K.of[0]; // prettier-ignore
  if (E.stg !== n) {
    E.stg = n;
    const { out } = stgLines(""), P = []; // prettier-ignore
    for (const l of out) if (l.w === w && !l.after && Math.abs(l.P[0][0]) < Math.abs(n.x) && (l.id === E.id || (l.lit && Math.abs(l.P[l.P.length - 1][0]) <= Math.abs(n.x)))) P.push(...l.P);
    P.push([n.x, n.y]);
    E.run = stgRunOf(P);
  }
  const f = clamp(e / 0.26, 0, 1), v = clamp((e - 0.26) / 0.4, 0, 1), x = X(n.x), y = Y(n.y); // prettier-ignore
  if (f < 1)
    for (let i = 0; i < 70; i++) {
      const [a, b] = stgAlong(E.run, clamp(f * 1.1 - i * 0.012, 0, 1) * E.run.long);
      blob(X(a) + (stgRnd(i, 1) - 0.5) * u * 0.02, Y(b) + (stgRnd(i, 2) - 0.5) * u * 0.02, i < 6 ? 4 : i % 3 ? 2 : 3, stgInk(i < 9 ? "rose" : "teal", 6 - (i > 30 ? 1 : 0), 1 - i / 80));
    }
  if (v <= 0 || v >= 1) return;
  d.lineWidth = 3 * (1 - v) + 0.6;
  for (const q of [0, 0.16]) {
    const z = clamp(v - q, 0, 1);
    d.strokeStyle = stgInk("teal", 5, 1 - z);
    d.beginPath();
    d.arc(x, y, u * (0.08 + z * 0.4), 0, 7);
    d.stroke();
  }
  for (let i = 0; i < 46; i++) {
    const a = stgRnd(i, 1) * 6.283, q = u * (0.08 + (1 - (1 - v) ** 2) * (0.08 + stgRnd(i, 2) * 0.34)); // prettier-ignore
    blob(x + Math.cos(a) * q, y + Math.sin(a) * q - v * u * 0.06, i % 4 ? 2 : 4, stgInk(i % 3 ? "teal" : "rose", 6, 1 - v));
  }
  for (const o of E.lost)
    for (let i = 0; i < 16; i++) {
      const q = TREE.at[o]; // (soot, and splinters that fall)
      blob(X(q.x) + (stgRnd(i, 3) - 0.5) * u * 0.16 * (1 + v), Y(q.y) + (i % 2 ? -v * u * 0.2 : v * v * u * 0.26) + (stgRnd(i, 4) - 0.5) * u * 0.1, i % 2 ? 3 : 2, i % 2 ? `rgb(120 110 104 / ${(1 - v) * 0.7})` : `rgb(200 226 214 / ${1 - v})`);
    }
}
// which way a finger means, from far off
function stgWayAt(x, y) {
  const T = TREE, a = (x - treeX(0)) / T.unit, b = (y - treeY(0)) / T.unit; // prettier-ignore
  if (Math.abs(a) < 0.4 || Math.abs(a) > 1.75 || Math.abs(b) > 1.25) return null;
  for (const w in STG_ROW) if (STG_ROW[w][0] === Math.sign(a) && Math.abs(STG_ROW[w][1] - b) <= 0.28 + (Math.abs(b) > 1 ? 0.2 : 0)) return w;
  return null;
}
// ---- the talk: a wheel on the pipe turns as you go through the tubes ----
function stgTick() {
  if (!TALK.on || !TALK.ready || HUD.sel === STG.sel) return;
  STG.wheel += (HUD.sel - STG.sel || 1) * 36;
  STG.sel = HUD.sel;
  if (STG.rig) STG.rig.firstChild.style.transform = `rotate(${STG.wheel}deg)`;
}
// the parts of the pipe that are not a choice
function stgTalk() {
  if (!STG.rig) {
    STG.rig = document.createElement("div");
    STG.rig.className = "stg-rig";
    STG.rig.innerHTML = "<i></i><u></u>";
    el("talk").append(STG.rig);
  }
  STG.sel = -1;
  stgTick();
}
const stgResize = () => {
  if (!STG.on) return;
  stgSize();
  STG.key = "";
  if (STG.home) stgHome();
  if (STG.shop && TRADE.on) stgShop(TRADE);
};
addEventListener("resize", stgResize);
UI_LOOKS[9] = {
  // (in the shop the keeper stands in the middle)
  get cam() {
    return typeof TRADE === "object" && TRADE.on ? { wide: [0.9, 0.05, -0.03], tall: [0.95, 0, -0.16] } : { wide: [0.92, 0.23, 0], tall: [0.9, 0, -0.16] };
  },
  on() {
    STG.on = true;
    STG.p = 0;
    stgSize();
    stgArt();
    STG.key = "";
    if (TALK.on && TALK.ready) stgTalk();
    if (HUD.menu) this.menu(UI.page);
  },
  off() {
    STG.on = false;
    stgHomeOff();
    stgShopOff();
    if (STG.rig) (STG.rig.remove(), (STG.rig = null));
    const R = document.documentElement.style;
    for (const k of [...Object.keys(STG_ART), "wheel"]) R.removeProperty("--stg-" + k);
    R.removeProperty("--p");
    R.removeProperty("--stgy");
  },
  choices: stgTalk,
  tick: stgTick,
  menu(page) {
    const want = !page && !UI.playing && HUD.menu !== "skills";
    if (want && !STG.home) stgHome();
    else if (!want) stgHomeOff();
  },
  menuOff: stgHomeOff,
  trade: stgShop,
  tradeOff: stgShopOff,
  treeLay: stgLay,
  treeSize: stgTreeSize,
  treeDraw: stgTree,
  treeWayAt: stgWayAt,
};

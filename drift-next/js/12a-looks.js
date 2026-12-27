// ===== looks: how a body is built. Every part is carved from small voxels round its bone, in the part's own frame (x left, y up, z forward),
// then packed into as few boxes as will do. The poses (12) hang the parts on the bones; the looks themselves are data (content/people.js) =====
const SKINS = { you: "a87052", 2: "6f4a3c", 3: "9a6650", 4: "c79a7c", 12: "d3b7a4", 13: "ae9686" };
const rgbHex = h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16) / 255);
// a palette colour lighter or darker
const tone = (c, f) => (typeof c === "number" ? PAL[c] : c).map(v => Math.min(1, v * f));

// ---------- modelling ----------
const INSIDE = "*"; // a voxel nobody can see: any box may run through it
// f(x, y, z) gives a voxel's colour (one of `C`) or nothing; every box of one colour is as large as it can be. `round`: the line its light
// bends round (see `roundOf`)
// (while LATER is a list, the work is put on it as a generator instead, for 12's personSteps to do a little at a time)
let LATER = null;
function voxels(m, ...how) {
  const key = CARVED_BY.key && CARVED_BY.key + CARVED_BY.n++,
    steps = CARVED_BY.have.has(key) ? voxelsAgain(m, CARVED_BY.have.get(key), ...how) : voxelSteps(m, key, ...how);
  if (LATER) LATER.push(steps);
  else runAll(steps);
  return m;
}
// what was carved before is kept as places in its grid, so the same body made again (the next place, a fight again) costs next to nothing.
// key: whose body and which part it is (12's partMover says so; none: nothing is kept); n: how many carvings that part has had
const CARVED_BY = { have: new Map(), key: "", n: 0, size: 0, most: 6e6 };
function voxelsKeep(key, name, list) {
  const K = CARVED_BY;
  K.have.set(key, { name, list: new Int16Array(list) });
  K.size += list.length * 2;
  for (const [k, v] of K.have) {
    if (K.size < K.most) break;
    K.size -= v.list.length * 2;
    K.have.delete(k);
  }
}
// one carved box: from (i, j, k) on, w by h by d voxels, in the colour s
const voxelBox = (m, size, x0, y0, z0, i, j, k, w, h, d, s, round) => m.box(x0 + i * size, y0 + j * size, z0 + k * size, x0 + (i + w) * size, y0 + (j + h) * size, z0 + (k + d) * size, s[0], { kind: s[1], wear: 0.25, seed: 0.37, solid: false, rim: 0, round }); // prettier-ignore
function* voxelsAgain(m, { name, list: L }, size, x0, y0, z0, x1, y1, z1, f, C, round) {
  for (let a = 0, n = 0; a < L.length; a += 7) {
    if (++n % 200 === 0) yield;
    voxelBox(m, size, x0, y0, z0, L[a], L[a + 1], L[a + 2], L[a + 3], L[a + 4], L[a + 5], C[name[L[a + 6]]], round);
  }
}
function* voxelSteps(m, keep, size, x0, y0, z0, x1, y1, z1, f, C, round) {
  const nx = Math.max(1, Math.round((x1 - x0) / size)),
    ny = Math.max(1, Math.round((y1 - y0) / size)),
    nz = Math.max(1, Math.round((z1 - z0) / size)),
    all = new Array(nx * ny * nz).fill(null),
    at = (i, j, k) => (j * nz + k) * nx + i,
    names = [],
    made = [];
  let n = 0;
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++, (n += nx) > 400 && ((n = 0), yield))
      for (let i = 0; i < nx; i++)
        all[at(i, j, k)] = f(x0 + (i + 0.5) * size, y0 + (j + 0.5) * size, z0 + (k + 0.5) * size) || null;
  const g = all.slice();
  yield;
  for (let j = 1; j < ny - 1; j++)
    for (let k = 1; k < nz - 1; k++)
      for (let i = 1; i < nx - 1; i++)
        if (all[at(i, j, k)] && all[at(i - 1, j, k)] && all[at(i + 1, j, k)] && all[at(i, j - 1, k)] && all[at(i, j + 1, k)] && all[at(i, j, k - 1)] && all[at(i, j, k + 1)]) // prettier-ignore
          g[at(i, j, k)] = INSIDE;
  yield;
  for (let j = 0; j < ny; j++)
    for (let k = 0; k < nz; k++, (n += nx) > 1600 && ((n = 0), yield))
      for (let i = 0; i < nx; i++) {
        const c = g[at(i, j, k)];
        if (!c || c === INSIDE) continue;
        const fits = v => v === c || v === INSIDE;
        let w = 1,
          d = 1,
          h = 1;
        while (i + w < nx && fits(g[at(i + w, j, k)])) w++;
        const row = (jj, kk) => {
          for (let q = 0; q < w; q++) if (!fits(g[at(i + q, jj, kk)])) return false;
          return true;
        };
        while (k + d < nz && row(j, k + d)) d++;
        for (; j + h < ny; h++) {
          let ok = true;
          for (let q = 0; q < d && ok; q++) ok = row(j + h, k + q);
          if (!ok) break;
        }
        for (let b = 0; b < h; b++) for (let q = 0; q < d; q++) for (let p = 0; p < w; p++) if (g[at(i + p, j + b, k + q)] === c) g[at(i + p, j + b, k + q)] = null; // prettier-ignore
        // (a box that ends in the unseen middle stops there: its far side would only be drawn for nothing)
        voxelBox(m, size, x0, y0, z0, i, j, k, w, h, d, C[c], round);
        if (!keep) continue;
        if (!names.includes(c)) names.push(c);
        made.push(i, j, k, w, h, d, names.indexOf(c));
      }
  if (keep) voxelsKeep(keep, names, made);
}
// one small box of its own, turned if you like: buckles, noses, fingers
const bit = (m, x, y, z, w, h, d, c, turn, round) => m.box(x - w / 2, y - h / 2, z - d / 2, x + w / 2, y + h / 2, z + d / 2, c[0], { kind: c[1], wear: 0.25, seed: 0.37, solid: false, rim: 0, turn, round }); // prettier-ignore
// the line light bends round, from a to b in the part's own frame, metres of a body `k` times the usual size
const roundOf = (k, ax, ay, az, bx, by, bz) => [ax * k, ay * k, az * k, bx * k, by * k, bz * k];
const oval = (x, z, rx, rz, p = 2.6) => Math.abs(x / rx) ** p + Math.abs(z / rz) ** p <= 1;
// a line of points [[at, value], ...] read at t
function prof(P, t) {
  if (t <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++) if (t <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (t - P[i - 1][0]) / (P[i][0] - P[i - 1][0]));
  return P[P.length - 1][1];
}
// a bump of height h round the middle `at`, `wide` to each side
const bump = (t, at, wide, h) => h * Math.exp(-(((t - at) / wide) ** 2));
// a fixed scatter: a number 0..1 for whole numbers a, b, c
function scatter(a, b = 0, c = 0) {
  const h = Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791);
  return ((Math.imul(h ^ (h >>> 13), 1274126177) >>> 8) & 65535) / 65536;
}
// ... for the few centimetres round (x, y, z)
const blotch = (x, y, z) => scatter(Math.floor(x * 31 + 40), Math.floor(y * 27 + 40), Math.floor(z * 31 + 40));

// ---------- colours ----------
// the colours of a look, by name. top: the coat or whatever is worn outermost; under: what shows below it; leg: trousers
function lookColours(o) {
  const skin = rgbHex(SKINS[o.skin] || SKINS[4]),
    top = o.suit ?? 14,
    under = o.under ?? [0.42, 0.38, 0.32],
    second = o.patch ?? 14,
    leg = o.dark ?? 15,
    hair = o.hair ?? 0,
    hide = o.hide ?? [0.27, 0.19, 0.14],
    out = o.top === "coat" ? "rubber" : "cloth", // (oilcloth has a dull shine)
    mark = o.acc ?? [0.62, 0.36, 0.2];
  const C = {
    skin: [skin, "skin"],
    skinL: [tone(skin, 1.12), "skin"],
    skin2: [[skin[0] * 0.92, skin[1] * 0.87, skin[2] * 0.86], "skin"],
    dim: [tone(skin, 0.76), "skin"],
    deep: [tone(skin, 0.5), "skin"],
    red: [[skin[0] * 0.95, skin[1] * 0.8, skin[2] * 0.76], "skin"],
    lip: [[skin[0] * 0.83, skin[1] * (o.fem ? 0.62 : 0.7), skin[2] * (o.fem ? 0.6 : 0.68)], "skin"],
    stub: [skin.map((v, i) => v * 0.62 + [0.3, 0.29, 0.31][i] * 0.38), "skin"],
    mouth: [[skin[0] * 0.42, skin[1] * 0.27, skin[2] * 0.26], "skin"],
    lash: [[0.07, 0.05, 0.06], "rubber"],
    white: [skin.map(v => v * 0.35 + 0.4), "skin"],
    iris: [o.eye ?? [0.13, 0.1, 0.09], "rubber"],
    glint: [[0.95, 0.93, 0.88], "skin"],
    hair: [tone(hair, 0.95), "cloth"],
    hairD: [tone(hair, 0.68), "cloth"],
    hairL: [tone(hair, 1.22), "cloth"],
    brow: [skin.map((v, i) => v * 0.35 + tone(hair, 0.72)[i] * 0.65), "cloth"],
    cap: [tone(o.cap ?? second, 0.95), "cloth"],
    capD: [tone(o.cap ?? second, 0.82), "cloth"],
    capL: [tone(o.cap ?? second, 1.3), "cloth"],
    boot: [[0.16, 0.125, 0.12], "rubber"],
    bootL: [[0.27, 0.205, 0.17], "rubber"],
    bootD: [[0.09, 0.075, 0.08], "rubber"],
    hide: [hide, "rubber"],
    hideD: [tone(hide, 0.62), "rubber"],
    hideL: [tone(hide, 1.45), "rubber"],
    metal: [[0.46, 0.41, 0.33], "steel"],
    metalD: [[0.2, 0.18, 0.17], "steel"],
    bone: [[0.62, 0.55, 0.43], "rubber"],
    cell: [[0.32, 0.58, 0.56], "rubber"],
    mark: [tone(mark, 1), "cloth"],
    markD: [tone(mark, 0.65), "cloth"],
  };
  // every cloth in five tones: lit fold, plain, shade, dirt, seam
  for (const [name, c, kind] of [["top", top, out], ["under", under, "cloth"], ["leg", leg, "cloth"], ["second", second, "cloth"], ["scarf", o.scarf ?? second, "cloth"]]) // prettier-ignore
    for (const [t, f] of o.make ? [["L", 1.16], ["", 1], ["S", 0.91], ["G", 0.74], ["D", 0.48]] : [["L", 1.16], ["", 1], ["S", 0.88], ["G", 0.74], ["D", 0.55]]) C[name + t] = [tone(o.make ? dyed(c) : c, f), kind]; // prettier-ignore
  if (o.make) {
    // brow and eye are one dark shape, nothing white and nothing shining in it
    C.spot = [[skin[0] * 0.8, skin[1] * 0.7, skin[2] * 0.66], "skin"];
    C.iris = [[0.055, 0.045, 0.05], "rubber"];
    C.brow = [o.old ? tone(hair, 0.72) : tone(hair, 0.3).map((v, i) => v + [0.05, 0.036, 0.032][i]), "cloth"];
    C.mouth = [[skin[0] * 0.24, skin[1] * 0.17, skin[2] * 0.17], "skin"];
  }
  C.o = o;
  return C;
}
// a dye a step stronger: further from grey, a little lighter
const dyed = c => {
  const v = typeof c === "number" ? PAL[c] : c,
    g = (v[0] + v[1] + v[2]) / 3;
  return v.map(q => clamp((g + (q - g) * 1.22) * 1.04, 0, 1));
};
// 0..1, changing slowly from place to place: patches wider than a hand with soft outlines, never single voxels
function patchy(x, y, z) {
  const u = x * 8.5 + 40,
    v = y * 7 + 40,
    w = z * 8.5 + 40,
    i = Math.floor(u),
    j = Math.floor(v),
    k = Math.floor(w),
    p = smooth(u - i),
    q = smooth(v - j),
    n = smooth(w - k),
    row = (b, c) => lerp(scatter(i, b, c), scatter(i + 1, b, c), p);
  return lerp(lerp(row(j, k), row(j + 1, k), q), lerp(row(j, k + 1), row(j + 1, k + 1), q), n);
}
// worn cloth `n` at a point: stained in a few large patches, more so low down (`more`)
const cloth = (n, x, y, z, more = 0) => (patchy(x, y, z) < 0.22 + more * 0.7 ? n + "S" : n);
// knitwear: plain from a step away, one broad shallow rib in four a shade darker
const knit = (n, a, y, ribs = 26) => ((Math.round((a / Math.PI) * ribs * 0.5) & 3) === 0 ? n + "S" : n);
// a cloth wound round and round: turns that climb as they go
const wound = (n, a, y, step = 0.034) => {
  const t = (((y + (a / Math.PI) * step * 0.5) / step) % 1) + 1;
  return t % 1 < 0.3 ? n + "D" : t % 1 > 0.75 ? n + "L" : n;
};
// a sewn-on patch of w by h with its darker stitched edge, at (dx, dy) from its middle; null outside it
const patchAt = (dx, dy, w, h) => (Math.abs(dx) > w || Math.abs(dy) > h ? null : Math.abs(dx) > w - 0.016 || Math.abs(dy) > h - 0.016 ? "secondG" : "second"); // prettier-ignore

// ---------- the make ----------
// how heavy a body is built (`make` in a look). 1: as in the first game, big voxels and a lot of padding; 2: between the two; 3: nearer to a real
// body; 0: the slim make. body, headVox: voxel sizes; bend: how round the light falls; head: how large it is; sink: how deep it sits in the
// collar; sx: how far apart the shoulders are; trunk, hip, thigh, shin, boot: how thick, next to TRUNK_BIG and the slim legs; dirt: patches
const MAKES = [
  null,
  { body: 0.026, headVox: 0.0175, bend: 0.3, head: 1.17, sink: -0.004, sx: 0.88, trunk: 1.04, hip: 1.16, thigh: 1.2, shin: 1.34, boot: 1.16, dirt: 0.16,
    upper: [[-0.06, 0.05], [0, 0.063], [0.06, 0.066], [0.2, 0.061], [0.29, 0.057], [0.34, 0.05]], fore: [[-0.04, 0.052], [0, 0.057], [0.1, 0.057], [0.2, 0.051], [0.3, 0.049]] },
  { body: 0.0215, headVox: 0.0155, bend: 0.5, head: 1.12, sink: -0.008, sx: 0.9, trunk: 1, hip: 1.12, thigh: 1.24, shin: 1.33, boot: 1.12, dirt: 0.13,
    upper: [[-0.06, 0.046], [0, 0.06], [0.05, 0.066], [0.12, 0.061], [0.2, 0.05], [0.29, 0.05], [0.34, 0.046]], fore: [[-0.04, 0.047], [0, 0.051], [0.06, 0.053], [0.14, 0.045], [0.21, 0.036], [0.3, 0.033]] },
  { body: 0.0185, headVox: 0.0145, bend: 0.7, head: 1.07, sink: -0.008, sx: 0.93, trunk: 0.94, hip: 1.06, thigh: 1.06, shin: 1.13, boot: 1.07, dirt: 0.1,
    upper: [[-0.06, 0.042], [0, 0.054], [0.06, 0.055], [0.2, 0.049], [0.29, 0.047], [0.34, 0.042]], fore: [[-0.04, 0.042], [0, 0.047], [0.1, 0.047], [0.2, 0.04], [0.3, 0.036]] },
]; // prettier-ignore
// clothes are lit as the round thing they are on, hardly by the faces of their voxels: else every step of a belly is a brick with a dark joint
const CALM = 0.93;
const makeOf = o => MAKES[o.make || 0];
// how fat someone is, 0 to 1 (under 0: thin): `fat` in the look, or a guess from the rest of it
const fatOf = o => {
  const f = o.fat ?? (o.belly ? 0.5 : o.gaunt > 0.4 ? -0.7 : o.build === 0 ? -0.4 : o.build === 2 ? 0.16 : o.old ? 0.22 : 0.06);
  return f < 0 ? f * 0.22 : f;
};
// what fat adds to a trunk, at a height from the waist, metres at fat 1. The belly is widest at the belt and hangs over it
const GUT = {
  front: [[-0.172, 0.0], [-0.16, 0.075], [-0.135, 0.14], [-0.08, 0.182], [-0.01, 0.184], [0.07, 0.148], [0.15, 0.09], [0.24, 0.05], [0.32, 0.022]],
  side: [[-0.2, 0.05], [-0.15, 0.062], [-0.11, 0.088], [-0.05, 0.104], [0.03, 0.09], [0.11, 0.056], [0.2, 0.024], [0.3, 0.004]],
  back: [[-0.22, 0.03], [-0.1, 0.03], [0, 0.024], [0.2, 0.026], [0.33, 0.016]],
}; // prettier-ignore
// a trunk's half width and front at y from the waist, for hands that must stay clear of it (12); written into GIRTH.
// (asked many times a frame: worked out once for each look, every half centimetre from 0.3 m under the waist)
const GIRTH = new Float64Array(2),
  GIRTHS = new WeakMap(),
  GIRTH_N = 150;
function girthAt(o, w, y) {
  GIRTH[0] = y;
  return girthIn(GIRTHS.get(o) || girthTable(o, w));
}
// the same for a person, with the height in GIRTH[0] (a number handed on is put on the heap)
const girthOf = p => girthIn(GIRTHS.get(p.look) || girthTable(p.look, p.w));
// what table T says at the height in GIRTH[0]
function girthIn(T) {
  const i = Math.max(0, Math.min(GIRTH_N - 1, Math.round((GIRTH[0] + 0.3) * 200)));
  GIRTH[0] = T[i];
  GIRTH[1] = T[i + GIRTH_N];
  return GIRTH;
}
// all of them for one look: half widths first, then fronts
function girthTable(o, w) {
  const M = makeOf(o),
    f = fatOf(o),
    T = M ? TRUNK_BIG : TRUNK,
    big = M ? M.trunk : 1,
    all = new Float64Array(GIRTH_N * 2);
  for (let i = 0; i < GIRTH_N; i++) {
    const y = i / 200 - 0.3;
    all[i] = prof(T.half, y) * big * w + prof(GUT.side, y) * f;
    all[i + GIRTH_N] = prof(T.front, y) * big + prof(GUT.front, y) * f;
  }
  GIRTHS.set(o, all);
  return all;
}
// the padded trunk of a heavy make: half widths, front and back; y from the waist
const TRUNK_BIG = {
  half: [[-0.06, 0.165], [0, 0.16], [0.08, 0.17], [0.16, 0.186], [0.22, 0.2], [0.27, 0.208], [0.31, 0.203], [0.36, 0.188]],
  front: [[-0.06, 0.118], [0, 0.118], [0.1, 0.122], [0.19, 0.127], [0.25, 0.118], [0.3, 0.096], [0.35, 0.064]],
  back: [[-0.06, 0.11], [0, 0.102], [0.12, 0.114], [0.22, 0.126], [0.28, 0.116], [0.33, 0.09], [0.36, 0.072]],
}; // prettier-ignore
const WORN_CLOTH = /^(top|under|leg|second|scarf)([LSGD]?)$/;
// a cloth's colour gone dark, where little light comes: under an arm, along a hem
const shaded = c => (c && WORN_CLOTH.test(c) && !c.endsWith("D") ? c.replace(/[LSG]$/, "") + "G" : c);
// years of wear on a heavy make: a few big soft patches of dirt
function grimed(M, c, x, y, z) {
  if (!M || !c) return c;
  const q = WORN_CLOTH.exec(c);
  if (!q || q[2]) return c;
  return patchy(x * 0.8 + 7, y * 0.8 + 3, z * 0.8 + 5) < 0.2 + M.dirt ? c + "S" : c;
}
// a grid of whole voxels of size s, big enough for `half` metres each way
const wholes = (half, s) => Math.ceil(half / s) * s;

// ---------- the trunk ----------
// half widths, front and back of the bare trunk; y from the waist
const TRUNK = {
  half: [[-0.06, 0.142], [0, 0.13], [0.08, 0.138], [0.16, 0.16], [0.21, 0.174], [0.25, 0.194], [0.3, 0.212], [0.36, 0.212]],
  front: [[-0.06, 0.092], [0, 0.084], [0.1, 0.092], [0.19, 0.101], [0.25, 0.092], [0.3, 0.07], [0.35, 0.046]],
  back: [[-0.06, 0.09], [0, 0.076], [0.12, 0.09], [0.22, 0.1], [0.28, 0.092], [0.33, 0.066], [0.36, 0.05]],
}; // prettier-ignore
// how thick each garment lies on the body
const THICK = { jacket: 0.011, coat: 0.016, vest: 0.017, overall: 0.008, wrap: 0.01, jersey: 0.004, apron: 0.005 };
// where the edge of what is wrapped over runs down the front: from the right side of the neck to the left hip
const lapEdge = y => lerp(0.1, -0.075, clamp((y + 0.05) / 0.36, 0, 1));
// what covers the trunk at a point: { r: how far it stands out from the body, c: its colour }. a: the angle round the body, 0 in front
function covering(o, x, y, z, a) {
  const g = o.top || "jersey",
    t = THICK[g] ?? 0.006,
    s = o.side || 1,
    front = Math.abs(a) < 1.45;
  if (g === "coat") {
    // oilcloth wrapped over to one side: the upper flap lies thicker, its edge worn pale, a strap and toggles hold it
    const e = x * s - lapEdge(y),
      over = front && e < 0;
    if (front && Math.abs(e) < (o.make ? 0.016 : 0.013)) return { r: t + (o.make ? 0.01 : 0.014), c: "topL" };
    if (front && e > 0.012 && e < 0.034) return { r: t - (o.make ? 0 : 0.004), c: o.make ? "topG" : "topD" }; // the shade under its edge
    if (y > 0.085 && y < 0.112 && front) return { r: t + 0.016, c: Math.abs(e + 0.03) < 0.016 ? "metal" : "hide" }; // the strap across
    if (y < (o.make ? 0.026 : 0.012)) return { r: t + 0.012, c: "hide" }; // the belt
    const fold = Math.sin(a * 5 + y * 9) > 0.86;
    if (y > 0.268 + Math.cos(a * 2) * 0.012) return { r: t + 0.007, c: y < 0.286 ? "topG" : cloth("top", x, y, z, -0.05) }; // a second layer over the shoulders, against drips
    return { r: t + (over ? 0.01 : 0), c: fold ? "topS" : cloth("top", x, y, z, y < 0.1 ? 0.14 : 0) };
  }
  if (g === "vest") {
    // quilting: rolls that run round, sewn down in lines
    const roll = ((y + 0.0595) / 0.0525) % 1,
      sewn = !o.make && roll < 0.3,
      seam = o.make && (((y + 0.02) / 0.09) % 1 + 1) % 1 < 0.2, // (a heavy make: three broad rolls, a shallow seam between)
      gap = front && Math.abs(x - 0.012 * s) < 0.018 && y > 0.02;
    if (y > 0.29 || Math.abs(x) > 0.178) return { r: 0.004, c: knit("under", a, y) };
    if (gap) return { r: 0.004, c: knit("under", a, y) };
    if (front && Math.abs(Math.abs(x - 0.012 * s) - 0.026) < 0.01) return { r: t, c: "topD" };
    return { r: t - (sewn ? 0.01 : 0), c: sewn ? "topG" : seam ? "topS" : !o.make && roll > 0.8 ? "topL" : cloth("top", x, y, z, y < 0.08 ? 0.2 : 0) };
  }
  if (g === "overall" && o.bib) {
    // trousers up over the belly, with a bib and two straps, over a thick old shirt
    const ax = Math.abs(x),
      wide = prof([[0.055, 0.3], [0.1, 0.135], [0.13, 0.112], [0.205, 0.088]], y); // prettier-ignore
    if (front && y < 0.205 && ax < wide) {
      if (y > 0.19 || ax > wide - 0.013) return { r: t + 0.012, c: "topG" };
      if (ax < 0.05 && y > 0.125 && y < 0.178) return { r: t + 0.018, c: y > 0.165 ? "topL" : ax > 0.038 ? "topG" : "top" }; // its pocket
      return { r: t + 0.01, c: cloth("top", x, y, z, 0.02) };
    }
    if (y < 0.085) return { r: t + 0.01, c: y > 0.066 ? "topS" : cloth("top", x, y, z, 0.05) };
    if (Math.abs(ax - (front ? 0.074 : 0.03 + y * 0.16)) < 0.017 && y > 0.08) return { r: t + 0.01, c: front && y < 0.222 ? "hide" : "topS" };
    return { r: t, c: cloth("under", x, y, z, 0.04) };
  }
  if (g === "overall") {
    if (y > 0.262 && y < 0.278) return { r: t - (o.make ? 0.003 : 0), c: o.make ? (y < 0.27 ? "topG" : "topS") : "topD" }; // the yoke
    if (front && Math.abs(x) < 0.05 && y > 0.05 && y < 0.262) return { r: t + 0.008, c: Math.abs(x) > 0.036 ? "topG" : o.make || (y * 100) % 7 >= 1.6 ? "topS" : "topG" }; // the flap over its closing
    if (y < (o.make ? 0.026 : 0.012)) return { r: t + 0.01, c: "hide" };
    const fold = !o.make && Math.sin(a * 6 + y * 25) > 0.8 && y < 0.14;
    return { r: t + (y < 0.09 ? 0.008 : 0), c: fold ? "topG" : cloth("top", x, y, z, y < 0.1 ? 0.15 : 0.03) };
  }
  if (g === "wrap") {
    // a short wrap jacket: one front over the other, a dark band along the edge, a cloth sash
    const e = x * s - lapEdge(y) * 1.05,
      open = front && y > 0.2 && Math.abs(x) < (y - 0.2) * 0.42;
    if (y < 0.045) return { r: t + 0.014, c: wound("second", a, y, 0.024) };
    if (open) return { r: 0.002, c: "under" };
    if (front && Math.abs(e) < 0.014) return { r: t + 0.01, c: "secondG" };
    if (front && e > 0 && y > 0.2 && Math.abs(x) < 0.02 + (y - 0.2) * 0.42) return { r: t + 0.008, c: "secondG" };
    const fold = !o.make && Math.abs(((a * 3 + y * 12) % 2) - 1) > 0.86;
    return { r: t + (front && e < 0 ? 0.007 : 0), c: fold ? "topG" : cloth("top", x, y, z, y < 0.12 ? 0.12 : 0.02) };
  }
  if (g === "jacket") {
    // a short work jacket worn open over a pale shirt; a flat dark band along its edges
    const gap = 0.034 + Math.max(0, y - 0.1) * 0.06,
      ax = Math.abs(x);
    if (front && ax < gap) return { r: 0.003, c: y < 0.02 ? "hide" : cloth("under", x, y, z, 0.05) };
    if (front && ax < gap + 0.02) return { r: t + 0.005, c: "topG" };
    if (y > 0.262 && y < 0.278) return { r: t, c: "topG" };
    if (front && ax > 0.085 && ax < 0.14 && y > 0.13 && y < 0.2) return { r: t + 0.006, c: y > 0.182 ? "topL" : ax < 0.095 || ax > 0.13 || y < 0.14 ? "topG" : "topS" }; // chest pockets
    const fold = !o.make && Math.sin(a * 5 + y * 21) > 0.82 && y < 0.16;
    return { r: t, c: fold ? "topG" : cloth("top", x, y, z, y < 0.1 ? 0.12 : 0.03) };
  }
  if (g === "apron") {
    // a heavy work apron over a jersey: a bib, two straps over the shoulders, a loop with something in it
    const bib = front && Math.abs(x) < prof([[0, 0.13], [0.16, 0.1], [0.22, 0.085]], y) && y < 0.225; // prettier-ignore
    if (bib) return { r: t + 0.012, c: y > 0.205 ? "hideL" : Math.abs(x) > prof([[0, 0.116], [0.16, 0.086], [0.22, 0.071]], y) ? "hideD" : "hide" }; // prettier-ignore
    if (Math.abs(Math.abs(x) - 0.072) < 0.014 && y > 0.05) return { r: t + 0.01, c: "hideD" };
    if (y < 0.03) return { r: t + 0.01, c: "hideD" };
    return { r: t, c: knit("top", a, y, 30) };
  }
  // a knitted jersey, thick at its hem, with a patch
  if (y < 0.03) return { r: t + 0.007, c: knit("topS", a, y, 20) === "topS" ? "topG" : "topS" };
  const q = o.patch !== undefined && front && patchAt(x + 0.07 * s, y - 0.12, 0.045, 0.045);
  if (q) return { r: t + 0.002, c: q };
  return { r: t, c: knit("top", a, y, 30) };
}
function buildChest(m, o, C, k, w) {
  const M = makeOf(o),
    s = (M ? M.body : 0.0175) * k,
    T = M ? TRUNK_BIG : TRUNK,
    big = M ? M.trunk : 1,
    fem = o.fem ? 1 : 0,
    fat = M ? fatOf(o) : 0,
    paunch = fat > 0.3,
    belly = M ? 0 : (o.belly || 0) * 0.014,
    side = o.side || 1,
    neck = o.neck ?? (M ? 0.06 + fat * 0.016 : 0.046),
    H = y => prof(T.half, y) * big * w * (fem ? (M ? lerp(0.86, 0.95, smooth(clamp((y - 0.04) / 0.14, 0, 1))) : y < 0.12 ? 0.9 : 0.94) : 1) * (M && y > 0.08 ? lerp(1, o.broad ?? 1, clamp((y - 0.08) / 0.12, 0, 1)) : 1) + prof(GUT.side, y) * fat,
    F = y => prof(T.front, y) * big + prof(GUT.front, y) * fat + bump(y, 0.02, 0.09, belly),
    bulge = M ? Math.max(0, fat) : 0,
    R = M ? roundOf(k, 0, -0.03, 0.075 * bulge, 0, 0.2, 0.012 * bulge) : roundOf(k, 0, -0.1, -0.005, 0, 0.23, -0.005);
  // is there something round the neck at this point: a rolled collar, a scarf, a hood that hangs down. Its colour, or null
  const collar = (x, y, z, a) => {
    const r = Math.hypot(x, (z + 0.008) * 1.02) / (M ? 1.16 + fat * 0.17 : 1),
      up = 0.006 - Math.cos(a) * 0.024; // it stands higher behind than in front
    if (o.hood !== undefined && z < 0.02 && r > 0.06 && Math.hypot(r - 0.09, (y - 0.33 - up) * 0.62) < 0.036) return Math.sin(a * 8) > 0.7 ? "capD" : "cap"; // (a hood goes on down behind, over what's round the neck)
    if (o.scarf !== undefined) {
      // two turns of it, the upper one narrower, and an end that hangs down the chest
      for (const [h, rad, thick] of [[0.296, 0.092, 0.024], [0.326, 0.08, 0.022]]) if (Math.hypot(r - rad, y - h - up) < thick) return Math.sin(a * 9 + h * 200) > 0.55 ? "scarfG" : y - h - up < -0.01 ? "scarfS" : "scarf"; // prettier-ignore
      if (!o.bib && z > 0.05 && Math.abs(x - 0.045 * side - (0.3 - y) * 0.1) < 0.03 && y < 0.3 && y > 0.12) {
        const f = F(y) + 0.03;
        if (z < f && z > f - 0.03) return y < 0.14 ? (Math.round(x * 90) & 1 ? "scarfG" : null) : y < 0.17 && y > 0.155 ? "scarfD" : Math.abs(x - 0.045 * side - (0.3 - y) * 0.1) > 0.016 ? "scarfS" : "scarf"; // prettier-ignore
      }
    }
    if (o.top === "coat" || o.roll) {
      const n = o.roll ? "under" : "top";
      if (Math.hypot(r - 0.084, (y - 0.314 - up) * 0.8) < 0.034 && !(Math.abs(a) < 0.16 && y < 0.31)) return y - up > 0.33 ? n + "L" : y - up < 0.292 ? n + "D" : Math.sin(a * 7) > 0.8 ? n + "S" : n; // prettier-ignore
    }
    if (o.hoodDown !== undefined && z < 0.01 && Math.hypot(r - 0.09, (y - 0.315 - up) * 0.75) < 0.032 + bump(a * Math.sign(a), 3.1, 0.7, 0.016)) return Math.sin(a * 8) > 0.6 ? "capD" : "cap"; // prettier-ignore
    if (M && r * 1.16 < neck + 0.036 && r * 1.16 > neck - 0.012 && y > 0.27 && y < 0.327 + up && o.scarf === undefined && !(!o.bib && z > 0.03 && Math.abs(x) < (y - 0.29) * 0.7)) return shaded(o.top === "vest" || o.top === "wrap" || o.bib ? "under" : "top") && (y > 0.314 + up ? (o.top === "vest" || o.top === "wrap" || o.bib ? "underL" : "topL") : o.bib ? "underS" : y < 0.3 ? (o.top === "vest" || o.top === "wrap" ? "underG" : "topG") : o.top === "vest" || o.top === "wrap" || o.bib ? "underS" : "topS"); // prettier-ignore
    if (!M && r < neck + 0.02 && y > 0.285 && y < 0.318 + up) return o.top === "wrap" ? null : (o.top === "vest" ? "under" : "top") + (Math.round(a * 5) & 1 ? "S" : ""); // prettier-ignore
    return null;
  };
  // a cape over the shoulders (a warden's), or a shoulder cloth
  const cape = (x, y, z, a, half, f, b) => {
    if (o.cape === undefined) return null;
    const hem = 0.13 + Math.sin(a * 6) * 0.008 + (Math.abs(a) < 0.25 ? 0.03 : 0),
      flare = (M ? 0.05 : 0.03) + (0.3 - y) * (M ? 0.12 : 0.07) + (Math.sin(a * 9) > 0.3 ? 0.006 : 0);
    if (y < hem || !oval(x, z, half + flare + (M ? 0.026 : 0), (z > 0 ? f : b) + flare * (M && z > 0 ? 0.6 : 1), 2.4)) return null;
    if (y < hem + 0.018) return "secondG";
    if (Math.abs(a) < 0.07 && z > 0 && y < 0.29) return "secondG";
    return Math.sin(a * 9) > (M ? -0.6 : 0.3) ? (patchy(x, y, z) < 0.3 ? "secondS" : "second") : M ? "secondS" : "secondG";
  };
  const gx = M ? wholes(0.33 * k, s) : 14 * s,
    gz = M ? wholes(0.23 * k, s) : 10 * s,
    gf = M ? wholes((0.23 + Math.max(0, fat) * 0.14) * k, s) : gz;
  if (M) ((m.bend = CALM), (m.flat = [1, 1, lerp(0.68, 0.95, bulge)]));
  voxels(m, s, -gx, M ? -wholes(0.04 * k, s) : -4 * s, -gz, gx, M ? wholes(0.385 * k, s) : 22 * s, gf, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      ax = Math.abs(x);
    const co = collar(x, y, z, a);
    if (co) return co;
    if (o.nape && y > 0.325) return null; // (a neck of its own stands in the collar: buildNape)
    if (y > (o.bib ? 0.3 : 0.27) && oval(x, z + 0.008, neck, neck * 1.05, 2)) return (o.nape ? o.make === "own" && y > 0.312 && oval(x, z + 0.008, neck - 0.013, neck - 0.013, 2) : y > 0.325) ? (M ? "deep" : "dim") : Math.abs(a) < 0.5 && ax > 0.012 ? "skin2" : "skin";
    // the shoulders slope up into the neck
    const slope = M ? 0.334 - Math.max(0, ax - 0.06) * 0.1 - Math.max(0, ax - 0.11) * 0.12 - Math.max(0, ax - 0.15) * 0.45 + fat * (0.014 - Math.max(0, ax - 0.09) * 0.2) + (o.cape !== undefined ? 0.014 + clamp(ax - 0.08, 0, 0.12) * 0.34 : o.top === "coat" ? 0.012 : 0) : 0.35 - Math.max(0, ax - 0.045) * 0.27 - Math.max(0, ax - 0.16) * 0.35 + (o.cape !== undefined || o.top === "coat" ? 0.008 : 0),
      half = H(y),
      f = F(y) + fem * bump(y, 0.17, 0.055, 0.016) * (ax < 0.12 ? 1 : 0),
      b = prof(T.back, y) * big + prof(GUT.back, y) * fat;
    if (y > slope) return null;
    if (M && y < slope - 0.06 && y < 0.25 && oval(x, z, half - 0.05, (z > 0 ? f : b) - 0.05, 2.4)) return "top"; // (deep inside: nobody sees it)
    const cp = cape(x, y, z, a, half, f, b);
    if (cp) return grimed(M, cp, x, y, z);
    if (!oval(x, z, half + 0.036, (z > 0 ? f : b) + 0.036, 2.4)) return null;
    const g = covering(o, M ? x * 0.92 : x, paunch ? Math.max(y, 0.05) : y, z, a);
    if (o.stain && z > 0 && Math.hypot((x - 0.075) * 0.9, y - 0.03) < 0.05 + Math.sin(a * 23) * 0.009 + Math.sin(y * 90) * 0.008) g.c = "topS"; // oil, wiped there for years
    if (!oval(x, z, half + g.r * 0.7, (z > 0 ? f : b) + g.r, 2.4)) return null;
    if (o.strap && y > -0.03 && Math.abs(x * side * -1 - (y - 0.17) * 0.8) < 0.02 && z > 0) return "hide";
    if (o.strap && y > -0.03 && z < 0 && Math.abs(x * side * -1 - (y - 0.17) * 0.8) < 0.02) return "hide";
    return M && y < 0.23 && ax > half * 0.8 && Math.abs(z) < 0.085 ? shaded(g.c) : grimed(M, g.c, x, y, z); // (dark under the arms)
  }, C, R); // prettier-ignore
  if (o.top === "coat")
    for (const y of [0.05, 0.155, 0.205]) {
      // the toggles: a bone peg in a loop of cord, on the edge of the flap
      const x = lapEdge(y) * side,
        z = Math.sqrt(Math.max(0, 1 - (x / (H(y) + 0.02)) ** 2)) * (F(y) + 0.03) + 0.002;
      bit(m, (x - 0.004 * side) * k, y * k, z * k, 0.042 * k, 0.01 * k, 0.012 * k, C.bone, [0, x * 4, 0.12]);
      bit(m, (x - 0.026 * side) * k, y * k, (z - 0.002) * k, 0.026 * k, 0.006 * k, 0.008 * k, C.hideD, [0, x * 4, 0]);
    }
  if (o.strap) {
    // a flat case on its strap, at the hip
    const x = (H(-0.02) + 0.028) * side;
    bit(m, x * k, -0.03 * k, 0.012 * k, 0.034 * k, 0.12 * k, 0.15 * k, C.hide, [0, 0, 0.06 * side]);
    bit(m, (x + 0.014 * side) * k, 0.004 * k, 0.012 * k, 0.012 * k, 0.05 * k, 0.154 * k, C.hideL, [0, 0, 0.06 * side]);
    bit(m, (x + 0.021 * side) * k, -0.02 * k, 0.012 * k, 0.006 * k, 0.018 * k, 0.018 * k, C.metal, [0, 0, 0.06 * side]);
  }
  if (o.goggles) for (const s2 of [-1, 1]) bit(m, 0.024 * s2 * k, 0.262 * k, (F(0.262) + 0.03) * k, 0.036 * k, 0.026 * k, 0.018 * k, C.metalD, [-0.5, 0, 0]);
}
function buildPelvis(m, o, C, k, w) {
  const M = makeOf(o),
    s = (M ? M.body : 0.0185) * k,
    hip = M ? M.hip : 1,
    g = o.top || "jersey",
    long = g === "coat",
    hem0 = { jacket: -0.03, coat: -0.1, wrap: -0.075, overall: 0.06, vest: 0.02, jersey: 0.035, apron: 0.05 }[g],
    hem = M && fatOf(o) > 0.3 ? Math.min(hem0, -0.008) : hem0,
    fat = M ? fatOf(o) : 0,
    paunch = fat > 0.3, // (the belly hangs over the belt)
    side = o.side || 1,
    R = M ? roundOf(k, 0, paunch ? 0.03 : -0.12, 0.075 * Math.max(0, fat), 0, paunch ? 0.09 : 0.2, 0.075 * Math.max(0, fat)) : roundOf(k, 0, -0.12, 0, 0, 0.2, 0);
  const gx = M ? wholes(0.29 * k, s) : 12 * s,
    gz = M ? wholes(0.2 * k, s) : 9 * s,
    gf = M ? wholes((0.18 + Math.max(0, fat) * 0.17) * k, s) : gz;
  if (M) ((m.bend = CALM), (m.flat = [1, 1, lerp(0.72, 0.95, Math.max(0, fat))]));
  const HALF = M ? [[-0.1, 0.13], [-0.02, 0.148], [0.06, 0.154], [0.1, 0.14], [0.17, 0.12]] : [[-0.1, 0.13], [-0.02, 0.152], [0.06, 0.15], [0.12, 0.13], [0.17, 0.13]],
    DEEP = M ? [[-0.1, 0.092], [0, 0.108], [0.09, 0.1], [0.17, 0.08]] : [[-0.1, 0.08], [0, 0.1], [0.1, 0.086], [0.17, 0.084]]; // prettier-ignore
  const tuck = y => 0.018 * smooth(clamp((y - 0.07) / 0.03, 0, 1)); // (up there it lies under the chest, and must not come through it)
  voxels(m, s, -gx, -wholes(M ? 0.09 * k : 5 * s, s), -gz, gx, M ? wholes(0.165 * k, s) : 9 * s, gf, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      half = prof(HALF, y) * hip * (w * 0.8 + 0.2) * (o.fem ? (M ? 1.07 : 1.03) : 1) + prof(GUT.side, y - 0.12) * fat - (M && !paunch ? tuck(y) : 0), // prettier-ignore
      deep = prof(DEEP, y) * hip + (M ? prof(z > 0 ? GUT.front : GUT.back, y - 0.12) * fat : z > 0 ? (o.belly || 0) * 0.01 : 0) - (M && !paunch ? tuck(y) : 0); // prettier-ignore
    const low = paunch ? (z > 0 ? -0.05 + x * x * 2.1 : 0) : hem; // the lower edge of the belly: it hangs deepest in the middle
    if (M && oval(x, z, half - 0.05, deep - 0.05, 2.4)) return "legG"; // (deep inside)
    if (paunch && y > low) {
      const g = covering(o, x * 0.92, 0.055, z, a);
      if (!oval(x, z, half + g.r * 0.7, deep + g.r, 2.4)) return null;
      return y < low + 0.02 || (y < 0.1 && Math.abs(x) > half * 0.8 && Math.abs(z) < 0.085) ? shaded(g.c) : grimed(M, g.c, x, y, z); // (dark where it folds under)
    }
    if (y > hem) {
      // the skirt of the coat, the hem of a jacket: standing out more as it goes down, in folds
      const fold = Math.sin(a * 8 + 0.6),
        r = (THICK[g] ?? 0.006) + (long || g === "wrap" ? (0.12 - y) * 0.09 : 0) + fold * 0.004;
      if (oval(x, z, half + r, deep + r, 2.4)) {
        if (g === "jacket" && z > 0.03 && Math.abs(x) < 0.036) return y > 0.09 ? "hide" : cloth("under", x, y, z);
        if (y > 0.125 && g === "jacket") return "topS";
        if (y > 0.125) return g === "vest" || g === "jersey" ? "topG" : g === "wrap" ? "secondG" : "hide";
        if (y < hem + 0.02 && g !== "overall") return "topG";
        const e = x * side - lerp(0.1, 0.13, (0.1 - y) / 0.2);
        if (long && z > 0 && Math.abs(e) < 0.012) return "topL";
        if (g === "jersey" || g === "vest") return knit(g === "vest" ? "under" : "top", a, y);
        return fold < -0.82 ? (M ? "topS" : "topG") : fold > 0.9 && !M ? "topL" : grimed(M, cloth("top", x, y, z, 0.1), x, y, z);
      }
      return null;
    }
    if (!oval(x, z, half, deep + (M && z < 0 && !paunch ? bump(y, -0.06, 0.1, 0.016) * clamp(1.3 - Math.abs(Math.abs(x) - 0.075) * 9, 0, 1) : 0), 2.5)) return null;
    const L = g === "overall" ? "top" : "leg";
    if (y > Math.min(low, hem) - 0.032 && (g !== "overall" || o.bib)) return "hide"; // the belt
    if (y < -0.03 && Math.abs(x) < 0.015) return L + (M && z < 0 ? "S" : "D");
    return M && y < -0.03 && Math.abs(x) < 0.05 && z > -0.03 ? L + "G" : M && z < 0 && y < 0 && Math.abs(x) < 0.03 ? L + "S" : grimed(M, cloth(L, x, y, z, 0.06), x, y, z);
  }, C, R); // prettier-ignore
  // what hangs at the belt
  const B = paunch ? -0.03 : 0.1,
    round = 0.152 * hip * (w * 0.8 + 0.2) + 0.035 * fat + 0.012,
    ahead = 0.112 * hip + 0.012;
  if (o.keys) {
    const x = -0.105 * side,
      z = paunch ? ahead * 0.86 : M ? 0.095 * hip * 1.2 : 0.095;
    bit(m, x * k, (B - 0.03) * k, z * k, 0.03 * k, 0.006 * k, 0.007 * k, C.metal, [0, -0.6 * side, 0.1]);
    for (let i = 0; i < 4; i++) bit(m, (x + (i - 1.5) * 0.0075) * k, (B - 0.062 - (i % 2) * 0.008) * k, (z + 0.002 * i) * k, 0.006 * k, 0.05 * k, 0.005 * k, i % 2 ? C.metalD : C.metal, [0, 0, (i - 1.5) * 0.12]); // prettier-ignore
  }
  if (o.cells)
    for (let i = 0; i < o.cells; i++) {
      // loops with a spent or a full cell in each
      const u = (0.25 + i * 0.24) * side,
        x = Math.sin(u) * (paunch ? round / w : M ? 0.19 : 0.172) * w,
        z = paunch ? Math.cos(u) * ahead : Math.cos(u) * (M ? 0.139 * hip : 0.126) + (M ? 0 : (o.belly || 0) * 0.008);
      bit(m, x * k, (B - 0.004) * k, z * k, 0.02 * k, 0.034 * k, 0.014 * k, C.hideL, [0, u, 0]);
      bit(m, x * k, (B + 0.004) * k, (z + 0.002) * k, 0.012 * k, 0.054 * k, 0.012 * k, i % 3 === 1 ? C.metalD : C.cell, [0, u, 0]);
    }
  if (o.tools)
    for (let i = 0; i < 3; i++) {
      const u = -(0.5 + i * 0.32) * side,
        x = Math.sin(u) * (paunch ? round / w : M ? 0.186 : 0.166) * w,
        z = Math.cos(u) * (paunch ? ahead : M ? 0.136 : 0.112);
      bit(m, x * k, (B - 0.045) * k, z * k, 0.013 * k, (0.1 - i * 0.015) * k, 0.012 * k, i === 1 ? C.hideL : C.metalD, [0, u, 0.05 * i]);
      bit(m, x * k, (B - 0.01) * k, z * k, 0.026 * k, 0.02 * k, 0.018 * k, C.hide, [0, u, 0]);
    }
}

// a long coat's skirt, in the hips' own frame but upright. part 0 the front, its flap crossed over, 1 the back, 2 and 3 the gussets at the
// sides: a wedge as long at each height as it is deep under the top (12 leans front and back and stretches the wedges between them)
function buildSkirt(m, o, C, k, w, part) {
  const s = 0.0175 * k,
    side = o.side || 1,
    top = SKIRT[0],
    bot = SKIRT[1],
    fat = Math.max(0, fatOf(o)),
    wider = (0.6 + w * 0.4) * (1 + fat * 0.22),
    R = roundOf(k, 0, 0, -0.005, 0, -0.6, -0.005),
    j0 = Math.floor(bot / 0.0175),
    j1 = Math.ceil(top / 0.0175);
  const cut = (x, y, z, t) => {
    const fold = Math.sin(Math.atan2(x, z) * 7 + 0.6 + t * 0.8);
    if (y < bot + 0.022) return "topG";
    if (t > 0.7 && patchy(x, y, z) < 0.25) return "topS"; // years of wet decks
    return fold < -0.8 ? "topS" : cloth("top", x, y, z, 0.05 + t * 0.12);
  };
  if (part > 1) {
    const way = part === 2 ? 1 : -1;
    voxels(m, s, -15 * s, j0 * s, 0, 15 * s, j1 * s, 30 * s, (X, Y, Z) => {
      const x = X / k,
        y = Y / k,
        z = Z / k,
        t = clamp((top - y) / (top - bot), 0, 1),
        half = lerp(0.182, 0.208, t) * wider - 0.004;
      if (y > top || y < bot || z > top - y || x * way > half || x * way < half - 0.02) return null;
      return cut(x, y, z * 0.6, t);
    }, C, R); // prettier-ignore
    return;
  }
  voxels(m, s, -15 * s, j0 * s, -10 * s, 15 * s, j1 * s, 10 * s, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k + 0.005,
      t = clamp((top - y) / (top - bot), 0, 1),
      half = lerp(0.182, 0.208, t) * wider,
      deep = lerp(0.112, 0.128, t) + fat * 0.04;
    if (y > top || y < bot || (part ? z > 0.012 : z < -0.012) || !oval(x, z, half, deep, 2.8) || oval(x, z, half - 0.02, deep - 0.02, 2.8)) return null; // prettier-ignore
    const e = x * side - lerp(0.035, 0.07, t);
    if (part === 0 && z > 0 && y > bot + 0.022) {
      if (Math.abs(e) < 0.011) return "topL"; // the edge of the flap comes down here
      if (e > 0.011 && e < 0.03) return "topD";
    }
    return cut(x, y, z, t);
  }, C, R); // prettier-ignore
}

// a cloak from the shoulders down: three lengths of cloth that hang from each other (12b swings them), open in front. Each in its own frame:
// zero on the body's axis at its top, y up. The top of it, over the shoulders, is the `cape` of the chest
const CLOAK = [
  { long: 0.36, half: [0.2, 0.198], deep: [0.15, 0.158], open: 1.95 },
  { long: 0.36, half: [0.206, 0.228], deep: [0.166, 0.196], open: 1.5 },
  { long: 0.3, half: [0.236, 0.254], deep: [0.204, 0.222], open: 1.42 },
];
function buildCloak(m, o, C, k, w, part) {
  const Q = CLOAK[part],
    s = 0.0215 * k,
    gx = wholes(0.29 * k, s),
    gz = wholes(0.26 * k, s),
    broad = (0.6 + w * 0.4) * (o.broad ?? 1) * 0.5 + 0.5,
    R = roundOf(k, 0, 0.1, -0.02, 0, -Q.long - 0.1, -0.02);
  m.bend = CALM;
  voxels(m, s, -gx, -wholes((Q.long + 0.03) * k, s), -gz, gx, wholes(0.02 * k, s), wholes(0.06 * k, s), (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      t = clamp(-y / Q.long, 0, 1),
      all = (part + t) / 3,
      fold = Math.sin(a * 8.5 + 0.7) * (0.002 + all * 0.009),
      h = lerp(Q.half[0], Q.half[1], t) * broad + fold,
      d = lerp(Q.deep[0], Q.deep[1], t) + fold;
    if (Math.abs(a) < Q.open || y < -Q.long - 0.02 + (part === 2 ? scatter(Math.floor(a * 7) + 40, 3) * 0.03 : 0) || !oval(x, z, h, d, 2.3) || oval(x, z, h - 0.024, d - 0.024, 2.3)) return null; // prettier-ignore
    if (part === 2 && t > 0.93) return "secondG"; // (the hem is dark with years of wet decks)
    if (Math.abs(a) < Q.open + 0.09) return "secondS";
    return Math.sin(a * 8.5 + 0.7) < -0.72 ? "secondS" : cloth("second", x, y, z, part === 2 ? t * 0.35 : 0);
  }, C, R); // prettier-ignore
}

// ---------- the head ----------
// faces differ: jaw and chin (half widths), cheeks, nose [width, length, how far out], brow
const JAWS = { round: [0.036, 0.06], square: [0.044, 0.068], pointed: [0.024, 0.053], strong: [0.042, 0.065], long: [0.03, 0.055] };
const NOSES = { small: [0.017, 0.036, 0.112], straight: [0.018, 0.044, 0.118], broad: [0.026, 0.04, 0.115], hooked: [0.019, 0.05, 0.124], broken: [0.022, 0.046, 0.117] }; // prettier-ignore
function buildHead(m, o, C, k) {
  const M = makeOf(o),
    s = (M ? (M.headVox / 1.75) * (o.h || 1.74) : 0.014 * k),
    st = o.style || "short",
    [chin, jaw] = JAWS[o.chin || "square"].map(v => v * (o.make && o.fem ? 0.93 : 1)), // (a woman's jaw is finer)
    wide = o.wide ?? 1,
    gaunt = o.gaunt ?? 0,
    old = o.old ? 1 : 0,
    long = o.chin === "long" ? -0.006 : 0,
    fat = M ? fatOf(o) : 0,
    jowl = Math.max(0, fat) * 0.014 + (M ? old * 0.004 : 0),
    R = roundOf(k, 0, 0.085, -0.008, 0, 0.165, -0.012);
  // the bare skull at height y: half width, front and back
  const W = [[0.012, chin + jowl * 1.5], [0.03, chin + 0.012 + jowl * 1.5], [0.055, jaw + jowl], [0.085, 0.071 - gaunt * 0.005 + jowl * 0.7], [0.1, 0.0755 + jowl * 0.35], [0.135, 0.073], [0.18, 0.079], [0.212, 0.071], [0.235, 0.052], [0.25, 0.026]], // prettier-ignore
    F = [[0.012, 0.074], [0.03, 0.084], [0.06, 0.083], [0.1, 0.086], [0.16, 0.09], [0.195, 0.082], [0.225, 0.06], [0.25, 0.02]], // prettier-ignore
    B = [[0.012, -0.03], [0.035, 0.0], [0.055, 0.04], [0.085, 0.078], [0.125, 0.097], [0.17, 0.102], [0.21, 0.088], [0.235, 0.062], [0.25, 0.03]]; // prettier-ignore
  const skull = (x, y, z, n) => {
    if (y < 0.012 + long - n || y > 0.25 + n) return false;
    // (what lies on the skull, `n` thick, goes up over it as a dome)
    const up = clamp((y - 0.15) / (0.1 + n), 0, 1),
      c = clamp(y > 0.15 ? 0.15 + up * 0.1 : y, 0.012, 0.249);
    n *= 1 - up * up * 0.6;
    if (z < 0 && prof(B, c) <= 0.001 && n === 0) return false;
    return oval(x, z, prof(W, c) * wide + n, (z > 0 ? prof(F, c) : Math.max(0.01, prof(B, c))) + n, z > 0 ? 2.9 : 2.3);
  };
  // hair in strands: they run from the crown, each its own length and shade
  const strand = (x, z) => Math.floor((Math.atan2(x, z + 0.01) + Math.PI) * 5.1);
  const shade = (x, y, z) => ["hair", "hairD", "hair", "hairL", "hair", "hairD"][(strand(x, z) * 5 + (y < 0.15 ? 1 : 0)) % 6];
  const ragged = (x, z) => (scatter(strand(x, z), 7) - 0.5) * 0.026;
  // how low the hair comes, by the way round: high on the brow, down before the ears, low in the neck
  const line = (x, z) => {
    const a = Math.abs(Math.atan2(x, z));
    return prof([[0, 0.198], [0.5, 0.192], [0.85, 0.165], [1.25, 0.128], [1.6, 0.13], [2, 0.09], [3.15, 0.062]], a) + ragged(x, z) * 0.6; // prettier-ignore
  };
  const capped = o.hat !== undefined;
  // (a heavy make has no brow of voxels: its brows are two thin bars, below)
  if (M) m.bend = Math.min(0.75, M.bend + 0.2);
  const gx = M ? wholes(0.12 * k, s) : 9 * s,
    gb = M ? wholes(0.15 * k, s) : 11 * s,
    gy = M ? wholes(0.285 * k, s) : 21 * s;
  voxels(m, s, -gx, M ? -wholes((o.beard === "long" ? 0.06 : 0.03) * k, s) : 0, -gb, gx, gy, gx, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      ax = Math.abs(x),
      a = Math.atan2(x, z);
    if (M && o.beard && y < 0.09 && !skull(x, y, z, 0)) {
      // a beard: thick on the chin and along the jaw, open round the mouth; a long one falls on the chest in front
      const longer = o.beard === "long",
        end = (longer ? -0.05 : 0.0) + ragged(x, z) * 0.5 + ax * (longer ? 0.7 : 0.25);
      if (y > end && z > (y < 0.012 ? 0.035 : -0.028) && skull(x, clamp(y, 0.03, 0.1), z, y < 0.05 && ax < 0.05 ? 0.021 : 0.0165)) if (!(ax < 0.031 && y > 0.036 && y < 0.071)) return y > 0.071 && ax < 0.05 && ax > 0.03 ? null : (strand(x, z) * 5) % 3 === 0 ? "hairD" : "hair"; // prettier-ignore
    }
    // under the skull, the top of the neck goes with the head
    if (fat > 0.25 && !o.nape && y < 0.03 && y > -0.028 && !skull(x, y, z, 0) && oval(x, z - 0.012, 0.05 + fat * 0.022, 0.052 + fat * 0.022, 2.3)) return y > 0.004 ? "dim" : "skin2"; // a second chin
    if (o.nape && y < 0.05 && !skull(x, y, z, 0)) return null; // (its neck is a part of its own: buildNape)
    if (y < 0.05 && !skull(x, y, z, 0)) return M ? (oval(x, z + 0.012, 0.054, 0.056, 2) ? "deep" : null) : oval(x, z + 0.012, 0.044, 0.046, 2) ? "dim" : null;
    if (capped) {
      // a knitted cap, its edge turned up; or a cloth bound round the head
      const low = o.hat === "bound" ? prof([[0, 0.182], [1.2, 0.165], [2, 0.12], [3.15, 0.1]], Math.abs(a)) : prof([[0, 0.176], [1.3, 0.146], [3.15, 0.12]], Math.abs(a)); // prettier-ignore
      if (M && y > low && skull(x, y, z, 0)) return Math.round(a * 8) & 1 ? "cap" : "capD";
      if (y > low && !skull(x, y, z, 0)) {
        const edge = y < low + 0.034;
        if (o.hat === "bound") {
          if (skull(x, y, z, 0.013 + (edge ? 0.004 : 0))) return Math.sin(y * 260 + x * 60) > 0.35 ? "capD" : "cap";
          if (z < -0.09 && ax < 0.026 && y < 0.17 && y > 0.03 && z > -0.13) return ax < 0.007 ? "capD" : "cap";
        } else if (skull(x, y - (y > 0.2 ? 0.012 : 0), z, edge ? 0.018 : 0.012)) return edge ? (y < low + 0.01 ? "capD" : Math.round(a * 8) & 1 ? "capL" : "cap") : Math.round(a * 8) & 1 ? "cap" : "capD"; // prettier-ignore
      }
    }
    if (o.hood !== undefined && y > 0.0) {
      // a hood: a deep edge round the face, loose over the ears, a soft point behind
      const n = 0.025 + smooth(clamp((z - 0.0) / 0.06, 0, 1)) * 0.02 + smooth(clamp((-z - 0.02) / 0.07, 0, 1)) * smooth(clamp((y - 0.13) / 0.06, 0, 1)) * 0.026 + (y < 0.09 ? (0.09 - y) * 0.22 : 0); // prettier-ignore
      if (skull(x, Math.max(y, 0.055), z, n) && !skull(x, y, z, 0.004) && !(z > 0.02 && ax < 0.066 + (y < 0.1 ? (0.1 - y) * 0.15 : 0) && y < 0.189)) {
        if (z > 0.02 && ax < 0.08 && y < 0.205) return "capD"; // (in its own shade)
        return patchy(x, y, z) < 0.24 || Math.abs(Math.sin(y * 34 + z * 26)) < 0.12 ? "capD" : "cap";
      }
    }
    if (skull(x, y, z, 0)) {
      const front = z > 0.055,
        fz = prof(F, y);
      if (front && M) {
        if (y > 0.126 && y < 0.146 && ax > 0.021 && ax < 0.047 && z > fz - 0.02) return z > fz - 0.01 ? null : "skin2"; // the eyes lie in
        if (y > 0.106 && y <= 0.122 && ax > 0.014 && ax < 0.05) return old && y < 0.114 ? "dim" : "skin2";
        if (y > 0.034 && y < 0.046 && ax < 0.03) return "lip"; // the lower lip
      } else if (front) {
        if (y > 0.112 && y < 0.14 && ax > 0.014 && ax < 0.056 && z > fz - 0.024) return z > fz - 0.012 ? null : "dim"; // the eyes lie in
        if (y > 0.098 && y <= 0.112 && ax > 0.014 && ax < 0.05) return old ? "dim" : "skin2"; // under them
        if (y > 0.14 && y < 0.154 && ax < 0.056) return ax > 0.012 && o.brow !== "none" ? "brow" : "skin2";
        if (y > 0.042 && y < 0.07 && ax < 0.03) return y > 0.056 ? "skin2" : "lip"; // the lips, round the mouth itself
        if (o.mark2 === "scar" && x > 0.02 && x < 0.034 && y > 0.07 && y < 0.18) return "lip";
      }
      if (M && o.beard && y < 0.085 && z > -0.02 && !(ax < 0.031 && y > 0.034)) return "hairD";
      if (o.stubble && y < 0.084 && z > -0.02 && !(ax < 0.03 && y > 0.042 && y < 0.07 && front)) return scatter(x * 71 + 50, y * 71, z * 71 + 50) < o.stubble ? "stub" : y < 0.028 ? "dim" : "skin2"; // prettier-ignore
      const hairy = st !== "bald" && st !== "monk" && st !== "buzz";
      if (typeof HAIRS !== "undefined" && HAIRS[st] && HAIRS[st].scalp && y > line(x, z) + 0.004) return HAIRS[st].scalp(x, y, z); // (more hair: 36-who)
      if (hairy && y > line(x, z) + 0.004) return "hairD";
      if (st === "monk" && y > line(x, z) && y < 0.17 && z < 0.03) return "hairD";
      if (st === "buzz" && y > line(x, z)) return "stub";
      if (M && old && y > 0.19 && scatter(x * 71 + 50, y * 71, z * 71 + 53) < 0.07) return "spot"; // the spots of age
      if (M && old && front && ax < 0.045 && (Math.abs(y - 0.176) < 0.0075 || (fat > 0.3 && Math.abs(y - 0.206) < 0.0075))) return "dim"; // creases across the brow
      if (y < 0.026) return "dim";
      if (z > 0.02 && y > 0.084 && y < 0.1 && ax > 0.034) return M ? "skin" : old ? "red" : "skinL"; // cheekbones
      if (z > 0.0 && z < 0.07 && y > 0.048 && y < 0.084 && ax > 0.046) return gaunt > 0.4 ? "dim" : "skin2"; // the hollow under them
      if (old && front && ax > 0.028 && ax < 0.046 && y > 0.04 && y < 0.088) return "dim"; // the years, from the nose down past the mouth
      if (old && front && y > 0.168 && y < 0.182 && ax < 0.05) return "skin2"; // and across the brow
      if (z > 0.03 && y > 0.12 && y < 0.17 && ax > 0.06) return "skin2"; // the temples
      return patchy(x * 2, y * 2, z * 2) < 0.2 + old * 0.1 ? "skin2" : "skin";
    }
    // brow ridge
    if (M && y > 0.122 && y < 0.17 && ax < 0.062 && z > 0.05) return null;
    if (y > 0.14 && y < 0.154 && ax < 0.054 && ax > 0.0 && z > 0.05 && z < prof(F, y) + (o.brow === "thin" ? 0.006 : 0.012)) return ax > 0.012 && o.brow !== "none" ? "brow" : "skin2"; // prettier-ignore
    // a beard
    if (!M && o.beard && y < 0.088 && z > -0.03 && skull(x, Math.max(y, 0.02), z, 0.014) && y > (o.beard === "long" ? -0.02 : 0.0) && !(ax < 0.026 && y > 0.046 && y < 0.066)) return y > 0.072 && ax < 0.045 && ax > 0.02 ? null : shade(x, y, z); // prettier-ignore
    if (capped || o.hood !== undefined) {
      // what comes out from under it
      if (st !== "bald" && st !== "monk" && z < 0.02 && y > 0.05 + ragged(x, z) && y < 0.15 && skull(x, y, z, 0.01)) return shade(x, y, z);
      return null;
    }
    if (st === "bald" || st === "buzz") return null;
    const low = line(x, z),
      thick = 0.014 + ragged(x, z) * 0.25;
    if (typeof HAIRS !== "undefined" && HAIRS[st]) return HAIRS[st].at(x, y, z, low, skull, shade, ragged(x, z));
    if (st === "monk") return y > low - 0.01 && y < 0.172 + ragged(x, z) && z < (M ? 0.012 : 0.025) && skull(x, y, z, M ? thick * 0.62 : thick) ? shade(x, y, z) : null;
    if (st === "afro") return y > low - 0.01 && skull(x, y, z, 0.034 + scatter(x * 60 + 50, y * 60, z * 60 + 50) * 0.016) && !(z > 0.06 && y < 0.2) ? (scatter(x * 71 + 50, y * 71, z * 71 + 50) < 0.35 ? "hairD" : "hair") : null; // prettier-ignore
    if (st === "bun" && Math.hypot(x, (y - 0.19) * 1.1, z + 0.128) < 0.042) return (Math.floor(Math.atan2(x, y - 0.19) * 3) & 1) ? "hairD" : "hair"; // prettier-ignore
    if (st === "ponytail" || st === "tail") {
      if (Math.hypot(x, y - 0.165, z + 0.115) < 0.03) return "hairD";
      if (Math.abs(x + (0.15 - y) * 0.12) < 0.024 - (0.12 - y) * 0.06 && y > 0.02 && y < 0.165 && z < -0.1 && z > -0.142 + (0.16 - y) * 0.1) return Math.round(x * 71) & 1 ? "hair" : "hairD"; // prettier-ignore
    }
    if (st === "long" && z < 0.045 && y > 0.0 + ragged(x, z) && y < 0.17 && skull(x, Math.max(y, 0.1), z, 0.018 + (0.12 - y) * 0.05) && (ax > 0.058 || z < -0.05)) return shade(x, y, z); // prettier-ignore
    if (st === "short" && y > 0.205 && z > 0.02) return skull(x, y, z, 0.02 + ragged(x, z) * 0.6) ? shade(x, y, z) : null;
    return y > low && skull(x, y, z, thick + (st === "bob" ? 0.008 : 0)) ? shade(x, y, z) : null;
  }, C, R); // prettier-ignore
  if (M && o.brow !== "none")
    for (const e of [-1, 1]) {
      // brows: a thin bar each, a finger above the eye; an old one's are bushy
      const h = o.browH ?? (old ? 0.0125 : o.brow === "thin" || o.fem ? 0.0055 : 0.0085),
        x = 0.0345 * e * wide;
      bit(m, x * k, (0.1555 + (old ? 0.001 : 0)) * k, 0.0855 * k, (o.fem ? 0.031 : 0.036) * k, h * k, (old ? 0.021 : 0.014) * k, C.brow, [0, e * 0.2, -e * (old ? 0.2 : 0.1)]);
      if (!old) continue;
      bit(m, (x + 0.01 * e) * k, 0.151 * k, 0.087 * k, 0.014 * k, 0.012 * k, 0.018 * k, C.brow, [0, e * 0.25, 0]);
      bit(m, x * k, 0.1435 * k, 0.083 * k, 0.032 * k, 0.0065 * k, 0.018 * k, C.skin2, [0, e * 0.16, -e * 0.14]); // a heavy lid
      bit(m, x * k, 0.1215 * k, 0.083 * k, 0.027 * k, 0.0085 * k, 0.014 * k, C.red, [0, e * 0.16, e * 0.1]); // and a bag under the eye
    }
  // the nose: a bridge that comes out from between the eyes, a tip, two nostrils
  const [nw, nl, no] = NOSES[o.nose || "straight"],
    top = 0.134,
    low = top - nl - 0.004,
    lean = Math.atan2(no - 0.092, nl),
    bent = o.nose === "broken" ? 0.12 : 0,
    N = o.old || o.red ? C.red : C.skin;
  bit(m, bent * 0.02 * k, ((top + low) / 2) * k, ((no + 0.086) / 2 - 0.006) * k, nw * 0.72 * k, (nl + 0.012) * k, 0.022 * k, C.skinL, [-lean, 0, bent]);
  bit(m, bent * 0.05 * k, (low + 0.005) * k, (no - 0.012) * k, nw * k, 0.016 * k, 0.022 * k, N, [-0.2, 0, 0]);
  bit(m, bent * 0.05 * k, (low + 0.001) * k, 0.09 * k, nw * 1.65 * k, 0.012 * k, 0.018 * k, C.skin2);
  bit(m, bent * 0.05 * k, (low - 0.0055) * k, 0.092 * k, nw * 1.1 * k, 0.003 * k, 0.014 * k, C.deep);
  if (o.marks) whoMarks(m, o, C, k); // (scars and freckles: 36-who)
  // ears
  if (o.hood === undefined && !(o.style === "long"))
    for (const e of [-1, 1]) {
      const x = (0.0755 * wide + 0.004) * e;
      const big = M && old ? 1.3 : 1;
      if (M && capped) {
        bit(m, x * k, 0.1 * k, -0.008 * k, 0.014 * k, 0.036 * k, 0.026 * k, C.skin2, [0.12, 0.2 * e, 0]); // (only the lobes, under a cap)
        continue;
      }
      bit(m, x * k, 0.122 * k, -0.008 * k, 0.012 * big * k, 0.046 * big * k, 0.026 * big * k, C.skin2, [0.18, 0.35 * e, 0.08 * e]);
      bit(m, (x + 0.0045 * e) * k, 0.121 * k, -0.005 * k, 0.008 * big * k, 0.026 * big * k, 0.013 * big * k, C.dim, [0.18, 0.35 * e, 0.08 * e]);
    }
}
// a neck of its own, for a look with `nape` (how much longer than a heavy make's it is: you from outside, 37): from inside the skull (y 0) down
// into the collar. It leans with the head, so neither the chin nor the hair ever leaves it
function buildNape(m, o, C, k) {
  const s = makeOf(o).body * 0.8 * k,
    r = (0.049 + fatOf(o) * 0.014) * k,
    g = wholes(0.075 * k, s);
  voxels(m, s, -g, -wholes((0.13 + o.nape) * k, s), -g, g, 0, g, (x, y, z) => (oval(x, z, r, r * 1.04, 2) ? (z > 0.02 * k && Math.abs(x) > 0.016 * k ? "skin2" : "skin") : null), C, roundOf(k, 0, -0.2, 0, 0, 0, 0)); // prettier-ignore
}
// the mouth: a thin dark line of its own, so it can open while they speak, between the lips of the head
function buildMouth(m, o, C, k) {
  const half = (o.mw ?? (o.make ? 0.026 : 0.021)) * k;
  if (o.make) return void m.box(-half, -0.0045 * k, -0.03 * k, half, 0.0045 * k, -0.0065 * k, C.mouth[0], { kind: "skin", solid: false, rim: 0 });
  m.box(-half, -0.0032 * k, -0.03 * k, half, 0.0032 * k, -0.0125 * k, C.mouth[0], { kind: "skin", solid: false, rim: 0 });
}
// the eyes: dark shapes set into the face, no white in them, and one small light that moves with the look. Four cuts, so faces differ
const EYECUTS = [[0.026, 0.021, 0], [0.029, 0.018, 0.05], [0.022, 0.024, 0], [0.029, 0.016, 0]]; // width, height, slant
function buildEyes(m, C, k) {
  const o = C.o;
  if (o.make) {
    if (o.eyeCut) {
      const [w, h, slant, up] = o.eyeCut; // (an eye chosen for a face: width, height, slant, how high)
      for (const s of [-1, 1]) bit(m, s * 0.0335 * k, up * k, -0.0125 * k, w * k, h * k, 0.012 * k, C.iris, [0, s * 0.12, -s * slant]);
      return;
    }
    // a heavy make: a flat dark block right under the brow, nothing in it (12 moves it with the look: it is all "iris")
    for (const s of [-1, 1]) bit(m, s * 0.0335 * k, (o.old ? 0.008 : 0.0115) * k, -0.0125 * k, (o.old ? 0.022 : 0.0245) * k, (o.old ? 0.0105 : 0.0145) * k, 0.012 * k, C.iris, [0, s * 0.12, -s * 0.13]);
    return;
  }
  const at = 0.034 * (o.wide ?? 1),
    z = -0.021,
    [w, h, slant] = EYECUTS[o.eyes ?? (o.old ? 1 : Math.floor((at * 1000 + (o.h || 1.74) * 100 + (o.skin || 0)) % 4))];
  for (const s of [-1, 1]) {
    const x = s * at;
    bit(m, x * k, 0.0005 * k, (z + 0.001) * k, w * k, h * k, 0.007 * k, C.lash, [0, s * 0.22, -s * slant]);
    bit(m, (x + 0.005) * k, 0.005 * k, (z + 0.005) * k, 0.0055 * k, 0.0055 * k, 0.002 * k, C.glint);
  }
}

// ---------- arms ----------
// what a sleeve looks like at a point: { r: added to the arm, c }. t: 0 at the shoulder, 1 at the elbow, 2 at the wrist
function sleeve(o, t, x, y, z, a, side) {
  const g = o.top || "jersey",
    own = side === (o.side || 1);
  if (o.pushed && t > 1.28) return t < 1.42 ? { r: 0.012, c: Math.sin(t * 60) > 0 ? "under" : "underG" } : { r: -0.004, c: t > 1.9 ? "skin" : patchy(x, y, z) < 0.25 ? "skin2" : "skin" }; // prettier-ignore
  const elbow = Math.abs(t - 1) < 0.13 && z < 0.012;
  if (g === "coat") {
    if (t > 1.68 && t < 1.93) return { r: 0.016, c: t < 1.71 ? "topD" : t > 1.9 ? "topL" : cloth("top", x, y, z, 0.1) }; // a wide cuff, turned back
    if (elbow && o.worn !== false) return { r: 0.009, c: "topL" };
    const f = Math.sin(t * 24 + a * 1.4);
    return { r: 0.01 + (Math.abs(t - 0.98) < 0.3 ? f * 0.004 : 0), c: Math.abs(t - 0.98) < 0.3 && f < -0.6 ? "topS" : cloth("top", x, y, z, 0.03) };
  }
  if (g === "jacket") {
    if (t > 1.76 && t < 1.94) return { r: 0.009, c: t < 1.8 || t > 1.9 ? "markD" : "mark" };
    const f = Math.sin(t * 24 + a * 1.2);
    return { r: 0.008 + (Math.abs(t - 1) < 0.3 ? f * 0.003 : 0), c: Math.abs(t - 1) < 0.3 && f < -0.6 ? "topS" : cloth("top", x, y, z, 0.05) };
  }
  if (g === "vest") return { r: 0.005, c: elbow ? (t > 1.08 || t < 0.92 ? "secondG" : "second") : knit("under", a, y, 9) };
  if (g === "overall" && o.bib) {
    if (t > 1.78 && t < 1.92) return { r: 0.008, c: "underG" };
    const f = Math.sin(t * 26 + a);
    return { r: 0.008 + (Math.abs(t - 1) < 0.3 ? f * 0.003 : 0), c: Math.abs(t - 1) < 0.3 && f < -0.6 ? "underS" : cloth("under", x, y, z, 0.06) };
  }
  if (g === "overall") {
    if (t > 1.78 && t < 1.92) return { r: 0.006, c: "hideD" };
    const f = Math.sin(t * 26 + a);
    return { r: 0.007 + (t > 1.5 && !o.make ? 0.004 : 0) + (Math.abs(t - 1) < 0.3 ? f * 0.003 : 0), c: elbow ? "second" : Math.abs(t - 1) < 0.3 && f < -0.6 ? "topS" : cloth("top", x, y, z, t > 1.4 ? 0.2 : 0.04) }; // prettier-ignore
  }
  if (g === "wrap") {
    if (t > 1.3) return { r: 0.004, c: wound(own ? "second" : "under", a, y, 0.03) }; // cloth wound round the forearm
    const f = Math.sin(t * 22 + a * 1.2);
    return { r: 0.008 + (t > 1.12 ? 0.007 : 0) + (t > 0.7 ? f * 0.003 : 0), c: t > 1.24 ? "topD" : t > 0.7 && f < -0.6 ? "topS" : cloth("top", x, y, z, 0.05) }; // prettier-ignore
  }
  // knitted
  if (t > 1.72 && t < 1.94) return { r: 0.006, c: Math.round(a * 4) & 1 ? "topS" : "topG" };
  if (elbow && own) return { r: 0.007, c: Math.abs(t - 1) > 0.09 ? "secondG" : "second" };
  return { r: 0.004, c: knit("top", a, y, 9) };
}
// a sleeve on a heavy make hangs in creases: slanting ones where the elbow bends, one that sags over the cuff. Changes a sleeve's { r, c }
function creased(g, t, a, side) {
  if (/^(skin|hide|mark)/.test(g.c)) return g;
  const elbow = Math.exp(-(((t - 1) / 0.24) ** 2)),
    cuff = Math.exp(-(((t - 1.68) / 0.14) ** 2)),
    f = Math.sin(t * 34 + Math.cos(a - side * 0.7) * 2.4);
  g.r += f * (elbow * 0.0055 + cuff * 0.005) + cuff * 0.004 - 0.002;
  if (f < -0.35 && elbow + cuff > 0.45) g.c = shaded(g.c);
  return g;
}
function buildUpper(m, o, C, k, w, side) {
  const L = BONE.upper,
    M = makeOf(o),
    s = (M ? M.body * 0.94 : 0.0155) * k,
    f = 0.55 + w * 0.45,
    A = M ? M.upper : [[-0.06, 0.03], [0, 0.043], [0.06, 0.043], [0.2, 0.037], [0.245, 0.036], [0.29, 0.037], [0.34, 0.034]], // prettier-ignore
    R = roundOf(k, 0, -0.012, 0, 0, -L, 0);
  const g = M ? wholes(0.105 * k, s) : 5 * s;
  if (M) m.bend = CALM;
  voxels(m, s, -g, M ? -wholes((L + 0.04) * k, s) : -Math.round((L + 0.034) / 0.0155) * s, -g, g, M ? wholes(0.04 * k, s) : 3 * s, g, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      t = clamp(-y / L, 0, 1),
      g = M ? creased(sleeve(o, t, x, y, z, a, side), t, a, side) : sleeve(o, t, x, y, z, a, side);
    // round at the top, leaning in to the neck; a round elbow
    let r = prof(A, -y) * f + g.r + (M ? fatOf(o) * prof([[0, 0.012], [0.12, 0.017], [0.29, 0.009]], -y) : 0);
    const back = M ? 0.02 * smooth(t) : 0, // (the elbow sits behind the straight line from shoulder to wrist: no arm hangs like a pipe)
      into = M && x * side < 0 ? 0.02 * smooth(clamp(1 + y / 0.17, 0, 1)) : 0; // (the armpit is full: no light between arm and body up there)
    if (M && y > 0.012 - Math.max(0, x * side) * 0.75) return null; // (the shoulder falls away to the outside)
    if (y > -0.03) return Math.hypot((x + side * 0.01) * (into ? 0.8 : 1), (y + 0.03) * (M ? 1.38 : 1.2), z) < r * 1.03 ? g.c : null;
    if (y < -L) return Math.hypot(x, (y + L) * 1.1, z + back) < r ? g.c : null;
    // the muscle sits a little to the front above the elbow, the bone behind at the joint
    const mid = bump(-y, 0.13, 0.07, 0.004) - bump(-y, L, 0.03, 0.005);
    if (!oval(x, z - mid + back, r + into, r * 1.04, 2.2)) return null;
    return M && x * side < -0.02 && y < -0.05 ? shaded(g.c) : grimed(M, g.c, x, y, z); // (dark on the side to the body)
  }, C, R); // prettier-ignore
}
function buildFore(m, o, C, k, w) {
  const L = BONE.fore,
    M = makeOf(o),
    s = (M ? M.body * 0.9 : 0.0145) * k,
    f = 0.55 + w * 0.45,
    A = M ? M.fore : [[-0.04, 0.033], [0, 0.037], [0.06, 0.039], [0.14, 0.033], [0.22, 0.0235], [0.27, 0.0225]], // prettier-ignore
    R = roundOf(k, 0, 0, 0, 0, -L, 0),
    side = m.name.endsWith("-1") ? -1 : 1;
  const g0 = M ? wholes(0.08 * k, s) : 4 * s,
    long = L + 0.014; // (a heavy make's sleeve comes down over the wrist)
  if (M) m.bend = CALM;
  voxels(m, s, -g0, M ? -wholes(long * k, s) : -Math.round(L / 0.0145) * s, -g0, g0, M ? wholes(0.05 * k, s) : 3 * s, g0, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      t = 1 + clamp(-y / L, 0, 1);
    const bare = M ? o.pushed && t > 1.93 : t > 1.93,
      g = bare ? { r: 0, c: o.glove !== undefined ? "hide" : "skin" } : M ? creased(sleeve(o, t, x, y, z, a, side), t, a, side) : sleeve(o, t, x, y, z, a, side),
      r = prof(A, -y) * f + g.r + (M ? fatOf(o) * 0.007 : 0) - (M && g.c.startsWith("skin") ? 0.012 : 0);
    const back = M ? 0.02 * smooth(clamp(1 + y / 0.2, 0, 1)) : 0;
    if (y > 0) return Math.hypot(x, y, z + back) < r * 0.98 ? g.c : null;
    if (M && o.top === "jacket" && y < -0.256) return null; // (its cuff ends at the wrist)
    if (M) return !oval(x, z + back, r, r, 2.2) ? null : (t > 1.955 && g.c !== "skin") || x * side < -0.03 ? shaded(g.c) : grimed(M, g.c, x, y, z);
    return oval(x, z, r * (t > 1.7 ? 1.1 : 1), r * (t > 1.7 ? 0.92 : 1), 2.1) ? g.c : null;
  }, C, R); // prettier-ignore
}
// one block of a hand from a to b (in the hand's own frame), w wide and d deep, turned from pointing down (-y) to pointing along itself
function handBlock(m, k, a, b, w, d, col, bend) {
  const dy = b[1] - a[1],
    dx = b[0] - a[0],
    dz = b[2] - a[2],
    l = Math.hypot(dx, dy, dz),
    rx = Math.asin(clamp(-dz / l, -1, 1)),
    rz = Math.atan2(dx, -dy),
    c = [0, 1, 2].map(i => ((a[i] + b[i]) / 2) * k);
  m.box(c[0] - (w / 2) * k, c[1] - (l / 2) * k, c[2] - (d / 2) * k, c[0] + (w / 2) * k, c[1] + (l / 2) * k, c[2] + (d / 2) * k, col[0], { kind: col[1], wear: 0.25, seed: 0.37, solid: false, rim: 0, turn: [rx, 0, rz], round: roundOf(k, ...a, ...b), bend }); // prettier-ignore
}
// the hand of a heavy make: a small thick mitt, half in its sleeve. A palm, the fingers as one block with a single line in it, a thumb
function buildMitt(m, o, C, k, c, side) {
  const glove = o.glove !== undefined,
    palm = glove ? C.hide : C.skin,
    tips = glove && o.glove !== "open" ? C.hide : C.skin,
    dark = glove && o.glove !== "open" ? C.hideD : C.dim,
    B = 0.45,
    P = roundOf(k, 0, 0.01, 0, 0, -0.07, 0),
    a = c * 1.4,
    b = a + c * 1.25,
    along = (from, l, t) => [from[0], from[1] - Math.cos(t) * l, from[2] + Math.sin(t) * l];
  bit(m, 0, -0.024 * k, 0, 0.078 * k, 0.1 * k, 0.034 * k, palm, undefined, P).bend = B;
  bit(m, 0, -0.026 * k, 0, 0.066 * k, 0.094 * k, 0.038 * k, palm, undefined, P).bend = B;
  // two halves, the one by the little finger a little shorter: the step between them is the only line
  for (const [x, l] of [[0.0195 * side, 1], [-0.0195 * side, 0.9]]) {
    const p0 = [x, -0.068, 0.001],
      p1 = along(p0, 0.037 * l, a),
      p2 = along(p1, 0.034 * l, b);
    handBlock(m, k, p0, p1, 0.0385, 0.036, tips, B);
    handBlock(m, k, [x, p1[1] + Math.cos(b) * 0.008, p1[2] - Math.sin(b) * 0.008], p2, 0.037, 0.0335, tips, B);
  }
  const l1 = along([0, -0.068, 0.001], 0.036, a);
  handBlock(m, k, [0, -0.064, -0.0165], [0, l1[1] - Math.sin(a) * 0.0175, l1[2] - Math.cos(a) * 0.0175], 0.0035, 0.0025, dark, 0); // the line, on the back
  const t0 = [0.032 * side, -0.018, 0.008],
    t1 = [(0.05 - c * 0.012) * side, -0.05, 0.016 + c * 0.022],
    t2 = [(0.05 - c * 0.034) * side, -0.078 + c * 0.004, 0.02 + c * 0.03];
  handBlock(m, k, t0, t1, 0.03, 0.03, palm, B);
  handBlock(m, k, [t1[0], t1[1] + 0.006, t1[2]], t2, 0.026, 0.026, tips, B);
}
// a hand with its fingers curled by `c` (0 open, 1 a fist); `side` 1 left, -1 right; the palm faces +z, fingers run down -y.
// Fingers are jointed pieces, turned the way they point
function buildHand(m, o, C, k, c, side) {
  if (o.make) return buildMitt(m, o, C, k, c, side);
  const glove = o.glove !== undefined,
    skin = glove && o.glove !== "open" ? C.hide : C.skin,
    back = glove ? C.hide : C.skin,
    dim = glove && o.glove !== "open" ? C.hideD : C.skin2;
  // one piece from a to b (in the hand's own frame), w wide and d deep
  const piece = (a, b, w, d, col) => {
    const dy = b[1] - a[1],
      dx = b[0] - a[0],
      dz = b[2] - a[2],
      l = Math.hypot(dx, dy, dz),
      // turned from pointing down (-y) to pointing along the piece: first forward (about x), then over the side (about z)
      rx = Math.asin(clamp(-dz / l, -1, 1)),
      rz = Math.atan2(dx, -dy);
    m.box(((a[0] + b[0]) / 2 - w / 2) * k, ((a[1] + b[1]) / 2 - l / 2) * k, ((a[2] + b[2]) / 2 - d / 2) * k, ((a[0] + b[0]) / 2 + w / 2) * k, ((a[1] + b[1]) / 2 + l / 2) * k, ((a[2] + b[2]) / 2 + d / 2) * k, col[0], { kind: col[1], wear: 0.25, seed: 0.37, solid: false, rim: 0, turn: [rx, 0, rz], round: roundOf(k, ...a, ...b) }); // prettier-ignore
  };
  // the palm: narrow at the wrist, the ball of the thumb, a fuller edge
  const P = roundOf(k, 0, -0.01, 0.002, 0, -0.07, 0.002);
  bit(m, 0, -0.008 * k, 0, 0.056 * k, 0.034 * k, 0.034 * k, back, undefined, P);
  bit(m, 0, -0.05 * k, 0, 0.082 * k, 0.062 * k, 0.027 * k, back, undefined, P);
  bit(m, 0, -0.05 * k, 0.001 * k, 0.072 * k, 0.07 * k, 0.034 * k, back, undefined, P);
  bit(m, 0.024 * side * k, -0.034 * k, 0.012 * k, 0.034 * k, 0.05 * k, 0.026 * k, dim, [0, 0, 0.3 * side], P);
  for (let f = 0; f < 4; f++) {
    const x = (f - 1.5) * 0.0215 * side,
      n = side > 0 ? 3 - f : f,
      len = [1, 1.08, 1.02, 0.84][n],
      a = c * 1.45,
      b = a + c * 1.2,
      e = b + c * 0.6,
      fan = (f - 1.5) * side * (1 - c) * 0.05,
      p0 = [x, -0.08, 0],
      p1 = [x + fan * 0.043, -0.085 - Math.cos(a) * 0.043 * len, Math.sin(a) * 0.043 * len],
      p2 = [p1[0] + fan * 0.025, p1[1] - Math.cos(b) * 0.024 * len, p1[2] + Math.sin(b) * 0.024 * len],
      p3 = [p2[0] + fan * 0.02, p2[1] - Math.cos(e) * 0.019 * len, p2[2] + Math.sin(e) * 0.019 * len];
    piece(p0, p1, 0.0198, 0.0205, f % 2 ? skin : glove ? skin : C.skin);
    piece([p1[0], p1[1] + 0.002, p1[2]], p2, 0.0185, 0.019, dim === C.skin2 && f % 2 ? C.skin2 : skin);
    piece(p2, p3, 0.0165, 0.0165, glove && o.glove !== "open" ? skin : C.skin);
    bit(m, p0[0] * k, -0.084 * k, -0.0095 * k, 0.014 * k, 0.014 * k, 0.006 * k, glove ? C.hideL : C.skin2); // a knuckle
  }
  const t0 = [0.034 * side, -0.02, 0.006],
    t1 = [(0.062 - c * 0.02) * side, -0.06, 0.012 + c * 0.028],
    t2 = [(0.07 - c * 0.05) * side, -0.084 + c * 0.002, 0.015 + c * 0.035],
    t3 = [(0.072 - c * 0.066) * side, -0.103 + c * 0.004, 0.016 + c * 0.038];
  piece(t0, t1, 0.026, 0.025, back);
  piece(t1, t2, 0.022, 0.021, skin);
  piece(t2, t3, 0.019, 0.017, glove && o.glove !== "open" ? skin : C.skin);
}

// ---------- legs ----------
function buildThigh(m, o, C, k, w, side) {
  const L = BONE.thigh,
    g = o.top || "jersey",
    M = makeOf(o),
    s = (M ? M.body : 0.0185) * k,
    big = M ? M.thigh : 1,
    f = 0.5 + w * 0.5,
    n = g === "overall" ? "top" : "leg",
    long = g === "coat",
    skirt = long && !o.long ? (o.cloak ? 0.2 : L - 0.04) : g === "wrap" ? 0.13 : 0, // (a long coat's skirt is its own part)
    // (full at the top, slim over the knee: a leg, not a pipe)
    A = M
      ? [[-0.05, 0.05], [0, 0.076], [0.07, 0.081], [0.16, 0.074], [0.27, 0.06], [0.36, 0.049], [0.42, 0.05], [0.47, 0.046]]
      : [[-0.05, 0.05], [0, 0.074], [0.06, 0.077], [0.2, 0.066], [0.36, 0.052], [0.42, 0.053], [0.47, 0.046]], // prettier-ignore
    R = roundOf(k, 0, -0.02, 0, 0, -L, 0),
    apron = g === "apron";
  const g0 = M ? wholes(0.145 * k, s) : 7 * s;
  if (M) m.bend = CALM;
  voxels(m, s, -g0, M ? -wholes((L + 0.045) * k, s) : -Math.round((L + 0.04) / 0.0185) * s, -g0, g0, M ? wholes(0.055 * k, s) : 3 * s, g0, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z),
      out = x * side,
      thin = long ? 0.86 : 1,
      r = prof(A, -y) * f * thin * big + (M ? fatOf(o) * prof([[0, 0.024], [0.15, 0.022], [0.4, 0.009]], -y) : 0);
    if (skirt && y < 0.02 && y > -skirt) {
      // the skirt of the coat: it hangs from the hip, wider and in deeper folds towards its hem; flat in front, where hands rest
      const q = -y / skirt,
        fold = Math.sin(a * 5 + side),
        sr = (long ? prof([[0, 0.088], [0.5, 0.086], [1, 0.094]], q) : prof([[0, 0.088], [1, 0.094]], q)) * (0.6 + w * 0.4) * (M ? 1.12 : 1) + fold * 0.0045 * q, // prettier-ignore
        rx = out > 0 ? sr + (long ? 0.012 * q : 0) : o.long ? 0.103 + q * 0.012 : Math.min(M ? 0.112 : 0.103, sr),
        rz = z > 0 ? Math.min(sr, prof([[0, 0.088], [0.5, 0.068], [1, 0.072]], q)) : sr + 0.006 * q; // prettier-ignore
      const sq = o.long && out < 0 ? 2.3 + q * 6 : 2.3; // (squarer on the inside, so the two halves of a long coat meet)
      if (oval(x, z, rx, rz, sq)) {
        if (oval(x, z, rx - 0.024, rz - 0.024, sq) && !(o.long && out < -0.06)) return y < -skirt + 0.03 ? (oval(x, z, r, r, 2.2) ? n : null) : n;
        if (!long && y < -skirt + 0.022) return "topG";
        if (long && !o.long && side === (o.side || 1) && z > 0 && Math.abs(out - 0.02) < 0.012) return "topL"; // the edge of the flap comes down here
        if (long && y < -skirt + 0.14 && patchy(x, y, z) < (o.long ? 0.12 : 0.3)) return "topS"; // years of wet decks
        return fold < -0.82 ? (M ? "topS" : "topG") : fold > 0.9 && !M ? "topL" : cloth("top", x, y, z, 0.05 + q * 0.12);
      }
      return null;
    }
    const front = z > 0.01;
    if (apron && z > 0.0 && y < 0.03 && y > -0.3 && Math.abs(a) < 1.25) {
      // the apron falls over the front of each thigh
      if (oval(x, z, r + 0.02, r + 0.016, 2.3) && (M || !oval(x, z, r - 0.004, r - 0.002, 2.3))) return y < -0.28 ? "hideD" : "hide";
    }
    if (y > 0) return Math.hypot(x, y * 1.5, z) < r ? n : null;
    if (M && Math.hypot(x, z) < r - 0.04) return n; // (deep inside)
    const fold = Math.sin(-y * 95 + a * 2),
      creased = y < -0.34 && z < 0.02,
      pad = o.knees && front && y < -0.33;
    // the seat: behind and a little out, down to a fold where the leg begins
    const seat = M && !long && z < 0 ? bump(-y, 0.015, 0.095, 0.024) * clamp((-z / r) * 1.4, 0, 1) : 0;
    const rr = r + seat + (pad ? 0.012 : 0) + (creased ? fold * 0.003 : 0);
    if (y < -L) return Math.hypot(x, (y + L) * 1.05, z) < rr ? (pad ? "second" : n) : null;
    if (!oval(x, z, rr, rr * 1.03, 2.2)) return null;
    if (pad) return y > -0.345 ? "secondD" : Math.round(x * 54) & 1 ? "second" : M ? "secondS" : "secondG";
    if (out > 0.035 && y < -0.12 && y > -0.25 && Math.abs(z) < 0.045 && !long) return y > -0.145 ? n + "D" : Math.abs(z) > 0.032 ? n + "G" : n + "S"; // a pocket on the side
    if (!o.knees && o.patch !== undefined && side === -(o.side || 1) && front) {
      const q = patchAt(x, y + 0.36, 0.04, 0.046);
      if (q) return q;
    }
    if (Math.abs(a) > 1.45 && Math.abs(a) < 1.65 && out > 0) return n + "G"; // the seam
    if (M && out < -0.045) return n + (y > -0.2 && z > -0.04 ? "G" : "S"); // dark between the legs
    if (M && z < -0.03 && ((y < -0.1 && y > -0.118 && Math.abs(x) < 0.055) || (y < -0.385 && Math.abs(x) < 0.03))) return n + "S"; // under the seat, and in the hollow of the knee
    return creased && fold < -0.6 ? n + (M ? "S" : "G") : grimed(M, cloth(n, x, y, z, 0.05), x, y, z);
  }, C, R); // prettier-ignore
}
// a shin's thickness down its length, times the make's: slim under the knee, a calf, slim over the ankle
const SHANK = y => prof([[-0.05, 0.94], [0.03, 0.91], [0.13, 1.06], [0.22, 1.02], [0.33, 0.86], [0.43, 0.84]], y); // prettier-ignore
function buildShin(m, o, C, k, w) {
  const L = BONE.shin,
    g = o.top || "jersey",
    M = makeOf(o),
    s = (M ? M.body * 0.95 : 0.0175) * k,
    f = 0.55 + w * 0.45,
    n = g === "overall" ? "top" : "leg",
    top = o.wraps ? 0.62 : (o.bootTop ?? 0.5), // where the boot begins, down the shin
    A = [[-0.05, 0.044], [0, 0.052], [0.05, 0.05], [0.12, 0.053], [0.25, 0.044], [0.36, 0.037], [0.43, 0.039]], // prettier-ignore
    R = roundOf(k, 0, 0, 0, 0, -L, 0);
  const side = m.name.endsWith("-1") ? -1 : 1;
  const g0 = M ? wholes(0.1 * k, s) : 5 * s;
  if (M) m.bend = CALM;
  voxels(m, s, -g0, M ? -wholes((L + 0.005) * k, s) : -Math.round((L + 0.01) / 0.0175) * s, -g0, g0, M ? wholes(0.045 * k, s) : 3 * s, g0, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      a = Math.atan2(x, z);
    const
      t = clamp(-y / L, 0, 1),
      boot = t > top,
      calf = -bump(-y, 0.13, 0.11, M ? 0.017 : 0.008),
      pad = o.knees && z > 0.005 && y > -0.075;
    let r = prof(A, -y) * f * (M ? M.shin * SHANK(-y) : 1) + (M ? fatOf(o) * 0.007 : 0),
      c;
    if (boot && o.bare) return t > 0.86 ? (oval(x, z, prof(A, -y) * 0.86, prof(A, -y) * 0.9, 2.1) ? "skin2" : null) : oval(x, z - calf, r + 0.013, r + 0.014, 2.2) ? (t > 0.83 ? n + "G" : cloth(n, x, y, z, 0.05)) : null; // prettier-ignore
    if (boot) {
      const lace = Math.abs(a) < 0.35;
      r += t < top + 0.07 ? 0.014 : 0.009 + (Math.sin(t * 60) > 0.6 ? 0.003 : 0);
      c = t < top + 0.07 ? "bootL" : lace ? ((t * 40) % 2 < 1 ? "bootL" : "bootD") : patchy(x, y, z) < 0.35 ? "bootD" : "boot";
      if (t > top + 0.24 && t < top + 0.3) c = "hideL";
    } else if (o.wraps && t > 0.2) {
      r += 0.004;
      c = wound("second", a, y, 0.036);
    } else {
      // trousers, bunched where they go into the boot
      const fold = Math.sin(t * 46 + a * 1.5),
        low = smooth(clamp((t - 0.18) / (top - 0.18), 0, 1));
      r += 0.007 + low * 0.009 + fold * 0.003 * low;
      c = fold < -0.6 && low > 0.3 ? n + (M ? "S" : "G") : cloth(n, x, y, z, t * 0.35);
    }
    if (pad) return Math.hypot(x, z) < r + 0.012 && y < 0.03 ? (y < -0.055 ? "secondD" : Math.round(x * 57) & 1 ? "second" : M ? "secondS" : "secondG") : null;
    if (y > 0) return Math.hypot(x, y * 1.15, z) < r * 0.98 ? c : null;
    return oval(x, z - calf, r, r * 1.05, 2.2) ? (M && !boot && t > top - 0.05 ? shaded(c) : grimed(M, c, x, y, z)) : null;
  }, C, R); // prettier-ignore
}
function buildFoot(m, C, k) {
  if (C.o.bare) return buildBareFoot(m, C, k);
  const M = makeOf(C.o),
    s = 0.0142 * k * (M ? 1.12 : 1),
    broad = M ? M.boot : 1,
    R = roundOf(k, 0, -0.04, -0.03, 0, -0.055, 0.13);
  if (M) m.bend = 0.4;
  voxels(m, s, -5 * s, M ? -Math.round(0.085 / 0.0159) * s : -6 * s, -6 * s, 5 * s, 3 * s, 14 * s, (X, Y, Z) => {
    const x = X / k / broad,
      y = Y / k,
      z = Z / k,
      half = prof([[-0.075, 0.024], [-0.05, 0.036], [0, 0.036], [0.06, 0.041], [0.11, 0.047], [0.15, 0.044], [0.172, 0.037], [0.187, 0.026]], z), // prettier-ignore
      top = prof([[-0.075, 0.0], [0, 0.03], [0.04, 0.026], [0.07, -0.002], [0.11, -0.024], [0.15, -0.03], [0.187, -0.042]], z); // prettier-ignore
    if (y > top) return null;
    const v = clamp((y + 0.085) / Math.max(0.01, top + 0.085), 0, 1);
    if (y < -0.066) return Math.abs(x) < half + 0.004 && z > -0.076 && z < 0.187 && !(z > 0.0 && z < 0.04 && y < -0.078) ? "bootD" : null;
    if (Math.abs(x) > half * Math.sqrt(1 - v * v * 0.55)) return null;
    if (z > 0.118) return "bootL"; // the cap over the toes, scuffed pale
    if (Math.abs(x) < 0.016 && z > 0.03 && z < 0.1) return Math.round(z * 71) & 1 ? "bootL" : "bootD";
    if (z < -0.045) return "bootL";
    return blotch(x, y, z) < 0.06 ? "bootD" : "boot";
  }, C, R); // prettier-ignore
}
// a bare foot: heel, instep, five toes
function buildBareFoot(m, C, k) {
  const s = 0.0118 * k,
    R = roundOf(k, 0, -0.05, -0.03, 0, -0.065, 0.13);
  voxels(m, s, -5 * s, -Math.round(0.085 / 0.0118) * s, -6 * s, 5 * s, 3 * s, 15 * s, (X, Y, Z) => {
    const x = X / k,
      y = Y / k,
      z = Z / k,
      half = prof([[-0.065, 0.02], [-0.04, 0.03], [0.02, 0.03], [0.09, 0.043], [0.12, 0.043]], z), // prettier-ignore
      top = prof([[-0.065, -0.01], [-0.02, 0.03], [0.02, 0.022], [0.07, -0.03], [0.12, -0.055]], z); // prettier-ignore
    if (z > 0.12 || y > top || Math.abs(x) > half * Math.sqrt(1 - clamp((y + 0.085) / (top + 0.085), 0, 1) ** 2 * 0.6)) return null;
    return patchy(x, y, z) < 0.25 ? "skin2" : "skin";
  }, C, R); // prettier-ignore
  const side = m.name.endsWith("-1") ? -1 : 1;
  for (let i = 0; i < 5; i++) {
    const w = i ? 0.0145 : 0.02,
      x = (i ? 0.012 - i * 0.0165 : 0.031) * -side,
      l = 0.034 - i * 0.003;
    bit(m, x * k, -0.074 * k, (0.122 - i * 0.005 + l / 2) * k, w * k, 0.02 * k, l * k, i & 1 ? C.skin2 : C.skin, undefined, R);
    bit(m, x * k, -0.0645 * k, (0.112 - i * 0.005 + l) * k, w * 0.6 * k, 0.003 * k, 0.01 * k, C.skinL);
  }
}

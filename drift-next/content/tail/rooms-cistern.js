// ===== rooms of the water works: where the fleet's water was kept, cleaned and handed out by the cup. White and sea-green tiles, brown up to where the water once stood, copper, level marks as high as a door =====
// Its one thing: the water. It goes round between three basins, and a sluice wheel sends it on (js/59-tail-water.js holds how; what is built here asks it with tailPoolOf). Skin, plan and rooms of the hull are all in this file

const TAILC2 = { white: [0.6, 0.65, 0.61], green: [0.17, 0.4, 0.36], brown: [0.34, 0.23, 0.12], crust: [0.55, 0.47, 0.33], copper: [0.62, 0.31, 0.16], verd: [0.24, 0.47, 0.4], dark: [0.055, 0.085, 0.095], iron: [0.2, 0.25, 0.26], red: [0.56, 0.12, 0.08], cloth: [0.52, 0.5, 0.42], water: [0.08, 0.31, 0.3] };
const TAIL_COLD = [0.5, 0.86, 0.92], TAIL_WARM = [1, 0.6, 0.27]; // prettier-ignore

// ---------- the skin ----------
// a field of tiles on a wall or in a basin, from a to b and v0 to v1. o: s, t: how wide, how high a tile; line: up to where the water stood; seed; skip(p, v0, q, v1): this one is not there
function tailTiles(put, a, b, v0, v1, o = {}) {
  const C = TAILC2, s = o.s || 0.42, t = o.t || 0.29, line = o.line ?? -9, seed = o.seed || 1, rows = Math.max(1, Math.round((v1 - v0) / t)); // prettier-ignore
  tailCut(a, b, s, (p, q, i) => {
    if (q - p < 0.05) return;
    for (let j = 0; j < rows; j++) {
      const v = lerp(v0, v1, j / rows), w = lerp(v0, v1, (j + 1) / rows), k = hash(seed + p * 7.3 + j * 13.7); // prettier-ignore
      if (k < 0.045 || (o.skip && o.skip(p, v, q, w))) continue; // (fallen off)
      const m = (v + w) / 2 + 0.16 * (hash(p * 3.1 + seed) - 0.5), base = o.c || (j === rows - 1 || (o.band && j === o.band) ? C.green : C.white), brown = clamp((line - m) / 0.3 + 0.35, 0, 1) * (0.62 + 0.3 * k), g = 0.78 + 0.3 * k; // prettier-ignore
      put(p + 0.006, v + 0.006, 0, q - 0.006, w - 0.006, 0.014 + 0.006 * hash(k * 9), [0, 1, 2].map(n => lerp(base[n], C.brown[n], brown) * g), { wear: 0.35 + 0.4 * brown, solid: false, rim: 0.18, kind: "steel" });
    }
  });
  // where it stood longest: a crust, and what ran down from it
  if (line > v0 + 0.1 && line < v1) tailCut(a, b, 0.5, (p, q, i) => hash(seed + p * 5.7) > 0.25 && put(p, line - 0.02 - 0.02 * hash(p * 9), 0.012, q, line + 0.012 + 0.02 * hash(p * 11), 0.026, tailDim(C.crust, 0.7 + 0.4 * hash(p)), { kind: "cloth", solid: false, rim: 0 }));
}
// painted level marks up a wall: a bar, a stroke every quarter of a metre, a number at every half. big: how high the numbers are
function tailLevels(put, u, v0, v1, d, big = 0.2, c = TAILC2.red) {
  const o = { solid: false, rim: 0, wear: 0.9, kind: "cloth" };
  put(u - 0.02, v0, d, u + 0.02, v1, d + 0.004, c, o);
  for (let i = 0; v0 + i * 0.25 <= v1 + 0.01; i++) put(u + 0.02, v0 + i * 0.25 - 0.014, d, u + (i % 2 ? 0.1 : 0.2), v0 + i * 0.25 + 0.014, d + 0.004, c, o);
  for (let i = 1; v0 + i * 0.5 + big / 2 <= v1; i++) digits(put, i * 5, u + 0.2 + big * 0.9, v0 + i * 0.5 - big / 2, d, big, c, put.dir);
}
// how high the water once stood in a room, read off its number
const tailOldLine = q => (q ? 0.5 + 0.95 * hash((q.x0 || 0) * 3.7 + (q.z1 || 0) * 1.9 + (q.h || 0)) : 0.8);
function tailCisternWall(r, side, line, a, b, h, holes = [], o = {}) {
  const put = wallFace(r, side, line), C = TAILC2, big = h > 4, old = tailOldLine(o.room), seed = line * 2.1 + a + (alongKey[side] || 0), cut = side === "E" || side === "W" ? 0.05 : 0, top = big ? 2.3 : Math.min(h - 0.5, 1.95); // prettier-ignore
  for (const f of tailCore(put, a, b, h, holes, C.dark)) {
    const p0 = f.p + (f.p === a ? cut : 0), q0 = f.q - (f.q === b ? cut : 0); // prettier-ignore
    if (q0 - p0 < 0.08) continue;
    if (f.over || f.under) { if (f.v1 - f.v0 > 0.2) tailTiles(put, p0, q0, f.v0 + 0.03, Math.min(f.v1 - 0.03, f.over ? Math.max(top, f.v0 + 0.35) : 9), { seed, line: old, s: big ? 0.5 : 0.42 }); } // prettier-ignore
    else {
      put(p0, 0, 0, q0, 0.13, 0.06, tailDim(C.green, 0.55), TAILS);
      tailTiles(put, p0, q0, 0.13, top, { seed, line: old, s: big ? 0.52 : 0.42, t: big ? 0.36 : 0.3, band: big ? 3 : 2 });
    }
    // above the tiles: limewash on plate, damp in the seams; in the high halls slabs between ribs that lean in at the top
    const v0 = Math.max(top + 0.1, f.over ? f.v0 + 0.05 : 0); // prettier-ignore
    if (!f.under && h - 0.22 - v0 > 0.15) tailCut(p0, q0, big ? 1.5 : 1.1, (p, q, i) => { const k = hash(seed + p * 3.3); put(p + 0.012, v0, 0, q - 0.012, h - 0.22, 0.022, tailDim([0.4, 0.46, 0.45], 0.62 + 0.4 * k), { wear: 1, solid: false, rim: 0.25 }); if (k > 0.66) streaks(put, (p + q) / 2, h - 0.25, Math.min(0.6, q - p), Math.min(1.5, h - 0.4 - v0), 0.022, [0.2, 0.26, 0.2]); }); // prettier-ignore
    if (!f.over && !f.under) put(p0, top + 0.01, 0, q0, top + 0.09, 0.05, C.copper, TAILS);
    if (big && !f.over && !f.under && f.q - f.p > 1.6) tailCut(f.p, f.q, 2.9, (p, q, i) => i && [0, 1, 2, 3].forEach(j => put(p - 0.09, lerp(top + 0.09, h, j / 4), 0, p + 0.09, lerp(top + 0.09, h, (j + 1) / 4), 0.1 + 0.075 * j * j, tailDim(C.verd, 0.75 + 0.08 * j), TAILS))); // prettier-ignore
    // level marks, as big as a person, on every wall that is long enough
    if (!f.over && !f.under && f.q - f.p > 2.2 && hash(seed * 3 + f.p) > 0.35) tailLevels(put, lerp(f.p + 0.5, f.q - 0.9, hash(seed + f.q)), 0.2, top - 0.08, 0.021, big ? 0.24 : 0.17);
  }
  // the main under the ceiling, copper gone green at its collars
  if (side === "N" || side === "E") {
    const v = h - (big ? 0.55 : 0.17), k = big ? 0.13 : 0.075, d = big ? 0.42 : 0.12; // prettier-ignore
    put(a + 0.06, v - k, d - k * 0.6, b - 0.06, v + k, d + k * 0.6, C.copper, TAILS), put(a + 0.062, v - k * 0.6, d - k, b - 0.062, v + k * 0.6, d + k, tailDim(C.copper, 1.15), TAILS);
    tailCut(a + 0.2, b - 0.2, 1.7, p => (put(p, v - k * 1.35, d - k * 1.3, p + 0.07, v + k * 1.35, d + k * 1.3, C.verd, TAILS), put(p + 0.02, v + k, 0, p + 0.05, v + k * 1.35 + 0.05, d, C.iron, SOFT)));
  }
  return put;
}
// a room's corner made round: slabs of tile set across it. Only where nothing needs the corner
function tailRoundCorners(K, dry) {
  const { r, h } = K, q = K.room, C = TAILC2, R = h > 4 ? 0.95 : 0.5, old = tailOldLine(q), top = h > 4 ? 2.3 : Math.min(h - 0.5, 1.95), n = 3; // prettier-ignore
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const x = sx < 0 ? q.x0 : q.x1, z = sz < 0 ? q.z0 : q.z1, box = [Math.min(x, x - sx * R), Math.min(z, z - sz * R), Math.max(x, x - sx * R), Math.max(z, z - sz * R)], s = R * 0.42, keep = [Math.min(x, x - sx * s), Math.min(z, z - sz * s), Math.max(x, x - sx * s), Math.max(z, z - sz * s)]; // prettier-ignore
    if (tailMeets(box, dry) || !K.clear(...keep)) continue;
    K.take(...keep);
    const cx = x - sx * R, cz = z - sz * R; // prettier-ignore
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * (Math.PI / 2), nx = Math.sin(a) * sx, nz = Math.cos(a) * sz, w = R * Math.tan(Math.PI / 4 / n) * 1.04, t = [0, Math.atan2(nx, nz), 0], P = [cx, 0, cz]; // prettier-ignore
      // (laid flat to the north of the corner's middle, then turned about it)
      const B = (v0, v1, d0, d1, c, o) => r.box(cx - w, v0, cz + R - d1, cx + w, v1, cz + R - d0, c, { ...o, turn: t, pivot: P });
      B(-0.1, h, -0.05, 0.02, C.dark, { solid: true }), B(0, 0.13, 0, 0.07, tailDim(C.green, 0.55), TAILS);
      const rows = Math.round((top - 0.13) / 0.33); for (let j = 0; j < rows; j++) { const v = lerp(0.13, top, j / rows), e = lerp(0.13, top, (j + 1) / rows), k = hash(x + i * 3.1 + j * 7.7), g = j === rows - 1 ? C.green : C.white, br = clamp((old - (v + e) / 2) / 0.3 + 0.35, 0, 1) * 0.8; B(v + 0.006, e - 0.006, 0, 0.035, [0, 1, 2].map(m => lerp(g[m], C.brown[m], br) * (0.8 + 0.25 * k)), { wear: 0.5, solid: false, rim: 0.2 }); } // prettier-ignore
      B(top + 0.01, top + 0.09, 0, 0.06, C.copper, TAILS), B(top + 0.1, h - 0.02, 0, 0.03, [0.31, 0.37, 0.36], { wear: 1, solid: false, rim: 0.25 });
    }
  }
}
// its floor and ceiling. Where a basin is, the floor stays open and the basin is lined (tailPitLine, tailTroughLine)
function tailCisternDeck(r, x0, z0, x1, z1, h, o = {}) {
  const q = o.room, W = q && tailDeckOf(q), C = TAILC2, big = h > 4; // prettier-ignore
  if (W) tailBasins(W);
  const z = q && tailPoolOf(q), K = W && W.kits[q.id], parts = z ? [[x0, z0, x1, z.z0], [x0, z.z1, x1, z1], [x0, z.z0, z.x0, z.z1], [z.x1, z.z0, x1, z.z1]] : [[x0, z0, x1, z1]]; // prettier-ignore
  for (const [a, b, c, d] of parts) {
    if (c - a < 0.01 || d - b < 0.01) continue;
    r.box(a, -0.3, b, c, -0.02, d, C.dark, { wear: 0.3, wet: 0.4 });
    const s = big ? 0.78 : 0.62;
    tailCut(a, c, s, (p, e, i) => tailCut(b, d, s, (f, g, j) => { const k = hash(p * 3.7 + f * 5.3); r.box(p + 0.006, -0.06, f + 0.006, e - 0.006, k < 0.04 ? -0.012 : 0, g - 0.006, tailDim((i + j) % 2 ? [0.29, 0.35, 0.33] : [0.22, 0.29, 0.28], 0.78 + 0.35 * k), { wear: 0.8, wet: k > 0.55 ? 0.75 : 0.25, rim: 0.2 }); })); // prettier-ignore
  }
  // the roof: a low vault, stepped, darker to the middle; ribs across
  r.box(x0, h, z0, x1, h + 0.25, z1, [0.07, 0.1, 0.11], { wear: 0.2 });
  const long = x1 - x0 > z1 - z0, lay = (p, y0, u, e, y1, v, c, k) => (long ? r.box(u, y0, p, v, y1, e, c, k) : r.box(p, y0, u, e, y1, v, c, k)), [a, b, c, d] = long ? [z0, z1, x0, x1] : [x0, x1, z0, z1]; // prettier-ignore
  for (let i = 0; i < 3; i++) for (const e of [0, 1]) { const w = (0.5 - i * 0.15) * (big ? 1.7 : 1), y = h - 0.07 - 0.075 * i * (big ? 1.8 : 1); lay(e ? b - w : a, y, c, e ? b : a + w, h - 0.001 * i, d, tailDim([0.3, 0.36, 0.35], 0.9 - 0.12 * i), TAILS); } // prettier-ignore
  tailCut(c, d, big ? 2.6 : 1.9, (u, v, i) => (i && lay(a, h - (big ? 0.24 : 0.11), u - 0.06, b, h - 0.02, u + 0.06, C.verd, TAILS), lay(a + 0.5, h - 0.03, u + 0.1, b - 0.5, h - 0.004, v - 0.1, tailDim([0.23, 0.29, 0.29], 0.8 + 0.4 * hash(u * 3)), TAILS)));
  if (!K) return;
  if (z && z.pit) K.take(z.x0 - 0.1, z.z0 - 0.1, z.x1 + 0.1, z.z1 + 0.1), tailPitPlan(K, z);
  else if (z) {
    // (nobody puts anything down in a trough, but all may walk through it: so it is spoken for, and not blocked)
    const t = [z.x0, z.z0, z.x1, z.z1], free = K.free; // prettier-ignore
    K.taken.push(t), (K.free = v => { K.taken.splice(K.taken.indexOf(t), 1), free(v), K.taken.push(t); }); // prettier-ignore
  }
  tailRoundCorners(K, tailDryRects(W, q, 0.6));
}
function tailCisternArch(r, ax, line, a, b, top) {
  const box = tailAcross(r, ax, line), C = TAILC2; // prettier-ignore
  box(a, -0.3, -0.27, b, 0.004, 0.27, tailDim(C.green, 0.6), { wear: 0.8, wet: 0.5 });
  for (const s of [-1, 1]) {
    for (const [p, q] of [[a - 0.12, a + 0.03], [b - 0.03, b + 0.12]]) for (let j = 0; j < 6; j++) box(p, (top / 6) * j, s * 0.03, q, (top / 6) * (j + 1) - 0.01, s * (0.33 + 0.012 * (j % 2)), tailDim(j % 2 ? C.green : C.white, 0.75), TAILW); // prettier-ignore
    // round at the shoulders
    for (let i = 0; i < 3; i++) for (const [u, e] of [[a + 0.03, 1], [b - 0.03, -1]]) box(u, top - 0.26 + i * 0.09, s * 0.03, u + e * (b - a) * [0.05, 0.13, 0.28][i], top - 0.16 + i * 0.09, s * (0.32 - 0.004 * i), tailDim(C.white, 0.8), TAILS); // prettier-ignore
    box(a - 0.14, top + 0.01, s * 0.031, b + 0.14, top + 0.12, s * 0.37, C.copper, TAILW);
  }
}

// ---------- the plan: a drum. The great hall in the middle, the low ring round it (sunk ways), the works outside that, the settling basin straight across the ring from the hall ----------
function tailDrum(P, r) {
  const own = role => P.kinds(role).filter(k => !k.plain), hk = own("set").find(k => k.pool === "hall") || P.kinds("set")[0], w = r.int(9, 12), d = r.int(9, 12), c = P.add("set", 0, 0, w, d, hk), W = ["N", "E", "S", "W"].map(() => r.pick([2.5, 2.5, 3, 3.5])), [n, e, s, o] = W, cw = r.odds(0.5), gone = r.odds(0.12) ? r.int(0, 3) : -1; // prettier-ignore
  const rects = cw ? [[-0.5 - o, -0.5 - n, w, -0.5], [w + 0.5, -0.5 - n, w + 0.5 + e, d], [0, d + 0.5, w + 0.5 + e, d + 0.5 + s], [-0.5 - o, 0, -0.5, d + 0.5 + s]] : [[0, -0.5 - n, w + 0.5 + e, -0.5], [w + 0.5, 0, w + 0.5 + e, d + 0.5 + s], [-0.5 - o, d + 0.5, w, d + 0.5 + s], [-0.5 - o, -0.5 - n, -0.5, d]]; // prettier-ignore
  const low = own("way").find(k => k.pool === "low"), ring = rects.map((q, i) => (i === gone ? null : P.add("way", q[0], q[1], q[2] - q[0], q[3] - q[1], low))), sides = ["N", "E", "S", "W"]; // prettier-ignore
  ring.forEach((q, i) => q && ring[(i + 1) % 4] && P.link(q, ring[(i + 1) % 4], r.odds(0.5) ? "arch" : "door"));
  for (const i of r.mix([0, 1, 2, 3]).filter(i => ring[i]).slice(0, 2)) P.link(c, ring[i], r.odds(0.4) ? "arch" : "door"); // prettier-ignore
  // the settling basin: opposite the hall's middle, so that a low way can run straight under the ring
  const sk = own("heart").find(k => k.pool === "settle"), order = r.mix([0, 1, 2, 3].filter(i => ring[i])), si = order[0]; // prettier-ignore
  let settle = null; // prettier-ignore
  if (sk) for (const i of order.slice(0, 2)) { if (settle) break; const q = ring[i], along = i % 2 === 0, l = r.int(7, 9), t = r.pick([6.5, 7, 7.5]), m = tailHalf((along ? w : d) / 2 + r.int(-2, 2) - l / 2), x0 = along ? m : i === 1 ? q.x1 + 0.5 : q.x0 - 0.5 - t, z0 = along ? (i === 0 ? q.z0 - 0.5 - t : q.z1 + 0.5) : m; settle = P.add("heart", x0, z0, along ? l : t, along ? t : l, sk); if (settle) (P.link(q, settle, "door"), (settle.on = i)); } // prettier-ignore
  const gi = r.pick([0, 1, 2, 3].filter(i => ring[i] && i !== si)), goal0 = P.beside(ring[gi], sides[gi], "goal", { tight: true }); // prettier-ignore
  if (goal0) goal0.on = gi;
  const outer = sides.map((side, i) => {
    const q = ring[i], along = i % 2 === 0, line = q ? { N: q.z0 - 0.5, S: q.z1 + 0.5, W: q.x0 - 0.5, E: q.x1 + 0.5 }[side] : { N: -0.5, S: d + 0.5, W: -0.5, E: w + 0.5 }[side], a = q ? (along ? q.x0 : q.z0) : 0, b = q ? (along ? q.x1 : q.z1) : along ? w : d; // prettier-ignore
    const roles = r.mix(["side", "rest", "hall", "side", "side"]).slice(0, r.int(1, 2)), got = P.row(side, line, a - r.int(0, 3), b + 3, roles, { gap: 0.25 }); // prettier-ignore
    for (const g of got) P.link(q || c, g, "door");
    for (const g of [settle, goal0]) if (g && g.on === i) got.push(g);
    got.sort((p, g) => (along ? p.x0 - g.x0 : p.z0 - g.z0)), P.chain(got, "door", 0.8);
    return got;
  });
  const goal = goal0 || P.beside(r.pick(outer.flat().length ? outer.flat() : [c]), sides[gi], "goal"); // prettier-ignore
  if (goal) for (const q of [...ring, ...outer.flat()]) if (q && r.odds(0.85)) P.link(goal, q, "door");
  for (const q of r.mix(P.rooms)) if (P.rooms.length < P.n - 1 && q !== c && !ring.includes(q)) P.beside(q, r.pick(sides), r.pick(["side", "side", "rest"]), { tight: true }); // prettier-ignore
  P.goals = [goal, settle, ...outer.flat()].filter(Boolean);
  P.front = P.rooms.filter(q => q !== c && q !== settle);
  P.tunnelsLeft = 1;
}

// other shapes of 51 (their names), but with the basins asked for before any other room: a water works without them is only tiles
const tailWorksOf = (name, ...need) => { const f = (P, r) => (P.need.push(...need), TAIL_SHAPES[name](P, r)); return Object.defineProperty(f, "name", { value: name + " of tanks" }); }; // prettier-ignore

addHull("cistern", {
  name: "Water works",
  say: "Where the fleet's water was kept. Tanks as high as a ship's hold, and it still goes round in there.",
  names: ["Second Cup", "The Even Pour", "Wet Station", "Full Measure", "Old Works", "Settling Time", "Every Mouth", "The Long Tap", "Low Mark", "Half a Cup Each"],
  shape: tailDrum,
  shapes: [tailDrum, tailWorksOf("twin", "w-tank", "w-settle", "w-low"), tailWorksOf("eight", "w-tank", "w-settle", "w-low")],
  small: [tailWorksOf("scrap", "w-settle", "w-low")], // (a small wreck: one basin and a sunk way are enough)
  pal: { wall: TAILC2.white, trim: TAILC2.verd, paint: TAILC2.copper, dark: TAILC2.dark, lamp: TAIL_WARM, amb: [0.04, 0.062, 0.068] },
  h: [2.7, 3],
  amb: [0.045, 0.068, 0.074],
  haze: 0.008,
  leaf: [0.16, 0.36, 0.33],
  wall: tailCisternWall,
  deck: tailCisternDeck,
  arch: tailCisternArch,
  built: W => tailWaterReady(W),
  tick: (dt, W) => tailWaterTick(dt, W),
  rooms: [],
});
// what hulls.js keeps for each hull: its windows, its floor marks, its own small light
TAIL_PANE.cistern = { w: 0.75, n: 4, foot: h => (h > 4 ? 3.35 : 1.35), top: h => (h > 4 ? 4.5 : Math.min(h - 0.5, 2.05)), bars: 1, c: TAILC2.copper, lamp: [0.55, 0.88, 1], odds: 0.4 }; // prettier-ignore
TAIL.hulls.cistern.wall = tailGlazed("cistern", tailCisternWall);
TAIL.hulls.cistern.arch = tailArchOr(tailCisternArch);
TAIL_SILL.cistern = [0.4, 0.95, 0.88];
TAIL_ENOUGH.cistern = 0.2;
// a level tube: glass with a last hand of water in it that shines by what grows there
TAIL_GLOW.cistern = (K, x, z, k) => {
  const s = tailBareWall(K, x, z, 0.24, 0.75, 1.95); if (!s) return null; // prettier-ignore
  const [p, u] = s, C = TAILC2; // prettier-ignore
  p(u - 0.09, 0.78, 0.03, u + 0.09, 1.92, 0.05, C.copper, TAILS);
  for (const v of [0.78, 1.86]) p(u - 0.06, v, 0.05, u + 0.06, v + 0.07, 0.16, C.verd, TAILS);
  p(u - 0.034, 1.42, 0.07, u + 0.034, 1.86, 0.138, [0.3, 0.42, 0.42], { kind: "glass", solid: false });
  const f = p(u - 0.032, 0.85, 0.072, u + 0.032, 1.42, 0.136, [0.4, 0.95, 0.86], { glow: 0.26, solid: false });
  return tailOwn(K, p, u, 1.25, 0.45, { power: 3.6 * k, reach: 8.5, c: [0.42, 0.9, 0.84], pure: true, face: f });
};
for (const t of ["thin", "dark", "cold"]) if (TAIL.troubles[t] && TAIL.troubles[t].hulls && !TAIL.troubles[t].hulls.includes("cistern")) TAIL.troubles[t].hulls.push("cistern"); // prettier-ignore

// ---------- basins ----------
// a rail of copper pipe along an edge: from a to b, its line; gaps [[p, q]...]. ax 0 along x, 2 along z. y: the floor it stands on
function tailPitRail(r, ax, line, a, b, y, gaps = [], c = TAILC2.verd) {
  const B = (u0, v0, u1, v1, k, col, o) => (ax ? r.box(line - k, v0, u0, line + k, v1, u1, col, o) : r.box(u0, v0, line - k, u1, v1, line + k, col, o)), run = (p, q) => { if (q - p < 0.12) return; for (const v of [0.48, 0.98]) B(p, y + v, q, y + v + 0.045, 0.022, v > 0.9 ? TAILC2.copper : c, TAILW); B(p, y, q, y + 0.1, 0.03, tailDim(c, 0.7), TAILW); const n = Math.max(1, Math.round((q - p) / 1.2)); for (let i = 0; i <= n; i++) { const u = lerp(p + 0.03, q - 0.03, i / n); B(u - 0.03, y, u + 0.03, y + 1.06, 0.03, c, TAILW); } }; // prettier-ignore
  let u = a;
  for (const [p, q] of [...gaps].sort((m, n) => m[0] - n[0])) (run(u, p), (u = q));
  run(u, b);
}
// where in pit z the stairs, the float and the mouth of the low way are. Decided before anything is put down; the spots you step off from stay reachable
function tailPitPlan(K, z) {
  const W = tailDeckOf(K.room), C = W.water.cul, r = K.rnd.fork("pit"), w = z.x1 - z.x0, d = z.z1 - z.z0, sides = ["N", "S", "W", "E"]; // prettier-ignore
  const hit = (a, b) => a && b && a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], at = (s, u0, u1, deep) => (s === "N" ? [u0, z.z0, u1, z.z0 + deep] : s === "S" ? [u0, z.z1 - deep, u1, z.z1] : s === "W" ? [z.x0, u0, z.x0 + deep, u1] : [z.x1 - deep, u0, z.x1, u1]); // prettier-ignore
  // (what is put down already, and where a tale will put something, with a step before it)
  const used = [...K.taken, ...K.room.put.filter(p => p.place).map(p => [p.place[0] - 0.35, p.place[1] - 0.35, p.place[2] + 0.35, p.place[3] + 0.35])]; // prettier-ignore
  z.mouth = null;
  if (C && (C.first === z || C.last === z)) { const s = C.x ? (C.first === z ? "E" : "W") : C.first === z ? "S" : "N"; (z.mouthSide = s), (z.mouth = at(s, C.u - 0.8, C.u + 0.8, 1.3)); } // prettier-ignore
  // the stairs go down along one side, from a corner
  const run = 0.27, n = 10, rise = -z.floor / n, wide = 1.05; z.stair = null; // prettier-ignore
  for (const s of r.mix(sides)) for (const e of r.mix([0, 1])) {
    const x = s === "N" || s === "S", a = x ? z.x0 : z.z0, b = x ? z.x1 : z.z1, l = n * run, R = at(s, e ? b - l : a, e ? b : a + l, wide), foot = at(s, e ? b - l - 0.8 : a + l, e ? b - l : a + l + 0.8, wide); // prettier-ignore
    if (z.stair || b - a < l + 0.75 || hit(R, z.mouth) || hit(foot, null)) continue;
    const from = e ? b : a, dir = e ? -1 : 1, off = 0.72, m = x ? (R[1] + R[3]) / 2 : (R[0] + R[2]) / 2, head = x ? [from - dir * off, m] : [m, from - dir * off]; // prettier-ignore
    if (tailMeets([head[0] - 0.4, head[1] - 0.4, head[0] + 0.4, head[1] + 0.4], used)) continue;
    z.stair = { side: s, x, x0: R[0], z0: R[1], x1: R[2], z1: R[3], from, dir, run, rise, n, head };
  }
  if (!z.stair) return void (z.dead = true); // (never seen; then it is only a tank, railed all round)
  K.ways.push(z.stair.head);
  const S = [z.stair.x0, z.stair.z0, z.stair.x1, z.stair.z1];
  // the hall: a tower on a float beside one edge. The settling basin: a raft right across
  if (z.b === 0) for (const s of r.mix(sides)) { const x = s === "N" || s === "S", a = x ? z.x0 : z.z0, b = x ? z.x1 : z.z1, u = lerp(a + 1, b - 1, 0.35 + 0.3 * r()), R = at(s, u - 0.75, u + 0.75, 1.5); if (z.float || hit(R, S) || hit(R, z.mouth)) continue; const o = TAIL_OUT[s], ln = { N: z.z0, S: z.z1, W: z.x0, E: z.x1 }[s], p = x ? [u, ln - o[2] * 0.7] : [ln - o[0] * 0.7, u]; if (tailMeets([p[0] - 0.4, p[1] - 0.4, p[0] + 0.4, p[1] + 0.4], used)) continue; (z.float = { side: s, x, u, R, line: ln }), K.ways.push(p); } // prettier-ignore
  else for (const strict of [true, false]) for (const x of r.mix([true, false])) { // (first: not in front of the low way, where it would lift your head against the lintel)
     const a = x ? z.z0 : z.x0, b = x ? z.z1 : z.x1, lo = a + 0.7, hi = b - 0.7; for (let i = 0; i < 8 && !z.raft; i++) { const u = lerp(lo, hi, r()), R = x ? [z.x0, u - 0.6, z.x1, u + 0.6] : [u - 0.6, z.z0, u + 0.6, z.z1], ends = x ? [[z.x0 - 0.7, u], [z.x1 + 0.7, u]] : [[u, z.z0 - 0.7], [u, z.z1 + 0.7]]; if (z.raft || hit(R, S) || (strict && hit(R, z.mouth)) || ends.some(p => tailMeets([p[0] - 0.4, p[1] - 0.4, p[0] + 0.4, p[1] + 0.4], used))) continue; (z.raft = { x, u, R, low: !!hit(R, z.mouth) }), K.ways.push(...ends); } } // prettier-ignore
}
// a pit lined with tiles: walls, floor, stairs with their gate that swims, rails, marks as deep as it is, the water itself
function tailPitBuild(K, z) {
  const { r, rnd } = K, C = TAILC2, S = z.stair, y0 = z.floor, W = tailDeckOf(K.room), cul = z.mouthSide ? W.water.cul : null; // prettier-ignore
  r.box(z.x0 - 0.2, y0 - 0.25, z.z0 - 0.2, z.x1 + 0.2, y0 - 0.03, z.z1 + 0.2, C.dark, { wear: 0.4 });
  tailCut(z.x0, z.x1, 0.8, (a, b, i) => tailCut(z.z0, z.z1, 0.8, (c, d, j) => { const k = hash(a * 5 + c * 3); r.box(a + 0.008, y0 - 0.05, c + 0.008, b - 0.008, y0, d - 0.008, tailDim([0.27, 0.27, 0.2], 0.7 + 0.5 * k), { wear: 1, wet: 0.6 + 0.4 * (k > 0.5), rim: 0.15 }); })); // prettier-ignore
  // silt in the corners, what the water left
  for (let i = 0; i < 9; i++) { const x = lerp(z.x0 + 0.4, z.x1 - 0.4, rnd() ** 0.6), q = lerp(z.z0 + 0.4, z.z1 - 0.4, rnd()), l = 0.3 + 0.5 * rnd(); r.box(x - l, y0, q - l * 0.6, x + l, y0 + 0.012 + 0.002 * i, q + l * 0.6, tailDim([0.2, 0.16, 0.1], 0.8 + 0.5 * rnd()), { kind: "cloth", solid: false, rim: 0, turn: [0, rnd() * 3, 0] }); } // prettier-ignore
  const gaps = { N: [], S: [], W: [], E: [] }, lines = { N: z.z0, S: z.z1, W: z.x0, E: z.x1 }; // prettier-ignore
  for (const s of ["N", "S", "W", "E"]) {
    const x = s === "N" || s === "S", put = wallFace(r, s, lines[s]), a = x ? z.x0 : z.z0, b = x ? z.x1 : z.z1, hole = z.mouthSide === s ? [cul.u - 0.7, cul.u + 0.7] : null; // prettier-ignore
    for (const [p, q, v] of hole ? [[a - 0.2, hole[0], y0 - 0.2], [hole[1], b + 0.2, y0 - 0.2], [hole[0], hole[1], TAILAQ.roof]] : [[a - 0.2, b + 0.2, y0 - 0.2]]) put(p, v, -0.2, q, -0.02, 0, C.dark, { wear: 0.4 });
    tailTiles(put, a + 0.03, b - 0.03, y0, -0.03, { s: 0.5, t: 0.36, line: -0.32, seed: lines[s] + a, skip: (p, v, q, w) => hole && q > hole[0] - 0.02 && p < hole[1] + 0.02 && v < TAILAQ.roof });
    put(a, -0.03, -0.1, b, 0.035, 0.05, C.copper, TAILS); // (the lip)
    if (s !== S.side || b - a > 5) tailLevels(put, s === S.side ? (S.dir > 0 ? b - 0.9 : a + 0.4) : lerp(a + 0.4, b - 1.1, hole ? (cul.u > (a + b) / 2 ? 0.05 : 0.95) : 0.25 + 0.5 * rnd()), y0, -0.1, 0.022, 0.26);
    if (hole) { put(hole[0] - 0.12, y0, 0, hole[0], TAILAQ.roof + 0.14, 0.12, C.copper, TAILS), put(hole[1], y0, 0, hole[1] + 0.12, TAILAQ.roof + 0.14, 0.12, C.copper, TAILS), put(hole[0], TAILAQ.roof, 0, hole[1], TAILAQ.roof + 0.14, 0.12, C.copper, TAILS); } // prettier-ignore
  }
  // the stairs: ten steps of tile with a copper edge, on a block
  for (let i = 0; i < S.n; i++) { const a = S.from + S.dir * i * S.run, b = a + S.dir * S.run, y = -(i + 1) * S.rise, c = i % 2 ? C.white : C.green, k = clamp((-0.6 - y) / 1.4 + 0.3, 0, 0.85), col = [0, 1, 2].map(m => lerp(c[m], C.brown[m], k) * 0.8); if (y - y0 > 0.02) S.x ? r.box(a, y0, S.z0, b, y, S.z1, col, TAILW) : r.box(S.x0, y0, a, S.x1, y, b, col, TAILW); const e = b - S.dir * 0.03; S.x ? r.box(e, y - 0.03, S.z0, b + S.dir * 0.012, y + 0.004, S.z1, C.copper, TAILS) : r.box(S.x0, y - 0.03, e, S.x1, y + 0.004, b + S.dir * 0.012, C.copper, TAILS); } // prettier-ignore
  const end = S.x ? (S.dir > 0 ? "W" : "E") : S.dir > 0 ? "N" : "S", span = S.x ? [S.z0, S.z1] : [S.x0, S.x1]; // prettier-ignore
  gaps[end].push(span);
  if (z.float) gaps[z.float.side].push([z.float.u - 0.75, z.float.u + 0.75]);
  if (z.raft) for (const s of z.raft.x ? ["W", "E"] : ["N", "S"]) gaps[s].push([z.raft.u - 0.6, z.raft.u + 0.6]);
  for (const s of ["N", "S", "W", "E"]) { const x = s === "N" || s === "S", o = TAIL_OUT[s]; tailPitRail(r, x ? 0 : 2, lines[s] - (x ? o[2] : o[0]) * 0.07, (x ? z.x0 : z.z0) - 0.07, (x ? z.x1 : z.z1) + 0.07, 0, gaps[s]); } // prettier-ignore
  // gates: bars on a float. up(z): 0 lies under the lip, 1 stands across
  const gate = (s, u0, u1, up) => {
    const x = s === "N" || s === "S", o = TAIL_OUT[s], l = lines[s] + (x ? o[2] : o[0]) * 0.1, m = new Mover("swimGate", K.r, [0, -1.35, 0]), B = (a, v, b, w, k, c) => (x ? m.box(a, v, l - k, b, w, l + k, c, TAILW) : m.box(l - k, v, a, l + k, w, b, c, TAILW)); // prettier-ignore
    for (const v of [0.08, 0.5, 0.94]) B(u0 + 0.03, v, u1 - 0.03, v + 0.05, 0.02, C.red);
    tailCut(u0 + 0.04, u1 - 0.04, 0.16, (a, b) => B((a + b) / 2 - 0.012, 0.08, (a + b) / 2 + 0.012, 0.98, 0.012, C.iron));
    B(u0 + 0.05, -0.12, u1 - 0.05, 0.06, 0.05, C.crust);
    K.mover(m);
    return dt => { const w = up(), v = 1.35 * w - 1.35; m.at[1] += clamp(v - m.at[1], -dt * 1.8 - (dt ? 0 : 9), dt * 1.8 + (dt ? 0 : 9)); }; // prettier-ignore
  };
  const inside = () => TAIL.W === W && BODY.y < -0.12 && BODY.x > z.x0 && BODY.x < z.x1 && BODY.z > z.z0 && BODY.z < z.z1, moves = [gate(end, ...span, () => (z.depth > 0.8 && !inside() ? 1 : 0))]; // prettier-ignore
  // the water, and what it throws on the ceiling
  moves.push(tailWaterFace(K, z));
  if (z.float) moves.push(tailFloatBuild(K, z));
  if (z.raft) { moves.push(tailRaftBuild(K, z)); for (const s of z.raft.x ? ["W", "E"] : ["N", "S"]) moves.push(gate(s, z.raft.u - 0.6, z.raft.u + 0.6, () => (z.y > -0.35 || (inside() && 0) ? 0 : 1))); } // prettier-ignore
  if (cul && !cul.r) tailCulvertBuild(K, cul);
  if (cul) moves.push(tailShutBuild(K, z, cul));
  z.set = (q, dt) => { for (const f of moves) f(dt); };
  // what lies on the bottom
  tailSunk(K, z);
}
// the face of the water in zone z: one dark skin that goes up and down, foam where it comes in, and its light on the ceiling
function tailWaterFace(K, z) {
  const { r, rnd } = K, C = TAILC2, m = new Mover("water", r, [0, z.y, 0]), F = new Mover("pour", r, [0, 0, 0]); // prettier-ignore
  m.box(z.x0 + 0.02, -0.04, z.z0 + 0.02, z.x1 - 0.02, 0, z.z1 - 0.02, z.pit ? C.water : tailDim(C.water, 1.15), { wet: 1, solid: false, rim: 0, wear: 0 });
  // a bright line where it touches the tiles
  for (const [a, b, c, d] of [[z.x0, z.z0, z.x1, z.z0 + 0.035], [z.x0, z.z1 - 0.035, z.x1, z.z1], [z.x0, z.z0, z.x0 + 0.035, z.z1], [z.x1 - 0.035, z.z0, z.x1, z.z1]]) m.box(a + 0.022, 0, b + 0.022, c - 0.022, 0.0012, d - 0.022, [0.42, 0.62, 0.58], { kind: "cloth", solid: false, rim: 0 });
  // leaves of rust and lime that drift on it
  for (let i = 0; i < (z.x1 - z.x0) * (z.z1 - z.z0) * 0.5; i++) { const x = lerp(z.x0 + 0.2, z.x1 - 0.2, rnd()), q = lerp(z.z0 + 0.2, z.z1 - 0.2, rnd()), s = 0.015 + 0.05 * rnd() ** 2; m.box(x - s, 0.0005, q - s * 0.6, x + s, 0.003, q + s * 0.6, tailDim(C.crust, 0.5 + 0.5 * rnd()), { kind: "cloth", solid: false, rim: 0, turn: [0, rnd() * 3, 0] }); } // prettier-ignore
  K.mover(m);
  // where it comes in: a spout in the wall of the basin with a tongue of white water
  const sp = z.pit ? tailSpout(K, z) : null, L = r.lamp((z.x0 + z.x1) / 2, z.floor + 0.7, (z.z0 + z.z1) / 2, { dir: [0, 1, 0], cone: 178, power: z.pit ? 7 : 3.4, reach: z.pit ? 8 : 5, c: TAIL_COLD, pure: true, fill: 0.55, shadow: false, on: 1 }); // prettier-ignore
  K.light(L, { own: true }), (L.bare = true);
  const shine = tailShimmer(K, z);
  let t = rnd() * 9; // prettier-ignore
  return dt => {
    t += dt;
    m.hidden = z.depth < 0.03;
    m.at[1] = z.y + 0.004 * Math.sin(t * 1.3);
    L.at[1] = z.y + (z.pit ? 0.75 : 0.5);
    L.on = clamp(z.depth * 3, z.pit ? 0.6 : 0.3, 1) * (0.86 + 0.09 * Math.sin(t * 1.9) + 0.05 * Math.sin(t * 4.3));
    if (sp) sp(dt, t);
    shine(dt, t);
  };
}
// a pipe's mouth over the lip of pit z, and the water that falls out of it while it fills
function tailSpout(K, z) {
  const { r } = K, C = TAILC2, S = z.stair, side = ["N", "S", "W", "E"].find(s => s !== S.side && s !== z.mouthSide && !(z.float && z.float.side === s) && !(z.raft && (z.raft.x ? "WE" : "NS").includes(s))) || (S.side === "N" ? "S" : "N"), x = side === "N" || side === "S", put = wallFace(r, side, { N: z.z0, S: z.z1, W: z.x0, E: z.x1 }[side]), a = x ? z.x0 : z.z0, b = x ? z.x1 : z.z1, u = S.dir > 0 ? b - 0.75 : a + 0.75; // prettier-ignore
  put(u - 0.24, -0.78, 0, u + 0.24, -0.34, 0.1, C.verd, TAILS), put(u - 0.18, -0.72, 0.1, u + 0.18, -0.4, 0.3, C.copper, TAILS), put(u - 0.13, -0.67, 0.3, u + 0.13, -0.45, 0.305, BLACK, SOFT);
  for (let i = 0; i < 5; i++) put(u - 0.1 + 0.02 * i, z.floor + 0.1, 0.015, u - 0.06 + 0.035 * i, -0.8, 0.024 + 0.001 * i, tailDim(C.verd, 0.6 + 0.1 * i), { kind: "cloth", solid: false, rim: 0 });
  const ms = [0, 1].map(j => { const m = new Mover("pour", r, [0, 0, 0]), q = wallFace({ box: (...e) => m.box(...e) }, side, put.line); for (let i = 0; i < 9; i++) { const f = i / 8, d = 0.3 + 0.36 * Math.sqrt(f), v = -0.56 - 2.0 * f; for (let e = 0; e < 3; e++) { const c = u - 0.09 + 0.08 * e + 0.02 * Math.sin(i * 2 + j * 3 + e); q(c - 0.03, v - 0.26, d + 0.02 * ((i + e + j) % 2), c + 0.035, v + 0.02, d + 0.035, tailDim([0.62, 0.8, 0.82], 0.7 + 0.35 * hash(i * 3 + e + j * 7)), { solid: false, rim: 0, kind: "cloth" }); } } for (let i = 0; i < 8; i++) { const e = (i / 8) * 6.28 + j * 0.4; q(u + Math.cos(e) * 0.22 - 0.07, 0, 0.7 + Math.sin(e) * 0.2 - 0.06, u + Math.cos(e) * 0.22 + 0.07, 0.012, 0.7 + Math.sin(e) * 0.2 + 0.06, [0.6, 0.74, 0.74], { solid: false, kind: "cloth", rim: 0 }).foam = true; } m.hidden = true; return K.mover(m); }); // prettier-ignore
  return (dt, t) => { const on = z.up && !(tailWarnOf(z) > 0), f = Math.floor(t * 9) & 1; ms[0].hidden = !on || !!f; ms[1].hidden = !on || !f; }; // prettier-ignore
}
// how long till the water starts to move
const tailWarnOf = z => { const W = tailDeckOf(z.room); return W ? W.water.warn : 0; }; // prettier-ignore
// light that moves on the ceiling over water: two nets of soft bright cells that slide over each other. It thins out with the water
function tailShimmer(K, z) {
  const { r, rnd } = K, y = K.h - (K.h > 4 ? 0.26 : 0.125), ms = [0, 1].map(j => { // prettier-ignore
    const m = new Mover("shimmer", r, [0, 0, 0]), S = z.pit ? 0.62 : 0.5, nx = Math.max(3, Math.round((z.x1 - z.x0) / S)), nz = Math.max(3, Math.round((z.z1 - z.z0) / S)), at = []; // prettier-ignore
    for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) at.push([lerp(z.x0 + 0.2, z.x1 - 0.2, i / nx) + (rnd() - 0.5) * S * 0.95, lerp(z.z0 + 0.2, z.z1 - 0.2, k / nz) + (rnd() - 0.5) * S * 0.95]);
    const lay = (a, b) => {
      if (rnd() < 0.24) return;
      const x = (a[0] + b[0]) / 2, q = (a[1] + b[1]) / 2, l = len2(b[0] - a[0], b[1] - a[1]) / 2, w = (z.pit ? 0.007 : 0.004) + (z.pit ? 0.018 : 0.01) * rnd() ** 2, out = Math.max(Math.abs(x - (z.x0 + z.x1) / 2) / (z.x1 - z.x0), Math.abs(q - (z.z0 + z.z1) / 2) / (z.z1 - z.z0)) * 2; // prettier-ignore
      if (x - l < K.x0 + 0.15 || x + l > K.x1 - 0.15 || q - l < K.z0 + 0.15 || q + l > K.z1 - 0.15) return;
      m.box(x - l, y - 0.003 - 0.001 * j, q - w, x + l, y, q + w, [0.2, 0.44, 0.44], { glow: (0.014 + 0.036 * rnd() ** 2) * (1.25 - out), solid: false, rim: 0, turn: [0, -Math.atan2(b[1] - a[1], b[0] - a[0]), 0] }).lampless = true;
    };
    for (let i = 0; i <= nx; i++) for (let k = 0; k <= nz; k++) { const a = at[i * (nz + 1) + k]; if (i < nx) lay(a, at[(i + 1) * (nz + 1) + k]); if (k < nz) lay(a, at[i * (nz + 1) + k + 1]); } // prettier-ignore
    return K.mover(m);
  });
  return (dt, t) => ms.forEach((m, j) => { m.hidden = z.depth < [0.05, 0.36][j]; m.at[0] = 0.13 * Math.sin(t * (0.5 + 0.13 * j) + j * 2.1); m.at[2] = 0.13 * Math.sin(t * (0.41 + 0.17 * j) + j); }); // prettier-ignore
}
// the tower on its float: a platform that lies a step above the edge when the pit is empty, and stands at the gallery when it is full
function tailFloatBuild(K, z) {
  const F = z.float, C = TAILC2, m = new Mover("tower", K.r, [(F.R[0] + F.R[2]) / 2, 0.3, (F.R[1] + F.R[3]) / 2]), o = TAIL_OUT[F.side], e = 0.71; // prettier-ignore
  m.box(-e, -0.07, -e, e, 0, e, [0.36, 0.3, 0.2], { kind: "deck", wear: 1 });
  for (const x of [-1, 1]) for (const q of [-1, 1]) m.box(x * 0.62 - 0.035, -2.6, q * 0.62 - 0.035, x * 0.62 + 0.035, -0.07, q * 0.62 + 0.035, C.verd, TAILW);
  for (const v of [-1.75, -0.9]) for (const s of [-1, 1]) (m.box(-0.62, v, s * 0.62 - 0.02, 0.62, v + 0.05, s * 0.62 + 0.02, C.iron, TAILS), m.box(s * 0.62 - 0.02, v, -0.62, s * 0.62 + 0.02, v + 0.05, 0.62, C.iron, TAILS)); // prettier-ignore
  // its float: four drums, copper, green at the seams
  for (const x of [-1, 1]) for (const t of [0, 0.785]) m.box(x * 0.4 - 0.24, -2.86, -0.68, x * 0.4 + 0.24, -2.56, 0.68, tailDim(C.copper, t ? 0.9 : 0.75), { wear: 1, solid: false, turn: [0, 0, t] });
  m.box(-0.66, -2.84, -0.5, 0.66, -2.6, 0.5, C.iron, TAILW);
  // rails on three sides, a skirt of slats on the fourth: it shuts the gap in the edge while the tower is up
  for (const s of ["N", "S", "W", "E"]) { const q = TAIL_OUT[s], x = s === "N" || s === "S", l = 0.68; if (s === F.side) { tailCut(-0.7, 0.7, 0.14, (a, b) => (x ? m.box(a + 0.02, -2.5, -q[2] * l - 0.012, b - 0.02, -0.07, -q[2] * l + 0.012, C.iron, TAILW) : m.box(-q[0] * l - 0.012, -2.5, a + 0.02, -q[0] * l + 0.012, -0.07, b - 0.02, C.iron, TAILW))); continue; } for (const v of [0.5, 0.98]) x ? m.box(-0.7, v, -q[2] * l - 0.02, 0.7, v + 0.045, -q[2] * l + 0.02, v > 0.9 ? C.copper : C.verd, TAILW) : m.box(-q[0] * l - 0.02, v, -0.7, -q[0] * l + 0.02, v + 0.045, 0.7, v > 0.9 ? C.copper : C.verd, TAILW); for (const u of [-0.68, 0, 0.64]) x ? m.box(u, 0, -q[2] * l - 0.02, u + 0.04, 1.0, -q[2] * l + 0.02, C.verd, TAILW) : m.box(-q[0] * l - 0.02, 0, u, -q[0] * l + 0.02, 1.0, u + 0.04, C.verd, TAILW); } // prettier-ignore
  // hazard paint on the edge you step over, a small lamp on a post
  { const x = F.side === "N" || F.side === "S", l = -(x ? o[2] : o[0]); x ? m.box(-0.7, 0, l * 0.6 - 0.09, 0.7, 0.004, l * 0.6 + 0.09, [0.75, 0.5, 0.15], { kind: "hazard", solid: false, wear: 1 }) : m.box(l * 0.6 - 0.09, 0, -0.7, l * 0.6 + 0.09, 0.004, 0.7, [0.75, 0.5, 0.15], { kind: "hazard", solid: false, wear: 1 }); } // prettier-ignore
  Object.assign(m.box(-0.045, 1.03, -0.045, 0.045, 1.14, 0.045, TAIL_WARM, { glow: 0.6, solid: false }), { lampless: true });
  m.list[m.list.length - 1].a = m.list[m.list.length - 1].a.map((v, i) => v + (i === 1 ? 0 : i ? 0.64 * (F.side === "S" ? -1 : 1) : 0.64 * (F.side === "E" ? -1 : 1))), (m.list[m.list.length - 1].b = m.list[m.list.length - 1].b.map((v, i) => v + (i === 1 ? 0 : i ? 0.64 * (F.side === "S" ? -1 : 1) : 0.64 * (F.side === "E" ? -1 : 1))));
  K.mover(m), (F.m = m);
  return () => void (m.at[1] = 0.3 + 2.4 * clamp((z.y + 2.1) / 1.95, 0, 1));
}
// a raft of drums and planks right across the settling basin: on the bottom when it is empty or knee-deep (low enough to step over: it would cut the basin in two), a bridge when it is full
function tailRaftBuild(K, z) {
  const F = z.raft, C = TAILC2, m = new Mover("raft", K.r, [0, 0, 0]), [x0, z0, x1, z1] = F.R, B = (a, v, c, b, w, d, col, o) => (F.x ? m.box(lerp(x0, x1, a), v, z0 + c * 1.2, lerp(x0, x1, b), w, z0 + d * 1.2, col, o) : m.box(x0 + c * 1.2, v, lerp(z0, z1, a), x0 + d * 1.2, w, lerp(z0, z1, b), col, o)); // prettier-ignore
  const n = Math.round((F.x ? x1 - x0 : z1 - z0) / 0.26);
  for (let i = 0; i < n; i++) B((i + 0.03) / n + 0.004, -0.05, 0.02 + 0.03 * hash(i), (i + 0.93) / n - 0.004, 0.0, 0.98 - 0.03 * hash(i * 3), tailDim([0.4, 0.3, 0.19], 0.7 + 0.5 * hash(i * 7)), TAILW);
  for (const c of [0.12, 0.8]) B(0.02, -0.11, c, 0.98, -0.05, c + 0.08, C.iron, TAILS);
  for (let i = 0; i < 4; i++) for (const t of [0, 1]) B((i + 0.2 + t * 0.03) / 4, -0.25 + t * 0.03, 0.1 - t * 0.04, (i + 0.8 - t * 0.03) / 4, -0.11 - t * 0.03, 0.9 + t * 0.04, tailDim(C.copper, 0.8 + 0.15 * t), TAILS);
  K.mover(m), (F.m = m);
  return () => void (m.at[1] = Math.max(z.floor + (F.low ? 0.08 : 0.25), Math.min(z.y + lerp(F.low ? -0.34 : -0.2, 0.135, clamp((z.depth - 0.42) / 1.2, 0, 1)), -0.01)));
}
// the low way from pit to pit, a room of its own under the others
function tailCulvertBuild(K, C) {
  const T = TAILC2, y0 = TAILAQ.deep, top = TAILAQ.roof, r = (C.r = new Room("culvert", C.x ? [C.a, C.u - 0.95, C.b, C.u + 0.95, y0 - 0.4, -0.35] : [C.u - 0.95, C.a, C.u + 0.95, C.b, y0 - 0.4, -0.35], [0.04, 0.062, 0.066])); // prettier-ignore
  r.haze = 0.012;
  const B = (u0, v0, d0, u1, v1, d1, c, o) => (C.x ? r.box(u0, v0, C.u + d0, u1, v1, C.u + d1, c, o) : r.box(C.u + d0, v0, u0, C.u + d1, v1, u1, c, o)), a = C.a + 0.2, b = C.b - 0.2; // prettier-ignore
  B(a, y0 - 0.25, -0.95, b, y0, 0.95, [0.17, 0.16, 0.12], { wear: 1, wet: 0.9 }), B(a, top, -0.95, b, top + 0.15, 0.95, T.dark, { wear: 0.5 });
  for (const s of [-1, 1]) { B(a, y0, s * 0.7, b, top, s * 0.95, T.dark, { wear: 0.5 }); const put = wallFace(r, C.x ? (s < 0 ? "N" : "S") : s < 0 ? "W" : "E", C.u + s * 0.7); tailTiles(put, a, b, y0, top - 0.05, { s: 0.55, t: 0.4, line: top - 0.4, seed: C.a + s }); } // prettier-ignore
  // rings of copper where the lengths meet, a runnel of water, one lamp in a cage that burns by itself
  tailCut(a, b, 1.3, (p, q, i) => { for (const s of [-1, 1]) B(p - 0.05, y0, s * 0.62, p + 0.05, top, s * 0.7, T.copper, TAILS); B(p - 0.05, top - 0.07, -0.62, p + 0.05, top, 0.62, T.copper, TAILS); B(p + 0.1, y0, -0.2, q - 0.1, y0 + 0.006, 0.22, T.water, { wet: 1, solid: false, rim: 0 }); }); // prettier-ignore
  const m = (a + b) / 2, g = B(m - 0.12, top - 0.13, -0.05, m + 0.12, top - 0.07, 0.05, [0.6, 0.95, 0.95], { glow: 0.4, solid: false }); // prettier-ignore
  r.lamp(C.x ? m : C.u, top - 0.2, C.x ? C.u : m, { power: 5, reach: 6.5, c: TAIL_COLD, pure: true, cone: 178, fill: 0.6, face: g, shadow: false, own: true });
}
// the shutter of the low way at pit z: down as soon as this pit holds more than you can wade in
function tailShutBuild(K, z, C) {
  const T = TAILC2, m = new Mover("sluiceShut", K.r, [0, 0, 0]), first = C.first === z, u = first ? C.a - 0.0 : C.b, s = first ? 1 : -1, B = (d0, v0, a, d1, v1, b, c) => (C.x ? m.box(u + s * d0, v0, C.u + a, u + s * d1, v1, C.u + b, c, TAILW) : m.box(C.u + a, v0, u + s * d0, C.u + b, v1, u + s * d1, c, TAILW)), h = TAILAQ.roof - TAILAQ.deep; // prettier-ignore
  for (let i = 0; i < 6; i++) B(0.04, (i * h) / 6 + 0.005, -0.69, 0.1, ((i + 1) * h) / 6 - 0.005, 0.69, tailDim(T.verd, 0.7 + 0.12 * (i % 2)));
  for (const a of [-0.4, 0.3]) B(0.02, 0.1, a, 0.115, h - 0.1, a + 0.1, T.copper);
  K.mover(m);
  let was = 0; // prettier-ignore
  const inTheWay = () => TAIL.W && BODY.y < -0.5 && Math.abs((C.x ? BODY.x : BODY.z) - u) < 0.45 && Math.abs((C.x ? BODY.z : BODY.x) - C.u) < 0.9;
  return dt => {
    const Q = tailDeckOf(z.room).water, shut = z.depth > 0.62 || (Q.k < 1 && z.up && Q.warn < 1.2) ? 1 : 0, y = shut ? TAILAQ.deep : TAILAQ.deep + h + 0.02; // prettier-ignore
    if (shut !== was) { (was = shut), dt && (sfx("tailSettle", C.x ? [u, -1.6, C.u] : [C.u, -1.6, u], 0.9), shut && tailInCulvert(C, BODY.x, BODY.y, BODY.z) && tailOnceTell("shutin", "The shutters come down while it fills. Wait.", 4)); } // prettier-ignore
    if (!dt) return void (m.at[1] = y);
    if (shut && inTheWay()) return;
    m.at[1] += clamp(y - m.at[1], -dt * 1.5, dt * 0.8);
  };
}
// what lay on the bottom all these years: a find of the plan is laid there, or a small one of our own; cups, a boot, a tin
function tailSunk(K, z) {
  const { r, rnd } = K, S = z.stair, y = z.floor, sp = []; // prettier-ignore
  for (let i = 0; i < 60 && sp.length < 7; i++) { const x = lerp(z.x0 + 0.5, z.x1 - 0.5, rnd()), q = lerp(z.z0 + 0.5, z.z1 - 0.5, rnd()), R = [x - 0.45, q - 0.45, x + 0.45, q + 0.45]; if (!tailMeets(R, [[S.x0 - 0.7, S.z0 - 0.7, S.x1 + 0.7, S.z1 + 0.7], z.mouth, z.float && z.float.R, z.raft && z.raft.R].filter(Boolean)) && sp.every(p => len2(p[0] - x, p[1] - q) > 0.75)) sp.push([x, q]); } // prettier-ignore
  if (sp.length) { let p = K.room.put.find(v => v.what === "loot" && v.id !== "prize"); if (!p) K.room.put.push((p = { what: "loot", id: "sunk" + z.b, data: { parts: 3 } })); K.place(p, sp[0][0], sp[0][1], rnd() * 6.28, y); } // prettier-ignore
  sp.slice(1).forEach(([x, q], i) => { if (i % 3 === 0) for (let j = 0; j < 5; j++) { const a = x + (rnd() - 0.5) * 0.6, b = q + (rnd() - 0.5) * 0.6; r.box(a - 0.035, y, b - 0.035, a + 0.035, y + 0.09, b + 0.035, tailDim(TINNY, 0.6 + 0.4 * rnd()), { solid: false, wear: 1, turn: [rnd() < 0.5 ? 1.57 : 0, rnd() * 3, 0] }); } else if (i % 3 === 1) modelAt(r, "boots", x, y, q, "N", { solid: false }); else tailLitter({ box: (a, b, c, d, e, f, k, o) => r.box(a, b + y, c, d, e + y, f, k, o) }, x, q, 0.3, 7, rnd, [TAILC2.brown, TAILC2.crust, TAILC2.verd]); }); // prettier-ignore
}

const TAIL_UNSEEN = [0, -50, 0]; // (where a use is that you are not on the floor for)
// ---------- the sluice wheel, and the board that shows where the water is ----------
// s: a stretch of wall 1.7 wide. y: the floor it stands on. The three tubes: the hall, the settling basin, the low ring
function tailSluice(K, s, y = 0, high = false) {
  const p = s.put, m = (s.a + s.b) / 2, C = TAILC2, W = tailDeckOf(K.room), Q = W.water, ns = p.side === "N" || p.side === "S", ax = ns ? 2 : 0, u = m - 0.38; // prettier-ignore
  p(u - 0.46, y + 0.7, 0.03, u + 0.46, y + 1.62, 0.075, tailDim(C.green, 0.75), TAILW), p(u - 0.13, y, 0.05, u + 0.13, y + 0.9, 0.2, C.copper, TAILW), p(u - 0.19, y + 0.98, 0.07, u + 0.19, y + 1.34, 0.2, C.verd, TAILW);
  const at = tailAt(p, u, y + 1.16, 0.3), wh = new Mover("sluice", K.r, at); // prettier-ignore
  tailWheel(wh, ax, 0.36, 0.045, C.red, { t: 0.05, spokes: 3, spoke: tailDim(C.red, 0.8), hub: RIM, n: 16 }), K.mover(wh);
  // the board: a white slab, three tubes of glass, over each a sign of what it is: a square, two squares, a ring of dots
  const b0 = m + 0.18, b1 = m + 0.86, face = (a, v, d, b, w, e, c, o) => p(a, y + v, d, b, y + w, e, c, o); // prettier-ignore
  face(b0, 0.78, 0.03, b1, 1.74, 0.07, C.white, TAILS), face(b0 - 0.03, 1.74, 0.03, b1 + 0.03, 1.78, 0.1, C.copper, TAILS), face(b0 - 0.03, 0.74, 0.03, b1 + 0.03, 0.78, 0.1, C.copper, TAILS);
  for (let i = 0; i < 3; i++) {
    const c = b0 + 0.13 + i * 0.21, ink = C.dark; // prettier-ignore
    face(c - 0.03, 0.9, 0.07, c + 0.03, 1.44, 0.12, tailDim(C.dark, 1.4), SOFT);
    if (i === 0) face(c - 0.05, 1.53, 0.07, c + 0.05, 1.63, 0.076, ink, SOFT); // prettier-ignore
    if (i === 1) for (const e of [-0.035, 0.035]) face(c + e - 0.025, 1.54, 0.07, c + e + 0.025, 1.62, 0.076, ink, SOFT);
    if (i === 2) for (let j = 0; j < 8; j++) { const a = (j / 8) * 6.283; face(c + Math.cos(a) * 0.05 - 0.013, 1.58 + Math.sin(a) * 0.05 - 0.013, 0.07, c + Math.cos(a) * 0.05 + 0.013, 1.58 + Math.sin(a) * 0.05 + 0.013, 0.076, ink, SOFT); } // prettier-ignore
    const g = new Mover("level", K.r, tailAt(p, c, y + 0.91, 0)), q = wallFace({ box: (...e) => g.box(...e) }, p.side, 0); // prettier-ignore
    q(-0.022, 0, 0.12, 0.022, 0.52, 0.132, [0.35, 0.92, 0.95], { glow: 0.35, solid: false }).lampless = true;
    g.mat = new Float32Array([1, 0, 0, 0, 0, 0.05, 0, 0, 0, 0, 1, 0, g.at[0], g.at[1], g.at[2], 1]), (g.b = i), K.mover(g), (Q.gauges ||= []).push(g);
  }
  // an arrow that says which way round
  for (let j = 0; j < 3; j++) face(b0 + 0.21 + j * 0.02, 0.82 + 0 * j, 0.07, b0 + 0.46 - j * 0.0, 0.835, 0.0745 + 0.0002 * j, C.red, SOFT);
  const V = { at, front: tailMid({ ...s, a: u - 0.1, b: u + 0.1 }, 0.72), room: K.room, high, spin: 0 }, name = ["the hall", "the settling basin", "the low ring"].map((n, b) => (Q.zones.some(z => z.b === b) ? n : "the tanks below")); // prettier-ignore
  Q.wheels.push(V);
  let a = 0, hot = 0; // prettier-ignore
  K.tick(dt => { if (V.spin > 0) { V.spin = Math.max(0, V.spin - dt / 1.6); a += dt * 5 * Math.min(1, V.spin * 3); tailSpin(wh, ax, a); } }); // prettier-ignore
  void hot;
  tailSpin(wh, ax, 0);
  K.use({ at: high ? () => (BODY.y > 1.2 ? at : TAIL_UNSEEN) : at, near: 1.9, say: () => (Q.warn > 0 || Q.k < 1 ? "" : "Send the water to " + name[(Q.at + 1) % 3]), touch: () => ({ at: tailAt(p, u - 0.2, y + 1.42, 0.34), n: TAIL_OUT[p.side], form: "hook", hold: 0.9 }), go: () => { if (Q.warn > 0 || Q.k < 1) return; (V.spin = 1), sfx("tailSluice", at, 0.9), tailLoud(at[0], at[2], 9), tailSluiceGo(W); } }); // prettier-ignore
  return V;
}
// a stretch of wall with no window in it, if there is one
function tailBlindWall(K, len, deep, o) {
  const no = [];
  let s = null;
  for (let i = 0; i < 9; i++) { s = K.along(len, deep, o); if (!s || !(K.room.panes || []).some(p => p.side === s.side && p.u + p.w / 2 > s.a - 0.1 && p.u - p.w / 2 < s.b + 0.1)) break; no.push(s), (s = null); } // prettier-ignore
  for (const v of no) K.free(v.took);
  return s || K.along(len, deep, o);
}
// a stretch of wall for a sluice wheel: always one, whatever must give way
function tailSluiceSpot(K) {
  for (const deep of [0.5, 0.3, 0.12]) { const s = (deep > 0.4 ? tailMust(K, () => tailBlindWall(K, 1.75, deep, { reach: true })) : tailBlindWall(K, 1.75, deep, { reach: true })); if (s && !s.shut) return s; } // prettier-ignore
  // (the net of the furniture is coarse: a flat thing between two doors may still go there)
  for (const side of ["N", "S", "W", "E"]) for (let ns = side === "N" || side === "S", a = (ns ? K.x0 : K.z0) + 0.2; a + 1.75 < (ns ? K.x1 : K.z1) - 0.2; a += 0.25) { const b = a + 1.75, R = side === "N" ? [a, K.z0, b, K.z0 + 0.3] : side === "S" ? [a, K.z1 - 0.3, b, K.z1] : side === "W" ? [K.x0, a, K.x0 + 0.3, b] : [K.x1 - 0.3, a, K.x1, b]; if (K.doors.some(d => d.side === side && Math.abs(d.at - (a + b) / 2) < d.w / 2 + 1.05) || tailMeets(R, K.taken) || (K.room.torn && K.room.torn.side === side)) continue; return { side, a, b, put: K.wall[side], x0: R[0], z0: R[1], x1: R[2], z1: R[3], took: K.take(...R) }; } // prettier-ignore
  return null;
}

// ---------- pieces ----------
// a globe in a cage on the wall. o.c, o.power, o.own (burns without the ship)
function tailGlobe(K, p, u, v, o = {}) {
  const c = o.c || TAIL_COLD, C = TAILC2; // prettier-ignore
  p(u - 0.09, v - 0.09, 0.03, u + 0.09, v + 0.09, 0.07, C.copper, TAILS), p(u - 0.03, v + 0.02, 0.07, u + 0.03, v + 0.08, 0.2, C.copper, TAILS);
  const f = p(u - 0.06, v - 0.1, 0.1, u + 0.06, v + 0.02, 0.22, c.map(q => 0.4 + 0.6 * q), { glow: 0.42, solid: false }); // prettier-ignore
  for (const e of [-0.07, 0.058]) p(u + e, v - 0.11, 0.09, u + e + 0.012, v + 0.03, 0.235, C.verd, SOFT);
  p(u - 0.07, v - 0.125, 0.09, u + 0.07, v - 0.11, 0.235, C.verd, SOFT);
  return K.light(K.r.lamp(...tailAt(p, u, v - 0.1, 0.42), { power: 6, reach: 6.5, c, cone: 178, dir: TAIL_OUT[p.side].map((q, i) => (i === 1 ? -0.7 : q)), fill: 0.45, shadow: false, ...o, face: f }), { own: !!o.own });
}
// globes along the walls of a room, n of them, by turns cold and warm
function tailGlobes(K, n, o = {}) {
  const { rnd } = K;
  for (let i = 0; i < n; i++) { const w = lerp(K.x0 + 0.8, K.x1 - 0.8, (i + 0.5) / n), z = i % 2 ? K.z1 - 0.3 : K.z0 + 0.3, s = tailBareWall(K, K.w >= K.d ? w : i % 2 ? K.x1 : K.x0, K.w >= K.d ? z : lerp(K.z0 + 0.8, K.z1 - 0.8, (i + 0.5) / n), 0.3, 1.7, 2.2); if (s) tailGlobe(K, s[0], s[1], 1.98, { c: i % 2 ? TAIL_WARM : TAIL_COLD, power: i % 2 ? 4.4 : 6, shadow: !i && !!o.shadow, fail: rnd() < 0.2 ? "dip" : undefined, failing: 0.2, ...o }); } // prettier-ignore
}
// something round and upright: n flat sides, R wide, from y0 to y1
function tailRound(B, x, z, R, y0, y1, c, o = {}, n = 8) {
  const w = R * Math.tan(Math.PI / n) * 1.02;
  for (let i = 0; i < n / 2; i++) B.box(x - w, y0 + 0.0008 * i, z - R, x + w, y1 - 0.0008 * i, z + R, Array.isArray(c[0]) ? c[i % c.length] : tailDim(c, 0.9 + 0.07 * i), { wear: 0.8, solid: !i, ...o, turn: [0, (i / n) * 6.2832, 0], pivot: [x, 0, z] });
}
// a tank that stands free: copper, bands, a foot, a tube at its side that shows how full it is (full: 0..1)
function tailVat(K, x, z, R, h, c = TAILC2.copper, full = 0.4, side = 1) {
  const r = K.r, C = TAILC2; // prettier-ignore
  tailRound(r, x, z, R * 1.05, 0, 0.14, C.iron), tailRound(r, x, z, R, 0.14, h, c, {}, 10), tailRound(r, x, z, R * 0.72, h, h + 0.12, tailDim(c, 0.8), { solid: false }), tailRound(r, x, z, R * 0.2, h + 0.12, h + 0.3, C.verd, { solid: false }, 6);
  for (const v of [0.36, h * 0.55, h - 0.2]) tailRound(r, x, z, R * 1.03, v, v + 0.06, C.verd, { solid: false }, 10);
  r.box(x + side * (R + 0.04), 0.4, z - 0.03, x + side * (R + 0.1), h - 0.15, z + 0.03, [0.08, 0.14, 0.15], SOFT), Object.assign(r.box(x + side * (R + 0.09), 0.42, z - 0.02, x + side * (R + 0.106), lerp(0.42, h - 0.17, full), z + 0.02, [0.35, 0.9, 0.92], { glow: 0.2, solid: false }), { lampless: true });
}
// a tap on a wall with a cup on its chain, and a stain under it
function tailTap(p, u, v, rnd) {
  const C = TAILC2;
  p(u - 0.05, v - 0.05, 0.02, u + 0.05, v + 0.05, 0.05, C.copper, TAILS), p(u - 0.018, v - 0.018, 0.05, u + 0.018, v + 0.018, 0.2, RIM, SOFT), p(u - 0.016, v - 0.09, 0.17, u + 0.016, v - 0.018, 0.2, RIM, SOFT), p(u - 0.055, v + 0.018, 0.1, u + 0.055, v + 0.036, 0.125, C.red, SOFT);
  p(u - 0.02 - 0.04 * rnd(), v - 0.75, 0.021, u + 0.03, v - 0.1, 0.0265, tailDim(C.verd, 0.7), { kind: "cloth", solid: false, rim: 0 });
  if (rnd() < 0.7) { p(u + 0.11, v - 0.3, 0.028, u + 0.116, v + 0.03, 0.034, C.iron, SOFT), p(u + 0.085, v - 0.38, 0.03, u + 0.145, v - 0.3, 0.09, tailDim(TINNY, 0.8 + 0.3 * rnd()), SOFT); } // prettier-ignore
}
// cups on a board: from a to b at height v, d0 the board's back. Some are missing
function tailCupRow(p, a, b, v, d0, rnd, much = 0.8) { tailCut(a, b, 0.095, (u, w) => rnd() < much && p((u + w) / 2 - 0.032, v, d0 + 0.02, (u + w) / 2 + 0.032, v + 0.075, d0 + 0.084, tailDim(rnd() < 0.15 ? TAILC2.green : TINNY, 0.65 + 0.5 * rnd()), SOFT)); } // prettier-ignore
// a pump against a wall: a bed, two copper cylinders, a rocking beam, a flywheel that still turns while there is power
function tailPump(K, s, o = {}) {
  const p = s.put, m = (s.a + s.b) / 2, C = TAILC2, ns = p.side === "N" || p.side === "S", ax = ns ? 2 : 0, c = tailAt(p, m, 0, 0.9), r = K.r; // prettier-ignore
  p(m - 1.05, 0, 0.12, m + 1.05, 0.22, 1.42, C.iron, TAILW), p(m - 0.98, 0.22, 0.2, m + 0.98, 0.3, 1.34, tailDim(C.green, 0.8), TAILW);
  for (const e of [-0.62, 0.12]) { const q = tailAt(p, m + e, 0, 0.72); tailRound(r, q[0], q[2], 0.3, 0.3, 1.45, C.copper, {}, 8), tailRound(r, q[0], q[2], 0.33, 0.36, 0.44, C.verd, { solid: false }), tailRound(r, q[0], q[2], 0.33, 1.32, 1.4, C.verd, { solid: false }), tailRound(r, q[0], q[2], 0.05, 1.45, 1.86, RIM, { solid: false }, 6), pipe(r, tailAt(p, m + e, 1.0, 0.05), tailAt(p, m + e, 1.0, 0.5), 0.07, C.copper), p(m + e - 0.07, 1.0, 0.05, m + e + 0.07, K.h - 0.1, 0.17, C.copper, TAILS); } // prettier-ignore
  // the beam on its post, and the wheel
  p(m - 0.29, 0.3, 0.66, m - 0.21, 1.92, 0.78, C.iron, TAILW);
  const beam = new Mover("beam", r, tailAt(p, m - 0.25, 1.92, 0.72)), wh = new Mover("fly", r, tailAt(p, m + 0.72, 1.0, 1.22)); // prettier-ignore
  ns ? beam.box(-0.55, -0.05, -0.05, 0.55, 0.05, 0.05, C.verd, TAILS) : beam.box(-0.05, -0.05, -0.55, 0.05, 0.05, 0.55, C.verd, TAILS);
  tailWheel(wh, ax, 0.62, 0.1, C.red, { spokes: 4, n: 18, t: 0.08, spoke: C.iron, hub: RIM }), K.mover(beam), K.mover(wh);
  p(m + 0.67, 0.3, 1.0, m + 0.77, 1.06, 1.1, C.iron, TAILW);
  // two gauges with a red hand
  for (const e of [-0.8, -0.42]) { p(m + e - 0.1, 1.56, 0.03, m + e + 0.1, 1.76, 0.09, C.copper, TAILS), p(m + e - 0.075, 1.585, 0.09, m + e + 0.075, 1.735, 0.094, [0.7, 0.68, 0.58], SOFT), p(m + e - 0.006, 1.655, 0.094, m + e + 0.006, 1.72, 0.097, C.red, { solid: false, turn: spin(p, e * 3 + (o.i || 0)), pivot: tailAt(p, m + e, 1.66, 0.095) }); } // prettier-ignore
  let a = o.i || 0, v = 0, beat = 0; // prettier-ignore
  K.tick(dt => { const W = tailDeckOf(K.room), on = o.run !== false && (K.W ? tailLive(K) : 1); v += ((on > 0.5 ? 1.9 : 0) - v) * Math.min(1, dt); if (v < 0.01 && beat) return; beat = 1; a += v * dt; tailSpin(wh, ax, a), tailSpin(beam, ax, 0.2 * Math.sin(a)); const n = Math.floor(a / 6.283); if (n !== o.n) { o.n = n; if (W && v > 0.5 && tailNearRoom(W, K.room)) sfx("hum", c, 0.25); } }); // prettier-ignore
}
// a frame as high as a person with cloth hung in it, the filters. (x, z): its middle, ax 0: it stands along x
function tailFilter(K, x, z, w, ax, rnd, h = 2.1) {
  const r = K.r, C = TAILC2, B = (u0, v0, d0, u1, v1, d1, c, o) => (ax ? r.box(x + d0, v0, z + u0, x + d1, v1, z + u1, c, o) : r.box(x + u0, v0, z + d0, x + u1, v1, z + d1, c, o)); // prettier-ignore
  for (const u of [-w / 2, w / 2 - 0.06]) B(u, 0, -0.05, u + 0.06, h, 0.05, C.verd, TAILW);
  B(-w / 2, h - 0.08, -0.04, w / 2, h, 0.04, C.copper, TAILW), B(-w / 2 + 0.06, 0.05, -0.1, w / 2 - 0.06, 0.2, 0.1, tailDim(C.green, 0.7), TAILW), B(-w / 2 + 0.09, 0.2, -0.07, w / 2 - 0.09, 0.205, 0.07, C.water, { wet: 1, solid: false, rim: 0 });
  const torn = rnd() < 0.25; tailCut(-w / 2 + 0.07, w / 2 - 0.07, 0.11, (a, b, i) => { const v = torn ? 0.5 + 1.2 * rnd() : 0.17 + 0.05 * rnd(), k = 0.75 + 0.35 * rnd(), d = 0.018 * (i % 2 ? 1 : -1); B(a, Math.max(v, 1.0), d - 0.008, b, h - 0.08, d + 0.008, tailDim(C.cloth, k), TAILC); if (v < 1) B(a, v, d - 0.008, b, 1.0, d + 0.008, tailDim([0.4, 0.34, 0.22], k), TAILC); }); // prettier-ignore
}

// ---------- the rooms ----------
// the receiving lock: what came in was weighed in water. Two cans on a scale, a rack of cans, the great mark on the wall
addTailRoom("w-gate", {
  hulls: ["cistern"], role: "entry", slot: { w: [4, 9], d: [4, 9] }, w: [5, 7], d: [4.5, 6.5], h: 2.9, holds: ["kit", "aside", "log"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2; // prettier-ignore
    const s = tailMust(K, () => tailBlindWall(K, 2.2, 0.75, { far: true })); if (s) { const p = s.put, m = (s.a + s.b) / 2; for (const v of [0.12, 0.72, 1.32]) { p(s.a + 0.05, v, 0.05, s.b - 0.05, v + 0.04, 0.6, C.verd, TAILW); for (let i = 0; i < 5; i++) if (rnd() < 0.78) { const u = lerp(s.a + 0.3, s.b - 0.3, i / 4), q = tailAt(p, u, 0, 0.33), c = rnd() < 0.25 ? C.copper : tailDim([0.42, 0.5, 0.5], 0.7 + 0.5 * rnd()); tailRound(r, q[0], q[2], 0.15, v + 0.04, v + 0.4, c, { solid: false }, 8), tailRound(r, q[0], q[2], 0.07, v + 0.4, v + 0.46, C.iron, { solid: false }, 6), tailRound(r, q[0], q[2], 0.155, v + 0.28, v + 0.31, C.red, { solid: false }, 8); } } for (const u of [s.a + 0.03, s.b - 0.09]) p(u, 0, 0.05, u + 0.06, 1.9, 0.6, C.verd, TAILW); tailGlobe(K, p, m, 2.2, { c: TAIL_WARM, power: 8, reach: 8, shadow: true }); } // prettier-ignore
    const b = K.spot(1.7, 1.1); if (b) { const { x, z } = b; r.box(x - 0.55, 0, z - 0.3, x + 0.55, 0.12, z + 0.3, C.iron, TAILW), r.box(x - 0.05, 0.12, z - 0.05, x + 0.05, 1.5, z + 0.05, C.copper, TAILW), r.box(x - 0.78, 1.42, z - 0.025, x + 0.78, 1.48, z + 0.025, RIM, { wear: 1, solid: false, turn: [0, 0, 0.09] }), digits((a, v, d, e, w, f, c, o) => r.box(x + a, v, z + 0.051 + d, x + e, w, z + 0.051 + f, c, o), 20, 0, 1.1, 0, 0.09, C.dark, 1, {}); for (const [e, y] of [[-0.72, 0.42], [0.72, 0.56]]) { for (const q of [-0.18, 0.17]) r.box(x + e + q, y, z - 0.005, x + e + q + 0.01, 1.45, z + 0.005, C.iron, SOFT); r.box(x + e - 0.24, y - 0.03, z - 0.24, x + e + 0.24, y, z + 0.24, C.verd, TAILW); if (e < 0) tailRound(r, x + e, z, 0.15, y, y + 0.36, C.copper, { solid: false }); else for (let i = 0; i < 4; i++) r.box(x + e - 0.1 + 0.02 * i, y + i * 0.06, z - 0.1, x + e + 0.1 - 0.02 * i, y + 0.055 + i * 0.06, z + 0.1, C.iron, SOFT); } } // prettier-ignore
    const t = K.along(1.5, 0.4); if (t) for (let i = 0; i < 3; i++) tailTap(t.put, t.a + 0.3 + i * 0.4, 1.1, rnd);
    tailStand(K, "bench", 1.5, 0.75), tailGlobes(K, 2), puddle(r, lerp(K.x0, K.x1, 0.6), lerp(K.z0, K.z1, 0.4), 0.7, 0.5);
  },
});
// the queue: rails that led four hundred people past one hatch, back and forth. Number plates on the floor where you stood
addTailRoom("w-queue", {
  hulls: ["cistern"], role: "entry", slot: { w: [4.5, 10], d: [4.5, 10] }, w: [6, 8], d: [5.5, 7.5], h: 2.9, holds: ["kit", "aside", "log", "body"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2; // prettier-ignore
    for (let i = 0; i < 3; i++) { const s = K.spot(K.w > K.d ? 2.6 : 0.16, K.w > K.d ? 0.16 : 2.6); if (!s) continue; K.w > K.d ? tailPitRail(r, 0, s.z, s.x - 1.3, s.x + 1.3, 0) : tailPitRail(r, 2, s.x, s.z - 1.3, s.z + 1.3, 0); } // prettier-ignore
    const s = tailMust(K, () => tailBlindWall(K, 2.3, 0.6, { far: true })); if (s) { const p = s.put, m = (s.a + s.b) / 2; p(m - 0.95, 0, 0.05, m + 0.95, 0.95, 0.42, tailDim(C.green, 0.8), TAILW), p(m - 1, 0.95, 0.03, m + 1, 1.0, 0.54, C.copper, TAILW), p(m - 0.7, 1.0, 0.02, m + 0.7, 1.75, 0.03, BLACK, SOFT); for (let i = 0; i < 9; i++) p(m - 0.68 + i * 0.165, 1.0, 0.06, m - 0.655 + i * 0.165, 1.75, 0.085, C.verd, TAILS); p(m - 0.78, 1.75, 0.03, m + 0.78, 1.86, 0.14, C.copper, TAILS), tailCupRow(p, m - 0.55, m + 0.2, 1.0, 0.2, rnd, 0.7), digits(p, 1, m, 1.98, 0.03, 0.3, C.red, p.dir), tailGlobe(K, p, m + 0.62, 2.2, { c: TAIL_WARM, power: 8, reach: 8, shadow: true }); } // prettier-ignore
    for (let i = 0; i < 14; i++) { const x = lerp(K.x0 + 0.6, K.x1 - 0.6, rnd()), z = lerp(K.z0 + 0.6, K.z1 - 0.6, rnd()); r.box(x - 0.15, 0, z - 0.11, x + 0.15, 0.0035, z + 0.11, tailDim(C.crust, 0.7), { solid: false, rim: 0, wear: 1 }), digits((a, v, d, b, w, e, c, o) => r.box(x + a, 0.0035 + d * 0.3, z - v + 0.07, x + b, 0.0035 + e * 0.3, z - w + 0.07, c, o), rnd.int(1, 400), 0, 0, 0, 0.13, C.dark, 1); } // prettier-ignore
    tailStand(K, "bench", 1.5, 0.75), tailGlobes(K, 3), tailLitter(r, lerp(K.x0, K.x1, 0.4), lerp(K.z0, K.z1, 0.6), 0.9, 6, rnd, [TINNY, C.crust, C.green]);
  },
});
// a way of the low ring: tiled, the floor sunk between steps, water in it; pipes along the walls, a lamp behind glass here and there
addTailRoom("w-low", {
  hulls: ["cistern"], role: "way", pool: "low", slot: { w: [1.5, 24], d: [1.5, 24] }, w: [5, 9], d: [2.5, 3.5], h: 2.8, most: 8, straight: true, holds: ["body", "thing", "aside"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2, z = tailPoolOf(K.room), long = K.w >= K.d, [a, b] = long ? [K.x0, K.x1] : [K.z0, K.z1]; // prettier-ignore
    if (z) tailTroughBuild(K, z);
    const n = Math.max(1, Math.round((b - a) / 5.5)); for (let i = 0; i < n; i++) { const u = lerp(a, b, (i + 0.5) / n), s = tailBareWall(K, long ? u : i % 2 ? K.x1 : K.x0, long ? (i % 2 ? K.z1 : K.z0) : u, 0.3, 1.7, 2.2); if (s) tailGlobe(K, s[0], s[1], 2.0, { c: i % 3 === 1 ? TAIL_WARM : TAIL_COLD, power: 7, reach: 7.5, shadow: i === 0, fail: rnd() < 0.25 ? "dip" : undefined, failing: 0.2 }); } // prettier-ignore
    if (!z && b - a > 3) { const s = K.along(1.4, 0.45); if (s) valvePipe(s.put, (s.a + s.b) / 2, 1.2), tailTap(s.put, s.a + 0.2, 1.0, rnd); puddle(r, (K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, 0.7, 0.6); } // prettier-ignore
  },
});
// a sunk stretch: its floor, a step at both ends, the walls that go down with it, the water. o.walls false: it lies free in a room
function tailTroughBuild(K, z) {
  const { r, rnd } = K, C = TAILC2, y = z.floor, e = TAILAQ.step; // prettier-ignore
  r.box(z.x0 - 0.1, y - 0.2, z.z0 - 0.1, z.x1 + 0.1, y - 0.02, z.z1 + 0.1, C.dark, { wear: 0.5 });
  tailCut(z.x0, z.x1, 0.55, (a, b, i) => tailCut(z.z0, z.z1, 0.55, (c, d, j) => { const k = hash(a * 3 + c * 7); r.box(a + 0.006, y - 0.05, c + 0.006, b - 0.006, y, d - 0.006, tailDim([0.25, 0.29, 0.24], 0.7 + 0.5 * k), { wear: 1, wet: 0.7, rim: 0.12 }); })); // prettier-ignore
  for (const s of ["N", "S", "W", "E"]) { const x = s === "N" || s === "S", put = wallFace(r, s, { N: z.z0, S: z.z1, W: z.x0, E: z.x1 }[s]), a = x ? z.x0 : z.z0, b = x ? z.x1 : z.z1; put(a - 0.1, y - 0.2, -0.2, b + 0.1, -0.03, 0, C.dark, { wear: 0.4 }), tailTiles(put, a + 0.01, b - 0.01, y, -0.03, { s: 0.4, t: 0.21, line: 0.4, seed: a + y }); if (x !== z.x) (put(a, -0.03, -0.12, b, 0.012, 0.04, C.copper, TAILS), put(a, y, 0, b, y / 2, e, tailDim(C.white, 0.6), TAILW), put(a, y / 2 - 0.03, e - 0.03, b, y / 2 + 0.004, e + 0.012, C.copper, TAILS)); } // prettier-ignore
  // paint on the wall at the depth of a knee, of a hip
  const face = tailWaterFace(K, z);
  z.set = (q, dt) => face(dt);
  if (rnd() < 0.8) tailLitter({ box: (a, b, c, d, f, g, k, o) => r.box(a, b + y, c, d, f + y, g, k, o) }, lerp(z.x0 + 0.5, z.x1 - 0.5, rnd()), lerp(z.z0 + 0.5, z.z1 - 0.5, rnd()), 0.5, 8, rnd, [C.brown, C.crust, TINNY]); // prettier-ignore
}
// the great hall: a tank as high as the ship, a gallery round it, a tower on a float. What all the rest was built for
addTailRoom("w-tank", {
  hulls: ["cistern"], role: "set", pool: "hall", tall: true, slot: { w: [8.5, 14], d: [8.5, 14] }, w: [10, 12], d: [10, 12], h: [5.7, 6.4], holds: [], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILC2, z = tailPoolOf(K.room); // prettier-ignore
    const s = tailSluiceSpot(K); if (s) tailSluice(K, s);
    yield;
    if (z && !z.dead) { tailPitBuild(K, z); yield; if (z.float) yield* tailGallery(K, z); } // prettier-ignore
    for (const [f, g, k] of [[0.25, 0.3, 1], [0.75, 0.7, 0.8]]) tailHang(K, lerp(K.x0, K.x1, f), lerp(K.z0, K.z1, g), K.h - 1.3, { size: 0.5, power: 17 * k, reach: 12, c: k === 1 ? TAIL_COLD : TAIL_WARM, shade: C.verd, shadow: k === 1 }); // prettier-ignore
    // under the gallery: small warm lamps, benches, a bucket
    tailGlobes(K, 3, { c: TAIL_WARM, power: 5.5 }), tailStand(K, "bench", 1.5, 0.75);
    for (let i = 0; i < 2; i++) { const t = K.along(1.0, 0.42); if (t) valvePipe(t.put, (t.a + t.b) / 2, 1.15, { c: C.copper }); } // prettier-ignore
  },
});
// the gallery of the hall: 2.75 m up, a walk round all four walls with a landing out to the float. Up there: a second sluice wheel, somebody's lookout, a find. Down again: by the float, or a long step
function* tailGallery(K, z) {
  const { r, rnd } = K, C = TAILC2, F = z.float, y = 2.75, w = 1.08, e = 0.71, x = F.side === "N" || F.side === "S"; // prettier-ignore
  const slab = (a, b, c, d) => { r.box(a, y - 0.12, b, c, y - 0.03, d, C.iron, TAILW); const l = c - a > d - b; tailCut(l ? a : b, l ? c : d, 0.42, (p, q) => (l ? r.box(p + 0.006, y - 0.03, b, q - 0.006, y, d, tailDim([0.33, 0.36, 0.33], 0.8 + 0.3 * hash(p)), { kind: "deck", wear: 1 }) : r.box(a, y - 0.03, p + 0.006, c, y, q - 0.006, tailDim([0.33, 0.36, 0.33], 0.8 + 0.3 * hash(p)), { kind: "deck", wear: 1 }))); }; // prettier-ignore
  slab(K.x0, K.z0, K.x1, K.z0 + w), slab(K.x0, K.z1 - w, K.x1, K.z1), slab(K.x0, K.z0 + w, K.x0 + w, K.z1 - w), slab(K.x1 - w, K.z0 + w, K.x1, K.z1 - w);
  yield;
  const inner = { N: K.z0 + w, S: K.z1 - w, W: K.x0 + w, E: K.x1 - w }, gap = [F.u - 0.75, F.u + 0.75], o = TAIL_OUT[F.side], n = x ? o[2] : o[0]; // prettier-ignore
  for (const s of ["N", "S", "W", "E"]) { const q = s === "N" || s === "S"; tailPitRail(r, q ? 0 : 2, inner[s] - (q ? TAIL_OUT[s][2] : TAIL_OUT[s][0]) * 0.05, q ? K.x0 + w : K.z0 + w, q ? K.x1 - w : K.z1 - w, y, s === F.side ? [gap] : []); } // prettier-ignore
  // the landing
  const a = inner[F.side], b = F.line, lo = Math.min(a, b), hi = Math.max(a, b); // prettier-ignore
  if (hi - lo > 0.05) { x ? slab(gap[0], lo, gap[1], hi) : slab(lo, gap[0], hi, gap[1]); for (const u of [gap[0] + 0.03, gap[1] - 0.03]) if (hi - lo > 0.25) tailPitRail(r, x ? 2 : 0, u, lo, hi, y); } // prettier-ignore
  // hangers from the roof, brackets to the wall
  for (const s of ["N", "S", "W", "E"]) { const q = s === "N" || s === "S", p = K.wall[s], u0 = q ? K.x0 : K.z0, u1 = q ? K.x1 : K.z1; tailCut(u0 + w, u1 - w, 2.4, (c, d, i) => { const m = (c + d) / 2; if (s !== F.side || Math.abs(m - F.u) > 0.9) p(m - 0.02, y - 0.03, w - 0.1, m + 0.02, K.h - 0.05, w - 0.06, C.iron, TAILS); p(m - 0.04, y - 0.34, 0, m + 0.04, y - 0.12, 0.1, C.verd, TAILS), p(m - 0.035, y - 0.2, 0.1, m + 0.035, y - 0.12, w * 0.8, C.verd, TAILS); }); } // prettier-ignore
  yield;
  // up there, on the side across from the landing: a wheel; on the other two a find, a stool at the rail
  const back = { N: "S", S: "N", W: "E", E: "W" }[F.side], [sa, sb] = r2(x); // prettier-ignore
  function r2(v) { return v ? ["W", "E"] : ["N", "S"]; } // prettier-ignore
  const mid = s => (s === "N" || s === "S" ? (K.x0 + K.x1) / 2 : (K.z0 + K.z1) / 2), pane = (s, u) => (K.room.panes || []).some(q => q.side === s && Math.abs(q.u - u) < 1.4); // prettier-ignore
  { let u = mid(back); if (pane(back, u)) u += 0.0; tailSluice(K, { put: K.wall[back], a: u - 0.875, b: u + 0.875, side: back }, y, true); } // prettier-ignore
  { const u = mid(sa) + 0.9, p = tailAt(K.wall[sa], u, y, 0.36); K.room.put.push({ what: "loot", id: "high0", data: rnd() < 0.5 ? { parts: 4 } : { cells: 2 }, spot: [p[0], p[2], TAIL_YAW[sa]], y, placed: true }); } // prettier-ignore
  { const u = mid(sb) - 0.6, p = tailAt(K.wall[sb], u, y, 0.4); modelAt({ box: (a0, b0, c0, d0, e0, f0, c1, o1) => r.box(a0, b0 + y, c0, d0, e0 + y, f0, c1, o1) }, "stool", p[0], 0, p[2], "N"); const q = tailAt(K.wall[sb], u + 0.7, y, 0.3); r.box(q[0] - 0.16, y, q[2] - 0.16, q[0] + 0.16, y + 0.24, q[2] + 0.16, C.copper, TAILW); tailCupRow((...v) => K.wall[sb](...v), u + 0.4, u + 0.9, y + 0.24, 0.16, rnd, 0.6); tailGlobe(K, K.wall[sb], u, y + 1.7, { c: TAIL_WARM, power: 6, reach: 7, own: true }); } // prettier-ignore
}
// the settling basin: broad, still, a raft across it. White as a kitchen
addTailRoom("w-settle", {
  hulls: ["cistern"], role: "heart", pool: "settle", slot: { w: [6, 14], d: [6, 14] }, w: [7, 9], d: [6.5, 8], h: 3.6, holds: ["log"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILC2, z = tailPoolOf(K.room); // prettier-ignore
    const s = tailSluiceSpot(K); if (s) tailSluice(K, s);
    yield;
    if (z && !z.dead) tailPitBuild(K, z);
    yield;
    // rakes and skimmers on the wall, jars of what was skimmed
    const t = K.along(1.6, 0.4); if (t) { const p = t.put; for (let i = 0; i < 4; i++) { const u = t.a + 0.25 + i * 0.36; p(u - 0.015, 0.25, 0.06, u + 0.015, 2.05, 0.09, [0.4, 0.29, 0.18], TAILS), p(u - 0.14, 0.2, 0.05, u + 0.14, 0.3, 0.11, i % 2 ? C.copper : C.verd, TAILS); if (i % 2) for (let j = 0; j < 6; j++) p(u - 0.13 + j * 0.05, 0.08, 0.07, u - 0.115 + j * 0.05, 0.2, 0.09, C.iron, SOFT); } p(t.a, 1.72, 0.03, t.b, 1.78, 0.08, C.verd, TAILS); } // prettier-ignore
    const j = K.along(1.5, 0.4); if (j) { const p = j.put; for (const v of [0.8, 1.2, 1.6]) { p(j.a, v, 0.03, j.b, v + 0.03, 0.26, C.copper, TAILS); tailCut(j.a + 0.05, j.b - 0.05, 0.17, (a, b) => { if (rnd() < 0.25) return; const h = 0.03 + 0.14 * rnd(); p(a + 0.02, v + 0.03, 0.07, b - 0.02, v + 0.03 + h, 0.19, rnd.pick([C.brown, [0.3, 0.33, 0.16], [0.18, 0.2, 0.17]]), SOFT), p(a + 0.02, v + 0.03 + h, 0.07, b - 0.02, v + 0.23, 0.19, [0.42, 0.52, 0.5], { kind: "glass", solid: false }); }); } } // prettier-ignore
    tailGlobes(K, 3), tailHang(K, (K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, K.h - 0.7, { size: 0.4, power: 9, reach: 9, c: TAIL_COLD, shade: C.verd, shadow: true });
  },
});
// the filter gallery: rows of tall frames with cloth in them, wet at the foot. You see feet under them, and light through
addTailRoom("w-filter", {
  hulls: ["cistern"], role: "hall", slot: { w: [5, 16], d: [5, 16] }, w: [7, 11], d: [6.5, 9], h: 3.2, holds: ["body", "thing", "person", "aside", "log"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILC2, ax = K.w >= K.d ? 2 : 0; // prettier-ignore
    const s = tailMust(K, () => K.along(2.4, 1.0, { far: true })); if (s) { const p = s.put; for (let i = 0; i < 2; i++) { const q = tailAt(p, s.a + 0.62 + i * 1.15, 0, 0.55); tailVat(K, q[0], q[2], 0.42, 1.9 + 0.3 * i, i ? C.verd : C.copper, 0.3 + 0.3 * rnd(), 1), p(s.a + 0.57 + i * 1.15, 2.1, 0.45, s.a + 0.67 + i * 1.15, K.h - 0.2, 0.6, C.copper, TAILS); } } // prettier-ignore
    let n = 0; for (let i = 0; i < 16 && n < Math.round((K.w * K.d) / 7); i++) { const l = 1.7, t = K.spot(ax ? 0.34 : l, ax ? l : 0.34, { edge: 0.6 }); if (!t) continue; tailFilter(K, t.x, t.z, l, ax, rnd, 2.05 + 0.25 * rnd()), n++; if (n % 3 === 0) yield; } // prettier-ignore
    // cloths over a line, a tub to wring them in
    const t = K.along(1.7, 0.85); if (t) { const p = t.put, m = (t.a + t.b) / 2; p(m - 0.7, 0, 0.12, m + 0.7, 0.5, 0.74, C.white, TAILW), p(m - 0.62, 0.5, 0.2, m + 0.62, 0.503, 0.66, C.water, { wet: 1, solid: false, rim: 0 }), p(m - 0.74, 0.47, 0.08, m + 0.74, 0.53, 0.14, C.copper, TAILS), p(m - 0.74, 0.47, 0.72, m + 0.74, 0.53, 0.78, C.copper, TAILS); tailTap(p, m, 0.95, rnd); for (let i = 0; i < 4; i++) p(m - 0.6 + i * 0.3, 0.32 + 0.1 * rnd(), 0.775, m - 0.38 + i * 0.3, 0.535, 0.79, tailDim(C.cloth, 0.7 + 0.4 * rnd()), TAILC); } // prettier-ignore
    for (const [f, g, c] of [[0.27, 0.3, TAIL_COLD], [0.73, 0.68, TAIL_WARM], [0.7, 0.25, TAIL_COLD]]) tailHang(K, lerp(K.x0, K.x1, f), lerp(K.z0, K.z1, g), K.h - 0.55, { size: 0.3, power: 7.5, reach: 8, c, shade: C.verd, shadow: f < 0.3 });
    tailGlobes(K, 2);
    for (let i = 0; i < 3; i++) puddle(r, lerp(K.x0 + 1, K.x1 - 1, rnd()), lerp(K.z0 + 1, K.z1 - 1, rnd()), 0.8, 0.5);
  },
});
// the pump hall: three pumps of copper that still turn over while there is power. The heart of the works, and warm
addTailRoom("w-pump", {
  hulls: ["cistern"], role: "goal", slot: { w: [5, 14], d: [5, 14] }, w: [7.5, 10], d: [7, 9], h: 3.8, holds: ["thing", "person", "log", "body", "aside"], // prettier-ignore
  *build(K) {
    const { r, rnd } = K, C = TAILC2; // prettier-ignore
    for (let i = 0; i < 3; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(2.3, 1.55)); if (!s) break; tailPump(K, s, { i: i * 1.3, run: i !== 1 }); yield; } // prettier-ignore
    const s = tailSluiceSpot(K); if (s && tailDeckOf(K.room)) tailSluice(K, s);
    // a desk with the log of the levels, a lamp on it, a chair
    const t = K.along(1.5, 1.35); if (t) { const p = t.put, m = (t.a + t.b) / 2; p(m - 0.7, 0.7, 0.06, m + 0.7, 0.75, 0.66, [0.35, 0.25, 0.16], TAILW); for (const u of [m - 0.68, m + 0.62]) p(u, 0, 0.1, u + 0.06, 0.7, 0.62, C.verd, TAILW); p(m - 0.25, 0.75, 0.24, m + 0.15, 0.78, 0.52, [0.6, 0.55, 0.42], SOFT); for (let i = 0; i < 9; i++) p(m - 0.22, 0.7805, 0.28 + i * 0.025, m - 0.05 - 0.07 * rnd(), 0.782, 0.29 + i * 0.025, C.dark, SOFT); for (let i = 0; i < 5; i++) paperSheet(p, m - 0.5 + i * 0.25, 1.35 + 0.08 * rnd(), 0.2, 0.28, i * 3 + 1); const q = tailMid(t, 1.0); modelAt(r, "chair", q[0], 0, q[1], { N: "S", S: "N", W: "E", E: "W" }[t.side]), tailGlobe(K, p, m + 0.5, 1.75, { c: TAIL_WARM, power: 5, own: true }); } // prettier-ignore
    for (const [f, g] of [[0.3, 0.3], [0.7, 0.7]]) tailHang(K, lerp(K.x0, K.x1, f), lerp(K.z0, K.z1, g), K.h - 0.9, { size: 0.42, power: 12, reach: 9.5, c: TAIL_WARM, shade: C.verd, shadow: f < 0.5 });
    tailGlobes(K, 2, { c: TAIL_WARM }), footDirt(r, K.x0 + 1, (K.z0 + K.z1) / 2, K.x1 - 1, (K.z0 + K.z1) / 2, 0, 8);
  },
});
// the tally office: where water was handed out by the cup. A counter with a grille, four hundred cups with a number each, the board of who had theirs
addTailRoom("w-tally", {
  hulls: ["cistern"], role: "goal", slot: { w: [5, 12], d: [5, 12] }, w: [6.5, 8.5], d: [6, 8], h: 3, holds: ["thing", "person", "log", "body", "aside"], // prettier-ignore
  build(K) { tailTallyBuild(K, true); }, // prettier-ignore
});
function tailTallyBuild(K, full) {
  const { r, rnd } = K, C = TAILC2; // prettier-ignore
  // the wall of cups
  for (let i = 0; i < (full ? 2 : 1); i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => tailBlindWall(K, 2.6, 0.42)); if (!s) break; const p = s.put; p(s.a, 0.1, 0.03, s.b, 2.2, 0.06, tailDim(C.green, 0.7), TAILS); for (let j = 0; j < 9; j++) { const v = 0.2 + j * 0.215; p(s.a, v, 0.06, s.b, v + 0.02, 0.2, [0.36, 0.26, 0.17], TAILS), tailCupRow(p, s.a + 0.04, s.b - 0.04, v + 0.02, 0.08, rnd, i ? 0.35 : 0.86); tailCut(s.a + 0.04, s.b - 0.04, 0.095, (a, b, k) => k % 3 === 0 && p(a + 0.02, v + 0.003, 0.2, b - 0.02, v + 0.017, 0.203, C.crust, SOFT)); } for (const u of [s.a - 0.02, s.b - 0.03]) p(u, 0, 0.03, u + 0.05, 2.25, 0.23, C.verd, TAILW); if (!i) tailGlobe(K, p, (s.a + s.b) / 2, 2.42, { c: TAIL_WARM, power: 7, reach: 7, shadow: true }); } // prettier-ignore
  // the counter: a slab, a measure, taps in a row over a drain, a grille to the ceiling
  const t = tailMust(K, () => K.along(3, 1.75)); if (t) { const p = t.put, m = (t.a + t.b) / 2, D = 1.35; p(t.a + 0.75, 0, D, t.b - 0.02, 0.98, D + 0.3, tailDim(C.green, 0.85), TAILW), p(t.a + 0.7, 0.98, D - 0.1, t.b, 1.03, D + 0.36, C.copper, TAILW); tailCut(t.a + 0.75, t.b, 0.3, (a, b, i) => (p(a + 0.01, 0.12, D + 0.3, b - 0.01, 0.9, D + 0.312, tailDim(i % 2 ? C.white : C.green, 0.75), TAILS), i && i !== 4 && p(a - 0.012, 1.03, D + 0.1, a + 0.012, 2.2, D + 0.125, C.verd, TAILW))); p(t.a + 0.7, 2.2, D + 0.06, t.b, 2.27, D + 0.17, C.copper, TAILW), p(t.a + 0.7, 1.03, D + 0.05, t.a + 0.78, 2.2, D + 0.17, C.copper, TAILW); for (let i = 0; i < 5; i++) tailTap(p, t.a + 0.9 + i * 0.42, 1.25, rnd); p(t.a + 0.7, 0.55, 0.03, t.b, 0.62, 0.36, C.white, TAILW), p(t.a + 0.74, 0.62, 0.07, t.b - 0.04, 0.624, 0.32, C.water, { wet: 1, solid: false, rim: 0 }); p(m + 0.4, 1.03, D, m + 0.52, 1.2, D + 0.12, RIM, SOFT), p(m + 0.42, 1.2, D + 0.02, m + 0.5, 1.21, D + 0.1, C.dark, SOFT); for (let i = 0; i < 4; i++) p(m + 0.7 + i * 0.1, 1.03, D + 0.02, m + 0.765 + i * 0.1, 1.09 + 0.05 * i, D + 0.085, TINNY, SOFT); const q = tailAt(p, m + 0.2, 2.35, D - 0.2); tailHang(K, q[0], q[2], 2.12, { size: 0.24, power: 6.5, reach: 6.5, c: TAIL_WARM, shade: C.verd, shadow: true }); } // prettier-ignore
  // the board: names in rows, a mark for every day; the last rows have none
  const b = tailBlindWall(K, 2, 0.35); if (b) { const p = b.put; p(b.a, 0.75, 0.03, b.b, 2.15, 0.065, [0.13, 0.18, 0.18], TAILS), panelFrame(p, b.a - 0.03, 0.72, b.b + 0.03, 2.18, 0.05, 0.075, C.copper); for (let i = 0; i < 13; i++) { const v = 2.03 - i * 0.095; p(b.a + 0.08, v, 0.066, b.a + 0.3 + 0.22 * rnd(), v + 0.03, 0.069, C.crust, SOFT); for (let j = 0; j < 16; j++) if (rnd() < 0.95 - Math.max(0, j - 6 - i * 0.4) * 0.22) p(b.a + 0.62 + j * 0.08, v - 0.012, 0.066, b.a + 0.634 + j * 0.08, v + 0.045, 0.069, j % 5 === 4 ? C.red : C.crust, { solid: false, turn: spin(p, 0.15 * (rnd() - 0.5)) }); } } // prettier-ignore
  tailGlobes(K, full ? 2 : 1), tailStand(K, "bench", 1.5, 0.75), tailSheets(r, lerp(K.x0, K.x1, 0.5), lerp(K.z0, K.z1, 0.5), 0.7, 6, rnd);
}
// a small tally room: one wall of cups, one counter
addTailRoom("w-cups", { hulls: ["cistern"], role: "side", slot: { w: [3.5, 9], d: [3.5, 9] }, w: [4.5, 6.5], d: [4, 6], h: 2.8, holds: ["kit", "log", "aside", "thing"], build: K => tailTallyBuild(K, false) }); // prettier-ignore
// where it leaked: a main that burst and froze as it ran. Ice from the wall to the floor, and things in it
addTailRoom("w-ice", {
  hulls: ["cistern"], role: "side", slot: { w: [3, 9], d: [3, 9] }, w: [4.5, 6.5], d: [4, 6], h: 2.9, holds: ["body", "log", "aside", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2, I = [[0.5, 0.68, 0.74], [0.36, 0.55, 0.64], [0.66, 0.79, 0.82]]; // prettier-ignore
    const s = tailMust(K, () => K.along(2.4, 1.5, { far: true })); if (s) {
      const p = s.put, m = (s.a + s.b) / 2; // prettier-ignore
      p(m - 1.1, 1.95, 0.05, m + 1.1, 2.17, 0.27, C.copper, TAILS), p(m - 0.2, 1.93, 0.04, m + 0.2, 2.19, 0.29, C.dark, SOFT); for (const [e, a] of [[-0.22, 0.5], [0.22, -0.5]]) p(m + e - 0.1, 1.96, 0.27, m + e + 0.1, 2.16, 0.285, C.copper, { wear: 1, solid: false, turn: spin2(p, a) }); // prettier-ignore
      // the fall: columns grown together, thick at the foot, thin where they hang
      p(m - 0.85, 0, 0.05, m + 0.85, 0.5, 0.95, I[1], { wear: 0.2, wet: 0.7, kind: "steel" }), p(m - 0.6, 0.5, 0.05, m + 0.6, 1.1, 0.6, I[1], { wear: 0.2, wet: 0.5 });
      for (let i = 0; i < 46; i++) { const f = rnd(), u = m + (rnd() - 0.5) * 2 * (0.5 + 0.6 * f), d = 0.1 + 1.15 * f * (1 - Math.abs(u - m) / 1.7), t = 0.05 + 0.1 * rnd(), hi = lerp(2.0, 0.25, f ** 0.7) * (0.75 + 0.3 * rnd()); p(u - t, 0, d - t, u + t, hi, d + t, tailDim(rnd.pick(I), 0.75 + 0.35 * rnd()), { solid: false, wear: 0.15, rim: 0.6, turn: [0, rnd() * 1.5, 0] }), p(u - t * 0.6, hi, d - t * 0.6, u + t * 0.6, hi + 0.1 + 0.1 * rnd(), d + t * 0.6, I[2], { solid: false, wear: 0.1, rim: 0.7, turn: [0, rnd(), 0] }); } // prettier-ignore
      for (let i = 0; i < 15; i++) { const u = m + (rnd() - 0.5) * 2, l = 0.15 + 0.6 * rnd() ** 2; p(u - 0.02, 1.95 - l, 0.12 + 0.1 * rnd(), u + 0.02, 1.95, 0.17 + 0.1 * rnd(), I[2], { solid: false, wear: 0, rim: 0.6 }); } // prettier-ignore
      // a hand lamp frozen into it, still on: it glows out of the ice
      Object.assign(p(m + 0.18, 0.56, 0.62, m + 0.32, 0.72, 0.66, [0.6, 1, 0.95], { glow: 0.5, solid: false }), { lampless: true }); K.light(r.lamp(...tailAt(p, m + 0.25, 0.75, 1.25), { power: 7, reach: 7, c: [0.5, 0.88, 1], pure: true, cone: 178, fill: 0.6, shadow: false, dir: TAIL_OUT[p.side].map((v, i) => (i === 1 ? 0.2 : v)) }), { own: true }).bare = true; // prettier-ignore
    }
    // the sheet it made on the floor, and frost up the walls
    const c = s ? tailMid(s, 1.5) : [(K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2]; for (let i = 0; i < 18; i++) { const x = clamp(c[0] + (rnd() - 0.5) * 3.4, K.x0 + 0.5, K.x1 - 0.5), z = clamp(c[1] + (rnd() - 0.5) * 3.4, K.z0 + 0.5, K.z1 - 0.5), l = 0.25 + 0.55 * rnd(); r.box(x - l, 0, z - l * 0.7, x + l, 0.004 + 0.0012 * i, z + l * 0.7, tailDim(I[1], 0.45 + 0.25 * rnd()), { solid: false, wet: 1, rim: 0, turn: [0, rnd() * 3, 0] }); } // prettier-ignore
    for (const side of ["N", "S", "W", "E"]) { const p = K.wall[side], x = side === "N" || side === "S"; tailCut(x ? K.x0 : K.z0, x ? K.x1 : K.z1, 0.2, (a, b) => { if (K.doors.some(d => d.side === side && Math.abs(d.at - a) < d.w / 2 + 0.35)) return; const h = 0.1 + 0.55 * hash(a * 3 + b) ** 2; p(a, 0.0, 0.03, b, h, 0.066, tailDim(I[2], 0.55 + 0.3 * rnd()), { kind: "cloth", solid: false, rim: 0 }); }); } // prettier-ignore
    // barrels that were rolled up to catch it, too late
    for (let i = 0; i < 3; i++) { const t = K.spot(0.75, 0.75); if (!t) break; tailRound(r, t.x, t.z, 0.29, 0, 0.82, i % 2 ? C.verd : C.copper), tailRound(r, t.x, t.z, 0.31, 0.24, 0.29, C.iron, { solid: false }), tailRound(r, t.x, t.z, 0.31, 0.6, 0.65, C.iron, { solid: false }), tailRound(r, t.x, t.z, 0.26, 0.82, 0.86 + 0.08 * rnd(), I[2], { solid: false, wear: 0.1 }); } // prettier-ignore
    tailGlobes(K, 2);
  },
});
// the dosing room: glass columns of salts in five colours, funnels, a bench with a scale. What made it taste of nothing
addTailRoom("w-dose", {
  hulls: ["cistern"], role: "side", slot: { w: [3, 9], d: [3, 9] }, w: [4.5, 6.5], d: [4, 5.5], h: 2.8, holds: ["log", "aside", "thing", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2, S = [[0.75, 0.62, 0.2], [0.3, 0.55, 0.75], [0.8, 0.8, 0.74], [0.72, 0.36, 0.26], [0.35, 0.62, 0.4]]; // prettier-ignore
    const s = tailMust(K, () => tailBlindWall(K, 2.5, 0.7, { far: true })); if (s) { const p = s.put; p(s.a, 0, 0.05, s.b, 0.34, 0.6, tailDim(C.green, 0.7), TAILW), p(s.a, 2.1, 0.05, s.b, 2.2, 0.55, C.copper, TAILS); for (let i = 0; i < 5; i++) { const u = s.a + 0.27 + i * 0.49, q = tailAt(p, u, 0, 0.32), h = 0.3 + 1.1 * rnd(); tailRound(r, q[0], q[2], 0.155, 0.34, 0.34 + h, S[i], { solid: false, wear: 0.3 }), tailRound(r, q[0], q[2], 0.17, 0.34, 0.42, C.copper, { solid: false }), tailRound(r, q[0], q[2], 0.17, 2.02, 2.1, C.copper, { solid: false }), tailRound(r, q[0], q[2], 0.165, 0.34 + h, 2.05, [0.4, 0.5, 0.5], { solid: false, kind: "glass" }, 4), p(u - 0.03, 0.18, 0.6, u + 0.03, 0.24, 0.72, RIM, SOFT), p(u - 0.05, 0.24, 0.64, u + 0.05, 0.26, 0.68, C.red, SOFT); } const [x, , z] = tailAt(p, (s.a + s.b) / 2, 0, 0.75); K.light(r.lamp(x, 2.0, z, { power: 6, reach: 5.5, c: [0.85, 0.9, 0.75], cone: 170, dir: [0, -1, 0], fill: 0.5, shadow: false }), { own: false }).bare = true; } // prettier-ignore
    const t = K.along(1.8, 0.8); if (t) { const p = t.put, m = (t.a + t.b) / 2; p(t.a + 0.05, 0.82, 0.05, t.b - 0.05, 0.88, 0.7, C.white, TAILW); for (const u of [t.a + 0.08, t.b - 0.14]) p(u, 0, 0.1, u + 0.06, 0.82, 0.66, C.verd, TAILW); p(t.a + 0.1, 0.35, 0.08, t.b - 0.1, 0.39, 0.6, C.verd, TAILS); for (let i = 0; i < 6; i++) { const u = lerp(t.a + 0.2, t.b - 0.2, rnd()), c = rnd.pick(S), h = 0.08 + 0.1 * rnd(); p(u - 0.045, 0.88, 0.15 + 0.3 * rnd(), u + 0.045, 0.88 + h, 0.24 + 0.3 * rnd(), c, SOFT); } for (let i = 0; i < 4; i++) { const u = t.a + 0.3 + i * 0.38; p(u - 0.14, 0.39, 0.15, u + 0.14, 0.62 + 0.1 * rnd(), 0.5, tailDim([0.5, 0.44, 0.33], 0.8 + 0.3 * rnd()), TAILC); } p(m - 0.01, 0.88, 0.3, m + 0.01, 1.16, 0.32, RIM, SOFT), p(m - 0.16, 1.14, 0.3, m + 0.16, 1.155, 0.32, RIM, SOFT); for (const e of [-0.15, 0.15]) p(m + e - 0.05, 0.97 + e * 0.1, 0.26, m + e + 0.05, 0.98 + e * 0.1, 0.36, RIM, SOFT); tailTap(p, t.b - 0.35, 1.2, rnd), tailGlobe(K, p, t.a + 0.4, 1.95, { c: TAIL_COLD, power: 6, shadow: true }); } // prettier-ignore
    for (let i = 0; i < 3; i++) { const b = K.spot(0.7, 0.6); if (b) tailSacks(r, b.x, b.z, 0.6, 0.45, 0, rnd); } // prettier-ignore
    for (let i = 0; i < 4; i++) tailLitter(r, lerp(K.x0 + 0.8, K.x1 - 0.8, rnd()), lerp(K.z0 + 0.8, K.z1 - 0.8, rnd()), 0.25, 5, rnd, [rnd.pick(S)]);
    tailGlobes(K, 1);
  },
});
// the valve room: rows of wheels, each with its colour and number, pipes behind them like the strings of something
addTailRoom("w-valve", {
  hulls: ["cistern"], role: "side", slot: { w: [3, 9], d: [3, 9] }, w: [4.5, 6.5], d: [4, 5.5], h: 3, holds: ["log", "aside", "thing", "body", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2, W = tailDeckOf(K.room), P = [C.red, C.verd, [0.7, 0.5, 0.16], [0.2, 0.32, 0.5]]; // prettier-ignore
    const g = tailMust(K, () => tailBlindWall(K, 1.75, 0.5, { reach: true })); if (g && W) tailSluice(K, g);
    for (let i = 0; i < 2; i++) { const s = tailBlindWall(K, 2.6, 0.55); if (!s) break; const p = s.put, ax = p.side === "N" || p.side === "S" ? 2 : 0; tailCut(s.a + 0.05, s.b - 0.05, 0.42, (a, b, j) => { const u = (a + b) / 2, c = P[(i + j) % 4], v = 0.75 + 0.5 * (j % 2), at = tailAt(p, u, v, 0.27); p(u - 0.06, 0, 0.05, u + 0.06, K.h - 0.12, 0.17, j % 3 ? C.copper : C.verd, TAILS), p(u - 0.085, v - 0.12, 0.04, u + 0.085, v + 0.12, 0.2, C.iron, TAILS), tailWheel(r, ax, 0.17, 0.03, c, { x: at[0], y: at[1], z: at[2], spokes: 2, t: 0.03, n: 10 }), p(u - 0.09, v + 0.42, 0.17, u + 0.09, v + 0.54, 0.18, tailDim(c, 0.8), SOFT), digits(p, (i * 6 + j + 1) * 3, u, v + 0.44, 0.18, 0.075, [0.75, 0.72, 0.62], p.dir); for (const e of [0.35, 1.7, 2.3]) p(u - 0.08, e, 0.04, u + 0.08, e + 0.05, 0.19, C.verd, SOFT); }); } // prettier-ignore
    const v = K.spot(1.3, 1.3); if (v) tailVat(K, v.x, v.z, 0.48, 1.7, C.copper, 0.55, rnd() < 0.5 ? 1 : -1), r.box(v.x - 0.05, 2.0, v.z - 0.05, v.x + 0.05, K.h, v.z + 0.05, C.copper, TAILS);
    tailGlobes(K, 3), tailHang(K, (K.x0 + K.x1) / 2, (K.z0 + K.z1) / 2, K.h - 0.6, { size: 0.28, power: 7, reach: 7, c: TAIL_WARM, shade: C.verd, shadow: true });
  },
});
// the keepers' berth: two cots over warm pipes, washing on a line, a kettle. They slept where they could hear the pumps
addTailRoom("w-berth", {
  hulls: ["cistern"], role: "rest", slot: { w: [3.5, 10], d: [3.5, 10] }, w: [4.5, 6.5], d: [4.5, 6], h: 2.7, holds: ["person", "log", "aside", "thing", "kit"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2, cl = [CLOTHS.moss, [0.38, 0.19, 0.14], [0.2, 0.33, 0.36]]; // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(2.05, 1.0)); if (!s) break; tailCot(s.put, s.a + 0.06, { c: cl[i], made: i === 1, frame: C.verd }), s.put(s.a, 1.5, 0.03, s.b, 1.54, 0.26, [0.36, 0.26, 0.17], TAILS), tailCupRow(s.put, s.a + 0.1, s.a + 0.6, 1.54, 0.06, rnd, 0.6), s.put(s.a + 1.0, 1.54, 0.08, s.a + 1.3, 1.62 + 0.1 * i, 0.22, cl[2 - i], SOFT); if (!i) tailGlobe(K, s.put, s.b - 0.3, 1.95, { c: TAIL_WARM, power: 7, own: true, shadow: true }); } // prettier-ignore
    const t = K.spot(1.6, 1.3); if (t) { tailTable(r, t.x, t.z, 0.9, 0.62, 0.72, [0.38, 0.27, 0.17]), modelAt(r, "mug", t.x - 0.2, 0.72, t.z, "N"), modelAt(r, "bottle", t.x + 0.25, 0.72, t.z + 0.1, "N"), modelAt(r, "stool", t.x - 0.62, 0, t.z, "E"), modelAt(r, "stool", t.x + 0.62, 0, t.z + 0.1, "W"); } // prettier-ignore
    const p0 = [K.x0 + 0.2, K.x1 - 0.2]; washLine(r, p0[0], K.z0 + K.d * 0.32, p0[1], K.z0 + K.d * 0.32, K.h - 0.42, 5, 3 + rnd() * 9);
    tailStand(K, "locker", 0.7, 0.6), tailStand(K, "chest", 1, 0.6), tailGlobes(K, 2, { c: TAIL_WARM });
  },
});
// the bath house: the one place where you were allowed to stand in it. Low tubs of tile, hooks, a drain
addTailRoom("w-bath", {
  hulls: ["cistern"], role: "rest", slot: { w: [3.5, 10], d: [3.5, 10] }, w: [4.5, 6.5], d: [4.5, 6], h: 2.7, holds: ["person", "log", "aside", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2; // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(1.9, 1.15)); if (!s) break; const p = s.put, a = s.a + 0.05, b = s.b - 0.05; p(a, 0, 0.05, b, 0.62, 0.12, C.white, TAILW), p(a, 0, 0.98, b, 0.62, 1.08, C.white, TAILW), p(a, 0, 0.12, a + 0.1, 0.62, 0.98, C.white, TAILW), p(b - 0.1, 0, 0.12, b, 0.62, 0.98, C.white, TAILW), p(a + 0.1, 0, 0.12, b - 0.1, i ? 0.36 : 0.46, 0.98, i ? tailDim(C.brown, 0.8) : C.water, { wet: 1, rim: 0 }); tailTiles(Object.assign((...q) => p(q[0], q[1], q[2] + 1.08, q[3], q[4], q[5] + 1.08, q[6], q[7]), { side: p.side, dir: p.dir }), a, b, 0.02, 0.6, { s: 0.23, t: 0.23, c: i ? C.green : null, line: 0.12 }); p(a - 0.02, 0.62, 0.03, b + 0.02, 0.66, 0.14, C.copper, TAILS), p(a - 0.02, 0.62, 0.96, b + 0.02, 0.66, 1.1, C.copper, TAILS), p(a - 0.02, 0.62, 0.14, a + 0.11, 0.66, 0.96, C.copper, TAILS), p(b - 0.11, 0.62, 0.14, b + 0.02, 0.66, 0.96, C.copper, TAILS); tailTap(p, (a + b) / 2, 0.95, rnd); p(a + 0.15, 0.36, 1.1, a + 0.55, 0.665, 1.115, tailDim(C.cloth, 1.1), TAILC); if (!i) { const [x, , z] = tailAt(p, (a + b) / 2, 0, 0.55); K.light(r.lamp(x, 0.75, z, { power: 4.5, reach: 5.5, c: TAIL_COLD, pure: true, dir: [0, 1, 0], cone: 178, fill: 0.6, shadow: false }), { own: true }).bare = true; } } // prettier-ignore
    const h = K.along(1.8, 0.3); if (h) { const p = h.put; p(h.a, 1.6, 0.03, h.b, 1.7, 0.06, [0.36, 0.26, 0.17], TAILS); for (let i = 0; i < 6; i++) { const u = h.a + 0.15 + i * 0.3; p(u - 0.012, 1.62, 0.06, u + 0.012, 1.66, 0.13, RIM, SOFT); if (rnd() < 0.6) { const c = rnd.pick([C.cloth, CLOTHS.moss, [0.4, 0.2, 0.15]]); p(u - 0.12, 0.95 + 0.2 * rnd(), 0.07, u + 0.12, 1.64, 0.13, tailDim(c, 0.9), TAILC); } } } // prettier-ignore
    tailStand(K, "bench", 1.5, 0.75); { const x = (K.x0 + K.x1) / 2, z = (K.z0 + K.z1) / 2; floorGrate(r, x - 0.35, z - 0.35, x + 0.35, z + 0.35); } // prettier-ignore
    tailGlobes(K, 3, { c: TAIL_WARM, power: 5 });
  },
});
// the sample room: a sealed tube of the water of every year, lit from under. They go from clear to brown
addTailRoom("w-years", {
  hulls: ["cistern"], role: "side", slot: { w: [3, 9], d: [3, 9] }, w: [4.5, 6], d: [4, 5.5], h: 2.8, holds: ["log", "aside", "thing", "person"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2; let year = 0; // prettier-ignore
    for (let i = 0; i < 3; i++) { const s = (i ? f => f() : f => tailMust(K, f))(() => K.along(2.2, 0.45)); if (!s) break; const p = s.put; p(s.a, 0, 0.03, s.b, 0.72, 0.36, tailDim(C.green, 0.62), TAILW), p(s.a - 0.02, 0.72, 0.03, s.b + 0.02, 0.77, 0.4, C.copper, TAILW), p(s.a, 1.62, 0.03, s.b, 1.68, 0.32, C.copper, TAILS); tailCut(s.a + 0.06, s.b - 0.06, 0.15, (a, b) => { const k = clamp(year++ / 34, 0, 1), m = (a + b) / 2, gone = rnd() < 0.08, c = [lerp(0.3, 0.42, k), lerp(0.78, 0.24, k), lerp(0.8, 0.07, k)]; if (gone) return; Object.assign(p(m - 0.036, 0.8, 0.16, m + 0.036, 1.32 + 0.05 * rnd(), 0.232, c, { glow: 0.16, solid: false }), { lampless: true }), p(m - 0.04, 1.36, 0.156, m + 0.04, 1.62, 0.236, [0.35, 0.45, 0.45], { kind: "glass", solid: false }), p(m - 0.045, 0.77, 0.15, m + 0.045, 0.81, 0.24, C.copper, SOFT), p(m - 0.04, 0.6, 0.36, m + 0.04, 0.66, 0.366, C.crust, SOFT); }); const [x, , z] = tailAt(p, (s.a + s.b) / 2, 0, 0.7); K.light(r.lamp(x, 1.15, z, { power: 4.6, reach: 5, c: [lerp(0.4, 0.95, i / 2), lerp(0.9, 0.55, i / 2), lerp(0.88, 0.3, i / 2)], pure: true, cone: 178, dir: TAIL_OUT[p.side].map((q, j) => (j === 1 ? -0.1 : q)), fill: 0.6, shadow: false }), { own: true }).bare = true; } // prettier-ignore
    const t = K.spot(1.5, 1.2); if (t) { tailTable(r, t.x, t.z, 1.0, 0.6, 0.76, [0.36, 0.26, 0.17]), tailSheets(r, t.x, t.z, 0.25, 4, rnd, 0.76), modelAt(r, "stool", t.x, 0, t.z + 0.58, "N"); r.box(t.x + 0.25, 0.76, t.z - 0.2, t.x + 0.33, 1.02, t.z - 0.12, [0.4, 0.9, 0.9], { solid: false, kind: "glass" }); } // prettier-ignore
    tailGlobes(K, 1, { c: TAIL_WARM, power: 4 });
  },
});
// a store of cans and hoses, for a deck that asks for one more room
addTailRoom("w-store", {
  hulls: ["cistern"], role: "side", slot: { w: [3, 9], d: [3, 9] }, w: [4, 6], d: [3.5, 5.5], h: 2.7, holds: ["kit", "body", "aside", "log", "thing"], // prettier-ignore
  build(K) {
    const { r, rnd } = K, C = TAILC2; // prettier-ignore
    for (let i = 0; i < 2; i++) { const s = K.along(2, 0.6); if (!s) break; const p = s.put; if (i) for (let j = 0; j < 3; j++) { const u = s.a + 0.35 + j * 0.62; p(u - 0.03, 1.5, 0.03, u + 0.03, 1.56, 0.3, RIM, SOFT); for (let k = 0; k < 9; k++) { const a = (k / 9) * 6.283, R = 0.25; p(u + Math.cos(a) * R - 0.1, 1.3 + Math.sin(a) * R - 0.035, 0.08 + 0.02 * (k % 2), u + Math.cos(a) * R + 0.1, 1.3 + Math.sin(a) * R + 0.035, 0.18, [C.red, C.dark, C.verd][j], { solid: false, wear: 1, turn: spin(p, (a + 1.57) * (p.side === "N" || p.side === "S" ? 1 : -1)) }); } } else for (let j = 0; j < 7; j++) { const q = tailAt(p, s.a + 0.2 + (j % 4) * 0.45, 0, 0.32), v = j > 3 ? 0.46 : 0; tailRound(r, q[0], q[2], 0.17, v, v + 0.42, j % 3 ? tailDim([0.42, 0.5, 0.5], 0.7 + 0.4 * rnd()) : C.copper, { solid: false }), tailRound(r, q[0], q[2], 0.07, v + 0.42, v + 0.46, C.iron, { solid: false }, 6); } } // prettier-ignore
    tailStand(K, "crateStack", 0.85, 0.85), tailStand(K, "shelf", 1.2, 0.5); const b = K.spot(1.2, 1.2); if (b) { tailRound(r, b.x, b.z, 0.5, 0, 0.62, [0.4, 0.29, 0.18]), tailRound(r, b.x, b.z, 0.45, 0.62, 0.66, C.dark, { solid: false }), tailRound(r, b.x, b.z, 0.3, 0.62, 0.8, C.copper, { solid: false }); } // prettier-ignore
    // spare tiles, stacked white and green on a low sledge, one pile started; some lie where they fell
    const t = K.spot(1.3, 1); if (t) { r.box(t.x - 0.6, 0, t.z - 0.42, t.x + 0.6, 0.1, t.z + 0.42, C.brown, { wear: 1 }); for (let i = 0; i < 6; i++) { const x = t.x - 0.38 + (i % 3) * 0.38, z = t.z + (i > 2 ? 0.2 : -0.2), n = i === 4 ? 3 : 7 + ((i * 5) % 4); for (let j = 0; j < n; j++) { const q = 0.012 * (rnd() - 0.5); r.box(x - 0.17 + q, 0.1 + j * 0.07, z - 0.17 - q, x + 0.17 + q, 0.163 + j * 0.07, z + 0.17 - q, tailDim(i % 2 ? C.green : C.white, 0.75 + 0.35 * rnd()), { wear: 0.6 }); } } for (let i = 0; i < 5; i++) { const x = t.x - 0.5 + i * 0.24, z = t.z + 0.6 + 0.12 * rnd(); r.box(x - 0.08, 0.002, z - 0.06, x + 0.08, 0.02, z + 0.06, i % 2 ? C.green : C.white, { solid: false, turn: [0, rnd() * 3, 0] }); } } // prettier-ignore
    tailGlobes(K, 2);
  },
});

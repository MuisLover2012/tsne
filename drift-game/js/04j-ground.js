// ===== ground: the floor's wear as one soft field over the whole deck, not stamps =====
// A level with floor grime (`grime` entries `at` a point) or `wear` gets every open floor cell painted from one dirt field
// laid over the level in world texels, so nothing repeats from cell to cell and nothing has a hard edge:
// - slow neglect: big pale and dull patches a few cells across (how long since anyone mopped here);
// - dirt gathered along every wall and step face, heavier where two meet (a corner nobody sweeps);
// - the level's floor `stain` / `dirt` entries (spills, the corner behind a stall) as soft, mottled gatherings;
// - `walk` and `lane` lines: the deck rubbed paler and scuffed where feet go, the dirt kicked out into a faint, broken
//   shoulder either side.
// The field only darkens the plate's own colour by shade (a colour step only in the very worst spots), so floors read as
// unkept and tired, not blotched with black. Oil, puddles, patches, cracks and scorch stay as marks on top (04g-grime).
// A level may set `ground: { base, edge, spill }` (multipliers, 1 by default) to make it cleaner or worse.

// how the field turns into shade: `shade` darker per unit of dirt (in 1/16 steps), no darker than `max`; dirt past `step`
// takes one colour step down its ramp; walked lines `polish` lighter; `grit` the faint specks where it's dirtiest
const FLOOR_DIRT = { base: 0.85, edge: 1.1, edgeW: 22, spill: 0.7, shade: 34, max: 60, step: 1.6, polish: 14, grit: 0.12 };
// the floor grime kinds the field takes over (the rest stay stamped marks)
const FLOOR_DIRT_K = new Set(["walk", "lane", "stain", "dirt", "edge"]);
// a reused field for one cell: dirt and polish per texel
const FLOOR_DIRT_D = new Float32Array(4096),
  FLOOR_DIRT_P = new Float32Array(4096),
  FLOOR_NZ = [0, 1, 2].map(() => new Float32Array(4096)), // noise fields for one cell (cellNoise)
  FLOOR_NG = new Float32Array(289),
  FLOOR_EXP = new Float32Array(64); // the wall dirt's fall-off by distance (FLOOR_DIRT.edgeW)

// fill out (64 x 64) with the slow noise vnz(wx / sc, wy / sc, seed) over the cell whose corner is (wx0, wy0) in world
// texels: sampled every 4 texels and blended between, which is all a noise this slow needs (a fraction of the cost)
function cellNoise(out, wx0, wy0, sc, seed) {
  for (let j = 0; j < 17; j++)
    for (let i = 0; i < 17; i++) FLOOR_NG[j * 17 + i] = vnz((wx0 + i * 4) / sc, (wy0 + j * 4) / sc, seed);
  for (let ty = 0; ty < 64; ty++) {
    const j = ty >> 2,
      fy = (ty & 3) / 4;
    for (let tx = 0; tx < 64; tx++) {
      const i = tx >> 2,
        fx = (tx & 3) / 4,
        k = j * 17 + i,
        a = FLOOR_NG[k] + (FLOOR_NG[k + 1] - FLOOR_NG[k]) * fx,
        b = FLOOR_NG[k + 17] + (FLOOR_NG[k + 18] - FLOOR_NG[k + 17]) * fx;
      out[ty * 64 + tx] = a + (b - a) * fy;
    }
  }
  return out;
}

// does this level get a ground field: it has floor grime or level-wide wear
function groundOn(L) {
  return !!(L.wear || (L.grime || []).some(g => g.at && FLOOR_DIRT_K.has(g.k)));
}

// the floor cells still to paint ({ L, G, cells, ... }; groundMore), and the painted tiles of the levels you were in or that were made
// ready ahead (18xa), so dying, a load or a door doesn't paint them all again (level id -> Map cell -> tile)
let GROUND_Q = null;
const GROUND_KEPT = new Map();

// paint the ground field into every open floor cell (CFL), with the level's floor field entries (each { g, x, y }: a
// grime entry and its point in cells), then the cell's stamped marks (stamps: by cell, as paintPlanes takes them) on top.
// On a lift ride (06-level BUILD_NEAR) only the cells round the car now, the rest a few milliseconds a frame (groundMore)
function paintGround(L, entries, stamps) {
  const G = { ...FLOOR_DIRT },
    O = L.ground || {},
    FH = L.floorh ? (x, y) => L.floorh[y]?.[x] ?? 0 : () => 0;
  G.base *= O.base ?? 1;
  G.edge *= O.edge ?? 1;
  G.spill *= O.spill ?? 1;
  if (!GROUND_KEPT.has(L.id)) GROUND_KEPT.set(L.id, new Map());
  const cells = [];
  for (let cy = 0; cy < MH; cy++) for (let cx = 0; cx < MW; cx++) if (MAP[cy][cx] === ".") cells.push(cy * MW + cx);
  const near = BUILD_NEAR;
  if (near) cells.sort((i, j) => groundFar(j, near) - groundFar(i, near)); // nearest last: popped first
  GROUND_Q = {
    L,
    G,
    FH,
    tiles: GROUND_KEPT.get(L.id),
    entries,
    stamps,
    cells,
    sd: (L.seed ?? 1) * 13 + 5,
    lv: L.wear ? wearLevels(L, L.wear, FH) : () => 1,
    // each entry's reach in cells, to find the ones that touch a cell
    reach: entries.map(({ g, x, y }) => {
      const [x0, x1, y0, y1] = groundBox(g);
      return [x + x0 / 64, x + x1 / 64, y + y0 / 64, y + y1 / 64];
    }),
  };
  if (!near) return void groundMore(1e9);
  while (cells.length && groundFar(cells[cells.length - 1], near) <= near[2] + 1.5) groundCell(cells.pop());
  if (!cells.length) GROUND_Q = null;
}
// a cell's distance from a point [x, y] (in cells)
function groundFar(i, [x, y]) {
  return Math.hypot((i % MW) + 0.5 - x, ((i / MW) | 0) + 0.5 - y);
}
// paint more of the queued floor cells, for up to ms milliseconds; true once none are left (06-level buildMore)
function groundMore(ms) {
  const t0 = performance.now();
  while (GROUND_Q && GROUND_Q.cells.length && performance.now() - t0 < ms) groundCell(GROUND_Q.cells.pop());
  if (GROUND_Q && !GROUND_Q.cells.length) GROUND_Q = null;
  return !GROUND_Q;
}
// paint one floor cell (an index into CFL) from the queued field, then its stamped marks
function groundCell(i) {
  const Q = GROUND_Q,
    { G, FH, entries, reach } = Q,
    cx = i % MW,
    cy = (i / MW) | 0,
    t0 = CFL[i],
    kept = Q.tiles.get(i);
  if (!t0 || !t0.c || (t0.lit ??= t0.c.some(c => c >= 16))) return; // (a floor with a light in it, the docks' lane, stays as it is)
  if (kept && kept.from === t0) return void (CFL[i] = kept.tex);
    const open = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && MAP[y][x] === ".",
      // a side that dirt gathers against: a wall, or a step up to a higher floor (not a door or a window)
      against = (nx, ny) => {
        if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) return true;
        const m = MAP[ny][nx];
        return m === "D" || m === "G" ? false : m !== "." ? true : FH(nx, ny) - FH(cx, cy) > 0.04;
      },
      sides = GROUND_SIDES.map(([dx, dy]) => against(cx + dx, cy + dy)),
      // an outside corner's wall cell, diagonal from this one, also gathers a little dirt round it
      diag = GROUND_DIAG.map(([dx, dy]) => !open(cx + dx, cy + dy) && against(cx + dx, cy + dy));
    groundBase(G, cx, cy, Q.sd, 0.35 + 0.65 * Q.lv(cx, cy), sides, diag);
    for (let k = 0; k < entries.length; k++) {
      const [a0, a1, b0, b1] = reach[k];
      if (a1 < cx || a0 > cx + 1 || b1 < cy || b0 > cy + 1) continue;
      const { g, x, y } = entries[k];
      groundEntry(G, g, (x - cx) * 64, (y - cy) * 64, cx * 64, cy * 64);
    }
    CFL[i] = groundTex(G, t0, cx * 64, cy * 64, Q.sd);
  if (Q.stamps[i]) {
    paintPlanes(CFL, { [i]: Q.stamps[i] });
    if (!CFL[i].rip) ripMaps(CFL[i]);
  }
  Q.tiles.set(i, { from: t0, tex: CFL[i] });
}
// the four sides (n e s w) and the four corners (nw ne se sw) of a cell
const GROUND_SIDES = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  GROUND_DIAG = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];

// how far a field entry reaches round its point, in texels [x0, x1, y0, y1]
function groundBox(g) {
  if (g.k === "walk") return GRIME_K.walk.box(g);
  if (g.k === "lane") return [-32, 32, -32, 32];
  const R = groundR(g) * 1.35;
  return [-R, R, -R, R];
}
// a spill's or a gathering's radius in texels
function groundR(g) {
  return (g.k === "dirt" ? 44 : 40) * (g.s ?? 1);
}

// fill the cell's field with the slow neglect and the dirt along its walls (sides n e s w, diag the corners' walls)
function groundBase(G, cx, cy, sd, w, sides, diag) {
  const W = G.edgeW,
    wx0 = cx * 64,
    wy0 = cy * 64,
    big = cellNoise(FLOOR_NZ[0], wx0, wy0, 170, sd), // big soft patches over a few cells
    small = cellNoise(FLOOR_NZ[1], wx0, wy0, 47, sd + 1), // and smaller ones inside them
    brk = cellNoise(FLOOR_NZ[2], wx0, wy0, 29, sd + 2); // what breaks up the dirt along a wall
  if (FLOOR_EXP[1] === 0) for (let i = 0; i < 64; i++) FLOOR_EXP[i] = Math.exp(-i / W);
  const anyEdge = sides.some(Boolean) || diag.some(Boolean);
  for (let ty = 0; ty < 64; ty++)
    for (let tx = 0; tx < 64; tx++) {
      const j = ty * 64 + tx;
      let d = G.base * w * Math.max(0, (big[j] * 0.65 + small[j] * 0.35) * 1.6 - 0.45);
      if (anyEdge) {
        // dirt along each wall: thick at the foot, gone in about a third of a cell, broken up along its length
        let e = 0;
        if (sides[0]) e += FLOOR_EXP[ty];
        if (sides[1]) e += FLOOR_EXP[63 - tx];
        if (sides[2]) e += FLOOR_EXP[63 - ty];
        if (sides[3]) e += FLOOR_EXP[tx];
        for (let s = 0; s < 4; s++) {
          if (!diag[s] || sides[s] || sides[(s + 1) & 3]) continue;
          const ax = s === 0 || s === 3 ? tx : 63 - tx,
            ay = s < 2 ? ty : 63 - ty;
          e += FLOOR_EXP[Math.min(63, Math.hypot(ax, ay) * 1.25) | 0] * 0.8;
        }
        d += G.edge * w * Math.min(1.6, e * (0.45 + 0.9 * brk[j]));
      }
      FLOOR_DIRT_D[j] = d;
      FLOOR_DIRT_P[j] = 0;
    }
}

// add one field entry to the cell's field: (ox, oy) its point from the cell's corner in texels, (wx0, wy0) the cell's
// corner in world texels (for noise that runs on seamlessly into the next cell)
function groundEntry(G, g, ox, oy, wx0, wy0) {
  const a = g.a ?? 1,
    sd = g.seed;
  if (g.k === "walk") {
    const dx = (g.to[0] - g.at[0]) * 64,
      dy = (g.to[1] - g.at[1]) * 64,
      L = Math.hypot(dx, dy) || 1,
      r = (g.h ?? 0.5) * 32,
      wob = cellNoise(FLOOR_NZ[0], wx0, wy0, 50, sd), // the line's width wanders
      patch = cellNoise(FLOOR_NZ[1], wx0, wy0, 38, sd + 1); // its shoulder shows only here and there
    for (let ty = 0; ty < 64; ty++)
      for (let tx = 0; tx < 64; tx++) {
        const x = tx - ox,
          y = ty - oy,
          t = (x * dx + y * dy) / (L * L);
        if (t < -0.05 || t > 1.05) continue;
        const j = ty * 64 + tx,
          d = Math.abs(x * dy - y * dx) / L / (r * (0.85 + 0.3 * wob[j])),
          end = Math.max(0, Math.min(1, (t * L) / 40 + 0.15, ((1 - t) * L) / 40 + 0.15));
        if (d < 1.1) FLOOR_DIRT_P[j] = Math.max(FLOOR_DIRT_P[j], (1 - (d / 1.1) ** 2) * end);
        else if (d < 3) {
          // the shoulder: dirt kicked aside, only here and there along the line
          const patchy = Math.max(0, patch[j] * 1.8 - 0.55);
          FLOOR_DIRT_D[j] += 0.32 * a * Math.sin((Math.PI * (d - 1.1)) / 1.9) * patchy * end;
        }
      }
    return;
  }
  if (g.k === "lane") {
    const hw = (g.w ?? 0.5) * 32,
      dirs = g.dirs || "ew",
      n = g.n ?? 1;
    for (let ty = 0; ty < 64; ty++)
      for (let tx = 0; tx < 64; tx++) {
        const x = tx - 32,
          y = ty - 32;
        let b = 0;
        for (const k of dirs) {
          const ax = k === "e" || k === "w",
            al = ax ? x : y,
            out = k === "e" || k === "s" ? al >= 0 : al <= 0,
            d = out ? Math.abs(ax ? y : x) : Math.hypot(x, y);
          b = Math.max(b, 1 - (d / hw) ** 2);
        }
        if (b > 0) FLOOR_DIRT_P[ty * 64 + tx] = Math.max(FLOOR_DIRT_P[ty * 64 + tx], b * Math.min(1, n));
      }
    return;
  }
  if (g.k === "edge") return; // the field lays its own dirt along every wall
  // a spill or a gathering (stain, dirt): soft, mottled, its rim wandering; a stain keeps a faint dried tide line
  const R = groundR(g),
    tide = g.k === "stain",
    warp = cellNoise(FLOOR_NZ[0], wx0, wy0, 23, sd), // its rim wanders
    mot = cellNoise(FLOOR_NZ[1], wx0, wy0, 13, sd + 2); // and it's thicker in places
  for (let ty = 0; ty < 64; ty++)
    for (let tx = 0; tx < 64; tx++) {
      const x = tx - ox,
        y = ty - oy;
      if (Math.abs(x) > R * 1.35 || Math.abs(y) > R * 1.35) continue;
      const j = ty * 64 + tx,
        q = Math.hypot(x / R, y / (R * 0.82)) + (warp[j] - 0.5) * 0.6;
      if (q >= 1.2) continue;
      const body = q < 1 ? (1 - q * q) ** 2 : 0,
        mottle = 0.65 + 0.55 * mot[j],
        ring = tide && q > 0.5 && q < 0.7 ? 0.15 * (1 - Math.abs(q - 0.6) / 0.1) : 0;
      FLOOR_DIRT_D[j] += G.spill * Math.min(1.5, a) * (body * mottle + ring);
    }
}

// the cell's tile t0 with its field painted in: darker by the dirt (a colour step down only past G.step), paler and scuffed
// along the walked lines, a few grit specks where it's dirtiest
function groundTex(G, t0, wx0, wy0, sd) {
  const sh = t0.s.slice();
  let c = t0.c; // shared with the tile until a spot is dirty enough to take a colour step
  for (let ty = 0; ty < 64; ty++)
    for (let tx = 0; tx < 64; tx++) {
      const j = ty * 64 + tx,
        p = FLOOR_DIRT_P[j],
        d = FLOOR_DIRT_D[j] * (1 - 0.6 * p);
      let ds = -Math.min(G.max, G.shade * d ** 1.15);
      if (p > 0) ds += G.polish * p * (0.6 + 0.7 * hsh((wx0 + tx) >> 1, (wy0 + ty) >> 3, sd + 7)); // rubbed paler, in scuffs
      if (d > 0.5 && hsh(wx0 + tx, wy0 + ty, sd + 9) < G.grit * (d - 0.5)) ds -= 10;
      if (ds > -1 && ds < 1) continue;
      if (d > G.step && c[j] < 16 && DIMC[c[j]] !== c[j] && DIMC[c[j]] !== 0) {
        // (never down to black: the seams stay seams)
        if (c === t0.c) c = t0.c.slice();
        c[j] = DIMC[c[j]];
      }
      sh[j] = Math.max(-127, Math.min(127, sh[j] - ds));
    }
  const t = Object.assign({ ...t0, c, s: sh, gid: 0 }, shrink(c, sh));
  ripMaps(t, t0); // its far copies, now rather than mid-walk (sharing the tile's colour maps where the colours are the same)
  return t;
}

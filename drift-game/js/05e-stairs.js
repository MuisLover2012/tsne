// ===== stairs: where the floor is walked as a ramp, it is drawn (and walked on) as small steps =====
// Two neighbouring open cells whose floors differ by a step (more than 0.04, no more than MOVE.stepH: the same test as fhCell) are
// joined by a flight of N small treads across the half cell either side of their shared edge, N = round(rise / STAIR.rise).
// With s the distance from the shared edge toward the higher or lower cell B (-0.5 to +0.5), the risers stand at
// s_k = -0.5 + (k + 0.5) / N, so the ramp fhAt (13-walk) passes through the middle of every tread. Nothing is stored in the level:
// buildStairs reads `floorh` once when the level is made. The renderer (13-walk drawWalls) and the walkers (stairAt) read it.
const STAIR = {
  rise: 0.0625, // one riser (13.75 cm); the Well's 0.25 per cell becomes 4 steps of 55 cm going
  minSteps: 2, // fewer is just the old single riser at the cell's edge
  stride: 8, // room for the lines of one cell on one axis (at most 6 with 7 steps a side)
  slow: 0.85, // people's pace on steps
  turn: 0.35, // how far (in cells) a walker eases its phase into and out of a stair's ends
};
// the number of treads of the step between two floor heights, or 0 when it is no step (a wall, a ledge, a ramp too gentle to see)
function stairCount(d) {
  const a = Math.abs(d);
  return a > 0.04 && a <= MOVE.stepH ? Math.max(1, Math.round(a / STAIR.rise)) : 0;
}
// the lines (positions in the cell, 0 to 1) and floor offsets of one axis of one cell: lo/hi are the neighbours' height minus
// this cell's (0 when they are no step), so the offset on each stretch between lines is the sum of both halves
function stairAxis(dLo, nLo, dHi, nHi, lines, offs, b) {
  const L = [];
  for (let k = 0; k < nLo; k++) if (-0.5 + (k + 0.5) / nLo > 1e-6) L.push(-0.5 + (k + 0.5) / nLo); // (the cell is B of the low edge)
  for (let k = 0; k < nHi; k++) if (-0.5 + (k + 0.5) / nHi < -1e-6) L.push(1 - 0.5 + (k + 0.5) / nHi); // (and A of the high edge)
  L.sort((p, q) => p - q);
  for (let j = 0; j <= L.length; j++) {
    const u = (j ? L[j - 1] : 0) / 2 + (j < L.length ? L[j] : 1) / 2; // a point of the stretch
    let off = 0;
    if (nLo) {
      let m = 0;
      for (let k = 0; k < nLo; k++) if (-0.5 + (k + 0.5) / nLo < u) m++;
      off += (dLo * (m - nLo)) / nLo; // dLo: this cell minus the low neighbour, so m = nLo gives 0
    }
    if (nHi) {
      let m = 0;
      for (let k = 0; k < nHi; k++) if (-0.5 + (k + 0.5) / nHi < u - 1) m++;
      off += (dHi * m) / nHi; // dHi: the neighbour minus this cell
    }
    offs[b + j] = off;
  }
  for (let j = 0; j < L.length; j++) lines[b + j] = L[j];
  return L.length;
}
// the stair data of a level: for each step cell the lines across it on x and y and the floor offset on each stretch between them,
// or null when the level has none. fh: floor height per cell, map: rows of characters, nowalk: cells you cannot stand on
function buildStairs(fh, map, nowalk, W, H) {
  if (!fh) return null;
  const open = (x, y) => x >= 0 && y >= 0 && x < W && y < H && map[y][x] === "." && !(nowalk && nowalk[y * W + x]);
  const n = (x, y, c) => (open(x, y) ? stairCount(fh[y * W + x] - c) : 0);
  const idx = new Int16Array(W * H),
    cells = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!open(x, y)) continue;
      const c = fh[y * W + x],
        q = [n(x - 1, y, c), n(x + 1, y, c), n(x, y - 1, c), n(x, y + 1, c)].map(v => (v >= STAIR.minSteps ? v : 0));
      if (q.some(v => v)) {
        cells.push([x, y, q]);
        idx[y * W + x] = cells.length;
      }
    }
  if (!cells.length) return null;
  const sz = cells.length * STAIR.stride,
    S = {
      W,
      idx,
      n: cells.length,
      lx: new Float32Array(sz),
      ox: new Float32Array(sz),
      ly: new Float32Array(sz),
      oy: new Float32Array(sz),
      nx: new Uint8Array(cells.length),
      ny: new Uint8Array(cells.length),
    };
  cells.forEach(([x, y, [nl, nr, nu, nd]], k) => {
    const c = fh[y * W + x],
      d = (xx, yy) => (open(xx, yy) ? fh[yy * W + xx] - c : 0);
    S.nx[k] = stairAxis(-d(x - 1, y), nl, d(x + 1, y), nr, S.lx, S.ox, k * STAIR.stride);
    S.ny[k] = stairAxis(-d(x, y - 1), nu, d(x, y + 1), nd, S.ly, S.oy, k * STAIR.stride);
  });
  return S;
}
// the floor offset (above the cell's own height) at (u, v) inside step cell k, u and v in 0..1 across the cell
function treadOff(S, k, u, v) {
  const b = k * STAIR.stride;
  let jx = 0,
    jy = 0;
  while (jx < S.nx[k] && S.lx[b + jx] < u) jx++;
  while (jy < S.ny[k] && S.ly[b + jy] < v) jy++;
  return S.ox[b + jx] + S.oy[b + jy];
}
// the height of the tread under (x, y) in the current level (the floor height of the cell where there are no steps)
function treadAt(x, y) {
  const S = CUR.stairs,
    i = clamp(x | 0, 0, MW - 1),
    j = clamp(y | 0, 0, MH - 1),
    h = CUR.fh ? CUR.fh[j * MW + i] : 0;
  const k = S ? S.idx[j * MW + i] : 0;
  return k ? h + treadOff(S, k - 1, x - i, y - j) : h;
}

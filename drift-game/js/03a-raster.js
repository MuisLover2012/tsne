// ===== raster helpers: the depth buffer, voxel masks, convex polygon spans and fills, lines and pixels =====
const ZBUF = new Float32Array(W * H),
  MASK = new Uint8Array(W * H),
  MB = [0, 0, 0, 0],
  FB_BOX = [W, H, -1, -1]; // every polygon's bounding box since rasterBox() last cleared it (x0, y0, x1, y1)
let VMARK = false; // MASK: pixels voxels drew this frame (VMARK's value: 2 marks a cutscene's cast, 18r), MB: their bounding box
// start a fresh FB_BOX: what's drawn from here on (your gun) widens it
function rasterBox() {
  FB_BOX[0] = W;
  FB_BOX[1] = H;
  FB_BOX[2] = FB_BOX[3] = -1;
}
// the span of a convex screen polygon (points [x, y, 1/z]) on each pixel row: fills SPXL/SPXR (left and right edge) and
// SPZL/SPZR (1/z there), with SPXL > SPXR on rows it misses, and returns the rows covered as [first, last] in SPY
const SPXL = new Float32Array(H),
  SPXR = new Float32Array(H),
  SPZL = new Float32Array(H),
  SPZR = new Float32Array(H),
  SPY = [0, -1];
// the spans of a convex polygon, row by row (SPXL, SPXR and their depths, rows SPY)
function polySpans(pts) {
  const n = pts.length;
  let a = 1e9,
    b = -1e9;
  for (let i = 0; i < n; i++) {
    const py = pts[i][1];
    if (py < a) a = py;
    if (py > b) b = py;
  }
  const y0 = Math.max(0, Math.ceil(a - 0.5)),
    y1 = Math.min(H - 1, Math.floor(b - 0.5));
  SPY[0] = y0;
  SPY[1] = y1;
  if (y0 > y1) return; // between two rows' centres (most far voxel faces): nothing to fill
  for (let y = y0; y <= y1; y++) {
    const sy = y + 0.5;
    let xl = 1e9,
      xr = -1e9,
      zl = 0,
      zr = 0;
    for (let i = 0, p = pts[0]; i < n; i++) {
      const q = pts[i + 1 === n ? 0 : i + 1],
        py = p[1],
        qy = q[1];
      if ((py <= sy && qy > sy) || (qy <= sy && py > sy)) {
        const t = (sy - py) / (qy - py),
          x = p[0] + t * (q[0] - p[0]),
          z = p[2] + t * (q[2] - p[2]);
        if (x < xl) {
          xl = x;
          zl = z;
        }
        if (x > xr) {
          xr = x;
          zr = z;
        }
      }
      p = q;
    }
    SPXL[y] = xl;
    SPXR[y] = xr;
    SPZL[y] = zl;
    SPZR[y] = zr;
  }
}
// fill a convex polygon in one flat palette shade, depth-tested
function fillPoly(pts, col, lvl) {
  let e = 16;
  if (col >= 16) {
    col -= 16;
    e = XE;
  }
  polySpans(pts);
  const y1 = SPY[1],
    fb = FB,
    zb = ZBUF,
    bay = BAY,
    mark = VMARK,
    l8 = lvl * 8,
    base = e + col * NL;
  for (let y = SPY[0]; y <= y1; y++) {
    const xl = SPXL[y],
      xr = SPXR[y],
      zl = SPZL[y];
    if (xl > xr) continue;
    const x0 = Math.max(0, Math.ceil(xl - 0.5)),
      x1 = Math.min(W - 1, Math.floor(xr - 0.5)),
      row = y * W,
      bo = (y & 3) << 2,
      dz = xr > xl ? (SPZR[y] - zl) / (xr - xl) : 0;
    if (x0 < FB_BOX[0]) FB_BOX[0] = x0;
    if (x1 > FB_BOX[2]) FB_BOX[2] = x1;
    if (y < FB_BOX[1]) FB_BOX[1] = y;
    if (y > FB_BOX[3]) FB_BOX[3] = y;
    if (VMARK) {
      if (x0 < MB[0]) MB[0] = x0;
      if (x1 > MB[2]) MB[2] = x1;
      if (y < MB[1]) MB[1] = y;
      if (y > MB[3]) MB[3] = y;
    }
    for (let x = x0; x <= x1; x++) {
      const iz = zl + (x + 0.5 - xl) * dz;
      if (iz <= zb[row + x]) continue;
      zb[row + x] = iz;
      if (mark) MASK[row + x] = mark;
      let l = (l8 + bay[bo | (x & 3)]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      fb[row + x] = base + l;
    }
  }
}
// a line of one colour across the frame
function line(x0, y0, x1, y1, c) {
  x0 |= 0;
  y0 |= 0;
  x1 |= 0;
  y1 |= 0;
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy,
    n = 0;
  while (n++ < 600) {
    if (x0 >= 0 && y0 >= 0 && x0 < W && y0 < H) FB[y0 * W + x0] = c;
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
}
// one pixel of one colour, if it is on screen
function px(x, y, c) {
  x |= 0;
  y |= 0;
  if (x >= 0 && y >= 0 && x < W && y < H) FB[y * W + x] = c;
}
// background: every light is a ship

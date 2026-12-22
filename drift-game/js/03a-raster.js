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
  let a = 1e9,
    b = -1e9;
  for (const p of pts) {
    if (p[1] < a) a = p[1];
    if (p[1] > b) b = p[1];
  }
  const y0 = Math.max(0, Math.ceil(a - 0.5)),
    y1 = Math.min(H - 1, Math.floor(b - 0.5)),
    n = pts.length;
  for (let y = y0; y <= y1; y++) {
    const sy = y + 0.5;
    let xl = 1e9,
      xr = -1e9,
      zl = 0,
      zr = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      if ((p[1] <= sy && q[1] > sy) || (q[1] <= sy && p[1] > sy)) {
        const t = (sy - p[1]) / (q[1] - p[1]),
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
    }
    SPXL[y] = xl;
    SPXR[y] = xr;
    SPZL[y] = zl;
    SPZR[y] = zr;
  }
  SPY[0] = y0;
  SPY[1] = y1;
}
// row y of the polygon worked out by polySpans: its first and last pixel (SPR.a, SPR.b; none if b < a) and its depth across (iz at
// pixel x is SPR.z + x * SPR.d), noted in the boxes of what was drawn on
const SPR = { a: 0, b: -1, z: 0, d: 0 };
function spanRow(y) {
  const xl = SPXL[y],
    xr = SPXR[y],
    zl = SPZL[y];
  SPR.b = -1;
  if (xl > xr) return;
  const x0 = (SPR.a = Math.max(0, Math.ceil(xl - 0.5))),
    x1 = (SPR.b = Math.min(W - 1, Math.floor(xr - 0.5)));
  SPR.d = xr > xl ? (SPZR[y] - zl) / (xr - xl) : 0;
  SPR.z = zl + (0.5 - xl) * SPR.d;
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
}
// a long quad thinner than a pixel (a rail, a cable, a strip far off) is widened to one pixel in place, so it is drawn as a whole
// line; as it is, it would fall between the pixels here and there and break up into dashes until you come close
const THIN = { long: 3 }; // only quads at least this many pixels long: specks stay specks
function thinQuad(p) {
  const [a, b, c, d] = p,
    ux = b[0] + c[0] - a[0] - d[0], // twice the quad's two middle lines
    uy = b[1] + c[1] - a[1] - d[1],
    vx = c[0] + d[0] - a[0] - b[0],
    vy = c[1] + d[1] - a[1] - b[1],
    u = ux * ux + uy * uy,
    v = vx * vx + vy * vy,
    lu = u > v,
    ll = 4 * THIN.long * THIN.long;
  if ((lu ? u : v) < ll) return;
  const len = Math.sqrt(lu ? u : v),
    th = Math.abs(ux * vy - uy * vx) / len / 2; // how thick it is, across its long side
  if (th >= 1) return;
  const g = (1 - th) / 2,
    s = ux * vy - uy * vx > 0 === lu ? g : -g, // which way the first long side lies
    nx = ((lu ? -uy : -vy) / len) * s,
    ny = ((lu ? ux : vx) / len) * s,
    e = lu ? d : b; // the long sides: a-b and d-c along u, a-d and b-c along v
  ((a[0] -= nx), (a[1] -= ny), (c[0] += nx), (c[1] += ny));
  const o = lu ? b : d;
  ((o[0] -= nx), (o[1] -= ny), (e[0] += nx), (e[1] += ny));
}
// fill a convex polygon in one flat palette shade, depth-tested
function fillPoly(pts, col, lvl) {
  polySpans(pts);
  for (let y = SPY[0]; y <= SPY[1]; y++) {
    spanRow(y);
    const { a, b: x1, z, d: dz } = SPR,
      row = y * W,
      bo = (y & 3) << 2;
    for (let x = a; x <= x1; x++) {
      const iz = z + x * dz;
      if (iz <= ZBUF[row + x]) continue;
      ZBUF[row + x] = iz;
      if (VMARK) MASK[row + x] = VMARK;
      let l = (lvl * 8 + BAY[bo | (x & 3)]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      FB[row + x] = 16 + col * NL + l; // (glowing colours, 16 and up, and skin, 32 and up, follow on)
    }
  }
}
// (area: from how many pixels at 320 x 180, across and down, a thing is lit pixel by pixel; foot: how dark it gets where it meets the floor; up,
// down: how much lighter or darker than the thing's middle at most; top: the brightest shade)
const LITF = { area: 900, foot: 3.2, up: 0.7, down: 0.6, top: 0.25 };
// fillPoly for a face of a standing thing: each pixel's place in the level gives it the light falling there (the light
// map, against lmc, the light at the thing's middle, which lvl was worked out from), the patina (04l-patina) and a shadow
// at the foot (foot: the height of the floor it stands on, or -9). n is the way the face looks
function fillLit(pts, col, lvl, n, lmc, foot) {
  polySpans(pts);
  const up = Math.abs(n[2]) > Math.abs(n[0]) + Math.abs(n[1]),
    ew = Math.abs(n[0]) > Math.abs(n[1]),
    q = 0.05 / Math.hypot(n[0], n[1], n[2]),
    nx = n[0] * q, // read the light a little in front of the face
    ny = n[1] * q,
    lay = up ? PATINA.flat : PATINA.wall,
    fine = PATINA.fine,
    G = 1.5 * LGAIN,
    pk = PATINA.k * RELIEF,
    e = 16 + col * NL;
  for (let y = SPY[0]; y <= SPY[1]; y++) {
    spanRow(y);
    const { a, b: x1, z, d: dz } = SPR,
      row = y * W,
      bo = (y & 3) << 2,
      vy = (HZ - y) / FV;
    for (let x = a; x <= x1; x++) {
      const iz = z + x * dz;
      if (iz <= ZBUF[row + x]) continue;
      ZBUF[row + x] = iz;
      if (VMARK) MASK[row + x] = VMARK;
      const w = 1 / iz,
        cam = (2 * x) / W - 1,
        wx = CX + (DX + PX * cam) * w,
        wy = CY + (DY + PY * cam) * w,
        wz = CHt + vy * w,
        bi = bo | (x & 3),
        i = ((wx + nx) * LR + PJX[bi]) | 0,
        j = ((wy + ny) * LR + PJY[bi]) | 0,
        u = up ? wx : ew ? wy : wx + 3.7,
        v = up ? wy : wz + PF;
      let s = lvl;
      if (i >= 0 && j >= 0 && i < LMW && j < LMH) {
        const d = (lmc - LM[j * LMW + i]) * G;
        s += d < -LITF.up ? -LITF.up : d > LITF.down ? LITF.down : d;
      }
      if (s < LITF.top) s = LITF.top; // (at its brightest the wear must still show)
      s += lay[(((v * 32) & 255) << 8) | ((u * 32) & 255)] * pk;
      if (w < 2.4) s += fine[(((v * 256) & 255) << 8) | ((u * 256) & 255)] * PATINA.kf * RELIEF * Math.min(1, 2.4 - w);
      if (!up && wz - foot < 0.14 && wz >= foot) s += (0.14 - wz + foot) * LITF.foot;
      let l = (s * 8 + BAY[bi]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      FB[row + x] = e + l;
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

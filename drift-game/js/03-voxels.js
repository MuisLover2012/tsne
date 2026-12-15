// ===== sprites =====
const BOLT = { w: 3, h: 3, d: new Uint8Array([255, 19, 255, 19, 20, 19, 255, 19, 255]) },
  LOOTS = { w: 4, h: 2, d: new Uint8Array([20, 27, 27, 20, 20, 27, 27, 20]) },
  STIMS = { w: 2, h: 3, d: new Uint8Array([22, 22, 18, 18, 22, 22]) }; // a dropped stim: red and green

// ===== voxels =====
// greedy meshing: merge neighbouring same-coloured faces into rectangles
// up2: build every voxel model at twice the resolution, chamfering the outer edges and corners and filling inner corners,
// so silhouettes come out finer and rounder instead of stair-stepped (thin parts like rails and fingers are left whole)
// the box of a grid that holds all its voxels, grown by pad and kept inside the grid: [x0, x1, y0, y1, z0, z1]
function voxBounds(g, X, Y, Z, pad) {
  let x0 = X,
    x1 = -1,
    y0 = Y,
    y1 = -1,
    z0 = Z,
    z1 = -1;
  for (let z = 0, i = 0; z < Z; z++)
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++, i++)
        if (g[i] !== 255) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
          if (z < z0) z0 = z;
          if (z > z1) z1 = z;
        }
  return [
    Math.max(0, x0 - pad),
    Math.min(X - 1, x1 + pad),
    Math.max(0, y0 - pad),
    Math.min(Y - 1, y1 + pad),
    Math.max(0, z0 - pad),
    Math.min(Z - 1, z1 + pad),
  ];
}
// a voxel grid at twice the detail, with edges rounded off
function up2(g, X, Y, Z) {
  const X2 = X * 2,
    Y2 = Y * 2,
    h = new Uint8Array(X2 * Y2 * Z * 2).fill(255),
    E = 255;
  // the grid padded by one empty voxel on every side, so neighbours need no bounds checks
  const PX = X + 2,
    PXY = PX * (Y + 2),
    pg = new Uint8Array(PXY * (Z + 2)).fill(E);
  for (let z = 0; z < Z; z++)
    for (let y = 0; y < Y; y++) pg.set(g.subarray((z * Y + y) * X, (z * Y + y + 1) * X), (z + 1) * PXY + (y + 1) * PX + 1);
  // only the box the model fills (and one voxel round it, where inner corners fill in) needs working out
  const [bx0, bx1, by0, by1, bz0, bz1] = voxBounds(g, X, Y, Z, 1);
  for (let z = bz0; z <= bz1; z++)
    for (let y = by0; y <= by1; y++)
      for (let x = bx0; x <= bx1; x++) {
        const p = (z + 1) * PXY + (y + 1) * PX + x + 1,
          c = pg[p];
        // empty with nothing beside it: no corner of it fills in
        if (c === E && (pg[p - 1] & pg[p + 1] & pg[p - PX] & pg[p + PX] & pg[p - PXY] & pg[p + PXY]) === E) continue;
        for (let o = 0; o < 8; o++) {
          const sx = o & 1 ? 1 : -1,
            sy = o & 2 ? PX : -PX,
            sz = o & 4 ? PXY : -PXY;
          let v = c;
          const tx = pg[p + sx],
            ty = pg[p + sy],
            tz = pg[p + sz];
          if (c !== E) {
            const ex = tx === E && pg[p - sx] !== E,
              ey = ty === E && pg[p - sy] !== E,
              ez = tz === E && pg[p - sz] !== E;
            if ((ex && ey && pg[p + sx + sy] === E) || (ex && ez && pg[p + sx + sz] === E) || (ey && ez && pg[p + sy + sz] === E))
              v = E;
          } else {
            if (tx !== E && ty !== E && pg[p + sx + sy] !== E) v = tx;
            else if (tx !== E && tz !== E && pg[p + sx + sz] !== E) v = tz;
            else if (ty !== E && tz !== E && pg[p + sy + sz] !== E) v = ty;
          }
          if (v !== E) h[((2 * z + ((o >> 2) & 1)) * Y2 + 2 * y + ((o >> 1) & 1)) * X2 + 2 * x + (o & 1)] = v;
        }
      }
  h.box = [2 * bx0, 2 * bx1 + 1, 2 * by0, 2 * by1 + 1, 2 * bz0, 2 * bz1 + 1]; // every voxel is in here: greedy needn't look for them
  return h;
}
const UP = true; // the finer models; off falls back to the plain grid
// built lazily (on first sight, or a few each frame in spare time) so the game still starts fast
const LAZY = [];
function vmodel(g, X, Y, Z, s, extra, up = UP, person) {
  if (X * Y * Z > 120000 && !person) up = false; // big pieces are fine already, and would cost too much to double
  if (!up) return Object.assign({ faces: greedy(g, X, Y, Z, true), X, Y, Z, s }, extra);
  const o = Object.assign({ X: X * 2, Y: Y * 2, Z: Z * 2, s: s / 2, built: false }, extra); // built: its faces (either detail) are made
  let f = null,
    lf = null;
  Object.defineProperty(o, "faces", {
    get() {
      if (!f) ((f = greedy(up2(g, X, Y, Z), X * 2, Y * 2, Z * 2, true)), (o.built = true));
      return f;
    },
    enumerable: true,
  });
  // the plain grid too, for when it's far enough off that the finer one would only cost time
  const lo = { X, Y, Z, s };
  Object.defineProperty(lo, "faces", {
    get() {
      if (!lf) ((lf = greedy(g, X, Y, Z, true)), (o.built = true));
      return lf;
    },
  });
  o.lo = lo;
  LAZY.push(o);
  return o;
}
// true while a system holds the warm-up back (18x-transit: in a lift car, where a model meshed in a moving frame would show as a hitch)
let WARM_HOLD = false;
// mesh models from the queue for about this many milliseconds (at least one: a big one takes longer), the newest first
function warmModels(ms) {
  if (WARM_HOLD) return;
  const t = performance.now();
  while (LAZY.length && performance.now() - t < ms) LAZY.pop().faces;
}
// greedy meshing in two steps: one pass over the voxels lists every open face (per direction: its slice, its cell in
// that slice and its colour), then each slice merges its faces into rectangles. Only the faces are visited, not every
// voxel six times over, so rebuilding a shot-up prop stays quick
function greedy(g, X, Y, Z, smooth) {
  const faces = [],
    XY = X * Y,
    LX = X + 1,
    LXY = LX * (Y + 1);
  // occupancy padded by two voxels on every side, so neighbour and normal tests need no bounds checks
  const QX = X + 4,
    QXY = QX * (Y + 4),
    occ = new Uint8Array(QXY * (Z + 4)),
    O0 = 2 * QXY + 2 * QX + 2;
  const [bx0, bx1, by0, by1, bz0, bz1] = g.box || voxBounds(g, X, Y, Z, 0); // only the box the model fills is looked at (up2 knows it)
  let nf = 0; // how many voxels are filled: no direction can have more open faces
  for (let z = bz0; z <= bz1; z++)
    for (let y = by0; y <= by1; y++) {
      const gr = z * XY + y * X,
        or = O0 + z * QXY + y * QX;
      for (let x = bx0; x <= bx1; x++) if (g[gr + x] !== 255) ((occ[or + x] = 1), nf++);
    }
  // smooth shading: a surface normal (into NV3) estimated from the occupancy round a voxel (base: its padded index);
  // faces where the real surface turns away from the face direction get darker, so rounded shapes shade round
  const NV3 = new Float32Array(3);
  const nrm = base => {
    let nx = 0,
      ny = 0,
      nz = 0;
    for (let dz = -2; dz <= 2; dz++)
      for (let dy = -2; dy <= 2; dy++) {
        // a row of five at once, without branches: how many are filled, and their pull along x
        const r = base + dz * QXY + dy * QX,
          o0 = occ[r - 2],
          o1 = occ[r - 1],
          o3 = occ[r + 1],
          o4 = occ[r + 2],
          n = o0 + o1 + occ[r] + o3 + o4;
        nx += 2 * (o0 - o4) + o1 - o3;
        ny -= dy * n;
        nz -= dz * n;
      }
    const l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; // (not Math.hypot: many times slower, and these are small whole numbers)
    NV3[0] = nx / l;
    NV3[1] = ny / l;
    NV3[2] = nz / l;
  };
  // per axis: sizes along the slice axis a and the slice's u and v, the occupancy step along a, lattice strides of a, u, v
  const AX = [
    [X, Y, Z, 1, 1, LX, LXY],
    [Y, X, Z, QX, LX, 1, LXY],
    [Z, X, Y, QXY, LXY, 1, LX],
  ];
  // every open face, per direction d (from d * nf on, FN[d] of them): its slice a (FA), its cell v * NU + u in that slice (FC)
  // and its colour (FV)
  const FA = new Int32Array(6 * nf),
    FC = new Int32Array(6 * nf),
    FV = new Int32Array(6 * nf),
    FN = new Int32Array(6);
  for (let z = bz0; z <= bz1; z++)
    for (let y = by0; y <= by1; y++)
      for (let x = bx0; x <= bx1; x++) {
        const i = z * XY + y * X + x,
          c = g[i];
        if (c === 255) continue;
        const oi = O0 + z * QXY + y * QX + x;
        let done = false; // the normal is worked out once, for the first open face
        for (let d = 0; d < 6; d++) {
          const ax = d >> 1,
            sg = d & 1 ? -1 : 1,
            st = AX[ax][3];
          if (occ[oi + sg * st]) continue;
          let cls = 0;
          if (smooth) {
            if (!done) {
              nrm(oi);
              done = true;
            }
            const rim = 1 - NV3[ax] * sg;
            cls = rim < 0.12 ? 0 : rim < 0.3 ? 1 : rim < 0.55 ? 2 : 3;
          }
          const k = d * nf + FN[d]++;
          FA[k] = ax === 0 ? x : ax === 1 ? y : z;
          FC[k] = ax === 0 ? z * Y + y : ax === 1 ? z * X + x : y * X + x;
          FV[k] = c | (cls << 6);
        }
      }
  // one slice's faces at a time (65535 = none); merged cells are cleared again, so the mask is clean for the next slice
  const mask = new Uint16Array(Math.max(Y * Z, X * Z, X * Y)).fill(65535);
  for (let d = 0; d < 6; d++) {
    const ax = d >> 1,
      sg = d & 1 ? -1 : 1,
      [NA, NU, NVV, , lA, lU, lV] = AX[ax],
      fa = FA.subarray(d * nf),
      fc = FC.subarray(d * nf),
      fv = FV.subarray(d * nf),
      n = FN[d];
    // sort the faces by slice, keeping their order inside a slice (counting sort)
    const start = new Int32Array(NA + 1),
      ord = new Int32Array(n);
    for (let k = 0; k < n; k++) start[fa[k] + 1]++;
    for (let a = 0; a < NA; a++) start[a + 1] += start[a];
    const pos = start.slice(0, NA);
    for (let k = 0; k < n; k++) ord[pos[fa[k]]++] = k;
    for (let a = 0; a < NA; a++) {
      const k0 = start[a],
        k1 = start[a + 1];
      if (k0 === k1) continue;
      for (let k = k0; k < k1; k++) mask[fc[ord[k]]] = fv[ord[k]];
      const lp = (sg > 0 ? a + 1 : a) * lA;
      // grow each face into the widest, then tallest, rectangle of the same colour (in the order of a full scan)
      for (let k = k0; k < k1; k++) {
        const cell = fc[ord[k]],
          c = mask[cell];
        if (c === 65535) continue;
        const v = (cell / NU) | 0,
          u = cell - v * NU;
        let w = 1;
        while (u + w < NU && mask[cell + w] === c) w++;
        let h = 1;
        grow: while (v + h < NVV) {
          for (let q = 0; q < w; q++) if (mask[cell + h * NU + q] !== c) break grow;
          h++;
        }
        for (let j = 0; j < h; j++) mask.fill(65535, cell + j * NU, cell + j * NU + w);
        faces.push(
          lp + u * lU + v * lV,
          lp + (u + w) * lU + v * lV,
          lp + (u + w) * lU + (v + h) * lV,
          lp + u * lU + (v + h) * lV,
          d,
          c,
        );
      }
    }
  }
  return new Int32Array(faces);
}
// props: X x Y x Z voxels at 1/16 of a tile each; colours >=16 glow
function prop(X, Y, Z, fn) {
  const g = new Uint8Array(X * Y * Z).fill(255);
  const set = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) g[(z * Y + y) * X + x] = c;
  };
  const ell = (cx, cy, rx, ry, z0, z1, c) => {
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) set(x, x, y, y, z0, z1, c);
  };
  fn(set, ell, g);
  return { faces: greedy(g, X, Y, Z, true), X, Y, Z, s: 1 / 16, g }; // g: the raw voxels (the turning item previews draw them)
}

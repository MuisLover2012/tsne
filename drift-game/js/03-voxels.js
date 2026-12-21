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
// ===== voxel people =====
// a character is a 24 x 22 x 54 voxel grid (x across, y front-to-back with the face toward y=21, z up), sculpted from
// rounded parts (ellipsoids and tapered capsules) and posed by its joints
// a person's voxel grid. The body is designed on a 24 x 22 x 54 plan and drawn PS times finer, the head at one
// voxel per plan voxel, so a person stands about seven heads tall (real proportions) with a detailed face
const PS = 1.27,
  PSX = 1.19, // a little narrower across and front to back than up: a solid, compact build
  PSY = 1.21,
  VX = 34,
  VY = 38, // room out front for a rifle (and the same behind, so the body stays centred)
  VZ = 69,
  VS = 0.8 / VZ,
  PCX = 16.5, // where the plan's middle (11.5, 11) lands in the grid; the head is moved by the same whole steps
  PCY = 19;
// how high a standing person's neck (where the head starts) and the top of their head are, in the world
const PERCH_DROP = 2; // how far a body up on a bar stool sits below standing, in plan voxels (its seat is 0.28 high)
const NECK_Z = 42 * PS * VS,
  TOP_Z = 51 * PS * VS;
// A posed body (03b-rig) is built in a wider grid, so a stretched arm has room: the same grid with GPX more voxels on
// each side across and GPY front and back. Places in it are counted as in the plain grid (so they can be below 0)
const WIDE = [8, 8, 22]; // [across, front and back, front and back for a body that bends or reaches far (rig.far)]
let GPX = 0,
  GPY = 0;
const vi = (x, y, z) => (z * (VY + 2 * GPY) + y + GPY) * (VX + 2 * GPX) + x + GPX;
// the drawing tools for a person's grid g: one voxel, a box, an ellipsoid, a tapered capsule, and paint (the
// frontmost voxel of a column recoloured, or one built out in front of it)
function voxTools(g) {
  const put = (x, y, z, c) => {
    if (x >= -GPX && y >= -GPY && z >= 0 && x < VX + GPX && y < VY + GPY && z < VZ) g[vi(x, y, z)] = c;
  };
  const set = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, z, c);
  };
  const ell = (cx, cy, cz, rx, ry, rz, c, keep) => {
    for (let z = Math.floor(cz - rz); z <= cz + rz; z++)
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const dx = (x + 0.5 - cx) / rx,
            dy = (y + 0.5 - cy) / ry,
            dz = (z + 0.5 - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1 && (!keep || keep(x + 0.5, y + 0.5, z + 0.5))) put(x, y, z, c);
        }
  };
  const cap = (a, b, r0, r1, c) => {
    const ex = b[0] - a[0],
      ey = b[1] - a[1],
      ez = b[2] - a[2],
      L2 = ex * ex + ey * ey + ez * ez || 1,
      R = Math.max(r0, r1);
    for (let z = Math.floor(Math.min(a[2], b[2]) - R); z <= Math.max(a[2], b[2]) + R; z++)
      for (let y = Math.floor(Math.min(a[1], b[1]) - R); y <= Math.max(a[1], b[1]) + R; y++)
        for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
          const px = x + 0.5 - a[0],
            py = y + 0.5 - a[1],
            pz = z + 0.5 - a[2];
          let t = (px * ex + py * ey + pz * ez) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const r = r0 + (r1 - r0) * t,
            qx = px - ex * t,
            qy = py - ey * t,
            qz = pz - ez * t;
          if (qx * qx + qy * qy + qz * qz <= r * r) put(x, y, z, c);
        }
  };
  // paint the frontmost voxel at (x,z); d=1 builds one out in front of it
  const paint = (x, z, c, d = 0) => {
    for (let y = VY + GPY - 1; y >= -GPY; y--)
      if (g[vi(x, y, z)] !== 255) {
        put(x, y + d, z, c);
        return;
      }
  };
  return { put, set, ell, cap, paint };
}
// what a pose's name says about the legs and the body's height: its parts ("legs+arms"), whether it aims, and U, how
// far its hips sit below standing. Legs never stretch, so the hips come down as far as it takes for a planted foot or
// knee to reach the deck: a little at full stride (the bob of a walk), more to kneel, or as far as the rig squats
function posePre(name, rig) {
  const [pose0, hold] = name.split("+"), // "legs+arms": a frame of the legs with a held arm pose (a body on your shoulder)
    gait = pose0.startsWith("wk:") ? pose0.split(":").slice(1).map(Number) : null,
    stair = pose0.startsWith("st:") ? pose0.split(":").slice(1).map(Number) : null, // "st:FRAME:DIR:TREADS": a stair gait (legTargets)
    ease = stair && stair[3] < 1 ? [stair[0] / STAIR.frames, stair[4]] : null, // "st:FRAME:DIR:TREADS:K:REACH": only K of the way from the walk at that moment into it (the first and last step of a flight)
    pose = gait || stair ? "idle" : pose0,
    aim = pose.startsWith("aim") || pose.includes("Aim"),
    ck = pose.startsWith("crouch") ? 1 : pose.startsWith("half") ? 0.5 : 0,
    swing = (g, reach) => Math.cos(g * 2 * Math.PI) * reach,
    stride = gait
      ? swing(...gait)
      : stair
        ? swing(stair[0] / STAIR.frames, 0.8) * (ease ? stair[3] : 1) + (ease ? swing(...ease) * (1 - stair[3]) : 0)
        : POSE_STRIDE[pose] || 0,
    spread = POSE_SIDE[pose],
    run = pose[0] === "r" || pose.startsWith("crouchR"),
    jump = pose === "jump",
    slide = pose === "slide",
    cx = 11.5,
    cy = 11,
    sit = pose === "sit",
    U0 = -8 * ck - (slide ? 6 : 0) - (sit ? 9 : 0) - (pose === "perch" ? PERCH_DROP : 0) - ((rig && rig.squat) || 0),
    mix = (a, b) => a.map((v, i) => v + (b[i] - v) * ck),
    pre = { pose, ck, stride, spread, run, jump, slide, sit, cx, cy, mix, gait: gait || ease, stair, limp: rig && rig.legs },
    U = U0 - hipDrop(legTargets({ ...pre, T: z => z + U0 }));
  return { pose, hold, aim, U, pre };
}
// arms: an arm pose of its own ([left elbow, left hand, right elbow, right hand], as in ARM_POSES), for a hand that
// must be exactly where the thing it holds is
// head: the head turned on the neck, [yaw (to their left), pitch (down), roll (toward their left shoulder)] in radians.
// rig: the rest of a posed body (03b-rig: spine, hip, shrug, hands, face, limp legs). A legs name "wk:PHASE:REACH" is
// a moment of a real walk (legTargets): PHASE 0..1 through the cycle, REACH 1 a full stride
function voxPerson(o, name, arms, head, rig) {
  const held = HOLD_HANDS[name.split("+").pop()];
  if (held && !rig) rig = { hands: held, plain: true }; // a hold pose's hands close round what they hold (03b-rig), in the plain grid the holds are fitted in
  [GPX, GPY] = (head || rig) && !(rig && rig.plain) ? [WIDE[0], WIDE[rig && rig.far ? 2 : 1]] : [0, 0];
  const g = new Uint8Array((VX + 2 * GPX) * (VY + 2 * GPY) * VZ).fill(255),
    { put, set, ell, cap, paint } = voxTools(g),
    { pose, hold, aim, U, pre } = posePre(name, rig),
    { cx, cy } = pre,
    sk = o.skin,
    BW = [0.88, 1, 1.12][o.build ?? 1],
    body = planTools(put, ell, cap, paint),
    limbs = { arms: [], legs: [], U, BW }, // each limb's joints in plan voxels, to check lengths and find the hands (tools/clip.js); U: how far this pose sits below a standing body (planPoint)
    T = z => z + U,
    base = { g, hold, o, aim, U, sk, BW, limbs, arms, ...pre },
    q = { ...base, ...body, T };
  // a posed body (head turned, spine bent, shaped hands: 03b-rig) builds its head apart, bends the trunk and turns the
  // head on it, and only then hangs the arms from where the shoulders went; any other body is drawn straight
  const posed = !!(head || rig),
    R = rig || {},
    H = posed ? new Uint8Array(g.length).fill(255) : g,
    ht = posed ? voxTools(H) : { put, set, ell, cap, paint },
    things = () => o.hand && HAND_THINGS[o.hand](q, ...limbs.arms.slice(-2).map(a => a[2])), // a glass, a cigarette, a horn
    strap = () => {
      if (o.strap !== undefined)
        for (let z = T(29); z <= T(41); z++) body.paint(Math.round(7.5 + (z - T(29)) * 0.75), z, o.strap, 1); // a strap across the chest
    };
  voxLegs(q);
  voxTorso(q);
  if (!posed) {
    voxArms(q);
    things();
  }
  // the head at full detail, sat on the finer body's neck (its heights count from there, in grid voxels)
  const zc0 = Math.round(T(42) * PS),
    hx = PCX - cx,
    hy = PCY - cy;
  voxHead({
    ...base,
    g: H,
    face: R.face,
    put: (x, y, z, c) => ht.put(x + hx, y + hy, z, c),
    set: (x0, x1, y0, y1, z0, z1, c) => ht.set(x0 + hx, x1 + hx, y0 + hy, y1 + hy, z0, z1, c),
    ell: (x, y, z, rx, ry, rz, c, keep) =>
      ht.ell(x + hx, y + hy, z, rx, ry, rz, c, keep && ((a, b, d) => keep(a - hx, b - hy, d))),
    cap: (a, b, r0, r1, c) => ht.cap([a[0] + hx, a[1] + hy, a[2]], [b[0] + hx, b[1] + hy, b[2]], r0, r1, c),
    paint: (x, z, c, d) => ht.paint(x + hx, z, c, d),
    T: z => zc0 + z - 42,
  });
  if (posed) {
    strap();
    limbs.warp = rigWarp(g, H, rigBend(head || [0, 0, 0], R, U));
    q.rig = R;
    voxArms(q);
    things();
    if (o.plates) armourShell(q, o.plates);
  } else {
    if (o.plates) armourShell(q, o.plates);
    strap();
  }
  pyjamaStripes(g, o);
  wearAndTear(g, o);
  // portrait: front view of the head (as built, before any turn)
  const pd = new Uint8Array(144).fill(255);
  for (let r = 0; r < 12; r++)
    for (let x = 0; x < 12; x++) {
      const z = zc0 + 11 - r;
      for (let y = VY + GPY - 1; y >= -GPY; y--) {
        const c = H[vi(x + 6 + hx, y, z)];
        if (c !== 255) {
          pd[r * 12 + x] = c;
          break;
        }
      }
    }
  const X = VX + 2 * GPX,
    Y = VY + 2 * GPY,
    raw = { X, Y, Z: VZ, g, px: GPX, py: GPY }; // raw: for menu renders (px, py: a posed body's wider grid)
  GPX = GPY = 0;
  return vmodel(g, X, Y, VZ, VS, { por: { w: 12, h: 12, d: pd }, raw, limbs }, UP, true);
}
// drawing tools that take the body plan's numbers (x across, y forward, z up, as on the 24 x 22 x 54 plan) and draw
// them PS times finer into the grid: the body's shapes stay smooth at the finer size
function planTools(put, ell, cap, paint) {
  const X = x => PCX + (x - 11.5) * PSX,
    Y = y => PCY + (y - 11) * PSY,
    Z = z => z * PS,
    P = a => [X(a[0]), Y(a[1]), Z(a[2])],
    // the grid voxels a plan voxel's span [a, a+1) covers along one axis
    span = (f, a, b) => [Math.round(f(a)), Math.max(Math.round(f(a)), Math.round(f(b + 1)) - 1)];
  const set = (x0, x1, y0, y1, z0, z1, c) => {
    const [ax, bx] = span(X, x0 - 0.5, x1 - 0.5),
      [ay, by] = span(Y, y0 - 0.5, y1 - 0.5),
      [az, bz] = span(Z, z0, z1);
    for (let z = az; z <= bz; z++) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) put(x, y, z, c);
  };
  return {
    set,
    P,
    put: (x, y, z, c) => set(x, x, y, y, z, z, c),
    ell: (x, y, z, rx, ry, rz, c, keep) =>
      ell(
        X(x),
        Y(y),
        Z(z),
        rx * PSX,
        ry * PSY,
        rz * PS,
        c,
        keep && ((a, b, d) => keep(11.5 + (a - PCX) / PSX, 11 + (b - PCY) / PSY, d / PS)),
      ),
    cap: (a, b, r0, r1, c) => cap(P(a), P(b), r0 * PSX, r1 * PSX, c), // limbs as slim as the body
    paint: (x, z, c, d = 0) => {
      const [ax, bx] = span(X, x - 0.5, x - 0.5),
        [az, bz] = span(Z, z, z);
      for (let gz = az; gz <= bz; gz++) for (let gx = ax; gx <= bx; gx++) paint(gx, gz, c, d);
    },
  };
}
// armour worn over the clothes: a one-voxel shell of plate grown out over the chest, the arms and the legs
// (plates: { chest, arms, legs } colours, any of them left out). Plates have a darker rim where they end
function armourShell(q, plates) {
  const { g, T } = q,
    at = (x, y, z) => (x < -GPX || y < -GPY || z < 0 || x >= VX + GPX || y >= VY + GPY || z >= VZ ? 255 : g[vi(x, y, z)]),
    // which plate covers a body voxel here, if any
    part = (x, gz) => {
      const ax = Math.abs(x + 0.5 - PCX) / PSX,
        z = Math.floor(gz / PS); // back to the plan's heights
      if (plates.legs !== undefined && z >= T(3) && z <= T(22)) return plates.legs;
      if (plates.chest !== undefined && z >= T(29) && z <= T(40) && ax <= 5.6) return plates.chest;
      if (plates.arms !== undefined && z >= T(30) && z <= T(41) && ax > 5.6) return plates.arms;
    },
    add = [];
  for (let z = 1; z < VZ - 1; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        if (at(x, y, z) !== 255) continue;
        for (const [dx, dy, dz] of [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]) {
          if (at(x + dx, y + dy, z + dz) === 255) continue;
          const c = part(x + dx, z + dz),
            pz = Math.floor(z / PS);
          if (c !== undefined) {
            add.push([x, y, z, pz === T(3) || pz === T(22) || pz === T(29) || pz === T(40) || pz === T(41) ? DK[1][c & 15] : c]);
            break;
          }
        }
      }
  for (const [x, y, z, c] of add) g[vi(x, y, z)] = c;
}
// how far a foot reaches forward and back from the hip at full stride, in plan voxels: long enough that a planted foot
// keeps up with the deck going by (feet slide much less), short enough to stay a walk and not a lunge
const GAIT = { walk: 6.5, run: 6, stance: 0.62 }; // stance: the share of a walk's cycle a foot spends planted (gaitLeg)
// leg length in person voxels: thigh and shin. Like the arms (ARM_LEN), the same in every pose: a pose says where the
// foot (or a kneeling knee) goes and which way the knee points, and the knee bends to fit
const LEG_LEN = [11, 10.4];
// where each leg wants to be in this pose: the hip, a knee and an ankle to aim for ([left, right], each
// { hip, knee, ank, plant }); plant: "foot" on the deck, "knee" on the deck (kneeling), or null in the air
function legTargets(q) {
  const { ck, stride, spread, run, jump, slide, sit, cx, cy, T, mix, pose } = q;
  return [-1, 1].map(side => {
    const hx = cx + side * 2.3,
      up = spread && spread[1] === side, // side-step: this foot is off the deck
      s = side < 0 ? stride : -stride,
      hip = [hx, cy, T(24)];
    let knee, ank;
    // a limp or lifted body's legs go where its rig says (03b-rig): knee and ankle, [across, forward, height]
    if (q.limp) {
      const [k, a] = q.limp[side < 0 ? 0 : 1];
      return { hip, knee: [cx + k[0], cy + k[1], k[2]], ank: [cx + a[0], cy + a[1], a[2]], plant: null };
    }
    if (ck && (stride || pose.endsWith("P"))) {
      // the crouch walk: hips low, knees bent forward, the back heel lifting as it pushes off
      knee = [hx, cy + s * 2.2 + 0.5 + ck * 3.5, 13 - ck * 2 + Math.max(0, s) * ck * 1.2];
      ank = [hx, cy + s * 3.6, 2.6 + Math.max(0, -s) * 1.4 * ck];
    } else if (ck) {
      knee = mix([hx, cy + 0.5, 13], side < 0 ? [hx, cy + 5.5, 15] : [hx, cy + 1.5, 2.4]);
      ank = mix([hx, cy, 2.6], side < 0 ? [hx, cy + 4.5, 2.6] : [hx, cy - 8.6, 2.8]);
    } // kneeling on the right knee, the shin flat on the deck behind it
    else if (pose === "hang") {
      // hanging from the hands: legs loose, knees a little bent, toes against the wall
      knee = [hx, cy + 1.6, 12.5];
      ank = [hx + side * 0.4, cy + 2.2, 3];
    } else if (jump) {
      // knees tucked up, feet hanging back
      knee = [hx, cy + 3.5, 14.5];
      ank = [hx, cy - 0.5 + side, 7.5];
    } else if (sit) {
      // sitting on a bench: thighs level, shins down to the deck
      knee = [hx, cy + 6, 15.5];
      ank = [hx, cy + 10, 2.6];
    } else if (pose === "perch") {
      // up on a bar stool: thighs forward and a little down, boots on the front of the stool's ring (the shins clear
      // of the seat's edge)
      knee = [hx + side * 0.6, cy + 10, T(22)];
      ank = [hx + side * 0.9, cy + 8, 9.4];
    } else if (pose === "drape") {
      // limp over a shoulder: bent at the hips, the legs hanging a little bent
      knee = [hx, cy + 9, T(20)];
      ank = [hx, cy + 12, T(11.5)];
    } else if (slide) {
      // the left leg out in front, the right folded under
      knee = side < 0 ? [hx, cy + 5.5, 12] : [hx, cy + 3, 4.5];
      ank = side < 0 ? [hx, cy + 10, 3] : [hx, cy - 2.5, 2.6];
    } else if (spread) {
      // side-step: feet planted wide or close, the moving foot lifted with a bent knee
      const fx = hx + side * spread[0];
      knee = [hx + side * spread[0] * 0.6, cy + 0.5 + (up ? 1.6 : 0), 13 + (up ? 1.2 : 0)];
      ank = [fx, cy + (up ? 0.6 : 0), 2.6 + (up ? 2.4 : 0)];
    } else if (run) {
      // the front knee lifts, the back heel kicks up
      const f = Math.max(0, s),
        k = Math.max(0, -s);
      knee = [hx, cy + s * GAIT.run * 0.8 + 0.8, 13 + f * 1.6];
      ank = [hx, cy + s * GAIT.run - k * 0.5, 2.6 + k * 2.8 + f * 0.5];
    } else if (q.stair) {
      // a stair: each foot stays planted on its tread while the body passes over it, a whole tread behind at the end of its
      // stance, then swings up (or down) to the next tread a tread ahead (stairFoot)
      const [fr, fy, fz, lift] = stairFoot(q.stair, side < 0 ? 0 : 0.5);
      knee = [hx, cy + fy * 0.6 + 0.5 + lift * 0.5, 13 + fz * 0.5 + lift * 0.6];
      ank = [hx, cy + fy, 2.6 + fz];
      if (!q.gait) return { hip, knee, ank, plant: fr ? "foot" : null };
      // the first and last step of a flight: part of the way from the walk into the stair gait
      const [wKnee, wAnk] = walkFoot(q.gait, side, hx, cy),
        k = q.stair[3],
        part = (w, st) => w.map((v, i) => v + (st[i] - v) * k);
      return { hip, knee: part(wKnee, knee), ank: part(wAnk, ank), plant: (k < 0.5 ? wAnk[2] < 3.6 : fr) ? "foot" : null };
    } else if (q.gait) {
      [knee, ank] = walkFoot(q.gait, side, hx, cy);
    } else {
      knee = [hx, cy + s * GAIT.walk * 0.6 + 0.5, 13];
      ank = [hx, cy + s * GAIT.walk, 2.6];
    }
    return { hip, knee, ank, plant: knee[2] < 3.5 ? "knee" : ank[2] < 3.6 && !sit && pose !== "hang" ? "foot" : null };
  });
}
// one leg of a real walk ([where in the cycle, how long the steps are], which side, the hip's place across and forward): its
// [knee, ankle]. Each foot stays planted while the body passes over it (the heel peeling up at the end), then lifts and swings
// through to land a stride ahead; the right foot is half a cycle behind the left
function walkFoot(gait, side, hx, cy) {
  const p = (((gait[0] + (side < 0 ? 0 : 0.5)) % 1) + 1) % 1,
    S = GAIT.walk * gait[1],
    u = p < GAIT.stance ? p / GAIT.stance : (p - GAIT.stance) / (1 - GAIT.stance),
    fy = p < GAIT.stance ? S * (1 - 2 * u) : S * (2 * u * u * (3 - 2 * u) - 1),
    lift =
      p < GAIT.stance
        ? Math.max(0, (u - 0.82) / 0.18) * 0.9
        : Math.max(Math.sin(u * Math.PI), (1 - u) * 0.9) * (0.35 + gait[1] * 0.65);
  return [
    [hx, cy + fy * 0.6 + 0.5 + lift * 2.2, 13 + lift * 1.3],
    [hx, cy + fy, 2.6 + lift * 3],
  ];
}
// one foot of the stair gait ([frame, direction (+1 up, -1 down), treads per cell], this foot's lead in cycles): [planted, how far
// forward of the hip, how high above the lowest tread, how far its knee lifts], in plan voxels. The body is over a riser at
// frame 0 and 8: the planted feet are then a tread apart, half a tread either side of the hip, the front one a riser higher (going
// up) or lower (going down). During its stance a foot holds still on its tread, so against the body it runs back, and up or down
// by the part of the riser it has passed; then it swings forward to the next tread, lifted clear of the nosing
function stairFoot([frame, dir, treads], lead) {
  const pv = PS * VS, // a plan voxel in cells
    reach = 1 / treads / 2 / pv, // half a tread
    rise = STAIR.rise / pv,
    p = (((frame / STAIR.frames + lead) % 1) + 1) % 1,
    up = dir > 0,
    sm = u => u * u * (3 - 2 * u);
  if (p < 0.5) {
    const f = 1 - 4 * p; // +1 as the foot lands in front, -1 as it leaves behind
    return [1, reach * f, rise * (0.5 + (up ? 0.5 : -0.5) * f), 0];
  }
  const u = (p - 0.5) * 2,
    lo = up ? 0 : rise, // the rear tread's height, then the front's
    hi = up ? rise : 0,
    z = lo + (hi - lo) * (up ? sm(Math.min(1, u * 1.35)) : sm(Math.max(0, u * 1.2 - 0.2))),
    arc = Math.sin(u * Math.PI) * (up ? 4.5 : 2.4);
  return [u < 0.1 || u > 0.9 ? 1 : 0, reach * (2 * sm(u) - 1), z + arc, arc]; // (still on the tread as it lifts, and as it lands: both feet are down at the frames of a footfall)
}
// how far the hips must come down so every planted foot is within a leg's reach, or a kneeling knee exactly a thigh
// away (it can be negative: a kneel sits as high as the thigh allows)
function hipDrop(legs) {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    kneel = legs.find(l => l.plant === "knee");
  if (kneel) return kneel.hip[2] - (kneel.knee[2] + Math.sqrt(Math.max(0, LEG_LEN[0] ** 2 - far(kneel.hip, kneel.knee) ** 2)));
  let d = 0;
  for (const l of legs)
    if (l.plant === "foot") {
      const L = LEG_LEN[0] + LEG_LEN[1] - 0.05;
      d = Math.max(d, l.hip[2] - (l.ank[2] + Math.sqrt(Math.max(0, L * L - far(l.hip, l.ank) ** 2))));
    }
  return d;
}
// a leg at full length: the knee placed so thigh and shin keep their lengths, bending the way a knee does (out in
// front of the line from hip to ankle); a kneeling leg puts its knee on the deck first and lays the shin from there
function legReach({ hip, knee, ank, plant }) {
  if (plant === "knee") {
    const k = unit3(knee.map((v, i) => v - hip[i])).map((v, i) => hip[i] + v * LEG_LEN[0]);
    return [k, unit3(ank.map((v, i) => v - k[i])).map((v, i) => k[i] + v * LEG_LEN[1])];
  }
  const n = unit3(ank.map((v, i) => v - hip[i])),
    off = v => {
      const k = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
      return v.map((x, i) => x - n[i] * k); // the part of v square to the leg's line
    },
    fwd = off(Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0]),
    want = off(knee.map((v, i) => v - hip[i])),
    bend = want[0] * fwd[0] + want[1] * fwd[1] + want[2] * fwd[2] > 0.3 ? want : [want[0], fwd[1] * 4, fwd[2] * 4]; // never backwards
  return limbReach(
    hip,
    hip.map((v, i) => v + n[i] * 5 + bend[i]),
    ank,
    LEG_LEN,
  );
}
// a person's legs and boots, posed for the stride, crouch, run, jump or slide
function voxLegs(q) {
  const { put, ell, cap, o } = q;
  for (const leg of legTargets(q)) {
    const hip = leg.hip,
      [knee, ank] = legReach(leg);
    q.limbs.legs.push([hip, knee, ank]);
    cap(hip, knee, 2.4, 1.9, o.dark);
    cap(knee, ank, 1.9, 1.4, o.cy && o.cy.legs ? 14 : o.dark);
    if (o.cy && o.cy.legs) {
      ell(knee[0], knee[1] + 1.2, knee[2], 1.3, 1, 1.3, 3);
      put(Math.round(knee[0]), Math.round(knee[1] + 2.2), Math.round(knee[2]), 20);
    }
    // the boot: flat on the deck, or pointing the way the shin's end does when the foot is in the air or laid back
    const flat = ank[2] < 4 && leg.plant !== "knee",
      t = flat ? [0, 1, 0] : unit3([0, ank[1] - knee[1] + 3, ank[2] - knee[2] > -3 ? -2 : 0.5]);
    ell(ank[0], ank[1] + 1.2 * t[1], ank[2] - 1.2 + 1.2 * t[2], 1.9, flat ? 3.1 : 2.6, flat ? 1.5 : 2, o.boot ?? 15);
    cap([ank[0], ank[1], ank[2]], [ank[0], ank[1], ank[2] + 2.4], 1.6, 1.6, o.boot ?? 15);
  }
}
// the coat's skirt, hips, waist, chest and shoulders, belt, pack and emblem
function voxTorso(q) {
  const { put, ell, paint, o, cx, cy, T, BW, sit, pose } = q;
  // long coat: a flared skirt from the belt to the knees, open at the front; sitting, it ends on the seat (the hem lies
  // there, it doesn't hang down through it)
  if (o.coat)
    for (let z = T(sit || pose === "perch" ? 22 : 11); z <= T(27); z++) {
      const f = (T(27) - z) / 16,
        rx = 4.9 + f * 1.7,
        ry = 3.5 + f * 1.3;
      for (let y = 0; y < VY; y++)
        for (let x = 0; x < VX; x++) {
          const dx = (x + 0.5 - cx) / rx,
            dy = (y + 0.5 - cy) / ry,
            d = dx * dx + dy * dy;
          if (d <= 1 && d > 0.55) put(x, y, z, Math.abs(x + 0.5 - cx) < 1 && y + 0.5 > cy ? o.acc : o.suit);
        }
    }
  // torso
  ell(cx, cy, T(25.5), 4.6, 3.3, 3.2, o.dark); // hips
  if (o.bulk) {
    // a guard's padded fatigues: a straight, square-shouldered trunk
    ell(cx, cy, T(31), 4.6 * BW, 3.3, 4.6, o.suit); // waist
    ell(cx, cy + 0.2, T(37), 5.1 * BW, 3.6 * (BW > 1 ? 1.05 : 1), 5, o.suit); // chest
    ell(cx, cy, T(40.6), 5.9 * BW, 3.1, 2.2, o.suit); // shoulders
  } else {
    ell(cx, cy, T(31), 4.4 * BW, 3.1, 4.6, o.suit); // waist
    ell(cx, cy + 0.2, T(37.2), 4.8 * BW, 3.2 * (BW > 1 ? 1.05 : 1), 4.8, o.suit); // chest, tapering to the waist
    ell(cx, cy, T(40.5), 4.4 * BW, 2.8, 1.8, o.suit); // the top of the shoulders, sloping to the neck
    for (const sx of [-1, 1]) ell(cx + sx * 5 * BW, cy, T(39.4), 1.9, 2.1, 2, o.suit); // rounded shoulder caps
  }
  // a belly (0 none, 1 round, 2 big): the trunk swells forward and a little wider, and hangs over the belt
  if (o.belly) {
    const b = o.belly;
    ell(cx, cy + b * 1.1, T(31), 4.4 * BW + b * 0.9, 3.1 + b * 1.7, 4.6 + b * 0.6, o.suit);
    ell(cx, cy + b * 1.3, T(27.8), 4.5 * BW + b * 0.9, 3.3 + b * 1.8, 2.2 + b * 0.5, o.suit);
  }
  ell(cx, cy + (o.belly || 0) * 0.7, T(27.4), 4.7 + (o.belly || 0) * 0.5, 3.4 + (o.belly || 0), 0.9, o.belt ?? 15); // belt
  paint(11, T(27), 13);
  paint(12, T(27), 13); // buckle
  if (o.pack) {
    if (o.bulk) ell(cx, cy - 4.4, T(35), 3.6, 1.8, 5, o.pack);
    else ell(cx, cy - 3.9, T(35), 3, 1.5, 4.4, o.pack);
    ell(cx, cy - 5.6, T(33), 2.4, 1, 2, 15);
  }
  for (const x of [9, 10]) for (const z of [T(36), T(37)]) paint(x, z, o.acc); // emblem
}
// held arm poses (hands up, working, and the cutscene gestures in 18m-cutscene): left elbow, left hand, right elbow,
// right hand, each [across, forward, height] from the body's centre. Arms not in the table swing with the stride
// prettier-ignore
const ARM_POSES = {
  hands: [[-7.4, 0.5, 41], [-6.6, 1, 49], [7.4, 0.5, 41], [6.6, 1, 49]], // surrender
  work: [[-6.6, 3.5, 34], [-3.5, 7.5, 33], [6.6, 3.5, 34], [3.5, 7.5, 33]],
  wave: [[-6.8, 0, 33.5], [-7, 0, 27], [8, 0.5, 42], [8.8, 1.5, 49.5]],
  wave2: [[-6.8, 0, 33.5], [-7, 0, 27], [8.6, 0.5, 42], [10.6, 1.5, 48.5]],
  point: [[-6.8, 0, 33.5], [-7, 0, 27], [6.8, 4.5, 39], [6.4, 9.8, 39.5]],
  cross: [[-6.6, 3.2, 33], [3.2, 5.8, 35], [6.6, 3.2, 33.5], [-3.2, 6.1, 34.4]],
  give: [[-6, 2.5, 32.5], [-2.2, 8.2, 34], [6, 2.5, 32.5], [2.2, 8.2, 34]],
  parcel: [[-6, 2.5, 32.5], [-2.6, 7.6, 35], [6, 2.5, 32.5], [2.6, 7.6, 35]],
  hips: [[-9, -0.5, 33], [-5.4, 0.5, 28.5], [9, -0.5, 33], [5.4, 0.5, 28.5]],
  shrug: [[-7.6, 2, 33.5], [-9.6, 5, 36.5], [7.6, 2, 33.5], [9.6, 5, 36.5]],
  explain: [[-6.8, 0, 33.5], [-7, 0, 27], [7, 1.5, 33.5], [5.6, 7, 34.5]],
  think: [[-6.4, 2.6, 33], [3.5, 4.6, 34.5], [5.5, 4, 35], [1.5, 5, 44]],
  sit: [[-6.6, 0.5, 31.5], [-4.2, 4.5, 24], [6.6, 0.5, 31.5], [4.2, 4.5, 24]],
  // at the bar (18n opening1), the heights for someone up on a stool (perch: the bar top is at 34 in their frame):
  // perch, hands resting on the thighs; bar, both forearms on the bar; slump, chin propped on the right hand, bored;
  // reachBar, both hands out to something on the bar; deal, the right hand out to shake on a deal
  perch: [[-6.4, 2.5, 32.5], [-4, 8, 28.5], [6.4, 2.5, 32.5], [4, 8, 28.5]],
  bar: [[-6.6, 8, 35.2], [-2.6, 13, 35.8], [6.6, 8, 35.2], [2.2, 12.6, 35.8]],
  slump: [[-6.6, 8, 35.4], [-1.8, 12.4, 36], [4.6, 9.5, 34.8], [0.8, 4.6, 41.6]],
  reachBar: [[-7.6, 6, 35], [-8.4, 13, 39.2], [7.6, 6, 35], [8.4, 13, 39.2]],
  deal: [[-6.6, 2.5, 32.5], [-4.2, 8, 28.8], [7.2, 6, 34], [1.4, 13.4, 37]],
  // package, carrying something in both hands (18m carries a prop between the hands); hug, holding it up close to the
  // chest (sitting); reachLow, hands down on a bar, standing; nudge, the right hand flat on top of something on the
  // bar, sliding it along
  package: [[-7.2, 3.5, 32.5], [-8.4, 9, 33.5], [7.2, 3.5, 32.5], [8.4, 9, 33.5]],
  hug: [[-7.2, 3, 33.5], [-8.4, 7, 37], [7.2, 3, 33.5], [8.4, 7, 37]],
  reachLow: [[-7.6, 6, 34], [-8.4, 12.6, 36.4], [7.6, 6, 34], [8.4, 12.6, 36.4]],
  nudge: [[-6.8, 0.5, 33.5], [-7, 1.5, 27.5], [7.6, 6, 37], [6.2, 13.4, 41.6]],
  // forearms up in front of the chest, palms out: a flinch, warding something off (18t)
  guard: [[-6.5, 4.5, 36], [-3.5, 8.5, 43], [6.5, 4.5, 36], [3.5, 8.5, 43]],
  // thrown off balance (the stumble reaction, 18t, goes to and fro between them): one arm flung up and forward, the
  // other out low for a hold; kept within a door's width
  flailA: [[-8, 3, 41], [-8.5, 7, 48.5], [8.5, 4.5, 35], [10.5, 9.5, 36]],
  flailB: [[-8.5, 4.5, 35], [-10.5, 9.5, 36], [8, 3, 41], [8.5, 7, 48.5]],
  // arms hanging still, and the hand movements people make while they talk (18m blends between them)
  down: [[-6.8, 0, 33.5], [-7, 0, 27], [6.8, 0, 33.5], [7, 0, 27]],
  talkA: [[-6.8, 0.5, 33.5], [-7, 1, 27.5], [7, 2, 33.5], [5.4, 7, 34]],
  talkB: [[-6.8, 2, 33], [-4.6, 6.8, 33], [6.8, 2, 33], [4.6, 6.8, 33]],
  talkC: [[-7, 2, 33.5], [-5.4, 7, 34], [6.8, 0.5, 33.5], [7, 1, 27.5]],
  talkD: [[-6.8, 0.5, 33.5], [-7, 0.5, 27.5], [6.8, 3, 35], [3.8, 7, 38.5]],
  // a takedown in a killcam (18q): grab with the left, cock the right fist high, then drive it down
  grab: [[-5.4, 4.5, 38], [-2, 9.5, 41.5], [8.4, -2.5, 43], [6.8, -0.5, 49.5]],
  // a rear choke (13l): the right arm goes past the side of their neck and hooks across the front of their throat
  // (chokeArms puts the hand there for how close they stand; this entry stops beside the neck, with no hand, and only
  // measures the fit). The left hand pushes the back of their head
  choke: [[-8.5, 0.5, 39], [-2.5, 6, 46.5], [8.5, 0.5, 39], [6.4, 9.5, 42.6]],
  windup: [[-5.4, 4.5, 38], [-2, 9.8, 41.5], [9, -4.5, 46], [6, -4, 53.5]],
  strike: [[-5.6, 3.5, 36.5], [-3, 8, 38], [5.6, 6.5, 38.5], [1.8, 12, 34]],
  follow: [[-6.2, 2, 35], [-5, 5.5, 33], [3.5, 6.5, 35], [-2.5, 9, 29]],
  // a human shield (15g): the guard stands right in front of you, its back to your chest; your left arm goes over
  // its shoulder beside the helmet and the hand hooks down over the front of that shoulder (placed for
  // JUGG.shield's fit and side), the right pushes a pistol out past them; the held guard pulls at that hand with both
  shield: [[-9.5, 6, 45], [-8.3, 14.2, 42.8], [8.8, 4.5, 40.5], [7.2, 14.5, 42.5]],
  clutch: [[-7, 4, 35], [-5.3, 5.6, 41.9], [5, 6, 35], [-3, 6.2, 40.9]],
  // hanging on a wall (Wall grab, 15e): both hands up over the head, gripping the wall in front
  hang: [[-6.6, 3, 46.5], [-4.6, 7, 51.5], [6.6, 3, 46.5], [4.6, 7, 51.5]],
  // a body over your right shoulder (Infiltration's running grab): the right arm hooked up under its knees, clamping
  // its legs to your chest, the left hanging free; and the body itself, limp, its arms dangling past its head
  carry: [[-6.8, 0, 33.5], [-7, 0, 27], [9, 2, 31], [10.5, 9, 36.3]],
  // dragging a body (13b): both arms back and down, a hand round each ankle
  drag: [[-6, -4, 32], [-3, -12.5, 28.5], [6, -4, 32], [3, -12.5, 28.5]],
  drape: [[-8.5, 5, 43], [-6, 11, 49.5], [8.5, 5, 43], [6, 11, 49.5]],
  // carrying a body between two (18r): the one at its head lifts it under the arms, both hands out in front, low
  lift: [[-6.5, 3, 31], [-4.5, 9.5, 28.5], [6.5, 3, 31], [4.5, 9.5, 28.5]],
  // holding something small in both hands in front of the chest (the package, 18r)
  hold: [[-6, 2.5, 32], [-2.4, 7.6, 32.5], [6, 2.5, 32], [2.4, 7.6, 32.5]],
  // in a club (18n opening1; a loop in 18m steps between them): drink, the left forearm on the bar and the right hand's
  // glass at the mouth; table, both forearms lying on a table top (0.34 cell: 31 in a seated body's frame, the forearm's
  // middle 1.6 above it so it rests on the top and doesn't sink in), sitting; lips, sitting, the right hand at the lips (a
  // cigarette or a glass, the look's hand), rest, that hand resting out on the table; polishA/B, a glass turned in a rag
  // at the chest (the bartender)
  drink: [[-6.6, 8, 34.6], [-2.6, 13, 35.2], [6.4, 4.5, 37], [2.2, 5.6, 44.5]],
  table: [[-6.6, 5, 33], [-2.8, 10.5, 32.6], [6.6, 5, 33], [2.6, 10.5, 32.6]],
  // leanTable, standing at a low round table (top 0.34 cell, 22 in the body's frame) with both forearms on it, the body bent over them
  leanTable: [[-6.6, 5, 27], [-2.8, 11, 23.5], [6.6, 5, 27], [2.8, 11, 23.5]],
  lips: [[-6.6, 5, 33], [-2.8, 10.5, 32.6], [7, 4, 34], [2.4, 5.4, 44]],
  rest: [[-6.6, 5, 33], [-2.8, 10.5, 32.6], [7.2, 5, 33], [5.6, 11.2, 32.8]],
  polishA: [[-6.4, 3.5, 32.5], [-1.6, 8, 35.5], [6.4, 3.5, 32.5], [1.4, 8.6, 37.6]],
  polishB: [[-6.4, 3.5, 32.5], [-1.4, 8.2, 36], [6.4, 3.5, 32.5], [2.8, 7.6, 35.4]],
  // the band: keysA/B, hands on a keyboard, sitting (chords, then the left hand down the low end); hornA/B, both hands
  // on the horn (its mouthpiece at the lips, drawn with the body: hand "horn"); bassA/B, the left hand up the neck of an
  // upright bass at their left, the right plucking; drumA/B, brushes on the drums, sitting
  keysA: [[-6.6, 4, 32], [-4, 11.5, 31.5], [6.6, 4, 32], [4.4, 11.5, 31.5]],
  keysB: [[-7.4, 3.5, 32], [-7.6, 11, 31], [6.4, 4, 32.5], [2.6, 11.8, 32.5]],
  hornA: [[-6, 4.5, 33.5], [1.2, 7.4, 38], [7.2, 3.5, 31], [2.4, 7.8, 32]],
  hornB: [[-6, 4.5, 34], [1, 7.4, 38.8], [7.2, 3.5, 31.5], [2.6, 7.8, 32.8]],
  bassA: [[-8.6, 3, 37], [-7.4, 6.5, 45], [6.6, 3.5, 31], [0.2, 7.5, 30]],
  bassB: [[-8.6, 3, 36.5], [-7.4, 6.5, 43], [6.6, 3.5, 31.5], [-0.8, 7.6, 31.2]],
  drumA: [[-6.6, 3.5, 31.5], [-4, 10.5, 30.5], [6.6, 3.5, 32], [4.8, 9.5, 34]],
  drumB: [[-6.6, 3.5, 32], [-4.8, 9.5, 34], [6.6, 3.5, 31.5], [4, 10.5, 30.5]],
};
// small things a person holds whatever their pose (their look's hand): drawn with plan tools q at the hands l and r
// (plan points), or, for an instrument, against the body
const HAND_THINGS = {
  // a squat glass, a finger of something amber in it, held low (its foot level with the hand's underside: a hand on
  // a table sets it down on the top, not into it)
  glass: (q, l, r) => {
    q.cap([r[0], r[1] + 1.1, r[2] - 0.2], [r[0], r[1] + 1.1, r[2] + 2.4], 1.1, 1.1, 13);
    q.cap([r[0], r[1] + 1.1, r[2] + 0.2], [r[0], r[1] + 1.1, r[2] + 1], 0.8, 0.8, 3);
  },
  // a cigarette between two fingers, its tip burning
  cig: (q, l, r) => {
    q.cap([r[0], r[1] + 0.8, r[2] + 0.4], [r[0] + 0.3, r[1] + 2.6, r[2] + 0.9], 0.35, 0.35, 12);
    q.put(Math.round(r[0] + 0.3), Math.round(r[1] + 2.9), Math.round(r[2] + 1), 19);
  },
  // the bartender's glass in the left hand and a rag in the right
  rag: (q, l, r) => {
    HAND_THINGS.glass(q, r, l);
    q.ell(r[0], r[1] + 0.6, r[2] + 0.4, 1.6, 1.2, 1.8, 12);
  },
  // brushes for the drums, one in each hand
  brushes: (q, l, r) => {
    for (const h of [l, r]) q.cap([h[0], h[1] + 0.6, h[2]], [h[0], h[1] + 6, h[2] - 2.4], 0.35, 0.6, 13);
  },
  // a horn played at the lips: the mouthpiece at the mouth, the neck bending down into a long body, a U at the bottom
  // and the bell flaring up and out
  horn: q => {
    const { cx, cy, T } = q,
      P = (x, y, z) => [cx + x, cy + y, T(z)],
      pts = [
        P(0.3, 4.6, 44.6),
        P(0.8, 7, 42.6),
        P(1.6, 8, 38),
        P(2.2, 8.2, 31),
        P(2.8, 7.4, 27.6),
        P(3.4, 5.8, 29),
        P(3.8, 5.6, 33),
      ],
      rad = [0.45, 0.7, 1, 1.2, 1.5, 1.6, 2.6];
    for (let i = 1; i < pts.length; i++) q.cap(pts[i - 1], pts[i], rad[i - 1], rad[i], i < 2 ? 15 : 4);
    for (const z of [36, 34, 32]) q.ell(cx + 1.6, cy + 9.2, T(z), 0.6, 0.6, 0.5, 3); // the keys down its front
    q.ell(cx + 3.8, cy + 5.6, T(33.6), 1.9, 1.9, 0.5, 0); // the dark mouth of the bell
  },
};
// arm length in person voxels: upper arm and forearm. A hanging hand reaches the upper thigh
const ARM_LEN = [9.2, 8.6];
// an arm that points where its pose says, at full length: the elbow along the upper arm's line, the hand along the
// forearm's
function armSwing(sh, e0, h0) {
  const u = unit3(e0.map((v, i) => v - sh[i])),
    f = unit3(h0.map((v, i) => v - e0[i])),
    el = sh.map((v, i) => v + u[i] * ARM_LEN[0]);
  return [el, el.map((v, i) => v + f[i] * ARM_LEN[1])];
}
// a two-part limb (arm or leg, part lengths [A, B]) whose end must be at h0, as far as it reaches: the middle joint
// bends out toward e0
function limbReach(sh, e0, h0, [A, B]) {
  const v = h0.map((x, i) => x - sh[i]),
    d = Math.min(Math.hypot(...v), A + B - 0.01),
    n = unit3(v),
    ha = sh.map((x, i) => x + n[i] * d),
    w = e0.map((x, i) => x - sh[i]),
    k = w[0] * n[0] + w[1] * n[1] + w[2] * n[2],
    bend = unit3(w.map((x, i) => x - n[i] * k)), // the joint's side, square to the line from one end to the other
    a = (A * A - B * B + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, A * A - a * a));
  return [sh.map((x, i) => x + n[i] * a + bend[i] * h), ha];
}
// a 3D vector scaled to length 1 (zero stays zero)
function unit3(v) {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
}
// a held pose by name; "a~b~0.5" is halfway from pose a to pose b (for smooth changes between poses)
function armPose(pose) {
  if (ARM_POSES[pose]) return ARM_POSES[pose];
  const [a, b, k] = pose.split("~"),
    A = ARM_POSES[a],
    B = ARM_POSES[b];
  return A && B ? A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * +k)) : null;
}
// the arms for the pose (hands up, working, aiming, swinging, pumping), and the gun in the right hand
function voxArms(q) {
  const { put, set, ell, cap, pose, hold, o, aim, stride, run, jump, slide, cx, cy, T, sk, BW } = q;
  // arms: shoulder, elbow, hand
  // (a posed body's shoulders go where its bent spine carries them, and lift with a shrug: 03b-rig)
  const W = q.limbs.warp,
    shrug = (q.rig && q.rig.shrug) || [0, 0],
    sL = W ? W.body([cx - 5.5 * BW, cy, T(40) + shrug[0]]) : [cx - 5.5 * BW, cy, T(40)],
    sR = W ? W.body([cx + 5.5 * BW, cy, T(40) + shrug[1]]) : [cx + 5.5 * BW, cy, T(40)];
  const CYB = o.cy || {},
    chromeArm = !!CYB.arms; // old gunmetal forearms with copper joints when there's an arm module
  // every arm is ARM_LEN long whatever its pose: a pose's elbow and hand say which way each part points, or, when
  // the hand holds something (a gun, a parcel, a neck), where the hand must be, and the elbow bends to fit
  const arm = (sh, e0, h0, bare, hold) => {
    const [el, ha] = hold ? limbReach(sh, e0, h0, ARM_LEN) : armSwing(sh, e0, h0);
    q.limbs.arms.push([sh, el, ha]);
    cap(sh, el, 2, 1.7, o.suit);
    cap(el, ha, 1.7, 1.4, chromeArm ? 14 : o.suit);
    if (bare) return; // the arm carries on in another model (the choke, 13l)
    if (!chromeArm)
      cap(
        [el[0] + (ha[0] - el[0]) * 0.82, el[1] + (ha[1] - el[1]) * 0.82, el[2] + (ha[2] - el[2]) * 0.82],
        ha,
        1.5,
        1.5,
        o.acc === 12 ? o.suit : o.dark,
      );
    if (q.rig)
      rigHand(q, sh === sL ? 0 : 1, el, ha, chromeArm ? 3 : (o.glove ?? sk)); // a real hand, shaped for what it does
    else ell(ha[0], ha[1], ha[2], 1.4, 1.5, 1.6, chromeArm ? 3 : (o.glove ?? sk));
    if (chromeArm) {
      put(Math.round(el[0]), Math.round(el[1] + 1.6), Math.round(el[2]), 20);
      put(Math.round((el[0] + ha[0]) / 2), Math.round((el[1] + ha[1]) / 2 + 1.4), Math.round((el[2] + ha[2]) / 2), 20);
    }
    return ha;
  };
  if (typeof q.arms === "function") return q.arms(q, arm, sL, sR); // arms of their own, hung off the shoulders (13r)
  const ap = q.arms || armPose(hold || pose);
  if (ap) {
    // a held pose from the table: left elbow and hand, then right elbow and hand, around the body's centre; broad
    // people hold their arms wider and further out, so the arms clear the chest
    const at = v => [cx + v[0] * BW, cy + v[1] + (v[1] > 2 ? (BW - 1) * 4 : 0), T(v[2])],
      hangs = (e, h) => e[2] - h[2] > 5 && Math.hypot(e[0] - h[0], e[1] - h[1]) < 1.5; // a loose arm: it just gets longer
    arm(sL, at(ap[0]), at(ap[1]), false, !hangs(ap[0], ap[1]));
    const hR = arm(sR, at(ap[2]), at(ap[3]), pose === "choke" && !q.arms, !hangs(ap[2], ap[3])); // the table's choke stops at their neck: only to measure the fit (13l)
    if (pose === "shield") {
      cap([hR[0], hR[1] + 0.4, hR[2] + 1.1], [hR[0], hR[1] + 3.2, hR[2] + 1.1], 0.8, 0.8, 15); // the pistol's slide
      cap([hR[0], hR[1] + 0.6, hR[2] + 0.6], [hR[0], hR[1] + 0.2, hR[2] - 1], 0.7, 0.7, 0); // its grip in the fist
    }
    if (pose === "parcel") {
      set(10, 13, cy + 7, cy + 9, T(34), T(36), 13); // a sealed parcel held out in both hands, with a red seal
      set(11, 12, cy + 9, cy + 9, T(35), T(35), 2);
    }
  } else if (aim && o.rifle) voxRifleAim(q, arm, sL, sR);
  else if (aim) {
    // a pistol pushed out in both hands: arms nearly straight from the shoulders, meeting in front of the face,
    // the left hand cupped under the right
    const z = T(39.4);
    arm(sR, [cx + 4.2, cy + 7.5, T(37.6)], [cx + 1.2, cy + 13.4, z - 0.4], false, true);
    arm(sL, [cx - 4.4, cy + 7, T(37)], [cx - 0.6, cy + 13, z - 1.2], false, true);
    cap([cx + 0.5, cy + 12.6, z + 1.1], [cx + 0.5, cy + 15.2, z + 1.1], 0.8, 0.8, 15); // slide
    cap([cx + 0.5, cy + 13, z + 0.6], [cx + 0.5, cy + 12.6, z - 1], 0.7, 0.7, 0); // grip
  } else {
    // each arm swings against its leg; running bends the elbows and pumps them
    let hR;
    if (jump) {
      arm(sL, [cx - 7.4, cy + 1, T(36)], [cx - 7.8, cy + 2.5, T(31.5)]);
      hR = arm(sR, [cx + 7.4, cy + 1, T(36)], [cx + 7.8, cy + 2.5, T(31.5)]);
    } else if (slide) {
      arm(sL, [cx - 7, cy - 1.5, T(33)], [cx - 7.6, cy - 4.5, T(26)]);
      hR = arm(sR, [cx + 6.8, cy + 1.5, T(33.5)], [cx + 7, cy + 3.5, T(28)]);
    } else if (run) {
      const a = stride * 1.3;
      arm(sL, [cx - 6.8, cy - a - 0.5, T(34)], [cx - 6.3, cy - a + 3, T(31 + Math.max(0, a))]);
      hR = arm(sR, [cx + 6.8, cy + a - 0.5, T(34)], [cx + 6.3, cy + a + 3, T(31 + Math.max(0, -a))]);
    } else {
      const a = stride * 1.6;
      arm(sL, [cx - 6.8, cy - a, T(33.5)], [cx - 7, cy - a * 2, T(27)]);
      hR = arm(sR, [cx + 6.8, cy + a, T(33.5)], [cx + 7, cy + a * 2, T(27)]);
    }
    if (o.gun) voxHandGun(q, hR);
  }
}
// a pistol held loose in a hand
function voxHandGun({ set }, hand) {
  const [hx, hy, hz] = hand.map(Math.round);
  set(hx - 1, hx, hy, hy + 3, hz - 1, hz, 14);
  set(hx - 1, hx, hy, hy, hz - 3, hz - 2, 15);
}
// the tip of a guard's shouldered rifle: [across, forward, height] in the body plan (guardMuzzle, 13c, fires from it)
const RIFLE_MUZZLE = [1.1, 15.5, 39.1];
// a guard's rifle at the ready, shouldered: the stock in the right shoulder, the right hand on the grip with the elbow
// winged out, the left arm reaching under the barrel to the handguard, the muzzle well out in front (guardMuzzle, 13c)
function voxRifleAim(q, arm, sL, sR) {
  const { cap, set, cx, cy, T } = q,
    z = T(38.8),
    rx = (a, b) => [cx + a, cy + b, z], // a point on the rifle's line: across, forward
    muzzle = [cx + RIFLE_MUZZLE[0], cy + RIFLE_MUZZLE[1], T(RIFLE_MUZZLE[2])];
  arm(sR, [cx + 9.2, cy + 0.6, T(36.6)], [cx + 3, cy + 4.4, T(37.2)], false, true);
  arm(sL, [cx - 4.6, cy + 4.4, T(32.4)], [cx + 1.6, cy + 8.4, T(37.4)], false, true);
  cap([cx + 2.8, cy + 0.6, z - 0.6], rx(2.3, 6), 1.5, 1.4, 15); // stock and receiver
  cap(rx(2.3, 6), rx(1.8, 11.5), 1.3, 1.2, 14); // handguard
  cap(rx(1.8, 11.5), muzzle, 0.9, 0.9, 0); // barrel
  cap(rx(2.2, 5.8), [cx + 2.1, cy + 6.6, T(35.8)], 0.7, 0.7, 0); // magazine
  cap([cx + 2.6, cy + 4, z - 0.4], [cx + 2.8, cy + 3.6, T(37)], 0.6, 0.6, 0); // grip
  const sx = Math.round(cx + 2.2);
  set(sx, sx, Math.round(cy + 3.6), Math.round(cy + 5), Math.round(z + 1.4), Math.round(z + 1.4), 0); // sight
}
// neck, head, face, hair, head gear and cybernetic modules
function voxHead(q) {
  const { put, set, ell, cap, paint, o, cx, cy, T, sk } = q;
  // neck, collar, head
  // the head is shaped voxel by voxel (a rounded block with a shaped chin) so faces stay clean at this resolution.
  // o.hs picks its size (0 small, 1 medium, 2 large), o.chin its jaw; the face is the front plane y=15
  const HS = o.hs ?? 1,
    FW = o.fw || 0,
    x0 = [9, 8, 7][HS] - FW,
    x1 = [14, 15, 16][HS] + FW,
    y0 = [9, 8, 7][HS],
    y1 = 15,
    HH = Math.min(11, [9, 10, 11][HS] + (o.hh || 0)),
    chin = o.chin || "round";
  const zc = Math.round(T(42)),
    inHead = (x, y, z) => {
      const k = z - zc;
      if (x < x0 || x > x1 || y < y0 || y > y1 || k < 0 || k > HH) return false;
      const ex = Math.min(x - x0, x1 - x),
        ey = Math.min(y - y0, y1 - y);
      if (ex + ey < (HS === 2 ? 2 : 1)) return false; // round the vertical edges
      if (k === HH - 1 && HS === 2 && ex + ey < 3) return false;
      if (k === HH) return x > x0 && x < x1 && y > y0 && y < y1; // crown
      const w = chin === "pointed" ? [3, 2, 1] : chin === "round" ? [2, 1, 0] : chin === "square" ? [1, 0, 0] : [1, 0, 0]; // how far each of the lowest rows is pulled in
      if (k <= 2 && w[k] && (x < x0 + w[k] || x > x1 - w[k])) return false;
      if (k <= 1 && y <= y0 + (chin === "pointed" ? 2 : 1)) return false;
      if (k === 2 && y === y0) return false;
      return true;
    };
  cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.7, 1.6, sk); // neck
  ell(cx, cy + 0.3, T(41.6), 3, 2.7, 1, o.acc); // collar
  if (o.collar === "high") cap([cx, cy + 0.3, T(41)], [cx, cy + 0.6, zc + 0.5], 2.3, 2.1, o.acc); // a stiff high collar, closed up to the jaw
  if (o.helmet !== undefined) {
    for (let z = zc + 1; z <= Math.min(VZ - 1, zc + 11); z++)
      for (let y = 7; y <= 16; y++)
        for (let x = 7; x <= 16; x++) {
          const k = z - zc;
          if ((x === 7 || x === 16) && (y === 7 || y === 16)) continue;
          if (k === 11 && (x === 7 || x === 16 || y === 7 || y === 16)) continue;
          put(x, y, z, o.helmet);
        }
    for (let x = 8; x <= 15; x++) for (let z = zc + 4; z <= zc + 6; z++) put(x, 16, z, o.visor);
    for (let x = 8; x <= 15; x++) put(x, 16, zc + 3, 15);
  } else {
    for (let z = zc; z <= zc + HH; z++)
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inHead(x, y, z)) put(x, y, z, sk);
    if (chin === "strong")
      for (let x = 10; x <= 13; x++) {
        put(x, 16, zc, sk);
        put(x, 16, zc + 1, sk);
      } // a jaw that juts out
    const eK = Math.round((HH + 1) * 0.47) + (o.eh || 0),
      EA = o.ears ?? 1;
    for (const x of [x0 - 1, x1 + 1]) {
      put(x, 11, zc + eK - 1, sk);
      if (EA > 0) {
        put(x, 12, zc + eK - 1, sk);
        put(x, 11, zc + eK, sk);
      }
      if (EA > 1) {
        put(x, 12, zc + eK, sk);
        put(x, 11, zc + eK + 1, sk);
        put(x, 11, zc + eK - 2, sk);
      }
    } // ears
    const h = o.hair,
      st = o.style,
      hairAt = f => {
        for (let z = zc; z <= zc + HH; z++)
          for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (inHead(x, y, z) && f(x, y, z - zc)) put(x, y, z, h);
      };
    const cover = () =>
      hairAt((x, y, k) => k >= HH - 1 || (y <= y0 + 2 && k >= 3) || ((x === x0 || x === x1) && y <= y0 + 4 && k >= HH - 4)); // crown, back, above the ears
    const volume = () => {
      set(x0 + 1, x1 - 1, y0 + 1, y1 - 1, zc + HH + 1, zc + HH + 1, h);
      set(x0 + 1, x1 - 1, y0 - 1, y0 - 1, zc + 4, zc + HH, h);
    };
    if (st === "crest") {
      hairAt((x, y, k) => k >= HH - 2 && (x === 11 || x === 12));
      set(11, 12, y0 + 1, y1 - 1, zc + HH + 1, zc + HH + 1, h);
    } else if (st === "mohawk") {
      hairAt((x, y, k) => k >= HH - 3 && (x === 11 || x === 12));
      for (let y = y0; y <= y1 - 1; y++) {
        const t = 2 + (((y - y0) >> 1) % 2);
        set(11, 12, y, y, zc + HH + 1, zc + HH + t, h);
      }
    } else if (st === "buzz") hairAt((x, y, k) => k >= HH - 1 || (y <= y0 + 2 && k >= 4));
    else if (st === "afro") {
      cover();
      ell(
        cx,
        cy - 1,
        zc + HH - 2,
        (x1 - x0) / 2 + 3.4,
        (y1 - y0) / 2 + 3,
        5.6,
        h,
        (x, y, z) => y < y1 - 1.5 || z > zc + HH - 1.5,
      );
    } else if (st === "monk")
      hairAt((x, y, k) => k >= 4 && k <= HH - 4 && (((x <= x0 + 1 || x >= x1 - 1) && y <= y1 - 4) || y <= y0 + 1)); // bald on top, a fringe round the sides and back
    else if (st !== "bald") {
      cover();
      volume();
      if (st === "long") {
        set(x0, x1, y0 - 2, y0 - 1, T(36), zc + HH - 1, h);
        set(x0 - 1, x0 - 1, y0 + 1, y1 - 2, zc + 1, zc + HH - 1, h);
        set(x1 + 1, x1 + 1, y0 + 1, y1 - 2, zc + 1, zc + HH - 1, h);
      }
      if (st === "bun") set(10, 13, y0 - 4, y0 - 2, zc + HH - 3, zc + HH, h);
      if (st === "ponytail") {
        set(10, 13, y0 - 2, y0 - 1, zc + HH - 4, zc + HH - 1, h);
        cap([cx, y0 - 1.5, zc + HH - 3], [cx, y0 - 3.5, zc - 5], 1.4, 0.9, h);
      }
      if (st === "fringe") for (let x = x0; x <= x1 - 2; x++) for (let k = HH - 2; k <= HH - 1; k++) put(x, y1, zc + k, h);
    } // bangs swept to one side
    if (o.beard != null && o.bst === "goatee") {
      for (let x = 10; x <= 13; x++) {
        put(x, 15, zc, o.beard);
        put(x, 15, zc + 1, o.beard);
      }
      put(11, 16, zc, o.beard);
      put(12, 16, zc, o.beard);
    } else if (o.beard != null && o.bst === "stubble") hairAt((x, y, k) => k <= 1 && y >= y1 - 2 && (x + k) % 2 === 0);
    else if (o.beard != null) {
      hairAt((x, y, k) => k <= 2 && y >= y1 - 3);
      for (const x of [x0, x1])
        for (let z = zc + 2; z <= zc + eK; z++) for (let y = 11; y <= 13; y++) if (inHead(x, y, z)) put(x, y, z, o.beard);
      if (chin === "strong")
        for (let x = 10; x <= 13; x++) {
          put(x, 16, zc, o.beard);
          put(x, 16, zc + 1, o.beard);
        }
    }
    // face on the front plane: eyes, brows, a nose that sticks out, a small mouth
    const ex = o.ew ? [9, 14] : [10, 13],
      ec = o.eye ?? 0,
      glow = { cyan: [27, o.eye ?? 0], red: [18, o.eye ?? 0], both: [27, 27], green: [21, 21], amber: [20, 20] }[o.imp];
    // the face can act (q.face, 03b-rig): eyes shut or glancing aside, brows up, drawn down in the middle (angry) or
    // up in the middle (worried), the mouth open, wide, smiling or turned down
    const F = q.face || {},
      gz = F.gaze || 0,
      lid = F.eyes === "shut" ? GRIME[sk] : null;
    put(ex[0] + gz, 15, zc + eK, lid ?? (glow ? glow[1] : ec));
    put(ex[1] + gz, 15, zc + eK, lid ?? (glow ? glow[0] : ec));
    const bc = h,
      bz = { up: [1, 1], angry: [1, 0], worried: [0, 1] }[F.brow] || [0, 0]; // how far the outer and inner ends lift
    if (o.brow !== "none")
      [ex[0] - 1, ex[0], ex[1], ex[1] + 1].forEach((x, i) => {
        const z = zc + eK + 1 + bz[i === 0 || i === 3 ? 0 : 1];
        put(x, 15, z, bc);
        if (o.brow === "thick") put(x, 16, z, bc);
      });
    const NS = o.nose ?? 1;
    if (NS > 0) {
      put(11, 16, zc + eK - 1, sk);
      put(12, 16, zc + eK - 1, sk);
    }
    if (NS > 1) {
      put(11, 16, zc + eK - 2, sk);
      put(12, 16, zc + eK - 2, sk);
      put(11, 17, zc + eK - 2, sk);
      put(12, 17, zc + eK - 2, sk);
    }
    const m0 = o.mw ? 10 : 11,
      m1 = o.mw ? 13 : 12,
      mc = o.mouth ?? GRIME[sk];
    for (let x = m0; x <= m1; x++) put(x, 15, zc + 2, F.mouth === "open" || F.mouth === "wide" ? 0 : mc); // a set mouth, a shade darker than the skin
    if (F.mouth === "wide") for (let x = m0; x <= m1; x++) put(x, 15, zc + 1, 0);
    if (F.mouth === "smile" || F.mouth === "frown")
      for (const x of [m0 - 1, m1 + 1]) put(x, 15, zc + (F.mouth === "smile" ? 3 : 1), mc);
    if (o.mark === "scar") {
      put(ex[1], 15, zc + eK - 1, 2);
      put(ex[1] + 1, 15, zc + eK - 2, 2);
      put(ex[1], 15, zc + eK - 3, 2);
      put(ex[1], 15, zc + eK + 2, 2);
    } else if (o.mark === "tattoo")
      for (const [x, k] of [
        [ex[0] - 1, eK - 1],
        [ex[0] - 1, eK - 2],
        [ex[0], eK - 3],
        [ex[0] - 1, eK + 2],
      ])
        put(x, 15, zc + k, o.acc);
    else if (o.mark === "plate") {
      for (let k = eK - 3; k <= eK + 1; k++) {
        put(x1, 15, zc + k, 14);
        put(x1, 14, zc + k, 14);
      }
      put(x1, 16, zc + eK - 1, 27);
      put(x1 + 1, 13, zc + eK, 14);
    }
    headGear(o, { put, inHead, x0, x1, y0, y1, HH, zc, eK, ex });
  }
  // the rest of your modules: a lit port at the temple, a copper-and-iron ridge down the spine, plates on the neck, an amber pulse in the chest
  if (o.cy) {
    const C = o.cy;
    if (C.brain && o.helmet === undefined) {
      for (const x of [x0, x1]) {
        put(x, 11, zc + 6, 20);
        put(x, 12, zc + 6, 3);
        put(x, 11, zc + 7, 14);
        put(x, 10, zc + 5, 14);
      }
    }
    if (C.spine && !o.pack) for (let z = T(28); z <= T(41); z++) put(11 + (z & 1), 3, z, z % 3 ? (z & 1 ? 14 : 3) : 20);
    if (C.skin) {
      cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.8, 1.7, 14);
      for (const z of [T(34), T(31)]) for (const x of [7, 16]) paint(x, z, 3);
    }
    if (C.heart) {
      paint(12, T(38), 20);
      paint(13, T(38), 20);
      paint(12, T(37), 19);
      paint(13, T(37), 20);
    }
  }
}
// what covers a head against the dust and the bad air (all optional, from the person's wear):
// hood (a cloth shell over the head and shoulders), mask "wrap" (a scarf over nose and mouth) or "breather" (a filter
// snout with two side cans), goggles (a strap and two lenses over the eyes; goggleGlow lights them)
function headGear(o, h) {
  const { put, inHead, x0, x1, y0, y1, HH, zc, eK, ex } = h,
    shell = (x, y, z) =>
      !inHead(x, y, z) &&
      (inHead(x + 1, y, z) || inHead(x - 1, y, z) || inHead(x, y + 1, z) || inHead(x, y - 1, z) || inHead(x, y, z - 1));
  if (o.cowl !== undefined) {
    // a deep cowl: a thick shell standing well off the head, peaked at the crown and reaching past the face, so the
    // face sits far back in it, in shadow (painted dark, one eye catching the light); it falls in folds to the shoulders
    const mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2 + 1.2,
      mz = zc + HH / 2 + 0.6,
      rx = (x1 - x0) / 2 + 2.7,
      ry = (y1 - y0) / 2 + 3.6,
      rz = HH / 2 + 2.6;
    for (let z = zc - 4; z <= zc + HH + 4; z++)
      for (let y = y0 - 4; y <= y1 + 4; y++)
        for (let x = x0 - 4; x <= x1 + 4; x++) {
          const dx = (x + 0.5 - mx) / rx,
            dy = (y + 0.5 - my) / ry,
            dz = (z + 0.5 - mz) / (z > mz ? rz + (1 - Math.abs(dx)) * 1.6 : rz + 1.5),
            d = dx * dx + dy * dy + dz * dz,
            gap = (w, top) => y > y1 - 2 && Math.abs(x + 0.5 - mx) < w - Math.max(0, z - top) && z > zc - 3 && z < top + 3,
            open = gap((x1 - x0) / 2 + 0.6, zc + HH - 3),
            rim = gap((x1 - x0) / 2 + 1.8, zc + HH - 2); // the opening's edge, where the cloth catches the light
          if (d <= 1 && d > 0.6 && !open && !inHead(x, y, z))
            put(x, y, z, rim && y > y1 ? 14 : (x + y + z) % 4 === 0 && z < zc + 1 ? GRIME[o.cowl] : o.cowl);
        }
    for (let z = zc; z <= zc + HH; z++)
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (inHead(x, y1, z)) put(x, y1, z, 0);
        put(x, y1 + 1, z, 255);
        put(x, y1 + 2, z, 255);
      }
    put(ex[1], y1, zc + eK, 12); // one eye in the dark, catching the light
    if (o.clasp !== undefined) for (const x of [11, 12]) put(x, y1 + 2, zc - 3, o.clasp); // a clasp at the throat: someone of standing
  } else if (o.hood !== undefined) {
    for (let z = zc + 2; z <= zc + HH + 1; z++)
      for (let y = y0 - 1; y <= y1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z) && (y < y1 - 1 || z >= zc + HH)) put(x, y, z, o.hood);
    for (let x = x0; x <= x1; x++) put(x, y1 + 1, zc + HH, o.hood); // the brim, shading the eyes
    for (let z = zc - 2; z <= zc + 1; z++)
      for (let x = x0 - 2; x <= x1 + 2; x++)
        for (let y = y0 - 2; y <= y1 - 2; y++) if (z === zc - 2 || shell(x, y, z)) put(x, y, z, o.hood); // falls onto the shoulders
  }
  const mc = o.maskc ?? 15;
  if (o.mask === "wrap") {
    for (let z = zc - 1; z < zc + eK - 1; z++)
      for (let y = y0; y <= y1 + 1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (inHead(x, y, z) ? y === y1 : shell(x, y, z)) put(x, y, z, mc);
    for (let x = x0 + 1; x < x1; x++) put(x, y1 + 1, zc + 1, mc); // folds
    for (let z = zc - 3; z <= zc; z++) put(x1 - 1, y0 - 1 - (z < zc - 1), z, mc); // the knot's loose ends at the back
  } else if (o.mask === "breather") {
    for (let z = zc; z <= zc + eK - 2; z++)
      for (let x = 10; x <= 13; x++)
        for (let y = y1 + 1; y <= y1 + 2; y++) put(x, y, z, z === zc + 1 && y === y1 + 2 && x & 1 ? 0 : mc);
    for (const x of [9, 14])
      for (let z = zc; z <= zc + 1; z++) {
        put(x, y1 + 1, z, 14);
        put(x + (x < 12 ? -1 : 1), y1, z, 14);
      } // filter cans
    for (let x = x0; x <= x1; x++) put(x, y1, zc + eK - 2, mc);
  }
  if (o.goggles !== undefined) {
    for (let z = zc + eK; z <= zc + eK + 1; z++)
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z)) put(x, y, z, o.goggles);
    for (const x of [ex[0], ex[1]])
      for (const dx of [0, x < 12 ? -1 : 1]) {
        put(x + dx, y1 + 1, zc + eK, o.goggleGlow ?? 0);
        put(x + dx, y1 + 1, zc + eK + 1, 14);
      }
  }
}
// pyjama stripes: every third column of the clothes (o.suit and o.dark, below the neck) in o.stripe
function pyjamaStripes(g, o) {
  if (o.stripe == null) return;
  const top = Math.round(41 * PS);
  for (let z = 0; z < top; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        const i = vi(x, y, z);
        if ((g[i] === o.suit || g[i] === o.dark) && (x + GPX) % 3 === 0) g[i] = o.stripe;
      }
}
// the colour each one goes when it's dirty: one small step darker, never to black
const GRIME = [0, 0, 1, 2, 3, 6, 7, 15, 0, 8, 9, 10, 13, 14, 15, 8];
// grime: scuffs and dirt over everything a person wears, heavier towards the boots, so nothing looks freshly made
function wearAndTear(g, o) {
  if (o.clean) return;
  const seed = (o.suit ?? 0) * 31 + (o.skin ?? 0) * 7 + (o.acc ?? 0);
  for (let z = 0; z < VZ; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        const i = vi(x, y, z),
          c = g[i];
        if (c >= 16 || c === o.skin) continue; // empty, glowing, or skin
        const r =
            (Math.imul(
              ((x >> 1) * 73856093) ^ ((y >> 1) * 19349663) ^ (((z + (x & 1)) >> 1) * 83492791) ^ (seed * 2654435761),
              1597334677,
            ) >>>
              8) /
            16777216,
          dirt = 0.1 + Math.max(0, (18 - z) / 18) * 0.3;
        if (r < dirt) g[i] = GRIME[c];
      }
}
// how far each leg reaches in each pose of the walk and run cycles (+ left foot forward)
const POSE_STRIDE = {
  a: 1,
  b: -1,
  qa: 0.5,
  qb: -0.5,
  aimA: 1,
  aimB: -1,
  aimQa: 0.5,
  aimQb: -0.5,
  ra: 1.7,
  rb: -1.7,
  rqa: 0.85,
  rqb: -0.85,
  crouchRA: 1.5,
  crouchRB: -1.5,
  crouchRQa: 0.75,
  crouchRQb: -0.75,
  crouchA: 1,
  crouchB: -1,
  crouchQa: 0.5,
  crouchQb: -0.5,
  crouchAimA: 1,
  crouchAimB: -1,
  crouchAimQa: 0.5,
  crouchAimQb: -0.5,
};
// side-steps while aiming: [how far each foot sits out from the hip, which foot is lifted (1 their left, at +x; -1 their right)]
const POSE_SIDE = { aimSw: [1.7, 0], aimSn: [-0.6, 0], aimSl: [0.6, 1], aimSr: [0.6, -1] };
// the cycles, eight frames each: stride, half, passing, half, the other stride, and back
const WALK8 = ["a", "qa", "idle", "qb", "b", "qb", "idle", "qa"],
  AIM8 = ["aimA", "aimQa", "aim", "aimQb", "aimB", "aimQb", "aim", "aimQa"],
  RUN8 = ["ra", "rqa", "rp", "rqb", "rb", "rqb", "rp", "rqa"],
  CROUCH8 = ["crouchA", "crouchQa", "crouchP", "crouchQb", "crouchB", "crouchQb", "crouchP", "crouchQa"],
  CROUCHAIM8 = CROUCH8.map(n => n.replace("crouch", "crouchAim")),
  CRUN8 = ["crouchRA", "crouchRQa", "crouchRP", "crouchRQb", "crouchRB", "crouchRQb", "crouchRP", "crouchRQa"], // the crouch run (15f)
  SIDE8 = ["aimSn", "aimSl", "aimSw", "aimSr", "aimSn", "aimSl", "aimSw", "aimSr"]; // stepping to their left; backwards to go right
// the body for this moment: crouched, sliding, in the air, or a frame of the walk, run, crouch run or side-step cycle
// (mode "run"/"jump"/"slide"/"crun", "hang" from a wall (your own body only), "wallrun" (the run cycle, set on the wall by playerBody), "left"/"right" for a side-step while aiming, "back" to walk backwards); hold: a held
// arm pose over the legs ("carry")
function bodyPose(v, ph, moving, aim, crouch, mode, hold) {
  const [n, oz] = poseName(ph, moving, aim, crouch, mode);
  return { m: poseModel(v, hold ? n + "+" + hold : n), oz };
}
// a set's model for a pose, built the first time it's needed (your own crouch run and carrying frames)
const poseModel = (v, n) => v[n] || (v[n] = voxPerson(v.look, n));
// the name of the pose for this moment (bodyPose) and how high the step lifts the body
function poseName(ph, moving, aim, crouch, mode) {
  if (mode === "slide") return ["slide", 0];
  if (mode === "jump") return ["jump", 0];
  if (mode === "hang") return [mode, 0]; // holding on to a wall (15e)
  const c = ((ph % 2) + 2) % 2,
    f = Math.floor(c * 4) & 7;
  if (moving && !crouch && !aim && /^(up|down)\d/.test(mode || ""))
    return [
      `st:${Math.round(c * (STAIR.frames / 2)) % STAIR.frames}:${mode[0] === "u" ? 1 : -1}:${mode.replace(/\D/g, "")}`,
      -STAIR.rise / 2,
    ]; // the stair gait (05e-stairs): the body is half a riser under the ramp so the lower foot is on its tread
  if (mode === "wallrun") return [RUN8[f], 0.03 * Math.sin((c - 0.25) * Math.PI) ** 2]; // the run, on a wall (15e)
  if (mode === "crun") return [CRUN8[f], 0.014 * Math.sin(c * Math.PI * 2) ** 2]; // low and quick, bobbing on each push
  // moving while crouched (or halfway down): the crouch walk, with a small dip on each step
  if (crouch > 0.25 && moving) return [(aim ? CROUCHAIM8 : CROUCH8)[f], 0.008 * Math.sin(c * Math.PI * 2) ** 2];
  if (crouch > 0.75) return [aim ? "crouchAim" : "crouch", 0];
  if (crouch > 0.25) return [aim ? "halfAim" : "half", 0];
  if (!moving) return [aim ? "aim" : "idle", 0];
  if (mode === "left" || mode === "right") {
    const k = mode === "left" ? f : 7 - f; // a side-step: the cycle runs backwards the other way
    return [SIDE8[k], 0.006 * Math.sin(c * Math.PI * 2) ** 2];
  }
  if (mode === "back") return [(aim ? AIM8 : WALK8)[7 - f], 0.01 * Math.sin((c - 0.25) * Math.PI) ** 2]; // the cycle run backwards
  const run = mode === "run" && !aim,
    bob = (run ? 0.03 : 0.01) * Math.sin((c - 0.25) * Math.PI) ** 2;
  return [(aim ? AIM8 : run ? RUN8 : WALK8)[f], bob];
}
// the poses of a person's set: standing, walking, aiming, running, jumping, crouching and side-stepping frames
const PERSON_POSES = [
  ...["idle", "a", "b", "aim", "aimA", "aimB", "qa", "qb", "aimQa", "aimQb", "ra", "rb", "rqa", "rqb", "rp", "jump", "slide"],
  ...["crouch", "crouchAim", "half", "halfAim", ...new Set([...CROUCH8, ...CROUCHAIM8, ...SIDE8])],
];
// a person's models by pose name; lazy: each pose is built the first time it's asked for (the life's people, who only ever
// stand, walk and gesture, would otherwise build and mesh some 35 bodies each as a level is made)
function personSet(o, lazy) {
  const set = { look: o }; // look: to build any other pose later (poseModel)
  for (const n of PERSON_POSES)
    if (!lazy) set[n] = voxPerson(o, n);
    else
      Object.defineProperty(set, n, {
        get() {
          const m = voxPerson(o, n);
          Object.defineProperty(set, n, { value: m, enumerable: true, writable: true });
          return m;
        },
        enumerable: true,
        configurable: true,
      });
  return set;
}
const LN2 = (2 * (VX + 2 * WIDE[0]) + 1) * (2 * (VY + 2 * WIDE[2]) + 1) * (2 * VZ + 1), // lattice points of the finest person model, a posed one in its wider grid
  LSX = new Float32Array(LN2),
  LSY = new Float32Array(LN2),
  LIZ = new Float32Array(LN2),
  LWX = new Float32Array(LN2),
  LWY = new Float32Array(LN2),
  LWZ = new Float32Array(LN2);
// where a point of a person's body plan ([across, forward, height] from the middle of the feet, as ARM_POSES counts,
// heights as on a standing body) is in the world, for a body drawn as b ({ m, x, y, fa, oz, lean }): how one body
// finds another's shoulder or hands to hold on to
function planPoint(b, p) {
  const { ax, ay, az, o } = voxAxes(b.m, b.x, b.y, b.fa, b.oz, b.lean),
    R = b.m.raw || {},
    px = R.px || 0, // a posed body's grid is wider (WIDE)
    py = R.py || 0,
    K = b.m.X / (VX + 2 * px),
    g = [(PCX + px + p[0] * PSX) * K, (PCY + py + p[1] * PSY) * K, (p[2] + ((b.m.limbs || {}).U || 0)) * PS * K];
  return [0, 1, 2].map(i => o[i] + ax[i] * g[0] + ay[i] * g[1] + az[i] * g[2]);
}
// the height of a model's lowest point when drawn standing at height 0 with facing fa and tilt (to rest a body on the deck)
function voxLowest(m, fa, tilt) {
  const { ax, az, ay, o } = voxAxes(m, 0, 0, fa, 0, tilt),
    LX1 = m.X + 1,
    LY1 = m.Y + 1;
  let lo = 1e9;
  for (const i of m.used || usedOf(m)) {
    const rr = (i / LX1) | 0;
    lo = Math.min(lo, o[2] + ax[2] * (i % LX1) + ay[2] * (rr % LY1) + az[2] * ((rr / LY1) | 0));
  }
  return lo;
}
// where a model's voxel grid sits in the world: its three axes (one voxel long each) and its corner, for a model
// standing at (cx,cy) facing fa, raised oz and tipped over by tilt (radians, in the direction it points)
function voxAxes(m, cx, cy, fa, oz, tilt) {
  const X = m.X,
    Y = m.Y,
    VSc = m.s,
    R0 = -Math.sin(fa) * VSc,
    R1 = Math.cos(fa) * VSc;
  let ax = [R0, R1, 0],
    ay = [R1, -R0, 0],
    az = [0, 0, VSc];
  const th = tilt ? Math.hypot(tilt[0], tilt[1]) : 0;
  if (th > 1e-4) {
    const kx = -tilt[1] / th,
      ky = tilt[0] / th,
      c = Math.cos(th),
      sn = Math.sin(th); // Rodrigues about the horizontal axis k
    const rot = v => {
      const kv = (kx * v[0] + ky * v[1]) * (1 - c);
      return [v[0] * c + ky * v[2] * sn + kx * kv, v[1] * c - kx * v[2] * sn + ky * kv, v[2] * c + (kx * v[1] - ky * v[0]) * sn];
    };
    ax = rot(ax);
    ay = rot(ay);
    az = rot(az);
  }
  const o = [
    cx - (ax[0] * X) / 2 - (ay[0] * Y) / 2,
    cy - (ax[1] * X) / 2 - (ay[1] * Y) / 2,
    (oz || 0) - (ax[2] * X) / 2 - (ay[2] * Y) / 2,
  ];
  // a leaning body pivots between its feet, which would push the leading foot under the deck: lift it so its
  // lowest point stays on the ground (not for a body going down, which tips much further)
  if (th > 1e-4 && th < LEAN_MAX) {
    const L = m.low || lowOf(m);
    let dip = 0;
    for (let q = 0; q < L.length; q += 3)
      dip = Math.min(dip, o[2] + ax[2] * L[q] + ay[2] * L[q + 1] + az[2] * L[q + 2] - (oz || 0));
    o[2] -= dip;
  }
  return { ax, ay, az, o };
}
const LEAN_MAX = 0.8; // radians: past this a body is falling or lying, not leaning
// the lattice points in the lowest fifth of a model (its feet, or all of a body lying low), as x, y, z triples
function lowOf(m) {
  const LX1 = m.X + 1,
    LY1 = m.Y + 1,
    out = [];
  for (const i of m.used || usedOf(m)) {
    const rr = (i / LX1) | 0,
      z = (rr / LY1) | 0;
    if (z <= m.Z * 0.2) out.push(i % LX1, rr % LY1, z);
  }
  return (m.low = Int16Array.from(out));
}
// draw a voxel model standing (or lying, if dead) at (cx,cy), facing angle fa, depth-tested against walls
function usedOf(m) {
  const f = m.faces,
    seen = new Uint8Array((m.X + 1) * (m.Y + 1) * (m.Z + 1)), // (a mark per lattice point: a Set is many times slower)
    out = new Uint32Array(f.length);
  let n = 0;
  for (let k = 0; k < f.length; k += 6)
    for (let j = 0; j < 4; j++) {
      const i = f[k + j];
      if (!seen[i]) ((seen[i] = 1), (out[n++] = i));
    }
  return (m.used = out.slice(0, n)); // in the order first met, as before
}
// a cheap test before anything is built or projected: could something of radius r (cells) standing at (cx,cy) show
// in the view? Its depth from the eye if so, else 0 (behind you, off screen, or entirely behind the walls)
function voxSeen(cx, cy, r) {
  const ctY = INV * (-PY * (cx - CX) + PX * (cy - CY));
  if (ctY < 0.12) return 0;
  const sx = (W / 2) * (1 + (INV * (DY * (cx - CX) - DX * (cy - CY))) / ctY),
    hw = (r * FV * 1.5) / ctY + 2;
  if (sx + hw < 0 || sx - hw >= W) return 0;
  for (let x = Math.max(0, (sx - hw) | 0), x1 = Math.min(W, Math.ceil(sx + hw)); x < x1; x++)
    if (ZBV[x] > ctY - r - 0.6) return ctY;
  return 0;
}
// tilt [tx,ty]: lean toward that direction by |tilt| radians, pivoting on the feet, so people keep their size
function drawVox(m, cx, cy, fa, flash, oz, tilt, darkest = 99) {
  oz = (oz || 0) + FHO(cx, cy); // standing on a floor that is higher or lower than yours
  if (m.lo) {
    const t = INV * (-PY * (cx - CX) + PX * (cy - CY));
    if (t > 0 && (m.s * FV) / t < 0.5) m = m.lo; // level of detail: a fine voxel under half a pixel
  }
  const X = m.X,
    Y = m.Y,
    VSc = m.s,
    LX1 = X + 1,
    LY1 = Y + 1;
  const { ax, ay, az, o } = voxAxes(m, cx, cy, fa, oz, tilt);
  const ctY = voxSeen(cx, cy, (Math.hypot(X, Y, m.Z) * VSc) / 2);
  if (!ctY) return null;
  let mnx = 1e9,
    mxx = -1e9,
    mny = 1e9,
    mxy = -1e9;
  const UL = m.used || usedOf(m); // only the lattice points some face uses
  for (let q = 0; q < UL.length; q++) {
    const i = UL[q],
      x = i % LX1,
      rr = (i / LX1) | 0,
      y = rr % LY1,
      z = (rr / LY1) | 0;
    const wx = o[0] + ax[0] * x + ay[0] * y + az[0] * z,
      wy = o[1] + ax[1] * x + ay[1] * y + az[1] * z,
      wz = o[2] + ax[2] * x + ay[2] * y + az[2] * z;
    const rx = wx - CX,
      ry = wy - CY,
      tY = INV * (-PY * rx + PX * ry),
      tX = INV * (DY * rx - DX * ry);
    LWX[i] = wx;
    LWY[i] = wy;
    LWZ[i] = wz;
    if (tY < 0.05) {
      LIZ[i] = -1;
      continue;
    }
    const sx = (W / 2) * (1 + tX / tY),
      sy = HZ + ((CHt - wz) * FV) / tY;
    LSX[i] = sx;
    LSY[i] = sy;
    LIZ[i] = 1 / tY;
    if (sx < mnx) mnx = sx;
    if (sx > mxx) mxx = sx;
    if (sy < mny) mny = sy;
    if (sy > mxy) mxy = sy;
  }
  if (mxx < 0 || mnx >= W) return null;
  let seen = false;
  for (let x = Math.max(0, mnx | 0); x < Math.min(W, Math.ceil(mxx)); x++)
    if (ZBV[x] > ctY - 0.6) {
      seen = true;
      break;
    }
  if (!seen) return null;
  const N = [ax, [-ax[0], -ax[1], -ax[2]], ay, [-ay[0], -ay[1], -ay[2]], az, [-az[0], -az[1], -az[2]]];
  const KL = [-DX * 0.55 + DY * 0.83, -DY * 0.55 - DX * 0.83],
    shadeN = N.map(n => {
      const l = Math.hypot(n[0], n[1], n[2]),
        nz = n[2] / l;
      return nz > 0.5 ? -0.3 : nz < -0.5 ? 1.25 : 0.32 - ((n[0] * KL[0] + n[1] * KL[1]) / l) * 0.62;
    });
  const f = m.faces,
    // your own gun and hands never sink below a faint suit light, however dark it gets, and people no darker than
    // darkest (personLight); dk: a model that sits darker;
    // vmin: one that never draws brighter than this (the brown package stays brown in a torch beam)
    light = Math.max(
      m.vmin ?? -99,
      Math.min(m === GUNM || m === GUNM.adsM ? 1 : darkest, lightAt(cx, cy, ctY)) +
        (m.dk || 0) -
        MUZ * Math.max(0, 1 - ctY / 3) * 1.4,
    ),
    pts = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
  for (let k = 0; k < f.length; k += 6) {
    const d = f[k + 4],
      a = f[k],
      n = N[d];
    if (n[0] * (CX - LWX[a]) + n[1] * (CY - LWY[a]) + n[2] * (CHt - LWZ[a]) <= 0) continue;
    let bad = false;
    for (let j = 0; j < 4; j++) {
      const q = f[k + j];
      if (LIZ[q] < 0) {
        bad = true;
        break;
      }
      pts[j][0] = LSX[q];
      pts[j][1] = LSY[q];
      pts[j][2] = LIZ[q];
    }
    if (bad) continue;
    const c = f[k + 5] & 63,
      rim = (f[k + 5] >> 6) * 0.2;
    if (c >= 16 && !flash) fillPoly(pts, c, Math.min(0.3, ctY * 0.06));
    else fillPoly(pts, flash ? 12 : c, light + shadeN[d] + rim);
  }
  return { scx: (mnx + mxx) / 2, ww: mxx - mnx, top: mny, hh: mxy - mny, tY: ctY };
}

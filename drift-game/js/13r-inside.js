// ===== the rooms behind open doors: a doorway shows the real room, ray-traced per pixel from a baked box (INSIDE) =====
// An open unit door in the Well (js/04d-berth.js unitDoorOpen) is drawn with the reserved texel colour 254. drawWalls (13-walkview)
// hands each such pixel to insidePixel, which traces the eye ray into a box standing behind the door: the door plane at depth 0,
// the room `D` cells deep, left and right of the opening exactly as the shop's `room` spans its `door` column, the floor at the
// door's sill, the ceiling at the shop's own height. The box is baked once, a piece at a time (insideBox: in spare time, or a few
// milliseconds a frame once the door is in view, dark until then), from the shop's own
// level data (LEVELS[id]: room, door, walls, ceil, amb, gain, lamps, props), so it can never drift from the room you walk into:
//   - five faces (back wall, two side walls, floor, ceiling) with the shop's own wall, floor and ceiling textures, lit by its lamps
//     with the engine's own fall-off (04a-light bakeTile) and darkness (amb, gain);
//   - a few depth layers: pictures with clear texels, each the front-most voxel of every prop standing in that slice of the room,
//     in its real colour, lit the same way. The eye ray meets the layers nearest first, then the box.
// A level lists its open doors in `insides` ([{ cell: [x, y], dir: [dx, dy] (the way into the room), shop: level id }], see
// content/README.md). `full: true`: the whole cell is the opening, down to the floor (a way on behind a door or a lobby; `at`: how far
// the cell's middle is to the right of the room's `door` column, for an opening of several cells). `shop` may also name a view: a
// room nobody walks into, only seen through a door (addView, content/views/): a stair down to a bar, the hall outside a shop. A view
// may have a `stair`: { from, n, run, rise }: `n` steps from `from` cells in, each `run` deep and `rise` high (less than 0: down).
// No shop's details live here. Not baked: people (the keeper stands inside, not in the picture) and lamp
// colour (the palette has no tints; the shop's own darkness and light set how bright it is).
const INSIDE = {
  on: true, // false: an open door draws one dark flat colour (the old picture without a room; smoke compares frames with it)
  layers: 5, // at most this many depth layers of props between the door and the back wall
  minSlice: 0.7, // a layer is at least this many cells thick (a shallow room has fewer layers)
  res: 32, // texels per cell on every baked picture (the same as the walls' 32 copy)
  dim: -0.45, // how much darker than the room itself the doorway looks (less than 0: lighter, so that a dim shop still draws you in)
  sill: 1 / 32, // how high the room's floor is above the wall's foot: the door texture's sill row
  openU: 0.5, // where across the door cell the opening's middle is: the room's door column sits here
  back: 3, // darkness added to a ray that leaves the box in the dark (never happens in a closed room: a safety)
  fall: 1.15, // a lamp's light in the middle, as bakeTile (04a-light)
  wallK: 1.4, // how strongly lamps light walls, props and floors, as the engine's own drawing (13-walkview drawWalls, planeSpan)
  floorK: 1.5,
  ceilK: 1.1,
  propSide: 0.32, // how dark a prop's voxel is against the room (the engine's side faces, 03-voxels drawVox)
  // the room's lamp colour on what it lights (the door's `c` in the level's `insides`, a palette colour): the palette has no tints, so
  // a share of the lit pixels take the lamp's colour instead, in the engine's 4x4 pattern (`BAY`, 01-core). From darkness `tintAt` (none) the share grows by
  // `tintK` a step of light, up to `tintMax` on the room's faces and `tintProp` on its things (they keep their own colours)
  tintAt: 0.6,
  tintK: 0.22,
  tintMax: 0.16,
  tintProp: 0.08,
  tintDim: 1.2, // how much darker the lamp's colour is drawn than the surface it falls on (a wash, not a lamp)
};
// the doors of the level in view by cell index, each { ix, iy, rx, ry, shop, box }: made the first time the level draws one
let INS_DOORS = null,
  INS_LEVEL = null;
const VIEWS = {}; // the rooms that are only seen (addView), by name
// add a view: a room as a level's data has it (room, door, walls, ceil, amb, gain, lamps, props, tiles) that is only looked into
const addView = (id, v) => (VIEWS[id] = { amb: 1.3, gain: 3, ...v });
// scratch for insidePixel: no allocation per pixel
let INS_TINT = -1; // the lamp colour of the box being traced (-1: none)
// the door at a wall cell of the level on screen (null if the level lists none there)
function insideDoor(mx, my) {
  if (INS_LEVEL !== CUR.id) {
    INS_LEVEL = CUR.id;
    INS_DOORS = {};
    for (const d of LEVEL.insides || [])
      INS_DOORS[d.cell[1] * MW + d.cell[0]] = {
        ix: d.dir[0],
        iy: d.dir[1],
        rx: -d.dir[1], // to the right of someone looking into the room
        ry: d.dir[0],
        shop: d.shop,
        fz: CUR.fh ? CUR.fh[(d.cell[1] - d.dir[1]) * MW + d.cell[0] - d.dir[0]] : 0, // the floor before the door
        tint: d.c ?? -1,
        u0: (d.full ? 0.5 : INSIDE.openU) - (d.at || 0),
        sill: d.full ? 0 : INSIDE.sill,
        box: null,
      };
  }
  return INS_DOORS[my * MW + mx] || null;
}
// the texture of a plain wall cell of a level for the wall set `pool`: as the walls themselves pick it (pickPanel)
function insideWallTex(pool, cx, cy, side, st) {
  const t = pickPanel(pool, cx, cy, side * 2 + (st > 0 ? 1 : 0));
  return st > 0 && t.up ? (t.up === true ? pool[0] : t.up) : t;
}
// the light on a point of a shop's floor plan (x, y): its lamps' fall-off summed, as bakeTile does (no shadows)
function insideLight(L, x, y) {
  let lm = 0;
  for (const l of L.lamps || []) {
    if (l.off || l.dead) continue;
    const d = Math.hypot(x - l.x, y - l.y);
    if (d < l.r) lm += l.i * INSIDE.fall * (1 - d / l.r) ** 1.6;
  }
  return lm;
}
// a picture of w x h texels: colours (255 clear), shade in 1/16ths of a step, and for layers the depth each texel was laid at
function insidePic(w, h, withDepth) {
  return {
    w,
    h,
    c: new Uint8Array(w * h).fill(255),
    s: new Int8Array(w * h),
    z: withDepth ? new Float32Array(w * h).fill(1e9) : null,
  };
}
// a shade (darkness) as a byte
const insideByte = v => Math.max(-127, Math.min(127, Math.round(v * 16)));
// bake a wall of the box: `n` cells across (from a0 along the wall), the height `h`, as the wall cells `cells(i)` = [cx, cy] show
// their texture; the world point of texel (i along, h) comes from `at(a) = [x, y]` (a in cells along the wall) for the light
// (z0: the height of the picture's foot; tile(cx, cy, storey): a look the room names for that cell, `tiles` and, under the sill, `tilesLow`)
function insideWall(L, pic, side, dir, flip, cellAt, pointAt, z0, tile, pool) {
  const R = INSIDE.res;
  for (let i = 0; i < pic.w; i++) {
    const a = (i + 0.5) / R,
      [cx, cy, fu] = cellAt(a),
      [px, py] = pointAt(a),
      lm = insideLight(L, px, py),
      u = (flip ? 1 - fu : fu) * 32;
    for (let j = 0; j < pic.h; j++) {
      const zf = z0 + (pic.h - 1 - j + 0.5) / R,
        st = Math.floor(zf),
        tex = tile(cx, cy, st) || insideWallTex(pool, cx, cy, side, st <= 0 ? dir : -dir),
        ti = (((1 - (zf - st)) * 32) | 0) * 32 + (u | 0),
        base = L.amb + (side ? 0.35 : 0) - lm * INSIDE.wallK * L.gain,
        o = j * pic.w + i;
      pic.c[o] = tex.mc[1][ti & 1023];
      pic.s[o] = insideByte(KNEE(base) + tex.ms[1][ti & 1023] * RELIEF);
    }
  }
}
// bake a floor or ceiling picture (`w` x `d` cells of the room from its west edge x0 and the wall y0): `at(i, j)` the texture of a cell
function insidePlane(L, pic, kind, texAt, x0, y0, flipT) {
  const R = INSIDE.res,
    K = kind === "floor" ? INSIDE.floorK : INSIDE.ceilK;
  for (let j = 0; j < pic.h; j++)
    for (let i = 0; i < pic.w; i++) {
      const wx = x0 + (i + 0.5) / R,
        wy = y0 + ((flipT ? pic.h - 1 - j : j) + 0.5) / R,
        cx = Math.floor(wx),
        cy = Math.floor(wy),
        tex = texAt(cx, cy),
        ti = (((wy - cy) * 32) | 0) * 32 + (((wx - cx) * 32) | 0),
        v = L.amb + (kind === "floor" ? 0 : 0.3) - insideLight(L, wx, wy) * K * L.gain,
        o = j * pic.w + i;
      pic.c[o] = tex.c2[ti];
      pic.s[o] = insideByte(KNEE(v) + tex.s2[ti] * RELIEF);
    }
}
// lay the voxels of one prop into the layers: each layer texel keeps the voxel nearest the door. Returns nothing
function insideProp(B, L, p) {
  const M = scaledModel(p[0], L.propScale && L.propScale[p[0]]);
  if (!M || !M.grid) return;
  const G = M.grid,
    g = G.g,
    vs = G.s,
    sn = Math.sin(p[3]),
    cs = Math.cos(p[3]),
    R = INSIDE.res,
    oz = p[4] || 0,
    ext = Math.max(1, Math.ceil(vs * R * (Math.abs(sn) + Math.abs(cs)) - 0.02)), // texels one voxel covers across (turned props)
    exz = Math.max(1, Math.ceil(vs * R - 0.02));
  for (let y = 0; y < G.Y; y++)
    for (let x = 0; x < G.X; x++) {
      const ox = (x + 0.5 - G.X / 2) * vs,
        oy = (y + 0.5 - G.Y / 2) * vs,
        wx = p[1] - sn * ox + cs * oy,
        wy = p[2] + cs * ox + sn * oy,
        t = B.y1 - wy,
        s = wx - B.cx;
      if (t < 0 || t >= B.D || s <= B.sL || s >= B.sR) continue;
      let lit = null; // the light on this column of voxels, worked out when one of them shows
      for (let z = 0; z < G.Z; z++) {
        const c = g[(z * G.Y + y) * G.X + x],
          zz = oz + (z + 0.5) * vs - B.z0;
        if (c === 255 || zz < 0 || zz >= B.H - B.z0) continue;
        const k = Math.min(B.layers.length - 1, (t / B.slice) | 0),
          P = B.layers[k],
          i0 = Math.floor((s - B.sL) * R - ext / 2 + 0.5),
          j0 = P.h - 1 - Math.floor(zz * R + exz / 2 - 0.5 + 0.5) - (exz - 1);
        for (let jj = j0; jj < j0 + exz; jj++)
          for (let ii = i0; ii < i0 + ext; ii++) {
            if (ii < 0 || jj < 0 || ii >= P.w || jj >= P.h) continue;
            const o = jj * P.w + ii;
            if (t >= P.z[o]) continue;
            P.z[o] = t;
            P.c[o] = c;
            P.s[o] = lit ??= insideByte(L.amb + INSIDE.propSide - insideLight(L, wx, wy) * INSIDE.wallK * L.gain);
          }
      }
    }
}
// the boxes made, by room (a room's data never changes, so a box is kept for good), and those being made: their steps
const INS_BOX = new Map(),
  INS_RUN = new Map();
// a room's whole box, now
function insideBox(id) {
  while (!INS_BOX.has(id)) insideStep(id);
  return INS_BOX.get(id);
}
// bake the box behind a door from the level `id`: faces, then layers (only those with something in them, sorted nearest first), a
// piece each step; returns the box
function* insideBakeRun(id) {
  const L = LEVELS[id] || VIEWS[id],
    R = INSIDE.res,
    [x0, y0, x1, y1] = L.room,
    dx = L.door ?? (x0 + x1) >> 1,
    cx = dx + 0.5,
    sL = x0 - cx,
    sR = x1 + 1 - cx,
    D = y1 + 1 - y0,
    Hc = L.ceil || 1,
    Wc = Math.ceil((sR - sL) * R),
    st = L.stair,
    z0 = st ? Math.min(0, st.n * st.rise) : 0,
    Hr = Math.ceil((Hc - z0) * R),
    Dr = Math.ceil(D * R),
    n = Math.max(1, Math.min(INSIDE.layers, Math.floor(D / INSIDE.minSlice))),
    B = { cx, sL, sR, D, H: Hc, z0, st, y1, slice: D / n, Wc, Hr, layers: [], lt: [] },
    named = {};
  // the looks a room names for wall cells: on the floor's storey (`tiles`), under it (`tilesLow`) and over it (`tilesHigh`)
  for (const [k, from] of Object.entries({ "": L.tiles, low: L.tilesLow, high: L.tilesHigh }))
    for (const t in from) for (const c of from[t]) named[k + c] = WTEX[t];
  const tile = (x, y, s) => named[(s < 0 ? "low" : s > 0 ? "high" : "") + [x, y]];
  const pool = WV[L.walls || "ship"];
  // back wall (looking -y: ray dir -1, flipped), west wall (ray -x), east wall (ray +x, flipped)
  B.back = insidePic(Wc, Hr);
  insideWall(
    L,
    B.back,
    1,
    -1,
    true,
    a => {
      const wx = x0 + a;
      return [Math.floor(wx), y0 - 1, wx - Math.floor(wx)];
    },
    a => [x0 + a, y0 + 0.1],
    z0,
    tile,
    pool,
  );
  yield;
  B.west = insidePic(Dr, Hr);
  insideWall(
    L,
    B.west,
    0,
    -1,
    false,
    a => {
      const wy = y1 + 1 - a;
      return [x0 - 1, Math.floor(wy), wy - Math.floor(wy)];
    },
    a => [x0 + 0.1, y1 + 1 - a],
    z0,
    tile,
    pool,
  );
  yield;
  B.east = insidePic(Dr, Hr);
  insideWall(
    L,
    B.east,
    0,
    1,
    true,
    a => {
      const wy = y1 + 1 - a;
      return [x1 + 1, Math.floor(wy), wy - Math.floor(wy)];
    },
    a => [x1 + 0.9, y1 + 1 - a],
    z0,
    tile,
    pool,
  );
  yield;
  const fname = L.acoustics && L.acoustics.floor,
    ft = (fname && FLOOR_TEX[fname]) || FLT[0],
    cset = typeof L.ceilTex === "string" ? CEIL_SETS[L.ceilTex] : null;
  yield;
  B.floor = insidePic(Wc, Dr);
  insidePlane(L, B.floor, "floor", (x, y) => ft[(hsh(x, y, 60) * ft.length) | 0], x0, y0, false);
  yield;
  B.ceil = insidePic(Wc, Dr);
  insidePlane(L, B.ceil, "ceil", (x, y) => (cset || CEILS)[(hsh(x, y, 61) * (cset || CEILS).length) | 0], x0, y0, false);
  yield;
  for (let k = 0; k < n; k++) B.layers.push(insidePic(Wc, Hr, true));
  for (const p of L.props || []) {
    insideProp(B, L, p);
    yield;
  }
  // each layer stands at the mean depth of what it holds, so near and far things slide against each other as they should
  const keep = [];
  for (let k = 0; k < n; k++) {
    const P = B.layers[k];
    let sum = 0,
      cnt = 0;
    for (let i = 0; i < P.z.length; i++) if (P.c[i] !== 255) ((sum += P.z[i]), cnt++);
    if (cnt < 8) continue;
    P.t = sum / cnt;
    keep.push(P);
  }
  B.layers = keep;
  B.lt = Float64Array.from(keep.map(P => P.t));
  return B;
}
// the next piece of a room's box; true once it is whole
function insideStep(id) {
  if (INS_BOX.has(id)) return true;
  if (!INS_RUN.has(id)) INS_RUN.set(id, insideBakeRun(id));
  const r = INS_RUN.get(id).next();
  if (r.done) (INS_BOX.set(id, r.value), INS_RUN.delete(id));
  return r.done;
}
// a door's box, as far as this frame has room to make it (null: not whole yet)
function insideShown(d) {
  while (!INS_BOX.has(d.shop) && inRoom(() => (insideStep(d.shop), true)));
  return (d.box = INS_BOX.get(d.shop) || null);
}
// a new place: the rooms behind its doors are made in spare time, before you come to them
on("built", () => {
  ROOM_OPEN = 3;
  for (const d of LEVEL.insides || []) {
    const next = () => insideStep(d.shop) || warmLater(next);
    if (!INS_BOX.has(d.shop)) warmLater(next);
  }
});
// the colour of one doorway pixel (x, y): the eye ray (rdx, rdy; a unit of its parameter is one unit of perp) crossing the door's
// plane at perp, u (0..1, to the viewer's right) across the door cell, z0 the floor before the door. Traces the layers then the box
function insidePixel(x, y, rdx, rdy, perp, u, z0, d) {
  if (!INSIDE.on) return 0;
  INS_TINT = d.tint;
  const B = d.box || insideShown(d),
    dt = rdx * d.ix + rdy * d.iy;
  if (!B || dt < 1e-3) return 0;
  const ds = rdx * d.rx + rdy * d.ry,
    dz = -(y - HZ) / FV,
    se = u - d.u0,
    ze = Math.max(0, CHt - ((y - HZ) * perp) / FV - z0 - d.sill),
    R = INSIDE.res,
    zb = B.z0;
  // where the ray leaves the box, and through which face (0 back, 1 west, 2 east, 3 floor, 4 ceiling)
  let tx = B.D / dt,
    face = 0;
  const tw = ds < 0 ? (B.sL - se) / ds : 1e9,
    te = ds > 0 ? (B.sR - se) / ds : 1e9,
    tfl = B.st ? insideStair(B, ze, dz, dt) : dz < 0 ? -ze / dz : 1e9,
    tc = dz > 0 ? (B.H - ze) / dz : 1e9;
  if (tw < tx) ((tx = tw), (face = 1));
  if (te < tx) ((tx = te), (face = 2));
  if (tfl < tx) ((tx = tfl), (face = 3));
  if (tc < tx) ((tx = tc), (face = 4));
  let pic = null,
    i = 0,
    j = 0;
  const lt = B.lt,
    ly = B.layers;
  for (let k = 0; k < lt.length; k++) {
    const tau = lt[k] / dt;
    if (tau >= tx) break;
    const si = ((se + ds * tau - B.sL) * R) | 0,
      zi = ((ze + dz * tau - zb) * R) | 0,
      P = ly[k];
    if (si < 0 || si >= P.w || zi < 0 || zi >= P.h) continue;
    const o = (P.h - 1 - zi) * P.w + si;
    if (P.c[o] !== 255) return insideShade(P.c[o], P.s[o], perp + tau, x, y, INSIDE.tintProp);
  }
  const s = se + ds * tx,
    z = ze + dz * tx,
    t = dt * tx;
  if (face === 0) {
    pic = B.back;
    i = (s - B.sL) * R;
    j = pic.h - 1 - (z - zb) * R;
  } else if (face < 3) {
    pic = face === 1 ? B.west : B.east;
    i = (B.D - t) * R;
    j = pic.h - 1 - (z - zb) * R;
  } else {
    if (face === 3 && B.st && INS_EDGE)
      return insideShade(INS_EDGE > 1 ? 15 : 4, INS_EDGE > 1 ? 24 : 4, perp + tx, x, y, INSIDE.tintMax);
    pic = face === 3 ? B.floor : B.ceil;
    i = (s - B.sL) * R;
    j = (B.D - t) * R;
    // far rows skip texels: spread each row's picks over the texels it covers, so the tiles don't beat into rings
    const span = (R * t) / Math.max(1, Math.abs(y - HZ));
    j += span > 1 ? PJY[((y & 3) << 2) | (x & 3)] * span : 0;
  }
  i = Math.min(pic.w - 1, Math.max(0, i | 0));
  j = Math.min(pic.h - 1, Math.max(0, j | 0));
  return insideShade(pic.c[j * pic.w + i], pic.s[j * pic.w + i], perp + tx, x, y, INSIDE.tintMax);
}
// where a ray (from height ze at the door, falling dz and going dt in per unit) meets a room's floor with a stair in it. INS_EDGE: what
// of the stair that is: 0 a tread, 1 the pale nosing along its edge, 2 the dark riser under it
let INS_EDGE = 0;
function insideStair(B, ze, dz, dt) {
  const { from, n, run, rise } = B.st;
  INS_EDGE = 0;
  for (let k = 0; k <= n; k++) {
    const h = k * rise,
      t0 = k ? from + (k - 1) * run : 0,
      t1 = k < n ? from + k * run : B.D,
      z = ze + (dz * t0) / dt;
    if (k && rise > 0 && z < h) {
      INS_EDGE = h - z < 0.045 ? 1 : 2;
      return t0 / dt;
    }
    if (ze + (dz * t1) / dt >= h) continue;
    const tau = (h - ze) / dz,
      t = dt * tau;
    if (rise < 0 ? k < n && t1 - t < 0.06 : k && t - t0 < 0.05) INS_EDGE = 1;
    return tau;
  }
  return 1e9;
}
// a baked texel's colour as seen from the eye: its baked darkness, the doorway's dimming, the air between; where the room's lamps
// light it, a share of the pixels (at most `most`) take the lamp's colour
function insideShade(c, s8, dist, x, y, most) {
  const v = s8 / 16,
    s = v + INSIDE.dim + dist * FFK + DARK;
  if (INS_TINT >= 0 && v < INSIDE.tintAt && BAY[(y & 3) * 4 + (x & 3)] < Math.min(most, (INSIDE.tintAt - v) * INSIDE.tintK))
    return shade(INS_TINT, s + INSIDE.tintDim, x, y);
  return shade(c, s, x, y);
}

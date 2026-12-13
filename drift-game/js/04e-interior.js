// ===== Interior props at real scale (1 cell = 2.2 m, a person 0.8 cell): furniture and fittings for the intro's rooms and corridor =====
// STAND-INS written by the Berth Row builder so the row can be built and seen. The props builder's own versions of the same
// names win at the merge; the block at the bottom ("Berth Row extras") is only used by content/levels/berth-row.js and stays.
// Models are made with `model` (04-surfaces) at 64 voxels to a cell unless a call says 32: one voxel is 3.4 cm. Colours are PAL's
// 16; 16 and over glow. The front of a model is its y = Y-1 side; x runs across it. Place a model [name, x, y, facing, z].
const m64 = (X, Y, Z, fn) => model(X, Y, Z, fn, 64);
Object.assign(PROP_M, {
  // a bunk 2.0 x 0.9 m, mattress 0.45 m up, the head (x = 0) against a wall; a blanket over the foot and a flat pillow
  bed: m64(58, 26, 18, k => {
    for (const x of [0, 55]) for (const y of [0, 23]) k.box(x, x + 2, y, y + 2, 0, 7, 15);
    k.box(0, 57, 0, 25, 7, 8, 15); // the frame
    k.box(0, 1, 0, 25, 9, 17, 15); // the head board
    k.box(57, 57, 0, 25, 9, 11, 15); // the foot board
    k.box(2, 56, 1, 24, 9, 13, 13); // the mattress
    k.box(15, 56, 1, 24, 14, 14, 14); // the blanket over the foot
    k.box(15, 56, 24, 24, 10, 14, 14);
    k.box(15, 17, 1, 24, 14, 14, 15);
    k.box(3, 13, 4, 21, 14, 15, 12); // a flat pillow
  }),
  // a fixed steel desk 1.2 x 0.55 m, 0.75 m high, a drawer unit under the right end
  desk: m64(36, 16, 22, k => {
    for (const x of [0, 33]) k.box(x, x + 2, 12, 14, 0, 20, 15);
    k.box(0, 35, 0, 15, 20, 21, 13);
    k.box(1, 34, 1, 14, 21, 21, 14);
    k.box(1, 22, 0, 0, 6, 19, 14); // a modesty panel at the back
    k.box(24, 35, 0, 15, 2, 19, 14); // the drawers
    for (const z of [5, 11, 17]) k.box(24, 35, 15, 15, z, z, 15);
    for (const z of [3, 9, 15]) k.box(28, 31, 15, 15, z + 1, z + 1, 13);
  }),
  // a desk lamp: a weighted base, a thin arm, an orange shade with a warm lit underside (put it on the desk: z 0.34)
  deskLamp: m64(10, 10, 16, k => {
    k.cyl(5, 5, 3.5, 0, 1, 15);
    k.box(4, 5, 4, 5, 1, 9, 14);
    k.box(3, 6, 2, 8, 10, 11, 3);
    k.box(4, 5, 3, 7, 9, 9, 20);
  }),
  // a shelf of 1 m on two brackets with books, a tin and a charge pack on it (hang it with z about 0.75)
  wallShelf: m64(29, 7, 10, k => {
    k.box(0, 28, 0, 6, 0, 1, 14);
    for (const x of [3, 24]) k.box(x, x + 1, 0, 3, 0, 0, 15);
    let x = 1;
    for (const [w, h, c] of [
      [2, 7, 3],
      [2, 6, 9],
      [3, 7, 4],
      [2, 5, 7],
      [2, 7, 2],
    ]) {
      k.box(x, x + w - 1, 1, 4, 2, 1 + h, c);
      x += w + 0;
    }
    k.box(18, 26, 1, 5, 2, 4, 15); // a charge pack
    k.box(19, 20, 5, 5, 3, 3, 19);
  }),
  // a plain steel-frame chair: seat 0.45 m up, a slatted back (the front is the side you sit facing out of)
  chairS: m64(13, 13, 26, k => {
    for (const x of [0, 11]) for (const y of [0, 11]) k.box(x, x + 1, y, y + 1, 0, 12, 15);
    k.box(0, 12, 0, 12, 13, 14, 14);
    for (const x of [0, 11]) k.box(x, x + 1, 0, 1, 15, 25, 15);
    k.box(0, 12, 0, 1, 20, 24, 14);
    k.box(0, 12, 0, 1, 17, 18, 15);
  }),
  // a flat woven rug 1.2 x 0.8 m with a darker border and fringe: you walk on it
  rug: m64(34, 24, 1, k => {
    k.box(0, 33, 0, 23, 0, 0, 1);
    k.box(3, 30, 3, 20, 0, 0, 3);
    k.box(6, 27, 6, 17, 0, 0, 1);
    k.box(9, 24, 9, 14, 0, 0, 14);
  }),
  // a steel locker 0.55 x 0.55 m and 1.8 m high: a louvred door, a handle, a number plate, feet
  locker: m64(16, 16, 52, k => {
    k.bev(0, 15, 0, 15, 2, 51, 14, 1);
    k.box(0, 15, 15, 15, 3, 50, 15);
    k.box(1, 14, 15, 15, 4, 49, 14);
    for (const z of [40, 42, 44, 46]) k.box(3, 12, 15, 15, z, z, 0);
    k.box(12, 13, 15, 15, 24, 30, 13);
    k.box(3, 7, 15, 15, 33, 35, 4);
    k.box(0, 15, 0, 15, 0, 1, 15);
  }),
  // a steel toilet, 0.4 m high, a cistern on the wall behind it (place it with its back to the wall: it faces out)
  toiletT: m64(13, 22, 26, k => {
    k.bev(1, 11, 0, 5, 14, 25, 12, 1);
    k.box(5, 7, 5, 5, 21, 23, 14);
    k.ell(6.5, 13.5, 6, 8, 0, 8, 12);
    k.ell(6.5, 13.5, 6, 8.2, 9, 12, 12);
    k.ell(6.5, 14, 4.2, 6.5, 12, 12, 0);
    k.box(2, 10, 6, 16, 13, 13, 13);
    k.box(3, 9, 7, 15, 13, 13, 0);
  }),
  // a pedestal basin, rim 0.85 m up, a splashback and a tap
  basinT: m64(17, 13, 30, k => {
    k.box(6, 10, 2, 5, 0, 19, 12);
    k.bev(0, 16, 0, 12, 20, 25, 12, 1);
    k.box(3, 13, 3, 11, 24, 25, 13);
    k.box(0, 16, 0, 0, 26, 29, 12);
    k.box(8, 8, 1, 4, 26, 27, 14);
    k.box(8, 8, 3, 4, 28, 28, 14);
  }),
  // a mirror cabinet 0.55 m wide on the wall (hang it with z about 0.5, over the basin)
  mirrorCab: m64(16, 4, 20, k => {
    k.bev(0, 15, 0, 3, 0, 19, 13, 1);
    k.box(2, 13, 3, 3, 2, 17, 14);
    for (let i = 0; i < 6; i++) k.box(3 + i, 3 + i, 3, 3, 3 + i * 2, 4 + i * 2, 12);
  }),
  // a towel rail: a bar on two brackets with a striped towel over it (hang it with z about 0.4)
  towelRail: m64(18, 5, 10, k => {
    for (const x of [1, 16]) k.box(x, x, 0, 3, 5, 6, 15);
    k.box(0, 17, 3, 3, 8, 8, 13);
    k.box(4, 13, 2, 4, 0, 8, 3);
    for (const x of [6, 8, 10, 12]) k.box(x, x, 4, 4, 1, 7, 4);
  }),
  // a small waste bin 0.4 m high with a rolled lip and a bit of rubbish over it
  binS: m64(12, 12, 17, k => {
    k.cyl(6, 6, 5.5, 0, 15, 15);
    k.ring(6, 6, 4.6, 6, 15, 16, 14);
    k.box(4, 8, 4, 7, 16, 17, 13);
    k.box(6, 8, 6, 8, 17, 17, 3);
  }),
  // a notice board 1.2 x 0.9 m with job sheets pinned to it (hang it with z about 0.4)
  noticeBoard: m64(36, 2, 27, k => {
    k.box(0, 35, 0, 1, 0, 26, 15);
    k.box(2, 33, 1, 1, 2, 24, 14);
    for (const [x, z, w, h, c] of [
      [3, 14, 8, 9, 12],
      [13, 12, 7, 11, 4],
      [22, 15, 9, 8, 13],
      [5, 3, 7, 7, 13],
      [16, 2, 8, 6, 12],
      [27, 3, 5, 8, 12],
    ]) {
      k.box(x, x + w - 1, 1, 1, z, z + h - 1, c);
      k.box(x + 1, x + w - 2, 1, 1, z + h - 3, z + h - 3, 0);
      k.box(x + (w >> 1), x + (w >> 1), 1, 1, z + h - 1, z + h - 1, 2);
    }
  }),
  // a structural rib 0.25 m wide standing out 0.19 m from a wall, floor to a 1.4 ceiling, with a dim lit strip down its face
  rib: model(7, 6, 44, k => {
    k.bev(0, 6, 0, 5, 3, 40, 14, 1);
    k.box(0, 6, 0, 5, 0, 2, 15);
    k.box(0, 6, 0, 5, 41, 43, 15);
    k.box(1, 5, 5, 5, 3, 40, 13); // a lighter face
    k.box(3, 3, 5, 5, 8, 36, 19); // a thin dim amber strip of light down it
  }),
  // a round wall vent 0.7 m across: a rim, concentric louvres, a dark centre
  ventRound: m64(22, 5, 22, k => {
    k.cylY(11, 11, 11, 0, 2, 14);
    k.cylY(11, 11, 9, 3, 3, 15);
    for (const r of [7, 4])
      for (let a = 0; a < 40; a++)
        k.box(
          Math.round(11 + Math.cos(a / 6.4) * r - 0.5),
          Math.round(11 + Math.cos(a / 6.4) * r - 0.5),
          3,
          3,
          Math.round(11 + Math.sin(a / 6.4) * r - 0.5),
          Math.round(11 + Math.sin(a / 6.4) * r - 0.5),
          0,
        );
    k.cylY(11, 11, 2, 3, 3, 0);
  }),
  // a horizontal pipe run 2 cells long with a thin conduit above it, on clamps (hang it with z about 1.05)
  pipeRun: model(64, 7, 9, k => {
    k.cylX(4, 3, 2.4, 0, 63, 14);
    k.cylX(2, 7.5, 1.1, 0, 63, 15);
    for (const x of [6, 22, 38, 54]) k.box(x, x + 1, 0, 5, 0, 7, 13);
    k.cylX(4, 3, 2.9, 30, 31, 13);
  }),
  // a door number plate 0.3 x 0.2 m with a stencilled mark in no real script (put it by a door, z about 0.62)
  doorPlate: m64(9, 2, 6, k => {
    k.box(0, 8, 0, 1, 0, 5, 12);
    k.box(1, 7, 1, 1, 1, 4, 13);
    k.box(2, 2, 1, 1, 1, 4, 0);
    k.box(4, 6, 1, 1, 2, 2, 0);
    k.box(4, 6, 1, 1, 4, 4, 0);
  }),
  // a lit sign box in the made-up script: a dark box with glowing strokes (hang it with z about 0.8)
  signBox: model(18, 3, 8, k => {
    k.box(0, 17, 0, 2, 0, 7, 15);
    k.box(1, 16, 2, 2, 1, 6, 0);
    for (const [x, z, w, h] of [
      [2, 2, 3, 1],
      [3, 3, 1, 3],
      [7, 2, 1, 4],
      [7, 5, 4, 1],
      [12, 2, 1, 3],
      [13, 4, 3, 1],
      [14, 3, 1, 2],
    ])
      k.box(x, x + w - 1, 2, 2, z, z + h - 1, 20);
  }),
  // lift fittings the lift car builds from (aliases of the berth ones)
  liftPanel: PROP_M.liftpanel,
  handrail: PROP_M.rail,
  stripLamp: PROP_M.strip,
});
PROP_M.rug.soft = true;
for (const m of ["deskLamp", "doorPlate", "signBox", "ventRound", "rib", "pipeRun"]) PROP_M[m].noShadow = true;

// ===== Berth Row extras (kept at the merge): things only the row uses =====
Object.assign(PROP_M, {
  // a narrow window slot 1 x 0.5 m on a berth's back wall: a steel frame round dark glass with a few pin lights of the fleet
  windowSlot: m64(30, 3, 15, k => {
    k.box(0, 29, 0, 2, 0, 14, 15);
    k.box(2, 27, 2, 2, 2, 12, 0);
    for (const [x, z, c] of [
      [5, 9, 28],
      [11, 5, 28],
      [17, 10, 28],
      [22, 4, 28],
      [24, 8, 27],
    ])
      k.box(x, x, 2, 2, z, z, c);
    k.box(8, 20, 2, 2, 3, 3, 15); // the dim edge of a far hull
    k.box(0, 29, 0, 2, 0, 1, 14);
  }),
  // a rolled bedroll a runner sleeps on, 0.9 m long, with a strap
  bedroll: m64(30, 12, 7, k => {
    k.box(0, 29, 0, 11, 0, 0, 15);
    k.cylX(6, 3, 3, 1, 28, 14);
    for (const x of [8, 20]) k.cylX(6, 3, 3.4, x, x + 1, 3);
    k.box(24, 29, 1, 10, 4, 5, 13);
  }),
  // a dim lit grating strip 1.4 m long for the middle of a hall floor (flat, you walk over it)
  floorStrip: model(64, 6, 1, k => {
    k.box(0, 63, 0, 5, 0, 0, 15);
    for (let x = 2; x < 62; x += 4) k.box(x, x + 1, 1, 4, 0, 0, 0);
    k.box(0, 63, 0, 0, 0, 0, 14);
    k.box(0, 63, 5, 5, 0, 0, 14);
  }),
  // a cup (3 cm) for a desk or a shelf
  cup: m64(4, 4, 5, k => {
    k.cyl(2, 2, 1.9, 0, 4, 13);
    k.box(1, 2, 1, 2, 4, 4, 0);
    k.box(4, 4, 1, 2, 1, 3, 13);
  }),
  // a poster on a wall 0.35 x 0.5 m, a faded fleet chart in no real script (hang it with z about 0.5)
  poster: m64(12, 1, 17, k => {
    k.box(0, 11, 0, 0, 0, 16, 13);
    k.box(1, 10, 0, 0, 1, 15, 8);
    for (const [x, z, w, h, c] of [
      [2, 11, 3, 3, 3],
      [6, 8, 4, 2, 4],
      [3, 4, 2, 2, 11],
      [7, 3, 3, 3, 3],
      [2, 7, 1, 1, 12],
    ])
      k.box(x, x + w - 1, 0, 0, z, z + h - 1, c);
  }),
  // a framed picture 0.25 x 0.3 m (hang it with z about 0.55)
  framePic: m64(8, 2, 10, k => {
    k.box(0, 7, 0, 1, 0, 9, 15);
    k.box(1, 6, 1, 1, 1, 8, 13);
    k.box(2, 5, 1, 1, 2, 4, 14);
    k.box(3, 4, 1, 1, 6, 7, 12);
  }),
  // a jacket on a wall hook (hang it with z about 0.3)
  jacket: m64(10, 4, 18, k => {
    k.box(2, 7, 0, 0, 16, 17, 15);
    k.box(1, 8, 1, 3, 3, 15, 7);
    k.box(0, 0, 1, 3, 4, 12, 7);
    k.box(9, 9, 1, 3, 4, 12, 7);
    k.box(2, 7, 3, 3, 3, 10, 8);
    k.box(4, 5, 3, 3, 4, 14, 13);
  }),
});
PROP_M.floorStrip.soft = true;
for (const m of ["windowSlot", "poster", "framePic", "jacket", "cup"]) PROP_M[m].noShadow = true;

// bathroom tiles: small green tiles in a grubby grout, a darker band low down (a stand-in for the materials builder's wall set)
WTEX.N = wall(
  (x, y) => {
    if (x % 5 === 0 || y % 5 === 0) return [13, -0.25];
    const v = hsh((x / 5) | 0, (y / 5) | 0, 71);
    return [y > 22 ? 7 : v < 0.2 ? 7 : 6, -0.1 + v * 0.25];
  },
  { k: 72, dirt: 1.4 },
);

// Things that hang on a wall, lie on the floor or stand on something are not obstacles (the engine's prop footprint ignores height):
// soft props, and anything lifted 0.2 or more off the floor, do not block the player or offer a vault.
on("built", () => {
  for (const p of PROPS) if (p.mm && (p.mm.soft || (p.z || 0) >= 0.2)) p.hx = p.hy = -1;
});

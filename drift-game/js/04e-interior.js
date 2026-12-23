// ===== interior props at real scale: furniture, fittings and set pieces for the intro's room, row, lift, Well and bar =====
// The scale: 1 cell = 2.2 m, a standing person is 0.8 cell. Almost every model is built at 64 voxels to a cell (1 voxel =
// 3.4 cm; `M(m)` turns metres into voxels); a few big, plain ones at 32. A model's x runs across, y front to back (the FRONT
// is y = Y-1, the side you walk up to; the back is against the wall), z up. Colours are the 16 of PAL (16 and over glow):
// 12 white, 13 pale steel, 14 slate, 15 dark slate, 0 near black, 2 and 3 wood, 1 plum, 7 teal, 6 green, 19 amber light.
// Wall-mounted and flat things (`thru`) never stop you (`fitProp` in 04-surfaces). The list and the sizes: content/README.md.

// metres to voxels at 64 to a cell
const M = m => Math.round(m * 29.1);

// a bed leg-high steel frame, a head board, a grey mattress with a blanket (colour c) folded back and a pillow; 2.0 x 0.9 m
const bedModel = c =>
  model(
    58,
    26,
    26,
    k => {
      for (const x of [0, 56]) for (const y of [0, 24]) k.box(x, x + 1, y, y + 1, 0, 8, 15);
      k.box(0, 57, 0, 25, 8, 10, 14); // the frame
      k.box(0, 57, 24, 25, 7, 10, 15); // the long rail you face
      k.box(0, 2, 0, 25, 8, 25, 14); // the head board
      k.box(1, 2, 2, 23, 12, 23, 15);
      k.box(0, 2, 0, 25, 25, 25, 13);
      k.box(55, 57, 0, 25, 8, 15, 14); // the low foot board
      k.box(55, 57, 0, 25, 15, 15, 13);
      k.bev(3, 54, 2, 24, 11, 14, 13, 1); // the mattress (top at 0.45 m)
      k.box(5, 12, 4, 21, 15, 16, 12); // the pillow
      k.box(6, 11, 5, 20, 17, 17, 12);
      k.box(22, 54, 2, 24, 15, 15, c); // the blanket, thrown over the foot half
      k.box(22, 54, 25, 25, 10, 15, c); // hanging down the front
      k.box(22, 24, 2, 24, 15, 16, DK[1][c]); // its folded edge
    },
    64,
  );
// a locker: painted steel, a door with louvres and a handle, a number plate; 0.5 x 0.5 x 1.9 m. Open (`lockerOpen`): the door
// swung out square on its hinges and the inside showing (a rail, clothes on hangers, a shelf with boots); the open model is
// deeper, with as much empty room behind as the door takes in front, so it stands centred where the shut one does
const lockerModel = (c, open) =>
  model(
    15,
    open ? 44 : 16,
    55,
    k => {
      const y = open ? 14 : 0, // the body's back
        box = (x0, x1, y0, y1, z0, z1, v) => k.box(x0, x1, y0 + y, y1 + y, z0, z1, v);
      box(0, 14, 0, 13, 2, 54, 15);
      box(0, 14, 0, 13, 54, 54, 13);
      for (const x of [0, 13]) box(x, x + 1, 0, 13, 0, 1, 0); // feet
      if (open) {
        box(1, 13, 1, 13, 3, 52, k.E); // hollow
        box(1, 13, 1, 1, 3, 52, 0); // the dark back
        box(1, 13, 7, 7, 46, 46, 13); // the rail
        [10, 6, 3, 13].forEach((v, i) => {
          const x = 2 + i * 3;
          box(x, x + 1, 4, 10, 22, 45, v); // a hung garment
          box(x, x + 1, 7, 7, 45, 47, 13); // its hanger
        });
        box(1, 13, 1, 13, 10, 10, 13); // a shelf, boots on it
        box(3, 6, 5, 11, 11, 13, 0);
        box(8, 11, 5, 11, 11, 13, 0);
        box(0, 1, 14, 27, 2, 53, c); // the door, swung square out on the hinge side
        for (const z of [44, 46, 48, 50, 5, 7, 9]) box(0, 0, 16, 25, z, z, 0); // its louvres, now facing the hinge side
        box(1, 1, 16, 19, 24, 31, 12); // the handle, now on its inside face
      } else {
        box(0, 14, 14, 14, 2, 53, c); // the door, proud of the body
        box(0, 0, 14, 14, 2, 53, 13);
        box(14, 14, 14, 14, 2, 53, 15);
        for (const z of [44, 46, 48, 50]) box(2, 11, 15, 15, z, z, 0); // louvres at the top
        for (const z of [5, 7, 9]) box(2, 11, 15, 15, z, z, 0); // and low down
        box(10, 11, 15, 15, 24, 31, 12); // the handle
        box(4, 8, 15, 15, 36, 38, 12); // a number plate
        box(5, 5, 15, 15, 37, 37, 0);
        box(7, 7, 15, 15, 37, 37, 0);
        for (const z of [8, 27, 46]) box(0, 1, 15, 15, z, z + 1, 0); // hinges
      }
    },
    64,
  );
// the wall basin on its pedestal: a rim at 0.85 m, one tap
const basinModel = model(
  18,
  13,
  29,
  k => {
    k.box(1, 16, 0, 1, 14, 28, 13); // the splash back
    k.box(7, 10, 1, 4, 1, 17, 12); // the pedestal
    k.box(5, 12, 1, 5, 0, 1, 13);
    k.bev(0, 17, 0, 12, 17, 24, 12, 2); // the bowl, white
    k.box(3, 14, 3, 10, 22, 24, 13); // hollowed
    k.box(4, 13, 4, 9, 23, 24, 0);
    k.box(8, 9, 1, 3, 25, 28, 13); // the tap
    k.box(8, 9, 3, 6, 28, 28, 13);
    k.box(5, 5, 2, 3, 25, 26, 11);
    k.box(12, 12, 2, 3, 25, 26, 11);
  },
  64,
);
// a sign box: a dark housing with a lit panel and script in one colour
// a lamp hood over a door: a steel box 0.6 wide, lit (colour c) under it and along its front edge
const hoodLamp = c =>
  model(
    40,
    8,
    6,
    k => {
      k.box(0, 39, 0, 7, 2, 5, 15);
      k.box(0, 39, 0, 7, 5, 5, 13);
      k.box(2, 37, 1, 6, 0, 1, c);
      k.box(2, 37, 7, 7, 2, 2, c);
    },
    64,
  );
const signModel = (seed, c) =>
  model(
    60,
    4,
    22,
    k => {
      k.box(0, 59, 0, 3, 0, 21, 15);
      k.box(1, 58, 3, 3, 1, 20, 0);
      k.box(2, 57, 3, 3, 2, 19, 0);
      neonScript(k, seed, 5, 50, 9, 8, 3, c);
      for (const x of [3, 56]) k.box(x, x, 0, 2, 20, 21, 13);
    },
    64,
  );

Object.assign(PROP_M, {
  riserWide: PROP_M.riser, // the old wide stage of the club (runners-deck), kept under a new name: `riser` is now 1 x 1
  // ---- the room ----
  bed: bedModel(7),
  bedB: bedModel(14),
  bedC: bedModel(1),
  // a fixed desk: a wood top on a drawer pedestal and a panel leg, a back panel; 1.2 x 0.55 x 0.75 m
  desk: model(
    35,
    16,
    22,
    k => {
      k.box(0, 9, 0, 15, 0, 19, 14); // the drawer pedestal
      k.box(1, 8, 15, 15, 12, 18, 15);
      k.box(1, 8, 15, 15, 5, 11, 15);
      k.box(1, 8, 15, 15, 13, 13, 13);
      k.box(1, 8, 15, 15, 6, 6, 13);
      k.box(4, 5, 15, 15, 15, 16, 12);
      k.box(4, 5, 15, 15, 8, 9, 12);
      k.box(33, 34, 0, 15, 0, 19, 14); // the panel leg
      k.box(10, 32, 0, 1, 7, 19, 15); // the modesty panel at the back
      k.box(10, 32, 2, 2, 7, 7, 13);
      k.box(0, 34, 0, 15, 20, 21, 13); // the top, pale laminate
      k.box(0, 34, 15, 15, 20, 20, 14);
      k.box(0, 34, 0, 0, 20, 21, 14);
    },
    64,
  ),
  // a small desk lamp: weighted foot, a jointed arm, a hood glowing underneath; 0.4 m
  deskLamp: model(
    12,
    10,
    14,
    k => {
      k.cyl(3, 6, 2.6, 0, 0, 15);
      k.box(3, 3, 6, 6, 1, 6, 13);
      k.box(3, 7, 6, 6, 6, 6, 13);
      k.box(7, 7, 5, 6, 6, 10, 13);
      k.box(6, 11, 3, 8, 11, 12, 14); // the hood
      k.box(7, 10, 4, 7, 10, 10, 20); // its light
    },
    64,
  ),
  // a shelf on brackets with a few books and a charge pack on it; 1.0 m long
  wallShelf: model(
    29,
    7,
    9,
    k => {
      k.box(0, 28, 0, 6, 0, 1, 14);
      k.box(0, 28, 6, 6, 0, 1, 15);
      for (const x of [3, 24]) k.box(x, x + 1, 0, 5, 0, 0, 15);
      for (const [x0, x1, z, c] of [
        [2, 3, 7, 9],
        [4, 5, 8, 7],
        [6, 8, 6, 2],
        [9, 10, 7, 4],
      ])
        k.box(x0, x1, 1, 5, 2, 1 + z, c);
      k.box(15, 21, 1, 5, 2, 5, 14); // the charge pack
      k.box(16, 17, 5, 5, 4, 4, 19);
      k.box(24, 27, 2, 4, 2, 4, 13); // a cup
    },
    64,
  ),
  // a plain steel stool-chair with a back, seat at 0.45 m; 0.4 m
  chairS: model(
    12,
    12,
    25,
    k => {
      for (const [x, y] of [
        [0, 0],
        [10, 0],
        [0, 10],
        [10, 10],
      ])
        k.box(x, x + 1, y, y + 1, 0, 9, 15);
      k.box(0, 11, 0, 11, 10, 11, 14); // the seat: its top at 12/64, where a seated body's hips sit (ANIMATION.md)
      k.box(1, 10, 1, 10, 11, 11, 13);
      k.box(0, 1, 0, 1, 12, 24, 15); // the back: two posts and two rails
      k.box(10, 11, 0, 1, 12, 24, 15);
      k.box(0, 11, 0, 1, 22, 24, 14);
      k.box(0, 11, 0, 1, 16, 17, 14);
    },
    64,
  ),
  // a deep armchair in plum cloth; 0.8 x 0.8 m, seat 0.42 m
  armchair: model(
    24,
    24,
    24,
    k => {
      for (const [x, y] of [
        [1, 1],
        [21, 1],
        [1, 21],
        [21, 21],
      ])
        k.box(x, x + 1, y, y + 1, 0, 3, 15);
      k.bev(0, 23, 0, 23, 3, 10, 1, 1); // the base
      k.box(5, 18, 5, 23, 11, 12, 2); // the seat cushion
      k.bev(0, 23, 0, 6, 3, 23, 1, 2); // the back
      k.bev(0, 4, 0, 23, 3, 16, 1, 2); // the arms
      k.bev(19, 23, 0, 23, 3, 16, 1, 2);
      k.box(6, 17, 1, 5, 14, 22, 2); // the back cushion
    },
    64,
  ),
  // a rug: a flat woven mat with a border and a fringe; 1.5 x 1.0 m
  rug: model(
    44,
    29,
    1,
    k => {
      k.box(0, 43, 0, 28, 0, 0, 1);
      k.paint(0, 43, 0, 28, 0, 0, (x, y) => {
        const e = Math.min(x, y, 43 - x, 28 - y);
        if (e < 1) return 2;
        if (e === 2 || e === 5) return 4;
        if (e < 5) return 8;
        const d = Math.abs(x - 21.5) / 14 + Math.abs(y - 14) / 8;
        return d < 0.5 ? 2 : d < 0.9 ? 4 : 1;
      });
    },
    64,
  ),
  locker: lockerModel(14),
  lockerOpen: lockerModel(14, true),
  lockerB: lockerModel(7),
  // a tall painted-steel wardrobe with two doors; 1.0 x 0.55 x 1.9 m
  wardrobe: model(
    29,
    17,
    55,
    k => {
      k.box(0, 28, 0, 15, 2, 54, 14);
      k.box(0, 28, 0, 15, 54, 54, 13);
      k.box(1, 3, 1, 3, 0, 1, 15);
      k.box(25, 27, 1, 3, 0, 1, 15);
      for (const x0 of [1, 15]) {
        k.box(x0, x0 + 12, 16, 16, 4, 52, 13);
        k.box(x0 + 2, x0 + 10, 16, 16, 7, 49, 15); // a sunk panel
        k.box(x0 + 3, x0 + 9, 16, 16, 8, 48, 14);
      }
      k.box(14, 14, 16, 16, 4, 52, 0); // the gap between the doors
      k.box(12, 12, 16, 16, 26, 31, 12);
      k.box(16, 16, 16, 16, 26, 31, 12); // two handles
    },
    64,
  ),
  // ---- the bathroom: a toilet (pan at 0.4 m, cistern to 0.75 m) ----
  toiletT: model(
    12,
    21,
    22,
    k => {
      k.bev(1, 10, 0, 5, 6, 21, 12, 1); // the cistern on the wall
      k.box(4, 7, 1, 3, 21, 21, 13);
      k.box(5, 6, 4, 8, 5, 8, 13); // the flush pipe
      k.ell(5.5, 12.5, 5, 7, 0, 5, 12);
      k.box(3, 8, 6, 11, 0, 6, 13); // the pedestal
      k.ell(5.5, 12.5, 5.5, 7.5, 6, 11, 12); // the pan, 0.4 m
      k.ell(5.5, 12.5, 4, 6, 9, 11, 0);
      k.ell(5.5, 12.5, 4.5, 6.5, 12, 12, 13); // the seat ring
      k.ell(5.5, 12.5, 3.2, 5.2, 12, 12, 0);
      k.box(4, 7, 1, 1, 22 - 1, 21, 13);
    },
    64,
  ),
  basinT: basinModel,
  // a mirror cabinet, the glass catching the light; 0.5 x 0.7 m
  mirrorCab: model(
    15,
    4,
    20,
    k => {
      k.box(0, 14, 0, 3, 0, 19, 13);
      k.box(1, 13, 3, 3, 1, 18, 11);
      k.paint(1, 13, 3, 3, 1, 18, (x, y, z) => (x + z > 20 ? 12 : x + z < 7 ? 10 : 11));
      k.box(1, 1, 3, 3, 1, 18, 15);
      k.box(13, 13, 3, 3, 1, 18, 14);
      k.box(12, 12, 3, 3, 8, 11, 12);
    },
    64,
  ),
  // a towel rail with a worn blue towel over it; 0.6 m
  towelRail: model(
    18,
    4,
    10,
    k => {
      k.box(0, 0, 0, 3, 2, 8, 13);
      k.box(17, 17, 0, 3, 2, 8, 13);
      k.box(0, 17, 3, 3, 7, 8, 13);
      k.box(3, 14, 3, 3, 0, 8, 9); // the towel, hanging
      k.box(3, 14, 2, 2, 5, 8, 9);
      k.box(3, 14, 3, 3, 0, 1, 10);
      k.box(5, 5, 3, 3, 1, 8, 8);
      k.box(9, 9, 3, 3, 1, 8, 8);
      k.box(12, 12, 3, 3, 1, 8, 8);
    },
    64,
  ),
  // a small round bin with a lid ring and a few scraps showing; 0.4 m
  binS: model(
    11,
    11,
    13,
    k => {
      k.cyl(5.5, 5.5, 4.6, 0, 11, 14);
      k.cyl(5.5, 5.5, 4.6, 0, 0, 15);
      k.ring(5.5, 5.5, 4.4, 5.5, 11, 12, 13);
      k.cyl(5.5, 5.5, 3.5, 11, 12, 0);
      k.box(3, 5, 4, 6, 12, 12, 12); // paper
      k.box(6, 7, 6, 8, 12, 12, 4);
      k.box(1, 9, 3, 3, 5, 6, 15); // a band round it
    },
    64,
  ),
  // a notice board: a frame, a cork field, a few pinned sheets and a red one; 1.2 x 0.9 m
  noticeBoard: model(
    35,
    3,
    26,
    k => {
      k.box(0, 34, 0, 2, 0, 25, 14);
      k.box(2, 32, 2, 2, 2, 23, 2);
      k.paint(2, 32, 2, 2, 2, 23, (x, z) => (hsh(x, z, 9) < 0.2 ? 1 : 2));
      for (const [x0, z0, w, h, c] of [
        [4, 12, 6, 9, 12],
        [12, 14, 5, 7, 13],
        [19, 11, 6, 10, 12],
        [27, 15, 4, 6, 2],
        [6, 4, 7, 6, 13],
        [16, 4, 6, 7, 12],
        [24, 5, 6, 5, 4],
      ]) {
        k.box(x0, x0 + w - 1, 2, 2, z0, z0 + h - 1, c);
        for (let z = z0 + 2; z < z0 + h - 1; z += 2) k.box(x0 + 1, x0 + w - 2, 2, 2, z, z, 14); // text
        k.box(x0 + (w >> 1), x0 + (w >> 1), 2, 2, z0 + h - 1, z0 + h - 1, 2); // the pin
      }
    },
    64,
  ),
  // ---- the corridor ----
  // a structural rib: a half-column with a base plinth, a cap, bolts and an amber light slit; for a ceiling of 1.4 cells
  // (`ribB` for 1.2). 0.5 m wide, 0.2 m deep
  rib: ribModel(88),
  ribB: ribModel(74),
  // a round wall vent with a fan behind a grille; 0.65 m across
  ventRound: model(
    19,
    3,
    19,
    k => {
      k.cylY(9.5, 9.5, 9.5, 0, 1, 14);
      k.cylY(9.5, 9.5, 8.2, 2, 2, 13);
      k.cylY(9.5, 9.5, 6.8, 2, 2, 0);
      for (const z of [5, 7, 9, 11, 13]) {
        const h = Math.floor(Math.sqrt(Math.max(0, 6.8 * 6.8 - (z - 9) ** 2)));
        k.box(9 - h, 9 + h, 2, 2, z, z, 15);
      }
      k.box(9, 9, 2, 2, 2, 16, 15);
      k.cylY(9.5, 9.5, 1.6, 2, 2, 13);
      for (const [x, z] of [
        [1, 9],
        [17, 9],
        [9, 1],
        [9, 17],
      ])
        k.box(x, x, 2, 2, z, z, 12);
    },
    64,
  ),
  // a run of two pipes along a wall, high, with brackets and a flange; one cell long
  pipeRun: model(
    64,
    9,
    13,
    k => {
      k.cylX(3, 8.5, 3.2, 0, 63, 14);
      k.cylX(5.5, 3, 2, 0, 63, 7);
      for (const x of [6, 30, 54]) {
        k.box(x, x + 1, 0, 8, 6, 12, 15);
        k.box(x, x + 1, 0, 6, 0, 4, 15);
      }
      k.cylX(3, 8.5, 3.9, 30, 33, 13);
      k.cylX(3, 8.5, 3.9, 31, 31, 15);
    },
    64,
  ),
  // a door number plate: a small steel plate with two digits in no real script; 0.25 m
  doorPlate: model(
    9,
    2,
    5,
    k => {
      k.box(0, 8, 0, 1, 0, 4, 13);
      k.box(1, 7, 1, 1, 1, 3, 14);
      for (const x of [2, 4, 6]) k.box(x, x, 1, 1, 1 + (x === 4 ? 0 : 1), 3, 15);
      k.box(2, 6, 1, 1, 2, 2, 15);
    },
    64,
  ),
  // the lift's control panel: a lit screen and three amber buttons in a steel plate flat on the wall; 0.3 x 0.55 m, 0.03 cell deep
  liftPanel: model(
    9,
    2,
    17,
    k => {
      k.box(0, 8, 0, 1, 0, 16, 13);
      k.box(1, 7, 1, 1, 1, 15, 15);
      k.box(2, 6, 1, 1, 10, 14, 11);
      k.box(2, 6, 1, 1, 10, 10, 27);
      for (const z of [7, 4, 1]) k.box(3, 5, 1, 1, z, z + 1, 19);
    },
    64,
  ),
  // a wall handrail 1.8 m long on stand-offs
  handrail: model(
    52,
    5,
    4,
    k => {
      k.cylX(3.5, 2, 1.4, 0, 51, 13);
      for (const x of [3, 25, 48]) k.box(x, x + 1, 0, 3, 1, 3, 15);
    },
    64,
  ),
  // a flat strip light on the ceiling or high on a wall, glowing amber; 1.0 m
  stripLamp: model(
    29,
    5,
    3,
    k => {
      k.box(0, 28, 0, 4, 0, 2, 15);
      k.box(1, 27, 1, 4, 1, 2, 20);
      k.box(2, 26, 4, 4, 1, 1, 19);
    },
    64,
  ),
  // ---- the bar ----
  // a quarter of the round bar: a counter ring (outer radius 1.0 cell, 0.3 thick), top at 1.1 m, a foot rail and a glow
  // under the top. The ring's centre is the model's back-left corner: four, each turned a quarter, make the ring
  barRound: model(
    64,
    64,
    33,
    k => {
      k.ring(0, 0, 44, 61, 0, 27, 15); // the body
      k.ring(0, 0, 44, 61, 0, 2, 14); // the kick plate
      k.ring(0, 0, 60, 61, 24, 25, 19); // the light under the top
      k.ring(0, 0, 42, 64, 28, 31, 1); // the top, dark stained wood
      k.ring(0, 0, 63, 64, 28, 31, 2);
      k.ring(0, 0, 42, 64, 31, 31, 2);
      k.ring(0, 0, 61.5, 63.5, 6, 6, 13); // the chrome foot rail
      for (let a = 0.1; a < 1.55; a += 0.3)
        k.box(
          Math.round(62 * Math.cos(a)),
          Math.round(62 * Math.cos(a)),
          Math.round(62 * Math.sin(a)),
          Math.round(62 * Math.sin(a)),
          2,
          6,
          13,
        );
      for (const a of [0.25, 0.7, 1.2]) {
        const x = Math.round(52 * Math.cos(a)),
          y = Math.round(52 * Math.sin(a));
        k.cyl(x, y, 1.6, 32, 38, a > 0.5 && a < 0.8 ? 6 : 13); // glasses and a bottle on it
      }
      k.cyl(Math.round(52 * Math.cos(0.7)), Math.round(52 * Math.sin(0.7)), 0.8, 39, 40, 6);
    },
    64,
  ),
  // a bar stool: a red leather pad, a chrome post, a foot ring and a round base; seat at 0.63 m (a perched body's hips)
  barStool: model(
    12,
    12,
    18,
    k => {
      k.cyl(6, 6, 5.5, 0, 1, 15);
      k.cyl(6, 6, 1, 2, 15, 13);
      k.ring(6, 6, 3.5, 4.6, 8, 8, 13);
      for (const [x, y] of [
        [2, 6],
        [10, 6],
        [6, 2],
        [6, 10],
      ])
        k.box(x, x, y, y, 7, 8, 13);
      k.cyl(6, 6, 5.8, 16, 17, 2); // the seat: its top at 18/64, 0.63 m, where a perched body's hips sit (ANIMATION.md)
      k.cyl(6, 6, 5, 17, 17, 3);
      k.cyl(6, 6, 6, 15, 15, 15);
    },
    64,
  ),
  // the back bar: a low cabinet, a mirror in a frame and three shelves of bottles with a warm light on top; 1 cell wide, 2.0 m high
  backShelf: model(
    64,
    10,
    58,
    k => {
      k.box(0, 63, 0, 9, 0, 26, 15);
      for (const x0 of [2, 24, 46]) {
        k.box(x0, x0 + 16, 9, 9, 3, 24, 14);
        k.box(x0 + 7, x0 + 9, 9, 9, 12, 16, 13);
      }
      k.box(0, 63, 0, 9, 26, 27, 1);
      k.box(0, 63, 0, 9, 28, 28, 2);
      k.box(0, 63, 0, 1, 29, 57, 15); // the wall panel
      k.box(2, 61, 1, 1, 30, 55, 14);
      k.paint(2, 61, 1, 1, 30, 55, (x, z) => ((x + z) % 17 < 3 ? 12 : (x - z + 99) % 23 < 4 ? 11 : 10)); // the mirror
      for (const z of [37, 45, 53]) {
        k.box(2, 61, 0, 7, z, z, 1);
        k.box(2, 61, 8, 8, z, z, 2);
        for (let x = 4; x < 60; x += 4) {
          const h = hsh(x, z, 3),
            c = [6, 3, 10, 5, 11, 4, 2][(h * 7) | 0],
            t = 4 + ((hsh(z, x, 5) * 4) | 0);
          k.cyl(x + 1, 4, 1.5, z + 1, z + t, c);
          k.cyl(x + 1, 4, 0.7, z + t + 1, z + t + 3, c);
        }
      }
      k.box(0, 63, 0, 3, 56, 57, 20); // the warm light along the top
    },
    64,
  ),
  // a round bar table on one foot, a worn wood top with a chrome edge; 0.7 m across, 0.75 m high
  tableR: model(
    21,
    21,
    22,
    k => {
      k.cyl(10.5, 10.5, 3, 0, 1, 15); // a small foot, bolted to the deck: the feet of whoever sits there go beside it
      k.cyl(10.5, 10.5, 1.4, 2, 19, 13);
      k.cyl(10.5, 10.5, 10.4, 20, 20, 15);
      k.cyl(10.5, 10.5, 10.4, 21, 21, 2);
      k.ring(10.5, 10.5, 9.6, 10.6, 21, 21, 1);
      k.ring(10.5, 10.5, 10, 10.6, 20, 21, 13);
    },
    64,
  ),
  // a card table for four: the bar's round table made wide (1.2 m), a dark felt let into its top, and before each place a low steel
  // rail the player's own cards lean in (js/18wh-cards.js)
  tableCard: model(
    35,
    35,
    22,
    k => {
      k.cyl(17.5, 17.5, 4, 0, 1, 15);
      k.cyl(17.5, 17.5, 1.8, 2, 19, 13);
      k.cyl(17.5, 17.5, 17.4, 20, 20, 15);
      k.cyl(17.5, 17.5, 17.4, 21, 21, 2);
      k.cyl(17.5, 17.5, 15.4, 21, 21, 7);
      k.ring(17.5, 17.5, 16.6, 17.6, 20, 21, 13);
    },
    64,
  ),
  // a bar chair: wooden round seat at 0.45 m, four legs, a curved low back of three slats
  chairB: model(
    13,
    13,
    26,
    k => {
      for (const [x, y] of [
        [1, 1],
        [11, 1],
        [1, 11],
        [11, 11],
      ])
        k.box(x, x, y, y, 0, 9, 2);
      k.cyl(6.5, 6.5, 6.4, 10, 11, 1);
      k.cyl(6.5, 6.5, 5.6, 11, 11, 2);
      for (const x of [2, 6, 10]) k.box(x, x, 1, 1, 12, 24, 2);
      for (const x of [3, 4, 5, 6, 7, 8, 9]) k.box(x, x, 1, 1, 21 + (Math.abs(x - 6) > 2 ? 0 : 1), 22, 3);
      k.box(1, 11, 1, 1, 24, 25, 3);
    },
    64,
  ),
  // a low stage, one cell: dark boards with a lit edge, 0.3 m high
  riser: model(
    64,
    64,
    9,
    k => {
      k.box(0, 63, 0, 63, 0, 8, 15);
      k.paint(0, 63, 0, 63, 8, 8, (x, y) => (x % 9 === 0 ? 0 : hsh((x / 9) | 0, y >> 4, 7) < 0.25 ? 1 : 2)); // the boards
      k.box(0, 63, 63, 63, 0, 7, 0);
      k.box(1, 62, 63, 63, 1, 1, 19); // a warm lip on the front
      k.box(0, 63, 63, 63, 8, 8, 4);
    },
    64,
  ),
  // a high wooden stool with a foot rung, seat at 0.65 m
  stoolHigh: model(
    11,
    11,
    19,
    k => {
      for (const [x, y] of [
        [1, 1],
        [9, 1],
        [1, 9],
        [9, 9],
      ])
        k.box(x, x, y, y, 0, 16, 2);
      k.cyl(5.5, 5.5, 5.4, 17, 18, 2);
      k.ring(5.5, 5.5, 3.2, 4.4, 8, 8, 2);
      k.box(1, 9, 1, 1, 8, 8, 2);
      k.box(1, 9, 9, 9, 8, 8, 2);
    },
    64,
  ),
  // a mic stand: a heavy round foot, a pole at 1.5 m, a bent boom and the mic
  micStand: model(
    14,
    12,
    46,
    k => {
      k.cyl(7, 6, 5.5, 0, 1, 15);
      k.cyl(7, 6, 1, 2, 38, 13);
      k.cyl(7, 6, 1.6, 22, 24, 15);
      k.box(6, 7, 5, 6, 38, 40, 13);
      k.box(4, 7, 6, 6, 40, 41, 13);
      k.box(2, 3, 6, 8, 41, 44, 14); // the mic
      k.box(2, 3, 6, 8, 44, 45, 12);
    },
    64,
  ),
  // a market stall: four posts, a striped awning, a plank counter at 0.85 m with goods, a back rack; 1 cell wide
  // (marketStall, js/04d-berth.js: the Well's other stalls are the same stall with their own stripes and goods)
  stall: marketStall(8, 9, "mixed"),
  // a stack of two crates and a small one on top; 0.7 m
  crateStack: model(
    22,
    22,
    41,
    k => {
      crate(k, 0, 0, 0, 22, 18, 3, 1, 0);
      crate(k, 1, 1, 18, 20, 14, 7, 15, 4);
      crate(k, 5, 4, 32, 12, 8, 3, 1, 0);
    },
    64,
  ),
  // a worn steel cargo case to sit on: dented grey body, dark edges, a lid seam, two latches, a faded stencil; seat top at
  // 12/64 cell = 0.42 m (ANIMATION.md), 0.94 x 0.38 m
  caseSeat: model(
    30,
    12,
    12,
    k => {
      k.box(0, 29, 0, 11, 0, 11, 14);
      for (const z of [0, 11])
        for (const [x0, x1, y0, y1] of [
          [0, 29, 0, 0],
          [0, 29, 11, 11],
          [0, 0, 0, 11],
          [29, 29, 0, 11],
        ])
          k.box(x0, x1, y0, y1, z, z, 15);
      for (const x of [0, 29]) for (const y of [0, 11]) k.box(x, x, y, y, 0, 11, 15);
      k.box(1, 28, 1, 10, 11, 11, 13); // the lid, a shade lighter where it is worn
      for (const y of [0, 11]) k.box(1, 28, y, y, 7, 7, 15); // the lid seam
      for (const x of [8, 21]) for (const y of [0, 11]) k.box(x, x + 2, y, y, 5, 8, 7); // two latches a side
      k.box(11, 18, 0, 0, 2, 4, 4); // a stencil
    },
    64,
  ),
  // a shop counter: a steel body, a pale top, a till with a lit screen; 1 cell long, 0.95 m
  counterShop: model(
    64,
    20,
    34,
    k => {
      k.box(0, 63, 0, 19, 0, 27, 14);
      k.box(1, 62, 19, 19, 2, 26, 15);
      k.box(1, 62, 19, 19, 12, 12, 13);
      for (const x of [20, 42]) k.box(x, x, 19, 19, 2, 26, 0);
      k.box(0, 63, 0, 19, 28, 29, 13);
      k.box(0, 63, 19, 19, 28, 28, 12);
      k.box(4, 13, 8, 15, 30, 31, 15); // the till
      k.box(5, 12, 12, 12, 32, 33, 15);
      k.box(6, 11, 12, 12, 33, 33, 27);
      k.box(50, 57, 6, 13, 30, 33, 7); // a tray of goods
    },
    64,
  ),
  // a roll shutter half raised over a shop front: the slats hang from the housing, the bar at the foot; 2.0 m wide
  shutter: model(
    62,
    6,
    62,
    k => {
      k.box(0, 61, 0, 5, 54, 61, 15); // the housing
      k.box(0, 61, 5, 5, 54, 61, 14);
      k.box(1, 60, 5, 5, 60, 60, 13);
      for (const x of [0, 61]) k.box(x, x, 0, 5, 0, 54, 15); // the guides
      for (let z = 30; z <= 53; z++) k.box(1, 60, 2, 3, z, z, z & 1 ? 14 : 15);
      k.box(1, 60, 1, 4, 28, 29, 13); // the bottom bar
      k.box(1, 60, 1, 4, 27, 27, 15);
      k.box(28, 33, 4, 5, 28, 29, 12); // the handle
    },
    64,
  ),
  signBox: signModel(11, 19),
  signBoxC: signModel(23, 27),
  signBoxG: signModel(53, 22),
  signBoxR: signModel(41, 18),
  // a plain lamp over a shop's door in the Well: a steel hood, a lit strip under it and along its front, no lettering
  // (amber; C pale)
  hoodLamp: hoodLamp(19),
  hoodLampC: hoodLamp(27),
  // ---- the Well and the plaza ----
  // one cell of the Well's parapet: a thick concrete-and-steel band, 0.9 m high, a lit top edge on the void side (the front)
  parapet: model(
    64,
    12,
    26,
    k => {
      k.box(0, 63, 0, 11, 0, 21, 15);
      k.box(0, 63, 0, 11, 0, 2, 14);
      k.box(0, 63, 11, 11, 3, 21, 14);
      for (const x of [0, 31, 63]) k.box(x, x, 11, 11, 3, 21, 0);
      k.box(0, 63, 0, 11, 22, 24, 13); // the cap
      k.box(0, 63, 10, 11, 25, 25, 19); // the lit edge
      k.box(0, 63, 11, 11, 22, 22, 15);
    },
    64,
  ),
  // a round structural column 0.9 m across, in steel bands over concrete, a collar at the foot and the head; one storey (1.4 cells)
  column: model(
    26,
    26,
    90,
    k => {
      k.cyl(13, 13, 11.6, 0, 89, 14);
      k.cyl(13, 13, 13, 0, 5, 15);
      k.cyl(13, 13, 12.4, 6, 7, 13);
      for (const z of [22, 45, 68]) k.cyl(13, 13, 12.2, z, z + 3, 13);
      k.cyl(13, 13, 12.4, 82, 83, 13);
      k.cyl(13, 13, 13, 84, 89, 15);
      k.cyl(13, 13, 12.2, 50, 50, 19); // a thin lit ring
    },
    64,
  ),
  // a big ring light, hung by four rods: a glowing tube round a steel hoop; 1 cell across. `lampRingL`: 3 cells
  lampRing: ringLamp(64, 64),
  lampRingL: ringLamp(100, 32),
  // a dead planter: a steel trough of cracked dry soil with grey-brown stalks; 0.9 m
  planterDead: model(
    28,
    14,
    30,
    k => {
      k.box(0, 27, 0, 13, 0, 12, 14);
      k.box(1, 26, 1, 12, 12, 12, 15);
      k.box(1, 26, 1, 12, 10, 11, 1);
      k.box(0, 27, 0, 13, 12, 13, 13);
      k.box(2, 25, 2, 11, 12, 12, 1);
      for (let i = 0; i < 9; i++) {
        const x = 4 + i * 2.5,
          h = 8 + ((hsh(i, 2, 9) * 14) | 0),
          y = 3 + ((hsh(i, 3, 9) * 8) | 0),
          lean = hsh(i, 4, 9) < 0.5 ? -1 : 1;
        for (let z = 0; z < h; z++)
          k.box(Math.round(x + lean * z * 0.13), Math.round(x + lean * z * 0.13), y, y, 13 + z, 13 + z, z > h - 3 ? 13 : 2);
      }
    },
    64,
  ),
  // a floor drain grate, flat, 0.9 m across: a ring in the floor, radial slots
  drainGrate: model(
    28,
    28,
    2,
    k => {
      k.cyl(14, 14, 14, 0, 0, 0);
      k.ring(14, 14, 12.2, 14, 1, 1, 15);
      k.cyl(14, 14, 12.2, 1, 1, 14);
      for (let a = 0; a < 6.28; a += 0.4)
        for (let r = 3; r < 11.5; r++)
          if ((r | 0) % 3)
            k.box(
              Math.floor(14 + r * Math.cos(a)),
              Math.floor(14 + r * Math.cos(a)),
              Math.floor(14 + r * Math.sin(a)),
              Math.floor(14 + r * Math.sin(a)),
              1,
              1,
              0,
            );
      k.cyl(14, 14, 2, 1, 1, 15);
    },
    64,
  ),
});

// a corridor rib of height h voxels
function ribModel(h) {
  return model(
    14,
    7,
    h,
    k => {
      k.box(0, 13, 0, 6, 0, 3, 15); // the plinth
      k.box(1, 12, 0, 5, 4, h - 6, 14);
      k.box(1, 1, 0, 5, 4, h - 6, 13);
      k.box(12, 12, 0, 5, 4, h - 6, 15);
      k.box(5, 8, 6, 6, 10, h - 12, 19); // the amber slit
      k.box(6, 7, 6, 6, 10, h - 12, 20);
      k.box(0, 13, 0, 6, h - 5, h - 1, 14); // the cap and its lip
      k.box(0, 13, 0, 6, h - 5, h - 5, 13);
      for (const z of [8, h - 10]) for (const x of [3, 10]) k.box(x, x, 6, 6, z, z, 12);
    },
    64,
  );
}
// a ring lamp d voxels across at res: a hoop, a lit tube under it, rods up (and four hang points)
function ringLamp(d, res) {
  const r = d / 2;
  return model(
    d,
    d,
    res === 64 ? 40 : 26,
    k => {
      k.ring(r, r, r - 3, r, 0, 3, 15);
      k.ring(r, r, r - 2, r - 1, 0, 0, 20);
      k.ring(r, r, r - 2.4, r - 0.6, 1, 2, 19);
      for (const a of [0.8, 2.4, 3.9, 5.5]) {
        const x = Math.floor(r + (r - 1.5) * Math.cos(a)),
          y = Math.floor(r + (r - 1.5) * Math.sin(a));
        k.box(x, x, y, y, 3, res === 64 ? 39 : 25, 14);
      }
    },
    res,
  );
}

// flat and wall-mounted things you can walk through or past: no footprint (a negative half width is never reached), no shadow
const WALL_FIT = (
  "rug wallShelf mirrorCab towelRail noticeBoard ventRound pipeRun doorPlate liftPanel handrail stripLamp signBox signBoxC " +
  "signBoxG signBoxR lampRing lampRingL drainGrate deskLamp"
).split(" ");
for (const m of WALL_FIT) Object.assign(PROP_M[m], { thru: true, noShadow: true });
// thin seats and stands cast no shadow either
for (const m of ["micStand", "riser", "barStool", "chairS", "chairB", "stoolHigh"]) PROP_M[m].noShadow = true;
// a model at 64 voxels to a cell
const m64 = (X, Y, Z, fn) => model(X, Y, Z, fn, 64);

// ===== Berth Row extras: things only the row uses =====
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
  floorStrip: m64(128, 12, 1, k => {
    k.box(0, 127, 0, 11, 0, 0, 15);
    for (let x = 4; x < 124; x += 8) k.box(x, x + 3, 2, 9, 0, 0, 0);
    k.box(0, 127, 0, 1, 0, 0, 14);
    k.box(0, 127, 10, 11, 0, 0, 14);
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
  // a worn paper notice stuck to a wall, 0.2 x 0.27 m, with lines of print and a red stamp (hang it with z about 0.55)
  noticeSlip: m64(7, 1, 9, k => {
    k.box(0, 6, 0, 0, 0, 8, 15);
    for (const z of [7, 5, 4, 2]) k.box(1, z === 7 ? 4 : 5, 0, 0, z, z, 13);
    k.box(4, 5, 0, 0, 1, 1, 8);
    k.box(0, 0, 0, 0, 8, 8, 14);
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
for (const m of ["windowSlot", "poster", "framePic", "noticeSlip", "jacket", "cup"]) PROP_M[m].noShadow = true;

// bathroom tiles (tile N, Berth Row's bathroom): small teal tiles in dark grout (a pattern that meets itself at the cell's edges), a paler
// row at half height; here and there one is lost and shows the plate behind it
WTEX.N = wall(
  (x, y) => {
    if (x % 4 === 0 || (y - 3) % 4 === 0) return [7, 0.9];
    const v = hsh(x >> 2, (y - 3) >> 2, 71);
    if (v < 0.05) return [15, 0.3];
    return y >= 12 && y <= 14 ? [13, 0.15 + v * 0.15] : [7, -0.35 + v * 0.3 + (y - 3) * 0.006];
  },
  { k: 72, trim: 15, base: 15, dirt: 1.1 },
);

// Things that hang on a wall, lie on the floor or stand on something are not obstacles (the engine's prop footprint ignores height):
// soft props, and anything lifted 0.2 or more off the floor, do not block the player or offer a vault.
function softProps() {
  for (const p of PROPS) if (p.mm && (p.mm.soft || p.mm.step || (p.z || 0) >= 0.2)) p.hx = p.hy = -1;
}
on("built", softProps);
// Furniture never offers a vault (js/13a-move.js vaultSpot): you can't hop a bar, a shop counter or a bed into a corner you can't
// leave. Small seats and bins are `step`: you push past them (a chair, a stool), so a room is never shut by its furniture.
for (const m of ["chairS", "chairB", "barStool", "stoolHigh", "binS"]) PROP_M[m].step = true;

// ===== standing water on the Well's plaza =====
// a puddle of standing water (not in the agreed list: the Well asks for one)
PROP_M.puddle = model(40, 30, 1, k => k.ell(19.5, 14.5, 19, 14, 0, 0, 0), 32, true);
PROP_M.puddle.soft = true;
PROP_M.puddle.noShadow = true;

// the Dry Cell's patched quarter of the round counter: the same shape as barRound for now
PROP_M.barRoundB = PROP_M.barRound;

// the dark slot in a door frame's stop that a sliding leaf runs into (js/13-walkview.js frameDoor)
WTEX.dslot = wall(() => [0, -0.6], { k: 91, dirt: 0 });

// ===== broken things, for a ship in disarray (round 5): each one at real scale, each with a cause =====
// a line of voxels from a to b ([x, y, z]), bowed down by sag at its middle (a cable), t voxels thick
function sagLine(k, a, b, sag, c, t = 0) {
  const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 2) + 1;
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      x = Math.round(a[0] + (b[0] - a[0]) * u),
      y = Math.round(a[1] + (b[1] - a[1]) * u),
      z = Math.round(a[2] + (b[2] - a[2]) * u - sag * 4 * u * (1 - u));
    k.box(x, x + t, y, y, z, z + t, c);
  }
}
Object.assign(PROP_M, {
  // a service panel 0.55 x 0.85 m hanging open on its hinge: the boards and breakers inside, a few breakers gone, a loom of
  // cables pulled out and spilling down to a coil on the deck. Its back to the wall, on the floor (stand it at z 0)
  panelOpen: m64(30, 12, 44, k => {
    k.box(0, 17, 0, 1, 16, 41, 14); // the surround
    k.box(0, 17, 1, 1, 41, 41, 13);
    k.box(2, 15, 1, 1, 18, 39, k.E); // the open box
    k.box(2, 15, 0, 0, 18, 39, 0);
    k.box(3, 14, 0, 0, 28, 37, 7); // a board
    k.box(4, 6, 1, 1, 30, 33, 15);
    k.box(9, 12, 1, 1, 29, 31, 13);
    for (const x of [3, 9, 12]) k.box(x, x + 1, 1, 1, 21, 24, 12); // breakers; one gone
    for (let i = 0; i <= 9; i++) k.box(18 + i, 18 + i, 2 + ((i * 0.9) | 0), 2 + ((i * 0.9) | 0), 17, 40, i ? 14 : 15); // the door, swung out
    k.box(25, 25, 9, 9, 27, 30, 13); // its latch
    [2, 4, 0, 9].forEach((c, j) => sagLine(k, [4 + 3 * j, 1, 19], [3 + 4 * j, 6 + j, 1], -6 - j * 2, c)); // the loom, out and down
    k.ring(10, 8, 1.5, 3.5, 0, 1, 0); // coiled on the deck
  }),
  // a cable run that came off its clips: three cables sagging between two clips a cell apart, one parted and dangling,
  // its copper showing. Hang it high on a wall (z about 0.75)
  cableHang: m64(64, 6, 28, k => {
    for (const x of [2, 61]) k.box(x - 1, x + 1, 0, 2, 24, 27, 15);
    sagLine(k, [2, 1, 25], [61, 1, 25], 6, 0);
    sagLine(k, [2, 3, 25], [61, 3, 25], 10, 15);
    sagLine(k, [61, 4, 25], [36, 5, 18], 3, 2); // the parted one
    sagLine(k, [36, 5, 18], [33, 5, 4], 0, 2);
    k.box(33, 33, 5, 5, 2, 3, 3);
  }),
  // a stretch of square duct one cell long with a deep dent in its face and a strap hanging loose under it; high on a wall
  // (z about 0.6)
  ductDent: m64(64, 14, 20, k => {
    k.bev(0, 63, 1, 13, 6, 19, 13, 1);
    for (const x of [0, 31, 62]) k.box(x, x + 1, 1, 13, 6, 19, 14); // seams
    for (const x of [1, 60]) k.box(x, x + 2, 0, 1, 5, 19, 15); // brackets
    for (let z = 6; z <= 19; z++)
      for (let x = 30; x <= 52; x++) {
        const d = Math.hypot((x - 41) / 10, (z - 12) / 6);
        if (d >= 1) continue;
        const dep = Math.round((1 - d) * 4);
        k.box(x, x, 13 - dep + 1, 13, z, z, k.E);
        k.box(x, x, 13 - dep, 13 - dep, z, z, d < 0.3 ? 15 : 14);
      }
    k.box(18, 19, 12, 12, 0, 6, 15); // the loose strap
  }),
  // a wall fan 0.7 m across that has stopped: the housing, the grille, three blades standing still, one bent, a rag caught
  // in it. On a wall (z about 0.45)
  fanStopped: m64(21, 5, 21, k => {
    for (let z = 0; z < 21; z++)
      for (let x = 0; x < 21; x++) {
        const dx = x - 10,
          dz = z - 10,
          d = Math.hypot(dx, dz),
          a = Math.atan2(dz, dx);
        if (d > 10.5) continue;
        if (d > 8.5) k.box(x, x, 0, 3, z, z, 14);
        else {
          k.box(x, x, 0, 0, z, z, 0);
          for (let j = 0; j < 3; j++) {
            const off = Math.abs(((a - 0.4 - (j * 2 * Math.PI) / 3 + 9 * Math.PI) % (2 * Math.PI)) - Math.PI);
            if (d > 2 && d < (j === 1 ? 5.5 : 7.8) && off < 0.32) k.box(x, x, j === 1 ? 3 : 2, j === 1 ? 3 : 2, z, z, 13);
          }
          if (d < 2.2) k.box(x, x, 0, 3, z, z, 15);
          if (z % 4 === 1) k.box(x, x, 4, 4, z, z, 15); // the grille
        }
      }
    k.box(13, 15, 4, 4, 14, 17, 7); // a rag caught in the grille
  }),
  // cargo dumped and never moved: a crate on its side with another slewed on top, one tipped against it with its lid on
  // the deck and its packs spilled out; 1.4 x 1.0 x 0.9 m
  crateDump: m64(42, 30, 27, k => {
    k.bev(1, 19, 3, 21, 0, 17, 14, 1);
    k.box(1, 19, 3, 21, 8, 9, 15);
    k.box(6, 12, 21, 21, 11, 14, 4); // a stencil
    for (const [x, y] of [
      [1, 21],
      [19, 21],
    ])
      k.box(x - (x > 1 ? 1 : 0), x + (x > 1 ? 0 : 1), y, y, 0, 17, 15); // its corner posts
    k.box(1, 19, 21, 21, 16, 17, 15);
    k.box(1, 19, 21, 21, 0, 1, 15);
    k.bev(4, 15, 7, 17, 18, 26, 15, 1);
    for (let z = 0; z <= 17; z++) {
      const o = (z * 0.45) | 0;
      k.box(21 + o, 32 + o, 9, 23, z, z, z % 8 === 0 || z === 17 ? 15 : 14);
      k.box(21 + o, 22 + o, 23, 23, z, z, 15); // its edges
      k.box(31 + o, 32 + o, 23, 23, z, z, 15);
    }
    k.box(24, 40, 1, 6, 0, 1, 14); // its lid
    k.box(30, 33, 24, 27, 0, 2, 13); // spilled packs
    k.box(20, 23, 25, 28, 0, 3, 7);
    k.box(35, 37, 20, 22, 0, 1, 12);
    k.ell(38.5, 26.5, 1.4, 1.4, 0, 3, 13);
  }),
  // a heap of rubbish in a corner: bags, a crushed can, wrappers; you can push through it. 0.9 x 0.7 m
  trashPile: m64(27, 21, 14, k => {
    k.ball(8, 10, 5, 7, 6, 5, 15);
    k.ball(18, 8, 4, 6, 5, 4.5, 0);
    k.ball(13, 15, 3, 5, 4, 3, 8);
    k.ell(23, 16, 1.2, 1.2, 0, 3, 13);
    k.box(3, 6, 17, 18, 0, 0, 12);
    k.box(20, 22, 3, 4, 0, 0, 2);
    k.box(10, 11, 18, 20, 0, 0, 4);
  }),
  // a tarp thrown over a stack of cargo and tied down: sagging, folds, two ropes over it; 1.3 x 1.0 x 0.9 m
  tarp: m64(38, 30, 28, k => {
    for (let y = 0; y < 30; y++)
      for (let x = 0; x < 38; x++) {
        const d = Math.hypot(Math.max(0, Math.abs(x - 18.5) - 12), Math.max(0, Math.abs(y - 14.5) - 8));
        if (d > 6) continue;
        const top = Math.round(
          d > 0 ? 25 * (1 - d / 6) ** 0.45 : 25 + Math.sin(x * 0.5 + y * 0.3) - (x > 14 && x < 23 ? 1.5 : 0),
        );
        k.box(x, x, y, y, 0, top, Math.sin(x * 0.7 + y * 0.2) > 0.7 ? 8 : 7);
        k.box(x, x, y, y, 0, 0, 15); // the hem
        if (x === 10 || x === 27) k.box(x, x, y, y, top + 1, top + 1, 3); // the ropes
      }
  }),
  // a wall screen 0.8 x 0.5 m, dead and cracked from a blow, a sliver of it stuck lit; on a wall (z about 0.55)
  screenCracked: m64(24, 3, 16, k => {
    k.box(0, 23, 0, 2, 0, 15, 15);
    k.box(1, 22, 2, 2, 1, 14, 0);
    k.box(2, 7, 2, 2, 11, 13, 27); // stuck lit
    for (let j = 0; j < 6; j++) {
      const a = j * 1.1 + 0.3;
      for (let r = 1; r < 9; r++) {
        const x = Math.round(15 + Math.cos(a) * r),
          z = Math.round(7 + Math.sin(a) * r * 0.8);
        if (x > 0 && x < 23 && z > 0 && z < 15) k.box(x, x, 2, 2, z, z, 13);
      }
    }
  }),
  // a bucket put under a leak, half full of water; 0.35 m. Pair it with a `drip` fx over it
  bucketLeak: m64(11, 11, 12, k => {
    k.ring(5.5, 5.5, 4.2, 5.4, 0, 10, 7);
    k.ell(5.5, 5.5, 5, 5, 0, 0, 7);
    k.ell(5.5, 5.5, 4.2, 4.2, 6, 6, 8); // the water
    k.box(4, 4, 4, 4, 6, 6, 10);
    k.box(0, 10, 5, 5, 11, 11, 13); // the handle
  }),
  // two pipes one cell long (like pipeRun), the lower one leaking under a rag bound on with tape, rust round it; high on
  // a wall (z about 0.85). Pair it with a `drip` fx under the rag and a `stain` or `rust` grime on the wall below
  pipeRag: m64(64, 9, 13, k => {
    k.cylX(4.5, 9.5, 2.5, 0, 63, 14);
    k.cylX(4.5, 3.5, 3, 0, 63, 13);
    k.paint(28, 48, 0, 8, 0, 7, (x, y, z) => (hsh(x, z, 47) < 0.3 ? 2 : undefined)); // rust
    k.cylX(4.5, 3.5, 4, 34, 41, 12); // the rag
    for (const x of [34, 41]) k.cylX(4.5, 3.5, 4.2, x, x, 15); // tape
  }),
  // a tube lamp hanging by one chain, the other gone: tilted down, dead. Hang it from the ceiling (z about 0.95 in a 1.2
  // high room; its top is the mount); a lamp with `dead: true` and `hang: true` at the same spot leaves no ceiling lamp
  lampHang: m64(36, 6, 24, k => {
    k.box(4, 8, 1, 5, 22, 23, 15); // the mount
    k.box(6, 6, 3, 3, 14, 21, 14); // its chain
    k.box(29, 31, 1, 5, 22, 23, 15);
    k.box(30, 30, 3, 3, 19, 21, 14); // the broken chain's stub
    for (let i = 0; i <= 26; i++) {
      const x = 6 + i,
        z = Math.round(13 - i * 0.42);
      k.box(x - 1, x, 1, 5, z - 1, z + 1, 14);
      k.box(x - 1, x, 2, 4, z - 2, z - 2, 13); // the dead tube
    }
  }),
});
for (const m of ["cableHang", "ductDent", "fanStopped", "screenCracked", "pipeRag", "lampHang", "panelOpen"])
  Object.assign(PROP_M[m], { thru: true, noShadow: true });
PROP_M.trashPile.step = true;
// cables come off a roof truss, for a tall hall (thru; 1.5 x 0.1 x 1.1 cells; its top is the truss's foot): two loops sagging
// between their clamps, one parted and hanging with a bare end. Thick enough to read from the floor far below
PROP_M.trussCable = Object.assign(
  model(48, 3, 36, k => {
    for (const x of [1, 30, 46]) k.box(x - 1, x + 1, 0, 2, 33, 35, 15);
    sagLine(k, [1, 0, 34], [30, 0, 34], 10, 0);
    sagLine(k, [1, 2, 34], [46, 2, 34], 17, 15);
    sagLine(k, [30, 1, 34], [37, 1, 16], 2, 0); // the parted one
    sagLine(k, [37, 1, 16], [36, 1, 3], 0, 0);
    k.box(36, 36, 1, 1, 1, 2, 3);
  }),
  { thru: true, noShadow: true },
);

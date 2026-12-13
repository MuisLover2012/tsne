// ===== the Holdfast's berths: furniture, fittings and wall textures for the intro's cells and its lift =====
// New models in PROP_M (04-surfaces) and wall looks in WV / WTEX, made with the same kit. The prop sizes are in voxels at
// 1/32 of a cell unless a model says 64. Colours are the 16 of PAL; 16 and over glow (19 amber, 20 warm yellow, 18 red).
// Walls: WV.berth (the plain walls of the row), WTEX.K (a closed cell door in the row wall), WTEX.L (brushed steel of the
// lift), WTEX.P (the lift's control panel). A level picks them with its `tiles` (content/README.md).

// a bunk: a steel frame, a thin mattress with a rolled blanket and a pillow. c: the blanket's colour
const bunkModel = c =>
  model(50, 26, 15, k => {
    for (const x of [1, 47]) for (const y of [1, 23]) k.box(x, x + 1, y, y + 1, 0, 9, 15);
    k.box(0, 49, 0, 25, 9, 9, 14); // the frame
    k.box(0, 49, 0, 0, 10, 12, 15); // the head rail
    k.box(49, 49, 0, 25, 10, 14, 15); // the foot board
    k.box(1, 47, 1, 24, 10, 11, 13); // the mattress
    k.box(2, 46, 2, 23, 12, 12, 13);
    k.box(10, 46, 2, 23, 13, 13, c); // the blanket, thrown back on one side
    k.box(24, 46, 12, 23, 14, 14, c);
    k.box(2, 9, 4, 20, 13, 14, 12); // a flat grey pillow
    k.box(11, 12, 3, 22, 13, 13, 0);
  });
// a bucket: a dented tin pail with a skim of dark water in it
const bucketModel = k => {
  k.cyl(5, 5, z => 4 + z * 0.08, 0, 8, 14);
  k.ring(5, 5, 4.4, 5, 8, 8, 13);
  k.cyl(5, 5, 4, 7, 7, 8);
  k.box(0, 1, 4, 5, 6, 8, 15); // a handle
};
Object.assign(PROP_M, {
  bunk: bunkModel(7),
  bunkB: bunkModel(14),
  bunkC: bunkModel(2),
  // a steel toilet: a pan on a pedestal with a cistern behind it
  toilet: model(14, 16, 22, k => {
    k.bev(3, 10, 0, 4, 0, 20, 13, 1); // the cistern against the wall
    k.box(3, 10, 4, 4, 19, 20, 14);
    k.box(5, 8, 0, 0, 14, 15, 15);
    k.ell(6.5, 10, 5, 5.5, 0, 9, 13);
    k.ell(6.5, 10, 4, 4.5, 9, 10, 14);
    k.ell(6.5, 10, 3, 3.5, 7, 10, 0);
    k.box(4, 9, 7, 13, 11, 11, 15); // the seat
  }),
  // a wall basin on a bracket with a single tap and a drain
  basin: model(18, 12, 20, k => {
    k.bev(1, 16, 0, 11, 9, 14, 13, 1);
    k.box(3, 14, 2, 10, 13, 14, 0);
    k.box(8, 9, 1, 3, 15, 19, 14);
    k.box(8, 9, 3, 6, 18, 19, 13);
    k.box(8, 9, 6, 6, 9, 9, 15);
    k.box(2, 3, 11, 11, 4, 12, 15);
    k.box(14, 15, 11, 11, 4, 12, 15);
  }),
  bucket: model(10, 10, 9, bucketModel),
  // a small steel table and a rolled-edge plate on it
  tableS: model(24, 20, 16, k => {
    for (const [x, y] of [
      [1, 1],
      [21, 1],
      [1, 17],
      [21, 17],
    ])
      k.box(x, x + 1, y, y + 1, 0, 12, 15);
    k.bev(0, 23, 0, 19, 13, 15, 14, 1);
    k.box(1, 22, 1, 18, 15, 15, 13);
    k.box(4, 8, 6, 10, 16, 16, 12); // a bowl's rim
    k.box(5, 7, 7, 9, 16, 16, 0);
    k.box(15, 19, 4, 5, 16, 18, 3); // a tin
  }),
  // a small amber lamp in a cage, fixed to a wall (place it with z about 0.5): the warm point by every door
  doorlamp: model(10, 6, 12, k => {
    k.box(2, 7, 0, 1, 0, 11, 15); // the plate
    k.box(3, 6, 2, 3, 3, 8, 20); // the bulb
    k.box(4, 5, 3, 3, 5, 6, 12);
    for (const x of [2, 7]) k.box(x, x, 2, 4, 2, 9, 14); // a cage round it
    k.box(2, 7, 4, 4, 2, 2, 14);
    k.box(2, 7, 4, 4, 9, 9, 14);
  }),
  // a lamp strip, glowing, for a lift ceiling or wall (place it flat on a wall)
  strip: model(32, 4, 4, k => {
    k.bev(0, 31, 0, 3, 0, 3, 15, 1);
    k.box(2, 29, 3, 3, 1, 2, 20);
    for (let x = 4; x < 30; x += 8) k.box(x, x, 3, 3, 0, 3, 14);
  }),
  // the lift's control panel: a steel plate with a few big buttons that glow, a small screen and a key slot
  liftpanel: model(16, 5, 26, k => {
    k.bev(0, 15, 0, 4, 0, 25, 14, 1);
    k.box(1, 14, 4, 4, 1, 24, 15);
    k.box(3, 12, 4, 4, 16, 22, 0);
    k.box(4, 8, 4, 4, 18, 20, 21);
    k.box(10, 11, 4, 4, 18, 20, 19);
    for (const [x, z, c] of [
      [4, 12, 20],
      [10, 12, 19],
      [4, 7, 20],
      [10, 7, 20],
    ])
      k.box(x, x + 2, 4, 4, z, z + 2, c);
    k.box(6, 9, 4, 4, 3, 4, 0);
    k.box(7, 8, 3, 3, 3, 4, 13);
  }),
  // a hand rail along a wall, on three brackets
  rail: model(32, 4, 6, k => {
    for (const x of [3, 15, 28]) k.box(x, x + 1, 0, 3, 0, 5, 15);
    k.box(0, 31, 3, 3, 3, 5, 13);
    k.box(0, 31, 2, 2, 3, 5, 14);
  }),
  // a pipe along a wall with a flange at each end and a valve wheel on top of a joint
  pipeH: model(32, 6, 8, k => {
    k.box(0, 31, 0, 1, 1, 6, 15);
    k.cylX(3.5, 3.5, 2.6, 0, 31, 14);
    for (const x of [0, 15, 31]) k.cylX(3.5, 3.5, 3.3, x, Math.min(31, x + 1), 13);
    k.box(15, 16, 3, 3, 6, 7, 2);
    k.ring(15.5, 3.5, 2, 2.8, 7, 7, 2);
  }),
  // a pipe junction with a hand wheel; steam can be let out of its seam (see the level's fx)
  pipeJoint: model(14, 10, 30, k => {
    k.box(5, 8, 0, 1, 0, 29, 15);
    k.cyl(7, 4, 3, 0, 29, 14);
    for (const z of [5, 14, 22]) k.cyl(7, 4, 3.8, z, z + 1, 13);
    k.cyl(7, 4, 1, 22, 27, 15);
    k.ring(7, 4, 3, 4.4, 28, 28, 2);
    k.box(7, 7, 4, 4, 25, 28, 2);
  }),
  // a cable torn out of the ceiling, hanging, its end bare
  cable: model(8, 8, 28, k => {
    k.box(3, 3, 3, 3, 4, 27, 0);
    k.box(4, 4, 3, 3, 6, 21, 15);
    k.box(2, 2, 3, 3, 8, 11, 0);
    k.box(3, 4, 3, 3, 2, 3, 19);
    k.box(3, 3, 3, 3, 1, 1, 20);
    k.box(1, 6, 2, 4, 26, 27, 15);
  }),
  // scraps on the floor: a flattened tin, a rag, a ration wrapper, a split cell
  scrap: model(20, 14, 5, k => {
    k.box(2, 6, 3, 6, 0, 1, 14);
    k.box(3, 5, 4, 5, 2, 2, 13);
    k.box(9, 16, 2, 7, 0, 0, 2);
    k.box(10, 14, 3, 6, 1, 1, 15);
    k.box(5, 12, 8, 11, 0, 1, 7);
    k.box(14, 17, 9, 12, 0, 2, 3);
    k.box(15, 16, 10, 11, 3, 3, 19);
  }),
  // a stack of five power cells, tied with a band, the way Hob counts them out
  cells: model(
    9,
    6,
    7,
    k => {
      for (let z = 0; z < 5; z++) {
        k.bev(0, 8, 0, 5, z + 1, z + 1, z & 1 ? 14 : 13, 1);
        k.box(1, 7, 5, 5, z + 1, z + 1, 20);
      }
      k.box(0, 8, 0, 5, 0, 0, 15);
      k.box(4, 4, 0, 5, 0, 6, 15); // the band round them
      k.box(5, 5, 5, 5, 3, 5, 2);
    },
    64,
  ),
  // a ration brick and a charge pack, for two people to trade
  brick: model(
    8,
    5,
    4,
    k => {
      k.bev(0, 7, 0, 4, 0, 3, 3, 1);
      k.box(2, 5, 4, 4, 1, 2, 4);
    },
    64,
  ),
  pack: model(
    8,
    5,
    4,
    k => {
      k.bev(0, 7, 0, 4, 0, 3, 15, 1);
      k.box(1, 3, 4, 4, 1, 2, 20);
      k.box(5, 6, 4, 4, 1, 2, 19);
    },
    64,
  ),
  // a straw broom leaned on or held
  broom: model(8, 8, 36, k => {
    k.box(3, 4, 3, 4, 8, 35, 2);
    k.box(1, 6, 1, 6, 0, 8, 3);
    k.box(2, 5, 2, 5, 0, 1, 4);
  }),
});
for (const m of ["doorlamp", "strip", "liftpanel", "rail", "pipeH", "pipeJoint", "cable", "scrap", "basin", "bucket"])
  PROP_M[m].noShadow = true;

// ---- walls ----
// a closed cell door in the row wall: a heavy steel leaf in a riveted frame, a slit with a dull light behind it, a lock plate
// and a block of stencilled marks in no real script
WTEX.K = wall(
  (x, y) => {
    if (x >= 5 && x <= 26 && y >= 4) {
      if (x === 5 || x === 26) return [0, 0];
      if (x === 6 || x === 25) return [15, 0.3];
      if (y === 4) return [0, 0];
      if (x >= 10 && x <= 21 && y >= 7 && y <= 8) return [y === 7 ? 0 : 8, 0]; // the slit
      if (x >= 22 && x <= 23 && y >= 15 && y <= 18) return [12, 0.1]; // the lock plate
      if (x === 23 && y === 16) return [18, 0];
      if (y >= 11 && y <= 13 && x >= 9 && x <= 20 && ((x * 5 + y) & 3) < 2) return [4, -0.1]; // stencil
      return [14, -0.15 + ((y - 4) / 23) * 0.4 + (x === 7 ? -0.1 : 0)];
    }
    return plates(x, y);
  },
  { k: 51, dirt: 1.1, rv: 1 },
);
// the lift's brushed steel: long pale streaks, seams every half cell, a dent or two
WTEX.L = wall(
  (x, y) => {
    if (x === 0 || x === 31) return [0, 0];
    if (x === 15 || x === 16) return [15, x === 15 ? -0.2 : 0.25];
    const st = hsh(0, y, 61) * 0.5 - 0.2 + hsh(x >> 3, y, 62) * 0.15;
    return [13, st + (y > 14 ? 0.1 : 0)];
  },
  { k: 52, trim: 14, dirt: 0.5, grain: 0.35 },
);
// the lift's control panel set in brushed steel: a screen, four big buttons, glowing
WTEX.P = wall(
  (x, y) => {
    if (x >= 9 && x <= 22 && y >= 5 && y <= 24) {
      if (x === 9 || y === 5) return [0, 0];
      if (x === 22 || y === 24) return [15, 0];
      if (x >= 11 && x <= 20 && y >= 7 && y <= 11) return (x + y) & 1 ? [27, 0] : [21, 0]; // the screen
      for (const [bx, by, c] of [
        [11, 14, 20],
        [17, 14, 19],
        [11, 19, 20],
        [17, 19, 20],
      ])
        if (x >= bx && x <= bx + 2 && y >= by && y <= by + 2) return [c, 0];
      return [14, 0.05];
    }
    if (x === 15 || x === 16) return [15, 0.2];
    return [13, hsh(0, y, 61) * 0.4 - 0.2];
  },
  { k: 53, trim: 14, dirt: 0.4 },
);
// the plain walls of the row: cold riveted plate, pipe runs, a conduit, a dull vent, dirtier than a deck's
WV.berth = [
  wall(plates, { k: 54, dirt: 1.2, rv: 1, streak: 1 }),
  wall(conduit, { k: 55, dirt: 1.2 }),
  wall(ribs, { k: 56, dirt: 1.2 }),
  wall(pipes, { k: 57, dirt: 1.2 }),
  wall(plates, { k: 58, dirt: 1.4, rv: 1 }),
  wall(vent, { k: 59, dirt: 1.2 }),
];

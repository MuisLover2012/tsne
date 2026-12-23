// ===== ship interior props: the lived-in, worn-out kit of a small working ship (Runner Seven, content/levels/runner.js) =====
// Real scale like js/04e-interior.js: 64 voxels to a cell (1 cell = 2.2 m, `M(m)` metres to voxels). x runs across, y front
// to back (the FRONT is y = Y-1), z up. Cargo racks, a bunk built into the wall with a small screen, cream cabinets, yellow
// machinery, a work desk's screens and holo plant, a potted plant, floor clutter and a fat pipe down the wall. The list and
// the sizes: content/README.md, "Ship props".

// a small seeded random, so a model built twice comes out the same
const shipRnd = seed => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

// a cargo rack 2.1 m high: steel posts, yellow shelf beams, crates strapped down on three shelves (seed: which crates)
function cargoRackModel(seed) {
  const r = shipRnd(seed);
  return m64(64, 26, 62, k => {
    for (const x of [0, 61]) for (const y of [0, 23]) k.box(x, x + 2, y, y + 2, 0, 61, 14); // the posts
    for (const x of [0, 61]) k.box(x, x + 2, 0, 25, 60, 61, 14);
    for (const z of [3, 22, 41]) {
      k.box(0, 63, 0, 25, z, z + 1, 15); // a shelf of steel mesh
      k.box(0, 63, 23, 25, z - 1, z + 1, 4); // the yellow beam along its front
      k.paint(0, 63, 25, 25, z - 1, z - 1, DK[1][4]);
      // crates side by side, each its own size and colour, a strap over them
      for (let x = 3; x < 58; ) {
        const w = 13 + Math.floor(r() * 12),
          h = 9 + Math.floor(r() * (z === 41 ? 9 : 8)),
          d = 14 + Math.floor(r() * 7),
          c = [13, 14, 3, 13, 15][Math.floor(r() * 5)];
        if (x + w > 60) break;
        if (r() < 0.82) {
          k.bev(x, x + w, 22 - d, 22, z + 2, z + 1 + h, c, 1);
          k.paint(x + 1, x + w - 1, 22, 22, z + 2 + (h >> 1), z + 2 + (h >> 1), DK[1][c]); // a lid seam
          k.box(x + 2, x + 5, 23, 23, z + h - 2, z + h - 1, c === 3 ? 12 : 4); // a stencil tag
        }
        x += w + 2;
      }
      k.box(1, 62, 23, 23, z + 6, z + 6, 0); // the strap
    }
    k.paint(0, 63, 0, 25, 0, 2, 15); // the feet, dirty
  });
}

// a bunk built into the wall: drawers under it, a thin mattress, rumpled sheets thrown back, a pillow, a small screen glowing
// at its head (on the left as you face it), a shelf over it with odds and ends; 2.0 x 1.0 m, 1.4 m to the shelf
function shipBunkModel(seed) {
  const r = shipRnd(seed);
  return m64(60, 30, 44, k => {
    k.box(0, 59, 0, 29, 0, 11, 15); // the base
    for (const x of [1, 30]) {
      k.box(x, x + 28, 29, 29, 1, 10, 13); // two drawers, cream, grimy at the foot
      k.paint(x, x + 28, 29, 29, 1, 2, 14);
      k.box(x + 10, x + 18, 29, 29, 8, 8, 0); // the pull
    }
    k.box(0, 59, 0, 29, 12, 12, 14);
    k.bev(1, 58, 1, 28, 13, 16, 14, 1); // the mattress
    // the sheets: a rumpled pale heap over the foot two thirds, falling over the front edge
    for (let x = 16; x <= 57; x++)
      for (let y = 2; y <= 28; y++) {
        const w = 1.3 * Math.sin(x * 0.21 + y * 0.12) + 1.1 * Math.sin(y * 0.3 - x * 0.09 + 1) + 0.4 * Math.sin(x * 0.6),
          h = 18 + Math.round(1.2 + w);
        k.box(x, x, y, y, 17, h, w > 0.6 ? 12 : w > -0.8 ? 13 : 14); // folds catch the light, hollows sink
      }
    k.box(18, 52, 29, 29, 9, 17, 12); // hanging over the edge
    for (let x = 20; x <= 50; x += 6) k.box(x, x + 2, 29, 29, 6, 8, 12);
    k.bev(3, 14, 8, 26, 17, 20, 10, 2); // the pillow, pale blue
    // the small screen on the mattress at the head, a cable to the wall
    k.bev(2, 15, 0, 9, 17, 29, 15, 1);
    k.box(3, 14, 9, 9, 19, 27, 26);
    for (const z of [20, 22, 24, 26]) k.box(3, 14, 9, 9, z, z, 27); // scan lines
    k.box(7, 10, 9, 9, 21, 25, 12); // a figure on it
    k.box(16, 16, 2, 3, 13, 17, 0);
    // the shelf over the head end: a box, a cup, a book lying flat
    k.box(0, 30, 0, 7, 40, 41, 14);
    k.box(2, 9, 1, 6, 42, 47, 13);
    k.cyl(14, 4, 2, 42, 45, 12);
    k.box(19, 28, 1, 6, 42, 43, 1);
  });
}

// cream wall cabinets 1.9 m high: drawers below, two doors above, worn paint at the foot and handles, a box and a cup on top
const shipCabinet = m64(56, 18, 66, k => {
  k.box(0, 55, 0, 17, 0, 1, 15);
  k.box(0, 55, 0, 16, 2, 55, 13);
  k.paint(0, 55, 16, 16, 2, 7, 14); // scuffed at the foot
  for (const z of [10, 19]) k.box(1, 54, 17, 17, z, z, 15); // drawer lines
  for (const z of [6, 15, 24]) k.box(24, 31, 17, 17, z, z, 0);
  k.box(1, 54, 17, 17, 28, 28, 15);
  k.box(27, 28, 17, 17, 29, 54, 15); // two doors
  for (const x of [23, 32]) k.box(x, x, 17, 17, 38, 44, 0);
  k.paint(20, 35, 16, 16, 36, 46, 14); // greasy round the handles
  k.box(0, 55, 0, 17, 56, 57, 12); // the top
  k.bev(4, 21, 2, 13, 58, 65, 14, 1); // a box on top
  k.cyl(44, 9, 2.5, 58, 62, 12); // a cup
});

// a potted plant to stand on a table (thru, z on its top): a small dark pot, a fist of green leaves
const shipPlant = m64(10, 10, 16, k => {
  k.cyl(5, 5, 3, 0, 4, 15);
  k.ring(5, 5, 2.4, 3.4, 4, 4, 14);
  for (const [x, y, z, s] of [
    [5, 5, 8, 3],
    [3, 4, 10, 2],
    [7, 6, 11, 2],
    [5, 7, 13, 1.6],
    [4, 6, 6, 2],
  ])
    k.ball(x, y, z, s, s, s, z > 9 ? 5 : 6);
});

// yellow machinery against a wall, 2.1 m: a big housing with a hatch and gauges, two pistons in their sleeves, pipes
// along the top and down the side, a hazard band at the foot; `tank` lays a fat pressure tank on its frame instead
function machineModel(tank) {
  return m64(64, 30, 62, k => {
    k.box(0, 63, 0, 29, 0, 3, 15); // the plinth
    for (let x = 0; x < 64; x++) k.box(x, x, 29, 29, 0, 3, (x >> 2) & 1 ? 4 : 0); // its hazard band
    if (tank) {
      k.cylX(15, 22, 13, 2, 61, 14);
      for (const x of [8, 30, 52]) k.cylX(15, 22, 14, x, x + 2, 4); // the straps
      k.box(4, 59, 0, 29, 4, 9, 4); // the cradle
      k.cylX(15, 22, 13.5, 0, 1, 15);
      k.box(28, 35, 28, 29, 24, 30, 15); // a gauge, amber
      k.box(30, 33, 29, 29, 26, 28, 19);
    } else {
      k.bev(2, 37, 2, 27, 4, 44, 4, 2); // the housing
      k.box(6, 33, 27, 27, 10, 38, DK[1][4]); // its hatch
      k.box(7, 32, 28, 28, 11, 37, 4);
      for (let z = 14; z <= 34; z += 3) k.box(10, 29, 28, 28, z, z, DK[1][4]); // vents
      k.box(28, 31, 28, 28, 40, 42, 19); // a lit gauge
      k.box(10, 13, 28, 28, 40, 42, 21);
      for (const x of [44, 55]) {
        k.cyl(x, 16, 4, 4, 30, 15); // the sleeve
        k.cyl(x, 16, 2, 30, 52, 13); // the rod, bright
        k.cyl(x, 16, 4.5, 52, 56, 4); // its yoke
      }
      k.box(40, 59, 12, 20, 54, 57, 4); // the yoke's beam
    }
    k.cylX(5, 58, 3, 0, 63, 14); // pipes along the top
    k.cylX(10, 54, 2, 0, 63, 15);
    for (const x of [12, 40]) k.cylX(5, 58, 3.6, x, x + 1, 15); // their joints
    k.cyl(61, 5, 2.5, 4, 58, 14); // and one down the side
    k.paint(0, 63, 0, 29, 4, 8, 15); // oily at the foot
  });
}

// two small screens on an arm for a work desk (thru, z on the desk top): charts and a ship's schematic glowing blue
const deskScreens = m64(30, 10, 16, k => {
  k.box(13, 16, 4, 6, 0, 1, 15);
  k.box(14, 15, 5, 5, 2, 5, 14);
  for (const [x0, x1] of [
    [0, 13],
    [16, 29],
  ]) {
    k.box(x0, x1, 3, 5, 5, 15, 15);
    for (let z = 6; z <= 14; z++)
      for (let x = x0 + 1; x < x1; x++) k.box(x, x, 6, 6, z, z, (x * 5 + z * 3) % 9 < 2 ? 27 : z % 3 ? 26 : 9);
  }
});

// a holo plant on its projector disc (thru, z on a desk): a soft green glowing plant over a dark base
const holoPlant = m64(12, 12, 18, k => {
  k.cyl(6, 6, 4, 0, 1, 15);
  k.ring(6, 6, 3, 4, 2, 2, 21);
  for (let z = 3; z <= 17; z++)
    for (let a = 0; a < 6; a++) {
      const t = a + z * 0.7,
        d = (z < 8 ? 0.6 : 1.6) * Math.min(1, (z - 2) / 6) * (z > 14 ? (18 - z) / 3 : 1) * 2.5;
      if ((a + z) % 2)
        k.box(
          Math.round(6 + Math.cos(t) * d),
          Math.round(6 + Math.cos(t) * d),
          Math.round(6 + Math.sin(t) * d),
          Math.round(6 + Math.sin(t) * d),
          z,
          z,
          21,
        );
    }
});

// clutter left on the floor (thru): a heap of clothes, a cable coil, a can on its side, a book
const floorClutter = m64(40, 30, 7, k => {
  k.ball(10, 12, 2, 9, 7, 3, 9); // a jacket in a heap
  k.ball(14, 9, 3, 5, 4, 3, 8);
  k.ball(8, 17, 2, 6, 4, 2, 1); // a shirt
  k.ring(28, 10, 4, 6, 0, 1, 0); // the cable coil
  k.ring(28, 10, 2.5, 3.5, 0, 1, 15);
  k.box(28, 38, 10, 10, 0, 0, 0);
  k.cylX(24, 2, 2, 30, 35, 13); // a can on its side
  k.box(18, 25, 21, 27, 0, 1, 7); // a book
  k.box(19, 24, 22, 26, 2, 2, 12);
});

// a fat pipe coming down the wall from the ceiling and bending into the deck (thru), a flange and a valve wheel on it
const pipeRiser = m64(16, 18, 70, k => {
  k.cyl(8, 6, 5, 9, 69, 14);
  k.cylY(8, 6, 5, 0, 17, 14); // the bend into the deck
  k.ball(8, 6, 7, 5, 5, 5, 14);
  for (const z of [24, 52]) k.cyl(8, 6, 6.5, z, z + 2, 15); // flanges
  k.paint(0, 15, 0, 17, 22, 28, 15);
  k.ring(8, 12, 3, 4, 38, 38, 2); // the valve wheel, red
  k.box(8, 8, 9, 12, 38, 38, 15);
});

// a padded hull wall, one cell long, for a narrow ship (thru: the cell's wall already blocks): a flat padded panel to
// shoulder height, then a cove that curves out into the ceiling, a frame rib at each end and a dim lit strip in the bend.
// It makes a plain room's walls and corners read as a ship's: lined, curved where wall meets ceiling, ribbed every cell
const hullPad = m64(64, 20, 64, k => {
  const depth = z => (z < 40 ? 4 : Math.round(4 + 15 * ((z - 40) / 23) ** 2)); // how far it stands off the wall at height z
  for (let z = 0; z < 64; z++) k.box(2, 61, 0, depth(z), z, z, 14);
  for (let z = 6; z < 38; z += 8) k.paint(2, 61, 4, 4, z, z, DK[1][14]); // the padding's quilted seams
  for (const x of [20, 42]) k.paint(x, x, 4, 4, 4, 38, DK[1][14]);
  k.box(2, 61, 0, 6, 0, 3, 15); // the kick plate
  for (let x = 2; x < 61; x++) if (x % 6 < 4) k.box(x, x, 0, depth(41) + 1, 41, 41, 19); // the dim strip in the bend, in short bars
  for (const x of [0, 62]) for (let z = 0; z < 64; z++) k.box(x, x + 1, 0, depth(z) + 1, z, z, 15); // the frame ribs
});

// a low bulkhead in the cockpit, waist high: a plate wall with a pale cap and a worn hazard band, cover to crouch behind
const lowBulk = m64(58, 10, 30, k => {
  k.box(0, 57, 1, 8, 0, 27, 14);
  k.box(0, 57, 0, 9, 28, 29, 13); // the cap
  for (let x = 0; x < 58; x += 8) k.box(x, x + 3, 0, 0, 22, 25, x % 16 ? 15 : 19); // the hazard band, worn
  for (const x of [2, 55]) k.box(x, x + 1, 0, 9, 0, 27, 15); // the end posts
});

// a low locker that fills the hull's shoulder beside the helm, under the glass: 2.2 m long, sill high (0.36 cell), a pale worn cap to lean on.
// `kind`: "drawers" (three flat drawers, straps, a rail), "breaker" (an open panel of breakers and lamps) or "med" (a red lid with a pale bar)
function sillModel(kind) {
  return m64(64, 29, 23, k => {
    k.box(0, 63, 0, 27, 0, 20, 14);
    k.box(0, 63, 0, 28, 21, 22, 13); // the cap
    for (let x = 0; x < 64; x += 5) k.paint(x, x + 1, 27, 28, 22, 22, 12); // worn bright by elbows
    k.box(0, 63, 0, 26, 0, 1, 15);
    for (const x of [0, 62]) k.box(x, x + 1, 28, 28, 0, 20, 15);
    if (kind === "drawers")
      for (const x of [3, 23, 43]) {
        k.box(x, x + 17, 28, 28, 4, 17, 15);
        k.box(x + 1, x + 16, 28, 28, 5, 16, x === 23 ? 7 : 14);
        k.box(x + 6, x + 11, 28, 28, 13, 13, 0);
        k.box(x + 2, x + 3, 28, 28, 14, 15, 4);
      }
    if (kind === "breaker") {
      k.box(3, 60, 28, 28, 3, 18, 15);
      k.box(5, 58, 27, 28, 4, 17, 0);
      for (let x = 7; x < 56; x += 4)
        for (const z of [6, 12]) {
          k.box(x, x + 1, 27, 28, z, z + 3, (x * 3 + z) % 11 < 2 ? 3 : 13);
          k.box(x, x, 28, 28, z - 1, z - 1, (x * 7 + z) % 13 < 3 ? 18 : 22);
        }
      k.box(10, 24, 28, 28, 17, 18, 4);
    }
    if (kind === "med") {
      k.bev(5, 40, 26, 28, 4, 18, 2, 1);
      k.box(19, 26, 28, 28, 9, 13, 12);
      k.box(11, 34, 28, 28, 17, 17, 13);
      k.box(46, 58, 28, 28, 5, 16, 15);
      for (let z = 6; z < 16; z += 3) k.box(47, 57, 28, 28, z, z, 0);
    }
  });
}

// a narrow steel locker with a louvre, 1.4 m: it stands under the bridge
const shipLocker = m64(26, 18, 42, k => {
  k.box(0, 25, 0, 16, 0, 41, 14);
  k.box(1, 24, 17, 17, 2, 40, 13);
  for (const z of [32, 34, 36]) k.box(5, 20, 17, 17, z, z, 0);
  k.box(20, 21, 17, 17, 18, 23, 0);
  k.box(4, 12, 17, 17, 25, 28, 4);
  k.paint(1, 24, 17, 17, 2, 7, 15);
});

Object.assign(PROP_M, {
  sillLocker: sillModel("drawers"),
  sillBreaker: sillModel("breaker"),
  sillMed: sillModel("med"),
  shipLocker,
  lowBulk,
  hullPad,
  cargoRack: cargoRackModel(41),
  cargoRackB: cargoRackModel(907),
  shipBunk: shipBunkModel(7),
  shipCabinet,
  shipPlant,
  machineYel: machineModel(false),
  machineTank: machineModel(true),
  deskScreens,
  holoPlant,
  floorClutter,
  pipeRiser,
});
for (const m of ["hullPad", "shipPlant", "deskScreens", "holoPlant", "floorClutter", "pipeRiser"])
  Object.assign(PROP_M[m], { thru: true, noShadow: true });
for (const m of ["cargoRack", "cargoRackB", "shipBunk", "shipCabinet", "shipLocker", "machineYel", "machineTank"])
  PROP_M[m].noVault = true;

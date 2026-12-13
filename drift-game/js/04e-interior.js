// ===== interior props at real scale (1 cell = 2.2 m, a person 0.8 cell; voxels are 1/32 of a cell) =====
// STAND-INS written by the Well's builder so content/levels/well.js and content/lift-car.js have the agreed names; the props
// builder's file replaces this one at the merge. Each is a plain shape of the right size, only added when it is missing.
const STANDIN_PROPS = {
  // a round structural column, 0.5 cell across, one storey high
  column: () => model(16, 16, 40, k => (k.cyl(7.5, 7.5, 7.5, 0, 39, 14), k.ring(7.5, 7.5, 7, 8, 37, 39, 13))),
  // a big hanging ring of lamps, 5 cells across (coarse voxels: 1/16 of a cell), a glowing band under a steel rim
  lampRing: () =>
    model(
      80,
      80,
      6,
      k => {
        k.ring(39.5, 39.5, 36, 40, 2, 5, 14);
        k.ring(39.5, 39.5, 37, 39, 1, 1, 20);
        for (let a = 0; a < 8; a++)
          k.box(39 + 30 * Math.cos(a), 40 + 30 * Math.cos(a), 39 + 30 * Math.sin(a), 40 + 30 * Math.sin(a), 5, 5, 15);
      },
      16,
    ),
  // a market stall: a counter with goods on it, two posts and an awning over head height
  stall: () =>
    model(32, 26, 40, k => {
      k.bev(1, 30, 12, 25, 0, 13, 15, 1);
      k.box(3, 28, 13, 24, 14, 15, 13);
      for (let x = 4; x < 28; x += 5) k.box(x, x + 2, 15, 18, 16, 18, (x * 7) % 3 ? 4 : 10);
      for (const x of [1, 30]) k.box(x, x, 1, 1, 0, 34, 14);
      k.box(0, 31, 0, 25, 35, 36, 2);
      k.box(0, 31, 24, 25, 32, 35, 2);
    }),
  // a two-seat bench: a steel slat seat 0.45 m up and a low back
  bench2: () =>
    model(36, 13, 20, k => {
      for (const x of [2, 32]) k.box(x, x + 1, 1, 11, 0, 5, 15);
      k.box(0, 35, 1, 12, 6, 7, 14);
      k.box(0, 35, 0, 1, 8, 18, 14);
    }),
  // a shop counter, 1.1 m high, the length of a cell
  counterShop: () => model(32, 12, 16, k => (k.bev(0, 31, 0, 11, 0, 15, 15, 1), k.box(0, 31, 0, 11, 15, 15, 13))),
  // a roll shutter half raised over a one-cell opening: the drum and the slat curtain down to waist height
  shutter: () =>
    model(32, 4, 42, k => {
      k.cylX && k.cylX(0, 31, 2, 39, 2, 14);
      for (let z = 22; z < 38; z += 2) k.box(0, 31, 1, 2, z, z, z & 2 ? 13 : 14);
      for (const x of [0, 31]) k.box(x, x, 0, 3, 0, 41, 15);
    }),
  // a lit sign box in the made-up script, a cell wide
  signBox: () =>
    model(30, 3, 9, k => {
      k.box(0, 29, 0, 2, 0, 8, 15);
      for (let x = 3; x < 27; x += 4) k.box(x, x + 2, 2, 2, 2, 6, (x >> 2) & 1 ? 19 : 20);
    }),
  // a dead planter: a tub of dry soil and bare stalks
  planterDead: () =>
    model(16, 16, 22, k => {
      k.bev(0, 15, 0, 15, 0, 9, 15, 1);
      k.box(2, 13, 2, 13, 9, 9, 1);
      for (const [x, y, h] of [
        [5, 6, 20],
        [9, 9, 16],
        [11, 5, 14],
      ])
        k.box(x, x, y, y, 10, h, 1);
    }),
  // a round drain grate set in the floor
  drainGrate: () => model(24, 24, 1, k => (k.cyl(11.5, 11.5, 11, 0, 0, 15), k.cyl(11.5, 11.5, 8, 0, 0, 0))),
  // a stack of crates
  crateStack: () => model(24, 20, 30, k => (k.bev(0, 23, 0, 19, 0, 14, 4, 1), k.bev(3, 20, 2, 17, 15, 28, 10, 1))),
  // shelves with goods, against a wall
  backShelf: () =>
    model(30, 8, 40, k => {
      k.box(0, 29, 0, 7, 0, 0, 15);
      for (const z of [10, 20, 30, 39]) k.box(0, 29, 0, 7, z, z, 14);
      for (let x = 2; x < 28; x += 4) for (const z of [11, 21, 31]) k.box(x, x + 2, 2, 5, z, z + 4, (x + z) % 3 ? 4 : 27);
    }),
  // a notice or numbers board on a wall
  noticeBoard: () =>
    model(28, 2, 18, k => {
      k.box(0, 27, 0, 1, 0, 17, 15);
      for (let x = 3; x < 25; x += 6) k.box(x, x + 3, 1, 1, 9, 14, 20);
    }),
  // the lift's control panel: a steel box with amber buttons
  liftPanel: () => model(8, 3, 14, k => (k.box(0, 7, 0, 2, 0, 13, 15), k.box(2, 5, 2, 2, 4, 10, 19))),
  // a wall handrail
  handrail: () => model(32, 3, 2, k => k.box(0, 31, 1, 2, 0, 1, 13)),
  // a strip lamp
  stripLamp: () => model(30, 2, 2, k => k.box(0, 29, 0, 1, 0, 1, 19)),
  // a puddle of standing water (not in the agreed list: the Well asks for one)
  puddle: () => model(40, 30, 1, k => k.ell(19.5, 14.5, 19, 14, 0, 0, 0), 32, true),
};
for (const [n, f] of Object.entries(STANDIN_PROPS))
  if (!PROP_M[n]) {
    PROP_M[n] = f();
    if (n === "puddle" || n === "drainGrate" || n === "signBox" || n === "lampRing") PROP_M[n].noShadow = true;
  }

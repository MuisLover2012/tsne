// ===== the prop table (PROP_M): every thing a level can place =====
const PROP_M = {
  ...WALLDRESS,
  tram: model(80, 26, 24, k => {
    k.bev(1, 78, 1, 24, 2, 22, 9, 3);
    k.paint(1, 78, 1, 24, 2, 5, 15);
    k.paint(1, 78, 1, 24, 9, 10, 4);
    for (let x = 6; x <= 70; x += 9) k.box(x, x + 6, 24, 24, 12, 19, 26);
    k.box(36, 43, 24, 24, 3, 19, 13);
    k.box(39, 40, 24, 24, 3, 19, 0);
    k.box(30, 50, 10, 16, 23, 23, 15);
    for (const x of [1, 78]) k.box(x, x, 8, 18, 12, 14, 20);
  }),
  crate: model(40, 40, 36, k => crate(k, 0, 0, 0, 40, 36, 3, 1, 0), 64),
  crateM: model(40, 40, 36, k => crate(k, 0, 0, 0, 40, 36, 7, 15, 4), 64),
  stack: model(
    44,
    44,
    72,
    k => {
      crate(k, 0, 0, 0, 44, 36, 3, 1, 0);
      crate(k, 6, 4, 36, 34, 34, 7, 15, 4);
    },
    64,
  ),
  lockers: model(32, 12, 30, k => {
    k.bev(0, 31, 0, 10, 1, 29, 14, 1);
    k.box(1, 30, 1, 9, 0, 0, 0);
    k.box(0, 31, 0, 10, 27, 29, 15);
    k.bev(0, 31, 0, 11, 27, 28, 15, 1);
    for (const [a, b] of [
      [1, 9],
      [11, 20],
      [22, 30],
    ]) {
      k.box(a, b, 10, 10, 2, 25, 13);
      k.box(a + 1, b - 1, 10, 10, 3, 24, 14); // door with a raised frame
      for (let z = 19; z <= 23; z += 2) k.box(a + 2, b - 2, 10, 10, z, z, 0);
      for (let z = 3; z <= 6; z += 2) k.box(a + 2, b - 2, 10, 10, z, z, 0); // vents top and bottom
      k.box(b - 2, b - 1, 11, 11, 11, 15, 13);
      k.box(a + 2, a + 5, 11, 11, 16, 17, 12);
    }
    k.box(13, 15, 11, 11, 9, 11, 2);
    k.box(24, 26, 11, 11, 9, 9, 4);
  }),
  // a low footlocker with a hinged lid, two straps and a lit latch: a chest to store things in (18g)
  chest: model(28, 14, 12, k => {
    k.bev(0, 27, 0, 13, 0, 8, 14, 1);
    k.bev(0, 27, 0, 13, 9, 11, 15, 1); // the lid
    k.box(1, 26, 1, 12, 8, 8, 0); // the seam under it
    for (const x of [4, 22]) k.box(x, x + 1, 0, 13, 0, 11, 13); // straps
    k.box(12, 15, 13, 13, 5, 9, 13); // the latch, its light on
    k.box(13, 14, 13, 13, 7, 7, 4);
    for (const x of [0, 27]) k.box(x, x, 5, 8, 6, 7, 12); // handles at the ends
  }),
  console: model(28, 14, 24, k => {
    k.bev(0, 27, 1, 13, 1, 13, 15, 1);
    k.box(1, 26, 2, 12, 0, 0, 0);
    for (let x = 3; x <= 24; x += 2) k.box(x, x, 13, 13, 3, 9, 0);
    k.box(2, 25, 13, 13, 11, 11, 14);
    k.bev(0, 27, 0, 13, 13, 14, 14, 1);
    k.box(0, 27, 13, 13, 14, 15, 13); // desk with a front lip
    for (let x = 4; x <= 22; x += 2) for (let y = 8; y <= 11; y += 2) k.box(x, x, y, y, 15, 15, (x * 7 + y) % 9 === 0 ? 28 : 13); // keys
    for (let z = 15; z <= 23; z++) {
      const y0 = Math.round((z - 15) * 0.3);
      k.box(1, 26, y0, y0 + 2, z, z, 15);
      if (z >= 16 && z <= 22) k.box(3, 24, y0 + 3, y0 + 3, z, z, z & 1 ? 27 : 26);
    }
    k.box(3, 4, 7, 7, 15, 15, 18);
    k.box(6, 7, 6, 6, 15, 15, 20);
    k.box(9, 10, 6, 6, 15, 15, 21);
  }),
  pipes: model(32, 12, 32, k => {
    const P = [
      [6, 4.4, 14],
      [17, 3.2, 7],
      [26, 4.8, 15],
    ];
    k.box(0, 31, 0, 1, 12, 16, 15);
    k.box(0, 31, 0, 1, 2, 3, 15); // wall brackets
    for (const [x, r, c] of P) {
      k.cyl(x, 6, r, 0, 31, c);
      for (const z of [4, 24]) k.cyl(x, 6, r + 1, z, z + 1, 13);
      k.ring(x, 6, r, r + 0.9, 14, 14, 0);
    }
    k.paint(21, 31, 5, 11, 6, 10, stripes(4, 0));
    for (let a = 0; a < 12; a++) {
      const t = (a / 12) * Math.PI * 2;
      k.box(
        (17 + Math.cos(t) * 3) | 0,
        (17 + Math.cos(t) * 3) | 0,
        11,
        11,
        (19 + Math.sin(t) * 3) | 0,
        (19 + Math.sin(t) * 3) | 0,
        2,
      );
    }
    k.box(17, 17, 10, 11, 19, 19, 15);
  }),
  shelf: model(32, 10, 28, k => {
    for (const x of [0, 31]) k.box(x, x, 0, 9, 0, 27, 15);
    k.box(1, 30, 0, 0, 0, 27, 15);
    for (const z of [0, 9, 18, 27]) {
      k.box(0, 31, 0, 9, z, z, 14);
      k.box(0, 31, 9, 9, z, z + (z ? 1 : 0), 13);
    }
    seed = 11;
    for (const z of [1, 10, 19]) {
      let x = 2;
      while (x < 28) {
        const t = rnd(),
          c = [3, 9, 13, 2, 6, 4, 15, 7][(rnd() * 8) | 0];
        if (t < 0.4) {
          const w = 2 + ((rnd() * 4) | 0),
            h = 2 + ((rnd() * 5) | 0);
          k.bev(x, x + w, 2, 6 + ((rnd() * 2) | 0), z, z + h, c, 1);
          x += w + 2;
        } // boxes
        else if (t < 0.75) {
          const r = 1.3 + rnd(),
            h = 3 + ((rnd() * 4) | 0);
          k.cyl(x + r, 5, r, z, z + h, c);
          k.cyl(x + r, 5, r * 0.6, z + h + 1, z + h + 1, 15);
          x += Math.ceil(r * 2) + 1;
        } // canisters
        else {
          k.cyl(x + 1, 6, 1, z, z + 4, c);
          k.box(x + 1, x + 1, 5, 5, z + 5, z + 6, 12);
          x += 3;
        }
      }
    }
  }), // bottles
  vending: model(18, 12, 28, k => {
    k.bev(0, 17, 0, 10, 1, 27, 2, 2);
    k.box(1, 16, 1, 9, 0, 0, 0);
    k.box(1, 12, 11, 11, 4, 24, 15);
    k.box(2, 11, 11, 11, 5, 23, 8);
    for (const z of [6, 10, 14, 18])
      for (let x = 3; x <= 10; x += 2) {
        k.box(x, x, 11, 11, z, z + 2, [3, 9, 6, 4, 12][(x + z) % 5]);
        k.box(2, 11, 11, 11, z + 3, z + 3, 13);
      }
    k.box(13, 16, 11, 11, 4, 24, 1);
    k.box(14, 15, 11, 11, 18, 19, 28);
    for (let z = 12; z <= 15; z++) for (const x of [14, 15]) k.box(x, x, 11, 11, z, z, z & 1 ? 12 : 14);
    k.box(14, 15, 11, 11, 8, 8, 0);
    k.box(2, 11, 11, 11, 1, 2, 0);
    k.box(1, 16, 11, 11, 25, 26, 27);
  }),
  brazier: model(12, 12, 26, k => {
    for (let a = 0; a < 3; a++) {
      const t = (a / 3) * Math.PI * 2,
        x = (6 + Math.cos(t) * 4) | 0,
        y = (6 + Math.sin(t) * 4) | 0;
      k.box(x, x, y, y, 0, 9, 15);
    }
    k.cyl(6, 6, z => 2 + (z - 8) * 0.45, 8, 16, 14);
    k.ring(6, 6, 4.6, 5.8, 15, 16, 4);
    k.cyl(6, 6, 4, 13, 16, k.E);
    k.cyl(6, 6, 4, 13, 13, 1);
    seed = 8;
    for (let z = 14; z <= 24; z++) {
      const r = Math.max(0.6, 3.4 - (z - 14) * 0.32);
      for (let i = 0; i < 8; i++) {
        const t = rnd() * 6.28,
          d = rnd() * r;
        k.box(
          (6 + Math.cos(t) * d) | 0,
          (6 + Math.cos(t) * d) | 0,
          (6 + Math.sin(t) * d) | 0,
          (6 + Math.sin(t) * d) | 0,
          z,
          z,
          z < 17 ? 18 : z < 20 ? 19 : z < 23 ? 20 : 28,
        );
      }
    }
  }),
  seat: model(16, 16, 22, k => {
    k.cyl(8, 8, 6, 0, 1, 14);
    k.cyl(8, 8, 2.4, 2, 7, 15);
    k.ring(8, 8, 2.4, 3.2, 4, 4, 13);
    k.bev(2, 13, 2, 15, 7, 10, 8, 2);
    k.paint(2, 13, 2, 15, 10, 10, 9);
    k.bev(2, 13, 0, 3, 10, 21, 8, 2);
    for (const z of [13, 17]) k.paint(3, 12, 3, 3, z, z, 9);
    k.bev(4, 11, 0, 2, 21, 21, 15, 1);
    for (const x of [0, 14]) k.bev(x, x + 1, 3, 13, 9, 12, 14, 1);
    k.cyl(1, 12, 0.8, 13, 15, 15);
    k.box(1, 1, 12, 12, 16, 16, 18);
    k.cyl(15, 12, 0.8, 13, 15, 15);
    k.box(15, 15, 12, 12, 16, 16, 22);
  }),
  bunk: model(44, 20, 18, k => {
    k.bev(0, 43, 0, 18, 0, 7, 15, 1);
    for (const [a, b] of [
      [2, 20],
      [23, 41],
    ]) {
      k.box(a, b, 19, 19, 1, 6, 14);
      k.box(a + 7, b - 7, 19, 19, 4, 4, 13);
    } // drawers
    k.bev(1, 42, 1, 18, 8, 11, 13, 2);
    k.paint(1, 42, 1, 18, 8, 8, 14); // mattress
    k.bev(16, 42, 1, 18, 10, 13, 9, 2);
    k.paint(16, 42, 1, 18, 13, 13, 10);
    k.box(16, 18, 1, 18, 12, 14, 10);
    k.paint(30, 31, 1, 18, 10, 14, 8); // blanket
    k.ball(8, 10, 13, 5.5, 7.5, 2.6, 12);
    k.box(0, 1, 0, 18, 8, 16, 15);
    k.box(0, 1, 0, 18, 16, 16, 14);
  }),
  // a tall gear closet with a louvred door, deep enough to stand in (a cutscene hides someone in it: 18r); its open
  // body and its door on their own, for a door swinging open
  closet: closetModel(true, true),
  closetOpen: closetModel(true, false),
  closetDoor: closetModel(false, true),
  // the runner's helm seat: a pedestal, a padded seat and a high back with a headrest, an orange harness, a flight
  // stick on the right arm and a throttle on the left, their buttons lit (the pilot faces the front, y = Y-1)
  pilotseat: model(20, 22, 32, k => {
    k.cyl(10, 9, 5, 0, 1, 15);
    k.cyl(10, 9, 2.4, 2, 8, 14);
    k.ring(10, 9, 2.4, 3.4, 5, 5, 13);
    k.bev(3, 16, 3, 19, 8, 11, 8, 2); // the seat
    k.paint(4, 15, 4, 18, 11, 11, 9);
    k.bev(3, 16, 0, 4, 11, 27, 8, 2); // the back
    for (const z of [14, 18, 22]) k.paint(4, 15, 4, 4, z, z, 9);
    k.bev(5, 14, 0, 3, 27, 31, 15, 1); // the headrest
    k.paint(6, 13, 3, 3, 28, 30, 14);
    for (const x of [6, 13]) k.box(x, x, 4, 4, 12, 26, 3); // the harness straps
    k.box(6, 13, 4, 4, 17, 17, 3);
    k.box(9, 10, 4, 4, 16, 18, 13); // its buckle
    for (const x of [0, 17]) k.bev(x, x + 2, 3, 19, 12, 14, 14, 1); // the arms
    k.cyl(18.5, 16, 1, 15, 19, 15); // the stick, its trigger lit
    k.box(18, 19, 15, 15, 19, 20, 13);
    k.box(18, 18, 17, 17, 18, 18, 18);
    k.box(19, 19, 15, 15, 20, 20, 20);
    k.box(0, 2, 13, 17, 15, 16, 15); // the throttle in its slot
    k.box(1, 1, 14, 14, 16, 19, 14);
    k.box(0, 2, 14, 14, 19, 20, 13);
    k.box(0, 0, 16, 16, 15, 15, 27);
  }),
  // the flight console under the runner's glass: a slanted desk of screens (a scanner in the middle, systems either
  // side), rows of keys, a throttle quadrant and switch banks, a lip along the front; the pilot sits at the front
  flightdash: model(64, 18, 22, k => {
    k.bev(0, 63, 4, 17, 0, 11, 15, 1);
    k.box(1, 62, 5, 16, 0, 0, 0);
    for (let x = 3; x <= 60; x += 3) k.box(x, x, 17, 17, 2, 9, 0); // vents along the base
    k.bev(0, 63, 6, 17, 11, 12, 14, 1);
    k.box(0, 63, 17, 17, 12, 13, 13); // the lip
    // the slanted face rising toward the glass, with its screens
    for (let z = 13; z <= 21; z++) {
      const y0 = 15 - Math.round((z - 13) * 1.4);
      k.box(1, 62, Math.max(0, y0 - 2), y0, z, z, 15);
      if (z >= 14 && z <= 20) {
        const scan = (x, c) => k.box(x, x, y0 + 1, y0 + 1, z, z, c);
        for (let x = 24; x <= 39; x++) {
          const d = Math.hypot(x - 31.5, (z - 17) * 2.2);
          scan(x, d < 1.2 ? 28 : Math.abs(d - 5) < 0.5 || Math.abs(d - 2.7) < 0.4 ? 27 : (x + z) % 7 === 0 ? 26 : 23);
        }
        for (let x = 6; x <= 19; x++) scan(x, z === 15 || z === 18 ? 27 : x < 6 + ((z * 5) % 13) ? 26 : 24);
        for (let x = 44; x <= 57; x++) scan(x, (x * 3 + z * 5) % 11 < 2 ? 20 : z % 2 ? 24 : 23);
      }
    }
    for (const [a, b] of [
      [5, 20],
      [23, 40],
      [43, 58],
    ]) {
      k.box(a, b, 4, 4, 14, 21, 14); // the screens' bezels
      k.box(a, b, 4, 4, 21, 21, 13);
    }
    for (let x = 4; x <= 59; x += 2)
      for (let y = 9; y <= 13; y += 2) if (x < 22 || x > 41) k.box(x, x, y, y, 13, 13, (x * 7 + y) % 9 === 0 ? 20 : 13); // keys
    // the throttle quadrant in the middle, two levers forward
    k.bev(26, 37, 9, 15, 13, 14, 14, 1);
    for (const x of [29, 34]) {
      k.box(x, x, 10, 10, 14, 18, 15);
      k.box(x - 1, x + 1, 10, 11, 18, 19, 3);
    }
    for (let x = 27; x <= 36; x += 3) k.box(x, x, 14, 14, 14, 14, x % 2 ? 18 : 22); // its warning lamps
  }),
  // a galley along a bulkhead: cupboards under a steel worktop, a cooker with two rings glowing, a kettle and cups, a
  // rack of tins, wall cupboards over it and a light strip under them
  galley: model(60, 14, 36, k => {
    k.bev(0, 59, 0, 11, 0, 14, 14, 1);
    k.box(1, 58, 1, 11, 0, 0, 0);
    for (let x = 2; x < 56; x += 11) {
      k.box(x, x + 9, 12, 12, 2, 13, 15); // doors with a handle each
      k.box(x + 1, x + 8, 12, 12, 3, 12, 14);
      k.box(x + 7, x + 7, 13, 13, 9, 11, 13);
    }
    k.box(0, 59, 0, 13, 15, 16, 13); // the worktop
    k.box(3, 17, 2, 11, 17, 17, 15); // the cooker, its rings hot
    for (const x of [7, 14]) {
      k.ring(x, 7, 1.6, 2.8, 17, 17, 19);
      k.box(x, x, 7, 7, 17, 17, 18);
    }
    k.box(4, 16, 12, 12, 13, 14, 15);
    for (const x of [5, 9, 13]) k.box(x, x, 13, 13, 14, 14, 20);
    k.cyl(27, 6, 2.6, 17, 22, 13); // the kettle
    k.cyl(27, 6, 1.2, 23, 23, 15);
    k.box(30, 30, 5, 7, 18, 21, 15);
    k.box(24, 24, 6, 6, 20, 21, 15);
    for (const x of [35, 39]) k.cyl(x, 9, 1.3, 17, 19, x === 35 ? 7 : 3); // cups
    k.bev(44, 57, 1, 6, 17, 20, 15, 1); // a rack of tins
    for (let x = 45; x <= 56; x += 3) k.cyl(x + 1, 4, 1.2, 21, 23, [3, 13, 6, 4][(x >> 1) % 4]);
    k.box(0, 59, 0, 1, 17, 26, 15); // the splashback
    k.bev(0, 59, 0, 8, 27, 35, 14, 1); // wall cupboards
    for (let x = 2; x < 56; x += 11) {
      k.box(x, x + 9, 9, 9, 28, 34, 15);
      k.box(x + 1, x + 8, 9, 9, 29, 33, 14);
      k.box(x + 7, x + 7, 10, 10, 29, 30, 13);
    }
    k.box(2, 57, 7, 7, 26, 26, 28); // the light strip under them
  }),
  // the mess table bolted to the deck: a steel top with a raised rim on one heavy leg, two trays, cups, a tin and a
  // hand lamp, a deck of worn cards
  messtable: model(48, 24, 16, k => {
    k.bev(18, 29, 8, 15, 0, 1, 15, 1);
    k.box(21, 26, 10, 13, 2, 11, 14);
    k.bev(0, 47, 0, 23, 12, 13, 14, 2); // the top
    k.paint(2, 45, 2, 21, 13, 13, 13);
    for (const [x, y] of [
      [6, 4],
      [30, 14],
    ]) {
      k.box(x, x + 9, y, y + 5, 14, 14, 15); // a tray with food on it
      k.box(x + 1, x + 4, y + 1, y + 4, 15, 15, 3);
      k.box(x + 6, x + 8, y + 1, y + 3, 15, 15, 6);
    }
    k.cyl(20, 6, 1.4, 14, 16, 7); // cups
    k.cyl(42, 18, 1.4, 14, 16, 13);
    k.cyl(26, 17, 1.8, 14, 15, 4); // a tin
    k.box(36, 39, 4, 6, 14, 15, 15); // the hand lamp, on
    k.box(39, 39, 5, 5, 14, 14, 20);
    for (let i = 0; i < 4; i++) k.box(12 + i, 15 + i, 15 + i, 17 + i, 14, 14, i & 1 ? 12 : 13); // cards
  }),
  // two bunks stacked in a steel frame: mattresses, rumpled blankets and pillows, a ladder at the foot, a privacy
  // curtain half drawn on the top one, a warm reading lamp on each
  bunks: model(44, 20, 42, k => {
    for (const x of [0, 42]) for (const y of [0, 17]) k.box(x, x + 1, y, y + 2, 0, 41, 15); // the posts
    for (const z of [5, 22]) {
      k.bev(0, 43, 0, 19, z, z + 2, 14, 1); // the frame
      k.bev(2, 41, 1, 18, z + 3, z + 5, 13, 1); // the mattress
      k.bev(12, 41, 1, 18, z + 5, z + 7, z === 5 ? 9 : 7, 1); // the blanket, rumpled
      for (let x = 14; x < 40; x += 5) k.box(x, x + 1, 2, 17, z + 7, z + 7, z === 5 ? 8 : 6);
      k.ball(6, 9, z + 7, 4.5, 6.5, 2, 12); // the pillow
      k.box(1, 3, 0, 0, z + 9, z + 11, 15); // the reading lamp
      k.box(2, 2, 1, 1, z + 9, z + 10, 20);
    }
    k.box(0, 43, 0, 0, 0, 41, 15); // the back panel
    k.box(0, 43, 0, 43, 39, 41, 14); // the top
    for (let z = 3; z <= 26; z += 5) k.box(38, 41, 19, 19, z, z, 15); // the ladder's rungs
    for (const x of [37, 42]) k.box(x, x, 19, 19, 0, 30, 15);
    for (let x = 2; x <= 20; x++) k.box(x, x, 19, 19, 25, 38, x % 3 ? 15 : 0); // the curtain, half drawn
  }),
  spool: model(18, 18, 12, k => {
    for (const z of [0, 11]) k.cyl(9, 9, 9, z, z, 14);
    k.cyl(9, 9, 7.4, 1, 10, 3);
    for (let z = 1; z <= 10; z += 2) k.ring(9, 9, 6.6, 7.4, z, z, DK[1][3]);
    for (let a = 0; a < 5; a++) {
      const t = (a / 5) * Math.PI * 2;
      k.cyl(9 + Math.cos(t) * 5.6, 9 + Math.sin(t) * 5.6, 1.3, 0, 11, k.E);
      k.cyl(9 + Math.cos(t) * 5.6, 9 + Math.sin(t) * 5.6, 1.3, 1, 10, 3);
    }
    k.cyl(9, 9, 2.4, 0, 11, 13);
    k.cyl(9, 9, 1.2, 0, 11, 1);
  }),
  table: model(52, 26, 32, k => {
    k.ell(26, 13, 10, 5, 0, 1, 15);
    k.ell(26, 13, 5, 3, 2, 10, 14);
    for (let z = 3; z <= 9; z += 3) k.ell(26, 13, 5.4, 3.4, z, z, 15);
    k.ell(26, 13, 26, 13, 11, 12, 14);
    k.ell(26, 13, 25.5, 12.5, 13, 13, 13);
    k.ell(26, 13, 23, 11, 13, 13, 9);
    k.ell(26, 13, 6, 3.2, 13, 14, 15);
    k.ell(26, 13, 4.5, 2.4, 14, 14, 27);
    seed = 3;
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * 6.28,
        r = 4 + rnd() * 12;
      const x = (26 + Math.cos(t) * r) | 0,
        y = (13 + Math.sin(t) * r * 0.45) | 0,
        z = (18 + rnd() * 12) | 0;
      k.box(x, x, y, y, z, z, rnd() < 0.3 ? 20 : 27);
    }
  }),
  lectern: model(14, 8, 22, k => {
    k.bev(2, 11, 0, 7, 0, 1, 15, 1);
    k.bev(5, 8, 2, 5, 2, 16, 14, 1);
    for (let z = 4; z <= 14; z += 3) k.paint(5, 8, 2, 5, z, z, 15);
    for (let z = 16; z <= 21; z++) k.box(0, 13, 0, Math.max(1, (7 - (z - 16) * 1.3) | 0), z, z, 15);
    k.box(0, 13, 7, 7, 16, 16, 4);
    k.box(4, 9, 2, 4, 20, 20, 27);
  }),
  tanks: model(40, 20, 40, k => {
    for (const cx of [10, 30]) {
      k.cyl(cx, 10, 8, 0, 3, 15);
      k.cyl(cx, 10, 9, 4, 31, 2);
      k.ball(cx, 10, 31, 9, 9, 6.5, 2);
      for (const z of [8, 26]) k.cyl(cx, 10, 9.6, z, z + 1, 14);
      k.cyl(cx, 10, 2, 36, 38, 15);
      k.ring(cx, 10, 1.6, 3.2, 39, 39, 13);
      k.box(cx - 3, cx + 3, 18, 19, 15, 22, 4);
      for (let z = 16; z <= 21; z += 2) k.box(cx - 2, cx + 2, 19, 19, z, z, 0);
    }
    k.cylX(10, 20, 1.8, 18, 22, 15);
    k.cylY(20, 24, 2.2, 10, 15, 13);
    k.box(20, 20, 16, 16, 24, 25, 2);
  }),
  cart: model(24, 14, 22, k => {
    for (const x of [2, 21])
      for (const y of [1, 12]) {
        k.box(x - 1, x, y - 1, y, 2, 9, 15);
        k.cylY(x, 1.6, 1.6, y - 1, y, 0);
      }
    k.box(1, 22, 1, 12, 3, 3, 15);
    k.bev(0, 23, 0, 13, 8, 10, 14, 1);
    for (const [a, b, c, d] of [
      [0, 23, 0, 0],
      [0, 23, 13, 13],
      [0, 0, 0, 13],
      [23, 23, 0, 13],
    ])
      k.box(a, b, c, d, 11, 11, 13);
    k.box(0, 1, 1, 2, 11, 20, 15);
    k.box(0, 1, 11, 12, 11, 20, 15);
    k.box(0, 1, 1, 12, 19, 20, 15);
    k.bev(3, 10, 2, 8, 11, 14, 3, 1);
    k.box(5, 8, 5, 5, 15, 16, 1);
    k.cyl(16, 7, 2.5, 11, 17, 4);
    k.cyl(16, 7, 1.2, 18, 18, 15);
    k.box(13, 20, 10, 11, 11, 11, 13);
  }),
  bench: model(48, 12, 14, k => {
    for (const x of [3, 43]) {
      k.box(x, x + 2, 1, 10, 1, 7, 15);
      k.box(x - 1, x + 3, 0, 11, 0, 0, 15);
    }
    for (let y = 0; y < 12; y += 3) k.bev(0, 47, y, y + 1, 8, 9, 14, 1);
    for (const x of [2, 45]) for (let y = 0; y < 12; y += 3) k.box(x, x, y, y, 9, 9, 13);
    k.box(0, 47, 0, 1, 10, 12, 15);
  }),
  counter: model(28, 12, 22, k => {
    k.bev(0, 27, 0, 9, 1, 15, 14, 1);
    k.box(1, 26, 1, 9, 0, 0, 0);
    for (const [a, b] of [
      [1, 13],
      [14, 26],
    ]) {
      k.box(a, b, 10, 10, 2, 14, 7);
      k.box(a + 1, b - 1, 10, 10, 3, 13, 6);
      k.box(a === 1 ? b - 2 : a + 1, a === 1 ? b - 2 : a + 1, 11, 11, 9, 12, 13);
    }
    k.box(0, 27, 0, 11, 16, 17, 13);
    k.box(0, 27, 11, 11, 15, 15, 13);
    k.box(3, 9, 3, 8, 17, 17, 0);
    k.box(6, 6, 1, 2, 18, 21, 12);
    k.box(6, 6, 2, 4, 21, 21, 12);
    k.cyl(16, 6, 2.2, 18, 21, 15);
    k.cyl(16, 6, 1.2, 22, 22, 14);
    k.box(18, 19, 6, 6, 19, 20, 15);
    k.box(13, 13, 5, 6, 20, 20, 15);
    k.ring(23, 6, 1.6, 2.6, 17, 17, 18);
    k.cyl(12, 9, 1, 18, 19, 12);
    k.cyl(25, 2, 1, 18, 19, 9);
  }),
  planter: model(20, 20, 30, k => {
    k.cyl(10, 10, z => 6 + z * 0.2, 0, 10, 15);
    k.ring(10, 10, 7.4, 8.6, 10, 11, 14);
    k.cyl(10, 10, 7.4, 11, 11, 0);
    k.cyl(10, 10, 0.9, 11, 24, 6);
    seed = 5;
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * 6.28 + rnd(),
        h = 13 + i * 1.3,
        r = 2 + rnd() * 3.5;
      k.ball(10 + Math.cos(t) * r, 10 + Math.sin(t) * r, h, 2.6, 2.6, 1.2, i & 1 ? 6 : 5);
    }
    k.ball(10, 10, 26, 2.4, 2.4, 2.6, 5);
  }),
  barrel: model(14, 14, 22, k => {
    k.cyl(7, 7, z => 6 + Math.sin((z / 21) * Math.PI) * 0.9, 0, 21, 3);
    for (const z of [4, 16]) k.cyl(7, 7, z => 6.4 + Math.sin((z / 21) * Math.PI) * 0.9, z, z + 1, 15);
    k.cyl(7, 7, 5.2, 21, 21, 14);
    k.cyl(10, 7, 1, 21, 21, 13);
    k.paint(4, 9, 9, 13, 8, 13, stripes(4, 0));
  }),
  medpod: model(20, 20, 34, k => {
    k.cyl(10, 10, 9.6, 0, 3, 15);
    k.cyl(10, 10, 9.8, 4, 4, 14);
    k.cyl(10, 10, 8, 5, 26, 10);
    k.ring(10, 10, 7, 8.2, 15, 15, 13);
    for (const [x, y] of [
      [4.4, 4.4],
      [15.6, 4.4],
      [4.4, 15.6],
      [15.6, 15.6],
    ])
      k.cyl(x, y, 0.8, 6, 25, 27); // lit strips
    for (const [x, y] of [
      [1, 10],
      [19, 10],
      [10, 1],
      [10, 19],
    ])
      k.cyl(x, y, 1, 4, 27, 14); // struts
    k.cyl(10, 10, 9.6, 27, 29, 15);
    k.ball(10, 10, 30, 7, 7, 4, 14);
    k.cyl(10, 10, 2, 33, 33, 22);
    for (const v of [0, 19]) {
      k.paint(9, 10, v, v, 0, 3, 18);
      k.paint(8, 11, v, v, 1, 2, 18);
      k.paint(v, v, 9, 10, 0, 3, 18);
      k.paint(v, v, 8, 11, 1, 2, 18);
    }
  }), // red crosses on the base
  gvat: model(20, 20, 40, k => {
    k.cyl(10, 10, 9.5, 0, 3, 15);
    k.ring(10, 10, 8, 9.5, 4, 5, 14);
    k.cyl(10, 10, 7.5, 4, 31, 23);
    k.paint(0, 19, 0, 19, 13, 28, (x, y, z) =>
      Math.min(Math.abs(x + 0.5 - 10), Math.abs(y + 0.5 - 10)) ** 2 / 8 + (z - 19) ** 2 / 36 < 1
        ? (x + y + z) % 5
          ? (z === 19 || z === 20) && Math.min(Math.abs(x + 0.5 - 10), Math.abs(y + 0.5 - 10)) < 1.2
            ? 2
            : 14
          : 3
        : 23,
    );
    for (const z of [11, 27]) k.ring(10, 10, 7, 7.8, z, z, 7); // an old module floating in the imprint tank
    k.cyl(10, 10, 9, 32, 35, 15);
    k.ring(10, 10, 8, 9, 36, 36, 14);
    for (const [x, y] of [
      [4, 10],
      [16, 10],
    ])
      k.cyl(x, y, 1, 36, 39, 14);
    k.cyl(10, 10, 1.5, 36, 38, 21);
  }),
  barA: model(32, 20, 19, k => barCounter(k, 0)),
  barB: model(32, 20, 19, k => barCounter(k, 1)),
  barC: model(32, 20, 19, k => barCounter(k, 2)),
  barD: model(32, 20, 19, k => barCounter(k, 3)),
  // a bar stool: a weighted foot, a post, a ring to rest your boots on, a round seat patched with tape (top at 9/32)
  stool: model(12, 12, 9, k => {
    k.cyl(6, 6, 4.4, 0, 0, 15);
    k.cyl(6, 6, 3.4, 1, 1, 14);
    k.cyl(6, 6, 1, 1, 7, 14);
    k.ring(6, 6, 3.4, 4.3, 3, 3, 13);
    for (const [x, y] of [
      [6, 2],
      [6, 9],
      [2, 6],
      [9, 6],
    ])
      k.box(Math.min(x, 6), Math.max(x, 6), Math.min(y, 6), Math.max(y, 6), 3, 3, 15);
    k.cyl(6, 6, 4.6, 7, 8, 8);
    k.ring(6, 6, 4, 4.7, 7, 7, 15);
    k.box(3, 8, 5, 6, 8, 8, 13); // tape over a split
  }),
  // a pendant lamp hung on its cord from a 1.6-high ceiling: a cut-down canister for a shade, a cage under it, the
  // bulb glowing amber inside (the bar's one warm light; its glow and pool are the level's lamp at z 1.0)
  pendant: model(10, 10, 52, k => {
    k.box(5, 5, 5, 5, 37, 51, 0);
    k.cyl(5, 5, 1.6, 36, 37, 15);
    for (let z = 31; z <= 35; z++) k.ring(5, 5, 1 + (35 - z) * 0.45, 2 + (35 - z) * 0.45, z, z, z === 31 ? 14 : 15);
    k.cyl(5, 5, 1.3, 31, 33, 20);
    for (const [x, y] of [
      [2, 5],
      [8, 5],
      [5, 2],
      [5, 8],
    ])
      k.box(x, x, y, y, 28, 30, 0);
    k.ring(5, 5, 2.5, 3.4, 28, 28, 0);
  }),
  // behind the bar under the window: a low cabinet as high as the sill, its top crowded with flasks, tins and a still
  backbar: model(32, 12, 20, k => {
    k.bev(0, 31, 0, 11, 0, 10, 15, 1);
    for (const x of [1, 11, 21]) {
      k.box(x, x + 9, 11, 11, 2, 9, 14);
      k.box(x + 4, x + 5, 11, 11, 6, 6, 13);
    }
    k.box(0, 31, 0, 11, 10, 10, 14);
    seed = 23;
    for (let x = 2; x < 17; x += 2 + ((rnd() * 2) | 0)) {
      const h = 3 + ((rnd() * 5) | 0),
        c = [7, 6, 9, 13, 15, 4, 2][(rnd() * 7) | 0],
        y = 3 + ((rnd() * 6) | 0);
      k.cyl(x, y, 1 + rnd() * 0.6, 11, 10 + h, c);
      k.cyl(x, y, 0.6, 11 + h, 11 + h, 15);
    }
    k.cyl(24, 6, 3, 11, 17, 14); // the still: a pot, a coil, a gauge
    k.cyl(24, 6, 1.8, 18, 18, 15);
    k.box(27, 30, 6, 6, 16, 16, 13);
    for (let z = 11; z <= 15; z += 2) k.ring(29, 6, 1, 1.8, z, z, 13);
    k.box(22, 23, 9, 9, 13, 14, 19);
  }),
  // the stranger's package (the opening, 18n): a small parcel about a forearm long, wrapped in dark brown cloth with
  // one strap of pale cord round it and a red seal on the strap. Drawn a step darker (dk, drawVox) so it stays brown
  package: model(
    9,
    6,
    4,
    k => {
      k.bev(0, 8, 0, 5, 0, 3, 3, 1);
      k.box(0, 8, 0, 5, 0, 0, 15); // the cloth folded under
      k.box(5, 5, 0, 5, 0, 4, 13); // the strap
      k.box(5, 5, 2, 3, 4, 4, 2); // the seal
    },
    64,
  ),
  // the club (runners' deck): a low stage of old boards, a heavy drape behind the band, booths, round tables and chairs,
  // the band's keyboard, upright bass, drums and amp, a mic stand, the lamps rigged over the stage and the neon signs.
  // The stage: boards on a dark skirt, a worn brass lip along the front (4/32 high: the band stand up on it, cast up)
  riser: model(120, 64, 4, k => {
    k.box(0, 119, 0, 63, 0, 3, 15);
    k.paint(0, 119, 0, 63, 3, 3, (x, y) => (x % 10 === 0 ? 0 : hsh((x / 10) | 0, y >> 3, 7) < 0.25 ? 1 : 14)); // the boards
    k.box(0, 119, 63, 63, 0, 2, 0);
    k.box(0, 119, 63, 63, 3, 3, 4);
  }),
  // a long drape hung behind the band: deep folds of dark red cloth from a rail
  drape: model(72, 4, 50, k => {
    for (let x = 0; x < 72; x++) {
      const f = Math.sin(x * 0.55) + 0.4 * Math.sin(x * 1.7),
        d = f > 0.3 ? 1 : f > -0.4 ? 2 : 3;
      k.box(x, x, 0, d, 0, 47, f > 0.9 ? 2 : f > -0.2 ? 1 : 0);
    }
    k.box(0, 71, 0, 3, 48, 49, 15);
  }),
  // a booth: a high padded back and a long seat in worn dark-red cloth, buttoned, on a dark frame (seat at 7/32)
  booth: model(44, 16, 26, k => {
    k.box(0, 43, 0, 15, 0, 5, 15);
    k.box(1, 42, 2, 15, 6, 7, 1);
    k.box(1, 42, 15, 15, 6, 6, 2);
    k.box(0, 43, 0, 3, 6, 25, 15);
    k.box(1, 42, 3, 4, 8, 24, 1);
    k.paint(1, 42, 4, 4, 8, 24, (x, y, z) => (x % 6 === 3 && z % 6 === 2 ? 0 : (x + z) % 7 === 0 ? 2 : undefined)); // buttons, wear
    k.box(0, 43, 0, 4, 25, 25, 14);
    for (const x of [0, 43]) k.box(x, x, 0, 15, 0, 25, 15);
  }),
  rtableA: model(20, 20, 17, k => clubTable(k, 0)),
  rtableB: model(20, 20, 20, k => clubTable(k, 1)),
  // a small chair: thin legs, a round seat, a low bent back (the front, y 9, faces the table)
  chair: model(10, 10, 16, k => {
    for (const [x, y] of [
      [2, 2],
      [7, 2],
      [2, 7],
      [7, 7],
    ])
      k.box(x, x, y, y, 0, 6, 15);
    k.cyl(5, 5, 4.6, 6, 7, 14);
    k.box(2, 7, 0, 0, 8, 15, 15);
    k.box(1, 8, 0, 1, 13, 15, 14);
  }),
  // an old electric keyboard on a cross stand, the keys along its front, a dial or two lit
  keys: model(34, 12, 13, k => {
    k.box(4, 5, 4, 7, 0, 8, 15);
    k.box(28, 29, 4, 7, 0, 8, 15);
    k.box(4, 29, 5, 6, 3, 3, 14);
    k.bev(0, 33, 0, 11, 9, 11, 15, 1);
    k.box(1, 32, 7, 11, 11, 11, 12);
    for (let x = 2; x < 32; x += 2) if (x % 14 !== 6) k.box(x, x, 7, 9, 12, 12, 0); // the black keys
    k.box(1, 32, 0, 5, 12, 12, 14);
    k.box(3, 4, 2, 2, 12, 12, 20);
    k.box(8, 8, 2, 2, 12, 12, 18);
    k.box(26, 30, 0, 2, 12, 12, 0);
    k.box(1, 32, 0, 1, 12, 17, 15); // the back panel, a slot of vents in it
    for (let x = 5; x < 29; x += 3) k.box(x, x, 0, 0, 14, 15, 0);
  }),
  // an upright bass, nearly as tall as its player, stood on its pin (fine scale)
  bass: model(
    18,
    10,
    50,
    k => {
      k.cyl(9, 5, 0.6, 0, 3, 13);
      k.ell(9, 5, z => (z < 18 ? 7 - Math.abs(z - 11) * 0.12 : z < 22 ? 5.6 : 5.8 - Math.abs(z - 27) * 0.18), 0.5, 4, 32, 3);
      k.paint(0, 17, 0, 9, 4, 32, (x, y, z) =>
        y >= 8
          ? (z === 19 || z === 20) && Math.abs(x - 9) > 2
            ? 0
            : x === 6 || x === 12
              ? z > 14 && z < 25
                ? 0
                : 3
              : 3
          : y < 2
            ? 1
            : undefined,
      );
      k.box(8, 9, 8, 9, 32, 46, 0);
      k.ball(9, 8, 47, 1.6, 1.6, 1.8, 3);
      for (const x of [8, 9]) k.box(x, x, 9, 9, 8, 44, 13);
      k.box(7, 10, 9, 9, 10, 11, 0);
    },
    64,
  ),
  // a small drum kit: the kick drum lying on its side facing out, a snare, a floor tom, a hi-hat and a ride cymbal
  drums: model(30, 22, 20, k => {
    k.cylY(15, 6, 6, 12, 21, 2);
    k.cylY(15, 6, 5.2, 21, 21, 13);
    k.cylY(15, 6, 1.4, 21, 21, 15);
    k.cyl(7, 15, 3.4, 8, 10, 13);
    k.cyl(7, 15, 3.4, 11, 11, 12);
    k.box(7, 7, 15, 15, 0, 7, 15);
    k.cyl(23, 14, 3.8, 0, 9, 2);
    k.cyl(23, 14, 3.8, 10, 10, 12);
    k.box(2, 2, 8, 8, 0, 14, 15);
    k.cyl(2, 8, 3.4, 14, 14, 4);
    k.cyl(2, 8, 3.4, 15, 15, 3);
    k.box(27, 27, 8, 8, 0, 17, 15);
    k.cyl(27, 8, 4.4, 18, 18, 4);
    k.cyl(15, 12, 2.6, 13, 15, 2); // a rack tom on the kick
  }),
  // an amp: a grille cloth front, a dial lit red
  amp: model(16, 10, 18, k => {
    k.bev(0, 15, 0, 9, 0, 17, 15, 1);
    k.box(2, 13, 9, 9, 2, 13, 0);
    k.paint(2, 13, 9, 9, 2, 13, (x, y, z) => ((x + z) % 3 ? undefined : 15));
    k.box(2, 13, 9, 9, 15, 16, 14);
    k.box(12, 12, 9, 9, 15, 15, 18);
  }),
  // a mic stand: a heavy round foot, a thin pole, the mic on its clip
  mic: model(8, 8, 26, k => {
    k.cyl(4, 4, 3, 0, 0, 15);
    k.box(4, 4, 4, 4, 1, 21, 13);
    k.box(4, 4, 4, 6, 21, 21, 13);
    k.cyl(4, 6.5, 1, 21, 24, 0);
    k.ring(4, 6.5, 0.6, 1.2, 23, 23, 13);
  }),
  // lamps rigged over the stage on a bar hung from the ceiling: three cans pointing down, their lenses lit
  rig: model(72, 8, 52, k => {
    k.box(0, 71, 3, 4, 48, 49, 15);
    for (const x of [8, 63]) k.box(x, x, 4, 4, 49, 51, 0);
    for (const x of [14, 36, 58]) {
      k.box(x, x, 4, 4, 45, 47, 14);
      k.cyl(x, 4, 2.6, 39, 44, 0);
      k.ring(x, 4, 2, 2.8, 39, 39, 15);
      k.cyl(x, 4, 1.8, 38, 38, 20);
    }
  }),
  // a neon sign on a wall: a word in a made-up script in glowing tube, on a dark rail, high up (seed 3)
  neon: model(60, 3, 46, k => {
    k.box(2, 57, 0, 0, 33, 34, 0);
    for (const x of [8, 50]) k.box(x, x, 0, 1, 32, 44, 0);
    neonScript(k, 3, 4, 50, 34, 9, 2, 18);
  }),
  // a small neon sign: a made-up mark, a cup tipped under a crescent, in warm tube
  neonB: model(20, 3, 44, k => {
    k.box(9, 10, 0, 0, 30, 43, 0);
    neonTube(
      k,
      [
        [3, 38],
        [5, 33],
        [10, 31],
        [15, 33],
        [17, 38],
      ],
      2,
      19,
    );
    neonTube(
      k,
      [
        [5, 38],
        [15, 38],
      ],
      2,
      19,
    );
    neonTube(
      k,
      [
        [7, 41],
        [10, 43],
        [14, 42],
        [11, 41],
        [9, 40],
      ],
      2,
      20,
    );
  }),
  generator: model(36, 20, 26, k => {
    k.box(0, 35, 0, 19, 0, 1, 15);
    k.paint(0, 35, 18, 19, 0, 1, stripes(4, 0));
    k.bev(1, 34, 1, 17, 2, 21, 14, 2);
    for (let x = 3; x <= 32; x += 3) if (x < 12 || x > 23) k.box(x, x, 18, 18, 5, 17, 15);
    k.box(12, 23, 18, 18, 6, 16, 15);
    k.box(13, 22, 18, 18, 7, 15, 0);
    for (let z = 8; z <= 14; z += 2) k.box(14, 21, 18, 18, z, z, z % 4 ? 21 : 22);
    k.cyl(7, 9, 3, 22, 25, 15);
    k.cyl(7, 9, 2, 26, 26, 13);
    k.cyl(28, 9, 2.6, 22, 24, 4);
    k.cyl(28, 9, 1.4, 25, 25, 15);
    k.cylX(4, 23, 1.1, 7, 28, 0);
    for (const [x, y] of [
      [3, 3],
      [32, 3],
      [3, 15],
      [32, 15],
    ])
      k.box(x, x, y, y, 22, 22, 13);
    k.box(30, 32, 18, 18, 18, 19, 18);
  }),
};
// things that leave no dark patch on the deck under them (bakeLight): a lamp hanging overhead, a slim stool, the bar
// (its top overhangs where people sit, and they would take the dark patch for their own light), the stage and what
// hangs over it or on a wall, thin stands and chairs
for (const m of ["pendant", "stool", "barA", "barB", "barC", "barD", "riser", "rig", "neon", "neonB", "mic", "chair", "drape"])
  PROP_M[m].noShadow = true;
PROP_M.package.dk = 2.5;
// is a standing prop within r of (x, y)
function propAt(x, y, r) {
  for (const p of PROPS) if (!p.gone && Math.abs(x - p.x) < p.hx + r && Math.abs(y - p.y) < p.hy + r) return true;
  return false;
}

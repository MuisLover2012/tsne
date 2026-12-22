// ===== the raiders' hold and their launch: the last warm lamp, the hatch's wheel, a bench with straps, the belt round the box =====
Object.assign(PROP_M, {
  // the one warm lamp on their ship: a caged globe on an old drum, a cloth over the drum, a tin plate that throws the light up
  lastLamp: model(
    26,
    26,
    52,
    k => {
      k.cyl(12.5, 12.5, 11, 0, 27, 14);
      for (const z of [0, 9, 18, 27]) k.cyl(12.5, 12.5, 11.6, z, z, 15);
      k.cyl(12.5, 12.5, 11.9, 26, 28, 1); // the cloth
      k.box(3, 6, 2, 3, 18, 27, 1);
      k.cyl(12.5, 12.5, 6.5, 29, 29, 13);
      k.cyl(12.5, 12.5, 4.6, 30, 42, 20); // the globe
      k.cyl(12.5, 12.5, 3, 33, 40, 12);
      k.cyl(12.5, 12.5, 5.4, 43, 45, 15); // its cap and a hook
      k.box(12, 13, 12, 13, 46, 50, 15);
      for (const [x, y] of [
        [7, 12],
        [18, 12],
        [12, 7],
        [12, 18],
      ])
        k.box(x, x + 1, y, y + 1, 30, 43, 15); // the cage
    },
    64,
  ),
  // the launch's one bench: a steel shelf along the wall with a thin pad, two straps hanging over it; its seat 12/64 cell up
  launchBench: model(
    120,
    17,
    46,
    k => {
      k.box(0, 119, 0, 16, 8, 10, 14);
      k.box(1, 118, 1, 15, 11, 11, 1);
      for (const x of [2, 58, 115]) k.box(x, x + 2, 1, 14, 0, 7, 15);
      k.box(0, 119, 0, 0, 14, 30, 15);
      k.box(1, 118, 1, 1, 16, 27, 14);
      for (const x of [30, 46, 80, 96]) k.box(x, x + 2, 2, 2, 14, 45, 3);
    },
    64,
  ),
});
// a hatch's hand wheel on its door: five spokes and a worn yellow rim; hatchWheel1 and on: the same, each a step further round (WHEEL_STEPS steps from
// one spoke to the next, 18zf lauWheel)
const WHEEL_STEPS = 12;
for (let n = 0; n < WHEEL_STEPS; n++)
  PROP_M["hatchWheel" + (n || "")] = model(
    22,
    6,
    44,
    k => {
      const by = (n / WHEEL_STEPS) * (6.283 / 5),
        put = (a, r, y0, y1, c) => {
          const x = Math.round(10.5 + Math.cos(a + by) * r),
            z = Math.round(31.5 + Math.sin(a + by) * r);
          k.box(x, x, y0, y1, z, z, c);
        };
      k.box(9, 12, 0, 3, 30, 33, 14);
      for (let i = 0; i < 80; i++) put((i / 80) * 6.283, 9, 3, 4, i % 8 ? 4 : 14);
      for (let i = 0; i < 5; i++) for (let r = 1; r < 9; r++) put((i / 5) * 6.283 + 0.3, r, 3, 3, 13);
    },
    64,
  );
// the launch's console: a worn shelf under the glass, mended with what other ships had left over. Three round dials with a little light behind them
// (their needles are props of their own, 18zf lauDash), one with its glass cracked; a row of small switches, two of them bridged with a piece of
// wire; tape over a split; cables hanging out below. No screens: she is older than those
PROP_M.launchdash = model(
  104,
  34,
  34,
  k => {
    k.bev(0, 103, 14, 33, 16, 22, 14, 1); // the shelf, on two brackets
    k.box(0, 103, 14, 14, 17, 21, 15);
    for (const x of [6, 92]) k.box(x, x + 5, 20, 33, 0, 15, 15);
    for (const [a, b, z] of [
      [2, 9, 22],
      [4, 7, 21],
      [21, 25, 22],
      [37, 49, 22],
      [40, 45, 21],
      [64, 67, 22],
      [80, 92, 22],
      [84, 88, 21],
      [98, 101, 22],
    ])
      k.box(a, b, 14, 14, z, z, 13); // its edge, worn to the metal; prettier-ignore
    k.box(10, 31, 13, 13, 16, 21, 7); // a plate off another ship, on four rivets
    for (const [x, z] of [[11, 17], [30, 17], [11, 20], [30, 20]]) k.box(x, x, 12, 12, z, z, 13); // prettier-ignore
    k.box(17, 24, 12, 12, 18, 18, 15);
    for (let x = 56; x <= 76; x += 4) k.box(x, x + 1, 13, 13, 17, 20, 0); // slots for air
    for (let i = 0; i < 12; i++) k.box(83 + i, 85 + i, 13, 13, 16 + (i >> 1), 17 + (i >> 1), i % 5 === 3 ? 13 : 12); // tape over the split
    k.box(80, 98, 13, 13, 19, 19, 0);
    k.box(82, 86, 12, 12, 18, 20, 4);
    for (const [x0, w, sag, y, c] of [[34, 34, 9, 17, 0], [48, 40, 6, 19, 1], [14, 22, 5, 18, 15]]) // cables out of it, and back in
      for (let i = 0; i <= w; i++) k.box(x0 + i, x0 + i, y, y + 1, 15 - Math.round(sag * Math.sin((i / w) * PI)), 16 - Math.round(sag * Math.sin((i / w) * PI)), c); // prettier-ignore
    for (let z = 23; z <= 31; z++) {
      const y = 21 + Math.round((z - 23) * 0.7); // the board leans away from you
      k.box(4, 99, y, y + 3, z, z, z === 31 ? 13 : 15);
      k.box(36, 43, y, y, z, z, z === 31 ? 12 : 9); // two pieces of it are newer than the rest
      k.box(86, 98, y, y, z, z, z === 31 ? 12 : 14);
      for (const cx of [26, 52, 78])
        for (let x = cx - 7; x <= cx + 7; x++) {
          const d = Math.hypot(x - cx, (z - 27) * 1.35),
            tick = d > 3.9 && Math.abs(Math.atan2(x - cx, z - 26.5) % 0.79) < 0.17;
          if (d < 7.4) k.box(x, x, y - 1, y - 1, z, z, d > 5.6 ? (z > 27 ? 13 : 14) : tick && z > 25 ? 29 : d < 2.6 ? 24 : 8);
        }
      if (z > 24 && z < 31) k.box(78 + Math.round((z - 27) * 1.3), 79 + Math.round((z - 27) * 1.3), y - 2, y - 2, z, z, 12); // the crack in the last one's glass
      if (z === 28) k.box(74, 77, y - 2, y - 2, z, z, 13);
    }
    for (const [x, z] of [
      [6, 30],
      [6, 25],
      [34, 30],
      [44, 25],
      [68, 30],
      [97, 25],
    ])
      k.box(x, x, 19 + Math.round((z - 23) * 0.7), 20 + Math.round((z - 23) * 0.7), z, z, 13); // screws; prettier-ignore
    k.box(37, 38, 22, 23, 28, 29, 21); // the one lamp that still works,
    k.box(41, 42, 22, 23, 28, 29, 1); // and the one that does not
    for (const [i, x] of [33, 37, 41, 60, 65, 70, 89, 94].entries()) {
      const up = i % 3 !== 1;
      k.box(x - 1, x + 1, 16, 18, 23, 23, 0);
      k.box(x, x, up ? 17 : 15, up ? 17 : 16, 23, up ? 25 : 24, 13);
      k.box(x, x, up ? 17 : 15, up ? 17 : 15, up ? 26 : 24, up ? 26 : 24, i === 6 ? 2 : 12);
    }
    for (let i = 0; i <= 10; i++)
      k.box(
        60 + i,
        60 + i,
        16,
        16,
        25 + Math.round(2.4 * Math.sin((i / 10) * PI)),
        25 + Math.round(2.4 * Math.sin((i / 10) * PI)),
        4,
      ); // the wire over two of them
  },
  64,
);
// a needle of hers at NEEDLES places from one end of its dial to the other, leaning back with the board; lit
const NEEDLES = 25;
for (let i = 0; i < NEEDLES; i++)
  PROP_M["launchneedle" + i] = model(
    28,
    16,
    28,
    k => {
      const a = (i / (NEEDLES - 1) - 0.5) * 3.8;
      for (let t = -2; t <= 10; t += 0.5) {
        const x = Math.round(13 + Math.sin(a) * t),
          z = Math.round(13 + Math.cos(a) * t * 0.78),
          y = Math.round(8 + (z - 13) * 0.7);
        k.box(x, x + 1, y, y, z, z + 1, 19);
      }
      k.box(12, 15, 6, 7, 12, 15, 13);
    },
    128,
  );
// what somebody hung in her window: a knotted cord with a washer on it, in pieces that swing one under the other
PROP_M.charmcord = model(3, 3, 10, k => k.box(1, 1, 1, 1, 0, 9, 13), 128);
PROP_M.charmknot = model(5, 5, 8, k => (k.box(2, 2, 2, 2, 0, 7, 13), k.bev(0, 4, 0, 4, 2, 6, 3, 1)), 128);
PROP_M.charmwasher = model(
  4,
  16,
  16,
  k => {
    for (let y = 0; y < 16; y++)
      for (let z = 0; z < 16; z++) {
        const d = Math.hypot(y - 7.5, z - 7.5);
        if (d < 8 && d > 3.4) k.box(1, 2, y, y, z, z, (y * 7 + z * 3) % 11 < 3 ? 3 : 13);
      }
  },
  128,
);
for (const m of ["charmcord", "charmknot", "charmwasher", ...Array.from({ length: NEEDLES }, (_, i) => "launchneedle" + i)])
  PROP_M[m].thru = true;
// the brown package lying on the bench with its belt over it, buckled to the shelf
PROP_M.packageBelt = model(
  13,
  15,
  5,
  k => {
    k.bev(2, 10, 5, 10, 0, 3, 3, 1);
    k.box(2, 10, 5, 10, 0, 0, 15);
    k.box(7, 7, 5, 10, 0, 4, 13); // its own cord and seal
    k.box(7, 7, 7, 8, 4, 4, 2);
    for (const y of [1, 2, 3, 4, 11, 12, 13]) k.box(4, 5, y, y, y < 5 ? y - 1 : 14 - y, y < 5 ? y - 1 : 14 - y, 3); // the belt, down to the shelf on both sides
    k.box(4, 5, 5, 10, 4, 4, 3);
    k.box(3, 6, 9, 10, 4, 4, 13); // the buckle
  },
  64,
);
Object.assign(PROP_M.packageBelt, { dk: 2.5, vmin: 1.7 }); // (dark brown, as the package itself: 04-props)
// what you fly her by, between the seat and the console: on one foot plate a tall bare stick with cloth wound round its grip, and to its left the lever
// of her drive in its slotted box. With your hands on them they are drawn with your hands instead (18zf)
PROP_M.launchstick = model(
  30,
  12,
  32,
  k => {
    k.box(3, 26, 1, 10, 0, 1, 15);
    k.box(4, 25, 2, 9, 1, 1, 14);
    k.cyl(21, 5, 2.6, 2, 4, 15);
    k.box(21, 21, 5, 5, 5, 25, 13);
    k.box(20, 22, 4, 6, 26, 30, 1);
    for (const z of [27, 29]) k.box(20, 22, 4, 6, z, z, 3);
    k.box(5, 9, 2, 9, 2, 10, 14);
    k.box(7, 7, 2, 9, 11, 11, 0);
    k.box(7, 7, 5, 6, 11, 25, 13);
    k.box(6, 8, 4, 7, 26, 29, 4);
  },
  64,
);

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
  // a hatch's hand wheel on its door: five spokes and a worn yellow rim
  hatchWheel: model(
    22,
    6,
    44,
    k => {
      k.box(9, 12, 0, 3, 30, 33, 14);
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283;
        k.box(Math.round(10.5 + Math.cos(a) * 9), Math.round(10.5 + Math.cos(a) * 9), 3, 4, Math.round(31.5 + Math.sin(a) * 9), Math.round(31.5 + Math.sin(a) * 9), i % 5 ? 4 : 14); // prettier-ignore
      }
      for (let i = 0; i < 5; i++)
        for (let r = 1; r < 9; r++) {
          const a = (i / 5) * 6.283 + 0.3;
          k.box(Math.round(10.5 + Math.cos(a) * r), Math.round(10.5 + Math.cos(a) * r), 3, 3, Math.round(31.5 + Math.sin(a) * r), Math.round(31.5 + Math.sin(a) * r), 13); // prettier-ignore
        }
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

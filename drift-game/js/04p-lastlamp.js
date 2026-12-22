// ===== the raiders' hold: the last warm lamp =====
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
});

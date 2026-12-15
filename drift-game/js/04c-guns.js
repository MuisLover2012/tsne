// ===== guns: the kit, the eight base guns, the gun builder and the makers =====
// the guns you can hold, at fine scale (1/300 of a cell to a voxel): a 60 x 128 x 40 box, x across (centre 30), y forward
// (the grip at 48-58, the box's front at 127), z up; the line you aim along sits at z 27. Modern, clean shapes: slides
// with cut serrations, rails, open optics, slotted handguards, polymer furniture, with a glowing accent per gun.
// Colours: 0 black, 15 dark polymer, 14 gunmetal, 13 lit edges, 8 deep blue panels; 16+ glow (21 green, 27 cyan,
// 19 orange, 18 red). lh: where the left hand holds (the y of its palm). Each part list gets the kit below.
// the kit: B a box; R a round bar along y (cx, cz, r); notch cuts a row of dark slots
const gunKit = set => {
  const B = set,
    R = (cx, cz, r, y0, y1, c) => {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
          if ((x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) set(x, x, y0, y1, z, z, c);
    },
    notch = (x0, x1, y0, y1, z0, z1, step, c = 0) => {
      for (let y = y0; y <= y1; y += step) set(x0, x1, y, y, z0, z1, c);
    };
  return { B, R, notch };
};
// an open sight on top (a red dot or holographic): two posts and a hood, so you look through it, a glowing dot inside
const openSight = (B, y0, y1, glow) => {
  B(25, 35, y0, y1, 26, 26, 15); // its base
  B(25, 25, y0, y1, 26, 32, 15);
  B(35, 35, y0, y1, 26, 32, 15);
  B(25, 35, y0, y1, 33, 33, 14); // the hood
  B(26, 34, y1, y1, 33, 33, 13);
  B(30, 30, y1, y1, 27, 27, glow); // the dot, at the far end
};
// the stock: a polymer body from the grip back toward your shoulder, a rubber pad at the end
const stock = (B, notch, y0, y1) => {
  B(26, 34, y0, y1, 13, 24, 15);
  B(27, 33, y0 + 3, y1 - 6, 15, 21, 0); // a cut-out to lighten it
  B(25, 35, y0, y0 + 3, 10, 25, 0); // the pad
  notch(25, 35, y0, y0 + 3, 11, 24, 2, 15);
};
// a raked pistol grip below the receiver, with grip texture
const grip = (B, y, top = 13) => {
  for (let z = 0; z <= top; z++) {
    const k = Math.round((top - z) * 0.35);
    B(26, 34, y - k, y + 9 - k, z, z, z % 3 ? 15 : 0);
  }
};
const GUNS = {
  // the sidearm: a long slide with cut serrations, a frame with an accessory rail, a red-dot optic and a cyan line
  pistol: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(25, 35, 48, 94, 17, 25, 14); // the slide
    B(26, 34, 48, 94, 25, 25, 13);
    notch(25, 35, 50, 60, 19, 24, 2); // serrations, back
    notch(25, 35, 84, 90, 19, 24, 2); // and front
    B(25, 35, 52, 92, 13, 16, 15); // the frame
    notch(26, 34, 78, 90, 12, 12, 3, 14); // the rail under the front
    B(25, 25, 54, 90, 16, 16, 27);
    B(35, 35, 54, 90, 16, 16, 27); // a glowing line down both sides
    grip(B, 48);
    B(28, 32, 60, 72, 8, 9, 15);
    B(28, 32, 72, 72, 8, 12, 15); // trigger guard
    B(29, 31, 64, 65, 9, 12, 13); // trigger
    R(30, 21, 2, 94, 95, 0); // the muzzle
    openSight(B, 62, 72, 18);
    B(29, 31, 92, 93, 26, 27, 13); // front post
    k.supp = y => R(30, 21, 4.5, y, y + 26, 15); // a suppressor can on the muzzle
    k.at = { muz: 95, bore: 21, top: 26, under: 80, uz: 12, mag: 52, side: 70 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
    k.tape = [[44, 50]];
  },
  // a hand cannon: a long slide with a ported compensator, a heavy frame and orange accents (the gunslinger's)
  cannon: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 46, 104, 16, 25, 14);
    B(25, 35, 46, 104, 25, 25, 13);
    notch(24, 36, 48, 60, 18, 24, 2);
    B(24, 36, 104, 114, 17, 25, 15); // the compensator
    notch(27, 33, 105, 113, 25, 25, 3, 19); // ports glowing on top
    B(24, 36, 50, 100, 12, 15, 15);
    B(24, 24, 52, 100, 15, 15, 19);
    B(36, 36, 52, 100, 15, 15, 19);
    grip(B, 47);
    B(28, 32, 58, 72, 7, 8, 15);
    B(28, 32, 72, 72, 7, 11, 15);
    R(30, 21, 2.5, 114, 115, 0);
    openSight(B, 60, 70, 19);
    B(29, 31, 110, 111, 26, 27, 13);
    k.at = { muz: 115, bore: 21, top: 26, under: 92, uz: 11, mag: 52, side: 76 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
  },
  // a compact gun: a short receiver, a straight magazine, a vertical foregrip, a stub stock (run and gun)
  smg: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 44, 100, 14, 25, 14);
    B(25, 35, 44, 100, 25, 25, 13);
    notch(24, 36, 80, 98, 17, 22, 3); // vents
    B(24, 36, 46, 70, 14, 15, 8); // a blue panel
    B(27, 33, 26, 44, 18, 22, 15); // the stub stock
    B(26, 34, 24, 27, 14, 24, 0);
    grip(B, 50);
    B(27, 33, 68, 76, 1, 13, 15); // the magazine
    notch(27, 33, 68, 76, 2, 12, 2, 14);
    B(27, 33, 86, 91, 3, 13, 15); // foregrip
    notch(26, 34, 50, 98, 26, 26, 3, 15); // top rail
    openSight(B, 56, 66, 27);
    R(30, 20, 3, 100, 110, 15); // muzzle device, ported
    notch(27, 33, 102, 108, 22, 23, 3);
    B(24, 24, 74, 98, 23, 23, 27);
    B(36, 36, 74, 98, 23, 23, 27);
    k.at = { muz: 110, bore: 20, top: 27, under: 94, uz: 13, mag: 72, side: 70 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 88;
    k.tape = [[86, 91]];
  },
  // an assault rifle: a stock, a receiver with a full top rail, a curved magazine, a slotted handguard, a brake
  rifle: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 4, 42);
    B(24, 36, 40, 86, 13, 25, 14);
    B(25, 35, 40, 86, 25, 25, 13);
    B(36, 36, 46, 62, 18, 22, 0); // ejection port
    grip(B, 48);
    for (let z = 0; z <= 13; z++) B(27, 33, 66 + ((13 - z) >> 1), 74 + ((13 - z) >> 1), z, z, z % 4 ? 15 : 14); // curved magazine
    B(25, 35, 86, 118, 14, 24, 15); // handguard
    for (let y = 89; y < 116; y += 6) B(25, 35, y, y + 2, 17, 20, 0); // its slots
    notch(26, 34, 40, 118, 26, 26, 3, 15);
    R(30, 20, 2, 118, 122, 14);
    R(30, 20, 3, 122, 127, 15); // muzzle brake
    notch(28, 32, 123, 126, 22, 23, 2);
    openSight(B, 56, 66, 21);
    B(29, 31, 114, 115, 27, 30, 14);
    B(24, 24, 88, 116, 22, 22, 21);
    B(36, 36, 88, 116, 22, 22, 21);
    k.at = { muz: 127, bore: 20, top: 27, under: 108, uz: 13, mag: 70, side: 72 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 98;
    k.tape = [
      [100, 106],
      [66, 70],
    ];
  },
  // a long rifle on a chassis: a skeleton stock, a box magazine, a bolt with a ball knob, a slotted forend, a big
  // scope on a raised mount, and a long suppressor (the marksman's)
  sniper: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(27, 33, 4, 40, 22, 25, 15); // skeleton stock: top bar, bottom bar, pad
    B(27, 33, 4, 34, 12, 14, 15);
    B(27, 33, 18, 22, 14, 22, 15);
    B(26, 34, 2, 5, 10, 26, 0);
    B(25, 35, 40, 78, 13, 24, 14); // the action
    B(36, 38, 50, 52, 19, 20, 13);
    R(41, 19.5, 2, 49, 53, 15); // bolt handle and knob
    grip(B, 46);
    B(27, 33, 62, 72, 3, 13, 15); // box magazine
    B(25, 35, 78, 112, 14, 23, 14); // forend
    for (let y = 81; y < 110; y += 5) B(25, 35, y, y + 2, 17, 19, 0);
    notch(26, 34, 40, 110, 24, 24, 3, 15); // rail
    R(30, 19, 1.6, 112, 116, 13); // the barrel
    R(30, 19, 4, 104, 127, 15); // the suppressor
    B(28, 32, 54, 56, 25, 29, 15);
    B(28, 32, 82, 84, 25, 29, 15); // scope rings
    R(30, 32, 3, 48, 96, 15); // scope tube
    R(30, 32, 4, 44, 52, 14); // eyepiece
    R(30, 32, 5, 88, 100, 14); // objective bell
    R(30, 32, 3.5, 100, 100, 18); // its lens, glowing red
    B(29, 31, 66, 70, 36, 37, 13); // turret
    B(26, 34, 92, 108, 10, 12, 0); // folded bipod
    k.at = { muz: 127, bore: 19, top: 37, under: 100, uz: 13, mag: 67, side: 64 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 90;
    k.tape = [
      [14, 20],
      [110, 114],
    ];
  },
  // a pump scatter gun: a box magazine, a perforated heat shield over the barrel, a ribbed pump on the tube
  // under it, ghost-ring sights (the breacher's)
  scatter: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 6, 44);
    B(24, 36, 42, 76, 12, 25, 15); // receiver
    B(25, 35, 42, 76, 25, 25, 14);
    grip(B, 47);
    B(26, 34, 58, 70, 0, 12, 15); // box magazine
    notch(26, 34, 58, 70, 2, 11, 3, 14);
    R(30, 21, 3, 76, 126, 14); // barrel
    R(30, 21, 4.5, 78, 112, 15); // heat shield
    for (let y = 80; y < 110; y += 4) B(25, 35, y, y + 1, 22, 24, 0); // its holes
    R(30, 12.5, 3, 76, 114, 15); // magazine tube
    R(30, 12.5, 4.5, 86, 106, 14); // the pump
    notch(25, 35, 87, 105, 8, 9, 2, 15);
    R(30, 21, 2, 126, 127, 0);
    B(26, 34, 62, 64, 26, 30, 14);
    B(29, 31, 62, 64, 28, 29, 255); // ghost ring
    B(29, 31, 120, 121, 26, 28, 19);
    B(24, 24, 46, 72, 18, 18, 19);
    B(36, 36, 46, 72, 18, 18, 19);
    k.at = { muz: 127, bore: 21, top: 26, under: 110, uz: 8, mag: 64, side: 62 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 96;
    k.tape = [
      [20, 26],
      [114, 118],
    ];
  },
  // a light machine gun: a stock, a big receiver with a top cover rail, a carry handle, an ammo box hung under the
  // left side, a heavy barrel with a gas tube, a tall front sight and a folded bipod (the juggernaut's)
  heavy: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 2, 38);
    B(22, 38, 36, 88, 12, 27, 14); // receiver
    B(23, 37, 36, 88, 27, 27, 13);
    notch(24, 36, 40, 86, 28, 28, 3, 15); // top cover rail
    B(21, 21, 50, 80, 16, 24, 15); // feed tray, left
    grip(B, 46);
    B(12, 26, 54, 78, 0, 13, 15); // the ammo box
    B(12, 12, 56, 76, 6, 7, 19); // its glowing band
    B(13, 25, 54, 54, 2, 12, 14);
    B(29, 31, 76, 80, 28, 34, 15);
    B(27, 33, 70, 84, 34, 36, 14); // carry handle
    B(24, 36, 88, 100, 14, 24, 15); // handguard
    R(30, 21, 3.5, 100, 127, 14); // the barrel
    R(30, 14, 2, 88, 120, 15); // gas tube
    R(30, 21, 4.5, 118, 127, 15); // flash hider
    notch(28, 32, 119, 126, 24, 25, 2);
    B(29, 31, 112, 114, 25, 31, 14); // front sight
    B(28, 32, 112, 114, 31, 31, 13);
    openSight(B, 50, 60, 19);
    B(26, 34, 96, 120, 9, 11, 0); // folded bipod
    B(38, 38, 40, 86, 20, 20, 19);
    k.at = { muz: 127, bore: 21, top: 29, under: 100, uz: 9, mag: 66, side: 74 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 94;
    k.tape = [
      [88, 92],
      [10, 16],
    ];
  },
  // a smart gun: a bulky pistol with a sensor block that tracks targets and a cyan glow (the augment's)
  smart: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 46, 96, 15, 25, 14);
    B(25, 35, 46, 96, 25, 25, 13);
    notch(24, 36, 48, 58, 18, 24, 2);
    B(24, 36, 50, 92, 12, 15, 8);
    B(24, 24, 50, 92, 15, 15, 27);
    B(36, 36, 50, 92, 15, 15, 27);
    grip(B, 47);
    B(28, 32, 58, 72, 7, 8, 15);
    B(28, 32, 72, 72, 7, 11, 15);
    B(26, 34, 76, 92, 26, 31, 15); // the sensor block
    B(27, 33, 92, 92, 27, 30, 27);
    openSight(B, 58, 68, 27);
    R(30, 20, 2.5, 96, 97, 0);
    k.at = { muz: 97, bore: 20, top: 32, under: 86, uz: 12, mag: 52, side: 72 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
  },
};

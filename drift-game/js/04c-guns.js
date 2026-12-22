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
  B(25, 35, y0, y0 + 3, 10, 25, 15); // the pad
  notch(25, 35, y0, y0 + 3, 11, 24, 2, 14);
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
// ===== the gun builder: a body from pieces, so every variant has its own shape =====
// A body (WBODY in 15a) names one of each piece: recv (the receiver), barrel, stock, mag, grip, fore (under the
// barrel), sight, plus where they sit: r0-r1 the receiver's length, muz the muzzle, top its top, magY the magazine.
// The bore is always at z 20 and the grip at y gy (about 47) so your hands fit. Pieces draw with the kit (gunKit).
const BORE = 20;
// a disc in the y-z plane (a drum magazine), x from x0 to x1
const discYZ = (B, x0, x1, cy, cz, r, c, rim) => {
  for (let z = Math.floor(cz - r); z <= cz + r; z++)
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      if ((y - cy) ** 2 + (z - cz) ** 2 <= r * r)
        B(x0, x1, y, y, z, z, rim && (y - cy) ** 2 + (z - cz) ** 2 > (r - 1.5) ** 2 ? rim : c);
};
const RECVS = {
  // a flat slide or receiver with serrations at the back
  slab: ({ B, notch }, b) => {
    B(25, 35, b.r0, b.r1, 14, b.top, 14);
    B(26, 34, b.r0, b.r1, b.top, b.top, 13);
    notch(25, 35, b.r0 + 2, b.r0 + 10, 17, b.top - 1, 2);
  },
  // a round pipe with welded bands
  tube: ({ R, B }, b) => {
    R(30, BORE, 5.5, b.r0, b.r1, 14);
    for (let y = b.r0 + 3; y < b.r1; y += 9) R(30, BORE, 6, y, y + 1, 0);
    B(27, 33, b.r0, b.r1, 13, 15, 15);
  },
  // a tall closed box, panel lines down it
  box: ({ B, notch }, b) => {
    B(24, 36, b.r0, b.r1, 12, b.top + 3, 15);
    B(25, 35, b.r0, b.r1, b.top + 3, b.top + 3, 14);
    notch(24, 36, b.r0 + 4, b.r1 - 4, b.top - 2, b.top - 2, 1, 8);
    B(24, 24, b.r0 + 6, b.r1 - 6, 16, 18, 8);
    B(36, 36, b.r0 + 6, b.r1 - 6, 16, 18, 8);
  },
  // an open frame: two rails and posts, the works showing through
  skel: ({ B, R }, b) => {
    B(25, 35, b.r0, b.r1, b.top - 1, b.top, 14);
    B(25, 35, b.r0, b.r1, 13, 15, 14);
    for (let y = b.r0; y <= b.r1; y += 9) B(25, 35, y, y + 1, 15, b.top, 14);
    R(30, BORE, 2.5, b.r0, b.r1, 0);
  },
  // a receiver with a carry handle on top
  hump: (k, b) => {
    RECVS.slab(k, b);
    k.B(28, 32, b.r0 + 8, b.r1 - 8, b.top + 5, b.top + 6, 14);
    k.B(28, 32, b.r0 + 8, b.r0 + 10, b.top, b.top + 5, 14);
    k.B(28, 32, b.r1 - 10, b.r1 - 8, b.top, b.top + 5, 14);
  },
  // a revolver: a frame, a big fluted cylinder, a top strap
  revolver: ({ B, R }, b) => {
    B(26, 34, b.r0, b.r1, 13, 18, 14);
    B(27, 33, b.r0, b.r1, 24, 26, 14);
    R(30, BORE, 7, b.r0 + 12, b.r0 + 26, 13);
    for (let a = 0; a < 6; a++) R(30 + Math.cos(a) * 6.5, BORE + Math.sin(a) * 6.5, 1.2, b.r0 + 14, b.r0 + 24, 0);
    B(26, 34, b.r0, b.r0 + 6, 18, 26, 14); // the hammer end
    B(29, 31, b.r0 - 3, b.r0, 24, 28, 13); // the hammer
  },
  // a sleek wedge, tall at the back and low at the front
  wedge: ({ B }, b) => {
    for (let y = b.r0; y <= b.r1; y++) {
      const t = Math.round(b.top + 3 - ((y - b.r0) / (b.r1 - b.r0)) * 7);
      B(25, 35, y, y, 13, t, 15);
      B(26, 34, y, y, t, t, 13);
    }
    B(25, 25, b.r0 + 4, b.r1 - 4, 17, 17, 27);
    B(35, 35, b.r0 + 4, b.r1 - 4, 17, 17, 27);
  },
};
const BARRELS = {
  plain: ({ R }, b) => {
    R(30, BORE, 2, b.r1, b.muz, 14);
    R(30, BORE, 1, b.muz, b.muz, 0);
  },
  // thick, with dark flutes along it
  heavy: ({ R, B }, b) => {
    R(30, BORE, 3.4, b.r1, b.muz, 14);
    B(30, 30, b.r1 + 2, b.muz - 2, BORE + 3, BORE + 3, 0);
    B(26, 26, b.r1 + 2, b.muz - 2, BORE, BORE, 0);
    B(34, 34, b.r1 + 2, b.muz - 2, BORE, BORE, 0);
    R(30, BORE, 1.4, b.muz, b.muz, 0);
  },
  // a fat slotted shroud (or a built-in suppressor)
  shroud: ({ R, B }, b) => {
    R(30, BORE, 4.5, b.r1, b.muz, 15);
    for (let y = b.r1 + 3; y < b.muz - 2; y += 5) B(24, 36, y, y + 1, BORE - 1, BORE + 1, 0);
    R(30, BORE, 1.5, b.muz, b.muz, 0);
  },
  // an old cooling jacket full of holes, a thin barrel poking out
  jacket: ({ R, B }, b) => {
    R(30, BORE, 5, b.r1, b.muz - 8, 14);
    for (let y = b.r1 + 2; y < b.muz - 10; y += 4) for (const z of [BORE - 3, BORE + 2]) B(24, 36, y, y + 1, z, z + 1, 0);
    R(30, BORE, 2, b.muz - 8, b.muz, 13);
  },
  // two barrels, one over the other
  twin: ({ R }, b) => {
    R(30, BORE, 2.6, b.r1, b.muz, 14);
    R(30, BORE - 5, 2.6, b.r1, b.muz - 2, 14);
    R(30, BORE, 1.2, b.muz, b.muz, 0);
    R(30, BORE - 5, 1.2, b.muz - 2, b.muz - 2, 0);
  },
  // three barrels in a triangle
  triple: ({ R }, b) => {
    for (const [x, z] of [
      [30, BORE + 2],
      [27, BORE - 2],
      [33, BORE - 2],
    ])
      R(x, z, 2, b.r1, b.muz, 14);
  },
  // glowing magnetic rings along the barrel
  coil: ({ R }, b) => {
    R(30, BORE, 2, b.r1, b.muz, 13);
    for (let y = b.r1 + 2; y < b.muz - 1; y += 5) R(30, BORE, 4.5, y, y + 1, 27);
  },
  // two flat prongs with a glowing line between: a rail gun
  rail: ({ B }, b) => {
    B(25, 26, b.r1, b.muz, BORE - 4, BORE + 4, 14);
    B(34, 35, b.r1, b.muz, BORE - 4, BORE + 4, 14);
    B(27, 33, b.r1, b.r1 + 6, BORE - 4, BORE - 3, 14);
    B(30, 30, b.r1, b.muz - 2, BORE, BORE, 27);
  },
  // a bell that widens to the muzzle (a flame or shot spreader)
  bell: ({ R }, b) => {
    for (let y = b.r1; y <= b.muz; y++) R(30, BORE, 2.5 + Math.max(0, (y - (b.muz - 14)) * 0.3), y, y, 14);
    R(30, BORE, 3, b.muz, b.muz, 0);
  },
  // several barrels round a hub (a spinning gun)
  rotary: ({ R }, b) => {
    for (let a = 0; a < 6; a++) R(30 + Math.cos(a) * 3.8, BORE + Math.sin(a) * 3.8, 1.3, b.r1, b.muz, 14);
    R(30, BORE, 5, b.r1 + 4, b.r1 + 6, 15);
    R(30, BORE, 5, b.muz - 6, b.muz - 4, 15);
  },
};
// stocks run back from the receiver (r0) toward your shoulder (y 2)
const STOCKS = {
  none: () => {},
  solid: ({ B }, b) => {
    for (let y = 3; y < b.r0; y++) B(26, 34, y, y, Math.round(9 + ((y - 3) / b.r0) * 5), BORE + 4, 15);
    B(25, 35, 3, 5, 8, BORE + 5, 15);
  },
  skel: ({ B }, b) => {
    B(27, 33, 4, b.r0, BORE + 2, BORE + 4, 15);
    for (let y = 4; y < b.r0; y++)
      B(27, 33, y, y, Math.round(10 + ((y - 4) / b.r0) * 4), Math.round(11 + ((y - 4) / b.r0) * 4), 15);
    B(25, 35, 3, 6, 9, BORE + 5, 15);
  },
  wire: ({ B }, b) => {
    B(29, 31, 8, b.r0, BORE + 3, BORE + 3, 13);
    B(29, 31, 8, b.r0, 13, 13, 13);
    B(27, 33, 7, 8, 13, BORE + 3, 13);
  },
  tube: ({ R, B }, b) => {
    R(30, BORE + 1, 2.5, 14, b.r0, 14);
    B(26, 34, 8, 14, 11, BORE + 5, 15);
    B(25, 35, 7, 8, 10, BORE + 6, 15);
  },
  thumb: ({ B }, b) => {
    for (let y = 3; y < b.r0; y++) B(26, 34, y, y, 9, BORE + 4, 15);
    B(25, 35, 3, 5, 8, BORE + 5, 15);
    B(26, 34, 14, b.r0 - 6, 13, BORE, 255); // the thumbhole
  },
  brace: ({ B }, b) => {
    B(28, 32, b.r0 - 16, b.r0, BORE - 2, BORE + 2, 15);
    B(26, 34, b.r0 - 18, b.r0 - 16, 12, BORE + 3, 15);
  },
};
// magazines (y: magY, the middle of it)
const MAGS = {
  none: () => {},
  grip: ({ B }, b) => B(26, 34, b.gy - 6, b.gy + 4, 0, 1, 13), // a base plate under the grip
  straight: ({ B, notch }, b) => {
    B(27, 33, b.magY - 4, b.magY + 4, 1, 13, 15);
    notch(27, 33, b.magY - 4, b.magY + 4, 2, 12, 3, 14);
  },
  curved: ({ B }, b) => {
    for (let z = 0; z <= 13; z++) B(27, 33, b.magY - 4 + ((13 - z) >> 1), b.magY + 4 + ((13 - z) >> 1), z, z, z % 4 ? 15 : 14);
  },
  box: ({ B }, b) => {
    B(25, 35, b.magY - 8, b.magY + 8, 0, 13, 15);
    B(25, 35, b.magY - 8, b.magY + 8, 6, 6, 14);
  },
  drum: ({ B }, b) => discYZ(B, 23, 37, b.magY, 6, 8, 15, 14),
  // a flat pan on top
  pan: ({ B }, b) => {
    for (let x = 18; x <= 42; x++)
      for (let y = b.magY - 12; y <= b.magY + 12; y++)
        if ((x - 30) ** 2 + (y - b.magY) ** 2 <= 144)
          B(x, x, y, y, b.top + 1, b.top + 3, (x - 30) ** 2 + (y - b.magY) ** 2 > 110 ? 14 : 15);
  },
  // sticking straight out of the left side
  side: ({ B }, b) => {
    B(36, 50, b.magY - 3, b.magY + 3, BORE - 3, BORE + 2, 15);
    B(48, 50, b.magY - 4, b.magY + 4, BORE - 4, BORE + 3, 14);
  },
  // a tube under the barrel
  tube: ({ R }, b) => R(30, BORE - 6, 2.5, b.r1, b.muz - 8, 14),
  // along the top, from the back
  top: ({ B }, b) => {
    B(26, 34, b.r0, b.r1 - 4, b.top + 1, b.top + 4, 15);
    B(27, 33, b.r0, b.r1 - 4, b.top + 4, b.top + 4, 8);
  },
  // a box on the side feeding a belt of rounds
  belt: ({ B }, b) => {
    B(36, 46, b.magY - 9, b.magY + 9, 2, 16, 15);
    for (let z = 4; z < 18; z += 2) B(34, 36, b.magY - 2, b.magY + 2, z, z, 4);
  },
};
const GRIPS = {
  raked: ({ B }, b) => grip(B, b.gy),
  vertical: ({ B }, b) => B(27, 33, b.gy + 2, b.gy + 9, 0, 13, 15),
  // a grip joined to the stock below your hand
  wrap: ({ B }, b) => {
    grip(B, b.gy);
    B(27, 33, Math.max(4, b.gy - 22), b.gy - 4, 0, 2, 15);
  },
};
const FORES = {
  none: () => {},
  vgrip: ({ B }, b) => B(27, 33, b.lh - 3, b.lh + 3, 2, 13, 15),
  pump: ({ B, notch }, b) => {
    B(24, 36, b.lh - 8, b.lh + 8, 10, 15, 15);
    notch(24, 36, b.lh - 7, b.lh + 7, 10, 15, 2, 0);
  },
  guard: ({ B }, b) => {
    B(25, 35, b.r1, b.muz - 10, 14, BORE + 5, 15);
    for (let y = b.r1 + 3; y < b.muz - 12; y += 6) B(25, 35, y, y + 2, 17, BORE, 0);
  },
  bipod: ({ B }, b) => {
    B(26, 26, b.muz - 26, b.muz - 6, 12, 13, 14);
    B(34, 34, b.muz - 26, b.muz - 6, 12, 13, 14);
    B(25, 35, b.muz - 6, b.muz - 5, 12, 17, 14);
  },
};
// Each sets b.eye, the height of the line you look along when aiming (continuous z), and b.eyeY, where the front post
// or reticle sits; gunModel keeps that line clear behind it, and the first-person view puts your eye on it
const SIGHTS = {
  // a rear notch and a front post standing up to the same line (a gun without its own sight gets these)
  iron: ({ B }, b) => {
    B(27, 33, b.r0 + 8, b.r0 + 9, b.top + 1, b.top + 3, 13);
    B(29, 31, b.r0 + 8, b.r0 + 9, b.top + 2, b.top + 3, 255);
    B(29, 31, b.muz - 3, b.muz - 2, BORE + 2, b.top + 2, 13);
    B(29, 31, b.muz - 3, b.muz - 2, b.top + 2, b.top + 2, 18); // a glowing tip to put on the target
    b.eye = b.top + 3;
    b.eyeY = b.muz - 3;
    b.sy0 = b.r0 + 8;
  },
  dot: ({ B }, b) => {
    const y0 = b.r0 + 12,
      z = b.top + 1;
    B(25, 35, y0, y0 + 10, z, z, 15);
    B(25, 25, y0, y0 + 10, z, z + 6, 15);
    B(35, 35, y0, y0 + 10, z, z + 6, 15);
    B(25, 35, y0, y0 + 10, z + 7, z + 7, 14);
    B(30, 30, y0 + 10, y0 + 10, z + 2, z + 2, 18);
    b.eye = z + 2.5;
    b.eyeY = y0 + 10;
    b.sy0 = y0;
  },
  holo: ({ B }, b) => {
    const y0 = b.r0 + 10,
      z = b.top + 1;
    B(24, 36, y0, y0 + 14, z, z + 1, 15);
    B(24, 24, y0 + 8, y0 + 14, z, z + 8, 15);
    B(36, 36, y0 + 8, y0 + 14, z, z + 8, 15);
    B(24, 36, y0 + 8, y0 + 14, z + 9, z + 9, 15);
    B(30, 30, y0 + 14, y0 + 14, z + 4, z + 4, 27);
    b.eye = z + 4.5;
    b.eyeY = y0 + 14;
    b.sy0 = y0;
  },
  scope: (k, b) => {
    const { R, B } = k;
    const z = b.top + 6;
    B(28, 32, b.r0 + 12, b.r0 + 14, b.top, z, 15);
    B(28, 32, b.r1 - 8, b.r1 - 6, b.top, z, 15);
    R(30, z, 3, b.r0 + 6, b.r1, 15);
    R(30, z, 4, b.r1, b.r1 + 6, 14);
    R(30, z, 2, b.r1 + 6, b.r1 + 6, 9);
    scopeBore(k, z, b.r0 + 6, b.r1 + 6);
    b.eye = z;
    b.eyeY = b.r1 + 6;
    b.sy0 = b.r0 + 6;
  },
  longscope: (k, b) => {
    const { R, B } = k;
    const z = b.top + 7;
    B(28, 32, b.r0 + 10, b.r0 + 12, b.top, z, 15);
    B(28, 32, b.r1 - 4, b.r1 - 2, b.top, z, 15);
    R(30, z, 3.4, b.r0 - 4, b.r1 + 14, 15);
    R(30, z, 5, b.r1 + 14, b.r1 + 24, 14);
    R(30, z, 3, b.r1 + 24, b.r1 + 24, 9);
    R(30, z, 4, b.r0 - 6, b.r0 - 4, 14);
    R(36, z, 1.5, b.r0 + 20, b.r0 + 24, 14); // the side turret
    scopeBore(k, z, b.r0 - 6, b.r1 + 24);
    b.eye = z;
    b.eyeY = b.r1 + 24;
    b.sy0 = b.r0 - 6;
  },
};
SIGHTS.none = SIGHTS.iron;
// a scope you can look down: the tube hollow, a red dot on the far lens
function scopeBore({ R }, z, y0, y1) {
  R(30, z, 1.6, y0, y1, 255);
  R(30, z, 1.6, y1, y1, 9);
  R(30, z, 0.6, y1, y1, 18);
}
// the far end of whatever stands round the bore line (barrel, can, compensator, a pipe a maker added): where shots leave
function muzzleEnd(g, bore) {
  for (let y = 145; y > 0; y--)
    for (let z = bore - 2; z <= bore + 2; z++) for (let x = 28; x <= 32; x++) if (g[(z * 146 + y) * 60 + x] !== 255) return y + 1;
  return 104;
}
// build a body: the pieces, a trigger and guard, then where add-on parts and the left hand go
function gunBody(k, body) {
  const b = {
    recv: "slab",
    barrel: "plain",
    stock: "none",
    mag: "straight",
    grip: "raked",
    fore: "none",
    sight: "iron",
    gy: 47,
    top: 25,
    ...body,
  };
  b.r0 = b.r0 ?? b.gy - 4;
  b.r1 = b.r1 ?? b.gy + 40;
  b.muz = Math.min(127, b.muz ?? b.r1 + 22);
  b.magY = b.magY ?? b.gy + 22;
  b.lh = b.fore === "vgrip" || b.fore === "pump" ? (b.lhY ?? b.r1 + 6) : b.muz > 108 ? b.r1 + 10 : 0;
  RECVS[b.recv](k, b);
  BARRELS[b.barrel](k, b);
  STOCKS[b.stock](k, b);
  if (!k.nomag) MAGS[b.mag](k, b);
  GRIPS[b.grip](k, b);
  FORES[b.fore](k, b);
  SIGHTS[b.sight](k, b);
  if (!b.bolt && b.recv !== "revolver" && b.mag !== "grip") k.B(21, 24, b.r0 + 14, b.r0 + 18, BORE, BORE + 2, 13); // a charging handle, on the left
  if (b.bolt) k.R(41, BORE - 1, 2, b.r0 + 4, b.r0 + 8, 15); // a bolt handle and knob
  k.B(28, 32, b.gy + 12, b.gy + 24, 7, 8, 15);
  k.B(28, 32, b.gy + 24, b.gy + 24, 7, 12, 15); // the trigger guard
  k.B(29, 31, b.gy + 16, b.gy + 17, 9, 12, 13); // the trigger
  k.supp = y => k.R(30, BORE, 4.5, y, y + 20, 15);
  k.at = {
    muz: b.muz + 1,
    bore: BORE,
    top: b.top + 1,
    under: Math.round((b.r1 + b.muz) / 2),
    uz: 12,
    mag: b.magY,
    side: Math.round((b.r0 + b.r1) / 2),
    gy: b.gy,
    r0: b.r0,
    r1: b.r1,
    eye: b.eye,
    eyeY: b.eyeY,
    sy0: b.sy0,
  };
  k.lh = b.lh;
}
// the add-on parts that still go on a built body (the big ones, like drums and scopes, are pieces of the body now)
const SMALL_PARTS = ["light", "laser", "cables", "plate", "fins", "spike", "antenna", "comp", "tubes", "cells", "tank", "supp"];
// add-on parts, so the variants of one type look different: each is drawn round the type's anchor points (k.at).
// Scrap-built and rugged: welded plates, cables, cans, fins, drums. c is the variant's glow
const GUN_PARTS = {
  // a fat suppressor can with ribbed bands
  supp: ({ B, R }, a) => {
    R(30, a.bore, 4.5, a.muz, a.muz + 20, 15);
    for (let y = a.muz + 2; y < a.muz + 20; y += 5) R(30, a.bore, 5, y, y, 14);
  },
  // a blocky compensator with side ports
  comp: ({ B }, a) => {
    B(25, 35, a.muz, a.muz + 8, a.bore - 4, a.bore + 4, 14);
    for (let y = a.muz + 1; y < a.muz + 8; y += 3) B(24, 36, y, y, a.bore - 1, a.bore + 2, 0);
  },
  // a long barrel sticking out past the muzzle
  barrel: ({ R }, a) => R(30, a.bore, 2, a.muz, Math.min(136, a.muz + 16), 13),
  // a round drum magazine hung under the gun
  drum: ({ R, B }, a, c) => {
    for (let x = 22; x <= 38; x++)
      for (let z = 0; z <= 14; z++)
        for (let y = a.mag - 8; y <= a.mag + 8; y++)
          if ((y - a.mag) ** 2 + (z - 7) ** 2 <= 56) B(x, x, y, y, z, z, x === 22 || x === 38 ? 14 : 15);
    B(21, 21, a.mag - 1, a.mag + 1, 4, 10, c);
  },
  // a box of glowing cells on the side (power packs, self-printers)
  cells: ({ B }, a, c) => {
    B(37, 42, a.side - 8, a.side + 8, 12, 22, 15);
    for (let y = a.side - 6; y <= a.side + 6; y += 4) B(43, 43, y, y + 1, 14, 20, c);
  },
  // glowing coils round the barrel (magnetic rounds)
  coils: ({ R }, a, c) => {
    for (let y = a.muz - 30; y < a.muz; y += 6) R(30, a.bore, 5, y, y + 1, c);
  },
  // three barrels in a cluster that spin up
  spinner: ({ R, B }, a) => {
    for (const [dx, dz] of [
      [0, 3],
      [-3, -2],
      [3, -2],
    ])
      R(30 + dx, a.bore + dz, 1.6, a.muz - 28, Math.min(136, a.muz + 6), 14);
    R(30, a.bore, 5.5, a.muz - 6, a.muz - 4, 15);
    R(30, a.bore, 5.5, a.muz - 24, a.muz - 22, 15);
  },
  // a blade under the muzzle
  spike: ({ B }, a) => {
    for (let y = 0; y < 16; y++) B(30, 31, a.muz - 4 + y, a.muz - 4 + y, a.bore - 6 + (y >> 2), a.bore - 3, y > 12 ? 12 : 13);
  },
  // a torch under the front, its lens glowing
  light: ({ R, B }, a, c) => {
    R(30, a.uz - 2, 3, a.under - 8, a.under + 4, 15);
    R(30, a.uz - 2, 2.5, a.under + 5, a.under + 5, c);
  },
  // a laser box on the side, with its emitter lit
  laser: ({ B }, a, c) => {
    B(37, 40, a.under - 6, a.under + 6, a.bore - 3, a.bore + 1, 15);
    B(38, 39, a.under + 7, a.under + 7, a.bore - 2, a.bore, c);
  },
  // a scrap plate welded on the side, with bolts
  plate: ({ B }, a) => {
    B(18, 21, a.side - 14, a.side + 14, 12, 25, 14);
    for (const y of [a.side - 12, a.side + 12]) for (const z of [14, 23]) B(17, 17, y, y, z, z, 13);
    B(17, 17, a.side - 13, a.side + 13, 18, 18, 1); // a weld seam
  },
  // heat-sink fins across the top of the barrel
  fins: ({ B }, a) => {
    for (let y = a.muz - 26; y < a.muz - 2; y += 3) B(24, 36, y, y, a.bore + 2, a.top - 1, 13);
  },
  // cables looping from the body to the front
  cables: ({ B }, a, c) => {
    for (let y = a.side - 20; y < a.muz - 6; y++) {
      const z = a.bore - 6 - Math.round(3 * Math.sin(((y - a.side) / 30) * Math.PI));
      B(38, 39, y, y, z, z + 1, 2);
      if (y % 9 === 0) B(38, 39, y, y, z, z + 1, c);
    }
  },
  // a fuel can on the side, its gauge glowing (burning rounds)
  tank: ({ R, B }, a, c) => {
    for (let x = 38; x <= 44; x++)
      for (let z = 8; z <= 22; z++)
        for (let y = a.side - 10; y <= a.side + 10; y++) if ((x - 41) ** 2 + (z - 15) ** 2 <= 12) B(x, x, y, y, z, z, 2);
    B(45, 45, a.side - 2, a.side + 2, 14, 16, c);
  },
  // an ammo belt hanging from the side
  belt: ({ B }, a) => {
    for (let y = a.side - 18; y < a.side + 4; y += 3) B(16, 20, y, y + 1, 2, 12 - ((y - a.side + 18) >> 2), 13);
  },
  // a short scope on top
  scope: ({ R }, a, c) => {
    R(30, a.top + 4, 2.5, a.side - 12, a.side + 10, 15);
    R(30, a.top + 4, 3.5, a.side + 8, a.side + 12, 14);
    R(30, a.top + 4, 2.5, a.side + 12, a.side + 12, c);
  },
  // an antenna and sensor dish on top (tracking)
  antenna: ({ B }, a, c) => {
    B(33, 34, a.side - 2, a.side - 1, a.top, a.top + 10, 14);
    B(31, 36, a.side - 3, a.side, a.top + 10, a.top + 11, 13);
    B(33, 34, a.side - 2, a.side - 1, a.top + 12, a.top + 12, c);
  },
  // a vertical foregrip under the front
  grip2: ({ B }, a) => B(27, 33, a.under - 3, a.under + 3, Math.max(0, a.uz - 12), a.uz, 15),
  // a skeleton stock frame sticking back (scrap tubes)
  tubes: ({ B }, a) => {
    B(27, 28, 10, 46, 22, 23, 14);
    B(32, 33, 10, 46, 14, 15, 14);
    B(26, 34, 8, 11, 12, 25, 0);
  },
};
// your arms and gloves, in the voxels of the gun (x across, y forward, z up). Round a gun they are built into its model
// (gunArms); the same pieces, built on their own, are the free hands of first person (13s-hands)
const armKit = (set, lk) => {
  const sk = lk.glove ?? lk.skin,
    sl = lk.suit ?? 9,
    dim = NEXT[sl]; // the sleeve is the suit's darker shade, so an arm this close doesn't outshine the room
  // a round forearm that thins toward the wrist: a stripe in the suit's colour along its top, creases across it, a
  // cuff, then the glove. It runs from the elbow (x0, y0, z0) to the wrist (x1, y1, z1), starting back at y = from
  const tube = (x0, x1, y0, y1, z0, z1, from) => {
      for (let y = from; y <= y1; y++) {
        const t = (y - y0) / (y1 - y0),
          x = Math.round(x0 + (x1 - x0) * t),
          z = Math.round(z0 + (z1 - z0) * t),
          cuff = t > 0.7 && t <= 0.82,
          crease = t < 0.7 && (((y - y0 + YOFF) % 9) + 9) % 9 < 2,
          r = 7.6 - Math.max(t, -0.2) * 2.4 + (cuff ? 1 : crease ? -0.8 : 0);
        for (let d = -Math.floor(r); d <= r; d++) {
          const w = Math.round(Math.sqrt(r * r - d * d)),
            glove = t > 0.82,
            c = glove ? ((((y1 - y) % 7) + 7) % 7 === 5 ? NEXT[sk] : sk) : cuff ? 15 : crease ? NEXT[dim] : dim; // (the glove's wrist is ribbed)
          set(x - w, x + w, y, y, z + d, z + d, c);
          if (d > r - 2.5 && c === dim) set(x - 1, x + 1, y, y, z + d, z + d, sl);
        }
      }
    },
    // a hand's block with its long edges rounded off, a dark strap round the glove near its wrist end
    palm = (x0, x1, y0, y1, z0, z1, c = sk) => {
      for (const [a, b, col] of [
        [y0, y1, c],
        [y0 + 2, y1 - y0 < 8 ? y0 + 1 : y0 + 3, NEXT[c]], // (nothing on a finger's short piece)
      ]) {
        set(x0 + 1, x1 - 1, a, b, z0, z1, col);
        set(x0, x1, a, b, z0 + 1, z1 - 1, col);
      }
    },
    // the hand at rest on a gun: the right one (side 1) on the grip; the left one (-1) under the grip of a pistol, or
    // on the forend at y = lh
    rest = (side, lh) => {
      if (side > 0) {
        palm(24, 36, 46, 58, 2, 14); // round the grip
        set(22, 23, 58, 68, 15, 17, sk); // the thumb along the side
        set(36, 37, 62, 66, 9, 11, sk); // trigger finger
      } else if (!lh) {
        palm(20, 30, 48, 60, 0, 10); // cupping the right
        set(24, 36, 58, 60, 2, 12, sk);
      } else {
        palm(23, 37, lh - 6, lh + 6, 6, 13); // on the forend
        for (let y = lh - 5; y <= lh + 4; y += 3) set(36, 38, y, y + 1, 13, 19, sk); // four fingers up its side
      }
    };
  return { sk, sl, tube, palm, rest };
};
// where each arm comes from at rest round a gun: its elbow (off the bottom corners) and its wrist
const armRest = (side, lh) =>
  side > 0 ? { e: [52, 0, 0], w: [33, 44, 6] } : lh ? { e: [4, 0, 0], w: [26, lh - 8, 10] } : { e: [6, 0, 0], w: [26, 44, 4] };
// your arms and hands round a gun. The forearms run back past your eye, so their cut ends never show. lk.oneArm: the right
// one only (the left one is busy, 13s-hands)
function gunArms(set, lk, lh) {
  const k = armKit(set, lk);
  for (const side of lk.oneArm ? [1] : [1, -1]) {
    const { e, w } = armRest(side, lh);
    k.tube(e[0], w[0], e[1], w[1], e[2], w[2], -YOFF);
    k.rest(side, lh);
  }
}
// wear and tear, so no gun looks fresh from the rack: edges rubbed to bare metal in runs, a few chips, patches of
// rust and grime big enough to read as patches (single stray voxels only shimmer when the gun is this close), and worn
// tape wrapped round the parts listed in tape ([y0, y1] bands)
function gunWear(g, X, Y, Z, seed, tape) {
  const E = 255,
    at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? E : g[(z * Y + y) * X + x]),
    out = [];
  for (let z = 0; z < Z; z++)
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) {
        const i = (z * Y + y) * X + x,
          c = g[i];
        if (c !== 13 && c !== 14 && c !== 15 && c !== 8) continue;
        const open =
          (at(x - 1, y, z) === E) +
          (at(x + 1, y, z) === E) +
          (at(x, y - 1, z) === E) +
          (at(x, y + 1, z) === E) +
          (at(x, y, z + 1) === E) +
          (at(x, y, z - 1) === E);
        if (!open) continue;
        const h = hsh(x * 7 + y, z * 13 + y * 3, seed),
          patch = hsh((x >> 2) + (y >> 2) * 7, (y >> 2) + (z >> 2) * 41, seed + 9), // rust and grime come in patches
          run = hsh(y >> 3, (x >> 3) + (z >> 2) * 17, seed + 4); // and an edge is rubbed along a stretch of it
        if (open >= 2 && run < 0.12 && h < 0.3)
          out.push([i, E]); // a chipped or dented edge
        else if (tape && tape.some(([a, b]) => y >= a && y <= b))
          out.push([i, y % 3 ? 1 : 0]); // worn tape
        else if (patch < 0.02 && h < 0.8)
          out.push([i, 1]); // rust
        else if (patch > 0.97 && h < 0.8)
          out.push([i, 0]); // grime
        else if (open >= 2 && run > 0.45) out.push([i, c === 14 || c === 13 ? 13 : 14]); // an edge rubbed to bare metal
      }
  for (const [i, c] of out) g[i] = c;
}
// ===== makers: who built a gun decides its body, not just its colour =====
// station: the troopers' clean polymer (the gun as drawn). scav: welded together from scrap, with wood furniture, an
// open frame stock, cord wraps and a bare pipe barrel. corp: a sealed, smooth shell over the works, no stock, a glow
// seam. relic: old-deck steel and dark wood, blued metal, brass fittings, a long barrel (and a cylinder on handguns).
// Each runs inside gunModel on the raw voxels (v: get/put by gun coordinates) after the parts, before the wear.
const GRIP_Y = { pistol: 48, cannon: 47, smg: 50, rifle: 48, sniper: 46, scatter: 47, heavy: 46, smart: 47 }; // the grip's y
// wood grain: dark (relic) or reddish scrap wood (scav), streaks running along the gun
const woodAt = (x, y, z, dark) => {
  const gr = (y * 0.45 + Math.sin(z * 1.1 + x * 0.7) * 1.8) | 0;
  return gr % 5 === 0 ? (dark ? 1 : 2) : dark ? (gr % 4 ? 2 : 1) : gr % 6 === 2 ? 4 : 3;
};
// which part of the gun a voxel is in: stock (behind the grip), grip, fore (the handguard ahead of the magazine) or body
const gunRegion = (y, z, at, gy) =>
  y < gy - 3 && z >= 9
    ? "stock"
    : z < 13 && y >= gy - 6 && y <= gy + 12
      ? "grip"
      : y > at.mag + 12 && y < at.muz - 5 && z >= 12 && z <= at.bore + 5
        ? "fore"
        : "body";
const MAKERS = {
  station: () => {},
  scav: ({ v, k, at, gy, box }) => {
    const st = box(y => y < gy - 3, 9);
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 14 || c === 8)) v.put(x, y, z, woodAt(x, y, z));
      // an open frame stock: the middle cut out
      if (st && r === "stock" && y > st.y0 + 4 && y < st.y1 - 3 && z > st.z0 + 3 && z < st.z1 - 3) v.put(x, y, z, 255);
    });
    // cord wraps round the handguard and stock
    const wrap = (y0, w) => {
      const b = box(y => y >= y0 && y < y0 + w, 9);
      if (b) for (let y = y0; y < y0 + w; y++) k.B(b.x0 - 1, b.x1 + 1, y, y, b.z0 - 1, b.z1 + 1, (y + b.z0) % 2 ? 1 : 0);
    };
    wrap(at.mag + 16, 3);
    wrap(Math.min(at.muz - 12, at.mag + 26), 2);
    if (st) wrap(gy - 8, 3);
    k.R(30, at.bore, 1.5, at.muz, Math.min(134, at.muz + 12), 14); // a bare pipe barrel
    k.B(29, 31, at.muz + 8, at.muz + 9, at.bore + 1, at.bore + 5, 13); // a filed-down sight post on it
    k.B(25, 35, at.side - 4, at.side + 4, 15, 16, 13); // a welded strap across the body
  },
  // clean white panels over a dark frame, a glow seam along the body, a flush muzzle cap: the shape stays its own
  corp: ({ v, k, at, gy }) => {
    v.each((x, y, z, c) => {
      if (c === 15) v.put(x, y, z, 13);
      else if (c === 14) v.put(x, y, z, z < at.bore - 2 ? 15 : 14);
    });
    k.B(25, 25, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27);
    k.B(35, 35, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27); // the glow seam
    k.R(30, at.bore, 2.6, at.muz - 1, at.muz + 1, 15); // a muzzle cap
  },
  relic: ({ v, k, at, gy, box }) => {
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 8 || c === 14))
        v.put(x, y, z, woodAt(x, y, z, 1));
      else if (c === 15)
        v.put(x, y, z, 8); // blued steel
      else if (c >= 16) v.put(x, y, z, 4); // brass where the glow was
    });
    const st = box(y => y < gy - 3, 9);
    if (st)
      for (let y = st.y0; y < gy - 3; y++) {
        const lo = Math.round(8 + ((y - st.y0) / Math.max(1, gy - 3 - st.y0)) * 5); // a full wooden stock, deep at the butt
        k.B(27, 33, y, y, lo, Math.min(st.z1, 24), woodAt(30, y, lo, 1));
      }
    if (at.muz < 120) {
      k.R(30, at.bore - 5, 7, gy + 8, gy + 20, 13); // a revolving cylinder on handguns, fluted
      for (let a = 0; a < 6; a++) k.R(30 + Math.cos(a) * 6.5, at.bore - 5 + Math.sin(a) * 6.5, 1, gy + 10, gy + 18, 0);
    }
    k.R(30, at.bore, 1.8, at.muz, Math.min(134, at.muz + 18), 8); // a long barrel
    k.B(29, 31, Math.min(132, at.muz + 15), Math.min(133, at.muz + 16), at.bore + 1, at.bore + 5, 4); // a brass front sight
    if (st) k.B(29, 31, st.y0 + 8, st.y0 + 10, st.z0 - 2, st.z0, 0); // a sling loop
  },
};
// what a maker works with: the voxels by gun coordinates (y without YOFF), the kit, the anchors, and the bounds of a
// slice of the gun (box(test, zmin): the x, y and z extent of voxels whose y passes test and that sit at zmin or above)
function makerCtx(g, k, at, kind) {
  const X = 60,
    Y = 146,
    Z = 40,
    idx = (x, y, z) => (z * Y + y + YOFF) * X + x,
    v = {
      put: (x, y, z, c) => (g[idx(x, y, z)] = c),
      each: fn => {
        for (let z = 0; z < Z; z++)
          for (let y = -YOFF; y < Y - YOFF; y++)
            for (let x = 0; x < X; x++) {
              const c = g[idx(x, y, z)];
              if (c !== 255) fn(x, y, z, c);
            }
      },
    },
    box = (test, zmin) => {
      let b = null;
      v.each((x, y, z) => {
        if (z < zmin || !test(y)) return;
        b = b || { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z };
        ((b.x0 = Math.min(b.x0, x)), (b.x1 = Math.max(b.x1, x)), (b.y0 = Math.min(b.y0, y)), (b.y1 = Math.max(b.y1, y)));
        ((b.z0 = Math.min(b.z0, z)), (b.z1 = Math.max(b.z1, z)));
      });
      return b;
    };
  return { v, k, at, gy: at.gy ?? GRIP_Y[kind] ?? 48, box };
}
// the gun in your hands: its parts (narrowed a little so aiming doesn't fill the view), worn, then your arms, and a
// suppressor on pistols. Everything sits YOFF further forward so the back of the gun is just behind your eye
const YOFF = 9;
// cut: the aiming copy, with everything behind the sight that stands above the sight line taken off (adsModel). nomag:
// without its magazine, for reloading (13s-hands)
const gunModel = (lk = { skin: 4, suit: 9, acc: 4 }, supp, kind = "pistol", glow = 0, look = {}, cut = false, nomag = false) => {
  const m0 = {},
    m = prop(60, 146, 40, (set0, ell, g) => {
      const set = (x0, x1, y0, y1, ...r) => set0(x0, x1, y0 + YOFF, y1 + YOFF, ...r),
        slim = (x0, x1, y0, y1, ...r) => set(Math.round(30 + (x0 - 30) * 0.75), Math.round(30 + (x1 - 30) * 0.75), y0, y1, ...r),
        k = gunKit(slim),
        gn = GUNS[kind] || GUNS.pistol;
      k.nomag = nomag;
      if (look.body) gunBody(k, look.body);
      else gn(slim, k);
      const sY = look.body ? Math.min(k.at.muz, 116) : 95; // a can over the muzzle, kept inside the model
      if (supp && k.supp) k.supp(sY);
      for (const pn of look.parts || []) if (!look.body || SMALL_PARTS.includes(pn)) GUN_PARTS[pn](k, k.at, glow || 27);
      if (glow) for (let i = 0; i < g.length; i++) if (g[i] >= 16 && g[i] !== 255) g[i] = glow; // the variant's own glow
      if (look.maker) MAKERS[look.maker](makerCtx(g, gunKit(set), k.at, kind)); // un-narrowed kit
      gunWear(
        g,
        60,
        146,
        40,
        kind.length * 17 + glow + (look.parts || []).length * 5,
        (k.tape || []).map(([a, b]) => [a + YOFF, b + YOFF]),
      );
      if (look.paint != null && (!look.maker || look.maker === "station"))
        for (let i = 0; i < g.length; i++) if (g[i] === 15) g[i] = look.paint; // the body's colour
      // keep the aiming line clear: nothing stands in front of your eye between the back of the gun and the sight
      const { eye, eyeY, sy0 } = k.at;
      if (eyeY) set(29, 31, 0, eyeY - 1, Math.floor(eye - 1), Math.floor(eye), 255);
      if (cut && eyeY) {
        set(0, 59, 0, sy0 - 1, Math.ceil(eye + 0.5), 39, 255);
        set(27, 33, 0, sy0 - 1, Math.floor(eye - 1.5), 39, 255);
      }
      if (lk) gunArms(set, lk, k.lh); // no look: the gun alone (item previews, the chest)
      // where you look along when aiming, and the muzzle (forward of the model's centre, and up), for the flash
      m0.eye = k.at.eye ?? 27.4;
      m0.muzF = muzzleEnd(g, k.at.bore ?? BORE) - 73;
      m0.muzU = (k.at.bore ?? BORE) + 0.5;
      // for the hands (13s-hands): where the left one holds, the magazine's kind and place, the receiver's back and top
      Object.assign(m0, { lh: k.lh, mag: look.body ? (look.body.mag ?? "straight") : "none", magY: k.at.mag });
      Object.assign(m0, { gy: k.at.gy ?? 47, r0: k.at.r0 ?? 44, r1: k.at.r1 ?? 84, top: k.at.top });
    });
  m.s = 1 / 300;
  Object.assign(m, m0);
  m.args = [lk, supp, kind, glow, look];
  return m;
};
let GUNM = gunModel();
// the gun as you hold it up to aim: the same gun with nothing behind the sight above its line, built the first time you aim
function adsModel(m) {
  if (!m.adsM) {
    m.adsM = m.args ? gunModel(...m.args, true) : m;
    m.adsM.s = m.s; // the same size in your hands
  }
  return m.adsM;
}

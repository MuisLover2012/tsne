// ===== the gun builder: a body from pieces =====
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
    B(25, 35, 3, 5, 8, BORE + 5, 0);
  },
  skel: ({ B }, b) => {
    B(27, 33, 4, b.r0, BORE + 2, BORE + 4, 15);
    for (let y = 4; y < b.r0; y++)
      B(27, 33, y, y, Math.round(10 + ((y - 4) / b.r0) * 4), Math.round(11 + ((y - 4) / b.r0) * 4), 15);
    B(25, 35, 3, 6, 9, BORE + 5, 0);
  },
  wire: ({ B }, b) => {
    B(29, 31, 8, b.r0, BORE + 3, BORE + 3, 13);
    B(29, 31, 8, b.r0, 13, 13, 13);
    B(27, 33, 7, 8, 13, BORE + 3, 13);
  },
  tube: ({ R, B }, b) => {
    R(30, BORE + 1, 2.5, 14, b.r0, 14);
    B(26, 34, 8, 14, 11, BORE + 5, 15);
    B(25, 35, 7, 8, 10, BORE + 6, 0);
  },
  thumb: ({ B }, b) => {
    for (let y = 3; y < b.r0; y++) B(26, 34, y, y, 9, BORE + 4, 15);
    B(25, 35, 3, 5, 8, BORE + 5, 0);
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
  MAGS[b.mag](k, b);
  GRIPS[b.grip](k, b);
  FORES[b.fore](k, b);
  SIGHTS[b.sight](k, b);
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
// your arms and hands round a gun: forearms from the elbows (off the bottom corners) to the wrists, gloved hands,
// the right one on the grip, the left one under the grip (pistols) or on the forend at y = lh (long guns)
function gunArms(set, lk, lh) {
  const sk = lk.glove ?? lk.skin,
    sl = lk.suit,
    arm = (x0, x1, y1, z1) => {
      for (let y = 0; y <= y1; y++) {
        const t = y / y1,
          x = Math.round(x0 + (x1 - x0) * t),
          z = Math.round(z1 * t),
          th = Math.round(9 - t * 3.5);
        set(x - th, x + th, y, y, Math.max(0, z - th), z + th, t > 0.82 ? sk : sl); // the cuff of the glove at the wrist
      }
    };
  arm(52, 33, 44, 6);
  set(24, 36, 46, 58, 2, 14, sk); // right hand round the grip
  set(22, 23, 58, 68, 15, 17, sk); // the thumb along the side
  set(36, 37, 62, 66, 9, 11, sk); // trigger finger
  if (!lh) {
    arm(6, 26, 44, 4);
    set(20, 30, 48, 60, 0, 10, sk); // left hand cupping the right
    set(24, 36, 58, 60, 2, 12, sk);
  } else {
    arm(4, 26, lh - 8, 10);
    set(23, 37, lh - 6, lh + 6, 6, 13, sk); // left hand on the forend
    set(36, 38, lh - 4, lh + 4, 13, 19, sk); // fingers up its side
  }
}
// wear and tear, so no gun looks fresh from the rack: chipped and dented edges, scratches, rust and grime in
// patches, rubbed-through paint, and worn tape wrapped round the parts listed in tape ([y0, y1] bands)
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
          patch = hsh(x >> 1, (y >> 1) + (z >> 1) * 41, seed + 9); // rust and grime come in small patches
        if (open >= 2 && h < 0.22)
          out.push([i, E]); // a chipped or dented edge
        else if (tape && tape.some(([a, b]) => y >= a && y <= b))
          out.push([i, (y + z) % 3 ? 1 : 0]); // worn tape
        else if (patch < 0.045)
          out.push([i, h < 0.7 ? 1 : 2]); // rust
        else if (patch > 0.93)
          out.push([i, 0]); // grime
        else if ((x + 2 * y + z) % 13 === 0 && h < 0.6)
          out.push([i, 13]); // a scratch catching the light
        else if (c === 15 && h > 0.93) out.push([i, 14]); // paint rubbed through
      }
  for (const [i, c] of out) g[i] = c;
}

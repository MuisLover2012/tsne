// ===== Props for the Well's little shops (content/levels/shop-*.js): what each trade keeps in its room =====
// All at 64 voxels to a cell (1 voxel = 3.5 cm, 1 cell = 2.24 m). The front of a model is its high-y side: at facing PI/2 (S) it looks into
// a room from a north wall. Colours past 15 glow (16 + the colour: 27 a lit cyan screen, 20 a lit amber lamp, 21 a lit green, 18 a red lamp).
Object.assign(PROP_M, {
  // a hull suit hung on a rack behind the pawn cage: the player's own Hullrunner (18a-gear: pale steel, an orange band), helmet on
  // with a dark visor, a paper tag tied to the belt; 0.9 m across, 1.96 m tall, boots just off the floor
  hullSuitRack: m64(26, 14, 56, k => {
    k.box(0, 25, 2, 11, 0, 1, 15); // the foot
    for (const x of [0, 25]) k.box(x, x, 6, 6, 0, 54, 14); // two posts
    k.box(0, 25, 6, 6, 54, 55, 15); // the top bar
    k.box(12, 13, 6, 6, 48, 53, 15); // the hook the suit hangs from
    k.ball(13, 6.5, 46, 5.5, 5.5, 5.5, 13); // the helmet
    k.box(9, 16, 9, 11, 44, 48, 0); // the visor, dark
    k.box(10, 15, 11, 11, 46, 47, 14);
    k.box(9, 16, 4, 9, 39, 40, 14); // the neck ring
    k.bev(7, 19, 3, 10, 27, 39, 13, 1); // the torso
    k.box(9, 17, 10, 10, 30, 36, 14); // chest panel
    k.box(11, 12, 10, 10, 33, 35, 18); // a lamp on it
    k.box(7, 19, 3, 10, 31, 32, 3); // the orange band
    k.box(8, 18, 1, 2, 26, 38, 14); // the pack behind
    for (const x of [4, 20]) {
      k.box(x, x + 2, 4, 8, 19, 37, 13); // arms
      k.box(x, x + 2, 4, 8, 17, 19, 15); // gloves
    }
    for (const x of [8, 14]) {
      k.box(x, x + 4, 4, 9, 9, 27, 13); // legs
      k.box(x, x + 4, 3, 10, 5, 9, 15); // boots
    }
    k.box(7, 19, 3, 10, 26, 26, 15); // the belt
    k.box(11, 11, 10, 10, 20, 26, 12); // the tag's string
    k.box(10, 14, 11, 11, 15, 21, 12); // the tag, paper
    k.box(11, 13, 11, 11, 17, 18, 15); // its writing
  }),
  // a line of pawned goods on cords hung from the ceiling: a pot, a pair of boots, a coil of cable and a lamp, each with a paper tag; 1.7 m long, 2.5 m tall. Stand it on z 0.3: the goods then hang at head height
  hangGoods: m64(48, 6, 72, k => {
    k.box(0, 47, 3, 3, 71, 71, 14); // the line, fixed to the ceiling at both ends
    for (const x of [0, 47]) k.box(x, x, 3, 3, 62, 70, 15);
    for (const [x, kind] of [
      [6, 0],
      [17, 1],
      [29, 2],
      [41, 3],
    ]) {
      k.box(x, x, 3, 3, 28 + kind * 3, 70, 15); // its cord
      k.box(x + 1, x + 3, 3, 4, 22 + kind * 3, 27 + kind * 3, 13); // the tag, tied on
      const o = kind * 3;
      if (kind === 0) {
        k.cyl(x + 0.5, 3, 4.5, 22, 29, 14);
        k.box(x - 2, x + 2, 2, 4, 29, 29, 15);
      } else if (kind === 1) {
        k.box(x - 3, x, 2, 5, 22 + o, 28 + o, 15);
        k.box(x + 1, x + 4, 2, 5, 22 + o, 28 + o, 15);
      } else if (kind === 2) {
        for (let z = 21 + o; z <= 28 + o; z += 2) k.ring(x + 0.5, 3.5, 2.5, 4.5, z, z + 1, 13);
      } else {
        k.cyl(x + 0.5, 3, 2.5, 25 + o, 28 + o, 13);
        k.ball(x + 0.5, 3, 22 + o, 3, 3, 3, 4);
      }
    }
  }),
  // a tag on a string, for the pile it is tied to: three paper tags on one cord; 0.3 m across, 0.3 m tall. Hang it on a stack
  tagRow: m64(10, 2, 10, k => {
    k.box(0, 9, 1, 1, 9, 9, 14);
    for (const x of [1, 4, 7]) {
      k.box(x, x, 1, 1, 6, 8, 13);
      k.box(x, x + 1, 1, 1, 2, 6, 13);
      k.box(x, x, 1, 1, 3, 4, 15);
    }
  }),
  // a drip stand: a weighted foot, a pole, two hooks and a bag of clear fluid with a tube down to a lit drip chamber; 0.5 m, 1.8 m tall
  dripStand: m64(14, 14, 52, k => {
    for (const [x0, y0, x1, y1] of [
      [1, 7, 12, 7],
      [7, 1, 7, 12],
    ])
      k.box(x0, y0, x1, y1, 0, 0, 14);
    k.cyl(7, 7, 1, 0, 49, 13);
    k.box(4, 10, 7, 7, 49, 50, 14);
    k.box(4, 5, 7, 8, 43, 49, 14); // the bag's hanger
    k.bev(3, 7, 7, 9, 33, 43, 11, 1); // the bag
    k.box(4, 6, 9, 9, 37, 39, 12); // its label
    k.box(5, 5, 8, 8, 20, 33, 12); // the tube
    k.box(4, 6, 7, 9, 27, 30, 12);
    k.box(5, 5, 8, 8, 28, 29, 27); // the drip, lit
    k.box(5, 5, 8, 10, 12, 20, 12);
  }),
  // a medic's tray on four legs at hand height: a steel top with a rim, a dish, a roll of bandage, a row of tools, one hook; 0.7 x 0.5 m, 0.84 m
  toolTray: m64(20, 14, 24, k => {
    for (const x of [1, 18]) for (const y of [1, 12]) k.box(x, x, y, y, 0, 19, 14);
    k.box(0, 19, 0, 13, 20, 21, 13);
    k.box(0, 19, 0, 0, 22, 22, 14);
    k.box(0, 19, 13, 13, 22, 22, 14);
    k.box(0, 0, 0, 13, 22, 22, 14);
    k.box(19, 19, 0, 13, 22, 22, 14);
    k.cyl(5, 7, 3.2, 22, 23, 12); // a dish
    k.cyl(13, 4, 2, 22, 25, 12); // a roll of bandage
    for (let i = 0; i < 4; i++) k.box(8 + i * 2, 8 + i * 2, 8, 12, 22, 22, i & 1 ? 12 : 13); // tools in a row
    k.box(2, 4, 11, 12, 22, 23, 2); // something stained
  }),
  // a floor safe: dark steel with a thick door, a dial and a handle, bolted to the floor; 0.9 m wide, 0.75 m deep, 1.2 m tall
  safeBox: m64(26, 22, 34, k => {
    k.bev(0, 25, 0, 21, 0, 33, 15, 1);
    k.box(2, 23, 21, 21, 2, 31, 14); // the door
    k.box(2, 23, 21, 21, 2, 2, 13);
    k.box(2, 23, 21, 21, 31, 31, 13);
    k.cyl(13, 21, 4, 16, 24, 13); // the dial
    k.cyl(13, 21, 2, 18, 22, 15);
    k.box(13, 13, 21, 21, 22, 24, 12);
    k.box(5, 7, 21, 21, 10, 22, 4); // the handle
    k.box(4, 21, 21, 21, 5, 5, 15);
  }),
  // a panel of bars in a steel frame, coarse on purpose (32 to a cell, so few faces to draw): the cage of the pawn shop (full) or the store's
  // wire; 1 cell wide, 1.96 m tall; with a hatch it has a gap 1.3 m wide from a worn ledge to the top (top at 0.95 m)
  wireCage: model(32, 4, 28, k => wireCage(k), 32),
  wireHatch: model(32, 4, 28, k => wireCage(k, "hatch"), 32),
  wireShow: model(32, 4, 28, k => wireCage(k, "show"), 32),
});
// a cage panel (32 to a cell): a counter front (a steel apron up to a ledge worn bright, its top at 0.95 m), posts at both ends, a rail
// on top, and above the ledge thin dark bars every 8 voxels with one rail between, so what is lit behind them shows. "hatch": the bars
// are cut away at x 6..26 from the ledge to the top rail, with a post at each side: whoever stands behind it is seen clear; "show": a wide framed opening from the ledge up, for the
// piece on show behind it
function wireCage(k, kind) {
  const cut = (x, z) =>
    (kind === "hatch" && x > 6 && x < 26 && z > 13 && z < 27) || (kind === "show" && x > 4 && x < 27 && z > 13 && z < 26);
  k.box(0, 31, 1, 2, 1, 11, 14); // the apron under the ledge
  k.box(0, 31, 0, 3, 12, 13, 13); // the ledge
  for (const x of [0, 31]) k.box(x, x, 1, 2, 0, 27, 15);
  k.box(0, 31, 1, 2, 27, 27, 15);
  for (let x = 8; x < 31; x += 8) for (let z = 14; z < 27; z++) if (!cut(x, z)) k.box(x, x, 2, 2, z, z, 15);
  for (let x = 1; x < 31; x++) if (!cut(x, 20)) k.box(x, x, 2, 2, 20, 20, 15);
  if (kind === "hatch") for (const x of [6, 26]) k.box(x, x, 1, 2, 14, 26, 15);
  if (kind === "show") {
    for (const x of [4, 27]) k.box(x, x, 1, 2, 14, 26, 0);
    k.box(4, 27, 1, 2, 26, 26, 0);
  }
}
// the pawn keeper's rack of pawned guns (1.2 cells wide): long arms stood upright with tags, a shelf at 0.44 for the small ones
PROP_M.gunRack = model(38, 7, 30, k => {
  for (const x of [0, 37]) k.box(x, x, 0, 3, 0, 29, 14);
  k.box(0, 37, 0, 0, 3, 29, 15); // the backing
  k.box(0, 37, 0, 6, 13, 13, 13); // the shelf, worn bright
  k.box(0, 37, 0, 2, 25, 25, 14); // the rail they lean on
  for (const [x, h] of [
    [4, 27],
    [8, 26],
    [30, 28],
    [34, 25],
  ]) {
    k.box(x, x + 1, 2, 2, 14, h - 6, 1); // a stock
    k.box(x, x + 1, 2, 2, h - 6, h, 14); // and its barrel
    k.box(x + 1, x + 1, 3, 3, h - 10, h - 9, 3); // a paper tag
  }
  k.box(3, 9, 2, 3, 6, 8, 14); // two more, hung under the shelf
  k.box(28, 33, 2, 3, 6, 8, 14);
});
// a narrow cot: a frame, a thin mattress, a folded blanket
PROP_M.cot = model(38, 16, 10, k => {
  for (const x of [0, 37]) for (const y of [0, 15]) k.box(x, x, y, y, 0, 5, 14);
  k.box(0, 37, 0, 15, 4, 4, 15);
  k.box(1, 36, 1, 14, 5, 6, 13);
  k.box(25, 35, 2, 13, 7, 8, 1);
});
// a plank over a pipe in the floor: it squeaks under you
PROP_M.looseBoard = model(16, 6, 1, k => {
  k.box(0, 15, 0, 5, 0, 0, 2);
  k.box(0, 15, 2, 2, 0, 0, 1);
  for (const x of [1, 14]) k.box(x, x, 1, 1, 0, 0, 13);
});
Object.assign(PROP_M.looseBoard, { thru: true, noShadow: true });
for (const m of ["hangGoods", "tagRow"]) Object.assign(PROP_M[m], { thru: true, noShadow: true });
for (const m of ["hullSuitRack", "safeBox", "wireCage", "wireHatch", "wireShow", "toolTray", "dripStand"])
  PROP_M[m].noVault = true;

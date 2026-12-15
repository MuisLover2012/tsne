// ===== the Well's market floor, the bar, doors, floors and ceilings by name =====
// ---- the Well's market floor and the way to the docks (content/levels/well.js) ----
// more fronts in the concrete, each in its own light: the pawn counter (yellow, barred; tiles p q beside the bar), the water
// kiosk (blue, jugs on shelves), the repair shop (pale, tools on a board; its door a roll shutter half up), the parts trader
// (teal, parts on shelves), the suit patcher (plum, slatted blinds), the noodle kitchen's pass (a wide warm hatch, pots and ladles hung over it)
const shopPane = (kind, c) => (x, y) => {
  if (x < 2 || x > 29 || y < 5 || y > 26) return wellBody(x, y);
  if (y > 24) return [13, y === 25 ? -0.1 : 0.15]; // the sill
  if (x === 2 || x === 29 || y === 5 || y === 24) return [0, 0]; // the frame
  if (kind === "jugs") {
    if (y === 13 || y === 21) return [15, 0.1]; // shelves
    const u = (x - 4) % 6;
    if (((y >= 8 && y <= 12) || (y >= 16 && y <= 20)) && u >= 1 && u <= 4)
      return y === 8 || y === 16 ? (u === 2 || u === 3 ? [8, 0] : [c, 0]) : [8, 0.2];
  }
  if (kind === "tools") {
    if (y === 20) return [15, 0.1]; // the bench's edge
    if (y > 20) return [15, 0.3];
    if (x % 6 === 5 && y >= 8 && y <= 8 + ((x * 7) % 9)) return [15, 0]; // tools hung on the board, long and short
    if (x % 6 === 2 && y >= 9 && y <= 11) return [15, 0.2];
  }
  if (kind === "hatch") {
    if (y <= 7) return [15, 0.2]; // the hood over the pass
    if (y === 8) return [0, 0];
    if (y >= 9 && y <= 12 && x % 8 === 4) return [15, 0]; // ladles
    if (y >= 11 && y <= 13 && x % 8 >= 0 && x % 8 <= 1 && x > 4) return [3, 0.1]; // pots hung by the handle
    if (y >= 21) return y === 21 ? [13, -0.1] : [15, 0.2]; // the ledge
  }
  return [c, 0];
};
// a roll shutter half raised in a frame: slats above, the lit shop under them
const shutterDoor = c => (x, y) => {
  if (x < 4 || x > 27 || y < 5) return wellBody(x, y);
  if (x === 4 || x === 27 || y === 5) return [15, 0.3];
  if (y <= 15) return [y & 1 ? 14 : 15, 0.05];
  if (y === 16 || y === 17) return [13, y === 16 ? -0.1 : 0.2]; // the foot bar
  if (y >= 28) return [15, 0.1];
  if (y >= 23 && x >= 8 && x <= 17) return [15, y === 23 ? 0 : 0.25]; // a bench inside
  return [c, 0];
};
Object.assign(WTEX, {
  p: unitTex(unitPane("grille", 20)),
  q: unitTex(unitDoor(20, true)),
  uWatW: unitTex(shopPane("jugs", 26)),
  uWatD: unitTex(unitDoor(26, true)),
  uRepW: unitTex(shopPane("tools", 28)),
  uRepD: unitTex(shutterDoor(28)),
  uPartW: unitTex(unitPane("shelf", 23)),
  uPartD: unitTex(unitDoor(23, true)),
  uFoodW: unitTex(shopPane("hatch", 20)),
  uSuitW: unitTex(unitPane("blind", 17)),
  uSuitD: unitTex(unitDoor(17, true)),
});
// the docks corridor's walls (tile d): the hall's concrete with a teal band at chest height and a lit line in it, the colour
// that leads to the docks; world-aligned like the concrete
WTEX.d = Object.assign(
  mk((x, y) => (y >= 12 && y <= 16 ? (y === 14 ? [27, 0] : [7, y === 12 || y === 16 ? 0.25 : 0.05]) : wellBody(x, y)), {
    wear: 0,
    grain: 0.06,
    flat: true,
  }),
  { wa: true },
);
// the docks gate (tile g), shut: heavy steel leaves a cell wide with ribs and a hazard band; over it a steel head with a red
// bar lit (shut)
const gateLeaf = (x, y) => {
  if (x === 0 || x === 31) return [0, 0]; // the seam between leaves
  if (x === 1 || x === 30) return [13, 0.3];
  if (y >= 19 && y <= 28) return ((x + y) >> 3) & 1 ? [4, 0] : [0, 0]; // hazard stripes
  if (y > 28) return [0, 0.2];
  if (y % 6 === 2) return [0, 0.1]; // deep ribs
  if (y % 6 === 3) return [13, 0.25];
  if (x >= 13 && x <= 18 && y >= 9 && y <= 13) return [13, 0.3]; // a bolt plate
  return [15, 0.15 + (y / 31) * 0.15];
};
const gateHead = (x, y) => {
  if (y >= 23 && y <= 29) return x >= 2 && x <= 29 && y >= 24 && y <= 28 ? [18, 0] : [0, 0]; // the red bar: shut
  if (x === 0 || x === 31) return [0, 0];
  if (y % 6 === 2) return [0, 0.1];
  if (y % 6 === 3) return [13, 0.25];
  return [15, 0.2];
};
WTEX.g = Object.assign(mk(gateLeaf, { wear: 0, grain: 0.06, flat: true }), {
  up: mk(gateHead, { wear: 0, grain: 0.06, flat: true }),
});
// a market stall: a steel booth (plate sides, back and roof, a band of two colours a, b on its fascia), a plank counter at
// 0.85 m, a back rack; 1 cell wide. goods: "mixed"
// (boxes, packs and globes: the plain `stall` of js/04e-interior.js), "tea" (urns, cups, a lit lantern), "lamps" (lit lanterns
// and packs) or "cloth" (bolts of cloth, hung lengths)
const marketStall = (a, b, goods) =>
  model(
    64,
    40,
    70,
    k => {
      for (const x of [0, 62]) for (const y of [0, 38]) k.box(x, x + 1, y, y + 1, 0, 64, 15);
      k.box(0, 63, 0, 3, 24, 40, 14); // the back rack panel
      for (const z of [30, 38]) k.box(2, 61, 2, 8, z, z, 2);
      k.box(0, 63, 22, 39, 1, 26, 14); // the counter body
      k.box(0, 63, 20, 39, 27, 28, 2);
      k.box(0, 63, 39, 39, 2, 26, 15);
      for (let x = 4; x < 62; x += 8) k.box(x, x, 39, 39, 3, 25, 0);
      if (goods === "tea") {
        for (const x of [8, 26]) {
          k.box(x, x + 9, 25, 34, 29, 40, 15); // an urn
          k.box(x + 1, x + 8, 34, 34, 30, 31, 19); // its fire slit
          k.box(x + 3, x + 6, 27, 32, 41, 42, 13);
        }
        for (const x of [42, 47, 52, 57]) k.box(x, x + 2, 27, 29, 29, 31, 12); // cups
        k.box(30, 33, 18, 21, 50, 55, 20); // a lantern hung under the awning
        for (const x of [6, 22, 40, 52]) k.box(x, x + 7, 3, 7, 31, 36, hsh(x, 2, 5) < 0.5 ? 3 : 2);
      } else if (goods === "mixed") {
        // goods: boxes, glowing packs and fruit-like globes
        for (const [x, c] of [
          [4, 7],
          [14, 3],
          [30, 4],
          [44, 6],
        ])
          k.box(x, x + 7, 26, 33, 29, 34, c);
        for (const x of [20, 24, 52, 56]) k.ball(x, 30, 31, 2.5, 2.5, 2.5, x < 30 ? 20 : 19);
        for (const x of [6, 30, 50]) k.box(x, x + 6, 3, 7, 31, 36, hsh(x, 1, 5) < 0.5 ? 9 : 10);
      } else if (goods === "lamps") {
        for (const [x, c] of [
          [4, 20],
          [14, 27],
          [24, 22],
          [36, 20],
          [48, 27],
        ]) {
          k.box(x, x + 6, 26, 32, 29, 30, 15); // a lantern: a foot, a lit body, a cap
          k.box(x + 1, x + 5, 27, 31, 31, 36, c);
          k.box(x, x + 6, 26, 32, 37, 37, 15);
        }
        for (const [x, c] of [
          [8, 27],
          [22, 20],
          [38, 22],
          [52, 20],
        ])
          k.box(x, x + 3, 2, 5, 44, 49, c); // more hung on the rack
        for (const x of [6, 30, 50]) k.box(x, x + 6, 3, 7, 31, 36, 15);
      } else {
        for (const [x, c] of [
          [3, 1],
          [16, 9],
          [29, 3],
          [42, 6],
          [53, 2],
        ])
          k.box(x, x + 9, 24, 36, 29, 32 + (x % 3), c); // folded bolts
        for (const [x, c] of [
          [4, 2],
          [18, 9],
          [34, 1],
          [48, 6],
        ])
          k.box(x, x + 10, 2, 3, 30, 56, c); // lengths hung at the back
      }
      // a steel booth, not a tent: plate side walls up to the counter's back edge, a full back, a flat plate roof with a
      // lit strip under its front edge and a band in the trade's two colours on its fascia
      for (const x of [0, 62]) k.box(x, x + 1, 0, 21, 0, 64, 14);
      k.box(0, 63, 0, 1, 0, 64, 14);
      for (const x of [0, 62]) k.box(x, x + 1, 0, 21, 44, 44, 15);
      k.box(0, 63, 0, 39, 65, 67, 15);
      k.box(0, 63, 0, 39, 68, 68, 14);
      for (const x of [0, 21, 42, 63]) k.box(x, x, 0, 39, 68, 68, 15);
      k.box(20, 30, 8, 18, 69, 69, 15); // a vent box on the roof
      k.box(0, 63, 39, 39, 58, 64, 15); // the fascia
      for (let x = 2; x < 62; x++) k.box(x, x, 39, 39, 60, 62, (x >> 3) & 1 ? a : b);
      k.box(2, 61, 37, 38, 64, 64, 19);
    },
    64,
  );
PROP_M.stallTea = marketStall(2, 3, "tea");
PROP_M.stallCloth = marketStall(1, 12, "cloth");
PROP_M.stallLamps = marketStall(4, 7, "lamps");
// the plate roof over one cell of a shop bay cut into a terrace (thru; give it z 1.3 under a terrace 1.5 up): ribbed plate on
// top with a seam round it, a dark underside with a lit strip, a fascia along the front with hazard ends
PROP_M.bayRoof = Object.assign(
  model(32, 32, 6, k => {
    k.box(0, 31, 0, 31, 1, 4, 15);
    k.box(0, 31, 0, 31, 5, 5, 14);
    for (const x of [0, 31]) k.box(x, x, 0, 31, 5, 5, 15);
    for (let y = 5; y < 30; y += 6) k.box(1, 30, y, y, 5, 5, 15);
    k.box(4, 27, 14, 17, 1, 1, 28); // the strip under it
    k.box(0, 31, 31, 31, 0, 5, 15); // the fascia
    k.box(0, 31, 31, 31, 5, 5, 13);
    for (let x = 0; x < 32; x++) k.box(x, x, 31, 31, 0, 0, (x >> 2) & 1 ? 4 : 0); // a thin hazard edge along its foot
  }),
  { thru: true, noShadow: true },
);
// a roof girder, 4 cells long (thru; hang it under the roof with z): two chords, posts and braces between them
PROP_M.girder4 = Object.assign(
  model(128, 6, 14, k => {
    k.box(0, 127, 0, 5, 12, 13, 15);
    k.box(0, 127, 0, 5, 0, 1, 15);
    k.box(0, 127, 5, 5, 13, 13, 14);
    k.box(0, 127, 5, 5, 0, 0, 14);
    for (let x = 0; x < 128; x += 16) {
      k.box(x, x + 1, 2, 3, 2, 11, 15);
      for (let i = 0; i < 10; i++) {
        const u = Math.round(2 + i * 1.4),
          a = (x >> 4) & 1 ? x + u : x + 15 - u;
        k.box(a, a + 1, 2, 3, 2 + i, 2 + i, 14);
      }
    }
    k.box(126, 127, 2, 3, 2, 11, 15);
  }),
  { thru: true, noShadow: true },
);
// a hazard strip on the floor, one cell long (flat, you walk over it): at a stair's head, a lift's sill
PROP_M.hazardStrip = Object.assign(
  model(32, 5, 1, k => {
    for (let x = 0; x < 32; x++) for (let y = 0; y < 5; y++) k.box(x, x, y, y, 0, 0, ((x + y) >> 2) & 1 ? 4 : 0);
  }),
  { soft: true, noShadow: true },
);
// the noodle cook's stove, to stand on a counter (thru; z 0.47): a wide pot on a burner with a lit slit, a stack of bowls
PROP_M.potStove = Object.assign(
  model(
    30,
    14,
    16,
    k => {
      k.box(0, 15, 1, 12, 0, 3, 15); // the burner
      k.box(2, 13, 12, 12, 1, 2, 19);
      k.box(1, 14, 2, 11, 4, 11, 13); // the pot
      k.box(1, 14, 2, 11, 12, 12, 14);
      k.box(2, 13, 3, 10, 12, 12, 4); // broth
      k.box(0, 0, 5, 8, 9, 10, 15); // handles
      k.box(15, 15, 5, 8, 9, 10, 15);
      for (let z = 0; z < 7; z += 2) k.box(20, 27, 3, 10, z, z, 12); // bowls
      for (let z = 1; z < 7; z += 2) k.box(21, 26, 4, 9, z, z, 13);
    },
    64,
  ),
  { thru: true, noShadow: true },
);
// the water kiosk's tank: a blue drum on a steel frame with a lit level glass and a tap, jugs at its foot
PROP_M.waterTank = model(14, 12, 30, k => {
  for (const x of [1, 12]) for (const y of [1, 10]) k.box(x, x, y, y, 0, 9, 15);
  k.box(0, 13, 0, 11, 9, 10, 15);
  k.box(1, 12, 1, 10, 11, 27, 9); // the drum
  k.box(1, 12, 1, 10, 14, 14, 8);
  k.box(1, 12, 1, 10, 24, 24, 8);
  k.box(2, 11, 2, 9, 28, 28, 14);
  k.box(6, 7, 11, 11, 13, 25, 27); // the level glass
  k.box(9, 10, 11, 11, 9, 10, 13); // the tap
  k.box(2, 4, 9, 11, 0, 4, 10); // a jug under it
  k.box(3, 3, 10, 10, 5, 5, 12);
});
// a row of three water jugs
PROP_M.jugs = model(16, 6, 8, k => {
  for (const x of [0, 6, 11]) {
    k.box(x, x + 4, 1, 5, 0, 5, x === 6 ? 13 : 10);
    k.box(x + 1, x + 3, 2, 4, 6, 6, 9);
    k.box(x + 2, x + 2, 3, 3, 7, 7, 12);
  }
});
// the repair shop's bench: a steel bench with a vice, a gutted unit with its lights on, an arm lamp, a tool board behind
PROP_M.workbench = model(28, 10, 26, k => {
  for (const x of [0, 26]) k.box(x, x + 1, 0, 9, 0, 13, 15);
  k.box(0, 27, 0, 9, 14, 15, 13); // the top
  k.box(0, 27, 0, 1, 16, 25, 15); // the tool board
  for (const [x, h] of [
    [3, 6],
    [6, 4],
    [9, 7],
    [20, 5],
    [23, 7],
  ])
    k.box(x, x, 2, 2, 24 - h, 24, 13);
  k.box(2, 5, 6, 9, 16, 18, 14); // the vice
  k.box(3, 4, 7, 8, 19, 19, 12);
  k.box(10, 18, 3, 8, 16, 20, 15); // the gutted unit
  k.box(11, 12, 9, 9, 18, 18, 27);
  k.box(14, 15, 9, 9, 18, 18, 19);
  k.box(11, 17, 4, 7, 21, 21, 3); // its open top: copper
  k.box(24, 24, 3, 3, 16, 23, 15); // the arm lamp
  k.box(21, 24, 3, 5, 23, 23, 15);
  k.box(21, 22, 4, 5, 22, 22, 28);
});
// a heap of scrap: bent plate, pipe ends, a coil, a cracked casing
PROP_M.scrapHeap = model(20, 16, 11, k => {
  k.box(0, 19, 2, 13, 0, 2, 15);
  k.box(2, 12, 0, 9, 3, 5, 14);
  k.box(9, 18, 6, 15, 3, 4, 13);
  k.box(4, 9, 4, 12, 6, 8, 15);
  k.box(11, 16, 3, 7, 5, 7, 3); // a coil
  k.box(12, 15, 4, 6, 8, 8, 2);
  k.box(1, 2, 10, 15, 3, 9, 14); // a pipe end stood up
  k.box(6, 7, 6, 7, 9, 10, 27); // one light still on
});
// a cargo trolley: a steel bed on four wheels, a push bar at one end, two crates and a drum roped on
PROP_M.trolley = model(26, 14, 22, k => {
  for (const x of [2, 21]) for (const y of [0, 12]) k.box(x, x + 2, y, y + 1, 0, 2, 0); // wheels
  k.box(0, 25, 0, 13, 3, 4, 14); // the bed
  k.box(0, 25, 0, 13, 5, 5, 15);
  for (const y of [0, 13]) k.box(0, 0, y, y, 5, 20, 15); // the push bar
  k.box(0, 0, 0, 13, 20, 21, 13);
  k.box(3, 12, 1, 12, 6, 14, 3); // a crate
  k.box(3, 12, 1, 12, 10, 10, 2);
  k.box(3, 3, 1, 12, 6, 14, 2);
  k.box(12, 12, 1, 12, 6, 14, 2);
  k.box(14, 23, 2, 11, 6, 12, 7); // a second, lower
  k.box(14, 23, 2, 11, 9, 9, 15);
  k.box(5, 10, 3, 9, 15, 19, 13); // a drum on top
  k.box(5, 10, 3, 9, 17, 17, 14);
});
// a big cargo box, 1.4 m: steel edges, hazard corners, a lit tag; stack a second on `z` 0.66
PROP_M.cargoBox = model(21, 21, 21, k => {
  k.box(0, 20, 0, 20, 0, 20, 14);
  for (const x of [0, 20]) for (const y of [0, 20]) k.box(x, x, y, y, 0, 20, 15);
  for (const z of [0, 20]) {
    k.box(0, 20, 0, 0, z, z, 15);
    k.box(0, 20, 20, 20, z, z, 15);
    k.box(0, 0, 0, 20, z, z, 15);
    k.box(20, 20, 0, 20, z, z, 15);
  }
  for (const y of [0, 20])
    for (let i = 0; i < 4; i++) {
      k.box(1 + i, 1 + i, y, y, 1, 4 - i, 4);
      k.box(19 - i, 19 - i, y, y, 16 + i, 19, 4);
    }
  for (const x of [0, 20]) k.box(x, x, 8, 12, 9, 11, 7);
  k.box(8, 12, 20, 20, 12, 13, 27);
});
for (const m of ["stallTea", "stallCloth", "stallLamps", "waterTank", "workbench", "trolley", "cargoBox"])
  PROP_M[m].noVault = true;
// the Dry Cell's front (tile A): warm lit panes either side of its door, shelves of bottles behind; concrete above
WTEX.A = Object.assign(
  wall(
    (x, y) => {
      if (x < 2 || x === 15 || x === 16 || y < 6) return [0, 0]; // mullions and the head
      if (y > 23) return [13, 0.1]; // the sill
      if (y === 12 || y === 19) return [3, 0.1]; // shelves
      if ((y > 8 && y < 12 && x % 5 === 2) || (y > 15 && y < 19 && x % 5 === 0)) return [7, 0.2]; // bottles
      return [19, 0];
    },
    { k: 102, dirt: 0.8 },
  ),
  { up: WTEX.w },
);
// the bar: dark stained boards up to a rail at half height, darker plaster over; a polished counter front
const barBody = sconce => (x, y) => {
  if (y >= 15) {
    if (y === 15) return [2, 0.2];
    if (x % 4 === 0) return [0, 0.15];
    return [1, -0.2 + hsh(x >> 2, y >> 3, 101) * 0.35 + ((y - 16) / 11) * 0.15];
  }
  if (y === 14) return [0, 0];
  if (sconce && x >= 14 && x <= 17 && y >= 5 && y <= 10) return y <= 6 ? [20, 0] : [19, 0]; // a wall light
  return [15, -0.1 + ((y - 3) / 11) * 0.25];
};
WTEX.b = wall(barBody(false), { k: 102, trim: 2, dirt: 0.9 });
WV.bar = [
  wall(barBody(false), { k: 103, trim: 2, dirt: 1.0 }),
  wall(barBody(false), { k: 104, trim: 2, dirt: 1.2 }),
  wall(barBody(true), { k: 105, trim: 2, dirt: 1.0 }),
];
MKN++; // a retired counter front's slot

// ---- doors: a leaf at real size in a frame, a small window, a handle and a number plate, set in the middle of the cell
// face. `top` is the row the leaf starts at: 7 for a 2.6 m wall (ceil 1.2), 10 for 3.1 m (1.4), 12 for 3.3 m (1.5)
const doorFace = (top, kind, around) => (x, y) => {
  const jamb = x === 8 || x === 23 || (y === top - 1 && x >= 8 && x <= 23);
  if (y === 0) return [0, 0];
  if (y === 1) return [13, -0.15];
  if (y === 2) return [15, 0.25];
  if (jamb && y >= top - 1) return [13, x === 8 ? 0.15 : -0.1];
  if (x === 7 || x === 24 || (y === top - 2 && x >= 7 && x <= 24)) return y >= top - 2 ? [0, 0] : around(x, y);
  if (x < 9 || x > 22 || y < top) return around(x, y);
  const u = x - 9,
    v = y - top,
    H = 31 - top;
  if (kind === "steel") {
    if (u >= 3 && u <= 10 && v >= 3 && v <= 8) return u === 3 || v === 3 ? [0, 0] : (u + v) % 6 < 2 ? [11, 0.1] : [8, 0.2]; // the window
    if (u >= 11 && u <= 12 && v >= H * 0.45 && v <= H * 0.45 + 3) return [12, 0]; // the handle
    if (u >= 3 && u <= 7 && v >= 11 && v <= 13) return v === 12 && u !== 5 ? [0, 0] : [12, 0]; // the number plate
    if (v >= H - 4) return [15, 0.1];
    return [14, -0.15 + (v / H) * 0.35 + (u === 0 ? -0.1 : 0)];
  }
  if (kind === "shop") {
    if (u === 0 || u === 13 || v === 0 || v >= H - 6) return v >= H - 6 ? [14, 0.1] : [13, 0.1];
    if (u === 11 && v >= 8 && v <= H - 12) return [12, 0]; // the push bar
    return (u + v) % 7 < 2 ? [11, 0.15] : [8, 0.25 - (v / H) * 0.2]; // the glass, a warm light behind
  }
  return [14, 0];
};
for (const [key, top, kind, around] of [
  ["s", 7, "steel", plates],
  ["e", 10, "steel", corrWall(false)],
  ["o", 12, "shop", barBody(false)],
  ["h", 7, "steel", roomWall(false)],
  ["m", 10, "shop", corrWall(false)],
])
  WTEX[key] = mk(doorFace(top, kind, around), { wear: 0.5 });

// ---- floors, by name (an `acoustics.zones` floor): each one texture so plates meet; they sound like the deck/boards/matting
Object.assign(FLOORS, {
  roomF: { name: "room floor", key: "clank", carry: 0.9 },
  bathF: { name: "tile", key: "clank", carry: 1.1 },
  corrA: { name: "corridor plate", key: "clank", carry: 1 },
  corrB: { name: "corridor plate", key: "clank", carry: 1 },
  liftF: { name: "lift floor", key: "clank", carry: 1 },
  barF: { name: "stained boards", key: "wood", carry: 0.85 },
  concF: { name: "concrete", key: "clank", carry: 1.1 },
  stepF: { name: "concrete steps", key: "clank", carry: 1.1 },
});
const slat = (x, y) => ((x & 3) < 2 ? [0, 0.15] : [14, 0.05]);
// the corridor: dark plate with a seam every half cell; a drain strip down the middle. `corrA` for the row of cells on the
// north side (the strip along its south edge), `corrB` the south side (strip along its north edge)
const corrFloor = north => (x, y) => {
  const e = north ? 31 - y : y;
  if (e <= 2) return e === 0 ? [0, 0] : e === 2 ? [13, 0.1] : slat(x, y);
  if (e === 3) return [0, 0.2];
  if (x === 0 || x === 16) return [0, 0.2];
  if (x === 1 || x === 17) return [14, 0];
  return [15, fbase(x, y, 110) * 0.7];
};
FLOOR_TEX.corrA = [mk(corrFloor(true), { wear: 0.4 })];
FLOOR_TEX.corrB = [mk(corrFloor(false), { wear: 0.4 })];
// the room: worn vinyl, large squares, a faint seam at the half cell
FLOOR_TEX.roomF = [
  mk((x, y) => (x === 0 || y === 0 ? [0, 0.15] : x === 16 || y === 16 ? [14, -0.1] : [15, fbase(x, y, 111) * 0.6 + 0.05]), {
    wear: 0.5,
  }),
];
// the bathroom: small dark tiles, four texels each, with grout lines
FLOOR_TEX.bathF = [
  mk((x, y) => (x % 4 === 0 || y % 4 === 0 ? [0, 0.1] : [((x >> 2) + (y >> 2)) & 1 ? 15 : 14, fbase(x, y, 112) * 0.5]), {
    wear: 0.3,
  }),
];
// the lift: anti-slip diamond tread in steel with a dark rim
FLOOR_TEX.liftF = [
  mk(
    (x, y) => (x === 0 || y === 0 || x === 31 || y === 31 ? [0, 0.1] : x < 3 || y < 3 || x > 28 || y > 28 ? [15, 0] : [14, 0.1]),
    { hi: tread, wear: 0.3 },
  ),
];
// the bar: wide dark boards, long and straight, a lighter worn path
FLOOR_TEX.barF = [
  mk(
    (x, y) => {
      const row = y >> 3;
      if ((y & 7) === 0) return [0, 0.2];
      const xb = (x + row * 11) & 31;
      if (xb === 0) return [0, 0.1];
      return [
        hsh(row, 4, 113) < 0.25 ? 2 : 1,
        -0.25 + (hsh(row, (x + row * 11) >> 4, 114) - 0.5) * 0.3 + (vnz(x / 6, row, 115, 8) - 0.5) * 0.2,
      ];
    },
    { wear: 0.6, grain: 0.15 },
  ),
];
// the Well: poured concrete, one slab a cell, a two-texel joint on its edges (so it holds still on the far copies)
FLOOR_TEX.concF = [mk((x, y) => (x <= 1 || y <= 1 ? [15, 0.1] : [14, -0.1 + fbase(x, y, 116) * 0.8]), { wear: 0, grain: 0.06 })];

// the Well's stair treads: the same concrete with a pale nosing along the north edge (both flights fall to the north), so
// each step shows from above
FLOOR_TEX.stepF = [
  mk((x, y) => (y <= 2 ? [13, y === 2 ? 0.2 : -0.1] : x <= 1 ? [15, 0.1] : [14, -0.02 + fbase(x, y, 123) * 0.8]), {
    wear: 0,
    grain: 0.06,
  }),
];

// the docks corridor's middle lane: the Well's concrete with a lit teal line down it, east to west (the way to the docks)
FLOOR_TEX.dockF = [
  mk(
    (x, y) =>
      y >= 14 && y <= 17
        ? y === 14 || y === 17
          ? [7, 0.1]
          : [27, 0]
        : x <= 1 || y <= 1
          ? [15, 0.1]
          : [14, -0.1 + fbase(x, y, 116) * 0.8],
    {
      wear: 0,
      grain: 0.06,
    },
  ),
];

// ---- ceilings, by name: CEIL_SETS[name] is a list like CEILS (06-level reads it with a level's `ceilTex`, once the engine has it)
const CEIL_SETS = {
  room: [mk((x, y) => beams(x, y, (x, y) => (x === 16 || y === 16 ? [14, 0] : [15, 0.1 + fbase(x, y, 117) * 0.6])))],
  corr: [
    mk((x, y) =>
      beams(x, y, (x, y) => {
        if (y >= 13 && y <= 18) return y === 13 ? [13, 0] : y === 18 ? [0, 0] : [14, -0.1 + (y - 14) * 0.08]; // a cable tray down the middle
        return [15, 0.1 + fbase(x, y, 118) * 0.6];
      }),
    ),
  ],
  lift: [
    mk((x, y) =>
      beams(x, y, (x, y) => {
        if (x >= 6 && x <= 25 && y >= 12 && y <= 19) return y === 12 || y === 19 ? [13, 0] : [19, 0]; // an amber strip light
        return [14, -0.1 + fbase(x, y, 119) * 0.6];
      }),
    ),
  ],
  bar: [mk((x, y) => beams(x, y, (x, y) => (x % 16 < 3 ? [1, 0.1] : [15, 0.2 + fbase(x, y, 120) * 0.5])))],
  well: [mk((x, y) => beams(x, y, (x, y) => (x === 16 || y === 16 ? [0, 0.2] : [14, 0.1 + fbase(x, y, 121) * 0.8])))],
};

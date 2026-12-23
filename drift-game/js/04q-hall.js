// ===== the Holdfast's doorways: frames that stand out of the wall, hung signs, and the leaves at the end of a stair =====
// What marks a way in (content/levels/well.js, content/views/holdfast.js): `doorFrame<X>` stands round a shop's open door, a deep steel
// frame with a line of the shop's own light in it, a kerb and a small roof; `blade<X>` hangs out from the wall beside it, a lit picture on
// both sides (no lettering anywhere); `barFront` is the Dry Cell's, two cells wide, under a ring of light. All thin enough to walk past.
// a shop's door frame: 1 cell wide, 0.22 deep, 1 cell high, open in the middle as wide as the door's opening (04d-berth unitDoorOpen)
const doorFrame = c =>
  model(36, 8, 34, k => {
    for (const [a, b, i] of [
      [2, 7, 8],
      [28, 33, 27],
    ]) {
      k.box(a, b, 0, 5, 0, 30, 15);
      k.box(a, b, 5, 5, 1, 29, 14);
      k.box(a + 1, a + 1, 5, 5, 1, 29, 13);
      k.box(a, b, 0, 6, 0, 2, 0); // the foot
      k.box(i, i, 2, 3, 3, 27, c); // the light in the reveal
      for (const z of [6, 16, 26]) k.box(a + 3, a + 4, 5, 5, z, z, 0); // bolts
    }
    k.box(2, 33, 0, 5, 28, 31, 15); // the lintel
    k.box(2, 33, 5, 5, 28, 30, 14);
    k.box(8, 27, 6, 6, 29, 29, c);
    k.box(9, 26, 2, 3, 27, 27, c); // and the light under it
    k.box(0, 35, 0, 7, 32, 33, 15); // a small roof over all of it
    k.box(0, 35, 7, 7, 33, 33, 13);
    for (let x = 8; x < 28; x++) k.box(x, x, 0, 7, 0, 0, (x >> 2) & 1 ? 14 : 15); // the kerb
  });
// the pictures on the hung signs, 9 x 9: a coin on a coin (loans), a tally (debts), a drop (clinic), a key (pawn), a crate (store), a cup (the bar)
const SIGN_ART = {
  Loan: "..#####..|.#.....#.|#..###..#|#.#...#.#|#.#...#.#|#.#...#.#|#..###..#|.#.....#.|..#####..",
  Debt: "#.#.#.#..|#.#.#.#.#|#.#.#.##.|#.#.###..|#.###.#..|###.#.#..|#.#.#.#..|#.#.#.#..|#.#.#.#..",
  Clin: "....#....|....#....|...###...|..#####..|.###.###.|.##...##.|.##...##.|..#####..|...###...",
  Pawn: "..###....|.#...#...|.#...#...|..###....|...#.....|...###...|...#.....|...###...|...#.....",
  Store: "#########|#...#...#|#...#...#|#..###..#|#########|#.......#|#.#####.#|#.......#|#########",
  Bar: ".#######.|.#.....#.|.#######.|.######..|..#####..|...###...|....#....|....#....|..#####..",
};
// a sign hung out from the wall on an arm, its lit picture on both faces: 13 x 13 texels, 0.45 out
const bladeSign = (c, art) =>
  model(18, 4, 18, k => {
    k.box(0, 17, 1, 2, 15, 16, 15); // the arm
    k.box(0, 0, 0, 3, 12, 17, 14); // its plate on the wall
    k.box(4, 16, 1, 2, 1, 13, 0); // the box
    for (const y of [0, 3]) {
      k.box(4, 16, y, y, 1, 13, 15);
      k.box(5, 15, y, y, 2, 12, 0);
      art
        .split("|")
        .forEach((row, j) =>
          [...row].forEach((q, i) => q === "#" && k.box(6 + (y ? i : 8 - i), 6 + (y ? i : 8 - i), y, y, 11 - j, 11 - j, c)),
        );
    }
    k.box(6, 6, 1, 2, 14, 14, 15);
    k.box(14, 14, 1, 2, 14, 14, 15);
  });
for (const [n, c] of [
  ["Loan", 22],
  ["Debt", 18],
  ["Clin", 27],
  ["Pawn", 20],
  ["Store", 23],
  ["Bar", 19],
]) {
  PROP_M["doorFrame" + n] = Object.assign(doorFrame(c), { thru: true, noShadow: true });
  PROP_M["blade" + n] = Object.assign(bladeSign(c, SIGN_ART[n]), { thru: true, noShadow: true });
}
// a ring of light on a dark disc with a cup in it, `s` texels across: the Dry Cell's mark
const ringMark = (k, cx, cz, r, y) => {
  for (let z = -r; z <= r; z++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, z);
      if (d <= r + 0.3) k.box(cx + x, cx + x, y, y, cz + z, cz + z, d > r - 1.2 ? 19 : d > r - 2.4 ? 0 : 15);
    }
  SIGN_ART.Bar.split("|").forEach((row, j) =>
    [...row].forEach((q, i) => q === "#" && k.box(cx - 4 + i, cx - 4 + i, y + 1, y + 1, cz + 4 - j, cz + 4 - j, 20)),
  );
};
Object.assign(PROP_M, {
  // the Dry Cell's front: two cells wide, a heavy frame, a canopy over the plaza with bulbs along its edge, the ring standing on it
  barFront: model(84, 22, 66, k => {
    for (const a of [2, 76]) {
      k.box(a, a + 5, 0, 7, 0, 32, 15);
      k.box(a, a + 5, 7, 7, 2, 31, 14);
      k.box(a + 2, a + 3, 7, 7, 3, 30, 19);
      k.box(a - 1, a + 6, 0, 8, 0, 2, 0);
    }
    k.box(0, 83, 0, 21, 33, 35, 15); // the canopy
    k.box(0, 83, 21, 21, 33, 35, 14);
    for (let x = 2; x < 84; x += 4) k.box(x, x + 1, 20, 21, 32, 32, (x * 7) % 11 === 3 ? 0 : 20); // its bulbs, one here and there dead
    for (let y = 3; y < 20; y += 5) k.box(1, 82, y, y, 32, 32, 0);
    for (const x of [16, 67]) for (let i = 0; i < 20; i++) k.box(x, x, i, i, 36 + ((20 - i) >> 1), 36 + ((20 - i) >> 1), 14); // the stays
    k.box(24, 59, 2, 4, 36, 37, 14);
    for (let z = -14; z <= 14; z++)
      for (let x = -14; x <= 14; x++) if (Math.hypot(x, z) <= 14.3) k.box(42 + x, 42 + x, 2, 4, 51 + z, 51 + z, 15);
    ringMark(k, 42, 51, 14, 5);
  }),
  // the ring on its own, on the wall over the bar's inner door
  barSign: model(23, 3, 23, k => ringMark(k, 11, 11, 11, 0)),
  // a double door seen from the stair: warm light in its two panes and under it. `wellLeaves`: the way out to the hall, cold light
  barLeaves: stairLeaves(19, 20),
  wellLeaves: stairLeaves(27, 28),
});
for (const m of ["barFront", "barSign", "barLeaves", "wellLeaves"]) Object.assign(PROP_M[m], { thru: true, noShadow: true });
// the two leaves in their frame, 1.5 cells wide: `c` the light round and under them, `p` in their panes
function stairLeaves(c, p) {
  return model(50, 3, 31, k => {
    k.box(0, 49, 0, 1, 0, 30, 15);
    k.box(1, 48, 1, 1, 0, 29, c);
    k.box(2, 47, 0, 1, 1, 28, 0);
    for (const a of [3, 25]) {
      k.box(a, a + 21, 1, 1, 1, 27, 14);
      k.box(a + 1, a + 20, 1, 1, 26, 26, 13);
      k.box(a + 4, a + 17, 1, 1, 13, 23, 0);
      k.box(a + 5, a + 16, 1, 1, 14, 22, p);
      k.box(a + 10, a + 11, 1, 1, 14, 22, 15);
      k.box(a + 1, a + 20, 1, 1, 1, 5, 15);
      k.box(a === 3 ? 21 : 27, a === 3 ? 22 : 28, 2, 2, 8, 20, 13); // the pull bar
    }
  });
}
// ----- the great hall over the Well (content/levels/well.js): what is too big for one storey -----
// how far texel (x, z) of a disc's picture is from its middle, and which way (0 to 1 round)
const polar = (x, z) => [Math.hypot(x, z), (Math.atan2(z, x) / (2 * Math.PI) + 1) % 1];
// the air plant's great fan, 7.4 cells across, in the end wall over the bar: stopped long ago. Its housing, the works' light behind it through a
// grille, eight blades (one gone, one bent out of line), a hub, two struts before it
PROP_M.greatFan = model(
  120,
  14,
  120,
  k => {
    for (let z = 0; z < 120; z++)
      for (let x = 0; x < 120; x++) {
        const [r, a] = polar(x - 59.5, z - 59.5),
          put = (y0, y1, c) => k.box(x, x, y0, y1, z, z, c);
        if (r > 59.5) continue;
        if (r > 52) {
          const bolt = r > 54.5 && r < 57.5 && (a * 48) % 1 < 0.22;
          put(0, r > 57.5 ? 8 : 10, bolt ? 0 : r > 57.5 ? 15 : 14); // the rim
          if (r < 53.2) put(11, 11, 13);
          continue;
        }
        // the light behind, brightest in the middle, barred; one quarter of it is out
        const dead = a > 0.62 && a < 0.8;
        put(0, 0, (x + 2) % 9 < 2 || (z + 4) % 15 < 2 ? 0 : dead ? 15 : r < 30 ? 20 : r < 44 ? 19 : 3);
        // the blades: broad, swept back, with a pale leading edge
        const n = 8,
          t = (((a + r * 0.0011) * n) % 1) + 0,
          b = Math.floor((a + r * 0.0011) * n) % n,
          w = 0.34 + 0.24 * (r / 52);
        if (r > 9 && r < 50 && b !== 2 && t < w) {
          const y = 3 + Math.round((t / w) * 3) + (b === 5 && r > 26 ? 3 : 0);
          if (!(b === 5 && r > 44)) put(y, y + 1, t < 0.05 ? 13 : t > w - 0.05 ? 0 : r % 14 < 1 ? 0 : 15);
        }
        if (r < 10) put(1, r < 5 ? 11 : 9, r < 2 ? 0 : r > 8.6 ? 14 : 15); // the hub
      }
    for (const q of [36, 80]) k.box(q, q + 3, 9, 12, 4, 115, 15); // the struts
    for (const q of [36, 80]) k.box(q, q, 12, 12, 5, 114, 14);
    k.box(6, 113, 10, 12, 58, 61, 15);
    k.box(6, 113, 12, 12, 61, 61, 14);
  },
  16,
);
// a long cloth hung down a wall or off a bridge, 1.2 cells wide, faded and torn at its foot: `c` its colour, `d` the mark's; `h` texels (16 to a cell)
const longCloth = (c, d, h, seed) =>
  model(
    22,
    3,
    h,
    k => {
      k.box(0, 21, 0, 2, h - 2, h - 1, 15);
      for (let x = 1; x < 21; x++) {
        const foot = Math.round(3 + hsh(x >> 1, seed, 91) * 9 + hsh(x >> 3, seed, 92) * 10),
          fold = 1 + (((x * 3) >> 3) & 1);
        for (let z = foot; z < h - 2; z++) {
          if (hsh(x >> 1, z >> 2, seed + 93) < 0.012) continue; // holes
          const m = Math.hypot(x - 10.5, (z - h * 0.62) * 0.95),
            ring = m < 8.3 && m > 6.2,
            bar = z > h * 0.62 - 1.5 && z < h * 0.62 + 1.5 && m < 4,
            hem = z < foot + 2 || x < 2 || x > 19;
          k.box(x, x, fold, fold, z, z, ring || bar ? d : hem ? 15 : c);
        }
      }
    },
    16,
  );
// a freight container on its own, 3 x 1.25 x 1.3 cells: folded steel in a frame, doors at one end, a paint patch of another colour
const freight = (c, d) =>
  model(
    48,
    20,
    21,
    k => {
      k.box(0, 47, 1, 18, 1, 19, c);
      for (let x = 2; x < 46; x += 3)
        (k.box(x, x, 0, 0, 2, 18, c), k.box(x, x, 19, 19, 2, 18, c), k.box(x + 1, x + 1, 1, 18, 20, 20, c));
      for (let x = 3; x < 46; x += 3) (k.box(x, x, 1, 1, 2, 18, 15), k.box(x, x, 18, 18, 2, 18, 15));
      for (const x of [0, 46]) for (const y of [0, 18]) k.box(x, x + 1, y, y + 1, 0, 20, 14);
      for (const z of [0, 19]) for (const y of [0, 18]) k.box(0, 47, y, y + 1, z, z + 1, 14);
      for (const x of [0, 46]) for (const z of [0, 19]) k.box(x, x + 1, 0, 19, z, z + 1, 14);
      for (const y of [4, 8, 11, 15]) k.box(47, 47, y, y, 2, 18, 13); // the doors' bars
      k.box(47, 47, 9, 10, 2, 18, 0);
      for (const y of [0, 19]) (k.box(28, 38, y, y, 7, 14, d), k.box(5, 16, y, y, 4, 5, 13));
    },
    16,
  );
Object.assign(PROP_M, {
  clothRed: longCloth(1, 4, 70, 1),
  clothTeal: longCloth(7, 13, 56, 2),
  clothGrey: longCloth(14, 3, 62, 3),
  freightRust: freight(3, 14),
  freightTeal: freight(7, 15),
  freightGrey: freight(14, 2),
});
for (const m of ["greatFan", "clothRed", "clothTeal", "clothGrey"]) Object.assign(PROP_M[m], { thru: true, noShadow: true });
// the walls of the hall's upper storeys (level key `high`, 06-level highLook): homes stacked over the galleries, most of them given up
const hiPlate = (x, y) =>
  x === 0 || y === 0 ? [15, 0.35] : x === 1 || y === 1 ? [14, -0.3] : [14, 0.05 + hsh(x >> 3, y >> 3, 45) * 0.25];
// a window of a storey up there: two tall panes and a sill with a box or a rag on it; c: its light (-1 none), k: how it differs
const hiPane = (c, k) => (x, y) => {
  const u = x % 16,
    n = x >> 4;
  if (y > 25 && y < 28) return u < 1 ? [0, 0] : [13, y === 26 ? -0.1 : 0.4]; // the sill
  if (u < 3 || u > 12 || y < 5 || y > 25) return y >= 28 && k === 2 && u > 4 && u < 11 ? [n ? 2 : 7, 0.4] : hiPlate(x, y);
  if (u === 3 || u === 12 || y === 5 || y === 25) return [15, 0.4];
  if (c < 0 || (k === 1 && n))
    return k === 3 && Math.abs(u - 8 + (y - 14) / 3) < 1 ? [15, -0.3] : [0, 0.2 - (u - 3 === (25 - y) >> 1 ? 0.8 : 0)];
  if (u === 7 || y === 13) return [0, 0];
  if (k === 2 && y > 6 && y < 13 && u > 7) return [c - 16, -0.2]; // a blind half down
  if (k === 0 && n === 0 && y > 17 && u > 8 && u < 12) return [0, 0]; // someone's plant or shoulders
  return [c, y < 13 ? 0.4 : 0];
};
Object.assign(WTEX, {
  hiBeam: unitTex((x, y) => {
    if (y < 3) return [13, y ? 0.2 : -0.2];
    if (y > 27) return [15, y === 28 ? -0.2 : 0.4];
    if (y > 11 && y < 20) return x % 16 > 3 && x % 16 < 12 ? [0, y === 12 ? 0.6 : 0] : [15, 0.1]; // the beam's web, cut out
    return x % 8 === 4 && (y === 7 || y === 24) ? [13, -0.2] : [14, y > 19 ? 0.25 : 0];
  }, 9120),
  hiWarm: unitTex(hiPane(19, 0), 9121),
  hiHalf: unitTex(hiPane(20, 1), 9122),
  hiPale: unitTex(hiPane(27, 2), 9123),
  hiDark: unitTex(hiPane(-1, 0), 9124),
  hiBroke: unitTex(hiPane(-1, 3), 9125),
  hiPlate: unitTex(hiPlate, 9126),
  hiShut: unitTex(
    (x, y) => (x > 3 && x < 28 && y > 4 && y < 26 ? [y % 4 === 0 ? 0 : 15, y % 4 === 1 ? -0.3 : 0.1] : hiPlate(x, y)),
    9127,
  ),
  hiPipe: unitTex((x, y) => {
    for (const [a, b, c] of [
      [6, 12, 14],
      [15, 18, 7],
      [22, 23, 3],
    ])
      if (y >= a && y <= b) return x % 16 < 2 ? [13, 0] : [c, y === a ? -0.5 : y === b ? 0.6 : 0.1];
    return y === 13 || y === 19 ? [0, 0.3] : hiPlate(x, y);
  }, 9128),
});

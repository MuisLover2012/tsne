// ===== Level: their open deck, from your runner's side hatch to the tower =====
// The raiders' big ship, outside: you crossed it as a prisoner of its lines, now you cross it on your feet, in one of their suits
// (js/18ze-crossing.js, js/17y-hulldeck.js). It is the same deck you saw through your glass: the model `spacer` (js/18p-cutspace.js) at a
// person's size, 3.75 cells to one of its own, and your runner held over it where she was pulled down (`rest` in content/ambush.js). North up,
// east is the way to the tower. All that stands on it is the yard's (js/13v-yard.js); the deck itself is floor one cell up.
//
// Plan (118 x 61): L your lock (3.6 up in the runner's side; her nose at x 34), = the middle way between yellow lines, a letter: containers
// (how many high), T the tower with their airlock at (112, 30)
//
//   ###################################################################################   y 0..3: rows of containers along both sides
//        .        6666666666666     11    2     22     555555555555      1          .  T
//      ----       6666666666666   11    1    11   2    555555555555   11   1         .  T
//     | L  |>==========================================================================[T   y 26..34: the middle way
//      ----        11   2   1   2    22   77777777777777777   11  2    1    22       .  T
//        .         11 2     1     2  1    77777777777777777  1    22       1         .  T
//   ###################################################################################
(() => {
  const W = 118,
    H = 61,
    U = 3.75, // cells to a cell of the model
    HER = [20.7, 30.5], // your runner's middle
    REST = AMBUSH_DATA.flight.big.rest,
    DECK = 1,
    BOX = 1.2, // how high a container stands
    LOCK = DECK + (REST[2] - 1.6) * U - 1.1, // the floor of her lock
    HATCH = [14, 28],
    DOOR = [112, 30],
    FAR = (238 * Math.PI) / 180, // where the Concord stands, far off: over your ship's port quarter
    E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  // [x0, y0, x1, y1, how many high]. The three big ones stand where the model has them
  const CARGO = [
    [37, 4, 48, 19, 6],
    [63, 38, 77, 52, 7],
    [82, 4, 92, 15, 5],
    // the north side
    [49, 14, 50, 18, 3],
    [51, 15, 52, 18, 1],
    [52, 6, 56, 7, 1],
    [54, 11, 58, 12, 2],
    [56, 17, 60, 18, 1],
    [62, 6, 63, 10, 2],
    [62, 14, 63, 18, 1],
    [66, 12, 70, 13, 1],
    [67, 5, 71, 6, 2],
    [66, 20, 70, 21, 1],
    [74, 8, 75, 12, 1],
    [79, 12, 80, 15, 1], // (one high, and none further on: here a ship comes down and slides over the middle way)
    [88, 18, 89, 20, 1],
    [94, 5, 98, 6, 1],
    [105, 21, 106, 24, 1],
    // the south side
    [38, 38, 42, 39, 1],
    [38, 44, 39, 48, 2],
    [43, 50, 47, 51, 1],
    [46, 40, 47, 44, 1],
    [50, 37, 54, 38, 2],
    [51, 45, 52, 49, 1],
    [55, 42, 59, 43, 1],
    [56, 50, 60, 51, 2],
    [60, 45, 61, 48, 3],
    [80, 38, 84, 39, 1],
    [80, 44, 81, 48, 2],
    [84, 50, 88, 51, 1],
    [87, 38, 88, 42, 1],
    [86, 45, 90, 46, 2],
    [93, 38, 94, 41, 1],
    [105, 38, 106, 41, 1],
  ];
  // the rows along both sides: nobody gets past them
  const ROWS = [];
  for (let x = 2, i = 0; x < 112; x += 8, i++) {
    const n = [4, 5, 4, 3, 5, 4, 6, 4, 5, 3, 4, 5, 4, 4][i % 14];
    ROWS.push(
      [x, 0, Math.min(x + 7, 111), 3, n],
      [x, 57, Math.min(x + 7, 111), 60, [5, 4, 4, 6, 3, 4, 5, 4, 4, 5, 4, 3, 5, 4][i % 14]],
    );
  }
  const FH = Array.from({ length: H }, () => Array(W).fill(DECK));
  for (const [x0, y0, x1, y1, n] of CARGO)
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) FH[y][x] = DECK + n * BOX;
  for (let y = 0; y < 3; y++) FH[HATCH[1] + y][HATCH[0]] = LOCK;
  // what holds her up: [the middle of its cell, how high its stack of beams, the fitting on top of that, which way]
  const STANDS = [
    [13.5, 29.5, 1.56, "b4Cradle", 0],
    [13.5, 31.5, 1.56, "b4Cradle", Math.PI],
    [26.5, 29.5, 1.84, "b4Cradle", 0],
    [26.5, 31.5, 1.84, "b4Cradle", Math.PI],
    [10.5, 26.5, 1.6, "b4Clamp", 0],
    [10.5, 34.5, 1.6, "b4Clamp", Math.PI],
  ];
  for (const [x, y, h] of STANDS) FH[y | 0][x | 0] = DECK + h + 1.5;
  // what is left of her wing, laid over two beams to be cut into plates: where it lies (the first thing you see as your hatch slides open), and
  // its boxes
  const TORN = [16, 13, 19, 13],
    WING = [
      [-1.6, -1.42, -0.46, 0.46, 0, 0.42, 15, "plate", 1],
      [1.3, 1.48, -0.46, 0.46, 0, 0.42, 15, "plate", 1],
      [-1.95, 0.62, -0.45, 0.47, 0.42, 0.5, 14, "plate", 0.9],
      [0.7, 1.9, -0.45, 0.32, 0.42, 0.5, 14, "plate", 0.9],
      [-1.95, 0.62, -0.45, -0.33, 0.5, 0.57, 13, "plate", 0.8],
      [-1.95, -1.6, -0.3, 0.47, 0.5, 0.515, 4],
      [-0.5, -0.42, -0.33, 0.47, 0.5, 0.54, 13],
      [0.98, 1.06, -0.45, 0.32, 0.5, 0.54, 13],
    ];
  for (let x = TORN[0]; x <= TORN[2]; x++) FH[TORN[1]][x] = DECK + 0.5;
  // a stack of beams, crosswise, on a foot plate
  const crib = h => [
    [-0.5, 0.5, -0.5, 0.5, 0, 0.07, 15, "plate", 1],
    ...[...Array(5)].flatMap((_, i) => {
      const z0 = 0.07 + (i * (h - 0.07)) / 5,
        z1 = z0 + (h - 0.07) / 5 - 0.02,
        c = i % 3 ? 14 : 15;
      return [-0.3, 0.3].map(o =>
        i % 2
          ? [o - 0.12, o + 0.12, -0.46, 0.46, z0, z1, c, "plate", 0.8]
          : [-0.46, 0.46, o - 0.12, o + 0.12, z0, z1, c, "plate", 0.8],
      );
    }),
  ];
  // the model's deck and all that stands out of it, but for its cargo (above) and the front of its tower (below)
  const inside = b => b[1] <= 1 && b[5] > 1.55 && !(b[0] === -36 && b[1] === -29) && !(b[4] === 1.6 && b[0] > -25 && b[1] < -8);
  const Z = bz => DECK + (bz - 1.6) * U,
    X = bx => HER[0] + (REST[0] - bx) * U,
    FACE = X(-29);
  const lamps = [],
    props = [];
  const put = (m, x, y, fa = 0, z = 0) => props.push([m, x, y, fa, z]);
  const AMBER = [255, 172, 92],
    COLD = [196, 214, 255],
    RED = [255, 58, 44],
    far = [Math.cos(FAR), Math.sin(FAR)].map(v => v * 0.94),
    KEY = [...far, 0.34, 0.75];
  const lamp = (x, y, z, c, i, r, more) => lamps.push({ x, y, z, r, i, c, hang: true, cone: false, ...more });
  // the lamps along the middle way, and a few in the dark between the containers. They go out one after another (`fl: "deck"`, 18ze; `seed`: how
  // far from your ship)
  const post = (x, y) => {
    put("hullLamp", x, y);
    lamp(x, y, 1.36, AMBER, 1.35, 6.6, { fl: "deck", seed: x - 37 });
  };
  for (let x = 39; x < 108; x += 11) (post(x, 25.4), post(x + 5.5, 35.6));
  // the red of the bridge falls on the deck before it; the airlock's own lamp; two work lamps on your ship
  lamp(107.5, HER[1], 23, RED, 0.75, 15);
  lamp(100, HER[1], 20, RED, 0.45, 20);
  for (const [x, y, z] of AMBUSH_DATA.cross.beams.at) lamp(x - 0.4, y, z, COLD, 1.6, 7, { fl: "hunt" }); // the tower's searchlights
  lamp(110.6, HER[1], 1.6, COLD, 1.5, 5.5);
  lamp(113.6, HER[1], 1.1, COLD, 1.1, 3); // inside their lock
  lamp(HATCH[0] + 0.5, HATCH[1] + 2.6, LOCK + 1, [255, 150, 92], 3.4, 5); // and the emergency lamp on the back wall of yours
  // what she stands in and hangs from: cradles under her, clamps at her tail, hoses; the work lamps on her
  for (const [x, y, , m, fa] of STANDS) put(m, x, y, fa, -1.5); // (from the top of its cell)
  put("b4Hose", 30.5, 34.4, 0.4);
  put("b4Hose", 12.4, 24.6, 2.2);
  const flood = (x, y, fa, more) => {
    put("b4Floodlamp", x, y, fa);
    lamp(x + Math.cos(fa) * 1.2, y + Math.sin(fa) * 1.2, 1.9, COLD, 3, 15, { fl: "deck", seed: 0, ...more });
  };
  flood(37.2, 24.2, 2.7);
  flood(37.2, 36.8, -2.7);
  flood(25.4, 15.2, 2.9);
  flood(9.5, 22.4, 0.9);
  // the leaf of their airlock: a thick plate with ribs and a small dark pane; and the wheel on its housing that you wind it open by
  const LEAF = [
    [0.12, 0.24, -0.5, 0.5, 0, 1.25, 14, "plate", 0.8],
    [0.08, 0.12, -0.5, 0.5, 0.06, 0.16, 4, "hazard", 0.6],
    [0.08, 0.12, -0.5, 0.5, 1.06, 1.16, 4, "hazard", 0.6],
    [0.09, 0.12, -0.13, 0.13, 0.82, 0.96, 0],
    [0.07, 0.12, -0.17, -0.13, 0.78, 1, 13],
    [0.07, 0.12, 0.13, 0.17, 0.78, 1, 13],
    [0.09, 0.12, -0.42, 0.42, 0.44, 0.5, 13],
    [0.09, 0.12, -0.42, 0.42, 0.26, 0.32, 13],
  ];
  const { wheel: WH } = AMBUSH_DATA.cross.door,
    WHEEL = [
      ...[...Array(16)].map((_, i) => {
        const a = (i / 16) * Math.PI * 2,
          y = Math.cos(a) * WH.r,
          z = Math.sin(a) * WH.r;
        return [-0.02, 0.012, y - 0.03, y + 0.03, z - 0.026, z + 0.026, 3];
      }),
      [-0.02, 0.1, -0.026, 0.026, -0.026, 0.026, 13],
      [-0.01, 0.006, -WH.r, WH.r, -0.012, 0.012, 3],
      [-0.01, 0.006, -0.012, 0.012, -WH.r, WH.r, 3],
    ];
  addLevel({
    id: "their-deck",
    name: "Their deck",
    w: W,
    h: H,
    rects: [
      [3, 4, 110, 56],
      [111, DOOR[1], DOOR[0] + 1, DOOR[1]], // into their lock, up to its back wall
    ],
    doors: [HATCH, DOOR], // your side hatch and their airlock: the yard draws the leaves, the engine only holds you
    bareDoors: [HATCH, DOOR],
    doorStyle: "frame",
    holds: [
      [...HATCH, 0],
      [...DOOR, 1],
    ],
    talks: {
      crates: [
        { x: 45.2, y: 36.6, fa: E },
        { x: 46.6, y: 36.6, fa: Wd },
      ],
    },
    life: "their-deck",
    earshot: 15,
    floorh: FH,
    leap: DECK,
    yardFloor: [...[...CARGO, ...ROWS].map(b => b.slice(0, 4)), ...STANDS.map(([x, y]) => [x | 0, y | 0, x | 0, y | 0]), TORN],
    shell: true,
    hull: {
      at: HER,
      deck: DECK,
      big: AMBUSH_DATA.flight.big,
      concord: FAR,
      pull: [3, 4.15],
      roofs: [[9, 24.6, 33.5, 36.4, DECK + 2.7]],
    },
    props,
    lamps,
    yard: {
      models: [
        { ship: "spacer", keep: inside, at: [X(0), HER[1], Z(0) - 0.02], yaw: Math.PI, scale: U, room: true },
        { kit: "cargo", a: { blocks: [...CARGO, ...ROWS], base: DECK, h: BOX }, at: [0, 0, 0], room: true },
        { near: "runner", less: "hatch", at: [HER[0], HER[1], Z(REST[2])], room: true, torn: true },
        { near: "runner", only: "hatch", at: [HER[0], HER[1], Z(REST[2])], room: true, torn: true, move: { key: "hatch", by: [0, 0.2, 0], then: [-1.04, 0, 0] } }, // prettier-ignore
        // the tower's front, round their airlock
        { kit: "towerfront", a: { half: 33.75, high: Z(11) - DECK, slit: [24, 27.75], w: 26.25, door: [0.5, 1.25, 2.6] }, at: [FACE, HER[1], DECK], room: true }, // prettier-ignore
        {
          boxes: LEAF,
          at: [FACE + 0.42, HER[1], DECK],
          room: true,
          move: { key: "theirs", by: [0.05, 0, 0], then: [0, 0, 1.24] },
        }, // its leaf goes up into the wall
        { boxes: WHEEL, at: WH.at, room: true },
        ...STANDS.map(([x, y, h]) => ({ boxes: crib(h), at: [x, y, DECK], room: true })),
        { boxes: WING, at: [18, 13.5, DECK], yaw: Math.PI, room: true },
      ],
      lamps: [],
      key: KEY,
    },
    setups: [{ name: "Their deck", foes: AMBUSH_DATA.cross.crew }],
    spawn: [HATCH[0] + 0.5, HATCH[1] + 1.5, N],
    noVault: false,
    walls: "ship",
    ceil: 60,
    air: { fog: 0, dens: 0.02, fc: [10, 12, 20], hi: 0.4, hr: 0.5, lc: AMBER },
    amb: 2.2,
    gain: 3,
    fog: 0.006,
    dress: 0,
    dust: 0,
    seed: 7117,
    acoustics: {
      room: "vacuum",
      floor: "hullP",
      zones: [
        { r: [3, 26, 111, 26], room: "vacuum", floor: "hullN" },
        { r: [3, 34, 111, 34], room: "vacuum", floor: "hullS" },
        { r: [54, 4, 55, 56], room: "vacuum", floor: "hullR" },
        { r: [99, 4, 100, 56], room: "vacuum", floor: "hullR" },
      ],
    },
  });
})();

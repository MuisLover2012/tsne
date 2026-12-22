// ===== Level: their open deck, from your runner's side hatch to the tower =====
// The raiders' big ship, outside: you crossed it as a prisoner of its lines, now you cross it on your feet, in one of their suits
// (js/18ze-crossing.js, js/17y-hulldeck.js). It is the same deck you saw through your glass: the model `spacer` (js/18p-cutspace.js) at a
// person's size, 3.75 cells to one of its own, and your runner held over it where she was pulled down (`rest` in content/ambush.js). North up,
// east is the way to the tower. All that stands on it is the yard's (js/13v-yard.js); the deck itself is floor one cell up.
//
// Plan (118 x 61): L your lock (3.6 up in the runner's side; her nose at x 34), = the middle way between yellow lines, a letter: containers
// (how many high), W the two walls, G the cage gate in the first, B the barricade in the gap of the second, X the piece of it a ship breaks out, > a way
// through a container (the first up on another one), T the tower with their airlock at (112, 30)
//
//   ###################################################################################   y 0..3: rows of containers along both sides
//        .        6666666666666    WWWW    2                WWWWWWWW       .  T
//      ----       6666666666666    WWWW         11    11    XXX      2     .  T
//     | L  |>======================GGGG=====================BBB============[T   y 26..34: the middle way
//      ----        11   2   1      WWWW 1 77777777777777    WWW            .  T
//        .         11 2     1     >>>>>   77777777777777    >>>     2      .  T
//   ##########################-WWWW-########################WWW######################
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
  // [x0, y0, x1, y1, how many high]. Three big ones stand where the model has them (the third is a part of wall two)
  const CARGO = [
    [37, 4, 48, 19, 6],
    [63, 38, 77, 52, 7],
    // the north side
    [49, 14, 49, 18, 2],
    [61, 5, 62, 9, 2],
    [64, 21, 65, 24, 1],
    [70, 21, 73, 22, 1],
    [94, 5, 98, 6, 1],
    [96, 9, 97, 13, 2],
    [105, 21, 106, 24, 1],
    // the south side
    [38, 38, 42, 39, 1],
    [38, 44, 39, 48, 2],
    [43, 50, 47, 51, 1],
    [46, 40, 47, 43, 1],
    [60, 42, 60, 46, 1],
    [59, 53, 60, 55, 2],
    [61, 35, 62, 38, 1],
    [80, 50, 81, 53, 2],
    [93, 38, 94, 41, 1],
    [94, 47, 98, 48, 2],
    [105, 38, 106, 41, 1],
    // over the middle way before wall two: something to get behind
    [71, 32, 72, 33, 1],
    [77, 27, 77, 29, 1],
  ];
  // the two walls, side to side, too high to leap onto: [x0, y0, x1, y1, how many high, how high its foot is over the deck]. What is left open in them
  // is said in AMBUSH_DATA.walls (js/18zea-walls.js): the gate and the way through a container on top of another; the barricade, the piece a ship
  // breaks out (`breach`), and a container on fire
  const WALLS = [
    [53, 4, 57, 9, 5],
    [52, 10, 57, 17, 7],
    [53, 18, 57, 23, 6],
    [52, 24, 57, 28, 9],
    [52, 32, 57, 36, 8],
    [53, 37, 57, 43, 7],
    [53, 44, 57, 44, 1], // (you go along on top of this one, inside the next)
    [53, 44, 57, 44, 4, 2.6],
    [53, 45, 57, 50, 6],
    [52, 51, 57, 56, 8],
    [51, 44, 52, 44, 1], // the step up to it
    [84, 4, 92, 8, 6],
    [84, 9, 88, 9, 6],
    [84, 25, 88, 26, 8],
    [84, 34, 88, 38, 7],
    [84, 39, 88, 44, 6],
    [84, 45, 88, 45, 4, 1.4],
    [84, 46, 88, 51, 7],
    [84, 52, 88, 56, 6],
  ];
  const { gate: GATE, breach: BREACH, hold: HOLD, crawl: CRAWL, burning: BURN } = AMBUSH_DATA.walls;
  // the rows along both sides: nobody gets past them
  const ROWS = [];
  for (let x = 2, i = 0; x < 112; x += 8, i++) {
    const n = [4, 5, 4, 3, 5, 4, 3, 3, 4, 3, 4, 5, 4, 4][i % 14]; // (a ship comes down over the low ones)
    ROWS.push(
      [x, 0, Math.min(x + 7, 111), 3, n],
      [x, 57, Math.min(x + 7, 111), 60, [5, 4, 4, 6, 3, 4, 5, 4, 4, 5, 4, 3, 5, 4][i % 14]],
    );
  }
  const FH = Array.from({ length: H }, () => Array(W).fill(DECK));
  const raise = ([x0, y0, x1, y1], h) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) FH[y][x] = DECK + h;
  };
  for (const b of CARGO) raise(b, b[4] * BOX);
  for (const b of WALLS) if (!b[5]) raise(b, b[4] * BOX);
  raise(GATE.cells, GATE.high + 4); // (bars over it up to the beam: nobody leaps it either)
  for (const [r, h] of HOLD.stands) raise(r, h);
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
  const inWall = x => (x > 51 && x < 59) || (x > 83 && x < 90);
  for (let x = 39; x < 108; x += 11) for (const [u, y] of [[x, 25.4], [x + 5.5, 35.6]]) if (!inWall(u)) post(u, y); // prettier-ignore
  // the gate: a warm lamp on each tower, so that you see from far off who stands there; a cold one behind it. The way through on its south flank is
  // dark but for one small lamp inside; by wall two a lamp for whoever loads there
  lamp(49.6, 27.6, 1.9, AMBER, 2.6, 5.6, { fl: "deck", seed: 12 });
  lamp(49.6, 33.4, 1.9, AMBER, 2.6, 5.6, { fl: "deck", seed: 12 });
  lamp(59.4, 30.5, 3, COLD, 1.3, 6, { fl: "deck", seed: 20 });
  lamp(55.4, 44.5, 2.1, AMBER, 0.9, 2.6);
  lamp(91, 34.6, 2.4, AMBER, 1.5, 5, { fl: "deck", seed: 55 });
  // the red of the bridge falls on the deck before it; the airlock's own lamp; two work lamps on your ship
  lamp(107.5, HER[1], 23, RED, 0.75, 15);
  lamp(100, HER[1], 20, RED, 0.45, 20);
  for (const [x, y, z] of AMBUSH_DATA.cross.beams.at) lamp(x - 0.4, y, z, COLD, 1.6, 7, { fl: "hunt" }); // the tower's searchlights
  lamp(110.6, HER[1], 1.6, COLD, 1.5, 5.5);
  lamp(113.6, HER[1], 1.1, COLD, 1.1, 3); // inside their lock
  lamp(HATCH[0] + 0.5, HATCH[1] + 2.55, 0.86, [255, 158, 92], 3.1, 4.6, { fl: "lock" }); // the emergency lamp on the back wall of yours (18ze)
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
  flood(21.8, 16.6, -2.43); // (at the cutters, its back to your hatch: they stand dark before what they cut)
  flood(9.5, 22.4, 0.9);
  // two medic cases on the way: on the first wall's dark flank, and behind the second one
  const CASES = [
    { x: 52.6, y: 47.4, fa: Wd },
    { x: 89.6, y: 35.6, fa: E },
  ];
  for (const c of CASES) put("chest", c.x, c.y, c.fa);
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
  // a ring of boxes standing across the way you look, round x, z: r wide, from y0 to y1 deep
  const ring = (x, z, r, y0, y1, w, c, n = 14) =>
    [...Array(n)].map((_, i) => {
      const a = (i / n) * Math.PI * 2,
        u = x + Math.cos(a) * r,
        v = z + Math.sin(a) * r;
      return [u - w, u + w, y0, y1, v - w, v + w, c];
    });
  // your own lock from the inside (from the middle of the hatch's sill: x along it, y in from the leaf, z up). What is on the leaf goes with it:
  // ribs, a worn edge, the hand wheel, and a small pane with their work lamps in it
  const LEAFIN = [
      [-0.49, 0.49, 0, 0.012, 0.02, 1.08, 14, "plate", 0.6],
      ...[-0.4, 0.33].map(x => [x, x + 0.07, 0, 0.055, 0.03, 1.07, 13, "plate", 0.6]),
      ...[0.1, 0.52, 0.95].map(z => [-0.33, 0.33, 0, 0.04, z, z + 0.055, 13, "plate", 0.6]),
      [-0.49, -0.42, 0.012, 0.03, 0.02, 1.08, 4, "hazard", 0.5],
      [0.42, 0.49, 0.012, 0.03, 0.02, 1.08, 4, "hazard", 0.5],
      // the pane, its frame and four bolts
      [-0.19, 0.19, 0.012, 0.05, 0.64, 0.9, 15],
      [-0.13, 0.13, 0.05, 0.053, 0.69, 0.85, 8],
      [-0.13, 0.02, 0.053, 0.055, 0.69, 0.725, 9],
      [0.05, 0.075, 0.053, 0.056, 0.76, 0.78, 28],
      [-0.075, -0.06, 0.053, 0.056, 0.775, 0.788, 20],
      [-0.03, -0.018, 0.053, 0.056, 0.8, 0.81, 20],
      ...[-0.165, 0.165].flatMap(x => [0.665, 0.875].map(z => [x - 0.012, x + 0.012, 0.05, 0.062, z - 0.012, z + 0.012, 13])),
      // the wheel, on its housing
      [-0.07, 0.07, 0.012, 0.055, 0.29, 0.43, 15],
      [-0.022, 0.022, 0.055, 0.095, 0.338, 0.382, 13],
      ...ring(0, 0.36, 0.125, 0.075, 0.095, 0.017, 3),
      [-0.12, 0.12, 0.079, 0.091, 0.352, 0.368, 3],
      [-0.008, 0.008, 0.079, 0.091, 0.24, 0.48, 3],
      // a plate with what is left of its paint, a grab bar
      [0.12, 0.31, 0.012, 0.018, 0.24, 0.42, 2],
      [0.14, 0.24, 0.018, 0.02, 0.3, 0.36, 3],
      [-0.29, -0.265, 0.04, 0.075, 0.2, 0.48, 4],
    ],
    // and the lock round you: a rail and the hoses on one side, bottles and the works of the hatch on the other, a tray of cables overhead
    LOCKIN = [
      [-0.47, -0.445, 0.5, 2.3, 0.44, 0.468, 4],
      ...[0.55, 1.35, 2.2].map(y => [-0.5, -0.445, y, y + 0.03, 0.43, 0.478, 13]),
      [-0.5, -0.462, 0.6, 0.64, 0.5, 1.1, 2],
      [-0.5, -0.47, 0.67, 0.7, 0.5, 1.1, 13],
      [-0.5, -0.455, 0.58, 0.72, 0.62, 0.66, 15],
      [-0.5, -0.4, 1.75, 2.42, 0.01, 0.4, 15, "plate", 0.6],
      [-0.4, -0.39, 1.78, 2.07, 0.04, 0.37, 14, "plate", 0.6],
      [-0.4, -0.39, 2.1, 2.39, 0.04, 0.37, 14, "plate", 0.6],
      [-0.5, -0.41, 1.75, 2.42, 0.55, 0.57, 14],
      // the hatch's works: a box with two small lights, its pipes, a lever
      [0.44, 0.5, 0.34, 0.62, 0.5, 0.82, 14, "plate", 0.5],
      [0.432, 0.44, 0.4, 0.44, 0.7, 0.74, 20],
      [0.434, 0.44, 0.48, 0.52, 0.7, 0.74, 2],
      [0.42, 0.44, 0.53, 0.56, 0.54, 0.66, 3],
      [0.465, 0.5, 0.45, 0.485, 0.82, 1.1, 13],
      [0.465, 0.5, 0.52, 0.555, 0.02, 0.5, 13],
      // two bottles in their rack
      ...[1.05, 1.24].flatMap((y, i) => [
        [0.39, 0.5, y, y + 0.12, 0.05, 0.52, i ? 13 : 7],
        [0.415, 0.475, y + 0.03, y + 0.09, 0.52, 0.57, 15],
        [0.385, 0.39, y, y + 0.12, 0.36, 0.4, 4],
      ]),
      [0.38, 0.5, 1.02, 1.39, 0.2, 0.225, 15],
      [0.38, 0.5, 1.02, 1.39, 0.01, 0.05, 15],
      [0.455, 0.5, 1.6, 2.35, 0.44, 0.468, 4],
      // overhead and underfoot
      [-0.16, 0.16, 0.2, 2.45, 1.05, 1.1, 15, "plate", 0.6],
      [-0.1, -0.075, 0.2, 2.45, 1.03, 1.05, 2],
      [-0.05, -0.03, 0.2, 2.45, 1.035, 1.05, 13],
      [0.04, 0.07, 0.2, 2.45, 1.03, 1.05, 4],
      [-0.42, 0.42, 0.1, 0.18, 0, 0.007, 4, "hazard", 0.5],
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
        { x: 40.2, y: 36.4, fa: E },
        { x: 41.6, y: 36.4, fa: Wd },
      ],
    },
    life: "their-deck",
    chests: CASES.map(({ x, y }, i) => ({ x, y, n: "Medic case", items: i ? { stim: 2, seal: 1 } : { stim: 2 } })),
    earshot: 15,
    floorh: FH,
    leap: DECK,
    yardFloor: [
      ...[...CARGO, ...ROWS, ...WALLS.filter(b => !b[5])].map(b => b.slice(0, 4)),
      GATE.cells,
      ...HOLD.stands.map(s => s[0]),
      ...STANDS.map(([x, y]) => [x | 0, y | 0, x | 0, y | 0]),
      TORN,
    ],
    shell: true,
    hull: {
      at: HER,
      deck: DECK,
      big: AMBUSH_DATA.flight.big,
      concord: FAR,
      pull: [3, 4.15],
      roofs: [
        [9, 24.6, 33.5, 36.4, DECK + 2.7],
        [...CRAWL.r, DECK + CRAWL.roof],
        [...BURN.r, DECK + BURN.roof],
        [GATE.cells[0], GATE.cells[1], GATE.cells[2] + 1, GATE.cells[3] + 1, DECK + GATE.high - 0.1],
      ],
    },
    props,
    lamps,
    yard: {
      hides: true, // (painted before the walls: the containers cover most of them)
      far: 1,
      models: [
        { ship: "spacer", keep: inside, at: [X(0), HER[1], Z(0) - 0.02], yaw: Math.PI, scale: U, room: true },
        { kit: "cargo", a: { blocks: [...CARGO, ...ROWS], base: DECK, h: BOX }, at: [0, 0, 0], room: true },
        {
          kit: "cargo",
          a: { blocks: WALLS.map(b => [...b.slice(0, 5), b[5] || 0]), base: DECK, h: BOX },
          at: [0, 0, 0],
          room: true,
        },
        { kit: "cargo", a: { blocks: BREACH.blocks, base: DECK, h: BOX }, at: [0, 0, 0], room: true, move: { key: "breach", by: [0, 0, -40], then: [0, 0, -40] } }, // prettier-ignore
        { kit: "gatehouse", a: GATE, at: [GATE.cells[0], GATE.cells[1], DECK], room: true },
        { kit: "cagegate", a: GATE, at: [GATE.cells[0], GATE.cells[1], DECK], room: true, move: { key: "gate", by: [0, 0, 0.06], then: [0, 0, GATE.high - 0.35] } }, // prettier-ignore
        { boxes: WHEEL, at: GATE.wheel.at, room: true },
        { kit: "throughbox", a: { len: 5, high: CRAWL.roof - CRAWL.foot }, at: [53, 44, DECK + CRAWL.foot], room: true },
        { kit: "throughbox", a: { len: 5, high: BURN.roof, burnt: true }, at: [84, 45, DECK], room: true },
        { kit: "barricade", a: HOLD, at: [0, 0, DECK], room: true },
        { near: "runner", less: "hatch", at: [HER[0], HER[1], Z(REST[2])], room: true, torn: true },
        { near: "runner", only: "hatch", at: [HER[0], HER[1], Z(REST[2])], room: true, torn: true, move: { key: "hatch", by: [0, 0.2, 0], then: [-1.04, 0, 0] } }, // prettier-ignore
        { boxes: LEAFIN, at: [HATCH[0] + 0.5, HATCH[1] + 0.5, LOCK], room: true, live: true, gain: 1.5, move: { key: "hatch", by: [0, 0.2, 0], then: [-1.04, 0, 0] } }, // prettier-ignore
        { boxes: LOCKIN, at: [HATCH[0] + 0.5, HATCH[1] + 0.5, LOCK], room: true, live: true, gain: 1.5 },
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

// ===== Level: the Well, the main hall of the Holdfast =====
// A stepped light-well, built like a real atrium: one rectangular hall under one flat roof, three floors that step down
// toward the middle, and ONE way down: a straight stair on the hall's long axis, two flights with a landing between. The lift
// stands at the south end of the axis on the top floor; the Dry Cell's double door stands at the north end on the bottom
// floor, so from the lift you look straight down the stair at it.
//
// Section along the axis (south to north), heights in cells (1 cell = 2.2 m), the roof at 7:
//
//   lift | deck 3.0 |                                                              roof 7.0 over everything
//        |__________|_ flight A (5 steps of 0.25)
//                     |_
//                       |_ ___ landing 1.5 ___
//                                             |_ flight B (5 steps)
//                                               |_
//                                                 |_____ plaza 0 _______| the Dry Cell
//
// Section across the hall (west to east): the floors step back like terraces, a rail on every edge, piers between them
//
//   wall | top gallery 3.0 |                                              | top gallery | wall
//        | (units)         |pier| mid gallery 1.5 |                 | mid |pier|
//        |                 |    | (units under)   |    plaza 0      |     |    |
//
// Plan as built (north up, 32 x 32): # wall, P a pier (a square column up to the roof, one every 4 cells), T the top floor
// (3.0), m the middle floor (1.5), . the plaza (0), digits the steps (1 the lowest of a flight), D doors, L the lift car's
// steel, w the bar's lit windows, h the Hiring Hall's, s the store's, b a berth door in the wall
//
//   ################################
//   ###############..###############   the Dry Cell's lobby behind its door
//   #############wwDDww#############   the bar's front: lit windows, the double door on the axis
//   ##TTTmmmm..............mmmmTTT##   the plaza: lamp ring, two benches by the drain
//   #bTTTmmmm..............mmmmTTTb#
//   ##TTTmmmm..............mmmmTTT##
//   ##TTTPmmm..............mmmPTTT##   piers every 4 cells; a unit of 3 cells in every bay between them, on both floors
//   ##TTTmmmm..............mmmmTTT##
//   #bTTTmmmm..............mmmmTTTb#
//   ##TTTmmmm..............mmmmTTT##
//   ##TTTPmmm.....1111.....mmmPTTT##   flight B: the landing down to the plaza
//   ##TTTmmmm.....2222.....mmmmTTT##
//   #bTTTmmmm.....3333.....mmmmTTTb#   (the clinic: under the west top gallery here, facing the middle gallery)
//   ##TTTmmmm.....4444.....mmmmTTT##
//   ##TTTPmmm.....5555.....mmmPTTT##
//   ##TTTmmmmmmmmmmmmmmmmmmmmmmTTT##   the landing: the middle floor crosses the hall here
//   #bTTTmmmmmmmmmmmmmmmmmmmmmmTTTb#
//   ##TTTmmmmmmmmmmmmmmmmmmmmmmTTT##
//   ##TTTPmmmmmmmm1111mmmmmmmmPTTT##   flight A: the deck down to the landing; a market terrace either side of it
//   #hTTTmmmmmmmmm2222mmmmmmmmmTTTs#   the Hiring Hall (west) and the general store (east) on the top galleries;
//   #DTTTmmmmmmmmm3333mmmmmmmmmTTTs#   under them, facing the terraces: the loan sharks (west), the debt collector (east)
//   #hTTTmmmmmmmmm4444mmmmmmmmmTTTs#
//   ##TTTPmmmPmmmP5555PmmmPmmmPTTT##   the deck's edge: piers, the stair between the middle pair; stalls along its face
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTT##   the deck (top floor)
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTT##
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTT##
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTT##
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTT##
//   #######b###b##LDDL##b###b#######   the lift: its double door opens north onto the deck
//   ##############LTTL##############
//   ##############LTTL##############
//   ##############LLLL##############
//
// The units (a 3-cell bay each: a lit window, the door, a lit window; its own light colour): the Hiring Hall and the general
// store on the top galleries' outer walls beside the deck; the loan sharks and the debt collector under the top galleries,
// facing the market terraces; the clinic under the west gallery further on. Other bays: shut doors. No lettering anywhere:
// a unit is marked by its light. A unit under a gallery is the face of the terrace over it (level key `faces`).
// Built from floor heights only (`floorh`), walls and piers, so every edge is drawn by the same floor and wall code; the rails
// are thin solid balustrades (props `wellRail1..4`), the lamps are posts (`wellPost`) and brackets on the piers (`hoodLamp`).
// Shared as WELL_GEO for the people in content/life/well.js.
(() => {
  const AMBER = [255, 172, 100],
    WARM = [255, 205, 160],
    COLD = [170, 195, 230],
    W = 32,
    H = 32,
    TOP = 3, // the deck and the top galleries
    MID = 1.5, // the landing, the middle galleries and the market terraces
    RISE = 0.25, // one step
    CEIL = 7;
  // the floor of a cell of the west half (the east half is its mirror); null: wall
  const floorW = (x, y) => {
    if (y < 3 || y > 27 || x < 2) return null;
    if (x <= 4 || y >= 23) return TOP;
    if (x >= 14) return y >= 18 ? MID + RISE * (y - 17) : y >= 15 ? MID : y >= 10 ? RISE * (y - 9) : 0; // the axis: flight A, landing, flight B
    return x <= 8 || y >= 15 ? MID : 0;
  };
  const mir = x => (x < 16 ? x : W - 1 - x);
  const PIERS = [6, 10, 14, 18, 22]
    .map(y => [5, y])
    .concat([
      [9, 22],
      [13, 22],
    ]);
  const K = [],
    FH = [];
  for (let y = 0; y < H; y++) {
    K.push([]);
    FH.push([]);
    for (let x = 0; x < W; x++) {
      const h = floorW(mir(x), y),
        pier = PIERS.some(p => p[0] === mir(x) && p[1] === y);
      K[y].push(h === null || pier ? "#" : ".");
      FH[y].push(h === null ? TOP : pier ? MID : h);
    }
  }
  // the Dry Cell's lobby behind its door, and the front wall's floor
  for (const x of [15, 16]) ((K[1][x] = "."), (FH[1][x] = 0), (FH[0][x] = 0));
  for (let x = 9; x <= 22; x++) FH[2][x] = 0;
  const open = (x, y) => K[y] && K[y][x] === ".";
  const fh = (x, y) => FH[Math.floor(y)][Math.floor(x)];
  // ---- the lift: the car stands behind the deck's south wall on the axis, its double door opening north ----
  const car = liftCar({ x: 15, y: 29, face: "N", verb: "go up" });
  for (const [x0, y0, x1, y1] of car.rects) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) K[y][x] = ".";
  const props = [...car.props],
    lamps = [...car.lamps],
    doors = [...car.doors],
    doorTex = { "*": "K", ...car.doorTex },
    holds = [...car.holds],
    tiles = { L: [...car.tiles.L], A: [], H: [], E: [], M: [], U: [] },
    faces = {};
  // a prop on the floor of its cell, or dz above it; a lamp dz above the floor under it (the engine adds the floor's height)
  const put = (m, x, y, fa = 0, dz = 0) => props.push([m, x, y, fa, dz]);
  const lamp = (x, y, dz, c, i, r, more) => lamps.push({ x, y, z: dz, r, i, c, hang: true, cone: false, ...more });
  const face = (key, x, y) => (faces[key] ||= []).push([x, y]);
  const E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  // ---- the rails: along every edge where a floor drops more than a step, in runs of up to 4 cells ----
  const runs = { v: {}, h: {} }; // edges by line: v (a drop to the east or west), h (to the north or south)
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (!open(x, y)) continue;
      for (const [dx, dy, d] of [
        [1, 0, "E"],
        [-1, 0, "W"],
        [0, 1, "S"],
        [0, -1, "N"],
      ]) {
        if (!open(x + dx, y + dy) || FH[y][x] - FH[y + dy][x + dx] <= 0.45) continue;
        const k = d + "," + (dx ? x : y) + "," + FH[y][x];
        ((dx ? runs.v : runs.h)[k] ||= []).push(dx ? y : x);
      }
    }
  const T = 3 / 64; // half a rail's thickness
  for (const ax of ["v", "h"])
    for (const [k, list] of Object.entries(runs[ax])) {
      const [d, line, h] = k.split(",").map((v, i) => (i ? +v : v));
      list.sort((a, b) => a - b);
      for (let i = 0; i < list.length; ) {
        let n = 1;
        while (n < 4 && list[i + n] === list[i] + n) n++;
        const mid = list[i] + n / 2,
          at = d === "E" || d === "S" ? line + 1 - T : line + T;
        props.push(["wellRail" + n, ax === "v" ? at : mid, ax === "v" ? mid : at, { E, W: Wd, S, N }[d], 0]);
        i += n;
      }
    }
  // ---- the piers at the deck's edge: a bracket lamp over the deck and one over the terrace under it ----
  for (const [px, py] of PIERS)
    for (const x of py === 22 ? [px, W - 1 - px] : []) {
      props.push(["hoodLamp", x + 0.5, py + 1.06, S, 1.1], ["hoodLamp", x + 0.5, py - 0.06, N, 1.1]);
      lamps.push({ x: x + 0.5, y: py + 1.8, z: 1, r: 3.6, i: 1.5, c: AMBER, hang: true, cone: false });
      lamps.push({ x: x + 0.5, y: py - 0.8, z: 1, r: 3.4, i: 1.4, c: AMBER, hang: true, cone: false });
    }
  // ---- a lamp over the door of every bay, on both floors and both sides: the walls are lit bay by bay ----
  for (const y of [4.5, 8.5, 12.5, 16.5, 20.5])
    for (const m of [0, 1]) {
      const mx = v => (m ? W - v : v);
      props.push(["hoodLamp", mx(2.06), y, m ? Wd : E, 1.06], ["hoodLamp", mx(5.06), y, m ? Wd : E, 1.06]);
      lamps.push({ x: mx(2.7), y, z: 1, r: 3.3, i: 1.4, c: AMBER, hang: true, cone: false });
      lamps.push({ x: mx(5.7), y, z: 1, r: 3.3, i: 1.4, c: AMBER, hang: true, cone: false });
    }
  // the galleries' north ends: a lamp on the end wall of each, so the far wall of the hall is lit from side to side
  for (const x of [3.5, 7, W - 7, W - 3.5]) (props.push(["hoodLamp", x, 3.06, S, 1.06]), lamp(x, 3.7, 1, AMBER, 1.6, 3.6));
  // ---- the stair: a lamp post at each end of each flight, both sides: a line of lights down to the bar ----
  for (const [y, c] of [
    [17.5, WARM],
    [15.4, WARM],
    [9.5, WARM],
  ])
    for (const x of [13.5, 18.5]) (put("wellPost", x, y), lamp(x, y, 1.3, c, 1.6, 3.6));
  // ---- the roof lights over the axis (the engine draws a lamp panel in the ceiling for each): a cold fill down the void ----
  for (const y of [5.5, 12.5, 19.5, 25.5]) lamps.push({ x: 16, y, z: CEIL - fh(16, y), r: 5, i: 0.4, c: COLD, cone: false });
  // ---- the units ----
  // the outer walls of the top galleries (x 1 and 30) and the faces under them (the top floor's edge cells, x 4 and 27),
  // in bays of 3 cells between the piers: y 19..21, 15..17, 11..13, 7..9, 3..5
  const GEO = { W, H, TOP, MID, unit: {}, fh };
  const unit = (id, n, side, y0, level, c, fa) => {
    // where people stand: `at(out, along)`: out cells from the front into the floor, along cells north (-) or south (+) of the door
    const fx = level === "top" ? (side === "W" ? 2 : 30) : side === "W" ? 5 : 27,
      dir = side === "W" ? 1 : -1;
    GEO.unit[id] = {
      n,
      c,
      fa,
      x: fx,
      y: y0 + 1.5,
      h: level === "top" ? TOP : MID,
      at: (o, a = 0) => [fx + dir * o, y0 + 1.5 + a],
    };
  };
  // the Hiring Hall (top, west): amber windows, a real door, a desk before it
  for (const y of [19, 21]) tiles.H.push([1, y]);
  K[20][1] = "D";
  doors.push([1, 20]);
  holds.push([1, 20, 0]);
  FH[20][1] = TOP;
  unit("hall", "Hiring Hall", "W", 19, "top", AMBER, E);
  put("noticeBoard", 2.03, 22.5, E, 0.42);
  put("counterShop", 2.85, 19.5, E); // the clerk's desk, before the north window
  // the general store (top, east): three lit windows of goods on shelves, a counter before the middle one
  for (const y of [19, 20, 21]) tiles.E.push([30, y]);
  unit("store", "General store", "E", 19, "top", [140, 215, 225], Wd);
  put("counterShop", 29.15, 20.5, Wd);
  // under the top galleries: the loan sharks (west) and the debt collector (east) on the market terraces, the clinic further on
  for (const [id, n, side, y0, key, c] of [
    ["loan", "Loan sharks", "W", 19, "uLoan", [170, 240, 140]],
    ["debt", "Debt collector", "E", 19, "uDebt", [255, 110, 90]],
    ["clinic", "Clinic", "W", 11, "uClin", [200, 235, 255]],
  ]) {
    const x = side === "W" ? 4 : 27;
    (face(key + "W", x, y0), face(key + "D", x, y0 + 1), face(key + "W", x, y0 + 2));
    unit(id, n, side, y0, "mid", c, side === "W" ? E : Wd);
  }
  // the other bays: one shut door each, its lamp lit or dead
  for (const [x, y, lit] of [
    [4, 16, 0],
    [27, 16, 1],
    [27, 12, 0],
    [4, 8, 1],
    [27, 8, 0],
    [4, 4, 0],
    [27, 4, 1],
  ])
    face(lit ? "uLitD" : "uShutD", x, y);
  for (const [x, y] of [
    [7, 23],
    [11, 23],
    [20, 23],
    [24, 23],
  ])
    face((x + y) % 3 ? "uShutD" : "uLitD", x, y); // under the deck, facing north over the terraces
  for (const [x, y, lit] of [
    [1, 16, 1],
    [30, 16, 0],
    [1, 12, 0],
    [30, 12, 1],
    [1, 8, 1],
    [30, 8, 0],
    [1, 4, 0],
    [30, 4, 1],
    [7, 28, 0],
    [11, 28, 1],
    [20, 28, 1],
    [24, 28, 0],
  ])
    tiles[lit ? "M" : "U"].push([x, y]); // berth doors along the top floor's walls
  // ---- the Dry Cell: lit windows either side of its double door, warm lamps, a warm pool on the plaza before it ----
  for (const x of [15, 16]) ((K[2][x] = "D"), doors.push([x, 2]), (doorTex[x + ",2"] = "B"));
  for (const x of [13, 14, 17, 18]) tiles.A.push([x, 2]);
  GEO.barDoor = { x: 16, y: 2.5, out: [16, 4.6, S] };
  for (const x of [14.5, 17.5]) props.push(["hoodLamp", x, 3.06, S, 1.06]);
  lamps.push({ x: 16, y: 3.9, z: 1.2, r: 5.5, i: 2.4, c: [255, 140, 84], hang: true, cone: false });
  lamps.push({ x: 16, y: 1.5, z: 1, r: 2.5, i: 2, c: [255, 150, 90], hang: true, cone: false });
  // ---- the plaza: a drain grate under the lamp ring, four benches round it, dead planters, posts in the corners ----
  const PZ = [16, 6.5];
  GEO.plaza = PZ;
  props.push(["drainGrate", PZ[0], PZ[1], 0], ["lampRingL", PZ[0], PZ[1], 0, 3.6]);
  for (let j = 0; j < 4; j++) {
    const a = (j / 4) * Math.PI * 2 + Math.PI / 4;
    lamps.push({
      x: PZ[0] + 1.4 * Math.cos(a),
      y: PZ[1] + 1.4 * Math.sin(a),
      z: 3.4,
      r: 6.5,
      i: 1.3,
      c: WARM,
      hang: true,
      cone: false,
    });
  }
  GEO.benches = [
    [-2.4, 0, E],
    [2.4, 0, Wd],
  ].map(([dx, dy, fa]) => [PZ[0] + dx, PZ[1] + dy, fa]);
  for (const [x, y, fa] of GEO.benches) props.push(["bench2", x, y, fa + Math.PI]);
  for (const x of [9.6, 22.4]) (props.push(["wellPostC", x, 3.6, 0]), lamp(x, 3.6, 1.3, COLD, 1.4, 4));
  for (const x of [11.5, 20.5]) props.push(["planterDead", x, 14.7, N]); // under the terraces' north faces
  props.push(["puddle", 21.4, 12.6, 0.3]);
  // the plaza's side walls (the faces under the middle galleries): a shut door in every second bay
  for (const [x, y, lit] of [
    [8, 8, 1],
    [23, 8, 0],
    [8, 4, 0],
    [23, 4, 1],
  ])
    face(lit ? "uLitD" : "uShutD", x, y);
  // the plaza's side walls: a lamp in every bay, and a post in each of the two corners beside flight B
  for (const y of [4.5, 8.5, 12.5])
    for (const [x, fa] of [
      [9.06, E],
      [W - 9.06, Wd],
    ])
      (props.push(["hoodLamp", x, y, fa, 1.06]), lamp(x + (fa ? -0.7 : 0.7), y, 1, AMBER, 1.3, 3));
  for (const x of [11.5, 20.5]) (props.push(["wellPostC", x, 11.5, 0]), lamp(x, 11.5, 1.3, COLD, 1.4, 3.6));
  // the clinic's bench under its windows
  put("bench2", 5.25, 13.4, E);
  // ---- the market terraces either side of flight A: stalls in a row along the deck's face, a post in the middle ----
  GEO.stalls = [];
  for (const x of [7, 11, 20, 24]) {
    props.push(["stall", x + 0.5, 21.6, N]);
    lamp(x + 0.5, 20.8, 1.15, x % 2 ? [255, 150, 80] : [130, 220, 230], 1.5, 3);
    GEO.stalls.push({ x: x + 0.5, y: 21.6, fa: N });
  }
  for (const x of [9.5, 22.5]) (put("wellPost", x, 16.5), lamp(x, 16.5, 1.3, WARM, 1.6, 4));
  props.push(["crateStack", 12.5, 21.5, 0.2], ["crateStack", 19.5, 21.5, 0.2]);
  // ---- the deck: a lamp over the lift's door, a bin, benches against the south wall ----
  lamps.push({ x: 16, y: 27.2, z: 1.3, r: 4.5, i: 1.8, c: AMBER, hang: true, cone: false });
  props.push(["hoodLamp", 16, 27.94, N, 1.25]);
  props.push(["binS", 13.4, 27.7, 0], ["bench2", 9.5, 27.75, N], ["bench2", 22.5, 27.75, N]);
  props.push(["noticeBoard", 18.5, 27.97, N, 0.42]);
  // a lamp over each berth door on the deck's south wall and at the deck's two ends
  for (const x of [7.5, 11.5, 20.5, 24.5]) (props.push(["hoodLamp", x, 27.94, N, 1.06]), lamp(x, 27.2, 1, AMBER, 1.3, 3));
  // decay: one lamp of the east gallery flickers
  for (const l of lamps) if (l.x > 28 && l.y === 12.5) l.fl = 1;
  // ---- build the level's lists ----
  const rects = [];
  for (let y = 0; y < H; y++) {
    let x0 = -1;
    for (let x = 0; x <= W; x++) {
      const o = x < W && K[y][x] === ".";
      if (o && x0 < 0) x0 = x;
      if (!o && x0 >= 0) (rects.push([x0, y, x - 1, y]), (x0 = -1));
    }
  }
  const exits = [{ x: 16, y: 2.5, to: "dry-cell", n: "The Dry Cell", in: [16, 3.75] }];
  GEO.lift = car.lift;
  GEO.piers = PIERS;
  addLevel({
    id: "well",
    name: "The Well",
    w: W,
    h: H,
    rects,
    doors,
    pairs: [...car.pairs, [15, 2, 16, 2]],
    doorStyle: "frame",
    holds,
    tiles,
    faces,
    doorTex,
    step: "S", // the steps' risers: a light nosing on plain concrete (js/04d-berth.js)
    props,
    lamps,
    lights: [...(car.lights || [])],
    floorh: FH,
    setups: [{ name: "The Well", foes: [] }],
    spawn: car.lift.arrive,
    walls: "well",
    ceil: CEIL,
    // no `ceils` (not even the car's low one): per-cell ceilings cost three to four times the walls' time in a hall this open
    air: { fog: 0, dens: 0.08, fc: [26, 30, 42], hi: 0.14, hr: 0.25, lc: AMBER },
    amb: 2.2,
    gain: 3,
    litz: CEIL, // the lamps light the walls up to the roof
    fog: 0.035, // the far end of the hall stays readable from the lift
    warm: 0.35, // lamplight turns lit surfaces amber, as in Berth Row and the Dry Cell
    warmHue: [1.42, 0.9, 0.5],
    seed: 4242,
    dress: 0,
    dust: 60,
    life: "well",
    acoustics: {
      room: "concrete",
      floor: "concF",
      zones: [
        { r: [1, 1, W - 2, H - 2], room: "concrete", size: [W - 2, H - 2], height: 1 },
        { r: [14, 18, 17, 22], room: "concrete", floor: "stepF", size: [W - 2, H - 2], height: 1 },
        { r: [14, 10, 17, 14], room: "concrete", floor: "stepF", size: [W - 2, H - 2], height: 1 },
        { r: car.rects[0], room: "hull", floor: "liftF", size: [2, 2], height: 0.12 },
      ],
    },
    ceilTex: "well",
    fx: [{ k: "drip", x: 21.5, y: 12.5, z: 0.9, every: [1.4, 2.2] }],
    // the lift: the car from content/lift-car.js; arriving, your eye drifts down the stair to the Dry Cell
    lift: { ...car.lift, look: [0, -14], to: "berth-row" },
    exits,
    // where you stand coming back out of the bar (before its door, facing the plaza)
    arrive: GEO.barDoor.out,
    intro: { goal: { x: GEO.barDoor.x, y: GEO.barDoor.y } },
  });
  globalThis.WELL_GEO = GEO;
})();

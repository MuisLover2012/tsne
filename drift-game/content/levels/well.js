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
// Plan as built (north up, 47 x 32: the hall is the west 32 columns, the docks corridor, its gate and lock run on east): # wall, P a pier (a
// square column up to the roof, one every 4 cells), T the top floor (3.0), m the middle floor (1.5), . the plaza (0), digits
// the steps (1 the lowest of a flight), D doors, L the lift car's steel, w the bar's lit windows, h the Hiring Hall's, s the
// store's, b a berth door in the wall, p the pawn counter's front, j the job boards, d the corridor's banded wall, g the gate, k the lock.
// On the plaza: o a stall (a steel booth, its front to the axis), B a bench, and the shops under the middle galleries: fronts in
// the terrace's face (W water kiosk, U suit patcher) and bays cut one cell into it, open to the plaza, the keeper inside behind
// a counter (r repair shop, a parts and scrap, n the galley under the landing); h and s are bays too, in the outer wall
//
//   ################################
//   ###############..###############              the Dry Cell's lobby behind its door
//   #########pDp#wwDDww#jjj#########              the north wall: the pawn counter, the bar, the job boards
//   ##TTTmmmW..............mmmmTTT##              the plaza, a market: shops in its side walls,
//   #bTTTmmmW...o......o...DmmmTTTb#              four stalls in two rows either side of the axis
//   ##TTTmmmW..............mmmmTTT##
//   ##TTTPmmm....B....B....mmmPTTT##              benches under the lamp ring
//   ##TTTmmmm..............UmmmTTT##              piers every 4 cells; a unit of 3 cells in every bay between them
//   #bTTTmmmD...o......o...UmmmTTTb#
//   ##TTTmmmm..............UmmmTTT##
//   ##TTTPmmm.....1111.....mmmPTTT##              flight B: the landing down to the plaza
//   ##TTTmmRr.....2222.....aAmmTTT##
//   #bTTTmmRr.....3333.....aAmmTTTb#              (the clinic: under the west top gallery here, facing the middle gallery)
//   ##TTTmmRr.....4444.....aAmmTTT##
//   ##TTTPmmm.....5555......mmPTTT##
//   ##TTTmmmmmnnnmmmmmmmmmmmmmmTTT##              the galley's bay (its kitchen wall NNN behind it) and the parts trader's stock
//   ##TTTmmmmmNNNmmmmmmmmmmmmmmTTT##              the landing: the middle floor crosses the hall here
//   #bTTTmmmmmmmmmmmmmmmmmmmmmmTTTb#
//   ##TTTmmmmmmmmmmmmmmmmmmmmmmTTT##
//   ##TTTPmmmmmmmm1111mmmmmmmmPTTT##              flight A: the deck down to the landing; a terrace either side of it
//   #hTTTmmmmmmmmm2222mmmmmmmmmTTTs#              the Hiring Hall (west) and the general store (east) on the top galleries;
//   #hTTTmmmmmmmmm3333mmmmmmmmmTTTs#              under them, facing the terraces: the loan sharks (west), the debt collector (east)
//   #hTTTmmmmmmmmm4444mmmmmmmmmTTTs#
//   ##TTTPmmmPmmmP5555PmmmPmmmPTTT##              the deck's edge: piers, the stair between the middle pair
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTTddddddddddddddddd   the deck (top floor)
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTgkkgT#   the way to the docks: a cargo corridor, 3 cells wide and 11 long, its own
//   ##TTTTTTTTTTTTTTTTT----------------------DkkDT#   ceiling at 2 (4.4 m); a lit teal lane (-) on the floor from the lift to
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTTgkkgT#   the docks gate (g, a door D in its middle, shut: a warden turns walk-ins
//   ##TTTTTTTTTTTTTTTTTTTTTTTTTTTTddddddddddddddddd   back); behind it a pressure lock (k) and its far door: the way to the docks
//   #######b###b##LDDL##b###b##################   the lift: its double door opens north onto the deck
//   ##############LTTL#########################
//   ##############LTTL#########################
//   ##############LLLL#########################
//
// The units (a 3-cell bay each: a lit window, the door, a lit window; its own light colour): the Hiring Hall and the general
// store on the top galleries' outer walls beside the deck; the loan sharks and the debt collector under the top galleries,
// facing the terraces; the clinic under the west gallery further on. Other bays: shut doors. The plaza is the market floor:
// the bar is one front of eleven (the list above), each with its own light, bay or stall, goods and people. No lettering
// anywhere: a unit is marked by its light and its goods. A unit under a gallery is the face of the terrace over it (level key `faces`).
// Built from floor heights only (`floorh`), walls and piers, so every edge is drawn by the same floor and wall code; the rails
// are thin solid balustrades (props `wellRail1..4`), the lamps are posts (`wellPost`) and brackets on the piers (`hoodLamp`).
// Shared as WELL_GEO for the people in content/life/well.js.
(() => {
  const AMBER = [255, 172, 100],
    WARM = [255, 205, 160],
    COLD = [170, 195, 230],
    W = 32, // the hall's width: its east half mirrors its west
    LW = 47, // the level's: the docks corridor, its gate and the pressure lock behind it run on east of the hall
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
    for (let x = 0; x < LW; x++) {
      const h = x < W ? floorW(mir(x), y) : null,
        pier = PIERS.some(p => p[0] === mir(x) && p[1] === y);
      K[y].push(h === null || pier ? "#" : ".");
      FH[y].push(h === null ? TOP : pier ? MID : h);
    }
  }
  // the Dry Cell's lobby behind its door, and the front wall's floor
  for (const x of [15, 16]) ((K[1][x] = "."), (FH[1][x] = 0), (FH[0][x] = 0));
  for (let x = 9; x <= 22; x++) FH[2][x] = 0;
  // ---- the shops are rooms, not pictures on a wall: a bay one cell deep and three long, its floor at the level of the floor
  // before it, its keeper inside behind a counter across its mouth. On the plaza a bay is cut into the terrace over it (the
  // repair shop, the parts trader, the galley under the landing) and roofed with plate (`bayRoof`); on the top galleries
  // it is cut into the outer wall under a low ceiling of its own (the Hiring Hall, the general store)
  const BAYS = {
    repair: { cells: [11, 12, 13].map(y => [8, y]), h: 0 },
    parts: { cells: [11, 12, 13].map(y => [23, y]), h: 0 },
    noodle: { cells: [10, 11, 12].map(x => [x, 15]), h: 0 },
    hall: { cells: [19, 20, 21].map(y => [1, y]), h: TOP, ceil: 1.3 },
    store: { cells: [19, 20, 21].map(y => [30, y]), h: TOP, ceil: 1.3 },
  };
  for (const b of Object.values(BAYS)) for (const [x, y] of b.cells) ((K[y][x] = "."), (FH[y][x] = b.h));
  const open = (x, y) => K[y] && K[y][x] === ".";
  const fh = (x, y) => FH[Math.floor(y)][Math.floor(x)];
  // ---- the lift: the car stands behind the deck's south wall on the axis, its double door opening north ----
  const car = liftCar({ x: 15, y: 29, face: "N", verb: "go up" });
  for (const [x0, y0, x1, y1] of car.rects) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) K[y][x] = ".";
  // the car's own low ceiling (the hall's roof is the level's `ceil`), over the car and its door
  const ceils = car.ceils.map(([x0, y0, x1, y1, h, ...more]) => [x0, y0, x1, y1, TOP + h, ...more]);
  for (const b of Object.values(BAYS)) if (b.ceil) ceils.push([...b.cells[0], ...b.cells[2], b.h + b.ceil]);
  const props = [...car.props],
    lamps = [...car.lamps],
    doors = [...car.doors],
    doorTex = { "*": "K", ...car.doorTex },
    holds = [...car.holds],
    tiles = { L: [...car.tiles.L], A: [], H: [], E: [], M: [], U: [], p: [], q: [], d: [], g: [], I: [] },
    fx = [],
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
    for (let x = 1; x < LW - 1; x++) {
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
  // ---- the piers are the hall's frames: ribbed steel columns up to the roof (tile I) ----
  for (const [px, py] of PIERS) tiles.I.push([px, py], [W - 1 - px, py]);
  tiles.I.push([12, 2], [19, 2]); // and a frame either side of the Dry Cell's front, up the north wall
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
      if (y !== 20.5) props.push(["hoodLamp", mx(2.06), y, m ? Wd : E, 1.06]); // (the Hiring Hall's and the store's bays are open there)
      props.push(["hoodLamp", mx(5.06), y, m ? Wd : E, 1.06]);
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
  // ---- the roof's girders: one across the hall on every pair of piers, under the roof ----
  for (const [, py] of PIERS.slice(0, 5))
    for (let x = 8; x < 26; x += 4) props.push(["girder4", x, py + 0.5, S, CEIL - 0.6 - fh(x, py)]);
  // ---- hazard strips on the floor: at the head of each flight and on the lift's sill ----
  for (const x of [14.5, 15.5, 16.5, 17.5]) props.push(["hazardStrip", x, 23.08, S, 0], ["hazardStrip", x, 15.08, S, 0]);
  for (const x of [15.5, 16.5]) props.push(["hazardStrip", x, 27.9, S, 0]);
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
  // the Hiring Hall (top, west): an office bay in the outer wall: lit sheet racks and a shut door on its back wall, a counter
  // across its mouth with the clerk behind it, the way in at its south end
  for (const y of [19, 21]) tiles.H.push([0, y]);
  tiles.U.push([0, 20]);
  unit("hall", "Hiring Hall", "W", 19, "top", AMBER, E);
  put("noticeBoard", 2.03, 22.5, E, 0.42);
  for (const y of [19.5, 20.5]) put("counterShop", 2.16, y, E);
  put("locker", 1.3, 21.86, N);
  lamp(1.5, 20.5, 1.1, AMBER, 2, 3);
  // the general store (top, east): a bay in the outer wall, shelves of goods lit on its back wall, the keeper behind his counter
  for (const y of [19, 20, 21]) tiles.E.push([31, y]);
  unit("store", "General store", "E", 19, "top", [140, 215, 225], Wd);
  for (const y of [19.5, 20.5]) put("counterShop", 29.84, y, Wd);
  put("crateStack", 30.6, 21.6, 0.2);
  lamp(30.5, 20.5, 1.1, [140, 215, 225], 2, 3);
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
  // ---- the plaza: a clear floor under the lamp ring, a bench either side of it, a post each side of the stair's foot ----
  const PZ = [16, 6.5];
  GEO.plaza = PZ;
  props.push(["lampRingL", PZ[0], PZ[1], 0, 3.6]);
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
    [-2.5, -0.1, E],
    [2.5, -0.1, Wd],
  ].map(([dx, dy, fa]) => [PZ[0] + dx, PZ[1] + dy, fa]);
  for (const [x, y, fa] of GEO.benches) props.push(["bench2", x, y, fa + Math.PI]);
  props.push(["puddle", 20.6, 5.9, 0.3]);
  fx.push({ k: "drip", x: 20.6, y: 5.9, z: 0.9, every: [1.4, 2.2] });
  for (const x of [11.5, 20.5]) (props.push(["wellPostC", x, 11.5, 0]), lamp(x, 11.5, 1.3, COLD, 1.4, 3.6)); // beside flight B's foot
  // ---- the market on the plaza: the bar is one front of ten. Each shop has its own light, goods and people ----
  // a shop in a 3-cell bay of a plaza side wall (the face under a middle gallery): window, door, window, a lamp over the door
  const SHOP = {}; // id: { n, x, y (before its door), fa (the way its front looks), c }
  GEO.shops = SHOP;
  const sideShop = (id, n, side, y0, key, c, bay) => {
    const fx0 = side === "W" ? 9 : 23,
      dir = side === "W" ? 1 : -1,
      fa = side === "W" ? E : Wd,
      x = (side === "W" ? 8 : 23) - (bay ? dir : 0); // the cell whose face is the front (a bay's back wall)
    if (key) (face(key + "W", x, y0), face(key + "D", x, y0 + 1), face(key + "W", x, y0 + 2));
    if (bay) {
      // a bay: a plate roof over each of its cells, its light inside, a counter across the north two thirds of its mouth
      for (const j of [0, 1, 2]) props.push(["bayRoof", fx0 - dir * 0.5, y0 + j + 0.5, fa, 1.3]);
      lamp(fx0 - dir * 0.5, y0 + 1.5, 1.1, c, 2.2, 3.4);
    } else {
      // a front in the wall: a hood lamp over its door
      props.push(["hoodLamp", fx0 + dir * 0.06, y0 + 1.5, fa, 1.06]);
      lamp(fx0 + dir * 0.8, y0 + 1.5, 0.95, c, key ? 2 : 1.4, key ? 3.8 : 3.2);
    }
    SHOP[id] = { n, x: fx0, y: y0 + 1.5, fa, c, at: (o, a = 0) => [fx0 + dir * o, y0 + 1.5 + a] };
  };
  // the water point: a hatch in the wall, the station's tank and its jugs beside it
  sideShop("water", "Water kiosk", "W", 3, "uWat", [110, 170, 255]);
  props.push(["waterTank", 9.3, 3.4, E], ["jugs", 9.22, 5.55, E]);
  sideShop("door8", "", "W", 7, null, AMBER);
  face("uLitD", 8, 8);
  // the repair shop: a bay. The fixer's bench stands against its south wall, scrap in its north corner behind the counter
  sideShop("repair", "Repair shop", "W", 11, "uRep", [225, 235, 255], true);
  props.push(["counterShop", 8.82, 11.5, E], ["workbench", 8.5, 13.82, N], ["scrapHeap", 8.36, 11.32, E]);
  fx.push({ k: "sparks", x: 8.5, y: 13.7, z: 0.55, dir: [0, -1, 0.6], every: [1.6, 4.2], n: 5 });
  sideShop("door4", "", "E", 3, null, AMBER);
  face("uLitD", 23, 4);
  sideShop("suits", "Suit patcher", "E", 7, "uSuit", [215, 150, 235]);
  // parts and scrap: a bay, lit shelves on its back wall, the trader behind his counter, crates beside him
  sideShop("parts", "Parts and scrap", "E", 11, "uPart", [110, 225, 215], true);
  props.push(["counterShop", 23.18, 12.5, Wd], ["scrapHeap", 23.6, 11.34, Wd], ["crateStack", 23.62, 13.62, 0.3]);
  props.push(["cargoBox", 20.4, 14.6, 0], ["crateStack", 19.3, 14.6, 0.2]); // his stock, stacked under the landing round the corner
  // four stalls in two rows either side of the axis, facing it: a market street from the stair's foot to the bar
  GEO.stalls = [];
  for (const [m, id, n, x, y, fa, c] of [
    ["stallTea", "broth", "Broth stall", 12.2, 4.8, E, [255, 170, 95]],
    ["stallLamps", "packs", "Pack stall", 12.2, 8.0, E, [150, 230, 220]],
    ["stallCloth", "cloth", "Cloth stall", 19.8, 4.8, Wd, [235, 180, 230]],
    ["stall", "ration", "Ration stall", 19.8, 8.0, Wd, [130, 200, 255]],
  ]) {
    props.push([m, x, y, fa]);
    lamp(x + Math.cos(fa) * 0.7, y, 1.15, c, 2.1, 3.6);
    GEO.stalls.push({ id, x, y, fa });
    SHOP[id] = { n, x, y, fa, c, at: (o, a = 0) => [x + Math.cos(fa) * o, y + a] };
  }
  // the galley under the landing west of the stair: a bay, the kitchen's lit pass on its back wall, a counter across its
  // mouth with the stove on it, the cook inside; three stools before it on the plaza
  for (const x of [10, 11, 12]) (face("uFoodW", x, 16), props.push(["bayRoof", x + 0.5, 15.5, N, 1.3]));
  SHOP.noodle = { n: "Noodle counter", x: 11.5, y: 15.15, fa: N, c: [255, 215, 130], at: (o, a = 0) => [11.5 + a, 15.15 - o] };
  props.push(["counterShop", 11, 15.18, N], ["counterShop", 12, 15.18, N], ["potStove", 12.1, 15.18, N, 0.47]);
  GEO.stools = [10.8, 11.5, 12.2].map(x => [x, 14.74]);
  for (const [x, y] of GEO.stools) props.push(["barStool", x, y, 0]);
  lamp(11.5, 15.5, 1.1, SHOP.noodle.c, 2, 3.2);
  fx.push({ k: "steam", x: 12.0, y: 15.18, z: 0.75, dir: [0, 0, 1], rate: 10, speed: 0.35, haze: 0 });
  // beside the bar in the north wall: the pawn counter's barred windows and door (west), the runners' job boards (east)
  for (const x of [9, 11]) tiles.p.push([x, 2]);
  tiles.q.push([10, 2]);
  SHOP.pawn = { n: "Pawn counter", x: 10.5, y: 3, fa: S, c: [255, 215, 110], at: (o, a = 0) => [10.5 + a, 3 + o] };
  props.push(["hoodLamp", 10.5, 3.06, S, 1.06]);
  lamp(10.5, 3.8, 0.95, SHOP.pawn.c, 2, 3.8);
  SHOP.board = { n: "Job boards", x: 20.85, y: 3, fa: S, c: WARM, at: (o, a = 0) => [20.85 + a, 3 + o] };
  for (const x of [20.2, 20.85, 21.5]) props.push(["noticeBoard", x, 3.03, S, 0.42]);
  props.push(["hoodLamp", 20.85, 3.06, S, 1.06]);
  lamp(20.85, 3.7, 1, WARM, 1.6, 3.2);
  // the clinic's bench under its windows
  put("bench2", 5.25, 13.4, E);
  // ---- the terraces either side of flight A (the loan sharks and the debt collector face them): a post in the middle,
  // a bench and stacked crates along the deck's face ----
  for (const x of [9.5, 22.5]) (put("wellPost", x, 16.5), lamp(x, 16.5, 1.3, WARM, 1.6, 4));
  for (const x of [7.5, 24.5]) props.push(["bench2", x, 21.75, N]);
  props.push(
    ["crateStack", 12.5, 21.5, 0.2],
    ["crateStack", 19.5, 21.5, 0.2],
    ["crateStack", 11.4, 21.6, 1.1],
    ["cargoBox", 20.6, 21.55, 0],
  );
  // ---- the deck: a lamp over the lift's door, a bin, benches against the south wall ----
  lamps.push({ x: 16, y: 27.2, z: 1.3, r: 4.5, i: 1.8, c: AMBER, hang: true, cone: false });
  props.push(["hoodLamp", 16, 27.94, N, 1.25]);
  props.push(["binS", 13.4, 27.7, 0], ["bench2", 9.5, 27.75, N], ["bench2", 22.5, 27.75, N]);
  props.push(["noticeBoard", 18.5, 27.97, N, 0.42]);
  // a lamp over each berth door on the deck's south wall and at the deck's two ends
  for (const x of [7.5, 11.5, 20.5, 24.5]) (props.push(["hoodLamp", x, 27.94, N, 1.06]), lamp(x, 27.2, 1, AMBER, 1.3, 3));
  // ---- the way to the docks: a cargo corridor east off the deck, three cells wide under its own lower ceiling, marked by
  // its colour (a teal band on its walls, a teal lane on the floor from the lift, cold cyan light). At its end the docks gate:
  // heavy leaves under a red bar with a door in the middle, shut, a warden beside it who turns walk-ins back. Behind it a
  // pressure lock (2 x 3 cells) and its far door, the way down to the docks (content/levels/docks.js starts in the same
  // lock). The gate opens once the man from the bar walks you there (js/18u-intro.js, `guide`) ----
  const DOCK = { x0: 30, x1: 40, y0: 24, y1: 26, ceil: 2 };
  const GATE = DOCK.x1 + 1, // the gate's column; the lock is the two columns behind it, then the far door's
    FAR = GATE + 3;
  GEO.dock = { ...DOCK, gate: [GATE, 25.5], mouth: [DOCK.x0, 25.5], lock: [GATE + 1, FAR - 1], far: FAR };
  for (let x = DOCK.x0; x <= FAR + 1; x++)
    for (let y = DOCK.y0; y <= DOCK.y1; y++) {
      FH[y][x] = TOP;
      if ((x !== GATE && x !== FAR) || y === 25) K[y][x] = "."; // (the gate and the far door: open only at their doors)
    }
  for (let x = DOCK.x0; x <= FAR + 2; x++) tiles.d.push([x, DOCK.y0 - 1], [x, DOCK.y1 + 1]);
  for (const x of [GATE, FAR]) (tiles.g.push([x, DOCK.y0], [x, DOCK.y1]), doors.push([x, 25]));
  holds.push([GATE, 25, 0]); // shut: "Locked."
  ceils.push([DOCK.x0, DOCK.y0, DOCK.x1, DOCK.y1, TOP + DOCK.ceil], [GATE, DOCK.y0, FAR + 1, DOCK.y1, TOP + 1.6]);
  lamps.push({ x: GATE + 2, y: 25.5, z: 1.6, r: 3, i: 1.3, c: AMBER, cone: false }); // the lock: warm
  const CYAN = [140, 225, 240];
  for (const x of [31.5, 34.5, 37.5, 40.2]) lamps.push({ x, y: 25.5, z: DOCK.ceil, r: 4.2, i: 1.5, c: CYAN, cone: false });
  for (const y of [23.5, 27.5]) (props.push(["hoodLampC", 29.94, y, Wd, 1.06]), lamp(29.3, y, 1, CYAN, 1.5, 3.2)); // either side of its mouth
  lamps.push({ x: 40.3, y: 25.5, z: 1.3, r: 3, i: 1.2, c: [255, 90, 70], hang: true, cone: false }); // the gate's red bar
  for (let x = DOCK.x0; x <= DOCK.x1; x++) props.push(["pipeRun", x + 0.5, DOCK.y0 + 0.07, S, 1.5]); // pipes along the north wall
  props.push(["trolley", 33.3, 26.45, N], ["trolley", 38.3, 26.45, N]);
  props.push(
    ["cargoBox", 35.6, 24.4, 0],
    ["cargoBox", 36.3, 24.4, 0],
    ["cargoBox", 35.95, 24.4, 0, 0.66],
    ["crateStack", 37.2, 26.6, 0.4],
  );
  props.push(["cargoBox", 29.55, 27.5, 0]); // one left on the deck by the mouth
  // ---- wear (round 5, DISARRAY.md): clusters whose parts explain each other, clean stretches between; the upper galleries are
  // the worst. A lamp with its bulb gone stays a dead fitting (its light is dropped); a failing one flickers, sickly yellow-green
  const near = (l, x, y) => Math.abs(l.x - x) < 0.2 && Math.abs(l.y - y) < 0.2;
  const SICK = [200, 205, 150];
  for (let i = lamps.length - 1; i >= 0; i--)
    if (
      [
        [5.7, 8.5], // the dead light: two lamps out on the west galleries, a third failing next to them, a cable left hanging
        [2.7, 8.5],
        [29.3, 16.5], // the burnt-out stretch of the east top gallery
        [29.3, 12.5],
        [26.3, 12.5],
      ].some(([x, y]) => near(lamps[i], x, y))
    )
      lamps.splice(i, 1);
  for (const [x, y, mode, c] of [
    [2.7, 12.5, "dying", SICK],
    [29.3, 8.5, "buzz"],
    [16 + 1.4 * Math.cos(Math.PI / 4), 6.5 + 1.4 * Math.sin(Math.PI / 4), "flicker"], // one lamp of the plaza ring on a bad feed
  ])
    for (const l of lamps) if (near(l, x, y)) Object.assign(l, { fl: mode, c: c || l.c });
  props.push(["cable", 5.7, 9.2, 0, CEIL - 0.6 - 0.9 - MID]);
  // the dead light's cause, on the west top gallery's outer wall between two berth doors: a service panel hanging open, a cable
  // off its clips above it, soot from the short; the lamps either side are out or dying
  props.push(["panelOpen", 1.1, 10.0, E], ["cableHang", 1.1, 10.0, E, 0.75]);
  // the leak: a joint drips from the girder onto the middle gallery, a stain, a bucket, a drain grate
  props.push(["bucketLeak", 6.3, 17.3, 0]);
  put("drainGrate", 7.4, 17.5);
  fx.push({ k: "drip", x: 6.3, y: 17.3, z: 3.2, every: [0.9, 1.7] });
  // the dump in the deck's south-west corner, left "for now" against the wall: crates off a stack, a tarp, trash beside them
  props.push(
    ["crateDump", 4.7, 27.45, -Math.PI / 2],
    ["tarp", 5.75, 27.5, -Math.PI / 2],
    ["trashPile", 3.5, 27.5, 0.4],
    ["barrel", 3.0, 26.6, 0.4],
  );
  props.push(["hoodLamp", 4.5, 27.94, N, 1.06]);
  lamp(4.5, 27.2, 1, AMBER, 0.9, 2.8, { fl: "buzz" }); // a lamp over the dump, on a poor feed
  // the bin by the lift: full, trash round its foot
  props.push(["trashPile", 12.3, 27.5, 0.2]);
  // spare stock behind the market stalls, under a tarp, and the stall-keepers' rubbish heaped between the rows
  props.push(["tarp", 10.7, 6.4, 0], ["trashPile", 21.4, 6.4, Wd]);
  // the east top gallery's dump, by the burnt stretch: stock set down off a trolley and never fetched
  props.push(["crateDump", 29.35, 17.4, Wd]);
  // the burnt stretch's wall: soot, a taped crack, a patch plate over the old burn
  const grime = [
    { k: "scorch", wall: [2, 10, "w"], u: 0.5, z: 0.7, s: 1.3 }, // over the open panel
    { k: "stain", wall: [2, 10, "w"], u: 0.5, z: 0.6, h: 0.5, c: 1 },
    { k: "dirt", wall: [2, 5, "w"], u: 0, w: 3, h: 0.3 },
    { k: "dirt", wall: [2, 13, "w"], u: 0, w: 3, h: 0.3 },
    { k: "rust", wall: [2, 6, "w"], u: 0.6, z: 1.7, s: 1.2 }, // under the roof's drip line
    { k: "scorch", wall: [29, 14, "e"], u: 0.5, z: 0.5, s: 1.4 }, // the east top gallery's burnt stretch
    { k: "scorch", wall: [29, 13, "e"], u: 0.2, z: 0.4 },
    { k: "patch", wall: [29, 10, "e"], u: 0.5, z: 0.8, w: 0.55, h: 0.4, c: 7 },
    { k: "crack", wall: [29, 6, "e"], u: 0.5, z: 0.7, tape: true },
    { k: "dirt", wall: [29, 5, "e"], u: 0, w: 3, h: 0.3 },
    { k: "stain", wall: [6, 3, "n"], u: 0.5, z: 1.0, h: 0.7, c: 7 }, // north wall of the mid gallery: a pipe weeps behind the plate
    { k: "stain", wall: [25, 3, "n"], u: 0.4, z: 1.1, h: 0.5 },
    { k: "rust", wall: [4, 3, "n"], u: 0.5, z: 0.5 },
    { k: "dirt", wall: [3, 27, "s"], u: 0, w: 4, h: 0.3 }, // the deck's south wall: the dump's dirt, the bin's
    { k: "dirt", wall: [12, 27, "s"], u: 0, w: 2, h: 0.3 },
    { k: "patch", wall: [9, 27, "s"], u: 0.5, z: 0.9, w: 0.5, h: 0.4, c: 14 },
    { k: "stain", wall: [26, 27, "s"], u: 0.5, z: 1.2, h: 0.6 },
    // the roof's old leaks run down the tall walls: long dark streaks from the roof line, rust where a joint weeps
    ...[6, 10, 14, 18, 24].map((y, i) => ({
      k: "stain",
      wall: [2, y, "w"],
      u: 0.3 + 0.1 * i,
      z: 3.9,
      w: 0.5,
      h: 1.8,
      c: i % 2 ? 1 : 7,
      seed: 11 + i,
    })),
    ...[7, 13, 18].map((y, i) => ({
      k: "stain",
      wall: [29, y, "e"],
      u: 0.6 - 0.1 * i,
      z: 3.9,
      w: 0.45,
      h: 1.6,
      c: i % 2 ? 7 : 1,
      seed: 21 + i,
    })),
    { k: "stain", wall: [7, 3, "n"], u: 0.5, z: 3.9, w: 0.6, h: 2.0, c: 1 },
    { k: "stain", wall: [27, 3, "n"], u: 0.3, z: 3.9, w: 0.5, h: 1.8, c: 7 },
    { k: "rust", wall: [2, 22, "w"], u: 0.5, z: 3.0, s: 1.5 },
    { k: "puddle", at: [6.4, 17.7], s: 0.9 }, // under the leak
    { k: "stain", at: [12.8, 6.5], s: 1.6 }, // the market floor, worn by feet and spills, off the walking lines
    { k: "oil", at: [19.0, 9.0], s: 1.0 },
    { k: "stain", at: [18.6, 4.2], s: 1.2 },
    { k: "stain", at: [4.9, 27.0], s: 1.3 }, // under the dump
    { k: "oil", at: [9.4, 12.2], s: 0.8 }, // the repair shop's front
    { k: "stain", at: [11.4, 14.1], s: 1.0 }, // the galley counter's front, where the broth spills
    { k: "stain", at: [9.6, 5.4], s: 0.9 }, // the water kiosk's, where the cans drip
  ];
  // ---- build the level's lists ----
  const rects = [];
  for (let y = 0; y < H; y++) {
    let x0 = -1;
    for (let x = 0; x <= LW; x++) {
      const o = x < LW && K[y][x] === ".";
      if (o && x0 < 0) x0 = x;
      if (!o && x0 >= 0) (rects.push([x0, y, x - 1, y]), (x0 = -1));
    }
  }
  const exits = [
    { x: 16, y: 2.5, to: "dry-cell", n: "The Dry Cell", in: [16, 3.75] },
    { x: GEO.dock.far + 0.5, y: 25.5, to: "docks", n: "The docks", verb: "go through", in: [GEO.dock.far - 0.55, 25.5] }, // through the lock
  ];
  GEO.lift = car.lift;
  GEO.bays = BAYS;
  GEO.piers = PIERS;
  addLevel({
    id: "well",
    name: "The Well",
    w: LW,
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
    grime,
    lamps,
    lights: [...(car.lights || [])],
    floorh: FH,
    setups: [{ name: "The Well", foes: [] }],
    spawn: car.lift.arrive,
    walls: "well",
    ceil: CEIL,
    ceils, // the lift car and the docks corridor only: the hall's roof is drawn row by row as ever (js/13-walk.js)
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
        { r: [DOCK.x0, DOCK.y0, DOCK.x1, DOCK.y1], room: "concrete", size: [11, 3], height: 0.3 },
        { r: [17, 25, DOCK.x1, 25], room: "concrete", floor: "dockF", size: [W - 2, H - 2], height: 1 }, // the teal lane from the lift to the docks
      ],
    },
    ceilTex: "well",
    fx,
    // the lift: the car from content/lift-car.js; arriving, your eye drifts down the stair to the Dry Cell
    lift: { ...car.lift, look: [0, -14], to: "berth-row" },
    exits,
    // where you stand coming back out of the bar (before its door, facing the plaza)
    arrive: GEO.barDoor.out,
    intro: { goal: { x: GEO.barDoor.x, y: GEO.barDoor.y } },
    // where you stand coming back up from the docks: in the lock, the gate ahead
    arrives: { docks: [GEO.dock.far - 0.6, 25.5, Wd] },
    // the man's walk with you after the meeting (js/18u-intro.js): from the bar's door up the stair, along the deck and the
    // docks corridor, through the gate (it opens for him) into the lock; what he says as he passes
    guide: {
      from: [16.9, 6.2, S],
      to: [GEO.dock.far - 0.7, 24.55, Wd],
      says: [
        [16, 8.5, 2, "Hob says you fly alone. Good."],
        [15.5, 16.5, 2.2, "I have cargo for the Concord. It does not leave my sight."],
        [19, 24.2, 2.6, "So I travel with it. No crew. No questions."],
        [37, 25.5, 2, "The runner is with me."],
      ],
      gate: [GEO.dock.gate[0], 25],
      life: { stop: ["dockgate"], start: ["dockpass"] },
    },
  });
  globalThis.WELL_GEO = GEO;
})();

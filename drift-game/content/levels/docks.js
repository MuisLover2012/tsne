// ===== Level: the docks of the Holdfast, one floor under the Well's deck =====
// The way on from the Well's docks gate: a pressure lock, a long cargo hallway that goes down one floor by a stair, and the
// dock itself: a long bay under a high roof. A quay runs along its west side; a deep cargo trench (the gulf) divides it from
// the berth heads on the east side, under a wall of glass that looks out on the ships moored alongside and the fleet beyond.
// Three gangway bridges cross the gulf, one to each berth's airlock collar. The hallway's axis runs straight onto the middle
// bridge, so coming down it you look along the bridge at the middle berth's lit collar and the hull behind the glass.
//
// Section along the hallway (west to east), heights in cells (1 cell = 2.2 m):
//
//   lock | upper hall 5.5 (ceiling 2 over it) |_ stair, 6 steps of 0.25              bay roof 9
//                                               |_
//                                                 |__ lower hall 4 ___ quay 4 __|      |== bridge 4 ==|_ heads 4 _| glass
//                                                                               | gulf 0              |
//
// Plan (north up, 53 x 44; some rows of the bay left out): # wall, d the hallway's banded wall, g a gate leaf (the way back up,
// the lock's far wall), k the lock, D its door, u the upper hall, digits the steps, l the lower hall, q the quay, ~ the gulf
// (a drop: railed), = a bridge, h the berth heads, f glass, a an airlock collar, P a pier of the glass wall
//
//   #####################################################
//   ##################################qqqqqqq~~~~~~~hhhf#   y 3: the bay's north end
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ##################################qqqqqqq=======hhha#   y 8: the north bridge and berth 1's collar
//   ##################################qqqqqqq=======hhha#
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ##################################qqqqqqq~~~~~~~hhhP#   y 15: a pier of the glass wall
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ddddddddddddddddddddddddddddddddddqqqqqqq~~~~~~~hhhf#   y 19: the hallway's north wall
//   #gkkguuuuu#uuuuuu123456llllll#llllqqqqqqq=======hhha#   y 20
//   #gkkDuuuuuuuuuuuu123456lllllllllllqqqqqqq=======hhha#   y 21: the axis: the lock, its door, the hall (a lit teal lane), the stair, the middle bridge, berth 2
//   #gkkguuuuu#uuuuuu123456llllll#llllqqqqqqq=======hhha#   y 22
//   ddddddddddddddddddddddddddddddddddqqqqqqq~~~~~~~hhhf#   y 23
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ##################################qqqqqqq~~~~~~~hhhP#   y 27: a pier
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ##################################qqqqqqq=======hhha#   y 33: the south bridge and berth 3's collar
//   ##################################qqqqqqq=======hhha#
//   ##################################qqqqqqq~~~~~~~hhhf#
//                           ...
//   ##################################qqqqqqq~~~~~~~hhhf#   y 40: the bay's south end
//   #####################################################
//
// The hallway: two bulkhead portals (a frame of wall with a one-cell opening) cut it into three pressure sections; pipes run
// along its north wall, cold lamps every three cells, cargo parked against the south wall only. The bay: work lamps on posts
// along the quay's rail, cargo marshalled in a block beside each bridge's mouth, benches on the west wall, an amber lamp over
// every collar; the gulf is dark with a few dim lamps and cargo at the bottom. Rails on every drop.
// Shared as DOCKS_GEO for the people in content/life/docks.js and the walk with the man (content/intro.js).
(() => {
  const AMBER = [255, 172, 100],
    CYAN = [140, 225, 240],
    COLD = [190, 210, 235],
    W = 53,
    H = 44,
    UP = 5.5, // the upper hall: level with the Well's deck
    Q = 4, // the quay, the bridges and the berth heads: one floor down
    RISE = 0.25,
    HALL = { x0: 2, x1: 33, y0: 20, y1: 22, ceil: 2, stair: [17, 22] }, // the stair's cells: x 17..22, the last at the quay's height
    BAY = { x0: 34, x1: 50, y0: 3, y1: 40, ceil: 9 },
    GULF = { x0: 41, x1: 47 },
    GLASS = 51,
    BRIDGES = [
      { y0: 8, y1: 9 },
      { y0: 20, y1: 22 },
      { y0: 33, y1: 34 },
    ],
    PIERS = [15, 27],
    PORTALS = [10, 29], // bulkheads across the hall with a one-cell opening on the axis
    E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  const K = [],
    FH = [];
  for (let y = 0; y < H; y++) (K.push(Array(W).fill("#")), FH.push(Array(W).fill(Q)));
  const onBridge = y => BRIDGES.some(b => y >= b.y0 && y <= b.y1);
  // the hallway: the lock (x 2, 3), the far door (x 4), the upper hall, the stair, the lower hall
  const hallH = x => (x < HALL.stair[0] ? UP : x >= HALL.stair[1] ? Q : UP - RISE * (x - HALL.stair[0] + 1));
  for (let x = 0; x <= HALL.x1; x++) for (let y = HALL.y0 - 1; y <= HALL.y1 + 1; y++) FH[y][x] = hallH(x);
  for (let x = HALL.x0; x <= HALL.x1; x++)
    for (let y = HALL.y0; y <= HALL.y1; y++) K[y][x] = (x === 4 || PORTALS.includes(x)) && y !== 21 ? "#" : ".";
  // the bay: quay, gulf (bridged), berth heads
  for (let x = BAY.x0; x <= BAY.x1; x++)
    for (let y = BAY.y0; y <= BAY.y1; y++) {
      K[y][x] = ".";
      FH[y][x] = x >= GULF.x0 && x <= GULF.x1 && !onBridge(y) ? 0 : Q;
    }
  const tiles = { d: [], g: [], a: [], f: [] },
    props = [],
    lamps = [],
    ceils = [],
    fx = [];
  for (let x = 0; x <= HALL.x1; x++) tiles.d.push([x, HALL.y0 - 1], [x, HALL.y1 + 1]);
  for (let y = HALL.y0; y <= HALL.y1; y++) tiles.g.push([1, y]); // the way back up to the Well: the gate's leaves
  tiles.g.push([4, 20], [4, 22]);
  // the glass wall, its piers and the three airlock collars
  for (let y = BAY.y0; y <= BAY.y1; y++) {
    if (onBridge(y)) tiles.a.push([GLASS, y]);
    else if (!PIERS.includes(y)) tiles.f.push([GLASS, y]);
  }
  // the gulf is a drop: nobody walks or vaults into it (its floor is drawn darker: a shaft)
  const nowalk = [];
  for (let x = GULF.x0; x <= GULF.x1; x++) for (let y = BAY.y0; y <= BAY.y1; y++) if (!onBridge(y)) nowalk.push([x, y]);
  // the bridges' sides down into the gulf: lattice girders
  // and the gulf's own sides, under the quay's edge and the berth heads': ribbed plate with a fender rail and marker lamps
  const faces = {
    j: BRIDGES.flatMap(b => [b.y0, b.y1].flatMap(y => Array.from({ length: GULF.x1 - GULF.x0 + 1 }, (_, i) => [GULF.x0 + i, y]))),
    y: [GULF.x0 - 1, GULF.x1 + 1].flatMap(x => Array.from({ length: BAY.y1 - BAY.y0 + 1 }, (_, i) => [x, BAY.y0 + i])),
  };
  // the hallway's ceiling: 2 over the upper hall and on over the stair, then a header down to 2 over the lower hall (the
  // lock a little lower); the bay keeps the level's roof
  ceils.push([HALL.x0, HALL.y0, 4, HALL.y1, UP + 1.6]);
  ceils.push([5, HALL.y0, HALL.stair[1], HALL.y1, UP + HALL.ceil], [HALL.stair[1] + 1, HALL.y0, HALL.x1, HALL.y1, Q + HALL.ceil]);
  const lamp = (x, y, dz, c, i, r, more) => lamps.push({ x, y, z: dz, r, i, c, hang: true, cone: false, ...more });
  // ---- the rails: thin balustrades along the gulf and both sides of each bridge, in pieces of up to 4 cells ----
  const T = 3 / 64;
  // a run of rail along the line x (a drop to the east or west, `d`) from cell y0 to y1, or along the line y (north or south)
  const rail = (d, line, a, b) => {
    for (let i = a; i <= b; ) {
      const n = Math.min(4, b - i + 1),
        mid = i + n / 2,
        at = d === "E" || d === "S" ? line + 1 - T : line + T,
        v = d === "E" || d === "W";
      props.push(["wellRail" + n, v ? at : mid, v ? mid : at, { E, W: Wd, S, N }[d], 0]);
      i += n;
    }
  };
  const gaps = [BAY.y0 - 1, ...BRIDGES.flatMap(b => [b.y0, b.y1]), BAY.y1 + 1];
  for (let i = 0; i < gaps.length; i += 2) {
    rail("E", GULF.x0 - 1, gaps[i] + 1, gaps[i + 1] - 1); // the quay's edge
    rail("W", GULF.x1 + 1, gaps[i] + 1, gaps[i + 1] - 1); // the heads' edge
  }
  for (const b of BRIDGES) (rail("N", b.y0, GULF.x0, GULF.x1), rail("S", b.y1, GULF.x0, GULF.x1));
  // ---- the hallway: pipes along the north wall, a cold lamp every three cells, vents, cargo against the south wall ----
  for (let x = 5; x <= HALL.x1; x++) if (!PORTALS.includes(x)) props.push(["pipeRun", x + 0.5, HALL.y0 + 0.07, S, 1.5]);
  for (const x of [6.5, 13.5, 16.5, 19.5, 22.5, 25.5, 32.5]) lamps.push({ x, y: 21.5, z: HALL.ceil, r: 4.2, i: 1.5, c: CYAN, cone: false });
  lamps.push({ x: 3, y: 21.5, z: 1.6, r: 3, i: 1.3, c: AMBER, cone: false }); // the lock: warm, so the hall beyond reads cold
  for (const x of PORTALS) for (const s of [-1, 1]) lamp(x + 0.5 + s * 0.9, 21.5, 1.5, AMBER, 1.2, 2.6); // a warm pool at each portal
  props.push(["ventRound", 7.5, HALL.y1 + 0.97, N, 1.1], ["ventRound", 25.5, HALL.y1 + 0.97, N, 1.1], ["ventRound", 31.5, HALL.y1 + 0.97, N, 1.1]);
  props.push(["noticeBoard", 13.5, HALL.y1 + 0.97, N, 0.42]);
  props.push(["trolley", 7.4, 22.45, N], ["cargoBox", 14.5, 22.6, 0], ["cargoBox", 15.2, 22.6, 0], ["cargoBox", 14.85, 22.6, 0, 0.66]);
  props.push(["crateStack", 24.6, 22.6, 0.3], ["trolley", 26.6, 22.45, N], ["binS", 31.4, 20.3, 0]);
  props.push(["bench2", 32.4, 22.75, S]);
  fx.push({ k: "sparks", x: 12.5, y: 20.1, z: 0.7, dir: [0, 1, 0.3], every: [5, 11], n: 3 }); // the panel the fitter works at
  // ---- the bay ----
  // its mouth: a lamp either side of the hallway's opening, on the quay's west wall
  for (const y of [19.5, 23.5]) (props.push(["hoodLampC", BAY.x0 + 0.06, y, E, 1.06]), lamp(BAY.x0 + 0.7, y, 1, CYAN, 1.4, 3.2));
  // work lamps on posts along the quay's rail, and one high lamp over each stretch of quay
  for (const y of [4.5, 13.5, 17.5, 25.5, 29.5, 38.5]) {
    props.push(["wellPostC", 40.55, y, 0]);
    lamp(40.3, y, 1.3, COLD, 1.7, 4.6);
  }
  for (const y of [6, 14.5, 28.5, 37]) lamps.push({ x: 37, y, z: 3.6, r: 7, i: 1.6, c: COLD }); // (their shafts show in the dock's air)
  // warm bracket lamps down the west wall, over the benches and the cargo; cold ones over the berth heads between the collars
  for (const y of [6.2, 12.5, 17.9, 26.5, 31, 36.5]) (props.push(["hoodLamp", BAY.x0 + 0.06, y, E, 1.1]), lamp(BAY.x0 + 0.8, y, 1, AMBER, 1.5, 3.6));
  for (const y of [5, 12.5, 17, 26, 30, 38]) lamps.push({ x: 49.6, y, z: 2.4, r: 4.6, i: 1.3, c: COLD, cone: false });
  // each berth: an amber lamp over its collar, a post either side of the bridge's far end, the berth's cargo marshalled on the quay
  for (const b of BRIDGES) {
    const m = (b.y0 + b.y1 + 1) / 2;
    lamp(50.3, m, 1.25, AMBER, 1.9, 4.2);
    lamp(44.5, m, 1.2, CYAN, 1.0, 3.4); // the middle of the bridge
    for (const y of [b.y0 - 1.2, b.y1 + 2.2]) lamps.push({ x: 44.5, y, z: 2.6, r: 5, i: 1.6, c: CYAN, cone: false }); // and under it, on its girders
    for (const y of [b.y0 - 0.45, b.y1 + 1.45]) (props.push(["wellPost", 48.45, y, 0]), lamp(48.6, y, 1.3, AMBER, 1.3, 3.4));
  }
  // cargo on the quay: one tidy block north of each bridge mouth, clear of the walking line along the rail
  for (const y of [5.6, 17.4, 30.4]) {
    props.push(["cargoBox", 35.0, y, 0], ["cargoBox", 35.7, y, 0], ["cargoBox", 35.35, y, 0, 0.66]);
    props.push(["cargoBox", 35.0, y + 0.7, 0], ["crateStack", 35.8, y + 0.75, 0.2], ["trolley", 36.9, y + 0.2, S]);
  }
  props.push(["bench2", 34.25, 12.5, Wd], ["bench2", 34.25, 26.5, Wd], ["bench2", 34.25, 36.5, Wd], ["binS", 34.3, 25.4, 0]);
  // cargo waiting on the berth heads, against the glass wall's piers
  props.push(["cargoBox", 50.55, 15.5, 0], ["crateStack", 50.6, 27.5, 0.2], ["cargoBox", 50.55, 5.5, 0], ["crateStack", 50.6, 38.5, 0]);
  // the gulf: dim lamps and cargo far below
  for (const y of [5.5, 14.5, 27.5, 37.5]) {
    lamps.push({ x: 44.5, y, z: 1.4, r: 6.5, i: 3.2, c: CYAN, cone: false });
    for (const x of [GULF.x0 + 0.6, GULF.x1 + 0.4]) lamps.push({ x, y: y + 2.5, z: 2.2, r: 4.5, i: 2.2, c: COLD, cone: false }); // washing its sides
    props.push(["cargoBox", 43.2, y - 0.6, 0], ["cargoBox", 45.6, y + 0.8, 0.3], ["trolley", 44.4, y + 1.4, 0.2]);
  }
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
  const GEO = {
    hall: HALL,
    bay: BAY,
    gulf: GULF,
    bridges: BRIDGES.map(b => ({ ...b, m: (b.y0 + b.y1 + 1) / 2 })),
    quayX: 38.5, // the walking line along the quay
    headX: 49.5, // and along the berth heads
    collarX: GLASS,
    portals: PORTALS,
  };
  addLevel({
    id: "docks",
    name: "The docks",
    w: W,
    h: H,
    rects,
    doors: [[4, 21]],
    doorStyle: "frame",
    doorTex: { "*": "K" },
    tiles,
    faces,
    nowalk,
    props,
    lamps,
    floorh: FH,
    step: "S",
    setups: [{ name: "The docks", foes: [] }],
    spawn: [3.4, 21.5, 0],
    arrive: [3.4, 21.5, 0], // coming through the lock from the Well, at the same spot in it, the hall's door ahead of you
    // the man's walk with you (js/18u-intro.js): down the hallway and out onto the quay, to the rail beside the middle
    // bridge, looking out at the ships; what he says as he passes
    guide: {
      from: [6.6, 21.5, 0],
      to: [40.3, 23.7, 0],
      says: [
        [9, 21.5, 1.2, "The Holdfast lets its docks rot. The ships still come."],
        [17.5, 21.5, 1.2, "One floor down. Mind the steps."],
        [27, 21.5, 1.2, "Out here fuel is the only coin. Remember it."],
        [35.5, 22, 1.5, "There. The berths."],
      ],
    },
    exits: [{ x: 1.5, y: 21.5, to: "well", n: "The Well", verb: "go back up" }],
    walls: "well",
    ceil: BAY.ceil,
    ceils,
    ceilTex: "well",
    air: { fog: 0, dens: 0.08, fc: [22, 28, 42], hi: 0.14, hr: 0.25, lc: COLD },
    amb: 2.0,
    gain: 3,
    litz: BAY.ceil,
    fog: 0.035,
    warm: 0.3,
    warmHue: [1.42, 0.9, 0.5],
    seed: 5151,
    dress: 0,
    dust: 60,
    life: "docks",
    fx,
    acoustics: {
      room: "concrete",
      floor: "concF",
      zones: [
        { r: [BAY.x0, BAY.y0, BAY.x1, BAY.y1], room: "concrete", size: [17, 38], height: 1 },
        { r: [HALL.x0, HALL.y0, HALL.x1, HALL.y1], room: "concrete", size: [32, 3], height: 0.3 },
        { r: [5, 21, GULF.x0 - 1, 21], room: "concrete", floor: "dockF", size: [32, 3], height: 0.3 }, // the teal lane goes on to the middle bridge
        { r: [HALL.stair[0], HALL.y0, HALL.stair[1] - 1, HALL.y1], room: "concrete", floor: "concF", size: [32, 3], height: 0.3 },
      ],
    },
    // out of the glass wall (js/13q-window.js): three ships moored alongside, bigger hulls at the outer moorings, the fleet far off
    view: {
      face: 0,
      at: [GLASS, 21.5],
      seed: 4107,
      heading: 0.1,
      stars: 500,
      far: 900,
      band: 0.02,
      layers: [
        { d: 3000, n: 60, size: [0.008, 0.026], v: [-0.1, 0.2], dim: 1.3 },
        { d: 600, n: 14, size: [0.03, 0.09], v: [-0.15, 0.25], dim: 0.7 },
        {
          d: 60,
          dim: 0.45,
          ships: [
            [-0.8, 0.22, 0.9, "ark", 0.2],
            [0.75, 0.05, 0.7, "hab", 3.0],
          ],
        },
        {
          d: 10,
          dim: -0.9,
          ships: [
            [-1.25, 0.52, 1.3, "freighter", 0],
            [0, 0.52, 1.3, "liner", Math.PI],
            [1.25, 0.52, 1.3, "tanker", 0],
          ],
        },
      ],
      shuttles: [{ d: 35, v: 0.3, from: -1.7, to: 1.7, time: 60, size: 0.12, phase: 10 }],
    },
  });
  globalThis.DOCKS_GEO = GEO;
})();

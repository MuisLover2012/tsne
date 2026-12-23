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
// along the quay's rail, cargo marshalled in a block beside each bridge's mouth, cargo cases to sit on along the west wall, an amber lamp over
// every collar; the gulf is dark with a few dim lamps and cargo at the bottom. Rails on every drop.
// Shared as DOCKS_GEO for the people in content/life/docks.js and the walk with the man (content/intro.js).
(() => {
  const AMBER = [255, 172, 100],
    CYAN = [140, 225, 240],
    COLD = [190, 210, 235],
    SICK = [200, 205, 150], // a failing lamp: weak and yellowish
    W = 100, // (solid from x 52 on: the yard's lamps colour its ships as far as the map goes)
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
  const tiles = { dG: [], dX: [], dS: [], dP: [], dGh: [], dXh: [], dSh: [], dPh: [], wS: [], wP: [], g: [], a: [], f: [] },
    props = [],
    lamps = [],
    ceils = [],
    fx = [];
  // the hallway's banded walls, gone to rot (DISARRAY.md): grimy everywhere; on the north wall, under the pipes, three leaks
  // streak it (dS) and the lit line is dead from the fitter's open panel to the foot of the stair (dX); a welded patch (dP)
  // on the south wall in each section
  const LEAKS = [8, 20, 27],
    PATCHES = [12, 24, 31];
  for (let x = 0; x <= HALL.x1; x++) {
    if (LEAKS.includes(x) && x >= HALL.stair[0] && x <= HALL.stair[1]) tiles.wS.push([x, HALL.y0 - 1]);
    if (x >= HALL.stair[0] && x <= HALL.stair[1]) continue; // plain plates beside the stair: the line stops at its head and goes on at its foot
    const h = x < HALL.stair[0] ? "h" : ""; // the upper hall's looks
    tiles[(LEAKS.includes(x) ? "dS" : x >= 11 && x <= 25 ? "dX" : "dG") + h].push([x, HALL.y0 - 1]);
    tiles[(PATCHES.includes(x) ? "dP" : "dG") + h].push([x, HALL.y1 + 1]);
  }
  // the bay's west wall and north end: rust runs down from the roof in a few places, and two holes were plated over
  tiles.wS.push([BAY.x0 - 1, 10], [BAY.x0 - 1, 28], [BAY.x0 - 1, 38], [37, BAY.y0 - 1]);
  tiles.wP.push([BAY.x0 - 1, 15], [BAY.x0 - 1, 34]);
  K[21][1] = "."; // the door back up to the Well, in the gate's leaves
  tiles.g.push([1, 20], [1, 22], [4, 20], [4, 22]);
  // the glass wall, its piers and the three airlock collars
  for (let y = BAY.y0; y <= BAY.y1; y++) {
    if (onBridge(y)) tiles.a.push([GLASS, y]);
    else if (!PIERS.includes(y)) tiles.f.push([GLASS, y]);
  }
  // berth four has a hall of its own, further south: a hatch at the end of the berth heads, its number over it (level berth-four),
  // its two leaves under a collar; what you see through it is a view (content/views/holdfast.js)
  for (const x of [48, 49]) K[BAY.y1 + 1][x] = ".";
  tiles.b4a = [[47, BAY.y1 + 1], [50, BAY.y1 + 1]]; // prettier-ignore
  tiles[">"] = [[48, BAY.y1 + 2], [49, BAY.y1 + 2]]; // prettier-ignore
  props.push(["b4Sign", 49, BAY.y1 + 0.97, N, 1.32]);
  lamps.push({ x: 49, y: BAY.y1 + 0.3, z: 1.25, r: 4.2, i: 1.9, c: AMBER, hang: true, cone: false });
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
      props.push(["wellRailOpen" + n, v ? at : mid, v ? mid : at, { E, W: Wd, S, N }[d], 0]);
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
  for (let x = 5; x <= HALL.x1; x++)
    if (!PORTALS.includes(x)) props.push([LEAKS.includes(x) ? "pipeRag" : "pipeRun", x + 0.5, HALL.y0 + 0.07, S, 1.5]);
  // the lamps: of seven, two are dead (16.5, 22.5: only the stair's own lamp between them still burns), two are failing
  // (over the fitter's panel and in the lower hall), so the hall is pools of light with dark between them
  for (const [x, i, c, fl] of [
    [6.5, 1.25, CYAN, 0],
    [13.5, 1.0, SICK, "buzz"],
    [19.5, 1.3, CYAN, 0],
    [25.5, 0.9, SICK, "flicker"],
    [32.5, 1.35, CYAN, 0],
  ])
    lamps.push({ x, y: 21.5, z: HALL.ceil, r: 4.2, i, c, fl, cone: false });
  lamps.push({ x: 16.5, y: 21.5, z: HALL.ceil, r: 1, i: 0, c: CYAN, dead: true, cone: false }); // a dark lens at the stair's head
  props.push(["lampHang", 23.5, 21.5, S, HALL.ceil - 0.38]); // and the one at its foot hangs by one chain
  lamps.push({ x: 3, y: 21.5, z: 1.6, r: 3, i: 1.3, c: AMBER, cone: false }); // the lock: warm, so the hall beyond reads cold
  for (const [x, i] of [
    [PORTALS[0] - 0.4, 1.1],
    [PORTALS[1] + 1.4, 0.9],
  ])
    lamp(x, 21.5, 1.5, AMBER, i, 2.6); // a warm pool at each portal, on the side whose lamp still works
  props.push(
    ["ventRound", 7.5, HALL.y1 + 0.97, N, 1.1],
    ["ventRound", 25.5, HALL.y1 + 0.97, N, 1.1],
    ["ventRound", 31.5, HALL.y1 + 0.97, N, 1.1],
  );
  props.push(["noticeBoard", 13.5, HALL.y1 + 0.97, N, 0.42]);
  props.push(
    ["trolley", 7.4, 22.45, N],
    ["cargoBox", 14.5, 22.6, 0],
    ["cargoBox", 15.2, 22.6, 0],
    ["cargoBox", 14.9, 22.58, 0.22, 0.66],
  );
  props.push(["crateDump", 25.0, 22.6, 0], ["trolley", 26.6, 22.45, N], ["binS", 31.4, 20.3, 0]);
  props.push(["caseSeat", 32.4, 22.75, Wd]);
  fx.push({ k: "sparks", x: 12.5, y: 20.1, z: 0.7, dir: [0, 1, 0.3], every: [5, 11], n: 3 }); // the panel the fitter works at
  lamp(12.5, 20.45, 0.75, AMBER, 0.9, 2.2); // the fitter's own work lamp, hung on the open panel
  props.push(["dockPanel", 12.5, HALL.y0 + 0.04, S, 0.42], ["dockCables", 15.4, 20.5, S, HALL.ceil - 0.8]); // open, its wiring out; cables down from the tray
  // the leaks under the pipes: a drip at each streak, a bucket under the first, standing water, steam from a joint low down
  props.push(
    ["bucket", 8.5, 20.22, 0],
    ["dockPool", 8.3, 20.75, 0.3],
    ["dockPool", 27.4, 20.7, -0.2],
    ["dockPool", 24.3, 21.2, 0.5],
  );
  props.push(["pipeJoint", 27.5, HALL.y0 + 0.05, S, 0.55]);
  fx.push({ k: "drip", x: 8.5, y: 20.22, z: 1.4, every: [1.2, 2.4] }, { k: "drip", x: 27.4, y: 20.6, z: 1.4, every: [0.8, 1.9] });
  fx.push({ k: "steam", x: 27.5, y: 20.2, z: 1.2, dir: [0.2, 1, -0.2], rate: 5, speed: 0.5, haze: 0.5 });
  // dumped and never moved, against the south wall: scrap at the stair's foot, a drum on its side in its own oil, litter
  props.push(
    ["scrapHeap", 23.5, 22.6, 0.2],
    ["dockDrum", 27.9, 22.6, 0.25],
    ["trashPile", 32.05, 20.3, 0.6],
    ["scrap", 16.2, 22.6, 1.2],
  );
  // ---- the bay ----
  // its mouth: a lamp either side of the hallway's opening, on the quay's west wall
  props.push(["hoodLampC", BAY.x0 + 0.06, 19.5, E, 1.06], ["hoodLampDead", BAY.x0 + 0.06, 23.5, E, 1.06]); // (the south one is out)
  lamp(BAY.x0 + 0.7, 19.5, 1, CYAN, 1.4, 3.2);
  // work lamps on posts along the quay's rail, and one high lamp over each stretch of quay
  // (two posts are dead and one is failing: the quay is brightest by the middle bridge and goes dark towards its ends)
  for (const [y, i, fl] of [
    [4.5, 0],
    [13.5, 0.9, "flicker"],
    [17.5, 1.6],
    [25.5, 1.6],
    [29.5, 0],
    [38.5, 1.1],
  ]) {
    props.push([i ? "wellPostC" : "dockPostDead", 40.55, y, 0]);
    if (i) lamp(40.3, y, 1.3, fl ? SICK : COLD, i, 4.6, { fl: fl || 0 });
  }
  for (const [y, i, c] of [
    [6, 0.8, SICK],
    [14.5, 1.3, COLD],
    [28.5, 1.4, COLD],
  ])
    lamps.push({ x: 37, y, z: 3.6, r: 7, i, c }); // (their shafts show in the dock's air; the north one is weak, the south one gone)
  // warm bracket lamps down the west wall, over the cases and the cargo; cold ones over the berth heads between the collars
  // (the two that lit nothing anyone needs are out)
  for (const [y, i] of [
    [6.2, 0],
    [12.5, 0],
    [17.9, 1.4],
    [26.5, 0.9],
    [31, 1.4],
    [36.5, 1.0],
  ]) {
    props.push([i ? "hoodLamp" : "hoodLampDead", BAY.x0 + 0.06, y, E, 1.1]);
    if (i) lamp(BAY.x0 + 0.8, y, 1, AMBER, i, 3.6);
  }
  for (const y of [12.5, 17, 26, 38]) lamps.push({ x: 49.6, y, z: 2.4, r: 4.6, i: 1.2, c: COLD, cone: false });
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
    props.push(["cargoBox", 35.0, y, 0], ["cargoBox", 35.7, y, 0], ["cargoBox", 35.4, y + 0.03, 0.2, 0.66]);
    props.push(["cargoBox", 35.0, y + 0.7, 0], ["crateStack", 35.8, y + 0.75, 0.2], ["trolley", 36.9, y + 0.2, S]);
  }
  props.push(
    ["caseSeat", 34.25, 12.5, Wd],
    ["caseSeat", 34.25, 26.5, Wd],
    ["caseSeat", 34.25, 36.5, Wd],
    ["binS", 34.3, 25.4, 0],
  );
  // what nobody came back for, in the corners and along the west wall: scrap at the quay's dark north end, a drum on its
  // side by the south block, water standing under each rust streak, litter by the bin
  props.push(
    ["scrapHeap", 34.5, 3.5, 0.4],
    ["dockDrum", 34.5, 29.3, 1.3],
    ["dockDrum", 34.45, 39.5, 0.1],
    ["scrapHeap", 35.3, 39.6, -0.3],
  );
  props.push(
    ["dockPool", 34.8, 10.5, 0.2],
    ["dockPool", 34.9, 28.4, -0.4],
    ["dockPool", 37.3, 3.7, 0],
    ["trashPile", 34.4, 24.75, 0.4],
    ["tarp", 34.5, 14.3, 0],
    ["cableHang", 25.5, HALL.y1 + 0.95, N, 0.8],
  );
  fx.push({ k: "drip", x: 34.6, y: 10.5, z: 3, every: [1.5, 3] });
  // cargo waiting on the berth heads, against the glass wall's piers
  props.push(
    ["cargoBox", 50.55, 15.5, 0],
    ["crateStack", 50.6, 27.5, 0.2],
    ["cargoBox", 50.55, 5.5, 0],
    ["crateStack", 50.6, 38.5, 0],
  );
  // the gulf: dim lamps and cargo far below
  for (const y of [5.5, 14.5, 27.5, 37.5]) {
    lamps.push({ x: 44.5, y, z: 1.4, r: 6.5, i: y < 20 ? 2.6 : 1.8, c: CYAN, cone: false });
    for (const x of [GULF.x0 + 0.6, GULF.x1 + 0.4]) lamps.push({ x, y: y + 2.5, z: 2.2, r: 4.5, i: 2.2, c: COLD, cone: false }); // washing its sides
    props.push(["cargoBox", 43.2, y - 0.6, 0], ["cargoBox", 45.6, y + 0.8, 0.3], ["trolley", 44.4, y + 1.4, 0.2]);
  }
  // the floor's rot (looks in js/04f-docks.js): the lane's lit line is dead where the wall's is and at the foot of the stair;
  // oil where cargo stood too long, rust under the leaks, steel plates let in where the concrete broke
  const spot = (floor, x, y, x1 = x) => ({
    r: [x, y, x1, y],
    room: "concrete",
    floor,
    size: x < BAY.x0 ? [32, 3] : [17, 38],
    height: x < BAY.x0 ? 0.3 : 1,
  });
  const FLOOR_ROT = [
    spot("dockLh", 11, 21),
    spot("dockL", 12, 21, 16),
    spot("dockL", 23, 21, 25),
    spot("dockLh", 26, 21),
    spot("dockR", 8, 20),
    spot("dockR", 27, 20),
    spot("dockO", 27, 22),
    spot("dockO", 14, 22),
    spot("dockM", 30, 22),
    spot("dockO", 36, 5),
    spot("dockO", 36, 18),
    spot("dockO", 34, 29),
    spot("dockO", 36, 11),
    spot("dockO", 37, 35),
    spot("dockR", 34, 10),
    spot("dockR", 34, 28),
    spot("dockR", 34, 38),
    spot("dockR", 37, 3),
    spot("dockM", 38, 14),
    spot("dockM", 39, 27),
    spot("dockM", 37, 24),
  ];
  // ---- out in the yard (js/13v-yard.js): three ships moored nose in, a gangway to each, piers between them with lamps running
  // off into the dark, frames over the berths with a crane at work, all seen through the glass ----
  const OUT = 52,
    WARM = [255, 176, 96],
    WHITE = [205, 225, 255],
    yardLamps = [],
    yl = (x, y, z, r, i, c, more) => yardLamps.push({ at: [x, y, z], r, i, c, ...more });
  const FINGERS = [2.6, 15.5, 27.5, 41.5];
  for (const [k, y] of FINGERS.entries())
    for (let x = 3.5; x < 44; x += 7) yl(OUT + x, y, 5.9, 11, 4.2, k % 2 ? WARM : WHITE, { dark: k === 0 && x > 20 && x < 30 });
  const FRAMES = [62, 76, 90, 104];
  for (const [k, x] of FRAMES.entries())
    for (const y of [9, 21.5, 34]) yl(x - 1, y, 11.4, 15, 4, k % 2 ? WARM : WHITE, { bulb: 0.6 });
  for (const b of BRIDGES) for (const s of [-2.6, 2.6]) yl(53.4, (b.y0 + b.y1 + 1) / 2 + s, 9.4, 15, 7, WHITE, { bulb: 0.4 }); // floods on the bows
  // in the bay: lattice beams under the roof, a crane's two rails along the gulf with a container swinging down into it, stacks
  // of containers in the gulf and one on the quay (its cells are shut)
  for (const y of [7, 8, 9, 10]) nowalk.push([34, y], [35, y]);
  const IN = [
    ...[5.5, 11.5, 17.5, 25, 30.5, 36.5].map(y => ({ kit: "beam", a: { len: 17, w: 0.45, h: 0.9 }, at: [34, y, 8] })),
    ...[41.3, 47.7].map(x => ({ kit: "beam", a: { len: 38, w: 0.35, h: 0.7, c: 13 }, at: [x, 3, 7.2], yaw: S })),
    { kit: "beam", a: { len: 6.8, w: 0.8, h: 0.7, c: 4 }, at: [41.1, 13, 7.3], move: { by: [0, 4.5, 0], time: 14, wait: 9 } },
    { kit: "hoist", a: { drop: 1.7, c: 4 }, at: [44.4, 13, 7.3], yaw: S, move: { by: [0, 4.5, 0], time: 14, wait: 9 } },
    { kit: "beam", a: { len: 6.8, w: 0.8, h: 0.7, c: 4 }, at: [41.1, 29.6, 7.3] },
    { kit: "stack", a: { n: 2, m: 2, high: 3, seed: 4 }, at: [44.6, 10.5, 0], yaw: S },
    { kit: "stack", a: { n: 2, m: 2, high: 3, seed: 8 }, at: [47.6, 23.8, 0], yaw: S },
    { kit: "stack", a: { n: 1, m: 3, high: 4, seed: 12 }, at: [47.4, 28.5, 0], yaw: S },
    { kit: "stack", a: { n: 1, m: 1, high: 2, seed: 2 }, at: [35.7, 7.2, Q], yaw: S },
  ].map(m => ({ ...m, room: true }));
  const YARD_OUT = {
    amb: 2.5,
    lamps: yardLamps,
    models: [
      ...IN,
      ...FINGERS.map(y => ({ kit: "finger", a: { len: 46 }, at: [OUT, y, 3.6] })),
      ...FRAMES.map(x => ({ kit: "portal", a: { y0: -4, y1: 48, top: 13.5, legs: [-3, 14, 29, 47] }, at: [x, 0, 0] })),
      ...BRIDGES.map(b => ({ kit: "gangway", a: { len: 4.6, h: 1.15 }, at: [OUT, (b.y0 + b.y1 + 1) / 2, 3.9] })),
      { kit: "hauler", a: { len: 40, seed: 3, load: "tank", trim: 3 }, at: [55.6, 9, 5] },
      { kit: "hauler", a: { len: 46, seed: 11, w: 7, h: 5.6, load: "box" }, at: [55.6, 21.5, 5] },
      { kit: "hauler", a: { len: 30, seed: 7, w: 5.6, h: 4.8, load: "hold", trim: 2 }, at: [55.6, 34, 4.8] },
      { kit: "beam", a: { len: 46, w: 0.7, h: 1 }, at: [60, 15.5, 10.6] },
      { kit: "hoist", a: { drop: 3.2 }, at: [66, 15.5, 10.5], move: { by: [30, 0, 0], time: 26, wait: 7, phase: 12 } },
    ],
  };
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
    doors: [[1, 21], [4, 21], [48, BAY.y1 + 1], [49, BAY.y1 + 1]], // prettier-ignore
    pairs: [[48, BAY.y1 + 1, 49, BAY.y1 + 1]],
    insides: [48, 49].map((x, i) => ({ cell: [x, BAY.y1 + 2], dir: [0, 1], shop: "berth-lock", at: 0.5 - i, full: true })),
    panels: [{ x: 12.5, y: 20.3, tier: 2, does: "lights", n: "Fitter's panel" }], // the shorting panel she works at (js/18wg-hands.js)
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
        [22.5, 21.5, 1.2, "@recall"],
        [27, 21.5, 1.2, "Out here fuel is the only coin. Remember it."],
        [31.5, 21.5, 1.2, "?air"],
        [35.5, 22, 1.5, "There. The berths."],
      ],
    },
    exits: [
      // through the lock, which the Well has as well (js/18xb-doorways.js)
      {
        x: 1.5,
        y: 21.5,
        to: "well",
        n: "The Well",
        verb: "go back up",
        lock: { box: [2.3, 20.3, 3.65, 22.7], back: [4, 21], ahead: [1, 21], shift: [40, 4], free: true },
      },
      { x: 49, y: BAY.y1 + 1.2, to: "berth-four", n: "Berth four" },
    ],
    arrives: { "berth-four": [49, BAY.y1 + 0.4, N] },
    walls: "well",
    ceil: BAY.ceil,
    ceils,
    ceilTex: "well",
    air: { fog: 0, dens: 0.08, fc: [22, 28, 42], hi: 0.14, hr: 0.25, lc: COLD },
    amb: 1.95,
    gain: 3,
    litz: BAY.ceil,
    fog: 0.035,
    warm: 0.45,
    warmHue: [1.42, 0.9, 0.5],
    seed: 5151,
    dress: 0,
    dust: 60,
    life: "docks",
    // painted wear (js/04g-grime.js): soot over the fitter's shorting panel, a taped crack at the hall's mouth, dirt along the
    // foot of the lower hall's south wall where the dumped cargo lies, rust blooms on the quay's west wall, a cracked slab
    grime: [
      { k: "scorch", wall: [12, 20, "n"], u: 0.5, z: 0.95, s: 1.2 },
      { k: "crack", wall: [32, 22, "s"], u: 0.45, z: 0.6, tape: true },
      { k: "dirt", wall: [23, 22, "s"], w: 5, h: 0.3 },
      { k: "rust", wall: [34, 6, "w"], u: 0.5, z: 1.1, s: 1.5 },
      { k: "rust", wall: [34, 31, "w"], u: 0.4, z: 0.9, s: 1.3 },
      { k: "crack", at: [38.3, 30.6], s: 1.4 },
      { k: "crack", at: [36.6, 9.3] },
    ],
    fx,
    acoustics: {
      room: "concrete",
      floor: "concF",
      zones: [
        { r: [BAY.x0, BAY.y0, BAY.x1, BAY.y1], room: "concrete", size: [17, 38], height: 1 },
        { r: [HALL.x0, HALL.y0, HALL.x1, HALL.y1], room: "concrete", size: [32, 3], height: 0.3 },
        { r: [5, HALL.y0, HALL.x1, HALL.y1], room: "concrete", floor: "dockG", size: [32, 3], height: 0.3 }, // grimy concrete
        { r: [BAY.x0, BAY.y0, GULF.x0 - 1, BAY.y1], room: "concrete", floor: "dockG", size: [17, 38], height: 1 },
        { r: [5, 21, GULF.x0 - 1, 21], room: "concrete", floor: "dockF", size: [32, 3], height: 0.3 }, // the teal lane goes on to the middle bridge
        { r: [HALL.stair[0], HALL.y0, HALL.stair[1] - 1, HALL.y1], room: "concrete", floor: "concF", size: [32, 3], height: 0.3 },
        ...FLOOR_ROT,
      ],
    },
    yard: YARD_OUT,
    // out of the glass wall (js/13q-window.js), behind the yard: bigger hulls at the outer moorings, the fleet far off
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
      ],
      shuttles: [{ d: 35, v: 0.3, from: -1.7, to: 1.7, time: 60, size: 0.12, phase: 10 }],
    },
  });
  globalThis.DOCKS_GEO = GEO;
})();

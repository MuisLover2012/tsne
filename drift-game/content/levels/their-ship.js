// ===== Level: the inside of the raiders' ship, from the tower's airlock to the hangar =====
// A nave: one hall from end to end of an old ark, the ribs of its vault 42 m up, two floors of galleries down both sides with the cells of
// the families in their faces, and the ship's old reactor drum standing in the middle of it on its last light. You come in at the west end,
// high up, and see all of it at once. What walls, floors and steps there are is plain level data; the ribs, the faces, the drum, the bridge
// and the rails are the yard's (js/13wa-navekit.js). It comes apart while you are in it: js/18zg-breaking.js, `breaking` in content/ambush.js.
// The people and their talk: content/life/their-hold.js. The flow: js/18zb-hold.js.
//
// Section across (north to south), heights in cells (1 cell = 2.2 m); the vault springs from the piers (P) at 12 and ends at 19:
//
//   wall | gallery 9 |P                                                         P| gallery 9 | wall
//        |  (3 + P)  |  terrace 4.5 |                               | terrace 4.5 |          |
//        |           |     (3)      |  floor 0 (18), the drum in it |     (3)     |          |
//   y    8 ........ 11 12 ....... 14 15 ....................... 32 33 ....... 35 36 ...... 39
//
// Plan (north up). U the galleries (9), M the terraces (4.5), . the floor, digits a stair's top and foot, O the drum, = the bridge (9),
// S the sick bay, c the pump closet beside it, t the pump way (a low tunnel), T the south transept: the last warm lamp, G the lobby,
// H the hangar (content/levels/hangar-part.js)
//
//            x 3      9          22     28         40         52          62      74 76  80
//   y 2                                            cccccccc SSSSSSSSS
//   y 7      ######################################c########S####################
//   y 8      UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU
//   y 12     UUUUUUU9>>>>>>>>>4MMMMMMMMMMMMMMMMM4>>>>>>>>>9UU MMMMMM==MMMMMMMMMMMMMM
//   y 15     UUUUUU..................4>>>>>>>>>0.....................==............#
//   y 20     UUUUUU.....................OOOOOOOO.....................==............GGGGHHHH
//   y 24     UUUUUU  <- you come in     OOOOOOOO.....................==............DGGGDHHH
//   y 31     UUUUUU0<<<<<<<<<4..............................4>>>>>>>>>0............GGGGHHHH
//   y 34     UUUUUUU9>>>>>>>>>4MMMMM TTTTTTTTTTTTT MMMMMMMM4<<<<<<<<<<9UUU MMMMMMMMMM#
//   y 36     UUUUUUUUUUUUUUUUUUUUUUU TTTTTTTTTTTTT UUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUU
//   y 41       tttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttttt
(() => {
  const AMBER = [255, 172, 100],
    WARM = [255, 158, 84],
    COLD = [178, 204, 245],
    RED = [255, 64, 50],
    PALE = [205, 230, 235],
    E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2,
    W = 114,
    H = 44,
    U = 9, // the galleries
    M = 4.5, // the terraces
    STEP = 0.375, // what one cell of a stair goes down
    RUN = M / STEP, // how many cells it takes
    G = {
      x0: 3,
      x1: 74, // the far bulkhead stands behind this one
      y0: 8,
      y1: 39,
      mid: 24, // the hall's middle line
      up: U,
      half: M,
      aisle: 12.6, // the roof over the galleries
      spring: 12, // where the arches begin
      roof: 19,
      bay: 8,
      ribs: [8, 16, 24, 32, 40, 48, 56, 64, 72],
      vault: [12, 36],
      drum: { at: [35, 24], r: 4, high: 14 },
      bridge: { x: 62, w: 2, y0: 12, y1: 35 }, // (the cells of it that hang in the air)
      transept: [28, 41],
    };
  const K = Array.from({ length: H }, () => Array(W).fill("#")),
    FH = Array.from({ length: H }, () => Array(W).fill(0)),
    rects = [];
  const lay = (x0, y0, x1, y1, h) => {
    rects.push([x0, y0, x1, y1]);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) ((K[y][x] = "."), (FH[y][x] = h));
  };
  // ---- the floors ----
  lay(G.x0, G.y0, G.x1, G.y1, 0);
  lay(G.x0, 8, G.x1, 11, U);
  lay(G.x0, 36, G.x1, 39, U);
  lay(6, 12, G.x1, 14, M);
  lay(6, 33, G.x1, 35, M);
  lay(G.x0, 8, 5, 39, U); // the west gallery, where you come in
  lay(G.transept[0], 33, G.transept[1], 39, 0);
  // a stair along x: from the cell after `top` down to `foot`, on rows y0..y1; the landing before it is as high as where it comes from
  const stair = (top, way, y0, y1, h) => {
    lay(top, y0, top, y1, h);
    for (let i = 1; i <= RUN; i++) lay(top + way * i, y0, top + way * i, y1, h - STEP * i);
  };
  stair(6, 1, 12, 13, U);
  stair(27, 1, 15, 16, M);
  lay(52, 12, 53, 13, U); // up again to the sick bay
  stair(52, -1, 12, 13, U);
  stair(6, 1, 34, 35, U);
  stair(22, -1, 31, 32, M);
  stair(62, -1, 34, 35, U);
  stair(49, 1, 31, 32, M);
  // the rooms behind the walls: the sick bay and the pump closet beside it, the pump way under everything, the lobby before the hangar
  lay(53, 2, 61, 6, U);
  lay(44, 3, 50, 5, U);
  lay(51, 3, 52, 3, U); // the duct between them
  lay(28, 41, 77, 42, 0);
  lay(35, 40, 36, 40, 0); // a loose grating at the back of the transept
  lay(74, 33, 74, 40, 0); // a dark slot at the foot of the far bulkhead, down into it
  lay(63, 34, 63, 35, U); // (the bridge's south foot: 18zb lays the rest of it under your feet)
  lay(76, 21, 79, 27, 0);
  lay(77, 28, 77, 40, 0);
  // ---- the hangar: one piece of set, the same one that drifts away with you (content/levels/hangar-part.js) ----
  const [HX, HY] = [81, 13],
    way = hangarPart(HX, HY).way;
  lay(HX, HY, HX + 29, HY + 21, 0); // (withHangar has its gate and its mouth)
  const doors = [[56, 7], [45, 6], [75, 23], [75, 24], [75, 25], [60, 41], [60, 42]], // prettier-ignore
    [SICK, CLOSET, GATE] = [
      [56, 7],
      [45, 6],
      [75, 24],
    ];
  for (const [x, y] of doors) K[y][x] = "D";
  FH[7][56] = FH[7][45] = FH[6][45] = U;
  rects.push([45, 7, 45, 7]);
  K[7][45] = ".";
  // ---- the piers the vault stands on ----
  const pillars = [];
  for (const x of G.ribs) for (const y of [11, 36]) if (FH[y][x] === U && x !== 8) pillars.push([x, y]);
  for (const x of G.ribs) if (x > G.transept[0] && x < G.transept[1]) pillars.push([x, 40]);
  for (const [x, y] of pillars) K[y][x] = "#";
  // the drum: nothing walks through it
  const nowalk = [];
  for (let y = 20; y <= 27; y++)
    for (let x = 31; x <= 38; x++) if (Math.hypot(x + 0.5 - G.drum.at[0], y + 0.5 - G.drum.at[1]) < 4.6) nowalk.push([x, y]);
  // ---- rails: along every edge over a drop, but where the bridge comes in ----
  const along = [],
    across = [],
    open = (x, y) => K[y] && K[y][x] === ".",
    joins = (x, y) => x >= G.bridge.x && x < G.bridge.x + G.bridge.w && (y === 11 || y === 36);
  const edge = (list, n0, n1, m0, m1, cell, dir) => {
    for (let n = n0; n <= n1; n++)
      for (let m = m0; m <= m1; m++) {
        const drops = q => {
          const [x, y] = cell(q, n),
            [x2, y2] = [x + dir[0], y + dir[1]];
          return open(x, y) && open(x2, y2) && FH[y][x] - FH[y2][x2] > 0.45 && !joins(x, y);
        };
        if (!drops(m)) continue;
        const [x, y] = cell(m, n),
          z = FH[y][x];
        let e = m;
        while (e < m1 && drops(e + 1) && FH[cell(e + 1, n)[1]][cell(e + 1, n)[0]] === z) e++;
        const at = n + (dir[0] + dir[1] > 0 ? 1.1 : -0.1);
        list.push(list === along ? [m, e + 1, at, z] : [at, m, e + 1, z]);
        m = e;
      }
  };
  edge(along, 8, 39, 3, 74, (q, n) => [q, n], [0, 1]);
  edge(along, 8, 39, 3, 74, (q, n) => [q, n], [0, -1]);
  edge(across, 3, 74, 8, 39, (q, n) => [n, q], [1, 0]);
  edge(across, 3, 74, 8, 39, (q, n) => [n, q], [-1, 0]);
  // (the piece of the north gallery that hangs loose has a rail of its own, that goes with it: 18zg)
  const [LX0, LX1] = [26, 32];
  for (const r of [...along])
    if (r[3] === U && r[2] < 13 && r[0] < LX0 && r[1] > LX1) (along.push([LX1, ...r.slice(1)]), (r[1] = LX0));
  // ---- the light ----
  const lamps = [],
    props = [],
    put = (m, x, y, fa = 0, z = 0) => props.push([m, x, y, fa, z]),
    lamp = (x, y, z, c, i, r, more) => lamps.push({ x, y, z, r, i, c, hang: true, cone: false, ...more }),
    bay = x => Math.max(0, Math.floor((x - 8) / 8)); // which of the hall's bays: its lamps go out together (`fl: "nave"`, 18zg)
  const hood = (x, y, fa, more) => {
    put("hoodLamp", x, y, fa, 1.16);
    lamp(x + Math.cos(fa) * 0.7, y + Math.sin(fa) * 0.7, 1.05, AMBER, 1.5, 4.2, { fl: "nave", seed: bay(x), ...more });
  };
  // over the galleries' doors, one in each bay (some dead)
  for (const [i, x] of [12.5, 20.5, 28.5, 36.5, 44.5, 52.5, 60.5, 68.5].entries()) {
    if (i !== 3) hood(x + 1.5, 8.05, S);
    if (i !== 2 && i !== 3 && i !== 5) hood(x - 0.6, 39.95, N);
  }
  // under them, low on the terraces' walls
  for (const x of [25.5, 34.5, 45.5, 58.5, 69.5]) lamp(x, 13, 1.1, WARM, 1.2, 4, { fl: "nave", seed: bay(x) });
  for (const x of [24.5, 45.5, 66.5]) lamp(x, 34, 1.1, WARM, 1.2, 4, { fl: "nave", seed: bay(x) });
  // where you come in: a lamp over the lock, and one at each end of the gallery
  put("hoodLamp", 3.05, 24.5, E, 1.3);
  lamp(4, 24.5, 1.2, COLD, 1.5, 4.5);
  hood(3.05, 13.5, E);
  hood(3.05, 34.5, E);
  // the cold light that falls in through the slots under the vault, bay by bay, down across the hall
  for (const [x, y, k] of [
    [12, 18, 0.7],
    [20, 30, 0.85],
    [28, 18, 0.6],
    [44, 30, 0.8],
    [52, 19, 0.9],
    [60, 28, 0.6],
    [68, 20, 0.75],
  ])
    lamp(x, y, 13.5, COLD, k * 1.5, 11, { fl: "vault", seed: bay(x) });
  // the reactor's own: amber, out of its slots, on the floor round it
  for (const [x, y] of [
    [35, 18.6],
    [35, 29.4],
    [29.6, 24],
    [40.4, 24],
  ])
    lamp(x, y, 1.2, AMBER, 3, 10, { fl: "reactor", seed: 1, unseen: true });
  // lamps on posts on the floor: a line down the middle to the great door
  for (const [x, y] of [
    [14.5, 21.5],
    [21.5, 27.5],
    [47.5, 21.5],
    [55.5, 27.5],
    [66.5, 21.5],
  ]) {
    put("wellPost", x, y);
    lamp(x, y, 1.3, AMBER, 1.5, 5, { fl: "nave", seed: bay(x) });
  }
  for (const y of [21.6, 27.4]) lamp(74.2, y, 1.6, RED, 1.2, 5, { fl: "alarmed" });
  lamp(73, 24.5, 9.5, RED, 0.8, 10, { fl: "alarmed" });
  // ---- what stands in it: the sick bay, the lobby, the lamp in the south transept, and what the people live with out in the hall ----
  const things = [
    ["bunk", 54.2, 2.5, 0], ["bunk", 56.2, 2.5, 0], ["medpod", 53.6, 5.2, 0], ["trolley", 57.6, 2.5, 0], ["caseSeat", 59.5, 2.9, Math.PI - 0.35], ["lockers", 61.3, 2.4, S],
    ["stool", 60.6, 5.4, 0], ["waterTank", 61.4, 6.3, Wd], ["wallShelf", 60.5, 2.05, S, 0.5],
    ["tanks", 47.2, 3.4, S], ["pipeRiser", 49, 3.14, S], ["barrel", 44.5, 5.5, 0], ["workbench", 47.8, 5.6, N],
    ["lastLamp", 34.5, 35.6, 0], ["caseSeat", 36.62, 37.2, Math.PI / 2 - 0.2], ["caseSeat", 32.95, 36.35, 0], ["caseSeat", 34.3, 33.6, S], ["bedroll", 30.2, 38.2, 0], ["bedroll", 29.6, 36.4, S],
    ["bedroll", 38.9, 38.4, 0.2], ["bedroll", 39.6, 36.8, S], ["bedroll", 31.8, 39.2, 0.1], ["potStove", 38.6, 34.4, 0], ["jugs", 39.4, 34.6, 0], ["crateStack", 40.6, 39, 0], ["crate", 28.8, 34.4, 0.3],
    ["crateStack", 78.9, 21.7, 0], ["crate", 76.7, 27.2, 0.2], ["barrel", 79.4, 27.3, 0],
    ["potStove", 13, 27.4, 0], ["bedroll", 11.6, 28.6, 0.4], ["crate", 12.4, 25.9, 0.5], ["jugs", 14, 28.4, 0], ["crateStack", 19.6, 17.8, 0.1], ["crate", 21, 18.3, 0.6],
    ["workbench", 24.3, 31.4, N], ["scrapHeap", 26, 30.6, 0.4], ["waterTank", 10.4, 16.4, S], ["barrel", 11.6, 16.2, 0], ["barrel", 12.1, 16.7, 0], ["trolley", 17.6, 30.6, 0.2],
    ["crateStack", 43.4, 18.2, 0], ["crate", 44.6, 17.6, 0.4], ["crate", 43.6, 19.6, 0.9], ["potStove", 48.8, 26.2, 0], ["bedroll", 50.2, 27.2, 0.2], ["bedroll", 47.4, 27.6, 1.2], ["jugs", 49.6, 25.4, 0],
    ["scrapHeap", 57.2, 18.6, 1], ["crate", 58.6, 17.8, 0.2], ["waterTank", 54.4, 16.2, S], ["crateStack", 66.4, 28.8, 0.3], ["crate", 65.4, 28.4, 0.7], ["barrel", 64.6, 28.4, 0], ["trolley", 65.2, 17.2, 2.2],
    ["crateStack", 73.4, 31.6, 0], ["scrapHeap", 42.2, 31, 2], ["cart", 24.6, 20.2, 0.3],
    ["bedroll", 9.6, 9.2, 0], ["crate", 18.4, 8.6, 0], ["jugs", 22.6, 9, 0], ["bedroll", 34.6, 9, 0], ["barrel", 39.4, 8.5, 0], ["crate", 65.4, 8.6, 0.3], ["bedroll", 70, 9, 0],
    ["bedroll", 14.4, 38.8, 0], ["crate", 22.4, 39.2, 0], ["bedroll", 47.4, 38.6, 0], ["barrel", 57.6, 39.4, 0], ["crate", 68.4, 39.2, 0.2],
    ["bedroll", 31.6, 14.2, 0], ["crate", 24.6, 12.7, 0], ["jugs", 36.4, 12.8, 0], ["crate", 66.6, 12.6, 0], ["bedroll", 45.6, 33.8, 0], ["crate", 70.6, 35.2, 0.4],
  ]; // prettier-ignore
  for (const [m, x, y, fa, z] of things) put(m, x, y, fa, z);
  // ---- the street: a way of worn plates from the west stair to the great door, round both sides of the drum. Along it, back to back, the beds of those
  // for whom there was no cell, stalls, washing; behind them lanes at least 2 wide. All of it stays clear of where the bridge comes down (x 61 to 65) ----
  const camp = {
    // [the row's line, which way it looks]: x and model
    "21.55 S": [[10.6, "waterTank"], [11.5, "jugs"], [12.8, "campStall"], [15.6, "cageTallA"], [17, "cageBedB"], [21.2, "cargoBox"], [22.4, "cageBedA"], [23.8, "cageBedC"], [25.2, "cageTallB"], [42.6, "cageTallB"], [44, "cageBedA"], [45.7, "campStall"], [49.4, "cageBedC"], [50.8, "cageBedB"], [52.2, "cageTallA"], [53.4, "waterTank"], [67.9, "cargoBox"]],
    "20.8 N": [[12.6, "cageBedA"], [15.4, "cageBedC"], [16.9, "bundlesA"], [22.6, "cageBedB"], [25.2, "cargoRack"], [42.8, "bundlesB"], [44.4, "cageBedC"], [49.6, "cageTallA"], [51.4, "cageBedA"], [52.8, "crateStack"]],
    "26.4 N": [[9.2, "bundlesB"], [15.8, "cageBedA"], [17.2, "cageTallB"], [18.6, "bundlesA"], [25.5, "cageBedB"], [26.95, "cageBedC"], [43, "cageBedB"], [44.4, "cageTallA"], [45.7, "barrel"], [52.6, "campStall"], [54.2, "crateStack"], [57.4, "cageBedA"], [58.8, "cageTallB"], [60.2, "cageBedC"], [67.4, "cageBedB"], [68.8, "cageBedA"]],
    "27.15 S": [[15.8, "cageTallA"], [17.4, "cargoBox"], [26.4, "bundlesB"], [43.2, "cageBedC"], [52.4, "cageBedB"], [57.6, "cargoRackB"], [59.6, "cageBedB"], [68.2, "cageTallA"]],
    "15.3 S": [[9, "cargoRack"], [13.2, "cargoRackB"], [14.4, "crateStack"], [18, "shelf"], [23.4, "cargoRack"], [45.6, "cargoRackB"], [47.2, "cargoRack"], [51, "shelf"], [60, "cargoRack"], [67.6, "cargoRackB"], [70.2, "shelf"]],
    "32.7 N": [[24.4, "cargoRackB"], [27.4, "shelf"], [43.8, "cargoRack"], [46.4, "shelf"], [65.8, "cargoRackB"], [68.6, "cargoRack"]],
  }; // prettier-ignore
  for (const [line, row] of Object.entries(camp)) {
    const [y, way] = line.split(" ");
    for (const [x, m] of row) put(m, x, +y, way === "S" ? S : N);
  }
  for (const [m, x, y, fa] of [
    ["washRack", 12.6, 18.6, S], ["caseSeat", 24.4, 25.8, N], ["washRack", 25.2, 18, S], ["washRack", 47.6, 17.3, S], ["washRack", 57.6, 28.5, S], ["washRack", 68.4, 17.2, S],
    ["bundlesA", 72.6, 20.2, E], ["bundlesB", 72.8, 21.1, E], ["bundlesA", 72.2, 28.2, E], ["bundlesB", 73, 29.2, Wd], ["crateStack", 72.9, 19.3, 0], ["cart", 71.2, 27.4, 0.4], ["bundlesB", 42.6, 16.8, S], ["bundlesA", 40.8, 30.9, N],
    ["trolley", 19.6, 20.6, 1.2], ["cargoBox", 57.4, 20.2, 0.2], ["cargoBox", 58.2, 20.6, 0.9], ["bundlesA", 55.2, 20.4, 0.3],
  ]) put(m, x, y, fa); // prettier-ignore
  const GRATES = [[9.5, 24.9, 1.6, 0.8], [18.9, 22.6, 1.6, 0.8], [27.4, 23.6, 1.4, 0.9], [41.8, 23.6, 1.4, 0.9], [47, 24.8, 1.6, 0.8], [56.2, 24.6, 1.6, 0.8], [66.4, 22.7, 1.6, 0.8], [19.4, 29.4, 1.4, 0.8], [46.6, 29.8, 1.4, 0.8]], // prettier-ignore
    EMBER = [255, 128, 66];
  for (const [x, y, l, w] of GRATES) lamp(x + l / 2, y + w / 2, 0.12, EMBER, 1.5, 2.6, { small: true });
  // her fires and the pipe that burns (`breaking.fires`, `.blows.jet` in content/ambush.js): dark until they are lit
  for (const [n, x, y, z, i, r] of [[0, 57.2, 18.6, 1.5, 3.4, 11], [1, 42.2, 31, 1.6, 3.4, 11], [2, 68.4, 39, 1.2, 2.6, 8], [9, 56.9, 17.4, 2.2, 4, 12]])
    lamp(x, y, z, [255, 138, 60], i, r, { fl: "burning", seed: n, unseen: true, small: true }); // prettier-ignore
  const street = {
    plates: [[6.4, 23, 30, 25], [28.4, 18, 41.4, 19], [28.4, 29, 41.4, 30], [40.2, 23, 73.6, 25], [28.4, 19, 29.4, 23], [28.4, 25, 29.4, 29], [40.4, 19, 41.4, 23], [40.4, 25, 41.4, 29], [19.8, 16.4, 20.8, 22.9], [54.9, 16.4, 55.9, 22.9], [63.6, 25.1, 64.6, 32.6]],
    hoses: [
      [[[10.4, 16.4], [10.4, 20.6], [14.6, 20.4], [14.6, 28.8], [16.4, 28.8]], 0.09, 15],
      [[[26.9, 15.2], [26.9, 32.6]], 0.11, 0],
      [[[26.7, 15.2], [26.7, 27.9], [22.8, 27.9], [22.8, 32.6]], 0.07, 3],
      [[[39.8, 25], [46.4, 25.4], [46.4, 32.6]], 0.1, 0],
      [[[48.4, 15.2], [48.4, 20.2], [48.2, 28.6], [51.4, 28.6]], 0.08, 7],
      [[[61, 15.2], [61, 32.6]], 0.11, 15],
    ].map(([p, t, c]) => [p.flatMap((q, i) => (i && q[0] !== p[i - 1][0] && q[1] !== p[i - 1][1] ? [[q[0], p[i - 1][1]], q] : [q])), t, c]),
    grates: GRATES,
    poles: [[13.9, 20.9, 2.3], [13.9, 27.2, 2.3], [27.9, 20.9, 2.4], [27.9, 27.2, 2.4], [51.5, 20.9, 2.3], [51.5, 27, 2.3], [66, 20.8, 2.4], [66, 27.2, 2.4]],
  }; // prettier-ignore
  lamp(58.2, 3.6, 1.35, WARM, 1.9, 5);
  put("pendant", 58.2, 3.6, 0, 1.2);
  lamp(47, 4.2, 1.15, RED, 0.9, 3.5);
  lamp(34.5, 35.6, 0.56, WARM, 2.6, 7); // the last lamp
  lamp(77.6, 24.4, 2.4, COLD, 1.3, 5);
  for (const [x, y] of [[36, 41.5], [52, 41.5], [70, 41.5], [77.5, 36]]) lamp(x, y, 1, RED, 0.75, 3.6); // prettier-ignore
  // ---- the ones of them who stand guard: calm until you give them a reason (13j; what they say: content/life/their-hold.js) ----
  const guard = (id, name, at, chat, wear, more) => ({
    id,
    name,
    role: "guard",
    chat,
    bonds: {},
    calls: ["Mind your step.", "She's groaning again.", "Get below, all of you."],
    says: {
      gun: "Put that down. There are children here.",
      warned: "I asked you nicely.",
      fight: "Murderer!",
      shot: "Who's shooting? In here?",
      body: "No. No, no. Who did this?",
      brawl: "Hey! Enough!",
      near: "Stop it! Stop!",
      scream: "What was that?",
      hurt: "You did that. Remember you did that.",
      clear: "...Nothing. Back to it.",
    },
    wear: { suit: 14, dark: 15, acc: 9, belt: 14, helmet: null, ...wear },
    tasks: at.map(a => ({ at: a, act: "watch", t: at.length > 1 ? [5, 11] : [999, 999] })),
    ...more,
  });
  const market = {
    dov: { x: 55.25, y: 8.72, fa: S },
    ila: { x: 57.85, y: 8.72, fa: S },
    harl: { x: 73.7, y: 22.3, fa: Wd },
    sot: { x: 73.7, y: 26.8, fa: Wd },
    rill1: { x: 45.4, y: 22.4, fa: Wd },
    rill2: { x: 16.6, y: 24.4, fa: E },
    pask1: { x: 34.4, y: 10.2, fa: S },
    pask2: { x: 44.6, y: 10.2, fa: S },
    hide: [[70.5, 16.6], [10, 30], [40.4, 33.6]], // prettier-ignore
  };
  const people = [
    guard("dov", "Dov", ["dov"], "sick-guard", { skin: 13, hair: 0, style: "short", acc: 3 }, { voice: "low" }),
    guard("ila", "Ila", ["ila"], "sick-guard", { skin: 4, hair: 15, style: "bun", acc: 7 }, { voice: "woman" }),
    guard("harl", "Harl", ["harl"], "gate-guard", { skin: 12, hair: 7, style: "short", acc: 4, build: 2 }, { voice: "low" }),
    guard("sot", "Sot", ["sot"], "gate-guard", { skin: 3, hair: 0, style: "short", acc: 2 }, { voice: "high" }),
    guard("rill", "Rill", ["rill1", "rill2"], "walker", { skin: 4, hair: 0, style: "short", strap: 9 }, { voice: "woman" }),
    guard("pask", "Pask", ["pask1", "pask2"], "walker", { skin: 13, hair: 13, style: "short", strap: 3 }, { voice: "low" }),
  ];
  // ---- those who only go about (13ja): out of their cells, down the stairs, along the street, a bundle at a time toward the great door; and a few who
  // stand at the rails and look. Each way ends where they run to when it all comes down ----
  const NW = [[22, 9.7], [7, 10], [6.6, 12.8], [18.4, 12.9], [27.5, 13.6], [27.5, 16], [39.8, 15.9], [41, 18.4]], // the north stairs, west
    SW = [[21, 38], [7.3, 37.8], [6.6, 34.9], [18.6, 34.9], [22.5, 33.8], [22.5, 32], [9.7, 32], [8.6, 29.8], [20.8, 29.7], [28.8, 29.6], [41, 29.6]],
    SE = [[44, 38], [60, 37.9], [61.8, 36.9], [62.3, 34.9], [50, 34.9], [49.5, 33.6], [49.5, 32], [61.4, 32], [66, 30.6]],
    pass = (look, way, more) => ({ look, way, ...more }),
    passers = {
      looks: [
        { suit: 13, dark: 15, skin: 13, hair: 0, style: "short", coat: true },
        { suit: 7, dark: 14, skin: 4, hair: 15, style: "bun", acc: 9 },
        { suit: 2, dark: 15, skin: 12, hair: 7, style: "short", acc: 14 },
        { suit: 14, dark: 0, skin: 3, hair: 0, style: "short", acc: 3 },
      ],
      list: [
        pass(0, [...NW, [46.8, 19.3], [56, 19.2], [72, 18.4]], { at: 0.3 }),
        pass(1, [...NW, [46.8, 19.3], [56, 19.2], [71, 19.4]], { at: 0.72 }),
        pass(2, [...SW, [46.6, 30], [56, 30], [70.8, 30.4]], { at: 0.42 }),
        pass(3, [...SW, [46.6, 30], [56, 30], [71.8, 31]], { at: 0.85 }),
        pass(1, [...SE, [71.4, 29.6]], { at: 0.05 }),
        pass(3, [...SE, [70.2, 29.4]], { at: 0.6 }),
        pass(2, [[24.4, 19.2], [29, 18.5], [41, 18.4], [46.8, 19.3], [56, 19.2], [70.2, 18.3]], { at: 0.2, speed: 1.1 }),
        pass(0, [[72.4, 9.6], [53.6, 10], [52.4, 12.6], [40.6, 12.8], [40.5, 14.4], [47, 14.4], [58, 13.8], [73, 13.6]], { at: 0.3 }),
        pass(2, [[34.4, 11.3], [36, 9.8], [52, 9.7]], { stay: true, fa: S }),
        pass(1, [[46, 11.3], [47, 9.9], [58, 9.7]], { stay: true, fa: S }),
        pass(0, [[46.6, 36.6], [47.6, 38], [60, 38.2]], { stay: true, fa: N }),
        pass(3, [[66.8, 36.6], [68, 38], [73, 38]], { stay: true, fa: N }),
      ],
    }; // prettier-ignore
  // ---- the yard: all of the above in steel ----
  const faces = [
    // [y, which way, x0, x1, z0, z1, floors of cells, seed, how many lit]
    [15, 1, 6, 75, 0, M, 2, 1, 0.5],
    [12, 1, 19, 26, M, U, 2, 2, 0.55],
    [12, 1, 32, 40, M, U, 2, 12, 0.55],
    [12, 1, 54, 75, M, U, 2, 3, 0.6],
    [33, -1, 6, 28, 0, M, 2, 4, 0.5],
    [33, -1, 42, 75, 0, M, 2, 5, 0.45],
    [36, -1, 19, 28, M, U, 2, 6, 0.6],
    [36, -1, 42, 50, M, U, 2, 7, 0.5],
    [36, -1, 63, 75, M, U, 2, 8, 0.5],
  ];
  const lines = [
    [50.5, 12, 36, 8.4, 2],
    [45, 12, 36, 10.6, 4],
    [58.5, 12, 36, 11.1, 6],
    [25.6, 15, 33, 6.2, 8],
    [47.2, 15, 33, 6, 9],
    [68.3, 15, 33, 6.6, 10],
    [13.9, 20.9, 27.2, 2.25, 12],
    [27.9, 20.9, 27.2, 2.35, 13],
    [51.5, 20.9, 27, 2.25, 14],
    [66, 20.8, 27.2, 2.35, 15],
  ];
  // the small lights of the people who live here, seen from far off: along the galleries, under them, round the drum
  const bulbs = [];
  for (const [x0, y, z] of [
    [13, 14.6, 3.6],
    [21, 11.8, 8.1],
    [17, 33.4, 3.4],
    [45, 33.4, 1.7],
    [25, 8.3, 11.2],
    [44, 39.7, 11.2],
  ])
    for (let x = x0, i = 0; x < 74; x += 7 + ((x0 * 3 + i++ * 5) % 9))
      if (y < 30 || x < 27 || x > 43)
        bulbs.push({ at: [x, y, z], r: 3, i: 0.8, c: i % 4 === 3 ? COLD : AMBER, bulb: 0.13, size: 0.55 });
  // the drum's slots: each its own small glow, no more than the dust before it lights up
  for (let k = 0; k < 8; k++)
    for (const [z, i] of [[1.65, 0.5], [4.2, 0.32]])
      bulbs.push({ at: [G.drum.at[0] + Math.cos((k * Math.PI) / 4) * 4.12, G.drum.at[1] + Math.sin((k * Math.PI) / 4) * 4.12, z], r: 3, i: 1, c: AMBER, bulb: 0.01, size: 0.42, glow: i }); // prettier-ignore
  // the cells whose upright sides those faces, the wall over the galleries and the bulkhead cover whole (the piers stand clear of them)
  const covered = [[6, 14, 75], [19, 11, 25], [32, 11, 39], [54, 11, 74], [6, 33, 26], [43, 33, 74], [20, 36, 26], [43, 36, 49], [64, 36, 74], ...[8, 9, 10].map(y => [3, y, 74]), ...[37, 38, 39].flatMap(y => [[3, y, 26], [43, y, 74]])]
    .flatMap(([x0, y, x1]) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y, x0 + i, y]))
    .filter(([x, y]) => !pillars.some(p => p[0] === x && p[1] === y)); // prettier-ignore
  covered.push([75, 8, 75, 22], [75, 26, 75, 39]);
  const at0 = [0, 0, 0],
    room = { room: true, live: true, gain: 3 },
    BR = G.bridge;
  const level = {
    id: "their-ship",
    name: "Their ship",
    w: W,
    h: H,
    geo: { ...G, sick: SICK, closet: CLOSET, gate: GATE, way },
    rects,
    doors,
    doorStyle: "frame",
    pillars,
    nowalk,
    tall: true,
    bareDoors: [23, 24, 25].map(y => [75, y]),
    people,
    market,
    chests: [
      { x: 60.5, y: 2.45, n: "Medicine shelf", items: { stim: 3 } },
      { x: 44.45, y: 3.4, n: "Pump locker", items: { stim: 1, cells: 6 } },
      { x: 28.6, y: 41.4, n: "Somebody's hiding place", items: { stim: 1, cells: 14 } },
    ],
    floorh: FH,
    step: "S",
    ceils: [
      [G.x0, 8, G.x1, 10, G.aisle],
      [G.x0, 37, G.transept[0] - 1, 39, G.aisle],
      [G.transept[1] + 1, 37, G.x1, 39, G.aisle],
      [53, 2, 61, 7, U + 1.6],
      [44, 3, 50, 7, U + 1.3],
      [51, 3, 52, 3, U + 0.8],
      [28, 40, 77, 42, 1.15],
      [75, 23, 75, 25, 1.6],
      [75, 21, 79, 27, 3.2],
      [77, 28, 77, 39, 1.4],
    ],
    holds: [[...SICK, 0], [...CLOSET, 0], ...[23, 24, 25].map(y => [75, y, 0]), [60, 41, 1], [60, 42, 1]],
    props,
    lamps,
    yardWalls: covered,
    yard: {
      hides: true,
      far: 1,
      models: [
        { kit: "naveribs", a: { g: G, broken: [[40, 1, 4], [56, -1, 6]] }, at: at0, ...room }, // prettier-ignore
        { kit: "navefaces", a: { faces }, at: at0, ...room },
        ...Array.from({ length: 8 }, (_, i) => ({ kit: "navedark", a: { faces, from: i ? 8 + i * 8 : 0, to: i < 7 ? 16 + i * 8 : 80 }, at: at0, ...room, bay: i, off: true })), // prettier-ignore
        { kit: "navewall", a: { g: G, y: 11, s: 1, slots: [1, 2, 0, 1, 2, 1, 0, 2] }, at: at0, ...room },
        { kit: "navewall", a: { g: G, y: 37, s: -1, slots: [2, 0, 1, 1, 0, 2, 1, 1] }, at: at0, ...room },
        ...Array.from({ length: 16 }, (_, k) => ({ kit: "navestave", a: { ...G.drum, k }, at: [...G.drum.at, 0], yaw: (k * Math.PI) / 8, ...room })), // prettier-ignore
        { kit: "navecrown", a: { ...G.drum, roof: G.roof }, at: [...G.drum.at, 0], ...room },
        ...[["beamA", 56.5, 18, 16.8, 11.5], ["beamB", 48.5, 30, 16.8, 11]].map(([swing, x, y, z, len]) => ({ kit: "navebeam", a: { len }, at: [x, y, z], ...room, swing })), // prettier-ignore
        ...[[12, 9, "bridge"], [21, 6, "bridgemid"], [27, 9, "bridge"]].map(([y, len, key]) => (
          { kit: "navebridge", a: { len, w: BR.w }, at: [BR.x, y, U], ...room, move: { key, by: [0, 0, -0.4], then: [0, 0, key === "bridge" ? 0.4 - U : -1.5 - U] } })), // prettier-ignore
        { kit: "navefaces", a: { faces: [[12, 1, 26, 32, M, U, 2, 11, 0.5]] }, at: at0, ...room, move: { key: "loose", by: [0, 0, -0.3], then: [0, 0, 0.3 - M] } }, // prettier-ignore
        { kit: "naverails", a: { along: [[26, 32, 12.1, U]] }, at: at0, ...room, move: { key: "loose", by: [0, 0, -0.3], then: [0, 0, 0.3 - M] } }, // prettier-ignore
        {
          kit: "naveleaf",
          a: { w: 3, h: 1.6 },
          at: [75.45, 23, 0],
          ...room,
          move: { key: "gate", by: [0, 0, 0.8], then: [0, 0, 0.8] },
        },
        { kit: "navegrate", a: { w: 1 }, at: [51.02, 3, U], yaw: Math.PI / 2, ...room, move: { key: "duct", by: [-0.06, 0, 0], then: [0, 1.02, 0] } }, // prettier-ignore
        {
          kit: "navegrate",
          a: { w: 2 },
          at: [35, 39.98, 0],
          ...room,
          move: { key: "grate", by: [0, -0.06, 0], then: [-2.05, 0, 0] },
        },
        { kit: "navefloor", a: street, at: at0, ...room },
        { kit: "navelines", a: { lines }, at: at0, ...room },
        { kit: "naverails", a: { along, across }, at: at0, ...room },
        { kit: "navebulk", a: { y0: -16, y1: 16, high: 9.5, half: 7, door: [-1, 2, 1.6], roof: G.roof }, at: [75, G.mid, 0], ...room }, // prettier-ignore
      ],
      lamps: bulbs,
    },
    shafts: [
      [[20.5, 11.2, 17], [24, 27, 0], 0.12, 2.3],
      [[44.5, 11.2, 17], [47, 26, 0], 0.12, 2.3],
      [[52.5, 36.8, 17], [51, 22, 0], 0.1, 2],
      [[68.5, 11.2, 17], [66, 25, 0], 0.12, 2],
    ], // prettier-ignore
    setups: [{ name: "Their ship", foes: [] }],
    spawn: [3.7, 24.5, 0],
    arrive: [3.7, 24.5, 0],
    walls: "ship",
    ceil: G.roof,
    litz: 5,
    air: { fog: 0.55, dens: 0.022, fc: [52, 70, 98], hi: 0.55, hr: 0.7, lc: AMBER },
    amb: 1.1,
    gain: 2.8,
    fog: 0.012,
    warm: 0.35,
    warmHue: [1.42, 0.9, 0.5],
    seed: 9017,
    dress: 0,
    dust: 260,
    noVault: true,
    life: "their-ship",
    passers,
    acoustics: { room: "concrete", floor: "dockG", size: [72, 32], height: 1 },
  };
  const whole = withHangar(level, HX, HY);
  for (const m of whole.yard.models) if (/^hangar|^launch/.test(m.kit)) m.behind = { key: "gate", x: 74.4 }; // (not seen from the hall until its leaf is up)
  addLevel(whole);
})();

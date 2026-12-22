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
  lay(11, 41, 77, 42, 0);
  lay(35, 40, 36, 40, 0); // a loose grating at the back of the transept
  lay(12, 40, 12, 40, 0);
  lay(76, 21, 79, 27, 0);
  lay(77, 28, 77, 40, 0);
  // ---- the hangar: one piece of set, the same one that drifts away with you (content/levels/hangar-part.js) ----
  const hangar = hangarPart(81, 13);
  for (const r of hangar.rects) lay(...r, 0);
  for (const [x0, y0, x1, y1, h] of hangar.heights || []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) FH[y][x] = h;
  const doors = [[56, 7], [45, 6], [75, 23], [75, 24], [75, 25], ...hangar.doors], // prettier-ignore
    [SICK, CLOSET, GATE] = [[56, 7], [45, 6], [75, 24]];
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
  // ---- the light ----
  const lamps = [...hangar.lamps],
    props = [...hangar.props],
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
    lamp(x, y, 13.5, COLD, k * 1.5, 11);
  // the reactor's own: amber, out of its slots, on the floor round it
  for (const [x, y] of [
    [35, 18.6],
    [35, 29.4],
    [29.6, 24],
    [40.4, 24],
  ])
    lamp(x, y, 1.6, AMBER, 2.4, 9, { fl: "reactor", seed: 1 });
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
  // ---- the yard: all of the above in steel ----
  const faces = [
    // [y, which way, x0, x1, z0, z1, floors of cells, seed, how many lit]
    [15, 1, 6, 75, 0, M, 2, 1, 0.5],
    [12, 1, 19, 40, M, U, 2, 2, 0.55],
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
      if (y < 30 || x < 27 || x > 43) bulbs.push({ at: [x, y, z], r: 3, i: 0.8, c: i % 4 === 3 ? COLD : AMBER, bulb: 0.13, size: 0.55 });
  bulbs.push({ at: [30.9, 24, 1.6], r: 5, i: 1, c: AMBER, bulb: 0.05, size: 3 }, { at: [30.9, 24, 4.2], r: 5, i: 1, c: AMBER, bulb: 0.05, size: 3 });
  const at0 = [0, 0, 0],
    room = { room: true, live: true, gain: 3 },
    BR = G.bridge;
  addLevel({
    id: "their-ship",
    name: "Their ship",
    w: W,
    h: H,
    geo: { ...G, sick: SICK, closet: CLOSET, gate: GATE, way: hangar.way },
    rects,
    doors,
    doorStyle: "frame",
    pillars,
    nowalk,
    floorh: FH,
    step: "S",
    ceils: [
      [G.x0, 8, G.x1, 10, G.aisle],
      [G.x0, 37, G.transept[0] - 1, 39, G.aisle],
      [G.transept[1] + 1, 37, G.x1, 39, G.aisle],
      [53, 2, 61, 7, U + 1.6],
      [44, 3, 50, 7, U + 1.3],
      [51, 3, 52, 3, U + 0.8],
      [11, 40, 77, 42, 1.15],
      [75, 21, 79, 27, 3.2],
      [77, 28, 77, 39, 1.4],
      ...(hangar.ceils || [[80, 13, 111, 34, 13]]),
    ],
    holds: [[...SICK, 0], [...CLOSET, 0], ...[23, 24, 25].map(y => [75, y, 0]), ...(hangar.holds || [])],
    grime: hangar.grime,
    glass: hangar.glass,
    view: hangar.view,
    props,
    lamps,
    yard: {
      models: [
        { kit: "naveribs", a: { g: G, broken: [[40, 1, 4], [56, -1, 6]] }, at: at0, ...room }, // prettier-ignore
        { kit: "navefaces", a: { faces }, at: at0, ...room },
        { kit: "navewall", a: { g: G, y: 11, s: 1, slots: [1, 2, 0, 1, 2, 1, 0, 2] }, at: at0, ...room },
        { kit: "navewall", a: { g: G, y: 37, s: -1, slots: [2, 0, 1, 1, 0, 2, 1, 1] }, at: at0, ...room },
        { kit: "navedrum", a: { ...G.drum, roof: G.roof }, at: [...G.drum.at, 0], ...room },
        { kit: "navebridge", a: { len: BR.y1 - BR.y0 + 1, w: BR.w }, at: [BR.x, BR.y0, U], ...room, move: { key: "bridge", by: [0, 0, -0.4], then: [0.6, 0, -U] } }, // prettier-ignore
        { kit: "navelines", a: { lines }, at: at0, ...room },
        { kit: "naverails", a: { along, across }, at: at0, ...room },
        { kit: "navebulk", a: { y0: -16, y1: 16, high: 9.5, half: 7, door: [-1, 2, 0.95], roof: G.roof }, at: [75, G.mid, 0], ...room }, // prettier-ignore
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
    acoustics: { room: "concrete", floor: "dockG", size: [72, 32], height: 1 },
  });
})();

// ===== Level: berth four, the hall where Runner Seven sits, seen on foot =====
// Through the docks' hatch into a dark berth: the landing, a gangway out between her port engine pod and her hull to the yellow
// side hatch, a catwalk along the north wall to the great door. Her nose points east. The pit below is a drop (`nowalk`).
// The walls, rails, fittings and the waking of the lamps are in js/04l-berthfour.js; she herself is content/ships/runner-near.js.
//
// Plan (north up, 50 x 32; x 3..46, y 3..28 open, the roof 9.5 over the pit): # wall, G the great door, L the landing and the
// catwalk (floor 2), = the gangway, H the lock's little room inside her, . the pit (floor 0), s where she sits
//
//   ##################################################
//   #..................................................      y 3
//   #..LLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLLL....G      y 4..5: the north catwalk, its end platform at x 42..44
//   #..LL........................................LLL.G      y 6
//   #..LLLLLLL.......................................G      y 8..20: the landing
//   #..LLLLLLL==========ssssssssssssssssssss.........G      y 13: the gangway; y 14..16 the lock at x 18, the hull south of it
//   ##################################################
(() => {
  const AMBER = [255, 172, 100],
    TEAL = [110, 215, 225],
    COLD = [185, 208, 245],
    W = 50,
    H = 32,
    DECK = 2,
    E = 0,
    S = Math.PI / 2,
    Wd = Math.PI,
    N = -Math.PI / 2;
  const LAND = [3, 8, 9, 20],
    WALKS = [
      [3, 4, 44, 5], // the catwalk
      [3, 6, 4, 7], // joined to the landing
      [42, 6, 44, 6], // the platform by the great door
      [10, 13, 20, 13], // the gangway
    ],
    LOCK = [18, 14, 18, 16]; // the hatch at (18, 14) and the dark little room behind it
  const FH = Array.from({ length: H }, () => Array(W).fill(0));
  for (const [x0, y0, x1, y1] of [LAND, ...WALKS, LOCK])
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) FH[y][x] = DECK;
  const open = (x, y) => x >= 3 && x <= 46 && y >= 3 && y <= 28,
    inLock = (x, y) => x >= LOCK[0] && x <= LOCK[2] && y >= LOCK[1] && y <= LOCK[3],
    deck = (x, y) => open(x, y) && FH[y][x] === DECK;
  const nowalk = [],
    props = [],
    lamps = [],
    fx = [],
    tiles = { b4w: [], b4r: [] },
    faces = { j: [], y: [], b4k: [] };
  const put = (m, x, y, fa = 0, z = 0) => props.push([m, x, y, fa, z]);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (open(x, y) && !deck(x, y)) nowalk.push([x, y]);
      if (!deck(x, y)) continue;
      // the sides of everything you walk on, down into the pit
      (inLock(x, y) ? faces.b4k : x <= 9 && y >= 8 && y <= 20 ? faces.y : faces.j).push([x, y]);
    }
  // ---- the walls: a rib every five cells north and south, the great door east, the hatch and the cabin's wall west ----
  for (let x = 2; x <= 47; x++) for (const y of [2, 29]) tiles[x % 5 === 0 ? "b4r" : "b4w"].push([x, y]);
  for (let y = 3; y <= 28; y++) {
    if (y >= 8 && y <= 20) tiles["b4W" + y] = [[2, y]];
    else tiles[y % 6 === 4 ? "b4r" : "b4w"].push([2, y]);
    if (y >= 5 && y <= 26) tiles["b4D" + y] = [[47, y]];
    else tiles.b4w.push([47, y]);
  }
  // ---- the hand chains: along every edge of the decks over the pit (not where she is) ----
  const runs = { v: {}, h: {} },
    T = 1 / 32;
  for (let y = 3; y <= 28; y++)
    for (let x = 3; x <= 46; x++) {
      if (!deck(x, y) || inLock(x, y)) continue;
      for (const [dx, dy, d] of [
        [1, 0, "E"],
        [-1, 0, "W"],
        [0, 1, "S"],
        [0, -1, "N"],
      ]) {
        if (!open(x + dx, y + dy) || deck(x + dx, y + dy)) continue;
        const k = d + "," + (dx ? x : y);
        ((dx ? runs.v : runs.h)[k] ||= []).push(dx ? y : x);
      }
    }
  for (const ax of ["v", "h"])
    for (const [k, list] of Object.entries(runs[ax])) {
      const [d, l] = k.split(","),
        line = +l;
      list.sort((a, b) => a - b);
      for (let i = 0; i < list.length; ) {
        let n = 1;
        while (n < 4 && list[i + n] === list[i] + n) n++;
        const mid = list[i] + n / 2,
          at = d === "E" || d === "S" ? line + 1 - T : line + T;
        put("b4Chain" + n, ax === "v" ? at : mid, ax === "v" ? mid : at, { E, W: Wd, S, N }[d]);
        i += n;
      }
    }
  // ---- the light ----
  // always on: the lamp over the docks' hatch, the cold marker lights along the pit floor and the foot of the great door
  const lamp = (x, y, z, c, i, r, more) => lamps.push({ x, y, z, r, i, c, hang: true, cone: false, ...more });
  put("hoodLamp", 3.06, 14, E, 1.12);
  lamp(3.9, 14, 1.15, AMBER, 1.5, 3.8);
  for (let y = 6.5; y <= 26; y += 3) {
    put("b4Mark", 46.55, y, 0);
    lamp(46.2, y, 0.25, TEAL, 0.5, 2.6);
  }
  for (let x = 8.5; x <= 40; x += 4.5) {
    put("b4Mark", x, 26.6, 0);
    lamp(x, 26.6, 0.2, TEAL, 0.45, 1.6);
  }
  // the six that wake, stern to nose (z is over the floor under them: the pit's)
  const wake = (n, x, y, z, c, i, r, more) => lamp(x, y, z, c, i, r, { fl: "b4wake", seed: n, ...more });
  wake(1, 10.4, 16.8, 5.4, COLD, 2.0, 9, { cone: true }); // behind her tail: her fin and pods get a lit edge
  wake(2, 17.6, 13.5, 1.1, AMBER, 2.2, 5); // by the hatch: the yellow frame glows (over the gangway's floor)
  wake(3, 24.5, 20, 0.5, AMBER, 2.2, 6.5); // low under her belly
  wake(4, 27, 9, 5.5, AMBER, 2.2, 10, { cone: true }); // the north side, over the wing
  wake(5, 32, 24.5, 5.5, COLD, 1.7, 8.5, { cone: true }); // the south side
  wake(6, 41, 16.5, 6, COLD, 2.6, 9.5, { cone: true }); // the nose: the canopy, and a pool on the great door and its 4
  put("b4Fitting", 10.4, 16.8, E, 5.4);
  put("b4Fitting", 27, 9, E, 5.5);
  put("b4Fitting", 32, 24.5, E, 5.5);
  put("b4Fitting", 41, 16.5, S, 6);
  put("b4Floodlamp", 24.5, 20.3, 0);
  // ---- she rests: two cradle arms under her belly, a clamp either side of her tail ----
  for (const x of [17, 30.5]) (put("b4Cradle", x, 15.6, 0), put("b4Cradle", x, 17.4, Wd));
  put("b4Clamp", 14.2, 13.95, 0);
  put("b4Clamp", 14.2, 19.05, Wd);
  // ---- what stands about in the pit ----
  for (const [m, x, y, a] of [
    ["b4Hose", 21.5, 20.8, 0.4],
    ["b4Hose", 16.4, 11.2, 2.2],
    ["trolley", 27, 21.5, 0.3],
    ["dockDrum", 29, 21.3, 1.1],
    ["dockDrum", 29.6, 22.1, 0.2],
    ["dockDrum", 13, 22.6, 0],
    ["cargoBox", 34.5, 22.5, 0],
    ["cargoBox", 35.2, 22.6, 0.2],
    ["crateStack", 12.3, 9, 0.2],
    ["scrapHeap", 39, 25, 0.5],
    ["tarp", 8, 24, 0.3],
    ["crateDump", 33, 7.5, 0],
    ["dockDrum", 45, 4, 0.6],
    ["dockPool", 25.5, 22, 0.2],
    ["dockPool", 19.5, 10.5, -0.4],
  ])
    put(m, x, y, a);
  fx.push(
    { k: "drip", x: 25.5, y: 22, z: 3, every: [2, 4] },
    { k: "steam", x: 37, y: 20, z: 0.1, dir: [-0.3, -0.1, 0.1], rate: 2, speed: 0.25, haze: 0.7 },
  );
  // ---- the hall's frames: girders under the roof every five cells, pipes and trays along the ribs, two chain hoists ----
  for (let x = 10; x <= 45; x += 5) for (let y = 5; y <= 25; y += 4) put("girder4", x, y + 2, 0, 8.6);
  for (let x = 3.5; x < 46; x++) {
    if (x % 9 > 6.4) continue; // the runs break off
    put("pipeRun", x, 3.07, S, 4.6);
    if (x % 7 < 4) put("pipeRun", x, 3.07, S, 4.9);
    if (x % 11 > 3) put("pipeRun", x, 28.93, N, 3.9);
  }
  for (const [x, z] of [
    [12.5, 5.6],
    [26.5, 5.2],
    [38.5, 6],
  ])
    put("cableHang", x, 3.1, S, z);
  put("b4Hoist", 14.5, 17.5, 0, 5.4); // one over her tail
  put("b4Hoist", 34.5, 9.5, 0, 5.4);
  put("b4Post", 43.6, 6.55, N);
  addLevel({
    id: "berth-four",
    name: "Berth four",
    w: W,
    h: H,
    rects: [[3, 3, 46, 28]],
    doors: [[18, 14]],
    bareDoors: [[18, 14]], // her side hatch: the ship draws it, the engine only holds you out
    doorStyle: "frame",
    holds: [[18, 14, 0]],
    tiles,
    faces,
    nowalk,
    props,
    lamps,
    floorh: FH,
    setups: [{ name: "Berth four", foes: [] }],
    spawn: [3.7, 14, 0],
    arrive: [3.7, 14, 0],
    exits: [{ x: 2.5, y: 14, to: "docks", n: "The docks", verb: "go back up" }],
    reads: [
      { x: 43.6, y: 6.5, ask: "Read the plate", note: "Berth four. Door opens from the ship. One ship, one door, no waiting." },
    ],
    nearShips: [{ ship: "runner", x: 24.7, y: 16.5, z: 3.1, a: 0 }], // she stands here (z over the pit floor), nose east
    noVault: true,
    walls: "well",
    ceil: 9.5,
    ceilTex: "well",
    air: { fog: 0, dens: 0.07, fc: [18, 24, 40], hi: 0.3, hr: 0.45, lc: COLD },
    amb: 2.0,
    gain: 3,
    litz: 9,
    fog: 0.028,
    warm: 0.45,
    warmHue: [1.42, 0.9, 0.5],
    seed: 4404,
    dress: 0,
    dust: 90,
    fx,
    acoustics: {
      room: "concrete",
      floor: "dockG",
      size: [40, 24],
      height: 1,
      zones: [
        { r: [3, 4, 44, 5], room: "concrete", floor: "dockM", size: [44, 26], height: 1 },
        { r: [10, 13, 20, 13], room: "concrete", floor: "dockM", size: [44, 26], height: 1 },
        { r: [LAND[0], LAND[1], LAND[2], LAND[3]], room: "concrete", floor: "dockG", size: [44, 26], height: 1 },
      ],
    },
  });
})();

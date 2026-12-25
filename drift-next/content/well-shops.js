// ===== the Well's shops you walk into, and the passage to the bar. Built with the hall (content/well.js calls these); metres =====
// Each gets W: { room(name, bounds, amb), up(room, y), rooms, movers, doors, portals, plaza, top, pawn } and builds on its own floor.
const SHOP_SHUT = {
  shutter: "a rolled shutter down to the counter",
  mesh: "a grille, dark behind it",
  burnt: "burnt out, boarded",
};
// a rack of goods along a wall: four boards between two posts, things on them. cols: the colours, o.tall: all of one height, o.gap 0..1 how empty
function goodsRack(put, a, b, seed, cols, o = {}) {
  const deep = o.deep || 0.38,
    from = o.from || 0.02;
  for (const q of [a, b - 0.05]) put(q, 0, from, q + 0.05, 1.98, from + deep, [0.27, 0.29, 0.36], { wear: 1 });
  for (const h of o.boards || [0.12, 0.62, 1.12, 1.6]) {
    put(a + 0.05, h, from + 0.004, b - 0.05, h + 0.03, from + deep - 0.004, [0.36, 0.25, 0.17], { solid: false, wear: 1 });
    for (let q = a + 0.09, i = 0; q < b - 0.2; i++) {
      const k = hash(seed + i * 3.1 + h * 5),
        w = o.tall ? 0.1 : 0.09 + 0.2 * k,
        t = o.tall ? 0.14 : 0.1 + 0.24 * hash(seed * 2 + i * 1.7 + h),
        c = cols[Math.floor(hash(seed + i * 5.7 + h * 3) * (cols.length - 0.01))];
      if (hash(seed + i * 2.2 + h) > (o.gap ?? 0.22)) {
        put(q, h + 0.03, from + 0.05, Math.min(q + w, b - 0.08), h + 0.03 + t, from + 0.2 + 0.1 * k, c, {
          solid: false,
          wear: 0.8,
          kind: o.cloth ? "cloth" : "steel",
        });
        if (o.tall)
          put(
            q + 0.004,
            h + 0.07,
            from + 0.2 + 0.1 * k,
            q + w - 0.004,
            h + 0.12,
            from + 0.202 + 0.1 * k,
            c.map(v => 0.25 + v * 0.7),
            SOFT,
          ); // its paper band
      }
      q += w + 0.025 + 0.05 * hash(i * 9 + seed);
    }
  }
}
// a lamp on a cable, its light at height y
function shopLamp(r, x, z, y, h, o = {}) {
  r.box(x - 0.007, y + 0.12, z - 0.007, x + 0.007, h, z + 0.007, BLACK, SOFT);
  r.box(x - 0.17, y + 0.035, z - 0.17, x + 0.17, y + 0.12, z + 0.17, [0.24, 0.28, 0.3], { solid: false, wear: 1 });
  const face = r.box(
    x - 0.1,
    y,
    z - 0.1,
    x + 0.1,
    y + 0.034,
    z + 0.1,
    o.c.map(v => 0.5 + v * 0.5),
    { glow: 0.42, solid: false },
  );
  return r.lamp(x, y - 0.04, z, { power: 6, reach: 6.5, cone: 162, fill: 0.4, ...o, face });
}
// Hesk's store on the deck, behind the south wall: x 46.8..53.2, z 18.1..23, floor at `y`. Cold teal light, tins behind wire
const STORE = { x0: 46.8, x1: 53.2, z0: 18.1, z1: 23, door: [48.3, 49.5], window: [50, 51.8], count: [49.9, 20.75] };
function* wellStore(W, y) {
  const S = STORE,
    room = W.room("store", [S.x0 - 0.2, S.z0 - 0.35, S.x1 + 0.2, S.z1 + 0.2, y - 0.5, y + 3], [0.045, 0.06, 0.068]),
    r = W.up(room, y),
    TEAL = [0.5, 0.88, 0.95],
    WALL = [0.27, 0.33, 0.35],
    TINS = [
      [0.42, 0.4, 0.36],
      [0.2, 0.36, 0.38],
      [0.5, 0.31, 0.18],
      [0.36, 0.38, 0.42],
    ],
    h = 2.6;
  room.haze = 0.008;
  deckAndRoof(r, S.x0, S.z0, S.x1, S.z1, h, { worn: 0.9, c: [0.23, 0.25, 0.28], gone: [[52, 22]] });
  const n = hullWall(
      r,
      "N",
      S.z0,
      S.x0,
      S.x1,
      h,
      [
        [...S.door, 2.3],
        [...S.window, 2.3, 0.95],
      ],
      { c: WALL, worn: 0.4, top: 2.4 },
    ),
    s = hullWall(r, "S", S.z1, S.x0, S.x1, h, [], { c: WALL, worn: 0.3, plain: [[S.x0, S.x1]] }),
    w = hullWall(r, "W", S.x0, S.z0, S.z1, h, [], { c: WALL, worn: 0.4, plain: [[20, 23]] }),
    e = hullWall(r, "E", S.x1, S.z0, S.z1, h, [], { c: WALL, worn: 0.3, plain: [[18.1, 23]] });
  yield;
  void n;
  // racks: along the south wall, one across the room, and the counted ones behind wire in the east
  goodsRack(s, 48.6, 50.4, 1.3, TINS, { from: 0.06, tall: true, gap: 0.12 });
  goodsRack(s, 50.45, 52.2, 7.7, TINS, { from: 0.06 });
  goodsRack(w, 20.4, 22.2, 4.1, TINS, { from: 0.06, gap: 0.4 });
  yield;
  goodsRack(e, 19.0, 20.8, 2.9, TINS, { from: 0.06, tall: true, gap: 0.05 });
  goodsRack(e, 20.85, 22.6, 5.5, TINS, { from: 0.06, tall: true, gap: 0.05 });
  for (let z = 18.9; z < 22.75; z += 0.11) e(z, 0.05, 0.62, z + 0.012, 2.1, 0.632, [0.4, 0.42, 0.45], { wear: 1 });
  for (const v of [0.04, 0.7, 1.4, 2.08]) e(18.86, v, 0.6, 22.8, v + 0.03, 0.65, [0.3, 0.32, 0.36], { wear: 1, solid: false });
  for (const z of [18.84, 20.8, 22.78]) e(z, 0, 0.58, z + 0.06, 2.14, 0.66, [0.27, 0.29, 0.36], { wear: 1 });
  e(20.74, 0.98, 0.65, 20.92, 1.2, 0.72, [0.6, 0.46, 0.2], { solid: false, wear: 1 }); // its lock
  yield;
  // her counter: a plank on two drums, tins on it (the ones she moves are things of their own: well-life.js)
  const [cx, cz] = S.count;
  r.box(cx - 1, 0.86, cz - 0.3, cx + 1, 0.92, cz + 0.3, [0.42, 0.3, 0.2], { wear: 1 });
  for (const x of [cx - 0.7, cx + 0.7])
    (disc((...q) => r.box(...q), x, cz, 0.24, 0, 0.86, [0.22, 0.32, 0.34], { rim: 0.4, wear: 1 }),
      disc((...q) => r.box(...q), x, cz, 0.25, 0.4, 0.44, 15, SOFT));
  for (const [x, z, k] of [
    [cx + 0.72, cz - 0.12, 0],
    [cx + 0.6, cz + 0.02, 1],
    [cx + 0.84, cz + 0.04, 2],
  ])
    r.box(x - 0.045, 0.92, z - 0.045, x + 0.045, 1.06, z + 0.045, TINS[k], SOFT);
  r.box(cx + 0.66, 1.06, cz - 0.12, cx + 0.75, 1.2, cz - 0.03, TINS[3], SOFT);
  // the water tank on its frame, jugs, stock by the door, a board with today's rations: strokes, no words
  disc((...q) => r.box(...q), 47.5, 19.1, 0.42, 0.42, 1.7, [0.24, 0.36, 0.38], { rim: 0.4, wear: 1 });
  for (const v of [0.6, 1.4]) disc((...q) => r.box(...q), 47.5, 19.1, 0.432, v, v + 0.05, 15, SOFT);
  for (const a of [-0.3, 0.24])
    for (const b of [-0.3, 0.24]) r.box(47.5 + a, 0, 19.1 + b, 47.56 + a, 0.42, 19.16 + b, 15, { wear: 1 });
  r.box(47.47, 0.55, 19.52, 47.53, 0.61, 19.6, 13, SOFT);
  modelAt(room, "bucket", 47.5, y, 19.72, "N", { scale: 0.8 });
  modelAt(room, "crateStack", 52.2, y, 18.5, "N", { scale: 0.9 });
  modelAt(room, "crateDump", 47.3, y, 22.7, "S", { scale: 0.7 });
  paperSheet(w, 20.05, 1.5, 0.3, 0.42, 31, { d: 0.05 });
  s(46.95, 1.1, 0.06, 48.3, 1.95, 0.09, [0.13, 0.15, 0.16], { solid: false, wear: 1 });
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 7 * hash(i * 3.3) + 1; j++)
      s(47.1 + j * 0.13, 1.78 - i * 0.14, 0.09, 47.12 + j * 0.13, 1.87 - i * 0.14, 0.093, [0.66, 0.66, 0.6], {
        solid: false,
        rim: 0,
      });
  yield;
  shopLamp(r, cx, cz - 0.28, 1.86, h, { c: [0.62, 0.86, 0.9], power: 2.8, fill: 0.7 });
  shopLamp(r, 48.4, 19.7, 1.95, h, { c: TEAL, power: 4.5, fail: "stutter", failing: 0.4 });
  const face = e(20.7, 2.2, 0.2, 20.9, 2.28, 0.34, [1, 0.8, 0.55], { glow: 0.35, solid: false });
  r.lamp(S.x1 - 0.27, 2.16, 20.8, { c: [1, 0.66, 0.36], power: 3, reach: 3.6, fill: 0.4, face });
  e(20.78, 2.28, 0.26, 20.82, h, 0.28, BLACK, SOFT);
  pipe(r, [S.x0, 2.42, 22.8], [S.x1, 2.42, 22.8], 0.06, [0.33, 0.24, 0.2], { joints: 2.6 });
  // the way in: a sill, strips of clear rubber pushed to one side
  shopSill(W.top, y, S.door, S.window, S.z0 - 0.4, S.z0);
  for (let i = 0; i < 3; i++)
    r.box(48.32 + i * 0.09, 0.2 + 0.1 * hash(i), 17.86 + i * 0.012, 48.4 + i * 0.09, 2.3, 17.866 + i * 0.012, [0.3, 0.4, 0.4], {
      kind: "rubber",
      solid: false,
    });
  shopLink(W, W.top, room, [S.door[0], y, S.z0 - 0.45, S.window[1], y + 2.3, S.z0 + 0.05]);
}
// the floor and the sill between a hall's wall and a shop's own: z0..z1
function shopSill(r, y, door, win, z0, z1) {
  r.box(door[0], y - 0.05, z0, door[1], y + 0.003, z1, 15, { kind: "deck" });
  r.box(win[0], y + 0.9, z0 - 0.06, win[1], y + 0.953, z1 + 0.06, [0.42, 0.3, 0.2], { wear: 1 });
}
function shopLink(W, hall, room, box) {
  W.portals.push({ rooms: [hall, room], box });
  hall.sees.push(room);
  room.sees.push(hall);
}
// the pawn shop on the plaza, behind the north wall: x 8.8..15, z -10.9..-6.2, floor at 0. Yellow light, a cage across it with a hatch
const PAWN = { x0: 8.8, x1: 15, z0: -10.9, z1: -6.2, door: [10.5, 11.7], window: [12.2, 13.9], cage: -8.6, hatch: 11.7, high: 2.78, up: -9.98 };
function* wellPawn(W) {
  const S = PAWN,
    r = W.pawn,
    YEL = [1, 0.8, 0.4],
    WALL = [0.34, 0.27, 0.2],
    ODD = [
      [0.45, 0.2, 0.16],
      [0.5, 0.42, 0.24],
      [0.27, 0.29, 0.36],
      [0.2, 0.32, 0.33],
      [0.5, 0.36, 0.2],
    ],
    h = 2.55;
  r.haze = 0.009;
  // your side is low; behind the cage the roof is a little higher, and at the back it is gone: there the shop goes up into the dark
  // (`pawnup` over his back room: content/grand/tamo.js builds what hangs in it)
  const floor = { worn: 0.95, c: [0.26, 0.22, 0.19], roof: [0.19, 0.15, 0.13] };
  deckAndRoof(r, S.x0, S.cage, S.x1, S.z1, h, { ...floor, hang: [[14.4, -7]] });
  deckAndRoof(r, S.x0, S.up, S.x1, S.cage, S.high, floor);
  r.box(S.x0, -0.3, S.z0, S.x1, -0.012, S.up, 0, { wear: 0.2 });
  for (let i = 0; i < 5; i++) r.box(S.x0 + i * 1.24 + 0.012, -0.05, S.z0 + 0.012, S.x0 + (i + 1) * 1.24 - 0.012, 0, S.up - 0.012, floor.c.map(v => v * (0.88 + 0.2 * hash(i * 3.7))), { kind: "deck", wear: 0.95 });
  r.box(S.x0, h - 0.12, S.cage - 0.09, S.x1, S.high + 0.02, S.cage, [0.27, 0.22, 0.2], { wear: 1 });
  r.box(S.x0, S.high - 0.1, S.up - 0.02, S.x1, S.high + 0.24, S.up + 0.07, [0.34, 0.26, 0.2], { wear: 1 });
  for (const [a, b] of [[S.x0 - 0.2, S.x0], [S.x1, S.x1 + 0.2]]) r.box(a, h - 0.02, S.z0, b, S.high + 0.3, S.cage, [0.17, 0.14, 0.13], { wear: 0.8 });
  hullWall(
    r,
    "S",
    S.z1,
    S.x0,
    S.x1,
    h,
    [
      [...S.door, 2.3],
      [...S.window, 2.3, 0.95],
    ],
    { c: WALL, worn: 0.4, top: 2.38 },
  );
  const n = hullWall(r, "N", S.z0, S.x0, S.x1, h, [[...PBACK.door, 2.05]], { c: WALL, worn: 0.3, plain: [[S.x0, S.x1]] }),
    w = hullWall(r, "W", S.x0, S.z0, S.z1, h, [], { c: WALL, worn: 0.45, plain: [[-10.9, -8.7]] }),
    e = hullWall(r, "E", S.x1, S.z0, S.z1, h, [], { c: WALL, worn: 0.4, plain: [[-8.5, -6.3]] });
  yield;
  goodsRack(n, 9.0, 10.9, 3.7, ODD, { from: 0.06, gap: 0.3 });
  goodsRack(e, -10.6, -9.6, 8.1, ODD, { from: 0.06, gap: 0.25 });
  goodsRack(e, -8.3, -6.6, 6.6, ODD, { from: 0.06, cloth: true, gap: 0.35 });
  // tags on strings from the shelves' things
  for (let i = 0; i < 7; i++) {
    const x = 9.15 + i * 0.26;
    n(x, 1.02 + 0.03 * hash(i), 0.43, x + 0.045, 1.137, 0.44, [0.62, 0.55, 0.4], { solid: false, kind: "cloth", rim: 0 });
  }
  yield;
  // the rack of guns nobody came back for, on the wall between the shelves: five long shapes on hooks
  n(11.05, 0.95, 0.06, 12.55, 2.02, 0.09, [0.2, 0.16, 0.14], { solid: false, wear: 1 });
  for (let i = 0; i < 5; i++) {
    const v = 1.86 - i * 0.2,
      a = 11.18 + 0.1 * hash(i * 3.3),
      l = i === 3 ? 0 : 0.6 + 0.5 * hash(i * 1.9);
    for (const q of [11.3, 11.62]) n(q, v - 0.05, 0.09, q + 0.02, v - 0.03, 0.16, 13, SOFT);
    if (!l) continue; // (one is gone)
    n(a, v - 0.03, 0.1, a + l, v + 0.03, 0.15, [0.3, 0.31, 0.36], { solid: false, wear: 1 });
    n(a + 0.06, v - 0.13, 0.105, a + 0.13, v - 0.03, 0.145, [0.4, 0.26, 0.16], { solid: false, wear: 1 });
    n(a + l * 0.45, v + 0.03, 0.11, a + l * 0.45 + 0.12, v + 0.06, 0.14, 15, SOFT);
  }
  // the cage: a counter across the room, wire over it, the hatch in the middle; at the east end the flap stands open
  const c = S.cage,
    x1 = 13.9;
  r.box(S.x0, 0, c - 0.02, x1, 0.92, c + 0.06, [0.33, 0.24, 0.18], { wear: 1 });
  r.box(S.x0, 0.92, c - 0.34, x1, 0.98, c + 0.22, [0.46, 0.32, 0.2], { wear: 1 });
  for (let i = 0; i < 5; i++)
    r.box(S.x0 + 0.12 + i, 0.14, c + 0.06, S.x0 + 0.98 + i, 0.84, c + 0.075, i === 2 ? [0.26, 0.28, 0.26] : [0.4, 0.28, 0.19], {
      solid: false,
      wear: 1,
    });
  for (const [a, b] of [
    [S.x0, S.hatch - 0.72],
    [S.hatch + 0.72, x1],
  ]) {
    for (let x = a + 0.05; x < b; x += 0.1)
      r.box(x - 0.006, 0.98, c + 0.03, x + 0.006, 2.36, c + 0.042, [0.27, 0.23, 0.19], { solid: false, wear: 1, rim: 0.3 });
    for (const v of [1.25, 1.6, 1.98])
      r.box(a, v, c + 0.026, b, v + 0.014, c + 0.046, [0.27, 0.23, 0.19], { solid: false, wear: 1, rim: 0.3 });
  }
  for (const x of [S.hatch - 0.72, S.hatch + 0.67]) r.box(x, 0.98, c, x + 0.05, 2.36, c + 0.07, [0.27, 0.27, 0.3], { wear: 1 });
  r.box(S.x0, 2.36, c - 0.01, x1, 2.44, c + 0.08, [0.27, 0.27, 0.3], { wear: 1, solid: false });
  r.box(x1, 0, c - 0.06, x1 + 0.08, h - 0.04, c + 0.1, [0.3, 0.28, 0.3], { wear: 1 });
  r.box(x1 + 0.02, 0.88, c - 0.95, x1 + 0.07, 0.93, c - 0.06, [0.46, 0.32, 0.2], { wear: 1, solid: false }); // the flap, folded back
  yield;
  // your side: what nobody came back for
  modelAt(r, "crateStack", 9.4, 0, -6.75, "S", { scale: 0.95 });
  modelAt(r, "packCrate", 9.1, 0, -10.4, "W");
  modelAt(r, "bin", 9.15, 0, -8.15, "W");
  // a suit on a stand by the window: an empty hull suit, its tag on it
  r.box(14.0, 0, -6.95, 14.4, 0.05, -6.55, 15, { wear: 1 });
  r.box(14.18, 0.05, -6.77, 14.22, 1.5, -6.73, 15, { wear: 1 });
  for (const [a, b, q, d, k, f, col] of [
    [13.98, 0.88, -6.88, 14.42, 1.48, -6.62, [0.44, 0.4, 0.32]],
    [13.86, 0.84, -6.82, 13.97, 1.42, -6.68, [0.4, 0.36, 0.29]],
    [14.43, 0.84, -6.82, 14.54, 1.42, -6.68, [0.4, 0.36, 0.29]],
    [14.0, 0.2, -6.85, 14.18, 0.87, -6.66, [0.4, 0.36, 0.29]],
    [14.22, 0.2, -6.85, 14.4, 0.87, -6.66, [0.38, 0.34, 0.28]],
    [14.07, 1.5, -6.88, 14.33, 1.78, -6.62, [0.46, 0.42, 0.34]],
  ])
    r.box(a, b, q, d, k, f, col, { kind: "cloth", wear: 1 });
  r.box(14.1, 1.57, -6.9, 14.3, 1.7, -6.881, [0.06, 0.08, 0.1], { kind: "rubber", solid: false });
  r.box(14.0, 1.12, -6.9, 14.42, 1.17, -6.881, [0.55, 0.26, 0.13], SOFT);
  // goods on cords over your head
  for (let i = 0; i < 5; i++) {
    const x = 12.3 + i * 0.36,
      l = 0.3 + 0.3 * hash(i * 2.7);
    r.box(x, h - l, -7.5, x + 0.008, h - 0.03, -7.492, BLACK, SOFT);
    r.box(x - 0.06, h - l - 0.16, -7.56, x + 0.07, h - l, -7.44, ODD[i], { solid: false, wear: 1 });
  }
  // (rows, from the door inwards: they come on one after the other when somebody new walks in)
  const l1 = shopLamp(r, S.hatch, c + 0.45, 2.14, h, { c: YEL, power: 6, fill: 0.5 }),
    l2 = shopLamp(r, S.hatch + 0.1, c - 0.62, 2.12, S.high, { c: YEL, power: 5, fill: 0.5 }),
    l0 = shopLamp(r, 13.4, -6.9, 1.98, h, { c: [1, 0.66, 0.3], power: 3.6, fail: "dip", failing: 0.4 });
  r.rows = [[l0], [l1], [l2]];
  // behind the head of the cage, looking up at the rail and what goes by on it
  for (const x of [10.2, 13.2]) {
    r.box(x - 0.2, 2.6, c - 0.42, x + 0.2, 2.7, c - 0.3, [0.26, 0.24, 0.24], { solid: false, wear: 1 });
    r.box(x - 0.01, 2.69, c - 0.37, x + 0.01, S.high, c - 0.35, BLACK, SOFT);
    r.rows[2].push(r.lamp(x, 2.62, c - 0.46, { c: YEL, dir: [0, -0.45, -1], power: 3.4, reach: 4.2, cone: 165, fill: 0.35, shadow: false, face: r.box(x - 0.18, 2.61, c - 0.435, x + 0.18, 2.69, c - 0.42, [1, 0.9, 0.66], { glow: 0.45, solid: false }) }));
  }
  pipe(r, [S.x0, 2.3, -6.4], [S.x1, 2.3, -6.4], 0.05, [0.36, 0.26, 0.2], { joints: 2.2 });
  void w;
  yield;
  if (typeof tamoTower === "function") yield* tamoTower(W);
  shopSill(W.plaza, 0, S.door, S.window, S.z1, S.z1 + 0.4);
  shopLink(W, W.plaza, r, [S.door[0], 0, S.z1 - 0.05, S.window[1], 2.3, S.z1 + 0.45]);
}
// the front of a shop that is shut, `put` its wall, a..b its mouth. why: SHOP_SHUT
function shopShut(put, a, b, why, seed) {
  const m = (a + b) / 2;
  if (why === "burnt") {
    put(a, 0.98, -0.3, b, 2.35, -0.22, [0.05, 0.045, 0.045], { rim: 0 });
    for (const [q, v, t] of [
      [m, 1.25, 0.05],
      [m - 0.1, 1.62, -0.07],
      [m + 0.06, 1.98, 0.04],
    ])
      put(q - (b - a) / 2 - 0.1, v - 0.09, 0.125, q + (b - a) / 2 + 0.05, v + 0.09, 0.15, [0.34, 0.24, 0.16], {
        solid: false,
        wear: 1,
        turn: spin(put, t),
      });
    for (let i = 0; i < 7; i++)
      put(a + i * 0.45, 2.56, 0.004, a + i * 0.45 + 0.3, 2.62 + 0.4 * hash(seed + i), 0.03, [0.07, 0.06, 0.06], {
        solid: false,
        rim: 0,
      }); // soot up the wall
    return;
  }
  const mesh = why === "mesh";
  put(a, 0.98, -0.2, b, 2.35, -0.12, mesh ? [0.05, 0.05, 0.06] : [0.12, 0.11, 0.12], { rim: 0 });
  if (mesh) {
    for (let q = a + 0.08; q < b; q += 0.12) put(q, 0.99, -0.06, q + 0.018, 2.35, -0.045, [0.38, 0.34, 0.32], SOFT);
    for (const v of [1.3, 1.65, 2.0]) put(a, v, -0.07, b, v + 0.03, -0.04, [0.32, 0.29, 0.28], SOFT);
  } else
    for (let v = 0.99, i = 0; v < 2.33; v += 0.112, i++)
      put(a, v, -0.1, b, v + 0.1, -0.05 + 0.012 * (hash(seed + i) > 0.8), i === 4 ? [0.42, 0.24, 0.15] : [0.36, 0.33, 0.34], {
        solid: false,
        wear: 1,
      });
  // a bar across it and its lock
  put(a - 0.05, 1.42, 0.0, b + 0.05, 1.49, 0.05, [0.3, 0.28, 0.3], { solid: false, wear: 1 });
  put(m - 0.07, 1.28, 0.02, m + 0.07, 1.45, 0.09, [0.55, 0.42, 0.2], { solid: false, wear: 1 });
}
// the passage from the big door to the bar's porch: west from the door, south along the back of the wall, west again to the stair door
function* wellLane(W, holes) {
  W.rooms.porch = null; // (its place in the list: before the passage, whose bounds go over it)
  const lane = W.room("lane", [1, -0.2, 5.8, 14.2, -0.5, 3.3], [0.05, 0.04, 0.05]),
    h = 2.85,
    RUSTY = [0.34, 0.25, 0.2],
    deck = { worn: 0.95, c: [0.24, 0.21, 0.22], roof: [0.15, 0.13, 0.15] };
  lane.haze = 0.012;
  deckAndRoof(lane, 3.9, 0, 5.68, 14, h, { ...deck, hang: [[4.4, 8]] });
  deckAndRoof(lane, 1.2, 12, 3.9, 14, h, deck);
  yield;
  const e = hullWall(lane, "E", 5.68, 0, 14, h, holes, { c: RUSTY, worn: 0.5, core: 0.12 }),
    w = hullWall(lane, "W", 3.9, 0, 11.96, h, [], { c: RUSTY, worn: 0.5 });
  hullWall(lane, "N", 0, 3.9, 5.68, h, [], { c: RUSTY, worn: 0.4 });
  yield;
  const s = hullWall(lane, "S", 14, 1.2, 5.68, h, [], { c: RUSTY, worn: 0.5 });
  hullWall(lane, "W", 1.2, 12, 14, h, [], { c: RUSTY, worn: 0.5 });
  const n = hullWall(lane, "N", 12, 1.2, 3.896, h - 0.002, [[1.46, 2.74, 2.17]], { c: [0.36, 0.3, 0.27], worn: 0.3 });
  pipe(lane, [4.06, 2.5, 0.1], [4.06, 2.5, 12], 0.09, RUSTY, { joints: 2.4 });
  pipe(lane, [4.02, 2.28, 0.1], [4.02, 2.28, 12], 0.05, [0.18, 0.3, 0.31], { joints: 3.1 });
  wallLamp(w, 3.0, 1.9, { size: 1.4, c: [1, 0.58, 0.26], power: 4, reach: 6, fill: 0.35, fail: "dip", failing: 0.3 });
  wallLamp(w, 9.2, 1.9, { size: 1.4, c: [1, 0.5, 0.2], power: 3.6, reach: 6, fill: 0.35 });
  wallLamp(n, 3.2, 1.9, { size: 1.3, c: [1, 0.62, 0.3], power: 3, reach: 4.5, fill: 0.35 });
  streaks(w, 6.2, 2.1, 0.7, 1.3, 0.05);
  modelAt(lane, "trashPile", 5.3, 0, 6.3, "E", { solid: false, scale: 0.7 });
  modelAt(lane, "crateStack", 5.1, 0, 13.75, "S", { scale: 0.8 });
  floorPatch(lane, 4.2, 9.6, 5.2, 10.6);
  hoseCase(e, 10.6, 1.2);
  void s;
  const porch = (W.rooms.porch = barPorch(W.movers, W.doors, { lane }));
  W.portals.push({ rooms: [lane, porch], box: [1.6, 0, 11.6, 2.6, 2.05, 12], door: W.doors.stair });
  lane.sees.push(porch, W.plaza);
  porch.sees.push(lane);
  W.plaza.sees.push(lane);
  return lane;
}
// ===== buying and selling in the two shops: what lies on the counter, what each keeper pays and says (the hands: js/38-gear.js) =====
// wares: [thing, x, y, z, yaw] on the counter. takes(id): do they want it. pays: which part of its worth. yours: where your thing is put
const SHOPS = {
  hesk: {
    // how she haggles (js/40-trade.js). falls: what works on her, and what does not. tells: how she names a price, in turn
    trade: {
      rival: "Tamo",
      asks: { more: "There's a little left in it. For that I want something back.", thing: "I'll take that with it. Good.", favour: "Next time you don't argue. I'll remember.", name: "Then I say it: this one buys at Hesk's.", aside: "It goes behind the tins. Nobody touches it." },
      falls: { praise: -0.6, fault: 1, other: 0.8, quiet: 0, leave: 0.3 }, tells: ["guess", "shaky", "talky", "hurry", "proud"], least: 0.6,
      open: "Say what you want. I'll say what it costs.", first: "For what? Put something on the counter first.", pay: "For that? #.",
      words: { guess: ["Let me think. #. Say, #.", "It was... #. I think it was #."], shaky: ["#. There's a dent. It's on the other side. #.", "#. The seal is good. Mostly."], talky: ["#, and that's fair, ask anyone, ask my sister, she'd say more, well, she's dead, but #.", "# is nothing, I pay nearly that, not that, but nearly, you see how it is."], hurry: ["#. I want this shelf empty before the count.", "#. Quick, the shift comes down in a minute."], proud: ["#. That one I'd eat myself.", "#. Oldest seal on the shelf. Look at it."] },
      yes: { praise: "Hm. You looked properly, at least.", fault: "...You saw that. Yes. It comes off the price.", other: "Who? No, don't say. Fine.", quiet: "...What. All right, stop looking at me like that.", leave: "Wait. Wait. Come back.", own: "Well. That's worth something to me." },
      no: { praise: "It's a tin. Don't sing to it.", fault: "There is nothing wrong with it. I count them and I wash them.", other: "Then buy it there.", quiet: "I can stand here as long as you.", leave: "Mind the plank.", own: "Once was enough." },
      low: "Put that away before somebody sees it.", same: "I heard you the first time.", near: "A bit more. We are nearly there.", last: "No. That's the price, and that's the end.", end: "I've said it. I won't say it again.", go: "Go, then. The plank is loose.", won: "You're worse than my mother. Take it.", done: "Good. Written.",
    },
    place: "well", name: "Hesk", inside: [46.8, 18.1, 53.2, 23], pays: 0.5, hot: false,
    get yours() { return [49.72, WELL.deck + 0.93, 20.6]; },
    wares: [["tin", 48.98, 0, 20.58, 0.4], ["tin", 49.12, 0, 20.72, 1.2], ["ration", 49.28, 0, 20.56, 0.2], ["water", 49.24, 0, 20.77, 0], ["bandage", 50.0, 0, 20.55, 0.5], ["tape", 50.16, 0, 20.62, 0], ["fuse", 50.32, 0, 20.55, 0], ["gloves", 50.5, 0, 20.66, 1.4]],
    wants: ["food", "care", "tools", "parts", "clothes"],
    hello: { hauler: "Freight hands. Mind the plank.", thief: "I know your kind of quiet. Hands where I can count them.", tinker: "If it's about the lamp, yes, it still flickers.", choir: "You people pay late and thank early.", guard: "No trouble here, officer. Oh. It's not officer now.", fallen: "Don't pull that face. It's clean.", "": "Buy or go. I'm counting." },
    caught: ["Put it back. I count. I always count.", "Twenty-one there were. Give."], // prettier-ignore
    no: "Not for my shelf.", mark: "That has somebody's mark on it. Not in here.", out: "Out. You steal, you don't shop.",
    tick: "Pay me when you're back. I write it in my head, and my head is good.", noTick: "On the tick? No. I know your face, not your cells.",
    owe: n => `You owe me ${gearCount(n)}.`, paid: "Good. That's how it should be.", missing: "There's one short on this counter. Funny. You were here.",
    small: ["Forty years I've counted these. Never once more than the day before.", "When the tins go, the Row goes. So I count."],
  },
  tamo: {
    // how he haggles. He likes to be told he has an eye, and he can't stand a silence; the shop next door he won't hear about
    trade: {
      rival: "Hesk",
      asks: { more: "The last bit costs, friend. Not cells. Something else.", thing: "Now I have something to hold. Good, good.", favour: "Next time you pay what I say. And you smile.", name: "Everybody will know it. Tamo's friend!", aside: "Into the back with it. For you. I swear on something." },
      falls: { praise: 1, fault: 0, other: -0.6, quiet: 0.8, leave: 0.4 }, tells: ["proud", "talky", "hurry", "guess", "shaky"], least: 0.6,
      open: "Look, look. Point. Don't touch.", first: "You are bargaining about air. Put something on the counter.", pay: "For that, #. Don't cry.",
      words: { proud: ["#. I had offers. I kept it. Look at the line of it.", "#. Cleaned it myself, eleven nights."], talky: ["#, a good price, a friend's price, I shouldn't, my wife would kill me, if I had one, #.", "#. And it's cheap, everybody says so, they say Tamo, you're too good, I say I know."], hurry: ["#. I'd like it gone before the lamps change.", "#. Now. Later I may not have it. Later I may not be here."], guess: ["What do I ask for this... #. Yes. #.", "#? It's a number. # is a number."], shaky: ["#. It works. It has worked.", "#. That's not a crack. That's... wear."] },
      yes: { praise: "You have eyes. Nobody has eyes any more.", fault: "...That was there when I got it. Fine. Less.", other: "Him? He's a thief. I'm the honest one. Less, then.", quiet: "...All right! Say something, at least. Less.", leave: "Ah, ah, ah. Who said go? Come here.", own: "Ha. That's a trade I like." },
      no: { praise: "Yes, yes. That costs extra, to hear me agree.", fault: "That's not a fault. That's its life.", other: "Then go to him. He sells soup.", quiet: "...You are asleep? The price is awake.", leave: "Go, go. It waits for somebody with cells.", own: "That works one time, friend." },
      low: "For that I let you smell it.", same: "Louder doesn't make it more.", near: "Warmer. Warmer.", last: "No more. The hatch is open, my hand is shut.", end: "That is the price. I am tired.", go: "Off you go. It will still be here. Or it won't.", won: "I have been robbed, and I was awake for it. Take it, take it.", done: "Lovely. No papers.",
    },
    place: "well", name: "Tamo", inside: [8.8, -10.9, 15, -6.2], pays: 0.55, hot: true,
    yours: [11.98, 0.99, -8.47],
    wares: [["shard", 11.36, 0, -8.5, 0.5], ["coil", 11.52, 0, -8.46, 0], ["wrench", 12.36, 0, -8.46, 0.1], ["cap", 12.62, 0, -8.46, 1.57], ["singer", 10.98, 0, -8.46, 1.2], ["lampstick", 10.72, 0, -8.46, 0.2], ["dockcoat", 10.4, 0, -8.46, 0]],
    wants: ["tools", "parts", "keep", "relic", "hot", "clothes", "care"],
    hello: { hauler: "Half the docks is on my shelves. Tell nobody.", thief: "Ah. A colleague. I still watch your hands.", tinker: "You. Can you make the little singer sing?", choir: "Old things, for a child of old things. Look, don't pray.", guard: "I have papers for everything. Somewhere.", fallen: "I've bought from your sort. They cry, then they sell.", "": "You sell or you buy. Looking is extra." },
    caught: ["Ah ah. In here I'm the thief.", "Down. On the counter. Slowly."], // prettier-ignore
    no: "I don't sell soup. I don't buy it either.", mark: "", out: "The hatch is shut. For you.",
    tick: "All right. But I know where everybody's things are. Yours too.", noTick: "Tick is for friends. I have two.",
    owe: n => `${n} you owe. I don't forget, I own things.`, paid: "Lovely. Friends again.", missing: "A gap on my shelf. I like a gap when somebody paid for it.",
    // what does not lie on the counter: for who he trusts, has bought from him or sold him something; not for a guard. [thing, ...], and his words
    under: ["guardcoat", "guardcap"], underSay: "A lane guard's coat, and the cap. He left them here for a drink. In the lanes they look at the coat first, up close at the cap.", underNo: "Under it? Dust, and my knees. Sell me something first. Then we know each other.",
    small: ["The guns? Nobody came back for them. Think about that.", "Found it. Didn't ask where."],
  },
}; // prettier-ignore
addMind("tamo", { greed: 78, pride: 34, nerve: 48, temper: 40, loyal: 28, trust: 45 });
// what you did, and what you were, on the price: [when, times, what they say with the price]. The first line that is new to you is said, once
const SHOP_KNOWS = {
  hesk: [
    [() => fact("job.box") === "straight", 0.75, "You brought a box down and didn't look. That's worth a cell to me."],
    [() => ["cheat", "bolt", "sold"].includes(fact("job.box")), 1.35, "I sent a box once. For what came out of it, you pay a little every time."],
    [() => !!fact("job.box.seen") && !fact("job.box"), 1.15, "Pell says you knelt down with my box. Pell says a lot. You pay more."],
    [() => fact("row.ilseHelped"), 0.88, "Ilse told me what you did about her heat."],
    [() => ["in", "well"].includes(fact("job.shove")), 0.92, "I heard about Venn. Good."],
    [() => fact("job.heat") === "told", 1.12, "Somebody lost a berth over a heater. I hear who talked."],
    [() => !!fact("row.putOut"), 1.15, "You sleep warm, and somebody else doesn't. It's in the price."],
    [() => shopWanted(), 1.2, "They showed me your face this morning. Standing next to you costs extra."],
    [() => isFrom("fallen"), 1.15, "Upper ring price. You can hear why when you talk."],
    [() => isFrom("thief"), 1.1, "With you I count twice. Counting costs."],
    [() => fact("shop.tamo.name"), 1.12, "You're Tamo's friend, he says. All day. It's in the price."],
  ],
  tamo: [
    [() => shopWanted(), 1.25, "A face on a list! You need things more than other people do."],
    [() => fact("raid.crate") || fact("raid.key"), 0.85, "Somebody went through the lane's hold. No, no. I say nothing. I like them."],
    [() => fact("job.box") === "sold", 0.88, "For the one who sold me Hesk's box? A friend's price."],
    [() => fact("job.debt") === "squeezed", 1.1, "You squeeze people for Kesh. So I ask a bit more. In case."],
    [() => isFrom("guard"), 1.2, "For the coat, a coat's price."],
    [() => fact("shop.hesk.name"), 1.12, "Hesk's customer! I hear it from everybody. For you, a bit more."],
    [() => isFrom("tinker"), 0.9, "You know what these are. I can't lie to you as much."],
    [() => isFrom("choir"), 1.1, "Your people always want it more than they say."],
  ],
}; // prettier-ignore
const shopKnows = id => SHOP_KNOWS[id].filter(r => r[0]());
// what you did, as one number: 1 is nothing. It never more than halves or doubles a price
const shopNamed = id =>
  clamp(
    shopKnows(id).reduce((k, r) => k * r[1], 1),
    0.6,
    1.7,
  );
// the reason they have not told you yet, or ""
function shopWhy(id) {
  const told = (gearData().told ||= {}),
    row = shopKnows(id).find(r => !told[id + SHOP_KNOWS[id].indexOf(r)]);
  if (row) told[id + SHOP_KNOWS[id].indexOf(row)] = 1;
  return row ? row[2] : "";
}
const SHOP = { held: null, next: 4 };
// where the guns come from: what people make, what ships had, and what nobody understands
const SHOP_SHINE = {
  shine: {
    say: ["Most don't. Powder, brass, lead. A bang and a hole. People make those, two streets from here.", "If it only bangs, you're safe. From the gun."],
    opts: [["And the torch? The arc?", "tools"], ["And the ones that do more?", "old"], ["Enough", null]],
  },
  tools: {
    say: ["Tools! For cutting hull, for charging a dead line, for hanging a cable between two ships. A yard hand gets hungry, a tool gets a grip.", "That fire is fire. Those sparks are sparks. Nothing holy about it."],
    opts: [["And the ones that do more?", "old"], ["Good to know", null]],
  },
  old: {
    say: ["Three, I've seen. The Echo. The Swap. The Still. They're from before. When people still knew how the ships think.", "That light isn't fire and it isn't a lamp. No screws in them. I looked.", "Whoever sells one sells it once, and quickly. I slept badly with it in the house."],
    opts: [["What do they do to you?", "harm"], ["You're scared of them", "scared"], ["Enough", null]],
  },
  harm: { say: ["To you? Nothing. That's what I don't like.", "Everything that strong wants something for it. It just hasn't asked yet."], next: null },
  scared: { say: ["I'm careful. Scared is when you don't sell it."], next: null },
}; // prettier-ignore
const shopOf = id => SHOPS[id] && SHOPS[id].place === PLACE.id && SHOPS[id];
const shopFact = (id, k) => `shop.${id}.${k}`;
// what lies on the counters today: what was sold comes back after six minutes of your time
function shopsOpen() {
  for (const id in SHOPS) {
    const S = SHOPS[id];
    if (S.place !== PLACE.id) continue;
    for (let i = 0; i < S.wares.length; i++)
      if (!GEAR.laid.some(L => L.ware && L.ware.shop === id && L.ware.i === i)) shopWare(id, i);
  }
}
// ware i of shop `id`, laid on its counter; null if it was sold just now
function shopWare(id, i) {
  const D = gearData(),
    S = SHOPS[id],
    sold = ((D.sold ||= {})[id] ||= {});
  if (sold[i] && D.clock - sold[i] < 360) return null;
  delete sold[i];
  const [thing, x, , z, yaw] = S.wares[i],
    top = S.yours[1],
    L = gearLie([thing, x, top - 0.01, z, yaw, id, ""], "");
  L.ware = { shop: id, i };
  const low = gearRay([x, top + 0.05, z], DOWN, 0.4, L.m);
  if (low) ((L.at[1] = top + 0.05 - low.t), gearSet(L.m, L.at, yaw));
  return L;
}
// the same for a place that is still being made (gearSteps, 38), one at a time, so you don't wait for them when you step in
function* shopSteps(laid) {
  for (const id in SHOPS) {
    const S = SHOPS[id];
    if (S.place !== PLACE.id) continue;
    for (let i = 0; i < S.wares.length; i++) {
      const mine = GEAR.laid;
      GEAR.laid = laid;
      try {
        const L = shopWare(id, i);
        if (L) PLACE.uses.splice(PLACE.uses.indexOf(L.use), 1);
      } finally {
        GEAR.laid = mine;
      }
      yield;
    }
  }
}
const SHOP_MOOD = { warm: 0.85, calm: 1, cold: 1.25, angry: 1.6, afraid: 0.8 };
// are they looking for you now? (once it is paid or forgotten, the price forgets too)
const shopWanted = () => (lawIs() ? lawHeat() > 0 && (fact("walk.wanted") || lawWanted()) : fact("walk.wanted"));
// what they ask for it before you talk: their greed, how they feel about you, what you did
function shopPrice(id, thing) {
  const m = mindMood(id),
    k = SHOP_MOOD[m] * (0.9 + mindTemper(id).greed / 400),
    named = shopNamed(id),
    plain = Math.round(THINGS[thing].worth * k);
  return Math.max(
    1,
    named < 0.93
      ? Math.min(plain - 1, Math.round(plain * named))
      : named > 1.07
        ? Math.max(plain + 1, Math.round(plain * named))
        : plain,
  ); // (what you did is worth a cell at least)
}
// (never more than six parts in ten of what they ask for the same thing: nobody gets rich by carrying one tin to and fro)
const shopPays = (id, thing, hot) =>
  relicCold(thing) && !THINGS[thing].arm
    ? 1
    : Math.max(
        THINGS[thing].worth ? 1 : 0,
        Math.min(
          Math.floor(shopPrice(id, thing) * 0.6),
          Math.floor(
            THINGS[thing].worth *
              SHOPS[id].pays *
              (hot ? 0.75 : 1) *
              ({ warm: 1.2, angry: 0.7 }[mindMood(id)] || 1) *
              clamp(1 / shopNamed(id), 0.75, 1.25) +
              0.25,
          ),
        ),
      );
// the keeper stops what they do and turns to you; then goes on with it
function shopStop(p) {
  if (SCENES.actors[p.id]) ((SHOP.held = SCENES.actors[p.id]), delete SCENES.actors[p.id]);
  for (const i of [0, 1]) armRest(p, i, 0.5); // (with what they hold in it)
  p.leanWant = 0;
  p.lookBack = 0;
  p.look_ = "you";
}
function shopGoOn(p) {
  p.look_ = null;
  if (SHOP.held && SHOP.held.p === p)
    ((SHOP.held.A.fresh = true), (SHOP.held.A.t = 0), (SCENES.actors[p.id] = SHOP.held), (SHOP.held = null));
}
// cells on the counter: you lay them down, the keeper sweeps them in. then: what happens after your hand is off them
function shopPay(id, n, then) {
  const S = SHOPS[id],
    p = mindBody(id),
    at = [S.yours[0] + 0.16, S.yours[1], S.yours[2]],
    m = new Mover("gear:coins", PLACE.rooms[0], at);
  QUEST.cells -= n;
  QUEST.showCells = 4;
  useTouch({ at: [at[0], at[1] + 0.03, at[2]], n: [0, 1, 0], form: "take", hold: 0.12, time: 0.38 }, () => {
    for (let i = 0; i < Math.min(n, 8); i++) {
      const x = (i % 4) * 0.028 - 0.042,
        z = i > 3 ? 0.045 : -0.02;
      m.box(x - 0.011, 0, z - 0.028, x + 0.011, 0.02, z + 0.028, [0.3, 0.34, 0.42], { solid: false });
      m.box(x - 0.0115, 0.002, z - 0.008, x + 0.0115, 0.0215, z + 0.01, PAL[11], { solid: false, glow: 0.1 });
    }
    m.solo = true;
    m.room = roomAt(...at) || m.room;
    PLACE.movers.push(m);
    sfx("cell", at, 0.8);
    worldAfter(0.3, then);
  });
  const gone = () => (PLACE.movers.includes(m) && PLACE.movers.splice(PLACE.movers.indexOf(m), 1), sfx("cell", at, 0.5));
  worldAfter(1.5, () => {
    if (!p || p.arms.some(a => a.holding)) return (worldAfter(0.8, gone), p && shopGoOn(p));
    actorRun(id, [["look", at], ["touch", 1, [at[0], at[1] + 0.02, at[2]], [0, -1, 0], 0.5, 0.4, "palm"], ["call", gone], ["rest", 1, 0.5], ["look", "you"], ["wait", 0.6]], false, () => shopGoOn(p)); // prettier-ignore
  });
}
// a node whose words are worked out as it opens
const shopNode = (words, opts, o = {}) => ({
  say: [""],
  ...o,
  run: () => (
    (TALK.node = { ...TALK.node, say: [].concat(words()), opts: opts ? opts() : undefined, next: o.next }),
    o.run && o.run()
  ),
});
const shopBarred = id => !!fact(shopFact(id, "barred"));
// you ask the price of what lies there, or offer what you hold: the shop screen (js/40-trade.js)
const shopAsk = L => tradeOpen(L.ware.shop, { want: L });
function shopOffer(id) {
  const h = GEAR.hand,
    S = SHOPS[id],
    p = mindBody(id);
  if (!h || !p) return;
  if (h.hot !== id) return tradeOpen(id, { give: h.id });
  // (their own thing, over their own counter)
  shopStop(p);
  say(p, "That is MINE.", 2.4);
  mindDid("caught", id);
  factAdd("gear.caught." + id);
  gearFree();
  worldAfter(1.6, () => shopGoOn(p));
}
// the plain talk with a keeper
function shopTalk(id) {
  const S = SHOPS[id],
    p = mindBody(id),
    D = gearData(),
    owe = () => D.debt[id] || 0,
    from = fact("you.from") || "";
  if (!p) return;
  shopStop(p);
  let then = () => shopGoOn(p);
  const settle = n => (
      (D.debt[id] = 0),
      factSet(shopFact(id, "owed"), 0),
      mindDid("paid", id),
      (then = () => shopPay(id, n, () => {}))
    ),
    first = !fact(shopFact(id, "met")),
    fine = 4;
  factSet(shopFact(id, "met"));
  const hello = shopNode(
    () => {
      if (shopBarred(id)) return S.out;
      if (owe()) return S.owe(owe());
      if (id === "tamo" && typeof tamoHello === "function" && tamoHello()) return tamoHello();
      if (fact(shopFact(id, "short"))) return (factSet(shopFact(id, "short"), 0), S.missing);
      return first ? S.hello[from] || S.hello[""] : { warm: "You again. Good.", cold: "What.", angry: "Make it quick.", afraid: "Whatever you want. Just look." }[mindMood(id)] || S.hello[""];
    },
    () =>
      shopBarred(id)
        ? [[`Pay ${gearCount(fine)} for the trouble`, "paid", () => (factSet(shopFact(id, "barred"), false), factSet("gear.caught." + id, 0), mindFeel(id, { anger: -40, trust: 6 }), (then = () => shopPay(id, fine, () => {}))), { need: () => QUEST.cells >= fine }], ["Go", null]]
        : [
            [`Pay the ${gearCount(owe())} you owe`, "paid", () => settle(owe()), { need: () => owe() > 0 && QUEST.cells >= owe() }],
            ["Let me see what you have", null, () => (then = () => tradeOpen(id, GEAR.hand ? { give: GEAR.hand.id } : {}))],
            ["Anything under the counter?", "under", null, { need: () => !!S.under }],
            [id === "hesk" ? "Why do you count them?" : "Whose are those guns?", "small"],
            ["Why do some of these guns shine?", "shine", null, { need: () => id === "tamo" }],
            ...(id === "tamo" && typeof tamoAsks === "function" ? tamoAsks() : []),
            ["Just looking", null],
          ],
  ); // prettier-ignore
  // under the counter: he names a thing and its price, and it goes straight into your pockets
  const under = shopNode(
    () => (shopUnder(id) ? [S.underSay] : [isFrom("guard") ? "You wore one. Go and ask for yours back." : S.underNo]),
    () =>
      shopUnder(id)
        ? [
            ...S.under.filter(t => !gearHas(t)).map(t => [`${THINGS[t].name}: ${gearCount(shopPrice(id, t))}`, "got", () => ((n => (then = () => shopPay(id, n, () => gearGive(t))))(shopPrice(id, t)), mindDid("paid", id)), { need: () => QUEST.cells >= shopPrice(id, t) }]),
            ["Not today", null],
          ]
        : [["Fine", null]],
  ); // prettier-ignore
  talkOpen(
    p,
    {
      start: "hello",
      nodes: {
        hello,
        under,
        got: { say: ["You never saw me. I never saw you."], next: null },
        paid: { say: [S.paid], next: null },
        small: { say: [S.small[0]], next: "hello2" },
        ...SHOP_SHINE,
        ...(id === "tamo" && typeof tamoAnswers === "function" ? tamoAnswers() : {}),
        hello2: { ...hello, say: ["Well?"], run: () => (hello.run(), (TALK.node.say = ["Well? Buying?"])) },
      },
    },
    () => then(),
  );
}
// does this keeper show you what lies under the counter?
const shopUnder = id =>
  !!SHOPS[id].under &&
  !isFrom("guard") &&
  mindMood(id) !== "angry" &&
  (isFrom("thief") || !!fact(shopFact(id, "sold")) || mindOf(id).trust >= 50 || !!fact("raid.crate"));
// caught with your hand on it: the first time words, the second time the door
function shopCaught(id) {
  const S = SHOPS[id];
  if (!S) return "Hey. That's not yours.";
  const n = fact("gear.caught." + id) || 0;
  if (n >= 2) (factSet(shopFact(id, "barred")), factSet(shopFact(id, "met")));
  return n >= 2 ? S.out : S.caught[0];
}
// the keepers' own rows instead of the plain "Talk"
function shopUses() {
  for (const id in SHOPS) {
    const p = shopOf(id) && PEOPLE.find(q => q.id === id);
    if (!p) continue;
    p.lines = null;
    PLACE.uses.push({
      name: p.name,
      near: 2,
      at: () => vset(p.useAt || (p.useAt = v3()), p.pos[0], p.neck.p[1], p.pos[2]),
      say: () => (p.hidden ? "" : "Talk"),
      go: () => shopTalk(id),
    });
  }
}
// while you are in a shop: the keeper looks up now and then; a thief is watched. And what is missing is missed
function shopTick(dt) {
  if ((SHOP.next -= dt) > 0 || TALK.on) return;
  SHOP.next = isFrom("thief") ? 2.6 : 6;
  const D = gearData();
  for (const id in SHOPS) {
    const S = shopOf(id),
      p = S && mindBody(id),
      B = S && S.inside;
    if (!p) continue;
    const stolen = fact("gear.stolen." + id) || 0,
      seen = fact(shopFact(id, "counted")) || 0;
    if (stolen > seen && BODY.x > B[0] && BODY.x < B[2] && BODY.z > B[1] && BODY.z < B[3] && D.clock - (SHOP.stole || 0) > 25) {
      // (they count again: one is gone, and you are the only one here)
      factSet(shopFact(id, "counted"), stolen);
      factSet(shopFact(id, "short"));
      mindFeel(id, { trust: isFrom("thief") ? -22 : -12, anger: 8 });
    }
    if (D.debt[id] > 0 && D.clock - (D.since || 0) > 600) ((D.since = D.clock), mindTake(id, "unpaid", id));
    if (BODY.x > B[0] && BODY.x < B[2] && BODY.z > B[1] && BODY.z < B[3]) mindGlance(p, "you", isFrom("thief") ? 1.5 : 1.2);
  }
}

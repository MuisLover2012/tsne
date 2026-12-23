// ===== the Well's shops you walk into, and the passage to the bar. Built with the hall (content/well.js calls these); metres =====
// Each gets W: { room(name, bounds, amb), up(room, y), rooms, movers, doors, portals, plaza, top, pawn } and builds on its own floor.
const SHOP_SHUT = { shutter: "a rolled shutter down to the counter", mesh: "a grille, dark behind it", burnt: "burnt out, boarded" };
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
        put(q, h + 0.03, from + 0.05, Math.min(q + w, b - 0.08), h + 0.03 + t, from + 0.2 + 0.1 * k, c, { solid: false, wear: 0.8, kind: o.cloth ? "cloth" : "steel" });
        if (o.tall) put(q + 0.004, h + 0.07, from + 0.2 + 0.1 * k, q + w - 0.004, h + 0.12, from + 0.202 + 0.1 * k, c.map(v => 0.25 + v * 0.7), SOFT); // its paper band
      }
      q += w + 0.025 + 0.05 * hash(i * 9 + seed);
    }
  }
}
// a lamp on a cable, its light at height y
function shopLamp(r, x, z, y, h, o = {}) {
  r.box(x - 0.007, y + 0.12, z - 0.007, x + 0.007, h, z + 0.007, BLACK, SOFT);
  r.box(x - 0.17, y + 0.035, z - 0.17, x + 0.17, y + 0.12, z + 0.17, [0.24, 0.28, 0.3], { solid: false, wear: 1 });
  const face = r.box(x - 0.1, y, z - 0.1, x + 0.1, y + 0.034, z + 0.1, o.c.map(v => 0.5 + v * 0.5), { glow: 0.42, solid: false });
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
    TINS = [[0.42, 0.4, 0.36], [0.2, 0.36, 0.38], [0.5, 0.31, 0.18], [0.36, 0.38, 0.42]],
    h = 2.6;
  room.haze = 0.008;
  deckAndRoof(r, S.x0, S.z0, S.x1, S.z1, h, { worn: 0.9, c: [0.23, 0.25, 0.28], gone: [[52, 22]] });
  const n = hullWall(r, "N", S.z0, S.x0, S.x1, h, [[...S.door, 2.3], [...S.window, 2.3, 0.95]], { c: WALL, worn: 0.4, top: 2.4 }),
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
  for (const x of [cx - 0.7, cx + 0.7]) (disc((...q) => r.box(...q), x, cz, 0.24, 0, 0.86, [0.22, 0.32, 0.34], { rim: 0.4, wear: 1 }), disc((...q) => r.box(...q), x, cz, 0.25, 0.4, 0.44, 15, SOFT));
  for (const [x, z, k] of [[cx + 0.72, cz - 0.12, 0], [cx + 0.6, cz + 0.02, 1], [cx + 0.84, cz + 0.04, 2]]) r.box(x - 0.045, 0.92, z - 0.045, x + 0.045, 1.06, z + 0.045, TINS[k], SOFT);
  r.box(cx + 0.66, 1.06, cz - 0.12, cx + 0.75, 1.2, cz - 0.03, TINS[3], SOFT);
  // the water tank on its frame, jugs, stock by the door, a board with today's rations: strokes, no words
  disc((...q) => r.box(...q), 47.5, 19.1, 0.42, 0.42, 1.7, [0.24, 0.36, 0.38], { rim: 0.4, wear: 1 });
  for (const v of [0.6, 1.4]) disc((...q) => r.box(...q), 47.5, 19.1, 0.432, v, v + 0.05, 15, SOFT);
  for (const a of [-0.3, 0.24]) for (const b of [-0.3, 0.24]) r.box(47.5 + a, 0, 19.1 + b, 47.56 + a, 0.42, 19.16 + b, 15, { wear: 1 });
  r.box(47.47, 0.55, 19.52, 47.53, 0.61, 19.6, 13, SOFT);
  modelAt(room, "bucket", 47.5, y, 19.72, "N", { scale: 0.8 });
  modelAt(room, "crateStack", 52.2, y, 18.5, "N", { scale: 0.9 });
  modelAt(room, "crateDump", 47.3, y, 22.7, "S", { scale: 0.7 });
  paperSheet(w, 20.05, 1.5, 0.3, 0.42, 31, { d: 0.05 });
  s(46.95, 1.1, 0.06, 48.3, 1.95, 0.09, [0.13, 0.15, 0.16], { solid: false, wear: 1 });
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7 * hash(i * 3.3) + 1; j++) s(47.1 + j * 0.13, 1.78 - i * 0.14, 0.09, 47.12 + j * 0.13, 1.87 - i * 0.14, 0.093, [0.66, 0.66, 0.6], { solid: false, rim: 0 });
  yield;
  shopLamp(r, cx, cz - 0.28, 1.86, h, { c: [0.62, 0.86, 0.9], power: 2.8, fill: 0.7 });
  shopLamp(r, 48.4, 19.7, 1.95, h, { c: TEAL, power: 4.5, fail: "stutter", failing: 0.4 });
  const face = e(20.7, 2.2, 0.2, 20.9, 2.28, 0.34, [1, 0.8, 0.55], { glow: 0.35, solid: false });
  r.lamp(S.x1 - 0.27, 2.16, 20.8, { c: [1, 0.66, 0.36], power: 3, reach: 3.6, fill: 0.4, face });
  e(20.78, 2.28, 0.26, 20.82, h, 0.28, BLACK, SOFT);
  pipe(r, [S.x0, 2.42, 22.8], [S.x1, 2.42, 22.8], 0.06, [0.33, 0.24, 0.2], { joints: 2.6 });
  // the way in: a sill, strips of clear rubber pushed to one side
  shopSill(W.top, y, S.door, S.window, S.z0 - 0.4, S.z0);
  for (let i = 0; i < 3; i++) r.box(48.32 + i * 0.09, 0.2 + 0.1 * hash(i), 17.86 + i * 0.012, 48.4 + i * 0.09, 2.3, 17.866 + i * 0.012, [0.3, 0.4, 0.4], { kind: "rubber", solid: false });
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
const PAWN = { x0: 8.8, x1: 15, z0: -10.9, z1: -6.2, door: [10.5, 11.7], window: [12.2, 13.9], cage: -8.6, hatch: 11.7 };
function* wellPawn(W) {
  const S = PAWN,
    r = W.pawn,
    YEL = [1, 0.8, 0.4],
    WALL = [0.34, 0.27, 0.2],
    ODD = [[0.45, 0.2, 0.16], [0.5, 0.42, 0.24], [0.27, 0.29, 0.36], [0.2, 0.32, 0.33], [0.5, 0.36, 0.2]],
    h = 2.55;
  r.haze = 0.009;
  deckAndRoof(r, S.x0, S.z0, S.x1, S.z1, h, { worn: 0.95, c: [0.26, 0.22, 0.19], roof: [0.19, 0.15, 0.13], hang: [[14.4, -7]] });
  hullWall(r, "S", S.z1, S.x0, S.x1, h, [[...S.door, 2.3], [...S.window, 2.3, 0.95]], { c: WALL, worn: 0.4, top: 2.38 });
  const n = hullWall(r, "N", S.z0, S.x0, S.x1, h, [], { c: WALL, worn: 0.3, plain: [[S.x0, S.x1]] }),
    w = hullWall(r, "W", S.x0, S.z0, S.z1, h, [], { c: WALL, worn: 0.45, plain: [[-10.9, -8.7]] }),
    e = hullWall(r, "E", S.x1, S.z0, S.z1, h, [], { c: WALL, worn: 0.4, plain: [[-8.5, -6.3]] });
  yield;
  goodsRack(n, 9.0, 10.9, 3.7, ODD, { from: 0.06, gap: 0.3 });
  goodsRack(n, 12.7, 14.7, 8.1, ODD, { from: 0.06, gap: 0.25 });
  goodsRack(e, -8.3, -6.6, 6.6, ODD, { from: 0.06, cloth: true, gap: 0.35 });
  // tags on strings from the shelves' things
  for (let i = 0; i < 14; i++) {
    const x = i < 7 ? 9.15 + i * 0.26 : 12.85 + (i - 7) * 0.26;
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
  for (let i = 0; i < 5; i++) r.box(S.x0 + 0.12 + i, 0.14, c + 0.06, S.x0 + 0.98 + i, 0.84, c + 0.075, i === 2 ? [0.26, 0.28, 0.26] : [0.4, 0.28, 0.19], { solid: false, wear: 1 });
  for (const [a, b] of [[S.x0, S.hatch - 0.45], [S.hatch + 0.45, x1]]) {
    for (let x = a + 0.05; x < b; x += 0.1) r.box(x - 0.006, 0.98, c + 0.03, x + 0.006, 2.2, c + 0.042, [0.42, 0.36, 0.28], { solid: false, wear: 1 });
    for (const v of [1.25, 1.55, 1.85]) r.box(a, v, c + 0.026, b, v + 0.014, c + 0.046, [0.42, 0.36, 0.28], { solid: false, wear: 1 });
  }
  for (const x of [S.hatch - 0.45, S.hatch + 0.4]) r.box(x, 0.98, c, x + 0.05, 2.2, c + 0.07, [0.27, 0.27, 0.3], { wear: 1 });
  r.box(S.x0, 2.2, c - 0.01, x1, 2.28, c + 0.08, [0.27, 0.27, 0.3], { wear: 1, solid: false });
  r.box(x1, 0, c - 0.06, x1 + 0.08, h - 0.04, c + 0.1, [0.3, 0.28, 0.3], { wear: 1 });
  r.box(x1 + 0.02, 0.88, c - 0.95, x1 + 0.07, 0.93, c - 0.06, [0.46, 0.32, 0.2], { wear: 1, solid: false }); // the flap, folded back
  yield;
  // your side: what nobody came back for
  modelAt(r, "crateStack", 9.4, 0, -6.75, "S", { scale: 0.95 });
  modelAt(r, "chair", 14.2, 0, -9.7, "E", { c: [0.34, 0.25, 0.17] });
  modelAt(r, "packCrate", 9.1, 0, -10.4, "W");
  modelAt(r, "bin", 9.15, 0, -8.15, "W");
  // a suit on a stand by the window: an empty hull suit, its tag on it
  r.box(14.0, 0, -6.95, 14.4, 0.05, -6.55, 15, { wear: 1 });
  r.box(14.18, 0.05, -6.77, 14.22, 1.5, -6.73, 15, { wear: 1 });
  for (const [a, b, q, d, k, f, col] of [[13.98, 0.88, -6.88, 14.42, 1.48, -6.62, [0.44, 0.4, 0.32]], [13.86, 0.84, -6.82, 13.97, 1.42, -6.68, [0.4, 0.36, 0.29]], [14.43, 0.84, -6.82, 14.54, 1.42, -6.68, [0.4, 0.36, 0.29]], [14.0, 0.2, -6.85, 14.18, 0.87, -6.66, [0.4, 0.36, 0.29]], [14.22, 0.2, -6.85, 14.4, 0.87, -6.66, [0.38, 0.34, 0.28]], [14.07, 1.5, -6.88, 14.33, 1.78, -6.62, [0.46, 0.42, 0.34]]]) r.box(a, b, q, d, k, f, col, { kind: "cloth", wear: 1 });
  r.box(14.1, 1.57, -6.9, 14.3, 1.7, -6.881, [0.06, 0.08, 0.1], { kind: "rubber", solid: false });
  r.box(14.0, 1.12, -6.9, 14.42, 1.17, -6.881, [0.55, 0.26, 0.13], SOFT);
  // goods on cords over your head
  for (let i = 0; i < 5; i++) {
    const x = 12.3 + i * 0.36,
      l = 0.3 + 0.3 * hash(i * 2.7);
    r.box(x, h - l, -7.5, x + 0.008, h - 0.03, -7.492, BLACK, SOFT);
    r.box(x - 0.06, h - l - 0.16, -7.56, x + 0.07, h - l, -7.44, ODD[i], { solid: false, wear: 1 });
  }
  shopLamp(r, S.hatch, c + 0.45, 2.14, h, { c: YEL, power: 6, fill: 0.5 });
  shopLamp(r, S.hatch + 0.1, c - 0.85, 2.1, h, { c: YEL, power: 5, fill: 0.5 });
  shopLamp(r, 13.4, -6.9, 1.98, h, { c: [1, 0.66, 0.3], power: 3.6, fail: "dip", failing: 0.4 });
  pipe(r, [S.x0, 2.3, -6.4], [S.x1, 2.3, -6.4], 0.05, [0.36, 0.26, 0.2], { joints: 2.2 });
  void w;
  shopSill(W.plaza, 0, S.door, S.window, S.z1, S.z1 + 0.4);
  shopLink(W, W.plaza, r, [S.door[0], 0, S.z1 - 0.05, S.window[1], 2.3, S.z1 + 0.45]);
}
// the front of a shop that is shut, `put` its wall, a..b its mouth. why: SHOP_SHUT
function shopShut(put, a, b, why, seed) {
  const m = (a + b) / 2;
  if (why === "burnt") {
    put(a, 0.98, -0.3, b, 2.35, -0.22, [0.05, 0.045, 0.045], { rim: 0 });
    for (const [q, v, t] of [[m, 1.25, 0.05], [m - 0.1, 1.62, -0.07], [m + 0.06, 1.98, 0.04]]) put(q - (b - a) / 2 - 0.1, v - 0.09, 0.125, q + (b - a) / 2 + 0.05, v + 0.09, 0.15, [0.34, 0.24, 0.16], { solid: false, wear: 1, turn: spin(put, t) });
    for (let i = 0; i < 7; i++) put(a + i * 0.45, 2.56, 0.004, a + i * 0.45 + 0.3, 2.62 + 0.4 * hash(seed + i), 0.03, [0.07, 0.06, 0.06], { solid: false, rim: 0 }); // soot up the wall
    return;
  }
  const mesh = why === "mesh";
  put(a, 0.98, -0.2, b, 2.35, -0.12, mesh ? [0.05, 0.05, 0.06] : [0.12, 0.11, 0.12], { rim: 0 });
  if (mesh) {
    for (let q = a + 0.08; q < b; q += 0.12) put(q, 0.99, -0.06, q + 0.018, 2.35, -0.045, [0.38, 0.34, 0.32], SOFT);
    for (const v of [1.3, 1.65, 2.0]) put(a, v, -0.07, b, v + 0.03, -0.04, [0.32, 0.29, 0.28], SOFT);
  } else for (let v = 0.99, i = 0; v < 2.33; v += 0.112, i++) put(a, v, -0.1, b, v + 0.1, -0.05 + 0.012 * (hash(seed + i) > 0.8), i === 4 ? [0.42, 0.24, 0.15] : [0.36, 0.33, 0.34], { solid: false, wear: 1 });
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
  const n = hullWall(lane, "N", 12, 1.2, 3.896, h, [[1.46, 2.74, 2.17]], { c: [0.36, 0.3, 0.27], worn: 0.3 });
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

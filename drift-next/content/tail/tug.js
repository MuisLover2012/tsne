// ===== tug: the Marrow, Bett's salvage tug, forty years lived in. Metres; the plan: =====
//   lock    x -3..0, z -1.5..1.5: the same in the tug and at the entry of every deck (tailLock). Door "ship" to the west, door "tail" to the east, windows north and south
//   cabin   x -11..-3.5, z -2.5..2.5: the chart table, the stove, the table they eat at, the shelf of things you brought home
//   helm    x -15..-11.5, z -2..2: Bett's seat, one wide window west
//   bunks   x -9.5..-4, z -6..-3: yours, and two behind curtains for who may move in
//   winch   x -9..-4, z 3..6.5: the drum with the line, the bench for rigs, the window it runs out of
// What others hang their own things on is in TAIL_TUG below: spots, and functions the Teller fills in.
const TAIL_TUG = {
  // the table with the three hulls: its middle, its size, the height of its top. The three places on it where a chart lies: [x, y, z]
  chart: { at: [-7.2, 0, 0], w: 1.9, d: 1.15, y: 0.87, slots: [[-7.78, 0.884, 0], [-7.2, 0.884, 0], [-6.62, 0.884, 0]] }, // prettier-ignore
  chartSay: () => "", // the words when you look at the table ("" : nothing to do), and what then happens
  chartGo: () => {},
  helm: { seat: [-13.1, 0, 0], yaw: Math.PI, hands: [[-13.72, 0.93, -0.22], [-13.72, 0.93, 0.22]] }, // Bett sits here and looks west // prettier-ignore
  helmSay: () => "",
  helmGo: () => {},
  bench: { at: [-6.4, 0.8, 6.18], stand: [-6.4, 5.35], slots: [[-7.05, 0.8, 6.15], [-6.4, 0.8, 6.15], [-5.75, 0.8, 6.15]] }, // where rigs lie // prettier-ignore
  benchSay: () => "",
  benchGo: () => {},
  bunk: { at: [-8.45, 0.48, -5.5], stand: [-8.4, -4.4] }, // yours
  bunkSay: () => "",
  bunkGo: () => {},
  winch: { at: [-7.9, 1.0, 4.75], stand: [-6.55, 4.75] },
  guests: [
    // two who may move in: where they stand by day (x, z, yaw), where they sleep. A curtain is drawn back when somebody lives behind it
    { stand: [-9.6, 1.35, -0.4], sit: [-9.62, 1.9, -Math.PI / 2], bunk: [-6.85, 0.48, -5.5] },
    { stand: [-5.0, 4.1, 2.4], sit: [-4.75, 5.3, Math.PI], bunk: [-5.25, 0.48, -5.5] },
  ],
  stove: [-10.35, 1.0, -2.1],
  // the shelf fills by itself: tailBring(id) with an id of THINGS (addThing, js/38-gear.js). Twelve places, the oldest left above
  shelf: [0, 1, 2].flatMap(j => [0, 1, 2, 3].map(i => [-5.72 + i * 0.52, 1.72 - j * 0.42, 2.27])),
};
// a thing comes home: it stands on the shelf from now on, also in the save. Twelve at most; then the oldest goes in the box under it
function tailBring(id) {
  const H = (tailKept().home ||= []);
  H.push(id);
  if (H.length > 12) H.shift();
  if (PLACE && PLACE.id === "tug" && PLACE.tug) PLACE.tug.fill();
}
// a window in a wall of the tug: a deep frame, bars, glass; behind it is space
function tailPane(put, u, foot, top, w, bars = 2, c = [0.36, 0.27, 0.16]) {
  const a = u - w / 2,
    b = u + w / 2;
  for (const [p, q, r, s] of [[a - 0.07, foot - 0.07, b + 0.07, foot + 0.004], [a - 0.07, top - 0.004, b + 0.07, top + 0.07], [a - 0.07, foot, a + 0.004, top], [b - 0.004, foot, b + 0.07, top]]) put(p, q, -0.21, r, s, 0.085, c, TAILS); // prettier-ignore
  for (let i = 1; i <= bars; i++) put(lerp(a, b, i / (bars + 1)) - 0.018, foot, -0.13, lerp(a, b, i / (bars + 1)) + 0.018, top, -0.08, 15, TAILS);
  put(a - 0.1, foot - 0.1, 0, b + 0.1, foot - 0.07, 0.13, RIM, TAILS);
  put(a + 0.005, foot + 0.005, -0.118, b - 0.005, top - 0.005, -0.112, [0.26, 0.32, 0.38], { kind: "glass", wear: 0.5, solid: true });
  for (const p of [a + 0.03, b - 0.07]) for (const v of [foot - 0.05, top + 0.02]) put(p, v, 0.085, p + 0.035, v + 0.03, 0.097, RIM, SOFT);
}

// ---------- the lock ----------
// rooms: { ship: the Room west of it or null, tail: the Room east of it or null }. Makes the Room "lock" and gives it back; doors.ship and doors.tail are its doors.
// Nothing else may stand at x -3.4..0.4, z -4..4 (it has windows both ways), so a deck begins at x 0.5
const TAIL_LOCK = [-3.25, -1.75, 0.25, 1.75, -0.5, 2.95];
function tailLock(rooms, movers, doors) {
  const r = new Room("lock", TAIL_LOCK, [0.075, 0.062, 0.064]),
    h = 2.5,
    W = { c: [0.4, 0.31, 0.17], worn: 0.12, mix: 0, top: 2.21, plate: 1 };
  r.haze = 0.003;
  deckAndRoof(r, -3, -1.5, 0, 1.5, h, { plate: 1, worn: 0.9, c: [0.27, 0.26, 0.29], roof: [0.2, 0.18, 0.17] });
  const way = [[-0.64, 0.64, 2.17]],
    n = hullWall(r, "N", -1.5, -3, 0, h, [[-2.3, -0.7, 1.95, 0.95]], W),
    s = hullWall(r, "S", 1.5, -3, 0, h, [[-2.55, -0.45, 1.95, 0.8]], W),
    w = hullWall(r, "W", -3, -1.5, 1.5, h, way, W),
    e = hullWall(r, "E", 0, -1.5, 1.5, h, way, W);
  tailPane(n, -1.5, 0.95, 1.95, 1.6, 1), tailPane(s, -1.5, 0.8, 1.95, 2.1, 2);
  doors.ship = slideDoorZ(rooms.ship ? [rooms.ship, r] : [r], movers, -3.25, 0, { name: "ship", c: [0.78, 0.38, 0.17], bare: 13 });
  doors.tail = slideDoorZ(rooms.tail ? [r, rooms.tail] : [r], movers, 0.25, 0, { name: "tail", c: [0.32, 0.36, 0.4], bare: 16 });
  // hazard paint round the way out, and on the floor before it
  for (const [p, q, a, b] of [[-0.93, 0, -0.79, 2.2], [0.79, 0, 0.93, 2.2]]) e(p, q + 0.18, 0.045, a, b, 0.058, [0.8, 0.52, 0.16], { kind: "hazard", wear: 1, solid: false }); // prettier-ignore
  hazardStrip(r, -0.5, -0.62, -0.1, 0.62);
  // two lamps: one warm in the roof, one over the way out that burns red (the way of the dead side)
  ceilingLamp(r, -1.7, 0, h, { w: 0.7, d: 0.34, power: 5.5, reach: 5.5, fill: 0.35, c: [1, 0.68, 0.38], fail: "dip", failing: 0.15 });
  wallLamp(e, 0, 2.34, { size: 0.8, power: 1.4, reach: 3, c: [1, 0.24, 0.1], shadow: false });
  // what hangs here: two suits' worth of straps, bottles in their rack, the hooks for the line
  n(-0.55, 0.16, 0.05, -0.12, 0.24, 0.3, 15, TAILS), n(-0.55, 0.95, 0.05, -0.12, 1.01, 0.28, [0.36, 0.25, 0.17], TAILS);
  for (const [u, c] of [[-0.45, [0.5, 0.22, 0.12]], [-0.23, [0.24, 0.36, 0.36]]]) (n(u - 0.08, 0.24, 0.08, u + 0.08, 0.88, 0.24, c, TAILS), n(u - 0.055, 0.88, 0.105, u + 0.055, 0.94, 0.215, c, TAILS), n(u - 0.025, 0.94, 0.135, u + 0.025, 1.08, 0.185, WORN, SOFT), n(u - 0.085, 0.6, 0.075, u + 0.085, 0.64, 0.245, 15, SOFT)); // prettier-ignore
  n(-2.95, 1.62, 0.045, -2.42, 1.7, 0.08, [0.36, 0.25, 0.17], TAILS);
  for (const u of [-2.85, -2.55]) n(u, 1.58, 0.08, u + 0.03, 1.62, 0.16, RIM, SOFT);
  n(-2.98, 0.78, 0.07, -2.68, 1.6, 0.17, [0.42, 0.36, 0.27], TAILC), n(-3.0, 1.0, 0.09, -2.94, 1.52, 0.18, [0.38, 0.32, 0.24], TAILC), n(-2.7, 1.0, 0.09, -2.64, 1.52, 0.18, [0.38, 0.32, 0.24], TAILC);
  n(-2.985, 1.2, 0.06, -2.675, 1.27, 0.178, [0.72, 0.36, 0.14], TAILC), n(-2.845, 0.8, 0.17, -2.82, 1.56, 0.175, [0.2, 0.17, 0.14], TAILC);
  // a gauge by each door, a coil of the line on the wall
  for (const [put, u, c] of [[w, -1.02, [1, 0.62, 0.25]], [e, 1.16, [1, 0.3, 0.15]]]) { // prettier-ignore
    put(u - 0.13, 1.3, 0.045, u + 0.13, 1.56, 0.1, [0.3, 0.3, 0.33], TAILS), put(u - 0.1, 1.33, 0.1, u + 0.1, 1.53, 0.106, [0.7, 0.66, 0.55], SOFT);
    put(u - 0.004, 1.42, 0.106, u + 0.004, 1.51, 0.112, [0.5, 0.1, 0.07], { solid: false, turn: spin(put, 0.7) });
    Object.assign(put(u - 0.02, 1.24, 0.02, u + 0.02, 1.31, 0.07, c, { glow: 0.1, solid: false }), { lampless: true });
  }
  for (const [k, d] of [[0.2, 0.1], [0.15, 0.125], [0.105, 0.14]]) for (const q of [-1, 1]) (w(1.12 - k * 0.8, 1.4 + q * k - 0.02, 0.045, 1.12 + k * 0.8, 1.4 + q * k + 0.02, d, [0.62, 0.4, 0.15], TAILC), w(1.12 + q * k - 0.02, 1.4 - k * 0.8, 0.045, 1.12 + q * k + 0.02, 1.4 + k * 0.8, d, [0.6, 0.38, 0.14], TAILC)); // prettier-ignore
  w(1.09, 1.36, 0.045, 1.15, 1.44, 0.16, 15, SOFT);
  // a rail under the big window, worn by hands
  s(-2.6, 0.62, 0.1, -0.4, 0.655, 0.14, 13, TAILS);
  for (const u of [-2.5, -1.5, -0.5]) s(u - 0.02, 0.6, 0, u + 0.02, 0.63, 0.12, 15, SOFT);
  handDirt(e, -1.1, 1.1, 0.3, 0.6), streaks(s, -2.75, 2.1, 0.2, 1.1, 0.045);
  footDirt(r, -2.8, 0, -0.6, 0, 0, 7);
  return r;
}

// ---------- the tug ----------
addPlaceSteps("tug", function* () {
  const movers = [], doors = {}, ticks = [], G = TAIL_TUG, o = TAILW, soft = TAILS, h = 2.45, amb = [0.082, 0.064, 0.06], // prettier-ignore
    C = { ochre: [0.42, 0.32, 0.18], teal: [0.16, 0.3, 0.3], cream: [0.5, 0.45, 0.35], wood: [0.38, 0.26, 0.17], red: [0.5, 0.2, 0.13] },
    room = (n, b) => new Room(n, [...b, -0.6, 2.95], amb),
    cabin = room("cabin", [-11.25, -2.75, -3.25, 2.75]),
    helm = room("helm", [-15.4, -2.25, -11.25, 2.25]),
    bunks = room("bunks", [-9.75, -6.25, -3.75, -2.75]),
    winch = room("winch", [-9.25, 2.75, -3.75, 6.8]),
    lock = tailLock({ ship: cabin, tail: null }, movers, doors),
    rooms = [cabin, lock, helm, bunks, winch],
    kit = {};
  for (const r of [helm, bunks, winch, lock]) (cabin.sees.push(r), r.sees.push(cabin));
  yield;
  // ---- the cabin ----
  {
    const r = cabin,
      W = { c: C.ochre, worn: 0.1, mix: 0.18, top: 2.21, plate: 1.25 };
    deckAndRoof(r, -11, -2.5, -3.5, 2.5, h, { plate: 1.25, worn: 0.9, c: [0.3, 0.25, 0.22], roof: [0.27, 0.22, 0.17] });
    yield;
    const n = hullWall(r, "N", -2.5, -11, -3.5, h, [[-6.1, -4.9, 2.1]], { ...W, plain: [[-11, -6.2]] }),
      s = hullWall(r, "S", 2.5, -11, -3.5, h, [[-8, -6.7, 2.1]], { ...W, plain: [[-6.6, -3.5]] }),
      w = hullWall(r, "W", -11, -2.5, 2.5, h, [[-0.75, 0.75, 2.1]], W),
      e = hullWall(r, "E", -3.5, -2.5, 2.5, h, [[-0.64, 0.64, 2.17]], W);
    yield;
    for (const x of [-9.6, -4.6]) roofBeam(r, x, -2.5, 2.5, h);
    for (const [ax, line, a, b] of [[0, -2.75, -6.1, -4.9], [0, 2.75, -8, -6.7], [2, -11.25, -0.75, 0.75]]) { // prettier-ignore
      const box = tailAcross(r, ax, line);
      box(a, -0.3, -0.28, b, 0.004, 0.28, 15, { kind: "deck", wear: 1 });
      for (const [p, q] of [[a - 0.05, a + 0.05], [b - 0.05, b + 0.05]]) box(p, 0, -0.33, q, 2.1, 0.33, C.wood, o); // prettier-ignore
      box(a - 0.1, 2.05, -0.34, b + 0.1, 2.17, 0.34, C.wood, o);
    }
    // the chart table: heavy, a lip round it, a lamp low over it, drawers full of old charts, rolled ones at its foot
    const [x, , z] = G.chart.at, y = G.chart.y, a = x - 0.95, b = x + 0.95; // prettier-ignore
    r.box(a + 0.08, 0.1, z - 0.42, b - 0.08, y - 0.06, z + 0.42, C.wood, o), r.box(a + 0.14, 0, z - 0.36, b - 0.14, 0.1, z + 0.36, 15, o);
    r.box(a, y - 0.06, z - 0.575, b, y, z + 0.575, tailDim(C.wood, 1.2), o);
    for (const q of [-1, 1]) (r.box(a, y, z + q * 0.556 - 0.018, b, y + 0.03, z + q * 0.556 + 0.018, RIM, soft), r.box(q < 0 ? a - 0.02 : b - 0.02, y, z - 0.555, q < 0 ? a + 0.02 : b + 0.02, y + 0.03, z + 0.555, RIM, soft)); // prettier-ignore
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) for (const q of [-1, 1]) (r.box(a + 0.14 + i * 0.555, 0.17 + j * 0.155, z + q * 0.42 - 0.012, a + 0.65 + i * 0.555, 0.3 + j * 0.155, z + q * 0.42 + 0.012, tailDim(C.wood, 1.35), soft), r.box(a + 0.35 + i * 0.555, 0.225 + j * 0.155, z + q * 0.436 - 0.01, a + 0.44 + i * 0.555, 0.245 + j * 0.155, z + q * 0.436 + 0.01, RIM, soft)); // prettier-ignore
    r.box(a + 0.07, y + 0.0015, z - 0.5, b - 0.07, y + 0.004, z + 0.5, [0.2, 0.26, 0.28], TAILC); // (a dark cloth the charts lie on)
    kit.lamp = tailPendant(r, x, z, 1.86, h + 0.02, { size: 0.36, power: 9, reach: 6.5, c: [1, 0.68, 0.36], shade: C.teal, cone: 150, fill: 0.3 });
    r.box(b + 0.12, 0, z - 0.32, b + 0.42, 0.42, z + 0.02, [0.3, 0.27, 0.26], o); // a tin with rolls in it
    for (let i = 0; i < 6; i++) r.box(b + 0.16 + (i % 3) * 0.08, 0.3, z - 0.28 + (i > 2 ? 0.12 : 0), b + 0.21 + (i % 3) * 0.08, 0.6 + 0.2 * hash(i), z - 0.23 + (i > 2 ? 0.12 : 0), tailDim(PAPER, 0.7 + 0.3 * hash(i * 3)), { kind: "cloth", solid: false, turn: [0.06 * i - 0.12, 0, 0.05] });
    // the stove in its corner, its pipe to the roof, a kettle, wood under it, what was cooked
    r.box(-10.85, 0, -2.42, -9.85, 0.12, -1.72, [0.24, 0.2, 0.2], o), r.box(-10.8, 0.12, -2.4, -9.9, 0.86, -1.76, [0.17, 0.16, 0.18], o), r.box(-10.85, 0.86, -2.42, -9.85, 0.92, -1.72, [0.24, 0.22, 0.23], o);
    r.box(-10.62, 0.3, -1.76, -10.08, 0.68, -1.735, [0.24, 0.21, 0.21], soft), r.box(-10.5, 0.4, -1.736, -10.2, 0.58, -1.73, [1, 0.42, 0.12], { glow: 0.35, solid: false }), r.box(-10.14, 0.46, -1.735, -10.11, 0.56, -1.69, RIM, soft);
    kit.fire = r.lamp(-10.35, 0.55, -1.6, { dir: [0, -0.25, 0.97], power: 2.2, reach: 3.6, c: [1, 0.42, 0.13], cone: 165, shadow: false, fill: 0.5 });
    pipeRun(r, [[-10.6, 0.92, -2.2], [-10.6, h, -2.2]], 0.07, [0.22, 0.2, 0.21]);
    disc((...q) => r.box(q[0] - 10.12, q[1], q[2] - 2.05, q[3] - 10.12, q[4], q[5] - 2.05, q[6], q[7]), 0, 0, 0.11, 0.92, 1.1, [0.45, 0.28, 0.16], { solid: false }), r.box(-10.02, 1.0, -2.07, -9.9, 1.03, -2.03, [0.45, 0.28, 0.16], soft), r.box(-10.17, 1.1, -2.07, -10.07, 1.13, -2.03, 15, soft);
    n(-9.7, 1.25, 0.05, -8.3, 1.28, 0.3, C.wood, soft), n(-9.7, 1.62, 0.05, -8.3, 1.65, 0.26, C.wood, soft);
    for (let i = 0; i < 9; i++) { const u = -9.62 + i * 0.145, c = [C.cream, C.teal, C.red, TINNY][Math.floor(hash(i * 3.3) * 3.99)]; n(u, 1.28, 0.1, u + 0.09, 1.38 + 0.08 * hash(i), 0.2, c, soft); if (i % 3) n(u, 1.65, 0.09, u + 0.1, 1.78 + 0.1 * hash(i * 7), 0.19, [C.red, TINNY, C.cream][i % 3], soft); } // prettier-ignore
    for (let i = 0; i < 4; i++) (n(-9.55 + i * 0.3, 1.16, 0.12, -9.53 + i * 0.3, 1.25, 0.14, RIM, soft), n(-9.6 + i * 0.3, 1.06, 0.08, -9.48 + i * 0.3, 1.16, 0.17, [C.teal, C.cream, C.red, C.teal][i], soft));
    modelAt(r, "bench", -8.98, 0, -2.44, "N", { w: 1.3 }), modelAt(r, "basin", -7.6, 0, -2.475, "N");
    // where they eat: a small table by the south wall, three seats, none like another
    tailTable(r, -10.0, 1.95, 1.1, 0.85, 0.74, C.wood);
    modelAt(r, "mug", -10.25, 0.74, 1.8, "N"), modelAt(r, "mug", -9.72, 0.74, 2.05, "N"), modelAt(r, "tray", -10.02, 0.74, 2.12, "N"), modelAt(r, "bottle", -10.4, 0.74, 2.2, "N");
    modelAt(r, "stool", -9.2, 0, 1.75, "W"), modelAt(r, "chair", -10.1, 0, 0.95, "N", { c: C.teal });
    wallLamp(s, -10.0, 1.75, { size: 1.1, power: 2.6, reach: 3.6, c: [1, 0.62, 0.3], shadow: false });
    // the shelf: three boards between two posts, a slip to hold things when she turns, a small lamp on it
    for (const u of [-6.05, -3.87]) s(u, 0, 0.05, u + 0.07, 2.05, 0.38, C.wood, o);
    for (const v of [0.86, 1.28, 1.7]) (s(-5.98, v - 0.03, 0.05, -3.87, v, 0.38, tailDim(C.wood, 1.2), soft), s(-5.98, v + 0.05, 0.36, -3.87, v + 0.066, 0.374, RIM, soft));
    s(-5.98, 0.02, 0.06, -3.87, 0.62, 0.42, C.teal, o), s(-5.95, 0.62, 0.05, -3.9, 0.65, 0.44, C.wood, o), s(-5.0, 0.3, 0.42, -4.86, 0.36, 0.45, RIM, soft);
    { const f = s(-5.4, 2.06, 0.3, -4.5, 2.09, 0.36, [1, 0.8, 0.55], { glow: 0.3, solid: false }); s(-5.45, 2.09, 0.05, -4.45, 2.13, 0.4, 15, soft); r.lamp(-4.95, 2.03, 2.0, { dir: [0, -0.85, 0.5], power: 2.4, reach: 2.6, c: [1, 0.7, 0.42], cone: 160, face: f, shadow: false, fill: 0.4 }); } // prettier-ignore
    // a reading lamp on two arms over the ledge where what you brought home stands (tailMarksShow in tales-2.js)
    { const f = s(-9.18, 1.975, 0.17, -8.58, 1.99, 0.23, [1, 0.8, 0.55], { glow: 0.32, solid: false }); s(-9.22, 1.99, 0.14, -8.54, 2.02, 0.26, C.red, soft), s(-9.22, 1.97, 0.245, -8.54, 1.99, 0.26, C.red, soft); for (const u of [-9.12, -8.66]) s(u, 1.995, 0.02, u + 0.02, 2.015, 0.15, RIM, soft), s(u - 0.015, 1.97, 0.02, u + 0.035, 2.04, 0.035, RIM, soft); r.lamp(-8.88, 1.96, 2.28, { dir: [0, -0.96, 0.28], power: 3.4, reach: 2.6, c: [1, 0.74, 0.46], cone: 165, face: f, shadow: false, fill: 0.5 }); } // prettier-ignore
    // what forty years leave: a child's marks on the post, a line of washing, papers, a radio that has a place of its own, boots, a crate they sit on
    heightMarks(e, -1.0, 0.038, 9);
        for (const [u, v, k] of [[-1.55, 1.6, 3], [-1.9, 1.52, 9], [-2.2, 1.66, 14]]) paperSheet(e, u, v, 0.24, 0.32, k); // prettier-ignore
    modelAt(r, "locker", -3.56, 0, 1.75, "E"), modelAt(r, "boots", -3.7, 0, -0.95, "E"), modelAt(r, "radio", -8.6, 0.8, -2.2, "N");
    e(-2.3, 0, 0.06, -1.3, 0.44, 0.5, C.red, o), e(-2.32, 0.44, 0.05, -1.28, 0.5, 0.52, C.wood, o), e(-2.2, 0.5, 0.1, -1.4, 0.56, 0.48, CLOTHS.moss, TAILC);
    w(1.0, 1.2, 0.045, 1.9, 1.85, 0.07, C.wood, soft), w(1.05, 1.25, 0.07, 1.85, 1.8, 0.075, [0.28, 0.34, 0.33], TAILC);
    for (let i = 0; i < 5; i++) w(1.12 + i * 0.15, 1.4 + 0.2 * hash(i * 5), 0.075, 1.16 + i * 0.15, 1.44 + 0.2 * hash(i * 5), 0.09, [C.red, RIM, [0.8, 0.75, 0.6]][i % 3], soft);
    pipeRun(r, [[-11, 2.3, 2.3], [-3.5, 2.3, 2.3]], 0.05, C.teal, { joints: 2.1 }), puddle(r, -4.3, -1.3, 0.5, 0.4);
    footDirt(r, -8.6, 1.15, -4, 1.15, 0, 8), footDirt(r, -8.6, -1.2, -4, -1.2, 0, 8);
  }
  yield;
  // ---- the helm: her seat, a wheel worn to brass, glass in front ----
  {
    const r = helm,
      W = { c: C.teal, worn: 0.1, mix: 0.1, top: 2.21, plate: 1.2 };
    deckAndRoof(r, -15, -2, -11.5, 2, h, { plate: 1.2, worn: 0.9, c: [0.27, 0.24, 0.23], roof: [0.2, 0.2, 0.19] });
    const w = hullWall(r, "W", -15, -2, 2, h, [[-1.7, 1.7, 2.02, 0.98]], W),
      n = hullWall(r, "N", -2, -15, -11.5, h, [[-14.5, -13.1, 2.0, 1.05]], W),
      s = hullWall(r, "S", 2, -15, -11.5, h, [[-14.5, -13.1, 2.0, 1.05]], W);
    hullWall(r, "E", -11.5, -2, 2, h, [[-0.75, 0.75, 2.1]], W);
    tailPane(w, 0, 0.98, 2.02, 3.4, 3), tailPane(n, -13.8, 1.05, 2.0, 1.4, 1), tailPane(s, -13.8, 1.05, 2.0, 1.4, 1);
    // the console under the glass: a slope of old switches, dials, two small screens that still work
    r.box(-14.9, 0, -1.75, -14.25, 0.82, 1.75, [0.22, 0.21, 0.23], o), r.box(-14.95, 0.82, -1.8, -14.2, 0.88, 1.8, C.wood, o);
    for (let i = 0; i < 26; i++) { const zz = -1.62 + (i % 13) * 0.25, xx = -14.42 - (i > 12 ? 0.16 : 0), k = hash(i * 2.3); if (k < 0.16 || Math.abs(zz) < 0.3) continue; r.box(xx, 0.88, zz, xx + 0.05, 0.9 + 0.05 * k, zz + 0.05, k > 0.8 ? C.red : [0.55, 0.52, 0.46], soft); if (k > 0.72) Object.assign(r.box(xx - 0.005, 0.88, zz + 0.08, xx + 0.03, 0.893, zz + 0.115, [1, 0.6, 0.24], { glow: 0.12, solid: false }), { lampless: true }); } // prettier-ignore
    for (const [zz, c] of [[-1.05, [0.95, 0.55, 0.2]], [1.05, [0.35, 0.8, 0.75]]]) (r.box(-14.86, 0.88, zz - 0.26, -14.62, 1.24, zz + 0.26, [0.3, 0.27, 0.25], o), r.box(-14.625, 0.93, zz - 0.21, -14.612, 1.19, zz + 0.21, c, { kind: "screen", wear: 0.6, solid: false }));
    r.lamp(-14.45, 1.06, 0.9, { dir: [0.9, -0.3, 0], power: 2, reach: 3, c: [0.4, 0.85, 0.8], pure: true, shadow: false, fill: 0.4 }).bare = true;
    // the wheel, on its post
    r.box(-13.98, 0, -0.07, -13.84, 0.86, 0.07, [0.24, 0.22, 0.24], o);
    const wh = new Mover("wheel", r, [-13.78, 1.0, 0]);
    for (let i = 0; i < 12; i++) wh.box(-0.017 - 0.0015 * (i % 2), 0.27, -0.09, 0.017 + 0.0015 * (i % 2), 0.312, 0.09, [0.6, 0.42, 0.18], { wear: 1, solid: false, turn: [(i / 12) * 6.2832, 0, 0], pivot: [0, 0, 0] });
    for (const [i, q] of [0, 1.0472, 2.0944].entries()) wh.box(-0.011 - 0.002 * i, -0.285, -0.018, 0.011 + 0.002 * i, 0.285, 0.018, C.wood, { wear: 1, solid: false, turn: [q, 0, 0], pivot: [0, 0, 0] });
    wh.box(-0.09, -0.045, -0.045, 0.035, 0.045, 0.045, RIM, soft);
    movers.push(wh), (kit.wheel = wh);
    r.box(-13.98, 0.86, -0.08, -13.82, 1.06, 0.08, [0.24, 0.22, 0.24], o);
    // her seat: patched, a blanket over its back, a mug holder she made
    const [sx, , sz] = G.helm.seat;
    r.box(sx - 0.1, 0, sz - 0.1, sx + 0.12, 0.38, sz + 0.1, 15, o), r.box(sx - 0.26, 0.36, sz - 0.28, sx + 0.27, 0.46, sz + 0.28, C.red, { wear: 1 });
    r.box(sx + 0.24, 0.44, sz - 0.27, sx + 0.34, 1.28, sz + 0.27, C.red, { wear: 1, turn: [0, 0, -0.1], pivot: [sx + 0.28, 0.46, sz] }), r.box(sx + 0.34, 0.72, sz - 0.29, sx + 0.44, 1.37, sz + 0.24, CLOTHS.moss, { ...TAILC, turn: [0, 0, -0.1], pivot: [sx + 0.28, 0.46, sz] });
    for (const q of [-1, 1]) (r.box(sx - 0.22, 0.66, sz + q * 0.32 - 0.04, sx + 0.24, 0.71, sz + q * 0.32 + 0.04, C.wood, soft), r.box(sx + 0.1, 0.42, sz + q * 0.32 - 0.02, sx + 0.14, 0.66, sz + q * 0.32 + 0.02, 15, soft));
    modelAt(r, "mug", sx - 0.12, 0.71, sz + 0.32, "N");
    kit.dash = wallLamp(s, -12.35, 1.85, { size: 1, power: 4, reach: 4.6, c: [1, 0.55, 0.24], shadow: false });
    kit.helmLamp = tailPendant(r, -13.0, -1.05, 1.92, h - 0.03, { size: 0.2, power: 5.5, reach: 5, c: [1, 0.62, 0.3], shade: C.red, fill: 0.4 }); // (over the charts she keeps by her knee)
    r.lamp(-14.45, 1.08, -0.9, { dir: [0.9, -0.3, 0], power: 2, reach: 3, c: [1, 0.55, 0.22], shadow: false, fill: 0.5 }).bare = true;
    wallLamp(n, -12.35, 1.85, { size: 1, lamp: false });
    // small things over the glass: a string of tags, one for each ship she brought in
    cable(r, [-14.91, 2.06, -1.6], [-14.91, 2.06, 1.6], 0.12);
    for (let i = 1; i < 17; i++) { const t = i / 17, yy = 2.06 - 0.48 * t * (1 - t), zz = lerp(-1.6, 1.6, t); r.box(-14.918, yy - 0.09 - 0.03 * hash(i), zz - 0.02, -14.91, yy - 0.004, zz + 0.02, [RIM, TINNY, C.red, [0.6, 0.56, 0.45]][i % 4], soft); } // prettier-ignore
    modelAt(r, "shelf", -12.3, 1.3, -1.95, "N", { w: 0.9, seed: 4 }), modelAt(r, "chest", -12.3, 0, 1.64, "S", { scale: 0.62 });
  }
  yield;
  // ---- the bunks: three alcoves in a row along the north wall, each with its curtain ----
  {
    const r = bunks,
      W = { c: C.cream, worn: 0.12, mix: 0.12, top: 2.21, plate: 1.4 };
    deckAndRoof(r, -9.5, -6, -4, -3, h, { plate: 1.4, worn: 0.9, c: [0.29, 0.24, 0.22], roof: [0.25, 0.2, 0.17] });
    const n = hullWall(r, "N", -6, -9.5, -4, h, [], W),
      s = hullWall(r, "S", -3, -9.5, -4, h, [[-6.1, -4.9, 2.1]], W),
      w = hullWall(r, "W", -9.5, -6, -3, h, [], W),
      e = hullWall(r, "E", -4, -6, -3, h, [], W);
    kit.curtains = [];
    for (let i = 0; i < 3; i++) {
      const u = -9.42 + i * 1.78, // (each alcove 1.7 long)
        c = [CLOTHS.rust, CLOTHS.teal, CLOTHS.wine][i];
      for (const p of i ? [u - 0.07] : []) n(p, 0, 0.05, p + 0.06, 2.12, 0.98, C.wood, o);
      n(u, 0, 0.06, u + 1.7, 0.3, 0.92, tailDim(C.wood, 0.8), o), n(u + 0.3, 0.12, 0.92, u + 1.4, 0.24, 0.94, C.wood, soft);
      tailCot(n, u + 0.02, { l: 1.64, hung: true, c, made: i > 0 });
      n(u, 1.56, 0.05, u + 1.68, 1.59, 0.3, C.wood, soft);
      for (let j = 0; j < (i ? 3 : 6); j++) n(u + 0.1 + j * 0.22, 1.59, 0.1, u + 0.22 + j * 0.22, 1.68 + 0.12 * hash(i * 7 + j), 0.2, [C.red, C.cream, C.teal, TINNY][(i + j) % 4], soft);
      n(u - 0.02, 2.08, 0.93, u + 1.72, 2.12, 0.99, C.wood, soft);
      // the curtain: drawn before a bunk where nobody sleeps, pushed aside at yours and where someone moved in
      const m = new Mover("curtain" + i, r, [0, 0, 0]),
        q = new Mover("curtainBack" + i, r, [0, 0, 0]);
      for (const [mv, from, to] of [[m, u, u + 1.68], [q, u + 1.42, u + 1.68]]) tailCut(from, to, mv === m ? 0.11 : 0.05, (p, t, k) => mv.box(p, 0.34 + 0.02 * hash(p * 9), -6 + 0.93 + 0.022 * (k % 2), t, 2.08, -6 + 0.955 + 0.022 * (k % 2), tailDim(c, 0.8 + 0.3 * (k % 2)), { kind: "cloth", solid: false })); // prettier-ignore
      movers.push(m, q), kit.curtains.push([m, q]);
    }
    wallLamp(n, -8.0, 1.3, { size: 0.8, power: 1.8, reach: 2.8, c: [1, 0.6, 0.28], shadow: false });
    kit.bunkLamp = ceilingLamp(r, -6.6, -4.1, h, { w: 0.5, d: 0.3, power: 5, reach: 6, fill: 0.4, c: [1, 0.62, 0.32] });
    modelAt(r, "locker", -4.06, 0, -5.2, "E"), modelAt(r, "locker", -4.06, 0, -4.5, "E"), modelAt(r, "bedroll", -9.2, 0, -3.35, "W");
    s(-8.9, 1.62, 0.045, -6.9, 1.7, 0.08, C.wood, soft);
    for (let i = 0; i < 5; i++) { const u = -8.75 + i * 0.42, c = [CLOTHS.grey, CLOTHS.rust, CLOTHS.moss, CLOTHS.night, CLOTHS.sand][i]; s(u, 1.57, 0.08, u + 0.03, 1.62, 0.15, RIM, soft); if (i % 4 !== 3) (s(u - 0.17, 0.85 + 0.1 * hash(i), 0.07, u + 0.19, 1.57, 0.16, c, TAILC), s(u - 0.2, 1.0, 0.08, u - 0.14, 1.5, 0.17, tailDim(c, 0.85), TAILC)); } // prettier-ignore
    paperSheet(w, -4.4, 1.55, 0.3, 0.38, 21), paperSheet(w, -3.9, 1.5, 0.22, 0.28, 32), handDirt(e, -3.5, 1.2, 0.4, 0.5);
  }
  yield;
  // ---- the winch: the drum, the line that brought everything home, the bench ----
  {
    const r = winch,
      W = { c: [0.33, 0.29, 0.28], worn: 0.3, mix: 0.3, top: 2.21, plate: 1.25 };
    deckAndRoof(r, -9, 3, -4, 6.5, h, { plate: 1.25, worn: 1, c: [0.25, 0.22, 0.22], roof: [0.17, 0.16, 0.18] });
    const s = hullWall(r, "S", 6.5, -9, -4, h, [[-8.75, -7.45, 2.05, 0.7]], { ...W, plain: [[-7.4, -5]] }),
      n = hullWall(r, "N", 3, -9, -4, h, [[-8, -6.7, 2.1]], W),
      w = hullWall(r, "W", -9, 3, 6.5, h, [], W),
      e = hullWall(r, "E", -4, 3, 6.5, h, [], W);
    tailPane(s, -8.1, 0.7, 2.05, 1.3, 0);
    // the frame, the drum with its turns of line, the motor, a brake you lean on
    for (const x of [-8.72, -7.5]) (r.box(x, 0, 4.3, x + 0.12, 0.9, 5.2, [0.5, 0.33, 0.12], { kind: "hazard", wear: 1 }), r.box(x - 0.03, 0, 4.15, x + 0.15, 0.1, 5.35, 15, o));
    const dr = new Mover("drum", r, [-8.05, 0.78, 4.75]);
    for (let i = 0; i < 8; i++) for (const [x0, x1, k, c] of [[-0.55, -0.49, 0.44, C.red], [0.43, 0.49, 0.44, C.red], [-0.49, 0.43, 0.3, [0.55, 0.38, 0.16]]]) dr.box(x0 - 0.002 * (i % 2), k - 0.05, -k * 0.415, x1 + 0.002 * (i % 2), k, k * 0.415, tailDim(c, 0.85 + 0.2 * (i % 2)), { wear: 1, solid: false, turn: [(i / 8) * 6.2832, 0, 0], pivot: [0, 0, 0] }); // prettier-ignore
    for (let i = 0; i < 14; i++) for (let j = 0; j < 8; j++) dr.box(-0.47 + i * 0.064, 0.3, -0.128, -0.43 + i * 0.064, 0.325, 0.128, [0.62, 0.45, 0.2], { kind: "cloth", solid: false, turn: [(j / 8) * 6.2832, 0, 0], pivot: [0, 0, 0] });
    for (let i = 0; i < 4; i++) for (const x of [-0.52, 0.46]) dr.box(x - 0.006 - 0.002 * i, -0.42, -0.04, x + 0.006 + 0.002 * i, 0.42, 0.04, tailDim(C.red, 0.7), { wear: 1, solid: false, turn: [(i * Math.PI) / 4, 0, 0], pivot: [0, 0, 0] });
    movers.push(dr), (kit.drum = dr);
    r.box(-8.6, 0.3, 4.3, -7.5, 0.34, 5.2, 15, o); // (what keeps you off the drum)
    r.box(-8.6, 0, 4.4, -7.5, 1.0, 4.46, 15, { solid: true, hidden: true, rim: 0, wear: 1 });
    cable(r, [-8.05, 1.09, 4.78], [-8.05, 1.62, 6.36], 0, [0.62, 0.45, 0.2], 0.014), r.box(-8.2, 1.55, 6.3, -7.9, 1.72, 6.42, 15, soft), cable(r, [-8.2, 2.05, 6.36], [-8.05, 1.7, 6.36], 0, 15, 0.02);
    r.box(-7.38, 0, 4.35, -6.98, 0.55, 5.15, C.teal, o), r.box(-7.34, 0.55, 4.45, -7.02, 0.6, 5.05, 15, o);
    kit.brake = r.box(-7.2, 0.58, 4.68, -7.15, 1.12, 4.73, C.red, { wear: 1, solid: false, turn: [0.2, 0, 0] });
    // the bench for rigs: three trays, tools on the wall behind, a lamp with its arm
    modelAt(r, "bench", -6.4, 0, 6.42, "S", { w: 2.1 });
    for (const [x, y, z] of G.bench.slots) (r.box(x - 0.24, 0.74, z - 0.17, x + 0.24, 0.755, z + 0.17, [0.24, 0.27, 0.28], soft), [[x - 0.24, z - 0.17, x + 0.24, z - 0.155], [x - 0.24, z + 0.155, x + 0.24, z + 0.17]].forEach(q => r.box(q[0], 0.755, q[1], q[2], 0.785, q[3], RIM, soft)));
    s(-7.3, 1.22, 0.045, -5.4, 1.95, 0.07, C.wood, soft);
    for (let i = 0; i < 9; i++) { const u = -7.2 + i * 0.2, l = 0.2 + 0.28 * hash(i * 3.1); s(u, 1.85 - l, 0.07, u + 0.03, 1.85, 0.1, [WORN, C.wood, C.red][i % 3], soft), s(u - 0.03, 1.85 - l - 0.07, 0.07, u + 0.06, 1.85 - l, 0.105, STEEL, soft), s(u, 1.86, 0.07, u + 0.03, 1.88, 0.12, RIM, soft); } // prettier-ignore
    kit.bench = tailPendant(r, -6.4, 5.85, 1.75, h - 0.03, { size: 0.24, power: 5, reach: 5, c: [1, 0.72, 0.42], shade: C.red });
    wallLamp(w, 3.6, 1.95, { size: 1.1, power: 2.4, reach: 4, c: [1, 0.4, 0.15], shadow: false });
    // spare line, hooks, a heap she means to sort one day
    for (const [u, k] of [[3.7, 0.26], [4.4, 0.22]]) for (const q of [-1, 1]) (e(u - k * 1.0, 1.45 + q * k - 0.03, 0.02, u + k * 1.0, 1.45 + q * k + 0.03, 0.15, [0.6, 0.42, 0.18], TAILC), e(u + q * k - 0.03, 1.45 - k * 0.8, 0.045, u + q * k + 0.03, 1.45 + k * 0.8, 0.15, [0.56, 0.39, 0.16], TAILC)); // prettier-ignore
    modelAt(r, "scrapHeap", -4.65, 0, 3.75, "E", { scale: 0.85 }), modelAt(r, "stool", -5.5, 0, 5.1, "N"), modelAt(r, "toolTray", -5.1, 0, 6.25, "S"), floorGrate(r, -8.6, 5.4, -7.5, 6.3);
    streaks(n, -5, 2.1, 0.5, 1.2, 0.045);
  }
  yield;
  // ---- the shelf fills with what you brought home ----
  kit.things = [];
  kit.fill = () => {
    const H = tailKept().home || [];
    kit.things.forEach((m, i) => {
      const id = H[i];
      if (m.of === id) return;
      m.of = id;
      m.list.length = 0;
      m.hidden = !id || !THINGS[id];
      if (!m.hidden) (THINGS[id].make(m), m.list.forEach(b => (b.solid = false)));
      m.hard = null;
      m.dirty = true;
    });
  };
  for (const at of G.shelf) {
    const m = new Mover("kept", cabin, at);
    m.of = "";
    m.hidden = true;
    movers.push(m), kit.things.push(m);
  }
  const U = (at, k, more = {}) => ({ at, near: 2, say: () => G[k + "Say"]() || "", go: () => G[k + "Go"](), ...more });
  return {
    name: "The Marrow",
    rooms,
    movers,
    doors,
    tug: kit,
    space: typeof tailSpace === "function" ? yield* tailSpace() : undefined,
    portals: [
      { rooms: [cabin, lock], box: [-3.55, 0, -0.5, -2.95, 2.05, 0.5], door: doors.ship },
      { rooms: [cabin, helm], box: [-11.55, 0, -0.75, -10.95, 2.1, 0.75] },
      { rooms: [cabin, bunks], box: [-6.1, 0, -3.05, -4.9, 2.1, -2.45] },
      { rooms: [cabin, winch], box: [-8, 0, 2.45, -6.7, 2.1, 3.05] },
    ],
    spawn: [-8.9, -0.7, 0],
    spots: { chart: [-7.2, 1.2], helm: [-12.3, 1.0], bunk: G.bunk.stand, bench: G.bench.stand, winch: G.winch.stand, lock: [-1.5, 0] },
    uses: [
      U([-7.2, 0.9, 0], "chart", { near: 2.2 }),
      U([-13.8, 1.05, 0], "helm"),
      U([-6.4, 0.85, 6.1], "bench", { touch: { at: [-6.4, 0.745, 5.86], n: [0, 1, 0], form: "flat", hold: 0.25 } }),
      U([-8.45, 0.6, -5.4], "bunk"),
    ],
    ready() {
      doorUse(doors.ship), doorUse(doors.tail);
      kit.fill();
      const lived = tailKept().guests || []; // (who sleeps in the second and third bunk: ids or null)
      kit.curtains.forEach(([m, q], i) => ((m.hidden = !i || !!lived[i - 1]), (q.hidden = !m.hidden)));
    },
    tick(dt) {
      if (typeof tailTugTick === "function") tailTugTick(dt, kit);
      kit.fire.on = 0.86 + 0.14 * Math.sin((kit.t = (kit.t || 0) + dt) * 7.3) * Math.sin(kit.t * 3.1);
    },
  };
});
// the winch runs (dv: turns a second, + pays out, - winds in); call it every frame while she hauls somebody home
function tailWinch(kit, dv, dt) {
  const m = kit.drum;
  m.turn = (m.turn || 0) + dv * dt * 6.2832;
  const c = Math.cos(m.turn),
    s = Math.sin(m.turn);
  m.mat ||= new Float32Array(16);
  m.mat.set([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, m.at[0], m.at[1], m.at[2], 1]);
}

// (the last of the Yards' files: now every hull has its own `built`, and each gets the common end of it. See tailDressDeck in hulls.js)
for (const h of Object.values(TAIL.hulls)) {
  const own = h.built;
  h.built = function* (W) {
    if (own) yield* tailRun(own, W);
    yield* tailDressDeck(W);
  };
}

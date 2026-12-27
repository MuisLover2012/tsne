// ===== the Dry Cell: the bar at the bottom of the Well. Low, smoky, orange; run on old parts. Metres =====
// PLAN (x east 0..13, z south 0..9, 2.5 high):
//   north wall   the counter x 2.4..7.2 (front z 2.25), the keeper's aisle and the bottles behind it; the back room's door at x 10.2
//   east half    Kesh's card table, middle (10.2, 5.5), a low lamp over it. You sit east, looking west over the whole room
//   west half    the round table at (4.6, 5.4) where the man with the case sits, his face to the door; the dead machine on the south wall
//   south wall   the door to the stair at x 2.1, with a small porch behind it; the patched bench x 5.9..8.5 and its table (7.2, 7.72)
// Who is there and what they do: content/bar-life.js. The card game: js/25-cards.js (it reads `cards` below).
addPlaceSteps("bar", function* () {
  const PI = Math.PI,
    H = 2.5,
    movers = [],
    rooms = {},
    doors = {},
    portals = [],
    ticks = [],
    LAMP = [1, 0.62, 0.3],
    WARM = [1, 0.7, 0.42],
    COLD = [0.55, 0.7, 0.95],
    WALL = [0.36, 0.3, 0.27],
    WOOD = [0.34, 0.21, 0.14],
    HIDE = [0.42, 0.16, 0.12],
    room = (name, bounds, amb, haze) => (((rooms[name] = new Room(name, bounds, amb)).haze = haze), rooms[name]),
    hole = x => [x - 0.64, x + 0.64, 2.17];

  // a lamp on a cable: a tin hood with its glass at height y. o: r how wide, c, and what a lamp takes
  function hangLamp(r, x, z, y, h, o = {}) {
    const w = o.r || 0.19,
      tin = o.tin || [0.24, 0.3, 0.27];
    r.box(x - 0.05, h - 0.08, z - 0.05, x + 0.05, h - 0.038, z + 0.05, 15, SOFT);
    r.box(x - 0.006, y + 0.2, z - 0.006, x + 0.006, h - 0.08, z + 0.006, BLACK, SOFT);
    r.box(x - 0.05, y + 0.13, z - 0.05, x + 0.05, y + 0.2, z + 0.05, 15, SOFT);
    r.box(x - w * 0.7, y + 0.075, z - w * 0.7, x + w * 0.7, y + 0.13, z + w * 0.7, tin, SOFT);
    r.box(x - w, y + 0.025, z - w, x + w, y + 0.075, z + w, tin, { solid: false, wear: 1 });
    const face = r.box(x - w * 0.4, y, z - w * 0.4, x + w * 0.4, y + 0.026, z + w * 0.4, o.dead ? [0.2, 0.18, 0.16] : [1, 0.82, 0.55], o.dead ? SOFT : { glow: 0.4, solid: false }); // prettier-ignore
    return o.dead ? null : r.lamp(x, y - 0.03, z, { power: 4.5, reach: 5.5, cone: 158, c: LAMP, fill: 0.3, ...o, face });
  }
  // strips of tape and a sewn patch on a seat or a back lying flat at height y
  function patched(r, x, z, y, w, d, seed) {
    const a = hash(seed) * 0.5 - 0.25;
    r.box(x - w / 2, y, z - d / 2, x + w / 2, y + 0.004, z + d / 2, [0.31, 0.25, 0.19], { kind: "cloth", solid: false, turn: [0, a, 0] });
    for (const s of [-1, 1])
      r.box(x + s * w * 0.45 - 0.02, y + 0.004, z - d * 0.62, x + s * w * 0.45 + 0.02, y + 0.006, z + d * 0.62, [0.5, 0.47, 0.42], { kind: "rubber", solid: false, turn: [0, a + s * 0.08, 0], pivot: [x, y, z] }); // prettier-ignore
  }

  // ---- the room itself ----
  const bar = room("bar", [0, -0.2, 13, 9.2], [0.075, 0.055, 0.06], 0.009),
    WORN = 0.42;
  deckAndRoof(bar, 0, 0, 13, 9, H, { plate: 1.25, worn: 0.95, c: [0.25, 0.23, 0.26], roof: [0.17, 0.14, 0.17], gone: [[7.6, 4.2], [1.6, 2.1]], hang: [[11.9, 7.7]] }); // prettier-ignore
  const n = hullWall(bar, "N", 0, 0, 13, H, [hole(10.2)], { c: WALL, mix: 0.3, worn: WORN, top: 2.12, plain: [[2, 7.6], [8.2, 9], [11.2, 12.4]] }),
    s = hullWall(bar, "S", 9, 0, 13, H, [hole(2.1)], { c: WALL, mix: 0.35, worn: WORN, top: 2.12, plain: [[3.4, 9.2]] }),
    w = hullWall(bar, "W", 0, 0, 9, H, [], { c: WALL, mix: 0.35, worn: WORN, top: 2.12, plain: [[4.6, 6.2]] }),
    e = hullWall(bar, "E", 13, 0, 9, H, [], { c: WALL, mix: 0.4, worn: WORN, top: 2.12, plain: [[4.8, 6.4], [1.4, 2.4]] });
  // ribs and beams: the hull over your head
  for (const x of [4.3, 8.6]) (wallRib(n, x, H, { dark: true }), wallRib(s, x === 8.6 ? 9.1 : 3.72, H, { dark: true }));
  for (const x of [1.4, 4.3, 8.6, 11.8]) roofBeam(bar, x, 0.2, 8.8, H);
  // the pipes: two along the south wall, one across the room, all of them old
  pipe(bar, [0, 2.36, 8.82], [13, 2.36, 8.82], 0.075, [0.36, 0.27, 0.22], { joints: 2.6 });
  pipe(bar, [0, 2.2, 8.86], [13, 2.2, 8.86], 0.045, [0.18, 0.3, 0.31], { joints: 4.1 });
  pipe(bar, [0, 2.24, 3.6], [13, 2.24, 3.6], 0.06, [0.33, 0.24, 0.2], { joints: 3.2 });
  for (const x of [1.4, 4.3, 8.6, 11.8]) bar.box(x - 0.03, 2.3, 3.57, x + 0.03, 2.42, 3.63, 15, SOFT);
  for (const x of [0.6, 2.9, 5.2, 7.5, 9.8, 12.4]) (s(x - 0.02, 2.1, 0, x + 0.02, 2.46, 0.03, 15, SOFT), s(x - 0.02, 2.27, 0.03, x + 0.02, 2.29, 0.2, 15, SOFT)); // prettier-ignore
  valvePipe(e, 7.9, H - 0.04, { c: [0.34, 0.26, 0.22] });
  fuseBox(e, 1.9, 1.15, H - 0.04, { open: true });
  valvePipe(w, 1.0, H - 0.04, { c: [0.2, 0.3, 0.31] });
  dampStain(bar, 12.1, 8.2, 1.1, 0.9);
  floorPatch(bar, 5.6, 3.35, 6.9, 4.1);
  floorPatch(bar, 1.3, 6.4, 2.6, 7.2, [0.24, 0.26, 0.3]);
  tapedCable(bar, 8.2, 3.0, 8.24, 8.6);
  floorGrate(bar, 1.5, 7.95, 2.7, 8.75);
  roofGrille(bar, 6.2, 5.6, H - 0.04, 0.9, 0.5);

  yield;
  // ---- the counter: a worn steel top on a front of welded plates, a foot rail, a lift at its west end ----
  {
    const x0 = 2.4,
      x1 = 7.2,
      top = 1.08;
    bar.box(x0, 0, 1.62, x1, top - 0.06, 2.02, [0.2, 0.17, 0.18], { wear: 0.9 });
    bar.box(x0 - 0.05, top - 0.06, 1.55, x1 + 0.05, top, 2.25, [0.43, 0.32, 0.23], { wear: 1, rim: 1 });
    bar.box(x0 - 0.05, top - 0.09, 2.21, x1 + 0.05, top - 0.06, 2.25, RIM, SOFT);
    for (let i = 0; i < 6; i++) {
      const a = x0 + i * 0.8 + 0.03,
        b = a + 0.74;
      bar.box(a, 0.14, 2.02, b, top - 0.12, 2.045, i === 3 ? [0.27, 0.29, 0.27] : [0.33, 0.24, 0.2], { wear: 1, solid: false });
      for (const [u, v] of [[a + 0.05, 0.2], [b - 0.07, 0.2], [a + 0.05, 0.86], [b - 0.07, 0.86]]) bar.box(u, v, 2.045, u + 0.02, v + 0.02, 2.052, RIM, SOFT); // prettier-ignore
    }
    bar.box(x0, 0, 2.02, x1, 0.12, 2.04, 15, SOFT);
    pipe(bar, [x0 + 0.05, 0.2, 2.14], [x1 - 0.05, 0.2, 2.14], 0.022, [0.55, 0.4, 0.26]);
    for (let x = x0 + 0.3; x < x1; x += 1.06) bar.box(x - 0.015, 0.15, 2.04, x + 0.015, 0.215, 2.14, 15, SOFT);
    // the back of the bar: a low cupboard, three shelves of bottles with a warm strip under each
    n(2.7, 0, 0.06, 7.0, 0.9, 0.42, [0.22, 0.18, 0.18], { wear: 0.9 });
    n(2.66, 0.9, 0.06, 7.04, 0.94, 0.45, [0.36, 0.26, 0.19], { wear: 1 });
    for (let x = 2.76; x < 6.9; x += 0.706) (n(x, 0.1, 0.42, x + 0.66, 0.84, 0.432, WOOD, { wear: 1, solid: false }), n(x + 0.28, 0.72, 0.432, x + 0.38, 0.74, 0.45, 13, SOFT)); // prettier-ignore
    const glass = [[0.42, 0.24, 0.1], [0.16, 0.3, 0.24], [0.5, 0.33, 0.13], [0.3, 0.13, 0.1], [0.2, 0.28, 0.33], [0.46, 0.4, 0.3]]; // prettier-ignore
    for (const [row, y] of [1.22, 1.58, 1.93].entries()) {
      for (const [a, b] of [[2.75, 4.02], [4.6, 6.95]]) {
        n(a, y - 0.03, 0.02, b, y, 0.26, [0.3, 0.2, 0.14], { wear: 1, solid: false });
        for (let x = a + 0.15; x < b; x += 0.62) n(x, y - 0.12, 0, x + 0.025, y - 0.03, 0.2, 15, SOFT);
        for (let x = a + 0.09, i = 0; x < b - 0.06; x += 0.095 + 0.05 * hash(x * 7 + row), i++) {
          const q = hash(x * 13.7 + row * 3.1);
          if (q < 0.16) continue; // (a gap: somebody drank it)
          if (row === 2 && q > 0.8) modelAt(bar, "mug", x, y, 0.09, "N", { c: q > 0.9 ? [0.45, 0.27, 0.18] : undefined });
          else modelAt(bar, "bottle", x, y, 0.09, "N", { c: glass[Math.floor(q * 97) % 6], scale: 0.82 + 0.3 * hash(q * 31) });
        }
      }
      if (row < 2) for (const [a, b] of [[2.8, 3.98], [4.65, 6.9]]) {
          const dim = row === 1 && a > 4,
            face = n(a, y + 0.323, 0.03, b, y + 0.336, 0.05, dim ? [0.25, 0.2, 0.17] : [1, 0.66, 0.34], dim ? SOFT : { glow: 0.3, solid: false });
          if (!dim) bar.lamp((a + b) / 2, y + 0.29, 0.2, { dir: [0, -0.8, 0.6], power: 1.7, reach: 2.6, cone: 165, c: LAMP, fill: 0.5, shadow: false, face, ...(row ? { fail: "dip", failing: 0.3 } : {}) }); // prettier-ignore
        }
    }
    // the still at the east end of the aisle: a boiler, a coil, a tap
    const [kx, kz] = [7.75, 0.55];
    disc((...q) => bar.box(...q), kx, kz, 0.3, 0.16, 1.2, [0.45, 0.27, 0.17], { rim: 0.4, wear: 1 });
    disc((...q) => bar.box(...q), kx, kz, 0.315, 0.3, 0.35, 15, SOFT);
    disc((...q) => bar.box(...q), kx, kz, 0.315, 0.98, 1.03, 15, SOFT);
    disc((...q) => bar.box(...q), kx, kz, 0.17, 1.2, 1.36, [0.4, 0.24, 0.16], { rim: 0.4, wear: 1 });
    for (const q of [-0.2, 0.14]) for (const p of [-0.2, 0.14]) bar.box(kx + q, 0, kz + p, kx + q + 0.06, 0.16, kz + p + 0.06, 15);
    pipeRun(bar, [[kx, 1.36, kz], [kx, 1.7, kz], [kx, 1.7, 0.04]], 0.035, [0.52, 0.33, 0.2]); // prettier-ignore
    bar.box(kx - 0.02, 0.4, kz + 0.29, kx + 0.02, 0.44, kz + 0.38, 13, SOFT);
    modelAt(bar, "bucket", kx, 0, kz + 0.31, "N", { scale: 0.8 });
    // on the counter: what a night leaves
    modelAt(bar, "mug", 3.0, top, 1.78, "N", { c: [0.45, 0.27, 0.18] });
    modelAt(bar, "bottle", 3.25, top, 1.7, "N", { c: glass[0] });
    modelAt(bar, "mug", 6.75, top, 1.92, "S");
    modelAt(bar, "tray", 6.2, top, 1.68, "N");
    modelAt(bar, "cellRow", 5.35, top, 1.62, "N", { n: 4, lit: 2 });
    hangLamp(bar, 3.5, 1.95, 1.78, H, { power: 4.2, reach: 5, fail: "dip", failing: 0.2 });
    hangLamp(bar, 4.85, 1.95, 1.78, H, { dead: true });
    hangLamp(bar, 6.2, 1.95, 1.78, H, { power: 4.6, reach: 5.2 });
    // the stools: a post on a plate, a round patched seat 0.72 up; one has lost its seat
    for (const [i, x] of [3.0, 3.9, 4.8, 5.7, 6.6].entries()) {
      const z = 2.72,
        gone = i === 3;
      disc((...q) => bar.box(...q), x, z, 0.19, 0, 0.02, 15, { wear: 1 });
      bar.box(x - 0.028, 0.02, z - 0.028, x + 0.028, 0.66, z + 0.028, [0.4, 0.37, 0.38], { wear: 1 });
      bar.box(x - 0.13, 0.24, z - 0.012, x + 0.13, 0.26, z + 0.012, 15, SOFT);
      if (gone) bar.box(x - 0.09, 0.66, z - 0.09, x + 0.09, 0.67, z + 0.09, 15, SOFT);
      else {
        disc((...q) => bar.box(...q), x, z, 0.175, 0.66, 0.72, i % 2 ? [0.3, 0.17, 0.13] : HIDE, { kind: "rubber", wear: 0.8 });
        disc((...q) => bar.box(...q), x, z, 0.182, 0.665, 0.685, RIM, SOFT);
        if (i !== 1) patched(bar, x + 0.03, z, 0.72, 0.13, 0.1, i * 3.3);
      }
    }
  }

  yield;
  // ---- Kesh's card table: a round steel top with a rubber mat let into it, on one thick foot ----
  const CT = [10.2, 5.5],
    TOP = 0.74;
  {
    const [x, z] = CT;
    disc((...q) => bar.box(...q), x, z, 0.64, 0.7, TOP - 0.004, [0.36, 0.24, 0.16], { rim: 0, wear: 0.6, seed: 9 });
    disc((...q) => bar.box(...q), x, z, 0.57, TOP - 0.004, TOP, [0.05, 0.078, 0.076], { rim: 0, kind: "rubber", solid: false, seed: 5 });
    disc((...q) => bar.box(...q), x, z, 0.655, 0.685, 0.7, RIM, { rim: 0, solid: false });
    bar.box(x - 0.3, 0.64, z - 0.3, x + 0.3, 0.685, z + 0.3, 15);
    bar.box(x - 0.075, 0.05, z - 0.075, x + 0.075, 0.64, z + 0.075, [0.26, 0.25, 0.29], { wear: 1 });
    bar.box(x - 0.3, 0, z - 0.07, x + 0.3, 0.05, z + 0.07, 15);
    bar.box(x - 0.07, 0, z - 0.3, x + 0.07, 0.052, z + 0.3, 15);
    // yours is the empty chair, pushed out a little; the cards are drawn by js/25-cards.js
    for (const [dx, dz, side, c] of [[1.06, 0, "E", HIDE], [-1.0, 0, "W", [0.34, 0.25, 0.17]], [0, -1.0, "N", [0.26, 0.29, 0.26]], [0, 1.0, "S", HIDE]]) { // prettier-ignore
      modelAt(bar, "chair", x + dx, 0, z + dz, side, { c });
      patched(bar, x + dx * 0.77, z + dz * 0.77, 0.45, 0.16, 0.12, dx * 5 + dz * 3);
    }
    hangLamp(bar, x, z, 1.86, H, { r: 0.27, power: 6, reach: 6.5, cone: 165, c: [1, 0.76, 0.5], pure: true, fill: 0.34, tin: [0.36, 0.2, 0.13] }); // (its own colour, so that the suits can be told apart)
  }

  yield;
  // ---- the round table in the west half ----
  {
    const [x, z] = [4.6, 5.4];
    modelAt(bar, "roundTable", x, 0, z, "N");
    modelAt(bar, "chair", x, 0, z - 1.12, "N", { c: [0.3, 0.2, 0.15] }); // (his: he looks at the door, so whoever comes in sees his face; far enough out to get in between)
    modelAt(bar, "chair", x, 0, z + 0.9, "S", { c: HIDE });
    hangLamp(bar, x, z, 1.7, H, { power: 4.8, reach: 6, fill: 0.5 });
  }
  yield;
  // ---- the bench on the south wall, hide on a steel box, more tape than hide; its table and a chair ----
  {
    const [a, b] = [5.9, 8.5];
    s(a, 0, 0.06, b, 0.36, 0.56, [0.2, 0.18, 0.2], { wear: 1 });
    for (let i = 0; i < 4; i++) {
      const p = a + i * 0.65,
        c = i === 2 ? [0.3, 0.24, 0.17] : HIDE;
      s(p + 0.008, 0.36, 0.08, p + 0.642, 0.45, 0.62, c, { kind: "rubber", wear: 0.9 });
      s(p + 0.008, 0.52, 0.06, p + 0.642, 1.02, 0.16, c.map(v => v * 0.9), { kind: "rubber", wear: 0.9 });
      if (i !== 1) patched(bar, p + 0.3, 8.6, 0.45, 0.2, 0.14, i * 1.7 + 4);
    }
    s(a, 1.02, 0.04, b, 1.06, 0.18, RIM, { wear: 1 });
    s(6.05, 0.7, 0.16, 6.35, 0.72, 0.165, [0.5, 0.47, 0.42], { solid: false, kind: "rubber", turn: [0, 0, 0.4] });
    modelAt(bar, "roundTable", 7.2, 0, 7.72, "N");
    modelAt(bar, "chair", 7.2, 0, 6.96, "N", { c: [0.24, 0.28, 0.26] });
    modelAt(bar, "bottle", 7.42, TOP, 7.6, "N", { c: [0.42, 0.24, 0.1] });
    modelAt(bar, "bottle", 7.5, TOP, 7.78, "N", { c: [0.16, 0.3, 0.24], scale: 0.9 });
    hangLamp(bar, 7.2, 7.72, 1.72, H, { power: 4.4, reach: 5.4, fill: 0.45, fail: "stutter", failing: 0.5 });
  }
  yield;
  // ---- the dead machine: a game cabinet nobody has fed for years, its glass cracked, its door hanging ----
  {
    const x = 4.85,
      c = [0.2, 0.27, 0.28];
    s(x - 0.42, 0, 0.07, x + 0.42, 1.86, 0.62, c, { wear: 1 });
    s(x - 0.46, 1.86, 0.05, x + 0.46, 1.98, 0.7, [0.36, 0.2, 0.13], { wear: 1 });
    for (const q of [-0.42, 0.36]) s(x + q, 0.06, 0.62, x + q + 0.06, 1.84, 0.66, RIM, { wear: 1, solid: false });
    s(x - 0.33, 1.08, 0.62, x + 0.33, 1.72, 0.632, BLACK, SOFT);
    for (let i = 0; i < 3; i++) (s(x - 0.27 + i * 0.19, 1.2, 0.632, x - 0.11 + i * 0.19, 1.6, 0.64, [0.42, 0.37, 0.28], SOFT), disc((x0, y0, z0, x1, y1, z1, col, o) => s(x0, z0, y0, x1, z1, y1, col, o), x - 0.19 + i * 0.19, 1.4 + 0.06 * (i - 1), 0.045, 0.64, 0.646, [[0.5, 0.13, 0.1], [0.12, 0.3, 0.3], [0.55, 0.34, 0.12]][i], SOFT)); // prettier-ignore
    for (const [u, v, l, t] of [[0.02, 1.42, 0.5, 0.9], [0.1, 1.35, 0.32, -0.5], [-0.08, 1.52, 0.28, 0.25]]) s(x + u - l / 2, v - 0.004, 0.647, x + u + l / 2, v + 0.004, 0.65, [0.6, 0.6, 0.58], { solid: false, rim: 0, turn: [0, 0, t] }); // prettier-ignore
    s(x - 0.36, 0.86, 0.62, x + 0.36, 0.98, 0.76, 15, { wear: 1, solid: false });
    s(x + 0.2, 0.98, 0.66, x + 0.25, 1.02, 0.71, [0.6, 0.18, 0.12], SOFT);
    s(x - 0.3, 0.16, 0.62, x + 0.16, 0.76, 0.626, BLACK, SOFT);
    s(x + 0.16, 0.14, 0.62, x + 0.185, 0.78, 1.0, c, { wear: 1, solid: false }); // its hatch, never shut again
    for (let i = 0; i < 3; i++) s(x - 0.24 + i * 0.12, 0.2 + i * 0.05, 0.627, x - 0.225 + i * 0.12, 0.62, 0.66, [[0.45, 0.16, 0.1], [0.12, 0.26, 0.3], BLACK][i], { solid: false, kind: "rubber" }); // prettier-ignore
  }
  yield;
  // ---- by the walls ----
  modelAt(bar, "crateStack", 12.35, 0, 0.3, "N");
  modelAt(bar, "packCrate", 11.6, 0, 0.12, "N");
  modelAt(bar, "bin", 12.6, 0, 3.6, "E");
  modelAt(bar, "crateDump", 12.5, 0, 8.55, "S", { scale: 0.8 });
  modelAt(bar, "potStove", 0.5, 0, 4.0, "W");
  modelAt(bar, "bin", 0.12, 0, 7.6, "W");
  modelAt(bar, "broom", 0.12, 0, 6.9, "W");
  modelAt(bar, "hooks", 0.021, 1.6, 5.4, "W", { cloth: "night" });
  modelAt(bar, "scrap", 10.6, 0, 8.6, "S");
  wallLamp(e, 5.6, 1.78, { power: 1.6, reach: 4, fill: 0.4 });
  wallLamp(w, 6.4, 1.72, { power: 1.3, reach: 3.4, fill: 0.4 });
  wallLamp(s, 11.2, 1.72, { dead: true });
  wallLamp(n, 8.9, 1.72, { power: 1.4, reach: 3.6, fill: 0.4, fail: "dip", failing: 0.3 });
  ceilingLamp(bar, 2.1, 7.2, H, { w: 0.6, d: 0.3, power: 3, reach: 5, c: WARM, fill: 0.24, fail: "stutter", failing: 0.4 });
  ceilingLamp(bar, 10.2, 2.4, H, { w: 0.7, d: 0.3, dead: true });
  // light on the walls behind the tables, so whoever sits there stands out before it; what the years of elbows and backs did
  wallLamp(n, 11.7, 1.72, { shadow: false, power: 2.2, reach: 4.2, fill: 0.5, c: LAMP });
  wallLamp(w, 2.6, 1.72, { shadow: false, power: 2, reach: 4.2, fill: 0.5, c: LAMP, fail: "dip", failing: 0.4 });
  for (const [put, u, v, q, h] of [[s, 7.2, 1.3, 2.3, 0.4], [w, 5.2, 1.1, 0.9, 0.7], [n, 11.1, 1.2, 0.4, 0.6], [n, 9.4, 1.2, 0.3, 0.6], [e, 5.7, 1.2, 1.1, 0.5]]) handDirt(put, u, v, q, h);
  footDirt(bar, 2.1, 7.7, 4.4, 3.2, 0, 14);
  footDirt(bar, 2.6, 3.1, 7, 3.1, 0, 14);
  footDirt(bar, 7.2, 3.6, 11.4, 6.6, 0, 12);
  pipeTape(bar, 9.4, 2.36, 8.82, 0.075, 0.5);
  modelAt(bar, "bucket", 0.75, 0, 1.9, "W");
  puddle(bar, 1.0, 2.1, 0.7, 0.6);
  ticks.push(drip([0.95, H - 0.05, 1.9], 0.25, bar, 3.7));
  heightMarks(w, 3.2, 0.046, 6);
  // the drip in the corner by the crates
  modelAt(bar, "bucket", 12.1, 0, 7.6, "N");
  ticks.push(drip([12.1, H - 0.05, 7.75], 0.25, bar, 2.3));

  yield;
  // ---- the back room: stores, a table for quieter games ----
  {
    const r = room("back", [8.2, -4.2, 12.8, -0.2], [0.06, 0.05, 0.06], 0.009),
      h = 2.4;
    deckAndRoof(r, 8.4, -4, 12.6, -0.4, h, { worn: 0.9, c: [0.24, 0.23, 0.27], gone: [[9, -3.4]] });
    const bn = hullWall(r, "N", -4, 8.4, 12.6, h, [], { c: [0.31, 0.31, 0.31], worn: 0.4, top: 2.05 }),
      bw = hullWall(r, "W", 8.4, -4, -0.4, h, [], { c: [0.31, 0.31, 0.31], worn: 0.3, top: 2.05, plain: [[-3.2, -1]] }),
      be = hullWall(r, "E", 12.6, -4, -0.4, h, [], { c: [0.31, 0.31, 0.31], worn: 0.3, top: 2.05 });
    hullWall(r, "S", -0.4, 8.4, 12.6, h, [hole(10.2)], { c: [0.31, 0.31, 0.31], worn: 0.3, top: 2.05 });
    for (const [i, y] of [0.5, 1.0, 1.5].entries()) {
      bw(-3.4, y - 0.03, 0.04, -1.1, y, 0.44, [0.3, 0.2, 0.14], { wear: 1 });
      for (let z = -3.25; z < -1.2; z += 0.15) if (hash(z * 9 + y) > 0.35) modelAt(r, i === 1 ? "mug" : "bottle", 8.52, y, z, "W", { c: hash(z) > 0.5 ? [0.42, 0.24, 0.1] : [0.16, 0.3, 0.24] }); // prettier-ignore
    }
    for (const z of [-3.42, -1.1]) bw(z - 0.02, 0, 0.04, z + 0.02, 1.62, 0.44, 15);
    modelAt(r, "crateStack", 12.0, 0, -3.9, "N");
    modelAt(r, "packCrate", 11.2, 0, -3.88, "N");
    modelAt(r, "chest", 10.2, 0, -3.88, "N", { scale: 0.7 });
    modelAt(r, "crateDump", 12.4, 0, -2.0, "E", { scale: 0.7 });
    ceilingLamp(r, 10.4, -2.2, h, { w: 0.6, d: 0.3, power: 4, reach: 5, c: WARM, fill: 0.3 });
    valvePipe(be, -2.9, h - 0.04, {});
    pipe(r, [8.4, 2.22, -3.85], [12.6, 2.22, -3.85], 0.06, [0.33, 0.24, 0.2], { joints: 2 });
    void bn;
    doors.back = slideDoor([r, bar], movers, 10.2, -0.2, { name: "back", c: [0.5, 0.26, 0.15], bare: 14, slide: 1 });
    portals.push({ rooms: [bar, r], box: [9.7, 0, -0.4, 10.7, 2.05, 0], door: doors.back });
    bar.sees.push(r);
    r.sees.push(bar);
  }
  yield;
  // ---- the porch: cold light, the end of the passage from the Well (built the same in both places: barPorch, below) ----
  {
    const r = (rooms.porch = barPorch(movers, doors, { bar }));
    portals.push({ rooms: [bar, r], box: [1.6, 0, 9, 2.6, 2.05, 9.4], door: doors.street });
    bar.sees.push(r);
    r.sees.push(bar);
  }
  for (const r of Object.values(rooms)) if (r.fx) movers.push(...r.fx);

  return {
    name: "The Dry Cell",
    rooms: Object.values(rooms),
    movers,
    portals,
    doors,
    room: k => rooms[k],
    // the card table: the middle of its top, and who sits which way from it ("you" east). What the cards need to know (js/25-cards.js)
    cards: { at: [CT[0], TOP, CT[1]], you: 0, seats: [["vash", PI / 2], ["kesh", PI], ["imre", -PI / 2]] }, // prettier-ignore
    story: { man: { table: [4.6, TOP, 5.4], seat: { x: 4.6, z: 4.5, h: 0.45, yaw: PI / 2 }, chair: { at: [4.6, 0.8, 6.3], seat: [4.6, 6.14], yaw: -PI / 2, out: [4.02, 6.12] } } },
    spots: { door: [2.1, 8.1], counter: [5.2, 3.2], card: [11.8, 6.6], man: [3.3, 6.3], bench: [8.9, 7.6], back: [10.2, -1.6], porch: [2.1, 10.4], keeper: [2.1, 1.1] }, // prettier-ignore
    spawn: [2.1, 8.0, -0.95],
    uses: [],
    next: [{ id: "well", box: [0, 6.5, 5, 9.1] }],
    ready: () => (doorUse(doors.back), lockUses(doors.stair, doors.street, "well", rooms.porch)),
    settle: () => barSettle(),
    tick: dt => {
      for (const t of ticks) t(dt);
      cardsTick(dt);
      barTick(dt);
      porchTick(doors.stair);
    },
  };
});
// the porch between the bar (`bar`, north of it) and the Well's passage (`lane`, south of it): the closed spot where one place is changed for the
// other (lockUses in js/17-world.js), so it must be the same to the box in both. Gives the room; its doors `street` and `stair` go into `doors`
// in the porch the second door opens by itself as you walk on toward it (d: the one that leads out of this place)
function porchTick(d) {
  const { x, z } = BODY, on = Math.sign(d.at[2] - z); // prettier-ignore
  if (d.through && Math.abs(x - 2.1) < 1.3 && z > 9.4 && z < 11.6 && Math.abs(d.at[2] - z) < 1.5 && Math.sin(BODY.yaw) * on > 0.6 && BODY.pace > 0.3 && !BODY.pose && !TALK.on) d.through();
}
// the bar's sign: a glass with a drink in it, made of light, on a dark plate. No words: you see what it is. (u, v) the middle of its foot, h how high.
// With `lamp` it lights what is before it
function glassSign(put, u, v, h, lamp) {
  const w = h * 0.36, t = h * 0.075, d = 0.06, LIT = [1, 0.62, 0.24], DRINK = [1, 0.36, 0.06]; // prettier-ignore
  put(u - w - t * 2.2, v - t * 2, 0.004, u + w + t * 2.2, v + h + t * 2, d, [0.07, 0.065, 0.09], { wear: 1, solid: false });
  const glow = (a, b, c, e, col, g) => put(u + a, v + b, d, u + c, v + e, d + 0.03, col, { glow: g, solid: false, lampless: true });
  // (wider at its rim than at its foot: in four steps)
  for (let i = 0; i < 4; i++) {
    const x = w * (0.72 + i * 0.093), a = (h * i) / 4, b = (h * (i + 1)) / 4; // prettier-ignore
    for (const s of [-1, 1]) glow(s < 0 ? -x : x - t, a, s < 0 ? -x + t : x, b, LIT, 0.3);
    if (i < 3) glow(-x + t * 1.7, a + (i ? 0 : t * 1.7), x - t * 1.7, i === 2 ? b - h * 0.08 : b, DRINK, 0.16);
  }
  const face = glow(-w * 0.72, 0, w * 0.72, t, LIT, 0.3);
  if (!lamp) return face;
  const out = { N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], E: [-1, 0, 0] }[put.side], alongX = put.side === "N" || put.side === "S"; // prettier-ignore
  put.room.lamp(alongX ? u : put.line + out[0] * 0.4, v + h * 0.4, alongX ? put.line + out[2] * 0.4 : u, { c: [1, 0.66, 0.3], dir: [out[0] * 0.7, -0.7, out[2] * 0.7], power: 4, reach: 5, cone: 165, fill: 0.5, face, ...lamp });
  return face;
}
function barPorch(movers, doors, { bar, lane }) {
  const r = new Room("porch", [0.6, 9.2, 3.6, 12, -1, 3], [0.05, 0.06, 0.09]),
    h = 2.4,
    way = [[1.46, 2.74, 2.17]];
  r.haze = 0.006;
  deckAndRoof(r, 0.8, 9.4, 3.4, 11.6, h, { worn: 0.9 });
  hullWall(r, "N", 9.4, 0.8, 3.4, h, way, { worn: 0.4, top: 2.21 });
  hullWall(r, "S", 11.6, 0.8, 3.4, h, way, { worn: 0.4, top: 2.21 });
  const pw = hullWall(r, "W", 0.8, 9.4, 11.6, h, [], { worn: 0.4, top: 2.21, plain: [[9.8, 11.4]] });
  hullWall(r, "E", 3.4, 9.4, 11.6, h, [], { worn: 0.5, top: 2.21 });
  tubeLamp(pw, 10.5, 1.95, 0.9, { c: [1, 0.72, 0.42], power: 5, reach: 4.6, fill: 0.6 });
  modelAt(r, "trashPile", 3.1, 0, 11.3, "S", { scale: 0.7 });
  hazardStrip(r, 1.5, 11.2, 2.7, 11.3);
  doors.street = slideDoor(bar ? [bar, r] : [r], movers, 2.1, 9.2, { name: "street", c: [0.78, 0.36, 0.17], bare: 14, slide: 1 });
  doors.stair = slideDoor(lane ? [r, lane] : [r], movers, 2.1, 11.8, { name: "stair", c: [0.4, 0.3, 0.25], bare: 14, slide: 1 });
  return r;
}

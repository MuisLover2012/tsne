// ===== Berth Row: the Holdfast's hall of cheap berths, with yours (Berth 31), its small washroom, and the lift at the end. Metres =====
// PLAN. A bay every 5.6 m, k = 0..8; the hall is x 0..50.4, z 0..3.4 (rooms hall0..hall8, one a bay). In bay k: a rib on both walls at 5.6k,
// a berth door at 5.6k + 2 on both sides, and 2 m of wall for something to look at at 5.6k + 3.3 .. 5.6k + 5.3. Berths: x 5.6k + 0.7 .. 5.6k + 4.9,
// north z -5..-0.4 (N0..N8), south z 3.8..8.4 (S0..S8). Lobby x 50.4..56, z -1.2..4.6; lift doors x 56.25; car x 56.5..59.1, z 0.4..3.
//   k   north                                          south
//   0   someone looks out; a poor, tidy room           Ketch counts his cells: hoarded tins, a chest (open)
//   1   open, its owner out: bed made, a warm lamp     emptied by the row keeper: a bare bed, a rolled mattress (open)
//   2   shut (Maret pounds here)                       BERTH 31, yours, its washroom behind
//   3   shut (Dena coughs)                             the shared washroom, a bare blue tube over it (open)
//   4   Ilse mends boots at her bench (open)           Vos and Sill, dead charge packs (open)
//   5   Venn's; Tarn shoves him here (open)            shut
//   6   dark; someone steps out and back               dice at a round table under a low lamp (open)
//   7   empty, unlocked                                the door that sticks half open, a room burnt out
//   8   store, unlocked, a chest                       shut; the leaking pipe stands before it (x 43.6)
// Worn everywhere, worst round bay 6 (WORN_OUT). Lamps 1 and 3 dip, 5 and 7 fail, 6 is dead: one burnt circuit (the patched panel at x 37.9 on the north wall).
addPlaceSteps("berth-row", function* () {
  const PI = Math.PI,
    BAY = 5.6,
    WORN_OUT = [0.45, 0.3, 0.3, 0.35, 0.45, 0.65, 0.85, 0.7, 0.4], // how much of each bay's wall is spoilt
    H = 2.75,
    movers = [],
    rooms = {},
    portals = [],
    doors = {},
    ticks = [],
    WARM = [1, 0.7, 0.4],
    LAMP = [1, 0.62, 0.32],
    COLD = [0.5, 0.66, 1],
    SICK = [0.82, 0.86, 0.5],
    PALE = [0.72, 0.88, 1],
    WALLS = {
      ochre: [0.44, 0.37, 0.32],
      blue: [0.29, 0.33, 0.42],
      green: [0.31, 0.37, 0.35],
      brown: [0.41, 0.34, 0.32],
      grey: STEEL,
    };
  // where something hangs on the hall's walls, so the panels behind it are flat (as are those with a door's plate and lamp)
  const HANGS = { N: [[3.5, 4.9], [6, 6.8], [9.8, 10.4], [25.4, 26.1], [28.4, 29.1], [32.2, 32.9], [42.5, 43.5], [48, 48.7], [20.1, 22.1], [37.2, 38.6], [48.6, 49.4]], S: [[3.9, 4.7], [4.8, 5.3], [10.2, 10.9], [14.7, 15.9], [21.3, 21.9], [25.8, 26.6], [49, 49.8], [8.8, 9.3], [19.4, 20.1], [26.5, 27.3], [32.2, 33], [43.5, 44.7], [37.7, 38.4]] }; // prettier-ignore
  for (let k = 0; k < 9; k++) for (const q of [HANGS.N, HANGS.S]) q.push([BAY * k + 2.8, BAY * k + 3.2]);
  const room = (name, bounds, amb) => (rooms[name] = new Room(name, bounds, amb)),
    hole = x => [x - 0.64, x + 0.64, 2.17],
    doorX = k => BAY * k + 2,
    link = (a, b, box, door) => (rooms[a].sees.push(rooms[b]), rooms[b].sees.push(rooms[a]), portals.push({ rooms: [rooms[a], rooms[b]], box, door })); // prettier-ignore

  // where ceiling plates of the hall are gone, or hang down by an edge
  const ROOF = {
    gone: [[7.5, 2.9], [16.2, 0.6], [24, 0.6], [30.9, 2.9], [34.3, 1.7], [37.2, 0.6], [38.6, 1.7], [42.2, 2.9], [45.4, 0.6]], // prettier-ignore
    hang: [
      [32, 0.6],
      [36.1, 2.9],
      [40.6, 0.6],
    ],
  };
  // ribs whose slit of light is dead, besides those of the dark bays
  const DARK_RIBS = ["S2", "N4", "N5", "S7", "S8"];
  // panels spoilt where everybody sees them, low on the wall under what hangs there: [x, row, how]
  const HALL_HURT = {
    N: [[4.6, 0, "patch"], [8.9, 0, "loose"], [10.1, 0, "patch"], [14.4, 0, "dent"], [20.3, 0, "gone"], [21.6, 0, "patch"], [26.2, 0, "dent"]], // prettier-ignore
    S: [
      [3.6, 0, "dent"],
      [9.1, 0, "gone"],
      [14.4, 0, "patch"],
      [20.9, 0, "patch"],
      [26.6, 0, "loose"],
      [48.6, 0, "patch"],
    ],
  };
  // ---- the hall, a room for each bay ----
  for (let k = 0; k < 9; k++) {
    yield;
    const x0 = BAY * k,
      x1 = x0 + BAY,
      r = room("hall" + k, [x0, -0.2, x1, 3.6]),
      dark = k === 6;
    deckAndRoof(r, x0, 0, x1, 3.4, H, { plate: 1.12, worn: 0.6 + 0.4 * WORN_OUT[k], ...ROOF });
    const worn = WORN_OUT[k],
      n = hullWall(r, "N", 0, x0, x1, H, [hole(doorX(k))], { mix: 0.34, plate: 1.25, plain: HANGS.N, worn, hurt: HALL_HURT.N }),
      s = hullWall(r, "S", 3.4, x0, x1, H, [hole(doorX(k))], { mix: 0.34, plate: 1.25, plain: HANGS.S, worn, hurt: HALL_HURT.S });
    Object.assign(r, { n, s });
    if (k) {
      const [darkN, darkS] = [dark || k === 7 || DARK_RIBS.includes("N" + k), dark || k === 5 || DARK_RIBS.includes("S" + k)];
      wallRib(n, x0, H, { dark: darkN });
      wallRib(s, x0, H, { dark: darkS });
      roofBeam(r, x0, 0.2, 3.2, H);
      // the light of the two slits, soft and without a shadow
      if (!darkN)
        r.lamp(x0, 1.4, 0.45, { bare: true, shadow: false, power: 0.5, reach: 2.4, dir: [0, -0.2, 1], c: LAMP, fill: 0.5 });
      if (!darkS)
        r.lamp(x0, 1.4, 2.95, { bare: true, shadow: false, power: 0.5, reach: 2.4, dir: [0, -0.2, -1], c: LAMP, fill: 0.5 });
      link("hall" + (k - 1), "hall" + k, [x0 - 0.05, 0, 0, x0 + 0.05, H, 3.4]);
    }
    // two pipes along the north wall, a bundle of cables along the south, all the way down
    pipe(r, [x0, 2.57, 0.15], [x1, 2.57, 0.15], 0.075, [0.34, 0.33, 0.37], { joints: 2.8 });
    pipe(r, [x0, 2.42, 0.12], [x1, 2.42, 0.12], 0.045, [0.15, 0.32, 0.36], { joints: 5.6 });
    for (let x = x0 + 0.7; x < x1; x += 1.4) {
      n(x - 0.02, 2.345, 0, x + 0.02, 2.66, 0.05, 15, SOFT);
      n(x - 0.02, 2.47, 0.05, x + 0.02, 2.49, 0.24, 15, SOFT);
      s(x - 0.03, 2.5, 0, x + 0.03, 2.68, 0.035, RIM, SOFT);
      for (const [i, y] of [2.53, 2.57, 2.61, 2.65].entries()) if (i < 3 || !dark) cable(r, [x - (x - 1.4 < x0 ? 0.7 : 1.4), y, 3.345 + i * 0.011], [x, y, 3.345 + i * 0.011], 0.018 + 0.014 * hash(x + i * 3), [BLACK, [0.35, 0.16, 0.1], [0.1, 0.2, 0.24], BLACK][i], 0.013); // prettier-ignore
    }
    for (const [i, y] of [2.53, 2.57, 2.61].entries())
      cable(
        r,
        [x1 - 0.7, y, 3.345 + i * 0.011],
        [x1, y, 3.345 + i * 0.011],
        0,
        [BLACK, [0.35, 0.16, 0.1], [0.1, 0.2, 0.24]][i],
        0.013,
      );
    // what stays of a painted line down the middle
    for (let x = x0 + 0.1; x < x1 - 0.3; x += 0.56) if (hash(x * 3.7) > 0.3) r.box(x, 0, 1.67, x + 0.4, 0.004, 1.73, [0.5, 0.36, 0.2], { solid: false, wear: 1, rim: 0 }); // prettier-ignore
    if (k % 2) roofGrille(r, x0 + 4.6, 1.7, H - 0.04, 0.8, 0.5);
    else roofGrille(r, x0 + 1.2, 1.7, H - 0.04, 0.8, 0.5);
    if (k % 3 !== 1) floorGrate(r, doorX(k) - 0.62, 0.32, doorX(k) + 0.62, 0.98);
    if (k % 3 !== 2 || k === 2) floorGrate(r, doorX(k) - 0.62, 2.42, doorX(k) + 0.62, 3.08);
    const light = [
      { c: COLD, power: 3, reach: 6 },
      { c: WARM, power: 5.8, fail: "dip", failing: 0.35 },
      { c: LAMP, power: 6.4 },
      { c: WARM, power: 5.8, fail: "dip", failing: 0.25 },
      { c: LAMP, power: 6 },
      { c: SICK, power: 4.6, fail: "stutter", failing: 0.6 },
      { dead: true },
      { c: SICK, power: 3.6, fail: "start", failing: 0.6 },
      { c: LAMP, power: 5.4 },
    ][k];
    ceilingLamp(r, x0 + 2.8, 1.7, H, { reach: 7.6, fill: 0.24, ...light });
  }
  // both ends of the pipes: collars in the west bulkhead and in the lobby's wall
  for (const [name, x] of [
    ["hall0", 0.03],
    ["hall8", 50.365],
  ]) {
    // prettier-ignore
    rooms[name].box(x - 0.03, 2.45, 0.02, x + 0.03, 2.69, 0.28, 15, SOFT);
    rooms[name].box(x - 0.03, 2.35, 0.03, x + 0.03, 2.49, 0.21, 15, SOFT);
  }

  yield;
  // ---- the berth doors: a leaf, a plate with its number, a lamp with its wire ----
  const OPEN = { N1: 1, N4: 1, N5: 1, S0: 1, S1: 1, S3: 1, S4: 1, S6: 1, S7: 0.45 },
    FREE = ["S2", "N7", "N8"],
    NUMBER = { N: k => 20 + k, S: k => 29 + k },
    HAS_ROOM = ["N0", "N1", "N4", "N5", "N6", "N7", "N8", "S0", "S1", "S2", "S3", "S4", "S6", "S7"],
    UNLIT = ["N6", "S7", "N7", "S1", "S5", "N8"],
    REAL = ["S2", "S0", "N4", "N2", "S8", "N5", "N0"], // door lamps that throw real light; the others only glow
    FACES = { N2: { power: 0.45, reach: 2.4 }, N0: { power: 3.2, reach: 5, fill: 0.2, dir: [-0.27, -0.16, 0.95] } }; // (this one looks over the hall, on Ketch in the doorway opposite)
  for (const side of ["N", "S"])
    for (let k = 0; k < 9; k++) {
      const id = side + k,
        x = doorX(k),
        z = side === "N" ? -0.2 : 3.6,
        hall = rooms["hall" + k],
        put = side === "N" ? hall.n : hall.s;
      if (HAS_ROOM.includes(id))
        room(
          id,
          side === "N" ? [BAY * k + 0.7, -5, BAY * k + 4.9, -0.2] : [BAY * k + 0.7, 3.6, BAY * k + 4.9, 8.4],
          [0.045, 0.052, 0.09],
        );
      const inner = rooms[id];
      const d = (doors[id] = slideDoor(inner ? (side === "N" ? [inner, hall] : [hall, inner]) : [hall], movers, x, z, {
        name: id,
        main: side === "N",
        open: OPEN[id] || 0,
        locked: !OPEN[id] && !FREE.includes(id),
        stuck: id === "S7",
        n: NUMBER[side](k),
        c:
          id === "S2" ? [0.86, 0.42, 0.19] : [0.8 - 0.14 * hash(k + z), 0.39 - 0.07 * hash(k * 3 + z), 0.19 + 0.04 * hash(k * 5)],
      }));
      if (inner) link("hall" + k, id, [x - 0.5, 0, z - 0.2, x + 0.5, 2.05, z + 0.2], d);
      if (id === "S3") continue;
      const u = x + 0.98;
      if (id === "N3") {
        // Dena's plate hangs by one screw
        const t = { solid: false, turn: [0, 0, -0.32], pivot: [u - 0.11, 1.6, 0.05] };
        hall.box(u - 0.13, 1.45, 0.045, u + 0.13, 1.62, 0.057, [0.56, 0.56, 0.6], { ...t, wear: 0.9 });
        hall.box(u - 0.115, 1.465, 0.057, u + 0.115, 1.605, 0.061, [0.16, 0.17, 0.22], t);
        digits((a, b, c, e, f, g, h, p) => hall.box(a, b, c, e, f, g, h, { ...p, ...t }), 23, u, 1.485, 0.061, 0.1, [0.98, 0.76, 0.46]); // prettier-ignore
      } else numberPlate(put, u, 1.54, NUMBER[side](k));
      const dead = UNLIT.includes(id);
      wallLamp(put, u, 1.9, { dead, lamp: !dead && REAL.includes(id), c: LAMP, power: 1.5, reach: 3.4, ...FACES[id] });
      put(u - 0.014, 2.03, 0, u + 0.014, 2.55, 0.105, 15, SOFT); // its wire in a tube, up to the run
      // the lock: a small box, red when it is shut to you
      put(u - 0.05, 1.12, 0, u + 0.05, 1.3, 0.07, 15, SOFT);
      put(u - 0.02, 1.24, 0.07, u + 0.02, 1.26, 0.074, dead ? BLACK : d.locked ? [0.9, 0.2, 0.15] : [0.3, 0.8, 0.5], dead ? SOFT : { glow: 0.05, solid: false, lampless: true }); // prettier-ignore
    }

  // over your own door a hooded lamp on an arm, looking back at whoever knocks: it lights a face and a belly, not a back
  {
    const r = rooms.hall2,
      [x, y, z] = [12.72, 2.3, 3.1];
    r.s(x - 0.07, y - 0.09, 0, x + 0.07, y + 0.1, 0.105, 15, SOFT);
    r.box(x - 0.018, y + 0.03, z, x + 0.018, y + 0.066, 3.32, 15, SOFT);
    r.box(x - 0.1, y - 0.03, z - 0.13, x + 0.1, y + 0.03, z + 0.07, [0.5, 0.27, 0.17], { solid: false, wear: 1 });
    const face = r.box(x - 0.06, y - 0.055, z - 0.09, x + 0.06, y - 0.03, z + 0.03, [1, 0.82, 0.55], { glow: 0.25, solid: false });
    r.lamp(x, y - 0.07, z, { shadow: false, power: 1.6, reach: 3.4, cone: 140, dir: [0.35, -0.9, 0.1], c: LAMP, fill: 0.3, face });
  }

  yield;
  // ---- the shafts behind the berths, which their windows look into (nobody walks there: bounds of no size) ----
  shaft(room("shaftN", [-2, -5.3, -1.9, -5.2], [0.03, 0.035, 0.06]), "N", -2, 52, -5.2, -12, -3, 6);
  shaft(room("shaftS", [-2, 8.6, -1.9, 8.7], [0.03, 0.035, 0.06]), "S", -2, 52, 8.6, 16, -3, 6);

  yield;
  // ---- the shell of a berth: floor, walls, roof, lamp, window. Gives back its walls and a way to say where: at(u, v) = u metres from the
  // west wall, v metres in from the door's wall ----
  const berth = (id, o = {}) => {
    const r = rooms[id],
      S = id[0] === "S",
      k = +id[1],
      x0 = BAY * k + 0.7,
      x1 = x0 + 4.2,
      front = S ? 3.8 : -0.4,
      back = S ? 8.4 : -5,
      h = o.h || 2.5,
      w = o.window,
      wall = { plate: 1.4, mix: o.mix ?? 0.2, c: WALLS[o.paint || "grey"], worn: o.worn ?? 0.3 },
      hurt = o.hurt || {}, // (panels spoilt on purpose, by wall: [along the wall, row, how])
      hung = (o.hung || []).map(u => [x0 + u - 0.35, x0 + u + 0.35]), // (things on the front or back wall)
      sx = doorX(k) + 0.9,
      flat = (o.flat || []).map(([p, q]) => (S ? [front + p, front + q] : [front - q, front - p])); // (where things hang, metres in from the door)
    deckAndRoof(r, x0, Math.min(front, back), x1, Math.max(front, back), h, { plate: 1.05, c: o.floor, worn: 0.8, gone: o.gone });
    const face = {
      front: hullWall(r, S ? "N" : "S", front, x0, x1, h, [hole(doorX(k))], {
        ...wall,
        plain: [[sx - 0.15, sx + 0.15], ...hung],
        hurt: hurt.front,
      }),
      back: hullWall(r, S ? "S" : "N", back, x0, x1, h, [...(w ? [[x0 + w - 0.4, x0 + w + 0.4, 1.72, 1.3]] : []), ...(o.holes || [])], { ...wall, plain: hung, hurt: hurt.back }), // prettier-ignore
      west: hullWall(r, "W", x0, Math.min(front, back), Math.max(front, back), h, [], { ...wall, plain: flat, hurt: hurt.west }),
      east: hullWall(r, "E", x1, Math.min(front, back), Math.max(front, back), h, [], { ...wall, plain: flat, hurt: hurt.east }),
    };
    if (w) {
      windowSlot(face.back, x0 + w, 1.3, 1.72, 0.8, o.cracked);
      link(id, S ? "shaftS" : "shaftN", [x0 + w - 0.4, 1.3, back - 0.2, x0 + w + 0.4, 1.72, back + 0.2]);
    }
    // what every berth has: posts in the corners, a switch by the door with its tube up the wall and over the ceiling, a sprinkler pipe
    for (const [x, d] of [[x0, 1], [x1, -1]]) // prettier-ignore
      for (const [z, e] of [
        [Math.min(front, back), 1],
        [Math.max(front, back), -1],
      ]) {
        // prettier-ignore
        r.box(x, 0.2, z, x + d * 0.13, h, z + e * 0.13, 15, { wear: 0.9 });
        r.box(x, -0.005, z, x + d * 0.17, 0.24, z + e * 0.17, 15, { wear: 1 });
      }
    const zi = S ? 1 : -1;
    face.front(sx - 0.05, 1.22, 0, sx + 0.05, 1.38, 0.07, [0.42, 0.42, 0.47], SOFT);
    face.front(sx - 0.015, 1.27, 0.07, sx + 0.015, 1.33, 0.085, 15, SOFT);
    face.front(sx - 0.012, 1.38, 0, sx + 0.012, h - 0.03, 0.105, 15, SOFT);
    r.box(sx - 0.0105, h - 0.065, front, sx + 0.0105, h - 0.035, front + zi * (o.lamp ? (o.lamp.v ?? 2.2) : 2.2), 15, SOFT);
    if (!o.dry) {
      const px = x1 - 0.5;
      pipe(r, [px, h - 0.11, front], [px, h - 0.11, back], 0.028, [0.3, 0.17, 0.14], { joints: 2.3 });
      for (const v of [1.1, 3.4]) {
        r.box(px - 0.02, h - 0.17, front + zi * v - 0.02, px + 0.02, h - 0.13, front + zi * v + 0.02, 13, SOFT);
        r.box(px - 0.045, h - 0.175, front + zi * v - 0.045, px + 0.045, h - 0.168, front + zi * v + 0.045, 13, SOFT);
        r.box(
          px - 0.05,
          h - 0.075,
          front + zi * (v + 0.5) - 0.015,
          px + 0.05,
          h - 0.035,
          front + zi * (v + 0.5) + 0.015,
          15,
          SOFT,
        );
      }
    }
    const at = (u, v) => [x0 + u, S ? front + v : front - v],
      B = S ? "S" : "N",
      F = S ? "N" : "S";
    if (o.lamp) {
      const [lx, lz] = at(o.lamp.u ?? 2.1, o.lamp.v ?? 2.2);
      ceilingLamp(r, lx, lz, h, { w: 0.6, d: 0.3, reach: 6, power: 3.4, fill: 0.24, c: LAMP, ...o.lamp });
    }
    return {
      r,
      x0,
      x1,
      front,
      back,
      h,
      S,
      face,
      at, // prettier-ignore
      // models with their back against a wall, or free (their front looks into the room, away from the back wall)
      toBack: (n, u, y = 0, p) => modelAt(r, n, x0 + u, y, back + (S ? -0.046 : 0.046), B, p),
      toFront: (n, u, y = 0, p) => modelAt(r, n, x0 + u, y, front + (S ? 0.046 : -0.046), F, p),
      toWest: (n, v, y = 0, p) => modelAt(r, n, x0 + 0.046, y, at(0, v)[1], "W", p),
      toEast: (n, v, y = 0, p) => modelAt(r, n, x1 - 0.046, y, at(0, v)[1], "E", p),
      free: (n, u, v, y = 0, side = B, p) => modelAt(r, n, x0 + u, y, at(u, v)[1], side, p),
    };
  };
  const story = {}; // what the story puts its hands on (15-quest)

  // ---- BERTH 31, yours ----
  yield;
  {
    const b = berth("S2", {
        paint: "ochre",
        flat: [[0.6, 4]],
        window: 2.7,
        holes: [hole(12.9)],
        lamp: { u: 2.1, v: 2.1, power: 4.6, c: WARM, fail: "dip", failing: 0.1 },
        worn: 0,
        cracked: true,
        gone: [[12.5, 6.6]],
        hurt: { east: [[4.5, 0, "gone"], [7, 0, "patch"]], west: [[5.9, 0, "dent"]], front: [[15.6, 0, "patch"], [15.5, 1, "dent"]], back: [[15.7, 0, "patch"]] }, // prettier-ignore
      }),
      r = b.r;
    modelAt(r, "bed", 15.6, 0, 8.34, "S", { cloth: "teal", flip: true, thin: true, mended: true });
    b.toBack("desk", 2.5, 0, { propped: true });
    for (const y of [0, 0.344]) modelAt(r, "packCrate", 14.98, y, 8.08, "E"); // two crates where the desk's legs were
    b.free("chair", 2.55, 3.55, 0, "N", {});
    modelAt(r, "deskLamp", 14.05, 0.74, 8.3, "S");
    r.lamp(14.05, 1.08, 8.1, { power: 1.6, reach: 2.6, cone: 130, c: [1, 0.74, 0.42], face: r.list[r.list.length - 1] });
    modelAt(r, "mug", 14.35, 0.74, 8.12, "S");
    modelAt(r, "radio", 14.72, 0.74, 8.36, "S");
    // the locker with your clothes: its door and the clothes move
    modelAt(r, "lockerBody", 11.946, 0, 4.6, "W");
    const leaf = hingeLeaf("locker", r, movers, [12.446, 0, 4.89], PI / 2, -1.8);
    MODELS.lockerDoor((...a) => leaf.box(...a.slice(0, 7), { rim: a[6] === BLACK ? 0 : undefined, ...a[7], solid: false }), {
      left: true,
      n: 31,
    });
    const clothes = new Mover("clothes", r, [12.18, 1.52, 4.6]);
    modelAt(clothes, "clothes", 0, 0, 0, "W");
    movers.push(clothes);
    // a strip lamp under its shelf that goes on as the door opens
    const strip = r.box(12.37, 1.584, 4.36, 12.4, 1.6, 4.84, [1, 0.86, 0.66], { glow: 0.5, solid: false }),
      inside = r.lamp(12.385, 1.575, 4.6, { power: 1.6, reach: 2.2, cone: 170, dir: [-0.45, -0.89, 0], c: [1, 0.84, 0.62], face: strip, on: 0, shadow: true, fill: 0.3 }); // prettier-ignore
    ticks.push(() => (inside.on = clamp((leaf.open || 0) * 5, 0, 1)));
    modelAt(r, "boots", 12.02, 0.09, 4.62, "W", { fixed: true }); // (behind the locker's door)
    paperSheet(b.face.west, 5.62, 1.55, 0.44, 0.6, 9, { c: [0.52, 0.44, 0.36] });
    b.toFront("hooks", 3.62, 1.72, { cloth: "moss" });
    b.toWest("shelf", 3.05, 1.5, { seed: 4, loose: true });
    paperSheet(b.face.west, 6.42, 1.62, 0.3, 0.4, 5, { c: [0.6, 0.46, 0.34] });
    modelAt(r, "chest", 11.95, 0, 6.8, "W", { scale: 0.55 });
    // the floor: a drip from the pipe under the ceiling and what catches it, a hole under a welded plate, the lamp's cable taped down
    modelAt(r, "bucket", 15.6, 0, 5.25, "N", { c: [0.36, 0.33, 0.32] });
    puddle(r, 15.5, 5.45, 0.8, 0.7);
    dampStain(r, 15.45, 5.3, 0.9, 1.1, 2.4595);
    ticks.push(drip([15.6, 2.355, 5.4], 0.22, r, 3.4));
    floorPatch(r, 13.55, 5.55, 14.35, 6.15, [0.27, 0.28, 0.33]); // (bare steel: a warm colour made it read as a rug)
    tapedCable(r, 14.55, 3.92, 14.72, 7.85);
    b.toEast("shelf", 3.4, 1.42, { seed: 9, w: 1, loose: true });
    // the reading lamp over the pillow: dead bulb glass, cold; a chart of the hull; the rent slip by the door
    wallLamp(b.face.east, 8.15, 1.25, { size: 0.7, lamp: false, c: LAMP, glow: 0.05 });
    r.box(16.075, 1.36, 8.13, 16.05, 2.18, 8.17, 15, SOFT);
    // a chart of the hull, faded, one corner loose
    b.face.east(5.15, 1.28, 0.045, 5.75, 2.02, 0.049, [0.3, 0.4, 0.42], { kind: "cloth", solid: false });
    for (let i = 0; i < 9; i++) {
      const a = [0.04, 0.1, 0.17, 0.21, 0.23, 0.22, 0.18, 0.12, 0.05][i];
      b.face.east(5.45 - a, 1.46 + i * 0.05, 0.049, 5.45 + a, 1.468 + i * 0.05, 0.051, [0.78, 0.66, 0.42], SOFT);
    }
    b.face.east(5.445, 1.44, 0.049, 5.455, 1.9, 0.052, [0.78, 0.66, 0.42], SOFT);
    r.box(16.05, 1.98, 5.12, 16.04, 2.03, 5.2, RIM, SOFT);
    paperSheet(b.face.front, 14.95, 1.5, 0.22, 0.3, 77, { c: [0.78, 0.74, 0.62], head: [0.62, 0.16, 0.14] });
    b.toFront("bin", 3.85, 0);
    // a bare bulb by the door, for whoever stands before it
    r.box(13.95, 2.42, 4.55, 14.03, 2.46, 4.63, 15, SOFT);
    r.box(13.984, 2.17, 4.584, 13.996, 2.42, 4.596, BLACK, SOFT);
    r.box(13.965, 2.11, 4.565, 14.015, 2.17, 4.615, 15, SOFT);
    const bulb = r.box(13.97, 2.05, 4.57, 14.01, 2.11, 4.61, [1, 0.8, 0.52], { glow: 0.3, solid: false });
    r.lamp(13.98, 2.06, 4.5, {
      power: 6,
      reach: 4,
      cone: 80,
      dir: [-0.33, -0.28, -0.9],
      c: [1, 0.7, 0.42],
      face: bulb,
      fill: 0.1,
    });
    // a water pipe from the ceiling of the west wall into the washroom, with its tap wheel
    pipeRun(r, [[12.02, 2.46, 7.3], [12.02, 0.5, 7.3], [12.02, 0.5, 8.38]], 0.032, [0.17, 0.36, 0.4]); // prettier-ignore
    for (const y of [0.9, 1.9]) r.box(11.94, y, 7.25, 12.07, y + 0.04, 7.35, 15, SOFT);
    r.box(12.05, 1.27, 7.27, 12.1, 1.33, 7.33, 15, SOFT);
    r.box(12.1, 1.22, 7.29, 12.117, 1.38, 7.31, [0.6, 0.22, 0.14], SOFT);
    r.box(12.1, 1.29, 7.22, 12.115, 1.31, 7.38, [0.6, 0.22, 0.14], SOFT);
    // what you own under the bed
    modelAt(r, "packCrate", 15.45, 0, 6.95, "W", { scale: 0.6 });
    modelAt(r, "boots", 14.92, 0, 7.55, "W", { c: [0.3, 0.2, 0.15], off: 0.12 });
    // its washroom, tiled: the tall mirror on the west wall, the basin across from it, the shower in the far corner
    const w = room("bath", [11.9, 8.6, 14.5, 11.5], [0.04, 0.055, 0.07]);
    doors.bath = slideDoor([r, w], movers, 12.9, 8.6, { name: "bath", slide: -1, c: [0.27, 0.36, 0.42] });
    link("S2", "bath", [12.4, 0, 8.4, 13.4, 2.05, 8.8], doors.bath);
    tiledRoom(w, 11.9, 8.8, 14.5, 11.5, 2.35, { N: [hole(12.9)] }, [0.24, 0.4, 0.4]);
    const roof = ceilingLamp(w, 13.2, 10.0, 2.35, { w: 0.5, d: 0.22, power: 2.6, reach: 4.5, c: [0.75, 1, 0.88] });
    modelAt(w, "basin", 11.91, 0, 10.86, "W", { ledge: 0.24 }); // on the mirror's wall, left of it, with a shelf for the radio
    // over it, the small mirror you wash before: real glass, steamed (36c)
    modelAt(w, "mirror", 11.91, 1.1, 10.86, "W", { glass: [0.56, 0.66] });
    const small = { at: [11.966, 1.43, 10.86], n: [1, 0, 0], w: 0.56, h: 0.66, room: w, steam: 0.3 };
    (story.mirrors ||= []).push(small);
    // a small bulb over it, so you see who you wash
    // the water, while the tap runs
    const water = new Mover("tapwater", w, [12.13, 0.86, 10.86]);
    water.box(-0.008, 0, -0.008, 0.008, 0.1, 0.008, [0.6, 0.78, 0.8], { glow: 0.12, solid: false });
    water.hidden = true;
    movers.push(water);
    w.box(11.91, 1.9, 10.81, 11.99, 1.93, 10.91, 15, SOFT);
    const wash = w.box(11.99, 1.885, 10.82, 12.06, 1.93, 10.9, [0.9, 1, 0.92], { glow: 0.45, solid: false });
    const bulbOver = w.lamp(12.2, 1.95, 10.86, { power: 1.2, reach: 2.6, cone: 95, dir: [0.58, -0.815, 0], c: [1, 0.94, 0.8], face: wash, fill: 0.08 });
    modelAt(w, "toilet", 13.6, 0, 11.49, "S"); // (clear of where your feet are at the sink)
    modelAt(w, "towel", 14.49, 1.3, 9.55, "E");
    // the old radio on the basin's shelf, its front to the room: its key, its needle and its dial's small warm lamp (36c-morning moves them)
    {
      const RX = 11.945,
        RY = 0.86,
        RZ = 10.48,
        glass = [];
      modelAt(w, "radioOld", RX, RY, RZ, "W", { solid: false, dial: glass });
      const keyMover = new Mover("radiokey", w, [RX + 0.1, RY + 0.031, RZ + 0.046]),
        needle = new Mover("radioneedle", w, [RX + 0.114, RY + 0.116, RZ - 0.065]);
      modelAt(keyMover, "radioKey", 0, 0, 0, "W");
      needle.box(0, -0.005, -0.0016, 0.0015, 0.028, 0.0016, [0.16, 0.07, 0.04], { solid: false, rim: 0 });
      movers.push(keyMover, needle);
      story.radio = {
        at: [RX + 0.11, RY + 0.1, RZ + 0.01], key: [RX + 0.1224, RY + 0.031, RZ + 0.046], n: [1, 0, 0], stand: [12.62, 10.44],
        keyMover, needle, home: keyMover.at[0],
        lamp: w.lamp(RX + 0.19, RY + 0.12, RZ - 0.065, { power: 0.5, reach: 1.2, cone: 150, dir: [-0.6, -0.4, 0], c: [1, 0.66, 0.3], face: glass[0], faces: glass.slice(1), on: 0.13, fill: 0.1 }),
        dim: [roof],
        bulb: bulbOver,
        glass: small,
        rooms: [r, w], // (in these rooms it is the background to all you do)
      }; // prettier-ignore
    }
    // a tall mirror somebody carried off from a better place: a steel frame with one new side, screwed to the wall, a tube over it.
    // The glass is a real one (08d). Here you make your character, and here the story begins; the tube burns while you stand before it (36-who)
    const MX = 11.98,
      MZ = 9.86,
      MY = 1.3;
    w.box(11.93, MY - 0.72, MZ - 0.46, MX - 0.004, MY + 0.72, MZ + 0.46, [0.16, 0.16, 0.19], { wear: 0.8, solid: false });
    for (const s of [-1, 1]) {
      w.box(11.94, MY - 0.73, MZ + s * 0.45 - 0.032, MX + 0.022, MY + 0.73, MZ + s * 0.45 + 0.032, s < 0 ? [0.34, 0.36, 0.42] : [0.4, 0.25, 0.16], { wear: 1, solid: false });
      w.box(11.94, MY + s * 0.7 - 0.03, MZ - 0.45, MX + 0.018, MY + s * 0.7 + 0.03, MZ + 0.45, [0.3, 0.32, 0.38], { wear: 1, solid: false });
      for (const t of [-0.62, 0.05, 0.6]) w.box(MX + 0.022, MY + t, MZ + s * 0.45 - 0.01, MX + 0.028, MY + t + 0.02, MZ + s * 0.45 + 0.01, RIM, SOFT);
    }
    w.box(MX, MY - 0.655, MZ - 0.41, MX + 0.03, MY - 0.64, MZ - 0.2, [0.62, 0.52, 0.32], SOFT); // tape over its lower corner
    w.box(11.94, 2.17, MZ - 0.32, 12.02, 2.24, MZ + 0.32, 15, SOFT); // the tube's holder and hood
    w.box(11.94, 2.24, MZ - 0.34, 12.12, 2.26, MZ + 0.34, [0.27, 0.29, 0.34], { wear: 1, solid: false });
    const tube = w.box(12.02, 2.18, MZ - 0.29, 12.06, 2.22, MZ + 0.29, [1, 0.88, 0.7], { glow: 0.02, solid: false });
    story.mirror = {
      at: [MX, MY, MZ], stand: [13.4, MZ], yaw: PI,
      lamp: w.lamp(12.12, 2.16, MZ, { power: 2.9, reach: 5, cone: 150, dir: [0.8, -0.6, 0], c: [0.98, 0.9, 0.8], face: tube, on: 0, fill: 0.24 }),
    }; // prettier-ignore
    (story.mirrors ||= []).push((story.mirror.glass = { at: story.mirror.at, n: [1, 0, 0], w: 0.84, h: 1.34, room: w, steam: 0.12, crack: true }));
    // the shower corner: a pipe up the wall, a rose, a drain, a rail with half a curtain
    pipe(w, [14.22, 1, 11.46], [14.22, 2.1, 11.46], 0.018, TINNY);
    pipe(w, [14.22, 2.1, 11.46], [14.22, 2.1, 11.2], 0.0165, TINNY);
    w.box(14.15, 2.04, 11.13, 14.29, 2.09, 11.27, 13, SOFT);
    for (const x of [14.17, 14.27]) w.box(x - 0.025, 1.0, 11.42, x + 0.025, 1.05, 11.48, 15, SOFT);
    pipe(w, [13.67, 2.02, 10.72], [14.49, 2.02, 10.72], 0.012, 13);
    pipe(w, [13.67, 2.02, 10.72], [13.67, 2.02, 11.49], 0.012, 13);
    w.box(13.655, 2.02, 10.705, 13.685, 2.31, 10.735, 13, SOFT);
    for (let i = 0; i < 7; i++)
      w.box(13.66, 0.18, 11.1 + i * 0.055, 13.66 + (i % 2 ? 0.03 : 0.05), 2.0, 11.155 + i * 0.055, [0.42, 0.4, 0.34], LCLOTH);
    w.box(13.9, 0, 10.95, 14.15, 0.008, 11.2, 15, SOFT);
    for (let i = 0; i < 4; i++) w.box(13.93 + i * 0.055, 0.008, 10.98, 13.955 + i * 0.055, 0.01, 11.17, BLACK, SOFT);
    Object.assign(story, {
      bunk: { at: [15.6, 0.48, 7.35], head: PI / 2, out: PI },
      wake: [14.45, 6.9, PI],
      locker: { at: [12.514, 1.05, 4.39], n: [1, 0, 0], door: leaf, clothes, hang: [12.25, 1.15, 4.6], stand: [13.1, 4.6, PI] },
      chairMine: { at: [14.45, 0.45, 7.15], yaw: PI / 2, desk: 0.74 },
      basin: { at: [12.3, 0.86, 10.86], stand: [12.66, 10.86, PI], tap: [12.08, 0.98, 10.86], mirror: small.at, n: [1, 0, 0], water }, // (n: out from its wall)
      notice: { at: [14.95, 1.5, 3.85], n: [0, 0, 1] },
      // the wall opposite your door stays calm, so Hob stands out before it: Maret pounds one door on, and he knocks there on his round
      people: {
        maret: { door: [18.96, -0.17], z: 0.26, yaw: -PI / 2 },
        rounds: [[2, 0.32, -1], [13.2, 0.32, -1], [30, 3.02, 1], [35.6, 0.32, -1], [46.8, 3.02, 1]].map(([x, z, s]) => ({
          x,
          z,
          yaw: (s * PI) / 2,
          knock: [x - 0.16 * s, 1.42, s < 0 ? -0.17 : 3.57],
        })),
      },
      doorCell: doors.S2,
      knock: [13.2, 2.95, PI / 2],
    });
  }

  yield;
  // ---- S0: Ketch, who hoards ----
  yield;
  {
    const b = berth("S0", { paint: "brown", window: 3, flat: [[0.5, 4]], lamp: { power: 3.8, c: LAMP } });
    b.free("bed", 3.62, 4.54, 0, "S", { cloth: "wine", made: true, flip: true });
    b.toBack("desk", 2.2);
    modelAt(b.r, "deskLamp", b.x0 + 1.75, 0.74, 8.3, "S");
    b.r.lamp(b.x0 + 1.75, 1.08, 8.1, {
      power: 1.4,
      reach: 2.4,
      cone: 130,
      c: [1, 0.74, 0.42],
      face: b.r.list[b.r.list.length - 1],
    });
    b.free("cellRow", 2.35, 4.35, 0.74, "S", { n: 6, lit: 4 });
    b.free("chair", 2.2, 3.5, 0, "N");
    b.toWest("locker", 0.9, 0, { n: 29 });
    b.toWest("shelf", 2.2, 1.5, { things: "tins", seed: 3 });
    b.toWest("shelf", 2.2, 1.12, { things: "tins", seed: 8 });
    b.toWest("chest", 2.3, 0, { scale: 0.6 });
    b.toWest("packCrate", 3.3, 0);
    b.toWest("packCrate", 3.3, 0.34, { scale: 0.9 });
    b.toEast("shelf", 3.5, 1.45, { things: "tins", seed: 12 });
    b.toFront("crateDump", 3.2, 0, { scale: 0.75 });
  }
  yield;
  // ---- S1: emptied by the row keeper ----
  yield;
  {
    const b = berth("S1", { paint: "blue", window: 3, worn: 0.5, flat: [[0.8, 3]], lamp: { power: 5.4, fill: 0.42, c: COLD } });
    b.free("bed", 3.62, 4.54, 0, "S", { noMattress: true, flip: true });
    b.free("bedroll", 2.2, 4.3, 0, "S", { scale: 1.1 });
    b.toWest("shelf", 2.4, 1.5, { things: "empty" });
    b.toWest("hooks", 1.2, 1.72, { bare: true });
    b.free("chair", 1.6, 2.7, 0, "E");
    b.free("packCrate", 0.75, 3.7, 0, "N", { yaw: 0.2 });
    b.free("package", 0.75, 3.72, 0.34, "N", { yaw: -0.3 });
    b.free("trashPile", 3.3, 0.55, 0, "N");
    // paler squares where pictures hung
    b.face.east(5.6, 1.4, 0.0451, 5.9, 1.8, 0.047, [0.42, 0.45, 0.53], SOFT);
    b.face.east(6.05, 1.5, 0.0451, 6.25, 1.75, 0.047, [0.42, 0.45, 0.53], SOFT);
    paperSheet(rooms.hall1.s, 9.05, 1.75, 0.2, 0.26, 31, { c: [0.78, 0.74, 0.62], head: [0.62, 0.16, 0.14], d: 0.048 });
  }
  yield;
  // ---- S3: the shared washroom ----
  yield;
  {
    const r = rooms.S3,
      [x0, x1] = [17.5, 21.7],
      T = [0.3, 0.4, 0.44];
    tiledRoom(r, x0, 3.8, x1, 8.4, 2.5, { N: [hole(18.8)] }, T);
    ceilingLamp(r, 18.9, 5.2, 2.5, { fill: 0.26, power: 4.4, reach: 6, c: PALE });
    ceilingLamp(r, 19.6, 7.1, 2.5, { power: 2.2, reach: 5, c: PALE, fail: "stutter", failing: 0.4 });
    // three stalls at the back: thin walls on feet, doors ajar, one taped off
    for (let i = 0; i < 3; i++) {
      const x = x0 + 0.62 + i * 1.12;
      modelAt(r, "toilet", x, 0, 8.39, "S");
      r.box(x + 0.54, 0.16, 6.956, x + 0.58, 1.96, 8.39, [0.24, 0.32, 0.4], { wear: 0.9 });
      r.box(x + 0.535, 0, 6.97, x + 0.585, 0.16, 7.02, 13, SOFT);
      const d = { solid: false, wear: 0.9, turn: [0, [0.9, 0, 1.25][i], 0], pivot: [x - 0.5, 1, 6.97] };
      r.box(x - 0.5, 0.2, 6.955, x + 0.46, 1.85, 6.985, [0.5, 0.27, 0.17], d);
      r.box(x + 0.34, 1.0, 6.93, x + 0.4, 1.06, 6.956, 13, d);
      for (const y of [0.35, 1.6]) r.box(x - 0.56, y, 6.943, x - 0.47, y + 0.08, 6.99, 13, SOFT); // its hinges
    }
    r.box(x0, 0.16, 6.955, x0 + 0.1, 1.95, 6.985, [0.24, 0.32, 0.4], SOFT);
    r.box(x0, 1.95, 6.94, x0 + 3.48, 2.0, 7.015, 13, SOFT);
    r.box(x0 + 3.41, 0, 6.946, x0 + 3.47, 1.95, 7.01, 13);
    r.box(18.7, 1.2, 6.94, 19.72, 1.25, 6.956, [0.42, 0.4, 0.34], LCLOTH);
    // basins on the east wall under one long mirror, a trough of a pipe over them
    for (const z of [4.6, 5.35, 6.1]) modelAt(r, "basin", 21.69, 0, z, "E");
    r.box(21.69, 1.28, 4.25, 21.665, 1.78, 6.45, 15, SOFT);
    r.box(21.665, 1.31, 4.28, 21.66, 1.75, 6.42, [0.42, 0.52, 0.58], { solid: false, rim: 0, wet: 0.5, wear: 0.4 });
    for (const z of [4.98, 5.72]) r.box(21.66, 1.31, z - 0.005, 21.658, 1.75, z + 0.005, BLACK, SOFT);
    // a warm bulb somebody hung over the mirror when the tubes began to go: it lights the face you wash
    r.box(21.55, 2.42, 5.3, 21.67, 2.46, 5.42, 15, SOFT);
    r.box(21.604, 2.2, 5.354, 21.616, 2.42, 5.366, BLACK, SOFT);
    r.lamp(21.52, 2.1, 5.36, { c: LAMP, shadow: false, power: 3.4, reach: 4.6, cone: 168, dir: [-0.7, -0.7, 0], fill: 0.4, face: r.box(21.57, 2.12, 5.32, 21.65, 2.2, 5.4, [1, 0.8, 0.5], { glow: 0.4, solid: false }) });
    washLine(r, 17.52, 6.3, 21.62, 6.3, 2.2, 3, 8.8);
    pipeRun(r, [[21.6, 2.44, 4.1], [21.6, 1.95, 4.1], [21.6, 1.95, 6.6], [21.6, 2.44, 6.6]], 0.03, [0.17, 0.36, 0.4]); // prettier-ignore
    // the pump that gives out: a tank on the west wall, its gauge, pipes to the floor, wet boards
    r.box(17.52, 0.3, 4.55, 17.95, 1.35, 5.35, [0.2, 0.36, 0.38], { wear: 1 });
    for (const y of [0.45, 1.1]) r.box(17.51, y, 4.53, 17.965, y + 0.06, 5.37, 15);
    for (const z of [4.6, 5.24]) r.box(17.55, 0, z, 17.9, 0.3, z + 0.06, 15);
    r.box(17.94, 0.74, 4.85, 17.99, 0.94, 5.05, WORN, SOFT);
    r.box(17.99, 0.76, 4.87, 17.994, 0.92, 5.03, PAPER, SOFT);
    r.box(17.994, 0.83, 4.94, 17.998, 0.835, 5.01, [0.7, 0.15, 0.12], SOFT);
    pipeRun(r, [[17.72, 1.35, 4.95], [17.72, 2.44, 4.95]], 0.045, TINNY); // prettier-ignore
    modelAt(r, "bucket", 18.05, 0, 5.6, "W");
    modelAt(r, "bin", 21.2, 0, 3.86, "N");
    puddle(r, 18.6, 5.6, 1.3, 0.9);
    puddle(r, 20.9, 5.6, 0.9, 1.3);
    r.box(19.4, 0, 5.5, 19.8, 0.008, 5.9, 15, SOFT);
    for (let i = 0; i < 6; i++) r.box(19.44 + i * 0.06, 0.008, 5.54, 19.47 + i * 0.06, 0.01, 5.86, BLACK, SOFT);
  }
  yield;
  // ---- S4: Vos and Sill, a berth full of dead charge packs ----
  yield;
  {
    const b = berth("S4", { paint: "brown", window: 1.2, flat: [[1, 3.8]], lamp: { power: 4.2, c: WARM, v: 2.6 } });
    b.free("bed", 3.62, 4.54, 0, "S", { cloth: "rust", flip: true });
    b.toBack("bench", 1.95, 0, { w: 1.6 });
    b.free("chair", 1.95, 3.32, 0, "N", { c: [0.2, 0.36, 0.4] });
    b.free("stool", 0.8, 3.1);
    b.free("cellRow", 1.5, 4.45, 0.74, "S", { n: 6, lit: 1 });
    b.free("cellRow", 2.4, 4.45, 0.74, "S", { n: 5, lit: 0 });
    b.free("tools", 1.95, 4.2, 0.74, "S");
    modelAt(b.r, "deskLamp", b.x0 + 2.66, 0.74, 8.3, "S");
    b.r.lamp(b.x0 + 2.66, 1.08, 8.1, {
      power: 1.5,
      reach: 2.6,
      cone: 130,
      c: [1, 0.74, 0.42],
      face: b.r.list[b.r.list.length - 1],
    });
    b.toWest("locker", 0.9, 0, { n: 33 });
    b.toWest("shelf", 2.1, 1.5, { things: "tins", seed: 21 });
    b.toEast("shelf", 3.3, 1.45, { seed: 14 });
    b.toEast("hooks", 1.4, 1.72, { cloth: "night" });
    b.toEast("crateDump", 0.5, 0, { scale: 0.7 });
    for (const [u, v, y, a] of [[0.4, 2.0, 0, 0.2], [0.45, 2.35, 0, -0.1], [0.42, 2.18, 0.14, 0]]) b.free("pack", u, v, y, "W", { yaw: a }); // prettier-ignore
  }
  yield;
  // ---- S6: dice under a low lamp ----
  yield;
  {
    const b = berth("S6", { paint: "green", hung: [0.85], flat: [[1.8, 3]], gone: [[37.9, 4.4]], lamp: null }),
      [x, z] = b.at(2.1, 2.5),
      r = b.r;
    modelAt(r, "roundTable", x, 0, z, "N");
    modelAt(r, "chair", x + 0.76, 0, z, "E"); // (east of the table, so the doorway sees past the sitter: see People in NOTES.md)
    modelAt(r, "chair", x, 0, z + 0.76, "S", { c: [0.2, 0.36, 0.4] });
    // the lamp: a cable from the ceiling, a tin hood
    r.box(x - 0.05, 2.42, z - 0.05, x + 0.05, 2.46, z + 0.05, 15, SOFT);
    r.box(x - 0.006, 1.86, z - 0.006, x + 0.006, 2.42, z + 0.006, BLACK, SOFT);
    r.box(x - 0.06, 1.78, z - 0.06, x + 0.06, 1.86, z + 0.06, 15, SOFT);
    r.box(x - 0.13, 1.72, z - 0.13, x + 0.13, 1.78, z + 0.13, [0.24, 0.36, 0.3], SOFT);
    r.box(x - 0.19, 1.67, z - 0.19, x + 0.19, 1.72, z + 0.19, [0.24, 0.36, 0.3], { solid: false, wear: 1 });
    const face = r.box(x - 0.06, 1.645, z - 0.06, x + 0.06, 1.67, z + 0.06, [1, 0.85, 0.6], { glow: 0.4, solid: false });
    r.lamp(x, 1.62, z, { power: 5, reach: 6, cone: 160, c: [1, 0.7, 0.38], face, fill: 0.55 });
    wallLamp(b.face.back, b.x0 + 0.85, 1.75, { power: 1.6, reach: 4, fill: 0.4 }); // the night light over the bottle crates: they pour in the dark corner
    // (the middle and the two sides where they sit stay clear, for their dice, shaker and hands)
    modelAt(r, "bottle", x - 0.3, 0.74, z + 0.02, "N");
    modelAt(r, "mug", x + 0.3, 0.74, z - 0.06, "N", { c: [0.5, 0.3, 0.2] });
    b.free("bed", 3.62, 4.54, 0, "S", { cloth: "night", made: true, flip: true });
    b.toWest("locker", 0.9, 0, { n: 35 });
    b.toWest("shelf", 2.4, 1.5, { seed: 17 });
    b.toBack("packCrate", 0.6, 0);
    b.toBack("packCrate", 1.1, 0);
    b.toBack("bottle", 0.55, 0.34);
    b.toBack("bottle", 0.7, 0.34, { c: [0.4, 0.24, 0.12] });
    b.toEast("bin", 0.8, 0);
  }
  yield;
  // ---- S7: burnt out, its door jammed ----
  yield;
  {
    const b = berth("S7", {
        paint: "grey",
        mix: 0.3,
        worn: 0.9,
        hung: [1.7, 3.3, 3.9],
        gone: [
          [41.2, 6.9],
          [43, 7.2],
        ],
      }),
      r = b.r;
    ceilingLamp(r, b.x0 + 2.1, 6, b.h, { w: 0.6, d: 0.3, dead: true });
    b.free("bed", 3.62, 4.54, 0, "S", { noMattress: true, flip: true });
    b.free("crateDump", 1.7, 4.5, 0, "S");
    b.toWest("scrapHeap", 3.6, 0, { scale: 0.8 });
    b.toWest("locker", 1.6, 0, { n: 36, c: [0.13, 0.13, 0.15] });
    r.box(b.x0 + 1.2, 0.6, 6.6, b.x0 + 2.4, 0.64, 7.6, [0.17, 0.18, 0.26], { turn: [0.6, 0.3, 0.1], wear: 1 });
    for (const [u, l] of [[1.5, 1.1], [1.9, 0.7], [2.5, 1.3]]) cable(r, [b.x0 + u, 2.5, 5.6], [b.x0 + u, 2.48 - l, 5.6], 0, BLACK, 0.012), r.box(b.x0 + u - 0.03, 2.43, 5.57, b.x0 + u + 0.03, 2.47, 5.63, 15, SOFT); // prettier-ignore
    r.lamp(b.x0 + 2.4, 1.6, 5.7, { power: 2.4, reach: 5.5, fill: 0.3, c: COLD, bare: true });
  }
  yield;
  // ---- N0: poor and tidy ----
  yield;
  {
    const b = berth("N0", { paint: "blue", window: 1.4, hung: [1.4], flat: [[0.8, 1.8]], lamp: { power: 3, c: WARM } });
    b.free("bed", 3.62, 4.54, 0, "N", { cloth: "grey", made: true });
    b.toBack("shelf", 1.4, 1.08, { seed: 31, w: 0.8 });
    b.toWest("chest", 3.2, 0, { scale: 0.6 });
    b.toWest("hooks", 1.2, 1.72, { cloth: "wine" });
    b.free("stool", 2.4, 3.9);
  }
  yield;
  // ---- N1: lived in, nobody home ----
  yield;
  {
    const b = berth("N1", { paint: "ochre", window: 2.2, hung: [0.3], flat: [[1.8, 4]], lamp: { power: 4.4, c: WARM } });
    b.free("bed", 3.62, 4.54, 0, "N", { cloth: "moss", made: true });
    b.toBack("desk", 2.0);
    b.free("chair", 2.0, 3.45, 0, "S");
    modelAt(b.r, "deskLamp", b.x0 + 1.55, 0.74, -4.9, "N");
    b.r.lamp(b.x0 + 1.55, 1.08, -4.7, {
      power: 1.5,
      reach: 2.6,
      cone: 130,
      c: [1, 0.74, 0.42],
      face: b.r.list[b.r.list.length - 1],
    });
    b.free("mug", 2.1, 4.3, 0.74);
    b.toWest("locker", 1.0, 0, { n: 21 });
    b.toWest("shelf", 2.5, 1.5, { seed: 25, w: 1.1 });
    b.toWest("shelf", 2.5, 1.12, { seed: 29, w: 1.1 });
    b.toEast("shelf", 3.4, 1.45, { seed: 6 });
    b.toEast("jugs", 1.4, 0, { scale: 0.8 });
    paperSheet(b.face.east, -2.6, 1.6, 0.4, 0.5, 9, { c: [0.35, 0.45, 0.45] });
  }
  yield;
  // ---- N4: Ilse, who mends boots ----
  yield;
  {
    const b = berth("N4", {
        paint: "ochre",
        window: 0.8,
        hung: [3.2],
        gone: [[25.8, -4.4]],
        flat: [[1.6, 4]],
        lamp: { power: 5, fill: 0.5, c: WARM },
      }),
      r = b.r;
    b.free("bed", 3.62, 4.54, 0, "N", { cloth: "rust", made: true });
    b.toBack("bench", 2.0, 0, { w: 1.7 });
    b.free("chair", 2.0, 3.42, 0, "S", { c: [0.34, 0.24, 0.16] });
    b.free("lastBoot", 2.0, 4.18, 0.74);
    b.free("tools", 2.52, 4.25, 0.74);
    modelAt(r, "deskLamp", b.x0 + 1.6, 0.74, -4.9, "N");
    r.lamp(b.x0 + 1.6, 1.08, -4.7, { power: 2.2, reach: 3, cone: 135, c: [1, 0.76, 0.45], face: r.list[r.list.length - 1] });
    // racks of boots on the west wall, a tag on each pair, a row on the floor
    for (const y of [0.55, 0.95, 1.35]) {
      b.toWest("shelf", 2.7, y, { things: "empty", w: 1.7 });
      for (let i = 0; i < 6; i++) if (hash(i * 3.3 + y * 7) > 0.2) b.toWest("boots", 2.0 + i * 0.28, y, { c: [[0.36, 0.21, 0.13], [0.2, 0.17, 0.17], [0.16, 0.2, 0.27], [0.3, 0.25, 0.2]][Math.floor(hash(i + y) * 4)], off: 0.02, scale: 0.78 }); // prettier-ignore
    }
    for (let i = 0; i < 4; i++) b.toWest("boots", 2.05 + i * 0.36, 0, { off: 0.03 + 0.04 * hash(i), c: [0.24, 0.18, 0.15] });
    b.toEast("shelf", 3.3, 1.45, { seed: 41 });
    // Ilse sits here, under the room's own lamp by the open door, where the light is best and customers find her: a board on a crate for a table,
    // the pair of the boot in her hands on it, thread, an awl; cuttings on the floor
    modelAt(r, "packCrate", 24.58, 0, -3.04, "N");
    r.box(24.33, 0.343, -3.03, 24.83, 0.36, -2.73, [0.42, 0.3, 0.2], { wear: 1, solid: false });
    modelAt(r, "mending", 24.58, 0.36, -3.0, "N");
    for (const [u, v, w, d, i] of [[24.72, -2.42, 0.09, 0.05, 0], [24.62, -1.98, 0.05, 0.08, 1], [24.86, -2.2, 0.06, 0.04, 2], [24.5, -2.52, 0.07, 0.03, 0]]) r.box(u, 0, v, u + w, 0.004, v + d, [[0.4, 0.24, 0.15], [0.22, 0.18, 0.18], [0.5, 0.36, 0.22]][i], { ...LCLOTH, turn: [0, u * 9, 0], rim: 0 }); // prettier-ignore
    b.toEast("tarp", 1.2, 0, { scale: 0.7 });
    b.toFront("hooks", 3.2, 1.72, { cloth: "sand" });
  }
  yield;
  // ---- N5: Venn, who owes everybody ----
  yield;
  {
    const b = berth("N5", {
        paint: "blue",
        window: 1.6,
        flat: [[2, 3.2]],
        worn: 0.55,
        gone: [[31.3, -3.4]],
        lamp: { power: 6.4, fill: 0.42, c: SICK, fail: "stutter", failing: 0.4 },
      }),
      r = b.r;
    b.free("bed", 3.62, 4.54, 0, "N", { cloth: "night" });
    b.toWest("locker", 1.2, 0, { n: 25 });
    b.toWest("shelf", 2.6, 1.5, { things: "empty" });
    // a stool knocked over: it lies on two legs and the edge of its seat
    const p = b.at(1.2, 3.5);
    for (const x of [-0.15, 0.12])
      for (const y of [0.0, 0.27]) r.box(p[0] - 0.42, y + 0.02, p[1] + x, p[0], y + 0.05, p[1] + x + 0.03, 15, SOFT);
    r.box(p[0], 0, p[1] - 0.17, p[0] + 0.03, 0.34, p[1] + 0.17, [0.5, 0.3, 0.19], { wear: 1 });
    b.toEast("trashPile", 1.2, 0);
    b.free("bottle", 0.5, 3.9, 0, "N");
    b.free("bottle", 0.62, 4.0, 0, "N", { c: [0.4, 0.24, 0.12] });
    b.free("jugs", 2.2, 4.45, 0, "N", { scale: 0.7 });
  }
  yield;
  // ---- N6: dark but for one small green light ----
  yield;
  {
    const b = berth("N6", { paint: "grey" });
    ceilingLamp(b.r, b.x0 + 2.1, -2.6, b.h, { w: 0.6, d: 0.3, dead: true });
    b.free("bed", 3.62, 4.54, 0, "N", { cloth: "grey" });
    b.toBack("desk", 1.8);
    b.toBack("radio", 1.7, 0.78);
    b.toWest("locker", 1.2, 0, { n: 26 });
    const f = b.r.box(b.x0 + 2.25, 0.74, -4.7, b.x0 + 2.33, 0.86, -4.62, [0.5, 1, 0.6], { glow: 0.12, solid: false });
    b.r.lamp(b.x0 + 2.29, 1.0, -4.5, { power: 0.8, reach: 4, c: [0.5, 1, 0.65], dir: [0, -0.3, 0.95], face: f });
  }
  yield;
  // ---- N7: empty. N8: a store with a chest ----
  yield;
  {
    const b = berth("N7", {
      paint: "grey",
      window: 2,
      worn: 0.6,
      gone: [[40.6, -1.4]],
      flat: [[1.2, 2.4]],
      lamp: { power: 4, fill: 0.42, c: COLD },
    });
    b.free("bed", 3.62, 4.54, 0, "N", { bare: true });
    b.free("tarp", 1.1, 3.8, 0, "N", { scale: 0.8 });
    b.toWest("shelf", 1.8, 1.5, { things: "empty" });
    const c = berth("N8", { paint: "green", worn: 0, lamp: { power: 4.6, fill: 0.34, c: WARM } });
    c.toBack("chest", 2.2, 0, { scale: 0.62 });
    c.toWest("cargoBox", 3.6, 0, { scale: 0.8 });
    c.toWest("cargoBox", 2.35, 0, { scale: 0.7 });
    c.toWest("cargoBox", 3.62, 1.152, { scale: 0.5 });
    c.toEast("crateDump", 3.4, 0);
    c.toEast("scrapHeap", 1.9, 0, { scale: 0.8 });
    c.free("packCrate", 2.9, 4.3, 0, "N", { yaw: 0.2 });
  }

  yield;
  // ---- the hall's own things ----
  const hall = x => rooms["hall" + clamp(Math.floor(x / BAY), 0, 8)],
    onN = (n, x, y = 0, p) => modelAt(hall(x), n, x, y, 0.046, "N", p),
    onS = (n, x, y = 0, p) => modelAt(hall(x), n, x, y, 3.354, "S", p);
  // the west end: a sealed bulkhead that nobody opens, and what was swept up against it
  yield;
  {
    const r = rooms.hall0,
      w = hullWall(r, "W", 0, 0, 3.4, H, [], { kind: "plate", c: [0.27, 0.27, 0.33] });
    for (const z of [0.6, 2.62]) w(z, 0, 0, z + 0.18, 2.4, 0.2, 15, { wear: 1 });
    w(0.6, 2.4, 0, 2.8, 2.58, 0.2, 15, { wear: 1 });
    w(0.78, 0.02, 0.05, 2.62, 2.4, 0.093, [0.4, 0.27, 0.2], { wear: 1 });
    w(1.69, 0.02, 0.09, 1.71, 2.4, 0.097, BLACK, SOFT);
    for (const a of [1, -1])
      r.box(0.09, 1.12 - a * 0.002, 0.62, 0.152 + a * 0.002, 1.28 + a * 0.002, 2.78, [0.33, 0.33, 0.38], {
        solid: false,
        wear: 1,
        turn: [a * 0.72, 0, 0],
      });
    r.box(0.15, 1.05, 1.55, 0.18, 1.35, 1.85, RIM, { solid: false, wear: 1 });
    w(0.78, 0.02, 0.09, 2.62, 0.3, 0.1, [0.86, 0.6, 0.22], { kind: "hazard", solid: false, wear: 1 });
    paperSheet(w, 1.2, 1.75, 0.3, 0.38, 60, { head: [0.62, 0.16, 0.14], d: 0.095 });
    hazardStrip(r, 0.4, 0.3, 0.62, 3.1);
    modelAt(r, "scrapHeap", 0.75, 0, 2.6, "W", { scale: 0.8 });
    modelAt(r, "scrap", 0.7, 0, 0.7, "W", { scale: 0.8 });
    onN("crateDump", 4.4, 0, { scale: 0.7 });
  }
  // a round fan (stopped), hose, notices: something to look at in every bay
  onS("fanStopped", 4.3, 1.25);
  onN("ventRound", 10.1, 1.3);
  onS("ventRound", 26.9, 1.3);
  onS("fanStopped", 32.6, 1.25);
  onN("fanStopped", 49, 1.25);
  onS("jugs", 9.95, 0, { scale: 0.7 });
  // what the walls carry: pipes with wheels, switch boxes, fire hoses
  for (const x of [5.05, 16.35, 44.4]) valvePipe(hall(x).n, x, 2.55);
  for (const x of [16.2, 33.3]) valvePipe(hall(x).s, x, 2.66, { r: 0.035, c: [0.33, 0.22, 0.18] });
  for (const x of [6.35, 28.75]) hoseCase(hall(x).n, x, 0.95);
  for (const x of [10.55, 49.4]) hoseCase(hall(x).s, x, 0.95);
  for (const x of [25.8, 48.35]) fuseBox(hall(x).n, x, 1.25, 2.6);
  for (const x of [5.05, 21.6]) fuseBox(hall(x).s, x, 1.25, 2.55);
  fuseBox(rooms.hall5.n, 32.5, 1.25, 2.6, { open: true }); // where the circuit of bays 5 to 7 burnt
  // Maret's door, k2: a bin
  onN("bin", 15.1);
  // the notice board of k3, on the north wall
  yield;
  {
    const r = rooms.hall3,
      n = r.n,
      [u, v] = [21.1, 1.55];
    n(u - 0.85, v - 0.5, 0, u + 0.85, v + 0.5, 0.054, [0.33, 0.2, 0.15], { kind: "cloth", solid: false });
    panelFrame(
      (a, b, c, d, e, f, g, o) => n(a, b, c, d, e, f, g, o),
      u - 0.9,
      v - 0.55,
      u + 0.9,
      v + 0.55,
      0.06,
      0.075,
      [0.42, 0.3, 0.2],
    );
    const S = [[-0.62, 0.2, 0.3, 0.4], [-0.25, 0.24, 0.26, 0.34, [0.6, 0.46, 0.34]], [0.12, 0.17, 0.34, 0.44], [0.6, 0.22, 0.28, 0.36, [0.78, 0.74, 0.62], [0.62, 0.16, 0.14]], [-0.55, -0.27, 0.28, 0.32, [0.5, 0.56, 0.56]], [-0.16, -0.24, 0.3, 0.4], [0.24, -0.28, 0.24, 0.3, [0.78, 0.74, 0.62], [0.62, 0.16, 0.14]], [0.6, -0.22, 0.32, 0.4, [0.6, 0.46, 0.34]]]; // prettier-ignore
    S.forEach(([a, b, w, h, c, head], i) => paperSheet(n, u + a, v + b, w, h, i * 7 + 3, { c, head, d: 0.054 + i * 0.0014 }));
    n(u - 0.5, v + 0.55, 0, u + 0.5, v + 0.6, 0.16, 15, SOFT); // a strip light over it
    const f = n(u - 0.45, v + 0.54, 0.08, u + 0.45, v + 0.555, 0.13, [1, 0.8, 0.55], { glow: 0.12, solid: false });
    r.lamp(u, v + 0.52, 0.2, { shadow: false, power: 1.3, reach: 2.6, dir: [0, -0.96, -0.28], c: WARM, face: f });
  }
  // the washroom: a bare tube over its door, wet plates before it, the duct that takes its damp air away, and the drip under it
  yield;
  {
    const r = rooms.hall3;
    tubeLamp(r.s, 18.8, 2.4, 1.2, { shadow: false, c: [0.62, 0.86, 1], power: 2.2, reach: 3.6 });
    const tin = [0.33, 0.34, 0.4],
      duct = (h, x0, x1) => {
        h.box(x0, 2.42, 2.35, x1, 2.7, 2.85, tin, { wear: 1, solid: false });
        for (let x = Math.ceil(x0 / 1.4) * 1.4; x < x1; x += 1.4)
          h.box(x - 0.03, 2.395, 2.325, x + 0.03, H, 2.875, 15, { solid: false });
      };
    duct(r, 20.3, 22.4);
    duct(rooms.hall4, 22.4, 23.6);
    duct(rooms.hall4, 25.4, 26.6);
    // where its hangers gave: two lengths sag to the middle, taped where they part, a strap still round the low place
    {
      const h = rooms.hall4,
        a = 0.17;
      for (const [x, s] of [[23.58, -1], [25.42, 1]]) h.box(Math.min(x, x - s * 0.95), 2.425, 2.36 + s * 0.002, Math.max(x, x - s * 0.95), 2.69, 2.84 - s * 0.002, tin, { wear: 1, solid: false, turn: [0, 0, s * a], pivot: [x, 2.69, 2.6] }); // prettier-ignore
      h.box(24.38, 2.24, 2.345, 24.63, 2.56, 2.855, [0.42, 0.4, 0.34], LCLOTH);
      for (const z of [2.33, 2.86]) h.box(24.49, 2.3, z, 24.52, H, z + 0.01, 15, SOFT);
      cable(h, [24.75, 2.72, 2.6], [24.75, 2.05, 2.6], 0, BLACK, 0.01);
      h.box(24.7, 2.7, 2.55, 24.8, H, 2.65, 15, SOFT);
    }
    r.box(20.3, 2.44, 2.85, 20.8, 2.69, 3.4, [0.33, 0.34, 0.4], { wear: 0.9, solid: false });
    rooms.hall4.box(26.1, 2.44, 2.85, 26.6, 2.69, 3.4, [0.33, 0.34, 0.4], { wear: 0.9, solid: false });
    // the drip under it, its tray, the wet
    puddle(r, 20.5, 2.75, 0.8, 0.5);
    puddle(r, 17.55, 2.65, 1, 0.7);
    puddle(r, 19.65, 3.05, 0.7, 0.45);
  }
  onN("bucket", 26.4);
  modelAt(hall(26.8), "broom", 26.9, 0, 0.05, "N", { scale: 0.72 });
  onN("packCrate", 27.36);
  onS("bin", 27.5);
  // what nobody carries away, pushed against the walls, more of it towards the dead bay
  onN("packCrate", 9.25);
  onS("scrap", 10.6, 0, { scale: 0.5 });
  onS("packCrate", 15.35);
  onN("trashPile", 17.1);
  onN("scrap", 21.6, 0, { scale: 0.5 });
  onS("scrap", 28.9, 0, { scale: 0.6 });
  onN("crateDump", 31.75, 0, { scale: 0.55 });
  onS("trashPile", 32.7);
  onS("scrapHeap", 34.4, 0, { scale: 0.5 });
  onN("scrapHeap", 39.95, 0, { scale: 0.6 });
  onS("trashPile", 40);
  onN("tarp", 42.55, 0, { scale: 0.6 });
  onS("crateDump", 45.7, 0, { scale: 0.65 });
  // damp: stains under the ceiling, a tray under the worst of it
  for (const [x, z, w, d] of [[9.2, 0.7, 1.2, 0.9], [20.4, 2.6, 1.4, 1], [28.9, 2.8, 1, 0.8], [36.2, 1.2, 1.6, 1.2], [40.4, 2.6, 1.3, 1], [43.6, 2.7, 1.6, 1.1]]) dampStain(hall(x), x, z, w, d, H - 0.0405); // prettier-ignore
  hall(31.2).box(30.95, 0, 2.62, 31.4, 0.012, 3.02, TINNY, { solid: false, wear: 1 });
  for (const [a, b, c, d] of [[30.95, 2.62, 31.4, 2.64], [30.95, 3.0, 31.4, 3.02], [30.95, 2.64, 30.97, 3.0], [31.38, 2.64, 31.4, 3.0]]) hall(31.2).box(a, 0.012, b, c, 0.05, d, TINNY, { solid: false, wear: 1 }); // prettier-ignore
  hall(31.2).box(30.97, 0.012, 2.64, 31.38, 0.026, 3.0, [0.05, 0.08, 0.12], { wet: 1, rim: 0, solid: false });
  puddle(hall(31.2), 31.3, 2.75, 1.1, 0.8);
  ticks.push(drip([31.17, 2.68, 2.82], 0.026, hall(31.2), 1.9));
  // the dead stretch: a hanging cable by lamp 5, a bedroll with someone's few things, the panel being patched
  cable(rooms.hall5, [33.1, 2.55, 3.35], [33.2, 1.1, 3.33], 0, BLACK, 0.014);
  // the sleeper's own hand lamp hangs over them on its last cell: nobody lies in a dead bay without one
  onS("bedroll", 38.15, 0, { scale: 1.7, flip: true });
  onS("mug", 37.05);
  onS("bottle", 36.92);
  onS("package", 36.65, 0);
  yield;
  {
    const r = rooms.hall6,
      face = modelAt(r, "handLamp", 38.05, 1.3, 3.4, "S");
    r.lamp(38.1, 1.1, 3.19, {
      power: 2.8,
      reach: 4.2,
      cone: 170,
      dir: [0.2, -0.95, -0.2],
      c: [1, 0.62, 0.32],
      face,
      fill: 0.6,
      shadow: true,
    });
  }
  yield;
  {
    const r = rooms.hall6,
      n = r.n,
      u = 37.9;
    // the hole where the plate was: wires, a burnt box; its plate leans beside it, tools on the floor
    n(u - 0.5, 0.75, 0.046, u + 0.5, 1.75, 0.05, BLACK, SOFT);
    panelFrame(n, u - 0.55, 0.7, u + 0.55, 1.8, 0.06, 0.075, [0.42, 0.33, 0.25]);
    n(u - 0.32, 1.25, 0.05, u - 0.02, 1.6, 0.1, [0.42, 0.43, 0.48], SOFT);
    for (let i = 0; i < 3; i++)
      n(
        u - 0.28 + i * 0.09,
        1.3,
        0.1,
        u - 0.23 + i * 0.09,
        1.54,
        0.125,
        [
          [0.7, 0.5, 0.2],
          [0.6, 0.2, 0.14],
          [0.16, 0.36, 0.4],
        ][i],
        SOFT,
      );
    n(u + 0.12, 0.95, 0.05, u + 0.36, 1.3, 0.12, [0.5, 0.28, 0.18], SOFT);
    for (let i = 0; i < 5; i++) n(u + 0.14, 0.99 + i * 0.06, 0.12, u + 0.34, 1.02 + i * 0.06, 0.13, [0.62, 0.5, 0.36], SOFT);
    n(u - 0.44, 0.8, 0.05, u - 0.36, 1.7, 0.09, WORN, SOFT);
    n(u + 0.4, 0.8, 0.05, u + 0.44, 1.7, 0.08, [0.6, 0.38, 0.2], SOFT);
    // the patcher's own lamp, on the deck, looking up at the work
    r.box(u + 0.62, 0, 0.72, u + 0.84, 0.03, 0.94, 15, SOFT);
    r.box(u + 0.7, 0.03, 0.8, u + 0.76, 0.12, 0.86, 15, SOFT);
    r.box(u + 0.66, 0.1, 0.74, u + 0.8, 0.22, 0.88, [0.6, 0.3, 0.14], SOFT);
    const w = r.box(u + 0.655, 0.12, 0.735, u + 0.665, 0.2, 0.865, [1, 0.85, 0.6], { glow: 0.25, solid: false });
    r.lamp(u + 0.62, 0.17, 0.78, {
      power: 3,
      reach: 4.5,
      cone: 120,
      fill: 0.2,
      dir: [-0.5, 0.74, -0.45],
      c: [1, 0.76, 0.46],
      face: w,
    });
    cable(r, [u + 0.8, 0.013, 0.8], [u + 1.1, 0.013, 0.1], 0);
    for (const [a, b, c, d, col] of [[-0.25, 1.25, 0.15, 1.0, [0.6, 0.2, 0.14]], [-0.15, 1.25, 0.2, 1.05, [0.16, 0.36, 0.4]], [-0.08, 1.6, 0.25, 1.3, [0.75, 0.55, 0.2]], [-0.4, 1.7, -0.3, 0.85, BLACK]]) cable(r, [u + a, b, 0.09], [u + c, d, 0.11], 0.1, col, 0.009); // prettier-ignore
    const f = n(u + 0.2, 1.31, 0.05, u + 0.28, 1.34, 0.09, [0.6, 0.8, 1], { glow: 0.2, solid: false }),
      l = r.lamp(u + 0.24, 1.35, 0.3, { power: 1.6, reach: 3.6, c: [0.6, 0.78, 1], dir: [0, -0.35, 0.94], face: f });
    r.box(u - 1.6, 0, 0.1, u - 0.64, 0.98, 0.13, STEEL, { turn: [-0.13, 0, 0], pivot: [u - 1.1, 0, 0.2], wear: 1, solid: false });
    modelAt(r, "toolTray", u + 0.8, 0, 0.09, "N", { scale: 0.55 });
    modelAt(r, "tools", u - 0.3, 0, 0.3, "N");
    ticks.push(sparks([u + 0.24, 1.32, 0.1], r, l, 1.7));
  }
  ticks.push(sparks([doorX(7) + 0.5, 1.4, 3.42], rooms.hall7, null, 2.6, -1));
  // what people do to a wall in years: hands at every door, feet down the middle, a child's marks by the notice board, tape on the pipes
  for (let k = 0; k < 9; k++)
    for (const [put, id] of [[rooms["hall" + k].n, "N"], [rooms["hall" + k].s, "S"]]) if (id + k !== "S3" && id + k !== "S0" && hash(k * 2.3 + (id === "S")) > 0.35) handDirt(put, doorX(k) - 0.86, 1.15, 0.24, 0.6, 0.046, k * 3 + (id === "S" ? 7 : 1)); // prettier-ignore
  for (let k = 0; k < 9; k++) footDirt(rooms["hall" + k], k * BAY + 0.6, 1.7, k * BAY + 5, 1.7, 0, 5);
  heightMarks(rooms.hall4.n, 27.7, 0.046);
  for (const [x, y, z, t] of [[11.9, 2.57, 0.15, 0.075], [29.6, 2.42, 0.12, 0.045], [41.4, 2.57, 0.15, 0.075]]) pipeTape(hall(x), x, y, z, t, 0.34);
  // washing before the dark bay, the bucket that catches the lobby's drip
  washLine(rooms.hall1, 7.05, 0.09, 7.05, 3.31, 2.52, 4, 3.7, 0.08);
  // the leak: a pipe on the south wall with a split joint and a rag, a bucket under it, the puddle where it ran over
  yield;
  {
    const r = rooms.hall7,
      x = 43.7;
    pipeRun(r, [[x, 2.72, 3.24], [x, 1.42, 3.24], [x + 0.85, 1.42, 3.24], [x + 0.85, 0.05, 3.24]], 0.055, [0.36, 0.3, 0.26]); // prettier-ignore
    for (const [a, b] of [[x, 2.0], [x + 0.85, 0.7]]) r.s(a - 0.04, b, 0, a + 0.04, b + 0.06, 0.24, 15, SOFT); // prettier-ignore
    r.box(x + 0.3, 1.33, 3.15, x + 0.52, 1.5, 3.33, [0.5, 0.22, 0.16], LCLOTH);
    r.box(x + 0.33, 1.18, 3.17, x + 0.42, 1.36, 3.2, [0.5, 0.22, 0.16], LCLOTH);
    modelAt(r, "bucket", x + 0.41, 0, 3.34, "S");
    puddle(r, x + 0.5, 2.85, 1.7, 0.8);
    onS("bin", x - 0.75);
    modelAt(r, "scrap", x - 0.4, 0, 2.95, "S", { scale: 0.5 });
    ticks.push(steam([x + 0.41, 1.44, 3.12], r, [-0.25, 0.3, -1]));
    ticks.push(drip([x + 0.41, 1.3, 3.19], 0.24, r, 1.1));
  }
  ticks.push(drip([20.5, 2.412, 2.75], 0.01, rooms.hall3, 2.7));
  onN("cargoBox", 48.6, 0, { scale: 0.6 });
  onN("package", 48.5, 0.864);

  yield;
  // ---- the lobby: the one well lit, painted place on the row ----
  const lift = {};
  yield;
  {
    const L = 3.15,
      r = room("lobby", [50.4, -1.2, 56.2, 4.6], [0.055, 0.055, 0.075]),
      o = {
        c: [0.45, 0.37, 0.3],
        plate: 1.4,
        mix: 0.12,
        top: 2.45,
        worn: 0.3,
        plain: [
          [51.8, 54.2],
          [50.6, 51.9],
          [3, 3.7],
        ],
      };
    link("hall8", "lobby", [50.35, 0, 0, 50.45, H, 3.4]);
    deckAndRoof(r, 50.4, -1.2, 56, 4.6, L, {
      plate: 1.15,
      worn: 0.8,
      gone: [
        [52, 4],
        [55, 1],
      ],
    });
    const w = hullWall(r, "W", 50.4, -1.2, 4.6, L, [[-0.02, 3.42, H + 0.01]], o),
      n = hullWall(r, "N", -1.2, 50.4, 56, L, [], o),
      s = hullWall(r, "S", 4.6, 50.4, 56, L, [], o),
      e = hullWall(r, "E", 56, -1.2, 4.6, L, [[0.42, 2.98, 2.3]], o);
    // the mouth of the hall: two heavy ribs and a beam
    for (const z of [-0.16, 3.56]) w(z - 0.144, 0, 0, z + 0.144, L - 0.01, 0.24, 15, { wear: 1 });
    w(-0.02, H - 0.02, 0, 3.42, L, 0.2, [0.31, 0.31, 0.37], { wear: 1 });
    ceilingLamp(r, 53.2, 1.0, L, { w: 1.4, d: 0.4, power: 6.4, reach: 8.5, c: [1, 0.76, 0.48] });
    ceilingLamp(r, 53.2, 3.2, L, { w: 1.4, d: 0.4, power: 2.6, reach: 6, c: [1, 0.7, 0.4], fail: "dip", failing: 0.3 });
    roofGrille(r, 51.4, 2, L - 0.04, 0.8, 0.5);
    roofGrille(r, 55, -0.4, L - 0.04, 0.8, 0.5);
    // the lift's frame, its sign, the floor it is on, the call button
    for (const z of [0.42, 2.8]) e(z, 0, 0, z + 0.18, 2.3, 0.16, [0.42, 0.44, 0.5], { wear: 0.9 });
    e(0.6, 2.12, 0, 2.8, 2.3, 0.155, [0.42, 0.44, 0.5], { wear: 0.9 });
    r.box(56, -0.05, 0.6, 56.3, 0.004, 2.8, 15, { kind: "deck" });
    // the slot its leaves run in: closed at both ends, under and over
    r.box(56.18, -0.12, -0.72, 56.32, 2.31, -0.62, DARK);
    r.box(56.18, -0.12, 4.02, 56.32, 2.31, 4.12, DARK);
    for (const [p, q] of [[-0.72, 0.41], [2.99, 4.12]]) r.box(56.296, -0.11, p + 0.004, 56.33, 2.305, q - 0.004, DARK, SOFT); // prettier-ignore
    r.box(56.18, 2.125, -0.65, 56.32, 2.3, 4.05, DARK, SOFT);
    r.box(56.19, -0.1, -0.65, 56.31, 0, 4.05, DARK, SOFT);
    tubeLamp(e, 1.35, 2.72, 1.1, { c: [1, 0.66, 0.34], power: 1.8 }); // two tubes over the lift, one of them dead
    e(2.0, 2.675, 0, 2.6, 2.765, 0.1, [0.4, 0.42, 0.46], { solid: false, wear: 1 });
    hazardStrip(r, 55.62, 0.5, 55.84, 2.9);
    e(3.24, 1.02, 0, 3.5, 1.46, 0.07, [0.5, 0.52, 0.56], { solid: false, wear: 0.8 });
    e(3.27, 1.24, 0.07, 3.47, 1.42, 0.074, BLACK, SOFT);
    digits(e, 7, 3.37, 1.27, 0.074, 0.12, [1, 0.62, 0.22], 1, { glow: 0.08 });
    e(3.33, 1.1, 0.07, 3.41, 1.18, 0.085, [1, 0.6, 0.24], { glow: 0.06, solid: false, lampless: true });
    e(3.355, 1.46, 0, 3.385, 2.45, 0.05, 15, SOFT);
    // cargo dumped when the lift stopped taking it, in the south-east corner; a bin and a bench on the north side; a dead screen
    modelAt(r, "cargoBox", 54.6, 0, 4.54, "S", { scale: 0.8 });
    modelAt(r, "cargoBox", 54.7, 1.152, 4.45, "S", { scale: 0.5 });
    modelAt(r, "crateDump", 53.25, 0, 4.54, "S", { scale: 0.9 });
    modelAt(r, "tarp", 52.05, 0, 4.54, "S", { scale: 0.75 });
    modelAt(r, "bin", 50.9, 0, -1.14, "N");
    footDirt(r, 50.8, 1.7, 55.6, 1.7, 0, 16);
    handDirt(e, 3.75, 1.15, 0.4, 0.6);
    handDirt(s, 52.4, 1.1, 0.8, 0.5);
    modelAt(r, "bucket", 54.9, 0, -0.5, "N");
    puddle(r, 54.8, -0.2, 0.9, 0.6);
    ticks.push(drip([54.9, L - 0.05, -0.35], 0.24, r, 2.3));
    modelAt(r, "bedroll", 51.3, 0, 4.5, "S", { scale: 1.3 });
    n(52.2, 0.42, 0.05, 54, 0.46, 0.45, [0.42, 0.29, 0.19], { wear: 1 });
    for (const x of [52.35, 53.8]) n(x - 0.03, 0, 0.08, x + 0.03, 0.42, 0.42, 15);
    n(52.2, 0.7, 0.05, 54, 0.92, 0.09, [0.42, 0.29, 0.19], { wear: 1, solid: false });
    n(52.5, 1.3, 0.045, 53.7, 2.1, 0.07, 15, SOFT);
    n(52.54, 1.34, 0.07, 53.66, 2.06, 0.074, [0.1, 0.14, 0.2], SOFT);
    // (dead for years: its glass is cracked and taped, one bar of it still glows)
    n(52.6, 1.42, 0.074, 53.05, 1.434, 0.077, [1, 0.6, 0.24], { glow: 0.03, solid: false, lampless: true });
    for (const [i, a] of [0.5, 1.2, 2.4, 3.7, -0.7].entries()) n(53.2, 1.698, 0.074, 53.2 + [0.4, 0.3, 0.45, 0.3, 0.38][i], 1.702, 0.0765 + i * 0.0005, [0.5, 0.55, 0.6], { solid: false, rim: 0, turn: [0, 0, a], pivot: [53.2, 1.7, -1.1] }); // prettier-ignore
    tapeCross(n, 53.2, 1.7, 0.6, 0.0785);
    wallLamp(s, 51.4, 2.0, { c: LAMP, power: 1.4 });
    s(51.386, 2.13, 0, 51.414, 2.45, 0.09, 15, SOFT);
    s(50.95, 1.3, 0.045, 51.5, 1.75, 0.049, [0.4, 0.37, 0.32], LCLOTH); // what is left of a bill
    s(51.5, 1.52, 0.045, 51.75, 1.75, 0.049, [0.4, 0.37, 0.32], LCLOTH);
    // ---- the car ----
    // (js/17-world.js builds it: the same car stands in the Well, and you are moved from the one into the other on the way down)
    const c = room("car", [56.2, 0.4, 59.1, 3], [0.05, 0.05, 0.07]),
      ride = liftCar(c, movers, 0, 7);
    lift.doors = liftDoors(r, movers, 0, 1, ride.gate);
    link("lobby", "car", [56, 0, 0.6, 56.5, 2.12, 2.8], lift.doors[0]);
    lift.call = { at: [55.915, 1.14, 3.37], n: [-1, 0, 0] };
    lift.panel = ride.panel;
    lift.car = ride;
    lift.box = [56.5, 0.4, 59.1, 3];
  }
  story.lift = lift;
  for (const r of Object.values(rooms)) if (r.fx) movers.push(...r.fx); // sparks and drops

  return {
    name: "Berth Row",
    rooms: Object.values(rooms),
    movers,
    portals,
    doors,
    story,
    mirrors: story.mirrors, // (08d)
    // where people stand and walk (each can be walked to): tools/check.js tries them all
    spots: {
      wake: [14.75, 7],
      locker: [13.1, 4.6],
      notice: [14.8, 4.4],
      desk: [13.9, 7.2],
      basin: [12.66, 10.86],
      toilet: [13.6, 10.6],
      knock: [13.2, 2.95], // prettier-ignore
      board: [21.1, 1],
      line1: [18.8, 2.75],
      line2: [20.1, 2.95],
      line3: [21, 2.95],
      washroom: [20.6, 5.35],
      maret: [18.8, 0.5],
      ketch: [2, 3.3],
      shove: [30, 0.8], // prettier-ignore
      venn: [30.6, -2.6],
      ilse: [25.1, -3],
      sill: [24.3, 6.6],
      dice: [35.6, 6.3],
      patch: [37.95, 0.8],
      trade: [48, 0.9],
      odd: [53, 0.1],
      call: [55.3, 2.9],
      car: [57.8, 1.7], // prettier-ignore
      n1: [7.8, -2],
      n7: [41.4, -2],
      n8: [47.5, -2],
      s1: [8, 6], // prettier-ignore
    },
    room: n => rooms[n],
    next: [{ id: "well", box: [40, -1.2, 60, 5] }], // (from here on the Well is made, a little every frame)
    spawn: [14.45, 6.6, PI],
    uses: [],
    ready: () => Object.values(doors).forEach(d => !d.stuck && doorUse(d)),
    tick: dt => {
      for (const t of ticks) t(dt);
    },
  };
});

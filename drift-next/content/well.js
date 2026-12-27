// ===== the Well: the main hall of this deep, old part of the ship, and the lift's shaft over it. Metres; built in steps (js/17-world.js) =====
// PLAN. The hall is x 6..56, z -14.3..17.7, its roof at 28; its long axis is z 1.7. The lift stands in the east wall, the bar's door in the west one.
//   deck          y 6.6   x 44..56, the whole width; the lift opens on it (door x 56.25)
//   top galleries y 6.6   along both side walls, z -14.3..-9.8 and 13.2..17.7, x 6..44; the bridge x 18..20.4 joins them over the plaza
//   terrace       y 3.3   x 32..44, z -9.8..13.2, under the deck's edge; flight A comes down to it (x 44 to 38, z -0.5..3.9)
//   mid galleries y 3.3   z -9.8..-5.8 and 9.2..13.2, x 6..32
//   plaza         y 0     x 6..32, z -5.8..9.2; flight B comes down to it (x 32 to 26, z -0.5..3.9)
//   the store    y -3.6  x 15.4..31.4, z -37..-20.9, down the round stair in the Exchange (content/grand/store.js)
//   the Exchange y 0     x 8.8..31.4, z -20.4..-6.1, behind the plaza's north wall, under and behind the gallery (content/grand/exchange.js)
// Shops are bays 1.3 m deep in the walls (SHOPS). Over 10 m nobody walks: ledges, lit windows, dead bridges. The shaft goes on up to 63.
const WELL = { deck: 6.6, mid: 3.3, roof: 28, top: 60, x0: 6, x1: 56, z0: -14.3, z1: 17.7, axis: 1.7 };
// how high the floor is at (x, z): of two floors over each other the lower one, but the galleries at the sides are up
WELL.ground = (x, z) => {
  if (x < WELL.x0 - 0.15) return 0; // (the passage to the bar)
  const v = Math.abs(z - WELL.axis),
    steps = (from, base) => base + Math.ceil((x - from) / 0.3 - 1e-6) * 0.165;
  if (z < -5.8 && z > -11.1 && x > 8.6 && x < 15.2) return 0; // (in the low side of the Exchange)
  const under = z < -16.6 && x > 15 ? underGround(x, z) : null; // (the round stair and the store: content/grand/store.js)
  if (under !== null) return under;
  if (z < -5.8 && x > 15 && x < EX.x1 + 0.1 && z > EX.z0 - 0.1) return 0; // (in the Exchange)
  if (x > 32 && x < 37.6 && z > -4.8 && z < -1.5) return 0; // (the lock to the docks and its doorway, under the terrace)
  if (x > 44 || v > 11.5) return WELL.deck;
  if (x > 38 && v < 2.2) return Math.min(WELL.deck, steps(38, WELL.mid));
  if (x > 32 || v > 7.5) return WELL.mid;
  return x > 26 && v < 2.2 ? Math.min(WELL.mid, steps(26, 0)) : 0;
};
addPlaceSteps("well", function* () {
  const { deck: D, mid: M, roof: R, top: TOP, x0: X0, x1: X1, z0: Z0, z1: Z1, axis: AX } = WELL,
    movers = [],
    ticks = [],
    rooms = {},
    portals = [],
    uses = [],
    doors = {},
    RUST = [0.37, 0.27, 0.21],
    BROWN = [0.4, 0.33, 0.28],
    SLATE = [0.27, 0.29, 0.36],
    TEAL = [0.25, 0.33, 0.35],
    NIGHT = [0.14, 0.14, 0.2],
    LAMP = [1, 0.6, 0.28],
    DEEP = [1, 0.46, 0.16],
    WARM = [1, 0.7, 0.4],
    COLD = [0.36, 0.5, 1],
    room = (name, bounds, amb) => (rooms[name] = new Room(name, bounds, amb)),
    hall = (name, y0, y1, amb) => room(name, [X0 - 0.2, Z0 - 0.2, X1 + 0.18, Z1 + 0.2, y0, y1], amb);
  // the car first: it stands in the shaft, whose rooms it goes through
  const car = room("car", [56.2, 0.4, 59.1, 3, D - 1, D + 2.7], [0.05, 0.05, 0.07]),
    pawn = room("pawn", [PAWN.x0 - 0.2, PAWN.z0 - 0.2, PAWN.x1 + 0.2, PAWN.z1 + 0.35, -0.5, 2.9], [0.03, 0.042, 0.075]), // (before the plaza, whose bounds go over it)
    under = room("under", [UNDER.x0 - 0.2, UNDER.z0 - 0.2, UNDER.x1 + 0.2, -20.62, UNDER.y - 0.6, UNDER.y + UNDER.high + 0.3], [0.055, 0.052, 0.075]), // (Tamo's store: content/grand/store.js)
    exfront = room("exfront", [15.1, EX.zm, EX.x1 + 0.2, -5.95, -0.5, 3.05], [0.05, 0.043, 0.05]),
    exhall = room("exhall", [15.2, EX.z0 - 0.2, EX.x1 + 0.2, EX.zm, -6.3, 6.15], [0.034, 0.034, 0.055]),
    lock = room("lock", LOCK_AT.map((v, i) => v - [LOCK_TO[0], LOCK_TO[1], LOCK_TO[0], LOCK_TO[1], 0, 0][i]), LOCK_AMB),
    plaza = hall("plaza", -2, M - 0.2, [0.05, 0.044, 0.06]),
    mid = hall("mid", M - 0.2, D - 0.2, [0.046, 0.042, 0.06]),
    top = hall("top", D - 0.2, 10.4, [0.042, 0.04, 0.06]),
    high = hall("high", 10.4, R + 0.5, [0.03, 0.032, 0.055]),
    // the shaft in pieces, each with its own lamps, and the two decks you look into on the way
    piece = (name, y0, y1, x = 56.18) => room(name, [x, -0.6, 60, 4, y0, y1], [0.03, 0.03, 0.045]),
    shaft = piece("shaft", D - 2, R + 0.4),
    SHAFTS = [[50.4, piece("shaft7", 50.4, 67)], [41, piece("shaft5", 41, 50.4)], [R + 0.3, piece("shaft4", R + 0.3, 41)]],
    LOOKS = [null, piece("look6", 52, 55, 50.4), piece("look5", 44, 48, 50.4)],
    shaftAt = y => (SHAFTS.find(s => y >= s[0] - 1e-6) || [0, shaft])[1],
    HALL = [plaza, mid, top, high];
  for (const a of HALL) ((a.sees = HALL.filter(b => b !== a)), (a.haze = a === top || a === high ? 0.0013 : 0.0024), (a.cell = 8), (a.tall = 9));
  for (const a of [top, high]) (a.sees.push(shaft), shaft.sees.push(a));
  (car.sees.push(shaft, top, high), shaft.sees.push(car), top.sees.push(car));
  for (const s of SHAFTS) (car.sees.push(s[1]), s[1].sees.push(car));
  (LOOKS[1].sees.push(SHAFTS[0][1]), LOOKS[2].sees.push(SHAFTS[1][1]));
  // the kit builds from a floor at 0: the same on a floor at y
  const up = (r, y) => ({
    bounds: r.bounds,
    name: r.name,
    box: (a, b, c, d, e, f, col, o) => r.box(a, b + y, c, d, e + y, f, col, o && o.pivot ? { ...o, pivot: [o.pivot[0], o.pivot[1] + y, o.pivot[2]] } : o),
    lamp: (x, h, z, o) => r.lamp(x, h + y, z, o),
  });
  const W = { room, rooms, up, movers, doors, portals, plaza, top, pawn, under, exfront, exhall, ticks };
  const P = plaza,
    MID = up(mid, M),
    DECK = up(top, D);

  // ---------- floors ----------
  // a floor at y over x0..x1, z0..z1: a dark slab with ribs under it and worn plates on top
  // (WET: where water stands on them: [x, z, how far, y])
  const WET = [[17.4, -0.6, 2.6, 0], [27.8, -3.8, 2.4, 0], [11, 2.6, 2.6, 0], [21, 7.6, 1.8, 0], [38, 8.4, 2.4, M], [36, 1.6, 2, M], [50.6, 5.4, 2.6, D], [47, -9, 2.4, D], [28, -12, 2.2, D]];
  const floor = (r, x0, z0, x1, z1, y, c, s = 1.7) => {
    r.box(x0, y - 0.34, z0, x1, y - 0.014, z1, NIGHT, { wear: 0.6 });
    const nx = Math.round((x1 - x0) / s),
      nz = Math.max(1, Math.round((z1 - z0) / s));
    for (let i = 0; i < nx; i++)
      for (let j = 0; j < nz; j++) {
        const a = lerp(x0, x1, i / nx),
          b = lerp(z0, z1, j / nz),
          k = hash(a * 3.3 + b * 5.1 + y),
          col = k > 0.93 ? RUST : c.map(v => v * (0.82 + 0.3 * k));
        r.box(a + 0.012, y - 0.05, b + 0.012, lerp(x0, x1, (i + 1) / nx) - 0.012, y - (k < 0.05 ? 0.008 : 0), lerp(z0, z1, (j + 1) / nz) - 0.012, col, { kind: "deck", wear: 0.75 + 0.25 * hash(k * 7), wet: WET.some(w => w[3] === y && Math.hypot(a + 0.85 - w[0], b + 0.85 - w[1]) < w[2]) ? 0.62 : 0.12 });
      }
    if (y > 1) for (let x = x0 + 1; x < x1; x += 2.4) r.box(x, y - 0.46, z0 + 0.02, x + 0.14, y - 0.34, z1 - 0.02, SLATE, SOFT);
  };
  const FLOOR = [0.3, 0.27, 0.27];
  floor(P, X0, -5.8, 32, 9.2, 0, FLOOR);
  yield;
  floor(mid, 32, -9.8, 44, 13.2, M, FLOOR);
  floor(mid, X0, -9.8, 32, -5.8, M, FLOOR);
  floor(mid, X0, 9.2, 32, 13.2, M, FLOOR);
  yield;
  floor(top, 44, Z0, X1, Z1, D, FLOOR);
  floor(top, X0, Z0, 44, -9.8, D, FLOOR);
  floor(top, X0, 13.2, 44, Z1, D, FLOOR);
  floor(top, 18, -9.8, 20.4, 13.2, D, [0.33, 0.27, 0.22], 1.2); // the bridge
  yield;
  // a beam along a floor's open edge, from (x0, z0) to (x1, z1), looking the way n
  const edge = (r, x0, z0, x1, z1, y, nx, nz) => {
    if (nz) y -= 0.003; // (where two meet in a corner, not in one plane)
    const t = 0.1;
    r.box(x0, y - 0.42, z0, x1 + (nx ? nx * t : 0), y + 0.02, z1 + (nz ? nz * t : 0), [0.42, 0.31, 0.22], { wear: 1 });
    r.box(x0 + (nz ? 0.004 : 0), y - 0.347, z0, x1 + nx * (t + 0.02), y - 0.3, z1 + nz * (t + 0.02), 15, SOFT);
    const l = nx ? z1 - z0 : x1 - x0;
    for (let q = 0.5; q < l; q += 1.4) {
      const w = 0.045,
        a = nx ? [x0 + nx * t, z0 + q] : [x0 + q, z0 + nz * t];
      r.box(a[0] - w, y - 0.22, a[1] - w, a[0] + w, y - 0.12, a[1] + w, RIM, SOFT);
      if (hash(q + x0 * 2 + z0) < 0.35) r.box(a[0] - (nx ? 0.103 : 0.03), y - 0.42 - 0.5 * hash(q), a[1] - (nx ? 0.03 : 0.103), a[0] + (nx ? 0.004 : 0.03), y - 0.42, a[1] + (nx ? 0.03 : 0.004), [0.3, 0.17, 0.11], { solid: false, rim: 0, wear: 1 });
    }
  };
  edge(top, 44, -9.8, 44, -0.5, D, -1, 0);
  edge(top, 44, 3.9, 44, 13.2, D, -1, 0);
  edge(mid, 32, -5.8, 32, -0.5, M, -1, 0);
  edge(mid, 32, 3.9, 32, 9.2, M, -1, 0);
  edge(mid, X0, -5.8, 32, -5.8, M, 0, 1);
  edge(mid, X0, 9.2, 32, 9.2, M, 0, -1);
  edge(top, X0, -9.8, 44, -9.8, D, 0, 1);
  edge(top, X0, 13.2, 44, 13.2, D, 0, -1);
  edge(top, 18, -9.7, 18, 13.1, D, -1, 0);
  edge(top, 20.4, -9.7, 20.4, 13.1, D, 1, 0);
  yield;

  // ---------- rails: posts, a top bar, two thin bars, a kick strip. Some lengths are mended ----------
  const rail = (r, x0, z0, x1, z1, y) => {
    const alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0),
      l = alongX ? x1 - x0 : z1 - z0,
      n = Math.max(1, Math.round(l / 1.5)),
      bar = (a, b, y0, y1, w, c, o) => (alongX ? r.box(x0 + a, y + y0, z0 - w, x0 + b, y + y1, z0 + w, c, o) : r.box(x0 - w, y + y0, z0 + a, x0 + w, y + y1, z0 + b, c, o));
    for (let i = 0; i <= n; i++) bar(clamp((i / n) * l - 0.03, 0, l - 0.06), clamp((i / n) * l + 0.03, 0.06, l), 0, 1.02, 0.03, SLATE, { wear: 1 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * l,
        b = ((i + 1) / n) * l,
        k = hash(a + x0 * 1.3 + z0 * 2.1 + y);
      bar(a, b, 1.02, 1.08, 0.036, k < 0.3 ? RUST : [0.5, 0.36, 0.24], { wear: 1 });
      bar(a + 0.03, b - 0.03, 0, 0.13, 0.012, SLATE, { wear: 1 });
      if (k > 0.9) {
        // a sheet of tin wired over a gap
        bar(a + 0.02, b - 0.02, 0.16, 0.94, 0.014, RUST, { wear: 1 });
        continue;
      }
      bar(a + 0.03, b - 0.03, 0.4, 0.43, 0.012, SLATE, { wear: 1 });
      bar(a + 0.03, b - 0.03, 0.7, 0.73, 0.012, SLATE, { wear: 1 });
      if (k > 0.8) for (let j = 0; j < 3; j++) bar(a + 0.3 + j * 0.03, a + 0.33 + j * 0.03, 0.35, 1.09, 0.04 - j * 0.003, [0.45, 0.4, 0.3], { kind: "cloth", solid: false }); // cloth tied round it
    }
  };
  const e = 0.07;
  rail(top, 44 + e, -9.38, 44 + e, -0.5, D);
  rail(top, 44 + e, 3.9, 44 + e, 12.78, D);
  rail(mid, 32 + e, -5.8, 32 + e, -0.5, M);
  rail(mid, 32 + e, 3.9, 32 + e, 9.2, M);
  rail(mid, X0 + 0.004, -5.8 - e, 32, -5.8 - e, M);
  rail(mid, X0 + 0.004, 9.2 + e, 32, 9.2 + e, M);
  for (const z of [-9.8 - e, 13.2 + e]) (rail(top, X0 + 0.004, z, 18, z, D), rail(top, 20.4, z, 43.58, z, D));
  rail(top, 18 + e, -9.796, 18 + e, 13.196, D);
  rail(top, 20.4 - e, -9.796, 20.4 - e, 13.196, D);
  yield;

  // ---------- the two flights: 20 steps of 16.5 cm each, 4.4 m wide, closed under, bars at both sides ----------
  const flight = (r, xTop, y0, y1) => {
    const z0 = AX - 2.2,
      z1 = AX + 2.2;
    for (let i = 0; i < 19; i++) {
      const x = xTop - i * 0.3,
        y = y1 - (i + 1) * 0.165;
      r.box(x - 0.3, y0 - 0.1, z0 + 0.1, x - 0.004, y - 0.03, z1 - 0.1, [0.2, 0.18, 0.2], { wear: 0.9 });
      r.box(x - 0.315, y - 0.03, z0 + 0.1, x, y, z1 - 0.1, [0.34, 0.29, 0.27].map(v => v * (0.85 + 0.3 * hash(i * 3.1 + y0))), { kind: "deck", wear: 1 });
      r.box(x - 0.322, y - 0.035, z0 + 0.1, x - 0.29, y + 0.002, z1 - 0.1, i % 19 && hash(i + y1) > 0.2 ? [0.55, 0.38, 0.22] : RUST, { solid: false, wear: 1 });
    }
    for (const z of [z0, z1]) {
      const s = z === z0 ? 1 : -1;
      for (let i = 0; i < 20; i++) {
        const x = xTop - 0.15 - i * 0.3,
          y = y1 - (i + 1) * 0.165;
        r.box(x - 0.15, y0 - 0.1, z, x + (i ? 0.15 : 0.146), y + 0.24, z + s * 0.1, SLATE, { wear: 1 }); // its closed side
        r.box(x - 0.014, y + 0.24, z + s * 0.035, x + 0.014, y + 1.07, z + s * 0.065, SLATE, { wear: 1 });
      }
      const a = Math.atan2(y1 - y0, 6),
        l = Math.hypot(6, y1 - y0) / 2,
        mx = xTop - 3,
        my = (y0 + y1) / 2 + 1.02;
      r.box(mx - l, my - 0.03, z + s * 0.015, mx + l, my + 0.035, z + s * 0.085, [0.5, 0.36, 0.24], { wear: 1, solid: false, turn: [0, 0, a] });
      for (const [x, y] of [[xTop + 0.04, y1], [xTop - 6.04, y0]]) r.box(x - 0.07, y - 0.18, z - 0.033, x + 0.07, y + 1.14, z + s * 0.11 + 0.02 * s, RUST, { wear: 1 });
      // (its flank is a wall of the square you walk along: old plates on it, a kick strip, one caged lamp; it was a black slope)
      const put = wallFace(r, s > 0 ? "S" : "N", z);
      for (let i = 0; i < 4; i++) {
        const u1 = xTop - 0.07 - i * 1.2,
          top = y1 - (i + 1) * 0.66 - 0.02; // (under the lowest step of its four)
        if (top - y0 < 0.45) break;
        const c = [RUST, [0.34, 0.33, 0.38], [0.4, 0.3, 0.22]][Math.floor(hash(xTop + i * 2.3 + z) * 2.99)];
        put(u1 - 1.1, y0 + 0.2, 0, u1, y0 + top - y0, 0.03, c, { wear: 1, solid: false });
        panelBolts(put, u1 - 1.1, y0 + 0.2, u1, top, 0.03);
        if (hash(i * 5.1 + z) > 0.4) streaks(put, u1 - 0.7, top - 0.04, 0.5, (top - y0) * 0.5, 0.0315);
      }
      put(xTop - 5.6, y0, 0, xTop - 0.06, y0 + 0.14, 0.04, SLATE, { wear: 1, solid: false });
      wallLamp(put, xTop - 1.35, y0 + 1.98, { size: 1.4, c: LAMP, power: 5, reach: 5.5, fill: 0.4, glow: 0.35, shadow: false });
    }
  };
  flight(top, 44, M, D);
  flight(mid, 32, 0, M);
  yield;

  // ---------- shops: a bay in a wall, its counter across the mouth, shelves of goods behind, its own light ----------
  // side, line: the wall; y: its floor; u: the bay's middle; w: how wide; c: its light; goods: the colours on its shelves
  const SHOPS = [
    { id: "water", r: P, side: "N", line: -5.8, y: 0, u: 28.6, w: 2.6, c: [0.62, 0.86, 1], power: 10, cold: true, goods: [[0.2, 0.42, 0.46], [0.3, 0.5, 0.52], [0.5, 0.52, 0.5]], tall: true },
    { id: "parts", shut: "mesh", r: P, side: "S", line: 9.2, y: 0, u: 23.4, w: 3.4, c: LAMP, goods: [SLATE, [0.42, 0.42, 0.46], [0.24, 0.36, 0.38]] },
    { id: "suits", shut: "shutter", r: P, side: "S", line: 9.2, y: 0, u: 13.6, w: 3, c: WARM, goods: [[0.45, 0.28, 0.18], [0.3, 0.32, 0.25], [0.4, 0.38, 0.34]], cloth: true },
    { id: "galley", r: P, side: "E", line: 32, y: 0, u: 6.6, w: 3.6, c: WARM, goods: [[0.5, 0.42, 0.3], [0.42, 0.22, 0.14], [0.46, 0.46, 0.48]] },
    { id: "loan", shut: "shutter", r: MID, side: "E", line: 44, y: M, u: -5.4, w: 2.6, c: DEEP, goods: [NIGHT, SLATE, [0.3, 0.2, 0.18]], bars: true },
    { id: "debt", shut: "shutter", r: MID, side: "E", line: 44, y: M, u: 8.8, w: 2.6, c: LAMP, goods: [[0.4, 0.36, 0.3], NIGHT, SLATE] },
    { id: "clinic", shut: "burnt", r: MID, side: "N", line: -9.8, y: M, u: 27.4, w: 3, c: [0.75, 0.9, 0.7], goods: [[0.55, 0.57, 0.55], [0.4, 0.5, 0.48], SLATE] },
    { id: "hiring", shut: "mesh", r: DECK, side: "N", line: Z0, y: D, u: 50, w: 3.4, c: LAMP, goods: [NIGHT, [0.36, 0.33, 0.3], SLATE], bars: true },
  ];
  // (two you walk into: content/well-shops.js; the others keep shut for a reason you can see: SHOP_SHUT)
  const INTO = [["N", -5.8, PAWN], ["S", Z1, STORE]].map(([side, line, q]) => ({ side, line, holes: [[...q.door, 2.3], [...q.window, 2.3, 0.95]] }));
  const shopHoles = (side, line) => SHOPS.filter(s => s.side === side && s.line === line).map(s => [s.u - s.w / 2, s.u + s.w / 2, 2.35, 0.95]).concat(...INTO.filter(q => q.side === side && q.line === line).map(q => q.holes));
  const shop = s => {
    const put = wallFace(s.r, s.side, s.line),
      a = s.u - s.w / 2,
      b = s.u + s.w / 2,
      k = s.u * 1.7 + s.line,
      deep = -1.75;
    // the bay behind the wall
    put(a - 0.1, -0.08, deep - 0.1, b + 0.1, 0, -0.2, [0.22, 0.2, 0.2], { kind: "deck" });
    put(a - 0.1, 2.5, deep - 0.1, b + 0.1, 2.6, -0.2, NIGHT, SOFT);
    put(a - 0.1, 0, deep - 0.1, b + 0.1, 2.5, deep, BROWN.map(v => v * 0.8), { wear: 1 });
    for (const [p, q] of [[a - 0.1, a], [b, b + 0.1]]) put(p, 0, deep, q, 2.5, -0.2, BROWN.map(v => v * 0.8), { wear: 1 });
    // shelves, and what stands on them
    if (s.shut) shopShut(put, a, b, s.shut, k);
    else for (const h of [0.75, 1.2, 1.65, 2.08]) {
      put(a + 0.05, h, deep, b - 0.05, h + 0.03, deep + 0.36, [0.36, 0.25, 0.17], SOFT);
      for (let q = a + 0.1, i = 0; q < b - 0.16; i++) {
        const w = 0.09 + 0.2 * hash(k + i * 3.1 + h * 5),
          t = s.tall ? 0.3 : 0.1 + 0.25 * hash(k * 2 + i * 1.7 + h),
          col = s.goods[Math.floor(hash(k + i * 5.7 + h * 3) * 2.99)];
        if (hash(k + i * 2.2 + h) > 0.22) put(q, h + 0.03, deep + 0.05, Math.min(q + w, b - 0.08), h + 0.03 + Math.min(t, 0.36), deep + 0.2 + 0.12 * hash(i + k), col, { kind: s.cloth ? "cloth" : "steel", solid: false, wear: 0.8 });
        q += w + 0.03 + 0.05 * hash(i * 9 + k);
      }
    }
    // the counter, its front of tin, and a few things on it
    put(a, 0.92, -0.36, b, 0.98, 0.16, [0.46, 0.33, 0.21], { wear: 1 });
    put(a - 0.02, 0.93, 0.16, b + 0.02, 0.985, 0.19, RIM, { wear: 1, solid: false });
    for (let i = 0; i < 4 && !s.shut; i++) {
      const q = lerp(a + 0.2, b - 0.3, (i + 0.3 * hash(k + i)) / 3.3),
        h = 0.06 + 0.14 * hash(k + i * 4.4);
      if (q > s.u + 0.36 || q < s.u - 0.6) put(q, 0.98, -0.2, q + 0.1 + 0.1 * hash(i + k), 0.98 + h, 0.02, s.goods[i % 3], SOFT);
    }
    // its frame: two posts, a hood of plate leaning out, a rolled shutter under it
    for (const q of [a - 0.093, b - 0.004]) put(q, 0, 0.004, q + 0.097, 2.45, 0.124, RUST, { wear: 1 });
    put(a - 0.09, 2.35, 0, b + 0.09, 2.5, 0.22, [0.36, 0.34, 0.38], { wear: 1, solid: false });
    put(a - 0.2, 2.527, 0.003, b + 0.2, 2.567, 0.75, RUST, { wear: 1, solid: false });
    for (const q of [a - 0.12, b + 0.08]) put(q, 2.28, 0, q + 0.04, 2.52, 0.6, SLATE, SOFT);
    if (s.bars && !s.shut) for (let q = a + 0.13; q < b; q += 0.15) (Math.abs(q - s.u) > 0.34 && put(q - 0.012, 0.98, -0.04, q + 0.012, 2.35, -0.016, SLATE, { solid: false, wear: 1 }));
    if (s.shut) return;
    // the light over the counter
    const face = put(s.u - 0.35, 2.26, -0.42, s.u + 0.35, 2.31, -0.3, s.c.map(v => 0.5 + v * 0.5), { glow: 0.4, solid: false }),
      out = { N: [0, 0, 1], S: [0, 0, -1], W: [1, 0, 0], E: [-1, 0, 0] }[s.side];
    put(s.u - 0.4, 2.31, -0.45, s.u + 0.4, 2.36, -0.27, 15, SOFT);
    for (const q of [-0.3, 0.28]) put(s.u + q, 2.35, -0.37, s.u + q + 0.02, 2.51, -0.35, 15, SOFT);
    const at = s.side === "N" || s.side === "S" ? [s.u, 2.22, s.line - out[2] * 0.3] : [s.line - out[0] * 0.3, 2.22, s.u];
    s.r.lamp(...at, { dir: [out[0] * 0.7, -0.75, out[2] * 0.7], c: s.c, power: s.power || 5.5, reach: s.power ? 8 : 5.6, cone: 158, fill: s.power ? 0.5 : 0.3, face });
    // the water keeper's cold tubes, upright at both sides of her counter: seen from the stairs
    if (s.cold) for (const [q, d] of [[a - 0.3, -1], [b + 0.24, 1]]) {
      put(q - 0.02, 0.5, 0.06, q + 0.08, 2.306, 0.12, SLATE, { wear: 1, solid: false });
      const tube = put(q + 0.005, 0.6, 0.12, q + 0.055, 2.2, 0.16, d > 0 ? [0.5, 0.6, 0.68] : [0.78, 0.92, 1], { glow: d > 0 ? 0.16 : 0.4, solid: false, lampless: d > 0 });
      if (d < 0) s.r.lamp(q + 0.03, 1.5, s.line + 0.36, { dir: [0.2, -0.35, 0.9], c: s.c, power: 5, reach: 7, cone: 168, fill: 0.5, face: tube });
    }
  };

  // ---------- walls round the three floors ----------
  const wall = (r, side, line, a, b, h, holes = [], o = {}) => hullWall(r, side, line, a, b, h, [...shopHoles(side, line).filter(q => q[0] >= a && q[1] <= b), ...holes], { c: BROWN, worn: 0.34, mix: 0.4, plate: 1.6, ...o });
  const h1 = M - 0.36,
    h2 = D - M - 0.36;
  wall(P, "N", -5.8, X0, 32, h1, [...EX.stalls.map(s => [...s, 2.5, 0.89]), [...EX.mouth, 2.56]], { c: RUST });
  yield;
  wall(P, "S", 9.2, X0, 32, h1);
  wall(P, "E", 32, -5.8, -0.5, h1, [[-3.79, -2.51, 2.17]]);
  yield;
  // the door to the docks: a painted frame with a lamp over it, stripes on the floor before it
  dockLock(lock, movers, doors, P);
  (P.sees.push(lock), lock.sees.push(P));
  portals.push({ rooms: [P, lock], box: [31.9, 0, -3.65, 32.45, 2.05, -2.65], door: doors.dock });
  for (const z of [-3.99, -2.51]) P.box(31.86, 0, z, 31.998, 2.4, z + 0.2, [0.7, 0.42, 0.16], { kind: "hazard", wear: 1 });
  P.box(31.7, 2.4, -4.05, 31.998, 2.56, -2.25, SLATE, { wear: 1, solid: false });
  P.lamp(31.6, 2.3, -3.15, { c: DEEP, power: 5, reach: 7, cone: 165, fill: 0.35, dir: [-0.3, -0.95, 0], shadow: false, face: P.box(31.72, 2.34, -3.6, 31.9, 2.4, -2.7, [1, 0.72, 0.4], { glow: 0.45, solid: false }) });
  for (let i = 0; i < 3; i++) P.box(31.2 - i * 0.5, 0, -3.7, 31.4 - i * 0.5, 0.005, -2.6, [0.7, 0.42, 0.16], { kind: "hazard", wear: 1, solid: false });
  wall(P, "E", 32, 3.9, 9.2, h1);
  yield;
  wall(P, "W", X0, -5.8, 9.2, h1, [[0.2, 3.2, 2.75]], { c: RUST });
  wall(MID, "N", -9.8, X0, 44, h2, [], { c: TEAL });
  yield;
  wall(MID, "S", 13.2, X0, 44, h2, [], { c: RUST });
  yield;
  wall(MID, "E", 44, -9.8, -0.5, h2);
  wall(MID, "E", 44, 3.9, 13.2, h2);
  wall(MID, "W", X0, -9.8, 13.2, D - M - 0.1, [], { worn: 0.5 });
  yield;
  P.box(X0 - 0.19, h1 - 0.02, -5.7, X0 - 0.01, M - 0.08, 9.1, NIGHT, SOFT); // (the slit between the two floors' walls)
  const h3 = 10.6 - D;
  wall(DECK, "N", Z0, X0, X1, h3, [], { top: 2.7, c: RUST });
  yield;
  wall(DECK, "S", Z1, X0, X1, h3, [], { top: 2.7 });
  yield;
  wall(DECK, "E", X1, Z0, Z1, h3, [[0.42, 2.98, h3]], { top: 2.7, c: TEAL });
  wall(DECK, "W", X0, Z0, Z1, h3, [], { top: 2.7 });
  yield;
  for (const s of SHOPS) (shop(s), yield);
  yield* wellStore(W, D);
  yield;
  yield* wellPawn(W);
  yield;
  P.box(15.05, 0, 5.05, 15.8, 0.7, 5.6, RUST, { wear: 1 }); // (where the carrier from the Exchange sets things down for the red stall)
  yield* wellExchange(W);
  yield* storeBuild(W);
  yield;
  // their fronts: a frame round door and window, a hood of plate, a lamp under it in the shop's own colour
  for (const [r, side, line, q, c] of [[P, "N", -5.8, PAWN, [1, 0.78, 0.36]], [DECK, "S", Z1, STORE, [0.5, 0.88, 0.95]]]) {
    const put = wallFace(r, side, line),
      a = q.door[0],
      b = q.window[1];
    for (const [u, v] of [[a - 0.123, a + 0.004], [q.door[1] - 0.004, q.window[0] + 0.004], [b - 0.004, b + 0.123]]) put(u, 0, 0.004, v, 2.42, 0.13, RUST, { wear: 1 });
    put(a - 0.127, 2.3, 0.007, b + 0.127, 2.46, 0.2, SLATE, { wear: 1, solid: false });
    put(a - 0.25, 2.5, 0, b + 0.25, 2.54, 0.8, RUST, { wear: 1, solid: false });
    put(q.window[0], 0.02, 0.004, b, 0.89, 0.074, BROWN, { wear: 1, solid: false });
    for (let u = q.window[0] + 0.2; u < b - 0.05; u += 0.24) put(u, 0.96, -0.06, u + 0.022, 2.3, -0.038, SLATE, { solid: false, wear: 1 });
    const face = put((a + b) / 2 - 0.5, 2.42, 0.4, (a + b) / 2 + 0.5, 2.5, 0.48, c.map(v => 0.45 + v * 0.55), { glow: 0.45, solid: false }),
      s = side === "N" ? 1 : -1;
    r.lamp((a + b) / 2, 2.38, line + s * 0.46, { c, dir: [0, -0.9, s * 0.4], power: 6.5, reach: 6, cone: 165, fill: 0.45, face });
  }
  yield;

  // ---------- doors nobody opens yet: orange leaves in heavy frames, a number, a small light ----------
  const deadDoor = (r, side, line, u, n, lit) => {
    const put = wallFace(r, side, line),
      c = [[0.62, 0.3, 0.15], [0.5, 0.26, 0.15], [0.3, 0.34, 0.36]][n % 3];
    for (const q of [u - 0.68, u + 0.54]) put(q, 0, 0.0, q + 0.14, 2.3, 0.2, SLATE, { wear: 1 });
    put(u - 0.686, 2.16, 0.004, u + 0.686, 2.346, 0.21, SLATE, { wear: 1 });
    put(u - 0.54, 0, 0, u + 0.54, 2.16, 0.075, c, { wear: 1 });
    put(u - 0.36, 0.5, 0.075, u + 0.36, 1.2, 0.082, c.map(v => v * 0.75), SOFT);
    put(u - 0.24, 1.5, 0.075, u + 0.24, 1.74, 0.086, lit ? [1, 0.62, 0.28] : BLACK, lit ? { glow: 0.12, solid: false, lampless: true } : SOFT);
    put(u + 0.38, 0.9, 0.07, u + 0.42, 1.25, 0.13, 13, SOFT);
    put(u - 0.54, 0.02, 0.075, u + 0.54, 0.16, 0.088, RUST, SOFT);
    numberPlate(put, u + 0.86, 1.62, n, { d: 0.05 });
  };
  [[9, 12], [15, 13], [25.4, 14], [34, 15], [40, 16]].forEach(([u, n], i) => (deadDoor(DECK, "N", Z0, u, n, i % 2), deadDoor(DECK, "S", Z1, u + 0.7, n + 10, (i + 1) % 2)));
  [[10.6, 31], [17, 32], [21, 33], [35, 34], [41, 35]].forEach(([u, n], i) => (deadDoor(MID, "S", 13.2, u, n, i % 2), i === 2 || deadDoor(MID, "N", -9.8, u + 0.6, n + 10, i === 3)));
  deadDoor(P, "S", 9.2, 28.6, 52, 1);
  yield;

  // ---------- the bar's door: two wide leaves at the end of the axis that slide into the wall, a hood with three lamps, worn posts ----------
  const lane = yield* wellLane(W, [[0.2, 3.2, 2.75]]),
    bar = wallFace(P, "W", X0),
    leaves = [-1, 1].map(s => {
      bar(AX + s * 1.496, 0, 0.004, AX + s * 1.95, 3.0, 0.55, SLATE, { wear: 1 });
      bar(AX + s * 1.6, 0.2, 0.55, AX + s * 1.85, 2.72, 0.6, RUST, { wear: 1, solid: false });
      const d = new Mover("big" + (s < 0 ? "A" : "B"), P, [X0, 0, AX]),
        leaf = (a, v0, d0, b, v1, d1, c, o) => d.box(d0, v0, s * a, d1, v1, s * b, c, o);
      leaf(0.004, 0.012, -0.16, 1.5, 2.74, -0.07, [0.6, 0.27, 0.12], { wear: 1 });
      for (const f of [-0.07, -0.16]) {
        const o = f > -0.1 ? 0.03 : -0.03;
        for (const [a, b] of [[0.2, 1.0], [1.12, 1.2], [2.12, 2.55]]) leaf(0.16, a, f, 1.36, b, f + o, [0.5, 0.22, 0.1], { solid: false, wear: 1 });
        leaf(0.16, 1.32, f, 1.36, 2.0, f + o, [1, 0.55, 0.2], { glow: 0.22, solid: false, lampless: true });
        for (let i = 0; i < 5; i++) leaf(0.28 + i * 0.24, 1.3, f + o, 0.31 + i * 0.24, 2.02, f + o * 1.6, SLATE, SOFT);
        leaf(0.06, 0.85, f, 0.1, 1.5, f + o * 2.2, 13, SOFT);
      }
      Object.assign(d, { shut: AX, axis: 2, wide: s * 1.4, half: 1.6, rate: 0.7, open: 0, want: 0 });
      d.tick = dt => doorTick(d, dt);
      movers.push(d);
      return d;
    });
  portals.push({ rooms: [plaza, lane], box: [5.6, 0, 0.2, 6.05, 2.75, 3.2], door: leaves[0] });
  P.box(5.66, -0.06, 0.2, 6.02, 0.003, 3.2, 15, { kind: "deck" });
  bar(AX - 2.1, 2.72, 0.004, AX + 2.1, 2.92, 0.9, SLATE, { wear: 1, solid: false });
  bar(AX - 2.1, 2.92, 0.007, AX + 2.1, 2.98, 0.95, RUST, { wear: 1, solid: false });
  const barFaces = [-1.2, 0, 1.2].map(q => bar(AX + q - 0.3, 2.66, 0.35, AX + q + 0.3, 2.72, 0.55, [1, 0.8, 0.55], { glow: 0.45, solid: false }));
  P.lamp(X0 + 0.5, 2.6, AX, { dir: [0.45, -0.9, 0], c: DEEP, power: 9, reach: 8, cone: 160, fill: 0.3, face: barFaces[0], faces: barFaces.slice(1) });
  glassSign(wallFace(P, "W", X0 + 0.58), AX, 3.12, 1.05);
  const bigTouch = () => {
    const out = BODY.x > X0 - 0.1 ? 1 : -1;
    return { at: [X0 - 0.115 + out * 0.115, 1.15, AX + 0.08], n: [out, 0, 0], form: "hook", hold: 0.3 };
  };
  uses.push({
    at: () => [BODY.x > X0 - 0.1 ? X0 + 0.01 : X0 - 0.24, 1.2, AX + (!leaves[0].want ? 0.08 : BODY.z > AX ? 1.46 : -1.46)], // (on the side you stand)
    near: 2,
    tight: () => leaves[0].open > 0.4,
    say: () => (leaves[0].want ? "Close" : "Open"),
    touch: () => (leaves[0].want ? null : bigTouch()),
    go: () => leaves.forEach(d => doorSet(d, !d.want)),
  });
  // (out of the passage into the hall they open for you as you walk up: from the inside two lit windows don't look like a door)
  ticks.push(() => {
    const { x, z } = BODY;
    if (!leaves[0].want && x > X0 - 2 && x < X0 - 0.2 && Math.abs(z - AX) < 1.5 && Math.cos(BODY.yaw) > 0.5 && BODY.pace > 0.3) leaves.forEach(d => doorSet(d, true));
  });

  // ---------- piers: ribbed columns from the mid galleries to the roof ----------
  for (const x of [8.4, 15, 24.4, 32, 44])
    for (const [z, s] of [[-9.8, 1], [13.2, -1]]) {
      const w = 0.36,
        seg = (r, a, b) => {
          r.box(x - w, a, z - w, x + w, b, z + w, [0.25, 0.24, 0.29], { wear: 1 });
          for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) r.box(x + i * w - 0.07, a + 0.004, z + j * w - 0.07, x + i * w + 0.07, b, z + j * w + 0.07, SLATE, { wear: 1, solid: false });
          for (let y = a + 0.7; y < b; y += 2.2) r.box(x - w - 0.1, y, z - w - 0.1, x + w + 0.1, y + 0.16, z + w + 0.1, [0.42, 0.29, 0.2], { wear: 1, solid: false });
        };
      seg(mid, M - 0.42, D - 0.34);
      seg(top, D - 0.34, 10.4);
      seg(high, 10.4, R);
      pipe(high, [x + 0.55, 10.4, z], [x + 0.55, R, z], 0.07, RUST);
      pipe(top, [x + 0.55, D, z - s * 0.1], [x + 0.55, 10.4, z - s * 0.1], 0.07, RUST);
    }
  yield;

  // ---------- the hall above: ledges with rails, windows of people who live there, pipes, all the way to the roof ----------
  const FLOORS = [10.6, 14, 17.4, 20.8, 24.2, R];
  const facade = function* (side, line, a, b, skip) {
    const put = wallFace(high, side, line);
    for (let f = 0; f < 5; f++) {
      const y0 = FLOORS[f] + (side === "W" || side === "E" ? 0.017 : 0), // (so the ledges that meet in a corner don't lie in one plane)
        y1 = FLOORS[f + 1],
        ledge = 0.7 + 0.8 * hash(f * 3.3 + line),
        n = Math.round((b - a) / 3.4),
        w = (b - a) / n;
      for (let i = 0; i < n; i++) {
        const p = a + i * w,
          q = p + w,
          k = hash(p * 1.3 + f * 7.7 + line * 0.7);
        if (skip && q > skip[0] && p < skip[1]) continue;
        put(p, y0, -0.3, q, y1, 0, [0.17, 0.15, 0.17].map(v => v * (0.8 + 0.5 * k)), { wear: 1 });
        put(p, y0, 0, p + 0.28, y1, 0.3, SLATE, { wear: 1, solid: false });
        put(p + 0.28, y0 + 0.12, 0, q - 0.05, y0 + 1.05, 0.06, k < 0.4 ? RUST : BROWN, { wear: 1, solid: false });
        put(p + 0.28, y1 - 0.75, 0, q - 0.05, y1 - 0.12, 0.05, [0.24, 0.22, 0.25], { wear: 1, solid: false });
        // a ledge, a rail before it, something left on it
        if (k > 0.25) {
          put(p + 0.003, y0 - 0.12, 0.003, q - 0.003, y0 - 0.004, ledge, [0.3, 0.23, 0.19], { wear: 1, solid: false });
          put(p + 0.009, y0 + 0.95, ledge - 0.05, q - 0.009, y0 + 1.0, ledge, [0.42, 0.3, 0.2], { wear: 1, solid: false });
          put(p + 0.011, y0 + 0.5, ledge - 0.04, q - 0.011, y0 + 0.53, ledge - 0.01, SLATE, SOFT);
          for (const t of [0, 0.5]) put(p + t * w + 0.013, y0 - 0.006, ledge - 0.063, p + t * w + 0.063, y0 + 0.956, ledge - 0.006, SLATE, SOFT);
          if (k > 0.72) for (let j = 0; j < 3; j++) put(p + 0.5 + j * 0.62, y0 + 0.2 - 0.15 * hash(j + k), ledge, p + 0.98 + j * 0.62, y0 + 0.99, ledge + 0.03, [[0.42, 0.24, 0.17], [0.4, 0.38, 0.32], [0.2, 0.28, 0.3]][Math.floor(hash(k * 9 + j) * 2.99)], { kind: "cloth", solid: false, wear: 1 });
        }
        // two windows: lit, dim, dark, or boarded up
        for (let j = 0; j < 2; j++) {
          const u = p + 0.5 + j * (w - 0.6) * 0.5,
            v = y0 + 1.25,
            t = hash(k * 31 + j * 4.7),
            ww = (w - 0.9) * 0.42;
          put(u - 0.07, v - 0.07, 0, u + ww + 0.07, v + 1.0, 0.09, SLATE, SOFT);
          if (t < 0.4) {
            const g = [[1, 0.56, 0.22], [1, 0.66, 0.34], [1, 0.45, 0.15], [0.9, 0.72, 0.45]][Math.floor(t * 9.9)];
            put(u, v, 0.05, u + ww, v + 0.92, 0.096, g.map(c => c * (0.5 + 0.5 * hash(t * 77))), { glow: 0.06 + 0.12 * hash(t * 55), solid: false, lampless: true });
            put(u + ww * 0.48, v + 0.003, 0.096, u + ww * 0.54, v + 0.916, 0.11, SLATE, SOFT);
            if (t < 0.2) put(u, v + 0.92 * hash(t * 13), 0.096, u + ww, v + 0.92, 0.106, [0.3, 0.2, 0.14], { kind: "cloth", solid: false }); // a blind half down
          } else if (t < 0.8) put(u, v, 0.05, u + ww, v + 0.92, 0.095, BLACK, SOFT);
          else for (let m = 0; m < 3; m++) put(u - 0.05, v + 0.06 + m * 0.3, 0.09, u + ww + 0.05, v + 0.26 + m * 0.3, 0.112, [0.36, 0.25, 0.17], { solid: false, wear: 1 });
        }
        if (k < 0.18) put(p + w * 0.4, y0 + 0.2, 0.06, p + w * 0.4 + 0.75, y0 + 0.8, 0.5, [0.34, 0.33, 0.36], { wear: 1, solid: false }); // a cooler box
      }
      yield;
    }
  };
  yield* facade("N", Z0, X0, X1);
  yield* facade("S", Z1, X0, X1);
  yield* facade("W", X0, Z0, Z1);
  yield* facade("E", X1, Z0, Z1, [0.42, 2.98]);
  // over the bar: a dead screen as wide as the plaza, cracked, one bar of it still glowing
  const over = wallFace(top, "W", X0);
  over(-6.2, 7.2, 0, 9.6, 10.2, 0.16, SLATE, { wear: 1 });
  over(-5.9, 7.4, 0.16, 9.3, 10.0, 0.18, [0.06, 0.07, 0.1], { kind: "rubber", solid: false });
  over(-5.6, 7.6, 0.18, -1.2, 7.66, 0.19, [1, 0.5, 0.2], { glow: 0.1, solid: false, lampless: true });
  for (let i = 0; i < 6; i++) over(-5.9 + i * 2.6, 7.4, 0.18, -5.86 + i * 2.6, 10, 0.2, NIGHT, SOFT);
  over(3.2, 7.394, 0.18, 5.7, 10.006, 0.21, RUST, { wear: 1, solid: false }); // one field gone, tin over it
  // the wall between the plaza's end and the galleries' floors
  yield;
  // the roof: plates, beams, two dead light wells, the great pipes under it
  high.box(X0, R, Z0, X1 + 0.3, R + 0.3, Z1, [0.08, 0.08, 0.12], { wear: 1 });
  for (let x = X0 + 2; x < X1; x += 5) (high.box(x, R - 0.7, Z0, x + 0.4, R, Z1, [0.2, 0.18, 0.2], { wear: 1, solid: false }), high.box(x - 0.15, R - 0.78, Z0, x + 0.55, R - 0.7, Z1, RUST, { wear: 1, solid: false }));
  for (const z of [-6, 9.5]) pipe(high, [X0, R - 1.3, z], [X1, R - 1.3, z], 0.42, [0.3, 0.25, 0.23], { joints: 6 });
  // two old bridges high up, one of them broken off
  const oldBridge = (x, y, z0, z1) => {
    high.box(x, y - 0.24, z0, x + 1.7, y, z1, [0.24, 0.2, 0.19], { wear: 1, solid: false });
    for (const s of [0, 1.64]) {
      high.box(x + s, y + 0.95, z0, x + s + 0.06, y + 1.01, z1, [0.45, 0.32, 0.22], { wear: 1, solid: false });
      for (let z = z0 + 0.4; z < z1; z += 2.2) high.box(x + s, y, z, x + s + 0.05, y + 0.95, z + 0.05, SLATE, SOFT);
      high.box(x + s - 0.02, y - 0.5, z0, x + s + 0.08, y - 0.24, z1, SLATE, { wear: 1, solid: false });
    }
  };
  oldBridge(33, 14.03, Z0 + 0.9, Z1 - 0.9);
  oldBridge(11, 17.43, Z0 + 0.9, 7.5);
  oldBridge(41, 20.83, Z0 + 0.9, Z1 - 0.9);
  yield;

  // ---------- pipes and ducts on the lower walls ----------
  const P2 = (r, a, b, w, c) => pipe(r, a, b, w, c, { joints: 3.2 });
  P2(top, [X0, 9.9, Z0 + 0.32], [43, 9.9, Z0 + 0.32], 0.16, RUST);
  P2(top, [X0, 9.5, Z0 + 0.22], [X1, 9.5, Z0 + 0.22], 0.08, TEAL);
  P2(top, [X0, 9.9, Z1 - 0.32], [X1, 9.9, Z1 - 0.32], 0.16, [0.3, 0.27, 0.27]);
  P2(mid, [X0, 5.95, -9.5], [44, 5.95, -9.5], 0.13, [0.33, 0.25, 0.2]);
  P2(mid, [X0, 5.95, 12.9], [44, 5.95, 12.9], 0.13, TEAL);
  for (const [a, b] of [[X0, 15.4], [27, 32]]) P2(P, [a, 2.62, -5.6], [b, 2.62, -5.6], 0.07, RUST);
  for (const [x, z] of [[X0 + 0.5, Z0 + 0.5], [X0 + 0.5, Z1 - 0.5], [X1 - 0.55, Z0 + 0.6], [X1 - 0.55, Z1 - 0.6]]) (P2(high, [x, 10.4, z], [x, R, z], 0.36, [0.32, 0.25, 0.22]), P2(top, [x, D, z], [x, 10.4, z], 0.36, [0.32, 0.25, 0.22]));

  // ---------- light: rings of lamps on chains over the plaza and the terrace, posts, lamps under the ledges ----------
  const ring = (r, x, z, y, rad, power, reach, o = {}) => {
    const faces = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2,
        l = rad * 0.33;
      r.box(x + Math.cos(a) * rad - 0.07, y, z + Math.sin(a) * rad - l, x + Math.cos(a) * rad + 0.07, y + 0.16, z + Math.sin(a) * rad + l, SLATE, { solid: false, wear: 1, turn: [0, -a, 0] });
      if (i !== 3 && i !== 7) faces.push(r.box(x + Math.cos(a) * rad - 0.055, y - 0.06, z + Math.sin(a) * rad - l * 0.62, x + Math.cos(a) * rad + 0.055, y, z + Math.sin(a) * rad + l * 0.62, [1, 0.78, 0.5], { glow: 0.5, solid: false, turn: [0, -a, 0] }));
    }
    for (const a of [0.3, 2.4, 4.5]) cable(high, [x + Math.cos(a) * rad, y + 0.15, z + Math.sin(a) * rad], [x, y + 5, z], 0, BLACK, 0.02);
    cable(high, [x, y + 4.98, z], [x, R + 0.01, z], 0, BLACK, 0.03);
    return r.lamp(x, y - 0.15, z, { c: LAMP, power, reach, cone: 150, fill: 0.2, face: faces[0], faces: faces.slice(1), ...o });
  };
  ring(high, 13, AX, 11.6, 1.7, 115, 36);
  ring(high, 26.6, AX, 12.8, 1.9, 115, 36, { fail: "dip", failing: 0.25 });
  ring(high, 38.6, AX + 0.4, 15.5, 1.5, 100, 34);
  // a lamp on a post
  const post = (r, x, z, y, o = {}) => {
    r.box(x - 0.1, y, z - 0.1, x + 0.1, y + 0.3, z + 0.1, RUST, { wear: 1 });
    r.box(x - 0.045, y + 0.3, z - 0.045, x + 0.045, y + 2.5, z + 0.045, SLATE, { wear: 1 });
    r.box(x - 0.2, y + 2.62, z - 0.2, x + 0.2, y + 2.68, z + 0.2, SLATE, SOFT);
    const face = r.box(x - 0.12, y + 2.46, z - 0.12, x + 0.12, y + 2.62, z + 0.12, [1, 0.76, 0.46], { glow: 0.45, solid: false });
    return r.lamp(x, y + 2.44, z, { c: LAMP, power: 7, reach: 8, cone: 160, fill: 0.3, face, ...o });
  };
  post(P, 24.6, -1.6, 0);
  post(P, 24.6, 5.0, 0, { fail: "stutter", failing: 0.4 });
  post(P, 9.4, 6.4, 0);
  post(P, 9.4, -3.0, 0);
  post(mid, 33.2, -1.2, M);
  post(mid, 33.2, 4.6, M);
  post(top, 45.2, -1.2, D);
  post(top, 45.2, 4.6, D, { fail: "stutter", failing: 0.2 });
  // lamps under the ledge over the galleries, on the walls
  const hood = (r, side, line, u, o = {}) => wallLamp(wallFace(r, side, line), u, o.v || 2.35, { size: 1.5, c: LAMP, power: 8, reach: 7.5, fill: 0.3, glow: 0.35, ...o });
  for (const [x, o] of [[11.6, {}], [21, { fail: "start", failing: 0.5 }], [31, {}], [38, { dead: true }]]) (hood(DECK, "N", Z0, x, o), hood(DECK, "S", Z1, x - (x === 21 ? 0.5 : 1.4), x === 21 ? {} : o));
  for (const x of [11.6, 24.4, 38.4]) (hood(MID, "S", 13.2, x, x > 30 ? { fail: "dip", failing: 0.4 } : {}), hood(MID, "N", -9.8, x - 0.8, x < 15 ? { dead: true } : {}));
  hood(DECK, "E", X1, -4.6);
  // far up: a few big lamps on the walls, so the hall can be read to its roof
  for (const [side, line, u, y] of [["N", Z0, 20.6, 16.4], ["S", Z1, 14, 19.6], ["S", Z1, 36.4, 23], ["N", Z0, 46, 13], ["W", X0, -4, 22.8]] ) wallLamp(wallFace(high, side, line), u, y, { size: 2.6, c: DEEP, power: 40, reach: 24, fill: 0.4, glow: 0.45 });
  yield;

  // ---------- the market on the plaza: four stalls, crates, litter ----------
  const stall = (x, z, s, c, lampO = {}) => {
    // s: which way its front looks (1 south, -1 north)
    const w = 1.25,
      b = (x0, y0, z0, x1, y1, z1, col, o) => P.box(x + x0, y0, z + s * z0, x + x1, y1, z + s * z1, col, o);
    for (const i of [-1, 1]) for (const j of [-0.65, 0.75]) b(i * w - 0.035, 0, j - 0.035, i * w + 0.035, j > 0 ? 2.2 : 2.5, j + 0.035, SLATE, { wear: 1 });
    b(-w, 0.84, 0.1, w, 0.9, 0.78, [0.44, 0.31, 0.2], { wear: 1 });
    b(-w + 0.05, 0.1, 0.7, w - 0.05, 0.84, 0.73, RUST, { wear: 1 });
    // a patched cloth over it, sagging to the front
    for (let i = 0; i < 5; i++) {
      const p = lerp(-w - 0.1, w + 0.1, i / 5),
        q = lerp(-w - 0.1, w + 0.1, (i + 1) / 5),
        sag = [0, 0.05, 0.075, 0.05, 0][i];
      b(p, 2.34 - sag, -0.8, q, 2.365 - sag, 0.95, c[i % c.length], { kind: "cloth", solid: false, wear: 1, turn: [s * 0.2, 0, 0], pivot: [x, 2.36 - sag, z] });
      b(p + 0.01, 1.92 - sag - 0.08 * hash(i + x), 0.93, q - 0.02, 2.2 - sag, 0.95, c[(i + 1) % c.length], { kind: "cloth", solid: false, wear: 1 });
    }
    // goods in trays
    for (let i = 0; i < 4; i++) {
      const p = -w + 0.12 + i * 0.58;
      b(p, 0.9, 0.16, p + 0.5, 0.95, 0.7, [0.26, 0.22, 0.22], SOFT);
      for (let j = 0; j < 6; j++) {
        const k = hash(x * 3 + i * 5.1 + j * 1.9 + z);
        b(p + 0.05 + (j % 3) * 0.15, 0.95, 0.2 + (j > 2 ? 0.24 : 0), p + 0.15 + (j % 3) * 0.15, 0.98 + 0.12 * k, 0.4 + (j > 2 ? 0.24 : 0), [[0.52, 0.28, 0.13], [0.36, 0.4, 0.24], [0.42, 0.42, 0.45], [0.24, 0.36, 0.38]][(i + (x > 15 ? 1 : 0)) % 4].map(v => v * (0.7 + 0.5 * k)), SOFT);
      }
    }
    const face = b(-0.09, 1.98, 0.2, 0.09, 2.1, 0.38, lampO.c ? [1, 0.42, 0.3] : [1, 0.8, 0.5], { glow: 0.5, solid: false });
    b(-0.008, 2.1, 0.28, 0.008, 2.27, 0.3, BLACK, SOFT);
    P.lamp(x, 1.95, z + s * 0.29, { c: WARM, power: 7, reach: 6.5, cone: 170, fill: 0.6, face, ...lampO }); // (strong and low, so the faces round it can be read)
  };
  stall(20.2, -2.2, 1, [[0.45, 0.24, 0.15], [0.36, 0.2, 0.14], [0.4, 0.34, 0.24]]);
  stall(13, -2.4, 1, [[0.24, 0.3, 0.3], [0.32, 0.32, 0.28]]);
  stall(20.8, 5.7, -1, [[0.4, 0.36, 0.28], [0.44, 0.25, 0.16]]);
  stall(13.4, 5.9, -1, [[0.5, 0.12, 0.09], [0.34, 0.1, 0.09], [0.44, 0.2, 0.13]], { c: [1, 0.2, 0.1], power: 14, reach: 8.5, pure: true }); // the red one
  yield;
  const N0 = -5.74,
    S0 = 9.14;
  modelAt(P, "jugs", 30.8, 0, N0, "N", { scale: 0.8 });
  modelAt(P, "scrapHeap", 19.4, 0, S0, "S", { scale: 0.9 });
  modelAt(P, "cargoBox", 17, 0, S0, "S", { scale: 0.7 });
  modelAt(P, "tarp", 10.4, 0, S0, "S", { scale: 1.1 });
  modelAt(P, "binS", 26.4, 0, S0, "S");
  modelAt(P, "bin", 8.2, 0, N0, "N");
  modelAt(P, "tableR", 28.4, 0, 6.1, "N", { scale: 1 });
  modelAt(P, "crateDump", 15.8, 0, 2.6, "N", { scale: 0.8 });
  modelAt(mid, "crateStack", 36.4, M, -9.6, "N", { scale: 1.2 });
  modelAt(mid, "tarp", 39.4, M, 13.0, "S", { scale: 1.2 });
  modelAt(mid, "cargoBox", 42.6, M, 5.2, "N", { scale: 0.7 });
  modelAt(mid, "potStove", 35.4, M, 9.4, "N", { scale: 1.1 });
  modelAt(mid, "scrap", 12, M, -9.4, "N");
  modelAt(mid, "trashPile", 28.6, M, 12.9, "S", { solid: false });
  yield;
  modelAt(top, "cargoBox", 54.9, D, -13.2, "N", { scale: 1.1 });
  modelAt(top, "cargoBox", 53.1, D, -13.5, "N", { scale: 0.9 });
  modelAt(top, "cargoBox", 54.6, D + 1.59, -13.2, "N", { scale: 0.7 });
  modelAt(top, "crateDump", 46.6, D, -13.6, "N", { scale: 1.1 });
  modelAt(top, "crateStack", 54.6, D, 16.9, "S", { scale: 1.3 });
  modelAt(top, "tarp", 45.8, D, 17.5, "S", { scale: 1.3 });
  modelAt(top, "bin", 55.2, D, 5.6, "E");
  modelAt(top, "scrapHeap", 29, D, -13.9, "N", { scale: 0.8 });
  modelAt(top, "crateStack", 22.8, D, 17.2, "S", { scale: 1.1 });
  // a bench by the lift, and two on the deck facing the drop
  const bench = (r, x, z, y, alongX) => {
    const [a, b] = alongX ? [0.9, 0.2] : [0.2, 0.9];
    r.box(x - a, y + 0.41, z - b, x + a, y + 0.46, z + b, [0.42, 0.29, 0.19], { wear: 1 });
    for (const s of [-1, 1]) r.box(x + (alongX ? s * 0.7 : -0.16) - 0.03, y, z + (alongX ? -0.16 : s * 0.7) - 0.03, x + (alongX ? s * 0.7 : 0.16) + 0.03, y + 0.41, z + (alongX ? 0.16 : s * 0.7) + 0.03, SLATE, { wear: 1 });
  };
  bench(top, 55.6, -2.6, D, false);
  bench(mid, 43.6, -2.6, M, false);
  bench(P, 28.4, 7.4, 0, true);
  bench(P, 30.9, 4.35, 0, false);
  hazardStrip(DECK, 55.6, 0.42, 55.84, 2.98);
  // ---- what the people of the Well leave behind. On the deck: the way from the lift to the stairs is trodden bare; somebody lives by the wall there ----
  footDirt(DECK, 55, 1.7, 44.6, 1.7, 0, 26);
  footDirt(DECK, 52, 3, 49, 17, 0, 18);
  footDirt(P, 25, 1.7, 7.4, 1.7, 0, 30);
  footDirt(P, 20, 0.4, 20, -1.6, 0, 8);
  hood(DECK, "S", Z1, 45.9, { power: 10, shadow: false });
  floorPatch(DECK, 47.4, 3.1, 49.1, 4.2);
  floorPatch(DECK, 51.7, -2.6, 52.9, -1.2, [0.25, 0.28, 0.3]);
  hazardStrip(DECK, 44.4, -0.5, 44.62, 3.9);
  post(top, 50.4, -1.5, D, { power: 24, reach: 11, shadow: false });
  post(top, 50.4, 9.6, D, { power: 6, c: DEEP, shadow: false });
  modelAt(top, "crateDump", 49.5, D, -3.4, "N", { scale: 0.8 });
  modelAt(top, "bedroll", 50.9, D, -4.4, "N", { scale: 1.6 });
  modelAt(top, "mug", 50, D, -3.2, "N");
  for (const z of [-7.4, -4.3]) top.box(51.96, D, z - 0.04, 52.04, D + 2.12, z + 0.04, SLATE, { wear: 1 });
  washLine(DECK, 52, -7.4, 52, -4.3, 2.08, 5, 2.2);
  modelAt(top, "bucket", 47.2, D, 6.4, "N");
  puddle(DECK, 47.3, 6.8, 1.4, 0.9);
  // the mid gallery: a lamp at its bend, a bench under it, a bucket under a drip, a child's marks beside a door
  hood(MID, "N", -9.8, 33.3, { power: 9, shadow: false });
  bench(mid, 32.9, -9.3, M, true);
  modelAt(mid, "bucket", 30.2, M, -7.2, "N");
  puddle(MID, 30.3, -6.9, 1.2, 0.8);
  footDirt(MID, 34, -7.6, 10, -7.6, 0, 26);
  footDirt(MID, 33, 11.2, 10, 11.2, 0, 22);
  heightMarks(wallFace(MID, "S", 13.2), 35.9, 0.05);
  for (const [r, side, line, u] of [[MID, "S", 13.2, 35.7], [MID, "N", -9.8, 17.6]]) handDirt(wallFace(r, side, line), u - 0.32, 1.1, 0.34, 0.6, 0.0885, u);
  // the plaza's south side: a lamp over the shut shops, washing between two posts, a stove people sit round
  hood(P, "S", 9.2, 16.2, { power: 9, shadow: false, v: 2.3, fail: "dip", failing: 0.2 });
  modelAt(P, "potStove", 15.4, 0, 8.7, "S", { scale: 1.1 });
  modelAt(P, "stool", 14.5, 0, 7.9, "N");
  modelAt(P, "packCrate", 16.1, 0, 7.7, "N");
  for (const x of [17.9, 20.9]) P.box(x - 0.04, 0, 7.96, x + 0.04, 2.22, 8.04, SLATE, { wear: 1 });
  washLine(P, 17.9, 8, 20.9, 8, 2.18, 5, 6.1);
  handDirt(wallFace(P, "W", X0), 3.75, 1.2, 0.5, 0.8, 0.047);
  handDirt(wallFace(P, "W", X0), -0.35, 1.2, 0.5, 0.8, 0.047);
  pipeTape(P, 12.6, 2.62, -5.6, 0.07, 0.5);
  pipeTape(mid, 27.2, 5.95, 12.9, 0.13, 0.6);
  for (const [x, z] of [[15, 3.4], [22.5, 3.2]]) floorGrate(P, x - 1, z - 0.6, x + 1, z + 0.6);
  for (const [x, z] of [[36, 1.7], [34.6, -7]]) floorGrate(MID, x - 0.8, z - 0.5, x + 0.8, z + 0.5);
  yield;

  // ---------- cables and washing over the drop ----------
  const washing = (r, x, y, z0, z1, n, seed) => {
    const sag = 0.35,
      at = z => {
        const t = (z - z0) / (z1 - z0);
        return y - 4 * sag * t * (1 - t);
      };
    cable(r, [x, y, z0], [x, y, z1], sag, BLACK, 0.012);
    for (let i = 0; i < n; i++) {
      const z = lerp(z0 + 0.8, z1 - 0.8, (i + 0.6 * hash(seed + i)) / n),
        w = 0.3 + 0.35 * hash(seed * 3 + i),
        h = 0.5 + 0.6 * hash(seed + i * 7.1),
        c = [[0.42, 0.24, 0.17], [0.44, 0.4, 0.33], [0.22, 0.29, 0.31], [0.33, 0.34, 0.27], [0.36, 0.26, 0.3]][Math.floor(hash(seed + i * 3.3) * 4.99)],
        t = at(z + w / 2) + 0.01;
      r.box(x - 0.012, t - h, z, x + 0.012, t, z + w, c, { kind: "cloth", solid: false, wear: 1 });
      if (hash(i + seed) > 0.5) for (const q of [0, w * 0.62]) r.box(x - 0.01, t - h - 0.35, z + q + 0.01, x + 0.01, t - h + 0.02, z + q + w * 0.36, c.map(v => v * 0.9), { kind: "cloth", solid: false, wear: 1 });
    }
  };
  washing(top, 15.2, 9.6, -9.5, 12.9, 9, 3.1);
  washing(top, 24.6, 9.2, -9.5, 12.9, 8, 7.7);
  washing(high, 32.2, 13, -9.5, 12.9, 10, 5.5);
  washing(high, 15.2, 15.6, -9.5, 12.9, 9, 9.3);
  washing(high, 24.6, 18.4, -9.5, 12.9, 8, 2.3);
  washing(mid, 8.6, 6.0, -5.6, -9.4, 0, 1);
  for (let i = 0; i < 12; i++) {
    const y = 11 + i * 1.2,
      x = X0 + 3 + 45 * hash(i * 3.7);
    cable(high, [x, y + 1, Z0 - 0.05], [x + 5 * (hash(i * 1.9) - 0.5), y + 2 * hash(i), Z1 + 0.05], 1 + hash(i * 5.1), BLACK, 0.022);
  }
  for (const x of [22, 36]) cable(high, [X0, 12 + x * 0.2, -4 + x * 0.3], [X1, 14 + x * 0.1, 8 - x * 0.3], 1.6, BLACK, 0.025);
  yield;

  // ---------- steam from the pipes ----------
  for (const [at, r, dir] of [[[22.5, 0.05, 1.2], P, [0.1, 1, 0]], [[31.7, 2.55, -4.9], P, [-1, 0.3, 0.2]], [[36, M + 0.05, 1.7], mid, [0, 1, 0.1]], [[25.6, D + 3.2, Z0 + 0.45], top, [0, 0.2, 1]]]) ticks.push(steam(at, r, dir, 6));

  // ---------- the lift: the mast in the hall's east wall, and the shaft above ----------
  const lift = {},
    L = liftCar(car, movers, D, 1);
  lift.doors = liftDoors(top, movers, D, 1, L.gate);
  const E = wallFace(top, "E", X1),
    EH = wallFace(high, "E", X1);
  for (const [put, a, b] of [[E, D, 10.4], [EH, 10.4, R]])
    for (const z of [0.28, 2.8]) {
      put(z, a, -0.19, z + 0.32, b, 0.16, SLATE, { wear: 1 });
      put(z + 0.1, a, 0.16, z + 0.2, b, 0.24, RUST, { wear: 1, solid: false });
    }
  for (let y = 12; y < R; y += 3.4) EH(0.6, y, -0.08, 2.8, y + 0.09, 0.02, [0.42, 0.3, 0.2], { wear: 1, solid: false });
  // the wall round the shaft is blue-black, with cold lamps up it: from everywhere in the hall this is the way out
  const INK = [[0.055, 0.075, 0.15], [0.08, 0.1, 0.18], [0.045, 0.06, 0.12]];
  for (const [u0, u1] of [[-3.1, 0.24], [3.16, 6.5]])
    for (let i = 0; i < 2; i++) {
      const a = lerp(u0, u1, i / 2) + 0.02,
        b = lerp(u0, u1, (i + 1) / 2) - 0.02;
      if (u0 < 0 || i) E(a, D + 2.95, 0.02, b, 10.38, 0.13, INK[i], { solid: false, wear: 1 });
      for (let f = 0; f < 5; f++) EH(a, 10.42 + f * 3.4, 0.02, b, 13.72 + f * 3.4, 0.36, INK[(i + f) % 3], { solid: false, wear: 1, wet: 0.3 });
    }
  for (const [u, y] of [[-0.7, 12.2], [4.1, 15.6], [-0.7, 20.4]]) {
    const face = EH(u - 0.05, y - 0.9, 0.4, u + 0.05, y + 0.9, 0.45, [0.62, 0.76, 1], { glow: 0.42, solid: false });
    EH(u - 0.12, y - 1, 0.36, u + 0.12, y + 1, 0.4, SLATE, SOFT);
    high.lamp(X1 - 0.6, y, u, { c: COLD, dir: [-0.6, -0.7, 0], power: 34, reach: 15, cone: 168, fill: 0.5, face });
  }
  for (const u of [-0.75, 4.15]) wallLamp(wallFace(top, "E", X1), u, D + 2.35, { size: 1.5, c: COLD, power: 7, reach: 7, fill: 0.5, glow: 0.4 });
  E(0.58, D + 2.55, -0.05, 2.82, D + 2.68, 0.004, SLATE, SOFT);
  E(0.58, D + 3.5, -0.03, 2.82, D + 3.6, 0.002, SLATE, SOFT);
  E(0.6, D + 2.12, -0.02, 2.8, D + 2.4, 0.155, [0.42, 0.4, 0.44], { wear: 1 });
  top.box(56, D - 0.3, 0.6, 56.3, D + 0.004, 2.8, 15, { kind: "deck" });
  tubeLamp(up(top, D).box ? wallFace(DECK, "E", X1) : E, 1.7, 2.62, 1.5, { c: LAMP, power: 4, reach: 6 });
  E(3.24, D + 1.02, 0, 3.5, D + 1.46, 0.07, [0.5, 0.48, 0.48], { solid: false, wear: 1 });
  digits(E, 1, 3.37, D + 1.27, 0.071, 0.12, [1, 0.62, 0.22], 1, { glow: 0.08 });
  // the shaft: its front wall is what you see pass by through the bars, its other sides are only dark
  const SH = (a, b, c, d, e2, f, col, o, r = shaftAt(b)) => r.box(a, b, c, d, e2, f, col, { solid: false, ...o });
  SH(56.31, D - 2, -0.62, 59.8, D - 1.01, 4.02, BLACK);
  for (const [a, b] of [[D - 1, R + 0.3], [R + 0.3, 41], [41, 50.4], [50.4, 66]]) {
    SH(59.4, a, -0.6, 59.7, b, 4, [0.1, 0.1, 0.14]);
    for (const z of [-0.6, 3.5]) SH(56.33, a, z, 59.4, b, z + 0.4, [0.1, 0.1, 0.14]);
  }
  yield;
  const fronts = new Map([shaft, ...SHAFTS.map(s => s[1])].map(r => [r, wallFace(r, "W", 56.2)])),
    front = Object.assign((a, b, ...more) => fronts.get(shaftAt(b))(a, b, ...more), { side: "W", line: 56.2, dir: -1 }),
    LAND = [60, 52.4, 44.8, 37.2];
  // between the landings: plates, pipes, wires, rust
  for (let i = 0; i < 40; i++) {
    const y = R + 0.3 + i * 0.95;
    if (y > 65) break;
    if (LAND.some(l => y + 0.95 > l - 0.1 && y < l + 2.3)) {
      const l = LAND.find(q => y + 0.95 > q - 0.1 && y < q + 2.3);
      for (const [a, b] of [[-0.3, 0.6], [2.8, 3.7]]) front(a, y, -0.2, b, y + 0.95, 0, [0.2, 0.19, 0.23], SOFT);
      if (y < l - 0.1) front(0.6, y, -0.2, 2.8, l - 0.1, 0, [0.2, 0.19, 0.23], SOFT);
      if (y + 0.95 > l + 2.3) front(0.6, l + 2.3, -0.2, 2.8, y + 0.95, 0, [0.2, 0.19, 0.23], SOFT);
      continue;
    }
    const k = hash(i * 3.7);
    front(-0.3, y, -0.2, 3.7, y + 0.95, 0, [0.16, 0.15, 0.19], SOFT);
    front(-0.2, y + 0.03, 0, lerp(0.9, 2.6, k), y + 0.92, 0.035, k > 0.6 ? RUST : BROWN, { solid: false, wear: 1 });
    front(lerp(0.9, 2.6, k) + 0.05, y + 0.03, 0, 3.6, y + 0.92, 0.035, k < 0.3 ? TEAL : [0.3, 0.28, 0.31], { solid: false, wear: 1 });
    if (i % 3 === 0) front(-0.3, y - 0.09, 0, 3.7, y + 0.09, 0.09, SLATE, { solid: false, wear: 1 });
    if (k > 0.7) front(1.2, y + 0.2, 0.035, 2.1, y + 0.75, 0.04, BLACK, SOFT);
  }
  for (const [z, w, c] of [[0.86, 0.05, RUST], [1.02, 0.03, TEAL], [2.62, 0.06, [0.36, 0.26, 0.2]]]) for (let i = 0; i < LAND.length; i++) pipe(shaftAt(LAND[i] - 1), [56.3, (LAND[i + 1] ?? R) + (i < 3 ? 2.4 : 0.3), z], [56.3, LAND[i] - 0.15, z], w, c);
  yield;
  // the landings: 7 is Berth Row's, shut behind you; then two decks you look into, and one bricked up with plate
  for (const [i, l] of LAND.entries()) {
    front(0.42, l + 2.12, -0.19, 2.98, l + 2.3, 0.05, SLATE, { solid: false, wear: 1 });
    front(0.42, l - 0.12, -0.19, 2.98, l - 0.005, 0.1, [0.4, 0.3, 0.2], { solid: false, wear: 1, kind: "hazard" });
    digits(front, 7 - i, 3.2, l + 1.35, 0.01, 0.34, [0.9, 0.55, 0.26], -1);
    const lampSide = i && wallLamp(fronts.get(shaftAt(l + 1.8)), 0.32, l + 1.95, { size: 1.4, c: i === 2 ? [1, 0.5, 0.2] : LAMP, power: 5, reach: 5, glow: 0.4, fill: 0.3 });
    // (none at the first: seen from the car it must look like Berth Row's side of the same doors)
    if (i === 1) Object.assign(lampSide, { fail: "stutter", failing: 0.5 });
    if (!i) {
      const doors = liftDoors(shaftAt(l), movers, l, 0);
      for (const d of doors) d.tick = null;
      continue;
    }
    if (i === 3) {
      front(0.6, l, -0.1, 2.8, l + 2.12, -0.04, RUST, { solid: false, wear: 1 });
      for (const v of [0.3, 1.0, 1.7]) front(0.6, l + v, -0.04, 2.8, l + v + 0.12, 0.02, [0.4, 0.38, 0.4], { solid: false, wear: 1 });
      continue;
    }
    // a hall behind bars: floor, walls, a lamp at its end, boxes, somebody's washing
    const x0 = 50.5,
      look = LOOKS[i],
      SH = (a, b, c, d, e2, f, col, o) => look.box(a, b, c, d, e2, f, col, { solid: false, ...o });
    SH(x0, l - 0.1, 0.2, 56.19, l, 3.2, [0.28, 0.25, 0.25], { kind: "deck", wear: 1 });
    SH(x0, l + 2.3, 0.2, 56.19, l + 2.4, 3.2, NIGHT);
    SH(x0, l, 0.1, 56, l + 2.3, 0.3, BROWN.map(v => v * 0.7), { wear: 1 });
    SH(x0, l, 3.1, 56, l + 2.3, 3.3, BROWN.map(v => v * 0.7), { wear: 1 });
    SH(x0 - 0.1, l, 0.2, x0, l + 2.3, 3.2, TEAL, { wear: 1 });
    for (const x of [52, 54]) for (const z of [0.3, 3.0]) SH(x, l, z, x + 0.25, l + 2.3, z + 0.1, SLATE);
    SH(53, l, 2.3, 53.8, l + 0.7, 3.0, RUST, { wear: 1 });
    SH(53.1, l + 0.7, 2.4, 53.6, l + 1.1, 2.9, SLATE, { wear: 1 });
    SH(51.603 + i * 0.3, l + 1.99, 0.28, 51.617 + i * 0.3, l + 2.004, 3.12, BLACK); // the line it hangs on
    for (let q = 0; q < 3; q++) SH(51.6 + i * 0.3, l + 1.0 + 0.2 * hash(q + i), 0.6 + q * 0.5, 51.62 + i * 0.3, l + 2.0, 1.0 + q * 0.5, [[0.42, 0.24, 0.17], [0.42, 0.38, 0.3], TEAL][q], { kind: "cloth" });
    const face = SH(52.4, l + 2.23, 1.3, 53.2, l + 2.3, 1.7, [1, 0.8, 0.5], { glow: 0.45 });
    look.lamp(52.8, l + 2.18, 1.5, { c: i === 1 ? WARM : DEEP, power: 7, reach: 7.5, cone: 165, fill: 0.35, face, dir: [0.3, -0.9, 0] });
    for (let z = 0.66; z < 2.8; z += 0.17) SH(56.1, l, z, 56.13, l + 2.12, z + 0.03, [0.4, 0.3, 0.22], { wear: 1 });
    for (const v of [0.05, 1.05, 2.0]) SH(56.09, l + v, 0.6, 56.14, l + v + 0.05, 2.8, [0.4, 0.3, 0.22], { wear: 1 });
  }
  // two lone lamps on the way
  for (const [z, y] of [[2.1, 33.4], [1.32, 48.9]]) wallLamp(fronts.get(shaftAt(y)), z, y, { size: 1.5, c: DEEP, power: 4.5, reach: 4.5, glow: 0.4, fill: 0.3 });
  yield;

  // ---------- what is seen from where ----------
  const flat = y => [X0, y - 0.2, Z0, X1, y + 0.2, Z1],
    way = (a, b, box, door) => portals.push({ rooms: [a, b], box, door }),
    carHole = [56.1, D, 0.5, 56.5, D + 2.2, 2.9],
    rideHole = [0, 0, 0, 0, 0, 0]; // (the same, but shut to nothing while the car stands at the deck: nobody sees the shaft then)
  way(plaza, mid, [X0, M - 0.4, -5.8, 32, M + 0.1, 9.2]);
  way(mid, top, [X0, D - 0.4, -9.8, 44, D + 0.1, 13.2]);
  way(top, high, flat(10.4));
  way(car, shaft, carHole);
  for (const r of [...SHAFTS.map(s => s[1]), LOOKS[1], LOOKS[2]]) way(car, r, rideHole);
  way(car, top, carHole);
  way(car, high, carHole);
  way(shaft, high, [55.9, 10.4, 0.5, 56.3, R, 2.9]);
  way(shaft, top, [55.9, D, 0.5, 56.3, 10.4, 2.9]);

  // ---------- the ride ----------
  const RIDE = { on: false, v: 0, t: 0, hum: 0 };
  // how fast the car goes at y: quick through the shaft, slow where the hall opens, softly to a stop
  const speedAt = y => Math.min(y > R + 3 ? 3.3 : 1.9, Math.sqrt(2 * 0.7 * Math.max(0, y - D)) + 0.03);
  const carGo = y => {
    liftMove(L, y);
    carHole[1] = y; // (what you see out of it goes with it)
    carHole[4] = y + 2.2;
    for (let i = 0; i < 6; i++) rideHole[i] = y > D + 0.01 ? carHole[i] : 0;
  };
  const ride = () => {
    carGo(TOP);
    Object.assign(RIDE, { on: true, up: false, v: 0, t: 0, hum: 0 });
    for (const d of lift.doors) ((d.open = d.want = 0), (d.speed = 0), doorTick(d, 0));
    L.gate(0);
  };
  // up again: at the top a jolt, and you stand in Berth Row's car
  const goUp = dt => {
    const y = Math.min(TOP, L.y + RIDE.v * dt);
    if ((RIDE.hum -= dt) < 0 && y < TOP - 8) ((RIDE.hum = 6), sfx("lift", null, 0.55));
    carGo(y);
    if (y < TOP) return;
    RIDE.on = false;
    BODY.lift += 0.03;
    sfx("liftStop", null, 1);
    worldJoin("berth-row", { move: [0, -TOP, 0], then: () => worldAfter(0.7, () => spot("lift").doors.forEach(d => doorSet(d, true))) });
  };
  ticks.push(dt => {
    if (!RIDE.on) return void (L.lamp.on += (1 - L.lamp.on) * Math.min(1, dt * 2));
    RIDE.t += dt;
    RIDE.v += clamp((RIDE.up ? Math.min(3.3, Math.sqrt(1.4 * Math.max(0, TOP - L.y)) + 0.03) : speedAt(L.y)) - RIDE.v, -dt * 1.1, dt * 0.9);
    L.lamp.on += ((L.y > R + 4 ? 0.62 : 0.3) - L.lamp.on) * Math.min(1, dt * 1.2); // (its lamp sinks, so what is outside is seen)
    if (RIDE.up) return goUp(dt);
    if ((RIDE.hum -= dt) < 0 && L.y > D + 6) ((RIDE.hum = 6), sfx("lift", null, 0.55));
    const y = Math.max(D, L.y - RIDE.v * dt);
    // over a joint in the rails now and then: a small knock through the floor
    if (Math.floor(y / 7.6) !== Math.floor(L.y / 7.6)) ((BODY.lift -= 0.012), sfx("rattle", null, 0.25));
    carGo(y);
    if (y > D) return;
    RIDE.on = false;
    BODY.lift -= 0.03;
    sfx("liftStop", null, 1);
    worldAfter(0.7, () => lift.doors.forEach(d => doorSet(d, true)));
  });
  const liftOpen = () => lift.doors.some(d => d.want);
  uses.push({
    at: L.panel.at,
    near: 1.9,
    say: () => (RIDE.on || !liftOpen() || !liftIn() ? "" : "Up to Berth Row"),
    touch: { ...L.panel, form: "press", hold: 0.22 },
    go: () => {
      sfx("button", L.panel.at);
      if (WITH.on) return void say(PEOPLE.find(p => p.id === "man"), "Not up. The docks.", 2);
      worldNear("berth-row"); // (there is time for it all the way up)
      worldAfter(0.5, () => liftLeave(lift.doors, () => (sfx("lift", null, 1), Object.assign(RIDE, { on: true, up: true, v: 0, t: 0, hum: 3 }))));
    },
  });
  for (const r of Object.values(rooms)) if (r.fx) movers.push(...r.fx);

  return {
    name: "The Well",
    rooms: Object.values(rooms),
    movers,
    portals,
    uses,
    doors,
    next: [{ id: "bar", box: [0, -5.8, 15, 14] }, { id: "docks", box: [20, -5.8, 38, -0.6] }], // (the bar is made while you cross the plaza)
    ready: () => {
      doors.dock.guard = () => (QUEST.on && !WITH.on && STORY.findIndex(s => s.id === QUEST.step) < STORY.findIndex(s => s.id === "docks") ? "Not yet. The man in the bar first." : "");
      lockUses(doors.street, doors.stair, "bar", rooms.porch);
      lockUses(doors.quay, doors.dock, "docks", rooms.lock, [LOCK_TO[0], 0, LOCK_TO[1]]);
    },
    ground: WELL.ground,
    flight: { low: (x, z) => (z < -20.6 ? 1 : x > 22.4 && len2(x - SPIRAL.x, z - SPIRAL.z) < SPIRAL.r + 0.3 ? 0.5 : 0), down: STAIRDOWN }, // (the round stair, for the law and whoever runs: 41)
    deep: (x, z) => { const y = z < -16.6 && x > 15 ? underGround(x, z) : null; return y === null || y > -0.01 ? null : [y, y < UNDER.y + 0.01 ? 0.14 : 0.75]; }, // (for whoever finds their way: 22)
    story: { lift: { ...lift, panel: null, call: null }, bar: { at: [2.1, 1.4, 9.3] }, people: {} },
    // the next thing on the way to `at`: down from the deck, the big doors, the passage's corner, the door under the glass
    toward: at => {
      const { x, y, z } = BODY, lane = (a, b, c) => a < 5.8 && b < 2.5 && c > -0.4, t = lane(at[0], at[1], at[2]), h = lane(x, y, z); // prettier-ignore
      if (h) {
        if (x > 3.7) return t ? (z < 11.4 ? [4.8, 1.4, 12.8] : [2.1, 1.5, 11.9]) : [5.9, 1.4, AX];
        return z > 11.8 ? (t ? [2.1, 1.5, 11.9] : [4.8, 1.4, 12.8]) : t ? at : [2.1, 1.5, 11.7];
      }
      if (y > 3 && at[1] < 3 && x > 38 && Math.abs(z - AX) > 2.2) return [43, D + 1.2, AX]; // (the head of the stairs)
      return t ? [X0 + 0.1, 1.5, AX] : at;
    },
    // where people can stand, all to be walked to from the lift
    spots: { car: [57.8, 1.7], deck: [50, 1.7], rail: [44.7, -5], terrace: [41, -4.6], dock: [31, -3.15], stairFoot: [25, 1.7], plaza: [17, 0.4], bar: [8, 1.7], lane: [4.8, 7], stair: [2.1, 13], porch: [2.1, 10.4], pawn: [11.6, -7.4], tamo: [24, -10.4], under: [24.6, -22.4], store: [48.9, 19.4], hesk: [49.9, 21.7], midNorth: [33.6, -7.6], exFront: [23.6, -7.8], exSell: [19.2, -8.2], exScale: [23.9, -11.9], exPit: [21.2, -16.9], exRacks: [30.3, -13], exNorth: [27.6, -18.9], exWest: [17.2, -13.8], topSouth: [30, 15.4] },
    room: n => rooms[n],
    spawn: [57.8, 1.7, Math.PI],
    lift: L,
    ride,
    arrived: () => !RIDE.on && lift.doors.every(d => d.open > 0.9),
    tick: dt => {
      for (const t of ticks) t(dt);
      exchangeTick(dt);
      porchTick(doors.street);
    },
  };
});

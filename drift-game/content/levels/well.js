// ===== Level: the Well, the main hall of the Holdfast =====
// One square atrium round an open void, read at a glance: ONE ramp three cells wide, a parapet on its void side, winds a
// turn and a half down round the void in straight runs with flat corners, from the lift (top, south) to the plaza at the
// bottom, where the Dry Cell's lit front faces the lift across the void. Every run has the same rhythm: a column (pilaster)
// every 4 cells and one unit front of 3 cells between each pair; the floor steps a little once a bay, under the columns.
// One material: worn poured concrete with steel bands; the cell doors of the housing tiers fill the outer wall above the
// top ring. The map as built (north up, 31 x 31; letters a..j the floor from low to high, ^ the landing, R the parapets,
// D doors, O the outer wall, L the lift car's steel):
//
//   ##OOO#OOO#OOO#ODO#OOO#OOO#OOO##   outer wall: unit fronts at the lane, housing tiers above, a column every 4 cells
//   #OggggggggggggffffffffffffeeeeO#   top ring, north run (the loan sharks), falling east
//   ##hhhRRRRRRRRRRRRRRRRRRRRReee##   its parapet
//   #OhhhR#########D#########ReeeO#   the inner front: the DRY CELL's door (D) in the middle, facing the lift
//   #OhhhR#aaaaaa...........#ReeeO#   inner ring, north run: reaches the plaza's floor at the bar, the market lane
//   #OhhhR#aaaRRR...........#ReeeO#   runs on round the east at plaza level (stalls)
//   #DiiiRDaaaR.....plaza...#RdddD#   west: the Hiring Hall (top ring) and the clinic (inner ring); east: debt collector
//   #OiiiR#bbbRRRRRRRRRRRRRR#RdddO#   the inner ring's south run, under the landing
//   ##iiiR#bbbbbbbbccccccccccdddd##   (the top ring's east run turns in here, through its parapet, at the south-east)
//   #OiiiR#####D###################
//   ##jjjRRRRRRRRRRRR##############   the landing's parapet; a low sill right before the lift
//   #Ojjjjjjjjj^^^^^^##############   top ring, south run: the general store; the landing (^)
//   #Ojjjjjjjjj^^^LDDL#############   the lift car (2 x 2), its double door north: you step out onto the parapet
//   ##ODO#OOO#OOO#L^^L#############
//
// Cells are classed by their square distance from the middle (`ring`): the top ring's front (outer wall) at 14, its lane
// 11..13, its parapet 10; the inner ring's front at 9 (a wall up to the top ring's floor), lane 6..8, parapet 5; the plaza
// inside. Heights follow the ramp's path (`PATH`): flat on the landing and in each corner, falling evenly along the runs.
// Shared as WELL_GEO for the people in content/life/well.js: `at(s, off)` is a point s cells down the ramp (0 on the landing,
// `foot` at the bar, `end` at the end of the market lane), off cells outward (minus: toward the void).
(() => {
  const AMBER = [255, 172, 100],
    WARM = [255, 200, 150],
    COLD = [150, 180, 220],
    N = 31,
    C = 15, // the middle cell
    TOP = 3.5, // the landing's floor (7.7 m over the plaza)
    CEIL = 10, // the roof over the void (22 m over the plaza)
    LOW = 0.36; // the parapet: waist high, you see over it
  // the ramp's middle line, corner to corner (dx, dy from the middle): landing west, then a clockwise square spiral inward
  const PATH = [
    [1, 12],
    [-12, 12],
    [-12, -12],
    [12, -12],
    [12, 7],
    [-7, 7],
    [-7, -7],
    [7, -7],
    [7, 4],
  ];
  const LAND = 3, // the landing: the first 3 cells are flat
    FOOT_X = -2; // the inner north run reaches the plaza's floor here: the bar
  // where each corner is along the path
  const segs = [];
  let s0 = 0;
  for (let i = 0; i < PATH.length - 1; i++) {
    const [ax, ay] = PATH[i],
      [bx, by] = PATH[i + 1],
      len = Math.abs(bx - ax) + Math.abs(by - ay);
    segs.push({ a: [ax, ay], t: [Math.sign(bx - ax), Math.sign(by - ay)], len, s: s0 });
    s0 += len;
  }
  const END = s0,
    FOOT = segs[6].s + (FOOT_X - PATH[6][0]);
  // how much a stretch of path falls: not on the landing, not within 1.5 of a corner, not past the foot
  const falls = s => s > LAND && s < FOOT && segs.every((g, i) => i === 0 || Math.abs(s - g.s) > 1.5);
  const FALL = [];
  for (let s = 0, e = 0; s <= END + 1; s += 0.25) (FALL.push(e), falls(s + 0.125) && (e += 0.25));
  const eAt = s => FALL[Math.max(0, Math.min(FALL.length - 1, Math.round(s * 4)))];
  const hAt = s => Math.round(TOP * (1 - eAt(s) / eAt(FOOT)) * 100) / 100;
  // the point s cells down the path, off cells outward (the outside of the spiral: travel turned right)
  const at = (s, off = 0) => {
    const g = segs.find((q, i) => s <= q.s + q.len || i === segs.length - 1),
      d = s - g.s;
    return [C + 0.5 + g.a[0] + g.t[0] * d + g.t[1] * off, C + 0.5 + g.a[1] + g.t[1] * d - g.t[0] * off];
  };
  // the way you face walking down the path at s
  const faceAt = s => {
    const g = segs.find((q, i) => s <= q.s + q.len || i === segs.length - 1);
    return Math.atan2(g.t[1], g.t[0]);
  };
  // a lane cell's place along the path: the nearest middle line (only the ring's own runs come within 1.5)
  const sOf = (dx, dy) => {
    let best = 1e9,
      bs = 0,
      bg = null;
    for (const g of segs) {
      const ux = dx - g.a[0],
        uy = dy - g.a[1],
        along = Math.max(0, Math.min(g.len, ux * g.t[0] + uy * g.t[1])),
        px = g.a[0] + g.t[0] * along,
        py = g.a[1] + g.t[1] * along,
        d = Math.max(Math.abs(dx - px), Math.abs(dy - py));
      if (d < best - 1e-6) ((best = d), (bs = g.s + along), (bg = g));
    }
    if (best > 1.01) return -1;
    // the floor steps once a bay, under the pilasters: the same height all along each unit front (so its wall lines up), a
    // low step at each pilaster (half on its cell, half after)
    const t = bg.t[0] ? dx : dy,
      dir = bg.t[0] || bg.t[1],
      tq = 4 * Math.round(t / 4),
      sq = bs + (tq - t) * dir;
    return Math.abs(t - tq) === 2 ? bs : sq;
  };
  // ---- class every cell: K the map letter, H its floor, WT its wall's top ----
  const K = [],
    H = [],
    WT = {};
  const ring = (dx, dy) => Math.max(Math.abs(dx), Math.abs(dy));
  for (let y = 0; y < N; y++) {
    K.push(new Array(N).fill("#"));
    H.push(new Array(N).fill(TOP));
  }
  const cellS = {};
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const dx = x - C,
        dy = y - C,
        r = ring(dx, dy);
      if (r <= 13 && r >= 6 && r !== 9 && r !== 10 && r !== 5) {
        const s = sOf(dx, dy);
        if (s >= 0) ((K[y][x] = "."), (H[y][x] = hAt(s)), (cellS[x + "," + y] = s));
      }
      if (r <= 4) ((K[y][x] = "."), (H[y][x] = 0));
      if (dy >= 11 && dx >= 2) K[y][x] = "#"; // east of the lift: the solid block under the landing's end
    }
  // the turn in: the top ring's east run steps through its parapet and the inner front into the inner south run
  for (let dy = 6; dy <= 8; dy++)
    for (const dx of [9, 10]) {
      const x = C + dx,
        y = C + dy,
        s = sOf(dx, dy);
      ((K[y][x] = "."), (H[y][x] = hAt(s)), (cellS[x + "," + y] = s));
    }
  const open = (x, y) => K[y] && K[y][x] === ".";
  const hOf = (x, y) => H[y][x];
  // past the foot the ramp is the plaza's floor: no parapet between them
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const s = cellS[x + "," + y];
      if (s !== undefined && s >= FOOT) H[y][x] = 0;
    }
  // the parapets: every wall cell between a lane and a lower floor inward of it (rings 10 and 5), waist high on the lane's floor
  for (let y = 1; y < N - 1; y++)
    for (let x = 1; x < N - 1; x++) {
      const dx = x - C,
        dy = y - C,
        r = ring(dx, dy);
      if (K[y][x] !== "#" || (r !== 10 && r !== 5)) continue;
      // the lane is outward of it: the neighbour one step away from the middle
      const ox = x + (Math.abs(dx) === r ? Math.sign(dx) : 0),
        oy = y + (Math.abs(dy) === r ? Math.sign(dy) : 0),
        ix = x - (Math.abs(dx) === r ? Math.sign(dx) : 0),
        iy = y - (Math.abs(dy) === r ? Math.sign(dy) : 0);
      if (!open(ox, oy)) continue;
      if (open(ix, iy) && hOf(ix, iy) >= hOf(ox, oy) - 0.01) {
        // level with the floor inside it (past the foot): open floor
        K[y][x] = ".";
        H[y][x] = hOf(ox, oy);
        continue;
      }
      K[y][x] = "R";
      H[y][x] = hOf(ox, oy);
    }
  // before the lift the parapet is a low sill (its foot sunk into the slab): from the car you see over it, down to the plaza
  for (let dx = -1; dx <= 2; dx++) H[C + 10][C + dx] = TOP - 0.25;
  // the plaza-level market lane stops at the inner south run: a parapet there on the run's floor
  for (let dx = 5; dx <= 8; dx++) ((K[C + 5][C + dx] = "R"), (H[C + 5][C + dx] = hOf(C + dx, C + 6)));
  // the inner front (ring 9) rises to the top ring's floor behind it; the solid block east of the landing to the landing
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (K[y][x] !== "#") continue;
      const r = ring(x - C, y - C);
      if (r <= 10) {
        let top = TOP;
        for (const [ax, ay] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = x + ax,
            ny = y + ay;
          if (ring(nx - C, ny - C) === 10 && K[ny][nx] === "R") top = Math.min(top, H[ny][nx]);
        }
        WT[x + "," + y] = top;
        H[y][x] = 0;
      }
    }
  // walls of the corners where two parapets meet, and inside walls: their floor is the lowest round them
  for (let y = 1; y < N - 1; y++)
    for (let x = 1; x < N - 1; x++)
      if (K[y][x] === "#" && ring(x - C, y - C) <= 10) {
        let lo = 99;
        for (const [ax, ay] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          if (K[y + ay][x + ax] !== "#") lo = Math.min(lo, H[y + ay][x + ax]);
        H[y][x] = lo < 99 ? lo : 0;
      }
  // ---- the lift: the car stands in the top ring's lane at the landing, its double door opening north onto the parapet,
  // so the first view from the car is across the void and down to the plaza ----
  const car = liftCar({ x: C, y: C + 13, face: "N", verb: "go up" });
  for (const [x, y] of car.tiles.L) K[y][x] = "#";
  for (const [x0, y0, x1, y1] of car.rects) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) K[y][x] = ".";
  for (const [x, y] of car.doors) ((K[y][x] = "D"), (H[y][x] = TOP));
  const props = [...car.props.map(p => (p.length > 4 ? [...p.slice(0, 4), p[4]] : p))],
    lamps = [...car.lamps],
    doors = [...car.doors],
    doorTex = { "*": "K", ...car.doorTex },
    holds = [...car.holds],
    exits = [],
    tiles = { L: [...car.tiles.L], R: [], O: [], M: [], U: [], Y: [], J: [], A: [] };
  // ---- the fronts: every wall cell facing a lane on its outer side (rings 14 and 9), counted along its side ----
  const GEO = { C, N, at, faceAt, hAt, foot: FOOT, end: END, unit: {}, top: TOP };
  // the side of a front cell (its inward normal) and its place along the side (t, from the side's middle)
  const frontOf = (x, y) => {
    const dx = x - C,
      dy = y - C,
      r = ring(dx, dy);
    if (r !== 14 && r !== 9) return null;
    if (Math.abs(dx) === r && Math.abs(dy) === r) return null; // a corner
    const n = Math.abs(dy) === r ? [0, -Math.sign(dy)] : [-Math.sign(dx), 0],
      t = n[0] ? dy : dx,
      lx = x + n[0],
      ly = y + n[1];
    if (!open(lx, ly)) return null;
    return { x, y, r, n, t, h: hOf(lx, ly), fa: Math.atan2(n[1], n[0]) };
  };
  // a point at a front: depth into it (0 its face, minus out on the lane), side along it
  const spot = (f, dep, side = 0) => [
    f.x + 0.5 + f.n[0] * (0.5 - dep) - f.n[1] * side,
    f.y + 0.5 + f.n[1] * (0.5 - dep) + f.n[0] * side,
  ];
  const fronts = {};
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const f = frontOf(x, y);
      if (f) fronts[x + "," + y] = f;
    }
  const frontAt = (r, side, t) =>
    Object.values(fronts).find(f => f.r === r && f.t === t && f.n[0] === side[0] && f.n[1] === side[1]);
  const SIDE = { N: [0, 1], S: [0, -1], W: [1, 0], E: [-1, 0] }; // the side of the hall a front stands on: its normal
  const prop = (m, f, dep, side, z = 0, turn = 0) => {
    const [x, y] = spot(f, dep, side);
    props.push([m, x, y, f.fa + turn, f.h + z]);
  };
  const lamp = (f, dep, z, c, i, r, fl = 0) => {
    const [x, y] = spot(f, dep);
    lamps.push({ x, y, z: f.h + z, r, i, c, hang: true, cone: false, fl });
  };
  const door = (f, tex, locked = true) => {
    K[f.y][f.x] = "D";
    H[f.y][f.x] = f.h;
    doors.push([f.x, f.y]);
    doorTex[f.x + "," + f.y] = tex;
    if (locked) holds.push([f.x, f.y, 0]);
  };
  // the rhythm: a pilaster at every t = 2 (mod 4) with a lamp on it
  for (const f of Object.values(fronts)) {
    if (((f.t % 4) + 4) % 4 !== 2) continue;
    f.pil = true;
    // a round column before every pilaster of the top ring (it runs up past the housing); the inner ring's pilasters are its
    // plain wall cells with a lamp each: fewer models to draw in the busiest views
    if (f.r === 14) prop("column", f, -0.2, 0);
    lamp(f, -0.45, 1.25, AMBER, 1.5, 3.6, (f.x * 7 + f.y) % 11 === 0 ? 1 : 0);
  }
  // each named unit: its ring, side, middle (t), how its 3 cells are fitted out, its sign, its light
  const UNITS = [
    { id: "store", n: "General store", r: 14, side: "S", t: -6, kind: "shop", sign: "signBoxC", c: [140, 215, 225] },
    { id: "hall", n: "Hiring Hall", r: 14, side: "W", t: 0, kind: "hall", sign: "signBox", c: [255, 176, 96] },
    { id: "loan", n: "Loan sharks", r: 14, side: "N", t: -4, kind: "grille", sign: "signBoxG", c: [180, 240, 140] },
    { id: "debt", n: "Debt collector", r: 14, side: "E", t: 0, kind: "office", sign: "signBoxR", c: [255, 96, 84] },
    { id: "clinic", n: "Clinic", r: 9, side: "W", t: 0, kind: "clinic", sign: "signBoxC", c: [215, 240, 255] },
    { id: "bar", n: "The Dry Cell", r: 9, side: "N", t: 0, kind: "bar", sign: "neonB", c: AMBER },
  ];
  // the other fronts: shut shops and service doors, the same few kinds in turn
  const PLAIN = ["service", "lit", "service", "dark"];
  const fitted = new Set();
  // fit out the three cells round t on one side of one ring as `kind`
  const fitUnit = (r, side, t, kind, u) => {
    const cells = [t - 1, t, t + 1].map(q => frontAt(r, SIDE[side], q)).filter(Boolean);
    if (cells.length < 3) return null;
    for (const f of cells) fitted.add(f);
    const [a, m, b] = cells;
    if (kind === "shop" || kind === "grille") {
      // shelves behind a half-raised shutter, a counter on the lane
      for (const f of cells) (prop("backShelf", f, -0.08, 0), prop("shutter", f, -0.2, 0));
      prop("counterShop", m, -0.45, 0);
      if (kind === "grille") (prop("counterShop", a, -0.45, 0), prop("counterShop", b, -0.45, 0));
    } else if (kind === "hall") {
      door(m, "K", true);
      prop("noticeBoard", a, -0.03, 0, 0.42);
      prop("counterShop", b, -0.18, 0);
    } else if (kind === "office") {
      door(m, "X", true);
      prop("noticeBoard", b, -0.03, 0, 0.42);
    } else if (kind === "clinic") {
      door(m, "Z", true);
      prop("bench2", a, -0.25, 0);
    } else if (kind === "bar") {
      door(m, "B", false); // the way in: an exit, not a locked door
      const [ex, ey] = spot(m, 0.5),
        [ix, iy] = spot(m, -0.8),
        [ox, oy] = spot(m, -1.7);
      exits.push({ x: ex, y: ey, to: "dry-cell", n: "The Dry Cell", in: [ix, iy] });
      GEO.barDoor = { x: ex, y: ey, out: [ox, oy, m.fa] };
      for (const f of [a, b]) tiles.A.push([f.x, f.y]); // lit windows either side of the door, the marquee band over all three
    } else if (kind === "service" && r === 9)
      door(m, "K", true); // (on the outer wall a door would break the tiers above it)
    else tiles[(kind === "lit" ? "MY" : "UJ")[r === 14 ? 0 : 1]].push([m.x, m.y]); // a shut unit's door, its lamp lit or dead
    if (u) {
      // the sign over the middle, the key light in front
      const big = kind === "bar";
      prop(u.sign, m, -0.04, 0, big ? 1.0 : 1.02);
      lamp(m, -0.9, 1.15, u.c, big ? 2.6 : 1.9, big ? 5 : 3.6);
      GEO.unit[u.id] = { ...u, fa: m.fa, at: (dep, side = 0) => spot(m, dep, side), h: m.h, x: m.x, y: m.y };
    }
    return cells;
  };
  for (const u of UNITS) fitUnit(u.r, u.side, u.t, u.kind, u);
  // the plain bays, in turn
  let pi = 0;
  for (const f of Object.values(fronts).sort((p, q) => p.r - q.r || p.fa - q.fa || p.t - q.t)) {
    if (f.pil || fitted.has(f) || ((f.t % 4) + 4) % 4 !== 0) continue;
    if (f.r === 9 && f.n[0] === -1) continue; // the plaza-level east wall takes the market stalls
    fitUnit(
      f.r,
      Object.keys(SIDE).find(k => SIDE[k][0] === f.n[0] && SIDE[k][1] === f.n[1]),
      f.t,
      PLAIN[pi++ % PLAIN.length],
    );
  }
  // the outer wall: plain concrete at the lane, the housing tiers from the first storey up (seen across the void)
  // (the pilaster cells stay plain concrete all the way up, so the columns run from the lane to the roof)
  for (const f of Object.values(fronts))
    if (f.r === 14 && !f.pil && K[f.y][f.x] === "#" && ![...tiles.M, ...tiles.U].some(c => c[0] === f.x && c[1] === f.y))
      tiles.O.push([f.x, f.y]);
  // ---- the plaza: a drain grate in the middle, four benches round it, the lamp ring over the void ----
  const PZ = [C + 0.5, C + 0.5];
  GEO.plaza = PZ;
  props.push(["drainGrate", PZ[0], PZ[1], 0]);
  GEO.benches = [
    [0, -2.2, Math.PI / 2],
    [0, 2.2, -Math.PI / 2],
    [-2.2, 0, 0],
    [2.2, 0, Math.PI],
  ].map(([dx, dy, fa]) => [PZ[0] + dx, PZ[1] + dy, fa]);
  for (const [x, y, fa] of GEO.benches) props.push(["bench2", x, y, fa + Math.PI]);
  props.push(["planterDead", PZ[0] - 3.3, PZ[1] - 3.3, Math.PI / 4], ["planterDead", PZ[0] + 3.3, PZ[1] + 3.3, Math.PI / 4]);
  props.push(["puddle", PZ[0] - 1.6, PZ[1] + 3.1, 0.3], ["puddle", PZ[0] + 3.2, PZ[1] - 1.4, 1.2]);
  props.push(["lampRingL", PZ[0], PZ[1], 0, 7.2]);
  for (let j = 0; j < 4; j++) {
    const a = (j / 4) * Math.PI * 2 + Math.PI / 4;
    lamps.push({
      x: PZ[0] + 1.4 * Math.cos(a),
      y: PZ[1] + 1.4 * Math.sin(a),
      z: 7.0,
      r: 9,
      i: 1.5,
      c: WARM,
      hang: true,
      cone: false,
    });
  }
  lamps.push({ x: PZ[0], y: PZ[1], z: 4, r: 13, i: 0.8, c: COLD, hang: true, cone: false }); // cold fill down the void
  // ---- the market lane at plaza level along the east: stalls against the wall, a lamp over each ----
  GEO.stalls = [];
  for (const t of [-4, 0, 4]) {
    const f = frontAt(9, SIDE.E, t);
    if (!f) continue;
    const [x, y] = spot(f, -0.33);
    props.push(["stall", x, y, f.fa]);
    lamp(f, -0.7, 1.15, t % 2 ? [255, 150, 80] : [130, 220, 230], 1.6, 3);
    GEO.stalls.push({ x, y, fa: f.fa, t });
  }
  props.push(["crateStack", ...spot(frontAt(9, SIDE.E, -7), -0.3, 0), 0.2]);
  // the Dry Cell: a warm pool on the plaza before it
  {
    const [x, y] = GEO.unit.bar.at(-1.6, 0);
    lamps.push({ x, y, z: 1.6, r: 5, i: 2.2, c: [255, 130, 80], hang: true, cone: false });
  }
  // the landing: a lamp over the lift's door, a bin by the parapet
  lamps.push({ x: C + 1, y: C + 11.5, z: TOP + 1.3, r: 4.5, i: 1.8, c: AMBER, hang: true, cone: false });
  props.push(["binS", C - 2.5, C + 13.6, 0, TOP]);
  // the lamp ring: a lamp over every parapet every 4 cells (across from the pilasters), so the lanes are lit and the
  // ramp's line shows round the void
  for (let s = 5; s < FOOT; s += 4) {
    const [x, y] = at(s, -1.3);
    lamps.push({ x, y, z: hAt(s) + 1.0, r: 3.2, i: 1.4, c: WARM, hang: true, cone: false });
  }
  // ---- build the level's lists ----
  const rects = [],
    floorh = [],
    wtop = {};
  for (let y = 0; y < N; y++) {
    let x0 = -1;
    for (let x = 0; x <= N; x++) {
      const c = x < N ? K[y][x] : "#",
        o = c === ".";
      if (o && x0 < 0) x0 = x;
      if (!o && x0 >= 0) (rects.push([x0, y, x - 1, y]), (x0 = -1));
      if (c === "R") tiles.R.push([x, y]);
    }
    floorh.push(H[y]);
  }
  for (const k in WT) if (WT[k] > 0) wtop[k] = WT[k];
  // the outer wall: concrete at the lane, the tiers of cell doors above (a wall look of its own, js/04d-berth.js)
  // (and the shut units' doors: M, U on the outer wall with the tiers over them, Y, J on the inner fronts with concrete)
  const upper = (t, up) => Object.assign(Object.create(t), { up });
  if (!WTEX.O) Object.assign(WTEX, { O: upper(WV.well[0], WTEX.u), M: upper(WTEX.W, WTEX.u), U: upper(WTEX.V, WTEX.u) });
  if (!WTEX.Y) Object.assign(WTEX, { Y: upper(WTEX.W, WV.well[0]), J: upper(WTEX.V, WV.well[1]) });
  // the Dry Cell's front (tile A): warm lit panes with shelves of bottles behind, and over them (and the door) a glowing
  // marquee band with its name in the made-up script, big enough to read across the void (stand-ins for js/04d-berth.js)
  if (!WTEX.A) {
    const pane = (x, y) => {
      if (x < 2 || x === 15 || x === 16 || y < 6) return [0, 0]; // mullions and the head
      if (y > 23) return [13, 0.1]; // the sill
      if (y === 12 || y === 19) return [3, 0.1]; // shelves
      if ((y > 8 && y < 12 && x % 5 === 2) || (y > 15 && y < 19 && x % 5 === 0)) return [7, 0.2]; // bottles
      return [19, 0];
    };
    const band = (x, y) => {
      if (y < 7 || y > 22) return [15, 0.1];
      if (y === 7 || y === 22) return [19, 0];
      if (y > 10 && y < 19 && hsh(x >> 1, y >> 1, 77) < 0.42 && x % 8 !== 7) return [19, 0]; // the script
      return [0, 0];
    };
    WTEX.A = Object.assign(wall(pane, { k: 102, dirt: 0.8 }), { up: wall(band, { k: 103, dirt: 0.6 }) });
  }
  // the parapet's face (only the Well has R cells): a short wall shows the lowest LOW of a storey's texture, so its lit top
  // edge sits at row 21 of 32 (a stand-in until js/04d-berth.js's parapet face is drawn from its top)
  if (!WTEX.R.well)
    WTEX.R = Object.assign(
      wall(
        (x, y) => (y === 21 ? [19, 0] : y === 22 ? [0, 0] : y === 23 ? [13, 0.15] : x === 0 || x === 16 ? [0, 0] : [14, 0.05]),
        {
          k: 101,
          dirt: 1.1,
        },
      ),
      { well: true },
    );
  addLevel({
    id: "well",
    name: "The Well",
    w: N,
    h: N,
    rects,
    doors,
    pairs: car.pairs,
    doorStyle: "frame",
    holds,
    tiles,
    doorTex,
    low: LOW,
    props,
    lamps,
    lights: [...(car.lights || [])],
    floorh,
    wtop,
    setups: [{ name: "The Well", foes: [] }],
    spawn: car.lift.arrive,
    walls: "well",
    ceil: CEIL,
    // no `ceils` (not even the car's low one): per-cell ceilings cost three to four times the walls' time in a hall this open
    air: { fog: 0.05, dens: 0.1, fc: [22, 28, 40], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 0.6,
    gain: 4,
    // no `warm` wash and no hanging steam: both cost a pass over every pixel; the amber comes from the lamps' own colour
    seed: 4242,
    dress: 0,
    dust: 60,
    life: "well",
    // one big concrete hall to the ear and the foot (poured concrete floors), the car tread plate (js/02b-acoustics.js)
    acoustics: {
      room: "concrete",
      floor: "concF",
      zones: [
        { r: [1, 1, N - 2, N - 2], room: "concrete", size: [N - 2, N - 2], height: 1 },
        { r: car.rects[0], room: "hull", floor: "liftF", size: [2, 2], height: 0.12 },
      ],
    },
    ceilTex: "well", // the Well's ceiling set, once js/06-level.js reads `ceilTex`
    fx: [{ k: "drip", x: at(FOOT + 4, 0)[0], y: at(FOOT + 4, 0)[1], z: 0.9, every: [1.4, 2.2] }],
    // the lift: the car from content/lift-car.js; arriving, your eye drifts down across the void to the Dry Cell
    lift: { ...car.lift, look: [0, -14], to: "berth-row" },
    exits,
    // where you stand coming back out of the bar (before its door, facing the plaza)
    arrive: GEO.barDoor.out,
    intro: { goal: { x: GEO.barDoor.x, y: GEO.barDoor.y } },
  });
  globalThis.WELL_GEO = GEO;
})();

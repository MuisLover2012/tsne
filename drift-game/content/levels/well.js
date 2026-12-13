// ===== Level: the Well, the main hall of the Holdfast =====
// A tall square-round atrium (rounded corners) round an open void, one ramp three cells wide winding a turn and a half down
// to the plaza at the bottom, falling evenly (7 cells in all, 4.67 a turn). Plan (north up; the ramp runs clockwise and
// inward, its rings 6 cells apart; S = shop fronts, | = a column every 4 cells, H = housing galleries high above the top ring):
//
//      H H H H H H H H H H H H H H H H H H H H      housing: two galleries of cell doors (8.6 and 10.4 up), only on the rim
//      S | S S S | HIRING HALL | S S S | S S S      top ring's outer side: shop fronts between columns
//      = = = = = = = = = = = = = = = = = = = =      top ring (h 7 at the lift .. 2.3 after one turn), parapet on the void side
//      S | S S S |  DRY CELL  | stalls stalls      plaza-level fronts under the top ring; the ramp's foot (*) by the bar
//   S  = = = = =*. . . . . . . . . . . . . = =  S
//   |  =  stalls  . bench . bench .        =   |   inner ring (h 2.3 .. 0) with its own fronts on its outer side
//   S  =  CLINIC  .  [drain] lamp ring   . =  LOAN
//   |  =          . bench . bench .        =   |
//   S  = = = = = = = = = = = = = = = = = = = =  DEBT
//      S S S | S S S | LIFT LANDING | S S S          the lift (2 x 2 car, double door) opens north onto the landing (h 7):
//                       [ car ]                       first view across the void to the Dry Cell's neon on the far side
//
// Every cell is classed by its distance from the middle in a rounded-square measure (`rad`) and its place round the plan
// (`per`, degrees along the perimeter): the ramp ring `k` it belongs to, and its offset `d` from that ring's middle: the lane
// (|d| <= 1.5), the parapet on the void side (d -2), the front row (d +2: shop fronts, doors, niches, column pilasters) and
// the wall behind it (d +3, up to the floor of the ring above). Outside the top ring: two housing galleries and the rim.
// Walls stop at `wtop` so fronts are one storey with the plain retaining wall set back behind them. Shared as WELL_GEO for
// the people in content/life/well.js.
(() => {
  const AMBER = [255, 168, 92],
    COLD = [120, 150, 200],
    WHITE = [215, 235, 255],
    N = 54,
    C = 27, // the middle of the hall (a cell corner)
    R0 = 18, // the top ring's middle, out from the middle
    STEP = 6, // the rings are this far apart
    TURN = 540, // a turn and a half
    TOP = 7, // the lift landing's height; the plaza is 0
    G1 = 8.6, // the lower housing gallery's floor
    G2 = 10.4, // the upper one's
    LAND = 333, // the landing takes the top ring's outside from here round to its start
    A0 = 103.5; // where round the plan the ramp starts (the landing is south, the lift faces north)
  const hAt = th => Math.round(TOP * (1 - Math.min(th, TURN) / TURN) * 100) / 100;
  // the rounded-square distance from the middle
  const rad = (dx, dy) => (Math.abs(dx) ** 8 + Math.abs(dy) ** 8) ** 0.125;
  // degrees along the perimeter (0 east, 90 south), even per cell along a side
  const per = (dx, dy) => {
    const ax = Math.abs(dx),
      ay = Math.abs(dy);
    if (ax >= ay) return dx > 0 ? (45 * dy) / ax : 180 - (45 * dy) / ax;
    return dy > 0 ? 90 - (45 * dx) / ay : 270 + (45 * dx) / ay;
  };
  const phiOf = (dx, dy) => (((per(dx, dy) - A0) % 360) + 720) % 360;
  // a point of the ramp at th degrees down it, off cells out from its middle (minus: toward the void)
  const at = (th, off = 0) => {
    const a = ((((th % 360) + A0) % 360) + 360) % 360,
      r = R0 - (STEP * th) / 360 + off;
    const u =
      a < 45 || a >= 315
        ? [1, (a < 45 ? a : a - 360) / 45]
        : a < 135
          ? [(90 - a) / 45, 1]
          : a < 225
            ? [-1, (180 - a) / 45]
            : [(a - 270) / 45, -1];
    const s = r / rad(u[0], u[1]);
    return [C + u[0] * s, C + u[1] * s];
  };
  // the way a front at th looks out over its lane (toward the middle, square to its side)
  const faceAt = th => {
    const a = ((((th % 360) + A0) % 360) + 360) % 360;
    return a < 45 || a >= 315 ? Math.PI : a < 135 ? -Math.PI / 2 : a < 225 ? 0 : Math.PI / 2;
  };
  // one plain plate for every wall, so the hall reads as one material (the props builder may give the Well its own set)
  if (!WV.well) WV.well = [WV.berth[0], WV.berth[4]];
  // a housing door that is one storey: the door, then plain plate above it (tile w lit, y dead)
  if (!WTEX.w) WTEX.w = Object.assign(Object.create(WTEX.W), { up: WV.well[0] });
  if (!WTEX.h) WTEX.h = Object.assign(Object.create(WTEX.H), { up: WV.well[0] }); // a lit pane, one storey
  if (!WTEX.y) WTEX.y = Object.assign(Object.create(WTEX.V), { up: WV.well[0] });
  // ---- class every cell ----
  const K = [],
    H = [],
    WT = {},
    fronts = [[], []]; // the front-row cells of ring 0 and ring 1, with where round they are
  const hsh2 = (x, y, s) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (let y = 0; y < N; y++) {
    K.push([]);
    H.push([]);
    for (let x = 0; x < N; x++) {
      const dx = x + 0.5 - C,
        dy = y + 0.5 - C,
        r = rad(dx, dy),
        phi = phiOf(dx, dy),
        base = r - R0 + (STEP * phi) / 360;
      let k = Math.floor((3.5 - base) / STEP),
        c = "#",
        h = 0;
      if (k >= 0) {
        const d = base + STEP * k,
          th = phi + 360 * k,
          real = th <= TURN;
        h = real ? hAt(th) : 0;
        if (d >= -1.5 && d <= 1.5) c = real ? "L" : "P";
        else if (d < -1.5) c = real && th < TURN - 32 ? "R" : real ? "L" : "P";
        else if (th < TURN + 180) {
          if (d <= 2.5) {
            c = "A";
            fronts[k].push({ x, y, th, h });
          } else {
            c = "B";
            WT[x + "," + y] = k > 0 ? hAt(th - 360) : phi >= LAND ? TOP : G1;
          }
        } else c = "P";
      } else {
        // outside the top ring: the landing, or the housing galleries and the rim
        const d0 = base;
        if (phi >= LAND - 6 && phi < LAND && d0 > 4.5)
          h = TOP; // plain wall closing the landing's side
        else if (phi >= LAND) {
          if (d0 <= 4.5) ((c = "R"), (h = TOP));
          else if (r <= 21) ((c = "F"), (h = TOP));
          else h = TOP;
        } else if (d0 <= 4.5) ((c = "R"), (h = G1));
        else if (d0 <= 5.5) ((c = hsh2(x, y, 3) < 0.82 ? "w" : "y"), (h = G1), (WT[x + "," + y] = G2));
        else if (d0 <= 6.5) ((c = "R"), (h = G2));
        else if (d0 <= 7.5) ((c = hsh2(x, y, 4) < 0.8 ? "w" : "y"), (h = G2));
        else h = G2;
      }
      K[y].push(c);
      H[y].push(h);
    }
  }
  // ---- the lift: the car south of the landing, its double door opening north ----
  const car = liftCar({ x: 26, y: 47, face: "N", verb: "go up" });
  for (let y = 46; y <= 51; y++) for (let x = 25; x <= 28; x++) ((K[y][x] = "#"), (H[y][x] = TOP));
  for (const [x, y] of car.rects.flatMap(([x0, y0, x1, y1]) => [
    [x0, y0],
    [x1, y1],
    [x0, y1],
    [x1, y0],
  ]))
    K[y][x] = "F";
  for (const [x, y] of car.doors) K[y][x] = "D";
  const props = [...car.props],
    lamps = [...car.lamps],
    doors = [...car.doors],
    doorTex = { "*": "K" },
    holds = [...car.holds],
    exits = [];
  for (const [x, y] of car.doors) doorTex[x + "," + y] = "L";
  // ---- the fronts: a column pilaster every 4 cells; between them a unit of 3 cells ----
  const GEO = { C, N, at, faceAt, hAt, unit: {} };
  const set = (f, c, top) => ((K[f.y][f.x] = c), top !== undefined && (WT[f.x + "," + f.y] = top));
  const nOf = f => [Math.cos(faceAt(f.th)), Math.sin(faceAt(f.th))];
  // a point at a front cell: depth into the shop (0 is the front's face, minus out on the lane), side along it
  const spot = (f, dep, side = 0) => {
    const n = nOf(f);
    return [f.x + 0.5 + n[0] * (0.5 - dep) - n[1] * side, f.y + 0.5 + n[1] * (0.5 - dep) + n[0] * side];
  };
  const bays = [];
  for (const k of [0, 1]) {
    fronts[k].sort((a, b) => a.th - b.th);
    fronts[k].forEach((f, i) => {
      f.k = k;
      if (i % 4 === 0) {
        // a pilaster up to the ring above, with a small lamp on it (a stretch of them dead)
        set(f, "#", WT[f.x + "," + f.y] || 0);
        delete WT[f.x + "," + f.y];
        const dead = (f.th > 205 && f.th < 245) || (f.th > 590 && f.th < 625);
        if (!dead && f.th > 4) {
          const [lx, ly] = spot(f, -0.12);
          lamps.push({
            x: lx,
            y: ly,
            z: 1.15,
            r: 3.3,
            i: 1.7,
            c: AMBER,
            hang: true,
            cone: false,
            fl: hsh2(f.x, f.y, 7) > 0.9 ? 1 : 0,
          });
        }
      } else {
        set(f, "#", f.h + 1.35); // a plain front, one storey, the retaining wall set back behind it
        if (i % 4 === 2) bays.push({ k, i, f, cells: fronts[k].slice(i - 1, i + 2) });
      }
    });
  }
  const bayAt = th => bays.reduce((b, c) => (Math.abs(c.f.th - th) < Math.abs(b.f.th - th) ? c : b));
  // service doors in every other plain bay
  const used = new Set();
  // a niche: an open cell one deep under a low ceiling, the shop behind its front
  const niche = f => ((K[f.y][f.x] = "F"), delete WT[f.x + "," + f.y]);
  const door = (f, tex, locked = true) => (
    set(f, "D"),
    doors.push([f.x, f.y]),
    (doorTex[f.x + "," + f.y] = tex),
    locked && holds.push([f.x, f.y, 0])
  );
  const prop = (m, f, dep, side, z, turn = 0) => {
    const [x, y] = spot(f, dep, side);
    props.push(z ? [m, x, y, faceAt(f.th) + turn, z] : [m, x, y, faceAt(f.th) + turn]);
  };
  const lamp = (f, dep, z, c, i = 2.2, r = 4, fl = 0) => {
    const [x, y] = spot(f, dep);
    lamps.push({ x, y, z, r, i, c, hang: true, cone: false, fl });
  };
  // each named unit: where it is, how its three cells are built, its sign, its light
  const UNITS = [
    { id: "store", n: "General store", th: 55, sign: "neonS", c: [140, 215, 225], cells: ["shutter", "shelf", "wall"] },
    { id: "hall", n: "Hiring Hall", th: 166, sign: "neonH", c: [255, 176, 96], cells: ["window", "window", "board"] },
    { id: "loan", n: "Loan sharks", th: 250, sign: "neonL", c: [255, 214, 110], cells: ["wall", "grille", "doorX"] },
    { id: "debt", n: "Debt collector", th: 286, sign: "neonD", c: [255, 96, 84], cells: ["doorX", "window", "wall"] },
    { id: "clinic", n: "Clinic", th: 425, sign: "neonM", c: WHITE, cells: ["doorZ", "white", "wall"] },
    { id: "bar", n: "The Dry Cell", th: 556, sign: "neonB", c: AMBER, cells: ["pane", "bar", "pane"] },
  ];
  for (const u of UNITS) {
    const b = bayAt(u.th),
      mid = b.cells[1];
    used.add(b);
    GEO.unit[u.id] = { ...u, fa: faceAt(mid.th), at: (dep, side) => spot(mid, dep, side), th: mid.th, h: mid.h };
    b.cells.forEach((f, j) => {
      const kind = u.cells[j];
      if (kind === "shutter" || kind === "shelf" || kind === "window" || kind === "grille" || kind === "white") {
        niche(f);
        prop("backShelf", f, 0.86, 0, 0, Math.PI);
        if (kind !== "shelf" && kind !== "white") prop("counterShop", f, 0.22, 0);
        if (kind === "shutter") prop("shutter", f, 0.06, 0);
        if (kind === "grille") (prop("shutter", f, 0.05, 0, 0.62), prop("shutter", f, 0.05, 0, 0.0));
        if (kind === "white") prop("bench2", f, 0.62, 0, 0, Math.PI);
        lamp(f, 0.5, 1.0, u.c, kind === "white" ? 2.8 : 2.0, 3.4);
      } else if (kind === "board") prop("noticeBoard", f, -0.03, 0, 0.62);
      else if (kind === "doorX") door(f, "X");
      else if (kind === "doorZ") door(f, "Z");
      else if (kind === "bar") {
        door(f, "B", false); // the way in: an exit, not a locked door
        const [ex, ey] = spot(f, 0.5),
          [ix, iy] = spot(f, -0.7),
          [ox, oy] = spot(f, -1.6);
        exits.push({ x: ex, y: ey, to: "dry-cell", n: "The Dry Cell", in: [ix, iy] });
        GEO.barDoor = { x: ex, y: ey, out: [ox, oy, faceAt(f.th)] };
      } else if (kind === "pane") set(f, "h");
      if (u.id === "bar") WT[f.x + "," + f.y] = 1.75;
    });
    // the sign over the middle, the key light in front
    prop(u.id === "bar" ? "signBox" : u.sign, mid, -0.04, 0, u.id === "bar" ? 1.3 : 1.15);
    lamp(mid, -0.7, 1.2, u.c, u.id === "bar" ? 3.2 : 2.4, u.id === "bar" ? 6 : 4.4);
  }
  // the Dry Cell: its neon twice more along its front, a warm pool on the plaza before it
  const bar = GEO.unit.bar;
  for (const s of [-1.6, 1.6]) {
    const [x, y] = bar.at(-0.04, s);
    props.push(["neonB", x, y, bar.fa, 0.2]);
  }
  // and high on its wall a marquee, seen from the lift across the void
  for (const s of [-0.9, 0, 0.9]) {
    const [x, y] = bar.at(0.93, s);
    props.push([s ? "signBox" : "neonB", x, y, bar.fa, 2.9]);
  }
  {
    const [x, y] = bar.at(-0.3, 0);
    lamps.push({ x, y, z: 2.9, r: 5, i: 2.4, c: [255, 120, 70], hang: true, cone: false });
  }
  // plain bays: a service door in every other one, a dead one now and then
  bays.forEach((b, j) => {
    if (used.has(b) || b.f.th < 6 || j % 2) return;
    door(b.cells[1], "K");
  });
  // ---- stalls along the inner ring's last stretch, like a market lane: a stall on the outer lane, a sign on the front ----
  const STALLS = [446, 456, 494, 503, 512, 521];
  GEO.stalls = [];
  for (const th of STALLS) {
    const [x, y] = at(th, 1.05),
      fa = faceAt(th);
    props.push(["stall", x, y, fa]);
    const [sx, sy] = at(th, 1.47);
    props.push(["signBox", sx, sy, fa, 1.08]);
    const [lx, ly] = at(th, 0.6);
    lamps.push({ x: lx, y: ly, z: 1.0, r: 2.8, i: 1.6, c: th % 2 ? [255, 150, 80] : [120, 220, 230], hang: true, cone: false });
    GEO.stalls.push({ th, x, y, fa });
  }
  // ---- the plaza: a drain grate in the middle with benches round it, dead planters, puddles, the lamp ring above ----
  const PZ = [C + 1.5, C - 1.5]; // the plaza's middle: the open ground inside the inner ring
  GEO.plaza = PZ;
  props.push(["drainGrate", PZ[0], PZ[1], 0]);
  const benches = [
    [0, -1.8, Math.PI / 2],
    [0, 1.8, -Math.PI / 2],
    [-1.8, 0, 0],
    [1.8, 0, Math.PI],
  ];
  GEO.benches = benches.map(([dx, dy, fa]) => [PZ[0] + dx, PZ[1] + dy, fa]);
  for (const [x, y, fa] of GEO.benches) props.push(["bench2", x, y, fa + Math.PI]);
  props.push(["planterDead", PZ[0] - 2.4, PZ[1] - 2.4, 0], ["planterDead", PZ[0] + 2.4, PZ[1] + 2.4, 0.6]);
  for (const [dx, dy, a] of [
    [-3.4, 1.2, 0.3],
    [2.6, -3.1, 1.2],
    [3.6, 2.2, 0.1],
    [-1.2, 3.5, 2],
  ])
    props.push(["puddle", PZ[0] + dx, PZ[1] + dy, a]);
  props.push(["lampRing", PZ[0], PZ[1], 0, 11.2]);
  for (let j = 0; j < 6; j++) {
    const a = (j / 6) * Math.PI * 2;
    lamps.push({
      x: PZ[0] + 2.4 * Math.cos(a),
      y: PZ[1] + 2.4 * Math.sin(a),
      z: 11.2,
      r: 10,
      i: j === 4 ? 0 : 2.0,
      c: [255, 205, 150],
      hang: true,
      cone: false,
    });
  }
  lamps.push({ x: PZ[0], y: PZ[1], z: 5, r: 15, i: 0.9, c: COLD, hang: true, cone: false }); // cold fill down the void
  // plaza stalls by the Dry Cell, crates where a stall keeps its stock
  for (const [th, off] of [
    [600, 0.6],
    [622, 0.6],
  ]) {
    const [x, y] = at(th, off);
    props.push(["stall", x, y, faceAt(th)]);
    lamps.push({ x, y, z: 1.0, r: 3, i: 1.6, c: [255, 150, 80], hang: true, cone: false });
  }
  props.push(["crateStack", ...at(630, 1.1), 0.2], ["crateStack", ...at(436, 1.1), 0.1]);
  // ---- decay: a stopped escalator down from the inner ring, taped off; a bin and rubbish by it; a dead lamp stretch above ----
  props.push(
    ["barrier", ...at(470, -1.0), faceAt(470) + Math.PI / 2],
    ["scrap", ...at(468, -3.3), 1],
    ["binS", ...at(474, 1.2), 0],
  );
  for (let s = 1; s <= 3; s++) {
    const [x, y] = at(470, -1.5 - s).map(Math.floor);
    if (K[y][x] === "P") ((K[y][x] = "R"), (H[y][x] = Math.max(0, hAt(470) - s * 0.35)));
  }
  // ---- the housing galleries: a warm lamp every few doors, a few dead or flickering ----
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      if (K[y][x] !== "R" || (H[y][x] !== G1 && H[y][x] !== G2)) continue;
      const v = hsh2(x, y, 11);
      if (v < 0.17)
        lamps.push({ x: x + 0.5, y: y + 0.5, z: 0.75, r: 2.6, i: 1.5, c: AMBER, hang: true, cone: false, fl: v < 0.03 ? 1 : 0 });
    }
  // the landing: two lamps over it, the lift's front lit
  lamps.push(
    { x: 27, y: 45.4, z: 1.6, r: 5, i: 2.2, c: AMBER, hang: true, cone: false },
    { x: 22.5, y: 43.5, z: 1.4, r: 4, i: 1.4, c: AMBER, hang: true, cone: false, fl: 1 },
  );
  // ---- build the level's lists ----
  const rects = [],
    tiles = { R: [], h: [], w: [], y: [], L: car.tiles ? car.tiles.L : [] },
    floorh = [],
    wtop = {};
  for (let y = 0; y < N; y++) {
    let x0 = -1;
    for (let x = 0; x <= N; x++) {
      const c = x < N ? K[y][x] : "#",
        open = c === "L" || c === "P" || c === "F";
      if (open && x0 < 0) x0 = x;
      if (!open && x0 >= 0) (rects.push([x0, y, x - 1, y]), (x0 = -1));
      if (x < N && tiles[c] && c !== "L") tiles[c].push([x, y]);
    }
    floorh.push(H[y]);
  }
  for (const k in WT) if (WT[k]) wtop[k] = WT[k];
  for (const k of car.tiles ? car.tiles.L : []) delete wtop[k[0] + "," + k[1]];
  const lights = [...(car.lights || [])];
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
    low: 0.34, // the parapet and counters: about 0.75 m, so at the rail you see down into the void
    props,
    lamps,
    lights,
    floorh,
    wtop,
    setups: [{ name: "The Well", foes: [] }],
    spawn: car.lift.arrive,
    walls: "well",
    ceil: 14,
    ceils: [[C - 7, C - 8, C + 9, C + 6, 16]], // the dome rises over the void
    air: { fog: 0.08, dens: 0.12, fc: [18, 24, 36], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 0.95,
    gain: 4.4,
    warm: 0.8,
    warmHue: [1.4, 0.95, 0.55], // lit surfaces take hot amber (255, 168, 92), the deep shadow stays blue
    seed: 4242,
    dress: 0,
    dust: 90,
    life: "well",
    fx: [
      { k: "steam", x: at(300, 1.4)[0], y: at(300, 1.4)[1], z: 0.3, dir: [-1, 0, 0.5], rate: 40, speed: 0.8, haze: 0.7 },
      {
        k: "sparks",
        ...Object.fromEntries(["x", "y"].map((a, i) => [a, at(214, 1.45)[i]])),
        z: 1.2,
        dir: [-1, 0, 0.6],
        every: [1.4, 3.6],
        n: 4,
      },
      { k: "drip", x: at(612, 0)[0], y: at(612, 0)[1], z: 0.9, every: [1.4, 2.2] },
    ],
    // the lift: the car from content/lift-car.js; arriving, your eye drifts down across the void to the Dry Cell's neon
    lift: { ...car.lift, look: [0.1, -16], to: "berth-row" },
    exits,
    // where you stand coming back out of the bar (before its door, facing the plaza)
    arrive: GEO.barDoor.out,
    intro: { goal: { x: GEO.barDoor.x, y: GEO.barDoor.y } },
  });
  globalThis.WELL_GEO = GEO;
})();

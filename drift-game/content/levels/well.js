// ===== Level: the Well, the main hall of the Holdfast =====
// A huge round hall (46 cells across) with a very high ceiling. The rim wall rises in tiers of cell doors with a small warm
// lamp by each (a few dead). A walkway three cells wide spirals inward in plan from the lift door at the rim, one and a
// quarter turns, a waist-high steel parapet on both sides (tile R: you see over it), down to a round floor in the middle with
// the door of the Dry Cell. Along the way, in order: the Hiring Hall, a general shop, the loan sharks, the debt collector and a
// sketchy med clinic, each a small block built on the walkway with its sign in the made-up neon script. The open ones have a
// counter (tile Q) and a shallow room; the debt collector's and the clinic's doors are real sliding doors.
// The space between the turns is open floor you cannot walk on (`nowalk`): a shaft. `floorh` is the height of every cell (the
// walkway falls 1.25 cells a turn; the renderer draws floors at these heights, see drawWalls in js/13-walk.js).
// The geometry is worked out here and shared as WELL_GEO, so the people in content/life/well.js stand where the shops are.
(() => {
  const AMBER = [255, 168, 92],
    COLD = [110, 140, 190],
    N = 50, // cells across the map
    C = 24.5, // the hall's centre (a cell's middle)
    RIM = 19.8, // open floor reaches this far from the centre
    TURN = 450, // degrees the walkway turns: a turn and a quarter
    LANE = 1.6, // half the walkway's width
    D2R = Math.PI / 180;
  const radius = deg => 18 - (2 * deg) / 90; // the walkway's middle: 18 cells out at the lift, 8 at the middle floor
  const at = (deg, off = 0) => {
    // a point of the walkway at deg, off cells out from its middle
    const a = deg * D2R,
      r = radius(deg) + off;
    return [C + r * Math.cos(a), C + r * Math.sin(a)];
  };
  const mid = [];
  for (let g = 0; g <= TURN; g += 0.5) mid.push([...at(g), g]);
  // ---- classify every cell: wall (#), drop (v), walkway (L), parapet (P), middle floor (F) ----
  const cls = [];
  for (let y = 0; y < N; y++) {
    cls.push([]);
    for (let x = 0; x < N; x++) {
      const px = x + 0.5,
        py = y + 0.5,
        r = Math.hypot(px - C, py - C);
      let d = 99,
        g = 0;
      for (const m of mid) {
        const e = Math.hypot(px - m[0], py - m[1]);
        if (e < d) ((d = e), (g = m[2]));
      }
      let k = "#";
      if (r <= RIM) {
        k = "v";
        if (d <= LANE) k = "L";
        else if (d <= LANE + 1 && g < 440) k = "P";
        if (r <= 7.2) k = "F";
        if (r <= 3.4) k = "#"; // the Dry Cell's round front
      }
      cls[y].push(k);
    }
  }
  const lane = (x, y) => cls[y] && cls[y][x] === "L";
  // ---- the shops: a block 7 wide and 4 deep standing where the parapet was: a front row (counter or door), two rows of room,
  // a back wall. `o` points from the walkway into the block; `shift` slides it along the walkway ----
  const SHOPS = [
    { id: "hall", n: "Hiring Hall", deg: 90, o: [0, 1], shift: 0, door: false, sign: "neonH", lc: [255, 176, 96], fl: 0 },
    { id: "shop", n: "General shop", deg: 180, o: [-1, 0], shift: 0, door: false, sign: "neonS", lc: [130, 215, 225], fl: 1 },
    { id: "loan", n: "Loan sharks", deg: 270, o: [0, -1], shift: 0, door: false, sign: "neonL", lc: [255, 214, 110], fl: 0 },
    { id: "debt", n: "Debt collector", deg: 320, o: [1, 0], shift: 0, door: true, sign: "neonD", lc: [255, 96, 84], fl: 0 },
    { id: "clinic", n: "Clinic", deg: 450, o: [0, 1], shift: -3, door: true, sign: "neonM", lc: [130, 255, 170], fl: 1 },
  ];
  const shopH = {}; // the floor height of each cell of a shop: the walkway's, where its front stands
  const props = [],
    lamps = [],
    doors = [],
    doorTex = {},
    counters = [],
    GEO = { C, N, at, shop: {} };
  for (const s of SHOPS) {
    const [ox, oy] = s.o,
      lv = [-oy, ox],
      p = at(s.deg);
    let cx = Math.floor(p[0]) + lv[0] * s.shift,
      cy = Math.floor(p[1]) + lv[1] * s.shift;
    while (lane(cx, cy)) ((cx += ox), (cy += oy)); // the first cell past the walkway: the front row
    const cell = (d, l) => [cx + ox * d + lv[0] * l, cy + oy * d + lv[1] * l];
    const world = (d, l) => [cx + 0.5 + ox * d + lv[0] * l, cy + 0.5 + oy * d + lv[1] * l];
    const fa = Math.atan2(-oy, -ox); // facing back toward the walkway
    for (let d = 0; d <= 3; d++)
      for (let l = -3; l <= 3; l++) {
        const [x, y] = cell(d, l);
        let k = "#";
        if ((d === 1 || d === 2) && Math.abs(l) <= 2) k = "I";
        else if (d === 0 && Math.abs(l) <= 1) k = s.door ? (l === 0 ? "D" : "#") : "Q";
        cls[y][x] = k;
        shopH[x + "," + y] = Math.round(1.25 * ((TURN - s.deg) / 360) * 100) / 100;
        if (k === "D") (doors.push([x, y]), (doorTex[x + "," + y] = s.id === "clinic" ? "Z" : "X"));
        if (k === "Q") counters.push([x, y]);
      }
    GEO.shop[s.id] = { ...s, world, fa, o: s.o, front: [cx, cy] };
    // the room: its lamp, its sign, its stock
    lamps.push({ x: world(1.2, 0)[0], y: world(1.2, 0)[1], z: 0.85, r: 4.6, i: 2.3, c: s.lc, hang: true, cone: false, fl: s.fl });
    lamps.push({ x: world(-1, 0)[0], y: world(-1, 0)[1], z: 1.0, r: 3.4, i: 1.3, c: s.lc, hang: true, cone: false });
    if (!s.door) {
      const [sx, sy] = world(2.42, 0);
      props.push([s.sign, sx, sy, fa]);
    } else {
      for (const l of [2.5]) {
        const [sx, sy] = world(-0.44, l);
        props.push([s.sign, sx, sy, fa]);
      }
    }
  }
  // stock behind the counters, props by shop: [model, depth, lateral, turn]
  const STOCK = {
    hall: [
      ["shelf", 2.15, -1.5, 0],
      ["shelf", 2.15, 1.5, 0],
      ["console", 1.2, 1.7, 0.5],
      ["stool", 0.9, -1.1, 0],
      ["crate", 1.7, -1.7, 0.3],
    ],
    shop: [
      ["shelf", 2.15, -1.5, 0],
      ["shelf", 2.15, 0, 0],
      ["shelf", 2.15, 1.5, 0],
      ["crateM", 1.2, 1.7, 0.4],
      ["barrel", 1.4, -1.8, 0],
      ["stool", 0.9, 0.9, 0],
    ],
    loan: [
      ["chest", 2.0, -1.6, 0],
      ["console", 1.8, 1.0, 0],
      ["stool", 0.9, 0, 0],
      ["lockers", 2.15, 1.7, 0],
      ["scrap", 1.4, -0.4, 1],
    ],
    debt: [
      ["console", 1.9, -1.2, 0],
      ["lockers", 2.15, 1.6, 0],
      ["chest", 1.2, -1.7, 0.3],
      ["stool", 1.3, 0.2, 0],
    ],
    clinic: [
      ["medpod", 1.8, -1.2, 0],
      ["shelf", 2.15, 1.4, 0],
      ["tanks", 2.0, 0.3, 0],
      ["bucket", 1.2, 1.7, 0],
      ["stool", 1.2, -0.2, 0],
    ],
  };
  for (const [id, list] of Object.entries(STOCK)) {
    const g = GEO.shop[id];
    for (const [m, d, l, t] of list) {
      const [x, y] = g.world(d, l);
      props.push([m, x, y, g.fa + t]);
    }
  }
  // ---- the middle: the Dry Cell's door in the round front, facing the walkway's end; a vestibule behind it ----
  cls[27][24] = "D";
  doors.push([24, 27]);
  doorTex["24,27"] = "B";
  cls[26][24] = "I";
  cls[25][24] = "I";
  shopH["24,27"] = shopH["24,26"] = shopH["24,25"] = 0;
  props.push(["neonB", 24.5, 27.96, Math.PI / 2]);
  // the same neon on the round front's other faces, so the bottom of the hall shines from wherever you look down
  props.push(["neonB", 28.03, 24.5, 0], ["neonB", 20.97, 24.5, Math.PI], ["neonB", 24.5, 21.03, -Math.PI / 2]);
  lamps.push(
    { x: 24.5, y: 28.6, z: 0.9, r: 5.2, i: 1.7, c: AMBER, hang: true, cone: false, fl: 0 },
    { x: 24.5, y: 29.6, z: 1.3, r: 3.2, i: 0.8, c: [255, 190, 120], hang: true, cone: false },
    { x: 24.5, y: 24.5, z: 1.2, r: 6, i: 0.4, c: COLD, hang: true, cone: false },
  );
  // ---- the lift: a wide goods car (x 45..47, y 22..26) whose five doors (x 44, y 22..26) open on a landing, a broad balcony at the
  // top of the spiral (x 37..43, y 22..27) looking out over the hall; the panel is on the back wall ----
  const LIFT_Y = [22, 23, 24, 25, 26];
  const liftWalls = [
    [44, 21],
    [44, 27],
    ...[45, 46, 47, 48].flatMap(x => [
      [x, 21],
      [x, 27],
    ]),
    ...[22, 23, 25, 26].map(y => [48, y]),
  ];
  for (const x of [45, 46, 47]) {
    props.push(["rail", x + 0.5, 21.12, Math.PI, 0.42], ["rail", x + 0.5, 27.0, 0, 0.42]);
    props.push(["strip", x + 0.5, 22.1, 0, 0.82], ["strip", x + 0.5, 26.9, Math.PI, 0.82]);
  }
  const lights = [{ k: "pulse", x: 46.5, y: 24.5, r: 4, i: 1.6, c: [255, 190, 110], hz: 1.5, live: false }];
  lamps.push({ x: 46.5, y: 24.5, r: 3.4, i: 0.95, c: AMBER, z: 0.9, hang: true, cone: false });
  // the landing: open floor level with the car, a parapet round its outer edge joining the walkway's
  const LAND = [37, 22, 43, 27];
  for (let y = LAND[1] - 1; y <= LAND[3] + 1; y++)
    for (let x = LAND[0] - 1; x <= LAND[2]; x++) {
      const inside = x >= LAND[0] && y >= LAND[1] && y <= LAND[3];
      if (inside) cls[y][x] = "L";
      else if (y <= LAND[3] || x < 40) cls[y][x] = "P"; // the walkway's own cells stay below the landing
    }
  lamps.push(
    { x: 41, y: 22.4, z: 1.3, r: 5, i: 2.2, c: AMBER, hang: true, cone: false },
    { x: 41, y: 27.0, z: 1.3, r: 5, i: 2.2, c: AMBER, hang: true, cone: false, fl: 1 },
  );
  // ---- the rim: tiers of cell doors with lamps (W lit, V dead), plain plate between ----
  const hsh2 = (x, y, s) => {
    const v = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453;
    return v - Math.floor(v);
  };
  for (const y of LIFT_Y) cls[y][44] = "D";
  for (const [x, y] of liftWalls) cls[y][x] = "X"; // not rim doors
  const tiles = { W: [], V: [], R: [], Q: counters, L: liftWalls, P: [[48, 24]] };
  const rects = [];
  const nowalk = [];
  const floorh = [];
  for (let y = 0; y < N; y++) {
    let x0 = -1;
    const row = [];
    for (let x = 0; x <= N; x++) {
      const k = x < N ? cls[y][x] : "#",
        open = k !== "#" && k !== "D" && k !== "Q" && k !== "X";
      if (open && x0 < 0) x0 = x;
      if (!open && x0 >= 0) (rects.push([x0, y, x - 1, y]), (x0 = -1));
      if (x >= N) break;
      if (k === "P") tiles.R.push([x, y]);
      if (k === "v") nowalk.push([x, y]);
      if (k === "#") {
        // a rim wall cell next to open floor gets a cell door
        let near = false;
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++)
            if (cls[y + dy] && cls[y + dy][x + dx] && "vLPF".includes(cls[y + dy][x + dx])) near = true;
        if (near && Math.hypot(x + 0.5 - C, y + 0.5 - C) > RIM) {
          const h = hsh2(x, y, 5);
          if (h < 0.7) tiles.W.push([x, y]);
          else if (h < 0.8) tiles.V.push([x, y]);
        }
      }
      // the walkway falls 1.25 cells a turn, from the lift to nothing in the middle. Every cell that is floor, shop, counter or
      // door takes the height of the walkway nearest to it; the drop between the turns is a shaft, 1.9 cells under the walkway
      // that would be at its radius (halves, so its steps are few); the middle floor and the walls are 0
      let h = 0;
      if (shopH[x + "," + y] !== undefined) h = shopH[x + "," + y];
      else if ("LIPQD".includes(k)) {
        let g = 0,
          best = 99;
        for (const m of mid) {
          const e = Math.hypot(x + 0.5 - m[0], y + 0.5 - m[1]);
          if (e < best) ((best = e), (g = m[2]));
        }
        h = Math.round(1.25 * ((TURN - g) / 360) * 100) / 100;
      } else if (k === "v") {
        const r = Math.hypot(x + 0.5 - C, y + 0.5 - C);
        h = Math.round(((1.25 * (TURN - 45 * (18 - r))) / 360 - 1.9) * 2) / 2;
      }
      if ((k === "#" || k === "X") && Math.hypot(x + 0.5 - C, y + 0.5 - C) > RIM) {
        // the rim wall stands on the first turn's level, so its lamps and doors sit right
        const g = (Math.atan2(y + 0.5 - C, x + 0.5 - C) / D2R + 360) % 360;
        h = Math.round(1.25 * ((TURN - g) / 360) * 100) / 100;
      }
      if ((x >= 44 && Math.abs(y - 24) <= 3) || (x >= LAND[0] - 1 && x <= LAND[2] && y >= LAND[1] - 1 && y <= LAND[3] + 1))
        h = Math.round(1.25 * (TURN / 360) * 100) / 100; // the lift car and its doorway stand level with the lane's start
      row.push(h);
    }
    floorh.push(row);
  }
  rects.push([45, 22, 47, 26], [24, 25, 24, 26]); // the lift car, the vestibule behind the Dry Cell's door
  for (const y of LIFT_Y) (doors.push([44, y]), (doorTex["44," + y] = "L"));
  doorTex["*"] = "K";
  // the lift door and the lift floor
  // ---- decay and light ----
  // the rim: a small lamp by every few cell doors (hot amber pools on the tiers), a stretch of them dead, a few flickering
  for (let deg = 8; deg < 360; deg += 7) {
    const a = deg * D2R,
      h = hsh2(deg, 1, 9);
    if (h < 0.15) continue; // a dead stretch
    lamps.push({
      x: C + 19.2 * Math.cos(a),
      y: C + 19.2 * Math.sin(a),
      z: 0.6,
      r: 6.2,
      i: 3.0,
      c: AMBER,
      hang: true,
      cone: false,
      fl: h > 0.84 ? 1 : 0,
    });
  }
  // along the walkway: hanging lamps on both edges in turn, hot pools on the lane, every seventh dead, every fifth flickering
  for (let deg = 12, n = 0; deg < TURN - 8; deg += 14, n++) {
    if (n % 7 === 4) continue;
    const [x, y] = at(deg, n % 2 ? 1.0 : -1.0);
    lamps.push({
      x,
      y,
      z: 1.3,
      r: 5.4,
      i: 2.5 + hsh2(deg, 2, 3) * 0.7,
      c: AMBER,
      hang: true,
      cone: false,
      fl: n % 5 === 2 ? 1 : 0,
    });
  }
  // the floor at the bottom: a ring of lamps round the Dry Cell's front and a hot pool at its door, the brightest place in the hall
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 6.283 + 0.3;
    lamps.push({
      x: C + 5.4 * Math.cos(a),
      y: C + 5.4 * Math.sin(a),
      z: 1.2,
      r: 5.2,
      i: 2.2,
      c: AMBER,
      hang: true,
      cone: false,
      fl: k === 3 ? 1 : 0,
    });
  }
  lamps.push({ x: 24.5, y: 30.4, z: 1.2, r: 7, i: 3.4, c: [255, 190, 110], hang: true, cone: false });
  // braziers and rubbish along the edges of the walkway
  for (const [deg, off, m, t] of [
    [40, -2.2, "brazier", 0],
    [130, 2.3, "barrel", 0],
    [160, -2.1, "crate", 0.4],
    [210, 2.2, "scrap", 1],
    [225, -2.2, "barrel", 0],
    [300, 2.3, "crate", 0.2],
    [330, -2.2, "brazier", 0],
    [380, 2.2, "scrap", 0.6],
    [405, 2.2, "crate", 0.3],
    [60, 2.2, "scrap", 2],
    [250, -2.3, "bucket", 0],
  ]) {
    const [x, y] = at(deg, off);
    props.push([m, x, y, t]);
    if (m === "brazier") lamps.push({ x, y, z: 0.5, r: 4, i: 2.2, c: [255, 150, 70], hang: true, cone: false, fl: 1 });
  }
  // the lift's front is a low lintel (the view goes on above it): the posts and the wall over each door stop at 2.9
  const wtop = {};
  for (const y of [21, 22, 23, 24, 25, 26, 27]) wtop["44," + y] = 2.9;
  // the Dry Cell is a squat round building in the middle, not a tower: its walls stop at 4, the hall goes on above it
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) if (cls[y][x] === "#" && Math.hypot(x + 0.5 - C, y + 0.5 - C) < 6) wtop[x + "," + y] = 4;
  addLevel({
    id: "well",
    name: "The Well",
    w: N,
    h: N,
    rects,
    doors,
    tiles,
    doorTex,
    nowalk,
    low: 0.36, // waist high (you are 0.6 tall to the eye), so from beside it you look down over it
    props,
    lamps,
    lights,
    floorh,
    wtop,
    setups: [{ name: "The Well", foes: [] }],
    spawn: [46.5, 24.5, Math.PI],
    walls: "berth",
    ceil: 11,
    air: { fog: 0.1, dens: 0.14, fc: [22, 28, 40], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 1.1,
    gain: 4.4,
    warm: 0.8,
    warmHue: [1.4, 0.95, 0.55], // lit surfaces take hot amber (255, 168, 92), the deep shadow stays blue
    seed: 4242,
    dress: 0,
    dust: 90,
    life: "well",
    fx: [
      { k: "steam", x: at(200, 2.4)[0], y: at(200, 2.4)[1], z: 0.3, dir: [0, -1, 0.5], rate: 50, speed: 0.9, haze: 0.8 },
      { k: "steam", x: at(335, -2.4)[0], y: at(335, -2.4)[1], z: 0.3, dir: [0, 1, 0.5], rate: 40, speed: 0.8, haze: 0.7 },
      {
        k: "sparks",
        x: GEO.shop.loan.world(-0.5, 2.6)[0],
        y: GEO.shop.loan.world(-0.5, 2.6)[1],
        z: 0.7,
        dir: [0, 1, 0.6],
        every: [1.4, 3.6],
        n: 4,
      },
      { k: "drip", x: at(250, -2.3)[0], y: at(250, -2.3)[1], z: 0.9, every: [1.4, 2.2] },
    ],
    // the lift: where its door and panel are, where you stand arriving (facing out), where the next ride goes, which of the level's
    // `lights` (indexes) are the passing lamps
    lift: {
      door: [44, 24],
      doors: LIFT_Y.map(y => [44, y]),
      at: [46.5, 24.5],
      panel: [47.7, 24.5],
      arrive: [46.5, 24.5, Math.PI + 0.12],
      look: [-0.62, -14],
      to: "berth-row",
      lights: [0],
    },
    // doors to other levels: E on the door (or walking into it) fades out and loads `to`, where `arrive` (else `spawn`) says
    exits: [{ x: 24.5, y: 27.5, to: "dry-cell", n: "The Dry Cell", in: [24.5, 26.2] }],
    // where you stand coming back out of the bar (the Dry Cell's door, facing the walkway)
    arrive: [24.5, 29.1, Math.PI / 2],
    intro: { goal: { x: 24.5, y: 27.6 } },
  });
  globalThis.WELL_GEO = GEO;
})();

// ===== the training deck: one hand-made deck to test moving, stealth and guards in =====
// West: a bare room with the console you start next to. Two ways east: a short hall through the north door, or the long
// narrow corridor through the south door. East: a hall with pillars, crates and a low wall to hide behind.
// North-east: the gallery, dark aisles of tall racks swept by a searchlight on a gantry. South: the yard, a wide floor
// of pillars and crates whose lamps black out and stutter back on in turn. Red alarm beacons flash once the alarm is up,
// and every guard carries a torch. The console cycles the guard setups (one to eight guards) and puts everything back.
const ROOM_W = 46,
  ROOM_H = 32;
const ROOM_RECTS = [
  [1, 1, 8, 9], // west room
  [10, 4, 12, 6], // north hall
  [13, 1, 28, 16], // east hall
  [4, 11, 4, 13], // south corridor, down
  [4, 14, 12, 14], // south corridor, east
  [30, 1, 44, 10], // the gallery
  [43, 11, 43, 17], // gallery to yard
  [13, 18, 44, 30], // the yard
  [20, 17, 20, 17], // hall to yard (door)
  [26, 17, 27, 17], // hall to yard (open)
  [8, 15, 8, 24], // south corridor on down to the yard
  [9, 24, 12, 24],
  [1, 16, 6, 30], // the market (friendly people, 13j-people)
];
const ROOM_DOORS = [
  [9, 5],
  [4, 10],
  [29, 5],
  [43, 11],
  [20, 17],
  [7, 20], // the market door, off the south corridor
];
// pillars stand as solid cells
const ROOM_PILLARS = [
  [17, 4],
  [17, 11],
  [23, 4],
  [23, 11],
  [6, 4],
  [18, 21],
  [18, 27],
  [24, 21],
  [24, 27],
  [30, 21],
  [30, 27],
  [36, 21],
  [36, 27],
];
// cover: crates (waist high), stacks and racks (head high) and barrels; [model, x, y, facing]
const ROOM_PROPS = [
  ["console", 1.35, 7.5, 0],
  ["console", 27.6, 1.35, PI / 2], // work consoles the guards use
  ["console", 43.6, 1.35, PI / 2],
  ["console", 13.35, 20.5, 0],
  ["crate", 15.5, 7.5, 0],
  ["crate", 16.3, 7.5, 0],
  ["stack", 20.5, 2.2, 0],
  ["crate", 20.5, 13.6, 0],
  ["crate", 21.3, 13.6, 0],
  ["barrel", 26.5, 8.2, 0],
  ["barrel", 26.9, 8.8, 0],
  ["crateM", 20, 8.5, 0],
  ["stack", 25.5, 14.6, 0],
  ["crate", 3, 3, 0],
  // the yard
  ["crate", 15.5, 23.5, 0],
  ["crate", 16.3, 23.5, 0],
  ["stack", 21, 19.2, 0],
  ["crate", 21.5, 25.5, 0],
  ["barrel", 27, 23.6, 0],
  ["barrel", 27.4, 24.2, 0],
  ["crateM", 33, 24, 0],
  ["crate", 33, 19.5, 0],
  ["crate", 33.8, 19.5, 0],
  ["stack", 39.5, 25, 0],
  ["crate", 41, 21.5, 0],
  ["crate", 41, 29, 0],
  ["crate", 27, 29.2, 0],
  ["barrel", 14, 29.3, 0],
  // the market: a stall with shelves behind it, crates of stock, a vending machine, benches and a table
  ["counter", 3.05, 18.55, 0],
  ["counter", 3.95, 18.55, 0],
  ["shelf", 2.2, 16.35, PI / 2],
  ["shelf", 4.8, 16.35, PI / 2],
  ["crate", 6.25, 17.3, 0],
  ["crateM", 6.25, 18.2, 0],
  ["vending", 6.45, 23.2, PI],
  ["bench", 1.4, 25.6, 0],
  ["bench", 1.4, 27.6, 0],
  ["table", 4.2, 26.6, 0],
  ["planter", 6.3, 29.4, 0],
  ["planter", 1.6, 29.5, 0],
];
// the gallery's racks: two rows of head-high stacks with gaps, making three long aisles
for (const y of [3.4, 7.6]) for (let x = 31.5; x < 44; x += 0.9) if ((x | 0) % 4 !== 3) ROOM_PROPS.push(["stack", x, y, 0]);
// baked lamps: tight, bright pools with real darkness between them. c is the colour of the glow you see
const COLD = [150, 190, 255],
  WARM = [255, 190, 120];
const ROOM_LAMPS = [
  { x: 4.5, y: 5, r: 4, i: 0.85, c: WARM },
  { x: 11.5, y: 5, r: 2.5, i: 0.35, c: WARM },
  { x: 16, y: 4, r: 4.5, i: 0.95, c: COLD },
  { x: 25, y: 4, r: 4, i: 0.9, c: COLD },
  { x: 16, y: 13, r: 4, i: 0.75, c: WARM },
  { x: 25, y: 12.5, r: 3.5, i: 0.45, fl: 1, c: WARM },
  { x: 8, y: 14.5, r: 3, i: 0.3, c: WARM },
  { x: 43.5, y: 9.5, r: 2.5, i: 0.4, fl: 1, c: WARM },
  { x: 43.5, y: 19, r: 3, i: 0.35, fl: 1, c: WARM },
  // the market is lived in: warm light over the stall and the benches
  { x: 3.5, y: 18.2, r: 4, i: 0.95, c: WARM },
  { x: 3, y: 26.5, r: 4, i: 0.8, c: WARM },
  { x: 5.5, y: 22.5, r: 3, i: 0.45, c: COLD },
];
// lights that move or change (13e-lights): the gallery searchlight, the yard's power cycle, the alarm beacons
const ROOM_DLIGHTS = [
  { k: "sweep", a: [31, 5.5], b: [44, 5.5], sp: 0.45, r: 3.2, i: 1.1, c: COLD },
  { k: "cycle", x: 16.5, y: 24.5, r: 5, i: 0.95, on: 7, off: 4, ph: 0, c: WARM },
  { k: "cycle", x: 27.5, y: 21.5, r: 5, i: 0.95, on: 6, off: 5, ph: 3, c: WARM },
  { k: "cycle", x: 38.5, y: 24.5, r: 5, i: 0.95, on: 8, off: 3, ph: 6, c: WARM },
  { k: "alarm", x: 27.5, y: 1.5, r: 3, i: 0.6, ph: 0, c: [255, 60, 50] },
  { k: "alarm", x: 13.5, y: 29.5, r: 3, i: 0.6, ph: 1.5, c: [255, 60, 50] },
  { k: "alarm", x: 43.5, y: 29.5, r: 3, i: 0.6, ph: 3, c: [255, 60, 50] },
  { k: "alarm", x: 30.5, y: 9.5, r: 3, i: 0.6, ph: 4.5, c: [255, 60, 50] },
];
// where guards work (13f-duty): the spot they stand on, the way they face, what they do there and for how long
const WORK = {
  hallConsole: { x: 27.6, y: 2.25, fa: -PI / 2, kind: "console", t: [8, 12] },
  hallWatch: { x: 18.6, y: 15.3, fa: -PI / 2, kind: "watch", t: [8, 12] },
  crates: { x: 21, y: 12.8, fa: PI / 2, kind: "inspect", t: [5, 8] },
  barrels: { x: 25.7, y: 8.5, fa: 0, kind: "rest", t: [9, 13] },
  corner: { x: 27.5, y: 15.5, fa: -2.4, kind: "watch", t: [12, 16] },
  galConsole: { x: 43.6, y: 2.25, fa: -PI / 2, kind: "console", t: [8, 12] },
  galWatch: { x: 31, y: 9.4, fa: -0.3, kind: "watch", t: [8, 12] },
  galEnd: { x: 43.5, y: 9.3, fa: PI, kind: "watch", t: [10, 14] },
  yardConsole: { x: 14.2, y: 20.5, fa: PI, kind: "console", t: [8, 12] },
  yardRest: { x: 40, y: 28.4, fa: PI, kind: "rest", t: [10, 14] },
  yardWatch: { x: 27.5, y: 19.6, fa: PI / 2, kind: "watch", t: [8, 12] },
};
// pairs of spots where two guards meet and talk, facing each other
const TALKS = {
  hall: [
    { x: 22.1, y: 6.8, fa: 0 },
    { x: 23.1, y: 6.8, fa: PI },
  ],
  yard: [
    { x: 32.5, y: 26.2, fa: 0 },
    { x: 33.5, y: 26.2, fa: PI },
  ],
};
// the guards, by name. duties: their loop of tasks; patrol: a plain route (Vel in the one-guard setup); heavy: armoured
const VEL = {
    name: "Vel",
    x: 21.5,
    y: 6,
    fa: PI / 2,
    duties: ["w:21.5,6", "w:21.5,11", "crates", "w:14.5,11", "w:14.5,5", "talk:hall:0"],
  },
  ROOK = { name: "Rook", x: 26, y: 3, fa: PI, duties: ["hallConsole", "barrels", "talk:hall:1", "w:26,12"] },
  SABLE = { name: "Sable", x: 27.5, y: 15.5, fa: -2.4, duties: ["corner", "hallWatch"] },
  TEO = { name: "Teo", x: 31.5, y: 5.5, fa: 0, duties: ["galConsole", "w:43,5.5", "w:31.5,5.5", "galWatch"] },
  BRASK = {
    name: "Brask",
    heavy: true,
    x: 15,
    y: 20,
    fa: 0,
    patrol: [
      [15, 20],
      [34, 20],
      [34, 29],
      [15, 29],
    ],
  },
  MARA = { name: "Mara", x: 42, y: 8.5, fa: PI, duties: ["galEnd"] },
  QUILL = { name: "Quill", heavy: true, x: 40.5, y: 28, fa: PI, duties: ["yardRest", "yardWatch", "talk:yard:0"] },
  IVO = { name: "Ivo", x: 27.5, y: 25, fa: PI / 2, duties: ["yardConsole", "w:27.5,25", "talk:yard:1", "w:39,19"] };
// guard setups the console cycles through
const SETUPS = [
  {
    name: "One guard",
    foes: [
      {
        name: "Vel",
        x: 21.5,
        y: 6,
        fa: PI / 2,
        patrol: [
          [21.5, 6],
          [21.5, 11],
          [14.5, 11],
          [14.5, 5],
        ],
      },
    ],
  },
  { name: "Two guards at work", foes: [VEL, ROOK] },
  { name: "Three guards at work", foes: [VEL, ROOK, SABLE] },
  { name: "Squad of five (one heavy)", foes: [VEL, ROOK, SABLE, TEO, BRASK] },
  { name: "The whole deck: eight (two heavies)", foes: [VEL, ROOK, SABLE, TEO, BRASK, MARA, QUILL, IVO] },
  { name: "Seven guards (two heavies)", foes: [VEL, ROOK, SABLE, TEO, BRASK, MARA, QUILL] },
];
const SETUP_START = 5; // the setup a new game starts on: seven guards, to test against
// ---- the market's people (13j-people): where they do things, and who they are ----
// spots: where a task is done and which way the person faces there
const MARKET = {
  stall: { x: 3.5, y: 17.45, fa: PI / 2 },
  restock: { x: 5.55, y: 17.6, fa: 0 },
  sweep: { x: 3.4, y: 21.6, fa: PI / 2 },
  buy: { x: 3.5, y: 19.45, fa: -PI / 2 },
  bench: { x: 1.95, y: 25.6, fa: 0 },
  window: { x: 5.5, y: 28.9, fa: PI / 2 },
  door: { x: 6.1, y: 20.6, fa: PI },
  round1: { x: 2.2, y: 22.2, fa: PI },
  round2: { x: 5.2, y: 27.8, fa: 0 },
  chatA: { x: 4.1, y: 23.1, fa: PI / 2 },
  chatB: { x: 4.1, y: 24.1, fa: -PI / 2 },
  // places to run to when it goes bad: the corners furthest from trouble
  hide: [
    [1.6, 17.6],
    [1.6, 29.4],
    [5.9, 29.6],
    [5.9, 21.5],
  ],
};
// the people: role (vendor, guard, citizen), what they wear, a loop of tasks (spot, what they do, for how long, with whom),
// and how much each cares about the others (bonds, 0..1)
const PEOPLE_DEF = [
  {
    id: "quay",
    name: "Mother Quay",
    role: "vendor",
    wear: {
      skin: 3,
      hair: 13,
      style: "bun",
      suit: 7,
      dark: 15,
      acc: 4,
      belt: 14,
      build: 2,
      coat: true,
      brow: "thin",
      hs: 0,
      hood: 15,
      mask: "wrap",
      maskc: 14,
      strap: 15,
    },
    tasks: [
      { at: "stall", act: "mind", t: [14, 20] },
      { at: "restock", act: "restock", t: [4, 6] },
      { at: "stall", act: "mind", t: [12, 16] },
      { at: "sweep", act: "sweep", t: [4, 6] },
    ],
    bonds: { dace: 0.6, pell: 0.5 },
  },
  {
    id: "dace",
    name: "Warden Dace",
    role: "guard",
    wear: { skin: 15, suit: 9, dark: 8, acc: 10, belt: 15, helmet: 9, visor: 27, gun: 1, pack: 8, build: 2 },
    tasks: [
      { at: "door", act: "watch", t: [8, 12] },
      { at: "round1", act: "walk", t: [1, 2] },
      { at: "chatA", act: "chat", with: "pell", t: [10, 13] },
      { at: "round2", act: "walk", t: [1, 2] },
    ],
    bonds: { pell: 0.7, quay: 0.6 },
  },
  {
    id: "pell",
    name: "Pell",
    role: "citizen",
    wear: {
      skin: 4,
      hair: 2,
      style: "ponytail",
      suit: 11,
      dark: 7,
      acc: 12,
      belt: 15,
      build: 0,
      clean: true, // his own clothes, kept neat
      glove: null, // bare hands
    },
    tasks: [
      { at: "buy", act: "buy", with: "quay", t: [6, 8] },
      { at: "bench", act: "eat", t: [10, 14] },
      { at: "chatB", act: "chat", with: "dace", t: [10, 13] },
      { at: "window", act: "look", t: [6, 9] },
    ],
    bonds: { dace: 0.7, quay: 0.5 },
  },
];
// the guards wear pale, scuffed vacuum gear with red bands and a glowing red visor, so they read against dark decks
const EO = { skin: 15, suit: 13, dark: 14, acc: 2, belt: 15, helmet: 13, visor: 18, gun: 1, pack: 14 },
  EV = personSet(EO),
  // heavies: broad, in dark plate with orange bands and an amber visor, so you can tell them apart in the dark
  EVH = personSet({ ...EO, suit: 15, dark: 0, acc: 3, belt: 14, helmet: 14, visor: 19, pack: 15, build: 2 });
let SETUP = 0,
  CUR = null,
  MW = ROOM_W,
  MH = ROOM_H,
  MAP = [],
  CFL = [],
  CCL = [],
  DOORS = {},
  PROPS = [];
// a guard as it starts: unaware, on its patrol
function mkFoe(o) {
  return {
    x: o.x,
    y: o.y,
    fa: o.fa || 0,
    pat: o.patrol || null,
    name: o.name || "Guard",
    // armour: a heavy has more to get through and plates that soak 40% of every round, head or body
    heavy: !!o.heavy,
    hp: o.heavy ? 230 : 130, // four or five body shots for a trooper once it knows you, about eight for a heavy
    armB: o.heavy ? 0.4 : 0,
    armH: o.heavy ? 0.4 : 0.25, // helmets: a trooper's soaks a quarter of a headshot
    vox: o.heavy ? EVH : EV,
    duties: o.duties ? o.duties.map(parseDuty) : null,
    di: 0,
    task: null,
    fl: 0,
    rk: 0,
    fdx: 0,
    fdy: 0,
    vx: 0,
    vy: 0,
    kvx: 0,
    kvy: 0,
    cd: 1,
    burst: 0,
    stag: 0,
    ph: 0,
    flash: 0,
    mv: false,
    dead: false,
    sus: 0,
    // the brain: home post and facing, patrol point and wait, a random phase for looking round, the state
    fa0: o.fa || 0,
    hx: o.x,
    hy: o.y,
    pi: 0,
    pw: 1 + Math.random() * 2,
    sd: Math.random() * 9,
    lost: 0,
    st: "patrol",
  };
}
// build the room's map, floor and ceiling tiles, props and lamps, then bake its light
function buildRoom() {
  const map = [];
  for (let y = 0; y < ROOM_H; y++) map.push(Array(ROOM_W).fill("#"));
  for (const [x0, y0, x1, y1] of ROOM_RECTS) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map[y][x] = ".";
  for (const [x, y] of ROOM_PILLARS) map[y][x] = "#";
  for (const [x, y] of ROOM_DOORS) map[y][x] = "D";
  // the low wall in the east hall: a row of crates, waist high, with a gap to walk through
  const props = ROOM_PROPS.map(([m, x, y, fa]) => ({ m, x, y, fa }));
  for (let x = 14.4; x < 19; x += 0.8) if (x < 16 || x > 17) props.push({ m: "crate", x, y: 9.6, fa: 0 });
  seed = 4117;
  dressWalls(map, props, ROOM_W, ROOM_H, 0.22);
  const fl = [],
    cl = [];
  for (let y = 0; y < ROOM_H; y++)
    for (let x = 0; x < ROOM_W; x++) {
      fl.push(FLT[0][(hsh(x, y, 60) * 4) | 0]);
      cl.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
    }
  const lamps = ROOM_LAMPS.map(l => ({ fl: 0, ...l }));
  for (const l of lamps) cl[(l.y | 0) * ROOM_W + (l.x | 0)] = CEIL_LAMP;
  DLIGHTS = ROOM_DLIGHTS.map(l => ({ lv: 0, ...l }));
  for (const l of DLIGHTS) if (l.k !== "sweep") cl[(l.y | 0) * ROOM_W + (l.x | 0)] = CEIL_LAMP;
  MAP = map;
  CFL = fl;
  CCL = cl;
  PROPS = props.filter(fitProp);
  LAMPS = lamps;
  DOORS = {};
  for (const [x, y] of ROOM_DOORS) DOORS[y * MW + x] = { x, y, open: 0 };
  CUR = {
    id: "training",
    n: "Training room",
    pools: { base: WV.ship },
    ceil: 1.45, // a high deck: walls run up past the doors
    indoor: true,
    // dramatic air: deep shadows (a darker base), cold dark haze, strong lamp glows
    air: { fog: 0.15, dens: 0.085, fc: [16, 20, 34], hi: 0.48, lc: [255, 196, 140] },
    fcat: new Array(ROOM_W * ROOM_H).fill("s"),
    spawn: [2.5, 7.5, 0],
    things: [
      {
        x: 1.6,
        y: 7.5,
        n: "Training console",
        a: () => "Next setup: " + SETUPS[(SETUP + 1) % SETUPS.length].name + " (resets the room)",
        f: () => resetRoom(SETUP + 1),
      },
    ],
  };
  AMB = 2.2; // deep shadows...
  LGAIN = 2.45; // ...and bright pools
  WCACHE.length = 0;
  emit("built", CUR); // systems add their own things and lamps to the room before its light is baked (17-eva: the airlock)
  bakeLight();
  LM[0] = -9;
  seed = 31;
  makeDust(220);
  dressLevel(CUR);
}
// put the room back: guards of the chosen setup on their routes, you at the console with full health and ammo
function resetRoom(k = SETUP) {
  SETUP = ((k % SETUPS.length) + SETUPS.length) % SETUPS.length;
  if (!CUR || LAMPS.some(l => l.off)) buildRoom(); // fresh lamps
  THROWN.length = 0;
  resetPeople();
  CHARGES.length = 0;
  GROUND.on = false;
  DLIGHTS = DLIGHTS.filter(l => l.k !== "flash");
  RADIO.t = 26;
  RADIO.q.length = 0;
  for (const d of Object.values(DOORS)) d.open = 0;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  HOSTILE = false;
  FIGHT.t = 0;
  BOLTS = [];
  LOOT = [];
  DECALS = [];
  WPARTS = [];
  S = newState();
  goWalk(...CUR.spawn);
  navReset();
  emit("reset", {});
  toast(SETUPS[SETUP].name + ". The console behind you cycles the setup and resets the room.", 3);
}
// you went down: the room resets on the same setup
function playerDown() {
  if (P.down > 0) return true;
  toast("Down. The room resets.", 2);
  P.down = 1.6;
  P.drag = null;
  P.vault = null;
  setPrompt(null);
  BOLTS = [];
  sfx("kill", 0.7);
  return true;
}
// the thing in front of you that E would use (the console)
function levelThing() {
  let best = null,
    bd = 1.5;
  for (const u of CUR.things) {
    const dx = u.x - P.x,
      dy = u.y - P.y,
      d = Math.hypot(dx, dy) || 0.01;
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.5) {
      bd = d;
      best = u;
    }
  }
  return best;
}

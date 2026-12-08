// ===== the training room: one hand-made deck to test moving and guards in =====
// West: a bare room with the console you start next to. Two ways east: a short hall through the north door, or the long
// narrow corridor through the south door. East: a big hall with pillars, crates and a low wall to hide behind.
// The console cycles the guard setups (one, two or three guards) and puts everything back.
const ROOM_W = 30,
  ROOM_H = 18;
const ROOM_RECTS = [
  [1, 1, 8, 9], // west room
  [10, 4, 12, 6], // north hall
  [13, 1, 28, 16], // east hall
  [4, 11, 4, 13], // south corridor, down
  [4, 14, 12, 14], // south corridor, east
];
const ROOM_DOORS = [
  [9, 5],
  [4, 10],
];
// pillars stand in the east hall as solid cells
const ROOM_PILLARS = [
  [17, 4],
  [17, 11],
  [23, 4],
  [23, 11],
  [6, 4],
];
// cover: crates (waist high), stacks (head high) and barrels; [model, x, y, facing]
const ROOM_PROPS = [
  ["console", 1.35, 7.5, 0],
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
];
// lamps: bright pools in the hall where you're easy to see, and dim corners (the south-east, the south corridor) to hide in
const ROOM_LAMPS = [
  { x: 4.5, y: 5, r: 5, i: 0.5 },
  { x: 11.5, y: 5, r: 3, i: 0.3 },
  { x: 16, y: 4, r: 5.5, i: 0.6 },
  { x: 25, y: 4, r: 5, i: 0.55 },
  { x: 16, y: 13, r: 5, i: 0.45 },
  { x: 25, y: 12.5, r: 4, i: 0.3, fl: 1 },
  { x: 8, y: 14.5, r: 3.5, i: 0.2 },
];
// guard setups the console cycles through: where each guard starts, which way it faces, and its patrol route
const SETUPS = [
  {
    name: "One guard",
    foes: [
      {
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
  {
    name: "Two guards",
    foes: [
      {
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
      {
        x: 26,
        y: 3,
        fa: PI,
        patrol: [
          [26, 3],
          [26, 12],
        ],
      },
    ],
  },
  {
    name: "Three guards",
    foes: [
      {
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
      {
        x: 26,
        y: 3,
        fa: PI,
        patrol: [
          [26, 3],
          [26, 12],
        ],
      },
      { x: 27.5, y: 15.5, fa: -2.4 },
    ],
  },
];
// the guards wear pale, scuffed vacuum gear with red bands and a glowing red visor, so they read against dark decks
const EO = { skin: 15, suit: 13, dark: 14, acc: 2, belt: 15, helmet: 13, visor: 18, gun: 1, pack: 14 },
  EV = personSet(EO);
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
    hp: 100,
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
  WCACHE.length = 0;
  bakeLight();
  LM[0] = -9;
  seed = 31;
  makeDust(120);
  dressLevel(CUR);
}
// put the room back: guards of the chosen setup on their routes, you at the console with full health and ammo
function resetRoom(k = SETUP) {
  SETUP = ((k % SETUPS.length) + SETUPS.length) % SETUPS.length;
  if (!CUR || LAMPS.some(l => l.off)) buildRoom(); // fresh lamps
  THROWN.length = 0;
  for (const d of Object.values(DOORS)) d.open = 0;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  HOSTILE = false;
  BOLTS = [];
  LOOT = [];
  DECALS = [];
  WPARTS = [];
  S = newState();
  goWalk(...CUR.spawn);
  navReset();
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

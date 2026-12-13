// ===== levels: building a place to play from its data =====
// A level is plain data in its own file under content/levels/ (the format is in content/README.md). Each file calls
// addLevel; useLevel picks one and builds it: the map, floor and ceiling tiles, props, lamps and lights, the guards'
// work spots and setups, and the people. No level's details live in this file.
const LEVELS = {};
let LEVEL = null, // the level being played (its data, as addLevel got it)
  SETUPS = [], // its guard setups, which the console cycles through
  SETUP_START = 0; // the setup a new game starts on
// a level file hands its data to the game
function addLevel(def) {
  LEVELS[def.id] = def;
}
// pick a level and build it
function useLevel(id) {
  LEVEL = LEVELS[id];
  SETUPS = LEVEL.setups || [{ name: LEVEL.name, foes: [] }];
  SETUP_START = LEVEL.setupStart || 0;
  buildRoom();
}
// the guards wear pale, scuffed vacuum gear with red bands and a glowing red visor, so they read against dark decks
const EO = { skin: 15, suit: 13, dark: 14, acc: 2, belt: 15, helmet: 13, visor: 18, gun: 1, rifle: true, pack: 14, bulk: true },
  EV = personSet(EO),
  // heavies: broad, in dark plate with orange bands and an amber visor, so you can tell them apart in the dark
  EVH = personSet({ ...EO, suit: 15, dark: 0, acc: 3, belt: 14, helmet: 14, visor: 19, pack: 15, build: 2 });
let SETUP = 0,
  CUR = null,
  MW = 0, // the level's size in cells
  MH = 0,
  MAP = [],
  WEAR = {}, // scarred wall cells by cell index: { marks, ver, hot } (04-surfaces wornTex), the renderer draws them
  CFL = [],
  CCL = [],
  DOORS = {},
  PROPS = [];
// a guard's own look, when its data gives one (wear: changes to the guards' gear, EO), built once per look
const FOE_LOOKS = {};
function foeLook(o) {
  const k = JSON.stringify([o.heavy, o.wear]);
  return (FOE_LOOKS[k] = FOE_LOOKS[k] || personSet({ ...EO, ...(o.heavy ? { build: 2 } : {}), ...o.wear }));
}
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
    elite: !!(o.elite || o.boss), // a takedown only opens them up (15f); no level has one yet
    thermal: !!(o.thermal ?? o.heavy), // a thermal sight (a heavy's sensor helmet): smoke doesn't hide you from it (15f)
    hp: o.heavy ? 230 : 130, // four or five body shots for a trooper once it knows you, about eight for a heavy
    armB: o.heavy ? 0.4 : 0,
    armH: o.heavy ? 0.4 : 0.25, // helmets: a trooper's soaks a quarter of a headshot
    vox: o.wear ? foeLook(o) : o.heavy ? EVH : EV,
    wear: o.wear, // its own gear, for poses built later (15g human shield)
    // who it is (13o-temper): how it fights (temper), how well drilled it is (rank, 0 to 1) and which radio net it's on
    temper: o.temper || "steady",
    voice: o.voice, // how it sounds (02c-mumble: a name in VOICES, or { of: name, ...changes }); else worked out from who it is
    rank: o.rank ?? 0.5,
    net: o.net === undefined ? "unvoted" : o.net,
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
// build the level's map, floor and ceiling tiles, props and lamps, then bake its light
function buildRoom() {
  const L = LEVEL,
    W = L.w,
    H = L.h;
  MW = W;
  MH = H;
  const map = [];
  for (let y = 0; y < H; y++) map.push(Array(W).fill("#"));
  for (const [x0, y0, x1, y1] of L.rects) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map[y][x] = ".";
  for (const [x, y] of L.pillars || []) map[y][x] = "#";
  for (const [x, y] of L.doors || []) map[y][x] = "D";
  for (const [x, y] of L.glass || []) map[y][x] = "G"; // window panes, looking out on the level's view (13q-window)
  for (const [ch, cells] of Object.entries(L.tiles || {})) for (const [x, y] of cells) map[y][x] = ch; // wall cells with a look of their own (WTEX[ch])
  const props = (L.props || []).map(([m, x, y, fa, z]) => ({ m, x, y, fa, z })); // z: standing on something (a stage)
  seed = L.seed || 1;
  dressWalls(map, props, W, H, L.dress || 0);
  const fl = [],
    cl = [];
  spaceBuild(L); // how each part of the level sounds (02b-acoustics); soft or odd floors get their own look too
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ft = FLOOR_TEX[floorAt(x + 0.5, y + 0.5)];
      fl.push(ft ? ft[(hsh(x, y, 60) * ft.length) | 0] : FLT[0][(hsh(x, y, 60) * 4) | 0]);
      cl.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
    }
  const lamps = (L.lamps || []).map(l => ({ fl: 0, ...l }));
  for (const l of lamps) if (!l.hang) cl[(l.y | 0) * W + (l.x | 0)] = CEIL_LAMP; // a hanging lamp is a prop of its own
  DLIGHTS = (L.lights || []).map(l => ({ lv: 0, ...l }));
  for (const l of DLIGHTS) if (l.k !== "sweep") cl[(l.y | 0) * W + (l.x | 0)] = CEIL_LAMP;
  MAP = map;
  WEAR = {};
  CFL = fl;
  CCL = cl;
  PROPS = props.filter(fitProp);
  LAMPS = lamps;
  DOORS = {};
  for (const [x, y] of L.doors || []) DOORS[y * MW + x] = { x, y, open: 0 };
  CUR = {
    id: L.id,
    n: L.name,
    pools: { base: WV[L.walls || "ship"] },
    ceil: L.ceil || 1,
    indoor: true,
    air: L.air,
    fcat: new Array(W * H).fill("s"),
    spawn: L.spawn,
    low: L.low || 0, // height of the short wall cells (tiles R and Q: parapets and counters you can see over), 0 for none
    nowalk: L.nowalk ? Object.fromEntries(L.nowalk.map(([x, y]) => [y * W + x, 1])) : null, // open cells you cannot walk on (a drop)
    fh: L.floorh ? Float32Array.from(L.floorh.flat()) : null, // floor height of each cell (`floorh`, rows of W): null = every floor is flat at 0
    wtop: L.wtop ? wallTops(L.wtop) : null, // `wtop`: { "x,y": height }, walls that stop short of the ceiling (a lintel); the view goes on above them
    dtex: {}, // a door with a look of its own (`doorTex`: { "x,y": a WTEX key, "*": for all the rest })
    things: L.console ? [setupConsole(L.console)] : [],
  };
  if (CUR.fh) CUR.fhz = Math.floor(Math.min(...CUR.fh)) - 1; // the lowest the walls reach down to
  for (const [x, y] of L.doors || []) CUR.dtex[y * MW + x] = WTEX[(L.doorTex || {})[x + "," + y] || (L.doorTex || {})["*"]];
  AMB = L.amb;
  LGAIN = L.gain;
  WCACHE.length = 0;
  emit("built", CUR); // systems add their own things and lamps to the room before its light is baked (17-eva: the airlock)
  bakeLight();
  LM[0] = -9;
  seed = 31;
  makeDust(L.dust || 220);
  dressLevel(CUR);
}
// the console that cycles the level's guard setups and puts everything back
// a level's `wtop` ({ "x,y": height }) as a list by cell, 0 for a wall that goes all the way up
function wallTops(t) {
  const a = new Float32Array(MW * MH);
  for (const k in t) {
    const [x, y] = k.split(",").map(Number);
    a[y * MW + x] = t[k];
  }
  return a;
}
function setupConsole(c) {
  return {
    x: c.x,
    y: c.y,
    n: c.n,
    a: () => "Next setup: " + SETUPS[(SETUP + 1) % SETUPS.length].name + " (resets the room)",
    f: () => resetRoom(SETUP + 1),
  };
}
// put the room back: guards of the chosen setup on their routes, you at the console with full health and ammo
function resetRoom(k = SETUP) {
  SETUP = ((k % SETUPS.length) + SETUPS.length) % SETUPS.length;
  if (!CUR || LAMPS.some(l => l.off) || PROPS.some(p => p.dmg) || PILLARS.some(q => q.hp < PILLAR.hp)) buildRoom(); // fresh lamps, props, pillars
  DEBRIS.length = 0;
  THROWN.length = 0;
  resetPeople();
  CHARGES.length = 0;
  GROUND.on = false;
  DLIGHTS = DLIGHTS.filter(l => l.k !== "flash");
  RADIO.t = RADIO.first;
  RADIO.q.length = 0;
  for (const d of Object.values(DOORS)) d.open = 0;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  HOSTILE = false;
  FIGHT.t = 0;
  BOLTS = [];
  LOOT = [];
  DECALS = [];
  fxClear();
  hazeClear();
  S = newState();
  goWalk(...CUR.spawn);
  navReset();
  emit("reset", {});
  toast(SETUPS[SETUP].name + (LEVEL.console ? ". " + LEVEL.console.hint : "."), 3);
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

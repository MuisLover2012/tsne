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
    hp: o.hp || (o.heavy ? 230 : 130), // four or five body shots for a trooper once it knows you, about eight for a heavy
    harm: o.harm || 1, // how hard its bolts hit: a share of BOLT_DMG
    armB: o.heavy ? 0.4 : 0,
    armH: o.heavy ? 0.4 : 0.25, // helmets: a trooper's soaks a quarter of a headshot
    vox: o.wear ? foeLook(o) : o.heavy ? EVH : EV,
    wear: o.wear, // its own gear, for poses built later (15g human shield)
    carry: o.carry || null, // what it carries besides its charge packs: [[loot kind, how many], ...], found on the body (18e)
    holds: !!o.holds, // it mans a place of the level's and stays there (18zea)
    suit: o.suit || null, // the space suit it wears (a gear id, 18a): taking it off the body makes it yours (18e)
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
// for one build only: bake the light near this point ([x, y, r]) at once and the rest over the next frames (bakeLight, bakeMore;
// 18x-transit sets it while the lift car stands behind shut doors)
let BUILD_NEAR = null;
// go on with the parts of a build left for later (the light, 04-surfaces bakeMore; the nav grid, 13c navMore) for about this many
// milliseconds; true when nothing is left (the floor's wear too, 04j-ground groundMore)
function buildMore(ms) {
  const t0 = performance.now();
  return bakeMore(ms) && groundMore(ms - (performance.now() - t0)) && navMore(ms - (performance.now() - t0));
}
// run something made in steps (a generator) to its end at once, and give what it returns
function drain(run) {
  for (;;) {
    const r = run.next();
    if (r.done) return r.value;
  }
}
// build the level's map, floor and ceiling tiles, props and lamps, then bake its light
function buildRoom() {
  const L = LEVEL;
  drain(layRoom(L));
  emit("built", CUR); // systems add their own things and lamps to the room before its light is baked (17-eva: the airlock)
  bakeLight(BUILD_NEAR);
  LM[0] = -9;
  seed = 31;
  makeDust(L.dust || 220);
}
// the first part of it, a step at a time (18xa-ahead lays the next level's in spare moments): everything the level's own data says
// (its light is baked after the systems have added theirs)
function* layRoom(L) {
  const W = L.w,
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
  const props = (L.props || []).map(([m, x, y, fa, z]) => ({ m, x, y, fa, z, sc: L.propScale && L.propScale[m] })); // z: standing on something (a stage)
  seed = L.seed || 1;
  dressWalls(map, props, W, H, L.dress || 0);
  if (L.wear) wearPieces(L, map, props); // some piers and rails swapped for worn ones (04h-wear)
  yield;
  const fl = [],
    cl = [];
  spaceBuild(L); // how each part of the level sounds (02b-acoustics); soft or odd floors get their own look too
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const ft = FLOOR_TEX[floorAt(x + 0.5, y + 0.5)];
      fl.push(ft ? ft[ft.lay ? ft.lay(x, y) : (hsh(x, y, 60) * ft.length) | 0] : FLT[0][(hsh(x, y, 60) * 4) | 0]); // (lay: which tile lies where, 04n)
      cl.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
    }
  for (const [x, y, n] of L.plates || []) fl[y * W + x] = FLT[0][n]; // deck plates picked by hand: 0 treaded, 1 four small ones, 2 a grating, 3 a hatch
  ceilTextures(L, cl, W, H);
  const lamps = (L.lamps || []).map(l => ({ fl: 0, ...l }));
  for (const l of lamps) if (!l.hang) cl[(l.y | 0) * W + (l.x | 0)] = l.dead ? CEIL_LAMP_DEAD : CEIL_LAMP; // a hanging lamp is a prop of its own
  DLIGHTS = (L.lights || []).map(l => ({ lv: 0, ...l }));
  for (const l of DLIGHTS) if (l.k !== "sweep") cl[(l.y | 0) * W + (l.x | 0)] = CEIL_LAMP;
  MAP = map;
  WEAR = {};
  CFL = fl;
  CCL = cl;
  yield;
  applyGrime(L); // the level's painted wear: stains, rust, patches, puddles (04g-grime)
  yield;
  for (const t of new Set([...CFL, ...CCL])) if (t && !t.rip) (ripMaps(t), yield); // the floor copies (04-surfaces), now rather than mid-walk
  PROPS = props.filter(fitProp);
  LAMPS = lamps;
  DOORS = {};
  for (const [x, y] of L.doors || []) DOORS[y * MW + x] = { x, y, open: 0 };
  if (L.doorStyle === "frame") frameDoors(map, L.pairs || []);
  CUR = {
    id: L.id,
    n: L.name,
    pool: WV[L.walls || "ship"], // the level's wall set: plain wall faces pick a panel from it (04-surfaces wallTex)
    ceil: L.ceil || 1,
    air: L.air,
    spawn: L.spawn,
    faces: L.faces
      ? Object.fromEntries(Object.entries(L.faces).flatMap(([ch, cells]) => cells.map(([x, y]) => [y * W + x, ch])))
      : null, // `faces`: { key: [[x, y], ...] }, raised floor cells whose faces (down to a lower floor) take the look WTEX[key]
    fog: L.fog || 0, // `fog`: how fast surfaces darken with distance, per cell (default 0.1; a long hall asks for less)
    litz: L.litz || 0, // `litz`: how many storeys up a wall the lamps at its foot light it (default 3; a tall hall asks for more)
    high: L.high || null, // `high`: { from, rows }: what the walls look like from that storey up, a list of WTEX keys a storey (highLook)
    step: L.step || null, // `step`: the WTEX key of a low step's face between floor heights (else plain wall)
    nowalk: L.nowalk ? Object.fromEntries(L.nowalk.map(([x, y]) => [y * W + x, 1])) : null, // open cells you cannot walk on (a drop)
    fh: L.floorh ? Float32Array.from(L.floorh.flat()) : null, // floor height of each cell (`floorh`, rows of W): null = every floor is flat at 0
    ch: L.ceils ? ceilHeights(L) : null, // `ceils`: [[x0, y0, x1, y1, h]], the ceiling height of each cell where areas differ (null: all at `ceil`)
    ftex: L.frameTex || "Xf", // the WTEX key of framed doors' trim and reveals
    dframe: L.doorStyle === "frame", // doors are a frame and a real-size sliding leaf (13-walkview frameDoor), not a whole sliding cell
    shell: L.shell, // the room round you is the yard's (13v): only what you walk on is drawn here
    leap: L.leap || 0, // `leap`: the height of the ground of a level whose raised floors are things you can leap onto (13y)
    rails: L.rails || [], // low rails that hide who crouches behind them: [x, y0, y1, the height of its top over the level]
    rise: !!(L.leap || L.tall), // shots and looks mind how high floors are: on a `leap` level, and with `tall` (galleries over a hall)
    fhSeen: null, // the floor heights as they are drawn, where what you walk on is not the same (a bridge over a floor: 18zb)
    ywalls: L.yardWalls ? yardFloor(L.yardWalls, W, H) : null, // `yardWalls`: cells whose upright sides the yard covers with its own (nothing is painted there)
    yfloor: L.yardFloor ? yardFloor(L.yardFloor, W, H) : null, // `yardFloor`: raised cells the yard draws, top and sides (containers)
    bare: L.bareDoors ? Object.fromEntries(L.bareDoors.map(([x, y]) => [y * W + x, 1])) : null, // `bareDoors`: framed doors the engine draws nothing of (a ship's hatch, drawn with her)
    dtex: {}, // a door with a look of its own (`doorTex`: { "x,y": a WTEX key, "*": for all the rest }; framed: its DOOR_LEAF)
    things: L.console ? [setupConsole(L.console)] : [],
  };
  CUR.stairs = buildStairs(CUR.fh, map, CUR.nowalk, W, H); // the small steps where the floor is walked as a ramp (05e-stairs)
  if (CUR.fh) CUR.fhz = Math.floor(Math.min(...CUR.fh)) - 1; // the lowest the walls reach down to
  for (const [x, y] of L.doors || []) {
    const k = (L.doorTex || {})[x + "," + y] || (L.doorTex || {})["*"];
    CUR.dtex[y * MW + x] = CUR.dframe ? DOOR_LEAF[k] || DOOR_LEAF["*"] : WTEX[k]; // a framed door's leaf has a door panel's look (04d)
  }
  AMB = L.amb;
  LGAIN = L.gain;
  GRADE = L.grade || 0; // `grade`: the room's own cold grade (01-core), steel-blue all but its warm, bright lights
  WCACHE = [];
  for (let i = 0; i < W * H * 8; i++) WCACHE.push(null); // packed from the start: a sparse array is a slow dictionary
  hungFaces();
}
// the raised cells the yard draws (`yardFloor`: [[x0, y0, x1, y1], ...]), as a mark for each cell of the level
function yardFloor(boxes, W, H) {
  const m = new Uint8Array(W * H);
  for (const [x0, y0, x1, y1] of boxes) for (let y = y0; y <= y1; y++) m.fill(1, y * W + x0, y * W + x1 + 1);
  return m;
}
// the look of a wall cell's face `f` in storey z of a tall hall (`high`): one of that storey's, always the same one for the cell
function highLook(mx, my, f, z) {
  const row = CUR.high.rows[Math.min(CUR.high.rows.length - 1, z - CUR.high.from)];
  return WTEX[row[(hsh(mx * 3 + f, my, z + 81) * row.length) | 0]];
}
// a level's ceiling textures (CEIL_SETS by name, 04d-berth): `ceilTex` is one name for the whole level or boxes of cells
// [[x0, y0, x1, y1, name]] (later boxes win), and a `ceils` box may name its own as a sixth number; the rest keep CEILS
function ceilTextures(L, cl, W, H) {
  const T = L.ceilTex,
    boxes = [
      ...(typeof T === "string" ? [[0, 0, W - 1, H - 1, T]] : T || []),
      ...(L.ceils || []).filter(c => c[5]).map(c => [...c.slice(0, 4), c[5]]),
    ];
  for (const [x0, y0, x1, y1, name] of boxes) {
    const set = CEIL_SETS[name];
    if (!set) throw new Error("ceilTex: no ceiling set named " + name);
    for (let y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) cl[y * W + x] = set[(hsh(x, y, 61) * set.length) | 0];
  }
}
// a level's `ceils` ([[x0, y0, x1, y1, h]], boxes of cells, inclusive) as a ceiling height per cell; the rest at `ceil`
function ceilHeights(L) {
  const a = new Float64Array(MW * MH).fill(L.ceil || 1);
  for (const [x0, y0, x1, y1, h] of L.ceils) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) a[y * MW + x] = h;
  return a;
}
// the ceiling over a point (per-area `ceils`, else the level's `ceil`)
const ceilAt = (x, y) => (CUR.ch ? CUR.ch[clamp(y | 0, 0, MH - 1) * MW + clamp(x | 0, 0, MW - 1)] : CUR.ceil || 1);
// the size of a framed door (`doorStyle: "frame"`), in cells: the opening's width and height, the trim round its mouth, and
// inside the wall the frame round the leaf: its stops (how far they stand out of the reveals), its band (half its depth), the
// header's depth under the lintel, and the leaf's thickness
const DOOR = { w: 0.45, h: 0.9, trim: 0.05, slack: 0.1, stop: 0.035, band: 0.07, head: 0.045, leaf: 0.04 };
// framed doors: which way each one's passage runs (ax 0: along x), the opening (ua..ub across the cell) and which way the leaf
// slides into its pocket (dir); `pairs` ([[x1, y1, x2, y2]]) are double doors whose two leaves part from the middle
function frameDoors(map, pairs) {
  const wallish = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || map[y][x] !== ".";
  for (const d of Object.values(DOORS)) {
    d.ax = wallish(d.x, d.y - 1) && wallish(d.x, d.y + 1) ? 0 : 1;
    d.ua = (1 - DOOR.w) / 2;
    d.ub = 1 - d.ua;
    d.dir = -1;
  }
  for (const [x1, y1, x2, y2] of pairs) {
    const a = DOORS[y1 * MW + x1],
      b = DOORS[y2 * MW + x2];
    if (!a || !b) continue;
    const [lo, hi] = (a.ax ? a.x < b.x : a.y < b.y) ? [a, b] : [b, a]; // lo: the leaf on the smaller side of the pair
    lo.ub = 1;
    lo.dir = -1;
    hi.ua = 0;
    hi.dir = 1;
    a.mate = b;
    b.mate = a;
  }
}
// the console that cycles the level's guard setups and puts everything back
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
  document.body.classList.remove("fell");
  SETUP = ((k % SETUPS.length) + SETUPS.length) % SETUPS.length;
  if (
    !CUR ||
    LAMPS.some(l => l.off || l.cracked) ||
    DLIGHTS.some(l => l.dead || l.cracked) ||
    PROPS.some(p => p.dmg) ||
    PILLARS.some(q => q.hp < PILLAR.hp)
  )
    buildRoom(); // fresh lamps, props, pillars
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
// going down: the view sinks, the screen says what got you, and the room starts over after `time` seconds, or as soon as
// you ask for it (Space, or A on a pad) once `skip` have passed
const DOWN = {
  time: 3.4,
  skip: 0.5,
  // what the screen says, by how you were hurt ({n}: who did it, {d}: how far off), and a hint for the next try
  how: {
    bolt: ["{n} shot you from {d} m.", "Break their line of sight. Cover, a corner or smoke, and move while they reload."],
    blast: [
      "A blast caught you.",
      "A blinking yellow mark is a live charge. Get clear of it, or put something solid between you.",
    ],
    punch: ["{n} beat you down.", "Step back out of reach, or draw first."],
    throw: ["Thrown off, and hard.", "Heavies fight a hold. Wear them down before you grab one."],
    other: ["You bled out.", "A stim closes a wound. So does a quiet minute behind a wall."],
  },
};
// fill in and show the "down" screen
function downSay() {
  const by = P.hurtBy || {},
    [line, hint] = DOWN.how[by.how] || DOWN.how.other,
    say = line.replace("{n}", by.name || "Someone").replace("{d}", Math.max(1, Math.round((by.d || 0) * 2.25)));
  $("fell").innerHTML = `<h2>Down</h2><p>${say}</p><small>${hint}</small><em>${padOn() ? "A" : "Space"}: try again</em>`;
  document.body.classList.add("fell");
}
// you went down: the room resets on the same setup
function playerDown() {
  if (P.down > 0) return true;
  downSay();
  P.down = DOWN.time;
  P.drag = null;
  P.vault = null;
  setPrompt(null);
  BOLTS = [];
  sfx("kill", 0.7);
  return true;
}
// the thing in front of you that E would use (the console); a thing may be out of use for now (off: () => true)
function levelThing() {
  let best = null,
    bd = 1.5;
  for (const u of CUR.things) {
    if (u.off && u.off()) continue;
    if (LEVEL.tall && Math.abs(fhAt(u.x, u.y) - fhAt(P.x, P.y)) > 1.2) continue; // on the deck over or under yours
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

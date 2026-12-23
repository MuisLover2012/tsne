// ===== Level: Berth Row, the Holdfast's hallway of berths, with your room (Berth 31), its bathroom, and the lift lobby at the end =====
// One level, no loading between your door and the lift. Registered twice: `berth-row` and `berth` are the same place.
// Who is where and what happens is `life` (content/life/berth-row.js, js/18v-life.js) and `intro` (js/18u-intro.js). Format: content/README.md.
//
// PLAN (1 cell = 2.2 m; x runs east, y runs south; numbers are cells). Bays are 3 cells: a berth door (1 cell) and a wall (2 cells),
// a structural rib in the middle of every wall; the door sits in the middle of its bay. Rooms are 2 wide, 3 deep; N doors at y 6, S doors at y 9.
//
//   y  0123456789...                                   28 29 30 31 32 33 34 35
//   2   ###########  N rooms: back wall y 2                    lobby   lift car
//   3-5  N0 N1 N2 .. N8     rooms x0 = 2 + 3k  (k 0..8)     +------+ +--+
//   6    doors (x0, 6)                                      | lobby |D| car |
//   7  ==== corridor y 7..8, x 1..28, ceiling 1.4 ========= |  3x4  |D| 2x2 |  doors (32,7) (32,8) open as a pair
//   8  ==== a rib at x = 4, 7, 10 ... 28 on both walls ===== |  1.6  | |     |
//   9    doors (x0, 9)                                       +------+ +-----+
//  10-12 S0 S1 S2 .. S8                                lobby x 29..31, y 6..9; car x 33..34, y 7..8; wall x 35
//  13    S2 (Berth 31, yours) has its bathroom door at (8, 13), the bathroom is the one cell (8, 14), tiled.
//
//   k  x0   north (y 3..5)                         south (y 10..12)
//   0   2   shut; someone peeks out                Ketch counts cells in his doorway (open)
//   1   5   open, empty                            open, empty; Hob's last knock
//   2   8   Maret pounds here; "Inside"            BERTH 31, yours (shut until you open it); bathroom behind
//   3  11   Dena (Hob's knock, a cough); notice    the washroom, a line of three outside, a lit sign
//           board on the wall at x 13
//   4  14   Ilse mends boots at her desk (open)    Vos and Sill, a dead charge pack (open)
//   5  17   THE SHOVE: Venn's door (open)          shut (dead-lamp stretch, bays 5 and 6)
//   6  20   shut, a runner steps out and back      dice at a desk (open); a bedroll against the wall at x 22
//   7  23   shut, empty (unlocked)                 the door that sticks half open, sparking
//   8  26   shut, empty (unlocked)                 shut; steam leak, a bin and a bucket on the wall at x 25
// The patched wall panel (sparks) is at x 22 on the north wall; the dead-lamp stretch is x 17 to 23.
// The hall's west end (x 0, y 7..8) is a sealed bulkhead (tile F); a hazard strip lies before it and one on the lift's sill.
(() => {
  const AMBER = [255, 168, 92],
    COLD = [110, 140, 190],
    WARM = [255, 214, 160],
    SICK = [200, 205, 150]; // a failing lamp: weak yellow-green-grey
  const KS = [0, 1, 2, 3, 4, 5, 6, 7, 8],
    X0 = k => 2 + 3 * k,
    OPEN_N = [1, 4, 5],
    OPEN_S = [0, 1, 3, 4, 6],
    FURNISHED_N = [1, 4, 5, 7, 8],
    FURNISHED_S = [0, 1, 4, 6],
    DEAD = [6], // bays with no lamps
    // bay 5 (Venn's door, where the shove happens) keeps a tired, flickering lamp so you can see it
    TIRED = [5, 8]; // bays whose lamp flickers sickly (with k 7, whose door sparks)
  const HALF = { 7: 0.45 }; // the south door that sticks half open
  const UNLOCKED = [
    [X0(7), 6],
    [X0(8), 6],
  ]; // shut berths you can open with E (empty rooms); every other shut door says "Locked."

  const rects = [
      [1, 7, 28, 8],
      [29, 6, 31, 9],
      [8, 14, 8, 14],
    ],
    doors = [[8, 13]], // the bathroom door
    holds = [],
    props = [],
    lamps = [],
    tilesL = [],
    tilesN = [];
  // the lift car (content/lift-car.js): its double door faces west, down the hall
  const car = liftCar({ x: 33, y: 7, face: "W" });
  rects.push(...car.rects);
  doors.push(...car.doors);
  holds.push(...car.holds);
  props.push(...car.props);
  lamps.push(...car.lamps);
  // placing helpers: a prop with its back on a wall of the hall, or in a room by local coordinates
  const depth = m => PROP_M[m].Y * PROP_M[m].s;
  const onHall = (m, x, side, z) =>
    props.push([m, x, side === "N" ? 7 + depth(m) / 2 - 0.02 : 9 - depth(m) / 2 + 0.02, side === "N" ? PI / 2 : -PI / 2, z]);
  // a berth: N rooms hang from the north wall of the hall, S rooms from the south wall. (u, v): across from the room's west wall,
  // and in from the hall wall (the door cell is v 0..1, the room v 1..4). fa: 0 east, PI/2 deeper, as the room sees it.
  const berth = (side, x0) => {
    const S = side === "S",
      at = (u, v) => [x0 + u, S ? 9 + v : 7 - v],
      ang = a => (S ? a : -a);
    return {
      put: (m, u, v, a, z) => props.push([m, ...at(u, v), ang(a), ...(z ? [z] : [])]),
      back: (m, u, z) => props.push([m, ...at(u, 4 - depth(m) / 2 + 0.02), ang(-PI / 2), ...(z ? [z] : [])]), // against the back wall, facing the room
      west: (m, v, z) => props.push([m, ...at(depth(m) / 2 - 0.02, v), ang(0), ...(z ? [z] : [])]),
      east: (m, v, z) => props.push([m, ...at(2 - depth(m) / 2 + 0.02, v), ang(PI), ...(z ? [z] : [])]),
    };
  };
  // the berths: the room behind every door, a plate and a lamp by each, the shut ones held shut until a scene or you open them
  for (const k of KS) {
    const x0 = X0(k);
    for (const [side, y] of [
      ["N", 6],
      ["S", 9],
    ]) {
      const open = (side === "N" ? OPEN_N : OPEN_S).includes(k);
      rects.push(side === "N" ? [x0, 3, x0 + 1, 5] : [x0, 10, x0 + 1, 12]);
      doors.push([x0, y]);
      holds.push([x0, y, side === "S" && k in HALF ? HALF[k] : open ? 1 : 0]);
      const lit = !DEAD.includes(k);
      if (lit) {
        onHall("doorlamp", x0 + 1.18, side, 0.5);
        lamps.push({ x: x0 + 1.18, y: side === "N" ? 7.3 : 8.7, z: 0.5, r: 1.8, i: 0.55, c: AMBER, hang: true, cone: false });
      }
      if (side === "N" && k === 3)
        props.push(["doorPlate", x0 + 1.5, 7.03, PI / 2 + 0.22, 0.6]); // one plate hanging by a screw
      else onHall("doorPlate", x0 + 1.5, side, 0.62);
    }
    // a lamp for each bay, in the middle of the hall over the door; the dead stretch has none
    if (!DEAD.includes(k))
      lamps.push({
        x: x0 + 0.5,
        y: 8,
        z: 1.3,
        r: 3.8,
        i: TIRED.includes(k) ? 0.8 : 1.15,
        c: TIRED.includes(k) ? SICK : AMBER,
        cone: false,
        fl: k === 7 || TIRED.includes(k) ? 1 : 0,
      });
  }
  // ---- the hall: a rib in the middle of every wall, a pipe run along the north wall, vents and pipes on the south, a few breaks ----
  for (const k of KS) {
    const cx = X0(k) + 2;
    if (k !== 3) onHall("rib", cx, "N", 0);
    onHall("rib", cx, "S", 0);
    onHall("pipeRun", cx, "N", 1.05);
    if (k % 2) onHall("ventRound", cx - 0.5, "S", 0.5);
    else onHall("pipeRun", cx, "S", 1.05);
  }
  onHall("noticeBoard", 13.0, "N", 0.38); // the notice board with old job sheets, where the rib would be
  for (let x = 2; x <= 27; x += 2) props.push(["floorStrip", x, 8, 0]); // a dim strip down the middle of the floor
  // the hall's west end: a sealed bulkhead (tile F on both cells of the end wall), a hazard strip on the floor before it and one
  // on the lift's sill at the other end
  for (const y of [7.5, 8.5]) props.push(["hazardStrip", 1.1, y, 0, 0], ["hazardStrip", 31.88, y, 0, 0]);
  // the washroom (S3): its sign, a lit door, toilets on the back wall, basins on the east wall
  props.push(["signBox", X0(3) + 0.5, 8.85, -PI / 2, 1.02]);
  props.push(
    ["toiletT", 11.45, 12.83, -PI / 2],
    ["toiletT", 12.55, 12.83, -PI / 2],
    ["basinT", 12.9, 10.6, PI],
    ["basinT", 12.9, 11.4, PI],
    ["bucket", 11.3, 11.5, 0],
    ["binS", 11.35, 10.45, 0],
  );
  lamps.push({ x: 12, y: 11.5, z: 1.0, r: 2.8, i: 0.8, c: [210, 230, 255], hang: true, cone: false });
  // a runner's bedroll against the south wall in the dark stretch, a steam leak with a bin and a bucket, a patched panel
  props.push(
    ["bedroll", 21.9, 8.88, -PI / 2],
    ["pipeJoint", 25, 8.84, -PI / 2],
    ["binS", 24.3, 8.78, 0],
    ["bucket", 25.5, 8.62, 0],
    ["scrap", 24.6, 8.3, 1],
    ["cable", 22, 7.12, PI / 2, 0.525],
  );
  // ---- wear: a runners' ship held together with patches; every broken thing has a cause (the old pipe leaks, the lamps are on the
  // same bad circuit, what nobody can afford to move stays where it was dumped). Everything sits against a wall or in a corner:
  // the two lanes (y 7.5 and y 8.5) stay clear for people and scenes. ----
  props.push(
    // the pipe above the washroom door weeps onto the deck; a bucket would be too tidy
    ["puddle", 6.55, 8.62, 0],
    // the steam leak's runoff and the bucket's overspill
    ["puddle", 25.3, 8.45, 0.4],
    // the hall's west end, where nobody goes: scrap swept up against the sealed bulkhead
    ["scrapHeap", 1.45, 7.35, 0.3],
    ["scrap", 1.9, 8.8, 2],
    ["cup", 1.5, 8.4, 0],
    // the washroom's old basin leak, run off into the corner
    ["puddle", 12.3, 10.95, 0.5],
    // a hanging cable where the lamp circuit burnt out, and a loose one on the south wall
    ["cable", 19.2, 8.89, -PI / 2, 0.525],
    ["cable", 4.6, 8.89, -PI / 2, 0.525],
    // trash that missed the bin, a dropped charge pack, a broom nobody puts back
    ["package", 29.6, 9.5, 1.2],
    // cargo dumped in the lobby's south-east corner when the lift stopped taking it (Odd sweeps the north side)
    ["cargoBox", 31.5, 9.45, 0.1],
    ["cargoBox", 31.52, 9.47, 0.4, 0.66],
    ["crateStack", 30.8, 9.62, -0.5],
  );
  // ---- furnish the berths you can see into (the shut ones are bare floor behind locked doors) ----
  for (const k of FURNISHED_N) {
    const r = berth("N", X0(k)),
      x0 = X0(k);
    r.west("bed", 3.55);
    r.back("desk", 1.35);
    r.put("chairS", 1.3, 3.65, (-PI / 2) * -1); // pulled in to the desk (whoever sits there reaches its top)
    r.back("windowSlot", 1.3, 0.52);
    r.west("locker", 1.35);
    if (k % 2) r.east("wallShelf", 3.0, 0.72);
    else r.back("wallShelf", 0.5, 0.7);
    r.east("poster", 2.0, 0.5);
    r.put("deskLamp", 1.45, 3.82, -PI / 2, 0.34);
    if (k === 5) r.put("cup", 1.12, 3.83, 0, 0.34);
    lamps.push({ x: x0 + 1, y: 4.5, z: 1.0, r: 3, i: k === 8 ? 0.5 : 0.8, c: AMBER, cone: false });
  }
  for (const k of FURNISHED_S) {
    const r = berth("S", X0(k)),
      x0 = X0(k);
    r.east("bed", 3.5);
    if (k !== 6) {
      r.back("desk", 1.3);
      r.put("deskLamp", 1.45, 3.82, -PI / 2, 0.34);
    }
    if (k === 4) r.put("chairS", 1.25, 2.6, PI);
    else if (k !== 6) r.put("chairS", 1.3, 3.65, PI / 2);
    r.back("windowSlot", 1.3, 0.52);
    r.west("locker", 1.35);
    r.west("framePic", 2.4, 0.55);
    if (k % 2) r.back("wallShelf", 0.5, 0.7);
    else r.east("wallShelf", 2.6, 0.72);
    if (k === 4) r.put("binS", 0.4, 3.6, 0);
    lamps.push({ x: x0 + 1, y: 11.5, z: 1.0, r: 3, i: 0.8, c: AMBER, cone: false });
  }
  // dice (S6): a small round table in the middle of the room, a chair on each side, as close as the bar's (forearms on the top, knees under it)
  props.push(["tableR", 21.0, 11.6, 0], ["chairS", 21.0, 11.36, PI / 2], ["chairS", 21.0, 11.84, -PI / 2]);
  // ---- your room, Berth 31 (S2): bed on the east wall with its head to the back, a shelf over it, a desk with its lamp under a window
  // on the back wall, a chair, the locker by the door; the bathroom behind a door in the back wall, its own small tiled room
  {
    const r = berth("S", X0(2));
    r.east("bed", 3.5);
    r.east("wallShelf", 3.0, 0.78);
    r.east("poster", 2.0, 0.5);
    r.back("desk", 1.35);
    r.put("deskLamp", 1.5, 3.82, -PI / 2, 0.34);
    r.put("cup", 1.2, 3.84, 0, 0.34);
    r.back("windowSlot", 1.35, 0.52);
    r.put("chairS", 1.3, 3.2, PI / 2);
    r.west("locker", 1.35);
    r.west("jacket", 1.95, 0.3);
    r.west("framePic", 2.9, 0.55);
    r.east("noticeSlip", 1.05, 0.55); // the rent notice by the door (the level's `reads`: E reads it)
    lamps.push({ x: 8.9, y: 11.4, z: 1.05, r: 3.2, i: 1.0, c: [255, 190, 120], cone: false });
    lamps.push({ x: 9.35, y: 12.6, z: 0.5, r: 1.6, i: 0.9, c: [255, 200, 130], hang: true, cone: false }); // the desk lamp's pool
    // the bathroom (8, 14): toilet against the south wall, basin and mirror cabinet on the east wall, a towel rail on the west wall
    props.push(
      ["toiletT", 8.5, 14.83, -PI / 2],
      ["basinT", 8.9, 14.3, PI],
      ["mirrorCab", 9.0, 14.3, PI, 0.52],
      ["towelRail", 8.06, 14.4, 0, 0.4],
    );
    lamps.push({ x: 8.5, y: 14.5, z: 1.0, r: 2.4, i: 0.9, c: [200, 225, 210], hang: true, cone: false });
    tilesN.push([7, 14], [9, 14], [8, 15]);
  }
  // a footlocker against the back wall of the shut berth at the far end (its lock and the chest: `locks`, `chests` below)
  props.push(["chest", X0(8) + 1.3, 12.62, -PI / 2]);
  // ---- the lobby: a call panel, a bin, a lit sign over the lift; the light you see from your door ----
  props.push(["liftPanel", 31.984, 6.5, PI, 0.33], ["binS", 29.35, 9.7, 0], ["signBox", 31.96, 7.98, PI, 1.1]);
  lamps.push(
    { x: 30.5, y: 7.5, z: 1.5, r: 5.5, i: 2.1, c: WARM, cone: false },
    { x: 30.5, y: 8.9, z: 1.5, r: 3.5, i: 1.0, c: AMBER, cone: false },
  );
  // the lift walls: brushed steel round the car and its door frames
  tilesL.push([33, 6], [34, 6], [33, 9], [34, 9], [35, 7], [35, 8], [32, 6], [32, 9], [35, 6], [35, 9]);
  lamps.push(
    { x: 1.8, y: 8, r: 3, i: 0.3, c: COLD },
    { x: 19, y: 8, r: 4, i: 0.2, c: COLD, fl: 1 }, // the dead stretch: a cold, failing glow
    { x: 22.5, y: 8, r: 3, i: 0.14, c: COLD },
  );
  addLevel({
    id: "berth-row",
    name: "Berth Row",
    w: 37,
    h: 16,
    rects,
    doors,
    pairs: car.pairs,
    doorStyle: "frame",
    tiles: {
      L: tilesL,
      N: tilesN,
      F: [
        [0, 7],
        [0, 8],
      ],
    }, // L brushed lift steel; N the bathroom's green tiles; F the sealed bulkhead at the west end
    doorTex: { "*": "K", "32,7": "L", "32,8": "L" }, // cell doors on the row; the lift's own steel door
    props,
    lamps,
    setups: [{ name: "Berth Row", foes: [] }],
    spawn: [9.25, 12.2, PI], // your berth, beside the bed, facing across the room (the wake turns you to the door)
    walls: "berth",
    ceil: 1.2, // berths 2.6 m
    ceils: [
      [1, 7, 28, 8, 1.4], // the hall 3.1 m
      [29, 6, 31, 9, 1.6], // the lobby, a little higher
    ],
    air: { fog: 0.35, dens: 0.16, fc: [22, 28, 40], hi: 0.35, hr: 0.35, lc: AMBER },
    amb: 0.95,
    gain: 3,
    warm: 0.55, // lamplight turns lit surfaces amber (levelWash in js/13-walkview.js)
    warmHue: [1.42, 0.9, 0.5],
    seed: 3131,
    dress: 0,
    dust: 160,
    // what the intro (js/18u-intro.js) and the life system (js/18v-life.js) read
    holds, // doors held open, shut or part open: [x, y, 0..1] (every berth door is one)
    unlocked: UNLOCKED, // shut doors E opens (the rest say "Locked."; js/18v-life.js)
    // two shut berths with real locks (js/18wg-hands.js); a footlocker in the far one
    locks: [
      { x: X0(5), y: 9, tier: 1, n: "Shut berth" },
      { x: X0(8), y: 9, tier: 2, n: "Shut berth" },
    ],
    chests: [{ x: X0(8) + 1.3, y: 12.4, n: "Footlocker", items: { pick1: 1, cells: 6, stim: 1 } }],
    lift: { ...car.lift, to: "well" },
    fx: [
      { k: "steam", x: 25, y: 8.5, z: 0.55, dir: [0, -1, 0.1], rate: 45, speed: 0.9, haze: 0.8 }, // a leak at the pipe joint
      { k: "sparks", x: 23.5, y: 8.9, z: 0.6, dir: [0, -1, 0.5], every: [0.7, 2.6], n: 6 }, // the door that sticks
      { k: "sparks", x: 22, y: 7.15, z: 0.6, dir: [0, 1, 0.6], every: [1.2, 3.4], n: 4 }, // a wall panel being patched
      { k: "drip", x: 25.5, y: 8.62, z: 0.9, every: [1.4, 2.2] }, // a drip into the bucket
      { k: "drip", x: 6.55, y: 8.62, z: 0.8, every: [2.2, 4] }, // the vent's old condensation, onto the deck
    ],
    life: "berth-row",
    // the intro (js/18u-intro.js): your door (where E is, the cell), where you stand to meet Hob, the locker, the quest's goal
    intro: {
      door: { x: 8.5, y: 9.55 },
      doorCell: [8, 9],
      stand: [8.5, 10.3, -PI / 2],
      closet: { x: 8.55, y: 10.4 },
      closetProp: "locker",
      // the character builder (js/18ua-looks.js): where you stand at the bathroom's mirror cabinet (x, y, facing), and its glass
      // (the middle of its face x, y, its width, bottom and top), which faces west
      mirror: { stand: [8.32, 14.3, -0.12], glass: [8.968, 14.3, 0.19, 0.536, 0.817] },
      goal: { x: 31.5, y: 7.9 },
    },
    // the rent slip on the east wall of Berth 31, by the door (js/18wa-reads.js): Hob is named before he knocks
    reads: [
      { x: 9.85, y: 10.05, ask: "Read the notice", note: "BERTH 31 · RENT: 3 WEEKS LATE · SETTLE WITH THE ROW KEEPER · HOB" },
    ],
    market: { hob: { x: 8.5, y: 8.3, fa: PI / 2 }, hide: [[1.5, 7.6]] },
    people: [
      {
        id: "hob",
        name: "Hob",
        role: "landlord",
        voice: { of: "old", f: 98, mouth: 0.5 },
        calls: ["Open up, kid.", "Rent, kid. Today."],
        wear: {
          glove: null, // bare hands: you see what they do
          skin: 4,
          hair: 13,
          style: "monk",
          suit: 14,
          dark: 15,
          acc: 12,
          belt: 15,
          build: 2,
          belly: 2,
          brow: "thin",
          mouth: 3,
        },
        tasks: [{ at: "hob", act: "watch", t: [999, 999] }],
        bonds: {},
      },
    ],
  });
})();

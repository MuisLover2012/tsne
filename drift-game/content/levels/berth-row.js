// ===== Level: Berth Row, the hallway of the Holdfast's berths, with your room (Berth 31) in it and the lift at its end =====
// One level, no loading between your door and the lift: a long cold hallway three cells wide, a cell door every four cells on
// both sides with a small amber lamp by each, little rooms behind the open ones (a bunk, a stool, a nook), a dead stretch
// of lamps, a steam leak, a door stuck half open spitting sparks, a drip and a bucket, rubbish. At the east end the lift.
// Registered twice: `berth-row` and `berth` are the same place. Who is where, and what happens, is `life` (content/life/berth-row.js
// holds the scene scripts; js/18v-life.js plays them) and `intro` (js/18u-intro.js). Format: content/README.md.
(() => {
  const AMBER = [255, 168, 92],
    COLD = [110, 140, 190],
    DOORS_N = [4, 8, 12, 16, 20, 24, 28, 32], // door x of each berth, north and south side
    OPEN_N = [12, 20, 28], // north berths with the door held open (somebody inside)
    OPEN_S = [4, 12, 16, 24], // south berths held open (8 is yours)
    HOLD_S = { 28: 0.45 }, // a door stuck half open
    UNLOCKED = [[20, 9], [32, 9]]; // shut berths you can open with E (empty rooms); every other shut door says "Locked."

  const rects = [[1, 6, 35, 8], [37, 6, 39, 8]],
    doors = [[36, 7]],
    holds = [],
    props = [],
    lamps = [];
  // the berths: a room 3 wide and 4 deep behind each door, a plate beside each door with a lamp
  const bunkOf = { 4: "bunkB", 8: "bunk", 12: "bunkC", 16: "bunkB", 20: "bunk", 24: "bunkC", 28: "bunkB", 32: "bunk" };
  for (const dx of DOORS_N) {
    const x0 = dx - 1;
    rects.push([x0, 1, x0 + 2, 4], [x0, 10, x0 + 2, 13]);
    for (const [side, y, open] of [
      ["N", 5, OPEN_N.includes(dx)],
      ["S", 9, OPEN_S.includes(dx) || dx === 8 || dx in HOLD_S],
    ]) {
      // every berth door is a real sliding door; the shut ones are held shut (hold 0) until a life scene or you open them
      doors.push([dx, y]);
      holds.push([dx, y, open ? (side === "S" && dx in HOLD_S ? HOLD_S[dx] : dx === 8 && side === "S" ? 0 : 1) : 0]);
      // the amber lamp by the door, on the row side
      const ly = side === "N" ? 6.09 : 8.91,
        lx = dx + 1.22;
      props.push(["doorlamp", lx, ly, side === "N" ? PI / 2 : -PI / 2, 0.5]);
      if (!(dx >= 22 && dx <= 26)) lamps.push({ x: lx, y: side === "N" ? 6.4 : 8.6, z: 0.62, r: 2.8, i: 1.6, c: AMBER, hang: true, cone: false, fl: (dx === 16 && side === "S") || (dx === 20 && side === "N") ? 1 : 0 });
    }
  }
  // furnish the berths (north rooms face south, south rooms face north); yours (S 8) is the fullest
  const furnish = (dx, side) => {
    const n = side === "N",
      x0 = dx - 1,
      yb = n ? 1 : 13.99;
    if (dx === 8 && !n) return;
    props.push([bunkOf[dx], x0 + 0.5, n ? 1.9 : 12.1, PI / 2]);
    props.push(["stool", x0 + 2.2, n ? 3.5 : 10.5, 0]);
    if (dx % 8 === 4) props.push(["tableS", x0 + 2.2, n ? 2.3 : 11.7, 0]);
    if (dx % 12 === 4) props.push(["bucket", x0 + 2.4, n ? 1.4 : 13.4, 0]);
  };
  for (const dx of DOORS_N) for (const s of ["N", "S"]) if (!(s === "S" && (dx === 12 || dx === 24 || dx === 8))) furnish(dx, s);
  // the washroom (south 12): two steel toilets, a basin, a bucket; and a berth where two play dice at a small table (south 24)
  props.push(["toilet", 11.5, 13.5, -PI / 2], ["toilet", 12.6, 13.5, -PI / 2], ["basin", 13.85, 12.2, PI], ["bucket", 11.6, 10.5, 0], ["scrap", 13.0, 11.2, 2]);
  props.push(["bunkC", 23.5, 12.1, PI / 2], ["tableS", 24.5, 11.2, 0], ["stool", 24.5, 10.45, 0], ["stool", 24.5, 12.0, 0], ["bucket", 25.5, 13.4, 0]);
  // ---- your room, Berth 31 (south, x 7..9, y 10..13) ----
  props.push(
    ["bunk", 7.45, 10.95, PI / 2],
    ["tableS", 9.2, 11.55, 0],
    ["stool", 9.2, 12.25, 0],
    ["closet", 7.35, 13.1, -PI / 2],
    ["toilet", 9.45, 13.5, -PI / 2],
    ["basin", 9.85, 12.5, PI],
    ["scrap", 9.4, 13.0, 0.5],
    ["chest", 9.5, 10.5, 0],
  );
  props.push(["pendant", 9.2, 11.55, 0]);
  lamps.push({ x: 9.2, y: 11.55, z: 0.97, r: 3.2, i: 1.5, c: [255, 190, 120], hang: true, cone: false }); // your one dim lamp, a bare bulb on its cord
  // ---- the row: pipes, rails, rubbish, decay ----
  for (const x of [2.5, 5.5, 9.5, 12.5, 16.5, 19.5, 23.5, 27.5]) props.push(["pipeH", x, 5.2, PI / 2, 0.72]);
  props.push(["pipeJoint", 18, 5.45, PI / 2], ["cable", 22.5, 7, 0.4, 0.2], ["cable", 26.4, 6.4, 1.2, 0.35]);
  props.push(["bucket", 30.6, 8.55, 0], ["scrap", 14.2, 8.5, 1], ["scrap", 25.4, 6.4, 2], ["scrap", 33.3, 8.6, 0.3], ["crate", 2.4, 6.5, 0.2], ["barrel", 34.6, 6.3, 0]);
  props.push(["crate", 34.3, 8.4, 0.5]);
  // ---- the lift (x 37..39, y 6..8): rails round the walls, strips, the panel on the back wall ----
  for (const x of [37.5, 38.5, 39.5]) {
    props.push(["rail", x, 6.12, PI / 2 + PI / 2, 0.42], ["rail", x, 8.88, PI / 2 + PI / 2 + PI, 0.42]); // a rail along both side walls
    props.push(["strip", x, 6.1, 0, 0.82], ["strip", x, 8.9, PI, 0.82]); // amber strips above them
  }
  const lights = [
    { k: "pulse", x: 38, y: 7, r: 4, i: 1.6, c: [255, 190, 110], hz: 1.5, live: false }, // lamps passing in the lift shaft (lift ride)
  ];
  lamps.push(
    { x: 38, y: 7, r: 3.4, i: 0.95, c: AMBER, z: 0.9, hang: true, cone: false },
    { x: 6, y: 7, r: 4, i: 0.22, c: COLD },
    { x: 14, y: 7, r: 4, i: 0.2, c: COLD },
    { x: 20, y: 7, r: 3.5, i: 0.16, c: COLD, fl: 1 },
    { x: 33, y: 7, r: 4, i: 0.3, c: COLD },
  );
  addLevel({
    id: "berth-row",
    name: "Berth Row",
    w: 41,
    h: 15,
    rects,
    doors,
    tiles: {
      L: [[40, 6], [40, 8], [36, 6], [36, 8], ...[37, 38, 39].flatMap(x => [[x, 5], [x, 9]])],
      P: [[40, 7]],
    },
    doorTex: { "*": "K", "36,7": "L" }, // cell doors on the row; the lift's own steel door
    props,
    lamps,
    lights,
    setups: [{ name: "Berth Row", foes: [] }],
    spawn: [8.25, 10.9, 0.9], // your berth, by the bunk, facing into the room (the wake turns you to the door)
    walls: "berth",
    ceil: 1,
    air: { fog: 0.35, dens: 0.16, fc: [22, 28, 40], hi: 0.35, hr: 0.35, lc: AMBER },
    amb: 1.25,
    gain: 3,
    warm: 0.4, // lamplight turns lit surfaces amber (js/13-walk.js)
    seed: 3131,
    dress: 0,
    dust: 160,
    // what the intro (js/18u-intro.js) and the life system (js/18v-life.js) read
    holds, // doors held open, shut or part open: [x, y, 0..1] (every berth door is one)
    unlocked: UNLOCKED, // shut doors E opens (the rest say "Locked."; js/18v-life.js)
    lift: { door: [36, 7], at: [38, 7], panel: [39.7, 7], arrive: [38, 7, PI], to: "well", lights: [0] },
    fx: [
      { k: "steam", x: 18, y: 5.9, z: 0.55, dir: [0, 1, 0.1], rate: 45, speed: 0.9, haze: 0.8 }, // a leak at the pipe joint
      { k: "sparks", x: 28.5, y: 9.1, z: 0.6, dir: [0, -1, 0.5], every: [0.7, 2.6], n: 6 }, // the stuck door
      { k: "sparks", x: 26.3, y: 5.2, z: 0.6, dir: [0, 1, 0.6], every: [1.2, 3.4], n: 4 }, // a wall panel being patched
      { k: "drip", x: 30.6, y: 8.55, z: 0.9, every: [1.4, 2.2] }, // a drip into the bucket
    ],
    life: "berth-row",
    // the intro (js/18u-intro.js): your door (where E is, the cell), where you stand to meet Hob, the closet, the quest's goal
    intro: {
      door: { x: 8.5, y: 9.6 },
      doorCell: [8, 9],
      stand: [8.5, 10.3, -PI / 2],
      closet: { x: 7.6, y: 12.7 },
      goal: { x: 36.5, y: 7.5 },
    },
    market: { hob: { x: 8.5, y: 8.3, fa: PI / 2 }, hide: [[1.5, 7]] },
    people: [
      {
        id: "hob",
        name: "Hob",
        role: "landlord",
        voice: { of: "old", f: 98, mouth: 0.5 },
        calls: ["Open up, kid.", "Rent, kid. Today."],
        wear: { skin: 3, hair: 12, style: "short", beard: 12, bst: "full", suit: 14, dark: 15, acc: 4, belt: 4, build: 2, coat: true, brow: "thick", strap: 15 },
        tasks: [{ at: "hob", act: "watch", t: [999, 999] }],
        bonds: {},
      },
    ],
  });
  LEVELS.berth = LEVELS["berth-row"];
})();

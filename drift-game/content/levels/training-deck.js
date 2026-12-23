// ===== Level: the training deck, one hand-made deck to test moving, stealth and guards in =====
// West: a bare room with the console you start next to. Two ways east: a short hall through the north door, or the long
// narrow corridor through the south door. East: a hall with pillars, crates and a low wall to hide behind.
// North-east: the gallery, dark aisles of tall racks swept by a searchlight on a gantry. South: the yard, a wide floor
// of pillars and crates whose lamps black out and stutter back on in turn. Red alarm beacons flash once the alarm is up,
// and every guard carries a torch. The console cycles the guard setups (one to eight guards) and puts everything back.
// Only data lives here: the layout, lamps, guards and people. The code that builds a level from it is js/06-level.js;
// the format is described in content/README.md.
(() => {
  // lamp colours: cold work light and warm lived-in light
  const COLD = [150, 190, 255],
    WARM = [255, 190, 120];
  // the guards, by name. duties: their loop of tasks; patrol: a plain route (Vel in the one-guard setup); heavy: armoured.
  // temper: how each fights (reckless, tactical, timid, steady), rank: how well drilled (0..1), net: the radio net it's on
  // (a body found alerts everyone on the finder's net: the hall and gallery are one net, the yard another; 13n, 13o)
  const HALL = { net: "hall" },
    YARD = { net: "yard" };
  const VEL = {
      ...HALL,
      temper: "steady",
      name: "Vel",
      x: 21.5,
      y: 6,
      fa: PI / 2,
      duties: ["w:21.5,6", "w:21.5,11", "crates", "w:14.5,11", "w:14.5,5", "talk:hall:0"],
    },
    ROOK = {
      ...HALL,
      temper: "reckless",
      rank: 0.4,
      name: "Rook",
      x: 26,
      y: 3,
      fa: PI,
      duties: ["hallConsole", "barrels", "talk:hall:1", "w:26,12"],
    },
    SABLE = {
      ...HALL,
      temper: "timid",
      rank: 0.45,
      name: "Sable",
      voice: "woman",
      x: 27.5,
      y: 15.5,
      fa: -2.4,
      duties: ["corner", "hallWatch"],
    },
    TEO = {
      ...HALL,
      temper: "tactical",
      rank: 0.6,
      name: "Teo",
      x: 31.5,
      y: 5.5,
      fa: 0,
      duties: ["galConsole", "w:43,5.5", "w:31.5,5.5", "galWatch"],
    },
    BRASK = {
      ...YARD,
      temper: "reckless",
      rank: 0.55,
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
    MARA = { ...HALL, temper: "timid", name: "Mara", voice: "woman", x: 42, y: 8.5, fa: PI, duties: ["galEnd"] },
    QUILL = {
      ...YARD,
      temper: "steady",
      rank: 0.6,
      name: "Quill",
      heavy: true,
      x: 40.5,
      y: 28,
      fa: PI,
      duties: ["yardRest", "yardWatch", "talk:yard:0"],
    },
    IVO = {
      ...YARD,
      temper: "tactical",
      name: "Ivo",
      x: 27.5,
      y: 25,
      fa: PI / 2,
      duties: ["yardConsole", "w:27.5,25", "talk:yard:1", "w:39,19"],
    };
  // two other crews to fight in the hall, to feel the difference rank makes (the console's last two setups):
  // outer-fleet scavengers, untrained and loud, and the elite guard, drilled and methodical
  const SCAV = { net: "scav", rank: 0.1, wear: { suit: 7, dark: 15, acc: 4, belt: 14, helmet: 14, visor: 19, pack: 15 } },
    ELITE = { net: "elite", rank: 0.9, wear: { suit: 15, dark: 0, acc: 10, belt: 14, helmet: 15, visor: 27, pack: 0 } },
    crew = (base, list) =>
      list.map(([name, temper, x, y, fa, duties, heavy]) => ({ ...base, name, temper, x, y, fa, duties, heavy })),
    HALL_SPOTS = [
      [15, 3, 0, ["w:15,3", "w:15,12", "crates"]],
      [26, 3, Math.PI, ["hallConsole", "barrels"]],
      [27.5, 15.5, -2.4, ["corner", "hallWatch"]],
      [21.5, 6, Math.PI / 2, ["w:21.5,6", "w:21.5,11"]],
      [20, 12, 0, ["crates", "w:24,12"]],
    ],
    squad = (base, names, tempers, heavy) =>
      crew(
        base,
        names.map((n, i) => [n, tempers[i], ...HALL_SPOTS[i], i === heavy]),
      ).map((g, i) => (i ? g : { ...g, rank: Math.min(1, base.rank + 0.1) })); // the first is the leader
  // cover: crates (waist high), stacks and racks (head high) and barrels; [model, x, y, facing]
  const props = [
    ["console", 1.35, 7.5, 0],
    ["console", 7.6, 1.35, PI / 2], // the runner's helm, by the airlock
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
    ["chest", 5.5, 1.35, PI / 2], // chests to take from and store in (18g)
    ["chest", 32, 30.6, -PI / 2],
    ["crateM", 14, 1.7, 0], // cargo bins: stash spots for bodies
    ["crateM", 13.7, 15.3, 0],
    ["crateM", 43.4, 29.3, 0],
    ["stack", 25.5, 14.6, 0],
    ["crate", 3, 3, 0],
    // heavy cover (js/13p-break.js): armoured blocks that take about two magazines to break
    ["barrier", 5.2, 6.3, 0], // one by the start to try
    ["barrier", 24, 12.6, 0],
    ["barrier", 29, 24.6, 0],
    ["barrier", 38.5, 22.4, 0],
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
  for (const y of [3.4, 7.6]) for (let x = 31.5; x < 44; x += 0.9) if ((x | 0) % 4 !== 3) props.push(["stack", x, y, 0]);
  // the low wall in the east hall: a row of crates, waist high, with a gap to walk through
  for (let x = 14.4; x < 19; x += 0.8) if (x < 16 || x > 17) props.push(["crate", x, 9.6, 0]);
  addLevel({
    id: "training",
    name: "Training room",
    coach: true, // it teaches: messages say what the guards are up to (09-ui coach)
    // size in cells; rects are the open floor [x0, y0, x1, y1], then doors and pillars as [x, y] cells
    w: 46,
    h: 32,
    rects: [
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
    ],
    doors: [
      [9, 5],
      [4, 10],
      [29, 5],
      [43, 11],
      [20, 17],
      [7, 20], // the market door, off the south corridor
    ],
    // how each part sounds (js/02b-acoustics.js): the decks are steel hull on metal plate; the south corridor is open
    // grating; the gallery is a padded store on rubber matting (dead quiet); the yard is a cargo bay that booms; the
    // market's stall is a wood-panelled shop, and past it the benches and planters stand on the dirt of a makeshift garden
    acoustics: {
      room: "hull",
      floor: "metal",
      zones: [
        { name: "corridor", r: [4, 11, 4, 13], floor: "grate" },
        { name: "corridor", r: [4, 14, 12, 14], floor: "grate" },
        { name: "corridor", r: [8, 15, 8, 24], floor: "grate" },
        { name: "corridor", r: [9, 24, 12, 24], floor: "grate" },
        { name: "gallery", r: [30, 1, 44, 10], room: "insulated", floor: "mat" },
        { name: "gallery", r: [43, 11, 43, 17], room: "insulated", floor: "mat" },
        { name: "yard", r: [13, 17, 44, 30], room: "bay" },
        { name: "shop", r: [1, 16, 6, 21], room: "warm", floor: "wood" },
        { name: "garden", r: [1, 22, 6, 30], room: "open", floor: "dirt" },
      ],
    },
    // pillars: machinery under pressure. Shoot one enough and it blows (js/13p-break.js)
    pillars: [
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
    ],
    props,
    // baked lamps: tight, bright pools with real darkness between them. c is the colour of the glow you see
    lamps: [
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
    ],
    // lights that move or change (13e-lights): the gallery searchlight, the yard's power cycle, the alarm beacons
    lights: [
      { k: "sweep", a: [31, 5.5], b: [44, 5.5], sp: 0.45, r: 3.2, i: 1.1, c: COLD },
      { k: "cycle", x: 16.5, y: 24.5, r: 5, i: 0.95, on: 7, off: 4, ph: 0, c: WARM },
      { k: "cycle", x: 27.5, y: 21.5, r: 5, i: 0.95, on: 6, off: 5, ph: 3, c: WARM },
      { k: "cycle", x: 38.5, y: 24.5, r: 5, i: 0.95, on: 8, off: 3, ph: 6, c: WARM },
      { k: "alarm", x: 27.5, y: 1.5, r: 3, i: 0.6, ph: 0, c: [255, 60, 50] },
      { k: "alarm", x: 13.5, y: 29.5, r: 3, i: 0.6, ph: 1.5, c: [255, 60, 50] },
      { k: "alarm", x: 43.5, y: 29.5, r: 3, i: 0.6, ph: 3, c: [255, 60, 50] },
      { k: "alarm", x: 30.5, y: 9.5, r: 3, i: 0.6, ph: 4.5, c: [255, 60, 50] },
    ],
    // where guards work (13f-duty): the spot they stand on, the way they face, what they do there and for how long
    // (near: once there, how far they step up to what they work at, so their hands reach it)
    work: {
      hallConsole: { x: 27.6, y: 2.25, fa: -PI / 2, near: 0.53, kind: "console", t: [8, 12] },
      hallWatch: { x: 18.6, y: 15.3, fa: -PI / 2, kind: "watch", t: [8, 12] },
      crates: { x: 21, y: 12.8, fa: PI / 2, kind: "inspect", t: [5, 8] },
      barrels: { x: 25.7, y: 8.5, fa: 0, kind: "rest", t: [9, 13] },
      corner: { x: 27.5, y: 15.5, fa: -2.4, kind: "watch", t: [12, 16] },
      galConsole: { x: 43.6, y: 2.25, fa: -PI / 2, near: 0.53, kind: "console", t: [8, 12] },
      galWatch: { x: 31, y: 9.4, fa: -0.3, kind: "watch", t: [8, 12] },
      galEnd: { x: 43.5, y: 9.3, fa: PI, kind: "watch", t: [10, 14] },
      yardConsole: { x: 14.2, y: 20.5, fa: PI, near: 0.48, kind: "console", t: [8, 12] },
      yardRest: { x: 40, y: 28.4, fa: PI, kind: "rest", t: [10, 14] },
      yardWatch: { x: 27.5, y: 19.6, fa: PI / 2, kind: "watch", t: [8, 12] },
    },
    // pairs of spots where two guards meet and talk, facing each other
    talks: {
      hall: [
        { x: 22.1, y: 6.8, fa: 0 },
        { x: 23.1, y: 6.8, fa: PI },
      ],
      yard: [
        { x: 32.5, y: 26.2, fa: 0 },
        { x: 33.5, y: 26.2, fa: PI },
      ],
    },
    // guard setups the console cycles through
    setups: [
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
      {
        name: "Scavenger crew: five, untrained",
        foes: squad(SCAV, ["Grub", "Tally", "Fen", "Dosk", "Hask"], ["reckless", "reckless", "timid", "steady", "reckless"], 4),
      },
      {
        name: "Elite guard: five, drilled",
        foes: squad(
          ELITE,
          ["Captain Oru", "Lisk", "Vane", "Sorrel", "Kade"],
          ["steady", "tactical", "tactical", "timid", "reckless"],
          4,
        ),
      },
    ],
    // stash spots: drag a body here and E hides it for good (13m)
    stash: [
      { x: 14, y: 1.7, n: "cargo bin" },
      { x: 13.7, y: 15.3, n: "cargo bin" },
      { x: 43.4, y: 29.3, n: "cargo bin" },
    ],
    // chests: E opens one to take what's in it and store what you carry (18g)
    chests: [
      { x: 5.5, y: 1.35, n: "Your footlocker", guns: true }, // every gun: take one as your main gun
      { x: 32, y: 30.6, n: "Supply chest", items: { cells: 24, stim: 1, seal: 1 } },
    ],
    // a bench to wait on: the station clock moves on a few hours (13n)
    wait: { x: 1.9, y: 27.6, n: "Bench" },
    setupStart: 5, // the setup a new game starts on: seven guards, to test against
    // ---- the market's people (13j-people): where they do things, and who they are ----
    // spots: where a task is done and which way the person faces there
    market: {
      stall: { x: 3.5, y: 17.9, fa: PI / 2 },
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
      tableA: { x: 3.35, y: 26.6, fa: 0 },
      tableB: { x: 5.05, y: 26.6, fa: PI },
      vend: { x: 5.65, y: 23.2, fa: 0 },
      // places to run to when it goes bad: the corners furthest from trouble
      hide: [
        [1.6, 17.6],
        [1.6, 29.4],
        [5.9, 29.6],
        [5.9, 21.5],
      ],
    },
    // what pairs of people say to each other on paired tasks (13j has the first ones; 13o adds these)
    pairLines: {
      "grell-saro": [
        ["Docks cut my shift again.", "So take mine. I've got better work."],
        ["What's in the crate, Saro?", "Nothing you saw. Drink up."],
        ["One more look from that warden...", "Easy. She's not worth it."],
      ],
    },
    // the people: role (vendor, guard, citizen), temper ("hothead": won't stand you in its face, takes the wrong word
    // badly; armed: draws instead of using its fists; 13o), goal (what it's after, it tells you if asked), what they wear, a loop of tasks (spot, what they do, for how long, with whom),
    // and how much each cares about the others (bonds, 0..1)
    people: [
      {
        id: "quay",
        name: "Mother Quay",
        voice: { of: "oldwoman", mouth: 0.6 }, // old, and talking through her face wrap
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
        voice: "low",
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
        voice: "high",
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
      {
        id: "grell",
        name: "Grell",
        voice: { of: "deep", mouth: 0.7 }, // a dockhand's mutter
        role: "citizen",
        temper: "hothead", // a dockhand with a short fuse: fists, no gun
        goal: "Docks keep cutting my shifts. One more cut and somebody's paying for it.",
        wear: { skin: 13, hair: 0, style: "buzz", suit: 15, dark: 14, acc: 6, belt: 14, build: 2, strap: 14 },
        calls: ["What are you looking at?", "Short shift again. Figures.", "Somebody owes me."],
        tasks: [
          { at: "tableA", act: "chat", with: "saro", t: [12, 16] },
          { at: "vend", act: "look", t: [5, 8] },
          { at: "round2", act: "walk", t: [1, 2] },
        ],
        bonds: { saro: 0.8, quay: 0.2 },
      },
      {
        id: "saro",
        name: "Saro",
        role: "citizen",
        temper: "hothead",
        armed: true, // carries a sidearm under the coat: draws it when it comes to a fight
        goal: "I move things nobody asks about. Pays better than the docks, and nobody cuts my shifts.",
        wear: { skin: 2, hair: 9, style: "short", suit: 5, dark: 15, acc: 13, belt: 15, coat: true, gun: 1, goggles: 14 },
        calls: ["Keep walking.", "Business is business.", "Nobody saw nothing."],
        tasks: [
          { at: "tableB", act: "chat", with: "grell", t: [12, 16] },
          { at: "round1", act: "walk", t: [1, 2] },
          { at: "door", act: "look", t: [4, 6] },
        ],
        bonds: { grell: 0.8 },
      },
    ],
    // where you start [x, y, facing], the wall textures, ceiling height and the air
    spawn: [2.5, 7.5, 0],
    walls: "ship",
    ceil: 1.45, // a high deck: walls run up past the doors
    // dramatic air: deep shadows (a darker base), cold dark haze, strong lamp glows
    air: { fog: 0.11, dens: 0.075, fc: [18, 23, 40], hi: 0.52, lc: [255, 196, 140] },
    amb: 0.8, // shadows you can still see into...
    gain: 2.45, // ...and bright pools
    warm: 0.3, // lit plate takes the lamps' amber, the shadows stay cold
    warmHue: [1.36, 0.95, 0.62],
    seed: 4117, // the random seed for the pipes and ducts on the walls
    dress: 0.22, // how much of the plain wall gets pipes and ducts
    // the console that cycles the guard setups and resets the deck
    console: { x: 1.6, y: 7.5, n: "Training console", hint: "The console behind you cycles the setup and resets the room." },
    // the airlock out to the hull (17-eva): where you use it, and the wall cell its door is drawn on
    airlock: { x: 4.5, y: 1.15, wall: [4, 0], fight: "hull-raid" },
    // the helm of your runner, docked outside (js/17c-flight.js): fly it, and the fight that finds you out there
    helm: { x: 7.6, y: 2, fight: "ladder" },
  });
})();

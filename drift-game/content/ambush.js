// ===== The ambush: what comes after the intro (the flow is js/18z-ambush.js, the people's scenes content/life/ambush.js) =====
// On the dock the man asks which ship is yours; you take him aboard Runner Seven and fly for the Concord. Ships with no
// lane lights come out of the dark: a fight you cannot win. The runner dies, the hit blows everyone apart inside her: you
// land in the cockpit behind its low wall, unseen; the man is thrown aft, where the boarders take him at once and carry
// him across to their big ship. Then you: take a gun from the footlocker, clear your own ship of the ones they left to
// strip her, cross to their ship on a spacewalk (more of them on the way) and fight on aboard. No goal for it yet.
// It all plays in first person, round you, with no cutscenes: the people act in life scenes (content/life/ambush.js).
// Only data here: the words, the fight in space, the crossing, and the levels (your runner at her berth, boarded, their ship).
(() => {
  // the boarders' looks (the spacers of the opening, js/18n-scenes.js opening3), as guard gear: no helmet or visor over the breather
  const SP = { helmet: 0, visor: 0, bulk: false, mask: "breather", maskc: 0, goggles: 0, goggleGlow: 2, glove: 0 },
    LOOKS = [
      { ...SP, suit: 14, dark: 0, acc: 2, build: 2, collar: "high" },
      { ...SP, suit: 15, dark: 0, acc: 2, belt: 14, build: 1 },
      { ...SP, suit: 14, dark: 15, acc: 2, maskc: 15, build: 2, collar: "high", hood: 15 },
      { ...SP, suit: 15, dark: 0, acc: 2, belt: 0, build: 1, collar: "high" },
    ],
    // a boarder, as a guard of a level (js/06-level.js mkFoe)
    boarder = (name, x, y, fa, look, more = {}) => ({ name, x, y, fa, net: "spacers", rank: 0.55, wear: LOOKS[look], ...more });

  window.AMBUSH_DATA = {
    // the quest in the log while it runs: no goal yet, just where you are in it
    quest: {
      id: "ambush",
      n: "Dead in the lane",
      d: "They took the man and left you for dead. They were wrong about that.",
      steps: [
        "Take him up to the helm and cast off",
        "Survive",
        "Take a gun from the footlocker",
        "Clear your ship",
        "Cross to their ship",
        "Fight through their ship",
      ],
    },
    // the dock: your answer to "Which one is yours?", the black, and you're at Runner Seven's lock with him
    dock: { answer: "Berth four. The small one, with the patches.", fade: 1.2 },
    // aboard: he walks up to the bridge with you (life scene ambush-aboard, content/life/ambush.js); the helm casts off
    aboard: {
      level: "runner-launch",
      helm: { x: 22.2, y: 6.5, n: "Helm", a: "cast off" },
      step: "Take him up to the helm and cast off",
    },
    // the flight: where the runner starts (far up the lane, nose to the Concord), what he says on the way (seconds after you
    // cast off, before the fight comes), the fight, and how it ends whatever you do: after `doom` seconds of the fight the big
    // ship opens up on you (`flak`: damage a burst, a burst every `every` s)
    flight: {
      // casting off: she sits in the Holdfast's berth (stern in the clamps, nose out: `at`, `yaw`), the shot lasts about 5 s
      // (js/17m-dock.js), ends on the lane (`lane`: where, which way, how fast) and you have the stick; `delay` s later they come
      launch: { at: [-800, 65.8, 9], yaw: -Math.PI / 2, lane: { at: [-742, 18, 9], yaw: 0, speed: 24 } },
      delay: 26.5,
      // the lane (js/17n-lane.js): the Holdfast you left (an old yellow-green habitat hull, port on its flank), buoys in pairs
      // a `step` apart (`n` of them lit, either side of the lane's middle `mid`; after the hours `dead` dark ones, then none), and the hours that pass: `at` seconds
      // after you have the stick the picture dips to black (`fade` down and up, `dark` held, with `line`); the readout shows
      // `left` hours to the Concord, `passed` of them gone after the dip
      lane: {
        holdfast: { at: [-800, 111.6, 9], len: 260, seed: 4, port: [0, 0, 0] },
        buoys: { from: -690, step: 55, n: 14, spread: 16, dead: 6, mid: [18, 9] },
        hours: { at: 18, fade: [0.5, 0.6], dark: 1.5, line: "Four hours out. The dark stretch.", left: 6, passed: 4 },
      },
      fight: "ambush",
      view: "chase", // third person to start; V toggles the cockpit
      hull: 50, // her hull here (SHIP.max, 400, in other fights): she is a freighter's runner, not a fighter
      dmgMul: 1.5, // their bolts and seekers hit this many times harder than in other fights
      mercy: 1.6, // after a hit the next bolts pass through this long (SHIP.mercy, 0.25 s): a volley costs one hit, not the hull
      talk: [
        [2, "Runner", "Clear of the clamps. Six hours to the Concord, if the lanes stay quiet."],
        [7, "Stranger", "Then let them stay quiet."],
        [12, "Runner", "So what's in the box?"],
        [16, "Stranger", "No questions. That was the arrangement."],
        [23, "Stranger", "Runner. Something moved. Ahead, in the dark."],
      ],
      // the loss: she is crippled, not gone. `dur` s of it in the chase view (js/17o-cripple.js: the drive dies, she turns over,
      // the raiders break off), their big hull's lamps on at `lamps` s and its guns flash once more (`guns`, where on it), then
      // the black in `fade` s and the scene inside her starts (the blast)
      crippled: {
        dur: 3.5,
        fade: 0.5,
        lamps: 0.8,
        guns: [
          [3, -12, 8],
          [3, 22, 5],
          [3, 4, 14],
        ],
        say: "The drive's gone. She's turning over.",
      },
      doom: 70,
      flak: { dmg: 16, every: 0.45 },
      say: {
        doom: "The big hull wakes up. Every gun on it is on you.",
        wave: "More of them. They just keep coming.",
      },
    },
    // the blast, played in the world (life scene ambush-blast): you sit at the helm until the hit at `hit` s into it, then you
    // are thrown over `throw` s from the seat to behind the cockpit's low wall (`hide`) and held there, crouched, able to look,
    // while they take him; when the scene ends the four who stay become the level's guards and you're free
    // `peek`: [seconds after landing before you rise, seconds to rise, how crouched you stay (1 flat down, 0 standing)]
    // `black`: seconds after the hit: the picture starts to go [0], is black [1], starts to come back [2], is clear [3]
    // `dim`: seconds after the hit: sounds are down by `dimTo` (0..1 of normal) from [0] to [1], start to come back at [2], full at [3];
    //        `ring`: when the ringing starts, `tilt`: how far the view leans as you come to (degrees), easing level by black[3]+1
    // `duck`: scene-time windows [from, to] when a torch beam sweeps the cockpit: the hold lowers you flat (`duckIn`/`duckOut` s to go down/rise)
    blast: {
      seat: [22.75, 6.5, 0],
      hit: 4,
      throw: 0.7,
      hide: [22.25, 6.05, Math.PI - 0.2],
      peek: [3.4, 1.8, 0.3],
      black: [0.25, 0.6, 2.1, 4.8],
      dim: [0.1, 0.35, 2.4, 6],
      dimTo: 0.12,
      ring: 0.3,
      tilt: 9,
      duck: [
        [17.2, 19.6],
        [26.9, 31.8],
      ],
      duckIn: 0.35,
      duckOut: 0.6,
    },
    // after the blast: you come to behind the cockpit's low wall (where the scene leaves you); the rest is the level
    ship: {
      level: "runner-boarded",
      gun: { x: 20.75, y: 7.3, n: "Footlocker", a: "take your sidearm" },
      took: "Your sidearm, a charge pack, and the old pistol's weight. Good.",
      // the gun you got in the Well (content/quests/intro-gun.js), packed for the drive
      tookBy: {
        buy: "The pawn counter's old sidearm, packed in the footlocker with a charge pack. Older than the hull. It'll do.",
        haggle: "The pawn counter's old sidearm, eight cells' worth, and a charge pack. It'll do.",
        stolen: "The warden's sidearm, wrapped in a rag, and a charge pack. Someone is missing it. Not your problem now.",
      },
      clear: "Your ship is yours again. Their ship is right there: the lock, and across.",
      lock: [2.3, 6.5, Math.PI], // where you stand coming back in through the lock (or after going down out there)
      // the runner, dead in the lane, off their hull: where she hangs for the spacewalk (in the hull's cells)
      at: [70, 3, 2.6],
    },
    // their ship: in by the airlock on its hull, out of the spacewalk
    deck: {
      level: "spacer-deck",
      hatch: "Their airlock · cut in",
      in: "You cycle their lock by hand. Warm air, and voices somewhere ahead.",
      clear: "Quiet. Nobody left standing on this deck.",
      card: "To be continued",
    },
  };

  // the fight you lose: raiders with no lane lights (the opening's arrowheads), fast and hard-hitting, waves without end
  addShipFight({
    id: "ambush",
    name: "No lane lights",
    delay: AMBUSH_DATA.flight.delay,
    lane: AMBUSH_DATA.flight.lane,
    lamps: 0, // their big hull is dark until it opens up on you
    hull: AMBUSH_DATA.flight.hull,
    dmgMul: AMBUSH_DATA.flight.dmgMul,
    mercy: AMBUSH_DATA.flight.mercy,
    say: "Two drives in the dark, no lane lights. Coming straight at you.",
    ships: [
      { type: "cutter", model: "raider", at: [-480, 60, 30], skill: 0.85, hull: 260 },
      { type: "cutter", model: "raider2", at: [-470, -50, 20], skill: 0.85, hull: 260 },
      { type: "lancer", at: [-420, 10, 70], after: 12 },
      { type: "dart", at: [-430, 90, -20], after: 18 },
      { type: "dart", at: [-430, -90, -10], after: 18 },
    ],
    // each time all are down, the next wave comes out of the dark (js/18z-ambush.js)
    waves: [
      [
        { type: "cutter", model: "raider", at: [180, 40, 20], skill: 0.9, hull: 300 },
        { type: "cutter", model: "raider2", at: [180, -40, 30], skill: 0.9, hull: 300 },
        { type: "reaver", at: [220, 0, 60] },
      ],
      [
        { type: "warden", at: [200, 0, 40] },
        { type: "dart", at: [160, 60, 0] },
        { type: "dart", at: [160, -60, 0] },
      ],
    ],
  });

  // the crossing: their suits on the hull between your runner and their lock
  addEvaFight({
    id: "ambush-crossing",
    name: "The crossing",
    delay: 5,
    say: "Suits on their hull, between you and the lock. They've seen your hatch open.",
    foes: [
      { at: [48, 2, 4], suit: 64, look: "scav" },
      { at: [36, -4, 5], suit: 64, look: "scav" },
      { at: [24, 2, 4], suit: 120, look: "heavy" },
      { at: [12, -6, 3], suit: 64, look: "scav" },
    ],
  });

  // Runner Seven after the boarding: red emergency light, the helm dead, the low wall you came to behind, and the four they
  // left aboard to strip her. Her lock takes you out onto the hull, where she hangs off their ship
  const R = LEVELS.runner;
  addLevel({
    ...R,
    id: "runner-boarded",
    name: "Runner Seven, boarded",
    cabin: null, // the helm is dead, and there's no sleeping now
    view: null,
    props: [...R.props, ["lowBulk", 21.6, 5.6, Math.PI]],
    lamps: [
      ...R.lamps.filter(l => l.c !== R.lamps[R.lamps.length - 1].c),
      { x: 22, y: 6.4, r: 2.2, i: 0.7, c: [255, 50, 40], fl: "flicker" },
      { x: 16.4, y: 6.7, r: 2.6, i: 0.9, c: [255, 50, 40], fl: "flicker" }, // lights the machinery bay: what you watch from behind the wall
      { x: 11.2, y: 6.6, r: 2.4, i: 0.6, c: [255, 50, 40] },
      { x: 5.5, y: 6.5, r: 2.4, i: 0.5, c: [255, 50, 40], fl: "buzz" },
    ],
    setups: [
      {
        name: "Runner Seven, boarded",
        foes: [
          boarder("Spacer", 17.3, 6.5, Math.PI, 0, {
            patrol: [
              [17.3, 6.5],
              [15.6, 6.5],
            ],
          }),
          boarder("Spacer", 11.2, 6.3, 0, 1, {
            patrol: [
              [11.2, 6.3],
              [12.6, 6.6],
              [9.6, 6.6],
            ],
          }),
          boarder("Spacer", 5.6, 6.5, 0, 2, { temper: "reckless" }),
          boarder("Spacer", 2.6, 6.5, 0, 3, { heavy: true, temper: "steady" }),
        ],
      },
    ],
    spawn: [22.25, 6.05, Math.PI],
    chests: [],
    airlock: { ...R.airlock, fight: "ambush-crossing" },
    grade: 1,
    holds: [
      [8, 6, 1],
      [14, 6, 1],
      [18, 6, 1],
    ], // the hit jammed her inner doors open: from the cockpit you see down her length to the lock
    life: "runner-boarded", // the blast and the taking, played round you (content/life/ambush.js)
  });

  // Runner Seven at her berth, the way the intro hands over: you come in by the lock with him, he walks up to the bridge with
  // you (life scene ambush-aboard), and the helm casts off (js/18z-ambush.js)
  addLevel({
    ...R,
    id: "runner-launch",
    name: "Runner Seven",
    cabin: null,
    spawn: [2.4, 6.5, 0],
    life: "runner-launch",
  });

  // their ship inside: the training deck's hull (the deck ship you walk in the demo room), dark and red, crewed by spacers
  // who don't know you're coming. In by its airlock in the west room
  const T = LEVELS.training;
  addLevel({
    ...T,
    id: "spacer-deck",
    name: "Their ship",
    helm: null,
    console: null,
    people: [], // no market folk aboard a raider
    market: null,
    chests: [{ x: 32, y: 30.6, n: "Supply chest", items: { cells: 24, stim: 1, seal: 1 } }],
    props: T.props.filter(p => p[0] !== "console"),
    setups: [
      {
        name: "Their ship",
        foes: [
          boarder("Spacer", 21.5, 6, Math.PI / 2, 0, {
            patrol: [
              [21.5, 6],
              [21.5, 11],
              [14.5, 11],
              [14.5, 5],
            ],
          }),
          boarder("Spacer", 24.5, 8.2, Math.PI, 1, { temper: "tactical" }),
          boarder("Spacer", 31, 9.4, -0.3, 2, {
            patrol: [
              [31, 9.4],
              [43, 9.4],
            ],
          }),
          boarder("Spacer", 43.5, 2.5, Math.PI, 3, { heavy: true }),
          boarder("Spacer", 27.5, 19.6, Math.PI / 2, 0, {
            patrol: [
              [27.5, 19.6],
              [40, 28.4],
              [16, 26],
            ],
          }),
          boarder("Spacer", 33.5, 26.2, Math.PI, 1, { temper: "reckless" }),
          boarder("Spacer", 40, 22, Math.PI, 2, { heavy: true, temper: "steady" }),
        ],
      },
    ],
    setupStart: 0,
    spawn: [4.5, 1.8, Math.PI / 2],
    grade: 1,
  });
})();

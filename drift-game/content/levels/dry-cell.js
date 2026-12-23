// ===== Level: the Dry Cell, the bar at the bottom of the Well =====
// A small, poor, real bar: a short vestibule off the door, then one room built round a ROUND counter (four `barRound` quarters
// make the ring, stools round it, the bartender inside by a shelf of bottles, a big glowing ring light hung over it: the key
// light, so the Stranger standing at the counter's far side shows from the door). Round tables with chairs pulled in, two with
// people seated at them (forearms on the table); a small low stage with one musician on a high stool; a toilets door; the long
// window onto the fleet; the run-down details (a patched pane, a bucket under a drip, a dead lamp). Ceilings 1.5 (3.3 m);
// the vestibule a little lower. Who does what is life (content/life/dry-cell.js); the Stranger is a person (`people`) and
// `meet` says how you meet him (js/18u-intro.js). Format: content/README.md.
//
//   x:   0    1    2    3    4    5    6    7    8    9   10   11   12   13   14
//  y=1   #    #    #    #    [=== window onto the fleet, pane 10 patched ==============]  #
//  y=2   #    #    #    #    .    .    .    .    .    .    .    .   [stage]  .    #
//  y=3   #    #    #    #    .   (A)   .    .    .    .    .    .    .    .    #     A: the sleeper's table
//  y=4   #    #    #    #   vend .    .   ( ring of stools and counter )  .    .    .    #
//  y=5   #    #    #    #    .    .    .   [ #### BAR ####  ]  S    .   (D)   .    #     S: the Stranger; D: a leaner's table
//  y=6   #   DOOR  v    v    .    .    .   [ keep + shelf ]   .    .    .    .    .    #     door at (1,6), vestibule v
//  y=7   #    #    #    #    .    .    .    .    .    .    .   (C)   .    .    .    #     C: Kesh's card table (dead lamp over)
//  y=8   #    #    #    #    .   (B)   .    .    .    .    .    .    .    .    .    #     B: two muttering over cells
//  y=9   #    #    #    #    .    .    .  bucket .    .    .    .   crate  .    .    #
//  y=9   #    #    #    #    #    #    #    #    #    #    #   [WC]   #   #    #    #     toilets door at (12,10)
(() => {
  const AMBER = [255, 168, 92],
    STEEL = [120, 150, 190];
  const RING = [8, 5.5], // the round counter's middle
    KEEP = [8, 5.95], // the bartender stands inside, by the shelf
    BACK = [16.3, 6.7]; // the back room's table (content/life/cards-back.js has the same spot)
  const glass = [];
  for (let x = 4; x <= 12; x++) if (x !== 10) glass.push([x, 1]); // pane 10 is a steel patch (a wall cell)
  // a table with chairs round it: [table x, y, [angle, distance, turn] ...]; the chair's front faces the table. A chair
  // someone sits on is pulled right in (SEAT from the table's middle, its seat's front just under the top), so their
  // forearms lie on the table (content/life/dry-cell.js puts them at the same spots)
  const SEAT = 0.24;
  const chairs = (tx, ty, list) =>
    list.map(([a, d, f = 0]) => ["chairB", tx + Math.cos(a) * d, ty + Math.sin(a) * d, a + PI + f]);
  const props = [
    // the counter: four quarters of a ring, the lamp ring over it, a shelf of bottles in the middle, stools round it
    ["barRound", RING[0] + 0.5, RING[1] + 0.5, 0],
    ["barRoundB", RING[0] - 0.5, RING[1] + 0.5, PI / 2],
    ["barRound", RING[0] - 0.5, RING[1] - 0.5, PI],
    ["barRound", RING[0] + 0.5, RING[1] - 0.5, (3 * PI) / 2],
    ["lampRing", RING[0], RING[1], 0, 1.03],
    ["backShelf", RING[0], RING[1] - 0.2, PI / 2],
    ...[PI, (-3 * PI) / 4, -PI / 2, PI / 2].map(a => ["barStool", RING[0] + Math.cos(a) * 1.28, RING[1] + Math.sin(a) * 1.28, 0]),
    // round tables, A to D, chairs pulled in (some of them not quite square)
    ["tableR", 5.4, 3.3, 0], // A: the sleeper
    ...chairs(5.4, 3.3, [
      [PI, SEAT],
      [0, 0.55, 0.5],
    ]),
    ["tableR", 5.4, 7.5, 0], // B: two muttering over cells
    ...chairs(5.4, 7.5, [
      [PI, SEAT],
      [0, SEAT],
    ]),
    ["tableR", 10.6, 7.1, 0], // C: Kesh's cards, a dead lamp over it: four of them round it
    ...chairs(10.6, 7.1, [
      [PI / 2, SEAT],
      [PI, 0.27], // Vash's: a big one, pushed out a little
      [-PI / 2, SEAT],
    ]),
    // the back room: one round table under one low lamp, a chair each, and what a bar keeps: kegs, crates, the stove pipe
    ["tableCard", ...BACK, 0],
    ...chairs(...BACK, [
      [PI, 0.35], // Kesh's
      [0, 0.41], // yours
      [PI / 2, 0.35], // Vash's
      [-PI / 2, 0.35], // Imre's
    ]),
    ["pendant", ...BACK, 0, -0.08],
    ["barrel", 18.6, 4.5, 0],
    ["barrel", 18.6, 5.2, 0.4],
    ["barrel", 17.9, 4.45, 0.9],
    ["crateStack", 14.6, 4.6, 0],
    ["crate", 18.5, 8.3, 0.3],
    ["crateDump", 17.8, 9.4, 0],
    ["pipeRun", 18.95, 6.5, PI, 0.9],
    ["pipeRag", 14.6, 9.9, -PI / 2, 0.85],
    ["tableR", 11.5, 4.9, 0], // D: a leaner's, and the smoker sat at it
    ...chairs(11.5, 4.9, [[PI / 2, SEAT]]),
    // the stage in the corner: a low riser, a high stool on it, nothing else
    ["riser", 12.4, 2.55, 0],
    ["stoolHigh", 12.4, 2.5, 0, 0.156],
    // the lamps: a dead one over C, a lit one over each of A and B
    ["pendant", 10.6, 7.1, 0], // dead: no lamp under it
    ["pendant", 5.4, 3.3, 0],
    ["pendant", 5.4, 7.5, 0],
    ["pendant", 9.8, 6.4, 0], // lit, behind the Stranger: a rim of light on his cowl
    ["pendant", 12.0, 3.1, 0], // lit, over the stage
    // by the walls
    ["vending", 4.3, 4.7, 0],
    ["crate", 12.35, 8.45, 0.2],
    ["barrel", 12.45, 8.05, 0],
    ["bucket", 7.0, 8.45, 0], // under the drip
    // the hull's services run through the room: a pipe run high on the south wall, a round vent in the east wall
    ...[4, 5, 6, 7, 8, 9, 10].map(x => ["pipeRun", x + 0.5, 8.93, -PI / 2, 1.2]),
    ["ventRound", 12.97, 5.5, PI, 0.95],
    ["cable", 9.8, 2.2, 0.4, 0.625],
    ["cable", 10.2, 7.35, 1.2, 0.625], // the dead lamp over C: its wire left hanging
    // wear, warm and greasy rather than wet (DISARRAY.md): each cluster has a cause
    // the leak: a rag-wrapped pipe over a bucket in the back corner (fx and grime below)
    ["pipeRag", 7.0, 8.9, -PI / 2, 0.85],
    ["bucketLeak", 7.0, 8.45, 0],
    // the broken stool's seat, swept into the back corner with the empties and the trash
    ["scrap", 5.2, 8.7, 0.7],
    ["crateStack", 4.5, 8.0, 0],
    ["trashPile", 4.45, 8.65, 0.5],
    // cargo dumped by the toilets door, never taken back
    ["crateDump", 12.3, 8.85, 0],
    // the dead lamp's panel left open on the west wall, a dead screen cracked on the east
    ["panelOpen", 4.1, 2.7, 0, 0],
    ["screenCracked", 12.97, 3.9, PI, 0.6],
  ];
  addLevel({
    id: "dry-cell",
    name: "The Dry Cell",
    w: 20,
    h: 12,
    rects: [
      [4, 2, 12, 8], // the bar
      [2, 6, 3, 6], // the vestibule
      [11, 10, 11, 10], // behind the toilets door
      [14, 4, 18, 9], // the back room: stores, and Kesh's quiet table
    ],
    doors: [
      [1, 6],
      [11, 9],
      [13, 7], // the back room's door: shut until Imre takes you through it
    ],
    doorStyle: "frame",
    holds: [
      [11, 9, 0], // the toilets: shut ("Locked.")
      [13, 7, 0],
    ],
    locks: [{ x: 11, y: 9, tier: 1, key: "dryKey", n: "Toilets" }], // the barkeep keeps the key (js/18wg-hands.js)
    tiles: { L: [[10, 1]], ">": [[0, 6]] }, // the patched pane
    doorTex: { "*": "P" },
    glass,
    ceils: [
      [2, 6, 3, 6, 1.25],
      [14, 4, 18, 9, 1.2],
    ],
    props,
    lamps: [
      { x: RING[0], y: RING[1], r: 4.2, i: 2.0, z: 1.1, c: AMBER, hang: true, cone: false }, // the ring light: the key
      { x: 9.8, y: 6.4, r: 2.4, i: 1.8, z: 0.97, c: AMBER, hang: true }, // behind the Stranger
      { x: 8.5, y: 6.95, r: 2.2, i: 1.8, z: 1.0, c: AMBER, cone: false }, // a ceiling lamp over the counter on his side: lights his front
      { x: 5.5, y: 3.0, r: 2.2, i: 2.4, z: 0.95, c: AMBER, hang: true }, // over A, the window table: warm on its faces
      { x: 10.6, y: 7.1, r: 2.0, i: 1.6, z: 1.0, c: AMBER, cone: false }, // warm on the card table under the dead lamp
      { x: 5.4, y: 7.5, r: 1.8, i: 1.1, z: 0.95, c: AMBER, hang: true, fl: "buzz" }, // over B, stuttering
      { x: 12.0, y: 3.1, r: 2.0, i: 1.3, z: 0.97, c: AMBER, hang: true, fl: "flicker" }, // on the stage
      { x: 3.0, y: 6.5, r: 1.6, i: 0.5, z: 0.9, c: [200, 205, 150], hang: true, cone: false, fl: "dying" }, // the vestibule
      { x: 8, y: 2.0, r: 5.5, i: 0.45, c: STEEL }, // the cold light off the window
      { x: BACK[0], y: BACK[1], r: 2.4, i: 1.9, z: 0.8, c: AMBER, hang: true }, // low over the card table
      { x: 14.15, y: 7.5, r: 2.0, i: 3.0, z: 1.05, c: [235, 228, 205], cone: false }, // strong inside the back room's door: who stands in it is lit
    ],
    grime: [
      { k: "stain", wall: [7, 8, "s"], u: 0.5, z: 0.82, h: 0.8 }, // under the leaking pipe
      { k: "puddle", at: [7.0, 8.6], s: 0.5 },
      { k: "oil", at: [8.0, 7.9], s: 1.1 }, // where the barkeep's boot and the bottles drip
      { k: "stain", at: [5.4, 7.6], s: 1.0 }, // under B's table
      { k: "stain", at: [10.6, 7.2], s: 1.0 }, // under the dead lamp
      { k: "scorch", wall: [10, 8, "s"], u: 0.5, z: 0.7 }, // the lamp that shorted
      { k: "patch", wall: [5, 8, "s"], u: 0.5, z: 0.6, w: 0.5, h: 0.4, c: 14 },
      { k: "crack", wall: [12, 5, "e"], u: 0.4, z: 0.7, tape: true },
      { k: "dirt", wall: [6, 8, "s"], w: 3 },
    ],
    fx: [
      { k: "drip", x: 7.0, y: 8.45, z: 1.0, every: [1.5, 2.6] }, // a drip into the bucket
      { k: "sparks", x: 10.6, y: 7.1, z: 1.1, dir: [0, 1, 0.4], every: [4, 9], n: 3 }, // the dead lamp, now and then
    ],
    view: { ...LEVELS["runners-deck"].view, at: [8.5, 1] }, // the same window onto the fleet as the old club (loaded before this file)
    // where you can sit (js/18wd-seats.js): the free stools round the counter, the free chairs at the sleeper's and the leaner's
    seats: [
      ["stoolNW", RING[0] + Math.cos((-3 * PI) / 4) * 1.28, RING[1] + Math.sin((-3 * PI) / 4) * 1.28, 0.29],
      ["stoolN", RING[0], RING[1] - 1.28, 0.29],
      ["stoolS", RING[0], RING[1] + 1.16, 0.29], // (leaned in: your cup is under your nose)
      ["chairA", 5.95, 3.3, 0.1875, PI],
      ["chairD", 11.5, 5.14, 0.1875, -PI / 2],
      ["card", BACK[0] + 0.41, BACK[1], 0.22, PI], // yours at Kesh's quiet table
    ].map(([id, x, y, h, fa = Math.atan2(RING[1] - y, RING[0] - x)]) => ({ id, x, y, h, fa })),
    setups: [{ name: "The Dry Cell", foes: [] }],
    spawn: [2.6, 6.5, 0],
    arrive: [2.6, 6.5, 0], // where you stand coming in from the Well (the door behind you)
    insides: [{ cell: [0, 6], dir: [-1, 0], shop: "bar-stair-up", full: true }], // behind the door: the stair up (content/views/)
    exits: [{ x: 1.5, y: 6.5, to: "well", n: "The Well", verb: "go out" }], // E on the door: back out to the hall
    walls: "dry",
    ceil: 1.5,
    air: { fog: 0.3, dens: 0.12, fc: [26, 28, 38], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 0.45,
    gain: 3,
    warm: 0.5,
    warmHue: [1.5, 0.84, 0.48],
    seed: 913,
    dress: 0,
    dust: 300,
    life: "dry-cell",
    // meeting the man at the counter's far side (js/18u-intro.js; his words are INTRO_DATA.meet): who, how close, the card
    meet: {
      who: "stranger",
      near: 1.6,
      card: "To be continued",
      time: 4.5,
      after: "Not here. Drink up first.",
    },
    market: { stranger: { x: 8.79, y: 6.29, fa: -2.36 }, hide: [[2.5, 6.5]] },
    people: [
      {
        id: "stranger",
        name: "Stranger",
        role: "stranger",
        voice: { of: "old", f: 110, mouth: 0.4 },
        calls: ["..."],
        wear: {
          suit: 14,
          dark: 0,
          cowl: 15,
          acc: 15,
          coat: true,
          mask: "wrap",
          maskc: 15,
          belt: 0,
          skin: 13,
          glove: 0,
          clasp: 4,
        },
        tasks: [{ at: "stranger", act: "watch", t: [999, 999] }],
        bonds: {},
      },
    ],
  });
})();

// ===== the battle over their deck: the Concord's patrol comes for the raiders' big ship while you walk on it (js/17z-skyfight.js) =====
// Places are cells of the level `their-deck` (x east, y south, z up; the deck is 1). A ship is a model of SHIPS, `unit` cells to one
// of its own. A path is the points a ship flies through at an even pace in `time` seconds; `you`: they count from where you stand when
// it sets out. The Concord's own boats are the only pale, clean things out here, and their lamps the only cold ones.
SHIPS.patrol = {
  name: "Patrol boat",
  glow: [170, 215, 255],
  eng: [
    [-3, -0.55, 0],
    [-3, 0.55, 0],
  ],
  // a flat pale hull with a teal line, a bar of five lamps across its brow, a searchlight and a twin gun under its chin, stub wings
  boxes: [
    [-2.4, 2.2, -0.62, 0.62, -0.38, 0.42, 13],
    [2.2, 3, -0.42, 0.42, -0.3, 0.18, 12],
    [3, 3.3, -0.24, 0.24, -0.24, 0.02, 14],
    [-2.9, -1.5, -0.9, 0.9, -0.46, 0.5, 14],
    [-1.5, -1.38, -0.92, 0.92, -0.48, 0.52, 15],
    [0.5, 1.7, -0.36, 0.36, 0.42, 0.7, 15],
    [1.7, 1.75, -0.3, 0.3, 0.47, 0.64, 27],
    [-1.2, 0.3, -0.3, 0.3, 0.42, 0.52, 14],
    [-2.5, -1.3, -0.06, 0.06, 0.5, 1.3, 12],
    [-2.4, -1.6, -0.08, 0.08, 0.95, 1.1, 7],
    [2.1, 2.3, -1.35, 1.35, -0.1, 0.02, 14],
    [0.3, 1.4, -0.2, 0.2, -0.66, -0.38, 15],
    [1.4, 2.7, -0.13, -0.05, -0.6, -0.52, 15],
    [1.4, 2.7, 0.05, 0.13, -0.6, -0.52, 15],
    [-2, -0.4, -0.4, 0.4, -0.5, -0.38, 15],
    [-0.1, 0.12, -0.16, 0.16, -0.58, -0.38, 28],
    ...[-1.2, -0.6, 0, 0.6, 1.2].map(y => [2.3, 2.36, y - 0.09, y + 0.09, -0.1, 0.02, 28]),
    ...[-1, 1].flatMap(s => {
      const on = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
      return [
        [-2, 1.7, ...on(0.62, 0.65), 0.08, 0.2, 7],
        [-1.7, 0.5, ...on(0.62, 1.7), -0.08, 0.08, 13],
        [-1.2, 0, ...on(0.8, 1.5), 0.08, 0.13, 14],
        [-2, 0.8, ...on(1.7, 1.86), -0.24, 0.2, 12],
        [0.8, 0.86, ...on(1.73, 1.83), -0.08, 0.06, 28],
        [-3.05, -2.9, ...on(0.28, 0.82), -0.28, 0.3, 15],
        [-3.08, -3.05, ...on(0.36, 0.74), -0.18, 0.2, 26],
        [-2.7, -1.7, ...on(0.9, 1.02), -0.26, 0.3, 15],
      ];
    }),
  ],
};
const DECK_BATTLE = {
  unit: 3.75,
  deck: 1,
  dark: 2.35, // the shade of their plates with nothing lighting them (lower is brighter)
  plume: 1.5, // how long a drive burns behind them (cells of the model)
  // "far": where the fight is before it reaches you: which way (degrees on the level's map, and up), how wide and high it lies
  far: { at: [-29, 18], size: [11, 7], every: 0.1, off: 900 },
  // "lamps": the line of them that rises behind the containers on the north side, and three beams that feel along the deck
  line: {
    n: 5,
    x: [30, 26], // the first, and how far apart
    from: [-120, -6],
    to: [-40, 26],
    time: 5, // seconds to rise there; each a `wait` after the one before it, the one nearest to the tower first
    wait: 0.35,
    drift: 1.6, // cells a second along the deck
    // where each beam feels along the deck, round and round in `loop` seconds, from `on` seconds on (cells from where you are, a moment late)
    on: 1.9,
    loop: 11,
    beams: [
      { ship: 2, way: [[25, -10], [12, 0], [1, 1], [-11, 6], [4, 11], [18, 5], [25, -10]] }, // prettier-ignore
      { ship: 3, way: [[19, 9], [14, -5], [7, -9], [10, 5], [23, 11], [19, 9]] }, // prettier-ignore
      { ship: 4, way: [[31, -7], [18, -9], [9, -3], [15, 8], [33, 7], [31, -7]] }, // prettier-ignore
    ],
    spot: { wide: 0.04, k: 3 }, // half the beam's angle, and how bright its pool is (shades)
  },
  // the big ship's own guns, behind the containers on both sides: they fire in pairs, one pair after another
  guns: {
    at: [
      // [x, y, how high it sits]: four on towers behind the containers, two on the tower's own shoulders, over the airlock
      [38, -8, 9.5],
      [109.5, 6, 19],
      [74, -8, 9.5],
      [44, 69, 9.5],
      [109.5, 55, 19],
      [80, 69, 9.5],
    ],
    wake: 1.6, // seconds to rise
    every: [0.55, 1.25], // seconds between one pair's shot and the next one's
    speed: 170,
    len: 11,
    wide: 0.42,
    kick: 2.4,
  },
  // the raiders that stood parked on either side of the tower
  parked: [
    { ship: "raider", at: [103, 13.5], fa: 180, go: 2.6, path: [[103, 13.5, 3.6], [101, 14, 8], [86, 20, 12], [52, 29, 13], [2, 31, 30], [-130, 10, 90]] }, // prettier-ignore
    { ship: "raider2", at: [103, 47.5], fa: 180, go: 4.4, path: [[103, 47.5, 3.6], [101, 47, 8], [84, 43, 13], [48, 37, 17], [0, 40, 40], [-130, 70, 110]] }, // prettier-ignore
  ],
  stand: 3.6, // how high the middle of a parked one is
  lift: 4.6, // seconds from the first burn until it is gone
  // small guns that stitch the sky with lines of light: where they stand, how many rounds a second, how long they hold on to one ship
  flak: {
    at: [[24, -3, 8], [56, -3, 8], [82, -4, 8], [102, -3, 7], [30, 64, 8], [66, 64, 8], [86, 65, 8], [102, 64, 7], [111, 17, 33], [111, 44, 33], [110.5, -1, 14], [110.5, 62, 14], [110.4, 11, 15], [110.4, 21, 21], [110.4, 40, 21], [110.4, 50, 15],], // prettier-ignore
    rate: 19,
    hold: [0.9, 2],
    rest: [0.3, 1.5],
    bolt: { c: 20, speed: 140, len: 3.4, wide: 0.15 },
  },
  // the patrol's rounds at the tower: seconds between them, where on its face, how big the burst; they open fire with a volley
  hits: {
    volley: { for: 1.5, every: [0.04, 0.15] },
    every: [0.22, 0.85],
    burst: 3,
    x: 110.4,
    y: [2, 59],
    z: [9, 34],
    size: [1.4, 3.4],
  },
  // the rest of it, out of sight: a glow behind the tower or the containers now and then, that lights the deck from there
  glim: { every: [0.35, 1.3], far: 330, size: [9, 22], k: 0.75 },
  // who fights in the sky all the time: one on a winding way round a point, another on its tail
  dogs: [
    // these two weave from side to side before the tower, low enough to fill your view on the way to it
    { of: ["raider2", "patrol"], at: [97, 30, 15], r: [4, 84, 3.5], w: 0.86, ph: 0.4, flat: true },
    { of: ["patrol", "raider"], at: [86, 34, 22], r: [8, 100, 5], w: 0.71, ph: 2.6, flat: true },
    { of: ["raider", "patrol"], at: [92, -34, 34], r: [46, 40, 16], w: 0.62, ph: 0 },
    { of: ["raider2", "patrol"], at: [98, 92, 38], r: [50, 42, 18], w: 0.57, ph: 2.1 },
    { of: ["patrol", "raider"], at: [66, 30, 66], r: [80, 70, 20], w: 0.5, ph: 4.2 },
    { of: ["patrol", "raider2"], at: [18, -40, 44], r: [60, 44, 20], w: 0.54, ph: 1.2 },
    { of: ["raider", "patrol"], at: [14, 100, 50], r: [66, 50, 22], w: 0.49, ph: 3.3 },
    { of: ["raider2", "patrol"], at: [130, 24, 96], r: [90, 90, 24], w: 0.42, ph: 5.1 },
  ],
  tail: 0.75, // seconds the second is behind the first
  // the ones that come over you, one after another
  passes: {
    first: 1.2,
    gap: [1.6, 3.1],
    list: [
      { ship: "raider", time: 3.4, after: "patrol", path: [[104, -170, 60], [96, -40, 22], [86, 26, 15], [80, 100, 28], [70, 230, 80]] }, // prettier-ignore
      { ship: "patrol", you: true, time: 3.6, path: [[-170, 40, 60], [-70, 9, 17], [0, 0, 9.5], [70, -14, 24], [190, -70, 90]] }, // prettier-ignore
      { ship: "raider", you: true, time: 3.4, after: "patrol", path: [[60, 190, 60], [22, 70, 22], [2, 6, 14], [-24, -60, 26], [-70, -190, 80]] }, // prettier-ignore
      { ship: "patrol", time: 4, after: "raider2", path: [[230, -40, 90], [120, -14, 34], [66, 16, 20], [10, 52, 30], [-120, 110, 90]] }, // prettier-ignore
      { ship: "raider2", you: true, time: 3.2, path: [[180, -26, 60], [70, -7, 18], [0, 2, 12], [-70, 14, 24], [-180, 60, 80]] }, // prettier-ignore
      { ship: "patrol", time: 4.4, path: [[-60, -190, 70], [10, -70, 30], [44, 6, 18], [92, 70, 34], [170, 190, 100]] }, // prettier-ignore
    ],
  },
  // rounds: a raider's, a patrol boat's
  bolt: {
    raider: { c: 18, speed: 170, len: 6, wide: 0.22 },
    patrol: { c: 28, speed: 200, len: 7, wide: 0.18 },
    guns: { c: 20 },
    run: { c: 27, speed: 150, len: 3.6, wide: 0.022, hair: 1.5 }, // `hair`: at most this many pixels to either side of its middle
  },
  burst: { n: 7, gap: 0.07, every: [0.4, 1.3] }, // how a ship on another's tail fires
  // a run of fire over the deck: how high the boat flies and how far behind its rounds, how fast they walk, how long they walk toward the strip
  // before they reach it (`warn`; they begin `late` seconds after it dives, and `fair`: this long nothing they do counts), what they do, how often one,
  // in two rows this far from the middle (a share of the strip's width) and how `wild`; join: how far before that the boat has come into line
  run: { high: 13, back: 18, join: 4, pull: 14, pace: 27, warn: 1.25, late: 0.22, fair: 0.5, w: 3.4, dmg: 35, foe: 60, every: 0.034, rows: 0.26, wild: 0.34 }, // prettier-ignore
  // the one that comes down
  crash: {
    at: [66, 17],
    rest: [90, 30],
    turn: 20, // degrees it has turned at the end of its slide (or `fa`: where its nose points then); `slew`: how far it swings out on the way
    slew: 34,
    way: [
      [190, 74, 30],
      [110, 36, 12],
      [44, 9, 1],
    ], // how it comes down: cells before `at`, above it, to its left
    time: 3.1, // seconds to fall, and to slide
    slide: 2.9,
    low: 1.5, // the middle of its hull over the plates it lies on
    roll: 0.1,
    dmg: 30, // to you, if it takes you along
    spot: { wide: 0.075, k: 6 }, // its searchlight, which runs ahead over the way it will slide: you see where it is going to be
    burns: [
      [-10.6, 2, 0.6],
      [-10.6, -2, 0.6],
      [-7, 0.5, 2],
      [-3.4, -1.6, 1.7],
      [-1, 3, -0.6],
    ], // where it burns then (ahead, right, up of its middle, cells)
    under: 1.25, // what hangs lower than this over the deck you cannot walk under
  },
  trail: { n: 14, every: 0.05 }, // the thin line a ship leaves behind its drives: how many steps, and how often one
  bits: 26, // pieces that fall, at most
};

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
    flash: { k: 3.5, life: 0.3 }, // the light of one shot on the whole deck: full for a tenth of a second
  },
  // two patrol boats on station high over the sides while the fight is over you: each feels over the stacks with its lamp, all the time (`way`, `loop` as in
  // `line`); it sways `sway` cells round `at`, `w`: how fast
  watch: {
    on: 1.5,
    loop: 12,
    spot: { wide: 0.05, k: 4.6 },
    ships: [
      { at: [96, -34, 31], sway: [10, 4, 2], w: 0.23, way: [[9, -13], [19, -8], [31, -12], [41, -5], [27, 3], [15, -2], [9, -13]] }, // prettier-ignore
      { at: [112, 95, 36], sway: [12, 5, 3], w: -0.19, way: [[36, 13], [24, 8], [13, 12], [6, 5], [17, 0], [29, 6], [36, 13]] }, // prettier-ignore
    ],
  },
  // low passes: a raider on fire flees between the stacks, low over the middle way before you, and a patrol boat hunts it (`lag` seconds behind). One for
  // each stretch of the way you are on (`from`, `to`: x); its path clears what stands there. Under `under` cells they light the deck and pull up dust
  low: {
    lag: 0.8,
    time: 3.3,
    under: 10,
    shake: 0.24,
    light: { r: 23, k: 4.2 },
    list: [
      { from: 43, to: 52, path: [[30, -150, 60], [48, -50, 26], [54, 0, 12.6], [56, 16, 8.2], [57.5, 31, 5.5], [58, 46, 7.9], [58, 62, 12], [62, 110, 26], [80, 220, 70]] }, // prettier-ignore
      { from: 60, to: 71, path: [[36, -150, 60], [61, -50, 26], [71, 0, 12.4], [74.5, 16, 7.6], [79.5, 31, 5.5], [85, 46, 7.8], [89, 62, 12.4], [100, 110, 28], [130, 220, 76]] }, // prettier-ignore
    ],
  },
  // what is left of it inside a ship (skyRumble): a dull thud far off every so many seconds, how loud, how hard the deck trembles; it fades away over `fade`
  inside: { every: [4, 9], loud: [0.3, 0.7], shake: [0.035, 0.09], fade: 90 },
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
    dmg: 30, // to you, if it takes you along
    spot: { wide: 0.075, k: 6 }, // its searchlight, which runs ahead over the way it will slide: you see where it is going to be
    under: 1.25, // what hangs lower than this over the deck you cannot walk under
    cool: 13, // how many times slower than a round's its scar in the plates goes dark
    // its fire, the strongest light on the deck from then on: where (ahead, right, over the deck), how far, how strong
    light: [
      { at: [-1, 5, 1.5], r: 21, k: 3.1 },
      { at: [-4, -5.5, 2], r: 19, k: 2.6 },
    ],
  },
  // a loose stack of containers on its way, 3 high: it ploughs through it and they fly. Each: what it looks like (`k`), how it stood and how it ends
  // up ([x, y, its middle over the deck, then yaw, pitch and roll in degrees]), how far the ship has slid when it is struck (`go`, cells), how long it is on
  // its way (`air`, seconds) and how high it flies (`up`; under 1 it is shoved), how often it turns over (`spin`: yaw, pitch, roll). The way past
  // stays open on the south side. `half`: how long, wide and high one is, by its middle
  stack: {
    base: [84, 21, 87, 24],
    half: { box: [2, 1, 0.6], cut: [1, 1, 0.6] },
    list: [
      {
        k: "boxGrey",
        half: "box",
        at: [86, 22, 0.6, 0],
        to: [94.2, 19.4, 0.6, 38, 0, 0],
        go: 3.4,
        air: 1.25,
        up: 0.25,
        spin: [0, 0, 0],
      },
      {
        k: "boxRust",
        half: "box",
        at: [86, 24, 0.6, 0],
        to: [97.4, 22.4, 0.6, 58, 0, 0],
        go: 3.4,
        air: 1.5,
        up: 0.4,
        spin: [1, 0, 0],
      },
      {
        k: "boxTeal",
        half: "box",
        at: [86.1, 22.05, 1.8, 2],
        to: [101.6, 17.4, 1, -18, 0, 90],
        go: 3.7,
        air: 1.5,
        up: 2.6,
        spin: [0, 0, 1],
      },
      {
        k: "boxCutA",
        half: "cut",
        at: [85, 24, 1.8, 0],
        to: [87.5, 27.6, 0.6, 205, 0, 0],
        go: 3.9,
        air: 2.15,
        up: 5.4,
        spin: [0, 1, 1],
      },
      {
        k: "boxCutB",
        half: "cut",
        at: [87, 24, 1.8, 0],
        to: [90.3, 30.6, 1, -62, 0, 90],
        go: 3.9,
        air: 2.35,
        up: 6.4,
        spin: [1, 0, -1],
      },
      {
        k: "boxGrey",
        half: "box",
        at: [85.8, 22.4, 3, 8],
        to: [94.7, 18.9, 1.8, -24, 0, 0],
        go: 4.1,
        air: 1.75,
        up: 3.4,
        spin: [0, 1, 0],
      },
      {
        k: "spill",
        late: 2.2,
        at: [88.6, 28.9, 0, 24],
        to: [88.6, 28.9, 0, 24, 0, 0],
        go: 3.9,
        air: 2.15,
        up: 0,
        spin: [0, 0, 0],
      },
    ],
    // their looks, by their middle; the two halves of the one that is torn apart are open where it tore
    boxes: (() => {
      const cut = (s, c) => {
          const x = (a, b) => (s > 0 ? [a, b] : [-b, -a]);
          return [
            [...x(-1, 0.8), -1, 1, 0.52, 0.59, c, "rib", 1.2],
            [...x(-1, 1), -1, 1, -0.59, -0.52, c, "rib", 1.2],
            [...x(-1, 0.9), -1, -0.93, -0.52, 0.52, c, "rib", 1.2],
            [...x(-1, 0.62), 0.93, 1, -0.52, 0.52, c, "rib", 1.2],
            [...x(-1, -0.93), -0.93, 0.93, -0.52, 0.52, c, "rib", 1.2],
            [...x(-0.92, -0.3), -0.9, 0.9, -0.52, 0.3, 0],
            [...x(-0.3, 0.3), -0.8, -0.1, -0.52, -0.1, 14, "plate", 0.6],
            [...x(-0.3, 0.1), 0.1, 0.8, -0.52, 0.05, 1, "plate", 0.6],
            ...[-0.7, -0.2, 0.4].map((y, i) => [...x(0.78, 0.98 + i * 0.12), y, y + 0.26, 0.52, 0.57, 15]),
          ];
        },
        whole = c => [[-2, 2, -1, 1, -0.59, 0.59, c, "rib", 1.2]];
      return {
        boxGrey: whole(14),
        boxRust: whole(2),
        boxTeal: whole(7),
        boxCutA: cut(1, 3),
        boxCutB: cut(-1, 3),
        spill: [
          [-1.1, -0.5, -0.4, 0.1, 0, 0.42, 14, "plate", 0.5],
          [0.2, 0.7, -0.9, -0.4, 0, 0.36, 1, "plate", 0.5],
          [0.9, 1.6, 0.3, 0.8, 0, 0.4, 14, "plate", 0.5],
          [-0.2, 0.1, 0.5, 0.8, 0, 0.24, 13],
          [-0.9, -0.66, 0.6, 0.84, 0, 0.2, 13],
          [0.5, 0.7, 0.1, 0.3, 0, 0.18, 13],
          [1.9, 2.4, -0.3, 0.3, 0, 0.06, 3, "rib", 1.2],
        ],
      };
    })(),
  },
  trail: { n: 14, every: 0.05 }, // the thin line a ship leaves behind its drives: how many steps, and how often one
  bits: 26, // pieces that fall, at most
};
// the wreck, in cells: ahead, to the right, up. Its back is broken: a fore part and an aft part, each lying its own way; one wing stands up torn, the
// other lies behind it on the deck with a drive's bell and loose plates. `parts`: what of it lies where when it is still, measured from the middle of the wreck
// with the deck at 0 (`yaw`, `pitch`, `roll`: how it lies; `loose`: too small to stand in your way). `leaks`: where gas burns off, which way, how far.
// `pod`: the pilot's blister on its right side, low, toward the middle way: a person kneels or stands `by` it and looks at the ship; its glass (`wreckLid`) swings
// up as SKYF.crash.lid goes from 0 to 1, and the pilot is drawn in it until SKYF.crash.out
DECK_BATTLE.wreck = (() => {
  const pick = (l, h) => l[(h * l.length) | 0],
    both = (s, a, b) => (s > 0 ? [a, b] : [-b, -a]);
  // a length of hull from x0 to x1, hy to either side: black bones, long plates over them in rows that do not line up, black round the places it
  // broke (`hot`), some gone: there its ribs show, and what still glows behind them
  const hull = (x0, x1, hy, z0, z1, seed, gone, hot) => {
    const out = [[x0 + 0.1, x1 - 0.1, -hy + 0.34, hy - 0.34, z0 + 0.1, z1 - 0.16, 0]],
      burnt = (x, h) => hot.some(q => h < 1.05 * Math.exp(-Math.abs(x - q) / 1.5)),
      rows = [
        [0, 0.42, 0],
        [0.42, 0.56, 1.1],
        [0.56, 1, 0.55],
      ];
    for (const s of [-1, 1])
      for (const [k, [u, v, off]] of rows.entries())
        for (let i = 0, x = x0 - off; x < x1 - 0.2; i++, x += 2.3) {
          const h = hsh(i * 3 + k, s + 5, seed),
            a = Math.max(x0, x),
            e = Math.min(x1, x + 2.27),
            za = z0 + (z1 - z0) * u,
            zb = z0 + (z1 - z0) * v - 0.03,
            black = burnt((a + e) / 2, hsh(i, k + s * 3, seed + 4));
          if (e - a < 0.2) continue;
          if (h < gone && k !== 1) {
            for (let r = a + 0.15; r < e; r += 0.52) out.push([r, r + 0.07, ...both(s, hy - 0.3, hy - 0.04), za, zb, 15]);
            for (const q of [0.25, 0.7]) {
              const z = za + (zb - za) * (q + 0.12 * hsh(i, k, seed + 3));
              out.push([
                a + 0.1,
                a + (e - a) * (0.4 + 0.5 * h * 3),
                ...both(s, hy - 0.33, hy - 0.29),
                z,
                z + 0.05,
                q < 0.5 ? 20 : 19,
              ]);
            }
            continue;
          }
          const c = k === 1 ? (black ? 0 : 7) : black ? (h > 0.6 ? 15 : 0) : h > 0.72 ? 13 : 14,
            lift = h > 0.86 ? 0.06 : 0;
          out.push([a + 0.02, e, ...both(s, hy - 0.16 + lift, hy + lift), za, zb, c, "plate", 2]);
        }
    // its back: three rows of plates
    for (const [k, [u, v]] of [[-1, -0.34], [-0.34, 0.34], [0.34, 1]].entries()) // prettier-ignore
      for (let i = 0, x = x0 - k * 0.7; x < x1 - 0.2; i++, x += 2.3) {
        const h = hsh(i, k, seed + 2),
          a = Math.max(x0, x),
          e = Math.min(x1, x + 2.27);
        if (h < gone * 0.7 || e - a < 0.2) continue;
        const c = burnt((a + e) / 2, hsh(i, k, seed + 5)) ? (h > 0.6 ? 15 : 0) : h > 0.75 ? 14 : 13;
        out.push([a + 0.02, e, u * (hy - 0.05), v * (hy - 0.05) - 0.04, z1 - 0.16, z1 + (h > 0.86 ? 0.06 : 0), c, "plate", 2]);
      }
    return out;
  };
  // a torn edge: teeth of plate of uneven length out of x (way: 1 ahead, -1 back), most of them with a glowing tip
  const teeth = (x, way, hy, z0, z1, seed, long = 1) => {
    const out = [];
    for (let i = 0; i < 18; i++) {
      const h = hsh(i, 1, seed),
        l = (0.25 + hsh(i, 2, seed) * 1.15) * long,
        w = 0.24 + hsh(i, 3, seed) * 0.5,
        side = i % 3,
        y = side === 2 ? (h * 2 - 1) * (hy - 0.4) : (side ? 1 : -1) * (hy - 0.12),
        z = side === 2 ? (i % 2 ? z1 - 0.1 : z0 + 0.06) : z0 + 0.2 + h * (z1 - z0 - 0.4),
        [yw, zw] = side === 2 ? [w, 0.05] : [0.05, w],
        at = (a, b) => (way > 0 ? [x + a, x + b] : [x - b, x - a]);
      out.push([...at(-0.2, l), y - yw, y + yw, z - zw, z + zw, i % 4 === 1 ? 0 : i % 4 ? 15 : 13]);
      if (h < 0.5)
        out.push([...at(l - 0.01, l + 0.04), y - yw * 0.9, y + yw * 0.9, z - zw * 0.9, z + zw * 0.9, h < 0.2 ? 20 : 19]);
    }
    return out;
  };
  const wing = [
    [-3.4, 3, 0, 3.4, -0.2, 0.2, 14],
    [-3.2, -0.4, 0.1, 3.3, 0.2, 0.27, 13, "plate", 2.4],
    [-0.2, 2.8, 0.1, 1.7, 0.2, 0.27, 13, "plate", 2.4],
    [-0.2, 2.4, 1.8, 3.2, 0.2, 0.26, 7, "plate", 1],
    [-3.2, 2.8, 0.1, 3.3, -0.27, -0.2, 15, "plate", 2.4],
    [-3.6, 2.2, 3.4, 3.9, -0.6, 0.5, 13, "plate", 1],
    [-3.7, -3.4, 0.5, 2.6, -0.14, 0.14, 0],
    ...[-2.9, -1.6, -0.3, 1, 2.2].map((x, i) => [x, x + 0.14, -0.5 - (i % 3) * 0.35, 0, -0.14, 0.14, 15]),
    ...[-2.9, -0.3, 2.2].map((x, i) => [
      x + 0.02,
      x + 0.12,
      -0.56 - ((i * 2) % 3) * 0.35,
      -0.5 - ((i * 2) % 3) * 0.35,
      -0.1,
      0.1,
      19,
    ]),
  ];
  const boxes = {
    wreckFore: [
      ...hull(0, 7.2, 2.3, -1.4, 1.6, 31, 0.16, [0, 7.4]),
      ...teeth(7.1, 1, 2, -1.2, 1.2, 33, 1.5),
      ...teeth(0.1, -1, 2.3, -1.4, 1.6, 34),
      // the bridge on its back, its windows blown out but one
      [1.6, 6, -1.3, 1.3, 1.6, 2.35, 15, "plate", 1],
      [1.7, 5.9, -1.34, 1.34, 1.85, 2.2, 0],
      ...[1.6, 2.7, 3.8, 4.9, 5.86].map(x => [x, x + 0.14, -1.36, 1.36, 1.6, 2.4, 14]),
      [3.96, 4.86, -1.35, 1.35, 1.9, 2.15, 19],
      [1.5, 6.1, -1.2, 1.2, 2.35, 2.46, 13, "plate", 1],
    ],
    wreckAft: [
      ...hull(-7.4, -1.2, 2.3, -1.4, 1.6, 41, 0.22, [-1.2]),
      ...teeth(-1.3, 1, 2.3, -1.4, 1.6, 43),
      ...hull(-11, -5.8, 3.4, -1.7, 1.9, 45, 0.14, [-10.6]),
      // two bells, one of them gone; the fin, broken off short
      ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => {
        const a = (i / 8) * Math.PI * 2;
        return [-11.9, -11, 1.8 + Math.cos(a) * 1.05 - 0.42, 1.8 + Math.cos(a) * 1.05 + 0.42, Math.sin(a) * 1.05 - 0.42, Math.sin(a) * 1.05 + 0.42, i % 3 ? 15 : 14]; // prettier-ignore
      }),
      [-11.1, -11.02, 1.3, 2.3, -0.5, 0.5, 19],
      [-11.1, -11.02, -2.7, -1, -0.8, 0.8, 0],
      [-9.4, -6.4, -0.2, 0.2, 1.9, 3.1, 13, "plate", 1],
      [-9.4, -7.6, -0.18, 0.18, 3.1, 3.9, 14, "plate", 1],
      [-7.7, -7.5, -0.12, 0.12, 3.1, 3.7, 19],
      // the stump of its right wing
      ...[-5.4, -4.4, -3.4, -2.4].map((x, i) => [x, x + 0.16, 2.2, 3 + ((i * 7) % 4) * 0.3, -0.2, 0.2, 15]),
      ...[-5.4, -3.4, -2.4].map((x, i) => [
        x + 0.02,
        x + 0.14,
        3 + ((i * 5) % 4) * 0.3,
        3.08 + ((i * 5) % 4) * 0.3,
        -0.18,
        0.18,
        i ? 19 : 20,
      ]),
      [-5.6, -2.2, 2.2, 2.75, -0.26, -0.16, 14, "plate", 1],
    ],
    wreckWing: wing,
    wreckBell: [0, 1, 2, 3, 4, 5, 6, 7].map(i => {
      const a = (i / 8) * Math.PI * 2;
      return [Math.cos(a) * 1.05 - 0.42, Math.cos(a) * 1.05 + 0.42, Math.sin(a) * 1.05 - 0.42, Math.sin(a) * 1.05 + 0.42, 0, 0.8 + (i % 2) * 0.16, i % 3 ? 15 : 14]; // prettier-ignore
    }),
    wreckPlate: [
      [-0.8, 0.8, -0.5, 0.5, 0, 0.07, 13, "plate", 1],
      [-0.7, 0.5, -0.1, 0, 0.07, 0.2, 15],
      [0.78, 0.84, -0.44, 0.3, 0.01, 0.09, 19],
    ],
    // the pilot's blister: a tub, posts, a lamp inside; then its glass, lit from within and filthy, a frame, a crack and somebody's shape on it; then
    // the pilot. A person kneeling before it looks over the sill
    wreckPod: [
      [-0.7, 0.7, -0.5, 0.6, 0, 0.1, 15],
      [-0.66, 0.66, -0.5, 0.64, 0.1, 0.36, 14, "plate", 1],
      [-0.68, 0.68, -0.5, 0.66, 0.22, 0.28, 7],
      [-0.62, 0.62, -0.5, -0.36, 0.36, 0.96, 0],
      [-0.2, 0.2, -0.36, -0.33, 0.78, 0.85, 20],
      ...[-0.66, 0.6].map(x => [x, x + 0.06, -0.42, 0.64, 0.92, 0.98, 15]),
      ...[-0.66, 0.6].map(x => [x, x + 0.06, 0.58, 0.64, 0.36, 0.98, 15]),
      [-0.3, -0.18, -0.2, 0.2, 0.36, 0.78, 1],
    ],
    wreckLid: [
      [-0.6, 0.6, 0.59, 0.61, 0.38, 0.92, 19],
      [-0.6, -0.21, 0.6, 0.612, 0.38, 0.6, 3],
      [0.24, 0.6, 0.6, 0.612, 0.38, 0.5, 3],
      [-0.17, 0.2, 0.6, 0.612, 0.38, 0.92, 3],
      [-0.14, 0.17, 0.612, 0.615, 0.8, 0.88, 20],
      ...[-0.52, -0.44, -0.33, 0.3, 0.49].map((x, i) => [
        x,
        x + 0.03 + (i % 2) * 0.03,
        0.6,
        0.613,
        0.38,
        0.52 + ((i * 3) % 4) * 0.07,
        3,
      ]),
      [-0.6, 0.6, -0.36, 0.6, 0.93, 0.95, 19],
      ...[-0.62, -0.21, 0.2, 0.58].map(x => [x, x + 0.035, 0.605, 0.64, 0.36, 0.95, 15]),
      [-0.62, 0.61, 0.605, 0.64, 0.9, 0.96, 15],
      [-0.62, 0.61, 0.605, 0.64, 0.35, 0.39, 15],
      ...[-0.21, 0.2].map(x => [x, x + 0.035, -0.38, 0.62, 0.94, 0.975, 15]),
      ...[[0.26, 0.86], [0.31, 0.79], [0.35, 0.71], [0.42, 0.66], [0.46, 0.58]].map(([x, z]) => [x, x + 0.05, 0.612, 0.62, z - 0.05, z + 0.02, 0]), // prettier-ignore
      [-0.075, 0.065, 0.612, 0.618, 0.62, 0.76, 0],
      [-0.13, 0.12, 0.612, 0.618, 0.39, 0.62, 0],
    ],
    wreckPilot: [
      [-0.16, 0.0, 0.04, 0.3, 0.36, 0.64, 13],
      [-0.13, 0.01, 0.1, 0.24, 0.64, 0.78, 12],
      [-0.1, -0.02, 0.235, 0.25, 0.68, 0.74, 19],
      [-0.02, 0.32, 0.06, 0.12, 0.4, 0.47, 13],
      [-0.02, 0.32, 0.22, 0.28, 0.4, 0.47, 13],
    ],
  };
  return {
    boxes,
    parts: [
      { n: "wreckFore", at: [0.35, 0.35, 1.36], yaw: 0.13, pitch: -0.05, roll: -0.09 },
      { n: "wreckAft", at: [-0.15, 0, 1.62], yaw: -0.05, pitch: 0.035, roll: -0.17 },
      { n: "wreckWing", at: [-1.4, -2.1, 1.7], yaw: Math.PI, pitch: 0.12, roll: 0.98 },
      { n: "wreckWing", at: [-17.5, 5.6, 0.62], yaw: 0.9, pitch: 0.05, roll: 0.13, back: 1 },
      { n: "wreckBell", at: [-15.4, -3.4, 0], yaw: 0.4, pitch: 0, roll: 0.16, back: 1 },
      ...[[-13.6, 2.4, 0.6], [-6.4, 5.8, 2.1], [-20, -1.2, 1.2], [9.9, -2.6, 0.3], [2, -5, 2.6], [-24, 2.8, 0.1]].map(([f, r, yaw], i) => ({ n: "wreckPlate", at: [f, r, 0.02], yaw, pitch: 0.03 * (i % 3), roll: (i % 2) * 0.12, back: 1, loose: true })), // prettier-ignore
    ],
    pod: { at: [4.5, 2.82, 0], yaw: 0.13, by: [4.4, 3.85] },
    leaks: [
      { at: [-0.5, 2, 1.5], to: [-0.15, 0.62, 0.78], long: 2.7, wide: 0.6 },
      { at: [-0.6, -0.4, 2.9], to: [0.1, -0.05, 1], long: 4.2, wide: 0.85 },
      { at: [-4, 2.9, 1.1], to: [-0.35, 0.8, 0.5], long: 1.6, wide: 0.4 },
      { at: [-9.6, 1.6, 3.2], to: [-0.6, 0.15, 0.8], long: 3.6, wide: 0.7 },
      { at: [8.4, 0.2, 1.4], to: [0.75, 0.2, 0.65], long: 1.7, wide: 0.34 },
      { at: [-2.4, -2.5, 1.7], to: [-0.2, -0.75, 0.65], long: 2.4, wide: 0.46 },
      { at: [-8.6, -3.4, 1.2], to: [-0.3, -0.85, 0.5], long: 1.8, wide: 0.36 },
    ],
  };
})();

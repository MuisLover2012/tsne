// ===== Level: the club on the runners' deck, where runners sit between jobs and wait for the next one =====
// A small dark club, smoky and warm: a long bar of old hull plate under the window, a low stage of worn boards at the
// far end with a heavy drape behind the band and three lamps rigged over it, booths along the back wall with little
// shaded lamps on their tables, round tables and chairs between, a neon word in a script nobody can read glowing over
// the corner of the stage and a small neon mark by the door. The whole north wall is one long window of tall panes
// onto the cold fleet hanging in the black, with the Concord far off. The first cutscene of the story plays here
// (js/18n-scenes.js, opening1). Only data lives here; the format is in content/README.md.
(() => {
  const AMBER = [255, 168, 92],
    ROSE = [255, 92, 120],
    SPOT = [255, 196, 140],
    NEON = [255, 64, 170],
    STEEL = [120, 150, 190],
    STAGE_Z = 4 / 32; // the stage's height: the band and their gear stand on it
  const glass = [];
  for (let x = 2; x <= 12; x++) glass.push([x, 1]);
  const bar = ["barD", "barB", "barA", "barD", "barC", "barD", "barB"].map((m, i) => [m, 3.5 + i, 3.2, PI / 2]);
  const stools = [3.4, 5, 6.25, 7.35, 8.5, 9.45].map(x => ["stool", x, 3.62, 0]);
  const hung = [4.1, 6.5, 8.9].map(x => ["pendant", x, 3.2, 0]);
  // booths along the back wall, each with its table; round tables on the floor with their chairs (x, y, facing)
  const booths = [3.7, 6.1, 8.5].flatMap((x, i) => [
    ["booth", x, 8.72, -PI / 2],
    [i === 1 ? "rtableB" : "rtableA", x, 8.22, 0.4 * i], // close to the seat: a sitter's forearms reach it
  ]);
  const tables = [
    ["rtableA", 4.3, 5.7, 0.3],
    ["rtableA", 6.9, 5.4, 1.5], // turned so the lamp and glasses stand clear of the smoker's resting hand
    ["rtableB", 8.9, 6.0, 2],
  ];
  // the chairs someone sits on in the opening (18n) are pulled right in, 0.38 from the table's middle, so their forearms
  // lie on it; the empty ones stand pushed back
  const chairs = [
    [3.92, 5.7, 0],
    [4.8, 6.15, -2.3],
    [7.28, 5.4, PI],
    [6.5, 4.9, 0.9],
    [9.28, 6.0, PI],
    [8.6, 6.55, -1.3],
  ].map(([x, y, fa]) => ["chair", x, y, fa]);
  const spots = [4.9, 6.1, 7.3];
  addLevel({
    id: "runners-deck",
    name: "Runners' deck, the club",
    w: 15,
    h: 12,
    rects: [
      [2, 2, 12, 8], // the club
      [0, 6, 0, 6], // the way in from the deck
    ],
    doors: [[1, 6]],
    glass,
    props: [
      ...bar,
      ...stools,
      ...hung,
      ["backbar", 4.5, 2.19, PI / 2],
      ["backbar", 7.5, 2.19, PI / 2],
      ["backbar", 10.5, 2.19, PI / 2],
      ...booths,
      ...tables,
      ...chairs,
      // the stage and the band's things on it
      ["riserWide", 11.95, 6.12, PI],
      ["drape", 12.93, 5.0, PI],
      ["drape", 12.93, 7.2, PI],
      ["rig", 11.75, 6.1, PI],
      ["keys", 11.75, 4.75, 0.25, STAGE_Z],
      ["stoolLow", 12.3, 4.8, 0, STAGE_Z],
      ["mic", 11.1, 6.1, 0, STAGE_Z],
      ["bass", 12.2, 7.44, PI - 0.4, STAGE_Z - 2 / 32],
      ["amp", 12.7, 7.85, PI - 0.3, STAGE_Z],
      ["drums", 12.45, 6.3, PI, STAGE_Z],
      ["stoolLow", 12.75, 6.3, 0, STAGE_Z],
      ["neon", 11.2, 8.93, -PI / 2],
      ["neonB", 2.07, 4.4, 0],
      ["vending", 2.4, 7.7, 0],
    ],
    lamps: [
      ...hung.map(([, x, y]) => ({ x, y, r: 1.8, i: 1.15, z: 0.97, c: AMBER, hang: true })),
      ...spots.map((y, i) => ({ x: 11.75, y, z: 1.19, r: 1.8, i: i === 1 ? 1.6 : 1.2, c: i === 1 ? SPOT : ROSE, hang: true })), // the stage lamps on the rig
      ...[3.7, 8.5].map(x => ({ x, y: 8.2, z: 0.47, r: 1.2, i: 0.7, c: AMBER, hang: true, cone: false })), // shaded lamps on the booth tables
      ...[
        [6.9, 5.4],
        [4.3, 5.7],
      ].map(([x, y]) => ({ x, y, z: 0.47, r: 1.3, i: 0.75, c: AMBER, hang: true, cone: false })), // and on the floor tables
      { x: 11.2, y: 8.7, z: 1.15, r: 2.2, i: 1, c: NEON, hang: true, cone: false, fl: 1 }, // the neon word
      { x: 2.2, y: 4.4, z: 1.2, r: 1.2, i: 0.45, c: AMBER, hang: true, cone: false }, // the neon mark by the door
      { x: 7, y: 2.3, r: 3.6, i: 0.2, c: STEEL }, // the cold light off the window
    ],
    // out of the window (js/13q-window.js): face is the way the glass looks out, at a point on the window's line
    view: {
      face: -PI / 2,
      at: [8, 1],
      seed: 1207,
      heading: 2.7, // the whole fleet points the same way: the way it drifts
      stars: 700,
      far: 1100,
      band: 0.02,
      concord: { u: 0.42, v: 0.15, r: 0.03 },
      layers: [
        { d: 3000, n: 70, size: [0.008, 0.026], v: [-0.12, 0.16], dim: 1.3 },
        { d: 700, n: 20, size: [0.03, 0.085], v: [-0.2, 0.2], dim: 0.7 },
        {
          d: 170,
          dim: 0.1,
          ships: [
            [-0.85, -0.02, 0.55, "hab"],
            [0.05, -0.07, 0.36, "ark"],
            [1.3, 0.02, 0.5, "spine"],
          ],
        },
      ],
      shuttles: [{ d: 90, v: 0.04, from: -1.6, to: 1.6, time: 75, size: 0.05, phase: 22 }],
    },
    setups: [{ name: "The club", foes: [] }],
    spawn: [5, 5.2, -PI / 2],
    walls: "club",
    ceil: 1.6,
    air: { fog: 0.3, dens: 0.11, fc: [34, 22, 30], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 0.35,
    warm: 0.45, // smoke and rose light on the boards
    warmHue: [1.4, 0.76, 0.82],
    gain: 1.9,
    seed: 913,
    dress: 0,
    dust: 360,
  });
})();

// ===== Level: the bar on the runners' deck, where runners sit between jobs and wait for the next one =====
// Old and patched: a long bar of hull plate under three pendant lamps (the only warm light, rationed), stools worn
// down to the tape, flasks and a still behind the counter, lockers along the back, and the whole north wall one long
// window of tall panes onto the fleet hanging in the black, with the Concord far off. The first cutscene of the
// story plays here (js/18n-scenes.js, opening1). Only data lives here; the format is in content/README.md.
(() => {
  const AMBER = [255, 168, 92],
    STEEL = [120, 150, 190];
  const glass = [];
  for (let x = 2; x <= 13; x++) glass.push([x, 1]);
  const bar = ["barD", "barB", "barA", "barD", "barC", "barD", "barB", "barD"].map((m, i) => [m, 3.5 + i, 3.2, PI / 2]);
  const stools = [3.35, 5, 6.25, 7.35, 8.5, 9.6, 10.6].map(x => ["stool", x, 3.62, 0]);
  const hung = [4.5, 7, 9.5].map(x => ["pendant", x, 3.2, 0]);
  addLevel({
    id: "runners-deck",
    name: "Runners' deck, the bar",
    w: 16,
    h: 12,
    rects: [
      [2, 2, 14, 10], // the bar room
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
      ["lockers", 6, 10.6, -PI / 2],
      ["lockers", 7.1, 10.6, -PI / 2],
      ["bench", 10, 10.62, -PI / 2],
      ["vending", 14.6, 7, PI],
      ["stack", 13.9, 9.9, 0.3],
      ["crate", 2.7, 9.8, 0.1],
      ["crateM", 3.6, 10.1, 0.2],
    ],
    lamps: [
      ...hung.map(([, x, y]) => ({ x, y, r: 2.1, i: 1.35, z: 0.97, c: AMBER, hang: true })),
      { x: 7.5, y: 2.3, r: 4, i: 0.22, c: STEEL }, // the cold light off the window
      { x: 10, y: 9.3, r: 2.2, i: 0.18, c: STEEL },
      { x: 2.4, y: 6.4, r: 1.6, i: 0.2, c: STEEL, fl: 1 }, // by the door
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
      concord: { u: 0.5, v: 0.14, r: 0.1 },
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
    setups: [{ name: "The bar", foes: [] }],
    spawn: [5, 5.5, -PI / 2],
    walls: "ship",
    ceil: 1.6,
    air: { fog: 0.22, dens: 0.07, fc: [24, 30, 40], hi: 0.24, hr: 0.28, lc: AMBER },
    amb: 1.7,
    gain: 1.6,
    seed: 913,
    dress: 0.35,
    dust: 320,
  });
})();

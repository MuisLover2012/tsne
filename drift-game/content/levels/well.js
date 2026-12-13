// ===== Level: the Well (PLACEHOLDER) =====
// The real Well, the main hall with its spiral walkway, shops and the Dry Cell, is built by the next part of the intro. This
// is a small bare steel room with the lift behind you, so the flow room, row, lift, Well can be tried end to end. When the
// Well is built it replaces this file and keeps the same `id`, and its `lift` block (see content/README.md): you arrive
// standing in the lift at `lift.arrive` facing out, the lift door opens, and pressing the lift panel takes you back up.
(() => {
  const AMBER = [255, 168, 92];
  addLevel({
    id: "well",
    name: "The Well (placeholder)",
    w: 16,
    h: 11,
    rects: [
      [1, 1, 3, 3], // the lift car
      [5, 1, 14, 9], // the hall: bare
    ],
    doors: [[4, 2]],
    tiles: { L: [[0, 2], [1, 0], [2, 0], [3, 0], [1, 4], [2, 4], [3, 4]], P: [[0, 1], [0, 3]] },
    doorTex: { "*": "L" },
    props: [
      ["liftpanel", 0.8, 2, 0, 0.35],
      ["strip", 1.5, 1.1, 0, 0.82],
      ["strip", 2.5, 1.1, 0, 0.82],
      ["strip", 1.5, 3.9, PI, 0.82],
      ["strip", 2.5, 3.9, PI, 0.82],
      ["crate", 9, 3, 0.4],
      ["barrel", 12, 7, 0],
      ["scrap", 7, 6, 0.3],
    ],
    lamps: [
      { x: 2.5, y: 2.5, r: 3, i: 0.9, c: AMBER, z: 0.9, hang: true, cone: false },
      { x: 9, y: 5, r: 5, i: 0.35, c: [110, 140, 190] },
    ],
    lights: [{ k: "pulse", x: 2.5, y: 2.5, r: 4, i: 1.6, c: [255, 190, 110], hz: 1.5, live: false }],
    setups: [{ name: "The Well", foes: [] }],
    spawn: [2.5, 2.5, 0],
    walls: "berth",
    ceil: 1,
    air: { fog: 0.3, dens: 0.12, fc: [22, 28, 40], hi: 0.3, hr: 0.3, lc: AMBER },
    amb: 1.6,
    gain: 2.7,
    warm: 0.3,
    seed: 77,
    dress: 0.2,
    dust: 120,
    // the lift: where its door and panel are, where you stand arriving (facing out), where the next ride goes, and which of
    // the level's `lights` (indexes) are the passing lamps of a ride
    lift: { door: [4, 2], at: [2.5, 2], panel: [0.7, 2], arrive: [2.5, 2.5, 0], to: "berth-row", lights: [0] },
    intro: { goal: { x: 14, y: 5 } },
  });
})();

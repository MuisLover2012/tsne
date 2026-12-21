// ===== Level: inside a raider's cutter, crippled and drifting, after you board it from your runner =====
// You come in through its lock at the west end. A cargo hold full of what they've taken (crates to fight round), then
// a short spine corridor with the crew bunks off its north side and the engine room off its south, and the cockpit at
// the bow. Four of the crew are still aboard, and one heavy holds the cockpit. Low, cramped,
// lit red by the emergency lamps, the engines dead. The strongbox in the cockpit has their take; the lock takes you
// back to your runner (js/17e-board.js). Only data lives here; the format is in content/README.md.
(() => {
  const RED = [255, 70, 50],
    AMBER = [255, 160, 80],
    props = [
      // the hold: cargo stacked where it was taken, crates low enough to crouch behind
      ["stack", 6.5, 2.6, 0],
      ["crate", 8, 3.2, 0.3],
      ["crate", 8.8, 3.2, 0],
      ["crateM", 10.6, 2.5, 0],
      ["crate", 6.6, 5.4, 0],
      ["barrel", 7.4, 5.6, 0],
      ["crate", 10, 5.2, 0.2],
      ["stack", 11.6, 5.6, 0],
      ["crate", 9.4, 4.2, 0.6],
      // the bunks, the engine room, the cockpit
      ["bunk", 15.6, 1.5, 0],
      ["bunk", 18.6, 1.5, 0],
      ["generator", 16, 7.6, 0],
      ["tanks", 18.8, 7.6, 0],
      ["console", 23.6, 2.6, PI / 2],
      ["console", 24.4, 4, 0],
      ["seat", 23, 4, 0],
      ["crate", 21.6, 5.6, 0],
    ];
  addLevel({
    id: "raider-cutter",
    name: "Raider cutter",
    w: 27,
    h: 10,
    rects: [
      [1, 3, 3, 5], // the lock you come in by
      [5, 2, 12, 6], // the hold
      [14, 4, 19, 4], // the spine corridor
      [15, 1, 19, 2], // crew bunks
      [15, 6, 19, 8], // the engine room
      [21, 2, 25, 6], // the cockpit
    ],
    doors: [
      [4, 4],
      [13, 4],
      [17, 3],
      [17, 5],
      [20, 4],
    ],
    pillars: [[8, 4]],
    props,
    // emergency lamps only: dim red pools, an amber one in the cockpit, one flickering by the dead engines
    lamps: [
      { x: 2, y: 4, r: 2.5, i: 0.6, c: RED },
      { x: 7, y: 3.5, r: 3, i: 0.55, c: RED },
      { x: 11, y: 5, r: 3, i: 0.5, c: RED },
      { x: 16.5, y: 4, r: 2.5, i: 0.45, c: RED },
      { x: 17, y: 1.6, r: 2.2, i: 0.35, c: AMBER },
      { x: 17, y: 7.2, r: 2.6, i: 0.6, fl: 1, c: AMBER },
      { x: 23, y: 4, r: 3.2, i: 0.75, c: AMBER },
    ],
    lights: [{ k: "alarm", x: 13.5, y: 4, r: 3, i: 0.6, ph: 0, c: [255, 60, 50] }],
    setups: [
      {
        name: "The cutter's crew",
        foes: [
          {
            name: "Hask",
            x: 10.5,
            y: 3.5,
            fa: PI,
            patrol: [
              [10.5, 3.5],
              [10.5, 5.5],
              [6.5, 4.5],
            ],
          },
          {
            name: "Orr",
            x: 11.5,
            y: 5.6,
            fa: PI,
            patrol: [
              [11.5, 5.6],
              [14.5, 4],
            ],
          },
          {
            name: "Lune",
            x: 17,
            y: 7,
            fa: -PI / 2,
            patrol: [
              [17, 7],
              [18.5, 6.5],
              [15.5, 6.5],
            ],
          },
          {
            name: "Garrow",
            heavy: true,
            x: 22.5,
            y: 4,
            fa: PI,
            patrol: [
              [22.5, 4],
              [22.5, 2.6],
              [22.5, 5.4],
            ],
          },
        ],
      },
    ],
    spawn: [2, 4, 0],
    walls: "ship",
    ceil: 1.05, // a low deck: you can reach the ceiling
    air: { fog: 0.15, dens: 0.1, fc: [26, 10, 10], hi: 0.4, lc: [255, 110, 80] },
    amb: 1.2,
    gain: 2.3,
    warm: 0.6,
    warmHue: [1.6, 0.7, 0.42],
    seed: 913,
    dress: 0.5, // cramped: pipes and ducts everywhere
    // back to your runner through the lock (js/17e-board.js), and the crew's take in the cockpit
    boardExit: { x: 1.6, y: 4 },
    strongbox: { x: 24.6, y: 5.4, cr: 60, seekers: 2, seal: 1 },
  });
})();

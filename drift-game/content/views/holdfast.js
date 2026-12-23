// ===== Views: what you see through a doorway of the Holdfast when the place behind it is another level =====
// A view is a room nobody walks into: a box baked once and looked into through an open door (js/13r-inside.js `addView`; format as a
// level's `room`, `door`, `walls`, `ceil`, `lamps`, `props`, `tiles`, plus `stair`). The door is in the south wall, you look north.
// Which door shows which view: a level's `insides`. The places themselves are content/levels/well.js, dry-cell.js and shop-*.js.
(() => {
  const N = -Math.PI / 2,
    S = Math.PI / 2,
    E = 0,
    Wd = Math.PI;
  // from the Well through the Dry Cell's double door: seven steps down between pipes and lamps to the bar's own door, its ring of light
  // over it. The two cells of the lobby's back wall show it side by side (`at` -0.5 and 0.5)
  addView("bar-stair", {
    room: [0, 0, 1, 5],
    door: 0.5,
    walls: "well",
    ceil: 1,
    amb: 1.5,
    stair: { from: 0.5, n: 7, run: 0.5, rise: -0.2 },
    lamps: [
      { x: 1, y: 0.7, r: 3, i: 2.6 },
      { x: 0.2, y: 2.6, r: 1.8, i: 1.6 },
      { x: 1.8, y: 4.6, r: 1.8, i: 1.5 },
    ],
    props: [
      ["barSign", 1, 0.06, S, -0.42],
      ["barLeaves", 1, 0.05, S, -1.4],
      ["hoodLamp", 0.06, 2.6, E, 0.1],
      ["hoodLamp", 1.94, 4.4, Wd, 0.55],
      ["handrail", 0.05, 3.2, E, -0.35],
      ["trashPile", 0.3, 0.8, 0.5, -1.4],
      ["barrel", 1.72, 0.4, 0, -1.4],
    ],
  });
  // from the bar's vestibule through its door: the same stair from below, up to the Well's light
  addView("bar-stair-up", {
    room: [0, 0, 1, 5],
    door: 0.5,
    walls: "well",
    ceil: 2.5,
    amb: 1.5,
    stair: { from: 0.7, n: 7, run: 0.5, rise: 0.2 },
    lamps: [
      { x: 1, y: 0.5, r: 3.2, i: 2.8 },
      { x: 0.2, y: 3.4, r: 2, i: 1.6 },
      { x: 1, y: 5.4, r: 1.6, i: 1.2 },
    ],
    props: [
      ["wellLeaves", 1, 0.05, S, 1.4],
      ["hoodLamp", 0.06, 3.4, E, 1.45],
      ["noticeBoard", 1.96, 4.4, Wd, 0.9],
    ],
  });
  // from the docks through berth four's hatch: a short lock of its own, unlit but for one lamp at its near end, open on the dark hall
  addView("berth-lock", {
    room: [0, 0, 1, 3],
    door: 0.5,
    walls: "well",
    ceil: 1,
    amb: 0.7,
    lamps: [{ x: 1.8, y: 3.4, r: 2.4, i: 1.5 }],
    props: [
      ["hoodLamp", 1.94, 3.4, Wd, 0.6],
      ["handrail", 0.05, 2.4, E, 0],
      ["trashPile", 0.3, 1.2, 0.5, 0],
    ],
  });
  // from a shop out over the Well: the gallery's deck, its open rail, the void, and the fronts across the hall with homes over them
  const over = y => {
    const looks = ["hiWarm", "hiDark", "hiPale", "hiHalf", "hiWarm", "hiShut"],
      t = {};
    for (let x = 0; x <= 12; x++) (t[looks[(x * 5 + (x >> 2)) % 6]] ||= []).push([x, y]);
    return t;
  };
  addView("out-gallery", {
    room: [0, 0, 12, 9],
    door: 6,
    walls: "well",
    ceil: 4,
    amb: 1.1,
    stair: { from: 2.2, n: 1, run: 0, rise: -1.5 },
    tiles: {
      uClinW: [
        [3, -1],
        [5, -1],
      ],
      uClinD: [[4, -1]],
      uDebtW: [
        [8, -1],
        [10, -1],
      ],
      uDebtD: [[9, -1]],
      uLitD: [
        [1, -1],
        [12, -1],
      ],
      uShutD: [[6, -1]], // prettier-ignore
    },
    tilesHigh: over(-1),
    tilesLow: { uSuitW: [[3, -1], [5, -1]], uSuitD: [[4, -1]], uWatW: [[7, -1], [9, -1]], uWatD: [[8, -1]] }, // prettier-ignore
    lamps: [
      { x: 6.5, y: 9.6, r: 3.4, i: 2 },
      { x: 3, y: 8, r: 3.6, i: 2 },
      { x: 10, y: 8, r: 3.6, i: 2 },
      { x: 3.5, y: 0.8, r: 4, i: 2.4 },
      { x: 9.5, y: 0.8, r: 4, i: 2.4 },
      { x: 6.5, y: 4.5, r: 5, i: 1.6 },
    ],
    props: [
      ["wellRailOpen4", 4.5, 7.86, N, 0],
      ["wellRailOpen4", 8.5, 7.86, N, 0],
      ["wellPost", 4.2, 8, 0, 0],
      ["wellPostC", 9.4, 3, 0, -1.5],
      ["wellPost", 4, 2, 0, -1.5],
      ["girder4", 4.5, 4, E, 2.6],
      ["girder4", 8.5, 4, E, 2.6],
      ["crateStack", 8.2, 8.3, 0.3, 0],
    ],
  });
  // from the pawn counter out onto the plaza: stalls, the lamp ring, the stair up to the deck
  addView("out-plaza", {
    room: [0, 0, 12, 10],
    door: 4.5,
    walls: "well",
    ceil: 4,
    amb: 1.1,
    stair: { from: 5.5, n: 6, run: 0.5, rise: 0.25 },
    tiles: {
      uLitD: [
        [3, -1],
        [6, -1],
      ],
      uShutD: [[9, -1]],
    },
    tilesHigh: over(-1),
    lamps: [
      { x: 5, y: 10.4, r: 3.4, i: 2.2 },
      { x: 3, y: 7.5, r: 3.6, i: 2.2 },
      { x: 8, y: 7.4, r: 4.5, i: 2 },
      { x: 6, y: 1.4, r: 5, i: 2.4 },
    ],
    props: [
      ["stallTea", 2.4, 7.6, 0.6, 0],
      ["stallLamps", 7.4, 7.4, Wd, 0],
      ["wellPost", 2.8, 5.2, 0, 0],
      ["wellPost", 7.4, 5.2, 0, 0],
      ["lampRingL", 6.5, 7, 0, 3],
      ["crateStack", 5.8, 5.6, 0.4, 0],
    ],
  });
})();

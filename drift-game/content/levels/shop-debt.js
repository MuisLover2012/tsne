// ===== Level: the debt collector's office, under the Well's east top gallery =====
// Cramped and red: 4 x 6 cells, every inch taken by what he has taken. Seized furniture is stacked to the ceiling in two stacks that
// make the way in a bend: the west stack (cargo boxes, a table on crates) leans out across the middle, the east stack (a wardrobe, a bed
// end, an armchair on top) leans in from the other side, tags tied on everything, a line of tagged goods hung across at head height.
// The collector's desk is by the north wall under a red lamp, the board of names (E to read it) on the wall beside it; one cold blue
// light, a seized screen still on, sits low in the south-west.
//
//   x:   0   1   2   3   4   5
//  y=1   #  [desk .. ]  [board board] [wardrobe]
//  y=2   #   .   K    .    .   [bed end]
//  y=3   #  [west stack ....]  .   .   .          K: the collector, who counts the stacks and writes in his book
//  y=4   #  [crates]  .   .  [east stack]
//  y=5   #  [chairs]  .   .  [east stack]
//  y=6   #  [screen]  .   @  [trolley]
//  y=7   #   #   #   D   #   #                    D: the door
(() => {
  const RED = [255, 110, 90],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-debt",
    name: "The debt collector",
    room: [1, 1, 4, 6],
    door: 2,
    walls: "dry",
    amb: 0.9,
    warm: 0.6,
    warmHue: [1.6, 0.8, 0.6],
    props: [
      // the collector's end: desk, lamp, the board of names, a wardrobe that was a family's
      ["desk", 2.2, 1.17, S],
      ["deskLamp", 2.45, 1.2, S, 0.34],
      ["noticeBoard", 3.3, 1.03, S, 0.45],
      ["noticeBoard", 3.9, 1.03, S, 0.45],
      ["wardrobe", 4.65, 1.28, Wd],
      ["bed", 4.7, 2.35, Wd],
      // the west stack: cargo boxes with tags, crates and a lid across them, a dead plant
      ["cargoBox", 1.42, 3.2, 0.1],
      ["cargoBox", 1.4, 3.2, 0.1, 0.66],
      ["crateStack", 2.1, 3.35, 0.2],
      ["cargoBox", 2.05, 3.3, 0.3, 0.38],
      ["tagRow", 1.7, 3.56, S, 0.45],
      ["tagRow", 2.2, 3.56, S, 0.2],
      ["planterDead", 1.3, 2.3, 0],
      // seized chairs and crates by the west wall, a seized screen still on
      ["crateStack", 1.45, 4.4, 0.2],
      ["chairS", 1.45, 5.15, 0.3],
      ["chairS", 1.5, 5.2, 0.6, 0.39],
      ["chairS", 1.45, 5.15, 0.2, 0.78],
      ["cargoBox", 1.65, 6.05, 0.4],
      ["deskScreens", 1.65, 6.0, 0.4, 0.66],
      // the east stack: a wardrobe with an armchair on it, a bed end on the armchair, a trolley, barrels
      ["wardrobe", 4.55, 4.35, Wd],
      ["armchair", 4.5, 4.35, Wd, 0.86],
      ["wardrobe", 4.55, 5.2, Wd, 0],
      ["chairS", 4.5, 5.2, 0.5, 0.86],
      ["tagRow", 4.4, 4.5, Wd, 0.5],
      ["tagRow", 4.4, 5.3, Wd, 0.4],
      ["trolley", 4.4, 5.75, Wd],
      // what Kord sells (content/trade.js): a scrap wrap on its stand at the bend, a crate of charge packs by the door
      ["wrapStand", 3.45, 2.35, S + 0.5],
      ["packCrate", 2.95, 1.95, S + 0.2],
      ["barrel", 3.55, 6.45, 0],
      // goods on cords across the way at head height, each with its tag
      ["hangGoods", 3.0, 4.9, S, 0.3],
      ["pipeRun", 3.0, 7.0 - 0.07, N, 1.0],
    ],
    lamps: [
      { x: 2.45, y: 1.7, r: 3.2, i: 3.0, z: 0.55, c: RED, cone: false }, // the desk lamp: the key, on the collector
      { x: 3.0, y: 3.6, r: 3.6, i: 1.3, z: 1.1, c: [255, 150, 120], hang: true, fl: "flicker" }, // a bare lamp over the bend
      { x: 1.7, y: 5.95, r: 1.5, i: 1.1, z: 0.85, c: [120, 205, 255], cone: false, fl: "buzz" }, // the seized screen, cold blue
    ],
    reads: [
      {
        x: 3.6,
        y: 1.7,
        ask: "Read the board",
        note: "OWING. Berth 12: 40. Berth 19: 8, and a kettle. Berth 31: 3 weeks. Berth 44: paid in furniture.",
      },
    ],
    grime: [
      { k: "stain", at: [2.5, 3.8], s: 1.0 },
      { k: "oil", at: [4.0, 5.9], s: 0.7 },
      { k: "scorch", wall: [4, 3, "e"], u: 0.5, z: 0.7 },
      { k: "crack", wall: [1, 3, "w"], u: 0.4, z: 0.6, tape: true },
    ],
    air: { fog: 0.3, dens: 0.14, fc: [38, 22, 22], hi: 0.3, hr: 0.3, lc: RED },
    life: "shop-debt",
    acoustics: { room: "hull", floor: "roomF" },
  });
})();

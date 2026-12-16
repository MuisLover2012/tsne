// ===== Level: the debt collector's office, under the Well's east top gallery =====
// Cramped and red: 4 x 6 cells, and every spare inch is taken by what he has taken: a bed, a wardrobe, a pile of crates and cargo
// boxes with tags on them, chairs stacked, a trolley, a lamp that was someone's. The collector's desk by the north wall is the one clear
// place, with a red lamp on it and a board of names.
//
//   x:   0   1   2   3   4   5
//  y=1   #  [desk ..][board]  [wardrobe]
//  y=2   #   .   K    .    [bed]
//  y=3   #  [crates]  .   [boxes]
//  y=4   #  [crates]  .   [boxes]
//  y=5   #  [chairs]  .  [trolley]
//  y=6   #   .   @   .    .  .         K: the collector
//  y=7   #   #   D   #    #            D: the door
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
    props: [
      // the collector's end: desk, lamp, the board of names, a wardrobe that was a family's
      ["desk", 2.2, 1.17, S],
      ["deskLamp", 2.4, 1.2, S, 0.34],
      ["chairS", 2.2, 1.85, S],
      ["noticeBoard", 3.3, 1.03, S, 0.5],
      ["wardrobe", 4.7, 1.28, Wd],
      ["bed", 4.7, 2.5, Wd],
      // taken things, piled: crates and cargo with tags, a stack of chairs, a trolley, a lamp and a rolled rug
      ["cargoBox", 1.42, 3.2, 0.1],
      ["cargoBox", 1.4, 3.2, 0.1, 0.66],
      ["crateStack", 1.45, 4.2, 0.2],
      ["chairS", 1.45, 5.2, 0.3],
      ["chairS", 1.5, 5.25, 0.6, 0.39],
      ["trolley", 4.2, 5.2, Wd],
      ["armchair", 4.5, 3.9, Wd],
      ["table", 3.9, 4.6, 0],
      ["planterDead", 1.3, 2.2, 0],
      ["barrel", 3.9, 5.7, 0],
      ["pipeRun", 3.0, 7.0 - 0.07, N, 1.0],
      ["pendant", 2.5, 3.5, 0],
    ],
    lamps: [
      { x: 2.3, y: 1.7, r: 3.0, i: 2.4, z: 0.55, c: RED, cone: false }, // the desk lamp: the key
      { x: 2.5, y: 3.5, r: 5, i: 1.8, z: 1.1, c: [255, 150, 120], hang: true, fl: "flicker" }, // a bare hanging lamp over the pile
      { x: 2.5, y: 5.6, r: 3, i: 0.9, z: 1.0, c: RED, cone: false }, // the door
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

// ===== Level: the general store's stock room, behind the bay on the Well's east top gallery =====
// A storeroom, 6 x 5 cells, cold teal light: steel racks of tins and sealed packs along the north and east walls, water jugs and a
// tank, crates of parts, a stocktaker's table with a tally board, and a trolley left in the aisle. Everything counted, rationed and
// short.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [rack][rack][rack][rack][rack][rack]  #
//  y=2   #  [tank] .   .   .   .   .  [rack]
//  y=3   #  [jugs] .  [crates]  .   .  [rack]
//  y=4   #   .   .   .   .   [table]    [rack]
//  y=5   #   .   .   @   .  [trolley]  .  [boxes]
//  y=6   #   #   #   D   #   #   #   #
(() => {
  const TEAL = [140, 215, 225],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-store",
    name: "The store room",
    room: [1, 1, 6, 5],
    door: 3,
    walls: "corr",
    props: [
      // racks of tins and packs along the north wall
      ...[1.5, 2.5, 3.5, 4.5, 5.5, 6.5].map(x => ["shelf", x, 1.17, S]),
      // the east wall: three more, and the stock of parts
      ...[2.5, 3.5, 4.5].map(y => ["shelf", 6.83, y, Wd]),
      ["cargoBox", 6.55, 5.25, 0.2],
      // water: a tank on its frame and jugs by the west wall
      ["waterTank", 1.3, 2.4, 0],
      ["jugs", 1.15, 3.3, 0],
      ["jugs", 1.15, 3.85, 0],
      // crates of parts in the middle, a trolley left in the aisle, the stocktaker's table
      ["crateStack", 3.4, 2.9, 0.2],
      ["crate", 4.3, 2.9, 0.5],
      ["trolley", 5.0, 5.0, 0.2],
      ["table", 4.2, 4.2, 0],
      ["chairB", 3.5, 4.2, 0],
      ["scrapHeap", 1.5, 5.0, 0.4],
      ["ventRound", 1.03, 4.6, 0, 0.9],
      ["pendant", 3.5, 3.0, 0],
      ["pendant", 5.2, 4.2, 0],
    ],
    lamps: [
      { x: 3.5, y: 3.0, r: 5, i: 2.2, z: 1.1, c: TEAL, hang: true },
      { x: 5.2, y: 4.2, r: 2.8, i: 1.5, z: 1.0, c: TEAL, hang: true, fl: "buzz" }, // over the table
      { x: 6.0, y: 1.6, r: 2.4, i: 0.9, z: 0.9, c: [255, 190, 130], cone: false }, // a warm one on the racks
    ],
    grime: [
      { k: "stain", at: [3.4, 3.2], s: 1.0 },
      { k: "puddle", at: [1.8, 2.6], s: 0.5 },
      { k: "dirt", wall: [3, 5, "s"], w: 3 },
    ],
    air: { fog: 0.26, dens: 0.11, fc: [22, 34, 38], hi: 0.3, hr: 0.3, lc: TEAL },
    life: "shop-store",
    acoustics: { room: "hull", floor: "concF" },
  });
})();

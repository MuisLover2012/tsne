// ===== Level: the general store's stock room, behind the bay on the Well's east top gallery =====
// A storeroom, 6 x 5 cells, cold teal light in pools. Racks run across the room in two aisles (the near rack by the door is the dark
// shape you pass), the tinned stock on the north wall, and along the east wall the counted tins behind wire cages. The stocktaker Hesk
// stands at the north end under a hanging lamp, moving tins from one pile to the next and counting them aloud. The ration board is on
// the north wall (E to read it); water jugs and a leaking tank in the west; one small amber lamp inside the cage.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [board][rack][rack][rack][rack][rack]  #     the north wall: the ration board, then racks of tins
//  y=2   #  [tank]   .   .   H    .  [rack] [cage]      H: Hesk, counting
//  y=3   #  [jugs] [rack]  .   .  [rack]  .  [cage]      the two aisles; the east wall's racks behind wire
//  y=4   #   .   [rack]  .   .  [rack]  .  [cage]
//  y=5   #  [stock]  .   @   .   .   . [trolley]  .     @: where you stand coming in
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
    amb: 0.75,
    warm: 0.4,
    warmHue: [0.85, 1.12, 1.06],
    props: [
      // the north wall: the ration board, then racks of tins and packs
      ["noticeBoard", 1.9, 1.03, S, 0.4],
      ...[3.5, 4.5, 5.5, 6.5].map(x => ["shelf", x, 1.17, S]),
      // the east wall: racks behind wire, the counted tins, one small lamp inside
      ...[2.5, 3.5, 4.5].map(y => ["shelf", 6.83, y, Wd]),
      ...[3.5, 4.5].map(y => ["wireCage", 6.4, y, Wd]),
      ["cargoBox", 6.45, 2.5, Wd],
      ["cargoBox", 6.55, 5.35, 0.2],
      // the aisles: a rack by the door on the west (the dark shape you pass) and one in the middle, set across the room
      ["shelf", 2.55, 3.1, 0],
      ["shelf", 4.9, 2.7, 0],
      ["shelf", 4.9, 3.7, 0],
      // water: a tank on its frame and jugs by the west wall
      ["waterTank", 1.3, 2.4, 0],
      ["jugs", 1.15, 3.3, 0],
      ["jugs", 1.15, 3.85, 0],
      // stock on the floor, a trolley left in the aisle, tinned goods on cords at head height, pendants on their cords
      ["crateStack", 1.5, 4.6, 0.2],
      ["crate", 1.5, 5.3, 0.5],
      ["trolley", 5.5, 5.2, 0.2],
      ["hangGoods", 3.55, 3.85, S, 0.3],
      ["scrapHeap", 2.2, 5.4, 0.4],
      // what Hesk sells (content/trade.js): her counter across the aisle below her, the sealant on it, a bin of rattle tins beside it
      ["counterShop", 4.1, 2.4, S],
      ["sealRow", 4.35, 2.42, S, 0.47],
      ["rattleBin", 3.3, 2.45, S],
      ["ventRound", 1.03, 4.6, 0, 0.9],
      ["pendant", 4.1, 2.1, 0],
      ["pendant", 3.6, 3.8, 0],
    ],
    lamps: [
      { x: 4.1, y: 2.1, r: 3.4, i: 3.2, z: 1.1, c: TEAL, hang: true }, // over Hesk and the tins she counts: the key
      { x: 3.6, y: 3.8, r: 2.8, i: 1.4, z: 1.0, c: TEAL, hang: true, fl: "buzz" }, // over the aisle
      { x: 6.2, y: 3.5, r: 2.0, i: 1.0, z: 0.7, c: [255, 190, 130], cone: false }, // inside the cage, a small warm lamp
    ],
    // the wire cage of counted tins (js/18wg-hands.js)
    chests: [{ x: 6.2, y: 4.0, n: "Wire cage", items: { cells: 18, stim: 1, pick2: 1 }, lock: { tier: 2 } }],
    reads: [
      {
        x: 1.9,
        y: 1.7,
        ask: "Read the board",
        note: "Today: rattle tins, 3. Sealant, 5. Tins: not for you. Water: none till second bell. Filters: don't ask.",
        learn: ["Hesk", { rattle: 3, seal: 5 }], // her prices, to hold other keepers to (js/18we-sway.js)
      },
    ],
    fx: [{ k: "drip", x: 1.4, y: 2.9, z: 0.8, every: [1.1, 2.2] }], // the tank's leak, into its puddle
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

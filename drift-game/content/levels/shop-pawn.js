// ===== Level: the pawn shop, behind the pawn counter's door in the north wall of the Well =====
// A low back room, 6 x 5 cells, yellow lamplight: the pawned things of a hundred runners on shelves along the north wall, a counter
// across the middle with a roll shutter half down on it (the cage), the keeper's boy sorting behind it, old relic tech on the east
// wall (a dead console, a cracked screen) and a gutted unit on the west bench. Everything here is older than the hull it hangs in.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [ shelves, a dead screen on the north wall ........ ]  #
//  y=2   #   .   .   .   P   .   .  [console]                      P: Pell, sorting behind the counter
//  y=3   #   . [ counter + shutter ]   .   .  [crates]
//  y=4   #  [bench] .   .   .   .   .  [chest]
//  y=5   #   .   .   @   .   .   .  [scrap]                         @: where you stand coming in
//  y=6   #   #   #   D   #   #   #   #                              D: the door, back out to the Well
(() => {
  const YEL = [255, 212, 110],
    RELIC = [150, 205, 195],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-pawn",
    name: "The pawn shop",
    room: [1, 1, 6, 5],
    door: 3,
    walls: "dry",
    props: [
      // the north wall: shelves of pawned things, a dead screen and an opened panel where the gap is
      ...[1.5, 2.5, 5.5, 6.5].map(x => ["shelf", x, 1.17, S]),
      ["screenCracked", 3.9, 1.03, S, 0.6],
      ["panelOpen", 3.1, 1.05, S, 0],
      ["crateStack", 6.55, 1.55, 0.3],
      // the counter and its cage: a shutter half down over it, a gap at the east end for the keeper's flap
      ...[1.5, 2.5, 3.5, 4.5].map(x => ["counterShop", x, 3.55, S]),
      ["shutter", 2.5, 3.55, S, 0.53],
      ["shutter", 3.5, 3.55, S, 0.53],
      ["pendant", 3.5, 2.5, 0],
      ["pendant", 3.5, 4.4, 0],
      // the east wall: old relic tech
      ["console", 6.75, 2.6, Wd],
      ["cable", 6.5, 3.3, 0.5, 0.2],
      ["chest", 6.72, 4.1, Wd],
      ["scrapHeap", 6.4, 5.0, Wd],
      // the west: a bench with a gutted unit, a stool
      ["workbench", 1.28, 4.5, 0],
      ["barStool", 2.1, 4.75, 0],
      ["trashPile", 1.5, 2.3, 0.4],
      ["pipeRun", 4.5, 5.93, N, 1.0],
      ["ventRound", 1.03, 2.5, 0, 0.9],
    ],
    lamps: [
      { x: 3.5, y: 2.5, r: 3.2, i: 2.4, z: 1.0, c: YEL, hang: true }, // over the keeper
      { x: 3.5, y: 4.4, r: 2.8, i: 1.6, z: 1.0, c: YEL, hang: true, fl: "buzz" }, // over the customer's side
      { x: 6.4, y: 2.8, r: 1.9, i: 1.2, z: 0.7, c: RELIC, cone: false }, // the relic console, still faintly alive
      { x: 3.5, y: 4.9, r: 5, i: 2.0, z: 1.2, c: YEL, cone: false }, // a ceiling lamp over the door, the room's fill
    ],
    grime: [
      { k: "stain", at: [3.5, 4.2], s: 1.0 },
      { k: "oil", at: [1.8, 4.7], s: 0.9 },
      { k: "scorch", wall: [6, 2, "e"], u: 0.5, z: 0.7 },
      { k: "dirt", wall: [3, 5, "s"], w: 3 },
    ],
    air: { fog: 0.3, dens: 0.14, fc: [30, 28, 30], hi: 0.3, hr: 0.3, lc: YEL },
    life: "shop-pawn",
    acoustics: { room: "hull", floor: "roomF" },
  });
})();

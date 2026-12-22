// ===== Level: the pawn shop, behind the pawn counter's door in the north wall of the Well =====
// A low back room, 6 x 5 cells, yellow lamplight in pools. A wire cage runs across it with a hatch in it (the keeper works behind
// the hatch under a hanging lamp, an old pistol on a hook beside them: content/life/side-gun.js); behind the cage shelves of pawned things with tags on them and, lit from above, a hull suit on a rack
// (the player's own: E reads its tag). On your side of the cage the floor is broken up: a tall dark stack by the door, a line of tagged
// goods on cords at head height, a trolley and a case of unredeemed things. The old relic tech sits on the east wall, a dead console and
// a cracked screen, one faint teal light in them. A steam leak and a drip.
//
//   x:   0   1   2   3   4   5   6   7
//  y=1   #  [shelves ......... ][screen]  [panel]     the north wall: shelves, the cracked screen, a panel
//  y=2   #   . [suit] .   P   .    .   [console]       P: the keeper, behind the hatch; suit: the hull suit on its rack, in the show window
//  y=3   #  [lockers][SHOW][cage][HATCH][cage] . [chest] the cage: a counter front, wire over it; the flap at the east end is open
//  y=4   #  [stack] . [goods on cords] . [trolley] [bench]
//  y=5   #  [stack] .   .   @   .   .   .  [heap]      @: where you stand coming in
//  y=6   #   #   #   #   D   #   #   #   #              D: the door, back out to the Well
(() => {
  const YEL = [255, 212, 110],
    RELIC = [150, 205, 195],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-pawn",
    out: "out-plaza",
    name: "The pawn shop",
    room: [1, 1, 6, 5],
    door: 3,
    walls: "dry",
    warm: 0.6,
    warmHue: [1.4, 1.05, 0.5],
    amb: 1.0,
    props: [
      // the north wall: shelves with tagged things, a dead screen, an opened panel
      ...[3.65, 4.65, 5.65].map(x => ["shelf", x, 1.17, S]),
      ["shelf", 1.5, 1.17, S],
      ["screenCracked", 6.1, 1.03, S, 0.6],
      ["crateStack", 6.55, 1.5, 0.3],
      ["tagRow", 3.4, 1.4, S, 0.35],
      ["tagRow", 5.0, 1.4, S, 0.3],
      // the suit on its rack right behind the cage's show window, lit: the player's own, tagged
      ["hullSuitRack", 2.5, 2.4, S],
      // the cage: a counter front with wire over it across the room, the show window before the suit, the hatch right of the door's line
      ["lockers", 1.5, 2.95, S], // the cage's solid west end
      ["wireShow", 2.5, 2.95, S],
      ...[3.5, 5.5].map(x => ["wireCage", x, 2.95, S]),
      ["wireHatch", 4.5, 2.95, S],
      ["pendant", 4.5, 2.2, 0],
      // the east wall: old relic tech
      ["console", 6.75, 2.5, Wd],
      ["cable", 6.5, 3.3, 0.5, 0.2],
      ["chest", 6.72, 3.9, Wd],
      ["workbench", 6.72, 4.8, Wd],
      ["scrapHeap", 6.4, 5.55, Wd],
      // your side: a tall dark stack by the door, goods on cords at head height, a trolley, a case of unredeemed things
      ["wardrobe", 1.3, 4.3, 0],
      ["wardrobe", 1.3, 4.95, 0, 0.55],
      ["crateStack", 1.5, 5.45, 0.4],
      ["hangGoods", 1.9, 4.05, S, 0.3],
      ["hangGoods", 5.5, 3.75, S, 0.32],
      ["trolley", 5.45, 4.6, 0.15],
      ["caseSeat", 2.2, 3.7, 0.1],
      ["cargoBox", 2.35, 4.6, 0.3],
      ["tagRow", 2.35, 4.35, S, 0.3],
      ["trashPile", 6.3, 4.4, 0.4],
      ["pipeRun", 4.5, 5.93, N, 1.0],
      ["ventRound", 1.03, 2.5, 0, 0.9],
    ],
    lamps: [
      { x: 4.5, y: 2.2, r: 3.4, i: 3.6, z: 1.0, c: YEL, hang: true }, // over the keeper behind the hatch: the key
      { x: 2.5, y: 2.7, r: 1.7, i: 2.8, z: 1.0, c: [255, 238, 205], cone: false }, // on the suit in its window, a cleaner white
      { x: 3.4, y: 4.7, r: 2.8, i: 1.3, z: 1.0, c: YEL, hang: true, fl: "buzz" }, // over the goods on their cords
      { x: 6.4, y: 2.8, r: 1.9, i: 1.2, z: 0.7, c: RELIC, cone: false }, // the relic console, still faintly alive
      { x: 4.15, y: 3.2, r: 0.9, i: 1.6, z: 0.85, c: [255, 225, 170], cone: false }, // on the old pistol on its hook by the hatch
    ],
    reads: [
      {
        x: 2.5,
        y: 2.4,
        reach: 2.4,
        ask: "Look at the suit",
        note: "Tag 31. One hull suit, worn. Pawned for rent. Thirty cells to redeem.",
      },
    ],
    fx: [
      { k: "steam", x: 5.2, y: 5.9, z: 0.75, dir: [0, -1, 0.2], rate: 6, speed: 0.4, haze: 0.4 }, // a leak at the pipe
      { k: "drip", x: 6.3, y: 4.1, z: 1.0, every: [1.6, 3] },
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

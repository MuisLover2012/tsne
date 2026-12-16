// ===== Level: the clinic, under the Well's west top gallery =====
// A small tiled ward, 5 x 5 cells, cold white-blue light: two cots on the west wall (one behind a pulled curtain), a patched
// medicine cabinet and a basin on the north wall, an old scanner console with its cables on the east wall, the medic's desk by the
// door. Clean, which here is rare, and still worn through: patches on patches.
//
//   x:   0   1   2   3   4   5   6
//  y=1   #  [cot]  .  [basin][cab]  [cab]    #
//  y=2   #  [cot]  |  .   .   .  [console]   #      | the curtain
//  y=3   #   .     .  .   .   .  [console]   #
//  y=4   #  [cot]  .  .   .  [desk]          #
//  y=5   #   .     .  @   .   .   .          #      @: where you stand coming in
//  y=6   #   #     #  D   #   #   #          #      D: the door, back out to the Well
(() => {
  const COLD = [200, 235, 255],
    S = PI / 2,
    N = -PI / 2,
    Wd = PI;
  shopRoom({
    id: "shop-clinic",
    name: "The clinic",
    room: [1, 1, 5, 5],
    door: 3,
    walls: "bath",
    props: [
      // the cots, the first behind its pulled curtain
      ["bed", 1.25, 1.6, 0],
      ["bedB", 1.25, 4.2, 0],
      ["drape", 2.35, 2.15, 0],
      ["chairS", 2.0, 4.2, PI / 2],
      // the north wall: a basin, a mirror cabinet, the medicine cabinet (patched), a locker of linen
      ["basinT", 3.0, 1.2, S],
      ["mirrorCab", 3.0, 1.03, S, 0.64],
      ["wardrobe", 4.2, 1.25, S],
      ["locker", 5.2, 1.2, S],
      ["towelRail", 2.0, 1.03, S, 0.3],
      // the east wall: the scanner, its cables hanging to the floor
      ["console", 5.75, 2.9, Wd],
      ["cable", 5.5, 2.2, 1.0, 0.2],
      ["cable", 5.45, 3.5, 2.0, 0.2],
      // the medic's desk by the door, a lamp on it
      ["desk", 4.6, 4.75, Wd],
      ["deskLamp", 4.65, 4.7, Wd, 0.34],
      ["chairS", 4.05, 4.7, 0],
      ["binS", 5.5, 4.3, 0],
      ["bucket", 2.0, 5.2, 0],
      ["pipeRun", 3.5, 5.93, N, 1.0],
      ["pendant", 3.0, 3.0, 0],
    ],
    lamps: [
      { x: 3.0, y: 3.0, r: 5, i: 2.6, z: 1.15, c: COLD, hang: true, fl: "buzz" }, // the ward lamp, a tube on its way out
      { x: 1.6, y: 3.6, r: 2.6, i: 1.2, z: 1.0, c: COLD, cone: false }, // over the open cot
      { x: 4.6, y: 4.6, r: 1.8, i: 1.0, z: 0.55, c: [255, 230, 190], cone: false }, // the desk lamp
    ],
    grime: [
      { k: "stain", at: [1.8, 4.4], s: 0.8 },
      { k: "patch", wall: [4, 1, "n"], u: 0.5, z: 0.7, w: 0.5, h: 0.4, c: 14 },
      { k: "patch", wall: [5, 1, "n"], u: 0.3, z: 0.4, w: 0.4, h: 0.3, c: 13 },
      { k: "crack", wall: [5, 3, "e"], u: 0.4, z: 0.7, tape: true },
    ],
    air: { fog: 0.25, dens: 0.1, fc: [24, 34, 46], hi: 0.3, hr: 0.3, lc: COLD },
    life: "shop-clinic",
    acoustics: { room: "hull", floor: "bathF" },
  });
})();

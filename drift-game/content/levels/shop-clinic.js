// ===== Level: the clinic, under the Well's west top gallery =====
// A small tiled ward, 5 x 5 cells, cold white-blue light in pools. In the middle the medic Sef sits the patient on a chair and works on an
// arm, a drip stand and a tray of tools at their elbows, the ward lamp (a failing tube) over them. The west is a curtained bay: a long
// curtain screens two cots, one stained. North wall: a basin, the medicine cabinet and the price slate (E to read it). East: the scanner,
// its screen flickering green, and a steriliser with steam on it, the one warm glow. By the door the medic's desk with its lamp.
//
//   x:   0   1   2   3   4   5   6
//  y=1   #  [cot] | [basin][cab][slate][locker]  #
//  y=2   #  [cot] |   .    .    .    [scanner]   #      | the long curtain along the bay
//  y=3   #   .    | [drip] (P)  S   .  [scanner]  #      P: the patient on a chair, S: Sef at the arm; the tray
//  y=4   #  [cot] |   .    .    .   [steriliser]  #
//  y=5   #   .   [locker] @    .  [desk]          #      @: where you stand coming in
//  y=6   #   #     #   D    #    #   #            #      D: the door, back out to the Well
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
    amb: 0.8,
    warm: 0.4, // cold green clinic light
    warmHue: [0.8, 1.12, 1.02],
    props: [
      // the curtained bay: two cots behind the long curtain, a stool
      ["bed", 1.25, 1.6, 0],
      ["bedB", 1.25, 4.2, 0],
      ["drape", 2.35, 2.15, 0],
      ["chairS", 2.0, 4.2, PI / 2],
      // the north wall: a basin, a mirror, the medicine cabinet (patched), the price slate, a locker of linen
      ["basinT", 2.75, 1.2, S],
      ["mirrorCab", 2.75, 1.03, S, 0.64],
      ["wardrobe", 3.6, 1.25, S],
      ["noticeBoard", 4.55, 1.03, S, 0.42],
      ["locker", 5.35, 1.2, S],
      ["towelRail", 2.0, 1.03, S, 0.3],
      // the east wall: the scanner with its cables, a steriliser on a stand
      ["console", 5.75, 2.5, Wd],
      ["cable", 5.5, 2.0, 1.0, 0.525],
      ["cable", 5.45, 3.0, 2.0, 0.525],
      ["potStove", 5.7, 4.0, Wd],
      // the middle: the patient's chair, a drip stand and a tray of tools at the arm; cables off their clips on the south wall
      ["chairS", 3.75, 3.3, S],
      ["dripStand", 3.1, 3.3, 0],
      ["toolTray", 4.55, 3.55, 0],
      ["cableHang", 4.6, 5.95, N, 0.72],
      ["pendant", 3.9, 3.0, 0],
      // by the door: the medic's desk and lamp, a tall locker close on the west, a bucket
      ["desk", 4.7, 5.0, Wd],
      ["deskLamp", 4.75, 4.95, Wd, 0.34],
      ["chairS", 4.1, 5.0, 0],
      ["lockerB", 2.2, 5.4, 0],
      ["binS", 5.5, 5.4, 0],
      ["bucket", 2.7, 5.35, 0],
      ["pipeRun", 3.5, 5.93, N, 1.0],
      // what Sef sells (content/trade.js): the stim case on the east wall, lit, and a tray of them ready on the desk
      ["stimCase", 5.0, 1.03, S, 0.5],
      ["stimTray", 4.55, 5.1, Wd, 0.34],
    ],
    lamps: [
      { x: 3.9, y: 3.0, r: 4.2, i: 3.4, z: 1.15, c: COLD, hang: true, fl: "buzz" }, // the ward lamp, a tube on its way out: the key on the arm
      { x: 1.5, y: 3.6, r: 2.2, i: 0.9, z: 1.0, c: COLD, cone: false }, // over the open cot
      { x: 4.7, y: 4.9, r: 1.7, i: 1.0, z: 0.55, c: [255, 230, 190], cone: false }, // the desk lamp
      { x: 5.4, y: 2.5, r: 1.8, i: 1.0, z: 0.6, c: [120, 255, 170], cone: false, fl: "flicker" }, // the scanner's screen, green
      { x: 5.35, y: 4.0, r: 1.4, i: 1.1, z: 0.35, c: [255, 150, 70], cone: false }, // the steriliser's heater glow
    ],
    reads: [
      {
        x: 4.55,
        y: 1.5,
        ask: "Read the slate",
        note: "Stims: 6. Patching you up: 3. Setting a bone: 9. Air sickness: we can't fix. Pay first.",
      },
    ],
    fx: [
      { k: "steam", x: 5.6, y: 4.0, z: 0.45, dir: [0, 0, 1], rate: 8, speed: 0.35, haze: 0.3 }, // the steriliser
      { k: "drip", x: 3.05, y: 3.4, z: 0.95, every: [1.2, 2.4] }, // the drip stand's chamber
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

// ===== The way home in the raiders' launch: no fight, one tired drive (js/18zf-launch.js) =====
// Out of the slot under their bridge, over the deck to the bow, through what is left of the battle; a patrol's searchlight; then the
// burn, in which the Concord grows from one light among the stars to all there is; and the last stretch by hand into the lit mouth of
// her dock. `world`: the Concord as you see her from here: small (radius) and far; the burn brings her nearer (burn.near: how many times
// bigger she is at its start and its end). dock: which way her dock's arm points, out of her middle: at you, and a long way under her.
addShipFight({
  id: "launch-home",
  name: "The launch",
  ships: [],
  hull: 60,
  plates: 2,
  big: AMBUSH_DATA.flight.big,
  calm: true, // nothing to aim at: no marks of a fight over the glass (17p)
  world: {
    fleet: { seed: 11, clear: 70, far: 520, calm: true, reach: 1100, minPx: 12, spread: 700, haze: 3200 },
    concord: { at: { x: 5286, y: 533, z: 1200 }, radius: 100, glow: 0.3, dock: [-0.949, 0.1, -0.3] },
  },
  lane: {
    holdfast: null, // (nothing of the Holdfast this far out)
    buoys: { from: Infinity, step: 90, spread: 26, dead: 0, mid: [930, 10] }, // (its lamps begin late on the way: 18zf)
    burn: {
      n: "",
      from: Infinity,
      to: 1000,
      dist: 9000,
      speed: 520,
      left: 6,
      passed: 5.9,
      lit: 2,
      empty: [0.9, 0.35],
      near: [1, 12.4],
    },
  },
});
// what drifts out there: [model, how far on from the slot over the deck, to the right, up, size, how fast it turns, what of it still burns]
AMBUSH_DATA.launch.wrecks = [
  ["lancer", 66, 17, 7, 1.5, 0.05, "blink"],
  ["dart", 84, -15, 4, 1.4, 0.11],
  ["lancer", 98, 29, -9, 1.5, 0.03],
  ["raider", 108, -30, 11, 1.3, 0.07, "fire"],
  ["hornet", 118, 9, -8, 1.4, 0.14],
  ["dart", 131, -11, 13, 1.4, 0.09, "blink"],
  ["raider2", 142, 38, 9, 1.3, 0.04],
  ["lancer", 156, -34, -12, 1.5, 0.06, "fire"],
];

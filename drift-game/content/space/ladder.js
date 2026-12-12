// The ladder: ship fights that get harder one after another. A helm whose fight is "ladder" (js/17c-flight.js
// ladderFight) takes the lowest tier you haven't beaten (SHIP_ST.ladder counts the ones you have). Past the top, the top
// tiers come round again with denser fire each time (danger, js/17k-volleys.js). The cutter raid is tier 2.
// Format as in cutter-raid.js.
addShipFight({
  id: "dart-pack",
  tier: 1,
  name: "Dart pack",
  delay: 5,
  say: "Two small hot signatures, fast and close together. Darts.",
  ships: [
    { type: "dart", at: [360, -30, 20] },
    { type: "dart", at: [365, 30, 25] },
  ],
});
addShipFight({
  id: "lancer-line",
  tier: 3,
  name: "Lancer line",
  delay: 6,
  say: "Two long hulls holding off at range. Lancers: watch for the coils lighting up.",
  ships: [
    { type: "lancer", at: [470, -90, 50] },
    { type: "lancer", at: [470, 90, 40] },
    { type: "dart", at: [380, -20, 10], after: 8 },
    { type: "dart", at: [380, 20, 10], after: 8 },
    { type: "dart", at: [380, 0, 30], after: 8 },
    { type: "cutter", at: [420, 0, -20], after: 18 },
  ],
});
addShipFight({
  id: "hornet-nest",
  tier: 4,
  name: "Hornet nest",
  delay: 6,
  say: "A fat green hull laying mines across the lane, and something with it.",
  ships: [
    { type: "hornet", at: [420, -40, 30] },
    { type: "hornet", at: [430, 60, -20], after: 20 },
    { type: "cutter", at: [380, 0, 40] },
    { type: "dart", at: [370, -60, 0], after: 12 },
    { type: "dart", at: [370, 60, 0], after: 12 },
  ],
});
addShipFight({
  id: "reaver-hunt",
  tier: 5,
  name: "Reaver hunt",
  delay: 6,
  say: "A reaver and its wing, coming straight in. One hangs back with a rail gun.",
  ships: [
    { type: "reaver", at: [440, 0, 50] },
    { type: "cutter", at: [390, -70, 30] },
    { type: "cutter", at: [390, 70, 30] },
    { type: "lancer", at: [500, 0, 90], after: 10 },
  ],
});
addShipFight({
  id: "warden",
  tier: 6,
  name: "The Warden",
  delay: 7,
  say: "A frigate. Raider colours. It launches darts as it comes.",
  ships: [
    { type: "warden", at: [520, 0, 60] },
    { type: "dart", at: [470, -40, 50], after: 3 },
    { type: "dart", at: [470, 40, 50], after: 3 },
    { type: "dart", at: [470, -40, 70], after: 25 },
    { type: "dart", at: [470, 40, 70], after: 25 },
    { type: "hornet", at: [480, 0, 20], after: 45 },
  ],
});

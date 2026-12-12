// Raider cutters: a pair of scav cutters and their leader jump your runner a few seconds out of the dock.
// A ship fight (js/17c-flight.js): who comes, from where, how much hull each has, how well it flies (skill 0 to 1),
// and what it carries: seekers (it can lock you and fire them) and chaff (to shake off yours). type: an enemy ship type
// (ship-types.js); any of the type's numbers may be changed per ship. tier: its place on the ladder (ladder.js).
// board: a level (content/levels/): at zero hull the ship is crippled instead of destroyed, and you can board it
// after: seconds before a ship joins in (it waits out in the dark until then)
// at: where each starts, in the station's cells (the dock is at 62, 16, 1; the station spans x 0 to 57)
addShipFight({
  id: "cutter-raid",
  tier: 2,
  name: "Raider cutters",
  delay: 6,
  say: "Two hot engines coming out of the dark. Cutters. A third hangs back, watching.",
  ships: [
    { type: "cutter", at: [380, -60, 40] },
    { type: "cutter", at: [390, 80, -30] },
    { type: "reaver", at: [440, 10, 60], after: 35, board: "raider-cutter" },
  ],
});

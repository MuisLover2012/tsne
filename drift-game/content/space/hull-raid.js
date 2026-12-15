// Raiders on the hull: three cutters' worth of boarders work round the docking module while you're outside.
// A fight on a spacewalk (js/17b-evafight.js): who comes, from where, and how tough their suits are.
// at: where each starts, in the hull's cells (x east, y south, z up; the deck's roof is at z 2, the airlock at 4.5, -0.75, 0.6)
// suit: its integrity (a scav suit tears after about three body hits from a sidearm), look: scav or heavy
addEvaFight({
  id: "hull-raid",
  name: "Raiders on the hull",
  delay: 8,
  say: "Movement on the hull. Three suits round the dock, and they aren't ours.",
  foes: [
    { at: [50, 8, 4], suit: 80, look: "scav" },
    { at: [54, 24, 3], suit: 80, look: "scav" },
    { at: [58, 16, 6], suit: 150, look: "heavy" },
  ],
});

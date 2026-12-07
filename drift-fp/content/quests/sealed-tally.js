// The Sealed Tally: the main story. The outer ships' votes, stolen in the Long Dark.
// A quest file: start (when it begins), steps (each with done and, optionally, at: where the compass points), out and ends.
addQuest({
  id: "tally",
  n: "The Sealed Tally",
  main: true,
  giver: "The Courier Office of the Concord",
  d: "You were flying the Sealed Tally, the outer ships' votes on the Turning, to the Council at the Concord, with Overseer Roe's Vigil as escort. In the Long Dark the Unchained cut your runner in half, took the vault, boarded the Vigil and left you for dead.",
  start: f => f.pro >= 1,
  steps: [
    {
      t: "Wake up. Find your sidearm and a vacuum suit before the air runs out.",
      done: f => f.pro >= 2,
      at: f =>
        !f.proGun
          ? { lvl: "wreck", x: 8, y: 1.9 }
          : !f.proSuit
            ? { lvl: "wreck", x: 10.2, y: 1.9 }
            : { lvl: "wreck", x: 0.6, y: 3.5 },
    },
    { t: "Cross the dark to the Vigil and slip in through the maintenance lock under her stern.", done: f => f.pro >= 3 },
    {
      t: "Reach the Vigil's bridge and save Overseer Roe, then take the Red Tithe from the port airlock.",
      done: f => f.pro >= 4,
      at: f => (f.proRoe ? { lvl: "vigil", x: 28.5, y: 14.5 } : { lvl: "vigil", x: 42.6, y: 9.4 }),
    },
    { t: "Fly to the Concord and dock in the Loading Bay.", done: f => f.pro >= 5 },
    { t: "Tell Commander Halvard of the Guard what happened.", done: f => f.pro >= 6 },
  ],
  out: () => "told",
  ends: { told: "The Guard knows the Tally is gone. Somewhere past the Warren, Oda Vesk is selling the fleet's votes." },
});

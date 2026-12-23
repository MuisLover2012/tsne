// ===== Who answers to whom on the Holdfast: the factions your crimes are reported to (played by js/18wf-crime.js) =====
// addFaction(id, { n, short, members, allies, shopsShut, hostileAt }):
//   n          the faction's name on the suit menu; short: how the HUD names them
//   members    names of people who belong to it without a mind of their own written down (content/minds.js `faction` wins)
//   allies     { faction: share }: a share of the heat reported to this faction reaches that one a station shift later
//   hostileAt  the wanted level at which its armed people come for you on sight (0: never)
// Witnesses with no faction report to the wacht. The places where the law holds are listed with crimeZones.
addFaction("wacht", {
  n: "The Wacht (the wardens)",
  short: "wardens",
  members: ["Warden", "Dock warden", "Sef"],
  allies: {},
  hostileAt: 3,
});
addFaction("kade", {
  n: "The Kade (the docks)",
  short: "the docks",
  members: ["Dock boss", "Dock hand", "Porter", "Dynamo hand", "Loader", "Purser", "Deckhand", "Fitter"],
  allies: { wacht: 0.25 },
  hostileAt: 0,
});
addFaction("krediet", {
  n: "The Krediet (the lenders)",
  short: "the lenders",
  members: ["Ysa", "Kord", "Collector", "Tout", "Brug"],
  allies: { wacht: 0.5 },
  hostileAt: 0,
});
// the levels of the station where a crime is a crime (the raiders' deck and the training room are not)
crimeZones([
  "well",
  "docks",
  "berth-row",
  "berth-four",
  "dry-cell",
  "shop-clinic",
  "shop-debt",
  "shop-loan",
  "shop-pawn",
  "shop-store",
  "shop-kit",
]);

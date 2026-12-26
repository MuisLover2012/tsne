// The gun at Tamo's (CLEAR.md, scene 5), as five players: you ask him, the lever, the jam; pay him, press him, slip past him; threaten him; Sethe by the awning.
// (node tools/lived.js tamo)
const shop = (from, more) => `if (TRADE.on) ((gearData().deals ||= {}), tradeShut(true)); if (TALK.on) ((TALK.done = null), talkShut()); for (const k in LEDGER.facts) if (/^tamo|^heist|^pledge|^shop.tamo|^story|^law/.test(k)) delete LEDGER.facts[k]; gearTake("tack"); factSet("you.from", "${from}"); factSet("story.gunWanted"); ${more}`;
const jam = (more, cells = 5) => `playPart("well"); QUEST.cells = ${cells}; QUEST.on = true; QUEST.step = "gun"; factSet("tamo.asked", true); factSet("tamo.jam", true); factSet("tamo.told", true); bodyPlace(11.75, -7.7, -1.57, 0); ${more || ""} LIVED.run(1);`;
const him = () => HEIST.p.head(); // prettier-ignore
const waits = { still: "he waits for you, and says where: nothing is lost", away: "the same", off: "the same", wild: "the same" };
module.exports = [
  {
    // who he is, that you want a gun, the lever, the chain, the jam, and his price
    id: "ask", most: 60, open: shop("hauler", `playPart("well"); QUEST.cells = 5; bodyPlace(11.6, -7.6, -1.57, 0); LIVED.run(1);`), at: him,
    meant: function* (P) {
      yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("need a gun"); yield* P.until(() => TAMO.act, 12);
      yield* P.look([11.38, 1.42, -8.75]); yield* P.wait(0.3); yield* P.hold("KeyE", () => TAMO.step === "run", 4, [11.38, 1.3, -8.75]);
      yield* P.until(() => TALK.on, 20); yield* P.pick("don't have"); yield* P.pick("another way"); yield* P.pick("think"); yield* P.talk();
    },
    ends: () => !!fact("tamo.jam") && !TALK.on && !TAMO.step,
    not: { still: "nobody asked him for anything", away: "the same", off: "the same", wild: "the same" },
  }, // prettier-ignore
  {
    // thirty cells: he takes you to the lift
    id: "buy", most: 70, open: shop("hauler", jam("", 34)), at: him,
    meant: function* (P) { yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("thirty"); yield* P.talk(); yield* P.until(() => TAMO.lead >= 1, 10); yield* round(P); yield* P.until(() => PWELL.on && TAMO.gone, 30); },
    ends: () => PWELL.on && TAMO.gone, check: () => (fact("tamo.won") !== "bought" || QUEST.cells !== 4 ? fact("tamo.won") + " " + QUEST.cells : ""), not: waits,
  }, // prettier-ignore
  {
    // what Hale told you
    id: "press", most: 70, open: shop("hauler", jam(`factSet("story.knows.secret", "hale");`)), at: him,
    meant: function* (P) { yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("tell the guards"); yield* P.talk(); yield* P.until(() => TAMO.lead >= 1, 10); yield* round(P); yield* P.until(() => PWELL.on && TAMO.gone, 30); },
    ends: () => PWELL.on && TAMO.gone, check: () => (fact("tamo.won") !== "secret" || QUEST.cells !== 5 ? fact("tamo.won") + " " + QUEST.cells : ""), not: waits,
  }, // prettier-ignore
  {
    // his kettle sings: past him, and the shutter up, quietly
    id: "sneak", most: 90, open: shop("thief", jam()), at: him,
    meant: function* (P) { yield* P.go(13.9, -7.7); yield* P.until(() => HEIST.mode === "kettle", 40); yield* round(P); yield* P.go(11.7, -13.7); yield* P.until(() => TAMO.act, 4); yield* P.look([11.7, 1.0, -14.75]); yield* P.hold("KeyE", () => PWELL.on && TAMO.gone, 5, [11.7, 1.0, -14.75]); },
    ends: () => PWELL.on && TAMO.gone, check: () => (fact("tamo.won") !== "stolen" || fact("heist.caught") ? `${fact("tamo.won")}, caught ${fact("heist.caught")}` : ""), not: { ...waits, still: "nobody makes you" },
  }, // prettier-ignore
  {
    // you threaten him: the shutter, the guards
    id: "threat", most: 60, open: shop("hauler", jam()), at: him,
    meant: function* (P) { yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("hurt you"); yield* P.talk(); yield* P.wait(6); yield* P.go(11.1, -4); yield* P.wait(3); },
    ends: () => HEIST.downTo === 1 && !!(LAW.mode || LAW.soon), not: waits,
  }, // prettier-ignore
  {
    // you walk into his back room under his eyes: words first, then the guards
    id: "seen", most: 60, open: shop("hauler", jam()), at: him,
    meant: function* (P) { yield* P.go(14.45, -7.7); yield* P.go(14.45, -9.2); yield* P.go(13.2, -9.4); yield* P.wait(12); },
    ends: () => HEIST.mode === "shout" && fact("heist.caught") >= 1, not: waits,
  }, // prettier-ignore
  {
    id: "sethe", most: 40, open: shop("hauler", `playPart("well"); bodyPlace(10.95, -3.7, 1.7, 0); LIVED.run(1);`), at: () => choiceWho("sethe").head(),
    meant: function* (P) { yield* P.look(() => choiceWho("sethe").head()); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("buy it back"); yield* P.pick("get it"); yield* P.pick("that gun too"); yield* P.pick("talk first"); yield* P.talk(); },
    ends: () => fact("tamo.sethe") === "promised" && !TALK.on, not: waits,
  }, // prettier-ignore
];
// round his counter, through the coats, into the back room
module.exports.page = () => {
  window.round = function* (P) { for (const [x, z] of [[14.45, -7.7], [14.45, -9.4], [13.65, -10.2], [13.65, -11.6], [12.6, -12.6]]) yield* P.go(x, z); };
}; // prettier-ignore

// The gun at Tamo's, as five players: the dark shop and his lever, the empty gun in your hands, the rail that runs away, the shutter, the robber, the thief.
// (node tools/lived.js tamo)
const shop = (from, more) => `if (TRADE.on) ((gearData().deals ||= {}), tradeShut(true)); if (TALK.on) ((TALK.done = null), talkShut()); for (const k in LEDGER.facts) if (/^tamo|^heist|^pledge|^shop.tamo/.test(k)) delete LEDGER.facts[k]; gearTake("tackshell"); factSet("you.from", "${from}"); factSet("story.gunWanted"); ${more}`;
const won = way => `factSet("tamo.shown"); playPart("well"); QUEST.cells = 5; bodyPlace(11.75, -7.95, -1.57, -0.1); LIVED.run(1); factSet("heist.paid", 21); HEIST.lies = "${way}"; heistCarry(false); heistYours(); LIVED.run(1);`;
const tin = [11.7, 1.0, -14.75];
module.exports = [
  {
    // his lamps come on, he comes through his coats; you throw the lever, the river of things starts, the kettle slips, you lay a hand on the gun
    id: "arrive", most: 100, open: shop("hauler", `playPart("well"); SETHE.on = true; bodyPlace(11.1, -4.4, -1.57, 0); LIVED.run(2); bodyPlace(11.4, -6.85, -1.57, 0); LIVED.run(0.3);`), at: [11.7, 1.5, -9],
    meant: function* (P) {
      yield* P.go(11.7, -8); yield* P.look([11.38, 1.42, -8.75]); yield* P.until(() => TAMO.step === "lever", 14); yield* P.wait(0.3);
      yield* P.hold("KeyE", () => TAMO.step === "run", 5); yield* P.look([11.6, 3.6, -12]); yield* P.until(() => TAMO.kettle.asked, 8);
      const k = () => [TAMO.kettle.p[0], TAMO.kettle.p[1] - 0.2, TAMO.kettle.p[2]];
      yield* P.look(k); yield* P.wait(0.2); yield* P.hold("KeyE", () => TAMO.kettle.st === "held", 3); yield* P.wait(1);
      yield* P.look([12.24, 1.12, -8.64]); yield* P.wait(0.2); yield* P.hold("KeyE", () => fact("tamo.kettle"), 3); yield* P.until(() => TAMO.step === "offer", 22);
      yield* P.look(() => HEIST.gun.at); yield* P.wait(0.2); yield* P.hold("KeyE", () => TAMO.step !== "offer", 3);
    },
    ends: () => fact("tamo.shown") && !TAMO.step && ["front", "go", "come", "kettle", "shout"].includes(HEIST.mode) && HEIST.gun.at[1] < 1,
    check: who => (who === "meant" && (TAMO.who !== "you" || fact("tamo.kettle") !== "caught" || !fact("tamo.felt")) ? `lever ${TAMO.who}, kettle ${fact("tamo.kettle")}, felt ${fact("tamo.felt")}` : TAMO.shop.rows.some(r => r[0].on < 0.9) ? "a lamp stays dark" : ""),
  }, // prettier-ignore
  {
    // light in your hand; you slide her open; he tells why; the thing below slips, and the lever fights you
    id: "empty", most: 150, open: shop("hauler", won("bought")), at: () => HEIST.p.head(),
    meant: function* (P) { yield* P.wait(1); yield* P.hold("KeyE", () => TAMO.find && TAMO.find.step === "seen", 5); yield* P.until(() => TALK.on, 5); yield* P.pick("half a gun"); yield* P.pick("Why"); yield* P.pick("sorry"); yield* P.talk(); yield* P.look([11.38, 1.42, -8.75]); yield* P.until(() => TAMO.quake && TAMO.quake.act, 5); yield* P.wait(0.2); yield* P.hold("KeyE", () => !TAMO.quake || TAMO.quake.over, 6); },
    ends: () => TAMO.lead >= 1 && !!fact("story.knows.empty"), check: who => (who === "meant" && fact("tamo.lever") !== "you" ? "lever: " + fact("tamo.lever") : ""),
  }, // prettier-ignore
  {
    // after him through the coats, and the shutter up, both of you
    id: "shutter", most: 110, open: shop("hauler", won("traded") + `tamoFindEnd(); TAMO.lead = 1; tamoLead("traded"); LIVED.run(1);`), at: () => HEIST.p.head(),
    meant: function* (P) { yield* P.go(14.45, -7.7); yield* P.go(14.45, -9.4); yield* P.go(13.65, -10.2); yield* P.go(13.65, -11.7); yield* P.go(12.6, -12.5); yield* P.until(() => TAMO.heave, 25); yield* P.go(11.45, -13.9, "", 5); yield* P.look([11.7, 1.0, -14.75]); yield* P.wait(0.2); yield* P.hold("KeyE", () => PWELL.on, 6, [11.7, 1.0, -14.75]); },
    ends: () => PWELL.on && TAMO.gone,
    not: { still: "he waits for you by the shutter and calls: nothing is lost", away: "the same", off: "the same", wild: "the same" },
  }, // prettier-ignore
  {
    // the shutter with him, you there already: help, or watch him do it
    id: "lift", most: 60, open: shop("hauler", won("traded") + `tamoFindEnd(); bodyPlace(11.45, -13.7, -1.57, 0); TAMO.lead = 1; tamoLead("traded"); LIVED.run(1);`), at: tin,
    meant: function* (P) { yield* P.until(() => TAMO.heave && TAMO.heave.act, 40); yield* P.look([11.7, 1.0, -14.75]); yield* P.wait(0.2); yield* P.hold("KeyE", () => PWELL.on, 6, [11.7, 1.0, -14.75]); },
    ends: () => PWELL.on && TAMO.gone,
  }, // prettier-ignore
  {
    // a robber: he puts up his hands and wants you to pull it
    id: "rob", most: 60, open: shop("choir", won("force")), at: () => HEIST.p.head(),
    meant: function* (P) { yield* P.wait(1.2); yield* P.hold("KeyE", () => TAMO.find && TAMO.find.step === "seen", 4); yield* P.until(() => TALK.on, 6); yield* P.pick("eat it"); yield* P.talk(); },
    ends: () => !TAMO.find && fact("story.knows.empty") === "grin",
  }, // prettier-ignore
  {
    // a thief: out of there first, and then your thumb finds the hole
    id: "steal", most: 70, open: shop("thief", `factSet("tamo.shown"); playPart("well"); bodyPlace(12.8, -9.95, -1.57, 0); LIVED.run(0.5); heistMode("busy"); HEIST.lid.to = 1; heistTake(); LIVED.run(0.5);`), at: [12.8, 1, -10.6],
    meant: function* (P) { yield* P.go(14.4, -9.4); yield* P.go(14.45, -7.7); yield* P.go(11.1, -7.2); yield* P.go(11.1, -4.5); yield* P.until(() => TAMO.act, 6); yield* P.hold("KeyE", () => !TAMO.act, 4); yield* P.wait(9); },
    ends: () => fact("story.knows.empty") === "ticket",
  }, // prettier-ignore
];

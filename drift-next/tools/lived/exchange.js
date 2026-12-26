// The Exchange (CLEAR.md, scene 4) and its three trade buttons, played with keys: node tools/lived.js exchange
const open = more => `if (TRADE.on) tradeShut(true); if (TALK.on) ((TALK.done = null), talkShut()); for (const k in LEDGER.facts) if (/^tamo|^heist|^shop|^walk/.test(k)) delete LEDGER.facts[k]; gearData().deals = {}; gearData().sold = {}; playPart("well"); QUEST.cells = 5; ${more} LIVED.run(1);`; // prettier-ignore
const idle = { still: "nobody makes you trade", away: "the same", off: "the same", wild: "the same" };
const clerk = () => PEOPLE.find(p => p.id === "sunna").head(), trader = () => PEOPLE.find(p => p.id === "veya").head(); // prettier-ignore
module.exports = [
  {
    // in from the plaza, to the counter where she takes things in: your ring, a cell more than she says first
    id: "sell", most: 60, open: open(`gearGive("ring", 1, { quiet: true }); bodyPlace(24, -2, -1.57, 0);`), at: clerk,
    meant: function* (P) {
      yield* P.go(23.5, -7.2); yield* P.go(18.3, -8.4); yield* P.look(() => PEOPLE.find(p => p.id === "sunna").head()); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("Sell something"); yield* P.until(() => TRADE.on, 6); yield* P.wait(1);
      for (let i = 0; i < 8 && !(yield* P.until(() => TRADE.mine[TRADE.i] && TRADE.mine[TRADE.i].thing === "ring", 0.1)); i++) yield* P.press("KeyD");
      yield* P.press("KeyE"); yield* P.wait(0.5); yield* P.press("Digit2"); yield* P.wait(0.5); yield* P.press("KeyE"); yield* P.wait(2.5);
      if (yield* P.until(() => !!TRADE.on, 0.1)) { yield* P.press("Escape"); yield* P.wait(0.4); yield* P.press("Digit1"); }
      yield* P.until(() => !TRADE.on, 6); yield* P.wait(2);
    },
    ends: () => !gearHas("ring") && !TRADE.on, check: w => (w === "meant" && QUEST.cells < 10 ? "cells " + QUEST.cells : ""), not: idle,
  }, // prettier-ignore
  {
    // the trader by the racks: a lamp stick, at her price; and out again
    id: "buy", most: 60, open: open("bodyPlace(24, -8, -1.57, 0);"), at: trader,
    meant: function* (P) {
      yield* P.go(26.8, -10.95); yield* P.look([28.4, 1.5, -11.75]); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.until(() => TALK.on, 3); yield* P.pick("Buy or sell"); yield* P.until(() => TRADE.on, 6); yield* P.wait(1);
      yield* P.press("KeyD"); yield* P.press("KeyE"); yield* P.wait(0.5); yield* P.press("Digit1"); yield* P.until(() => gearHas("lampstick"), 10); yield* P.go(24, -8);
    },
    ends: () => gearHas("lampstick") > 0 && !TRADE.on, not: idle,
  }, // prettier-ignore
  {
    // from the hall through the gate to Tamo
    id: "gate", most: 40, open: open("bodyPlace(22, -7.6, 3.14, 0);"), at: () => mindBody("tamo").head(),
    meant: function* (P) { yield* P.go(16.6, -7.65); yield* P.wait(1.5); yield* P.go(14.3, -7.65); yield* P.go(12.4, -7.6); },
    ends: () => BODY.x < 13.5 && BODY.z < -6.5, not: idle,
  }, // prettier-ignore
];

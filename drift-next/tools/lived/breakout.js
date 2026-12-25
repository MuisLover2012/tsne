// The last night at the Gather (js/83b-breaknight.js) and the end of the flight (js/83-breakout.js), each as five players live it (tools/lived.js)
const clean = `for (const k in LEDGER.facts) if (/^(break|ring|folk|grand\\.breakout)\\b/.test(k)) delete LEDGER.facts[k]; factSet("folk.word", true); factSet("break.ways", true); for (const id of ["oru", "lisk", "quill"]) factSet("break.ask." + id, "yes"); ringPut({ quiet: true });`;
const at = (x, z, yaw) =>
  `${clean} factSet("break.part", "eve"); placeStart("breaknight"); bodyPlace(${x}, ${z}, ${yaw}); breakBegin(); LIVED.run(0.5);`;
// with a way already gone, and the rings out
const dark = (way, x, z, yaw) =>
  `${clean} factSet("break.part", "dark"); factSet("break.end", "${way}"); placeStart("breaknight"); bodyPlace(${x}, ${z}, ${yaw}); breakBegin(); LIVED.run(0.5);`;
const head = id => `() => breakWho("${id}").head()`;
module.exports = [
  {
    // the bar of the switch: six decks of windows
    id: "switch", most: 90, open: `${clean} placeStart("breaknight"); bodyPlace(48.2, -5.6, 2.5); breakBegin();`, at: () => BREAKN.grip,
    meant: function* (P) { yield* P.wait(4); yield* P.look(() => BREAKN.grip); yield* P.hold("KeyE", () => !BREAKN.sw, 12, () => BREAKN.grip); yield* P.look([39, 14, 0]); yield* P.wait(6); },
    ends: () => fact("break.part") === "eve" && BREAKN.dimTo === 1, check: who => (who === "meant" && fact("break.lit") !== "you" ? "not your hand" : ""),
  },
  {
    // sit, the bread, her word
    id: "word", most: 200, seat: "breakSeated()", open: at(49.2, 1.7, 0), at: head("toll"),
    meant: function* (P) {
      yield* P.look([50.1, 0.6, 1.7]); yield* P.press();
      if (!(yield* P.until(() => STAGE.act && STAGE.act.breaks && STAGE.act.say === "Take the bread" || BREAKN.br && BREAKN.br.k === "offer", 60))) LIVED.faults.push("no bread came");
      const loaf = () => BREAKN.br.p, head = id => () => breakWho(id).head();
      yield* P.look(loaf); yield* P.hold("KeyE", () => BREAKN.br.k === "mine", 5, loaf);
      yield* P.wait(1.2); yield* P.look(loaf); yield* P.hold("KeyE", () => BREAKN.br.torn, 5, loaf);
      yield* P.wait(1.5); yield* P.look(head("bett")); yield* P.hold("KeyE", () => BREAKN.br.k !== "mine", 5, head("bett"));
      yield* P.until(() => BREAKN.w.act, 40); yield* P.look(head("toll")); yield* P.hold("KeyE", () => BREAKN.w.k === "said", 5, head("toll"));
      yield* P.until(() => BREAKN.w.k === "press", 20);
      for (const id of ["oru", "lisk"]) { yield* P.look(head(id)); yield* P.until(() => BREAKN.w.up.includes(id), 8); yield* P.wait(4); }
      yield* P.until(() => BREAKN.w.act2, 40);
      const hand = () => { const h = breakWho("toll").head(); return [h[0], h[1] - 0.25, h[2]]; };
      yield* P.look(hand); yield* P.hold("KeyE", () => BREAKN.sup === "word", 6, hand);
      yield* P.until(() => fact("break.part") === "dark", 60);
    },
    ends: () => BREAKN.part === "dark" || LIVED.t > 135, check: who => (who === "meant" && !(fact("break.end") === "word" && fact("break.bread") === "passed" && fact("ring.off") === "open") ? "not as it should: " + JSON.stringify([fact("break.end"), fact("break.bread"), fact("ring.off")]) : ""),
  },
  {
    id: "chair", most: 130, seat: "breakSeated()", open: `${at(49.2, 27.2, 1.2)} PLACE.doors.toll.locked = false;`, at: () => breakN().fork.at,
    meant: function* (P) {
      yield* P.look([50.1, 0.9, 27.8]); yield* P.press();
      yield* P.until(() => STAGE.act || BREAKN.acts.length, 60);
      const f = [50.24, 0.94, 28.8];
      yield* P.look(f); yield* P.hold("KeyE", () => fact("break.chair"), 8, f);
      yield* P.wait(1); yield* P.go(47.6, 26.3); yield* P.go(41, 25); yield* P.go(41, 18.6);
      yield* P.until(() => fact("break.part") === "dark", 40);
    },
    ends: () => BREAKN.part === "dark" || LIVED.t > 70, check: who => (who === "meant" && fact("break.chair") !== "dark" ? "no chair" : ""),
  },
  {
    // the mast is cut: out to them, a hand in the dark
    id: "picture", most: 90, open: `${at(58.6, 0, 3.14)} PLACE.doors.mast.locked = false; doorSet(PLACE.doors.mast, true); breakCrowd("all"); LIVED.run(14); breakMastDown();`, at: head("lisk"),
    meant: function* (P) { yield* P.wait(1); yield* P.go(54.9, 0.1, "", 12, 0.5); yield* P.until(() => BREAKN.outNow, 30); yield* P.wait(6); yield* P.hold("KeyE", 1.4); yield* P.until(() => BREAKN.part === "dark", 30); },
    ends: () => BREAKN.part === "dark", check: () => (ringOn() ? "your ring still listens" : ""),
  },
  {
    // the label, the run, the lock
    id: "falls", most: 260, open: dark("all", 53.4, -0.2, -2.6), at: head("toll"), seat: false,
    meant: function* (P) {
      yield* P.go(51, -4.4, "", 12, 0.6); yield* P.look(() => breakWho("toll").head()); yield* P.press();
      yield* P.until(() => TALK.on, 4); yield* P.pick("over"); yield* P.pick("hold it well");
      const lab = () => breakN().label.at; yield* P.until(() => STAGE.act, 5); yield* P.look(lab); yield* P.hold("KeyE", () => fact("break.label"), 5, lab);
      yield* P.until(() => BREAKN.run, 10);
      for (const [x, z] of [[46.4, -7.4], [39.4, -10.6], [31.8, -7.6]]) yield* P.go(x, z, "ShiftLeft", 20, 0.8);
      yield* P.until(() => BREAKN.pin === "lies", 12); yield* P.go(28.6, -4.4, "", 8, 0.3); yield* P.look([28.6, 0.6, -2.2]); yield* P.hold("KeyE", () => !BREAKN.pinned, 7, [28.6, 0.6, -2.2]);
      yield* P.go(23.4, -0.4, "", 12); yield* P.go(19.2, -0.4, "KeyC", 12); const he = () => [breakWho("hadek").pos[0] - 0.2, 1.2, breakWho("hadek").pos[2]];
      yield* P.until(() => BREAKN.gateHeld, 12); yield* P.look(he); if (!(yield* P.hold("KeyE", () => !BREAKN.gateHeld, 6, he))) LIVED.faults.push("not pulled: " + JSON.stringify([BODY.x, BODY.z, he(), USE && val(USE.say), STAGE.act && STAGE.act.say]));
      yield* P.go(0.6, 0, "ShiftLeft", 20);
      for (const id of ["oru", "hadek", "lisk"]) { const h = () => breakWho(id).head(); if (!BREAKN.wait.includes(id) || BREAKN.lock.in.includes(id)) continue; yield* P.go(() => breakWho(id).pos[0] - 0.7, () => breakWho(id).pos[2] * 0.35, "", 7, 0.35); yield* P.until(() => breakWho(id).at_, 6); yield* P.look(h); yield* P.hold("KeyE", () => BREAKN.lock.in.includes(id), 4, h); }
      yield* P.go(-1.2, 0, "", 10, 0.3); yield* P.look([-0.12, 1.25, -0.98]); yield* P.hold("KeyE", () => BREAKN.lock.over, 6, [-0.12, 1.25, -0.98]);
      yield* P.until(() => PLACE.id === "breakfly", 20); yield* P.wait(2);
    },
    ends: () => PLACE.id === "breakfly" && HELM.on, check: who => (who === "meant" && !((fact("break.mine") || []).length > 0 && (fact("break.hadek") === "with" || (fact("break.left") || []).includes("hadek")) && fact("break.lifted")) ? "not as it should: " + JSON.stringify([fact("break.mine"), fact("break.tug"), fact("break.hadek"), fact("break.lifted")]) : ""),
  },
  {
    // you got out by the steam: over the scales, and she knows
    id: "alone", most: 120, open: `${at(24, -1, 3.14)} factSet("break.out", true); ringOff("open"); BREAKN.part = ""; breakBegin(); LIVED.run(0.3);`, at: [51, 1.4, 1],
    meant: function* (P) { yield* P.go(12, 0.6, "", 15); yield* P.until(() => BREAKN.part === "pic", 10); yield* P.look([51, 1.4, 1]); yield* P.until(() => fact("break.part") === "dark" && BREAKN.part === "dark", 40); yield* P.go(-1.2, 0, "", 20); yield* P.look([-0.12, 1.25, -0.98]); yield* P.hold("KeyE", () => BREAKN.gone, 5, [-0.12, 1.25, -0.98]); yield* P.until(() => PLACE.id === "breakfly", 15); yield* P.wait(2); },
    ends: () => PLACE.id === "breakfly" || LIVED.t > 60, check: who => (who === "meant" && fact("break.end") !== "alone" ? "not alone" : ""),
  },
  {
    // the dark is open, and somebody calls
    id: "out", most: 90, open: `${clean} factSet("break.gate", 6); breakTry("all"); LIVED.run(0.5); BREAKF.x = SPACE.ship.at[0] = BREAKX.open + 5; SPACE.ship.at[1] = SPACE.ship.at[2] = 0;`,
    meant: function* (P) { yield* P.until(() => STAGE.act, 40); yield* P.hold("KeyE", () => fact("break.answer"), 5); yield* P.until(() => HUD.end, 40); },
    ends: () => HUD.end || !!fact("break.flight"), check: who => (who === "meant" && !fact("break.answer") ? "no answer" : who === "still" && fact("break.answer") ? "answered by itself" : ""),
  },
]; // prettier-ignore

// The Gather, as five players: the first look with the plate over your head, breakfast, the day's plate, the night, the order, the car; and her three parts and the half window brought in by your own hands. (node tools/lived.js gather)
const day = beat => `grandTry("gather"); for (let i = 0; i < 80 && !(PLACE.id === "gather" && GATHER.beat === "walk"); i++) LIVED.run(0.5); ${beat ? `gatherBeat("${beat}");` : ""}`;
const lung = '"ring.on": true, "lung.end": "took", "lung.folk": "out", "grand.lung": true, "grand.gather": true';
const home = (why, facts, x = 47, z = 13.5) => `const f = { ${lung}, ${facts} }; for (const k in f) factSet(k, f[k]); QUEST.on = true; QUEST.step = "none"; window.gone = 0; playGo(); gatherGo("${why}", () => gone++); for (let i = 0; i < 90 && !(PLACE.id === "gather" && STAGE.fade > 0.9 && !GATHER.going); i++) LIVED.run(0.5); bodyPlace(${x}, ${z}, Math.PI); LIVED.run(0.4);`;
const H = () => GATHER.hang, there = () => (GATHER.hang ? GATHER.hang.at : [39, 12, 5]); // prettier-ignore
// the whole way with a part: line, walk, cradle, lever, push, pin, down
function* part(P) {
  yield* P.until(() => GATHER.hang && GATHER.hang.ph === "line", 14);
  const end = () => { const a = GATHER.hang ? GATHER.hang.a : 1.57; return [39 + Math.cos(a) * 13.7, 1.15, Math.sin(a) * 13.7]; }; // prettier-ignore
  yield* P.go(() => 39 + Math.cos(GATHER.hang.a) * 14.8, () => Math.sin(GATHER.hang.a) * 14.8, "", 12, 0.6);
  yield* P.look(end); yield* P.press("KeyE"); yield* P.until(() => GATHER.hang.ph === "carry", 3);
  // round, ahead of it
  while (GATHER.hang && GATHER.hang.ph === "carry" && P.t < 90) {
    const a = GATHER.hang.a, d = Math.sign(Math.PI / 2 - a) || 1, b = a + d * 0.16; // prettier-ignore
    yield* P.go(39 + Math.cos(b) * 13.2, Math.sin(b) * 13.2, "", 3, 0.5); yield* P.wait(0.04);
  }
  yield* P.go(36.15, 11, "", 14); yield* P.go(36.15, 7.4, "", 8, 0.15); yield* P.until(() => GATHER.hang.ph === "ride", 5);
  yield* P.look([39, 14, 2]); yield* P.hold("KeyE", () => GATHER.hang.ph !== "ride", 40);
  yield* P.until(() => GATHER.hang.r < 8 || GATHER.hang.n === 3, 6);
  for (const k of ["push", "pin"]) for (let i = 0; i < 8 && GATHER.hang.ph === k; i++) {
    const at = () => (k === "push" ? GATHER.hang.edge && GATHER.hang.edge() : GATHER.hang.grip && GATHER.hang.grip()) || GATHER.hang.at;
    yield* P.look(at); yield* P.wait(0.2); yield* P.hold("KeyE", () => GATHER.hang.ph !== k, 9, at);
  } // prettier-ignore
  yield* P.wait(4.5); yield* P.look([44, 2, 14]); yield* P.hold("KeyE", () => !GATHER.hang || GATHER.hang.cage < 0.02, 40);
}
const rode = n => `w => (wholeNow() !== ${n} ? "whole " + wholeNow() : w === "meant" && fact("gather.pinned") !== ${n} ? "not by your hand" : BODY.y > 0.4 && BODY.y > PLACE.L.cage.at[1] + 0.3 && !BODY.pose && BODY.y < 4.8 ? "in the air" : gone !== 1 ? "then " + gone : "")`; // prettier-ignore
module.exports = [
  {
    // out by the covered way: the plate, its line over the rail
    id: "first", most: 75, at: [39, 14, 0],
    open: day() + 'const p = gatherWho("toll"); personPlace(p, 42.6, 24.4, 2.4); GATHER.leg = 5; bodyPlace(41, 24.2, -Math.PI / 2); doorSet(PLACE.doors.toll, true); LIVED.run(1.5);',
    meant: function* (P) {
      yield* P.go(41, 14.35, "", 14, 0.2); yield* P.look([39, 14, 0]); yield* P.until(() => GATHER.look && GATHER.look.ph === "swing", 30); while (GATHER.look.ph === "swing") (yield* P.look(() => GATHER.look.at, 0.2), yield* P.wait(0.1));
      yield* P.look(() => GATHER.look.end || GATHER.look.at); yield* P.hold("KeyE", () => fact("gather.held") !== undefined, 7);
    },
    ends: () => GATHER.beat === "whole", check: w => (w === "meant" && fact("gather.held") !== true ? "held: " + fact("gather.held") : w === "still" ? "" : ""), not: { still: "you stand in her gallery, behind the door: nothing runs yet", away: "as still", off: "may stay in her gallery: see rail", wild: "as off" },
  }, // prettier-ignore
  {
    // at the rail already, and doing nothing there
    id: "rail", most: 60, at: [39, 14, 0], open: day("first") + "bodyPlace(41, 14.4, -Math.PI / 2); LIVED.run(0.3);", meant: [["wait", 2], ["look", [39, 14, 0]], ["wait", 20]],
    ends: () => GATHER.beat === "whole", check: w => (w === "still" && fact("gather.held") !== false ? "held: " + fact("gather.held") : ""),
  }, // prettier-ignore
  {
    id: "meal", most: 75, open: day("eat") + "bodyPlace(31, -26.6, -Math.PI / 2); LIVED.run(16);", seat: () => !!GATHER.sat || (BODY.pose && !!BODY.pose.up), at: () => gatherWho("jory").head(),
    meant: function* (P) { yield* P.look([31, 0.8, -28.6]); yield* P.press("KeyE"); yield* P.until(() => GATHER.ask, 40); const j = () => gatherWho("jory").head(); yield* P.look(j); yield* P.wait(0.2); yield* P.hold("KeyE", () => !GATHER.ask, 5, j); },
    ends: () => GATHER.beat === "pump" || GATHER.beat === "work", check: w => (w === "meant" && fact("gather.jory") !== "bread" ? "jory: " + fact("gather.jory") : ""), not: { still: "the bench waits for you: nothing runs", away: "as still", off: "as still", wild: "as still" },
  }, // prettier-ignore
  {
    id: "work", most: 100, open: day("work") + "bodyPlace(44, 14, 1.2); LIVED.run(0.5);", at: () => gatherWho("hadek").head(),
    meant: function* (P) { for (let i = 0; i < 2; i++) { yield* P.go(47.8, 19.0, "", 14, 0.25); yield* P.look([47.8, 0.95, 20.2]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.go(45.6, 12.4, "", 20, 0.3); yield* P.look([45.6, 0.8, 10.6]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.wait(0.5); } }, // prettier-ignore
    ends: () => GATHER.beat === "rack", check: w => (w === "meant" && fact("gather.carried") !== 2 ? "carried " + fact("gather.carried") : STAGE.fade < 0.9 ? "black" : ""),
  }, // prettier-ignore
  {
    id: "night", most: 110, legs: 12, open: day("rack") + "bodyPlace(50.9, -31.6, -2); LIVED.run(1);", seat: () => GATHER.lying || (BODY.pose && !!BODY.pose.up) || STAGE.fadeTo < 1, at: [44.6, 1.2, -28],
    meant: function* (P) { for (let i = 0; i < 3 && !GATHER.lying; i++) { yield* P.look([50.9, 2.0, -32.75]); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.wait(0.6); } yield* P.until(() => STAGE.act && STAGE.act.gather === "sleep", 40); yield* P.wait(1); yield* P.hold("KeyE", () => GATHER.slept, 4); },
    ends: () => GATHER.beat === "order", not: { still: "the bunk waits", away: "as still", off: "as still", wild: "may walk about all night" },
  }, // prettier-ignore
  { id: "caught", most: 60, open: day("rack") + 'gatherBeat("night"); bodyPlace(47, -19, 1.57); LIVED.run(5); const h = gatherWho("hadek"); bodyPlace(h.x + Math.cos(h.yaw) * 3, h.z + Math.sin(h.yaw) * 3, h.yaw + Math.PI);', meant: function* (P) { yield* P.until(() => TALK.on, 20); yield* P.talk(); yield* P.wait(4); }, at: () => gatherWho("hadek").head(), ends: () => fact("gather.caught") && !TALK.on, not: { still: "he walks his round and may not pass you", away: "as still", off: "you walk away from him: he may not see you", wild: "as off" }, check: () => (STAGE.fadeTo < 1 ? "black" : "") }, // prettier-ignore
  { id: "car", most: 60, open: day("car") + "bodyPlace(66.2, 14, -1.2); LIVED.run(1.5);", at: [66.9, 1.4, 12.85], meant: function* (P) { yield* P.look([66.9, 1.4, 12.85]); yield* P.press("KeyE"); }, ends: () => PLACE.id === "lung", not: { still: "the lever waits", away: "as still", off: "as still", wild: "as still" }, check: () => (STAGE.fade < 0.5 ? "black" : "") }, // prettier-ignore
  { id: "valve", most: 150, at: there, open: home("lung", '"x.x": 1'), meant: part, ends: () => gone > 0, check: rode(1) },
  { id: "pane", most: 150, at: there, open: home("quota", '"gather.whole": 1, "gather.half": true'), meant: part, ends: () => gone > 0, check: rode(2) },
  { id: "lens", most: 170, at: there, open: home("eye", '"gather.whole": 2, "gather.half": true, "eye.end": "took", "eye.lens": "whole"', 51, 9), meant: part, ends: () => gone > 0, check: rode(3) },
  {
    id: "half", most: 120, at: there,
    open: home("lung", '"gather.whole": 1', 48, 14) + "GATHER.shown = true; GATHER.hang = null; GATHER.half = true; GATHER.shown = false; GATHER.goal = 1; LIVED.run(0.3);",
    meant: function* (P) {
      yield* P.go(49.3, 13.6, "", 10, 0.25); yield* P.look([49.33, 1.4, 12.32]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.go(50.3, 13.4, "", 6, 0.3); yield* P.look([43, 14, 3]);
      for (let i = 0; i < 30 && GATHER.hang && ["winch", "brake"].includes(GATHER.hang.ph); i++) { const k = GATHER.hang.ph; yield* P.wait(0.3); yield* P.hold("KeyE", () => !GATHER.hang || GATHER.hang.ph !== k, 40); }
    },
    ends: () => !!fact("gather.half") && !GATHER.hang, check: w => (wholeNow() !== 1 || PLACE.L.half.hidden ? "not there" : w === "meant" && !fact("gather.pinned") ? "not by you" : ""),
  }, // prettier-ignore
  { id: "plain", most: 40, at: [39, 26, 0], open: home("eye", '"gather.whole": 2, "gather.half": true, "eye.end": "burnt", "eye.lens": "none"'), meant: [["wait", 1], ["look", [39, 26, 0]]], ends: () => gone > 0, check: () => (wholeNow() !== 2 ? "whole " + wholeNow() : "") }, // prettier-ignore
];

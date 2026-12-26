// The store under Tamo's shop, as five players: the mirror out of the chain and your gun, they break in, hide and climb, the talk, the grab at your foot, it comes down, up the ladder.
// (node tools/lived.js pledge)
const here = (phase, more = "") => `for (const k in LEDGER.facts) if (/^pledge|^tamo/.test(k)) delete LEDGER.facts[k]; factSet("pledge.how", "bought"); PLEDGE.how = "bought"; PLEDGE.kept = []; PLEDGE.keepBest = 0; PLEDGE.back = "${phase}"; placeStart("pledge"); LIVED.run(1.5); ${more}`;
const dark = here("dark", `LIVED.run(12);`);
const waits = { still: "nothing presses down here: it waits for you, and says how", away: "as still", off: "as still", wild: "as still" }; // prettier-ignore
module.exports = [
  {
    // out along the chain, the mirror loose, back with it, and your gun
    id: "mirror", most: 90, open: here("quiet"), at: () => PLACE.L.knot.at, not: waits,
    meant: function* (P) {
      yield* P.go(3.3, 9); yield* P.look([4.2, 2.3, 9]); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.until(() => PLEDGE.hang && PLEDGE.hang.t > 1, 4);
      yield* P.look([12, 6, 9]); yield* P.keys("KeyW", () => !PLEDGE.hang || PLEDGE.hang.s < PHANG.knot + 0.2, 14);
      yield* grab(P, () => { const k = PLACE.L.knot.at; return [k[0], k[1] - 0.55, k[2]]; }, () => PLEDGE.jam === "gone");
      yield* P.until(() => !PLEDGE.hang, 16); yield* P.until(() => PFLOW.v < 0.02, 12); yield* P.wait(1);
      for (let i = 0; i < 4 && !PLEDGE.took; i++) { yield* P.look(() => PLACE.uses.find(u => u.say && u.say() === "Take your gun")?.at() || [4.2, 1.4, 9]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.wait(0.6); }
    },
    ends: () => PLEDGE.took, check: w => (w === "meant" && GUN.id !== "tack" ? "no gun in your hand" : ""),
  }, // prettier-ignore
  {
    // back at the lift: they break in, the lamps go out floor by floor, three lights come down
    id: "raid", most: 100, open: here("river"), at: [12, 8, 9],
    meant: function* (P) { yield* P.go(-0.8, 8.9); yield* P.look([-1.42, 1.2, 8.6]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => PLEDGE.phase === "dark", 45); yield* P.wait(8); yield* P.go(1.3, 8.8); yield* P.go(2.6, 6.6); yield* P.until(() => PLEDGE.came, 60); },
    ends: () => PLEDGE.phase !== "river" && PLEDGE.came, check: () => (HUD.line ? "" : "no task"),
  }, // prettier-ignore
  {
    // still among the coats till they are past, then up along the chain, and it breaks. Who only hides hears it crack in the end
    id: "climb", most: 130, open: dark, at: [12.6, 1.2, 14.4],
    meant: function* (P) {
      yield* P.wait(6); yield* P.go(3.3, 9); yield* P.look([4.2, 2.3, 9]); yield* P.wait(0.3); yield* P.press("KeyE"); yield* P.until(() => PLEDGE.hang && PLEDGE.hang.t > 0.8, 4);
      yield* P.look([17, 9, 9]); yield* P.keys("KeyW", () => !PLEDGE.hang, 40);
    },
    ends: () => ["break", "run"].includes(PLEDGE.phase) || (PLEDGE.leave && !PLEDGE.hang) || FIGHT.down > 0, check: w => (w === "meant" && !["break", "run"].includes(PLEDGE.phase) ? "not up: " + (PLEDGE.hang && PLEDGE.hang.s) : ""),
  }, // prettier-ignore
  {
    // he has your foot: kick, or he pulls you down
    id: "foot", most: 40, open: dark + `bodyPlace(3.3, 9, 0, 0); LIVED.run(0.3); pledgeOut(); LIVED.run(1); pledgeSpotted(pledgeFoe("mott"));`, at: () => pledgeFoe("mott").p.head(),
    meant: function* (P) { yield* P.until(() => PLEDGE.grab, 20); for (let i = 0; i < 4 && PLEDGE.grab; i++) { yield* P.press("Space"); yield* P.wait(0.5); } },
    ends: () => !PLEDGE.hang || PLEDGE.hang.s < 17.5 /* (climbed out of his reach) */ || ((window.footed ||= !!PLEDGE.grab) && !PLEDGE.grab), check: w => (window.footed = 0, w === "meant" && !PLEDGE.hang ? "he pulled you down" : ""),
  }, // prettier-ignore
  {
    // three answers; who says nothing and walks off is looked for again
    id: "meet", most: 60, open: dark + `const f = pledgeFoe("sethe"); bodyPlace(f.p.x - 2.6, 15.4, 0.4); LIVED.run(0.2); pledgeCall();`, at: () => pledgeFoe("sethe").p.head(), legs: 20,
    meant: function* (P) { yield* P.until(() => TALK.on, 10); yield* P.pick("I'll tell the guards"); yield* P.talk(); yield* P.until(() => PLEDGE.leave, 14); },
    ends: () => PLEDGE.leave || PLEDGE.refused || PLEDGE.grace > 0 || (TALK.on && TALK.ready), check: w => (w === "meant" && PLEDGE.deal !== "job" ? "deal: " + PLEDGE.deal : ""),
  }, // prettier-ignore
  {
    // the chain goes: her arm, up the stair, his legs, the ladder. Who lies there is dragged on
    id: "fall", most: 300, open: dark + `PLEDGE.way = "quiet"; pledgePeace(); bodyPlace(18.3, 9, 1.57, 7.2); pledgeBreak();`, at: [19, 10, 9],
    not: { still: "it waits: they call, and the way is marked", away: "as still", off: "as still", wild: "as still" },
    meant: function* (P) {
      const run = "ShiftLeft"; // prettier-ignore
      yield* P.until(() => PLEDGE.phase === "run", 12);
      yield* P.go(18.3, 6.4); yield* grab(P, [19.1, 8.0, 5.2], () => PLEDGE.freed); yield* P.wait(2.5);
      yield* P.go(18.2, 9.2, run); yield* P.go(19.1, 11, run); yield* P.go(19.1, 15.9, run); yield* P.go(18.6, 16.8, run); yield* P.go(8, 16.8, run, 18); yield* P.go(1.6, 16.8, run, 12); yield* P.go(1.35, 12.3, run, 12);
      yield* grab(P, [1.0, 11.6, 11.3], () => PLEDGE.pinned); yield* P.wait(1.5);
      yield* P.go(1.8, 10.4); yield* P.go(1.3, 9.1); yield* P.go(-0.6, 9, "", 5);
      yield* P.look([-1.5, 12.2, 9]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.keys("KeyW", () => PLEDGE.over, 9);
    },
    ends: () => PLEDGE.over, check: w => (w === "meant" && (!PLEDGE.pinned || !PLEDGE.freed) ? "nobody helped" : ""),
  }, // prettier-ignore
  {
    // the shutter of his back room
    id: "shutter", most: 60, open: here("run", `PLEDGE.freed = PLEDGE.pinned = true; factSet("pledge.tamo", "helped"); PLEDGE.best = PLEDGE_UPS[11] - 0.5; bodyPlace(-0.6, 9, 3.14, 10.8); LIVED.run(0.2); pledgeLeave(); PLEDGE.climb.h = 2.74;`), at: [11.7, 1.2, -14.8],
    not: { still: "on a ladder: it waits for you", away: "as still" },
    meant: function* (P) { yield* P.keys("KeyW", () => PLEDGE.over, 5); yield* P.until(() => PLACE.id === "well", 30); yield* grab(P, [11.7, 1.1, -14.86], () => PWELL.up && PWELL.up.S.to > 0.98); yield* P.go(11.8, -13.5); yield* P.wait(2); },
    ends: () => PLACE.id === "well" && (!PWELL.up || PWELL.up.S.up > 0.9), check: w => (w === "meant" && PWELL.up ? "not out" : ""),
  }, // prettier-ignore
];
module.exports.page = () => (window.grab = function* (P, at, till, most = 9) { for (let i = 0; i < 4; i++) { yield* P.look(at); yield* P.wait(0.15); if (yield* P.hold("KeyE", till, most, at)) return; } }); // prettier-ignore

// The Deep Pledge, as five players: the river wakes, the rail sticks, the lamps go on your walk, she wants to see the number, over the drop with the coats, it all comes down, up the ladder.
// (node tools/lived.js pledge)
const here = (phase, more = "") => `for (const k in LEDGER.facts) if (/^pledge|^tamo/.test(k)) delete LEDGER.facts[k]; factSet("pledge.how", "bought"); PLEDGE.how = "bought"; PLEDGE.kept = []; PLEDGE.keepBest = 0; PLEDGE.keepWhole = false; PLEDGE.back = "${phase}"; placeStart("pledge"); LIVED.run(1.5); ${more}`;
const dark = here("dark", `PLEDGE.torchT = 17; LIVED.run(1);`);
module.exports = [
  {
    // you throw it: deck after deck, and then it walks
    id: "river", most: 150, open: here("", `LIVED.run(8);`), at: [10, 5, 9],
    meant: function* (P) {
      yield* P.go(1, 9.6); yield* P.go(1, 11.4); yield* P.until(() => PLEDGE.lever, 45); yield* P.go(0.8, 12.5);
      yield* grab(P, [0.85, 1.2, 13.4], () => PLEDGE.phase === "river"); yield* P.go(1, 11.5); yield* P.go(3.3, 10.9); yield* P.look([10, 5, 9]); yield* P.until(() => PLEDGE.running, 30); yield* P.wait(8);
    },
    ends: () => PLEDGE.running && PFLOW.v > 0.5, check: () => (PLEDGE.phase === "river" && PLACE.L.lv.flat().some(l => l.on < 0.5) ? "decks still dark" : ""),
  }, // prettier-ignore
  {
    // out along the chain, lift her free, ride in with her, carry her in. Who does nothing hears her fall
    id: "mirror", most: 190, open: here("river", `PFLOW.s = 7 * 1.1 + 11; LIVED.run(0.3);`), at: () => PLACE.L.knot,
    meant: function* (P) {
      yield* P.until(() => PLEDGE.jam === "stuck", 12);
      yield* P.go(3.5, 8.8, "", 12); yield* P.look([4.2, 1.9, 8.75]); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => PLEDGE.hang && PLEDGE.hang.t > 1, 4);
      yield* P.look([12, 3.5, 9]);
      for (let k = 0; k < 40 && PLEDGE.hang && PLEDGE.hang.s > 16.1; k++) { yield* P.until(() => !PLEDGE.hang.warn, 3); yield* P.keys("KeyW", () => !PLEDGE.hang || PLEDGE.hang.warn > 0 || PLEDGE.hang.s < 16.05, 4); }
      yield* grab(P, () => { const k = PLACE.L.knot.at; return [k[0], k[1] - 1, k[2]]; }, () => PLEDGE.jam === "free");
      yield* P.until(() => !PLEDGE.hang, 14); yield* P.until(() => pledgeKnotS() > 22.6, 20);
      yield* P.go(1.6, () => PLACE.L.knot.at[2], "", 5); const at = () => pledgeFrame(0); yield* P.look(at); yield* P.wait(0.1); yield* P.press("KeyE");
      for (let k = 0; k < 8 && PLEDGE.jam !== "down"; k++) { yield* P.hold("KeyE", 0.9, 0.9, at); const a = at(); if (len2(a[0] - BODY.x, a[2] - BODY.z) > 1.1) yield* P.keys("KeyW", 0.6); }
    },
    ends: () => ["down", "gone"].includes(PLEDGE.jam), check: w => (w === "meant" && fact("pledge.mirror") !== "saved" ? "mirror: " + fact("pledge.mirror") + " " + PLEDGE.jam : ""),
  }, // prettier-ignore
  {
    // the number in your hand, and on the way the lamps go; three lights come round
    id: "lamps", most: 60, open: here("bench", `bodyPlace(1.5, 7.4, -1.6);`), at: [12, 8, 9],
    meant: function* (P) { yield* P.go(1.4, 5); yield* P.go(1.3, 2.4); yield* grab(P, [1.14, 0.95, 0.94], () => PLEDGE.whole, 12); yield* P.until(() => PLEDGE.came, 30); },
    ends: () => PLEDGE.phase === "dark" && PLEDGE.came, check: w => (w === "meant" && !PLEDGE.whole ? "not fitted" : ""),
  }, // prettier-ignore
  {
    id: "meet", most: 110, open: dark + `for (const f of PLEDGE.foes) f.stay = 99; const f = pledgeFoe("sethe"); bodyPlace(f.p.x - 2.2, 15.2, 0.8); LIVED.run(0.3); pledgeCall();`, at: () => pledgeFoe("sethe").p.head(), legs: 20,
    meant: function* (P) { const at = () => { const p = pledgeFoe("sethe").p; return [p.pos[0], p.neck.p[1] - 0.25, p.pos[2]]; }; yield* P.wait(4); yield* grab(P, at, () => PLEDGE.meet && PLEDGE.meet.step === "read"); yield* P.wait(5); yield* grab(P, at, () => PLEDGE.dealt); },
    ends: () => ["break", "run"].includes(PLEDGE.phase) || PLEDGE.refused, check: w => (w === "meant" && PLEDGE.deal !== "gun" ? "deal: " + PLEDGE.deal : ""),
  }, // prettier-ignore
  {
    // over the drop between two coats: round the boiler, the bell and the winch. Who only hangs there bumps, and falls, and gets up on the near side
    id: "ride", most: 50, open: dark + `for (const f of PLEDGE.foes) f.stay = 99; bodyPlace(9.6, 3.2, 1.57); LIVED.run(0.4); pledgeRide();`, at: [10, 1.5, 9],
    meant: function* (P) { yield* P.look([10, 1.8, 14]); yield* P.keys("KeyD", () => BODY.z > 7.6 || !PLEDGE.ride, 8); yield* P.keys("KeyA", () => BODY.z > 10.6 || !PLEDGE.ride, 8); yield* P.keys("KeyD", () => BODY.z > 12.9 || !PLEDGE.ride, 8); yield* P.until(() => !pledgeOverVoid() && BODY.z > 14.2, 6); yield* P.press("KeyE"); yield* P.wait(1); },
    ends: () => !PLEDGE.ride || BODY.z > 14.3, check: w => (w === "meant" && (PLEDGE.ride || BODY.z < 13.9) ? `at ${BODY.x.toFixed(1)}, ${BODY.z.toFixed(1)}, hit ${PLEDGE.ride && PLEDGE.ride.hits}` : ""),
  }, // prettier-ignore
  {
    // the chain goes; up while the galleries give way under you. Who lies there is dragged on, stair by stair
    id: "fall", most: 420, open: dark + `PLEDGE.way = "quiet"; pledgePeace(); bodyPlace(6, 16.8, 3); pledgeBreak();`, at: [19, 10, 9],
    meant: function* (P) {
      const run = "ShiftLeft"; // prettier-ignore
      yield* P.look([19, 10, 9]); yield* P.until(() => PLEDGE.phase === "run", 12);
      yield* P.go(9.6, 17.1, run); yield* P.go(3.4, 17.1, run, 9); yield* P.go(1.5, 16.2, run); yield* P.go(1.4, 9.2, run, 14); yield* P.go(1.5, 5.1, run, 9);
      yield* grab(P, [0.85, 4.3, 4.0], () => PLEDGE.pinned);
      yield* P.go(1.5, 1.4, run); yield* P.go(8, 1, run, 14); yield* P.go(12.6, 1, run); yield* P.go(18.2, 1.3, run); yield* P.go(18.4, 4, run);
      yield* grab(P, [19.1, 8.0, 5.2], () => PLEDGE.freed);
      yield* P.go(18.2, 9.2, run); yield* P.go(18.6, 9.7, "", 4); yield* P.look([18.7, 8.3, 10.3]); yield* P.wait(0.2); yield* P.press("KeyF"); yield* P.wait(1.5);
      yield* P.go(19.1, 11, run); yield* P.go(19.1, 15.9, run); yield* P.go(18.6, 16.8, run); yield* P.go(8, 16.8, run, 18); yield* P.go(1.2, 16.8, run, 12); yield* P.go(1.2, 9.1, run, 12); yield* P.go(-0.6, 9, "", 5);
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

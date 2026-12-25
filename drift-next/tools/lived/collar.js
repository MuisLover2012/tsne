// The tug under Toll's list: the brake, the bag and the needle, the slate, Bett's wall, the ring in a wreck (tools/lived.js)
const clean = `for (const k in LEDGER.facts) if (/^(quota|ring|folk|break|tail|taken)\\b/.test(k)) delete LEDGER.facts[k]; LEDGER.facts.tail = undefined; factSet("grand.taken", true); RING.bang = null;`;
// in the tug, Bett has said the first things; so many runs done
const tug = runs => `${clean} window.GAT ||= PLACES.gather; delete PLACES.gather; grandTry("quota"); if (TALK.on) (TALK.done = null, talkShut()); tailKept().began = true; factSet("quota.runs", ${runs}); factSet("quota.begun", true);`;
// a run that is over: her piece and seventeen loose in the bag; you have just come in
const home = (runs, who = true, fell = "") => `${tug(runs)} LIVED.run(0.3); tailPick(0); (() => { const run = TAIL.run; run.got = { parts: 17, cells: 2, things: [] }; if (run.quota) gearGive(run.quota.id, 1, { quiet: true }); run.know = { x: 1 }; Object.assign(TAILR, { stage: "out", over: false }); const q = quotaAlive; quotaAlive = () => ${who ? '"Rusk"' : '""'}; tailHome("${fell}"); quotaAlive = q; bodyPlace(-3.9, 0.3, Math.PI); })()`;
const bag = "() => bag()";
const free = () => quotaNow().stage === "free" && quotaRuns() > 0;
module.exports = [
  {
    id: "first", most: 40, open: tug(0) + "tailKept().began = false;", at: () => tailWho("bett"),
    meant: function* (P) { yield* P.until(() => TALK.on, 8); yield* P.pick("What does she want"); yield* P.pick("And if I keep"); yield* P.pick("look at the table"); },
    ends: () => tailKept().began || TAILR.stage === "home" && LIVED.t > 12,
  },
  {
    id: "weigh", most: 130, open: home(0), at: bag, not: {},
    meant: function* (P) {
      yield* P.until(() => QUOTA.at === "tie", 8);
      yield* P.go(-3.75, -0.9);
      yield* P.until(() => QUOTA.at === "wait", 40);
      yield* P.look(bag);
      yield* P.hold("KeyE", () => QUOTA.at === "hung", 4, bag);
      yield* P.until(() => QUOTA.at === "who", 40);
      yield* P.look([-4.46, 1.26, -1.66]);
      yield* P.press("KeyF");
    },
    ends: free, check: who => (who === "meant" && !(LIVED.t < 92 && fact("quota.hid") === "Rusk" && !fact("quota.short")) ? "not weighed as it should: " + JSON.stringify([fact("quota.hid"), fact("quota.short")]) : fact("quota.runs") !== 1 ? "not counted once" : ""),
  },
  {
    // you have taken more than rust out, and don't put it back: the ring asks
    id: "short", most: 140, open: home(0), at: bag,
    meant: function* (P) {
      yield* P.go(-3.75, -0.9);
      yield* P.until(() => QUOTA.at === "tie", 8);
      for (let i = 0; i < 3; i++) (yield* P.look(bag), yield* P.hold("KeyE", 1.1, 4, bag), yield* P.wait(0.2));
      yield* P.until(() => QUOTA.at === "wait", 40);
      yield* P.look(bag);
      yield* P.hold("KeyE", () => QUOTA.at === "hung", 4, bag);
      yield* P.until(() => QUOTA.at === "held" && RING.rule, 60);
      yield* P.wait(4);
      yield* P.look(bag);
      yield* P.hold("KeyE", () => QUOTA.at !== "held", 4, bag);
      yield* P.until(() => QUOTA.at === "who", 40);
      yield* P.look([-4.46, 1.26, -1.66]);
      yield* P.press("KeyE");
    },
    ends: free, check: who => (who === "meant" && !(fact("ring.debt") === 1 && fact("quota.told") && !fact("ring.bangs")) ? "it should have asked you, once: " + JSON.stringify([fact("ring.debt"), fact("quota.told"), fact("ring.bangs")]) : ""),
  },
  { id: "fell", most: 80, open: home(0, false, "air"), at: bag, meant: [["wait", 60]], ends: free },
  {
    // on the way out: the line runs, and somebody must lean on the brake
    id: "brake", most: 45, open: tug(0) + "LIVED.run(0.3); tailPick(0); bodyPlace(-7.35, 1.5, 1.57);",
    at: [-8.05, 0.8, 4.75],
    meant: function* (P) { yield* P.until(() => QUOTA.brakeOn, 12); yield* P.go(-7.2, 3.2); yield* P.go(-6.3, 4.3); yield* P.look([-7.17, 1.08, 4.72]); yield* P.hold("KeyE", () => TAILR.stage === "there", 25, [-7.17, 1.08, 4.72]); },
    ends: () => TAILR.stage === "there" && LIVED.t > 26,
    check: who => (who === "meant" && !TAIL.run.snug ? "she did not come in softly: " + QUOTA.brake : who === "still" && TAIL.run.snug ? "nobody leant on it" : ""),
  },
  ...[
    ["bolts", "open", function* (P) { for (const i of [0, 1, 2, 3]) { const at = [-10.77, K_BOLTS[i][0], K_BOLTS[i][1]]; yield* P.look(at); yield* P.hold("KeyE", () => QUOTA.bolts[i] || !QUOTA.count, 5, at); } }],
    ["irons", "mine", function* (P) { yield* P.go(-8.15, -0.95); const at = () => tailWho("bett").neck.p; yield* P.look(at); yield* P.hold("KeyE", () => !QUOTA.count, 9, at); }],
    ["kettle", "steam", function* (P) { const at = [-10.12, 1.05, -2.0]; yield* P.look(at); yield* P.hold("KeyE", () => !QUOTA.count, 5, at); }],
  ].map(([id, end, act], i) => ({
    id, most: 150, open: `${home(1, false)}; ${id === "kettle" ? 'factSet("ring.weak.steam", true);' : ""} quotaSettle(quotaNow().bag); quotaNow().stage = "wall"; QUOTA.place = null;`, at: () => tailWho("bett"), act,
    // (the others play it once: they do the same in all three)
    not: i ? { still: "as in bolts", away: "as in bolts", off: "as in bolts", wild: "as in bolts" } : undefined,
    meant: `function* (P) { yield* P.go(-9.7, -1.0, "", 20); yield* P.until(() => QUOTA.count, 70); yield* (${act}).call(null, P); }`,
    ends: () => fact("quota.done"),
    check: `who => who === "meant" && fact("quota.wall") !== "${end}" ? "it ended " + fact("quota.wall") : who === "still" && fact("quota.wall") !== "bett" ? "nobody did anything, and it ended " + fact("quota.wall") : RING.bang ? "it still goes off" : ""`,
  })),
  {
    // in a wreck: too far, it counts, you go back
    id: "far", most: 40, legs: 10,
    open: `${tug(0)} (() => { const c = tailChart()[0], run = quotaFill(tailFill(tailRunFor(c.seed, tailWishOf(c)))); Object.assign(run, { deck: 0, got: { parts: 0, cells: 0, things: [] }, rigs: [] }); TAIL.run = run; TAILR.stage = "out"; tailGo(run, 0); playGo(); FOES.list.length = 0; RING.rule.at = [BODY.x - 11, BODY.z]; RING.rule.far = 10; })()`,
    meant: [["wait", 3], ["do", () => (RING.rule.far = 14)], ["wait", 3]],
    ends: () => LIVED.t > 25 && !RING.bang,
    check: who => (who === "still" && !fact("ring.bangs") ? "it never went off" : who === "meant" && fact("ring.bangs") ? "it went off all the same" : ""),
  },
];
module.exports.page = () => (window.bag = () => [-4.6, K_BAG(), -1.15]);

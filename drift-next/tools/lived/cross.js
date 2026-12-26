// The crossing, as five players: getting up at once, the bunk, the marks, and Watch's three jobs (node tools/lived.js cross)
const at = (id, more = "") => `crossTry(${JSON.stringify(id)}); ${more} LIVED.run(0.3);`;
const seat = () => !!CROSS.sat || !!CROSS.lying || !!CROSS.eye || !!NIGHT.seat; // (a bunk, a stool, the hole in the wall: you went there yourself, and a step gets you out)
const over = id => `!!fact("cross.job.${id}")`;
module.exports = [
  {
    id: "first", seat, most: 120, open: 'crossTry(1); LEDGER.facts["cross.talked"] = undefined; delete LEDGER.facts["cross.talked"]; CROSS.job = null; HELM.away.told = {}; HELM.away.talk = 0; HELM.away.quiet = 0; helmSit(true); LIVED.run(0.3);', at: () => crossMan(),
    meant: function* (P) { yield* P.wait(1); yield* P.press("KeyF"); yield* P.wait(1); yield* P.go(-0.6, 0.1); yield* P.until(() => TALK.on, 40); yield* P.talk(); },
    ends: () => !!fact("cross.talked"), check: who => (who === "meant" && HELM.on ? "you could not get up" : ""),
  }, // prettier-ignore
  {
    id: "bunk", seat, most: 200, open: at(1, 'for (const j of CROSS_JOBS) factSet("cross.job." + j.id, "passed"); CROSS.job = null; bodyPlace(-4.3, -0.4, -2.4);'), at: () => crossMan(),
    meant: function* (P) { yield* P.look([-5.1, 0.6, -1.5]); yield* P.press(); yield* P.until(() => CROSS.lying && CROSS.lying.act, 8); yield* P.hold("KeyE", () => CROSS.sleeping, 4); yield* P.until(() => !CROSS.sleeping, 8); yield* P.wait(3); yield* P.keys("KeyW", 1); yield* P.wait(2.6); },
    ends: () => CROSS.watch > 1, check: who => (who === "meant" && !fact("cross.slept") ? "you never slept" : ""),
  }, // prettier-ignore
  {
    id: "marks", seat, most: 150, open: at("marks", "HELM.away.t = 0; HELM.k = 1; helmRise(); bodyPlace(-3.6, 0, 3);"), at: () => [2.9, 1.3, 0],
    meant: function* (P) { yield* P.wait(2); yield* P.go(-0.7, 0); yield* P.go(0.5, 0.7); yield* P.look([0.9, 1.0, 0]); yield* P.press(); yield* P.wait(12); if (!HELM.on) (yield* P.press()); },
    ends: () => QUEST.step === "raid",
  }, // prettier-ignore
  {
    id: "knock", seat, most: 200, open: at("knock"), at: [-1.32, 0.8, -2.06],
    meant: function* (P) {
      yield* P.wait(3); yield* P.go(-1.25, -1.05); yield* P.look([-1.2, 1.18, -2.05]); yield* P.press(); yield* P.wait(6);
      yield* P.look([-1.5, 0.53, -2.05]); yield* P.hold("KeyE", () => CROSS.job.d.open, 6, [-1.5, 0.53, -2.05]); yield* P.wait(2); yield* P.look([-1.34, 0.4, -2.18]); yield* P.press();
      yield* P.until(() => CROSS.job.d.shut, 12); yield* P.look([-0.6, 0.36, -2.43]); yield* P.press(); yield* P.until(() => STAGE.act, 40);
      yield* P.hold("KeyE", () => CROSS.job.d.s === "choose", 50, [-1.78, 0.64, -2.44]); yield* P.look([-1.9, 0.5, -2.3]); yield* P.press(); yield* P.until(() => TALK.on, 20); yield* P.talk();
    },
    ends: over("knock"), check: who => (who === "meant" && fact("cross.wall") !== "packed" ? "wall: " + fact("cross.wall") : ""),
  }, // prettier-ignore
  {
    id: "air", seat, most: 200, legs: 10, open: at("air"), at: [-5.87, 1.1, -0.4],
    meant: function* (P) {
      const E = function* (p, f = () => true) { yield* P.look(p); yield* P.press(); yield* P.wait(1); };
      yield* P.until(() => CROSS.job.t > 6, 12); yield* P.go(-5.0, -0.45); yield* E([-5.87, 1.0, -0.4]); yield* P.until(() => CROSS.job.d.s === "dark", 14); yield* E([-6.0, 1.82, -0.72]); yield* P.wait(1.5);
      yield* E([-5.98, 0.93, -0.55]); for (let i = 0; i < 3; i++) { yield* E([-5.3, 0.12, -0.45]); yield* P.wait(0.9); }
      yield* P.until(() => CROSS.job.d.sank, 40); yield* P.wait(2); yield* E([-6.0, 1.42, 0.44]); yield* P.go(() => crossMan().pos[0] + 0.6, () => crossMan().pos[2] - 0.2, "", 4, 0.4); yield* E(() => crossMan().head()); yield* P.wait(2);
      yield* P.go(-5.0, -0.42); yield* E([-5.95, 0.93, -0.5]); yield* E([-5.92, 1.12, 0.28]); yield* P.until(() => TALK.on, 10); yield* P.talk();
    },
    ends: over("air"), check: who => (who === "meant" && fact("cross.job.air") !== "mended" ? "air: " + fact("cross.job.air") : ""),
  }, // prettier-ignore
  {
    id: "sweep-dead", seat, most: 200, open: at("sweep", 'factSet("cross.heat", "off"); factSet("cross.wall", "left");'), at: () => [-2.35, 1.48, -4],
    meant: function* (P) { yield* P.wait(4); yield* P.go(-4.95, 0.1); yield* P.look([-6.0, 1.84, 0.12]); yield* P.press(); yield* P.wait(1.5); yield* P.go(-3.0, -0.4); yield* P.go(-2.0, -1.0); yield* P.until(() => NIGHT && CROSS.job.d.cupAct, 40); yield* P.hold("KeyE", () => CROSS.job.d.cupDone, 14, () => [WATCH.beam.cup.mat[12], 0.79, WATCH.beam.cup.mat[14]]); },
    ends: over("sweep"), check: who => (who === "meant" && (fact("cross.job.sweep") !== "dead" || WATCH.cupDown) ? "sweep: " + fact("cross.job.sweep") : ""),
  }, // prettier-ignore
  {
    id: "sweep-talk", seat, most: 200, open: at("sweep", 'factSet("cross.wall", "left");'), at: () => [-2.35, 1.48, -4],
    meant: function* (P) { yield* P.wait(5); yield* P.go(() => crossMan().pos[0] - 0.7, () => crossMan().pos[2] + 0.2, "", 5, 0.4); yield* P.look(() => crossMan().head()); yield* P.press(); yield* P.wait(4); yield* P.go(-2.4, -1.0, "", 6, 0.4); yield* P.look([-2.35, 1.74, -2.05]); yield* P.press(); yield* P.wait(1); yield* P.go(-0.7, 0); yield* P.go(0.5, -0.6); yield* P.until(() => CROSS.job.d.s === "ask", 60); yield* P.look([0.34, 1.4, -1.5]); yield* P.press(); yield* P.pick("One. Only me"); },
    ends: over("sweep"), check: who => (who === "meant" && fact("cross.seen") !== 1 ? "seen: " + fact("cross.seen") + " " + fact("cross.job.sweep") : ""),
  }, // prettier-ignore
];

// The three quiet jobs of the crossing, as five players: the pot, the voice (real, and bait), the case (node tools/lived.js nights)
const at = (id, more = "") => `${more} crossTry(${JSON.stringify(id)}); LIVED.run(0.3);`;
const seat = () => !!CROSS.sat || !!CROSS.lying || !!NIGHT.seat; // (the stool at the table: you sat down yourself, and a step gets you up)
const over = id => `!!fact("cross.job.${id}")`;
const go = '(function* (P) { yield* P.until(() => NIGHT.J && NIGHT.J.d.t > 6, 12); yield* P.go(1.6, 0.85); yield* P.look(NIGHT_RADIO); yield* P.press(); yield* P.pick("I\'m coming"); yield* P.talk(); yield* P.go(0.6, 0.6); yield* P.look([0.9, 1.0, 0]); yield* P.press(); yield* P.until(() => NIGHT.J.d.step === "fly", 8); KEYS.KeyW = true; })';
module.exports = [
  {
    id: "pot", seat, most: 330, open: at("pot"), at: () => crossMan(),
    meant: function* (P) {
      const d = () => NIGHT.J.d, step = s => () => !NIGHT.J || NIGHT.J.d.step === s, act = w => () => STAGE.act && val(STAGE.act.say).includes(w); // prettier-ignore
      yield* P.until(() => d().P && d().P.puffs && d().t > 4, 20); yield* P.go(-2.5, -0.6); yield* P.look([-2.4, 0.86, -1.7]); yield* P.press();
      yield* P.until(step("cut"), 30); while (d().step === "cut") { yield* P.press(); yield* P.wait(0.8); }
      yield* P.until(act("Tip"), 8); yield* P.hold("KeyE", step("tip"), 4); yield* P.until(act("Stir"), 12); yield* P.hold("KeyE", step("try"), 30); yield* P.until(act("Taste"), 4); yield* P.hold("KeyE", step("taste"), 3);
      yield* P.until(() => TALK.on, 10); yield* P.talk(); yield* P.until(act("salt"), 30); yield* P.hold("KeyE", 1.7); yield* P.until(() => TALK.on, 40); yield* P.pick("Whose"); yield* P.talk();
      yield* P.until(step("fill"), 10); yield* P.wait(1); while (d().step === "fill") { yield* P.press(d().his < d().mine ? "KeyF" : "KeyE"); yield* P.wait(1.3); }
      yield* P.until(act("Hand"), 6); yield* P.hold("KeyE", step("eat"), 5); yield* P.until(act("Eat"), 6); yield* P.hold("KeyE", step("talk"), 25); yield* P.until(() => TALK.on, 8); yield* P.talk();
      yield* P.until(step("tin"), 6); while (d().step === "tin") { yield* P.press(); yield* P.wait(0.5); }
      yield* P.until(() => TALK.on, 25); yield* P.talk(); yield* P.until(act("Take it"), 12); yield* P.hold("KeyE", () => d().took, 5, () => SCENES.items.ntwist.F.p);
    },
    ends: over("pot"), check: who => (who === "meant" && !["shared", "quiet"].includes(fact("cross.job.pot")) ? "pot: " + fact("cross.job.pot") : ""),
  }, // prettier-ignore
  {
    id: "voice", seat, most: 330, open: at("voice"), at: () => (NIGHT.J && NIGHT.J.d.guest ? NIGHT.J.d.guest.head() : NIGHT_RADIO),
    meant: `function* (P) { yield* ${go}(P); const d = NIGHT.J.d;
      const aim = f => function* () { while (!f()) { const a = d.at, H = HELM; lookBy(clamp(spTurn(Math.atan2(a[2], a[0]) - H.aim[0]), -0.15, 0.15), clamp(H.aim[1] - Math.asin(a[1] / len3(...a)), -0.1, 0.1)); KEYS.KeyW = d.step === "fly"; yield; } KEYS.KeyW = false; };
      yield* aim(() => d.step === "near")(); yield* aim(() => d.looked)(); yield* P.until(() => STAGE.act, 5); yield* P.hold("KeyE", () => d.step === "line", 4); yield* P.until(() => d.step === "winch", 9); yield* P.press("KeyF"); yield* P.wait(1); yield* P.go(1.0, 0.85);
      while (d.step === "winch") { yield* P.look([1.15, 0.84, 1.27]); yield* P.hold("KeyE", () => d.pull > 0.75 || d.step !== "winch", 5, [1.15, 0.84, 1.27]); yield* P.until(() => d.pull < 0.2, 3); }
      yield* P.go(-0.6, 0); yield* P.go(-3.3, 0.3); yield* P.until(() => PLACE.kit.lock.door.open > 0.95 && d.guest, 10); yield* P.go(-3.3, 1.35); yield* P.look([-3.32, 1.12, 2.24]); yield* P.press(); yield* P.until(() => d.reach, 15); yield* P.look(() => d.guest.arms[1].frame.p); yield* P.press(); yield* P.wait(1.2); yield* P.go(-2.4, 0.2);
      yield* P.until(() => d.step === "ikka" && d.t > 5, 50); yield* P.go(-4.2, 0.3); yield* P.until(() => TALK.on, 40); yield* P.talk(90); yield* P.until(() => d.ask, 20); yield* P.go(-3.3, 0.6); yield* P.go(-3.3, 1.35); yield* P.look([-3.32, 1.12, 2.24]); yield* P.press(); yield* P.until(() => d.open9, 6); yield* P.go(-2.4, 0.2); }`,
    ends: over("voice"), check: who => (who === "meant" && fact("cross.job.voice") !== "in" ? "voice: " + fact("cross.job.voice") : ""),
  }, // prettier-ignore
  {
    id: "bait", seat, most: 200, open: at("voice", 'factSet("walk.named", "hob");'), at: () => NIGHT_RADIO,
    meant: `function* (P) { yield* ${go}(P); const d = NIGHT.J.d;
      while (d.step === "fly") { const a = d.at, H = HELM; lookBy(clamp(spTurn(Math.atan2(a[2], a[0]) - H.aim[0]), -0.15, 0.15), clamp(H.aim[1] - Math.asin(a[1] / len3(...a)), -0.1, 0.1)); KEYS.KeyW = true; yield; } KEYS.KeyW = false;
      yield* P.until(() => STAGE.act, 8); yield* P.hold("KeyE", () => d.step === "trap", 4); yield* P.until(() => d.hooked, 12); yield* P.keys("KeyW", () => d.run, 12); }`,
    ends: over("voice"), check: who => (who === "meant" && fact("cross.job.voice") !== "caught" ? "voice: " + fact("cross.job.voice") : ""),
  }, // prettier-ignore
  {
    id: "lid", seat, most: 200, open: at("hums"), at: [-2.375, 0.9, -1.85],
    meant: function* (P) { yield* P.until(() => NIGHT.J.d.cloth && NIGHT.J.d.t > 10, 16); yield* P.go(-2.45, -0.95); yield* P.look([-2.4, 0.84, -1.8]); yield* P.hold("KeyE", () => NIGHT.J.d.step === "open", 6, [-2.4, 0.84, -1.8]); yield* P.until(() => TALK.on, 25); yield* P.talk(); },
    ends: over("hums"), check: who => (who === "meant" && fact("cross.job.hums") !== "open" ? "hums: " + fact("cross.job.hums") : ""),
  }, // prettier-ignore
  {
    id: "cover", seat, most: 200, open: at("hums"), at: [-2.375, 0.9, -1.85],
    meant: function* (P) { yield* P.until(() => NIGHT.J.d.cloth && NIGHT.J.d.t > 10, 16); yield* P.go(-1.1, -1.0); yield* P.look([-1.0, 1.3, -1.95]); yield* P.press(); yield* P.wait(0.6); yield* P.go(-2.45, -0.95); yield* P.look([-2.4, 0.84, -1.8]); yield* P.hold("KeyE", () => NIGHT.J.d.step === "cover", 6, [-2.4, 0.84, -1.8]); },
    ends: over("hums"), check: who => (who === "meant" && fact("cross.job.hums") !== "cover" ? "hums: " + fact("cross.job.hums") : ""),
  }, // prettier-ignore
];

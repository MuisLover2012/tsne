// The end of chapter C, as five players: Ren comes in, the pane, her wrist, her knees, the pin, the hall, the last plate, the walk in peace, cast off, her lamps, out of it. (node tools/lived.js run)
const page = () => {
  window.RUNL = {
    // in the big ship, he with you, everything before it done
    ship: more => { bigForget(); factSet("arrive.seen", true); playPart("bigship"); for (let i = 0; i < 400 && !BIG.made; i++) LIVED.run(0.1); Object.assign(BIG, { vada: "out", gather: "over", hlast: true, man: "with" }, more || {}); bigFact("man", "with"); }, // prettier-ignore
    man: (x, z) => (bigPut(bigWho("man"), x, z, Math.PI), mateStart(bigWho("man"))),
    // the start of a part of the fight. (it can't kill you here: that is the fight, and not what is asked)
    part: n => { RUNL.ship({ fight: "on", met2: true, jam: true, phase: n }); const A = REN_AT[n]; bodyPlace(...A.you, Math.PI); foeBack(bigFoe("ren"), ...A.ren, 0); bigFoe("ren").hp = (FOE_KINDS.ren.hp * (3 - n)) / 3; renPhase(n); RUNL.man(...A.man); LIVED.run(0.3); }, // prettier-ignore
    hit: n => { const f = bigFoe("ren"); foeHurt(f, n, [1, 0, 0], [f.p.x, 1.2, f.p.z], false); },
    pane: () => { RUNL.part(1); bodyPlace(66.6, 49.2, 1); for (let i = 0; i < 40 && !BIG.pane && !BIG.win; i++) (RUNL.hit(1), LIVED.run(0.1)); },
    knees: () => { RUNL.part(2); for (let i = 0; i < 60 && BIG.fight === "on"; i++) (RUNL.hit(1), LIVED.run(0.1)); },
    hall: (why, x) => { RUNL.ship({ fight: "over", jam: true }); bodyPlace(x, 49.9, Math.PI); RUNL.man(x + 1.4, 51); if (why === "spared") { foeBack(bigFoe("ren"), 86, 48, 0); BIG.wheeler = 0.001; } runGo(why); }, // prettier-ignore
    sky: f => { bigForget(); for (const k in f) bigFact(k, f[k]); playPart("bigaway"); LIVED.run(0.5); handsPlace(bodyCam(1)); helmSit(true); LIVED.run(0.3); },
    ren: () => bigFoe("ren").p.head(),
    next: () => PLACE.L.cuts[BIG.run ? BIG.run.next : -1],
    // over or under what stands off her side
    boom: () => { const S = SPACE.ship.at, b = AWAY_BOOMS.find(b => b[0] > S[0] - 5 && b[0] < S[0] + 150 && b[3] > S[2] - 6); return b ? (S[1] > (b[1] + b[2]) / 2 ? "KeyW" : "KeyS") : Math.sin(AWAY.t * 1.3) > 0 ? "KeyW" : "KeyS"; }, // prettier-ignore
    // run west; low under what is half way down; haul up what has shut
    run: function* (P, x) {
      for (const t = P.t + 60; P.t < t && BODY.x > x; ) {
        const c = RUNL.next(), d = c ? BODY.x - c.x : 99; // prettier-ignore
        if (c && d > 0 && d < 1.5 && c.k > 0.7) { yield* P.look([c.x, 1.1, 49.9]); yield* P.press("KeyE"); yield* P.wait(3); continue; } // prettier-ignore
        yield* P.look([x - 6, 1.3, 49.9], 0.3);
        yield* P.keys(d < 3 && d > -0.9 && c.k > 0.25 ? "KeyW ShiftLeft KeyC" : "KeyW ShiftLeft", 0.1);
      }
    },
  };
};
const seat = { legs: 999 }; // (the helm)
module.exports = [
  { id: "ren", most: 40, open: () => { RUNL.ship(); doorSet(PLACE.doors.gate, true); bodyPlace(50, 45.6, 1.57); RUNL.man(50.4, 44); LIVED.run(0.2); bodyPlace(50.2, 47, 2.6); }, at: () => RUNL.ren(), meant: [["go", "52", "49.9"], ["look", () => RUNL.ren()], ["until", () => BIG.phase === 0, 20]], ends: () => BIG.phase === 0 && BIG.fight === "on" }, // prettier-ignore
  { id: "shot", most: 40, open: () => { RUNL.ship(); bodyPlace(50.2, 47, 2.6); }, at: () => RUNL.ren(), meant: function* (P) { yield* P.wait(1.4); yield* P.look(() => RUNL.ren()); while (BIG.phase < 0 && P.t < 8) { yield* P.look(() => { const h = RUNL.ren(); return [h[0], h[1] - 0.4, h[2]]; }, 0.4); yield* P.press("Mouse0"); yield* P.wait(0.2); } }, ends: () => BIG.phase === 0 && BIG.fight === "on", check: who => (who === "meant" && LIVED.t > 8 ? "a shot should start it" : "") }, // prettier-ignore
  {
    id: "pane", most: 60, open: () => RUNL.pane(), at: () => RUNL.ren(),
    meant: function* (P) {
      yield* P.until(() => BIG.win > 0.1, 10);
      // iron by iron to her
      for (const t = P.t + 9; P.t < t && !BIG.wrist; ) {
        const h = runHand(bigFoe("ren")), I = runIron(); // prettier-ignore
        yield* P.look([h[0], 0.6, h[2]], 0.4);
        yield* P.keys(I.d < 1.35 && runNearHand() > 1.65 ? "KeyE KeyW" : "KeyW", 0.15);
      }
      yield* P.look(() => runHand(bigFoe("ren")));
      yield* P.hold("KeyE", () => BIG.save, 9, () => runHand(bigFoe("ren")));
    },
    ends: () => BIG.watched || !!BIG.run,
    check: who => (who === "meant" && fact("big.ren") !== "saved" ? "not saved: " + JSON.stringify([fact("big.ren"), fact("big.hand"), BIG.slips]) : who === "still" && !BIG.watched ? "she should have got in by herself" : ""),
  }, // prettier-ignore
  { id: "slip", most: 60, open: () => RUNL.pane(), at: () => RUNL.ren(), not: { still: "as pane", away: "as pane", off: "as pane", wild: "as pane" }, meant: function* (P) { yield* P.until(() => BIG.win > 1, 10); yield* P.until(() => runNearHand() < 1.6, 6); yield* P.look(() => runHand(bigFoe("ren"))); yield* P.hold("KeyE", 1.6, 9, () => runHand(bigFoe("ren"))); }, ends: () => BIG.watched, check: () => (fact("big.hand") !== "slipped" ? "hand: " + fact("big.hand") : "") }, // prettier-ignore
  { id: "knees", most: 60, open: () => RUNL.knees(), at: () => RUNL.ren(), meant: function* (P) { yield* P.until(() => BIG.kneelT > 0.2, 8); yield* P.go(() => bigFoe("ren").p.x + 1.5, () => bigFoe("ren").p.z); yield* P.look(() => RUNL.ren()); yield* P.press("KeyE"); yield* P.wait(5); }, ends: () => !!BIG.run, check: who => (who === "meant" && !(fact("big.lift") && fact("big.ren") === "spared") ? "ren: " + fact("big.ren") : who === "still" && fact("big.ren") !== "spared" ? "ren: " + fact("big.ren") : "") }, // prettier-ignore
  { id: "wheel", most: 60, open: () => RUNL.knees(), not: { still: "as knees", away: "as knees", off: "as knees", wild: "as knees" }, meant: function* (P) { yield* P.until(() => BIG.kneelT > 0.2, 8); yield* P.go(89.6, 47); yield* P.look([89.6, 1.25, 45.5]); yield* P.press("KeyE"); yield* P.wait(3); }, ends: () => !!BIG.run, check: () => (fact("big.ren") !== "beaten" ? "ren: " + fact("big.ren") : "") }, // prettier-ignore
  { id: "kill", most: 60, open: () => RUNL.knees(), not: { still: "as knees", away: "as knees", off: "as knees", wild: "as knees" }, meant: function* (P) { yield* P.until(() => BIG.kneelT > 0.6, 8); while (!bigFoe("ren").dead && P.t < 12) { yield* P.look(() => { const h = RUNL.ren(); return [h[0], h[1] - 0.4, h[2]]; }, 0.5); yield* P.press("Mouse0"); yield* P.wait(0.2); } }, ends: () => !!BIG.run, check: () => (fact("big.ren") !== "dead" ? "ren: " + fact("big.ren") : "") }, // prettier-ignore
  { id: "pin", most: 60, open: () => { RUNL.ship({ kid: "friend", kidGo: true }); bodyPlace(50.4, 48.2, -1.6); LIVED.run(0.2); }, at: () => [50.4, 1, 45], meant: function* (P) { yield* P.until(() => !PLACE.L.pin.hidden, 8); yield* P.wait(1); yield* P.go(50.2, 46.2); yield* P.look([50.4, 1.02, 45.2]); yield* P.press("KeyE"); yield* P.until(() => STAGE.act, 4); yield* P.look([50.42, 1, 45.1]); yield* P.hold("KeyE", () => !BIG.pin, 5, [50.42, 1, 45.1]); }, ends: () => !!BIG.run && !BIG.pin, check: who => (who === "meant" && fact("big.pin") !== "you" ? "pin: " + fact("big.pin") : "") }, // prettier-ignore
  { id: "hall", most: 300, open: () => RUNL.hall("spared", 84), at: () => [60, 1.5, 49.9], meant: function* (P) { yield* RUNL.run(P, 13.9); yield* P.keys("KeyW KeyC", () => BODY.x < 11.9, 10); yield* P.until(() => STAGE.act, 3); yield* P.go(11.2, 49.1); yield* P.look(() => [bigWho("man").pos[0], 1.1, bigWho("man").pos[2]]); yield* P.hold("KeyE", () => !BIG.tow, 5, () => [bigWho("man").pos[0], 1.1, bigWho("man").pos[2]]); }, ends: () => BIG.run && BIG.run.next < 0 && !BIG.tow && BODY.x < 13 && STAGE.fade > 0.9, check: who => (who === "meant" && fact("big.tow") !== "you" ? "tow: " + fact("big.tow") : who === "still" && !fact("big.carried") ? "not carried" : "") }, // prettier-ignore
  { id: "leave", most: 60, open: () => RUNL.hall("jam", 24), not: { still: "as hall", away: "as hall", off: "as hall", wild: "as hall" }, meant: function* (P) { yield* RUNL.run(P, 8); }, ends: () => fact("big.tow"), check: () => (fact("big.tow") !== "alone" ? "tow: " + fact("big.tow") : "") }, // prettier-ignore
  { id: "tear", ...seat, most: 40, open: () => RUNL.sky({ man: "with", out: "fired", ren: "beaten" }), meant: [["look", [6, 1.3, 2]], ["keys", "KeyD", () => AWAY.st === "fly", 9]], ends: () => AWAY.st === "fly", check: who => (who === "meant" && AWAY.hits ? "it should come off whole" : "") }, // prettier-ignore
  { id: "guns", ...seat, most: 120, open: () => RUNL.sky({ man: "with", out: "fired", ren: "beaten", kid: "friend" }), meant: function* (P) { yield* P.keys("KeyD", () => AWAY.st === "fly", 9); while (AWAY.st === "fly") yield* P.keys(AWAY.wink === 1 ? "KeyF" : RUNL.boom(), 0.2); yield* P.until(() => STAGE.act, 20); yield* P.hold("KeyE", () => !STAGE.act, 4); }, ends: () => AWAY.over, check: who => (!AWAY.dark ? "her lamps never went out" : who === "meant" && !(fact("big.blink") && fact("big.turned")) ? JSON.stringify([fact("big.blink"), fact("big.turned"), AWAY.hits]) : "") }, // prettier-ignore
  { id: "held", ...seat, most: 120, open: () => RUNL.sky({ man: "with", out: "held", ren: "saved" }), meant: function* (P) { while (!AWAY.over) yield* P.keys(AWAY.st === "go" ? "KeyD" : RUNL.boom(), 0.2); }, ends: () => AWAY.over, check: () => (fact("big.guns") !== "held" || !AWAY.dark ? "guns: " + fact("big.guns") : "") }, // prettier-ignore
  { id: "silent", ...seat, most: 120, open: () => RUNL.sky({ man: "with", out: "silent", lit: true, vada: "word" }), meant: function* (P) { while (!AWAY.over) yield* P.keys(AWAY.st === "go" ? "KeyD" : RUNL.boom(), 0.2); }, ends: () => AWAY.over, check: () => (!AWAY.lit || !AWAY.dark ? "lamps" : "") }, // prettier-ignore
  { id: "nohelm", most: 150, open: () => { bigForget(); for (const [k, v] of [["man", "with"], ["out", "fired"]]) bigFact(k, v); playPart("bigaway"); LIVED.run(0.5); }, meant: [], not: { away: "as still", wild: "as still", off: "as still" }, ends: () => AWAY.over }, // prettier-ignore
];
module.exports.page = page;

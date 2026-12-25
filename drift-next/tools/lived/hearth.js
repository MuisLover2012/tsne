// The people of the big ship, as five players: the gathering, his word (or Ferro's rods), it fails, nobody has the case, he is dead. (node tools/lived.js hearth)
const page = () => {
  window.HEARL = {
    ship: (more, x, z, yaw) => { bigForget(); factSet("arrive.seen", true); playPart("bigship"); for (let i = 0; i < 400 && !BIG.made; i++) LIVED.run(0.1); Object.assign(BIG, more || {}); if (x) bodyPlace(x, z, yaw || 0); LIVED.run(0.2); }, // prettier-ignore
    // she has said yes, in the red room
    deal: more => { HEARL.ship({ gather: "over", met: true, coat: true, pack: "them", ...more }, 50.2, 33.4, -1.7); bigPeace(); more && more.man ? 0 : bigCome(); bigWake(); LIVED.run(0.2); }, // prettier-ignore
    // on your way out, her "no" behind you
    out: (more, him) => { HEARL.ship({ gather: "over", met: true, coat: true, ...more }, 50.5, 34.6, 1.57); for (const id of ["r1", "r2", "r3"]) foeAway(bigFoe(id)); if (him) (bigCome(), LIVED.run(2)); doorSet(PLACE.doors.hold, true); LIVED.run(1); }, // prettier-ignore
    vada: () => bigWho("vada").head(),
    nila: () => bigWho("nila").head(),
  };
};
const carry = function* (P) {
  yield* P.go(49.3, 31.3); yield* P.until(() => STAGE.act, 12); yield* P.wait(0.3); yield* P.hold("KeyE", () => BIG.holder === "you", 8, HEARTH_CASE);
  for (const [x, z] of [[50.5, 34.4], [50.5, 37.3], [46, 38.5], [41.2, 38.5], [39.4, 37.4], [39.35, 30.4], [38.4, 28], [36, 27.4], hearthSpot(4.6, 0), hearthSpot(3.3, 0)]) yield* P.go(x, z, "", 14);
  yield* P.until(() => STAGE.act, 30); yield* P.hold("KeyE", () => BIG.hearth, 14, HEARTH_MOUTH); yield* P.wait(9); yield* P.look([24, 8, 21]);
}; // prettier-ignore
const lit = () => !!BIG.hearth && !BIG.taking, done = () => !!BIG.hdone; // prettier-ignore
module.exports = [
  {
    id: "gathering", most: 175, open: () => HEARL.ship({ coat: true }, 29.4, 20.9, 1.57), at: () => [30, 2, 32.6],
    meant: function* (P) {
      yield* P.go(29.4, 23.4); yield* P.until(() => !STAGE.grip, 9); yield* P.look(() => HEARL.nila()); yield* P.until(() => USE && /lamp/.test(val(USE.say)), 14); yield* P.press("KeyE"); yield* P.wait(1); yield* P.talk(); yield* P.look([31.8, 1.8, 30.9]);
      for (let i = 0; i < 3; i++) { yield* P.until(() => BIG.call, 60); yield* P.wait(0.5); yield* P.look([31.8, 1.8, 30.9]); yield* P.press("KeyE"); yield* P.wait(3); }
    },
    ends: () => BIG.gather === "over", check: who => (who === "meant" && !(fact("big.sang") && fact("big.gather") === "crowd" && BIG.lamp === "you") ? JSON.stringify([BIG.sang, fact("big.gather"), BIG.lamp]) : ""),
  }, // prettier-ignore
  { id: "word", most: 150, open: () => HEARL.deal(), at: () => HEARTH_CASE, meant: carry, ends: lit, check: who => (who === "meant" && fact("big.hold") !== "you" ? "held by " + fact("big.hold") : fact("big.hearth") !== "took" ? "hearth: " + fact("big.hearth") : BIG.man !== "with" ? "man: " + BIG.man : "") }, // prettier-ignore
  { id: "stays", most: 150, open: () => { HEARL.deal({ man: "stays" }); }, at: () => HEARTH_CASE, meant: carry, ends: lit, check: () => (BIG.man !== "stays" ? "man: " + BIG.man : "") }, // prettier-ignore
  { id: "rods", most: 150, open: () => HEARL.deal({ pack: "man", faint: true }), at: () => HEARL.vada(), meant: function* (P) { yield* P.wait(2); for (const [x, z] of [[50.5, 34.4], [50.5, 37.3], [46, 38.5], [41.2, 38.5], [39.4, 37.4], [39.35, 30.4], [38.4, 28], [36, 27.4], hearthSpot(4.6, 0), hearthSpot(3.3, 0)]) yield* P.go(x, z, "", 14); yield* P.until(() => STAGE.act, 30); yield* P.hold("KeyE", () => BIG.hearth, 14, HEARTH_MOUTH); }, ends: lit, check: who => (fact("big.hearth") !== "faint" || BIG.pack !== "man" ? fact("big.hearth") + " " + BIG.pack : who === "meant" && fact("big.hold") !== "you" ? "held by " + fact("big.hold") : "") }, // prettier-ignore
  { id: "fails", most: 160, open: () => HEARL.out({ pack: "them" }, true), at: () => HEARL.nila(), meant: function* (P) { yield* P.go(50, 39); yield* P.until(() => STAGE.act, 40); yield* P.hold("KeyE", () => !STAGE.act, 4, () => HEARL.nila()); }, ends: done, not: { still: "stands in the red room, which is before it", away: "stands in the red room, which is before it", off: "may walk back into the red room, which is before it" }, check: who => (fact("big.hearth") !== "failed" ? fact("big.hearth") : who === "meant" && fact("big.sleeve") !== "held" ? "sleeve: " + fact("big.sleeve") : BIG.man !== "with" ? "man " + BIG.man : "") }, // prettier-ignore
  { id: "stands", most: 70, open: () => { HEARL.out({ pack: "them" }, true); bodyPlace(50, 38.8, 2.6); }, at: () => HEARL.nila(), meant: [["until", () => fact("big.sleeve") || STAGE.grip, 40], ["keys", "KeyS", 3]], ends: done, check: who => (who === "meant" && fact("big.sleeve") !== "loose" ? "sleeve: " + fact("big.sleeve") : "") }, // prettier-ignore
  { id: "thief", most: 70, open: () => { HEARL.out({ pack: "you", vada: "out", alone: true }); PLACE.L.pack.hidden = true; bodyPlace(48.4, 38.8, 3); }, at: () => HEARL.nila(), meant: function* (P) { yield* P.until(() => STAGE.act, 40); yield* P.hold("KeyE", () => !STAGE.act, 5, () => HEARL.nila()); }, ends: done, check: who => (fact("big.hearth") !== "never" ? fact("big.hearth") : who === "meant" && BIG.pack !== "them" ? "pack " + BIG.pack : "") }, // prettier-ignore
  { id: "inside", most: 80, open: () => { HEARL.out({ pack: "them" }, true); bodyPlace(37.6, 27.6, 2.6); }, at: () => [32, 2, 31], meant: [["wait", 30]], ends: done, check: () => (fact("big.hearth") !== "failed" ? fact("big.hearth") : "") }, // prettier-ignore
];
module.exports.page = page;

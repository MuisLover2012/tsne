// Taken, as five players: the line at the helm (three ways), the long pull on foot, the table, the room and the door. (node tools/lived.js taken)
const man = 'factSet("fall.choice", "after"); factSet("big.end", "off"); factSet("big.man", "with");';
const go = (k, more = "") => `${more} takenTry(${JSON.stringify(k)}); LIVED.run(0.3);`;
const room = go("table") + 'for (let i = 0; i < 90 && !TAKENT.on; i++) LIVED.run(0.5);';
const feet = room + 'for (let i = 0; i < 90 && TAKENT.k !== "feet"; i++) LIVED.run(0.5);';
const lost = () => TAKEN.k === "swing" || TAKEN.k === "pull";
const helm = { legs: 10 };
module.exports = [
  { id: "breath", ...helm, most: 60, open: go("breath", man), meant: [["wait", 2], ["press", "KeyE"], ["wait", 4], ["keys", "KeyW", 3]], ends: () => ["fight", "swing"].includes(TAKEN.k) },
  { id: "pull-away", ...helm, most: 50, open: go("fight"), meant: function* (P) { yield* P.keys("KeyS ShiftLeft", () => lostNow(), 20); }, ends: lost, check: who => (who === "meant" && fact("taken.line") !== "fought" ? "line: " + fact("taken.line") : who === "still" && fact("taken.line") !== "still" ? "line: " + fact("taken.line") : "") }, // prettier-ignore
  { id: "shoot", ...helm, most: 60, open: go("fight", man), meant: function* (P) { yield* P.hold("Mouse0", () => TAKEN.freeAt > 0, 25, () => theLine()); yield* P.keys("KeyW Space", 4); }, ends: lost, not: { still: "as pull-away", away: "as pull-away", off: "as pull-away" }, check: who => (who === "meant" && fact("taken.line") !== "cut" ? "line: " + fact("taken.line") + " hp " + TAKEN.hp : "") }, // prettier-ignore
  {
    id: "pull", ...helm, most: 200, open: go("pull", man), at: () => [2.9, 1.3, 0],
    meant: function* (P) {
      yield* P.wait(3); yield* P.press("KeyF"); yield* P.wait(1);
      yield* P.until(() => TAKEN.told.one, 40); yield* P.go(1.45, 0.62); yield* P.look([1.98, 0.86, 0.45]); yield* P.press("KeyE"); yield* P.wait(2);
      yield* P.go(-0.2, 0.1); yield* P.go(-1.0, -0.9); yield* P.look([-1.0, 1.47, -1.99]); yield* P.press("KeyE"); yield* P.wait(1);
      yield* P.look([-2.35, 1.48, -4]); yield* P.wait(8); yield* P.until(() => !takenMan().path, 30); yield* P.go(takenMan().x + 0.75, takenMan().z + 0.4);
      yield* P.look(() => takenMan().head()); yield* P.hold("KeyE", () => TAKEN.mask === "him", 6, () => takenMan().head());
      yield* P.talk();
    },
    ends: () => TAKEN.k === "black" || TAKENT.on, check: who => (who === "meant" && fact("taken.mask") !== "him" ? "mask: " + TAKEN.mask : ""),
  }, // prettier-ignore
  {
    id: "straps", most: 90, legs: 40, open: room, at: () => TAKENT.ringAt || [19, 1.2, 27.7],
    meant: function* (P) {
      yield* P.until(() => TAKENT.w > 4.6, 20); yield* P.look(TAKEN_CUFF); yield* P.hold("KeyE", () => TAKENT.free, 6, TAKEN_CUFF); yield* P.until(() => TAKENT.ringK > 0.95, 20);
      yield* P.look(() => TAKENT.ringAt); yield* P.hold("KeyE", () => TAKENT.ringDone||TAKENT.seen.done || TAKENT.ringDone, 4, () => TAKENT.ringAt); yield* P.until(() => TAKENT.open, 30); yield* P.wait(1); yield* P.keys("KeyW", 1);
    },
    ends: () => TAKENT.k === "feet", check: who => (who === "meant" && fact("taken.act") !== "fought" ? "act: " + fact("taken.act") : who === "still" && fact("taken.act") !== "quiet" ? "act: " + fact("taken.act") : !ringOn() ? "no ring" : ""),
  }, // prettier-ignore
  {
    id: "room", most: 160, open: feet, at: () => TAKENT.toll.head(),
    meant: function* (P) {
      yield* P.hold("KeyE", 1.3, 3); yield* P.wait(2); yield* P.go(18, 29); yield* P.go(18, 26.9); yield* P.go(19.45, 26.6); yield* P.look(TAKEN_STEEL); yield* P.press("KeyE"); yield* P.wait(4); yield* P.press("KeyE");
      yield* P.go(20.45, 26.6); yield* P.look(TAKEN_BOWL); yield* P.hold("KeyE", () => TAKENT.eaten, 6, TAKEN_BOWL); yield* P.look(() => TAKENT.toll.head()); yield* P.press("KeyE"); yield* P.wait(0.5); yield* P.talk();
      yield* P.go(23.8, 28); yield* P.until(() => TAKENT.blown, 30); yield* P.until(() => TAKENT.seen.open, 30); yield* P.go(26.4, 28);
    },
    ends: () => fact("grand.taken"), check: who => (!TAKENT.blown ? "no helmet" : who === "meant" && !(fact("taken.saw") && fact("taken.ate") === "yes" && fact("taken.felt")) ? JSON.stringify([fact("taken.saw"), fact("taken.ate"), fact("taken.felt")]) : ""),
  }, // prettier-ignore
];
module.exports.page = () => {
  // (from the Gather straight into another place, as only a test goes: Yard's keep asks for lamps that are gone)
  const save = saveNow;
  saveNow = () => { try { save(); } catch {} }; // prettier-ignore
  window.lostNow = () => TAKEN.k === "swing" || TAKEN.over;
  // where the cable stands, 90 m out, in metres of the cabin
  window.theLine = () => { const S = SPACE.ship, g = takenOut([0, 0, 0], ...TAKEN_GRIP[0]), D = TAKEN_WAY, p = [0, 1, 2].map(i => g[i] + D[i] * 90 - S.at[i]), y = Math.atan2(p[2], p[0]) - S.yaw, h = Math.atan2(p[1], len2(p[0], p[2])) - S.pitch; return [HELM_EYE[0] + 50 * Math.cos(y), HELM_EYE[1] + 50 * Math.tan(h), HELM_EYE[2] + 50 * Math.sin(y)]; }; // prettier-ignore
};

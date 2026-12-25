// The Long Look, as five players: the keeper comes down (wrench, cloth, shot, stood still), the lens under your own head, the shutter key both ways, the clamps, the feed. (node tools/lived.js eye)
const place = (x, z, yaw, more = "", y = "") => `grandTry("eye"); for (let i = 0; i < 90 && !(PLACE.id === "eye" && EYEX.t > 3); i++) LIVED.run(0.5); EYES.crew = EYEX.crew = "deal"; EYES.z = 8; ${more} bodyPlace(${x}, ${z}, ${yaw}${y}); LIVED.run(0.2);`;
const door = more => place(77.2, -5, "Math.PI", more);
// she has been given over to you: up at the back of the lamp
const top = (more = "") => place(66, 3, "0", `eyeReady0(); EYEX.crew = "deal"; EYES.boss = "rest"; EYES.calm = 1; EYEX.boss = "won"; Object.assign(EYEX.k, { st: "wipe", low: 0 }); EYEX.pace = 0.45; ${more}`, ", 3") + "const c = Math.cos(EYEX.yaw), s = Math.sin(EYEX.yaw); bodyPlace(clamp(66 - c * 3.2, 62.9, 69.1), clamp(-s * 3.2, -3.1, 3.1), EYEX.yaw, 3); LIVED.run(0.1);";
const met = () => EYEX.boss === "on" || EYEX.boss === "won";
const no = { still: "nothing runs: she waits for you", away: "as still", off: "as still", wild: "as still" };
module.exports = [
  { id: "meet", most: 45, open: door(), at: () => keeperMid(), meant: function* (P) { yield* P.go(75, -5.6); yield* P.look(() => keeperMid()); yield* P.until(() => EYEX.k.act, 30); yield* P.look(() => eye()); yield* P.hold("KeyE", () => !EYEX.k.act, 5, () => eye()); yield* P.go(75.6, 4.4, "ShiftLeft", 12, 0.6); }, ends: met, not: { off: "back through the door: it wipes on, and waits" }, check: w => (w === "meant" && !(EYEX.k.f.hp < 36) ? "it felt nothing" : w === "still" && EYEX.k.f.hp !== 36 ? "hurt by nobody" : "") }, // prettier-ignore
  { id: "cloth", most: 45, open: door("EYES.cloth = 1;"), at: () => keeperMid(), meant: function* (P) { yield* P.go(75, -5.6); yield* P.look(() => keeperMid()); yield* P.until(() => EYEX.k.act, 30); yield* P.look(() => eye()); yield* P.hold("KeyE", () => EYES.cloth === 2, 6, () => eye()); yield* P.wait(8); }, ends: met, not: { off: "as meet" }, check: w => (w === "meant" ? (EYEX.boss !== "won" || fact("eye.keeper") !== "rest" || !PLACE.L.gate.hidden ? "it fights all the same" : "") : EYES.cloth !== 1 && w !== "wild" ? "the cloth is gone" : "") }, // prettier-ignore
  { id: "shot", most: 40, open: door("foeHurt(EYEX.k.f || (keeperMeet(), EYEX.k.f), 1, [1, 0, 0], [71, 7, 0]);"), at: () => keeperMid(), meant: [["go", 75.6, 4.4, "ShiftLeft", 12]], ends: met, not: { off: "as meet" } }, // prettier-ignore
  {
    id: "lens", most: 110, open: top(), seat: () => !!EYEX.glass, at: () => piece(),
    meant: function* (P) {
      yield* P.look(() => piece()); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => EYEX.glass && EYEX.glass.side, 3);
      yield* aimAt(P, EYE_W, () => EYES.woman); yield* P.until(() => PLACE.L.curtain.at[2] < -2, 6); yield* aimAt(P, EYE_M, () => EYES.saw === 2); yield* P.keys("KeyS", 0.4);
    },
    ends: () => EYES.saw === 2 && !EYEX.glass, not: no, check: () => (!fact("eye.saw") || !EYES.woman ? "not seen" : BODY.y < 2.9 || BODY.pose ? "you do not stand there again" : ""),
  }, // prettier-ignore
  // you lay your eye to it and do nothing at all: her clock takes you past both
  { id: "drift", most: 120, open: top() + " eyeGlassOn();", seat: () => !!EYEX.glass, at: () => piece(), meant: [["wait", 100]], ends: () => EYES.saw === 2, not: { off: "a step, and you are back from it", wild: "as off", away: "looks away: through her, that is only another part of it" } }, // prettier-ignore
  { id: "fleet", most: 90, open: top("EYES.saw = 2; EYES.woman = 1; EYEX.curtain = 1;"), seat: () => !!EYEX.glass, meant: function* (P) { yield* P.look(() => piece()); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => EYEX.glass && EYEX.glass.side, 3); yield* aimAt(P, EYE_W, () => EYEX.glass.fov < 0.3); for (let i = 0; i < 6 && !EYEX.sig; i++) { yield* P.hold("KeyE", 0.8); yield* P.wait(0.4); } yield* P.wait(10); }, ends: () => EYES.end === "third", not: no, check: () => (fact("eye.signal") !== "fleet" || fact("eye.lens") !== "cracked" || EYEX.glass || BODY.pose ? "signal " + fact("eye.signal") : "") }, // prettier-ignore
  { id: "rack", most: 90, open: top("EYES.saw = 2; EYES.woman = 1; EYEX.curtain = 1;"), seat: () => !!EYEX.glass, meant: function* (P) { yield* P.look(() => piece()); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => EYEX.glass && EYEX.glass.side, 3); yield* aimAt(P, EYE_M, () => EYEX.glass.fov < 0.3); for (let i = 0; i < 8 && !EYEX.sig; i++) { yield* P.hold("KeyE", 0.8); yield* P.wait(0.4); } yield* P.keys("KeyS", 0.4); yield* P.wait(9); }, ends: () => EYES.end === "third", not: no, check: () => (fact("eye.signal") !== "rack" ? "signal " + fact("eye.signal") : "") }, // prettier-ignore
  { id: "take", most: 60, open: top(), meant: function* (P) { for (const p of [() => by(1.95, 5.95, -1.05), () => by(1.95, 5.95, 1.05), () => by(2.5, 5.7, 0)]) { yield* round(P, p); yield* P.look(p); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.wait(2); } yield* P.wait(2); }, ends: () => EYES.end === "took", not: no, check: () => (!fact("eye.saw") || EYEX.lit ? "saw " + fact("eye.saw") : "") }, // prettier-ignore
  { id: "burn", most: 60, open: top(), meant: function* (P) { const p = () => by(-0.35, 4.75, -2.3); yield* round(P, p); yield* P.look(p); yield* P.wait(0.2); yield* P.press("KeyE"); yield* P.until(() => EYEX.flare, 4); yield* P.look([90, 4, 0]); yield* P.wait(6); }, ends: () => EYES.end === "burnt", not: no, check: () => (fact("eye.lens") !== "none" ? "lens" : "") }, // prettier-ignore
];
module.exports.page = () => {
  if (window.aimAt) return;
  window.eye = () => EYEX.k && EYEX.k.act && EYEX.k.act.at && stageSpot(EYEX.k.act.at, [0, 0, 0]);
  window.piece = () => { const c = Math.cos(EYEX.yaw), s = Math.sin(EYEX.yaw); return [66 - c * 2.85, 4.62, -s * 2.85]; }; // prettier-ignore
  window.by = (x, y, z) => { const c = Math.cos(EYEX.yaw), s = Math.sin(EYEX.yaw); return [66 + c * x - s * z, y, s * x + c * z]; }; // prettier-ignore
  // (through the lens the picture is what your eye sees, 9000 m off: it is yours as long as your head turns it. The mouse is still asked)
  const pace = drawPace;
  drawPace = cam => (pace(cam), EYEX.glass && LIVED.cam && (LIVED.cam.out = false));
  // turn her until the middle of the glass is on it, and rest there
  window.aimAt = function* (P, to, done) {
    for (const t = P.t + 40; P.t < t && !done(); ) {
      const G = EYEX.glass; if (!G || G.side === "far" && to === EYE_W) { yield; continue; } // prettier-ignore
      const k = G.side === "far" ? 0.34 : clamp(G.fov * 0.95, 0.12, 0.85), x = G.side === "far" ? 0.5 : eyeOff(to[0], G.yaw), y = G.side === "far" ? 0 : to[1] - G.pitch; // prettier-ignore
      if (Math.abs(x) > 0.012 || Math.abs(y) > 0.012) lookBy(clamp(x / k, -0.12, 0.12), (SET.flip ? 1 : -1) * clamp(y / k, -0.05, 0.05));
      yield;
    }
  };
  // round the platform to beside a thing on her
  window.round = function* (P, at) {
    const spot = () => { const p = at(), x = p[0] - 66, z = p[2], a = Math.atan2(z, x); return [66 + Math.cos(a) * 3.1, Math.sin(a) * 3.1, a]; }; // prettier-ignore
    for (const t = P.t + 20; P.t < t; ) { const [x, z, a] = spot(), me = Math.atan2(BODY.z, BODY.x - 66), d = eyeOff(a, me); if (Math.abs(d) < 0.2 && len2(BODY.x - x, BODY.z - z) < 0.5) break; const b = me + clamp(d, -0.5, 0.5); yield* P.go(clamp(66 + Math.cos(b) * 3.15, 62.8, 69.2), clamp(Math.sin(b) * 3.15, -3.2, 3.2), "", 2, 0.3); yield; } // prettier-ignore
  };
};

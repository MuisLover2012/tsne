// The big ship comes, as five players: the drive dying, the floor and the hole, the slit, which light, under her by hand, the rope over the deck. (node tools/lived.js arrive)
const quiet = 'placeStart("adrift"); LIVED.run(0.5);';
const blow = quiet + 'ADR.t = FALL_AT.fire - 6; for (let i = 0; i < 80 && ADR.step === "quiet"; i++) LIVED.run(0.25);';
const slit = blow + "for (let i = 0; i < 160 && !(FALL.s > 0); i++) LIVED.run(0.25);";
const where = 'placeStart("adrift"); LIVED.run(0.3); for (const [f, v] of [["man", "taken"], ["parcel", "gone"], ["fuse", 3], ["pump", 2], ["dead", true], ["seated", true]]) adFact(f, v); factSet("fall.taken", true); adGo("where"); LIVED.run(0.6); helmSit(true); LIVED.run(1.2);';
const under = where + 'adChoose("after"); for (let i = 0; i < 60 && !FALL.shadow; i++) LIVED.run(0.25);';
const aboard = 'factSet("fall.shadow", "dark"); factSet("arrive.wave", true); playPart("bigship"); PLAYING = true; HUD.menu = null; LIVED.run(1); for (let i = 0; i < 80 && !BIG.made; i++) LIVED.run(0.25);';
const helm = { legs: 10 };
module.exports = [
  { id: "quiet", ...helm, most: 75, open: quiet, meant: function* (P) { yield* P.wait(2); yield* P.talk(20); for (let i = 0; i < 9 && ADR.step === "quiet"; i++) (yield* P.until(() => STAGE.act || ADR.step !== "quiet", 25), yield* P.hold("KeyE", () => !STAGE.act, 3)); }, ends: () => ADR.step === "hook", check: who => (who === "meant" && !(FALL.starts > 0) ? "she never caught" : "") }, // prettier-ignore
  {
    id: "hole", most: 60, open: blow, at: () => adMan("man"),
    meant: function* (P) { yield* P.until(() => STAGE.act, 8); yield* P.hold("KeyE", () => fact("fall.plate"), 8); yield* P.until(() => FALL.panelTo === 1, 25); yield* P.wait(1); yield* P.go(CRAWL.x, -1, "", 5); for (let i = 0; i < 30 && !(FALL.push > 0); i++) (yield* P.look([CRAWL.x, 0.5, -2.08], 1), yield* P.press("KeyE"), yield* P.wait(0.4)); yield* P.until(() => STAGE.act, 9); yield* P.hold("KeyE", () => FALL.push < 0, 5); }, // prettier-ignore
    ends: () => FALL.s > 0, seat: () => FALL.push > 0, check: who => (who === "meant" && (fact("fall.plate") !== "you" || fact("fall.in") !== "you") ? "plate " + fact("fall.plate") + ", in " + fact("fall.in") : !fact("fall.gave") ? "no gift" : ""),
  }, // prettier-ignore
  { id: "slit", most: 90, open: slit, seat: () => !!FALL.eye, at: () => adMan("lead"), meant: function* (P) { yield* P.look([-2.05, 1.3, -0.4]); yield* P.keys("KeyD", 0.6); yield* P.until(() => STAGE.act, 30); yield* P.hold("KeyE", () => fact("fall.breath"), 9); yield* P.until(() => STAGE.act, 50); yield* P.hold("KeyE", () => ADR.step === "dark", 9); }, ends: () => ADR.step === "dark", check: who => (who === "meant" && fact("fall.breath") !== "held" ? "breath " + fact("fall.breath") : who === "still" && fact("fall.breath") !== "slipped" ? "breath " + fact("fall.breath") : "") }, // prettier-ignore
  { id: "gun", most: 90, as: { "heist.gun": true }, open: slit, seat: () => !!FALL.eye, meant: function* (P) { yield* P.until(() => FALL.q > 8 || FALL.s - FALL.in > 8, 20); for (let i = 0; i < 12 && !fact("fall.shot"); i++) (yield* P.look(() => [BODY.x, -0.2, -1.5], 0.8), yield* P.press("KeyE"), yield* P.wait(0.8), yield* P.look(() => { const m = adMan("grab"); return [m.pos[0], 0.62, Math.max(-2, m.pos[2] - 0.5)]; }, 0.8), yield* P.press("KeyE"), yield* P.wait(0.3)); }, ends: () => ADR.step === "dark", check: who => (who === "meant" && !fact("fall.shot") ? "no shot" + (fallHasGun() ? "" : " (no gun)") : "") }, // prettier-ignore
  { id: "where", ...helm, most: 60, open: where, meant: function* (P) { yield* P.wait(6); yield* P.look(() => SKY(AD_HER), 6); yield* P.wait(1.5); yield* P.keys("KeyW", () => !!ADR.go, 8); }, ends: () => !!FALL.shadow || !!ADR.last, check: who => (who === "meant" && fact("fall.choice") !== "after" ? "choice " + fact("fall.choice") : "") }, // prettier-ignore
  { id: "home", ...helm, most: 70, open: where, meant: function* (P) { yield* P.wait(4); yield* P.look(() => SKY(adHome()), 9); yield* P.wait(2); yield* P.look(() => SKY(adHome()), 5); yield* P.keys("KeyW", () => !!ADR.go, 8); yield* P.until(() => TALK.on, 30); yield* P.talk(); }, ends: () => !!FALL.shadow || HUD.end || ADR.go === "end", check: who => (who === "meant" && fact("fall.choice") !== "home" ? "choice " + fact("fall.choice") : "") }, // prettier-ignore
  {
    id: "under", ...helm, most: 260, open: under,
    meant: function* (P) {
      yield* P.until(() => STAGE.act, 30); yield* P.hold("KeyE", () => fact("fall.shadow"), 5);
      yield* P.until(() => ARRIVE.u && ARRIVE.u.on, 40);
      for (let was = false; ARRIVE.u && !ARRIVE.u.moor; ) (yield* P.keys(CREEP(), 0.15), !was && ARRIVE.u.kid === 1 && ((was = true), yield* P.press("KeyF")));
      for (let i = 0; i < 400 && !FALL.docked; i++) yield* P.keys(MOOR(), 0.12);
    },
    ends: () => FALL.docked, check: who => (!fact("arrive.knock") ? "no mooring" : who === "meant" && (fact("arrive.knock") !== "soft" || !fact("arrive.wave")) ? "knock " + fact("arrive.knock") + " after " + (ARRIVE.u.bumps || 0) + " bumps at " + (ARRIVE.u.sp || []).map(v => v.toFixed(1)) + ", wave " + fact("arrive.wave") : ""),
  }, // prettier-ignore
  { id: "rope", most: 75, open: aboard + "bodyPlace(14.6, 14.2, -1.57); LIVED.run(0.5);", meant: function* (P) { yield* P.go(14.6, 5.5); yield* P.go(23.6, 5.6); yield* P.until(() => STAGE.act, 8); yield* P.hold("KeyE", () => fact("arrive.bell"), 6, () => [24.32, 4.3, 5.5]); yield* P.look([28, 60, 10]); yield* P.until(() => ARRIVE_AB.bell > 90, 40); }, ends: () => fact("arrive.seen") && ARRIVE_AB.bell > 90, not: { still: "the stair is dark: nobody has to go up", away: "as still", off: "goes anywhere in the ship", wild: "as off" }, check: who => (fact("arrive.bell") !== "you" ? "bell " + fact("arrive.bell") : BODY.y < 2 ? "fell to " + BODY.y : "") }, // prettier-ignore
  { id: "rail", most: 60, open: aboard + "bodyPlace(23.2, 5.5, 0); BODY.y = BIG_G; LIVED.run(0.3);", at: () => bigWho("arbell"), meant: [["wait", 20]], ends: () => fact("arrive.seen"), check: who => (who !== "wild" && who !== "off" && fact("arrive.bell") !== "him" ? "bell " + fact("arrive.bell") : "") }, // prettier-ignore
  { id: "door", most: 60, open: aboard + "bodyPlace(26, 11, 0); LIVED.run(0.3);", meant: [["look", [28, 60, 10]], ["wait", 3]], ends: () => fact("arrive.seen") }, // prettier-ignore
];
module.exports.page = () => {
  // a point on the sky, in the cabin's own metres, from a direction of the world
  window.SKY = yaw => { const y = yaw - SPACE.ship.yaw; return [HELM_EYE[0] + 50 * Math.cos(y), HELM_EYE[1] + 2, HELM_EYE[2] + 50 * Math.sin(y)]; }; // prettier-ignore
  // the hands of somebody who waits for a gap between the lamps
  window.CREEP = () => {
    const U = ARRIVE.u, o = [0, 0]; let best = -1, side = 0, slow = 24; // prettier-ignore
    const sure = (z, v) => { let k = 99; for (let q = 0; q < 3.2; q += 0.4) for (let i = 0; i < ARRIVE_LAMPS.length; i++) { arriveSpot(i, ARRIVE.t + q, o); k = Math.min(k, len2(o[0] - U.x - v * q, o[1] - U.z - clamp(z - U.z, -15 * q, 15 * q))); } return k; }; // prettier-ignore
    for (const z of [-13, -7, 0, 7, 13]) for (const v of [3.5, 24, 41]) { const hall = Math.abs(U.x + v * 1.5 - ARRIVE_MOUTH.x) < 48 && Math.abs(z) < 12 ? -30 : 0, k = Math.min(sure(z, v), 19) + v * 0.05 - Math.abs(z - U.z) * 0.02 + hall; if (best === -1 || k > best) ((best = k), (side = z), (slow = v)); } // prettier-ignore
    return [Math.abs(side - U.z) > 1.2 ? (side > U.z ? "KeyD" : "KeyA") : "", slow < 10 ? "KeyS" : slow > 30 ? "KeyW" : ""].filter(Boolean).join(" ");
  };
  // and of somebody who brings her to the lock: from corner to corner, softly at the end
  window.MOOR = () => {
    const U = ARRIVE.u, p = U.at, N = arriveAlong(p, { p: [0, 0, 0], way: [0, 0, 0] }), D = ARRIVE_LOCK.ship, left = len3(p[0] - D[0], p[1] - D[1], p[2] - D[2]), Q = left < 22 ? D : ARRIVE_RUN[Math.min(6, Math.floor(N.k + 0.12) + 1)], k = []; // prettier-ignore
    for (const [i, a, b] of [[0, "KeyW", "KeyS"], [1, "KeyE", "KeyQ"], [2, "KeyD", "KeyA"]]) { const d = Q[i] - p[i] - U.sp[i] * (left < 22 ? 1.4 : 0.6); if (Math.abs(d) > (left < 22 ? 0.8 : 3)) k.push(d > 0 ? a : b); } // prettier-ignore
    return k.join(" ");
  };
};

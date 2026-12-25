// The Old Wind, as five players: the first breath on the gallery, the warm end, the valve in the dark, the lung that comes after you, the ride home. (node tools/lived.js lung)
const here = `for (const k in LEDGER.facts) if (/^lung\\b/.test(k)) delete LEDGER.facts[k]; placeStart("lung"); LUNG.away = null; factSet("ring.on", true); grandTry("lung"); LIVED.run(0.5);`;
const set = o => `${here} Object.assign(LUNG.s, ${JSON.stringify({ hall: true, home: true, strip: "warned", dogs: 0, ...o })});`;
const told = { start: 1, valve: 1, sefa: 1, wash: 1 };
const run = `${set({ dogs: 2, off: [1, 1], with: true, told: { ...told, dark: 1, came: 1 } })} lungNow(); LUNG.dark = 1; bodyPlace(37.6, -9.7, 0); lungEnd();`;
const ride = `${set({ run: true, at: 5, with: true, passed: true, freed: true, lenn: "saved", how: "took", end: "took", folk: "out", open: true, dogs: 2, told })} LUNG.mode = "pull"; lungL().cold.gone = true; lungRollAt(); LUNG_PASS.forEach((id, i) => lungPut(lungWho(id), ...LUNG_STAND[i], 0)); bodyPlace(151, 0, Math.PI); LUNG.s.boarded = true; lungHome2();`;
const who = id => `() => lungWho("${id}").head()`;
module.exports = [
  {
    // you walk out on the gallery and it breathes in
    id: "breath", most: 60, open: `${here} LUNG.s.strip = "warned"; bodyPlace(118, -9.4, Math.PI, 7); for (const y of [LUNG_G]) BODY.y = y;`, at: [66, 5, 0],
    meant: function* (P) { yield* P.go(114.8, -9.4); yield* P.until(() => LUNG.first && LUNG.first.on, 9); yield* P.hold("KeyE", () => !LUNG.first || LUNG.t > 14 && LUNG.t < 16, 20); yield* P.until(() => !LUNG.first, 20); },
    ends: () => LUNG.s.hall && !LUNG.first, check: () => (FIGHT.down ? `it killed you at ${[BODY.x, BODY.y, BODY.z].map(v => v.toFixed(1))}` : ""),
  }, // prettier-ignore
  {
    id: "welcome", most: 60, open: `${set({ home: false })} bodyPlace(22.4, 0.3, Math.PI);`, at: who("sefa"),
    meant: function* (P) { yield* P.wait(3); yield* P.go(20.2, 1.6, "", 12); const at = [19, 1, 2.35]; yield* grab(P, at, () => LUNG.s.fed); },
    ends: () => LUNG.s.home && LIVED.t > 18, check: w => (w === "meant" && !LUNG.s.fed ? "nothing eaten" : ""),
  }, // prettier-ignore
  {
    id: "valve", most: 110, open: `${set({ told })} LUNG.t = 15.5; bodyPlace(34.8, 0, 0);`,
    not: { still: "a room of its own: nothing runs till your hands begin", away: "as still", off: "as still", wild: "as still" },
    meant: function* (P) {
      const low = [36.2, 0.85, 0], still = () => lungStill() && LUNG.mode === "breath"; // prettier-ignore
      for (const n of [1, 2]) (yield* P.until(still, 12), yield* grab(P, low, () => LUNG.s.dogs >= n));
      for (const [i, z] of [[0, -0.95], [1, 0.95]]) (yield* P.look([36.5, 1.7, z]), yield* P.until(still, 12), yield* grab(P, [36.5, 1.7, z], () => LUNG.s.off[i]));
      yield* P.until(() => LUNG.s.told.came, 20);
      yield* P.go(() => lungWho("miri").x + 0.9, () => lungWho("miri").z, "", 10);
      yield* grab(P, () => { const p = lungWho("miri"); return [p.pos[0], 0.95, p.pos[2]]; }, () => LUNG.s.with);
      yield* P.go(38.4, -8.8, "", 12);
      yield* grab(P, [39.3, 1.2, -9.5], () => LUNG.s.open);
    },
    ends: () => LUNG.s.open, check: () => (fact("lung.folk") !== "out" ? "folk: " + fact("lung.folk") : ""),
  }, // prettier-ignore
  {
    // it is dark, two of them stand there. Who does nothing is taken by the hand
    id: "dark", most: 90, open: `${set({ dogs: 2, off: [1, 1], told })} bodyPlace(34.8, 0, Math.PI); lungNow(); LUNG.dark = 1;`, at: who("miri"),
    meant: function* (P) { yield* P.until(() => LUNG.s.told.came, 20); yield* P.go(() => lungWho("miri").x + 0.9, () => lungWho("miri").z, "", 10); yield* grab(P, () => { const p = lungWho("miri"); return [p.pos[0], 0.95, p.pos[2]]; }, () => LUNG.s.with); },
    ends: () => LUNG.s.with || LUNG.s.open || !LUNG.s.off[0] || !LUNG.s.off[1], not: { off: "you walk about in a quiet ship: nothing runs", wild: "as off" },
  }, // prettier-ignore
  {
    // through the hall with the lung behind you
    id: "tear", most: 260, open: run, at: () => (LUNG.roll ? [LUNG.roll.x, 2, 0] : [112, 8, -4]),
    meant: function* (P) {
      const run = "ShiftLeft"; // prettier-ignore
      yield* P.go(41.6, -9.7); yield* P.until(() => LUNG.s.run, 5); yield* P.look([112, 8, -4]); yield* P.until(() => !LUNG.tear, 15);
      yield* P.go(81, -10.2, run, 24);
      for (let k = 0; k < 5 && BODY.x < 90.4; k++) {
        yield* P.go(81.2, -10, "", 6);
        yield* P.look([97, 1.6, -9.9]);
        yield* P.until(() => BODY.x > 85 || Math.abs((LUNG.pt % 6) - 1.7) < 0.06, 8);
        if (BODY.x > 85) { yield* P.until(() => BODY.ground, 3); continue; }
        yield* P.keys("KeyW ShiftLeft", () => BODY.x > 83.4, 3); yield* P.keys("KeyW ShiftLeft Space", 0.1); yield* P.keys("KeyW ShiftLeft", () => BODY.ground && (BODY.x > 90.4 || BODY.x < 83), 4);
      }
      for (let k = 0; k < 6 && !LUNG.s.freed; k++) { yield* P.go(94.8, -9.6, "", 6); yield* P.look([95.75, 0.45, -10.2]); yield* P.wait(0.1); yield* P.hold("KeyE", () => LUNG.s.freed, 3.2, [95.75, 0.45, -10.2]); }
      yield* P.go(95.3, -8.95, "", 6); yield* P.go(96.2, -10.2, "", 12); yield* P.go(104.4, -10.2, run, 16);
      for (const x of [106.6, 112.4, 117.6]) (yield* P.until(() => LUNG.force < 0.6, 8), yield* P.go(x, -10.25, run, 16, 0.5));
      yield* P.go(121.6, -9.9, run, 16); yield* P.go(122, -8.4); yield* P.go(122, -0.2, "", 14); yield* P.go(129, 0, "", 14);
    },
    // (who only stands is dragged on, checkpoint by checkpoint, till it stops the hole in the wall behind him and the hall goes quiet)
    ends: () => LUNG.s.at > 4 || (LUNG.roll && LUNG.roll.plug >= 1), check: w => (w === "meant" && fact("lung.mardu") !== "saved" ? "mardu: " + [fact("lung.mardu"), LUNG.s.hang, LUNG.s.freed, LUNG.s.at, LUNG.s.falls, BODY.x.toFixed(1), LIVED.t | 0] : ""),
  }, // prettier-ignore
  {
    id: "ride", most: 70, open: ride, at: [160, 1.5, 0],
    meant: function* (P) { yield* P.wait(4); yield* P.look(() => lungWho("miri").head()); yield* P.press("KeyE"); yield* P.wait(5); yield* P.look(() => lungWho("sefa").head()); yield* P.press("KeyE"); yield* P.until(() => PLACE.id === "gather", 50); yield* P.wait(5); yield* P.go(63, 14, "", 12); },
    ends: () => PLACE.id === "gather" && !!fact("grand.lung"), check: () => (STAGE.fade < 0.9 ? "left in the dark" : ""),
  }, // prettier-ignore
];
// look at it first, then take hold (a press begins with what you look at)
module.exports.page = () => (window.grab = function* (P, at, till, most = 9) { for (let i = 0; i < 4; i++) { yield* P.look(at); yield* P.wait(0.15); if (yield* P.hold("KeyE", till, most, at)) return; } }); // prettier-ignore

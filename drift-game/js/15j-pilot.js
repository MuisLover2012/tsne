// ===== Pilot (Reflex + Focus): flying your runner in a fight. The perks are data in content/skills.js (tree "pilot") =====
// You start with guns, thrust, boost and turning. Target lock, Seekers, Quick boost, Chaff and Perfect boost are stats
// (shipLock, shipSeekers, shipDodge, shipChaff, shipPerfect) that 17c and 17i read; Burner discipline and Jammer are
// plain modifiers (boostEn, lockedOnRate). This file does the rest:
//   counter   after a perfect boost (17c "shipdodged"), time slows; you turn at nearly full speed (youTime), and your
//             cannon fires twice as fast and staggers double until the slow ends (shipFireCd, shipStag)
// and ship kills earn XP (outside, "spacekill"), so you can learn the tree by flying.
const PILOT = { cd: 5, len: 2.2, k: 0.25, self: 0.6, fire: 0.5, stag: 2 };
const PIL = { slow: false };
SFX.counter = (nz, tone) => {
  tone("sine", 520, 80, 0.8, 0.18);
  nz(0.9, 2600, 180, 0.12, "lowpass", 0.8);
};
// a perfect boost with Counter: slow time and open the counter
on("shipdodged", () => {
  if (!stat("shipPerfect", 0) || !abilityRank("shipcounter") || !abilityReady("shipcounter", PILOT.cd)) return;
  focusSlow(PILOT.len, PILOT.k);
  dropMods("counter");
  addMod("counter", "focusSelf", { add: PILOT.self });
  addMod("counter", "shipFireCd", { mul: PILOT.fire });
  addMod("counter", "shipStag", { mul: PILOT.stag });
  PIL.slow = true;
  sfx("counter");
  toast("<b>COUNTER</b><br><small>Hit back now</small>", 1);
});
// the slow over: the counter ends
on("shiptick", () => {
  if (PIL.slow && SLOWMO.t <= 0) {
    PIL.slow = false;
    dropMods("counter");
  }
});
// kills outside count: a ship, or a raider on a spacewalk
on("spacekill", h => gainXp(XP_FOR[h.how] || 20));
on("reset", () => {
  PIL.slow = false;
  dropMods("counter");
});

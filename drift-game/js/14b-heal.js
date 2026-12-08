// ===== healing: stims you carry, and stims guards drop =====
// F (or d-pad down) uses a stim: it heals over a second and a half, so you can't pop one mid-burst and shrug it off.
// You start with a few (stat "stims", set by the build in 15-builds); a guard you drop leaves one behind now and then,
// and the stall sells them. Listens to "tick" (13-walk) and "kill"; the health it gives back is capped at max.
const STIM = { heal: 40, time: 1.5, drop: 0.35 };
// use a stim if you have one and aren't already healing or at full health
function useStim() {
  if (S.stims <= 0) return toast("No stims", 1);
  if (S.hp >= S.maxHp || P.healLeft > 0) return;
  S.stims--;
  P.healLeft = STIM.heal * stat("stimHeal", 1);
  sfx("tink");
  toast("Stim", 0.8);
}
// the heal runs out over STIM.time
on("tick", ({ dt }) => {
  if (!(P.healLeft > 0) || S.hp <= 0) return;
  const h = Math.min(P.healLeft, (STIM.heal / STIM.time) * dt);
  P.healLeft -= h;
  S.hp = Math.min(S.maxHp, S.hp + h);
  if (S.hp >= S.maxHp) P.healLeft = 0;
});
// a dropped guard sometimes leaves a stim beside its cells
on("kill", d => {
  if (d.who && ENEMIES.includes(d.who) && Math.random() < STIM.drop)
    LOOT.push({ x: d.who.x + 0.3, y: d.who.y + 0.2, n: 0, stim: 1 });
});
on("reset", () => (P.healLeft = 0));
// low on health with a stim in your pocket: a reminder how to use it (at most every 10 s)
on("tick", () => {
  if (S.hp > 0 && S.hp <= S.maxHp * 0.35 && S.stims > 0 && !(P.healLeft > 0) && TIME > (P.stimHint || 0)) {
    P.stimHint = TIME + 10;
    toast("Low health: " + (padOn() ? "d-pad down" : "F") + " uses a stim", 2);
  }
});

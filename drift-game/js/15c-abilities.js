// ===== abilities: what skill-tree perks let you do, beyond bigger numbers (the perks are data in content/skills.js) =====
// A perk with "act" names one of the abilities below; its rank is the ability's stage. Each listens to the events
// core play emits (kill, killcam, dodge, hurt, tick, reset) and works through stats (05b) where it can:
//   charge      sprint into a guard and it goes down: Battering ram (15g)
//   dodgereload a dodge (or slide) while reloading finishes the reload
//   vanish      after a quiet kill you are very hard to see for a moment
// (Perfect dodge, the old "timeslip", lives with the rest of Acrobatics in 15e-acrobatics.)
// Gun-bound perks only act while you hold that gun (perkOn, 15b). Timers live in AB and are reset with the room.
const ABILITY = {
  charge: { reach: 0.6, cd: 1, dmg: [0, 8, 20], stag: [0, 1.2, 2.2], kb: [0, 3, 5] },
  vanish: { len: [0, 3, 6], stealth: 4 },
};
const AB = { cd: {}, vanishT: 0 };
// the rank of the strongest perk with this ability that works right now (0 if none)
function abilityRank(act) {
  let r = 0;
  for (const id in SK.perk) {
    const k = PERK_BY[id];
    if (k.act === act && perkOn(k)) r = Math.max(r, SK.perk[id]);
  }
  return r;
}
// is an ability's cooldown over? If so, start it again
function abilityReady(act, len) {
  if ((AB.cd[act] || 0) > TIME) return false;
  AB.cd[act] = TIME + len;
  return true;
}
// any guard up and after you: a fight is on
const inFight = () => HOSTILE || ENEMIES.some(e => !e.dead && e.aggro);

// ---- moves: a shoulder charge into whoever is right in front of you while you sprint
function shoulderTick() {
  const r = abilityRank("charge");
  if (!r || !P.run || (AB.cd.charge || 0) > TIME) return;
  const c = Math.cos(P.a),
    s = Math.sin(P.a),
    C = ABILITY.charge;
  for (const e of ENEMIES) {
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (e.dead || d > C.reach || (dx * c + dy * s) / (d || 1) < 0.6) continue;
    AB.cd.charge = TIME + C.cd;
    hurtFoe(e, C.dmg[r], dx / (d || 1), dy / (d || 1), C.kb[r], C.stag[r]);
    emit("rammed", { who: e, r }); // it may go over (15g)
    sfx("hitb");
    P.shake = Math.max(P.shake, 0.12);
    hitStop(FEEL.stopHead);
    return;
  }
}
// a moment of being hard to see after a quiet kill, then back to normal
function vanishTick(dt) {
  if (AB.vanishT > 0 && (AB.vanishT -= dt) <= 0) dropMods("vanish");
}
on("tick", ({ dt }) => {
  shoulderTick();
  vanishTick(dt);
});
// a dodge or a slide while reloading: the reload is done
function abilityDodge() {
  if (P.rel > 0 && abilityRank("dodgereload")) P.rel = Math.min(P.rel, 0.02);
}
on("dodge", abilityDodge);
on("slide", abilityDodge);
// a quiet kill (a takedown, or a shot nobody saw coming): vanish
on("kill", ({ who: e, how }) => {
  const r = abilityRank("vanish");
  if (!r || !e || !ENEMIES.includes(e) || (how !== "takedown" && inFight())) return;
  dropMods("vanish");
  addMod("vanish", "stealth", { add: ABILITY.vanish.stealth });
  AB.vanishT = ABILITY.vanish.len[r];
});
on("reset", () => {
  Object.assign(AB, { cd: {}, vanishT: 0 });
  dropMods("vanish");
});

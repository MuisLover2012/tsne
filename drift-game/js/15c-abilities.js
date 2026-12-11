// ===== abilities: what skill-tree perks let you do, beyond bigger numbers (the perks are data in content/skills.js) =====
// A perk with "act" names one of the abilities below; its rank is the ability's stage. Each listens to the events
// core play emits (kill, killcam, dodge, hurt, youhurt, tick, reset) and works through stats (05b) where it can:
//   mode        after a killcam you go into the perk's mode (Rage, Flow) for a while: its mods apply, a "slow" one
//               slows the world a little; every killcam inside it adds time and a stack (up to mode.stack)
//   charge      sprint into a guard and it goes down (stagger and knockback)
//   knockdown   your punches floor guards
//   pin         your rounds make a guard flinch and hold its fire
//   laststand   once a room a hit that would drop you leaves you on 1 health, in slow motion
//   secondwind  run dry and your stamina comes straight back (a cooldown)
//   timeslip    a dodge in a fight slows the world (a cooldown)
//   dodgereload a dodge (or slide) while reloading finishes the reload
//   scopeslow   hold still on a sniper's scope and the world slows around the shot (a cooldown)
//   vanish      after a quiet kill you are very hard to see for a moment
// Gun-bound perks only act while you hold that gun (perkOn, 15b). Timers live in AB and are reset with the room.
const ABILITY = {
  charge: { reach: 0.6, cd: 1, dmg: [0, 8, 20], stag: [0, 1.2, 2.2], kb: [0, 3, 5] },
  knockdown: { stag: [0, 1, 2], kb: [0, 2, 4] },
  pin: { hold: [0, 0.5, 1] },
  laststand: { slow: [0, 1, 2], heal: [0, 0, 25] },
  secondwind: { cd: [0, 30, 15] },
  timeslip: { cd: [0, 8, 4], len: [0, 0.6, 1] },
  scopeslow: { hold: 0.5, cd: [0, 10, 5], len: [0, 1.5, 2.5] },
  vanish: { len: [0, 3, 6], stealth: 4 },
};
const AB = { cd: {}, modes: {}, stood: false, still: 0, vanishT: 0 };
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

// ---- modes (Rage, Flow): a killcam starts each mode you have, or keeps it going and stacks it
function modeStart() {
  for (const id in SK.perk) {
    const k = PERK_BY[id],
      M = k.mode;
    if (k.act !== "mode") continue;
    const len = M.len + M.lenPer * (SK.perk[id] - 1),
      m = (AB.modes[id] = AB.modes[id] || { t: 0, stack: 0 });
    m.t += len;
    m.stack = Math.min(M.stack, m.stack + 1);
    m.slowed = false; // a slow mode slows the world once the killcam is over (modeTick)
    dropMods("mode:" + id);
    for (let i = 0; i < m.stack; i++) for (const [key, x] of Object.entries(M.mods)) addMod("mode:" + id, key, x);
    toast(`${M.n}${m.stack > 1 ? " ×" + m.stack : ""}<br><small>${Math.round(m.t)} s · a killcam keeps it going</small>`, 1.4);
  }
}
// the modes running down (a slow one slows the world once the killcam is done); each ends with a word
function modeTick(dt) {
  for (const [id, m] of Object.entries(AB.modes)) {
    const M = PERK_BY[id].mode;
    if (M.slow && !m.slowed && !KC.on) {
      m.slowed = true;
      slowMo(m.t, M.slow, "focus");
    }
    if ((m.t -= dt) > 0) continue;
    toast(M.n + " fades", 0.8);
    delete AB.modes[id];
    dropMods("mode:" + id);
  }
}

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
// still on a sniper's scope for a moment: the world slows around your shot
function scopeTick(dt) {
  const r = abilityRank("scopeslow"),
    still = P.ads > 0.9 && Math.hypot(P.vx || 0, P.vy || 0) < 0.3;
  AB.still = r && still ? AB.still + dt : 0;
  if (AB.still < ABILITY.scopeslow.hold || !abilityReady("scopeslow", ABILITY.scopeslow.cd[r])) return;
  AB.still = -99; // once per time on the scope
  focusSlow(ABILITY.scopeslow.len[r], 0.3);
}
// run dry: a second wind
function windTick() {
  const r = abilityRank("secondwind");
  if (!r || !P.winded || !abilityReady("secondwind", ABILITY.secondwind.cd[r])) return;
  P.stam = 1;
  P.winded = false;
  toast("Second wind", 0.8);
}
// a moment of being hard to see after a quiet kill, then back to normal
function vanishTick(dt) {
  if (AB.vanishT > 0 && (AB.vanishT -= dt) <= 0) dropMods("vanish");
}
on("tick", ({ dt }) => {
  modeTick(dt);
  shoulderTick();
  scopeTick(dt);
  windTick();
  vanishTick(dt);
});
on("killcam", modeStart);
// a dodge: finish a reload, and in a fight perhaps slow the world
function abilityDodge() {
  if (P.rel > 0 && abilityRank("dodgereload")) P.rel = Math.min(P.rel, 0.02);
  const r = abilityRank("timeslip");
  if (r && inFight() && abilityReady("timeslip", ABILITY.timeslip.cd[r])) focusSlow(ABILITY.timeslip.len[r], 0.35);
}
on("dodge", abilityDodge);
on("slide", () => P.rel > 0 && abilityRank("dodgereload") && (P.rel = Math.min(P.rel, 0.02)));
// a guard you hurt: punches floor it (knockdown), rounds pin it (pin)
on("hurt", ({ who: e, how }) => {
  if (!e || !ENEMIES.includes(e)) return;
  const kr = how === "strike" && abilityRank("knockdown"),
    pr = how === "shot" && abilityRank("pin");
  if (kr) {
    const d = Math.hypot(e.x - P.x, e.y - P.y) || 1;
    e.stag = Math.max(e.stag || 0, ABILITY.knockdown.stag[kr]);
    e.kvx = ((e.x - P.x) / d) * ABILITY.knockdown.kb[kr];
    e.kvy = ((e.y - P.y) / d) * ABILITY.knockdown.kb[kr];
  }
  if (pr) e.tell = Math.max(e.tell || 0, ABILITY.pin.hold[pr]);
});
// a quiet kill (a takedown, or a shot nobody saw coming): vanish
on("kill", ({ who: e, how }) => {
  const r = abilityRank("vanish");
  if (!r || !e || !ENEMIES.includes(e) || (how !== "takedown" && inFight())) return;
  dropMods("vanish");
  addMod("vanish", "stealth", { add: ABILITY.vanish.stealth });
  AB.vanishT = ABILITY.vanish.len[r];
});
// last stand: the last of the youhurt listeners (after armour and Endurance), so it sees the hit that lands
on("youhurt", h => {
  const r = abilityRank("laststand");
  if (!r || AB.stood || S.hp - h.dmg >= 1) return;
  AB.stood = true;
  h.dmg = Math.max(0, S.hp - 1);
  P.healLeft = (P.healLeft || 0) + ABILITY.laststand.heal[r];
  focusSlow(ABILITY.laststand.slow[r], 0.3);
  toast("Last stand", 1.2);
});
on("reset", () => {
  for (const id in AB.modes) dropMods("mode:" + id);
  Object.assign(AB, { cd: {}, modes: {}, stood: false, still: 0, vanishT: 0 });
  dropMods("vanish");
});

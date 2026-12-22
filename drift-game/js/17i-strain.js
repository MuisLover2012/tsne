// ===== hard ship fights: energy for boosting, grazes, and stagger =====
// Your runner's boost and quick dodges run on energy (EN). Boosting drains it, each dodge costs a chunk; it comes back
// once you've let go a moment. Run it dry and the engines choke: no boost, no dodge, until it's back to a third.
// Bolts that slip past you close are grazes: energy back, and enough of them mend a plate (your hull counts hits, 17c).
// Your hits build stagger on them. Hits close together pile it up; it drains away once the hits stop. Fill a cutter's
// and it's STAGGERED: its systems stutter, it drifts without steering or shooting, a lock on it builds three times as
// fast and it takes 1.8 times the damage. So keep pressure on one target. You are never staggered: you keep the
// controls whatever hits you. Numbers in STRAIN.
const STRAIN = {
  en: 100, // a full charge
  boost: 34, // EN a second on boost
  dodge: 26, // EN a dodge
  regen: 42, // EN a second coming back
  wait: 0.7, // seconds after boosting or a dodge before it comes back
  outAt: 34, // after running dry, back to this before you can use it again
  stag: 100, // how much stagger fills a ship whose type doesn't say (content/space/ship-types.js)
  build: 1.3, // stagger per point of your damage
  drain: 22, // stagger draining a second, once no hit has landed for quiet seconds
  quiet: 1.4,
  time: 2.4, // seconds staggered
  mul: 1.8, // damage taken while staggered
  perfectIfr: 0.5, // seconds of bolts passing through you after a perfect boost
  perfect: 26, // EN back from a perfect dodge (a bolt through you mid-dodge)
  graze: 7, // EN back from each bolt that slips past close (SHIP.graze) without hitting
  mend: 50, // ...and this many grazes mend a plate (one that took a hit; the breach stays for the dock to fix properly)
};
// one frame of your energy: drains while boosting, comes back a moment after; returns whether the boost may burn
function enTick(dt, wantBoost) {
  SH.en ??= STRAIN.en;
  SH.enWait = Math.max(0, (SH.enWait || 0) - dt);
  if (SH.enOut && SH.en >= STRAIN.outAt) SH.enOut = false;
  const burn = wantBoost && !SH.enOut && SH.en > 0;
  if (burn) {
    SH.en = Math.max(0, SH.en - STRAIN.boost * stat("boostEn", 1) * dt); // Burner discipline (Pilot tree) lowers it
    SH.enWait = STRAIN.wait;
    if (SH.en <= 0) enDry();
  } else if (SH.enWait <= 0) SH.en = Math.min(STRAIN.en, SH.en + STRAIN.regen * dt);
  return burn;
}
// take n energy (a dodge); false if there isn't enough
function enSpend(n) {
  SH.en ??= STRAIN.en;
  if (SH.enOut || SH.en < n * 0.5) {
    enDry();
    return false;
  }
  SH.en = Math.max(0, SH.en - n);
  SH.enWait = STRAIN.wait;
  if (SH.en <= 0) enDry();
  return true;
}
// the charge ran out: the engines choke until it's back to a third
function enDry() {
  if (SH.enOut) return;
  SH.enOut = true;
  sfx("empty", 0.7);
  toast("<b>EN OUT</b>", 0.8);
}
// your hit's stagger on a cutter: it fills, and when full the cutter is staggered
function stagHit(t, n) {
  if (t.stagT > 0) return;
  t.stag = (t.stag || 0) + n;
  t.quiet = 0;
  if (t.stag < t.stagMax) return;
  t.stag = 0;
  t.stagT = STRAIN.time;
  sparkAt(t.x, t.y, t.z, 24, 26, 7, 0.5, [t.vx, t.vy, t.vz]);
  sfx("hitb", 0.9);
  toast("<b>TARGET STAGGERED</b><br><small>Hit it now</small>", 1);
}
// a perfect boost (with the Pilot perk): the dodge's EN back, the dodge ready again (Counter, 15j,
// also slows time)
on("shipdodged", ({ at }) => {
  if (!stat("shipPerfect", 0)) return;
  SH.en = Math.min(STRAIN.en, (SH.en || 0) + STRAIN.perfect);
  SH.evT = Math.max(SH.evT || 0, STRAIN.perfectIfr); // a moment more of bolts passing through, so a Counter starts safe
  SH.evCd = 0;
  sparkAt(...at, 10, 27, 6, 0.4, [SH.vx, SH.vy, SH.vz]);
  sfx("whiz", 0.8);
  toast("<b>PERFECT</b>", 0.6);
});
// a bolt slipping past close (17c slugHitsYou): energy back, a spark where it went by, and every STRAIN.mend of them a plate mended,
// so the way to last is to weave through their fire, close
on("shipgrazed", ({ at }) => {
  SH.en = Math.min(STRAIN.en, (SH.en ?? STRAIN.en) + STRAIN.graze);
  SH.grazes = (SH.grazes || 0) + 1;
  sparkAt(...at, 3, 27, 3, 0.25, [SH.vx, SH.vy, SH.vz]);
  sfx("tink", 0.22);
  if (SH.grazes % STRAIN.mend || !SHIP_ST.spots.length) return;
  const s = SHIP_ST.spots.reduce((a, b) => (b.dmg > a.dmg ? b : a));
  s.dmg = Math.max(0, s.dmg - plateHull());
  if (!s.dmg) SHIP_ST.spots.splice(SHIP_ST.spots.indexOf(s), 1);
  sfx("clank", 0.5);
  toast("<b>PLATE MENDED</b><br><small>Close passes hold her together</small>", 1);
});
// stagger draining once the hits stop, and a stagger running out
function stagTick(t, dt) {
  t.quiet = (t.quiet || 0) + dt;
  if (t.quiet > STRAIN.quiet) t.stag = Math.max(0, (t.stag || 0) - STRAIN.drain * dt);
  if (t.stagT > 0) {
    t.stagT -= dt;
    if (Math.random() < dt * 12) sparkAt(t.x, t.y, t.z, 2, 26, 4, 0.3, [t.vx, t.vy, t.vz]); // its systems shorting
  }
}
// damage on a ship, made worse while it's staggered
const stagMul = t => (t.stagT > 0 ? STRAIN.mul : 1);
// the share of its stagger bar a ship has filled (0..1)
const stagShare = t => (t.stag || 0) / t.stagMax;

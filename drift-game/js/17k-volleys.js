// ===== enemy fire patterns at the helm: fans and rings of bolts to weave through =====
// A cutter locked on you fires each round of its burst as a fan (VOLLEY.fan bolts side by side), so sliding a little
// isn't enough: dodge clean through or get out of its nose. A gunship (a model with a turret, the reaver) charges for a
// moment, glowing, then lets go a ring of slow bolts round one at your middle: stay still and the middle one hits,
// slide a little and the ring does; a dodge timed into it is a perfect dodge (17i, 15e). Bolts are SLUGS (17a).
const VOLLEY = {
  fan: 3, // bolts in a locked cutter's fan
  gap: 0.045, // radians between them
  ring: { n: 10, r: 0.085, speed: 62, cd: [5, 8], charge: 0.7, range: 170, dmg: 14 },
};
// one bolt from a ship at m along dir at speed (dmg: its own damage, or the cutters' usual)
function boltFrom(e, m, dir, speed, dmg) {
  SLUGS.push({
    x: m[0],
    y: m[1],
    z: m[2],
    vx: e.vx + dir[0] * speed,
    vy: e.vy + dir[1] * speed,
    vz: e.vz + dir[2] * speed,
    life: SHIP.boltLife * (SHIP.bolt / speed),
    c: 18,
    len: 1.6,
    big: true,
    dmg,
    hit: slugHitsYou,
  });
}
// n bolts side by side across aim (one when n is 1), spread along the ship's wings
function volleyFan(e, m, aim, n) {
  const side = norm3(cross3(aim, e.B.u));
  for (let i = 0; i < n; i++) {
    const o = (i - (n - 1) / 2) * VOLLEY.gap;
    boltFrom(e, m, norm3([aim[0] + side[0] * o, aim[1] + side[1] * o, aim[2] + side[2] * o]), SHIP.bolt);
  }
}
// a gunship's ring: it charges (sparks gather, a rising tone), then fires a ring of slow bolts round one at you
function ringTick(e, dt, d) {
  const R = VOLLEY.ring;
  if (!(e.M.anim && e.M.anim.turret) || e.stagT > 0) return void (e.ringT = 0);
  e.ringCd = (e.ringCd ?? R.cd[0]) - dt;
  if (e.ringT > 0) {
    e.ringT -= dt;
    e.flash = Math.max(e.flash, 0.06);
    if (Math.random() < dt * 30) sparkAt(e.x, e.y, e.z, 1, 27, 3, 0.3, [e.vx, e.vy, e.vz]);
    if (e.ringT <= 0) ringFire(e, d);
    return;
  }
  if (e.ringCd > 0 || d > R.range || !clearLine([e.x, e.y, e.z], [SH.x, SH.y, SH.z])) return;
  e.ringCd = R.cd[0] + Math.random() * (R.cd[1] - R.cd[0]);
  e.ringT = R.charge;
  if (d < 140) sfx("alert", 0.35);
}
// the ring itself, aimed where you'll be
function ringFire(e, d) {
  const R = VOLLEY.ring,
    m = toWorld([e.x, e.y, e.z], e.B, [3.2, 0, 0.4]),
    t = d / R.speed,
    aim = norm3([SH.x + SH.vx * t * 0.9 - m[0], SH.y + SH.vy * t * 0.9 - m[1], SH.z + SH.vz * t * 0.9 - m[2]]),
    a = norm3(cross3(aim, Math.abs(aim[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    b = cross3(aim, a);
  boltFrom(e, m, aim, R.speed, R.dmg);
  for (let i = 0; i < R.n; i++) {
    const th = (i / R.n) * Math.PI * 2,
      c = Math.cos(th) * R.r,
      s = Math.sin(th) * R.r;
    boltFrom(
      e,
      m,
      norm3([aim[0] + a[0] * c + b[0] * s, aim[1] + a[1] * c + b[1] * s, aim[2] + a[2] * c + b[2] * s]),
      R.speed,
      R.dmg,
    );
  }
  sfx("egun", 0.6);
}

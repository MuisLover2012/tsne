// ===== enemy fire patterns at the helm: a bullet hell of fans, rings and sweeps to weave through =====
// Every cutter round is a fan (VOLLEY.fan bolts side by side, more once it's locked on you), so sliding a little isn't
// enough: dodge clean through or get out of its nose. Now and then a cutter sweeps a stream of bolts across your path
// (sweepTick). A gunship (a model with a turret, the reaver) charges for a moment, glowing, then lets go two rings of
// slow bolts round one at your middle. Each bolt hurts little (SHIP.hitDmg); it's the number of them. A dodge timed into
// any of it is a perfect dodge (17i, 15e). Bolts are SLUGS (17a).
const VOLLEY = {
  fan: [3, 5], // bolts in a cutter's fan: unlocked, locked
  gap: 0.04, // radians between them
  ring: { n: [14, 20], r: [0.07, 0.14], speed: 60, cd: [3, 5], charge: 0.6, range: 180, dmg: 7 },
  sweep: { n: 16, len: 0.8, arc: 0.3, cd: [4, 7], range: 150 }, // bolts, seconds, radians either side, gap between sweeps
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
  for (let k = 0; k < R.n.length; k++)
    for (let i = 0; i < R.n[k]; i++) {
      const th = ((i + k * 0.5) / R.n[k]) * Math.PI * 2, // the outer ring sits half a step round from the inner
        c = Math.cos(th) * R.r[k],
        s = Math.sin(th) * R.r[k];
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
// a cutter's sweep: now and then, nose on you, it hoses a stream of bolts across your path from one side to the other
function sweepTick(e, dt, d) {
  const W2 = VOLLEY.sweep;
  if ((e.M.anim && e.M.anim.turret) || e.stagT > 0 || e.cold) return void (e.sweepT = 0);
  e.sweepCd = (e.sweepCd ?? W2.cd[0] + Math.random() * 3) - dt;
  if (e.sweepT > 0) {
    const was = e.sweepT;
    e.sweepT -= dt;
    const step = W2.len / W2.n;
    if (Math.floor(was / step) !== Math.floor(Math.max(0, e.sweepT) / step)) {
      const u = 1 - e.sweepT / W2.len, // 0 to 1 across the sweep
        m = toWorld([e.x, e.y, e.z], e.B, [3, 0, 0]),
        aim = norm3([SH.x - m[0], SH.y - m[1], SH.z - m[2]]),
        side = norm3(cross3(aim, e.B.u)),
        o = (u * 2 - 1) * W2.arc * e.sweepS;
      boltFrom(e, m, norm3([aim[0] + side[0] * o, aim[1] + side[1] * o, aim[2] + side[2] * o]), SHIP.bolt);
      if (d < 90) sfx("egun", 0.12);
    }
    return;
  }
  if (e.sweepCd > 0 || d > W2.range) return;
  e.sweepCd = W2.cd[0] + Math.random() * (W2.cd[1] - W2.cd[0]);
  e.sweepT = W2.len;
  e.sweepS = Math.random() < 0.5 ? -1 : 1;
}

// ===== enemy fire patterns at the helm: a bullet hell of fans, rings, sweeps, spirals and walls to weave through =====
// Every cutter round is a fan (VOLLEY.fan bolts side by side, more once it's locked on you), so sliding a little isn't
// enough: dodge clean through or get out of its nose. Now and then a cutter sweeps a stream of bolts across your path
// (sweepTick). A gunship (a model with a turret, the reaver) charges for a moment, glowing, then lets go two rings of
// slow bolts round one at your middle, then spins out a spiral of bolts for a few seconds (spiralTick). A cutter may
// instead throw a wall: a block of slow bolts with one hole in it to fly through (wallFire). Bolts glow as orbs you can
// read at any range, each pattern its own colour (VOLLEY.rgb). Each bolt hurts little (SHIP.hitDmg); it's the number of them. A dodge timed into
// any of it is a perfect dodge (17i, 15e). Bolts are SLUGS (17a).
const VOLLEY = {
  fan: [5, 7], // bolts in a cutter's fan: unlocked, locked
  gap: 0.04, // radians between them
  ring: { n: [16, 24], r: [0.07, 0.14], speed: 55, cd: [3, 4.5], charge: 0.6, range: 200, dmg: 12 },
  sweep: { n: 22, len: 0.9, arc: 0.32, cd: [3, 5], range: 160 }, // bolts, seconds, radians either side, gap between sweeps
  spiral: { len: 2.2, rate: 14, arms: [3, 4], r: [0.06, 0.16], spin: [3.2, -2.4], speed: 50 }, // after each ring
  wall: { n: 7, gap: 0.032, hole: 2, speed: 50, odds: 0.45 }, // a sweep's chance of being a wall instead
  far: 260, // orbs drawn out to here
  rgb: { fan: [255, 80, 70], ring: [255, 70, 190], spiral: [255, 170, 60], wall: [120, 220, 255] },
};
// one bolt from a ship at m along dir at speed (dmg: its own damage, or the cutters' usual)
function boltFrom(e, m, dir, speed, dmg, rgb = VOLLEY.rgb.fan) {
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
    rgb,
    orb: true,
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
  if (e.spiT > 0) spiralTick(e, dt, d);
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
    [aim, a, b] = aimFrame(m);
  boltFrom(e, m, aim, R.speed, R.dmg, VOLLEY.rgb.ring);
  for (let k = 0; k < R.n.length; k++)
    for (let i = 0; i < R.n[k]; i++) {
      const th = ((i + k * 0.5) / R.n[k]) * Math.PI * 2, // the outer ring sits half a step round from the inner
        c = Math.cos(th) * R.r[k],
        s = Math.sin(th) * R.r[k];
      boltFrom(e, m, offAim(aim, a, b, c, s), R.speed, R.dmg);
    }
  e.spiT = VOLLEY.spiral.len; // then the spiral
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
  if (Math.random() < VOLLEY.wall.odds) return wallFire(e);
  e.sweepT = W2.len;
  e.sweepS = Math.random() < 0.5 ? -1 : 1;
}
// a gunship's spiral: arms of bolts wheeling round the line to you, inner and outer turning opposite ways
function spiralTick(e, dt, d) {
  const P2 = VOLLEY.spiral,
    was = e.spiT;
  e.spiT -= dt;
  if (Math.floor(was * P2.rate) === Math.floor(Math.max(0, e.spiT) * P2.rate)) return;
  const m = toWorld([e.x, e.y, e.z], e.B, [3.2, 0, 0.4]),
    [aim, a, b] = aimFrame(m),
    t = P2.len - e.spiT;
  for (let k = 0; k < P2.arms.length; k++)
    for (let i = 0; i < P2.arms[k]; i++) {
      const th = t * P2.spin[k] + (i / P2.arms[k]) * Math.PI * 2,
        c = Math.cos(th) * P2.r[k],
        s = Math.sin(th) * P2.r[k];
      boltFrom(e, m, offAim(aim, a, b, c, s), P2.speed, VOLLEY.ring.dmg, VOLLEY.rgb.spiral);
    }
  if (d < 120) sfx("egun", 0.1);
}
// a cutter's wall: a square block of slow bolts across your path, with one hole in it
function wallFire(e) {
  const Wl = VOLLEY.wall,
    m = toWorld([e.x, e.y, e.z], e.B, [3, 0, 0]),
    [aim, a, b] = aimFrame(m),
    hx = (Math.random() * (Wl.n - Wl.hole)) | 0,
    hy = (Math.random() * (Wl.n - Wl.hole)) | 0;
  for (let i = 0; i < Wl.n; i++)
    for (let j = 0; j < Wl.n; j++) {
      if (i >= hx && i < hx + Wl.hole && j >= hy && j < hy + Wl.hole) continue;
      const c = (i - (Wl.n - 1) / 2) * Wl.gap,
        s = (j - (Wl.n - 1) / 2) * Wl.gap;
      boltFrom(e, m, offAim(aim, a, b, c, s), Wl.speed, undefined, VOLLEY.rgb.wall);
    }
  sfx("egun", 0.5);
}
// a direction c and s radians off aim, along a and b
const offAim = (aim, a, b, c, s) =>
  norm3([aim[0] + a[0] * c + b[0] * s, aim[1] + a[1] * c + b[1] * s, aim[2] + a[2] * c + b[2] * s]);
// the line from m to you (led a little) and two directions square to it
function aimFrame(m) {
  const t = Math.hypot(SH.x - m[0], SH.y - m[1], SH.z - m[2]) / VOLLEY.ring.speed,
    aim = norm3([SH.x + SH.vx * t * 0.9 - m[0], SH.y + SH.vy * t * 0.9 - m[1], SH.z + SH.vz * t * 0.9 - m[2]]),
    a = norm3(cross3(aim, Math.abs(aim[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  return [aim, a, cross3(aim, a)];
}

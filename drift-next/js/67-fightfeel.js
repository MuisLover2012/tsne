// ===== fight feel: the weight of somebody who fights. How they set off and brake, turn, lean, take a hit, hold a gun out of the way and load it =====
// 22 decides what they do; this says how a body does it. Every number here moves on a spring (f.ff), so that nothing changes from one frame to the next.
// It changes no damage and no chance to hit. Feet and hips are the gait's (12b): it gets where the body goes (p.v, p.yaw) and how low it is (p.crouch)
const FF = { ax: 0, az: 1, turn: 2, hips: 3, back: 4, lean: 5, leanV: 6, twist: 7, twistV: 8, tilt: 9, tiltV: 10, dip: 11, dipV: 12, kick: 13, kickV: 14, rise: 15, riseV: 16, tuck: 17, lift: 18, load: 19, loadN: 20, low: 21, hitY: 22, hitN: 23, reel: 24, reelT: 25, out: 26, slide: 27, gx: 28, gy: 29, gz: 30, ease: 31, sort: 32, air: 33, keys: 34, fist: 50, fistTo: 52, n: 54 }; // prettier-ignore
const FEELN = { pull: 7, brake: 11, turn: 4.2, turnBlow: 1.6, turnPull: 34 }; // metres a second, each second; radians a second; radians a second, each second
const foeFeelNew = () => new Float64Array(FF.n);

// one number on a spring: w how quick, z how soon it is calm (1: no swing back)
function feelSpring(q, i, want, w, z, dt) {
  for (let t = dt; t > 1e-5; t -= 1 / 60) {
    const h = Math.min(t, 1 / 60);
    q[i + 1] += (w * w * (want - q[i]) - 2 * z * w * q[i + 1]) * h;
    q[i] += q[i + 1] * h;
  }
}
// ---- going ----
// f's speed goes to (vx, vz) as fast as legs can: they brake harder than they set off, and see a wall before they are in it
function foeSteer(f, dt, vx, vz) {
  const kicked = f.kickX || f.kickZ, p = f.p, q = f.ff; // prettier-ignore
  if (!kicked && !f.sprung) {
    if (vx && !navOk(p.x + f.vx * 0.09 + Math.sign(vx) * 0.05, p.z)) vx = 0;
    if (vz && !navOk(p.x, p.z + f.vz * 0.09 + Math.sign(vz) * 0.05)) vz = 0;
  }
  const ax = vx + (f.kickX || 0) - f.vx, az = vz + (f.kickZ || 0) - f.vz, l = len2(ax, az), ox = f.vx, oz = f.vz; // prettier-ignore
  const slower = ax * f.vx + az * f.vz < 0;
  const k = l > 1e-6 ? Math.min(1, ((kicked ? 150 : f.blow && f.blow.leap && f.hitDone ? 55 : slower ? FEELN.brake : FEELN.pull) * dt) / l) : 0;
  f.vx += ax * k;
  f.vz += az * k;
  const e = Math.min(1, 9 * dt), d = Math.max(dt, 1e-4); // prettier-ignore
  q[FF.ax] += (clamp((f.vx - ox) / d, -14, 14) - q[FF.ax]) * e;
  q[FF.az] += (clamp((f.vz - oz) / d, -14, 14) - q[FF.az]) * e;
}
// a trunk's breadth off what stands beside him: he does not lean into crates; and off you
function foeOff(f, dt) {
  const p = f.p, L = stillAt(p.x, p.z), r = 0.27 * p.k; // prettier-ignore
  let ox = 0, oz = 0; // prettier-ignore
  if (L)
    for (const b of L) {
      if (b[4] < 0.45 || b[1] > 1.5) continue;
      const x = p.x - clamp(p.x, b[0], b[3]), z = p.z - clamp(p.z, b[2], b[5]), l = len2(x, z); // prettier-ignore
      if (l < r && l > 1e-4) ((ox += (x / l) * (r - l)), (oz += (z / l) * (r - l)));
    }
  const x = p.x - BODY.x, z = p.z - BODY.z, l = len2(x, z) || 1; // prettier-ignore
  if (l < 0.62 && Math.abs(BODY.y - (p.base || 0)) < 1.2) ((ox += (x / l) * (0.62 - l)), (oz += (z / l) * (0.62 - l)));
  const l2 = len2(ox, oz);
  if (l2 < 1e-4) return;
  const k = Math.min(1, 9 * dt, (1.6 * dt) / l2);
  if (navOk(p.x + ox * k, p.z)) p.x += ox * k;
  if (navOk(p.x, p.z + oz * k)) p.z += oz * k;
}
// how fast somebody may still go with `left` metres before he has to stand
const foeArrive = (v, left) => Math.min(v, Math.sqrt(2 * 5.5 * Math.max(0, left - 0.12)) + 0.35);
// the body turns to `face`. A shooter's hips go with his legs while his chest stays on you: nobody shuffles sideways like a crab
function foeTurn(f, dt, face) {
  const p = f.p, q = f.ff, v = len2(f.vx, f.vz); // prettier-ignore
  let off = 0;
  if (!f.shield && !f.blow && f.awake && f.state !== "stagger" && v > 0.5) {
    const rel = turnTo(face, Math.atan2(f.vz, f.vx)), a = Math.abs(rel); // prettier-ignore
    if (a > 2.15) q[FF.back] = 1;
    else if (a < 1.7) q[FF.back] = 0;
    off = clamp(q[FF.back] ? rel - Math.sign(rel) * Math.PI : rel, v > 3 ? -1.5 : -0.9, v > 3 ? 1.5 : 0.9);
  }
  q[FF.hips] += (off - q[FF.hips]) * Math.min(1, 6 * dt);
  const t = turnTo(p.yaw, face + q[FF.hips]), most = f.blow ? FEELN.turnBlow : FEELN.turn, pull = FEELN.turnPull * dt; // prettier-ignore
  q[FF.turn] += clamp(clamp(t * 8, -most, most) - q[FF.turn], -pull, pull);
  p.yaw += q[FF.turn] * dt;
}
// ---- the trunk ----
// lean, twist and tilt of this moment. twist and lean: what a blow asks; aim: how far the gun is up; face: where the chest has to look
function foeTrunk(f, dt, face, twist, lean, aim) {
  const p = f.p, q = f.ff, K = f.K, c = Math.cos(p.yaw), s = Math.sin(p.yaw), reel = f.state === "stagger"; // prettier-ignore
  // (what others push into it: 23, 58)
  q[FF.leanV] += p.leanV;
  p.leanV = 0;
  const on = q[FF.ax] * c + q[FF.az] * s, side = q[FF.ax] * s - q[FF.az] * c, v = f.vx * c + f.vz * s; // prettier-ignore
  let l = lean, t = twist, w = 11; // prettier-ignore
  if (f.blow) w = 20;
  else if (reel) {
    // thrown off balance the way he was hit, and then the other way as he catches himself
    const u = f.t / Math.max(0.3, f.wait);
    l = q[FF.reel] * (u < 0.4 ? -0.34 : 0.2 * (1 - u));
    t = q[FF.reelT] * (1 - u);
    w = 9;
  } else if (f.awake) {
    l = (K.gun ? 0.1 + 0.07 * aim : f.tool2 ? 0.2 : K.plate ? 0.1 : 0.12) + clamp(on * 0.022, -0.2, 0.16) + clamp(v * 0.022, -0.05, 0.1);
    // (the chest stays on you, the left shoulder a little ahead)
    t = clamp(turnTo(face, p.yaw), -1, 1);
    if (K.gun) t -= 0.32 * (0.4 + 0.6 * aim);
    else t *= f.shield ? 0 : 0.6;
  } else l = clamp(on * 0.015, -0.1, 0.1);
  feelSpring(q, FF.lean, l, w, 0.75, dt);
  feelSpring(q, FF.twist, t, w, 0.85, dt);
  feelSpring(q, FF.tilt, clamp(side * 0.016, -0.12, 0.12) + (reel ? q[FF.reelT] * 0.25 : 0), 9, 0.7, dt);
  feelSpring(q, FF.dip, 0, 13, 0.8, dt);
  feelSpring(q, FF.kick, 0, 24, 0.7, dt);
  feelSpring(q, FF.rise, 0, 17, 0.6, dt);
  q[FF.ease] = Math.max(0, q[FF.ease] - dt * 5);
  p.lean = p.leanWant = clamp(q[FF.lean], -0.75, 0.9);
  p.twist = p.twistWant = clamp(q[FF.twist], -1.35, 1.35);
  p.tilt = p.tiltWant = clamp(q[FF.tilt], -0.4, 0.4);
  // how low: behind a crate quickly down, and up again to shoot
  const low = f.blow ? Math.max(0, lean - 0.1) * 0.9 : reel ? (q[FF.out] ? 1.35 * smooth(clamp(2.2 * (1 - f.t / f.wait), 0, 1)) : 0.3) : f.awake ? (K.gun && squadDucks(f) ? 1.55 : K.gun ? 0.2 + 0.14 * aim * (1 - q[FF.lift]) : 0.18) : f.state === "search" || f.state === "check" ? 0.08 : 0; // prettier-ignore
  q[FF.low] += (low - q[FF.low]) * (1 - Math.exp(-(f.blow ? 11 : low > q[FF.low] ? 8 : 6) * dt));
  p.crouch = p.crouchWant = clamp(q[FF.low] + q[FF.dip], 0, 1.65);
  p.dropWant = f.awake && K.gun ? 0.1 + 0.1 * aim : f.awake ? 0.06 : 0;
}
// ---- being hit ----
// n damage at the point `at` along dir: the part that was hit goes with it, the rest follows
function foeFlinch(f, n, dir, at, head) {
  const p = f.p, q = f.ff, k = p.k, c = Math.cos(p.yaw), s = Math.sin(p.yaw), l = len2(dir[0], dir[2]) || 1; // prettier-ignore
  const front = -(dir[0] * c + dir[2] * s) / l, side = (dir[0] * s - dir[2] * c) / l, h = (at[1] - (p.base || 0) + p.crouch * 0.3) / k; // prettier-ignore
  const hard = Math.min(1.7, 0.45 + n * 0.5) * (f.K.plate ? 0.5 : f.K.poise > 2.5 ? 0.75 : 1), arm = clamp((at[0] - p.x) * s - (at[2] - p.z) * c, -0.22, 0.22); // prettier-ignore
  // (many bits of one shot are one hit: 22 asks how hard it was when he falls)
  q[FF.hitY] = h;
  q[FF.hitN] += n;
  if (f.K.fly || !p.neck) return;
  if (head || h > 1.48) {
    p.headVP -= front * 7 * hard;
    p.headVY += side * 7 * hard;
    q[FF.leanV] -= front * 1.6 * hard;
  } else if (h > 1.12) {
    q[FF.leanV] -= front * 2.6 * hard;
    p.headVP += front * 2.2 * hard; // (the head stays behind)
  } else if (h > 0.8) {
    // in the belly: he folds over it
    q[FF.leanV] += Math.abs(front) * 3 * hard;
    q[FF.dipV] += 2.2 * hard;
  } else q[FF.dipV] += 6 * hard;
  q[FF.twistV] += (arm * front * 26 + side * 2) * hard;
  q[FF.tiltV] += side * (h < 0.8 ? -2.2 : 1.6) * hard;
  q[FF.riseV] -= 3.2 * hard * (f.K.gun ? 1 : 0);
}
// he loses his balance: which way (dir), and is it so hard that he goes down on a knee
function foeReel(f, dir, push) {
  const p = f.p, q = f.ff, c = Math.cos(p.yaw), s = Math.sin(p.yaw), l = len2(dir[0], dir[2]) || 1; // prettier-ignore
  if (f.K.fly) return;
  q[FF.reel] = clamp((-(dir[0] * c + dir[2] * s) / l) * (0.6 + push * 0.25), -1.3, 1.3);
  q[FF.reelT] = clamp(((dir[0] * s - dir[2] * c) / l) * 0.8, -0.7, 0.7) + (Math.random() - 0.5) * 0.5;
  q[FF.out] = push >= 2.3 && f.K.poise < 4 ? 1 : 0;
  q[FF.dipV] += 1.5;
  q[FF.riseV] -= 6;
}
// ---- the gun in their hands ----
// where the barrel points comes round after the chest, it does not jump: x is where it should, and becomes where it does
function foeGunEase(f, x) {
  const q = f.ff, C = f.p.chest, a = vdot(x, C.x), b = vdot(x, C.y), c = vdot(x, C.z), k = q[FF.gz] || q[FF.gx] ? 0.3 : 1; // prettier-ignore
  q[FF.gx] += (a - q[FF.gx]) * k;
  q[FF.gy] += (b - q[FF.gy]) * k;
  q[FF.gz] += (c - q[FF.gz]) * k;
  for (let i = 0; i < 3; i++) x[i] = C.x[i] * q[FF.gx] + C.y[i] * q[FF.gy] + C.z[i] * q[FF.gz];
  vunit(x);
}
// a bar or a stick goes over from one way of holding it to the next in a fifth of a second (K: 1 to 7, as 22 reads them)
function foeToolEase(f, K) {
  const q = f.ff, sort = f.blow ? 2 + (f.blowN % 7) : f.state === "stagger" ? 1 : 0; // prettier-ignore
  if (sort !== q[FF.sort]) {
    q[FF.sort] = sort;
    q[FF.ease] = 1;
    for (let i = 1; i < 8; i++) q[FF.keys + 7 + i] = q[FF.keys + i];
  }
  const u = smooth(clamp(q[FF.ease], 0, 1));
  for (let i = 1; i < 8; i++) K[i] = q[FF.keys + i] = lerp(K[i], q[FF.keys + 7 + i], u);
}
// which way round a fist lies on the bar: the fingers of the right one down, of the left one up. It turns over quickly, but it turns: a hand that is
// one way now and the other way in the next picture looks broken
function foeFistTurn(f, i, a) {
  const q = f.ff, want = q[FF.fistTo + i], wrong = (a.f[1] > 0 === !!i) !== want > 0; // prettier-ignore
  if (wrong && Math.abs(a.f[1]) > 0.35) q[FF.fistTo + i] = want > 0 ? 0 : Math.PI;
  const go = q[FF.fistTo + i] - q[FF.fist + i], t = (q[FF.fist + i] += clamp(go, -0.3, 0.3)); // prettier-ignore
  if (t < 0.01) return;
  const c = Math.cos(t), s = Math.sin(t), X = f.W.x; // prettier-ignore
  for (let k = 0; k < 3; k++) a.f[k] = a.f[k] * c + X[k] * s;
  vunit(a.f);
}
// the one with the knives is off the floor while he leaps: his feet come along
function foeLeaps(f, dt) {
  const p = f.p, q = f.ff, on = f.sprung && f.blow && !f.hitDone; // prettier-ignore
  if (on) q[FF.air] = clamp((f.t - f.blow.wind) / (f.blow.hit - f.blow.wind), 0, 1);
  else if (q[FF.air] > 0) q[FF.air] = 0;
  else return;
  p.base = 0.34 * Math.sin(Math.PI * q[FF.air]);
  p.v = 0;
  p.path = null; // (no steps in the air)
  for (const e of p.feet) {
    for (const k of ["x", "tx", "fx"]) e[k] += f.vx * dt;
    for (const k of ["z", "tz", "fz"]) e[k] += f.vz * dt;
    e.gy = e.ty = p.base;
  }
}
// it kicks: with every round of theirs
function foeKick(f, n) {
  const q = f.ff;
  q[FF.kickV] += 1.5 * n;
  q[FF.riseV] += 2.2 * n;
  q[FF.leanV] -= 0.35 * n;
  q[FF.twistV] -= 0.5 * n;
}
// is there something before the barrel? Shooting, he holds it over that; else he takes it up before his chest
function foeTuck(f, dt) {
  const q = f.ff, W = f.W, up = f.aim > 0.7; // prettier-ignore
  const C = f.p.chest;
  vset(LOOK_O, C.p[0], up ? W.p[1] - 0.05 : C.p[1] - 0.12, C.p[2]);
  vset(LOOK_D, W.x[0] + C.z[0] * 0.3, 0, W.x[2] + C.z[2] * 0.3);
  vunit(LOOK_D);
  const far = 0.32 + f.tool.reach, near = stillRay(LOOK_O, LOOK_D, far) < far - 0.01; // prettier-ignore
  q[FF.tuck] += ((near && !up ? 1 : 0) - q[FF.tuck]) * (1 - Math.exp(-(up ? 14 : 8) * dt));
  q[FF.lift] += ((near && up ? 1 : 0) - q[FF.lift]) * (1 - Math.exp(-10 * dt));
}
// between two bursts he puts a new cell in: 0 to 1, how far the left hand is on its way to his belt and back
function foeLoads(f, dt) {
  const q = f.ff;
  if (q[FF.load] <= 0) return;
  const was = q[FF.load];
  q[FF.load] = Math.max(0, was - dt * (f.state === "attack" || f.hip ? 2.6 : 1));
  if (was > 0.5 && q[FF.load] <= 0.5) sfx("cellIn", f.p.pos, 0.6);
}
// a burst is over: now and then the cell is empty
function foeEmpties(f) {
  const q = f.ff;
  if (++q[FF.loadN] < 2 || f.wait < 0.7 || !f.K.gun) return;
  q[FF.loadN] = 0;
  q[FF.load] = 0.95;
}

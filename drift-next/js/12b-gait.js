// ===== gait: how everybody walks, runs, turns, sidesteps and takes stairs. The steps follow the ground that is really covered: a planted
// foot stays where it is, and the body goes over it =====
// A cycle is p.ph, 0 to 2: the left foot lands at 0, the right at 1. long: length of the steps; width: from the middle to each foot; sway:
// how far the weight goes over the standing leg; roll: that hip up, the other down; tip: the trunk goes over with it; yaw: hips and
// shoulders against each other; arm: how far the arms swing; elbow: how loosely they bend; bob: up and down; stoop: bent forward; lift:
// how high the feet come; drop: the head hangs
const GAITS = {
  plain: {
    long: 1,
    width: 0.076,
    sway: 0.022,
    roll: 0.045,
    tip: 0,
    yaw: 0.1,
    arm: 1,
    elbow: 0.22,
    bob: 1,
    stoop: 0,
    toe: 0.1,
    lift: 1,
    drop: 0,
  },
  // fat: short wide steps, all of him rolls from one leg to the other, arms held off by the body
  heavy: { long: 0.84, width: 0.118, sway: 0.05, roll: 0.05, tip: 0.055, yaw: 0.13, arm: 0.75, elbow: 0.34, bob: 0.8, stoop: -0.03, toe: 0.24, lift: 0.8, drop: 0 }, // prettier-ignore
  // someone who does not want to be heard: long even steps, upright, hands quiet
  calm: { long: 1.05, width: 0.07, sway: 0.014, roll: 0.03, tip: 0, yaw: 0.075, arm: 0.42, elbow: 0.2, bob: 0.65, stoop: -0.015, toe: 0.06, lift: 0.85, drop: 0.02 }, // prettier-ignore
  // a guard: feet apart, chest out, elbows off the coat
  firm: { long: 1.02, width: 0.1, sway: 0.028, roll: 0.035, tip: 0.012, yaw: 0.13, arm: 0.95, elbow: 0.38, bob: 1.1, stoop: -0.05, toe: 0.16, lift: 1, drop: 0 }, // prettier-ignore
  old: { long: 0.72, width: 0.1, sway: 0.026, roll: 0.03, tip: 0.02, yaw: 0.06, arm: 0.45, elbow: 0.55, bob: 0.55, stoop: 0.13, toe: 0.16, lift: 0.5, drop: 0.05 }, // prettier-ignore
  tired: { long: 0.84, width: 0.085, sway: 0.032, roll: 0.055, tip: 0.02, yaw: 0.07, arm: 0.55, elbow: 0.1, bob: 0.8, stoop: 0.1, toe: 0.12, lift: 0.45, drop: 0.16 }, // prettier-ignore
  child: {
    long: 0.98,
    width: 0.07,
    sway: 0.02,
    roll: 0.05,
    tip: 0,
    yaw: 0.16,
    arm: 1.35,
    elbow: 0.5,
    bob: 1.7,
    stoop: 0.03,
    toe: 0.05,
    lift: 1.4,
    drop: 0,
  },
};
// whose walk it is: `gait` in the look, else from the body
function gaitOf(o, name = "") {
  if (GAITS[o.gait]) return GAITS[o.gait];
  if (fatOf(o) > 0.55) return GAITS.heavy;
  if ((o.h || 1.74) < 1.5) return GAITS.child;
  if (o.old) return GAITS.old;
  return /guard|warden/i.test(name) ? GAITS.firm : GAITS.plain;
}
// what a walker keeps, by place in p.W (numbers in a typed list stay off the heap): direction of the ground covered, how much of a run
// it is, whether the cycle is on, how far till the stop, how fast the turn is, the trunk's own turn, roll and rise of this step
const WK = {
  dx: 0,
  dz: 1,
  run: 2,
  on: 3,
  rest: 4,
  turn: 5,
  yaw: 6,
  roll: 7,
  rise: 8,
  fwd: 9,
  across: 10,
  len: 11,
  stair: 12,
  floor: 13,
};
const gaitNew = () => { const w = new Float64Array(14); w[WK.rest] = 1e9; w[WK.fwd] = 1; w[WK.len] = 0.5; return w; }; // prettier-ignore
// the floor under a foot of this person at (x, z): their own, or the place's where they take stairs
const footFloor = (p, x, z) => (p.stairs && PLACE.ground ? PLACE.ground(x, z) : p.base);
// where the ankle is for a foot at (x, z) pointing yaw: heel raised about the ball (over 0), or toes raised about the heel (under 0)
function footAnkle(o, k, x, z, yaw, heel, base) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    B = BONE.ball * k,
    A = BONE.ankle * k,
    H = -0.055 * k,
    cs = Math.cos(heel),
    sn = Math.sin(heel),
    ahead = heel >= 0 ? B - B * cs + A * sn : H - H * cs + A * sn,
    up = heel >= 0 ? B * sn + A * cs : H * sn + A * cs;
  o[0] = x + c * ahead;
  o[1] = up + base;
  o[2] = z + s * ahead;
  return o;
}
// a foot leaves the floor from where it is; `free`: by the clock (a settling step), not by the ground covered
function footLift(p, f, free, dur) {
  f.fx = f.ankle[0];
  f.fy = f.ankle[1];
  f.fz = f.ankle[2];
  f.fyaw = f.yaw;
  f.fheel = f.heel;
  f.swing = 1e-4;
  f.free = free;
  f.dur = dur;
  p.lastFoot = f.side;
}
// it comes down where it was going
function footLand(p, f) {
  f.x = f.tx;
  f.z = f.tz;
  f.yaw = f.tyaw;
  f.gy = f.ty;
  f.swing = 0;
  f.free = false;
  f.strike = f.land;
  if (p.path && !p.quiet && typeof sfx === "function" && len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) < 7)
    sfx("stepSoft", p.pos, 0.35);
}
// where a walking foot comes down: `ahead` metres on from the body, its own side, never on or across the other foot
function footAim(p, f, other, ahead, yaw) {
  const w = p.W,
    G = p.gait,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    wide = (lerp(G.width, 0.055, w[WK.run]) + p.fat * 0.02 + p.crouch * 0.03) * p.k * f.side;
  let x = p.pos[0] + w[WK.dx] * ahead + s * wide,
    z = p.pos[2] + w[WK.dz] * ahead - c * wide;
  const apart = ((x - other.x) * s - (z - other.z) * c) * f.side,
    least = 0.115 * p.k;
  if (other.swing === 0 && apart < least) {
    x += s * f.side * (least - apart);
    z -= c * f.side * (least - apart);
  }
  f.tx = x;
  f.tz = z;
  f.tyaw = yaw - f.side * G.toe;
  f.ty = p.base;
  if (p.stairs) {
    // the whole sole on one step: moved on or back until its heel and its ball are on the same one
    let best = 9;
    for (let i = 0; i < 7; i++) {
      const by = (i & 1 ? -1 : 1) * Math.ceil(i / 2) * 0.045,
        qx = x + w[WK.dx] * by,
        qz = z + w[WK.dz] * by,
        y = footFloor(p, qx, qz),
        bad =
          Math.abs(footFloor(p, qx + c * 0.13, qz + s * 0.13) - y) +
          Math.abs(footFloor(p, qx - c * 0.05, qz - s * 0.05) - y) +
          Math.abs(by) * 0.2;
      if (bad < best) ((best = bad), (f.tx = qx), (f.tz = qz), (f.ty = y));
    }
  }
}
// the feet: a planted one stays exactly where it is; the cycle, driven by the ground covered along (dx, dz), lifts one and puts it down ahead
function stepFeet(p, dt, dx, dz) {
  const w = p.W,
    [a, b] = p.feet,
    going = !!p.path && p.v > 0.07 && p.sit < 0.02,
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    k = p.k;
  p.gap -= dt;
  p.prep -= dt;
  if (p.stairs) {
    // on steps the hips go with the lower of the two feet: down before the foot is down, up as the other leg stretches
    let y = PLACE.ground(p.pos[0], p.pos[2]);
    for (const f of p.feet)
      y = Math.min(y, f.swing > 0 ? lerp(f.gy, f.ty, smooth(Math.min(1, f.swing * 1.25))) : f.gy + 0.1 * p.moving);
    if (Math.abs(y - p.base) > 1) p.base = y;
    p.base += clamp((y - p.base) * Math.min(1, 14 * dt), -1.7 * dt, 1.7 * dt);
  }
  p.moving += ((going ? Math.min(1, p.v / 0.6) : 0) - p.moving) * Math.min(1, 7 * dt);
  if (going) {
    const e = w[WK.on] ? Math.min(1, 11 * dt) : 1,
      x = w[WK.dx] + (dx - w[WK.dx]) * e,
      z = w[WK.dz] + (dz - w[WK.dz]) * e,
      l = len2(x, z);
    if (l > 0.05) ((w[WK.dx] = x / l), (w[WK.dz] = z / l));
    w[WK.fwd] = w[WK.dx] * c + w[WK.dz] * s;
    w[WK.across] = -w[WK.dx] * s + w[WK.dz] * c;
  }
  w[WK.run] += (smooth(clamp((p.v - 2.35) / 0.75, 0, 1)) * (going ? 1 : 0) - w[WK.run]) * Math.min(1, 6 * dt);
  for (const f of p.feet) if (f.strike) f.strike = Math.abs(f.strike) < 0.01 ? 0 : f.strike * Math.exp(-(17 + p.v * 5) * dt);
  if (going) stepCycle(p, dt);
  else if (w[WK.on]) {
    // the ground stops: a foot in the air comes down beside the other
    w[WK.on] = 0;
    for (const f of p.feet) if (f.swing > 0) ((f.free = true), (f.dur = 0.44));
    p.gap = 0.05;
  } else if (a.swing === 0 && b.swing === 0 && p.gap <= 0 && p.prep <= 0 && p.sit < 0.02) stepSettle(p);
  for (const f of p.feet) {
    if (f.swing === 0 || !f.free) continue;
    f.swing = Math.min(1, f.swing + dt / f.dur);
    if (f.swing < 0.7) {
      const yaw = p.yaw + clamp(w[WK.turn] * (1 - f.swing) * f.dur, -0.5, 0.5);
      if (going) footAim(p, f, f === a ? b : a, p.v * 0.25, yaw);
      else {
        restSpot(p, f, p.pos[0], p.pos[2], yaw);
        f.ty = footFloor(p, f.tx, f.tz);
        const o = f === a ? b : a,
          apart = ((f.tx - o.x) * s - (f.tz - o.z) * c) * f.side; // (never onto the other foot) // prettier-ignore
        if (o.swing === 0 && apart < 0.1 * k)
          ((f.tx += s * f.side * (0.1 * k - apart)), (f.tz -= c * f.side * (0.1 * k - apart)));
      }
      f.land = 0;
    }
    if (f.swing >= 1) (footLand(p, f), (p.gap = Math.abs(w[WK.turn]) > 0.8 ? 0.01 : 0.06));
  }
}
// one step of the walking cycle
function stepCycle(p, dt) {
  const w = p.W,
    [a, b] = p.feet,
    G = p.gait,
    v = p.v,
    k = p.k,
    run = w[WK.run];
  let L = lerp(0.57 * Math.pow(v, 0.45) * G.long, 0.37 * v, run) * k;
  L *= (w[WK.fwd] < -0.2 ? 0.7 : 1) * (1 - 0.48 * Math.abs(w[WK.across])) * (1 - 0.2 * p.crouch);
  // on stairs a step is one tread, or two when there is hurry
  w[WK.stair] = 0;
  if (
    p.stairs &&
    Math.abs(
      footFloor(p, p.pos[0] + w[WK.dx] * 0.45, p.pos[2] + w[WK.dz] * 0.45) -
        footFloor(p, p.pos[0] - w[WK.dx] * 0.25, p.pos[2] - w[WK.dz] * 0.25),
    ) > 0.1
  )
    ((w[WK.stair] = 1), (L = v > 0.95 ? 0.6 : 0.3));
  if (p.lead !== undefined && !w[WK.stair]) L = lerp(L, p.leadLong, Math.max(0, w[WK.fwd])); // (you, seen from outside: your own steps)
  L = Math.max(L, 0.2 * k);
  w[WK.len] = L;
  const stand = lerp(1.17, 0.74, run),
    land = lerp(0.45, 0.3, run) * L;
  if (!w[WK.on]) {
    if (a.swing > 0 || b.swing > 0) return; // (the last settling step first)
    w[WK.on] = 1;
    // the leg that stands is the one with the weight, or the one ahead; the other leads
    const fa = (a.x - p.pos[0]) * w[WK.dx] + (a.z - p.pos[2]) * w[WK.dz],
      fb = (b.x - p.pos[0]) * w[WK.dx] + (b.z - p.pos[2]) * w[WK.dz],
      left = Math.abs(w[WK.across]) > 0.5 ? w[WK.across] < 0 : Math.abs(fa - fb) > 0.08 ? fa < fb : p.stance.on !== 1;
    p.ph = left ? stand : stand - 1;
  }
  // (no faster than the ground goes by, but a lifted foot never hangs, and one left too far behind hurries the cycle on)
  let rate = v / L;
  if (a.swing > 0 || b.swing > 0) rate = Math.max(rate, 1.25);
  for (const f of p.feet) {
    if (f.swing > 0) continue;
    const behind = (p.pos[0] - f.x) * w[WK.dx] + (p.pos[2] - f.z) * w[WK.dz],
      off = len2(p.pos[0] - f.x, p.pos[2] - f.z);
    rate *= 1 + clamp((Math.max(behind - 0.72 * L, off - 0.46 * k) / k) * 7, 0, 1.8);
  }
  p.ph = (p.ph + rate * dt) % 2;
  if (p.lead !== undefined && w[WK.fwd] > 0.5) {
    // in time with the footfalls you hear
    let d = (((p.lead - p.ph) % 2) + 3) % 2 - 1; // prettier-ignore
    p.ph = (p.ph + Math.max(-rate * 0.35 * dt, Math.min(rate * 0.35 * dt, d * 3 * dt)) + 2) % 2;
  }
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i],
      o = p.feet[1 - i],
      u = (p.ph + i) % 2;
    if (f.free) continue;
    if (u >= stand) {
      if (f.swing === 0) {
        if (o.swing > 0 && run < 0.15) continue; // (walking, one foot is always down)
        footLift(p, f, false, 0.4);
      }
      f.swing = clamp((u - stand) / (2 - stand), f.swing, 0.999);
      if (f.swing < 0.86) {
        const left = ((1 - f.swing) * (2 - stand)) / rate;
        footAim(
          p,
          f,
          o,
          Math.min(v * left + land, Math.max(0, w[WK.rest]) + 0.02),
          p.yaw + clamp(w[WK.turn] * left * 0.8, -0.6, 0.6),
        );
        f.land = w[WK.stair]
          ? 0
          : (w[WK.fwd] > 0 ? -0.27 * w[WK.fwd] * (1 - run * 0.65) : 0.4 * -w[WK.fwd]) *
            clamp(v / 1.1, 0, 1) *
            Math.min(1, G.lift + 0.1);
      }
    } else if (f.swing > 0) footLand(p, f);
  }
}
// standing: a foot that is not where it should be steps there, the weight going over the other one first
function stepSettle(p) {
  let pick = null,
    worst = 0.07;
  const turn = p.W[WK.turn];
  for (const f of p.feet) {
    restSpot(p, f, p.pos[0], p.pos[2], p.yaw);
    let err = len2(f.tx - f.x, f.tz - f.z) + Math.abs(turnTo(f.yaw, f.tyaw)) * 0.17;
    if (turn * f.side < -0.3) err += 0.05; // (turning, the foot on that side opens first)
    if (f.side === p.lastFoot) err -= 0.05;
    if (err > worst) ((worst = err), (pick = f));
  }
  if (!pick) return void (p.readied = false);
  if (!p.readied) {
    p.readied = true;
    p.prep = Math.abs(turn) > 0.8 ? 0.05 : 0.16;
    p.prepSide = -pick.side;
    return;
  }
  p.readied = Math.abs(turn) > 0.8;
  footLift(p, pick, true, Math.abs(turn) > 0.8 ? 0.3 : 0.4);
}

// ---------- the pose of the step ----------
const FOOT_END = v3();
// both ankles and how the feet are tipped, with the hips over (hipX, hipZ)
function poseFeet(p, hipX, hipZ) {
  const w = p.W,
    k = p.k,
    lift = p.gait.lift,
    run = w[WK.run];
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i],
      o = p.feet[1 - i];
    if (f.swing === 0) {
      const behind = ((hipX - f.x) * Math.cos(f.yaw) + (hipZ - f.z) * Math.sin(f.yaw)) / k,
        heel = clamp((behind - 0.15) * 2.7, 0, 1.0) * p.moving,
        // the foot without the weight stands with its heel a little up, so that knee gives
        up = f.side !== p.stance.on ? p.stance.heel * (1 - p.moving) * (1 - p.sit) : 0;
      f.lift += clamp(up - f.lift, -0.02, 0.006);
      f.heel = Math.max(heel, f.lift, f.strike) + (f.strike < 0 && heel < 0.02 ? Math.min(0, f.strike - Math.max(f.lift, 0)) : 0);
      footAnkle(f.ankle, k, f.x, f.z, f.yaw, f.heel, f.gy);
      continue;
    }
    const u = f.swing,
      t = smooth(u),
      tip =
        f.fheel * (1 - smooth(Math.min(1, u * 1.7))) +
        f.land * smooth(clamp((u - 0.55) / 0.45, 0, 1)) +
        run * 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.25)) * (1 - u);
    footAnkle(FOOT_END, k, f.tx, f.tz, f.tyaw, f.land, f.ty);
    const higher = f.ty - f.gy,
      ty = higher > 0.02 ? smooth(Math.min(1, u * 1.9)) : higher < -0.02 ? smooth(clamp((u - 0.35) / 0.65, 0, 1)) : t,
      arc =
        Math.sin(Math.PI * Math.pow(u, 0.8)) *
        ((0.03 + 0.025 * p.moving) * lift + run * 0.13 + (Math.abs(higher) > 0.02 ? 0.05 : 0));
    let x = lerp(f.fx, FOOT_END[0], t),
      z = lerp(f.fz, FOOT_END[2], t),
      y = lerp(f.fy, FOOT_END[1], ty) + arc;
    // round the standing leg, never through it
    const near = ((x - o.ankle[0]) * p.root.x[0] + (z - o.ankle[2]) * p.root.x[2]) * f.side,
      by = clamp(0.125 * k - near, 0, 0.12) * Math.sin(Math.PI * u);
    x += p.root.x[0] * by * f.side;
    z += p.root.x[2] * by * f.side;
    // the toes clear the floor
    const toe = lerp(BONE.ball, 0.17, Math.min(1, u * 4)) * k,
      floor =
        Math.min(f.gy, f.ty) +
        (higher > 0.02
          ? higher * smooth(Math.min(1, u * 2.4))
          : higher < -0.02
            ? -higher * (1 - smooth(clamp((u - 0.45) / 0.5, 0, 1)))
            : 0);
    y = Math.max(
      y,
      floor +
        BONE.ankle * k * Math.cos(tip) +
        (tip > 0 ? toe : -0.055 * k) * Math.sin(tip) +
        0.014 * lift * Math.sin(Math.PI * u),
    );
    f.ankle[0] = x;
    f.ankle[1] = y;
    f.ankle[2] = z;
    f.lift = 0;
    f.heel = tip;
  }
}
// how far to the left the weight is, and the turn, roll and rise of hips and trunk in this moment of the step
function poseStep(p, dt) {
  const w = p.W,
    G = p.gait,
    [fl, fr] = p.feet,
    M = p.moving,
    pi = Math.PI,
    speed = clamp(p.v / 1.3, 0.45, 1.35),
    run = w[WK.run];
  const over =
    (Math.cos(pi * (p.ph - 0.58)) * (G.sway + 0.006) * (1 - run * 0.5) + (fl.swing > 0 && w[WK.fwd] < 0.5 ? 0 : 0)) * p.k;
  // standing: over the foot that stays while the other steps, over the one that will, else on the leg with the weight, moving a little
  let still;
  if (fl.free && fl.swing > 0) still = -Math.sin(pi * Math.min(1, fl.swing * 1.1)) * (0.035 + p.fat * 0.03);
  else if (fr.free && fr.swing > 0) still = Math.sin(pi * Math.min(1, fr.swing * 1.1)) * (0.035 + p.fat * 0.03);
  else if (p.prep > 0) still = p.prepSide * 0.045;
  else still = p.stance.on * p.stance.shift + Math.sin(p.t * 0.43) * Math.sin(p.t * 0.17 + 1) * 0.012;
  p.sway += (lerp(still, over, M) - p.sway) * Math.min(1, lerp(6, 16, M) * dt);
  const quick = Math.min(1, 14 * dt),
    fore = clamp(w[WK.fwd], -0.6, 1);
  w[WK.yaw] += (-Math.cos(pi * p.ph) * G.yaw * speed * fore * M - w[WK.yaw]) * quick;
  w[WK.roll] += (Math.cos(pi * (p.ph - 0.55)) * G.roll * M * (1 - run * 0.4) - w[WK.roll]) * quick;
  // walking you are lowest as a foot lands and highest over the standing leg; running it is the other way round
  const u = p.ph % 1,
    rise =
      lerp(
        -0.006 - 0.01 * speed - Math.cos(2 * pi * (u - 0.08)) * 0.012 * G.bob * speed,
        -0.045 - Math.cos(2 * pi * (u - 0.36)) * 0.03 * G.bob,
        run,
      ) * M;
  w[WK.rise] += (rise - w[WK.rise]) * quick;
}
// a hanging arm as it swings: angle at the shoulder and bend of the elbow, into GAIT_ARMS
const GAIT_ARMS = new Float64Array(2);
function gaitArms(p, i) {
  const w = p.W,
    G = p.gait,
    M = p.moving,
    run = w[WK.run],
    fw = -Math.cos(Math.PI * (p.ph - 0.09)) * p.arms[i].side * clamp(w[WK.fwd], -0.5, 1),
    amp = Math.min(0.5, (0.09 + 0.14 * p.v) * G.arm) * (1 + run * 0.15) * (1 - p.fat * 0.2);
  GAIT_ARMS[0] = (fw > 0 ? fw * amp : fw * amp * 0.85) * M + 0.02 - run * 0.22 + Math.sin(p.breath * 0.5 + i) * 0.012;
  GAIT_ARMS[1] =
    0.13 + M * (G.elbow * 0.6 + Math.max(0, fw) * amp * 0.75) * (1 - run) + run * (1.45 + fw * 0.2) + p.crouch * 1.05;
}

// ---------- a cloak ----------
// three lengths hung from each other. Each wants to hang straight down, is pulled back by the way through the air, stays behind when he
// sets off, turns or stops, and gives way at once to the legs in it (they never come through). In p.cloak, five numbers for each length:
// how far it leans back (radians) and how fast that changes, how far it is turned behind the body and how fast, how far it hangs to a side
const CLK = { x: v3(), y: v3(), z: v3(), p: v3(), v: new Float64Array(3) };
function poseCloak(p, dt) {
  const S = p.cloak,
    k = p.k,
    W = p.W,
    C = p.chest,
    sit = smooth(p.sit),
    step = Math.min(dt, 0.034),
    ahead = p.path ? p.v * W[WK.fwd] : 0,
    push = clamp((ahead - (p.cloakV || 0)) / Math.max(dt, 1e-3), -6, 6); // (what he gains or loses in speed)
  p.cloakV = ahead;
  legsSeen(p);
  IN[0] = 0;
  IN[1] = 0.2 * k;
  IN[2] = -0.012 * k;
  atIn(CLK.p, C);
  const hipY = p.pelvis.p[1],
    axis = (CLK.p[0] - p.pelvis.p[0]) * p.root.z[0] + (CLK.p[2] - p.pelvis.p[2]) * p.root.z[2], // the cloak's axis, forward of the hips
    behind = Math.max(0, Math.atan2(-C.y[0] * p.root.z[0] - C.y[2] * p.root.z[2], C.y[1])); // (leaning back, he leans on it)
  let y = CLK.p[1] - hipY,
    z = axis;
  for (let i = 0; i < 3; i++) {
    const Q = CLOAK[i],
      n = i * 5,
      above = i ? S[n - 5] : behind,
      wind = clamp(ahead, -1, 4) * [0.03, 0.065, 0.1][i] + 0.012 * Math.sin(p.t * 1.1 + i),
      stiff = [90, 42, 30][i],
      damp = [12, 5.5, 4.2][i];
    S[n + 1] += ((wind + above * 0.3 - S[n]) * stiff - S[n + 1] * damp + push * [0.25, 1, 1.5][i]) * step;
    S[n] += S[n + 1] * step;
    // the legs in it: how far back must this length lean at three heights
    let need = i ? -0.3 : behind;
    if (i)
      for (let h = 1; h <= 3; h++) {
        const down = (Q.long * h * k) / 3,
          at = y - down;
        for (let q = 0; q < 2; q++) {
          const o = q * 9,
            m = at >= LEGS[o + 4] ? o : o + 3,
            u = clamp((LEGS[m + 1] - at) / Math.max(0.01, LEGS[m + 1] - LEGS[m + 4]), 0, 1),
            low = at < LEGS[o + 7] + 0.05,
            back =
              lerp(LEGS[m + 2], LEGS[m + 5], u) -
              (low ? 0.085 : at >= LEGS[o + 4] ? (p.look.top === "coat" ? 0.128 : 0.1) : 0.078) * k; // the back of the leg there
          need = Math.max(need, Math.atan2(z - lerp(Q.deep[0], Q.deep[1], h / 3) * k + 0.03 * k - back, down));
        }
      }
    need = lerp(need, 0, sit);
    if (S[n] < need) ((S[n] = need), (S[n + 1] = Math.max(S[n + 1], 0)));
    S[n] = Math.min(S[n], 1.1);
    // it comes round after him
    S[n + 3] += ((0 - S[n + 2]) * [200, 60, 34][i] - S[n + 3] * [20, 9, 6][i]) * step;
    S[n + 2] = clamp(S[n + 2] + (S[n + 3] - W[WK.turn] * [0.15, 0.55, 0.85][i]) * step, -0.45, 0.45);
    S[n + 4] += (-p.sway * [0.6, 1.4, 2.2][i] - S[n + 4]) * Math.min(1, [12, 6, 4][i] * step);
    const yaw = p.yaw + S[n + 2] * (1 - sit),
      a = S[n],
      sa = Math.sin(a),
      ca = Math.cos(a),
      fx = Math.cos(yaw),
      fz = Math.sin(yaw),
      side = S[n + 4],
      short = lerp(1, i === 0 ? 1 : i === 1 ? 0.3 : 0.06, sit), // (seated the rest of it lies folded behind him)
      m = p.parts.cloak[i].mat;
    // y is up along the cloth, z forward across it
    const Y = CLK.y,
      Z = CLK.z,
      X = CLK.x;
    vset(X, fz, 0, -fx);
    vset(Y, fx * sa + X[0] * side, ca, fz * sa + X[2] * side);
    vunit(Y);
    vset(Z, fx * ca, -sa, fz * ca);
    for (let c = 0; c < 3; c++) {
      m[c] = X[c];
      m[4 + c] = Y[c] * short;
      m[8 + c] = Z[c];
      m[12 + c] = CLK.p[c];
    }
    m[15] = 1;
    vadd(CLK.p, CLK.p, Y, -Q.long * k * short);
    y -= Q.long * k * ca;
    z -= Q.long * k * sa;
  }
}

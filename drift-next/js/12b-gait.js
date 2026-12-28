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
  fwd: 9,
  across: 10,
  len: 11,
  stair: 12,
  // how long a foot stays down (in steps), how far ahead it lands, how fast the cycle goes, how high the hips will be as it lands
  stand: 14,
  land: 15,
  rate: 16,
  hipAt: 17,
  // the hips: where they were wanted a moment ago, how far they are held down by a leg that would not reach, and how fast that changes
  hipWas: 18,
  held: 19,
  heldV: 20,
  // how fast the way bends (radians a second) and how fast the floor under the body rises (stairs)
  curve: 21,
  baseV: 22,
  // the pace as the body takes it: a wall or a blow may stop him at once, his hips not
  pace: 23,
  // how fast he is going down on his knees
  duck: 24,
  // how fast the body really turns, whoever turns it (enemies and you do that by themselves), and where it faced a moment ago
  spin: 25,
  yawWas: 26,
  // round a bend: how far the hips go out over the feet (metres to the left), and how far the trunk leans in (radians to the right)
  shift: 27,
  bank: 28,
  // how far the feet are out to the left from under him
  out: 29,
};
const gaitNew = () => { const w = new Float64Array(30); w[WK.rest] = 1e9; w[WK.fwd] = 1; w[WK.len] = 0.5; w[WK.stand] = 1.15; w[WK.rate] = 1.7; w[WK.hipWas] = NaN; return w; }; // prettier-ignore
// the floor under a foot of this person at (x, z): their own, or the place's where they take stairs (you, seen from outside, know it yourself: p.deck, 08e)
const footFloor = (p, x, z) => (p.deck ? p.deck(x, z) : p.stairs && PLACE.ground ? PLACE.ground(x, z) : p.base);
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
  f.fbend = f.bend;
  f.sx = f.vx; // (it goes on from the speed it has: no foot is jerked off the floor)
  f.sz = f.vz;
  f.sheel = f.vheel;
  f.sbend = f.vbend;
  f.stride = !free;
  f.swing = 1e-4;
  f.edge = 0;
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
// a foot that the body has turned away from turns after it on its ball, before the heel can come up
function footPivot(p, f, dt) {
  const x = p.pos[0] - f.x,
    z = p.pos[2] - f.z,
    far = len2(x, z) / p.k;
  if (far < 0.24) return;
  const to = p.yaw + clamp(turnTo(p.yaw, Math.atan2(z, x)), -0.8, 0.8),
    by = turnTo(f.yaw, to),
    free = Math.sign(by) * Math.max(0, Math.abs(by) - 0.35) * Math.min(1, (far - 0.24) * 6) * Math.min(1, 9 * dt),
    B = BONE.ball * p.k;
  if (!free) return;
  const nx = f.x + (Math.cos(f.yaw) - Math.cos(f.yaw + free)) * B,
    nz = f.z + (Math.sin(f.yaw) - Math.sin(f.yaw + free)) * B;
  if (p.stairs && Math.abs(footFloor(p, nx, nz) - f.gy) > 0.05) return; // (not over the edge of its step)
  f.x = nx;
  f.z = nz;
  f.yaw += free;
}
// where a walking foot comes down: `ahead` metres on from the body, its own side, never on or across the other foot
function footAim(p, f, other, ahead, yaw) {
  const w = p.W,
    G = p.gait,
    c = Math.cos(yaw),
    s = Math.sin(yaw),
    wide = (lerp(G.width, 0.055, w[WK.run]) + p.fat * 0.02 + p.crouch * 0.03) * p.k * f.side;
  // (where the way bends, the foot comes down on the bend: where the body will be when it is over it, not straight on)
  const bend = clamp((w[WK.curve] * ahead) / Math.max(0.5, p.v), -1.2, 1.2),
    q = bend * 0.5,
    al = ahead * (1 - (bend * bend) / 24),
    fc = Math.cos(q) * al,
    fs = Math.sin(q) * al;
  let x = p.pos[0] + w[WK.dx] * fc - w[WK.dz] * fs + s * wide,
    z = p.pos[2] + w[WK.dz] * fc + w[WK.dx] * fs - c * wide;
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
    treadFoot(p.deck || PLACE.ground, x, z, w[WK.dx], w[WK.dz], c, s);
    f.tx = TREAD.x;
    f.tz = TREAD.z;
    f.ty = TREAD.y;
  }
}
// the feet: a planted one stays exactly where it is; the cycle, driven by the ground covered along (dx, dz), lifts one and puts it down ahead
function stepFeet(p, dt, dx, dz) {
  const w = p.W,
    a = p.feet[0],
    b = p.feet[1],
    going = !!p.path && p.v > 0.07 && p.sit < 0.02,
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    k = p.k;
  const spun = turnTo(w[WK.yawWas], p.yaw) / Math.max(dt, 1e-3);
  w[WK.yawWas] = p.yaw;
  w[WK.spin] += ((Math.abs(spun) > 9 ? 0 : spun) - w[WK.spin]) * Math.min(1, 25 * dt);
  p.gap -= dt;
  p.prep -= dt;
  if (p.stairs) {
    // on steps the body goes up and down a slope: the middle of the floor round it, half a step behind and before
    const far = p.path ? 0.36 : 0.14;
    let y = 0;
    if (p.deck) y = BODY.see.base;
    else for (let i = -2; i < 3; i++) y += PLACE.ground(p.pos[0] + (w[WK.dx] * far * i) / 2, p.pos[2] + (w[WK.dz] * far * i) / 2) / 5;
    if (Math.abs(y - p.base) > 1) p.base = y;
    const by = p.deck ? y - p.base : clamp((y - p.base) * Math.min(1, 12 * dt), -1.9 * dt, 1.9 * dt);
    p.base += by;
    w[WK.baseV] += (by / Math.max(dt, 1e-3) - w[WK.baseV]) * Math.min(1, 15 * dt);
  }
  w[WK.pace] += ((going ? p.v : 0) - w[WK.pace]) * Math.min(1, 10 * dt);
  p.moving += (Math.min(1, Math.max(going ? p.v : 0, w[WK.pace]) / 0.6) - p.moving) * Math.min(1, 7 * dt);
  if (going) {
    const e = w[WK.on] ? Math.min(1, 11 * dt) : 1,
      x = w[WK.dx] + (dx - w[WK.dx]) * e,
      z = w[WK.dz] + (dz - w[WK.dz]) * e,
      l = len2(x, z);
    if (l > 0.05) {
      const by = w[WK.on] ? (w[WK.dx] * z - w[WK.dz] * x) / l / Math.max(dt, 1e-3) : 0;
      w[WK.curve] += (clamp(by, -3, 3) - w[WK.curve]) * Math.min(1, 10 * dt);
      w[WK.dx] = x / l;
      w[WK.dz] = z / l;
    }
    w[WK.fwd] = w[WK.dx] * c + w[WK.dz] * s;
    w[WK.across] = -w[WK.dx] * s + w[WK.dz] * c;
  }
  w[WK.run] += (smooth(clamp((p.v - 2.35) / 0.5, 0, 1)) * (going ? 1 : 0) - w[WK.run]) * Math.min(1, 6 * dt);
  if (!w[WK.on]) for (let i = 0; i < 2; i++) if (p.feet[i].strike) p.feet[i].strike = Math.abs(p.feet[i].strike) < 0.002 ? 0 : p.feet[i].strike * Math.exp(-15 * dt);
  if (!going) w[WK.curve] *= Math.max(0, 1 - 8 * dt);
  if (going) stepCycle(p, dt);
  else if (w[WK.on]) {
    // the ground stops: a foot in the air comes down beside the other
    w[WK.on] = 0;
    for (const f of p.feet) if (f.swing > 0) ((f.free = true), (f.dur = 0.44));
    p.gap = 0.05;
  } else if (a.swing === 0 && b.swing === 0 && p.gap <= 0 && p.prep <= 0 && p.sit < 0.02) stepSettle(p);
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    if (f.swing === 0 || !f.free) continue;
    f.swing = Math.min(1, f.swing + (dt / f.dur) * (going ? 1 + p.v * 0.6 : 1));
    if (f.swing < 0.7) {
      const yaw = p.yaw + clamp(w[WK.spin] * (1 - f.swing) * f.dur, -0.5, 0.5);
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
    if (f.swing >= 1) (footLand(p, f), (p.gap = Math.abs(w[WK.spin]) > 0.8 ? 0.01 : 0.06));
  }
}
// one step of the walking cycle
function stepCycle(p, dt) {
  const w = p.W,
    a = p.feet[0],
    b = p.feet[1],
    G = p.gait,
    v = p.v,
    k = p.k,
    run = w[WK.run];
  let L = lerp(0.57 * Math.pow(v, 0.45) * G.long, 0.37 * v, run) * k;
  L *= (w[WK.fwd] < -0.2 ? 0.7 : 1) * (1 - 0.56 * Math.abs(w[WK.across])) * (1 - 0.2 * p.crouch);
  L *= 1 - 0.34 * clamp((Math.abs(w[WK.curve]) - 0.5) / 2, 0, 1); // (round a corner the steps are short: the feet stay under him)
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
  if (p.lead !== undefined) L = lerp(L, p.leadLong, Math.max(0, w[WK.fwd])); // (you, seen from outside: your own steps)
  L = Math.max(L, 0.2 * k, v / 5); // (nobody takes more than five steps a second)
  if (w[WK.on]) L = w[WK.len] + (L - w[WK.len]) * Math.min(1, 10 * dt); // (steps grow and shrink, they do not jump)
  w[WK.len] = L;
  // (running, a foot is on the floor for no more ground than a leg can cover: the faster, the longer both are in the air)
  // (going fast to the side it is a skip from foot to foot)
  // (down stairs the leg behind comes along at once, or its knee would be on the steps)
  const stand = lerp(lerp(w[WK.stair] && w[WK.baseV] < -0.2 ? 1.03 : 1.15, 0.85, Math.abs(w[WK.across]) * clamp((v - 1.3) / 0.7, 0, 1)), clamp((0.76 * k) / L, 0.5, 0.78), run);
  w[WK.stand] = stand;
  const land = footAhead(p, lerp((w[WK.fwd] < 0 ? 0.44 - 0.1 * w[WK.fwd] : 0.44) * L, Math.min(0.27 * L, 0.25 * k), run));
  w[WK.land] = land;
  // going sideways the foot on that side reaches out and the other comes up beside it: so far out that neither is left behind
  const aside = Math.abs(w[WK.across]),
    out = Math.max(land, footAhead(p, ((2 + stand - 1) * L + 0.115 * k) / 2 - 0.07 * k));
  if (!w[WK.on]) {
    // (a settling step that has just begun becomes the first of the walk; one that is nearly down comes down first)
    const up = a.swing > 0 ? a : b.swing > 0 ? b : null;
    if (up && (up.swing > 0.6 || (a.swing > 0 && b.swing > 0))) return;
    w[WK.on] = 1;
    if (up) {
      up.free = false;
      up.off = stand;
      p.ph = (stand + up.swing * (2 - stand) + (up === b ? 1 : 0)) % 2;
      w[WK.rate] = Math.max(v / L, 1.25);
    } else {
      // the leg that stands is the one with the weight, or the one ahead; the other leads
      const fa = (a.x - p.pos[0]) * w[WK.dx] + (a.z - p.pos[2]) * w[WK.dz],
        fb = (b.x - p.pos[0]) * w[WK.dx] + (b.z - p.pos[2]) * w[WK.dz],
        left = Math.abs(w[WK.across]) > 0.5 ? w[WK.across] < 0 : Math.abs(fa - fb) > 0.08 ? fa < fb : p.stance.on !== 1;
      p.ph = left ? stand : stand - 1;
      w[WK.rate] = v / L;
    }
  }
  // (no faster than the ground goes by, but a lifted foot never hangs, and one left too far behind hurries the cycle on)
  const due = stand * L - land + 0.04 * k; // (how far it is left behind when all goes as it should)
  let rate = v / L;
  if (a.swing > 0 || b.swing > 0) rate = Math.max(rate, 1.25);
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    if (f.swing > 0) continue;
    const behind = (p.pos[0] - f.x) * w[WK.dx] + (p.pos[2] - f.z) * w[WK.dz],
      off = len2(p.pos[0] - f.x, p.pos[2] - f.z);
    rate *= 1 + clamp((Math.max(behind - due, off - Math.max(0.46 * k, due)) / k) * 7, 0, 1.8);
  }
  rate = Math.min(rate, Math.max(v / L, 3.5)); // (nobody's leg swings faster than that)
  w[WK.rate] += (rate - w[WK.rate]) * Math.min(1, (rate > w[WK.rate] ? 30 : 12) * dt);
  rate = w[WK.rate];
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
    // (a leg that is stretched out behind lifts before its time, as soon as the other can take the weight)
    const early = f.swing === 0 && f.spent && u > lerp(stand > 1 ? 0.9 : 0.6, 0.35, run) && u < stand && (run > 0.5 || o.swing === 0 || o.swing > 0.8 || len2(f.hip[0] - f.x, f.hip[2] - f.z) > 0.68 * k);
    if (early) (footLift(p, f, false, 0.4), (f.off = u));
    if (u >= stand || (f.swing > 0 && u >= f.off)) {
      if (f.swing === 0) {
        if (o.swing > 0 && run < 0.15 && stand > 1) continue; // (walking, one foot is always down)
        footLift(p, f, false, 0.4);
        f.off = Math.min(u, stand);
      }
      f.swing = clamp((u - f.off) / (2 - f.off), f.swing, 0.999);
      f.dur = (2 - f.off) / rate;
      // (on stairs it has made its mind up about the step sooner: a foot half way down does not change to another)
      if (f.swing < (w[WK.stair] ? 0.45 : 0.86)) {
        const left = (1 - f.swing) * f.dur;
        footAim(
          p,
          f,
          o,
          Math.min(v * left + (w[WK.across] * f.side < 0 ? lerp(land, out, aside) : land), Math.max(0, w[WK.rest]) + 0.02),
          p.yaw + clamp(w[WK.spin] * left * 0.8, -0.6, 0.6),
        );
        f.land = w[WK.stair] ? 0 : footTilt(p, run);
      }
    } else {
      if (f.swing > 0) footLand(p, f);
      f.strike = f.land * (1 - smooth(Math.min(1, u / 0.17))); // (the sole rolls down on the heel)
      if (u > 0.2 && w[WK.fwd] > -0.2) footPivot(p, f, dt);
    }
  }
}
// standing: a foot that is not where it should be steps there, the weight going over the other one first
function stepSettle(p) {
  let pick = null,
    worst = 0.07;
  const turn = p.W[WK.spin];
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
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
const FOOT_END = v3(),
  FOOT_KNEE = v3(),
  FOOT_TRY = v3(),
  FOOT_POLE = v3();
const RAD = Math.PI / 180,
  BALL_R = Math.sqrt(BONE.ball * BONE.ball + BONE.ankle * BONE.ankle), // from the ball of the foot to the ankle, and how steep that is
  BALL_A = Math.atan2(BONE.ankle, BONE.ball);
// how long a leg is from hip to ankle with its knee bent this far (radians), and how far a knee is bent at a length
const legLong = (k, bend) => (BONE.thigh + BONE.shin) * k * Math.cos(bend / 2);
const legBend = (k, long) => 2 * Math.acos(clamp(long / ((BONE.thigh + BONE.shin) * k), -1, 1));
// the smaller of two, with a soft corner of size s
const softMin = (a, b, s) => Math.min(a, b) - s * Math.log(1 + Math.exp(-Math.abs(a - b) / s));
// from a to b as u goes 0 to 1, setting off and arriving at given speeds
function ease2(a, b, va, vb, u) {
  const q = 1 - u;
  return a * q * q * (1 + 2 * u) + b * u * u * (3 - 2 * u) + va * u * q * q - vb * u * u * q;
}
// how far the toes are up as a walking foot lands (under 0: heel first)
const footTilt = (p, run) => {
  const fw = p.W[WK.fwd];
  return (fw > 0 ? -0.27 * fw * (1 - run * 0.65) : -0.4 * fw) * clamp(p.W[WK.pace] / 1.1, 0, 1) * Math.min(1, p.gait.lift + 0.1);
};
// how high the hips are above the floor at a moment of the step (u, 0 to 1: from one foot landing to the next)
// walking: lowest just after a foot lands, highest over the standing leg, and so low that the leg that lands reaches with a soft knee.
// running: they sink while a foot is down, then are thrown and fall
function hipCycle(p, u) {
  const w = p.W,
    k = p.k,
    run = w[WK.run],
    tilt = footTilt(p, run),
    up = (BONE.ankle * Math.cos(tilt) + 0.055 * Math.abs(Math.sin(tilt))) * k,
    far = w[WK.land] - BONE.ankle * Math.abs(Math.sin(tilt)) * k,
    quick = clamp(w[WK.pace] / 1.4, 0.3, 1.8),
    aside = Math.abs(w[WK.across]);
  let y = 0;
  if (run < 0.999) {
    const long = legLong(k, 13 * RAD),
      low = up + Math.sqrt(Math.max(0.1, long * long - far * far)),
      high = BONE.ankle * k + legLong(k, (12 + 4 * quick) * RAD),
      amp = Math.max((high - low) * 0.56, 0.004 * k);
    y = (1 - run) * (lerp((high + low) / 2, high - 0.09 * k * Math.min(1.2, quick), aside) + Math.min(0, w[WK.fwd]) * 0.03 * k * quick - amp * (1 - 0.8 * aside) * Math.cos(2 * Math.PI * (u - 0.09)));
  }
  if (run > 0.001) {
    const st = Math.min(0.92, w[WK.stand]),
      T = 1 / Math.max(1, w[WK.rate]),
      v0 = (9.8 * (1 - st) * T) / 2, // (thrown so that it falls back in just the time both feet are off)
      long = legLong(k, 23 * RAD),
      top = up + Math.sqrt(Math.max(0.1, long * long - far * far)),
      sink = Math.min(0.055 * k, (v0 * st * T) / Math.PI + 0.012 * k),
      q = (u - st) / (1 - st);
    y += run * (u < st ? top - sink * Math.sin((Math.PI * u) / st) : top + 4.9 * (1 - st) * (1 - st) * T * T * q * (1 - q));
  }
  return y;
}
// how far ahead a foot may land: no further than the leg reaches with a soft knee and the hips not deep down
function footAhead(p, want) {
  const k = p.k,
    long = legLong(k, 9 * RAD),
    least = (0.755 - 0.3 * p.crouch) * k;
  return Math.min(want, Math.sqrt(Math.max(0.01, long * long - least * least)) + 0.025 * k);
}
// how high the hips are this moment, on everybody: by the cycle while they walk, by the standing leg while they stand, and lower where
// a leg would not reach. That last is seen coming a tenth of a second before, and done softly
function hipHeight(p, dt) {
  const w = p.W,
    k = p.k,
    M = p.moving,
    down = p.crouch * 0.34 * k,
    c = Math.cos(p.yaw),
    s = Math.sin(p.yaw),
    run = w[WK.run],
    still = BONE.hip * k;
  w[WK.hipAt] = p.base + lerp(still, hipCycle(p, 0), M) - down;
  const goal = p.base + lerp(still, hipCycle(p, p.ph % 1), M) - down;
  let hold = 0;
  if (p.sit < 0.5)
    for (let n = 0; n < 2; n++) {
      for (let i = 0; i < 2; i++) {
        const f = p.feet[i];
        if (f.swing > 0) {
          // (and a foot about to come down must reach the floor there)
          const left = (1 - f.swing) * f.dur;
          if (!n || !f.stride || !p.path || left > (w[WK.stair] ? 0.28 : 0.16) || run > 0.5) continue;
          const x = HIPS[0] + s * BONE.hipX * k * f.side + w[WK.dx] * p.v * left - f.tx + Math.cos(f.tyaw) * 0.02 * k,
            z = HIPS[2] - c * BONE.hipX * k * f.side + w[WK.dz] * p.v * left - f.tz + Math.sin(f.tyaw) * 0.02 * k,
            long = legLong(k, 5 * RAD);
          hold = Math.max(hold, smooth(clamp((0.28 - left) / 0.12, 0, 1)) * (w[WK.hipAt] + w[WK.baseV] * left - f.ty - 0.097 * k - Math.sqrt(Math.max(0.05, long * long - x * x - z * z))));
          continue;
        }
        // (no further on than where that foot lifts)
        const on = !p.path || !n ? 0 : p.v * (w[WK.on] ? clamp((w[WK.stand] - ((p.ph + i) % 2)) / Math.max(1, w[WK.rate]), 0, 0.1) : 0.1),
          hx = HIPS[0] + s * BONE.hipX * k * f.side + w[WK.dx] * on,
          hz = HIPS[2] - c * BONE.hipX * k * f.side + w[WK.dz] * on,
          fc = Math.cos(f.yaw),
          fs = Math.sin(f.yaw),
          past = (hx - f.x) * fc + (hz - f.z) * fs,
          toes = smooth(clamp(past / (0.12 * k), 0, 1)), // (left behind it comes up on its toes)
          far = len2(hx - f.x - fc * BONE.ball * k * toes, hz - f.z - fs * BONE.ball * k * toes),
          long = legLong(k, 7 * RAD) + toes * 0.14 * k + (f.strike < 0 ? 0.02 : 0),
          most = f.gy - (on ? (w[WK.baseV] * on) / Math.max(0.3, p.v) : 0) + (1 - toes) * BONE.ankle * k + Math.sqrt(Math.max(0.05, long * long - far * far));
        hold = Math.max(hold, goal - most, f.over > 0 && w[WK.held] < 0.2 * k ? w[WK.held] + f.over * 2 : 0);
      }
    }
  hold = Math.min(hold, 0.24 * k);
  // (a spring that never swings over)
  const t = Math.min(dt, 0.034);
  const q = hold > w[WK.held] ? 20 : 13; // (down in time, up again without haste)
  w[WK.heldV] += ((hold - w[WK.held]) * q * q - w[WK.heldV] * 2 * q) * t;
  w[WK.held] = Math.max(0, w[WK.held] + w[WK.heldV] * t);
  const by = goal - w[WK.held],
    went = by - w[WK.hipWas];
  w[WK.hipWas] = by;
  if (Math.abs(went) < 0.3) p.hipY += went; // (anything else that moved them, a jump or a seat, is made good softly)
  if (Math.abs(by - p.hipY) > 0.5) p.hipY = by;
  p.hipY += (by - p.hipY) * Math.min(1, 14 * dt);
  return p.hipY;
}
// both ankles and how the feet are tipped, from where the hip joints are
function poseFeet(p, dt) {
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i],
      x = f.ankle[0],
      z = f.ankle[2],
      heel = f.heel,
      bend = f.bend;
    if (Math.min(Math.abs(f.gy - p.base), f.swing > 0 ? Math.abs(f.ty - p.base) : 9) > 1.2) f.gy = f.ty = p.base; // (put on another floor: the feet come along)
    if (f.swing === 0) footPlanted(p, f, i);
    else if (f.stride) footStride(p, f, p.feet[1 - i]);
    else footStep(p, f, p.feet[1 - i]);
    f.bend = legBend(p.k, vdist(f.hip, f.ankle));
    // how fast all that goes: a foot that lifts goes on from there
    const e = 1 / Math.max(dt, 1 / 240);
    f.vx = clamp((f.ankle[0] - x) * e, -6, 6);
    f.vz = clamp((f.ankle[2] - z) * e, -6, 6);
    f.vheel = clamp((f.heel - heel) * e, -9, 9);
    f.vbend = clamp((f.bend - bend) * e, -9, 9);
  }
}
// a foot on the floor. While the leg is long enough it stands flat; then the heel comes up about the ball, just as far as the knee
// has to stay bent: hardly at first, more and more as it gets ready to swing
function footPlanted(p, f, i) {
  const w = p.W,
    k = p.k,
    run = w[WK.run],
    M = p.moving,
    u = w[WK.on] && !f.free ? Math.min((p.ph + i) % 2, w[WK.stand]) : 0,
    late = clamp((u - 0.55) / 0.6, 0, 1),
    bend = lerp(7, lerp(7 + 18 * late * late, 15 + 4 * smooth(clamp(u / 0.6, 0, 1)), run), M) * RAD,
    c = Math.cos(f.yaw),
    s = Math.sin(f.yaw),
    hx = f.hip[0] - f.x,
    hz = f.hip[2] - f.z,
    past = hx * c + hz * s, // how far the hip is ahead of the ankle, to the side of it, and above the floor
    side = hz * c - hx * s,
    high = f.hip[1] - f.gy,
    now = Math.sqrt(past * past + side * side + (high - BONE.ankle * k) * (high - BONE.ankle * k)),
    long = softMin(now, legLong(k, bend), 0.004 * k);
  let heel = 0;
  f.spent = now > legLong(k, 3 * RAD) || past * past + side * side > 0.4 * k * k;
  if (p.sit < 0.3 && past > -0.03 * k) {
    const a = past - BONE.ball * k,
      R = BALL_R * k,
      D = a * a + high * high,
      Q = (D + side * side + R * R - long * long) / (2 * R * Math.sqrt(D));
    heel = Math.atan2(a, high) + Math.asin(clamp(Q, -1, 1)) - BALL_A;
    f.spent = (f.spent && !w[WK.stair]) || Q > 0.985 || heel > 0.92;
    heel = clamp(heel, 0, 1.3) * smooth(clamp((past + 0.03 * k) / (0.09 * k), 0, 1)) * (1 - p.sit * 3);
  } else if (p.sit < 0.3 && w[WK.fwd] < 0 && M > 0.1)
    heel = Math.max(-0.45, (long - now) / ((0.055 * high + 0.085 * Math.abs(past)) / now)) * smooth(clamp((-past - 0.03 * k) / (0.09 * k), 0, 1)) * M; // (going back, the toes come up) // prettier-ignore
  // (deep down on bent knees no ankle folds that far: the foot behind is on its toes)
  if (p.crouch > 0.2 && past > 0.05 * k && f.strike >= -0.02) heel = Math.max(heel, Math.min(1, (past / k - 0.05) * 2.9) * smooth(clamp((p.crouch - 0.2) / 0.6, 0, 1)) * M);
  // the foot without the weight stands with its heel a little up, so that knee gives
  const up = f.side !== p.stance.on ? p.stance.heel * (1 - M) * (1 - p.sit) : 0;
  f.lift += clamp(up - f.lift, -0.02, 0.006);
  f.heel = Math.max(heel, f.lift > 1e-4 ? f.lift : -9) + f.strike;
  footAnkle(f.ankle, k, f.x, f.z, f.yaw, f.heel, f.gy);
  f.over = vdist(f.hip, f.ankle) - legLong(k, 5 * RAD); // (what the leg is still short of: the hips go down for it)
}
// the lowest the ankle of a foot in the air may be, tipped this far, so that toes and heel clear the floor by `over`
const footClear = (k, tip, toe, over) => BONE.ankle * k * Math.cos(tip) + (tip > 0 ? toe : -0.055 * k) * Math.sin(tip) + over;
// a foot in the air on a stride: it goes on from the speed it had, the knee folds and opens again in one sweep, the foot hangs from
// the shin and comes up before the heel lands
function footStride(p, f, o) {
  const w = p.W,
    k = p.k,
    u = f.swing,
    run = w[WK.run],
    T = Math.max(0.15, f.dur),
    left = (1 - u) * T,
    lift = p.gait.lift,
    soft = p.v / (p.v + 0.35),
    higher = f.ty - f.gy;
  footAnkle(FOOT_END, k, f.tx, f.tz, f.tyaw, f.land, f.ty);
  let x = ease2(f.fx, FOOT_END[0], f.sx * T, w[WK.dx] * p.v * lerp(0.55, 0.7, run) * T, u),
    z = ease2(f.fz, FOOT_END[2], f.sz * T, w[WK.dz] * p.v * lerp(0.55, 0.7, run) * T, u);
  // round the standing leg, never through it
  const near = ((x - o.ankle[0]) * p.root.x[0] + (z - o.ankle[2]) * p.root.x[2]) * f.side,
    by = clamp(0.125 * k - near, 0, 0.12) * Math.sin(Math.PI * u);
  x += p.root.x[0] * by * f.side;
  z += p.root.x[2] * by * f.side;
  // the knee: most bent a third of the way, and at the end as far as the leg will need as it lands
  const hx = f.hip[0] + (p.path ? w[WK.dx] * p.v * left : 0) - FOOT_END[0],
    hz = f.hip[2] + (p.path ? w[WK.dz] * p.v * left : 0) - FOOT_END[2],
    // (on stairs the body will have gone up or down by then as well)
    hy = w[WK.hipAt] + higher * clamp((p.v * left) / 0.6, 0, 1) - FOOT_END[1],
    end = legBend(k, Math.sqrt(hx * hx + hy * hy + hz * hz)),
    most = Math.max(lerp((44 + 17 * soft) * (1 - 0.45 * Math.abs(w[WK.across])) * Math.min(1.08, 0.75 + lift * 0.25), 70 + clamp(p.v - 2.4, 0, 2.2) * 17, run) * RAD + Math.max(0, higher) * 1.7, f.fbend + 0.1, end + 0.25),
    at = lerp(0.33, 0.4, run) + clamp(higher, 0, 0.2),
    bend = u < at ? ease2(f.fbend, most, clamp(f.sbend, 0, 9) * T * at, 0, u / at) : ease2(most, end, 0, 0, (u - at) / (1 - at)),
    long = legLong(k, bend),
    far = len2(x - f.hip[0], z - f.hip[2]);
  let y = f.hip[1] - Math.sqrt(Math.max(0.42 * 0.42 * k * k, long * long - far * far));
  // the foot hangs from the shin
  FOOT_TRY[0] = x;
  FOOT_TRY[1] = y;
  FOOT_TRY[2] = z;
  FOOT_POLE[0] = p.root.z[0];
  FOOT_POLE[1] = 0;
  FOOT_POLE[2] = p.root.z[2];
  reach2(f.hip, FOOT_TRY, p.legBones, FOOT_POLE, FOOT_KNEE, FOOT_TRY);
  const ahead = (FOOT_KNEE[0] - FOOT_TRY[0]) * p.root.z[0] + (FOOT_KNEE[2] - FOOT_TRY[2]) * p.root.z[2],
    shin = Math.atan2(ahead, Math.max(0.02, FOOT_KNEE[1] - FOOT_TRY[1])),
    off = f.fheel + clamp(f.sheel, 0, 7) * T * u * Math.max(0, 1 - u * 2.2),
    tip = lerp(lerp(off, shin * 0.85, smooth(Math.min(1, u / 0.45))), f.land, smooth(clamp((u - 0.5) / 0.5, 0, 1)));
  // (on stairs the floor under it is the slope of the steps: over the next edge before it goes up, past the last before it goes down)
  const gx = FOOT_END[0] - f.fx,
    gz = FOOT_END[2] - f.fz,
    gone = clamp(((x - f.fx) * gx + (z - f.fz) * gz) / Math.max(0.01, gx * gx + gz * gz), 0, 1),
    toe = lerp(BONE.ball, 0.17, Math.min(1, u * 4)) * k,
    floor =
      Math.abs(higher) < 0.02
        ? Math.max(f.gy, f.ty)
        : f.gy + higher * (higher > 0 ? Math.min(1, gone * 1.1 + 0.3 * smooth(Math.min(1, u * 2.8))) : smooth(clamp((gone - 0.12) / 0.86, 0, 1))),
    clear = floor + footClear(k, tip, toe, 0.016 * lift * Math.sin(Math.PI * u));
  // (and over the edges on its way: as high as the highest step under it and just before it)
  let edge = 0;
  if (p.stairs) {
    const c = Math.cos(f.tyaw), s = Math.sin(f.tyaw), hi = Math.max(footFloor(p, x - c * 0.09, z - s * 0.09), footFloor(p, x + c * 0.17, z + s * 0.17), u < 0.8 ? footFloor(p, x + c * 0.27, z + s * 0.27) : -99); // prettier-ignore
    edge = clamp(hi + 0.02 - floor, 0, 0.35) * smooth(clamp((1 - u) * 4, 0, 1));
  }
  f.edge = lerp(f.edge || 0, edge * Math.sin(Math.PI * u), 0.15);
  const low = clear + f.edge;
  y = -softMin(-y, -low, 0.004 * k * Math.min(1, u * 8));
  if (Math.abs(higher) > 0.02) y = softMin(y, Math.max(low + 0.09 * k, f.fy + 0.04), 0.012 * k); // (on stairs no higher than it must)
  // at the end it comes down where it is to stand
  // (sooner when it is still far above it, as in a first step or down a stair: it is put down, not dropped)
  const from = lerp(0.86, 0.45, clamp((y - FOOT_END[1] - 0.1) / 0.2, 0, 1));
  y = lerp(y, FOOT_END[1], smooth(clamp((u - from) / (1 - from), 0, 1)));
  f.ankle[0] = x;
  f.ankle[1] = y;
  f.ankle[2] = z;
  f.lift = 0;
  f.heel = tip;
}
// a foot in the air on a small step or on stairs: over from one place to the other
function footStep(p, f, o) {
  const w = p.W,
    k = p.k,
    lift = p.gait.lift,
    run = w[WK.run],
    u = f.swing,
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
  const near = ((x - o.ankle[0]) * p.root.x[0] + (z - o.ankle[2]) * p.root.x[2]) * f.side,
    by = clamp(0.125 * k - near, 0, 0.12) * Math.sin(Math.PI * u);
  x += p.root.x[0] * by * f.side;
  z += p.root.x[2] * by * f.side;
  const toe = lerp(BONE.ball, 0.17, Math.min(1, u * 4)) * k,
    floor =
      Math.min(f.gy, f.ty) +
      (higher > 0.02
        ? higher * smooth(Math.min(1, u * 2.4))
        : higher < -0.02
          ? -higher * (1 - smooth(clamp((u - 0.45) / 0.5, 0, 1)))
          : 0);
  y = Math.max(y, floor + footClear(k, tip, toe, 0.014 * lift * Math.sin(Math.PI * u)));
  f.ankle[0] = x;
  f.ankle[1] = y;
  f.ankle[2] = z;
  f.lift = 0;
  f.heel = tip;
}
// how far to the left the weight is, and the turn, roll and rise of hips and trunk in this moment of the step
function poseStep(p, dt) {
  const w = p.W,
    G = p.gait,
    fl = p.feet[0],
    fr = p.feet[1],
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
  // (never like a plank: the hips stay over the feet, and only the trunk leans a little into the bend)
  const lat = ((fl.ankle[0] + fr.ankle[0]) / 2 - p.pos[0]) * p.root.x[0] + ((fl.ankle[2] + fr.ankle[2]) / 2 - p.pos[2]) * p.root.x[2],
    bent = w[WK.curve] * w[WK.fwd] * w[WK.pace];
  w[WK.out] = lat;
  w[WK.shift] += (clamp(lat * 0.8, -0.14, 0.14) * (w[WK.on] ? 1 : M) * (1 - p.sit) - w[WK.shift]) * Math.min(1, 13 * dt);
  w[WK.bank] += (clamp(bent * 0.045, -0.13, 0.13) * M - w[WK.bank]) * Math.min(1, 5 * dt);
  const quick = Math.min(1, 14 * dt),
    fore = clamp(w[WK.fwd], -0.6, 1);
  w[WK.yaw] += (-Math.cos(pi * p.ph) * G.yaw * speed * fore * M - w[WK.yaw]) * quick;
  w[WK.roll] += (Math.cos(pi * (p.ph - 0.55)) * G.roll * M * (1 - run * 0.4) - w[WK.roll]) * quick;
}
// a hanging arm as it swings: angle at the shoulder, bend of the elbow, and how far the hand comes inwards, into GAIT_ARMS
const GAIT_ARMS = new Float64Array(3);
function gaitArms(p, i) {
  const w = p.W,
    G = p.gait,
    M = p.moving,
    run = w[WK.run],
    fw = -Math.cos(Math.PI * (p.ph - 0.09)) * p.arms[i].side * clamp(w[WK.fwd], -0.5, 1),
    amp = Math.min(0.5, (0.09 + 0.14 * p.v) * G.arm) * (1 + run * 0.15) * (1 - p.fat * 0.2);
  // (as far behind the hip as before it: the shoulder makes up for the bend that an elbow always has)
  GAIT_ARMS[0] = (fw > 0 ? fw * amp * (1 - run * 0.25) : fw * amp * (1.12 + run * 0.08)) * M + 0.02 - run * 0.2 - (0.08 + G.elbow * 0.2) * M * (1 - run) + Math.sin(p.breath * 0.5 + i) * 0.012; // prettier-ignore
  // (running the elbows stay bent: the hand comes up before the chest and goes down past the hip)
  GAIT_ARMS[1] =
    0.13 + M * (G.elbow * 0.6 + Math.max(0, fw) * amp * 0.5) * (1 - run) + run * (1.62 + fw * 0.42) + p.crouch * 1.05 * (1 - run * 0.6);
  GAIT_ARMS[2] = run * M * (0.35 + 0.65 * Math.max(0, fw)); // how far the forearm comes in before the body
}

// ---------- a cloak ----------
// three lengths hung from each other. Each wants to hang straight down, is pulled back by the way through the air, stays behind when he
// sets off, turns or stops, and gives way at once to the legs in it (they never come through). In p.cloak, five numbers for each length:
// how far it leans back (radians) and how fast that changes, how far it is turned behind the body and how fast, how far it hangs to a side
const CLK = { x: v3(), y: v3(), z: v3(), p: v3(), v: new Float64Array(3) };
// for each of the three lengths: how much the wind lifts it, how it swings and settles, how it follows a push, a turn and the hips (made once)
const CLOTH = { wind: [0.03, 0.065, 0.1], stiff: [90, 42, 30], damp: [12, 5.5, 4.2], push: [0.25, 1, 1.5], round: [200, 60, 34], slow: [20, 9, 6], turn: [0.15, 0.55, 0.85], side: [0.6, 1.4, 2.2], soft: [12, 6, 4] }; // prettier-ignore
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
      wind = clamp(ahead, -1, 4) * CLOTH.wind[i] + 0.012 * Math.sin(p.t * 1.1 + i),
      stiff = CLOTH.stiff[i],
      damp = CLOTH.damp[i];
    S[n + 1] += ((wind + above * 0.3 - S[n]) * stiff - S[n + 1] * damp + push * CLOTH.push[i]) * step;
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
    // (it is pushed on before the leg is there, so that nothing hits it)
    if (S[n] < need + 0.08) S[n + 1] += (need + 0.08 - S[n]) * 500 * step;
    if (S[n] < need) ((S[n] = need), (S[n + 1] = Math.max(S[n + 1], 0)));
    S[n] = Math.min(S[n], 1.1);
    // it comes round after him
    S[n + 3] += ((0 - S[n + 2]) * CLOTH.round[i] - S[n + 3] * CLOTH.slow[i]) * step;
    S[n + 2] = clamp(S[n + 2] + (S[n + 3] - W[WK.spin] * CLOTH.turn[i]) * step, -0.45, 0.45);
    S[n + 4] += (-p.sway * CLOTH.side[i] - S[n + 4]) * Math.min(1, CLOTH.soft[i] * step);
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

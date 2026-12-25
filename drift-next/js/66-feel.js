// ===== feel: what your head and hands make of your legs. Steps, starts, stops, leaps and landings, all on springs, in steps of 1/120 s with the body =====
// One law for the head: your body goes, your head comes after it on a spring (your neck and knees). So a leap begins with bent knees, a landing sinks in,
// a stop tips you on, and nobody has to say when. Nothing here moves the body, or the way a shot goes: it only offsets the picture, less so with your
// eye along a gun, and by the setting "Head movement" (SET.bob).
const FEEL = {
  val: new Float64Array(12), vel: new Float64Array(12), old: new Float64Array(12), now: new Float64Array(12), // the springs: now, and in between two steps
  vx: 0, vy: 0, vz: 0, yaw: 0, spin: 0, low: 0, nod: 0,
}; // prettier-ignore
// the springs. X, Y, Z: your head behind your body (metres); ROLL, PITCH (radians); LOW: crouched; RUN: how much of a run it is; SWX, SWY: the gun
// behind your look (21 says how far); GX, GY, GROLL: the gun behind your body, to the right, up, turned over
const FE = { X: 0, Y: 1, Z: 2, ROLL: 3, PITCH: 4, LOW: 5, RUN: 6, SWX: 7, SWY: 8, GX: 9, GY: 10, GROLL: 11 };
const FEEL_K = [[20, 0.75], [18, 0.7], [20, 0.75], [11, 0.8], [13, 0.62], [24, 0.74], [8, 0.95], [21, 0.52], [21, 0.52], [13, 0.5], [13, 0.5], [11, 0.55]]; // prettier-ignore
const FEEL_GO = { side: 0.28, up: 0.8, nod: 0.11 }; // how much of a change of speed your head does not go along with: level, up and down, and what tips it
// a spring without a bounce, worked out exactly: the same at 30 pictures a second and at 144. O[i] goes to `to`, its speed is in V[j]; w: how stiff
function springTo(O, i, V, j, to, w, dt) {
  const off = O[i] - to, c = (V[j] + w * off) * dt, e = Math.exp(-w * dt); // prettier-ignore
  O[i] = to + (off + c) * e;
  V[j] = (V[j] - w * c) * e;
}
// at rest, where you were put
function feelRest() {
  const F = FEEL, b = BODY; // prettier-ignore
  F.val.fill(0);
  F.vel.fill(0);
  F.val[FE.LOW] = F.low = smooth(b.low);
  F.old.set(F.val);
  F.now.set(F.val);
  F.vx = F.vy = F.vz = F.spin = 0;
  F.yaw = b.yaw;
}
// your body was put so much higher at once (a leap starts just off the deck): your head stays where it was
const feelHop = up => (FEEL.val[FE.Y] -= up);
// you begin to walk: one foot leaves the deck now, whatever was the last one to move
function feelStart() {
  const b = BODY, side = -Math.sin(b.yaw) * b.vx + Math.cos(b.yaw) * b.vz || INPUT.s, two = Math.floor(b.step / 2) * 2; // prettier-ignore
  // (a foot that is on its way goes on; to the side the foot of that side opens; else the other than last time)
  const f = SELF.feet, first = f[0].on > 0 ? 0 : f[1].on > 0 ? 1 : Math.abs(INPUT.s) > 0.5 ? (side > 0 ? 1 : 0) : Math.floor(b.step) & 1; // prettier-ignore
  let to = two + ((SELF_STAND + 0.01 - first + 2) % 2);
  if (to < b.step) to += 2;
  b.step = b.was.step = to;
  b.still = false;
}
// one step of your body: where all springs want to be, and how far they get
function feelStep(dt) {
  const F = FEEL, b = BODY, P = b.pose, V = F.vel, X = F.val, aim = GUN.aim; // prettier-ignore
  F.old.set(X);
  const vy = b.ground ? 0 : b.vy, ax = b.vx - F.vx, az = b.vz - F.vz, ay = vy - F.vy + (b.ground ? 0 : 14 * dt), c = Math.cos(b.yaw), s = Math.sin(b.yaw); // prettier-ignore
  F.vx = b.vx;
  F.vy = vy;
  F.vz = b.vz;
  let turn = turnTo(F.yaw, b.yaw) / dt;
  F.yaw = b.yaw;
  F.spin += (clamp(turn, -6, 6) - F.spin) * (1 - Math.exp(-7 * dt));
  if (!P) {
    const hold = 1 - 0.7 * aim;
    V[FE.X] -= ax * FEEL_GO.side * hold;
    V[FE.Z] -= az * FEEL_GO.side * hold;
    V[FE.Y] -= clamp(ay, -8, 8) * FEEL_GO.up;
    V[FE.PITCH] += ((ax * c + az * s) * FEEL_GO.nod - Math.max(0, clamp(ay, 0, 8) - 0.5) * (b.ground ? 0.055 : -0.02)) * (1 - aim);
    if (b.ground && ay > 1.5) V[FE.ROLL] += (Math.floor(b.step) & 1 ? 1 : -1) * ay * 0.012;
  }
  F.low = P ? 0 : smooth(b.low);
  const across = -b.vx * s + b.vz * c, v = len2(b.vx, b.vz), run = !P && !b.glide && b.ground ? smooth(clamp((b.pace - 1.1) / 0.6, 0, 1)) : b.glide && !P ? X[FE.RUN] : 0; // prettier-ignore
  for (let i = 0; i < 12; i++) {
    let to = 0;
    if (i === FE.LOW) to = F.low;
    else if (i === FE.RUN) to = run;
    else if (P) to = 0;
    else if (i === FE.ROLL) to = clamp(across, -4, 4) * 0.0028 + clamp(F.spin * v, -9, 9) * 0.0011; // (into where you go, and into a bend)
    else if (i === FE.SWX) to = GUN.swayX;
    else if (i === FE.SWY) to = GUN.swayY;
    else if (i === FE.GX) to = clamp(-across, -4, 4) * 0.0035 - (-X[FE.X] * s + X[FE.Z] * c) * -0.35;
    else if (i === FE.GY) to = clamp(X[FE.Y] * 0.42, -0.05, 0.03) - clamp(V[FE.LOW], -4, 4) * -0.004;
    else if (i === FE.GROLL) to = clamp(across, -4, 4) * 0.014 + clamp(F.spin, -4, 4) * 0.008;
    const [w, z] = FEEL_K[i];
    V[i] += ((to - X[i]) * w * w - 2 * z * w * V[i]) * dt;
    X[i] += V[i] * dt;
  }
  for (const i of FEEL_FAR) if (Math.abs(X[i]) > FEEL_MOST[i]) ((X[i] = Math.sign(X[i]) * FEEL_MOST[i]), (V[i] *= 0.5));
}
const FEEL_MOST = [0.07, 0.17, 0.07, 0.05, 0.05], FEEL_FAR = [0, 1, 2, 3, 4]; // prettier-ignore
// the springs `t` of the way from the last step to this one
function feelSee(t) {
  const F = FEEL;
  for (let i = 0; i < 12; i++) F.now[i] = lerp(F.old[i], F.val[i], t);
  BODY.see.low = clamp(F.now[FE.LOW], -0.02, 1.03);
}
// how your weight goes through one step, lowest just after a foot lands (later in a run: the knee gives first). 0 at the top, 1 at the bottom
function feelDip(step, run) {
  const a = 2 * Math.PI * (step - lerp(0.05, 0.13, run));
  return 0.5 + 0.5 * Math.cos(a + 0.3 * Math.sin(a));
}
// all of it on your eyes
function feelCam(C) {
  const N = FEEL.now, S = BODY.see, k = SET.bob, run = clamp(N[FE.RUN], 0, 1), e = C.eye, // prettier-ignore
    calm = 1 - 0.65 * GUN.aim,
    pace = Math.min(1, S.pace) * calm,
    c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), // prettier-ignore
    // (over the foot that stands: the right one lands at every odd step)
    over = -Math.sin(Math.PI * (S.step - 0.05)) * pace,
    side = over * lerp(0.009, 0.015, run) * k;
  e[0] += N[FE.X] * (0.3 + 0.7 * k) - s * side;
  e[1] += N[FE.Y] * (0.3 + 0.7 * k) - feelDip(S.step, run) * lerp(WALK.bob * 2, WALK.bob * 3.5, run) * pace;
  e[2] += N[FE.Z] * (0.3 + 0.7 * k) + c * side;
  C.roll += (N[FE.ROLL] * calm + over * lerp(0.0022, 0.0065, run)) * k;
  C.pitch += FEEL.nod = N[FE.PITCH] * k * (1 - GUN.aim) * (GUN.firing ? 0.3 : 1);
  C.fov += run * 0.055 * k * (1 - GUN.aim);
}

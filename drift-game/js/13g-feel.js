// ===== feel: the small things that make moving and shooting feel good in the hands =====
// Input buffering: a jump, dodge or slide pressed a moment too early still happens as soon as it can (land, end a vault
// or a dodge, reach slide speed), so you can chain moves. Camera kicks: the view widens when you sprint, slide or dodge
// and tilts with strafing, sliding and leaning (the tilt turns the whole picture, the HUD stays put). Gun inertia: the
// gun lags your turns, drops when you jump and bounces when you land, on a spring. Hit-stop: the world freezes for a
// few hundredths of a second on a kill or a headshot. Pad aim assist: the look stick slows down over a guard and the
// view drifts along with one you're tracking; aiming in snaps a little toward one near the crosshair.
const FEEL = {
  buf: 0.15, // seconds a press is remembered
  fovRun: 0.93, // field of view as a zoom factor (lower is wider)
  fovSlide: 0.86,
  fovDodge: 0.9,
  tiltStrafe: 0.9, // degrees per cell/s of sideways speed
  tiltSlide: 2.5,
  tiltLean: 5,
  stopKill: 0.07, // hit-stop, seconds
  stopHead: 0.04,
  assistCone: 0.35, // aim assist: how close to the crosshair (radians times distance) counts
  assistSlow: 0.45, // look speed over a target
  assistFollow: 0.6, // how much of a target's movement across your view you follow
};
// remember a press (jump, dodge, slide) for a moment
function bufferPress(k) {
  P.buf[k] = FEEL.buf;
}
// use up a remembered press, if there is one
function takeBuffered(k) {
  if (!(P.buf[k] > 0)) return false;
  P.buf[k] = 0;
  return true;
}
// the camera's field of view and tilt, eased toward what you're doing; and the gun's spring
function feelTick(dt, dA, dPitch) {
  for (const k in P.buf) P.buf[k] -= dt;
  const fovT = P.slide > 0 ? FEEL.fovSlide : P.dodgeT > 0 ? FEEL.fovDodge : P.run ? FEEL.fovRun : 1;
  P.fov += (fovT * (P.fovK || 1) - P.fov) * Math.min(1, dt * 6); // fovK: a view closing in on something (18v-focus)
  const lat = -Math.sin(P.a) * P.vx + Math.cos(P.a) * P.vy; // your speed to the right
  const rollT = lat * FEEL.tiltStrafe + P.lean * FEEL.tiltLean + (P.slide > 0 ? FEEL.tiltSlide : 0) + (P.wallTilt || 0); // wallTilt: a wall run tips the view (15e)
  P.roll += (rollT - P.roll) * Math.min(1, dt * 7);
  P.rollKick *= Math.exp(-dt * 9);
  // gun inertia: a spring pulled by turning (sideways), looking up and down and jumping (up and down)
  P.gvx += -dA * 1.6 + (lat * -0.006 - P.gx) * 140 * dt;
  P.gvy += dPitch * 0.35 + (0 - P.gy) * 140 * dt;
  P.gvx *= Math.exp(-dt * 13);
  P.gvy *= Math.exp(-dt * 13);
  P.gx = clamp(P.gx + P.gvx * dt, -0.03, 0.03);
  P.gy = clamp(P.gy + P.gvy * dt, -14, 18);
}
// a jolt to the gun spring (a jump, a landing) and a little tilt (a hit)
function gunJolt(up, roll) {
  P.gvy += up;
  P.rollKick += roll || 0;
}
// turn the picture for the camera tilt (CSS on the canvas, scaled up so no corner shows); the HUD stays level. P.spin: degrees a scene turns
// your head over (thrown across a room, lying on your side: 18zd), as far as it likes; P.tip: the floor itself leans (18zga)
let TILT_LAST = "";
function applyTilt() {
  const deg = (clamp(P.roll + P.rollKick, -6, 6) + P.spin + (P.tip || 0)) * SET.motion,
    a = (deg * Math.PI) / 180,
    s = Math.min(1 + Math.abs(Math.sin(a)) * 1.9, Math.abs(Math.cos(a)) + (Math.abs(Math.sin(a)) * W) / H + 0.02),
    t = Math.abs(deg) < 0.05 ? "" : `rotate(${(-deg).toFixed(2)}deg) scale(${s.toFixed(3)})`;
  if (t !== TILT_LAST) cv.style.transform = TILT_LAST = t;
}
// freeze the world for a moment
function hitStop(t) {
  P.stop = Math.max(P.stop, t);
}
// bullet time: for a moment the world runs slow (k of normal speed) while you stay sharp. t is in real seconds.
// src "focus" (a skill's slow motion, 15b) lets stat "focusSelf" (0..1) win back that share of your own speed
const SLOWMO = { t: 0, k: 1, len: 0, now: 1, src: "" };
function slowMo(t, k, src = "") {
  SLOWMO.t = SLOWMO.len = Math.max(SLOWMO.t, t);
  SLOWMO.k = k;
  SLOWMO.src = src;
}
// how much faster than the world you run this frame (1 outside slow motion): Predator time's edge
function youTime() {
  const ts = SLOWMO.now;
  if (ts >= 1 || SLOWMO.src !== "focus") return 1;
  return (ts + (1 - ts) * Math.min(1, stat("focusSelf", 0))) / ts;
}
// how fast the world runs this frame: eases into the slow and back out of it
function timeScale(dt) {
  if (SLOWMO.t <= 0) return (SLOWMO.now = 1);
  SLOWMO.t -= dt;
  const u = 1 - SLOWMO.t / SLOWMO.len, // 0 to 1 over the slow
    e = u < 0.15 ? u / 0.15 : u > 0.7 ? (1 - u) / 0.3 : 1;
  return (SLOWMO.now = 1 - (1 - SLOWMO.k) * clamp(e, 0, 1));
}
// pad aim assist: the guard nearest your crosshair that you can see, if close enough to it; returns how much to slow
// the look stick (1 = not at all), and nudges your view along with it while you track it
function aimAssist(dt) {
  if (P.ads < 0.1) P.snapped = false;
  if (!padOn() || TIME - PAD.last > 1.5) return 1;
  let best = null,
    bd = 1e9;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - P.ex, e.y - P.ey),
      off = Math.abs(angDiff(P.a, Math.atan2(e.y - P.ey, e.x - P.ex))) * Math.max(d, 1);
    if (d < 14 && off < FEEL.assistCone * 1.6 && off < bd && los(P.ex, P.ey, e.x, e.y)) {
      bd = off;
      best = e;
    }
  }
  if (!best) return ((P.aimT = null), 1);
  const ang = Math.atan2(best.y - P.ey, best.x - P.ex);
  // follow: keep up with the target sliding across your view (from its motion or yours)
  if (P.aimT === best && P.aimA != null) P.a += angDiff(P.aimA, ang) * FEEL.assistFollow;
  P.aimT = best;
  P.aimA = ang;
  // aiming in near a target snaps part of the way onto it
  if (P.ads > 0.15 && !P.snapped) {
    P.snapped = true;
    if (bd < FEEL.assistCone) P.a += angDiff(P.a, ang) * 0.5;
  }
  return bd < FEEL.assistCone ? FEEL.assistSlow : 1;
}

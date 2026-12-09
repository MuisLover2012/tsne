// ===== killcams: the last kill of a big fight, and now and then a stealth kill, replayed in slow motion =====
// The core only emits "kill"; this file decides when a kill earns a killcam, slows the world, and frames the shot
// with a moving camera: for a round, a sweep from your gun down the line to the target, then a slow orbit as they
// fall; for a takedown, a side-on orbit around the two of you. Bars, a cold grade and a low boom go with it.

// the numbers: how many kills make a "big" fight, how often stealth kills get one, how slow and how long
const KILLCAM = { group: 3, every: [2, 4], slow: 0.2, len: 2.1, ease: 0.2 };
const KC = { on: false, t: 0, e: null, how: "", ax: 0, ay: 0, side: 1, downs: 0, quiet: 0, next: 3, off: false };

// which kills earn a killcam: the last of at least KILLCAM.group in a fight, or every few stealth kills
on("kill", d => {
  const e = d.who;
  if (KC.off || KC.on || CUT.on || MODE !== "walk" || P.down > 0 || !e || !ENEMIES.includes(e)) return;
  const quiet = d.how === "takedown" || (d.how === "shot" && !HOSTILE && !e.aggro);
  if (!quiet) KC.downs++;
  const last = KC.downs >= KILLCAM.group && !ENEMIES.some(o => o !== e && !o.dead && o.aggro);
  if (quiet && ++KC.quiet >= KC.next) {
    KC.quiet = 0;
    KC.next = KILLCAM.every[0] + ((Math.random() * (KILLCAM.every[1] - KILLCAM.every[0] + 1)) | 0);
    killCamStart(e, d.how);
  } else if (last) killCamStart(e, d.how);
  if (last) KC.downs = 0;
});
on("reset", () => {
  killCamEnd();
  KC.downs = KC.quiet = 0;
});

// start a killcam on e: slow the world and pick which side the camera swings round
function killCamStart(e, how) {
  Object.assign(KC, { on: true, t: 0, e, how, ax: P.ex, ay: P.ey, side: Math.random() < 0.5 ? -1 : 1 });
  slowMo(KILLCAM.len, KILLCAM.slow);
  DLIGHTS = DLIGHTS.filter(l => l.k !== "killcam");
  DLIGHTS.push((KC.light = { k: "killcam", x: e.x, y: e.y, r: 3.2, i: 1.4, lv: 0, c: [170, 200, 255] })); // a cold key light
  sfx("killcam");
  emit("killcam", { who: e, how });
}

// the killcam's camera, blended over the normal one (tk 0 to 1); called from walkCamera in place of the talk camera
function killCam(cam) {
  KC.t += FDT; // real time: the shot runs at its own pace while the world crawls
  P.stop = 0; // no hit-stop freeze inside a killcam: the slow motion is the pause
  const L = KILLCAM.len,
    u = KC.t / L;
  if (u >= 1) return (killCamEnd(), 0);
  const ez = KILLCAM.ease,
    k = u < ez ? u / ez : u > 1 - ez ? (1 - u) / ez : 1,
    tk = k * k * (3 - 2 * k),
    e = KC.e,
    shot = KC.how !== "takedown",
    fall = Math.min(1, (e.dieT ?? 1) / 0.45) * 0.45, // the body topples away: circle its middle, not its feet
    bx = e.x + (e.ddx || 0) * fall,
    by = e.y + (e.ddy || 0) * fall,
    cx = shot ? bx : bx * 0.7 + P.x * 0.3, // what the camera circles: the body, with you in the frame for a takedown
    cy = shot ? by : by * 0.7 + P.y * 0.3,
    base = Math.atan2(KC.ay - cy, KC.ax - cx), // from the target back towards you
    swing = shot ? 0.35 + 1.1 * u : 1.4 + 0.9 * u, // a round starts behind you; a takedown side-on
    ang = base + KC.side * swing,
    far = shot ? 1.5 + 0.9 * u : 2.1 + 0.4 * u;
  // a round: sweep in from your gun down the line for the first third
  const run = shot ? Math.min(1, u / 0.3) : 1,
    rs = run * run * (3 - 2 * run);
  let d = far,
    qx = cx,
    qy = cy;
  for (; d > 0.5; d -= 0.08) {
    qx = cx + Math.cos(ang) * d;
    qy = cy + Math.sin(ang) * d;
    if (!solid(qx, qy) && !propAt(qx, qy, 0.05) && los(qx, qy, cx, cy)) break;
  }
  qx = KC.ax + (qx - KC.ax) * rs;
  qy = KC.ay + (qy - KC.ay) * rs;
  const h = 0.6 + 0.25 * rs + 0.1 * u,
    dist = Math.hypot(cx - qx, cy - qy) || 1,
    look = shot ? 0.3 : 0.45; // a falling body is low; two people standing are higher
  KC.light.x = cx + Math.cos(ang) * 0.8; // the light rides with the camera, a little ahead of it
  KC.light.y = cy + Math.sin(ang) * 0.8;
  KC.light.lv = tk;
  cam.x += (qx - cam.x) * tk;
  cam.y += (qy - cam.y) * tk;
  cam.a += angDiff(cam.a, Math.atan2(cy - qy, cx - qx)) * tk;
  cam.h += (h - cam.h) * tk;
  cam.zm += (1.15 - cam.zm) * tk;
  cam.sl = (look - h) / dist; // tip down to the target
  return tk;
}

// back to play: drop the key light
function killCamEnd() {
  KC.on = false;
  DLIGHTS = DLIGHTS.filter(l => l.k !== "killcam");
}

// the look: a cold blue wash over the slow motion (after walkPost has set up the frame)
function killPost(tk) {
  const t = POST.tint || [0, 0, 0];
  POST.tint = [t[0], t[1] + 3 * tk, t[2] + 12 * tk];
}

// the sound: a low boom and a long drawn-out breath as time slows
SFX.killcam = (nz, tone) => {
  tone("sine", 70, 32, 1.6, 0.35);
  tone("triangle", 140, 60, 0.9, 0.06, 0.02);
  nz(1.6, 1400, 160, 0.07, "lowpass", 0.8, 0.05);
  nz(0.25, 3000, 600, 0.05, "bandpass", 1.2);
};

saveable(
  "killcam",
  () => ({ quiet: KC.quiet, next: KC.next, off: KC.off }),
  d => Object.assign(KC, d || {}),
);

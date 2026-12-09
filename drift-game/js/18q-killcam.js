// ===== killcams: the last kill of a big fight, and now and then a stealth kill, replayed in slow motion =====
// The core only emits "kill"; this file decides when a kill earns a killcam, slows the world, and frames the shot
// with a moving camera: for a round, a sweep from your gun down the line to the target, then a slow orbit as they
// fall; for a takedown, a side-on orbit around the two of you. Bars, a cold grade and a low boom go with it.

// the numbers: how many kills make a "big" fight, how often stealth kills get one, how slow and how long
const KILLCAM = { group: 3, every: [3, 5], slow: 0.2, len: 2.1, ease: 0.2 };
const KC = { on: false, t: 0, e: null, how: "", ax: 0, ay: 0, side: 1, downs: 0, quiet: 0, next: 4, off: false, poses: {} };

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
  KC.poses = {}; // your look may have changed
  KC.downs = KC.quiet = 0;
});

// start a killcam on e: slow the world and pick which side the camera swings round
function killCamStart(e, how) {
  Object.assign(KC, { on: true, t: 0, hit: false, e, how, ax: P.ex, ay: P.ey, side: Math.random() < 0.5 ? -1 : 1 });
  slowMo(KILLCAM.len, KILLCAM.slow);
  DLIGHTS = DLIGHTS.filter(l => l.k !== "killcam");
  DLIGHTS.push((KC.light = { k: "killcam", x: e.x, y: e.y, r: 3.2, i: 1.4, lv: 0, c: [170, 200, 255] })); // a cold key light
  sfx("killcam");
  if (how === "takedown")
    for (const [, p] of STRIKE) KC.poses[p] = KC.poses[p] || voxPerson({ ...myLook(), belt: 15, cy: {} }, p);
  emit("killcam", { who: e, how });
}

// the killcam's camera, blended over the normal one (tk 0 to 1); called from walkCamera in place of the talk camera
function killCam(cam) {
  KC.t += FDT; // real time: the shot runs at its own pace while the world crawls
  P.stop = 0; // no hit-stop freeze inside a killcam: the slow motion is the pause
  const L = KILLCAM.len,
    u = KC.t / L;
  if (u >= 1) return (killCamEnd(), 0);
  if (KC.how === "takedown" && !KC.hit) {
    if (u < 0.17)
      KC.e.dieT = 0; // the guard stays up until the blow lands
    else {
      KC.hit = true;
      sfx("hitb");
      rumble(200, 0.9, 0.4);
    }
  }
  const ez = KILLCAM.ease,
    k = u < ez ? u / ez : u > 1 - ez ? (1 - u) / ez : 1,
    tk = k * k * (3 - 2 * k),
    e = KC.e,
    shot = KC.how !== "takedown",
    fall = Math.min(1, (e.dieT ?? 1) / 0.45) * 0.45, // the body topples away: circle its middle, not its feet
    bx = e.x + (e.ddx || 0) * fall,
    by = e.y + (e.ddy || 0) * fall,
    [sx, sy] = shot ? [0, 0] : strikeSpot(u),
    cx = shot ? bx : bx * 0.6 + sx * 0.4, // what the camera circles: the body, with you in the frame for a takedown
    cy = shot ? by : by * 0.6 + sy * 0.4,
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
    if (clearSpot(qx, qy) && los(qx, qy, cx, cy)) break;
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

// the steps of the strike, by killcam time (0 to 1): lunge and grab, cock the fist, drive it down, hold, let go
const STRIKE = [
  [0, "grab"],
  [0.1, "grab~strike~0.33"],
  [0.14, "grab~strike~0.67"],
  [0.17, "strike"],
  [0.75, "strike~down~0.33"],
  [0.82, "strike~down~0.67"],
  [0.88, "down"],
];
// where you stand in a takedown killcam: you lunge in to arm's length of the guard as you grab, then hold there
function strikeSpot(u) {
  const e = KC.e,
    dx = e.x - P.x,
    dy = e.y - P.y,
    d = Math.hypot(dx, dy) || 1,
    k = Math.min(1, u / 0.1),
    go = Math.max(0, d - 0.55) * k * (2 - k);
  return [P.x + (dx / d) * go, P.y + (dy / d) * go];
}
// your body in a killcam, unless the camera is at your eyes; in a takedown: facing the guard, leaning into the blow,
// arms through the strike
function killBody() {
  const near = (x, y) => Math.hypot(CX - x, CY - y) < 0.7; // the camera is still in (or back in) your head
  if (KC.how !== "takedown" || !PVOX) return near(P.x, P.y) ? null : playerBody();
  const u = KC.t / KILLCAM.len,
    pose = STRIKE.filter(s => s[0] <= u).pop()[1],
    e = KC.e,
    fa = Math.atan2(e.y - P.y, e.x - P.x),
    [x, y] = strikeSpot(u),
    lean = u < 0.17 ? 0.06 + u : u < 0.75 ? 0.22 : 0.22 * (1 - (u - 0.75) / 0.25); // forward into the strike
  if (near(x, y)) return null;
  KC.poses[pose] = KC.poses[pose] || voxPerson({ ...myLook(), belt: 15, cy: {} }, pose);
  return { x, y, fa, m: KC.poses[pose], oz: 0, lean: [Math.cos(fa) * lean, Math.sin(fa) * lean] };
}

// room for the camera: no wall or prop within a hand's width
const clearSpot = (x, y) => !propAt(x, y, 0.15) && ![-0.2, 0.2].some(o => solid(x + o, y) || solid(x, y + o));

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

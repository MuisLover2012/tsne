// ===== killcams: the last kill of a big fight, and now and then a stealth kill, replayed in slow motion =====
// The core only emits "kill"; this file decides when a kill earns a killcam, slows the world, and frames the shot
// with a moving camera: for a round, a sweep from your gun down the line to the target, then a slow orbit as they
// fall; for a takedown, a side-on orbit around the two of you. Bars, a cold grade and a low boom go with it.

// the numbers: how many kills make a "big" fight, how often stealth kills get one, how slow and how long
const KILLCAM = { group: 3, every: { quiet: [3, 5], loud: [4, 6] }, slow: 0.2, len: 2.1, ease: 0.2, grace: 0.7 };
const KC = {
  on: false,
  t: 0,
  e: null,
  how: "",
  ax: 0,
  ay: 0,
  side: 1,
  downs: 0,
  count: { quiet: 0, loud: 0 },
  next: { quiet: 4, loud: 5 },
  off: false,
  poses: {},
};

// which kills earn a killcam: a won struggle, the last of at least KILLCAM.group in a fight, or every few kills
// (counted apart for stealth kills and for kills in a fight, each every KILLCAM.every of them)
on("kill", d => {
  const e = d.who;
  if (KC.off || KC.on || CUT.on || MODE !== "walk" || P.down > 0 || !e || !ENEMIES.includes(e)) return;
  if (!e.wrestled && stat("killcamChance", 0) <= 0) return; // no killcams until a perk gives them
  const quiet = d.how === "takedown" || (d.how === "shot" && !HOSTILE && !e.aggro);
  if (!quiet) KC.downs++;
  const last = KC.downs >= KILLCAM.group && !ENEMIES.some(o => o !== e && !o.dead && o.aggro);
  if (e.wrestled)
    killCamStart(e, d.how, true); // won a struggle (13l): straight on into the blow
  else if (
    last ||
    killCamDue(quiet ? "quiet" : "loud") ||
    (stat("killcamChance", 0) > 0 && Math.random() < stat("killcamChance", 0))
  )
    killCamStart(e, d.how); // perks: more often
  if (last) KC.downs = KC.count.loud = 0;
});
on("reset", () => {
  killCamEnd();
  KC.poses = {}; // your look may have changed
  KC.downs = KC.count.quiet = KC.count.loud = 0;
  P.safe = 0;
});
// count a kill of this kind ("quiet" or "loud"); true every few, and then the next gap is picked at random
function killCamDue(kind) {
  if (++KC.count[kind] < KC.next[kind]) return false;
  const [a, b] = KILLCAM.every[kind];
  KC.count[kind] = 0;
  KC.next[kind] = a + ((Math.random() * (b - a + 1)) | 0);
  return true;
}

// start a killcam on e: slow the world and pick which side the camera swings round
function killCamStart(e, how, cut) {
  Object.assign(KC, {
    on: true,
    t: 0,
    cut, // cut straight in from another camera (the struggle's) instead of easing out of your eyes
    hit: false,
    sway: null,
    fit: 0,
    e,
    how,
    gx: e.x,
    gy: e.y,
    ax: P.ex,
    ay: P.ey,
    side: cut ? -GRAB.side : Math.random() < 0.5 ? -1 : 1, // after a struggle: from the struggle camera's side
  });
  slowMo(KILLCAM.len, KILLCAM.slow);
  DLIGHTS = DLIGHTS.filter(l => l.k !== "killcam");
  DLIGHTS.push((KC.light = { k: "killcam", x: e.x, y: e.y, r: 3.2, i: 1.4, lv: 0, c: [170, 200, 255] })); // a cold key light
  sfx("killcam");
  if (how === "takedown") e.kvx = e.kvy = 0; // held up for the blow (strikeLands throws them)
  if (how === "takedown") for (const [, p] of STRIKE) strikeModel(p);
  emit("killcam", { who: e, how });
}

// the killcam's camera, blended over the normal one (tk 0 to 1); called from walkCamera in place of the talk camera
function killCam(cam) {
  KC.t += FDT; // real time: the shot runs at its own pace while the world crawls
  P.safe = TIME + KILLCAM.grace; // you can't be hit while you can't see, nor for a moment after the camera is back
  P.stop = 0; // no hit-stop freeze inside a killcam: the slow motion is the pause
  const L = KILLCAM.len,
    u = KC.t / L;
  if (u >= 1) return (killCamEnd(), 0);
  if (KC.how === "takedown" && !KC.hit) {
    if (u < STRIKE_HIT) strikeHold(u);
    else strikeLands();
  }
  if (KC.how === "takedown" && u < 0.75) keepApart(KC.e, strikeBody()); // pressed together, never through (13l)
  const ez = KILLCAM.ease,
    k = u < ez && !KC.cut ? u / ez : u > 1 - ez ? (1 - u) / ez : 1,
    tk = k * k * (3 - 2 * k),
    e = KC.e,
    shot = KC.how !== "takedown",
    fall = Math.min(1, (e.dieT ?? 1) / 0.65) * 0.45, // the body topples away: circle its middle, not its feet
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
  const kick = strikeKick();
  cam.zm += (1.15 + 0.35 * kick - cam.zm) * tk;
  cam.a += Math.sin(KC.t * 61) * 0.03 * kick;
  cam.sl = (look - h) / dist + Math.sin(KC.t * 47) * 0.04 * kick; // tip down to the target
  return tk;
}

// the takedown, by killcam time (0 to 1): [time, arms, lean forward, twist of the body]. You lunge in and grab, rear
// back with the fist cocked high (a held beat), snap it down through the guard, follow through, and ease off
const STRIKE = [
  [0, "grab", 0.16, 0],
  [0.08, "windup", -0.1, -0.18],
  [0.2, "windup", -0.14, -0.22],
  [0.21, "windup~strike~0.33", 0, -0.1],
  [0.22, "windup~strike~0.67", 0.2, 0.1],
  [0.23, "strike", 0.34, 0.3],
  [0.3, "strike~follow~0.33", 0.36, 0.42],
  [0.36, "strike~follow~0.67", 0.34, 0.48],
  [0.42, "follow", 0.3, 0.45],
  [0.74, "follow~down~0.33", 0.2, 0.25],
  [0.82, "follow~down~0.67", 0.1, 0.1],
  [0.9, "down", 0, 0],
];
const STRIKE_HIT = 0.23; // when the blow lands
// the lean and twist at time u, eased between the steps
function strikeAt(u) {
  let i = 0;
  while (i < STRIKE.length - 1 && STRIKE[i + 1][0] <= u) i++;
  const a = STRIKE[i],
    b = STRIKE[i + 1] || a,
    k = b === a ? 0 : (u - a[0]) / (b[0] - a[0]);
  return { pose: a[1], lean: a[2] + (b[2] - a[2]) * k, twist: a[3] + (b[3] - a[3]) * k };
}
// where you stand in a takedown killcam: you lunge in to arm's length of the guard as you grab, then hold there
function strikeSpot(u) {
  const dx = KC.gx - P.x,
    dy = KC.gy - P.y,
    d = Math.hypot(dx, dy) || 1,
    k = Math.min(1, u / 0.08),
    go = Math.max(0, d - GRIP_REACH - 0.15) * k * (2 - k); // the guard is pulled the rest of the way
  return [P.x + (dx / d) * go, P.y + (dy / d) * go];
}
// your body in a killcam, unless the camera is at your eyes
function killBody() {
  const b = KC.how === "takedown" && PVOX ? strikeBody() : playerBody();
  return b && Math.hypot(CX - b.x, CY - b.y) >= 0.7 ? b : null; // the camera is still in (or back in) your head
}
// your body in a takedown killcam: facing the guard, through the strike
function strikeBody() {
  const u = KC.t / KILLCAM.len,
    s = strikeAt(u),
    f0 = Math.atan2(KC.gy - P.y, KC.gx - P.x),
    held = !KC.hit && KC.sway, // locked together before the blow: you sway as one
    fa = f0 + s.twist * KC.side + (held ? KC.sway.turn : 0),
    [x, y] = strikeSpot(u),
    hop = u < 0.08 ? Math.sin((u / 0.08) * Math.PI) * 0.07 : 0; // a little spring off the deck as you lunge
  const lean = held ? KC.sway.lean : [Math.cos(f0) * s.lean, Math.sin(f0) * s.lean];
  return { x, y, fa, m: strikeModel(s.pose), oz: hop, lean };
}
// your body in one of the strike's poses (built once)
const strikeModel = pose => (KC.poses[pose] = KC.poses[pose] || voxPerson({ ...myLook(), belt: 15, cy: {} }, pose));
// before the blow: the guard is locked in your grip, yanked back as you grab, then fighting it as you wind up
function strikeHold(u) {
  const e = KC.e,
    a = Math.atan2(KC.gy - P.y, KC.gx - P.x),
    me = strikeBody();
  e.dieT = 0; // still up
  e.kvx = e.kvy = 0;
  KC.sway = gripReact(e, a, KC.t, u < 0.08 ? 0.2 : 0.12, u < 0.08 ? 0.05 : 0.2);
  e.x = KC.gx;
  e.y = KC.gy;
  KC.fit = KC.fit || Math.max(...STRIKE.filter(s => s[0] < STRIKE_HIT).map(s => gripFit(strikeModel(s[1]), (e.vox || EV).idle)));
  gripPlace(e, me, Math.min(1, u / 0.08), KC.fit); // still until your arm closes round them, then locked onto you
}
// the blow lands: the guard is thrown back off their feet, a heavy hit, and the camera takes the punch
function strikeLands() {
  const e = KC.e,
    a = Math.atan2(e.y - P.y, e.x - P.x);
  KC.hit = true;
  KC.hitT = KC.t;
  const kb = e.heavy ? 2.6 : 4.5; // a heavy is harder to send flying
  e.lift = 0;
  e.fl = 0;
  e.struck = true; // knocked off their feet, not let down (13r)
  e.kvx = Math.cos(a) * kb;
  e.kvy = Math.sin(a) * kb;
  e.ddx = Math.cos(a);
  e.ddy = Math.sin(a);
  sfx("hitb");
  sfx("takedown", 0.8);
  rumble(260, 1, 0.6);
  burst(e.x, e.y, 0.9, 10, [2, 1]);
}
// the punch on the camera after the blow: a quick push in and a shake that dies away (0 before the hit)
const strikeKick = () => (KC.hit ? Math.exp(-(KC.t - KC.hitT) * 7) : 0);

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
  const fl = 28 * strikeKick(); // a white flash as the blow lands
  POST.tint = [t[0] + fl, t[1] + 3 * tk + fl, t[2] + 12 * tk + fl];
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
  () => ({ count: KC.count, next: KC.next, off: KC.off }),
  d => d && d.count && Object.assign(KC, d), // older saves kept other counters: start them fresh
);

// ===== the duel: how a ship fight is fought, blow by blow =====
// You: a roll nothing can hit you in (dodgeShip in 17c starts it, rollStep moves it), a focus that keeps the target ahead while you
// circle it (focusSteer; your own hand on the stick always wins), and a few patch kits that mend plates if you find the time (patchKitTick).
// They: every heavy pattern winds up in its own colour (windGlow), is fired, and leaves the ship open for a moment: slow, guns quiet,
// venting, taking more (openUp, openTick). So: read it, roll through it, hit back. Big ships show a bar with their name (bossHud).
const DUEL = {
  roll: { time: 0.46, speed: 46, pull: 22, safe: [0.36, 0.5], cost: [1, 0.7] }, // seconds, top speed, how fast she gets there; how long nothing hits you and share of the EN cost: without and with Quick boost
  focus: { hold: 3.2, max: 1.5, idle: 0.3, ease: 4, level: 0.7, range: 260 }, // turn per radian off, most a second, seconds your hands must rest first, how softly it takes over, how fast it levels her
  patch: { n: 3, time: 1.2, plates: 3, slow: 0.5 }, // kits a flight (a fight may set `patches`), seconds at it, plates mended, your speed meanwhile
  open: { mul: 1.4, speed: 0.35, turn: 0.4 }, // an open ship: damage it takes, its speed and turn
  boss: 300, // a ship with this much hull has a bar of its own
};
// ---- your roll ----
// a roll that way (side -1 left, 1 right; up -1, 1): begun by dodgeShip
function rollStart(side, up) {
  const d = Math.hypot(side, up) || 1;
  SH.roll = { t: 0, side: side / d, up: up / d, spin: side < 0 ? -1 : 1 };
}
// the speed the roll wants sideways and up this frame (quick off, easing out), or null when there is none
function rollStep(dt) {
  const R = SH.roll;
  if (!R) return null;
  R.t += dt * youTime();
  const u = R.t / DUEL.roll.time;
  if (u >= 1) return (SH.roll = null);
  const v = DUEL.roll.speed * (1 - u * u);
  return [R.side * v, R.up * v];
}
// how far round she has rolled, to draw her (radians): once round, eased at both ends
function rollTurn() {
  if (!SH.roll) return 0;
  const u = clamp(SH.roll.t / DUEL.roll.time, 0, 1);
  return -SH.roll.spin * Math.PI * 2 * u * u * (3 - 2 * u);
}
// a roll the way your hands point: the turn stick (or arrows) first, then the slide (or A / D); up when they rest
function rollHands() {
  const pd = PAD.ship || { mx: 0, my: 0, lx: 0, ly: 0 },
    x = pd.lx + (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0),
    y = -pd.ly + (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
  if (Math.hypot(x, y) > 0.35) return dodgeShip(x, y);
  const s = pd.mx + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0);
  dodgeShip(Math.abs(s) > 0.3 ? Math.sign(s) : 0, Math.abs(s) > 0.3 ? 0 : 1);
}
// ---- your focus ----
// focus on the target, or let go of it
function toggleFocus() {
  SH.focus = !SH.focus;
  if (SH.focus && (!SH.tgt || SH.tgt.dead)) nextTarget();
  sfx("blip", 0.2);
}
// the turn it adds this frame [yaw, pitch, roll]: toward where your rounds would meet the target. `busy`: your own hands are turning her
function focusSteer(dt, busy) {
  const F = DUEL.focus,
    e = SH.tgt;
  SH.handT = busy ? 0 : (SH.handT || 0) + dt;
  const d = e && !e.dead ? Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) : Infinity,
    on = SH.focus && d < F.range && !SH.roll && SH.handT > F.idle;
  SH.focusK = (SH.focusK || 0) + ((on ? 1 : 0) - (SH.focusK || 0)) * (1 - Math.exp(-dt * (on ? F.ease : 12)));
  if (d === Infinity || SH.focusK < 0.01) return STILL;
  const t = d / SHIP.slug,
    B = SH.B,
    a = [e.x + (e.vx - SH.vx) * t - SH.x, e.y + (e.vy - SH.vy) * t - SH.y, e.z + (e.vz - SH.vz) * t - SH.z],
    f = dot3(a, B.f),
    r = dot3(a, B.r),
    u = dot3(a, B.u),
    go = v => clamp(v * F.hold, -F.max, F.max) * SH.focusK * dt;
  return [
    go(Math.atan2(r, f)),
    go(Math.atan2(u, Math.hypot(f, r))),
    clamp(B.r[2] * 2, -1, 1) * F.level * (1 - Math.abs(B.f[2])) * SH.focusK * dt,
  ];
}
// ---- your patch kits ----
const patchesMax = () => (SF.on && SF.on.patches) ?? DUEL.patch.n;
// mend n plates: the worst breaches first
function mendPlates(n) {
  let left = n * plateHull();
  for (const s of SHIP_ST.spots.slice().sort((a, b) => b.dmg - a.dmg)) {
    const k = Math.min(left, s.dmg);
    s.dmg -= k;
    left -= k;
  }
  SHIP_ST.spots = SHIP_ST.spots.filter(s => s.dmg > 0.01);
}
// start on a patch: only with a plate gone and a kit left
function patchStart() {
  if (SH.patchT > 0 || SF.dead > 0) return;
  if (!(SH.patches > 0) || !SHIP_ST.spots.length) return sfx("empty", 0.4);
  SH.patchT = DUEL.patch.time;
  sfx("hiss", 0.5);
}
// a patch under way: a hit or a roll stops it (the kit is kept); at the end the plates are back
function patchKitTick(dt) {
  if (!(SH.patchT > 0)) return;
  if (SH.roll || SH.hitT > TIME - dt * 2) return void (SH.patchT = 0);
  if (Math.random() < dt * 30) sparkAt(SH.x, SH.y, SH.z, 2, 27, 2, 0.4, [SH.vx, SH.vy, SH.vz]);
  if ((SH.patchT -= dt) > 0) return;
  SH.patchT = 0;
  SH.patches--;
  mendPlates(DUEL.patch.plates);
  sfx("clank", 0.7);
}
// ---- their openings ----
// a heavy attack is over: the ship is open for `t` seconds
function openUp(e, t) {
  e.openT = Math.max(e.openT || 0, t);
}
// an open ship: it vents, and its guns wait; true while it lasts
function openTick(e, dt) {
  if (!(e.openT > 0)) return false;
  e.openT -= dt;
  if (Math.random() < dt * 24) sparkAt(e.x - e.B.f[0], e.y - e.B.f[1], e.z - e.B.f[2], 2, 20, 3, 0.4, [e.vx, e.vy, e.vz]);
  return true;
}
// a wind-up you can read from far off: its muzzle glows in the pattern's colour, bigger and faster until it lets go
function windGlow(halos, e) {
  const r = e.gunRun;
  if (!r || !(r.charge > 0)) return;
  const g = e.guns[r.i],
    k = 1 - r.charge / r.wind,
    q = evaProj(...gunMuzzle(e, g));
  if (!q) return;
  halos.push({
    x: q[0],
    y: q[1],
    z: 0,
    r: clamp((40 + 170 * k) / q[2], 2, 16) * RS,
    i: 0.5 + k * 0.9 + 0.25 * Math.sin(TIME * (14 + 30 * k)),
    c: patternColour(g),
  });
}
// ---- the big ones' bar ----
function bossHud() {
  const e = SF.foes.reduce((m, f) => (!f.dead && !(f.wait > 0) && f.max >= DUEL.boss && (!m || f.max > m.max) ? f : m), null),
    show = e && MODE === "ship" && SF.dead <= 0 && !SF.snare && !SF.on.shed;
  put(
    "shipBoss",
    show
      ? `<b>${e.name}</b><span class="bt"><i style="width:${((e.hull / e.max) * 100).toFixed(1)}%"></i></span><span class="st"><i style="width:${((e.stagT > 0 ? 1 : stagShare(e)) * 100).toFixed(0)}%"></i></span>`
      : "",
    1,
  );
}
on("built", () => put("shipBoss", "", 1));

// ===== the loss: the runner crippled, not gone =====
// When a fight says she is lost (event "shiplost", held by a story), she is not blown apart: the drive sputters out (the
// glow dies, a cough, the stick goes dead), she turns over slowly with sparks and smoke, a klaxon sounds, the HUD panels
// flicker, the raiders break off, and their big hull's lamps come on and its guns flash once more. Then a quick fade to
// black and `done` runs once (the ambush's inside-the-runner scene, 18z). The times and words are the fight's own data
// (AMBUSH_DATA.flight.crippled); the numbers for the look are in CRIP.
const CRIP = {
  spin: [0.9, 0.3, -0.22], // how fast she turns over: roll, yaw, pitch (radians a second, eased in)
  sputter: [0.12, 0.34, 0.5, 0.78], // when the drive coughs; after the last it is dead
  smoke: 26, // puffs of smoke a second
  sparks: 9, // showers of sparks a second
  klaxon: 0.7, // seconds between klaxon blasts
  flicker: 0.5, // how hard the HUD flickers (0 none, 1 off and on)
  away: 46, // the raiders' speed as they break off
  clear: 0.5, // after the hand-over the black clears over this many seconds
};
const CR = { on: null, t: 0, glow: 1, gun: 0, after: 0, fired: 0, klaxT: 0 }; // CR.on: the data of this beat; after: the black clearing
// the beat starts: `d` is its data (dur, fade, lamps in s, guns: [[x, y, z]] on the big hull, say), `done` runs once at the black
function crippleStart(d, done) {
  Object.assign(CR, { on: d, t: 0, glow: 1, gun: 0, fired: 0, klaxT: 0, done });
  SF.cripple = CR;
  if (!BRG.on) SH.view = "chase"; // you watch her go from outside (at the helm of a ship you walk you stay in the view you had: the bridge goes red round you, 17p)
  SH.thr = 0;
  SH.boost = false;
  SH.spin = [0, 0, 0];
  SH.tgt = null;
  SH.lock = 0;
  for (const e of SF.foes) e.lockOn = 0;
  if (d.say) toast(d.say, 3);
  sfx("alert", 0.6);
}
// one frame of her dying: no stick, she coasts and turns over, the raiders go, the big hull lights up
function crippleTick(dt) {
  const d = CR.on;
  CR.t += dt;
  const t = CR.t,
    k = Math.min(1, t / 1.5),
    B = SH.B,
    spin = CRIP.spin.map(v => v * k);
  // the drive: it coughs, then dies
  const last = CRIP.sputter[CRIP.sputter.length - 1];
  CR.glow = t > last ? 0 : CRIP.sputter.some((s, i) => t > s && t < s + 0.1 + (i % 2) * 0.05) ? 0.1 : 0.8 - (t / last) * 0.5;
  SH.thr = CR.glow > 0.3 ? 0.4 : 0;
  if (CR.fired < CRIP.sputter.length && t >= CRIP.sputter[CR.fired]) sfx("thrust", 0.35 - 0.06 * ++CR.fired); // each cough
  // she turns over and drifts on, slowing a little
  B.f = rot3(B.f, B.u, spin[1] * dt);
  B.f = rot3(B.f, B.r, spin[2] * dt);
  B.u = rot3(B.u, B.r, spin[2] * dt);
  B.u = rot3(B.u, B.f, spin[0] * dt);
  squareUp(B);
  const slow = Math.exp(-0.12 * dt);
  SH.vx *= slow;
  SH.vy *= slow;
  SH.vz *= slow;
  SH.x += SH.vx * dt;
  SH.y += SH.vy * dt;
  SH.z += SH.vz * dt;
  SH.bank = 0;
  engineTrail(dt); // what is left of the plume (17c)
  // sparks off her plates, smoke trailing, the klaxon
  const at = () =>
    toWorld([SH.x, SH.y, SH.z], B, [(Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, (Math.random() - 0.3) * 1.4]);
  for (let i = 0; i < CRIP.sparks * dt + Math.random(); i++) {
    const p = at();
    sparkAt(p[0], p[1], p[2], 5, 19, 4, 0.5, [SH.vx, SH.vy, SH.vz]);
  }
  for (let i = 0; i < CRIP.smoke * dt + Math.random(); i++) {
    const p = at();
    fxEmit("vent", p[0], p[1], p[2], SH.vx * 0.9, SH.vy * 0.9, SH.vz * 0.9, 0.5, 0.9);
  }
  if ((CR.klaxT -= dt) <= 0) ((CR.klaxT = CRIP.klaxon), sfx("alert", 0.45));
  // the raiders break off: they turn away and run
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0) continue;
    const away = norm3([e.x - SH.x, e.y - SH.y, e.z - SH.z]);
    turnToward(e.B, away, 1.6 * dt);
    const sp = Math.min(CRIP.away, Math.hypot(e.vx, e.vy, e.vz) + 30 * dt);
    [e.vx, e.vy, e.vz] = e.B.f.map(v => v * sp);
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.z += e.vz * dt;
    shipPlume(e, e.M, [e.x, e.y, e.z], e.B, [e.vx, e.vy, e.vz], 0.9, dt);
  }
  // the big hull: its lamps come on, its guns flash once more
  SF.lamps = clamp((t - d.lamps) / 0.8, 0, 1);
  if (CR.gun < d.guns.length && t >= d.lamps + 0.4 + CR.gun * 0.25) {
    const g = d.guns[CR.gun++];
    shipBoom(g[0], g[1], g[2], [0, 0, 0], 2.5);
  }
  updSlugs(dt);
  seekerTick(dt);
  wreckTick(dt);
  for (const b of SF.booms) b.l -= dt;
  SF.booms = SF.booms.filter(b => b.l > 0);
  // the HUD flickers and fails as she goes; at the end the black comes quickly
  flightHud(Math.hypot(SH.vx, SH.vy, SH.vz), 0);
  const fl = t > d.dur - 0.3 ? 0 : Math.random() < CRIP.flicker * Math.min(1, t / 1) ? 0.15 : 1;
  for (const id of ["hud", "ammo"]) $(id).style.opacity = fl;
  const black = clamp((t - d.dur) / d.fade, 0, 1);
  crippleBlack(black);
  if (black >= 1) crippleEnd();
}
// the black over the picture (the cutscene layer's fade, 18m)
function crippleBlack(k) {
  const f = $("cutFade").style;
  f.display = k > 0.001 ? "block" : "none";
  f.opacity = k.toFixed(3);
  f.background = "#000";
}
// she is done: the flight is over (not a wreck: no tow home), what follows is the fight's `done`, then the black clears
function crippleEnd() {
  const done = CR.done;
  SF.cripple = null;
  CR.on = null;
  CR.after = CRIP.clear;
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
  done && done();
}
// after the hand-over the black clears (the flight's own frames have stopped by then)
on("tick", d => {
  if (CR.after <= 0) return;
  CR.after -= d.dt;
  crippleBlack(Math.max(0, CR.after / CRIP.clear));
});
// a reset of the room ends the beat (and puts the HUD and the black back)
on("reset", () => {
  if (!CR.on) return;
  SF.cripple = CR.on = null;
  crippleBlack(0);
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
});

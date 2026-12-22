// ===== the duel: how a ship fight is fought, blow by blow =====
// You: a roll nothing can hit you in and a lock on your target (17u), and a few patch kits that mend plates if you find the time (patchKitTick).
// They: every heavy pattern winds up in its own colour (windGlow), is fired, and leaves the ship open for a moment: slow, guns quiet,
// venting, taking more (openUp, openTick). So: read it, roll through it, hit back. Big ships show a bar with their name (bossHud).
const DUEL = {
  patch: { n: 3, time: 1.2, plates: 3, slow: 0.5 }, // kits a flight (a fight may set `patches`), seconds at it, plates mended, your speed meanwhile
  open: { mul: 1.4, speed: 0.35, turn: 0.4 }, // an open ship: damage it takes, its speed and turn
  boss: 1000, // a ship with this much hull has a bar of its own
};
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

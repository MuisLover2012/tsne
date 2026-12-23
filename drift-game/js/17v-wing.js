// ===== how enemy ships fly: by your rules =====
// They turn on you as fast as you turn on them, move any way while their nose stays on you, and roll out of your fire, untouchable for
// most of it, then can't roll again for a while: that is when to hit them. Each keeps the distance of its job in the wing (WING.hold;
// jobs in 13o) and circles there, changing its way every second or two. They like to be where you can see them: one behind you comes
// round (only a flanker hangs at your side). Winding up a heavy attack slows them, and spent they are open (17t). A ship a story sends
// off (e.mode "break", e.away) runs that way for e.modeT seconds. Numbers in WING; a type's own speed and turn multiply them.
const WING = {
  speed: 27, // circling
  run: 50, // catching up with you, or sent off
  far: 80, // further than this it runs you down
  go: 4.5, // how fast its speed gets to where it wants (a second)
  turn: [6, 3], // its nose onto you: per radian off, and most a second
  hold: { push: 30, flank: 38, hang: 80 }, // how far off it keeps
  orbit: [1, 1.5], // seconds it circles one way: at least, and up to this much more
  apart: 15, // they keep this far from each other
  view: { push: 0.8, flank: 1.35, hang: 0.7 }, // further round than this from the middle of your view (radians), it comes back round
  wind: 0.4, // its speed while a heavy attack winds up or runs
  roll: { time: 0.42, speed: 46, safe: 0.32, cd: [2.4, 1.8], see: 0.42, near: 4 }, // its roll: seconds, speed, how long nothing hits it, wait after it (up to so much more); it sees a round this long before it hits, this close
};
// one frame of an enemy ship: where it goes, its nose, its roll, its guns
function cutterTick(e, dt) {
  const to = [SH.x - e.x, SH.y - e.y, SH.z - e.z],
    d = Math.hypot(...to) || 1,
    toU = to.map(v => v / d);
  e.flash -= dt;
  e.modeT -= dt;
  e.evT = Math.max(0, (e.evT || 0) - dt);
  if (!e.srole) wingRoles(SF.foes); // (13o)
  // staggered (17i): it drifts, tumbling, no steering, no guns
  if (e.stagT > 0) {
    e.gunRun = null; // what it was winding up is broken off
    e.openT = 0;
    for (const k of ["vx", "vy", "vz"]) e[k] *= Math.exp(-dt * 0.9);
    wingMove(e, dt);
    e.B = spunBasis(e.B, e.B.f, dt * 1.6);
    return;
  }
  if (e.mode === "break" && e.modeT <= 0) e.mode = "attack";
  const open = openTick(e, dt), // spent after a heavy attack (17t)
    away = e.mode === "break",
    far = d > WING.far + (e.srole === "hang" ? 40 : 0),
    wish = steerClear(e, away ? e.away : wingWish(e, toU, d, dt)), // (17h)
    pace = (away || far ? WING.run : WING.speed) * (e.speedK || 1) * (open ? DUEL.open.speed : e.gunRun ? WING.wind : 1),
    roll = wingRoll(e, dt, open),
    k = 1 - Math.exp(-dt * (roll ? 20 : WING.go));
  for (const [i, v] of ["vx", "vy", "vz"].entries()) e[v] += ((roll ? roll[i] : wish[i] * pace) - e[v]) * k;
  wingMove(e, dt);
  // its nose: on where you will be, or the way it runs
  const sp = SHIP.bolt,
    lead = norm3([to[0] + (SH.vx * d * 0.7) / sp, to[1] + (SH.vy * d * 0.7) / sp, to[2] + (SH.vz * d * 0.7) / sp]),
    nose = away ? wish : lead,
    off = Math.acos(clamp(dot3(e.B.f, nose), -1, 1)),
    turn = (e.turnK || 1) * (open ? DUEL.open.turn : 1);
  turnToward(e.B, nose, Math.min(WING.turn[1] * turn * dt, off * (1 - Math.exp(-dt * WING.turn[0] * turn))));
  e.B.u = rot3(e.B.u, e.B.f, -clamp(e.B.r[2] * 2, -1, 1) * (1 - Math.abs(e.B.f[2])) * dt * 2); // level again
  squareUp(e.B);
  e.bank =
    (e.bank || 0) + (clamp(-dot3([e.vx, e.vy, e.vz], e.B.r) / 27, -1.2, 1.2) * 0.6 - (e.bank || 0)) * (1 - Math.exp(-dt * 7));
  gunsTick(e, dt, d, offNose(posOf(e), e.B, posOf(SH)).off); // its guns, by its type (17k)
  // your seeker close behind it: chaff, while it has some
  if (
    e.chaff > 0 &&
    Math.random() < dt * 3 * e.skill &&
    SF.seekers.some(s => s.tgt === e && Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) < 45)
  )
    dropChaff(e, false);
  // smoke from a hurt hull, fire from a dying one
  e.smokeT -= dt;
  if (e.hull < e.max * 0.5 && e.smokeT <= 0) {
    e.smokeT = e.hull < e.max * 0.25 ? 0.03 : 0.08;
    const kind = e.hull < e.max * 0.25 ? sparkKind(19) : "vent";
    fxEmit(kind, e.x - e.B.f[0] * 2, e.y - e.B.f[1] * 2, e.z - e.B.f[2] * 2, e.vx * 0.6, e.vy * 0.6, e.vz * 0.6, 1.2);
  }
}
// move a ship a frame on
function wingMove(e, dt) {
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
}
// where it wants to go (at most 1 long): to its distance, round you, back into your view, clear of the others. toU: the way to you, d how far
function wingWish(e, toU, d, dt) {
  const hold = WING.hold[e.srole] || WING.hold.push,
    A = SH.A || SH.B,
    into = clamp((d - hold) / 10, -1, 1),
    cross = v => v.map((q, i) => q - toU[i] * dot3(v, toU)); // the part of a way that goes round you
  if ((e.orbT = (e.orbT || 0) - dt) <= 0 || !e.orb) {
    e.orbT = WING.orbit[0] + Math.random() * WING.orbit[1];
    const s = Math.random() < 0.5 ? -1 : 1; // sideways in your view, with some up or down
    e.orb = A.r.map((v, i) => v * s + A.u[i] * (Math.random() - 0.5) * 1.4);
  }
  const off = Math.acos(clamp(-dot3(toU, A.f), -1, 1)),
    back = off > WING.view[e.srole || "push"];
  let round = cross(back ? A.f : e.orb);
  if (Math.hypot(...round) < 0.05) round = cross(A.r); // right behind you: either way round
  round = norm3(round);
  const w = [0, 1, 2].map(i => toU[i] * into + round[i] * (back ? 1.2 : 1 - Math.abs(into) * 0.6));
  for (const o of SF.foes) {
    if (o === e || o.dead || o.wait > 0) continue;
    const g = [e.x - o.x, e.y - o.y, e.z - o.z],
      n = Math.hypot(...g) || 1;
    if (n < WING.apart) for (let i = 0; i < 3; i++) w[i] += (g[i] / n) * (1 - n / WING.apart) * 1.5;
  }
  const l = Math.hypot(...w);
  return l > 1 ? w.map(v => v / l) : w;
}
// its roll: begun when it sees one of your rounds coming (the better ones oftener, a heavy one oftener still), if it isn't busy or open.
// Returns the speed it wants this frame, or null
function wingRoll(e, dt, open) {
  const K = WING.roll;
  e.rollCd = (e.rollCd ?? 1) - dt;
  if (!e.roll && e.rollCd <= 0 && !open && !e.gunRun) {
    for (const s of SLUGS) {
      if (!s.mine) continue;
      const r = [e.x - s.x, e.y - s.y, e.z - s.z],
        v = [s.vx - e.vx, s.vy - e.vy, s.vz - e.vz],
        t = dot3(r, v) / dot3(v, v);
      if (t < 0 || t > K.see || Math.hypot(...r.map((q, i) => q - v[i] * t)) > K.near) continue;
      if (Math.random() > e.skill * (s.heavy ? 0.9 : 0.6)) {
        e.rollCd = 0.5; // too slow this time
        break;
      }
      const side = Math.random() < 0.5 ? -1 : 1,
        lift = (Math.random() - 0.5) * 0.8;
      e.roll = { t: 0, spin: side, way: norm3(e.B.r.map((q, i) => q * side + e.B.u[i] * lift)) };
      e.evT = K.safe;
      e.rollCd = K.cd[0] + Math.random() * K.cd[1];
      fxBurst("coldgas", e.x, e.y, e.z, 8, 6, 0.4, { base: [e.vx, e.vy, e.vz], dir: e.roll.way.map(q => -q), spread: 0.5 });
      if (Math.hypot(...[e.x - SH.x, e.y - SH.y, e.z - SH.z]) < 90) sfx("dash", 0.35);
      break;
    }
  }
  if (!e.roll) return null;
  e.roll.t += dt;
  const u = e.roll.t / K.time;
  if (u >= 1) return (e.roll = null);
  return e.roll.way.map(q => q * K.speed * (1 - u * u * 0.8));
}
// an enemy ship as drawn: banked into its slide, rolling, knocked about by hits (17w)
function wingBasis(e) {
  const a = (e.bank || 0) + rollTurn(e.roll, WING.roll.time),
    B = { f: e.B.f, u: rot3(e.B.u, e.B.f, a), r: rot3(e.B.r, e.B.f, a) };
  return knocked(B, e);
}

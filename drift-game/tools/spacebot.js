// The players for tools/spacefight.js and tools/spaceclip.js: functions that run inside the game's page (sent over as text),
// called once a frame with the seconds since the fight began. Each steers by the same sticks and keys a person would use.
// botFlight: locks on, flies straight at the target and holds the trigger. botWeave: locks on, keeps its distance and slides where the
// bolts are not, rolls when nowhere is clear, and hits an open ship with the breaker.
// botEva: an average hand: reacts after 0.6 s, turns at 1.2 rad/s a little unsteadily, shoots when close to the line.
function botFlight(tt, state) {
  PAD.ship = { mx: 0, my: -1, lx: 0, ly: 0 };
  if (!SH.focus) toggleFocus();
  const e = lockedOn();
  keys.KeyJ = !!e && dot3(norm3([e.x - SH.x, e.y - SH.y, e.z - SH.z]), SH.A.f) > 0.95;
}
// a player who weaves (state keeps its choices between frames). How well this lasts against botFlight says if moving pays
function botWeave(tt, state) {
  botFlight(tt, state);
  const e = SH.tgt,
    d = e ? Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) : 40,
    A = SH.A || SH.B,
    top = SHIP.cruise,
    room = (x, y) => {
      let best = 9;
      const go = [0, 1, 2].map(k => (A.r[k] * x + A.u[k] * y) * top - [SH.vx, SH.vy, SH.vz][k]);
      for (const s of SLUGS) {
        if (s.mine) continue;
        const p = [s.x - SH.x, s.y - SH.y, s.z - SH.z];
        if (Math.hypot(...p) > 70) continue;
        for (let t = 0.05; t < 1; t += 0.1) {
          const late = Math.max(0, t - 0.14), // she takes this long to get going
            q = p.map((v, k) => v + ([s.vx, s.vy, s.vz][k] - [SH.vx, SH.vy, SH.vz][k]) * t - go[k] * late);
          best = Math.min(best, Math.hypot(...q) + t);
        }
      }
      return best;
    };
  if ((state.think = (state.think || 0) - 1) <= 0) {
    state.think = 9; // 0.15 s between choices, as a person's hands
    const ways = [];
    for (const x of [-1, 0, 1])
      for (const y of [-1, 0, 1])
        ways.push([[x, y], room(x, y) + (state.way && x === state.way[0] && y === state.way[1] ? 0.4 : 0) + (x || y ? 0.3 : 0)]);
    ways.sort((a, b) => b[1] - a[1]);
    state.way = ways[0][0];
    if (ways[0][1] < SHIP.core + 0.6) dodgeShip(state.way[0] || 1, state.way[1]);
  }
  PAD.ship = { mx: state.way[0], my: clamp((30 - d) / 10, -1, 1), lx: 0, ly: -state.way[1] };
  const open = e && (e.openT > 0.4 || e.stagT > 0.4);
  rDown = !!open && !rDown && SH.brkCd <= 0; // a press, not a hold
  // hurt, and the target is open or nothing is near: a patch
  if (platesLeft() <= shipPlates() - DUEL.patch.plates && !(SH.patchT > 0) && room(0, 0) > 6) patchStart();
}
function botEva(tt) {
  keys.KeyJ = false;
  rDown = false;
  const live = EF.foes.filter(e => !e.dead),
    dist = e => Math.hypot(e.x - ES.x, e.y - ES.y, e.z - ES.z);
  live.sort((p, q) => dist(p) - dist(q));
  const e = live[0];
  if (!e || tt < 0.6) return;
  const ey = angDiff(ES.yaw, Math.atan2(e.y - ES.y, e.x - ES.x)),
    ep = Math.atan2(e.z + 0.2 - ES.z, Math.hypot(e.x - ES.x, e.y - ES.y)) - ES.pitch;
  ES.yaw += clamp(ey + Math.sin(tt * 3.1) * 0.03, -1.2 / 60, 1.2 / 60);
  ES.pitch += clamp(ep + Math.sin(tt * 2.3 + 1) * 0.03, -1.2 / 60, 1.2 / 60);
  rDown = true;
  keys.KeyJ = Math.abs(ey) < 0.04 && Math.abs(ep) < 0.04;
}

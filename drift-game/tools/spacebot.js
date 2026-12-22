// The players for tools/spacefight.js and tools/spaceclip.js: functions that run inside the game's page (sent over as text),
// called once a frame with the seconds since the fight began. Each steers by the same sticks and keys a person would use.
// botFlight: aims the runner's nose at the nearest raider, fires when it is on the line, weaves, dodges a bolt coming in.
// botEva: an average hand: reacts after 0.6 s, turns at 1.2 rad/s a little unsteadily, shoots when close to the line.
function botFlight(tt, state) {
  keys.KeyW = true;
  keys.KeyJ = false;
  PAD.ship = { mx: Math.sin(tt * 2.2), my: 0, lx: 0, ly: 0 }; // a player weaves
  state.dodgeCd = (state.dodgeCd ?? 0) - 1 / 60;
  const live = SF.foes.filter(e => !e.dead && !(e.wait > 0)),
    dist = e => Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z);
  live.sort((p, q) => dist(p) - dist(q));
  const e = live[0];
  if (e) {
    const t = dist(e) / SHIP.slug, // a round takes this long: aim where it will be
      d = norm3([e.x + (e.vx - SH.vx) * t - SH.x, e.y + (e.vy - SH.vy) * t - SH.y, e.z + (e.vz - SH.vz) * t - SH.z]),
      B = SH.B;
    PAD.ship.lx = clamp(dot3(d, B.r) * 5, -1, 1);
    PAD.ship.ly = clamp(-dot3(d, B.u) * 5, -1, 1);
    keys.KeyJ = dot3(d, B.f) > 0.995;
  }
  if (state.dodgeCd > 0) return;
  for (const s of SLUGS) {
    if (s.mine) continue;
    const rx = s.x - SH.x,
      ry = s.y - SH.y,
      rz = s.z - SH.z;
    if (Math.hypot(rx, ry, rz) < 90 && rx * s.vx + ry * s.vy + rz * s.vz < 0) {
      dodgeShip(Math.random() < 0.5 ? -1 : 1);
      state.dodgeCd = 1.2;
      return;
    }
  }
}
// a player who weaves: aims like botFlight, and slides whichever way (left, right, or not at all) keeps furthest from the bolts
// that arrive within a second or so; boosts out when no way is clear. How well this lasts against botFlight says if moving pays
function botWeave(tt, state) {
  state.dodgeCd = 1; // (no blind dodges)
  botFlight(tt, state);
  const r = SH.B.r,
    room = side => {
      let best = 9;
      for (const s of SLUGS) {
        if (s.mine) continue;
        const p = [s.x - SH.x, s.y - SH.y, s.z - SH.z];
        if (Math.hypot(...p) > 90) continue;
        for (let t = 0.1; t < 1.1; t += 0.1) {
          const go = side * SHIP.slide[0] * Math.max(0, t - 0.12),
            q = [0, 1, 2].map(
              k =>
                p[k] + ([s.vx, s.vy, s.vz][k] - [SH.vx, SH.vy, SH.vz][k]) * t - r[k] * (go - dot3([SH.vx, SH.vy, SH.vz], r) * t),
            );
          best = Math.min(best, Math.hypot(...q) + t);
        }
      }
      return best;
    };
  if ((state.think = (state.think || 0) - 1) <= 0) {
    state.think = 6; // a tenth of a second between choices
    const ways = [-1, 0, 1].map(w => [w, room(w) + (w === state.way ? 0.4 : 0)]).sort((a, b) => b[1] - a[1]);
    state.way = ways[0][0];
    if (ways[0][1] < SHIP.core + 0.4) dodgeShip(state.way || 1);
  }
  PAD.ship.mx = state.way;
  // hurt, and the target is open or far: a patch
  if (platesLeft() <= shipPlates() - DUEL.patch.plates && SH.tgt && (SH.tgt.openT > 0 || SH.tgt.stagT > 0 || room(0) > 6))
    patchStart();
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

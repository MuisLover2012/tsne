// ===== stealth: what hides you. So far: steam. A cloud over a burst pipe, thick enough that nobody sees through it =====
// A place gives `steams: [{ at: [x, y, z], r }]`: a cloud r metres wide and 2.2 m high
const STEAM = { puffs: [], n: 34, high: 2.2 };
// the clouds' lumps: each a ball of a few pale boxes, built once and grown by its matrix
function steamReady(P) {
  STEAM.puffs.length = 0;
  for (const s of P.steams || [])
    for (let i = 0; i < STEAM.n; i++) {
      const m = new Mover("steam", P.rooms[0], s.at),
        o = { kind: "cloth", solid: false, noShadow: true, rim: 0, wear: 0 };
      // four small balls that hang together loosely
      for (let k = 0; k < 4; k++) {
        const x = (hash(i * 3.7 + k) - 0.5) * 2.4 * !!k,
          y = (hash(i * 5.1 + k * 2) - 0.5) * 1.8 * !!k,
          z = (hash(i * 7.9 + k * 3) - 0.5) * 2.4 * !!k,
          r = k ? 0.3 + 0.35 * hash(i + k * 9) : 0.75,
          c = [0.74, 0.74, 0.78].map(v => v * (0.8 + 0.2 * hash(i * 2.3 + k)));
        o.round = [x, y - 0.4, z, x, y - 0.4, z]; // (lit from above and all round: soft, not like a stone)
        for (const [a, b, d] of [[1, 0.6, 0.6], [0.6, 1, 0.6], [0.6, 0.6, 1], [0.83, 0.83, 0.42], [0.42, 0.83, 0.83], [0.83, 0.42, 0.83]]) m.box(x - a * r, y - b * r, z - d * r, x + a * r, y + b * r, z + d * r, c, o); // prettier-ignore
      }
      Object.assign(m, { fx: true, mat: matMove(...s.at) });
      P.movers.push(m);
      STEAM.puffs.push({ m, s, i, t: hash(i * 7.7), n: i });
    }
}
function steamTick(dt) {
  for (const q of STEAM.puffs) {
    q.t += dt * 0.3;
    if (q.t > 1) ((q.t -= 1), (q.n += STEAM.n));
    const s = q.s,
      a = hash(q.n * 1.3) * 6.283 + q.t * 0.9,
      out = s.r * (0.2 + 0.72 * hash(q.n * 3.1)) * Math.sqrt(q.t),
      k = (0.07 + 0.17 * Math.sqrt(q.t) * (0.6 + 0.6 * hash(q.n * 5.9))) * smooth(clamp((1 - q.t) * 3.5, 0, 1)) * smooth(clamp(q.t * 9, 0, 1)),
      M = q.m.mat,
      c = Math.cos(a) * k,
      g = Math.sin(a) * k;
    M[0] = c;
    M[2] = g;
    M[5] = k * 0.85;
    M[8] = -g;
    M[10] = c;
    M[12] = q.m.at[0] = s.at[0] + Math.cos(a) * out;
    M[13] = q.m.at[1] = s.at[1] + 0.05 + q.t * (STEAM.high - 0.25) * (0.7 + 0.4 * hash(q.n * 9.1));
    M[14] = q.m.at[2] = s.at[2] + Math.sin(a) * out;
    q.m.hidden = k < 0.02;
  }
}
// is there a cloud between (x, z) and you, more than a step thick? (standing in one yourself counts, if they are not right by you)
function bodyHidden(x, z) {
  const L = PLACE.steams;
  if (!L || !L.length) return false;
  const dx = BODY.x - x,
    dz = BODY.z - z,
    d = len2(dx, dz) || 1e-3;
  if (d < 1.3) return false;
  for (const s of L) {
    const t = ((s.at[0] - x) * dx + (s.at[2] - z) * dz) / d,
      off = len2(s.at[0] - x - (dx / d) * t, s.at[2] - z - (dz / d) * t),
      r = s.r * 0.85;
    if (off >= r) continue;
    const h = Math.sqrt(r * r - off * off);
    if (Math.min(d, t + h) - Math.max(0, t - h) > 0.7) return true;
  }
  return false;
}

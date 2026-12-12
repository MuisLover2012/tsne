// Shared by poses.js and smoke.js: runs inside the game's page (they are sent over as text).
// How your third-person body sits in the world this moment: lattice points inside a wall (inWall) or under the deck
// (under, deepest: sink), how deep the worst one is in the wall (deep), and on a wall the gap left between the body
// and the wall's face (gap: near zero means the feet or hands really touch it).
function clipOf() {
  const b = playerBody();
  if (!b) return null;
  const m = b.m,
    { ax, ay, az, o } = voxAxes(m, b.x, b.y, b.fa, b.oz, b.lean),
    UL = m.used || usedOf(m),
    LX1 = m.X + 1,
    LY1 = m.Y + 1,
    w = P.wall;
  let inWall = 0,
    deep = 0,
    gap = 9,
    sink = 0,
    under = 0;
  for (const i of UL) {
    const x = i % LX1,
      rr = (i / LX1) | 0,
      y = rr % LY1,
      z = (rr / LY1) | 0,
      wx = o[0] + ax[0] * x + ay[0] * y + az[0] * z,
      wy = o[1] + ax[1] * x + ay[1] * y + az[1] * z,
      wz = o[2] + ax[2] * x + ay[2] * y + az[2] * z;
    if (wz < -0.004) under++;
    sink = Math.max(sink, -wz);
    if (solid(wx, wy)) inWall++;
    if (w) {
      // signed distance to the wall's face along its way out
      let d = 0;
      const px = wx,
        py = wy;
      if (solid(px, py)) {
        while (d > -0.5 && solid(px + w.nx * -d, py + w.ny * -d)) d -= 0.005;
      } else while (d < 0.6 && !solid(px - w.nx * (d + 0.005), py - w.ny * (d + 0.005))) d += 0.005;
      if (d < gap) gap = d;
      if (-d > deep) deep = -d;
    }
  }
  return {
    inWall,
    under,
    sink: +sink.toFixed(3),
    deep: +deep.toFixed(3),
    gap: +gap.toFixed(3),
    pose: P.wall ? P.wall.kind : "",
  };
}
// How far a body you hold (carried over your shoulders, a human shield) sits inside your own this moment: the number
// of its voxels that share a 1.6 cm cell with one of yours (a few is a hand on them; hundreds is a body through yours)
function heldOverlap(e) {
  const me = GRAB.on ? struggleBody() : playerBody();
  if (!me || !e) return null;
  const q = 0.016,
    A = bodyPoints(me),
    B = bodyPoints(enemyBody(e)),
    cells = new Set(),
    key = (x, y, z) => (Math.round(x / q) + 2048) * 16777216 + (Math.round(y / q) + 2048) * 4096 + Math.round(z / q) + 64;
  for (let i = 0; i < A.length; i += 3) cells.add(key(A[i], A[i + 1], A[i + 2]));
  let n = 0;
  for (let i = 0; i < B.length; i += 3) if (cells.has(key(B[i], B[i + 1], B[i + 2]))) n++;
  return n;
}
// How far each of your hands is from the body you hold (or from anything else: pts, a flat list of x, y, z), in
// metres from the hand's surface: about 0 is a real grip, more is a hand hovering in the air. [left, right]
function handGaps(e, pts) {
  const me = GRAB.on ? struggleBody() : playerBody();
  if (!me || !me.m.limbs) return null;
  const B = pts || bodyPoints(enemyBody(e)),
    U = me.m.limbs.U;
  return me.m.limbs.arms.map(a => {
    const h = planPoint(me, [a[2][0] - 11.5, a[2][1] - 11, a[2][2] - U]);
    let d = 9;
    for (let i = 0; i < B.length; i += 3) d = Math.min(d, Math.hypot(B[i] - h[0], B[i + 1] - h[1], B[i + 2] - h[2]));
    return +Math.max(0, d - 0.028).toFixed(3); // less the hand's own size and half a voxel of theirs
  });
}
module.exports = { clipOf, heldOverlap, handGaps };

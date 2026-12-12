// Shared by poses.js and smoke.js: runs inside the game's page (it is sent over as text).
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
module.exports = { clipOf };

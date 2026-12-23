// ===== flames: fire as tongues, not glowing balls (particles stay for its sparks, embers and smoke: 05c-fx) =====
// Whoever keeps a fire going calls fireAt every frame; all of them are drawn together over the finished frame, behind whatever stands nearer. A fire
// is a foot and a tip in the world (x, y, height over the level's lowest floor): it stands up from the deck, or blows out of a pipe. Its look is worked out cell by cell (1/20 of a cell, like the
// voxels round it): tongues that lick up and tear off, yellow round a dark core at the foot, orange, thin and red where they go out.
const FLAMES = { list: [], at: 0, cell: 1 / 20, far: 60, rate: 14 };
// a fire this frame: its foot and its tip, how wide it is at the foot, a number of its own; k: how strong (0 to 1)
function fireAt(foot, tip, wide, seed = 0, k = 1) {
  if (FLAMES.at !== TIME) ((FLAMES.at = TIME), (FLAMES.list.length = 0));
  if (k > 0.03) FLAMES.list.push({ foot, tip, wide, seed, k });
}
// how hot the fire is at u (across it, -1 to 1 at the foot) and v (0 at the foot, 1 at the tip); under 0 there is nothing there
function flameHeat(u, v, seed, t) {
  const sway = u + Math.sin(v * 5 - t * 6.5 + seed) * 0.16 * v,
    lick = 0.42 + 0.58 * vnz(sway * 2.3 + seed * 3.7, t * 1.7, 211), // how high this tongue stands now
    tear = vnz(sway * 3.4 + seed, v * 4.2 - t * 4.6, 212) - 0.5, // torn by the air that rushes up through it
    side = 1 - Math.abs(sway) * (0.86 + v * 0.7);
  return Math.min(side * 1.7, 1.12 * (1 - v / Math.max(0.05, lick * (1.12 - sway * sway * 0.6)))) + tear * (0.5 + v * 0.7);
}
// you stand in one (no nearer than r to its foot): it burns you, `every` seconds
function fireBurns(x, y, r, dmg, every) {
  if (Math.hypot(P.x - x, P.y - y) > r || TIME < (FLAMES.burnt || 0)) return;
  FLAMES.burnt = TIME + every;
  P.shake = Math.max(P.shake, 0.1);
  if (hurtYou(dmg, "blast")) playerDown();
}
// a point at a height over the level's lowest floor, on the screen
const flameProj = ([x, y, z]) => proj3(x, y, z - (CUR.fh ? fhAt(x, y) : 0));
// draw one: every pixel of the box round it, by blocks of about one of its cells
function flameDraw(f) {
  const a = flameProj(f.foot),
    b = flameProj(f.tip);
  if (!a || !b || a[2] > FLAMES.far) return;
  const [dx, dy] = [b[0] - a[0], b[1] - a[1]],
    long = Math.hypot(dx, dy);
  if (long < 2) return;
  const [ux, uy] = [dx / long, dy / long],
    half = (f.wide * FV) / a[2] / 2,
    pad = half * 1.35,
    step = clamp(Math.round((FLAMES.cell * FV) / a[2]), 1, 5),
    x0 = Math.max(0, Math.floor(Math.min(a[0], b[0]) - pad)),
    x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0]) + pad)),
    y0 = Math.max(0, Math.floor(Math.min(a[1], b[1]) - pad)),
    y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1]) + pad * 0.3)),
    t = Math.floor(TIME * FLAMES.rate) / FLAMES.rate + f.seed, // (it moves in steps, as everybody here does)
    z0 = 1 / a[2],
    z1 = 1 / b[2];
  for (let y = y0; y <= y1; y += step)
    for (let x = x0; x <= x1; x += step) {
      const px = x + step / 2 - a[0],
        py = y + step / 2 - a[1],
        v = (px * ux + py * uy) / long;
      if (v < -0.05 || v > 1) continue;
      const u = (px * -uy + py * ux) / half;
      if (u < -1.35 || u > 1.35) continue;
      const heat = flameHeat(u, Math.max(0, v), f.seed, t) - (1 - f.k) * 0.9;
      if (heat <= 0) continue;
      // the foot: a dark heart you nearly see through, with the bright of it round that
      const core = v < 0.3 && heat > 0.75 && Math.abs(u) < 0.62 * (1 - v * 2),
        iz = z0 + (z1 - z0) * Math.max(0, v) + 0.0005,
        [c, s] = core
          ? [18, 7 + 5 * (1 - v)]
          : heat > 0.62
            ? [20, 1.6 - heat]
            : heat > 0.34
              ? [19, 0.8]
              : heat > 0.12
                ? [19, 5.5]
                : [18, 4.5];
      for (let j = y; j < Math.min(y + step, y1 + 1); j++)
        for (let i = x; i < Math.min(x + step, x1 + 1); i++) {
          const q = j * W + i;
          if (iz > ZBUF[q] && !(core && (i + j) & 1)) FB[q] = shade(c, s, i, j);
        }
    }
}
on("draw", () => {
  if (TIME - FLAMES.at < 0.1) for (const f of FLAMES.list) flameDraw(f);
});

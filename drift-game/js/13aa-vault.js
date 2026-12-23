// ===== going over cover: vaults, and coming down on top of something =====
// A vault only happens when it is meant: feet on the deck, Space (A on a pad), close to solid cover made to be gone over (`vault` on
// the model, below), square to it, with floor to land on right behind it. You go straight across, not the way you happen to look, at the
// speed you came with, and your eye takes the way a head takes: up as the hands plant, over the top, down with a drop. The higher and
// deeper the cover, the longer it takes: a rail is a hop, a crate a climb. A rail on the edge of a higher floor drops you off it.
const VAULT = {
  reach: 0.2, // how far from the cover your body may still be (cells), standing
  lead: 0.09, // and how much further for each cell a second you come at it with
  face: Math.cos(0.7), // how square to it you look (and push)
  deep: 0.95, // the most that is gone over in one go
  low: 0.3, // lower than this is stepped round or jumped, not vaulted
  wide: 0.55, // narrower than this is no cover
  head: 0.24, // your eye passes this far over the top
  slow: 2.4, // your fastest way in and out, as a share of the way's own pace
};
for (const m of ["crate", "crateM", "barrier", "chest", "bench", "bundlesA", "bundlesB", "dockDrum"])
  if (PROP_M[m]) PROP_M[m].vault = true;
for (const m in PROP_M) if (/^(wellRail|b4Chain)/.test(m)) PROP_M[m].vault = true;
// how high the floor of a cell is
const cellRise = (x, y) => (CUR.fh ? CUR.fh[clamp(y | 0, 0, MH - 1) * MW + clamp(x | 0, 0, MW - 1)] : 0);
// room for you to come down at (x, y): no wall, thing or body, and one floor under both feet
function landFree(x, y) {
  const r = MOVE.r + 0.02,
    h = cellRise(x, y);
  if (!spotFree(x, y, r) || [...PEOPLE, ...BLOCKERS].some(b => !b.dead && Math.hypot(b.x - x, b.y - y) < r + 0.2)) return false;
  return [-r, r].every(u => [-r, r].every(v => Math.abs(cellRise(x + u, y + v) - h) <= MOVE.stepH));
}
// the vault in front of you, if any: where it lands, [x, y]
function vaultSpot() {
  if (P.slide > 0 || P.vault || P.wall || P.drag || P.dodgeT > 0 || P.jz > 0 || LEVEL.noVault) return null;
  const c = Math.cos(P.a),
    s = Math.sin(P.a),
    [f, sd] = moveInput(),
    reach = MOVE.r + VAULT.reach + Math.max(0, P.vx * c + P.vy * s) * VAULT.lead;
  if (f < -0.2 || Math.abs(sd) > 0.8) return null; // backing off or side-stepping along it
  // the nearest thing you stand square to: ux, uy the way straight across it
  let best = null,
    near = reach;
  for (const p of PROPS) {
    if (p.gone || p.hx < 0) continue;
    const dx = p.x - P.x,
      dy = p.y - P.y,
      ax = Math.abs(dy) < p.hy ? 0 : Math.abs(dx) < p.hx ? 1 : -1; // across which face
    if (ax < 0) continue;
    const u = ax ? [0, Math.sign(dy)] : [Math.sign(dx), 0],
      d = ax ? Math.abs(dy) - p.hy : Math.abs(dx) - p.hx;
    if (d >= near || c * u[0] + s * u[1] < VAULT.face) continue;
    near = d;
    best = { p, u, d };
  }
  if (!best || !vaultable(best.p, best.u)) return null;
  const { u, d } = best,
    own = cellRise(P.x, P.y),
    at = t => [P.x + u[0] * t, P.y + u[1] * t];
  let deep = 0;
  for (let t = 0.05; t <= d + VAULT.deep + MOVE.r + 0.1; t += 0.05) {
    const [x, y] = at(t);
    if (solid(x, y) || cellRise(x, y) - own > MOVE.stepH) return null; // (no climbing up over a rail onto a higher floor)
    if (CUR.ch && ceilAt(x, y) < EYE + VAULT.head + 0.1) return null;
    for (const p of PROPS)
      if (!p.gone && Math.abs(x - p.x) < p.hx + 0.1 && Math.abs(y - p.y) < p.hy + 0.1) {
        if (!vaultable(p, u)) return null;
        deep = t;
      }
    if (t > d && t - deep > MOVE.r - 0.1 && landFree(x, y)) return [x, y];
  }
  return null;
}
// is this thing cover to go over, coming from the way u: made for it, high enough, low enough and wide enough
const vaultable = (p, u) => !!p.mm.vault && p.h >= VAULT.low && p.h <= MOVE.vaultH && 2 * (u[0] ? p.hy : p.hx) >= VAULT.wide;
// start a vault to (x, y): hands on the cover, swing over, land; it makes a little noise. fall: you came down on it out of a jump, and
// only go on off it, with no swing up
function startVault(to, fall) {
  const [x1, y1] = to,
    way = Math.hypot(x1 - P.x, y1 - P.y) || 0.01,
    ux = (x1 - P.x) / way,
    uy = (y1 - P.y) / way,
    cover = vaultCover(P.x, P.y, x1, y1),
    v0 = Math.max(0, P.vx * ux + P.vy * uy),
    deep = (cover.b - cover.a) * way,
    T = fall
      ? clamp(way / Math.max(v0, 2.2), 0.16, 0.45)
      : (stat("vaultT", MOVE.vaultT) / 0.42) * (0.42 + 1.1 * Math.max(0, cover.h - 0.4) + 0.2 * deep) + 0.12 * P.cr,
    pace = way / T,
    [f] = moveInput(),
    v1 = clamp(f > 0.2 ? Math.max(MOVE.walk * 0.9, v0) : 0.5, 0, pace * VAULT.slow);
  P.vault = {
    x0: P.x,
    y0: P.y,
    x1,
    y1,
    t: 0,
    T,
    v0: Math.min(v0, pace * VAULT.slow),
    v1,
    z0: P.jz,
    eye: EYE - 0.2 * P.cr,
    fall,
    ...cover,
  };
  P.vault.base = CUR.fh ? fhAt(P.x, P.y) : 0;
  P.slide = P.jz = P.jv = 0;
  P.trig = true;
  sfx("vault", fall ? 0.6 : 1);
}
// the cover on a vault's way: how high it stands (h) and the stretch of the way (a to b, 0 to 1) in which you are over it
function vaultCover(x0, y0, x1, y1) {
  const c = { h: 0, a: 1, b: 0 };
  for (let i = 0; i <= 40; i++) {
    const e = i / 40,
      x = x0 + (x1 - x0) * e,
      y = y0 + (y1 - y0) * e;
    for (const p of PROPS)
      if (!p.gone && p.h <= MOVE.vaultH && Math.abs(x - p.x) < p.hx + 0.02 && Math.abs(y - p.y) < p.hy + 0.02)
        Object.assign(c, { h: Math.max(c.h, p.h), a: Math.min(c.a, e), b: Math.max(c.b, e) });
  }
  return c.h ? c : { h: 0, a: 0.4, b: 0.6 };
}
// how far along the way a vault is (0 to 1), from the speed you came with to the speed you leave with, no jerk in it
function vaultAlong(v) {
  const k = Math.min(1, v.t / v.T),
    way = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) || 0.01,
    a = (v.v0 * v.T) / way,
    b = (v.v1 * v.T) / way;
  return clamp(((a + b - 2) * k + (3 - 2 * a - b)) * k * k + a * k, 0, 1);
}
// how high your eye is in a vault, over the floor you left: up as the hands plant, over the cover's top, and dropping behind it
function vaultEye(v, e) {
  const k = Math.min(1, v.t / v.T),
    from = v.eye + v.z0,
    top = v.fall ? from : Math.max(EYE + 0.03, v.h + VAULT.head),
    dn = clamp((e - v.b) / Math.max(1 - v.b, 0.05), 0, 1);
  return (from + (top - from) * smooth01(clamp(k / 0.4, 0, 1))) * (1 - dn * dn) + (EYE - (v.fall ? 0.02 : 0)) * dn * dn;
}
// the vault in flight; then you land moving on, or fall if there is no floor behind the cover for a while
function vaultTick(dt) {
  const v = P.vault;
  v.t += dt;
  const e = vaultAlong(v);
  P.x = v.x0 + (v.x1 - v.x0) * e;
  P.y = v.y0 + (v.y1 - v.y0) * e;
  P.cr += (0 - P.cr) * Math.min(1, dt * 12);
  v.lift = v.base - (CUR.fh ? fhAt(P.x, P.y) : 0); // the floor you left, over the one under you now
  P.vz = vaultEye(v, e) - (EYE - 0.2 * P.cr) + v.lift;
  const way = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) || 1;
  P.spd = way / v.T;
  if (v.t < v.T) return;
  P.vx = ((v.x1 - v.x0) / way) * v.v1;
  P.vy = ((v.y1 - v.y0) / way) * v.v1;
  P.vault = null;
  P.vz = 0;
  P.flo = null; // (13y: you stand on this floor now)
  if (v.lift > 0.1) return void ((P.jz = v.lift), (P.jv = -1)); // off an edge: you fall the rest (jumpTick)
  P.dip = Math.max(P.dip, 0.25 + v.h * 0.6);
  P.landT = 0.2;
  sfx(footKey("L", P.x, P.y), 0.8);
  if (takeBuffered("jump")) tryJump(); // a jump pressed during the vault: off the far side and up
}
// out of a jump you come down on something: you go on off it, the way you were going, or off its nearest side
function comeDownOn() {
  if (P.jv >= 0 || P.vault) return false;
  const r = MOVE.r,
    own = cellRise(P.x, P.y),
    on = PROPS.find(
      p =>
        !p.gone &&
        p.hx > 0 &&
        P.jz <= p.h &&
        cellRise(p.x, p.y) - own < 0.2 &&
        Math.abs(P.x - p.x) < p.hx + r &&
        Math.abs(P.y - p.y) < p.hy + r,
    );
  if (!on || Math.abs(P.x - on.x) > on.hx + r * 0.6 || Math.abs(P.y - on.y) > on.hy + r * 0.6) return false; // (its edge only pushes you off)
  const v = Math.hypot(P.vx, P.vy),
    ways = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ].map(u => [...u, (u[0] ? on.hx - (P.x - on.x) * u[0] : on.hy - (P.y - on.y) * u[1]) + r + 0.03]);
  if (v > 0.8) ways.unshift([P.vx / v, P.vy / v, 1.1]);
  let best = null;
  for (const [i, [ux, uy, far]] of ways.entries()) {
    if (best && best.go) break;
    for (let t = 0.03; t <= far + 0.03; t += 0.04) {
      const x = P.x + ux * t,
        y = P.y + uy * t;
      if (solid(x, y)) break;
      if (!landFree(x, y)) continue;
      if (!best || t < best.t) best = { x, y, t, go: v > 0.8 && i === 0 };
      break;
    }
  }
  if (!best) return false;
  P.jz = Math.max(P.jz, on.h);
  startVault([best.x, best.y], true);
  return true;
}
// the vault's moment for your body and how high it is carried: up to the cover's top as you come to it, over it with
// the legs swung aside, and down beyond
function vaultPose(v) {
  const e = vaultAlong(v),
    sm = u => smooth01(clamp(u, 0, 1)),
    name = e < v.a * 0.45 ? "vaultReach" : e < v.a ? "vaultPlant" : e <= v.b ? "vaultOver" : "vaultLand",
    top = Math.max(0, v.h - VAULTBODY.hand);
  if (v.fall) return ["jumpReach", v.z0 * sm((1 - e) / Math.max(1 - v.b, 0.01)) + (v.lift || 0)];
  return [name, top * sm(e / Math.max(v.a, 0.01)) * sm((1 - e) / Math.max(1 - v.b, 0.01)) + (v.lift || 0)];
}
// your body in a vault: how high the planted hand is in the frame going over (so it rests on the cover's top)
const VAULTBODY = { hand: 0.182 };

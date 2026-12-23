// ===== going over cover: vaults, and coming down on top of something =====
// A vault only happens when it is meant: feet on the deck, Space (A on a pad), close to solid cover made to be gone over (`vault` on
// the model, below), square to it, with floor to land on right behind it. You go straight across, not the way you happen to look, at the
// speed you came with, and your eye takes the way a head takes: up as the hands plant, over the top, down with a drop. The higher and
// deeper the cover, the longer it takes: a rail is a hop, a crate a climb. A rail on the edge of a higher floor drops you off it.
const VAULT = {
  reach: 0.24, // how far from the cover your body may still be (cells), standing
  lead: 0.09, // and how much further for each cell a second you come at it with
  face: Math.cos(0.7), // how square to it you look (and push)
  deep: 0.95, // the most that is gone over in one go
  low: 0.3, // lower than this is stepped round or jumped, not vaulted
  wide: 0.55, // narrower than this is no cover
  head: 0.24, // your eye passes this far over the top
  high: 0.5, // cover this high or more is climbed with both hands and crossed on top (your body, third person)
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
      ax = Math.abs(dy) < p.hy + 0.08 ? 0 : Math.abs(dx) < p.hx + 0.08 ? 1 : -1; // across which face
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
        P.jz > p.h - 0.15 && // (just now past its top, not falling along its side)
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
// your body in a vault (third person): pose frames made between a few key poses, picked by where you are against the
// cover (not by time), so the hand stays on its edge whatever cover and speed; named and cached like the gaits' own
// (POSES "vt:KIND:H:PART:I", H the cover's height in plan voxels, built once, warmed by warmPoses). Kinds: "low" (a
// rail or a drum: one hand, legs swung past to the right), "high" (a crate: both hands, up onto the top, a step, off)
const VPZ = () => PS * VS, // a plan voxel's height in cells
  VPY = () => PSY * VS; // and its length front to back
const VAULTSEG = {
  // PART: how many frames, and for the approach the near edge's distance ahead (d: cells, minus before it) they span
  in: { n: 16, from: -0.33, to: 0.12 }, // run in, plant, swing up (by d)
  on: { n: 5 }, // across the top: a crate's step, or the legs passing over a deep drum (by the share of the way over it)
  out: { n: 9 }, // off the far side (by the share of what is left of the way)
  drop: { n: 9 }, // ...or off an edge with a long way down
  fall: { n: 7 }, // came down on it out of a jump: on off it (by the share of the way)
};
// the key poses of a part, k 0..1 along it: up (how far the body is carried, plan voxels), sq (hips sit), sp (trunk
// pitch, roll: + toward your left, yaw), lf and rf (the left and right ankle: out from its hip, forward, height), lh and rh (a
// free hand: across, forward, height against a standing body), wl and wr (0..1: how much that hand rests on the cover's
// top; its place there comes from the cover). H: the cover's top
function vaultKeys(kind, H, seg) {
  // (kz: where a knee points from hip to ankle: 14 forward and down, 32 forward and up, drawn to the chest)
  const k = (at, up, sq, sp, lf, rf, lh, rh, wl = 0, wr = 0, kz = up > H * 0.35 && up < H * 0.9 ? 30 : 14) => ({
    at,
    up,
    sq,
    sp,
    lf,
    rf,
    lh,
    rh,
    wl,
    wr,
    kz,
  });
  const hang = [-8.5, 3, 30],
    hangR = [8.5, 1, 30];
  if (seg === "fall")
    return [
      k(0, 0, 0, [0.1, 0, 0], [0, 2, 3.4], [0, 5, 4.4], [-12, 2, 35], [12, 2, 35]),
      k(0.6, 0, 1, [0.15, 0, 0], [0, 1, 3.6], [0, 4, 3.2], [-13, 3, 33], [13, 3, 33]),
      k(1, 0, 4, [0.22, 0, 0], [-0.8, -1.5, 2.6], [0.8, 2.5, 2.6], [-10, 8, 31], [10, 8, 31]),
    ];
  if (kind === "low") {
    const up = H - 12, // the body over the top
      z = c => H - up + c; // a height against the cover's top, for the legs tucked over it
    if (seg === "in")
      return [
        k(0, 0, 1.5, [0.15, 0.04, 0], [0, 4, 2.6], [0.5, -4, 2.6], [-8, 7, 31], [9, -2, 31]),
        k(0.27, 7, 3, [0.18, 0.2, -0.08], [-0.5, -2, 4], [1, -2, 2.6], [-8, 8, 33], [10, -1, 33], 1),
        k(0.47, up, 2.5, [0.2, 0.34, -0.05], [3, -5, 13], [3, -7, 9], [-9, 6, 30], [12, 2, 36], 1),
        k(0.62, up + 1, 2.5, [0.2, 0.42, 0], [8, -2, z(5)], [9, -6, z(3)], [-10, 3, 30], [12, 3, 37], 1),
        k(0.8, up + 1, 2.5, [0.14, 0.45, 0.08], [11, 6, z(6)], [12, -1, z(5)], [-10, 2, 30], [12, 4, 37], 1),
        k(1, up, 2.5, [0.08, 0.4, 0.12], [10, 9, z(5)], [11, 7, z(5)], [-11, -3, 29], [11, 5, 36], 0.7),
      ];
    if (seg === "on")
      return [
        k(0, up, 2.5, [0.08, 0.4, 0.12], [10, 9, z(5)], [11, 7, z(5)], [-11, -5, 29], [11, 5, 36]),
        k(0.5, up + 1, 2.5, [0.12, 0.32, 0.05], [8, 11, z(6)], [12, 8, z(4)], [-12, -2, 32], [11, 5, 35]),
        k(1, up, 2.5, [0.08, 0.4, 0.12], [10, 9, z(5)], [11, 7, z(5)], [-12, -4, 29], [11, 5, 36]),
      ];
    if (seg === "out")
      return [
        k(0, up, 2.5, [0.08, 0.4, 0.12], [10, 9, z(5)], [11, 7, z(5)], [-12, -4, 29], [11, 5, 36], 0.3),
        k(0.35, up * 0.75, 2, [0.1, 0.25, 0.05], [5, 8, z(2)], [2, 9, 9], [-12, -4, 31], [11, 4, 35]),
        k(0.7, up * 0.15, 3, [0.2, 0.1, 0], [1, -1, 8], [0.5, 5, 2.6], [-10, 3, 33], [10, 6, 33]),
        k(1, 0, 7, [0.4, 0, 0], [-0.8, -3, 2.8], [0.8, 3.5, 2.6], [-9.5, 10, 30], [9.5, 8, 30]),
      ];
    return [
      k(0, up, 2.5, [0.08, 0.4, 0.12], [10, 9, z(5)], [11, 7, z(5)], [-12, -4, 29], [11, 5, 36], 0.3),
      k(0.4, up * 0.7, 1, [0.05, 0.2, 0.05], [4, 8, z(1)], [1, 7, 8], [-13, -1, 33], [13, 2, 35]),
      k(0.75, up * 0.2, 0, [0.08, 0.05, 0], [0, 2, 5], [0, 5, 4], [-13, 2, 34], [13, 2, 34]),
      k(1, 0, 1, [0.12, 0, 0], [0, 1, 3.4], [0, 4, 4.4], [-12, 3, 34], [12, 3, 34]),
    ];
  }
  // high: on top the body is carried the cover's height, so its own deck is the top
  if (seg === "in")
    return [
      k(0, 0, 2, [0.18, 0, 0], [0, 4, 2.6], [0.5, -4, 2.6], [-9, 6, 31], [9, 6, 31]),
      k(0.27, 12, 3, [0.12, 0, 0], [-0.5, -3, 2.8], [0.5, -1, 2.6], [-8, 9, 38], [8, 9, 38], 1, 1),
      k(0.45, H * 0.65, 2, [0.34, 0.05, 0], [-1, -7, 8], [0.5, -6, 5], [-8, 9, 34], [8, 9, 34], 1, 1),
      k(0.62, H * 0.69, 3, [0.68, 0.1, 0], [-1.5, -6, 16], [3, -7, 11], [-9, 7, 30], [9, 7, 30], 1, 1),
      k(0.8, H * 0.95, 6, [0.66, 0.08, 0], [-1.5, -6, 9], [3, -1, 10], [-9, 7, 30], [9, 7, 30], 0.8, 0.8),
      k(1, H, 9, [0.55, 0.05, 0], [-1, -5, 4], [2, 5, 2.6], [-9, 6, 29], [10, 5, 30], 0.3, 0.3),
    ];
  if (seg === "on")
    return [
      k(0, H, 9, [0.55, 0.05, 0], [-1, -5, 4], [2, 5, 2.6], [-10, 4, 30], [11, 3, 32]),
      k(0.5, H, 8.5, [0.55, 0, 0], [-0.5, 1, 6.5], [1.5, 0, 2.6], [-12, 5, 31], [11, 2, 32]),
      k(1, H, 9, [0.55, -0.05, 0], [-1, 6, 2.6], [1, -4, 3], [-11, 5, 31], [10, 3, 32]),
    ];
  return [
    k(0, H, 9, [0.5, -0.05, 0], [-1, 6, 2.6], [1, -4, 3], [-11, 3, 30], [10, 4, 32]),
    k(0.3, H * 0.95, 4, [0.28, 0.2, 0], [0, 9, 6], [1, -1, 7], [-10, -5, 27], [11, 4, 33], 0.7),
    k(0.55, H * 0.6, 3, [0.15, 0.2, -0.1], [0, 8, 8], [2, 3, 10], [-10, -6, 30], [12, 3, 34], 1),
    k(0.8, H * 0.12, 4, [0.22, 0.05, 0], [0, 5, 2.8], [1, -2, 6], [-10.5, 3, 32], [10.5, 7, 32]),
    k(1, 0, 8, [0.42, 0, 0], [-0.8, -3, 2.8], [0.8, 3.5, 2.6], [-9.5, 10, 30], [9.5, 8, 30]),
  ];
}
// one frame of a part, between its keys, as a pose (POSES) with arms of its own
function vaultFrame(kind, H, seg, i) {
  const name = `vt:${kind}:${H}:${seg}:${i}`;
  if (POSES[name]) return name;
  const S = VAULTSEG[seg],
    t = i / (S.n - 1),
    keys = vaultKeys(kind, H, seg),
    j = Math.max(
      1,
      keys.findIndex(q => q.at >= t - 1e-9),
    ),
    a = keys[j - 1],
    b = keys[j],
    u = clamp((t - a.at) / (b.at - a.at), 0, 1),
    mix = (x, y) => (Array.isArray(x) ? x.map((v, n) => mix(v, y[n])) : x + (y - x) * u),
    f = {};
  for (const n in a) f[n] = mix(a[n], b[n]);
  // where the edge a hand rests on lies, forward of your middle: the near one coming up, the far one going down
  const edge =
    seg === "in"
      ? -(S.from + (S.to - S.from) * t) / VPY() + 1.5
      : seg === "out" || seg === "drop"
        ? -(-0.08 + 0.34 * t) / VPY() - 1.5
        : 0;
  const top = H - f.up + VAULTBODY.palm, // the palm's height on the top, in this body's own heights
    arms = (q, arm, sL, sR) => {
      const { cx, cy, T, o } = q;
      [
        [sL, f.lh, f.wl, -1],
        [sR, f.rh, o.gun ? 0 : f.wr, 1],
      ].forEach(([sh, free, w, s]) => {
        const gunHand = s > 0 && o.gun,
          h = gunHand ? [9, 5, 31] : free,
          at = [cx + h[0], cy + h[1], T(h[2])],
          rest = [cx + s * 8.5, cy + edge, top],
          hand = at.map((v, n) => v + (rest[n] - v) * w + (n === 2 ? 5 * Math.sin(Math.PI * w) : 0)),
          elbow = [sh[0] + s * (3 + 4 * w), (sh[1] + hand[1]) / 2 - 5, (sh[2] + hand[2]) / 2 + 7 * w],
          h1 = (() => {
            // (a palm on an edge reaches further below its middle the more the forearm comes down on it)
            if (w) {
              const [el, ha] = limbReach(sh, elbow, hand, ARM_LEN);
              const steep = clamp((el[2] - ha[2]) / ARM_LEN[1] - 0.9, -0.16, 0.1);
              hand[2] -= steep * (steep > 0 ? 36 : 20) * w;
            }
            return arm(sh, elbow, hand, false, true);
          })();
        if (gunHand) voxHandGun(q, h1);
      });
    };
  POSES[name] = jumpPose([f.lf, f.rf], arms, {
    sq: f.sq,
    sp: f.sp,
    hd: [-f.sp[2], -f.sp[0] * 0.8, -f.sp[1] * 0.8],
    up: f.up,
    knees: f.kz,
    hands: [f.wl, f.wr],
    wide: true,
    far: true,
  });
  return name;
}
// every frame of the vaults there are (the cover heights of the models made to be gone over), to make ahead
function vaultNames() {
  const tops = [...new Set([0.375, 0.4375, 0.5625].map(h => Math.round(h / VPZ())))],
    out = [];
  for (const H of tops) {
    const kind = H * VPZ() < VAULT.high ? "low" : "high";
    for (const seg of kind === "high" ? ["in", "on", "out"] : ["in", "on", "out", "drop"])
      for (let i = 0; i < VAULTSEG[seg].n; i++) out.push(vaultFrame(kind, H, seg, i));
  }
  for (let i = 0; i < VAULTSEG.fall.n; i++) out.push(vaultFrame("low", 30, "fall", i));
  return out;
}
// the stretch of a vault's way that is really over the cover, in cells from its start: [near edge, far edge]
function vaultEdges(v) {
  if (v.edges) return v.edges;
  const way = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) || 1,
    u = [(v.x1 - v.x0) / way, (v.y1 - v.y0) / way];
  let near = 1e9,
    far = -1e9;
  for (const p of PROPS) {
    if (p.gone || p.h > MOVE.vaultH || p.hx <= 0) continue;
    let t0 = 0,
      t1 = way;
    for (const [o, d, c, h] of [
      [v.x0, u[0], p.x, p.hx],
      [v.y0, u[1], p.y, p.hy],
    ]) {
      if (Math.abs(d) < 1e-6) {
        if (Math.abs(o - c) >= h) t1 = -1;
        continue;
      }
      const a = (c - h - o) / d,
        b = (c + h - o) / d;
      t0 = Math.max(t0, Math.min(a, b));
      t1 = Math.min(t1, Math.max(a, b));
    }
    if (t1 > t0) ((near = Math.min(near, t0)), (far = Math.max(far, t1)));
  }
  return (v.edges = near < far ? [near, far] : [v.a * way, v.b * way]);
}
// the vault's moment for your body and how high it is carried: the frame for where you are against the cover
function vaultPose(v) {
  const e = vaultAlong(v),
    way = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) || 1,
    at = (seg, t) => Math.round(clamp(t, 0, 1) * (VAULTSEG[seg].n - 1));
  if (v.fall) {
    const sm = u => smooth01(clamp(u, 0, 1));
    return [vaultFrame("low", 30, "fall", at("fall", e)), v.z0 * sm((1 - e) / Math.max(1 - v.b, 0.01)) + (v.lift || 0)];
  }
  const [s0, s1] = vaultEdges(v),
    s = e * way,
    d = s - s0,
    H = Math.round(v.h / VPZ()),
    kind = v.h < VAULT.high ? "low" : "high",
    high = kind === "high",
    // where the body starts off the far side
    off = high ? Math.max(s1 - 0.08, s0 + 0.17) : Math.max(s1 + 0.04, s0 + 0.12),
    drop = cellRise(v.x0, v.y0) - cellRise(v.x1, v.y1) > 0.1;
  let seg = "in",
    i = at("in", (d - VAULTSEG.in.from) / (VAULTSEG.in.to - VAULTSEG.in.from));
  if (s > off) {
    seg = drop && !high ? "drop" : "out";
    i = at(seg, (s - off) / Math.max(way - off, 0.05));
  } else if (d > VAULTSEG.in.to && off - s0 > VAULTSEG.in.to + 0.04) {
    seg = "on";
    i = at("on", (d - VAULTSEG.in.to) / Math.max(off - s0 - VAULTSEG.in.to, 0.05));
  }
  const name = vaultFrame(kind, H, seg, i);
  return [name, POSES[name].up * VPZ() + (v.lift || 0)];
}
// how your body goes over: how high the middle of the palm rides over the cover's top (plan voxels)
const VAULTBODY = { palm: 1.5 };

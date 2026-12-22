// ===== your ship staggers: what a hit on your runner looks like, start to end =====
// Like a blade landing on you on foot, a hit is one movement you can read. The bolt strikes the plate it really reaches (hullPoint) and
// bursts there; the fight freezes while she shudders, white; then she is thrown over, away from the blow, across the view, her
// engines dead and a plate spinning off; the wound glows; and her engines catch again as she swings level. A big hit rolls her right
// over. A roll cuts it short. shipHit (17w) starts it; the pushing itself is real speed (17w), this is how she and the view carry it.
// A bolt that only touches her outside her middle glances off the plate with a tick and flies on, spent: no hit. Numbers in REEL.
const REEL = {
  time: [0.62, 1], // seconds from the throw to level again: a bolt, a big hit
  turn: 0.95, // how far a bolt throws her over (radians); a big hit takes her all the way round
  peak: 0.2, // the share of the time in which she is thrown; the rest is swinging back
  fling: [2.6, 4], // cells she is carried across the view before it catches up
  tilt: [0.09, 0.17], // how far the view rolls with her (radians)
  shudder: 0.16, // cells she shakes along the blow while the fight stands still
  out: [0.3, 0.55], // seconds her engines are dead
  lit: 27, // the colour of her engine blocks
  hurry: 3, // how much faster it ends once you roll
  wound: 1.3, // seconds the struck plate glows
  plates: [2, 5], // pieces thrown off
};
const PLATE_BITS = [
  { boxes: [[-0.42, 0.42, -0.28, 0.28, -0.05, 0.05, 14]] },
  { boxes: [[-0.24, 0.24, -0.2, 0.2, -0.04, 0.04, 13]] },
  { boxes: [[-0.3, 0.3, -0.07, 0.07, -0.06, 0.06, 15]] },
];
// where something flying along d past the point p meets your hull, in her own frame: on its line, or else on the line to her middle
function hullPoint(d, p = posOf(SH)) {
  const from = q => q.map((v, i) => v - d[i] * 12),
    B = bankedBasis(),
    h = modelRay(SHIPS.runner, posOf(SH), B, from(p), d, 24) || modelRay(SHIPS.runner, posOf(SH), B, from(posOf(SH)), d, 24, 0.3);
  return h ? h.at : [0, 0, 0];
}
// she is struck at `at` (her own frame) by something going `way`: the stagger starts, and the plate comes off
function reelStart(way, at, big) {
  const B = SH.B,
    k = big ? 1 : 0,
    lever = toWorld(STILL, B, at),
    turn = cross3(lever, way).map(v => v * 0.35), // the way the blow turns her about her middle
    side = dot3(way, B.r) < 0 ? 1 : -1; // and always over onto the side she is thrown to
  SH.reel = {
    t: 0,
    k,
    way,
    at,
    side,
    ax: norm3(turn.map((v, i) => v + B.f[i] * side * 0.8)),
    len: REEL.time[k],
    lit: false,
    hurry: 1,
  };
  const p = toWorld(posOf(SH), B, at),
    v = [SH.vx, SH.vy, SH.vz];
  // the burst: fire back out of the hole, a glare that lasts the freeze, and plate
  fxBurst("flash", ...p, big ? 4 : 2, 5, 0.12, { base: v, size: big ? 1.7 : 1.1 });
  fxBurst(sparkKind(19), ...p, big ? 60 : 34, 17, 0.7, { base: v, dir: way.map(q => -q), spread: 0.55 });
  fxBurst(chipKind(15), ...p, big ? 22 : 12, 11, 1.6, { base: v, dir: way.map(q => -q), spread: 0.9 });
  FLASH3.push({ x: p[0], y: p[1], z: p[2], l: 0.12, max: 0.12, r: big ? 26 : 16, c: [255, 170, 100] });
  if (big) shockRing(...p, v, 11);
  for (let i = 0; i < REEL.plates[k]; i++) {
    const out = norm3(way.map((q, j) => lever[j] * 0.35 - q * 0.6 + B.u[j] * 0.3 + (Math.random() - 0.5) * 1.1)),
      sp = 7 + Math.random() * 7;
    WRECKS.push({
      M: PLATE_BITS[i % PLATE_BITS.length],
      x: p[0],
      y: p[1],
      z: p[2],
      vx: v[0] + out[0] * sp,
      vy: v[1] + out[1] * sp,
      vz: v[2] + out[2] * sp,
      B: copyBasis(B),
      ax: norm3([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]),
      w: 6 + Math.random() * 8,
      l: 2.5,
      burn: i === 0,
    });
  }
}
// the stagger goes on (it waits while the fight is frozen); her engines cough, then catch
function reelTick(dt) {
  const R = SH.reel;
  if (!R) return;
  R.t += dt * R.hurry;
  if (SH.roll) R.hurry = REEL.hurry;
  if (R.t < REEL.out[R.k]) {
    SH.pw = 0; // (the burn as shipPlume eases it, 17a)
    if (Math.random() < dt * 26) {
      const M = SHIPS.runner,
        p = toWorld(posOf(SH), bankedBasis(), M.eng[Math.floor(Math.random() * M.eng.length)]);
      fxEmit(Math.random() < 0.5 ? "vent" : sparkKind(19), ...p, SH.vx * 0.85, SH.vy * 0.85, SH.vz * 0.85, 0.6, 1.1);
    }
  } else if (!R.lit) {
    R.lit = true;
    SH.pw = 1; // caught: one full gout, and back to the throttle
    sfx("relight", 0.5);
    rumble(90, 0.25, 0.4);
  }
  if (R.t > Math.max(R.len, REEL.wound)) SH.reel = null;
}
// are her engines knocked out just now
const reelOut = () => !!SH.reel && SH.reel.t < REEL.out[SH.reel.k];
// her engine blocks gone dark while they are out (drawModel's `hurt`)
const reelDark = pt => (pt.c === REEL.lit ? 0.6 : 0);
// how far into the throw she is, 0 to 1 and back past level to 0: over fast, back softly
function reelSwing(R) {
  const u = R.t / R.len;
  if (u >= 1) return 0;
  if (u < REEL.peak) return 1 - (1 - u / REEL.peak) ** 3;
  const v = (u - REEL.peak) / (1 - REEL.peak);
  return Math.cos(v * 5.2) * Math.exp(-v * 1.9) * (1 - v * v);
}
// a basis with the stagger on it
function reeled(B) {
  const R = SH.reel;
  if (!R || R.t >= R.len) return B;
  const u = R.t / R.len,
    turn = v => {
      const a = rot3(v, R.ax, reelSwing(R) * REEL.turn);
      return R.k ? rot3(a, SH.B.f, R.side * Math.PI * 2 * (1 - (1 - u) ** 2.4)) : a; // big: right over, slowing as she comes level
    };
  return { f: turn(B.f), r: turn(B.r), u: turn(B.u) };
}
// where she is drawn: shaking along the blow while the fight is frozen
function reelPlace() {
  const p = posOf(SH),
    R = SH.reel;
  if (!R || !(SH.holdT > 0)) return p;
  const s = Math.sin(TIME * 150) * REEL.shudder * (R.k ? 1.6 : 1);
  return p.map((v, i) => v + R.way[i] * s);
}
// how far the view is left behind as she is thrown: out fast, caught up smoothly
function reelLag() {
  const R = SH.reel;
  if (!R || R.t >= R.len) return STILL;
  const u = R.t / R.len,
    k = u < 0.24 ? 1 - (1 - u / 0.24) ** 2 : 1 - easeIO((u - 0.24) / 0.76);
  const deep = dot3(R.way, EC.f) * 0.65; // less toward you or away than across, so she never fills the view
  return R.way.map((v, i) => -(v - EC.f[i] * deep) * REEL.fling[R.k] * k);
}
// how far the view rolls with her (radians); the setting Camera motion turns it down
const reelTilt = () => (SH.reel ? reelSwing(SH.reel) * REEL.tilt[SH.reel.k] * SH.reel.side * SET.motion : 0);
// the colour she is drawn in as it lands: white while the fight is frozen, then a beat of red
function reelTint() {
  const R = SH.reel;
  return !R ? null : SH.holdT > 0 ? 12 : R.t < 0.07 ? 18 : null;
}
// the wound glowing where she was struck
function reelGlow(halos, B) {
  const R = SH.reel,
    k = R ? 1 - R.t / REEL.wound : 0,
    q = k > 0 && evaProj(...toWorld(reelPlace(), B, R.at));
  if (q)
    halos.push({
      x: q[0],
      y: q[1],
      z: 0,
      r: clamp((60 + 60 * R.k) / q[2], 2, 9) * RS * (0.4 + k * 0.6),
      i: 1.8 * k,
      c: [255, 120, 50],
    });
}
// a bolt touching her outside her middle: it glances off the plate and flies on, spent. Returns whether it touched
function glanceOff(s, d, step) {
  const h = modelRay(SHIPS.runner, posOf(SH), bankedBasis(), [s.x, s.y, s.z], d, step);
  if (!h) return false;
  const p = toWorld(posOf(SH), bankedBasis(), h.at),
    n = norm3(p.map((v, i) => v - posOf(SH)[i])),
    into = Math.min(0, dot3(d, n)),
    away = norm3(d.map((v, i) => v - 2 * into * n[i] + n[i] * 0.35)),
    sp = Math.hypot(s.vx, s.vy, s.vz) * 0.8,
    v = [SH.vx, SH.vy, SH.vz];
  sparkAt(...p, 5, 28, 6, 0.3, v);
  fxBurst("spark", ...p, 9, 12, 0.35, { base: v, dir: away, spread: 0.35 });
  FLASH3.push({ x: p[0], y: p[1], z: p[2], l: 0.06, max: 0.06, r: 12, c: [255, 225, 180] });
  [s.vx, s.vy, s.vz] = away.map(q => q * sp);
  Object.assign(s, {
    hit: () => false,
    tick: null,
    orb: false,
    hot: false,
    rgb: [150, 90, 60],
    c: 15,
    life: Math.min(s.life, 0.35),
  });
  sfx("glance", 0.45);
  SH.shake = Math.max(SH.shake || 0, 0.07);
  rumble(30, 0.15, 0.35);
  return true;
}
SFX.glance = (nz, tone) => {
  tone("triangle", 2100 + Math.random() * 700, 1300, 0.09, 0.1);
  nz(0.05, 5200, 2400, 0.25, "bandpass", 3);
};
SFX.relight = (nz, tone) => {
  tone("sawtooth", 46, 120, 0.28, 0.16);
  nz(0.35, 300, 1500, 0.35, "lowpass", 1);
};

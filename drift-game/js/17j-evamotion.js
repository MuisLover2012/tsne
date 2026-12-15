// ===== moving in a suit: how a spacewalk looks and feels from inside one, and how raiders move in theirs =====
// From inside: the view leans into your side jets and nods with your thrust, lags a touch behind every change of
// speed and springs back (you feel the push), and rises and falls slowly with your breathing. Your gloved hand
// reaches out and closes on the hull when you grab it, and both hands shove when you push off. Your breath fogs the
// bottom of the visor on each breath out, quicker and thicker while you work the jets hard or run short of air.
// Raiders: their bodies only half follow their aim while the arms and gun do the rest, they lean into their thrust,
// legs trail and kick while their jets burn and drift loose while they hang, heads turn while they search, and a
// dead one's limbs flail as it tumbles. Numbers in EVAM.
const EVAM = {
  roll: 0.14, // how far the view leans into a side jet (radians)
  nod: 0.05, // and nods with forward or up thrust
  lag: 0.06, // how far the view swings behind a change of speed (cells per cell a second)
  bob: 0.012, // how far your breathing lifts the view
  breath: 3.6, // seconds a breath, at rest
  reach: 6, // how fast your hand comes up to the hull
  push: 0.35, // seconds both hands shove when you push off
};
// a gloved hand: cuff with an orange band, palm, fingers that curl round a grip, thumb (x forward, y right, z up)
const GLOVE = {
  anim: { fing: { p: [0.08, 0, 0], ax: [0, 1, 0], key: "grip" } },
  boxes: [
    [-0.2, 0, -0.05, 0.05, -0.045, 0.045, 14],
    [-0.06, -0.035, -0.053, 0.053, -0.05, 0.05, 3],
    [0, 0.08, -0.045, 0.045, -0.03, 0.03, 13],
    [0.08, 0.135, -0.042, 0.042, -0.025, 0.02, 15, "fing"],
    [0.02, 0.07, 0.045, 0.07, -0.02, 0.015, 15],
  ].map(b => b.map((v, i) => (i < 6 ? v * 0.55 : v))),
};
// one frame of how your body moves in the suit
function evaMotionTick(dt) {
  const inp = ES.inp || { fw: 0, st: 0, up: 0, boost: false },
    k3 = Math.min(1, dt * 3);
  ES.rollV = (ES.rollV || 0) + (-clamp(inp.st, -1, 1) * EVAM.roll - (ES.rollV || 0)) * k3;
  ES.nodV = (ES.nodV || 0) + ((clamp(inp.fw, -1, 1) - inp.up * 0.6) * EVAM.nod - (ES.nodV || 0)) * k3;
  // the lag: a change of speed swings the view the other way, and it springs back
  const pv = ES.pv || [ES.vx, ES.vy, ES.vz];
  ES.lagV = (ES.lagV || [0, 0, 0]).map((v, i) => v * (1 - Math.min(1, dt * 5)) - ([ES.vx, ES.vy, ES.vz][i] - pv[i]) * EVAM.lag);
  ES.pv = [ES.vx, ES.vy, ES.vz];
  // breathing: quicker working the jets hard or short of air
  const fast = (inp.boost && !ES.grab ? 1.8 : 1) * (ES.air < 40 ? 1.7 : 1);
  ES.br = (ES.br || 0) + (dt * fast) / EVAM.breath;
  ES.reachV = (ES.reachV || 0) + ((ES.grab ? 1 : 0) - (ES.reachV || 0)) * Math.min(1, dt * EVAM.reach);
  ES.pushT = Math.max(0, (ES.pushT || 0) - dt);
}
// the camera inside your helmet: where you are and how you look, leaned, nodded, lagging and breathing
function evaView(f, r, u) {
  const roll = ES.rollV || 0,
    nod = ES.nodV || 0,
    c = Math.cos(roll),
    s = Math.sin(roll),
    r1 = [r[0] * c + u[0] * s, r[1] * c + u[1] * s, r[2] * c + u[2] * s],
    u1 = [u[0] * c - r[0] * s, u[1] * c - r[1] * s, u[2] * c - r[2] * s],
    cn = Math.cos(nod),
    sn = Math.sin(nod),
    f2 = [f[0] * cn - u1[0] * sn, f[1] * cn - u1[1] * sn, f[2] * cn - u1[2] * sn],
    u2 = [u1[0] * cn + f[0] * sn, u1[1] * cn + f[1] * sn, u1[2] * cn + f[2] * sn],
    lag = ES.lagV || [0, 0, 0],
    bob = Math.sin((ES.br || 0) * 6.283) * EVAM.bob;
  return { x: ES.x + lag[0] + u2[0] * bob, y: ES.y + lag[1] + u2[1] * bob, z: ES.z + lag[2] + u2[2] * bob, f: f2, r: r1, u: u2 };
}
// your hands in view: the left reaching up and gripping while you hold the hull, both shoving as you push off
function drawGloves() {
  const C = { f: EC.f, r: EC.r, u: EC.u },
    reach = ES.reachV || 0,
    // each hand turned in toward the middle and tipped up, so you see the back of the glove and its fingers
    hand = side => spunBasis(spunBasis(C, EC.u, side * 0.45), EC.r, -0.35 - reach * 0.3),
    push = ES.pushT > 0 ? Math.sin((1 - ES.pushT / EVAM.push) * Math.PI) : 0,
    at = v => toWorld([EC.x, EC.y, EC.z], C, v);
  if (reach > 0.02 || push > 0)
    drawModel(GLOVE, at([0.42 + reach * 0.1 + push * 0.14, -0.17 + push * 0.03, -0.27 + reach * 0.12 + push * 0.08]), hand(-1), {
      pose: { grip: -0.9 * reach * (1 - push) },
    });
  if (push > 0) drawModel(GLOVE, at([0.42 + push * 0.14, 0.17, -0.25 + push * 0.08]), hand(1), { pose: { grip: 0 } });
}
// your breath fogging the bottom of the visor on each breath out
function visorBreath() {
  const ph = (ES.br || 0) % 1,
    a = ph > 0.55 ? Math.sin(((ph - 0.55) / 0.45) * Math.PI) * (ES.air < 40 ? 0.35 : 0.18) : 0;
  if (a < 0.02) return;
  const top = (H * 0.86) | 0;
  for (let y = top; y < H; y++) {
    const k = ((y - top) / (H - top)) ** 2 * a;
    for (let x = 0; x < W; x++) {
      const side = 1 - Math.abs(x / W - 0.5) * 1.2;
      if (hsh(x, y, 981) < k * side) FB[y * W + x] = shade(12, 1.6 + hsh(x, y, 982) * 0.8, x, y);
    }
  }
}
// how a raider hangs in its jets: leaning into the push, banking with sideways pushes, jets lit while they burn
function raiderLean(e, acc, al, dt) {
  const B = basis3(e.yaw, 0),
    fwd = al > 0.15 ? dot3(acc, B.f) : 0,
    side = al > 0.15 ? dot3(acc, B.r) : 0,
    k = Math.min(1, dt * 3);
  e.lean = (e.lean || 0) + (clamp(fwd * 0.18, -0.45, 0.45) - (e.lean || 0)) * k;
  e.bank = (e.bank || 0) + (clamp(side * 0.2, -0.4, 0.4) - (e.bank || 0)) * k;
  e.thr = (e.thr || 0) + ((al > 0.15 ? 1 : 0) - (e.thr || 0)) * Math.min(1, dt * 6);
}
// a raider's limbs this frame (for drawModel's pose): aim, legs, head; a dead one flails
function raiderPose(e) {
  e.ph ??= Math.random() * 6.28;
  const t = TIME + e.ph;
  if (e.dead) {
    const k = Math.max(0.15, (e.ventT || 0) / 2.5);
    return {
      aim: 0.8 + Math.sin(t * 3.1) * 1.1 * k,
      legL: Math.sin(t * 4.3) * 0.9 * k,
      legR: Math.sin(t * 3.7 + 1) * 0.9 * k,
      look: 0.5,
    };
  }
  const thr = e.thr || 0,
    kick = Math.sin(t * 6) * 0.35 * thr,
    drift = Math.sin(t * 1.4) * 0.12 * (1 - thr),
    trail = 0.18 - (e.lean || 0) * 0.6;
  return {
    aim: -(e.pitch * 0.65) - (e.lean || 0) + (e.tell > 0 || e.seen > 0 ? 0 : 0.35), // gun lowered until it's onto you
    legL: trail + drift + kick,
    legR: trail + 0.08 - drift * 0.7 - kick,
    look: e.seen > 0 ? 0 : Math.sin(t * 0.8) * 0.5,
  };
}

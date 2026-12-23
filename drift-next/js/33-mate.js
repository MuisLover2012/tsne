// ===== mate: someone who walks with you. At your side at your pace, a little behind your shoulder, never across your way; in a narrow
// place he falls in behind and follows your steps. He looks where you look, and now and then lifts an arm and shows you something. =====
// mateStart(person), mateStop(), mateTo(points, yaw): sent somewhere of his own. mateTick(dt) in the place's tick. Only the way he is
// sent is made here; legs, feet, giving way and doors are those of 12-people.
const MATE = {
  p: null, on: false, side: 1, blocked: 0, clear: 0, hx: 1, hz: 0, v: 0, mode: "", glance: 6,
  path: [[0, 0]], look: new Float64Array(3), show: null, shows: [], ways: new Float64Array(3), hand: new Float64Array(3),
  trail: new Float64Array(120), n: 0, // your own steps, one every quarter metre: x, z
  set: { side: 0.92, back: 0.22, behind: 1.25, look: 6 },
}; // prettier-ignore
function mateStart(p, shows = []) {
  const M = MATE,
    c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw);
  Object.assign(M, { p, on: true, hx: c, hz: s, v: 0, n: 0, show: null, shows, blocked: 0, clear: 0, glance: 5 });
  M.side = (p.pos[0] - BODY.x) * -s + (p.pos[2] - BODY.z) * c >= 0 ? 1 : -1; // (1: at your right)
  mateStep(true);
}
function mateStop() {
  const p = MATE.p;
  MATE.on = false;
  if (p && p.path === MATE.path) p.path = null;
}
function mateTo(points, yaw, pace = 1.1) {
  mateStop();
  personLook(MATE.p, null);
  personWalk(MATE.p, points, pace, yaw);
}
// your trail
function mateStep(force) {
  const M = MATE,
    T = M.trail,
    i = ((M.n + 59) % 60) * 2;
  if (!force && len2(BODY.x - T[i], BODY.z - T[i + 1]) < 0.25) return;
  const k = (M.n % 60) * 2;
  T[k] = BODY.x;
  T[k + 1] = BODY.z;
  M.n++;
}
// the spot on your trail about `d` metres back, into MATE.ways
function mateBehind(d) {
  const M = MATE,
    T = M.trail;
  let x = BODY.x, z = BODY.z, left = d; // prettier-ignore
  for (let j = 1; j <= Math.min(M.n, 59); j++) {
    const i = ((M.n - j + 60) % 60) * 2,
      l = len2(T[i] - x, T[i + 1] - z);
    if (l >= left) {
      M.ways[0] = x + ((T[i] - x) * left) / l;
      M.ways[1] = z + ((T[i + 1] - z) * left) / l;
      return;
    }
    left -= l;
    x = T[i];
    z = T[i + 1];
  }
  M.ways[0] = x;
  M.ways[1] = z;
}
// is there room beside you on side s, there and a step on
function mateRoom(s) {
  const M = MATE, x = BODY.x - M.hz * s * M.set.side, z = BODY.z + M.hx * s * M.set.side; // prettier-ignore
  if (!clearAt(x, z, 0.24) || !clearAt(x + M.hx * 0.8, z + M.hz * 0.8, 0.22) || !clearAt((x + BODY.x) / 2, (z + BODY.z) / 2, 0.1)) return false;
  return M.v < 0.3 || clearAt(x + M.hx * 1.7, z + M.hz * 1.7, 0.22);
}
function mateTick(dt) {
  const M = MATE,
    p = M.p,
    B = BODY;
  if (!M.on || !p || p.hidden || p.sitting) return;
  const v = len2(B.vx, B.vz),
    c = Math.cos(B.yaw),
    s = Math.sin(B.yaw);
  M.v += (v - M.v) * (1 - Math.exp(-7 * dt));
  mateStep(false);
  // which way the two of you go: where your feet go; standing, it stays
  if (v > 0.35) {
    const k = 1 - Math.exp(-6 * dt), x = M.hx + (B.vx / v - M.hx) * k, z = M.hz + (B.vz / v - M.hz) * k, l = len2(x, z); // prettier-ignore
    if (l > 0.05) ((M.hx = x / l), (M.hz = z / l));
    else ((M.hx = -M.hz), (M.hz = M.hx));
  }
  const px = p.pos[0] - B.x, pz = p.pos[2] - B.z, d = len2(px, pz), across = -px * M.hz + pz * M.hx, along = px * M.hx + pz * M.hz; // prettier-ignore
  // his side of you is the one he is on; he changes it only when that one is shut and he is behind you
  if (Math.abs(across) > 0.45) M.side = across > 0 ? 1 : -1;
  const free = mateRoom(M.side);
  M.blocked = free ? 0 : M.blocked + dt;
  M.clear = free ? M.clear + dt : 0;
  if (!free && (M.blocked > 0.1 || M.mode === "")) {
    if (M.mode !== "behind" && along < -0.5 && mateRoom(-M.side)) M.side = -M.side;
    else M.mode = "behind";
  } else if (M.mode !== "beside" && M.clear > 0.45) M.mode = "beside";
  const T = M.path[0],
    beside = M.mode === "beside";
  let pace, go; // prettier-ignore
  const back = M.show && M.show.see ? -0.42 : M.set.back; // (showing you something he comes up level, so you see his arm)
  if (beside) {
    const x = B.x - M.hz * M.side * M.set.side - M.hx * back, z = B.z + M.hx * M.side * M.set.side - M.hz * back; // where he should be
    const err = len2(x - p.pos[0], z - p.pos[2]),
      lag = (x - p.pos[0]) * M.hx + (z - p.pos[2]) * M.hz,
      lead = M.v > 0.25 ? 0.7 + M.v * 0.6 : 0;
    T[0] = x + M.hx * lead;
    T[1] = z + M.hz * lead;
    pace = M.v > 0.25 ? clamp(M.v + lag * 1.4, 0, 3.6) : clamp(err * 1.6, 0.35, 1.3);
    go = M.v > 0.25 || err > (p.path ? 0.16 : 0.55);
  } else {
    mateBehind(M.v > 0.25 ? 0.7 : M.set.behind); // (while you walk he aims nearer, or he would fall back)
    const err = len2(M.ways[0] - p.pos[0], M.ways[1] - p.pos[2]);
    T[0] = M.ways[0];
    T[1] = M.ways[1];
    pace = clamp(M.v + (d - M.set.behind) * 1.5, 0, 3.6);
    go = d > M.set.behind + (p.path ? 0.1 : 0.4) && err > 0.12;
    if (d > M.set.behind + 0.5) pace = Math.max(pace, 0.8);
  }
  // never through the strip before you: if his way leads across it he waits until you have gone by
  const tx = T[0] - p.pos[0], tz = T[1] - p.pos[2], tl = len2(tx, tz) || 1, nx = px + (tx / tl) * 0.5, nz = pz + (tz / tl) * 0.5; // prettier-ignore
  const before = px * c + pz * s, off = Math.abs(-px * s + pz * c), next = nx * c + nz * s, offN = Math.abs(-nx * s + nz * c); // prettier-ignore
  if (next > 0.15 && next < 3 && offN < 0.62 && (offN < off || before < 0.15)) go = false;
  // too far ahead of your shoulder: let you come up
  if (beside && M.v > 0.25 && along > 0.25 - back) pace = Math.min(pace, M.v * 0.5);
  if (go) {
    if (p.path !== M.path) personWalk(p, M.path, pace);
    p.leg = 0;
    p.pace = pace;
    if (pace > p.v) p.v = Math.min(pace, p.v + 1.6 * dt); // (he starts when you start)
  } else if (p.path === M.path) {
    p.path = null;
    p.v = 0;
  }
  if (!p.path && d < 2.5) p.face = B.yaw + clamp(turnTo(B.yaw, p.face), -0.45, 0.45); // (standing, he faces about where you face)
  // his eyes: with yours; to you for a moment now and then; on what he shows
  const L = M.look,
    e = Math.cos(B.pitch) * M.set.look;
  L[0] = B.x + c * e;
  L[1] = B.y + WALK.eye + Math.sin(B.pitch) * M.set.look;
  L[2] = B.z + s * e;
  M.glance -= dt;
  if (M.glance < -1.1) M.glance = 7 + 5 * Math.random();
  mateShows(dt);
  if (!M.show) p.look_ = M.glance < 0 && d < 3 ? "you" : L;
}
// things worth showing: shows [{ at: [x, z], r, see: [x, y, z] (what he points at; none: he only speaks), say, secs }], each once
function mateShows(dt) {
  const M = MATE,
    p = M.p;
  if (M.show) {
    const q = M.show;
    q.t += dt;
    if (q.t > (q.secs || 3.4)) {
      if (q.arm !== undefined) armRest(p, q.arm, 0.8);
      M.show = null;
    } else if (q.see) p.look_ = q.t < 0.9 || q.t > 2.4 || !q.see ? q.see : "you";
    return;
  }
  for (const q of M.shows) {
    if (q.t !== undefined || len2(q.at[0] - BODY.x, q.at[1] - BODY.z) > q.r) continue;
    if (len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) > 2.6) continue; // (he tells you when he is with you)
    if (TALK.on || HUD.bubbles.some(b => !b.gone && b.t > 0.4 && b.person !== p && b.person.pos && len2(b.person.pos[0] - BODY.x, b.person.pos[2] - BODY.z) < 5)) continue; // (not while others near you speak)
    q.t = 0;
    M.show = q;
    if (q.say) say(p, q.say, q.secs || 2.6);
    if (!q.see) return;
    const a = turnTo(p.yaw, Math.atan2(q.see[2] - p.pos[2], q.see[0] - p.pos[0])), i = a < 0 ? 0 : 1; // the arm on that side (0 left)
    if (Math.abs(a) > 1.9) return;
    q.arm = i;
    const arm = armTouch(p, i, o => mateArm(o, q, i), [0, -1, 0], 0.7, 0.12, "palm", [1, 0, 0]);
    q.f = arm.f;
    return;
  }
}
// where the hand of a pointing arm is: from the shoulder toward the thing, the arm nearly straight
function mateArm(o, q, i) {
  const p = MATE.p, k = p.k, y = p.yaw, sd = (i ? 1 : -1) * 0.21 * k, x = p.pos[0] - Math.sin(y) * sd, z = p.pos[2] + Math.cos(y) * sd, h = p.base + 1.4 * k; // prettier-ignore
  const dx = q.see[0] - x, dy = q.see[1] - h, dz = q.see[2] - z, l = len3(dx, dy, dz) || 1, far = 0.56 * k; // prettier-ignore
  if (q.f) vunit(vset(q.f, dx / l, dy / l, dz / l));
  return vset(o, x + (dx / l) * far, h + (dy / l) * far, z + (dz / l) * far);
}

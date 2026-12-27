// ===== steps and stairs under you: how high the floor is under each foot, and the slope your body takes over them =====
// Your body itself (08) stands on one step or the next: it is a round thing with a flat underside. What is drawn is not: each foot stands on
// the tread it came down on (08c, 12b), and your hips and eyes go down the slope that the steps make (`BODY.lift` leads from the one to the other).
const TREAD = {
  near: null, // the solid things round you, looked up once by whoever asks (treadsNow)
  uneven: false, // is there anything but one flat floor under and round you
  down: 0, // how much of your way is stairs down, eased
  drop: 0.45, // deeper than this is no step but an edge: a foot over it is held as high as you are
  seat: 0.13, // how much less low you are on stairs, crouched
  sink: 0.1, // how far you go down in your knees on stairs, so that the lower foot reaches its step
  x: 0, // the spot treadFoot found, and how high it is
  z: 0,
  y: 0,
};
// look round you for floors at other heights than yours, before asking `treadAt`; true if there are any
function treadsNow() {
  const b = BODY, S = (TREAD.near = solidNear(b.x, b.z, 1.2)); // prettier-ignore
  TREAD.uneven = false;
  for (let i = 0; i < S.length; i++) {
    const s = S[i], y = s[4] - b.y; // prettier-ignore
    if (Math.abs(y) < 0.012 || y > 1.3 || y < -1.3 || s[4] - s[1] > 90) continue;
    if (b.x < s[0] - 1.2 || b.x > s[3] + 1.2 || b.z < s[2] - 1.2 || b.z > s[5] + 1.2) continue;
    return (TREAD.uneven = true);
  }
  return false;
}
// the highest floor at (x, z) that is no more than a step over y; -99: there is none
function treadUnder(x, z, y) {
  const S = TREAD.near;
  let top = -99;
  for (let i = 0; i < S.length; i++) {
    const s = S[i];
    if (s[4] > top && s[4] <= y && x >= s[0] && x <= s[3] && z >= s[2] && z <= s[5]) top = s[4];
  }
  return top;
}
// how high the floor is at (x, z), reached from where you are step by step: what you could not walk onto or down to does not count
function treadAt(x, z) {
  const b = BODY;
  if (!TREAD.uneven) return b.y;
  const far = len2(x - b.x, z - b.z), n = Math.max(1, Math.ceil(far / 0.14)); // prettier-ignore
  let y = treadUnder(b.x, b.z, b.y + 0.03);
  if (b.y - y > TREAD.drop) y = b.y;
  for (let i = 1; i <= n; i++) {
    const at = treadUnder(b.x + ((x - b.x) * i) / n, b.z + ((z - b.z) * i) / n, y + WALK.stepUp);
    if (y - at < TREAD.drop) y = at;
  }
  return y;
}
// how high a foot that stood at height y stands now: where it was. It goes along with a floor that moves, and is put on what is there when its own is gone
function treadStand(x, z, y) {
  const at = treadUnder(x, z, y + 0.06);
  return y - at < 0.1 ? at : treadAt(x, z);
}
// a place for a foot near (x, z) with the whole sole on one step, moved along the way (dx, dz) as little as it can; c, s: where it points.
// `deck`: who says how high the floor is. Into TREAD.x, z, y
function treadFoot(deck, x, z, dx, dz, c, s) {
  let best = 9;
  for (let i = 0; i < 7; i++) {
    const by = (i & 1 ? -1 : 1) * Math.ceil(i / 2) * 0.045,
      qx = x + dx * by,
      qz = z + dz * by,
      y = deck(qx, qz), // prettier-ignore
      toe = deck(qx + c * 0.17, qz + s * 0.17) - y,
      heel = deck(qx - c * 0.07, qz - s * 0.07) - y,
      bad = Math.max(toe * 2.5, -toe) + Math.max(heel * 2.5, -heel) + Math.abs(by) * 0.2; // (over an edge it may stand out a little, into a step not at all)
    if (bad < best) ((best = bad), (TREAD.x = qx), (TREAD.z = qz), (TREAD.y = y));
    if (bad < 1e-6) return;
  }
}
// how high your hips and eyes should think the floor is: the middle of the floor from a step behind you to a step before you, a little
// ahead when you go fast, for your body needs a moment. Also how much of your way is stairs (BODY.stairs, eased: steps are shorter there)
function treadSlope(dt) {
  const b = BODY, v = len2(b.vx, b.vz); // prettier-ignore
  if (v > 0.3) ((b.wayX = b.vx / v), (b.wayZ = b.vz / v));
  let y = 0, steep = 0, down = 0; // prettier-ignore
  if (treadsNow()) {
    const lead = Math.min(0.3, v * 0.07);
    let first = 0, last = 0; // prettier-ignore
    for (let i = -2; i < 3; i++) {
      const by = lead + i * 0.15, at = treadAt(b.x + b.wayX * by, b.z + b.wayZ * by); // prettier-ignore
      y += at / 5;
      if (i === -2) first = at;
      last = at;
    }
    steep = Math.abs(last - first) > 0.2 ? 1 : 0;
    down = last < first ? steep : 0;
  } else y = b.y;
  b.stairs += (steep - b.stairs) * (1 - Math.exp(-9 * dt));
  TREAD.down += (down - TREAD.down) * (1 - Math.exp(-9 * dt));
  return y + b.stairs * (TREAD.seat * b.low - TREAD.sink * Math.min(1, v) * (1 - b.low)); // (and your knees are bent more there; low, your seat and knees stay clear of the steps behind and before you)
}

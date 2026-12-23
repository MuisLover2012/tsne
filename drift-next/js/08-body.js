// ===== body: you. Walking, looking, and not going through things. Steps of 1/120 s, drawn in between =====
const BODY = {
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  r: 0.24,
  tall: 1.78,
  low: 0,
  step: 0,
  eye: 1.66,
  ground: true,
  old: [0, 0, 0],
};
const WALK = { speed: 1.9, run: 3.6, crouch: 1, grip: 14, stepUp: 0.32, eye: 1.66, eyeLow: 1.02, bob: 0.018, stride: 0.72 };
const KEYS = {};
function bodyPlace(x, z, yaw) {
  Object.assign(BODY, { x, y: 0, z, yaw, pitch: 0, vx: 0, vy: 0, vz: 0, old: [x, 0, z] });
}
// push the body out of every solid box it overlaps, sideways
function bodyClear() {
  const b = BODY,
    top = b.y + lerp(b.tall, 1.15, b.low);
  for (let k = 0; k < 3; k++)
    for (const s of solidNear(b.x, b.z)) {
      if (s[4] <= b.y + WALK.stepUp || s[1] >= top) continue;
      const nx = clamp(b.x, s[0], s[3]),
        nz = clamp(b.z, s[2], s[5]);
      let dx = b.x - nx,
        dz = b.z - nz,
        d = Math.hypot(dx, dz);
      if (d >= b.r) continue;
      if (d < 1e-6) {
        const o = [b.x - s[0], s[3] - b.x, b.z - s[2], s[5] - b.z],
          i = o.indexOf(Math.min(...o));
        [dx, dz] = [[-1, 0], [1, 0], [0, -1], [0, 1]][i]; // prettier-ignore
        b.x += dx * (o[i] + b.r);
        b.z += dz * (o[i] + b.r);
      } else {
        b.x += (dx / d) * (b.r - d);
        b.z += (dz / d) * (b.r - d);
        const into = (b.vx * dx + b.vz * dz) / d;
        if (into < 0) ((b.vx -= (into * dx) / d), (b.vz -= (into * dz) / d));
      }
    }
}
// how high the floor is under the body
function bodyFloor() {
  const b = BODY;
  let y = -9;
  for (const s of solidNear(b.x, b.z)) {
    if (s[4] > b.y + WALK.stepUp || s[4] < y) continue;
    if (Math.hypot(b.x - clamp(b.x, s[0], s[3]), b.z - clamp(b.z, s[2], s[5])) < b.r * 0.8) y = s[4];
  }
  return y;
}
function bodyStep(dt) {
  const b = BODY,
    f = (KEYS.KeyW ? 1 : 0) - (KEYS.KeyS ? 1 : 0),
    s = (KEYS.KeyD ? 1 : 0) - (KEYS.KeyA ? 1 : 0),
    n = Math.hypot(f, s) || 1,
    fast = KEYS.ShiftLeft && f > 0 && !KEYS.KeyC,
    v = lerp(fast ? WALK.run : WALK.speed, WALK.crouch, b.low),
    c = Math.cos(b.yaw),
    q = Math.sin(b.yaw),
    k = 1 - Math.exp(-WALK.grip * dt);
  b.old = [b.x, b.y, b.z];
  b.vx += (((c * f - q * s) / n) * v - b.vx) * k;
  b.vz += (((q * f + c * s) / n) * v - b.vz) * k;
  b.low = clamp(b.low + (KEYS.KeyC ? dt : -dt) * 5, 0, 1);
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  bodyClear();
  const floor = bodyFloor();
  b.vy -= 14 * dt;
  b.y += b.vy * dt;
  b.ground = b.y <= floor + 0.02;
  if (b.y < floor) ((b.y = floor - b.y > 0.02 ? lerp(b.y, floor, 1 - Math.exp(-18 * dt)) : floor), (b.vy = 0));
  const went = Math.hypot(b.x - b.old[0], b.z - b.old[2]),
    was = Math.floor(b.step);
  b.step += went / WALK.stride / (fast ? 1.45 : 1);
  if (Math.floor(b.step) !== was && b.ground) sfx("step", null, fast ? 1 : 0.6);
}
// where your eyes are, `t` of the way from the last step to this one
function bodyCam(t) {
  const b = BODY,
    sp = Math.min(1, Math.hypot(b.vx, b.vz) / WALK.speed),
    w = b.step * Math.PI;
  return {
    eye: [
      lerp(b.old[0], b.x, t),
      lerp(b.old[1], b.y, t) + lerp(WALK.eye, WALK.eyeLow, smooth(b.low)) - Math.abs(Math.sin(w)) * WALK.bob * 2 * sp,
      lerp(b.old[2], b.z, t),
    ],
    yaw: b.yaw,
    pitch: b.pitch,
    roll: Math.cos(w) * 0.0022 * sp,
    fov: 1.12,
  };
}

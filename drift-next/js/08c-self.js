// ===== yourself: the plain body you see when you look down, and that throws your shadow: chest, hips, legs and boots =====
// It stands where 08-body says. A foot that carries you stays on its spot of deck; the other swings to the next one.
const SELF = { thigh: 0.44, shin: 0.43, ankle: 0.085, wide: 0.095, back: 0.13, parts: {}, vx: 1, vz: 0, turn: 0, on: false };
// what you wear, as a look (js/12a-looks.js): the thin night clothes, barefoot, and the work clothes from your locker
const WEARS = {
  night: { skin: "you", make: 3, top: "jersey", suit: [0.36, 0.4, 0.47], under: [0.36, 0.4, 0.47], dark: [0.31, 0.35, 0.42], hide: [0.3, 0.34, 0.41], bare: true },
  day: { skin: "you", make: 3, top: "jacket", suit: [0.23, 0.235, 0.31], under: [0.52, 0.48, 0.41], dark: [0.29, 0.22, 0.18], acc: [0.6, 0.34, 0.17], patch: [0.24, 0.19, 0.16], side: 1, knees: true, bootTop: 0.55 },
}; // prettier-ignore
const SELF_K = 1.035; // how much longer your legs and trunk are than BONE (12)
// the parts, one set for the night and one for the day, built as everybody's are: x left, y up along the bone, z ahead
function selfBuild(room) {
  const all = [],
    add = (name, wear, part, up, fill) => {
      const m = new Mover("self:" + part, room, [0, -9, 0]);
      Object.assign(m, { person: true, self: true, hidden: true, mat: matMove(0, -9, 0), wear, up, fill });
      fill(m, lookColours(WEARS[wear]));
      (SELF.parts[name] ||= []).push(m);
      all.push(m);
    },
    k = SELF_K;
  SELF.parts = {};
  for (const w in WEARS) {
    const o = WEARS[w];
    add("chest", w, "chest", BONE.waist * k - 0.03, (m, C) => buildChest(m, o, C, k, 1));
    add("hips", w, "hips", 0, (m, C) => buildPelvis(m, o, C, k, 1));
    // a head behind your eyes: you never see it, its shadow has it
    add("head", w, "head", 0, (m, C) => {
      bit(m, 0, -0.18, -0.17, 0.09, 0.18, 0.09, C.skin2);
      bit(m, 0, -0.03, -0.165, 0.13, 0.17, 0.14, C.skin2);
      bit(m, 0, 0.06, -0.17, 0.16, 0.13, 0.17, C.hair);
    });
    for (const s of [-1, 1]) {
      // (in a body's own frame the left side is 1)
      add("thigh" + s, w, "thigh" + -s, 0, (m, C) => buildThigh(m, o, C, k, 1, -s));
      add("shin" + s, w, "shin" + -s, 0, (m, C) => buildShin(m, o, C, k, 1));
      add("foot" + s, w, "foot" + -s, 0, (m, C) => buildFoot(m, C, 1));
    }
  }
  SELF.all = all;
}
// the same parts again, after your look changed (ownLook, 08b)
function selfShape() {
  for (const m of SELF.all || []) if (m.fill) ((m.list.length = 0), m.fill(m, lookColours(WEARS[m.wear])), (m.gpu = null));
}
// write a part's place: origin, then the way its y goes, the way ahead it faces (made square to y)
function selfPut(name, px, py, pz, ux, uy, uz, ax, ay, az, room) {
  const l = len3(ux, uy, uz) || 1;
  ux /= l;
  uy /= l;
  uz /= l;
  const d = ax * ux + ay * uy + az * uz;
  ax -= d * ux;
  ay -= d * uy;
  az -= d * uz;
  const k = len3(ax, ay, az) || 1;
  ax /= k;
  ay /= k;
  az /= k;
  for (const m of SELF.parts[name]) {
    m.hidden = m.wear !== HANDS.wear || !SELF.on;
    m.room = room;
    const M = m.mat;
    M[0] = uy * az - uz * ay;
    M[1] = uz * ax - ux * az;
    M[2] = ux * ay - uy * ax;
    M[4] = ux;
    M[5] = uy;
    M[6] = uz;
    M[8] = ax;
    M[9] = ay;
    M[10] = az;
    m.at[0] = M[12] = px + ux * m.up;
    m.at[1] = M[13] = py + uy * m.up;
    m.at[2] = M[14] = pz + uz * m.up;
  }
}
// a leg from the hip to the ankle; its knee goes the way k; foot: the way the toes point (f) and how far they dip
function selfLeg(s, hx, hy, hz, x, y, z, kx, ky, kz, fx, fz, dip, room) {
  let dx = x - hx,
    dy = y - hy,
    dz = z - hz,
    l = len3(dx, dy, dz) || 1;
  const T = SELF.thigh,
    H = SELF.shin,
    most = (T + H) * 0.999;
  dx /= l;
  dy /= l;
  dz /= l;
  l = Math.min(l, most);
  const a = (T * T - H * H + l * l) / (2 * l),
    o = Math.sqrt(Math.max(0, T * T - a * a)),
    d = kx * dx + ky * dy + kz * dz;
  kx -= d * dx;
  ky -= d * dy;
  kz -= d * dz;
  const n = len3(kx, ky, kz) || 1,
    x1 = hx + dx * a + (kx / n) * o,
    y1 = hy + dy * a + (ky / n) * o,
    z1 = hz + dz * a + (kz / n) * o,
    c = Math.cos(dip),
    q = Math.sin(dip);
  selfPut("thigh" + s, hx, hy, hz, hx - x1, hy - y1, hz - z1, kx, ky, kz, room);
  selfPut("shin" + s, x1, y1, z1, x1 - x, y1 - y, z1 - z, kx, ky, kz, room);
  selfPut("foot" + s, x, y, z, fx * q, c, fz * q, fx * c, -q, fz * c, room);
}
// one foot in its walk. u: 0 it lands, up to 2, when it lands again; L: ground between two footfalls. FOOT = [ahead of the hip, up, dip of the toes]
const FOOT = [0, 0, 0];
function selfStride(u, L, k) {
  const T = Math.min(L, 0.62), // it is on the deck for this much of the way
    on = T / L;
  if (u < on) {
    const t = u / on;
    FOOT[0] = T / 2 - u * L;
    FOOT[1] = smooth(clamp((t - 0.6) / 0.4, 0, 1)) * 0.075; // the heel comes up behind you
    FOOT[2] = lerp(-0.22 * (1 - smooth(Math.min(1, t * 6))), 0.5, smooth(clamp((t - 0.6) / 0.4, 0, 1)));
  } else {
    const t = (u - on) / (2 - on);
    FOOT[0] = lerp(-T / 2, T / 2, smooth(t));
    FOOT[1] = 0.075 * (1 - t) * (1 - t) + Math.sin(Math.PI * t) * (0.06 + (L - 0.6) * 0.16);
    FOOT[2] = lerp(0.5, -0.22, smooth(t));
  }
  for (let i = 0; i < 3; i++) FOOT[i] *= k;
}
// the whole of you, where it is this frame
function selfPlace(cam) {
  if (!SELF.all) return;
  if (SELF.among !== PLACE.movers) {
    // (opening a place clears its people out, and you with them: step back in)
    if (!PLACE.movers.includes(SELF.all[0])) PLACE.movers.push(...SELF.all);
    SELF.among = PLACE.movers;
  }
  const b = BODY,
    room = roomAt(cam.eye[0], cam.eye[1], cam.eye[2]) || PLACE.rooms[0];
  SELF.on = true;
  if (b.pose && b.pose.legs) return selfBed(cam, room);
  // your hips follow your eyes: at once as you walk; standing, only when you have turned well away, with small steps
  const turn = Math.atan2(Math.sin(b.yaw - (b.hip ?? b.yaw)), Math.cos(b.yaw - (b.hip ?? b.yaw))),
    pace = clamp(b.pace * 2.5, 0, 1);
  if (Math.abs(turn) > 0.65) SELF.turning = true;
  if (Math.abs(turn) < 0.05) SELF.turning = false;
  const dt = clamp(time - (SELF.t || time), 0, 0.1),
    go = pace > 0.2 ? 9 : SELF.turning ? 5 : 0;
  SELF.t = time;
  b.hip = (b.hip ?? b.yaw) + (Math.abs(turn) > 1.2 ? turn - Math.sign(turn) * 1.2 : 0) + turn * (1 - Math.exp(-go * dt));
  SELF.turn = lerp(SELF.turn, SELF.turning && pace < 0.2 ? 1 : 0, 1 - Math.exp(-10 * dt));
  const v = len2(b.vx, b.vz);
  if (v > 0.15) {
    const k = 1 - Math.exp(-12 * dt);
    SELF.vx += (b.vx / v - SELF.vx) * k;
    SELF.vz += (b.vz / v - SELF.vz) * k;
  }
  const c = Math.cos(b.hip),
    q = Math.sin(b.hip),
    cx = cam.eye[0],
    cz = cam.eye[2],
    floor = cam.eye[1] - lerp(WALK.eye, WALK.eyeLow, smooth(b.low)) + (0.5 + 0.5 * Math.cos(2 * Math.PI * b.step)) * WALK.bob * 2 * Math.min(1.5, b.pace) - b.lift, // prettier-ignore
    y0 = cam.eye[1] - 0.24, // the neck
    L = lerp(WALK.stride, WALK.runStride, clamp(b.pace - 1, 0, 1)) * (b.low > 0.5 ? 0.8 : 1),
    lean = clamp(b.pace - 1, 0, 1) * 0.06,
    F = SELF.feet || (SELF.feet = [0, 0, 0, 0, 0, 0]);
  // the feet first, then the hips as high as both legs let them
  let hy = floor + 0.95;
  const back = SELF.back + lean,
    low = smooth(b.low);
  for (let i = 0; i < 2; i++) {
    let u = (b.step + i) % 2;
    if (u < 0) u += 2;
    selfStride(u, L, pace);
    const st = i ? 0.02 : -0.01; // standing, one foot is a little ahead
    if (SELF.turn > 0.01) FOOT[1] += Math.max(0, Math.sin(time * 11 + i * Math.PI)) * 0.05 * SELF.turn;
    F[i * 3] = FOOT[0] + st * (1 - pace);
    F[i * 3 + 1] = floor + SELF.ankle + FOOT[1];
    F[i * 3 + 2] = FOOT[2];
    const reach = (SELF.thigh + SELF.shin) * 0.985,
      far = Math.abs(F[i * 3]) + low * 0.1;
    hy = Math.min(hy, F[i * 3 + 1] + Math.sqrt(Math.max(0.05, reach * reach - far * far)));
  }
  hy = Math.min(hy, lerp(hy, floor + 0.47, low));
  const lenY = Math.min(0.49, y0 - hy),
    sit = back + Math.sqrt(Math.max(0, 0.49 * 0.49 - lenY * lenY)) * (low > 0 ? low : 0.35), // crouched, your seat goes back and your chest forward
    hx = cx - c * sit,
    hz = cz - q * sit,
    nx = cx - c * SELF.back,
    nz = cz - q * SELF.back;
  selfPut("hips", hx, hy, hz, lerp(0, nx - hx, 0.5), 0.5, lerp(0, nz - hz, 0.5), c, 0, q, room);
  selfPut("chest", hx, hy + 0.03, hz, nx - hx, y0 - hy, nz - hz, c, 0, q, room);
  selfPut("head", cx, cam.eye[1], cz, 0, 1, 0, c, 0, q, room);
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      sx = -q * SELF.wide * s,
      sz = c * SELF.wide * s,
      a = F[i * 3],
      m = low * 0.12 * s; // crouched, one foot stands ahead of the other
    selfLeg(s, hx + sx, hy, hz + sz, cx - c * back + sx + SELF.vx * a + c * (m + low * 0.05), F[i * 3 + 1], cz - q * back + sz + SELF.vz * a + q * (m + low * 0.05), c + sx, 0.15, q + sz, c + sx * 0.8, q + sz * 0.8, F[i * 3 + 2], room); // prettier-ignore
  }
}
// in bed, and out of it: hips and feet go along their own keys [time, hip x y z, foot x y z] (15-quest makes them)
function selfBed(cam, room) {
  const p = BODY.pose,
    K = p.legs,
    at = i => bodyPoseAt(K, p.t, i),
    yaw = handYaw(cam),
    c = Math.cos(yaw),
    q = Math.sin(yaw),
    hx = at(1),
    hy = at(2),
    hz = at(3),
    fx = at(4),
    fy = at(5),
    fz = at(6),
    flat = at(7), // 1: legs lie, knees and toes up; 0: feet on the deck
    D = handDown(yaw),
    nx = cam.eye[0] + D[0] * 0.24 - c * SELF.back * (1 - flat),
    ny = cam.eye[1] + D[1] * 0.24 - 0.09 * flat,
    nz = cam.eye[2] + D[2] * 0.24 - q * SELF.back * (1 - flat);
  BODY.hip = BODY.yaw;
  selfPut("chest", hx, hy, hz, nx - hx, ny - hy, nz - hz, c * (1 - flat), flat, q * (1 - flat), room);
  selfPut("hips", hx, hy, hz, nx - hx, ny - hy, nz - hz, c * (1 - flat), flat, q * (1 - flat), room);
  selfPut("head", cam.eye[0], cam.eye[1], cam.eye[2], -D[0], -D[1], -D[2], c * (1 - flat), flat, q * (1 - flat), room);
  if (flat > 0.3) for (const m of SELF.parts.head) m.hidden = true; // (lying, you would see your own neck)
  for (let s = -1; s < 2; s += 2) {
    const sx = -q * SELF.wide * s,
      sz = c * SELF.wide * s;
    selfLeg(s, hx + sx, hy, hz + sz, fx + sx, fy, fz + sz, c * 0.4, 1, q * 0.4, c, q, -flat * 1.1, room);
  }
}

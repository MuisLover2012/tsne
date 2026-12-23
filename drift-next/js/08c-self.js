// ===== yourself: the plain body you see when you look down, and that throws your shadow: chest, hips, legs and boots =====
// It stands where 08-body says. A foot that carries you stays on its spot of deck; the other swings to the next one.
const SELF = { thigh: 0.44, shin: 0.43, ankle: 0.085, wide: 0.095, back: 0.13, parts: {}, vx: 1, vz: 0, turn: 0, on: false };
const TROUSERS = { night: [[0.42, 0.47, 0.56], [0.34, 0.38, 0.47]], day: [[0.27, 0.2, 0.16], [0.2, 0.15, 0.13]] }; // prettier-ignore
const SHIRTS = { night: [[0.42, 0.47, 0.56], [0.52, 0.56, 0.63]], day: [[0.2, 0.2, 0.28], [0.14, 0.145, 0.21]] }; // prettier-ignore
const BOOT = [0.15, 0.12, 0.13],
  SOLE = [0.08, 0.07, 0.08];
// the parts, one set for the night and one for the day. Each hangs from its own zero: x ahead, y up along the bone, z right
function selfBuild(room) {
  const all = [],
    add = (name, wear, fill) => {
      const m = new Mover("self:" + name, room, [0, -9, 0]);
      Object.assign(m, { person: true, self: true, hidden: true, mat: matMove(0, -9, 0), wear });
      fill((x0, y0, z0, x1, y1, z1, c, kind = "cloth") => m.box(x0, y0, z0, x1, y1, z1, c, { kind, solid: false, wear: 0.15, rim: kind === "skin" ? 0 : undefined }));
      (SELF.parts[name] ||= []).push(m);
      all.push(m);
    };
  SELF.parts = {};
  for (const w of ["night", "day"]) {
    const day = w === "day",
      [T, T2] = TROUSERS[w],
      [S, S2] = SHIRTS[w];
    // from the belt (0) to the shoulders (0.48)
    add("chest", w, b => {
      b(-0.095, 0, -0.145, 0.085, 0.2, 0.145, S);
      b(-0.11, 0.2, -0.165, 0.1, 0.42, 0.165, S);
      b(-0.08, 0.42, -0.19, 0.06, 0.475, 0.19, S);
      if (day) {
        b(0.084, 0.0, -0.03, 0.103, 0.43, 0.03, [0.6, 0.57, 0.5]); // the pale shirt in the open jacket
        for (const s of [-1, 1]) {
          b(0.09, 0.02, s * 0.03, 0.112, 0.44, s * 0.055, S2);
          b(0.098, 0.27, s * 0.075, 0.11, 0.35, s * 0.14, S2); // breast pockets
        }
        b(-0.115, -0.05, -0.165, 0.1, 0.03, 0.165, [0.62, 0.34, 0.16]);
      } else {
        for (let i = 0; i < 4; i++) b(0.1, 0.06 + i * 0.1, -0.008, 0.108, 0.076 + i * 0.1, 0.008, S2);
        b(-0.1, -0.06, -0.155, 0.09, 0.01, 0.155, S);
      }
    });
    add("hips", w, b => {
      b(-0.105, -0.1, -0.155, 0.09, 0.07, 0.155, T);
      if (day) (b(-0.11, 0.02, -0.16, 0.096, 0.065, 0.16, BOOT, "rubber"), b(0.09, 0.02, -0.03, 0.105, 0.065, 0.03, RIM, "steel"));
    });
    // a head behind your eyes: you never see it, its shadow has it
    add("head", w, b => (b(-0.21, -0.27, -0.05, -0.13, -0.12, 0.05, SKIN2, "skin"), b(-0.23, -0.12, -0.085, -0.09, 0.12, 0.085, SKIN2, "skin"), b(-0.245, 0.02, -0.095, -0.095, 0.14, 0.095, [0.12, 0.09, 0.08])));
    for (const s of [-1, 1]) {
      add("thigh" + s, w, b => {
        b(-0.075, -0.2, -0.07, 0.07, 0.02, 0.07, T);
        b(-0.066, -SELF.thigh - 0.015, -0.062, 0.062, -0.2, 0.062, T);
        b(-0.04, -0.3, s * 0.06, 0.045, -0.14, s * 0.082, T2);
      });
      add("shin" + s, w, b => {
        b(-0.062, day ? -0.25 : -0.36, -0.057, 0.055, 0.03, 0.057, T);
        b(0.04, -0.05, -0.045, 0.066, 0.06, 0.045, T2); // the knee
        if (day) {
          b(-0.066, -SELF.shin - 0.01, -0.058, 0.056, -0.24, 0.058, BOOT, "rubber");
          b(-0.07, -0.27, -0.062, 0.06, -0.235, 0.062, SOLE, "rubber");
          b(0.05, -0.36, -0.045, 0.062, -0.345, 0.045, RIM, "steel");
        } else b(-0.04, -SELF.shin - 0.01, -0.037, 0.036, -0.35, 0.037, SKIN2, "skin");
      });
      add("foot" + s, w, b => {
        if (day) {
          b(-0.075, -SELF.ankle, -0.055, 0.2, -SELF.ankle + 0.025, 0.055, SOLE, "rubber");
          b(-0.07, -SELF.ankle + 0.025, -0.05, 0.075, 0.03, 0.05, BOOT, "rubber");
          b(0.075, -SELF.ankle + 0.025, -0.048, 0.19, -0.01, 0.048, [0.19, 0.15, 0.16], "rubber");
          for (let i = 0; i < 3; i++) b(0.075 + i * 0.03, -0.01, -0.03, 0.085 + i * 0.03, 0.0, 0.03, SOLE, "rubber");
        } else {
          b(-0.055, -SELF.ankle, -0.035, 0.1, -0.02, 0.035, SKIN2, "skin");
          b(0.1, -SELF.ankle, -0.043, 0.15, -0.045, 0.043, SKIN, "skin");
          for (let i = 0; i < 4; i++) b(0.15, -SELF.ankle, -0.04 + i * 0.0205, 0.17, -0.052, -0.024 + i * 0.0205, SKIN, "skin");
        }
      });
    }
  }
  SELF.all = all;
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
    M[0] = ax;
    M[1] = ay;
    M[2] = az;
    M[4] = ux;
    M[5] = uy;
    M[6] = uz;
    M[8] = ay * uz - az * uy;
    M[9] = az * ux - ax * uz;
    M[10] = ax * uy - ay * ux;
    m.at[0] = M[12] = px;
    m.at[1] = M[13] = py;
    m.at[2] = M[14] = pz;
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

// ===== yourself: the plain body you see when you look down, and that throws your shadow: chest, hips, legs and boots =====
// It stands where 08-body says. A foot that carries you stays on its spot of deck; the other swings to the next one.
// Your eyes sit in a head on a neck, as everybody's do (12): NECK says where that neck's joint is from them, and `selfNod` (called by bodyCam)
// tips your eyes round it when you look down. `selfStand` works out neck, trunk and hips for a frame; arms (08b) hang from its shoulders.
const SELF = { k: 1.035, thigh: 0.435, shin: 0.435, ankle: 0.085, wide: 0.095, back: 0.1, parts: {}, vx: 1, vz: 0, turn: 0, on: false, fat: 0, w: 1, hk: 1.1, look: null, blink: 3, gaze: [0, 0], sh: [0.2, 0.3, -0.004], now: { mode: "", N: [0, 0, 0], U: [0, 1, 0], H: [0, 0, 0], yaw: 0, floor: 0, flat: 0, done: false }, cf: null }; // prettier-ignore
const NECK = { ahead: 0.1, up: 0.135, fwd: 0.1, drop: 0.075 }; // your eyes from the neck's joint; how far they go ahead and down as you look all the way down
// what you wear, as a look (js/12a-looks.js): the thin night clothes, barefoot, and the work clothes from your locker
const WEARS = {
  night: { skin: "you", make: 3, top: "jersey", suit: [0.36, 0.4, 0.47], under: [0.36, 0.4, 0.47], dark: [0.31, 0.35, 0.42], hide: [0.3, 0.34, 0.41], bare: true },
  day: { skin: "you", make: 3, top: "jacket", suit: [0.23, 0.235, 0.31], under: [0.52, 0.48, 0.41], dark: [0.29, 0.22, 0.18], acc: [0.6, 0.34, 0.17], patch: [0.24, 0.19, 0.16], side: 1, knees: true, bootTop: 0.55 },
}; // prettier-ignore
// your look for one set of clothes, in fine voxels, for you see it from near by. While you choose it before the mirror: as chosen so far (36-who)
function selfLook(w) {
  const night = w === "night",
    own = typeof whoLook !== "function" ? {} : WHO.on ? whoLookOf(WHO.me, night ? "night" : "day") : whoLook(night ? "night" : "day"),
    o = w === "" || night || w === "day" ? { ...own, skin: "you", bare: night } : { ...own, ...WEARS[w], fat: own.fat };
  o.make = "own";
  if (o.top === "coat") o.scarf = undefined;
  return o;
}
// how long and how broad you are: as tall as your eyes are high
function selfSize() {
  MAKES.own ||= { ...MAKES[3], body: 0.0125, bend: 0.8, boot: MAKES[3].boot * 1.14 }; // (make 3 in finer voxels: your own chest is a hand's breadth from your eyes)
  const k = (SELF.k = (WALK.eye / 1.66) * 1.1), // (a body of 12 has its eyes at 1.49 k)
    o = selfLook("day");
  SELF.w = [0.9, 1, 1.13][o.build ?? 1];
  SELF.thigh = BONE.thigh * k * 1.02;
  SELF.shin = BONE.shin * k * 1.02;
  SELF.wide = BONE.hipX * k;
  SELF.sh[0] = BONE.shoulderX * k * SELF.w * makeOf(o).sx * (o.broad ?? 1) + Math.max(0, fatOf(o)) * 0.02;
  SELF.sh[1] = 0.297 * k;
  SELF.hk = k * makeOf(o).head;
  SELF.fat = Math.max(0, fatOf(o));
  return k;
}
// the parts, one set for the night and one for the day, built as everybody's are: x left, y up along the bone, z ahead
function selfBuild(room) {
  const all = [],
    add = (name, wear, part, up, fill) => {
      const m = new Mover("self:" + part, room, [0, -9, 0]);
      Object.assign(m, { person: true, self: true, hidden: true, mat: matMove(0, -9, 0), wear, up, fill });
      fill(m, lookColours(selfLook(wear)));
      (SELF.parts[name] ||= []).push(m);
      all.push(m);
    },
    k = selfSize();
  SELF.parts = { head: [] }; // (what you wear on it comes there: 38-gear)
  // your own head: you see it in mirrors only (08d), its shadow always
  const iris = (C, b) => b.c === C.iris[0] || b.c === C.glint[0],
    skull = (name, f) => add(name, "", name, 0, (m, C) => ((m.ghost = 1), f(m, selfLook(""), C, SELF.hk)));
  skull("skull", buildHead);
  skull("eyes", (m, o, C, k) => (buildEyes(m, C, k), (m.list = m.list.filter(b => !iris(C, b)))));
  skull("iris", (m, o, C, k) => (buildEyes(m, C, k), (m.list = m.list.filter(b => iris(C, b)))));
  skull("mouth", buildMouth);
  for (const w in WEARS) {
    const part = f => (m, C) => f(m, selfLook(w), C); // (read again at every build: your look may have changed)
    add("chest", w, "chest", BONE.waist * k - 0.03, part((m, o, C) => buildChest(m, o, C, SELF.k, SELF.w)));
    add("hips", w, "hips", 0, part((m, o, C) => buildPelvis(m, o, C, SELF.k, SELF.w)));
    for (const s of [-1, 1]) {
      // (in a body's own frame the left side is 1)
      add("thigh" + s, w, "thigh" + -s, 0, part((m, o, C) => buildThigh(m, o, C, SELF.k, SELF.w, -s)));
      add("shin" + s, w, "shin" + -s, 0, part((m, o, C) => buildShin(m, o, C, SELF.k, SELF.w)));
      add("foot" + s, w, "foot" + -s, 0, (m, C) => buildFoot(m, C, SELF.k));
      add("arm" + s, w, "upperarm" + -s, 0, part((m, o, C) => buildUpper(m, o, C, SELF.k, SELF.w, -s)));
      // forearm and hand as a shadow only (you see the ones of 08b, which are drawn before your eyes)
      add("fore" + s, w, "forearm" + -s, 0, (m, C) => {
        m.ghost = 2;
        bit(m, 0, -0.12, 0, 0.09, 0.26, 0.09, C.top);
        bit(m, 0, -0.32, 0, 0.05, 0.16, 0.09, C.skin2);
      });
    }
  }
  SELF.all = all;
}
// the same parts again, after your look changed (ownLook, 08b)
function selfShape() {
  selfSize();
  runAll(selfSteps(() => true));
}
// the parts that `which` picks, built anew a little at a time; the old ones stay until all of them are whole
function* selfSteps(which) {
  const done = [];
  for (const m of SELF.all || []) {
    if (!m.fill || !which(m)) continue;
    const n = new Mover(m.name, m.room, [0, 0, 0]);
    LATER = [];
    try {
      m.fill(n, lookColours(selfLook(m.wear)));
    } finally {
      const jobs = LATER;
      LATER = null;
      n.jobs = jobs;
    }
    yield;
    for (const j of n.jobs) yield* j;
    done.push([m, n]);
  }
  for (const [m, n] of done) {
    m.list = n.list;
    if (n.bend !== undefined) m.bend = n.bend;
    if (n.flat !== undefined) m.flat = n.flat;
    m.gpu = null;
  }
}
// Where a part goes, handed on in PUT: a number given to a function that the browser has not folded in is put on the heap (IN in 12 does the same)
const PUT = new Float64Array(9);
// its origin; the way its y goes; the way ahead it faces
const putAt = (x, y, z) => ((PUT[0] = x), (PUT[1] = y), (PUT[2] = z)),
  putUp = (x, y, z) => ((PUT[3] = x), (PUT[4] = y), (PUT[5] = z)),
  putAhead = (x, y, z) => ((PUT[6] = x), (PUT[7] = y), (PUT[8] = z));
// the parts there is a left and a right one of: [left, right]
const [ARM_OF, FORE_OF, THIGH_OF, SHIN_OF, FOOT_OF] = ["arm", "fore", "thigh", "shin", "foot"].map(n => [n + "-1", n + "1"]);
// write a part's place: origin, then the way its y goes, the way ahead it faces (made square to y)
function selfPut(name, px, py, pz, ux, uy, uz, ax, ay, az, room) {
  (putAt(px, py, pz), putUp(ux, uy, uz), putAhead(ax, ay, az));
  selfPutIn(name, room);
}
// the same, with the place in PUT
function selfPutIn(name, room) {
  const px = PUT[0],
    py = PUT[1],
    pz = PUT[2];
  let ux = PUT[3],
    uy = PUT[4],
    uz = PUT[5],
    ax = PUT[6],
    ay = PUT[7],
    az = PUT[8];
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
  for (let mI = 0, mL = SELF.parts[name]; mI < mL.length; mI++) {
    const m = mL[mI];
    m.hidden = (m.wear !== "" && m.wear !== HANDS.wear) || !SELF.on;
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
  if (name === "chest" && SELF.parts.chest[0]) selfArms(SELF.parts.chest[0].mat, room);
}
// your arms from the shoulders of the chest at M to the elbows and hands that 08b has worked out for this frame
function selfArms(M, room) {
  const X = SELF.sh[0],
    Y = SELF.sh[1],
    Z = SELF.sh[2],
    f = (SELF.cf ||= { t: 0, s: { 1: [0, 0, 0], "-1": [0, 0, 0] } });
  f.t = time;
  for (let s = -1; s < 2; s += 2) {
    const h = HANDS.arms[s],
      S = f.s[s];
    for (let i = 0; i < 3; i++) S[i] = M[12 + i] - M[i] * X * s + M[4 + i] * Y + M[8 + i] * Z;
    const up = ARM_OF[s > 0 ? 1 : 0];
    if (!h || !SELF.parts[up]) continue;
    const E = h.frames.fore,
      dx = S[0] - E.p[0],
      dy = S[1] - E.p[1],
      dz = S[2] - E.p[2],
      l = len3(dx, dy, dz) || 1,
      L = BONE.upper * SELF.k,
      n = clamp(l / L, 0.75, 1.12), // (a shoulder gives a little; what is more starts away from it)
      q = (n * L) / l;
    // its inner side to the trunk: the way ahead of the chest is the way ahead of the arm
    putAt(E.p[0] + dx * q, E.p[1] + dy * q, E.p[2] + dz * q);
    putUp(dx, dy, dz);
    putAhead(M[8] + M[4] * 0.3, M[9] + M[5] * 0.3, M[10] + M[6] * 0.3);
    selfPutIn(up, room);
    for (let mI = 0, mL = SELF.parts[up]; mI < mL.length; mI++) {
      const m = mL[mI];
      for (let i = 4; i < 7; i++) m.mat[i] *= n;
    }
    putAt(E.p[0], E.p[1], E.p[2]);
    putUp(-E.x[0], -E.x[1], -E.x[2]);
    putAhead(E.y[0], E.y[1], E.y[2]);
    selfPutIn(FORE_OF[s > 0 ? 1 : 0], room);
  }
}
// your eyes tip round the neck as you look down; how far they went stays in C.nod
function selfNod(C, k = 1) {
  const n = (C.nod ||= [0, 0, 0]);
  if (typeof VIEW === "object") k *= 1 - VIEW.k;
  const a = 1 - Math.cos(Math.min(0, C.pitch)), // (hardly anything until you really look down)
    f = NECK.fwd * a * k,
    u = -NECK.drop * a * k;
  n[0] = Math.cos(C.yaw) * f;
  n[1] = u;
  n[2] = Math.sin(C.yaw) * f;
  for (let i = 0; i < 3; i++) C.eye[i] += n[i];
}
const NECK_UP = 0.345; // the neck's joint over the chest's own zero, which is at the waist (12 has 0.313; a little more neck here, for you see it from near by)
const TRUNK_LONG = () => (BONE.waist + NECK_UP) * SELF.k; // from the hips to the neck's joint
// chest and hips from the neck N down along the trunk (U: up), chest and hips looking their own ways: PUT_BY (chest, hips)
const PUT_BY = new Float64Array(6);
function selfTrunk(N, U, room) {
  const c = NECK_UP * SELF.k + SELF.parts.chest[0].up,
    h = TRUNK_LONG();
  putAt(N[0] - U[0] * c, N[1] - U[1] * c, N[2] - U[2] * c);
  putUp(U[0], U[1], U[2]);
  putAhead(PUT_BY[0], PUT_BY[1], PUT_BY[2]);
  selfPutIn("chest", room);
  putAt(N[0] - U[0] * h, N[1] - U[1] * h, N[2] - U[2] * h);
  putUp(U[0] * 0.5, 0.5 + U[1] * 0.5, U[2] * 0.5);
  putAhead(PUT_BY[3], PUT_BY[4], PUT_BY[5]);
  selfPutIn("hips", room);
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
  const w = s > 0 ? 1 : 0;
  (putAt(hx, hy, hz), putUp(hx - x1, hy - y1, hz - z1), putAhead(kx, ky, kz));
  selfPutIn(THIGH_OF[w], room);
  (putAt(x1, y1, z1), putUp(x1 - x, y1 - y, z1 - z), putAhead(kx, ky, kz));
  selfPutIn(SHIN_OF[w], room);
  (putAt(x, y, z), putUp(fx * q, c, fz * q), putAhead(fx * c, -q, fz * c));
  selfPutIn(FOOT_OF[w], room);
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
// where your neck, trunk and hips are this frame, before the arms are placed (08b calls it, selfPlace goes on from it)
function selfStand(cam) {
  const S = SELF.now,
    b = BODY,
    n = cam.nod || ZERO3,
    ex = cam.eye[0] - n[0],
    ey = cam.eye[1] - n[1],
    ez = cam.eye[2] - n[2],
    dt = clamp(time - (SELF.t || time), 0, 0.1),
    away = (typeof HELM === "object" && HELM.on) || (typeof ADR === "object" && ADR.float && typeof adHere === "function" && adHere() && !b.pose);
  SELF.t = time;
  S.done = true;
  S.mode = away ? "away" : b.pose && b.pose.legs ? "keys" : "walk";
  if (away) return S;
  const busy = (FIGHT.on && typeof gunNow === "function" && GUN.id && gunNow()) || (HANDS.arms[1] && (HANDS.arms[1].goal || HANDS.arms[-1].goal));
  // your hips follow your eyes: at once as you walk; standing, only when you have turned well away, with small steps
  const turn = turnTo(b.hip ?? b.yaw, b.yaw),
    pace = clamp(b.pace * 2.5, 0, 1);
  if (Math.abs(turn) > 0.6) SELF.turning = true;
  if (Math.abs(turn) < 0.05) SELF.turning = false;
  const go = pace > 0.2 ? 9 : SELF.turning ? 5 : 0;
  b.hip = (b.hip ?? b.yaw) + (Math.abs(turn) > 0.95 ? turn - Math.sign(turn) * 0.95 : 0) + turn * (1 - Math.exp(-go * dt));
  SELF.turn = lerp(SELF.turn, SELF.turning && pace < 0.2 ? 1 : 0, 1 - Math.exp(-10 * dt));
  // the chest goes halfway with your head, and all the way when your hands are at something
  SELF.with = lerp(SELF.with ?? 0.5, busy ? 0.92 : 0.45, 1 - Math.exp(-8 * dt));
  if (S.mode === "keys") {
    const K = b.pose.legs,
      at = i => bodyPoseAt(K, b.pose.t, i),
      yaw = handYaw(cam),
      c = Math.cos(yaw),
      q = Math.sin(yaw),
      flat = at(7),
      D = handDown(yaw);
    b.hip = b.yaw;
    S.yaw = S.hipYaw = yaw;
    S.flat = flat;
    S.N[0] = ex + D[0] * NECK.up - c * NECK.ahead * (1 - flat);
    S.N[1] = ey + D[1] * NECK.up - 0.09 * flat;
    S.N[2] = ez + D[2] * NECK.up - q * NECK.ahead * (1 - flat);
    const x = S.N[0] - at(1),
      y = S.N[1] - at(2),
      z = S.N[2] - at(3),
      l = len3(x, y, z) || 1;
    S.U[0] = x / l;
    S.U[1] = y / l;
    S.U[2] = z / l;
    S.floor = Math.min(at(5), at(2)) - SELF.ankle;
  } else {
    S.flat = 0;
    S.hipYaw = b.hip;
    S.yaw = b.hip + turnTo(b.hip, b.yaw) * SELF.with;
    const c = Math.cos(b.yaw),
      q = Math.sin(b.yaw),
      hc = Math.cos(b.hip),
      hq = Math.sin(b.hip),
      low = smooth(b.low),
      run = clamp(b.pace - 1, 0, 1),
      long = TRUNK_LONG(),
      N = S.N;
    S.floor = ey - lerp(WALK.eye, WALK.eyeLow, low) + (0.5 + 0.5 * Math.cos(2 * Math.PI * b.step)) * WALK.bob * 2 * Math.min(1.5, b.pace) - b.lift;
    N[0] = ex - c * NECK.ahead;
    N[1] = ey - NECK.up;
    N[2] = ez - q * NECK.ahead;
    // how far the hips can be up, and so how far the trunk bends: crouched, your seat goes back and your chest forward
    const slide = MOVE.kind === "slide",
      seat = Math.max(0.3, N[1] - S.floor - long + 0.005),
      up = low > 0 || slide ? lerp(seat, Math.max(seat, 0.44 * SELF.k), low) : seat,
      y = clamp(N[1] - S.floor - up, 0.2, long),
      over = Math.sqrt(Math.max(0, long * long - y * y)) * (slide ? -1 : 1) + run * 0.07 + Math.min(1, b.pace) * 0.012;
    S.U[0] = (hc * over) / long;
    S.U[1] = y / long;
    S.U[2] = (hq * over) / long;
    const l = len3(S.U[0], S.U[1], S.U[2]);
    for (let i = 0; i < 3; i++) S.U[i] /= l;
  }
  for (let i = 0; i < 3; i++) S.H[i] = S.N[i] - S.U[i] * TRUNK_LONG();
  return S;
}
// a part of your head at HEAD_IN: x left, y up, z ahead of the middle between your eyes; HEAD_AT: where that is and its axes
const HEAD_AT = { p: new Float64Array(3), x: new Float64Array(3), y: new Float64Array(3), z: new Float64Array(3) },
  HEAD_IN = new Float64Array(3),
  headIn = (x, y, z) => ((HEAD_IN[0] = x), (HEAD_IN[1] = y), (HEAD_IN[2] = z));
function headPut(name, squash, lying, room) {
  const { p, x, y, z } = HEAD_AT,
    a = HEAD_IN[0],
    b = HEAD_IN[1],
    c = HEAD_IN[2];
  putAt(p[0] + x[0] * a + y[0] * b + z[0] * c, p[1] + y[1] * b + z[1] * c, p[2] + x[2] * a + y[2] * b + z[2] * c);
  putUp(y[0], y[1], y[2]);
  putAhead(z[0], z[1], z[2]);
  selfPutIn(name, room);
  if (squash !== 1) for (let mI = 0, mL = SELF.parts[name]; mI < mL.length; mI++) {
    const m = mL[mI];
    for (let i = 4; i < 7; i++) m.mat[i] *= squash;
  }
  if (lying) for (let mI = 0, mL = SELF.parts[name]; mI < mL.length; mI++) {
    const m = mL[mI];
    m.hidden = true;
  }
}
// your head round your eyes: it turns with them, most of the way down and up. SELF.look { yaw, pitch }: another way (36-who, before the mirror)
function selfHead(cam, lying, room) {
  const L = SELF.look || cam,
    yaw = L.yaw,
    pitch = SELF.look ? L.pitch : cam.pitch * 0.7,
    cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    k = SELF.hk,
    e = cam.eye,
    H = HEAD_AT;
  (vset(H.x, sy, 0, -cy), vset(H.y, -cy * sp, cp, -sy * sp), vset(H.z, cy * cp, sp, sy * cp), vset(H.p, e[0], e[1], e[2]));
  if (time > SELF.blink + 0.13 || time < SELF.blink - 9) SELF.blink = time + 1.6 + Math.random() * 3.6;
  const shut = time > SELF.blink ? 0.16 : 1;
  headIn(0, -0.124 * k, -0.093 * k);
  headPut("skull", 1, lying, room);
  headIn(0, 0, 0);
  headPut("eyes", shut, lying, room);
  headIn(SELF.gaze[0] * 0.0058 * k, SELF.gaze[1] * 0.0022 * k, 0);
  headPut("iris", shut, lying, room);
  headIn(0, -0.069 * k, 0.0055 * k);
  headPut("mouth", 1, lying, room);
  headIn(0, 0, 0.07 * k);
  headPut("head", 1, lying, room);
  for (const m of SELF.parts.head) m.ghost = 1;
}
const ZERO3 = [0, 0, 0];
// your shoulder (s: 1 right, -1 left) this frame, written into o; false if nobody has said where you are
function selfShoulder(o, s) {
  const S = SELF.now,
    X = SELF.sh[0],
    Y = SELF.sh[1],
    Z = SELF.sh[2];
  if (S.mode === "away" || !S.done) {
    if (!SELF.cf || Math.abs(time - SELF.cf.t) > 0.3) return false;
    return vecTo(o, SELF.cf.s[s]);
  }
  const c = Math.cos(S.yaw),
    q = Math.sin(S.yaw),
    d = NECK_UP * SELF.k - Y;
  // (on its back the chest looks up)
  for (let i = 0; i < 3; i++) o[i] = S.N[i] - S.U[i] * d + (i === 1 ? 0 : (i ? c : -q) * X * s);
  o[1] += Z * S.flat;
  return o;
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
    room = roomAt(cam.eye[0], cam.eye[1], cam.eye[2]) || PLACE.rooms[0],
    S = SELF.now.done ? SELF.now : selfStand(cam);
  S.done = false;
  SELF.on = true;
  const c = Math.cos(S.hipYaw),
    q = Math.sin(S.hipYaw),
    f = S.flat;
  PUT_BY[0] = Math.cos(S.yaw) * (1 - f);
  PUT_BY[2] = Math.sin(S.yaw) * (1 - f);
  PUT_BY[1] = PUT_BY[4] = f;
  PUT_BY[3] = c * (1 - f);
  PUT_BY[5] = q * (1 - f);
  selfTrunk(S.N, S.U, room);
  selfHead(cam, f > 0.3, room);
  if (S.mode === "keys") return selfKeys(c, q, f, room);
  const dt = clamp(time - (SELF.t2 || time), 0, 0.1),
    v = len2(b.vx, b.vz),
    pace = clamp(b.pace * 2.5, 0, 1),
    low = smooth(b.low),
    slide = MOVE.kind === "slide";
  SELF.t2 = time;
  if (v > 0.15) {
    const k = 1 - Math.exp(-12 * dt);
    SELF.vx += (b.vx / v - SELF.vx) * k;
    SELF.vz += (b.vz / v - SELF.vz) * k;
  }
  const air = FIGHT.on && !b.ground && MOVE.air > 0.08,
    L = lerp(WALK.stride, WALK.runStride, clamp(b.pace - 1, 0, 1)) * (b.low > 0.5 ? 0.8 : 1),
    H = S.H,
    bx = S.N[0], // (your feet stand under your neck, however your hips lean)
    bz = S.N[2],
    reach = (SELF.thigh + SELF.shin) * 0.985;
  for (let i = 0; i < 2; i++) {
    const s = i ? 1 : -1,
      sx = -q * SELF.wide * s,
      sz = c * SELF.wide * s;
    let u = (b.step + i) % 2,
      x,
      y,
      z;
    if (u < 0) u += 2;
    selfStride(u, L, slide || air ? 0 : pace);
    if (slide || air) {
      const a = slide ? 0.5 + i * 0.22 : 0.12 * s;
      x = H[0] + sx + c * a;
      z = H[2] + sz + q * a;
      y = S.floor + SELF.ankle + (slide ? 0.05 : 0.2 + i * 0.12);
      FOOT[2] = slide ? -0.9 : 0.5;
    } else {
      const st = (i ? 0.035 : -0.02) * (1 - pace) + low * 0.12 * s + low * 0.03; // standing, one foot is a little ahead
      if (SELF.turn > 0.01) FOOT[1] += Math.max(0, Math.sin(time * 11 + i * Math.PI)) * 0.05 * SELF.turn;
      x = bx + sx * 1.12 + SELF.vx * FOOT[0] + c * st;
      z = bz + sz * 1.12 + SELF.vz * FOOT[0] + q * st;
      y = S.floor + SELF.ankle + FOOT[1];
    }
    // a foot left too far behind comes up on its toes: the leg does not get longer
    const dx = x - H[0] - sx,
      dz = z - H[2] - sz,
      far = len2(dx, dz),
      most = H[1] - Math.sqrt(Math.max(0.02, reach * reach - Math.min(far, reach * 0.97) ** 2));
    if (y < most) y = most;
    selfLeg(s, H[0] + sx, H[1], H[2] + sz, x, y, z, c + sx * (0.8 + low * 2.4), 0.15, q + sz * (0.8 + low * 2.4), c + sx * 1.5, q + sz * 1.5, FOOT[2], room);
  }
}
// in bed, out of it, and on a chair: feet go along their own keys [time, hip x y z, foot x y z, flat] (15-quest, 25-cards)
function selfKeys(c, q, flat, room) {
  const p = BODY.pose,
    H = SELF.now.H,
    at = i => bodyPoseAt(p.legs, p.t, i),
    fx = at(4),
    fy = at(5),
    fz = at(6);
  for (let s = -1; s < 2; s += 2) {
    const sx = -q * SELF.wide * s,
      sz = c * SELF.wide * s;
    selfLeg(s, H[0] + sx, H[1], H[2] + sz, fx + sx * 1.3, fy, fz + sz * 1.3, c * 0.4, 1, q * 0.4, c, q, -flat * 1.1, room);
  }
}

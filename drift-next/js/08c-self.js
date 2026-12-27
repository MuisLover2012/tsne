// ===== yourself: the plain body you see when you look down, and that throws your shadow: chest, hips, legs and boots =====
// It stands where 08-body says. A foot that carries you stays on its spot of deck; the other swings to the next one.
// Your eyes sit in a head on a neck, as everybody's do (12): NECK says where that neck's joint is from them, and `selfNod` (called by bodyCam)
// tips your eyes round it when you look down. `selfStand` works out neck, trunk and hips for a frame; arms (08b) hang from its shoulders.
const SELF = { k: 1.035, thigh: 0.435, shin: 0.435, ankle: 0.085, wide: 0.095, back: 0.1, parts: {}, on: false, fat: 0, w: 1, hk: 1.1, look: null, blink: 3, gaze: [0, 0], sh: [0.2, 0.3, -0.004], now: { mode: "", N: [0, 0, 0], U: [0, 1, 0], H: [0, 0, 0], yaw: 0, floor: 0, flat: 0, done: false }, cf: null }; // prettier-ignore
const NECK = { ahead: 0.1, up: 0.135, fwd: 0.1, drop: 0.075, back: 0.085 }; // your eyes from the neck's joint; how far they go ahead and down as you look all the way down; back: how far your chest draws back then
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
  o.nape = 0.036; // (your neck is a part of its own, as in 37: it leans from your collar to your skull)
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
  add("nape", "", "nape", 0, (m, C) => ((m.ghost = 1), buildNape(m, selfLook(""), C, SELF.k)));
  for (const w in WEARS) {
    const part = f => (m, C) => f(m, selfLook(w), C); // (read again at every build: your look may have changed)
    add("chest", w, "chest", BONE.waist * k - 0.03, part((m, o, C) => buildChest(m, o, C, SELF.k, SELF.w)));
    add("hips", w, "hips", 0, part((m, o, C) => buildPelvis(m, o, C, SELF.k, SELF.w)));
    for (const s of [-1, 1]) {
      // (in a body's own frame the left side is 1)
      add("thigh" + s, w, "thigh" + -s, 0, part((m, o, C) => buildThigh(m, o, C, SELF.k, SELF.w, -s)));
      add("shin" + s, w, "shin" + -s, 0, part((m, o, C) => buildShin(m, o, C, SELF.k, SELF.w)));
      add("foot" + s, w, "foot" + -s, 0, (m, C) => buildFoot(m, C, SELF.k));
      // the arms for mirrors and shadows (you see the ones of 08b, which are drawn before your eyes; in a mirror their forearms go on from these)
      add("arm" + s, w, "upperarm" + -s, 0, part((m, o, C) => ((m.ghost = 1), buildUpper(m, o, C, SELF.k, SELF.w, -s))));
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
  const inn = BODY.lean ? (0.022 + Math.max(0, X - 0.26) * 0.45) * BODY.lean.w : 0; // (leaning on your hands draws the shoulders in, broad ones more)
  for (let s = -1; s < 2; s += 2) {
    const h = HANDS.arms[s],
      S = f.s[s];
    for (let i = 0; i < 3; i++) S[i] = M[12 + i] - M[i] * (X - inn) * s + M[4 + i] * Y + M[8 + i] * Z;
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
  if (typeof VIEW === "object") k *= 1 - VIEW.k * (1 - VIEW.near);
  const a = 1 - Math.cos(Math.min(0, C.pitch)), // (hardly anything until you really look down)
    f = NECK.fwd * a * k,
    u = -NECK.drop * a * k;
  n[0] = Math.cos(C.yaw) * f;
  n[1] = u;
  n[2] = Math.sin(C.yaw) * f;
  for (let i = 0; i < 3; i++) C.eye[i] += n[i];
}
// lying down your head comes up off what it lies on to look along yourself: the eyes turn round the neck, `was` is how they looked up when that began.
// (so you look over your chest and never into your own collar)
function selfHeadUp(C, flat, was) {
  // (where the eyes are from the neck's joint, along the body and over it, for a head that looks 0.95 up)
  const n = (C.nod ||= [0, 0, 0]),
    x = -0.135,
    y = 0.106,
    a = was - 0.95,
    d = Math.min(C.pitch, was) - 0.95,
    e = (x * (Math.cos(d) - Math.cos(a)) - y * (Math.sin(d) - Math.sin(a))) * flat,
    u = (x * (Math.sin(d) - Math.sin(a)) + y * (Math.cos(d) - Math.cos(a))) * flat,
    yaw = bodyPoseAt(BODY.pose.keys, BODY.pose.t, 4);
  n[0] += Math.cos(yaw) * e;
  n[1] += u;
  n[2] += Math.sin(yaw) * e;
  C.eye[0] += Math.cos(yaw) * e;
  C.eye[1] += u;
  C.eye[2] += Math.sin(yaw) * e;
}
const NECK_UP = 0.345; // the neck's joint over the chest's own zero, which is at the waist (12 has 0.313; a little more neck here, for you see it from near by)
const TRUNK_LONG = () => (BONE.waist + NECK_UP) * SELF.k; // from the hips to the neck's joint
// chest and hips from the neck N down along the trunk (U: up), chest and hips looking their own ways: PUT_BY (chest, hips)
const PUT_BY = new Float64Array(6);
function selfTrunk(N, U, room) {
  const c = NECK_UP * SELF.k + SELF.parts.chest[0].up,
    H = SELF.now.H;
  putAt(N[0] - U[0] * c, N[1] - U[1] * c, N[2] - U[2] * c);
  putUp(U[0], U[1], U[2]);
  putAhead(PUT_BY[0], PUT_BY[1], PUT_BY[2]);
  selfPutIn("chest", room);
  putAt(H[0], H[1], H[2]);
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
// ---- your feet. Each stands on its own spot of deck until it is its turn; then it goes to where you will need it, and stands again ----
// Which turn it is, is BODY.step (08): the left foot lands at every even step, the right one at every odd one, just as you hear it and feel it (66).
// x, z, yaw: where its flat sole is; pitch: heel up (over 0) or toes up; up: how high over the deck; on: 0 it stands, to 1 on its way, -1 it hangs
// (a leap, a slide, a dodge); vx, vz, vu, vp: how fast all that goes, seen from your body; op, ou: what is left of the pitch and height it had when its
// way was changed (mix), let go little by little; dur: seconds its way takes, or 0 when it goes with your steps; from: its pitch as it left
const SELF_STAND = 1.12, SELF_LAND = 0.38; // a foot stands this many of two steps, and lands this much of one ahead of you
const selfFoot = s => ({ s, x: 0, z: 0, yaw: 0, pitch: 0, up: 0, on: 0, dur: 0, from: 0, high: 0, rate: 3, near: false, vx: 0, vz: 0, vu: 0, vp: 0, op: 0, ou: 0, mix: false, tx: 0, tz: 0, tyaw: 0, gy: 0, ty: 0, short: 0, over: 0, ankle: [0, 0, 0] });
SELF.feet = [selfFoot(-1), selfFoot(1)];
const SELF_GO = { x: 0, y: 0, z: 0, gy: 0, step: 0, dx: 1, dz: 0, v: 0, fore: 1, side: 0, on: false, run: 0, L: 0.74, px: 0, pz: 0, gx: 0, gz: 0 }; // this frame, for both feet
// where a foot should come down, `ahead`: so far on from here; into tx, tz, tyaw
function selfAim(f, ahead, S) {
  const G = SELF_GO, hc = Math.cos(S.hipYaw), hq = Math.sin(S.hipYaw), low = clamp(BODY.see.low, 0, 1), // prettier-ignore
    wide = SELF.wide * lerp(G.on ? 1.12 - G.run * 0.4 : 1.12, 1.5, low) * f.s,
    // (standing, one foot is a little ahead; crouched more so; stepping to the side one goes before the other)
    st = (G.on ? 0 : f.s > 0 ? 0.035 : -0.02) + low * 0.13 * f.s * (G.on ? 0.3 : 1) + f.s * G.side * 0.09,
    on = G.on ? ahead + lerp(SELF_LAND, 0.5, BODY.odd) * G.L * lerp(1, 0.5, G.run) * (1 - 0.6 * TREAD.down) : 0; // (down stairs right under you: a leg has to reach down as well)
  f.tx = G.px - hq * wide + hc * st + G.dx * on;
  f.tz = G.pz + hc * wide + hq * st + G.dz * on;
  f.tyaw = S.hipYaw + f.s * lerp(0.1, 0.32, low);
  f.ty = BODY.y;
  if (!TREAD.uneven) return;
  treadFoot(treadAt, f.tx, f.tz, BODY.wayX, BODY.wayZ, Math.cos(f.tyaw), Math.sin(f.tyaw));
  f.tx = TREAD.x;
  f.tz = TREAD.z;
  f.ty = TREAD.y;
}
// how far a standing foot is from where it should stand
const selfOff = f => len2(f.tx - f.x, f.tz - f.z) + Math.abs(turnTo(f.yaw, f.tyaw)) * 0.2;
// how high a foot is on its way, 0 to 1 to 0: it leaves softly, is highest a little before the middle, and is put down
const selfRise = t => Math.sin(Math.PI * t ** 0.8) * smooth(Math.min(1, t * 3.5));
// it leaves the deck; dur: by the clock, 0: with your steps
function selfLift(f, dur) {
  f.on = 1e-4;
  f.dur = dur;
  f.from = f.pitch;
  f.high = 0;
  f.near = false;
}
// both feet, one frame on
function selfFeet(S, dt) {
  const b = BODY, G = SELF_GO, see = b.see, M = MOVE, hc = Math.cos(S.hipYaw), hq = Math.sin(S.hipYaw), // prettier-ignore
    slide = M.kind === "slide",
    hang = FIGHT.on && (slide || (!b.ground && M.air > 0.06) || b.glide > 0),
    du = clamp(see.step - G.step, 0, 1);
  G.gx = see.x - G.x;
  G.gz = see.z - G.z;
  const jump = len2(G.gx, G.gz) > 0.9 || SELF.lost; // (you were put somewhere else)
  SELF.lost = false;
  G.gy = see.y - G.y;
  G.x = see.x;
  G.y = see.y;
  G.z = see.z;
  G.step = see.step;
  G.v = len2(b.vx, b.vz);
  G.on = G.v > 0.28 && !hang && !b.still;
  if (G.v > 0.1) ((G.dx = b.vx / G.v), (G.dz = b.vz / G.v));
  G.fore = G.dx * hc + G.dz * hq;
  G.side = G.on ? Math.abs(-G.dx * hq + G.dz * hc) : 0;
  G.run = clamp(FEEL.now[FE.RUN], 0, 1);
  G.L = bodyStride(see.pace, see.low);
  // (your feet are under your neck, however your hips lean)
  G.px = see.x - Math.cos(b.yaw) * NECK.ahead * 0.8;
  G.pz = see.z - Math.sin(b.yaw) * NECK.ahead * 0.8;
  treadsNow();
  if (jump)
    for (const f of SELF.feet) {
      selfAim(f, 0, S);
      f.gy = f.ty;
      f.x = f.tx;
      f.z = f.tz;
      f.yaw = f.tyaw;
      f.on = f.up = f.pitch = f.op = f.ou = f.vx = f.vz = f.vu = f.vp = 0;
    }
  else if (hang) for (const f of SELF.feet) selfHang(f, S, dt, slide);
  else {
    const stand = lerp(lerp(SELF_STAND, 1.02, b.odd), 0.8, G.run);
    for (let i = 0; i < 2; i++) {
      const f = SELF.feet[i], x = f.x, z = f.z, up = f.up, pitch = f.pitch; // prettier-ignore
      selfStep(f, SELF.feet[1 - i], (((see.step + i) % 2) + 2) % 2, du, stand, S, dt);
      if (dt < 1e-4) continue;
      f.vx = (f.x - x - G.gx) / dt;
      f.vz = (f.z - z - G.gz) / dt;
      f.vu = (f.up - up) / dt;
      f.vp = (f.pitch - pitch) / dt;
    }
  }
}
// one foot, one frame on. o: the other; u: 0 as it lands, 2 as it lands again; du: how far your steps went on; stand: how much of the two it stands
function selfStep(f, o, u, du, stand, S, dt) {
  const G = SELF_GO, b = BODY, see = b.see; // prettier-ignore
  // it was off the deck: down with it, now
  if (f.on < 0) ((f.on = 0.6), (f.dur = 0.13), (f.from = 0), (f.high = 0.01), (f.near = f.mix = true));
  if (f.on === 0) {
    selfAim(f, 0, S);
    const off = len2(f.x - G.px, f.z - G.pz);
    if (G.on) {
      // (the first step from standing leaves it further behind than the others: then it goes a little sooner)
      const late = (G.px - f.x) * G.dx + (G.pz - f.z) * G.dz > (stand - lerp(SELF_LAND, 0.5, b.odd) * lerp(1, 0.5, G.run)) * G.L + 0.02;
      if ((u >= (late ? Math.min(stand, 0.9) : stand) || (b.stairs > 0.3 && f.short > 0.02 && u > 0.65)) && u < 1.72 && (o.on === 0 || G.run > 0.15 || o.on > 0.8)) selfLift(f, 0);
      else if (off > 0.72 && (o.on === 0 || off > 0.95)) selfLift(f, 0.2); // (left behind by a sudden turn)
    } else if (o.on === 0) {
      selfAim(o, 0, S);
      const e = selfOff(f);
      if (e > 0.075 && e >= selfOff(o) - 0.01) selfLift(f, lerp(0.3, 0.22, clamp(Math.abs(b.hipV || 0) / 2.5, 0, 1)));
    }
  }
  if (f.on > 0) {
    // (you walk on: it goes with your steps from here, as far as they are)
    if (f.dur && G.on && u > stand && u < 1.85) ((f.dur = 0), (f.near = false), (f.mix = true), (f.on = Math.max(0.02, (u - stand) / (2 - stand))));
    if (!f.dur && !G.on) ((f.dur = clamp(1 / f.rate, 0.2, 0.45)), (f.near = f.on > 0.45)); // (you stopped: it comes down by itself, no faster than it went)
    const was = f.on;
    let to = f.dur ? was + dt / f.dur : was + ((1 - was) * du) / Math.max(du, 2 - u + du);
    f.rate = Math.max(1e-3, (to - was) / Math.max(dt, 1e-4));
    if (to >= 1 || (!f.dur && u < 0.6)) to = 1; // (its step is over)
    if (f.near) {
      // (right where it is by now; from there it steps back beside the other)
      f.tx = f.x;
      f.tz = f.z;
    } else selfAim(f, to === 1 ? 0 : f.dur ? G.v * (1 - to) * f.dur : (2 - u) * G.L, S);
    // as much of what is left of its way as its clock says: wherever that way ends by now, it never jumps
    const e0 = smooth(was), k = to === 1 ? 1 : (smooth(to) - e0) / (1 - e0); // prettier-ignore
    f.x += (f.tx - f.x) * k;
    f.z += (f.tz - f.z) * k;
    f.yaw += turnTo(f.yaw, f.tyaw) * k;
    // (from one step to another: up it is there before the edge, down it is past the edge first)
    if (f.near) f.ty = treadAt(f.x, f.z);
    const higher = f.ty - f.gy, way = t => (higher > 0 ? smooth(Math.min(1, t * 1.6)) : smooth(clamp((t - 0.25) / 0.75, 0, 1))), w0 = way(was); // prettier-ignore
    f.gy += higher * (to === 1 || w0 > 0.999 ? 1 : (way(to) - w0) / (1 - w0));
    // how high it goes: hardly over the deck in a walk, up behind you in a run
    const want = f.near ? 0 : G.on ? lerp(0.05, 0.2, G.run) : 0.045;
    f.high = f.high ? f.high + (want - f.high) * (1 - Math.exp(-12 * dt)) : want;
    const land = G.on ? lerp(-0.26, -0.1, G.run) * clamp(G.v / 1.1, 0, 1) * clamp(G.fore * 1.5, -0.8, 1) : 0;
    const up = selfRise(to) * f.high, pitch = f.from * (1 - smooth(Math.min(1, to * 1.7))) + land * smooth(clamp((to - 0.5) / 0.5, 0, 1)) + G.run * 0.75 * Math.sin(Math.PI * Math.min(1, to * 1.25)) * (1 - to);
    if (f.mix) ((f.op = f.pitch - pitch), (f.ou = (f.up - up) / (1 - was)), (f.mix = false));
    f.op *= Math.exp(-14 * dt);
    f.pitch = pitch + f.op;
    f.up = up + f.ou * (1 - to);
    // (over the edges on its way: as high as the highest step under it and just before it)
    if (TREAD.uneven) {
      const c = Math.cos(f.yaw), s = Math.sin(f.yaw), top = f.gy + 0.6, hi = Math.max(treadUnder(f.x - c * 0.09, f.z - s * 0.09, top), treadUnder(f.x + c * 0.17, f.z + s * 0.17, top), to < 0.8 ? treadUnder(f.x + c * 0.27, f.z + s * 0.27, top) : -99); // prettier-ignore
      f.over += (clamp(hi + 0.015 - f.gy - f.up, 0, 0.35) * smooth(clamp((1 - to) * 4, 0, 1)) - f.over) * (1 - Math.exp(-30 * dt));
      f.up += f.over;
    } else f.over = 0;
    f.on = to;
    if (to === 1) f.on = f.over = f.up = f.ou = f.op = 0;
    return;
  }
  // it stands: flat soon after it landed, and its heel comes up as you leave it behind; crouched, the one behind stands on its toes
  const back = (G.px - f.x) * Math.cos(f.yaw) + (G.pz - f.z) * Math.sin(f.yaw),
    want = Math.max(smooth(clamp((back - 0.14) / 0.5, 0, 1)) * 1.15 * clamp(see.pace * 2, 0, 1), selfHeel(f, S, back), f.s < 0 ? clamp(see.low, 0, 1) * 0.62 : 0);
  f.pitch += (want - f.pitch) * (1 - Math.exp(-(want > f.pitch ? 30 : 20) * dt));
  f.up = 0;
  f.gy = treadStand(f.x, f.z, f.gy);
  // (it cannot stay turned away from your hips by more than an ankle turns: it slips round on its ball)
  const askew = turnTo(f.tyaw, f.yaw);
  if (Math.abs(askew) > 1) f.yaw -= (askew - Math.sign(askew)) * (1 - Math.exp(-20 * dt));
}
// how far a heel has to come up so that the leg reaches: a leg does not get longer
function selfHeel(f, S, back) {
  if (back < 0) return 0;
  const hx = S.H[0] - Math.sin(S.hipYaw) * SELF.wide * f.s, hz = S.H[2] + Math.cos(S.hipYaw) * SELF.wide * f.s, reach = (SELF.thigh + SELF.shin) * 0.985; // prettier-ignore
  let was = 0;
  for (let a = 0; a < 1.15; a += 0.08) {
    footAnkle(f.ankle, SELF.k, f.x, f.z, f.yaw, a, f.gy);
    const d = len3(f.ankle[0] - hx, f.ankle[1] - S.H[1], f.ankle[2] - hz) - reach;
    if (d < 0) return a ? a - (0.08 * -d) / (was - d) : 0; // (in between the two tries)
    was = d;
  }
  return 1.15;
}
// a foot off the deck goes along with you: drawn up as you rise and reaching down as you come down, thrown ahead in a slide, wide in a dodge
function selfHang(f, S, dt, slide) {
  const G = SELF_GO, b = BODY, v = G.v, hc = Math.cos(S.hipYaw), hq = Math.sin(S.hipYaw), run = clamp((v - 1.5) / 2.5, 0, 1), // prettier-ignore
    dx = v > 0.4 ? G.dx : hc, dz = v > 0.4 ? G.dz : hq, wide = SELF.wide * 1.15 * f.s; // prettier-ignore
  let ahead, up, pitch, k;
  if (slide) ((ahead = f.s > 0 ? 0.66 : 0.36), (up = 0.03), (pitch = f.s > 0 ? -0.55 : -0.1), (k = 15));
  else if (!b.ground) {
    const lead = Math.floor(b.step) & 1 ? -f.s : f.s, rise = smooth(clamp((b.vy + 1.8) / 3.8, 0, 1)); // prettier-ignore
    ahead = lead * lerp(0.07, 0.3, run) + 0.04;
    up = lerp(0.006, lead > 0 ? 0.24 : 0.13, rise);
    pitch = lerp(0.04, lead > 0 ? 0.25 : 0.85, rise * (0.4 + 0.6 * run));
    k = 17;
  } else {
    const lead = Math.sign(-dx * hq + dz * hc) === f.s ? 1 : -1; // (the foot of that side goes first)
    ahead = lead * 0.27;
    up = 0.05;
    pitch = lead > 0 ? 0.05 : 0.6;
    k = 26;
  }
  // (springs without a bounce, that go on from how it was going; a foot that stood pushes off: it is the last to come)
  if (f.on === 0) ((f.vx = -b.vx), (f.vz = -b.vz));
  f.x += G.gx;
  f.z += G.gz;
  f.up += f.gy - BODY.see.y; // (off the deck it goes with you)
  f.gy = BODY.see.y;
  // (leaping off, a foot is the last of you to leave the deck: the leg stretches, then comes after you)
  if (!b.ground) f.up -= G.gy * clamp(b.vy / 2.2, 0, 1);
  const x = (S.H[0] + G.px) / 2 - hq * wide + dx * ahead, z = (S.H[2] + G.pz) / 2 + hc * wide + dz * ahead; // prettier-ignore
  springTo(f, "x", f, "vx", x, k, dt);
  springTo(f, "z", f, "vz", z, k, dt);
  springTo(f, "up", f, "vu", up, k, dt);
  springTo(f, "pitch", f, "vp", pitch, k, dt);
  f.yaw += turnTo(f.yaw, S.hipYaw + f.s * 0.08) * (1 - Math.exp(-k * dt));
  f.on = -1;
  f.over = 0;
}
// ---- a body that something else holds: a seat, no weight, a harness ----
// Whoever holds you adds a function to SELF_HOLDERS that gives, while it does, { yaw: the way your chest looks, hip: [x, y, z] where your hips want to be,
// feet: { 1: [x, y, z, dip], "-1": ... } your ankles, knee: [x, y, z] the way your knees go, spread: how far apart they do }, and otherwise null. Neck, trunk,
// shoulders, arms, head and legs then hang together as they do when you walk. Never place parts of your own body by hand (tools/rig.js finds it)
const SELF_HOLDERS = [];
function selfHeld(cam) {
  for (const f of SELF_HOLDERS) {
    const h = f(cam);
    if (h) return h;
  }
  return null;
}
// neck under your eyes, trunk from there to where the hips are held
function selfHeldTrunk(S, h, ex, ey, ez, cam) {
  const back = NECK.ahead + NECK.back * 0.6 * smooth(clamp((-cam.pitch - 0.3) / 0.75, 0, 1));
  S.flat = 0;
  S.yaw = S.hipYaw = h.yaw;
  S.floor = ey - WALK.eye;
  vset(S.N, ex - Math.cos(h.yaw) * back, ey - NECK.up, ez - Math.sin(h.yaw) * back);
  vset(S.U, S.N[0] - h.hip[0], S.N[1] - h.hip[1], S.N[2] - h.hip[2]);
  const l = len3(S.U[0], S.U[1], S.U[2]) || 1, long = TRUNK_LONG(); // prettier-ignore
  for (let i = 0; i < 3; i++) ((S.U[i] /= l), (S.H[i] = S.N[i] - S.U[i] * long));
  return S;
}
function selfHeldLegs(S, h, room) {
  const c = Math.cos(S.hipYaw), q = Math.sin(S.hipYaw), K = h.knee, w = h.spread || 0; // prettier-ignore
  for (let s = -1; s < 2; s += 2) {
    const f = h.feet[s], sx = -q * SELF.wide * s, sz = c * SELF.wide * s, hx = S.H[0] + sx, hy = S.H[1], hz = S.H[2] + sz; // prettier-ignore
    // (a leg does not get longer: a foot that is asked too far away comes as near as it reaches)
    const dx = f[0] - hx, dy = f[1] - hy, dz = f[2] - hz, r = Math.min(1, ((SELF.thigh + SELF.shin) * 0.992) / len3(dx, dy, dz)); // prettier-ignore
    selfLeg(s, hx, hy, hz, hx + dx * r, hy + dy * r, hz + dz * r, K[0] - q * s * w, K[1], K[2] + c * s * w, c, q, f[3], room);
  }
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
    held = selfHeld(cam);
  SELF.t = time;
  S.done = true;
  S.held = held;
  S.mode = held ? "held" : b.pose && b.pose.legs ? "keys" : "walk";
  if (held) return selfHeldTrunk(S, held, ex, ey, ez, cam);
  const busy = (FIGHT.on && typeof gunNow === "function" && GUN.id && gunNow()) || (HANDS.arms[1] && (HANDS.arms[1].goal || HANDS.arms[-1].goal));
  // your hips follow your eyes: at once as you walk; standing, only when you have turned well away, with small steps
  const turn = turnTo(b.hip ?? b.yaw, b.yaw),
    pace = clamp(b.pace * 2.5, 0, 1);
  if (Math.abs(turn) > 0.6) SELF.turning = true;
  if (Math.abs(turn) < 0.05) SELF.turning = false;
  const go = pace > 0.2 ? 15 : SELF.turning ? 8.5 : 0; // (a spring without a bounce)
  b.hip ??= b.yaw;
  b.hipV = go ? b.hipV || 0 : (b.hipV || 0) * Math.exp(-12 * dt);
  if (go) springTo(b, "hip", b, "hipV", b.hip + turnTo(b.hip, b.yaw), go, dt);
  else b.hip += b.hipV * dt;
  const far = turnTo(b.hip, b.yaw);
  if (Math.abs(far) > 0.95) b.hip += far - Math.sign(far) * 0.95;
  // walking askew your hips turn a good part of the way to where you go (or came from), and at every step a little with the leg that goes ahead
  const v = len2(b.vx, b.vz), aside = -b.vx * Math.sin(b.yaw) + b.vz * Math.cos(b.yaw), fore = b.vx * Math.cos(b.yaw) + b.vz * Math.sin(b.yaw), // prettier-ignore
    askew = v > 0.4 && b.ground && !b.pose ? clamp(Math.atan2(fore < -0.25 * v ? -aside : aside, Math.abs(fore)) * 0.6, -0.6, 0.6) * Math.min(1, v / 1.5) : 0,
    twist = b.pose || WHO.on ? 0 : Math.cos(Math.PI * b.see.step) * 0.07 * Math.min(1.4, b.see.pace) * clamp(fore * 2, -1, 1);
  SELF.askew = lerp(SELF.askew || 0, askew, 1 - Math.exp(-9 * dt));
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
    const sink = flat * smooth(clamp((0.4 - cam.pitch) / 0.7, 0, 1)), // (your chin is over your collar: the more you look down along yourself, the further that lies back)
      back = (NECK.ahead + NECK.back * smooth(clamp((-cam.pitch - 0.3) / 0.75, 0, 1))) * (1 - flat);
    S.N[0] = ex + D[0] * (NECK.up - 0.07 * sink) - c * back;
    S.N[1] = ey + D[1] * NECK.up - 0.09 * flat - 0.03 * sink;
    S.N[2] = ez + D[2] * (NECK.up - 0.07 * sink) - q * back;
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
    S.hipYaw = b.hip + SELF.askew + twist;
    S.yaw = b.hip + turnTo(b.hip, b.yaw) * SELF.with - twist * 0.6;
    const c = Math.cos(b.yaw),
      q = Math.sin(b.yaw),
      hc = Math.cos(b.hip),
      hq = Math.sin(b.hip),
      put = b.pose || WHO.on,
      low = put ? smooth(b.low) : clamp(b.see.low, 0, 1.02),
      pace = Math.min(1, put ? 0 : b.see.pace),
      run = clamp(FEEL.now[FE.RUN], 0, 1),
      long = TRUNK_LONG(),
      N = S.N;
    // (the deck is where your body stands; whatever your eyes do over it, your knees make up for it)
    S.floor = put ? ey - lerp(WALK.eye, WALK.eyeLow, low) - b.lift : b.see.base;
    // (looking down you draw your chest and belly in and back, so that you see your feet: the eyes stay where they are)
    const back = NECK.ahead + NECK.back * smooth(clamp((-cam.pitch - 0.45) / 0.75, 0, 1)) * (1 - clamp(low, 0, 1));
    N[0] = ex - c * back;
    N[1] = ey - NECK.up;
    N[2] = ez - q * back;
    // the lower you are, the further your seat goes back and your chest forward; in a slide you lie back instead. The hips are where that puts them
    const slide = smooth(clamp(GUN.slide, 0, 1)), // (eased: 21)
      bend = long * 0.63 * clamp(low, 0, 1) * (1 - 2 * slide),
      y = clamp(Math.min(Math.sqrt(long * long - bend * bend), N[1] - S.floor - 0.3), 0.2, long),
      over = (y < long * 0.77 ? Math.sqrt(long * long - y * y) * (1 - 2 * slide) : bend) + run * 0.09 + pace * 0.02;
    // (your hips go up and down with your steps more than your head does: down to the foot that lands, up over the one that stands)
    S.give = pace * lerp(0.006 + b.odd * 0.03 + 0.05 * (0.5 + 0.5 * Math.cos(2 * Math.PI * (b.see.step - 0.02))), 0.06, run) * (1 - low) + b.stairs * 0.045 * Math.min(1, pace * 1.5) * (1 - low);
    S.U[0] = (hc * over) / long;
    S.U[1] = y / long;
    S.U[2] = (hq * over) / long;
    const l = len3(S.U[0], S.U[1], S.U[2]);
    for (let i = 0; i < 3; i++) S.U[i] /= l;
    // (leaning on a thing: BODY.lean { N, U, yaw, w } says where your neck is and how your back lies, w of the way: 36c)
    const L = b.lean;
    if (L && L.w > 0) {
      for (let i = 0; i < 3; i++) ((N[i] = lerp(N[i], L.N[i], L.w)), (S.U[i] = lerp(S.U[i], L.U[i], L.w)));
      const m = len3(S.U[0], S.U[1], S.U[2]);
      for (let i = 0; i < 3; i++) S.U[i] /= m;
      S.yaw += turnTo(S.yaw, L.yaw) * L.w;
      S.hipYaw += turnTo(S.hipYaw, Math.atan2(-L.U[2], -L.U[0])) * L.w;
      S.floor = lerp(S.floor, b.y, L.w);
      S.give *= 1 - L.w;
    }
  }
  for (let i = 0; i < 3; i++) S.H[i] = S.N[i] - S.U[i] * TRUNK_LONG();
  if (S.mode === "walk") S.H[1] -= S.give;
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
  if (SELF.look) {
    // (looking another way than the picture: it still turns on your neck, not round the picture's eyes)
    const N = SELF.now.N,
      far = len2(e[0] - N[0], e[2] - N[2]);
    ((H.p[0] = N[0] + cy * far), (H.p[2] = N[2] + sy * far));
  }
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
  selfNape(lying, room);
}
// your neck: from the middle of the skull's underside down into the collar, however the two stand to each other
function selfNape(lying, room) {
  const S = SELF.parts.skull[0].mat,
    M = SELF.parts.chest[0].mat,
    k = SELF.k,
    a = 0.05 * SELF.hk,
    b = -0.02 * SELF.hk,
    x = S[12] + S[4] * a + S[8] * b,
    y = S[13] + S[5] * a + S[9] * b,
    z = S[14] + S[6] * a + S[10] * b,
    dx = x - M[12] - (M[4] * 0.27 - M[8] * 0.012) * k,
    dy = y - M[13] - (M[5] * 0.27 - M[9] * 0.012) * k,
    dz = z - M[14] - (M[6] * 0.27 - M[10] * 0.012) * k;
  putAt(x, y, z);
  putUp(dx, dy, dz);
  putAhead(M[8] + S[8], M[9] + S[9], M[10] + S[10]);
  selfPutIn("nape", room);
  const long = clamp(len3(dx, dy, dz) / (0.166 * k), 0.8, 1.3);
  for (let mI = 0, mL = SELF.parts.nape; mI < mL.length; mI++) {
    const m = mL[mI];
    for (let i = 4; i < 7; i++) m.mat[i] *= long;
    if (lying) m.hidden = true;
  }
}
const ZERO3 = [0, 0, 0];
// your shoulder (s: 1 right, -1 left) this frame, written into o; false if nobody has said where you are
function selfShoulder(o, s) {
  const S = SELF.now,
    X = SELF.sh[0],
    Y = SELF.sh[1],
    Z = SELF.sh[2];
  if (!S.done) {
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
  if (S.mode === "held") return selfHeldLegs(S, S.held, room);
  if (S.mode === "keys") return selfKeys(c, q, f, room);
  const dt = clamp(time - (SELF.t2 || time), 0, 0.1),
    H = S.H,
    low = clamp(b.see.low, 0, 1),
    reach = (SELF.thigh + SELF.shin) * 0.992;
  SELF.t2 = time;
  if (b.pose || WHO.on) (bodySee(1), (SELF.lost = true)); // (you were put here: your feet are under you)
  selfFeet(S, dt);
  for (const f of SELF.feet) {
    const s = f.s, sx = -q * SELF.wide * s, sz = c * SELF.wide * s, a = f.ankle; // prettier-ignore
    footAnkle(a, SELF.k, f.x, f.z, f.yaw, f.pitch, f.gy + f.up);
    // what is still out of reach comes nearer, straight to the hip: the leg does not get longer
    const dx = a[0] - H[0] - sx, dy = a[1] - H[1], dz = a[2] - H[2] - sz, l = len3(dx, dy, dz), k = Math.min(1, reach / l); // prettier-ignore
    f.short = l - reach; // (on stairs it is time to lift it)
    a[0] = H[0] + sx + dx * k;
    a[1] = H[1] + dy * k;
    a[2] = H[2] + sz + dz * k;
    const fx = Math.cos(f.yaw), fz = Math.sin(f.yaw), out = 0.8 + low * 2.4; // prettier-ignore
    selfLeg(s, H[0] + sx, H[1], H[2] + sz, a[0], a[1], a[2], c * 0.6 + fx * 0.4 + sx * out, 0.15, q * 0.6 + fz * 0.4 + sz * out, fx, fz, f.pitch, room);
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

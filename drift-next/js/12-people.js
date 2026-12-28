// ===== people: bodies of box limbs on real bones, how they stand, walk, sit, reach and look. Metres; a body's own frame is x left, y up, z forward =====
const PEOPLE = [];
// bone lengths of a 1.75 m body; a person of another height has all of them times `k`
const BONE = { hipX: 0.095, hip: 0.918, thigh: 0.42, shin: 0.42, ankle: 0.085, ball: 0.12, waist: 0.12, chest: 0.33, shoulderX: 0.228, neck: 0.425, upper: 0.29, fore: 0.27 }; // prettier-ignore
// where on a hand the contact is, [along the fingers, out of the palm]: flat palm, knuckles of a fist, finger tips, a thing held
const HAND = 0.8; // how big hands are built; the grips below and the holds (13) are measured on hands this size
const GRIP = { palm: [0.056, 0.0152], fist: [0.056, 0.045], pinch: [0.1, 0.024], needle: [0.136, 0.024], hold: [0.06, 0.0336] };
const CURLS = [0.05, 0.42, 0.65, 1];
// how someone stands when nothing is asked of them. on: the leg that has the weight (1 left, -1 right) and how far the hips go over it (shift);
// width: from the middle to each foot; free: the other foot [out, forward] and how far its heel is up; toe: how far the feet turn out;
// stoop: the back bent forward (under 0: the shoulders rest back); feet, hips: both feet and the hips moved forward (for leaning on a wall)
const STANCE = { on: 1, shift: 0.022, width: 0.108, free: [0.01, 0.035], heel: 0, toe: 0.09, stoop: 0, feet: 0, hips: 0 };
// where a hand with nothing to do can rest, on the chest's own frame (metres of a 1.75 body, x for the left hand): on the belt, in a
// pocket, on a strap, on a wall behind. "thigh" is the plain hanging arm
const HAND_RESTS = {
  belt: { pos: [0.165, 0.075, 0.165], f: [-0.5, -0.85, 0.15], n: [0, 0, -1], curl: 0.55 },
  pocket: { pos: [0.178, -0.036, 0.115], f: [-0.1, -1, 0.1], n: [-0.3, 0, -1], curl: 0.65 },
  strap: { pos: [0.085, 0.27, 0.17], f: [-0.6, 0.8, 0], n: [0, 0, -1], curl: 0.68 },
  wall: { pos: [0.23, -0.05, -0.135], f: [0, -1, 0], n: [0, 0, -1], curl: 0.15 },
};
// where a long coat's skirt begins and ends, metres under the hips
const SKIRT = [-0.05, -0.52];

// ---------- small vector work, everything written into arrays made once ----------
// (vectors are typed, and lengths are worked out by hand: a plain array and Math.hypot make new numbers on the heap every frame)
const v3 = (x = 0, y = 0, z = 0) => {
  const o = new Float64Array(3);
  o[0] = x;
  o[1] = y;
  o[2] = z;
  return o;
};
const len2 = (x, y) => Math.sqrt(x * x + y * y),
  len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
const vset = (o, x, y, z) => ((o[0] = x), (o[1] = y), (o[2] = z), o);
const vcopy = (o, a) => vset(o, a[0], a[1], a[2]);
const vadd = (o, a, b, s = 1) => vset(o, a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s);
const vmix = (o, a, b, t) => vset(o, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t);
const vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const vcross = (o, a, b) => vset(o, a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]);
function vunit(o) {
  const l = len3(o[0], o[1], o[2]) || 1;
  return vset(o, o[0] / l, o[1] / l, o[2] / l);
}
const vdist = (a, b) => len3(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const turnTo = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
// a frame: where its zero is and which ways its x, y and z point
const newFrame = () => ({ p: v3(), x: v3(1, 0, 0), y: v3(0, 1, 0), z: v3(0, 0, 1) });
// a point given in frame F, in the world
function toWorld(o, F, x, y, z) {
  return vset(o, F.p[0] + F.x[0] * x + F.y[0] * y + F.z[0] * z, F.p[1] + F.x[1] * x + F.y[1] * y + F.z[1] * z, F.p[2] + F.x[2] * x + F.y[2] * y + F.z[2] * z); // prettier-ignore
}
// a direction given in frame F, in the world
function dirWorld(o, F, x, y, z) {
  return vset(o, F.x[0] * x + F.y[0] * y + F.z[0] * z, F.x[1] * x + F.y[1] * y + F.z[1] * z, F.x[2] * x + F.y[2] * y + F.z[2] * z); // prettier-ignore
}
// a world direction as frame F sees it
const dirLocal = (o, F, x, y, z) => vset(o, x * F.x[0] + y * F.x[1] + z * F.x[2], x * F.y[0] + y * F.y[1] + z * F.y[2], x * F.z[0] + y * F.z[1] + z * F.z[2]); // prettier-ignore
const toLocal = (o, F, w) => dirLocal(o, F, w[0] - F.p[0], w[1] - F.p[1], w[2] - F.p[2]);
// Posing passes its numbers in `IN` and its vectors as they are: a number handed to a function that the browser has not folded in
// is put on the heap, and a pose makes hundreds of them
const IN = new Float64Array(6);
// the point IN (x, y, z) of frame F, in the world
function atIn(o, F) {
  pointOf(o, F, IN);
}
// the direction IN of frame F, in the world
function alongIn(o, F) {
  turnOf(o, F, IN);
}
// a point v of frame F, in the world
function pointOf(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = F.p[0] + F.x[0] * x + F.y[0] * y + F.z[0] * z;
  o[1] = F.p[1] + F.x[1] * x + F.y[1] * y + F.z[1] * z;
  o[2] = F.p[2] + F.x[2] * x + F.y[2] * y + F.z[2] * z;
}
// a direction v of frame F, in the world
function turnOf(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = F.x[0] * x + F.y[0] * y + F.z[0] * z;
  o[1] = F.x[1] * x + F.y[1] * y + F.z[1] * z;
  o[2] = F.x[2] * x + F.y[2] * y + F.z[2] * z;
}
// a world direction v as frame F sees it
function seenBy(o, F, v) {
  const x = v[0],
    y = v[1],
    z = v[2];
  o[0] = x * F.x[0] + y * F.x[1] + z * F.x[2];
  o[1] = x * F.y[0] + y * F.y[1] + z * F.y[2];
  o[2] = x * F.z[0] + y * F.z[1] + z * F.z[2];
}
// a child frame of P at IN[0..2], turned by IN[3..5]: pitch (top forward), yaw (to the left), roll (roll first)
function childOf(F, P) {
  pointOf(F.p, P, IN);
  const pitch = IN[3],
    yaw = IN[4],
    roll = IN[5];
  const X = F.x,
    Y = F.y,
    Z = F.z,
    PX = P.x,
    PY = P.y,
    PZ = P.z,
    cr = Math.cos(roll),
    sr = Math.sin(roll),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    cw = Math.cos(yaw),
    sw = Math.sin(yaw);
  const xx = cr * cw + sr * sp * sw,
    xy = sr * cp,
    xz = -cr * sw + sr * sp * cw,
    yx = -sr * cw + cr * sp * sw,
    yy = cr * cp,
    yz = sr * sw + cr * sp * cw,
    zx = cp * sw,
    zy = -sp,
    zz = cp * cw;
  // (written out, so no number is handed on: see frameBone)
  X[0] = PX[0] * xx + PY[0] * xy + PZ[0] * xz;
  X[1] = PX[1] * xx + PY[1] * xy + PZ[1] * xz;
  X[2] = PX[2] * xx + PY[2] * xy + PZ[2] * xz;
  Y[0] = PX[0] * yx + PY[0] * yy + PZ[0] * yz;
  Y[1] = PX[1] * yx + PY[1] * yy + PZ[1] * yz;
  Y[2] = PX[2] * yx + PY[2] * yy + PZ[2] * yz;
  Z[0] = PX[0] * zx + PY[0] * zy + PZ[0] * zz;
  Z[1] = PX[1] * zx + PY[1] * zy + PZ[1] * zz;
  Z[2] = PX[2] * zx + PY[2] * zy + PZ[2] * zz;
  return F;
}
const AIM = v3();
// a bone's frame: zero at `from`, its -y towards `to`, its z as near `front` as that allows
// (this and reach2 are written out number by number: posing calls them for every limb, and nothing here goes on the heap)
function frameBone(F, from, to, front) {
  const o = F.p,
    Y = F.y,
    Z = F.z,
    X = F.x;
  o[0] = from[0];
  o[1] = from[1];
  o[2] = from[2];
  let yx = from[0] - to[0],
    yy = from[1] - to[1],
    yz = from[2] - to[2];
  const l = Math.sqrt(yx * yx + yy * yy + yz * yz) || 1;
  ((yx /= l), (yy /= l), (yz /= l));
  const d = front[0] * yx + front[1] * yy + front[2] * yz;
  let zx = front[0] - yx * d,
    zy = front[1] - yy * d,
    zz = front[2] - yz * d;
  if (zx * zx + zy * zy + zz * zz < 1e-8) ((zx = yy), (zy = -yx), (zz = 0));
  const m = Math.sqrt(zx * zx + zy * zy + zz * zz) || 1;
  ((zx /= m), (zy /= m), (zz /= m));
  Y[0] = yx;
  Y[1] = yy;
  Y[2] = yz;
  Z[0] = zx;
  Z[1] = zy;
  Z[2] = zz;
  X[0] = yy * zz - yz * zy;
  X[1] = yz * zx - yx * zz;
  X[2] = yx * zy - yy * zx;
  return F;
}
// two bones a and b from S towards T, the joint bending towards `pole`: writes the joint and where the second bone ends. The bones never stretch
function reach2(S, T, bones, pole, joint, end) {
  const a = bones[0],
    b = bones[1];
  let ux = T[0] - S[0],
    uy = T[1] - S[1],
    uz = T[2] - S[2];
  const l = Math.sqrt(ux * ux + uy * uy + uz * uz),
    min = Math.abs(a - b) + 0.03,
    max = a + b - 0.0005,
    d = l < min ? min : l > max ? max : l;
  ((ux /= l || 1), (uy /= l || 1), (uz /= l || 1));
  const q = pole[0] * ux + pole[1] * uy + pole[2] * uz;
  let px = pole[0] - ux * q,
    py = pole[1] - uy * q,
    pz = pole[2] - uz * q;
  const m = Math.sqrt(px * px + py * py + pz * pz) || 1;
  ((px /= m), (py /= m), (pz /= m));
  let c = (a * a + d * d - b * b) / (2 * a * d);
  c = c < -1 ? -1 : c > 1 ? 1 : c;
  const n = Math.sqrt(1 - c * c);
  joint[0] = S[0] + ux * a * c + px * a * n;
  joint[1] = S[1] + uy * a * c + py * a * n;
  joint[2] = S[2] + uz * a * c + pz * a * n;
  end[0] = S[0] + ux * d;
  end[1] = S[1] + uy * d;
  end[2] = S[2] + uz * d;
}
// write a frame into a mover's matrix; `squash` shortens its y (eyes that shut)
function frameMat(mv, F, squash = 1) {
  const m = mv.mat;
  for (let k = 0; k < 3; k++) {
    m[k] = F.x[k];
    m[4 + k] = F.y[k] * squash;
    m[8 + k] = F.z[k];
    m[12 + k] = F.p[k];
  }
  m[15] = 1;
}

// ---------- a person ----------
// a mover for one part of someone, on the card
function partMover(p, name, fill) {
  const m = new Mover(p.id + ":" + name, p.room, p.spot),
    K = CARVED_BY;
  K.key = p.key + name + "/"; // (what this body's carvings are kept under: 12a)
  K.n = 0;
  fill(m);
  K.key = "";
  m.person = true;
  m.look = p.key + name; // (two with the same look have the same bytes on the card: moverSteps in 06 keeps them)
  m.who = p;
  m.part = name;
  m.mat = new Float32Array(16);
  m.mat.set(ONE);
  m.hidden = true; // (until the first pose says where it is: a body made in steps does not stand in the world piece by piece)
  if (p.trial) return m;
  PLACE.movers.push(m);
  p.movers.push(m);
  return m;
}
// every number of an object that begins as a whole one is made one with a fraction, once: else the browser changes the object's shape as
// it is first given one, and puts each number written to it on the heap from then on
const COUNTED = ["leg", "legAt", "lastFoot", "side", "talkPage", "on"];
function fractions(o) {
  for (const key in o) if (typeof o[key] === "number" && !COUNTED.includes(key)) { const v = o[key]; o[key] = v + 0.5; o[key] = v; } // prettier-ignore
  return o;
}
// one arm: where it is asked to be (goal), where it was when asked (from), where it is now (cur, in the chest's own frame)
function newArm(side) {
  return fractions({ side, bend: v3(0, 0, -1), bent: false, kind: "rest", pos: v3(), n: v3(), f: v3(), hasF: false, grip: GRIP.palm, curl: 0.35, t: 1, dur: 0.4, from: { w: v3(), f: v3(0, -1, 0), n: v3(-side, 0, 0), curl: 0.35 }, cur: { w: v3(side * 0.26, -0.22, 0.02), f: v3(0, -1, 0), n: v3(-side, 0, 0), curl: 0.35 }, sh: v3(), el: v3(), wr: v3(), touch: v3(), want: v3(), frame: newFrame(), fore: newFrame(), upper: newFrame(), err: 0, bulge: 0, spot: null, h: 0, fwd: 0, up: 0 }); // prettier-ignore
}
// one foot: where it stands (x, z, the way it points), or its swing from one place to the next
function newFoot(side) {
  return fractions({ side, x: 0, z: 0, yaw: 0, tx: 0, tz: 0, tyaw: 0, swing: 0, dur: 0.4, heel: 0, lift: 0, free: false, land: 0, strike: 0, gy: 0, ty: 0, fx: 0, fy: 0, fz: 0, fyaw: 0, fheel: 0, bend: 0.2, fbend: 0.2, stride: false, spent: false, over: -0.5, off: 1.15, vx: 0.5, vz: 0.5, vheel: 0.5, vbend: 0.5, sx: 0.5, sz: 0.5, sheel: 0.5, sbend: 0.5, ankle: v3(), hip: v3(), knee: v3(), end: v3(), frame: newFrame(), thigh: newFrame(), shin: newFrame() }); // prettier-ignore
}
// the small-box work of the parts just begun (12a), a little at a time; LATER is only set while a part is begun
function* laterSteps() {
  const jobs = LATER;
  LATER = null;
  yield;
  for (const j of jobs) yield* j;
  LATER = [];
}
// make someone: { id, name, look: {...}, x, z, yaw, y (the floor they are on, 0 if not given) }
const personMake = d => runAll(personSteps(d));
// `trial`: only carve the body, so that it is ready when the person comes (peopleReady below)
function* personSteps(d, trial) {
  const o = d.look;
  o.make ??= 2; // (everybody is built at make 2 unless their look says so)
  o.nape ??= 0.036; // (and everybody has a neck you can see: buildNape)
  const k = (o.h || 1.74) / 1.75,
    w = [0.9, 1, 1.13][o.build ?? 1],
    C = lookColours(o),
    M = makeOf(o), // (a heavy make: a larger head sunk in the collar, shoulders closer in under thick sleeves)
    hk = k * (M ? M.head : 1),
    sx = (M ? M.sx : 1) * (o.broad ?? 1),
    fat = M ? Math.max(0, fatOf(o)) : 0;
  const p = {
    hk, sx, fat, sink: M ? M.sink : 0, nape: o.nape || 0, key: JSON.stringify(o) + "/", trial,
    id: d.id, name: d.name || d.id, look: o, k, w,
    x: d.x, z: d.z, ox: 0, oz: 0, aside: false, asideX: 0, asideZ: 0, shyX: 0, shyZ: 0, held: 0, letting: false, letX: 0, letZ: 0, letIdle: 0, yaw: d.yaw || 0, face: d.yaw || 0, v: 0, speed: 0, path: null, leg: 0, legAt: 0, pace: 0.95, blocked: 0, waited: 0,
    base: d.y || 0, at: [d.x, d.y || 0, d.z], spot: [d.x, d.y || 0, d.z], pos: v3(d.x, d.y || 0, d.z), r: 0.26 + fat * 0.05, room: roomAt(d.x, 1 + (d.y || 0), d.z) || PLACE.rooms[0], movers: [], hidden: !!d.hidden,
    seat: null, sit: 0, sitting: false, free: null, crouch: 0, crouchWant: 0, lean: 0, leanWant: 0, leanV: 0, tilt: 0, tiltWant: 0, twist: 0, twistWant: 0,
    look_: null, lookAt: v3(), headYaw: 0, headPitch: 0, headVY: 0, headVP: 0, drop: 0, dropWant: 0, shut: false, blink: 2 + Math.random() * 4, nod: 0,
    gait: gaitOf(o, d.name), W: gaitNew(), ph: 0, stairs: false, t: Math.random() * 20, breath: 0, sway: 0, hipY: BONE.hip * k + (d.y || 0), moving: 0, lastFoot: 1, gap: 0,
    root: newFrame(), pelvis: newFrame(), chest: newFrame(), neck: newFrame(), eyes: newFrame(), mouth: newFrame(), talk: 0, talkNode: null, talkPage: -1,
    stance: { ...STANCE, ...d.stance }, turnIn: 0, leanIn: 0, prep: 0, prepSide: 0, readied: false, G: Float64Array.of(0, 2 + Math.random() * 3, 0, 0, 0, 0, 0, 0, 0, 0), seen: 0,
    hip: 0.2, legOut: 0.1, lapUp: 0.1, stretch: 0, bent: 0, hang: (BONE.shoulderX * w * sx + (M ? 0.02 : 0.005) + (o.long ? 0.032 : o.top === "coat" || o.top === "wrap" ? 0.018 : 0) + (M ? fat * 0.105 : (o.belly || 0) * 0.004)) * k,
    armBones: Float64Array.of(BONE.upper * k, BONE.fore * k), legBones: Float64Array.of(BONE.thigh * k, BONE.shin * k),
    arms: [newArm(1), newArm(-1)], feet: [newFoot(1), newFoot(-1)], parts: {}, head_: v3(), head: null, skirt: null, cloak: null, cloakV: 0.5, lines: undefined, voice: undefined, give: undefined, late: 0.5, useAt: null, endYaw: undefined, fromX: 0.5, fromZ: 0.5, // (all there from the start: see Lamp in 04)
  }; // prettier-ignore
  p.cloakV = p.late = p.fromX = p.fromZ = 0;
  fractions(p);
  for (const a of p.arms) {
    const r = HAND_RESTS[(p.stance.rest || [])[a.side > 0 ? 0 : 1]];
    if (r) a.spot = { pos: v3(r.pos[0] * a.side * w * k, r.pos[1] * k, r.pos[2] * k), f: v3(r.f[0] * a.side, r.f[1], r.f[2]), n: v3(r.n[0] * a.side, r.n[1], r.n[2]), curl: r.curl }; // prettier-ignore
  }
  p.head = () => toWorld(p.head_, p.neck, 0, 0.3 * k, 0);
  const P = p.parts;
  LATER = [];
  P.pelvis = partMover(p, "pelvis", m => buildPelvis(m, o, C, k, w));
  yield* laterSteps();
  P.chest = partMover(p, "chest", m => buildChest(m, o, C, k, w));
  yield* laterSteps();
  P.head = partMover(p, "head", m => buildHead(m, o, C, hk));
  if (o.nape) P.nape = partMover(p, "nape", m => buildNape(m, o, C, k));
  const iris = b => b.c === C.iris[0] || b.c === C.glint[0];
  yield* laterSteps();
  P.eyes = partMover(p, "eyes", m => (buildEyes(m, C, hk), (m.list = m.list.filter(b => !iris(b)))));
  yield* laterSteps();
  P.iris = partMover(p, "iris", m => (buildEyes(m, C, hk), (m.list = m.list.filter(iris))));
  if (o.long) {
    P.skirt = [0, 1, 2, 3].map(i => partMover(p, "skirt" + i, m => buildSkirt(m, o, C, k, w, i)));
    p.skirt = new Float64Array(4); // how far its front and its back lean out (metres for each metre down), its swing and the swing's speed
  }
  if (o.cloak) {
    yield* laterSteps();
    P.cloak = CLOAK.map((_, i) => partMover(p, "cloak" + i, m => buildCloak(m, o, C, k, w, i)));
    p.cloak = new Float64Array(15);
  }
  P.mouth = partMover(p, "mouth", m => buildMouth(m, o, C, hk));
  yield* laterSteps();
  P.upper = [1, -1].map(s => partMover(p, "upperarm" + s, m => buildUpper(m, o, C, k, w, s)));
  yield* laterSteps();
  P.fore = [1, -1].map(s => partMover(p, "forearm" + s, m => buildFore(m, o, C, k, w)));
  yield* laterSteps();
  P.hands = [1, -1].map(s => CURLS.map((c, i) => partMover(p, "hand" + s + "." + i, m => buildHand(m, o, C, k * HAND, c, s))));
  yield* laterSteps();
  P.thigh = [1, -1].map(s => partMover(p, "thigh" + s, m => buildThigh(m, o, C, k, w, s)));
  yield* laterSteps();
  P.shin = [1, -1].map(s => partMover(p, "shin" + s, m => buildShin(m, o, C, k, w)));
  yield* laterSteps();
  P.foot = [1, -1].map(s => partMover(p, "foot" + s, m => buildFoot(m, C, k)));
  yield* laterSteps();
  LATER = null;
  bodyWide(p);
  if (trial) return p;
  personPlace(p, d.x, d.z, d.yaw || 0);
  PEOPLE.push(p);
  return p;
}
// how wide someone is where the hands hang and how thick the thigh is where they lie, measured on the body as it was built: whatever a look
// adds (wide hips, a coat, thick trousers), arms hang beside it and hands lie on top of it
function bodyWide(p) {
  const k = p.k,
    L = BONE.thigh * k;
  let hip = 0,
    leg = 0,
    up = 0;
  for (const b of p.parts.pelvis.list) hip = Math.max(hip, Math.abs(b.a[0]), Math.abs(b.b[0]));
  for (const b of p.parts.thigh[0].list) {
    const y = -(b.a[1] + b.b[1]) / 2;
    if (y < L * 0.4) hip = Math.max(hip, BONE.hipX * k + Math.max(b.a[0], b.b[0]));
    if (y > L * 0.3 && y < L * 0.85) leg = Math.max(leg, b.a[0], b.b[0]);
    if (y > L * 0.35 && y < L * 0.75) up = Math.max(up, b.a[2], b.b[2]);
  }
  p.hip = hip + Math.max(0, hip - 0.21 * k); // (a wide body holds its arms further out than it is wide: its elbows have to come past the belly as well)
  p.legOut = leg;
  p.lapUp = up;
  p.hang = Math.max(p.hang, p.hip + 0.034 * k);
}
// while the menu stands there: carve the bodies of everybody who can come, a little in every frame, so no place has to wait for them
const READY = { work: null, done: 0, all: 0 };
function peopleReady(ms) {
  if (!READY.work) {
    const looks = Object.values(FOLK).map(q => q.look); // prettier-ignore
    if (typeof FOE_KINDS === "object") for (const k in FOE_KINDS) looks.push(...(FOE_KINDS[k].looks || []));
    const list = looks.filter(o => o && typeof o === "object");
    READY.all = list.length;
    READY.work = (function* () {
      const fights = new Set(typeof FOE_KINDS === "object" ? Object.values(FOE_KINDS).flatMap(k => k.looks || []) : []);
      for (const look of list) {
        const p = yield* personSteps({ id: "trial", look, x: 0, z: 0 }, true);
        // (who fights may come in the middle of a fight: theirs are made ready for the card as well)
        if (fights.has(look)) for (const m of Object.values(p.parts).flat(2)) if (m) yield* packOf(m);
        READY.done++;
      }
    })();
  }
  const t = performance.now();
  while (READY.done < READY.all && performance.now() - t < ms) if (READY.work.next().done) READY.done = READY.all;
}
// stand someone at a spot with their feet under them (only when a place opens, never while you look)
function personPlace(p, x, z, yaw) {
  Object.assign(p, { x, z, ox: 0, oz: 0, yaw, face: yaw, v: 0, path: null });
  p.W[WK.on] = p.W[WK.turn] = 0;
  for (const f of p.feet) (restSpot(p, f, x, z, yaw), Object.assign(f, { x: f.tx, z: f.tz, yaw: f.tyaw, swing: 0, heel: 0, strike: 0, free: false, gy: footFloor(p, f.tx, f.tz) }));
}
// where a foot stands when its owner stands at (x, z) facing yaw: on the move or seated square, else the way they stand
function restSpot(p, f, x, z, yaw) {
  const st = p.stance,
    still = !p.sitting && !p.path,
    free = still && f.side !== st.on,
    w = ((p.sitting ? (p.seat && p.seat.feet) || 0.13 : still ? st.width + p.fat * 0.03 : 0.108 + p.fat * 0.03) + (free ? st.free[0] : 0)) * p.k * f.side,
    fwd = (p.sitting ? 0 : (f.side > 0 ? 0.01 : -0.01) + (still ? st.feet + (free ? st.free[1] : 0) : 0)) * p.k;
  f.tx = x + Math.sin(yaw) * w + Math.cos(yaw) * fwd;
  f.tz = z - Math.cos(yaw) * w + Math.sin(yaw) * fwd;
  f.tyaw = yaw - f.side * (p.sitting ? 0.09 : st.toe);
}

// ---------- what someone can be told ----------
// walk along points [[x, z], ...] (`pace` metres a second), then face `yaw` if given
function personWalk(p, points, pace = 0.95, yaw = null) {
  p.path = points;
  p.leg = 0;
  p.pace = pace;
  p.endYaw = yaw;
  p.fromX = p.x;
  p.fromZ = p.z;
  p.legAt = 0;
  // from a standstill the weight goes over one leg first, and the other leads
  if (p.v < 0.05 && p.sit < 0.02) ((p.prep = 0.24), (p.prepSide = p.stance.on), (p.lastFoot = p.stance.on));
}
const personBusy = p => !!p.path || Math.abs(turnTo(p.yaw, p.face)) > 0.06 || p.feet[0].swing > 0 || p.feet[1].swing > 0;
// sit down onto { x, z, h, yaw }: the one stands just in front of the seat already (seatFront)
function personSit(p, seat) {
  for (let i = 0; i < 2; i++) if (p.arms[i].kind === "rest") armLap(p, i, 1.2);
  p.seat = seat;
  p.over = 0;
  p.sitting = true;
  p.face = seat.yaw;
}
function personStand(p) {
  for (let i = 0; i < 2; i++) if (p.arms[i].kind === "lap") armRest(p, i, 1);
  p.sitting = false;
}
// the spot in front of a seat where one stands to sit down
function seatFront(p, seat, o = v3()) {
  const d = (seat.h - p.base < 0.2 ? 0.5 : 0.34) * p.k + Math.max(0, p.fat - 0.3) * 0.1; // (a big belly needs room to fold)
  return vset(o, seat.x + Math.cos(seat.yaw) * d, 0, seat.z + Math.sin(seat.yaw) * d);
}
// move an arm (0 left, 1 right) to something new, over `dur` seconds, from wherever it is now
function armGo(p, i, kind, dur = 0.5, curl = 0.35) {
  const a = p.arms[i];
  vcopy(a.from.w, a.cur.w);
  vcopy(a.from.f, a.cur.f);
  vcopy(a.from.n, a.cur.n);
  a.from.curl = a.cur.curl;
  Object.assign(a, { kind, t: 0, dur: Math.max(0.05, dur), curl, hasF: false, bulge: 0, grip: GRIP.palm });
  return a;
}
const armRest = (p, i, dur = 0.6) => armGo(p, i, "rest", dur);
// put a hand on a world point, the palm facing along `n` (into the thing). `at` may be a function(out) that follows something
function armTouch(p, i, at, n, dur = 0.6, curl = 0.2, grip = "palm", f = null) {
  const a = armGo(p, i, "world", dur, curl);
  a.at = typeof at === "function" ? at : null;
  if (!a.at) vcopy(a.pos, at);
  vunit(vcopy(a.n, n));
  if (f) (vunit(vcopy(a.f, f)), (a.hasF = true));
  a.grip = GRIP[grip];
  return a;
}
// hold a hand at a place of one's own chest (metres of a 1.75 body: x left, y up from the waist, z forward)
function armHold(p, i, pos, f, n, dur = 0.6, curl = 0.5) {
  const a = armGo(p, i, "local", dur, curl);
  vset(a.pos, pos[0] * p.k, pos[1] * p.k, pos[2] * p.k);
  vunit(vcopy(a.f, f));
  vunit(vcopy(a.n, n));
  return a;
}
// rest a hand on one's own thigh (sitting)
const armLap = (p, i, dur = 0.7, curl = 0.3) => armGo(p, i, "lap", dur, curl);
// look at a world point, at "you", or nowhere in particular (null)
function personLook(p, at) {
  p.look_ = at;
}

// ---------- moving ----------
const ROOM_BOXES = []; // x0, z0, x1, z1 of each, as they are gathered
let SOLIDS = new Float64Array(0); // the same, packed for asking every frame
// every solid thing someone's legs and hips could meet, gathered once when the place opens
function peopleObstacles() {
  ROOM_BOXES.length = 0;
  for (const r of PLACE.rooms)
    for (const b of r.list) if (b.solid && !b.gone && b.b[1] > 0.2 && b.a[1] < 1.5) ROOM_BOXES.push(b.a[0], b.a[2], b.b[0], b.b[2]);
  for (const m of PLACE.movers)
    if (!m.person && m.name.startsWith("furn")) for (const b of m.list) if (b.solid) ROOM_BOXES.push(b.a[0] + m.at[0], b.a[2] + m.at[2], b.b[0] + m.at[0], b.b[2] + m.at[2]); // prettier-ignore
  SOLIDS = Float64Array.from(ROOM_BOXES);
}
// is there room to stand at (x, z)
function clearAt(x, z, r = 0.2) {
  IN[0] = x;
  IN[1] = z;
  IN[2] = r;
  return clearHere();
}
// the same, for the spot IN (x, z, radius)
function clearHere() {
  const x = IN[0],
    z = IN[1],
    r = IN[2];
  const B = SOLIDS;
  for (let i = 0; i < B.length; i += 4) {
    const dx = x - (x < B[i] ? B[i] : x > B[i + 2] ? B[i + 2] : x),
      dz = z - (z < B[i + 1] ? B[i + 1] : z > B[i + 3] ? B[i + 3] : z);
    if (dx * dx + dz * dz < r * r) return false;
  }
  return true;
}
const WANT = { x: 0, z: 0, stop: false };
// keep out of one body at (qx, qz): while walking, go round it (or wait); while standing, give way
function avoid(p, qx, qz, gap, dx, dz, moving, yields) {
  const px = p.x + p.ox,
    pz = p.z + p.oz,
    rx = qx - px,
    rz = qz - pz,
    d = len2(rx, rz);
  if (moving) {
    const ahead = rx * dx + rz * dz,
      side = rx * -dz + rz * dx; // how far to the right of the way ahead
    if (ahead < -0.1 || ahead > 1.3 || Math.abs(side) > gap) return;
    if (!yields) return;
    // step to the other side of them
    for (const s of side > 0 ? SIDES_L : SIDES_R) {
      const off = s * (gap + 0.04) + side,
        nx = p.ox - dz * off,
        nz = p.oz + dx * off;
      if (Math.abs(off) < 0.75 && ((IN[0] = p.x + nx), (IN[1] = p.z + nz), (IN[2] = 0.2), clearHere())) {
        WANT.x = nx;
        WANT.z = nz;
        if (ahead < 0.55 && Math.abs(side) < gap - 0.1) WANT.stop = true;
        return;
      }
    }
    if (ahead < 0.95) WANT.stop = true;
  } else if (d < gap) {
    const ux = d > 0.01 ? -rx / d : 1,
      uz = d > 0.01 ? -rz / d : 0;
    for (const a of TURNS) {
      const c = Math.cos(a),
        s = Math.sin(a),
        far = gap - d + 0.03,
        nx = p.ox + (ux * c - uz * s) * far,
        nz = p.oz + (ux * s + uz * c) * far;
      if (nx * nx + nz * nz < 0.64 && ((IN[0] = p.x + nx), (IN[1] = p.z + nz), (IN[2] = 0.2), clearHere())) {
        WANT.x = nx;
        WANT.z = nz;
        return;
      }
    }
  }
}
const SIDES_L = [-1, 1],
  SIDES_R = [1, -1],
  TURNS = [0, 0.8, -0.8, 1.6, -1.6];
// where anyone on the people list stands (the list is shared: others may stand on it who only have `at` and `r`)
// (someone seated fills the room between their seat and where their feet are, not the spot they would stand up to)
const bodyX = q => (q.sit > 0.5 ? (q.seat.x + q.pos[0]) / 2 : (q.pos || q.at)[0]),
  bodyZ = q => (q.sit > 0.5 ? (q.seat.z + q.pos[2]) / 2 : q.pos ? q.pos[2] : q.at[q.at.length - 1]);
// how much more room two need for being wide: nothing for two slim ones (r is 0.26 to 0.31, from how fat someone is)
const girthGap = (p, q) => (p.r || 0.26) + (q.r || 0.26) - 0.52;
// is (x, z) at least `gap` from everybody but `p`
function bodiesClear(p, x, z, gap) {
  for (let i = 0; i < PEOPLE.length; i++) {
    const q = PEOPLE[i];
    if (q !== p && len2(bodyX(q) - x, bodyZ(q) - z) <= gap + girthGap(p, q)) return false;
  }
  return true;
}
// standing, and you walk at them: a step aside, further off your line (never into it), and back when you have gone
function giveWay(p) {
  if (Math.abs(BODY.y - p.base) > 1.7) return; // (you are on another floor)
  const rx = p.x + p.ox - BODY.x,
    rz = p.z + p.oz - BODY.z,
    d = len2(rx, rz) || 1e-3;
  const pushing = yourWish(),
    // how far to one side of your line they are (the sign says which side)
    off = pushing ? rx * WISH.z - rz * WISH.x : 0;
  if (!p.aside && !(p.insist > time) && (pushing ? d < 0.68 && rx * WISH.x + rz * WISH.z > 0 && Math.abs(off) < 0.5 : d < 0.5)) {
    const ux = rx / d,
      uz = rz / d;
    // the side with room; of two, the one you are less in
    const first = -uz * (p.x - BODY.x) + ux * (p.z - BODY.z) >= 0 ? 1 : -1;
    for (const k of [first, -first, 0]) {
      const nx = k ? -uz * k * 0.58 + ux * 0.1 : ux * 0.45,
        nz = k ? ux * k * 0.58 + uz * 0.1 : uz * 0.45;
      const to = (p.x + nx - BODY.x) * WISH.z - (p.z + nz - BODY.z) * WISH.x;
      if (pushing && (to * off < 0 || Math.abs(to) < Math.abs(off) + 0.15)) continue;
      if (
        clearAt(p.x + nx, p.z + nz, 0.22) &&
        bodiesClear(p, p.x + nx, p.z + nz, 0.52) &&
        !throughDoor(p.x, p.z, p.x + nx, p.z + nz)
      ) {
        p.aside = true;
        if (pushing) townBump(p); // (69b: what they make of it)
        p.asideX = nx;
        p.asideZ = nz;
        break;
      }
    }
  }
  if (!p.aside) return void ((p.shyX || p.shyZ) && ((WANT.x = p.shyX), (WANT.z = p.shyZ))); // (a step back from you, face to you: 69b)
  if (len2(BODY.x - p.x, BODY.z - p.z) > 1.05 && d > 0.8) p.aside = false;
  else ((WANT.x = p.asideX), (WANT.z = p.asideZ));
}
// which way you are trying to walk (not the way you manage to): written into `WISH`, false when you press nothing
const WISH = { x: 0, z: 0 };
function yourWish() {
  if (typeof INPUT === "undefined" || (!INPUT.f && !INPUT.s)) return false;
  const c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw),
    x = c * INPUT.f - s * INPUT.s,
    z = s * INPUT.f + c * INPUT.s,
    l = len2(x, z) || 1;
  WISH.x = x / l;
  WISH.z = z / l;
  return true;
}
// does the straight way from (ax, az) to (bx, bz) go through a doorway? (a leaf is no part of the rooms' boxes, and nobody
// steps into someone's berth to let you by)
function throughDoor(ax, az, bx, bz) {
  for (const id in PLACE.doors) {
    const d = PLACE.doors[id];
    if (d.axis || (az - d.at[2]) * (bz - d.at[2]) >= 0) continue;
    const x = ax + ((bx - ax) * (d.at[2] - az)) / (bz - az);
    if (Math.abs(x - d.shut) < 0.75) return true;
  }
  return false;
}
// somewhere to stand out of your way: clear of you, off the line you are pushing along, and as far from walls as can be
// (in a passage that is towards its middle). Written into p.letX, p.letZ; false if there is nowhere better
function letSpot(p, pushing) {
  const px = p.x + p.ox,
    pz = p.z + p.oz,
    far = len2(BODY.x - px, BODY.z - pz) || 1e-3,
    wx = pushing ? WISH.x : (px - BODY.x) / far,
    wz = pushing ? WISH.z : (pz - BODY.z) / far;
  let best = 0;
  for (let r = 0.6; r < 1.55; r += 0.3)
    for (let i = 0; i < 16; i++) {
      const x = px + Math.cos((i * Math.PI) / 8) * r,
        z = pz + Math.sin((i * Math.PI) / 8) * r,
        mx = (px + x) / 2,
        mz = (pz + z) / 2;
      // (never through a wall, another person or you)
      if (!clearAt(x, z, 0.26) || !clearAt(mx, mz, 0.2) || !bodiesClear(p, x, z, 0.52) || throughDoor(px, pz, x, z)) continue;
      const you = len2(x - BODY.x, z - BODY.z);
      if (you < 0.8 || len2(mx - BODY.x, mz - BODY.z) < Math.min(far, 0.58) - 0.04) continue;
      const along = (x - BODY.x) * wx + (z - BODY.z) * wz,
        off = along > -0.2 ? Math.abs((x - BODY.x) * wz - (z - BODY.z) * wx) : you,
        room = clearAt(x, z, 0.7) ? 3 : clearAt(x, z, 0.52) ? 2 : clearAt(x, z, 0.38) ? 1 : 0,
        score = Math.min(off, 1) * 2 + room * 0.45 + Math.min(you, 1.4) * 0.3 - r * 0.35;
      if (score > best) ((best = score), (p.letX = x), (p.letZ = z));
    }
  return best > 0;
}
// are you standing on the next stretch of someone's way
function inHisWay(p) {
  if (!p.path) return false;
  const q = p.path[p.leg],
    ax = q[0] - p.x,
    az = q[1] - p.z,
    t = clamp(((BODY.x - p.x) * ax + (BODY.z - p.z) * az) / (ax * ax + az * az || 1), 0, 1);
  return len2(p.x + ax * t - BODY.x, p.z + az * t - BODY.z) < 0.6;
}
// walking and held up by you, or being pushed at, for half a second: out of your way, eyes on you, until you are by
function letBy(p, dt, stopped) {
  const far = len2(BODY.x - p.pos[0], BODY.z - p.pos[2]),
    pushing = yourWish(),
    // (slipping round someone is not being held up: only when you are all but stopped)
    pushedAt =
      pushing &&
      far < BODY.r + p.r + 0.1 &&
      len2(BODY.vx, BODY.vz) < 0.45 &&
      WISH.x * (p.pos[0] - BODY.x) + WISH.z * (p.pos[2] - BODY.z) > 0;
  p.held = stopped || pushedAt ? p.held + dt : Math.max(0, p.held - dt * 2);
  if (p.held > 0.5) {
    p.held = 0;
    if (letSpot(p, pushing)) ((p.letting = true), (p.letIdle = 0), pushing && townBump(p));
  }
  if (!p.letting) return;
  p.letIdle = pushing ? 0 : p.letIdle + dt;
  // you are by (well away from where he was and where he stands), or you have stopped to stand somewhere else
  const home = len2(BODY.x - p.x, BODY.z - p.z);
  if ((far > 1.1 && home > 1.3) || (p.letIdle > 2.5 && far > 0.8 && home > 0.8 && !inHisWay(p))) p.letting = false;
}
// someone who sits on the floor cannot step aside: push on against them for a moment and you step over their legs (p.over: seconds
// that they are not in your way, 08-body), so nobody on the floor can ever shut a door or a gap
function stepOver(p, dt) {
  const x = p.pos[0] - BODY.x, z = p.pos[2] - BODY.z, far = len2(x, z), near = far < BODY.r + p.r + 0.1; // prettier-ignore
  if (p.over > 0) return void (p.over = near ? Math.max(p.over, 0.3) : p.over - dt);
  const on = near && p.sitting && p.seat && p.seat.h - p.base < 0.3 && yourWish() && WISH.x * x + WISH.z * z > 0;
  p.held = on ? p.held + dt : Math.max(0, p.held - dt * 2);
  if (p.held > 0.45) ((p.held = 0), (p.over = 0.8));
}
// the body comes round to p.face: it gathers speed, and slows before it is there
function turnBody(p, dt, most = 2.6) {
  const w = p.W,
    t = turnTo(p.yaw, p.face),
    // (nobody turns on past feet that have not come along: they step first)
    ready = clamp(1.7 - Math.abs(w[WK.out]) / (0.11 * p.k), 0.3, 1),
    want = Math.sign(t) * Math.min(most * ready, Math.sqrt(2 * 7 * Math.abs(t)) * Math.min(1, Math.abs(t) * 7));
  w[WK.turn] += clamp(want - w[WK.turn], -14 * dt, 14 * dt);
  const by = w[WK.turn] * dt;
  p.yaw += Math.abs(by) > Math.abs(t) && by * t > 0 ? t : by;
}
// someone who goes by a speed of their own (p.free: vx, vz; a companion, 33): no path, nobody else's rules
function personFree(p, dt) {
  const F = p.free,
    v = len2(F.vx, F.vz);
  p.x += p.ox + F.vx * dt; // (what he had stepped aside is where he is now)
  p.z += p.oz + F.vz * dt;
  p.ox = p.oz = 0;
  p.aside = p.letting = false;
  turnBody(p, dt);
  vset(p.pos, p.x, 0, p.z);
  if (p.path) p.prep = 0;
  stepFeet(p, dt, v ? F.vx / v : 0, v ? F.vz / v : 0);
}
// one step of time for where someone is: path, turning, giving way, and their feet
function personMove(p, dt) {
  if (p.free) return personFree(p, dt);
  if (p.sitting || p.over > 0) stepOver(p, dt);
  let dx = 0,
    dz = 0,
    left = 0,
    want = 0;
  if (p.path && !p.sitting && p.sit < 0.02) {
    // (already on the next stretch: the corner is behind him, and he does not go back for it)
    const c0 = p.path[p.leg],
      c1 = p.path[p.leg + 1];
    if (c1 && len2(c0[0] - p.x, c0[1] - p.z) < 0.36 && (p.x - c0[0]) * (c1[0] - c0[0]) + (p.z - c0[1]) * (c1[1] - c0[1]) > 0.1 * len2(c1[0] - c0[0], c1[1] - c0[1])) p.leg++;
    const q = p.path[p.leg];
    dx = q[0] - p.x;
    dz = q[1] - p.z;
    left = len2(dx, dz);
    let rest = left;
    // round a corner, not to it and then on: near it he already heads for a point on the next stretch
    const next = p.path[p.leg + 1];
    if (next && left < 0.36 && left > 1e-4) {
      const nx = next[0] - q[0],
        nz = next[1] - q[1],
        nl = len2(nx, nz) || 1,
        on = Math.min(0.36 - left, nl);
      dx += (nx / nl) * on;
      dz += (nz / nl) * on;
    }
    const aim = len2(dx, dz);
    for (let i = p.leg + 1; i < p.path.length; i++)
      rest += len2(p.path[i][0] - p.path[i - 1][0], p.path[i][1] - p.path[i - 1][1]);
    if (aim > 1e-4) ((dx /= aim), (dz /= aim), (p.face = Math.atan2(dz, dx)));
    want = Math.min(p.pace, Math.sqrt(2 * 0.8 * rest) + 0.05);
    p.W[WK.rest] = rest;
    // (the more he has to turn, the slower; right round: on the spot)
    want *= clamp(1.5 - Math.abs(turnTo(p.yaw, p.face)) * 1.25, 0, 1);
  }
  // giving way
  WANT.x = WANT.z = 0;
  WANT.stop = false;
  const walking = !!p.path && want > 0.05;
  if (p.sit < 0.02 && !p.sitting && !p.hidden) {
    let stopped = false;
    if (typeof BODY !== "undefined") {
      if (walking) {
        if (Math.abs(BODY.y - p.base) < 1.7) avoid(p, BODY.x, BODY.z, 0.36 + p.r, dx, dz, true, true);
        stopped = WANT.stop;
      } else giveWay(p);
      letBy(p, dt, stopped);
    }
    const mine = PEOPLE.indexOf(p);
    for (let i = 0; i < PEOPLE.length; i++) {
      const q = PEOPLE[i];
      if (q === p || q.hidden) continue;
      // (nobody 3 m off is in anybody's way: looked at here, so that no number is handed on)
      const Q = q.pos || q.at;
      if (Math.abs(Q[0] - p.x) > 3 || Math.abs(Q[Q.length - 1] - p.z) > 3) continue;
      const theirs = !!q.path && q.v > 0.02;
      // of two who walk, the later one gives way; of two who stand, neither moves unless really close
      // (one who stands clear of where this walk ends is not in its way)
      const end = walking && !theirs && p.leg === p.path.length - 1 ? p.path[p.leg] : null;
      if (end && len2(bodyX(q) - end[0], bodyZ(q) - end[1]) > 0.56 + girthGap(p, q)) continue;
      if (walking) avoid(p, bodyX(q), bodyZ(q), 0.55 + girthGap(p, q), dx, dz, true, !theirs || mine > i);
      else if (!theirs && mine > i) avoid(p, bodyX(q), bodyZ(q), 0.5 + girthGap(p, q), 0, 0, false, true);
    }
  }
  if (p.letting) {
    // (his own way waits: he is only getting out of yours)
    WANT.x = p.letX - p.x;
    WANT.z = p.letZ - p.z;
    WANT.stop = true;
  }
  if (p.prep > 0) want = 0;
  if (WANT.stop) ((want = 0), (p.waited += dt));
  else p.waited = 0;
  p.v += clamp(want - p.v, -2.6 * dt, 1.4 * dt);
  const ex = WANT.x - p.ox,
    ez = WANT.z - p.oz,
    e = len2(ex, ez);
  if (e > 1e-4) {
    const s = Math.min(1, (0.85 * dt) / e);
    p.ox += ex * s;
    p.oz += ez * s;
  }
  if (p.path && !p.sitting && p.sit < 0.02) {
    const step = Math.min(left, p.v * dt);
    p.x += dx * step;
    p.z += dz * step;
    // (past the corner already, the point behind him and the one ahead can cancel out: then he goes on to the next)
    if (left - step < (p.leg < p.path.length - 1 ? 0.07 : 0.015) || (p.leg < p.path.length - 1 && left < 0.36 && len2(dx, dz) < 0.5)) {
      if (++p.leg >= p.path.length) {
        p.path = null;
        p.v = 0;
        if (p.endYaw !== null) p.face = p.endYaw;
      }
    }
  }
  turnBody(p, dt);
  vset(p.pos, p.x + p.ox, 0, p.z + p.oz);
  stepFeet(p, dt, dx, dz);
}
// ---------- posing: from where someone is and what their arms were told, to every part's matrix ----------
const T1 = v3(),
  T2 = v3(),
  T3 = v3(),
  POLE = v3(),
  FRONT = v3(),
  SF = v3(),
  SN = v3(),
  SW = v3(),
  UP = v3(0, 1, 0),
  DOWN = v3(0, -1, 0);
// posing is cut into small steps: the browser only works numbers out in place in a small function, else each one goes on the heap
const HIPS = v3(); // where the hips are this moment, handed from step to step
// the matrices of one person for this moment
function personPose(p, dt) {
  poseWeight(p, dt);
  poseHips(p, dt);
  poseTrunk(p, dt);
  poseHead(p, dt);
  poseLegs(p, dt);
  for (let i = 0; i < 2; i++) poseArm(p, i, dt);
  poseWrite(p);
  if (p.skirt) poseSkirt(p, dt);
  if (p.cloak) poseCloak(p, dt);
}
// where someone stands, how far down they sit, and which foot the weight is over
function poseWeight(p, dt) {
  const R = p.root;
  p.t += dt;
  p.breath += dt * (p.shut ? 1.1 : 1.7 + p.moving);
  const c = Math.cos(p.yaw),
    s = Math.sin(p.yaw);
  vset(R.p, p.pos[0], p.base, p.pos[2]);
  vset(R.z, c, 0, s);
  vset(R.x, s, 0, -c);
  vset(R.y, 0, 1, 0);
  // sitting down and getting up takes 1.2 s: the feet stay, the hips travel back and down
  p.sit = clamp(p.sit + (p.sitting ? dt : -dt) / (p.seat && p.seat.h - p.base < 0.2 ? 1.8 : 1.25), 0, 1);
  const S = smooth(p.sit);
  // (down and up with a start and an end to it, never a drop)
  const t = Math.min(dt, 0.034);
  p.W[WK.duck] += ((p.crouchWant - p.crouch) * 70 - p.W[WK.duck] * 16.5) * t;
  p.crouch += p.W[WK.duck] * t;
  poseStep(p, dt);
  const out = p.stance.hips * (1 - p.moving) * p.k;
  const side = p.sway + p.W[WK.shift];
  let hx = p.pos[0] + s * side + c * out,
    hz = p.pos[2] - c * side + s * out;
  if (S > 0 && p.seat) {
    hx = lerp(hx, p.seat.x, S);
    hz = lerp(hz, p.seat.z, S);
  }
  HIPS[0] = hx;
  HIPS[2] = hz;
}
// how high the hips are
function poseHips(p, dt) {
  const k = p.k,
    S = smooth(p.sit);
  let hy = hipHeight(p, dt); // (12b)
  if (p.seat) hy = lerp(hy, p.seat.h + 0.082 * k, S);
  HIPS[1] = hy;
}
// the pelvis and chest: bending, leaning, breathing
function poseTrunk(p, dt) {
  const k = p.k,
    R = p.root,
    P = p.pelvis,
    C = p.chest,
    S = smooth(p.sit);
  // bending while getting down or up, and reaching
  const bend = Math.sin(Math.PI * p.sit) * 0.45 + p.crouch * 0.45 + p.moving * (clamp(p.v * 0.03, 0, 0.06) * p.W[WK.fwd] + p.W[WK.run] * 0.13);
  p.leanV = (p.leanV + (p.leanWant - p.lean) * 25 * dt) * Math.max(0, 1 - 10 * dt);
  p.lean += p.leanV * dt;
  p.tilt += (p.tiltWant - p.tilt) * Math.min(1, 3 * dt);
  p.twist += (p.twistWant - p.twist) * Math.min(1, 3.5 * dt);
  const turn = p.W[WK.yaw],
    roll = p.W[WK.roll],
    tip = p.gait.tip * p.sway * 20 * p.moving;
  vset(P.p, 0, 0, 0);
  IN[0] = 0;
  IN[1] = 0;
  IN[2] = 0;
  const stoop = p.stance.stoop + p.gait.stoop * p.moving,
    al = p.arms[0],
    ar = p.arms[1],
    // a reach starts in the back: that shoulder forward, the other back; and the trunk is never quite square to the hips
    toArm = (ar.fwd - al.fwd) * 0.24 + (Math.sin(p.t * 0.21) * 0.05 + p.stance.on * 0.07) * (1 - p.moving);
  p.turnIn += (toArm - p.turnIn) * Math.min(1, 5 * dt);
  // (what was still short of a thing to touch is made up by bending to it, a little more each moment until the hand is there)
  p.bent = clamp(p.bent + (p.stretch > 0 ? p.stretch * 5 : -0.12) * dt * (al.kind === "world" || ar.kind === "world" ? 1 : 5), 0, 0.42);
  p.stretch = 0;
  p.leanIn += ((al.fwd + ar.fwd) * 0.05 + p.bent - p.leanIn) * Math.min(1, 4 * dt);
  IN[3] = bend * 0.45 + p.lean * 0.3 + stoop * 0.25 - (p.seat && p.seat.h - p.base < 0.2 ? 0.2 * S : 0);
  IN[4] = turn + p.twist * 0.3 + p.turnIn * 0.25;
  IN[5] = roll + p.sway * (1 - p.moving) * 1.5;
  childOf(P, R);
  vcopy(P.p, HIPS);
  const br = Math.sin(p.breath);
  IN[0] = 0;
  IN[1] = BONE.waist * k + br * 0.004;
  IN[2] = 0;
  IN[3] = bend * 0.55 + p.lean * 0.7 + p.leanIn + stoop * 0.75 - br * 0.012;
  IN[4] = -turn * 1.85 + p.twist * 0.7 + p.turnIn * 0.75;
  IN[5] = p.tilt + p.W[WK.bank] - roll * 1.1 - tip - p.sway * (1 - p.moving) * 2;
  childOf(C, P);
}
// both legs, from the hips to where the feet are
function poseLegs(p, dt) {
  const k = p.k,
    R = p.root,
    P = p.pelvis,
    S = smooth(p.sit);
  // legs
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    IN[0] = BONE.hipX * k * f.side;
    IN[1] = 0;
    IN[2] = 0;
    atIn(f.hip, P);
  }
  poseFeet(p, dt);
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    IN[0] = f.side * (0.12 + S * 0.06);
    IN[1] = S * (p.seat && p.seat.h - p.base < 0.2 ? 2.5 : 0.35);
    IN[2] = 1;
    alongIn(POLE, R);
    reach2(f.hip, f.ankle, p.legBones, POLE, f.knee, f.end);
    vcopy(f.ankle, f.end); // (the foot is always on the end of its leg)
    IN[0] = f.side * 0.1;
    IN[1] = S * 0.6;
    IN[2] = 1;
    alongIn(FRONT, R);
    frameBone(f.thigh, f.hip, f.knee, FRONT);
    frameBone(f.shin, f.knee, f.end, FRONT);
    const F = f.frame,
      yaw = f.swing > 0 ? f.fyaw + turnTo(f.fyaw, f.tyaw) * smooth(f.swing) : f.yaw,
      fc = Math.cos(yaw),
      fs = Math.sin(yaw),
      ch = Math.cos(f.heel),
      sh = Math.sin(f.heel);
    vcopy(F.p, f.ankle);
    F.z[0] = fc * ch;
    F.z[1] = -sh;
    F.z[2] = fs * ch;
    F.y[0] = fc * sh;
    F.y[1] = ch;
    F.y[2] = fs * sh;
    vcross(F.x, F.y, F.z);
  }
}
// a long coat's skirt: a front and a back that hang from the hips and lean with the legs, and between them a gusset on each side that
// opens with them. Each leans as far as the legs inside it need (they never come through), gives way at once and falls back a little
// late; the whole of it swings behind a stride
const LEGS = new Float64Array(18); // hip, knee, ankle of both legs, seen from the hips: x left, y up, z forward
// where the legs are, into LEGS
function legsSeen(p) {
  const R = p.root,
    at = p.pelvis.p;
  for (let i = 0; i < 2; i++) {
    const f = p.feet[i];
    for (let j = 0; j < 3; j++) {
      const q = j === 0 ? f.hip : j === 1 ? f.knee : f.end,
        x = q[0] - at[0],
        z = q[2] - at[2],
        n = i * 9 + j * 3;
      LEGS[n] = x * R.x[0] + z * R.x[2];
      LEGS[n + 1] = q[1] - at[1];
      LEGS[n + 2] = x * R.z[0] + z * R.z[2];
    }
  }
}
function poseSkirt(p, dt) {
  const R = p.root,
    at = p.pelvis.p,
    S = p.skirt,
    k = p.k;
  legsSeen(p);
  // how far each leg needs the front and the back to lean, at four heights
  const top = SKIRT[0] * k,
    rest = 0.11 * k;
  let front = 0,
    back = 0,
    out = 1; // (and how much wider than cut the legs in it push it)
  for (let h = 1; h <= 4; h++) {
    const y = lerp(SKIRT[0], SKIRT[1], h / 4) * k,
      down = top - y;
    for (let i = 0; i < 2; i++) {
      const n = i * 9 + (y >= LEGS[i * 9 + 4] ? 0 : 3),
        u = clamp((LEGS[n + 1] - y) / Math.max(0.01, LEGS[n + 1] - LEGS[n + 4]), 0, 1),
        z = lerp(LEGS[n + 2], LEGS[n + 5], u),
        r = (n % 9 === 0 ? 0.08 : 0.068) * k * (0.7 + p.w * 0.3);
      out = -softMin(-out, -((i ? -1 : 1) * lerp(LEGS[n], LEGS[n + 3], u) + r + 0.022 * k) / (lerp(0.17, 0.196, h / 4) * k * (0.6 + p.w * 0.4)), 0.02);
      // (one leg or one height takes over from another without a jerk)
      front = -softMin(-front, -(z + r - rest) / down, 0.025);
      back = -softMin(-back, -(r - z - rest) / down, 0.025);
    }
  }
  S[3] = (S[3] + (-p.v * 0.09 - S[2]) * 60 * dt) * Math.max(0, 1 - 5 * dt);
  S[2] += S[3] * dt;
  const slow = Math.min(1, 5 * dt),
    fast = Math.min(1, 24 * dt),
    toF = Math.max(front, S[2]),
    toB = Math.max(back, -S[2]);
  S[0] = -softMin(-front, -(S[0] + (toF - S[0]) * (toF > S[0] ? fast : slow) - 0.012), 0.025);
  S[1] = -softMin(-back, -(S[1] + (toB - S[1]) * (toB > S[1] ? fast : slow) - 0.012), 0.025);
  for (let e = 0; e < 4; e++) {
    const m = p.parts.skirt[e].mat,
      // a point d below the top moves forward by lean * d; a gusset's own z runs from the back's edge (0) to the front's
      lean = e === 0 ? S[0] : -S[1],
      wide = e < 2 ? 1 : S[0] + S[1],
      shift = lean * top;
    const S1 = smooth(p.sit),
      // seated: the front lies along the thighs, the back hangs behind the seat without reaching the floor
      short = Math.min(1, (at[1] - 0.06) / (0.5 * k));
    for (let c = 0; c < 3; c++) {
      let y = R.y[c] - R.z[c] * lean,
        z = R.z[c] * wide,
        o = at[c] + R.z[c] * shift;
      if (S1 > 0 && e === 0) {
        // (the way the thighs point, all the while one gets down)
        const q = Math.min(1, S1 * 4),
          dy = (LEGS[4] - LEGS[1] + LEGS[13] - LEGS[10]) / 2,
          dz = (LEGS[5] - LEGS[2] + LEGS[14] - LEGS[11]) / 2,
          n = Math.max(0.01, len2(dy, dz));
        y = lerp(y, (-R.y[c] * dy - R.z[c] * dz) / n, q);
        z = lerp(z, ((R.y[c] * dz - R.z[c] * dy) / n) * 0.85, q);
        o = lerp(o, at[c], q);
      }
      else if (S1 > 0 && e === 1) ((y = lerp(y, R.y[c] * short, S1)), (o = lerp(o, at[c] - R.z[c] * 0.09, S1)));
      m[c] = R.x[c] * out;
      m[4 + c] = y;
      m[8 + c] = z;
      m[12 + c] = o;
    }
    if (e > 1) p.parts.skirt[e].hidden = p.hidden || S1 > 0.4;
    m[15] = 1;
  }
}
// every part's matrix, and roughly where someone is
function poseWrite(p) {
  const k = p.k,
    P = p.pelvis,
    C = p.chest,
    N = p.neck;
  // write them out
  const M = p.parts,
    room = roomAt(p.pos[0], 1 + p.base, p.pos[2]) || p.room;
  p.room = room;
  frameMat(M.pelvis, P);
  frameMat(M.chest, C);
  frameMat(M.head, N);
  if (M.nape) {
    // from the middle of the skull's underside down into the collar
    ((IN[0] = 0), (IN[1] = 0.05 * p.hk), (IN[2] = -0.02 * p.hk));
    atIn(T2, N);
    ((IN[1] = 0.27 * k), (IN[2] = -0.012 * k));
    atIn(T3, C);
    frameBone(p.eyes, T2, T3, C.z);
    frameMat(M.nape, p.eyes);
  }
  const shut = p.shut ? 0.16 : p.blink < 0.12 ? 0.18 : 1;
  IN[0] = 0;
  IN[1] = 0.124 * p.hk;
  IN[2] = 0.093 * p.hk;
  IN[3] = 0;
  IN[4] = 0;
  IN[5] = 0;
  childOf(p.eyes, N);
  frameMat(M.eyes, p.eyes, shut);
  IN[0] = p.G[GZ.eyeX] * 0.0058 * p.hk;
  IN[1] = (0.124 + p.G[GZ.eyeY] * 0.0022) * p.hk;
  IN[2] = 0.093 * p.hk;
  IN[3] = IN[4] = IN[5] = 0;
  childOf(p.eyes, N);
  frameMat(M.iris, p.eyes, shut);
  // the mouth opens and closes while there is something being said, and hangs shut the rest of the time
  const open = p.talk > 0 ? Math.abs(Math.sin(p.t * 17) * Math.sin(p.t * 5.3 + 1)) : 0;
  IN[0] = 0;
  IN[1] = (0.055 - open * 0.006) * p.hk;
  IN[2] = 0.0985 * p.hk;
  IN[3] = IN[4] = IN[5] = 0;
  childOf(p.mouth, N);
  frameMat(M.mouth, p.mouth, 1 + open * 2.4);
  for (let i = 0; i < 2; i++) {
    const a = p.arms[i],
      f = p.feet[i];
    frameMat(M.upper[i], a.upper);
    frameMat(M.fore[i], a.fore);
    const cu = a.cur.curl,
      which = cu < 0.2 ? 0 : cu < 0.5 ? 1 : cu < 0.83 ? 2 : 3;
    for (let j = 0; j < 4; j++) {
      const h = M.hands[i][j];
      h.hidden = p.hidden || j !== which;
      if (!h.hidden) frameMat(h, a.frame);
    }
    frameMat(M.thigh[i], f.thigh);
    frameMat(M.shin[i], f.shin);
    frameMat(M.foot[i], f.frame);
  }
  // `at` says roughly where someone is; it changes in steps of 5 cm, so a standing body does not remake the lamps' shadows
  const qx = Math.round(p.pos[0] * 20) / 20,
    qz = Math.round(p.pos[2] * 20) / 20;
  p.at[0] = p.pos[0];
  p.at[2] = p.pos[2];
  const qy = Math.round(p.sit * 8) / 16;
  for (let mI = 0, mL = p.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    m.at[0] = qx;
    m.at[1] = qy;
    m.at[2] = qz;
    m.room = room;
    if (!m.part.startsWith("hand")) m.hidden = p.hidden;
  }
}
// what someone's eyes are about, by place in p.G: how long more they look at you (noticed), until they may again (rested), the next idle
// look (idleT) and where it is (idleY, idleP), the head still to wait, what is wanted (wantY, wantP), where the irises sit (eyeX, eyeY)
const GZ = { noticed: 0, rested: 1, idleT: 2, idleY: 3, idleP: 4, headWait: 5, wantY: 6, wantP: 7, eyeX: 8, eyeY: 9 };
// how someone notices you going by: the eyes first, the head after, then back to their own business; not again for a while
function noticeYou(p, dt) {
  if (p.G[GZ.noticed] > 0) {
    if ((p.G[GZ.noticed] -= dt) <= 0) p.G[GZ.rested] = 4 + hash(p.t + 3) * 5;
    return;
  }
  if ((p.G[GZ.rested] -= dt) > 0 || p.shut || p.letting || typeof BODY === "undefined") return;
  const x = BODY.x - p.pos[0],
    z = BODY.z - p.pos[2];
  if (x * x + z * z > 6.8 || Math.abs(turnTo(p.yaw, Math.atan2(z, x))) > 1.9) return;
  p.G[GZ.noticed] = (p.look_ && p.look_ !== "you" ? 1.1 : 1.6) + hash(p.t) * 1.4;
}
// with nothing to look at, the eyes wander: now here, now there
function lookAbout(p, dt) {
  if ((p.G[GZ.idleT] -= dt) > 0) return;
  p.G[GZ.idleT] = 0.9 + hash(p.t) * 3;
  p.G[GZ.idleY] = (hash(p.t + 7) - 0.5) * 1.5;
  p.G[GZ.idleP] = 0.02 + (hash(p.t + 13) - 0.4) * 0.28;
}
// what the eyes are on (p.G[GZ.wantY], p.G[GZ.wantP], seen from the chest): you, the thing they were told to, or nothing much. Says which
function gazeWant(p) {
  let at = p.letting || p.G[GZ.noticed] > 0 ? "you" : p.look_;
  const which = at === "you" ? 2 : at ? 1 : 0;
  if (typeof at === "function") at = at(); // (somebody who moves: where they are now)
  if (at === "you") at = typeof BODY !== "undefined" ? vset(p.lookAt, BODY.x, BODY.y + 1.6, BODY.z) : null;
  p.G[GZ.wantY] = p.G[GZ.idleY];
  p.G[GZ.wantP] = p.G[GZ.idleP];
  if (!at) return which;
  const C = p.chest;
  IN[0] = 0;
  IN[1] = (BONE.neck + 0.12) * p.k - BONE.waist * p.k;
  IN[2] = 0;
  atIn(T2, C);
  vadd(T2, at, T2, -1);
  seenBy(T3, C, T2);
  p.G[GZ.wantY] = Math.atan2(T3[0], T3[2]) - p.W[WK.yaw] * 0.85; // (the step's own turn of the chest is left out)
  p.G[GZ.wantP] = Math.atan2(-T3[1], len2(T3[0], T3[2]));
  if (Math.abs(p.G[GZ.wantY]) > 2.2 && !p.nape) ((p.G[GZ.wantY] = p.G[GZ.idleY]), (p.G[GZ.wantP] = p.G[GZ.idleP]));
  return which;
}
// the eyes go to a thing at once; the head follows a moment later, as far as a neck goes
function poseHead(p, dt) {
  const k = p.k,
    C = p.chest;
  noticeYou(p, dt);
  lookAbout(p, dt);
  const which = gazeWant(p);
  if (which !== p.seen) ((p.seen = which), (p.G[GZ.headWait] = 0.28));
  p.G[GZ.headWait] -= dt;
  p.drop += (p.dropWant - p.drop) * Math.min(1, 1.6 * dt);
  p.nod *= 1 - Math.min(1, 1.5 * dt);
  // a small look aside is the eyes' alone
  let yaw = p.headYaw,
    pitch = p.headPitch;
  if (p.G[GZ.headWait] <= 0) {
    const part = which === 0 ? (Math.abs(p.G[GZ.wantY]) > 0.4 ? 0.75 : 0.15) : p.G[GZ.noticed] > 0 && p.look_ && p.look_ !== "you" ? 0.55 : 1;
    yaw = clamp(p.G[GZ.wantY] * part - (which === 0 ? p.stance.on * 0.12 : 0), -1.2, 1.2);
    pitch = clamp(which === 0 ? p.G[GZ.wantP] * 0.5 - p.stance.stoop * 0.6 : p.G[GZ.wantP], -0.45, p.nape ? 0.55 : 0.75);
  }
  p.headVY = (p.headVY + (yaw - p.headYaw) * 40 * dt) * Math.max(0, 1 - 12.5 * dt);
  p.headYaw += p.headVY * dt;
  p.headVP = (p.headVP + (pitch - p.headPitch) * 40 * dt) * Math.max(0, 1 - 12.5 * dt);
  p.headPitch += p.headVP * dt;
  p.G[GZ.eyeX] = clamp((p.G[GZ.wantY] - p.headYaw) / 0.45, -1, 1);
  p.G[GZ.eyeY] = clamp((p.headPitch - p.G[GZ.wantP]) / 0.45, -1, 1);
  p.blink -= dt;
  if (p.blink < 0) p.blink = 2.5 + hash(p.t) * 4;
  IN[0] = 0;
  IN[1] = (BONE.neck - BONE.waist - p.sink + p.nape) * k;
  IN[2] = p.drop * 0.02 + Math.max(0, p.stance.stoop) * 0.09;
  // (a head on a neck you can see nods from the top of it: down it goes ahead as well, so the chin stays off the collar)
  if (p.nape) IN[2] += (0.01 + (p.headPitch > 0 ? 0.06 : 0.03) * p.headPitch) * k;
  IN[3] = p.headPitch * 0.9 + p.drop + p.moving * (p.gait.drop - p.gait.stoop * 0.8) + Math.sin(p.nod * 14) * p.nod * 0.16;
  IN[4] = p.headYaw + p.W[WK.yaw] * 0.85;
  IN[5] = p.drop * 0.25 + p.stance.on * 0.045 * (1 - p.moving) - p.turnIn * 0.2 + p.W[WK.roll] * 0.1 + p.gait.tip * p.sway * 13 * p.moving;
  childOf(p.neck, C);
}
// a wrist (SW) that would be in someone's own trunk comes out in front of it, a forearm's thickness off
function offTrunk(p) {
  if (!p.look.make) return;
  const C = p.chest,
    k = p.k;
  vadd(T2, SW, C.p, -1);
  seenBy(T3, C, T2);
  const y = T3[1] / k,
    part = smooth(clamp((0.3 - y) / 0.08, 0, 1)) * smooth(clamp((y + 0.24) / 0.06, 0, 1));
  if (part <= 0 || T3[2] < -0.05) return;
  GIRTH[0] = y;
  const G = girthOf(p),
    u = Math.abs(T3[0]) / ((G[0] + 0.04) * k);
  if (u >= 1) return;
  const need = (G[1] + 0.055) * k * Math.pow(1 - Math.pow(u, 2.4), 1 / 2.4);
  if (T3[2] < need) vadd(SW, SW, C.z, (need - T3[2]) * part);
}
// where one arm should be this moment, blended from where it was, then bent to get there
function poseArm(p, i, dt) {
  armGoal(p, i);
  armBlend(p, i, dt);
  armBones(p, i, dt);
}
// the goal: wrist (SW), fingers (SF) and palm (SN), in the world
function armGoal(p, i) {
  const a = p.arms[i],
    k = p.k,
    C = p.chest,
    f = p.feet[i],
    side = a.side,
    G = a.grip;
  IN[0] = side * BONE.shoulderX * k * p.w * p.sx * 0.98;
  IN[1] = (BONE.chest - BONE.waist + 0.085) * k;
  IN[1] += a.up * 0.04 * k; // the shoulder goes with the arm
  IN[2] = -0.005 + a.fwd * 0.045 * k;
  atIn(a.sh, C);
  if (a.kind === "rest") {
    // a hanging arm: the elbow goes back, not out
    IN[0] = side * (0.2 + Math.max(0, p.hip - 0.2 * k) * 9); // (out as well, past wide hips)
    IN[1] = -0.2;
    IN[2] = -1;
  } else {
    IN[0] = side * (0.55 + p.fat * 0.45); // (elbows near; out round a belly)
    IN[1] = -0.45;
    IN[2] = -0.55;
  }
  alongIn(POLE, C);
  if (a.kind === "rest") {
    // it hangs from the shoulder by its own weight, close to the body; the hand goes on from the forearm, its palm to the thigh
    gaitArms(p, i);
    const R = p.root,
      sw = GAIT_ARMS[0],
      el = sw + GAIT_ARMS[1],
      aside = side * (p.hang - BONE.shoulderX * k * p.w * p.sx * 0.98 - GAIT_ARMS[2] * 0.11 * k),
      down = -(Math.cos(sw) * BONE.upper + Math.cos(el) * BONE.fore) * k,
      ahead = (Math.sin(sw) * BONE.upper + Math.sin(el) * BONE.fore) * k;
    SW[0] = a.sh[0] + R.x[0] * aside + R.z[0] * ahead;
    SW[1] = a.sh[1] + down;
    SW[2] = a.sh[2] + R.x[2] * aside + R.z[2] * ahead;
    IN[0] = 0;
    IN[1] = -Math.cos(el + 0.1);
    IN[2] = Math.sin(el + 0.1);
    alongIn(SF, R);
    IN[0] = -side;
    IN[1] = 0;
    IN[2] = -0.22;
    alongIn(SN, R);
    // (the hips may stand out to this side, or the leg: the hand hangs beside them, not in them)
    const P = p.pelvis.p,
      out = side * (SW[0] * R.x[0] + SW[2] * R.x[2]),
      hips = side * (P[0] * R.x[0] + P[2] * R.x[2]) + p.hip,
      leg = (side * ((f.hip[0] + f.knee[0]) * R.x[0] + (f.hip[2] + f.knee[2]) * R.x[2])) / 2 + p.legOut,
      by = Math.max(hips, leg) + 0.034 * k - out;
    if (by > 0) vadd(SW, SW, R.x, side * by);
    // (sitting on the ground the hand lies on it)
    SW[1] = Math.max(SW[1], p.base + 0.055 * k);
    if (a.spot) restOn(p, a);
    offTrunk(p);
  } else if (a.kind === "local") {
    pointOf(SW, C, a.pos);
    turnOf(SF, C, a.f);
    turnOf(SN, C, a.n);
    offTrunk(p);
  } else {
    if (a.kind === "lap") {
      vmix(a.pos, f.hip, f.knee, p.sit > 0.5 ? (p.seat && p.seat.h - p.base < 0.2 ? 0.86 : 0.62) : 0.4); // (on the ground: on the knees that stand up)
      // (off the front of the thigh, whichever way that looks: up on a chair, ahead on a high bed. A long coat lies over the lap)
      vadd(a.pos, a.pos, f.thigh.z, Math.max(p.lapUp, (p.look.long ? 0.105 : 0.072) * k));
      vset(a.n, -f.thigh.z[0], -f.thigh.z[1], -f.thigh.z[2]);
      vset(SF, -f.thigh.y[0], -f.thigh.y[1], -f.thigh.y[2]);
    } else {
      if (a.at) a.at(a.pos);
      if (a.hasF) vcopy(SF, a.f);
      else {
        // fingers carry on the way the forearm comes, laid flat on the thing
        vadd(T1, a.pos, a.n, -0.06);
        reach2(a.sh, T1, p.armBones, POLE, T2, T3);
        vset(SF, T3[0] - T2[0], T3[1] - T2[1], T3[2] - T2[2]);
      }
    }
    vcopy(SN, a.n);
    vadd(SF, SF, SN, -vdot(SF, SN));
    if (vdot(SF, SF) < 1e-6) vcopy(SF, p.root.z);
    vunit(SF);
    vadd(SW, vadd(SW, a.pos, SF, -G[0] * k), SN, -G[1] * k);
  }
}
// how deep the forearm lies in the hips or in the thighs (metres, 0: clear of them), measured at three places along it
function foreInLegs(p, a) {
  const P = p.pelvis,
    k = p.k;
  let deep = 0;
  for (let n = 1; n < 4; n++) {
    const u = n * 0.28;
    for (let j = 0; j < 3; j++) T2[j] = a.el[j] + (a.wr[j] - a.el[j]) * u - P.p[j];
    seenBy(T3, P, T2);
    if (T3[1] > -0.08 * k && T3[1] < 0.16 * k && T3[2] > -0.12 * k && T3[2] < 0.12 * k) deep = Math.max(deep, p.hip * 0.9 + 0.035 * k - Math.abs(T3[0]));
    for (let i = 0; i < 2; i++) {
      // (nearest to the thigh's bone; it gets thinner towards the knee)
      const f = p.feet[i],
        B = f.thigh;
      for (let j = 0; j < 3; j++) T2[j] = a.el[j] + (a.wr[j] - a.el[j]) * u - f.hip[j];
      seenBy(T3, B, T2);
      const y = -T3[1] / p.legBones[0];
      if (y > 0 && y < 1) deep = Math.max(deep, p.lapUp * (1.12 - y * 0.3) + 0.03 * k - Math.sqrt(T3[0] * T3[0] + T3[2] * T3[2]));
    }
  }
  IN[5] = deep;
}
// how deep the forearm lies in the trunk, for a body of 1.75 m (0: clear of it), measured at three places along it; written into IN[5]
function foreInTrunk(p, a) {
  const C = p.chest,
    k = p.k;
  IN[5] = 0;
  const E = a.el,
    W = a.wr,
    O = C.p;
  for (let n = 1; n < 4; n++) {
    // (a point along the forearm, written out so that no number is handed on)
    const u = n * 0.28;
    T2[0] = E[0] + (W[0] - E[0]) * u - O[0];
    T2[1] = E[1] + (W[1] - E[1]) * u - O[1];
    T2[2] = E[2] + (W[2] - E[2]) * u - O[2];
    seenBy(T3, C, T2);
    const y = T3[1] / k;
    if (y > 0.28 || y < -0.2 || T3[2] < -0.14 * k) continue;
    GIRTH[0] = y;
    const G = girthOf(p),
      out = Math.abs(T3[0]) / ((G[0] + 0.045) * k);
    if (out >= 1) continue;
    IN[5] = Math.max(IN[5], Math.min((G[1] + 0.06) * k * Math.pow(1 - Math.pow(out, 2.4), 1 / 2.4) - T3[2], (1 - out) * (G[0] + 0.045) * k) / k);
  }
}
// a hand with nothing to do goes to its own place (belt, pocket, strap, wall) while its owner stands, and lets go to walk
function restOn(p, a) {
  const t = smooth(a.h);
  if (t <= 0) return;
  pointOf(T1, p.chest, a.spot.pos);
  vmix(SW, SW, T1, t);
  vadd(SW, SW, p.root.z, Math.sin(Math.PI * t) * 0.07);
  turnOf(T2, p.chest, a.spot.f);
  vunit(vmix(SF, SF, T2, t));
  turnOf(T2, p.chest, a.spot.n);
  vunit(vmix(SN, SN, T2, t));
}
// part of the way there, from where the arm was
function armBlend(p, i, dt) {
  const a = p.arms[i],
    C = p.chest,
    side = a.side;
  // blend from where the arm was (kept in the chest's frame, so it travels with the body)
  a.t = Math.min(1, a.t + dt / a.dur);
  const t = smooth(a.t);
  if (t < 1) {
    pointOf(T1, C, a.from.w);
    const lift = Math.sin(Math.PI * t) * Math.min(0.09, vdist(T1, SW) * 0.22); // out round the body, not through it
    vmix(SW, T1, SW, t);
    vadd(SW, SW, p.root.z, lift * (a.kind === "lap" ? 0 : 0.8));
    vadd(SW, SW, p.root.x, lift * side * 0.6);
    turnOf(T2, C, a.from.f);
    vunit(vmix(SF, T2, SF, t));
    turnOf(T2, C, a.from.n);
    vunit(vmix(SN, T2, SN, t));
    if (a.kind !== "lap") offTrunk(p); // (on its way it goes round the body too)
  }
  a.cur.curl = lerp(a.from.curl, a.curl, t);
  if (a.spot && a.kind === "rest") a.cur.curl = lerp(a.cur.curl, a.spot.curl, smooth(a.h));
  if (a.kind === "rest") a.cur.curl = lerp(a.cur.curl, 0.9, p.W[WK.run] * p.moving); // (running, loose fists)
  a.h = clamp(a.h + (p.moving < 0.15 && p.sit < 0.05 && !p.path && !p.aside ? 1.6 : -3) * dt, 0, 1);
}
const WRIST_MOST = -0.035; // the cosine of the most a hand bends from its forearm: 92 degrees
// bend the arm to reach the wrist, and set the hand on the end of it
function armBones(p, i, dt) {
  const a = p.arms[i],
    k = p.k,
    C = p.chest,
    side = a.side,
    G = a.grip;
  // a hand that crosses to the other side takes its elbow forward with it, or the forearm would go through the chest
  const over = clamp((-side * ((SW[0] - C.p[0]) * C.x[0] + (SW[1] - C.p[1]) * C.x[1] + (SW[2] - C.p[2]) * C.x[2])) / (0.07 * k), 0, 1);
  if (over > 0) for (let j = 0; j < 3; j++) POLE[j] += C.z[j] * over * 2;
  reach2(a.sh, SW, p.armBones, POLE, a.el, a.wr);
  // a forearm that would lie in the trunk: the elbow goes out and forward until it lies on it
  if (p.look.make)
    for (let n = 0; n < 4; n++) {
      foreInTrunk(p, a);
      if (IN[5] < 0.004) break;
      for (let j = 0; j < 3; j++) POLE[j] += C.x[j] * side * IN[5] * 16 + C.z[j] * IN[5] * 14;
      reach2(a.sh, SW, p.armBones, POLE, a.el, a.wr);
    }
  // and one that would lie in the hips or a thigh: the elbow comes up and out (hands in a lap, a hand on a knee)
  if (p.sit > 0.3 || p.crouch > 0.3)
    for (let n = 0; n < 4; n++) {
      foreInLegs(p, a);
      if (IN[5] < 0.006) break;
      for (let j = 0; j < 3; j++) POLE[j] += C.x[j] * side * IN[5] * 14 + C.y[j] * IN[5] * 9;
      reach2(a.sh, SW, p.armBones, POLE, a.el, a.wr);
    }
  // the elbow goes over to its new side, it is never there from one frame to the next (kept as seen from the chest)
  for (let j = 0; j < 3; j++) T2[j] = a.wr[j] - a.sh[j];
  vunit(T2);
  for (let j = 0; j < 3; j++) T1[j] = a.el[j] - a.sh[j];
  vunit(vadd(T1, T1, T2, -vdot(T1, T2)));
  seenBy(T3, C, T1);
  if (!a.bent) (vcopy(a.bend, T3), (a.bent = true));
  else if (vdist(a.bend, T3) > 0.02) {
    vunit(vmix(a.bend, a.bend, T3, 1 - Math.exp(-13 * dt)));
    turnOf(POLE, C, a.bend);
    reach2(a.sh, SW, p.armBones, POLE, a.el, a.wr);
  }
  // what is just out of reach takes the back along (poseTrunk)
  if (a.kind === "world" && !p.path) {
    const short = vdist(a.sh, SW) - p.armBones[0] - p.armBones[1] + 0.004;
    p.stretch = Math.max(p.stretch, short);
    // (turned away from it, to you: then the hand lets go, and does not point at the thing from afar)
    if (short > 0.1 && a.t >= 1 && (p.bent > 0.41 || (TALK.on && TALK.person === p))) armRest(p, i, 0.7);
  }
  // a wrist bends as far as a wrist can: past that the hand gives way towards the line of the forearm
  for (let j = 0; j < 3; j++) T1[j] = a.wr[j] - a.el[j];
  vunit(T1);
  const straight = vdot(SF, T1);
  if (straight < WRIST_MOST) {
    // (SF taken apart along the forearm and across it, and put together again at the most it may be)
    vunit(vadd(T2, SF, T1, -straight));
    const across = Math.sqrt(1 - WRIST_MOST * WRIST_MOST);
    for (let j = 0; j < 3; j++) SF[j] = T1[j] * WRIST_MOST + T2[j] * across;
    vadd(SN, SN, SF, -vdot(SN, SF));
    vunit(SN);
  }
  // remember this pose in the chest's frame
  for (let j = 0; j < 3; j++) T2[j] = a.wr[j] - C.p[j];
  seenBy(a.cur.w, C, T2);
  // how far forward and up the hand is: the back and the shoulder go after it
  a.fwd = clamp((a.cur.w[2] - 0.2 * k) / (0.28 * k), 0, 1);
  a.up = clamp((a.cur.w[1] - 0.24 * k) / (0.3 * k), 0, 1);
  seenBy(a.cur.f, C, SF);
  seenBy(a.cur.n, C, SN);
  IN[0] = side * 0.15;
  IN[1] = 0;
  IN[2] = 1;
  alongIn(FRONT, C);
  frameBone(a.upper, a.sh, a.el, FRONT);
  frameBone(a.fore, a.el, a.wr, FRONT);
  // the hand: fingers along SF, palm towards SN
  const H = a.frame;
  vcopy(H.p, a.wr);
  // (written out: see frameBone)
  const Y = H.y,
    Z = H.z;
  for (let j = 0; j < 3; j++) Y[j] = -SF[j];
  vunit(Y);
  const d = SN[0] * Y[0] + SN[1] * Y[1] + SN[2] * Y[2];
  for (let j = 0; j < 3; j++) Z[j] = SN[j] + Y[j] * -d;
  vunit(Z);
  vcross(H.x, H.y, H.z);
  IN[0] = 0;
  IN[1] = -G[0] * k;
  IN[2] = G[1] * k;
  atIn(a.touch, H);
  // how far the hand is from the thing it was told to touch (0 while still on its way)
  a.err = a.t >= 1 && (a.kind === "world" || a.kind === "lap") ? vdist(a.touch, a.pos) : 0;
}
// someone already seated when the place opens
function personSeated(p, seat) {
  p.seat = seat;
  p.sitting = true;
  p.sit = 1;
  p.hipY = seat.h + 0.082 * p.k;
  const f = seatFront(p, seat);
  personPlace(p, f[0], f[2], seat.yaw);
}
// take everyone out (a new place opens)
function peopleClear() {
  PEOPLE.length = 0;
  PLACE.movers = PLACE.movers.filter(m => !m.person);
}

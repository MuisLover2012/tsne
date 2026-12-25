// ===== the people of the big ship, their gathering, the hearth, the talk in the red room (Hearth) =====
// 1. the crowd: bodies carved once (12a), posed, baked into three pieces (body, head, arms with a lamp) and drawn many times
// 2. the hall: who stands where, the light in the old ribs, the gathering, the hearth's four ends
// 3. the deck: small lives. 4. the red room: what hands and light do in that talk
//
// ---------- 1. a crowd that costs little ----------
// Each look below is a real person, once. A copy is a mover that only says where: its boxes are the same list, packed once (moverPack below).
//   yield* crowdSteps()                 carve and bake (in a place's making; what is there already costs nothing)
//   const c = crowdPut(room, movers, { x, z, yaw, y, look, pose, name })   pose: "lamp" "stand" "sit" "low". `name`: which bundle it is drawn with (up to 64 pieces, near each other)
//   c.on = false hides it; c.lift 0..1 how high the lamp is; c.head: radians the head is turned; c.lit false: the flame is out. crowdPlace(c) after a change
const CROWD = {
  set: {}, // look + pose -> the baked pieces
  looks: [
    { h: 1.7, fat: -0.5, broad: 0.95, fem: true, build: 0, skin: 3, hair: HAIR.black, style: "bun", chin: "pointed", nose: "straight", brow: "thin", gaunt: 0.4, top: "wrap", suit: DYE.umber, patch: DYE.rust, under: DYE.sand, dark: DYE.ink, side: 1, wraps: true },
    { h: 1.78, fat: -0.4, broad: 1.04, skin: 4, hair: HAIR.brown, style: "short", chin: "square", nose: "broken", gaunt: 0.5, stubble: 0.5, top: "jacket", suit: DYE.slate, under: DYE.umber, patch: DYE.sand, dark: DYE.mud, side: -1 },
    { h: 1.64, fat: 0.1, broad: 0.96, fem: true, skin: 12, hair: HAIR.grey, style: "long", chin: "round", nose: "broad", old: true, top: "apron", suit: DYE.moss, patch: DYE.bone, dark: DYE.mud, side: 1, scarf: DYE.rust },
    { h: 1.74, fat: -0.7, broad: 0.92, build: 0, skin: 2, hair: HAIR.white, style: "monk", chin: "long", nose: "hooked", gaunt: 0.8, old: true, beard: "long", top: "overall", suit: DYE.ash, patch: DYE.rust, dark: DYE.mud, side: 1, knees: true },
    { h: 1.82, fat: -0.2, broad: 1.1, skin: 13, hair: HAIR.dark, style: "rows", chin: "square", nose: "straight", beard: "short", top: "vest", suit: DYE.rust, under: DYE.ash, patch: DYE.teal, dark: DYE.ink, side: -1, pushed: true },
    { h: 1.67, fat: -0.4, broad: 0.92, fem: true, build: 0, skin: 2, hair: HAIR.dark, style: "curls", chin: "round", nose: "broad", top: "jersey", suit: [0.3, 0.27, 0.26], patch: DYE.teal, under: DYE.bone, dark: DYE.mud, side: 1, pushed: true },
    { h: 1.72, fat: -0.3, broad: 1, skin: 3, hair: HAIR.iron, style: "bald", chin: "long", nose: "broad", stubble: 0.4, gaunt: 0.4, top: "coat", suit: DYE.ink, under: DYE.sand, patch: DYE.umber, dark: DYE.mud, side: 1, scarf: DYE.ash },
    { h: 1.28, fat: -0.4, broad: 0.86, build: 0, skin: 4, hair: HAIR.red, style: "bob", chin: "round", nose: "straight", top: "jersey", suit: DYE.teal, patch: DYE.sand, under: DYE.bone, dark: DYE.mud, side: -1, pushed: true },
    { h: 1.76, fat: 0.3, broad: 1.08, skin: 12, hair: HAIR.red, style: "monk", chin: "round", nose: "broad", beard: "short", top: "apron", suit: DYE.umber, patch: DYE.sand, hide: [0.3, 0.24, 0.17], dark: DYE.ink, side: 1, tools: true },
    { h: 1.71, fat: -0.6, broad: 0.93, fem: true, build: 0, skin: 13, hair: HAIR.black, style: "locs", chin: "long", nose: "hooked", gaunt: 0.5, top: "coat", long: true, suit: DYE.teal, under: DYE.ash, patch: DYE.rust, dark: DYE.mud, side: -1, scarf: DYE.sand },
    { h: 1.69, fat: -0.3, broad: 0.98, skin: 4, hair: HAIR.fair, style: "curls", chin: "square", nose: "straight", top: "jacket", suit: DYE.moss, under: DYE.bone, patch: DYE.umber, dark: DYE.slate, side: 1, cape: true },
    // (two more children, who only sit: the school)
    { h: 1.2, only: "sit", fat: -0.5, broad: 0.86, build: 0, fem: true, skin: 13, hair: HAIR.black, style: "locs", chin: "pointed", nose: "straight", top: "wrap", suit: DYE.rust, patch: DYE.sand, under: DYE.bone, dark: DYE.mud, side: 1, scarf: DYE.ash },
    { h: 1.24, only: "sit", fat: -0.2, broad: 0.9, build: 0, skin: 2, hair: HAIR.fair, style: "short", chin: "round", nose: "broad", top: "jacket", suit: DYE.moss, patch: DYE.rust, under: DYE.bone, dark: DYE.ink, side: -1 },
  ],
}; // prettier-ignore
{
  // a copy is packed as what it is a copy of
  const pack = moverPack;
  moverPack = function* (m) {
    return m.like ? (m.like.pack ||= yield* pack(m.like)) : yield* pack(m);
  };
  // and is drawn with those near it (not `person`: those go when the place's people are made anew)
  const key = groupKey;
  groupKey = (m, i) => (m.bundle ? "bundle:" + m.bundle : key(m, i));
}
// box b of a part that stands at matrix M (row of columns), as a box of the whole
function crowdBox(b, M, warm, whole) {
  boxTurn(b);
  const X = [M[0], M[1], M[2]], Y = [M[4], M[5], M[6]], Z = [M[8], M[9], M[10]], put = v => [0, 1, 2].map(i => X[i] * v[0] + Y[i] * v[1] + Z[i] * v[2] + M[12 + i]); // prettier-ignore
  const half = b.a.map((v, i) => (b.b[i] - v) / 2), mid = put(b.a.map((v, i) => (v + b.b[i]) / 2)); // prettier-ignore
  const q = crowdQuat(crowdQuatOf(X, Y, Z), b.quat || [0, 0, 0, 1]);
  const ax = [0, 1, 2].map(i => quatPut(q, [0, 1, 2].map(k => (k === i ? half[i] : 0)))), out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k])); // prettier-ignore
  let c = b.c;
  if (warm) {
    // (the flame they hold lights them from below: painted in, for hundreds of flames can't each be a lamp)
    const d = Math.hypot(mid[0] - warm[0], mid[1] - warm[1], mid[2] - warm[2]), k = 0.72 * Math.exp(-((d / 0.4) ** 2)) * (mid[0] > 0.02 ? 1 : 0.35); // prettier-ignore
    c = [c[0] * (1 + k) + 0.1 * k, c[1] * (1 + k * 0.72) + 0.045 * k, c[2] * (1 + k * 0.3)];
  }
  const L = b.round === undefined ? whole.round : b.round, round = L ? [...put(L), ...put(L.slice(3))] : null; // prettier-ignore
  return { a: mid.map((v, i) => v - half[i]), b: mid.map((v, i) => v + half[i]), quat: q, lo: mid.map((v, i) => v - out[i]), hi: mid.map((v, i) => v + out[i]), c, kind: b.kind, wear: b.wear, seed: b.seed, rim: b.rim, solid: false, noShadow: true, round, flat: b.flat || whole.flat, bend: b.bend ?? whole.bend }; // prettier-ignore
}
const crowdQuat = ([a, b, c, d], [e, f, g, h]) => [d * e + a * h + b * g - c * f, d * f - a * g + b * h + c * e, d * g + a * f - b * e + c * h, d * h - a * e - b * f - c * g]; // prettier-ignore
function crowdQuatOf(X, Y, Z) {
  const t = X[0] + Y[1] + Z[2];
  if (t > 0) { const s = Math.sqrt(t + 1) * 2; return [(Y[2] - Z[1]) / s, (Z[0] - X[2]) / s, (X[1] - Y[0]) / s, s / 4]; } // prettier-ignore
  if (X[0] > Y[1] && X[0] > Z[2]) { const s = Math.sqrt(1 + X[0] - Y[1] - Z[2]) * 2; return [s / 4, (Y[0] + X[1]) / s, (Z[0] + X[2]) / s, (Y[2] - Z[1]) / s]; } // prettier-ignore
  if (Y[1] > Z[2]) { const s = Math.sqrt(1 + Y[1] - X[0] - Z[2]) * 2; return [(Y[0] + X[1]) / s, s / 4, (Z[1] + Y[2]) / s, (Z[0] - X[2]) / s]; } // prettier-ignore
  const s = Math.sqrt(1 + Z[2] - X[0] - Y[1]) * 2;
  return [(Z[0] + X[2]) / s, (Z[1] + Y[2]) / s, s / 4, (X[1] - Y[0]) / s];
}
const CROWD_POSES = {
  stand: p => ((p.dropWant = 0.08), 0),
  lamp: p => (crowdHands(p, [0, 0.3, 0.27]), (p.dropWant = 0.1), 1),
  high: p => (crowdHands(p, [0, 0.8, 0.25], 0.9), (p.dropWant = -0.12), 1),
  sit: p => (personSit(p, { x: -0.05, z: 0, h: 0.42, yaw: 0 }), (p.dropWant = 0.12), 0),
  low: p => (Object.assign(p, { crouchWant: 1, leanWant: 0.5, dropWant: 0.5 }), armHold(p, 0, [0.09, 0.47, 0.16], [-0.3, 1, 0], [-0.5, 0, -0.8], 0.05, 0.4), armHold(p, 1, [-0.09, 0.47, 0.16], [0.3, 1, 0], [0.5, 0, -0.8], 0.05, 0.4), 0), // (down, arms over the head)
}; // prettier-ignore
// both hands round something small at `at` (their own chest's metres)
function crowdHands(p, at, up = 0.35) {
  for (const s of [1, -1]) armHold(p, s > 0 ? 0 : 1, [at[0] + s * 0.05, at[1] - 0.02, at[2] - 0.05], [-s * 0.25, up, 1], [-s, 0, 0.12], 0.05, 0.5);
}
// carve and bake every look in the poses asked for
function* crowdSteps(poses = ["lamp", "high", "stand", "sit", "low"]) {
  const spare = { feet: 0 }; // prettier-ignore
  for (let n = 0; n < CROWD.looks.length; n++) {
    const only = CROWD.looks[n].only;
    if (poses.every(q => CROWD.set[n + q] || (only && q !== only))) continue;
    const place = PLACE;
    PLACE = { id: "crowd", rooms: [new Room("none", [-9, -9, 9, 9])], movers: [], uses: [] };
    const p = yield* crowdBody(CROWD.looks[n], n, place);
    for (const pose of poses) {
      if (CROWD.set[n + pose] || (only && pose !== only)) continue;
      PLACE = { id: "crowd", rooms: [new Room("none", [-9, -9, 9, 9])], movers: [], uses: [] };
      Object.assign(p, { sitting: false, sit: 0, seat: null, crouch: 0, crouchWant: 0, lean: 0, leanWant: 0, leanV: 0, drop: 0, dropWant: 0, hipY: BONE.hip * p.k, look_: [8, 1.35 * p.k, 0], t: n * 3 });
      for (const i of [0, 1]) (armRest(p, i, 0.05), (p.arms[i].t = 1));
      personPlace(p, 0, 0, 0);
      const holds = CROWD_POSES[pose](p);
      const own = PLACE;
      for (let i = 0; i < 90; i++) {
        ((p.blink = 3), personPose(p, 1 / 40));
        if (i % 18 === 17) ((PLACE = place), yield, (PLACE = own)); // (a little at a time)
      }
      PLACE = place;
      yield* crowdBake(p, n + pose, holds);
    }
    PLACE = place;
    yield;
  }
}
// (a trial body: it is carved, and on no list. PLACE is only changed between two steps of it)
function* crowdBody(look, n, place) {
  const own = PLACE, it = personSteps({ id: "crowd" + n, name: "", look: { ...look }, x: 0, z: 0 }, true); // prettier-ignore
  for (;;) {
    PLACE = own;
    const r = it.next(), later = LATER; // prettier-ignore
    PLACE = place;
    LATER = null;
    if (r.done) {
      for (const m of Object.values(r.value.parts).flat(2)) if (m && m.mat) m.hidden = false; // (a new part stays hidden until its body is posed, and a trial body's parts are on nobody's list)
      return r.value;
    }
    yield;
    LATER = later;
  }
}
CROWD.tin = new Mover("tin", null, [0, 0, 0]);
CROWD.tin.box(-0.036, -0.05, -0.036, 0.036, 0.028, 0.036, [0.5, 0.3, 0.17], { solid: false, noShadow: true, wear: 1 }), CROWD.tin.box(-0.042, -0.055, -0.042, 0.042, -0.04, 0.042, [0.2, 0.15, 0.13], { solid: false, noShadow: true, wear: 1 });
function* crowdBake(p, key, holds) {
  const M = p.parts, C = p.chest, mv = n => Object.assign(new Mover(n, null, [0, 0, 0]), {}), set = { body: mv("b"), head: mv("h"), arms: mv("a") }; // prettier-ignore
  const w = holds ? [0, 1].reduce((s, i) => s.map((v, k) => v + p.arms[i].frame.p[k] / 2), [0, 0, 0]) : null, lamp = w && [w[0] + 0.05, w[1] + 0.02, w[2]]; // prettier-ignore
  const add = (to, parts) => { for (const m of parts) if (m && !m.hidden) for (const b of m.list) to.list.push(crowdBox(b, m.mat, lamp, m)); }; // prettier-ignore
  add(set.body, [M.pelvis, M.chest, ...M.thigh, ...M.shin, ...M.foot, ...(M.skirt || [])]);
  yield;
  add(set.head, [M.head, M.eyes, M.iris, M.mouth]);
  yield;
  add(set.arms, [...M.upper, ...M.fore, ...M.hands.flat()]);
  if (lamp) {
    const o = { solid: false, noShadow: true, wear: 1 }, [x, y, z] = lamp; // prettier-ignore
    set.arms.box(x - 0.036, y - 0.055, z - 0.036, x + 0.036, y + 0.028, z + 0.036, [0.5, 0.3, 0.17], o);
    set.arms.box(x - 0.042, y - 0.06, z - 0.042, x + 0.042, y - 0.045, z + 0.042, [0.2, 0.15, 0.13], o);
    set.flame = mv("f");
    set.flame.box(-0.014, 0.0, -0.014, 0.014, 0.062, 0.014, [1, 0.68, 0.3], { glow: 0.34, solid: false, lampless: true });
    set.flame.box(-0.026, 0.004, -0.026, 0.026, 0.026, 0.026, [1, 0.5, 0.18], { glow: 0.12, solid: false, lampless: true });
    set.at = [x, y + 0.03, z];
  }
  set.neck = [C.p[0] + C.y[0] * 0.33, C.p[1] + C.y[1] * 0.33, C.p[2]];
  set.sh = [(p.arms[0].sh[0] + p.arms[1].sh[0]) / 2, (p.arms[0].sh[1] + p.arms[1].sh[1]) / 2, 0];
  // (every copy is kept whole on the card, so what is smaller than a fingertip goes; those who crouch are only seen for a moment)
  const least = key.endsWith("low") ? 0.026 : 0.0155;
  for (const k of ["body", "head", "arms"]) set[k].list = set[k].list.filter(b => b.glow || boxSize(b) > (k === "head" ? Math.min(least, 0.02) * 0.75 : least));
  CROWD.set[key] = set;
}
// one of them: up to five pieces that only know where they are
function crowdPut(room, movers, d) {
  const n = d.look % (d.pose === "sit" ? CROWD.looks.length : 11), set = CROWD.set[n + (d.pose || "lamp")], c = { x: d.x, z: d.z, y: d.y || 0, yaw: d.yaw || 0, on: true, lift: 0, head: 0, lit: true, dx: 0, dz: 0, tilt: 0, k: d.k || 1, set, high: CROWD.set[n + "high"], low: CROWD.set[n + "low"], down: 0, seed: hash(d.x * 7.3 + d.z * 3.1), parts: {} }; // prettier-ignore
  const add = (k, like) => {
    if (!like || !like.list.length) return;
    const m = new Mover((d.name || "crowd") + ":" + k, room, [d.x, 0, d.z]);
    Object.assign(m, { list: like.list, like, bundle: d.name || "crowd", mat: new Float32Array(16) });
    m.mat.set(ONE);
    movers.push(m);
    c.parts[k] = m;
  };
  add("body", set.body), add("head", set.head), add("arms", set.arms);
  if (set.flame) (add("up", c.high.arms), add("flame", set.flame), add("tin", CROWD.tin));
  if (d.low) add("low", (c.low.all ||= { list: [...c.low.body.list, ...c.low.head.list, ...c.low.arms.list] }));
  crowdPlace(c);
  return c;
}
// write where all of it is now. The body: turned by yaw, tipped a little by `tilt`; the head turns on the neck, the arms at the shoulders
const CROWD_M = new Float32Array(16);
function crowdTurn(m, c, tilt, at, about, turn, pitch) {
  // turn about `about` first (turn: round the upright, pitch: forward down), then the body's own place
  const cy = Math.cos(turn), sy = Math.sin(turn), cp = Math.cos(pitch), sp = Math.sin(pitch), k = c.k; // prettier-ignore
  const Y = Math.cos(c.yaw), S = Math.sin(c.yaw), ct = Math.cos(tilt), st = Math.sin(tilt), M = m.mat; // prettier-ignore
  for (let i = 0; i < 4; i++) {
    let x = i === 0 ? 1 : 0, y = i === 1 ? 1 : 0, z = i === 2 ? 1 : 0; // prettier-ignore
    if (i === 3) ((x = at[0] - about[0]), (y = at[1] - about[1]), (z = at[2] - about[2]));
    // pitch round z (x is forward): forward goes down
    const x1 = x * cp + y * sp, y1 = -x * sp + y * cp; // prettier-ignore
    let x2 = x1 * cy - z * sy, z2 = x1 * sy + z * cy, y2 = y1; // prettier-ignore
    if (i === 3) ((x2 += about[0]), (y2 += about[1]), (z2 += about[2]));
    const y3 = y2 * ct - z2 * st, z3 = y2 * st + z2 * ct; // (the tilt: to the side, from the feet)
    M[i * 4] = (x2 * Y - z3 * S) * k;
    M[i * 4 + 1] = y3 * k;
    M[i * 4 + 2] = (x2 * S + z3 * Y) * k;
  }
  M[12] += c.x + c.dx;
  M[13] += c.y;
  M[14] += c.z + c.dz;
  M[15] = 1;
  m.at[0] = c.x;
  m.at[2] = c.z;
}
const CROWD_0 = [0, 0, 0], CROWD_L = [0, 0, 0]; // prettier-ignore
function crowdPlace(c) {
  const P = c.parts, S = c.set, here = c.on && !c.away, on = here && !c.down && !c.left, up = c.lift > 0.5; // prettier-ignore
  P.body.hidden = P.head.hidden = !on;
  if (P.low) P.low.hidden = !(here && c.down && !c.left);
  if (P.arms) P.arms.hidden = !on || (up && !!P.up);
  if (P.up) P.up.hidden = !on || !up;
  if (P.flame) P.flame.hidden = !here || !c.lit;
  if (P.tin) P.tin.hidden = !here || !(c.down || c.left);
  if (!here) return;
  const t = c.tilt;
  if (c.down || c.left) {
    // (left: they ran, and only the lamp is there still, on the floor)
    if (P.tin) (vset(CROWD_L, 0.42, 0.055, 0.1), crowdTurn(P.tin, c, 0, CROWD_L, CROWD_L, 0, 0));
    if (P.low) crowdTurn(P.low, c, 0, CROWD_0, CROWD_0, 0, 0);
    if (P.flame) (vset(CROWD_L, 0.42, 0.085, 0.1), crowdTurn(P.flame, c, 0, CROWD_L, CROWD_L, 0, 0)); // (the lamp stands on the floor)
    return;
  }
  crowdTurn(P.body, c, t, CROWD_0, CROWD_0, 0, 0);
  crowdTurn(P.head, c, t, CROWD_0, S.neck, c.head, -0.12 * c.lift);
  if (!P.arms) return;
  const p = -c.lift * 1.15;
  if (!up || !P.up) crowdTurn(P.arms, c, t, CROWD_0, S.sh, c.head * 0.1, p);
  else crowdTurn(P.up, c, t, CROWD_0, c.high.sh, c.head * 0.1, (1 - c.lift) * 1.0);
  if (!P.flame) return;
  if (up) crowdTurn(P.flame, c, t, c.high.at, c.high.sh, 0, (1 - c.lift) * 1.0);
  else crowdTurn(P.flame, c, t, S.at, S.sh, 0, p);
}

// ---------- 2. the hall of the dead reactor ----------
// HEARTH_A: the way (radians) the stand before the core looks: at the arch from the deck, the gallery and the red door
const HEARTH_A = -0.72, HEARTH_AT = R => [30 + Math.cos(HEARTH_A) * R, 32.6 + Math.sin(HEARTH_A) * R]; // prettier-ignore
const hearthSpot = (R, a) => [BIG_CORE[0] + Math.cos(HEARTH_A + a) * R, BIG_CORE[1] + Math.sin(HEARTH_A + a) * R];
// how high the floor is in the hall: the core's three steps
const hearthGround = (x, z) => { const R = len2(x - BIG_CORE[0], z - BIG_CORE[1]); return R > 4.35 ? 0 : R > 3.72 ? 0.22 : R > 3.16 ? 0.46 : 0.8; }; // prettier-ignore
// a line of old light under the plates, from the core to the foot of a rib
function hearthFloor(r, movers, out, rib, x, z, X, Z) {
  const a = Math.atan2(z - Z, x - X), R0 = 4.42, R1 = len2(x - X, z - Z), c = Math.cos(a), s = Math.sin(a), turn = [0, -a, 0], mid = (R0 + R1) / 2; // prettier-ignore
  r.box(X + c * mid - (R1 - R0) / 2, -0.02, Z + s * mid - 0.075, X + c * mid + (R1 - R0) / 2, 0.006, Z + s * mid + 0.075, [0.1, 0.095, 0.11], { wear: 0.4, solid: false, turn });
  const m = new Mover("rib" + rib + ":f", r, [X + c * R0, 0.006, Z + s * R0]);
  m.box(-0.035, 0, 0, 0.035, 0.008, R1 - R0, [1, 0.56, 0.2], { glow: 0.32, solid: false, lampless: true });
  Object.assign(m, { hidden: true, bundle: "hearth", mat: matMove(0, -9, 0) });
  movers.push(m), out.push({ m, floor: a, at: [X + c * R0, 0.006, Z + s * R0], l: (R1 - R0) / 2, n: -1, rib });
}
// the stand for the case, two posts, and the lamps of a full hall
function hearthStand(r, movers, L, X, Z) {
  const o = { wear: 1 }, soft = { wear: 1, solid: false }, turn = [0, -HEARTH_A, 0], at = (R, a) => [X + Math.cos(HEARTH_A + a) * R, Z + Math.sin(HEARTH_A + a) * R], C = BIGC; // prettier-ignore
  const [x, z] = at(2.72, 0);
  r.box(x - 0.2, 0.8, z - 0.2, x + 0.2, 1.62, z + 0.2, C.old, { ...o, turn });
  r.box(x - 0.27, 1.62, z - 0.29, x + 0.27, 1.7, z + 0.29, C.ochre, { ...o, turn });
  r.box(x - 0.25, 0.8, z - 0.25, x + 0.25, 0.94, z + 0.25, 15, { ...soft, turn });
  for (const a of [-0.34, 0.34]) { const [u, v] = at(3.45, a); r.box(u - 0.06, 0.46, v - 0.06, u + 0.06, 2.5, v + 0.06, C.rust, { ...o, turn }), r.box(u - 0.1, 2.5, v - 0.1, u + 0.1, 2.56, v + 0.1, C.ochre, { ...soft, turn }); } // prettier-ignore
  // the core's old mouth behind it: a black gap with a worn lip, where the light comes from
  const [mx, mz] = at(2.33, 0);
  r.box(mx - 0.06, 1.0, mz - 0.62, mx + 0.06, 2.42, mz + 0.62, [0.05, 0.045, 0.055], { wear: 0, solid: false, turn });
  for (const [y0, y1, w] of [[0.9, 1.02, 0.72], [2.38, 2.5, 0.72]]) r.box(mx - 0.1, y0, mz - w, mx + 0.1, y1, mz + w, C.ochre, { ...soft, turn });
  const mouth = new Mover("ribm:m", r, [mx, 1.05, mz]);
  mouth.box(-0.55, 0, -0.02, 0.55, 1.3, 0.09, [1, 0.72, 0.36], { glow: 0.5, solid: false, lampless: true });
  Object.assign(mouth, { hidden: true, bundle: "hearth", mat: matMove(0, -9, 0) });
  movers.push(mouth), (L.mouth = mouth), (L.mouthAt = [mx, 1.05, mz]);
  // the case, as it is carried and as it stands here
  const pack = new Mover("case:hall", r, [x, 1.7, z]);
  pack.box(-0.17, 0, -0.11, 0.17, 0.19, 0.11, [0.14, 0.14, 0.17], soft), pack.box(-0.18, 0.02, -0.12, -0.13, 0.17, 0.12, C.ochre, soft), pack.box(0.13, 0.02, -0.12, 0.18, 0.17, 0.12, C.ochre, soft);
  pack.box(-0.06, 0.19, -0.02, 0.06, 0.22, 0.02, WORN, soft);
  Object.assign(pack, { hidden: true, bundle: "hearth", mat: matMove(0, -9, 0) });
  const line = new Mover("case:line", r, [x, 1.7, z]);
  line.box(-0.12, 0.1, 0.11, 0.12, 0.112, 0.114, [0.55, 0.9, 1], { glow: 0.3, solid: false, lampless: true });
  Object.assign(line, { hidden: true, bundle: "hearth", mat: matMove(0, -9, 0) });
  movers.push(pack, line), Object.assign(L, { hcase: pack, hline: line, hcaseAt: [x, 1.7, z] });
  L.hcaseLamp = r.lamp(x, 2.0, z, { power: 5, reach: 4, cone: 179, c: [0.5, 0.85, 1], shadow: false, bare: true, pure: true, dir: [Math.cos(HEARTH_A), 0.3, Math.sin(HEARTH_A)], on: 0 });
  // the light of all their flames together, four of it, and one high up for when the ribs burn
  L.hcrowd = [0.35, 1.95, 3.5, 5.15].map(a => r.lamp(X + Math.cos(a) * 6.9, 2.9, Z + Math.sin(a) * 6.9, { power: 13, reach: 6.5, cone: 179, fill: 0.55, c: [1, 0.58, 0.25], dir: [Math.cos(a) * 0.35, -1, Math.sin(a) * 0.35], shadow: false, bare: true, on: 0 }));
  // the walls between the ribs, when these burn
  L.hribs = [[30, 5.5, 23.4, 0, -1], [39.4, 5.5, 32.6, 1, 0]].map(([x, y, z, a, b]) => r.lamp(x, y, z, { power: 20, reach: 11, cone: 179, fill: 0.5, c: [1, 0.55, 0.24], dir: [a, 0.5, b], shadow: false, bare: true, on: 0 }));
  L.hhigh = r.lamp(X, 8.8, Z, { power: 62, reach: 16, cone: 179, fill: 0.5, c: [1, 0.72, 0.4], dir: [0, 1, 0], shadow: false, bare: true, on: 0 });
}
// who stands where: rows round the core, an aisle for the case, a lane from the arch, nobody in a crate
const HEARTH_OFF = [[21.2, 34.2, 22.8, 37], [23.4, 40.2, 26.2, 41.7], [35.4, 39.6, 38, 41.1], [37.2, 31.4, 38.7, 34], [19.2, 41.4, 21, 43.2], [21.2, 25, 26.4, 25.7], [32.4, 22.4, 38, 23.1], [21.2, 27, 24.8, 27.7]]; // prettier-ignore
function hearthPlaces() {
  const [X, Z] = BIG_CORE, out = [], [px, pz] = hearthSpot(5.7, -0.4); // prettier-ignore
  [5.45, 6.25, 7.05, 7.85, 8.65, 9.45, 10.3].forEach((R, row) => {
    const n = Math.floor((6.283 * R) / 0.8);
    for (let i = 0; i < n; i++) {
      const h = hash(row * 31 + i * 1.7), a = ((i + 0.5 * (row % 2) + (h - 0.5) * 0.35) / n) * 6.283, r = R + (hash(i * 3.3 + row) - 0.5) * 0.3, x = X + Math.cos(a) * r, z = Z + Math.sin(a) * r; // prettier-ignore
      if (x < 20.3 || x > 38.9 || z < 21.9 || z > 43.2) continue;
      const da = Math.atan2(Math.sin(a - HEARTH_A), Math.cos(a - HEARTH_A)), side = Math.abs(Math.sin(da) * r); // prettier-ignore
      if (Math.cos(da) > 0 && side < 0.95) continue; // (the aisle)
      if (Math.abs(x - 29.4) < 0.75 && z < 27) continue; // (the lane from the arch)
      if (len2(x - px, z - pz) < 0.85) continue; // (where you stand when it is lit)
      if (HEARTH_OFF.some(b => x > b[0] - 0.3 && x < b[2] + 0.3 && z > b[1] - 0.3 && z < b[3] + 0.3)) continue;
      if (hash(row * 7.7 + i * 5.1) < 0.05 + row * 0.045) continue;
      const kid = row < 2 && hash(i * 9.1 + row) < 0.12;
      out.push({ x, z, row, a, R: r, yaw: Math.atan2(Z - z, X - x) + (hash(i * 4.4 + row) - 0.5) * 0.3, look: kid ? 7 : [0, 1, 2, 3, 4, 5, 6, 8, 9, 10][(i * 3 + row * 4 + (hash(i * 2.9 + row * 13) > 0.7 ? 1 : 0)) % 10], k: 0.95 + 0.09 * hash(i * 6.1 + row) });
    }
  });
  return out.sort((p, q) => Math.floor(p.R / 1.7) - Math.floor(q.R / 1.7) || p.a - q.a);
}
// make them (in the place's making)
function* hearthCrowdSteps(r, movers, L) {
  yield* crowdSteps();
  L.crowd = [];
  const all = hearthPlaces();
  for (let i = 0; i < all.length; i++) {
    const c = crowdPut(r, movers, { ...all[i], pose: "lamp", low: i % 3 === 0, name: "hall" + Math.floor(i / 6) });
    Object.assign(c, { R: all[i].R, a: all[i].a, row: all[i].row, yaw0: c.yaw, want: 0 });
    L.crowd.push(c);
    if (i % 12 === 0) yield;
  }
}

// from the outer ways you see them only through the crawlway (x 12.25..17.75, its middle at z 30.6): off that line none of them is drawn
function hearthAway(L) {
  const x = BODY.x, away = x > -4 && x < 12.25 && BODY.z > 21 && BODY.z < 50 && Math.abs(BODY.z - 30.6) > 1.8 + (12.25 - x) * 0.34; // prettier-ignore
  if (away === !!L.crowdAway) return;
  L.crowdAway = away;
  for (const c of L.crowd) ((c.away = away), crowdPlace(c));
}

// ----- the light: `s` metres the light has run from the core along each line -----
const HEARTH = { s: 0, at: 0, tick: 0 };
const HEARTH_MAT = new Float32Array(16);
// show every line lit as far as s (each rib a breath later than the one before); most: how high it may go
function hearthRun(s) {
  const L = PLACE.L;
  HEARTH.s = s;
  if (!L.lines) return;
  for (const q of L.lines) {
    const floor = L.lines.find(p => p.rib === q.rib && p.n < 0).l * 2, s0 = q.floor !== undefined ? 0 : floor + (q.n ? 1.8 + (q.n - 1) * q.l * 2 : 0), k = clamp((s - HEARTH_LATE[q.rib] - s0) / (q.l * 2), 0, 1); // prettier-ignore
    if (q.k === k) continue;
    q.k = k;
    q.m.hidden = k <= 0.001;
    const M = q.m.mat;
    if (q.floor !== undefined) {
      const c = Math.cos(q.floor), n = Math.sin(q.floor); // prettier-ignore
      M.set([-n, 0, c, 0, 0, 1, 0, 0, c * k, 0, n * k, 0, ...q.at, 1]);
      continue;
    }
    const X = quatPut(q.q, [1, 0, 0]), Y = quatPut(q.q, [0, 1, 0]), Z = quatPut(q.q, [0, 0, 1]); // prettier-ignore
    M.set([...X, 0, ...Y.map(v => v * k), 0, ...Z, 0, ...q.at.map((v, i) => v - Y[i] * q.l), 1]);
  }
  const on = s > 0.01 ? clamp(s / 1.2, 0, 1) : 0, c = Math.cos(HEARTH_A), n = Math.sin(HEARTH_A), P = L.mouthAt; // prettier-ignore
  L.mouth.hidden = !on;
  L.mouth.mat.set([-n * on, 0, c * on, 0, 0, on, 0, 0, c, 0, n, 0, P[0], P[1] + 0.65 * (1 - on), P[2], 1]);
}
const HEARTH_LATE = [1.6, 0, 1.1, 0.3, 1.9, 1.2, 2.2, 1.7, 0.6, 1.5, 0.2, 1.9]; // (by the rib's number: those the stand looks at are first)
// the case: carried by p before the chest, on its stand, or gone
function hearthCase(p) {
  const L = PLACE.L, a = L.hcase, b = L.hline; // prettier-ignore
  a.hidden = b.hidden = !p;
  if (!p) return;
  if (p === "stand") {
    const c = Math.cos(HEARTH_A), n = Math.sin(HEARTH_A); // prettier-ignore
    for (const m of [a, b]) (m.mat.set([-n, 0, c, 0, 0, 1, 0, 0, c, 0, n, 0, ...L.hcaseAt, 1]), m.at.splice(0, 3, ...L.hcaseAt));
  } else {
    const C = p.chest, at = hearthPoint(C, 0, 0.2, 0.27); // prettier-ignore
    for (const m of [a, b]) (m.mat.set([...C.x, 0, 0, 1, 0, 0, ...C.z, 0, ...at, 1]), m.at.splice(0, 3, ...at));
  }
}
const hearthPoint = (F, x, y, z) => [0, 1, 2].map(i => F.p[i] + F.x[i] * x + F.y[i] * y + F.z[i] * z);

// ---------- the sound of so many ----------
// Everything of the hall is sung into one way out, which knows how far off you are (hearthEar, every tick)
const HEARTH_SOUND = { out: null, to: 0 };
function hearthOut() {
  const g = SOUND.g;
  if (!g || typeof scoreGraph !== "function" || g.C.state !== "running") return null;
  const S = (SCORE.on ||= scoreGraph(g));
  if (HEARTH_SOUND.S !== S) {
    const lp = S.filt("lowpass", 3000, 0.4, S.top), e = S.gain(0, lp); // prettier-ignore
    e.connect(S.gain(0.75, S.room));
    Object.assign(HEARTH_SOUND, { S, out: e, lp });
  }
  return S;
}
function hearthEar() {
  if (!HEARTH_SOUND.out) return;
  const h = roomAt(BODY.x, BODY.y + 1, BODY.z), n = PLACE.id === "bigship" && h ? h.name : "", d = len2(BODY.x - 30, BODY.z - 32.6), t = HEARTH_SOUND.S.C.currentTime; // prettier-ignore
  const [v, f] = n === "shrine" ? [lerp(1, 0.6, clamp((d - 4) / 9, 0, 1)), 3400] : n === "deck" ? [0.22, 700] : n === "loft" || n === "holding" ? [0.24, 520] : n === "ring" || n === "vent" ? [0.32, 620] : n ? [0.05, 300] : [0, 300]; // prettier-ignore
  if (Math.abs(v - HEARTH_SOUND.to) > 0.02) (HEARTH_SOUND.out.gain.setTargetAtTime((HEARTH_SOUND.to = v), t, 0.4), HEARTH_SOUND.lp.frequency.setTargetAtTime(f, t, 0.4));
}
// a hall answers: every syllable from many throats, not quite together, and the room after it
function hearthChant(n, lift = 0) {
  const S = hearthOut();
  if (!S) return;
  const t0 = S.C.currentTime + 0.03, ah = scoreMouth(S, HEARTH_SOUND.out, "ah"), oh = scoreMouth(S, HEARTH_SOUND.out, "oh"); // prettier-ignore
  for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) {
    const m = 38 + [0, 3, 5, 7, 10, 12, 14, 17, 19][k] + lift + (i === n - 1 ? -1.5 : 0) + hash(i + k * 3) * 1.6, t = t0 + i * 0.3 + hash(k * 7 + i) * 0.085; // prettier-ignore
    const e = scoreEnv(S, i % 2 ? ah : oh, t, i === n - 1 ? 0.62 : 0.3, 0.05, 0.05, 0.2);
    scoreOsc(S, e, t, 0.7, noteHz(m), "throat", hash(k + i) * 30 - 15, noteHz(m - 0.8));
  }
  if (n > 0) { const s = S.C.createBufferSource(), b = S.filt("bandpass", 1500, 0.8, scoreEnv(S, HEARTH_SOUND.out, t0, n * 0.3 + 0.3, 0.018, 0.08, 0.25)); s.buffer = S.g.noise; s.connect(b), s.start(t0), s.stop(t0 + n * 0.3 + 0.4); } // (breath in it) // prettier-ignore
}
// the song without words. [beat, note, beats]; a beat is 0.94 s. One old voice first, then all of them, then a second line under it
const HEARTH_SONG = {
  beat: 0.94,
  one: [[0, 62, 2], [2, 65, 1], [3, 64, 1], [4, 62, 2], [6, 57, 2]],
  all: [[8, 62, 2], [10, 65, 1], [11, 67, 1], [12, 69, 3], [15, 67, 1], [16, 65, 2], [18, 64, 1], [19, 60, 1], [20, 62, 4], [24, 69, 2], [26, 70, 1], [27, 69, 1], [28, 67, 2], [30, 65, 1], [31, 64, 1], [32, 62, 6]],
  low: [[8, 50, 4], [12, 53, 4], [16, 46, 4], [20, 50, 4], [24, 53, 4], [28, 48, 4], [32, 50, 6]],
  mid: [[24, 65, 4], [28, 64, 2], [30, 62, 2], [32, 57, 6]],
}; // prettier-ignore
const HEARTH_SONG_LONG = 39 * HEARTH_SONG.beat;
function hearthSong(soft = 1, from = 0) {
  const S = hearthOut();
  if (!S) return;
  const t0 = S.C.currentTime + 0.1 - from * HEARTH_SONG.beat, oo = scoreMouth(S, HEARTH_SOUND.out, "oo"), oh = scoreMouth(S, HEARTH_SOUND.out, "oh"), ah = scoreMouth(S, HEARTH_SOUND.out, "ah"); // prettier-ignore
  const sing = (list, into, v, shift = 0, many = 1) => { for (const [b, m, l] of list) if (b >= from) for (let k = 0; k < many; k++) SCORE_KIT.voice(S, into, t0 + b * HEARTH_SONG.beat + hash(m + k * 5 + b) * 0.09 * k, l * HEARTH_SONG.beat + 0.5, (v * soft) / Math.sqrt(many), m + shift, 0.35 + 0.12 * k, 0.8); }; // prettier-ignore
  sing(HEARTH_SONG.one, oo, 0.16, -12);
  sing(HEARTH_SONG.all, oh, 0.15, -12, 3), sing(HEARTH_SONG.all, oo, 0.09, 0, 2);
  sing(HEARTH_SONG.low, oo, 0.14, 0, 2), sing(HEARTH_SONG.mid, ah, 0.07, 0, 2);
}
// two notes from the case: the song's first, a little wrong, like somebody who learns it
Object.assign(SFX, {
  hcase: (k, v) => { for (const [f, t, d] of [[587.3, 0, 1.6], [698.5, 0.75, 1.9]]) (k.tone("sine", f, f, d, 0.055 * v, t, 0.12), k.tone("sine", f * 2.01, f * 2, d * 0.7, 0.014 * v, t, 0.2), k.tone("triangle", f / 2, f / 2, d, 0.03 * v, t, 0.15)); },
  hknock: k => { for (const t of [0, 0.62]) (k.tone("sine", 74, 41, 0.9, 0.5, t, 0.006), k.tone("triangle", 148, 92, 0.25, 0.12, t), k.nz(0.12, 420, 90, 0.2, "lowpass", 0.7, t)); },
  // the core catches: a breath in, a stroke, and a deep string that stays
  hcatch: k => { k.nz(1.5, 120, 1600, 0.12, "bandpass", 0.8, 0, 1.3); k.tone("sine", 58, 36.7, 2.6, 0.55, 1.45, 0.01); k.nz(0.5, 900, 120, 0.22, "lowpass", 0.7, 1.45); for (const [f, v] of [[73.4, 0.16], [110, 0.1], [146.8, 0.07], [220, 0.03]]) k.tone("triangle", f, f, 6, v, 1.5, 1.2, 900); },
  hrib: k => { k.tone("sine", 293.7, 295, 1.3, 0.035, 0, 0.2), k.tone("sine", 440, 441, 1.1, 0.02, 0.05, 0.2); },
  hdie: k => { k.tone("triangle", 110, 34, 2.4, 0.3, 0, 0.02, 700), k.nz(1.6, 900, 90, 0.16, "lowpass", 0.7, 0, 0.02); k.tone("sine", 52, 30, 1.6, 0.4, 1.1); },
  hpuff: k => k.nz(0.22, 1400, 500, 0.05, "bandpass", 0.9),
  hsteps: k => { for (let i = 0; i < 26; i++) k.nz(0.09, 500 + 300 * hash(i), 140, 0.05 + 0.05 * hash(i * 3), "lowpass", 0.7, i * 0.085 + hash(i * 7) * 0.1); k.nz(2.4, 700, 380, 0.05, "bandpass", 0.7, 0, 0.3); },
}); // prettier-ignore

// ---------- 3. the gathering ----------
Object.assign(FOLK, {
  nila: { voice: "woman", name: "Nila", look: { h: 1.66, fat: -0.6, broad: 0.92, fem: true, build: 0, skin: 3, hair: HAIR.iron, style: "bob", chin: "pointed", nose: "hooked", brow: "thin", gaunt: 0.6, old: true, top: "wrap", suit: [0.42, 0.33, 0.2], patch: DYE.slate, under: DYE.bone, dark: DYE.mud, side: -1, wraps: true, scarf: DYE.ash } },
  harl: { voice: "deep", name: "Harl", look: { h: 1.84, fat: -0.3, broad: 1.1, skin: 2, hair: HAIR.dark, style: "twists", chin: "square", nose: "broken", beard: "short", gaunt: 0.4, top: "overall", suit: DYE.slate, patch: DYE.rust, dark: DYE.ink, side: 1, tools: true, knees: true } },
}); // prettier-ignore
const HEARTH_NILA = [30.75, 24.75], HEARTH_HARL = [33.7, 27.3]; // where these two stand in it
const hearthHall = () => ({ name: "The hall", where: "", id: "hall", at: [30, 2.6, 32.6], head: () => [30, 2.6, 32.6] });
// how you are there: "over" on the gallery, "crowd" among them, "edge" along the walls
const hearthYou = () => (BODY.y > 2.4 ? "over" : len2(BODY.x - 30, BODY.z - 32.6) < 10.2 || BIG.lamp === "you" ? "crowd" : "edge");
function* hearthUntil(f, most = 30) {
  for (const t = HEARTH.t; !f() && HEARTH.t - t < most; ) yield 0;
}
// a line of somebody's, and as long as it takes to say
function* hearthSay(p, text, more = 0.35) {
  say(p, text, 2);
  const b = HUD.bubbles[HUD.bubbles.length - 1];
  yield Math.max(1.6, b ? b.t : 2) + more;
}
// the hall answers Vada: lamps go up, and you may lift yours (hearthLift)
function* hearthAnswer(text, n, lift) {
  const R = BIG;
  yield 0.35;
  R.call = { t: 0, did: false };
  hearthChant(n, lift);
  say(hearthHall(), text, 2.2);
  R.up = 1;
  yield 2.4;
  R.up = 0;
  const c = R.call;
  R.call = null;
  if (hearthYou() !== "crowd" || BODY.low > 0.5) return;
  if (c.did) R.sang = (R.sang || 0) + 1;
  else if (R.lamp === "you" || R.coat) ((R.eyes = (R.eyes || 0) + 0.24), hearthNudge(["Lift it. They're looking.", "With us. Up. Like that.", "Don't you know the words?"][(R.nudge = (R.nudge ?? -1) + 1) % 3]));
  if (R.sang === 2) bigFact("sang");
  yield 0.8;
}
// somebody next to you, low
function hearthNudge(text) {
  const c = hearthNearest(1.9), n = bigWho("nila"); // prettier-ignore
  if (n && !n.hidden && len2(n.pos[0] - BODY.x, n.pos[2] - BODY.z) < 2.6) return say(n, text, 2.2);
  if (c) say({ name: "Beside you", id: "near", voice: c.set === CROWD.set["7lamp"] ? "child" : c.seed > 0.5 ? "woman" : "low", head: () => [c.x + c.dx, 1.62 * c.k, c.z + c.dz] }, text, 2.2);
}
function hearthNearest(most) {
  let best = null, d = most; // prettier-ignore
  for (const c of PLACE.L.crowd || []) { if (!c.on || c.left) continue; const l = len2(c.x + c.dx - BODY.x, c.z + c.dz - BODY.z); if (l < d) ((d = l), (best = c)); } // prettier-ignore
  return best;
}
// you come in behind them, in a coat like theirs: whoever comes after you takes you along, shoulder to shoulder, to where Nila stands
function hearthTide() {
  const R = BIG, L = PLACE.L, to = [30.15, 25.75]; // prettier-ignore
  scoreHit("reveal");
  if (!R.coat || BODY.y > 1 || BODY.x < 25 || BODY.x > 34 || BODY.z > 25.6) return;
  // four of them go with you, two and two
  R.tide = L.crowd.filter(c => c.on).sort((a, b) => len2(a.x - 29.4, a.z - 23) - len2(b.x - 29.4, b.z - 23)).slice(0, 4);
  R.tide.forEach((c, i) => (c.tide = [i < 2 ? -0.25 : -0.62, (i % 2 ? 1 : -1) * (i < 2 ? 0.56 : 0.3)]));
  sfx("hsteps", [BODY.x, 1, BODY.z], 0.4);
  hearthVoiceBy("In, in. Don't stand in the door. There's room at the front, there's always room.");
  stageGrip({ why: "the crowd takes you along", slow: 0.45, most: 7, to: () => hearthTo(to, 0.95) });
  const mine = STAGE.grip;
  worldWhen(() => STAGE.grip !== mine || len2(BODY.x - to[0], BODY.z - to[1]) < 0.45 || mine.t > 6.5, () => { if (STAGE.grip === mine) stageGrip(null); R.tide.forEach(c => (c.tide = null)); R.tide = null; }); // prettier-ignore
}
// what happens, one thing after another. (yield n: so many seconds, 0: look again next time)
function* hearthRite() {
  const R = BIG, L = PLACE.L, v = bigWho("vada"), n = bigWho("nila"), harl = bigWho("harl"); // prettier-ignore
  R.gather = "on";
  R.vada = "hearth"; // (she is not in the red room: he is alone in there)
  L.pack.hidden = true;
  L.packLamp.on = 0;
  bigPut(v, 39.4, 33.8, -Math.PI / 2);
  v.stairs = true;
  v.carries = true;
  for (const s of [0, 1]) armHold(v, s, [s ? -0.15 : 0.15, 0.2, 0.25], [s ? 0.35 : -0.35, 0, 1], [0, 1, 0], 0.05, 0.3);
  personLook(v, [32, 2, 31]);
  score("wonder", 4);
  sfx("hknock", [30, 3, 32], 0.4);
  const say1 = hearthYou();
  bigFact("gather", say1);
  personWalk(v, [[39.35, 30.2], [38.6, 28.2], [36.4, 27.1], ...[4.9, 3.0].map(r => hearthSpot(r, 0)), hearthSpot(2.8, -0.3)], 0.95, HEARTH_A);
  hearthTide();
  hudLine(say1 === "over" ? "Watch from up here, or go on along the pipes" : "They are all looking the other way");
  // (Nila's hands shake: she has seen that yours don't)
  yield* hearthUntil(() => !v.path || (R.coat && !R.lamp && len2(n.pos[0] - BODY.x, n.pos[2] - BODY.z) < 2 && !STAGE.grip), 20);
  if (v.path && !R.lamp && BODY.y < 1) (personLook(n, "you"), say(n, "You. Hold this for me. My hands are going.", 3));
  yield* hearthUntil(() => !v.path, 26);
  if (v.path) ((v.path = null), bigPut(v, ...hearthSpot(2.8, -0.3), HEARTH_A)), (v.base = 0.8);
  if (say1 === "edge" && hearthYou() === "crowd") bigFact("gather", "crowd");
  // she sets it down
  v.leanWant = 0.3;
  yield 0.7;
  v.carries = false;
  hearthCase("stand");
  sfx("switch", L.hcaseAt, 0.7);
  for (const s of [0, 1]) armRest(v, s, 0.9);
  v.leanWant = 0;
  yield* hearthUntil(() => !TALK.on, 40); // (somebody asks you something: they wait)
  score("none", 5);
  yield* hearthSay(v, "Who is cold?");
  yield* hearthAnswer("We are.", 2, 0);
  hearthPalmUp(v);
  yield* hearthSay(v, "Who was here when it went out?");
  yield* hearthAnswer("They were.", 2, -1);
  yield* hearthSay(v, "And who keeps their light?");
  yield* hearthAnswer("We do. We do.", 4, 2);
  armTouch(v, 0, [L.hcaseAt[0], L.hcaseAt[1] + 0.2, L.hcaseAt[2]], [0, -1, 0], 0.9, 0.2);
  yield* hearthSay(v, "This is what that ship was carrying. It is older than the first of us, and it knows how to light a fire that doesn't go out.");
  yield* hearthSay(v, "It listens to one man. I've asked him for forty hours. He says no.");
  personLook(harl, () => v.head());
  yield* hearthSay(harl, "Then break his fingers and ask again!");
  yield* hearthSay(v, "No. ...No, Harl. Not in this hall.", 0.8);
  yield* hearthSay(v, "I ask him once more, at the bell. Then I open it without him. And you will all stand here when I do. I won't do it behind a door.");
  yield* hearthSay(n, "And if it burns us?");
  yield* hearthSay(v, "Then you'll have seen who did it.", 1.2);
  armRest(v, 0, 0.9);
  // the song
  R.song = 0.001;
  hearthSong();
  yield HEARTH_SONG.beat * 38.2;
  R.song = 0;
  yield 1.2;
  // and the case has been listening
  sfx("hcase", L.hcaseAt, 1);
  R.pulse = 1;
  yield 3.4;
  sfx("hknock", [30, 3, 32.6], 1);
  R.hush = 1;
  yield* hearthSay(bigWho("ferro") && !bigWho("ferro").hidden ? bigWho("ferro") : harl, "It knocked. ...She knocked. Nineteen years.");
  if (hearthYou() !== "over" && hearthKnown()) yield* hearthPointed(v, n);
  R.hush = 0;
  yield* hearthSay(v, "One more bell. Go and get warm. As warm as you can.");
  // and back with it
  v.leanWant = 0.3;
  for (const s of [0, 1]) armHold(v, s, [s ? -0.15 : 0.15, 0.2, 0.25], [s ? 0.35 : -0.35, 0, 1], [0, 1, 0], 0.7, 0.3);
  yield 0.8;
  v.carries = true;
  v.leanWant = 0;
  personWalk(v, [hearthSpot(3.0, 0), hearthSpot(4.9, 0), [36.4, 27.1], [38.6, 28.2], [39.35, 30.2], [39.4, 37.6], [41.2, 38.5]], 1.05, 0);
  score("dread", 6);
  yield* hearthUntil(() => !v.path, 24);
  hearthBack();
}
// she is in the red room again, with the case; the hall thins out while you don't look
function hearthBack() {
  const R = BIG, L = PLACE.L, v = bigWho("vada"); // prettier-ignore
  R.gather = "over";
  R.rite = null;
  R.up = R.song = R.hush = 0;
  R.call = null;
  v.carries = v.stairs = false;
  hearthCase(null);
  v.base = 0;
  bigPut(v, 50.4, 33, -Math.PI / 2);
  for (const s of [0, 1]) armRest(v, s, 0.2);
  personLook(v, [50.6, 1.2, 30.8]);
  R.vada = "room";
  if (!R.pack) ((L.pack.hidden = false), (L.packLamp.on = 1));
  if (R.man !== "with") return void hudLine("Find where they keep him");
  // the chair is empty
  if (!R.left && !R.alarm) worldAfter(4, () => BIG === R && !R.peace && !R.left && bigShout("The chair is empty. The runner has him. Shut the gate."));
}
// did the case speak to you on the way here? (Nights: `cross.job.hums`)
const hearthKnown = () => { const h = fact("cross.job.hums"); return !!h && !["passed", "cover", "covered"].includes(h); }; // prettier-ignore
// it hums at you, before everybody
function* hearthPointed(v, n) {
  const R = BIG;
  yield 0.6;
  R.pulse = 1;
  R.point = 6;
  sfx("hcase", [BODY.x, 1.4, BODY.z], 0.8);
  yield 1.6;
  yield* hearthSay(v, "...It has turned round. What is it looking at? Who is that there?");
  if (R.lamp === "you" || R.sang) yield* hearthSay(n, "That one's with me. Holding my lamp, because my hands are gone. Leave be.");
  else {
    R.eyes = Math.max(R.eyes || 0, 0.62);
    yield* hearthSay(bigWho("harl"), "I don't know that face. Do you know that face?");
  }
  R.point = 0;
}
const hearthPalmUp = v => armHold(v, 1, [-0.24, 0.62, 0.3], [0, 0.8, 0.6], [0.4, 0, -1], 1, 0.1);

// ---- her lamp ----
const HEARTH_LAMP = { m: null, v: [0, 0, 0] };
function hearthLampMake(r, movers, L) {
  const m = new Mover("hearthlamp", r, [0, -9, 0]);
  m.box(-0.036, -0.055, -0.036, 0.036, 0.028, 0.036, [0.55, 0.36, 0.2], { solid: false, wear: 1 }), m.box(-0.042, -0.06, -0.042, 0.042, -0.045, 0.042, [0.2, 0.15, 0.13], { solid: false, wear: 1 });
  m.box(-0.014, 0.03, -0.014, 0.014, 0.092, 0.014, [1, 0.68, 0.3], { glow: 0.34, solid: false, lampless: true }), m.box(-0.026, 0.034, -0.026, 0.026, 0.056, 0.026, [1, 0.5, 0.18], { glow: 0.12, solid: false, lampless: true });
  Object.assign(m, { bundle: "hearthlamp", mat: matMove(0, -9, 0) });
  movers.push(m), (L.hlamp = m);
  L.hlampLight = r.lamp(30, 1.4, 25, { power: 3.4, reach: 3.6, cone: 179, fill: 0.5, c: [1, 0.58, 0.25], dir: [0, -0.2, -1], shadow: false, bare: true, on: 0 });
}
// where it is held before your eyes: lifted when you lift it
function hearthLampAt(cam) {
  const c = Math.cos(cam.yaw), q = Math.sin(cam.yaw), up = smooth(BIG.mine || 0), a = lerp(0.42, 0.46, up), r = lerp(0.17, 0.1, up), s = 0.006 * Math.sin(time * 2.1); // prettier-ignore
  return [cam.eye[0] + c * a - q * r, cam.eye[1] - lerp(0.3, -0.02, up) + s, cam.eye[2] + q * a + c * r];
}
function hearthNilaTalk() {
  const R = BIG, to = k => () => (bigFact("lampFor", k), (R.nilaDone = true)); // prettier-ignore
  return {
    start: "start",
    nodes: {
      start: { say: ["Careful. It's only oil, and my mother's tin.", "My hands go when it's quiet. They're good hands. They just go. ...Who is it for, yours?"], opts: [
        ["Nobody. I never had anyone to lose", "nobody", to("nobody")],
        ["For the man they keep in there", "man", to("man")],
        ["For Joren. I'm wearing his coat", "joren", to("joren"), { need: () => !!R.coat && !R.bowl }],
        ["A whole ship. We sang it out, all of us, and I came home", "choir", to("mine"), { need: () => isFrom("choir"), tag: "Child of the choir" }],
        ["Somebody I was told to put out of a lock", "guard", to("mine"), { need: () => isFrom("guard"), tag: "Guard" }],
        ["Two from my crew. A clamp let go", "hauler", to("mine"), { need: () => isFrom("hauler"), tag: "Dock hauler" }],
        ["I only want to get through", "through", to("through")],
      ] },
      nobody: { say: ["Then borrow one. Everybody in here has one too many.", "Ilo. My brother. He was funny. You can hold it for Ilo. Lift it when we lift."], next: null },
      man: { say: ["For him? He isn't dead.", "...No. You're right. That's who it's for, then. Lift it when we lift, and I won't say it to anyone."], next: null },
      joren: { say: ["You never knew Joren. ...But you said his name right.", "He'd have given it to you, that coat. He'd have given you the hook as well. Lift it when we lift."], next: null },
      choir: { say: ["Then you know it. The tune, not the words. There were words. Nobody will say them any more.", "Sing, then. Don't hum. I can't stand it when they hum."], run: () => (R.sang = (R.sang || 0) + 1), next: null },
      guard: { say: ["...Did they have a coat on?", "Then hold it high. High, so they can see it's you."], next: null },
      hauler: { say: ["What were they called? No, tell the lamp. I'm nobody.", "Lift it when we lift."], next: null },
      through: { say: ["That's what everyone in here wants.", "Hold it anyway. It's easier to get through with something in your hands."], next: null },
    },
  }; // prettier-ignore
}
function hearthTakeLamp() {
  const R = BIG, n = bigWho("nila"); // prettier-ignore
  R.lamp = "you";
  bigFact("lamp", "held");
  sfx("pickup", null, 0.5);
  handTouch(1, { form: "round", at: () => { const p = hearthLampAt(USE_CAM); return [p[0], p[1] - 0.015, p[2]]; }, n: () => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw); return [q * 0.9 - c * 0.35, 0.05, -c * 0.9 - q * 0.35]; }, along: () => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw); return [c * 0.8 + q * 0.5, 0.25, q * 0.8 - c * 0.5]; } }, 0.45); // prettier-ignore
  for (const s of [0, 1]) armHold(n, s, [s ? -0.04 : 0.05, 0.24, 0.17], [s ? 0.8 : -0.8, 0.2, 0.3], [0, 0, -1], 0.8, 0.4); // (she rubs them)
  hudTell("Lift it when they lift theirs.", 5);
  talkOpen(n, hearthNilaTalk());
}
function hearthGiveLamp(back) {
  const R = BIG, n = bigWho("nila"); // prettier-ignore
  R.lamp = back ? "back" : "step";
  handFree(1, 0.4);
  if (!back) return void (bigFact("lamp", "step"), (HEARTH_LAMP.at = [...hearthSpot(4.0, -0.75), 0.28]), sfx("switch", null, 0.4));
  bigFact("lamp", "back");
  hearthNilaHolds(n);
  say(n, ["You held it well.", "It didn't go out. Good.", "Thank you. Go on. I'll say you were here, if somebody asks him."][R.sang ? 2 : R.nilaDone ? 0 : 1], 3);
}
function hearthNilaHolds(n) {
  for (const s of [0, 1]) armHold(n, s, [s ? -0.05 : 0.05, 0.28, 0.24], [s ? 0.25 : -0.25, 0.35, 1], [s ? 1 : -1, 0, 0.12], 0.6, 0.5);
}

// ---- every tick of the hall ----
function hearthReady() {
  const R = BIG, L = PLACE.L; // prettier-ignore
  Object.assign(R, { gather: "wait", eyes: 0, mine: 0, up: 0, song: 0, pulse: 0, wave: null, low: 0 });
  Object.assign(HEARTH, { t: 0, s: -1, half: 0, go: 0, far: 0, stay: false });
  HEARTH_LAMP.at = null;
  HANDS.arms[1] && HANDS.arms[1].goal && HANDS.arms[1].goal.form === "round" && handFree(1, 0.1);
  hearthCase(null);
  hearthRun(0);
  for (const c of L.crowd) (Object.assign(c, { on: true, lit: true, down: 0, left: 0, lift: 0, head: 0, tilt: 0, dx: 0, dz: 0, yaw: c.yaw0, want: 0, gone: false }), crowdPlace(c));
  // (nobody is made yet: who is asked for by name comes later)
  hearthDeckReady();
  const nila = () => (R.made ? bigWho("nila") : null), head = () => { const n = nila(); return n ? n.head() : [0, -9, 0]; }; // prettier-ignore
  bigUse(head, () => (R.lamp || R.alarm || R.gather === "wait" || R.hearth || !nila() || nila().hidden ? "" : "Hold her lamp"), hearthTakeLamp, { near: 2.1, name: () => "Nila" });
  bigUse(head, () => (R.lamp === "you" && R.gather === "over" && !R.call ? "Give her the lamp" : ""), () => hearthGiveLamp(true), { near: 2.1, name: () => "Nila" });
  bigUse(() => [...hearthSpot(4.0, -0.75).slice(0, 1), 0.4, hearthSpot(4.0, -0.75)[1]], () => (R.lamp === "you" && R.gather === "over" ? "Set it down with the others" : ""), () => hearthGiveLamp(false), { near: 2.2 });
  // (what you lift is always before you)
  bigUse(() => [USE_CAM.eye[0] + Math.cos(BODY.yaw) * Math.cos(BODY.pitch), USE_CAM.eye[1] + Math.sin(BODY.pitch), USE_CAM.eye[2] + Math.sin(BODY.yaw) * Math.cos(BODY.pitch)], () => (R.call && !R.call.did && hearthYou() === "crowd" ? (R.lamp === "you" ? "Lift the lamp with them" : "Lift your hand with them") : ""), () => { R.call.did = true; R.mineT = 2.2; R.eyes = Math.max(0, (R.eyes || 0) - 0.2); sfx("cloth", null, 0.4); if (R.lamp !== "you") handTouch(1, { form: "flat", at: () => { const c = Math.cos(USE_CAM.yaw), q = Math.sin(USE_CAM.yaw); return [USE_CAM.eye[0] + c * 0.45 - q * 0.2, USE_CAM.eye[1] - 0.02, USE_CAM.eye[2] + q * 0.45 + c * 0.2]; }, n: () => [Math.cos(USE_CAM.yaw), 0, Math.sin(USE_CAM.yaw)] }, 0.4), worldAfter(2, () => R.lamp !== "you" && handFree(1, 0.4)); }, { near: 3 }); // prettier-ignore
}
const hearthIn = () => bigIn([17.9, 20.3, 42.1, 44.6]); // you are in the hall, at any height
const hearthSeen = () => { if (BODY.y < 2 && (BODY.x > 42.3 || BODY.z > 44.7) && PLACE.doors.ring.open < 0.05) return false; const r = PLACE.rooms[0]; return !!(r.seen && r.seen.on); }; // (the hall is the first of the rooms)
function hearthTick(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  if (!L.crowd || !R.made) return;
  hearthAway(L);
  HEARTH.t += dt;
  if (!R.held0 && bigWho("nila")) ((R.held0 = true), hearthNilaHolds(bigWho("nila")));
  hearthEar();
  // it begins when you come into the hall for the first time, and nothing has gone wrong yet
  if (R.gather === "wait" && hearthIn() && !TALK.on) {
    if (R.alarm || fact("big.alarm")) hearthEmpty();
    else if (R.vada === "room" && !R.met && !R.man) ((R.rite = hearthRite()), (R.riteT = 0));
    else R.gather = "over";
  }
  if (R.rite) {
    if (R.alarm) hearthPanic();
    else if (!TALK.on || R.gather !== "on" || R.riteT > 0) {
      // up in the loft, or behind the red door, you miss the rest of it: she is back soon
      if (!hearthIn() && roomAt(BODY.x, BODY.y + 1, BODY.z) && ["loft", "ring", "holding"].includes(roomAt(BODY.x, BODY.y + 1, BODY.z).name) && !TALK.on && !(BODY.y < 2 && bigIn(BIG_HOLD)) && (R.missed = (R.missed || 0) + dt) > 26) hearthBack();
      else if ((R.riteT -= dt) <= 0) {
        const r = R.rite.next();
        if (r.done) R.rite = null;
        else R.riteT = r.value || 0;
      }
    }
  } else if (R.alarm && !R.fled && !R.show) hearthPanic();
  const v = bigWho("vada");
  if (v && v.carries) hearthCase(v);
  else if (["man", "vada", "nila"].includes(R.holder)) hearthCase(bigWho(R.holder));
  else if (R.holder === "you" || R.holder === "mouth") hearthCarry(USE_CAM);
  hearthLamps(dt);
  hearthFolk(dt);
  hearthEyes(dt);
  hearthRoom(dt);
  hearthDeck(dt);
  hearthEnds(dt);
}
// the lamps of the hall this moment
function hearthLamps(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  let lit = 0;
  for (const c of L.crowd) if (c.on && c.lit) lit++;
  lit /= L.crowd.length;
  R.lit250 = (R.lit250 ?? lit) + (lit - (R.lit250 ?? lit)) * Math.min(1, dt * 5);
  const breath = 0.96 + 0.04 * Math.sin(R.t * 1.7) + (R.song ? 0.08 : 0), k = R.lit250 * breath * (1 + 0.45 * (R.lifted || 0)) * (R.dimmed ?? 1); // prettier-ignore
  for (const l of L.hcrowd) l.on = k;
  // (when they have all put theirs out, the fourth of these is the light of hers alone: a small lamp of its own would get lost among so many)
  if (R.last1) {
    const l = L.hcrowd[3], n = bigWho("nila"); // prettier-ignore
    l.at0 ||= [...l.at], (l.dir0 ||= [...l.dir]);
    vset(l.at, HEARTH_LAMP.v[0] - Math.cos(n.yaw + 0.5) * -0.12, HEARTH_LAMP.v[1] + 0.1, HEARTH_LAMP.v[2] - Math.sin(n.yaw + 0.5) * -0.12);
    vset(l.dir, -Math.cos(n.yaw), 0.35, -Math.sin(n.yaw));
    l.on = 0.14 + 0.012 * Math.sin(R.t * 7);
  } else if (L.hcrowd[3].at0) { const l = L.hcrowd[3]; vcopy(l.at, l.at0), vcopy(l.dir, l.dir0), (l.at0 = l.dir0 = null); } // prettier-ignore
  for (const l of L.hfeet) l.on = R.dimmed ?? 1; // (what burns at the core's foot)
  R.pulse = Math.max(0, (R.pulse || 0) - dt / 3.2);
  const at = !L.hcase.hidden, wave = R.pulse > 0 ? Math.sin(R.pulse * 9.4) ** 2 : 0; // prettier-ignore
  L.hcaseLamp.on = at ? 0.35 + 0.1 * Math.sin(R.t * 2.3) + wave * 1.6 + (R.casing || 0) : 0;
  vset(L.hcaseLamp.at, L.hcase.mat[12], L.hcase.mat[13] + 0.25, L.hcase.mat[14]);
  // her lamp
  const m = L.hlamp, n = bigWho("nila"), M = m.mat; // prettier-ignore
  R.mineT = Math.max(0, (R.mineT || 0) - dt);
  R.mine = clamp((R.mine || 0) + (R.mineT > 0 ? dt * 2.2 : -dt * 1.6), 0, 1);
  if (R.lamp === "you") ((m.hidden = false), vcopy(HEARTH_LAMP.v, hearthLampAt(USE_CAM)));
  else if (HEARTH_LAMP.at) ((m.hidden = false), vset(HEARTH_LAMP.v, HEARTH_LAMP.at[0], HEARTH_LAMP.at[2], HEARTH_LAMP.at[1]));
  else if (n && !n.hidden && !R.lampOff) {
    const b = n.arms[1].frame.p, a = R.sleeved ? b : n.arms[0].frame.p, s = R.hush || R.song ? 0.002 : 0.004; // prettier-ignore
    m.hidden = false;
    vset(HEARTH_LAMP.v, (a[0] + b[0]) / 2 + Math.sin(R.t * 31) * s + Math.cos(n.yaw) * 0.04, (a[1] + b[1]) / 2 + 0.03 + Math.sin(R.t * 27) * s, (a[2] + b[2]) / 2 + Math.sin(R.t * 23) * s + Math.sin(n.yaw) * 0.04);
  } else m.hidden = true;
  for (let i = 0; i < 3; i++) M[12 + i] = HEARTH_LAMP.v[i];
  m.room = roomAt(HEARTH_LAMP.v[0], HEARTH_LAMP.v[1], HEARTH_LAMP.v[2]) || PLACE.rooms[0];
  L.hlampLight.on = m.hidden ? 0 : (R.lampK || 1) * (0.95 + 0.05 * Math.sin(R.t * 9));
  // (it shines at whoever holds it)
  if (R.lamp !== "you" && !HEARTH_LAMP.at && n) vset(L.hlampLight.dir, -Math.cos(n.yaw), 0.25, -Math.sin(n.yaw));
  vset(L.hlampLight.at, HEARTH_LAMP.v[0], HEARTH_LAMP.v[1] + 0.14, HEARTH_LAMP.v[2]);
  // (out in the dark ring the lamp of the hall does not reach: the nearest dead one shines for hers there)
  if (R.hers) {
    const l = R.hers, own = R.lamp !== "you" && !HEARTH_LAMP.at && n; // prettier-ignore
    vset(l.at, HEARTH_LAMP.v[0] + (own ? Math.cos(n.yaw) * 0.16 : 0), HEARTH_LAMP.v[1] + 0.16, HEARTH_LAMP.v[2] + (own ? Math.sin(n.yaw) * 0.16 : 0));
    own ? vset(l.dir, -Math.cos(n.yaw), 0.3, -Math.sin(n.yaw)) : vset(l.dir, 0, 1, 0);
    l.on = !m.hidden && m.room === l.room ? 0.13 + 0.008 * Math.sin(R.t * 9) : 0;
  }
}
// everybody in the hall: half of them each time. They sway while they sing, lift their lamps from the front to the back, look at who goes by, and make room
const HEARTH_PUSH = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
function hearthFolk(dt) {
  const R = BIG, L = PLACE.L, all = L.crowd; // prettier-ignore
  if (!hearthSeen()) {
    // nobody sees them: this is when some of them go
    if (R.gather === "over" && !R.thin && !R.hearth) ((R.thin = true), all.forEach(c => hash(c.x * 5 + c.z) > 0.42 && ((c.on = false), crowdPlace(c))));
    if (R.fled && !R.cleared) ((R.cleared = true), all.forEach(c => ((c.down = 0), (c.left = 1), (c.lit = c.seed < 0.55), (c.on = c.lit), crowdPlace(c))));
    return;
  }
  const v = bigWho("vada"), g = [bigFoe("s1"), bigFoe("s2")]; // prettier-ignore
  const put = (i, x, z, r, on) => ((HEARTH_PUSH[i][0] = x), (HEARTH_PUSH[i][1] = z), (HEARTH_PUSH[i][2] = on ? r : 0)); // prettier-ignore
  put(0, BODY.x, BODY.z, 0.86, BODY.y < 1.4), put(1, v ? v.pos[0] : 0, v ? v.pos[2] : 0, 0.8, v && !v.hidden);
  for (const i of [0, 1]) put(2 + i, g[i] ? g[i].p.x : 0, g[i] ? g[i].p.z : 0, 0.8, g[i] && !g[i].dead && !g[i].off);
  HEARTH.half ^= 1;
  const k = Math.min(1, dt * 2 * 5), W = R.wave, up = R.up || 0, look = !L.hcase.hidden ? L.hcase.mat : null, now = R.t; // prettier-ignore
  let lifted = 0;
  for (let i = HEARTH.half; i < all.length; i += 2) {
    const c = all[i];
    if (!c.on || c.away) continue;
    if (c.left || c.down) continue;
    // lamps up: with the hall's answer, in the song a slow wave round the core, and when the light goes by
    let want = 0;
    if (up) want = 0.86 + 0.14 * c.seed;
    if (R.song) { const s = R.song - 9 * HEARTH_SONG.beat; if (s > 0) want = Math.max(0, Math.sin((s / HEARTH_SONG.beat) * 0.52 - c.a * 2 - c.R * 0.12)) * smooth(clamp(s / 9, 0, 1)) * 0.95; } // prettier-ignore
    if (W !== null && W !== undefined) want = Math.max(want, W > c.R - 1.2 ? 1 : 0);
    if (R.hush) want = 0;
    if (Math.abs(want - c.lift) > 0.002) c.lift += clamp(want - c.lift, -dt * 2 * 1.5, dt * 2 * (1.9 + c.seed));
    lifted += c.lift;
    c.tilt = (R.song ? 0.035 * smooth(clamp(R.song / 8, 0, 1)) * Math.sin((now / HEARTH_SONG.beat) * 1.571 + c.a * 0.8) : 0.012 * Math.sin(now * (0.5 + c.seed * 0.5) + c.seed * 40));
    // out of the way
    let ax = 0, az = 0; // prettier-ignore
    for (const p of HEARTH_PUSH) {
      if (!p[2]) continue;
      const x = c.x - p[0], z = c.z - p[1], d = Math.sqrt(x * x + z * z); // prettier-ignore
      if (d < p[2]) { const f = (p[2] - d) / (d || 1); ax += x * f, az += z * f; } // prettier-ignore
    }
    const go = Math.min(1, dt * 2 * 6);
    if (c.tide) {
      // (with you, step for step)
      const q = Math.cos(BODY.hip ?? BODY.yaw), w = Math.sin(BODY.hip ?? BODY.yaw); // prettier-ignore
      ax = BODY.x + q * c.tide[0] - w * c.tide[1] - c.x, az = BODY.z + w * c.tide[0] + q * c.tide[1] - c.z; // prettier-ignore
      c.tilt += 0.03 * Math.sin(now * 8 + c.seed * 9);
    }
    c.dx += (ax - c.dx) * go;
    c.dz += (az - c.dz) * go;
    // eyes: on the case, on you if you are odd or close, on the light when it climbs
    const bx = BODY.x - c.x, bz = BODY.z - c.z, near = bx * bx + bz * bz; // prettier-ignore
    let h = 0;
    const odd = (R.eyes || 0) > 0.3 && near < 12 && BODY.y < 1.5, stare = odd || R.point > 0 || (near < 1.1 && c.seed < 0.6 && BODY.y < 1.5); // prettier-ignore
    if (stare) h = Math.atan2(bz, bx) - c.yaw;
    else if (look) h = Math.atan2(look[14] - c.z, look[12] - c.x) - c.yaw;
    if (h) { h = Math.atan2(Math.sin(h), Math.cos(h)); if (Math.abs(h) > 1.9) h = 0; h = clamp(h, -1.15, 1.15); } // prettier-ignore
    c.head += (h - c.head) * k * (0.35 + c.seed * 0.4);
    crowdPlace(c);
  }
  R.lifted = (R.lifted || 0) + ((lifted * 2) / all.length - (R.lifted || 0)) * k;
  if (R.song) R.song += dt;
  if (R.point > 0) R.point -= dt;
}
// what they make of you, when you are among them
function hearthEyes(dt) {
  const R = BIG;
  if (R.gather !== "on" || R.alarm || R.peace || TALK.on) return;
  const was = R.eyes || 0, near = hearthYou() === "crowd" && BODY.y < 1.4 && !!hearthNearest(2.4); // prettier-ignore
  let up = -0.05;
  if (near) {
    if (R.lamp !== "you" && !R.coat) up = 0.075 * lerp(1, 0.35, BODY.low);
    if (BODY.pace > 1.6) up = 0.22;
    if (BODY.low > 0.5 && R.coat) up = 0.09;
    if (GUN.held || GUN.firing) up = 0.6;
  }
  R.eyes = clamp(was + up * dt, 0, 1.2);
  if (R.eyes > 0.34 && was <= 0.34) hearthNudge(R.lamp === "you" ? "Slowly. It's a lamp, not a race." : R.coat ? "What's the matter with you? Stand up straight." : "Where's your coat? ...Whose are you?");
  if (R.eyes > 0.7 && was <= 0.7) hearthNudge("That's not one of ours. Vada. Vada!");
  if (R.eyes >= 1) bigShout("There's a stranger in the hall. By the hearth. Shut the doors.");
}
// somebody shouts: two lamps in three go out, who can't get away goes down on the floor
function hearthPanic() {
  const R = BIG, L = PLACE.L, v = bigWho("vada"), was = R.gather; // prettier-ignore
  R.fled = true;
  R.rite = null;
  R.up = R.song = 0;
  R.call = null;
  if (HEARTH_SOUND.out) HEARTH_SOUND.out.gain.setTargetAtTime((HEARTH_SOUND.to = 0), HEARTH_SOUND.S.C.currentTime, 0.1);
  if (was === "on") {
    // she has the case with her, and is through the red door before you are
    v.carries = v.stairs = false;
    hearthCase(null);
    v.base = 0;
    bigPut(v, 50.4, 33, -Math.PI / 2);
    R.vada = "room";
    if (!R.pack) ((L.pack.hidden = false), (L.packLamp.on = 1));
  }
  if (was !== "wait") R.gather = "over";
  if (R.lamp === "you") ((R.lamp = "kept"), bigFact("lamp", "kept"), handFree(1, 0.3), (HEARTH_LAMP.at = [BODY.x + Math.cos(BODY.yaw) * 0.5, BODY.z + Math.sin(BODY.yaw) * 0.5, 0.06]));
  score("hunt", 1.5);
  const here = hearthIn() || hearthSeen();
  if (here) sfx("hsteps", [30, 1, 30], 1);
  for (const c of L.crowd) {
    if (!c.on) continue;
    c.lit = c.seed < 0.36;
    c.dx = c.dz = c.lift = 0;
    if (c.parts.low) c.down = 1;
    else ((c.left = 1), (c.on = c.lit));
    crowdPlace(c);
  }
  for (const id of ["nila", "harl"]) { const p = bigWho(id); if (p) (bigFree(p), (p.crouchWant = 0.9), (p.leanWant = 0.4)); } // prettier-ignore
}
// you come when they have all run: hundreds of lamps on the floor, and one old man who stayed
function hearthEmpty() {
  const R = BIG, f = bigWho("ferro"); // prettier-ignore
  R.gather = "over";
  bigFact("gather", "empty");
  score("grief", 5);
  hearthSong(0.35, 8);
  for (const id of ["nila", "harl"]) { const p = bigWho(id); if (p) p.hidden = true; } // prettier-ignore
  if (f) (bigPut(f, 27.2, 25.3, Math.PI / 2), personLook(f, "you"), worldAfter(2.4, () => say(f, "They ran, and left them burning. You don't blow out somebody's lamp. ...Mind your feet.", 5)));
}
addEventListener("DOMContentLoaded", () => {
  const t = bigTick, r = bigReady, hands = handsPlace; // prettier-ignore
  bigTick = dt => (t(dt), hearthTick(dt));
  bigReady = () => (r(), hearthReady());
  handsPlace = cam => {
    if (PLACE.id === "bigship" && BIG.lamp === "you") vcopy(HEARTH_LAMP.v, hearthLampAt(cam));
    if (PLACE.id === "bigship" && (BIG.holder === "you" || BIG.holder === "mouth")) hearthCarry(cam);
    hands(cam);
    if (PLACE.id === "bigship" && BIG.lamp === "you" && PLACE.L.hlamp) for (let i = 0; i < 3; i++) PLACE.L.hlamp.mat[12 + i] = HEARTH_LAMP.v[i];
  };
});

// ---------- 4. the hearth: it takes, it takes a little, it fails, it is never lit ----------
// HEARTH_WAY: how far the light has to go: 8 m of floor and 14 m of rib
const HEARTH_WAY = 25;
// put somebody on the core's steps (or anywhere else in the hall)
function hearthPut(p, at, yaw) {
  const y = hearthGround(...at);
  Object.assign(p, { stairs: true, base: y });
  bigPut(p, ...at, yaw);
  Object.assign(p, { stairs: true, base: y, hipY: y + BONE.hip * p.k });
}
// the hall for it: everybody back in their rows, each with a lamp (only while you can't see it)
function hearthGather() {
  const R = BIG, L = PLACE.L, n = bigWho("nila"), f = bigWho("ferro"), h = bigWho("harl"); // prettier-ignore
  R.rite = null;
  Object.assign(R, { gather: "over", up: 0, song: 0, hush: 0, call: null, eyes: 0, fled: true, cleared: true, thin: true });
  if (hearthSeen()) return;
  for (const c of L.crowd) (Object.assign(c, { on: true, lit: true, down: 0, left: 0, lift: 0, dx: 0, dz: 0, yaw: c.yaw0 }), crowdPlace(c));
  for (const [p, at] of [[n, hearthSpot(5.7, -0.33)], [f, hearthSpot(5.5, 0.3)], [h, hearthSpot(6.4, 0.42)]]) if (p) { bigPut(p, ...at, HEARTH_A + Math.PI); p.lampOff = false; personLook(p, [32, 1.9, 30.6]); } // prettier-ignore
  if (n && R.lamp !== "you") hearthNilaHolds(n);
}
// the way to the core's steps from wherever somebody stands, and up them to `at`
function hearthRoute(p, at) {
  const [x, , z] = p.pos, out = []; // prettier-ignore
  if (x > 47.3 && z < 35.9) out.push([50.5, 34.6], [50.5, 37.3]);
  if (x > 42.2) out.push([46, 38.5], [41.2, 38.5], [39.4, 37.4]);
  if (x > 38.3) out.push([39.35, 30.2], [38.6, 28.2], [36.4, 27.1]);
  else {
    // round the core, before the first row
    const a = Math.atan2(z - BIG_CORE[1], x - BIG_CORE[0]) - HEARTH_A, w = Math.atan2(Math.sin(a), Math.cos(a)); // prettier-ignore
    for (let q = w; Math.abs(q) > 0.3; q -= Math.sign(w) * 0.35) out.push(hearthSpot(4.9, q));
  }
  // up on their own side of the posts: the middle is yours
  const side = Math.sign(Math.sin(Math.atan2(at[1] - BIG_CORE[1], at[0] - BIG_CORE[0]) - HEARTH_A)) || 1;
  return [...out, hearthSpot(5.0, side * 0.2), hearthSpot(4.4, side * 0.62), hearthSpot(2.85, side * 0.66), at];
}
const hearthArms = p => [0, 1].forEach(s => armHold(p, s, [s ? -0.15 : 0.15, 0.2, 0.25], [s ? 0.35 : -0.35, 0, 1], [0, 1, 0], 0.5, 0.3)); // (round the case)

// ----- the case in your own hands -----
// k 0: before your belly, 1: in the mouth of the hearth. It stands so that its line of light looks at you
const HEARTH_MOUTH = [...hearthSpot(2.46, 0), 1.73].map((v, i, a) => [a[0], a[2], a[1]][i]);
const HEARTH_HOLD = { k: 0, at: [0, 0, 0], X: [1, 0, 0], Z: [0, 0, 1] };
function hearthCarry(cam) {
  const L = PLACE.L, H = HEARTH_HOLD, c = Math.cos(cam.yaw), s = Math.sin(cam.yaw), k = smooth(H.k), w = 0.012 * Math.sin(time * 5.2) * Math.min(1, BODY.pace) + (BIG.tug || 0) * 0.007 * Math.sin(time * 41); // prettier-ignore
  // (low before you, but you see it: it comes up a little when you look up, and never into your chest)
  const a = [cam.eye[0] + c * 0.6, cam.eye[1] - 0.33 + clamp(cam.pitch, -0.3, 0.25) * 0.3 + w, cam.eye[2] + s * 0.6];
  for (let i = 0; i < 3; i++) H.at[i] = lerp(a[i], HEARTH_MOUTH[i], k) + (i === 1 ? 0.06 * Math.sin(k * Math.PI) + w * k : 0);
  const y = cam.yaw + turnTo(cam.yaw, HEARTH_A + Math.PI) * k, C = Math.cos(y), S = Math.sin(y); // prettier-ignore
  vset(H.X, -S, 0, C), vset(H.Z, -C, 0, -S);
  for (const m of [L.hcase, L.hline]) ((m.hidden = false), m.mat.set([...H.X, 0, 0, 1, 0, 0, ...H.Z, 0, ...H.at, 1]), m.at.splice(0, 3, ...H.at));
}
// both hands flat on its sides, a little under the middle
function hearthHands() {
  const H = HEARTH_HOLD;
  for (const s of [1, -1]) handTouch(s, { form: "flat", at: () => [0, 1, 2].map(i => H.at[i] - H.X[i] * -s * 0.185 + (i === 1 ? 0.085 : 0) + H.Z[i] * 0.02), n: () => H.X.map(v => v * -s), along: () => [-H.Z[0] * 0.9, 0.35, -H.Z[2] * 0.9] }, 0.45); // prettier-ignore
}
function hearthGive(to) {
  const R = BIG;
  if (R.holder === "you") (handFree(1, 0.5), handFree(-1, 0.5));
  for (const id of ["man", "vada"]) if (R.holder === id) for (const i of [0, 1]) armRest(bigWho(id), i, 0.7);
  R.holder = to;
  HEARTH_HOLD.k = 0;
  if (to === "you") {
    if (R.lamp === "you") ((R.lamp = "back"), bigFact("lamp", "back"));
    hearthHands();
  } else if (to === "stand" || !to) hearthCase(to || null);
  else hearthArms(bigWho(to));
}

// ----- his word, or Ferro's rods: you carry it up between them, and hold it in the mouth while it pulls -----
function hearthTake(faint) {
  const R = BIG;
  if (R.hearth || R.taking) return;
  Object.assign(R, { taking: true, faint: !!faint, hold: "", show: hearthWalk(!!faint), showT: 0 });
}
function* hearthWalk(faint) {
  const R = BIG, L = PLACE.L, m = bigWho("man"), v = bigWho("vada"), stays = R.man === "stays", rods = R.pack === "man"; // prettier-ignore
  const inHall = () => bigIn(BIG_SHRINE) && BODY.y < 2, near = r => inHall() && len2(BODY.x - BIG_CORE[0], BODY.z - BIG_CORE[1]) < r, there = () => bigIn(BIG_HOLD) && BODY.y < 2; // prettier-ignore
  R.manWas = R.man;
  R.man = "film"; // (nobody else moves him meanwhile)
  R.rise = false;
  mateStop();
  hearthGather();
  if (m.sitting) personStand(m);
  doorSet(PLACE.doors.hold, true), doorSet(PLACE.doors.ring, true);
  yield* hearthUntil(() => m.sit <= 0.02, 4);
  bigFree(m), bigFree(v);
  const go = (p, a, pace) => ((p.stairs = true), personWalk(p, hearthRoute(p, hearthSpot(2.8, a)), pace, HEARTH_A + Math.PI - Math.sign(a) * 1.9 + Math.PI)); // prettier-ignore
  if (rods) {
    L.pack.hidden = true;
    hearthGive("man");
    say(v, "You found it. You turn it. Come.", 2.4);
  } else if (!L.pack.hidden && there()) {
    // it lies on the table, and he looks at his hands
    personLook(m, HEARTH_CASE);
    say(m, "My hands are no good any more. You carried it all this way. ...Carry it one more time.", 4);
    hudLine("Take the case to the hearth");
    yield 0.4;
    let took = null;
    stageAct({ say: "Take the case with both hands", at: HEARTH_CASE, near: 2.7, secs: 0.5, most: 15, done: k => (took = k) });
    yield* hearthUntil(() => took !== null || !there(), 16);
    stageActStop();
    if (!took) {
      personWalk(m, [HEARTH_SPOT.him, HEARTH_SPOT.table], 1.2, -2);
      yield* hearthUntil(() => !m.path, 5);
      m.path = null;
    }
    L.pack.hidden = true;
    L.packLamp.on = 0;
    hearthGive(took ? "you" : "man");
    sfx("hcase", HEARTH_CASE, 0.8);
    R.pulse = 1;
  } else ((L.pack.hidden = true), (L.packLamp.on = 0), hearthGive("man"));
  hudLine(R.holder === "you" ? "Carry it to the hearth, with the two of them" : "To the hearth, with the two of them");
  personLook(v, null), personLook(m, null);
  go(v, -0.34, 1.3);
  yield 1.5;
  go(m, 0.34, 1.22);
  score("dread", 4);
  // through the ring and the hall. Whoever stops or goes another way is waited for; it does not wait for ever
  const stuck = {};
  let pushed = 0, said = 0; // prettier-ignore
  for (const t0 = HEARTH.t; HEARTH.t - t0 < 75; ) {
    const close = near(3.75);
    // (whoever stands against somebody for four seconds goes another way round)
    for (const [p, q] of [[m, 0.34], [v, -0.34]]) {
      const w = (stuck[p.id] ||= { t: HEARTH.t, at: [...p.pos] });
      if (!p.path || len2(p.pos[0] - w.at[0], p.pos[2] - w.at[2]) > 0.3) ((w.t = HEARTH.t), vcopy(w.at, p.pos));
      else if (HEARTH.t - w.t > 4) ((w.t = HEARTH.t), hearthSeen() ? go(p, q, 1.22) : hearthPut(p, hearthSpot(2.8, q), HEARTH_A));
    } // prettier-ignore
    if (!m.path && !v.path && (close || (R.holder !== "you" && HEARTH.t - t0 > 40))) break;
    if (inHall() && !said) {
      said = 1;
      R.dimTo = 0.4;
      R.hush = 1;
      hearthVoiceBy("There it is. ...Let them through. Let them through!");
    }
    // the last rows take you by the back and move you along
    if (inHall() && !pushed && BODY.x > 34.6 && BODY.x < 37.6 && BODY.z < 29.2 && BODY.z > 25.5) {
      pushed = HEARTH.t;
      const to = hearthSpot(4.7, 0);
      stageGrip({ why: "hands on your back", slow: 0.6, most: 2.6, to: () => hearthTo(to, 0.9) });
      worldAfter(2.5, () => STAGE.grip && STAGE.grip.why === "hands on your back" && stageGrip(null));
      hearthVoiceBy("Go on. We've got you. Go on.");
    }
    // not that way: you set it down, and they fetch it
    if (R.holder === "you" && ((bigIn(BIG_RING) && BODY.z > 42.6) || (bigIn(BIG_DECK) && BODY.z < 17) || BODY.y > 2.5)) {
      hearthGive(null);
      sfx("toolFall", null, 0.5);
      say(m, "Leave it there, then. ...No. It's all right. I'll carry it.", 3.4);
      if (!hearthSeen()) hearthPut(m, hearthSpot(2.8, 0.34), HEARTH_A + 1.24);
      yield 5;
      hearthGive("man");
      break;
    }
    yield 0.1;
  }
  if (R.holder === "you" && !near(3.9)) hearthGive("man"); // (you never came: he took it out of your hands on the way)
  for (const [p, a] of [[v, -0.34], [m, 0.34]]) if (p.path && !hearthSeen()) hearthPut(p, hearthSpot(2.8, a), HEARTH_A); // prettier-ignore
  yield* hearthUntil(() => !m.path && !v.path, 25);
  R.dimTo = 0.16; // (they hold their breath)
  personLook(m, HEARTH_MOUTH), personLook(v, HEARTH_MOUTH);
  if (rods) hearthGive(null);
  // ---- in the mouth ----
  let end = null, on1 = 0, dropped = 0; // prettier-ignore
  const own = R.holder === "you", word = faint ? (stays ? [m, "It asks who you are. Tell it. No, don't. Just hold it."] : [bigWho("ferro"), "A quarter turn. She'll bite. Hold her when she bites!"]) : [m, "...Good evening. It's me."]; // prettier-ignore
  if (near(9)) say(own ? v : m, rods ? "Both arms in. To the shoulder. It's behind the lip." : own ? "Into the mouth with it. Both hands. And don't let go when it pulls." : "Help me hold it. Both hands. It will pull.", 3.4); // prettier-ignore
  if (!own && !rods) for (const i of [0, 1]) armTouch(m, i, () => [HEARTH_HOLD.at[0] + (i ? 0.02 : -0.02), HEARTH_HOLD.at[1] + 0.2, HEARTH_HOLD.at[2]], [0, -1, 0], 0.8, 0.25); // prettier-ignore
  if (!own && !rods) ((R.holder = "mouth"), (HEARTH_HOLD.k = 1));
  const act = {
    say: rods ? "Turn the rod with both hands" : own ? "Hold it in the mouth of the hearth" : "Put both hands on it and hold",
    at: HEARTH_MOUTH, near: 2, secs: 6.5, most: own ? 40 : 16,
    tick: (k, on) => {
      const H = HEARTH_HOLD;
      if (on && !on1) ((on1 = 1), own || hearthHands(), sfx("hcase", HEARTH_MOUTH, 1), say(...word, 2.6));
      if (own) H.k = clamp(H.k + (on ? 0.045 : -0.035), 0, 1);
      R.casing = k * 1.6;
      R.tug = on ? 0.25 + k * 1.2 : 0;
      R.glare = k;
      if (on && k > 0.06) {
        if (!STAGE.grip) stageGrip({ why: "the hearth pulls", slow: 0.2, most: 9.5, to: () => hearthTo(hearthSpot(3.2, 0), 0.35 + 1.3 * R.glare) });
        if (k > 0.45 && on1 < 2) ((on1 = 2), sfx("hcatch", HEARTH_MOUTH, 1), say(v, "It pulls. It pulls! Don't let go!", 2.2));
        if ((R.tugT = (R.tugT || 0) - 1 / 60) < 0) ((R.tugT = 0.45), stageShake(0.08 + 0.3 * k, 0.5));
      } else if (!on && STAGE.grip && STAGE.grip.why === "the hearth pulls") {
        stageGrip(null);
        if (k > 0.12 && !dropped) ((dropped = 1), say(m, "It let go of you, or you of it. Again. It's more afraid than you are.", 3.4));
      }
    },
    done: k => (end = k),
  };
  stageAct(act);
  yield* hearthUntil(() => end !== null || (own && !near(6)), 42);
  if (end === null) (stageActStop(), (end = 0));
  if (STAGE.grip && STAGE.grip.why === "the hearth pulls") stageGrip(null);
  if (!end) {
    // you would not, or you are not there: he does it, and he does it alone
    if (own) hearthGive(null);
    if (!rods) ((R.holder = "mouth"), (HEARTH_HOLD.k = 1));
    for (const i of [0, 1]) armTouch(m, i, () => [HEARTH_MOUTH[0], HEARTH_MOUTH[1] + 0.2, HEARTH_MOUTH[2]], [0, -1, 0], 0.7, 0.25);
    if (near(12)) say(...word, 2.6);
    for (let k = 0; k < 1; k += 0.05) ((R.casing = k * 1.5), (R.glare = k), yield 0.17);
    sfx("hcatch", HEARTH_MOUTH, 1);
    yield 1.2;
  }
  R.hold = end ? "you" : "him";
  bigFact("hold", R.hold);
  hearthCatches(faint);
  yield 0.9;
  hearthGive(rods ? "man" : "stand");
  if (end) (handFree(1, 0.6), handFree(-1, 0.6));
  hearthRoar();
  for (let i = 0; i < 5; i++) (yield 0.75, sfx("hrib", [[23, 6, 21], [37, 6, 21], [19, 7, 28], [41, 7, 28], [30, 11, 30]][i], 1)); // prettier-ignore
  for (const p of [m, v]) (hearthRest(p), (p.leanWant = 0));
  R.song = 0.001;
  hearthSong(0.9, 24);
  worldAfter(14, () => (R.song = 0));
  yield 1.5;
  R.man = R.manWas;
  if (rods) hearthGive(null);
  if (stays) personLook(m, "you");
  else (bigFree(m), mateStart(m));
  R.taking = false;
  if (typeof R.after === "function") R.after();
  R.after = null;
  hearthAfter(stays, faint);
}
// metres a second toward a spot, softer near it
const hearthTo = ([x, z], v) => { const a = x - BODY.x, b = z - BODY.z, l = len2(a, b) || 1, k = v * Math.min(1, l * 2.5); return [(a / l) * k, (b / l) * k]; }; // prettier-ignore
// somebody in the rows beside you
function hearthVoiceBy(text) {
  const c = hearthNearest(4);
  if (c) say({ name: "Beside you", id: "near", voice: c.seed > 0.5 ? "woman" : "low", head: () => [c.x + c.dx, 1.62 * c.k, c.z + c.dz] }, text, 2.6);
}
// it lights, in the face of whoever holds it
function hearthCatches(faint) {
  const R = BIG;
  Object.assign(R, { hearth: 0.001, wave: 0, casing: 0, tug: 0, glare: 0, hush: 0, dimTo: 1, flash: 1 }); // (44: every lamp of the ship comes up)
  HEARTH.stay = true;
  sfx("lightsOn", null, 1);
  score(faint ? "warm" : "wonder", 3);
  scoreHit("reveal");
  bigFact("hearth", faint ? "faint" : "took");
  const d = len2(BODY.x - BIG_CORE[0], BODY.z - BIG_CORE[1]);
  if (bigIn(BIG_SHRINE)) stageShake(d < 5 ? 0.6 : 0.25, 1);
  // and gives you back what it pulled
  if (d < 3.9 && BODY.y < 2) (stageGrip({ why: "the hearth lets go", slow: 0.2, most: 0.7, to: () => hearthTo(hearthSpot(5, 0), 1.7) }), worldAfter(0.6, () => STAGE.grip && STAGE.grip.why === "the hearth lets go" && stageGrip(null))); // prettier-ignore
}
// a hall that has been cold for nineteen years finds its voice
function hearthRoar() {
  hearthChant(1, 5), worldAfter(0.25, () => hearthChant(1, 7)), worldAfter(0.6, () => hearthChant(1, 9));
}
// what is said to you there, afterwards, and the way home
function hearthAfter(stays, faint) {
  const R = BIG, v = bigWho("vada"), n = bigWho("nila"), m = bigWho("man"), f = bigWho("ferro"), D = PLACE.doors; // prettier-ignore
  R.vada = "still";
  personLook(v, "you"), personLook(n, "you");
  doorSet(D.ring, true), doorSet(D.hold, true);
  const after = (t, p, words, secs = 3) => worldAfter(t, () => p && !p.hidden && !TALK.on && PLACE.id === "bigship" && bigIn(BIG_SHRINE) && say(p, words, secs)); // prettier-ignore
  after(0.8, n, R.hold === "you" ? "Look at your face. No, you can't. ...It's warm, your face. It's warm!" : "Ilo. Ilo, look at it.", 4);
  after(5.6, f, faint ? "Half of her. Half of her's awake. That's more than I had this morning." : "Good evening, old girl. ...I'm Ferro. We've met.", 4);
  after(10, v, stays ? "The gate is open, runner. Any time. You hear me? Any time." : "Go now, while they're looking at that and not at him. They'll let you by.", 4.4);
  hudLine(stays ? "Home: the red door, then the gate" : "Home, both of you: the red door, then the gate");
}

// ----- the ends that are not warm. They come to you where you are: out of the red room, on your way to the gate -----
// Nobody has the case, or nobody is left to speak to it: never. They have it, and not his word: they try
const HEARTH_LIGHTS = ["d1", "d2", "d3", "d4", "d5", "d6", "kitchen", "school", "mend", "r1", "r2", "r3", "r4", "r5", "r6"];
function hearthLast() {
  const R = BIG;
  if (R.hlast || R.hearth || R.taking) return false;
  const never = R.pack === "you" || R.man === "dead";
  R.hlast = true;
  bigFact("hearth", never ? "never" : "failed");
  R.show = hearthDies(never);
  R.showT = 0;
  return true;
}
// all of it that lasts (also when you ran through the gate before it was over)
function hearthDead(never) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  HEARTH.go = HEARTH.far = 0;
  hearthRun(0);
  Object.assign(R, { show: null, last1: false, lampK: 1, casing: 0, gold: 0, out: 0, hdone: true, dimTo: never ? 0.1 : 0.24, dimmed: never ? 0.1 : 0.24, dark: true });
  if (never) for (const c of L.crowd) ((c.lit = false), crowdPlace(c));
  if (STAGE.grip && STAGE.grip.why === "her hand on your sleeve") stageGrip(null);
}
function* hearthDies(never) {
  const R = BIG, L = PLACE.L, v = bigWho("vada"), n = bigWho("nila"), m = bigWho("man"), D = PLACE.doors, gone = R.man === "dead"; // prettier-ignore
  const seen = hearthSeen();
  hearthGather();
  if (!never) {
    L.pack.hidden = true;
    L.packLamp.on = 0;
    if (v.pos[0] > 42.3 && !gone) {
      // she has it in her arms and goes past you with it. She does not look at you
      R.vada = "still";
      bigFree(v);
      v.stairs = true;
      hearthGive("vada");
      doorSet(D.hold, true);
      personWalk(v, hearthRoute(v, hearthSpot(2.8, -0.3)), 2.1, HEARTH_A + 1.9);
      say(v, "Then it goes without his word. Out of my way.", 2.6);
    } else (seen || hearthPut(v, hearthSpot(2.8, -0.34), HEARTH_A + 1.9), hearthGive("stand"));
  } else if (!gone && !seen) (bigPut(v, ...hearthSpot(5, 0.05), HEARTH_A + Math.PI), (v.base = 0));
  // Nila stands in the door to the ring; she sees you go
  if (!seen && !n.hidden) (bigPut(n, 41.5, 38.5, 0), R.lamp === "you" || hearthNilaHolds(n), personLook(n, "you"));
  yield 0.6;
  doorSet(D.ring, true);
  sfx("hknock", [42.3, 1.6, 38.5], 0.5);
  if (never) {
    // no case, or no voice for it: their lamps are for other nights
    say(BIG_PIPES, gone ? "There is nobody left to ask it. ...Put them out. We'll want the oil." : "It's gone. ...Put them out, all of you. We'll want the oil.", 4);
    score("grief", 1.5);
    hearthSong(0.4, 32);
    if (bigIn(BIG_RING) || bigIn(BIG_SHRINE)) personWalk(n, hearthToYou(n), 0.8);
    const order = L.crowd.slice().sort((a, b) => b.R + b.seed * 2.2 - a.R - a.seed * 2.2);
    let i = 0;
    for (let t = 0; t < 6.4; t += 0.1) {
      const q = clamp(t / 6.2, 0, 1) ** 1.2;
      R.dimTo = R.dimmed = 1 - 0.94 * q;
      R.lampK = 1 + 1.6 * q;
      R.out = q;
      for (const k = Math.floor(q * order.length); i < k; i++) if (order[i].lit) ((order[i].lit = false), crowdPlace(order[i]), hash(i * 3.3) < 0.2 && sfx("hpuff", [order[i].x, 1.3, order[i].z], 0.5)); // prettier-ignore
      yield 0.1;
    }
  } else {
    yield* hearthUntil(() => !v.path, 11);
    if (R.holder === "vada") {
      if (v.path && !hearthSeen()) hearthPut(v, hearthSpot(2.8, -0.34), HEARTH_A + 1.9);
      v.path = null;
      hearthGive("stand");
    }
    armTouch(v, 1, [L.hcaseAt[0], L.hcaseAt[1] + 0.2, L.hcaseAt[2]], [0, -1, 0], 0.7, 0.25);
    say(bigIn(BIG_SHRINE) ? v : BIG_PIPES, "It's time. All right. ...Please.", 2.4);
    score("dread", 1);
    personWalk(n, hearthToYou(n), 0.7);
    yield 1.6;
    R.casing = 0.7;
    sfx("hcase", L.hcaseAt, 0.8);
    yield 1;
    sfx("hcatch", [BODY.x, 3, BODY.z], 0.9);
    yield 1.4;
    // four breaths of it: gold over your head, wherever you are on her
    HEARTH.go = 1;
    R.gold = 0.01;
    sfx("lightsOn", null, 0.8);
    stageShake(0.25, 0.8);
    hearthChant(1, 5);
    yield 1.5;
    if (R.man === "with") say(m, "She's asking it nicely. It doesn't know her. ...Oh, it doesn't know her.", 3.2);
    yield 2.3;
    HEARTH.go = -1;
    R.gold = 0;
    R.casing = 0;
    R.out = 0.01;
    sfx("hdie", [BODY.x, 3, BODY.z], 1);
    scoreHit("death");
    R.dimTo = 0.2;
    // the lamps go out, the furthest first, until it is only hers
    for (; R.out < 1; R.out += 0.045) yield 0.1;
  }
  R.out = 1;
  hearthHers();
  R.last1 = hearthSeen() && bigIn(BIG_SHRINE);
  // ---- her hand on your sleeve ----
  const with1 = () => (bigIn(BIG_RING) || bigIn(BIG_SHRINE)) && BODY.y < 1.5 && !n.hidden; // prettier-ignore
  let t = 0;
  for (; t < 9 && with1() && len2(n.pos[0] - BODY.x, n.pos[2] - BODY.z) > 1.05; t += 0.4) (personWalk(n, hearthToYou(n), 1.35), yield 0.4);
  if (with1() && len2(n.pos[0] - BODY.x, n.pos[2] - BODY.z) < 1.25) yield* hearthSleeve(n, never, gone);
  yield 0.5;
  hearthDead(never);
  hudLine(R.man === "with" ? "Get him out: the gate south of the red room" : "Back to your ship: the gate south of the red room");
}
function hearthToYou(n) {
  const a = Math.atan2(n.pos[2] - BODY.z, n.pos[0] - BODY.x), at = [BODY.x + Math.cos(a) * 0.72, BODY.z + Math.sin(a) * 0.72]; // prettier-ignore
  return n.pos[0] < 42.4 && BODY.x > 42.4 ? [[41.6, 38.5], [43.3, 38.5], at] : [at];
}
// she holds you. You may put your hand on hers, give her what is theirs, or pull loose: walk
// in the dark ring the lamp nearest to you, dead by now, does the work of Nila's little one
function hearthHers() {
  const R = BIG, L = PLACE.L; // prettier-ignore
  if (!bigIn(BIG_RING)) return;
  R.hers = [L.r1, L.r2, L.r3, L.r4, L.r5, L.r6].filter(Boolean).sort((a, b) => len2(a.at[0] - BODY.x, a.at[2] - BODY.z) - len2(b.at[0] - BODY.x, b.at[2] - BODY.z))[0]; // prettier-ignore
  Object.assign(R.hers, { hers: true, map: -1, fill: 0.5 });
}
function* hearthSleeve(n, never, gone) {
  const R = BIG, thief = R.pack === "you"; // prettier-ignore
  n.path = null;
  // (the side of you she stands on)
  const side = -Math.sin(BODY.yaw) * (n.pos[0] - BODY.x) + Math.cos(BODY.yaw) * (n.pos[2] - BODY.z) >= 0 ? 1 : -1;
  const sleeve = () => { const c = Math.cos(BODY.hip ?? BODY.yaw), s = Math.sin(BODY.hip ?? BODY.yaw); return [BODY.x - s * side * 0.25 + c * 0.12, BODY.y + 1.12, BODY.z + c * side * 0.25 + s * 0.12]; }; // prettier-ignore
  personLook(n, "you");
  R.sleeved = true; // (her lamp is in her other hand)
  armTouch(n, 0, sleeve, [-Math.cos(n.yaw), 0, -Math.sin(n.yaw)], 0.35, 0.6);
  sfx("cloth", null, 1);
  stageGrip({ why: "her hand on your sleeve", slow: 0.12, most: 9.5, to: () => hearthTo([n.pos[0], n.pos[2]], len2(n.pos[0] - BODY.x, n.pos[2] - BODY.z) > 0.85 ? 0.5 : 0) });
  stageNudge(() => n.head(), 0.8);
  say(n, thief ? "That's ours. You've got it under your coat, it's humming. It's the only warm thing that ever came here." : gone ? "They said he was getting up. ...Was he getting up?" : R.man === "with" ? "It only talks to him. You're walking out with the only one it talks to. ...Please." : "You were in there with him. What did he say? What did he say it wants?", 5); // prettier-ignore
  let end = null, pull = 0; // prettier-ignore
  stageAct({ say: thief ? "Give her the case" : "Put your hand on hers", at: () => { const p = n.head(); return [p[0], p[1] - 0.3, p[2]]; }, near: 2, secs: thief ? 1.1 : 0.5, most: 8.4, done: k => (end = k) });
  yield* hearthUntil(() => {
    pull = Math.max(0, pull + (["KeyW", "KeyA", "KeyS", "KeyD"].some(k => KEYS[k]) || PLAYWITH.pad.move ? 1 / 60 : -1 / 90));
    return end !== null || pull > 0.85 || FIGHT.t - (R.shotAt ?? -9) < 0.3;
  }, 9);
  const how = end === 1 ? (thief ? "gave" : "held") : pull > 0.85 ? "loose" : "let";
  stageActStop();
  bigFact("sleeve", how);
  if (how === "gave") {
    R.pack = "them";
    R.nilaCase = true;
    sfx("hcase", [BODY.x, 1.2, BODY.z], 0.8);
    hearthGive("nila");
    if (R.lamp !== "you") ((R.lamp = "step"), (HEARTH_LAMP.at = [n.pos[0] + 0.35, n.pos[2] + 0.3, 0.07]));
    say(n, "...It's warm. Feel that. It's warm all by itself.", 3.6);
  } else if (how === "held") {
    handTouch(side, { form: "flat", at: () => { const p = n.arms[0].frame.p; return [p[0], p[1] + 0.05, p[2]]; }, n: () => [0, 1, 0] }, 0.4);
    say(n, thief || gone ? "Your hands are cold too." : "Your hands are cold too. ...Go on, then. Before they count us.", 3.4);
    yield 1.8;
    handFree(side, 0.5);
  } else if (how === "loose") (sfx("cloth", null, 1), say(n, "Go on, then. Run. Everybody who can runs.", 3));
  else say(n, "...No. I know. I know.", 2.4);
  stageGrip(null);
  worldAfter(3.5, () => (R.sleeved = false)); // (it stays down a little)
  if (how !== "gave") (armRest(n, 0, 0.5), worldAfter(0.7, () => R.lamp !== "you" && !HEARTH_LAMP.at && hearthNilaHolds(n)));
  yield 1.2;
}
// every tick of it
function hearthEnds(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  if (R.wake && !TALK.on && !FIGHT.down) ((R.wake = false), hearthTake(R.faint));
  R.dimmed = (R.dimmed ?? 1) + ((R.dimTo ?? 1) - (R.dimmed ?? 1)) * Math.min(1, dt * 1.8);
  if (R.hearth) {
    if (R.wave === null || R.wave === undefined) R.wave = 60; // (loaded: it was lit long ago)
    R.wave = Math.min(60, R.wave + dt * 3.1);
    const most = R.faint ? 13 + 0.35 * Math.sin(R.t * 1.3) + 0.2 * Math.sin(R.t * 3.1) : HEARTH_WAY + 9; // prettier-ignore
    hearthRun(Math.min(R.wave * 1.08 + 0.4, most));
    const k = clamp((R.wave - 7) / 14, 0, 1) * (R.faint ? 0.3 : 1) * (0.96 + 0.04 * Math.sin(R.t * 1.9)); // prettier-ignore
    L.hhigh.on = k;
    L.hribs.forEach((l, i) => (l.on = clamp((R.wave - 9 - i * 0.7) / 5, 0, 1) * (R.faint ? 0.35 : 1) * (0.94 + 0.06 * Math.sin(R.t * 1.6 + i * 2))));
    // (the lamps they hold are nothing beside it now)
    // (and close by it your eyes shut half)
    const e = USE_CAM.eye;
    R.flash = Math.max(0, (R.flash || 0) - dt / 2.6); // (in the first moment it is all there is)
    L.heartLamp.on = clamp(R.wave / 2.4, 0, 1) * (R.faint ? 0.5 : 1) * lerp(0.36 + 0.5 * (R.flash || 0), 1, clamp((len2(e[0] - L.hcaseAt[0], e[2] - L.hcaseAt[2]) - 3) / 9, 0, 1)) * (0.95 + 0.05 * Math.sin(R.t * 2));
  } else if (R.glare > 0) {
    // it wakes in somebody's hands
    L.mouth.hidden = R.glare < 0.12;
    const k = clamp(R.glare * 1.1, 0.05, 1) * (0.93 + 0.07 * Math.sin(R.t * 31)), c = Math.cos(HEARTH_A), q = Math.sin(HEARTH_A), P = L.mouthAt; // prettier-ignore
    L.mouth.mat.set([-q * k, 0, c * k, 0, 0, k, 0, 0, c, 0, q, 0, P[0], P[1] + 0.65 * (1 - k), P[2], 1]);
    L.heartLamp.on = 0.22 * R.glare * k;
  } else if (HEARTH.go) {
    const far = (HEARTH.far = clamp((HEARTH.far || 0) + (HEARTH.go > 0 ? dt * 6 : -dt * 13), 0, 17));
    const flick = HEARTH.go > 0 && far > 8 && Math.sin(R.t * 23) > 0.4 ? 0.6 : 0;
    hearthRun(Math.max(0, far - flick));
    L.heartLamp.on = clamp(far / 5, 0, 1) * 0.55 * (flick ? 0.6 : 1);
    L.heart.hidden = far < 2 || !!flick;
    if (far <= 0 && HEARTH.go < 0) ((HEARTH.go = 0), (L.heart.hidden = true), (L.heartLamp.on = 0));
  } else {
    L.hhigh.on = 0;
    for (const l of L.hribs) l.on = 0;
  }
  hearthShips(dt);
  // the procession, or the ends that are not warm: one step after another
  if (R.show && !(TALK.on && R.showT <= 0) && !FIGHT.down && (R.showT -= dt) <= 0) {
    const r = R.show.next();
    if (r.done) R.show = null;
    else R.showT = r.value || 0;
  }
  // you go: what becomes of them comes after you
  const left = !R.hearth && !R.taking && !R.peace && (R.man || R.alone || R.pack === "you"), out = (bigIn(BIG_SPINE) && BODY.z > 45.1) || (R.far && bigIn([-3.5, 45.6, 5, 49.5])); // prettier-ignore
  if (left && !R.hlast && !TALK.on && !FIGHT.down && BODY.y < 2.4 && (out || (bigIn(BIG_RING) && !bigIn(BIG_HOLD) && BODY.z > (R.vada === "room" && !R.man && R.pack !== "you" ? 42 : 36.4)) || bigIn(BIG_SHRINE))) hearthLast();
  // (you were quicker: through the gate you only hear it)
  if (R.hlast && !R.hdone && out) {
    const never = fact("big.hearth") === "never";
    if (R.show) (sfx("hdie", [BODY.x, 3, BODY.z - 4], 0.8), say(BIG_PIPES, never ? "Put them out. We'll want the oil." : "It went out. ...It went out.", 3));
    hearthDead(never);
  }
  if (BODY.z < 40) R.far = true;
}
// the lamps of the ship: gold while it burns, out one after another when it dies, the furthest first, and at half from then on
function hearthShips(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  if (R.hearth || (!R.gold && !R.out && !R.dark)) return;
  if (R.gold) R.gold = Math.min(1, R.gold + dt * 1.6);
  for (const k of HEARTH_LIGHTS) {
    const l = L[k];
    if (!l || l.hers) continue;
    if (l.was0 === undefined) l.was0 = l.on; // (a lamp whose fuse you pulled stays dark after it)
    const far = clamp(len2(l.at[0] - BODY.x, l.at[2] - BODY.z) / 22, 0, 1), want = R.gold ? 1 + 3.4 * R.gold * (0.9 + 0.1 * Math.sin(R.t * 21 + l.at[0])) : R.out ? (R.out > 1 - far * 0.8 ? 0.03 : l.was0 * 0.7) : l.was0 * 0.5; // prettier-ignore
    l.on += (want - l.on) * Math.min(1, dt * (R.gold ? 5 : R.out ? 14 : 0.6));
  }
}
addEventListener("DOMContentLoaded", () => {
  const load = bigLoad, foes = foesTick, spine = bigSpine, notice = bigNotice, sum = bigSum; // prettier-ignore
  bigLoad = s => (load(s), s && hearthLoad(s));
  // (the doorman lets you come up to him, once Corro has eaten)
  bigNotice = (f, d) => (f.post && f.post.id === "r3" && (BIG.corro === "told" || (BIG.corro === "ate" && BIG.coat && d > 1.2 && BODY.pace < 2)) ? 0 : notice(f, d));
  bigSum = () => hearthSum(sum());
  // (all who say "wake the hearth" mean this: the talks of 44 and Run's ends)
  bigWake = () => (BIG.wake = true); // (as soon as nobody talks any more: hearthEnds)
  // nobody shoots at you while you see something else
  // (the watch stand with their faces to the light, and then in the dark, until you shoot)
  foesTick = dt => { if (PLACE.id === "bigship" && BIG.show && BIG.hlast && FIGHT.t - (BIG.shotAt ?? -99) > 4 && (BIG.gold || BIG.out)) return void (FIGHT.mercy = Math.max(FIGHT.mercy || 0, 0.6)); foes(dt); }; // prettier-ignore
  bigSpine = dt => { if (!BIG.hdone && !BIG.hlast && !BIG.hearth && !BIG.peace && (BIG.man || BIG.alone || BIG.pack === "you") && bigIn(BIG_SPINE)) return; spine(dt); }; // prettier-ignore
});

// ---------- 5. the red room: she, the man and the case, and what their hands do while they talk ----------
// where she stands in it: before you, at the table with the case, between you and him, at the wall with the names
const HEARTH_SPOT = { door: [50.2, 32.7], table: [49.25, 30.78], between: [50.55, 32.15], wall: [48.1, 32.0], him: [49.7, 31.7] };
const HEARTH_CASE = [48.8, 0.99, 29.85];
function hearthVada(to, face, then) {
  const v = bigWho("vada"), at = HEARTH_SPOT[to]; // prettier-ignore
  personLook(v, face === "you" ? "you" : face === "him" ? () => bigWho("man").head() : face === "case" ? HEARTH_CASE : face);
  const yaw = face === "you" ? Math.atan2(BODY.z - at[1], BODY.x - at[0]) : face === "him" ? Math.atan2(30.9 - at[1], 50.6 - at[0]) : face === "case" ? Math.atan2(HEARTH_CASE[2] - at[1], HEARTH_CASE[0] - at[0]) : Math.atan2(face[2] - at[1], face[0] - at[0]); // prettier-ignore
  BIG.stand = { t: 0, then };
  if (len2(v.pos[0] - at[0], v.pos[2] - at[1]) > 0.25) personWalk(v, [at], 1.15, yaw);
  else personWalk(v, [[v.pos[0] + Math.cos(yaw) * 0.02, v.pos[2] + Math.sin(yaw) * 0.02]], 0.5, yaw);
}
const hearthRest = p => [0, 1].forEach(i => (p.sitting ? armLap(p, i, 0.7) : armRest(p, i, 0.7)));
// a palm on the case: it hums under it
const hearthOnCase = (p, i = 0) => armTouch(p, i, HEARTH_CASE, [0, -1, 0], 0.7, 0.25);
// how light the room is (him: the lamp over them, case: its own light), and how fast it goes there
const hearthMood = (him, box = 1, pace = 1) => Object.assign(BIG, { himTo: him, boxTo: box, moodV: pace });
const hearthHums = n => (sfx("hcase", HEARTH_CASE, 0.5 + n * 0.5), (BIG.boxHum = 1.2 + n));
// your own hand, given on it
function hearthShake() {
  const v = bigWho("vada"), mid = () => { const h = v.arms[1].frame.p; return [h[0], h[1], h[2]]; }; // prettier-ignore
  armHold(v, 1, [-0.06, 0.28, 0.42], [0, 0.05, 1], [1, 0, 0], 0.7, 0.35);
  worldAfter(0.5, () => PLACE.id === "bigship" && HANDS.eye && handTouch(1, { form: "round", at: mid, n: () => [Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw)] }, 0.5));
  worldAfter(2.6, () => (handFree(1, 0.4), armRest(v, 1, 0.7)));
}
// by the part of the talk: what happens in the room. (page: with which line; default the first)
const HEARTH_PLAY = {
  start: [[0, (v, m) => { hearthVada("door", "you"); armHold(v, 1, [-0.2, 0.42, 0.4], [0, 0.9, 0.35], [0, 0.1, 1], 0.5, 0.05); personLook(m, "you"); m.dropWant = 0; hearthMood(0.9); }], [1, v => (hearthRest(v), hearthMood(1))]], // prettier-ignore
  what: [[0, () => hearthVada("table", "case", v => hearthOnCase(v))], [1, () => (hearthHums(0.6), hearthMood(0.62, 2.4))], [2, v => personLook(v, () => bigWho("man").head())]],
  whatHim: [[0, (v, m) => { personLook(m, HEARTH_CASE); m.leanWant = 0.16; hearthMood(0.4, 1.3, 0.8); worldAfter(2.6, () => TALK.on && (personLook(m, "you"), (m.leanWant = 0), hearthMood(0.8, 0.5, 0.6))); }]], // prettier-ignore
  hums: [[0, v => { hearthVada("him", "you"); hearthHums(1); hearthMood(0.5, 3); }], [1, v => personLook(v, HEARTH_CASE)]], // prettier-ignore
  humsHim: [[0, (v, m) => { personLook(m, "you"); m.leanWant = 0.12; hearthMood(0.75, 1.4); }]], // prettier-ignore
  heard: [[0, v => { hearthRest(v); hearthVada("door", [50.5, 2.7, 32.3]); }], [1, (v, m) => (personLook(v, () => m.head()), personLook(m, [50.4, 0.2, 32]))]], // prettier-ignore
  heardHim: [[0, (v, m) => { personLook(m, "you"); m.dropWant = 0.1; armHold(m, 1, [-0.1, 0.18, 0.34], [0.2, 0.2, 1], [0, 1, 0], 0.7, 0.3); hearthMood(0.8); worldAfter(3, () => m.sitting && armLap(m, 1, 0.8)); }]], // prettier-ignore
  need: [[0, v => hearthVada("door", [47.4, 1.6, 34], v => armHold(v, 0, [0.5, 0.42, 0.3], [0.8, 0.1, 0.6], [0, -1, 0.1], 0.6, 0.1))], [1, v => (hearthRest(v), personLook(v, "you"))]], // prettier-ignore
  asked: [[0, v => { hearthRest(v); hearthMood(0.55, 0.5, 0.7); hearthVada("him", "him"); }], [1, (v, m) => (personLook(m, () => v.head()), (m.dropWant = -0.05))]], // prettier-ignore
  askedHim: [[0, (v, m) => { hearthMood(1.05, 1); m.leanWant = 0.1; personLook(m, () => v.head()); }], [1, (v, m) => ((m.leanWant = 0), personLook(v, HEARTH_CASE))]], // prettier-ignore
  deal: [[0, () => { hearthVada("table", "you", v => hearthOnCase(v)); hearthMood(0.7, 1.2); }], [1, (v, m) => { personLook(v, () => m.head()); if (bigTrust() >= 1 || fact("fall.gave") === "key") ((m.dropWant = 0.4), worldAfter(0.5, () => (m.dropWant = 0)), worldAfter(0.95, () => (m.dropWant = 0.3)), worldAfter(1.4, () => (m.dropWant = 0))); }]], // prettier-ignore
  dealt: [[0, (v, m) => { hearthVada("table", "case", v => (hearthOnCase(v, 0), hearthOnCase(v, 1))); hearthHums(1.2); hearthMood(0.42, 3.4, 0.8); personLook(m, HEARTH_CASE); }], [1, () => (hearthMood(1, 1.6), hearthVada("door", "you", () => hearthShake()))]], // prettier-ignore
  dealtHim: [[0, (v, m) => { personLook(m, "you"); hearthMood(0.95, 1.4); }]], // prettier-ignore
  side: [[0, v => { hearthRest(v); hearthVada("door", "you"); armHold(v, 1, [-0.04, 0.34, 0.14], [0.7, 0.3, 0], [0, 0, -1], 0.9, 0.3); hearthMood(0.8); }], [1, v => (personLook(v, [50.4, 0.1, 32.6]), (v.dropWant = 0.3))]], // prettier-ignore
  sideHim: [[0, (v, m) => { v.dropWant = 0; personLook(m, "you"); m.leanWant = 0.12; hearthMood(1, 1.6); hearthHums(0.4); }]], // prettier-ignore
  sided: [[0, v => (hearthRest(v), hearthVada("door", "you", () => hearthShake()))]],
  tinker: [[0, v => (personLook(v, "you"), hearthMood(0.9))], [1, v => { armHold(v, 0, [0.12, 0.34, 0.3], [-0.6, 0.3, 0.7], [0, 1, 0], 0.7, 0.2); armHold(v, 1, [-0.02, 0.3, 0.24], [0.9, 0.3, 0.2], [0, -1, 0], 0.7, 0.4); hearthMood(1.2); }], [2, (v, m) => (hearthRest(v), personLook(v, () => m.head()))]], // prettier-ignore
  fallen: [[0, () => hearthVada("door", "you")], [1, v => armHold(v, 1, [-0.12, 0.3, 0.38], [0.1, 0.1, 1], [0.2, 1, 0], 0.6, 0.15)]], // prettier-ignore
  swear: [[0, () => hearthShake()]],
  choir: [[0, () => { hearthVada("wall", [47.4, 1.6, 31.6]); hearthMood(0.5, 0.6, 0.6); }], [1, v => { hearthSong(0.35, 8); v.dropWant = 0.3; armTouch(v, 0, [47.46, 1.5, 31.9], [-1, 0, 0], 0.9, 0.15); }], [2, v => { v.dropWant = 0; hearthRest(v); hearthVada("door", "you"); hearthMood(1); }]], // prettier-ignore
  guard: [[0, () => hearthVada("between", "you")]],
  gun: [[0, (v, m) => { hearthVada("between", "you", v => { armHold(v, 0, [0.42, 0.16, 0.2], [0.5, -0.5, 0.6], [0, 0, 1], 0.4, 0.2); armHold(v, 1, [-0.42, 0.16, 0.2], [-0.5, -0.5, 0.6], [0, 0, 1], 0.4, 0.2); }); m.leanWant = 0.24; personLook(m, "you"); hearthMood(0.45, 0.3, 2); score("dread", 1); }]], // prettier-ignore
  ren: [[0, v => { hearthRest(v); armHold(v, 0, [0.3, 0.75, 0.3], [0.2, 1, 0.2], [0, 0, 1], 0.3, 0.1); hearthMood(0.7, 0.4, 3); }]], // prettier-ignore
  back: [[0, (v, m) => { hearthRest(v); hearthVada("door", "you"); m.leanWant = 0; hearthMood(1); }]], // prettier-ignore
  go: [[0, v => { hearthRest(v); hearthVada("him", "him"); hearthMood(0.6, 0.6); }], [1, (v, m) => personLook(m, "you")]], // prettier-ignore
  goHim: [[0, (v, m) => { m.dropWant = 0.12; }]], // prettier-ignore
  freed: [[0, (v, m) => { hearthRest(v); personLook(v, () => m.head()); hearthMood(1.05); }]], // prettier-ignore
};
function hearthRoom(dt) {
  const R = BIG, L = PLACE.L, v = bigWho("vada"), m = bigWho("man"); // prettier-ignore
  if (!v || !m) return;
  const on = TALK.on && R.vada === "room" && (TALK.person === v || TALK.person === m) && bigIn(BIG_HOLD) && HEARTH_PLAY[TALK.id]; // prettier-ignore
  if (on) {
    if (!R.staged) ((R.staged = true), bigFree(v), delete SCENES.actors.man);
    if (R.playId !== TALK.id) ((R.playId = TALK.id), (R.playP = -1));
    while (R.playP < TALK.page) { R.playP++; for (const [n, f] of HEARTH_PLAY[TALK.id]) if (n === R.playP) callSafe("red room", f, v, m); } // prettier-ignore
  } else if (R.staged && !TALK.on) {
    // the talk is over: what they were at is left as it is, and the light goes back
    R.staged = false;
    R.playId = "";
    hearthMood(1);
    m.leanWant = v.dropWant = 0;
  }
  // what her hands do when she has got there
  const S = R.stand;
  if (S && (S.t += dt) > 0.1 && !v.path) ((R.stand = null), S.then && S.then(v));
  // the light: the lamp over them sinks and comes up with what is said, and the case answers voices
  const k = Math.min(1, dt * 2.2 * (R.moodV || 1));
  R.himK = (R.himK ?? 1) + ((R.himTo ?? 1) - (R.himK ?? 1)) * k;
  R.boxK = (R.boxK ?? 1) + ((R.boxTo ?? 1) - (R.boxK ?? 1)) * k;
  R.boxHum = Math.max(0, (R.boxHum || 0) - dt * 0.7);
  L.him.on = R.himK;
  L.him2.on = 0.4 + 0.6 * R.himK;
  if (!L.pack.hidden) L.packLamp.on = 0.4 * R.boxK * (0.85 + 0.15 * Math.sin(R.t * 2.3)) + R.boxHum * 2.4 * Math.sin(R.boxHum * 7) ** 2;
}

// ---------- 6. the deck: a queue, a school, menders, who sleeps over whom, and Corro who has not eaten ----------
// [x, z, yaw, pose, height, look]
const HEARTH_FOLK = [
  ...[[29.3, 6.95], [30.15, 7.1], [31.0, 6.95], [31.75, 7.35], [32.0, 8.75], [32.9, 9.1], [33.6, 8.6]].map(([x, z], i) => [x, z, Math.PI + (i > 3 ? (i > 4 ? 0.1 : 1.2) : 0) + 0.2 * Math.sin(i * 5), "stand", 0, [3, 5, 1, 8, 10, 2, 6][i]]), // (for the pot)
  ...[[36.78, 12.1], [36.78, 12.9], [38.78, 12.0], [38.78, 12.75], [36.78, 14.5], [36.78, 15.2], [38.78, 15.4]].map(([x, z], i) => [x, z, 0, "sit", 0, [7, 11, 12, 7, 12, 11, 11][i]]), // (the school)
  ...[[36.2, 4.15], [37.1, 4.2], [38.1, 4.15]].map(([x, z], i) => [x, z, -Math.PI / 2 + 0.15 * (i - 1), "stand", 0, [4, 9, 0][i]]), // (the menders)
  ...[[22.4, 1.45], [23.2, 1.5], [28.4, 1.45], [33.0, 1.5], [37.4, 1.45], [38.0, 1.5]].map(([x, z], i) => [x, z, Math.PI / 2 + 0.3 * Math.sin(i * 7), "stand", 3, [6, 2, 0, 9, 8, 4][i]]), // (on the gallery, at the rail)
  ...[[34.6, 17.75], [35.9, 17.9], [36.8, 17.6]].map(([x, z], i) => [x, z, [Math.PI / 2, 2.6, 1.9][i], "stand", 0, [10, 1, 5][i]]), // (the water)
  ...[[22.4, 16.3], [18.7, 16.4]].map(([x, z], i) => [x, z, [2.6, 0.4][i], "stand", 0, [9, 3][i]]), // (before their doors)
]; // prettier-ignore
function* hearthDeckSteps(r, movers, L) {
  L.hfolk = [];
  for (let i = 0; i < HEARTH_FOLK.length; i++) {
    const [x, z, yaw, pose, y, look] = HEARTH_FOLK[i], c = crowdPut(r, movers, { x, z, y, yaw, pose, look, k: pose === "sit" ? 0.94 + 0.08 * hash(i) : 0.96 + 0.07 * hash(i * 3.1), name: "folk" + Math.floor(i / 6) }); // prettier-ignore
    L.hfolk.push(Object.assign(c, { yaw0: yaw, sits: pose === "sit" }));
    if (i % 6 === 5) yield;
  }
}
// what is said near you while you go by: [x, z, how near, [[which of them, words, seconds], ...]]
const HEARTH_TALKS = [
  [30.6, 7.1, 4.2, [[1, "Who's last?", 1.8], [3, "I am. You were behind me yesterday too.", 2.8], [1, "I was hungry yesterday too.", 2.6]]],
  [37.1, 4.2, 3.8, [[14, "That's a sleeve.", 1.8], [15, "It was a sleeve. Now it's a knee.", 2.8], [16, "Give it here. By next bell it's a hat.", 2.8]]],
  [35.4, 17.8, 3.8, [[23, "One each. Not one each and one for later.", 3], [24, "It's for my mother.", 2.2], [23, "...Then two. Go on.", 2.2]]],
  [22.6, 1.5, 7, [[17, "Lights on in the red room. All night now.", 3], [18, "He'll say it. Everyone gets cold in the end.", 3]]],
  [38, 13.4, 4, [[7, "Is it true they have a hearth in every room?", 3], [9, "In every room. And nobody sits at it.", 3]]],
]; // prettier-ignore
function hearthVoice(i) {
  const c = PLACE.L.hfolk[i];
  return { name: c.sits ? "Child" : "On the deck", id: "folk" + i, voice: c.sits ? "child" : c.seed > 0.6 ? "woman" : c.seed > 0.3 ? "low" : "tired", head: () => [c.x + c.dx, c.y + (c.sits ? 1.05 : 1.6) * c.k, c.z + c.dz] }; // prettier-ignore
}
function hearthDeck(dt) {
  const R = BIG, L = PLACE.L; // prettier-ignore
  if (!L.hfolk) return;
  // the doorman, who has been told: he goes the moment you can't see him, and the red door stands open
  if (R.corro === "told") {
    const f = bigFoe("r3");
    if (f && !f.dead && !f.off && (R.doorT = (R.doorT || 0) + dt) > 3 && (R.doorT > 24 || (bigIn(BIG_HOLD) && PLACE.doors.hold.open < 0.2) || len2(f.p.x - BODY.x, f.p.z - BODY.z) > 9)) foeAway(f); // prettier-ignore
    if (f && !f.dead && !f.off) ((f.way0 = f.post.way = [[45, 38.5, Math.PI, 30]]), (f.stay = Math.min(f.stay || 0, 0.5)));
  }
  if (!(bigIn(BIG_DECK, BODY.x, BODY.z) || (R.deckT = (R.deckT ?? 0) - dt) < -1)) return;
  R.deckT = 0;
  const here = bigIn(BIG_DECK), flee = !!R.alarm && !R.peace; // prettier-ignore
  if (flee !== !!R.deckFled) {
    // doors shut, children in: nobody stands about while the red lamps burn
    R.deckFled = flee;
    for (const c of L.hfolk) ((c.on = !flee), crowdPlace(c));
  }
  if (flee || !here) return;
  const all = L.hfolk, k = Math.min(1, dt * 4), T = HEARTH_TALKS; // prettier-ignore
  for (let i = 0; i < all.length; i++) {
    const c = all[i], x = BODY.x - c.x, z = BODY.z - c.z, d = x * x + z * z, low = BODY.y < c.y + 1.5 && BODY.y > c.y - 1.5; // prettier-ignore
    // they turn a head to who comes near, and to nobody else for long
    let h = 0.5 * Math.sin(R.t * (0.13 + c.seed * 0.1) + c.seed * 40);
    if (d < (R.coat ? 3 : 14) && low && c.seed > 0.25) { h = Math.atan2(z, x) - c.yaw; h = Math.atan2(Math.sin(h), Math.cos(h)); h = Math.abs(h) > 1.9 ? 0 : clamp(h, -1.1, 1.1); } // prettier-ignore
    c.head += (h - c.head) * k * 0.5;
    c.tilt = 0.012 * Math.sin(R.t * (0.5 + c.seed * 0.4) + c.seed * 30);
    const l = Math.sqrt(d), f = low && !c.sits && l < 0.62 ? (0.62 - l) / (l || 1) : 0; // prettier-ignore
    c.dx += (-x * f - c.dx) * k;
    c.dz += (-z * f - c.dz) * k;
    crowdPlace(c);
  }
  // one talk at a time, and only while nobody talks to you
  if (TALK.on) return void (R.chat = null);
  if (!R.chat) {
    R.said ||= {};
    const n = T.findIndex(([x, z, near], i) => !R.said[i] && len2(x - BODY.x, z - BODY.z) < near);
    if (n >= 0) ((R.said[n] = true), (R.chat = { n, i: 0, t: 0.6 }));
  } else if ((R.chat.t -= dt) <= 0) {
    const row = T[R.chat.n][3][R.chat.i++];
    if (!row) R.chat = null;
    else (say(hearthVoice(row[0]), row[1], row[2]), (R.chat.t = Math.max(row[2], HUD.bubbles[HUD.bubbles.length - 1].t) + 0.3));
  }
}
// Corro stands in the queue every bell and lets the children go before him. His brother keeps the red door
function hearthCorro() {
  const R = BIG, food = bigFood(), fed = how => () => { how === "food" ? gearTake(food, 1) : bigCells(-3); R.corro = "ate"; bigFact("corro", "ate"); }; // prettier-ignore
  const asks = [
    ["Here. Eat it now, where I can see it", "ate", fed("food"), { need: () => !!food && !R.corro }],
    ["Three cells. Buy a place at a stove, and a bowl to go with it", "ate", fed("cells"), { need: () => (QUEST.cells || 0) >= 3 && !R.corro }],
    ["Why do you let them all go before you?", "why", null, { need: () => !R.corroWhy }],
    ["Who keeps the red door?", "door", null, { need: () => !R.corro && !R.corroDoor }],
    ["Good luck", null],
  ]; // prettier-ignore
  return {
    start: "start",
    nodes: {
      start: { say: [R.corro === "told" ? "He came. He walked right through everybody and looked into my bowl. Big idiot." : R.corro ? "I'm slow at it. I'm making it last. Go and tell him." : R.coat ? "Go before me. Everybody does." : "I haven't got anything. Look at my hands. Whoever you are, I haven't got anything."], opts: R.corro ? [["Eat", null]] : asks }, // prettier-ignore
      why: { say: ["There was a boy behind me on the first day. Then there's always a boy behind you.", "It's three days. You stop minding. That's what frightens me."], run: () => (R.corroWhy = true), opts: asks },
      door: { say: ["Dov. My brother. Twice my size, we never found out why.", "He sends me his half. I send it back and say I've eaten. He knows. So now he won't eat either."], run: () => (R.corroDoor = true), opts: asks },
      ate: { say: ["...No. No, there's a boy behind... There's nobody behind me.", "Give me a minute. Don't look.", "My brother stands at the red door. Dov. Go up to him slowly and say it just like this: Corro ate. He'll want to see it for himself."], run: () => hudTell("The doorman at the red door is Dov. Walk up to him in the coat and say: Corro ate.", 7), next: null },
    },
  }; // prettier-ignore
}
function hearthDeckReady() {
  const R = BIG, dov = () => (R.made ? bigFoe("r3") : null), at = () => { const f = dov(); return f ? [f.p.x, 1.5, f.p.z] : [0, -9, 0]; }; // prettier-ignore
  bigTalkTo("bigq1", () => !R.peace, hearthCorro, 2.3);
  bigUse(at, () => { const f = dov(); return R.corro === "ate" && f && !f.dead && !f.off && !f.awake && !R.alarm && !R.peace ? "Tell him: Corro ate" : ""; }, () => { // prettier-ignore
    const f = dov(), who = { name: "Dov", id: "dov", voice: "deep", head: () => [f.p.x, 1.9, f.p.z] }; // prettier-ignore
    R.corro = "told";
    bigFact("corro", "told");
    Object.assign(f, { seen: 0, wary: false, state: "idle", wayN: 0 });
    f.p.look_ = "you";
    say(who, "What did you say?", 1.8);
    worldAfter(2.3, () => say(who, "With a spoon? You saw it go in?", 2.6));
    worldAfter(5.4, () => (say(who, "...I'm going to stand somewhere else for a bit. I never saw anybody at this door. There's nobody at this door.", 4.6), (f.p.look_ = null), hudLine("Nobody stands at the red door")));
  }, { near: 3.4, name: () => "Doorman" }); // prettier-ignore
}

// ---------- 7. what the save keeps of all this, and the last card ----------
// (44 puts this into its own row)
const hearthSave = () => {
  const R = BIG, film = R.man === "film"; // prettier-ignore
  return { gather: R.gather === "over" ? "over" : "wait", lamp: R.lamp === "you" ? "back" : R.lamp, sang: R.sang, hlast: R.hlast, hdone: R.hlast, dark: R.dark, corro: R.corro, corroWhy: R.corroWhy, corroDoor: R.corroDoor, said: R.said, thin: R.thin, fled: R.fled, vada: R.vada === "hearth" ? "room" : R.vada, man: film ? R.manWas : R.man, hearth: R.hearth || R.taking || R.wake ? 1 : 0 }; // prettier-ignore
};
function hearthLoad(s) {
  const R = BIG, L = PLACE.L, v = bigWho("vada"); // prettier-ignore
  R.wake = R.taking = false;
  R.cleared = false;
  if (!s.hearth) {
    if (s.hlast) {
      R.dimmed = R.dimTo = fact("big.hearth") === "never" ? 0.1 : 0.24;
      if (fact("big.hearth") === "never") for (const c of L.crowd) ((c.lit = false), crowdPlace(c));
    }
    if (R.lamp === "step") HEARTH_LAMP.at = [...hearthSpot(4.0, -0.75), 0.28];
    return;
  }
  // lit long ago: they are still there, nobody goes to bed on such a day
  if (!fact("big.hearth")) (bigFact("hearth", s.faint ? "faint" : "took"), bigFact("hold", "him")); // (saved on the way there: they went on without you)
  R.wave = 60;
  L.pack.hidden = s.pack !== "man" || s.man === "with";
  L.packLamp.on = 0;
  if (s.pack !== "man") hearthCase("stand");
  if (v) (hearthPut(v, hearthSpot(2.78, -0.34), HEARTH_A), personLook(v, "you"));
  if (s.man === "stays") hearthPut(bigWho("man"), hearthSpot(2.78, 0.33), HEARTH_A);
  R.vada = "still";
}
function hearthSum(rows) {
  const f = k => fact("big." + k), put = (head, line) => { let q = rows.find(r => r[0] === head); if (!q) rows.push((q = [head, []])); q[1].push(line); }; // prettier-ignore
  if (f("hearth") === "never") put("Not safe", "The hearth. They put out their lamps to save the oil, and stood there anyway");
  if (f("hearth") === "failed") put("Not safe", "The hearth. It burned for four breaths");
  if (f("hearth") === "faint") put("Safe", "The hearth. Half of it, for one winter");
  if (["back", "step"].includes(f("lamp"))) put("Safe", "A lamp you held for somebody. It did not go out");
  if (f("corro") === "told") put("Safe", "Corro. He ate, and his brother watched him do it");
  return rows;
}

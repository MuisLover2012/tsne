// ===== the big crate: you climb in, Dag and the porter carry you down to Tamo's store, and you climb out when you choose (content/heist.js calls crateRide) =====
// All in first person, about 30 seconds. The crate is a mover of its own (and one for its lid), placed by a matrix each tick; your eyes ride with that
// matrix, so the hall seen through the one slit tilts and sways as the crate does. The two carriers walk a path ahead of and behind it on their own feet.
const CRATE = {
  place: null, body: null, lid: null, yaw: 0, pitch: 0, roll: 0, at: [0, 0, 0], open: 1.95, m: new Float32Array(16),
  home: [20.3, 0, -17.35], homeYaw: -Math.PI / 2,
  long: 0.5, wide: 0.36, high: 0.8, lift: 0.42, reach: 0.82, // half length, half width, height, how high it is carried, from its middle to a carrier
  eye: [0, 0.55, 0.17], // where your eyes are inside it (its own places: x along it, y up, z towards the slit)
}; // prettier-ignore
// the way it goes: where the rear and the front carrier stand at the start, the gate, the round stair, the store's door, and where they set it down
const bigboxWay = () => [[20.3, -16.53], [20.3, -18.17], [20.34, -18.85], [20.62, -19.2], [21.2, -19.31], [21.9, -19.32], [22.6, -19.36], [23.08, -19.3], [23.13, -18.7], ...[0.9, 1.45, 2.0, 2.6, 3.1, 3.6, 4.1].map(k => spiralPut(k, 1.14)), [24.72, -20.4], [24.74, -21.6], [24.35, -21.95], [22.83, -22.38]]; // prettier-ignore

// ---------- what it is made of ----------
function bigboxBuild() {
  const room = PLACE.rooms.find(r => r.name === "exhall"), C = CRATE, L = C.long, W = C.wide, T = 0.035; // prettier-ignore
  const body = new Mover("bigcrate", room, C.home), lid = new Mover("bigcratelid", room, C.home);
  const wood = i => [0.4, 0.29, 0.19].map(v => v * (0.78 + 0.4 * hash(i * 7.31))), dark = [0.17, 0.115, 0.075], steel = [0.22, 0.23, 0.25]; // prettier-ignore
  const box = (m, x0, y0, z0, x1, y1, z1, c, o) => m.box(x0, y0, z0, x1, y1, z1, c, { solid: false, kind: "cloth", wear: c === dark ? 0.5 : 1, ...o });
  box(body, -L, 0, -W, L, 0.05, W, wood(1));
  // the long sides, in planks; the one towards +z has the slit, 5 cm high, between its two upper planks
  const rows = [[0.05, 0.285], [0.29, 0.525], [0.575, 0.75]];
  rows.forEach(([a, b], i) => box(body, -L, a, W - T, L, b, W, wood(i + 2)));
  [[0.05, 0.285], [0.29, 0.515], [0.52, 0.75]].forEach(([a, b], i) => box(body, -L, a, -W, L, b, -W + T, wood(i + 6)));
  for (const s of [-1, 1]) {
    for (const [i, a] of [0.05, 0.285, 0.52].entries()) box(body, s > 0 ? L - T : -L, a, -W + T, s > 0 ? L : -L + T, a + 0.23, W - T, wood(i + 9 + s)); // prettier-ignore
    // steel on the corners, and two upright bars on each end to carry it by
    for (const z of [-1, 1]) {
      box(body, s * L - 0.035, 0, z * W - 0.035, s * L + 0.006 * s + (s < 0 ? 0.035 : 0), 0.75, z * W + 0.006 * z + (z < 0 ? 0.035 : 0), steel);
      const gx = s * (L + 0.05), gz = z * 0.25; // prettier-ignore
      box(body, gx - 0.016, 0.07, gz - 0.016, gx + 0.016, 0.75, gz + 0.016, [0.36, 0.3, 0.2], { kind: "cloth" });
      for (const y of [0.09, 0.7]) box(body, Math.min(s * L, gx), y, gz - 0.02, Math.max(s * L, gx), y + 0.035, gz + 0.02, steel);
    }
  }
  // the dark inside
  const t = T + 0.005;
  box(body, -L + t, 0.05, -W + t, L - t, 0.056, W - t, dark);
  for (const [a, b] of [[0.056, 0.283], [0.291, 0.515], [0.523, 0.75]]) box(body, -L + T, a, -W + T, L - T, b, -W + t, dark);
  for (const [a, b] of [[0.056, 0.283], [0.291, 0.525]]) box(body, -L + T, a, W - t, L - T, b, W - T, dark);
  box(body, -L + T, 0.578, W - t, L - T, 0.75, W - T, dark);
  for (const s of [-1, 1]) box(body, s > 0 ? L - t : -L + T, 0.056, -W + t, s > 0 ? L - T : -L + t, 0.75, W - t, dark);
  // the lid, round its own hinge (along the edge away from the slit)
  for (let i = 0; i < 3; i++) box(lid, -L, 0.012, i * ((W * 2) / 3) + 0.003, L, 0.05, (i + 1) * ((W * 2) / 3) - 0.003, wood(i + 14));
  for (let i = 0; i < 3; i++) box(lid, -L + T, 0, t + i * 0.232, L - T, 0.012, t + i * 0.232 + 0.224, dark);
  for (const x of [-0.34, 0.3]) box(lid, x, 0.05, 0, x + 0.04, 0.062, W * 2, steel);
  for (const m of [body, lid]) ((m.mat = new Float32Array(16)), PLACE.movers.push(m));
  Object.assign(C, { place: PLACE, body, lid, open: 1.95 }); // (it stands open, its lid loose)
  bigboxSet(C.home, C.homeYaw, 0, 0);
}
// stand it with the middle of its floor at `at`, turned, tipped end over end and side over side; and its lid on it
function bigboxSet(at, yaw, pitch, roll) {
  const C = CRATE, M = C.m, cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll), c = Math.cos(yaw), s = Math.sin(yaw); // prettier-ignore
  Object.assign(C, { yaw, pitch, roll });
  vcopy(C.at, at);
  const X = [c * cp, sp, s * cp], Y0 = [-c * sp, cp, -s * sp], Z0 = [-s, 0, c]; // prettier-ignore
  const Y = Y0.map((v, i) => v * cr + Z0[i] * sr), Z = Z0.map((v, i) => v * cr - Y0[i] * sr), mid = C.high / 2; // prettier-ignore
  for (let i = 0; i < 3; i++) ((M[i] = X[i]), (M[4 + i] = Y[i]), (M[8 + i] = Z[i]), (M[12 + i] = at[i] + (i === 1 ? mid : 0) - Y[i] * mid));
  M[15] = 1;
  if (!C.body) return;
  C.body.mat.set(M);
  const a = C.open, h = bigboxAt([0, 0.75, -C.wide]), L = C.lid.mat, ca = Math.cos(a), sa = Math.sin(a); // prettier-ignore
  L.set(M);
  for (let i = 0; i < 3; i++) ((L[4 + i] = Y[i] * ca - Z[i] * sa), (L[8 + i] = Z[i] * ca + Y[i] * sa), (L[12 + i] = h[i]));
  const room = (at[2] < -20.6 && PLACE.rooms.find(r => r.name === "under")) || PLACE.rooms.find(r => r.name === "exhall");
  for (const m of [C.body, C.lid]) ((m.room = room), vcopy(m.at, at));
}
// a place of the crate's own, in the world
const bigboxAt = l => [0, 1, 2].map(i => CRATE.m[i] * l[0] + CRATE.m[4 + i] * l[1] + CRATE.m[8 + i] * l[2] + CRATE.m[12 + i]);
// solid where it stands (its boxes turn with it, so what you bump into is said here); in the air it is in nobody's way
function bigboxSolid() {
  const C = CRATE, R = HEIST.ride, c = Math.abs(Math.cos(C.yaw)), s = Math.abs(Math.sin(C.yaw)), hx = c * 0.52 + s * 0.38, hz = s * 0.52 + c * 0.38; // prettier-ignore
  const on = !R || R.stage === "there" || R.stage === "in" || R.stage === "wait" || R.stage === "fetch";
  C.body.hard = on ? (C.hard ||= [{ o: new Float64Array(6), s: new Float64Array(6) }]) : [];
  if (on) C.hard[0].o.set([-hx, 0, -hz, hx, C.high, hz]);
  C.lid.hard = [];
}

// ---------- the way ----------
// the way as points 5 cm apart with its corners rounded, and the floor under it, eased over the steps
function bigboxPath() {
  const pts = bigboxWay(), P = []; // prettier-ignore
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]], n = Math.max(1, Math.round(len2(b[0] - a[0], b[1] - a[1]) / 0.05)); // prettier-ignore
    for (let j = i === 1 ? 0 : 1; j <= n; j++) P.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]);
  }
  const ease = (list, turns) => { for (let k = 0; k < turns; k++) { const was = list.map(v => [...v]); for (let i = 1; i < list.length - 1; i++) for (let j = 0; j < list[i].length; j++) list[i][j] = (was[i - 1][j] + was[i][j] * 2 + was[i + 1][j]) / 4; } }; // prettier-ignore
  ease(P, 24);
  const S = [0];
  for (let i = 1; i < P.length; i++) S.push(S[i - 1] + len2(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const G = P.map(p => [PLACE.ground(p[0], p[1])]);
  ease(G, 60);
  return { P, S, G: G.map(v => v[0]), len: S[S.length - 1] };
}
function bigboxOn(W, s) {
  const S = W.S;
  let a = 0, b = S.length - 1; // prettier-ignore
  s = clamp(s, 0, W.len);
  while (b - a > 1) {
    const m = (a + b) >> 1;
    S[m] > s ? (b = m) : (a = m);
  }
  const k = (s - S[a]) / (S[b] - S[a] || 1);
  return [lerp(W.P[a][0], W.P[b][0], k), lerp(W.P[a][1], W.P[b][1], k), lerp(W.G[a], W.G[b], k)];
}
// the two carriers' spots when the crate's middle is `s` along the way: kept far enough apart, also round the tight turns
function bigboxEnds(W, s) {
  let d = CRATE.reach, f, r; // prettier-ignore
  for (let i = 0; i < 30; i++, d += 0.025) {
    ((f = bigboxOn(W, s + d)), (r = bigboxOn(W, s - d)));
    if (len2(f[0] - r[0], f[1] - r[1]) >= 1.56) break;
  }
  // (through the gate they hold it a little to the far side of the hinge post)
  const x = (f[0] + r[0]) / 2, nudge = (f[1] + r[1]) / 2 < -18.6 ? 0.09 * clamp(1 - Math.abs(x - 22.25) / 0.75, 0, 1) : 0; // prettier-ignore
  ((f[1] -= nudge), (r[1] -= nudge));
  return [f, r];
}
// carried: lifted `up` of the way (0 on the floor), bumped by `jolt`
function bigboxCarried(R, up, jolt = 0) {
  const [f, r] = bigboxEnds(R.way, R.s), chord = len2(f[0] - r[0], f[1] - r[1]); // prettier-ignore
  const step = Math.sin((R.gone / 0.55) * Math.PI), moving = R.v > 0.05 ? 1 : 0; // prettier-ignore
  const y = (f[2] + r[2]) / 2 + (CRATE.lift + 0.6 * clamp(Math.abs(f[2] - r[2]) / 0.6, 0, 1)) * up + (Math.abs(step) * 0.022 - 0.011) * moving - jolt * 0.07;
  bigboxSet([(f[0] + r[0]) / 2, y, (f[1] + r[1]) / 2], Math.atan2(f[1] - r[1], f[0] - r[0]), Math.atan2(f[2] - r[2], chord) * up, step * 0.022 * moving + jolt * Math.sin(jolt * 17) * 0.09); // prettier-ignore
  return [f, r];
}

// ---------- the two who carry it ----------
const bigboxMan = id => PEOPLE.find(p => p.id === id);
const bigboxFit = p => !!p && !p.hidden && !p.lies && !!p.feet;
// take them off their rounds and bring them to its two ends; false: one of them can't
function bigboxCall(R) {
  const ids = ["dag", "kest"];
  if (!bigboxFit(bigboxMan("dag")) || !bigboxFit(bigboxMan("kest"))) ids[1] = "tamsin";
  if (!ids.every(id => bigboxFit(bigboxMan(id)))) return false;
  R.men = ids.map((id, i) => {
    const p = bigboxMan(id), front = i === 0, end = front ? [20.3, -18.17] : [20.3, -16.53], near = front ? [20.68, -18.5] : [20.68, -16.2]; // prettier-ignore
    // (where he was: the porter goes back to his hand truck, which waits there)
    const man = { id, p, front, was: [p.x, p.z, p.yaw], walk: [near, end] };
    if (id === "kest") R.cart = true;
    if (id === "dag" && SCENES.items.parcel) ((SCENES.items.parcel.show = false), (SCENES.items.parcel.by = null), (p.arms[1].holding = null)); // prettier-ignore
    delete SCENES.actors[id];
    // (from far off he would take a minute: you can't see out that far to the side, so he starts a few steps away)
    if (len2(p.x - end[0], p.z - end[1]) > 2.5) jobPut(id, 21.1, front ? -19.4 : -15.2, front ? 2.2 : -2.2, null, 0);
    p.stairs = false;
    jobAct(id, [["set", "leanWant", 0], ["set", "crouchWant", 0], ["set", "twistWant", 0], ["look", null], ["all", ["rest", 0, 0.5], ["rest", 1, 0.5]], ["walk", man.walk, 1.25, front ? Math.PI / 2 : -Math.PI / 2], ["wait", 999]], false);
    return man;
  });
  return true;
}
// their hands on the bars of their end, as high as each can best hold them
function bigboxGrip(R, dur) {
  for (const man of R.men) {
    const { p, front } = man, x = (front ? 1 : -1) * (CRATE.long + 0.075); // prettier-ignore
    for (const i of [0, 1]) {
      const z = (front ? 1 : -1) * (i === 0 ? 0.25 : -0.25) * (front ? 1 : 1);
      const hand = () => bigboxAt([x, clamp(p.base + 0.93 - bigboxAt([x, 0, 0])[1], 0.14, 0.68), z]);
      armTouch(p, i, o => vcopy(o, hand()), [front ? -1 : 1, 0, 0], dur, 0.85, "hold", [0, -1, 0]);
    }
  }
}
// every tick, while it is in their hands: walk each to his spot, his hands turning with the crate
function bigboxWalk(R, ends, dt) {
  R.men.forEach((man, i) => {
    const p = man.p, to = ends[i], dx = to[0] - p.x - p.ox, dz = to[1] - p.z - p.oz, d = len2(dx, dz), v = Math.min(d / Math.max(dt, 1e-3), 1.7), go = R.v > 0.04 || d > 0.05; // prettier-ignore
    p.free = { vx: go && d > 1e-4 ? (dx / d) * v : 0, vz: go && d > 1e-4 ? (dz / d) * v : 0 };
    p.path = go ? (man.path ||= [[to[0], to[1]]]) : null;
    p.v = go ? Math.min(v, 1.4) : 0;
    p.face = man.front ? CRATE.yaw + Math.PI : CRATE.yaw;
    p.stairs = true;
    for (const k of [0, 1]) vset(p.arms[k].n, Math.cos(CRATE.yaw) * (man.front ? -1 : 1), 0, Math.sin(CRATE.yaw) * (man.front ? -1 : 1));
  });
}
const bigboxBend = (R, lean, crouch) => R.men && R.men.forEach(m => ((m.p.leanWant = lean), (m.p.crouchWant = crouch)));
// back to their own work: up the stair (or from the hall), and their rounds begin again
function bigboxLeave(R, fast) {
  const men = R.men;
  R.men = null;
  if (!men) return void (R.cart = false);
  men.forEach(man => {
    const { p, id, front, was } = man;
    if (p.free) ((p.free = null), (p.path = null), (p.v = 0));
    p.leanWant = p.crouchWant = 0;
    const back = () => ((p.stairs = id === "tamsin"), id === "kest" && (R.cart = false), sceneStart(id));
    const down = p.base < -1, way = []; // prettier-ignore
    if (down) way.push(...(front ? [[22.9, -21.55], [24.0, -21.35]] : [[24.7, -21.5]]), ...STAIRUP.slice(1));
    else if (p.x > 22.3) way.push([22.9, -19.22], [21.5, -19.2]);
    p.stairs = down || p.x > 22.3 || p.base < -0.05;
    if (id === "dag") way.push([21.3, -16], [21.25, -13], [20.4, -12.15], [19.45, -12]);
    else way.push([21.3, -16.2], [was[0], was[1]]);
    jobAct(id, [["all", ["rest", 0, 0.6], ["rest", 1, 0.6]], ["wait", front ? 0.9 : 0.1], ["walk", way, fast ? 2.3 : 1.05, id === "dag" ? Math.PI / 2 : id === "kest" ? was[2] : null]], false, back);
  });
}

// ---------- your eyes ----------
// a stretch of looking through keys [time, place, yaw, pitch], in the world
const bigboxKeys = list => list.map(([t, e, yaw, pitch]) => [t, e[0], e[1], e[2], yaw, pitch, 0]);
function bigboxEye(R) {
  if (R.keys) return { eye: [1, 2, 3].map(i => bodyPoseAt(R.keys, R.t, i)), yaw: bodyPoseAt(R.keys, R.t, 4), pitch: bodyPoseAt(R.keys, R.t, 5), roll: 0 };
  // inside: everything is said in the crate's own places, and turns with it
  const M = CRATE.m, a = Math.PI / 2 + R.off[0], b = R.off[1], d = [Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)]; // prettier-ignore
  const f = [0, 1, 2].map(i => M[i] * d[0] + M[4 + i] * d[1] + M[8 + i] * d[2]), yaw = Math.atan2(f[2], f[0]), pitch = Math.asin(clamp(f[1], -1, 1)); // prettier-ignore
  const up = [M[4], M[5], M[6]], right = [-Math.sin(yaw), 0, Math.cos(yaw)], top = [-Math.cos(yaw) * Math.sin(pitch), Math.cos(pitch), -Math.sin(yaw) * Math.sin(pitch)]; // prettier-ignore
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
  return { eye: bigboxAt(CRATE.eye), yaw, pitch, roll: Math.atan2(-dot(up, right), dot(up, top)) };
}
// your own hands on the rim of the slit's side; face 1: you look into it from there, -1: you look out over it
function bigboxHands(face) {
  for (const s of [-1, 1]) {
    const x = s * face * 0.27;
    handTouch(s, { at: () => vecOf(...bigboxAt([x, 0.757, CRATE.wide - 0.018])), n: () => vecOf(CRATE.m[4], CRATE.m[5], CRATE.m[6]), along: () => vecOf(CRATE.m[8] * -face, CRATE.m[9] * -face, CRATE.m[10] * -face), form: "flat" }, 0.35); // prettier-ignore
  }
}
const bigboxHandsOff = () => [-1, 1].forEach(s => handFree(s, 0.3));

// ---------- the ride ----------
function crateRide() {
  const H = HEIST, C = CRATE; // prettier-ignore
  if (H.ride || H.rode || C.place !== PLACE || BODY.pose) return;
  if (GEAR.hand) gearPocket(true);
  const e = [...USE_CAM.eye], yaw0 = BODY.yaw, W = C.wide; // prettier-ignore
  bigboxSet(C.home, C.homeYaw, 0, 0);
  const at = (x, y, z) => bigboxAt([x, y, z]), out = C.homeYaw - Math.PI / 2, look = yaw0 + turnTo(yaw0, out), round = look + Math.PI; // prettier-ignore
  const R = (H.ride = {
    place: PLACE, stage: "in", t: 0, clock: 0, off: [0, 0], s: C.reach, v: 0, gone: 0, hidden: false, cart: false, men: null, way: bigboxPath(), said: {},
    // over to its side, hands on the rim, a leg in and the other, round on your heels, and down
    keys: bigboxKeys([[0, e, yaw0, BODY.pitch], [0.8, at(0, 1.45, W + 0.3), look, -0.85], [1.45, at(0, 1.34, W + 0.22), look, -0.95], [2.2, at(0, 1.5, 0.12), look + 0.5, -0.8], [2.85, at(0, 1.08, 0.08), look + 2.3, -0.35], [3.5, at(...C.eye), round, 0]]),
  }); // prettier-ignore
  H.rode = true;
  bodyPose([[0, ...e, yaw0, BODY.pitch, 0], [1e6, ...e, yaw0, BODY.pitch, 0]], null, true);
  R.pose = BODY.pose;
  BODY.gaze = null;
  R.setYaw = BODY.yaw;
  R.setPitch = BODY.pitch;
  R.tick = dt => bigboxTick(R, dt);
  sfx("cloth", null, 0.7);
}
const bigboxStage = (R, name) => ((R.stage = name), (R.t = 0), (R.said = {}));
// something said or done once in this stage, from the time `t` on
const bigboxOnce = (R, key, t, f) => R.t >= t && !R.said[key] && ((R.said[key] = true), f(), true);
const bigboxSay = (p, text, secs) => p && !p.hidden && say(p, text, secs);
function bigboxTick(R, dt) {
  const C = CRATE, H = HEIST; // prettier-ignore
  // (a save was loaded, or something else has your body now)
  if (R.place !== PLACE || BODY.pose !== R.pose) return bigboxOver(R);
  R.t += dt;
  R.clock += dt;
  const carried = R.stage === "talk" || R.stage === "lift" || R.stage === "carry" || R.stage === "down"; // prettier-ignore
  if (R.men && R.men.some(m => !bigboxFit(m.p))) return bigboxGiveUp(R);
  if (R.clock > 80 && R.stage !== "there" && R.stage !== "out") return bigboxGiveUp(R);
  if (H.mode === "shout" && !R.shout && R.stage !== "there" && R.stage !== "out") R.shout = true;
  if (R.shout && !R.said.run && bigboxFlee(R)) return;
  const stages = {
    in() {
      bigboxOnce(R, "hands", 0.5, () => bigboxHands(1));
      bigboxOnce(R, "step", 1.7, () => sfx("step", at(), 0.8));
      bigboxOnce(R, "free", 2.1, bigboxHandsOff);
      bigboxOnce(R, "step2", 2.45, () => sfx("step", at(), 0.7));
      bigboxOnce(R, "down", 2.8, () => sfx("cloth", null, 0.8));
      C.open = 1.95 * (1 - smooth(clamp((R.t - 3.5) / 0.75, 0, 1)));
      R.hidden = R.t > 2;
      bigboxSet(C.home, C.homeYaw, 0, 0);
      if (R.t >= 4.3) (sfx("crate", at(), 1), (R.keys = null), bigboxStage(R, "wait"));
    },
    wait() {
      if (R.t < 1.8) return;
      if (bigboxCall(R)) bigboxStage(R, "fetch");
      else bigboxGiveUp(R);
    },
    fetch() {
      const there = R.men.every(m => len2(m.p.x - m.walk[1][0], m.p.z - m.walk[1][1]) < 0.12 && !personBusy(m.p));
      if (there) return bigboxStage(R, "talk");
      if (R.t > 11) bigboxGiveUp(R);
    },
    talk() {
      const [a, b] = R.men;
      bigboxOnce(R, "a", 0.1, () => bigboxSay(a.p, "This one goes down. What is in it?", 2.4));
      bigboxOnce(R, "b", 2.2, () => bigboxSay(b.p, "Something heavy. Lift.", 1.8));
      bigboxOnce(R, "bend", 2.6, () => bigboxBend(R, 0.32, 0.42));
      bigboxOnce(R, "grip", 2.8, () => bigboxGrip(R, 0.7));
      if (R.t >= 3.7) (bigboxStage(R, "lift"), sfx("rattle", at(), 0.7), sfx("crate", at(), 0.5));
    },
    lift() {
      const up = smooth(clamp(R.t / 1.6, 0, 1));
      bigboxOnce(R, "up", 0.25, () => bigboxBend(R, 0.04, 0));
      bigboxWalk(R, bigboxCarried(R, up), dt);
      if (R.t >= 1.7) bigboxStage(R, "carry");
    },
    carry() {
      const W = R.way, end = W.len - C.reach, [f, r] = bigboxEnds(W, R.s), steep = Math.abs(f[2] - r[2]) > 0.2; // prettier-ignore
      const want = Math.min(steep ? 0.95 : 1.25, 0.25 + Math.sqrt(Math.max(0, end - R.s)) * 0.9);
      R.v += clamp(want - R.v, -1.5 * dt, 0.8 * dt);
      R.s = Math.min(end, R.s + R.v * dt);
      R.gone += R.v * dt;
      if (R.s > end * 0.52) bigboxOnce(R, "bump", 0, () => ((R.bump = R.clock), sfx("thud", at(), 1), sfx("rattle", at(), 0.8)));
      const j = R.bump ? Math.max(0, 1 - (R.clock - R.bump) / 0.55) : 0;
      bigboxWalk(R, bigboxCarried(R, 1, j * j), dt);
      if (R.bump && R.clock - R.bump > 0.2 && !R.said.care) ((R.said.care = true), bigboxSay(R.men[0].p, "Careful!", 1.3));
      if (R.bump && R.clock - R.bump > 1.5 && !R.said.care2) ((R.said.care2 = true), bigboxSay(R.men[1].p, "You be careful.", 1.6));
      if (C.at[0] > 20.8 && !R.said.rail && H.mode !== "away") ((R.said.rail = true), heistTell("Mind my rail.", 2));
      if ((R.creak = (R.creak || 0) + dt) > 1.7) ((R.creak = 0), sfx("crate", at(), 0.22));
      if (R.s >= end - 0.005) ((R.v = 0), bigboxStage(R, "down"));
    },
    down() {
      const up = 1 - smooth(clamp((R.t - 0.25) / 1.3, 0, 1));
      bigboxOnce(R, "bend", 0.2, () => bigboxBend(R, 0.32, 0.42));
      bigboxWalk(R, bigboxCarried(R, up), dt);
      bigboxOnce(R, "thud", 1.55, () => (sfx("thud", at(), 0.9), sfx("crate", at(), 0.8)));
      bigboxOnce(R, "up", 2.0, () => (bigboxBend(R, 0, 0), R.men.forEach(m => [0, 1].forEach(i => armRest(m.p, i, 0.6)))));
      bigboxOnce(R, "say", 2.3, () => bigboxSay(R.men[0].p, "Right. Up again.", 1.8));
      if (R.t >= 2.9) (bigboxLeave(R, R.shout), bigboxStage(R, "there"));
    },
    there() {
      if (R.t > 1.2 && !R.pose.up) R.pose.up = () => bigboxClimbOut(R);
    },
    out() {
      const k = (R.t - 0.15) / 0.8;
      C.open = 1.95 * smooth(clamp(k, 0, 1));
      bigboxOnce(R, "lid", 0.15, () => sfx("crate", at(), 0.8));
      bigboxOnce(R, "hands", 1.3, () => bigboxHands(-1)); // (once you are up: from below they would only be in your face)
      bigboxOnce(R, "free", 2.25, bigboxHandsOff);
      bigboxOnce(R, "step", 2.3, () => sfx("step", at(), 0.7));
      bigboxOnce(R, "step2", 2.9, () => sfx("step", at(), 0.6));
      R.hidden = R.t < 2.4;
      bigboxSet(C.at, C.yaw, 0, 0);
      if (R.t >= 3.1) {
        const e = R.end;
        bigboxOver(R);
        bodyPlace(e.x, e.z, e.yaw, e.y);
        BODY.low = BODY.see.low = 1; // (and you stay down until you move, or take it over with your own key)
        CRATE.duck = true;
        BODY.pitch = -0.1;
      }
    },
  };
  const at = () => bigboxAt([0, 0.4, 0]);
  stages[R.stage]();
  if (HEIST.ride !== R) return;
  // you are where the crate is: for your ears, and for who asks where you are
  const q = C.at;
  if (R.stage !== "in" || R.t > 2) ((BODY.x = q[0]), (BODY.y = q[1]), (BODY.z = q[2]), vset(BODY.old, q[0], q[1], q[2]));
  // the gate opens for them
  if (H.gate) {
    const want = (R.men || []).some(m => len2(m.p.x - 22.3, m.p.z + 19.2) < 1.25 && m.p.base > -0.6) || (R.stage === "carry" && len2(q[0] - 22.3, q[2] + 19.2) < 1.7 && q[1] > -0.2); // prettier-ignore
    if (!!H.gate.want !== want) doorSet(H.gate, want);
  }
}
// the alarm while you are inside: they put it down where it can stand, and run
function bigboxFlee(R) {
  if (R.stage === "there" || R.stage === "out" || R.stage === "in") return false;
  if (R.stage === "carry" || R.stage === "lift") {
    const [f, r] = bigboxEnds(R.way, R.s), q = CRATE.at; // prettier-ignore
    if (Math.abs(f[2] - r[2]) > 0.02 || (q[0] > 21.2 && q[0] < 23.6 && q[2] > -20.4)) return false; // (not on the stair, nor in the gate)
    R.v = 0;
    bigboxSet([q[0], (f[2] + r[2]) / 2, q[2]], CRATE.yaw, 0, 0);
    sfx("thud", q, 1);
  }
  bigboxSay(R.men && R.men[0].p, "Guards! Leave it!", 1.6);
  bigboxLeave(R, true);
  bigboxStage(R, "there");
  return true;
}
// where you can step to out of it: beside the slit, else past one of its ends
function bigboxBeside() {
  const C = CRATE;
  for (const [x, z] of [[0, C.wide + 0.4], [C.long + 0.42, 0], [-C.long - 0.42, 0], [0, -C.wide - 0.4]]) {
    const q = bigboxAt([x, 0, z]), y = PLACE.ground(q[0], q[2]); // prettier-ignore
    if (Math.abs(y - C.at[1]) < 0.1 && !solidNear(q[0], q[2], 0.4).some(s => s[4] > y + 0.3 && s[1] < y + 1.2 && len2(q[0] - clamp(q[0], s[0], s[3]), q[2] - clamp(q[2], s[2], s[5])) < 0.24)) return { x, z, to: [q[0], y, q[2]] }; // prettier-ignore
  }
  return { x: 0, z: C.wide + 0.4, to: [C.at[0], C.at[1], C.at[2]] };
}
// the lid up, you stand, a leg over and the other, and you duck down beside it
function bigboxClimbOut(R) {
  if (R.stage !== "there") return;
  const C = CRATE, from = bigboxEye(R), side = bigboxBeside(), y = side.to[1]; // prettier-ignore
  R.pose.up = null;
  R.side = side;
  const yaw = from.yaw + turnTo(from.yaw, y < -1 ? Math.atan2(-22.4 - side.to[2], 27 - side.to[0]) : Math.atan2(side.to[2] - C.at[2], side.to[0] - C.at[0])), mid = bigboxAt([side.x * 0.45, 1.45, side.z * 0.35]); // prettier-ignore
  R.end = { x: side.to[0], y, z: side.to[2], yaw };
  R.keys = bigboxKeys([[0, from.eye, from.yaw, from.pitch], [0.7, from.eye, from.yaw, from.pitch], [1.55, bigboxAt([0, 1.25, 0.05]), from.yaw, -0.9], [2.25, mid, from.yaw + (yaw - from.yaw) * 0.25, -0.9], [3.1, [side.to[0], y + WALK.eyeLow, side.to[2]], yaw, -0.1]]);
  bigboxStage(R, "out");
  hudAsk(null);
}
// something went wrong: the crate stands (where it was going, or back where it was), and you are put out next to it
function bigboxGiveUp(R) {
  const C = CRATE, on = R.way && R.s > R.way.len / 2; // prettier-ignore
  R.v = 0;
  if (on) {
    const [f, r] = bigboxEnds(R.way, R.way.len - C.reach);
    bigboxSet([(f[0] + r[0]) / 2, UNDER.y, (f[1] + r[1]) / 2], Math.atan2(f[1] - r[1], f[0] - r[0]), 0, 0);
  } else bigboxSet(C.home, C.homeYaw, 0, 0);
  bigboxLeave(R, false);
  bigboxHandsOff();
  R.keys = null;
  R.clock = 0;
  bigboxStage(R, "there");
  bigboxClimbOut(R);
}
function bigboxOver(R) {
  if (HEIST.ride !== R) return;
  if (R.place === PLACE) bigboxLeave(R, false);
  bigboxHandsOff();
  if (R.place === PLACE && HEIST.gate) doorSet(HEIST.gate, false);
  // (the porter's truck stays put until he is back at it: the ride is kept for that)
  HEIST.carting = R.cart ? R : null;
  HEIST.ride = null;
}

// ---------- hung into the game ----------
const bigboxIn = () => (HEIST.ride && HEIST.ride.place === PLACE ? HEIST.ride : null);
addEventListener("load", () => {
  const input0 = inputRead, open0 = heistOpen, cam0 = bodyCam, hands0 = handsPlace, self0 = selfPlace, hid0 = bodyHidden, tick0 = sceneTick, cart0 = exCart; // prettier-ignore
  heistOpen = () => (open0(), (HEIST.carting = null), (CRATE.duck = false), bigboxBuild());
  inputRead = () => {
    input0();
    if (!CRATE.duck) return;
    if (INPUT.f || INPUT.s || KEYS.KeyC || PLAYWITH.low || CRATE.place !== PLACE) CRATE.duck = false;
    else INPUT.low = true;
  };
  sceneTick = dt => (tick0(dt), CRATE.place === PLACE && bigboxSolid());
  exCart = dt => {
    const R = HEIST.ride || HEIST.carting;
    if (!(R && R.cart && R.place === PLACE)) return cart0(dt);
  };
  bodyHidden = (x, z) => !!(bigboxIn() && bigboxIn().hidden) || hid0(x, z);
  bodyCam = t => {
    const C = cam0(t), R = bigboxIn(); // prettier-ignore
    if (!R || BODY.pose !== R.pose) return C;
    // what you turn your head by stays yours, within what a crate lets you
    R.off[0] = clamp(R.off[0] + turnTo(R.setYaw, BODY.yaw), -0.45, 0.45);
    R.off[1] = clamp(R.off[1] + BODY.pitch - R.setPitch, -0.2, 0.2);
    if (R.keys) R.off[0] = R.off[1] = 0;
    const e = bigboxEye(R);
    vcopy(C.eye, e.eye);
    vcopy(BODY.see.eye, e.eye);
    C.yaw = BODY.yaw = R.setYaw = e.yaw;
    C.pitch = BODY.pitch = R.setPitch = e.pitch;
    C.roll = e.roll;
    return C;
  };
  // inside, your hands are in your lap and nobody sees the rest of you
  handsPlace = cam => {
    hands0(cam);
    const R = bigboxIn();
    if (!R) return;
    for (const s of [-1, 1]) {
      const h = HANDS.arms[s];
      if (h && !h.goal) for (const m of h.list) m.hidden = true;
    }
    hudAsk(R.pose.up ? { say: () => "Climb out", at: BODY_AHEAD } : null);
  };
  selfPlace = cam => {
    self0(cam);
    if (bigboxIn() && SELF.all) for (const m of SELF.all) m.hidden = true;
  };
});

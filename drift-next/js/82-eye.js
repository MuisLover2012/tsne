// ===== what happens in the Long Look, the ship whose lamp still turns (Eye). The place: content/grand/eye.js. Facts: GRAND-NOTES.md, "Eye" =====
// The beam is one real lamp (`beam`, 06): it stands in the middle of the lamp room and turns; its shadows are made every frame, so what hides you is what you see.
//   eyeTurn   which way it looks, how fast: slow where you are, fast over what is shut (her clock was made so)
//   eyeLit    does it reach a point: the same shape and the same things in its way as in the picture
//   mirrors   one that stands in it throws a second beam (L.back) from the place where the lamp seems to stand behind the glass
//   in it     half a second and it hurts; before that you hear it and see yourself smoke. In a shadow you are safe, also low behind a box
// The way through: a blade of it (the throat), shadows and a pushed screen (the long hall), the mirror, frost and two soft bolts (the frozen hall), doors that open to
// warmth and a light to keep pace with (the walk), a light that follows you and three mirrors to give it back (the lamp), then the lens, both ways
const EYEX = {}; // how things stand; made new by eyeReady
const EYE_WIDE = [0.088, 0.256], // half as wide as it is long, half as high as it is long, a metre on: what the beam covers
  EYE_DOWN = -0.222; // how far it looks down
const EYE_HALLS = ["throat", "camp", "hall", "store", "cold"], EYE_WALKS = ["turn", "walk"];
const eyeRoomIs = (x = BODY.x, z = BODY.z) => (roomAt(x, 1, z) || {}).name || "";
const eyeFact = (k, v = true) => factSet("eye." + k, v);
const eyeWho = id => (EYEX.all ||= PEOPLE.filter(p => p.feet)).find(p => p.id === id);
const eyeToll = key => typeof tollSay === "function" && tollSay(key);
// in so many seconds of the game
const eyeLater = (secs, fn) => (EYEX.later ||= []).push([secs, fn]);
const eyeOff = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));

// ---------- the beam ----------
const EYE_LENS = new Float32Array(16), EYE_VIEW = new Float32Array(16);
// put lamp l at `at`, looking along yaw and pitch, tx and ty its half width and half height a metre on, not before `near`
function eyeAim(l, at, yaw, pitch, tx, ty, near) {
  const q = (l.q ||= { f: v3(), r: v3(), u: v3(), b: v3() }), cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), far = l.reach, k = 1 / (near - far); // prettier-ignore
  vset(q.f, cy * cp, sp, sy * cp), vset(q.r, -sy, 0, cy), vset(q.u, -cy * sp, cp, -sy * sp), vset(q.b, -q.f[0], -q.f[1], -q.f[2]);
  for (let i = 0; i < 3; i++) ((l.at[i] = at[i]), (l.dir[i] = q.f[i]));
  Object.assign(l, { tx, ty, nearest: near, yaw, pitch, wide: Math.max(tx, ty) });
  EYE_LENS.fill(0);
  EYE_LENS[0] = 1 / tx;
  EYE_LENS[5] = 1 / ty;
  EYE_LENS[10] = (far + near) * k;
  EYE_LENS[11] = -1;
  EYE_LENS[14] = 2 * far * near * k;
  if (!l.mat || l.mat.length !== 16) l.mat = new Float32Array(16);
  matMul(EYE_LENS, matView(l.at, q.r, q.u, q.b, EYE_VIEW), l.mat);
  if (l.was) l.was.set(l.at); // (it reaches everywhere at any time: nobody has to ask anew who is near it)
  l.stale = l.liveStale = l.on > 0.01;
}
// does it touch the ball b (x, y, z, r)
function eyeBall(l, b) {
  const q = l.q;
  if (!q) return true;
  const x = b[0] - l.at[0], y = b[1] - l.at[1], z = b[2] - l.at[2], d = x * q.f[0] + y * q.f[1] + z * q.f[2], r = b[3] * 1.15; // prettier-ignore
  return d > l.nearest - r && Math.abs(x * q.r[0] + z * q.r[2]) < l.tx * d + r && Math.abs(x * q.u[0] + y * q.u[1] + z * q.u[2]) < l.ty * d + r;
}
// only the parts of the ship that the beam touches go into its shadow map
const EYE_B4 = new Float64Array(4);
function eyeChunks(l) {
  if (!l.chunks) return;
  if (l.chunks !== l.mine) ((l.every = l.chunks.filter(c => !c.eyeIsFar && c.lo[0] < 200)), (l.chunks = l.mine = []));
  l.mine.length = 0;
  for (const c of l.every) {
    for (let i = 0; i < 3; i++) EYE_B4[i] = (c.lo[i] + c.hi[i]) / 2;
    EYE_B4[3] = Math.hypot(c.hi[0] - c.lo[0], c.hi[1] - c.lo[1], c.hi[2] - c.lo[2]) / 2 / 1.15;
    if (eyeBall(l, EYE_B4)) l.mine.push(c);
  }
}
// where in the light the point is: 0 its middle, 1 its edge, 9 behind it
function eyeIn(l, x, y, z) {
  const q = l.q;
  if (!q || l.on < 0.2) return 9;
  x -= l.at[0], y -= l.at[1], z -= l.at[2]; // prettier-ignore
  const d = x * q.f[0] + y * q.f[1] + z * q.f[2];
  if (d < l.nearest) return 9;
  return Math.max(Math.abs(x * q.r[0] + z * q.r[2]) / (l.tx * d), Math.abs(x * q.u[0] + y * q.u[1] + z * q.u[2]) / (l.ty * d));
}
// things that move and stand in its way: screens, mirrors, heat doors. `but`: not this one
const EYE_O = v3(), EYE_D = v3(), EYE_H = v3();
function eyeShaded(o, d, max, but) {
  for (const m of EYEX.shades) {
    if (m === but || m.hidden) continue;
    const s = m.shade;
    let a = 0, b = max; // prettier-ignore
    for (let i = 0; i < 3 && a < b; i++) {
      const v = Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i], p = (s[i] + m.at[i] - o[i]) / v, q = (s[i + 3] + m.at[i] - o[i]) / v; // prettier-ignore
      a = Math.max(a, Math.min(p, q)), b = Math.min(b, Math.max(p, q)); // prettier-ignore
    }
    if (a < b) return true;
  }
  for (const M of EYEX.mirrors) {
    if (M === but || M.gone) continue;
    const n = M.n, k = d[0] * n[0] + d[1] * n[1] + d[2] * n[2]; // prettier-ignore
    if (Math.abs(k) < 1e-4) continue;
    const t = ((M.at[0] - o[0]) * n[0] + (M.at[1] - o[1]) * n[1] + (M.at[2] - o[2]) * n[2]) / k;
    if (t < 0.05 || t > max) continue;
    const y = o[1] + d[1] * t - M.at[1], x = o[0] + d[0] * t - M.at[0], z = o[2] + d[2] * t - M.at[2]; // prettier-ignore
    if (Math.abs(y) < M.h / 2 && Math.hypot(x, z) < M.w / 2) return true;
  }
  return false;
}
// is the point lit by lamp l
function eyeLitBy(l, x, y, z, but) {
  if (eyeIn(l, x, y, z) > 0.94) return false;
  vset(EYE_D, x - l.at[0], y - l.at[1], z - l.at[2]);
  const d = vunit3(EYE_D), n = l.nearest * 1.01; // prettier-ignore
  for (let i = 0; i < 3; i++) EYE_O[i] = l.at[i] + EYE_D[i] * n;
  return stillRay(EYE_O, EYE_D, d - n) > d - n - 0.1 && !eyeShaded(EYE_O, EYE_D, d - n - 0.02, but || l.from);
}
function vunit3(v) {
  const d = len3(v[0], v[1], v[2]) || 1;
  ((v[0] /= d), (v[1] /= d), (v[2] /= d));
  return d;
}
const eyeLit = (x, y, z) => eyeLitBy(PLACE.L.beam, x, y, z) || (PLACE.L.back.on > 0.3 && eyeLitBy(PLACE.L.back, x, y, z));

// how fast it turns now (radians a second), by where it looks and where you are
function eyeRate(a) {
  const R = EYEX, here = R.where, west = Math.abs(eyeOff(a, Math.PI)), north = eyeOff(a, -Math.PI / 2); // prettier-ignore
  if (EYE_HALLS.includes(here)) return west < 0.62 ? 0.165 : 0.66;
  if (EYE_WALKS.includes(here)) return north > -0.72 && north < 0.5 ? (1.62 * Math.cos(clamp(north, -0.7, 0.7)) ** 2) / 29 : 0.7;
  return 0.4;
}
function eyeTurn(dt) {
  const R = EYEX, L = PLACE.L, l = L.beam; // prettier-ignore
  if (R.boss === "on") keeperTurn(dt);
  else if (!R.held) {
    const want = R.dark ? 0 : eyeRate(R.yaw) * (R.pace ?? 1);
    R.rate += clamp(want - R.rate, -1.5 * dt, 0.9 * dt);
    R.yaw = eyeOff(R.yaw + R.rate * dt, 0);
    R.pitch += (EYE_DOWN - R.pitch) * Math.min(1, dt * 2);
    R.tx += (EYE_WIDE[0] - R.tx) * Math.min(1, dt * 2);
    R.ty += (EYE_WIDE[1] - R.ty) * Math.min(1, dt * 2);
  }
  // in the lamp room itself the light begins at the glass; seen from the halls, at the port (so that far shadows are sharp)
  l.on = R.view ? 0 : R.lit * (R.gate ?? 1);
  l.thick = R.where === "lamp" ? 0.011 : 0.022; // (the air in there is hers: she has burnt the dust out of it)
  eyeAim(l, EYEC, R.yaw, R.pitch, R.tx, R.ty, R.where === "lamp" || R.where === "den" ? 2.7 : 11.6);
  eyeChunks(l);
  const c = Math.cos(R.yaw), s = Math.sin(R.yaw), m = (L.head.mat ||= new Float32Array(16)); // prettier-ignore
  m[0] = c, m[2] = s, m[5] = 1, m[8] = -s, m[10] = c, m[12] = EYEC[0], m[13] = EYEC[1], m[14] = EYEC[2], m[15] = 1; // prettier-ignore
  eyeMirrors(dt);
  eyeBounce(dt);
}
// ---------- mirrors ----------
// the way a mirror at `at` must look to throw the lamp's light to `to`
function eyeNormal(at, to) {
  const a = v3(), b = v3(); // prettier-ignore
  for (let i = 0; i < 3; i++) ((a[i] = at[i] - EYEC[i]), (b[i] = to[i] - at[i]));
  vunit3(a), vunit3(b);
  for (let i = 0; i < 3; i++) b[i] -= a[i];
  vunit3(b);
  return b;
}
function eyeMirrorPut(M) {
  const n = M.n, m = (M.glass.mat ||= new Float32Array(16)), k = Math.hypot(n[0], n[2]) || 1, z = [-n[2] / k, 0, n[0] / k], y = [z[1] * n[2] - z[2] * n[1], z[2] * n[0] - z[0] * n[2], z[0] * n[1] - z[1] * n[0]]; // prettier-ignore
  for (let i = 0; i < 3; i++) ((m[i] = n[i]), (m[4 + i] = y[i]), (m[8 + i] = z[i]), (m[12 + i] = M.at[i]));
  m[15] = 1;
}
function eyeMirrors(dt) {
  const R = EYEX, l = PLACE.L.beam, b = PLACE.L.back; // prettier-ignore
  let best = null, on = 0; // prettier-ignore
  for (const M of R.mirrors) {
    if (M.gone) continue;
    if (M.k < 1) {
      M.k = Math.min(1, M.k + dt / 1.1);
      const k = smooth(M.k);
      for (let i = 0; i < 3; i++) M.n[i] = lerp(M.n0[i], M.n1[i], k);
      vunit3(M.n);
      eyeMirrorPut(M);
    }
    const q = eyeIn(l, ...M.at);
    M.on = 0;
    if (q > 1.35) { M.clear = undefined; continue; } // prettier-ignore
    if (M.clear === undefined || M === R.pushedBy) {
      vset(EYE_D, M.at[0] - EYEC[0], M.at[1] - EYEC[1], M.at[2] - EYEC[2]);
      const d = vunit3(EYE_D);
      for (let i = 0; i < 3; i++) EYE_O[i] = EYEC[i] + EYE_D[i] * l.nearest * 1.01;
      M.clear = stillRay(EYE_O, EYE_D, d - l.nearest * 1.01 - 0.3) > d - l.nearest * 1.01 - 0.35 && !eyeShaded(EYE_O, EYE_D, d - l.nearest - 0.4, M);
    }
    if (!M.clear || M.n[0] * (EYEC[0] - M.at[0]) + M.n[1] * (EYEC[1] - M.at[1]) + M.n[2] * (EYEC[2] - M.at[2]) < 0) continue;
    M.on = clamp((1.35 - q) / 0.6, 0, 1) * l.on;
    if (M.on > on) ((on = M.on), (best = M));
  }
  b.on = EYEX.view ? 0 : on * 0.96;
  b.from = best;
  if (!best) return;
  const M = best, n = M.n, k = 2 * ((EYEC[0] - M.at[0]) * n[0] + (EYEC[1] - M.at[1]) * n[1] + (EYEC[2] - M.at[2]) * n[2]); // prettier-ignore
  for (let i = 0; i < 3; i++) EYE_H[i] = EYEC[i] - k * n[i];
  const x = M.at[0] - EYE_H[0], y = M.at[1] - EYE_H[1], z = M.at[2] - EYE_H[2], d = len3(x, y, z), c = Math.abs(x * n[0] + y * n[1] + z * n[2]) / d; // prettier-ignore
  eyeAim(b, EYE_H, Math.atan2(z, x), Math.asin(y / d), (M.w * 0.5 * Math.max(c, 0.3)) / d, (M.h * 0.5) / d, d + M.w * 0.5 * Math.sqrt(1 - c * c) + 0.08);
  eyeChunks(b);
}
// turn mirror M to its next place
function eyeMirrorTurn(M, i = (M.i + 1) % M.to.length) {
  M.i = i;
  M.n0 = [...M.n];
  M.n1 = eyeNormal(M.at, val(M.to[i].at));
  M.k = 0;
  sfx("eyeWheel", M.at, 1);
}

// ---------- the light that comes back off what it hits ----------
function eyeBounce(dt) {
  const R = EYEX, L = PLACE.L; // prettier-ignore
  for (const k in L.bounce) L.bounce[k].want = 0;
  for (const l of [L.beam, L.back]) {
    if (l.on < 0.02) continue;
    const q = l.q, n = l.nearest * 1.02; // prettier-ignore
    for (let i = 0; i < 3; i++) EYE_O[i] = l.at[i] + q.f[i] * n;
    const d = stillRay(EYE_O, q.f, 80), k = Math.max(0, d - 1.4), x = EYE_O[0] + q.f[0] * k, y = EYE_O[1] + q.f[1] * k, z = EYE_O[2] + q.f[2] * k; // prettier-ignore
    const r = roomAt(x, clamp(y, 0, 5), z), b = r && L.bounce[r.name]; // prettier-ignore
    if (!b || b.want > l.on) continue;
    b.want = l.on;
    if (b.on < 0.05 || l === L.back) vset(b.at, x, clamp(y, 1.2, 6), z);
    else { const w = Math.min(1, dt * 14); (b.at[0] += (x - b.at[0]) * w), (b.at[1] += (clamp(y, 1.2, 6) - b.at[1]) * w), (b.at[2] += (z - b.at[2]) * w); } // prettier-ignore
  }
  for (const k in L.bounce) {
    const b = L.bounce[k];
    b.on += (b.want - b.on) * Math.min(1, dt * (b.want > b.on ? 16 : 9));
    if (b.on < 0.004) b.on = 0;
    if (b.was) b.was.set(b.at);
  }
}
// the beam gives no light to "how dark is it here" (23) through walls: what counts of it is whether it finds you
const EYE_WAS = { stealthTick };
stealthTick = function (dt, mine) {
  EYE_WAS.stealthTick(dt, mine);
  if (!PLACE || PLACE.id !== "eye" || !EYEX.mirrors) return;
  SNEAK.light = EYEX.inIt > 0.2 ? 1 : Math.min(SNEAK.light, EYEX.where === "camp" || EYEX.where === "den" ? 0.7 : 0.4);
};

// ---------- what it does to you, and to them ----------
Object.assign(SFX, {
  // it comes: air that begins to boil, a thin whistle in it
  eyeNear: k => (k.nz(1.5, 500, 2600, 0.16, "bandpass", 1.6, 0, 1.1), k.tone("sine", 1900, 2350, 1.4, 0.018, 0, 1.0)),
  eyeOn: k => (k.nz(1.0, 2400, 1500, 0.24, "bandpass", 0.8, 0, 0.06), k.nz(0.9, 220, 150, 0.4, "lowpass", 0.8, 0, 0.08), k.tone("sawtooth", 98, 92, 0.9, 0.05, 0, 0.1, 400)),
  eyeSizzle: k => { k.nz(0.5, 4200, 5200, 0.2, "highpass", 0.8, 0, 0.02); for (let i = 0; i < 5; i++) k.nz(0.03, 3000, 1800, 0.2, "bandpass", 3, 0.05 + i * 0.08); }, // prettier-ignore
  eyeWheel: k => { for (let i = 0; i < 6; i++) (k.nz(0.05, 1300, 700, 0.2, "bandpass", 3, i * 0.17), k.tone("square", 180, 120, 0.05, 0.05, i * 0.17, 0.004, 900)); }, // prettier-ignore
  eyeGear: k => (k.nz(0.12, 420, 180, 0.4, "lowpass", 1), k.tone("triangle", 74, 58, 0.32, 0.35), k.nz(0.06, 1900, 1200, 0.08, "bandpass", 4, 0.05)),
  eyeSteam: k => (k.nz(2.4, 1800, 900, 0.3, "bandpass", 0.6, 0, 0.3), k.nz(2.0, 5200, 3000, 0.12, "highpass", 0.7, 0.05, 0.4)),
  eyeMelt: k => (k.nz(1.2, 900, 300, 0.2, "bandpass", 1.2, 0, 0.2), k.tone("sine", 300, 70, 1.1, 0.12, 0, 0.1)),
  eyeSlat: k => { for (let i = 0; i < 4; i++) (k.tone("triangle", 520 - i * 40, 300, 0.12, 0.1, i * 0.06), k.nz(0.07, 2200, 900, 0.14, "bandpass", 3, i * 0.06)); }, // prettier-ignore
  eyeGrind: k => (k.nz(1.8, 160, 90, 0.6, "lowpass", 1.4, 0, 0.3), k.tone("sawtooth", 52, 31, 1.8, 0.2, 0, 0.2, 260), k.nz(1.4, 2600, 1800, 0.06, "bandpass", 6, 0.2, 0.4)),
  eyeClick: k => (k.nz(0.03, 3600, 2200, 0.3, "bandpass", 3), k.tone("square", 900, 700, 0.03, 0.06, 0, 0.002, 2400), k.nz(0.03, 2400, 1700, 0.24, "bandpass", 3, 0.11)),
  eyeCrack: k => { for (let i = 0; i < 7; i++) (k.tone("sine", 2600 + i * 530, 2300 + i * 500, 0.5 - i * 0.04, 0.09, i * 0.03 * (i % 3)), k.nz(0.05, 5200, 3000, 0.4, "highpass", 1, i * 0.045)); }, // prettier-ignore
  eyeArm: k => (k.nz(0.5, 260, 700, 0.3, "bandpass", 1.4, 0, 0.3), k.tone("sawtooth", 60, 128, 0.55, 0.14, 0, 0.3, 500)),
  eyeKeeper: k => { for (let i = 0; i < 3; i++) k.tone("triangle", 392 * (1 + i * 0.26), 370 * (1 + i * 0.26), 0.22, 0.1, i * 0.13, 0.02, 1500); }, // prettier-ignore
});
const EYE_AT = [0.3, 0.92, 1.5];
function eyeBurn(dt) {
  const R = EYEX, L = PLACE.L, b = BODY, tall = lerp(1, 0.62, b.low); // prettier-ignore
  let n = 0;
  if (R.lit > 0.2 && (L.beam.on > 0.2 || L.back.on > 0.2)) for (const y of EYE_AT) if (eyeLit(b.x, b.y + y * tall, b.z)) n++;
  R.inIt = n / 3;
  const safe = stageHolds() || FIGHT.down || R.over || R.view;
  if (n && !R.litYou) (sfx("eyeOn", null, 0.5 + n * 0.16), (R.litYou = true), (R.litN = (R.litN || 0) + 1));
  if (!n) R.litYou = false;
  R.heat = n && !safe ? Math.min(1.2, R.heat + dt * (0.45 + 0.55 * R.inIt) * (R.goggles ? 0.9 : 1)) : Math.max(0, R.heat - dt * 1.3);
  if (n && !safe && R.heat > 0.16 && (R.smoke = (R.smoke || 0) - dt) <= 0) { // (you smoke: the warning)
    R.smoke = 0.24;
    sfx("eyeSizzle", null, 0.5);
    fxSparks([b.x + 0.3 * Math.cos(b.yaw), b.y + 0.9, b.z + 0.3 * Math.sin(b.yaw)], [0, 1, 0], 3);
  }
  if (R.heat > 0.62 && !safe) {
    R.heat = 0.1;
    if (fightHurt(n > 2 ? 0.95 : 0.6, EYEC)) (sfx("eyeSizzle", null, 1), hudTell(R.litN < 3 ? "It burns. Get something between you and it: a box, a screen, a pillar. Low is enough." : "It burns.", 3));
  }
  // you hear it before it is there
  const l = L.beam, to = Math.atan2(b.z - EYEC[2], b.x - EYEC[0]), off = eyeOff(to, R.yaw) - l.tx, eta = R.rate > 0.02 ? off / R.rate : 99; // prettier-ignore
  R.eta = eta;
  if (R.boss !== "on" && l.on > 0.5 && eta > 0 && eta < 1.9 && !R.warned && !["gears", "den", "camp", "store"].includes(R.where)) ((R.warned = true), sfx("eyeNear", null, R.where === "cold" ? 0.35 : 0.9));
  if (eta < 0 || eta > 3) R.warned = false;
}
// they: everybody in the hall sees you in it, and nobody sees anything for a while after it has gone over them
function eyeSees(dt) {
  const R = EYEX, back = PLACE.L.back; // prettier-ignore
  for (const f of FOES.list) {
    if (f.dead || f.off || f.K.fly || f.state === "held") continue;
    const by = back.on > 0.3 && eyeLitBy(back, f.p.x, 1.2, f.p.z), lit = by || eyeLitBy(PLACE.L.beam, f.p.x, 1.45, f.p.z); // prettier-ignore
    f.dazed = Math.max(0, (f.dazed || 0) - dt);
    const over = Math.abs(eyeOff(Math.atan2(f.p.z - EYEC[2], f.p.x - EYEC[0]), R.yaw)) < 0.1 && PLACE.L.beam.on > 0.3 && eyeRoomIs(f.p.x, f.p.z) === "hall";
    if (over || lit) f.dazed = 2.3; // (what they had of the dark is gone from their eyes)
    if (R.crew === "deal") continue;
    if (lit && (by || f.awake)) { // (who works here steps aside for her; who hunts you forgets to)
      f.cook = (f.cook || 0) + dt;
      if (f.cook > (f.awake ? 0.5 : 0.75)) {
        f.cook = 0;
        const x = f.p.x - EYEC[0], z = f.p.z - EYEC[2], d = Math.hypot(x, z) || 1; // prettier-ignore
        foeHurt(f, by ? 2.4 : 1.4, [x / d, 0, z / d], [f.p.x, 1.2, f.p.z], false, true);
        f.blind = Math.max(f.blind || 0, 2.6);
        sfx("eyeSizzle", f.p.pos, 0.8);
        if (by && !f.dead) (R.burnt = (R.burnt || 0) + 1);
      }
    } else f.cook = Math.max(0, (f.cook || 0) - dt);
    if (f.awake || over || f.dazed > 1.9) continue;
    // you stand in the light and they are in the dark: it takes one look
    const d = len2(f.p.x - BODY.x, f.p.z - BODY.z);
    if (R.inIt > 0.3 && d < 40 && (f.lookT = (f.lookT || 0) - dt) <= 0) {
      f.lookT = 0.12;
      if (seesYou(f.p.x, 1.6, f.p.z)) (foeHears(f, BODY.x, BODY.z, d < 20 ? 0.3 : 0.2), f.seen > 0.88 && foeWake(f, true));
    }
  }
}
function eyeNotice(f, d) {
  const R = EYEX;
  if (R.crew === "deal" || R.peace || STAGE.on) return 0;
  if (EYE_WALKS.includes(R.where)) return 0.2; // (whoever looks through that door looks into her light)
  if (R.inIt > 0.3) return 2.4;
  if (BODY.low > 0.5 && d > 3 && !f.awake && !(f.dazed > 0)) return 0.45; // (eyes that are used to her see little low down in the dark)
  if (f.dazed > 0 && !f.awake) return d < 2 ? 0.5 : 0.04; // (after it: the best three seconds there are)
  return 1;
}

// ===== the keeper: an old machine that hangs from a ring in the roof, wipes the lens, trims the lamp, mends what is left lying about. =====
// Four parts of it move: the body (its zero: where it holds the rail), two arms of two pieces each, the wiper in its hand. Shapes here, what it does further down
function* eyeKeeperMesh(r, movers, L) {
  const C = EYEDYE, s = { wear: 1, solid: false }, K = (L.keeper = {}), tint = (c, k) => c.map(v => v * k), mk = (n, at) => { const m = new Mover(n, r, at); m.mat = matMove(...at); movers.push(m); return (K[n.slice(2)] = m); }; // prettier-ignore
  const b = mk("kpbody", [EYEC[0] - 5.5, 9.6, 0]);
  // the carriage on the rail, a neck of springs, a long body like a hanging bell with ribs; it looks along +x
  b.box(-0.5, -0.1, -0.7, 0.5, 0.42, 0.7, C.rust, s), b.box(-0.6, 0.05, -0.55, 0.6, 0.3, 0.55, 15, s);
  for (const z of [-0.6, 0.6]) for (const [p, k] of [[0.2, 0.09], [0.09, 0.2]]) for (const x of [-0.35, 0.35]) b.box(x - p, 0.28 - k, z - 0.07, x + p, 0.28 + k, z + 0.07, C.brass, s); // prettier-ignore
  for (let i = 0; i < 7; i++) (b.box(-0.2 + 0.02 * (i % 2), -0.22 - i * 0.13, -0.2 + 0.02 * (i % 2), 0.2 - 0.02 * (i % 2), -0.14 - i * 0.13, 0.2 - 0.02 * (i % 2), i % 2 ? 15 : C.steel, s)); // prettier-ignore
  b.box(-0.1, -1.1, -0.1, 0.1, -0.1, 0.1, BLACK, s);
  for (let i = 0; i < 9; i++) {
    const y = -1.05 - i * 0.2, w = [0.28, 0.42, 0.5, 0.53, 0.5, 0.45, 0.4, 0.33, 0.24][i]; // prettier-ignore
    for (const [u, v] of [[w, w * 0.55], [w * 0.8, w * 0.8], [w * 0.55, w]]) b.box(-u, y - 0.17, -v, u, y, v, tint(i % 3 === 1 ? C.brass : i % 3 ? C.rust : C.steel, 0.75 + 0.25 * hash(i)), s);
  }
  yield;
  // its front: small doors, tins of oil in loops, a bundle of brushes, rags folded over a bar
  for (let i = 0; i < 4; i++) b.box(0.47, -1.75 - 0.02 * i, -0.34 + i * 0.18, 0.56, -1.5, -0.22 + i * 0.18, [C.lead, C.brass, C.lead, C.wine][i], s);
  b.box(0.46, -1.42, -0.4, 0.5, -1.38, 0.4, 15, s);
  for (let i = 0; i < 5; i++) b.box(0.44 + 0.01 * (i % 2), -2.3 - 0.12 * hash(i), -0.36 + i * 0.15, 0.47 + 0.01 * (i % 2), -1.95, -0.22 + i * 0.15, [[0.4, 0.33, 0.26], [0.32, 0.27, 0.25]][i % 2], { ...s, kind: "cloth" });
  // the head: a hood, under it one round eye of thick glass with a small warm lamp behind it, and a visor that comes down
  b.box(0.1, -1.3, -0.3, 0.72, -0.94, 0.3, C.brass, s), b.box(0.05, -0.96, -0.36, 0.86, -0.88, 0.36, C.rust, s);
  for (const [p, k] of [[0.17, 0.08], [0.13, 0.13], [0.08, 0.17]]) b.box(0.7, -1.13 - k, -p, 0.79, -1.13 + k, p, BLACK, s);
  K.eye = mk("kpeye", [0, 0, 0]);
  for (const [p, k, x] of [[0.11, 0.05, 0.8], [0.085, 0.085, 0.802], [0.05, 0.11, 0.804]]) K.eye.box(0.78, -1.13 - k, -p, x, -1.13 + k, p, [1, 0.62, 0.24], { glow: 1, solid: false, lampless: true, noShadow: true });
  for (const z of [-0.62, 0.62]) for (const [p, k] of [[0.17, 0.1], [0.1, 0.17]]) b.box(-p, -1.4 - k, z - 0.14, p, -1.4 + k, z + 0.14, 15, s);
  yield;
  // arms: from the shoulder down, two long pieces of pipe with a cable along them; built hanging along -y
  for (const q of [0, 1]) {
    const u = mk("kpup" + q, [0, 0, 0]), f = mk("kplow" + q, [0, 0, 0]); // prettier-ignore
    for (const [m, l, w, c] of [[u, 1.7, 0.1, C.rust], [f, 1.8, 0.075, C.steel]]) {
      m.box(-w, -l, -w * 0.6, w, 0, w * 0.6, c, s), m.box(-w * 0.6, -l + 0.05, -w, w * 0.6, -0.05, w, tint(c, 0.9), s), m.box(w, -l + 0.1, -0.02, w + 0.03, -0.1, 0.02, BLACK, s);
      for (const [p, k] of [[0.15, 0.09], [0.09, 0.15]]) m.box(-p, -k, -0.13, p, k, 0.13, C.brass, s);
    }
    // the hand: three long fingers; the right one holds a wiper of felt as wide as a door is high
    for (const a of [-0.35, 0, 0.35]) f.box(-0.03, -2.12, a * 0.5 - 0.025, 0.03, -1.78, a * 0.5 + 0.025, WORN, { ...s, turn: [a, 0, 0], pivot: [0, -1.8, 0] });
    if (q) f.box(-0.05, -2.2, -0.6, 0.05, -2.06, 0.6, C.rust, s), f.box(0.05, -2.24, -0.62, 0.1, -2.02, 0.62, [0.5, 0.44, 0.36], { ...s, kind: "cloth" });
  }
  // the chain: one metre of it, drawn as long as it hangs
  const h = mk("kpchain", [0, 0, 0]);
  for (const [x, z] of [[-0.06, 0], [0.06, 0], [0, 0.06], [0, -0.06]]) h.box(x - 0.03, 0, z - 0.03, x + 0.03, 1, z + 0.03, x ? 15 : C.rust, s);
  // the grating its stair is shut with until it is done with you
  L.gate = new Mover("eyegate", r, [0, 0, 0]);
  for (let i = 0; i < 9; i++) L.gate.box(64.72 + i * 0.3, 0, 7.24, 64.78 + i * 0.3, 1.7, 7.3, i % 2 ? C.rust : 15, s);
  for (const y of [0.14, 0.9, 1.62]) L.gate.box(64.6, y, 7.22, 67.4, y + 0.07, 7.32, C.brass, s);
  for (const x of [64.55, 67.35]) r.box(x, 0, 7.2, x + 0.1, 1.8, 7.34, 15, s);
  L.gateStop = raidStop(64.5, 0, 7.18, 67.5, 1.8, 7.4);
  movers.push(L.gate);
}

// ===== what stands far away in the glass: one window of the living fleet, a woman, her curtain =====
function* eyeFarRoom(r, movers, L) {
  const C = EYEDYE, s = { wear: 1, solid: false }, X = 306; // prettier-ignore
  // the hull round it: plates, a gutter, a ladder, other windows, most of them dark
  for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) {
    const z = -10.5 + i * 1.75, y = -5.2 + j * 1.55; // prettier-ignore
    if (Math.abs(z + 0.875) < 1.9 && y > -0.2 && y < 2.4) continue;
    r.box(X, y + 0.01, z + 0.01, X + 0.2, y + 1.54, z + 1.74, [C.ash, C.steel, C.rust, C.blue][Math.floor(4 * hash(i * 3.7 + j * 1.3))].map(v => v * (0.75 + 0.35 * hash(i + j * 5))), s); // prettier-ignore
  }
  for (const [y0, z0, y1, z1] of [[-0.55, -1.75, 0.95, 2.62], [2.35, -1.75, 4.1, 2.62], [0.9, -1.75, 2.4, -1.1], [0.9, 1.1, 2.4, 2.62]]) r.box(X, y0, z0, X + 0.2, y1, z1, C.ash, s); // prettier-ignore
  for (const [y0, z0, y1, z1] of [[0.85, -1.2, 0.95, 1.2], [2.35, -1.2, 2.45, 1.2], [0.85, -1.2, 2.45, -1.1], [0.85, 1.1, 2.45, 1.2]]) r.box(X - 0.12, y0, z0, X + 0.05, y1, z1, C.brass, s); // prettier-ignore
  r.box(X - 0.3, 0.78, -1.3, X, 0.86, 1.3, C.rust, s), r.box(X - 0.28, 0.86, 0.45, X - 0.1, 1.02, 0.6, [0.5, 0.26, 0.17], s), r.box(X - 0.22, 1.02, 0.49, X - 0.16, 1.24, 0.55, [0.25, 0.36, 0.2], { ...s, kind: "cloth" });
  pipe(r, [X - 0.2, -5, -2.6], [X - 0.2, 8.5, -2.6], 0.12, C.rust, { joints: 1.5 }), pipe(r, [X - 0.15, 3.1, -10], [X - 0.15, 3.1, 10], 0.09, C.blue, { joints: 2 });
  for (let i = 0; i < 16; i++) r.box(X - 0.25, -5 + i * 0.7, 4.0, X - 0.2, -4.95 + i * 0.7, 4.6, WORN, s);
  for (const [z, y, w] of [[-6.4, 1.1, 1], [-6.4, 5.2, 0], [6.8, 4.9, 1], [7, 0.8, 0], [1, 6.2, 0]]) r.box(X - 0.04, y, z - 0.6, X + 0.01, y + 0.9, z + 0.6, w ? [1, 0.62, 0.3] : C.ink, w ? { glow: 0.5, solid: false } : s), r.box(X - 0.08, y - 0.08, z - 0.7, X, y, z + 0.7, C.rust, s); // prettier-ignore
  yield;
  // the room behind it: a kitchen as wide as a bed is long
  r.box(X, -0.1, -2, X + 3, 0, 2, C.rust, s), r.box(X + 2.9, 0, -2, X + 3, 2.8, 2, [0.5, 0.36, 0.25], s), r.box(X + 0.2, 2.7, -2, X + 3, 2.8, 2, [0.3, 0.24, 0.2], s), r.box(X + 0.2, 0, -2, X + 3, 2.8, -1.9, [0.42, 0.3, 0.22], s), r.box(X + 0.2, 0, 1.9, X + 3, 2.8, 2, [0.42, 0.3, 0.22], s);
  r.box(X + 2.5, 1.3, -1.6, X + 2.9, 1.36, 1.2, C.ash, s);
  for (let i = 0; i < 7; i++) r.box(X + 2.6, 1.36, -1.5 + i * 0.36, X + 2.8, 1.5 + 0.12 * hash(i), -1.32 + i * 0.36, [C.brass, C.pale, C.wine, C.lead][i % 4], s);
  r.box(X + 2.3, 0.85, -1.7, X + 2.9, 0.92, 1.4, [0.42, 0.3, 0.2], s), r.box(X + 1.35, 2.0, 0.2, X + 1.41, 2.7, 0.26, BLACK, s), r.box(X + 1.2, 1.86, 0.05, X + 1.56, 2.02, 0.41, [1, 0.7, 0.36], { glow: 0.7, solid: false });
  L.farLamp = r.lamp(X + 1.38, 1.8, 0.23, { power: 7, reach: 7, c: [1, 0.62, 0.32], cone: 179, bare: true, dir: [-0.4, -1, 0], shadow: false, fill: 0.8 });
  L.farOut = r.lamp(X - 9, 6, -7, { power: 34, reach: 26, c: [0.5, 0.62, 0.95], cone: 179, bare: true, dir: [1, -0.3, 0.4], shadow: false, fill: 0.7 });
  // the curtain: folds on a wire; js pulls it
  L.curtain = new Mover("eyecurtain", r, [0, 0, 0]);
  for (let i = 0; i < 14; i++) L.curtain.box(X + 0.24 + 0.03 * (i % 2), 0.9, 1.15 + i * 0.165, X + 0.27 + 0.03 * (i % 2), 2.4, 1.32 + i * 0.165, [0.5, 0.2, 0.15].map(v => v * (0.8 + 0.35 * (i % 2))), { kind: "cloth", solid: false });
  movers.push(L.curtain);
}

// ===== what is out there: the living fleet ahead of her, the dead ones and the Gather behind. Only drawn while you look through the lens =====
let EYEFLEET = null; // the meshes of the living hulls, made once
function* eyeSkySteps() {
  const S = spaceMake({ things: [], lights: [], middle: [0, 0, 0], reach: 400 }), sky = { S }; // prettier-ignore
  if (typeof deadFleetSteps === "function") {
    yield* deadFleetSteps();
    sky.dead = deadFleet(S, { near: 9, far: 1500, seed: 11, at: [-9200, 0, 0], long: 7600, clear: 330, living: false });
  }
  yield;
  if (typeof gatherSightSteps === "function") {
    yield* gatherSightSteps();
    sky.yard = gatherSight(S, [-5200, -110, -40]);
  }
  yield;
  if (!EYEFLEET) {
    const M = (EYEFLEET = {});
    const a = (M.long = new Boxes());
    oldHull(a, { x0: -900, x1: 900, R: 120, seed: 61, step: 52, lit: 0.9, tint: [0.42, 0.37, 0.35], at: x => (x > 650 ? 1 - (x - 650) / 460 : 1) });
    oldTower(a, -380, 116, 10, 3.6, 63, 0.95), oldTower(a, 260, 116, -14, 2.8, 65, 0.9);
    (a.pixel = 2), (a.cell = 400);
    yield;
    const b = (M.fat = new Boxes());
    oldHull(b, { x0: -420, x1: 460, R: 170, seed: 71, step: 44, lit: 0.95, tint: [0.38, 0.36, 0.4], at: x => (Math.abs(x) > 300 ? 0.76 : 1) });
    oldTower(b, 60, 164, 0, 3.8, 73, 0.95);
    (b.pixel = 2), (b.cell = 400);
    yield;
  }
  const M = EYEFLEET, put = (m, at, turn) => { const t = spaceThing(m, at, turn, { noShade: true }); S.things.push(t); return t; }; // prettier-ignore
  const rows = [["fat", 8200, 60, -250, 1.9], ["long", 9300, 420, 640, 1.35], ["long", 10400, -380, -980, 1.75], ["fat", 11500, 620, -900, 2.2], ["long", 12300, 180, 1500, 1.5], ["fat", 12900, -560, 900, 1.2], ["long", 13600, 760, 200, 1.65], ["fat", 14200, 80, -1900, 1.6], ["long", 14700, -300, 2300, 1.4]]; // prettier-ignore
  sky.alive = rows.map(([k, x, y, z, a], i) => put(M[k], [x * 0.5, y, z], [a, 0.03 * Math.sin(i * 3), 0.1 * Math.sin(i * 7)]));
  // small lamps that go between them: ferries, buoys, people on a line
  const dots = Array.from({ length: 90 }, (_, i) => [3600 + 3600 * hash(i * 1.7), -900 + 1900 * hash(i * 3.1), (hash(i * 5.3) - 0.5) * 5200, hash(i * 7.9)]);
  S.draw = t => {
    if (sky.side === "dead") {
      sky.dead && sky.dead.draw(t), sky.yard && sky.yard.draw(t);
      // the mast has small red lamps of its own; they go up it one after another
      for (let i = 0; i < 6; i++) { const y = -110 + 40 + i * 43, b = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.2 - i * 0.8)); spaceSprite(0, -5210, y, -40, -5210, y, -40, 5.5, 5 * b, 0.7 * b, 0.35 * b, 1); } // prettier-ignore
      return;
    }
    spaceSprite(0, 9500, 100, 0, 9500, 100, 0, 3600, 0.075, 0.05, 0.03, 1);
    for (const [x, y, z, k] of dots) { const q = z + 90 * Math.sin(t * 0.05 * (0.4 + k) + k * 40), b = k > 0.8 ? (Math.sin(t * 3 + k * 90) > 0 ? 1 : 0.2) : 1; spaceSprite(0, x, y, q, x, y, q, 10 + 16 * k, ...(k > 0.6 ? [1.5, 0.8, 0.3] : k > 0.3 ? [0.8, 1.1, 1.5] : [1.6, 1.1, 0.7]), b); } // prettier-ignore
    const a = sky.answer || 0;
    if (a > 0) (spaceSprite(0, 4095, 250, -470, 4095, 250, -470, 120, 1.4, 1.1, 0.7, a), spaceSprite(0, 4095, 250, -470, 4095, 250, -470, 26, 5, 4.4, 3.4, a));
  };
  // the lamps the living hang between their ships
  sky.lamps = [[3700, 420, -900], [4000, -250, 300], [4900, 700, 300], [5600, 60, -1000], [6400, 300, 1300]].map((at, i) => ({ at, c: i % 2 ? [1.2, 1.7, 2.6] : [3, 1.8, 0.8], reach: 1500, size: 60 }));
  S.lights.push(...sky.lamps);
  const suns = { alive: vunit([-0.62, 0.55, 0.56]), dead: [...(S.sun || SPACE.sun)] };
  sky.show = side => {
    sky.side = side;
    S.sun = side === "dead" ? suns.dead : suns.alive;
    for (const l of sky.lamps) l.on = side === "dead" ? 0 : 1;
    for (const t of sky.alive) t.hidden = side === "dead";
    sky.dead && sky.dead.hide(side !== "dead"), sky.yard && sky.yard.hide(side !== "dead");
  };
  sky.show("alive");
  S.eye = sky;
  return S;
}

// ===== how it goes ======
const eyeKept = () => ({ crew: "", frost: 0, bolts: 0, lever: "", goggles: 0, cloth: 0, boss: "", saw: 0, lens: "", signal: "", end: "", paid: 0, dark: 0, z: 0, out: [], m1: 0, push: 14.6 });
let EYES = eyeKept(), EYES_LOADED = false; // what of it a save keeps
const EYE_SPOTS = [ // who works in the halls, each in the shade of something. way: [x, z, yaw, seconds]
  { id: "a1", kind: "gunner", name: "Stripper", x: 22, z: 2.6, yaw: -0.3, way: [[22, 2.6, -0.3, 14], [21.3, 2.4, -1.5, 6]] },
  { id: "a2", kind: "flay", name: "Stripper", x: 34.2, z: 2.1, yaw: 0, way: [[34.2, 2.1, 0, 13], [34.2, 2.7, -1.4, 7]] },
  { id: "a3", kind: "breacher", name: "Stripper", x: 41, z: -4.8, yaw: 0, way: [[41, -4.8, 0, 15], [41, -4.2, 1.5, 10]] },
  // (the two in the frozen hall sit out of the middle of it: a light sent down there finds them only if they come to look)
  { id: "c1", kind: "gunner", name: "Stripper", x: 33.6, z: -14.7, yaw: -1.2, way: [[33.6, -14.7, -1.2, 14], [34.3, -17.2, 0.3, 7]] },
  { id: "c2", kind: "hauler", name: "Stripper", x: 27.9, z: -18.8, yaw: -1.9, way: [[27.9, -18.8, -1.9, 14], [27.8, -21.4, -2.6, 8]] },
]; // prettier-ignore
// where you stand again after it went wrong: [name, box, x, z, yaw]
const EYE_BACK = [
  ["lock", [-3.2, -2, 6, 3], 1.4, -0.4, 0], ["camp", [6, -3, 11.7, 12], 8.6, 5.4, 0], ["hall", [11.7, -7, 27, 7], 12.7, 5.5, 0], ["mirror", [27, 2.4, 34, 7], 29, 6.1, -0.6], ["cold", [27, -26.2, 35, -7.2], 28.2, -9.2, -Math.PI / 2], ["turn", [27, -32, 35.2, -26.5], 32.6, -29.2, 0],
  ["gears", [79, -32, 88, -14.4], 80.6, -28.6, 0.6], ["den", [79, -14.2, 88, -1], 81, -12.4, Math.PI / 2], ["lamp", [54, -12, 78.6, 12], 77.4, -5, Math.PI],
]; // prettier-ignore
const eyeHas = who => typeof isFrom === "function" && isFrom(who);
function eyeUse(at, say, go, more = {}) {
  const u = { near: 1.8, ...more, at, say: () => (EYEX.busy || EYEX.over || EYEX.view ? "" : val(say)), go: () => {
    const secs = val(more.secs) || 0;
    if (!secs) return go();
    EYEX.busy = { t: 0, secs, x: BODY.x, z: BODY.z, go, loud: val(more.loud) || 0, at: [...val(at)] };
    sfx("rattle", EYEX.busy.at, 0.6);
  } }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
function eyeReady() {
  const P = PLACE, L = P.L, S = EYES; // prettier-ignore
  for (const k in EYEX) delete EYEX[k];
  const row = (m, to, i = 0) => { const n = eyeNormal(m.at, val(to[i].at)), M = Object.assign(m, { to, i, k: 1, n, n0: [...n], n1: [...n], on: 0, gone: false, crack: 0 }); return (eyeMirrorPut(M), M); }; // prettier-ignore
  L.M1.name = "M1";
  Object.assign(EYEX, { t: 0, yaw: 1.25, rate: 0.5, pitch: EYE_DOWN, tx: EYE_WIDE[0], ty: EYE_WIDE[1], lit: S.dark ? 0 : 1, heat: 0, inIt: 0, where: "lock", crew: S.crew, foes: [], shades: [...L.screens, ...L.guards, ...L.heat], steam: 0, coldT: 0, zone: S.z, tries: 0, walked: 0 }); // prettier-ignore
  EYEX.mirrors = [
    row(L.M1, [{ at: [24, 8.5, -6.9] }, { at: [31, 1.24, -25.9] }, { at: [34.2, 1.3, 2.1] }], S.m1),
    ...L.boss.map((m, i) => {
      const a = Math.atan2(m.at[2], m.at[0] - EYEC[0]), up = q => ({ at: [EYEC[0] + Math.cos(a + KEEP_OFF * q) * KEEP_R, KEEP_Y - 1.9, Math.sin(a + KEEP_OFF * q) * KEEP_R] }); // prettier-ignore
      return row(m, [{ at: [m.at[0] * 0.4 + EYEC[0] * 0.6 + 9 * (i - 1), 0.1, m.at[2] * 1.05] }, up(1), up(-1)]);
    }),
  ];
  // a shut door is in its way too
  for (const k of ["camp", "hall", "store", "bolts", "walk", "gears", "den", "lamp", "wicket"]) {
    const d = P.doors[k], w = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; // prettier-ignore
    for (const b of d.list) for (let i = 0; i < 3; i++) ((w[i] = Math.min(w[i], b.a[i])), (w[i + 3] = Math.max(w[i + 3], b.b[i])));
    d.shade = w;
    EYEX.shades.push(d);
  }
  // only the lens needs the sky; else nobody pays for it
  EYEX.sky = P.space && P.space.eye;
  EYEX.space = P.space;
  P.space = null;
  L.far = P.rooms.find(r => r.name === "far");
  for (const r of P.rooms) if (r.chunks) for (const c of r.chunks) c.eyeIsFar = r === L.far;
  L.screens[0].at[0] = S.push;
  if (S.frost) eyeThaw(1, true);
  if (S.bolts) eyeBoltsGo(true);
  if (S.dark) eyeLensLook();
  if (S.boss) (L.gateStop(false), (L.gate.hidden = true));
  keeperReady();
  eyeUses();
  P.ringDeaf = [{ box: [20, 7.5, 26.5, 13], why: "metal" }, { box: [26.75, -26.25, 35.25, -7.25], why: "steam", when: () => EYEX.steam > 0 }];
  eyeTurn(0.001);
  EYES_LOADED = false;
}
function eyeSave(z = EYEX.zone) {
  const R = EYEX, S = EYES; // prettier-ignore
  Object.assign(S, { z, crew: R.crew, m1: R.mirrors ? R.mirrors[0].i : 0, push: PLACE.id === "eye" ? PLACE.L.screens[0].at[0] : S.push, out: [...new Set([...S.out, ...(R.foes || []).filter(f => f.dead && !f.off).map(f => f.post.id)])] });
  return JSON.parse(JSON.stringify(S));
}
function* eyeMake() {
  const n = {};
  for (const d of EYE_SPOTS) {
    if (EYES.out.includes(d.id) || EYES.end) continue;
    const i = (n[d.kind] = (n[d.kind] ?? -1) + 1), p = yield* personSteps(foeWho(d, i)), f = foeMake(d, i, p); // prettier-ignore
    f.post = d;
    EYEX.foes.push(f);
    yield;
  }
}
function eyeAgain() {
  const R = EYEX, S = EYES, z = EYE_BACK[clamp(S.z, 0, EYE_BACK.length - 1)]; // prettier-ignore
  R.tries++;
  if (GRAB.f) grabEnd();
  for (const s of FOES.shots) s.on = false;
  for (const f of R.foes) {
    if (f.dead || f.off) continue;
    foeBack(f, f.post.x, f.post.z, f.post.yaw);
    Object.assign(f, { awake: false, wary: false, state: "idle", hp: f.K.hp, wayN: 0, stay: 1.5, lx: f.post.x, lz: f.post.z, dazed: 0, cook: 0 });
    f.p.look_ = null;
  }
  Object.assign(R, { heat: 0, inIt: 0, busy: null, warned: false, pitch: EYE_DOWN });
  Object.assign(FIGHT, { hp: FIGHT.max, breath: FIGHT.most, down: 0, mercy: 1.4, hurt: 0 });
  for (const id of GUN.have || []) if (GUNS[id] && GUNS[id].load) GUN.load[id] = GUNS[id].load;
  GUN.state = "ready";
  KEYS.Mouse0 = GUN.firing = false;
  bodyPlace(z[2], z[3], z[4]);
  (vset(MOVE.ok, z[2], 0, z[3]), vset(MOVE.ok2, z[2], 0, z[3]));
  // (it looks away from where you stand up)
  R.yaw = eyeOff(Math.atan2(z[3] - EYEC[2], z[2] - EYEC[0]) + 0.5, 0);
  if (R.boss === "on") keeperAgain();
}

// ---------- what a hand can do here ----------
function eyeUses() {
  const R = EYEX, S = EYES, L = PLACE.L, D = PLACE.doors, hide = [0, -9, 0]; // prettier-ignore
  for (const k of ["camp", "hall", "store", "wicket", "bolts", "walk", "gears", "den", "lamp"]) if (!PLACE.uses.some(u => u.door === D[k])) doorUse(D[k]);
  // talk with him again, as long as nothing is settled
  const mouth = [0, -9, 0];
  eyeUse(() => { const d = eyeWho("dagg"); return d ? vset(mouth, d.pos[0], 1.2, d.pos[2]) : mouth; }, () => (R.met && !R.crew && !S.end && !TALK.on ? "Talk" : ""), () => talkOpen(eyeWho("dagg"), eyeCampTalk()), { near: 2.4 }); // prettier-ignore
  // goggles on a nail
  eyeUse([5.42, 1.56, 3.6], () => (S.goggles ? "" : "Take a pair of dark goggles"), () => { S.goggles = 1; R.goggles = true; sfx("pickup", null, 1); hudTell("Smoked glass. In the light you will still burn. But you will see what is in it.", 4); }); // prettier-ignore
  R.goggles = !!S.goggles;
  // the big mirror
  eyeUse(() => { const m = L.M1.at; return [m[0], 1.2, m[2] + 0.4]; }, () => (S.end || L.M1.k < 1 ? "" : ["Turn the mirror: down the side hall", "Turn the mirror: behind the screen", "Turn the mirror: up, to the roof"][L.M1.i]), () => {
    eyeMirrorTurn(L.M1);
    S.m1 = L.M1.i;
    noiseMake(31, 4.7, eyeHas("tinker") ? 4 : 8, 0.3);
    if (L.M1.i === 1 && !R.toldM) ((R.toldM = true), hudTell("Now it looks down the dark hall. When the light comes round, it will go there too.", 4.5));
  }, { near: 2.6, secs: () => (eyeHas("hauler") || eyeHas("tinker") ? 0.5 : 1.3) }); // prettier-ignore
  // the soft bolts, by hand: only after they were hot once, only for somebody who knows how to put his back in it
  eyeUse([31, 1.3, -25.7], () => (S.bolts || R.boltGo ? "" : !S.frost ? "Try the bars" : eyeHas("hauler") ? "Bend the soft bars aside" : "Try the bars"), () => {
    if (S.frost && eyeHas("hauler")) return (noiseMake(31, -25.6, 14, 0.8), eyeBoltsGo());
    sfx("clank", [31, 1.3, -25.8], 0.6);
    hudTell(S.frost ? "Hot, and soft as cold butter. Once more, and it runs." : "Lead, or something like it, as thick as your arm. No blade gets through that. Heat would.", 4.5);
  }, { near: 1.7, secs: () => (S.frost && eyeHas("hauler") ? 1.8 : 0.3) }); // prettier-ignore
  // her clock
  eyeUse([83.2, 1.4, -22.7], () => (S.lever || S.boss ? "" : eyeHas("tinker") ? "Pull the pin of the third wheel" : "Throw the clutch"), () => {
    S.lever = eyeHas("tinker") ? "pin" : "clutch";
    sfx("eyeGrind", [86, 3, -20], 1);
    stageShake(0.25, 1.2);
    hudTell(S.lever === "pin" ? "Third wheel out. She'll turn like an old woman in a stairwell." : "The big wheel drags. Whoever turns that lamp by hand now will feel it.", 5);
  }, { near: 2.2, secs: () => (eyeHas("tinker") ? 0.8 : 2.2), loud: 3 }); // prettier-ignore
  eyeUse([86.2, 1.6, -7.4], () => (S.cloth || S.boss ? "" : "Take a clean cloth"), () => { S.cloth = 1; sfx("cloth", null, 1); hudTell("Washed so often that it is more light than cloth. Somebody folded it in eight.", 4.5); }, { near: 2.2 }); // prettier-ignore
  if (eyeHas("choir")) eyeUse([83.5, 1.0, -7], () => (R.cups || S.boss ? "" : "Set the twelfth cup"), () => { R.cups = true; S.cup = 1; sfx("click", null, 0.7); hudTell("Eleven who went off watch and did not come back. You put one down for whoever still minds the place.", 5); }, { near: 1.8 }); // prettier-ignore
  // the three small mirrors: look up at the machine
  for (const M of R.mirrors.slice(1)) {
    eyeUse(() => [M.at[0], 1.25, M.at[2]], () => (R.boss !== "on" || M.gone || M.k < 1 ? "" : M.i === 1 ? "Turn the mirror up: right of the lamp" : "Turn the mirror up: left of the lamp"), () => { eyeMirrorTurn(M, M.i === 1 ? 2 : 1); if (!R.toldB) ((R.toldB = true), hudTell("Look which side of the light it hangs on. Turn the glass there, then let the light come across it.", 5)); }, { near: 2.4, secs: () => (eyeHas("hauler") ? 0.2 : 0.45) }); // prettier-ignore
  }
  keeperUses();
  eyeLensUses();
}

// ---------- the halls ----------
// steam that stands for a while: { at, r } of the kind 58 and 23 know
function eyeSteam(x, z, r, secs, vol = 0.7) {
  STEAM.all.push({ at: [x, 0.2, z], r, thick: 0, life: secs, seed: hash(x * 3 + z) * 9, lit: [] });
  sfx("eyeSteam", [x, 1, z], vol);
}
function eyeThaw(k, quiet) {
  PLACE.L.frost.forEach((m, i) => (m.hidden = k > (i + 0.7) / 4));
  if (quiet) PLACE.L.boltsHot.hidden = !!EYES.bolts;
}
function eyeBoltsGo(quiet) {
  const L = PLACE.L, d = PLACE.doors.bolts; // prettier-ignore
  EYES.bolts = 1;
  d.locked = false;
  L.bolts.forEach(m => (m.hidden = true));
  L.boltsHot.hidden = true;
  if (quiet) return;
  sfx("eyeMelt", [31, 1.2, -25.8], 1);
  sfx("clank", [31, 0.4, -25.8], 1);
  for (let i = 0; i < 16; i++) fxSpark(30.3 + 1.4 * Math.random(), 1.2, -25.7, 0, 1, 1, 3, 0.6);
  hudTell("They run down the door like wax. It hangs free.", 4);
  score("dread", 4);
}
function eyeHalls(dt) {
  const R = EYEX, S = EYES, L = PLACE.L, l = L.beam, b = L.back; // prettier-ignore
  // the rag in the throat: stirred, and it smokes while the light is on it
  const lit = R.lit > 0.5 && Math.abs(eyeOff(R.yaw, 3.122)) < 0.1;
  if (R.where === "throat" && lit && !R.ragLit) {
    R.ragLit = 1;
    sfx("eyeOn", [7, 1.6, 1.14], 0.7);
    if (!R.taught) ((R.taught = 1), scoreHit("turn"), eyeLater(2.6, () => EYEX.where === "throat" && hudTell("As long as it is there, you could read by it. Then it is dark again. It will be back.", 5), 2600));
  }
  if (!lit) R.ragLit = 0;
  else if (R.where === "throat" && Math.random() < dt * 14) fxSpark(7.1, 1.4 + Math.random(), 1.14 + (Math.random() - 0.5) * 0.4, 0, 1, 0, 0.8, 0.9);
  // the pushed screen: put your shoulder to it and walk
  const s = L.screens[0], b0 = BODY; // prettier-ignore
  if (R.where === "hall" && s.at[0] < 40.6 && b0.x < s.at[0] - 0.25 && b0.x > s.at[0] - 1.15 && Math.abs(b0.z - s.at[2]) < 1.3 && INPUT.f > 0.2 && Math.cos(b0.yaw) > 0.55 && !stageHolds()) {
    const v = eyeHas("hauler") ? 1.5 : 0.95;
    s.at[0] += v * dt;
    R.pushedBy = null;
    if ((R.pushT = (R.pushT || 0) - dt) <= 0) ((R.pushT = 0.55), sfx("rattle", s.at, 0.4), noiseMake(s.at[0], s.at[2], 5, 0.12));
    if (!R.toldP) ((R.toldP = true), hudTell("Heavy, but it rolls. Its shadow comes along.", 3.5));
  }
  // what M1 sends down the frozen hall
  const down = b.on > 0.4 && b.from === L.M1 && L.M1.i === 1 && L.M1.k === 1;
  if (down) {
    R.downT = (R.downT || 0) + dt;
    if (!S.frost) {
      R.coldT = Math.min(1, R.coldT + dt / 1.5);
      eyeThaw(R.coldT);
      if (!R.frostOn) {
        R.frostOn = 1;
        R.steam = 24;
        scoreHit("reveal");
        [[30, -9.5, 2.8], [32, -14, 3], [30, -18.5, 3], [31.6, -23, 2.6]].forEach(([x, z, r], i) => eyeLater(i * 0.26, () => eyeSteam(x, z, r, 20 - i * 2))); // prettier-ignore
        if (R.crew !== "deal") for (const f of R.foes) if (!f.dead && f.p.z < -8) ((f.blind = 3), foeHears(f, 31, -7, 0.3));
      }
      if (R.coldT > 0.9) ((S.frost = 1), (L.boltsHot.hidden = false), eyeThaw(1), eyeLater(1.5, () => !EYES.bolts && hudTell(eyeHas("hauler") ? "The bars across the end door glow. Soft enough now for a strong back." : "The bars across the end door glow. One more turn of the lamp.", 5)));
    } else if (!S.bolts && R.passed && (R.melt = (R.melt || 0) + dt) > 0.7) eyeBoltsGo();
  } else if (S.frost && !R.passed && b.on < 0.1) R.passed = 1;
  R.steam = Math.max(0, R.steam - dt);
  if (S.frost && !S.bolts) L.boltsHot.hidden = false;
}
// doors of two metals: they bend up out of the way as long as the light is on them, and come down again when it has gone
function eyeHeatDoors(dt) {
  const R = EYEX, l = PLACE.L.beam; // prettier-ignore
  if (!EYE_WALKS.includes(R.where) && R.where !== "gears") return;
  for (const d of PLACE.L.heat) {
    const on = l.on > 0.4 && Math.min(eyeIn(l, d.x - 0.1, 1.4, -29), eyeIn(l, d.x, 1.4, -27.4), eyeIn(l, d.x, 1.4, -30.6)) < 1;
    d.hot = on ? (d.i === 4 ? 7 : 2.9) : Math.max(0, d.hot - dt);
    const go = d.hot > 0 || EYES.end || EYES.boss ? 1 : 0, was = d.k; // prettier-ignore
    d.k = clamp(d.k + (go ? dt / 0.55 : -dt / 0.9), 0, 1);
    if (go && was === 0) sfx("eyeSlat", d.at, 0.9);
    // (never down on your head)
    if (!go && d.k < 0.8 && Math.abs(BODY.x - d.x) < 0.5 && BODY.z < -26) d.k = Math.min(1, was + dt / 0.5);
    if (!go && was > 0 && d.k === 0) sfx("clank", d.at, 0.8);
    d.at[1] = 2.32 * smooth(d.k);
  }
  if (R.where === "walk" && !R.toldW && BODY.x > 44) ((R.toldW = true), hudTell("The doors go up for the light, and only for the light. Behind it is dark, and it does not hurry.", 5.5));
}

// ===== the keeper ======
// It rides the ring in the roof, always a third of a turn behind the light, and swings the lamp by its handles. R.k: a where on the ring, low how far it hangs down its chain,
// out how far its chain swings away from the ring, tilt; hands: where they are asked to be. R.boss "" "intro" "on" "won"; R.k.st: track (the light comes after you) sweep (round and round) dark (it listens, and flashes) fell (on the floor, open)
FOE_KINDS.eyekeeper = { hp: 36, poise: 1e9, pace: 0, near: 0, far: 0, reach: 0, fly: true, rest: [1, 1], sure: 0, shapes: ["sting"], looks: [] };
const KEEP_R = 5.5, KEEP_Y = 9.6, KEEP_OFF = 2.44, KEEP_HALF = 20, KEEP_MID = [0, 0, 0]; // prettier-ignore
function keeperMid() {
  const k = EYEX.k;
  if (!k) return EYEC;
  return vset(KEEP_MID, EYEC[0] + Math.cos(k.a) * (KEEP_R + k.out), Math.max(0.75, KEEP_Y - k.low - 1.9), Math.sin(k.a) * (KEEP_R + k.out));
}
function keeperReady() {
  const R = EYEX, S = EYES; // prettier-ignore
  R.boss = S.boss ? "won" : "";
  R.k = { a: 0, low: 0, out: 0, tilt: 0, st: "wipe", t: 0, side: 1, hands: [v3(), v3()], cur: [v3(), v3()], eye: 1, chain: PLACE.L.keeper.chain, f: null };
  if (S.boss) Object.assign(R.k, { st: "sit", low: 6.55, a: 2.6, tilt: 0.3, eye: S.boss === "rest" ? 0.6 : 0 });
  const p = EYEX.k;
  for (const i of [0, 1]) vset(p.cur[i], EYEC[0], 6, i ? 1 : -1);
  keeperPose(0.016);
}
// one long pipe from S to T, hanging along its own -y
const KP_J = v3(), KP_E = v3(), KP_S = v3(), KP_POLE = v3(); // prettier-ignore
function keeperBone(m, a, b) {
  const M = m.mat, x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2], d = len3(x, y, z) || 1, ux = x / d, uy = y / d, uz = z / d, k = Math.hypot(uy, uz) || 1; // prettier-ignore
  // y along the bone, z across it, x the rest
  const zx = 0, zy = -uz / k, zz = uy / k; // prettier-ignore
  M[4] = ux, M[5] = uy, M[6] = uz, M[8] = zx, M[9] = zy, M[10] = zz; // prettier-ignore
  M[0] = uy * zz - uz * zy, M[1] = uz * zx - ux * zz, M[2] = ux * zy - uy * zx; // prettier-ignore
  M[12] = a[0], M[13] = a[1], M[14] = a[2], M[15] = 1; // prettier-ignore
}
function keeperPose(dt) {
  const R = EYEX, k = R.k, K = PLACE.L.keeper, m = K.body.mat, t = R.t, c = -Math.cos(k.a), s = -Math.sin(k.a), ct = Math.cos(k.tilt), st = Math.sin(k.tilt); // prettier-ignore
  // it hangs from its carriage and looks in, at the lamp; tilted it nods forward
  m[0] = c * ct, m[1] = -st, m[2] = s * ct, m[4] = c * st, m[5] = ct, m[6] = s * st, m[8] = -s, m[9] = 0, m[10] = c; // prettier-ignore
  m[12] = EYEC[0] + Math.cos(k.a) * (KEEP_R + k.out), m[13] = KEEP_Y - k.low, m[14] = Math.sin(k.a) * (KEEP_R + k.out), m[15] = 1; // prettier-ignore
  K.eye.mat.set(m);
  K.eye.hidden = k.eye < 0.05 || (k.eye < 0.9 && Math.sin(t * 9) > k.eye);
  // the chain it comes down on
  const q = K.chain.mat, l = Math.max(0.02, k.low);
  q[0] = q[10] = 1, q[4] = -Math.cos(k.a) * k.out, q[5] = l, q[6] = -Math.sin(k.a) * k.out, q[12] = m[12], q[13] = m[13] + 0.2, q[14] = m[14], q[15] = 1; // prettier-ignore
  K.chain.hidden = k.low < 0.05;
  const L = PLACE.L.keep;
  L.on = k.eye * (R.where === "lamp" || R.view ? (k.low > 1 ? 0.5 : 1) : 0);
  const out = k.st === "fell" || k.st === "sit";
  const e = out ? [EYEC[0] + Math.cos(k.a) * (KEEP_R + 1.7), 1.7, Math.sin(k.a) * (KEEP_R + 1.7)] : [m[12] + m[0] * 1.0 - m[4] * 1.1, m[13] + m[1] * 1.0 - m[5] * 1.1, m[14] + m[2] * 1.0 - m[6] * 1.1]; // prettier-ignore
  vset(L.at, ...e), L.was && L.was.set(L.at);
  for (const i of [0, 1]) {
    const z = i ? 0.68 : -0.68, w = Math.min(1, dt * (k.fast || 5)), T = k.cur[i], H = k.hands[i]; // prettier-ignore
    vset(KP_S, m[12] - m[4] * 1.4 + m[8] * z, m[13] - m[5] * 1.4 + m[9] * z, m[14] - m[6] * 1.4 + m[10] * z);
    for (let j = 0; j < 3; j++) T[j] += (H[j] - T[j]) * w;
    vset(KP_POLE, -c + m[8] * z, 0.35, -s + m[10] * z);
    reach2(KP_S, T, [1.7, 2.1], KP_POLE, KP_J, KP_E);
    keeperBone(K["up" + i], KP_S, KP_J), keeperBone(K["low" + i], KP_J, KP_E);
  }
  const f = k.f;
  if (f) {
    const p = f.p, M = keeperMid(); // prettier-ignore
    p.x = M[0], p.y = M[1], p.z = M[2], p.yaw = k.a + Math.PI; // prettier-ignore
    for (const F of [p.neck]) (vset(F.p, p.x, p.y, p.z), vset(F.z, c, 0, s), vset(F.y, 0, 1, 0), vset(F.x, s, 0, -c));
    vset(p.pos, p.x, p.y, p.z);
    p.hidden = true;
  }
}
// where on the lamp's head its hands are: a handle of the rim behind the lens, or the glass itself
function keeperHands() {
  const R = EYEX, k = R.k, c = Math.cos(R.yaw), s = Math.sin(R.yaw), H = k.hands, t = R.t; // prettier-ignore
  const on = (h, x, y, z) => vset(h, EYEC[0] + c * x - s * z, EYEC[1] + y, s * x + c * z);
  if (k.st === "wipe") {
    const a = Math.sin(t * 0.5) * 1.5 + 1.2, q = k.side; // prettier-ignore
    on(H[1], 2.15, 0.7 + 1.1 * Math.sin(t * 1.25), (0.8 + 0.7 * Math.cos(t * 1.25)) * q), on(H[0], 1.2, 1.9, 1.5 * q), void a;
  } else if (k.st === "fell" || k.st === "sit") {
    const x = EYEC[0] + Math.cos(k.a) * (KEEP_R - 1.4), z = Math.sin(k.a) * (KEEP_R - 1.4), w = k.eye > 0.2 ? 0.5 * Math.sin(t * 1.1) : 0; // prettier-ignore
    vset(H[1], x - Math.sin(k.a) * (1.1 + w), 0.35, z + Math.cos(k.a) * (1.1 + w)), vset(H[0], x + Math.sin(k.a) * 1.2, 0.3, z - Math.cos(k.a) * 1.2);
  } else {
    const z = Math.sin(eyeOff(k.a, R.yaw)) > 0 ? 1 : -1;
    on(H[0], -1.2, 1.6, 1.7 * z), on(H[1], -1.9, -0.6, 1.8 * z);
  }
  if (k.st === "hunt") {
    // drawn up over its head while it aims; stretched out in front, low, when it comes
    const m = keeperMid(), w = k.sw && k.sw.t < k.sw.wind, u = w ? 0.5 : 2.6, y = w ? m[1] + 3.2 : Math.max(0.5, m[1] - 0.7), x = Math.cos(k.a), z = Math.sin(k.a); // prettier-ignore
    for (const i of [0, 1]) vset(H[i], m[0] + x * u - z * (i ? 0.9 : -0.9), y, m[2] + z * u + x * (i ? 0.9 : -0.9));
  }
  // held out at you, when it has come down
  if (k.swipe > 0) {
    const u = k.swipe, a = Math.atan2(BODY.z - keeperMid()[2], BODY.x - KEEP_MID[0]) + (u > 0.8 ? 1.3 : lerp(-1.4, 1.3, u / 0.8)); // prettier-ignore
    vset(H[1], KEEP_MID[0] + Math.cos(a) * 2.4, u > 0.8 ? 3 : 0.95, KEEP_MID[2] + Math.sin(a) * 2.4);
  }
}
const KEEP_WAS = { droneMake, droneStep, droneDown, droneFall, droneBack };
droneMake = function (d, K) {
  const f = KEEP_WAS.droneMake(d, K);
  if (d.kind === "eyekeeper") (Object.assign(f.p, { k: 1, w: 2.7, hidden: true }), (f.tip.hidden = true));
  return f;
};
droneStep = function (f, dt) {
  if (f.kind !== "eyekeeper") return KEEP_WAS.droneStep(f, dt);
  f.awake = true;
  f.state = "idle";
  f.p.hidden = f.tip.hidden = true;
  f.kickX = f.kickZ = f.sink = 0;
};
// its last hit: it does not burst. It sits down
droneDown = function (f, dir) {
  if (f.kind !== "eyekeeper") return KEEP_WAS.droneDown(f, dir);
  f.hp = 0;
  keeperWon();
};
droneFall = (f, dt) => (f.kind === "eyekeeper" ? undefined : KEEP_WAS.droneFall(f, dt));
droneBack = (f, x, z, yaw) => (f.kind === "eyekeeper" ? undefined : KEEP_WAS.droneBack(f, x, z, yaw));
function keeperMeet() {
  const R = EYEX, k = R.k; // prettier-ignore
  R.boss = "intro";
  k.f = foeMake({ kind: "eyekeeper", x: EYEC[0], z: 5.5, yaw: 0 }, 0);
  k.f.awake = true;
  R.held = true;
  // it wipes the lens; the lamp looks west, away from you
  R.yaw = 2.5, k.st = "wipe", k.side = -1, k.a = R.yaw - 0.55; // prettier-ignore
  doorSet(PLACE.doors.lamp, false);
  score("dread", 2);
  sfx("eyeKeeper", keeperMid(), 1);
  const E = EYEC, on = () => keeperMid(); // prettier-ignore
  stagePlay({
    id: "eyekeeper",
    shots: [
      { t: 3.6, from: [57.6, 2.1, 7.8, 64.4, 7.4, 1.4, 0.95], to: [58.4, 2.3, 7.2, 64.4, 7.6, 1.6, 0.86] },
      { t: 2.6, at: (q, _, c) => { const a = k.a, x = E[0] + Math.cos(a - 0.62) * 3.4, z = Math.sin(a - 0.62) * 3.4; vset(c.eye, x, 8.9 - 0.2 * q, z); const M = PLACE.L.keeper.body.mat, h = [M[12] + M[0] * 0.6, 8.45, M[14] + M[2] * 0.6]; c.yaw = Math.atan2(h[2] - z, h[0] - x), c.pitch = Math.atan2(h[1] - c.eye[1], len2(h[0] - x, h[2] - z)), c.fov = 0.7; } }, // prettier-ignore
      { t: 3.4, eyes: true, look: () => [EYEC[0], 6.6, 0], pull: 4 },
    ],
    beats: [
      [3.5, () => { k.st = "stare"; sfx("eyeKeeper", keeperMid(), 1); }],
      [5.0, () => eyeToll("eye.keeper")],
      [6.1, () => { k.st = "swing"; sfx("eyeGrind", EYEC, 1); scoreHit("reveal"); }, true],
      [6.2, () => (R.sweepTo = true), true],
    ],
    tick: undefined,
    done: () => keeperGo("track"),
  }); // prettier-ignore
  void on;
}
function keeperGo(st) {
  const R = EYEX, k = R.k; // prettier-ignore
  R.boss = "on";
  R.held = true;
  R.sweepTo = false;
  k.st = st;
  k.t = 0;
  if (st === "track") score("boss", 1.5);
  if (st === "dark") (sfx("eyeSlat", EYEC, 1), hudTell("The shutter falls. Now it listens.", 3.5));
  if (st === "sweep") (sfx("eyeGrind", EYEC, 1), (k.n = 0), (k.dir = Math.random() < 0.5 ? 1 : -1));
  if (st === "hunt") {
    Object.assign(k, { n: 0, sw: null, rest: 1.4, dir: k.dir || 1, burn: 0 });
    sfx("eyeKeeper", keeperMid(), 1), score("hunt", 1.5); // prettier-ignore
    hudTell(R.toldH ? "It lets go of the lamp." : "It lets go of the lamp, and comes for you itself. The light turns alone now. It burns whoever it finds.", R.toldH ? 2.5 : 6);
    R.toldH = true;
  }
}
function keeperAgain() {
  const R = EYEX, k = R.k, f = k.f; // prettier-ignore
  if (!f) return ((R.boss = ""), 0);
  f.hp = Math.max(f.hp, Math.ceil(f.hp / 12) * 12);
  for (const g of PLACE.L.guards) ((g.hot = 0), (g.at[1] = 0));
  // (two mirrors at least)
  R.mirrors.slice(1).forEach(M => { if (M.gone && R.mirrors.slice(1).filter(q => !q.gone).length < 2) ((M.gone = false), (M.glass.hidden = false)); if (!M.gone) eyeMirrorTurn(M, 0); }); // prettier-ignore
  Object.assign(k, { low: 0, out: 0, sw: null, tilt: 0, swipe: 0, eye: 1 });
  R.gate = 1;
  keeperGo("track");
}
// one frame of the lamp in its hands
function keeperTurn(dt) {
  const R = EYEX, k = R.k, f = k.f, b = BODY, pace = EYES.lever === "pin" ? 0.6 : EYES.lever ? 0.8 : 1, hp = f.hp, dx = b.x - EYEC[0], dz = b.z, r = len2(dx, dz), to = Math.atan2(dz, dx); // prettier-ignore
  k.t += dt;
  let tx = 0.115, ty = 0.15, rate = 0, pitch = -Math.atan2(EYEC[1] - 1.0, Math.max(r, 4)); // prettier-ignore
  const off = eyeOff(to, R.yaw);
  let gate = 1;
  if (stageHolds()) rate = 0;
  else if (k.st === "track") {
    // after you, a little slower than you run
    rate = clamp(off * 1.7, -1, 1) * (hp > 24 ? 0.34 : 0.4) * pace;
    if (k.t > (hp > KEEP_HALF ? 20 : 11)) keeperGo(hp > KEEP_HALF ? "sweep" : k.last === "hunt" && hp <= 12 ? "dark" : "hunt");
  } else if (k.st === "sweep") {
    // round and round, tall: get behind something and go round with it, or stand close in under her
    ty = 0.42, pitch = -0.36, rate = 0.95 * pace * k.dir * Math.min(1, k.t / 1.2); // prettier-ignore
    if (Math.floor((k.n += Math.abs(rate) * dt) / 6.283) >= 2) keeperGo("track");
  } else if (k.st === "hunt") {
    // the lamp goes round by itself, always at the same pace; the keeper is off its handles and swings at you on its chain
    pitch = -0.6, ty = 0.32, rate = 0.5 * k.dir; // prettier-ignore
    keeperHunt(dt, to, r);
  } else if (k.st === "dark") {
    gate = 0;
    // it hears you: a click, half a second, and it looks there
    k.flash = Math.max(0, (k.flash || 0) - dt);
    k.wait = Math.max(0, (k.wait || 0) - dt);
    const loud = SNEAK.loud > 3 || FIGHT.t - (R.shotAt ?? -9) < 0.3 || (b.pace > 1.4 && b.low < 0.5);
    if (loud && !k.flash && !k.wait) ((k.wait = 1.9), (k.flash = 1.85), (k.to = to), (k.rr = r), sfx("eyeClick", EYEC, 1), sfx("eyeNear", null, 0.5));
    if (k.flash > 0) {
      const d = eyeOff(k.to, R.yaw);
      R.yaw = eyeOff(R.yaw + clamp(d, -6 * dt, 6 * dt), 0);
      pitch = -Math.atan2(EYEC[1] - 1.0, Math.max(k.rr, 4));
      gate = k.flash < 1.25 ? 1 : 0;
      if (gate && !k.shone) ((k.shone = true), sfx("eyeOn", null, 0.8));
    } else k.shone = false;
    if (k.t > 26) ((k.last = "dark"), keeperGo("track"));
  } else if (k.st === "fell") {
    // on the floor, everything open; the lamp hangs loose and swings
    rate = 0.12 * Math.sin(k.t * 1.3), pitch = -0.1, ty = 0.2, (k.out *= Math.exp(-dt * 0.6)); // prettier-ignore
    k.low = Math.min(6.55, k.low + (k.v = (k.v || 0) + 12 * dt) * dt);
    k.tilt = Math.min(0.55, k.tilt + dt * 0.9);
    if (k.low >= 6.55 && !k.thump) ((k.thump = true), sfx("slam", keeperMid(), 1), sfx("clank", keeperMid(), 1), stageShake(0.6, 0.7), scoreHit("blow"));
    if (k.t > 7.5) (keeperGo("rise"), sfx("eyeGrind", keeperMid(), 1));
  } else if (k.st === "rise") {
    rate = 0;
    k.low = Math.max(0, k.low - 3.4 * dt), k.out *= Math.exp(-dt * 3), k.tilt = Math.max(0, k.tilt - dt * 0.5), pitch = R.pitch; // prettier-ignore
    if (k.low <= 0) ((k.out = 0), keeperGo(hp > KEEP_HALF ? "sweep" : "hunt"));
  }
  R.gate = gate;
  R.rate += (rate - R.rate) * Math.min(1, dt * 5);
  R.yaw = eyeOff(R.yaw + R.rate * dt, 0);
  const w = Math.min(1, dt * 3.5);
  R.pitch += (pitch - R.pitch) * w, R.tx += (tx - R.tx) * w, R.ty += (ty - R.ty) * w; // prettier-ignore
  if (Math.abs(R.rate) > 0.1 && (k.tick = (k.tick || 0) - dt * Math.abs(R.rate)) <= 0) ((k.tick = 0.17), sfx("eyeGear", EYEC, 0.6));
  // it goes round on its ring, behind the light
  if (k.st !== "fell" && k.st !== "rise" && k.st !== "hunt") {
    // now and then it changes hands: then it hangs on the other side of the light, and a mirror that was turned at it looks past it
    if (k.st === "track" && (k.sideT = (k.sideT || 0) + dt) > (hp > KEEP_HALF ? 10 : 8) && !R.mirrors.some(q => q.burn > 0.1)) ((k.sideT = 0), (k.side = -k.side), sfx("eyeKeeper", keeperMid(), 0.8));
    k.out *= Math.exp(-dt * 3);
    const want = R.yaw + KEEP_OFF * k.side;
    k.a = eyeOff(k.a + clamp(eyeOff(want, k.a), -1.9 * dt, 1.9 * dt), 0);
    keeperNear(dt, r);
  }
  // what a mirror gives back
  const B = PLACE.L.back, M = B.from; // prettier-ignore
  for (const q of R.mirrors.slice(1)) {
    if (q.gone) continue;
    const lit = q === M && q.on > 0.35, side = q.i === 1 ? 1 : q.i === 2 ? -1 : 0, a = Math.atan2(q.at[2], q.at[0] - EYEC[0]); // prettier-ignore
    // it finds the keeper only if that hangs where the glass was turned to: over her left side, or her right
    if (lit && side && q.k === 1 && !["fell", "rise", "hunt"].includes(k.st) && Math.abs(eyeOff(k.a, a + KEEP_OFF * side)) < 0.42) {
      const n = eyeNormal(q.at, keeperMid());
      for (let i = 0; i < 3; i++) q.n[i] += (n[i] - q.n[i]) * Math.min(1, dt * 7);
      vunit3(q.n), eyeMirrorPut(q);
      if ((q.burn = (q.burn || 0) + dt) > 0.6) { keeperHit(q); break; } // prettier-ignore
    } else q.burn = Math.max(0, (q.burn || 0) - dt);
    // glass does not stand the light for long: it ticks, it spits, it goes. No place to stay behind
    q.hot = Math.max(0, (q.hot || 0) + (lit ? dt : -dt * 0.35));
    if (q.hot > 2.4 && lit && Math.random() < dt * 24) fxSpark(q.at[0], q.at[1] + Math.random() * 1.6 - 0.8, q.at[2], -q.n[0], 1, -q.n[2], 2, 0.6);
    if (q.hot > 2.4 && !q.tick) ((q.tick = true), sfx("eyeSizzle", q.at, 1), !R.toldG && ((R.toldG = true), hudTell("The glass is ticking. It won't stand that for long.", 3)));
    if (q.hot < 1) q.tick = false;
    if (q.hot > 5.5) eyeMirrorBreak(q);
  }
  // cover does not last for ever
  for (const g of PLACE.L.guards) {
    const on = gate && k.st === "track" && eyeIn(PLACE.L.beam, g.at[0], 1.4, g.at[2]) < 1;
    g.hot = Math.max(0, (g.hot || 0) + (on ? dt : -dt * 0.4));
    if (g.hot > 3 && on && Math.random() < dt * 20) fxSpark(g.at[0], 1.5 + Math.random() * 0.7, g.at[2] + 2 * Math.random() - 1, 0, 1, 0, 2, 0.6);
    if (g.hot > 5.5 && g.at[1] > -1.2) ((g.at[1] = Math.max(-1.2, g.at[1] - dt * 0.8)), !g.sag && ((g.sag = true), sfx("eyeMelt", g.at, 1)));
  }
}
// stay close in under the lamp and it comes down its chain to fetch you: that is the way to reach it with your hands, too
function keeperNear(dt, r) {
  const R = EYEX, k = R.k; // prettier-ignore
  k.close = clamp((k.close || 0) + (r < 6.6 && BODY.y < 2 ? dt : -dt * 1.5), 0, 3.4);
  const down = k.close > 2.6 || k.swipe > 0;
  if (down && !k.down) ((k.down = true), sfx("eyeArm", keeperMid(), 1));
  if (k.down) {
    const a = Math.atan2(BODY.z, BODY.x - EYEC[0]);
    k.a = eyeOff(k.a + clamp(eyeOff(a, k.a), -3.1 * dt, 3.1 * dt), 0);
  }
  if (!down) k.down = false;
  k.low += clamp((k.down ? 5.2 : 0) - k.low, -3.2 * dt, 4.6 * dt);
  if (k.low > 4.7 && !(k.swipe > 0) && k.down) ((k.swipe = 1.6), (k.did = false), sfx("eyeArm", keeperMid(), 1));
  if (k.swipe > 0) {
    k.swipe -= dt;
    if (k.swipe < 0.45 && !k.did) {
      k.did = true;
      const M = keeperMid();
      if (len2(BODY.x - M[0], BODY.z - M[2]) < 2.9 && BODY.low < 0.6 && fightHurt(1, [...M])) stageShake(0.4, 0.4);
    }
    if (k.swipe <= 0) ((k.swipe = 0), (k.close = 0.6));
  }
}
function eyeMirrorBreak(M) {
  (M.gone = true), (M.burn = 0), (M.glass.hidden = true);
  sfx("eyeCrack", M.at, 1);
  for (let i = 0; i < 22; i++) fxSpark(M.at[0], M.at[1], M.at[2], M.n[0], 0.6, M.n[2], 4, 0.7);
}
// its second way: off the ring's leash. It aims (a chime, both arms up: a good second), then swings straight through the spot where you stood, low over the floor, and back.
// Step aside, not back. A mirror stops it; a screen goes over; and if the lamp that turns alone finds it down there, it burns like anybody
function keeperHunt(dt, to, r) {
  const R = EYEX, k = R.k; // prettier-ignore
  let q = k.sw;
  if (!q) {
    k.low += clamp(2.4 - k.low, -3 * dt, 3 * dt), (k.out *= Math.exp(-dt * 3)), (k.tilt *= Math.exp(-dt * 4));
    k.a = eyeOff(k.a + clamp(eyeOff(to, k.a), -1.5 * dt, 1.5 * dt), 0);
    if ((k.rest -= dt) > 0 || Math.abs(eyeOff(to, k.a)) > 0.5) return;
    if (k.n >= 4) return ((k.last = "hunt"), keeperGo("track"));
    k.n++;
    k.burn = 0;
    k.sw = q = { t: 0, wind: 1.15, hit: 0, far: 0 };
    sfx("eyeKeeper", keeperMid(), 1), sfx("eyeArm", keeperMid(), 0.7); // prettier-ignore
  }
  q.t += dt;
  if (q.t < q.wind) {
    // (it still follows you for the first part of it, then it has made up its mind)
    if (q.t < q.wind - 0.35) k.a = eyeOff(k.a + clamp(eyeOff(to, k.a), -1.6 * dt, 1.6 * dt), 0);
    k.low += (3.2 - k.low) * Math.min(1, dt * 4), k.out += (-1 - k.out) * Math.min(1, dt * 4), k.tilt += (-0.35 - k.tilt) * Math.min(1, dt * 4); // prettier-ignore
    if (q.t + dt >= q.wind) {
      const c = Math.cos(k.a), s = Math.sin(k.a); // prettier-ignore
      // as far as the wall, or the mirror that stands in the way
      q.far = Math.min(c > 0 ? 11 / c : c < 0 ? -11 / c : 99, s ? 10.6 / Math.abs(s) : 99, r + 3) - KEEP_R;
      for (const M of R.mirrors.slice(1)) { const x = M.at[0] - EYEC[0], z = M.at[2], d = x * c + z * s; if (!M.gone && d > 0 && Math.abs(x * s - z * c) < 1.7 && d - 1.9 - KEEP_R < q.far) ((q.far = d - 1.9 - KEEP_R), (q.stop = M)); } // prettier-ignore
      q.far = Math.max(0.4, q.far);
      sfx("eyeGrind", keeperMid(), 0.7), sfx("eyeArm", keeperMid(), 1); // prettier-ignore
    }
    return;
  }
  const u = (q.t - q.wind) / 0.85, back = u > 1, w = back ? Math.max(0, 1 - (u - 1) / 1.7) : u; // prettier-ignore
  k.out = lerp(-1, q.far, back ? smooth(w) : Math.sin((w * Math.PI) / 2));
  const at = KEEP_R + k.out;
  k.low = lerp(3.2, 6.15, smooth(clamp((at - 4.6) / 2.6, 0, 1)) * (back ? smooth(w) : 1));
  k.tilt = lerp(-0.35, 0.5, clamp(u * 2, 0, 1)) * (back ? w : 1);
  const m = keeperMid();
  if (!q.hit && !back && len2(BODY.x - m[0] - Math.cos(k.a) * 0.6, BODY.z - m[2] - Math.sin(k.a) * 0.6) < 1.35 && BODY.y < 2) {
    q.hit = 1;
    if (fightHurt(1, [...m])) (stageShake(0.5, 0.5), sfx("slam", m, 0.8));
  }
  for (const g of PLACE.L.guards) if (g.at[1] > -0.1 && !back && len2(g.at[0] - m[0], g.at[2] - m[2]) < 1.5) ((g.at[1] = -1.2), sfx("clank", g.at, 1), stageShake(0.3, 0.3));
  if (back && !q.clang) ((q.clang = 1), q.stop && (sfx("clank", q.stop.at, 1), stageShake(0.25, 0.3)));
  // the light finds it
  if (m[1] < 2.6 && eyeLitBy(PLACE.L.beam, m[0], m[1] + 0.6, m[2])) {
    if (!k.burn) sfx("eyeSizzle", m, 1);
    if ((k.burn += dt) > 0.22) return keeperDrop(7, "The light doesn't know it either. It burns, and lets go.");
  }
  if (u > 2.7) ((k.sw = null), (k.rest = 0.9), (k.tilt = 0));
}
function keeperHit(M) {
  eyeMirrorBreak(M);
  keeperDrop(9, EYEX.toldF ? "It is down." : "Its own light. It falls. Quick, before it is up again.");
  EYEX.toldF = true;
}
// it lets go and falls: n off it, and seven seconds in which you can get at it
function keeperDrop(n, words) {
  const R = EYEX, k = R.k, f = k.f; // prettier-ignore
  sfx("eyeSizzle", keeperMid(), 1);
  scoreHit("blow");
  keeperGo("fell");
  Object.assign(k, { v: 0, thump: false, swipe: 0, close: 0, down: false, sw: null, burn: 0 });
  // (never onto the stair)
  const a = Math.atan2(Math.sin(k.a), Math.cos(k.a));
  if (a > 1.05 && a < 2.1) k.a = a < 1.57 ? 1.05 : 2.1;
  f.hp -= n;
  hudTell(words, 3);
  if (f.hp <= 0) keeperWon();
}
function keeperWon() {
  const R = EYEX, k = R.k; // prettier-ignore
  if (R.boss === "won") return;
  R.boss = "won";
  Object.assign(R, { held: false, gate: 1, pace: 0.45 });
  Object.assign(k, { st: "sit", eye: 0.6, swipe: 0, v: 0 });
  if (k.f) ((k.f.dead = true), (k.f.off = true));
  EYES.boss = "rest";
  PLACE.L.gateStop(false);
  PLACE.L.gate.hidden = true;
  sfx("eyeSlat", [66, 1, 7.3], 1);
  score("grief", 3);
  scoreHit("win");
  eyeLater(2.5, () => hudTell("It does not get up. One arm goes on wiping, slowly, a glass that is not there.", 5));
  eyeFact("keeper", "rest");
  EYES.z = 8;
  saveNow();
}
function keeperUses() {
  const R = EYEX, S = EYES, at = () => { const m = keeperMid(); return [m[0], 0.95, m[2]]; }; // prettier-ignore
  const near = 2.9, fell = () => R.boss === "on" && R.k.st === "fell" && R.k.thump; // prettier-ignore
  eyeUse(at, () => (fell() && !(S.cloth && R.k.f.hp <= 18) ? "Tear at the wires in its back" : ""), () => { if (!fell()) return; sfx("eyeCrack", at(), 0.6); fxSparks(at(), [0, 1, 0], 14); R.k.f.hp -= eyeHas("tinker") ? 10 : 8; R.k.f.hp <= 0 && keeperWon(); }, { near, secs: () => (eyeHas("tinker") || eyeHas("hauler") ? 1 : 1.5) }); // prettier-ignore
  eyeUse(at, () => (fell() && S.cloth && R.k.f.hp <= 18 ? "Put the clean cloth in its hand" : ""), () => { if (!fell()) return; S.cloth = 2; sfx("cloth", at(), 1); keeperWon(); eyeLater(0.5, () => hudTell("It stops. It holds the cloth. It folds it, in eight.", 4.5)); }, { near, secs: 0.6 }); // prettier-ignore
  eyeUse(at, () => (R.boss === "won" && S.boss === "rest" && !S.end && R.k.low > 6 ? "Put it out" : ""), () => { S.boss = "down"; eyeFact("keeper", "down"); R.k.eye = 0; sfx("droneDie", at(), 0.8); hudTell("The arm stops where it is.", 3.5); }, { near, secs: 1 }); // prettier-ignore
}

// ===== the lens ======
// what you see through it: the picture in a round hole, with the glass's own faults
function eyeHole(on) {
  let e = document.getElementById("eyehole");
  if (!e) {
    e = document.createElement("div");
    e.id = "eyehole";
    e.style.cssText = "position:fixed;inset:0;z-index:4;pointer-events:none;display:none;background:radial-gradient(circle at 50% 50%, transparent 0 37vmin, rgba(150,90,30,.35) 38.2vmin, rgba(20,12,8,.95) 39.4vmin, #000 41vmin), radial-gradient(circle at 44% 40%, rgba(255,220,170,.07), transparent 30vmin)";
    document.body.appendChild(e);
  }
  e.style.display = on ? "block" : "none";
}
function eyeSkyOn(side) {
  const R = EYEX;
  if (!side) return ((R.view = ""), (PLACE.space = null), eyeHole(false));
  (R.view = side), (PLACE.space = R.space), R.sky.show(side), eyeHole(true); // prettier-ignore
}
const eyeShut = () => { eyeSkyOn(""); EYEX.over = false; EYEX.lookAt = 0; EYEX.pitch = EYE_DOWN; }; // prettier-ignore
// ahead of her: where people are. One window, a woman, a curtain
function eyeViewFleet(answer, then) {
  const R = EYEX, L = PLACE.L, w = R.woman; // prettier-ignore
  L.curtain.at[2] = 0;
  score("wonder", 2);
  eyeSkyOn("alive");
  const far = x => () => { eyeSkyOn("far"); L.farLamp.on = L.farOut.on = 1; }; // prettier-ignore
  const shots = answer
    ? [{ t: 5.4, space: "world", from: [0, 0, 0, 4100, 200, -430, 0.3], to: [0, 0, 0, 4100, 250, -470, 0.13], start: () => eyeSkyOn("alive"), dark: true, hand: 0.3 }]
    : [
        { t: 5, space: "world", from: [0, 0, 0, 5000, 60, 400, 0.95], to: [0, 0, 0, 4500, 60, -150, 0.5], start: () => eyeSkyOn("alive"), dark: true, hand: 0.3 },
        { t: 3.6, space: "world", from: [0, 0, 0, 4100, 160, -420, 0.26], to: [0, 0, 0, 4100, 190, -440, 0.08], dark: true, hand: 0.3 },
        { t: 8.4, from: [291.2, 2.1, -1.4, 306, 1.62, 0.1, 0.34], to: [291.2, 2.1, -1.2, 306, 1.62, 0.1, 0.135], start: far(), dark: true, hand: 0.5 },
      ]; // prettier-ignore
  stagePlay({
    id: answer ? "eyeanswer" : "eyefleet", bars: false, shots,
    beats: answer
      ? [[0.4, () => (R.sky.answer = 0)], ...[1.6, 2.9, 4.2].flatMap(t => [[t, () => { R.sky.answer = 1; sfx("click", null, 0.4); }], [t + 0.85, () => (R.sky.answer = 0)]])]
      : [[10.6, () => w && personLook(w, [292, 2, -1.2])], [12.6, () => { R.curtain = 1; w && armHold(w, 1, [-0.3, 0.25, 0.35], [0, 0, 1], [0.8, -0.6, 0], 0.5, 0.8); sfx("cloth", null, 0.3); }], [15.4, () => { L.farLamp.on = 0.25; }]],
    done: () => { eyeShut(); R.curtain = 0; R.sky.answer = 0; then && then(); },
  }); // prettier-ignore
}
// and back, over the way everybody came: the dead ones, a lamp the colour of a match, and over it a mast
function eyeViewDead(answer, then) {
  const R = EYEX, G = [-5200, -110, -40]; // prettier-ignore
  score("dread", 2);
  eyeSkyOn("dead");
  R.sky.dead || (G[0] = -5200);
  const M = [G[0] - 40, G[1], G[2]];
  stagePlay({
    id: answer ? "eyerack" : "eyedead", bars: false,
    shots: answer
      ? [{ t: 5, space: "world", from: [0, 0, 0, M[0] + 60, M[1] + 20, M[2], 0.12], to: [0, 0, 0, M[0] + 60, M[1] + 6, M[2], 0.05], dark: true, hand: 0.4 }]
      : [
          { t: 4.4, space: "world", from: [0, 0, 0, -5200, 500, 900, 0.7], to: [0, 0, 0, -5200, 60, 60, 0.4], dark: true, hand: 0.4 },
          { t: 3.6, space: "world", from: [0, 0, 0, M[0] + 60, M[1] + 20, M[2], 0.2], to: [0, 0, 0, M[0] + 40, M[1] + 30, M[2], 0.12], dark: true, hand: 0.4 },
          { t: 5, space: "world", from: [0, 0, 0, M[0], M[1] + 30, M[2], 0.09], to: [0, 0, 0, M[0], M[1] + 215, M[2], 0.06], dark: true, hand: 0.4 },
        ],
    beats: answer
      ? [[0.2, () => (R.wall = 0)], ...[0.7, 1.3, 1.9].map(t => [t, () => { sfx("eyeSlat", null, 0.4); }]), [3.2, () => hudTell("Along the side of her yard, one after another, small lights go on behind the ports. They stay on.", 5)]]
      : [[5.2, () => hudLine("")], [9.4, () => sfx("gatsing", null, 0.3)]],
    done: () => { eyeShut(); then && then(); },
  }); // prettier-ignore
}
const eyeMine = () => EYEX.boss === "won";
function eyeLensLook() {
  const L = PLACE.L;
  L.lens.hidden = true;
  L.dead.hidden = EYES.lens === "whole" || EYES.lens === "cracked" || EYES.lens === "none";
}
// her lamp goes out. For good
function eyeDark(how) {
  const R = EYEX, S = EYES; // prettier-ignore
  S.dark = 1;
  R.lit = 0;
  R.rate = 0;
  sfx("lightsOut", EYEC, 1);
  sfx("eyeSlat", EYEC, 0.6);
  score("none", 2.5);
  for (const f of R.foes) if (!f.dead) f.blind = Math.max(f.blind || 0, 5);
  void how;
}
function eyeEnd(end, lens) {
  const S = EYES;
  if (S.end) return;
  S.end = end;
  S.lens = lens;
  eyeFact("end", end);
  eyeFact("lens", lens);
  if (end === "burnt") (typeof folkToll === "function" && folkToll(-2), factSet("ring.debt", (fact("ring.debt") || 0) + 1));
  eyeLensLook();
  PLACE.doors.wicket.locked = false;
  hudLine("Go back to the tug");
  EYES.z = 8;
  typeof saveNow === "function" && !stageHolds() && saveNow();
}
function eyeLensUses() {
  const R = EYEX, S = EYES, D = PLACE.doors; // prettier-ignore
  // the eyepiece hangs under the back of the lamp and goes round with it: she is held still while you look
  const at = [0, 0, 0], piece = () => vset(at, EYEC[0] - Math.cos(R.yaw) * 2.85, 4.62, -Math.sin(R.yaw) * 2.85); // prettier-ignore
  const free = () => eyeMine() && !S.end && BODY.y > 2.4 && !stageHolds();
  eyeUse(piece, () => (free() && !S.saw ? "Look through her" : free() && S.saw === 1 ? "Turn her round, and look back" : ""), () => {
    R.over = true;
    if (!S.saw) {
      eyeToll("eye.lens");
      eyeViewFleet(false, () => { S.saw = 1; hudTell("Nine thousand metres of nothing, and then somebody's evening. You can hear yourself breathe.", 5.5); });
    } else eyeViewDead(false, () => {
      S.saw = 2;
      eyeFact("saw");
      if (typeof ringLearn === "function") ringLearn("mast", "A mast on her yard. Every collar listens to that. Break it, and they have nothing to hear.");
      eyeLater(6.5, () => !S.end && hudTell("The lens sits in four clamps. The feed has a lever. The shutter has a key, worn bright by somebody's thumb.", 6));
      hudLine("Take the lens. Or don't");
    });
  }, { near: 2.6 }); // prettier-ignore
  const side = (a, y, r) => () => [EYEC[0] + Math.cos(R.yaw + a) * r, y, Math.sin(R.yaw + a) * r];
  const ready = () => free() && S.saw === 2;
  // 1: it comes out of her
  eyeUse(side(0.75, 5.0, 2.7), () => (ready() ? "Undo the clamps: take the lens" : ""), () => {
    eyeDark("took");
    sfx("clank", EYEC, 1);
    eyeEnd("took", "whole");
    eyeLater(1.6, () => eyeToll("eye.took"));
    eyeLater(2.2, () => hudTell("It weighs as much as a person who sleeps. Out ahead, nobody notices. Not tonight.", 5.5));
  }, { near: 2.7, secs: () => (eyeHas("tinker") ? 1.6 : 3) }); // prettier-ignore
  // 2: all she has, at once
  eyeUse(side(-0.9, 4.7, 2.7), () => (ready() ? "Open the feed all the way: burn it out" : ""), () => {
    R.over = true;
    R.flare = 0.001;
    sfx("eyeGrind", EYEC, 1), sfx("eyeNear", null, 1), scoreHit("turn"); // prettier-ignore
    hudTell("Eyes shut.", 2.5);
    eyeLater(3.1, () => {
      sfx("eyeCrack", EYEC, 1), sfx("blast", EYEC, 0.8), stageShake(0.8, 1); // prettier-ignore
      R.flare = 0;
      R.over = false;
      eyeDark("burnt");
      eyeEnd("burnt", "none");
      for (let i = 0; i < 40; i++) fxSpark(EYEC[0] + Math.cos(R.yaw) * 2, EYEC[1], Math.sin(R.yaw) * 2, Math.cos(R.yaw), 0.4, Math.sin(R.yaw), 7, 1.4);
      eyeLater(1.6, () => eyeToll("eye.burnt"));
    });
  }, { near: 2.7, secs: 1.6 }); // prettier-ignore
  // 3: she was made to say things
  eyeUse(side(Math.PI, 4.1, 2.35), () => (ready() ? "Put your thumb on the shutter key" : ""), () => talkOpen({ id: "eyekey", name: "The shutter key", voice: "", at: [...at] }, {
    start: "a",
    nodes: {
      a: { say: ["Long and short. Whoever looks this way will see it. One time, then the glass is done for."], opts: [
        ["Ahead, to the living. Three long: people are here", "", () => eyeSignal("fleet")],
        ["Back, on the side of her yard. Four letters: mast", "", () => eyeSignal("rack")],
        ["Take your thumb off it", ""],
      ] },
    },
  }), { near: 2.4 }); // prettier-ignore
  void D;
}
function eyeSignal(who) {
  const R = EYEX, S = EYES; // prettier-ignore
  R.over = true;
  S.signal = who;
  eyeFact("signal", who);
  eyeLater(0.2, () => {
    R.blink = who === "fleet" ? [0.9, 0.9, 0.9] : [0.9, 0.9, 0.25, 0.7, 0.25, 0.25, 0.25, 0.9]; // (mast, in the old way of saying it)
    R.blinkT = 0;
    R.sendTo = who === "fleet" ? 0 : Math.PI;
  });
  // (she hears the key through your ring)
  eyeLater(1.6, () => typeof ringSay === "function" && ringSay("What's that clicking."));
  const secs = who === "fleet" ? 4.8 : 6.6;
  eyeLater(secs, () => (who === "fleet" ? eyeViewFleet : eyeViewDead)(true, () => {
    sfx("eyeCrack", EYEC, 1);
    eyeDark("third");
    eyeEnd("third", "cracked");
    hudTell(who === "fleet" ? "Three long. From somebody. Then the glass goes, from one side to the other." : "They can read. Then the glass goes, from one side to the other.", 6);
    eyeLater(4, () => eyeToll("eye.third"));
  })); // prettier-ignore
}

// ===== who lives off her: Dagg, who runs the strippers; Senn, who looked into the lamp once and has counted it ever since =====
FOLK.dagg = { voice: "deep", name: "Dagg", look: { h: 1.79, fat: 0.35, broad: 1.1, build: 2, skin: 5, hair: [0.42, 0.4, 0.38], style: "short", chin: "square", nose: "broken", old: true, beard: "short", top: "apron", suit: DYE.umber, under: DYE.ash, patch: DYE.rust, dark: DYE.ink, side: 1, goggles: true, glove: "full", knees: true } }; // prettier-ignore
FOLK.senn = { voice: "woman", name: "Senn", look: { h: 1.64, fat: -0.4, broad: 0.94, fem: true, skin: 11, hair: [0.5, 0.48, 0.46], style: "bun", chin: "pointed", nose: "straight", gaunt: 0.4, top: "jersey", suit: DYE.wine || DYE.rust, under: DYE.sand, patch: DYE.umber, dark: DYE.ink, side: -1, scarf: DYE.ash, wraps: true } }; // prettier-ignore
FOLK.eyewoman = { voice: "woman", name: "A woman", look: { h: 1.66, fat: 0.1, broad: 0.98, fem: true, skin: 3, hair: [0.24, 0.16, 0.12], style: "bun", chin: "round", nose: "straight", top: "jersey", suit: DYE.sand, under: DYE.teal, patch: DYE.umber, dark: DYE.mud, side: 1 } }; // prettier-ignore
addLife("eye", () => {
  const sit = (x, z, yaw, h = 0.45) => ({ x, z, yaw, seat: { x, z, h, yaw }, arms: ["lap", "lap"] });
  return {
    people: [
      { id: "dagg", ...FOLK.dagg, ...sit(7.2, 8.7, Math.PI) },
      { id: "senn", ...FOLK.senn, ...sit(3.2, 8.4, -0.3, 0.45) },
      { id: "eyewoman", ...FOLK.eyewoman, x: 307, z: 0.35, yaw: Math.PI - 0.5 },
    ],
    furniture: [{ kind: "stool", at: [3.2, 0, 8.4], yaw: 0 }].filter(() => false),
    keeps: { eye: { save: () => eyeSave(), load: v => { if (!v) return; EYES = Object.assign(eyeKept(), v); eyeReady0(); } } }, // prettier-ignore
    scenes: {},
  };
});
// a save is read after the place stands: what it says is put into it
function eyeReady0() {
  if (PLACE.id !== "eye" || !EYEX.mirrors) return;
  PLACE.space = EYEX.space;
  PLACE.uses.length = 0;
  for (const f of EYEX.foes) foeAway(f);
  eyeReady();
  if (EYES.z >= 8 && EYES.boss) EYEX.pace = 0.45;
}
const eyeBy = tree => {
  for (const n of Object.values(tree.nodes)) {
    const run = n.run, id = n.by; // prettier-ignore
    n.run = () => {
      const p = id && eyeWho(id);
      if (p && TALK.person !== p) ((TALK.person = p), bodyGaze(p.head, 1.6, 0, -0.1, 2.4));
      if (run) run();
    };
  }
  return tree;
};
function eyeCampTalk() {
  const R = EYEX, S = EYES, deal = () => { R.crew = S.crew = "deal"; eyeFact("crew", "deal"); if (!S.goggles) ((S.goggles = 1), (R.goggles = true)); sfx("pickup", null, 0.8); }; // prettier-ignore
  const asks = [
    ["What are you doing here?", "what", null, { need: () => !R.a1 }],
    ["How long does it take to come round?", "count", null, { need: () => !R.a2 }],
    ["Who's minding that lamp?", "minds", null, { need: () => !R.a3 }],
    ["I'll put it out. Then you can work the whole hall standing up", "deal"],
    ["Eleven of you were here once. She counted. I'd like her to stop at that", "choir", null, { need: () => isFrom("choir"), tag: "Child of the choir" }],
    ["Your screens are hung wrong. You're cooking whoever stands on the left", "tinker", null, { need: () => isFrom("tinker") || isFrom("hauler"), tag: isFrom("tinker") ? "Tinker" : "Hauler" }],
    ["This is somebody's ship. You know what that is called", "guard", null, { need: () => isFrom("guard") || isFrom("fallen"), tag: isFrom("guard") ? "Guard" : "Fallen house" }],
    ["I'm going through that door", "go"],
  ]; // prettier-ignore
  return eyeBy({
    start: "start",
    nodes: {
      start: { by: "dagg", say: ["Shut that. It gets in.", "...That's Toll's iron on your neck. So she's run out of people she likes."], opts: asks },
      what: { by: "dagg", run: () => (R.a1 = 1), say: ["Silver. It's on the back of every mirror in here, thin as breath. You scrape, you melt, you eat.", "A tin takes two weeks. In a good week nobody forgets to duck."], opts: asks },
      count: { by: "senn", run: () => (R.a2 = 1), say: ["Fifteen. It's on the wall by my hand at one. Then it goes and looks at other people.", "You'll hear it before. Like water, before it's hot."], next: "count2" },
      count2: { by: "dagg", say: ["She looked into it. Once. Now she's the only one here who's never late."], opts: asks },
      minds: { by: "senn", run: () => (R.a3 = 1), say: ["Something with soft feet and long arms. It took my gloves. Then I found them in the hall, mended.", "I don't think it's angry. I think we're dirt."], opts: asks },
      deal: { by: "dagg", say: ["You. Put it out. We've been here two years and we've lost four to that hall.", "Fine. I tell mine to look the other way. They're good at that. And take these, you've eyes like a child."], run: deal, next: "deal2" },
      deal2: { by: "senn", say: ["If it stops. Come and tell me. I'd not notice, I'd only think I was dead."], opts: [["I'll tell you", ""], ["You'll be the first to know", ""]] },
      choir: { by: "senn", say: ["Eleven. Then nine. Then us.", "You people sing when someone goes. ...Nobody did. Do it, when it's dark. I'll know what it's for.", "Dagg. Let them through."], run: () => { deal(); S.sing = 1; }, next: "deal2" }, // prettier-ignore
      tinker: { by: "dagg", say: ["On the left. That's Ruk. Ruk always stands on the left.", "Two years, and nobody. ...Go on. I'll say you're with me. Mind the lamp, it's got somebody."], run: deal, next: "deal2" },
      guard: { by: "dagg", say: ["Is it. Then whoever it is can come and say so.", "It's called eating. Go away."], opts: asks },
      go: { by: "dagg", say: ["Then you go as nobody's friend. They don't know you out there.", "Leave us the boots."], opts: [["You could tell them", "deal"], ["They won't see me", ""]] },
    },
  }); // prettier-ignore
}
// the bill, at the foot of the hall, with her lamp out
// how many of them you have killed
const eyeKills = () => new Set([...EYES.out, ...EYEX.foes.filter(f => f.dead && !f.off).map(f => f.post.id)]).size;
function eyeBillTalk() {
  const R = EYEX, S = EYES, dead = eyeKills(), bad = dead >= 2; // prettier-ignore
  const last = [
    ["Come with me. There's a stove, and somebody who snores", "out", null, { need: () => !bad }],
    ["Stay here. It's dark now, you know the way better than they do", "stays"],
    ["Sing her what they are owed", "sing", null, { need: () => isFrom("choir") && !S.sung, tag: "Child of the choir" }],
  ]; // prettier-ignore
  const first = S.end === "third" ? "It stopped. It said something first. I heard the shutter. It's never done that, not in all the time I've been." : "It stopped.";
  return eyeBy({
    start: bad ? "bad" : R.crew === "deal" ? "good" : "quiet",
    nodes: {
      bad: { by: "dagg", say: ["Don't.", `${dead === 1 ? "One" : dead === 2 ? "Two" : dead === 3 ? "Three" : dead === 4 ? "Four" : "All five"} of mine. For a piece of glass, for a woman in a chair.`, "I'm not going to do anything. I want you to know I thought about it."], next: "senn" },
      good: { by: "dagg", say: ["You did it. You actually. ...I'd got used to walking like a crab.", "Here. That's two weeks. Don't tell her I gave you anything."], run: () => { if (!S.paid) { S.paid = 1; typeof gearGive === "function" && gearGive(THINGS.tonic ? "tonic" : "tin", 1); } }, next: "senn" }, // prettier-ignore
      quiet: { by: "dagg", say: ["So it was you. I thought it had died of us.", "You went past all of mine and nobody's bleeding. I don't know if I'm grateful or if I should hire new people."], next: "senn" },
      senn: { by: "senn", say: [first, "I counted to fifteen, and it was fifteen, and there was nothing. I've been standing here at sixteen."], opts: last },
      sing: { by: "senn", run: () => ((S.sung = 1), sfx("eyeKeeper", null, 0.5)), say: ["...", "Eleven. Yes. That's all of them. Thank you."], opts: last },
      out: { by: "senn", say: ["Is it far.", "Doesn't matter. Give me your sleeve. Dagg, the pot's still on."], run: () => { S.senn = "out"; eyeFact("senn", "out"); } , next: "out2" }, // prettier-ignore
      out2: { by: "dagg", say: ["Take her, then. ...She likes to be told what colour things are."], opts: [["I'll tell her", ""]] },
      stays: { by: "senn", say: ["Yes. I do, don't I.", "First time anyone here needs me to walk in front."], run: () => { S.senn = "stays"; eyeFact("senn", "stays"); }, opts: [["Mind the boxes", ""]] }, // prettier-ignore
    },
  }); // prettier-ignore
}

// ===== every frame ======
function eyeTick(dt) {
  const R = EYEX, S = EYES, P = PLACE, L = P.L; // prettier-ignore
  if (!R.mirrors) return;
  R.t += dt;
  const was = R.where;
  R.where = eyeRoomIs() || R.where;
  if (R.later) for (const q of [...R.later]) if ((q[0] -= dt) <= 0) (R.later.splice(R.later.indexOf(q), 1), callSafe("eye later", q[1]));
  if (R.where !== was) eyeEnter(R.where, was);
  // what she does in a scene of the lens: burn up, or speak
  if (R.flare) ((R.flare += dt), (R.lit = 1 + R.flare * 0.5), (R.tx = Math.min(0.5, R.tx + dt * 0.12)), (R.ty = Math.min(0.6, R.ty + dt * 0.1)), (R.held = true));
  if (R.blink) {
    R.blinkT += dt;
    let t = R.blinkT - 1.0, lit = 0; // prettier-ignore
    R.held = true;
    R.yaw = eyeOff(R.yaw + clamp(eyeOff(R.sendTo, R.yaw), -2.4 * dt, 2.4 * dt), 0);
    R.pitch += (0 - R.pitch) * Math.min(1, dt * 3);
    for (const b of R.blink) { if (t > 0 && t < b) lit = 1; t -= b + 0.35; } // prettier-ignore
    if (lit !== R.gate) sfx("eyeClick", EYEC, 0.9);
    R.gate = lit;
    if (t > 0.1) ((R.blink = null), (R.gate = 1), (R.held = false));
  }
  // it turns round to you, in the scene where you meet
  if (R.boss === "intro") {
    const k = R.k, to = Math.atan2(BODY.z, BODY.x - EYEC[0]); // prettier-ignore
    if (R.sweepTo) ((R.yaw = eyeOff(R.yaw + clamp(eyeOff(to, R.yaw), -1.25 * dt, 1.25 * dt), 0)), (k.a = eyeOff(k.a + clamp(eyeOff(R.yaw - KEEP_OFF, k.a), -2 * dt, 2 * dt), 0)), (k.side = -1), (R.pitch += (-0.5 - R.pitch) * Math.min(1, dt * 1.2)));
    if (Math.floor(R.t * 3) !== R.gt && R.sweepTo) ((R.gt = Math.floor(R.t * 3)), sfx("eyeGear", EYEC, 0.8));
  }
  eyeTurn(dt);
  L.head.mat && (L.lens.mat ||= new Float32Array(16)).set(L.head.mat), (L.dead.mat ||= new Float32Array(16)).set(L.head.mat); // prettier-ignore

  // gears, by the light's own time
  for (const g of L.wheels) { const a = (g.a = (g.a || 0) + R.rate * dt * 1.6 * g.k), m = (g.mat ||= matMove(...g.at)), c = Math.cos(a), s = Math.sin(a); m[5] = c, m[6] = s, m[9] = -s, m[10] = c; } // prettier-ignore
  if (R.where === "gears" && (R.gearT = (R.gearT || 0) - dt * Math.abs(R.rate)) <= 0) ((R.gearT = 0.26), sfx("eyeGear", [86, 3, -21], 0.9));
  const lev = (L.lever.mat ||= matMove(...L.lever.at)), q = S.lever ? 0.7 : -0.5, cq = Math.cos(q), sq = Math.sin(q); // prettier-ignore
  lev[0] = cq, lev[1] = sq, lev[4] = -sq, lev[5] = cq; // prettier-ignore
  // the keeper, seen or not (it wipes the lamp whatever you do)
  if (R.where === "lamp" || R.where === "den" || R.boss === "intro") {
    const k = R.k;
    if (R.boss === "") ((k.st = "wipe"), (k.a = eyeOff(R.yaw - 0.55, 0)), (k.side = -1));
    keeperHands();
    keeperPose(dt);
  }
  eyeHalls(dt);
  eyeHeatDoors(dt);
  if (R.curtain) L.curtain.at[2] = Math.max(-2.2, L.curtain.at[2] - dt * (0.9 + 0.5 * Math.sin(R.t * 5)));
  if (FIGHT.place !== P) return;
  if (!R.made) {
    R.work ||= eyeMake();
    const t0 = performance.now();
    do if (R.work.next().done) R.made = true;
    while (!R.made && performance.now() - t0 < 2.2);
  }
  if (FIGHT.stats.shots !== R.shots) ((R.shots = FIGHT.stats.shots), (R.shotAt = FIGHT.t));
  if (R.busy) {
    const b = R.busy;
    if (len2(BODY.x - b.x, BODY.z - b.z) > 0.8 || FIGHT.down) R.busy = null;
    else {
      const k = Math.floor((b.t += dt) / 0.7);
      if (k !== b.k) ((b.k = k), sfx("rattle", b.at, 0.35), b.loud && noiseMake(b.at[0], b.at[2], b.loud, 0.4));
      if (b.t >= b.secs) ((R.busy = null), b.go());
    }
  }
  eyeBurn(dt);
  if ((R.where === "hall" || R.where === "cold") && R.made) eyeSees(dt);
  if (R.made && !R.crew && R.foes.some(f => f.awake && !f.dead)) ((R.crew = S.crew = "fought"), (R.woke = R.foes.find(f => f.awake && !f.dead).post.id + " in the " + R.where), eyeFact("crew", "fought"));
  eyeStory(dt);
}
function eyeEnter(now, was) {
  const R = EYEX, S = EYES, P = PLACE; // prettier-ignore
  const z = EYE_BACK.findIndex(q => BODY.x > q[1][0] && BODY.z > q[1][1] && BODY.x < q[1][2] && BODY.z < q[1][3]);
  if (z >= 0) R.zone = z;
  if (now === "hall" && !R.sawHall) {
    R.sawHall = true;
    // (she comes round when you have had time to take three steps and wonder)
    if (!S.dark) R.yaw = 2.42;
    R.crew !== "deal" && score("dread", 4);
  }
  if (now === "cold" && !S.frost && !R.toldC) ((R.toldC = true), hudTell("Nothing shines down here. Your breath stands in front of you.", 4));
  if (now === "walk" && was === "turn") ((R.warned = false), Math.abs(eyeOff(R.yaw, -Math.PI / 2)) > 1.1 && !S.end && (R.yaw = -2.75));
  if (now === "den" && !R.toldD) ((R.toldD = true), score("warm", 3), hudTell("Eleven cups, washed. Eleven pairs of boots. Someone has mended every glove that was ever left in this ship.", 6));
  if (now === "lamp" && R.boss === "" && was === "den") keeperMeet();
  if (now === "hall" && was === "lamp" && S.end) score("grief", 4);
  void P;
}
function eyeStory(dt) {
  const R = EYEX, S = EYES, P = PLACE, D = P.doors, up = R.foes.some(f => f.awake && !f.dead && !f.off), dagg = eyeWho("dagg"), senn = eyeWho("senn"); // prettier-ignore
  R.woman ||= eyeWho("eyewoman");
  if (!R.came && R.t > 1.2) ((R.came = true), doorSet(D.tail || D.lock, true));
  if (!R.said && R.t > 2.4 && !S.end && S.z < 1) ((R.said = true), stageTitle("The Long Look", "Her lamp still turns", 4), eyeToll("eye.in"), hudLine("Bring Toll the lens"));
  // the first time she finds you in the long hall
  if (R.where === "hall" && !R.sawBeam && !S.dark && Math.abs(eyeOff(R.yaw, Math.PI)) < 0.32) ((R.sawBeam = true), scoreHit("reveal"));
  if (R.where === "hall" && R.litN === 1 && !R.tollB) ((R.tollB = true), eyeLater(1.6, () => eyeToll("eye.beam")));
  if (!up && !FIGHT.down && BODY.ground && R.zone > S.z && !S.end) {
    S.z = R.zone;
    typeof ringSafe === "function" && ringSafe();
  }
  // the camp: he speaks when you come in
  if (R.where === "camp" && !R.met && dagg && !S.end && !R.crew && BODY.z > 4.2 && !TALK.on && !stageHolds()) {
    R.met = true;
    personLook(dagg, "you" in dagg ? dagg.you : [BODY.x, 1.6, BODY.z]);
    talkOpen(dagg, eyeCampTalk());
  }
  // by the time you come back they stand in the dark hall with one lamp
  if (S.end && !R.bill && dagg && senn && R.where !== "camp" && R.where !== "throat" && (R.where === "lamp" || R.where === "den" || BODY.x > 40)) {
    R.bill = 1;
    for (const [p, x, z, y] of [[dagg, 16.4, 4.9, -0.1], [senn, 16.8, 6.0, -0.2]]) (delete SCENES.actors[p.id], personPlace(p, x, z, y), Object.assign(p, { sitting: false, seat: null, over: 0 }), armRest(p, 0, 0.2), armRest(p, 1, 0.2)); // prettier-ignore
    P.L.lantern.hidden = false;
    P.L.lanternLamp.on = 1;
    R.peace = R.crew !== "fought";
    // who is left of them: friends stand about, enemies have one more thing to say
    let n = 0;
    for (const f of R.foes) {
      if (f.dead || f.off) continue;
      if (R.crew === "fought" && n < 2 && !R.billFight) (foeBack(f, 24 + n * 5, n ? -3.4 : 3.6, 0), Object.assign(f, { awake: false, state: "idle", wary: true, lx: 40, lz: 0 }), n++);
      else foeAway(f);
    }
    R.billFight = n;
  }
  if (S.end && R.bill === 1 && dagg && len2(BODY.x - dagg.pos[0], BODY.z - dagg.pos[2]) < 2.8 && !up && !TALK.on && !stageHolds() && !S.senn) ((R.bill = 2), score("grief", 3), talkOpen(dagg, eyeBillTalk(), () => eyeBillEnd()));
  // (her yard is made while you still walk through the dark: no black at the lock. After a save is read too)
  if (S.end && !R.gone && !stageHolds() && PLACES.gather && !fact("grand.eye") && (R.where === "hall" || R.where === "lock" || R.t > 3) && !R.view && !WORLD.next) worldNear("gather");
  // home: her lock
  if (S.end && !R.gone && R.where === "lock" && BODY.x < -0.9) {
    R.gone = true;
    R.over = true;
    doorSet(D.tail || D.lock, false);
    if (!R.crew) (eyeFact("crew", "quiet"), (R.crew = S.crew = "quiet"));
    if (!fact("eye.senn")) eyeFact("senn", "");
    stageFade(0, 1.6);
    score("none", 2);
    eyeLater(2.2, () => ((R.finished = true), stageSub(""), grandDone("eye")));
  }
}
function eyeBillEnd() {
  const R = EYEX, S = EYES, senn = eyeWho("senn"); // prettier-ignore
  if (!S.senn) return void eyeLater(4, () => (R.bill = 1)); // (you walked off: she still stands there)
  if (S.senn === "out" && senn) R.leads = senn;
  typeof saveNow === "function" && saveNow();
}
// she comes along by the sleeve
function eyeAlong() {
  const p = EYEX.leads;
  if (!p || p.path && p.path.length > 1) return;
  const d = len2(BODY.x - p.pos[0], BODY.z - p.pos[2]);
  if (d > 1.6 && d < 14) personWalk(p, [[BODY.x - Math.cos(BODY.yaw) * 0.9, BODY.z - Math.sin(BODY.yaw) * 0.9]], 1.5);
}
{
  const tick = eyeTick;
  eyeTick = dt => (tick(dt), EYEX.leads && (EYEX.leadT = (EYEX.leadT || 0) - dt) < 0 && ((EYEX.leadT = 0.5), callSafe("eye senn", eyeAlong)));
}
BEDS.eye = { tones: [61.7, 92.5, 123.5], air: 0.9, dark: 210, people: 0, loud: 0.9 };

// ===== the chapter ======
function eyeGo() {
  // (out of a save in the middle: you stand where you stood, and what was done is read in a moment)
  // (grandTry takes `eye.begun` away: from there it starts anew)
  if (PLACE && PLACE.id === "eye" && EYEX.mirrors && (fact("eye.begun") || EYEX.t < 0.2)) {
    if (EYEX.t < 0.2) worldDrop(); // (what was being made before the save was read is of another day)
    return void hudLine(fact("eye.end") ? "Go back to the tug" : "Bring Toll the lens");
  }
  if (fact("eye.begun") && WORLD.next && WORLD.next.id === "eye") return; // (on the way there)
  EYES = eyeKept();
  for (const k of ["end", "lens", "saw", "signal", "crew", "senn", "keeper"]) delete LEDGER.facts["eye." + k];
  factSet("eye.begun", true);
  const begin = () => stageFade(1, 2.4);
  if (!PLACE || !PLAYING || PLACE.id === "eye") return (stageFade(0, 0), placeStart("eye"), begin());
  stageFade(0, 0.9);
  worldNear("eye", true);
  worldAfter(1, () => (hudTell("", 0.1), worldJoin("eye", { then: () => (bodyPlace(-1.5, 0, 0), begin()) })));
}

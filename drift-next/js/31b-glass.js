// ===== glass: what is written in light on her window (and round you when you look at her from outside), and the view from outside itself =====
// Everything is thin light in amber and cyan, digits the only signs. All drawn as sprites of space (30), so it lies behind the frames and your
// hands. glassDraw(time): once a frame, from helmDraw. V, the right stick or the small button: outside and in (chaseTurn); SET.fly keeps it.
const GLASS = { o: new Float64Array(3), f: new Float64Array(3), r: new Float64Array(3), u: new Float64Array(3), far: 2.2, k: 1, heat: 0, hurt: 0, was: 5, fit: 1, warn: new Float64Array(24) }; // prettier-ignore
const GL_CY = [0.16, 0.62, 0.74],
  GL_AM = [1.05, 0.52, 0.17],
  GL_RED = [1.7, 0.2, 0.07];
// a thin line on the glass from (u, v) to (U, V): right and up from the middle of the window, 1 is 45 degrees; b: how bright
function glassLine(u, v, U, V, c, b = 1, w = 0.0016) {
  const G = GLASS, D = G.far, o = G.o, f = G.f, r = G.r, p = G.u; // prettier-ignore
  b *= G.k;
  if (b < 0.02) return;
  spaceSprite(6, o[0] + (f[0] + r[0] * u + p[0] * v) * D, o[1] + (f[1] + r[1] * u + p[1] * v) * D, o[2] + (f[2] + r[2] * u + p[2] * v) * D, o[0] + (f[0] + r[0] * U + p[0] * V) * D, o[1] + (f[1] + r[1] * U + p[1] * V) * D, o[2] + (f[2] + r[2] * U + p[2] * V) * D, w * D, c[0] * b, c[1] * b, c[2] * b); // prettier-ignore
}
// a piece of a ring round (u, v), from angle a to b, in n straight pieces
function glassArc(u, v, q, a, b, n, c, k = 1, w) {
  let x = u + Math.cos(a) * q, y = v + Math.sin(a) * q; // prettier-ignore
  for (let i = 1; i <= n; i++) {
    const t = a + ((b - a) * i) / n, X = u + Math.cos(t) * q, Y = v + Math.sin(t) * q; // prettier-ignore
    glassLine(x, y, X, Y, c, k, w);
    x = X;
    y = Y;
  }
}
// digits, each of up to seven strokes. (u, v): the middle of the last one's foot; they grow to the left
const GL_SEG = [0b1110111, 0b0100100, 0b1011101, 0b1101101, 0b0101110, 0b1101011, 0b1111011, 0b0100101, 0b1111111, 0b1101111];
function glassDigits(n, u, v, h, c, k = 1, w = 0.0019) {
  n = Math.max(0, Math.round(n));
  const x = h * 0.27, g = h * 0.045, m = v + h / 2, t = v + h; // prettier-ignore
  do {
    const s = GL_SEG[n % 10];
    if (s & 1) glassLine(u - x + g, t, u + x - g, t, c, k, w);
    if (s & 2) glassLine(u - x, m + g, u - x, t - g, c, k, w);
    if (s & 4) glassLine(u + x, m + g, u + x, t - g, c, k, w);
    if (s & 8) glassLine(u - x + g, m, u + x - g, m, c, k, w);
    if (s & 16) glassLine(u - x, v + g, u - x, m - g, c, k, w);
    if (s & 32) glassLine(u + x, v + g, u + x, m - g, c, k, w);
    if (s & 64) glassLine(u - x + g, v, u + x - g, v, c, k, w);
    u -= h * 0.82;
    n = Math.floor(n / 10);
  } while (n > 0);
}
// all of it, for this frame
function glassDraw(time) {
  const G = GLASS, H = HELM, S = SPACE, m = S.ship.mat, out = CHASE.out; // prettier-ignore
  G.k = H.dead ? 0 : clamp((H.k - 0.55) * 2.6, 0, 1) * (CHASE.k > 0 && CHASE.k < 1 ? Math.abs(CHASE.k - CHASE.cut) * 1.4 : 1);
  if (G.k > 0 && G.k < 1 && Math.sin(time * 71) > 0.75) G.k *= 0.3; // (it wakes, not quite evenly)
  if (G.k <= 0.02) return;
  for (let i = 0; i < 3; i++) {
    G.o[i] = out ? S.eye[i] : S.ship.at[i];
    G.f[i] = out ? S.fwd[i] : m[i];
    G.u[i] = out ? S.up[i] : m[4 + i];
    G.r[i] = out ? S.right[i] : m[8 + i];
  }
  const wide = CAM.lens[5] / CAM.lens[0], lost = FLY.plates - H.plates, X = Math.min(out ? 0.98 : 0.66, (wide / CAM.lens[5]) * 0.8), Y = PLAYWITH.now === "touch" ? 0.2 : out ? -0.46 : -0.13, /* (over the thumbs) */ z = G.fit = Math.min(1, X / 0.55); // prettier-ignore
  if (H.plates < G.was) G.hurt = 1;
  G.was = H.plates;
  G.hurt = Math.max(0, G.hurt - 0.012);
  // ---- to the left: her hull, five pieces of a ring; the shield, a ring round it; she herself in the middle ----
  const a = 0.105 * z, blink = Math.floor(time * 9) % 2;
  for (let i = 0; i < 5; i++) {
    const t = -0.6 + i * 1.2566 + 0.07, on = i < H.plates, fresh = i === H.plates && G.hurt > 0 && blink; // prettier-ignore
    glassArc(-X, Y, a, t, t + 1.1, 4, on ? GL_AM : fresh ? GL_RED : GL_CY, on ? (H.plates === 1 && blink ? 0.4 : 1) : fresh ? 1 : 0.12, on ? 0.0045 * z : 0.0015);
  }
  const sh = H.shield >= 1 ? 1 : clamp(H.calm / FLY.shield, 0, 1);
  if (sh > 0.03) glassArc(-X, Y, a * 1.26, 1.57, 1.57 - 6.2832 * sh, Math.ceil(26 * sh), GL_CY, H.shield >= 1 ? 1 + H.blue * 3 : 0.35);
  const c = lost > 3 ? GL_RED : lost > 1 ? GL_AM : GL_CY, q = z * 0.05, s1 = Math.sin(S.ship.roll), c1 = Math.cos(S.ship.roll); // prettier-ignore
  for (let i = -1; i < 2; i += 2) (glassLine(-X, Y + q, -X + i * q * 0.35, Y - q * 0.7, c, 0.9), glassLine(-X + i * q * 0.35, Y - q * 0.2, -X + i * q, Y - q * 0.55, c, 0.9), glassLine(-X + i * q, Y - q * 0.9, -X + i * q, Y - q * 0.15, c, 0.9)); // prettier-ignore
  // ---- to the right: how hot her drive runs (all you ask of her heats it), and how fast she goes ----
  const heat = 1 - H.en / 100, v = crossSpeed() || len3(S.ship.vel[0], S.ship.vel[1], S.ship.vel[2]), sick = !out && lost > 1 && Math.sin(time * 23) + Math.sin(time * 7.1) > 1.2; // prettier-ignore
  G.heat += (heat - G.heat) * 0.3;
  if (!sick) {
    for (let i = 0; i < 14; i++) {
      const t = 3.93 - i * 0.337, on = G.heat * 14 > i + 0.3; // prettier-ignore
      glassArc(X, Y, a, t, t - 0.27, 2, on ? (G.heat > 0.74 ? GL_RED : GL_AM) : GL_CY, on ? 1.1 : 0.28, on ? 0.0045 * z : 0.002);
    }
    const n = v < 10 ? 0 : v < 100 ? 1 : 2;
    glassDigits(v, X + n * 0.0205 * z, Y - 0.024 * z, 0.05 * z, GL_AM, 1);
    if (H.boosting) for (let i = 0; i < 3; i++) { const t = (time * 2 + i / 3) % 1, h = Y + a * (1.2 + t * 0.7); glassLine(X - 0.02, h - 0.012, X, h, GL_AM, 1 - t); glassLine(X + 0.02, h - 0.012, X, h, GL_AM, 1 - t); } // prettier-ignore
  }
  // ---- across the window: a level line that stays level, and marks of the way you look ----
  const L = 0.3 * z, p = -Math.tan(clamp(H.aim[1], -0.6, 0.6)), dim = 0.45; // prettier-ignore
  if (Math.abs(p) < 0.33) for (let i = -1; i < 2; i += 2) { const w0 = L, w1 = L + 0.11 * z, e = out ? 0 : 1, C = c1, D = -s1 * e; glassLine(i * w0 * C - p * D, i * w0 * D + p * C, i * w1 * C - p * D, i * w1 * D + p * C, GL_CY, dim); glassLine(i * w0 * C - p * D, i * w0 * D + p * C, i * w0 * C - p * D, i * w0 * D + p * C - 0.012, GL_CY, dim); } // prettier-ignore
  const deg = (((H.aim[0] * 57.2958) % 360) + 360) % 360, top = out ? 0.5 : 0.36; // prettier-ignore
  for (let i = -4; i <= 4; i++) {
    const g = Math.round(deg / 10) + i, u = (g * 10 - deg) * 0.0078, e = 1 - Math.abs(u) / 0.34, big = ((g % 3) + 3) % 3 === 0; // prettier-ignore
    if (e <= 0) continue;
    glassLine(u, top, u, top + (big ? 0.018 : 0.009), GL_CY, e * 0.9);
    if (big) glassDigits((((g * 10) % 360) + 360) % 360, u + (g % 36 ? 0.018 : 0), top + 0.03, 0.034, GL_CY, e * 0.8, 0.0012);
  }
  glassLine(-0.006, top - 0.014, 0, top - 0.004, GL_AM, 1);
  glassLine(0.006, top - 0.014, 0, top - 0.004, GL_AM, 1);
  if (!H.away) glassFoes(time);
}
// where a spot in space lies on the glass: GLASS.at = [u, v], false when it is behind you
const GLAT = new Float64Array(2);
function glassAt(x, y, z) {
  const G = GLASS;
  x -= G.o[0];
  y -= G.o[1];
  z -= G.o[2];
  const f = x * G.f[0] + y * G.f[1] + z * G.f[2];
  if (f < 0.5) return false;
  GLAT[0] = (x * G.r[0] + y * G.r[1] + z * G.r[2]) / f;
  GLAT[1] = (x * G.u[0] + y * G.u[1] + z * G.u[2]) / f;
  return true;
}
// what is known of them: how far, how much is left of it, when it winds up; and from which side a shot is about to land
function glassFoes(time) {
  const S = SPACE.ship, H = HELM, A = SPAX, W = GLASS.warn; // prettier-ignore
  for (const e of RAIDERS) {
    if (!e.on || !(e === H.lock || (!H.lock && e === H.near)) || !glassAt(e.x, e.y, e.z)) continue;
    const u = GLAT[0], v = GLAT[1], r = Math.max(0.035, 9 / Math.max(e.d, 12)) * 1.1, k = clamp(e.hull / e.K.hull, 0, 1); // prettier-ignore
    if (Math.abs(u) > 1 || Math.abs(v) > 0.55) continue;
    glassLine(u - r, v - r - 0.014, u - r + 2 * r * k, v - r - 0.014, GL_RED, 0.8, 0.0035);
    glassLine(u - r, v - r - 0.021, u + r, v - r - 0.021, GL_CY, 0.35);
    glassDigits(e.d, u + r + 0.085, v - 0.02, 0.04, GL_CY, 1, 0.0013);
    if (e.stag > 0) glassLine(u - r, v - r - 0.026, u - r + 2 * r * Math.min(1, e.stag / e.K.stag), v - r - 0.026, GL_AM, 0.8);
  }
  // twelve pieces round your sight: the piece lights on whose side a shot comes in
  W.fill(0);
  for (let i = 0; i < SPSHOTS.length; i++) {
    const s = SPSHOTS[i];
    if (!s.on || s.mine || s.wait > 0) continue;
    const x = s.x - S.at[0], y = s.y - S.at[1], z = s.z - S.at[2], vx = s.vx - S.vel[0], vy = s.vy - S.vel[1], vz = s.vz - S.vel[2], T = -(x * vx + y * vy + z * vz) / (vx * vx + vy * vy + vz * vz); // prettier-ignore
    if (T < 0 || T > 0.85) continue;
    const mx = x + vx * T, my = y + vy * T, mz = z + vz * T, miss = len3(mx, my, mz); // prettier-ignore
    if (miss > 3.4) continue;
    // (the side it is on now, seen from you; one that comes dead straight lights all)
    const a = x * A.r[0] + y * A.r[1] + z * A.r[2], b = x * A.u[0] + y * A.u[1] + z * A.u[2], k = (1 - T / 0.85) * (miss < FLY.core + s.r * 0.55 ? 1 : 0.35), t = Math.atan2(b, a), d = len3(x, y, z); // prettier-ignore
    if (len2(a, b) < d * 0.06) { for (let j = 0; j < 12; j++) W[j] = Math.max(W[j], k * 0.6); continue; } // prettier-ignore
    const j = ((Math.round((t / 6.2832) * 12) % 12) + 12) % 12;
    W[j] = Math.max(W[j], k);
  }
  if (!glassAt(H.sight[0], H.sight[1], H.sight[2])) return;
  const u = GLAT[0], v = GLAT[1]; // prettier-ignore
  for (let j = 0; j < 12; j++) if (W[j] > 0.05) glassArc(u, v, 0.092 + (1 - W[j]) * 0.05, j * 0.5236 - 0.2, j * 0.5236 + 0.2, 3, GL_RED, 0.4 + W[j], 0.0025 + 0.004 * W[j]); // prettier-ignore
}

// ----- the view from outside -----
// k: 0 inside, 1 outside. The eye rises through the roof (cut: the moment it is through; from then on her hull is drawn and the cabin is not)
const CHASE = { k: 0, want: 0, cut: 0.34, time: 0.95, out: false, yaw: 0, pitch: 0, far: 31, bank: 0, spin: 0, spinV: 0, dive: 0, was: -1, ring: 0, push: 0, pods: new Float64Array(2), at: new Float64Array(3), things: null, rise: false, mat: new Float32Array(16), smokeT: 0 }; // prettier-ignore
if (SET.fly === undefined) SET.fly = 0;
SETTINGS.push(["Flying", "fly", [["From the seat", 0], ["From outside", 1]]]); // prettier-ignore
function chaseTurn() {
  if (!HELM.on || HELM.k < 1 || HELM.dead) return;
  SET.fly = SET.fly ? 0 : 1;
  saveSettings();
  sfx("shiplock", null, 0.3);
}
// a dash seen from outside: once round for one to the side, a dip of the nose for the others (the cabin never does this)
function chaseTick(dt) {
  const C = CHASE, H = HELM, S = SPACE.ship, w = H.wish; // prettier-ignore
  // (from inside: when you get up, and where the story goes on in the cabin)
  C.want = H.on && H.k >= 1 && SET.fly && !C.rise && !adHere() && !(QUEST.on && H.won && H.t > H.won + 1.5) && C.things ? 1 : 0;
  if (C.rise && C.k <= 0) ((C.rise = false), helmRise());
  if (!H.on) C.k = 0;
  else C.k = clamp(C.k + ((C.want ? 1 : -1) * dt) / C.time, 0, 1);
  C.out = C.k > C.cut;
  if (H.dashT >= 0 && C.was < 0) ((C.spin = Math.abs(H.dir[1]) > 0.35 ? -6.2832 * Math.sign(H.dir[1]) : 0), (C.dive = -H.dir[2] * 0.5 + (C.spin ? 0 : -H.dir[0] * 0.18)));
  C.was = H.dashT;
  if (C.k <= 0) return void (C.spin = C.dive = 0);
  const soft = q => 1 - Math.exp(-q * dt);
  C.spin = Math.abs(C.spin) < 0.02 ? 0 : C.spin - C.spin * soft(6.2) - Math.sign(C.spin) * Math.min(Math.abs(C.spin) * 0.5, dt * 1.6);
  C.dive -= C.dive * soft(5);
  C.bank += ((H.away ? 0.4 : 1) * (-w[1] * 0.42 - clamp(H.turned, -2.5, 2.5) * 0.26) - C.bank) * soft(5.5);
  C.yaw += clamp(spTurn(S.yaw - C.yaw), -0.6, 0.6) * soft(9);
  if (Math.abs(spTurn(S.yaw - C.yaw)) > 0.34) C.yaw = S.yaw - Math.sign(spTurn(S.yaw - C.yaw)) * 0.34;
  C.pitch += clamp(S.pitch - C.pitch, -0.3, 0.3) * soft(9);
  const fast = H.boosting || H.dashT >= 0 || H.flung > 0 || (H.away && H.away.k === "burn");
  C.far += ((bayIn() ? 22 : fast ? 36 : 31) - C.far) * soft(2.6);
  C.push += (clamp(H.dead ? 0 : 0.28 + Math.max(0, w[0]) * 0.4 + (fast ? 0.6 : 0), 0, 1.2) * (bayIn() ? 0.45 : 1) - C.push) * soft(6);
  C.ring += dt * (0.35 + C.push * 1.5) * (H.dead ? 0.1 : 1);
  // the two drives swing on their arms the way you push: down to climb, apart to turn
  for (let i = 0; i < 2; i++) C.pods[i] += (clamp(-w[2] * 0.6 + (i ? -1 : 1) * clamp(H.turned * 0.22 + w[1] * 0.25, -0.5, 0.5) + (w[0] < 0 ? 0.5 : 0), -0.9, 0.9) - C.pods[i]) * soft(7);
}
const bayIn = () => !!HELM.away && SPACE.ship.at[0] < BAY_AT[0] + DOCK.x1 + 6;
// put the eye of space behind her (30 calls it at the end of spaceCam)
function chaseCam() {
  const C = CHASE, S = SPACE, h = S.ship, H = HELM, calm = SET.steady ? 0.3 : 1; // prettier-ignore
  if (!C.out) return;
  const k = smooth((C.k - C.cut) / (1 - C.cut)), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw), cp = Math.cos(C.pitch), sp = Math.sin(C.pitch), // prettier-ignore
    roll = H.bank * 0.35, cr = Math.cos(roll), sr = Math.sin(roll), up = (bayIn() ? 5.4 : 8.4) * k + 1.05 * (1 - k), far = C.far * k + 0.2 * (1 - k), e = S.eye, A = SPAX; // prettier-ignore
  e[0] = h.at[0] - cy * cp * far - cy * sp * up;
  e[1] = h.at[1] - sp * far + cp * up;
  e[2] = h.at[2] - sy * cp * far - sy * sp * up;
  for (let i = 0; i < 3; i++) {
    S.fwd[i] = A.f[i];
    S.right[i] = A.r[i] * cr + A.u[i] * sr;
    S.up[i] = A.u[i] * cr - A.r[i] * sr;
  }
  for (let i = 0; i < 3; i++) e[i] += (S.right[i] * H.jolt[2] * 5 + S.up[i] * H.jolt[1] * 5 + S.fwd[i] * H.jolt[0] * 7) * calm;
  if (bayIn()) {
    // in the bay: under its roof, between its walls
    e[0] = Math.max(e[0], BAY_AT[0] + DOCK.x0 - HELM_EYE[0] + 1.5);
    e[1] = clamp(e[1], BAY_AT[1] - 6, BAY_AT[1] + 9.5);
    e[2] = clamp(e[2], BAY_AT[2] - 7, BAY_AT[2] + 7);
  } else
    for (const q of PLACE.space.hits) {
      const d = hullGap(q, e[0], e[1], e[2]) - 7;
      if (d < 0) for (let i = 0; i < 3; i++) e[i] -= SPPUSH[i] * d;
    }
}
// ---- herself, as others see her ----
let CHASE_MESHES = null;
// one of her two drives, hung on an arm: a long pod, x along it, round the arm's end
function shipPod(B, q) {
  const o = { wear: 1 }, pale = [0.6, 0.55, 0.47], dark = [0.17, 0.17, 0.22], rust = [0.5, 0.24, 0.12], M = [0, 0, 0]; // prettier-ignore
  B.box(-3.2, -0.42, -0.42, 1.6, 0.42, 0.42, [0.34, 0.33, 0.37], { ...o, turn: [0.785, 0, 0], pivot: M });
  B.box(-2.5, -0.62, -0.5, 0.6, 0.6, 0.5, q > 0 ? rust : pale, o);
  B.box(-1.9, 0.56, -0.36, 0.2, 0.74, 0.36, dark, o);
  B.box(1.5, -0.26, -0.26, 3.1, 0.26, 0.26, pale, { ...o, turn: [0.785, 0, 0], pivot: M });
  B.box(3.0, -0.09, -0.09, 4.5, 0.09, 0.09, dark, { ...o, turn: [0.785, 0, 0], pivot: M });
  for (const a of [0, 1.571, 3.142, 4.712]) B.box(-3.9, 0.36, -0.3, -2.9, 0.5, 0.3, dark, { ...o, turn: [a, 0, 0], pivot: M }); // the ring of plates at its mouth
  B.box(-3.24, -0.34, -0.34, -3.18, 0.34, 0.34, [0.35, 0.85, 1], { glow: 0.16, lampless: true, solid: false });
  B.box(-2.2, 0.0, q * 0.5 - 0.02, 0.3, 0.05, q * 0.5 + 0.02, [0.35, 0.85, 1], { glow: 0.05, lampless: true, solid: false });
  B.box(-2.9, 0.3, q * 0.3 - 0.05, -0.9, 1.5, q * 0.3 + 0.05, q > 0 ? pale : rust, { ...o, turn: [q * 0.35, 0, 0.42] }); // a fin
}
// what stands off her hull: the wings that carry the drives, a long pale back, the hub of the wheel at her stern
function shipWings(B, o = { wear: 1 }) {
  const pale = [0.6, 0.55, 0.47], dark = [0.17, 0.17, 0.22], rust = [0.5, 0.24, 0.12]; // prettier-ignore
  for (const q of [-1, 1]) {
    B.box(-8.3, 1.55, q > 0 ? 1.5 : -4.35, -6.7, 1.75, q > 0 ? 4.35 : -1.5, [0.34, 0.33, 0.37], { ...o, turn: [q * -0.3, q * -0.12, 0], pivot: [-7.5, 1.6, q * 1.5] });
    B.box(-7.0, 1.5, q > 0 ? 1.5 : -4.5, -6.6, 1.8, q > 0 ? 4.5 : -1.5, q > 0 ? pale : rust, { ...o, turn: [q * -0.3, q * -0.12, 0], pivot: [-7.5, 1.6, q * 1.5] });
    B.box(-0.6, 2.42, q > 0 ? 1.5 : -3.1, 0.5, 2.5, q > 0 ? 3.1 : -1.5, dark, { ...o, turn: [q * -0.25, q * 0.5, 0], pivot: [0, 2.45, q * 1.5] }); // small wings behind the window
  }
  B.box(-6.38, 2.79, -0.42, -0.2, 3.0, 0.42, pale, { ...o, solid: false });
  B.box(-10.4, 2.3, -0.12, -5.2, 3.9, 0.12, pale, { ...o, turn: [0, 0, -0.2], pivot: [-6, 2.8, 0], solid: false });
  B.box(-11.5, 0.6, -0.35, -6.7, 1.3, 0.35, dark, o);
}
// the wheel at her stern: sixteen pieces, two of them gone, four thin spokes. x is its axle
function shipWheel(B) {
  const o = { wear: 1, solid: false }, M = [0, 0, 0], brass = [0.62, 0.42, 0.2]; // prettier-ignore
  for (let i = 0; i < 16; i++) {
    if (i === 5 || i === 6) continue;
    const t = [(i / 16) * 6.2832, 0, 0];
    B.box(-0.26, 2.72, -0.58, 0.26, 2.98, 0.58, i % 4 === 1 ? [0.42, 0.24, 0.14] : brass, { ...o, turn: t, pivot: M });
    if (i % 2 === 0) B.box(-0.3, 2.8, -0.2, -0.262, 2.88, 0.2, i % 8 ? [1, 0.55, 0.2] : [0.35, 0.85, 1], { glow: 0.12, lampless: true, solid: false, turn: t, pivot: M });
    if (i % 4 === 0) B.box(-0.07, 0.3, -0.05, 0.07, 2.74, 0.05, [0.24, 0.24, 0.3], { ...o, turn: t, pivot: M });
  }
  B.box(-0.3, -0.34, -0.34, 0.3, 0.34, 0.34, [0.24, 0.24, 0.3], o);
}
// all of that at rest, for a room she lies in (the docks, the wreck)
function shipAtRest(room) {
  const at = (x, y, z) => ({ box: (a, b, c, d, e, f, col, o = {}) => room.box(a + x, b + y, c + z, d + x, e + y, f + z, col, o.pivot ? { ...o, pivot: [o.pivot[0] + x, o.pivot[1] + y, o.pivot[2] + z] } : o) });
  shipWings(room);
  shipPod(at(SHIP_ARM[0], SHIP_ARM[1], -SHIP_ARM[2]), -1);
  shipPod(at(SHIP_ARM[0], SHIP_ARM[1], SHIP_ARM[2]), 1);
  shipWheel(at(...SHIP_HUB));
}
// where her plates tear: [spot, turn round x]
const CHASE_HURT = [[-3.1, 2.86, 0.9, 0.1], [-7.9, 2.0, -2.0, -0.9], [1.1, 2.6, -0.8, 0], [-5.4, 2.8, -1.2, -0.3]]; // prettier-ignore
const SHIP_ARM = [-7.4, 2.72, 4.6], SHIP_HUB = [-11.6, 0.95, 0]; // prettier-ignore
function chaseMeshes() {
  if (CHASE_MESHES) return CHASE_MESHES;
  const M = (CHASE_MESHES = { body: new Boxes(), podL: new Boxes(), podR: new Boxes(), wheel: new Boxes(), torn: [] }),
    B = M.body, o = { wear: 0.8 }; // prettier-ignore
  dockYours(B);
  shipWings(B, o);
  B.box(3.0, 0.5, -0.1, 7.2, 0.62, 0.1, [0.6, 0.55, 0.47], { ...o, turn: [0, 0, -0.05], pivot: [3, 0.55, 0] }); // the prow (content/ship.js has it too)
  for (const b of B.list) if (b.wear) b.wear *= 0.6;
  // her window from outside: dark glass, a breath of light in it, thin frames
  const g = [0.05, 0.07, 0.1], f = [0.16, 0.17, 0.23]; // prettier-ignore
  B.box(0.5, 0.8, -1.66, 2.2, 1.97, 1.66, g, { rim: 0 });
  B.box(2.02, 0.79, -1.6, 2.5, 2.1, 1.6, g, { rim: 0, turn: [0, 0, GLASS_LEAN], pivot: [2.5, 0.8, 0] });
  for (const z of [-1.62, -0.8, 0.8, 1.62]) B.box(2.48, 0.79, z - 0.04, 2.54, 2.16, z + 0.04, f, { turn: [0, 0, GLASS_LEAN], pivot: [2.5, 0.8, 0], rim: 1 });
  for (const q of [-1, 1]) (B.box(0.6, 0.86, q * 1.665 - 0.01, 2.2, 0.9, q * 1.665 + 0.01, [1, 0.6, 0.25], { glow: 0.03 }), B.box(2.6, 0.3, 1.62 * q - 0.12, 3.6, 0.56, 1.62 * q + 0.12, [0.34, 0.31, 0.32], o), B.box(3.6, 0.37, 1.62 * q - 0.06, 4.8, 0.49, 1.62 * q + 0.06, f, o)); // prettier-ignore
  B.box(2.0, 0.0, -1.5, 2.95, 0.8, 1.5, [0.34, 0.33, 0.37], o);
  B.box(2.9, 0.1, -0.7, 4.5, 0.56, 0.7, [0.4, 0.26, 0.17], { ...o, turn: [0, 0, -0.04], pivot: [2.9, 0.4, 0] });
  shipPod(M.podL, -1);
  shipPod(M.podR, 1);
  shipWheel(M.wheel);
  for (let i = 0; i < 4; i++) {
    // a hole burnt in her: black round it, embers in it, its plates bent up
    const T = new Boxes(), h = k => hash(i * 9.1 + k * 3.7); // prettier-ignore
    T.box(-0.85, -0.02, -0.6, 0.85, 0.05, 0.6, [0.05, 0.045, 0.05], { rim: 0 });
    for (let k = 0; k < 7; k++) { const x = (h(k) - 0.5) * 1.1, z = (h(k + 20) - 0.5) * 0.7; T.box(x - 0.16, 0.04, z - 0.05, x + 0.16, 0.075, z + 0.05, [1, 0.35 + 0.2 * h(k + 9), 0.1], { glow: 0.2 + 0.2 * h(k + 5), turn: [0, h(k + 3) * 3, 0] }); } // prettier-ignore
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.2832 + h(k) * 0.5, x = Math.cos(a) * 0.85, z = Math.sin(a) * 0.6; T.box(x - 0.3, 0, z - 0.22, x + 0.3, 0.06, z + 0.22, [0.36, 0.33, 0.33], { ...o, turn: [Math.sin(a) * (0.6 + h(k)), h(k + 7) * 2, -Math.cos(a) * (0.6 + h(k + 2))] }); } // prettier-ignore
    M.torn.push(T);
  }
  for (const m of [B, M.podL, M.podR, M.wheel, ...M.torn]) ((m.pixel = 0.055), (m.cell = 0));
  return M;
}
// the pieces of her for a place with space; hidden until you look from outside
function chaseThings() {
  const M = chaseMeshes(),
    t = m => spaceThing(m, [0, 0, 0], [0, 0, 0], { still: false, hidden: true, own: true });
  return (CHASE.things = { body: t(M.body), pods: [t(M.podL), t(M.podR)], wheel: t(M.wheel), torn: M.torn.map(t) }), [CHASE.things.body, ...CHASE.things.pods, CHASE.things.wheel, ...CHASE.things.torn]; // prettier-ignore
}
const CHMAT = new Float32Array(16);
// a piece at (x, y, z) in her own frame, turned there by yaw, pitch, roll
function chasePut(t, x, y, z, yaw = 0, pitch = 0, roll = 0) {
  spacePose(CHMAT, x - HELM_EYE[0], y - HELM_EYE[1], z - HELM_EYE[2], yaw, pitch, roll);
  matMul(CHASE.mat, CHMAT, t.mat);
  t.indoor = bayIn();
  t.flash = HELM.mercy > 0.62 ? 0.35 : 0;
}
// her pieces, her fires and her smoke, for this frame
function chaseDraw(time) {
  const C = CHASE, T = C.things, H = HELM, S = SPACE.ship, m = C.mat, on = C.out; // prettier-ignore
  if (!T) return;
  T.body.hidden = T.wheel.hidden = T.pods[0].hidden = T.pods[1].hidden = !on;
  const lost = FLY.plates - H.plates;
  for (let i = 0; i < 4; i++) T.torn[i].hidden = !on || i >= lost;
  if (!on) return;
  spacePose(m, S.at[0], S.at[1], S.at[2], S.yaw + (H.away ? 0 : clamp(H.turned, -2, 2) * 0.05), S.pitch + C.dive, S.roll + C.bank + C.spin);
  chasePut(T.body, 0, 0, 0);
  chasePut(T.wheel, SHIP_HUB[0], SHIP_HUB[1], SHIP_HUB[2], 0, 0, C.ring);
  for (let i = 0; i < 2; i++) chasePut(T.pods[i], SHIP_ARM[0], SHIP_ARM[1], i ? SHIP_ARM[2] : -SHIP_ARM[2], 0, C.pods[i], 0);
  for (let i = 0; i < lost && i < 4; i++) chasePut(T.torn[i], CHASE_HURT[i][0], CHASE_HURT[i][1], CHASE_HURT[i][2], 0, 0, CHASE_HURT[i][3]);
  // the drives burn cold and blue; the two in her stern warm
  const p = C.push * (0.94 + 0.06 * Math.sin(time * 41));
  for (let i = 0; i < 2; i++) {
    const M = T.pods[i].mat, sick = lost > 2 && !i ? (Math.sin(time * 31) + Math.sin(time * 13) > 0.4 ? 0.2 : 0.8) : 1, k = p * sick, l = 0.7 + k * 3.4; // prettier-ignore
    const x = M[12] - M[0] * 3.3, y = M[13] - M[1] * 3.3, z = M[14] - M[2] * 3.3; // prettier-ignore
    spaceSprite(4, x, y, z, x - M[0] * l, y - M[1] * l, z - M[2] * l, 0.17 + 0.08 * k, 0.22 * sick, 0.7 * sick, 1.1 * sick);
    spaceSprite(0, x, y, z, x, y, z, 1.5 + k * 1.3, 0.16 * sick, 0.5 * sick, 0.8 * sick);
    if (!i) spaceLight(x - M[0] * 1.5, y - M[1] * 1.5, z - M[2] * 1.5, 13, 0.35 * k + 0.1, 1.1 * k + 0.2, 1.6 * k + 0.3);
  }
  for (let q = -1; q < 2; q += 2) {
    const a = -10.75 - HELM_EYE[0], b = 1 - HELM_EYE[1], c = q * 1.85, x = m[12] + m[0] * a + m[4] * b + m[8] * c, y = m[13] + m[1] * a + m[5] * b + m[9] * c, z = m[14] + m[2] * a + m[6] * b + m[10] * c; // prettier-ignore
    spaceSprite(0, x, y, z, x, y, z, 1 + p, 0.9 * p + 0.2, 0.36 * p + 0.08, 0.08);
  }
  const a = -6, lx = m[12] + m[0] * a + m[4] * 5, ly = m[13] + m[1] * a + m[5] * 5, lz = m[14] + m[2] * a + m[6] * 5; // prettier-ignore
  spaceLight(lx, ly, lz, 19, 0.75, 0.52, 0.34); // (so you see her in the dark)
  // the shield: a shell of light round her when it is struck
  if (H.blue > 0.02) (spaceSprite(2, S.at[0] - m[0] * 4, S.at[1] - m[1] * 4, S.at[2] - m[2] * 4, S.at[0] - m[0] * 4, S.at[1] - m[1] * 4, S.at[2] - m[2] * 4, 8.5 + (1 - H.blue) * 3, 0.4, 1, 1.8, H.blue * 1.6), spaceSprite(0, S.at[0], S.at[1], S.at[2], S.at[0], S.at[1], S.at[2], 11, 0.1, 0.28, 0.5, H.blue)); // prettier-ignore
  if (lost && !SPACE.held && time > C.smokeT) {
    C.smokeT = time + (H.dead ? 0.03 : 0.12 - lost * 0.018);
    const t = T.torn[Math.floor(Math.random() * Math.min(lost, 4))].mat, v = S.vel; // prettier-ignore
    spBitNew(3, t[12], t[13], t[14], v[0] * 0.55 + spWild(1.5), v[1] * 0.55 + 1.5, v[2] * 0.55 + spWild(1.5), 0.9, 0.35, 1.5, 0.06, 0.05, 0.05, 0.55);
    if (Math.random() < 0.2 * lost) for (let i = 0; i < 4; i++) spBitNew(4, t[12], t[13], t[14], v[0] + spWild(7), v[1] + spWild(7), v[2] + spWild(7), 0.35, 0.05, 0, 1, 0.6, 0.25);
  }
}

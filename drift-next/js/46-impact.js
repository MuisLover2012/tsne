// ===== impact: what you do lands. A blink of stopped time, bits that fly, marks that stay, a body that is thrown, a jolt in your eyes and a deeper sound =====
// Everything here follows from foeHurt, foeFall, fightHurt and a shot that meets a wall; no number of the fight itself is changed. IMPACT.k: 0 off, 1 on.
const IMPACT = { k: 1, stop: 0, rest: 0, jolt: 0, side: 1, big: 0, n: 0, fi: 0, bits: [], marks: [], mi: 0, lit: [0, 0, 0] };
for (let i = 0; i < 260; i++) IMPACT.bits.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, life: 0, sort: 0, c: [0, 0, 0] });
for (let i = 0; i < 64; i++) IMPACT.marks.push({ t: 0, x: 0, y: 0, z: 0, r: 0, k: 0, hot: 0, l: 0, u: null, seed: 0 });
const RED = [0.24, 0.013, 0.01], DUST = [0.42, 0.36, 0.3], SPARK = [1, 0.46, 0.13]; // prettier-ignore

// how much of the time that goes by the world gets: nearly nothing while a blow lands (10-main multiplies by it)
function impactPace(dt) {
  const I = IMPACT;
  I.rest = Math.max(0, I.rest - dt);
  if (I.stop <= 0) return 1;
  I.stop -= dt;
  return 0.04;
}
// stop for t seconds. A small one waits its turn, so that a fast gun does not stutter
function impactStop(t, sure) {
  const I = IMPACT;
  if (!I.k || (I.rest > 0 && !sure)) return;
  I.stop = Math.max(I.stop, t * I.k);
  I.rest = t + 0.16;
}
// the one who is hit stands still for a blink, alone: the rest of the room goes on, and nothing stutters (22 asks: impactLag)
const impactHold = (f, t) => { if (IMPACT.k && !(f.lagRest > FOES.t)) ((f.lag = t), (f.lagRest = FOES.t + t + 0.14)); }; // prettier-ignore
const impactLag = (f, dt) => (f.lag > 0 ? ((f.lag -= dt), dt * 0.08) : dt);
// a jolt in your eyes: n about 0.2 (a hit) to 1 (you are struck hard)
const impactJolt = n => ((IMPACT.jolt = Math.min(1.2, Math.max(IMPACT.jolt, n * IMPACT.k))), (IMPACT.side = -IMPACT.side));
// one bit. sort 0: a drop that falls and stays lying for a while, 1: a glowing chip, 2: a breath of dust, 3: a flash that is gone at once, 4: an empty case, turning over, 6: thin smoke
function impactBit(sort, x, y, z, vx, vy, vz, r, life, c) {
  const I = IMPACT, b = I.bits[(I.n = (I.n + 1) % I.bits.length)], L = I.lit; // prettier-ignore
  if (!(sort & 1)) lightAt(x, y, z, L);
  else L[0] = L[1] = L[2] = 2.4;
  Object.assign(b, { on: true, sort, x, y, z, vx, vy, vz, r, life, t: 0, down: false });
  for (let i = 0; i < 3; i++) b.c[i] = c[i] * (sort & 1 ? 1 : 0.1 + Math.min(1.1, L[i] * 0.55));
}
const impactWild = n => (Math.random() - 0.5) * n;
// out of the body where it was hit, on along the shot, a little back at you
function impactSpray(at, dir, n, hard) {
  for (let i = 0; i < n; i++) {
    const k = i % 4 ? 1 : -0.5, v = (1.2 + Math.random() * 2.6) * hard * k; // prettier-ignore
    impactBit(0, at[0], at[1], at[2], dir[0] * v + impactWild(1.8), 0.6 + Math.random() * 1.9 * hard + dir[1] * v, dir[2] * v + impactWild(1.8), 0.007 + Math.random() ** 2 * 0.016 * hard, 5 + Math.random() * 4, RED);
  }
}
// what a shot meets at `at`, going along dir: the side it faces (n, and which axis k that is), and the crate it is part of (else it is steel)
const FACE = { n: [0, 0, 0], k: -1, u: null, b: null };
function impactFace(at, dir) {
  const n = FACE.n, x = at[0] + dir[0] * 0.02, z = at[2] + dir[2] * 0.02, L = stillAt(x, z); // prettier-ignore
  let near = 0.06;
  FACE.k = -1;
  FACE.b = null;
  for (let i = 0; i < 3; i++) n[i] = -dir[i];
  if (L)
    for (const b of L) {
      let out = false;
      for (let i = 0; i < 3; i++) if (at[i] < b[i] - 0.03 || at[i] > b[i + 3] + 0.03) out = true;
      if (out) continue;
      for (let i = 0; i < 3; i++) {
        const d = Math.abs(at[i] - (dir[i] > 0 ? b[i] : b[i + 3]));
        if (d < near && Math.abs(dir[i]) > 0.02) ((near = d), (FACE.k = i), (FACE.b = b));
      }
    }
  if (FACE.k < 0 && at[1] < 0.06 && dir[1] < 0) FACE.k = 1;
  if (FACE.k >= 0) for (let i = 0; i < 3; i++) n[i] = i !== FACE.k ? 0 : dir[i] > 0 ? -1 : 1;
  FACE.u = PLACE.scrap ? crateAt(at[0] + dir[0] * 0.05, at[1] + dir[1] * 0.05, at[2] + dir[2] * 0.05) : null;
  return FACE;
}
// a shot into a wall: steel throws sparks off its face and keeps a bright-edged hole that cools; a crate throws splinters of its own colour and dust
function impactWall(at, dir, hard = 1) {
  const F = impactFace(at, dir), n = F.n, u = F.u, x = at[0] + n[0] * 0.012, y = at[1] + n[1] * 0.012, z = at[2] + n[2] * 0.012; // prettier-ignore
  let r = (0.03 + 0.018 * hard) * (0.85 + Math.random() * 0.35);
  // (it stays inside the side it is on: nothing hangs over an edge)
  const at2 = i => (F.b && i !== F.k ? clamp([x, y, z][i], F.b[i] + r, Math.max(F.b[i] + r, F.b[i + 3] - r)) : [x, y, z][i]);
  if (F.b) for (let i = 0; i < 3; i++) if (i !== F.k) r = Math.min(r, (F.b[i + 3] - F.b[i]) * 0.4);
  if (F.k >= 0 && r > 0.012) {
    const m = IMPACT.marks[(IMPACT.mi = (IMPACT.mi + 1) % IMPACT.marks.length)], L = IMPACT.lit; // prettier-ignore
    lightAt(x + n[0] * 0.1, y + n[1] * 0.1, z + n[2] * 0.1, L);
    Object.assign(m, { t: u ? 14 : 40, x: at2(0), y: at2(1), z: at2(2), r, k: F.k, hot: u ? 0 : 1, l: Math.min(0.4, 0.01 + 0.07 * (L[0] + L[1] + L[2])), u, seed: Math.random() }); // prettier-ignore
  }
  // which way it flies: off the face, and on along it
  const in2 = 2 * (dir[0] * n[0] + dir[1] * n[1] + dir[2] * n[2]), rx = dir[0] - n[0] * in2, ry = dir[1] - n[1] * in2, rz = dir[2] - n[2] * in2; // prettier-ignore
  const c = u ? u.c : DUST;
  for (let i = 0; i < 3; i++) impactBit(2, x, y, z, n[0] * (0.7 + i * 0.7) + impactWild(0.4), n[1] * (0.5 + i * 0.5) + 0.2 + impactWild(0.3), n[2] * (0.7 + i * 0.7) + impactWild(0.4), (0.045 + 0.02 * i) * hard, 0.5 + 0.2 * i, i ? DUST : c); // prettier-ignore
  if (!u && FIGHT.t - (IMPACT.rang ?? -1) > 0.03 !== FIGHT.t < IMPACT.rang) ((IMPACT.rang = FIGHT.t), sfx("hitwall", at, 0.3 + 0.3 * hard));
  if (u) for (let i = 0; i < 4 + 4 * hard; i++) impactBit(0, x, y, z, n[0] * 2 + impactWild(3), n[1] * 2 + 1 + impactWild(2.4), n[2] * 2 + impactWild(3), 0.006 + Math.random() * 0.01, 3 + Math.random() * 3, c); // prettier-ignore
  else {
    impactBit(3, x + n[0] * 0.03, y + n[1] * 0.03, z + n[2] * 0.03, 0, 0, 0, 0.1 + 0.07 * hard, 0.07, SPARK);
    for (let i = 0; i < 3 + 4 * hard; i++) {
      const v = 1.5 + Math.random() * 4;
      impactBit(1, x, y, z, rx * v * 0.6 + n[0] * v * 0.5 + impactWild(2.4), ry * v * 0.6 + n[1] * v * 0.5 + 0.8 + impactWild(2.4), rz * v * 0.6 + n[2] * v * 0.5 + impactWild(2.4), 0.004 + Math.random() * 0.005, 0.25 + Math.random() ** 2 * 0.7, SPARK); // prettier-ignore
    }
  }
}
function impactTick(dt) {
  const I = IMPACT;
  I.big = Math.max(0, I.big - dt * 3.2);
  for (const m of I.marks) if (m.t > 0) ((m.t = m.u && m.u.broken ? 0 : m.t - dt), (m.hot *= Math.exp(-2.6 * dt)));
  for (const b of I.bits) {
    if (!b.on) continue;
    if ((b.t += dt) > b.life) {
      b.on = false;
      continue;
    }
    if (b.down) continue;
    if (b.sort === 3) continue;
    if (b.sort === 2 || b.sort === 6) {
      const q = Math.exp(-3.5 * dt);
      ((b.vx *= q), (b.vy *= q), (b.vz *= q), (b.r += dt * 0.22));
    } else b.vy -= 9.8 * dt;
    ((b.x += b.vx * dt), (b.y += b.vy * dt), (b.z += b.vz * dt));
    if (b.sort === 2 || b.sort === 6 || b.y > 0.03 || b.vy > 0) continue;
    const floor = PLACE.ground ? PLACE.ground(b.x, b.z) : 0;
    if (b.y > floor + 0.02) continue;
    if ((b.sort === 1 || b.sort === 4) && b.vy < -1) ((b.y = floor + 0.02), (b.vy *= -0.4), (b.vx *= 0.6), (b.vz *= 0.6));
    else ((b.y = floor + 0.012), (b.down = true), (b.r *= 1.3));
  }
}
// into the list of soft discs (puffsDraw, 23)
function impactDraw() {
  const E = CAM.eye, I = PUFF_IN; // prettier-ignore
  for (const m of IMPACT.marks) {
    if (m.t <= 0) continue;
    ((I[0] = m.x), (I[1] = m.y), (I[2] = m.z), (I[3] = m.r), (I[4] = m.l * 0.75), (I[5] = m.l * 0.7), (I[6] = m.l * 0.68), (I[7] = Math.min(1, m.t * 0.5)), (I[8] = m.seed), (I[9] = 4 + m.k));
    puffPut();
    if (m.hot <= 0.06) continue;
    ((I[3] = m.r * 0.5), (I[4] = 1.8 * m.hot), (I[5] = 0.5 * m.hot * m.hot), (I[6] = 0.06 * m.hot), (I[7] = m.hot), (I[9] = 3));
    puffPut();
  }
  for (const b of IMPACT.bits) {
    if (!b.on) continue;
    const x = b.x - E[0], y = b.y - E[1], z = b.z - E[2], far = Math.sqrt(x * x + y * y + z * z), C = b.c, k6 = b.sort === 6 ? Math.min(1, b.t * 20) : 1; // prettier-ignore
    if (far < 0.16) continue;
    const end = Math.min(1, (far - 0.16) * 1.8) * Math.min(1, (b.life - b.t) / (b.sort === 0 || b.sort === 4 ? 1.5 : b.life * 0.7));
    // where, how big, its colour, how much of it, its seed, what sort of disc
    I[0] = b.x;
    I[1] = b.y;
    I[2] = b.z;
    I[3] = b.r;
    I[4] = C[0];
    I[5] = C[1];
    I[6] = C[2];
    I[7] = end;
    I[8] = b.life;
    I[9] = 2;
    if (b.sort === 3) ((I[3] = b.r * (0.7 + 0.6 * (b.t / b.life))), (I[4] = C[0] * 2), (I[5] = C[1] * 2), (I[6] = C[2] * 2), (I[8] = b.x), (I[9] = 3));
    else if (b.sort === 6) ((I[7] = 0.2 * end * k6), (I[9] = 0));
    else if (b.sort === 2) ((I[7] = 0.3 * end), (I[9] = 0));
    else if (b.sort === 4) {
      const a = b.down ? 0 : b.t * 23, u = Math.cos(a) * 0.0045, w = Math.sin(a) * 0.0045, d = b.life * 9, dx = Math.cos(d), dz = Math.sin(d); // prettier-ignore
      I[3] = 0.0036;
      I[8] = 0;
      for (let i = -1; i < 1; i++) {
        const lit = 1 + 0.5 * i;
        ((I[0] = b.x + u * i * dx), (I[1] = b.y + w * i), (I[2] = b.z + u * i * dz), (I[4] = C[0] * lit), (I[5] = C[1] * lit), (I[6] = C[2] * lit));
        puffPut();
      }
      ((I[0] = b.x + u * dx), (I[1] = b.y + w), (I[2] = b.z + u * dz), (I[4] = C[0] * 1.5), (I[5] = C[1] * 1.5), (I[6] = C[2] * 1.5));
    } else if (b.sort === 1 && !b.down) {
      // (a spark is a short line along the way it goes)
      const k = Math.max(end, 0.3), r = b.r * Math.min(1, far * 0.9); // prettier-ignore
      ((I[3] = r), (I[4] = C[0] * k), (I[5] = C[1] * k * k), (I[6] = C[2] * k * k));
      puffPut();
      ((I[0] = b.x - b.vx * 0.004), (I[1] = b.y - b.vy * 0.004), (I[2] = b.z - b.vz * 0.004), (I[3] = r * 0.78));
      puffPut();
      ((I[0] = b.x - b.vx * 0.008), (I[1] = b.y - b.vy * 0.008), (I[2] = b.z - b.vz * 0.008), (I[3] = r * 0.56));
    }
    puffPut();
  }
}
// your eyes, after movesCam (20): "Head movement" in the settings makes it less, or none
function impactCam(C, k) {
  const I = IMPACT;
  if (I.jolt < 0.005) return void (I.jolt = 0);
  const t = FIGHT.t * 47;
  C.roll += I.jolt * k * 0.03 * I.side * Math.cos(t * 0.7);
  C.pitch += I.jolt * k * 0.014 * Math.sin(t);
  C.yaw += I.jolt * k * 0.009 * Math.sin(t * 1.3);
  I.jolt *= Math.exp(-9 * frameDt);
}
Object.assign(SFX, {
  // a round into steel: a dull knock and a short ring, never shrill
  hitwall: k => (k.nz(0.03, 1900, 700, 0.4, "lowpass", 0.8), k.tone("triangle", 330, 210, 0.05, 0.22), k.tone("sine", 1150, 900, 0.11, 0.05, 0.01)),
  // a shot or a blow that finds a body; one that ends it
  hitbody: k => (k.tone("sine", 128, 44, 0.13, 0.6), k.nz(0.05, 1500, 320, 0.5, "lowpass", 0.8), k.nz(0.09, 620, 260, 0.22, "bandpass", 1.4, 0.015)),
  hithead: k => (k.tone("sine", 210, 60, 0.1, 0.45), k.nz(0.035, 2200, 700, 0.55, "lowpass", 1), k.tone("triangle", 520, 300, 0.07, 0.16)),
  hitlast: k => (k.tone("sine", 92, 27, 0.42, 0.85), k.nz(0.07, 1300, 240, 0.55, "lowpass", 0.8), k.nz(0.3, 420, 110, 0.3, "lowpass", 0.7, 0.04)),
}); // prettier-ignore

{
  const hurt = foeHurt, fall = foeFall, hit = fightHurt, cam = movesCam, draw = fxTick, open = fightOpen; // prettier-ignore
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return;
    const was = f.hp, plate = f.shield || 0, sound = f.K.fly; // prettier-ignore
    IMPACT.head = head;
    IMPACT.n0 = n;
    hurt(f, n, dir, at, head, through);
    const took = was - f.hp;
    if (took <= 0) {
      // only the plate: it rings, and you feel that it holds
      if (plate) (impactHold(f, 0.03), impactJolt(0.12), impactWall(at, dir, 0.7));
      return;
    }
    const hard = clamp(took / 3, 0.3, 1.6);
    if (sound) for (let i = 0; i < 4 + 5 * hard; i++) impactBit(1, at[0], at[1], at[2], dir[0] + impactWild(5), 1 + impactWild(4), dir[2] + impactWild(5), 0.011, 0.7, [1, 0.5, 0.16]); // prettier-ignore
    else impactSpray(at, dir, Math.round(4 + 7 * hard) * (f.dead ? 2 : 1), 0.7 + hard * 0.5);
    if (f.dead) {
      IMPACT.big = 1;
      // (the world holds its breath only for a heavy one, and short: your aim must not stick)
      if (hard > 0.8) impactStop(0.03 + 0.02 * hard, true);
      impactJolt(0.3 + 0.3 * hard);
      return sfx("hitlast", at, 0.9);
    }
    // he gives way to it, the heavy ones less
    if (f.state !== "stagger" && f.state !== "held") {
      const k = Math.min(2.6, took * (f.K.plate ? 0.35 : 0.85));
      f.kickX = (f.kickX || 0) + dir[0] * k;
      f.kickZ = (f.kickZ || 0) + dir[2] * k;
    }
    if (took > 0.5) {
      if (head || took > 1.4) impactHold(f, head ? 0.05 : 0.025 + 0.02 * hard);
      if (took > 2.5) impactStop(0.03, true);
      impactJolt(0.1 + 0.25 * hard);
      sfx(head ? "hithead" : "hitbody", at, 0.45 + 0.35 * Math.min(1, hard));
    }
  };
  // who falls goes the way of what felled him, further the harder it was
  foeFall = (f, dir, push, head) => fall(f, dir, Math.min(6.6, push * 1.1), head);
  fightHurt = (n, at, sure) => {
    const did = hit(n, at, sure);
    if (did) (n < 0.7 || impactStop(0.05, true), impactJolt(n < 0.7 ? 0.3 + n * 0.5 : 0.75 + 0.2 * n), sfx("hitbody", null, 0.7));
    return did;
  };
  movesCam = C => (cam(C), FIGHT.on && impactCam(C, SET.bob));
  fxTick = dt => (draw(dt), impactTick(dt));
  fightOpen = () => {
    open();
    for (const b of IMPACT.bits) b.on = false;
    for (const m of IMPACT.marks) m.t = 0;
    IMPACT.stop = IMPACT.jolt = IMPACT.big = 0;
  };
  // the big hammer into the floor, and a burst close by
  const slam = armSlam, burst = armBurst; // prettier-ignore
  armSlam = () => (slam(), impactJolt(0.55));
  armBurst = (x, y, z, r, n, you) => {
    const far = len2(x - BODY.x, z - BODY.z);
    impactJolt(clamp(1.1 - far / 14, 0, 0.9) * Math.min(1, n / 2));
    for (let i = 0; i < 6; i++) impactBit(2, x + impactWild(r), y + 0.2, z + impactWild(r), impactWild(3), 0.9, impactWild(3), 0.3, 1.1, DUST);
    return burst(x, y, z, r, n, you);
  };
}

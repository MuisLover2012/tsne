// ===== impact: what you do lands. A blink of stopped time, bits that fly, marks that stay, a body that is thrown, a jolt in your eyes and a deeper sound =====
// Everything here follows from foeHurt, foeFall, fightHurt and a shot that meets a wall; no number of the fight itself is changed. IMPACT.k: 0 off, 1 on.
const IMPACT = { k: 1, stop: 0, rest: 0, jolt: 0, side: 1, big: 0, n: 0, fi: 0, bits: [], marks: [], mi: 0, lit: [0, 0, 0] };
for (let i = 0; i < 170; i++) IMPACT.bits.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, t: 0, life: 0, sort: 0, c: [0, 0, 0] });
for (let i = 0; i < 36; i++) IMPACT.marks.push({ t: 0, x: 0, y: 0, z: 0, r: 0 });
const RED = [0.24, 0.013, 0.01], DUST = [0.42, 0.36, 0.3]; // prettier-ignore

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
// one bit. sort 0: a drop that falls and stays lying for a while, 1: a glowing chip, 2: a breath of dust
function impactBit(sort, x, y, z, vx, vy, vz, r, life, c) {
  const I = IMPACT, b = I.bits[(I.n = (I.n + 1) % I.bits.length)], L = I.lit; // prettier-ignore
  if (sort !== 1) lightAt(x, y, z, L);
  else L[0] = L[1] = L[2] = 2.4;
  Object.assign(b, { on: true, sort, x, y, z, vx, vy, vz, r, life, t: 0, down: false });
  for (let i = 0; i < 3; i++) b.c[i] = c[i] * (sort === 1 ? 1 : 0.1 + Math.min(1.1, L[i] * 0.55));
}
const impactWild = n => (Math.random() - 0.5) * n;
// out of the body where it was hit, on along the shot, a little back at you
function impactSpray(at, dir, n, hard) {
  for (let i = 0; i < n; i++) {
    const k = i % 4 ? 1 : -0.5, v = (1.2 + Math.random() * 2.6) * hard * k; // prettier-ignore
    impactBit(0, at[0], at[1], at[2], dir[0] * v + impactWild(1.8), 0.6 + Math.random() * 1.9 * hard + dir[1] * v, dir[2] * v + impactWild(1.8), 0.007 + Math.random() ** 2 * 0.016 * hard, 5 + Math.random() * 4, RED);
  }
}
// a shot into plate or wall: dust, chips, and a spot that glows and cools
function impactWall(at, dir, hard = 1) {
  const x = at[0] - dir[0] * 0.03, y = at[1] - dir[1] * 0.03, z = at[2] - dir[2] * 0.03, m = IMPACT.marks[(IMPACT.mi = (IMPACT.mi + 1) % IMPACT.marks.length)]; // prettier-ignore
  Object.assign(m, { t: 5, x, y, z, r: 0.03 + 0.02 * hard });
  for (let i = 0; i < 2; i++) impactBit(2, x, y, z, -dir[0] * 0.7 + impactWild(0.5), 0.35 + impactWild(0.4), -dir[2] * 0.7 + impactWild(0.5), 0.1 * hard, 0.7, DUST);
  for (let i = 0; i < 2 + 2 * hard; i++) impactBit(1, x, y, z, -dir[0] * 2.4 + impactWild(3), 1 + impactWild(3), -dir[2] * 2.4 + impactWild(3), 0.009, 0.5 + Math.random() * 0.4, [1, 0.42, 0.1]);
}
function impactTick(dt) {
  const I = IMPACT;
  I.big = Math.max(0, I.big - dt * 3.2);
  for (const m of I.marks) if (m.t > 0) m.t -= dt;
  for (const b of I.bits) {
    if (!b.on) continue;
    if ((b.t += dt) > b.life) {
      b.on = false;
      continue;
    }
    if (b.down) continue;
    if (b.sort === 2) {
      const q = Math.exp(-3.5 * dt);
      ((b.vx *= q), (b.vy *= q), (b.vz *= q), (b.r += dt * 0.22));
    } else b.vy -= 9.8 * dt;
    ((b.x += b.vx * dt), (b.y += b.vy * dt), (b.z += b.vz * dt));
    if (b.sort === 2 || b.y > 0.03 || b.vy > 0) continue;
    const floor = PLACE.ground ? PLACE.ground(b.x, b.z) : 0;
    if (b.y > floor + 0.02) continue;
    if (b.sort === 1 && b.vy < -1) ((b.y = floor + 0.02), (b.vy *= -0.4), (b.vx *= 0.6), (b.vz *= 0.6));
    else ((b.y = floor + 0.012), (b.down = true), (b.r *= 1.3));
  }
}
// into the list of soft discs (puffsDraw, 23)
function impactDraw() {
  for (const m of IMPACT.marks) {
    if (m.t <= 0) continue;
    const h = Math.max(0, m.t - 3.6) / 1.4;
    puffAdd(m.x, m.y, m.z, m.r, 0.012 + 1.9 * h * h, 0.011 + 0.6 * h * h * h, 0.012, Math.min(1, m.t) * 0.9, 0, 2);
  }
  for (const b of IMPACT.bits) {
    if (!b.on) continue;
    const end = Math.min(1, (b.life - b.t) / (b.sort === 0 ? 1.5 : b.life * 0.7));
    puffAdd(b.x, b.y, b.z, b.r, b.c[0], b.c[1], b.c[2], b.sort === 2 ? 0.3 * end : end, b.life, b.sort === 2 ? 0 : 2);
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

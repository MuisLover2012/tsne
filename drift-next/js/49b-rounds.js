// ===== rounds: gunfire that is gunfire. Fast rounds you see as a line of light and hear crack past your ear, guns with weight, and a torch that throws fire =====
// 22 says when somebody shoots (SHAPES), roundNew says where it goes; foeShotStep (22) flies it. Nobody dodges a round by eye: you break their aim.
// How sure a shooter is of you (f.sure, 0 to 1) grows while he sees you, and goes when you leave his sight, dodge or slide. ROUNDS.on = false: they never hit
const ROUNDS = { on: true, theirs: [], yours: [], byT: 0, soft: 0, flames: [], fi: 0, tongue: 0, lickT: 0, heat: 0, stood: 0, x: 0, z: 0 }; // stood: how long you have been on the same spot, (x, z)
const ROUNDN = { best: 0.68, learn: 1.45, forget: 1.1, mend: 3.6, mendRate: 0.45 }; // best: how often the best shot hits you, standing still, near; mend: seconds till a part-lost mark comes back
for (let i = 0; i < 150; i++) ROUNDS.flames.push({ on: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 0, life: 1, r: 0.1, seed: hash(i * 3.7), wet: false }); // prettier-ignore
const RND = v3(), RNQ = v3(), BRASS = [0.5, 0.31, 0.1]; // prettier-ignore

// ---- where a round goes ----
// how likely f's next round is to find you
function roundChance(f, d) {
  const b = BODY, v = len2(b.vx, b.vz); // prettier-ignore
  let k = ROUNDN.best * (f.K.sure || 1) * lerp(0.3, 1, f.sure || 0) * lerp(1, 0.4, smooth(clamp((d - 5) / 13, 0, 1)));
  k *= lerp(1, 0.45, clamp((v - 0.5) / 3, 0, 1)); // (walk and he has to lead you, run and he mostly cannot)
  if (MOVE.kind || !b.ground) k *= 0.35;
  k *= lerp(1, 1.75, clamp((ROUNDS.stood - 1) / 2.5, 0, 1)); // (who stays on one spot is found, round after round)
  if (b.low > 0.5) k *= 0.85;
  if (f.hip) k *= 0.6;
  if (Math.abs(turnTo(b.yaw, Math.atan2(f.p.z - b.z, f.p.x - b.x))) > 1) k *= 0.45; // (from where you do not look: a warning first)
  return ROUNDS.on ? Math.min(0.92, k) : 0;
}
function roundNew(f, s) {
  const M = f.tip.mat, b = BODY, x0 = M[12], y0 = M[13], z0 = M[14], ghost = len2(f.tx - b.x, f.tz - b.z) > 2.4; // prettier-ignore
  let x = f.tx, y = f.ty, z = f.tz; // prettier-ignore
  const d = Math.max(0.6, len2(x - x0, z - z0)), nx = -(z - z0) / d, nz = (x - x0) / d; // prettier-ignore
  let off = 0;
  if (FEUD.t > 0 && FEUD.f && f !== FEUD.f)
    ((x = FEUD.f.p.x), (z = FEUD.f.p.z), (y = 1.15), (off = (Math.random() - 0.5) * 0.5)); // (at each other: 24)
  else if (f.see && !ghost) {
    // at you, a little ahead of where you go; or close by
    const t = d / s.v;
    x = b.x + b.vx * t;
    z = b.z + b.vz * t;
    y = b.y + lerp(1.15, 0.7, b.low);
    if (Math.random() < roundChance(f, d)) off = (Math.random() - 0.5) * 0.16;
    else ((off = (Math.random() < 0.5 ? -1 : 1) * (0.36 + Math.random() ** 1.6 * 0.75)), (y += (Math.random() - 0.35) * 0.7));
  } else if (!ghost) ((off = (Math.random() - 0.5) * 1.3), (y += (Math.random() - 0.4) * 0.5)); // (he only knows about where)
  x += nx * off;
  z += nz * off;
  const l = Math.max(0.5, len2(x - x0, z - z0)), a = Math.atan2(z - z0, x - x0) + (off && f.see && !ghost && Math.abs(off) > 0.3 ? 0 : (Math.random() - 0.5) * s.a), e = Math.atan2(y - y0, l); // prettier-ignore
  const q = foeShot(x0, y0, z0, a, s.v * Math.cos(e), null, s.v * Math.sin(e));
  q.round = true;
  q.hurt = s.hurt;
  if (f.tool && Math.random() < 0.6) brassOut(x0 - f.W.x[0] * 0.4, y0, z0 - f.W.x[2] * 0.4, f.W.z);
}
// an empty one jumps out, to the right, and stays lying for a while
function brassOut(x, y, z, side) {
  const v = 1.1 + Math.random() * 0.9;
  impactBit(4, x, y, z, side[0] * v + impactWild(0.5), 1.4 + Math.random(), side[2] * v + impactWild(0.5), 0.0055, 5 + Math.random(), BRASS);
}
// it goes by your ear: a crack, and you flinch
function roundBy(s) {
  if (FOES.t - ROUNDS.byT < 0.045 && FOES.t >= ROUNDS.byT) return;
  ROUNDS.byT = FOES.t;
  sfx("crack", [s.x, s.y, s.z], 0.9);
  roundWind(s); // (67)
}
// the lines of light: each as long as it has flown, at most two steps
function roundsDraw() {
  let a = 0, b = 0; // prettier-ignore
  for (let sI = 0, sL = FOES.shots; sI < sL.length; sI++) {
    const s = sL[sI];
    if (!s.on || !s.round) continue;
    const L = s.mine ? ROUNDS.yours : ROUNDS.theirs, q = L[s.mine ? b++ : a++]; // prettier-ignore
    if (!q) continue;
    const v = len3(s.vx, s.vy, s.vz) || 1, back = Math.min(1.2, s.t * v) / v; // prettier-ignore
    armBeamSet(q, vset(RND, s.x - s.vx * back, s.y - s.vy * back, s.z - s.vz * back), vset(RNQ, s.x, s.y, s.z), 1);
    // (thin where it is close to your eye, so that it stays a streak)
    const M = q.m.mat, E = CAM.eye, l = back * v || 1; // prettier-ignore
    const on = clamp(((E[0] - RND[0]) * s.vx + (E[1] - RND[1]) * s.vy + (E[2] - RND[2]) * s.vz) / v, 0, l) / v;
    const near = len3(E[0] - RND[0] - s.vx * on, E[1] - RND[1] - s.vy * on, E[2] - RND[2] - s.vz * on), k = clamp(near / 9, 0.05, 0.85); // prettier-ignore
    for (let i = 4; i < 11; i++) M[i] *= k;
  }
  for (; a < ROUNDS.theirs.length; a++) ROUNDS.theirs[a].m.hidden = true;
  for (; b < ROUNDS.yours.length; b++) ROUNDS.yours[b].m.hidden = true;
}
// the fire at the mouth of a gun of theirs (23 asks while it draws): a small light while it comes up, then a star with a tongue
function muzzleDraw(f) {
  const M = f.tip.mat, k = f.charge, W = f.W; // prettier-ignore
  if (k < 0.45 || !W) return puffAdd(M[12], M[13], M[14], 0.09 * Math.min(1, k * 4), 1.5, 0.4, 0.1, 0.8, 0, 1);
  puffAdd(M[12], M[13], M[14], 0.12 * k, 1.6, 0.8, 0.3, 1, 0, 1);
  for (let i = 1; i < 4; i++)
    puffAdd(
      M[12] + W.x[0] * 0.09 * i,
      M[13] + W.x[1] * 0.09 * i,
      M[14] + W.x[2] * 0.09 * i,
      (0.16 - 0.03 * i) * k,
      1.6,
      0.75,
      0.25,
      0.9,
      FOES.t + i,
      3,
    );
}

// ---- fire ----
function flameNew(x, y, z, vx, vy, vz, life, r) {
  const q = ROUNDS.flames[(ROUNDS.fi = (ROUNDS.fi + 1) % ROUNDS.flames.length)];
  Object.assign(q, { on: true, wet: false, x, y, z, vx, vy, vz, t: 0, life: life * (0.8 + Math.random() * 0.4), r });
}
// it rolls on, slows, rises; what stands in its way it licks along and up
function flamesTick(dt) {
  const slow = Math.exp(-1.7 * dt);
  for (let qI = 0, qL = ROUNDS.flames; qI < qL.length; qI++) {
    const q = qL[qI];
    if (!q.on) continue;
    if ((q.t += dt) > q.life) {
      q.on = false;
      continue;
    }
    ((q.vx *= slow), (q.vz *= slow), (q.vy = q.vy * slow + 3.2 * dt));
    const x = q.x + q.vx * dt, y = q.y + q.vy * dt, z = q.z + q.vz * dt, L = stillAt(x, z), floor = PLACE.ground ? PLACE.ground(x, z) : 0; // prettier-ignore
    let hit = !L;
    if (L) for (let bI = 0, bL = L; bI < bL.length; bI++) {
      const b = bL[bI];
      if (x > b[0] && x < b[3] && z > b[2] && z < b[5] && y > b[1] && y < b[4]) hit = true;
    }
    if (hit) {
      if (!q.wet) ((q.wet = true), (q.life *= 0.85));
      const v = 0.35 * len2(q.vx, q.vz), a = Math.random() * 6.283; // prettier-ignore
      ((q.vx = q.vx * -0.12 + Math.cos(a) * v), (q.vz = q.vz * -0.12 + Math.sin(a) * v), (q.vy = Math.abs(q.vy) * 0.4 + v * 0.7));
      continue;
    }
    ((q.x = x), (q.y = y), (q.z = z));
    if (y > floor + 0.12) continue;
    ((q.y = floor + 0.12), (q.vy = 0.5));
    if (!q.wet && ((q.wet = true), Math.random() < 0.09)) floorFire(q.x, floor, q.z, 2.4);
  }
}
// a patch of floor burns for t seconds (43 lets it hurt who stands in it)
function floorFire(x, y, z, t) {
  for (const f of ARMS.fires) if (len2(f.x - x, f.z - z) < 0.55) return void (f.t = Math.max(f.t, t));
  ARMS.fires.push({ x, y, z, t: t + Math.random(), s: 0 });
  while (ARMS.fires.length > 14) ARMS.fires.shift();
}
// somebody burns: it hurts on and on, and he can think of nothing else
function fireOn(f, t = 3.4) {
  if (f.dead || f.off || f.K.fly) return;
  const was = f.alight > 0;
  f.alight = Math.max(f.alight || 0, t);
  if (was) return;
  f.lickT = 0.4;
  sfx("alight", f.p.pos, 1);
  squadSay(f, "fire", true);
  if (f.K.poise < 4 && f.state !== "stagger" && f.state !== "held")
    foeStagger(f, vset(RND, impactWild(1), 0, impactWild(1)), 0.7);
}
function burnTick(dt) {
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (!(f.alight > 0)) continue;
    f.alight -= dt;
    if (f.dead || f.off || (f.lickT -= dt) > 0) continue;
    f.lickT = 0.4;
    foeHurt(f, 0.36, vset(RND, impactWild(0.4), 0, impactWild(0.4)), vset(RNQ, f.p.x, 1.1, f.p.z), false, true);
  }
}
// everything that burns, as soft tongues (23 asks while it draws). The colour is its age: white and yellow at the mouth, orange, red, smoke
function flameAdd(x, y, z, r, u, k, seed) {
  if (u > 0.72) return puffAdd(x, y, z, r * 1.15, 0.05, 0.042, 0.04, 0.3 * k * (1 - u) * 3.5, seed, 0);
  puffAdd(
    x,
    y,
    z,
    r,
    lerp(1.7, 0.75, u),
    lerp(0.95, 0.1, Math.sqrt(u)),
    lerp(0.36, 0.015, Math.sqrt(u)),
    k * lerp(0.95, 0.6, u),
    seed,
    3,
  );
}
function flamesDraw() {
  for (const q of ROUNDS.flames)
    if (q.on)
      flameAdd(q.x, q.y, q.z, q.r + 0.52 * Math.sqrt(q.t / q.life) * q.life, q.t / q.life, Math.min(1, 0.4 + q.t * 12), q.seed);
  const T = FOES.t;
  for (const f of ARMS.fires)
    for (let i = 0; i < 5; i++) {
      const u = (T * 1.5 + hash(i * 5.1 + f.x)) % 1, n = Math.floor(T * 1.5 + hash(i * 5.1 + f.x)) + i * 9, k = Math.min(1, f.t * 1.4); // prettier-ignore
      flameAdd(
        f.x + (hash(n + f.z) - 0.5) * 0.42,
        f.y + 0.1 + u * 0.5,
        f.z + (hash(n * 1.7 + f.x) - 0.5) * 0.42,
        (0.2 - 0.1 * u) * k,
        u * 0.7,
        k,
        hash(n),
      );
    }
  for (const f of FOES.list) {
    if (!(f.alight > 0) || f.off) continue;
    const k = Math.min(1, f.alight * 1.5), R = f.rag, p = f.p; // prettier-ignore
    for (let i = 0; i < 9; i++) {
      const s = T * 1.9 + hash(i * 3.3), u = s % 1, n = Math.floor(s) * 9 + i; // prettier-ignore
      let x = p.x, y = 0.25 + (i / 9) * 1.35, z = p.z; // prettier-ignore
      if (R && R.a) {
        const j = (i * 5) % Math.floor(R.a.length / 3);
        ((x = R.a[j * 3]), (y = R.a[j * 3 + 1]), (z = R.a[j * 3 + 2]));
      } else if (p.pos) y += p.pos[1] > 1.4 ? 0 : p.pos[1];
      flameAdd(
        x + (hash(n) - 0.5) * 0.4,
        y + u * 0.42,
        z + (hash(n * 1.9) - 0.5) * 0.4,
        (0.23 - 0.09 * u) * k,
        u * 0.7,
        0.85 * k,
        hash(n * 2.3),
      );
    }
  }
}

// ---- the Torch ----
// who stands in the tongue: far metres long, wide at its end
function torchLick(far, wide, n) {
  let any = false;
  for (const f of FOES.list) {
    if (f.dead || f.off) continue;
    const x = f.p.x - EYEP[0], z = f.p.z - EYEP[2], y = (f.K.fly ? f.p.neck.p[1] : clamp(EYEP[1] + AIMD[1] * 2, 0.4, 1.5)) - EYEP[1], d = len3(x, y, z); // prettier-ignore
    if (d > far + 0.3) continue;
    vset(RND, x / d, y / d, z / d);
    if (Math.acos(clamp(vdot(RND, AIMD), -1, 1)) > wide + 0.32 / d || stillRay(EYEP, RND, d) < d - 0.4) continue;
    any = true;
    const c = Math.cos(f.p.yaw), s = Math.sin(f.p.yaw); // prettier-ignore
    if (f.shield && f.state !== "stagger" && -(RND[0] * c + RND[2] * s) > 0.25) {
      // the plate in front of him glows, then it is too hot to hold
      if ((f.plateHot = (f.plateHot || 0) + n * 0.5) > 1) (foeUnshield(f, AIMD), lean("throw.steam"), fireOn(f));
      continue;
    }
    vset(RNQ, f.p.x - RND[0] * 0.2, EYEP[1] + y, f.p.z - RND[2] * 0.2);
    vset(AR, RND[0], RND[1], RND[2]);
    foeHurt(f, n, AR, RNQ, false, true);
    fireOn(f);
  }
  // crates char and give way
  const wall = useRay(EYEP, AIMD, far);
  if (wall < far - 0.1 && PLACE.scrap) {
    const x = EYEP[0] + AIMD[0] * (wall + 0.1), y = EYEP[1] + AIMD[1] * (wall + 0.1), z = EYEP[2] + AIMD[2] * (wall + 0.1), u = crateAt(x, y, z, 0.1); // prettier-ignore
    if (u) crateHurt(u, n * 0.7, x, y, z, AIMD);
  }
  return any;
}
function torchBurn(g, mine) {
  const L = GUN.load, on = GUN.firing && GUN.state === "ready" && L.torch > 0 && !FIGHT.down && !ACT && !TALK.on; // prettier-ignore
  if (!on) {
    ROUNDS.heat = Math.max(0, ROUNDS.heat - mine * 4);
    ROUNDS.lickT = 0.16; // (the fire has to get there)
    if (GUN.firing && L.torch <= 0) gunReload();
    return;
  }
  L.torch = Math.max(0, L.torch - 14 * mine);
  ROUNDS.heat = Math.min(1, ROUNDS.heat + mine * 5);
  gunAim();
  GUN.backV += (Math.random() - 0.3) * 0.22; // (it shakes in your hands)
  GUN.rollV += (Math.random() - 0.5) * 0.5;
  for (ROUNDS.tongue += mine * 85; ROUNDS.tongue > 1; ROUNDS.tongue--) torchSpit(10.5 + Math.random() * 2, 0.07, 0.56);
  gunLightAt(
    GUN.muz[0] + AIMD[0] * 2,
    GUN.muz[1] + AIMD[1] * 2 + 0.3,
    GUN.muz[2] + AIMD[2] * 2,
    (0.8 + Math.random() * 0.35) * ROUNDS.heat,
  );
  if ((ROUNDS.lickT -= mine) > 0) return;
  ROUNDS.lickT = 0.14;
  sfx("flame", null, 0.9);
  foesHear(BODY.x, BODY.z, g.noise);
  FIGHT.stats.shots++;
  if (torchLick(g.far, 0.14, 0.36)) FIGHT.mark = 1;
}
// one lump of fire out of the mouth
function torchSpit(v, wild, life) {
  const m = GUN.muz, w = () => impactWild(wild * 2 * v); // prettier-ignore
  flameNew(
    m[0],
    m[1],
    m[2],
    AIMD[0] * v + w() + BODY.vx * 0.7,
    AIMD[1] * v + w() * 0.7,
    AIMD[2] * v + w() + BODY.vz * 0.7,
    life,
    0.05,
  );
}
// the right button: a fifth of the bottle at once, and the floor goes on burning
function torchGout() {
  if (GUN.load.torch < 22 || GUN.state !== "ready" || GUN.rest > 0) return void sfx("noBreath", null, 0.5);
  GUN.load.torch -= 22;
  GUN.rest = 0.55;
  gunAim();
  sfx("gout", null, 1);
  gunKick({ back: 2.2, up: 2.2, cam: 0.016 }, 1);
  gunLight(1.8);
  impactJolt(0.3);
  for (let i = 0; i < 46; i++) torchSpit(6 + Math.random() * 7, 0.16, 0.75);
  if (torchLick(5.2, 0.34, 1.8)) FIGHT.mark = 1;
  for (let i = 0; i < 6; i++) {
    const far = 1.8 + i * 0.75, a = BODY.yaw + (i % 2 ? 1 : -1) * (0.1 + 0.07 * i) * (i ? 1 : 0); // prettier-ignore
    vset(LOOK_O, BODY.x, BODY.y + 1.1, BODY.z);
    vset(LOOK_D, Math.cos(a), 0, Math.sin(a));
    if (stillRay(LOOK_O, LOOK_D, far) > far - 0.1) floorFire(BODY.x + LOOK_D[0] * far, BODY.y, BODY.z + LOOK_D[2] * far, 4.2);
  }
}

// ---- every moment ----
function gunfireTick(dt) {
  if (len2(BODY.x - ROUNDS.x, BODY.z - ROUNDS.z) > 1.3) ((ROUNDS.x = BODY.x), (ROUNDS.z = BODY.z), (ROUNDS.stood = 0));
  else ROUNDS.stood += dt;
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.dead || !(f.K.gun || f.K.fly)) continue;
    f.sure = clamp(
      (f.sure || 0) +
        (f.awake && f.see ? dt / ROUNDN.learn : -dt / ROUNDN.forget) -
        (MOVE.kind === "dodge" || MOVE.kind === "slide" ? dt * 1.8 : 0),
      0,
      1,
    );
  }
  burnTick(dt);
  flamesTick(dt);
  roundsDraw();
  // what is left of a mark grows whole again when nothing hits you for a while
  ROUNDS.soft += dt;
  const part = FIGHT.hp % 1;
  if (!FIGHT.down && part > 0.001 && ROUNDS.soft > ROUNDN.mend)
    FIGHT.hp = part + ROUNDN.mendRate * dt >= 1 ? Math.ceil(FIGHT.hp) : FIGHT.hp + ROUNDN.mendRate * dt;
}
{
  const ready = foesReady, open = foesOpen, tick = foesTick, hit = fightHurt, fire = gunFire; // prettier-ignore
  foesReady = P => {
    ready(P);
    const lit = { glow: 1, solid: false, lampless: true, noShadow: true };
    for (const [L, n, c] of [[ROUNDS.theirs, 26, [1, 0.6, 0.27]], [ROUNDS.yours, 9, [0.5, 0.8, 1]]]) {
      L.length = 0;
      for (let i = 0; i < n; i++) {
        const m = new Mover("fx", P.rooms[0], [0, -9, 0]);
        m.box(0, -0.006, -0.006, 0.7, 0.006, 0.006, c, lit); // thin behind, thick at its head
        m.box(0.5, -0.011, -0.011, 1, 0.011, 0.011, c.map(v => Math.min(1, v * 1.15 + 0.12)), lit);
        Object.assign(m, { fx: true, hidden: true, mat: matMove(0, -9, 0) });
        P.movers.push(m);
        L.push({ m, t: 0 });
      }
    } // prettier-ignore
  };
  foesOpen = () => {
    open();
    ROUNDS.byT = ROUNDS.soft = ROUNDS.stood = 0;
    for (const q of ROUNDS.flames) q.on = false;
  };
  foesTick = dt => (tick(dt), gunfireTick(dt));
  fightHurt = (n, at, sure) => {
    const did = hit(n, at, sure);
    if (did) ROUNDS.soft = 0;
    return did;
  };
  gunFire = g => {
    fire(g);
    if (GUNS.tack === g || GUNS.rasp === g || GUNS.maul === g)
      brassOut(GUN.muz[0] - AIMD[0] * 0.35, GUN.muz[1], GUN.muz[2] - AIMD[2] * 0.35, [
        -Math.sin(BODY.yaw),
        0,
        Math.cos(BODY.yaw),
      ]);
  };
}
CALLS.fire = ["I'm burning! I'm burning!", "Get it off me!", "Fire! They've got fire!", "It's on me! It's on me!"];

// ---- how it sounds: a snap, a push in the chest, and the room that answers ----
const sndShot = (k, hi, body, len, loud) => {
  k.nz(0.018, 7600, 3000, 0.75 * loud, "highpass", 0.7);
  k.nz(0.07, hi, hi * 0.25, 0.8 * loud, "lowpass", 0.8);
  k.tone("sine", body, body * 0.24, len * 0.6, 0.95 * loud);
  k.tone("square", body * 2.6, body * 0.7, 0.05, 0.16 * loud, 0, 0.002, 1400);
  k.nz(len * 2.6, hi * 0.35, 160, 0.26 * loud, "lowpass", 0.6, 0.02, 0.01); // (the room)
};
Object.assign(SFX, {
  tack: k => (
    sndShot(k, 4600, 230, 0.2, 0.85),
    k.nz(0.03, 3800, 1700, 0.12, "bandpass", 2, 0.075),
    k.tone("triangle", 2600, 2500, 0.1, 0.03, 0.22)
  ),
  rasp: k => (sndShot(k, 3900 + Math.random() * 500, 180, 0.16, 0.56), k.nz(0.025, 2700, 1500, 0.12, "bandpass", 2, 0.045)),
  maul: k => (sndShot(k, 2700, 128 + Math.random() * 14, 0.19, 0.78), k.tone("triangle", 690, 640, 0.09, 0.04, 0.015)),
  gate: k => (sndShot(k, 3400, 118, 0.5, 1.15), k.tone("triangle", 318, 300, 0.35, 0.09, 0.015)),
  sting: k => (sndShot(k, 5200, 330, 0.1, 0.5), k.tone("sawtooth", 1500, 500, 0.06, 0.1, 0, 0.002, 4000)),
  crack: k => (
    k.nz(0.012, 9000, 4500, 1, "highpass", 0.7),
    k.nz(0.13, 5200, 900, 0.5, "bandpass", 1.6, 0.006),
    k.tone("sine", 2400, 700, 0.07, 0.07, 0.004)
  ),
  sight: k => (k.nz(0.05, 900, 500, 0.24, "bandpass", 1.5, 0, 0.02), k.tone("triangle", 1400, 1300, 0.02, 0.03, 0.05)),
  flame: k => {
    k.nz(0.34, 480 + Math.random() * 160, 300, 0.75, "lowpass", 0.8, 0, 0.09);
    k.nz(0.3, 1500 + Math.random() * 700, 900, 0.2, "bandpass", 0.6, 0, 0.08);
    k.tone("sawtooth", 62 + Math.random() * 12, 48, 0.3, 0.16, 0, 0.08, 240);
  },
  gout: k => {
    k.nz(0.75, 1900, 200, 0.62, "lowpass", 0.8, 0, 0.03);
    k.tone("sine", 120, 34, 0.5, 0.55);
    k.nz(0.9, 2800, 700, 0.22, "bandpass", 0.7, 0.06, 0.1);
  },
  alight: k => (k.nz(0.45, 700, 2200, 0.5, "bandpass", 0.8, 0, 0.12), k.tone("sine", 95, 52, 0.3, 0.4)),
});

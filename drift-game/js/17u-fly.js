// ===== flying in a fight: twin sticks in space =====
// The view leads and the ship follows. SH.A is where you look: the right stick or the mouse turns it at once, the runner's nose swings
// after it, and the left stick moves her any way in that view at the same speed: on, back, sideways, up and down (aimShip, moveShip).
// Lock on (right stick click or X) and the view keeps the target ahead by itself: sideways becomes a circle round it, the right stick
// up and down climbs and dives, a flick picks the next target. Your guns lead the target for you while it is locked, a little when
// it is only near your aim (gunAim). The roll (rollShip) goes where your left stick points and nothing hits you for most of it. The
// breaker is the heavy shot: a short wind-up, a big round, a lot of stagger (breakerTick). Enemies fly by the same rules (17v).
// Numbers in FLY.
const FLY = {
  back: 0.85, // backing off: this share of SHIP.cruise
  go: 7, // how fast her speed gets to where you push it (a second)
  stop: 3, // ...and to rest once you let go
  near: 9, // locked on, pushing ahead stops this close to the target
  turn: [3.4, 2.7], // yaw and pitch of the view, radians a second at full stick
  ease: 18, // how fast the turn follows the stick
  nose: 16, // how fast the runner's nose swings after the view
  level: 1.6, // how fast the view rolls level again
  lock: { ease: 13, max: 8, range: 340, flick: 0.72, mouse: 120 }, // the view onto the target: per radian off, most a second; reach; a stick or mouse flick (px) picks the next
  friction: [0.16, 0.55], // unlocked: within this many radians of a ship the view turns this much slower
  gun: [0.2, 0.8], // the guns lead a ship this near your aim (radians): unlocked, locked
  flip: 9, // nobody out there: the lock button turns her right round, radians a second
  roll: { time: 0.44, speed: 52, pull: 26, safe: [0.34, 0.48], cost: [1, 0.7] }, // seconds, top speed, how fast she gets there; how long nothing hits you and share of the EN cost: without and with Quick boost
  breaker: { wind: 0.28, cd: 0.9, en: 30, dmg: 65, stag: 1.7, speed: 150, push: 11 }, // the heavy shot: wind-up, wait, energy, damage, times the stagger, its speed, how hard it pushes you back
};
const copyBasis = B => ({ f: B.f.slice(), r: B.r.slice(), u: B.u.slice() });
const posOf = e => [e.x, e.y, e.z];
// the ship you are locked on to, or null
function lockedOn() {
  const e = SH.tgt;
  return SH.focus && e && !e.dead && !(e.wait > 0) && Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) < FLY.lock.range ? e : null;
}
// what your hands ask of her this frame, in the view: [on, right, up] (at most 1 long)
function shipWish() {
  const pd = PAD.ship || { mx: 0, my: 0, lx: 0, ly: 0 },
    dz = v => (Math.abs(v) > 0.14 ? v : 0),
    w = [
      (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - dz(pd.my),
      (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + dz(pd.mx),
      (keys.KeyE && !promptCB ? 1 : 0) - (keys.KeyQ ? 1 : 0) - (lockedOn() ? dz(pd.ly) : 0),
    ],
    n = Math.hypot(...w);
  return n > 1 ? w.map(v => v / n) : w;
}
// a direction in the view [on, right, up] as one in the world
const viewDir = w => [0, 1, 2].map(i => SH.A.f[i] * w[0] + SH.A.r[i] * w[1] + SH.A.u[i] * w[2]);

// ---- looking and turning ----
// turn the view and swing the nose after it (slack, mouse: how much of your hands she answers to, less than 1 in a berth or the lines).
// In the cockpit, and held, the nose is the view
function steerShip(dt, slack, mouse) {
  const B = SH.B,
    held = slack < 1,
    was = SH.noseWas;
  if (!SH.A || held || SH.view === "cockpit" || !was || dot3(B.f, was.f) < 0.9995 || dot3(B.u, was.u) < 0.9995)
    SH.A = copyBasis(B); // (something else turned her)
  const A = SH.A,
    pd = PAD.ship || { lx: 0, ly: 0 },
    e = held ? null : lockedOn(),
    f0 = A.f.slice(),
    r0 = A.r.slice(),
    [mx, my] = mouseTurn(SH, dt, SHIP.mouseEase, SHIP.mouse), // (17-eva)
    keyX = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0),
    keyY = (keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0);
  if (e) {
    const to = norm3([e.x - SH.x, e.y - SH.y, e.z - SH.z]),
      off = Math.acos(clamp(dot3(A.f, to), -1, 1));
    turnToward(A, to, Math.min(FLY.lock.max * dt, off * (1 - Math.exp(-dt * FLY.lock.ease))));
    lockFlick(pd.lx + keyX, dt);
    SH.wy = SH.wp = 0;
  } else {
    const rate = held ? SHIP.turn : FLY.turn,
      ek = 1 - Math.exp(-dt * (held ? SHIP.ease : FLY.ease)),
      k = slack * (held ? 1 : aimFriction());
    SH.wy = (SH.wy || 0) + (clamp(stickCurve(pd.lx) + keyX * 0.7, -1, 1) * rate[0] * k - (SH.wy || 0)) * ek;
    SH.wp = (SH.wp || 0) + (clamp(-stickCurve(pd.ly) + keyY * 0.7, -1, 1) * rate[1] * k - (SH.wp || 0)) * ek;
    const yt = youTime(), // in a Counter slow you turn at nearly full speed (15j)
      flip = SH.flip > 0 ? Math.min(SH.flip, FLY.flip * dt) : 0,
      yaw = SH.wy * dt * yt + mx * mouse + flip + (SH.pull && SH.thr > 0 ? SH.pull * SHIP.pullBy * dt : 0),
      pitch = SH.wp * dt * yt - my * mouse;
    SH.flip = Math.max(0, (SH.flip || 0) - flip);
    A.f = rot3(A.f, A.u, yaw);
    A.f = rot3(A.f, A.r, -pitch);
    A.u = rot3(A.u, A.r, -pitch);
  }
  // level again, but for a spin something gave her (SH.wr, 17q)
  SH.wr = (SH.wr || 0) * Math.exp(-dt * SHIP.ease);
  A.u = rot3(A.u, A.f, -SH.wr * dt - clamp(A.r[2] * 2, -1, 1) * FLY.level * (1 - Math.abs(A.f[2])) * dt);
  squareUp(A);
  // how hard the view swings, and how hard she slides: she banks into both
  SH.yr = clamp(dot3(cross3(f0, A.f), A.u) / Math.max(dt, 0.001), -3, 3);
  const slide = (SH.vx * r0[0] + SH.vy * r0[1] + SH.vz * r0[2]) / SHIP.cruise;
  SH.bank = (SH.bank || 0) + (-SH.yr * 0.16 - clamp(slide, -1.3, 1.3) * 0.5 - (SH.bank || 0)) * (1 - Math.exp(-dt * 9));
  const n = held || SH.view === "cockpit" ? 1 : 1 - Math.exp(-dt * FLY.nose);
  for (let i = 0; i < 3; i++) {
    B.f[i] += (A.f[i] - B.f[i]) * n;
    B.u[i] += (A.u[i] - B.u[i]) * n;
  }
  squareUp(B);
  SH.noseWas = copyBasis(B);
}
// unlocked: the view turns slower while a ship is close to your aim, so it is easy to stay on
function aimFriction() {
  const [near, slow] = FLY.friction,
    off = SF.foes.reduce((m, e) => (e.dead || e.wait > 0 ? m : Math.min(m, offNose(posOf(SH), SH.A, posOf(e)).off)), 9);
  return off < near ? slow + ((1 - slow) * off) / near : 1;
}

// ---- picking a target ----
// locked: a flick of the stick or the mouse sideways goes to the next ship that way
function lockFlick(x, dt) {
  const L = FLY.lock;
  SH.flickM = (SH.flickM || 0) * Math.exp(-dt * 7) + mdx;
  if (Math.abs(x) < 0.3) SH.flicked = false;
  const go = Math.abs(x) > L.flick && !SH.flicked ? Math.sign(x) : Math.abs(SH.flickM) > L.mouse ? Math.sign(SH.flickM) : 0;
  if (!go) return;
  SH.flicked = true;
  SH.flickM = 0;
  nextTarget(go);
}
// every ship that is up and fighting
const liveFoes = () => SF.foes.filter(e => !e.dead && !(e.wait > 0));
// the best one to go for: near the middle of your view first, then near you
function bestTarget() {
  const at = posOf(SH),
    s = e => {
      const o = offNose(at, SH.A || SH.B, posOf(e));
      return o.off + o.d / 220;
    };
  return liveFoes().sort((a, b) => s(a) - s(b))[0] || null;
}
// the next target to that side (-1 left, 1 right), or round the lot of them
function nextTarget(side = 1) {
  const A = SH.A || SH.B,
    turn = e => {
      const to = [e.x - SH.x, e.y - SH.y, e.z - SH.z],
        a = Math.atan2(dot3(to, A.r), dot3(to, A.f)) * side;
      return a > 0.02 ? a : a + Math.PI * 2; // the way round to it, that way
    },
    others = liveFoes().filter(e => e !== SH.tgt);
  if (!others.length) return SH.tgt && !SH.tgt.dead ? undefined : void (SH.tgt = null);
  SH.tgt = others.sort((a, b) => turn(a) - turn(b))[0];
  SH.lock = 0;
  sfx("blip", 0.3);
}
// lock on or let go; with nobody out there she turns right round
function toggleFocus() {
  if (!liveFoes().length) return void (SH.flip = Math.PI);
  SH.focus = !SH.focus;
  if (SH.focus) SH.tgt = bestTarget();
  sfx("blip", SH.focus ? 0.5 : 0.2);
}
// your target each frame: a lost one gives way to the best one left; unlocked it is whatever is nearest your aim. With the Target lock
// perk a missile lock builds by itself on the ship you are locked on to, while you can see it
function targetTick(dt) {
  if (SH.tgt && (SH.tgt.dead || SH.tgt.wait > 0)) ((SH.tgt = null), (SH.lock = 0));
  if (!SH.tgt || !SH.focus) {
    const b = bestTarget();
    if (b !== SH.tgt) ((SH.tgt = b), (SH.lock = 0));
  }
  const e = lockedOn(),
    me = posOf(SH);
  if (!e || !stat("shipLock", 0) || !clearLine(me, posOf(e))) return void (SH.lock = Math.max(0, SH.lock - dt));
  const was = SH.lock;
  SH.lock = Math.min(1, SH.lock + (dt / SHIP.lockT) * (e.stagT > 0 ? 3 : 1)); // a staggered ship locks fast
  if (SH.lock >= 1 && was < 1) sfx("blip", 0.9);
}

// ---- moving ----
// one frame of moving: her speed goes where you push it, eased; lim: a berth's limit (17q)
function moveShip(dt, lim) {
  const w = shipWish(),
    push = Math.hypot(...w),
    e = lockedOn(),
    roll = rollStep(dt);
  if (SH.boostOn && (push < 0.3 || SH.en <= 0)) SH.boostOn = false; // a pad boost ends when you let go of the stick or run dry
  SH.boost = enTick(dt, (keys.ShiftLeft || SH.boostOn) && (push > 0.3 || keys.ShiftLeft) && !lim && !(SH.patchT > 0)); // (17i)
  SH.thr = push > 0.05 || SH.boost ? Math.max(push, SH.boost ? 1 : 0) * (w[0] < -0.4 ? -1 : 1) : 0;
  if (SH.boost && push <= 0.05) w[0] = 1; // boost alone goes straight on
  if (e && w[0] > 0) w[0] *= clamp((Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) - FLY.near) / 8, 0, 1);
  const slow = SH.patchT > 0 ? DUEL.patch.slow : 1,
    top = lim ? lim.top : SH.boost ? SHIP.boost : SHIP.cruise * slow * (w[0] < 0 ? 1 + w[0] * (1 - FLY.back) : 1),
    want = roll || viewDir(w).map(v => v * top),
    stun = TIME < (SH.stunT || 0) ? IMPACT.you.late : 1, // just hit: she is thrown, and answers late (17w)
    k = 1 - Math.exp(-dt * (roll ? FLY.roll.pull : lim ? 1.6 : (push > 0.05 || SH.boost ? FLY.go : FLY.stop) * stun));
  SH.vx += (want[0] - SH.vx) * k;
  SH.vy += (want[1] - SH.vy) * k;
  SH.vz += (want[2] - SH.vz) * k;
  moveSolid(dt); // (17r)
  SH.evCd = Math.max(0, (SH.evCd || 0) - dt);
  SH.evT = Math.max(0, (SH.evT || 0) - dt);
}

// ---- the roll ----
// a roll that way in your view (side right, up, on): a quick hop, and nothing hits you for most of it. It costs energy; Quick boost
// (Pilot tree) makes it cheaper and safe for longer
function dodgeShip(side, up = 0, on = 0) {
  if (MODE !== "ship" || SH.roll || (SH.evCd || 0) > 0 || SF.dead > 0) return;
  const k = stat("shipDodge", 0) > 0 ? 1 : 0,
    R = FLY.roll,
    n = Math.hypot(side, up, on) || 1;
  if (!enSpend(STRAIN.dodge * R.cost[k])) return;
  SH.A = SH.A || copyBasis(SH.B);
  SH.roll = { t: 0, way: [on / n, side / n, up / n], spin: side < 0 ? -1 : 1 };
  SH.evCd = R.time + SHIP.dodgeCd;
  SH.evT = R.safe[k];
  SH.stunT = 0;
  SH.perfect = false;
  const d = viewDir(SH.roll.way);
  sparkAt(SH.x - d[0] * 2, SH.y - d[1] * 2, SH.z - d[2] * 2, 18, 29, 8, 0.3, [SH.vx, SH.vy, SH.vz]);
  sfx("dash");
  rumble(120, 0.5, 0.3);
}
// a roll where your left stick (or W A S D) points; straight back when it rests
function rollHands() {
  const w = shipWish();
  if (Math.hypot(...w) < 0.3) return dodgeShip(0, 0, -1);
  dodgeShip(w[1], w[2], w[0]);
}
// the speed the roll wants this frame (quick off, easing out), or null when there is none
function rollStep(dt) {
  const R = SH.roll;
  if (!R) return null;
  R.t += dt * youTime();
  const u = R.t / FLY.roll.time;
  if (u >= 1) return (SH.roll = null);
  return viewDir(R.way).map(v => v * FLY.roll.speed * (1 - u * u * 0.8));
}
// how far round a roll has turned a ship, to draw it (radians): once round, eased at both ends
function rollTurn(R, time) {
  if (!R) return 0;
  const u = clamp(R.t / time, 0, 1);
  return -R.spin * Math.PI * 2 * u * u * (3 - 2 * u);
}

// ---- guns ----
// where a round of that speed must go from m: onto the target's path when it is near enough to your aim, else straight along your view
function gunAim(m, speed) {
  const lead = e => {
      const t = Math.hypot(e.x - m[0], e.y - m[1], e.z - m[2]) / speed;
      return norm3([e.x + (e.vx - SH.vx) * t - m[0], e.y + (e.vy - SH.vy) * t - m[1], e.z + (e.vz - SH.vz) * t - m[2]]);
    },
    e = lockedOn() || SH.tgt,
    A = SH.A || SH.B;
  if (e && !e.dead) {
    const d = lead(e);
    if (dot3(d, A.f) > Math.cos(FLY.gun[e === lockedOn() ? 1 : 0])) return d;
  }
  return norm3([0, 1, 2].map(i => posOf(SH)[i] + A.f[i] * 140 - m[i]));
}
// one of your rounds leaving a barrel: o adds to it (dmg, heavy, len, rgb)
function yourSlug(m, d, speed, o) {
  SLUGS.push({
    x: m[0],
    y: m[1],
    z: m[2],
    vx: SH.vx + d[0] * speed,
    vy: SH.vy + d[1] * speed,
    vz: SH.vz + d[2] * speed,
    life: SHIP.slugLife,
    c: 19,
    len: 4.5,
    rgb: [255, 200, 110],
    mine: true,
    hit: slugHitsCutter, // (17w)
    dmg: SHIP.slugDmg,
    ...o,
  });
}
// the cannon: heavy rounds from both wing roots by turns; a badly hurt runner's guns jam now and then
function shipGuns(dt, hurt) {
  SH.cd -= dt * youTime();
  SH.jam = Math.max(0, (SH.jam || 0) - dt);
  const trig = (mouseDown && document.pointerLockElement) || keys.KeyJ;
  if (breakerTick(dt)) return; // the heavy shot has the guns
  if (!trig || SH.cd > 0 || SH.jam > 0 || SH.patchT > 0 || TIME < (SH.stunT || 0)) return; // (your hands are on the patch, 17t; or she is staggering, 17x)
  if (hurt < 0.3 && Math.random() < 0.05) {
    SH.jam = 0.8;
    sfx("empty");
    toast("Guns jammed", 0.8);
    return;
  }
  const torn = SHIP_ST.gone.includes("gunR") ? 1 : SHIP_ST.gone.includes("gunL") ? -1 : 0; // one of them shot off: the other has to do
  SH.cd = SHIP.fireCd * stat("shipFireCd", 1) * (torn ? 1.7 : 1);
  SH.side = torn || -(SH.side || 1);
  const m = toWorld(posOf(SH), bankedBasis(), [1.85, SH.side * 1.075, -0.165]), // the barrel's tip
    a = gunAim(m, SHIP.slug),
    s = () => (Math.random() - 0.5) * 2 * SHIP.spread,
    d = norm3(a.map(v => v + s()));
  yourSlug(m, d, SHIP.slug);
  muzzleFlash(m, d, [SH.vx, SH.vy, SH.vz]); // (17g)
  sfx("shipgun", 0.5);
  rumble(50, 0.3, 0.3);
}
// the heavy shot (LT, right mouse): pressed, it winds up a moment, then one big round goes and the kick shoves you back. True while it winds
function breakerTick(dt) {
  const K = FLY.breaker,
    press = rDown && !SH.brkWas;
  SH.brkWas = rDown;
  SH.brkCd = Math.max(0, (SH.brkCd || 0) - dt * youTime());
  if (press && !(SH.brk > 0) && SH.brkCd <= 0 && !(SH.patchT > 0) && !SH.roll && enSpend(K.en)) {
    SH.brk = K.wind;
    sfx("breakwind", 0.5);
  }
  if (!(SH.brk > 0)) return false;
  if (SH.roll) return ((SH.brk = 0), false); // rolled out of it
  const m = toWorld(posOf(SH), bankedBasis(), [2.6, 0, -0.3]);
  if (Math.random() < dt * 60) sparkAt(...m, 2, 27, 3, 0.2, [SH.vx, SH.vy, SH.vz]);
  if ((SH.brk -= dt) > 0) return true;
  SH.brk = 0;
  SH.brkCd = K.cd;
  const d = gunAim(m, K.speed);
  yourSlug(m, d, K.speed, { dmg: K.dmg, heavy: true, len: 9, rgb: [150, 235, 255], c: 27 });
  for (const [i, k] of ["vx", "vy", "vz"].entries()) SH[k] -= d[i] * K.push;
  muzzleFlash(m, d, [SH.vx, SH.vy, SH.vz]);
  fxBurst("flash", ...m, 4, 6, 0.16, { base: [SH.vx, SH.vy, SH.vz], dir: d, spread: 0.3, size: 2 });
  SH.kick = 0.9;
  SH.shake = Math.max(SH.shake || 0, 0.16);
  sfx("breaker", 0.9);
  rumble(180, 0.9, 0.7);
  return true;
}

// ---- the view ----
// the chase camera's place and way this frame: behind her along the view, hanging back a little against her speed so every push reads
function chaseView(ez) {
  const A = SH.A || SH.B;
  if (!SF.cam) SF.cam = { ...copyBasis(A), o: A.f.map((v, i) => -v * 11 + A.u[i] * 3) };
  const C = SF.cam,
    K = SHIP.cam;
  for (let i = 0; i < 3; i++) {
    C.f[i] += (A.f[i] - C.f[i]) * ez(K.ease);
    C.u[i] += (A.u[i] - C.u[i]) * ez(K.ease * 0.7);
  }
  squareUp(C);
  const v = [SH.vx, SH.vy, SH.vz],
    goal = toWorld(
      v.map(q => -q * K.lag),
      C,
      [-K.back - SH.boostK * 3, 0, K.up],
    );
  for (let i = 0; i < 3; i++) C.o[i] += (goal[i] - C.o[i]) * ez(K.place);
  const L = reelLag(), // (17x)
    at = berthCam(camClear([SH.x + C.o[0] + L[0], SH.y + C.o[1] + L[1], SH.z + C.o[2] + L[2]], FDT)), // (17r) (in a berth the walls hold it in, 17q)
    look = toWorld(posOf(SH), C, [30, 0, 0.4]).map((v, i) => v + L[i]);
  return [at, norm3([look[0] - at[0], look[1] - at[1], look[2] - at[2]]), C.u];
}
SFX.shipgun = (nz, tone) => {
  tone("sine", 150, 42, 0.13, 0.5);
  tone("square", 900, 240, 0.025, 0.07);
  nz(0.09, 3200, 300, 0.4);
};
SFX.breakwind = (nz, tone) => tone("sawtooth", 90, 420, 0.28, 0.1);
SFX.breaker = (nz, tone) => {
  tone("sine", 120, 24, 0.5, 0.9);
  tone("square", 1500, 200, 0.05, 0.12);
  nz(0.35, 4200, 160, 0.7);
  nz(0.8, 700, 80, 0.2, "lowpass", 0.7, 0.05);
};

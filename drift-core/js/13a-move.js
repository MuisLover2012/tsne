// ===== moving: your body in the room. Speeds are in cells per second (a cell is about two metres) =====
// You speed up and slow down at a set rate (no ice, no snapping), collide as a circle so you slide along walls and round
// corners, and the same collision moves the guards. Mouse look goes straight onto the view; the stick has a dead zone
// and a response curve (see pollPad in 09-ui).
const MOVE = {
  walk: 2.1, // forward
  back: 1.45,
  strafe: 1.8,
  run: 3.7,
  crouch: 0.5, // speed factor at full crouch
  ads: 0.6, // speed factor aiming down the sights
  accel: 16, // cells/s² toward the speed you want
  runAccel: 10,
  stop: 14, // cells/s² when you let go
  slideT: 0.75,
  slideBoost: 1.3,
  slideDrag: 1.15,
  slideCd: 0.5,
  dodge: 6.2,
  dodgeT: 0.22,
  dodgeCd: 0.7,
  r: 0.22, // your body radius
  sens: 0.0025, // mouse: radians per count
  pitchSens: 0.3, // mouse: horizon pixels per count
  keyTurn: 2.2, // arrow keys: radians per second
};
// change a body's velocity toward (wx, wy) by at most a·dt
function accelBody(o, wx, wy, a, dt) {
  const dx = wx - o.vx,
    dy = wy - o.vy,
    d = Math.hypot(dx, dy),
    s = a * dt;
  if (d <= s) {
    o.vx = wx;
    o.vy = wy;
  } else {
    o.vx += (dx / d) * s;
    o.vy += (dy / d) * s;
  }
}
// move a round body (you or a guard) by (dx, dy), in small steps, pushed out of walls, closed doors, props and other
// bodies; whatever part of its velocity points into what it hit is dropped, so it slides along instead of sticking
function bodyMove(o, dx, dy, r) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / (r * 0.7)));
  for (let i = 0; i < n; i++) {
    o.x += dx / n;
    o.y += dy / n;
    for (let k = 0; k < 2; k++) pushOut(o, r);
  }
}
// push a body out of one box it overlaps (min and max corners), along the shortest way out
function pushBox(o, r, x0, y0, x1, y1) {
  const qx = clamp(o.x, x0, x1),
    qy = clamp(o.y, y0, y1);
  let nx = o.x - qx,
    ny = o.y - qy,
    d = Math.hypot(nx, ny);
  if (d >= r) return;
  let pen;
  if (d > 1e-5) {
    nx /= d;
    ny /= d;
    pen = r - d;
  } else {
    // the centre is inside the box: out through the nearest side
    const l = o.x - x0,
      rr = x1 - o.x,
      t = o.y - y0,
      b = y1 - o.y,
      m = Math.min(l, rr, t, b);
    [nx, ny] = m === l ? [-1, 0] : m === rr ? [1, 0] : m === t ? [0, -1] : [0, 1];
    pen = m + r;
  }
  o.x += nx * pen;
  o.y += ny * pen;
  const vn = o.vx * nx + o.vy * ny;
  if (vn < 0) {
    o.vx -= vn * nx;
    o.vy -= vn * ny;
  }
}
function pushOut(o, r) {
  for (let cy = Math.floor(o.y - r); cy <= Math.floor(o.y + r); cy++)
    for (let cx = Math.floor(o.x - r); cx <= Math.floor(o.x + r); cx++)
      if (solid(cx + 0.5, cy + 0.5)) pushBox(o, r, cx, cy, cx + 1, cy + 1);
  for (const p of PROPS) {
    if (p.gone || Math.abs(o.x - p.x) > p.hx + r || Math.abs(o.y - p.y) > p.hy + r) continue;
    pushBox(o, r, p.x - p.hx, p.y - p.hy, p.x + p.hx, p.y + p.hy);
  }
  // other bodies: each one only pushes itself out, so two that meet both step aside
  const bodies = o === P ? ENEMIES : [P, ...ENEMIES];
  for (const b of bodies) {
    if (b === o || b.dead || !b) continue;
    const dx = o.x - b.x,
      dy = o.y - b.y,
      d = Math.hypot(dx, dy),
      m = r + 0.2;
    if (d >= m || d < 1e-5) continue;
    o.x += (dx / d) * (m - d) * 0.5;
    o.y += (dy / d) * (m - d) * 0.5;
  }
}
// the direction you're asking to move in, from keys and the left stick: [forward, right], at most length 1
function moveInput() {
  let f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - PAD.my,
    s = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + PAD.mx;
  const l = Math.hypot(f, s);
  if (l > 1) {
    f /= l;
    s /= l;
  }
  return [f, s];
}
// which way a dodge goes: where you're pushing, or straight back
function dodgeDir() {
  const [f, s] = moveInput(),
    l = Math.hypot(f, s);
  return l < 0.2 ? [-1, 0] : [f / l, s / l];
}
// look: the mouse turns you directly; the stick and the arrow keys turn you at a rate
function lookTick(dt) {
  const k = 1 - 0.4 * P.ads,
    a0 = P.a;
  P.a += mdx * MOVE.sens * k + (PAD.yaw + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * MOVE.keyTurn) * k * dt;
  P.pitch = clamp(
    P.pitch - mdy * MOVE.pitchSens * k - PAD.pitch * k * dt + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 80 * dt,
    -150,
    110,
  ); // down to your feet, up to the ceiling
  // the gun lags a touch behind fast turns
  P.sway += (((P.a - a0) / Math.max(dt, 0.001)) * -0.06 - P.sway) * Math.min(1, dt * 10);
  // recoil: each shot climbs the view, which mostly settles back
  const rr = P.rk * Math.min(1, dt * 7);
  P.rk -= rr;
  P.pitch -= rr * 0.8;
}
// stance and feet: sprint, crouch, slide, dodge, then speed up toward the speed you want and move
function moveTick(dt) {
  const [f, s] = moveInput(),
    ck = !!keys.KeyC || !!P.crT;
  P.noRun -= dt;
  P.dodgeCd -= dt;
  P.dodgeT -= dt;
  P.slide -= dt;
  P.slideCd -= dt;
  const run = (keys.ShiftLeft || keys.ShiftRight) && f > 0.5 && P.noRun <= 0 && P.ads < 0.3 && P.slide <= 0;
  // crouch while sprinting: slide
  if (ck && !P.ck && P.run && P.spd > 2.6 && P.slideCd <= 0) {
    P.slide = MOVE.slideT;
    P.slideCd = MOVE.slideT + MOVE.slideCd;
    const k = Math.min(MOVE.slideBoost, 5 / Math.max(P.spd, 0.1));
    P.vx *= k;
    P.vy *= k;
    sfx("slide");
  }
  // sprinting stands you up
  if (run && P.cr > 0.3 && P.slide <= 0) P.crT = false;
  P.ck = ck;
  const crouching = (ck && !(run && P.slide <= 0)) || P.slide > 0;
  P.cr += ((crouching ? 1 : 0) - P.cr) * Math.min(1, dt * 9);
  if (P.dodgeReq) {
    const [a, b] = P.dodgeReq;
    P.dodgeReq = null;
    if (P.dodgeCd <= 0 && P.slide <= 0) {
      const c = Math.cos(P.a),
        sn = Math.sin(P.a);
      P.vx = (c * a - sn * b) * MOVE.dodge;
      P.vy = (sn * a + c * b) * MOVE.dodge;
      P.dodgeCd = MOVE.dodgeCd;
      P.dodgeT = MOVE.dodgeT;
      sfx("dash");
      P.shake = Math.max(P.shake, 0.05);
    }
  }
  // the speed you want, in your own frame: forward, back and sideways differ; diagonals are no faster
  const base = run ? MOVE.run : MOVE.walk;
  let wf = f > 0 ? f * base : f * MOVE.back,
    ws = s * MOVE.strafe;
  const cap = f > 0.3 ? base : Math.max(MOVE.back, MOVE.strafe),
    L = Math.hypot(wf, ws);
  if (L > cap) {
    wf *= cap / L;
    ws *= cap / L;
  }
  const mul = (1 - (1 - MOVE.crouch) * P.cr) * (1 - (1 - MOVE.ads) * P.ads);
  const c = Math.cos(P.a),
    sn = Math.sin(P.a),
    wx = (c * wf - sn * ws) * mul,
    wy = (sn * wf + c * ws) * mul;
  if (P.slide > 0) {
    // sliding: you keep your speed and bleed it off, and can steer only a little
    const k = Math.exp(-MOVE.slideDrag * dt);
    P.vx *= k;
    P.vy *= k;
    if (Math.hypot(P.vx, P.vy) < 1.2) P.slide = 0;
    if (P.slide <= 0) P.dip = 0.6;
  } else if (P.dodgeT > 0) {
    const k = Math.exp(-6 * dt);
    P.vx *= k;
    P.vy *= k;
    if (P.dodgeT <= dt) P.dip = 0.5;
  } else {
    const want = Math.hypot(wx, wy) > 0.01,
      turnBack = P.vx * wx + P.vy * wy < 0;
    const a = !want ? MOVE.stop : (run ? MOVE.runAccel : MOVE.accel) * (turnBack ? 1.3 : 1);
    accelBody(P, wx, wy, a, dt);
  }
  bodyMove(P, P.vx * dt, P.vy * dt, MOVE.r);
  const spd = Math.hypot(P.vx, P.vy),
    ps = P.step;
  P.spd = spd;
  P.run = run && spd > 1;
  // steps: the head bobs once per step and each step makes a sound (soft when crouched)
  if (P.slide <= 0 && P.dodgeT <= 0) {
    P.step += spd * dt * 1.7;
    if (Math.floor(P.step) !== Math.floor(ps) && spd > 0.4) sfx(P.run ? "stepm" : "step", P.cr > 0.5 ? 0.35 : P.run ? 1 : 0.7);
  }
  P.dip = Math.max(0, P.dip - dt * 3);
}
// doors slide open for you or a guard close by
function doorTick(dt) {
  for (const k in DOORS) {
    const d = DOORS[k],
      cx = d.x + 0.5,
      cy = d.y + 0.5,
      near = Math.hypot(P.x - cx, P.y - cy) < 1.9 || ENEMIES.some(e => !e.dead && Math.hypot(e.x - cx, e.y - cy) < 1.5);
    const was = d.open;
    d.open = clamp(d.open + (near ? 2.5 : -2.5) * dt, 0, 1);
    if (was === 0 && d.open > 0) snd("door");
  }
}
// one frame on foot: look, move, the gun, doors, the guards, and what E would do
function updWalk(dt) {
  P.melCd = Math.max(0, (P.melCd || 0) - dt);
  P.mel = Math.max(0, (P.mel || 0) - dt);
  lookTick(dt);
  moveTick(dt);
  gunTick(dt);
  doorTick(dt);
  updParts(dt);
  healTick(dt);
  lootTick();
  if (updEnemies(dt)) return;
  const tk = takedownTarget(),
    u = levelThing();
  if (tk) setPrompt("Silent takedown", () => takedown(tk));
  else if (u) setPrompt(u.n + " · " + u.a(), u.f);
  else setPrompt(null);
}

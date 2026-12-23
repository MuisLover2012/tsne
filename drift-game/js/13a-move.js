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
  dodgeIfr: 0.4, // seconds from the start of a dodge in which bolts pass through you
  airDodgeLift: 1.3, // a dodge in mid-air (one per jump) also lifts you a little, so it can carry you over a gap
  wallReach: 0.42, // how close a wall must be to kick off it
  wallKick: 4.2, // speed away from the wall
  wallJumpV: 2.9, // upward speed of a wall jump
  wallJumps: 3, // most wall jumps before you touch the deck again
  r: 0.22, // your body radius
  sens: 0.0025, // mouse: radians per count
  pitchSens: 0.3, // mouse: horizon pixels per count
  keyTurn: 2.2, // arrow keys: radians per second
  vaultH: 0.62, // cover up to this high can be vaulted
  stepH: 0.45, // floor mode: a neighbouring floor more than this higher or lower (about a metre) is a ledge you can't walk over
  vaultT: 0.42, // seconds a vault takes
  jumpV: 2.8, // upward speed of a jump (cells/s): about 0.44 cells high, 0.6 s in the air
  grav: 9,
  airAccel: 0.25, // how much of your ground acceleration you keep in the air (a little steering)
  lean: 0.34, // how far your head moves out when you lean
  sprint: 8, // seconds of sprint on a full stamina (Endurance's "stamina" stretches it)
  stamBack: 4, // seconds to fill stamina back up from empty, once you stop sprinting
  stamWait: 0.8, // seconds after a sprint before it starts filling
  winded: 0.3, // run dry and you can't sprint again until it's back to this share
};
// stamina: sprinting uses it up; run dry and you're winded (no sprint) until it fills back past MOVE.winded
function staminaTick(dt) {
  if (P.stam == null) P.stam = 1;
  if (P.run) {
    P.stam = Math.max(0, P.stam - dt / stat("stamina", MOVE.sprint));
    P.stamT = 0;
    if (P.stam <= 0) P.winded = true;
  } else if ((P.stamT = (P.stamT || 0) + dt) > MOVE.stamWait) P.stam = Math.min(1, P.stam + dt / MOVE.stamBack);
  if (P.winded && P.stam >= MOVE.winded) P.winded = false;
}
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
// bodies that systems put in your way, refilled each frame: { x, y, r } (18v-life puts the people of its scenes here)
const BLOCKERS = [];
// a framed door's cell (`doorStyle: "frame"`): only the wall across its middle blocks (the alcoves each side are floor): its
// jambs always, the whole opening while the door is shut
function pushDoor(o, r, d, cx, cy) {
  const v0 = 0.5 - DOOR.band - DOOR.stop,
    v1 = 0.5 + DOOR.band + DOOR.stop,
    shut = d.open < 0.85,
    a = shut ? 1 : d.ua - DOOR.slack,
    b = shut ? 1 : d.ub + DOOR.slack;
  if (d.ax === 0) {
    if (a > 0) pushBox(o, r, cx + v0, cy, cx + v1, cy + Math.min(a, 1));
    if (b < 1) pushBox(o, r, cx + v0, cy + b, cx + v1, cy + 1);
  } else {
    if (a > 0) pushBox(o, r, cx, cy + v0, cx + Math.min(a, 1), cy + v1);
    if (b < 1) pushBox(o, r, cx + b, cy + v0, cx + 1, cy + v1);
  }
}
// is (x, y) in or just before a doorway: someone standing there doesn't stop you, so a doorway is never jammed
function nearDoor(x, y) {
  for (let j = (y | 0) - 1; j <= (y | 0) + 1; j++)
    for (let i = (x | 0) - 1; i <= (x | 0) + 1; i++)
      if (MAP[j] && MAP[j][i] === "D" && Math.hypot(x - i - 0.5, y - j - 0.5) < 0.8) return true;
  return false;
}
// pressed against people (BLOCKERS) for over a second: you squeeze past them until you are clear
const SLIP = { t: 0, last: -1 };
function slipPast() {
  if (TIME - SLIP.last > 0.3) SLIP.t = 0;
  if (SLIP.last !== TIME) ((SLIP.t += TIME - SLIP.last < 0.1 ? TIME - SLIP.last : 0), (SLIP.last = TIME));
  return SLIP.t > 1;
}
// push a body out of walls, doors, props and other bodies
function pushOut(o, r) {
  const fh = CUR.fh,
    own = fh ? fh[clamp(o.y | 0, 0, MH - 1) * MW + clamp(o.x | 0, 0, MW - 1)] : 0;
  if (CUR.leap) leapCarry(o, own);
  for (let cy = Math.floor(o.y - r); cy <= Math.floor(o.y + r); cy++)
    for (let cx = Math.floor(o.x - r); cx <= Math.floor(o.x + r); cx++) {
      const d = CUR.dframe && MAP[cy] && MAP[cy][cx] === "D" && DOORS[cy * MW + cx];
      if (d) pushDoor(o, r, d, cx, cy);
      else if (solid(cx + 0.5, cy + 0.5)) pushBox(o, r, cx, cy, cx + 1, cy + 1);
      else if (fh && (CUR.leap ? leapBlocks(o, fh[cy * MW + cx] - own) : Math.abs(fh[cy * MW + cx] - own) > MOVE.stepH))
        pushBox(o, r, cx, cy, cx + 1, cy + 1); // a ledge up or down (or a thing you can leap onto, 13y)
    }
  if (o === P)
    for (const b of BLOCKERS) {
      const dx = P.x - b.x,
        dy = P.y - b.y,
        d = Math.hypot(dx, dy),
        m = r + b.r;
      if (d >= m || d < 1e-5 || nearDoor(b.x, b.y) || slipPast()) continue;
      P.x += (dx / d) * (m - d);
      P.y += (dy / d) * (m - d);
      const vn = (P.vx * dx + P.vy * dy) / d;
      if (vn < 0) ((P.vx -= (vn * dx) / d), (P.vy -= (vn * dy) / d));
    }
  for (const p of PROPS) {
    if (p.gone || Math.abs(o.x - p.x) > p.hx + r || Math.abs(o.y - p.y) > p.hy + r) continue;
    if (o === P && P.jz > p.h - 0.02) continue; // jumping clear over something low
    pushBox(o, r, p.x - p.hx, p.y - p.hy, p.x + p.hx, p.y + p.hy);
  }
  // other bodies: each one only pushes itself out, so two that meet both step aside
  const bodies = o === P ? [...ENEMIES, ...PEOPLE] : [P, ...ENEMIES, ...PEOPLE];
  for (const b of bodies) {
    if (b === o || b.dead || b.enemy || b.held || !b) continue; // someone held (13l, 15g) moves with you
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
  const k = (1 - 0.4 * P.ads) * stat("turn", 1), // turn: a heavy gun swings slower (15g)
    a0 = P.a,
    p0 = P.pitch,
    as = aimAssist(dt); // pad aim assist: slower over a target
  P.a += mdx * MOVE.sens * k + (PAD.yaw * as + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * MOVE.keyTurn) * k * dt;
  P.pitch = clamp(
    P.pitch - mdy * MOVE.pitchSens * k - PAD.pitch * as * k * dt + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 80 * dt,
    -120,
    95,
  ); // down to your feet, up to the ceiling (less than before: past this the view stretches badly)
  // the gun lags a touch behind fast turns, a heavy one far more
  const heft = stat("heft", 0);
  P.sway += (((P.a - a0) / Math.max(dt, 0.001)) * -0.06 * (0.7 + 1.6 * heft) - P.sway) * Math.min(1, dt * (11 - 6 * heft));
  // recoil: each shot climbs the view, which mostly settles back
  const rr = P.rk * Math.min(1, dt * kick("recover"));
  P.rk -= rr;
  P.pitch -= rr * kick("ret");
  feelTick(dt, P.a - a0, P.pitch - p0);
}
// stance and feet: sprint, crouch, slide, dodge, then speed up toward the speed you want and move
function moveTick(dt) {
  leanTick(dt);
  if (P.vault) return vaultTick(dt);
  const [f, s] = moveInput(),
    ck = !!keys.KeyC || !!P.crT;
  P.noRun -= dt;
  P.landT -= dt;
  P.dodgeCd -= dt;
  P.dodgeT -= dt;
  P.ifr = (P.ifr || 0) - dt;
  P.slide -= dt;
  P.slideCd -= dt;
  const air = jumpTick(dt),
    dry = P.winded && !stat("reserveRun", 0), // winded: no sprint, unless On reserve (15i) lets you run on health
    sprint = (keys.ShiftLeft || keys.ShiftRight) && f > 0.5 && P.noRun <= 0 && P.ads < 0.3 && P.slide <= 0 && !dry,
    // sprint while crouched with Infiltration's Crouch run: fast, low and quiet, even with a body on your shoulder
    crun = sprint && ck && stat("crouchRun", 0) > 0 && (!P.drag || P.carry),
    run = sprint && !P.drag && !crun;
  // crouch while sprinting: slide
  if (ck && !P.ck) bufferPress("slide"); // crouch a moment before you reach slide speed still slides
  if (P.buf.slide > 0 && P.run && !air && P.spd > 2.6 && P.slideCd <= 0 && stat("slides", 1) >= 1) {
    P.buf.slide = 0;
    P.slide = MOVE.slideT;
    P.slideCd = MOVE.slideT + MOVE.slideCd;
    const k = Math.min(MOVE.slideBoost, 5 / Math.max(P.spd, 0.1));
    P.vx *= k;
    P.vy *= k;
    sfx("slide");
    emit("slide", {});
  }
  // sprinting stands you up
  if (run && P.cr > 0.3 && P.slide <= 0) P.crT = false;
  P.ck = ck;
  const crouching = (ck && !(run && P.slide <= 0)) || P.slide > 0;
  P.cr += ((crouching ? 1 : 0) - P.cr) * Math.min(1, dt * 9);
  if (P.dodgeReq && stat("dodges", 1) < 1) P.dodgeReq = null; // no dodge until a perk gives it
  if (P.dodgeReq) {
    const [a, b] = P.dodgeReq;
    // a dodge pressed while the last one cools down waits a moment for it
    if (P.dodgeReqT == null) P.dodgeReqT = FEEL.buf;
    if ((P.dodgeReqT -= dt) <= 0) P.dodgeReq = P.dodgeReqT = null;
    const airLeft = !air || (P.airDodged || 0) < Math.round(stat("airDodges", 1)); // dodges per jump
    if (P.dodgeCd <= 0 && P.slide <= 0 && airLeft) {
      P.dodgeReq = P.dodgeReqT = null;
      P.ifr = stat("dodgeIfr", MOVE.dodgeIfr);
      if (air) {
        P.airDodged = (P.airDodged || 0) + 1;
        P.jv = Math.max(P.jv, MOVE.airDodgeLift);
      }
      const c = Math.cos(P.a),
        sn = Math.sin(P.a);
      const dv = stat("dodge", MOVE.dodge);
      P.vx = (c * a - sn * b) * dv;
      P.vy = (sn * a + c * b) * dv;
      P.dodgeCd = stat("dodgeCd", MOVE.dodgeCd);
      P.dodgeT = MOVE.dodgeT;
      sfx("dash");
      emit("dodge", {});
      P.shake = Math.max(P.shake, 0.05);
    }
  }
  // the speed you want, in your own frame: forward, back and sideways differ; diagonals are no faster
  const pace = stat("gunPace", 1),
    out = clamp(P.gun, 0, 1), // a gun put away weighs nothing
    base = (run || crun ? stat("run", MOVE.run) : stat("walk", MOVE.walk)) * (Math.max(1, pace) * (1 - out) + pace * out);
  const near = P.nudge; // a system walks you a step (13x: up to what you hand over), while you don't walk yourself
  P.nudge = null;
  let wf = f > 0 ? f * base : f * MOVE.back,
    ws = s * MOVE.strafe;
  const cap = f > 0.3 ? base : Math.max(MOVE.back, MOVE.strafe),
    L = Math.hypot(wf, ws);
  if (L > cap) {
    wf *= cap / L;
    ws *= cap / L;
  }
  const mul =
    (crun ? stat("crouchRun", 0) : 1 - (1 - MOVE.crouch) * P.cr) *
    (1 - (1 - MOVE.ads) * P.ads) *
    (1 - 0.5 * Math.abs(P.lean)) *
    (P.drag ? stat(P.carry ? "carrySpeed" : "dragSpeed", P.carry ? 0.85 : 0.45) : 1); // hauling a body slows you (Pack mule less)
  const c = Math.cos(P.a),
    sn = Math.sin(P.a),
    [wx, wy] = near && !f && !s ? near : [(c * wf - sn * ws) * mul, (sn * wf + c * ws) * mul];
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
    if (P.dodgeT <= dt) {
      P.dip = 0.5;
      P.dodgeT = 0;
      if (takeBuffered("jump")) tryJump();
    }
  } else {
    const want = Math.hypot(wx, wy) > 0.01,
      turnBack = P.vx * wx + P.vy * wy < 0;
    const a =
      (!want ? MOVE.stop : (run || crun ? MOVE.runAccel : MOVE.accel) * (turnBack ? 1.3 : 1)) *
      (1 - 0.5 * stat("heft", 0) * out) * // a big gun is slow to get going and to stop (15a WHEFT)
      (air ? stat("airAccel", MOVE.airAccel) : 1);
    accelBody(P, wx, wy, a, dt);
  }
  const ox = P.x,
    oy = P.y;
  bodyMove(P, P.vx * dt, P.vy * dt, MOVE.r);
  const spd = Math.hypot(P.vx, P.vy),
    ps = P.step;
  P.spd = spd;
  P.run = run && spd > 1 && !air;
  P.crun = crun && spd > 1 && !air;
  staminaTick(dt);
  // your body's legs (third person) go by the ground they cover, in the gait that suits the speed
  if (P.slide <= 0 && P.dodgeT <= 0 && !air) {
    const kind = P.run ? "run" : P.crun ? "crun" : null,
      o = { fa: P.bodyA ?? P.a, aim: P.gun > 0.5 && !kind && P.rel <= 0, crouch: P.cr, kind, r: MOVE.r };
    P.gph = (P.gph || 0) + gaitAdvance(P, P.x - ox, P.y - oy, dt, P.gph || 0, o);
  }
  // steps: the head bobs once per step and each step makes a sound (soft when crouched); none in the air
  if (P.slide <= 0 && P.dodgeT <= 0 && !air) {
    P.step += spd * dt * 1.7;
    if (Math.floor(P.step) !== Math.floor(ps) && spd > 0.4) {
      sfx(footKey(P.cr > 0.5 ? "S" : P.run ? "R" : "W", P.x, P.y), 1); // the floor under you decides the step (02b)
      spaceTick();
    }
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
    d.open = d.hold !== undefined ? d.hold : clamp(d.open + (near ? 2.5 : -2.5) * dt, 0, 1); // hold: a door something keeps (18v-life, 18u-intro)
    if (was === 0 && d.open > 0) snd("door");
  }
  // a double door's two leaves move as one: as the half something holds, else as the more open half
  for (const k in DOORS) {
    const d = DOORS[k],
      m = d.mate;
    if (!m || k > m.y * MW + m.x) continue;
    const v =
      d.hold !== undefined && m.hold === undefined
        ? d.open
        : m.hold !== undefined && d.hold === undefined
          ? m.open
          : Math.max(d.open, m.open);
    d.open = m.open = v;
  }
}
// one frame on foot: look, move, the gun, doors, the guards, and what E would do
function updWalk(dt) {
  if (CUT.on) return cutTick(dt); // a cutscene plays (18m): the world waits
  if (INTRO.lock) return introLock(dt); // the intro holds you for a moment (18u): waking, dressing
  if (P.stop > 0) return void (P.stop -= dt); // hit-stop: the world holds still for a moment
  if (P.down > 0) return downTick(dt);
  if (TALK.p) talkStep(dt); // you talk to someone: everything else goes on (13k)
  if (GRAB.on) return struggleTick(dt); // locked in a struggle (13l): the room goes on, you don't
  P.melCd = Math.max(0, (P.melCd || 0) - dt);
  P.mel = Math.max(0, (P.mel || 0) - dt);
  updLight();
  const ydt = dt * youTime(); // your own time: faster than the world's in a Predator-time slow motion (13g)
  lookTick(ydt);
  moveTick(ydt);
  gunTick(ydt);
  doorTick(dt);
  fxTick(dt, true); // particles (05c-fx)
  updThrown(dt);
  dragTick(dt);
  healTick(dt);
  lootTick();
  peopleTick(dt);
  if (updEnemies(dt)) return;
  if (TALK.p && talkFacing()) return void setPrompt(null); // E is for whoever you talk to (13k)
  if (P.held) return askPrompt(); // a system holds you in place (18zd): E is for what it offers
  const tk = takedownTarget(),
    u = levelThing(),
    pp = !u && talkTarget(),
    dg = !tk && !u && !pp && (P.drag || dragTarget()),
    vs = !tk && !u && !pp && !dg && !INTRO.ride && vaultSpot();
  takedownHold(dt, tk);
  if (tk && P.tdHold > 0)
    setPrompt("Taking down… " + Math.round((P.tdHold / stat("takedownHold", TAKEDOWN_HOLD)) * 100) + "%", null, holdKey());
  else if (pp) setPrompt(pp.state === "surrender" ? "Rob " + pp.name : "Talk to " + pp.name, () => startTalk(pp));
  else if (u) setPrompt(u.n + " · " + u.a(), u.f);
  else if (dg)
    bodyPrompt(dg); // search it, drag it or hide it (13m)
  else if (vs) setPrompt("Vault <small>(or Space)</small>", () => startVault(vs));
  else if (tk) setPrompt("Hold: silent takedown", null, holdKey());
  else askPrompt();
}
// what a system offers to do on E when nothing else is near ({ t: the words, cb: what E does }), filled by "prompt"
const PROMPT_ASK = { t: null, cb: null };
// nothing here: a system may offer something ("prompt": 15g's human shield)
function askPrompt() {
  PROMPT_ASK.t = PROMPT_ASK.cb = null;
  emit("prompt", PROMPT_ASK);
  setPrompt(PROMPT_ASK.t, PROMPT_ASK.cb);
}
// a wall or tall cover where your head would be at (x, y)
const headBlocked = (x, y) =>
  solid(x, y) ||
  PROPS.some(p => !p.gone && p.h > EYE - 0.25 && Math.abs(x - p.x) < p.hx + 0.06 && Math.abs(y - p.y) < p.hy + 0.06);
// with a pad, aiming while pressed up against a wall or tall cover leans you round its open side by itself (the side
// you already lean to when both are open); 0 when your view ahead is clear or both sides are shut
function autoLean() {
  if (!padOn() || !PAD.ads) return 0;
  const fx = Math.cos(P.a),
    fy = Math.sin(P.a),
    shut = (x, y) => [0.35, 0.7].some(d => headBlocked(x + fx * d, y + fy * d)),
    open = s => {
      const x = P.x - fy * s * (MOVE.lean + 0.12),
        y = P.y + fx * s * (MOVE.lean + 0.12);
      return !headBlocked(x, y) && !shut(x, y);
    };
  if (!shut(P.x, P.y)) return 0;
  const r = open(1),
    l = open(-1);
  return r && l ? Math.sign(P.lean) || 1 : r ? 1 : l ? -1 : 0;
}
// lean: hold Z or X (d-pad left or right) to put your head round a corner or past cover while your body stays put.
// Your eye (P.ex, P.ey) moves out as far as there is room; guards see and shoot at your eye, so leaning shows less of you
function leanTick(dt) {
  const held = (keys.KeyX || PAD.leanR ? 1 : 0) - (keys.KeyZ || PAD.leanL ? 1 : 0),
    want = P.run || P.slide > 0 || P.vault ? 0 : held || autoLean();
  P.lean += (want - P.lean) * Math.min(1, dt * 9);
  const rx = -Math.sin(P.a),
    ry = Math.cos(P.a);
  let off = MOVE.lean * P.lean;
  // pull the head back in until it isn't inside a wall or tall cover
  while (Math.abs(off) > 0.01) {
    const m = off + Math.sign(off) * 0.12, // keep the eye a hand's width off the wall
      x = P.x + rx * m,
      y = P.y + ry * m;
    if (!headBlocked(x, y)) break;
    off -= Math.sign(off) * 0.02;
  }
  P.leanOff = off;
  P.ex = P.x + rx * off;
  P.ey = P.y + ry * off;
  // how lit you are where your head is (0 dark .. 1 bright): guards see you further in light
  P.lit = clamp(lmAt(P.ex, P.ey) * 1.5 + 0.3, 0, 1);
  // how visible that makes you (0.25 in deep shadow .. 1 in full light); your own muzzle flash lights you up for a moment
  P.flashT = Math.max(0, (P.flashT || 0) - dt);
  P.vis = Math.max(0.25 + 0.75 * P.lit ** 1.3, P.flashT > 0 ? 0.6 + P.flashT : 0);
}
// is there room for your body here (no wall, door, prop or guard)
function spotFree(x, y, r) {
  if (solid(x - r, y - r) || solid(x + r, y - r) || solid(x - r, y + r) || solid(x + r, y + r) || propAt(x, y, r)) return false;
  return !ENEMIES.some(e => !e.dead && Math.hypot(e.x - x, e.y - y) < r + 0.2);
}
// the vault in front of you, if any: waist-high cover within reach, and open floor on its far side. Returns [x, y]
function vaultSpot() {
  if (P.slide > 0 || P.vault || P.dodgeT > 0) return null;
  const c = Math.cos(P.a),
    s = Math.sin(P.a),
    r = MOVE.r,
    over = (x, y, p, m) => Math.abs(x - p.x) < p.hx + m && Math.abs(y - p.y) < p.hy + m;
  let t0 = -1;
  for (let t = 0.05; t <= 0.7 && t0 < 0; t += 0.05) {
    const x = P.x + c * t,
      y = P.y + s * t;
    if (solid(x, y)) return null;
    for (const p of PROPS)
      if (!p.gone && over(x, y, p, r)) {
        if (p.h > MOVE.vaultH || p.mm.noVault || LEVEL.noVault) return null; // furniture (`noVault` on the model, 04e-interior, or on the whole level: the Well's shops) is never vaulted
        t0 = t;
      }
  }
  if (t0 < 0) return null;
  const fh = CUR.fh,
    hAt = (x, y) => (fh ? fh[clamp(y | 0, 0, MH - 1) * MW + clamp(x | 0, 0, MW - 1)] : 0),
    own = hAt(P.x, P.y);
  for (let t = t0; t <= t0 + 1.6; t += 0.05) {
    const x = P.x + c * t,
      y = P.y + s * t;
    if (solid(x, y)) return null;
    if (hAt(x, y) - own > MOVE.stepH) return null; // a rail on the edge of a higher floor: no climbing up over it
    for (const p of PROPS) if (!p.gone && p.h > MOVE.vaultH && over(x, y, p, 0)) return null;
    if (spotFree(x, y, r + 0.02)) return [x, y];
  }
  return null;
}
// start a vault to (x, y): hands on the cover, swing over, land; it makes a little noise
function startVault(to) {
  const T = stat("vaultT", MOVE.vaultT);
  P.vault = { x0: P.x, y0: P.y, x1: to[0], y1: to[1], t: 0, T, sp: Math.max(MOVE.walk, P.spd), ...vaultCover(P.x, P.y, ...to) };
  P.slide = 0;
  P.trig = true;
  sfx("vault");
}
// the cover on a vault's way, for your body to go over (13-walk): how high it stands (h) and the stretch of the way
// (a to b, 0 to 1) in which the body is over it
function vaultCover(x0, y0, x1, y1) {
  const c = { h: 0, a: 1, b: 0 };
  for (let i = 0; i <= 40; i++) {
    const e = i / 40,
      x = x0 + (x1 - x0) * e,
      y = y0 + (y1 - y0) * e;
    for (const p of PROPS)
      if (!p.gone && p.h <= MOVE.vaultH && Math.abs(x - p.x) < p.hx + 0.2 && Math.abs(y - p.y) < p.hy + 0.2)
        Object.assign(c, { h: Math.max(c.h, p.h), a: Math.min(c.a, e), b: Math.max(c.b, e) });
  }
  return c.h ? c : { h: 0, a: 0.4, b: 0.6 };
}
// the vault in flight: you move along an eased path with your eye rising and dropping, then land moving on
function vaultTick(dt) {
  const v = P.vault;
  v.t += dt;
  const k = Math.min(1, v.t / v.T),
    e = k * k * (3 - 2 * k);
  P.x = v.x0 + (v.x1 - v.x0) * e;
  P.y = v.y0 + (v.y1 - v.y0) * e;
  P.vz = Math.sin(k * Math.PI) * 0.22;
  P.cr += (0.45 - P.cr) * Math.min(1, dt * 12);
  P.spd = v.sp;
  if (k >= 1) {
    const d = Math.hypot(v.x1 - v.x0, v.y1 - v.y0) || 1;
    P.vx = ((v.x1 - v.x0) / d) * v.sp;
    P.vy = ((v.y1 - v.y0) / d) * v.sp;
    P.vault = null;
    P.vz = 0;
    P.dip = 0.8;
    if (takeBuffered("jump")) tryJump(); // a jump pressed during the vault: off the far side and up
    sfx(footKey("L", P.x, P.y), 0.8);
  }
}
// you went down: the view sinks to the deck and tips over, the room goes quiet, then it resets
function downTick(dt) {
  P.down -= dt;
  P.vx = P.vy = 0;
  fxTick(dt, true); // particles (05c-fx)
  if (P.down <= 0) resetRoom();
}
// Space (A on a pad) with no cover to vault: jump, if your feet are on the deck. A slide can be jumped out of
function tryJump() {
  if (P.down > 0) return void (P.down < DOWN.time - DOWN.skip && (P.down = 0.01)); // down: try again now
  if (P.drag || (P.cr > 0.6 && P.slide <= 0)) return;
  if ((P.jz > 0 || P.jv > 0) && !P.vault && wallJump()) return;
  // too early (still in the air, vaulting or dodging): remember it, and jump the moment you can
  if (P.jz > 0 || P.jv > 0 || P.vault || P.dodgeT > 0) return bufferPress("jump");
  gunJolt(70);
  P.jv = stat("jumpV", MOVE.jumpV);
  P.slide = 0;
  sfx("dash", 0.5);
}
// in the air next to a wall: kick off it, away and up. Not off the same wall twice in a row, and at most
// MOVE.wallJumps before you land. Returns true if you kicked
function wallJump() {
  if ((P.wallN || 0) >= Math.round(stat("wallJumps", MOVE.wallJumps))) return false;
  const wn = wallNormal();
  if (!wn) return false;
  const [nx, ny] = wn;
  if (P.wallLast && nx * P.wallLast[0] + ny * P.wallLast[1] > 0.7) return false;
  // keep your speed along the wall, replace the part into it with a kick away
  const along = P.vx * -ny + P.vy * nx;
  const kick = stat("wallKick", MOVE.wallKick);
  P.vx = -ny * along + nx * kick;
  P.vy = nx * along + ny * kick;
  P.jv = stat("wallJumpV", MOVE.wallJumpV);
  P.wallN = (P.wallN || 0) + 1;
  P.wallLast = [nx, ny];
  P.airDodged = 0; // fresh air dodges off each wall
  gunJolt(60);
  P.shake = Math.max(P.shake, 0.06);
  sfx(footKey("R", P.x, P.y), 1);
  sfx("dash", 0.6);
  return true;
}
// the way out of the wall next to you ([x, y], length 1), or null: the directions round you blocked close by, added up
function wallNormal() {
  let nx = 0,
    ny = 0;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2,
      c = Math.cos(a),
      s = Math.sin(a);
    if (solid(P.x + c * (MOVE.r + MOVE.wallReach), P.y + s * (MOVE.r + MOVE.wallReach))) {
      nx -= c;
      ny -= s;
    }
  }
  const l = Math.hypot(nx, ny);
  return l < 0.5 ? null : [nx / l, ny / l];
}
// rise and fall; true while you're off the deck. Landing dips the view by how hard you came down, and thuds
function jumpTick(dt) {
  if (P.jz <= 0 && P.jv <= 0) return false;
  P.jv -= stat("grav", MOVE.grav) * dt; // grav: how hard the place pulls at you (17y: on a hull outside, weakly)
  P.jz += P.jv * dt;
  // the ceiling: your head bumps it and you drop back (chained wall jumps would otherwise carry you through)
  const top = (CUR.ch ? ceilAt(P.x, P.y) : CUR.ceil || 9) - EYE - 0.18;
  if (P.jz > top) {
    P.jz = top;
    if (P.jv > 0) {
      P.jv = -0.3;
      P.shake = Math.max(P.shake, 0.05);
      sfx("impact", 0.4);
    }
  }
  if (P.jz > 0) return true;
  const hit = -P.jv;
  P.jz = P.jv = 0;
  P.wallN = 0; // back on the deck: wall jumps and the air dodge come back
  P.wallLast = null;
  P.airDodged = 0;
  P.dip = clamp(hit * 0.22, 0.35, 0.9);
  gunJolt(hit * 35);
  if (takeBuffered("jump")) {
    tryJump(); // a jump pressed just before landing: straight back up
    return true;
  }
  P.landT = 0.3; // the thud: guards close by can hear it
  sfx(footKey("L", P.x, P.y), 1);
  return false;
}

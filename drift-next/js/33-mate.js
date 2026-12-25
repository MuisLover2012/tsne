// ===== mate: someone who walks with you, and has a head of his own. At your side, half a pace behind your shoulder, at an even pace that
// follows yours softly; he does not mirror your twitches. Through doors and narrow places he goes behind you, on your own steps. He slows
// before he stops, takes a last half step and lets his weight sink; he looks where he goes, at you now and then, at people you pass =====
// mateStart(person), mateStop(), mateTo(points, yaw): sent somewhere of his own. mateTick(dt) in the place's tick. Here is decided where he
// goes and how fast (p.free, a speed of his own that 12 carries out); steps, body and arms are those of 12 and 12b.
const MATE = {
  p: null, on: false, side: 1, mode: "", go: false, hx: 1, hz: 0, v: 0, vx: 0, vz: 0, dx: 1, dz: 0, t: 0, idle: 0, front: 0, aside: 0, since: 0, stuck: 0, run: false, glance: 6, seen: 0, from: [0, 0],
  path: [[0, 0]], look: new Float64Array(3), show: null, shows: [], ways: new Float64Array(3), hand: new Float64Array(3), goal: new Float64Array(2), near: [], nearT: 0,
  folk: { n: 0, at: new Float64Array(256) }, // where the others on his floor are, x and z, noted once a step
  trail: new Float64Array(120), n: 0, // your own steps, one every quarter metre: x, z
  set: { side: 0.98, back: 0.3, behind: 1.25, look: 6 },
}; // prettier-ignore
function mateStart(p, shows = []) {
  const M = MATE,
    c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw);
  Object.assign(M, { p, on: true, hx: c, hz: s, v: 0, vx: 0, vz: 0, dx: Math.cos(p.yaw), dz: Math.sin(p.yaw), n: 0, show: null, shows, go: false, mode: "", since: 0, stuck: 0, idle: 0, front: 0, aside: 0, flee: 0, wide: 0, nearT: 0, glance: 5 }); // prettier-ignore
  M.side = (p.pos[0] - BODY.x) * -s + (p.pos[2] - BODY.z) * c >= 0 ? 1 : -1; // (1: at your right)
  M.from[0] = BODY.x;
  M.from[1] = BODY.z;
  p.stairs = !!PLACE.ground;
  mateStep(true);
}
function mateStop() {
  const p = MATE.p;
  MATE.on = false;
  if (!p) return;
  p.free = null;
  if (p.path === MATE.path) p.path = null;
}
function mateTo(points, yaw, pace = 1.1) {
  const v = MATE.p.v;
  mateStop();
  personLook(MATE.p, null);
  personWalk(MATE.p, points, pace, yaw);
  if (v > 0.3) ((MATE.p.v = Math.min(v, pace)), (MATE.p.prep = 0));
}
// your trail
function mateStep(force) {
  const M = MATE,
    T = M.trail,
    i = ((M.n + 59) % 60) * 2;
  if (!force && len2(BODY.x - T[i], BODY.z - T[i + 1]) < 0.25) return;
  const k = (M.n % 60) * 2;
  T[k] = BODY.x;
  T[k + 1] = BODY.z;
  M.n++;
}
// what stands in his way near him at the height he is on: boxes of the rooms and the doors' leaves, gathered four times a second
function mateNear(p) {
  const N = MATE.near,
    x = p.pos[0],
    z = p.pos[2],
    y = p.base;
  let n = 0;
  if (!SOLID.still.size) for (let i = 0; i < SOLIDS.length; i += 4) SOLIDS[i] < x + 3 && SOLIDS[i + 2] > x - 3 && SOLIDS[i + 1] < z + 3 && SOLIDS[i + 3] > z - 3 && ((N[n++] = SOLIDS[i]), (N[n++] = SOLIDS[i + 1]), (N[n++] = SOLIDS[i + 2]), (N[n++] = SOLIDS[i + 3])); // prettier-ignore
  for (let sI = 0, sL = solidNear(x, z, 2.6); sI < sL.length; sI++) {
    const s = sL[sI];
    if (s[1] > y + 1.6 || s[4] < y + (p.stairs ? 0.45 : 0.2) || s[0] > 1e5) continue;
    if (s[0] < BODY.x && s[3] > BODY.x && s[2] < BODY.z && s[5] > BODY.z) continue;
    ((N[n++] = s[0]), (N[n++] = s[2]), (N[n++] = s[3]), (N[n++] = s[5]));
  }
  N.length = n;
}
// the others he must not walk into (asked some hundred times a step, so put in a row of plain numbers first)
function mateFolk() {
  const F = MATE.folk,
    p = MATE.p;
  F.n = 0;
  for (let qI = 0, qL = PEOPLE; qI < qL.length; qI++) {
    const q = qL[qI];
    if (q !== p && !q.hidden && q.pos && Math.abs((q.base || 0) - p.base) < 1.5 && F.n < 128)
      ((F.at[F.n * 2] = bodyX(q)), (F.at[F.n * 2 + 1] = bodyZ(q)), F.n++);
  }
}
// is there room for him at (x, z); `r` how much, `yours` how near you he may come
function mateClear(x, z, r, yours = 0) {
  ((MATE_AT[0] = x), (MATE_AT[1] = z), (MATE_AT[2] = r));
  return mateClearAt(yours);
}
// the same with x, z and r in MATE_AT (numbers handed on are put on the heap, and mateSteer asks some fifty times a frame)
const MATE_AT = new Float64Array(3);
function mateClearAt(yours) {
  const x = MATE_AT[0],
    z = MATE_AT[1],
    r = MATE_AT[2];
  const N = MATE.near,
    p = MATE.p;
  for (let i = 0; i < N.length; i += 4) {
    const dx = Math.max(N[i] - x, x - N[i + 2], 0),
      dz = Math.max(N[i + 1] - z, z - N[i + 3], 0);
    if (dx * dx + dz * dz < r * r) return false;
  }
  if (yours && len2(x - BODY.x, z - BODY.z) < yours) return false;
  for (let i = 0, F = MATE.folk; i < F.n; i++) {
    const dx = F.at[i * 2] - x,
      dz = F.at[i * 2 + 1] - z;
    if (Math.sqrt(dx * dx + dz * dz) < 0.5) return false;
  }
  return true;
}
// the way he would like to go (unit gx, gz), bent round whatever stands in it: the best of thirteen, and near the one he is on
const MATE_WAYS = [0, 0.26, -0.26, 0.52, -0.52, 0.8, -0.8, 1.1, -1.1, 1.45, -1.45, 1.9, -1.9],
  MATE_FAR = [0.25, 0.5, 0.8, 1.2]; // (how far ahead along each he looks)
function mateSteer(gx, gz, far) {
  const M = MATE,
    p = M.p,
    x = p.pos[0],
    z = p.pos[2],
    mine = len2(x - BODY.x, z - BODY.z);
  let best = -9,
    bx = 0,
    bz = 0;
  for (let w = 0; w < MATE_WAYS.length; w++) {
    const a = MATE_WAYS[w],
      c = Math.cos(a),
      s = Math.sin(a),
      dx = gx * c - gz * s,
      dz = gx * s + gz * c;
    let room = 0;
    for (let k = 0; k < MATE_FAR.length; k++) {
      const d = MATE_FAR[k];
      if (d > far + 0.25 && d > 0.3) {
        room = 1.2;
        break;
      }
      // (where you will be by then)
      const t = d / Math.max(0.8, p.v), X = x + dx * d, Z = z + dz * d; // prettier-ignore
      if (len2(X - BODY.x - BODY.vx * t, Z - BODY.z - BODY.vz * t) < Math.min(0.66, mine - 0.02)) break;
      ((MATE_AT[0] = X), (MATE_AT[1] = Z), (MATE_AT[2] = 0.23));
      if (!mateClearAt(0)) break;
      room = d;
    }
    if (!room) continue;
    const score = c + (dx * M.dx + dz * M.dz) * 0.22 + Math.min(room, 1.2) * 0.75;
    if (score > best) ((best = score), (bx = dx), (bz = dz));
  }
  M.ways[0] = bx;
  M.ways[1] = bz;
  return best > -9;
}
// on your own steps: the nearest of them to him, and from there on towards you, `far` metres
function mateTrail(far) {
  const M = MATE,
    p = M.p,
    T = M.trail,
    m = Math.min(M.n, 59);
  let at = 1,
    least = 1e9;
  for (let j = 1; j <= m; j++) {
    const i = ((M.n - j + 60) % 60) * 2,
      d = len2(T[i] - p.pos[0], T[i + 1] - p.pos[2]);
    if (d < least - 0.05) ((least = d), (at = j));
  }
  const to = Math.max(1, at - Math.ceil(far / 0.25)),
    i = ((M.n - to + 60) % 60) * 2;
  M.goal[0] = T[i];
  M.goal[1] = T[i + 1];
}
function mateTick(dt) {
  const M = MATE,
    p = M.p,
    B = BODY;
  if (!M.on || !p || p.hidden || p.sitting) return;
  const yv = len2(B.vx, B.vz),
    c = Math.cos(B.yaw),
    s = Math.sin(B.yaw),
    ease = t => 1 - Math.exp(-dt / t);
  M.t += dt;
  mateStep(false);
  if ((M.nearT -= dt) < 0) ((M.nearT = 0.25), mateNear(p));
  mateFolk();
  // your pace and your way as he takes them: not every twitch
  M.v += (yv - M.v) * ease(0.4);
  if (yv > 0.5) {
    const e = ease(0.38), x = M.hx + (B.vx / yv - M.hx) * e, z = M.hz + (B.vz / yv - M.hz) * e, l = len2(x, z); // prettier-ignore
    if (l > 0.05) ((M.hx = x / l), (M.hz = z / l));
    else ((M.hx = -M.hz), (M.hz = M.hx));
  }
  const px = p.pos[0] - B.x, pz = p.pos[2] - B.z, d = len2(px, pz), across = -px * M.hz + pz * M.hx, along = px * M.hx + pz * M.hz; // prettier-ignore
  M.idle = yv < 0.35 ? M.idle + dt : 0;
  // beside you or behind you: is there room at your side, here and a step on
  const slot = o => { const x = B.x - M.hz * o * M.set.side, z = B.z + M.hx * o * M.set.side; return mateClear(x, z, 0.24) && mateClear(x + M.hx * 0.7, z + M.hz * 0.7, 0.22) && mateClear((x + B.x) / 2, (z + B.z) / 2, 0.06) && (M.v < 0.4 || (mateClear(x + M.hx * 1.6, z + M.hz * 1.6, 0.24) && mateClear(B.x + M.hx * 1.9 - M.hz * o * 0.6, B.z + M.hz * 1.9 + M.hx * o * 0.6, 0.2))); }; // prettier-ignore
  if ((M.since += dt) > 0.12) {
    M.since = 0;
    if (Math.abs(across) > 0.5 && along > -1.4) M.side = across > 0 ? 1 : -1;
    const here = slot(M.side),
      other = !here && along < -0.4 && slot(-M.side);
    if (other) M.side = -M.side;
    M.wide = here || other ? (M.wide || 0) + 0.12 : Math.min(0, (M.wide || 0) - 0.12);
    if (M.wide < -0.1 || (!M.mode && !here && !other)) M.mode = "behind";
    else if (M.wide > (M.mode === "behind" ? 0.7 : 0)) M.mode = "beside";
  }
  // where he would be
  const back = M.show && M.show.see ? -0.42 : M.set.back, // (showing you something he comes up level, so you see his arm)
    beside = M.mode === "beside",
    G = M.goal;
  let lag, off; // (how far he is behind his place, and from it)
  if (beside) {
    G[0] = B.x - M.hz * M.side * M.set.side - M.hx * back;
    G[1] = B.z + M.hx * M.side * M.set.side - M.hz * back;
    lag = (G[0] - p.pos[0]) * M.hx + (G[1] - p.pos[2]) * M.hz;
    off = len2(G[0] - p.pos[0], G[1] - p.pos[2]);
  } else {
    lag = d - M.set.behind;
    off = Math.max(0, lag);
  }
  // does he go or stand. You set off: he looks, and sets off a moment later; you only shuffle about: he stays, while he is well placed
  // (before your eyes is no place to stand: a second of that, unless you talk or he shows you something, and he goes to your side)
  const ahead = px * c + pz * s,
    inView = ahead > 0.3 && d < 2.3 && Math.abs(-px * s + pz * c) < ahead * 0.8,
    well = d > 0.7 && d < 1.75 && !inView;
  M.front = inView && yv < 0.35 && !M.show && !TALK.on ? M.front + dt : 0;
  if (M.front > 1.1 && !M.go) {
    M.hx = c;
    M.hz = s;
    M.side = -px * s + pz * c >= 0 ? 1 : -1;
    M.mode = "beside";
    M.since = 0;
    // (only where there is room for him; else he stays, and looks again in a while)
    if (!slot(M.side) && slot(-M.side)) M.side = -M.side;
    if (slot(M.side)) ((M.go = true), (M.aside = 3), (M.halt = false), (M.dx = Math.cos(p.yaw)), (M.dz = Math.sin(p.yaw)), (M.stuck = 0));
    else M.front = -2;
  }
  if (!M.go) {
    const left = len2(B.x - M.from[0], B.z - M.from[1]);
    M.go =
      (yv > 0.6 && (left > 0.22 || M.v > 0.9) && lag > -0.35) ||
      (off > 1.1 && !(well && beside)) ||
      (lag > 0.45 && !beside) ||
      d < 0.62 ||
      (yv > 0.4 && d < 1.3 && (px * B.vx + pz * B.vz) / yv > 0.1 && Math.abs(px * B.vz - pz * B.vx) / yv < 0.5);
    if (M.go) ((M.dx = Math.cos(p.yaw)), (M.dz = Math.sin(p.yaw)), (M.stuck = 0));
    M.aside = 0;
  } else if (
    M.v < 0.45 &&
    M.idle > 0.12 &&
    d > 0.7 &&
    (off < 0.16 || (well && d < 1.6 && (M.aside -= dt) < 0) || (!beside && lag < 0.12)) &&
    !(M.show && M.show.see && off > 0.3)
  )
    M.halt = true;
  else if (yv > 0.6) M.halt = false;
  // how fast: your pace, and what he has to make up; softly
  M.run = lag > (M.run ? 0.9 : 2.6);
  let want = 0,
    urge = 0, // (how fast he would go before he has turned: while that is something he has not come to a stop, only not started)
    tx = 0,
    tz = 0;
  if (M.go && !M.halt) {
    want =
      M.v > 0.3
        ? M.v * clamp(1 + lag * 0.5, 0.35, 1.9) + clamp(lag * 0.5, 0, 0.7)
        : Math.min(1.35, Math.sqrt(1.5 * Math.max(0, off - 0.04)));
    want = Math.min(want, M.run ? 4.3 : 2.4);
    if (!beside) mateTrail(Math.min(0.9, Math.max(0.3, d - 0.9)));
    // you come at him: out of your way, to the side he is already on, before anything else
    const vv = B.vx * B.vx + B.vz * B.vz,
      soon = vv > 0.1 ? clamp((px * B.vx + pz * B.vz) / vv, 0, 1.1) : 0,
      cx = px - B.vx * soon,
      cz = pz - B.vz * soon;
    M.flee = soon > 0.02 && len2(cx, cz) < 0.62 ? 0.35 : Math.max(0, (M.flee || 0) - dt);
    const on = beside && M.v > 0.3 ? 0.9 + M.v * 0.45 : 0;
    tx = G[0] + M.hx * on - p.pos[0];
    tz = G[1] + M.hz * on - p.pos[2];
    let tl = len2(tx, tz);
    // he has got ahead: he lets you come up, he does not turn back
    if (M.v > 0.3 && tx * M.dx + tz * M.dz < 0.2 * tl && lag < 0 && lag > -1.2)
      ((want *= 0.3), (tx = M.hx), (tz = M.hz), (tl = 1));
    if (M.flee > 0 && yv > 0.3) {
      const o = (-px * B.vz + pz * B.vx) / yv >= 0 ? 1 : -1;
      tx = (-B.vz / yv) * o + (B.vx / yv) * 0.5;
      tz = (B.vx / yv) * o + (B.vz / yv) * 0.5;
      tl = len2(tx, tz);
      want = Math.max(want, 0.8 + yv * 0.35);
    }
    if (tl > 0.02 && mateSteer(tx / tl, tz / tl, beside && M.v < 0.3 ? tl : 9)) ((tx = M.ways[0]), (tz = M.ways[1]));
    else ((want = 0), (tx = M.dx), (tz = M.dz));
    urge = want;
    // (out of your way at once, with a step to the side or back, before he turns)
    const dodge = M.flee > 0 && yv > 0.3;
    if (dodge && p.v < 0.3) ((M.dx = tx), (M.dz = tz));
    // the way bends, it does not jump; sharp turns take pace out
    const a = turnTo(Math.atan2(M.dz, M.dx), Math.atan2(tz, tx)),
      most = dt * (p.v < 0.3 ? 5 : Math.min(2.9, 3.4 / p.v)), // (the faster he goes, the wider he turns)
      by = clamp(a, -most, most),
      q = Math.cos(by),
      r = Math.sin(by),
      nx = M.dx * q - M.dz * r;
    M.dz = M.dx * r + M.dz * q;
    M.dx = nx;
    want *= clamp(1.55 - Math.abs(a) * 0.95, 0.12, 1);
    const face = Math.abs(turnTo(p.yaw, Math.atan2(M.dz, M.dx)));
    want *= clamp(1.7 - face * 1.1, dodge ? (p.v < 0.7 ? 1 : 0.7) : 0, 1); // (he turns first, then goes)
    // no place to go while you are on the move: he falls in behind you
    M.stuck = want > 0.2 && p.v > 0.15 ? Math.max(0, M.stuck - dt) : M.stuck + dt;
    if (M.stuck > 0.8 && beside) ((M.mode = "behind"), (M.wide = -0.6));
    if (M.stuck > 4 && d > 7) mateCatch();
  }
  // legs gain and lose speed only so fast
  p.v += clamp(want - p.v, -(along > -0.2 ? 2.8 : M.halt ? 1.5 : 2.2) * dt, (M.flee > 0 ? 3.6 : M.run || p.v < 0.8 ? 2.6 : 1.7) * dt);
  // (what is right before his feet stops him, whatever he wanted)
  if (p.v > 0.05 && !mateClear(p.pos[0] + M.dx * 0.16, p.pos[2] + M.dz * 0.16, 0.17, Math.min(0.5, d - 0.01)))
    p.v = Math.max(0, p.v - 9 * dt);
  M.vx = M.dx * p.v;
  M.vz = M.dz * p.v;
  p.W[WK.rest] = M.halt ? (p.v * p.v) / (along > -0.2 ? 5.6 : 3) : 1e9;
  if (M.go && p.v < 0.05 && (M.halt || (M.v < 0.2 && M.idle > 0.6 && urge < 0.3))) {
    M.go = M.halt = false;
    p.v = 0;
    M.from[0] = B.x;
    M.from[1] = B.z;
    M.rest = 3 + Math.random() * 4;
  }
  p.free = M;
  if (M.go) {
    p.path = M.path;
    p.leg = 0;
    M.path[0][0] = p.x + M.dx * 3;
    M.path[0][1] = p.z + M.dz * 3;
    if (M.flee > 0 && yv > 0.3 && p.v < 0.7) p.face = p.yaw;
    else if (p.v > 0.12 || want > 0.12 || Math.abs(turnTo(p.yaw, Math.atan2(M.dz, M.dx))) > 0.3) p.face = Math.atan2(M.dz, M.dx);
  } else {
    p.path = null;
    p.v = 0;
    // standing: half towards you, half the way you go; he turns only when you have really gone round him, and shifts his weight now and then
    const you = Math.atan2(-pz, -px),
      best = Math.atan2(M.hz, M.hx) + clamp(turnTo(Math.atan2(M.hz, M.hx), you), -0.95, 0.95);
    if (M.idle > 1.1 && Math.abs(turnTo(p.face, best)) > 0.75) p.face = best;
    if (M.idle > 0.8 && Math.abs(turnTo(p.face, you)) > 1.9) p.face = you - Math.sign(turnTo(p.face, you)) * 0.7;
    if ((M.rest -= dt) < 0) {
      M.rest = 6 + Math.random() * 7;
      p.stance.on = -p.stance.on;
    }
  }
  // his eyes
  mateEyes(dt, d, c, s);
  mateShows(dt);
}
// lost far behind, out of your sight: he is on your steps again
function mateCatch() {
  const M = MATE,
    p = M.p,
    seen = (p.pos[0] - BODY.x) * Math.cos(BODY.yaw) + (p.pos[2] - BODY.z) * Math.sin(BODY.yaw) > 0;
  if (seen || M.n < 20) return;
  const i = ((M.n - 14 + 60) % 60) * 2,
    x = M.trail[i],
    z = M.trail[i + 1];
  if ((x - BODY.x) * Math.cos(BODY.yaw) + (z - BODY.z) * Math.sin(BODY.yaw) > -1) return;
  personPlace(p, x, z, Math.atan2(BODY.z - z, BODY.x - x));
  if (p.stairs) p.base = PLACE.ground(x, z);
  M.stuck = 0;
}
// what he looks at: the way ahead, you for a moment now and then (sooner when you stand), whoever goes by, what you look at for long
function mateEyes(dt, d, c, s) {
  const M = MATE,
    p = M.p,
    L = M.look;
  if (M.show) return;
  M.glance -= dt;
  if (M.glance < -1.3) ((M.glance = (M.go ? 5 : 3.5) + 5 * Math.random()), (M.seen = 0));
  if (M.glance < 0 && d < 3.2 && !M.run) {
    // you, or someone who is near and in front of him
    if (!M.seen) {
      M.seen = 1;
      M.who = null;
      if (Math.random() < 0.5) for (const q of PEOPLE) if (q !== p && !q.hidden && q.head && len2(q.pos[0] - p.pos[0], q.pos[2] - p.pos[2]) < 4.5 && Math.abs(turnTo(p.yaw, Math.atan2(q.pos[2] - p.pos[2], q.pos[0] - p.pos[0]))) < 1.1) M.who = q; // prettier-ignore
    }
    p.look_ = M.who ? vcopy(L, M.who.head()) : "you";
    return;
  }
  if (M.go) vset(L, p.pos[0] + M.dx * 5, p.base + 1.35 * p.k, p.pos[2] + M.dz * 5);
  else {
    const e = Math.cos(BODY.pitch) * M.set.look;
    vset(L, BODY.x + c * e, BODY.y + WALK.eye + Math.sin(BODY.pitch) * M.set.look, BODY.z + s * e);
  }
  p.look_ = L;
}
// things worth showing: shows [{ at: [x, z], r, see: [x, y, z] (what he points at; none: he only speaks), say, secs }], each once
function mateShows(dt) {
  const M = MATE,
    p = M.p;
  if (M.show) {
    const q = M.show;
    q.t += dt;
    if (q.t > (q.secs || 3.4)) {
      if (q.arm !== undefined) armRest(p, q.arm, 0.8);
      M.show = null;
    } else if (q.see) p.look_ = q.t < 0.9 || q.t > 2.4 || !q.see ? q.see : "you";
    return;
  }
  for (const q of M.shows) {
    if (q.t !== undefined || len2(q.at[0] - BODY.x, q.at[1] - BODY.z) > q.r) continue;
    if (len2(p.pos[0] - BODY.x, p.pos[2] - BODY.z) > 2.6) continue; // (he tells you when he is with you)
    if (
      TALK.on ||
      HUD.bubbles.some(
        b =>
          !b.gone && b.t > 0.4 && b.person !== p && b.person.pos && len2(b.person.pos[0] - BODY.x, b.person.pos[2] - BODY.z) < 5,
      )
    )
      continue; // (not while others near you speak)
    q.t = 0;
    M.show = q;
    if (q.say) say(p, q.say, q.secs || 2.6);
    if (!q.see) return;
    const a = turnTo(p.yaw, Math.atan2(q.see[2] - p.pos[2], q.see[0] - p.pos[0])),
      i = a < 0 ? 0 : 1; // the arm on that side (0 left)
    if (Math.abs(a) > 1.9) return;
    q.arm = i;
    const arm = armTouch(p, i, o => mateArm(o, q, i), [0, -1, 0], 0.7, 0.12, "palm", [1, 0, 0]);
    q.f = arm.f;
    return;
  }
}
// where the hand of a pointing arm is: from the shoulder toward the thing, the arm nearly straight
function mateArm(o, q, i) {
  const p = MATE.p, k = p.k, y = p.yaw, sd = (i ? 1 : -1) * 0.21 * k, x = p.pos[0] - Math.sin(y) * sd, z = p.pos[2] + Math.cos(y) * sd, h = p.base + 1.4 * k; // prettier-ignore
  const dx = q.see[0] - x, dy = q.see[1] - h, dz = q.see[2] - z, l = len3(dx, dy, dz) || 1, far = 0.56 * k; // prettier-ignore
  if (q.f) vunit(vset(q.f, dx / l, dy / l, dz / l));
  return vset(o, x + (dx / l) * far, h + (dy / l) * far, z + (dz / l) * far);
}

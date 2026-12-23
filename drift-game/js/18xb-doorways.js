// ===== doorways: walking from one level into the next through a door, with nothing in between =====
// A level's `exits` ([{ x, y, to, n, verb }], x, y the door's middle; content/README.md) are doors to other levels. Walk into one, or
// press E on it: the door slides open, you step into the doorway, and you step out of the same doorway on the other side, with the door
// shutting behind you. The picture never goes dark. While you walk about, the level behind the door is made ready (18xa-ahead); if you
// are quicker than that, the door waits a moment before it opens.
//   out   the leaves open and you are walked to the doorway's middle, looking through it (13r shows what is behind)
//   swap  the last picture is held over the screen (`passHold`), the level changes behind it, and the held picture melts away
//   in    you come out of the doorway to where the level says you arrive (its `arrives[from]`, `arrive` or `spawn`)
// An exit with a `lock` is an airlock that both levels have, built the same: { box: [x0, y0, x1, y1] (the floor between its doors),
// back: [x, y] (the door cell you came in by), ahead: [x, y] (the one that leads on), shift: [dx, dy] (from here to the same spot in the
// other level) }. There you are never held: walk in, the door shuts behind you, the level changes while both are shut, and the door ahead
// opens. Who is in there with you stays beside you.
// Events: `leaving` ({ to, stop }: a system may keep you here), `exit` ({ to, from, lock }: you stand in the new level).
// EXIT.t: how long you have been going through a door (below 0: you are not).
const EXIT = { t: -1, to: null, cool: 0, push: 0, swap: false };
const DOORWAY = {
  pace: 2.3, // cells a second you are walked at
  time: [0.4, 1], // the shortest and longest that a walk to the doorway takes
  wait: 2.5, // seconds a door waits at the most for the place behind it; what is still missing then is made in one go
  leaf: 3.2, // how fast its leaves open: this share of the way a second
  in: 0.5, // seconds from the doorway to where you arrive
  far: 2.6, // further from the door than this (thrown out, say): no walk to it
  melt: 0.28, // seconds in which the held picture melts away
  gap: 0.3, // how far your eye stays from what is behind the doorway
  push: 0.12, // seconds you walk against the doorway before it takes you through
  lock: { shut: 0.55, still: 0.45, open: 0.7 }, // the airlock: its door shuts, the air turns over, the next one opens
};
// ---- where an exit's doorway is ----
// where you stand coming into this level from the level `from`
const arriveAt = from => (LEVEL.arrives && LEVEL.arrives[from]) || LEVEL.arrive || LEVEL.spawn;
// the doorway of exit e: which way it goes (nx, ny, along the grid), the spot in it nearest the other side, and its door cells
function exitWay(e) {
  const A = arriveAt(e.to),
    dx = e.x - A[0],
    dy = e.y - A[1],
    side = Math.abs(dy) > Math.abs(dx),
    [nx, ny] = side ? [0, Math.sign(dy)] : [Math.sign(dx), 0],
    x0 = side ? e.x : A[0],
    y0 = side ? A[1] : e.y,
    doors = Object.values(DOORS).filter(d => Math.hypot(d.x + 0.5 - e.x, d.y + 0.5 - e.y) < 1.1),
    end = Math.abs(side ? dy : dx) - (doors.length ? 0 : DOORWAY.gap);
  let s = 0;
  while (s < end && !wallAhead(x0 + nx * (s + DOORWAY.gap), y0 + ny * (s + DOORWAY.gap))) s += 0.05;
  return { nx, ny, a: Math.atan2(ny, nx), x: x0 + nx * s, y: y0 + ny * s, doors, leaf: e.leaf };
}
// is there something you can't step into at this point (a door is not)
const wallAhead = (x, y) => MAP[y | 0]?.[x | 0] !== "." && MAP[y | 0]?.[x | 0] !== "D";
// ---- going through ----
// start going through an exit of this level; false if something keeps you here
function introExit(e) {
  if (EXIT.t >= 0 || AIRLOCK.phase) return false;
  if (!LEVELS[e.to]) return (toast("The door is stuck.", 1.6), false);
  if (e.lock) return airlockStart(e);
  if (!exitAsk(e)) return false;
  const way = exitWay(e),
    d = Math.hypot(way.x - P.x, way.y - P.y),
    far = d > DOORWAY.far,
    W = far ? { x: P.x, y: P.y, a: P.a, doors: [] } : way;
  Object.assign(EXIT, {
    t: 0,
    go: 0,
    part: "out",
    to: e.to,
    came: LEVEL.id,
    W,
    far,
    x: P.x,
    y: P.y,
    a: P.a,
    pitch: P.pitch,
    steps: 0,
  });
  EXIT.len = far ? 0.05 : clamp(d / DOORWAY.pace, ...DOORWAY.time);
  setPrompt(null);
  if (W.doors.length && W.doors[0].open < 0.5) sfx("hatch", 0.8, { pos: [e.x, e.y] });
  return true;
}
// may you go: a system may keep you here (18zc: not without him)
function exitAsk(e) {
  const d = { to: e.to, stop: "" };
  emit("leaving", d);
  if (d.stop) (toast(d.stop, 1.8), (EXIT.cool = 1.5));
  return !d.stop;
}
// open the leaves of a doorway this much further: doors of the level, and those that are part of its yard
function wayOpen(W, by) {
  for (const d of W.doors) d.hold = d.open = Math.min(1, d.open + by);
  if (W.leaf) YARD.pose[W.leaf] = Math.min(1, (YARD.pose[W.leaf] || 0) + by);
}
// put your body and your eye at a point
const passAt = (x, y) => Object.assign(P, { x, y, ex: x, ey: y, vx: 0, vy: 0 });
// a footstep for every so far you are walked
function passStep(gone) {
  if (Math.floor(gone / 0.62) <= EXIT.steps) return;
  EXIT.steps++;
  sfx(footKey("W", P.x, P.y), 1);
}
// each frame of going through a door
function exitTick(dt) {
  if (EXIT.cool > 0) EXIT.cool -= dt;
  if (EXIT.t < 0) {
    // (a yard's leaves shut behind you as you walk away; its doors do so by themselves)
    for (const e of LEVEL.exits || [])
      if (YARD.pose[e.leaf] > 0 && Math.hypot(P.x - e.x, P.y - e.y) > 1.6)
        YARD.pose[e.leaf] = Math.max(0, YARD.pose[e.leaf] - dt * 2);
    return exitWalkIn(dt);
  }
  EXIT.t += dt;
  const W = EXIT.W,
    ease = u => u * u * (3 - 2 * u);
  if (EXIT.part === "out") {
    // the door opens (once the other side is ready), and you walk into it
    const ready = aheadRun(EXIT.to, AHEAD.wait) || EXIT.t > DOORWAY.wait;
    if (ready) wayOpen(W, dt * DOORWAY.leaf);
    if (ready && !W.doors.some(d => d.open < 0.6) && !(W.leaf && YARD.pose[W.leaf] < 0.6)) EXIT.go += dt;
    const u = clamp(EXIT.go / EXIT.len, 0, 1),
      k = ease(u);
    passAt(EXIT.x + (W.x - EXIT.x) * k, EXIT.y + (W.y - EXIT.y) * k);
    P.a = EXIT.a + angDiff(EXIT.a, W.a) * ease(clamp(EXIT.go / 0.4, 0, 1));
    P.pitch = EXIT.pitch * (1 - k);
    passStep(k * Math.hypot(W.x - EXIT.x, W.y - EXIT.y));
    if (u >= 1) ((EXIT.part = "swap"), (PASS_HOLD.ask = true)); // (the picture of this frame is held: passHold)
    return;
  }
  if (EXIT.part === "swap") {
    passGo(EXIT.to);
    const A = arriveAt(EXIT.came),
      e = (LEVEL.exits || []).find(e => e.to === EXIT.came),
      B = (EXIT.W = e && !e.lock ? exitWay(e) : { x: A[0], y: A[1], doors: [] });
    Object.assign(P, { a: A[2], pitch: 0 });
    passAt(A[0], A[1]);
    emit("exit", { to: LEVEL.id, from: EXIT.came });
    for (const d of B.doors) d.was = d.hold;
    wayOpen(B, 1);
    if (!EXIT.far) passAt(B.x, B.y);
    Object.assign(EXIT, { part: "in", go: 0, x: P.x, y: P.y, A, to: null, steps: 0 });
    return;
  }
  // out of the doorway on the other side; you can look about
  EXIT.go += dt;
  const u = clamp(EXIT.go / DOORWAY.in, 0, 1),
    k = 1 - (1 - u) * (1 - u);
  passAt(EXIT.x + (EXIT.A[0] - EXIT.x) * k, EXIT.y + (EXIT.A[1] - EXIT.y) * k);
  passStep(k * Math.hypot(EXIT.A[0] - EXIT.x, EXIT.A[1] - EXIT.y));
  if (u < 1) return;
  for (const d of W.doors) passFree(d);
  EXIT.t = -1;
  EXIT.cool = 0.6;
}
// change the level, in the middle of going through a door
function passGo(id) {
  EXIT.swap = true;
  introGo(id);
  EXIT.swap = false;
  updLight(); // (this frame's own has gone by)
  ACT_BUILD.easy = TIME + 0.6; // (the bodies of a crowd one after another, not all in the first frame)
}
// a door we held open is its own again: held as it was before, else it shuts as you walk away
function passFree(d) {
  if (d.was === undefined) delete d.hold;
  else d.hold = d.was;
}
// is somebody coming through the doorway of e? You may be walking up to them: then only E takes you out
const wayTaken = e =>
  [...PEOPLE, ...BLOCKERS].some(p => !p.hidden && p.state !== "lead" && Math.hypot(p.x - e.x, p.y - e.y) < 1.2);
// walking into a doorway takes you through it, without E
function exitWalkIn(dt) {
  if (EXIT.cool > 0 || AIRLOCK.phase || TALK.p || CUT.on || INTRO.lock || INTRO.ride || P.held || DEAL.id)
    return void (EXIT.push = 0);
  let hit = null;
  for (const e of LEVEL.exits || []) {
    if (e.lock || !LEVELS[e.to] || Math.hypot(P.x - e.x, P.y - e.y) > 1.6) continue;
    const W = exitWay(e),
      along = (W.x - P.x) * W.nx + (W.y - P.y) * W.ny,
      off = Math.abs((W.x - P.x) * W.ny - (W.y - P.y) * W.nx),
      [f, s] = moveInput(),
      c = Math.cos(P.a),
      n = Math.sin(P.a);
    if (along < 0.45 && off < 0.6 && (f * c - s * n) * W.nx + (f * n + s * c) * W.ny > 0.5) hit = e;
  }
  EXIT.push = hit ? EXIT.push + dt : 0;
  if (EXIT.push < DOORWAY.push || wayTaken(hit)) return;
  EXIT.push = 0;
  introExit(hit);
}
on("tick", d => (airlockTick(d.dt), exitTick(d.dt)));
on("built", () => {
  for (const e of LEVEL.exits || []) {
    if (e.lock) {
      const [x, y] = e.lock.ahead,
        d = DOORS[y * MW + x];
      if (d) d.hold = 0; // it opens on the other level's side only
    }
    CUR.things.push({
      get x() {
        return !e.lock || airlockTurned(e) ? e.x : -99; // (an airlock goes by itself; the prompt is for who turns round in it)
      },
      y: e.y,
      n: e.n,
      a: () => e.verb || "go in",
      f: () => introExit(e),
    });
  }
});
// ---- the held picture: a copy of the last frame over the game, which melts into the new level's first frames (and hides that the
// first of them takes a little longer) ----
const PASS_HOLD = { ask: false, el: null };
function passHold() {
  if (!PASS_HOLD.ask) return;
  PASS_HOLD.ask = false;
  let el = PASS_HOLD.el;
  if (!el) {
    el = PASS_HOLD.el = document.createElement("canvas");
    el.id = "passHold";
    cv.after(el);
  }
  if (el.width !== cv.width || el.height !== cv.height) ((el.width = cv.width), (el.height = cv.height));
  el.getContext("2d").drawImage(cv, 0, 0);
  const r = cv.getBoundingClientRect();
  el.style.cssText = `position:fixed; left:${r.left}px; top:${r.top}px; width:${r.width}px; height:${r.height}px; pointer-events:none`;
  PASS_HOLD.left = 2; // the frames drawn under it before it starts to go
}
// after each frame is on the screen (19-main): hold this one if a door asked for it, let a held one go
on("shown", () => {
  if (PASS_HOLD.ask) return passHold();
  if (!PASS_HOLD.left || --PASS_HOLD.left) return;
  const el = PASS_HOLD.el;
  el.style.transition = `opacity ${DOORWAY.melt}s linear`;
  el.style.opacity = 0;
  setTimeout(() => PASS_HOLD.left || (el.style.display = "none"), DOORWAY.melt * 1000 + 60);
});
// ---- airlocks ----
const AIRLOCK = { phase: null, t: 0, e: null, out: true };
const inAirlock = (e, o) => o.x > e.lock.box[0] && o.x < e.lock.box[2] && o.y > e.lock.box[1] && o.y < e.lock.box[3];
const airlockDoor = ([x, y]) => DOORS[y * MW + x];
// you came through and are still in the airlock: it goes back only if you ask
const airlockTurned = e => !AIRLOCK.phase && !AIRLOCK.out && inAirlock(e, P);
// the door shuts behind you
function airlockStart(e) {
  if (!exitAsk(e)) return (AIRLOCK.out = false);
  Object.assign(AIRLOCK, { phase: "shut", t: 0, e, from: airlockDoor(e.lock.back).open });
  setPrompt(null);
  sfx("hatch", 0.8, { pos: [e.lock.back[0] + 0.5, e.lock.back[1] + 0.5] });
  return true;
}
// he who walks with you is on his way in: the door waits for him
function airlockWaits(e) {
  const p = INTRO.man,
    to = INTRO.guide && INTRO.guide.to;
  return (
    !!p && !!to && inAirlock(e, { x: to[0], y: to[1] }) && !p.hidden && !inAirlock(e, p) && Math.hypot(p.x - P.x, p.y - P.y) < 7
  );
}
// each frame: does an airlock start, and the one that is going
function airlockTick(dt) {
  const L = AIRLOCK;
  if (!L.phase) {
    const e = (LEVEL.exits || []).find(e => e.lock);
    if (!e || EXIT.t >= 0 || CUT.on || INTRO.lock || !LEVELS[e.to]) return;
    if (!inAirlock(e, P)) L.out = true;
    else if (L.out && !TALK.p && EXIT.cool <= 0 && !airlockWaits(e)) airlockStart(e);
    return;
  }
  L.t += dt;
  const T = DOORWAY.lock,
    back = airlockDoor(L.e.lock.back),
    ease = u => u * u * (3 - 2 * u);
  if (L.phase === "open") {
    back.hold = ease(clamp(L.t / T.open, 0, 1));
    if (L.t < T.open) return;
    if (L.e.lock.free) delete back.hold;
    L.phase = null;
    return;
  }
  if (L.phase === "swap") return airlockSwap();
  airlockIn(L.phase === "shut" ? dt * 3 : 9);
  aheadRun(L.e.to, L.phase === "still" ? AHEAD.wait : AHEAD.near[1]);
  if (L.phase === "shut") {
    back.hold = L.from * (1 - ease(clamp(L.t / T.shut, 0, 1)));
    if (L.t < T.shut) return;
    Object.assign(L, { phase: "still", t: 0 });
    sfx("liftThud", 0.7);
    sfx("hiss", 0.5);
  } else if (L.t >= T.still && (aheadReady(L.e.to) || L.t > DOORWAY.wait)) ((L.phase = "swap"), (PASS_HOLD.ask = true)); // (held: the two places' light is not quite the same)
}
// nobody is in the way of the doors: you are kept to the floor between them, moved `most` cells at the most
function airlockIn(most) {
  const [x0, y0, x1, y1] = AIRLOCK.e.lock.box;
  P.x += clamp(clamp(P.x, x0, x1) - P.x, -most, most);
  P.y += clamp(clamp(P.y, y0, y1) - P.y, -most, most);
}
// the level changes while both doors are shut: you stand in the same spot of the same airlock, still walking if you were
function airlockSwap() {
  const { e } = AIRLOCK,
    from = LEVEL.id,
    [dx, dy] = e.lock.shift,
    { x, y, ex, ey, a, pitch, cr, crT, vx, vy, spd, step, bodyA, gph } = P;
  emit("leaving", { to: e.to, stop: "" }); // (once more: who is with you may have moved since)
  passGo(e.to);
  Object.assign(P, { x: x + dx, y: y + dy, ex: ex + dx, ey: ey + dy, a, pitch, cr, crT, vx, vy, spd, step, bodyA, gph });
  const e2 = LEVEL.exits.find(q => q.to === from);
  for (const c of [e2.lock.back, e2.lock.ahead]) Object.assign(airlockDoor(c), { hold: 0, open: 0 });
  emit("exit", { to: LEVEL.id, from, lock: true });
  Object.assign(AIRLOCK, { phase: "open", t: 0, e: e2, out: false });
  sfx("hatch", 0.8, { pos: [e2.lock.back[0] + 0.5, e2.lock.back[1] + 0.5] });
}
// stop going through a door (a load, Start over)
function passHalt() {
  Object.assign(EXIT, { t: -1, to: null });
  Object.assign(AIRLOCK, { phase: null, out: false });
}
on("reset", () => EXIT.swap || passHalt());

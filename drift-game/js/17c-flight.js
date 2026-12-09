// ===== flying your runner, and fighting other ships =====
// At the helm (a level's `helm`, or index.html#ship) you take your runner out from the station's dock. It flies with
// an assist: the left stick (W/S) sets the throttle and the ship's speed eases to it along its nose, so you drift a
// little through every turn. Right stick (mouse) turns the nose, the left stick sideways (A/D) rolls.
// Fights are data (content/space/, addShipFight): raider cutters come at you a few seconds after launch.
// - Guns (RT / click): a kinetic cannon. Rounds take time to arrive, so a lead pip shows where to put them.
// - Lock (hold LT / right mouse): keep the target near your nose and the ring closes; once locked, LB (Q) sends a
//   seeker (scarce: SHIP.seekers a fit-out) that steers itself in. Cutters fight the lock: they jink out of your nose
//   and drop scrap (chaff) that a seeker can chase instead.
// - They jink when your rounds come close, so a long string of fire does better than single shots.
// - Ships take many hits. Each hit on your runner leaves a breach on its plates (SHIP_ST.spots, kept in saves and
//   through resets): your hull is what the breaches haven't taken. A badly hurt runner loses top speed and its guns
//   jam. Breaches stay until they're fixed (17d: on a spacewalk round the ship, or by the dock's crew).
// - Y (C) drops your own chaff when a cutter has a seeker on you; RB (Space) boosts, X brakes, A (Tab) picks the next
//   target, B (E) docks when you're close to the station and slow, V or d-pad left switches chase and cockpit view.
const SHIP = {
  max: 400, // your runner's hull
  cruise: 34, // cells a second at full throttle
  boost: 62,
  accel: 22, // how fast the assist matches speed to the throttle
  turn: [1.9, 1.6, 2.4], // yaw, pitch, roll: radians a second at full stick
  slug: 170, // cannon rounds: cells a second
  slugLife: 1.6,
  fireCd: 0.085,
  slugDmg: 7,
  spread: 0.006,
  gimbal: 0.06, // the cannon's mount swings this far (radians) off the nose to follow the lead pip
  hitDmg: 3, // a cutter's round on your hull
  lockCone: 0.2, // radians off your nose a target must stay in while you lock
  lockT: 1.4, // seconds of holding it there
  lockRange: 260,
  seekers: 6,
  seekDmg: 70,
  seekSpeed: 78,
  seekTurn: 2.3,
  chaff: 4,
  dock: [62, 16, 0.8], // just off the docking collar
  dockR: 30,
  r: 2.6, // a rough sphere round the runner, before the boxes are tried
};
const SHIP_FIGHTS = {}; // data: content/space/*.js
// a ship fight, as data: { id, name, delay, say, ships: [{ model, at: [x,y,z], hull, skill, seekers, chaff }] }
function addShipFight(d) {
  SHIP_FIGHTS[d.id] = d;
}
// your runner between flights: its breaches (where on the hull, in its own frame, and how much each took), seekers
// and chaff left. Saved, and kept through a reset of the deck
const SHIP_ST = { spots: [], seekers: SHIP.seekers, chaff: SHIP.chaff };
const shipHull = () => Math.max(0, SHIP.max - SHIP_ST.spots.reduce((n, s) => n + s.dmg, 0));
// the runner in flight, the ships against it, and what flies between them
const SH = { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, B: basis3(0, 0), thr: 0, cd: 0, lock: 0, tgt: null, view: "chase" };
const SF = {
  foes: [],
  seekers: [],
  chaff: [],
  on: null,
  startT: 0,
  came: false,
  done: {},
  dead: 0,
  warn: 0,
  cam: null,
  booms: [],
};

// ---- vectors ----
const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// turn v round a unit axis k by an angle (Rodrigues)
function rot3(v, k, a) {
  const c = Math.cos(a),
    s = Math.sin(a),
    kv = dot3(k, v),
    kx = cross3(k, v);
  return [
    v[0] * c + kx[0] * s + k[0] * kv * (1 - c),
    v[1] * c + kx[1] * s + k[1] * kv * (1 - c),
    v[2] * c + kx[2] * s + k[2] * kv * (1 - c),
  ];
}
// a basis kept square and unit after turning (r = u x f and u = f x r, as basis3 makes it)
function squareUp(B) {
  B.f = norm3(B.f);
  B.r = norm3(cross3(B.u, B.f));
  B.u = norm3(cross3(B.f, B.r));
  return B;
}
// turn a basis's nose toward a direction, at most by max radians, banking into the turn a little
function turnToward(B, want, max) {
  const ax = cross3(B.f, want),
    s = Math.hypot(...ax),
    a = Math.atan2(s, dot3(B.f, want));
  if (s < 1e-6) return 0;
  const k = [ax[0] / s, ax[1] / s, ax[2] / s],
    t = Math.min(a, max);
  B.f = rot3(B.f, k, t);
  B.u = rot3(B.u, k, t);
  squareUp(B);
  return a;
}
// where a ray (o, d) first meets a model's boxes at p with basis B, each grown by pad on every side (a little
// forgiveness for rounds at range): distance and the point in the model's frame
function modelRay(M, p, B, o, d, max, pad = 0) {
  const rel = [o[0] - p[0], o[1] - p[1], o[2] - p[2]],
    lo = [dot3(rel, B.f), dot3(rel, B.r), dot3(rel, B.u)],
    ld = [dot3(d, B.f), dot3(d, B.r), dot3(d, B.u)];
  let best = max,
    at = null;
  for (const b of M.boxes) {
    const t = rayBox(lo, ld, [b[0] - pad, b[2] - pad, b[4] - pad], [b[1] + pad, b[3] + pad, b[5] + pad]);
    if (t < best) [best, at] = [t, [lo[0] + ld[0] * t, lo[1] + ld[1] * t, lo[2] + ld[2] * t]];
  }
  return at ? { t: best, at } : null;
}

// ---- taking off and landing ----
// at the helm: the runner leaves the dock nose out, and a fight starts later if this level's helm names one
function startFlight() {
  SH.B = basis3(0, 0);
  [SH.x, SH.y, SH.z] = SHIP.dock;
  SH.vx = 8;
  SH.vy = SH.vz = 0;
  SH.thr = 0.4;
  SH.lock = 0;
  SH.tgt = null;
  SH.cd = 0;
  SF.foes = [];
  SF.seekers = [];
  SF.chaff = [];
  SF.booms = [];
  SF.dead = 0;
  SF.cam = null;
  SLUGS = [];
  SPARKS = [];
  if (!EVA_BOXES.length) buildStation();
  undockRunner(); // it's out here now, not in the dock (17d)
  const id = (LEVEL.helm && LEVEL.helm.fight) || null;
  SF.on = id && !SF.done[id] && SHIP_FIGHTS[id] ? SHIP_FIGHTS[id] : null;
  SF.startT = TIME + (SF.on ? SF.on.delay || 0 : 0);
  SF.came = false;
  MODE = "ship";
  setPrompt(null);
  $("stealth").style.display = "none";
  sfx("thrust", 0.8);
  toast(
    "Clamps off. The runner slides out of the dock." +
      (shipHull() < SHIP.max ? "<br><small>Hull " + hullPct(shipHull()) + "</small>" : ""),
    3,
  );
}
const hullPct = h => Math.round((h / SHIP.max) * 100) + "%";
// back in the dock: on the deck by the helm
function endFlight() {
  MODE = "walk";
  setPrompt(null);
  $("stealth").style.display = "";
  const h = LEVEL.helm || { x: 4.5, y: 2.5 };
  P.x = h.x;
  P.y = h.y + 0.6;
  P.vx = P.vy = 0;
  P.pitch = 0;
  const n = SHIP_ST.spots.length;
  toast(
    "Docked." +
      (n ? "<br><small>" + n + " breach" + (n > 1 ? "es" : "") + " in the hull · " + hullPct(shipHull()) + "</small>" : ""),
    3,
  );
}
// the cutters come
function shipFightArrive() {
  SF.came = true;
  SF.foes = SF.on.ships.map(d => {
    const M = SHIPS[d.model || "cutter"],
      to = norm3([SH.x - d.at[0], SH.y - d.at[1], SH.z - d.at[2]]),
      B = squareUp({ f: to, u: [0, 0, 1], r: [0, 0, 0] });
    return {
      M,
      x: d.at[0],
      y: d.at[1],
      z: d.at[2],
      vx: to[0] * 30,
      vy: to[1] * 30,
      vz: to[2] * 30,
      B,
      hull: d.hull || 260,
      max: d.hull || 260,
      skill: d.skill ?? 0.6,
      seekers: d.seekers || 0,
      chaff: d.chaff ?? 2,
      mode: "attack",
      modeT: 0,
      wait: d.after || 0, // seconds before it joins in
      board: d.board || null, // a level: crippled at zero hull instead of destroyed, so you can board it (17e)
      cd: 1,
      burst: 0,
      jx: [0, 0, 0],
      jinkCd: 0,
      lockOn: 0,
      flash: 0,
      smokeT: 0,
      dead: false,
    };
  });
  SH.tgt = SF.foes.find(e => e.wait <= 0) || null;
  if (SF.on.say) toast(SF.on.say, 3.5);
  sfx("alert", 0.7);
}

// ---- one frame of flight ----
// the pad at the helm: kept for updFlight, buttons acted on here
function shipPad(mx, my, lx, ly) {
  PAD.ship = { mx, my, lx, ly };
  if (pressed(1) && promptCB) promptCB();
  if (pressed(0)) nextTarget();
  if (pressed(4)) fireSeeker();
  if (pressed(3)) dropChaff(SH, true);
  if (pressed(14)) SH.view = SH.view === "chase" ? "cockpit" : "chase";
  rDown = PAD.lt > 0.35;
  padKey("KeyJ", PAD.rt > 0.45);
}
const KEYS_ONCE = {};
// a key pressed this frame (not held from the last)
function keyOnce(k) {
  const was = KEYS_ONCE[k];
  KEYS_ONCE[k] = !!keys[k];
  return keys[k] && !was;
}
// steer, throttle, the assist, guns, lock, seekers; the cutters; rounds; the dock
function updFlight(dt) {
  if (SF.dead > 0) return flightDeadTick(dt);
  const pd = PAD.ship || { mx: 0, my: 0, lx: 0, ly: 0 },
    B = SH.B;
  if (keyOnce("Tab")) nextTarget();
  if (keyOnce("KeyQ")) fireSeeker();
  if (keyOnce("KeyC")) dropChaff(SH, true);
  if (keyOnce("KeyV")) SH.view = SH.view === "chase" ? "cockpit" : "chase";
  // turning: mouse or right stick for the nose, A/D or the left stick sideways to roll
  const yaw = clamp(mdx * 0.004 + pd.lx, -1, 1) * SHIP.turn[0] * dt,
    pitch = clamp(-mdy * 0.004 - pd.ly, -1, 1) * SHIP.turn[1] * dt,
    roll = ((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + pd.mx) * SHIP.turn[2] * dt;
  B.f = rot3(B.f, B.u, yaw);
  B.f = rot3(B.f, B.r, -pitch);
  B.u = rot3(B.u, B.r, -pitch);
  B.u = rot3(B.u, B.f, -roll);
  squareUp(B);
  // throttle: W/S or the left stick up and down; boost with Shift / Space or RB; X brakes
  SH.thr = clamp(SH.thr + ((keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0) - pd.my) * dt * 0.8, 0, 1);
  const brake = keys.KeyX || PAD.b[2],
    boost = (keys.ShiftLeft || keys.Space || PAD.b[5]) && !brake,
    hurt = shipHull() / SHIP.max,
    top = (boost ? SHIP.boost : SHIP.cruise) * (hurt < 0.5 ? 0.55 + hurt * 0.9 : 1),
    want = brake ? 0 : SH.thr * top + (boost ? top * (1 - SH.thr) : 0),
    k = Math.min(1, (SHIP.accel / Math.max(10, want)) * dt * (brake ? 2 : 1));
  SH.vx += (B.f[0] * want - SH.vx) * k;
  SH.vy += (B.f[1] * want - SH.vy) * k;
  SH.vz += (B.f[2] * want - SH.vz) * k;
  SH.x += SH.vx * dt;
  SH.y += SH.vy * dt;
  SH.z += SH.vz * dt;
  shipBumpStation();
  if (boost && Math.random() < dt * 10) sfx("thrust", 0.25);
  // fights, guns, lock
  if (SF.on && !SF.came && TIME >= SF.startT) shipFightArrive();
  shipGuns(dt, hurt);
  lockTick(dt);
  for (const e of SF.foes)
    if (e.hulk) hulkTick(e, dt);
    else if (!e.dead && (e.wait -= dt) <= 0) cutterTick(e, dt);
  seekerTick(dt);
  for (const c of SF.chaff) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.z += c.vz * dt;
    c.l -= dt;
    if (Math.random() < dt * 20) sparkAt(c.x, c.y, c.z, 1, 19, 2, 0.4, [c.vx, c.vy, c.vz]);
  }
  SF.chaff = SF.chaff.filter(c => c.l > 0);
  updSlugs(dt);
  for (const b of SF.booms) b.l -= dt;
  SF.booms = SF.booms.filter(b => b.l > 0);
  breachSmoke(dt);
  if (SF.on && SF.came && !SF.done[SF.on.id] && SF.foes.every(e => e.dead)) {
    SF.done[SF.on.id] = true;
    const n = SHIP_ST.spots.length;
    toast(
      "Contacts gone." + (n ? "<br><small>Hull " + hullPct(shipHull()) + ", " + n + " breaches: dock and fix them</small>" : ""),
      4,
    );
  }
  // the dock: close and slow, B / E takes you in
  const dd = Math.hypot(SH.x - SHIP.dock[0], SH.y - SHIP.dock[1], SH.z - SHIP.dock[2]),
    sp = Math.hypot(SH.vx, SH.vy, SH.vz),
    fight = SF.foes.some(e => !e.dead);
  if (boardPrompt(sp, padOn() ? "B" : "E")); // a crippled ship close by (17e)
  else if (dd < SHIP.dockR && sp < 14 && !fight) setPrompt("Dock", endFlight, padOn() ? "B" : "E");
  else setPrompt(null);
  flightHud(sp, dd);
}
// a station plate in the way: pushed back out, and it scrapes the hull
function shipBumpStation() {
  const nb = evaNearest(SH.x, SH.y, SH.z);
  if (!nb || nb.d > 1.6) return;
  const n = nb.n,
    vn = SH.vx * n[0] + SH.vy * n[1] + SH.vz * n[2];
  SH.x += n[0] * (1.6 - nb.d);
  SH.y += n[1] * (1.6 - nb.d);
  SH.z += n[2] * (1.6 - nb.d);
  if (vn < 0) {
    SH.vx -= n[0] * vn * 1.4;
    SH.vy -= n[1] * vn * 1.4;
    SH.vz -= n[2] * vn * 1.4;
    if (-vn > 8) shipHit([0, (Math.random() - 0.5) * 2, -0.35], (-vn - 8) * 3);
  }
}
// the cannon: a stream of rounds from both wing roots; a badly hurt runner's guns jam now and then
function shipGuns(dt, hurt) {
  SH.cd -= dt;
  SH.jam = Math.max(0, (SH.jam || 0) - dt);
  const trig = (mouseDown && document.pointerLockElement) || keys.KeyJ;
  if (!trig || SH.cd > 0 || SH.jam > 0) return;
  if (hurt < 0.3 && Math.random() < 0.04) {
    SH.jam = 0.8;
    sfx("empty");
    toast("Guns jammed", 0.8);
    return;
  }
  SH.cd = SHIP.fireCd;
  SH.side = -(SH.side || 1);
  const B = SH.B,
    m = toWorld([SH.x, SH.y, SH.z], B, [1, SH.side * 1.1, -0.1]),
    a = (Math.random() - 0.5) * 2 * SHIP.spread,
    b = (Math.random() - 0.5) * 2 * SHIP.spread,
    g = gimbalAim(m) || B.f,
    d = norm3([g[0] + B.r[0] * a + B.u[0] * b, g[1] + B.r[1] * a + B.u[1] * b, g[2] + B.r[2] * a + B.u[2] * b]);
  SLUGS.push({
    x: m[0],
    y: m[1],
    z: m[2],
    vx: SH.vx + d[0] * SHIP.slug,
    vy: SH.vy + d[1] * SHIP.slug,
    vz: SH.vz + d[2] * SHIP.slug,
    life: SHIP.slugLife,
    c: 19,
    len: 3,
    rgb: [255, 200, 110],
    mine: true,
    hit: slugHitsCutter,
  });
  sfx("gunH", 0.18);
  rumble(40, 0.15, 0.3);
}
// the gimballed mount: with the target's lead pip close to your nose, the guns swing onto it
function gimbalAim(m) {
  const e = SH.tgt;
  if (!e || e.dead) return null;
  const d = Math.hypot(e.x - m[0], e.y - m[1], e.z - m[2]),
    t = d / SHIP.slug,
    a = norm3([e.x + (e.vx - SH.vx) * t - m[0], e.y + (e.vy - SH.vy) * t - m[1], e.z + (e.vz - SH.vz) * t - m[2]]);
  return dot3(a, SH.B.f) > Math.cos(SHIP.gimbal) ? a : null;
}
// your round's step: into a cutter's boxes
function slugHitsCutter(s, d, step) {
  for (const e of SF.foes) {
    if (e.dead || Math.hypot(e.x - s.x, e.y - s.y, e.z - s.z) > step + 5) continue;
    const h = modelRay(e.M, [e.x, e.y, e.z], e.B, [s.x, s.y, s.z], d, step, 0.6);
    if (!h) continue;
    hurtCutter(e, SHIP.slugDmg, toWorld([e.x, e.y, e.z], e.B, h.at));
    return true;
  }
  return false;
}
// a cutter hit: sparks, a flash, and at zero hull it blows apart
function hurtCutter(e, dmg, at) {
  e.hull -= dmg;
  e.flash = 0.06;
  sparkAt(...at, 5, 19, 6, 0.4, [e.vx, e.vy, e.vz]);
  P.hm = 0.15;
  P.hmk = e.hull <= 0;
  if (e.hull > 0) {
    sfx("hitb", 0.35);
    emit("spacehurt", { who: e, dmg, how: "ship" });
    return;
  }
  if (e.board)
    cripple(e); // left drifting, to board (17e)
  else {
    e.dead = true;
    shipBoom(e.x, e.y, e.z, [e.vx, e.vy, e.vz], 1);
    toast("Cutter down", 1.2);
  }
  emit("spacekill", { who: e, dmg, how: "ship" });
  if (SH.tgt === e) nextTarget();
}
// a ship blowing apart: a flash for the bloom, fire and debris
function shipBoom(x, y, z, v, big) {
  SF.booms.push({ x, y, z, l: 0.8 * big, big });
  sparkAt(x, y, z, 40 * big, 19, 10 * big, 1.6, v);
  sparkAt(x, y, z, 25 * big, 15, 6 * big, 3, v);
  sfx("boom", Math.min(1, 0.4 + big * 0.4));
  rumble(400, 0.8, 0.6);
}
// pick the next cutter still flying, nearest to your nose first
function nextTarget() {
  const live = SF.foes.filter(e => !e.dead && e.wait <= 0);
  if (!live.length) return void (SH.tgt = null);
  const score = e => -dot3(SH.B.f, norm3([e.x - SH.x, e.y - SH.y, e.z - SH.z]));
  live.sort((a, b) => score(a) - score(b));
  const i = live.indexOf(SH.tgt);
  SH.tgt = live[(i + 1) % live.length];
  SH.lock = 0;
}
// locking: hold LT (right mouse) with the target near your nose and in range; it slips if the target leaves the cone
function lockTick(dt) {
  const t = SH.tgt;
  if (!t || t.dead) return void (SH.lock = 0);
  const to = [t.x - SH.x, t.y - SH.y, t.z - SH.z],
    d = Math.hypot(...to),
    off = Math.acos(clamp(dot3(SH.B.f, [to[0] / d, to[1] / d, to[2] / d]), -1, 1)),
    inCone = off < SHIP.lockCone && d < SHIP.lockRange,
    was = SH.lock;
  if (rDown && inCone) SH.lock = Math.min(1, SH.lock + dt / SHIP.lockT);
  else SH.lock = Math.max(0, SH.lock - dt * (inCone ? 0.4 : 1.6));
  if (SH.lock >= 1 && was < 1) sfx("blip", 0.8);
  else if (rDown && inCone && ((SH.lock * 6) | 0) !== ((was * 6) | 0)) sfx("blip", 0.25);
  if (was >= 1 && SH.lock < 1) toast("Lock lost", 0.8);
}
// LB / Q: a seeker at the locked target
function fireSeeker() {
  if (MODE !== "ship" || SF.dead > 0) return;
  if (SH.lock < 1 || !SH.tgt)
    return void toast("No lock" + (SH.tgt ? "<br><small>Hold LT with the target in your sights</small>" : ""), 1);
  if (SHIP_ST.seekers <= 0) return void toast("No seekers left", 1);
  SHIP_ST.seekers--;
  const m = toWorld([SH.x, SH.y, SH.z], SH.B, [0.5, 0, -0.6]);
  SF.seekers.push(newSeeker(m, SH, SH.tgt, true));
  sfx("dash", 0.7);
}
// a seeker leaving a ship (from, with its velocity and basis) after a target
function newSeeker(m, from, tgt, mine) {
  return {
    x: m[0],
    y: m[1],
    z: m[2],
    vx: from.vx + from.B.f[0] * 20,
    vy: from.vy + from.B.f[1] * 20,
    vz: from.vz + from.B.f[2] * 20,
    B: { f: from.B.f.slice(), u: from.B.u.slice(), r: from.B.r.slice() },
    tgt,
    mine,
    l: 7,
  };
}
// seekers steer at their target (or at chaff they were fooled by) and burst close to it
function seekerTick(dt) {
  for (const s of SF.seekers) {
    s.l -= dt;
    const t = s.tgt;
    if (!t || t.dead || (t.l != null && t.l <= 0)) {
      s.tgt = null;
    } else {
      const to = norm3([t.x - s.x, t.y - s.y, t.z - s.z]);
      turnToward(s.B, to, SHIP.seekTurn * dt);
    }
    s.vx += (s.B.f[0] * SHIP.seekSpeed - s.vx) * Math.min(1, dt * 3);
    s.vy += (s.B.f[1] * SHIP.seekSpeed - s.vy) * Math.min(1, dt * 3);
    s.vz += (s.B.f[2] * SHIP.seekSpeed - s.vz) * Math.min(1, dt * 3);
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    if (Math.random() < dt * 40)
      SPARKS.push({ x: s.x, y: s.y, z: s.z, vx: -s.vx * 0.1, vy: -s.vy * 0.1, vz: -s.vz * 0.1, l: 0.5, c: 29 });
    if (!t) continue;
    if (Math.hypot(t.x - s.x, t.y - s.y, t.z - s.z) < 2.5) {
      s.l = 0;
      if (t.l != null) {
        sparkAt(s.x, s.y, s.z, 20, 19, 6, 0.6); // it chased the scrap
        t.l = 0;
      } else if (t === SH) shipHit(null, SHIP.seekDmg, true);
      else hurtCutter(t, SHIP.seekDmg, [s.x, s.y, s.z]);
      shipBoom(s.x, s.y, s.z, [0, 0, 0], 0.4);
    }
  }
  SF.seekers = SF.seekers.filter(s => s.l > 0);
}
// scrap thrown out behind a ship; a seeker after that ship that sees it may chase it instead
function dropChaff(ship, mine) {
  if (MODE !== "ship" || SF.dead > 0) return;
  if (mine) {
    if (SHIP_ST.chaff <= 0) return void toast("No chaff left", 1);
    SHIP_ST.chaff--;
    sfx("clatter", 0.6);
  } else ship.chaff--;
  for (let i = 0; i < 3; i++) {
    const c = {
      x: ship.x - ship.B.f[0] * 3,
      y: ship.y - ship.B.f[1] * 3,
      z: ship.z - ship.B.f[2] * 3,
      vx: ship.vx * 0.4 + (Math.random() - 0.5) * 12,
      vy: ship.vy * 0.4 + (Math.random() - 0.5) * 12,
      vz: ship.vz * 0.4 + (Math.random() - 0.5) * 12,
      l: 3,
    };
    SF.chaff.push(c);
    for (const s of SF.seekers) if (s.tgt === ship && Math.random() < (mine ? 0.6 : 0.5)) s.tgt = c;
  }
}

// ---- the cutters ----
// fly at you leading your drift, guns on when the nose is on you; break off past you, swing round, come again. They
// jink out of your rounds and out of your lock, drop chaff on your seekers, and the ones that carry seekers lock you
function cutterTick(e, dt) {
  const me = [SH.x, SH.y, SH.z],
    to = [me[0] - e.x, me[1] - e.y, me[2] - e.z],
    d = Math.hypot(...to),
    tFly = d / SHIP.slug,
    lead = norm3([
      to[0] + SH.vx * tFly - e.vx * tFly * 0.5,
      to[1] + SH.vy * tFly - e.vy * tFly * 0.5,
      to[2] + SH.vz * tFly - e.vz * tFly * 0.5,
    ]);
  e.flash -= dt;
  e.modeT -= dt;
  e.jinkCd -= dt;
  if (e.mode === "attack" && d < 22)
    [e.mode, e.modeT, e.away] = [
      "break",
      1.8 + Math.random() * 0.8,
      norm3([-to[0] + (Math.random() - 0.5) * d, -to[1] + (Math.random() - 0.5) * d, -to[2] + (Math.random() - 0.5) * d]),
    ];
  else if (e.mode === "break" && (e.modeT <= 0 || d > 110)) e.mode = "attack";
  else if (e.mode === "evade" && e.modeT <= 0) e.mode = "attack";
  // your lock on it: it swerves hard out of your nose now and then
  if (SH.tgt === e && SH.lock > 0.3 && e.mode === "attack" && Math.random() < dt * 1.6 * e.skill) {
    e.mode = "evade";
    e.modeT = 0.9;
    e.away = norm3(cross3(to, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
  }
  const want = e.mode === "attack" ? lead : e.away,
    off = turnToward(e.B, want, 1.4 * dt),
    speed = e.mode === "attack" ? 40 : 48;
  // a jink out of your rounds, when a string of them comes close
  if (e.jinkCd <= 0) {
    for (const s of SLUGS) {
      if (!s.mine) continue;
      const rx = e.x - s.x,
        ry = e.y - s.y,
        rz = e.z - s.z,
        vx = s.vx - e.vx,
        vy = s.vy - e.vy,
        vz = s.vz - e.vz,
        vv = vx * vx + vy * vy + vz * vz,
        t = (rx * vx + ry * vy + rz * vz) / vv;
      if (t < 0 || t > 0.45) continue;
      const miss = Math.hypot(rx - vx * t, ry - vy * t, rz - vz * t);
      if (miss < 5) {
        e.jinkCd = 1.3 - e.skill * 0.5;
        if (Math.random() < e.skill * 0.65) {
          const side = norm3(cross3([vx, vy, vz], [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
          e.jx = side.map(v => v * 20);
          sparkAt(e.x, e.y, e.z, 4, 29, 4, 0.4, [e.vx, e.vy, e.vz]);
        }
        break;
      }
    }
  }
  e.jx = e.jx.map(v => v * Math.max(0, 1 - dt * 2.5));
  e.vx += (e.B.f[0] * speed + e.jx[0] - e.vx) * Math.min(1, dt * 1.8);
  e.vy += (e.B.f[1] * speed + e.jx[1] - e.vy) * Math.min(1, dt * 1.8);
  e.vz += (e.B.f[2] * speed + e.jx[2] - e.vz) * Math.min(1, dt * 1.8);
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
  // your seeker coming: chaff, while it has some
  if (
    e.chaff > 0 &&
    SF.seekers.some(s => s.tgt === e && Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) < 45) &&
    Math.random() < dt * 3 * e.skill
  )
    dropChaff(e, false);
  // guns: bursts when the nose is on where you'll be
  e.cd -= dt;
  if (e.mode === "attack" && off < 0.09 && d < 140 && e.cd <= 0) {
    e.cd = e.burst > 0 ? 0.11 : 1.8 + Math.random() * 1.2;
    e.burst = e.burst > 0 ? e.burst - 1 : 5;
    cutterShot(e, d);
  }
  // seekers: a cutter that carries them locks you while its nose is near you, and you hear it
  if (e.seekers > 0) {
    e.lockOn = off < 0.35 && d < 200 ? e.lockOn + dt / 2.2 : Math.max(0, e.lockOn - dt);
    if (e.lockOn >= 1) {
      e.lockOn = -2.5; // a pause before the next
      e.seekers--;
      SF.seekers.push(newSeeker([e.x, e.y, e.z], e, SH, false));
      toast("<b>SEEKER INBOUND</b><br><small>" + (padOn() ? "Y" : "C") + " drops chaff · turn hard</small>", 1.6);
      sfx("alert", 0.8);
    }
  }
  // smoke from a hurt hull, fire from a dying one
  e.smokeT -= dt;
  if (e.hull < e.max * 0.5 && e.smokeT <= 0) {
    e.smokeT = e.hull < e.max * 0.25 ? 0.03 : 0.08;
    SPARKS.push({
      x: e.x - e.B.f[0] * 2,
      y: e.y - e.B.f[1] * 2,
      z: e.z - e.B.f[2] * 2,
      vx: 0,
      vy: 0,
      vz: 0,
      l: 1.2,
      c: e.hull < e.max * 0.25 ? 19 : 15,
    });
  }
}
// a cutter's round: from its nose, at where you'll be, with an error that shrinks with its skill
function cutterShot(e, d) {
  const m = toWorld([e.x, e.y, e.z], e.B, [3, 0, 0]),
    t = d / SHIP.slug,
    turning = Math.hypot(SH.vx, SH.vy, SH.vz) > SHIP.cruise * 1.1 ? 1.6 : 1, // boosting throws their aim off
    miss = 0.13 * (1.3 - e.skill) * turning,
    aim = norm3([
      SH.x + SH.vx * t - m[0] + (Math.random() - 0.5) * d * miss,
      SH.y + SH.vy * t - m[1] + (Math.random() - 0.5) * d * miss,
      SH.z + SH.vz * t - m[2] + (Math.random() - 0.5) * d * miss,
    ]);
  SLUGS.push({
    x: m[0],
    y: m[1],
    z: m[2],
    vx: aim[0] * SHIP.slug,
    vy: aim[1] * SHIP.slug,
    vz: aim[2] * SHIP.slug,
    life: SHIP.slugLife,
    c: 18,
    len: 3,
    hit: slugHitsYou,
  });
  if (d < 80) sfx("egun", 0.15);
}
// a cutter's round's step: into your runner's boxes. A near miss cracks past
function slugHitsYou(s, d, step) {
  const dd = Math.hypot(SH.x - s.x, SH.y - s.y, SH.z - s.z);
  if (dd > step + 5) return false;
  const h = modelRay(SHIPS.runner, [SH.x, SH.y, SH.z], SH.B, [s.x, s.y, s.z], d, step, 0.2);
  if (h) {
    shipHit(h.at, SHIP.hitDmg);
    return true;
  }
  if (dd < 6 && !s.whiz) {
    s.whiz = 1;
    sfx("whiz", 0.4);
  }
  return false;
}
// a hit on your runner: a breach on the plates where it struck (or grows one close by), sparks, shake; at zero hull
// the runner breaks up
function shipHit(at, dmg, big) {
  at = at || [(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 0.6];
  const near = SHIP_ST.spots.find(s => Math.hypot(s.v[0] - at[0], s.v[1] - at[1], s.v[2] - at[2]) < 0.7);
  if (near) near.dmg += dmg;
  else SHIP_ST.spots.push({ v: at.map(n => +n.toFixed(2)), dmg });
  sparkAt(...toWorld([SH.x, SH.y, SH.z], SH.B, at), big ? 20 : 5, 19, 5, 0.5, [SH.vx, SH.vy, SH.vz]);
  SH.shake = Math.max(SH.shake || 0, big ? 0.6 : 0.2);
  hurtFlash();
  sfx(big ? "boom" : "impact", big ? 0.7 : 0.35);
  rumble(big ? 300 : 90, 0.6, 0.4);
  if (shipHull() <= 0 && !(SF.dead > 0)) shipLost();
}
// the runner breaks up round you: a big blast, the screen fades, and the deck starts over. The dock's crew tows the
// wreck back in, so you keep it, badly hurt
function shipLost() {
  SF.dead = 3;
  shipBoom(SH.x, SH.y, SH.z, [SH.vx, SH.vy, SH.vz], 1.5);
  toast("The runner comes apart round you.", 3);
}
// after the runner is lost: drift on in the dark, then the deck starts again
function flightDeadTick(dt) {
  SF.dead -= dt;
  updSlugs(dt);
  if (SF.dead > 0) return;
  SF.dead = 0;
  // towed in: what's left is a third of a hull, its breaches still there to fix
  const k = (SHIP.max * 0.66) / SHIP_ST.spots.reduce((n, s) => n + s.dmg, 0);
  for (const s of SHIP_ST.spots) s.dmg = Math.round(s.dmg * k);
  endFlight();
  resetRoom();
  toast("You wake on the deck. The crew towed your runner in, and you.", 4);
}
// breaches on your runner smoke and spark as you fly
function breachSmoke(dt) {
  for (const s of SHIP_ST.spots)
    if (Math.random() < dt * Math.min(8, s.dmg / 6)) {
      const p = toWorld([SH.x, SH.y, SH.z], SH.B, s.v);
      SPARKS.push({
        x: p[0],
        y: p[1],
        z: p[2],
        vx: SH.vx * 0.9,
        vy: SH.vy * 0.9,
        vz: SH.vz * 0.9,
        l: 0.5,
        c: s.dmg > 20 ? 19 : 15,
      });
    }
}

// ---- drawing ----
// the camera: chasing behind and above the runner (easing after its turns), or in its cockpit
function flightCamera() {
  const B = SH.B;
  if (!SF.cam) SF.cam = { f: B.f.slice(), u: B.u.slice(), r: B.r.slice() };
  const C = SF.cam,
    k = Math.min(1, FDT * 7);
  for (const a of ["f", "u"]) for (let i = 0; i < 3; i++) C[a][i] += (B[a][i] - C[a][i]) * k;
  squareUp(C);
  const sh = SH.shake > 0 ? SH.shake : 0;
  SH.shake = Math.max(0, (SH.shake || 0) - FDT);
  const p =
    SH.view === "cockpit" ? toWorld([SH.x, SH.y, SH.z], B, [1.7, 0, 0.55]) : toWorld([SH.x, SH.y, SH.z], C, [-11, 0, 3.2]);
  const f = SH.view === "cockpit" ? B.f : norm3([C.f[0] - C.u[0] * 0.1, C.f[1] - C.u[1] * 0.1, C.f[2] - C.u[2] * 0.1]),
    u0 = SH.view === "cockpit" ? B.u : C.u,
    r = norm3(cross3(u0, f)),
    u = cross3(f, r);
  Object.assign(EC, {
    x: p[0] + (Math.random() - 0.5) * sh * 0.4,
    y: p[1] + (Math.random() - 0.5) * sh * 0.4,
    z: p[2] + (Math.random() - 0.5) * sh * 0.4,
    f,
    r,
    u,
    fv: H * 1.05 * (SH.view === "cockpit" ? 1 : 0.95),
  });
}
// a frame in flight: sky, the station, your runner (chase view), the cutters, rounds, seekers, blasts, then the
// targeting marks over it
function renderFlight() {
  flightCamera();
  const sun = drawSky(),
    halos = sun ? [{ x: sun[0], y: sun[1], z: 0, r: 16 * RS, i: 1.6, c: [255, 236, 200] }] : [];
  drawHull();
  const engine = (M, p, B, s) => {
    for (const e of M.eng) {
      const q = evaProj(...toWorld(p, B, e));
      if (q && q[2] > 0.5)
        halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(30, (3 * RS * EC.fv) / H / q[2]) * s, i: 1.1, c: M.glow });
    }
  };
  if (SH.view === "chase" && !(SF.dead > 0)) {
    drawModel(SHIPS.runner, [SH.x, SH.y, SH.z], SH.B);
    engine(SHIPS.runner, [SH.x, SH.y, SH.z], SH.B, 0.6 + SH.thr);
  }
  for (const e of SF.foes) {
    if ((e.dead && !e.hulk) || e.wait > 0) continue;
    drawModel(e.M, [e.x, e.y, e.z], e.B, { tint: e.flash > 0 ? 12 : null });
    if (!e.hulk) engine(e.M, [e.x, e.y, e.z], e.B, 1);
  }
  for (const s of SF.seekers) {
    const q = evaProj(s.x, s.y, s.z);
    if (q) {
      halos.push({ x: q[0], y: q[1], z: 0, r: 5 * RS, i: 1.2, c: s.mine ? [255, 220, 140] : [255, 70, 60] });
      px(q[0], q[1], shade(s.mine ? 19 : 18, 0, 0, 0));
    }
  }
  for (const b of SF.booms) {
    const q = evaProj(b.x, b.y, b.z);
    if (q)
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: Math.min(80, (40 * b.big * RS) / Math.max(1, q[2] / 10)) * b.l,
        i: 2,
        c: [255, 180, 100],
      });
  }
  halos.push(...drawSlugs());
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = halos;
  if (SF.dead > 0) {
    const k = 1 - SF.dead / 3;
    for (let i = 0; i < FB.length; i++) if (Math.random() < k * k) FB[i] = shade(0, 2.5, 0, 0);
    return;
  }
  if (SH.view === "cockpit") cockpitFrame();
  flightMarks();
}
// the cockpit's frame round the view: struts and a dash, lit faintly
function cockpitFrame() {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const u = x / W,
        v = y / H,
        strut =
          Math.abs(u - 0.5 + (v - 0.5) * 0.35) > 0.47 ||
          Math.abs(u - 0.18 - v * 0.08) < 0.012 ||
          Math.abs(u - 0.82 + v * 0.08) < 0.012,
        dash = v > 0.86 - Math.abs(u - 0.5) * 0.12;
      if (strut || dash) FB[y * W + x] = shade(15, 1.6 + v * 0.6, x, y);
    }
}
// targeting: your nose's reticle, a box on the target with its hull, the lock ring closing, the lead pip, an arrow at
// the edge when it's behind you, and red marks on cutters locking you
function flightMarks() {
  const B = SH.B,
    nose = evaProj(SH.x + B.f[0] * 80, SH.y + B.f[1] * 80, SH.z + B.f[2] * 80),
    c = shade(12, 0.2, 0, 0),
    red = shade(18, 0, 0, 0),
    amber = shade(19, 0, 0, 0);
  if (nose) {
    const g = 4 * RS;
    for (let k = 0; k < 3 * RS; k++) {
      px(nose[0] + g + k, nose[1], c);
      px(nose[0] - g - k, nose[1], c);
      px(nose[0], nose[1] + g + k, c);
    }
    if (P.hm > 0)
      for (let k = 2; k < 5; k++) for (const s of [-1, 1]) px(nose[0] + s * k * RS, nose[1] - k * RS, P.hmk ? red : c);
  }
  P.hm = (P.hm || 0) - FDT;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0) continue;
    const q = evaProj(e.x, e.y, e.z),
      tgt = e === SH.tgt;
    if (!q) {
      if (tgt) edgeArrow(e, amber);
      continue;
    }
    const s = Math.max(5 * RS, Math.min(30 * RS, (5 * EC.fv) / q[2])),
      col = tgt ? amber : shade(15, 0.2, 0, 0);
    for (let k = 0; k < s * 0.4; k++)
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ]) {
        px(q[0] + a * (s - k), q[1] + b * s, col);
        px(q[0] + a * s, q[1] + b * (s - k), col);
      }
    if (e.lockOn > 0.2) for (let k = -2; k <= 2; k++) px(q[0] + k, q[1] - s - 3 * RS, red);
    if (!tgt) continue;
    // its hull, a bar under the box
    const w = s * 2,
      hk = e.hull / e.max;
    for (let x = 0; x < w; x++) px(q[0] - s + x, q[1] + s + 3 * RS, x < w * hk ? amber : shade(15, 1, 0, 0));
    // the lock ring: wide when you start, closing on the box; solid red when locked
    if (SH.lock > 0) {
      const R = SH.lock >= 1 ? s * 1.1 : s * (3 - 2 * SH.lock),
        n = Math.ceil(R * 6);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283;
        if (SH.lock >= 1 || (i & 3) < 2) px(q[0] + Math.cos(a) * R, q[1] + Math.sin(a) * R, SH.lock >= 1 ? red : amber);
      }
    }
    // the lead pip: where to aim so your rounds meet it
    const d = Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z),
      t = d / SHIP.slug,
      lp = evaProj(e.x + (e.vx - SH.vx) * t, e.y + (e.vy - SH.vy) * t, e.z + (e.vz - SH.vz) * t);
    if (lp)
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283;
        px(lp[0] + Math.cos(a) * 3 * RS, lp[1] + Math.sin(a) * 3 * RS, amber);
      }
  }
}
// a target off screen: an arrow at the edge of the view pointing round to it
function edgeArrow(e, col) {
  const to = [e.x - EC.x, e.y - EC.y, e.z - EC.z],
    x = dot3(to, EC.r),
    y = -dot3(to, EC.u),
    l = Math.hypot(x, y) || 1,
    cx = W / 2 + (x / l) * H * 0.42,
    cy = H / 2 + (y / l) * H * 0.42;
  for (let k = 0; k < 5 * RS; k++)
    for (let j = -k / 2; j <= k / 2; j++)
      px(cx + (x / l) * (5 * RS - k) - (y / l) * j, cy + (y / l) * (5 * RS - k) + (x / l) * j, col);
}
// the helm's readout: hull, speed and throttle, seekers and chaff, lock warnings
function flightHud(sp, dd) {
  const warn = SF.foes.some(e => !e.dead && e.lockOn > 0.2) || SF.seekers.some(s => !s.mine && s.tgt === SH);
  if (warn && Math.sin(TIME * 14) > 0 && Math.sin((TIME - FDT) * 14) <= 0) sfx("blip", 0.5);
  put(
    "hud",
    hpBar(shipHull(), SHIP.max, shipHull() < SHIP.max * 0.3, "HULL", "arm") +
      `<br><small>BREACHES ${SHIP_ST.spots.length} · SEEKERS ${SHIP_ST.seekers} · CHAFF ${SHIP_ST.chaff}${SH.jam > 0 ? " · <b>JAMMED</b>" : ""}${warn ? " · <b>LOCK WARNING</b>" : ""}</small>`,
    1,
  );
  put(
    "ammo",
    `<span>${sp.toFixed(0)}</span><small> m/s · THR ${Math.round(SH.thr * 100)}%<br>${SH.tgt && !SH.tgt.dead ? "TARGET " + Math.hypot(SH.tgt.x - SH.x, SH.tgt.y - SH.y, SH.tgt.z - SH.z).toFixed(0) + " m" + (SH.lock >= 1 ? " · LOCKED" : "") : "DOCK " + dd.toFixed(0) + " m"}</small>`,
    1,
  );
}
// a level's helm (its data's helm: { x, y, fight }): a thing to use that takes your runner out
on("built", () => {
  const h = LEVEL.helm;
  if (!h) return;
  CUR.things.push({ x: h.x, y: h.y, n: "Runner's helm", a: () => "take the runner out", f: startFlight });
});
on("reset", () => (SF.done = {}));
// your runner's breaches, seekers and chaff are saved (registered once the game has loaded: saving is a later file)
const offShipSave = on("built", () => {
  offShipSave();
  saveable(
    "ship",
    () => JSON.parse(JSON.stringify(SHIP_ST)),
    d => Object.assign(SHIP_ST, d),
  );
});

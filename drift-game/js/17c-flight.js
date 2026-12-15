// ===== flying your runner, and fighting other ships =====
// At the helm (a level's `helm`, or index.html#ship) you take your runner out from the station's dock.
// How it flies (ideas and numbers from drift-fp's flight, drift-fp/reference/flight/):
// - Thrust pulls your speed toward full along the nose; let go and you coast, but the momentum swings round with the
//   nose, so turns never skid. Brake (and slowly reverse) by pulling back. Side thrusters slide you sideways.
// - Turning eases in and out (keys and sticks set a wanted rate, the real rate follows it), and the sticks follow a
//   curve: fine near the middle, fast at the edge. The mouse turns you directly.
// - A dodge: a hard kick sideways and half a second where nothing hits you (rounds, not seekers), then a cooldown.
// - Locks, both ways, are the fight. You target the cutter nearest your nose; hold LT with it in your cone and a ring
//   closes. Unlocked the guns swing about 6 degrees onto its lead pip, half a lock 11, a full one 23, and lets a
//   seeker go. The cutter fights your lock: it breaks across your nose, goes cold, dodges and throws chaff. Cutters
//   lock you the same way: red arcs round the middle of the screen show each one and grow as its lock does. Unlocked,
//   their bolts go wide; locked, they come in tight, and the leader fires seekers. Turn out of their nose, dodge
//   (knocks their locks back), throw chaff (wipes them) or coast cold (engines quiet: locks build at half speed).
// - Cutters' bolts are slow and bright, so you can see them coming and dodge.
// You start with guns, thrust, boost and turning: locking on, quick boosts, seekers and chaff are Pilot perks (stats
// shipLock, shipDodge, shipSeekers, shipChaff; content/skills.js tree "pilot", 15j-pilot).
// Pad: RS turn · LS up thrust, down brake/reverse, sideways slide, click boost · RT guns · LT hold to lock · Y seeker ·
// LB / RB dodge left / right · X chaff · A next target · d-pad left/right roll · d-pad up view ·
// B use (dock, board, stand up). Keys: mouse turn · W/S thrust and brake · A/D slide (double-tap: dodge) · Q/E roll ·
// Shift boost · click guns · right mouse lock · F seeker · C chaff · Tab target · V view · E use.
// Fights are data (content/space/, addShipFight). Hits leave breaches (SHIP_ST.spots, saved) until they're fixed (17d).
const SHIP = {
  max: 400, // your runner's hull
  cruise: 34, // cells a second at full thrust
  boost: 53,
  reverse: 12,
  slide: 15, // side thrusters
  pull: [0.9, 1.6, 0.8], // how fast speed is pulled to what you want: thrust (and coasting), braking, reverse
  coast: 0.99, // coasting keeps this share of your forward speed, along the nose
  turn: [1.7, 1.5, 1.6], // yaw, pitch, roll: radians a second at full stick
  ease: 7, // how fast the turn rate follows the stick
  mouse: 0.0022, // radians a pixel
  dodge: [24, 0.35, 0.3], // a quick boost: the kick sideways, seconds nothing hits you, cooldown (it costs energy, 17i)
  slug: 170, // cannon rounds: cells a second
  slugLife: 1.6,
  fireCd: 0.085,
  slugDmg: 8,
  spread: 0.006,
  gimbal: [0.1, 0.2, 0.4], // how far (radians) the cannon's mount swings off the nose onto the lead pip: no lock, half, full
  autoCone: 0.45, // a cutter this close to your nose becomes the target by itself
  bolt: 80, // cutters' bolts: slow enough to see and dodge
  boltLife: 3.5,
  hitDmg: 12, // a cutter's bolt on your hull
  mercy: 0.25, // seconds after a bolt hits you when the next ones pass through: a pattern costs a hit, not all of it
  lockCone: 0.3, // radians off your nose a target must stay in while you lock it
  lockT: 1.8, // seconds of holding it there (longer on a ship running cold, shorter from behind it)
  lockRange: 220,
  lockLoss: 1.1, // how fast a lock slips once the target is out of the cone (a second's worth a second)
  enemyCone: 0.38, // a cutter locks you while you're this close to its nose
  enemyLockT: 1.8,
  wingMul: 0.6, // only one cutter at a time hunts you properly; the others lock this much slower
  enemyRange: 190,
  dodgeBreak: 0.45, // a dodge knocks this much off every lock on you
  coldMul: 0.5, // locks build this much slower on a ship coasting with its engines quiet
  seekers: 6,
  seekDmg: 70,
  salvoDmg: 28, // each light seeker of a salvo
  seekSpeed: 78,
  seekTurn: 2.3,
  chaff: 6,
  dock: [62, 16, 0.8], // just off the docking collar
  dockR: 30,
  r: 2.6, // a rough sphere round the runner, before the boxes are tried
};
const SHIP_FIGHTS = {}; // data: content/space/*.js
const SHIP_TYPES = {}; // enemy ship types: how each flies and what it fires (content/space/ship-types.js)
// add an enemy ship type (format at the top of content/space/ship-types.js)
function addShipType(d) {
  SHIP_TYPES[d.id] = d;
}
// a ship fight, as data: { id, name, delay, say, ships: [{ model, at: [x,y,z], hull, skill, seekers, chaff }] }
function addShipFight(d) {
  SHIP_FIGHTS[d.id] = d;
}
// your runner between flights: its breaches (where on the hull, in its own frame, and how much each took), seekers
// and chaff left. Saved, and kept through a reset of the deck
const SHIP_ST = { spots: [], seekers: SHIP.seekers, chaff: SHIP.chaff, ladder: 0 }; // ladder: ship fights won on the ladder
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
  fxClear();
  WRECKS = [];
  FLASH3 = [];
  if (!EVA_BOXES.length) buildStation();
  undockRunner(); // it's out here now, not in the dock (17d)
  let id = SF.try || (LEVEL.helm && LEVEL.helm.fight) || null; // SF.try: a fight picked to try it (index.html#ship=ID)
  SF.danger = 1;
  if (id === "ladder") id = ladderFight();
  SF.on = id && !SF.done[id] && SHIP_FIGHTS[id] ? SHIP_FIGHTS[id] : null;
  SF.startT = TIME + (SF.on ? SF.on.delay || 0 : 0);
  SF.came = false;
  MODE = "ship";
  setPrompt(null);
  $("stealth").style.display = "none";
  if ($("compass")) $("compass").style.display = "none"; // the deck's compass back on when you walk again (18f)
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
// the next fight on the ladder (content/space/ladder.js): the lowest tier not yet beaten; past the top, the top two
// tiers by turns, each time round with denser fire (SF.danger)
function ladderFight() {
  const L = Object.values(SHIP_FIGHTS)
      .filter(f => f.tier)
      .sort((a, b) => a.tier - b.tier),
    n = SHIP_ST.ladder || 0;
  if (n < L.length) return L[n].id;
  const over = n - L.length + 1;
  SF.danger = 1 + over * 0.25;
  const f = L[L.length - 1 - (over % 2)];
  delete SF.done[f.id]; // it comes again
  return f.id;
}
// the cutters come
function shipFightArrive() {
  SF.came = true;
  SF.foes = SF.on.ships.map(d0 => {
    const d = { ...SHIP_TYPES[d0.type || "cutter"], ...d0 }, // the ship's type, with this fight's changes over it
      M = SHIPS[d.model || "cutter"],
      to = norm3([SH.x - d.at[0], SH.y - d.at[1], SH.z - d.at[2]]),
      B = squareUp({ f: to, u: [0, 0, 1], r: [0, 0, 0] });
    return {
      M,
      type: d.type || "cutter",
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
      temper: d.temper || "steady", // its job in the wing (13o-temper: push, flank, hang)
      rank: d.rank ?? d.skill ?? 0.6,
      seekers: d.seekers || 0,
      salvo: d.salvo || 1, // seekers it lets go at once
      chaff: d.chaff ?? 2,
      guns: d.guns || [], // what it fires (17k)
      speedK: d.speed || 1, // times a cutter's speed and turn
      turnK: d.turn || 1,
      stagMax: d.stag || STRAIN.stag.cutter, // how much stagger fills it (17i)
      boom: d.boom || 1, // how big it breaks up (17g)
      danger: SF.danger || 1, // later fights: denser fire (17k)
      mode: "attack",
      modeT: 0,
      wait: d.after || 0, // seconds before it joins in
      board: d.board || null, // a level: crippled at zero hull instead of destroyed, so you can board it (17e)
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
// the pad at the helm: sticks kept for updFlight, buttons acted on here
function shipPad(mx, my, lx, ly) {
  PAD.ship = { mx, my, lx, ly };
  if (pressed(1) && promptCB) promptCB();
  if (pressed(0)) nextTarget();
  if (pressed(3)) fireSeeker();
  if (pressed(2)) dropChaff(SH, true);
  if (pressed(4)) dodgeShip(-1);
  if (pressed(5)) dodgeShip(1);
  if (pressed(10)) SH.boostOn = !SH.boostOn; // click the left stick: boost, like sprinting on foot
  if (pressed(12)) toggleShipView();
  rDown = PAD.lt > 0.35;
  padKey("KeyJ", PAD.rt > 0.45);
}
// chase view or cockpit
function toggleShipView() {
  SH.view = SH.view === "chase" ? "cockpit" : "chase";
  SF.cam = null;
}
// the stick curve: fine near the middle, fast at the edge
const stickCurve = v => Math.sign(v) * v * v * 0.65 + v * 0.35;
// do you have this Pilot perk's move (its stat above 0)? If not, a note on where it's learned
function hasPilot(key) {
  if (stat(key, 0) > 0) return true;
  toast("Not learned yet<br><small>Pilot tree, in the Skills screen</small>", 1);
  return false;
}
// a dodge: a hard kick sideways (side -1 left, 1 right) and a moment where nothing hits you
function dodgeShip(side) {
  if (MODE === "ship" && !hasPilot("shipDodge")) return;
  if (MODE !== "ship" || (SH.evCd || 0) > 0 || SF.dead > 0 || SH.stagT > 0 || !enSpend(STRAIN.dodge)) return;
  SH.evCd = SHIP.dodge[2];
  SH.evT = SHIP.dodge[1];
  SH.perfect = false;
  const r = SH.B.r;
  SH.vx += r[0] * side * SHIP.dodge[0];
  SH.vy += r[1] * side * SHIP.dodge[0];
  SH.vz += r[2] * side * SHIP.dodge[0];
  sparkAt(SH.x - r[0] * side * 2, SH.y - r[1] * side * 2, SH.z - r[2] * side * 2, 14, 29, 6, 0.3, [SH.vx, SH.vy, SH.vz]);
  sfx("dash");
  rumble(200, 0.6, 0.5);
  breakLocksOnYou(SHIP.dodgeBreak);
}
const KEYS_ONCE = {};
// a key pressed this frame (not held from the last)
function keyOnce(k) {
  const was = KEYS_ONCE[k];
  KEYS_ONCE[k] = !!keys[k];
  return keys[k] && !was;
}
// a double tap of A or D: a dodge that way
const SHIP_TAPS = {};
function tapDodge(code, side) {
  if (!keyOnce(code)) return;
  if (TIME - (SHIP_TAPS[code] || -9) < 0.26) dodgeShip(side);
  SHIP_TAPS[code] = TIME;
}
// steer, thrust and coast, guns, lock, seekers; the cutters; rounds; the dock
function updFlight(dt) {
  if (SF.dead > 0) return flightDeadTick(dt);
  if (DKS.on) return dockTick(dt); // the autopilot is docking (17m)
  const pd = PAD.ship || { mx: 0, my: 0, lx: 0, ly: 0 },
    B = SH.B;
  emit("shiptick", { dt });
  if (keyOnce("Tab")) nextTarget();
  if (keyOnce("KeyF")) fireSeeker();
  if (keyOnce("KeyC")) dropChaff(SH, true);
  if (keyOnce("KeyV")) toggleShipView();
  tapDodge("KeyA", -1);
  tapDodge("KeyD", 1);
  // turning: sticks and arrow keys set a wanted rate and the real one eases to it; the mouse turns you directly
  const ek = Math.min(1, dt * SHIP.ease),
    wy = stickCurve(pd.lx) + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 0.8,
    wp = -stickCurve(pd.ly) + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 0.8,
    wr = (keys.KeyE && !promptCB ? 1 : 0) - (keys.KeyQ ? 1 : 0) + (PAD.b[15] ? 1 : 0) - (PAD.b[14] ? 1 : 0);
  const slack = SH.stagT > 0 ? 0.3 : 1; // staggered: the controls go slack (17i)
  SH.wy = (SH.wy || 0) + (clamp(wy, -1, 1) * SHIP.turn[0] * slack - (SH.wy || 0)) * ek;
  SH.wp = (SH.wp || 0) + (clamp(wp, -1, 1) * SHIP.turn[1] * slack - (SH.wp || 0)) * ek;
  SH.wr = (SH.wr || 0) + (clamp(wr, -1, 1) * SHIP.turn[2] * slack - (SH.wr || 0)) * ek;
  const yt = youTime(), // in a Counter slow you turn at nearly full speed (15j)
    yaw = SH.wy * dt * yt + mdx * SHIP.mouse,
    pitch = SH.wp * dt * yt - mdy * SHIP.mouse;
  SH.yr = clamp(yaw / Math.max(dt, 0.001), -3, 3); // how hard you're turning, for the bank
  SH.bank = (SH.bank || 0) + (-SH.yr * 0.32 - (SH.bank || 0)) * Math.min(1, dt * 5);
  B.f = rot3(B.f, B.u, yaw);
  B.f = rot3(B.f, B.r, -pitch);
  B.u = rot3(B.u, B.r, -pitch);
  B.u = rot3(B.u, B.f, -SH.wr * dt);
  squareUp(B);
  // thrust: W or the left stick up pulls you to full speed; S or down brakes to a stop (pressed again: backs off slowly); nothing held and
  // you coast, your momentum swinging round with the nose. A/D or the stick sideways slide you
  let thr = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  if (Math.abs(pd.my) > 0.12) thr = clamp(-pd.my, -1, 1);
  // a brake started while moving forward holds you at a stop; let go and press again to back off
  if (thr >= 0) SH.braking = false;
  else if (SH.thr >= 0) SH.braking = SH.vx * B.f[0] + SH.vy * B.f[1] + SH.vz * B.f[2] > 2;
  if (SH.stagT > 0) thr = 0; // staggered: the engines stutter (17i)
  if (SH.boostOn && (thr <= 0 || SH.en <= 0)) SH.boostOn = false; // a pad boost ends when you let go of the stick or run dry
  const boost = enTick(dt, (keys.ShiftLeft || SH.boostOn) && thr >= 0), // boosting burns energy (17i)
    hurt = shipHull() / SHIP.max,
    top = (boost ? SHIP.boost : SHIP.cruise) * (hurt < 0.5 ? 0.55 + hurt * 0.9 : 1),
    fwd = SH.vx * B.f[0] + SH.vy * B.f[1] + SH.vz * B.f[2],
    want = boost ? top : thr > 0 ? top * thr : thr < 0 ? (SH.braking ? 0 : -SHIP.reverse * -thr) : fwd * SHIP.coast,
    side = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(pd.mx) > 0.2 ? pd.mx : 0), -1, 1) * SHIP.slide,
    k = Math.min(1, dt * (thr < 0 ? (fwd > 5 ? SHIP.pull[1] : SHIP.pull[2]) : SHIP.pull[0]) * (boost ? 1.4 : 1));
  SH.thr = thr;
  SH.boost = boost;
  SH.cold = thr <= 0 && !boost; // coasting with the engines quiet: locks on you build slower
  SH.vx += (B.f[0] * want + B.r[0] * side - SH.vx) * k;
  SH.vy += (B.f[1] * want + B.r[1] * side - SH.vy) * k;
  SH.vz += (B.f[2] * want + B.r[2] * side - SH.vz) * k;
  SH.x += SH.vx * dt;
  SH.y += SH.vy * dt;
  SH.z += SH.vz * dt;
  SH.evCd = Math.max(0, (SH.evCd || 0) - dt);
  SH.evT = Math.max(0, (SH.evT || 0) - dt);
  engineTrail(dt);
  shipBumpStation();
  shipBumpField(); // the rocks and the wreck (17h)
  if (boost && Math.random() < dt * 10) sfx("thrust", 0.25);
  // fights, guns, lock
  if (SF.on && !SF.came && TIME >= SF.startT) shipFightArrive();
  shipGuns(dt, hurt);
  lockTick(dt);
  stagTick(SH, dt);
  for (const e of SF.foes) {
    if (!e.dead) stagTick(e, dt); // (17i)
    if (e.hulk) hulkTick(e, dt);
    else if (!e.dead && (e.wait -= dt) <= 0) {
      cutterTick(e, dt);
      const fwd = e.vx * e.B.f[0] + e.vy * e.B.f[1] + e.vz * e.B.f[2];
      shipPlume(e, e.M, [e.x, e.y, e.z], e.B, [e.vx, e.vy, e.vz], clamp(fwd / HUNT.run, 0.2, 0.9), dt); // its exhaust (17a)
    }
  }
  seekerTick(dt);
  seekersVsField();
  wreckTick(dt);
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
    if (SF.on.tier) SHIP_ST.ladder = (SHIP_ST.ladder || 0) + 1; // one rung up (ladderFight)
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
  else if (dd < SHIP.dockR && sp < 14 && !fight)
    setPrompt("Dock", () => dockStart("station", null, endFlight), padOn() ? "B" : "E");
  else if (standPrompt(sp, padOn() ? "B" : "E")); // slow, out in the open: walk your deck (17f)
  else setPrompt(null);
  flightHud(sp, dd);
}
// the runner's exhaust (17a shipPlume): full burn on boost, by the throttle while you thrust, a low idle while you coast
function engineTrail(dt) {
  const pow = SH.boost ? 1 : SH.thr > 0 ? 0.25 + SH.thr * 0.45 : 0.04;
  shipPlume(SH, SHIPS.runner, [SH.x, SH.y, SH.z], bankedBasis(), [SH.vx, SH.vy, SH.vz], pow, dt);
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
  SH.cd -= dt * youTime();
  SH.jam = Math.max(0, (SH.jam || 0) - dt);
  const trig = (mouseDown && document.pointerLockElement) || keys.KeyJ;
  if (!trig || SH.cd > 0 || SH.jam > 0) return;
  if (hurt < 0.3 && Math.random() < 0.04) {
    SH.jam = 0.8;
    sfx("empty");
    toast("Guns jammed", 0.8);
    return;
  }
  SH.cd = SHIP.fireCd * stat("shipFireCd", 1);
  SH.side = -(SH.side || 1);
  const B = SH.B,
    m = toWorld([SH.x, SH.y, SH.z], bankedBasis(), [1.85, SH.side * 1.075, -0.165]), // the barrel's tip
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
  muzzleFlash(m, d, [SH.vx, SH.vy, SH.vz]); // (17g)
  sfx("gunH", 0.18);
  rumble(40, 0.15, 0.3);
}
// the gimballed mount: with the target's lead pip close to your nose, the guns swing onto it; further the more locked
function gimbalAim(m) {
  const e = SH.tgt;
  if (!e || e.dead) return null;
  const d = Math.hypot(e.x - m[0], e.y - m[1], e.z - m[2]),
    t = d / SHIP.slug,
    a = norm3([e.x + (e.vx - SH.vx) * t - m[0], e.y + (e.vy - SH.vy) * t - m[1], e.z + (e.vz - SH.vz) * t - m[2]]);
  return dot3(a, SH.B.f) > Math.cos(SHIP.gimbal[SH.lock >= 1 ? 2 : SH.lock >= 0.5 ? 1 : 0]) ? a : null;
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
  dmg *= stagMul(e); // worse while it's staggered (17i)
  e.hull -= dmg;
  if (e.hull > 0) stagHit(e, dmg * STRAIN.build[0] * stat("shipStag", 1));
  e.flash = 0.06;
  hitFlash(at, [e.vx, e.vy, e.vz], dmg > 20);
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
    breakUp(e, e.boom || 1); // in pieces (17g), as big as its type says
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
// how far off a ship's nose (basis B, at p) a point q is, and how far away
function offNose(p, B, q) {
  const to = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    d = Math.hypot(...to) || 1;
  return { off: Math.acos(clamp(dot3(B.f, [to[0] / d, to[1] / d, to[2] / d]), -1, 1)), d };
}
// how fast a lock builds on a ship: slower while it coasts with its engines quiet, faster from behind it
function lockRate(target, tB, from) {
  const cold = (target.cold ? SHIP.coldMul : 1) * (target.stagT > 0 ? 3 : 1), // a staggered ship locks fast
    behind = dot3(tB.f, norm3([target.x - from[0], target.y - from[1], target.z - from[2]])) > 0.5 ? 1.3 : 1;
  return cold * behind;
}
// your lock: the target is the cutter nearest your nose (it changes by itself once yours drifts far off, or RB / Tab
// picks one). Hold LT (right mouse) with it in the cone and in sight: the ring closes. The guns always swing a
// little onto the lead pip, further at half a lock, far at a full one, which also lets a seeker go. It slips fast once the target
// leaves the cone, and the cutter fights it (cutterTick): it turns out of your nose, dodges and throws chaff
function lockTick(dt) {
  autoTarget(dt);
  const t = SH.tgt;
  if (!t || t.dead || !stat("shipLock", 0)) return void (SH.lock = 0); // no lock until you learn it (Pilot tree)
  const me = [SH.x, SH.y, SH.z],
    { off, d } = offNose(me, SH.B, [t.x, t.y, t.z]),
    inCone = off < SHIP.lockCone && d < SHIP.lockRange && clearLine(me, [t.x, t.y, t.z]),
    was = SH.lock;
  if (rDown && inCone) SH.lock = Math.min(1, SH.lock + (dt / SHIP.lockT) * lockRate(t, t.B, me));
  else SH.lock = Math.max(0, SH.lock - dt * (inCone ? 0.25 : SHIP.lockLoss));
  if (SH.lock >= 1 && was < 1) {
    sfx("blip", 0.9);
    toast("LOCKED", 0.6);
  } else if (rDown && inCone && ((SH.lock * 6) | 0) !== ((was * 6) | 0)) sfx("blip", 0.25);
  if (was >= 0.6 && SH.lock < 0.6 && !inCone) toast("Lock slipping", 0.6);
}
// the target picks itself: if you have none, or yours has been far off your nose a while, the nearest to your nose
function autoTarget(dt) {
  const t = SH.tgt,
    me = [SH.x, SH.y, SH.z];
  const far = !t || t.dead || t.wait > 0 || offNose(me, SH.B, [t.x, t.y, t.z]).off > 0.8;
  SH.farT = far ? (SH.farT || 0) + dt : 0;
  if (t && !t.dead && SH.farT < 1.2) return;
  let best = null,
    bo = SHIP.autoCone;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0) continue;
    const o = offNose(me, SH.B, [e.x, e.y, e.z]);
    if (o.off < bo && o.d < SHIP.lockRange * 1.5) [best, bo] = [e, o.off];
  }
  if (best && best !== t) {
    SH.tgt = best;
    SH.lock = 0;
  } else if (!t || t.dead) SH.tgt = SF.foes.find(e => !e.dead && e.wait <= 0) || null;
}
// a cutter's lock on you (the one furthest along hunts; the rest build slowly): builds while you're in its nose cone, in range and in sight (slower while you coast cold,
// faster from behind you), slips once you get out. Your dodge knocks it back, your chaff wipes it
function enemyLockTick(e, dt) {
  const me = [SH.x, SH.y, SH.z],
    { off, d } = offNose([e.x, e.y, e.z], e.B, me),
    inCone = off < SHIP.enemyCone && d < SHIP.enemyRange && clearLine([e.x, e.y, e.z], me),
    was = e.lockOn,
    hunter = SF.foes.reduce((h, f) => (!f.dead && f.wait <= 0 && (!h || f.lockOn > h.lockOn) ? f : h), null),
    wing = e === hunter ? 1 : SHIP.wingMul;
  if (inCone)
    e.lockOn = Math.min(
      1,
      e.lockOn +
        (dt / SHIP.enemyLockT) * lockRate(SH, SH.B, [e.x, e.y, e.z]) * (0.7 + e.skill * 0.5) * wing * stat("lockedOnRate", 1),
    );
  else e.lockOn = Math.max(0, e.lockOn - dt * 0.8);
  if (e.lockOn >= 1 && was < 1) {
    toast(
      "<b>LOCKED BY A CUTTER</b><br><small>Turn out of its nose · " +
        (stat("shipDodge", 0) ? (padOn() ? "LB/RB quick boost · " : "double-tap A/D · ") : "") +
        (stat("shipChaff", 0) ? (padOn() ? "X chaff · " : "C chaff · ") : "") +
        "coast cold</small>",
      1.6,
    );
    sfx("alert", 0.6);
  }
}
// knock every lock on you back (a dodge) or wipe them (chaff)
function breakLocksOnYou(by) {
  for (const e of SF.foes) if (!e.dead) e.lockOn = Math.max(0, e.lockOn - by);
}
// LB / Q: a seeker at the locked target
function fireSeeker() {
  if (MODE !== "ship" || SF.dead > 0 || !hasPilot("shipSeekers")) return;
  if (SH.lock < 1 || !SH.tgt)
    return void toast("No lock" + (SH.tgt ? "<br><small>Hold LT with the target in your sights</small>" : ""), 1);
  if (SHIP_ST.seekers <= 0) return void toast("No seekers left", 1);
  SHIP_ST.seekers--;
  const m = toWorld([SH.x, SH.y, SH.z], SH.B, [0.5, 0, -0.6]);
  SF.seekers.push(newSeeker(m, SH, SH.tgt, true));
  sfx("dash", 0.7);
}
// a seeker's motor, for its exhaust (17a shipPlume): yours burn amber, theirs red
const SEEKER_M = [true, false].map(mine => ({ glow: mine ? [255, 200, 120] : [255, 90, 70], eng: [[-0.4, 0, 0]], plume: 0.4 }));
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
    shipPlume(s, SEEKER_M[s.mine ? 0 : 1], [s.x, s.y, s.z], s.B, [s.vx, s.vy, s.vz], 0.5, dt); // its motor (17a)
    if (!t) continue;
    if (Math.hypot(t.x - s.x, t.y - s.y, t.z - s.z) < 2.5) {
      s.l = 0;
      if (t.l != null) {
        sparkAt(s.x, s.y, s.z, 20, 19, 6, 0.6); // it chased the scrap
        t.l = 0;
      } else if (t === SH) shipHit(null, s.dmg || SHIP.seekDmg, true);
      else hurtCutter(t, s.dmg || SHIP.seekDmg, [s.x, s.y, s.z]);
      shipBoom(s.x, s.y, s.z, [0, 0, 0], 0.4);
    }
  }
  SF.seekers = SF.seekers.filter(s => s.l > 0);
}
// scrap thrown out behind a ship; a seeker after that ship that sees it may chase it instead
function dropChaff(ship, mine) {
  if (MODE !== "ship" || SF.dead > 0) return;
  if (mine) {
    if (!hasPilot("shipChaff")) return;
    if (SHIP_ST.chaff <= 0) return void toast("No chaff left", 1);
    SHIP_ST.chaff--;
    sfx("clatter", 0.6);
    breakLocksOnYou(1);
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

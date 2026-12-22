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
  slide: [27, 7], // side thrusters: cells a second, and how fast they get her there (and stop her): weaving has to be sharp
  pull: [0.9, 1.6, 0.8], // how fast speed is pulled to what you want: thrust (and coasting), braking, reverse
  coast: 0.99, // coasting keeps this share of your forward speed, along the nose
  turn: [1.7, 1.5, 1.6], // yaw, pitch, roll: radians a second at full stick
  pullBy: 0.28, // an engine torn off: she pulls to that side under thrust (radians a second)
  ease: 7, // how fast the turn rate follows the stick
  cam: [7, 5, 8], // the chase camera's follow speeds a second: nose, up, place (it was 4, 3, 9 with a lag that made aiming hard)
  inView: 0.24, // the chase view never lets her get further than this (radians) off its middle, however hard you turn: you dodge by seeing her
  shake: 0.2, // how far (cells) a hit's shake moves the view, per point of shake
  mouseEase: 26, // the mouse's turn is spread over a few frames at this rate a second, so a jerky mouse turns smoothly
  mouse: 0.0022, // radians a pixel
  dodgeCd: 0.12, // seconds after a roll before the next (the roll: 17t DUEL.roll; its energy: 17i)
  slug: 170, // cannon rounds: cells a second
  slugLife: 1.6,
  fireCd: 0.085,
  slugDmg: 8,
  spread: 0.006,
  gimbal: [0.1, 0.2, 0.4], // how far (radians) the cannon's mount swings off the nose onto the lead pip: no lock, half, full
  autoCone: 0.45, // a cutter this close to your nose becomes the target by itself
  bolt: 58, // cutters' bolts: slow enough to see and weave through
  boltLife: 4,
  hitDmg: 12, // a cutter's bolt, before it is counted in plates (shipHit): one plate, from `heavyAt` two
  heavyAt: 40,
  plates: 8, // what your hull holds, in hits: every hit takes a plate, however hard (a fight may set its own `plates`)
  core: 1.1, // a bolt hits only this close to her middle (the small bright mark in the chase view): the rest of her is a near miss
  graze: 3, // ...and one that passes this close grazes you (17i: energy back, and enough of them mend a plate)
  mercy: 1, // seconds after a hit when the next bolts pass through, her mark blinking: a pattern costs a plate, not all of them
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
  kill: { shake: 0.3, kick: 0.5, slow: [0.13, 0.33] }, // what a kill does to the view and the clock: shake, kick, slow-down (seconds, share of speed)
  hurt: { lurch: 1.1, mark: 0.9, klaxon: [0.3, 1.5], smoke: 14 }, // a hit on you: how far the view lurches, how long the side mark shows; under 30% hull: the klaxon's gap, smoke a second
  r: 2.6, // a rough sphere round the runner, before the boxes are tried
};
const SHIP_FIGHTS = {}; // data: content/space/*.js
const SHIP_TYPES = {}; // enemy ship types: how each flies and what it fires (content/space/ship-types.js)
// add an enemy ship type (format at the top of content/space/ship-types.js)
function addShipType(d) {
  SHIP_TYPES[d.id] = d;
}
// a ship fight, as data: { id, name, delay, say, ships: [{ model, at: [x,y,z], hull, skill, seekers, chaff }] }; a story's may have more:
// lane (17n), big (17s: a ship too big to fight; a cutter with `from` starts at that place on it, `pass` -1 or 1: goes past you first),
// hull, plates, mercy, and shed: [[share of the hull left, part]]: what the hits tear off your runner (shipShed, 17g)
function addShipFight(d) {
  SHIP_FIGHTS[d.id] = d;
}
// your runner between flights: its breaches (where on the hull, in its own frame, and how much each took), the parts torn off
// it (names of SHIPS.runner.spots: a fight's `shed`), seekers and chaff left. Saved, and kept through a reset of the deck
const SHIP_ST = { spots: [], gone: [], seekers: SHIP.seekers, chaff: SHIP.chaff, ladder: 0 }; // ladder: ship fights won on the ladder
// the hull a fight gives you: SHIP.max, or the fight's own `hull` (the ambush's runner is a wreck waiting to happen)
const shipMax = () => (SF.on && SF.on.hull) || SHIP.max;
// how many hits your hull holds in this fight, and how much hull one plate is
const shipPlates = () => (SF.on && SF.on.plates) || SHIP.plates;
const plateHull = () => shipMax() / shipPlates();
// the plates you have left (a part-mended one counts)
const platesLeft = () => Math.ceil(shipHull() / plateHull() - 0.01);
const shipHull = () => Math.max(0, shipMax() - SHIP_ST.spots.reduce((n, s) => n + s.dmg, 0));
// the runner in flight, the ships against it, and what flies between them
const SH = {
  noted: {},
  hurts: [],
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  B: basis3(0, 0),
  thr: 0,
  cd: 0,
  lock: 0,
  tgt: null,
  view: "chase",
};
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
  SH.turnX = SH.turnY = 0; // no mouse turn left over
  SH.lock = 0;
  SH.tgt = null;
  SH.cd = SH.patchT = SH.evT = SH.evCd = SH.mercyT = SH.grazes = 0; // no dodge, mercy or grazes left over
  SH.roll = null;
  SH.noted = {}; // which "not learned yet" notes you have had this flight
  SH.hurts = []; // marks of where hits came from (flightMarks)
  SF.foes = [];
  SF.seekers = [];
  SF.chaff = [];
  SF.booms = [];
  SF.dead = 0;
  SF.cam = SF.camK = null;
  SLUGS = [];
  fxClear();
  WRECKS = [];
  FLASH3 = [];
  snareOff();
  BIG.on = null;
  tornEngines();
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
      (shipHull() < shipMax() ? "<br><small>Hull " + hullPct(shipHull()) + "</small>" : ""),
    3,
  );
}
const hullPct = h => Math.round((h / shipMax()) * 100) + "%";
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
  SH.patches = patchesMax();
  SH.focus = true; // (17t; the right stick's click or X lets go)
  if (bigDue() && !BIG.on) bigLie([SH.x, SH.y, SH.z]);
  SF.foes = SF.on.ships.map(d0 => {
    const d = { ...SHIP_TYPES[d0.type || "cutter"], ...d0 }; // the ship's type, with this fight's changes over it
    if (d.from) d.at = bigAt(d.from); // it comes off the big ship out there (17s bigLaunch)
    const M = SHIPS[d.model || "cutter"],
      to = norm3([SH.x - d.at[0], SH.y - d.at[1], SH.z - d.at[2]]),
      B = squareUp({ f: to, u: [0, 0, 1], r: [0, 0, 0] });
    return {
      M,
      name: d.n || "Cutter",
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
      stagMax: d.stag || STRAIN.stag, // how much stagger fills it (17i)
      boom: d.boom || 1, // how big it breaks up (17g)
      danger: SF.danger || 1, // later fights: denser fire (17k)
      mode: "attack",
      modeT: 0,
      wait: d.after || 0, // seconds before it joins in
      from: d.after ? d.from : null,
      pass: d.pass ? { side: d.pass } : null, // it comes past you first (17s passTick)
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
  if (SF.on.say)
    toast(
      SF.on.say +
        (SH.noted.duel
          ? ""
          : "<br><small>" +
            (padOn()
              ? "LB / RB / A roll · right stick click: focus · d-pad down: patch"
              : "Space or double-tap A / D roll · X focus · R patch") +
            "</small>"),
      4,
    );
  SH.noted.duel = true;
  sfx("alert", 0.7);
}

// ---- one frame of flight ----
// the pad at the helm: sticks kept for updFlight, buttons acted on here
function shipPad(mx, my, lx, ly) {
  PAD.ship = { mx, my, lx, ly };
  if (pressed(1) && promptCB) promptCB();
  if (pressed(0)) rollHands();
  if (pressed(11)) toggleFocus(); // click the right stick
  if (pressed(13)) patchStart();
  if (shipFight() && (pressed(14) || pressed(15))) nextTarget();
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
  if (BRG.on) return ((BRG.picked = true), bridgeSlide(SH.view !== "chase"));
  SH.view = SH.view === "chase" ? "cockpit" : "chase";
  SF.cam = null;
}
// the stick curve: fine near the middle, fast at the edge
const stickCurve = v => Math.sign(v) * v * v * 0.65 + v * 0.35;
// do you have this Pilot perk's move (its stat above 0)? If not, a note on where it's learned
function hasPilot(key) {
  if (stat(key, 0) > 0) return true;
  if (SH.noted[key])
    sfx("blip", 0.08); // told once a flight; after that a soft click
  else {
    SH.noted[key] = true;
    toast("Not learned yet<br><small>Pilot tree, in the Skills screen</small>", 1);
  }
  return false;
}
// is anyone out there fighting you
const shipFight = () => SF.foes.some(e => !e.dead && !(e.wait > 0));
// a roll (side -1 left, 1 right; up 1, down -1): a quick hop that way, and nothing hits you for most of it (17t). It costs energy;
// Quick boost (Pilot tree) makes it cheaper and safe for longer
function dodgeShip(side, up = 0) {
  if (MODE !== "ship" || SH.roll || (SH.evCd || 0) > 0 || SF.dead > 0) return;
  const k = stat("shipDodge", 0) > 0 ? 1 : 0,
    R = DUEL.roll;
  if (!enSpend(STRAIN.dodge * R.cost[k])) return;
  rollStart(side, up);
  SH.evCd = R.time + SHIP.dodgeCd;
  SH.evT = R.safe[k];
  SH.perfect = false;
  const d = [0, 1, 2].map(i => SH.B.r[i] * SH.roll.side + SH.B.u[i] * SH.roll.up);
  sparkAt(SH.x - d[0] * 2, SH.y - d[1] * 2, SH.z - d[2] * 2, 14, 29, 6, 0.3, [SH.vx, SH.vy, SH.vz]);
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
// your hands on the stick: sticks and arrow keys set a wanted turn rate and the real one eases to it (slack: how much of it she
// still answers to), the mouse turns you directly (mouse: how much of that). An engine torn off pulls her nose to its side
function steerShip(dt, slack, mouse) {
  const pd = PAD.ship || { lx: 0, ly: 0 },
    B = SH.B,
    ek = Math.min(1, dt * SHIP.ease),
    wy = stickCurve(pd.lx) + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 0.8,
    wp = -stickCurve(pd.ly) + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 0.8,
    wr = (keys.KeyE && !promptCB ? 1 : 0) - (keys.KeyQ ? 1 : 0) + (shipFight() ? 0 : (PAD.b[15] ? 1 : 0) - (PAD.b[14] ? 1 : 0)); // (in a fight the d-pad picks targets)
  SH.wy = (SH.wy || 0) + (clamp(wy, -1, 1) * SHIP.turn[0] * slack - (SH.wy || 0)) * ek;
  SH.wp = (SH.wp || 0) + (clamp(wp, -1, 1) * SHIP.turn[1] * slack - (SH.wp || 0)) * ek;
  SH.wr = (SH.wr || 0) + (clamp(wr, -1, 1) * SHIP.turn[2] * slack - (SH.wr || 0)) * ek;
  const yt = youTime(), // in a Counter slow you turn at nearly full speed (15j)
    [mx, my] = mouseTurn(SH, dt, SHIP.mouseEase, SHIP.mouse), // (17-eva)
    [fy, fp, fr] = focusSteer(dt, Math.abs(wy) + Math.abs(wp) + Math.abs(wr) > 0.05 || Math.abs(mx) + Math.abs(my) > 0.0004), // (17t)
    yaw = fy + SH.wy * dt * yt + mx * mouse + (SH.pull && SH.thr > 0 ? SH.pull * SHIP.pullBy * dt : 0),
    pitch = fp + SH.wp * dt * yt - my * mouse;
  SH.yr = clamp(yaw / Math.max(dt, 0.001), -3, 3); // how hard you're turning, for the bank
  SH.bank = (SH.bank || 0) + (-SH.yr * 0.32 - (SH.bank || 0)) * Math.min(1, dt * 5);
  B.f = rot3(B.f, B.u, yaw);
  B.f = rot3(B.f, B.r, -pitch);
  B.u = rot3(B.u, B.r, -pitch);
  B.u = rot3(B.u, B.f, -SH.wr * dt - fr);
  squareUp(B);
}
// steer, thrust and coast, guns, lock, seekers; the cutters; rounds; the dock
function updFlight(dt) {
  bridgeTick(dt); // at the helm of a ship you walk: the seat, your head, the deck round you (17p)
  if (SF.dead > 0) return flightDeadTick(dt);
  if (SF.snare) return snareTick(dt); // the loss: caught, and hauled in (17o)
  if (DKS.on) return dockTick(dt); // the autopilot is docking (17m)
  if (berthTick(dt)) return; // held in a berth (17q)
  if (burnTick(dt)) return burnFrame(dt); // the long burn (17n): she keeps to the lane, your head is free
  const pd = PAD.ship || { mx: 0, my: 0, lx: 0, ly: 0 },
    B = SH.B;
  emit("shiptick", { dt });
  if (keyOnce("Tab")) nextTarget();
  if (keyOnce("KeyF")) fireSeeker();
  if (keyOnce("KeyC")) dropChaff(SH, true);
  if (keyOnce("KeyV")) toggleShipView();
  if (keyOnce("Space")) rollHands();
  if (keyOnce("KeyX")) toggleFocus();
  if (keyOnce("KeyR")) patchStart();
  patchKitTick(dt);
  tapDodge("KeyA", -1);
  tapDodge("KeyD", 1);
  const lim = SF.limit; // a berth's speed limit (17q): { top, turn }
  steerShip(dt, lim ? lim.turn : 1, lim ? lim.turn : 1);
  // thrust: W or the left stick up pulls you to full speed; S or down brakes to a stop (pressed again: backs off slowly); nothing held and
  // you coast, your momentum swinging round with the nose. A/D or the stick sideways slide you
  let thr = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  if (Math.abs(pd.my) > 0.12) thr = clamp(-pd.my, -1, 1);
  // a brake started while moving forward holds you at a stop; let go and press again to back off
  if (thr >= 0) SH.braking = false;
  else if (SH.thr >= 0) SH.braking = SH.vx * B.f[0] + SH.vy * B.f[1] + SH.vz * B.f[2] > 2;
  if (SH.boostOn && (thr <= 0 || SH.en <= 0)) SH.boostOn = false; // a pad boost ends when you let go of the stick or run dry
  const boost = enTick(dt, (keys.ShiftLeft || SH.boostOn) && thr >= 0 && !lim && !(SH.patchT > 0)), // boosting burns energy (17i)
    hurt = shipHull() / shipMax(),
    top = lim ? lim.top : boost ? SHIP.boost : SHIP.cruise * (SH.patchT > 0 ? DUEL.patch.slow : 1), // (hits never slow her: she always answers you)
    fwd = SH.vx * B.f[0] + SH.vy * B.f[1] + SH.vz * B.f[2],
    want = boost ? top : thr > 0 ? top * thr : thr < 0 ? (SH.braking ? 0 : -SHIP.reverse * -thr) : fwd * SHIP.coast,
    side = clamp((keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(pd.mx) > 0.2 ? pd.mx : 0), -1, 1) * SHIP.slide[0],
    k = Math.min(1, dt * (thr < 0 ? (fwd > 5 ? SHIP.pull[1] : SHIP.pull[2]) : SHIP.pull[0]) * (boost ? 1.4 : 1));
  SH.thr = thr;
  SH.boost = boost;
  SH.cold = thr <= 0 && !boost; // coasting with the engines quiet: locks on you build slower
  // sideways and up she answers much faster than along her nose, and a roll (17t) faster still
  const roll = rollStep(dt),
    ease = 1 - Math.exp(-dt * (roll ? DUEL.roll.pull : SHIP.slide[1])),
    across = SH.vx * B.r[0] + SH.vy * B.r[1] + SH.vz * B.r[2],
    lift = SH.vx * B.u[0] + SH.vy * B.u[1] + SH.vz * B.u[2],
    push = ((roll ? roll[0] : side) - across) * ease,
    pull = ((roll ? roll[1] : 0) - lift) * ease,
    ahead = (want - fwd) * k;
  SH.vx += B.f[0] * ahead + B.r[0] * push + B.u[0] * pull;
  SH.vy += B.f[1] * ahead + B.r[1] * push + B.u[1] * pull;
  SH.vz += B.f[2] * ahead + B.r[2] * push + B.u[2] * pull;
  moveSolid(dt); // (17r)
  SH.evCd = Math.max(0, (SH.evCd || 0) - dt);
  SH.evT = Math.max(0, (SH.evT || 0) - dt);
  engineTrail(dt);
  if (boost && Math.random() < dt * 10) sfx("thrust", 0.25);
  // fights, guns, lock
  if (SF.on && !SF.came && TIME >= SF.startT) shipFightArrive();
  shipGuns(dt, hurt);
  lockTick(dt);
  for (const e of SF.foes) {
    if (!e.dead) stagTick(e, dt); // (17i)
    if (e.hulk) (hulkTick(e, dt), foeSolid(e, dt));
    else if (!e.dead && (e.wait -= dt) <= 0) {
      if (e.from) bigLaunch(e);
      if (!passTick(e, dt)) cutterTick(e, dt); // (some come past you first, 17s)
      foeSolid(e, dt); // (17r)
      trailTick(e, dt);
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
  hurtWarn(dt);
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
  else if (dd < SHIP.dockR && sp < 14 && !fight && !bigDue())
    setPrompt("Dock", () => dockStart("station", null, endFlight), padOn() ? "B" : "E");
  else if (burnPrompt(padOn() ? "B" : "E")); // out in the lane: light the long burn (17n)
  else if (standPrompt(sp, padOn() ? "B" : "E")); // slow, out in the open: walk your deck (17f)
  else setPrompt(null);
  flightHud(sp, dd);
  bossHud();
}
// the runner's exhaust (17a shipPlume): full burn on boost, by the throttle while you thrust, a low idle while you coast
// what goes on round you in the long burn: the ambush's clock, the view keys, getting up, what flies past, the readouts
function burnFrame(dt) {
  emit("shiptick", { dt });
  if (keyOnce("KeyV")) toggleShipView();
  updSlugs(dt);
  if (BRG.on) setPrompt("Stand up", bridgeStand, padOn() ? "B" : "E");
  else setPrompt(null);
  flightHud(LANE.v, 0);
}
function engineTrail(dt) {
  const pow = SH.boost ? 1 : SH.thr > 0 ? 0.25 + SH.thr * 0.45 : 0.04;
  shipPlume(SH, SHIPS.runner, [SH.x, SH.y, SH.z], bankedBasis(), [SH.vx, SH.vy, SH.vz], pow, dt);
}
// the cannon: a stream of rounds from both wing roots; a badly hurt runner's guns jam now and then
function shipGuns(dt, hurt) {
  SH.cd -= dt * youTime();
  SH.jam = Math.max(0, (SH.jam || 0) - dt);
  const trig = (mouseDown && document.pointerLockElement) || keys.KeyJ;
  if (!trig || SH.cd > 0 || SH.jam > 0 || SH.patchT > 0) return; // (your hands are on the patch, 17t)
  if (hurt < 0.3 && Math.random() < 0.04) {
    SH.jam = 0.8;
    sfx("empty");
    toast("Guns jammed", 0.8);
    return;
  }
  const torn = SHIP_ST.gone.includes("gunR") ? 1 : SHIP_ST.gone.includes("gunL") ? -1 : 0; // one of them shot off: the other has to do
  SH.cd = SHIP.fireCd * stat("shipFireCd", 1) * (torn ? 1.7 : 1);
  SH.side = torn || -(SH.side || 1);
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
  if (e.hull > 0) stagHit(e, dmg * STRAIN.build * stat("shipStag", 1));
  e.flash = 0.06;
  hitFlash(at, [e.vx, e.vy, e.vz], dmg > 20);
  P.hm = e.hull <= 0 ? 0.3 : 0.18;
  P.hmk = e.hull <= 0;
  if (e.hull > 0) {
    sfx("hitb", 0.35);
    sfx("hit", 0.18); // the short hard knock of a round landing
    emit("spacehurt", { who: e, dmg, how: "ship" });
    return;
  }
  if (e.board)
    cripple(e); // left drifting, to board (17e)
  else {
    e.dead = true;
    shipBoom(e.x, e.y, e.z, [e.vx, e.vy, e.vz], 1.3);
    breakUp(e, e.boom || 1); // in pieces (17g), as big as its type says
    killFeel(e);
    toast("Cutter down", 1.2);
  }
  emit("spacekill", { who: e, dmg, how: "ship" });
  if (SH.tgt === e) nextTarget();
}
// a kill lands: a white flash, a kick on the view, and a very short slow-down of time (SHIP.kill)
function killFeel(e) {
  const K = SHIP.kill,
    near = clamp(1.2 - Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) / 250, 0.3, 1);
  FLASH3.push({ x: e.x, y: e.y, z: e.z, l: 0.12, max: 0.12, r: 40, c: [255, 240, 220] });
  SH.shake = Math.max(SH.shake || 0, K.shake * near);
  SH.kick = Math.max(SH.kick || 0, K.kick * near);
  slowMo(K.slow[0], K.slow[1]);
  rumble(160, 0.7, 0.4);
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
  if (t && !t.dead && (SH.focus ? !(t.wait > 0) : SH.farT < 1.2)) return; // (the one you focus on stays yours)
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
        (dt / SHIP.enemyLockT) *
          lockRate(SH, SH.B, [e.x, e.y, e.z]) *
          (0.7 + e.skill * 0.5) *
          wing *
          stat("lockedOnRate", 1) *
          bigFound(),
    );
  else e.lockOn = Math.max(0, e.lockOn - dt * 0.8);
  if (e.lockOn >= 1 && was < 1) {
    sfx("alert", 0.6);
    if (SH.noted.lock) return; // (told once a flight: the red arcs and the tone say it after that)
    SH.noted.lock = true;
    toast(
      "<b>LOCKED BY A CUTTER</b><br><small>Turn out of its nose · " +
        (padOn() ? "LB/RB roll · " : "Space roll · ") +
        (stat("shipChaff", 0) ? (padOn() ? "X chaff · " : "C chaff · ") : "") +
        "coast cold</small>",
      1.6,
    );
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

// ---- the cutters ----
// A fight is about locks, both ways. A cutter hunts: it turns to get you into its nose cone, and while you're there
// its lock on you builds (enemyLockTick). Unlocked, its bolts go wide; locked, they come in tight and a cutter that
// carries seekers lets one go. When your lock on it builds it tries to shake it: it breaks hard across your nose,
// goes cold (engines quiet, coasting: locks build slower), dodges sideways when you're close to a full lock and
// throws chaff once you have one. Past you it breaks off and comes round again. It also jinks out of rounds passing close
// shake: your lock at which it turns, dodges, throws chaff; strafe: how close it starts quick-boosting sideways, qb: how hard
// how the cutters fly: speeds, turn, how hard they shake a lock, the range they quick-boost across your line in, its kick, and
// their weave: a steady slide across your line (cells a second), held for [1] to [1]+[2] seconds before it picks a new way
const HUNT = { cruise: 34, run: 44, turn: 1.9, shake: [0.35, 0.7, 0.9], strafe: 150, qb: 22, weave: [16, 0.7, 1.1] };
function cutterTick(e, dt) {
  const me = [SH.x, SH.y, SH.z],
    to = [me[0] - e.x, me[1] - e.y, me[2] - e.z],
    d = Math.hypot(...to),
    tFly = d / SHIP.bolt,
    lead = norm3([to[0] + SH.vx * tFly * 0.8, to[1] + SH.vy * tFly * 0.8, to[2] + SH.vz * tFly * 0.8]),
    yourLock = SH.tgt === e ? SH.lock : 0;
  e.flash -= dt;
  e.modeT -= dt;
  e.jinkCd -= dt;
  e.coldT = (e.coldT || 0) - dt;
  // staggered (17i): it drifts, tumbling a little, no steering, no guns, its lock on you slipping
  if (e.stagT > 0) {
    e.gunRun = null; // what it was winding up is broken off
    e.openT = 0;
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.z += e.vz * dt;
    e.B = spunBasis(e.B, e.B.f, dt * 1.2);
    e.lockOn = Math.max(0, e.lockOn - dt);
    return;
  }
  // quick boosts: in close, it kicks sideways now and then across your line, so it's hard to keep in your sights
  e.qbT = (e.qbT ?? 1) - dt;
  if (e.mode === "attack" && d < HUNT.strafe && e.qbT <= 0 && !(e.openT > 0) && !e.gunRun) {
    e.qbT = 1.1 + Math.random() * 1.6 * (1.3 - e.skill);
    jink(e, to, HUNT.qb);
  }
  if (e.mode === "attack" && d < shipBreak(e))
    [e.mode, e.modeT, e.away] = [
      "break",
      1.6 + Math.random() * 0.8,
      norm3(cross3(to, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]).map((v, k) => v - to[k] / d)),
    ];
  else if ((e.mode === "break" || e.mode === "shake" || e.mode === "strafe") && (e.modeT <= 0 || d > 120)) e.mode = "attack";
  // weaving: on the attack it never comes straight down your line; every so often it slides off a new way across it
  if ((e.weaveT = (e.weaveT ?? 0) - dt) <= 0) {
    e.weaveT = HUNT.weave[1] + Math.random() * HUNT.weave[2];
    e.weave = norm3(cross3(to, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
  }
  const wv = e.mode === "attack" && !(e.openT > 0) ? HUNT.weave[0] * (e.speedK || 1) : 0;
  // shaking your lock: break across your nose (away from where you point), sometimes go cold
  if (yourLock > HUNT.shake[0] && e.mode === "attack" && Math.random() < dt * 1.2 * e.skill) {
    const across = norm3(cross3(SH.B.f, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
    // half the time it breaks away across your nose; the other half it strafes: keeps its guns on you and boosts sideways
    if (Math.random() < 0.5) [e.mode, e.modeT, e.away] = ["shake", 1 + Math.random() * 0.8, across];
    else [e.mode, e.modeT, e.side] = ["strafe", 1.2 + Math.random(), across];
    if (Math.random() < 0.5 * e.skill) e.coldT = 1.6;
  }
  if (e.mode === "strafe") e.jx = e.side.map(v => v * HUNT.qb);
  if (yourLock > HUNT.shake[1] && e.jinkCd <= 0 && Math.random() < dt * 2 * e.skill) {
    jink(e, SH.B.f, 22);
    if (SH.tgt === e) SH.lock = Math.max(0, SH.lock - SHIP.dodgeBreak);
  }
  if (yourLock >= HUNT.shake[2] && e.chaff > 0 && Math.random() < dt * 1.5 * e.skill) {
    dropChaff(e, false);
    if (SH.tgt === e) SH.lock = 0;
    toast("It threw chaff. Lock broken.", 0.9);
  }
  e.cold = e.coldT > 0;
  const open = openTick(e, dt), // spent after a heavy attack (17t)
    want = steerClear(e, e.mode === "attack" ? shipWant(e, lead, me, d, to) : e.mode === "strafe" ? lead : e.away); // round rocks (17h)
  turnToward(e.B, want, HUNT.turn * (e.turnK || 1) * (open ? DUEL.open.turn : 1) * dt);
  const fwd = e.vx * e.B.f[0] + e.vy * e.B.f[1] + e.vz * e.B.f[2],
    speed =
      (e.speedK || 1) *
      (open ? DUEL.open.speed : 1) *
      (e.cold ? fwd * 0.99 : e.mode === "attack" ? HUNT.cruise : e.mode === "strafe" ? HUNT.cruise * 0.5 : HUNT.run);
  // a jink out of your rounds, when a string of them comes close
  if (e.jinkCd <= 0 && !open) {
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
      if (Math.hypot(rx - vx * t, ry - vy * t, rz - vz * t) < 5) {
        if (Math.random() < e.skill * 0.8) jink(e, [vx, vy, vz], 18);
        else e.jinkCd = 0.6;
        break;
      }
    }
  }
  e.jx = e.jx.map(v => v * Math.max(0, 1 - dt * 2.5));
  e.vx += (e.B.f[0] * speed + e.jx[0] + e.weave[0] * wv - e.vx) * Math.min(1, dt * 1.8);
  e.vy += (e.B.f[1] * speed + e.jx[1] + e.weave[1] * wv - e.vy) * Math.min(1, dt * 1.8);
  e.vz += (e.B.f[2] * speed + e.jx[2] + e.weave[2] * wv - e.vz) * Math.min(1, dt * 1.8);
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
  // its lock on you, and its guns
  enemyLockTick(e, dt);
  gunsTick(e, dt, d, offNose([e.x, e.y, e.z], e.B, me).off); // its guns, by its type (17k); a nose gun only when its nose is on you
  if (e.seekers > 0 && e.lockOn >= 1 && (e.seekT || 0) < TIME) {
    e.seekT = TIME + 7;
    e.seekers--;
    e.lockOn = 0.4;
    // one heavy seeker, or a salvo of light ones from a ship that carries them (its fight data's salvo)
    for (let k = 0; k < (e.salvo || 1); k++) {
      const s = newSeeker(toWorld([e.x, e.y, e.z], e.B, [0, (k - (e.salvo - 1) / 2) * 1.5, 0.8]), e, SH, false);
      if (e.salvo > 1) s.dmg = SHIP.salvoDmg;
      SF.seekers.push(s);
    }
    toast("<b>SEEKER INBOUND</b><br><small>" + (padOn() ? "X" : "C") + " drops chaff · turn hard</small>", 1.6);
    sfx("alert", 0.8);
  }
  // smoke from a hurt hull, fire from a dying one
  e.smokeT -= dt;
  if (e.hull < e.max * 0.5 && e.smokeT <= 0) {
    e.smokeT = e.hull < e.max * 0.25 ? 0.03 : 0.08;
    const k = e.hull < e.max * 0.25 ? sparkKind(19) : "vent"; // fire once it's dying, smoke before
    fxEmit(k, e.x - e.B.f[0] * 2, e.y - e.B.f[1] * 2, e.z - e.B.f[2] * 2, e.vx * 0.6, e.vy * 0.6, e.vz * 0.6, 1.2);
  }
}
// a hard kick sideways across a line (d), with a puff from its thrusters
function jink(e, d, k) {
  const side = norm3(cross3(d, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
  e.jx = side.map(v => v * k);
  e.jinkCd = 1.3 - e.skill * 0.5;
  fxBurst("coldgas", e.x, e.y, e.z, 5, 4, 0.4, { base: [e.vx, e.vy, e.vz], dir: side.map(v => -v), spread: 0.5 });
}
// a cutter's round's step: only her middle counts (SHIP.core, the small mark in the chase view), as in any bullet hell. One that
// slips past close grazes you (17i listens); one through you mid-dodge is a perfect dodge (17i, 15j); a near miss cracks past
function slugHitsYou(s, d, step) {
  const rx = SH.x - s.x,
    ry = SH.y - s.y,
    rz = SH.z - s.z,
    t = clamp(rx * d[0] + ry * d[1] + rz * d[2], 0, step),
    miss = Math.hypot(rx - d[0] * t, ry - d[1] * t, rz - d[2] * t);
  if (miss > SHIP.graze) {
    if (!s.whiz && Math.hypot(rx, ry, rz) < 8) ((s.whiz = 1), sfx("whiz", 0.3));
    return false;
  }
  const at = [s.x + d[0] * t, s.y + d[1] * t, s.z + d[2] * t];
  if (SH.evT > 0) {
    if (!SH.perfect) emit("shipdodged", { at }); // once a dodge
    SH.perfect = true;
    return false; // it flies on past you
  }
  if (TIME < (SH.mercyT || 0)) return false; // just hit: they pass through, and earn nothing
  if (miss > SHIP.core) {
    if (!s.grazed) emit("shipgrazed", { at });
    s.grazed = true;
    return false;
  }
  shipHit(
    null,
    s.dmg || SHIP.hitDmg,
    false,
    d.map(v => -v),
  ); // d: its way; it came from the other
  return true;
}
// a hit on your runner: a breach on the plates where it struck (or grows one close by), sparks, shake; at zero hull
// the runner breaks up
function shipHit(at, dmg, big, from) {
  if (SF.snare) return; // already caught (17o)
  // counted in plates: a scrape takes none (only the shake), a bolt or a flak burst one, a seeker or a hard ram two
  const n = dmg >= SHIP.heavyAt ? 2 : dmg >= 4 ? 1 : 0;
  dmg = Math.min(n * plateHull(), shipHull());
  if (n) SH.mercyT = TIME + ((SF.on && SF.on.mercy) || SHIP.mercy);
  at = at || [(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 0.6];
  const near = SHIP_ST.spots.find(s => Math.hypot(s.v[0] - at[0], s.v[1] - at[1], s.v[2] - at[2]) < 0.7);
  if (dmg > 0 && near) near.dmg += dmg;
  else if (dmg > 0) SHIP_ST.spots.push({ v: at.map(n => +n.toFixed(2)), dmg });
  const hitAt = toWorld([SH.x, SH.y, SH.z], SH.B, at);
  hitFlash(hitAt, [SH.vx, SH.vy, SH.vz], true); // sparks and chips of plate off her, seen in the chase view
  sparkAt(...hitAt, big ? 20 : 8, 19, 5, 0.5, [SH.vx, SH.vy, SH.vz]);
  // where it came from: a red mark at that side of the view and a lurch of the camera away from it
  const src =
    from ||
    norm3([
      SH.B.f[0] * 0.3 + (Math.random() - 0.5),
      SH.B.f[1] * 0.3 + (Math.random() - 0.5),
      SH.B.f[2] * 0.3 + (Math.random() - 0.5),
    ]);
  SH.hurts.push({ d: src, t: SHIP.hurt.mark });
  SH.lurch = src.map(v => -v * SHIP.hurt.lurch * (big ? 1.5 : 1));
  SH.hitT = TIME;
  SH.shake = Math.max(SH.shake || 0, big ? 0.6 : 0.2);
  hurtFlash();
  sfx(big ? "boom" : "impact", big ? 0.7 : 0.35);
  rumble(big ? 300 : 90, 0.6, 0.4);
  for (const [k, part] of (SF.on && SF.on.shed) || []) if (shipHull() < shipMax() * k) shipShed(part, src); // what it tears off her (17g)
  if (shipHull() <= 0 && !(SF.dead > 0)) shipLost();
}
// the runner breaks up round you: a big blast, the screen fades, and the deck starts over. The dock's crew tows the
// wreck back in, so you keep it, badly hurt (unless a story fight takes over: event "shiplost", held)
function shipLost() {
  if (SF.snare) return;
  const lost = { fight: SF.on && SF.on.id, held: false }; // a story fight may take over from here (js/18z-ambush.js)
  emit("shiplost", lost);
  if (lost.held) return;
  SF.dead = 3;
  shipBoom(SH.x, SH.y, SH.z, [SH.vx, SH.vy, SH.vz], 1.5);
  breakUp({ ...SH, M: SHIPS.runner }, 1.2);
  toast("The runner comes apart round you.", 3);
}
// after the runner is lost: drift on in the dark, then the deck starts again
function flightDeadTick(dt) {
  SF.dead -= dt;
  updSlugs(dt);
  if (SF.dead > 0) return;
  SF.dead = 0;
  // towed in: what's left is a third of a hull, its breaches still there to fix
  const k = (shipMax() * 0.66) / SHIP_ST.spots.reduce((n, s) => n + s.dmg, 0);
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
      fxEmit(s.dmg > 20 ? sparkKind(19) : "vent", p[0], p[1], p[2], SH.vx * 0.9, SH.vy * 0.9, SH.vz * 0.9, 0.5, 0.6);
    }
  tornSmoke(dt); // and where a part was torn off (17g)
}

// ---- drawing ----
// the camera: chasing behind and above the runner (easing after its turns), or in its cockpit
function flightCamera() {
  if (DKS.on) return dockCamera(); // the shot from outside while docking (17m)
  const B = SH.B,
    sh = SH.shake > 0 ? SH.shake : 0,
    ez = k => 1 - Math.exp(-FDT * k); // an ease that takes the same time at any frame rate
  SH.shake = Math.max(0, (SH.shake || 0) - FDT);
  if (!SF.cam) SF.cam = { f: B.f.slice(), u: B.u.slice(), r: B.r.slice(), o: [-B.f[0] * 11, -B.f[1] * 11, -B.f[2] * 11] };
  const C = SF.cam,
    spd = Math.hypot(SH.vx, SH.vy, SH.vz);
  // the chase view hangs back in the ship's frame: it swings round a little late (SHIP.cam: nose, up), drifts further back
  // with speed and trails your velocity a little, so turns and thrust read on screen. Its place is kept as an offset from the
  // runner, eased on its own, so speeding up or braking never makes the runner jump on the screen
  for (let i = 0; i < 3; i++) {
    C.f[i] += (B.f[i] - C.f[i]) * ez(SHIP.cam[0]);
    C.u[i] += (B.u[i] - C.u[i]) * ez(SHIP.cam[1]);
  }
  squareUp(C);
  SH.boostK = (SH.boostK || 0) + ((SH.boost ? 1 : 0) - (SH.boostK || 0)) * ez(3); // boost widens the view and drops you back
  const back = 14 + spd * 0.06 + SH.boostK * 3,
    goal = toWorld([-SH.vx * 0.012, -SH.vy * 0.012, -SH.vz * 0.012], C, [-back, 0, 4.2 - spd * 0.01]);
  for (let i = 0; i < 3; i++) C.o[i] += (goal[i] - C.o[i]) * ez(SHIP.cam[2]);
  const at = berthCam(camClear([SH.x + C.o[0], SH.y + C.o[1], SH.z + C.o[2]], FDT)); // (17r) (in a berth the walls hold it in, 17q)
  let p, f, u0;
  if (SH.view === "cockpit") [p, f, u0] = [toWorld([SH.x, SH.y, SH.z], B, [1.7, 0, 0.55]), B.f, B.u];
  else {
    const look = toWorld([SH.x, SH.y, SH.z], B, [24, 0, 3]);
    [p, f, u0] = [at, keepInView(norm3([look[0] - at[0], look[1] - at[1], look[2] - at[2]]), at), C.u];
  }
  const r = norm3(cross3(u0, f)),
    u = cross3(f, r);
  Object.assign(EC, {
    x: p[0] + Math.sin(TIME * 47) * sh * SHIP.shake,
    y: p[1] + Math.sin(TIME * 53 + 2) * sh * SHIP.shake,
    z: p[2] + Math.sin(TIME * 41 + 4) * sh * SHIP.shake,
    f,
    r,
    u,
    fv: H * 1.05 * (SH.view === "cockpit" ? 1 : 0.95) * (1 - SH.boostK * 0.14),
  });
  // a hit throws the view away from where it came from, then it settles
  if (SH.lurch) {
    SF.lurchE = (SF.lurchE || STILL).map((v, i) => v + (SH.lurch[i] - v) * ez(22)); // (eased in, so it is a shove and not a jump)
    EC.x += SF.lurchE[0];
    EC.y += SF.lurchE[1];
    EC.z += SF.lurchE[2];
    SH.lurch = SH.lurch.map(v => (Math.abs(v) < 0.01 ? 0 : v * Math.exp(-FDT * 9)));
  }
  // your guns kick the view back a touch
  if (SH.kick > 0) {
    SH.kickE = (SH.kickE || 0) + (SH.kick - (SH.kickE || 0)) * ez(14); // eased, so a burst is one push, not a shudder
    EC.x -= f[0] * SH.kickE + u[0] * SH.kickE * 0.3;
    EC.y -= f[1] * SH.kickE + u[1] * SH.kickE * 0.3;
    EC.z -= f[2] * SH.kickE + u[2] * SH.kickE * 0.3;
    SH.kick = Math.max(0, SH.kick - FDT * 0.6);
  } else SH.kickE = 0;
  if (SF.camBlend) camBlendStep(SF.camBlend); // coming out through the canopy (17p): ease into the chase view
}
// a view direction f from a place, turned just enough that your runner stays within SHIP.inView of its middle
function keepInView(f, from) {
  const to = norm3([SH.x - from[0], SH.y - from[1], SH.z - from[2]]),
    off = Math.acos(clamp(dot3(f, to), -1, 1));
  if (off <= SHIP.inView) return f;
  const side = norm3(f.map((v, k) => v - to[k] * dot3(f, to))),
    c = Math.cos(SHIP.inView),
    s = Math.sin(SHIP.inView);
  return to.map((v, k) => v * c + side[k] * s);
}
// the camera eased from the pose it had (b.from) to the one just worked out, over b.dur s
function camBlendStep(b) {
  b.t += FDT;
  const k = easeIO(b.t / b.dur),
    F = b.from;
  for (const key of ["x", "y", "z"]) EC[key] = F[key] + (EC[key] - F[key]) * k;
  for (const key of ["f", "r", "u"]) EC[key] = norm3(EC[key].map((v, i) => F[key][i] + (v - F[key][i]) * k));
  EC.fv = F.fv + (EC.fv - F.fv) * k;
  if (b.t >= b.dur) SF.camBlend = null;
}
// your runner as drawn: banked into the turn
function bankedBasis() {
  const B = SH.B,
    a = (SH.bank || 0) + rollTurn(); // (17t)
  return { f: B.f, u: rot3(B.u, B.f, a), r: rot3(B.r, B.f, a) };
}
// everything out there as the space camera (EC) sees it: the sky, the station, the berth, the lane, your runner (`mine`), the
// others, rounds, seekers, blasts. Returns the glows for the finish
function flightWorld(mine) {
  const shut = berthShut(), // inside a shut hall there is nothing else to see (17q)
    halos = shut ? [] : drawSky(); // the fleet and the Concord, no sun (18r)
  if (shut) (FB.fill(shade(0, 3, 0, 0)), ZBUF.fill(0));
  halos.push(...berthDraw());
  if (!shut) halos.push(...laneDraw()); // the Holdfast and the lane's buoys (17n)
  poseShips(FDT); // moving parts (17g)
  // the station, and the rocks, the wreck, the traffic and the buoys round it (17h): at the end of a lane, still that far off
  const ahead = shut ? Infinity : laneAhead();
  if (ahead < Infinity) {
    EC.x -= ahead;
    if (!BIG.on && !bigDue()) drawHull();
    halos.push(...drawField(FDT));
    bigDraw(halos); // a ship too big to fight (17s)
    EC.x += ahead;
  }
  if (mine) {
    const BB = bankedBasis();
    drawModel(SHIPS.runner, [SH.x, SH.y, SH.z], BB, {
      pose: { pod: SH.podA },
      skip: tornOff(),
      ...foundLight(),
      ...(SH.evT > 0 && { dark: -1.6 }),
    });
    shipGlows(
      halos,
      SHIPS.runner,
      [SH.x, SH.y, SH.z],
      BB,
      SF.snare ? SF.snare.glow * 0.7 : SH.boost ? 1.6 : SH.thr > 0 ? 0.6 + SH.thr * 0.6 : 0.35,
      SH.out,
    );
    coreMark(halos);
  }
  if (!shut) flightOthers(halos);
  if (SF.snare) snareDraw(halos); // the lines in her (17o)
  halos.push(...drawSlugs());
  if (!shut) beamsDraw(halos); // the big ship's searchlights, over everything they fall on (17s)
  return halos;
}
// in a fight, her middle shows as a small bright mark through her (only that is hit, SHIP.core); it blinks while a hit's mercy lasts
function coreMark(halos) {
  const q = SF.came && SF.foes.some(e => !e.dead) && !SF.snare && evaProj(SH.x, SH.y, SH.z);
  if (!q || (TIME < (SH.mercyT || 0) && Math.sin(TIME * 30) < 0)) return;
  halos.push({ x: q[0], y: q[1], z: 0, r: clamp(14 / q[2], 1, 3) * RS, i: 1.4, c: [255, 245, 220] });
}
// the glows of a ship's engines, s strong (out: engines that burn no more)
function shipGlows(halos, M, p, B, s, out) {
  for (const [i, e] of M.eng.entries()) {
    if (out && out.includes(i)) continue;
    const q = evaProj(...toWorld(p, B, e));
    if (q && q[2] > 0.5)
      halos.push({ x: q[0], y: q[1], z: 0, r: Math.min(30, (3 * RS * EC.fv) / H / q[2]) * s, i: 1.1, c: M.glow });
  }
}
// the red slit of a raider's bridge burns when it looks your way: you see it come out of the dark
function raiderEye(halos, e) {
  if (!e.M.eye) return;
  const to = norm3([EC.x - e.x, EC.y - e.y, EC.z - e.z]),
    at = dot3(e.B.f, to),
    q = at > 0.2 && evaProj(...toWorld([e.x, e.y, e.z], e.B, e.M.eye));
  if (q) halos.push({ x: q[0], y: q[1], z: 0, r: clamp(90 / q[2], 1.5, 6) * RS, i: 1.2 * at, c: [255, 60, 45] });
}
// the other ships and what flies between you: seekers, wreckage, dust, blasts
function flightOthers(halos) {
  for (const e of SF.foes) {
    if ((e.dead && !e.hulk) || e.wait > 0) continue;
    trailDraw(e);
    drawModel(e.M, [e.x, e.y, e.z], e.B, {
      tint: e.flash > 0 ? 12 : null,
      pose: { blade: e.bladeA, turret: e.turA },
      dark: e.hulk ? 0.6 : -0.4, // (a little light of their own, so you find them against the dark)
      phase: e.x,
    });
    if (e.hulk) continue;
    shipGlows(halos, e.M, [e.x, e.y, e.z], e.B, 1);
    raiderEye(halos, e);
    windGlow(halos, e); // a heavy attack winding up (17t)
  }
  for (const s of SF.seekers) {
    const q = evaProj(s.x, s.y, s.z);
    if (q) {
      halos.push({ x: q[0], y: q[1], z: 0, r: 5 * RS, i: 1.2, c: s.mine ? [255, 220, 140] : [255, 70, 60] });
      px(q[0], q[1], shade(s.mine ? 19 : 18, 0, 0, 0));
    }
  }
  halos.push(...drawWrecks()); // pieces of ships, flashes (17g)
  if (LANE.v > 60) burnStreaks();
  else drawMotes();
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
}
// a frame in flight: from inside your own bridge (17p), or from outside: the world, your runner, the marks over it
function renderFlight() {
  if (bridgeView()) return bridgeFrame();
  barkShow(); // what the people aboard say, as captions
  flightCamera();
  const halos = flightWorld(SH.view === "chase" && !(SF.dead > 0) && !bridgeNear());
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
  if (DKS.on) return void halos.push(...drawDock()); // the collar, its lamps, the fade (17m)
  if (SH.view === "cockpit") cockpitDraw(); // the cockpit round you (17l)
  if (!SF.snare) {
    flightMarks();
    lockArcs();
  }
  hurtArcs();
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
      for (let k = 2; k < (P.hmk ? 8 : 6); k++)
        for (const s of [-1, 1])
          for (const v of [-1, 1])
            for (let w = 0; w < RS; w++) px(nose[0] + s * k * RS + w, nose[1] + v * k * RS, P.hmk ? red : shade(12, 0, 0, 0));
  }
  P.hm = (P.hm || 0) - FDT;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0 || e.pass) continue;
    const q = evaProj(e.x, e.y, e.z),
      tgt = e === SH.tgt;
    if (!q) {
      if (tgt) edgeArrow(e, amber);
      continue;
    }
    const s = Math.max(5 * RS, Math.min(30 * RS, (5 * EC.fv) / q[2])),
      col = e.openT > 0 || e.stagT > 0 ? shade(20, 0, 0, 0) : tgt ? amber : shade(15, 0.2, 0, 0); // yellow: open, hit it now (17t)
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
    if (e.lockOn > 0.1)
      for (let k = -2; k <= 2; k++) px(q[0] + k * RS, q[1] - s - 3 * RS, e.lockOn >= 1 || k < -2 + e.lockOn * 5 ? red : c);
    if (!tgt) continue;
    // its hull, a bar under the box
    const w = s * 2,
      hk = e.hull / e.max;
    for (let x = 0; x < w; x++) px(q[0] - s + x, q[1] + s + 3 * RS, x < w * hk ? amber : shade(15, 1, 0, 0));
    // its stagger, a yellow bar under that, full and flashing while it's staggered (17i)
    const sk = e.stagT > 0 ? 1 : stagShare(e),
      yel = shade(20, e.stagT > 0 && Math.sin(TIME * 20) > 0 ? 0 : 0.4, 0, 0);
    for (let x = 0; x < w; x++) px(q[0] - s + x, q[1] + s + 5 * RS, x < w * sk ? yel : shade(15, 1.4, 0, 0));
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
// the lock warning: a red arc round the middle of the screen on the side each cutter locking you is, longer as its
// lock grows, bright at a full one. Turn so the arcs shrink
function lockArcs() {
  const R = H * 0.34;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0 || e.lockOn < 0.05) continue;
    const to = [e.x - EC.x, e.y - EC.y, e.z - EC.z],
      a = Math.atan2(-dot3(to, EC.u), dot3(to, EC.r)),
      span = 0.15 + e.lockOn * 0.55,
      col = shade(18, e.lockOn >= 1 ? 0 : 0.5, 0, 0),
      n = Math.ceil(span * R * 2);
    for (let i = 0; i <= n; i++) {
      const b = a - span / 2 + (span * i) / n;
      for (let w = 0; w < 2 * RS; w++) px(W / 2 + Math.cos(b) * (R + w), H / 2 + Math.sin(b) * (R + w), col);
    }
  }
}
// where hits came from: a thick red arc at that side of the middle of the view, fading over SHIP.hurt.mark s
function hurtArcs() {
  const R = H * 0.3;
  SH.hurts = SH.hurts.filter(m => (m.t -= FDT) > 0);
  for (const m of SH.hurts) {
    const a = Math.atan2(-dot3(m.d, EC.u), dot3(m.d, EC.r)),
      k = m.t / SHIP.hurt.mark,
      span = 0.5 + k * 0.3,
      col = shade(18, (1 - k) * 2.2, 0, 0),
      n = Math.ceil(span * R * 2);
    for (let i = 0; i <= n; i++) {
      const b = a - span / 2 + (span * i) / n;
      for (let w = 0; w < 5 * RS * k + 1; w++) px(W / 2 + Math.cos(b) * (R + w), H / 2 + Math.sin(b) * (R + w), col);
    }
  }
}
// under 30% hull: a low klaxon and smoke trailing from her
function hurtWarn(dt) {
  if (shipHull() >= shipMax() * 0.3) return;
  SH.klaxT = (SH.klaxT || 0) - dt;
  if (SH.klaxT <= 0) ((SH.klaxT = SHIP.hurt.klaxon[1]), sfx("alert", 0.3));
  for (let i = 0; i < SHIP.hurt.smoke * dt + Math.random(); i++) {
    const p = toWorld([SH.x, SH.y, SH.z], SH.B, [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4, 0.4]);
    fxEmit("vent", p[0], p[1], p[2], SH.vx * 0.85, SH.vy * 0.85, SH.vz * 0.85, 0.5, 0.8);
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
  document.body.classList.toggle("calm", LANE.on && !SF.came && !SF.snare); // out in the lane, nobody after you: only the readout
  if (BTH.on) $("ammo").style.opacity = bridgePower() > 0.4 ? "" : 0; // (dark until she is awake)
  const live = SF.foes.filter(e => !e.dead && e.wait <= 0),
    top = live.reduce((m, e) => Math.max(m, e.lockOn), 0),
    by = live.filter(e => e.lockOn >= 1).length,
    seek = SF.seekers.some(s => !s.mine && s.tgt === SH),
    warn = top > 0.2 || seek;
  // the warning tone quickens as the strongest lock on you grows, and holds steady at a full one
  SH.beepT = (SH.beepT || 0) - FDT;
  if (warn && SH.beepT <= 0) {
    SH.beepT = seek || top >= 1 ? 0.12 : 0.7 - top * 0.5;
    sfx("blip", 0.35 + top * 0.3);
  }
  const lockTxt = seek ? " · <b>SEEKER</b>" : by ? ` · <b>LOCKED BY ${by}</b>` : top > 0.2 ? " · <b>LOCK WARNING</b>" : "";
  put(
    "hud",
    hpBar(platesLeft(), shipPlates(), platesLeft() <= 2 || (TIME < (SH.mercyT || 0) && Math.sin(TIME * 40) > 0), "HULL", "arm") +
      "<br>" +
      hpBar(SH.en ?? STRAIN.en, STRAIN.en, SH.enOut, "EN", "arm") + // energy (17i)
      "<br>" +
      hpBar((SH.grazes || 0) % STRAIN.mend, STRAIN.mend, false, "GRAZE") + // close passes, toward a mended plate (17i)
      `<br><small>BREACHES ${SHIP_ST.spots.length} · ${SF.came ? `PATCH ${SH.patches} · ` : ""}SEEKERS ${SHIP_ST.seekers} · CHAFF ${SHIP_ST.chaff}${SH.jam > 0 ? " · <b>JAMMED</b>" : ""}${lockTxt}</small>`,
    1,
  );
  put(
    "ammo",
    `<span>${sp.toFixed(0)}</span><small> m/s · ${SH.boost ? "BOOST" : SH.thr > 0 ? "THRUST" : SH.thr < 0 ? "BRAKE" : "COLD"}<br>${SH.tgt && !SH.tgt.dead ? "TARGET " + Math.hypot(SH.tgt.x - SH.x, SH.tgt.y - SH.y, SH.tgt.z - SH.z).toFixed(0) + " m" + (SH.lock >= 1 ? " · LOCKED" : "") : LANE.on ? "CONCORD " + LANE.left.toFixed(1) + " h" : "DOCK " + dd.toFixed(0) + " m"}</small>`,
    1,
  );
}
// a level's helm (its data's helm: { x, y, fight }): a thing to use that takes your runner out
on("built", () => {
  const h = LEVEL.helm;
  if (!h) return;
  CUR.things.push({ x: h.x, y: h.y, n: "Runner's helm", a: () => "take the runner out", f: startFlight });
});
// a reset of the room (going down, a load, Start over) brings your runner home too: back in the dock, any fight out there over
function shipHome() {
  SF.done = {};
  if (BD.hulk || CB.from) return; // aboard a cutter you boarded, or standing in your runner's cabin: it stays out there
  Object.assign(SF, { foes: [], seekers: [], chaff: [], booms: [], on: null, came: false, cam: null, dead: 0 });
  if (EVA_BOXES.length) dockRunner(); // the station is built: the runner sits in its dock again (17d)
}
on("reset", shipHome);
// a new game: the runner is as good as new, its breaches mended and its seekers and chaff restocked
on("newgame", () => Object.assign(SHIP_ST, { spots: [], gone: [], seekers: SHIP.seekers, chaff: SHIP.chaff, ladder: 0 }));
// your runner's breaches, seekers and chaff are saved (registered once the game has loaded: saving is a later file)
const offShipSave = on("built", () => {
  offShipSave();
  saveable(
    "ship",
    () => JSON.parse(JSON.stringify(SHIP_ST)),
    d => Object.assign(SHIP_ST, d),
  );
});

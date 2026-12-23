// ===== flying your runner, and fighting other ships =====
// At the helm (a level's `helm`, or index.html#ship) you take your runner out from the station's dock.
// This file holds the flight itself: taking off and docking, one frame of it (updFlight), seekers and chaff, the camera and the drawing.
// How she moves, looks, locks on, rolls and shoots is 17u-fly; how the enemies fly 17v-wing; what a hit does, both ways, 17w-impact;
// their guns 17k-volleys; energy and stagger 17i-strain; patch kits and openings 17t-duel; everything solid 17r-solid.
// Seekers and chaff are Pilot perks (stats shipLock, shipSeekers, shipChaff; content/skills.js tree "pilot", 15j-pilot).
// Pad: LS moves any way, click boost · RS looks, click locks on (then: flick next target, up and down climb and dive) · RT cannon · LT heavy
// shot · A roll where LS points · LB / RB roll left / right · Y seeker · X chaff · d-pad left/right target, down patch, up view · B use.
// Keys: W A S D move · Q / E down / up · mouse looks · click cannon · right mouse heavy shot · Space roll · X lock on · Tab next target ·
// Shift boost · R patch · F seeker · C chaff · V view · E use at a prompt.
// Fights are data (content/space/, addShipFight). Hits leave breaches (SHIP_ST.spots, saved) until they're fixed (17d).
const SHIP = {
  max: 400, // your runner's hull
  cruise: 34, // cells a second at full stick, whichever way (how she gets there: 17u FLY)
  boost: 56,
  turn: [1.7, 1.5], // yaw and pitch while something holds her back (a berth, the lines): radians a second at full stick
  pullBy: 0.28, // an engine torn off: she pulls to that side under thrust (radians a second)
  ease: 7, // how fast the turn rate follows the stick
  cam: { back: 14, up: 4.4, ease: 17, place: 11, lag: 0.05 }, // the chase view (17u chaseView): how far behind and above, how fast it swings and follows, how far it hangs back against her speed
  shake: 0.35, // how far (cells) a hit's shake moves the view, per point of shake
  mouseEase: 26, // the mouse's turn is spread over a few frames at this rate a second, so a jerky mouse turns smoothly
  mouse: 0.0022, // radians a pixel
  dodgeCd: 0.12, // seconds after a roll before the next (the roll: 17u FLY.roll; its energy: 17i)
  slug: 190, // cannon rounds: cells a second
  slugLife: 0.65,
  fireCd: 0.13,
  slugDmg: 10,
  spread: 0.006,
  bolt: 46, // cutters' bolts: slow enough to see and weave through
  boltLife: 4,
  hitDmg: 12, // a cutter's bolt, before it is counted in plates (shipHit): one plate, from `heavyAt` two
  heavyAt: 40,
  plates: 8, // what your hull holds, in hits: every hit takes a plate, however hard (a fight may set its own `plates`)
  core: 1.1, // a bolt hits only this close to her middle (the small bright mark in the chase view): the rest of her is a near miss
  graze: 3, // ...and one that passes this close grazes you (17i: energy back, and enough of them mend a plate)
  mercy: 1, // seconds after a hit when the next bolts pass through, her mark blinking: a pattern costs a plate, not all of them
  lockT: 1.8, // seconds locked on to a ship until a seeker can go (Pilot: Target lock)
  enemyCone: 0.38, // a ship's nose guns fire while you're this close to its nose
  blank: 45, // your chaff clears every bolt this close
  seekers: 6,
  seekDmg: 170,
  salvoDmg: 28, // each light seeker of a salvo
  seekSpeed: 78,
  seekTurn: 2.3,
  chaff: 6,
  dock: [62, 16, 0.8], // just off the docking collar
  dockR: 30,
  kill: { shake: 0.3, kick: 0.5, slow: [0.13, 0.33] }, // what a kill does to the view and the clock: shake, kick, slow-down (seconds, share of speed)
  hurt: { klaxon: 1.5, smoke: 14 }, // under 30% hull: seconds between klaxons, smoke a second (a hit itself: 17w IMPACT)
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
  SH.tgt = SH.A = SH.reel = SH.hitAt = SH.fits = null;
  SH.holdT = SH.stunT = SH.brk = SH.flip = 0;
  SH.threats = [];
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
  SH.focus = true; // locked on from the start (17u; the right stick's click or X lets go)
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
      flash: 0,
      smokeT: 0,
      dead: false,
    };
  });
  SH.tgt = bestTarget();
  if (SF.on.say)
    toast(
      SF.on.say +
        (SH.noted.duel
          ? ""
          : "<br><small>" +
            (padOn()
              ? "A / LB / RB roll · LT heavy shot · right stick: click locks on, flick next target"
              : "Space roll · right mouse heavy shot · X lock on, Tab next target · R patch") +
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
  if (shipFight() && (pressed(14) || pressed(15))) nextTarget(pressed(14) ? -1 : 1);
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
const KEYS_ONCE = {};
// a key pressed this frame (not held from the last)
function keyOnce(k) {
  const was = KEYS_ONCE[k];
  KEYS_ONCE[k] = !!keys[k];
  return keys[k] && !was;
}
// steer, thrust and coast, guns, lock, seekers; the cutters; rounds; the dock
function updFlight(dt) {
  bridgeTick(dt); // at the helm of a ship you walk: the seat, your head, the deck round you (17p)
  if (SF.dead > 0) return flightDeadTick(dt);
  if (SH.holdT > 0) return void (SH.holdT -= dt); // a blow landing: the fight stands still a blink (17w)
  reelTick(dt); // a hit's stagger (17x)
  if (SF.snare) return snareTick(dt); // the loss: caught, and hauled in (17o)
  if (DKS.on) return dockTick(dt); // the autopilot is docking (17m)
  if (berthTick(dt)) return; // held in a berth (17q)
  if (burnTick(dt)) return burnFrame(dt); // the long burn (17n): she keeps to the lane, your head is free
  emit("shiptick", { dt });
  if (keyOnce("Tab")) nextTarget(1);
  if (keyOnce("KeyF")) fireSeeker();
  if (keyOnce("KeyC")) dropChaff(SH, true);
  if (keyOnce("KeyV")) toggleShipView();
  if (keyOnce("Space")) rollHands();
  if (keyOnce("KeyX")) toggleFocus();
  if (keyOnce("KeyR")) patchStart();
  patchKitTick(dt);
  const lim = SF.limit; // a berth's speed limit (17q): { top, turn }
  steerShip(dt, lim ? lim.turn : 1, lim ? lim.turn : 1); // (17u)
  moveShip(dt, lim);
  const hurt = shipHull() / shipMax();
  engineTrail(dt);
  if (SH.boost && Math.random() < dt * 10) sfx("thrust", 0.25);
  // fights, guns, lock
  if (SF.on && !SF.came && TIME >= SF.startT) shipFightArrive();
  shipGuns(dt, hurt);
  targetTick(dt);
  for (const e of SF.foes) {
    if (!e.dead) stagTick(e, dt); // (17i)
    if (e.hulk) (hulkTick(e, dt), foeSolid(e, dt));
    else if (!e.dead && (e.wait -= dt) <= 0) {
      if (e.from) bigLaunch(e);
      if (!passTick(e, dt)) cutterTick(e, dt); // (17v) (some come past you first, 17s)
      foeSolid(e, dt); // (17r)
      trailTick(e, dt);
      const fwd = e.vx * e.B.f[0] + e.vy * e.B.f[1] + e.vz * e.B.f[2];
      shipPlume(
        e,
        e.M,
        [e.x, e.y, e.z],
        e.B,
        [e.vx, e.vy, e.vz],
        clamp(Math.max(fwd / WING.run, Math.hypot(e.vx, e.vy, e.vz) / 90), 0.2, 0.9),
        dt,
      ); // its exhaust (17a)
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
  threatTick(); // (17w)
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
// getting up is only offered once you have looked away from the glass for a moment: down (view rows), or back into the ship (radians)
const AWAY = { t: 0, down: -18, side: 0.85, wait: 0.4 };
function lookedAway(dt) {
  const off = P.pitch < AWAY.down || Math.abs(angDiff(0, P.a)) > AWAY.side;
  AWAY.t = off ? AWAY.t + dt : 0;
  return AWAY.t > AWAY.wait;
}
// what goes on round you in the long burn: the ambush's clock, the view keys, getting up, what flies past, the readouts
function burnFrame(dt) {
  emit("shiptick", { dt });
  if (keyOnce("KeyV")) toggleShipView();
  updSlugs(dt);
  if (BRG.on && lookedAway(dt)) setPrompt("Stand up", bridgeStand, padOn() ? "B" : "E");
  else setPrompt(null);
  flightHud(LANE.v, 0);
}
function engineTrail(dt) {
  const pow = reelOut() ? 0 : SH.boost ? 1 : SH.thr > 0 ? 0.25 + SH.thr * 0.45 : 0.04;
  shipPlume(SH, SHIPS.runner, [SH.x, SH.y, SH.z], bankedBasis(), [SH.vx, SH.vy, SH.vz], pow, dt);
}
// a ship blowing apart: a flash for the bloom, fire and debris
function shipBoom(x, y, z, v, big) {
  SF.booms.push({ x, y, z, l: 0.8 * big, big });
  sparkAt(x, y, z, 40 * big, 19, 10 * big, 1.6, v);
  sparkAt(x, y, z, 25 * big, 15, 6 * big, 3, v);
  sfx("boom", Math.min(1, 0.4 + big * 0.4));
  rumble(400, 0.8, 0.6);
}
// how far off a ship's nose (basis B, at p) a point q is, and how far away
function offNose(p, B, q) {
  const to = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
    d = Math.hypot(...to) || 1;
  return { off: Math.acos(clamp(dot3(B.f, [to[0] / d, to[1] / d, to[2] / d]), -1, 1)), d };
}
// LB / Q: a seeker at the locked target
function fireSeeker() {
  if (MODE !== "ship" || SF.dead > 0 || !hasPilot("shipSeekers")) return;
  if (SH.lock < 1 || !SH.tgt) return void toast("No lock yet<br><small>Stay locked on to one ship a moment</small>", 1);
  if (SHIP_ST.seekers <= 0) return void toast("No seekers left", 1);
  SHIP_ST.seekers--;
  const m = toWorld([SH.x, SH.y, SH.z], SH.B, [0.5, 0, -0.6]);
  SF.seekers.push(newSeeker(m, SH, SH.tgt, true));
  SH.lock = 0; // it builds again for the next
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
      turnToward(s.B, to, SHIP.seekTurn * (s.mine ? 1 : stat("lockedOnRate", 1)) * dt); // (Jammer: theirs turn slower)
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
      if ((t.evT || 0) > 0) {
        s.tgt = null; // rolled clean through it: it has lost you
        if (t === SH && !SH.perfect) (emit("shipdodged", { at: posOf(s) }), (SH.perfect = true));
        continue;
      }
      s.l = 0;
      if (t.l != null) {
        sparkAt(s.x, s.y, s.z, 20, 19, 6, 0.6); // it chased the scrap
        t.l = 0;
      } else if (t === SH)
        shipHit(null, s.dmg || SHIP.seekDmg, true, norm3([s.x - t.x - s.vx, s.y - t.y - s.vy, s.z - t.z - s.vz]));
      else hurtCutter(t, s.dmg || SHIP.seekDmg, [s.x, s.y, s.z], true);
      shipBoom(s.x, s.y, s.z, [0, 0, 0], 0.4);
    }
  }
  SF.seekers = SF.seekers.filter(s => s.l > 0);
}
// your chaff's burst: every bolt near you is gone
function blankBolts() {
  for (const s of SLUGS)
    if (!s.mine && Math.hypot(s.x - SH.x, s.y - SH.y, s.z - SH.z) < SHIP.blank)
      ((s.life = 0), sparkAt(s.x, s.y, s.z, 2, 27, 3, 0.3));
  SLUGS = SLUGS.filter(s => s.life > 0);
  shockRing(SH.x, SH.y, SH.z, [SH.vx, SH.vy, SH.vz], 40);
  FLASH3.push({ x: SH.x, y: SH.y, z: SH.z, l: 0.2, max: 0.2, r: 60, c: [190, 235, 255] });
  sfx("breaker", 0.5);
}
// scrap thrown out behind a ship; a seeker after that ship that sees it may chase it instead
function dropChaff(ship, mine) {
  if (MODE !== "ship" || SF.dead > 0) return;
  if (mine) {
    if (!hasPilot("shipChaff")) return;
    if (SHIP_ST.chaff <= 0) return void toast("No chaff left", 1);
    SHIP_ST.chaff--;
    sfx("clatter", 0.6);
    blankBolts();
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
  SH.boostK = (SH.boostK || 0) + ((SH.boost ? 1 : 0) - (SH.boostK || 0)) * ez(3); // boost widens the view and drops you back
  const chase = chaseView(ez), // (17u)
    [p, f, up] = SH.view === "cockpit" ? [toWorld(posOf(SH), B, [1.7, 0, 0.55]), B.f, B.u] : chase;
  const u0 = rot3(up, f, reelTilt()), // a hit rolls the view with her (17x)
    r = norm3(cross3(u0, f)),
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
    a = (SH.bank || 0) + rollTurn(SH.roll, FLY.roll.time); // (17u)
  return reeled({ f: B.f, u: rot3(B.u, B.f, a), r: rot3(B.r, B.f, a) }); // (17x)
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
    const BB = bankedBasis(),
      at = reelPlace(), // (17x)
      tint = reelTint();
    drawModel(SHIPS.runner, at, BB, {
      pose: { pod: SH.podA },
      skip: tornOff(),
      ...foundLight(),
      ...(SH.evT > 0 && { dark: -1.6 }),
      ...(reelOut() && { hurt: reelDark }), // her engines are out
      ...(tint != null && { tint }), // white the moment she is hit
    });
    shipGlows(
      halos,
      SHIPS.runner,
      at,
      BB,
      reelOut() ? 0.08 : SF.snare ? SF.snare.glow * 0.7 : SH.boost ? 1.6 : SH.thr > 0 ? 0.6 + SH.thr * 0.6 : 0.35,
      SH.out,
    );
    reelGlow(halos, BB);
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
    drawModel(e.M, [e.x, e.y, e.z], wingBasis(e), {
      tint: e.flash > 0 ? 12 : null,
      pose: { blade: e.bladeA, turret: e.turA },
      dark: e.hulk ? 0.6 : e.evT > 0 ? -1.4 : -0.4, // (a little light of their own, so you find them against the dark)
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
    platesDraw(); // (17w)
  }
  hurtArcs();
}
// under 30% hull: a low klaxon and smoke trailing from her
function hurtWarn(dt) {
  if (shipHull() >= shipMax() * 0.3) return;
  SH.klaxT = (SH.klaxT || 0) - dt;
  if (SH.klaxT <= 0) ((SH.klaxT = SHIP.hurt.klaxon), sfx("alert", 0.3));
  for (let i = 0; i < SHIP.hurt.smoke * dt + Math.random(); i++) {
    const p = toWorld([SH.x, SH.y, SH.z], SH.B, [(Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4, 0.4]);
    fxEmit("vent", p[0], p[1], p[2], SH.vx * 0.85, SH.vy * 0.85, SH.vz * 0.85, 0.5, 0.8);
  }
}
// what you read a fight by: where you aim, a cross where your round struck, brackets and bars on the ship you are locked on to, small
// ticks on the others (yellow while one is open or staggered, red the moment one of them has hit you), arrows to those out of view
function flightMarks() {
  const A = SH.A || SH.B,
    aim = evaProj(SH.x + A.f[0] * 80, SH.y + A.f[1] * 80, SH.z + A.f[2] * 80),
    c = shade(12, 0.2, 0, 0),
    red = shade(18, 0, 0, 0),
    amber = shade(19, 0, 0, 0),
    on = lockedOn();
  if (aim && !on)
    for (let k = 3 * RS; k < 7 * RS; k++) for (const s of [-1, 1]) (px(aim[0] + s * k, aim[1], c), px(aim[0], aim[1] + s * k, c));
  for (const e of liveFoes()) {
    if (e.pass) continue;
    const q = evaProj(e.x, e.y, e.z),
      mad = TIME - (e.gotT || -9) < 1,
      col = mad ? red : e.openT > 0 || e.stagT > 0 ? shade(20, 0, 0, 0) : e === on ? amber : shade(13, 0.6, 0, 0);
    if (!q || q[0] < 0 || q[0] >= W || q[1] < 0 || q[1] >= H) {
      edgeArrow(e, e.gunRun || mad ? red : e === on ? amber : shade(13, 0.6, 0, 0)); // red: it is about to fire
      continue;
    }
    const s = Math.max(6 * RS, Math.min(34 * RS, (4.2 * EC.fv) / q[2])),
      big = e === on ? 0.45 : 0.18;
    for (let k = 0; k < s * big; k++)
      for (const a of [-1, 1])
        for (const b of [-1, 1])
          for (let w = 0; w < (e === on || mad ? RS : 1); w++) {
            px(q[0] + a * (s - k), q[1] + b * (s + w), col);
            px(q[0] + a * (s + w), q[1] + b * (s - k), col);
          }
    if (e !== on) continue;
    // its hull, and its stagger under it: full and flashing while it's staggered (17i)
    const w = s * 2,
      sk = e.stagT > 0 ? 1 : stagShare(e),
      yel = shade(20, e.stagT > 0 && Math.sin(TIME * 20) > 0 ? 0 : 0.4, 0, 0);
    for (let x = 0; x < w; x++) {
      for (let y = 0; y < 2 * RS; y++)
        px(q[0] - s + x, q[1] + s + 4 * RS + y, x < (w * e.hull) / e.max ? red : shade(15, 1, 0, 0));
      px(q[0] - s + x, q[1] + s + 8 * RS, x < w * sk ? yel : shade(15, 1.4, 0, 0));
    }
    // the missile lock closing in (Pilot: Target lock)
    if (SH.lock > 0) {
      const R = s * (1.35 + (1 - SH.lock) * 1.2),
        n = Math.ceil(R * 6);
      for (let i = 0; i < n; i++)
        if (SH.lock >= 1 || (i & 3) < 1)
          px(q[0] + Math.cos((i / n) * 6.283) * R, q[1] + Math.sin((i / n) * 6.283) * R, SH.lock >= 1 ? red : amber);
    }
  }
  // the cross of a hit, where it struck
  if (P.hm > 0 && SH.hitAt) {
    const q = evaProj(...SH.hitAt.p),
      col = P.hmk ? red : SH.hitAt.big ? shade(20, 0, 0, 0) : shade(12, 0, 0, 0),
      far = P.hmk ? 11 : SH.hitAt.big ? 9 : 6;
    if (q)
      for (let k = 3; k < far; k += 1 / RS)
        for (const s of [-1, 1])
          for (const v of [-1, 1]) for (let w = 0; w < RS; w++) px(q[0] + s * k * RS + w, q[1] + v * k * RS, col);
  }
  P.hm = (P.hm || 0) - FDT;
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
  const seek = SF.seekers.some(s => !s.mine && s.tgt === SH);
  if (seek && (SH.beepT = (SH.beepT || 0) - FDT) <= 0) ((SH.beepT = 0.12), sfx("blip", 0.6)); // one after you: a quick tone till it is gone
  const lockTxt = seek ? " · <b>SEEKER</b>" : "";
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

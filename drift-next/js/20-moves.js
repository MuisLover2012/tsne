// ===== moves: what a body can do in a fight. Dodge, slide, leap, dodge in the air, and the slow moment when you dodge at the last instant =====
// All of it works on BODY (08): movesStep runs before each of its steps of 1/120 s and takes the legs over by INPUT.to
const FIGHT = {
  on: false,
  place: null,
  hp: 5,
  max: 5,
  breath: 3,
  most: 3,
  mercy: 0,
  hurt: 0,
  from: 0,
  down: 0,
  t: 0,
  stats: { hits: 0, shots: 0, dodges: 0, slow: 0 },
};
const MOVE_SET = {
  dodge: { speed: 9.1, time: 0.22, safe: 0.23, rest: 0.05 },
  slide: { speed: 6.1, time: 0.78, end: 2.4 },
  leap: { up: 4.35, far: 4.4 },
  air: { speed: 7, time: 0.22, lift: 1.3, steer: 5 },
  slow: { world: 0.2, you: 1, rest: 2.6, gap: 0.42, soon: 0.24 }, // gap: how near a shot must pass, soon: within how many seconds; how long it lasts: STAGES (24)
  charge: { speed: 9.2, time: 0.42 },
  drop: { speed: 12, far: 3.2 },
  breath: { wait: 0.45 }, // (how soon a mark comes back: STAGES in 24)
};
const MOVE = {
  kind: "",
  t: 0,
  dx: 1,
  dz: 0,
  side: 0,
  safe: 0,
  rest: 0,
  air: 0,
  airLeft: 1,
  to: [0, 0],
  ok: [0, 0, 0],
  ok2: [0, 0, 0],
  dip: 0,
  dipV: 0,
  lean: 0,
  leanV: 0,
  leanTo: 0, // (a wall you run along holds you askew)
  was: { dip: 0, lean: 0, wide: 0 }, // the step before, to draw in between
  wide: 0,
  fell: 0,
  tap: "",
  tapAt: 0,
  vy: 0,
};
// are your legs those of a fight? Somebody awake is after you, or your gun is up or was fired just now; walking about stays as calm as ever (08)
function fightLegs() {
  if (!FIGHT.on || FIGHT.down) return false;
  if (GUN.ads || GUN.firing) FIGHT.legsT = FIGHT.t;
  for (let i = 0, L = FOES.list; i < L.length; i++) if (L[i].awake && !L[i].dead && !L[i].off) return true;
  return FIGHT.t - (FIGHT.legsT ?? -9) < 4 && FIGHT.t >= FIGHT.legsT;
}
// how fast time goes, for the world and for you; `slow` seconds of it are left
const PACES = { world: 1, you: 1, slow: 0, rest: 0, hold: false }; // hold: you hold your breath behind the Needle (21)
// called once a frame with the real time gone by: moves both paces on, gives yours back
function fightPace(dt) {
  const P = PACES,
    S = MOVE_SET.slow,
    on = P.slow > 0 || P.hold;
  P.slow = Math.max(0, P.slow - dt);
  P.rest = Math.max(0, P.rest - dt);
  // (in at once, out softly)
  const deep = GREATS[GREAT.on] && GREATS[GREAT.on].world; // (Storm, The world stops: nearly nothing moves but you)
  P.world += ((deep || (on ? S.world : 1)) - P.world) * (1 - Math.exp(-(on || deep ? 26 : 12) * dt));
  P.you += ((on && !deep ? S.you : 1) - P.you) * (1 - Math.exp(-(on ? 20 : 12) * dt));
  if (!on && !deep && P.world > 0.985) P.world = P.you = 1;
  return P.you;
}
// the slow moment begins
function slowStart() {
  if (PACES.rest > 0) return;
  PACES.slow = stageNow().slow;
  PACES.rest = MOVE_SET.slow.rest;
  FIGHT.stats.slow++;
  sfx("slowIn", null, 0.9);
}
// nothing can touch you now
const bodySafe = () => MOVE.safe > 0 || FIGHT.mercy > 0 || FIGHT.down > 0;
// how often you can dodge before you come down
const airMost = () => (skill("airtwo") ? 2 : 1);
// spend a mark of breath; false when you have none
function breathTake(n = 1) {
  if (FIGHT.breath < n - 0.02) return (sfx("noBreath", null, 0.5), false);
  FIGHT.breath -= n;
  FIGHT.calm = MOVE_SET.breath.wait;
  return true;
}
// the way you press, in the world; written into MOVE.dx, dz. False when you press nothing
function moveWish() {
  const l = len2(INPUT.f, INPUT.s);
  if (l < 0.25) return false;
  const c = Math.cos(BODY.yaw),
    q = Math.sin(BODY.yaw);
  MOVE.dx = (c * INPUT.f - q * INPUT.s) / l;
  MOVE.dz = (q * INPUT.f + c * INPUT.s) / l;
  return true;
}
// ---- what the keys ask for ----
// a dodge the way you press (nothing pressed: back); in the air only when you have learned it
function moveDodge() {
  const M = MOVE,
    b = BODY;
  if (!FIGHT.on || FIGHT.down || M.kind === "dodge" || (M.kind === "airdodge" && M.t < 0.12) || M.rest > 0 || b.pose)
    return false;
  if (GRAB.f) grabLoose();
  if (ironSwap()) return true; // (Change places)
  const storm = GREAT.on === "storm"; // (the Runner's great skill: the air is yours, and nothing costs breath)
  if (!b.ground && !storm && (!M.airLeft || !skill("airstep"))) return false;
  if (!storm && !breathTake()) return false;
  M.last = FIGHT.t;
  if (!moveWish()) ((M.dx = -Math.cos(b.yaw)), (M.dz = -Math.sin(b.yaw)));
  dodgeBegins();
  const late = typeof dangerSoon === "function" && dangerSoon(MOVE_SET.slow.gap, MOVE_SET.slow.soon);
  M.kind = b.ground ? "dodge" : "airdodge";
  M.t = 0;
  M.safe = MOVE_SET.dodge.safe;
  M.side = -M.dx * Math.sin(b.yaw) + M.dz * Math.cos(b.yaw);
  if (!b.ground) ((M.airLeft = Math.max(0, M.airLeft - 1)), (b.vy = Math.max(b.vy, MOVE_SET.air.lift)));
  else M.dipV -= 0.75;
  FIGHT.stats.dodges++;
  sfx("dodge", null, 0.9);
  if (late) slowStart();
  return true;
}
// down on one hip while running
function moveSlide() {
  const M = MOVE,
    b = BODY,
    v = len2(b.vx, b.vz);
  if (!FIGHT.on || FIGHT.down || b.pose || GRAB.f) return false;
  if (!b.ground) return moveDrop();
  if (M.kind === "slide" || v < 2.7 * lerp(1, 1.3, b.legs || 0)) return false; // (faster than you walk)
  if (!skill("longslide") && !breathTake(0.5)) return false;
  M.kind = "slide";
  M.t = 0;
  M.dx = b.vx / v;
  M.dz = b.vz / v;
  M.go = Math.max(v, MOVE_SET.slide.speed);
  M.side = 0;
  M.rammed = 0;
  sfx("slide", null, 0.8);
  if (skill("slideload") && GUN.id && GUN.load[GUN.id] < gunNow().load && ammoLeft(GUN.id) > 0) {
    // (the gun loads itself against your hip)
    GUN.load[GUN.id] += ammoDraw(GUN.id, gunNow().load - GUN.load[GUN.id]);
    if (GUN.state === "reload") ((GUN.state = "ready"), (GUN.t = 0));
    GUN.riseV -= 1.6;
    sfx("cellIn", null, 0.9);
    sfx("blockShut", null, 0.7);
  }
  return true;
}
// from the air straight down: whoever stands near where you land loses their feet
function moveDrop() {
  const M = MOVE;
  if (!skill("drop") || M.kind === "drop" || M.air < 0.1 || !breathTake()) return false;
  M.kind = "drop";
  M.t = 0;
  BODY.vy = 1.2;
  sfx("dodge", null, 0.8);
  return true;
}
function dropLand() {
  const b = BODY,
    far = MOVE_SET.drop.far;
  let n = 0;
  for (const f of FOES.list) {
    const x = f.p.x - b.x,
      z = f.p.z - b.z,
      d = len2(x, z) || 1;
    if (f.dead || f.off || d > far) continue;
    n++;
    vset(DROPD, x / d, 0, z / d);
    foeStagger(f, DROPD, 3);
    foeHurt(f, 1.5, DROPD, f.p.neck.p, false);
  }
  for (const s of FOES.shots) if (s.on && len2(s.x - b.x, s.z - b.z) < far) foeShotEnd(s, true);
  for (let i = 0; i < 14; i++)
    fxSpark(
      b.x + Math.cos(i * 0.45) * 0.7,
      b.y + 0.06,
      b.z + Math.sin(i * 0.45) * 0.7,
      Math.cos(i * 0.45) * 5,
      1.4,
      Math.sin(i * 0.45) * 5,
      1.6,
      0.4,
    );
  MOVE.dipV -= 2.2;
  MOVE.safe = Math.max(MOVE.safe, 0.25);
  sfx("slam", null, 1);
  foesHear(b.x, b.z, 16);
  if (n) lean("leap.down", n);
  // Down and up again
  if (n && skill("bounce")) (moveShove(0, 6.2, 0), (MOVE.air = 0.13), (FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + 1)));
}
const DROPD = v3();
// the Gate's own: a run behind its plate the way you look. It fires by itself into whoever you run into
function moveCharge() {
  const M = MOVE,
    b = BODY;
  if (!FIGHT.on || FIGHT.down || M.kind === "charge" || M.kind === "dodge" || b.pose || GRAB.f || !breathTake()) return false;
  if (GUN.state === "reload" && GUN.load.gate < 1) GUN.state = "ready";
  M.kind = "charge";
  M.t = 0;
  M.bowled = [];
  M.high = !b.ground && skill("doorfall");
  M.dx = Math.cos(b.yaw);
  M.dz = Math.sin(b.yaw);
  M.side = 0;
  M.dipV -= 0.5;
  sfx("charge2", null, 1);
  return true;
}
// Through the roof: a charge that began in the air ends like the Hammer
function chargeFall() {
  MOVE.high = false;
  if (BODY.y > 0.12) return ((MOVE.kind = "drop"), (MOVE.t = 0.12), void (BODY.vy = -MOVE_SET.drop.speed));
  dropLand();
}
// All of them: the charge leans toward the next one in front who is still standing (they step aside)
function chargeAim(dt) {
  const M = MOVE,
    b = BODY;
  let best = 5, bx = 0, bz = 0; // prettier-ignore
  for (const f of FOES.list) {
    const x = f.p.x - b.x, z = f.p.z - b.z, d = len2(x, z); // prettier-ignore
    if (f.dead || f.off || M.bowled.includes(f) || d > best || d < 0.3 || x * M.dx + z * M.dz < d * 0.72) continue;
    ((best = d), (bx = x / d), (bz = z / d));
  }
  if (best === 5) return;
  const k = Math.min(1, dt * 11), l = len2(M.dx + (bx - M.dx) * k, M.dz + (bz - M.dz) * k) || 1; // prettier-ignore
  M.dx = (M.dx + (bx - M.dx) * k) / l;
  M.dz = (M.dz + (bz - M.dz) * k) / l;
}
// one step of the charge; true while it runs on
function chargeStep(dt) {
  const M = MOVE,
    b = BODY,
    S = MOVE_SET.charge;
  if (M.t > S.time) return (M.high && chargeFall(), false);
  const v = S.speed * (1 - 0.35 * (M.t / S.time) ** 2);
  b.vx = M.dx * v;
  b.vz = M.dz * v;
  if (skill("bowl")) chargeAim(dt);
  if (skill("door"))
    for (const s of FOES.shots) {
      // (nothing comes through the plate)
      const x = s.x - b.x,
        z = s.z - b.z,
        d = len2(x, z);
      if (s.on && d < 1.3 && x * M.dx + z * M.dz > d * 0.35) (foeShotEnd(s, true), lean("run.into"));
    }
  for (const f of FOES.list) {
    const x = f.p.x - b.x,
      z = f.p.z - b.z,
      d = len2(x, z);
    if (f.dead || f.off || d > 1.25 || x * M.dx + z * M.dz < d * 0.55) continue;
    vset(DROPD, M.dx, 0, M.dz);
    b.pitch += (Math.atan2(f.p.chest.p[1] + 0.12 - b.y - 1.6, d) - b.pitch) * 0.8;
    if (M.bowled && M.bowled.includes(f)) continue;
    const bowl = skill("bowl"),
      full = GUN.id === "gate" && GUN.load.gate > 0 && !(bowl && M.bowled.length);
    if (full) gunFire(gunNow());
    else (foeHurt(f, 2, DROPD, f.p.chest.p, false), lean("run.into"));
    if (!f.dead) foeStagger(f, DROPD, 3.6);
    if (skill("skittle")) foeBall(f, DROPD);
    GUN.load.gate = Math.min(GUNS.gate.load, GUN.load.gate + (full ? 1 : 2)); // (who you run into pays for the next load)
    M.safe = 0.3;
    M.dipV -= 0.8;
    if (bowl) {
      // (All of them: on to the next in the row)
      M.bowled.push(f);
      M.t = Math.min(M.t, S.time * 0.45);
      f.body.at[0] = f.body.at[2] = -99;
      foeBall(f, DROPD);
      lean("run.into");
      continue;
    }
    b.vx *= 0.15;
    b.vz *= 0.15;
    if (M.high) chargeFall();
    return false;
  }
  return true;
}
// a wall within reach of a foot, in the air: which way it faces, into MOVE.nx, nz
function wallNear() {
  const b = BODY;
  let best = 0.62;
  vset(EYEP, b.x, b.y + 0.7, b.z);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    vset(DROPD, Math.cos(a), 0, Math.sin(a));
    const d = stillRay(EYEP, DROPD, 0.7);
    if (d < best) ((best = d), (MOVE.nx = -DROPD[0]), (MOVE.nz = -DROPD[2]));
  }
  return best < 0.62;
}
function wallKick() {
  const b = BODY,
    M = MOVE,
    into = b.vx * M.nx + b.vz * M.nz;
  // (along the wall you keep your speed, into it turns to away from it)
  b.vx += M.nx * (3.6 - Math.min(0, into));
  b.vz += M.nz * (3.6 - Math.min(0, into));
  b.vy = 4.7;
  M.kind = "";
  M.air = 0.13;
  M.airLeft = airMost();
  M.dipV += 0.4;
  M.side = -M.nx * Math.sin(b.yaw) + M.nz * Math.cos(b.yaw);
  M.leanV += M.side * 22;
  sfx("land", null, 0.7);
  sfx("leap", null, 0.9);
  FIGHT.kicks = (FIGHT.kicks || 0) + 1;
  return true;
}
// The wall is a floor: in the air beside a wall you run on along it, for a second and a half. True while it holds
function wallRun(dt) {
  const b = BODY,
    M = MOVE;
  if (!skill("wallrun") || M.air < 0.12 || INPUT.f < 0.3 || M.wallT > 1.5 || !wallNear()) return false;
  const along = b.vx * -M.nz + b.vz * M.nx, way = along < 0 ? -1 : 1, v = Math.max(5.4, Math.abs(along)); // prettier-ignore
  if (Math.abs(along) < 1.6) return false;
  b.vx = -M.nz * way * v - M.nx * 0.5;
  b.vz = M.nx * way * v - M.nz * 0.5;
  b.vy += (0.35 - b.vy) * Math.min(1, 9 * dt) + 14 * dt;
  M.airLeft = airMost();
  M.wallT = (M.wallT || 0) + dt;
  // (you lean away from it)
  M.leanTo = (M.nx * -Math.sin(b.yaw) + M.nz * Math.cos(b.yaw)) * 1.2;
  if ((M.wallStep = (M.wallStep || 0) + v * dt) > 1.05) ((M.wallStep = 0), sfx("step", null, 1), (M.dipV -= 0.25));
  return true;
}
function moveLeap() {
  const M = MOVE,
    b = BODY,
    L = MOVE_SET.leap;
  if (!FIGHT.on || FIGHT.down || b.pose) return false;
  if (!b.ground && M.air > 0.12 && skill("wallkick") && wallNear()) return wallKick();
  if (!b.ground && M.air > 0.12 && skill("ride") && GUN.id === "maul") return true; // (held: you ride on its pressure)
  if (!b.ground && M.air > 0.12) return moveDodge(); // (a second press in the air: the dodge)
  if (M.kind === "dodge" && M.t < 0.1) return false;
  if (GRAB.f) return false;
  const v = len2(b.vx, b.vz);
  if (moveWish() && v > 0.5) {
    const s = M.kind === "slide" ? Math.max(v, 5) : Math.max(v, INPUT.run ? L.far : 2.6);
    b.vx = MOVE.dx * s;
    b.vz = MOVE.dz * s;
  }
  M.kind = "";
  b.vy = L.up;
  b.y += 0.05;
  feelHop(0.05);
  b.ground = false;
  M.air = 0.001;
  sfx("leap", null, 0.8);
  return true;
}
// thrown: by a gun's push, by a blow. In the air all of it, on the ground your boots hold some
function moveShove(x, y, z) {
  const b = BODY;
  b.vx += x;
  b.vz += z;
  if (y > 1.5 || (!b.ground && y)) {
    b.vy = Math.max(b.vy, 0) + y;
    if (b.ground) ((b.y += 0.05), feelHop(0.05), (b.ground = false), (MOVE.air = 0.001));
  }
}
// ---- one step of your body ----
function movesStep(dt) {
  const b = BODY,
    M = MOVE,
    S = MOVE_SET;
  M.was.dip = M.dip;
  M.was.lean = M.lean;
  M.was.wide = M.wide;
  if (!FIGHT.on) return;
  if (FIGHT.down) ((INPUT.f = INPUT.s = 0), (INPUT.low = true));
  M.safe = Math.max(0, M.safe - dt);
  M.rest = Math.max(0, M.rest - dt);
  M.t += dt;
  if (INPUT.to && INPUT.to !== M.to) return void (M.kind = ""); // (a hand is taking you to a thing)
  weightStep(dt);
  if (GREAT.heavy > 0 || GREAT.on === "mine") INPUT.run = false; // (what Meteor costs; and The room is mine)
  let own = false;
  const pit = b.y < fightFloor(b.x, b.z) - 0.3;
  if (b.ground) {
    if (M.air > 0.05 && M.kind !== "great") {
      // your feet are on it (how your knees give: 66)
      const hard = clamp((-M.vy - 1.5) / 5, 0, 1);
      sfx("land", null, 0.5 + hard * 0.5);
      if (M.kind === "airdodge") M.kind = "";
      if (M.kind === "drop") ((M.kind = ""), dropLand());
    }
    M.air = 0;
    M.airLeft = airMost();
    M.pushed = false;
    M.wallT = 0;
    // where you stood a moment ago: that is where a fall puts you back
    if (!pit && (M.okT = (M.okT || 0) + dt) > 0.28) ((M.okT = 0), vcopy(M.ok, M.ok2), vset(M.ok2, b.x, b.y, b.z));
  } else M.air += dt;
  M.vy = b.vy;
  if (M.kind === "dodge" || M.kind === "airdodge") {
    const D = M.kind === "dodge" ? S.dodge : S.air,
      u = M.t / D.time;
    if (u >= 1) ((M.kind = ""), (M.rest = S.dodge.rest));
    else {
      const v = D.speed * (1 - 0.62 * u * u);
      b.vx = M.dx * v;
      b.vz = M.dz * v;
      if (!b.ground) b.vy += 7 * dt; // (it carries you a moment)
      dodgeStep();
      own = true;
    }
  } else if (M.kind === "slide") {
    const far = skill("longslide") && (KEYS.KeyC || (PLAYWITH.now === "pad" ? padHeld(1) : PLAYWITH.low)), // (Never get up: as long as you hold it)
      u = far ? 0.2 : M.t / S.slide.time;
    M.go = far ? Math.max(5.6, M.go - 1.2 * dt) : Math.max(S.slide.end, M.go - (2.2 + 5.5 * u) * dt);
    if (far && len2(b.vx, b.vz) < 1.2 && M.t > 0.3) M.kind = ""; // (a wall)
    if (u >= 1 || !b.ground || M.go <= S.slide.end + 0.01) M.kind = "";
    else {
      // you can lean it a little to the side
      const s = clamp(INPUT.s, -1, 1) * (far ? 3 : 1.5) * dt,
        x = M.dx - M.dz * s,
        z = M.dz + M.dx * s,
        l = len2(x, z);
      M.dx = x / l;
      M.dz = z / l;
      b.vx = M.dx * M.go + (M.pushX || 0);
      b.vz = M.dz * M.go + (M.pushZ || 0);
      INPUT.low = true;
      own = true;
      if (skill("ram") && !M.rammed)
        for (const f of FOES.list) {
          // (your boots take their legs away)
          const x = f.p.x - b.x,
            z = f.p.z - b.z;
          if (f.dead || f.off || len2(x, z) > 1.05 || x * M.dx + z * M.dz < 0) continue;
          M.rammed = 1;
          vset(DROPD, M.dx, 0, M.dz);
          foeStagger(f, DROPD, 2.2);
          f.wait += 0.9;
          foeHurt(f, 1.5, DROPD, f.p.pelvis.p, true);
          lean("run.into");
        }
    }
  } else if (M.kind === "charge") {
    if (chargeStep(dt)) own = true;
    else if (M.kind === "charge") M.kind = "";
  } else if (M.kind === "great") {
    if (greatStep(dt)) own = true;
    else M.kind = "";
  } else if (M.kind === "drop") {
    if (M.t > 0.12) b.vy = -MOVE_SET.drop.speed;
    b.vx *= 0.96;
    b.vz *= 0.96;
    own = true;
  }
  if (!b.ground && !own) {
    // hang: with your breath held, or your eye along the gun, you hang in the air
    if (GREAT.on === "storm") b.vy = Math.max(b.vy, -0.35);
    else if ((GUN.held || GUN.ads) && skill("hang")) b.vy = Math.max(b.vy, -0.25 - 0.1 * b.vy) + 13.2 * dt;
    // the Rammer's last: the Maul's pressure carries you while you hold Leap
    if (
      GUN.id === "maul" &&
      skill("ride") &&
      M.air > 0.2 &&
      (KEYS.Space || M.leapHeld) &&
      GUN.load.maul > 0 &&
      GUN.state === "ready"
    ) {
      b.vy += ((b.y > 1.7 ? 0 : 2.3) - b.vy) * 5 * dt + 14 * dt;
      if ((M.rideT = (M.rideT || 0) + dt) > 0.085) {
        M.rideT = 0;
        GUN.load.maul--;
        fxSpark(b.x, b.y + 0.2, b.z, -b.vx * 0.3, -7, -b.vz * 0.3, 2.5, 0.3);
        gunKick(gunNow().kick, 0.35);
        sfx("maul", null, 0.45);
        foesHear(b.x, b.z, 24);
      }
    }
  }
  if (!own && !b.ground && wallRun(dt)) own = true;
  if (!own && !b.ground) {
    // in the air you keep your speed; you can only bend it
    if (moveWish()) {
      const v = Math.max(3.4, len2(b.vx, b.vz)),
        x = M.dx * v - b.vx,
        z = M.dz * v - b.vz,
        l = len2(x, z),
        k = l > 1e-6 ? Math.min(1, (S.air.steer * dt) / l) : 0;
      b.vx += x * k;
      b.vz += z * k;
    }
    own = true;
  }
  if (own && M.kind !== "slide" && GRAB.f) grabLoose();
  b.glide = M.kind ? 1 : b.ground ? 0 : 1;
  if (own) {
    M.to[0] = b.vx;
    M.to[1] = b.vz;
    INPUT.to = M.to;
  } else if (INPUT.to === M.to) INPUT.to = null;
  // the head's own spring
  M.dipV += (-M.dip * 260 - M.dipV * 23) * dt;
  M.dip = clamp(M.dip + M.dipV * dt, -0.2, 0.12);
  const tip = M.kind === "dodge" || M.kind === "airdodge" ? M.side * 1.5 * (1 - M.t / 0.34) : M.leanTo;
  M.leanTo = 0;
  M.leanV += ((tip - M.lean) * 210 - M.leanV * 21) * dt;
  M.lean += M.leanV * dt;
  M.wide += ((M.kind === "charge" ? 2 : M.kind ? 1 : 0) - M.wide) * (1 - Math.exp(-9 * dt));
  // breath comes back
  FIGHT.calm = Math.max(0, (FIGHT.calm || 0) - dt);
  if (!FIGHT.calm) FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + dt / stageNow().back);
  // over the edge: it hurts, and you are back where you last stood
  // (on the bottom too: a hand that was taking you to a thing can walk you in, and lets go down there)
  if (pit && (!b.ground || b.y < -2.4) && !b.falling) b.falling = 0.001;
  if (b.falling && (b.falling += dt) > 0.05 && ((pit && b.y < -2.4) || (b.ground && pit))) {
    fightHurt(1, null, true);
    const yaw = b.yaw,
      p = b.pitch;
    M.kind = "";
    if (FIGHT.hp > 0) (bodyPlace(M.ok[0], M.ok[2], yaw), (b.y = b.old[1] = M.ok[1]), (b.pitch = p));
    b.falling = 0;
    M.fell = 0.9;
  } else if (!pit) b.falling = 0;
}
// what all this does to your eyes: small, and less with the setting "Head movement"
function movesCam(C) {
  if (!FIGHT.on) return;
  const k = SET.bob,
    M = MOVE,
    t = BODY.fresh ? 1 : clamp(rest / STEP, 0, 1);
  C.eye[1] += lerp(M.was.dip, M.dip, t) * (0.35 + 0.65 * k);
  peekCam(C);
  C.roll += lerp(M.was.lean, M.lean, t) * 0.028 * k - 0.02 * smooth(clamp(GUN.slide, 0, 1)) * k;
  C.fov += (lerp(M.was.wide, M.wide, t) * 0.05 - (1 - PACES.world) * 0.05) * k;
  if (M.fell > 0) C.fade = clamp(1 - M.fell * 1.3, 0, 1);
  if (typeof gunsCam === "function") gunsCam(C, k);
  if (FIGHT.down > 0) {
    // on the floor, on your side
    const u = smooth(clamp(FIGHT.down / 0.7, 0, 1));
    C.eye[1] = lerp(C.eye[1], BODY.y + 0.22, u);
    C.roll = lerp(C.roll, 1.1 * (0.3 + 0.7 * k), u);
    C.fade = clamp(1.9 - FIGHT.down * 0.75, 0, 1);
  }
  if (FIGHT.hurt > 0) C.pitch -= FIGHT.hurt * 0.03 * k * Math.sin(FIGHT.hurt * 9);
}
// ---- keys, mouse, pad ----
// a key goes down; true when the fight has used it
function fightKey(code) {
  if (!PLAYING) return false;
  if (code === "KeyK") return (uiOpen("skills"), true); // (everywhere, not only in a fight)
  if (!FIGHT.on) return false;
  if (FIGHT.down > 1.2) return (fightAgain(), true);
  const now = performance.now();
  if (code === "KeyA" || code === "KeyD" || code === "KeyS") {
    if (MOVE.tap === code && now - MOVE.tapAt < 260) ((KEYS[code] = true), inputRead(), askBody("dodge"), (MOVE.tap = ""));
    else ((MOVE.tap = code), (MOVE.tapAt = now));
    return false;
  }
  if (code === "Space") return (inputRead(), askBody("leap"), true); // (66b: a little too early still counts)
  if (code === "KeyQ") return (inputRead(), askBody("dodge"), true);
  if (code === "KeyC") return (moveSlide(), false);
  if (code === "KeyE" && fightUse()) return true;
  if (code === "KeyG") return (cloudMake(), true);
  if (code === "KeyV" || code === "KeyH") return (ironKey(true), true); // (V turns the view, 37: then H comes here)
  if (code === "KeyX" && voiceKey()) return true;
  if (code === "KeyT" && !GEAR.hand && greatKey()) return true;
  return typeof gunKey === "function" && gunKey(code);
}
// ---- getting hurt ----
// n marks less, from the point `at` (or nowhere); `sure`: nothing saves you from it. True when it landed
function fightHurt(n, at, sure) {
  if ((bodySafe() && !sure) || FIGHT.down) return false;
  FIGHT.hp = Math.max(0, FIGHT.hp - n);
  FIGHT.stats.hits += n;
  FIGHT.mercy = 0.8;
  FIGHT.hurt = Math.max(FIGHT.hurt, Math.min(1, 0.35 + n * 0.9));
  FIGHT.from = at ? Math.atan2(at[2] - BODY.z, at[0] - BODY.x) : null;
  if (at && len2(at[2] - BODY.z, at[0] - BODY.x) > 0.1) hurtFrom(n);
  MOVE.dipV -= Math.min(0.6, 0.15 + n * 0.5);
  sfx("hurt", null, Math.min(1, 0.45 + n * 0.6));
  if (FIGHT.hp <= 0) {
    FIGHT.down = 0.001;
    MOVE.kind = "";
    KEYS.Mouse0 = false;
    sfx("fall", null, 1);
  }
  return true;
}
// where the last blows came from: three red arcs round the middle of the picture, each on the side of its blow, wider the worse it was
const HURTS = [0, 1, 2].map(() => ({ a: 0, k: 0, n: 0 }));
function hurtFrom(n) {
  let h = HURTS[0];
  for (const q of HURTS) if (q.k < h.k) h = q;
  for (const q of HURTS) if (q.k > 0 && Math.abs(turnTo(q.a, FIGHT.from)) < 0.35) h = q; // (from the same side: the same arc, wider)
  h.n = Math.min(2, h.k > 0 ? h.n + n : n);
  h.a = FIGHT.from;
  h.k = 1.25;
}
// up again after a lost fight: the place as it was
function fightAgain() {
  FIGHT.down = 0;
  PACES.slow = 0;
  if (PLACE.again) return PLACE.again(); // (a place that puts you back at its last door by itself)
  placeStart(PLACE.id);
}
// ---- the marks on the screen ----
const FHUD = { el: null, was: "" };
function fightHud() {
  let e = FHUD.el;
  if (!e) {
    const style = document.createElement("style");
    style.textContent = `
#fight { left: 0; top: 0; width: 100%; height: 100% }
#fight .row { position: absolute; left: 3.2vmin; display: flex; gap: 6px }
#fight .hp { bottom: 5vmin } #fight .br { bottom: 3.2vmin }
#fight i { display: block; background: rgb(12 12 18 / .72); box-shadow: 0 0 0 1px rgb(0 0 0 / .8); overflow: hidden }
#fight .hp i { width: 30px; height: 9px; transform: skewX(-18deg) } #fight .br i { width: 22px; height: 4px; transform: skewX(-18deg) }
#fight i b { display: block; height: 100%; transform-origin: 0 50%; background: rgb(236 218 190) } #fight .br b { background: rgb(240 150 78) }
#fight .low .hp b { background: rgb(226 74 44) }
#fight .veil { position: absolute; inset: 0; opacity: 0 }
#fight .hurt { background: radial-gradient(ellipse at center, transparent 45%, rgb(150 26 14 / .75) 105%) }
#fight .slow { background: radial-gradient(ellipse at center, transparent 40%, rgb(18 40 74 / .8) 110%) }
#fight .word.tip { top: 88%; font-size: 1.05em } #fight .sign { position: absolute; left: 50%; top: 50%; width: 0; height: 0; opacity: 0 }
#fight .sign::before { content: ""; position: absolute; left: -90px; top: -40vmin; width: 180px; height: 22px; background: rgb(255 128 48); clip-path: polygon(0 100%, 14% 30%, 50% 0, 86% 30%, 100% 100%, 82% 62%, 50% 38%, 18% 62%) }
#fight .sign.blow::before { background: rgb(255 66 36); height: 34px }
#fight .from { position: absolute; left: 50%; top: 50%; width: 46vmin; height: 46vmin; margin: -23vmin; border-radius: 50%; box-sizing: border-box; opacity: 0; border: 1.5vmin solid rgb(255 60 34); -webkit-mask: conic-gradient(from calc(var(--w) * -1), transparent, #000 calc(var(--w) * .7), #000 calc(var(--w) * 1.3), transparent calc(var(--w) * 2)); mask: conic-gradient(from calc(var(--w) * -1), transparent, #000 calc(var(--w) * .7), #000 calc(var(--w) * 1.3), transparent calc(var(--w) * 2)) }
#fight .hit.last { scale: 1.8; }
#fight .hit { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px; opacity: 0; background: linear-gradient(45deg, transparent 46%, #ffe3b4 46% 54%, transparent 54%), linear-gradient(-45deg, transparent 46%, #ffe3b4 46% 54%, transparent 54%); -webkit-mask: radial-gradient(circle, transparent 5px, #000 5.5px); mask: radial-gradient(circle, transparent 5px, #000 5.5px) }
#fight .word { position: absolute; left: 0; right: 0; top: 44%; text-align: center; font-size: 1.25em }
#fbtn { inset: 0; pointer-events: none } #hud.fighting #tuse { right: 184px; bottom: 92px } #hud.fighting #tuse2 { right: 184px; bottom: 156px }
#fbtn button { position: absolute; padding: 0; pointer-events: auto; width: 62px; height: 62px; border-radius: 50%; background: rgb(12 12 18 / .5); border: 1px solid rgb(236 232 225 / .35); text-align: center; font-size: 12px }`;
    document.head.append(style);
    e = document.createElement("div");
    e.id = "fight";
    e.innerHTML = `<div class="veil slow"></div><div class="veil hurt"></div>${'<div class="sign"></div>'.repeat(4)}${'<div class="from"></div>'.repeat(3)}<div class="hit"></div>
<div class="row hp"></div><div class="row br"></div><div class="word" hidden></div>`;
    $("hud").prepend(e);
    const T = document.createElement("div");
    T.id = "fbtn";
    T.hidden = true;
    // [words, from the right, from below, how big, pressed, let go, drag on it to look round]
    const up0 = () => fightMouse(0, false),
      up2 = () => fightMouse(2, false);
    FHUD.btn = {};
    for (const [name, right, bottom, size, press, up, drag] of [
      ["Shoot", 22, 88, 76, () => fightMouse(0, true), up0, true],
      ["Trick", 24, 174, 60, () => fightMouse(2, true), up2, true],
      ["Dodge", 112, 90, 62, () => (inputRead(), askBody("dodge"))],
      ["Leap", 112, 20, 62, () => ((MOVE.leapHeld = true), inputRead(), askBody("leap")), () => (MOVE.leapHeld = false)],
      ["Gun", 98, 162, 50, () => gunNext()],
      ["Load", 184, 20, 50, () => askHand("load")],
      ["Iron", 160, 164, 50, () => ironKey(true), () => ironKey(false)],
      ["Cloud", 87, 250, 50, () => cloudMake()],
      ["Grab", 252, 20, 62, () => fightUse()],
      ["Voice", 151, 232, 50, () => voiceKey()],
      ["Great", 216, 222, 58, () => greatKey()],
    ]) {
      const b = (FHUD.btn[name] = document.createElement("button"));
      b.textContent = name;
      b.style.cssText = `right:${right}px;bottom:${bottom}px;width:${size}px;height:${size}px`;
      b.addEventListener("pointerdown", ev => {
        ev.preventDefault();
        if (FIGHT.down > 1.2) return fightAgain();
        press();
        if (drag && !PLAYWITH.view) PLAYWITH.view = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; // (10-main turns your head with it from here on)
      });
      if (up) for (const n of ["pointerup", "pointercancel"]) b.addEventListener(n, up);
      T.append(b);
    }
    $("tlow").addEventListener("pointerdown", () => FIGHT.on && moveSlide());
    $("thumbs").append(T);
    const q = s => e.querySelector(s);
    FHUD.el = e;
    Object.assign(FHUD, {
      hp: q(".hp"),
      br: q(".br"),
      hurt: q(".hurt"),
      slow: q(".slow"),
      signs: [...e.querySelectorAll(".sign")],
      from: [...e.querySelectorAll(".from")],
      hit: q(".hit"),
      word: q(".word"),
      pads: T,
    });
  }
  e.hidden = !FIGHT.on;
  if (FHUD.pads.hidden !== !FIGHT.on) ((FHUD.pads.hidden = !FIGHT.on), $("hud").classList.toggle("fighting", FIGHT.on));
  if (!FIGHT.on) return;
  const marks = (box, n, have) => {
      if (box.children.length !== n) box.innerHTML = "<i><b></b></i>".repeat(n);
      for (let i = 0; i < n; i++) {
        const v = Math.round(clamp(have - i, 0, 1) * 20) / 20,
          c = box.children[i].firstChild;
        if (c.v !== v) c.style.transform = `scaleX(${(c.v = v)})`;
      }
    },
    fade = (x, v) => {
      v = Math.round(v * 25) / 25;
      if (x.v !== v) x.style.opacity = x.v = v;
    };
  marks(FHUD.hp, FIGHT.max, FIGHT.hp);
  marks(FHUD.br, FIGHT.most, FIGHT.breath);
  if (typeof stealthHud === "function") stealthHud();
  if (FHUD.lowWas !== FIGHT.hp < 2) e.classList.toggle("low", (FHUD.lowWas = FIGHT.hp < 2));
  fade(FHUD.hurt, Math.max(FIGHT.hurt * 0.9, FIGHT.hp < 2 ? 0.28 : 0));
  fade(FHUD.slow, (1 - PACES.world) * 0.9);
  fade(FHUD.hit, Math.max(FIGHT.mark || 0, IMPACT.big));
  if (FHUD.bigWas !== IMPACT.big > 0) FHUD.hit.classList.toggle("last", (FHUD.bigWas = IMPACT.big > 0));
  if (PLAYWITH.now === "touch") {
    const B = FHUD.btn;
    hudShow(B.Trick, !!GRAB.f || !!(GUN.id && gunNow().trick));
    hudShow(B.Gun, GUN.have && GUN.have.length > 1);
    hudShow(B.Iron, skill("iron"));
    hudShow(B.Cloud, skill("cloud"));
    hudShow(B.Voice, skill("voice") || skill("feud") || skill("dark") || skill("unload") || skill("headcount"));
    const great = greatNow();
    hudShow(B.Great, !!great);
    if (great)
      hudText(
        B.Great,
        { storm: "Storm", meteor: "Meteor", blind: "Dark", stop: "Stop", wall: "Wall", mine: "Mine", enough: "Enough" }[great],
      );
    B.Great.style.opacity = GREAT.rest > 0 ? 0.35 : 1;
    hudShow(B.Grab, !!GRAB.f || !!GRAB.can);
    hudText(B.Grab, GRAB.f ? "Choke" : "Grab");
    hudText(B.Trick, GRAB.f ? "Throw" : ARM_TRICK[GUN.id] || "");
    const g = GUN.id && gunNow(), slot = g && g.slot; // prettier-ignore
    hudText(B.Shoot, slot === "throw" ? "Throw" : slot === "hand" ? "Hit" : "Shoot");
    hudShow(B.Load, !!g && !slot && !!g.reload);
  }
  // the marks at the edge: someone you can't see is about to strike or shoot (22-foes fills FIGHT.signs)
  for (let i = 0; i < 4; i++) {
    const s = FHUD.signs[i],
      g = FIGHT.signs && FIGHT.signs[i],
      v = g ? g.k : 0;
    fade(s, v);
    if (v > 0) ((s.style.transform = `rotate(${Math.round((g.a * 180) / Math.PI)}deg)`), s.classList.toggle("blow", !!g.blow));
  }
  // where you were hit from; it turns with you
  for (let i = 0; i < 3; i++) {
    const h = HURTS[i],
      s = FHUD.from[i];
    fade(s, Math.min(1, h.k * 1.6) * 0.95);
    if (h.k <= 0) continue;
    const d = Math.round((turnTo(BODY.yaw, h.a) * 180) / Math.PI),
      w = Math.round(17 + 16 * h.n);
    if (s.at !== d) s.style.transform = `rotate(${(s.at = d)}deg)`;
    if (s.wide !== w) s.style.setProperty("--w", `${(s.wide = w)}deg`);
  }
  const word =
    FIGHT.down > 1.2
      ? PLAYWITH.now === "pad"
        ? "You are down. Press any button to try again."
        : "You are down. Press any key to try again."
      : FIGHT.won > 1.2 && !PLACE.again
        ? "The hold is quiet."
        : typeof grabWord === "function"
          ? grabWord()
          : "";
  if (FHUD.wordWas !== word)
    ((FHUD.word.textContent = FHUD.wordWas = word),
      (FHUD.word.hidden = !word),
      FHUD.word.classList.toggle("tip", !!GRAB.f || !!GRAB.can || !!GRAB.next));
}
// ---- the clock of a fight ----
// a place with fighting in it: called while it is built, adds the lamps and moving things the fight needs. P: the place's object
function fightReady(P) {
  FIGHT.next = P;
  P.fight = true;
  if (typeof gunsReady === "function") gunsReady(P);
  if (typeof foesReady === "function") foesReady(P);
  if (typeof steamReady === "function") steamReady(P);
  if (typeof ironReady === "function") ironReady(P);
  wreckReady(P);
}
// gentle help with aiming, for thumbs and sticks only: while you shoot or turn, your look leans to who is nearly in its middle
const HELP = { yaw: 0, near: 0.17, pull: 1.2, mine: 0 }; // mine: which way you turn by yourself: it never works against you
function aimHelp(dt) {
  const b = BODY,
    by = turnTo(HELP.yaw, b.yaw),
    turned = Math.abs(by) > 0.0008;
  HELP.mine = turned ? Math.sign(by) : Math.abs(HELP.mine) < 0.4 ? 0 : HELP.mine * (1 - Math.min(1, dt * 5));
  HELP.yaw = b.yaw;
  if ((PLAYWITH.now !== "touch" && PLAYWITH.now !== "pad") || FIGHT.down || (!GUN.firing && !GUN.held && !turned)) return;
  let best = null,
    least = HELP.near;
  for (const f of FOES.list) {
    if (f.dead || f.off || f === GRAB.f || !f.line) continue;
    const a = Math.abs(turnTo(b.yaw, Math.atan2(f.p.z - b.z, f.p.x - b.x)));
    if (a < least) ((least = a), (best = f));
  }
  if (!best) return;
  const p = best.p,
    d = len2(p.x - b.x, p.z - b.z),
    pitch = Math.atan2(p.chest.p[1] + 0.1 - (b.y + lerp(WALK.eye, WALK.eyeLow, b.low)), d),
    k = HELP.pull * (1 - 0.6 * (least / HELP.near)) * dt;
  const off = turnTo(b.yaw, Math.atan2(p.z - b.z, p.x - b.x));
  if (off * HELP.mine >= 0) b.yaw += clamp(off, -k, k);
  if (Math.abs(pitch - b.pitch) < 0.3) b.pitch += clamp(pitch - b.pitch, -k * 0.7, k * 0.7);
  HELP.yaw = b.yaw;
}
// how high the floor is at (x, z): 0, unless the place has a lower one there (`deep`, 22)
function fightFloor(x, z) {
  const d = PLACE.deep && PLACE.deep(x, z);
  return d ? d[0] : 0;
}
// a fight's place has been opened (or left)
function fightOpen() {
  askDrop();
  for (const h of HURTS) h.k = 0;
  FIGHT.place = PLACE;
  FIGHT.on = !!PLACE.fight;
  FIGHT.most = stageNow().most;
  Object.assign(FIGHT, {
    hp: FIGHT.max,
    breath: FIGHT.most,
    mercy: 0,
    hurt: 0,
    down: 0,
    won: 0,
    t: 0,
    signs: null,
    mark: 0,
    stats: { hits: 0, shots: 0, dodges: 0, slow: 0 },
  });
  Object.assign(MOVE, {
    kind: "",
    last: -9,
    leapHeld: false,
    safe: 0,
    rest: 0,
    air: 0,
    airLeft: 1,
    dip: 0,
    dipV: 0,
    lean: 0,
    fell: 0,
  });
  Object.assign(PACES, { world: 1, you: 1, slow: 0, rest: 0, hold: false });
  BODY.glide = BODY.falling = 0;
  vset(MOVE.ok, BODY.x, BODY.y, BODY.z);
  vset(MOVE.ok2, BODY.x, BODY.y, BODY.z);
  if (INPUT.to === MOVE.to) INPUT.to = null;
  if (FIGHT.on) HANDS.wear = "day";
  if (typeof gunsOpen === "function") gunsOpen();
  if (typeof stealthOpen === "function") stealthOpen();
  if (typeof foesOpen === "function") foesOpen();
  skillsOpen();
}
// dt: the world's time (slowed); your own runs on with PACES.you
function fightTick(dt) {
  if (PLACE !== FIGHT.place) (fightOpen(), fightHud());
  if (!FIGHT.on) return;
  const mine = (dt / PACES.world) * PACES.you;
  FIGHT.t += dt;
  FIGHT.mercy = Math.max(0, FIGHT.mercy - mine);
  FIGHT.hurt = Math.max(0, FIGHT.hurt - mine * 1.9);
  for (let i = 0; i < 3; i++) if (HURTS[i].k > 0 && (!FIGHT.down || HURTS[i].k > 0.6)) HURTS[i].k -= mine; // (you fall: you go on seeing who it was)
  FIGHT.mark = Math.max(0, (FIGHT.mark || 0) - mine * 6);
  MOVE.fell = Math.max(0, MOVE.fell - mine);
  if (FIGHT.down) ((FIGHT.down += mine), (INPUT.f = INPUT.s = 0));
  askTick(mine);
  if (typeof foesTick === "function") foesTick(dt);
  if (typeof gunsTick === "function") gunsTick(dt, mine);
  if (typeof steamTick === "function") steamTick(dt);
  if (typeof stealthTick === "function") stealthTick(dt, mine);
  if (typeof ironTick === "function") ironTick(dt);
  skillsTick(dt, mine);
  aimHelp(mine);
  fightHud();
}
// sounds of the body
Object.assign(SFX, {
  dodge: k => {
    k.nz(0.2, 700, 2100, 0.2, "bandpass", 1.1, 0, 0.05);
    k.nz(0.09, 420, 160, 0.3, "lowpass", 0.8, 0.02);
    k.nz(0.12, 2600, 1200, 0.07, "bandpass", 2, 0.17);
  },
  charge2: k => {
    k.nz(0.42, 400, 1500, 0.34, "bandpass", 0.9, 0, 0.1);
    k.tone("sine", 88, 60, 0.3, 0.4, 0, 0.05);
  },
  slide: k => {
    k.nz(0.62, 1500, 480, 0.24, "bandpass", 0.9, 0, 0.05);
    k.nz(0.5, 4200, 2400, 0.06, "bandpass", 3, 0.03, 0.05);
    k.tone("sine", 92, 48, 0.12, 0.3);
  },
  leap: k => {
    k.nz(0.1, 900, 300, 0.2);
    k.nz(0.22, 500, 1500, 0.1, "bandpass", 1, 0.05, 0.08);
  },
  slowIn: k => {
    k.tone("sine", 210, 44, 0.75, 0.42);
    k.tone("sine", 640, 160, 0.5, 0.08);
    k.nz(0.7, 3000, 180, 0.16, "bandpass", 1.2, 0, 0.02);
  },
  noBreath: k => k.nz(0.14, 900, 600, 0.1, "bandpass", 2),
  hurt: k => {
    k.tone("sine", 130, 45, 0.2, 0.6);
    k.nz(0.12, 1800, 300, 0.4);
    k.tone("sawtooth", 320, 190, 0.16, 0.07, 0.02, 0.01, 900);
  },
  fall: k => {
    k.tone("sine", 90, 30, 0.4, 0.6, 0.35);
    k.nz(0.3, 700, 120, 0.4, "lowpass", 0.7, 0.35);
  },
});

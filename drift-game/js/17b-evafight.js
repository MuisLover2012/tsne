// ===== fighting on a spacewalk: raiders on the hull, and a suit that is all that keeps you alive =====
// Out here your gun works as on the deck (the same trigger, magazine, reload and aim; R / X on the deck is Y on a pad
// here, since X brakes), but every round pushes you back a little, and nothing slows you after. What shoots at you
// hits your space suit, all of it: the armour plates under the suit cut each hit by their rating, then the suit's
// integrity takes the rest. Health is never touched while the suit holds. When it reaches zero the suit is
// breached and your air goes out of the hole: you have EVAF.breach seconds to seal it (F or d-pad down, one suit
// sealant, EVAF.sealT seconds of work) or you die out there. Raiders are the same: a breached raider is dead.
// Fights are data (content/space/), started when you go out of an airlock whose level names one (airlock.fight).
const EVAF = {
  breach: 6, // seconds of air left once your suit is breached
  sealT: 1.2, // seconds it takes to slap sealant on a hole
  recoil: 0.05, // cells a second you're pushed back per point of a round's damage / 34
  range: 60, // how far your rounds reach
  bolt: 22, // raiders' bolts: cells a second
  boltDmg: 10, // (14 before: four hits breached a 50 suit)
  tell: 0.55, // the visor flares this long before a burst: time to move or take cover
  fireAtOnce: 2, // at most this many raiders flare or fire together
  jinkHit: 0.3, // chance a raider hit by you jinks away
  jinkAim: 0.7, // jinks a second while you hold your aim on one
  burst: [3, 0.13], // rounds a burst, seconds between them
  rest: [1.8, 3.2], // seconds between bursts
  miss0: 0.16, // a raider's aim error (radians) when it first sees you, settling to a third over `settle` seconds
  settle: 6,
  keep: [6, 11], // how far raiders like to hang off you
  push: 2.6, // raiders' jets
  dodge: 1.6, // a sideways kick when you hold your aim on one
  hitR: [0.3, 0.14], // body and visor, as spheres
  visorMul: 2, // a round through the visor
  drop: 0.3, // chance a dead raider's sealant can drifts free
};
const EVA_FIGHTS = {}; // data: content/space/*.js
// a fight, as data: { id, name, delay (s before they come), say (what you hear), foes: [{ at: [x,y,z], suit, look }] }
function addEvaFight(d) {
  EVA_FIGHTS[d.id] = d;
}
// raiders: what they look like, boxes in their own frame (x forward, y right, z up; origin at the chest)
const RAIDER_LOOKS = {
  scav: {
    // legs swing from the hips, the arms and gun pitch together from the shoulders, the head (and visor) turns
    anim: {
      legL: { p: [0, 0.075, -0.06], ax: [0, 1, 0], key: "legL" },
      legR: { p: [0, -0.075, -0.06], ax: [0, 1, 0], key: "legR" },
      arms: { p: [0, 0, 0.17], ax: [0, 1, 0], key: "aim" },
      head: { p: [0, 0, 0.29], ax: [0, 0, 1], key: "look" },
    },
    boxes: [
      [-0.08, 0.08, -0.13, -0.02, -0.48, -0.06, 3, "legL"],
      [0.08, 0.085, -0.12, -0.03, -0.3, -0.26, 19, "legL"],
      [-0.09, 0.11, -0.14, -0.01, -0.52, -0.46, 15, "legL"],
      [-0.08, 0.08, 0.02, 0.13, -0.48, -0.06, 3, "legR"],
      [0.08, 0.085, 0.03, 0.12, -0.3, -0.26, 19, "legR"],
      [-0.09, 0.11, 0.01, 0.14, -0.52, -0.46, 15, "legR"],
      [-0.1, 0.1, -0.16, 0.16, -0.06, 0.28, 3],
      [-0.11, 0.105, -0.165, 0.165, 0.08, 0.13, 20],
      [-0.24, -0.1, -0.12, 0.12, -0.02, 0.27, 15],
      [-0.26, -0.24, -0.08, -0.02, 0, 0.06, 27, "jet"],
      [-0.26, -0.24, 0.02, 0.08, 0, 0.06, 27, "jet"],
      [-0.09, 0.09, -0.09, 0.09, 0.29, 0.47, 13, "head"],
      [0.09, 0.1, -0.07, 0.07, 0.34, 0.43, 18, "head"],
      [-0.02, 0.02, 0.06, 0.08, 0.44, 0.56, 15, "head"],
      [0, 0.22, 0.1, 0.18, 0.12, 0.2, 3, "arms"],
      [0, 0.22, -0.18, -0.1, 0.12, 0.2, 3, "arms"],
      [0.12, 0.46, -0.03, 0.03, 0.15, 0.22, 15, "arms"],
      [0.18, 0.26, -0.025, 0.025, 0.06, 0.15, 15, "arms"],
    ],
  },
  heavy: {
    anim: {
      legL: { p: [0, 0.085, -0.08], ax: [0, 1, 0], key: "legL" },
      legR: { p: [0, -0.085, -0.08], ax: [0, 1, 0], key: "legR" },
      arms: { p: [0, 0, 0.17], ax: [0, 1, 0], key: "aim" },
      head: { p: [0, 0, 0.3], ax: [0, 0, 1], key: "look" },
    },
    boxes: [
      [-0.1, 0.1, -0.15, -0.02, -0.5, -0.06, 4, "legL"],
      [0.1, 0.105, -0.14, -0.03, -0.32, -0.28, 18, "legL"],
      [-0.11, 0.13, -0.16, -0.01, -0.55, -0.48, 14, "legL"],
      [-0.1, 0.1, 0.02, 0.15, -0.5, -0.06, 4, "legR"],
      [0.1, 0.105, 0.03, 0.14, -0.32, -0.28, 18, "legR"],
      [-0.11, 0.13, 0.01, 0.16, -0.55, -0.48, 14, "legR"],
      [-0.13, 0.13, -0.2, 0.2, -0.08, 0.3, 4],
      [-0.14, 0.135, -0.205, 0.205, 0.14, 0.2, 18],
      [-0.3, -0.13, -0.15, 0.15, -0.04, 0.3, 15],
      [-0.32, -0.3, -0.1, -0.03, 0, 0.07, 27, "jet"],
      [-0.32, -0.3, 0.03, 0.1, 0, 0.07, 27, "jet"],
      [-0.1, 0.1, -0.1, 0.1, 0.3, 0.5, 14, "head"],
      [0.1, 0.11, -0.08, 0.08, 0.36, 0.45, 19, "head"],
      [0, 0.24, 0.12, 0.22, 0.12, 0.22, 4, "arms"],
      [0, 0.24, -0.22, -0.12, 0.12, 0.22, 4, "arms"],
      [0.12, 0.55, -0.04, 0.04, 0.14, 0.24, 15, "arms"],
      [0.2, 0.3, -0.03, 0.03, 0.04, 0.14, 15, "arms"],
    ],
  },
};
// the fight now: raiders, loot floating free, your breach, and whether this deck's raid is over until a reset
const EF = { foes: [], loot: [], on: null, startT: 0, done: {}, breachT: 0, sealT: 0, dead: 0 };
// going out: if the airlock names a fight not yet beaten, its raiders come after a delay
function evaFightStart() {
  EF.foes = [];
  EF.loot = [];
  EF.breachT = EF.sealT = EF.dead = 0;
  SLUGS = [];
  fxClear();
  const id = (LEVEL.airlock && LEVEL.airlock.fight) || null;
  EF.on = id && !EF.done[id] && EVA_FIGHTS[id] ? EVA_FIGHTS[id] : null;
  EF.startT = TIME + (EF.on ? EF.on.delay || 0 : 0);
  EF.came = false;
}
// bring the raiders in: each from its spot, jetting toward you
function evaFightArrive() {
  EF.came = true;
  const F = EF.on;
  EF.foes = F.foes.map((d, i) => ({
    i,
    x: d.at[0],
    y: d.at[1],
    z: d.at[2],
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    pitch: 0,
    suit: d.suit || 70,
    max: d.suit || 70,
    look: RAIDER_LOOKS[d.look || "scav"],
    goal: null,
    goalT: 0,
    cd: 1.5 + i * 1,
    tell: 0,
    shots: 0,
    seen: 0,
    flash: 0,
    dead: false,
    spin: [0, 0, 0],
    puffT: 0,
  }));
  if (F.say) toast(F.say, 3.5);
  sfx("alert", 0.6);
}
// a raider's chest and visor in the world
function foeBasis(e) {
  // alive, the body only half follows its aim (the arms do the rest, 17j) and leans into its thrust
  return e.dead ? basis3(e.yaw, e.pitch, e.roll || 0) : basis3(e.yaw, e.pitch * 0.35 + (e.lean || 0), e.bank || 0);
}
// where a raider's body and visor are, to hit
function foeSpheres(e) {
  const B = foeBasis(e),
    p = [e.x, e.y, e.z];
  return { body: toWorld(p, B, [0, 0, 0.08]), visor: toWorld(p, B, [0.02, 0, 0.39]) };
}
// one frame of the fight: raiders move and shoot, rounds fly, your gun, a breach counting down
function evaFightTick(dt) {
  if (EF.on && !EF.came && TIME >= EF.startT) evaFightArrive();
  for (const e of EF.foes) e.dead ? foeDrift(e, dt) : foeTick(e, dt);
  updSlugs(dt);
  evaGunTick(dt);
  evaLootTick();
  breachTick(dt);
  if (EF.on && EF.came && !EF.done[EF.on.id] && EF.foes.every(e => e.dead)) {
    EF.done[EF.on.id] = true;
    toast("The hull is quiet again.", 2.5);
  }
}
// your gun out here: the deck's own trigger and reload (gunTick), with the pad's triggers and Y read for it
function evaGunTick(dt) {
  if (!S.armed) S.armed = true;
  P.run = false;
  P.spd = Math.hypot(ES.vx, ES.vy, ES.vz) > 3 ? 1 : 0;
  gunTick(dt);
  if (P.rec > 0) ES.pitch = clamp(ES.pitch + P.kickUp * dt * 8, -1.5, 1.5);
  P.kickUp = Math.max(0, (P.kickUp || 0) - dt * 0.4);
}
// a round from your gun out here (called by the deck's shooting, 13-walk shootWalk, while MODE is "eva"): magazine,
// flash, kick, a push back, and a straight line from your eye
function evaFire() {
  S.mag--;
  P.cd = stat("fireCd", 0.26) * (stat("spinUp", 0) > 0 ? 1 - 0.6 * (P.spin || 0) : 1);
  P.fire = 0.05;
  P.flashT = 0.5;
  P.rec = kick("punch");
  P.bloom = Math.min(0.045, P.bloom + 0.011);
  P.kickUp = kick("up") * 0.0035 * (1 - 0.4 * P.ads) * stat("recoil", 1);
  rumble(90, 0.25, 0.55);
  sfx(GUN_SOUND, 0.45); // through your own suit, muffled
  const { f, r, u } = evaAxes(),
    n = Math.round(stat("pellets", 1)),
    dmg = (SHOT.body * stat("damage", 1)) / n,
    push = EVAF.recoil * ((dmg * n) / 34);
  ES.vx -= f[0] * push;
  ES.vy -= f[1] * push;
  ES.vz -= f[2] * push;
  for (let i = 0; i < n; i++) {
    const sp = P.sp + (n > 1 ? 0.035 : 0),
      a = (Math.random() - 0.5) * 2 * sp,
      b = (Math.random() - 0.5) * 2 * sp,
      d = norm3([f[0] + r[0] * a + u[0] * b, f[1] + r[1] * a + u[1] * b, f[2] + r[2] * a + u[2] * b]);
    evaRound([ES.x, ES.y, ES.z], d, dmg);
  }
}
// one round along d: the first raider or plate it meets, a tracer to it
function evaRound(o, d, dmg) {
  let t = rayHull(o, d, EVAF.range),
    who = null,
    visor = false;
  for (const e of EF.foes) {
    if (e.dead) continue;
    const s = foeSpheres(e),
      tv = raySphere(o, d, s.visor, EVAF.hitR[1]),
      tb = raySphere(o, d, s.body, EVAF.hitR[0]);
    if (tv < t) [t, who, visor] = [tv, e, true];
    if (tb < t) [t, who, visor] = [tb, e, false];
  }
  const hit = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t],
    { r, u } = evaAxes();
  SLUGS.push({
    x: hit[0],
    y: hit[1],
    z: hit[2],
    vx: d[0] * 400,
    vy: d[1] * 400,
    vz: d[2] * 400,
    life: 0.05,
    c: GUN_TRACER,
    len: Math.min(t - 0.3, 8),
    rgb: [255, 200, 120],
    hit: () => false,
  });
  if (who) hitFoe(who, dmg * (visor ? EVAF.visorMul * stat("headMul", 1) : 1), d, hit, visor);
  else if (t < EVAF.range) {
    sparkAt(...hit, 6, 19, 2, 0.4);
    // no air to carry it: only a strike on hull close enough to feel through your boots (02b-acoustics: vacuum)
    if (t < ROOMS.vacuum.carry) sfx("imp_metal", 0.6);
  }
}
// a raider hit: its suit takes the round; at zero it's breached and dies, venting
function hitFoe(e, dmg, d, at, visor) {
  e.suit -= dmg;
  e.flash = 0.08;
  e.vx += d[0] * 0.3;
  e.vy += d[1] * 0.3;
  e.vz += d[2] * 0.3;
  e.seen = Math.max(e.seen, 2); // shot at: it knows where you are, and often jinks out of the line
  if (Math.random() < EVAF.jinkHit) foeJink(e, d);
  sparkAt(...at, visor ? 10 : 6, visor ? 28 : 12, 2.2, 0.5);
  // a white flash where it struck, and bits of suit plate knocked off along the round's way (05c-fx)
  fxEmit("flash", ...at, e.vx, e.vy, e.vz, 0.07, visor ? 0.8 : 0.5, 1);
  fxBurst(chipKind(visor ? 11 : 14), ...at, visor ? 5 : 3, 2.5, 1.5, { base: [e.vx, e.vy, e.vz], dir: d, spread: 0.7 });
  P.hm = 0.18;
  P.hmh = visor;
  P.hmk = e.suit <= 0;
  if (e.suit > 0) {
    sfx(visor ? "head" : "hitb", 0.7);
    emit("spacehurt", { who: e, dmg, how: "eva" });
    return;
  }
  e.dead = true;
  // the suit gives: a burst of frozen air and a flash
  fxBurst("coldgas", ...at, 14, 3, 1.2, { base: [e.vx, e.vy, e.vz] });
  fxEmit("flash", ...at, e.vx, e.vy, e.vz, 0.15, 1.4, 1);
  ES.shake = Math.max(ES.shake || 0, 0.12);
  e.ventT = 2.5;
  e.vent = norm3([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]);
  e.spin = [(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 3, (Math.random() - 0.5) * 6];
  e.roll = 0;
  sfx("kill", 0.7);
  toast(visor ? "Visor cracked" : "Suit breached", 1);
  emit("spacekill", { who: e, dmg, how: "eva" });
  if (Math.random() < EVAF.drop) EF.loot.push({ x: e.x, y: e.y, z: e.z, vx: e.vx * 0.5, vy: e.vy * 0.5, vz: e.vz * 0.5 });
}
// a dead raider: tumbling, its suit venting gas that pushes it round, then drifting
function foeDrift(e, dt) {
  e.yaw += e.spin[0] * dt;
  e.pitch += e.spin[1] * dt;
  e.roll += e.spin[2] * dt;
  if (e.ventT > 0) {
    e.ventT -= dt;
    e.vx += e.vent[0] * dt * 1.2;
    e.vy += e.vent[1] * dt * 1.2;
    e.vz += e.vent[2] * dt * 1.2;
    if (Math.random() < dt * 30) sparkAt(e.x, e.y, e.z + 0.2, 1, 29, 1.5, 0.6, [-e.vent[0] * 2, -e.vent[1] * 2, -e.vent[2] * 2]);
  }
  foeMove(e, dt);
}
// a living raider: keep a spot a good way off you with a line on you, dodge when you hold your aim on it, shoot in
// bursts with a warning flare first, its aim settling the longer it sees you
function foeTick(e, dt) {
  const me = [ES.x, ES.y, ES.z],
    to = [me[0] - e.x, me[1] - e.y, me[2] - e.z],
    d = Math.hypot(...to),
    see = d < 40 && clearLine([e.x, e.y, e.z + 0.39], me);
  e.seen = see ? e.seen + dt : Math.max(0, e.seen - dt * 0.5);
  e.flash -= dt;
  // face you (or where it's going, before it has seen you)
  const look = see || e.seen > 0 ? to : e.goal ? [e.goal[0] - e.x, e.goal[1] - e.y, e.goal[2] - e.z] : to;
  e.yaw += angDiff(e.yaw, Math.atan2(look[1], look[0])) * Math.min(1, dt * 4);
  e.pitch += (Math.atan2(look[2], Math.hypot(look[0], look[1])) - e.pitch) * Math.min(1, dt * 4);
  // a new spot now and then, or when it can't see you from where it's going
  e.goalT -= dt;
  if (!e.goal || e.goalT <= 0 || (!see && e.seen <= 0 && e.goalT < 1.5)) foeGoal(e, me);
  // jets toward the spot, slowing to a hang there
  const g = e.goal,
    want = [(g[0] - e.x) * 0.8, (g[1] - e.y) * 0.8, (g[2] - e.z) * 0.8],
    wl = Math.hypot(...want),
    k = wl > 3.2 ? 3.2 / wl : 1,
    acc = [want[0] * k - e.vx, want[1] * k - e.vy, want[2] * k - e.vz],
    al = Math.hypot(...acc);
  raiderLean(e, acc, al, dt); // how it hangs in its jets (17j)
  if (al > 0.15) {
    const s = Math.min(al, EVAF.push * dt) / al;
    e.vx += acc[0] * s;
    e.vy += acc[1] * s;
    e.vz += acc[2] * s;
    foePuff(e, acc, al, dt);
  }
  // you hold your aim on it: now and then it jinks sideways
  const { f } = evaAxes(),
    off = 1 - (-to[0] * f[0] - to[1] * f[1] - to[2] * f[2]) / d;
  if (off < 0.0015 && P.ads > 0.5 && Math.random() < dt * EVAF.jinkAim) foeJink(e, [-to[0] / d, -to[1] / d, -to[2] / d]);
  foeMove(e, dt);
  foeShoot(e, see, d, dt);
}
// are raiders still fighting here: they've come and some are up
const evaFighting = () => !!(EF.on && EF.came && !EF.done[EF.on.id]);
// a hard kick sideways, across the line d it's being shot along
function foeJink(e, d) {
  const side = norm3([-d[1] + (Math.random() - 0.5), d[0] + (Math.random() - 0.5), (Math.random() - 0.5) * 2]),
    s = Math.random() < 0.5 ? -1 : 1;
  e.vx += side[0] * EVAF.dodge * s;
  e.vy += side[1] * EVAF.dodge * s;
  e.vz += side[2] * EVAF.dodge * s;
  e.puffT = 0;
  foePuff(
    e,
    side.map(v => v * s),
    1,
    1,
  );
}
// a spot to hang at: round you at a good range, with a clear line to you and not in the hull
function foeGoal(e, me) {
  let best = null,
    bs = -1e9;
  for (let k = 0; k < 8; k++) {
    const dir = norm3([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.3]),
      rr = EVAF.keep[0] + Math.random() * (EVAF.keep[1] - EVAF.keep[0]),
      p = [me[0] + dir[0] * rr, me[1] + dir[1] * rr, me[2] + dir[2] * rr],
      nb = evaNearest(...p);
    if (nb && nb.d < 0.6) continue;
    const s = (clearLine(p, me) ? 10 : 0) - Math.hypot(p[0] - e.x, p[1] - e.y, p[2] - e.z) * 0.3;
    if (s > bs) [best, bs] = [p, s];
  }
  e.goal = best || [e.x, e.y, e.z];
  e.goalT = 2.5 + Math.random() * 2;
}
// drift, and bounce off the hull like you do
function foeMove(e, dt) {
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
  const nb = evaNearest(e.x, e.y, e.z);
  if (nb && nb.d < 0.3) {
    const n = nb.n,
      vn = e.vx * n[0] + e.vy * n[1] + e.vz * n[2];
    e.x += n[0] * (0.3 - nb.d);
    e.y += n[1] * (0.3 - nb.d);
    e.z += n[2] * (0.3 - nb.d);
    if (vn < 0) {
      e.vx -= n[0] * vn * 1.3;
      e.vy -= n[1] * vn * 1.3;
      e.vz -= n[2] * vn * 1.3;
    }
  }
}
// gas from a raider's jets, the other way from where it pushes
function foePuff(e, a, al, dt) {
  e.puffT -= dt;
  if (e.puffT > 0) return;
  e.puffT = 0.08;
  fxEmit("coldgas", e.x, e.y, e.z, e.vx - (a[0] / al) * 2, e.vy - (a[1] / al) * 2, e.vz - (a[2] / al) * 2, 0.4, 0.5);
}
// bursts: the visor flares and a tone sounds, then a few bolts, aimed where you'll be (its aim settles as it watches)
function foeShoot(e, see, d, dt) {
  if (e.tell > 0) {
    e.tell -= dt;
    if (e.tell <= 0) e.shots = EVAF.burst[0];
    return;
  }
  if (e.shots > 0) {
    e.cd -= dt;
    if (e.cd > 0) return;
    e.shots--;
    e.cd = e.shots ? EVAF.burst[1] : EVAF.rest[0] + Math.random() * (EVAF.rest[1] - EVAF.rest[0]);
    foeBolt(e, d);
    return;
  }
  e.cd -= dt;
  if (see && e.seen > 0.5 && d < 40 && e.cd <= 0 && EF.foes.filter(o => o.tell > 0 || o.shots > 0).length < EVAF.fireAtOnce) {
    e.tell = EVAF.tell;
    e.cd = 0;
    sfx("tell", 0.5);
  }
}
// one bolt from a raider's gun at you, led by how fast you drift, with its aim error
function foeBolt(e, d) {
  const B = foeBasis(e),
    m = toWorld([e.x, e.y, e.z], B, [0.5, 0, 0.18]),
    t = d / EVAF.bolt,
    aim = [ES.x + ES.vx * t - m[0], ES.y + ES.vy * t - m[1], ES.z + ES.vz * t - m[2]],
    miss = EVAF.miss0 * (1 - Math.min(1, e.seen / EVAF.settle) * 0.66),
    dir = norm3([
      aim[0] / d + (Math.random() - 0.5) * 2 * miss,
      aim[1] / d + (Math.random() - 0.5) * 2 * miss,
      aim[2] / d + (Math.random() - 0.5) * 2 * miss,
    ]);
  SLUGS.push({
    x: m[0],
    y: m[1],
    z: m[2],
    vx: dir[0] * EVAF.bolt + e.vx,
    vy: dir[1] * EVAF.bolt + e.vy,
    vz: dir[2] * EVAF.bolt + e.vz,
    life: 3,
    c: 18,
    len: 0.6,
    hit: boltHitsYou,
  });
  sparkAt(...m, 2, 19, 1, 0.15, [e.vx, e.vy, e.vz]);
  e.flash = 0.06;
  const dd = Math.hypot(m[0] - ES.x, m[1] - ES.y, m[2] - ES.z);
  // their shot makes no sound out here: there's no air to carry it (02b-acoustics: vacuum). You see the flash
}
// a bolt's step: through you (a sphere round your eye), or into the hull. A near miss whizzes past
function boltHitsYou(s, d, step) {
  const o = [s.x, s.y, s.z],
    t = raySphere(o, d, [ES.x, ES.y, ES.z - 0.15], 0.3);
  if (t <= step) {
    evaYouHit(EVAF.boltDmg);
    return true;
  }
  const th = rayHull(o, d, step);
  if (th < step) {
    sparkAt(o[0] + d[0] * th, o[1] + d[1] * th, o[2] + d[2] * th, 4, 18, 1.5, 0.35);
    // a bolt into the hull near you: felt through the plate as a dull knock, not heard
    if (Math.hypot(o[0] + d[0] * th - ES.x, o[1] + d[1] * th - ES.y) < ROOMS.vacuum.carry) sfx("imp_metal", 0.7);
    return true;
  }
  const near = Math.hypot(s.x - ES.x, s.y - ES.y, s.z - ES.z);
  if (near < 1.2 && !s.whiz) s.whiz = 1; // a near miss passes in silence: no air to whiz through
  return false;
}
// a hit on you out here: the plates under your suit cut it, then the suit takes all of it. Health stays as it is.
// At zero integrity the suit is breached
function evaYouHit(dmg) {
  const id = GEAR_ST.worn.suit;
  hurtFlash();
  snd("hurt");
  ES.shake = 0.25;
  rumble(140, 0.6, 0.4);
  if (!id || EF.breachT > 0) return;
  const left = suitAp(id) - dmg * (1 - armorProt());
  GEAR_ST.ap[id] = Math.max(0, left);
  if (left <= 0) suitBreached();
}
// the suit gives: air screams out, and the count starts
function suitBreached() {
  EF.breachT = EVAF.breach;
  sfx("hiss", 1);
  toast(
    "<b>SUIT BREACHED</b><br><small>" +
      (GEAR_ST.seal > 0 ? (padOn() ? "D-pad down" : "F") + ": seal it now" : "No sealant. Get back to the airlock") +
      "</small>",
    3,
  );
  emit("suitbreach", { id: GEAR_ST.worn.suit });
}
// F / d-pad down out here: put sealant on the suit (on a breach, it holds the air in)
function evaSeal() {
  const id = GEAR_ST.worn.suit;
  if (!id || EF.sealT > 0) return;
  if (GEAR_ST.seal <= 0) return void toast("No suit sealant left", 1.2);
  if (suitAp(id) >= GEAR[id].ap) return void toast("Your suit is whole", 1);
  EF.sealT = EVAF.sealT;
  sfx("tink", 0.6);
}
// counting down a breach, and the sealant going on
function breachTick(dt) {
  if (EF.sealT > 0) {
    EF.sealT -= dt;
    if (EF.sealT <= 0) {
      sealSuit();
      if (EF.breachT > 0) {
        EF.breachT = 0;
        toast("Sealed. The suit holds air again.", 1.6);
      }
    }
  }
  if (EF.breachT <= 0) return;
  EF.breachT -= dt;
  ES.air = Math.max(1, Math.min(ES.air, (EF.breachT / EVAF.breach) * EVA.air)); // the dark comes from the breach, not a blackout
  if (Math.random() < dt * 25) sparkAt(ES.x, ES.y, ES.z - 0.4, 1, 29, 2, 0.5, [ES.vx, ES.vy, ES.vz]);
  if (EF.breachT <= 0) evaDie();
}
// dead in the vacuum: the screen goes white, then the deck starts over (your suit stays as torn as it was)
function evaDie() {
  EF.dead = 2.5;
  ES.vx *= 0.3;
  ES.vy *= 0.3;
  ES.vz *= 0.3;
  toast("The cold takes you before the dark does.", 3);
}
// after death, the fade: then back inside and the deck resets, as when you go down there
function evaDeadTick(dt) {
  EF.dead -= dt;
  ES.pitch += dt * 0.1;
  ES.x += ES.vx * dt;
  ES.y += ES.vy * dt;
  ES.z += ES.vz * dt;
  if (EF.dead > 0) return;
  EF.dead = 0;
  endEVA();
  resetRoom();
}
// a can of sealant drifting free: fly into it to take it
function evaLootTick() {
  for (const l of EF.loot) {
    l.x += l.vx * FDT;
    l.y += l.vy * FDT;
    l.z += l.vz * FDT;
    if (Math.hypot(l.x - ES.x, l.y - ES.y, l.z - ES.z) < 1) {
      l.got = true;
      GEAR_ST.seal++;
      sfx("tink");
      toast("Caught a can of suit sealant", 1.4);
    }
  }
  EF.loot = EF.loot.filter(l => !l.got);
}
// draw the fight: raiders (a red flash before they fire, white when hit), loot, rounds, sparks; glows for the bloom
function drawEvaFight() {
  const halos = [];
  for (const e of EF.foes) {
    const B = foeBasis(e),
      p = [e.x, e.y, e.z];
    drawModel(e.look, p, B, {
      glow: e.dead ? 3 : e.tell > 0 ? -0.6 : 0,
      dark: e.dead ? 0 : -1.2, // lit up against the dark: raiders must read at a glance
      tint: e.flash > 0 ? 12 : null,
      pose: raiderPose(e), // limbs (17j)
      skip: pt => pt.k === "jet" && !(e.thr > 0.3) && !e.dead,
    });
    if (!e.dead) foeMark(e, halos);
    if (!e.dead && (e.tell > 0 || e.flash > 0)) {
      const q = evaProj(...toWorld(p, B, e.tell > 0 ? [0.1, 0, 0.39] : [0.5, 0, 0.18]));
      if (q)
        halos.push({
          x: q[0],
          y: q[1],
          z: 0,
          r: (e.tell > 0 ? 6 : 9) * RS,
          i: 1.2,
          c: e.tell > 0 ? [255, 60, 50] : [255, 180, 90],
        });
    }
  }
  for (const l of EF.loot) {
    const q = evaProj(l.x, l.y, l.z);
    if (q && Math.sin(TIME * 6) > -0.5) halos.push({ x: q[0], y: q[1], z: 0, r: 4 * RS, i: 1, c: [120, 255, 170] });
    if (q) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(q[0] + x, q[1] + y, shade(21, 0.3, x, y));
  }
  halos.push(...drawSlugs());
  return halos;
}
// a raider marked so it reads at any range (its suit is bright orange or yellow with glowing bands): its suit lamp glows, a red chevron sits over it (bigger the farther it is,
// red once it's on you), and one out of view shows as an arrow at the screen's edge pointing to it
const MARK = { lamp: [255, 120, 70], far: 18, edge: 10 };
function foeMark(e, halos) {
  const dx = e.x - EC.x,
    dy = e.y - EC.y,
    dz = e.z + 0.7 - EC.z,
    cz = dx * EC.f[0] + dy * EC.f[1] + dz * EC.f[2],
    sx = dx * EC.r[0] + dy * EC.r[1] + dz * EC.r[2],
    sy = dx * EC.u[0] + dy * EC.u[1] + dz * EC.u[2],
    c = e.seen > 0 ? 18 : 19, // glowing red once it has seen you, glowing orange before
    q = cz > 0.05 ? [W / 2 + (sx * EC.fv) / cz, H / 2 - (sy * EC.fv) / cz] : null;
  if (q && q[0] > 0 && q[0] < W && q[1] > 0 && q[1] < H) {
    halos.push({ x: q[0], y: q[1] + 2 * RS, z: 0, r: 4 * RS, i: 0.9, c: MARK.lamp });
    const big = cz > MARK.far ? 2 : 1;
    for (let k = -2 * big; k <= 2 * big; k++)
      for (let t = 0; t < 2 * big; t++) px(q[0] + k * RS, q[1] - (3 * big - t) * RS + Math.abs(k) * RS, shade(c, 0.2, 0, 0));
    return;
  }
  // off screen (or behind you): an arrow on the edge, the way to turn
  const a = Math.atan2(-sy, cz > 0 ? sx : sx || 1),
    ex = clamp(W / 2 + Math.cos(a) * W, MARK.edge * RS, W - MARK.edge * RS),
    ey = clamp(H / 2 + Math.sin(a) * W, MARK.edge * RS, H - MARK.edge * RS);
  for (let k = 0; k < 6; k += 0.5)
    for (let w = -k * 0.7; w <= k * 0.7; w += 0.5)
      px(ex - Math.cos(a) * k * RS - Math.sin(a) * w * RS, ey - Math.sin(a) * k * RS + Math.cos(a) * w * RS, shade(c, 0.2, 0, 0));
}
// over the view: your gun (the deck's own, drawn level), the crosshair, a red rim and frost while breached, the fade
function evaOverlay() {
  if (EF.dead > 0) {
    const k = 1 - EF.dead / 2.5;
    for (let i = 0; i < FB.length; i++) if (Math.random() < k) FB[i] = shade(12, 0.2, i % W, (i / W) | 0);
    return;
  }
  const hz = HZ,
    pi = P.pitch;
  HZ = H / 2;
  P.pitch = 0;
  ZBV.fill(1e9); // no deck walls out here: the gun must not hide behind the last room's
  DX = Math.cos(P.a); // the deck camera, facing the way your hands point (unset if you start outside)
  DY = Math.sin(P.a);
  PX = -DY * 0.66;
  PY = DX * 0.66;
  INV = 1 / (PX * DY - DX * PY);
  drawViewmodel(P.a);
  HZ = hz;
  P.pitch = pi;
  if (!scoped()) {
    const g = (2 + P.sp * 200) * RS;
    for (let k = 0; k < 3 * RS; k++) {
      px(W / 2 + g + k, H / 2, 12);
      px(W / 2 - g - k, H / 2, 12);
      px(W / 2, H / 2 + g + k, 12);
      px(W / 2, H / 2 - g - k, 12);
    }
  }
  if (P.hm > 0)
    for (let k = 2; k < 5; k++)
      for (const [a, b] of [
        [1, 1],
        [1, -1],
        [-1, 1],
        [-1, -1],
      ])
        px(W / 2 + a * k * RS, H / 2 + b * k * RS, P.hmk ? 18 : 12);
  if (EF.breachT > 0) {
    // frost creeping in from the visor's rim, and a red pulse as the alarm sounds
    const k = 1 - EF.breachT / EVAF.breach,
      edge = (0.05 + k * 0.22) * H,
      pulse = Math.sin(TIME * 10) > 0.3;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const e = Math.min(x, y, W - 1 - x, H - 1 - y);
        if (e >= edge) continue;
        const a = (1 - e / edge) ** 2;
        if (hsh(x, y, 977) < a) FB[y * W + x] = shade(12, 0.3 + hsh(x, y, 978) * 0.8, x, y);
        else if (pulse && hsh(x, y, 979) < a * 0.5) FB[y * W + x] = shade(18, 0.6, x, y);
      }
  }
}
// the HUD out here: suit integrity (your real armour now), air, fuel, health, sealant, rounds
function evaFightHud() {
  const id = GEAR_ST.worn.suit;
  if (!id) return "";
  return (
    hpBar(suitAp(id), GEAR[id].ap, suitAp(id) < GEAR[id].ap * 0.3, "SUIT", "arm") +
    `<br><small>SEALANT ${GEAR_ST.seal}${EF.sealT > 0 ? " · SEALING..." : ""}${EF.breachT > 0 ? " · <b>BREACHED " + EF.breachT.toFixed(1) + " s</b>" : ""}</small><br>`
  );
}
on("reset", () => (EF.done = {}));

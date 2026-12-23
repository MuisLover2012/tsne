// ===== Juggernaut (Body): standing in the fire and shooting back (the perks are data in content/skills.js, tree "jugg") =====
// The tree's abilities, by their "act" names (15c has abilityRank / abilityReady and the shoulder charge itself):
//   lean        leaning out (Z/X, d-pad left/right) beside a wall or cover braces you: armour counts for more and you
//               take less, on top of Endurance and your gear
//   killstreak  Killcam: six kills inside a minute earn a killcam (18q); Killcam chain: one about every two kills. After
//               each killcam, rounds pass through you for a second (the dodge's i-frames, P.ifr) so you keep shooting
//   charge      Battering ram: a guard you charge into goes over and lies on the deck a moment (heavies and elites
//               only stagger), and sprinting you burst straight through crates and cover (13p hitProp), never
//               through explosive or big things (pillars are walls)
//   humanshield in a fight, E by a guard grabs it and holds it in front of you: guards' bolts hit it ("shieldhit",
//               13c): it soaks up half of each round and bursts apart after five; you fire one-handed (a pistol if you carry one), walk slowly; E shoves it away onto the deck
//   heavyfast   heavy guns stop slowing you; walkload: their long belt change no longer slows you to a shuffle.
//               Heavy guns are heavy for everyone else: slower to walk and to turn (stat "turn", 13a lookTick)
//   intimidate  drop a few guards quickly and those near you panic: they pull back, hang back and shoot wild
// Body's carry (a stat) fills your kit: more spare rounds, noise-makers and stims (15-builds buildKit).
const JUGG = {
  lean: { near: 0.6, armor: 1.6, dmg: 0.75 }, // cover this close, armour rating ×, damage taken ×
  streak: { kills: 4, win: 60, chain: 2, ifr: 1 }, // kills inside win seconds; with the chain; i-frames after
  // ram: look this far ahead at this speed for props no taller than maxH of these kinds; how long a guard lies,
  // toppling and getting up
  ram: {
    look: 0.55,
    speed: 2.2,
    maxH: 1.3,
    props: ["crate", "crateM", "stack", "bench", "table", "planter", "seat", "lectern", "spool", "cart", "shelf", "barrier"],
    down: [0, 1.6, 2.6],
    fall: 0.3,
    rise: 0.45,
  },
  // shield: reach to grab; the fit (voxels in front) and step to your left when your body is drawn (right in front,
  // your arm over their shoulder) and through your own eyes (eye: off to the side, so you see past them); how long
  // they hold still; your pace; one-handed spread; the shove and how long they lie after it; the share of a round
  // the shield soaks up (the rest goes through to you); how many rounds it takes before it bursts apart;
  // the height of your chest (body plan), where they rest against you
  shield: {
    reach: 1.1,
    fit: 13,
    side: 0.041,
    eye: [14, 0.16],
    hold: 8,
    walk: 0.6,
    spread: 1.5,
    shove: 4,
    down: 1.4,
    soak: 0.5,
    chest: 38,
    hits: 5,
  },
  heavy: { walk: 0.85, turn: 0.7, reload: 0.5 }, // a heavy gun's pace and turn; its belt change's pace
  scare: { kills: 3, win: 8, r: 10, len: 6, cd: 12 }, // kills inside win seconds; reach, how long they panic, cooldown
};
const JG = { kills: [], scare: [], kcAfter: false, shield: null, lean: false, heavy: "" };
// what panicking guards shout (bark, 13b)
CALLOUTS["Fall back!"] = ["Fall back! Fall back!", "It's not stopping! Pull back!", "Get away from that thing!"];
CALLOUTS["Get back!"] = ["Back! Get back!", "I'm not dying here!", "Keep it off me!"];
// the tree's sounds (02-audio recipes): a shoulder slamming in, a grab, a shove, the room's nerve going, untouchable
SFX.ram = (nz, tone) => {
  nz(0.1, 700, 90, 0.6, "lowpass", 0.8);
  tone("sine", 95, 32, 0.28, 0.7);
  nz(0.05, 2400, 700, 0.2, "bandpass", 1.5, 0.03);
};
SFX.grab = (nz, tone) => {
  nz(0.08, 3000, 1200, 0.25, "bandpass", 1.2);
  tone("triangle", 180, 120, 0.12, 0.2, 0.04);
};
SFX.shove = (nz, tone) => {
  nz(0.12, 1200, 150, 0.45, "lowpass", 0.9);
  tone("sine", 140, 45, 0.2, 0.45);
};
SFX.dread = (nz, tone) => {
  tone("sawtooth", 55, 42, 0.9, 0.18);
  tone("sine", 82, 60, 0.8, 0.3, 0.05);
  nz(0.7, 400, 120, 0.12, "lowpass", 0.7, 0.1);
};
SFX.untouch = (nz, tone) => {
  tone("sine", 880, 1320, 0.35, 0.12);
  tone("triangle", 1320, 1760, 0.3, 0.07, 0.08);
};

// heavies and elites: a ram only staggers them and they can't be grabbed
const specialFoe = e => e.heavy || (e.rank ?? 0.5) >= 0.9;
// a killcam may start now (the same rules as 18q's own)
const killCamFree = () => !KC.off && !KC.on && !CUT.on && MODE === "walk" && !(P.down > 0);
// drop the times older than win seconds from a list of kill times, add now, and return how many are left
function countRecent(list, win) {
  list.push(TIME);
  while (TIME - list[0] > win) list.shift();
  return list.length;
}

// ---- Lean: braced against cover
// a wall or a prop right beside you
function coverNear() {
  const n = JUGG.lean.near;
  if (propAt(P.x, P.y, n - 0.25)) return true;
  for (let i = 0; i < 8; i++) if (solid(P.x + Math.cos((i * PI) / 4) * n, P.y + Math.sin((i * PI) / 4) * n)) return true;
  return false;
}
// leaning out beside cover: the brace's armour and damage mods on, else off
function braceTick() {
  const on = !!abilityRank("lean") && Math.abs(P.lean) > 0.5 && coverNear();
  if (on === JG.lean) return;
  JG.lean = on;
  dropMods("brace");
  if (!on) return;
  addMod("brace", "armorRating", { mul: JUGG.lean.armor });
  addMod("brace", "dmgTaken", { mul: JUGG.lean.dmg });
}

// ---- Killcam and Killcam chain
// a kill: count it, and start a killcam when the streak is long enough
function streakKill(e, how) {
  if (!abilityRank("killstreak") || e.wrestled) return; // a won struggle has its own killcam (18q)
  const need = rankOf("killchain") ? JUGG.streak.chain : JUGG.streak.kills;
  if (countRecent(JG.kills, JUGG.streak.win) < need || !killCamFree()) return;
  JG.kills.length = 0;
  killCamStart(e, how);
}
// once a killcam is over: a second where rounds pass through you
function untouchTick() {
  if (!JG.kcAfter || KC.on) return;
  JG.kcAfter = false;
  P.ifr = Math.max(P.ifr || 0, JUGG.streak.ifr);
  sfx("untouch", 0.8);
  toast("Untouchable", 0.8);
}

// ---- Battering ram
// knock a guard over along (dx, dy) for len seconds: it topples like a fall, lies on the deck, and gets up
function knockOver(e, dx, dy, len) {
  const l = Math.hypot(dx, dy) || 1,
    d = [dx / l, dy / l];
  e.tipD = d;
  e.tipT = 0;
  e.tipLen = len;
  e.tipK = 0;
  e.tipZ = -voxLowest((e.vox || EV).idle, e.fa ?? 0, [(d[0] * PI) / 2, (d[1] * PI) / 2]); // flat, resting on the deck
  e.tip = e.tip || [0, 0, 0];
  e.stag = Math.max(e.stag || 0, len); // down there it can't fight (13c)
  e.callT = Math.max(e.callT || 0, len); // nor call it in
  sfx("ram", 1, { pos: [e.x, e.y] });
}
// a knocked-over guard this frame: the tilt down, flat, then back up; one dying down there stays down
function tipTick(e, dt) {
  const R = JUGG.ram,
    t = (e.tipT += dt);
  if (e.dead || t >= e.tipLen) {
    if (e.dead && e.tipK > 0.7) Object.assign(e, { dieT: 1, ddx: e.tipD[0], ddy: e.tipD[1] });
    e.tip = null;
    return;
  }
  e.tipK = t < R.fall ? (t / R.fall) ** 2 : t > e.tipLen - R.rise ? (e.tipLen - t) / R.rise : 1;
  const th = (e.tipK * PI) / 2;
  e.tip[0] = e.tipD[0] * th;
  e.tip[1] = e.tipD[1] * th;
  e.tip[2] = Math.sin(th) * e.tipZ;
}
// a charge landed: an ordinary guard goes over (a heavy or an elite only staggers, 15c)
function rammed({ who: e, r }) {
  if (e.dead || specialFoe(e)) return;
  knockOver(e, e.x - P.x, e.y - P.y, stat("ramDown", JUGG.ram.down[r])); // Body keeps them down longer
  bark(e, "Agh! I'm down!", 1);
}
// can a charge go straight through this prop: crates and cover, never explosive or big things
const rammable = p => JUGG.ram.props.includes(p.m) && p.h <= JUGG.ram.maxH;
// sprinting with Battering ram: crates and cover right in your way burst apart as you hit them, and you keep going
function ramProps() {
  if (!abilityRank("charge") || !P.run || (P.spd || 0) < JUGG.ram.speed) return;
  const v = Math.hypot(P.vx, P.vy) || 1,
    dx = P.vx / v,
    dy = P.vy / v,
    x = P.x + dx * JUGG.ram.look,
    y = P.y + dy * JUGG.ram.look;
  for (const p of PROPS) {
    if (p.gone || !rammable(p) || Math.abs(x - p.x) > p.hx + 0.15 || Math.abs(y - p.y) > p.hy + 0.15) continue;
    if (!hitProp(p, x, y, p.h / 2, dx * 1.5, dy * 1.5, 1e5, "you")) continue;
    sfx("ram");
    P.shake = Math.max(P.shake, 0.15);
    rumble(180, 0.8, 0.5);
  }
}

// ---- Human shield
// your pose holding a shield (third person): your legs' own gait, your arms round them
function shieldPose() {
  const moving = (P.spd || 0) > 0.4;
  return bodyPose(PVOX.plain, P.gph || 0, moving, false, P.cr, shieldWay(), "shield").m;
}
// which way your feet go with a shield: "back", "left", "right" or null (forward)
function shieldWay() {
  const fa = P.bodyA ?? P.a,
    fw = (P.vx || 0) * Math.cos(fa) + (P.vy || 0) * Math.sin(fa),
    sd = (P.vy || 0) * Math.cos(fa) - (P.vx || 0) * Math.sin(fa);
  return Math.abs(sd) > Math.abs(fw) * 1.2 ? (sd > 0 ? "left" : "right") : fw < -0.15 ? "back" : null;
}
// the held guard this moment: stumbling where you push them, pulling at your arm, straining one way and another
function clutchPose(e) {
  const t = JG.shield ? JG.shield.t : 0,
    legs = stumbleLegs(P.gph || 0, (P.spd || 0) > 0.4, P.cr, shieldWay());
  return heldModel(e, legs, Math.floor(t / 1.1) % 3);
}
// the guard you could grab now: close, in front of you, in a fight, not a heavy or an elite (or null)
function shieldTarget() {
  if (!abilityRank("humanshield") || JG.shield || GRAB.on || !inFight()) return null;
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  let best = null,
    bd = JUGG.shield.reach;
  for (const e of ENEMIES) {
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (e.dead || e.held || e.hidden || specialFoe(e) || d > bd || (dx * c + dy * s) / (d || 1) < 0.5) continue;
    best = e;
    bd = d;
  }
  return best;
}
// a gun you can fire one-handed
const oneHanded = t => t === "pistol" || t === "cannon";
// grab a guard and hold it up in front of you; a two-handed gun swaps for your pistol
function shieldGrab(e) {
  const main = mainGunType(),
    other = SLOT ? main : sidearmOf(main),
    swap = !BUILDS[BUILD].fists && !oneHanded(gunKind()) && oneHanded(other);
  if (swap) swapWeapon(1 - SLOT);
  JG.shield = { e, t: 0, swap, hits: 0 };
  for (let v = 0; v < 3; v++)
    for (let p = 0; p < 8; p++) warmLater(() => heldModel(e, stumbleLegs(p / 4, true, 0, null), v), true);
  for (const n of gaitNames("walk")) warmLater(() => poseModel(PVOX.plain, n + "+shield"), true);
  Object.assign(e, { held: true, shield: true, holdM: clutchPose(e), tip: null, stag: 0, kvx: 0, kvy: 0, vx: 0, vy: 0 });
  P.poseM = shieldPose();
  addMod("shield", "walk", { mul: JUGG.shield.walk });
  addMod("shield", "run", { mul: JUGG.shield.walk });
  addMod("shield", "spread", { mul: JUGG.shield.spread }); // one-handed
  sfx("grab");
  rumble(150, 0.6, 0.3);
  bark(e, "Don't shoot! Don't shoot!", 1);
}
// let the shield go: "shove" throws it onto the deck, "free" it tore loose, null it died in your grip
function shieldDrop(how) {
  const { e, swap } = JG.shield,
    c = Math.cos(P.a),
    s = Math.sin(P.a);
  JG.shield = null;
  Object.assign(e, { held: false, shield: false, holdM: null, lift: 0 });
  P.poseM = null;
  dropMods("shield");
  if (swap) swapWeapon(1 - SLOT);
  if (how === "shove") {
    knockOver(e, c, s, JUGG.shield.down);
    e.kvx = c * JUGG.shield.shove;
    e.kvy = s * JUGG.shield.shove;
    sfx("shove");
  } else if (how === "free") {
    e.stag = 0.4;
    e.kvx = c * 1.5;
    e.kvy = s * 1.5;
    bark(e, "Get off me!", 1);
  }
}
// a frame holding the shield: it stays fixed in front of you, a little to your left so you can see past; it tears
// loose after a while, and goes if it dies, you go down or a struggle starts
function shieldTick(dt) {
  const sh = JG.shield;
  if (!sh) return;
  const e = sh.e;
  if (e.dead || P.down > 0 || GRAB.on || (sh.t += dt) > stat("shieldHold", JUGG.shield.hold))
    return shieldDrop(e.dead ? null : "free");
  const x0 = e.x,
    y0 = e.y,
    k = Math.min(1, sh.t / 0.15),
    me = playerBody(),
    [fit, off] = me ? [JUGG.shield.fit, JUGG.shield.side] : JUGG.shield.eye,
    side = off * k,
    fa = me ? me.fa : P.a, // round with your body, which turns a touch behind your eye
    h = me ? JUGG.shield.chest * PS * VS : 0; // as your chest leans (a step, a hit), they go with it
  gripPlace(e, { x: P.x, y: P.y, fa, oz: 0, lean: [0, 0] }, k, fit); // as a grip holds them (13l)
  e.x += Math.sin(fa) * side + (me ? me.lean[0] * h : 0);
  e.y += -Math.cos(fa) * side + (me ? me.lean[1] * h : 0);
  if (solid(e.x, e.y)) [e.x, e.y] = [x0, y0]; // never into a wall
  e.holdM = clutchPose(e); // both pairs of legs step
  P.poseM = shieldPose();
  e.flash -= dt;
  e.fl -= dt;
}
// a guard's bolt hit the guard you hold: the shield soaks up part of the round and the rest goes through to you
// (stat "shieldSoak"); after enough rounds it bursts apart
function shieldHit({ who: e, bolt: b }) {
  const sh = JG.shield,
    down = hurtYou(BOLT_DMG * (1 - clamp(stat("shieldSoak", JUGG.shield.soak), 0, 1)), "bolt");
  // they double over the hit, away from you (a jerk back would drive them through your chest)
  Object.assign(e, { flash: 0.08, fl: 0.25, fdx: Math.cos(P.a) * 0.6, fdy: Math.sin(P.a) * 0.6 });
  impactAt("flesh", e.x, e.y, 0.8);
  if (sh && sh.e === e && ++sh.hits >= JUGG.shield.hits) shieldBreak(e, b);
  else bark(e, "Hold your fire! It's me!");
  if (down) playerDown();
}
// the shield has taken all it can: the body bursts into voxel pieces (13p) flung along the round, and is gone
function shieldBreak(e, b) {
  const m = e.holdM || (e.vox || EV).idle,
    v = Math.hypot(b.vx, b.vy) || 1;
  scatter(
    { x: e.x, y: e.y, fa: e.fa, h: 0.8, mm: { grid: { ...m.raw, s: VS } } },
    b.x,
    b.y,
    b.z,
    b.vx / v,
    b.vy / v,
    12,
    1.2,
    450,
  );
  Object.assign(e, { dead: true, dieT: 1, hp: 0, hidden: true }); // nothing left to find
  sfx("kill");
  manDown(e);
}
// what E does by a guard in a fight (grab it), or while you hold one (shove it away)
function shieldPrompt(ask) {
  if (JG.shield) {
    ask.t = "Shove " + JG.shield.e.name + " away";
    ask.cb = () => shieldDrop("shove");
    return;
  }
  const e = shieldTarget();
  if (!e) return;
  ask.t = "Grab " + e.name + " as a shield";
  ask.cb = () => shieldGrab(e);
}

// ---- Heavy but quick, Walking reload: a heavy gun's weight, and the perks that take it off
// put the heavy gun's mods in place when what you hold, the perks or the reload change
function heavyTick() {
  const w = weaponNow(),
    heavy = w.t === "heavy",
    fast = heavy && !!abilityRank("heavyfast"),
    shuffle = heavy && P.rel > 0 && !abilityRank("walkload"),
    sig = heavy ? (fast ? "f" : "s") + (shuffle ? "r" : "") + w.i : "";
  if (sig === JG.heavy) return;
  JG.heavy = sig;
  dropMods("heavy");
  if (!heavy) return;
  const H = JUGG.heavy,
    f = WFEEL.heavy[w.i];
  for (const k of ["walk", "run"]) {
    if (fast && f.wt) addMod("heavy", k, { mul: 1 / f.wt }); // the variant's own weight, lifted
    if (!fast) addMod("heavy", k, { mul: H.walk });
    if (shuffle) addMod("heavy", k, { mul: H.reload });
  }
  if (fast) {
    addMod("heavy", "aimSpeed", { mul: 1 / (f.aim || 1) / WHEFT.heavy.aim });
    addMod("heavy", "swap", { mul: 1 / WHEFT.heavy.swap });
    addMod("heavy", "heft", { mul: 0.2 });
  }
  if (!fast) addMod("heavy", "turn", { mul: H.turn });
}

// ---- Intimidation
// a kill in a fight: a few close together and the guards near you lose their nerve
function scareKill() {
  const S_ = JUGG.scare;
  if (!abilityRank("intimidate") || !inFight() || countRecent(JG.scare, S_.win) < S_.kills) return;
  if (!abilityReady("intimidate", S_.cd)) return;
  JG.scare.length = 0;
  let first = true;
  for (const e of ENEMIES) {
    if (e.dead || e.held || specialFoe(e) || Math.hypot(e.x - P.x, e.y - P.y) > S_.r) continue;
    panic(e, first);
    first = false;
  }
  if (!first) sfx("dread", 0.9);
}
// one guard panics: timid for a while (13o), hanging well back (13h roles), ducking into cover, shouting
function panic(e, first) {
  if (!e.panicT) e.calm = e.temper;
  Object.assign(e, { temper: "timid", panicT: TIME + JUGG.scare.len, role: "hang", flank: null, under: TAC.duck });
  e.roleHold = e.panicT;
  if (e.st === "fight" && Math.random() < 0.7) takeCover(e);
  bark(e, first ? "Fall back!" : "Get back!", 1);
}
// panicking guards shoot wild (their aim never settles, 13h aimAcc) until their nerve comes back
function panicTick() {
  for (const e of ENEMIES) {
    if (!e.panicT) continue;
    if (e.dead || TIME > e.panicT) Object.assign(e, { temper: e.calm, panicT: 0 });
    else e.aimT = 0;
  }
}

on("tick", ({ dt }) => {
  braceTick();
  untouchTick();
  for (const e of ENEMIES) if (e.tip) tipTick(e, dt);
  ramProps();
  shieldTick(dt);
  heavyTick();
  panicTick();
});
on("kill", ({ who: e, how }) => {
  if (!e || !ENEMIES.includes(e)) return;
  streakKill(e, how);
  scareKill();
});
on("killcam", () => abilityRank("killstreak") && (JG.kcAfter = true));
on("rammed", rammed);
on("shieldhit", shieldHit);
on("prompt", shieldPrompt);
on("reset", () => {
  if (JG.shield) {
    JG.shield.swap = false; // the main gun is already back in your hands (15a)
    shieldDrop(null);
  }
  for (const k of ["brace", "heavy"]) dropMods(k);
  Object.assign(JG, { kills: [], scare: [], kcAfter: false, lean: false, heavy: "", pose: null });
});

// ===== Infiltration (Nerve): get in unseen, take them out quietly, and vanish (the perks are data in content/skills.js) =====
// You start as a courier with no takedowns (START: takedowns -1). The perks, by their act:
//   takedown   a choke on an unaware guard from behind (13b takedownStart, 13l struggleStart with choke): a few seconds
//              of struggle that others can see and hear; not on heavies. On an elite or a boss it's only an opener:
//              their armour is torn off and they reel, but they don't go down (takedownOpener)
//   crouchrun  sprint while crouched: faster than a crouch walk, heard only close by (13a, stat crouchRun; the `crun` gait
//              frames in 03-voxels)
//   rungrab    crouch running past a body, E throws it over your shoulder and you carry on (P.carry; the "carry" arms)
//   unseen     a long shot doesn't give you away: guards who hear or see the hit go looking somewhere plausible but wrong
//   smoke      crouched in thick smoke, guards without a thermal sight can't see you, if nobody saw you go in; stand up
//              in it, or come out where they can see, and they have you again
//   quicktake  takedowns land at once, silently, heavies too (stat takedowns 2: 13b)
//   vanish     a takedown makes you invisible for a few seconds, long enough to reach the next one
// Smoke comes from smoke bombs (N: thrown like a noise-maker, 13d) and from barrels, tanks and pipes you break open; it
// hangs in the room's haze (05d), which also hides you from guards a little without the perk. Core play reads
// P.unseen (13b hiddenFrom) and P.carry (13a, 13b dragTick, 13-walk playerBody); this file sets them each tick.
const INFIL = {
  unseen: { range: 10, near: 6, len: 2.5, turn: [0.7, 1.6], far: [0.55, 0.95] }, // a long shot; guards closer than near heard you
  smoke: { thick: 0.7 }, // how thick the air must be where you crouch
  bomb: { n: 2, wait: 0.6, len: 9 }, // smoke bombs a room; seconds to the pop; seconds it pours out
  vent: { props: ["barrel", "tanks", "pipes", "gvat"], len: 8 }, // broken open, these pour smoke
  pour: { haze: 1.6, ring: 0.7, soot: 0.35, puffs: 18 }, // a second: haze at the source and round it, puffs of smoke
  vanish: { len: 5 },
  opener: { dmg: 45, stag: 2.6, kb: 1.5 },
  // carrying: where its hips rest on you (your body plan: across, forward, height), how far it tips over (radians), its
  // hip height on its own plan, and how far a crouch lowers you when your body isn't drawn
  carry: { at: [10.5, 0, 47], tilt: 2, hip: 24, low: 0.12 },
};
// a smoke bomb: thrown like a noise-maker (13d throwDecoy), silent when it lands
const SMOKEBOMB = {
  n: INFIL.bomb.n,
  life: INFIL.bomb.wait + INFIL.bomb.len + 1,
  key: "smokes",
  loud: 0,
  none: "No smoke bombs left.",
};
const INF = { smoke: 0, vanishT: 0, trace: null, vents: [], carried: null, drapes: {} };

// N: throw a smoke bomb
const throwSmoke = () => throwDecoy(SMOKEBOMB);
// one frame of smoke pouring out of a source (a smoke bomb on the deck, a broken barrel): puffs to see, haze to hide in
function smokePour(s, dt) {
  const P0 = INFIL.pour;
  hazeAdd(s.x, s.y, P0.haze * dt, P0.soot);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * 6.283 + TIME;
    hazeAdd(s.x + Math.cos(a) * 0.5, s.y + Math.sin(a) * 0.5, P0.ring * dt, P0.soot);
  }
  if (Math.random() < P0.puffs * dt) {
    const a = Math.random() * 6.283,
      v = 0.4 + Math.random() * 0.8;
    fxEmit(Math.random() < 0.6 ? "steam" : "smoke", s.x, s.y, s.z + 0.05, Math.cos(a) * v, Math.sin(a) * v, 0.5, 2.6, 2.6);
  }
}
// the smoke bombs in flight and on the deck, and the broken barrels: pop, then pour for a while
function smokeSources(dt) {
  for (const t of THROWN) {
    if (t.can !== SMOKEBOMB) continue;
    t.age = (t.age || 0) + dt;
    if (t.age < INFIL.bomb.wait) continue;
    if (!t.popped) {
      t.popped = true;
      sfx("ventpop", 1, { pos: [t.x, t.y] });
      fxBurst("steam", t.x, t.y, t.z + 0.05, 14, 1.6, 1.4, { size: 2.4 });
    }
    if (t.age < INFIL.bomb.wait + INFIL.bomb.len) smokePour(t, dt);
  }
  for (let i = INF.vents.length - 1; i >= 0; i--) {
    smokePour(INF.vents[i], dt);
    if ((INF.vents[i].t -= dt) <= 0) INF.vents.splice(i, 1);
  }
}
// a barrel, tank or pipe run broken open pours smoke
on("broke", ({ prop: p }) => {
  if (!INFIL.vent.props.includes(p.m)) return;
  INF.vents.push({ x: p.x, y: p.y, z: 0.3, t: INFIL.vent.len });
  sfx("vent", 1, { pos: [p.x, p.y] });
});

// ---- Smoke screen: crouched in smoke that nobody saw you go into, they can't see you
// is any guard watching you right now (a guard that's after you has you in view, an unaware one sees you)
function watched() {
  const CH = EYE - 0.2 * P.cr + P.jz;
  return ENEMIES.some(e => {
    if (e.dead || e.held) return false;
    return HOSTILE || e.aggro ? aiSees(e, Math.hypot(P.x - e.x, P.y - e.y), CH) : e.seeing;
  });
}
// in thick smoke or not: went in low and unseen (1), or not (-1); coming out, the guards after you lose your trail
function smokeTick() {
  const inside = hazeAt(P.x, P.y) >= INFIL.smoke.thick;
  if (!inside) {
    if (INF.smoke === 1) smokeLeave();
    INF.smoke = 0;
    return;
  }
  if (!INF.smoke) {
    INF.smoke = abilityRank("smoke") && P.cr > 0.5 && !watched() ? 1 : -1;
    if (INF.smoke === 1) toast("Hidden in the smoke. Stay low.", 1.2);
  } else if (INF.smoke === 1 && P.cr < 0.5) INF.smoke = -1; // stood up: a shape in the smoke
}
// out of the smoke, low and unseen: the guards after you keep looking where you went in
function smokeLeave() {
  if (P.cr < 0.5 || watched()) return;
  let lost = false;
  for (const e of ENEMIES)
    if (!e.dead && (HOSTILE || e.aggro) && !e.thermal) {
      e.lost = Math.max(e.lost || 0, 1.5); // past the moment a guard keeps track of you once you duck out (13c)
      lost = true;
    }
  if (lost) toast("Out of the smoke. They've lost you.", 1.2);
}

// ---- Untraceable: a long shot sends them looking in the wrong place
// a spot the shot could have come from, but didn't: to one side of the real line, open deck with a view of the hit
function falseSpot(bx, by, ax, ay) {
  const U = INFIL.unseen,
    th = Math.atan2(ay - by, ax - bx),
    D = Math.hypot(ax - bx, ay - by);
  for (let i = 0; i < 16; i++) {
    const a = th + (i & 1 ? 1 : -1) * (U.turn[0] + Math.random() * (U.turn[1] - U.turn[0])),
      d = D * (U.far[0] + Math.random() * (U.far[1] - U.far[0])),
      x = bx + Math.cos(a) * d,
      y = by + Math.sin(a) * d;
    if (navFree(x, y) && Math.hypot(x - ax, y - ay) > 3 && (i > 11 || los(bx, by, x, y))) return [x, y];
  }
  return [bx + (ax - bx) * 0.4, by + (ay - by) * 0.4]; // nowhere better: short of you along the line
}
// a long shot: for a moment, wherever the guards think you are is moved to a false spot
on("shot", d => {
  if (!abilityRank("unseen") || Math.hypot(d.bx - d.ax, d.by - d.ay) < INFIL.unseen.range) return;
  INF.trace = { at: falseSpot(d.bx, d.by, d.ax, d.ay), x: d.ax, y: d.ay, t: TIME + stat("traceLen", INFIL.unseen.len) };
});
// while the shot is fresh: an alarm, a guard's last sight or the spot it goes to check, if it's on you, is moved
function traceTick() {
  const T = INF.trace;
  if (!T) return;
  if (TIME > T.t) return void (INF.trace = null);
  const onYou = p => p && (Math.hypot(p[0] - T.x, p[1] - T.y) < 2.5 || Math.hypot(p[0] - P.x, p[1] - P.y) < 2.5),
    CH = EYE - 0.2 * P.cr + P.jz;
  if (ALERT && onYou([ALERT.x, ALERT.y])) {
    [ALERT.x, ALERT.y] = T.at;
    ALERT.fake = true; // a guess, not a sighting: they search there but don't shoot at it (13c lkGuess)
  }
  for (const e of ENEMIES) {
    const d = Math.hypot(P.x - e.x, P.y - e.y);
    if (e.dead || d < INFIL.unseen.near || aiSees(e, d, CH)) continue; // close by, or looking right at you: they know
    if (onYou(e.lk)) {
      e.lk = e.lkFake = T.at.slice(); // marked as a guess (13c lkGuess)
      e.lost = Math.max(e.lost || 0, 1.5);
      e.path = null;
    }
    if (onYou(e.inv)) {
      e.inv = T.at.slice();
      e.path = null;
    }
  }
}

// ---- takedowns: an elite's is only an opener; a quick one snaps
on("takedown", t => {
  if (t.who.elite) {
    t.how = "opener";
    return takedownOpener(t.who);
  }
  if (t.how === "quick" && abilityRank("quicktake")) sfx("snapneck");
});
// a takedown on an elite or a boss: the grab tears its helmet and plates loose and it reels, but it stays up and fights
function takedownOpener(e) {
  const O = INFIL.opener,
    dx = e.x - P.x,
    dy = e.y - P.y,
    l = Math.hypot(dx, dy) || 1;
  e.armB = e.armH = 0;
  burst(e.x, e.y, 0.6, 10, [12, 13, 3]);
  sfx("takedown");
  hurtFoe(e, O.dmg, dx / l, dy / l, O.kb, O.stag);
  toast("Too tough to drop: armour torn off, " + (e.name || "he") + " is reeling.", 1.8);
}

// ---- Vanish: a takedown and you're gone for a few seconds
on("kill", ({ who: e, how }) => {
  if (how !== "takedown" || !SK.perk.vanish || !abilityRank("vanish") || !ENEMIES.includes(e)) return;
  if (INF.vanishT <= 0) sfx("vanish");
  INF.vanishT = INFIL.vanish.len;
  toast("Vanished. " + INFIL.vanish.len + " s to the next one.", 1.2);
});

// ---- Running grab: a body over your shoulder without stopping
on("bodyprompt", q => {
  if (P.crun && !P.drag && abilityRank("rungrab")) [q.n, q.act] = ["Grab the body on the run", () => runGrab(q.who)];
});
// throw a body over your shoulder
function runGrab(b) {
  P.drag = INF.carried = b;
  P.carry = true;
  sfx("gearlift");
  P.shake = Math.max(P.shake, 0.06);
}
// the body slung over your right shoulder, limp: bent at the hips on the shoulder, chest down your back and legs
// down your front under your arm. It is fixed to your shoulder, so it leans and bobs with you; let go (or stashed),
// it drops at your feet
function carryTick() {
  const b = INF.carried;
  if (!b) return;
  if (P.drag !== b || b.hidden) return carryDrop(b);
  const me = playerBody() || { m: PVOX.plain.idle, x: P.x, y: P.y, fa: P.a, lean: [0, 0], oz: P.jz - INFIL.carry.low * P.cr },
    q = slungAt(me);
  b.drape = { m: drapePose(b), lean: q.lean };
  b.x = q.x;
  b.y = q.y;
  b.lift = q.oz;
  b.fa = q.fa;
  b.dieT = Math.max(b.dieT ?? 1, 1);
  b.fl = 0;
  b.vx = b.vy = 0;
}
// where a body slung over the right shoulder of a carrier drawn as me lies: { x, y, oz, fa, lean } (also a cutscene's
// carry, 18r)
function slungAt(me) {
  const C = INFIL.carry,
    F = [Math.cos(me.fa), Math.sin(me.fa)],
    th = C.tilt - (me.lean[0] * F[0] + me.lean[1] * F[1]), // tipped over backwards from them, less as they lean forward
    s = planPoint(me, C.at), // where its hips rest
    h = C.hip * PS * VS; // its hips above its feet
  // facing behind the carrier, face down their back
  return {
    x: s[0] + F[0] * h * Math.sin(th),
    y: s[1] + F[1] * h * Math.sin(th),
    oz: s[2] - h * Math.cos(th),
    fa: me.fa + Math.PI,
    lean: [-F[0] * th, -F[1] * th],
  };
}
// a guard's limp body for carrying, built once per kind of gear
function drapePose(e) {
  const k = JSON.stringify(e.wear || null);
  return (INF.drapes[k] = INF.drapes[k] || voxPerson({ ...EO, ...(e.heavy ? { build: 2 } : {}), ...(e.wear || {}) }, "drape"));
}
// set a carried body down
function carryDrop(b) {
  INF.carried = null;
  b.drape = null;
  P.carry = false;
  if (P.drag === b) P.drag = null;
  b.lift = 0;
  b.fl = 0;
  if (!b.hidden && !solid(P.x - Math.cos(P.a) * 0.5, P.y - Math.sin(P.a) * 0.5)) {
    b.x = P.x - Math.cos(P.a) * 0.5;
    b.y = P.y - Math.sin(P.a) * 0.5;
  }
}

on("tick", ({ dt }) => {
  smokeSources(dt);
  smokeTick();
  traceTick();
  carryTick();
  INF.vanishT = Math.max(0, INF.vanishT - dt);
  P.unseen = INF.vanishT > 0 ? 2 : INF.smoke === 1 && P.cr > 0.5 ? 1 : 0;
});
on("reset", () => {
  Object.assign(INF, { smoke: 0, vanishT: 0, trace: null, vents: [], carried: null });
  S.smokes = SMOKEBOMB.n;
  if (P) Object.assign(P, { unseen: 0, carry: false });
});

// sounds: a smoke bomb popping and pouring, a body thrown over your shoulder, a quick takedown, vanishing
SFX.ventpop = (nz, tone) => {
  tone("sine", 180, 60, 0.12, 0.3);
  nz(0.08, 3000, 800, 0.3, "bandpass", 1.5);
  nz(2.4, 6000, 1800, 0.14, "highpass", 0.7, 0.05);
};
SFX.gearlift = (nz, tone) => {
  nz(0.25, 500, 1600, 0.18, "bandpass", 1);
  tone("sine", 100, 55, 0.15, 0.3, 0.2);
};
SFX.snapneck = (nz, tone) => {
  nz(0.03, 4000, 2000, 0.35, "bandpass", 3);
  tone("square", 300, 120, 0.04, 0.12);
  nz(0.1, 700, 150, 0.3, "lowpass", 0.9, 0.04);
};
SFX.vanish = (nz, tone) => {
  tone("sine", 900, 300, 0.5, 0.06);
  tone("triangle", 1350, 450, 0.45, 0.04, 0.05);
  nz(0.5, 3000, 600, 0.06, "bandpass", 0.8);
};

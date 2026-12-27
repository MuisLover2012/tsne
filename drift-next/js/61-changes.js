// ===== changes: what the moves of 24a can become that no older file does, and what leans them =====
// First what you can do (each asks `skill(id)`), then what counts: every use that matters is a `lean(way)`, a deed of 60 is worth much more.
// Loaded last: it wraps functions of other files by name. Test: tools/skills.js

// ---- what stops a shot before it is in you ----
// Stand like a post (crouched, still) and Behind the gun (running with a heavy one): from the front, for a third of a breath each
function shotStopped(s) {
  const b = BODY, v = len2(b.vx, b.vz), c = Math.cos(b.yaw), q = Math.sin(b.yaw), g = gunNow(); // prettier-ignore
  if (!b.ground || FIGHT.breath < 0.34 || s.vx * c + s.vz * q > 0) return false;
  const post = skill("brace") && b.low > 0.6 && v < 0.35 && !MOVE.kind, run = !post && skill("runbrace") && INPUT.run && v > 2.8 && !!g && g.heavy >= 1.3; // prettier-ignore
  if (!post && !run) return false;
  FIGHT.breath -= 0.34;
  FIGHT.calm = 0.5;
  foeShotEnd(s, true);
  for (let i = 0; i < 5; i++) fxSpark(s.x, s.y, s.z, c * 3, 1, q * 3, 3, 0.35);
  GUN.backV += 1.5;
  MOVE.dipV -= 0.35;
  sfx("clank", null, 0.8);
  lean(post ? "crouch.cover" : "run.heavy", 0.34);
  return true;
}
// how much faster your hands load now
const loadPace = () =>
  1.15 *
  (GUN.id === "needle" && BODY.low > 0.5 && skill("needleLow") ? 2 : 1) *
  (skill("runload") && (MOVE.kind || BODY.pace > 0.6 || !BODY.ground) ? 2 : 1) *
  (skill("adrenaline") && FIGHT.hp <= 1 ? 2 : 1);
// is something you threw in the air?
function flyingNow() {
  for (const e of ARMS.fly) if (e.on && !e.rest && e.t < 1.6 && e.vx * e.vx + e.vz * e.vz > 9) return true;
  return false;
}

// ---- Look round it: crouched behind something your eyes go over it, or past its side, and the rest of you stays ----
// near: something stands before you (that alone leans you); k: how far out you are; to: where (aside, up)
const PEEK = { near: false, k: 0, x: 0, y: 0, tx: 0, ty: 0, t: 0, side: 0.5, up: 0.52 };
const PEEKO = v3(), PEEKD = v3(); // prettier-ignore
function peekLook() {
  const b = BODY, P = PEEK, c = Math.cos(b.yaw), s = Math.sin(b.yaw); // prettier-ignore
  P.near = false;
  P.tx = P.ty = 0;
  if (b.low < 0.6 || !b.ground || MOVE.kind || GRAB.f || len2(b.vx, b.vz) > 1.3) return;
  vset(PEEKD, c, 0, s);
  const eye = b.y + WALK.eyeLow - 0.1, d = stillRay(vset(PEEKO, b.x, eye, b.z), PEEKD, 1.35); // prettier-ignore
  if (d >= 1.3) return;
  P.near = true;
  const free = (x, y) => stillRay(vset(PEEKO, b.x - s * x, eye + y, b.z + c * x), PEEKD, 4) > d + 1.2;
  if (free(0, P.up) && bodyTop() + 0.3 < b.y + 2.2) return void (P.ty = P.up);
  for (const x of [P.side, -P.side]) {
    vset(PEEKO, b.x, eye, b.z);
    if (stillRay(PEEKO, vset(PEEKD, -s * Math.sign(x), 0, c * Math.sign(x)), Math.abs(x) + 0.15) < Math.abs(x) + 0.12) continue;
    vset(PEEKD, c, 0, s);
    if (free(x, 0.1)) return void ((P.tx = x), (P.ty = 0.1));
  }
}
function peekTick(dt) {
  const P = PEEK;
  if ((P.t -= dt) <= 0) ((P.t = 0.1), peekLook());
  const on = P.near && (P.tx || P.ty) && skill("peek") && FIGHT.on && !FIGHT.down ? 1 : 0, u = 1 - Math.exp(-11 * dt); // prettier-ignore
  P.k += (on - P.k) * u;
  if (P.k < 0.004) P.k = 0;
  P.x += ((on ? P.tx : 0) - P.x) * u;
  P.y += ((on ? P.ty : 0) - P.y) * u;
}
// your eyes (and where a shot begins) as far out as you lean
function peekEye(o) {
  if (!PEEK.k) return o;
  o[0] -= Math.sin(BODY.yaw) * PEEK.x;
  o[1] += PEEK.y;
  o[2] += Math.cos(BODY.yaw) * PEEK.x;
  return o;
}
function peekCam(C) {
  if (!PEEK.k) return;
  peekEye(C.eye);
  C.roll += PEEK.x * 0.14 * SET.bob;
}

// ---- Marked: look at somebody for a moment and you go on seeing them ----
const MARKED = { n: 0, eye: 0.45, stay: 16 };
function markTick(mine) {
  const on = skill("mark");
  MARKED.n = 0;
  gunAim();
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.dead || f.off) continue;
    if (f.marked > 0) ((f.marked -= mine), MARKED.n++);
    if (!on) continue;
    const x = f.p.x - EYEP[0], y = f.p.chest.p[1] - EYEP[1], z = f.p.z - EYEP[2], d = len3(x, y, z) || 1; // prettier-ignore
    const seen = f.line && x * AIMD[0] + y * AIMD[1] + z * AIMD[2] > d * Math.cos(Math.min(0.12, 0.05 + 0.4 / d));
    f.eyed = seen ? (f.eyed || 0) + mine : 0;
    if (f.eyed > MARKED.eye) {
      if (!(f.marked > 0)) sfx("mark", null, 0.4);
      f.marked = Math.max(f.marked || 0, MARKED.stay);
    }
  }
}

// ---- what a shot does more: through things, on to the next, back to who sent it, into what glows ----
const FIRED = { on: false, met: [], fell: null, hush: false, back: 0, fuse: 0 };
function firedAfter(g, glow) {
  const F = FIRED, held = g === GUNS.needle && GUN.held; // prettier-ignore
  if (g.slot === "hand" || g.slot === "throw") return;
  if (skill("pierce") && g !== GUNS.gate && !g.through && !F.met.length)
    knockThrough(22, 0.9965, g.hurt * (g.pellets || 1), true);
  if (skill("turn") && !held && F.back <= 0) ((F.back = 0.55), gunAim(), shotsTurn(EYEP, AIMD));
  if (glow && F.fuse <= 0) for (const f of glow) if (F.met.includes(f)) (fuseGo(f), (F.fuse = 2.5));
  if (!skill("chain")) return;
  if (held && THROUGH.length) chainGo(THROUGH.slice());
  else if (F.fell) chainGo([F.fell], g.hurt * Math.min(4, g.pellets || 1), 1);
}

// ---- Endure: what a fight leaves you ----
const ENDURE = { used: false, blood: 0, take: 0, cloth: 0, clothRest: 0, over: 0, debt: 0, calm: 0 };
function endureTick(mine) {
  const E = ENDURE, S = FIGHT; // prettier-ignore
  E.blood = Math.max(0, E.blood - mine);
  E.take = Math.max(0, E.take - mine);
  E.over = Math.max(0, E.over - mine);
  E.clothRest = Math.max(0, E.clothRest - mine);
  if (skill("adrenaline") && S.hp <= 1 && !S.down) S.breath = Math.min(S.most, S.breath + mine * 1.6);
  // a strip of cloth: crouched, and nobody sees you
  const calm = skill("bandage") && S.on && !S.down && S.hp < S.max && E.clothRest <= 0 && BODY.low > 0.6 && len2(BODY.vx, BODY.vz) < 0.5 && !FOES.list.some(f => !f.dead && !f.off && f.awake && f.line); // prettier-ignore
  E.cloth = calm ? E.cloth + mine : 0;
  if (E.cloth > 0.6 && E.cloth - mine <= 0.6) sfx("cloth", null, 0.7);
  if (E.cloth < 2.6) return;
  E.cloth = 0;
  E.clothRest = 18;
  S.hp = Math.min(S.max, Math.ceil(S.hp + 0.01));
  sfx("cloth", null, 1);
  hudTell("Bound up. That holds.", 2);
}

// ---- once a frame of a fight: how you use your moves ----
const USED = { air: 0, up: 0, still: 0, behind: null, behindT: 0, into: 0, grabT: -99, calm: 0, slid: false, vanish: 0, fear: 0 };
function usedTick(dt, mine) {
  const U = USED, b = BODY, M = MOVE, v = len2(b.vx, b.vz); // prettier-ignore
  let near = 1e9, awake = 0, seen = 0, look = null, back = null; // prettier-ignore
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.dead || f.off || f.state === "held" || f.yield) continue;
    const x = f.p.x - b.x, z = f.p.z - b.z, d = len2(x, z); // prettier-ignore
    if (f.awake) {
      awake++;
      if (f.line) seen++;
      if (d < near) near = d;
    } else if (d < 7 && f.see && Math.abs(turnTo(f.p.yaw, Math.atan2(-z, -x))) < 1.1) look = f;
    else if (d < 1.9 && Math.abs(turnTo(f.p.yaw, Math.atan2(-z, -x))) > 1.7) back = f;
  }
  U.awake = awake;
  // the fight is over: what counts in one begins again
  U.calm = awake ? 0 : U.calm + dt;
  if (U.calm > 2 && U.was) ((U.was = false), leanRest(), (ENDURE.used = false));
  if (awake && !U.was) growFight();
  if (awake) U.was = true;
  // down beside somebody
  if (!b.ground) U.air = M.air;
  else if (U.air > 0) (U.air > 0.3 && near < 2.6 && lean("leap.down"), (U.air = 0));
  U.into = Math.max(0, U.into - dt);
  if (awake && !U.into && near < 1.15 && (v > 3.1 || M.kind === "slide" || M.kind === "charge")) ((U.into = 2), lean("run.into"));
  if (M.kind === "slide" && !U.slid && seen) lean("run.slide");
  U.slid = M.kind === "slide";
  // close to somebody who could see you, in the light
  U.still = look && SNEAK.light > 0.45 && !SNEAK.hid && b.low > 0.5 ? U.still + dt : 0;
  if (U.still > 2) ((U.still = -6), lean("crouch.light"));
  U.behindT = back && back === U.behind ? U.behindT + dt : 0;
  if (back !== U.behind) U.behind = back;
  if (U.behindT > 0.7 && !back.stalked) ((back.stalked = true), lean("crouch.behind"));
  U.fear = Math.max(0, U.fear - mine);
  // Nobody was here
  if (U.vanish > 0) ((U.vanish -= mine), (STILL.k = 1));
}
// their eyes lose you, all at once
function vanishNow() {
  USED.vanish = 4;
  STILL.k = 1;
  for (const f of FOES.list) if (!f.dead && !f.off && f.awake && f.state !== "held") foeLose(f);
  STEAM.all.length < 12 && STEAM.all.push({ at: [BODY.x, BODY.y + 0.1, BODY.z], r: 1.2, thick: 0, life: 2.5, seed: 5, lit: [] });
  sfx("still", null, 1);
}

// ---- what a deed leans: about as much as three good uses, and never held back by what a fight or a place gives ----
const DEED_LEANS = {
  late: ["dodge.late"], airhit: ["leap.aim"], slidehit: ["run.slide"], clean: ["dodge.close"], behind: ["dodge.close"], crossed: ["run.slide"], theirs: ["throw.fool"], fled: ["endure.hide"],
  far: ["shoot.far"], twoinone: ["shoot.through"], peek: ["crouch.cover", "shoot.answer"], oneload: ["shoot.far"], straight: ["shoot.answer"], lampout: ["throw.fool"], dry: ["endure.low"],
  bowls: ["run.into"], shield: ["grab.open"], uncover: ["shoot.through"], hands: ["endure.close"], three: ["run.heavy"], open: ["run.heavy"], big: ["endure.close"], last: ["endure.low"],
  never: ["crouch.behind"], two: ["grab.row"], ghosts: ["grab.hide"], pass: ["crouch.light"], pocket: ["crouch.behind"], unseen: ["grab.hide", "crouch.light"], hunter: ["grab.row"], vanish: ["endure.hide", "throw.steam"],
  words: ["speak.kind"], scared: ["speak.threat"], calmed: ["speak.kind"], kind: ["speak.kind"], lawtalk: ["speak.lies"], spared: ["speak.threat"],
  low: ["speak.lies"], callback: ["speak.lies"], cheat: ["speak.lies"], bluff: ["speak.lies"], sellback: ["speak.lies"], bribe: ["speak.lies"], cellout: ["endure.hide"],
  ironback: ["throw.at"], fooled: ["throw.fool"], blinded: ["throw.steam"], flings: ["throw.at"], noshot: ["throw.at", "grab.row"], burst: ["throw.steam"],
  grazes: ["ship.fire"], ownshot: ["ship.fire"], other: ["ship.fire"], noheavy: ["ship.late"], whole: ["ship.late"], offship: ["grab.open"], breath: ["endure.low"],
}; // prettier-ignore
// (in a fight: all of it for what you were doing most anyway, a third for what only happened to you)
onDeed(id =>
  (DEED_LEANS[id] || []).forEach((w, i) => {
    const mine = !growFighting() || (GROW.tally[w] > 0 && growRank(w) < 3);
    leanBy(w, (i ? 1.5 : 3) * (mine ? 1 : 0.34));
    growSpark();
  }),
);

// ---- the hooks ----
{
  const dodge = moveDodge, leap = moveLeap, step = dodgeStep, fire = gunFire, hear = foesHear, hurt = foeHurt, fall = foeFall, take = grabTake, struck = fightHurt, lose = foeLose, tick = foesTick, open = fightOpen, by = roundBy, fling = armFling, end = greatEnd, scene = sceneTick, make = dealNew, move = dealOffer, sky = spFightTick; // prettier-ignore
  moveDodge = () => {
    const air = !BODY.ground && MOVE.air > 0.12, slow = FIGHT.stats.slow; // prettier-ignore
    // (trying it counts, even while you cannot do it yet: that is how it begins)
    if (air && USED.awake && !MOVE.asked) lean("dodge.air");
    MOVE.asked = air; // (once each time you leave the floor)
    const ok = dodge();
    if (!ok) return false;
    if (FIGHT.stats.slow > slow) lean("dodge.late");
    if (FOES.list.some(f => deedOut(f) && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 2.6)) lean("dodge.close");
    return true;
  };
  moveLeap = () => {
    if (!BODY.ground && MOVE.air > 0.12 && USED.awake && wallNear()) lean("leap.wall");
    if (BODY.ground) MOVE.asked = false;
    return leap();
  };
  // Thanks for the cell
  dodgeStep = () => {
    const n = MOVE.passed ? MOVE.passed.length : 0;
    step();
    if (!skill("passcell") || !MOVE.passed) return;
    for (let i = n; i < MOVE.passed.length; i++) {
      const f = MOVE.passed[i];
      if (f.K.gun && !f.empty) ((f.empty = true), sfx("cellOutSoft", null, 1));
    }
  };
  gunFire = g => {
    if (GREAT.on === "mine" || GREAT.on === "stop") return fire(g);
    const F = FIRED, was = ARMS.quiet; // prettier-ignore
    F.on = true;
    F.met.length = 0;
    F.fell = null;
    F.hush = skill("nowhere") && g.slot !== "hand" && !FOES.list.some(deedOut);
    if (F.hush) ARMS.quiet = true;
    const glow = skill("fuse") ? FOES.list.filter(f => !f.dead && f.charge > 0.1) : null;
    fire(g);
    F.on = false;
    firedAfter(g, glow);
    if (F.hush) ((ARMS.quiet = was), (F.hush = false));
  };
  // From nowhere: nobody hears it (and who falls to it falls softly)
  foesHear = (x, z, far) => FIRED.hush || hear(x, z, far);
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return;
    const how = deedHow(), g = gunNow(), v = len2(BODY.vx, BODY.vz); // prettier-ignore
    if (how !== "theirs" && f.awake) {
      const gun = how === "gun" && FIRED.on;
      if (!BODY.ground && MOVE.air > 0.12) lean("leap.aim");
      if (gun && g.heavy >= 1.3 && (v > 1.2 || !BODY.ground)) lean("run.heavy", 0.5);
      if (gun && f.charge > 0.1) lean("shoot.answer");
      if (gun && DEED.t - (f.hidT ?? -9) < 0.6) lean("shoot.through", 0.5);
      if (gun && GUN.id === "torch") lean("throw.steam", 0.5);
      if (how === "throw") lean("throw.at");
    }
    if (FIRED.on && !FIRED.met.includes(f)) FIRED.met.push(f);
    hurt(f, n, dir, at, head, through);
    if (f.dead && FIRED.on) FIRED.fell = f;
  };
  foeFall = (f, dir, push, head) => {
    const how = deedHow(), held = f === GRAB.f || f.state === "held", woke = f.awake, mine = how !== "theirs", d = len2(f.p.x - BODY.x, f.p.z - BODY.z); // prettier-ignore
    fall(f, dir, push, head);
    if (!mine) return;
    if (how === "gun" && d > 11) lean("shoot.far");
    if (how === "gun" && !woke) lean("shoot.far");
    if (woke && !held && d < 2.6) lean("endure.close");
    if (FIGHT.hp <= 1.01 && !held) lean("endure.low");
    if (f.blind > 0) lean("throw.steam");
    if (held && how === "grab") {
      if (skill("vanish")) vanishNow();
    } else if (!BODY.ground && MOVE.air > 0.1 && skill("aloft")) {
      BODY.vy = Math.max(BODY.vy, 5.2);
      FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + 1);
      MOVE.airLeft = airMost();
      MOVE.wallT = 0;
      sfx("leap", null, 0.6);
    }
    // Give me that, and Didn't feel it
    if (d < 2.6 && FIGHT.on && (woke || held)) {
      const E = ENDURE;
      if (skill("take") && !E.take && FIGHT.hp < FIGHT.max)
        ((E.take = 2.5), (FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1)), sfx("heart", null, 0.9));
      if (skill("blood")) E.blood = 9;
    }
    // They saw that
    if (skill("fear") && !USED.fear && FOES.list.some(deedOut)) {
      USED.fear = 4;
      for (const g of FOES.list) {
        const x = g.p.x - BODY.x, z = g.p.z - BODY.z, l = len2(x, z) || 1; // prettier-ignore
        if (!deedOut(g) || !g.line || l > 14) continue;
        g.charge = 0;
        vset(DROPD, x / l, 0, z / l);
        if (!g.blow && g.state !== "stagger") foeStagger(g, DROPD, 0.7);
        g.wait = Math.max(g.wait, 1.7);
      }
    }
  };
  grabTake = f => {
    const others = FOES.list.some(g => g !== f && deedOut(g) && g.line), clean = !f.awake; // prettier-ignore
    take(f);
    if (others) lean("grab.open");
    if (FIGHT.t - USED.grabT < 14) lean("grab.row");
    if (clean && !others) lean("crouch.behind", 0.5);
    USED.grabT = FIGHT.t;
  };
  fightHurt = (n, at, sure) => {
    const E = ENDURE, S = FIGHT; // prettier-ignore
    if ((bodySafe() && !sure) || S.down) return struck(n, at, sure);
    if (GREAT.on === "nothing") {
      E.debt += n;
      S.mercy = 0.12;
      S.hurt = Math.max(S.hurt, 0.12);
      sfx("thud", null, 0.6);
      return true;
    }
    if (E.blood > 0 && !sure)
      ((E.blood = 0),
        (S.mercy = 0.35),
        (S.from = at ? Math.atan2(at[2] - BODY.z, at[0] - BODY.x) : null),
        sfx("clank", null, 0.9));
    else {
      if (PEEK.k > 0.4 && !sure) n *= 0.5;
      if (skill("lastbreath") && !E.used && S.hp - n <= 0.01) {
        // Not yet: once in a fight
        E.used = true;
        S.hp = 1 + n;
        struck(n, at, sure);
        S.hp = Math.max(1, S.hp);
        S.mercy = 1.5;
        PACES.rest = 0;
        slowStart();
        hudTell("Not yet.", 1.8);
        return true;
      }
      return struck(n, at, sure);
    }
    return true;
  };
  foeLose = f => {
    lose(f);
    if (FOES.list.some(deedOut) || USED.vanish > 0) return;
    lean("endure.hide");
    if (!skill("secondwind") || ENDURE.over > 0) return;
    ENDURE.over = 40;
    FIGHT.hp = FIGHT.max;
    FIGHT.breath = FIGHT.most;
    for (const id in GUN.load)
      if (GUNS[id] && GUNS[id].slot !== "throw") GUN.load[id] = Math.max(GUN.load[id], GUNS[id].load || 0);
    sfx("learned", null, 0.6);
    hudTell("They lost you. From the beginning, then.", 2.6);
  };
  roundBy = s => {
    if (BODY.low > 0.5 && PEEK.near) lean("crouch.cover", 0.25);
    by(s);
  };
  armFling = (id, ...a) => {
    if (USED.awake || FOES.list.some(f => !f.dead && !f.off))
      lean(id === "steam" || id === "flash" ? "throw.steam" : id === "magnet" ? "throw.fool" : "throw.at", 0.5);
    return fling(id, ...a);
  };
  fightOpen = () => {
    open();
    Object.assign(ENDURE, { used: false, blood: 0, take: 0, cloth: 0, clothRest: 0, over: 0, debt: 0 });
    Object.assign(USED, {
      air: 0,
      still: 0,
      behind: null,
      behindT: 0,
      into: 0,
      grabT: -99,
      calm: 0,
      was: false,
      vanish: 0,
      fear: 0,
      awake: 0,
    });
    Object.assign(PEEK, { near: false, k: 0, x: 0, y: 0 });
    leanRest();
  };
  foesTick = dt => {
    if (USED.vanish > 0) STILL.k = 1;
    tick(dt);
    const mine = dt / Math.max(0.01, PACES.world || 1) * (PACES.you || 1); // prettier-ignore
    usedTick(dt, mine);
    peekTick(mine);
    markTick(mine);
    endureTick(mine);
    FIRED.back = Math.max(0, FIRED.back - mine);
    FIRED.fuse = Math.max(0, FIRED.fuse - mine);
    if (GREAT.on === "necks") ((MOVE.safe = Math.max(MOVE.safe, 0.1)), GRAB.f && !GRAB.choke && GRAB.in > 0.6 && fightUse());
  };
  // two great ones that end with a price
  GREAT_BEGIN.necks = () => (GRAB.last = FIGHT.t);
  GREAT_BEGIN.nothing = () => ((ENDURE.debt = 0), sfx("heart", null, 1));
  greatEnd = () => {
    const id = GREAT.on;
    end();
    if (id === "necks") ((FIGHT.breath = 0), (FIGHT.calm = 3));
    if (id !== "nothing") return;
    const was = FIGHT.hp;
    FIGHT.hp = Math.max(1, FIGHT.hp - ENDURE.debt);
    if (FIGHT.hp < was) ((FIGHT.hurt = 1), sfx("hurt", null, 1), hudTell("There it is.", 2));
    ENDURE.debt = 0;
  };
  sceneTick = dt => (scene(dt), callSafe("growTick", growTick, dt));
  spFightTick = dt => {
    const was = HELM.won;
    sky(dt);
    if (!was && HELM.won) leanRest();
  };
  // No need to argue
  dealNew = d => make(skill("bargain") ? { ...d, k: Math.min(d.k ?? 1, 0.35) } : d);
  dealOffer = (D, n) => {
    const r = move(D, n);
    if (r.ok) lean("speak.lies", 0.5);
    return r;
  };
}

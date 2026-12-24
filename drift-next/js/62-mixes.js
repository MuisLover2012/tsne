// ===== mixes: what each of MIXES (24b) does. Loaded after 61: it wraps functions of other files by name. Test: tools/skills.js =====
// late, back: seconds left of the moment after a late dodge; dodged: after any dodge; kick: after a wall; told: the place where you know the key for counting; cover: how long you sat behind something;
// still: crouched and still on your last mark; steam: how long unseen in a cloud; fell: played dead in this fight; free: this dodge costs nothing
const MIX = {
  late: 0,
  dodged: 0,
  kick: 0,
  cover: 0,
  still: 0,
  steam: 0,
  steamRest: 0,
  fell: false,
  free: false,
  air: 0,
  slid: false,
  told: "",
};
const MIXD = v3(), MIXA = v3(); // prettier-ignore
// is (x, z) in a cloud?
const inCloud = (x, z) => STEAM.all.some(s => s.thick > 0.5 && len2(s.at[0] - x, s.at[2] - z) < s.r * 0.9);
// a small cloud here, that goes by itself
const cloudLeave = (x, y, z, r, life) =>
  STEAM.all.length < 12 && STEAM.all.push({ at: [x, y + 0.1, z], r, thick: 0, life, seed: 5, lit: [] });
// everybody who still stands within `far` of (x, z), with the way from there to them in MIXD
function foesRound(x, z, far, fn) {
  for (const f of FOES.list) {
    const dx = f.p.x - x, dz = f.p.z - z, d = len2(dx, dz); // prettier-ignore
    if (f.dead || f.off || f.yield || f.state === "held" || d > far) continue;
    fn(f, vset(MIXD, dx / (d || 1), 0, dz / (d || 1)), d);
  }
}
// they see nothing for a while
function dazzle(f, secs) {
  if (f.K.fly) return;
  f.blind = Math.max(f.blind || 0, secs);
  f.see = f.line = false;
  f.charge = 0;
}
// shots within `far` of you turn round and go to whoever is nearest them
function shotsHome(far) {
  let n = 0;
  for (const s of FOES.shots) {
    if (!s.on || s.mine || len3(s.x - BODY.x, s.y - BODY.y - 1.1, s.z - BODY.z) > far) continue;
    let best = null, bd = 1e9; // prettier-ignore
    foesRound(s.x, s.z, 40, (f, w, d) => d < bd && ((bd = d), (best = f)));
    if (!best) break;
    s.mine = s.round = true;
    s.t = 0;
    s.h = -1;
    s.vx = ((best.p.x - s.x) / bd) * 45;
    s.vz = ((best.p.z - s.z) / bd) * 45;
    s.vy = ((1.2 - s.y) / bd) * 45;
    fxSpark(s.x, s.y, s.z, 0, 0, 0, 3, 0.25);
    n++;
  }
  if (n) sfx("turn", null, 1);
  return n;
}
// the slow moment, whether or not you had one just now
const slowAnyway = () => ((PACES.rest = 0), slowStart());
// The last one counts: everybody along your line
function lineThrough(hurt) {
  gunAim();
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    const c = f.p.chest.p, x = c[0] - EYEP[0], y = c[1] - EYEP[1], z = c[2] - EYEP[2], t = x * AIMD[0] + y * AIMD[1] + z * AIMD[2]; // prettier-ignore
    if (t < 0.3 || t > 40 || len3(x - AIMD[0] * t, y - AIMD[1] * t, z - AIMD[2] * t) > 0.45) continue;
    fxSparks(c, AIMD, 8);
    foeHurt(f, hurt, vcopy(MIXA, AIMD), c, false, true);
  }
}
// once a frame of a fight. mine: your own time
function mixTick(mine) {
  const M = MIX, b = BODY, v = len2(b.vx, b.vz), low = b.low > 0.6 && b.ground && !MOVE.kind; // prettier-ignore
  M.late = Math.max(0, M.late - mine);
  M.dodged = Math.max(0, M.dodged - mine);
  M.kick = Math.max(0, M.kick - mine);
  M.steamRest = Math.max(0, M.steamRest - mine);
  // down again
  if (!b.ground) M.air = MOVE.air;
  else if (M.air > 0) (mixLand(M.air), (M.air = 0));
  // into somebody: off a wall, or out of a cloud
  const out = v > 3.1 && skill("outofsteam") && inCloud(b.x, b.z), kick = M.kick > 0 && skill("spring"); // prettier-ignore
  if (out || kick)
    foesRound(b.x, b.z, 1.15, (f, w) => {
      M.kick = 0;
      const at = [f.p.x, 1.1, f.p.z], d = [w[0], 0, w[2]]; // prettier-ignore
      foeStagger(f, d, 3);
      deedBy("ram", () => foeHurt(f, out ? 99 : 3, d, at, false))();
      foeBall(f, d);
      sfx("slam", at, 0.8);
    });
  // a slide begins
  const slid = MOVE.kind === "slide";
  if (slid && !M.slid && skill("trail")) (cloudLeave(b.x, b.y, b.z, 1.5, 4), sfx("cloud", null, 0.35));
  M.slid = slid;
  // somebody here to count, and nobody has told you with which key yet: once in every place
  if (M.told !== PLACE.id && skill("headcount") && countWho().length)
    ((M.told = PLACE.id), hudTell(`${skillKey(SKILL_AT.headcount)}: count them`, 3));
  // behind something, waiting
  if (low && PEEK.near) M.cover = Math.min(3, M.cover + mine);
  else M.cover = Math.max(0, M.cover - mine * 1.5);
  // Lie there
  const awake = FOES.list.some(deedOut);
  M.still = awake && low && v < 0.25 && FIGHT.hp <= 1 && !FIGHT.down && !M.fell && skill("playdead") ? M.still + mine : 0;
  if (M.still > 1.1) ((M.fell = true), (M.still = 0), vanishNow(), hudTell("They think that was it.", 2.4));
  // Good warm steam
  const calm = skill("steamheal") && !M.steamRest && !FIGHT.down && inCloud(b.x, b.z) && !FOES.list.some(f => deedOut(f) && f.see); // prettier-ignore
  M.steam = calm ? M.steam + mine : 0;
  if (M.steam > 1.8) {
    Object.assign(M, { steam: 0, steamRest: 14 });
    FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1);
    FIGHT.breath = FIGHT.most;
    sfx("cloth", null, 0.7);
  }
}
// Head count: who is in this room with you and not counted yet, or nobody when one of them knows you are there
function countWho() {
  const here = roomAt(BODY.x, BODY.y + 1, BODY.z), L = []; // prettier-ignore
  if (!here || FIGHT.down || !skill("headcount")) return L;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.yield || f.state === "held") continue;
    const same = roomAt(f.p.x, 1, f.p.z) === here;
    if (f.awake && (same || f.see)) return [];
    if (same && f.marked !== Infinity) L.push(f);
  }
  return L;
}
// one press, and you have them all. Says whether there was anybody to count
function countThem() {
  const L = countWho();
  L.sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z));
  L.forEach((f, i) => {
    f.marked = Infinity;
    f.tagT = FIGHT.t + i * 0.09;
    worldAfter(i * 0.09, () => sfx("mark", null, 0.4));
  });
  if (L.length) hudTell(L.length === 1 ? "One. You have them." : `${L.length} of them. You have them all.`, 2);
  return L.length > 0;
}
// your boots are on the floor again, after `air` seconds
function mixLand(air) {
  if (air < 0.3) return;
  const b = BODY, g = gunNow(), up = skill("above"); // prettier-ignore
  if (up)
    foesRound(b.x, b.z, 1.4, (f, w) => {
      if (f.awake || f.K.fly) return;
      const d = [w[0], 0, w[2]];
      deedBy("grab", () => foeFall(f, d, 1, false))();
      sfx("thud", [f.p.x, 0.4, f.p.z], 0.4);
    });
  if (air < 0.45 || !skill("weight") || !g || !(g.heavy >= 1.3)) return;
  let n = 0;
  foesRound(b.x, b.z, 3.4, (f, w) => f.awake && (foeStagger(f, [w[0], 0, w[2]], 2.2), n++));
  if (n) (sfx("slam", null, 0.8), (MOVE.dipV -= 0.6));
}
{
  const dodge = moveDodge, breath = breathTake, leap = moveLeap, kick = wallKick, fire = gunFire, hurt = foeHurt, fall = foeFall, can = grabCan, toss = grabThrow, hear = foesHear, lose = foeLose, tick = foesTick, open = fightOpen, fling = armFling, step = dodgeStep, dash = helmDash, coils = helmCharge; // prettier-ignore
  breathTake = n => MIX.free || breath(n);
  moveDodge = () => {
    const slow = FIGHT.stats.slow, air = !BODY.ground; // prettier-ignore
    MIX.free = FIGHT.hp <= 1 && skill("nothingleft");
    const ok = dodge();
    MIX.free = false;
    if (!ok) return false;
    MIX.dodged = 1.1;
    if (FIGHT.stats.slow > slow) MIX.late = 2.2;
    if (air && skill("airturn")) shotsHome(4.5);
    return true;
  };
  // past somebody
  dodgeStep = () => {
    step();
    if ((MOVE.kind === "dodge" || MOVE.kind === "airdodge") && skill("gift"))
      foesRound(BODY.x, BODY.z, 1.7, f => f.awake && !(f.blind > 1) && dazzle(f, 3));
  };
  moveLeap = () => {
    const f = GRAB.f;
    if (!f || !BODY.ground || GRAB.in < 0.6 || !skill("takeoff")) return leap();
    const d = [Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw)];
    deedBy("grab", () => foeFall(f, d, 1.5, false))();
    if (!leap()) return true;
    BODY.vy *= 1.45;
    FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + 1);
    return true;
  };
  wallKick = () => {
    const ok = kick();
    MIX.kick = 0.9;
    if (skill("nofloor")) FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + 1);
    if (skill("corner") && gunNow() && gunNow().slot !== "hand" && FOES.list.some(deedOut)) slowAnyway();
    return ok;
  };
  gunFire = g => {
    const gun = g.slot !== "hand" && g.slot !== "throw", id = GUN.id; // prettier-ignore
    if (GREAT.on === "mine" || GREAT.on === "stop" || !gun) return fire(g);
    if (MIX.cover > 1 && skill("waitforit") && FOES.list.some(deedOut)) ((MIX.cover = 0), slowAnyway());
    if (MIX.late > 0 && skill("riposte")) ((MIX.late = 0), shotsHome(16));
    const last = GUN.load[id] === 1 && !g.free && skill("lastround");
    fire(g);
    if (last) (lineThrough(g.hurt * 3 * Math.min(3, g.pellets || 1)), gunLight(1.8), sfx("slam", null, 0.7));
    if (GRAB.f && GRAB.f.K.gun && !g.free && skill("loot")) GUN.load[id] = Math.max(GUN.load[id], 1);
    if (g.heavy >= 1.3 && skill("loud"))
      foesRound(BODY.x, BODY.z, 6.5, f => f.awake && ((f.charge = 0), (f.wait = Math.max(f.wait, 1))));
  };
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return;
    const how = deedHow();
    if (how === "gun" && FIRED.on && MOVE.kind === "slide" && f.awake && !f.K.fly && skill("under")) {
      if (f.shield) foeUnshield(f, dir);
      hurt(f, n, dir, at, head, through);
      return void (f.dead || foeStagger(f, dir, 1.6));
    }
    if ((how === "throw" || how === "iron") && !f.awake && n > 0 && skill("hush")) n = 99;
    hurt(f, n, dir, at, head, through);
  };
  foeFall = (f, dir, push, head) => {
    const how = deedHow(), woke = f.awake, held = f === GRAB.f, near = len2(f.p.x - BODY.x, f.p.z - BODY.z) < 2.6, x = f.p.x, z = f.p.z; // prettier-ignore
    fall(f, dir, push, head);
    if (how === "theirs") return;
    if (held && how === "grab" && FIGHT.hp < FIGHT.max && !FOES.list.some(deedOut) && skill("rested"))
      ((FIGHT.hp = Math.min(FIGHT.max, FIGHT.hp + 1)), sfx("heart", null, 0.6));
    if (woke && !held && near && skill("bowling"))
      foesRound(x, z, 2.6, (g, w) => g.awake && g.state !== "stagger" && foeStagger(g, [w[0], 0, w[2]], 1.6));
  };
  // Already behind you
  grabCan = f => {
    if (can(f)) return true;
    if (!MIX.dodged || !skill("behindyou") || f.dead || f.off || f.state === "held" || f.K.fly || f.shield) return false;
    const x = f.p.x - BODY.x, z = f.p.z - BODY.z; // prettier-ignore
    return len2(x, z) < 1.7 && Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))) < 1.2;
  };
  grabThrow = () => {
    const f = GRAB.f, was = GRAB.in; // prettier-ignore
    toss();
    if (!f || was < 0.8 || !skill("bang")) return;
    gunLightAt(f.p.x, 1.2, f.p.z, 6);
    foesRound(f.p.x, f.p.z, 6, g => dazzle(g, 3));
    sfx("flash", [f.p.x, 1, f.p.z], 0.8);
  };
  // Somebody else's feet: how far before you they hear it (0: where you are)
  const elsewhere = (x, z) => {
    if (!skill("echoes") || FOES.list.some(deedOut) || len2(x - BODY.x, z - BODY.z) > 1.2) return 0;
    vset(MIXA, Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw));
    vset(MIXD, BODY.x, BODY.y + 1.2, BODY.z);
    const d = useRay(MIXD, MIXA, 9) - 0.5;
    return d > 3 ? d : 0;
  };
  const noise = noiseMake;
  noiseMake = (x, z, far, how) => {
    const d = elsewhere(x, z);
    noise(x + MIXA[0] * d, z + MIXA[2] * d, far, how);
  };
  foesHear = (x, z, far) => {
    const d = elsewhere(x, z);
    return d ? noise(x + MIXA[0] * d, z + MIXA[2] * d, far, 0.8) : hear(x, z, far);
  };
  foeLose = f => {
    if (skill("wrongway")) {
      const a = Math.atan2(f.p.z - BODY.z, f.p.x - BODY.x);
      for (const r of [9, 6, 3]) {
        const x = f.p.x + Math.cos(a) * r, z = f.p.z + Math.sin(a) * r; // prettier-ignore
        if (navOk(x, z)) {
          f.lx = x;
          f.lz = z;
          break;
        }
      }
    }
    lose(f);
  };
  armFling = (id, v, up, hand) => {
    const e = fling(id, v, up, hand);
    if (BODY.ground || MOVE.air < 0.1 || id === "knife" || id === "ball" || !skill("rain")) return e;
    const c = Math.cos(0.22), s = Math.sin(0.22); // prettier-ignore
    for (const q of [-s, s]) {
      const o = fling(id, v, up, hand);
      Object.assign(o, { vx: e.vx * c - e.vz * q, vz: e.vx * q + e.vz * c });
    }
    return e;
  };
  // You work here: walking upright, they need three times as long
  foesTick = dt => {
    const slow = skill("belong") && !INPUT.run && BODY.low < 0.4 && !MOVE.kind && !GRAB.f;
    if (slow) for (const f of FOES.list) f.seenWas = f.awake ? null : f.seen;
    tick(dt);
    if (slow)
      for (const f of FOES.list)
        if (f.seenWas != null && f.seen > f.seenWas && !f.awake && f.state !== "search")
          f.seen = f.seenWas + (f.seen - f.seenWas) * 0.33;
    mixTick(dt / Math.max(0.01, PACES.world || 1) * (PACES.you || 1)); // prettier-ignore
  };
  const back = foeBack;
  foeBack = (f, ...a) => ((f.marked = 0), back(f, ...a));
  fightOpen = () => {
    open();
    Object.assign(MIX, {
      late: 0,
      dodged: 0,
      kick: 0,
      cover: 0,
      still: 0,
      steam: 0,
      steamRest: 0,
      fell: false,
      air: 0,
      slid: false,
    });
  };
  // the ship
  helmDash = () => {
    const H = HELM, late = skill("samebody") && helmLate(), en = H.en, was = H.dashT; // prettier-ignore
    dash();
    if (was < 0) H.dashFree = false;
    if (late && was < 0 && H.dashT >= 0) ((H.en = en), (H.dashFree = true));
  };
  helmCharge = () => {
    const H = HELM, was = H.charge; // prettier-ignore
    coils();
    if (was < 1 && H.charge >= 1 && skill("drinks") && H.plates < FLY.plates && !H.dead)
      ((H.plates = Math.min(FLY.plates, H.plates + 1)), helmBreak(FLY.plates - H.plates), sfx("shieldup", null, 1));
  };
}

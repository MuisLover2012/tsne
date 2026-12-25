// ===== hands: what each skill of HANDS_ON (24c) does. Loaded after 62: it wraps functions of other files by name. Test: tools/skills.js =====
// again: until the Tack's second shot; full: until it may be full again; nails: hits on one of them; swapT: how long ago you changed places;
// later: bursts still to come; hook: who you hooked last; beat: a slow clock; rush: the Gyre's rush is on
const GRIPS = { again: 0, twice: false, full: 0, swapT: 9, later: [], hook: null, beat: 0, rush: false };
const GRP = v3(), GRQ = v3(); // prettier-ignore
const holds = (arm, id) => GUN.id === arm && skill(id);
// does this gun lie still in your hands now? (21 asks: no kick, no push, hardly any spread)
function gunSteady() {
  return holds("maul", "maulCalm") && BODY.ground && !MOVE.kind;
}
// the Skip's ball came off a wall at `from`: it turns to who is nearest (43 asks)
function skipTurn(from, dir) {
  if (!skill("skipFind")) return;
  let bd = 14;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    vset(GRP, f.p.x - from[0], (f.K.fly ? f.p.neck.p[1] : 1.2) - from[1], f.p.z - from[2]);
    const d = len3(GRP[0], GRP[1], GRP[2]);
    if (d >= bd || d < 0.3) continue;
    vunit(GRP);
    if (stillRay(from, GRP, d) < d - 0.4) continue;
    bd = d;
    vcopy(dir, GRP);
  }
}
// a round goes back into gun `id`
const roundBack = (id, n = 1) => ((GUN.load[id] = Math.min(GUNS[id].load, GUN.load[id] + n)), sfx("cellIn", null, 0.35));
// the cell is out of their gun
const cellOut = f => f.K.gun && !f.empty && ((f.empty = true), sfx("cellOutSoft", f.p.pos, 1));
// Through the ribs: whoever stands nearest to the one you stabbed reels as well
function knifeOn(f) {
  let near = null, far = 9; // prettier-ignore
  foesRound(f.p.x, f.p.z, 5, (g, w, d) => {
    if (g !== f && g.state !== "stagger" && d < far) ((near = g), (far = d));
  });
  if (!near) return;
  foeStagger(near, [(near.p.x - f.p.x) / (far || 1), 0, (near.p.z - f.p.z) / (far || 1)], 0.8);
  near.wait = Math.max(near.wait, 1.1);
}
// what a magnet drank flies to whoever is nearest it
function magnetGive(e) {
  const L = [];
  foesRound(e.x, e.z, 16, (f, w, d) => L.push([d, f]));
  L.sort((a, b) => a[0] - b[0]);
  for (let i = 0; i < Math.min(12, e.ate || 0) && L.length; i++) {
    const f = L[i % L.length][1], s = FOES.shots[(FOES.si = (FOES.si + 1) % FOES.shots.length)]; // prettier-ignore
    vset(GRP, f.p.x - e.x, 1.2 - e.y, f.p.z - e.z);
    vunit(GRP);
    Object.assign(s, { on: true, mine: true, round: true, by: false, ate: true, t: 0, h: -1, x: e.x, y: e.y + 0.3, z: e.z, vx: GRP[0] * 45, vy: GRP[1] * 45, vz: GRP[2] * 45 }); // prettier-ignore
  }
  if (e.ate && L.length) sfx("echoAll", [e.x, e.y, e.z], 1);
}
// once a frame of a fight. mine: your own time
function gripsTick(dt, mine) {
  const G = GRIPS, b = BODY, id = GUN.id; // prettier-ignore
  G.full = Math.max(0, G.full - mine);
  G.swapT += mine;
  if (G.again > 0 && (G.again -= mine) <= 0 && id === "tack" && GUN.state === "ready" && !FIGHT.down) {
    const n = GUN.load.tack;
    G.twice = true;
    GUN.load.tack = Math.max(1, n);
    gunFire(GUNS.tack);
    GUN.load.tack = Math.max(n, GUN.load.tack);
    G.twice = false;
  }
  if (GUN.state === "swap" && !GUN.next && holds("tack", "tackIn")) {
    GUN.state = "ready";
    GUN.up = 1;
    if (!G.full) ((G.full = 4), (GUN.load.tack = GUNS.tack.load));
  }
  if (GUN.firing && holds("maul", "maulSpin")) GUN.spin = 1;
  if (GUN.held && holds("needle", "needleHold")) FIGHT.breath = Math.min(FIGHT.most, FIGHT.breath + mine * 0.475);
  for (let i = G.later.length - 1; i >= 0; i--) {
    const q = G.later[i];
    if ((q.t -= dt) <= 0) (G.later.splice(i, 1), q.run());
  }
  // the Gyre's rush ends
  if (ARMS.rush > 0) G.rush = true;
  else if (G.rush) {
    G.rush = false;
    if (skill("gyreShock"))
      (foesRound(b.x, b.z, 3.2, (f, w) => foeStagger(f, [w[0], 0, w[2]], 2.6)), sfx("slam", null, 0.9), (MOVE.dipV -= 0.7));
  }
  if (id === "torch" && ROUNDS.heat > 0.4 && GUN.firing && skill("torchWind")) (gunAim(), foesSweep(EYEP, AIMD, 5, 0.75));
  if (skill("echoEar") && GUN.have && (id === "echo" || GUN.belt.includes("echo")))
    for (const s of FOES.shots) if (s.on && !s.mine && !s.by && len3(s.x - b.x, s.y - b.y - 1.1, s.z - b.z) < 2.4) s.by = true;
  if (ARMS.zones.length && skill("stillRest") && armsPace(b.x, b.y + 1, b.z) < 1) FIGHT.breath = FIGHT.most;
  for (const e of ARMS.fly) {
    if (!e.on) continue;
    if (e.id === "knife" && (e.rest || e.foe) && e.t > 1 && skill("knifeBack"))
      armFlyEnd(e, () => ((GUN.load.knife = 1), sfx("blade", null, 0.8)));
    else if (e.id === "limpet" && e.rest && e.t > 0.7 && skill("limpetStep")) {
      let near = false;
      foesRound(e.x, e.z, 1.5, () => (near = true));
      if (near) armFlyEnd(e, () => armBurst(e.x, e.y, e.z, 3, 6, 5));
    } else if (e.id === "magnet" && e.rest && skill("magnetGun")) foesRound(e.x, e.z, 4.5, cellOut);
  }
  if ((G.beat -= dt) > 0) return;
  G.beat = 0.5;
  const burn = skill("torchLeap"), scald = skill("steamScald") && STEAM.all.some(s => s.hot); // prettier-ignore
  if (!burn && !scald) return;
  for (const f of FOES.list) {
    if (f.dead || f.off || f.state === "held") continue;
    if (burn && !(f.alight > 0) && FOES.list.some(g => g !== f && g.alight > 0.3 && !g.off && len2(g.p.x - f.p.x, g.p.z - f.p.z) < 1.8)) fireOn(f, 2.4); // prettier-ignore
    if (!scald || !f.awake || f.K.fly || !STEAM.all.some(s => s.hot && s.thick > 0.5 && len2(s.at[0] - f.p.x, s.at[2] - f.p.z) < s.r)) continue; // prettier-ignore
    f.charge = 0;
    deedBy("throw", () => foeHurt(f, 0.5, [0.01, 0, 0], [f.p.x, 1.2, f.p.z], false, true))();
  }
}
{
  const fire = gunFire, hurt = foeHurt, fall = foeFall, kick = gunKick, climb = gunClimb, burst = armBurst, fling = armFling, go = armTieGo, pull = armTiePull, swap = armSwap, letGo = armLetGo, all = armEchoAll, guard = armGuard, reach = armReach, slam = armSlam, hook = armHook, steam = armSteam, can = grabCan, tick = foesTick, open = fightOpen; // prettier-ignore
  const real = () => FOES.list.some(f => !f.dead && !f.off);
  gunFire = g => {
    const id = GUN.id;
    if (GREAT.on === "mine" || GREAT.on === "stop") return fire(g);
    if (!GRIPS.twice && FOES.list.some(deedOut) && LEANS["arms." + id]) lean("arms." + id, 0.12);
    if (id === "arc") ARMS.leapt = 0;
    const hot = holds("rasp", "raspGlow") && GUN.load.rasp <= 8;
    fire(g);
    const met = FIRED.met;
    if (id === "tack" && !GRIPS.twice && skill("tackTwo")) GRIPS.again = 0.075;
    else if (id === "gate") {
      if (skill("gateWide"))
        for (const f of met)
          if (!f.dead && len2(f.p.x - BODY.x, f.p.z - BODY.z) < 5.5) (f.shield && foeUnshield(f, AIMD), foeStagger(f, AIMD, 3));
      if (skill("gateJump") && AIMD[1] < -0.7) (moveShove(0, 6.4, 0), (MOVE.airLeft = airMost()));
    } else if (id === "needle" && skill("needleWall")) (gunAim(), knockThrough(40, 0.9975, g.hurt, true));
    else if (id === "arc" && ARMS.leapt > 2 && skill("arcBack")) roundBack("arc");
    if (hot) for (const f of met) fireOn(f, 2.6);
  };
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return;
    const how = deedHow(), id = GUN.id, mine = how === "hand" || (how === "gun" && !(f.alight > 0 && id !== "torch")); // prettier-ignore
    if (!mine) return hurt(f, n, dir, at, head, through);
    if (LEANS["arms." + id]) lean("arms." + id, 0.4);
    const ribs = id === "knife" && f.state === "stagger" && skill("knifeReel");
    f.knew = f.awake;
    hurt(f, n, dir, at, head, through);
    f.knew = undefined;
    if (id === "tack" && head && !GRIPS.twice && skill("tackHead")) roundBack("tack");
    if (id === "iron") GRIPS.hook = f;
    if (ribs) knifeOn(f);
    if (f.dead) return;
    if (id === "maul" && skill("maulNail") && (f.nails = (f.nails || 0) + 1) >= 6) {
      f.nails = 0;
      foeStagger(f, dir, 0.05);
      f.wait = 1.9;
      sfx("stick", at, 1);
    } else if (id === "arc" && skill("arcDead")) ((f.charge = 0), (f.blow = null), (f.wait = Math.max(f.wait, 2)));
    else if (id === "iron" && skill("ironGun")) cellOut(f);
    else if (id === "baton" && skill("batonJump"))
      foesRound(f.p.x, f.p.z, 3.2, (g, w) => {
        if (g === f || g.state === "stagger") return;
        armBolt([f.p.x, 1.2, f.p.z], [g.p.x, 1.2, g.p.z]);
        foeStagger(g, [w[0], 0, w[2]], 0.8);
        g.wait = 1.1;
      });
  };
  foeFall = (f, dir, push, head) => {
    const how = deedHow(), woke = f.knew ?? f.awake; // prettier-ignore
    fall(f, dir, push, head);
    if (how === "gun" && holds("gate", "gateOne")) roundBack("gate");
    if (how === "gun" && !woke && holds("hush", "hushSoft")) f.found = true;
    if (how !== "theirs" && GRIPS.swapT < 3 && skill("swapFree")) ((GRIPS.swapT = 9), roundBack("swap"));
  };
  gunKick = (k, n) => kick(k, gunSteady() ? n * 0.12 : n);
  gunClimb = g => {
    if (!holds("rasp", "raspCalm")) return climb(g);
    if (GUN.aim > 0.6 || Math.random() < 0.5) return;
    climb(g);
  };
  // 9: a ball of the Lob, 5: a Limpet (43)
  armBurst = (x, y, z, r, n, you) => {
    if (you === 5 && skill("limpetPull")) {
      foesRound(
        x,
        z,
        5.5,
        (f, w, d) => d > 0.6 && !(f.K.poise > 5) && foeStagger(f, [-w[0], 0, -w[2]], Math.min(22, (d - 0.6) * 4.6)),
      );
      sfx("magnet", [x, y, z], 1);
      GRIPS.later.push({ t: 0.28, run: () => burst(x, y, z, r, n, you) });
      return 0;
    }
    const near = you && len3(BODY.x - x, BODY.y + 0.9 - y, BODY.z - z) < r + 0.6, hits = burst(x, y, z, r, n, you); // prettier-ignore
    if (you === 9 && near && skill("lobRide")) ((BODY.vy *= 1.35), (FIGHT.breath = FIGHT.most));
    if (you === 9 && skill("lobThree"))
      for (let i = 0; i < 3; i++) {
        const a = i * 2.094 + x, c = x + Math.cos(a) * 1.8, q = z + Math.sin(a) * 1.8; // prettier-ignore
        GRIPS.later.push({ t: 0.16 + i * 0.09, run: () => burst(c, y, q, 1.6, 1.4, 0) });
      }
    return hits;
  };
  armFling = (id, ...a) => {
    const w = "arms." + (id === "ball" ? "lob" : id);
    if (LEANS[w] && real()) lean(w, 0.7);
    return fling(id, ...a);
  };
  armTieGo = T => {
    go(T);
    if (skill("tieGun")) for (const q of [T.a, T.b]) if (q.f && !q.f.dead) cellOut(q.f);
  };
  // (the line sits in a wall: you go to it)
  armTiePull = () => {
    const T = ARMS.tie;
    if (!T || T.b || T.a.f || !skill("tieFly")) return pull();
    const x = T.a.at[0] - BODY.x, y = T.a.at[1] - BODY.y - 0.6, z = T.a.at[2] - BODY.z, d = len3(x, y, z) || 1, v = Math.min(15, 5 + d); // prettier-ignore
    T.b = { f: null, at: [BODY.x, BODY.y + 1.1, BODY.z] };
    T.t = 0;
    BODY.vx = BODY.vz = 0;
    moveShove((x / d) * v, Math.max(3, (y / d) * v + 2.4), (z / d) * v);
    MOVE.airLeft = airMost();
    sfx("ironPull", null, 1);
  };
  armSwap = g => {
    const x = BODY.x, z = BODY.z, ok = swap(g); // prettier-ignore
    if (!ok) return ok;
    GRIPS.swapT = 0;
    if (skill("swapSick")) foesRound(x, z, 0.5, f => dazzle(f, 3));
    return ok;
  };
  armLetGo = () => {
    if (skill("stillThrow")) {
      gunAim();
      const d = [AIMD[0], 0, AIMD[2]];
      for (const Z of ARMS.zones)
        foesRound(Z.x, Z.z, Z.r, f => {
          deedBy("ball", () => foeHurt(f, 3, d, [f.p.x, 1.1, f.p.z], false, true))();
          foeStagger(f, d, 3.4);
          foeBall(f, d);
        });
    }
    letGo();
  };
  armEchoAll = () => {
    const n = Math.floor(GUN.load.echo);
    all();
    if (n > 3 && !GUN.load.echo && skill("echoSlow")) slowAnyway();
  };
  armGuard = (kind, secs) => guard(kind, kind === "baton" && skill("batonLong") ? secs * 2.2 : secs);
  armReach = (far, wide, run, most) => reach(far, holds("hammer", "hammerRound") ? 3.2 : wide, run, most);
  armSlam = () => {
    const floor = BODY.ground;
    slam();
    if (floor && skill("hammerQuake"))
      burst(BODY.x + Math.cos(BODY.yaw) * 1.4, BODY.y + 0.3, BODY.z + Math.sin(BODY.yaw) * 1.4, 2.8, 1, 0);
  };
  armHook = () => {
    GRIPS.hook = null;
    hook();
    const f = GRIPS.hook;
    if (!f || f.dead || !skill("ironSwing")) return;
    vset(GRQ, BODY.x - f.p.x, 0, BODY.z - f.p.z);
    vunit(GRQ);
    foeBall(f, GRQ);
  };
  armSteam = (x, y, z) => {
    steam(x, y, z);
    const s = STEAM.all.at(-1);
    if (skill("steamBig")) ((s.r = 3.5), (s.life = 17));
    s.hot = true;
  };
  grabCan = f => {
    if (can(f)) return true;
    if (!(f.blind > 0) || !skill("flashGrab") || f.dead || f.off || f.state === "held" || f.K.fly || f.shield) return false;
    const x = f.p.x - BODY.x, z = f.p.z - BODY.z; // prettier-ignore
    return len2(x, z) < HOLD.reach && Math.abs(BODY.y) < 0.5 && Math.abs(turnTo(BODY.yaw, Math.atan2(z, x))) < 0.8;
  };
  foesTick = dt => {
    tick(dt);
    gripsTick(dt, dt / Math.max(0.01, PACES.world || 1) * (PACES.you || 1)); // prettier-ignore
  };
  fightOpen = () => {
    open();
    Object.assign(GRIPS, { again: 0, twice: false, full: 0, swapT: 9, later: [], hook: null, beat: 0, rush: false });
  };
  const flash = e => skill("flashTouch") && armFlyEnd(e, () => armFlash(e));
  Object.assign(FLIES.flash, { touch: flash, foe: flash });
  FLIES.magnet.end = e => skill("magnetBack") && magnetGive(e);
  // (numbers of a gun that a skill changes)
  const grows = (id, key, name, more) => {
    const was = GUNS[id][key];
    Object.defineProperty(GUNS[id], key, { get: () => (skill(name) ? more : was), enumerable: true });
  };
  grows("skip", "jumps", "skipMore", 7);
  grows("skip", "far", "skipMore", 46);
  grows("hush", "gap", "hushFast", 0.22);
}

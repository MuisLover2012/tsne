// ===== kinds: what the skills of a whole kind of weapon (24d) do. Loaded after 64, in the same way as 63. Test: tools/skills.js =====
// drew: until drawing slows time again; dodged: left of the moment after a dodge; last: who the last round hit; warm, keep: seconds that nothing is used, and what stays in the gun;
// red: the gun whose next round bursts; sure: how long you aimed; away: how long each gun hangs on your back; shell: until the next goes in; off, blown: rests; light: seconds that breath is free
const KIN = { drew: 0, dodged: 0, last: null, warm: 0, keep: 0, red: "", sure: 0, away: {}, shell: 0, off: 0, light: 0, blown: 0, swat: 0, shot: 9, state: "", load: 0, id: "", met: [], sharp: false, free: false }; // prettier-ignore
const KINP = v3(), KINQ = v3(); // prettier-ignore
// do you hold a weapon of this kind, and have you learned this?
const kindHas = (kind, id) => KIND_OF[GUN.id] === kind && skill(id);
// one more round for gun `id` out of your pockets, up to n; says how many went in
function kindFill(id, n) {
  const got = ammoDraw(id, Math.min(n, GUNS[id].load - GUN.load[id]));
  if (got > 0) GUN.load[id] += got;
  return got;
}
// whoever is nearest to the middle of your look and in sight, no further off it than `wide` radians
function kindNear(wide, far) {
  let best = null, bw = wide; // prettier-ignore
  foesRound(BODY.x, BODY.z, far, f => {
    const a = armOff(f.p.x, f.p.z);
    if (a < bw && seesYou(f.p.x, f.K.fly ? f.p.neck.p[1] : 1.3 + (f.p.base || 0), f.p.z)) ((bw = a), (best = f));
  });
  return best;
}
// Step and shoot: your hands turn to the nearest head for this one round, your eyes stay where they are
function kindSnap(run) {
  const f = kindNear(0.6, 26), b = BODY; // prettier-ignore
  if (!f) return run();
  const { yaw, pitch } = b, p = f.p.neck; // prettier-ignore
  gunAim();
  toWorld(KINP, p, 0, 0.18 * f.p.k, 0);
  const x = KINP[0] - EYEP[0], y = KINP[1] - EYEP[1], z = KINP[2] - EYEP[2]; // prettier-ignore
  const to = [Math.atan2(z, x), Math.atan2(y, len2(x, z))];
  [b.yaw, b.pitch] = to;
  KIN.sharp = true;
  run();
  KIN.sharp = false;
  b.yaw += yaw - to[0];
  b.pitch += pitch - to[1];
}
// Not a miss: from where the round hit the wall to whoever stands nearest to that place
function kindBounce(g) {
  const far = g.far || 40, wall = useRay(EYEP, SHOT, far); // prettier-ignore
  if (wall > far - 0.5) return;
  vadd(KINP, EYEP, SHOT, wall - 0.12);
  let best = null, bd = 12; // prettier-ignore
  foesRound(KINP[0], KINP[2], 12, (f, w, d) => {
    vset(KINQ, f.p.x - KINP[0], (f.K.fly ? f.p.neck.p[1] : 1.2) - KINP[1], f.p.z - KINP[2]);
    const l = len3(KINQ[0], KINQ[1], KINQ[2]);
    vunit(KINQ);
    if (d < bd && useRay(KINP, KINQ, l) > l - 0.4) ((bd = d), (best = f));
  });
  if (!best) return;
  vset(KINQ, best.p.x, best.K.fly ? best.p.neck.p[1] : 1.2, best.p.z);
  Object.assign(fxTracer(KINP, KINQ), { v: 230, w: 0.35, l: 0.9 });
  sfx("turn", KINP, 0.8);
  vset(AR, KINQ[0] - KINP[0], KINQ[1] - KINP[1], KINQ[2] - KINP[2]);
  vunit(AR);
  foeHurt(best, g.hurt, [...AR], [...KINQ], false, true);
}
// The last of it: everything goes at once
function kindBlown() {
  KIN.blown = 8;
  const b = BODY;
  foesRound(b.x, b.z, 5.5, (f, w) => (f.shield && foeUnshield(f, w), foeStagger(f, [w[0], 0, w[2]], 2.8)));
  for (const s of FOES.shots) if (s.on && !s.mine && len3(s.x - b.x, s.y - b.y - 1.1, s.z - b.z) < 7) foeShotEnd(s, true);
  for (let i = 0; i < 18; i++) fxSpark(b.x + Math.cos(i * 0.35), b.y + 0.7, b.z + Math.sin(i * 0.35), Math.cos(i * 0.35) * 6, 1.5, Math.sin(i * 0.35) * 6, 3, 0.4); // prettier-ignore
  sfx("slam", null, 1);
  MOVE.dipV -= 0.8;
}
// once a frame of a fight. mine: your own time
function kindTick(mine) {
  const K = KIN, G = GUN, id = G.id, kind = KIND_OF[id], b = BODY; // prettier-ignore
  for (const k of ["drew", "dodged", "warm", "off", "light", "blown", "swat"]) if (K[k] > 0) K[k] = Math.max(0, K[k] - mine);
  K.shot += mine;
  if (!id || FIGHT.down) return;
  // the weapon you had a moment ago: did it load, or run empty?
  if (K.id === id) {
    if (kind === "rifles" && K.state === "reload" && G.state === "ready" && G.load[id] > 0 && skill("rifleRed")) K.red = id;
    if (kind === "heavy" && K.load > 0 && G.load[id] <= 0 && !K.blown && skill("heavyLast") && FOES.list.some(deedOut)) kindBlown(); // prettier-ignore
  }
  if (kind === "fast" && K.warm > 0) G.load[id] = Math.max(G.load[id], Math.min(K.keep, GUNS[id].load));
  Object.assign(K, { id, state: G.state, load: G.load[id] });
  if (kind === "rifles" || kind === "snipers") K.sure = G.aim > 0.8 && G.state === "ready" ? K.sure + mine : 0;
  // on your back
  for (const q of G.belt) {
    if (KIND_OF[q] !== "rifles") continue;
    K.away[q] = q === id || G.next === q ? 0 : (K.away[q] || 0) + mine;
    if (K.away[q] > 2.5 && G.load[q] < GUNS[q].load && skill("rifleBack") && kindFill(q, 99)) (sfx("cellIn", null, 0.3), (K.red = skill("rifleRed") ? q : K.red)); // prettier-ignore
  }
  if (kind === "shotguns" && skill("shotRun") && G.state === "ready" && G.load[id] < GUNS[id].load && b.ground && (MOVE.kind === "slide" || b.pace > 1.2)) {
    if ((K.shell += mine) > 0.6) ((K.shell = 0), kindFill(id, 1) && sfx("cellIn", null, 0.5));
  } else K.shell = 0; // prettier-ignore
  if (kind === "snipers" && G.aim > 0.6 && skill("farSee"))
    foesRound(b.x, b.z, 70, f => armOff(f.p.x, f.p.z) < 0.3 && (f.marked = Math.max(f.marked || 0, 0.25)));
  if (kind === "heavy" && !K.off && G.firing && G.load[id] > 0 && skill("heavyOff"))
    foesRound(b.x, b.z, 1.7, (f, w) => {
      if (!f.awake || f.K.fly || armOff(f.p.x, f.p.z) > 1.2) return;
      K.off = 2.2;
      foeStagger(f, [w[0], 0, w[2]], 2.8);
      sfx("slam", f.p.pos, 0.7);
      GUN.backV += 1.2;
    });
  if (K.swat > 0) (gunAim(), foesSweep(EYEP, AIMD, 2.6, 0.45));
}
{
  const fire = gunFire, hurt = foeHurt, fall = foeFall, take = gunTake, tick = gunsTick, dodge = moveDodge, slide = moveSlide, breath = breathTake, steady = gunSteady, open = fightOpen; // prettier-ignore
  const teach = (id, n) => KIND_OF[id] && lean("kinds." + KIND_OF[id], n);
  const eased = () => KIN.light > 0 || (kindHas("fast", "fastFree") && GUN.firing && KIN.shot < 0.3);
  const free = run => () => {
    KIN.free = eased();
    try {
      return run();
    } finally {
      KIN.free = false;
    }
  };
  gunSteady = () => KIN.sharp || steady();
  breathTake = n => KIN.free || breath(n);
  moveSlide = free(slide);
  moveDodge = free(() => {
    const ok = dodge();
    if (ok) KIN.dodged = 0.9;
    return ok;
  });
  gunTake = id => {
    const was = GUN.id;
    take(id);
    if (GUN.next !== id || was === id) return;
    if (KIND_OF[was] === "heavy" && KIND_OF[id] !== "heavy" && skill("heavyLight")) KIN.light = 4;
    if (KIND_OF[id] === "pistols" && !KIN.drew && skill("handDraw") && FOES.list.some(deedOut)) ((KIN.drew = 9), slowAnyway());
  };
  // one blow or one round of a kind
  const shot = g => {
    const K = KIN, id = GUN.id, kind = KIND_OF[id]; // prettier-ignore
    if (kind === "close") {
      const f = skill("closeStep") && !armReachable(1.9) && kindNear(0.45, 5.5);
      if (f) {
        const x = f.p.x - BODY.x, z = f.p.z - BODY.z, d = len2(x, z), v = Math.min(17, (d - 1) * 5.2); // prettier-ignore
        moveShove((x / d) * v, 0, (z / d) * v);
        sfx("dodge", null, 0.6);
      }
      if (skill("closeSwat")) K.swat = 0.45;
      return fire(g);
    }
    if (kind === "shotguns" && BODY.low > 0.6 && skill("shotLump"))
      g = Object.create(g, { pellets: { value: 0 }, spread: { value: 0.002 }, hurt: { value: g.hurt * g.pellets * 0.7 }, far: { value: 60 } }); // prettier-ignore
    const sure = kind === "rifles" && K.sure > 0.7 && skill("rifleSure"), red = K.red === id; // prettier-ignore
    if (red) K.red = "";
    fire(g);
    const met = K.met;
    if (kind === "pistols") {
      if (met.length && met[0] !== K.last && K.last && skill("handEach")) roundBack(id);
      if (met.length) K.last = met[0];
    } else if (kind === "rifles") {
      if (red) armBurst(HITP[0], HITP[1], HITP[2], 2.2, 1.4, 0);
      if (sure) for (const f of met) if (!f.dead) (f.shield && foeUnshield(f, AIMD), foeStagger(f, AIMD, 2.6));
      K.sure = 0;
    } else if (kind === "snipers") {
      if (!met.length && skill("farMiss")) kindBounce(g);
      if (BODY.low > 0.6 && skill("farGone")) {
        USED.vanish = Math.max(USED.vanish, 2);
        for (const f of FOES.list) if (deedOut(f) && f.state !== "held") foeLose(f);
      }
    } else if (kind === "shotguns") {
      if (skill("shotBlind")) foesRound(BODY.x, BODY.z, 4, f => armOff(f.p.x, f.p.z) < 0.6 && dazzle(f, 1.6));
      if (!g.pellets) for (const f of met) if (!f.dead) (f.shield && foeUnshield(f, AIMD), foeStagger(f, AIMD, 3));
    }
  };
  gunFire = g => {
    if (GREAT.on === "mine" || GREAT.on === "stop") return fire(g);
    const kind = KIND_OF[GUN.id];
    if (!kind) return fire(g);
    KIN.met = [];
    KIN.shot = 0;
    if (FOES.list.some(deedOut)) teach(GUN.id, 0.12);
    if (kind === "pistols" && KIN.dodged > 0 && skill("handStep")) ((KIN.dodged = 0), kindSnap(() => shot(g)));
    else shot(g);
  };
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return;
    const how = deedHow(), id = GUN.id, kind = KIND_OF[id]; // prettier-ignore
    if (!kind || (how !== "hand" && how !== "gun")) return hurt(f, n, dir, at, head, through);
    if (!KIN.met.includes(f)) KIN.met.push(f);
    teach(id, 0.4);
    hurt(f, n, dir, at, head, through);
    if (how === "hand" && kind === "close" && skill("closeLoad")) {
      const q = [GUN.last, ...GUN.belt].find(b => GUN.belt.includes(b) && b && GUNS[b].reload && GUN.load[b] < GUNS[b].load); // (the one you had last goes first)
      if (q && kindFill(q, Math.ceil(GUNS[q].load * 0.2))) sfx("cellIn", null, 0.5);
    }
    if (f.dead || kind !== "fast" || !skill("fastPick")) return;
    f.picked = (f.picked || 0) + 1;
    if (f.picked < 7) return;
    if (f.shield) ((f.picked = 0), foeUnshield(f, dir));
    else if (f.picked > 9) ((f.picked = 0), cellOut(f));
  };
  foeFall = (f, dir, push, head) => {
    const how = deedHow();
    fall(f, dir, push, head);
    if (how === "gun" && kindHas("fast", "fastWarm")) ((KIN.warm = 3), (KIN.keep = Math.max(1, GUN.load[GUN.id])));
  };
  gunsTick = (dt, mine) => (tick(dt, mine), kindTick(mine));
  fightOpen = () => {
    open();
    Object.assign(KIN, { drew: 0, dodged: 0, last: null, warm: 0, red: "", sure: 0, away: {}, shell: 0, off: 0, light: 0, blown: 0, swat: 0, shot: 9, id: "", met: [], sharp: false, free: false }); // prettier-ignore
  };
}
// is anybody within reach of your hand already?
function armReachable(far) {
  return FOES.list.some(f => !f.dead && !f.off && len2(f.p.x - BODY.x, f.p.z - BODY.z) < far && armOff(f.p.x, f.p.z) < 0.7);
}

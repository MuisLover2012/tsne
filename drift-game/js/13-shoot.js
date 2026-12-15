// ===== getting hurt, healing, and firing your gun: reloads, shots and what they hit =====
// a hit on you: armour (14-armor) takes its share through the "youhurt" event, health takes the rest.
// Returns true if it put you down. Nothing lands while P.safe (a game time) is ahead: a killcam keeps it there
function hurtYou(dmg, how) {
  if (TIME < (P.safe || 0)) return false;
  const h = { dmg, how };
  emit("youhurt", h);
  S.hp = Math.max(0, S.hp - Math.round(h.dmg));
  hurtFlash();
  snd("hurt");
  return S.hp <= 0;
}
// health: out of a fight you slowly heal back to half (5 at a time), and implants (stat "regen") heal all the time;
// a heartbeat when you're low
function healTick(dt) {
  const rg = stat("regen", 0);
  if (rg > 0 && S.hp > 0 && S.hp < S.maxHp) S.hp = Math.min(S.maxHp, S.hp + rg * dt);
  const fight = ENEMIES.some(e => !e.dead && (HOSTILE || e.aggro));
  P.regT = fight ? 0 : (P.regT || 0) + dt;
  if (P.regT > 4.5 && S.hp < Math.ceil(S.maxHp / 2)) {
    P.regT = 3.3;
    S.hp = Math.min(Math.ceil(S.maxHp / 2), S.hp + 5);
  }
  const lo = S.hp <= Math.max(1, Math.floor(S.maxHp / 3));
  document.body.classList.toggle("lowhp", lo);
  if (lo && TIME % 1.1 < dt) sfx("heart", 0.8);
  emit("tick", { dt });
}
// walk over dropped cells to pick them up
function lootTick() {
  for (let i = LOOT.length - 1; i >= 0; i--) {
    const l = LOOT[i];
    if (Math.hypot(l.x - P.x, l.y - P.y) < 0.45) {
      LOOT.splice(i, 1);
      sfx("tink");
      if (l.stim) {
        S.stims++;
        toast("+1 stim (F to use)", 1.2);
        continue;
      }
      S.res += l.n;
      toast("+" + l.n + " pistol packs", 1.2);
    }
  }
}
// start a reload
function startReload() {
  P.rel = relTime();
  sfx("reload");
}
// the gun: drawing and holstering take a moment; aiming, recoil, spread, reloading, the trigger
function gunTick(dt) {
  P.gun = clamp(P.gun + (S.armed ? 1 / stat("swap", 0.33) : -3) * dt, 0, 1); // a gun comes up in "swap" seconds (Reflex: quicker)
  const slideAim = P.slide > 0 && stat("slideAim", 0) > 0; // Slide shot (15e): a slide doesn't spoil your aim
  P.low +=
    ((P.run || (P.slide > 0 && !slideAim) || (P.wall && P.wall.kind === "hang") || P.vault || P.thr > 0 || P.drag || P.busy > 0
      ? 1
      : 0) -
      P.low) *
    Math.min(1, dt * 9);
  P.ads += ((rDown && S.armed && !P.run && P.rel <= 0 && P.gun >= 1 ? 1 : 0) - P.ads) * Math.min(1, dt * stat("aimSpeed", 10));
  P.rec = Math.max(0, P.rec - dt * 8);
  P.shake = Math.max(0, P.shake - dt);
  P.hm -= dt;
  P.crit = (P.crit || 0) - dt;
  P.hdT -= dt;
  P.bloom = Math.max(0, P.bloom - dt * 0.09);
  P.sp =
    stat("spread", 1) *
    (0.004 +
      P.bloom +
      (slideAim ? 0 : Math.min(1, P.spd / 2) * 0.045 + (P.dodgeT > 0 || P.slide > 0 ? 0.03 : 0) + (P.jz > 0 ? 0.025 : 0))) *
    (1 - 0.75 * P.ads) *
    (1 - 0.3 * P.cr);
  if (P.rel > 0) {
    P.rel -= dt;
    if (P.rel <= 0) {
      const n = Math.min(MAGN() - S.mag, S.res);
      S.mag += n;
      S.res -= n;
    }
  }
  if (keys.KeyR && P.rel <= 0 && S.armed && S.mag < MAGN() && S.res > 0) startReload();
  P.cd -= dt;
  P.fire -= dt;
  // self-loading guns put rounds back in the magazine on their own, from nothing
  const sl = stat("selfLoad", 0);
  if (sl > 0 && S.mag < MAGN() && P.rel <= 0) {
    P.selfT = (P.selfT || 0) + sl * dt;
    if (P.selfT >= 1) {
      P.selfT -= 1;
      S.mag++;
    }
  }
  // a burst gun finishes its burst on its own once the trigger is pulled
  if (P.burstLeft > 0 && P.cd <= 0 && S.mag > 0 && S.armed && P.rel <= 0) {
    P.burstLeft--;
    shootWalk();
    P.cd = P.burstLeft > 0 ? 0.06 : stat("fireCd", 0.26);
  }
  const trig = ((mouseDown && document.pointerLockElement) || keys.KeyJ) && !P.vault && !P.drag && !(P.busy > 0); // busy: bandaging (15i)
  if (trig) {
    if (!S.armed) {
      if (!P.trig) toggleGun();
    } else {
      if (P.run) P.noRun = 0.4;
      // bolt-action and burst guns: one shot (or one burst) per pull
      const semi = (stat("semi", 0) > 0 || stat("burst", 1) > 1) && P.trig;
      if (!semi && P.gun >= 1 && P.low < 0.35 && P.rel <= 0 && (P.cd <= 0 || (!P.trig && P.cd <= 0.1))) {
        if (S.mag > 0) {
          shootWalk();
          if (stat("burst", 1) > 1) {
            P.burstLeft = Math.round(stat("burst", 1)) - 1; // the rest of the burst follows on its own
            P.cd = 0.06;
          }
        } else if (!P.trig) {
          sfx("empty");
          if (S.res > 0) startReload();
        }
      }
    }
    P.trig = true;
    P.spin = Math.min(1, (P.spin || 0) + dt / Math.max(0.01, stat("spinUp", 0))); // spinning up while held
  } else {
    P.trig = false;
    P.spin = 0;
  }
}
// seeking rounds (smart guns): bend the shot toward the nearest guard you can see within a few degrees of your aim
function seekBend() {
  const cone = stat("seek", 0);
  if (cone <= 0) return 0;
  let best = 0,
    bd = cone;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const d = angDiff(P.a, Math.atan2(e.y - P.y, e.x - P.x));
    if (Math.abs(d) < Math.abs(bd) && los(P.x, P.y, e.x, e.y)) [best, bd] = [d, d];
  }
  return best;
}
// an exploding round: everyone near the impact (but the one it hit) takes a share, with a flash and a bang
function splashAt(x, y, z, hit) {
  const r = stat("splash", 0);
  burst(x, y, z, 14, [3, 4, 12]);
  DLIGHTS.push({ k: "flash", x, y, r: 2.5, i: 1.6, lv: 0.4, c: [255, 170, 90] });
  sfx("impact", 1);
  for (const e of ENEMIES) {
    if (e.dead || e === hit) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d < r && los(x, y, e.x, e.y))
      hurtFoe(e, 30 * stat("damage", 1) * (1 - d / r), (e.x - x) / (d || 1), (e.y - y) / (d || 1), 2, 0.4);
  }
}
// fire one round: kick, noise and flash, then a true 3D hitscan from the crosshair (plus spread), and what it hits
function shootWalk() {
  if (MODE === "eva") return evaFire(); // out on a spacewalk (17b)
  fireKick();
  // a scatter gun fires several pellets in a wider cone, each doing its share of the damage
  const n = Math.round(stat("pellets", 1));
  for (let i = 0; i < n; i++) shootRound(n > 1 ? 0.035 : 0, n);
  ejectCasing();
  if (GW)
    fxBurst("gunsmoke", GW[0] + DX * 0.12, GW[1] + DY * 0.12, GW[2] + 0.05, 2, 0.6, 0.8, { dir: [DX, DY, 0.3], spread: 0.6 }); // smoke off your barrel
}
// one round (or pellet) from the crosshair, spread by your aim plus any extra cone
function shootRound(cone, n = 1) {
  const sp = P.sp + cone,
    ca = P.a + seekBend() + (Math.random() - 0.5) * 2 * sp,
    rv = (Math.random() - 0.5) * 2 * sp,
    dx = Math.cos(ca),
    dy = Math.sin(ca),
    h = traceShot(dx, dy, rv),
    who = h.who,
    ix = CX + dx * h.t,
    iy = CY + dy * h.t,
    iz = h.zAt(h.t);
  P.tr = { x: ix, y: iy, z: iz };
  hazeLine(CX, CY, ix, iy, HAZE.trail); // a faint trail of the round's smoke hangs in the air (05d-haze)
  if (stat("beam", 0) > 0)
    addTrail(
      [
        [CX + dx * 0.3 - dy * 0.06, CY + dy * 0.3 + dx * 0.06, CHt - 0.08],
        [ix, iy, iz],
      ],
      GUN_TRACER,
      stat("beam", 0),
    );
  if (stat("splash", 0) > 0) splashAt(ix - dx * 0.1, iy - dy * 0.1, iz, who);
  nearMiss(CX, CY, ix, iy, who);
  bulletFlight(CX, CY, ix, iy); // the round tearing off downrange (02b-acoustics)
  const sneakNpc = h.kind === "npc" && unaware(who); // before the bang reaches them
  emit("shot", { x: P.x, y: P.y, quiet: !!S.supp, hit: h.kind, who, ax: CX, ay: CY, bx: ix, by: iy });
  if (h.kind === "npc") shotHitPerson(who, iz, dx, dy, sneakNpc);
  else if (h.kind === "enemy") shotHitGuard(who, ix, iy, iz, dx, dy);
  else if (h.kind === "prop" && hitProp(who, ix, iy, iz, dx, dy, (SHOT.body * stat("damage", 1)) / n, "you"))
    shotHitSurface(ix, iy, iz, dx, dy, true);
  else if (!(h.kind === "ceil" && shootLamp(ix, iy))) {
    if (h.kind === "wall") hitPillar(ix + dx * 0.03, iy + dy * 0.03, (SHOT.body * stat("damage", 1)) / n, "you", iz, dx, dy); // 13p
    shotHitSurface(ix, iy, iz, dx, dy, false, h.kind);
  }
}
// recoil, as stats a gun sets (15a WKICK): up (view climb per shot, in pitch units), ramp (how much more each shot in a
// string climbs, by the tenth), drift (a steady pull sideways per shot, radians), wave (a sideways sway that follows
// the string, so a pattern can be learned), jitter (random sideways), recover (how fast the view settles), ret (how
// much of the climb settles back), shake, punch (the gun's jolt back in your hands), flash (muzzle flash size)
const KICK0 = { up: 3.8, ramp: 0, drift: 0, wave: 0, jitter: 0.012, recover: 7, ret: 0.8, shake: 0.07, punch: 1, flash: 1 };
const kick = k => stat("kick_" + k, KICK0[k]);
// the pistol going off: ammo, noise, rumble, recoil kick, muzzle flash and growing spread
function fireKick() {
  if (!(stat("freeShot", 0) > 0 && Math.random() < stat("freeShot", 0))) S.mag--; // a rage (15c) can keep the magazine full
  // a loud shot carries at least 10 cells whatever quietens it; a suppressed one a few cells, and anyone who sees
  // you fire it notices (stealthNoise)
  stealthNoise(P.x, P.y, S.supp ? 4 * stat("gunNoise", 1) + 1 : Math.max(10, FIGHT.gun * stat("gunNoise", 1)), !!S.supp);
  rumble(90, 0.25, 0.55);
  // the pistol's fastest follow-up; other guns change it, and a spin-up gun fires up to 2.5x faster once spun
  P.cd = stat("fireCd", 0.26) * (stat("spinUp", 0) > 0 ? 1 - 0.6 * (P.spin || 0) : 1);
  P.fire = 0.05;
  P.flashT = S.supp ? 0.25 : 0.5; // the flash shows where you are, even in the dark
  P.rec = kick("punch");
  P.shake = Math.max(P.shake, kick("shake"));
  // a string of shots: the count resets after a short pause, and the pattern follows the count
  P.shotN = TIME - (P.lastShot ?? -9) < P.cd + 0.3 ? (P.shotN || 0) + 1 : 0;
  P.lastShot = TIME;
  const n = Math.min(P.shotN, 10),
    ctl = (1 - 0.4 * P.ads) * (1 - 0.3 * P.cr) * stat("recoil", 1),
    up = kick("up") * (1 + (kick("ramp") * n) / 10) * (0.88 + Math.random() * 0.24) * ctl;
  P.pitch += up;
  P.rk += up;
  P.a += (kick("drift") + Math.sin(n * 1.3) * kick("wave") + (Math.random() - 0.5) * kick("jitter")) * ctl;
  P.bloom = Math.min(0.045, P.bloom + 0.011);
  sfx(S.supp ? "sgun" : GUN_SOUND);
}
// follow a round from the camera along (dx, dy), rising or falling by rv: the first wall, floor, ceiling, body or
// prop it meets. Returns { kind, who, t (distance), zAt (height at a distance) }
function traceShot(dx, dy, rv) {
  const den = H / 2 - HZ + rv * FV,
    zAt = t => CHt - (den * t) / FV;
  const h = { kind: "wall", who: null, t: rayWall(CX, CY, dx, dy), zAt, dx, dy };
  const surf = den > 0 ? ["floor", (CHt * FV) / den] : den < 0 ? ["ceil", ((CHt - (CUR.ceil || 1)) * FV) / den] : null;
  if (surf && surf[1] < h.t) [h.kind, h.t] = surf;
  // bodies: an upright cylinder, lower when crouched (or cowering, or sitting to eat)
  const body = (kind, o, low) => {
    const px = o.x - CX,
      py = o.y - CY,
      pr = px * dx + py * dy,
      pp = Math.abs(px * dy - py * dx);
    if (pr < 0.1 || pp > 0.2) return;
    const t = pr - Math.sqrt(0.04 - pp * pp),
      z = zAt(t);
    if (t > 0 && t < h.t && z > 0 && z < TOP_Z * (low ? 0.73 : 1)) [h.kind, h.who, h.t] = [kind, o, t];
  };
  for (const e of ENEMIES) if (!e.dead && !e.held) body("enemy", e, e.crouch); // not someone you're holding
  for (const p of PEOPLE) if (!p.dead && !p.enemy) body("npc", p, p.act === "cower" || p.act === "eat");
  for (let t = 0.2; t < h.t; t += 0.03) {
    const pr = propHit(CX + dx * t, CY + dy * t, zAt(t));
    if (pr) {
      [h.kind, h.who, h.t] = ["prop", pr, t];
      break;
    }
  }
  h.body = body;
  emit("trace", h);
  return h;
}
// a round into one of the market's people: the same as a guard (headshots, the sneak multiplier on someone going
// about their day), then their own reaction (13j)
function shotHitPerson(p, iz, dx, dy, sneak) {
  const head = iz > NECK_Z * (p.act === "cower" || p.act === "eat" ? 0.73 : 1);
  P.hm = 0.18;
  P.hmh = head;
  const dmg = shotDamage(p, head, sneak);
  impactAt("flesh", p.x, p.y, 0.7);
  hurtPerson(p, dmg, dx, dy);
  P.hmk = p.dead;
  emit(p.dead ? "kill" : "hurt", { who: p, dmg, how: "shot" });
  if (sneak) {
    P.crit = 0.6;
    toast("Sneak shot ×" + SHOT.sneak + (p.dead ? "" : " · still up"), 1.2);
  }
  if (p.dead) {
    rumble(160, 0.5, 0.3);
    hitStop(FEEL.stopKill);
  } else if (head) hitStop(FEEL.stopHead);
}
// a round into a guard: damage (helmets, plates, the sneak multiplier), flinch, stagger, knockback; down, or it reacts
function shotHitGuard(e, ix, iy, iz, dx, dy) {
  const head = iz > NECK_Z * (e.crouch ? 0.73 : 1); // the helmet, above your own eye line: aim up a touch for the head
  e.fl = 0.25;
  e.fdx = dx * (head ? 1 : 0.6);
  e.fdy = dy * (head ? 1 : 0.6);
  const sneak = !HOSTILE && !e.aggro,
    dmg = shotDamage(e, head, sneak, guardLoc(e, iz, dx, dy));
  e.hp -= dmg;
  emit(e.hp > 0 ? "hurt" : "kill", { who: e, dmg, how: "shot" });
  if (sneak) {
    P.crit = 0.6;
    toast("Sneak shot ×" + SHOT.sneak + (e.hp > 0 ? " · " + (e.heavy ? "armour held" : "still up") : ""), 1.2);
  }
  e.flash = 0.08;
  // a hit staggers, but a guard can't be stun-locked: after one stagger it shrugs off the next for a moment
  if (!(e.stagImm > TIME)) {
    e.stag = (head ? 0.35 : 0.12) + stat("stagger", 0); // heavy rounds stagger more
    e.stagImm = TIME + 0.8;
  }
  e.kvx = dx * (head ? 1.8 : 1.1);
  e.kvy = dy * (head ? 1.8 : 1.1);
  burst(ix - dx * 0.05, iy - dy * 0.05, iz, head ? 10 : 6, [2, 3, 12]);
  impactAt(head || e.heavy ? "armour" : "flesh", ix, iy, 0.7); // helmets and heavy plate clank; a suit thwacks
  P.hm = 0.18;
  P.hmh = head;
  P.hmk = e.hp <= 0;
  if (e.hp > 0) {
    if (head) hitStop(FEEL.stopHead);
    shotReact(e); // an aware one may break for cover
    sfx(head ? "head" : "hitb");
    return;
  }
  rumble(160, 0.5, 0.3);
  e.dead = true;
  e.dieT = 0;
  e.ddx = dx;
  e.ddy = dy;
  e.kvx = dx * 2.6;
  e.kvy = dy * 2.6;
  hitStop(FEEL.stopKill);
  manDown(e);
  sfx("kill");
  heardThing(e.x, e.y, 1.6); // a body hitting the deck: only those right there hear it
}
// a round into a wall, the floor, the ceiling or a prop: sparks, a hole, maybe a ricochet
function shotHitSurface(ix, iy, iz, dx, dy, broke, kind) {
  burst(ix - dx * 0.02, iy - dy * 0.02, iz, 6, [12, 4, 13]);
  fxBurst("spark", ix - dx * 0.03, iy - dy * 0.03, iz, 4, 3, 0.35, { dir: [-dx, -dy, 0.4], spread: 0.9 }); // glowing streaks (05c-fx)
  fxEmit("gunsmoke", ix - dx * 0.05, iy - dy * 0.05, iz, -dx * 0.4, -dy * 0.4, 0.1, 0.8, 1.4); // and a puff of dust
  if (!broke) DECALS.push({ x: ix - dx * 0.015, y: iy - dy * 0.015, z: iz });
  if (DECALS.length > 60) DECALS.shift();
  // the strike as what it hit sounds, where it hit, ringing in the room (02b-acoustics). A prop makes its own (13p)
  if (kind && kind !== "prop") impactAt(surfaceMat(kind, ix, iy, dx, dy), ix, iy, 0.9);
  if (S.supp) heardThing(ix, iy, 2.2); // a silenced round still clinks where it lands
}
// the spent casing flips out of the ejection port to the right (05c-fx: drawn over your gun, rings when it lands)
function ejectCasing() {
  if (!GW) return;
  fxEmit(
    "casing",
    GW[0],
    GW[1],
    GW[2] + 0.1,
    -DY * 1.3 - DX * 0.2 + (Math.random() - 0.5) * 0.3,
    DX * 1.3 - DY * 0.2 + (Math.random() - 0.5) * 0.3,
    1.6 + Math.random() * 0.5,
    1.4,
  );
}

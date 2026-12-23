// ===== walking and combat, and your own body and gun (playerBody, drawViewmodel); the view is drawn in 13-walkview =====
function solid(x, y) {
  if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
  const t = MAP[y | 0][x | 0];
  if (t === ".") return !!(CUR && CUR.nowalk && CUR.nowalk[(y | 0) * MW + (x | 0)]);
  if (t === "D") return DOORS[(y | 0) * MW + (x | 0)].open < 0.85;
  return true;
}
// is there a clear line from a to b: no wall or shut door on it
function los(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.1);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (solid(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return !CUR.leap || clearOver(ax, ay, bx, by); // (nothing that stands on the deck in between: 13y)
}
// stand at a spot, facing angle a, at rest
function goWalk(x, y, a) {
  MODE = "walk";
  fxClear();
  P = {
    x,
    y,
    a,
    pitch: 0,
    fire: 0,
    cd: 0,
    vx: 0,
    vy: 0,
    spd: 0,
    step: 0,
    kick: 0,
    gun: S.armed ? 1 : 0,
    sway: 0,
    cr: 0,
    crT: false,
    ads: 0,
    low: 0,
    rel: 0,
    bloom: 0,
    rec: 0,
    rk: 0,
    shake: 0,
    hm: 0,
    hdT: 0,
    hd: 0,
    slide: 0,
    slideCd: 0,
    dodgeCd: 0,
    dodgeT: 0,
    noRun: 0,
    dip: 0,
    lean: 0,
    leanOff: 0,
    ex: x,
    ey: y,
    vz: 0,
    vault: null,
    jz: 0, // jump: height of your feet off the deck, and their upward speed
    jv: 0,
    landT: 0,
    drag: null,
    down: 0,
    lit: 0.5,
    buf: {}, // presses remembered for a moment (13g-feel)
    fov: 1,
    roll: 0,
    rollKick: 0,
    spin: 0,
    gx: 0, // gun spring: offset and speed, sideways and up-down
    gy: 0,
    gvx: 0,
    gvy: 0,
    stop: 0,
    vis: 0.6,
    flashT: 0,
    sp: 0.004,
    ck: false,
  };
  setPrompt(null);
}
// the alarm: every guard in the room knows you're here, comes to where you were last seen (at) and fights
function goHostile(msg, at = [P.x, P.y]) {
  if (HOSTILE) return;
  HOSTILE = true;
  for (const e of ENEMIES) {
    e.alT = TIME;
    if (!e.dead && !(e.aggro && e.lost < 1)) alarmGuess(e, at); // only heard the call: where you are, roughly (13n)
    e.aggro = true;
    if (e.st !== "fight" && e.st !== "cover") {
      e.st = "chase";
      e.path = null;
      e.chaseTo = null;
    }
    e.t = 2 + Math.random() * 2;
    e.t2 = 0;
    e.cd = Math.max(e.cd, 0.4 + Math.random() * 0.6);
  }
  ALERT = { x: at[0], y: at[1], vx: 0, vy: 0, t: TIME };
  coach(msg || "Alarm! They all know you're here.", 2);
}
// H draws or holsters the pistol
function toggleGun() {
  S.armed = !S.armed;
  snd(S.armed ? "draw" : "holster");
}
// ===== combat =====
// the darkest someone is ever drawn, by how far off they are: a person stays a readable shape in the darkest room (your
// suit picks them out), and a guard who is after you stands out a little more
const personLight = (x, y, after) => (after ? 0.7 : 0.95) + 0.05 * Math.hypot(x - CX, y - CY);
// draw a guard
function drawEnemy(e) {
  const b = holdEased(e, enemyBody(e)); // (being picked up or put down: eased, 13u)
  return drawVox(b.m, b.x, b.y, b.fa, b.flash, b.oz, b.lean, personLight(b.x, b.y, e.aggro && !e.dead));
}
// how a guard is drawn this frame: the model and where it stands, faces and leans (also the grip's contact check, 13l)
function enemyBody(e) {
  const fa = e.fa ?? Math.PI / 2,
    F = [Math.cos(fa), Math.sin(fa)];
  // dying: the legs give and the body goes down (13r), and stays lying on the floor
  if (e.dead) {
    // slung over a shoulder (15f) or dragged by the ankles (13b): the pose and tilt whoever holds it gives it
    if (e.drape) return { m: e.drape.m, x: e.x, y: e.y, fa, flash: false, oz: e.lift || 0, lean: e.drape.lean };
    const b = fallBody(e, e.vox || EV),
      fl = e.fl > 0 && !(e.dieT > 0) ? 0.35 : 0; // still held up in a grip (a killcam's takedown): it sways like a flinch
    b.lean = [b.lean[0] + (e.fdx || 0) * fl, b.lean[1] + (e.fdy || 0) * fl];
    b.oz += e.lift || 0;
    b.flash = false;
    return b;
  }
  const war = HOSTILE || e.aggro,
    aim = aimsGun(e), // gun up whenever it may shoot (13c)
    cr =
      (war && (e.st === "cover" || e.under > 0) && !e.mv && !(e.tell > 0) && !(e.burst > 0)) || ["rest", "hide"].includes(e.task); // pops up to fire // crouched in cover, sitting down to rest, hiding
  if (e.crkT !== TIME) e.crk = (e.crk || 0) + ((cr ? 1 : 0) - (e.crk || 0)) * Math.min(1, FDT * 7); // once a frame
  e.crkT = TIME;
  e.crouch = e.crk > 0.5; // sink and rise over a few frames
  const vx = e.vx || 0,
    vy = e.vy || 0,
    fw = vx * F[0] + vy * F[1], // pace along the way they face
    sd = vy * F[0] - vx * F[1]; // and across it (+ to their left)
  // side-stepping while aiming, or backing off still facing you: the step cycle matches the way the feet go
  const side = aim && Math.abs(sd) > Math.abs(fw) * 1.2 ? (sd > 0 ? "left" : "right") : fw < -0.15 ? "back" : null;
  // reloading, the gun comes off the shoulder (13t shows the reload)
  const up = aim && !(e.reload > 0 && !(e.tell > 0) && !(e.burst > 0));
  const slide = e.slideT > AI.slide.t - 0.1 ? "slideDown" : e.slideT < 0.12 ? "slideUp" : "slide", // down, along, up
    pace = e.gait === "run" || e.gait === "brisk" ? e.gait : null,
    mode = e.slideT > 0 ? slide : side || stairMode(e) || pace,
    settle = e.slideT > 0 || e.crk > 0.25 ? null : gaitSettle(e),
    bp = settle
      ? { m: poseModel(e.vox || EV, settle), oz: 0 }
      : bodyPose(e.vox || EV, e.ph, e.mv, up, e.slideT > 0 ? 0 : e.crk, mode),
    [ox, oy] = gaitOffset(e, e.ph);
  // the whole body tips only a little (the trunk's lean is in the frames, so the feet stay on the deck); a climb leans in
  const lk = e.slideT > 0 ? 0 : e.stair > 0 ? 0.07 : 0.01;
  let lx = (side ? F[0] * fw : vx) * lk,
    ly = (side ? F[1] * fw : vy) * lk; // (not sideways: a side-step stays upright)
  if (e.fl > 0 && (!e.react || e.held)) {
    const k = e.fl / 0.25;
    lx += e.fdx * 0.35 * k;
    ly += e.fdy * 0.35 * k;
  } // swayed in someone's grip (13l; a hit's flinch is below)
  if (e.rk > 0) {
    const k = e.rk / 0.12;
    lx -= F[0] * 0.12 * k;
    ly -= F[1] * 0.12 * k;
  } // kick back on firing
  const flash = e.flash > 0 || (e.holo && Math.sin(TIME * 23 + e.x * 9) > 0.75),
    tp = e.tip; // knocked over: tipped [x, y] and raised off the deck (15g battering ram)
  if (tp) {
    lx += tp[0];
    ly += tp[1];
  }
  // lift: held up in a grip (13l); holdM: the pose someone holding them forces (15g human shield)
  const b = {
    m: e.holdM || bp.m,
    x: e.x + ox,
    y: e.y + oy,
    fa,
    flash,
    oz: bp.oz + (e.lift || 0) + (tp ? tp[2] : 0),
    lean: [lx, ly],
  };
  if (e.held || e.holdM || tp || (settle && !e.react)) return b;
  if (!e.react) return actGuard(e, b, up); // on duty, on the radio, reloading, searching (13t)
  return reactBody(e, b, e.vox || EV, reactBase(e, e.vox || EV, bp.m)); // the flinch where it was hit (13r)
}
// is there a prop taller than h on the line between a and b
function coverBetween(ax, ay, bx, by, h) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.08);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t;
    for (const p of PROPS) if (!p.gone && p.h > h && Math.abs(x - p.x) < p.hx && Math.abs(y - p.y) < p.hy) return true;
  }
  return false;
}
// the prop at a point in the air, if any (null if none)
function propHit(x, y, z) {
  for (const p of PROPS) if (!p.gone && z < p.h && Math.abs(x - p.x) < p.hx && Math.abs(y - p.y) < p.hy) return p;
  return null;
}
// gun damage: body or head, doubled on a guard who hasn't seen you (a sneak shot), cut by armour (less with armour
// piercing). A silenced sneak shot to the body leaves a trooper badly hurt (about 39 of 100 left), one to the head
// drops it; a heavy's plates hold against both. Now and then a round is a critical hit (critCh, Focus): crit times
// harder, and the hit marker shows it (P.crit). Crit chances never add up: the highest one that applies wins (statBest,
// and perks through the "shotroll" event). loc: where it hit ("head", "back", "chest", "legs")
const SHOT = { body: 34, head: 85, supp: 0.9, sneak: 2, crit: 1.5 };
function shotDamage(e, head, unaware, loc = head ? "head" : "chest") {
  const R = { who: e, loc, ch: statBest("critCh", 0), mul: stat("critMul", SHOT.crit), kill: 0, dmg: 1, crit: false };
  emit("shotroll", R);
  const crit = (R.crit = Math.random() < R.ch),
    base =
      (head ? stat("headMul", 1) : 1) *
      (((head ? SHOT.head : SHOT.body) * stat("damage", 1)) / Math.round(stat("pellets", 1))) *
      (S.supp ? SHOT.supp : 1) *
      (unaware ? stat("sneak", SHOT.sneak) : 1) *
      (crit ? R.mul : 1) *
      R.dmg;
  if (crit) P.crit = 0.6;
  const dmg = base * (1 - (head ? e.armH || 0 : e.armB || 0) * Math.max(0, 1 - stat("armorPierce", 0)));
  return crit && Math.random() < R.kill ? Math.max(dmg, (e.hp || 0) + 1) : dmg;
}
// where a round struck a guard: the head, the back (from behind, at chest height), the chest or the legs
function guardLoc(e, iz, dx, dy) {
  const k = e.crouch ? 0.73 : 1;
  if (iz > NECK_Z * k) return "head";
  if (iz < NECK_Z * k * 0.45) return "legs";
  return dx * Math.cos(e.fa ?? 0) + dy * Math.sin(e.fa ?? 0) > 0.35 ? "back" : "chest";
}
// a guard shot who stays up: it yells and drops into search mode where it thinks the shot came from; only a guard that
// can actually see you spots you. Those close enough to hear the yell come too
function shotReact(e) {
  if (HOSTILE || e.aggro) {
    if (e.st === "fight" && Math.random() < 0.5) takeCover(e);
    return;
  }
  const d = Math.hypot(P.x - e.x, P.y - e.y);
  e.fa = Math.atan2(P.y - e.y, P.x - e.x) + (Math.random() - 0.5) * 0.8; // spins toward the shot
  if (d < 6 * P.vis + 1.5 && los(e.x, e.y, P.ex, P.ey)) return spotted(e);
  e.sus = Math.max(e.sus, 0.9);
  e.inv = [P.x + (Math.random() - 0.5) * 3, P.y + (Math.random() - 0.5) * 3];
  e.invT = 4;
  e.path = null;
  bark(e, e.heavy ? "Plates held! Shooter out there!" : "Argh! I'm hit! Where'd that come from?", 1);
  heardThing(e.x, e.y, 5, e);
}
// hurt a guard (a strike): flinch, knockback, stagger; down at zero
// how: what did it ("strike", or "blast" for a blast that doesn't give you away)
function hurtFoe(e, dmg, dx, dy, kb, stag, how = "strike") {
  if (e.dead) return;
  e.hp -= dmg;
  noteHit(e, e.x, e.y, 0.55, dx, dy, dmg);
  e.flash = 0.1;
  e.fl = 0.25;
  e.fdx = dx;
  e.fdy = dy;
  e.kvx = dx * kb;
  e.kvy = dy * kb;
  e.stag = Math.max(e.stag || 0, stag);
  emit(e.hp > 0 ? "hurt" : "kill", { who: e, dmg, how });
  if (how !== "blast") goHostile();
  P.hm = 0.18;
  P.hmh = false;
  P.hmk = false;
  if (e.hp <= 0) {
    e.dead = true;
    e.dieT = 0;
    e.ddx = dx;
    e.ddy = dy;
    P.hmk = true;
    sfx("kill"); // what it carried stays on the body, to search (18e)
  } else sfx("hitb");
}
// how far a strike has gone, 0 to 1 and back: a short wind-up, a fast snap out, a slower pull back (t: 1 to 0 over P.mel)
function strikeCurve(t) {
  const u = 1 - t;
  if (u < 0.15) return -0.25 * Math.sin((u / 0.15) * Math.PI * 0.5); // wind up: pull back a little
  if (u < 0.4) return -0.25 + 1.25 * Math.sin(((u - 0.15) / 0.25) * Math.PI * 0.5); // snap out
  return Math.cos(((u - 0.4) / 0.6) * Math.PI * 0.5); // pull back
}
// a spray of n bits round (x, y, z) in the palette colours cols: blood, chips, sparks (05c-fx chipKind)
function burst(x, y, z, n, cols) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = 0.5 + Math.random() * 1.6;
    fxEmit(
      chipKind(cols[i % cols.length]),
      x,
      y,
      z,
      Math.cos(a) * v,
      Math.sin(a) * v,
      Math.random() * 1.8,
      0.18 + Math.random() * 0.3,
    );
  }
}
// a gunshot at the muzzle (x, y, z) pointing (c, s): a blink of light and a wisp of smoke drifting off it (05c-fx)
function muzzleFx(x, y, z, c, s) {
  fxEmit("flash", x + c * 0.04, y + s * 0.04, z, 0, 0, 0, 0.05, 1);
  fxBurst("gunsmoke", x + c * 0.05, y + s * 0.05, z, 3, 0.9, 0.9, { dir: [c, s, 0.2], spread: 0.5 });
}
// how far a ray goes from (x, y) along (dx, dy) before a wall (14 at most)
function rayWall(x, y, dx, dy) {
  for (let t = 0.05; t < 14; t += 0.02) if (solid(x + dx * t, y + dy * t)) return t;
  return 14;
}
// a hit on you: armour (14-armor) takes its share through the "youhurt" event, health takes the rest.
// Returns true if it put you down. Nothing lands while P.safe (a game time) is ahead: a killcam keeps it there
function hurtYou(dmg, how, by) {
  if (TIME < (P.safe || 0)) return false;
  P.hurtBy = { how, name: by && by.name, d: by ? Math.hypot(by.x - P.x, by.y - P.y) : 0 }; // what the "down" screen says got you
  const h = { dmg, how };
  emit("youhurt", h);
  S.hp = Math.max(0, S.hp - Math.round(h.dmg));
  hurtFlash();
  snd("hurt");
  return S.hp <= 0;
}
// health: out of a fight you slowly heal back to half (a point at a time), and implants (stat "regen") heal all the time;
// a heartbeat when you're low
function healTick(dt) {
  const rg = stat("regen", 0);
  if (rg > 0 && S.hp > 0 && S.hp < S.maxHp) S.hp = Math.min(S.maxHp, S.hp + rg * dt);
  const fight = ENEMIES.some(e => !e.dead && (HOSTILE || e.aggro));
  P.regT = fight ? 0 : (P.regT || 0) + dt;
  if (P.regT > 4.5 && S.hp < Math.ceil(S.maxHp / 2)) {
    P.regT -= 0.24; // a point at a time, about four a second, so the bar fills smoothly
    S.hp = Math.min(Math.ceil(S.maxHp / 2), S.hp + 1);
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
  P.rel = P.relLen = relTime(); // relLen: how long this one takes, for the hands (13s)
  RL.name = ""; // its steps are heard from the start (13v)
  warmReloadBody();
  sfx("reload");
}
// the gun: drawing and holstering take a moment; aiming, recoil, spread, reloading, the trigger
function gunTick(dt) {
  P.gun = clamp(P.gun + (S.armed ? 1 / stat("swap", 0.33) : -3) * dt, 0, 1); // a gun comes up in "swap" seconds (Reflex: quicker)
  const slideAim = P.slide > 0 && stat("slideAim", 0) > 0; // Slide shot (15e): a slide doesn't spoil your aim
  P.low +=
    ((P.run ||
    (P.slide > 0 && !slideAim) ||
    (P.wall && P.wall.kind === "hang") ||
    P.vault ||
    P.thr > 0 ||
    P.drag ||
    P.busy > 0 ||
    (TALK.p && !rDown && !mouseDown)
      ? 1
      : 0) -
      P.low) *
    Math.min(1, dt * (10 - 5.5 * stat("heft", 0))); // a big gun is slow to come back up after a sprint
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
  reloadSounds(); // the steps of a reload, or of working the action after a shot (13v)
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
        } else if (S.res > 0) {
          startReload(); // empty with the trigger still held: straight into a reload
        } else if (!P.trig) sfx("empty");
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
  else if (h.kind !== "none" && !(h.kind === "ceil" && shootLamp(ix, iy))) {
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
  startCycle(); // a bolt or a pump is worked before the next (13v)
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
    over = t => CHt - (den * t) / FV, // its height over your own floor, and over the floor it is above there
    zAt = CUR.leap ? t => over(t) - FHO(CX + dx * t, CY + dy * t) : over;
  const h = { kind: "wall", who: null, t: 0, zAt, dx, dy };
  if (CUR.leap) [h.kind, h.t] = leapShot(dx, dy, over);
  else h.t = rayWall(CX, CY, dx, dy);
  const surf = CUR.leap || !den ? null : den > 0 ? ["floor", (CHt * FV) / den] : ["ceil", ((CHt - (CUR.ceil || 1)) * FV) / den];
  if (surf && surf[1] < h.t) [h.kind, h.t] = surf;
  // bodies: an upright cylinder, lower when crouched (or cowering, or sitting to eat)
  const body = (kind, o, low) => {
    const px = o.x - CX,
      py = o.y - CY,
      pr = px * dx + py * dy,
      pp = Math.abs(px * dy - py * dx);
    if (pr < 0.1 || pp > 0.2) return;
    const t = pr - Math.sqrt(0.04 - pp * pp),
      z = CUR.leap ? over(t) - FHO(o.x, o.y) - (o.lift || 0) : zAt(t);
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
  noteHit(p, CX, CY, iz, dx, dy, dmg); // where it struck: the flinch, or the way they fall (13r)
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
  noteHit(e, ix, iy, iz, dx, dy, dmg);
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
let SHOW_ME = false; // draw your own body in first person too (for a mirror's picture, 18ua)
// your own body in third person (pose, lean into the run, recoil, the jolt of a hit), or null in first person
function playerBody() {
  if (!(PVOX && (KC.on || SHOW_ME || (TPV && (P.tpd || 1) > 0.5)))) return null; // a killcam shows you too
  const mv = (P.spd || 0) > 0.4 && P.slide <= 0,
    g = P.gun > 0.5,
    aim = g && !P.run && P.rel <= 0;
  let fa = P.vault ? Math.atan2(P.vault.y1 - P.vault.y0, P.vault.x1 - P.vault.x0) : (P.bodyA ?? P.a);
  const F = [Math.cos(P.a), Math.sin(P.a)],
    fw = (P.vx || 0) * Math.cos(fa) + (P.vy || 0) * Math.sin(fa), // pace along the way the body faces
    sd = (P.vy || 0) * Math.cos(fa) - (P.vx || 0) * Math.sin(fa), // and across it (toward the model's +x: your right)
    side = aim && Math.abs(sd) > Math.abs(fw) * 1.2 ? (sd > 0 ? "left" : "right") : fw < -0.15 ? "back" : null,
    dg = P.dodgeT > 0 && !P.wall && P.slide <= 0 && Math.hypot(P.vx, P.vy) > 0.5;
  // which moment of which move this is: hanging (swaying), vaulting, sliding, jumping, dodging, landing, or a gait
  const pace = P.gait === "run" || P.gait === "brisk" ? P.gait : null;
  let mode = P.run ? "run" : P.crun ? "crun" : side || pace,
    lift = 0;
  if (P.wall) mode = P.wall.kind === "hang" ? HANG_CYCLE[Math.floor(P.wall.t / 0.45) % HANG_CYCLE.length] : "wallrun";
  else if (P.vault) [mode, lift] = vaultPose(P.vault);
  else if (P.slide > 0) mode = P.slide > MOVE.slideT - 0.1 ? "slideDown" : P.slide < 0.12 ? "slideUp" : "slide";
  else if (P.jz > 0.02) mode = P.jv > 1.4 ? "jumpPush" : P.jv < -1.2 ? "jumpReach" : "jump";
  else if (dg) {
    const k = 1 - P.dodgeT / MOVE.dodgeT;
    mode = "dodge" + (Math.abs(sd) > Math.abs(fw) ? (sd > 0 ? "R" : "L") : fw < 0 ? "B" : "F") + (k < 0.3 ? 0 : k < 0.72 ? 1 : 2);
  } else if (P.landT > 0.12) mode = P.dip + (0.3 - P.landT) * 3 > 0.7 ? "landDeep" : "land"; // the knees take the fall
  // a body on your shoulder (15f) or dragged by its ankles (13b): the plain set, your arms holding it
  const haul = P.carry ? "carry" : P.drag ? "drag" : null,
    ph = P.wall || P.vault ? P.step : P.gph || 0, // the legs' cycle: by the ground covered (03d)
    set = g && !haul && !P.vault ? PVOX.armed : PVOX.plain,
    settle = !mv && !haul && !P.wall && !P.vault && P.cr < 0.25 ? gaitSettle(P) : null,
    bp = settle
      ? { m: poseModel(set, settle), oz: 0 }
      : bodyPose(
          set,
          ph,
          mv,
          aim && !haul,
          P.slide > 0 || P.vault || dg ? 0 : P.cr,
          mode,
          /^hang\d/.test(mode) ? "hang" : haul, // the hands stay as they grip while the legs sway
        );
  // the whole body tips only a little (the trunk's lean is in the frames, so the feet stay on the deck)
  const lk = P.slide > 0 || P.vault || dg || P.jz > 0.02 ? 0 : 0.012;
  let lx = P.vx * lk,
    ly = P.vy * lk,
    x = P.x,
    y = P.y;
  if (P.wall) {
    // on a wall (15e): the feet (or hands and toes) set on its face, the body out from it, never through it
    const { nx, ny } = P.wall,
      B = WALLBODY[P.wall.kind],
      d = wallGap(nx, ny) - B.gap,
      way = Math.sign(-P.vx * ny + P.vy * nx) || 1; // which way along the wall you run
    x -= nx * d;
    y -= ny * d;
    lx = nx * B.tilt + -ny * way * B.fwd;
    ly = ny * B.tilt + nx * way * B.fwd;
    fa = P.wall.kind === "hang" ? Math.atan2(-ny, -nx) : Math.atan2(nx * way, -ny * way);
  }
  if (P.rec > 0) {
    lx -= F[0] * 0.1 * P.rec;
    ly -= F[1] * 0.1 * P.rec;
  }
  if (P.hdT > 0.4) {
    const k = (P.hdT - 0.4) / 0.4;
    lx -= Math.cos(P.hd) * 0.25 * k;
    ly -= Math.sin(P.hd) * 0.25 * k;
  }
  // a held pose: bodyM (bandaging, 15i), poseM (15g). Reloading, your arms work the gun while the legs carry on (13v)
  const still = !haul && !P.wall && !P.vault && !dg && P.slide <= 0 && P.jz <= 0.02,
    m = P.bodyM || P.poseM || (still && reloadBody(ph, mv, P.cr, mode)) || bp.m;
  const [ox, oy] = still && !settle ? gaitOffset(P, ph) : NO_OFFSET;
  return { x: x + ox, y: y + oy, fa, m, oz: bp.oz + P.jz + lift, lean: [lx, ly] };
}
// the vault's moment for your body and how high it is carried: up to the cover's top as you come to it, over it with
// the legs swung aside, and down beyond (v: P.vault; h the cover's height, a to b the stretch of the way over it)
function vaultPose(v) {
  const k = Math.min(1, v.t / v.T),
    e = k * k * (3 - 2 * k), // how far along the way (vaultTick)
    sm = u => smooth01(clamp(u, 0, 1)),
    name = e < v.a * 0.45 ? "vaultReach" : e < v.a ? "vaultPlant" : e <= v.b ? "vaultOver" : "vaultLand",
    top = Math.max(0, v.h - VAULTBODY.hand);
  return [name, top * sm(e / Math.max(v.a, 0.01)) * sm((1 - e) / Math.max(1 - v.b, 0.01))];
}
// your body in a vault: how high the planted hand is in the frame going over (so it rests on the cover's top)
const VAULTBODY = { hand: 0.182 };
// the frames of hanging on a wall, in turn: breathing, a slow sway each way
const HANG_CYCLE = ["hang", "hang1", "hang", "hang2"];
// your body on a wall: how far its feet stand from the wall's face (gap), how far it tips out from the wall (tilt,
// radians) and into the run (fwd)
const WALLBODY = { wallrun: { gap: 0.053, tilt: 0.36, fwd: 0.1 }, hang: { gap: 0.125, tilt: 0, fwd: 0 } };
// how far you are from the wall whose way out is (nx, ny)
function wallGap(nx, ny) {
  let d = 0;
  while (d < 0.8 && !solid(P.x - nx * (d + 0.02), P.y - ny * (d + 0.02))) d += 0.02;
  return d;
}
// weapon viewmodel: a voxel pistol in the world, lit by the room and the muzzle flash, drawn over everything
// looking through a scope: a gun with a strong zoom (the marksman's), aimed nearly all the way in
const scoped = () => stat("zoom", 0.6) > 1.5 && P.ads > 0.85 && P.gun >= 1 && !TPV;
// the scope's picture: black outside a round lens, thin cross hairs with gaps, and a red dot in the middle
function drawScope() {
  const cx = W / 2,
    cy = H / 2,
    r = H * 0.46,
    r2 = r * r,
    // working the bolt with your eye still at the glass: the scope dips a little, the cross hairs stay
    dip = cycling() ? Math.round(7 * RS * Math.sin(Math.PI * clamp(1 - P.cd / P.cycLen, 0, 1)) ** 2) : 0;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = (x - cx) * (x - cx) + (y - cy - dip) * (y - cy - dip);
      if (d > r2) FB[y * W + x] = 0;
      else if (d > r2 * 0.9) FB[y * W + x] = 15; // the lens rim
    }
  for (let t = 6; t < r; t++) {
    for (const [x, y] of [
      [cx + t, cy],
      [cx - t, cy],
      [cx, cy + t],
      [cx, cy - t],
    ])
      FB[(y | 0) * W + (x | 0)] = 0;
  }
  FB[(cy | 0) * W + (cx | 0)] = 19;
}
// your hands without a gun, over the view: what they do (act), or what a hold of your body gives them
function drawBareHands(act) {
  const hz = handsOpen();
  handsDraw(null, act);
  if (CUR.out) emit("lit", { hands: true });
  handsShut(hz);
}
// your gun and hands in front of the view (or the scope)
function drawViewmodel(ca) {
  GW = null;
  HZ_VIEW = HZ;
  if (P.gun > 0 && !TPV && scoped()) return void drawScope();
  const act = TPV ? null : handsAction(), // what your hands are doing besides holding the gun (13s)
    quiet = TPV || handsQuiet(act);
  if (P.gun > 0 && !TPV) {
    if (!GUNM.handsWarm) warmHands(GUNM); // its reload's pieces, made in spare time
    // the gun is drawn as if you looked straight ahead, so it sits the same in your hands whether you look up or
    // down (the view tips by sliding the horizon; without this the gun swung up into your face or dropped away)
    HZ -= (P.pitch * RS) | 0;
    const ad = P.ads * P.ads * (3 - 2 * P.ads),
      lo = P.low,
      sw = Math.min(1, (P.spd || 0) / 2),
      ph = P.step * Math.PI,
      breathe = Math.sin(TIME * 1.8) * (1 - sw) * (1 - ad) * SET.motion; // standing still, the gun rises and falls a little
    // hip: low on the right, angled in
    const fwH = 0.3 - 0.035 * P.rec,
      rtH = 0.075 + P.gx + 0.03 * lo + clamp(P.sway, -26, 26) * 0.0012 + Math.sin(ph) * 0.007 * sw;
    const sY = H / 2 + RS * (34 + P.gy + 16 * lo + Math.abs(Math.cos(ph)) * 3 * sw + 1.2 * breathe - 6 * P.rec),
      zH = CHt - ((sY - HZ) * fwH) / FV - 14 / 175,
      gaH = ca - 0.2 - 0.6 * lo;
    // aiming: the gun comes up to your eye, tipped to follow your view so the rear notch frames the front post on the crosshair
    const U = 1 / 175,
      tl = Math.atan((H / 2 - HZ) / FV) - 0.12 * P.rec,
      cs = Math.cos(tl),
      sn = Math.sin(tl),
      off = (b, c) => [(b * cs + c * sn) * U, (c * cs - b * sn) * U]; // model (forward,up) -> world
    const tR = 0.2 - 0.025 * P.rec,
      [rf, ru] = off(-1, (GUNM.eye ?? 27.4) * 175 * GUNM.s), // your eye on the gun's sight line
      zR = CHt - ((H / 2 - HZ) * tR) / FV - P.gy * 0.0003 + 0.0035 * P.rec + Math.sin(ph * 2) * 0.0012 * sw;
    const fwS = tR - rf,
      zS = zR - ru,
      rtS = Math.sin(ph) * 0.0015 * sw + P.gx * 0.3;
    const fw = fwH + (fwS - fwH) * ad,
      rt = rtH + (rtS - rtH) * ad,
      oz = zH + (zS - zH) * ad,
      ga = gaH + (ca - gaH) * ad,
      th = tl * ad,
      F = [Math.cos(ga), Math.sin(ga)];
    const gx = CX + DX * fw - DY * rt,
      gy = CY + DY * fw + DX * rt;
    GW = [gx, gy, oz];
    ZBUF.fill(0);
    rasterBox();
    const keepFH = FHV;
    FHV = null; // the gun is held at your eye, whatever the floor
    const tilt = Math.abs(th) > 1e-4 ? [F[0] * th, F[1] * th] : null;
    let gun = null; // the gun's frame, when the hands draw it (moving on its own)
    if (quiet) drawVox(ad > 0.6 ? adsModel(GUNM) : GUNM, gx, gy, ga, false, oz, tilt);
    else gun = handsDraw({ x: gx, y: gy, z: oz, a: ga, tilt, d: fw }, act);
    FHV = keepFH;
    fxUnder(); // smoke and sparks out in the room stay behind your gun
    if (GLOSS > 0)
      for (let y = Math.max(0, FB_BOX[1]); y <= FB_BOX[3]; y++)
        for (let x = FB_BOX[0], i = y * W + x; x <= FB_BOX[2]; x++, i++) if (ZBUF[i] > 0) REFA[i] = 0;
    const mc = Math.cos(th),
      ms = Math.sin(th),
      mf = ((GUNM.muzF ?? 31) + 8) * GUNM.s, // the flash sits a little beyond the muzzle
      mu = (GUNM.muzU ?? 20) * GUNM.s,
      mh = mf * mc + mu * ms,
      mv = mu * mc - mf * ms; // the muzzle's tip, with the same tip as the gun
    let mz = proj3(gx + F[0] * mh, gy + F[1] * mh, oz + mv);
    if (gun) {
      // the muzzle wherever the gun has been moved to
      const [d, r, u] = vAdd(gun.o, along(gun.A, [30, 73 + mf / GUNM.s, 20 + mu / GUNM.s]));
      mz = proj3(CX + DX * d - DY * r, CY + DY * d + DX * r, CHt + u);
    }
    if (P.fire > 0 && mz) {
      const mx = mz[0],
        my = mz[1];
      if (P.tr) {
        HZ = HZ_VIEW; // where the round went, in the real view
        const q = proj3(P.tr.x, P.tr.y, P.tr.z);
        if (q) line(mx, my, q[0], q[1], GUN_TRACER);
      }
      // the flash: a hot core and spikes, beyond the muzzle, so the gun (nearer to you) hides what's behind it
      const r = (S.supp ? 2 + Math.random() * 2 : 6 + Math.random() * 4) * kick("flash") * RS,
        fpx = (x, y, c) => {
          const i = (y | 0) * W + (x | 0);
          if (x >= 0 && y >= 0 && x < W && y < H && !ZBUF[i]) FB[i] = c;
        };
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.283 + Math.random() * 0.5,
          l = r * (k & 1 ? 0.6 : 1.2);
        for (let t = 0; t <= l; t += 0.7) fpx(mx + Math.cos(a) * t, my + Math.sin(a) * t * 0.8, 4);
      }
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d <= r * 0.7) fpx(mx + x, my + y, d < r * 0.35 ? 12 : 4);
        }
    }
  }
  HZ = HZ_VIEW; // (put back after the gun)
  if (!quiet && P.gun <= 0) drawBareHands(act); // the punch, a throw, over a vault, pumping as you sprint
  emit("viewmodel"); // systems draw what your hands do over the gun (bandaging, 15i)
  if (TPV && P.fire > 0 && P.gun > 0) {
    const hx = P.x + Math.cos(P.a) * 0.28 - Math.sin(P.a) * 0.03,
      hy = P.y + Math.sin(P.a) * 0.28 + Math.cos(P.a) * 0.03,
      q = proj3(hx, hy, P.cr > 0.5 ? 0.41 : 0.53);
    if (q) {
      for (let y = -3; y <= 3; y++)
        for (let x = -3; x <= 3; x++) {
          const d = Math.hypot(x, y);
          if (d < 3) px(q[0] + x, q[1] + y, d < 1.5 ? 12 : 4);
        }
      if (P.tr) {
        const e = proj3(P.tr.x, P.tr.y, P.tr.z);
        if (e) line(q[0], q[1], e[0], e[1], 4);
      }
    }
  }
  fxDraw(proj3, FV, true); // your casings, over the gun
}

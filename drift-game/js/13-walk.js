// ===== walking (raycaster) =====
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
  return true;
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
  toast(msg || "Alarm! They all know you're here.", 2);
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
  const b = enemyBody(e);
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
    cr = (war && (e.st === "cover" || e.under > 0) && !e.mv && !(e.tell > 0) && !(e.burst > 0)) || e.task === "rest"; // pops up to fire // crouched in cover, or sitting down to rest
  if (e.crkT !== TIME) e.crk = (e.crk || 0) + ((cr ? 1 : 0) - (e.crk || 0)) * Math.min(1, FDT * 7); // once a frame
  e.crkT = TIME;
  e.crouch = e.crk > 0.5; // sink and rise over a few frames
  const vx = e.vx || 0,
    vy = e.vy || 0,
    fw = vx * F[0] + vy * F[1], // pace along the way they face
    sd = vy * F[0] - vx * F[1]; // and across it (+ to their left)
  // side-stepping while aiming, or backing off still facing you: the step cycle matches the way the feet go
  const side = aim && Math.abs(sd) > Math.abs(fw) * 1.2 ? (sd > 0 ? "left" : "right") : fw < -0.15 ? "back" : null;
  const slide = e.slideT > AI.slide.t - 0.1 ? "slideDown" : e.slideT < 0.12 ? "slideUp" : "slide", // down, along, up
    mode = e.slideT > 0 ? slide : side || stairMode(e) || (Math.hypot(vx, vy) > 1.8 ? "run" : null),
    bp = bodyPose(e.vox || EV, e.ph, e.mv, aim, e.slideT > 0 ? 0 : e.crk, mode);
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
  const b = { m: e.holdM || bp.m, x: e.x, y: e.y, fa, flash, oz: bp.oz + (e.lift || 0) + (tp ? tp[2] : 0), lean: [lx, ly] };
  if (!e.react || e.held || e.holdM || tp) return b;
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
// the bare-handed punch: your right forearm drives up from the lower right, fist to the middle of the view.
// A thick sleeve, a glove cuff, then the fist: knuckles forward, fingers curled, the thumb across the front
function drawPunch(t) {
  const k = strikeCurve(t),
    ex = W * 0.98, // the elbow, off screen low right
    ey = H + 40 * RS,
    fx = W * 0.6 - k * 44 * RS, // the fist moves in and up as it lands
    fy = H * 0.86 - k * 50 * RS,
    r = (26 + k * 8) * RS, // it grows as it comes at the view
    me = myLook(),
    sl = me.suit ?? 9,
    gl = me.glove ?? me.skin,
    L = Math.hypot(fx - ex, fy - ey),
    nx = -(fy - ey) / L, // across the arm
    ny = (fx - ex) / L,
    // a point along the arm, a from the elbow (0) to the fist (1), w across it
    pt = (a, w) => [ex + (fx - ex) * a + nx * w * RS, ey + (fy - ey) * a + ny * w * RS, 9];
  // sleeve: wide at the elbow, narrowing to the wrist, its upper edge lit
  fillPoly([pt(0, -34), pt(0, 34), pt(0.72, 20), pt(0.72, -20)], sl, 0.45);
  fillPoly([pt(0, -34), pt(0, -22), pt(0.72, -12), pt(0.72, -20)], sl, 0.85);
  // the glove's cuff
  fillPoly([pt(0.68, -21), pt(0.68, 21), pt(0.84, 19), pt(0.84, -19)], gl, 0.3);
  // the fist: a rounded block, its top lit, knuckle creases, the thumb across the curled fingers
  fillPoly(
    [
      [fx - r, fy - r * 0.6, 9],
      [fx - r * 0.3, fy - r, 9],
      [fx + r * 0.8, fy - r * 0.8, 9],
      [fx + r, fy + r * 0.4, 9],
      [fx + r * 0.3, fy + r * 0.9, 9],
      [fx - r * 0.9, fy + r * 0.7, 9],
    ],
    gl,
    0.55,
  );
  fillPoly(
    [
      [fx - r, fy - r * 0.6, 9],
      [fx - r * 0.3, fy - r, 9],
      [fx + r * 0.8, fy - r * 0.8, 9],
      [fx + r * 0.6, fy - r * 0.35, 9],
      [fx - r * 0.85, fy - r * 0.2, 9],
    ],
    gl,
    0.95,
  );
  for (let i = 1; i < 4; i++) line(fx - r * 0.9 + i * r * 0.42, fy - r * 0.25, fx - r * 0.85 + i * r * 0.42, fy + r * 0.35, 1);
  fillPoly(
    [
      [fx - r * 0.95, fy + r * 0.2, 9],
      [fx + r * 0.25, fy + r * 0.1, 9],
      [fx + r * 0.35, fy + r * 0.45, 9],
      [fx - r * 0.85, fy + r * 0.6, 9],
    ],
    gl,
    0.75,
  );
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
// ----- a sheen on the deck: each floor pixel mirrors the wall or ceiling a reflected ray would meet (worked out per
// column from the first wall's distance), so lamps, lit panels and screens shine back softly from the floor.
// Patches of the deck are wetter or more polished than others; reflections are stronger at a glancing angle
const REF = new Uint16Array(W * H),
  REFA = new Uint8Array(W * H),
  WETM = new Float32Array(64 * 64); // how wet or polished the deck is, tiled every 32 cells
for (let y = 0; y < 64; y++)
  for (let x = 0; x < 64; x++) WETM[y * 64 + x] = 0.35 + 1.1 * Math.max(0, vnz((x / 2) * 0.9, (y / 2) * 0.9, 77, 29) - 0.3);
let GLOSS = 0;
// each column's floor ray (x and y), its wall distance and the first row of floor below that wall, for reflectFloor
const RFX = new Float64Array(W),
  RFY = new Float64Array(W),
  RFD = new Float64Array(W),
  RF0 = new Float64Array(W);
// the sheen on the floor, once walls, floor and ceiling are all drawn: each floor pixel takes the colour of what stands
// mirrored above it (the wall of its column, or the ceiling), as much as the floor's wetness there allows. Worked row by
// row so the writes run along memory
function reflectFloor(CE) {
  for (let x = 0; x < W; x++) {
    const cam = (2 * x) / W - 1,
      dw = ZB[x];
    RFX[x] = DX + PX * cam;
    RFY[x] = DY + PY * cam;
    RFD[x] = dw;
    RF0[x] = Math.max(HZ + 2, Math.ceil(HZ + (CHt * FV) / dw));
  }
  for (let y = 0; y < H; y++) {
    const row = y * W;
    if (y < HZ + 2) {
      REFA.fill(0, row, row + W);
      continue;
    }
    const df = (CHt * FV) / (y - HZ),
      rough = 1 + df * 0.5,
      fres = Math.min(1, 0.35 + 3.2 / (y - HZ + 4)),
      bo = (y & 3) << 2;
    for (let x = 0; x < W; x++) {
      const i = row + x;
      if (y < RF0[x]) {
        REFA[i] = 0;
        continue;
      }
      const dw = RFD[x],
        j = BAY[bo | (x & 3)] * 2 - 1,
        z = ((dw - df) * CHt) / df;
      let sy;
      if (z < CE - 0.02) sy = HZ + ((CHt - z) * FV) / dw;
      else sy = HZ - ((CE - CHt) * FV) / ((df * (CE + CHt)) / CHt);
      sy = (sy + j * rough) | 0;
      if (sy < 0 || sy >= H) {
        REFA[i] = 0;
        continue;
      }
      const wx = CX + RFX[x] * df,
        wy = CY + RFY[x] * df;
      let a = GLOSS * fres * WETM[((wy * 2) & 63) * 64 + ((wx * 2) & 63)];
      if (a > 0.7) a = 0.7;
      REF[i] = FB[sy * W + x];
      REFA[i] = (a * 255) | 0;
    }
  }
}
// the colour of the light on lit surfaces: the level's (`warm`, `warmHue`), or the room's you stand in if the level gives it one
// (`tints: [{ r: [x0, y0, x1, y1], warm, hue }]`), eased as you walk from one to the other
const TINT = { of: null, warm: 0, hue: [1, 1, 1] };
function levelWash() {
  const T = (LEVEL.tints || []).find(t => P.x > t.r[0] && P.x < t.r[2] && P.y > t.r[1] && P.y < t.r[3]),
    warm = (T || LEVEL).warm || 0,
    hue = T ? T.hue : LEVEL.warmHue || STAGE.warm.hue,
    k = TINT.of === LEVEL.id ? Math.min(1, FDT * 1.6) : 1;
  TINT.of = LEVEL.id;
  TINT.warm = LEVEL.tints ? TINT.warm + (warm - TINT.warm) * k : warm;
  for (let i = 0; i < 3; i++) TINT.hue[i] = LEVEL.tints ? TINT.hue[i] + (hue[i] - TINT.hue[i]) * k : hue[i];
  if (TINT.warm > 0.01) washLight(TINT.warm, TINT.hue);
}
// draw the room from your eye (or over your shoulder in third person): walls, floors, props, people, sparks, the gun
function renderWalk() {
  if (CUT.on && CUT.sc.space) return cutRenderSpace(); // a cutscene out in space (18p)
  const cam = walkCamera(),
    FK = CUR.fog || 0.1;
  FHV = CUR.fh;
  CHV = CUR.ch;
  PF = FHV ? fhAt(CX, CY) : 0;
  const CE = (CUR.ceil || 1) - PF;
  drawWalls(CE, FK); // walls first, so the floors and ceilings only fill what they left open
  drawFloors(CE, FK, DX - PX, DY - PY, DX + PX, DY + PY);
  if (GLOSS > 0) reflectFloor(CE);
  drawBodies();
  drawDust();
  outlineBodies();
  drawDecals();
  drawTrails();
  drawWorldSprites();
  fxDraw(proj3, FV); // steam, smoke, sparks, flashes, blood and chips (05c-fx), behind whatever is nearer
  walkPost();
  hazeDraw(); // the smoke and steam hanging in the air, now each pixel's depth is known (05d-haze)
  if (KC.on) killPost(cam.tk);
  if (CUT.on)
    (stageFront(), cutOverlay()); // a scene's red light, flash and closet louvres (18r), then its bars and words
  else if (LIFE.stage)
    stageFront(LIFE.stage.sc, LIFE.stage.t); // a life scene's own light and flash (18v lifeStage)
  else {
    levelWash(); // a level lit by warm lamps (`warm: 0..1`): lit surfaces turn amber, shadows stay cold (18r)
    talkBars(cam.tk);
  }
  if (P.down > 0 || cam.tk > 0) return;
  emit("draw", {});
  if (!TPV) drawViewmodel(cam.a);
  drawCrosshair(cam.a, cam.zm);
}
// the third-person reticle: four ticks and a centre dot, each with a dark rim
function tpReticle(cx, cy, g) {
  const L = 4 * RS;
  for (const [ux, uy] of [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ])
    for (let k = 0; k < L; k++) {
      const x = cx + ux * (g + k),
        y = cy + uy * (g + k);
      px(x + uy, y + ux, 0);
      px(x - uy, y - ux, 0);
      px(x, y, 12);
    }
  for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) px(cx + x, cy + y, x || y ? 0 : 12);
}
let FFK = 0.1; // the fog rate of this frame, for floorSpan
let HZ_VIEW = 0; // the real horizon, kept while the gun is drawn level
// this frame's camera: your eye (dropping to the deck when you go down), over the shoulder in third person, or
// gliding in to a talk. Sets CX, CY, CHt, FV, HZ and the view vectors; returns { a, zm, tk } (tk: how far into a talk)
function walkCamera() {
  CX = P.ex;
  CY = P.ey;
  CHt = EYE - 0.2 * (P.cr || 0) - P.dip * 0.04 + P.vz + P.jz;
  // going down: the eye drops to the deck with a little bounce, looking up and to one side
  const fall = P.down > 0 ? Math.min(1, (DOWN.time - P.down) / 1.6) : 0,
    fk = Math.min(1, fall * 2.2);
  if (fall) {
    CHt += (0.1 - CHt) * fk * fk + Math.sin(Math.min(1, fall * 3) * Math.PI) * 0.03 * (1 - fk);
    P.pitch += (60 - P.pitch) * Math.min(1, FDT * 3);
    P.a += FDT * 0.35 * (1 - fk);
  }
  let ca = P.a,
    zm = (1 + stat("zoom", 0.6) * (P.ads || 0)) * (P.fov || 1) * SET.view; // aiming zooms in; sprinting, sliding and dodging widen the view
  MUZ = P.fire > 0 ? 1 : 0;
  // third person: an over-the-shoulder camera that pulls in when a wall is behind you
  if (TPV) shoulderCam();
  // talking: glide to a close-up of the person (13k); the bob and kick fade out
  const cam = { x: CX, y: CY, a: ca, h: CHt, zm },
    tk = CUT.on ? cutCam(cam) : KC.on ? killCam(cam) : GRAB.on ? struggleCam(cam) : talkCam(cam); // a cutscene (18m) or a killcam (18q) frames its own shots
  if (tk > 0) {
    CX = cam.x;
    CY = cam.y;
    ca = cam.a;
    CHt = cam.h;
    zm = cam.zm;
  }
  FV = H * zm;
  // head bob: one dip per step, deeper when you run (on a wall too, 15e); a dip when a slide or a dodge ends; shake when hit or firing
  const bobA =
    SET.motion *
    Math.min(1, (P.spd || 0) / 2) *
    (P.run || (P.wall && P.wall.kind === "wallrun") ? 4.5 : 2.6) *
    (1 - 0.5 * P.cr) *
    (1 - 0.7 * P.ads);
  HZ =
    (H >> 1) +
    ((RS *
      (P.pitch * (1 - tk) -
        Math.abs(Math.sin(P.step * Math.PI)) * bobA +
        P.kick +
        P.dip * 5 +
        (P.shake > 0 ? (Math.random() - 0.5) * P.shake * 36 * SET.motion : 0))) |
      0);
  if (CUT.on)
    HZ = ((H >> 1) + cam.sl * FV) | 0; // a scene's camera tips to look at what it frames
  else if (cam.sl != null) HZ = ((H >> 1) + RS * P.pitch * (1 - tk) + cam.sl * FV * tk) | 0;
  DX = Math.cos(ca);
  DY = Math.sin(ca);
  PX = (-DY * 0.66) / zm;
  PY = (DX * 0.66) / zm;
  INV = 1 / (PX * DY - DX * PY);
  return { a: ca, zm, tk };
}
// the third-person camera: over the shoulder with a gun drawn; with empty hands it sits centred, further back and
// higher, and orbits freely around you while your body turns to face the way you walk
function shoulderCam() {
  const fx = Math.cos(P.a),
    fy = Math.sin(P.a),
    rx = -fy,
    ry = fx,
    orbit = P.gun < 0.5,
    want = orbit ? 0 : 0.34;
  P.tps = (P.tps ?? want) + (want - (P.tps ?? want)) * Math.min(1, FDT * 6);
  const side = P.tps;
  let d = orbit ? 1.9 : 1.45;
  for (; d > 0.35; d -= 0.05) {
    const qx = P.x - fx * d + rx * side,
      qy = P.y - fy * d + ry * side;
    if (!solid(qx, qy) && !solid(P.x - fx * d, P.y - fy * d) && !propAt(qx, qy, 0.05)) break;
  }
  // ease out to the free distance, but snap in at once so a wall never cuts the view
  d = P.tpd && d > P.tpd ? P.tpd + (d - P.tpd) * Math.min(1, FDT * 4) : d;
  const sd = Math.min(side, d * 0.3);
  CX = P.x - fx * d + rx * sd;
  CY = P.y - fy * d + ry * sd;
  CHt = EYE + 0.1 + (orbit ? 0.15 : 0) - 0.18 * (P.cr || 0) - (P.slide > 0 ? 0.12 : 0) + P.jz * 0.6;
  P.tpd = d;
  // the body turns toward where you move; with a gun it always faces where you aim
  const mv = Math.hypot(P.vx, P.vy) > 0.3;
  if (!orbit || P.bodyA === undefined) P.bodyA = P.a;
  else if (mv) {
    const da = angDiff(P.bodyA, Math.atan2(P.vy, P.vx));
    P.bodyA += da * Math.min(1, FDT * 10);
  }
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
  let mode = P.run ? "run" : P.crun ? "crun" : side,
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
    bp = bodyPose(
      g && !haul && !P.vault ? PVOX.armed : PVOX.plain,
      P.step,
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
  return { x, y, fa, m: P.bodyM || P.poseM || bp.m, oz: bp.oz + P.jz + lift, lean: [lx, ly] }; // a held pose: bodyM (bandaging, 15i), poseM (15g)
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
// everything made of voxels, depth-tested against the walls column by column: props, dressing, you, guards, people,
// with soft contact shadows under each body
function drawBodies() {
  const me = CUT.on ? null : KC.on ? killBody() : GRAB.on ? struggleBody() : playerBody(); // in a scene you are one of the cast; a takedown killcam strikes (18q)
  if (me) floorShadow(me.x, me.y, 0.2);
  const hg = cutHidesGuards();
  for (const e of ENEMIES) if (!e.dead && !hg) floorShadow(e.x, e.y, 0.2);
  for (const p of PEOPLE) if (!p.dead && !p.enemy && !cutHides(p)) floorShadow(p.x, p.y, 0.2);
  lifeShadows(); // the people of the life scenes (18v)
  MASK.fill(0);
  VMARK = true;
  MB[0] = MB[1] = 1e9;
  MB[2] = MB[3] = -1;
  for (const p of PROPS) if (!p.gone) drawVox(p.mm, p.x, p.y, p.fa, false, p.z);
  drawDebris(); // pieces of broken props (13p)
  drawDressing();
  if (me) drawVox(me.m, me.x, me.y, me.fa, false, me.oz, me.lean);
  for (const e of ENEMIES) e.rect = hg || e.hidden ? null : drawEnemy(e); // hidden: stuffed in a bin, or carried off (13m, 13n)
  for (const p of PEOPLE) if (!p.enemy) p.rect = cutHides(p) || p.hidden ? null : drawPerson(p);
  if (CUT.on) drawCast();
  lifeDraw(); // people playing out little scenes in the world (18v)
  VMARK = false;
}
// dust drifting through the lamplight
function drawDust() {
  // dust drifting through the lamplight
  for (const d of DUST) {
    const x = d.x + Math.sin(TIME * 0.3 + d.ph) * 0.35,
      y = d.y + Math.cos(TIME * 0.23 + d.ph) * 0.35,
      z = d.z + Math.sin(TIME * 0.5 + d.ph * 2) * 0.08,
      L = lmAt(x, y);
    if (L < 0.3) continue;
    const rx = x - CX,
      ry = y - CY,
      tY = INV * (-PY * rx + PX * ry);
    if (tY < 0.25 || tY > 5) continue;
    const sx = ((W / 2) * (1 + (INV * (DY * rx - DX * ry)) / tY)) | 0,
      sy = (HZ + ((CHt - z) * FV) / tY) | 0;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H) continue;
    const i = sy * W + sx;
    if (1 / tY <= ZBUF[i]) continue;
    FB[i] = L > 0.7 && tY < 2.5 ? 12 : 13;
  }
}
// a faint shadow edge round voxel silhouettes (only where the background is farther away): softer than a hard line
function outlineBodies() {
  for (let y = Math.max(1, MB[1] - 1), ye = Math.min(H - 2, MB[3] + 1); y <= ye; y++)
    for (let x = Math.max(1, MB[0] - 1), xe = Math.min(W - 2, MB[2] + 1); x <= xe; x++) {
      const i = y * W + x;
      if (MASK[i]) continue;
      const z = ZBUF[i];
      if (
        (MASK[i - 1] && ZBUF[i - 1] > z) ||
        (MASK[i + 1] && ZBUF[i + 1] > z) ||
        (MASK[i - W] && ZBUF[i - W] > z) ||
        (MASK[i + W] && ZBUF[i + W] > z)
      )
        FB[i] = DKX[1][FB[i]];
    }
}
// bullet holes and sparks
function drawDecals() {
  // bullet holes and sparks
  for (const d of DECALS) {
    const q = proj3(d.x, d.y, d.z);
    if (!q || q[2] > 7) continue;
    const sx = q[0] | 0,
      sy = q[1] | 0;
    if (sx < 0 || sy < 0 || sx >= W - 1 || sy >= H - 1) continue;
    const i = sy * W + sx;
    if (1 / q[2] < ZBUF[i] * 0.97) continue;
    FB[i] = 0;
    if (q[2] < 1.6) {
      FB[i + 1] = 0;
      FB[i + W] = 0;
      FB[i + W + 1] = DKX[2][FB[i + W + 1]];
    }
  }
}
// flat sprites in the world (bolts, loot, thrown things, charges), far to near
function drawWorldSprites() {
  const list = [];
  for (const b of BOLTS) list.push({ spr: BOLT, x: b.x, y: b.y, h: 0.07, z: b.z - 0.035 });
  for (const l of LOOT)
    list.push({ spr: l.stim ? STIMS : LOOTS, x: l.x, y: l.y, h: 0.05, z: 0.01 + Math.abs(Math.sin(TIME * 3)) * 0.03 });
  thrownSprites(list);
  chargeSprites(list);
  for (const it of list) {
    const sx = it.x - CX,
      sy = it.y - CY;
    it.tY = INV * (-PY * sx + PX * sy);
    it.tX = INV * (DY * sx - DX * sy);
  }
  list.sort((a, b) => b.tY - a.tY);
  for (const it of list) {
    const r = drawSprite(it);
    if (it.o) it.o.rect = r;
  }
}
// floors and ceilings, row by row: tiled textures lit by the lightmap, with parallax depth up close; far-overhead ceilings in tall places
// the floors and ceilings in the rows the walls left open (rx0..rx1, ry0..ry1: the rays at the screen's left and right edges)
function drawFloors(CE, FK, rx0, ry0, rx1, ry1) {
  // locals for the shared tables: this runs for every open pixel
  const fb = FB,
    cover = COVER,
    bay = BAY,
    lm = LM,
    lmw = LMW,
    lmh = LMH,
    lr = LR,
    mw = MW,
    mh = MH,
    gain = LGAIN,
    relief = RELIEF,
    nl = NL,
    xe = XE,
    plxao = PLXAO,
    jit = FLJ,
    A1 = FLOOR_TPX,
    A2 = A1 * 2,
    A3 = A1 * 4;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ;
    const row = y * W;
    if (dy === 0) {
      for (let x = 0; x < W; x++) if (!cover[row + x]) fb[row + x] = 0;
      continue;
    }
    if (FHV && dy > 0) continue; // floors were drawn column by column in drawWalls
    const fl = dy > 0,
      TT = fl ? CFL : CCL,
      T0 = fl ? FLT[0][0] : CEILS[0],
      LK = fl ? 1.5 : 1.1,
      rd = ((fl ? CHt : CE - CHt) * FV) / Math.abs(dy),
      stx = (rd * (rx1 - rx0)) / W,
      sty = (rd * (ry1 - ry0)) / W;
    let fx = CX + rd * rx0,
      fy = CY + rd * ry0;
    const s0 = AMB + rd * FK + (fl ? 0 : 0.3) + DARK - MUZ * Math.max(0, 1 - rd / 3) * 1.3;
    const bo = (y & 3) << 2,
      hi = rd < 2.6,
      PK = hi ? (PLXD * 64) / (fl ? CHt : CE - CHt) : 0, // parallax: texels the floor slides per cell of distance, per unit of depth
      kq = rd / ((fl ? CHt : CE - CHt) * FV), // cells the floor moves per row, per cell out from you (along x and along y)
      asx = Math.abs(stx),
      asy = Math.abs(sty);
    // the cell under the last pixel, the copy it took (ri: lu * 4 + lv, see FLOOR_TPX) and its tables: neighbours mostly share them
    let pcx = -1e9,
      pcy = -1e9,
      pri = -1,
      th = null,
      tcc = null,
      tss = null,
      tca = null,
      tcf = null,
      TU = 64,
      TV = 64;
    for (let x = 0; x < W; x++) {
      if (cover[row + x]) {
        fx += stx;
        fy += sty;
        continue;
      }
      const cx = Math.floor(fx),
        cy = Math.floor(fy),
        bi = bo | (x & 3);
      // the copy: by how far one pixel reaches across the texture along x (au) and along y (av), whichever of the step to
      // the next row or the next column is longer, jittered per pixel (FLOOR_TPX, FLJ)
      let ri = 0;
      if (!hi) {
        let au = (fx > CX ? fx - CX : CX - fx) * kq,
          av = (fy > CY ? fy - CY : CY - fy) * kq;
        if (au < asx) au = asx;
        if (av < asy) av = asy;
        au *= jit[bi];
        av *= jit[bi];
        ri = (au < A1 ? 0 : au < A2 ? 4 : au < A3 ? 8 : 12) + (av < A1 ? 0 : av < A2 ? 1 : av < A3 ? 2 : 3);
      }
      if (cx !== pcx || cy !== pcy || ri !== pri) {
        const tx = cx >= 0 && cy >= 0 && cx < mw && cy < mh ? TT[cy * mw + cx] : T0;
        const R = tx.rip || ripMaps(tx);
        pcx = cx;
        pcy = cy;
        pri = ri;
        th = PK ? tx.h : null;
        tcc = R.c[ri];
        tss = R.s[ri];
        tca = R.a[ri];
        tcf = R.f[ri];
        TU = 64 >> (ri >> 2);
        TV = 64 >> (ri & 3);
      }
      let t = (((fy - cy) * TV) & (TV - 1)) * TU + (((fx - cx) * TU) & (TU - 1)); // shade() inlined: this loop runs for every floor and ceiling pixel
      let dep = 0;
      if (th) {
        const d = 1 - th[t] / 255,
          ox0 = (fx - CX) * PK,
          oy0 = (fy - CY) * PK,
          ox = ox0 < -5 ? -5 : ox0 > 5 ? 5 : ox0,
          oy = oy0 < -5 ? -5 : oy0 > 5 ? 5 : oy0,
          u = (fx - cx) * 64,
          w = (fy - cy) * 64;
        t = (((w + d * oy) | 0) & 63) * 64 + (((u + d * ox) | 0) & 63);
        dep = 1 - th[t] / 255;
        t = (((w + dep * oy) | 0) & 63) * 64 + (((u + dep * ox) | 0) & 63);
        dep = 1 - th[t] / 255;
      }
      const li = (fx * lr) | 0,
        lj = (fy * lr) | 0;
      let v = s0,
        c = tcf && tcf[t] > bay[bi] * 255 ? tca[t] : tcc[t];
      if (li >= 0 && lj >= 0 && li < lmw && lj < lmh) v -= lm[lj * lmw + li] * LK * gain;
      if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
      v += tss[t] * relief + (dep && (dep - 0.45) * plxao);
      let e = 16;
      if (c >= 16) {
        c -= 16;
        v *= 0.3;
        e = xe;
      }
      let l = (v * 8 + bay[bi]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      fb[row + x] = e + c * nl + l;
      fx += stx;
      fy += sty;
    }
  }
}
// ---- floor heights (levels with `floorh`): everything is measured up from the floor you stand on (PF), so eye height, the gun
// and the rest of the game keep working as on a flat floor ----
let FHV = null, // this frame: the level's floor height per cell, or null where every floor is flat
  CHV = null, // this frame: the level's ceiling height per cell (`ceils`), or null where it is one height
  PF = 0; // the height of the floor under your eye, smooth
// the height of cell (i, j) for smoothing; a drop cell counts as `own` so the edge of a walkway doesn't sag, and so does a
// cell across a ledge (more than MOVE.stepH up or down): the floor is flat right up to a terrace's wall or edge
function fhCell(i, j, own) {
  if (i < 0 || j < 0 || i >= MW || j >= MH || (CUR.nowalk && CUR.nowalk[j * MW + i])) return own;
  const h = FHV[j * MW + i];
  return h - own > MOVE.stepH || own - h > MOVE.stepH ? own : h;
}
// the floor's height at a point: a ramp between the cell centres (not steps)
function fhAt(x, y) {
  const gx = x - 0.5,
    gy = y - 0.5,
    ix = Math.floor(gx),
    iy = Math.floor(gy),
    fx = gx - ix,
    fy = gy - iy,
    own = FHV[Math.min(MH - 1, Math.max(0, y | 0)) * MW + Math.min(MW - 1, Math.max(0, x | 0))];
  return (
    (fhCell(ix, iy, own) * (1 - fx) + fhCell(ix + 1, iy, own) * fx) * (1 - fy) +
    (fhCell(ix, iy + 1, own) * (1 - fx) + fhCell(ix + 1, iy + 1, own) * fx) * fy
  );
}
// how far above your floor the floor under (x, y) is (0 when floors are flat): added to the height of anything standing there
const FHO = (x, y) => (FHV ? fhAt(x, y) - PF : 0);
// one column's floor of one cell, from where the ray enters it (p0) to where it leaves (p1), at height hr above your floor:
// fills the screen rows between the two edges that nothing nearer has taken, lit as drawFloors lights (no parallax)
function floorSpan(x, rdx, rdy, p0, p1, hr, dk) {
  const hh = CHt - hr;
  if (hh <= 0.02) return; // a floor above your eyes cannot be seen from here
  const k = hh * FV,
    ya = Math.max(0, Math.ceil(HZ + k / p1), Math.floor(HZ) + 1),
    yb = Math.min(H, Math.ceil(HZ + k / Math.max(p0, 0.01)));
  planeSpan(x, rdx, rdy, k, ya, yb, CFL, FLT[0][0], dk, 1.5);
}
// one column's ceiling of one cell (levels with `ceils`), as floorSpan, at height hr above your floor
function ceilSpan(x, rdx, rdy, p0, p1, hr) {
  const hh = hr - CHt;
  if (hh <= 0.02) return;
  const k = hh * FV,
    ya = Math.max(0, Math.ceil(HZ - k / Math.max(p0, 0.01))),
    yb = Math.min(H, Math.ceil(HZ - k / p1), Math.ceil(HZ));
  planeSpan(x, rdx, rdy, -k, ya, yb, CCL, CEILS[0], 0.3, 1.1);
}
// the rows ya..yb of column x on a level plane k / FV above your eye (below it when k > 0: a floor): each pixel that nothing
// nearer took gets the texel of its cell's tile (TT, T0 off the map), shaded by distance (plus dk) and the lightmap (lk)
function planeSpan(x, rdx, rdy, k, ya, yb, TT, T0, dk, lk) {
  // the copy each pixel takes, as drawFloors: cells one pixel spans along x and y, to the next row (rd^2 / k of the ray)
  // or the next column (the view plane's step)
  const ak = Math.abs(k),
    gu = Math.abs(rdx) / ak,
    gv = Math.abs(rdy) / ak,
    su = (Math.abs(PX) * 2) / W,
    sv = (Math.abs(PY) * 2) / W,
    A1 = FLOOR_TPX,
    A2 = A1 * 2,
    A3 = A1 * 4;
  let R = null,
    pt = null;
  for (let y = ya; y < yb; y++) {
    if (COLM[y]) continue;
    COLM[y] = 1;
    COVER[y * W + x] = 1;
    const rd = k / (y - HZ),
      fx = CX + rd * rdx,
      fy = CY + rd * rdy,
      cx = Math.floor(fx),
      cy = Math.floor(fy),
      tx = cx >= 0 && cy >= 0 && cx < MW && cy < MH ? TT[cy * MW + cx] : T0,
      bi = ((y & 3) << 2) | (x & 3),
      j = FLJ[bi] * rd,
      au = j * Math.max(rd * gu, su),
      av = j * Math.max(rd * gv, sv),
      ri = rd < 2.6 ? 0 : (au < A1 ? 0 : au < A2 ? 4 : au < A3 ? 8 : 12) + (av < A1 ? 0 : av < A2 ? 1 : av < A3 ? 2 : 3),
      TU = 64 >> (ri >> 2),
      TV = 64 >> (ri & 3),
      t = (((fy - cy) * TV) & (TV - 1)) * TU + (((fx - cx) * TU) & (TU - 1)),
      li = (fx * LR) | 0,
      lj = (fy * LR) | 0;
    if (tx !== pt) ((pt = tx), (R = tx.rip || ripMaps(tx)));
    const tf = R.f[ri];
    let c = tf && tf[t] > BAY[bi] * 255 ? R.a[ri][t] : R.c[ri][t],
      v = AMB + rd * FFK + DARK - MUZ * Math.max(0, 1 - rd / 3) * 1.3 + dk;
    if (li >= 0 && lj >= 0 && li < LMW && lj < LMH) v -= LM[lj * LMW + li] * lk * LGAIN;
    if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
    v += R.s[ri][t] * RELIEF;
    let e = 16;
    if (c >= 16) {
      c -= 16;
      v *= 0.3;
      e = XE;
    }
    let l = (v * 8 + BAY[bi]) | 0;
    if (l > 40) l = 40;
    else if (l < 0) l = 0;
    FB[y * W + x] = e + c * NL + l;
    ZBUF[y * W + x] = 1 / rd;
  }
}
// walls, near to far: each column marches on past short walls to whatever stands taller behind them
// what a ray meets in a framed door's cell (13-walk drawWalls frameDoor), nearest first: kinds DHK, where it enters each
// (DH_P) and leaves it (DH_O), through a face across the opening or not (DH_U); DH_END: where the first solid one is; DH_T:
// where on the leaf it hit, 0..1 across it. Fixed arrays, nothing made per column
const DHK = { wall: 1, over: 2, jamb: 3, head: 4, leaf: 5 },
  DH_K = new Int8Array(8),
  DH_P = new Float64Array(8),
  DH_O = new Float64Array(8),
  DH_U = new Uint8Array(8);
let DH_END = 0,
  DH_T = 0,
  DH_N = 0;
// the ray (u0, v0) + (ru, rv) t, from perp to pn across the cell (u along the opening, v through the wall): its hits, sorted
function doorHits(d, u0, v0, ru, rv, perp, pn, over) {
  const ua = d.ua,
    ub = d.ub,
    B = DOOR.band,
    P = DOOR.stop,
    F = DOOR.trim,
    T = DOOR.leaf / 2,
    w = ub - ua,
    la = ua + d.dir * d.open * (w - DOOR.stop / 2),
    l0 = Math.max(la, ua),
    l1 = Math.min(la + w, ub);
  DH_N = 0;
  DH_END = pn;
  // one box [a0, a1] x [b0, b1]: kept if the ray meets it inside the cell
  const box = (k, a0, a1, b0, b1) => {
    let tn = -1e9,
      tf = 1e9,
      fu = 0;
    if (ru) {
      const t0 = (a0 - u0) / ru,
        t1 = (a1 - u0) / ru;
      ((tn = Math.min(t0, t1)), (tf = Math.max(t0, t1)), (fu = 1));
    } else if (u0 < a0 || u0 > a1) return;
    if (rv) {
      const t0 = (b0 - v0) / rv,
        t1 = (b1 - v0) / rv;
      if (Math.min(t0, t1) > tn) ((tn = Math.min(t0, t1)), (fu = 0));
      tf = Math.min(tf, Math.max(t0, t1));
    } else if (v0 < b0 || v0 > b1) return;
    if (tn > tf || tf <= 0) return;
    const p = perp + Math.max(0, tn);
    if (p >= pn) return;
    const solid = k === DHK.wall || k === DHK.leaf;
    if (solid && tn <= 0) return; // (standing inside it: pushed out next step)
    if (solid && p < DH_END) DH_END = p;
    if (k === DHK.leaf) DH_T = (u0 + ru * (p - perp) - la) / w;
    let i = DH_N++;
    while (i > 0 && DH_P[i - 1] > p) {
      DH_K[i] = DH_K[i - 1];
      DH_P[i] = DH_P[i - 1];
      DH_O[i] = DH_O[i - 1];
      DH_U[i] = DH_U[i - 1];
      i--;
    }
    DH_K[i] = k;
    DH_P[i] = p;
    DH_O[i] = perp + tf;
    DH_U[i] = fu;
  };
  if (ua > 0) (box(DHK.wall, -9, ua, 0.5 - B, 0.5 + B), box(DHK.jamb, ua - F, ua, 0.5 - B - P, 0.5 + B + P));
  if (ub < 1) (box(DHK.wall, ub, 9, 0.5 - B, 0.5 + B), box(DHK.jamb, ub, ub + F, 0.5 - B - P, 0.5 + B + P));
  if (over) box(DHK.over, ua, ub, 0.5 - B, 0.5 + B);
  box(DHK.head, ua - F, ub + F, 0.5 - B - P, 0.5 + B + P);
  if (l1 > l0) box(DHK.leaf, l0, l1, 0.5 - T, 0.5 + T);
  return DH_N;
}
// pixels a wall's storey must take on screen for its 32 copy, and for the 16 copy; below that the 8 copy
const LOD_PX = [32, 16];
// floors and ceilings (drawFloors, planeSpan) pick a copy along x and along y apart (04-surfaces ripMaps): the 64 while one
// pixel spans under FLOOR_TPX of a cell that way, the 32 under twice that, the 16 under four times, else the 8. Nearer
// than 2.6 cells the 64 always (it carries the parallax). FLJ: each pixel's spans are scaled by up to half a size up or
// down, a fixed pattern on the screen, so where the size changes is a soft dithered band, not a hard ring that moves with you
const FLOOR_TPX = 1 / 64,
  FLJ = BAY.map((_, i) => 2 ** (BAY[(i * 7 + 3) & 15] - 0.5));
// the walls, doors and floor-height edges, one screen column at a time (CE the ceiling over your eye, FK the fog)
function drawWalls(CE, FK) {
  FFK = FK;
  const LZ = CUR.litz || 3; // how far up a wall its lamps' light reaches (level key `litz`, default 3 storeys)
  const MAXG = MW + MH; // a ray crosses at most this many cells before the map's edge ends it: no column stops in mid-air
  GLOSS = FHV ? 0 : (CUR.gloss ?? 0.3); // (no mirror floor where floors have heights)
  const FLO = FHV ? CUR.fhz - PF : 0; // the lowest a wall runs down to, relative to your floor
  COVER.fill(0);
  if (CUR.view) viewFrame();
  const SZ = FHV ? CUR.stairs : null; // the level's small steps (05e-stairs), where the floor is walked as a ramp
  for (let x = 0; x < W; x++) {
    const cam = (2 * x) / W - 1,
      rdx = DX + PX * cam,
      rdy = DY + PY * cam;
    let mx = Math.floor(CX),
      my = Math.floor(CY);
    const ddx = Math.abs(1 / rdx),
      ddy = Math.abs(1 / rdy);
    let sx, sy, sdx, sdy;
    if (rdx < 0) {
      sx = -1;
      sdx = (CX - mx) * ddx;
    } else {
      sx = 1;
      sdx = (mx + 1 - CX) * ddx;
    }
    if (rdy < 0) {
      sy = -1;
      sdy = (CY - my) * ddy;
    } else {
      sy = 1;
      sdy = (my + 1 - CY) * ddy;
    }
    const SK = SZ ? SZ.idx[my * MW + mx] : 0; // the start cell is a step cell: the tread under the eye
    let side = 0,
      first = true,
      clip = H,
      hc = CHV ? CHV[my * MW + mx] - PF : CE, // the ceiling over the cell the ray is in (per-area `ceils`), and where it entered it
      pc = 0,
      hp = FHV ? FHV[my * MW + mx] + (SK ? treadOff(SZ, SK - 1, CX - mx, CY - my) : 0) - PF || 0 : 0, // floor mode: the height of the cell the ray is in (relative to your floor), and where it entered it
      pe = 0,
      vdk = 0; // how much darker the floor of the cell the ray is in is (a shaft)
    COLM.fill(0);
    ZB[x] = 60;
    // draw the part of a wall from height z0 to z1 that nothing nearer already covers
    const seg = (t, perp, wx, z0, z1, zt = z0) => {
      const lh = FV / perp,
        bot = HZ + (CHt - z0) * lh,
        top = HZ - (z1 - CHt) * lh;
      const y0 = Math.max(0, Math.ceil(top)),
        y1 = Math.min(z0 > FLO ? H : clip, Math.ceil(bot));
      if (z0 <= FLO && top < clip) clip = Math.max(0, top);
      if (y0 >= y1) return;
      // the texture's size by how many pixels a storey takes (fewer on a wall seen at a slant): 64 near, 32, then the
      // averaged 16 and 8 copies far off, so far walls stay calm instead of shimmering
      const hi = lh > 58,
        ef = lh * Math.sqrt(Math.abs(side === 0 ? rdx : rdy) / Math.hypot(rdx, rdy)),
        lv = hi ? 0 : ef >= LOD_PX[0] ? 1 : ef >= LOD_PX[1] ? 2 : 3,
        TZ = 64 >> lv,
        TM = TZ - 1;
      let tx = (wx * TZ) | 0;
      const flip = (side === 0 && rdx > 0) || (side === 1 && rdy < 0);
      if (flip) tx = TM - tx;
      tx &= TM;
      // parallax: how far the texture slides per unit of depth into the wall, sideways (ku) and up the column (kv)
      const rn = Math.abs(side === 0 ? rdx : rdy) || 1e-3,
        PD = hi ? PLXD * 64 : 0,
        ku = clamp(((side === 0 ? rdy : rdx) / rn) * (flip ? -1 : 1), -1.6, 1.6) * PD,
        kv0 = PD / (FV * rn);
      const hx = CX + rdx * (perp - 0.04),
        hy = CY + rdy * (perp - 0.04),
        lm = lmAt(hx, hy) * 1.4 * LGAIN,
        sb = AMB + perp * FK + (side ? 0.35 : 0) + DARK - MUZ * Math.max(0, 1 - perp / 3) * 1.3,
        iz = 1 / perp,
        zo = z0 - zt, // where the texture starts, under the wall's foot (the wall of a hall runs down to the shaft's floor)
        zw = zt + PF, // the height of the texture's start in the level: a world-aligned texture (`wa`) counts its storeys from 0
        z1e = zo ? z1 - zt : z1,
        dir = side === 0 ? sx : sy;
      let fl = -1e9, // (a wall reaching down into a shaft starts below storey -1)
        tex = null,
        tc = null,
        ts = null;
      for (let y = y0; y < y1; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        COVER[y * W + x] = 1;
        const zf = (bot - y) / lh + zo;
        const f = zf | 0;
        let fr = zf - f;
        if (f !== fl) {
          fl = f;
          tex =
            t === "#"
              ? wallTex(mx, my, side, f > 0 ? -dir : dir) // a different panel above the first storey
              : (t === "D" && CUR.dtex[my * MW + mx]) || WTEX[t] || WTEX["#"];
          if (f > 0 && tex.up) tex = tex.up; // a wall with its own upper storeys (the window glass)
          const wr = WEAR[my * MW + mx]; // its storey counts from the floor of the cell the ray came from (04g-grime wallGrime)
          if (wr) tex = wornTex(tex, wr, side * 2 + (dir > 0 ? 1 : 0), f + Math.floor(zt - hp + 0.01));
          tc = tex.mc[lv];
          ts = tex.ms[lv];
        }
        if (tex.wa) fr = zf + zw - Math.floor(zf + zw);
        let ti = ((((1 - fr) * TZ) | 0) & TM) * TZ + tx,
          dep = 0;
        if (PD && tex.h) {
          // two refining steps of parallax: look up the height, slide by the depth there, look again
          const kv = clamp(y - HZ, -FV * rn * 1.6, FV * rn * 1.6) * kv0,
            u0 = tx + 0.5,
            v0 = (1 - fr) * 64;
          const hm = tex.h;
          let d = 1 - hm[ti] / 255;
          let ti2 = (((v0 + d * kv) | 0) & 63) * 64 + (((u0 + d * ku) | 0) & 63);
          d = 1 - hm[ti2] / 255;
          ti = (((v0 + d * kv) | 0) & 63) * 64 + (((u0 + d * ku) | 0) & 63);
          dep = 1 - hm[ti] / 255;
        }
        const c = tc[ti];
        ZBUF[y * W + x] = iz;
        if (c === 255) {
          FB[y * W + x] = CUR.view ? viewPixel(x, y, rdx, rdy) : 0; // clear glass shows the level's view (13q-window)
          if (CUR.view) VIEWZ[y * W + x] = iz;
          continue;
        }
        if (c === 254) {
          // the room behind an open door (13r-inside): traced per pixel; the door's plane stays in ZBUF for what stands before it
          const ind = insideDoor(mx, my);
          FB[y * W + x] = ind ? insidePixel(x, y, rdx, rdy, perp, flip ? 1 - wx : wx, z0, ind) : 0;
          continue;
        }
        const ao = zf < 0.14 ? (zf >= 0 ? (0.14 - zf) * 7 : 0) : z1e - zf < 0.08 && zo <= 0 ? (0.08 - (z1e - zf)) * 6 : 0; // (none under a texture hung from its top)
        FB[y * W + x] = shade(c, KNEE(sb - (zf < LZ ? lm : 0) + ao) + ts[ti] * RELIEF + (dep && (dep - 0.45) * PLXAO), x, y);
      }
    };
    // the underside of a roof, an archway or a skyway overhead, from where the ray enters the cell to where it leaves
    const under = (p0, p1, z, cmx, cmy) => {
      const k = (z - CHt) * FV,
        ya = Math.max(0, Math.ceil(HZ - k / p0)),
        yb = Math.min(H, Math.ceil(HZ - k / p1));
      if (ya >= yb) return;
      const U = CUR.underTex ? CUR.underTex(cmx, cmy) : CEILS[0],
        lmw = LMW,
        lmh = LMH,
        lmap = LM;
      for (let y = ya; y < yb; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        COVER[y * W + x] = 1;
        const d = k / (HZ - y),
          wx = CX + rdx * d,
          wy = CY + rdy * d,
          ti = ((wy * 32) & 31) * 32 + ((wx * 32) & 31);
        let c = U.c2[ti],
          li = (wx * LR) | 0,
          lj = (wy * LR) | 0;
        let v =
          0.75 + d * FK + DARK + U.s2[ti] * RELIEF - (li < 0 || lj < 0 || li >= lmw || lj >= lmh ? 0 : lmap[lj * lmw + li]) * 1.2;
        if (c >= 16) {
          c -= 16;
          v = v * 0.3;
        }
        ZBUF[y * W + x] = 1 / d;
        FB[y * W + x] = shade(c, v, x, y);
      }
    };
    // floor mode: stepping into a cell at height hn: a higher floor shows its edge (a wall from the old floor up to it)
    // (a low step takes the level's `step` look, if it has one, hung from its top: the nosing shows)
    const face = (perp, hn) => {
      if (hn - hp > 0.04) {
        const fx = side === 0 ? CY + perp * rdy : CX + perp * rdx,
          st = CUR.step && hn - hp < 0.3,
          ft = !st && CUR.faces && CUR.faces[my * MW + mx]; // a terrace's face with a look of its own (`faces`: a unit front)
        seg(st ? CUR.step : ft || "#", perp, fx - Math.floor(fx), hp, hn, st ? hn - 1 : hp);
      }
      hp = hn;
    };
    // floor mode, leaving step cell k (at cell cx, cy) at perp: the ray's stretch through it in one piece of floor per tread, with the
    // riser where the next tread is higher (05e-stairs). What is left, from the last riser to perp, the caller draws as usual
    const treads = (k, cx, cy, perp) => {
      const b = k * STAIR.stride,
        nx = SZ.nx[k],
        ny = SZ.ny[k],
        px = rdx > 0,
        py = rdy > 0,
        u0 = CX + rdx * pe - cx,
        v0 = CY + rdy * pe - cy,
        base = FHV[cy * MW + cx] - PF,
        smx = mx,
        smy = my,
        sside = side;
      let jx = 0,
        jy = 0;
      while (jx < nx && SZ.lx[b + jx] < u0) jx++;
      while (jy < ny && SZ.ly[b + jy] < v0) jy++;
      mx = cx;
      my = cy;
      for (;;) {
        const ix = px ? jx : jx - 1,
          iy = py ? jy : jy - 1,
          tx = rdx !== 0 && ix >= 0 && ix < nx ? (cx + SZ.lx[b + ix] - CX) / rdx : 1e9,
          ty = rdy !== 0 && iy >= 0 && iy < ny ? (cy + SZ.ly[b + iy] - CY) / rdy : 1e9,
          t = Math.min(tx, ty);
        if (t >= perp) break;
        if (tx <= ty) {
          side = 0;
          jx += px ? 1 : -1;
        } else {
          side = 1;
          jy += py ? 1 : -1;
        }
        floorSpan(x, rdx, rdy, pe, t, hp, vdk);
        pe = Math.max(pe, t);
        face(t, base + SZ.ox[b + jx] + SZ.oy[b + jy]);
      }
      mx = smx;
      my = smy;
      side = sside;
    };
    // per-area ceilings: stepping under a lower ceiling shows the step between them (a soffit, from the low ceiling up)
    const soffit = (perp, h) => {
      if (hc - h > 0.04) {
        const fx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
        seg("#", perp, fx - Math.floor(fx), h, hc);
      }
      hc = h;
    };
    // the floor and ceiling of a door's alcove, from where the ray enters the cell (p0) to the slab or leaf that ends it (p1):
    // the column stops inside the cell, so the march never comes to draw them (after the nearer parts: they keep their rows)
    const alcove = (p0, p1, hn, h) => {
      if (FHV) floorSpan(x, rdx, rdy, p0, p1, hn, vdk);
      if (CHV && Math.abs(CE - h) > 0.01) ceilSpan(x, rdx, rdy, p0, p1, h);
    };
    // a framed door's cell (`doorStyle: "frame"`, 06-level frameDoors), entered at perp and left at pn. The wall is a slab across
    // the middle of the cell, so each side of it is a shallow alcove; in the slab: the opening, a frame (jambs and a header)
    // standing out of both faces round it, and the leaf, a slab of its own on a track in the middle, slid into a pocket in
    // the wall by how open the door is. Drawn nearest first (seg leaves what is drawn); true when the column ends here
    const frameDoor = (d, perp, pn, hn, h) => {
      const ax = d.ax,
        ru = ax ? rdx : rdy,
        rv = ax ? rdy : rdx,
        u0 = (ax ? CX - mx : CY - my) + ru * perp,
        v0 = (ax ? CY - my : CX - mx) + rv * perp,
        top = hn + DOOR.h,
        ft = CUR.ftex,
        n = doorHits(d, u0, v0, ru, rv, perp, pn, top < h);
      for (let i = 0; i < n; i++) {
        const k = DH_K[i],
          p = DH_P[i],
          onU = DH_U[i],
          u = u0 + ru * (p - perp),
          v = v0 + rv * (p - perp),
          t = onU ? v : u,
          tw = t - Math.floor(t);
        side = onU ? 1 - ax : ax;
        if (k === DHK.wall) {
          if (first) ((ZB[x] = p), (first = false));
          if (!onU) seg("#", p, tw, hn, h);
          else seg(Math.abs(v - 0.5) < DOOR.leaf / 2 + 0.008 ? "dslot" : ft, p, tw, hn, h); // the reveal, with the leaf's slot
          alcove(perp, p, hn, h);
          return true;
        }
        if (k === DHK.leaf) {
          if (first) ((ZB[x] = p), (first = false));
          if (onU)
            seg(ft, p, (v - 0.5) * 8 + 0.5, hn, top); // the leaf's edge
          else seg("D", p, DH_T, hn, top); // its face
          alcove(perp, p, hn, h);
          return true;
        }
        if (k === DHK.jamb) seg(ft, p, tw, hn, top + DOOR.stop);
        else if (k === DHK.over || k === DHK.head) {
          const z0 = top,
            z1 = k === DHK.over ? h : top + DOOR.stop;
          if (p > perp) seg(k === DHK.over && !onU ? "#" : ft, p, tw, z0, z1);
          if (z0 > CHt) under(p, Math.min(DH_O[i], DH_END), z0, mx, my);
        }
      }
      return false;
    };
    let g0 = 0;
    if (CUR.dframe && MAP[my] && MAP[my][mx] === "D") {
      // you stand in a doorway: its reveals, lintel and leaf round you
      const d = DOORS[my * MW + mx];
      if (frameDoor(d, 1e-3, Math.min(sdx, sdy), hp, hc)) g0 = MAXG;
    }
    for (let g = g0; g < MAXG && clip > 0; g++) {
      if (sdx < sdy) {
        sdx += ddx;
        mx += sx;
        side = 0;
      } else {
        sdy += ddy;
        my += sy;
        side = 1;
      }
      const perp = side === 0 ? sdx - ddx : sdy - ddy;
      if (FHV) {
        const sk = SZ ? SZ.idx[(side === 0 ? my : my - sy) * MW + (side === 0 ? mx - sx : mx)] : 0;
        if (sk) treads(sk - 1, side === 0 ? mx - sx : mx, side === 0 ? my : my - sy, perp);
        floorSpan(x, rdx, rdy, pe, perp, hp, vdk);
        pe = perp;
      }
      if (CHV) {
        if (Math.abs(CE - hc) > 0.01) ceilSpan(x, rdx, rdy, pc, perp, hc); // only a cell under a ceiling of its own height: the level's own is drawn row by row (drawFloors)
        pc = perp;
      }
      if (mx < 0 || my < 0 || mx >= MW || my >= MH) {
        if (first) ZB[x] = perp;
        seg("#", perp, (side === 0 ? CY + perp * rdy : CX + perp * rdx) % 1, FLO, hc, hp);
        break;
      }
      const t = MAP[my][mx],
        k1 = SZ && t === "." ? SZ.idx[my * MW + mx] : 0, // a step cell is entered at the height of the tread there
        hn = FHV ? FHV[my * MW + mx] - PF : 0;
      if (FHV) vdk = CUR.nowalk && CUR.nowalk[my * MW + mx] ? 0.5 : 0;
      if (t === "." || t === "D") {
        if (FHV) face(perp, k1 ? hn + treadOff(SZ, k1 - 1, CX + rdx * perp - mx, CY + rdy * perp - my) : hn);
        if (CHV) soffit(perp, CHV[my * MW + mx] - PF);
      }
      if (t === ".") continue;
      let wx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
      wx -= Math.floor(wx);
      const h = hc;
      if (t === "D" && CUR.dframe) {
        if (frameDoor(DOORS[my * MW + mx], perp, Math.min(sdx, sdy), hn, h)) break;
        continue;
      }
      if (t === "D") {
        const d = DOORS[my * MW + mx];
        if (wx < d.open) {
          if (h > hn + 1) seg("#", perp, wx, hn + 1, h); // the wall above the door
          continue;
        }
        wx -= d.open;
      }
      if (first) {
        ZB[x] = perp;
        first = false;
      }
      if (t === "D" && h > hn + 1) {
        // a door is one cell high; the wall above it is plain wall
        seg(t, perp, wx, hn, hn + 1);
        seg("#", perp, wx + (DOORS[my * MW + mx].open || 0), hn + 1, h);
      } else seg(t, perp, wx, FHV && t !== "D" ? FLO : hn, h, hp);
      if (h >= hc) break;
    }
    // depth for what the walls didn't cover: the floor and ceiling take the nearest wall's
    const zf0 = 1 / ZB[x];
    for (let y = 0; y < H; y++) if (!COLM[y]) ZBUF[y * W + x] = zf0;
    ZBV[x] = ZB[x];
  }
}
// weapon viewmodel: a voxel pistol in the world, lit by the room and the muzzle flash, drawn over everything
// looking through a scope: a gun with a strong zoom (the marksman's), aimed nearly all the way in
const scoped = () => stat("zoom", 0.6) > 1.5 && P.ads > 0.85 && P.gun >= 1 && !TPV;
// the scope's picture: black outside a round lens, thin cross hairs with gaps, and a red dot in the middle
function drawScope() {
  const cx = W / 2,
    cy = H / 2,
    r = H * 0.46,
    r2 = r * r;
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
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
// your gun and hands in front of the view (or the scope)
function drawViewmodel(ca) {
  GW = null;
  HZ_VIEW = HZ;
  if (P.gun > 0 && !TPV && scoped()) return void drawScope();
  if (P.gun > 0 && !TPV) {
    // the gun is drawn as if you looked straight ahead, so it sits the same in your hands whether you look up or
    // down (the view tips by sliding the horizon; without this the gun swung up into your face or dropped away)
    HZ -= (P.pitch * RS) | 0;
    const ad = P.ads * P.ads * (3 - 2 * P.ads),
      lo = P.low,
      sw = Math.min(1, (P.spd || 0) / 2),
      ph = P.step * Math.PI,
      rl = P.rel > 0 ? Math.sin(Math.min(1, (relTime() - P.rel) / relTime()) * Math.PI) : 0,
      hs = 1 - P.gun;
    // hip: low on the right, angled in
    const mk2 = P.mel > 0 ? strikeCurve(P.mel / 0.32) : 0, // a gun-butt strike: thrust to the middle, tipped over
      fwH = 0.3 - 0.035 * P.rec + 0.07 * mk2,
      rtH = 0.075 + P.gx + 0.03 * lo + clamp(P.sway, -16, 16) * 0.0012 + Math.sin(ph) * 0.007 * sw - 0.08 * mk2;
    const sY =
        H / 2 + RS * (34 + P.gy + 16 * lo + 22 * rl + Math.abs(Math.cos(ph)) * 3 * sw + 90 * hs * hs - 6 * P.rec - 20 * mk2),
      zH = CHt - ((sY - HZ) * fwH) / FV - 14 / 175,
      gaH = ca - 0.2 - 0.6 * lo - 0.7 * rl + 0.6 * mk2;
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
    drawVox(ad > 0.6 ? adsModel(GUNM) : GUNM, gx, gy, ga, false, oz, Math.abs(th) > 1e-4 ? [F[0] * th, F[1] * th] : null);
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
    const mz = proj3(gx + F[0] * mh, gy + F[1] * mh, oz + mv);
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
  if (!TPV && P.mel > 0 && P.gun < 0.5) drawPunch(P.mel / 0.32);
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
// crosshair: opens with movement and bloom, tightens when aiming; hit markers; damage direction
function drawCrosshair(ca, zm) {
  if (scoped()) return; // the scope has its own cross hairs
  if (P.gun >= 1 && P.low < 0.5 && P.rel <= 0) {
    const g = ((2 + Math.min(14, P.sp * 242 * zm)) * RS) | 0,
      cx2 = W / 2,
      cy2 = H / 2;
    // in third person there are no sights, so the cross stays, with a dark rim and a dot to read on any wall
    if (TPV) tpReticle(cx2, cy2, g);
    else if (P.ads <= 0.6)
      for (let k = 0; k < 3 * RS; k++) {
        FB[cy2 * W + cx2 + g + k] = 12;
        FB[cy2 * W + cx2 - g - k] = 12;
        FB[(cy2 + g + k) * W + cx2] = 12;
        FB[(cy2 - g - k) * W + cx2] = 12;
      }
  } else if (P.gun <= 0 && !TPV) FB[(H / 2) * W + W / 2] = 13;
  if (P.hm > 0) {
    const c = P.hmk ? 2 : P.hmh ? 4 : 12;
    // a sneak shot: a bigger marker
    for (let k = 3; k < (P.crit > 0 ? 10 : 7) * RS; k++) {
      px(W / 2 + k, H / 2 + k, c);
      px(W / 2 - k, H / 2 + k, c);
      px(W / 2 + k, H / 2 - k, c);
      px(W / 2 - k, H / 2 - k, c);
      if (P.hmk) {
        px(W / 2 + k + 1, H / 2 + k, c);
        px(W / 2 - k - 1, H / 2 + k, c);
        px(W / 2 + k + 1, H / 2 - k, c);
        px(W / 2 - k - 1, H / 2 - k, c);
      }
    }
  }
  // armed charges close by (at the edge of the view, the same share of it at any detail): a blinking yellow marker toward each, at the edge of the view
  for (const c of CHARGES) {
    if (c.t < c.T || Math.hypot(c.x - P.x, c.y - P.y) > 5 || Math.sin(TIME * 18) < 0) continue;
    const a = Math.atan2(c.y - P.y, c.x - P.x) - ca,
      x0 = W / 2 + Math.sin(a) * 62 * RS,
      y0 = H / 2 - Math.cos(a) * 50 * RS,
      q = Math.round(3 * RS);
    for (let k = -q; k <= q; k++) {
      px(x0 + k, y0 - q, 4);
      px(x0 + k, y0 + q, 4);
      px(x0 - q, y0 + k, 4);
      px(x0 + q, y0 + k, 4);
    }
    px(x0, y0, 2);
  }
  if (P.hdT > 0) {
    // where a hit came from: a red arc round the crosshair on that side, thick in its middle, thinning out as it fades
    const a = P.hd - ca,
      r = 50 * RS,
      n = Math.round(r * 0.6);
    for (let i = -n; i <= n; i++) {
      const b = a + i / r,
        thick = 6 * RS * (1 - Math.abs(i / n)) * Math.min(1, P.hdT * 1.6);
      for (let k = 0; k < thick; k++) px(W / 2 + Math.sin(b) * (r + k), H / 2 - Math.cos(b) * (r + k), k < thick * 0.3 ? 3 : 2);
    }
  }
}
// letterbox bars + soft vignette for the conversation close-up
function walkPost() {
  const CEh = (CUR.ceil || 1) - PF - CHt,
    far = CUR.ceil > 1 ? 90 : 40;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ,
      rdr = dy > 0 ? (FHV ? 1e9 : (CHt * FV) / dy) : dy < 0 ? (CEh * FV) / -dy : far,
      row = y * W;
    for (let x = 0; x < W; x++) {
      const z = ZBUF[row + x];
      let d = z > 0 ? 1 / z : far;
      if (rdr < d) d = rdr;
      DEP[row + x] = d;
      if (GLOSS > 0 && REFA[row + x] && z !== 1 / ZB[x]) REFA[row + x] = 0; // something stands on this bit of floor
    }
  }
  POST.refl = GLOSS > 0;
  POST.tint = alarmTint();
  const A = CUR.air || {};
  POST.fog = A.fog != null ? A.fog : 0.32;
  POST.dens = A.dens || (CUR.ceil > 1 ? 0.035 : 0.075);
  POST.fc = A.fc || (CUR.ceil > 1 ? [44, 40, 70] : [34, 46, 64]);
  const lc = A.lc || [255, 196, 140],
    hs = [];
  for (const L of glowLamps()) {
    const dx = L.x - CX,
      dy = L.y - CY;
    if (dx * dx + dy * dy > (CUR.ceil > 1 ? 900 : 256)) continue;
    const q = proj3(L.x, L.y, L.z != null ? L.z : CUR.ceil - 0.07);
    if (!q || q[2] < 0.25) continue;
    const R0 = Math.min(46 * RS, (((A.hr || 0.55) * FV) / q[2]) * Math.min(1.4, 0.5 + L.r / 6));
    if (q[0] < -R0 * 3 || q[0] > W + R0 * 3 || q[1] < -R0 * 3 || q[1] > H + R0 * 3) continue;
    const col = L.c || lc,
      i = (((A.hi || 0.3) * Math.min(1.3, L.i) * lampLevel(L)) / (1 + q[2] * 0.06)) * Math.min(1, 0.35 + q[2] * 0.3),
      h = { x: q[0], y: q[1], z: q[2], r: R0, i, c: col };
    // a cone of light falling from the lamp to the deck, seen in the dusty air
    if (L.cone !== false) {
      const g = proj3(L.x, L.y, 0);
      if (g && g[1] > q[1] + 4)
        h.cone = { yb: g[1], xb: g[0], wt: (0.12 * FV) / q[2], wb: (Math.min(L.r * 0.32, 0.75) * FV) / g[2] };
    }
    hs.push(h);
  }
  if (CUR.view) viewGlow(hs);
  hs.sort((a, b) => a.z - b.z);
  POST.halos = hs.slice(0, 14);
}
// lingering lines in the world: beams from energy guns, arcs jumping between guards. pts: [x, y, z] points; c: colour
const TRAILS = [];
function addTrail(pts, c, life) {
  TRAILS.push({ pts, c, life, end: TIME + life });
  if (TRAILS.length > 40) TRAILS.shift();
}
// fade them out and draw what's left (thinning to a dotted line as they go)
function drawTrails() {
  for (let i = TRAILS.length - 1; i >= 0; i--) {
    const tr = TRAILS[i];
    const left = tr.end - TIME;
    if (left <= 0) {
      TRAILS.splice(i, 1);
      continue;
    }
    for (let j = 1; j < tr.pts.length; j++) {
      const a = proj3(...tr.pts[j - 1]),
        b = proj3(...tr.pts[j]);
      if (!a || !b) continue;
      if (left > tr.life * 0.4 || (TIME * 30) & 1) line(a[0], a[1], b[0], b[1], tr.c);
    }
  }
}
// a point in the world on the screen: [x, y, depth], or null behind you
function proj3(x, y, z) {
  const rx = x - CX,
    ry = y - CY,
    tY = INV * (-PY * rx + PX * ry);
  if (tY < 0.04) return null;
  return [(W / 2) * (1 + (INV * (DY * rx - DX * ry)) / tY), HZ + ((CHt - z - FHO(x, y)) * FV) / tY, tY];
}
// where a flat sprite stands on screen (its centre, width, top and height), or null if too close
function drawSprite(it) {
  const { spr, tY, tX } = it;
  if (tY < 0.15) return null;
  const scx = (W / 2) * (1 + tX / tY),
    unit = FV / tY,
    hh = it.h * unit * (it.sq || 1),
    ww = (it.h * unit * spr.w) / spr.h,
    floorY = HZ + (CHt - FHO(it.x, it.y)) * unit,
    top = floorY - hh - (it.z || 0) * unit;
  const x0 = Math.max(0, Math.ceil(scx - ww / 2)),
    x1 = Math.min(W, Math.ceil(scx + ww / 2)),
    s = tY * 0.24;
  for (let x = x0; x < x1; x++) {
    if (tY >= ZB[x]) continue;
    const tx = (((x - (scx - ww / 2)) / ww) * spr.w) | 0;
    if (tx < 0 || tx >= spr.w) continue;
    for (let y = Math.max(0, Math.ceil(top)); y < Math.min(H, Math.ceil(top + hh)); y++) {
      const ty = (((y - top) / hh) * spr.h) | 0;
      if (ty < 0 || ty >= spr.h) continue;
      const c = spr.d[ty * spr.w + tx];
      if (c === 255) continue;
      FB[y * W + x] = it.fl ? 12 : shade(c, s, x, y);
    }
  }
  return { scx, ww, top, hh, tY };
}
// a soft dark disc on the floor under something at (x, y), r across
function floorShadow(x, y, r) {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * 6.283,
      wx = x + Math.cos(t) * r,
      wy = y + Math.sin(t) * r;
    const rx = wx - CX,
      ry = wy - CY,
      tY = INV * (-PY * rx + PX * ry),
      tX = INV * (DY * rx - DX * ry);
    if (tY < 0.12) return;
    pts.push([(W / 2) * (1 + tX / tY), HZ + ((CHt - FHO(x, y)) * FV) / tY, 1 / tY]);
  }
  polySpans(pts);
  for (let y = SPY[0]; y <= SPY[1]; y++) {
    const xl = SPXL[y],
      xr = SPXR[y],
      zl = SPZL[y];
    if (xl > xr) continue;
    const cx = (xl + xr) / 2,
      hw = (xr - xl) / 2 || 1;
    for (let x = Math.max(0, Math.ceil(xl - 0.5)); x <= Math.min(W - 1, Math.floor(xr - 0.5)); x++) {
      const i = y * W + x;
      if (zl <= ZBUF[i]) continue;
      const e = 1 - Math.abs(x + 0.5 - cx) / hw;
      const l = (e * 1.6 + BAY[((y & 3) << 2) | (x & 3)]) | 0;
      if (l > 0) FB[i] = DKX[Math.min(2, l)][FB[i]];
    }
  }
}

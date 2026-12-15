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
function drawEnemy(e) {
  const b = enemyBody(e);
  return drawVox(b.m, b.x, b.y, b.fa, b.flash, b.oz, b.lean);
}
// someone going down (a guard or one of the market's people): they topple away from the shot (ddx, ddy), faster as
// they fall, and come to rest lying with their lowest point on the deck. Returns the lean and the lift for drawVox
function topple(o, m, fa) {
  const k = Math.min(1, (o.dieT ?? 1) / 0.45),
    th = (k * k * Math.PI) / 2,
    dx = o.ddx ?? -Math.cos(fa),
    dy = o.ddy ?? -Math.sin(fa),
    dl = Math.hypot(dx, dy) || 1,
    rel = fa - Math.atan2(dy, dx); // which way they fall, seen from the body
  if (o.restM !== m || o.restA === undefined || Math.abs(angDiff(o.restA, rel)) > 0.02) {
    o.restM = m; // how far to lift the body once it lies flat, so its lowest point rests on the deck (once per fall)
    o.restA = rel;
    o.restZ = -voxLowest(m, fa, [(dx / dl) * (Math.PI / 2), (dy / dl) * (Math.PI / 2)]);
  }
  return { lean: [(dx / dl) * th, (dy / dl) * th], oz: Math.sin(th) * o.restZ };
}
// how a guard is drawn this frame: the model and where it stands, faces and leans (also the grip's contact check, 13l)
function enemyBody(e) {
  const fa = e.fa ?? Math.PI / 2,
    F = [Math.cos(fa), Math.sin(fa)];
  // dying: topple away from the shot, accelerating like a fall, and stay lying on the floor
  if (e.dead) {
    // slung over a shoulder (15f) or dragged by the ankles (13b): the pose and tilt whoever holds it gives it
    if (e.drape) return { m: e.drape.m, x: e.x, y: e.y, fa, flash: false, oz: e.lift || 0, lean: e.drape.lean };
    const m = (e.vox || EV).idle,
      t = topple(e, m, fa),
      fl = e.fl > 0 ? 0.35 : 0; // still held up in a grip (a killcam's takedown): it sways like a flinch
    const lean = [t.lean[0] + (e.fdx || 0) * fl, t.lean[1] + (e.fdy || 0) * fl];
    return { m, x: e.x, y: e.y, fa, flash: false, oz: t.oz + (e.lift || 0), lean };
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
  const mode = e.slideT > 0 ? "slide" : side || (Math.hypot(vx, vy) > 1.8 ? "run" : null),
    bp = bodyPose(e.vox || EV, e.ph, e.mv, aim, e.slideT > 0 ? 0 : e.crk, mode);
  const lk = e.slideT > 0 ? 0 : 0.04, // a slide leans back instead, feet first, rising as it slows
    back = e.slideT > 0 ? -0.35 * Math.min(1, e.slideT / 0.2) : 0;
  let lx = (side ? F[0] * fw : vx) * lk + F[0] * back,
    ly = (side ? F[1] * fw : vy) * lk + F[1] * back; // lean into the run (not sideways: a side-step stays upright)
  if (e.fl > 0) {
    const k = e.fl / 0.25;
    lx += e.fdx * 0.35 * k;
    ly += e.fdy * 0.35 * k;
  } // flinch away from a hit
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
  return { m: e.holdM || bp.m, x: e.x, y: e.y, fa, flash, oz: bp.oz + (e.lift || 0) + (tp ? tp[2] : 0), lean: [lx, ly] };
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

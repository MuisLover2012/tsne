// ===== impact: what it feels like to hit and to be hit =====
// Every hit says four things at once: that it landed, how hard, where, and whose it was.
// You hit them: the round bursts where it struck, plate flies, the ship flashes and is knocked about, a cross marks the spot, and the
// sound rises as hits follow each other. A breaker, a stagger and a kill also freeze the fight for a blink (hitHold).
// They hit you: the fight freezes, you are thrown the way the round was going and stagger (17x), one of the plates drawn
// under your ship breaks off, red burns in from the side it came from, and the ship that fired it is ringed in red. Bolts still on their
// way that would hit you burn white, and those from outside your view are arcs at the edge, so you can see what comes. Numbers in IMPACT.
const IMPACT = {
  hold: { heavy: 0.07, stagger: 0.14, kill: 0.1, you: 0.13, big: 0.21 }, // seconds the fight stands still
  shove: [1.6, 13], // how hard a round and a breaker push a ship (cells a second)
  knock: [0.1, 0.5], // how far they knock it about (radians)
  you: { push: 26, big: 38, stun: [0.4, 0.6], late: 0.12, lurch: 2, shake: 0.6, mark: 1.1 }, // a hit on you: thrown this fast (a bolt, a big one); for so long she answers this little and her guns are out; the view's shove (cockpit) and shake; seconds the marks show
  warn: 0.9, // bolts that hit you within this many seconds burn white
};
// the fight stands still for t seconds (updFlight waits; the view goes on)
const hitHold = t => (SH.holdT = Math.max(SH.holdT || 0, t));
// knock a ship about, as drawn: way: the way the blow went, k radians, at: where it struck (the end that was hit is driven back)
function knockShip(s, way, k, at) {
  const arm = at ? [at[0] - s.x, at[1] - s.y, at[2] - s.z] : s.B.u,
    ax = norm3(cross3(arm, way).map((v, i) => v + s.B.f[i] * (dot3(way, s.B.r) < 0 ? 0.6 : -0.6)));
  s.knock = { ax, k: Math.min(1.1, k + (s.knock ? s.knock.k * Math.exp(-(TIME - s.knock.t) * 7) * 0.6 : 0)), t: TIME };
}
// a basis with its ship's last knock on it: thrown over, swinging back
function knocked(B, s) {
  if (!s.knock) return B;
  const t = TIME - s.knock.t,
    a = s.knock.k * Math.exp(-t * 6) * Math.cos(t * 17);
  if (t > 1) return ((s.knock = null), B);
  return { f: rot3(B.f, s.knock.ax, a), r: rot3(B.r, s.knock.ax, a), u: rot3(B.u, s.knock.ax, a) };
}

// ---- you hit them ----
// your round's step: into a ship's boxes, unless it is rolling through it
function slugHitsCutter(s, d, step) {
  for (const e of SF.foes) {
    if (e.dead || Math.hypot(e.x - s.x, e.y - s.y, e.z - s.z) > step + 6 || s.past === e) continue;
    const h = modelRay(e.M, posOf(e), e.B, [s.x, s.y, s.z], d, step, s.heavy ? 1.1 : 0.7);
    if (!h) continue;
    if (e.evT > 0) {
      s.past = e;
      continue;
    }
    const at = toWorld(posOf(e), e.B, h.at),
      big = s.heavy ? 1 : 0;
    e.vx += d[0] * IMPACT.shove[big];
    e.vy += d[1] * IMPACT.shove[big];
    e.vz += d[2] * IMPACT.shove[big];
    knockShip(e, d, IMPACT.knock[big], at);
    hurtCutter(e, s.dmg || SHIP.slugDmg, at, s.heavy);
    return true;
  }
  return false;
}
// damage on a ship at a point: sparks, a flash, stagger; at zero hull it blows apart
function hurtCutter(e, dmg, at, heavy) {
  const soft = stagMul(e); // worse while it's staggered (17i) or open (17t)
  dmg *= soft;
  e.hull -= dmg;
  const was = e.stagT > 0;
  if (e.hull > 0) stagHit(e, (dmg / soft) * STRAIN.build * (heavy ? FLY.breaker.stag : 1) * stat("shipStag", 1));
  e.flash = heavy ? 0.12 : 0.06;
  const v = [e.vx, e.vy, e.vz];
  hitFlash(at, v, heavy || soft > 1); // (17g)
  if (heavy) {
    fxBurst("flash", ...at, 5, 5, 0.18, { base: v, size: 2.4 });
    sparkAt(...at, 26, 27, 13, 0.5, v);
    FLASH3.push({ x: at[0], y: at[1], z: at[2], l: 0.16, max: 0.16, r: 44, c: [170, 235, 255] });
    hitHold(IMPACT.hold.heavy);
    SH.shake = Math.max(SH.shake || 0, 0.22);
    rumble(140, 0.8, 0.5);
    sfx("breakhit", 0.8);
  }
  P.hm = e.hull <= 0 ? 0.35 : heavy ? 0.28 : 0.16;
  P.hmk = e.hull <= 0;
  SH.hitAt = { p: at, e, big: heavy || soft > 1 }; // where the cross is drawn (flightMarks)
  if (e.stagT > 0 && !was) {
    hitHold(IMPACT.hold.stagger);
    knockShip(e, norm3(v), 0.9);
  }
  if (e.hull > 0) {
    SH.combo = TIME - (SH.comboT || -9) < 0.5 ? Math.min(12, (SH.combo || 0) + 1) : 0; // hits in a row ring higher
    SH.comboT = TIME;
    if (!heavy) sfx("shiphit", soft > 1 ? 0.75 : 0.5);
    emit("spacehurt", { who: e, dmg, how: "ship" });
    return;
  }
  if (e.board)
    cripple(e); // left drifting, to board (17e)
  else {
    e.dead = true;
    shipBoom(e.x, e.y, e.z, v, 1.3);
    breakUp(e, e.boom || 1); // in pieces (17g), as big as its type says
    killFeel(e);
    toast((e.name || "Cutter") + " down", 1.2);
  }
  emit("spacekill", { who: e, dmg, how: "ship" });
}
// a kill lands: a beat of stillness, a white flash, a kick on the view, and a very short slow-down of time (SHIP.kill)
function killFeel(e) {
  const K = SHIP.kill,
    near = clamp(1.2 - Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) / 250, 0.3, 1);
  FLASH3.push({ x: e.x, y: e.y, z: e.z, l: 0.12, max: 0.12, r: 40, c: [255, 240, 220] });
  SH.shake = Math.max(SH.shake || 0, K.shake * near);
  SH.kick = Math.max(SH.kick || 0, K.kick * near);
  hitHold(IMPACT.hold.kill);
  slowMo(K.slow[0], K.slow[1]);
  rumble(220, 0.9, 0.6);
}

// ---- they hit you ----
// a bolt's step: only her middle counts (SHIP.core, the small mark in the chase view), as in any bullet hell. One that slips past
// close grazes you (17i listens); one through you mid-roll is a perfect dodge (17i, 15j); a near miss cracks past
function slugHitsYou(s, d, step) {
  const rx = SH.x - s.x,
    ry = SH.y - s.y,
    rz = SH.z - s.z,
    t = clamp(rx * d[0] + ry * d[1] + rz * d[2], 0, step),
    miss = Math.hypot(rx - d[0] * t, ry - d[1] * t, rz - d[2] * t);
  if (miss > SHIP.graze) {
    if (!s.whiz && Math.hypot(rx, ry, rz) < 8) ((s.whiz = 1), sfx("whiz", 0.3));
    return false;
  }
  const at = [s.x + d[0] * t, s.y + d[1] * t, s.z + d[2] * t];
  if (SH.evT > 0) {
    if (!SH.perfect) emit("shipdodged", { at }); // once a roll
    SH.perfect = true;
    return false; // it flies on past you
  }
  if (TIME < (SH.mercyT || 0)) return glanceOff(s, d, step) && false; // just hit: they glance off, and earn nothing (17x)
  if (miss > SHIP.core) {
    if (!s.grazed) emit("shipgrazed", { at });
    s.grazed = true;
    glanceOff(s, d, step);
    return false;
  }
  if (s.by) s.by.gotT = TIME; // whose it was
  shipHit(
    hullPoint(d, at), // (17x) the plate it really struck
    s.dmg || SHIP.hitDmg,
    false,
    d.map(v => -v),
  ); // d: its way; it came from the other
  return true;
}
// a hit on your runner: a breach on the plates where it struck (or one close by grows); at zero hull the runner breaks up.
// from: the way to where it came from
function shipHit(at, dmg, big, from) {
  if (SF.snare) return; // already caught (17o)
  // counted in plates: a scrape takes none (only the shake), a bolt or a flak burst one, a seeker or a hard ram two
  const Y = IMPACT.you,
    n = dmg >= SHIP.heavyAt ? 2 : dmg >= 4 ? 1 : 0;
  dmg = Math.min(n * plateHull(), shipHull());
  big = n === 2; // two plates is a big hit, whatever dealt it
  if (n) SH.mercyT = TIME + ((SF.on && SF.on.mercy) || SHIP.mercy);
  const src = from || norm3(SH.B.f.map(v => v * 0.3 + (Math.random() - 0.5)));
  at = at || hullPoint(src.map(v => -v));
  const near = SHIP_ST.spots.find(s => Math.hypot(s.v[0] - at[0], s.v[1] - at[1], s.v[2] - at[2]) < 0.7);
  if (dmg > 0 && near) near.dmg += dmg;
  else if (dmg > 0) SHIP_ST.spots.push({ v: at.map(n => +n.toFixed(2)), dmg });
  const v = [SH.vx, SH.vy, SH.vz],
    hitAt = toWorld(posOf(SH), SH.B, at);
  if (!n) hitFlash(hitAt, v, true); // a scrape: sparks and chips of plate off her
  SH.hitT = TIME;
  if (n) {
    // thrown the way the round was going, tumbling; the fight holds its breath
    reelStart(
      src.map(q => -q),
      at,
      big,
    ); // (17x)
    for (const [i, k] of ["vx", "vy", "vz"].entries()) SH[k] -= src[i] * (big ? Y.big : Y.push);
    SH.stunT = TIME + Y.stun[big ? 1 : 0];
    hitHold(big ? IMPACT.hold.big : IMPACT.hold.you);
    slowMo(0.22, 0.4);
    SH.hurts.push({ d: src, t: Y.mark });
    SH.plateT = TIME; // the plate drawn breaking off (platesDraw)
    SH.plateN = n;
  }
  SH.lurch = src.map(q => -q * Y.lurch * (n && SH.view === "chase" ? 0 : big ? 1.5 : n ? 1 : 0.3)); // (from outside she is thrown across the view instead, 17x)
  SH.shake = Math.max(SH.shake || 0, n ? (big ? 0.8 : Y.shake) : 0.15);
  sfx(n ? "hulled" : "impact", big ? 1 : 0.8);
  rumble(big ? 450 : n ? 280 : 60, n ? 1 : 0.3, n ? 0.8 : 0.2);
  for (const [k, part] of (SF.on && SF.on.shed) || []) if (shipHull() < shipMax() * k) shipShed(part, src); // what it tears off her (17g)
  if (shipHull() <= 0 && !(SF.dead > 0)) shipLost();
}

// ---- reading it ----
// bolts on their way into you: marked hot (drawn white, 17a), and the ones from outside your view kept for the arcs at the edge
function threatTick() {
  SH.threats = [];
  if (!SF.came) return;
  const A = SH.A || SH.B;
  for (const s of SLUGS) {
    if (s.mine || !s.orb) continue;
    const r = [s.x - SH.x, s.y - SH.y, s.z - SH.z],
      v = [s.vx - SH.vx, s.vy - SH.vy, s.vz - SH.vz],
      t = -dot3(r, v) / dot3(v, v),
      miss = t > 0 ? Math.hypot(...r.map((q, i) => q + v[i] * t)) : 99;
    s.hot = t < IMPACT.warn && miss < SHIP.core + 0.8;
    if (s.hot && dot3(r, A.f) < Math.hypot(...r) * 0.35) SH.threats.push(norm3(r));
  }
  for (const s of SF.seekers) if (!s.mine && s.tgt === SH) SH.threats.push(norm3([s.x - SH.x, s.y - SH.y, s.z - SH.z]));
}
// an arc round the middle of the screen toward a direction in the world: R its radius, span radians, w thick
function edgeArc(d, R, span, w, col) {
  const a = Math.atan2(-dot3(d, EC.u), dot3(d, EC.r)),
    n = Math.ceil(span * R * 2);
  for (let i = 0; i <= n; i++) {
    const b = a - span / 2 + (span * i) / n;
    for (let q = 0; q < w; q++) px(W / 2 + Math.cos(b) * (R + q), H / 2 + Math.sin(b) * (R + q), col);
  }
}
// where hits came from, thick and fading; and thin ones for what is about to come from outside your view
function hurtArcs() {
  SH.hurts = SH.hurts.filter(m => (m.t -= FDT) > 0);
  for (const m of SH.hurts) {
    const k = m.t / IMPACT.you.mark;
    edgeArc(m.d, H * 0.3, 0.5 + k * 0.4, 6 * RS * k + 1, shade(18, (1 - k) * 2, 0, 0));
  }
  if (Math.sin(TIME * 34) > -0.3) for (const d of SH.threats || []) edgeArc(d, H * 0.37, 0.22, 2 * RS, shade(19, 0, 0, 0));
  hurtGlow();
}
// red burning in from the side the last hit came from (#shipHurt over the picture)
function hurtGlow() {
  const m = SH.hurts[SH.hurts.length - 1],
    el = $("shipHurt"),
    k = m ? Math.max(0, m.t / IMPACT.you.mark - 0.2) : 0;
  if (k <= 0) return void (el.style.opacity !== "0" && (el.style.opacity = "0"));
  const x = dot3(m.d, EC.r),
    y = -dot3(m.d, EC.u),
    n = Math.max(0.2, Math.hypot(x, y));
  el.style.background = `radial-gradient(circle at ${50 + (x / n) * 62}% ${50 + (y / n) * 62}%, #ff3a30d8 0%, #ff3a3066 26%, #ff3a3000 58%)`;
  el.style.opacity = String(k);
}
// your plates under your ship on the screen: one bar a plate, the ones just lost white and falling away
function platesDraw() {
  const q = SF.came && !SF.snare && liveFoes().length && evaProj(SH.x, SH.y, SH.z);
  if (!q || SH.view !== "chase") return;
  const n = shipPlates(),
    left = platesLeft(),
    w = 7 * RS,
    gap = 2 * RS,
    x0 = Math.round(q[0] - (n * (w + gap) - gap) / 2),
    y0 = Math.round(Math.min(H - 12 * RS, q[1] + (3.4 * EC.fv) / q[2])),
    t = TIME - (SH.plateT || -9),
    col = left <= 2 ? shade(18, Math.sin(TIME * 12) > 0 ? 0 : 1, 0, 0) : shade(27, 0.2, 0, 0);
  for (let i = 0; i < n; i++) {
    const lost = i >= left,
      just = lost && i < left + (SH.plateN || 1) && t < 0.6;
    if (just && t > 0.3 && Math.sin(t * 60) > 0) continue;
    const c = just ? shade(12, 0, 0, 0) : lost ? shade(15, 1.8, 0, 0) : col,
      dy = just ? Math.round(t * t * 60 * RS) : 0;
    for (let x = 0; x < w; x++) for (let y = 0; y < (just ? 4 : 2) * RS; y++) px(x0 + i * (w + gap) + x, y0 + y + dy, c);
  }
}
SFX.shiphit = (nz, tone) => {
  const up = 1 + (SH.combo || 0) * 0.05;
  tone("square", 260 * up, 80, 0.07, 0.13);
  tone("triangle", 1500 * up, 900 * up, 0.05, 0.1);
  nz(0.07, 2600, 500, 0.35, "bandpass", 1.6);
};
SFX.breakhit = (nz, tone) => {
  tone("sine", 95, 26, 0.45, 0.9);
  tone("square", 420, 90, 0.12, 0.16);
  nz(0.3, 5200, 260, 0.7);
  nz(0.5, 1800, 200, 0.25, "bandpass", 1.2, 0.04);
};
SFX.hulled = (nz, tone) => {
  tone("sine", 80, 22, 0.6, 1);
  tone("sawtooth", 190, 48, 0.22, 0.2);
  nz(0.14, 6000, 700, 0.8);
  nz(0.7, 900, 110, 0.4, "lowpass", 0.8, 0.03);
  tone("square", 1900, 700, 0.09, 0.06);
};
on("built", () => ($("shipHurt").style.opacity = "0"));

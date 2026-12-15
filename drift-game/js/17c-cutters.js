// ===== flying: the cutters you fight =====
// ---- the cutters ----
// A fight is about locks, both ways. A cutter hunts: it turns to get you into its nose cone, and while you're there
// its lock on you builds (enemyLockTick). Unlocked, its bolts go wide; locked, they come in tight and a cutter that
// carries seekers lets one go. When your lock on it builds it tries to shake it: it breaks hard across your nose,
// goes cold (engines quiet, coasting: locks build slower), dodges sideways when you're close to a full lock and
// throws chaff once you have one. Past you it breaks off and comes round again. It also jinks out of rounds passing close
// shake: your lock at which it turns, dodges, throws chaff; strafe: how close it starts quick-boosting sideways, qb: how hard
const HUNT = { cruise: 34, run: 44, turn: 1.9, shake: [0.35, 0.7, 0.9], strafe: 90, qb: 20 };
function cutterTick(e, dt) {
  const me = [SH.x, SH.y, SH.z],
    to = [me[0] - e.x, me[1] - e.y, me[2] - e.z],
    d = Math.hypot(...to),
    tFly = d / SHIP.bolt,
    lead = norm3([to[0] + SH.vx * tFly * 0.8, to[1] + SH.vy * tFly * 0.8, to[2] + SH.vz * tFly * 0.8]),
    yourLock = SH.tgt === e ? SH.lock : 0;
  e.flash -= dt;
  e.modeT -= dt;
  e.jinkCd -= dt;
  e.coldT = (e.coldT || 0) - dt;
  // staggered (17i): it drifts, tumbling a little, no steering, no guns, its lock on you slipping
  if (e.stagT > 0) {
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.z += e.vz * dt;
    e.B = spunBasis(e.B, e.B.f, dt * 1.2);
    e.lockOn = Math.max(0, e.lockOn - dt);
    return;
  }
  // quick boosts: in close, it kicks sideways now and then across your line, so it's hard to keep in your sights
  e.qbT = (e.qbT ?? 1) - dt;
  if (e.mode === "attack" && d < HUNT.strafe && e.qbT <= 0) {
    e.qbT = 1.1 + Math.random() * 1.6 * (1.3 - e.skill);
    jink(e, to, HUNT.qb);
  }
  if (e.mode === "attack" && d < shipBreak(e))
    [e.mode, e.modeT, e.away] = [
      "break",
      1.6 + Math.random() * 0.8,
      norm3(cross3(to, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]).map((v, k) => v - to[k] / d)),
    ];
  else if ((e.mode === "break" || e.mode === "shake" || e.mode === "strafe") && (e.modeT <= 0 || d > 120)) e.mode = "attack";
  // shaking your lock: break across your nose (away from where you point), sometimes go cold
  if (yourLock > HUNT.shake[0] && e.mode === "attack" && Math.random() < dt * 1.2 * e.skill) {
    const across = norm3(cross3(SH.B.f, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
    // half the time it breaks away across your nose; the other half it strafes: keeps its guns on you and boosts sideways
    if (Math.random() < 0.5) [e.mode, e.modeT, e.away] = ["shake", 1 + Math.random() * 0.8, across];
    else [e.mode, e.modeT, e.side] = ["strafe", 1.2 + Math.random(), across];
    if (Math.random() < 0.5 * e.skill) e.coldT = 1.6;
  }
  if (e.mode === "strafe") e.jx = e.side.map(v => v * HUNT.qb);
  if (yourLock > HUNT.shake[1] && e.jinkCd <= 0 && Math.random() < dt * 2 * e.skill) {
    jink(e, SH.B.f, 22);
    if (SH.tgt === e) SH.lock = Math.max(0, SH.lock - SHIP.dodgeBreak);
  }
  if (yourLock >= HUNT.shake[2] && e.chaff > 0 && Math.random() < dt * 1.5 * e.skill) {
    dropChaff(e, false);
    if (SH.tgt === e) SH.lock = 0;
    toast("It threw chaff. Lock broken.", 0.9);
  }
  e.cold = e.coldT > 0;
  const want = steerClear(e, e.mode === "attack" ? shipWant(e, lead, me, d, to) : e.mode === "strafe" ? lead : e.away), // round rocks (17h)
    off = turnToward(e.B, want, HUNT.turn * (e.turnK || 1) * dt),
    fwd = e.vx * e.B.f[0] + e.vy * e.B.f[1] + e.vz * e.B.f[2],
    speed =
      (e.speedK || 1) *
      (e.cold ? fwd * 0.99 : e.mode === "attack" ? HUNT.cruise : e.mode === "strafe" ? HUNT.cruise * 0.5 : HUNT.run);
  // a jink out of your rounds, when a string of them comes close
  if (e.jinkCd <= 0) {
    for (const s of SLUGS) {
      if (!s.mine) continue;
      const rx = e.x - s.x,
        ry = e.y - s.y,
        rz = e.z - s.z,
        vx = s.vx - e.vx,
        vy = s.vy - e.vy,
        vz = s.vz - e.vz,
        vv = vx * vx + vy * vy + vz * vz,
        t = (rx * vx + ry * vy + rz * vz) / vv;
      if (t < 0 || t > 0.45) continue;
      if (Math.hypot(rx - vx * t, ry - vy * t, rz - vz * t) < 5) {
        if (Math.random() < e.skill * 0.8) jink(e, [vx, vy, vz], 18);
        else e.jinkCd = 0.6;
        break;
      }
    }
  }
  e.jx = e.jx.map(v => v * Math.max(0, 1 - dt * 2.5));
  e.vx += (e.B.f[0] * speed + e.jx[0] - e.vx) * Math.min(1, dt * 1.8);
  e.vy += (e.B.f[1] * speed + e.jx[1] - e.vy) * Math.min(1, dt * 1.8);
  e.vz += (e.B.f[2] * speed + e.jx[2] - e.vz) * Math.min(1, dt * 1.8);
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
  // your seeker coming: chaff, while it has some
  if (
    e.chaff > 0 &&
    SF.seekers.some(s => s.tgt === e && Math.hypot(s.x - e.x, s.y - e.y, s.z - e.z) < 45) &&
    Math.random() < dt * 3 * e.skill
  )
    dropChaff(e, false);
  // its lock on you, and its guns
  enemyLockTick(e, dt);
  gunsTick(e, dt, d, off); // its guns, by its type (17k)
  if (e.seekers > 0 && e.lockOn >= 1 && (e.seekT || 0) < TIME) {
    e.seekT = TIME + 7;
    e.seekers--;
    e.lockOn = 0.4;
    // one heavy seeker, or a salvo of light ones from a ship that carries them (its fight data's salvo)
    for (let k = 0; k < (e.salvo || 1); k++) {
      const s = newSeeker(toWorld([e.x, e.y, e.z], e.B, [0, (k - (e.salvo - 1) / 2) * 1.5, 0.8]), e, SH, false);
      if (e.salvo > 1) s.dmg = SHIP.salvoDmg;
      SF.seekers.push(s);
    }
    toast("<b>SEEKER INBOUND</b><br><small>" + (padOn() ? "X" : "C") + " drops chaff · turn hard</small>", 1.6);
    sfx("alert", 0.8);
  }
  // smoke from a hurt hull, fire from a dying one
  e.smokeT -= dt;
  if (e.hull < e.max * 0.5 && e.smokeT <= 0) {
    e.smokeT = e.hull < e.max * 0.25 ? 0.03 : 0.08;
    const k = e.hull < e.max * 0.25 ? sparkKind(19) : "vent"; // fire once it's dying, smoke before
    fxEmit(k, e.x - e.B.f[0] * 2, e.y - e.B.f[1] * 2, e.z - e.B.f[2] * 2, e.vx * 0.6, e.vy * 0.6, e.vz * 0.6, 1.2);
  }
}
// a hard kick sideways across a line (d), with a puff from its thrusters
function jink(e, d, k) {
  const side = norm3(cross3(d, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]));
  e.jx = side.map(v => v * k);
  e.jinkCd = 1.3 - e.skill * 0.5;
  fxBurst("coldgas", e.x, e.y, e.z, 5, 4, 0.4, { base: [e.vx, e.vy, e.vz], dir: side.map(v => -v), spread: 0.5 });
}
// a cutter's round's step: into your runner's boxes. A near miss cracks past
function slugHitsYou(s, d, step) {
  const dd = Math.hypot(SH.x - s.x, SH.y - s.y, SH.z - s.z);
  if (dd > step + 5) return false;
  const h = modelRay(SHIPS.runner, [SH.x, SH.y, SH.z], SH.B, [s.x, s.y, s.z], d, step, 0.2);
  if (h && SH.evT > 0) {
    // it went through you mid-dodge: a perfect dodge (once a dodge; 17i and 15e listen)
    if (!SH.perfect) emit("shipdodged", { at: [s.x, s.y, s.z] });
    SH.perfect = true;
    return false; // it flies on past you
  }
  if (h && TIME < (SH.mercyT || 0)) return false; // just hit: a moment where bolts pass through (SHIP.mercy)
  if (h) {
    shipHit(h.at, s.dmg || SHIP.hitDmg);
    SH.mercyT = TIME + SHIP.mercy;
    return true;
  }
  if (dd < 6 && !s.whiz) {
    s.whiz = 1;
    sfx("whiz", 0.4);
  }
  return false;
}
// a hit on your runner: a breach on the plates where it struck (or grows one close by), sparks, shake; at zero hull
// the runner breaks up
function shipHit(at, dmg, big) {
  dmg *= stagMul(SH); // (17i)
  stagHit(SH, dmg * STRAIN.build[1]);
  at = at || [(Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 0.6];
  const near = SHIP_ST.spots.find(s => Math.hypot(s.v[0] - at[0], s.v[1] - at[1], s.v[2] - at[2]) < 0.7);
  if (near) near.dmg += dmg;
  else SHIP_ST.spots.push({ v: at.map(n => +n.toFixed(2)), dmg });
  sparkAt(...toWorld([SH.x, SH.y, SH.z], SH.B, at), big ? 20 : 5, 19, 5, 0.5, [SH.vx, SH.vy, SH.vz]);
  SH.shake = Math.max(SH.shake || 0, big ? 0.6 : 0.2);
  hurtFlash();
  sfx(big ? "boom" : "impact", big ? 0.7 : 0.35);
  rumble(big ? 300 : 90, 0.6, 0.4);
  if (shipHull() <= 0 && !(SF.dead > 0)) shipLost();
}
// the runner breaks up round you: a big blast, the screen fades, and the deck starts over. The dock's crew tows the
// wreck back in, so you keep it, badly hurt
function shipLost() {
  SF.dead = 3;
  shipBoom(SH.x, SH.y, SH.z, [SH.vx, SH.vy, SH.vz], 1.5);
  breakUp({ ...SH, M: SHIPS.runner }, 1.2);
  toast("The runner comes apart round you.", 3);
}
// after the runner is lost: drift on in the dark, then the deck starts again
function flightDeadTick(dt) {
  SF.dead -= dt;
  updSlugs(dt);
  if (SF.dead > 0) return;
  SF.dead = 0;
  // towed in: what's left is a third of a hull, its breaches still there to fix
  const k = (SHIP.max * 0.66) / SHIP_ST.spots.reduce((n, s) => n + s.dmg, 0);
  for (const s of SHIP_ST.spots) s.dmg = Math.round(s.dmg * k);
  endFlight();
  resetRoom();
  toast("You wake on the deck. The crew towed your runner in, and you.", 4);
}
// breaches on your runner smoke and spark as you fly
function breachSmoke(dt) {
  for (const s of SHIP_ST.spots)
    if (Math.random() < dt * Math.min(8, s.dmg / 6)) {
      const p = toWorld([SH.x, SH.y, SH.z], SH.B, s.v);
      fxEmit(s.dmg > 20 ? sparkKind(19) : "vent", p[0], p[1], p[2], SH.vx * 0.9, SH.vy * 0.9, SH.vz * 0.9, 0.5, 0.6);
    }
}

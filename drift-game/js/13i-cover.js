// ===== digging you out of cover: what guards do when you've gone to ground =====
// You've gone to ground when every guard fighting you has lost sight of you for a second, but they know roughly where
// you are (seen in the last few seconds). Then a plan takes over how they move:
//  - In a team: a guard with a clear line to your spot pins you (fires bursts at your cover to keep your head down);
//    the one best placed flanks to a spot that can see behind your cover; a heavy or the nearest other waits, then
//    pushes in once the flanker is in place (or after a while); and one with a clear throw lobs a pulse charge to
//    flush you out.
//  - Alone: the guard holds the angle (stays put, gun on where you'll peek, quick to fire), throws a charge if you
//    wait it out, then works round to flank you itself.
// The plan ends when one of them sees you again (back to the normal fight), or after a while (they hunt for you).
// Pulse charges beep and glow red for 1.3 s before they go off, with a call ("Charge out!"), so you can run; walls
// stop the blast and crouching behind low cover halves it. They hurt guards too.
const PLAN = { flankSpeed: 1.9, lostT: 1, fresh: 8, maxT: 16, pushWait: 6, throwT: [2.5, 4], soloFlankT: 8, flankR: [2.5, 5.5] };
const CHARGE = { fuse: 1.3, r1: 1.3, r2: 2.4, dmg1: 50, dmg2: 17, foe: 60, per: 1, perHeavy: 2, gap: 7 };
const GROUND = { on: false, t0: 0, x: 0, y: 0, thrown: 0 };
const CHARGES = [];
// the guards fighting you right now
const fighters = () => ENEMIES.filter(e => !e.dead && (HOSTILE || e.aggro));
// once every half second: have you gone to ground? Start, keep or end the plan, and hand out the jobs
let PLAN_CLOCK = 0;
function planTick(dt) {
  if ((PLAN_CLOCK -= dt) > 0) return;
  PLAN_CLOCK = 0.5;
  const f = fighters();
  const lkT = Math.max(0, ...f.map(e => e.lkT || 0)),
    // once a plan is running it holds to your last known spot until someone sees you or it runs out of time
    hidden = f.length && f.every(e => e.lost >= PLAN.lostT) && (GROUND.on || TIME - lkT < PLAN.fresh);
  const k = f.find(e => e.lkT === lkT) || f[0];
  if (hidden && lkGuess(k)) return endPlan(f, true); // only a false trail (15f): they go and search, nothing to pin
  if (!hidden || (GROUND.on && TIME - GROUND.t0 > PLAN.maxT)) return endPlan(f, hidden);
  if (!GROUND.on) {
    Object.assign(GROUND, { on: true, t0: TIME, x: k.lk[0], y: k.lk[1], thrown: 0 });
    givePlanJobs(f);
  }
}
// the plan's over: you showed yourself (normal fight), or it ran out of time (go hunting)
function endPlan(f, hidden) {
  if (!GROUND.on) return;
  GROUND.on = false;
  for (const e of f) {
    if (!e.job) continue;
    e.job = null;
    if (hidden) {
      e.st = "chase";
      e.chaseTo = null;
      e.path = null;
    }
  }
}
// hand out the jobs: flank (best placed), pin (clear line to your spot), push (a heavy or the nearest of the rest);
// alone, hold the angle
function givePlanJobs(f) {
  const g = [GROUND.x, GROUND.y];
  for (const e of f) {
    e.job = null;
    e.jobT = TIME;
    e.flanked = false;
  }
  if (f.length === 1) {
    const e = f[0];
    e.job = "hold";
    e.tx = e.ty = null;
    bark(e, "I know you're there. Come on out.", 1);
    return;
  }
  if (rabblePlan(f)) return; // a rabble doesn't plan (13o)
  // the flanker: whoever has the best flank spot nearest to it (not a heavy if anyone else can)
  let best = null;
  for (const e of f) {
    const sp = flankSpot(e, g);
    if (!sp) continue;
    const sc = Math.hypot(sp[0] - e.x, sp[1] - e.y) + (e.heavy ? 6 : 0);
    if (!best || sc < best.sc) best = { e, sp, sc };
  }
  if (best) {
    best.e.job = "flank";
    [best.e.tx, best.e.ty] = best.sp;
    best.e.path = null;
    bark(best.e, "Moving round!", 1);
  }
  const rest = f.filter(e => !e.job);
  rest.sort(
    (a, b) => (b.heavy ? 1 : 0) - (a.heavy ? 1 : 0) || Math.hypot(a.x - g[0], a.y - g[1]) - Math.hypot(b.x - g[0], b.y - g[1]),
  );
  rest.forEach((e, i) => {
    e.job = i === 0 && (rest.length > 1 || !best) ? "push" : "pin";
    if (e.job === "pin") bark(e, "Pinning them! Keep their heads down!", 1);
    else bark(e, e.heavy ? "I'll go in. Cover me." : "Ready to push. Say when.", 1);
  });
}
// a spot from which e can see behind your cover: around your last known spot, open, reachable, with a line to a
// crouched body there, not too close, and well round from where e is now (round false: just the nearest such spot)
function flankSpot(e, g, round = true) {
  let best = null,
    bs = 1e9;
  const now = Math.atan2(e.y - g[1], e.x - g[0]);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2,
      r = PLAN.flankR[0] + Math.random() * (PLAN.flankR[1] - PLAN.flankR[0]),
      x = g[0] + Math.cos(a) * r,
      y = g[1] + Math.sin(a) * r;
    if (!navFree(x, y) || !los(x, y, g[0], g[1]) || coverBetween(x, y, g[0], g[1], 0.42)) continue;
    const turn = Math.abs(angDiff(now, a)); // how far round it has to go: 1.2–2 rad is a real flank
    let sc = Math.hypot(x - e.x, y - e.y) * 0.5 + (round ? Math.abs(turn - 1.6) * 3 : 0) + crowd(e, x, y);
    if (sc < bs) {
      bs = sc;
      best = [x, y];
    }
  }
  return best;
}
// one guard's part in the plan, every frame. True if the plan moved it (the normal fight moves are skipped)
function coverPlan(e, see, dt) {
  if (!GROUND.on || !e.job || see) return false;
  const g = [GROUND.x, GROUND.y],
    since = TIME - GROUND.t0;
  e.st = "fight";
  if (e.job === "flank") {
    // working round at a careful pace: you get a moment to see it coming
    if (steer(e, e.tx, e.ty, PLAN.flankSpeed, dt)) {
      turnTo(e, Math.atan2(g[1] - e.y, g[0] - e.x), AI.turnFight, dt);
      if (!e.flanked) {
        e.flanked = true;
        bark(e, "In position!", 1);
      }
    }
  } else if (e.job === "push") {
    brake(e, dt);
    turnTo(e, Math.atan2(g[1] - e.y, g[0] - e.x), AI.turnFight, dt);
    const flanker = ENEMIES.find(o => o.job === "flank" && !o.dead);
    if ((flanker && flanker.flanked) || since > PLAN.pushWait || !flanker) {
      bark(e, "Going in!", 1);
      e.job = null;
      e.st = "chase";
      e.lk = g.slice();
      e.chaseTo = null;
      e.path = null;
      return true;
    }
  } else if (e.job === "pin" && !los(e.x, e.y, g[0], g[1])) {
    // no line on your spot from here: move up to the nearest place that has one, then pin from there
    if (e.tx == null || !los(e.tx, e.ty, g[0], g[1])) [e.tx, e.ty] = flankSpot(e, g, false) || g;
    steer(e, e.tx, e.ty, PLAN.flankSpeed, dt);
  } else if (e.job === "pin" || e.job === "hold") {
    brake(e, dt);
    turnTo(e, Math.atan2(g[1] - e.y, g[0] - e.x), AI.turnFight, dt);
    if (e.job === "hold") {
      e.aimT = Math.min(TAC.settle, (e.aimT || 0) + dt * 3); // gun on the corner: its aim stays settled
      e.cd = Math.min(e.cd, 0.15);
      if (since > PLAN.soloFlankT) {
        const sp = flankSpot(e, g);
        if (sp) {
          e.job = "flank";
          [e.tx, e.ty] = sp;
          e.path = null;
          bark(e, "Fine. I'm coming round.", 1);
        }
      }
    }
  }
  // a charge to flush you out: once per plan step, from whoever has a clear throw
  const at = f => (f > 1 ? PLAN.throwT[0] : PLAN.throwT[1]);
  if (since > at(fighters().length) && TIME - GROUND.thrown > CHARGE.gap && canThrow(e, g)) throwCharge(e, g);
  return true;
}
// can e lob a charge to g: has one left, a clear arc (no wall), not too close or far
function canThrow(e, g) {
  const d = Math.hypot(g[0] - e.x, g[1] - e.y);
  return (e.charges ?? (e.heavy ? CHARGE.perHeavy : CHARGE.per)) > 0 && d > 2.5 && d < 9 && los(e.x, e.y, g[0], g[1]);
}
// throw a pulse charge at g: an arc that lands near the spot, then the fuse
function throwCharge(e, g) {
  e.charges = (e.charges ?? (e.heavy ? CHARGE.perHeavy : CHARGE.per)) - 1;
  GROUND.thrown = TIME;
  const tx = g[0] + (Math.random() - 0.5) * 0.8,
    ty = g[1] + (Math.random() - 0.5) * 0.8,
    d = Math.hypot(tx - e.x, ty - e.y);
  CHARGES.push({ sx: e.x, sy: e.y, tx, ty, x: e.x, y: e.y, z: 0.6, t: 0, T: 0.45 + d * 0.07, fuse: CHARGE.fuse, beep: 0, by: e });
  bark(e, "Charge out!", 1);
  sfx("throw");
}
// charges in flight and armed: they land, beep faster and faster, and go off
function chargeTick(dt) {
  for (let i = CHARGES.length - 1; i >= 0; i--) {
    const c = CHARGES[i];
    if (c.t < c.T) {
      c.t += dt;
      const k = Math.min(1, c.t / c.T);
      c.x = c.sx + (c.tx - c.sx) * k;
      c.y = c.sy + (c.ty - c.sy) * k;
      c.z = 0.6 * (1 - k) + Math.sin(k * Math.PI) * 0.45 + 0.03;
      if (k >= 1) sfx("clatter", 0.8);
      continue;
    }
    c.fuse -= dt;
    c.beep -= dt;
    if (c.beep <= 0) {
      c.beep = 0.08 + c.fuse * 0.2;
      snd("tell");
    }
    if (c.fuse <= 0) {
      CHARGES.splice(i, 1);
      blast(c);
    }
  }
}
// the blast: hurts you (less behind low cover if you're down, not at all behind a wall) and any guard close by
function blast(c) {
  const d = Math.hypot(P.x - c.x, P.y - c.y);
  burst(c.x, c.y, 0.1, 30, [12, 4, 3, 2]);
  DLIGHTS.push({ k: "flash", x: c.x, y: c.y, r: 4, i: 2.2, lv: 1, c: [255, 160, 90] });
  snd("boom");
  sfx("impact", 1);
  P.shake = Math.max(P.shake, clamp(0.45 - d * 0.06, 0.08, 0.45));
  rumble(300, 1, 0.6);
  if (d < CHARGE.r2 && los(c.x, c.y, P.x, P.y)) {
    let dmg = d < CHARGE.r1 ? CHARGE.dmg1 : CHARGE.dmg2;
    if (P.cr > 0.5 && coverBetween(c.x, c.y, P.x, P.y, 0.42)) dmg = Math.floor(dmg / 2);
    if (dmg > 0) {
      const down = hurtYou(dmg, "blast");
      P.hd = Math.atan2(c.y - P.y, c.x - P.x);
      P.hdT = 0.8;
      P.vx += ((P.x - c.x) / (d || 1)) * 3; // knocked back
      P.vy += ((P.y - c.y) / (d || 1)) * 3;
      if (down) playerDown();
    }
  }
  lightsOut(c.x, c.y, CHARGE.r1); // lights close by go dark (13d)
  blastProps(c.x, c.y, CHARGE.r2, 40, c.by); // cover nearby splinters (a second charge breaks it), pillars take a beating (13p)
  for (const e of ENEMIES) {
    const de = Math.hypot(e.x - c.x, e.y - c.y);
    if (!e.dead && de < CHARGE.r1 && los(c.x, c.y, e.x, e.y))
      hurtFoe(e, CHARGE.foe, (e.x - c.x) / (de || 1), (e.y - c.y) / (de || 1), 3, 0.6);
  }
}
// charges in the air and on the deck (13t drawThing); the glow (red, pulsing faster as the fuse runs down) is below
function drawCharges() {
  for (const c of CHARGES) {
    const armed = c.t >= c.T;
    drawThing(
      c,
      "charge",
      c.x,
      c.y,
      c.z,
      armed ? c.z - 0.03 : 0,
      !armed,
      armed && Math.sin(TIME * (8 + (1.3 - c.fuse) * 20)) > 0,
    );
  }
}
// a landed charge's red blink as a light, faster as the fuse burns down
function chargeGlows(out) {
  for (const c of CHARGES)
    if (c.t >= c.T && Math.sin(TIME * (8 + (1.3 - c.fuse) * 20)) > 0)
      out.push({ x: c.x, y: c.y, z: 0.05, r: 1.4, i: 1.1, c: [255, 40, 30], cone: false });
}

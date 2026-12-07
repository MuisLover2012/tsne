// ===== walking (raycaster) =====
function solid(x, y) {
  if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
  const t = MAP[y | 0][x | 0];
  if (t === ".") return !!(CUR && CUR.nowalk && CUR.nowalk[(y | 0) * MW + (x | 0)]);
  if (t === "D") return DOORS[(y | 0) * MW + (x | 0)].open < 0.85;
  return true;
}
function blocked(x, y, r) {
  return solid(x - r, y - r) || solid(x + r, y - r) || solid(x - r, y + r) || solid(x + r, y + r) || propAt(x, y, r);
}
function los(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.1);
  for (let i = 1; i < n; i++) {
    const t = i / n;
    if (solid(ax + (bx - ax) * t, ay + (by - ay) * t)) return false;
  }
  return true;
}
function goWalk(x, y, a) {
  MODE = "walk";
  DCT = 0;
  DT = 0;
  TALKN = null;
  WPARTS = [];
  P = {
    x,
    y,
    a,
    ta: a,
    pitch: 0,
    bob: 0,
    fire: 0,
    cd: 0,
    vx: 0,
    vy: 0,
    step: 0,
    kick: 0,
    gun: S.armed ? 1 : 0,
    sway: 0,
    cr: 0,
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
    dodgeCd: 0,
    dodgeT: 0,
    noRun: 0,
    sp: 0.004,
    ck: false,
  };
  S.hp = Math.max(S.hp, 1);
  setPrompt(null);
}
function goHostile(msg) {
  if (HOSTILE) return;
  HOSTILE = true;
  for (const e of ENEMIES) e.alT = TIME;
  S.f.truce = 0;
  for (const e of ENEMIES) {
    e.st = "fight";
    e.t = 2 + Math.random() * 2;
    e.t2 = 0;
    e.cd = 0.8 + Math.random() * 1.2;
    e.saw = true;
  }
  toast(msg || "The Unvoted open fire!", 2);
}
function toggleGun() {
  S.armed = !S.armed;
  snd(S.armed ? "draw" : "holster");
}
// ===== combat =====
function drawEnemy(e) {
  const fa = e.fa ?? Math.PI / 2,
    F = [Math.cos(fa), Math.sin(fa)];
  // dying: topple away from the shot, accelerating like a fall, and stay lying on the floor
  if (e.dead) {
    const k = Math.min(1, (e.dieT ?? 1) / 0.45),
      th = (k * k * Math.PI) / 2,
      dx = e.ddx ?? -F[0],
      dy = e.ddy ?? -F[1],
      dl = Math.hypot(dx, dy) || 1;
    return drawVox(EV.idle, e.x, e.y, fa, false, Math.sin(th) * 0.09, [(dx / dl) * th, (dy / dl) * th]);
  }
  const war = HOSTILE || e.aggro,
    aim = war && e.st === "fight" && e.lost < 1,
    cr = war && e.st === "cover" && !e.mv;
  e.crk = (e.crk || 0) + ((cr ? 1 : 0) - (e.crk || 0)) * Math.min(1, FDT * 7);
  e.crouch = e.crk > 0.5; // sink and rise over a few frames
  const bp = bodyPose(EV, e.ph, e.mv, aim, e.crk);
  let lx = (e.vx || 0) * 0.04,
    ly = (e.vy || 0) * 0.04; // lean into the run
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
  return drawVox(bp.m, e.x, e.y, fa, e.flash > 0 || (e.holo && Math.sin(TIME * 23 + e.x * 9) > 0.75), bp.oz, [lx, ly]);
}
function coverBetween(ax, ay, bx, by, h) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.08);
  for (let i = 1; i < n; i++) {
    const t = i / n,
      x = ax + (bx - ax) * t,
      y = ay + (by - ay) * t;
    for (const p of PROPS) if (p.h > h && Math.abs(x - p.x) < p.hx && Math.abs(y - p.y) < p.hy) return true;
  }
  return false;
}
function propHit(x, y, z) {
  for (const p of PROPS) if (z < p.h && Math.abs(x - p.x) < p.hx && Math.abs(y - p.y) < p.hy) return true;
  return false;
}
function walkable(ax, ay, bx, by) {
  const d = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(d / 0.15);
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    if (blocked(ax + (bx - ax) * t, ay + (by - ay) * t, 0.2)) return false;
  }
  return true;
}
// enemies pick spots: in the open with a line on you to fight, or out of sight to recover. Flankers prefer your side.
function pickSpot(e, wantLos) {
  let best = null,
    bs = 1e9;
  for (let i = 0; i < 16; i++) {
    const a = Math.random() * 6.283,
      r = 0.6 + Math.random() * 2.4,
      x = e.x + Math.cos(a) * r,
      y = e.y + Math.sin(a) * r;
    if (Math.hypot(x - e.hx, y - e.hy) > 4.5 || blocked(x, y, 0.25) || !walkable(e.x, e.y, x, y)) continue;
    const d = Math.hypot(P.x - x, P.y - y),
      vis = los(x, y, P.x, P.y) && !coverBetween(x, y, P.x, P.y, 0.6);
    let sc = wantLos ? (vis ? 0 : 6) + Math.abs(d - 4) * 0.6 : (vis ? 6 : 0) + r * 0.3 + (d < 2.5 ? 3 : 0);
    if (wantLos && e.flank) {
      const ang = Math.atan2(y - P.y, x - P.x),
        df = Math.abs(((((ang - P.a) % 6.283) + 9.425) % 6.283) - 3.1416);
      sc -= Math.min(df, 1.6) * 1.2;
    }
    sc += Math.random() * 0.5;
    if (sc < bs) {
      bs = sc;
      best = [x, y];
    }
  }
  if (best) {
    e.tx = best[0];
    e.ty = best[1];
  } else {
    e.tx = e.x;
    e.ty = e.y;
  }
  e.stuck = 0;
}
function moveTo(e, tx, ty, sp, dt) {
  const dx = tx - e.x,
    dy = ty - e.y,
    d = Math.hypot(dx, dy);
  e.mv = false;
  e.vx = e.vy = 0;
  if (d < 0.1) return true;
  const s = Math.min(d, sp * dt),
    nx = e.x + (dx / d) * s,
    ny = e.y + (dy / d) * s;
  let m = false;
  if (!blocked(nx, e.y, 0.22) && Math.hypot(nx - P.x, e.y - P.y) > 0.45) {
    e.x = nx;
    m = true;
  }
  if (!blocked(e.x, ny, 0.22) && Math.hypot(e.x - P.x, ny - P.y) > 0.45) {
    e.y = ny;
    m = true;
  }
  if (m) {
    e.mv = true;
    e.ph += s * 2.4;
    e.vx = (dx / d) * sp;
    e.vy = (dy / d) * sp;
  } else e.stuck += dt;
  return false;
}
function fireBolt(e, d, CH) {
  e.rk = 0.12;
  {
    const c = Math.cos(e.fa),
      sn = Math.sin(e.fa),
      gx = e.x + c * 0.27 - sn * 0.03,
      gy = e.y + sn * 0.27 + c * 0.03;
    WPARTS.push(
      { x: gx, y: gy, z: 0.53, vx: 0, vy: 0, vz: 0, g: 0, life: 0.06, c: 12, sz: 3 },
      { x: gx + c * 0.04, y: gy + sn * 0.04, z: 0.53, vx: 0, vy: 0, vz: 0, g: 0, life: 0.04, c: 4, sz: 4 },
    );
  }
  const sp = (Math.random() - 0.5) * (0.06 + d * 0.012 + Math.min(0.18, P.spd * 0.05) + (P.dodgeT > 0 || P.slide > 0 ? 0.15 : 0)),
    an = Math.atan2(P.y - e.y, P.x - e.x) + sp,
    v = 9,
    tz = CH - 0.15,
    z0 = 0.55;
  BOLTS.push({
    x: e.x + Math.cos(an) * 0.25,
    y: e.y + Math.sin(an) * 0.25,
    z: z0,
    vx: Math.cos(an) * v,
    vy: Math.sin(an) * v,
    vz: (tz - z0) / (Math.max(0.5, d) / v),
    sx: e.x,
    sy: e.y,
  });
  sfx("egun", clamp(1.25 - d / 12, 0.25, 1));
}
// stealth: on some decks the enemy doesn't know you're there yet. Each one keeps watch in a cone, patrols or looks around,
// and its detection meter (e.sus) fills when it sees you (faster when you're close, standing, running or in light), hears
// you running, or finds a body. How fast it fills depends on your stealth stat. A full meter means that one guard has seen
// you: it fights you and calls it in (e.callT). Drop it before the call goes through and the rest of the deck never knows.
// Gunfire draws those who hear it. From behind, Q takes one down silently.
// how good you are at going unseen, 1 to 10: your upbringing, the SHADOW skills and quiet implants
function stealthStat() {
  const s =
    2 +
    (HOMES[S.origin].stl || 0) +
    (has("h1") ? 1 : 0) +
    (has("h2") ? 1 : 0) +
    (has("h3") ? 2 : 0) +
    (has("h4") ? 2 : 0) +
    (cyOn("dampers") ? 1 : 0);
  return clamp(s, 1, 10);
}
// one guard has seen you for certain: it opens fire and radios the rest unless you stop it first
function spotted(e) {
  if (e.dead || e.aggro || HOSTILE) return;
  e.aggro = true;
  e.sus = 1;
  e.callT = 2.6 + Math.random() * 0.8;
  e.alT = TIME;
  e.inv = null;
  e.st = "fight";
  e.t = 2 + Math.random() * 2;
  e.t2 = 0;
  e.cd = 0.9 + Math.random() * 0.6;
  e.saw = true;
  sfx("alert");
  toast("Spotted! Drop him before he calls it in.", 2);
}
// gunfire in a fight nobody else has joined yet: those close by come running, those further off come to look
function fightNoise(x, y) {
  for (const o of ENEMIES) {
    if (o.dead || o.aggro) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d > 9) continue;
    if (d < 4.5 && los(o.x, o.y, x, y)) spotted(o);
    else if (!o.inv || (o.sus || 0) < 0.7) {
      o.sus = Math.max(o.sus || 0, 0.7);
      o.inv = [x, y];
      o.invT = 4;
    }
  }
}
function stealthTick(e, d, dt, CH) {
  if (e.fa0 == null) {
    e.fa0 = e.fa ?? 0;
    e.sus = e.sus || 0;
    e.pi = 0;
    e.pw = 1 + Math.random() * 3;
    e.sd = Math.random() * 9;
  }
  if (e.inv) {
    const arr = moveTo(e, e.inv[0], e.inv[1], 1.15, dt);
    if (!arr) e.fa = Math.atan2(e.inv[1] - e.y, e.inv[0] - e.x);
    else {
      e.invT -= dt;
      e.fa += Math.sin(TIME * 1.7 + e.sd) * dt * 1.4;
      if (e.invT <= 0) e.inv = null;
    }
  } else if (e.pat) {
    const t = e.pat[e.pi],
      arr = moveTo(e, t[0], t[1], 0.85, dt);
    if (arr) {
      e.pw -= dt;
      e.fa += Math.sin(TIME * 0.8 + e.sd) * dt * 0.6;
      if (e.pw <= 0) {
        e.pi = (e.pi + 1) % e.pat.length;
        e.pw = 2 + Math.random() * 3;
      }
    } else e.fa = Math.atan2(t[1] - e.y, t[0] - e.x);
  } else {
    e.mv = false;
    e.vx = e.vy = 0;
    e.fa = e.fa0 + Math.sin(TIME * 0.32 + e.sd) * 0.85;
  }
  const lit = clamp(lmAt(P.x, P.y) * 1.5 + 0.3, 0, 1),
    st = stealthStat(),
    rng = (P.cr > 0.5 ? 4.2 : 7.5) * (0.55 + 0.45 * lit) * (1.12 - st * 0.035);
  let da = Math.atan2(P.y - e.y, P.x - e.x) - e.fa;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  const see =
    d < rng && Math.abs(da) < 1.0 && !cyHidden(e, d) && los(e.x, e.y, P.x, P.y) && !coverBetween(e.x, e.y, P.x, P.y, CH + 0.02);
  let gain = see ? (1.7 * (1 - d / rng) + 0.45) * (P.run ? 1.7 : 1) * (P.cr > 0.5 ? 0.7 : 1) * (1.3 - st * 0.08) : 0;
  if (d < 1.1 && P.cr < 0.5 && Math.abs(da) < 1.6) gain = Math.max(gain, 2.2);
  if (P.run && P.spd > 2 && d < (has("h1") ? 2.6 : 4.8) && !cyOn("dampers") && los(e.x, e.y, P.x, P.y)) {
    gain = Math.max(gain, 0.7);
    if (!e.inv && e.sus > 0.15) {
      e.inv = [P.x, P.y];
      e.invT = 3;
    }
  }
  for (const o of ENEMIES)
    if (o.dead && !o.found && Math.hypot(o.x - e.x, o.y - e.y) < 6) {
      let db = Math.atan2(o.y - e.y, o.x - e.x) - e.fa;
      db = Math.atan2(Math.sin(db), Math.cos(db));
      if (Math.abs(db) < 1 && los(e.x, e.y, o.x, o.y)) {
        o.found = 1;
        e.sus = Math.max(e.sus, 0.7);
        e.inv = [o.x, o.y];
        e.invT = 4;
        sfx("sus");
      }
    }
  if (gain > 0) {
    const was = e.sus;
    e.sus += gain * dt;
    if (was < 0.3 && e.sus >= 0.3) {
      sfx("sus");
    }
    if (e.sus > 0.45 && !e.inv) {
      e.inv = [P.x, P.y];
      e.invT = 2.5;
    }
  } else e.sus = Math.max(0, e.sus - dt * 0.12);
  if (e.sus >= 1) spotted(e);
}
function stealthAlert(msg) {
  if (HOSTILE) return;
  for (const o of ENEMIES) {
    o.sus = 1;
    o.aggro = true;
  }
  sfx("alert");
  goHostile(msg);
}
function stealthNoise(x, y, r) {
  if (!CUR.stealth || HOSTILE) return;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    if (d > r) continue;
    if (e.aggro) continue;
    if (los(e.x, e.y, x, y)) {
      spotted(e);
      continue;
    }
    e.sus = Math.max(e.sus || 0, d < r * 0.55 ? 0.9 : 0.6);
    e.inv = [x, y];
    e.invT = 4;
  }
}
function takedownTarget() {
  if (!CUR.stealth || HOSTILE) return null;
  for (const e of ENEMIES) {
    if (e.dead || e.aggro) continue;
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d > 1.3) continue;
    let da = Math.atan2(P.y - e.y, P.x - e.x) - (e.fa ?? 0);
    da = Math.atan2(Math.sin(da), Math.cos(da));
    const fx = e.x - P.x,
      fy = e.y - P.y;
    if ((fx * Math.cos(P.a) + fy * Math.sin(P.a)) / d < 0.5) continue;
    if (Math.abs(da) > 1.7 || ((e.sus || 0) < 0.25 && Math.abs(da) > 1.1)) return e;
  }
  return null;
}
function takedown(e, loud) {
  const dx = e.x - P.x,
    dy = e.y - P.y,
    l = Math.hypot(dx, dy) || 1;
  e.dead = true;
  e.hp = 0;
  e.dieT = 0;
  e.ddx = dx / l;
  e.ddy = dy / l;
  e.kvx = (dx / l) * 1.2;
  e.kvy = (dy / l) * 1.2;
  sfx("takedown");
  P.shake = 0.2;
  rumble(250, 0.9, 0.5);
  burst(e.x, e.y, 0.5, 6, [2, 1]);
  LOOT.push({ x: e.x + (dx / l) * 0.4, y: e.y + (dy / l) * 0.4, n: 6 });
  if (Math.random() < 0.5) LOOT.push({ x: e.x, y: e.y + 0.3, med: 1 });
  for (const o of ENEMIES)
    if (!o.dead && !(has("h4") && !loud) && Math.hypot(o.x - e.x, o.y - e.y) < 2.6 && los(o.x, o.y, e.x, e.y)) {
      o.sus = Math.max(o.sus || 0, 0.75);
      o.inv = [e.x, e.y];
      o.invT = 3;
    }
  toast(loud ? "Takedown." : "Silent takedown.", 1.2);
}
// melee: a strike with the gun butt or a fist. Close in on someone who hasn't seen you, or who is hurt badly enough
// for your level, and the strike becomes a takedown that ends the fight
const finishHP = () => 34 + Math.min(8, spTotal()) * 5 + (cyOn("piston") ? 20 : 0);
function unaware(e) {
  if (HOSTILE || e.aggro || !CUR.stealth) return false;
  let da = Math.atan2(P.y - e.y, P.x - e.x) - (e.fa ?? 0);
  da = Math.atan2(Math.sin(da), Math.cos(da));
  return Math.abs(da) > 1.7 || ((e.sus || 0) < 0.25 && Math.abs(da) > 1.1);
}
const canFinish = e => unaware(e) || e.hp <= finishHP() || (e.stag || 0) > 0.6;
function meleeTarget(r) {
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  let best = null,
    bd = r || 1.6;
  for (const e of ENEMIES) {
    if (e.dead || (e.holo && !SIM)) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * c + dy * s) / d > 0.45) {
      bd = d;
      best = e;
    }
  }
  return best;
}
function melee() {
  if (MODE !== "walk" || !P || (P.melCd || 0) > 0 || P.heal > 0) return;
  P.melCd = 0.55;
  P.mel = 0.32;
  P.kick = -4;
  CYA.cloak = 0;
  const e = meleeTarget(),
    c = Math.cos(P.a),
    s = Math.sin(P.a);
  if (!e) {
    sfx("dash");
    const n = NPCS.find(n => Math.hypot(n.x - P.x, n.y - P.y) < 1.4 && (n.x - P.x) * c + (n.y - P.y) * s > 0);
    if (n) {
      toast(n.name.split(",")[0] + ': "Hey! Hands off!"', 2);
      addRep("commons", -1);
    }
    return;
  }
  const d = Math.hypot(e.x - P.x, e.y - P.y);
  if (d > 0.75) {
    P.vx += c * 4;
    P.vy += s * 4;
  } // lunge the last step
  if (canFinish(e)) {
    const quiet = unaware(e);
    takedown(e, !quiet);
    return;
  }
  rumble(140, 0.8, 0.3);
  P.shake = Math.max(P.shake, 0.12);
  burst(e.x - c * 0.15, e.y - s * 0.15, 0.6, 8, [12, 13, 2]);
  sfx("impact");
  if (!HOSTILE && CUR.stealth) spotted(e);
  cyHurt(e, cyOn("piston") ? 45 : 28, c, s, 4, 0.75);
}
// '?' and '!' over the heads of those who are wary of you
const GLY = { "?": ["111", "001", "011", "000", "010"], "!": ["1", "1", "1", "0", "1"], x: ["01110", "10101", "11111", "01010"] };
function finishIcons() {
  if (MODE !== "walk" || !P) return;
  let shown = false;
  for (const e of ENEMIES) {
    if (e.dead || !e.rect || (e.holo && !SIM)) continue;
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d > 2.4 || !canFinish(e) || unaware(e)) continue;
    const g = GLY.x,
      sc = 2,
      x0 = (e.rect.scx - (g[0].length * sc) / 2) | 0,
      y0 = (e.rect.top - g.length * sc - 4) | 0,
      c = ((TIME * 6) | 0) % 2 ? 2 : 12;
    for (let y = 0; y < g.length; y++)
      for (let x = 0; x < g[0].length; x++)
        if (g[y][x] === "1") for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, c);
    if (!shown && d < 1.7) {
      shown = true;
      $("fin").style.display = "block";
      $("fin").textContent = (padOn() ? "Y" : "Q") + " · TAKEDOWN";
    }
  }
  if (!shown) $("fin").style.display = "none";
}
function stealthIcons() {
  finishIcons();
  if (!CUR || !CUR.stealth || MODE !== "walk") return;
  for (const e of ENEMIES) {
    if (e.dead || !e.rect) continue;
    // the detection meter over each guard's head: fills yellow, then red, as he makes you out; while one who has seen
    // you is calling it in, a red bar runs down to the moment the call goes through
    const s = e.sus || 0,
      mx = e.rect.scx | 0,
      my = (e.rect.top - 3) | 0;
    if (!HOSTILE && (e.aggro || s > 0.02)) {
      const k = e.aggro ? clamp(e.callT / 3.2, 0, 1) : s,
        w = 15,
        n = Math.round(k * w),
        c = e.aggro ? (((TIME * 8) | 0) % 2 ? 2 : 12) : s > 0.6 ? 2 : 4;
      for (let x = -1; x <= w; x++) for (let y = -1; y <= 2; y++) px(mx - (w >> 1) + x, my + y, 0);
      for (let x = 0; x < w; x++) for (let y = 0; y < 2; y++) px(mx - (w >> 1) + x, my + y, x < n ? c : 15);
    }
    const k = HOSTILE || e.aggro ? "!" : s > 0.3 ? "?" : null;
    if (!k || (HOSTILE && TIME - (e.alT ?? (e.alT = TIME)) > 2.5)) continue;
    const g = GLY[k],
      c = HOSTILE || e.aggro || s > 0.7 ? 2 : 4,
      sc = 2,
      x0 = (e.rect.scx - (g[0].length * sc) / 2) | 0,
      y0 = (e.rect.top - g.length * sc - 8) | 0;
    for (let y = -1; y <= g.length; y++)
      for (let x = -1; x <= g[0].length; x++) {
        const on = g[y] && g[y][x] === "1";
        if (on) for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, c);
        else {
          let nb = false;
          for (const [u, v] of [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ])
            if (g[y + v] && g[y + v][x + u] === "1") nb = true;
          if (nb) for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, 0);
        }
      }
  }
}
function stealthHud() {
  const el = $("stealth");
  if (MODE === "fly" || MODE === "eva") return;
  const on = MODE === "walk" && CUR && CUR.stealth && ENEMIES.some(e => !e.dead);
  if (!on) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";
  const ob = $("obj");
  el.style.top = (ob.textContent ? ob.offsetTop + ob.offsetHeight + 6 : 40) + "px";
  const live = ENEMIES.filter(e => !e.dead),
    caller = live.find(e => e.aggro),
    m = HOSTILE ? 1 : Math.max(0, ...live.map(e => e.sus || 0));
  const [t, c] = HOSTILE
    ? ["ALARM · THE DECK KNOWS YOU'RE HERE", "#ef7d57"]
    : caller
      ? ["SEEN · CALLING IT IN · " + Math.max(0, Math.ceil(caller.callT)) + " S", "#ef7d57"]
      : m > 0.6
        ? ["ALMOST SEEN", "#ef7d57"]
        : m > 0.3
          ? ["SUSPICIOUS", "#ffcd75"]
          : m > 0.03
            ? ["SOMETHING NOTICED YOU", "#ffcd75"]
            : [P.cr > 0.5 ? "HIDDEN · CROUCHING" : "HIDDEN", "#a7f070"];
  el.style.color = c;
  el.innerHTML =
    '<span class="eye">' +
    (m > 0.6 || caller || HOSTILE ? "◉" : m > 0.03 ? "◎" : "○") +
    "</span> " +
    t +
    '<i><b style="width:' +
    Math.round(m * 100) +
    "%;background:" +
    c +
    '"></b></i><small>STEALTH ' +
    stealthStat() +
    "</small>";
}
function updEnemies(dt) {
  let alive = 0;
  const CH = EYE - 0.2 * P.cr;
  for (const e of ENEMIES) {
    if (e.kvx || e.kvy) {
      const nx = e.x + e.kvx * dt,
        ny = e.y + e.kvy * dt;
      if (!blocked(nx, e.y, 0.22)) e.x = nx;
      if (!blocked(e.x, ny, 0.22)) e.y = ny;
      const k = Math.max(0, 1 - dt * (e.dead ? 5 : 8));
      e.kvx *= k;
      e.kvy *= k;
      if (Math.abs(e.kvx) + Math.abs(e.kvy) < 0.02) e.kvx = e.kvy = 0;
    }
    if (e.dead) {
      e.dieT = (e.dieT ?? 1) + dt;
      continue;
    }
    alive++;
    e.flash -= dt;
    e.fl -= dt;
    e.rk -= dt;
    const d = Math.hypot(P.x - e.x, P.y - e.y),
      see = d < 11 && !cyHidden(e, d) && los(e.x, e.y, P.x, P.y) && !coverBetween(e.x, e.y, P.x, P.y, CH + 0.02);
    if (!HOSTILE && CUR.stealth && !e.aggro) {
      stealthTick(e, d, dt, CH);
      continue;
    }
    if (!HOSTILE && !e.aggro) {
      if (see && d < 4.5) e.fa = Math.atan2(P.y - e.y, P.x - e.x);
      if (!S.f.truce && see && d < (S.armed ? 4.5 : 3.2)) {
        warnT += dt * (S.armed ? 2 : 1) * (cyOn("dampers") ? 0.5 : 1);
        if (!warned) {
          warned = true;
          toast('Unvoted: "That\'s far enough, Spire-dweller. Talk, or turn around."', 3.5);
        }
        if (warnT > 4) goHostile();
      }
      continue;
    }
    e.stag -= dt;
    if (e.stag > 0) {
      e.mv = false;
      e.vx = e.vy = 0;
      continue;
    }
    e.t -= dt;
    e.t2 -= dt;
    e.lost = see ? 0 : (e.lost || 0) + dt;
    // a lone guard who has seen you: the call goes through unless you drop him first; lose him for long enough and he
    // goes back to hunting for you instead
    if (!HOSTILE && e.aggro) {
      e.callT -= dt;
      if (e.callT <= 0) {
        stealthAlert("He got the call out. The whole deck is coming!");
        continue;
      }
      if (e.lost > 7) {
        e.aggro = false;
        e.sus = 0.8;
        e.inv = [P.x, P.y];
        e.invT = 5;
        continue;
      }
    }
    if (e.st === "fight") {
      if (e.t <= 0) {
        e.st = "cover";
        e.t = 1 + Math.random() * 1.2;
        pickSpot(e, false);
      } else if (e.t2 <= 0 || e.lost > 1.2) {
        e.t2 = 1.3 + Math.random() * 1.2;
        e.lost = 0;
        pickSpot(e, true);
      }
    } else if (e.t <= 0) {
      e.st = "fight";
      e.t = 2.6 + Math.random() * 2;
      e.t2 = 1.5;
      pickSpot(e, true);
    }
    const arrived = moveTo(e, e.tx, e.ty, e.st === "cover" ? 2.3 : 1.6, dt);
    if (e.stuck > 0.8) pickSpot(e, e.st === "fight");
    if (see) e.fa = Math.atan2(P.y - e.y, P.x - e.x);
    else if (!arrived) e.fa = Math.atan2(e.ty - e.y, e.tx - e.x);
    // they need a moment to react when they spot you, and only two may shoot at once (so moving and flanking pays off)
    if (see && !e.saw) e.cd = Math.max(e.cd, 0.55 + Math.random() * 0.5 + (cyOn("dampers") ? 0.6 : 0));
    e.saw = see;
    if (e.st === "fight" && see) {
      e.cd -= dt;
      if (e.cd <= 0) {
        if (e.burst <= 0) {
          let firing = 0;
          for (const o of ENEMIES) if (!o.dead && o.burst > 0) firing++;
          if (firing >= 2) {
            e.cd = 0.3;
            continue;
          }
          e.burst = 2 + (Math.random() < 0.4 ? 1 : 0);
        }
        fireBolt(e, d, CH);
        if (!HOSTILE) fightNoise(e.x, e.y);
        e.burst--;
        e.cd = e.burst > 0 ? 0.2 : 1.6 + Math.random() * 1.1;
      }
    }
  }
  for (let i = BOLTS.length - 1; i >= 0; i--) {
    const b = BOLTS[i];
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.z += b.vz * dt;
    if (solid(b.x, b.y) || b.z < 0 || b.z > 1 || propHit(b.x, b.y, b.z)) {
      burst(b.x - b.vx * 0.01, b.y - b.vy * 0.01, b.z, 7, [3, 4, 12]);
      const dp = Math.hypot(b.x - P.x, b.y - P.y);
      if (dp < 3.5) sfx("impact", 1 - dp / 4);
      BOLTS.splice(i, 1);
      continue;
    }
    const dd = Math.hypot(b.x - P.x, b.y - P.y);
    if (dd < 0.27 && Math.abs(b.z - (CH - 0.2)) < 0.38) {
      BOLTS.splice(i, 1);
      if (cyBolt()) continue;
      S.hp--;
      hurtFlash();
      snd("hurt");
      P.shake = 0.18;
      rumble(220, 0.8, 0.4);
      P.hd = Math.atan2(b.sy - P.y, b.sx - P.x);
      P.hdT = 0.8;
      if (S.hp <= 0) return playerDown();
      continue;
    }
    if (dd < 0.8 && !b.wz) {
      b.wz = 1;
      sfx("whiz", 0.7);
    }
  }
  return false;
}
function burst(x, y, z, n, cols) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283,
      v = 0.5 + Math.random() * 1.6;
    WPARTS.push({
      x,
      y,
      z,
      vx: Math.cos(a) * v,
      vy: Math.sin(a) * v,
      vz: Math.random() * 1.8,
      g: 5,
      life: 0.18 + Math.random() * 0.3,
      c: cols[i % cols.length],
    });
  }
  if (WPARTS.length > 220) WPARTS.splice(0, WPARTS.length - 220);
}
function updParts(dt) {
  for (let i = WPARTS.length - 1; i >= 0; i--) {
    const p = WPARTS[i];
    p.vz -= p.g * dt;
    const ox = p.x,
      oy = p.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    if (solid(p.x, p.y)) {
      p.x = ox;
      p.y = oy;
      p.vx *= -0.3;
      p.vy *= -0.3;
    }
    if (p.z < 0) {
      p.z = 0;
      if (p.cas && !p.b) {
        p.b = 1;
        sfx("tink", 0.5);
      }
      p.vz = -p.vz * 0.35;
      p.vx *= 0.5;
      p.vy *= 0.5;
    }
    p.life -= dt;
    if (p.life <= 0) WPARTS.splice(i, 1);
  }
}
function rayWall(x, y, dx, dy) {
  for (let t = 0.05; t < 14; t += 0.02) if (solid(x + dx * t, y + dy * t)) return t;
  return 14;
}
function startHeal() {
  if (MODE !== "walk" || P.heal > 0) return;
  if (!(S.meds > 0)) return toast("No med patches left. Enemies drop them; the market sells them.", 2);
  if (S.hp >= S.maxHp) return toast("You're not hurt.", 1.2);
  P.heal = 0.75;
  P.noRun = 0.8;
  sfx("stim");
}
function healTick(dt) {
  if (P.heal > 0) {
    P.heal -= dt;
    P.low = Math.max(P.low, 0.8);
    if (P.heal <= 0) {
      S.meds--;
      P.hot = (P.hot || 0) + (has("v3") ? 5 : 3);
      P.hotT = 0;
      sfx("heal");
      const h = $("heal");
      h.style.opacity = 0.32;
      toast("Med patch: the gel burns, then cools.", 1.4);
    }
  }
  if (P.hot > 0) {
    P.hotT -= dt;
    if (P.hotT <= 0) {
      P.hotT = 0.35;
      P.hot--;
      S.hp = Math.min(S.maxHp, S.hp + 1);
    }
  }
  const fight = ENEMIES.some(e => !e.dead && (HOSTILE || e.aggro));
  P.regT = fight ? 0 : (P.regT || 0) + dt;
  if (P.regT > 4.5 && S.hp < Math.ceil(S.maxHp / 2)) {
    P.regT = 0;
    S.hp++;
  }
  const lo = S.hp <= Math.max(1, Math.floor(S.maxHp / 3));
  document.body.classList.toggle("lowhp", lo);
  if (lo && TIME % 1.1 < dt) sfx("heart", 0.8);
  {
    const h = $("heal");
    if (+h.style.opacity > 0) h.style.opacity = Math.max(0, +h.style.opacity - dt * 0.6);
  }
}
function startReload() {
  P.rel = relTime();
  sfx("reload");
}
function dodgeDir() {
  const sd = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    f = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0);
  if (!sd && !f) return [-1, 0];
  const l = Math.hypot(sd, f);
  return [f / l, sd / l];
}
function updWalk(dt) {
  // look: the view eases toward where you aim; steadier when aiming down the sights
  P.melCd = Math.max(0, (P.melCd || 0) - dt);
  P.mel = Math.max(0, (P.mel || 0) - dt);
  const sens = 0.0025 * (1 - 0.4 * P.ads);
  P.ta += mdx * sens + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 2 * dt;
  const turn = (P.ta - P.a) * Math.min(1, dt * (S.armed ? 16 : 18));
  P.a += turn;
  P.sway += ((turn / Math.max(dt, 0.001)) * -0.06 - P.sway) * Math.min(1, dt * 10);
  P.pitch = clamp(
    P.pitch - mdy * 0.3 * (1 - 0.4 * P.ads) + ((keys.ArrowUp ? 1 : 0) - (keys.ArrowDown ? 1 : 0)) * 80 * dt,
    -150,
    110,
  ); // down to your feet, up to the ceiling
  // recoil: each shot climbs the view, which mostly settles back
  const rr = P.rk * Math.min(1, dt * 7);
  P.rk -= rr;
  P.pitch -= rr * 0.8;
  // stance: sprint lowers the gun, C crouches (slides if you're sprinting), double-tap or Alt dodges
  const fw = (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0),
    st = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    ck = !!keys.KeyC;
  if (S.tea > 0) S.tea -= dt;
  P.noRun -= dt;
  P.dodgeCd -= dt;
  P.dodgeT -= dt;
  P.slide -= dt;
  const run = (keys.ShiftLeft || keys.ShiftRight) && fw > 0 && P.noRun <= 0 && P.cr < 0.6 && P.ads < 0.3;
  if (ck && !P.ck && P.run && P.spd > 2.5 && P.slide <= 0) {
    P.slide = 0.7;
    P.vx *= 1.4;
    P.vy *= 1.4;
    sfx("slide");
  }
  P.ck = ck;
  P.cr += ((ck || P.slide > 0 ? 1 : 0) - P.cr) * Math.min(1, dt * 10);
  if (P.dodgeReq) {
    const [a, b] = P.dodgeReq;
    P.dodgeReq = null;
    if (P.dodgeCd <= 0 && P.slide <= 0) {
      const c = Math.cos(P.a),
        sn = Math.sin(P.a);
      const dk = cyOn("springs") ? 1.5 : 1;
      P.vx += (c * a - sn * b) * 5.2 * dk;
      P.vy += (sn * a + c * b) * 5.2 * dk;
      P.dodgeCd = cyOn("springs") ? 0.38 : 0.75;
      P.dodgeT = 0.22;
      sfx("dash");
      P.shake = Math.max(P.shake, 0.05);
    }
  }
  let f = fw > 0 ? (run ? (has("v2") ? 3.9 : 3.4) * (cyOn("springs") ? 1.25 : 1) : S.armed ? 1.9 : 2.0) : fw < 0 ? -1.3 : 0,
    sd = st * 1.6;
  if (f && sd) {
    f *= 0.78;
    sd *= 0.78;
  }
  const mul =
    (1 - 0.45 * P.cr) * (1 - 0.4 * P.ads) * (S.tea > 0 ? 1.25 : 1) * (CYA.over > 0 ? 1.35 : 1) * (CYA.ache > 0 ? 0.65 : 1);
  f *= mul;
  sd *= mul;
  if (PAD.held.KeyW || PAD.held.KeyS) f *= Math.min(1, Math.abs(PAD.ly) * 1.2);
  if (PAD.held.KeyA || PAD.held.KeyD) sd *= Math.min(1, Math.abs(PAD.lx) * 1.2);
  const dvx = Math.cos(P.a) * f - Math.sin(P.a) * sd,
    dvy = Math.sin(P.a) * f + Math.cos(P.a) * sd;
  if (P.slide > 0 || P.dodgeT > 0) {
    const fr = Math.min(1, dt * (P.slide > 0 ? 1.3 : 3));
    P.vx -= P.vx * fr;
    P.vy -= P.vy * fr;
  } else {
    const k = fw || st ? (run ? 3 : 7) : 8;
    P.vx += (dvx - P.vx) * Math.min(1, dt * k);
    P.vy += (dvy - P.vy) * Math.min(1, dt * k);
  }
  const nx = P.x + P.vx * dt,
    ny = P.y + P.vy * dt;
  if (!blocked(nx, P.y, 0.22) && !hitNpc(nx, P.y)) P.x = nx;
  else P.vx *= -0.1;
  if (!blocked(P.x, ny, 0.22) && !hitNpc(P.x, ny)) P.y = ny;
  else P.vy *= -0.1;
  const spd = Math.hypot(P.vx, P.vy),
    ps = P.step;
  P.spd = spd;
  P.run = run && spd > 1;
  if (P.slide <= 0) {
    P.step += spd * dt * 1.7;
    if (Math.floor(P.step) !== Math.floor(ps) && spd > 0.4 && !cyOn("dampers"))
      sfx(P.run ? "stepm" : "step", P.cr > 0.5 ? 0.35 : P.run ? 1 : 0.7);
  }
  P.kick = 0;
  // gun: drawing and holstering take a moment; aiming, recoil, spread
  P.gun = clamp(P.gun + (S.armed ? 3 : -3) * dt, 0, 1);
  P.low += ((P.run || P.slide > 0 ? 1 : 0) - P.low) * Math.min(1, dt * 9);
  P.ads += (((rDown || touchAds) && S.armed && !P.run && P.rel <= 0 && P.gun >= 1 ? 1 : 0) - P.ads) * Math.min(1, dt * 10);
  P.rec = Math.max(0, P.rec - dt * 8);
  P.shake = Math.max(0, P.shake - dt);
  P.hm -= dt;
  P.hdT -= dt;
  P.bloom = Math.max(0, P.bloom - dt * 0.09);
  P.sp =
    (0.004 + P.bloom + Math.min(1, spd / 2) * 0.022 + (P.dodgeT > 0 || P.slide > 0 ? 0.03 : 0)) *
    (1 - 0.75 * P.ads) *
    (1 - 0.3 * P.cr) *
    (cyOn("marksman") ? 0.5 : 1);
  if (P.rel > 0) {
    P.rel -= dt;
    if (P.rel <= 0) {
      const n = Math.min(MAGN() - S.mag, S.res);
      S.mag += n;
      S.res -= n;
    }
  }
  if (keys.KeyR && P.rel <= 0 && S.armed && S.mag < MAGN() && S.res > 0) startReload();
  for (const k in DOORS) {
    const d = DOORS[k],
      near =
        Math.hypot(P.x - d.x - 0.5, P.y - d.y - 0.5) < 1.9 || NPCS.some(n => Math.hypot(n.x - d.x - 0.5, n.y - d.y - 0.5) < 1.3);
    const was = d.open;
    d.open = clamp(d.open + (near ? 2.5 : -2.5) * dt, 0, 1);
    if (was === 0 && d.open > 0) snd("door");
  }
  P.cd -= dt;
  P.fire -= dt;
  const trig = (mouseDown && document.pointerLockElement) || keys.Space || keys.KeyJ;
  if (trig) {
    if (!S.armed) {
      if (!P.trig) toggleGun();
    } else {
      if (P.run) P.noRun = 0.4;
      if (P.gun >= 1 && P.low < 0.35 && P.rel <= 0 && (P.cd <= 0 || (!P.trig && P.cd <= 0.1))) {
        if (S.mag > 0) shootWalk();
        else if (!P.trig) {
          sfx("empty");
          if (S.res > 0) startReload();
        }
      }
    }
    P.trig = true;
  } else P.trig = false;
  const wdt = dt * WTS(); // the Focus Lattice slows the world, not you
  updNpcs(wdt);
  updParts(wdt);
  healTick(dt);
  for (let i = LOOT.length - 1; i >= 0; i--) {
    const l = LOOT[i];
    if (Math.hypot(l.x - P.x, l.y - P.y) < 0.45) {
      LOOT.splice(i, 1);
      if (l.med) {
        S.meds = (S.meds || 0) + 1;
        sfx("stim");
        toast("+1 med patch <small>(G to use)</small>", 1.4);
      } else {
        S.res += l.n;
        sfx("tink");
        toast("+" + l.n + " pistol cells", 1.2);
      }
    }
  }
  if (updEnemies(wdt)) return;
  // interaction
  let best = null,
    bd = 1.7;
  const near = NPCS.slice();
  for (const e of ENEMIES) if (!e.dead && !HOSTILE && !CUR.stealth) near.push({ id: "ash", x: e.x, y: e.y, name: "Unvoted" });
  for (const n of near) {
    const dx = n.x - P.x,
      dy = n.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d > 0.55) {
      bd = d;
      best = n;
    }
  }
  const tk = takedownTarget();
  if (tk) setPrompt("Silent takedown", () => takedown(tk));
  else if (best) {
    const nm = best.id === "ash" ? "Talk to the Unvoted" : "Talk to " + NPC(best.id).name.split(",")[0];
    setPrompt(nm, () => talk(best.id));
  } else if (tramNear()) setPrompt("Board the Spine Line tram", openTram);
  else if (ITEMS.some(i => i.show(S.f) && Math.hypot(i.x - P.x, i.y - P.y) < 1.3)) {
    const it = ITEMS.find(i => i.show(S.f) && Math.hypot(i.x - P.x, i.y - P.y) < 1.3);
    setPrompt("Pick up the " + it.n.toLowerCase(), () => {
      it.take();
      snd("blip");
    });
  } else {
    const tx = (P.x + Math.cos(P.a) * 0.9) | 0,
      ty = (P.y + Math.sin(P.a) * 0.9) | 0,
      t = MAP[ty] && MAP[ty][tx];
    if (CUR.things) {
      const u = levelThing();
      if (u) setPrompt(u.n + " · " + u.a(), u.f);
      else if (!(CUR.useTile && CUR.useTile(t))) setPrompt(null);
    } else if (onSkiff()) {
      // inside your skiff
      const u = shipThing();
      if (u) setPrompt(u.n + " · " + u.a, u.f);
      else if (Math.hypot(P.x - SEAT.x, P.y - SEAT.y) < 1.15)
        setPrompt(S.f.shipDocked ? "Take the controls and undock" : "Take the controls", takeHelm);
      else if (t === "H")
        setPrompt(S.f.shipDocked ? "Open the hatch into the Loading Bay" : "Open the hatch", () => {
          if (S.f.shipDocked) {
            const L = getLevel("bay"),
              k = L.skiff;
            useLevel(L);
            goWalk(k.ex, k.ey, k.ea);
            snd("door");
          } else toast("Vacuum on the other side. Take the controls and dock first.", 2.5);
        });
      else if (t === "W")
        setPrompt("Look out", () =>
          toast(
            S.f.shipDocked
              ? "The Loading Bay: pads in rows under a ceiling forty storeys up, and ships everywhere."
              : "Nothing out there but lights, and the dark between them.",
            3.5,
          ),
        );
      else setPrompt(null);
    } else if (cityInteract(t, tx, ty)) {
    } else setPrompt(null);
  }
  {
    const rg = region(P.x | 0, P.y | 0);
    put(
      "where",
      CUR.kind === "deck"
        ? ("THE LONG DARK · " + CUR.n + " · " + rg).toUpperCase()
        : onSkiff()
          ? "YOUR SKIFF · " + shipRoom(P.x) + " · " + (S.f.shipDocked ? "DOCKED" : "ADRIFT")
          : CUR.kind === "inside"
            ? ("THE CONCORD · " + CUR.n + (rg !== CUR.n && !rg.startsWith(CUR.B.name) ? " · " + rg : "")).toUpperCase()
            : (CUR.kind === "arm" ? "THE CONCORD · " + CUR.n.toUpperCase() : "THE CONCORD") + " · " + rg.toUpperCase(),
    );
  }
}
function hitNpc(x, y) {
  for (const n of NPCS) if (Math.hypot(n.x - x, n.y - y) < 0.35) return true;
  for (const e of ENEMIES) if (!e.dead && Math.hypot(e.x - x, e.y - y) < 0.35) return true;
  return false;
}
function shootWalk() {
  S.mag--;
  stealthNoise(P.x, P.y, S.supp ? (cyOn("dampers") ? 2 : 3.5) : cyOn("dampers") ? 6 : 13);
  rumble(90, 0.25, 0.55);
  P.cd = CYA.over > 0 ? 0.1 : 0.2;
  CYA.cloak = 0;
  P.fire = 0.05;
  P.rec = 1;
  P.shake = Math.max(P.shake, 0.07);
  const kick =
    (3.2 + Math.random() * 1.2) * (1 - 0.4 * P.ads) * (1 - 0.3 * P.cr) * (has("g1") ? 0.67 : 1) * (cyOn("gyro") ? 0.25 : 1);
  P.pitch += kick;
  P.rk += kick;
  P.ta += (Math.random() - 0.5) * 0.012;
  P.bloom = Math.min(0.045, P.bloom + 0.011);
  sfx(S.supp ? "sgun" : "gun");
  // true 3D hitscan: the shot leaves the crosshair (plus spread) and is tested against walls, floor, cover and bodies
  let ca = P.a + (Math.random() - 0.5) * 2 * P.sp,
    rv = (Math.random() - 0.5) * 2 * P.sp;
  const lk = cyLockShot();
  if (lk) {
    ca = lk[0];
    rv = lk[1];
  }
  const dx = Math.cos(ca),
    dy = Math.sin(ca);
  const den = H / 2 - HZ + rv * FV,
    zAt = t => CHt - (den * t) / FV;
  let tEnd = rayWall(CX, CY, dx, dy),
    kind = "wall",
    who = null;
  if (den > 0) {
    const tf = (CHt * FV) / den;
    if (tf < tEnd) {
      tEnd = tf;
      kind = "floor";
    }
  } else if (den < 0) {
    const tc = ((CHt - 1) * FV) / den;
    if (tc < tEnd) {
      tEnd = tc;
      kind = "ceil";
    }
  }
  const circ = (ox, oy, r) => {
    const px = ox - CX,
      py = oy - CY,
      pr = px * dx + py * dy;
    if (pr < 0.1) return -1;
    const pp = Math.abs(px * dy - py * dx);
    if (pp > r) return -1;
    return pr - Math.sqrt(r * r - pp * pp);
  };
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const t = circ(e.x, e.y, 0.2);
    if (t > 0 && t < tEnd) {
      const z = zAt(t);
      if (z > 0 && z < (e.crouch ? 0.58 : 0.8)) {
        tEnd = t;
        kind = "enemy";
        who = e;
      }
    }
  }
  for (const n of NPCS) {
    const t = circ(n.x, n.y, 0.2);
    if (t > 0 && t < tEnd) {
      const z = zAt(t);
      if (z > 0 && z < 0.8) {
        tEnd = t;
        kind = "npc";
        who = n;
      }
    }
  }
  for (let t = 0.2; t < tEnd; t += 0.03) {
    const x = CX + dx * t,
      y = CY + dy * t;
    if (propHit(x, y, zAt(t))) {
      tEnd = t;
      kind = "prop";
      who = null;
      break;
    }
  }
  const ix = CX + dx * tEnd,
    iy = CY + dy * tEnd,
    iz = zAt(tEnd);
  P.tr = { x: ix, y: iy, z: iz };
  if (kind === "enemy") {
    const e = who,
      head = iz > (e.crouch ? 0.44 : 0.62);
    e.fl = 0.25;
    e.fdx = dx * (head ? 1 : 0.6);
    e.fdy = dy * (head ? 1 : 0.6);
    e.hp -= (head ? 85 : (has("g4") ? 48 : 34) * (S.supp ? 0.85 : 1)) * (cyOn("tactic") ? (head ? 1.4 : 1.2) : 1);
    e.flash = 0.08;
    e.stag = head ? 0.4 : 0.22;
    e.kvx = dx * (head ? 1.8 : 1.1);
    e.kvy = dy * (head ? 1.8 : 1.1);
    burst(ix - dx * 0.05, iy - dy * 0.05, iz, head ? 10 : 6, [2, 3, 12]);
    goHostile();
    P.hm = 0.18;
    P.hmh = head;
    P.hmk = false;
    if (e.hp <= 0) {
      rumble(160, 0.5, 0.3);
      e.dead = true;
      e.dieT = 0;
      e.ddx = dx;
      e.ddy = dy;
      e.kvx = dx * 2.6;
      e.kvy = dy * 2.6;
      P.hmk = true;
      sfx("kill");
      if (!e.holo) {
        LOOT.push({ x: e.x + dx * 0.5, y: e.y + dy * 0.5, n: 6 });
        if (Math.random() < 0.35) LOOT.push({ x: e.x + dx * 0.5 + 0.3, y: e.y + dy * 0.5, med: 1 });
      }
    } else {
      sfx(head ? "head" : "hitb");
      if (e.st === "fight" && Math.random() < 0.5) {
        e.st = "cover";
        e.t = 1 + Math.random();
        pickSpot(e, false);
      }
    }
  } else if (kind === "npc") toast(who.name.split(",")[0] + ': "Watch where you point that!"', 2);
  else {
    burst(ix - dx * 0.02, iy - dy * 0.02, iz, 6, [12, 4, 13]);
    DECALS.push({ x: ix - dx * 0.015, y: iy - dy * 0.015, z: iz });
    if (DECALS.length > 60) DECALS.shift();
    if (Math.random() < 0.4) sfx("ric", 0.6);
  }
  // the spent casing flips out of the ejection port to the right
  if (GW)
    WPARTS.push({
      x: GW[0],
      y: GW[1],
      z: GW[2] + 0.1,
      vx: -DY * 1.3 - DX * 0.2 + (Math.random() - 0.5) * 0.3,
      vy: DX * 1.3 - DY * 0.2 + (Math.random() - 0.5) * 0.3,
      vz: 1.6 + Math.random() * 0.5,
      g: 6,
      life: 1.4,
      c: 4,
      cas: 1,
    });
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
function floorReflect(x, rdx, rdy, CE) {
  const dw = ZB[x],
    yb = HZ + (CHt * FV) / dw,
    y0 = Math.max(HZ + 2, Math.ceil(yb));
  for (let y = y0; y < H; y++) {
    const i = y * W + x,
      df = (CHt * FV) / (y - HZ),
      j = BAY[((y & 3) << 2) | (x & 3)] * 2 - 1,
      rough = 1 + df * 0.5;
    const z = ((dw - df) * CHt) / df;
    let sy;
    if (z < CE - 0.02) sy = HZ + ((CHt - z) * FV) / dw;
    else sy = HZ - ((CE - CHt) * FV) / ((df * (CE + CHt)) / CHt);
    sy = (sy + j * rough) | 0;
    if (sy < 0 || sy >= H) {
      REFA[i] = 0;
      continue;
    }
    const wx = CX + rdx * df,
      wy = CY + rdy * df,
      fres = Math.min(1, 0.35 + 3.2 / (y - HZ + 4));
    let a = GLOSS * fres * WETM[((wy * 2) & 63) * 64 + ((wx * 2) & 63)];
    if (a > 0.7) a = 0.7;
    REF[i] = FB[sy * W + x];
    REFA[i] = (a * 255) | 0;
  }
  for (let y = 0; y < y0 && y < H; y++) REFA[y * W + x] = 0;
}
function renderWalk() {
  // dialogue camera: glide to a head-and-shoulders close-up of whoever you're talking to
  DCT = clamp(DCT + (DLG && TALKN ? 1 : -1) * FDT * 2.6, 0, 1);
  if (DCT <= 0 && !DLG) TALKN = null;
  const t = DCT * DCT * (3 - 2 * DCT);
  DT = t;
  let ca = P.a;
  CX = P.x;
  CY = P.y;
  CHt = EYE - 0.2 * (P.cr || 0);
  let zm = 1 + (cyOn("marksman") ? 1.2 : 0.6) * (P.ads || 0);
  MUZ = P.fire > 0 ? 1 : 0;
  // third person: an over-the-shoulder camera that pulls in when a wall is behind you
  if (TPV && MODE === "walk") {
    const fx = Math.cos(P.a),
      fy = Math.sin(P.a),
      rx = -fy,
      ry = fx,
      side = 0.34;
    let d = 1.45;
    for (; d > 0.35; d -= 0.05) {
      const qx = P.x - fx * d + rx * side,
        qy = P.y - fy * d + ry * side;
      if (!solid(qx, qy) && !solid(P.x - fx * d, P.y - fy * d) && !propAt(qx, qy, 0.05)) break;
    }
    const sd = Math.min(side, d * 0.3);
    CX = P.x - fx * d + rx * sd;
    CY = P.y - fy * d + ry * sd;
    CHt = EYE + 0.1 - 0.18 * (P.cr || 0);
    P.tpd = d;
  }
  if (MODE === "create") creatorView();
  if (TALKN && t > 0) {
    const n = TALKN;
    let ux = P.x - n.x,
      uy = P.y - n.y;
    const ul = Math.hypot(ux, uy) || 1;
    ux /= ul;
    uy /= ul;
    // sit a little off-axis like a film over-the-shoulder, and back off if a wall is in the way
    let d = 1.05,
      qx,
      qy,
      sd = 0.2;
    for (; d > 0.45; d -= 0.05) {
      qx = n.x + ux * d - uy * sd;
      qy = n.y + uy * d + ux * sd;
      if (!solid(qx, qy)) break;
      qx = n.x + ux * d + uy * sd;
      qy = n.y + uy * d - ux * sd;
      if (!solid(qx, qy)) break;
    }
    const qa = Math.atan2(n.y - qy, n.x - qx);
    CX += (qx - CX) * t;
    CY += (qy - CY) * t;
    ca = P.a + (((((qa - P.a) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * t;
    CHt += (0.7 - CHt) * t;
    zm += (Math.max(0.75, (1.4 * d) / 1.05) - zm) * t;
    const want = Math.atan2(qy - n.y, qx - n.x),
      df = ((((want - n.fa) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    n.fa += clamp(df, -5 * FDT, 5 * FDT);
    if (n.vox) {
      n.pose = "idle";
      n.oz = 0;
      n.lean = null;
    }
  }
  if (VIEWO) {
    CX = VIEWO.x;
    CY = VIEWO.y;
    ca = VIEWO.a;
    CHt = VIEWO.h;
    zm = VIEWO.zm;
  }
  FV = H * zm;
  FOCUS = TALKN && t > 0.02 ? TALKN : null;
  const u = 1 - t;
  const bobA = Math.min(1, (P.spd || 0) / 2) * (P.run ? 5 : 3) * u;
  HZ =
    (H >> 1) +
    ((P.pitch * u) | 0) -
    ((Math.abs(Math.sin(P.step * Math.PI)) * bobA) | 0) +
    ((P.kick * u) | 0) -
    ((t * 20) | 0) +
    ((P.shake > 0 ? (Math.random() - 0.5) * P.shake * 36 : 0) | 0);
  DX = Math.cos(ca);
  DY = Math.sin(ca);
  PX = (-DY * 0.66) / zm;
  PY = (DX * 0.66) / zm;
  INV = 1 / (PX * DY - DX * PY);
  const rx0 = DX - PX,
    ry0 = DY - PY,
    rx1 = DX + PX,
    ry1 = DY + PY;
  const CE = CUR.ceil || 1,
    FK = CUR.fog || 0.1,
    TALL = CE > 1,
    HG = CUR.HGT,
    HC = CUR.hiceil;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ;
    const row = y * W;
    if (dy === 0) {
      FB.fill(0, row, row + W);
      continue;
    }
    if (TALL && dy < 0) {
      // a ceiling far overhead: one texture tile every four cells, no lamplight, fading into the dark
      const rd = ((CE - CHt) * FV) / -dy,
        stx = (rd * (rx1 - rx0)) / W / 4,
        sty = (rd * (ry1 - ry0)) / W / 4;
      let fx = (CX + rd * rx0) / 4,
        fy = (CY + rd * ry0) / 4;
      const s0 = 0.9 + rd * FK * 0.55 + DARK * 0.6,
        bo = (y & 3) << 2;
      for (let x = 0; x < W; x++) {
        const t = (((fy - Math.floor(fy)) * 32) & 31) * 32 + (((fx - Math.floor(fx)) * 32) & 31);
        let c = HC.c2[t],
          v = s0 + HC.s2[t] * RELIEF;
        let e = 16;
        if (c >= 16) {
          c -= 16;
          v = v * 0.35 + 0.3;
          e = XE;
        }
        let l = (v * 8 + BAY[bo | (x & 3)]) | 0;
        if (l > 40) l = 40;
        else if (l < 0) l = 0;
        FB[row + x] = e + c * NL + l;
        fx += stx;
        fy += sty;
      }
      continue;
    }
    const fl = dy > 0,
      TT = fl ? CFL : CCL,
      T0 = fl ? FLT[0][0] : CEILS[0],
      LK = fl ? 1.5 : 1.1,
      rd = ((fl ? CHt : 1 - CHt) * FV) / Math.abs(dy),
      stx = (rd * (rx1 - rx0)) / W,
      sty = (rd * (ry1 - ry0)) / W;
    let fx = CX + rd * rx0,
      fy = CY + rd * ry0;
    const s0 = AMB + rd * FK + (fl ? 0 : 0.3) + DARK + DT * Math.max(0, rd - 1.1) * 0.4 - MUZ * Math.max(0, 1 - rd / 3) * 1.3;
    const bo = (y & 3) << 2,
      hi = rd < 2.6,
      TZ = hi ? 64 : 32,
      TM = TZ - 1,
      PK = hi ? (PLXD * 64) / (fl ? CHt : 1 - CHt) : 0; // parallax: texels the floor slides per cell of distance, per unit of depth
    for (let x = 0; x < W; x++) {
      const cx = Math.floor(fx),
        cy = Math.floor(fy);
      let t = (((fy - cy) * TZ) & TM) * TZ + (((fx - cx) * TZ) & TM); // shade() inlined: this loop runs for every floor and ceiling pixel
      const tx = cx >= 0 && cy >= 0 && cx < MW && cy < MH ? TT[cy * MW + cx] : T0;
      let dep = 0;
      if (PK && tx.h) {
        const d = 1 - tx.h[t] / 255,
          ox = clamp((fx - CX) * PK, -5, 5),
          oy = clamp((fy - CY) * PK, -5, 5),
          u = (fx - cx) * 64,
          w = (fy - cy) * 64;
        t = (((w + d * oy) | 0) & 63) * 64 + (((u + d * ox) | 0) & 63);
        dep = 1 - tx.h[t] / 255;
        t = (((w + dep * oy) | 0) & 63) * 64 + (((u + dep * ox) | 0) & 63);
        dep = 1 - tx.h[t] / 255;
      }
      const li = (fx * LR) | 0,
        lj = (fy * LR) | 0;
      let v = s0,
        c = (hi ? tx.c : tx.c2)[t];
      if (li >= 0 && lj >= 0 && li < LMW && lj < LMH) v -= LM[lj * LMW + li] * LK;
      if (v < 0.85) v = 0.85 + (v - 0.85) * 0.3;
      v += (hi ? tx.s : tx.s2)[t] * RELIEF + (dep && (dep - 0.45) * PLXAO);
      let e = 16;
      if (c >= 16) {
        c -= 16;
        v *= 0.3;
        e = XE;
      }
      let l = (v * 8 + BAY[bo | (x & 3)]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      FB[row + x] = e + c * NL + l;
      fx += stx;
      fy += sty;
    }
  }
  // walls, near to far: each column marches on past short walls to whatever stands taller behind them
  const MAXG = TALL ? 240 : 64,
    SKYP = CUR.skyp || SKY,
    BG = TALL ? CUR.BRG : null,
    BT = TALL ? CUR.BRT : null;
  GLOSS = DT > 0.3 ? 0 : (CUR.gloss ?? (TALL ? 0.2 : 0.3));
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
    let side = 0,
      first = true,
      clip = H,
      far = 0,
      ang = -1;
    COLM.fill(0);
    ZB[x] = 60;
    // draw the part of a wall from height z0 to z1 that nothing nearer already covers
    const seg = (t, perp, wx, z0, z1) => {
      const lh = FV / perp,
        bot = HZ + (CHt - z0) * lh,
        top = HZ - (z1 - CHt) * lh;
      const y0 = Math.max(0, Math.ceil(top)),
        y1 = Math.min(z0 > 0 ? H : clip, Math.ceil(bot));
      if (z0 === 0 && top < clip) clip = Math.max(0, top);
      if (y0 >= y1) return;
      far = perp;
      const hi = lh > 58,
        TZ = hi ? 64 : 32,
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
        lm = lmAt(hx, hy) * 1.4,
        sb =
          AMB + perp * FK + (side ? 0.35 : 0) + DARK + DT * Math.max(0, perp - 1.1) * 0.4 - MUZ * Math.max(0, 1 - perp / 3) * 1.3,
        iz = 1 / perp,
        dir = side === 0 ? sx : sy;
      let fl = -1,
        tex = null;
      for (let y = y0; y < y1; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
        const zf = (bot - y) / lh;
        const f = zf | 0;
        if (f !== fl) {
          fl = f;
          tex = TALL
            ? wallTall(t, mx, my, side, dir, f + (z0 | 0), z1)
            : t === "#"
              ? wallTex(mx, my, side, dir)
              : WTEX[t] || WTEX["#"];
        }
        const tc = hi ? tex.c : tex.c2;
        let ti = ((((1 - (zf - f)) * TZ) | 0) & TM) * TZ + tx,
          dep = 0;
        if (PD && tex.h) {
          // two refining steps of parallax: look up the height, slide by the depth there, look again
          const kv = clamp(y - HZ, -FV * rn * 1.6, FV * rn * 1.6) * kv0,
            u0 = tx + 0.5,
            v0 = (1 - (zf - f)) * 64;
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
          if (ang < 0) ang = (((Math.atan2(rdy, rdx) / (Math.PI * 2) + 1) * 512) | 0) % 512;
          FB[y * W + x] = (t === "V" ? SHAFT : SKYP)[clamp(y - HZ + 90, 0, 179) * 512 + ang];
          continue;
        }
        const ao = zf < 0.14 ? (0.14 - zf) * 7 : z1 - zf < 0.08 ? (0.08 - (z1 - zf)) * 6 : 0;
        FB[y * W + x] = shade(
          c,
          KNEE(sb - (zf < 3 ? lm * (TALL ? 1 - zf / 3 : 1) : 0) + ao) +
            (hi ? tex.s : tex.s2)[ti] * RELIEF +
            (dep && (dep - 0.45) * PLXAO),
          x,
          y,
        );
      }
    };
    // the underside of a roof, an archway or a skyway overhead, from where the ray enters the cell to where it leaves
    const under = (p0, p1, z, cmx, cmy) => {
      const k = (z - CHt) * FV,
        ya = Math.max(0, Math.ceil(HZ - k / p0)),
        yb = Math.min(H, Math.ceil(HZ - k / p1));
      if (ya >= yb) return;
      const U = CUR.underTex ? CUR.underTex(cmx, cmy) : HULLT,
        lmw = LMW,
        lmh = LMH,
        lmap = LM;
      for (let y = ya; y < yb; y++) {
        if (COLM[y]) continue;
        COLM[y] = 1;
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
    for (let g = 0; g < MAXG && clip > 0; g++) {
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
      if (mx < 0 || my < 0 || mx >= MW || my >= MH) {
        if (first) ZB[x] = perp;
        seg("#", perp, (side === 0 ? CY + perp * rdy : CX + perp * rdx) % 1, 0, CE);
        break;
      }
      const t = MAP[my][mx];
      if (t === ".") {
        const bi = my * MW + mx,
          bz = BG && BG[bi];
        if (bz) {
          let bx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
          const bt = (BT && BT[bi]) || bz + 0.6;
          seg("=", perp, bx - Math.floor(bx), bz, bt);
          if (bz > CHt) under(perp, Math.min(sdx, sdy), bz, mx, my);
        }
        continue;
      }
      let wx = side === 0 ? CY + perp * rdy : CX + perp * rdx;
      wx -= Math.floor(wx);
      const h = TALL ? (HG && HG[my * MW + mx]) || CE : 1;
      if (t === "D") {
        const d = DOORS[my * MW + mx];
        if (wx < d.open) {
          if (h > 1) seg(t, perp, wx, 1, h);
          continue;
        }
        wx -= d.open;
      }
      if (first) {
        ZB[x] = perp;
        first = false;
      }
      seg(t, perp, wx, 0, h);
      if (h >= CE) break;
    }
    // depth for what the walls didn't cover: the floor takes the nearest wall's, the open space overhead nothing
    const zf0 = 1 / ZB[x];
    for (let y = 0; y < H; y++) if (!COLM[y]) ZBUF[y * W + x] = y > HZ || !TALL ? zf0 : 0;
    ZBV[x] = TALL ? 1e9 : ZB[x];
    if (GLOSS > 0) floorReflect(x, rdx, rdy, CE);
  }
  // sprites, far to near
  // voxel people are depth-tested against the walls, column by column
  updLight();
  // soft contact shadows under people
  // you: in the creator, or in third person (hidden during conversations)
  let me = null;
  if (MODE === "create" && PVOX) me = { x: CRE.x, y: CRE.y, fa: Math.PI + CRE.rot, m: PVOX.plain.idle, oz: 0, lean: null };
  else if (TPV && PVOX && DT < 0.3 && (P.tpd || 1) > 0.5) {
    const mv = (P.spd || 0) > 0.4 && P.slide <= 0,
      g = P.gun > 0.5,
      aim = g && !P.run && P.rel <= 0;
    const bp = bodyPose(g ? PVOX.armed : PVOX.plain, P.step, mv, aim, P.cr),
      F = [Math.cos(P.a), Math.sin(P.a)];
    let lx = P.vx * 0.04,
      ly = P.vy * 0.04;
    if (P.rec > 0) {
      lx -= F[0] * 0.1 * P.rec;
      ly -= F[1] * 0.1 * P.rec;
    }
    if (P.hdT > 0.4) {
      const k = (P.hdT - 0.4) / 0.4;
      lx -= Math.cos(P.hd) * 0.25 * k;
      ly -= Math.sin(P.hd) * 0.25 * k;
    }
    me = { x: P.x, y: P.y, fa: P.a, m: bp.m, oz: bp.oz, lean: [lx, ly] };
  }
  if (me) floorShadow(me.x, me.y, 0.2);
  const near = n => Math.abs(n.x - CX) + Math.abs(n.y - CY) < 16;
  if (MODE !== "create") for (const n of NPCS) if (near(n)) floorShadow(n.x, n.y, 0.2);
  for (const e of ENEMIES) if (!e.dead) floorShadow(e.x, e.y, 0.2);
  MASK.fill(0);
  VMARK = true;
  MB[0] = MB[1] = 1e9;
  MB[2] = MB[3] = -1;
  {
    const far = CUR.ceil > 1 ? 42 : 1e9;
    for (const p of PROPS) if (!p.gone && Math.abs(p.x - CX) + Math.abs(p.y - CY) < far) drawVox(p.mm, p.x, p.y, p.fa);
    if (!TALL) drawDressing();
  }
  if (S)
    for (const it of ITEMS) if (it.show(S.f)) drawVox(ITEM_M[it.id], it.x, it.y, it.fa, false, 0.01 + 0.015 * Math.sin(TIME * 3));
  if (MODE !== "create")
    for (const n of NPCS) n.rect = near(n) ? drawVox(n.vox[n.pose], n.x, n.y, n.fa, n.flash > 0, n.oz || 0, n.lean) : null;
  if (CUR.vox) for (const v of CUR.vox) drawVox(v.m, v.x, v.y, v.fa, false, v.z);
  if (me) drawVox(me.m, me.x, me.y, me.fa, false, me.oz, me.lean);
  for (const e of ENEMIES) e.rect = drawEnemy(e);
  VMARK = false;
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
  // a faint shadow edge round voxel silhouettes (only where the background is farther away): softer than a hard line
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
  for (const pt of WPARTS) if (!pt.cas) drawPart(pt);
  const list = [];
  for (const b of BOLTS) list.push({ spr: BOLT, x: b.x, y: b.y, h: 0.07, z: b.z - 0.035 });
  for (const l of LOOT)
    list.push({ spr: l.med ? MEDS : LOOTS, x: l.x, y: l.y, h: 0.05, z: 0.01 + Math.abs(Math.sin(TIME * 3)) * 0.03 });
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
  walkPost();
  if (DT > 0) cinema();
  if (DT > 0.05 || MODE === "create") return;
  // weapon viewmodel: a voxel pistol in the world, lit by the room and the muzzle flash, drawn over everything
  GW = null;
  if (P.gun > 0 && !TPV) {
    const ad = P.ads * P.ads * (3 - 2 * P.ads),
      lo = P.low,
      sw = Math.min(1, (P.spd || 0) / 2),
      ph = P.step * Math.PI,
      rl = P.rel > 0 ? Math.sin(Math.min(1, (relTime() - P.rel) / relTime()) * Math.PI) : 0,
      hs = 1 - P.gun;
    // hip: low on the right, angled in
    const mk2 = P.mel > 0 ? Math.sin((P.mel / 0.32) * Math.PI) : 0,
      fwH = 0.3 - 0.035 * P.rec + 0.06 * mk2,
      rtH = 0.075 + 0.03 * lo + clamp(P.sway, -16, 16) * 0.0012 + Math.sin(ph) * 0.007 * sw - 0.07 * mk2;
    const sY = H / 2 + 34 + 16 * lo + 22 * rl + Math.abs(Math.cos(ph)) * 3 * sw + 90 * hs * hs - 6 * P.rec - 26 * mk2,
      zH = CHt - ((sY - HZ) * fwH) / FV - 14 / 175,
      gaH = ca - 0.2 - 0.6 * lo - 0.7 * rl + 1.1 * mk2;
    // aiming: the gun comes up to your eye, tipped to follow your view so the rear notch frames the front post on the crosshair
    const U = 1 / 175,
      tl = Math.atan((H / 2 - HZ) / FV) - 0.12 * P.rec,
      cs = Math.cos(tl),
      sn = Math.sin(tl),
      off = (b, c) => [(b * cs + c * sn) * U, (c * cs - b * sn) * U]; // model (forward,up) -> world
    const tR = 0.2 - 0.025 * P.rec,
      [rf, ru] = off(-1, 16),
      zR = CHt - ((H / 2 - HZ) * tR) / FV + 0.0035 * P.rec + Math.sin(ph * 2) * 0.0012 * sw;
    const fwS = tR - rf,
      zS = zR - ru,
      rtS = Math.sin(ph) * 0.0015 * sw;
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
    drawVox(GUNM, gx, gy, ga, false, oz, Math.abs(th) > 1e-4 ? [F[0] * th, F[1] * th] : null);
    if (GLOSS > 0) for (let i = 0; i < W * H; i++) if (ZBUF[i] > 0) REFA[i] = 0;
    const mc = Math.cos(th),
      ms = Math.sin(th),
      mh = ((S.supp ? 22 : 14) * mc + 11.5 * ms) * U,
      mv = (11.5 * mc - 14 * ms) * U; // muzzle, with the same tip
    const mz = proj3(gx + F[0] * mh, gy + F[1] * mh, oz + mv);
    if (P.fire > 0 && mz) {
      const mx = mz[0],
        my = mz[1];
      if (P.tr) {
        const q = proj3(P.tr.x, P.tr.y, P.tr.z);
        if (q) line(mx, my, q[0], q[1], 4);
      }
      const r = S.supp ? 2 + Math.random() * 2 : 6 + Math.random() * 4;
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * 6.283 + Math.random() * 0.5,
          l = r * (k & 1 ? 0.6 : 1.2);
        line(mx, my, mx + Math.cos(a) * l, my + Math.sin(a) * l * 0.8, 4);
      }
      for (let y = -r; y <= r; y++)
        for (let x = -r; x <= r; x++) {
          const d = Math.hypot(x, y);
          if (d > r * 0.7) continue;
          const px2 = (mx + x) | 0,
            py2 = (my + y) | 0;
          if (px2 >= 0 && py2 >= 0 && px2 < W && py2 < H) FB[py2 * W + px2] = d < r * 0.35 ? 12 : 4;
        }
    }
  }
  if (!TPV && P.mel > 0 && P.gun < 0.5) {
    const k = Math.sin((P.mel / 0.32) * Math.PI),
      cx = W * 0.62 - k * 60,
      cy = H + 10 - k * 62; // a fist, thrown from the lower right
    fillPoly(
      [
        [W * 0.8, H + 4, 9],
        [W * 0.92, H + 4, 9],
        [cx + 16, cy + 8, 9],
        [cx + 4, cy - 2, 9],
      ],
      15,
      0.6,
    );
    fillPoly(
      [
        [cx - 6, cy - 10, 9],
        [cx + 14, cy - 12, 9],
        [cx + 18, cy + 6, 9],
        [cx - 4, cy + 10, 9],
      ],
      14,
      0.2,
    );
    line(cx - 2, cy - 6, cx + 12, cy - 8, 13);
  }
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
  for (const pt of WPARTS) if (pt.cas) drawPart(pt, true);
  // crosshair: opens with movement and bloom, tightens when aiming; hit markers; damage direction
  if (P.gun >= 1 && P.low < 0.5 && P.rel <= 0) {
    const g = (2 + Math.min(14, P.sp * 242 * zm)) | 0,
      cx2 = W / 2,
      cy2 = H / 2;
    if (P.ads <= 0.6)
      for (let k = 0; k < 3; k++) {
        FB[cy2 * W + cx2 + g + k] = 12;
        FB[cy2 * W + cx2 - g - k] = 12;
        FB[(cy2 + g + k) * W + cx2] = 12;
        FB[(cy2 - g - k) * W + cx2] = 12;
      }
  } else if (P.gun <= 0) FB[(H / 2) * W + W / 2] = 13;
  if (P.hm > 0) {
    const c = P.hmk ? 2 : P.hmh ? 4 : 12;
    for (let k = 3; k < 7; k++) {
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
  if (P.hdT > 0) {
    const a = P.hd - ca,
      x0 = W / 2 + Math.sin(a) * 70,
      y0 = H / 2 - Math.cos(a) * 58;
    for (let y = -4; y <= 4; y++)
      for (let x = -4; x <= 4; x++) {
        if (Math.hypot(x, y) > 4) continue;
        if (BAY[((y & 3) << 2) | (x & 3)] < P.hdT) px(x0 + x, y0 + y, 2);
      }
  }
}
// letterbox bars + soft vignette for the conversation close-up
function cinema() {
  const bar = (DT * 17) | 0;
  if (bar > 0) {
    FB.fill(0, 0, bar * W);
    FB.fill(0, (H - bar) * W, H * W);
  }
  for (let y = bar; y < H - bar; y++) {
    const vy = (y - H / 2) / (H / 2);
    for (let x = 0; x < W; x++) {
      const vx = (x - W / 2) / (W / 2),
        r = vx * vx * 0.8 + vy * vy * 0.9 - 0.55;
      if (r <= 0) continue;
      const l = (r * DT * 3.2 + BAY[((y & 3) << 2) | (x & 3)]) | 0;
      if (l > 0) {
        const i = y * W + x;
        FB[i] = DKX[Math.min(2, l)][FB[i]];
      }
    }
  }
}
// depth for every pixel (walls, floor rows, sprites), then the air: how thick, what colour, and which lamps glow in it
function walkPost() {
  const CEh = (CUR.ceil || 1) - CHt,
    far = CUR.ceil > 1 ? 90 : 40;
  for (let y = 0; y < H; y++) {
    const dy = y - HZ,
      rdr = dy > 0 ? (CHt * FV) / dy : dy < 0 ? (CEh * FV) / -dy : far,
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
  const A = CUR.air || {};
  POST.fog = A.fog != null ? A.fog : 0.32;
  POST.dens = A.dens || (CUR.ceil > 1 ? 0.035 : 0.075);
  POST.fc = A.fc || (CUR.ceil > 1 ? [44, 40, 70] : [34, 46, 64]);
  const lc = A.lc || [255, 196, 140],
    hs = [];
  for (const L of LAMPS) {
    const dx = L.x - CX,
      dy = L.y - CY;
    if (dx * dx + dy * dy > (CUR.ceil > 1 ? 900 : 256)) continue;
    const q = proj3(L.x, L.y, L.z != null ? L.z : Math.min(0.93, (CUR.ceil || 1) - 0.07));
    if (!q || q[2] < 0.25) continue;
    const R0 = Math.min(46, (((A.hr || 0.55) * FV) / q[2]) * Math.min(1.4, 0.5 + L.r / 6));
    if (q[0] < -R0 * 3 || q[0] > W + R0 * 3 || q[1] < -R0 * 3 || q[1] > H + R0 * 3) continue;
    const col = L.c || lc,
      i = (((A.hi || 0.3) * Math.min(1.3, L.i) * (L.fl ? flick : 1)) / (1 + q[2] * 0.06)) * Math.min(1, 0.35 + q[2] * 0.3),
      h = { x: q[0], y: q[1], z: q[2], r: R0, i, c: col };
    // a cone of light falling from the lamp to the deck, seen in the dusty air
    if (CUR.ceil <= 1 && L.cone !== false) {
      const g = proj3(L.x, L.y, 0);
      if (g && g[1] > q[1] + 4)
        h.cone = { yb: g[1], xb: g[0], wt: (0.12 * FV) / q[2], wb: (Math.min(L.r * 0.32, 0.75) * FV) / g[2] };
    }
    hs.push(h);
  }
  hs.sort((a, b) => a.z - b.z);
  POST.halos = hs.slice(0, 14);
}
function proj3(x, y, z) {
  const rx = x - CX,
    ry = y - CY,
    tY = INV * (-PY * rx + PX * ry);
  if (tY < 0.04) return null;
  return [(W / 2) * (1 + (INV * (DY * rx - DX * ry)) / tY), HZ + ((CHt - z) * FV) / tY, tY];
}
function drawPart(pt, front) {
  const q = proj3(pt.x, pt.y, pt.z);
  if (!q || q[2] > 8) return;
  const sx = q[0] | 0,
    sy = q[1] | 0,
    n = pt.sz ? Math.max(1, Math.round((pt.sz * 1.6) / q[2])) : q[2] < 0.8 ? 3 : q[2] < 1.8 ? 2 : 1,
    iz = 1 / q[2];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const X = sx + x,
        Y = sy + y;
      if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
      const i = Y * W + X;
      if (!front && iz <= ZBUF[i]) continue;
      FB[i] = pt.c;
    }
}
function drawSprite(it) {
  const { spr, tY, tX } = it;
  if (tY < 0.15) return null;
  const scx = (W / 2) * (1 + tX / tY),
    unit = FV / tY,
    hh = it.h * unit * (it.sq || 1),
    ww = (it.h * unit * spr.w) / spr.h,
    floorY = HZ + CHt * unit,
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
    pts.push([(W / 2) * (1 + tX / tY), HZ + (CHt * FV) / tY, 1 / tY]);
  }
  let a = 1e9,
    b = -1e9;
  for (const p of pts) {
    if (p[1] < a) a = p[1];
    if (p[1] > b) b = p[1];
  }
  const y0 = Math.max(0, Math.ceil(a - 0.5)),
    y1 = Math.min(H - 1, Math.floor(b - 0.5)),
    n = pts.length;
  for (let y = y0; y <= y1; y++) {
    const sy = y + 0.5;
    let xl = 1e9,
      xr = -1e9,
      zl = 0;
    for (let i = 0; i < n; i++) {
      const p = pts[i],
        q = pts[(i + 1) % n];
      if ((p[1] <= sy && q[1] > sy) || (q[1] <= sy && p[1] > sy)) {
        const t = (sy - p[1]) / (q[1] - p[1]),
          x = p[0] + t * (q[0] - p[0]),
          z = p[2] + t * (q[2] - p[2]);
        if (x < xl) {
          xl = x;
          zl = z;
        }
        if (x > xr) xr = x;
      }
    }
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

// ===== stealth and melee: detection meters, spotting and calling it in, noise, takedowns, strikes, and the icons over heads =====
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

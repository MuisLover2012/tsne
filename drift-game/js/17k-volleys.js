// ===== enemy guns at the helm: a bullet hell of patterns, one list per ship type (content/space/ship-types.js) =====
// Each enemy ship carries guns (e.guns, from its type): each gun is a pattern (PATTERNS) with its own numbers and its
// own cooldown. A gun fires while you're in range and in sight; "nose" guns only while you're in the ship's nose cone,
// the rest (turrets, pods) any way it points. "charge" guns glow and hum for a moment first, so you can read them.
// A fight's danger (e.danger: 1, more on later fights) adds bolts and shortens the waits. Bolts are SLUGS (17a): they
// glow as orbs you can read at any range, each pattern its own colour; a few have a tick of their own (homing, flak
// that bursts, mines that drift). Only your runner's middle is hit (SHIP.core) and a hit takes one plate (17w shipHit); after it
// the next ones pass through you for a moment (SHIP.mercy). Close passes are grazes (17i). A roll timed into any of it is
// a perfect boost (17i, 15j).
const VOLLEY = {
  far: 260, // orbs drawn out to here
  range: 190, // a gun's reach unless it says
  near: 5, // no gun fires closer than this: a bolt you had no time to see is not a dodge
  blind: 0.45, // a ship outside your view fires this much slower, and nothing heavy
  heavies: 2, // most ships winding up or firing a heavy pattern at once, so you can read what comes
  fanWind: 0.25, // a fan is a light attack: a short flash, then its bursts
  // the heavy ones: [seconds winding up (a gun's own `charge` first), seconds open after it]
  heavy: {
    sweep: [0.5, 0.9],
    wall: [0.8, 1.4],
    ring: [0.7, 1.4],
    spiral: [0.8, 1.8],
    lance: [1, 1.6],
    mines: [0.5, 0.9],
    flak: [0.6, 1],
    homing: [0.7, 1.2],
    salvo: [0.9, 1.4],
  },
  tempo: 1.7, // every gun's cooldown runs this much faster than its type says: there is always something to weave through
  rgb: {
    fan: [255, 80, 70],
    ring: [255, 70, 190],
    spiral: [255, 170, 60],
    wall: [120, 220, 255],
    lance: [200, 255, 255],
    mine: [150, 255, 120],
    flak: [255, 230, 90],
    homing: [210, 120, 255],
    salvo: [255, 90, 70],
  },
};
// one bolt from a ship at m along dir at speed; o: what else it carries (dmg, rgb, life, tick)
function boltFrom(m, dir, speed, o = {}) {
  const s = {
    x: m[0],
    y: m[1],
    z: m[2],
    vx: dir[0] * speed, // (not its ship's own speed too: every pattern keeps its shape and its pace)
    vy: dir[1] * speed,
    vz: dir[2] * speed,
    life: o.life || Math.min(9, SHIP.boltLife * (SHIP.bolt / speed)),
    c: 18,
    len: 1.6,
    big: true,
    dmg: o.dmg,
    rgb: o.rgb || VOLLEY.rgb.fan,
    orb: true,
    hit: slugHitsYou,
    by: VOLLEY.by, // the ship that fired it (17w)
  };
  if (o.tick) s.tick = o.tick;
  SLUGS.push(s);
  return s;
}
// the line from m to you (led by lead: 0 straight at you, 1 where you'll be at speed) and two directions square to it
function aimFrame(m, speed, lead = 0.9) {
  const t = Math.hypot(SH.x - m[0], SH.y - m[1], SH.z - m[2]) / speed,
    aim = norm3([SH.x + SH.vx * t * lead - m[0], SH.y + SH.vy * t * lead - m[1], SH.z + SH.vz * t * lead - m[2]]),
    a = norm3(cross3(aim, Math.abs(aim[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
  return [aim, a, cross3(aim, a)];
}
// a direction c and s radians off aim, along a and b
const offAim = (aim, a, b, c, s) =>
  norm3([aim[0] + a[0] * c + b[0] * s, aim[1] + a[1] * c + b[1] * s, aim[2] + a[2] * c + b[2] * s]);
// a ship under half its hull fights harder: wider fans, sooner
const enraged = e => e.hull < e.max * 0.5;
// how many bolts at this danger
const dense = (e, n) => Math.max(1, Math.round(n * (1 + ((e.danger || 1) - 1) * 0.6)));
// where a gun fires from: its turret (swung by 17g poseShips), else the nose
function gunMuzzle(e, g) {
  if (g.turret && e.M.anim && e.M.anim.turret) {
    const p = e.M.anim.turret.p;
    return toWorld([e.x, e.y, e.z], e.B, [p[0] + Math.cos(e.turA || 0) * 2.6, p[1] + Math.sin(e.turA || 0) * 2.6, p[2] + 0.1]);
  }
  return toWorld([e.x, e.y, e.z], e.B, [g.at ?? 3, 0, 0]);
}

// the patterns: each fires once (fire), or runs a while after it starts (run: called every frame until it's done)
const PATTERNS = {
  // n bolts side by side across your path, wider once it is under half its hull (n2); a burst fires it several times
  fan: {
    fire(e, g, m) {
      const n = dense(e, enraged(e) && g.n2 ? g.n2 : g.n),
        sp = g.speed || SHIP.bolt,
        [aim0] = aimFrame(m, sp, 0.95),
        miss = 0.02 * (1.2 - e.skill * 0.4), // true enough that holding your line gets you hit
        aim = norm3(aim0.map(v => v + (Math.random() - 0.5) * miss)),
        side = norm3(cross3(aim, e.B.u));
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * (g.gap || 0.04);
        boltFrom(m, norm3([aim[0] + side[0] * o, aim[1] + side[1] * o, aim[2] + side[2] * o]), sp, { dmg: g.dmg });
      }
      e.flash = Math.max(e.flash, 0.04);
    },
  },
  // a stream hosed across your path, from one side to the other
  sweep: {
    run(e, g, m, u, k) {
      const n = dense(e, g.n);
      if (Math.floor(u * n) === Math.floor(k * n) && u > 0) return;
      const [aim] = aimFrame(m, SHIP.bolt, 0),
        side = norm3(cross3(aim, e.B.u)),
        o = (u * 2 - 1) * (g.arc || 0.3) * (e.gunS || 1);
      boltFrom(m, norm3([aim[0] + side[0] * o, aim[1] + side[1] * o, aim[2] + side[2] * o]), SHIP.bolt, { dmg: g.dmg });
    },
  },
  // a square block of slow bolts with one hole in it to fly through
  wall: {
    fire(e, g, m) {
      const n = dense(e, g.n),
        sp = g.speed || 50,
        [aim, a, b] = aimFrame(m, sp),
        h = g.hole || 2,
        hx = (Math.random() * (n - h)) | 0,
        hy = (Math.random() * (n - h)) | 0;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++)
          if (!(i >= hx && i < hx + h && j >= hy && j < hy + h))
            boltFrom(m, offAim(aim, a, b, (i - (n - 1) / 2) * g.gap, (j - (n - 1) / 2) * g.gap), sp, {
              dmg: g.dmg,
              rgb: VOLLEY.rgb.wall,
            });
    },
  },
  // rings of slow bolts round one at your middle (each ring half a step round from the last)
  ring: {
    fire(e, g, m) {
      const sp = g.speed || 55,
        [aim, a, b] = aimFrame(m, sp),
        o = { dmg: g.dmg, rgb: VOLLEY.rgb.ring };
      boltFrom(m, aim, sp, o);
      g.n.forEach((n0, k) => {
        const n = dense(e, n0);
        for (let i = 0; i < n; i++) {
          const th = ((i + k * 0.5) / n) * Math.PI * 2;
          boltFrom(m, offAim(aim, a, b, Math.cos(th) * g.r[k], Math.sin(th) * g.r[k]), sp, o);
        }
      });
    },
  },
  // arms of bolts wheeling round the line to you, each set of arms turning its own way (a cross is 4 arms, r 0)
  spiral: {
    run(e, g, m, u, k) {
      const rate = g.rate * (e.danger || 1),
        t = u * g.len;
      if (Math.floor(t * rate) === Math.floor(k * g.len * rate) && u > 0) return;
      const [aim, a, b] = aimFrame(m, g.speed),
        o = { dmg: g.dmg, rgb: VOLLEY.rgb.spiral };
      g.arms.forEach((n, j) => {
        for (let i = 0; i < n; i++) {
          const th = t * g.spin[j] + (i / n) * Math.PI * 2;
          boltFrom(m, offAim(aim, a, b, Math.cos(th) * g.r[j], Math.sin(th) * g.r[j]), g.speed, o);
        }
      });
    },
  },
  // a rail shot: after its charge, a fast line of bolts straight down where you were (dodge sideways as it fires)
  lance: {
    run(e, g, m, u, k) {
      const n = g.n;
      if (Math.floor(u * n) === Math.floor(k * n) && u > 0) return;
      if (!e.lanceAim) e.lanceAim = aimFrame(m, g.speed, 0.3)[0];
      boltFrom(m, e.lanceAim, g.speed, { dmg: g.dmg, rgb: VOLLEY.rgb.lance });
      if (u >= 1 - 1 / n) e.lanceAim = null;
    },
  },
  // slow mines thrown out in a cloud between you: they drift, slowing, and sit there a long while
  mines: {
    fire(e, g, m) {
      const n = dense(e, g.n),
        [aim, a, b] = aimFrame(m, g.speed, 0.6);
      for (let i = 0; i < n; i++) {
        const th = Math.random() * Math.PI * 2,
          r = Math.random() * g.spread;
        boltFrom(m, offAim(aim, a, b, Math.cos(th) * r, Math.sin(th) * r), g.speed * (0.6 + Math.random() * 0.8), {
          dmg: g.dmg,
          rgb: VOLLEY.rgb.mine,
          life: g.life,
          tick: mineTick,
        });
      }
    },
  },
  // flak shells: slow, and each bursts into a ring of bolts after a moment or once it's near you
  flak: {
    fire(e, g, m) {
      const n = dense(e, g.n),
        [aim, a, b] = aimFrame(m, g.speed, 0.8);
      for (let i = 0; i < n; i++) {
        const s = boltFrom(m, offAim(aim, a, b, (Math.random() - 0.5) * 0.15, (Math.random() - 0.5) * 0.15), g.speed, {
          dmg: g.dmg,
          rgb: VOLLEY.rgb.flak,
          tick: flakTick,
        });
        Object.assign(s, { pop: g.pop * (0.8 + Math.random() * 0.4), bits: dense(e, g.bits), from: e, len: 3 });
      }
    },
  },
  // seekers let go side by side: they chase you for seconds, and lose you if you roll through them
  salvo: {
    fire(e, g) {
      for (let k = 0; k < g.n; k++) {
        const s = newSeeker(toWorld([e.x, e.y, e.z], e.B, [0, (k - (g.n - 1) / 2) * 1.5, 0.8]), e, SH, false);
        s.dmg = SHIP.salvoDmg;
        SF.seekers.push(s);
      }
      sfx("alert", 0.6);
    },
  },
  // slow orbs that turn after you for a few seconds
  homing: {
    fire(e, g, m) {
      const n = dense(e, g.n),
        [aim, a, b] = aimFrame(m, g.speed, 0);
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2,
          s = boltFrom(m, offAim(aim, a, b, Math.cos(th) * 0.3, Math.sin(th) * 0.3), g.speed, {
            dmg: g.dmg,
            rgb: VOLLEY.rgb.homing,
            life: g.life,
            tick: homeTick,
          });
        s.turn = g.turn;
      }
    },
  },
};
// a mine slowing to a drift
function mineTick(s, dt) {
  const k = 1 - Math.min(1, dt * 0.8);
  s.vx *= k;
  s.vy *= k;
  s.vz *= k;
}
// a flak shell: bursts into a ring once its fuse runs out or it's close to you
function flakTick(s, dt) {
  s.pop -= dt;
  if (s.pop > 0 && Math.hypot(SH.x - s.x, SH.y - s.y, SH.z - s.z) > 14) return;
  s.life = 0;
  const v = norm3([s.vx, s.vy, s.vz]),
    a = norm3(cross3(v, Math.abs(v[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0])),
    b = cross3(v, a);
  for (let i = 0; i < s.bits; i++) {
    const th = (i / s.bits) * Math.PI * 2,
      d = [
        a[0] * Math.cos(th) + b[0] * Math.sin(th),
        a[1] * Math.cos(th) + b[1] * Math.sin(th),
        a[2] * Math.cos(th) + b[2] * Math.sin(th),
      ];
    boltFrom([s.x, s.y, s.z], d, 26, { dmg: s.dmg, rgb: VOLLEY.rgb.flak, life: 1.6 });
  }
  sparkAt(s.x, s.y, s.z, 8, 20, 6, 0.3);
  if (Math.hypot(SH.x - s.x, SH.y - s.y, SH.z - s.z) < 90) sfx("hitb", 0.3);
}
// a homing orb turning toward you (its speed kept)
function homeTick(s, dt) {
  const sp = Math.hypot(s.vx, s.vy, s.vz),
    to = norm3([SH.x - s.x, SH.y - s.y, SH.z - s.z]),
    k = Math.min(1, dt * s.turn),
    v = norm3([s.vx / sp + (to[0] - s.vx / sp) * k, s.vy / sp + (to[1] - s.vy / sp) * k, s.vz / sp + (to[2] - s.vz / sp) * k]);
  s.vx = v[0] * sp;
  s.vy = v[1] * sp;
  s.vz = v[2] * sp;
}

// one frame of a ship's guns: each counts down; when one's ready and you're in reach, it charges (if it does) and fires
function gunsTick(e, dt, d, off) {
  VOLLEY.by = e;
  if (e.stagT > 0 || e.hold > TIME) return void (e.gunRun = null); // (hold: it waits for your answer, 18z)
  const me = [SH.x, SH.y, SH.z];
  // a pattern running (a sweep, spiral or lance) or charging holds the ship's other guns
  if (e.gunRun) {
    const r = e.gunRun,
      g = e.guns[r.i],
      P = PATTERNS[g.p],
      done = () => ((e.gunRun = null), openUp(e, g.open ?? VOLLEY.heavy[g.p][1])); // spent: your moment (17t)
    if (r.charge > 0) {
      r.charge -= dt;
      e.flash = Math.max(e.flash, 0.06);
      if (Math.random() < dt * 30) sparkAt(...gunMuzzle(e, g), 1, 27, 3, 0.3, [e.vx, e.vy, e.vz]);
      if (r.charge <= 0 && P.fire) {
        P.fire(e, g, gunMuzzle(e, g));
        gunSound(g, d);
        done();
      }
      return;
    }
    const k = r.t / (g.len || 0.8);
    r.t += dt;
    const u = Math.min(1, r.t / (g.len || 0.8));
    P.run(e, g, gunMuzzle(e, g), u, k);
    if (u >= 1) done();
    return;
  }
  if (e.openT > 0) return;
  e.gt = e.gt || e.guns.map(g => g.cd[0] * (0.5 + Math.random()));
  const seen = clearLine([e.x, e.y, e.z], me),
    inSight = dot3(norm3([e.x - SH.x, e.y - SH.y, e.z - SH.z]), (SH.A || SH.B).f) > 0.3;
  for (let i = 0; i < e.guns.length; i++) {
    const g = e.guns[i];
    e.gt[i] -=
      dt * VOLLEY.tempo * (e.danger || 1) * (g.locked && enraged(e) ? 1.4 : 1) * bigFound() * (inSight ? 1 : VOLLEY.blind);
    if (e.gt[i] > 0 || d > (g.range || VOLLEY.range) || d < VOLLEY.near || !seen || (g.nose && off > SHIP.enemyCone)) continue;
    if (VOLLEY.heavy[g.p] && !inSight) continue; // nothing big from where you can't see it
    if (VOLLEY.heavy[g.p] && SF.foes.filter(f => f.gunRun && !f.dead).length >= VOLLEY.heavies) continue; // others are at it
    e.gt[i] = g.cd[0] + Math.random() * (g.cd[1] - g.cd[0]);
    const P = PATTERNS[g.p];
    if (VOLLEY.heavy[g.p]) {
      const wind = g.charge || VOLLEY.heavy[g.p][0];
      e.gunRun = { i, t: 0, charge: wind, wind };
      e.gunS = Math.random() < 0.5 ? -1 : 1;
      if (d < 150) sfx("alert", 0.3);
      return;
    }
    for (let b = 0; b < (g.burst || 1); b++) e.burstQ = (e.burstQ || []).concat({ i, t: VOLLEY.fanWind + b * 0.1 });
    e.flash = Math.max(e.flash, 0.12);
  }
  // bursts: the same gun again a beat later
  if (e.burstQ && e.burstQ.length) {
    for (const q of e.burstQ) q.t -= dt;
    for (const q of e.burstQ.filter(q => q.t <= 0)) {
      PATTERNS[e.guns[q.i].p].fire(e, e.guns[q.i], gunMuzzle(e, e.guns[q.i]));
      gunSound(e.guns[q.i], d);
    }
    e.burstQ = e.burstQ.filter(q => q.t > 0);
  }
}
// a pattern's colour, for its bolts' owner to glow in
const patternColour = g => VOLLEY.rgb[g.p === "mines" ? "mine" : g.p] || VOLLEY.rgb.fan;
// a gun's report, close enough to hear
function gunSound(g, d) {
  if (d < 120) sfx("egun", g.p === "fan" ? 0.2 : 0.45);
}

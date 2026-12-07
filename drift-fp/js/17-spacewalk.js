// ===== spacewalk =====
// always seen from behind: a suited figure with a pack of thrusters, the camera trailing it
const turnUp = q => {
  const f = v => [v[0], v[2], -v[1]];
  for (const o of q) {
    o.v = o.v.map(f);
    o.n = f(o.n);
  }
  return q;
};
function suitQuads() {
  const q = [],
    t = [];
  loft(
    t,
    OCT,
    [
      [-0.42, 0.24, 0.17],
      [-0.1, 0.3, 0.2],
      [0.28, 0.33, 0.22],
      [0.44, 0.2, 0.15],
    ],
    alt(12, 13),
  );
  loft(
    t,
    RND,
    [
      [0.44, 0.05, 0.05],
      [0.52, 0.18, 0.18],
      [0.66, 0.21, 0.21],
      [0.8, 0.17, 0.17],
      [0.87, 0.04, 0.04],
    ],
    12,
  );
  q.push(...turnUp(t));
  box(q, 0, 0.66, 0.15, 0.26, 0.14, 0.08, 10, 1);
  box(q, 0, 0.1, -0.31, 0.46, 0.62, 0.22, 14);
  box(q, 0, 0.42, -0.31, 0.5, 0.08, 0.24, 3);
  for (const s of [-1, 1]) {
    box(q, s * 0.15, -0.18, -0.43, 0.1, 0.1, 0.04, 11, 1, 0, 32);
    box(q, s * 0.4, 0.05, 0.02, 0.14, 0.56, 0.15, 13);
    box(q, s * 0.41, -0.28, 0.04, 0.13, 0.12, 0.14, 15);
    box(q, s * 0.4, 0.32, 0, 0.18, 0.1, 0.18, 3);
    box(q, s * 0.13, -0.8, 0, 0.17, 0.76, 0.18, 13);
    box(q, s * 0.13, -1.22, 0.04, 0.18, 0.12, 0.24, 15);
  }
  box(q, 0, 0.18, 0.22, 0.14, 0.1, 0.04, 5, 1);
  box(q, 0, -0.42, 0, 0.5, 0.1, 0.32, 15);
  return q;
}
const SUITM = mesh(suitQuads(), [0, 0, 0], null, 300, 2),
  EVACAM = { p: null };
// Unchained sentries wear the same suit in their red
const SENTQ = suitQuads().map(o => ({
  ...o,
  col: o.col === 12 ? 13 : o.col === 13 ? 14 : o.col === 10 ? 2 : o.col === 3 ? 2 : o.col,
  em: o.col === 10 ? 1 : o.em,
}));
let SUIT = { p: [0, 0, 0], v: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1] },
  EVAE = [],
  EBOLTS = [],
  PBOLTS = [],
  EVAFP = true; // EVAFP: seen from inside your own helmet
// first person out there: your gloved hand and pistol, built small and held low on the right
function evaGunQuads(supp) {
  const q = [],
    sc = (LOOK && LOOK.suit) || 9;
  box(q, 0.015, -0.155, 0.36, 0.17, 0.15, 0.22, sc);
  box(q, 0.015, -0.155, 0.47, 0.15, 0.135, 0.02, 14); // suit sleeve and its cuff ring
  box(q, 0, -0.095, 0.535, 0.105, 0.12, 0.14, 15);
  box(q, -0.045, -0.07, 0.6, 0.04, 0.05, 0.07, 14); // glove round the grip, thumb along the frame
  box(q, 0, -0.07, 0.565, 0.055, 0.12, 0.065, 15); // grip
  box(q, 0, 0.008, 0.66, 0.07, 0.07, 0.32, 15);
  box(q, 0, 0.046, 0.66, 0.05, 0.012, 0.3, 14);
  box(q, 0, -0.03, 0.69, 0.055, 0.035, 0.22, 0); // slide, its worn top edge, the frame under it
  for (let i = 0; i < 4; i++) box(q, 0.036, 0.01, 0.55 + i * 0.018, 0.006, 0.04, 0.008, 15); // grip serrations on the slide
  box(q, 0, 0.054, 0.79, 0.01, 0.012, 0.015, 5, 1);
  box(q, -0.018, 0.054, 0.535, 0.008, 0.012, 0.012, 5, 1);
  box(q, 0.018, 0.054, 0.535, 0.008, 0.012, 0.012, 5, 1); // glowing sights
  if (supp) {
    box(q, 0, 0.008, 0.92, 0.068, 0.068, 0.2, 15);
    box(q, 0, 0.008, 0.835, 0.074, 0.074, 0.02, 15);
    box(q, 0, 0.008, 1.015, 0.074, 0.074, 0.02, 15);
  } else box(q, 0, 0.008, 0.825, 0.035, 0.035, 0.03, 15);
  for (const o of q) o.v = o.v.map(v => [v[0] * 0.46, v[1] * 0.46, v[2] * 0.46 + 0.2]); // held small and a little further out
  return q;
}
let EVAGUN = null,
  EVAGS = -1;
// your visor's rim: darker towards the edges, a dark frame low in the corners, and a thin reflection on the glass
const HELM = new Uint8Array(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const nx = (x - W / 2) / (W * 0.56),
      ny = (y - H * 0.47) / (H * 0.6),
      r = Math.hypot(nx, ny * 1.05);
    let l = r < 0.86 ? 0 : Math.min(5, (r - 0.86) * 14);
    if (y > H * 0.78 && Math.abs(nx) > 0.62) l = Math.max(l, Math.min(5, (Math.abs(nx) - 0.62) * 20 + ((y - H * 0.78) / H) * 24));
    HELM[y * W + x] = l | 0;
  }
const SDUST = Array.from({ length: 90 }, () => ({ p: [0, 0, 0], c: Math.random() < 0.25 ? 13 : 14, init: false }));
const HATCH_L = [7.6, 0, -6];
function goEVA(at) {
  MODE = "eva";
  EVACAM.p = null;
  for (const d of SDUST) d.init = false;
  SUIT.dcd = 0;
  SUIT.dash = 0;
  EVAE = [];
  EBOLTS = [];
  PBOLTS = [];
  setPrompt(null);
  S.o2 = S.o2max = (has("s2") ? 135 : 90) + (cyOn("ironlung") ? 60 : 0);
  S.evaAt = at || "courier";
  if (S.evaAt === "pro") {
    S.f.pro = Math.max(S.f.pro, 2);
    S.f.proAlarm = 0;
    S.o2 = S.o2max = S.o2max + 110;
    const st = add(WRECK_HATCH(), mul(norm(sub(VIGIL.pos, WRECK_HATCH())), 7));
    SUIT = { p: st, v: [0, 0, 0], ...basis(sub(VIGIL.pos, st), VIGIL.u) };
    CAM = SUIT;
    spawnSentries();
    toast(
      "You haul yourself out through the breach. No sound but your own breath.<br><small>The Vigil's maintenance lock is under her stern. Her sentries carry lamps: stay out of the light, and use the wreckage for cover. Shift boosts.</small>",
      6,
    );
    snd("door");
    return;
  }
  SKIFF.pos = CAM.p.slice();
  SKIFF.f = CAM.f.slice();
  SKIFF.r = CAM.r.slice();
  SKIFF.u = CAM.u.slice();
  const goal = S.evaAt === "yard" ? (nearSalv(CAM.p) || { s: { p: YARD } }).s.p : toW(COURIER, HATCH_L);
  const start = add(add(SKIFF.pos, mul(norm(sub(goal, SKIFF.pos)), 12)), mul(SKIFF.u, 2));
  const b = basis(sub(goal, start), CAM.u);
  SUIT = { p: start, v: [0, 0, 0], ...b };
  CAM = SUIT;
  toast("You push off from the skiff. Every breath fogs the visor.", 2.5);
  snd("door");
}
// three sentries glide along the Vigil's hull, stop, and sweep their lamps around
function spawnSentries() {
  EVAE = [
    [
      [13, 4, -24],
      [13, 6, 16],
    ],
    [
      [-15, -3, -8],
      [-16, 8, 16],
    ],
    [
      [6, -14, -12],
      [-7, -12, -32],
    ],
  ].map((path, i) => {
    const pts = path.map(v => toW(VIGIL, v));
    return {
      p: pts[0].slice(),
      v: [0, 0, 0],
      f: norm(sub(pts[1], pts[0])),
      base: norm(sub(pts[1], pts[0])),
      pts,
      pi: 1,
      hp: 2,
      sus: 0,
      dead: false,
      cd: 1,
      wait: 0,
      i,
      m: mesh(SENTQ, pts[0].slice(), null, 300, 2),
    };
  });
}
// a straight line of sight is blocked by the Vigil's hull or the wreck
function hullBlocks(a, b) {
  if (S.evaAt === "pro") {
    const ab = sub(b, a),
      L2 = dot(ab, ab) || 1;
    for (const d of proDebris()) {
      const t = clamp(dot(sub(d.m.pos, a), ab) / L2, 0, 1);
      if (len(sub(add(a, mul(ab, t)), d.m.pos)) < d.r) return true;
    }
  }
  for (let k = 1; k < 10; k++) {
    const p = lerp3(a, b, k / 10),
      l = invW(VIGIL, p);
    if (Math.abs(l[0]) < 7 && Math.abs(l[1]) < 5.6 && Math.abs(l[2]) < 29) return true;
    const w = invW(RUN_F, p);
    if (Math.abs(w[0]) < 3.5 && Math.abs(w[1]) < 3 && Math.abs(w[2] - 9) < 8) return true;
  }
  return false;
}
function evaAlarm() {
  if (S.f.proAlarm) return;
  S.f.proAlarm = 1;
  for (const e of EVAE) if (!e.dead) e.sus = 1;
  sfx("alert");
  toast("Spotted! The sentries open fire.<br><small>Whoever is inside the Vigil knows you are coming now.</small>", 3.5);
}
function evaDown() {
  toast("Everything goes white... You come to on the cabin deck, gasping. Try again.", 4);
  S.hp = S.maxHp;
  proWake(true);
}
function sentryTick(dt) {
  const al = S.f.proAlarm;
  for (const e of EVAE) {
    const m = e.m;
    if (e.dead) {
      e.p = add(e.p, mul(e.v, dt));
      m.pos = e.p;
      rollB(m, dt * 0.9);
      yawB(m, dt * 0.4);
      continue;
    }
    const to = sub(SUIT.p, e.p),
      d = len(to),
      dn = mul(to, 1 / (d || 1));
    if (al) {
      e.f = norm(add(e.f, mul(sub(dn, e.f), Math.min(1, dt * 3))));
      e.cd -= dt;
      const want = d > 26 ? 3 : d < 12 ? -3 : 0;
      e.p = add(e.p, mul(dn, want * dt));
      if (e.cd <= 0 && d < 75 && !hullBlocks(e.p, SUIT.p)) {
        e.cd = 1.2 + Math.random() * 0.9;
        EBOLTS.push({ p: add(e.p, mul(e.f, 0.8)), v: mul(norm(add(to, mul(SUIT.v, d / 45))), 45), l: 3 });
        sfx("egun", clamp(1.2 - d / 60, 0.25, 0.8));
      }
    } else {
      const t = e.pts[e.pi],
        tt = sub(t, e.p),
        td = len(tt);
      if (e.wait > 0) {
        e.wait -= dt;
        e.f = rotAx(e.base, VIGIL.u, Math.sin(TIME * 0.55 + e.i * 2) * 1.1);
      } else if (td < 1) {
        e.wait = 3 + e.i;
        e.base = norm(tt.some(Math.abs) ? tt : e.f);
        e.pi = 1 - e.pi;
      } else {
        e.p = add(e.p, mul(tt, Math.min(1, (2.4 * dt) / td)));
        e.f = norm(add(e.f, mul(sub(norm(tt), e.f), Math.min(1, dt * 2))));
      }
      // the lamp: a cone ahead of them. Close and in the middle of it you're seen fast; at the edge, slowly
      const c = dot(e.f, dn);
      if (d < 50 && c > 0.8 && !hullBlocks(e.p, SUIT.p)) {
        const was = e.sus;
        e.sus += dt * (1.6 * (1 - d / 50) + 0.3) * (SUIT.boost ? 1.5 : 1) * (((c - 0.8) / 0.2) * 0.6 + 0.4);
        if (was < 0.3 && e.sus >= 0.3) sfx("sus");
      } else e.sus = Math.max(0, e.sus - dt * 0.12);
      if (e.sus >= 1) evaAlarm();
    }
    const b = basis(e.f, VIGIL.u);
    m.pos = e.p;
    m.f = b.f;
    m.r = b.r;
    m.u = b.u;
  }
  for (let i = EBOLTS.length - 1; i >= 0; i--) {
    const b = EBOLTS[i];
    b.p = add(b.p, mul(b.v, dt));
    b.l -= dt;
    if (b.l <= 0) {
      EBOLTS.splice(i, 1);
      continue;
    }
    if (len(sub(b.p, SUIT.p)) < 1.1) {
      EBOLTS.splice(i, 1);
      S.hp--;
      hurtFlash();
      snd("hurt");
      rumble(250, 0.9, 0.5);
      if (S.hp <= 0) return evaDown();
    }
  }
}
// your pistol works in vacuum: no sound but the click in your helmet. Anyone looking sees the flash
function evaShoot() {
  if (S.evaAt === "pro" && !S.f.proGun) return;
  if (S.mag <= 0) {
    if (S.res > 0) {
      const n = Math.min(MAGN(), S.res);
      S.res -= n;
      S.mag = n;
      sfx("reload");
      SUIT.cd = 1;
    } else sfx("empty");
    return;
  }
  S.mag--;
  SUIT.cd = 0.22;
  SUIT.rec = 1;
  sfx(S.supp ? "sgun" : "gun", 0.35);
  const g =
      EVAFP && EVAGUN
        ? toW(EVAGUN, [0, 0.004, (S.supp ? 1.05 : 0.86) * 0.46 + 0.2])
        : add(add(SUIT.p, mul(SUIT.r, 0.45)), mul(SUIT.f, 0.5)),
    aim = add(EVACAM.cp || SUIT.p, mul(EVACAM.cf || SUIT.f, 90)),
    dir = norm(sub(aim, g));
  PBOLTS.push({ p: g, v: add(mul(dir, 140), SUIT.v), l: 1 });
  for (let i = 0; i < 4; i++)
    PARTS.push({
      p: g.slice(),
      v: add(SUIT.v, mul(norm(add(dir, [Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5])), 6)),
      l: 0.12,
      c: 4,
    });
  for (const e of EVAE)
    if (!e.dead && !S.f.proAlarm) {
      const to = sub(SUIT.p, e.p),
        d = len(to);
      if (d < (S.supp ? 30 : 80) && dot(e.f, norm(to)) > 0.5 && !hullBlocks(e.p, SUIT.p))
        e.sus = Math.max(e.sus, S.supp ? 0.35 : 0.7);
    }
}
function evaHit(e, dir) {
  e.hp--;
  SUIT.hm = 0.25;
  SUIT.hmk = e.hp <= 0;
  boom(e.p, 8, [2, 12, 4]);
  if (e.hp > 0) {
    if (!S.f.proAlarm) ((e.sus = 1), evaAlarm());
    return;
  }
  e.dead = true;
  e.v = mul(dir, 2.5);
  sfx("kill");
  for (const o of EVAE)
    if (!o.dead && !S.f.proAlarm) {
      const d = len(sub(o.p, e.p));
      if (d < 70 && dot(o.f, norm(sub(e.p, o.p))) > 0.4 && !hullBlocks(o.p, e.p)) {
        o.sus = Math.max(o.sus, 0.85);
        sfx("sus");
      }
    }
}
function evaMelee() {
  if (MODE !== "eva") return;
  let best = null,
    bd = 2.8;
  for (const e of EVAE)
    if (!e.dead) {
      const d = len(sub(e.p, SUIT.p));
      if (d < bd) {
        bd = d;
        best = e;
      }
    }
  if (!best) {
    sfx("dash");
    return;
  }
  best.hp = 1;
  evaHit(best, SUIT.f);
  sfx("takedown");
  rumble(250, 0.9, 0.5);
  toast(S.f.proAlarm ? "Takedown." : "Silent takedown. Their lamp tumbles away into the dark.", 1.6);
}
function stepSpaceParts(dv, dl) {
  for (let i = PARTS.length - 1; i >= 0; i--) {
    const p = PARTS[i];
    p.p = add(p.p, mul(p.v, dv));
    p.l -= dl;
    if (p.l <= 0) PARTS.splice(i, 1);
  }
}
function spinDebris(dt) {
  for (const d of DEBRIS) {
    yawB(d.m, d.sp * dt * 0.5);
    rollB(d.m, d.sp * dt * 0.3);
  }
}
function evaUp() {
  return S.evaAt === "pro" ? VIGIL.u : S.evaAt === "yard" ? [0, 1, 0] : SKIFF.u;
}
function updEVA(dt) {
  CAM = SUIT;
  document.body.classList.toggle("lowhp", S.hp <= Math.max(1, Math.floor(S.maxHp / 3)));
  yawB(SUIT, mdx * 0.0021 + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * 1.6 * dt);
  // looking up and down stops short of straight up or down (relative to the nearest big hull), like on foot. Going over the
  // top used to turn you upside down, and the righting below then spun you round
  {
    const U = evaUp(),
      el = Math.asin(clamp(dot(SUIT.f, U), -1, 1));
    pitchB(SUIT, clamp(mdy * 0.0021 + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * 1.6 * dt, el - 1.35, el + 1.35));
    // the suit rights itself: it rolls back level with that hull, so up stays up
    const err = Math.atan2(dot(SUIT.r, U), dot(SUIT.u, U));
    rollB(SUIT, -err * Math.min(1, dt * 2.2));
  }
  const a = [0, 0, 0];
  const th = (k, v, s) => {
    if (keys[k]) {
      a[0] += v[0] * s;
      a[1] += v[1] * s;
      a[2] += v[2] * s;
    }
  };
  th("KeyW", SUIT.f, 1);
  th("KeyS", SUIT.f, -1);
  th("KeyD", SUIT.r, 1);
  th("KeyA", SUIT.r, -1);
  th("Space", SUIT.u, 1);
  th("KeyC", SUIT.u, -1);
  th("ControlLeft", SUIT.u, -1);
  const thrust = len(a) > 0,
    boost = thrust && !!keys.ShiftLeft && S.o2 > 8;
  SUIT.boost = boost;
  // a hard sideways (or any way) burst from the shoulder jets: Alt, or B on a pad. For getting out of a lamp or a bolt's way
  SUIT.dcd = Math.max(0, (SUIT.dcd || 0) - dt);
  SUIT.dash = Math.max(0, (SUIT.dash || 0) - dt);
  SUIT.rec = Math.max(0, (SUIT.rec || 0) - dt * 6);
  SUIT.hm = Math.max(0, (SUIT.hm || 0) - dt);
  if (keys.AltLeft && SUIT.dcd <= 0 && S.o2 > 4) {
    const d = thrust ? norm(a) : mul(SUIT.r, SUIT.lastSide || 1);
    SUIT.v = add(SUIT.v, mul(d, 11));
    SUIT.dcd = 1.1;
    SUIT.dash = 0.35;
    S.o2 -= 2;
    sfx("dash");
    keys.AltLeft = false;
    for (let i = 0; i < 10; i++)
      PARTS.push({
        p: add(SUIT.p, mul(d, -0.4)),
        v: add(
          SUIT.v,
          mul(
            norm(add(mul(d, -1), [(Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6])),
            6 + Math.random() * 4,
          ),
        ),
        l: 0.3,
        c: Math.random() < 0.5 ? 12 : 11,
      });
  }
  if (keys.KeyD) SUIT.lastSide = 1;
  else if (keys.KeyA) SUIT.lastSide = -1;
  if (thrust) {
    const an = norm(a),
      acc = boost ? 20 : 12,
      vmax = boost ? 24 : 13;
    SUIT.v = add(SUIT.v, mul(an, acc * dt));
    // flight assist: drift you didn't ask for bleeds away, so turns bite instead of skating
    const along = dot(SUIT.v, an),
      side = sub(SUIT.v, mul(an, along));
    SUIT.v = sub(SUIT.v, mul(side, Math.min(1, dt * 2.2)));
    if (len(SUIT.v) > vmax) SUIT.v = mul(norm(SUIT.v), vmax + (len(SUIT.v) - vmax) * Math.exp(-dt * 3));
    if (Math.random() < (boost ? 1 : 0.7))
      for (const s2 of [-1, 1])
        PARTS.push({
          p: add(add(SUIT.p, mul(SUIT.r, s2 * 0.15)), add(mul(SUIT.u, -0.18), mul(SUIT.f, -0.45))),
          v: add(SUIT.v, mul(an, -(boost ? 7 : 3) - Math.random() * 2)),
          l: 0.25 + Math.random() * 0.2,
          c: boost ? (Math.random() < 0.5 ? 4 : 12) : Math.random() < 0.5 ? 11 : 12,
        });
    if (((TIME * (boost ? 11 : 7)) | 0) !== (SUIT.pt | 0)) {
      SUIT.pt = TIME * (boost ? 11 : 7);
      sfx("puff", boost ? 0.8 : 0.5);
    }
  } else SUIT.v = mul(SUIT.v, Math.max(0, 1 - dt * 1.8));
  SUIT.p = add(SUIT.p, mul(SUIT.v, dt));
  SUIT.cd = Math.max(0, (SUIT.cd || 0) - dt);
  if (((mouseDown && document.pointerLockElement) || keys.KeyJ) && SUIT.cd <= 0) evaShoot();
  for (let i = PBOLTS.length - 1; i >= 0; i--) {
    const b = PBOLTS[i];
    b.p = add(b.p, mul(b.v, dt));
    b.l -= dt;
    let hit = b.l <= 0;
    for (const e of EVAE)
      if (!hit && !e.dead && len(sub(b.p, e.p)) < 1.1) {
        hit = true;
        evaHit(e, norm(b.v));
      }
    if (hit) PBOLTS.splice(i, 1);
  }
  // hulls are solid
  if (S.evaAt === "yard") {
    const h = yardHit(SUIT.p);
    if (h) {
      SUIT.p = add(SUIT.p, mul(h.n, h.d));
      const vn = dot(SUIT.v, h.n);
      if (vn < 0) {
        SUIT.v = sub(SUIT.v, mul(h.n, vn * 1.3));
        snd("hit");
      }
    }
  }
  const solid = (m, hs, oz) => {
    const e = invW(m, SUIT.p);
    e[2] -= oz;
    if (Math.abs(e[0]) < hs[0] && Math.abs(e[1]) < hs[1] && Math.abs(e[2]) < hs[2]) {
      const pen = [hs[0] - Math.abs(e[0]), hs[1] - Math.abs(e[1]), hs[2] - Math.abs(e[2])],
        i = pen.indexOf(Math.min(...pen)),
        ax = [m.r, m.u, m.f][i],
        sg = Math.sign(e[i]) || 1;
      SUIT.p = add(SUIT.p, mul(ax, sg * pen[i]));
      const vn = dot(SUIT.v, ax);
      if (vn * sg < 0) {
        SUIT.v = sub(SUIT.v, mul(ax, vn * 1.3));
        snd("hit");
      }
    }
  };
  if (S.evaAt === "pro") {
    solid(VIGIL, [8, 6.6, 30], 0);
    solid(RUN_F, [4, 3.5, 9], 9);
    solid(TITHE, [4.2, 3, 9], 0);
    debTick(dt);
    for (const d of proDebris()) {
      const o = sub(SUIT.p, d.m.pos),
        l = len(o),
        rr = d.r + 0.5;
      if (l < rr && l > 0) {
        const n = mul(o, 1 / l);
        SUIT.p = add(d.m.pos, mul(n, rr));
        const vn = dot(SUIT.v, n);
        if (vn < 0) {
          SUIT.v = sub(SUIT.v, mul(n, vn * 1.3));
          snd("hit");
        }
      }
    }
    sentryTick(dt);
    if (MODE !== "eva") return;
  } else if (S.evaAt !== "yard") solid(COURIER, [8, 6, 25], 0);
  spinDebris(dt);
  yardTick(dt);
  S.o2 -= dt * (1 + (thrust ? 0.3 : 0) + (boost ? 1.8 : 0));
  if (S.o2 <= 0) {
    if (S.evaAt === "pro") {
      toast("Your O2 alarm screams. You claw your way back through the breach.", 4);
      useLevel(getLevel("wreck"));
      goWalk(1.8, 3.5, 0);
      return;
    }
    toast("Your O2 alarm screams. You barely make it back to the skiff.", 4);
    goFly("eva");
    return;
  }
  const hp = toW(COURIER, HATCH_L),
    dh = len(sub(hp, SUIT.p)),
    ds = len(sub(SKIFF.pos, SUIT.p));
  const ns = S.evaAt === "yard" ? nearSalv(SUIT.p) : null;
  if (S.evaAt === "pro") {
    const vh = len(sub(VIGIL_HATCH(), SUIT.p)),
      vl = len(sub(VIGIL_LOCK(), SUIT.p)),
      wh = len(sub(WRECK_HATCH(), SUIT.p));
    if (vh < 5) setPrompt("Crack the maintenance lock and slip inside", enterVigil);
    else if (vl < 8)
      setPrompt("The main airlock", () =>
        toast(
          "The Red Tithe is clamped to it, and her crew are in the lock. Find another way in: the maintenance lock under the stern.",
          4,
        ),
      );
    else if (wh < 6)
      setPrompt("Climb back into the wreck", () => {
        useLevel(getLevel("wreck"));
        goWalk(1.8, 3.5, 0);
        snd("door");
      });
    else setPrompt(null);
  } else if (ns && ns.d < 8) setPrompt("Cut this salvage loose", () => cutSalvage(ns.s));
  else if (S.evaAt === "yard" && ds < 8) setPrompt("Climb back into the skiff", () => goFly("eva"));
  else if (S.evaAt !== "yard" && !S.f.core && dh < 6)
    setPrompt("Cut the hatch open and take the ballot core", () => {
      S.f.core = 1;
      boom(hp, 20, [4, 12, 3]);
      snd("boom");
      toast("You pull the ballot core free. Eleven ships' votes, still sealed.", 3);
    });
  else if (ds < 8)
    setPrompt(S.f.core ? "Climb back into the skiff" : "Climb back into the skiff (no core yet)", () => goFly("eva"));
  else setPrompt(null);
  stepSpaceParts(dt * 0.3, dt * 0.5); // slow motion out on the hull
  {
    const el = $("stealth");
    if (S.evaAt === "pro" && EVAE.some(e => !e.dead)) {
      const m = S.f.proAlarm ? 1 : Math.max(0, ...EVAE.filter(e => !e.dead).map(e => e.sus));
      const [t, c] = S.f.proAlarm
        ? ["SPOTTED · THEY ARE SHOOTING", "#ef7d57"]
        : m > 0.3
          ? ["A LAMP IS ON YOU", "#ffcd75"]
          : ["UNSEEN", "#a7f070"];
      el.style.display = "block";
      el.style.color = c;
      el.innerHTML = t + '<i><b style="width:' + Math.round(m * 100) + '%"></b></i>';
    } else el.style.display = "none";
  }
  put(
    "where",
    S.evaAt === "pro"
      ? "SPACEWALK · THE LONG DARK"
      : S.evaAt === "yard"
        ? "SPACEWALK · THE BREAKERS"
        : "SPACEWALK · HULL OF THE QUIET VOTE",
  );
}
function enterVigil() {
  boom(VIGIL_HATCH(), 12, [4, 12, 3]);
  snd("door");
  S.f.pro = 3;
  useLevel(getLevel("vigil"));
  goWalk(2, 8, 0);
  if (S.f.proAlarm) {
    goHostile("They were waiting for you!");
    CUR.execT = CUR.execT ?? 60;
    toast(
      "They were waiting for you. Somewhere ahead, someone shouts for the Overseer to be brought out.<br><small>Get to the bridge before they kill him.</small>",
      5,
    );
  } else
    toast(
      "The lock cycles. Warm air, red light, voices further in. They don't know you're here.<br><small>C crouch to stay low and quiet · Q strikes, and takes down anyone who hasn't seen you · or go in shooting</small>",
      6,
    );
}
function renderEVA() {
  CAM = SUIT;
  const suit = SUIT;
  if (EVAFP) return renderEVAfp();
  // the suit leans into its own motion: forward when it thrusts ahead, banked when it slides
  const vf = dot(suit.v, suit.f),
    vr = dot(suit.v, suit.r),
    tf = clamp(vf * 0.025, -0.3, 0.3),
    tr = clamp(-vr * 0.05, -0.4, 0.4);
  SUITM.pos = suit.p;
  SUITM.f = norm(add(suit.f, mul(suit.u, -tf)));
  SUITM.u = norm(add(add(suit.u, mul(suit.f, tf)), mul(suit.r, tr)));
  SUITM.r = cross(SUITM.u, SUITM.f);
  {
    const want = add(add(suit.p, mul(suit.f, -4.4)), add(mul(suit.u, 1.3), mul(suit.v, -0.06))),
      k = Math.min(1, FDT * 7);
    EVACAM.p = EVACAM.p && len(sub(EVACAM.p, want)) < 30 ? add(EVACAM.p, mul(sub(want, EVACAM.p), k)) : want;
    if (S.evaAt === "pro")
      for (const d of proDebris())
        if (len(sub(EVACAM.p, d.m.pos)) < d.r * 1.6 + 1) {
          EVACAM.p = add(suit.p, mul(sub(EVACAM.p, suit.p), 0.45));
          break;
        } // pull in close rather than sit inside the wreckage
    EVACAM.u = EVACAM.u ? norm(add(EVACAM.u, mul(sub(suit.u, EVACAM.u), Math.min(1, FDT * 5)))) : suit.u;
    CAM = { p: EVACAM.p, ...basis(sub(add(add(suit.p, mul(suit.f, 9)), mul(suit.u, 0.7)), EVACAM.p), EVACAM.u) };
    EVACAM.cp = CAM.p;
    EVACAM.cf = CAM.f;
  }
  drawBackdrop();
  drawMeshes(
    S.evaAt === "pro"
      ? [RUN_F, VIGIL, TITHE, ...RAID3, ...proDebris().map(d => d.m), SUITM, ...EVAE.map(e => e.m)]
      : [...ARKS, ...STN, ...YARDM(), COURIER, SKIFF, ...DEBRIS.map(d => d.m), SUITM],
  );
  for (const e of EVAE)
    if (!e.dead) {
      beam(add(e.p, mul(e.f, 0.4)), add(e.p, mul(e.f, 16)), e.sus > 0.3 || S.f.proAlarm ? 2 : 4);
      beam(add(e.p, mul(e.f, 0.4)), add(add(e.p, mul(e.f, 12)), mul(cross(e.f, VIGIL.u), 3)), 15);
      beam(add(e.p, mul(e.f, 0.4)), add(add(e.p, mul(e.f, 12)), mul(cross(e.f, VIGIL.u), -3)), 15);
    }
  for (const b of [...PBOLTS, ...EBOLTS]) {
    const a = camSpace(b.p),
      e = camSpace(sub(b.p, mul(b.v, 0.05)));
    if (a[2] > 0.5 && e[2] > 0.5) {
      const p = proj(a),
        q = proj(e);
      line(p[0], p[1], q[0], q[1], PBOLTS.includes(b) ? 11 : 2);
      px(p[0], p[1], 12);
    }
  }
  for (const p of PARTS) {
    const c = camSpace(p.p);
    if (c[2] > 0.5) {
      const q = proj(c);
      px(q[0], q[1], p.c);
    }
  }
  $("tag").style.display = $("tag2").style.display = "none";
  if (S.evaAt === "pro") {
    marker(VIGIL_HATCH(), 5, "MAINTENANCE LOCK " + Math.round(len(sub(VIGIL_HATCH(), SUIT.p))) + "M");
    marker(WRECK_HATCH(), 11, null, 4);
    for (const e of EVAE) if (!e.dead) marker(e.p, S.f.proAlarm ? 2 : e.sus > 0.3 ? 4 : 14, null, 3);
  } else if (S.evaAt !== "yard" && !S.f.core)
    marker(toW(COURIER, HATCH_L), 5, "HATCH " + Math.round(len(sub(toW(COURIER, HATCH_L), SUIT.p))) + "M");
  if (S.evaAt === "yard") {
    const ns = nearSalv(SUIT.p);
    if (ns) marker(ns.s.p, 3, "SALVAGE " + Math.round(ns.d) + "M", 4, "tag2");
  }
  if (S.evaAt !== "pro")
    marker(SKIFF.pos, 11, S.f.core || S.evaAt === "yard" ? "SKIFF " + Math.round(len(sub(SKIFF.pos, SUIT.p))) + "M" : null, 4);
  if (S.armed || (S.evaAt === "pro" && S.f.proGun))
    for (const [x, y] of [
      [-4, 0],
      [-3, 0],
      [3, 0],
      [4, 0],
      [0, -3],
      [0, -4],
      [0, 3],
      [0, 4],
    ])
      px(W / 2 + x, H / 2 + y, 12);
  const o2 = Math.max(0, S.o2 / (S.o2max || 90));
  for (let i = 0; i < 30; i++) {
    px(W / 2 - 15 + i, H - 14, i / 30 < o2 ? (o2 < 0.25 ? 2 : 11) : 15);
    px(W / 2 - 15 + i, H - 13, i / 30 < o2 ? (o2 < 0.25 ? 2 : 11) : 15);
  }
  CAM = suit;
}

// first person: the camera is your head. It leans a little into sideways drift and dashes, breathes, and the pistol
// sways behind your turns and kicks when it fires
function renderEVAfp() {
  const suit = SUIT,
    vr = dot(suit.v, suit.r),
    vu = dot(suit.v, suit.u);
  EVACAM.lean = (EVACAM.lean || 0) + (clamp(-vr * 0.012, -0.12, 0.12) - (EVACAM.lean || 0)) * Math.min(1, FDT * 4);
  const br = Math.sin(TIME * 1.4) * 0.004,
    l = EVACAM.lean,
    cl = Math.cos(l),
    sl = Math.sin(l);
  let r = add(mul(suit.r, cl), mul(suit.u, sl)),
    u = add(mul(suit.u, cl), mul(suit.r, -sl)),
    f = suit.f;
  f = norm(add(f, mul(u, br)));
  u = norm(sub(u, mul(f, dot(u, f))));
  r = cross(u, f);
  CAM = { p: add(suit.p, mul(suit.u, 0.28)), r, u, f };
  EVACAM.cp = CAM.p;
  EVACAM.cf = CAM.f;
  // the gun trails the view a touch
  const armed = S.evaAt === "pro" ? !!S.f.proGun : S.armed;
  if (armed) {
    {
      const gk = (S.supp ? 1 : 0) + "/" + LOOK.suit;
      if (EVAGS !== gk) {
        EVAGS = gk;
        EVAGUN = mesh(evaGunQuads(S.supp), [0, 0, 0], null, 60, 2);
      }
    }
    const G = EVAGUN,
      k = Math.min(1, FDT * 14),
      E = EVACAM;
    E.gf = E.gf && len(sub(E.gf, f)) < 0.5 ? norm(add(E.gf, mul(sub(f, E.gf), k))) : f;
    E.gu = E.gu ? norm(add(E.gu, mul(sub(u, E.gu), k))) : u;
    E.gu = norm(sub(E.gu, mul(E.gf, dot(E.gu, E.gf))));
    G.f = E.gf;
    G.u = E.gu;
    G.r = cross(G.u, G.f);
    const ads = rDown ? 1 : 0;
    EVACAM.ads = (EVACAM.ads || 0) + (ads - (EVACAM.ads || 0)) * Math.min(1, FDT * 10);
    const A = EVACAM.ads,
      rc = SUIT.rec || 0,
      sw = Math.sin(TIME * 1.1) * 0.004;
    {
      const yw = 0.16 * (1 - A),
        pt = 0.05 * (1 - A);
      G.f = norm(add(add(G.f, mul(G.r, -yw)), mul(G.u, pt)));
      G.u = norm(sub(G.u, mul(G.f, dot(G.u, G.f))));
      G.r = cross(G.u, G.f);
    }
    G.pos = add(
      CAM.p,
      add(
        add(mul(r, 0.15 - 0.15 * A + sw), mul(u, -0.13 + 0.095 * A - 0.006 * Math.abs(vu) * 0.1 + rc * 0.02)),
        mul(f, -0.03 - rc * 0.06),
      ),
    );
  }
  drawBackdrop();
  // dust and ice flecks drifting all around you: they stream past as you move, so speed and direction can be felt
  for (const d of SDUST) {
    if (!d.init || len(sub(d.p, CAM.p)) > 26) {
      d.p = add(CAM.p, [(Math.random() - 0.5) * 44, (Math.random() - 0.5) * 44, (Math.random() - 0.5) * 44]);
      if (d.init)
        d.p = add(
          CAM.p,
          add(mul(norm(add(suit.v, [1e-3, 0, 0])), 18 + Math.random() * 6), [
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 30,
            (Math.random() - 0.5) * 30,
          ]),
        );
      d.init = true;
    }
    const a = camSpace(d.p);
    if (a[2] < 0.6) continue;
    const q = proj(a),
      b = camSpace(sub(d.p, mul(suit.v, 0.06))),
      q2 = b[2] > 0.5 ? proj(b) : q;
    if (Math.abs(q[0] - q2[0]) + Math.abs(q[1] - q2[1]) > 1) line(q[0], q[1], q2[0], q2[1], a[2] < 8 ? d.c : 15);
    else px(q[0], q[1], a[2] < 10 ? d.c : 15);
  }
  const ms =
    S.evaAt === "pro"
      ? [RUN_F, VIGIL, TITHE, ...RAID3, ...proDebris().map(d => d.m), ...EVAE.map(e => e.m)]
      : [...ARKS, ...STN, ...YARDM(), COURIER, SKIFF, ...DEBRIS.map(d => d.m)];
  drawMeshes(ms);
  if (armed) drawMeshes([EVAGUN]); // the gun last, over everything, so wreckage you hug never swallows it
  const hs = [];
  for (const e of EVAE)
    if (!e.dead) {
      const lc = e.sus > 0.3 || S.f.proAlarm ? 2 : 4;
      beam(add(e.p, mul(e.f, 0.4)), add(e.p, mul(e.f, 16)), lc);
      beam(add(e.p, mul(e.f, 0.4)), add(add(e.p, mul(e.f, 12)), mul(cross(e.f, VIGIL.u), 3)), 15);
      beam(add(e.p, mul(e.f, 0.4)), add(add(e.p, mul(e.f, 12)), mul(cross(e.f, VIGIL.u), -3)), 15);
      const c = camSpace(add(e.p, mul(e.f, 0.5)));
      if (c[2] > 1) {
        const q = proj(c),
          fc = Math.max(0, dot(e.f, norm(sub(CAM.p, e.p))));
        hs.push({
          x: q[0],
          y: q[1],
          z: 0,
          r: Math.min(30, 4 + 40 / c[2]) * (1 + fc),
          i: 0.35 + fc * 0.5,
          c: lc === 2 ? [255, 90, 70] : [255, 210, 140],
        });
      }
    }
  if (S.evaAt === "pro") {
    const c = camSpace(VIGIL_HATCH());
    if (c[2] > 1) {
      const q = proj(c);
      hs.push({ x: q[0], y: q[1], z: 0, r: Math.min(26, 3 + 60 / c[2]), i: 0.35, c: [120, 255, 150] });
    }
  }
  POST.halos = hs;
  for (const b of [...PBOLTS, ...EBOLTS]) {
    const a = camSpace(b.p),
      e = camSpace(sub(b.p, mul(b.v, 0.05)));
    if (a[2] > 0.5 && e[2] > 0.5) {
      const p = proj(a),
        q = proj(e);
      line(p[0], p[1], q[0], q[1], PBOLTS.includes(b) ? 11 : 2);
      px(p[0], p[1], 12);
    }
  }
  for (const p of PARTS) {
    const c = camSpace(p.p);
    if (c[2] > 0.35) {
      const q = proj(c);
      px(q[0], q[1], p.c);
      if (c[2] < 3) px(q[0] + 1, q[1], p.c);
    }
  }
  if (armed && SUIT.rec > 0.6) {
    const m = camSpace(toW(EVAGUN, [0, 0.004, (S.supp ? 1.05 : 0.86) * 0.46 + 0.2]));
    if (m[2] > 0.3) {
      const q = proj(m),
        rr = S.supp ? 2 : 5;
      for (let y = -rr; y <= rr; y++)
        for (let x = -rr; x <= rr; x++) {
          const d = Math.hypot(x, y);
          if (d < rr) px(q[0] + x, q[1] + y, d < rr * 0.4 ? 12 : 4);
        }
    }
  }
  // the visor rim and a thin glint on the glass
  for (let i = 0; i < W * H; i++) {
    const k = HELM[i];
    if (k) FB[i] = DKX[k][FB[i]];
  }
  for (let t = 0; t < 1; t += 0.004) {
    const a = -2.5 + t * 0.7,
      x = W / 2 + Math.cos(a) * W * 0.5,
      y = H * 0.5 + Math.sin(a) * H * 0.56;
    if (((t * 90) | 0) % 7) px(x, y, DKX[2][13]);
  }
  $("tag").style.display = $("tag2").style.display = "none";
  if (S.evaAt === "pro") {
    marker(VIGIL_HATCH(), 5, "MAINTENANCE LOCK " + Math.round(len(sub(VIGIL_HATCH(), SUIT.p))) + "M");
    marker(WRECK_HATCH(), 11, null, 4);
    for (const e of EVAE) if (!e.dead) marker(e.p, S.f.proAlarm ? 2 : e.sus > 0.3 ? 4 : 14, null, 3);
  } else if (S.evaAt !== "yard" && !S.f.core)
    marker(toW(COURIER, HATCH_L), 5, "HATCH " + Math.round(len(sub(toW(COURIER, HATCH_L), SUIT.p))) + "M");
  if (S.evaAt === "yard") {
    const ns = nearSalv(SUIT.p);
    if (ns) marker(ns.s.p, 3, "SALVAGE " + Math.round(ns.d) + "M", 4, "tag2");
  }
  if (S.evaAt !== "pro")
    marker(SKIFF.pos, 11, S.f.core || S.evaAt === "yard" ? "SKIFF " + Math.round(len(sub(SKIFF.pos, SUIT.p))) + "M" : null, 4);
  if (armed && (EVACAM.ads || 0) < 0.5)
    for (const [x, y] of [
      [-4, 0],
      [-3, 0],
      [3, 0],
      [4, 0],
      [0, -3],
      [0, -4],
      [0, 3],
      [0, 4],
    ])
      px(W / 2 + x, H / 2 + y, 12);
  if (SUIT.hm > 0) {
    const c = SUIT.hmk ? 2 : 12;
    for (let k = 3; k < 7; k++) {
      px(W / 2 + k, H / 2 + k, c);
      px(W / 2 - k, H / 2 + k, c);
      px(W / 2 + k, H / 2 - k, c);
      px(W / 2 - k, H / 2 - k, c);
    }
  }
  const o2 = Math.max(0, S.o2 / (S.o2max || 90));
  for (let i = 0; i < 30; i++) {
    px(W / 2 - 15 + i, H - 14, i / 30 < o2 ? (o2 < 0.25 ? 2 : 11) : 15);
    px(W / 2 - 15 + i, H - 13, i / 30 < o2 ? (o2 < 0.25 ? 2 : 11) : 15);
  }
  if (SUIT.dcd > 0) for (let i = 0; i < 30 * (1 - SUIT.dcd / 1.1); i++) px(W / 2 - 15 + i, H - 11, 14);
  CAM = suit;
}

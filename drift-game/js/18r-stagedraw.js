// ===== cutscene staging: the room at this moment, drawing people and things, sound and the end of a scene =====
// ---- the room at this moment: lamps, emergency light, torches, sparks, smoke ----
// the room for the scene's clock: called each frame when the camera is set (cutCam)
function cutStage(sc, t) {
  if (sc.space || !LM) return;
  const lights = stageLamps(sc, t);
  stageClosets(sc);
  fxClear(); // the scene's particles are built fresh for this moment
  for (const sp of sc.stage.sparks) if (t >= sp.t0 && t < sp.t1) sparkPanel(sp, t, lights);
  for (const b of sc.stage.breaches) if (t >= b.t0) breachCut(b, t, lights);
  for (const sm of sc.stage.smokes) if (t >= sm.t0 && t < sm.t1) (sm.haze ? hazeDrift : smokeWisp)(sc, sm, t);
  for (const id of sc.order) {
    const s = actorAt(sc, id, t);
    if (s.torch && s.vis && !s.down) torchBeam(s, t, id, lights);
  }
  DLIGHTS = (CUT.dl = CUT.dl || DLIGHTS.filter(l => l.k !== "scene")).concat(lights);
  updLight();
}
// how lit the deck's lamps are (0..1) and how strong the red emergency light is, at time t
function lightLevels(sc, t) {
  let lamp = 1,
    red = 0;
  for (const L of sc.stage.lights) {
    if (t < L.t0) break;
    const k = clamp((t - L.t0) / L.d, 0, 1),
      was = lamp,
      wasR = red;
    if (L.mode === "red" || L.mode === "off") {
      // the lamps stutter as they die: on, off, a weak buzz, gone
      const flick = luck(Math.floor(t * 22), L.t0) < 0.55 * (1 - k) ? 1 : 0.06;
      lamp = was * (k < 1 ? flick * (1 - k * k) : 0);
      // the emergency light catches late, stuttering on
      const catchOn = k >= 1 ? 1 : (luck(Math.floor(t * 14), 3) < 0.75 ? 1 : 0.3) * ramp01(k, 0.55, 0.45);
      red = L.mode === "red" ? wasR + (1 - wasR) * catchOn : 0;
    } else {
      lamp = was + (1 - was) * k;
      red = wasR * (1 - k);
    }
  }
  // the emergency light breathes slowly, like something running on its last cells
  return { lamp, red: red * (0.86 + 0.14 * Math.sin(t * 2.3)) };
}
// the baked light, blended between the lamps on and off; returns the red emergency lights at the lamps' fittings
function stageLamps(sc, t) {
  if (!sc.lm) sc.lm = stageBake();
  const { lamp, red } = lightLevels(sc, t),
    B = sc.lm;
  for (let i = 0; i < LMS.length; i++) LMS[i] = B.off[i] + (B.on[i] + B.fl[i] - B.off[i]) * lamp;
  LAMPS.forEach((l, i) => {
    l.i = B.i[i] * lamp;
    l.off = lamp < 0.03;
  });
  sc.red = red;
  sc.lamp = lamp;
  const R = STAGE.red;
  const out = red > 0.02 ? B.at.map(l => ({ k: "scene", x: l.x, y: l.y, r: l.r * 1.1, i: R.i * red, lv: 1, c: R.c })) : [];
  for (const L of sc.stage.lamps)
    if (t >= L.t0 && t < L.t1) {
      const lv = L.kind === "red" ? red : L.keep ? 1 : lamp;
      if (lv > 0.02)
        out.push({
          k: "scene",
          x: L.x,
          y: L.y,
          z: L.z,
          r: L.r,
          i: L.i,
          lv,
          c: STAGE.lamps[L.kind],
          unseen: L.unseen,
          cone: L.z === undefined ? undefined : false,
        });
    }
  return out;
}
// the light map with the lamps on and with them off, kept for blending (built once a scene, put back when it ends)
function stageBake() {
  const on = LMS,
    fl = LMF,
    i = LAMPS.map(l => l.i),
    was = LAMPS.map(l => l.off);
  LAMPS.forEach(l => (l.off = true));
  bakeLight();
  const off = LMS;
  LAMPS.forEach((l, k) => (l.off = was[k]));
  LMS = new Float32Array(on.length);
  LMF = new Float32Array(on.length);
  CUT.lmBack = { on, fl, i, was };
  return { on, fl, off, i, at: LAMPS.filter(l => !l.off).map(l => ({ x: l.x, y: l.y, r: l.r })) };
}
// the closets' models for how far their doors stand open (the door itself is drawn swinging in stageDraw)
function stageClosets(sc) {
  for (const p of PROPS) {
    if (!PROP_M[p.m + "Door"]) continue;
    const v = (sc.closets || {})[p.m] ?? 0,
      slats = shotNow(sc) && shotNow(sc).o.slats;
    p.mm = PROP_M[v > 0.001 || slats ? p.m + "Open" : p.m];
  }
}
// the camera shot playing now
const shotNow = sc => [...sc.cam].reverse().find(q => q.t0 <= CUT.t);
// a broken panel: bursts of sparks at moments laid out by the clock, smoke curling up, warm light flickering with them
function sparkPanel(sp, t, lights) {
  const S = STAGE.spark,
    age = t - sp.t0;
  let flash = 0;
  for (const b of sparkBursts(sp, t)) {
    const u = t - b.t;
    flash = Math.max(flash, b.n * Math.max(0, 1 - u / 0.18));
    for (let j = 0; j < b.n; j++) {
      const r = q => luck(b.t * 97 + j, q),
        life = 0.35 + r(1) * 0.55;
      if (u >= life) continue;
      const sp2 = S.speed * (0.4 + r(2) * 0.8),
        a = Math.atan2(sp.out[1], sp.out[0]) + (r(3) - 0.5) * 2.2,
        vx = Math.cos(a) * sp2,
        vy = Math.sin(a) * sp2,
        vz = (r(4) - 0.2) * sp2,
        z = sp.z + vz * u - 3.5 * u * u;
      fxAt("spark", sp.x + vx * u, sp.y + vy * u, Math.max(0.01, z), u, life, 1, 1, [vx, vy, z > 0.01 ? vz - 7 * u : 0]);
    }
  }
  // smoke: a steady thin plume, rising and leaning as it goes
  for (let j = 0; j < 22; j++) {
    const born = Math.floor(t * 8) / 8 - j / 8,
      u = t - born,
      r = q => luck(born * 31, q);
    if (born < sp.t0) break;
    fxAt(
      "smoke",
      sp.x + sp.out[0] * (0.1 + u * 0.12) + (r(1) - 0.5) * u * 0.3,
      sp.y + sp.out[1] * (0.1 + u * 0.12) + (r(2) - 0.5) * u * 0.3,
      Math.min(0.95, sp.z + u * 0.16),
      u,
      2.8,
      0.7 + r(3) * 0.5,
      0.7,
    );
  }
  const fade = Math.max(0.35, 1 - age / 30);
  lights.push({
    k: "scene",
    x: sp.x + sp.out[0] * 0.2,
    y: sp.y + sp.out[1] * 0.2,
    z: sp.z,
    r: S.r,
    i: S.i * (0.15 + Math.min(1, flash / 10)) * fade,
    lv: 1,
    c: S.c,
    cone: false,
  });
}
// the bursts of a broken panel still in the air at time t: { t, n } (a big first one, then a sputter that slowly tires)
function sparkBursts(sp, t) {
  const out = [];
  let u = sp.t0,
    i = 0;
  while (u <= t && u < sp.t1) {
    if (t - u < 1) out.push({ t: u, n: i ? Math.round(5 + luck(i, sp.ln) * 9) : 26 });
    u += 0.18 + luck(i, sp.ln + 1) * 1.1 * (1 + (u - sp.t0) / 25);
    i++;
  }
  return out;
}
// the point a breach's cutter has reached (k 0..1 round the door's frame) and the frame's corners, in the world
function breachPoint(b, k) {
  const cx = b.x + 0.5,
    cy = b.y + 0.5,
    face = 0.53, // just this side of the door's face (a door fills its cell)
    corners = [
      [-0.42, 0.06],
      [-0.42, 0.88],
      [0.42, 0.88],
      [0.42, 0.06],
      [-0.42, 0.06],
    ];
  const seg = Math.min(3.999, k * 4),
    i = seg | 0,
    f = seg - i,
    [a0, z0] = corners[i],
    [a1, z1] = corners[i + 1],
    a = a0 + (a1 - a0) * f,
    z = z0 + (z1 - z0) * f;
  return b.ew ? [cx + b.out[0] * face, cy + a, z] : [cx + a, cy + b.out[1] * face, z];
}
// a breach being cut: a white-hot point running round the door's frame, sparks spraying into the room, the cut glowing
// and cooling behind it; when it's through, the door is forced (its door cue) and smoke rolls in
function breachCut(b, t, lights) {
  const d = b.t1 - b.t0,
    k = clamp((t - b.t0) / d, 0, 1);
  for (let j = 0; j <= 110 * k; j++) {
    const kk = j / 110,
      p = breachPoint(b, kk);
    fxAt("slag", p[0], p[1], p[2], t - (b.t0 + kk * d), 7, 1, 1);
  }
  if (k < 1) {
    const p = breachPoint(b, k);
    fxAt("flash", p[0], p[1], p[2], 0.02, 0.2, 1.6, 1.2);
    for (let j = 0; j < 60; j++) {
      const born = Math.floor(t * 90) / 90 - j / 90,
        u = t - born,
        r = q => luck(born * 53, q),
        life = 0.25 + r(1) * 0.4;
      if (u >= life || born < b.t0) continue;
      const q = breachPoint(b, (born - b.t0) / d),
        sp = 1.2 + r(2) * 2.4,
        vx = b.out[0] * sp + (r(3) - 0.5) * 1.6,
        vy = b.out[1] * sp + (r(4) - 0.5) * 1.6,
        vz = (r(5) - 0.3) * 1.5,
        z = q[2] + vz * u - 3.5 * u * u;
      fxAt("spark", q[0] + vx * u, q[1] + vy * u, Math.max(0.01, z), u, life, 1, 1, [vx, vy, vz - 7 * u]);
    }
    lights.push({
      k: "scene",
      x: b.x + 0.5 + b.out[0] * 0.6,
      y: b.y + 0.5 + b.out[1] * 0.6,
      z: p[2],
      r: 3,
      i: 0.75 + luck(Math.floor(t * 30)) * 0.5,
      lv: 1,
      c: STAGE.spark.c,
      cone: false,
    });
  } else {
    // forced: smoke rolls out of the gap into the room and hangs
    const u = t - b.t1;
    for (let j = 0; j < 26; j++) {
      const r = q => luck(j * 7 + b.x, q),
        life = 3 + r(1) * 2;
      if (u >= life) continue;
      const sp = 0.5 + r(2) * 0.8,
        e = 1 - Math.exp(-u * 1.6),
        x = b.x + 0.5 + b.out[0] * (0.5 + sp * e) + (b.ew ? 0 : (r(3) - 0.5) * e * 0.8),
        y = b.y + 0.5 + b.out[1] * (0.5 + sp * e) + (b.ew ? (r(3) - 0.5) * e * 0.8 : 0);
      fxAt("smoke", x, y, 0.15 + r(4) * 0.7 + u * 0.05, u, life, 0.8 + r(5) * 0.6, 0.9);
    }
  }
}
// a torch on someone's gun: a cone of light on the light map, a glow at the lens, dust lit along the beam until a wall
function torchBeam(s, t, id, lights) {
  const T = STAGE.torch,
    seed = id.length * 1.7 + id.charCodeAt(0),
    a = s.fa + (s.torch === "sweep" ? T.sweep * Math.sin(t * 0.85 + seed) + 0.12 * Math.sin(t * 2.3 + seed * 2) : 0),
    ox = s.x + Math.cos(s.fa) * 0.22,
    oy = s.y + Math.sin(s.fa) * 0.22;
  lights.push({ k: "scene", x: ox, y: oy, r: T.r, i: T.i, lv: 1, c: T.c, fa: a, half: T.half, z: T.z, cone: false });
  for (let d = 0.2; d < T.len; d += 0.11) {
    const x = ox + Math.cos(a) * d,
      y = oy + Math.sin(a) * d;
    if (solid(x, y)) break;
    fxAt("beam", x, y, T.z - d * 0.05, 0, 1, 0.6 + d * 0.9, 0.16 * (1 - d / T.len) ** 1.4);
  }
}

// ---- drawing people and things ----
// a person or thing as drawn now, given what actorModel made (b: { m, x, y, fa, oz, lean }): thrown by a hit, fallen,
// carried, an item lying or in hands
function stageBody(sc, a, s, b, t) {
  if (a.item)
    return {
      m: a.look,
      x: s.x,
      y: s.y,
      fa: s.fa,
      oz: s.z || 0,
      lean: [Math.cos(s.fa) * (s.tumble || 0), Math.sin(s.fa) * (s.tumble || 0)],
    };
  if (s.carried) return carriedBody(sc, a, s, t);
  if (s.fall) return fallBody(a, s, t);
  // thrown by a hit: a hard lurch away from it that springs back
  for (const h of sc.stage.hits) {
    const u = t - h.t0;
    if (u < 0 || u > STAGE.hit.len) continue;
    const ang = h.a !== null ? h.a + PI : luck(a.id.length, h.t0) * 2 * PI,
      k = STAGE.hit.lean * h.amt * u * 7 * Math.exp(1 - u * 7) * (1 + 0.25 * Math.sin(u * 16));
    b.lean = [b.lean[0] + Math.cos(ang) * k, b.lean[1] + Math.sin(ang) * k];
  }
  return b;
}
// someone knocked down: they topple (13-walk's fall) and lie limp
function fallBody(a, s, t) {
  const m = a.set.idle,
    o = (a.fallO = a.fallO || {});
  o.dieT = t - s.fall.t0;
  o.ddx = Math.cos(s.fall.dir);
  o.ddy = Math.sin(s.fall.dir);
  const T = topple(o, m, s.fa);
  return { m, x: s.x, y: s.y, fa: s.fa, oz: T.oz, lean: T.lean };
}
// someone being carried: lifted from where they lay (over the carry's first moments) to over the lead's shoulder, or
// between the lead's hands at their ankles and the mate's at their head
function carriedBody(sc, a, s, t) {
  const c = s.carried,
    L = castBody(sc, c.lead, actorAt(sc, c.lead, t), t);
  let to;
  if (c.mate) {
    const M = actorAt(sc, c.mate, t),
      h = planPoint(L, DRAG.hands),
      dx = M.x - L.x,
      dy = M.y - L.y,
      l = Math.hypot(dx, dy) || 1,
      ux = dx / l,
      uy = dy / l,
      an = DRAG.ankle * PS * VS;
    to = {
      m: a.set.idle,
      x: h[0] - ux * an,
      y: h[1] - uy * an,
      oz: h[2],
      fa: Math.atan2(-uy, -ux),
      lean: [(ux * PI) / 2, (uy * PI) / 2],
    };
  } else to = { m: (a.poses.drape = a.poses.drape || voxPerson(a.look, "drape")), ...slungAt(L) };
  const k = EASE.inout(clamp((t - c.t0) / (c.t1 - c.t0), 0, 1));
  if (k >= 1) return to;
  // the lift: from lying where they fell, eased
  const was = actorAt(sc, a.id, c.t0 - 0.001),
    from = was.fall ? fallBody(a, was, t) : { m: a.set.idle, x: was.x, y: was.y, fa: was.fa, oz: 0, lean: [0, 0] },
    lf = Math.hypot(...from.lean),
    lt = Math.hypot(...to.lean),
    af = Math.atan2(from.lean[1], from.lean[0]),
    at = Math.atan2(to.lean[1], to.lean[0]),
    la = af + angDiff(af, at) * k,
    lm = lf + (lt - lf) * k;
  return {
    m: k < 0.5 ? from.m : to.m,
    x: from.x + (to.x - from.x) * k,
    y: from.y + (to.y - from.y) * k,
    fa: from.fa + angDiff(from.fa, to.fa) * k,
    oz: from.oz + (to.oz - from.oz) * k,
    lean: [Math.cos(la) * lm, Math.sin(la) * lm],
  };
}
// a cigarette's smoke: puffs born through the clock rise from where the hand was when each left it, wavering more as
// they go and spreading into nothing; each shows as much as the light where it is
function smokeWisp(sc, sm, t) {
  const S = STAGE.wisp;
  for (let j = 0; j < S.rate * S.life; j++) {
    const n = Math.floor(t * S.rate) - j,
      born = n / S.rate,
      u = t - born;
    if (born < sm.t0) break;
    const src = smokeFrom(sc, sm, n, born),
      sway = Math.sin(born * 1.7 + u * 2.3) * S.curl * u + Math.sin(u * 5.1 + n * 0.3) * 0.012 * u,
      x = src.x + sway,
      y = src.y + Math.cos(born * 1.3 + u * 1.9) * S.curl * 0.6 * u,
      z = Math.min(CUR.ceil - 0.05, src.z + S.rise * u * (1.2 - u / S.life / 2));
    fxAt("wisp", x, y, z, u, S.life, 1, smokeLit(x, y));
  }
  for (const k in sm.at) if (k < Math.floor(t * S.rate) - S.rate * S.life - 2) delete sm.at[k];
}
// where puff n of a wisp left from: the place, or the smoker's right hand at the moment it was born (kept, by number)
function smokeFrom(sc, sm, n, born) {
  if (!sm.who) return sm;
  if (!sm.at[n]) {
    const h = castHands(sc, sm.who, born);
    sm.at[n] = h ? { ...h[1], z: h[1].z + 0.02 } : { ...actorAt(sc, sm.who, born), z: 0.45 };
  }
  return sm.at[n];
}
// a room's haze: big soft swathes drifting slowly round a place, coming and going, lit where the lamps are
function hazeDrift(sc, sm, t) {
  const S = STAGE.haze;
  for (let j = 0; j < S.n; j++) {
    const ph = luck(sm.ln, j) * S.life,
      u = (((t + ph) % S.life) + S.life) % S.life,
      born = t - u,
      r = q => luck(Math.floor((t + ph) / S.life) * 7 + j, q),
      a = r(1) * 2 * PI,
      d = r(2) * S.reach,
      x = sm.x + Math.cos(a) * d + Math.sin(born * 0.3 + j) * 0.04 * u,
      y = sm.y + Math.sin(a) * d + Math.cos(born * 0.2 + j) * 0.03 * u,
      z = sm.z + (r(3) - 0.5) * 0.3 + u * 0.012;
    if (!solid(x, y)) fxAt("haze", x, y, z, u, S.life, 0.7 + r(4) * 0.6, smokeLit(x, y));
  }
}
// how much a puff of smoke shows at (x, y): as much as the light falling there (smoke in the dark is lost in it)
const smokeLit = (x, y) => clamp(0.3 + lmAt(x, y) * 1.4, 0.3, 1);
// the closet doors swinging on their hinges, drawn with the cast (each closet's body is drawn open meanwhile)
function stageDraw(sc) {
  const slats = shotNow(sc) && shotNow(sc).o.slats;
  for (const p of PROPS) {
    const D = PROP_M[p.m + "Door"],
      v = (sc.closets || {})[p.m] ?? 0;
    if (!D || slats || v <= 0.001) continue;
    // the hinge on the front's left edge: the door turns about it, out into the room
    const s = D.s,
      th = -v * STAGE.swing,
      ax = [-Math.sin(p.fa), Math.cos(p.fa)],
      ay = [Math.cos(p.fa), Math.sin(p.fa)],
      hx = p.x - ax[0] * (D.X / 2) * s + ay[0] * (D.Y / 2) * s,
      hy = p.y - ax[1] * (D.X / 2) * s + ay[1] * (D.Y / 2) * s,
      f = p.fa + th,
      bx = [-Math.sin(f), Math.cos(f)],
      by = [Math.cos(f), Math.sin(f)];
    drawVox(D, hx + bx[0] * (D.X / 2) * s - by[0] * (D.Y / 2) * s, hy + bx[1] * (D.X / 2) * s - by[1] * (D.Y / 2) * s, f);
  }
}

// ---- over the picture ----
// after the frame's post settings: the red light washing the air, a hit's flash, and the louvres of a hiding place
function stageFront() {
  const sc = CUT.sc,
    t = CUT.t;
  if (sc.space || !sc.stage) return;
  const R = STAGE.red,
    red = sc.red || 0;
  let tint = red > 0.02 ? R.tint.map(v => v * red) : null;
  for (const h of sc.stage.hits) {
    const u = t - h.t0;
    if (u >= 0 && u < STAGE.hit.flashLen)
      tint = STAGE.hit.flash.map((v, i) => v * h.amt * (1 - u / STAGE.hit.flashLen) ** 2 + (tint ? tint[i] : 0));
  }
  if (tint) POST.tint = POST.tint ? POST.tint.map((v, i) => v + tint[i]) : tint;
  if (red > 0.02) {
    POST.fc = POST.fc.map((v, i) => v + (R.fog[i] - v) * red * 0.8);
    POST.dens *= 1 + (R.dens - 1) * red;
    washLight(red * R.grade, R.hue);
  } else if (sc.warm ?? LEVEL.warm) washLight((sc.warm ?? LEVEL.warm) * (sc.lamp ?? 1), STAGE.warm.hue);
  rimLight(red);
  const q = shotNow(sc);
  if (q && q.o.slats) slatMask(sc, t, red);
}
// a rim of light round the cast where they stand against something further off, as a studio lights a dark figure off
// a dark set (cold, or red under the emergency light)
function rimLight(red) {
  const R = STAGE.rim,
    col = R.cold.map((v, i) => v + (R.red[i] - v) * red),
    gl = FXL.glow;
  let any = false;
  for (let y = Math.max(1, MB[1]), ye = Math.min(H - 2, MB[3]); y <= ye; y++)
    for (let x = Math.max(1, MB[0]), xe = Math.min(W - 2, MB[2]); x <= xe; x++) {
      const i = y * W + x;
      if (MASK[i] !== 2) continue;
      const z = ZBUF[i] * R.depth,
        k = (ZBUF[i - W] < z ? 1 : 0) + (ZBUF[i + 1] < z ? 0.7 : 0); // lit from above and one side
      if (!k) continue;
      const o = i * 3,
        f = Math.min(1, k) * R.k;
      gl[o] += col[0] * f;
      gl[o + 1] += col[1] * f;
      gl[o + 2] += col[2] * f;
      if (!any) {
        any = true;
        for (let r = 0; r < H; r++) ((FXL.x0[r] = 0), (FXL.x1[r] = W - 1));
      }
    }
  if (any) FXL.on = true;
}
// coloured light over everything (the red emergency light, a room's warm lamplight): each pixel's colour turned part of
// the way (k, more on lit surfaces) to light of hue hu at the same brightness, added in the finish (01-core present, or
// the glow layer on the graphics card) so the frame's own colours stay untouched underneath. What a window shows (13q VIEWZ) stays as it is: outside is cold
function washLight(k, hu) {
  const vz = CUR.view ? VIEWZ : null;
  // what each shade gains (a table: the wash depends on nothing but the shade)
  for (let v = 0; v < XN * 3; v += 3) {
    const r = XRGB[v],
      g = XRGB[v + 1],
      b = XRGB[v + 2],
      L = r * 0.3 + g * 0.55 + b * 0.15,
      kk = k * Math.min(1, 0.25 + L / 70); // lit surfaces take the red; the deep shadow stays cold
    WASHL[v] = (L * hu[0] - r) * kk;
    WASHL[v + 1] = (L * hu[1] - g) * kk;
    WASHL[v + 2] = (L * hu[2] - b) * kk;
  }
  if (!GPU) {
    // drawn on this machine: present (01-core) adds it per pixel from the shades as they are now
    WASHFB.set(FB);
    if (vz) for (let i = 0, n = W * H; i < n; i++) if (vz[i] && vz[i] === ZBUF[i]) WASHFB[i] = XN;
    POST.wash = WASHL;
    return;
  }
  const gl = FXL.glow;
  for (let y = 0; y < H; y++) {
    FXL.x0[y] = 0;
    FXL.x1[y] = W - 1;
  }
  for (let i = 0, n = W * H; i < n; i++) {
    if (vz && vz[i] && vz[i] === ZBUF[i]) continue;
    const v = FB[i] * 3,
      o = i * 3;
    gl[o] += WASHL[v];
    gl[o + 1] += WASHL[v + 1];
    gl[o + 2] += WASHL[v + 2];
  }
  FXL.on = true;
}
// the louvres of a closet door right in front of the camera: dark slats across the frame with gaps to look out through,
// their lower edges catching the room's light, softly out of focus, the edges of the door frame dark
function slatMask(sc, t, red) {
  const L = STAGE.slats,
    pitch = H / L.n,
    off = HZ - pitch * (L.open * 0.5 + 0.18), // a gap level with the eyes (a little over the horizon), where faces are
    rim = L.rim.map((v, i) => v + (L.redRim[i] - v) * red),
    soft = 0.08,
    g0 = L.open,
    sm = FXL.smoke,
    gl = FXL.glow,
    col = [0, 0, 0];
  for (let y = 0; y < H; y++) {
    const f = ((((y - off) / pitch) % 1) + 1) % 1, // 0 at a gap's top, the slat from g0 to 1
      // cover: 0 in the gap, 1 on the slat, soft at both edges (the slats are too near to be in focus)
      cov = f >= g0 ? 1 : f < soft ? 1 - f / soft : f > g0 - soft ? (f - g0 + soft) / soft : 0,
      lit = f >= g0 && f < g0 + 0.1 ? 1 - (f - g0) / 0.1 : 0; // the slat's upper lip, catching the room's light
    for (let j = 0; j < 3; j++) col[j] = rim[j] * lit + L.body[j] * (1 - lit);
    FXL.x0[y] = 0;
    FXL.x1[y] = W - 1;
    for (let x = 0; x < W; x++) {
      const e = Math.min(x, W - 1 - x) / (W * L.edge), // the door frame's dark edges
        c = e < 1 ? Math.max(cov, 1 - e) : cov,
        i = y * W + x,
        o = i * 4,
        o3 = i * 3;
      if (c <= 0.001) continue;
      const q = e < 1 ? e : 1; // the frame's edge is dark, not lit
      sm[o] = (L.body[0] + (col[0] - L.body[0]) * q) * c;
      sm[o + 1] = (L.body[1] + (col[1] - L.body[1]) * q) * c;
      sm[o + 2] = (L.body[2] + (col[2] - L.body[2]) * q) * c;
      sm[o + 3] = c;
      gl[o3] *= 1 - c;
      gl[o3 + 1] *= 1 - c;
      gl[o3 + 2] *= 1 - c;
      if (c > 0.5) DEP[i] = 0.1;
    }
  }
  FXL.on = true;
}

// ---- sound ----
// the staging's sounds, placed in the room by play(k, t, x, y, v) (18o): the blast, the sparks crackling, the cutter
// screaming round the door and the door giving, the emergency tone, bodies falling, torches clicking on
function stageSound(sc, play) {
  const st = sc.stage;
  for (const h of st.hits) play("blast", h.t0, undefined, undefined, 0.9 * Math.min(1.4, h.amt));
  for (const sp of st.sparks)
    for (const b of sparkBursts(sp, Math.min(sp.t1, sc.dur))) play("crackle", b.t, sp.x, sp.y, b.n > 20 ? 0.9 : 0.35);
  for (const b of st.breaches) {
    for (let t = b.t0; t < b.t1; t += 0.45) play("cutter", t, b.x + 0.5, b.y + 0.5, 0.5);
    play("bang", b.t1, b.x + 0.5, b.y + 0.5, 1);
  }
  for (const L of st.lights)
    if (L.mode === "red") for (let k = 0; k < 4; k++) play("klaxon", L.t0 + L.d + k * 2.6, undefined, undefined, 0.3 - k * 0.05);
  for (const id of sc.order)
    for (const c of sc.actors[id].cues) {
      if (!c.stage) continue;
      const s = actorAt(sc, id, c.t1);
      if (c.stage === "knock") play("thud", c.t1, s.x, s.y, 0.8);
      else if (c.stage === "torch" && c.torch) play("tink", c.t0, s.x, s.y, 0.4);
      else if (c.stage === "take") play("parcel", c.t0 + (c.t1 - c.t0) * 0.5, s.x, s.y, 0.7);
      else if (c.stage === "fall") play("thud", c.t1, c.to.x, c.to.y, 0.35);
      else if (c.stage === "carry") play("rustle", c.t0, s.x, s.y, 0.9);
    }
}
// the staging's sound recipes, in SFX's form (02-audio)
Object.assign(SFX, {
  // a hit on the hull from inside: a crack, a deep boom, the frame groaning and things rattling loose
  blast: (nz, tone) => {
    nz(0.08, 6000, 900, 0.5, "lowpass", 0.7);
    tone("sine", 70, 24, 0.7, 0.6);
    tone("sawtooth", 46, 30, 0.6, 0.12, 0.02);
    nz(0.6, 900, 80, 0.4, "lowpass", 0.8, 0.02);
    nz(0.6, 400, 60, 0.25, "lowpass", 1, 0.5);
    tone("triangle", 180, 140, 0.7, 0.05, 0.25);
    tone("triangle", 233, 190, 0.6, 0.04, 0.4);
    for (let i = 0; i < 7; i++) nz(0.04, 3000 + i * 300, 2000, 0.06, "bandpass", 2, 0.15 + i * 0.09 + Math.random() * 0.05);
  },
  // a panel shorting: a crackle of sharp snaps and a buzz
  crackle: (nz, tone) => {
    for (let i = 0; i < 6; i++) nz(0.015, 7000, 4000, 0.12, "highpass", 0.8, i * 0.03 + Math.random() * 0.03);
    tone("square", 120, 118, 0.18, 0.02);
  },
  // a cutter on a door: a hissing scream with a grinding edge
  cutter: (nz, tone) => {
    nz(0.5, 4200, 3600, 0.08, "bandpass", 3);
    nz(0.5, 9000, 8000, 0.03, "highpass", 0.7);
    tone("sawtooth", 880 + Math.random() * 60, 860, 0.48, 0.012);
  },
  // the cut door giving: a slam of metal and its ring
  bang: (nz, tone) => {
    nz(0.1, 5000, 700, 0.45, "lowpass", 0.7);
    tone("sine", 95, 40, 0.5, 0.45);
    tone("triangle", 310, 300, 0.6, 0.05, 0.01);
    tone("triangle", 515, 505, 0.5, 0.03, 0.01);
    nz(0.5, 700, 120, 0.2, "lowpass", 0.8, 0.05);
  },
  // the emergency tone: two low falling notes
  klaxon: (nz, tone) => {
    tone("square", 330, 326, 0.4, 0.03);
    tone("square", 262, 258, 0.5, 0.03, 0.45);
  },
  // a body hitting the deck
  thud: (nz, tone) => {
    tone("sine", 90, 45, 0.25, 0.3);
    nz(0.18, 600, 150, 0.15, "lowpass", 0.7);
  },
  // held breath let out, close: a soft rush of air
  breath: nz => {
    nz(0.6, 900, 500, 0.05, "bandpass", 0.6);
    nz(0.6, 700, 350, 0.04, "bandpass", 0.6, 0.55);
  },
});

// ---- the end of a scene ----
// put the deck's light back as it was, and drop the scene's lights and particles
function stageEnd() {
  if (CUT.lmBack) {
    LMS = CUT.lmBack.on;
    LMF = CUT.lmBack.fl;
    LAMPS.forEach((l, i) => ((l.i = CUT.lmBack.i[i]), (l.off = CUT.lmBack.was[i])));
    CUT.lmBack = null;
  }
  if (CUT.dl) DLIGHTS = CUT.dl;
  CUT.dl = null;
  for (const p of PROPS) if (PROP_M[p.m + "Door"]) p.mm = PROP_M[p.m];
  fxClear();
}

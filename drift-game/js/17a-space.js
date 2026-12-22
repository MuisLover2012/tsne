// ===== out in space: what every fight outside shares (spacewalks, ships) =====
// Models are boxes in their own frame (x forward, y right, z up, in cells) placed in the world by a position and a
// basis (f forward, r right, u up). Rounds that fly (SLUGS) and hits on boxes are worked out in full 3D here, so the
// spacewalk fight (17b) and ship combat (17c) use the same pieces. Drawn with the spacewalk's camera (EC, evaPoly).

// a basis from where something looks (yaw round z, pitch up) and a roll about its nose
function basis3(yaw, pitch, roll = 0) {
  const cy = Math.cos(yaw),
    sy = Math.sin(yaw),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch),
    f = [cp * cy, cp * sy, sp],
    r0 = [-sy, cy, 0],
    u0 = [-sp * cy, -sp * sy, cp],
    cr = Math.cos(roll),
    sr = Math.sin(roll);
  return {
    f,
    r: [r0[0] * cr + u0[0] * sr, r0[1] * cr + u0[1] * sr, r0[2] * cr + u0[2] * sr],
    u: [u0[0] * cr - r0[0] * sr, u0[1] * cr - r0[1] * sr, u0[2] * cr - r0[2] * sr],
  };
}
// a point of a model's frame in the world
const toWorld = (p, B, v) => [
  p[0] + B.f[0] * v[0] + B.r[0] * v[1] + B.u[0] * v[2],
  p[1] + B.f[1] * v[0] + B.r[1] * v[1] + B.u[1] * v[2],
  p[2] + B.f[2] * v[0] + B.r[2] * v[1] + B.u[2] * v[2],
];
// a model's faces, worked out once from its boxes ([x0, x1, y0, y1, z0, z1, colour]; colours from 16 up glow); M.tile:
// how big its plates are (2.5 cells unless a huge model says otherwise)
function modelParts(M) {
  return (M.parts =
    M.parts ||
    M.boxes.map(b => ({ c: b[6], k: b[7], faces: boxFaces({ a: [b[0], b[2], b[4]], b: [b[1], b[3], b[5]] }, M.tile) })));
}
// a point (or, with p null, a direction) turned about an axis through p by the angle whose cos and sin are c, s
function turnAbout(v, p, ax, c, s) {
  const x = v[0] - (p ? p[0] : 0),
    y = v[1] - (p ? p[1] : 0),
    z = v[2] - (p ? p[2] : 0),
    k = (ax[0] * x + ax[1] * y + ax[2] * z) * (1 - c);
  return [
    x * c + (ax[1] * z - ax[2] * y) * s + ax[0] * k + (p ? p[0] : 0),
    y * c + (ax[2] * x - ax[0] * z) * s + ax[1] * k + (p ? p[1] : 0),
    z * c + (ax[0] * y - ax[1] * x) * s + ax[2] * k + (p ? p[2] : 0),
  ];
}
// a moving part's turn this frame (M.anim[tag]: pivot p, axis ax, and either spin, radians a second on its own, or key,
// the name of an angle the caller passes in o.pose); null for a part that sits still
function partTurn(M, pt, o) {
  const a = pt.k && M.anim && M.anim[pt.k];
  if (!a) return null;
  const ang = a.spin ? (o.time ?? TIME) * a.spin + (o.phase || 0) : ((o.pose && o.pose[a.key || pt.k]) || 0) * (a.mul || 1);
  return ang ? { p: a.p, ax: a.ax, c: Math.cos(ang), s: Math.sin(ang) } : null;
}
// draw a model at p with basis B, lit from the fleet's side (spaceKey). glow: a level for its glowing parts (a flare), tint: a colour
// every plate is drawn in instead (a hit flash), skip(part): leave a part out, pose: angles for its moving parts
// (M.anim), phase: where its self-turning parts start, blink: its glow parts tagged "blink" flash. light: where the
// light comes from instead of the sun, time: the clock for blinking and spinning (a cutscene's), hurt(part): how
// burnt a part is (darker plates, its lights out), lamps(part): does the light of its own lamps fall on it (17s bigParts)
function drawModel(M, p, B, o = {}) {
  const L = o.light || spaceKey(),
    tm = o.time ?? TIME,
    e = [EC.x - p[0], EC.y - p[1], EC.z - p[2]],
    eye = [dot3(e, B.f), dot3(e, B.r), dot3(e, B.u)]; // the camera in the model's own frame, to skip faces turned away
  for (const pt of modelParts(M)) {
    if (o.skip && o.skip(pt)) continue;
    const T = partTurn(M, pt, o),
      burnt = o.hurt ? o.hurt(pt) : 0,
      off = burnt > 0 || (pt.k === "blink" && Math.sin(tm * 4 + (o.phase || 0)) < 0.2);
    for (const fc of pt.faces) {
      const v0 = fc.q[0];
      if (!T && (eye[0] - v0[0]) * fc.n[0] + (eye[1] - v0[1]) * fc.n[1] + (eye[2] - v0[2]) * fc.n[2] <= 0) continue;
      const fn = T ? turnAbout(fc.n, null, T.ax, T.c, T.s) : fc.n,
        n = [
          B.f[0] * fn[0] + B.r[0] * fn[1] + B.u[0] * fn[2],
          B.f[1] * fn[0] + B.r[1] * fn[1] + B.u[1] * fn[2],
          B.f[2] * fn[0] + B.r[2] * fn[1] + B.u[2] * fn[2],
        ],
        q = fc.q.map(v => toWorld(p, B, T ? turnAbout(v, T.p, T.ax, T.c, T.s) : v)),
        q0 = q[0];
      if ((EC.x - q0[0]) * n[0] + (EC.y - q0[1]) * n[1] + (EC.z - q0[2]) * n[2] <= 0) continue;
      if (pt.c >= 16 && !off) {
        evaPoly(q, pt.c, o.glow ?? 0);
        continue;
      }
      const lit = Math.max(0, dot3(n, L)),
        c = off ? 15 : pt.c;
      evaPoly(
        q,
        o.tint ?? c,
        o.tint != null ? 0.6 : 2.35 - lit * 2.2 + fc.v + (o.dark || 0) + burnt - (o.lamps && o.lamps(pt) ? fc.lamp || 0 : 0),
      );
    }
  }
}
// where a ray (from o along unit d) first meets a box [a, b]; Infinity if it misses
function rayBox(o, d, a, b) {
  let t0 = 0,
    t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) {
      if (o[i] < a[i] || o[i] > b[i]) return Infinity;
      continue;
    }
    let ta = (a[i] - o[i]) / d[i],
      tb = (b[i] - o[i]) / d[i];
    if (ta > tb) [ta, tb] = [tb, ta];
    t0 = Math.max(t0, ta);
    t1 = Math.min(t1, tb);
    if (t0 > t1) return Infinity;
  }
  return t0;
}
// where a ray first meets a sphere (centre c, radius r); Infinity if it misses
function raySphere(o, d, c, r) {
  const ox = o[0] - c[0],
    oy = o[1] - c[1],
    oz = o[2] - c[2],
    b = ox * d[0] + oy * d[1] + oz * d[2],
    q = ox * ox + oy * oy + oz * oz - r * r,
    h = b * b - q;
  if (h < 0) return Infinity;
  const t = -b - Math.sqrt(h);
  return t >= 0 ? t : q < 0 ? 0 : Infinity;
}
// the station's hull along a ray, up to max: distance to the first plate it meets
function rayHull(o, d, max = 80) {
  let best = max;
  for (const b of EVA_BOXES) {
    const t = rayBox(o, d, b.a, b.b);
    if (t < best) best = t;
  }
  return best;
}
// a clear line between two points (nothing of the hull in the way)
function clearLine(a, b) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    l = Math.hypot(...d);
  const u = [d[0] / l, d[1] / l, d[2] / l];
  return rayHull(a, u, l) >= l - 0.05 && !fieldBlocks(a, u, l); // the station, then the rocks and the wreck (17h)
}

// ---- rounds in flight, and sparks ----
// SLUGS: rounds that take time to arrive {x,y,z, vx,vy,vz, life, c: colour, len: streak length, hit(slug, t): true
// if it struck something this step}. Sparks, gas and smoke are particles (05c-fx), moved and drawn with the rounds
let SLUGS = [];
// move every round; each asks its own hit() what it struck between where it was and where it is now
function updSlugs(dt) {
  for (const s of SLUGS) {
    const sp = Math.hypot(s.vx, s.vy, s.vz),
      d = [s.vx / sp, s.vy / sp, s.vz / sp],
      step = sp * dt;
    if (s.hit(s, d, step) || fieldHit(s, d, step) || bigHit(s, d, step)) s.life = 0; // what it's for, then the rocks (17h), a big ship (17s)
    if (s.tick) s.tick(s, dt); // a bolt with a mind of its own: homing, flak, mines (17k)
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    s.life -= dt;
  }
  SLUGS = SLUGS.filter(s => s.life > 0);
  fxTick(dt, false); // particles (05c-fx): sparks, gas, smoke, exhaust
}
// a spray of sparks (or gas, or debris) at a point, flying out round n: particles (05c-fx) in palette colour c
function sparkAt(x, y, z, n, c, speed = 2.5, life = 0.5, base = [0, 0, 0]) {
  fxBurst(sparkKind(c), x, y, z, n, speed, life, { base });
}
// ---- engine exhaust ----
// a ship's engines burning (or idling): a stream from each nozzle (fxJet) in the model's glow colour, plus a white-hot
// core at the nozzle. The gas leaves backwards at exhaust speed on top of the ship's own velocity, so in the ship's frame
// it streams straight back, and when the ship turns the plume bends behind it the way it really would. In vacuum it
// spreads wide and fades quickly, so a plume is long and bright at full burn, short and dim at idle.
// pow: 0 (cold) .. 1 (full burn, boost); st: the ship's own object, where each nozzle remembers its last spot
const PLUME = {
  rate: [90, 1100], // particles a second from each nozzle, idle .. full
  speed: [8, 58], // exhaust speed, cells a second
  life: [0.08, 0.3], // seconds
  spread: [0.03, 0.055], // sideways, as a share of the exhaust speed: the plume's cone
  ease: 7, // how fast the burn follows the throttle (a second)
  dense: 40, // how many particles may overlap before each is dimmed, so a dense plume glows instead of turning to white
};
// how a plume looks at burn w (0..1): particles a second, exhaust speed, spread, life, size and brightness. share: a
// part of the usual particles, each brighter to make up for it (cutscenes, which rebuild every plume each frame)
function plumeLook(M, w, share = 1) {
  const at = (a, k) => a[0] + (a[1] - a[0]) * k,
    o = {
      rate: at(PLUME.rate, w) * share,
      speed: at(PLUME.speed, w),
      spread: at(PLUME.spread, w),
      life: at(PLUME.life, w),
      size: (M.plume || 1) * (0.7 + w * 0.5),
    };
  o.bright = (0.3 + w * 0.7) * Math.min(1, PLUME.dense / (o.rate * o.life));
  return o;
}
// one frame of a ship's exhaust: M its model (eng nozzles, glow colour, plume size), p and B where and how it sits, v its velocity
function shipPlume(st, M, p, B, v, pow, dt) {
  st.pw = (st.pw ?? pow) + (pow - (st.pw ?? pow)) * Math.min(1, dt * PLUME.ease);
  const w = st.pw,
    K = jetKind(M.glow),
    back = [-B.f[0], -B.f[1], -B.f[2]],
    o = plumeLook(M, w);
  o.bright *= 0.96 + Math.random() * 0.08; // a slight flicker
  st.jets = st.jets || [];
  M.eng.forEach((e, j) => {
    if (st.out && st.out.includes(j)) return; // (torn off: 17g shipShed)
    const n = toWorld(p, B, e);
    fxJet((st.jets[j] = st.jets[j] || {}), K, n, back, v, dt, o);
    fxEmit(K, n[0], n[1], n[2], v[0], v[1], v[2], dt * 1.2, o.size * (0.8 + w * 0.5), 0.5 + w * 0.5); // the hot core
  });
}
// a glowing streak from a to b, behind anything nearer
function streak3(a, b, c, lvl = 0) {
  const p = evaProj(...a),
    q = evaProj(...b);
  if (!p || !q) return;
  const n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1])));
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = (p[0] + (q[0] - p[0]) * t) | 0,
      y = (p[1] + (q[1] - p[1]) * t) | 0,
      z = 1 / (p[2] + (q[2] - p[2]) * t);
    if (x < 0 || y < 0 || x >= W || y >= H || z < ZBUF[y * W + x]) continue;
    FB[y * W + x] = shade(c, lvl + t * 0.6, x, y);
  }
}
// rounds as streaks, then the particles; returns glows for the bloom
function drawSlugs() {
  const halos = [];
  fxDraw(evaProj, EC.fv); // particles (05c-fx): sparks, exhaust
  for (const s of SLUGS) {
    const sp = Math.hypot(s.vx, s.vy, s.vz),
      L = s.len || 0.5;
    streak3([s.x, s.y, s.z], [s.x - (s.vx / sp) * L, s.y - (s.vy / sp) * L, s.z - (s.vz / sp) * L], s.c);
    const q = evaProj(s.x, s.y, s.z);
    if (q && (q[2] < 30 || (s.orb && q[2] < VOLLEY.far)))
      // an enemy bolt glows as an orb at any range, so a pattern reads from afar (17k)
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: (s.orb ? Math.max(2.5, 60 / q[2]) * (s.hot ? 1.35 : 1) : s.heavy ? Math.max(4, 90 / q[2]) : 3) * RS,
        i: s.hot ? 1.7 : s.orb || s.heavy ? 1 : 0.8,
        c: s.hot ? [255, 245, 235] : s.rgb || [255, 90, 70], // white: it will hit you (17w threatTick)
      });
  }
  return halos;
}

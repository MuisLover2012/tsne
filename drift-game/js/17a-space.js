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
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// a point of a model's frame in the world
const toWorld = (p, B, v) => [
  p[0] + B.f[0] * v[0] + B.r[0] * v[1] + B.u[0] * v[2],
  p[1] + B.f[1] * v[0] + B.r[1] * v[1] + B.u[1] * v[2],
  p[2] + B.f[2] * v[0] + B.r[2] * v[1] + B.u[2] * v[2],
];
// a model's faces, worked out once from its boxes ([x0, x1, y0, y1, z0, z1, colour]; colours from 16 up glow)
function modelParts(M) {
  return (M.parts =
    M.parts || M.boxes.map(b => ({ c: b[6], k: b[7], faces: boxFaces({ a: [b[0], b[2], b[4]], b: [b[1], b[3], b[5]] }) })));
}
// draw a model at p with basis B, lit by the sun. glow: a level for its glowing parts (a flare), tint: a colour
// every plate is drawn in instead (a hit flash), skip(part): leave a part out
function drawModel(M, p, B, o = {}) {
  for (const pt of modelParts(M)) {
    if (o.skip && o.skip(pt)) continue;
    for (const fc of pt.faces) {
      const n = [
          B.f[0] * fc.n[0] + B.r[0] * fc.n[1] + B.u[0] * fc.n[2],
          B.f[1] * fc.n[0] + B.r[1] * fc.n[1] + B.u[1] * fc.n[2],
          B.f[2] * fc.n[0] + B.r[2] * fc.n[1] + B.u[2] * fc.n[2],
        ],
        q = fc.q.map(v => toWorld(p, B, v)),
        q0 = q[0];
      if ((EC.x - q0[0]) * n[0] + (EC.y - q0[1]) * n[1] + (EC.z - q0[2]) * n[2] <= 0) continue;
      if (pt.c >= 16) {
        evaPoly(q, pt.c, o.glow ?? 0);
        continue;
      }
      const lit = Math.max(0, dot3(n, SUN)),
        shine = Math.max(0, -dot3(n, PLANET)) * 0.5;
      evaPoly(q, o.tint ?? pt.c, o.tint != null ? 0.6 : 2.35 - lit * 2.2 - shine + fc.v + (o.dark || 0));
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
  return rayHull(a, [d[0] / l, d[1] / l, d[2] / l], l) >= l - 0.05;
}

// ---- rounds in flight, and sparks ----
// SLUGS: rounds that take time to arrive {x,y,z, vx,vy,vz, life, c: colour, len: streak length, hit(slug, t): true
// if it struck something this step}. SPARKS: bits flying off a hit {x,y,z, vx,vy,vz, l, c}
let SLUGS = [],
  SPARKS = [];
// move every round; each asks its own hit() what it struck between where it was and where it is now
function updSlugs(dt) {
  for (const s of SLUGS) {
    const sp = Math.hypot(s.vx, s.vy, s.vz),
      d = [s.vx / sp, s.vy / sp, s.vz / sp],
      step = sp * dt;
    if (s.hit(s, d, step)) s.life = 0;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.z += s.vz * dt;
    s.life -= dt;
  }
  SLUGS = SLUGS.filter(s => s.life > 0);
  fxTick(dt, false); // particles (05c-fx): sparks, exhaust
  for (const p of SPARKS) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.z += p.vz * dt;
    p.l -= dt;
  }
  SPARKS = SPARKS.filter(p => p.l > 0);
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
// one frame of a ship's exhaust: M its model (eng nozzles, glow colour, plume size), p and B where and how it sits, v its velocity
function shipPlume(st, M, p, B, v, pow, dt) {
  st.pw = (st.pw ?? pow) + (pow - (st.pw ?? pow)) * Math.min(1, dt * PLUME.ease);
  const w = st.pw,
    at = (a, k) => a[0] + (a[1] - a[0]) * k,
    K = jetKind(M.glow),
    back = [-B.f[0], -B.f[1], -B.f[2]],
    flick = 0.96 + Math.random() * 0.08,
    o = {
      rate: at(PLUME.rate, w),
      speed: at(PLUME.speed, w),
      spread: at(PLUME.spread, w),
      life: at(PLUME.life, w),
      size: (M.plume || 1) * (0.7 + w * 0.5),
      bright: 1,
    };
  o.bright = (0.3 + w * 0.7) * flick * Math.min(1, PLUME.dense / (o.rate * o.life));
  st.jets = st.jets || [];
  M.eng.forEach((e, j) => {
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
// rounds as streaks, sparks as dots; returns glows for the bloom
function drawSlugs() {
  const halos = [];
  fxDraw(evaProj, EC.fv); // particles (05c-fx): sparks, exhaust
  for (const s of SLUGS) {
    const sp = Math.hypot(s.vx, s.vy, s.vz),
      L = s.len || 0.5;
    streak3([s.x, s.y, s.z], [s.x - (s.vx / sp) * L, s.y - (s.vy / sp) * L, s.z - (s.vz / sp) * L], s.c);
    const q = evaProj(s.x, s.y, s.z);
    if (q && q[2] < 30) halos.push({ x: q[0], y: q[1], z: 0, r: 3 * RS, i: 0.8, c: s.rgb || [255, 90, 70] });
  }
  for (const p of SPARKS) {
    const q = evaProj(p.x, p.y, p.z);
    if (!q || q[0] < 0 || q[1] < 0 || q[0] >= W || q[1] >= H || 1 / q[2] < ZBUF[(q[1] | 0) * W + (q[0] | 0)]) continue;
    const n = Math.max(1, Math.round((0.4 * RS) / q[2]));
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) px(q[0] + x, q[1] + y, shade(p.c, 0.2 + (0.6 - p.l) * 2, x, y));
  }
  return halos;
}

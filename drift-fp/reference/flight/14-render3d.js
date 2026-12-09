// ===== 3D: vectors, meshes, polygon renderer =====
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]),
  norm = a => {
    const l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
function basis(f, up) {
  f = norm(f);
  const r = norm(cross(up || [0, 1, 0], f));
  return { f, r, u: cross(f, r) };
}
function yawB(o, a) {
  o.f = norm(add(o.f, mul(o.r, a)));
  o.r = norm(cross(o.u, o.f));
  o.u = cross(o.f, o.r);
}
function pitchB(o, a) {
  o.f = norm(add(o.f, mul(o.u, -a)));
  o.u = norm(cross(o.f, o.r));
  o.r = cross(o.u, o.f);
}
function rollB(o, a) {
  o.r = norm(add(o.r, mul(o.u, -a)));
  o.u = norm(cross(o.f, o.r));
  o.r = cross(o.u, o.f);
}
// box: centre, size, colour, emissive, rotation about z, mask of faces (+x,-x,+y,-y,+z,-z)
function box(q, cx, cy, cz, sx, sy, sz, col, em, rz, mask) {
  const hx = sx / 2,
    hy = sy / 2,
    hz = sz / 2,
    c = Math.cos(rz || 0),
    s = Math.sin(rz || 0);
  mask = mask || 63;
  const Pt = (x, y, z) => [cx + x * c - y * s, cy + x * s + y * c, cz + z],
    N = (x, y, z) => [x * c - y * s, x * s + y * c, z];
  const F = [
    [N(1, 0, 0), [Pt(hx, -hy, -hz), Pt(hx, hy, -hz), Pt(hx, hy, hz), Pt(hx, -hy, hz)]],
    [N(-1, 0, 0), [Pt(-hx, -hy, -hz), Pt(-hx, -hy, hz), Pt(-hx, hy, hz), Pt(-hx, hy, -hz)]],
    [N(0, 1, 0), [Pt(-hx, hy, -hz), Pt(-hx, hy, hz), Pt(hx, hy, hz), Pt(hx, hy, -hz)]],
    [N(0, -1, 0), [Pt(-hx, -hy, -hz), Pt(hx, -hy, -hz), Pt(hx, -hy, hz), Pt(-hx, -hy, hz)]],
    [N(0, 0, 1), [Pt(-hx, -hy, hz), Pt(hx, -hy, hz), Pt(hx, hy, hz), Pt(-hx, hy, hz)]],
    [N(0, 0, -1), [Pt(-hx, -hy, -hz), Pt(-hx, hy, -hz), Pt(hx, hy, -hz), Pt(hx, -hy, -hz)]],
  ];
  F.forEach(([n, v], i) => {
    if (mask & (1 << i)) q.push({ n, v, col, em: !!em });
  });
}
function mesh(quads, pos, b, fog, rad) {
  b = b || { f: [0, 0, 1], r: [1, 0, 0], u: [0, 1, 0] };
  return { quads, pos, f: b.f, r: b.r, u: b.u, fog: fog || 1400, rad: rad || 50, noz: quads.noz };
}
const toW = (m, v) => [
  m.pos[0] + m.r[0] * v[0] + m.u[0] * v[1] + m.f[0] * v[2],
  m.pos[1] + m.r[1] * v[0] + m.u[1] * v[1] + m.f[1] * v[2],
  m.pos[2] + m.r[2] * v[0] + m.u[2] * v[1] + m.f[2] * v[2],
];
const FOC = W / 2 / Math.tan((35 * Math.PI) / 180);
let CAM = { p: [0, 0, 0], r: [1, 0, 0], u: [0, 1, 0], f: [0, 0, 1] };
const LDIR = norm([0.4, 0.8, -0.3]);
function camSpace(w) {
  const e = sub(w, CAM.p);
  return [dot(e, CAM.r), dot(e, CAM.u), dot(e, CAM.f)];
}
function proj(c) {
  return [W / 2 + (c[0] / c[2]) * FOC, H / 2 - (c[1] / c[2]) * FOC, 1 / c[2]];
}
const ZBUF = new Float32Array(W * H),
  MASK = new Uint8Array(W * H),
  MB = [0, 0, 0, 0];
let VMARK = false; // MASK: pixels voxels drew this frame, MB: their bounding box
function clipNear(vs, n) {
  const o = [];
  for (let i = 0; i < vs.length; i++) {
    const a = vs[i],
      b = vs[(i + 1) % vs.length],
      ia = a[2] >= n,
      ib = b[2] >= n;
    if (ia) o.push(a);
    if (ia !== ib) {
      const t = (n - a[2]) / (b[2] - a[2]);
      o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, n]);
    }
  }
  return o;
}
// the span of a convex screen polygon (points [x, y, 1/z]) on each pixel row: fills SPXL/SPXR (left and right edge) and
// SPZL/SPZR (1/z there), with SPXL > SPXR on rows it misses, and returns the rows covered as [first, last] in SPY
const SPXL = new Float32Array(H),
  SPXR = new Float32Array(H),
  SPZL = new Float32Array(H),
  SPZR = new Float32Array(H),
  SPY = [0, -1];
function polySpans(pts) {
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
      zl = 0,
      zr = 0;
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
        if (x > xr) {
          xr = x;
          zr = z;
        }
      }
    }
    SPXL[y] = xl;
    SPXR[y] = xr;
    SPZL[y] = zl;
    SPZR[y] = zr;
  }
  SPY[0] = y0;
  SPY[1] = y1;
}
// fill a convex polygon in one flat palette shade, depth-tested
function fillPoly(pts, col, lvl) {
  let e = 16;
  if (col >= 16) {
    col -= 16;
    e = XE;
  }
  polySpans(pts);
  for (let y = SPY[0]; y <= SPY[1]; y++) {
    const xl = SPXL[y],
      xr = SPXR[y],
      zl = SPZL[y];
    if (xl > xr) continue;
    const x0 = Math.max(0, Math.ceil(xl - 0.5)),
      x1 = Math.min(W - 1, Math.floor(xr - 0.5)),
      row = y * W,
      bo = (y & 3) << 2,
      dz = xr > xl ? (SPZR[y] - zl) / (xr - xl) : 0;
    if (VMARK) {
      if (x0 < MB[0]) MB[0] = x0;
      if (x1 > MB[2]) MB[2] = x1;
      if (y < MB[1]) MB[1] = y;
      if (y > MB[3]) MB[3] = y;
    }
    for (let x = x0; x <= x1; x++) {
      const iz = zl + (x + 0.5 - xl) * dz;
      if (iz <= ZBUF[row + x]) continue;
      ZBUF[row + x] = iz;
      if (VMARK) MASK[row + x] = 1;
      let l = (lvl * 8 + BAY[bo | (x & 3)]) | 0;
      if (l > 40) l = 40;
      else if (l < 0) l = 0;
      FB[row + x] = e + col * NL + l;
    }
  }
}
function line(x0, y0, x1, y1, c) {
  x0 |= 0;
  y0 |= 0;
  x1 |= 0;
  y1 |= 0;
  const dx = Math.abs(x1 - x0),
    dy = -Math.abs(y1 - y0),
    sx = x0 < x1 ? 1 : -1,
    sy = y0 < y1 ? 1 : -1;
  let e = dx + dy,
    n = 0;
  while (n++ < 600) {
    if (x0 >= 0 && y0 >= 0 && x0 < W && y0 < H) FB[y0 * W + x0] = c;
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * e;
    if (e2 >= dy) {
      e += dy;
      x0 += sx;
    }
    if (e2 <= dx) {
      e += dx;
      y0 += sy;
    }
  }
}
function line3(a, b, c) {
  const n = Math.min(600, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))) + 1);
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      x = (a[0] + (b[0] - a[0]) * t) | 0,
      y = (a[1] + (b[1] - a[1]) * t) | 0;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const iz = (a[2] + (b[2] - a[2]) * t) * 1.02;
    if (iz >= ZBUF[y * W + x]) FB[y * W + x] = c;
  }
}
function px(x, y, c) {
  x |= 0;
  y |= 0;
  if (x >= 0 && y >= 0 && x < W && y < H) FB[y * W + x] = c;
}
// background: every light is a ship
const LIGHTS = [];
(function () {
  seed = 99;
  const g = () => {
    let s = 0;
    for (let i = 0; i < 6; i++) s += rnd();
    return s / 3 - 1;
  };
  for (let i = 0; i < 650; i++) {
    const d = norm([g(), g(), g()]);
    const br = rnd() < 0.18;
    LIGHTS.push({
      d,
      c: br ? [12, 11, 4, 3, 10][(rnd() * 5) | 0] : [8, 15, 14, 9][(rnd() * 4) | 0],
      big: br && rnd() < 0.25,
      ph: rnd() * 6,
    });
  }
  const n = norm([0.3, 1, 0.2]),
    a = norm(cross(n, [1, 0, 0])),
    b = cross(n, a);
  for (let i = 0; i < 1600; i++) {
    const t = rnd() * Math.PI * 2,
      d = norm(add(add(mul(a, Math.cos(t)), mul(b, Math.sin(t))), mul(n, g() * 0.09)));
    LIGHTS.push({ d, c: rnd() < 0.8 ? 8 : rnd() < 0.5 ? 15 : 13, ph: 0 });
  }
})();
let TIME = 0;
function drawBackdrop() {
  FB.fill(0);
  for (const L of LIGHTS) {
    const z = dot(L.d, CAM.f);
    if (z <= 0.05) continue;
    const x = W / 2 + (dot(L.d, CAM.r) / z) * FOC,
      y = H / 2 - (dot(L.d, CAM.u) / z) * FOC;
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    if (L.ph && Math.sin(TIME * 2 + L.ph * 7) > 0.97) continue;
    px(x, y, L.c);
    if (L.big) {
      px(x + 1, y, L.c);
      px(x, y + 1, L.c);
      px(x + 1, y + 1, DK[1][L.c]);
    }
  }
}
function drawMeshes(ms) {
  const polys = [];
  ZBUF.fill(0);
  for (const m of ms) {
    const d = sub(m.pos, CAM.p),
      dz = dot(d, CAM.f),
      dist = len(d);
    if (dz < -m.rad) continue;
    // skip meshes far outside the view cone
    if (dz > 0 && dist > m.rad * 1.2) {
      const sx = Math.abs(dot(d, CAM.r)) - m.rad,
        sy = Math.abs(dot(d, CAM.u)) - m.rad;
      if (sx / dz > 1.1 || sy / dz > 0.7) continue;
    }
    if (m.noz && (m.thr ?? 0.6) > 0 && dist < 700 && (MODE === "fly" || MODE === "cine" || MODE === "eva") && PARTS.length < 900)
      for (const [x, y, z, r] of m.noz)
        if (Math.random() < 0.7 * (m.thr ?? 0.6)) {
          const j = () => (Math.random() - 0.5) * r * 0.5; // exhaust: hot sparks streaming off every engine
          PARTS.push({
            p: toW(m, [x + j(), y + j(), z]),
            v: add(mul(m.f, -(14 + r * 14) * (0.6 + Math.random() * 0.6)), m.v || [0, 0, 0]),
            l: 0.1 + Math.random() * 0.14 * (1 + r * 0.3),
            c: Math.random() < 0.35 ? 12 : Math.random() < 0.6 ? 4 : 3,
          });
        }
    // one transform per mesh straight into camera space, so each quad costs a few multiplies and no throwaway vectors
    const R = CAM.r,
      U = CAM.u,
      F = CAM.f,
      a00 = dot(R, m.r),
      a01 = dot(R, m.u),
      a02 = dot(R, m.f),
      a10 = dot(U, m.r),
      a11 = dot(U, m.u),
      a12 = dot(U, m.f),
      a20 = dot(F, m.r),
      a21 = dot(F, m.u),
      a22 = dot(F, m.f),
      t0 = dot(d, R),
      t1 = dot(d, U),
      t2 = dz,
      l0 = dot(LDIR, m.r),
      l1 = dot(LDIR, m.u),
      l2 = dot(LDIR, m.f),
      fogK = m.fog;
    const cv = v => [
      a00 * v[0] + a01 * v[1] + a02 * v[2] + t0,
      a10 * v[0] + a11 * v[1] + a12 * v[2] + t1,
      a20 * v[0] + a21 * v[1] + a22 * v[2] + t2,
    ];
    for (const q of m.quads) {
      const n = q.n,
        v0 = q.v[0],
        x0 = a00 * v0[0] + a01 * v0[1] + a02 * v0[2] + t0,
        y0 = a10 * v0[0] + a11 * v0[1] + a12 * v0[2] + t1,
        z0 = a20 * v0[0] + a21 * v0[1] + a22 * v0[2] + t2,
        nx = a00 * n[0] + a01 * n[1] + a02 * n[2],
        ny = a10 * n[0] + a11 * n[1] + a12 * n[2],
        nz = a20 * n[0] + a21 * n[1] + a22 * n[2],
        facing = nx * x0 + ny * y0 + nz * z0;
      if (facing >= 0) continue; // back face
      let cs = [[x0, y0, z0], cv(q.v[1]), cv(q.v[2]), cv(q.v[3])];
      const near = cs[0][2] < 0.3 || cs[1][2] < 0.3 || cs[2][2] < 0.3 || cs[3][2] < 0.3;
      if (near) {
        if (cs[0][2] < 0.3 && cs[1][2] < 0.3 && cs[2][2] < 0.3 && cs[3][2] < 0.3) continue;
        cs = clipNear(cs, 0.3);
        if (cs.length < 3) continue;
      }
      let z = 0,
        mnx = 1e9,
        mxx = -1e9,
        mny = 1e9,
        mxy = -1e9;
      const pts = new Array(cs.length);
      for (let i = 0; i < cs.length; i++) {
        const c = cs[i],
          iz = 1 / c[2],
          px0 = W / 2 + c[0] * iz * FOC,
          py0 = H / 2 - c[1] * iz * FOC;
        z += c[2];
        pts[i] = [px0, py0, iz];
        if (px0 < mnx) mnx = px0;
        if (px0 > mxx) mxx = px0;
        if (py0 < mny) mny = py0;
        if (py0 > mxy) mxy = py0;
      }
      if (mxx < 0 || mnx >= W || mxy < 0 || mny >= H) continue;
      z /= cs.length;
      let lvl;
      if (q.em) lvl = Math.min(1.3, z / (fogK * 2));
      else {
        const nd = -facing / Math.hypot(x0, y0, z0),
          ld = n[0] * l0 + n[1] * l1 + n[2] * l2;
        lvl = (1 - nd) * 1.2 + Math.min(2.6, z / fogK) - 0.2 - Math.max(0, ld) * 0.85;
      }
      polys.push({ pts, z, col: q.col, lvl, em: q.em, small: mxx - mnx < 3 && mxy - mny < 3 });
    }
  }
  polys.sort((a, b) => b.z - a.z);
  for (const p of polys) {
    fillPoly(p.pts, p.em ? p.col + 16 : p.col, p.lvl);
    if (!p.em && !p.small) {
      const c = 16 + p.col * NL + Math.max(0, Math.min(40, ((p.lvl + 0.45) * 8) | 0));
      for (let i = 0; i < p.pts.length; i++) {
        const a = p.pts[i],
          b = p.pts[(i + 1) % p.pts.length];
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 900) line3(a, b, c);
      }
    }
  }
}

// ===== the fleet: meshes =====
// the Concord: two great ring-tubes of city crossing at right angles like a gyroscope, meeting at the top and the bottom,
// the reactor Core in the middle with spokes out to both rings, and the loading bay hanging below on struts,
// its mouth lit and a swarm of ships waiting to go in
const C_RING = 150,
  C_TUBE = 95,
  C_RB = 900,
  C_BAY = [-680, -1150, 300],
  C_BAYS = [520, 200, 400];
const C_RINGS = [
  { b: { r: [1, 0, 0], u: [0, 0, -1], f: [0, 1, 0] }, c: 4, ax: 2, n: [0, 0, 1], w: 0.022 },
  { b: { r: [0, 0, 1], u: [1, 0, 0], f: [0, 1, 0] }, c: 11, ax: 0, n: [1, 0, 0], w: -0.017 },
]; // n: the axis each ring turns on, w: how fast   // ring A stands in the x-y plane, ring B in the y-z plane
const C_SPOKES = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
    [0, 1, 0],
    [0, -1, 0],
  ],
  C_SPOKER = [0, 0, 1, 1, -1, -1]; // which ring each spoke turns with (-1: fixed, it meets both)
// a ring-tube: a torus in its own x-z plane, hull plates, lit window bands and a rib every eighth segment
function ringQuads(Rb, r, lit) {
  const q = [],
    N = 72,
    n = 8,
    P = (t, f, rr) => [(Rb + rr * Math.cos(f)) * Math.cos(t), rr * Math.sin(f), (Rb + rr * Math.cos(f)) * Math.sin(t)],
    Nm = (t, f) => [Math.cos(f) * Math.cos(t), Math.sin(f), Math.cos(f) * Math.sin(t)],
    quad = (t0, t1, f0, f1, rr, col, em) =>
      q.push({ n: Nm((t0 + t1) / 2, (f0 + f1) / 2), v: [P(t0, f0, rr), P(t0, f1, rr), P(t1, f1, rr), P(t1, f0, rr)], col, em });
  for (let i = 0; i < N; i++) {
    const t0 = (i / N) * Math.PI * 2,
      t1 = ((i + 1) / N) * Math.PI * 2,
      dt = t1 - t0;
    for (let j = 0; j < n; j++) {
      const f0 = ((j - 0.5) / n) * Math.PI * 2,
        f1 = ((j + 0.5) / n) * Math.PI * 2,
        df = f1 - f0;
      quad(t0, t1, f0, f1, r, (i + j) % 2 ? 13 : 14, 0);
      if (rnd() < 0.6) {
        const a = t0 + dt * (0.1 + rnd() * 0.3),
          b = a + dt * (0.2 + rnd() * 0.35);
        quad(a, b, f0 + df * 0.3, f0 + df * 0.42, r + 1.5, rnd() < 0.65 ? lit : pick([4, 11, 12, 3]), 1);
      }
      if (rnd() < 0.4) {
        const a = t0 + dt * (0.5 + rnd() * 0.2),
          b = Math.min(t1, a + dt * (0.15 + rnd() * 0.25));
        quad(a, b, f0 + df * 0.6, f0 + df * 0.7, r + 1.5, rnd() < 0.5 ? lit : 12, 1);
      }
      if (i % 9 === 0) quad(t0, t0 + dt * 0.25, f0, f1, r + 6, 12, 0);
    }
  }
  return q;
}
function spokeQuads(L) {
  const q = [];
  box(q, 0, 0, L / 2, 34, 34, L, 13);
  box(q, 0, 17.3, L / 2, 6, 0.5, L * 0.9, 11, 1, 0, 4);
  box(q, 0, -17.3, L / 2, 6, 0.5, L * 0.9, 4, 1, 0, 8);
  for (let z = 80; z < L - 40; z += 120) box(q, 0, 0, z, 44, 44, 12, 12);
  return q;
}
function strutQuads(L) {
  const q = [];
  box(q, 0, 0, L / 2, 24, 24, L, 13);
  box(q, 0, 7.3, L / 2, 2, 0.5, L * 0.9, 5, 1, 0, 4);
  return q;
}
function coreQuads() {
  const q = [],
    n = 24;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      w = 2 * C_RING * Math.tan(Math.PI / n) * 1.05;
    box(q, Math.cos(a) * C_RING, Math.sin(a) * C_RING, 0, 44, w, 50, i % 2 ? 13 : 14, 0, a, 63);
    box(q, Math.cos(a) * (C_RING + 22.4), Math.sin(a) * (C_RING + 22.4), 0, 0.5, w * 0.7, 8, i % 3 ? 4 : 12, 1, a, 1);
    box(q, Math.cos(a) * C_RING, Math.sin(a) * C_RING, 25.3, 30, w * 0.6, 0.5, i % 2 ? 11 : 4, 1, a, 16);
  }
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    box(q, Math.cos(a) * 48, Math.sin(a) * 48, 0, 6, 40, 80, 11, 1, a, 1);
  } // the reactor, burning
  box(q, 0, 0, 0, 70, 70, 60, 15, 0, Math.PI / 8);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    box(q, Math.cos(a) * 95, Math.sin(a) * 95, 0, 100, 10, 10, 15, 0, a);
  } // spokes
  return q;
}
function bayQuads() {
  const q = [],
    [X, Y, Z] = C_BAYS;
  box(q, 0, 0, 0, X, Y, Z, 13, 0, 0, 63 - 16);
  for (let x = -X / 2 + 30; x < X / 2; x += 60)
    for (const y of [-Y / 4, Y / 4]) box(q, x, y, 0, X / 12, Y / 3, Z + 1, 14, 0, 0, 3); // the hull, open at the mouth
  for (let x = -X / 2 + 20; x < X / 2; x += 40) box(q, x, Y / 2 + 0.3, 0, 4, 0.5, Z - 20, 4, 1, 0, 4); // landing lights on the roof
  box(q, 0, 0, Z / 2 - 3, X - 24, Y - 24, 2, 0, 0, 0, 16); // the mouth: dark inside...
  for (let r = 0; r < 4; r++)
    for (let c = 0; c < 12; c++)
      box(q, -X / 2 + 30 + (c * (X - 60)) / 11, -Y / 2 + 28 + r * 28, Z / 2 - 2, 8, 3, 0.5, rnd() < 0.5 ? 4 : 12, 1, 0, 16); // ...and the pads' lights deep in it
  for (const [x, y, sx, sy] of [
    [0, Y / 2 - 6, X, 12],
    [0, -Y / 2 + 6, X, 12],
    [-X / 2 + 6, 0, 12, Y],
    [X / 2 - 6, 0, 12, Y],
  ])
    box(q, x, y, Z / 2, sx, sy, 3, 13, 0, 0, 16);
  for (const [x, y, sx, sy] of [
    [0, Y / 2 - 12.5, X - 24, 1.5],
    [0, -Y / 2 + 12.5, X - 24, 1.5],
    [-X / 2 + 12.5, 0, 1.5, Y - 24],
    [X / 2 - 12.5, 0, 1.5, Y - 24],
  ])
    box(q, x, y, Z / 2 + 1.8, sx, sy, 0.5, 5, 1, 0, 16); // green docking frame
  return q;
}
function swarmQuads() {
  const q = [];
  seed = 73;
  for (let i = 0; i < 90; i++) {
    const x = (rnd() - 0.5) * 700,
      y = (rnd() - 0.5) * 320,
      z = 40 + Math.pow(rnd(), 0.7) * 900,
      s = 2 + rnd() * 5;
    const k = rnd(),
      pr = k < 0.4 ? HULLP : k < 0.7 ? OCT : KEEL,
      c = rnd() < 0.5 ? 13 : 14; // little shaped hulls: tugs, tenders, shuttles waiting their turn at the bay
    loft(
      q,
      pr,
      [
        [z - s * 1.1, s * 0.4, s * 0.25, x, y],
        [z - s * 0.6, s * 0.5, s * 0.32, x, y],
        [z + s * 0.5, s * 0.45, s * 0.3, x, y],
        [z + s * 1.2, s * 0.12, s * 0.1, x, y],
      ],
      (i, j) => (i === 1 && j === 1 ? (c === 13 ? 14 : 13) : c),
      0,
      2,
    );
    loft(
      q,
      ring(6),
      [
        [z - s * 1.15, s * 0.22, s * 0.18, x, y],
        [z - s * 1.2, s * 0.22, s * 0.18, x, y],
      ],
      4,
      1,
      2,
    );
    loft(
      q,
      ring(6),
      [
        [z - s * 1.21, s * 0.11, s * 0.09, x, y],
        [z - s * 1.24, s * 0.11, s * 0.09, x, y],
      ],
      12,
      1,
      2,
    );
    box(q, x, y + s * 0.3, z + s * 0.5, s * 0.25, 0.2, s * 0.35, rnd() < 0.5 ? 4 : 11, 1, 0, 4);
  }
  return q;
}
function courierQuads() {
  const q = [];
  loft(
    q,
    KEEL,
    [
      [-24, 5.6, 4.4],
      [-20, 7, 5],
      [16, 7, 5],
      [22, 5, 4],
      [26, 1.6, 1.4],
    ],
    alt(13, 14),
  );
  loft(
    q,
    OCT,
    [
      [18, 0.3, 0.2, 0, 4.4],
      [20, 3.4, 1.4, 0, 5.4],
      [24, 2.2, 0.8, 0, 4.8],
      [25.4, 0.3, 0.2, 0, 4.2],
    ],
    9,
    0,
  );
  box(q, 0, 5.6, 22, 4, 0.3, 2, 10, 1, 0, 4);
  mirror(s => {
    loft(
      q,
      RND,
      [
        [-28, 2.4, 2.4, s * 6, 0],
        [-26.5, 3, 3, s * 6, 0],
        [-20, 2.8, 2.8, s * 6, 0],
        [-18, 1.6, 1.6, s * 6, 0],
      ],
      15,
      0,
      2,
    );
    box(q, s * 6, 0, -28.2, 4, 4, 0.3, 15, 0, 0, 32);
  });
  loft(
    q,
    OCT,
    [
      [-14, 1.4, 1.4, 0, 5.2],
      [6, 1.4, 1.4, 0, 5.2],
    ],
    14,
  );
  box(q, 7, 4, 8, 2, 3, 12, 2);
  box(q, -9, -1, 4, 4, 1, 14, 14, 0, 0.5);
  box(q, 7.2, 0, -6, 0.5, 5, 4, 5, 1, 0, 1);
  box(q, -7.2, 0, 10, 0.5, 1, 1, 2, 1, 0, 2);
  for (let z = -18; z <= 18; z += 6) box(q, 0, -5.2, z, 6, 0.4, 2, 15, 0, 0, 8);
  return q;
}
// --- shaped hulls: a loft sweeps a cross-section outline along z through scaled, shifted sections, so noses taper,
// engines are round and hulls have chines; a slab is a flat plate (wings, fins) with thickness
const ring = n =>
  Array.from({ length: n }, (_, i) => [
    Math.cos((i / n) * Math.PI * 2 + Math.PI / n),
    Math.sin((i / n) * Math.PI * 2 + Math.PI / n),
  ]);
const OCT = ring(8),
  RND = ring(10),
  HULLP = [
    [1, 0.1],
    [0.8, 0.75],
    [-0.8, 0.75],
    [-1, 0.1],
    [-0.75, -0.7],
    [0.75, -0.7],
  ],
  KEEL = [
    [1, 0.3],
    [0.6, 0.85],
    [-0.6, 0.85],
    [-1, 0.3],
    [-0.55, -0.6],
    [0, -1],
    [0.55, -0.6],
  ];
function qface(q, v, out, col, em) {
  let n = cross(sub(v[2], v[0]), sub(v[3], v[1]));
  if (len(n) < 1e-9) n = cross(sub(v[1], v[0]), sub(v[2], v[0]));
  if (len(n) < 1e-9) return;
  n = norm(n);
  const m = mul(add(add(v[0], v[1]), add(v[2], v[3])), 0.25);
  if (dot(n, sub(m, out)) < 0) n = mul(n, -1);
  q.push({ n, v, col, em: !!em });
}
function loft(q, prof, secs, col, em, caps) {
  const n = prof.length,
    R = secs.map(([z, sx, sy, ox = 0, oy = 0]) => prof.map(([x, y]) => [ox + x * sx, oy + y * sy, z])),
    C = secs.map(([z, , , ox = 0, oy = 0]) => [ox, oy, z]);
  const cf = (i, j) => (typeof col === "function" ? col(i, j) : col),
    ef = (i, j) => (typeof em === "function" ? em(i, j) : em);
  for (let i = 0; i < R.length - 1; i++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      qface(q, [R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], mul(add(C[i], C[i + 1]), 0.5), cf(i, j), ef(i, j));
    }
  caps = caps ?? 3;
  for (const [e, s] of [
    [1, 0],
    [2, R.length - 1],
  ])
    if (caps & e) {
      const c = C[s],
        o = add(c, [0, 0, s ? -1 : 1]);
      for (let j = 0; j < n; j++)
        qface(q, [c, R[s][j], R[s][(j + 1) % n], c], o, typeof caps === "object" ? caps : cf(s, j), ef(s, j));
    }
  return q;
}
// a flat plate: corners [a,b] in the plane (a along x for 'y' plates, along y for 'x' plates), z second
function slab(q, pts, ax, off, t, col, em) {
  const P = (p, d) => (ax === "y" ? [p[0], off + d, p[1]] : [off + d, p[0], p[1]]),
    top = pts.map(p => P(p, t / 2)),
    bot = pts.map(p => P(p, -t / 2)),
    c = P([pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length], 0);
  qface(q, top, c, col, em);
  qface(q, bot, c, col, em);
  for (let i = 0; i < pts.length; i++) {
    const k = (i + 1) % pts.length;
    qface(q, [top[i], top[k], bot[k], bot[i]], c, col, em);
  }
  return q;
}
const mirror = fn => {
  for (const s of [-1, 1]) fn(s);
};
const alt = (a, b) => (i, j) => ((i + j) % 2 ? a : b);
// an engine: a dark flared bell with cooling ribs, a white-hot throat and a short shaped flame behind it
function nozzle(q, x, y, z, r) {
  loft(
    q,
    RND,
    [
      [z + r * 0.9, r * 0.7, r * 0.7, x, y],
      [z + r * 0.3, r * 0.85, r * 0.85, x, y],
      [z, r, r, x, y],
      [z - r * 0.15, r * 1.08, r * 1.08, x, y],
    ],
    (i, j) => (j % 2 ? 15 : 14),
    0,
    0,
  );
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * Math.PI * 2 + 0.4;
    box(q, x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, z + r * 0.45, r * 0.18, r * 0.18, r * 0.7, 13);
  }
  loft(
    q,
    RND,
    [
      [z + r * 0.05, r * 0.9, r * 0.9, x, y],
      [z - r * 0.02, r * 0.9, r * 0.9, x, y],
    ],
    4,
    1,
    2,
  );
  loft(
    q,
    RND,
    [
      [z - 0.01, r * 0.55, r * 0.55, x, y],
      [z - r * 0.05, r * 0.55, r * 0.55, x, y],
    ],
    12,
    1,
    2,
  );
  loft(
    q,
    RND,
    [
      [z - r * 0.1, r * 0.62, r * 0.62, x, y],
      [z - r * 1.2, r * 0.46, r * 0.46, x, y],
      [z - r * 2.6, r * 0.22, r * 0.22, x, y],
      [z - r * 4, r * 0.04, r * 0.04, x, y],
    ],
    (i, j) => (i === 0 ? 12 : i === 1 ? 4 : 3),
    1,
    0,
  );
  (q.noz = q.noz || []).push([x, y, z - r * 0.2, r]);
  return q;
}
function raiderQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-5, 1.5, 0.9],
      [-3, 1.9, 1.1],
      [1, 1.6, 1],
      [4, 0.9, 0.6],
      [6.2, 0.15, 0.12],
    ],
    alt(2, 1),
  );
  loft(
    q,
    OCT,
    [
      [-0.5, 0.2, 0.2, 0, 0.9],
      [0.4, 0.8, 0.55, 0, 1.15],
      [2.4, 0.6, 0.4, 0, 1.05],
      [3.2, 0.1, 0.1, 0, 0.85],
    ],
    4,
    1,
  );
  mirror(s => {
    slab(
      q,
      [
        [s * 1.6, 1.4],
        [s * 8.6, -2.6],
        [s * 8.6, -4.4],
        [s * 1.6, -3.6],
      ],
      "y",
      -0.1,
      0.28,
      1,
    );
    box(q, s * 8.6, -0.1, -2.4, 0.6, 0.6, 4.2, 15);
    box(q, s * 8.6, -0.1, -0.2, 0.25, 0.25, 0.6, 3, 1);
    slab(
      q,
      [
        [0.2, -3.2],
        [2.3, -4.6],
        [2.3, -5.4],
        [0.2, -5],
      ],
      "x",
      s * 1.1,
      0.2,
      2,
    );
    nozzle(q, s * 1, 0, -5.05, 0.36);
  });
  return q;
}
function skiffQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-5.6, 2, 1.25],
      [-3, 2.6, 1.55],
      [2, 2.5, 1.55],
      [5, 1.9, 1.3],
      [7.5, 1.1, 0.85],
      [9.2, 0.22, 0.18, 0, -0.2],
    ],
    alt(14, 13),
  );
  loft(
    q,
    OCT,
    [
      [0.8, 0.15, 0.1, 0, 1.3],
      [1.7, 1.1, 0.6, 0, 1.65],
      [3.8, 1.05, 0.55, 0, 1.55],
      [5, 0.2, 0.15, 0, 1.2],
    ],
    10,
    1,
  );
  mirror(s => {
    slab(
      q,
      [
        [s * 2.4, 1.4],
        [s * 7.9, -1.4],
        [s * 7.9, -3],
        [s * 2.4, -4.2],
      ],
      "y",
      -0.55,
      0.32,
      15,
    );
    box(q, s * 7.9, -0.55, -2.2, 0.3, 0.5, 1.8, s > 0 ? 2 : 5, 1);
    loft(
      q,
      RND,
      [
        [-6.3, 0.65, 0.65, s * 3.2, -0.4],
        [-5.8, 0.9, 0.9, s * 3.2, -0.4],
        [-1, 0.85, 0.85, s * 3.2, -0.4],
        [1, 0.4, 0.4, s * 3.2, -0.4],
      ],
      15,
      0,
      2,
    );
    nozzle(q, s * 3.2, -0.4, -6.3, 0.55);
  });
  slab(
    q,
    [
      [1, -1.5],
      [2.9, -4.2],
      [2.9, -5.4],
      [1, -5.2],
    ],
    "x",
    0,
    0.25,
    15,
  );
  box(q, 0, 2.8, -4.6, 0.2, 0.3, 0.6, 2, 1);
  box(q, 0, -1.35, 0, 2.8, 0.2, 6, 4, 0, 0, 8);
  for (const z of [-2, 0, 2]) (box(q, 2.55, 0.3, z, 0.1, 0.5, 1, 4, 1, 0, 1), box(q, -2.55, 0.3, z, 0.1, 0.5, 1, 4, 1, 0, 2));
  return q;
}
function shuttleQuads() {
  const q = [];
  loft(
    q,
    OCT,
    [
      [-5, 1.7, 1.4],
      [-3, 2.1, 1.6],
      [2.5, 2.1, 1.6],
      [4.6, 1.3, 1],
      [5.6, 0.3, 0.25],
    ],
    alt(13, 12),
  );
  loft(
    q,
    OCT,
    [
      [2, 0.1, 0.1, 0, 1.2],
      [2.8, 1, 0.4, 0, 1.45],
      [4.6, 0.2, 0.1, 0, 1.1],
    ],
    10,
    1,
  );
  mirror(s => nozzle(q, s * 0.65, 0, -5.05, 0.55));
  box(q, 0, 1.7, 0, 0.3, 0.2, 5, 9, 1, 0, 4);
  mirror(s => {
    box(q, s * 2.15, 0, 0, 0.1, 0.5, 4, 9, 1, 0, s > 0 ? 1 : 2);
    slab(
      q,
      [
        [s * 1.8, -1],
        [s * 3.4, -3],
        [s * 3.4, -4.4],
        [s * 1.8, -4],
      ],
      "y",
      -0.6,
      0.2,
      14,
    );
  });
  return q;
}
// your runner: a courier with a cabin up front and the sealed vault behind it, coupled at a collar where they cut it apart
function runnerQuads(part) {
  const q = [];
  if (part !== "rear") {
    loft(
      q,
      KEEL,
      [
        [2.2, 3.3, 2.7],
        [6, 3.6, 2.9],
        [12, 3.4, 2.7],
        [15.5, 2.6, 2.1],
        [18, 1.4, 1.2],
        [19.8, 0.25, 0.2, 0, -0.3],
      ],
      alt(13, 12),
    );
    loft(
      q,
      OCT,
      [
        [11.6, 0.2, 0.1, 0, 2.4],
        [12.8, 1.9, 0.8, 0, 2.85],
        [15.4, 1.6, 0.6, 0, 2.6],
        [16.8, 0.2, 0.15, 0, 2.1],
      ],
      10,
      1,
    );
    for (const z of [5, 7.5, 10]) mirror(s => box(q, s * 3.5, 0.9, z, 0.15, 0.6, 1.4, 4, 1, 0, s > 0 ? 1 : 2));
    box(q, 0, 3.2, 7, 0.25, 2.4, 0.25, 15);
    box(q, 0, 4.5, 7, 0.6, 0.6, 0.6, 2, 1);
    loft(
      q,
      OCT,
      [
        [6, 0.1, 0.1, 1.6, 3.3],
        [6.3, 1, 0.15, 1.6, 3.6],
        [6.6, 0.1, 0.1, 1.6, 3.3],
      ],
      14,
    );
    loft(
      q,
      OCT,
      [
        [1.6, 3.6, 3.6],
        [3.2, 3.6, 3.6],
      ],
      15,
    );
    mirror(s =>
      slab(
        q,
        [
          [s * 3, 8],
          [s * 5.2, 4],
          [s * 5.2, 2.6],
          [s * 3, 3],
        ],
        "y",
        -1.4,
        0.3,
        15,
      ),
    );
  }
  if (part !== "front") {
    loft(
      q,
      OCT,
      [
        [-13, 4.4, 4],
        [-12, 4.8, 4.4],
        [0, 4.8, 4.4],
        [1.6, 3.4, 3.4],
      ],
      alt(14, 15),
    );
    for (const z of [-11, -6, -1])
      loft(
        q,
        OCT,
        [
          [z - 0.35, 5.1, 4.7],
          [z + 0.35, 5.1, 4.7],
        ],
        11,
        1,
        0,
      );
    mirror(s => {
      box(q, s * 4.85, 0, -6, 0.2, 2.6, 3, 4, 1, 0, s > 0 ? 1 : 2);
      box(q, s * 2.8, -0.5, -13.5, 1.2, 1.2, 2, 15);
      loft(
        q,
        RND,
        [
          [-18.4, 1.1, 1.1, s * 3.6, -0.5],
          [-17.6, 1.5, 1.5, s * 3.6, -0.5],
          [-13.6, 1.4, 1.4, s * 3.6, -0.5],
          [-12.4, 0.7, 0.7, s * 3.6, -0.5],
        ],
        alt(15, 14),
        0,
        2,
      );
      nozzle(q, s * 3.6, -0.5, -18.4, 0.95);
    });
    box(q, 0, 4.5, -6, 3, 0.3, 6, 15, 0, 0, 4);
  }
  return q;
}
// the Unchained: raw hulls in Unvoted red. A heavy hauler with claws, and the picket cutter they leave behind to strip wrecks
function haulerQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-28, 11.5, 6.5],
      [-20, 13, 7],
      [14, 13, 7],
      [24, 10.5, 5.6],
      [30.5, 6.5, 3.6],
    ],
    (i, j) => (j === 0 || j === 3 ? 2 : i % 2 ? 15 : 1),
  );
  loft(
    q,
    HULLP,
    [
      [-14, 4.6, 2.4, 0, 8.2],
      [-6, 6, 3, 0, 9.6],
      [3, 4.6, 2.4, 0, 9],
      [6, 1.5, 1, 0, 8],
    ],
    1,
  );
  for (let x = -4; x <= 4; x += 2) box(q, x, 10.6, 2.4, 1.4, 0.8, 0.2, 4, 1, 0, 16);
  mirror(s => {
    loft(
      q,
      RND,
      [
        [-26.2, 3, 3, s * 15, 0],
        [-24, 3.6, 3.6, s * 15, 0],
        [-6, 3.6, 3.6, s * 15, 0],
        [-2, 2, 2, s * 15, 0],
      ],
      alt(15, 14),
      0,
      2,
    );
    nozzle(q, s * 15, 0, -26.2, 2.2);
    box(q, s * 10.5, 0, -14, 6, 2, 8, 15);
    box(q, s * 7, -6, 30, 3, 3, 8, 13);
    loft(
      q,
      OCT,
      [
        [33.6, 0.8, 0.8, s * 7, -6],
        [34.6, 2.1, 2.1, s * 7, -6],
        [35.2, 0.6, 0.6, s * 7, -6],
      ],
      12,
      1,
    );
    for (let z = -18; z <= 18; z += 9) box(q, s * 13.15, 2.6, z, 0.2, 1.4, 3.6, 4, 1, 0, s > 0 ? 1 : 2);
  });
  box(q, 0, -8, 29, 4, 3, 6, 13);
  loft(
    q,
    OCT,
    [
      [32, 0.8, 0.8, 0, -8],
      [33.4, 1.2, 1.2, 0, -8],
    ],
    11,
    1,
  );
  box(q, 0, -7.4, 0, 16, 1.4, 26, 15);
  for (const z of [-10, 0, 10]) box(q, 0, -9, z, 18, 1, 1.2, 14);
  for (const x of [-4.2, 0, 4.2]) nozzle(q, x, 0, -28.3, 1.9);
  return q;
}
function titheQuads() {
  const q = [];
  loft(
    q,
    HULLP,
    [
      [-8.6, 3.1, 2],
      [-6, 3.7, 2.3],
      [4, 3.7, 2.3],
      [8, 2.6, 1.7],
      [10.8, 1.1, 0.8, 0, -0.2],
    ],
    (i, j) => (i === 1 && (j === 0 || j === 3) ? 2 : alt(14, 13)(i, j)),
  );
  loft(
    q,
    OCT,
    [
      [5.4, 0.2, 0.1, 0, 1.6],
      [6.4, 1.7, 0.6, 0, 2.1],
      [8.2, 1.2, 0.4, 0, 1.8],
      [9, 0.2, 0.1, 0, 1.5],
    ],
    4,
    1,
  );
  mirror(s => {
    slab(
      q,
      [
        [s * 3.6, 2],
        [s * 6.4, -0.5],
        [s * 6.4, -3.8],
        [s * 3.6, -5],
      ],
      "y",
      -0.6,
      0.4,
      15,
    );
    loft(
      q,
      RND,
      [
        [-9.6, 0.8, 0.8, s * 3, 0],
        [-9.1, 1.1, 1.1, s * 3, 0],
        [-5.4, 1, 1, s * 3, 0],
        [-4.4, 0.5, 0.5, s * 3, 0],
      ],
      15,
      0,
      2,
    );
    nozzle(q, s * 3, 0, -9.6, 0.75);
    box(q, s * 3.75, 0, 1, 0.2, 2.6, 2.6, 5, 1, 0, s > 0 ? 1 : 2);
    box(q, s * 6.4, -0.6, -1.5, 0.3, 0.4, 1.4, 2, 1);
  });
  slab(
    q,
    [
      [1.4, -2.6],
      [3.4, -5.2],
      [3.4, -6.4],
      [1.4, -6],
    ],
    "x",
    0,
    0.25,
    2,
  );
  return q;
}
function arkQuads(L, col) {
  const q = [];
  loft(
    q,
    OCT,
    [
      [-L / 2 - 60, 60, 60],
      [-L / 2, 118, 118],
      [L / 2, 118, 118],
      [L / 2 + 50, 70, 70],
    ],
    (i, j) => (i === 1 ? (j % 2 ? col : 14) : 15),
  );
  for (const z of [-L * 0.3, L * 0.3])
    loft(
      q,
      OCT,
      [
        [z - 30, 150, 150],
        [z - 22, 162, 162],
        [z + 22, 162, 162],
        [z + 30, 150, 150],
      ],
      alt(14, 15),
    );
  loft(
    q,
    OCT,
    [
      [L / 2 + 40, 70, 70],
      [L / 2 + 90, 50, 50],
      [L / 2 + 120, 20, 20],
    ],
    15,
  );
  for (let z = -L / 2 + 60; z < L / 2 - 40; z += 70)
    for (const y of [-60, 0, 60]) {
      const c = (z / 70 + y) & 1 ? 4 : 11;
      box(q, 116, y * 0.8, z, 0.5, 8, 34, c, 1, 0, 1);
      box(q, -116, y * 0.8, z, 0.5, 8, 34, c, 1, 0, 2);
      box(q, y * 0.8, 116, z, 8, 0.5, 34, 4, 1, 0, 4);
      box(q, y * 0.8, -116, z, 8, 0.5, 34, 3, 1, 0, 8);
    }
  return q;
}
function debrisQuads() {
  const q = [],
    n = 5 + ((rnd() * 3) | 0),
    R = 1.5 + rnd() * 2,
    pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2,
      r = R * (0.55 + rnd() * 0.6);
    pts.push([Math.cos(a) * r, Math.sin(a) * r]);
  } // a torn piece of hull plate with a rib
  slab(q, pts, "y", 0, 0.25, rnd() < 0.5 ? 14 : 15);
  box(q, 0, 0.25, 0, R * 1.4, 0.3, 0.3, 13, 0, rnd() * 3);
  return q;
}
// the rings turn slowly on their own axes, each spoke with its ring; the top and bottom crossings stay put
const rotAx = (v, a, t) => {
  const c = Math.cos(t),
    s = Math.sin(t),
    k = dot(a, v),
    x = cross(a, v);
  return [
    v[0] * c + x[0] * s + a[0] * k * (1 - c),
    v[1] * c + x[1] * s + a[1] * k * (1 - c),
    v[2] * c + x[2] * s + a[2] * k * (1 - c),
  ];
};
function spinStation() {
  for (const R of C_RINGS) {
    const t = TIME * R.w;
    R.m.r = rotAx(R.b.r, R.n, t);
    R.m.u = rotAx(R.b.u, R.n, t);
    R.m.f = rotAx(R.b.f, R.n, t);
  }
  C_SPOKES.forEach((S, i) => {
    const R = C_RINGS[C_SPOKER[i]];
    if (!R) return;
    S.d = rotAx(S.d0, R.n, TIME * R.w);
    const b = basis(S.d, R.n);
    S.m.f = b.f;
    S.m.r = b.r;
    S.m.u = b.u;
    S.m.pos = mul(S.d, C_RING + 20);
  });
  const c = STN[0],
    t = TIME * 0.06;
  c.r = [Math.cos(t), Math.sin(t), 0];
  c.u = [-Math.sin(t), Math.cos(t), 0];
} // the reactor ring turns too
// struts from the bay's roof up to the bottom of the rings
const C_STRUTS = [
  [add(C_BAY, [180, 100, -150]), [0, -C_RB + 60, 0]],
  [add(C_BAY, [-180, 100, -150]), [-640, -Math.sqrt(C_RB * C_RB - 640 * 640) + 60, 0]],
  [add(C_BAY, [180, 100, 150]), [0, -Math.sqrt(C_RB * C_RB - 300 * 300) + 60, 300]],
];
seed = 61;
const STN = [
  mesh(coreQuads(), [0, 0, 0], null, 5000, 200),
  mesh(bayQuads(), C_BAY, null, 12000, 360),
  mesh(swarmQuads(), add(C_BAY, [0, 0, C_BAYS[2] / 2]), null, 3000, 800),
  ...C_RINGS.map(R => (R.m = mesh(ringQuads(C_RB, C_TUBE, R.c), [0, 0, 0], R.b, 12000, C_RB + 120))),
  ...C_SPOKES.map(
    (d, i) =>
      (C_SPOKES[i] = {
        d0: d,
        d,
        m: mesh(
          spokeQuads(C_RB - C_RING - 40),
          mul(d, C_RING + 20),
          basis(d, Math.abs(d[1]) > 0.5 ? [1, 0, 0] : [0, 1, 0]),
          10000,
          C_RB / 2,
        ),
      }),
  ).map(o => o.m),
  ...C_STRUTS.map(([a, b]) => mesh(strutQuads(len(sub(b, a))), a, basis(sub(b, a), [0, 0, 1]), 12000, len(sub(b, a)) / 2 + 20)),
];
// the hull is solid: push the skiff back out of whatever it flew into
function stationHit(p) {
  const out = (n, d) => ({ n: norm(n), d });
  const b = sub(p, C_BAY),
    [X, Y, Z] = C_BAYS;
  if (Math.abs(b[0]) < X / 2 + 3 && Math.abs(b[1]) < Y / 2 + 3 && Math.abs(b[2]) < Z / 2 + 3) {
    const ax = [X / 2 + 3 - Math.abs(b[0]), Y / 2 + 3 - Math.abs(b[1]), Z / 2 + 3 - Math.abs(b[2])],
      i = ax.indexOf(Math.min(...ax));
    const n = [0, 0, 0];
    n[i] = Math.sign(b[i] || 1);
    return out(n, ax[i]);
  }
  const rr = Math.hypot(p[0], p[1]),
    dr = rr - C_RING;
  if (Math.hypot(dr, p[2]) < 34) {
    const n = [(p[0] / rr) * dr, (p[1] / rr) * dr, p[2]];
    return out(n, 34 - Math.hypot(dr, p[2]));
  }
  if (rr < 60 && Math.abs(p[2]) < 44) return out([p[0], p[1], 0], 60 - rr);
  for (const R of C_RINGS) {
    const q = p.slice();
    q[R.ax] = 0;
    const l = len(q) || 1,
      c = sub(p, mul(q, C_RB / l)),
      d = len(c);
    if (d < C_TUBE + 4) return out(c, C_TUBE + 4 - d);
  } // the two rings
  for (const { d } of C_SPOKES) {
    const t = clamp(dot(p, d), C_RING, C_RB),
      c = sub(p, mul(d, t)),
      e = len(c);
    if (e < 24) return out(c, 24 - e);
  }
  return null;
}
const COURIER_POS = [240, 80, 900];
const COURIER = mesh(courierQuads(), COURIER_POS, basis([0.3, -0.1, 1], [0.2, 1, 0]), 900, 40);
const ARKS = [
  mesh(arkQuads(1400, 15), [-2600, 500, -2800], basis([1, 0, 0.2]), 5000, 900),
  mesh(arkQuads(1000, 8), [3400, -700, 1500], basis([0, 0.1, 1]), 5000, 700),
  mesh(arkQuads(1800, 15), [900, 1500, 4200], basis([1, 0, -0.4]), 5000, 1100),
];
const TRAFFIC = [];
seed = 5;
for (let i = 0; i < 5; i++) {
  const A = [rnd() * 600 - 300, rnd() * 300 - 150, -400 + rnd() * 200],
    B = [rnd() * 1600 - 800, rnd() * 800 - 400, 1400 + rnd() * 800];
  TRAFFIC.push({ A, B, ph: rnd(), sp: 0.012 + rnd() * 0.01, m: mesh(shuttleQuads(), A.slice(), basis(sub(B, A)), 1200, 8) });
}
seed = 11;
const DEBRIS = [];
for (let i = 0; i < 14; i++) {
  const p = add(COURIER_POS, [rnd() * 90 - 45, rnd() * 60 - 30, rnd() * 90 - 45]);
  DEBRIS.push({
    m: mesh(debrisQuads(), p, basis([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 600, 4),
    ax: norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]),
    sp: 0.3 + rnd(),
  });
}
const SKIFF = mesh(skiffQuads(), [0, 0, 0], null, 600, 8);

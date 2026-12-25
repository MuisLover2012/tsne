// ===== carve: holes in what is made of boxes, voxel by voxel. For bodies (68c) and things (68d) =====
// A mover's boxes are cut round a ball: what lay in it is gone, the edge is left in small cubes, and the mover is packed again for the card.
// Small cubes that fly and stay lying are a pool of their own (PLACE.bits), moved by scrapTick (48).
const HOLES = { most: 112, torn: new Set() };
const CVA = v3(), CVB = v3(), CVC = v3(); // prettier-ignore

// once a place is made: its small cubes, waiting unseen
function bitsReady() {
  if (!PLACE.fight) return;
  PLACE.bits = [];
  for (let i = 0; i < HOLES.most; i++) {
    const m = new Mover("scrap:bit" + i, PLACE.rooms[0], [0, -50, 0]);
    m.box(-0.02, -0.02, -0.02, 0.02, 0.02, 0.02, [0.3, 0.3, 0.3], { solid: false, noShadow: true, wear: 0.4, rim: 0 });
    Object.assign(m, { scrap: true, hidden: true, mat: new Float32Array(ONE) });
    PLACE.movers.push(m);
    PLACE.bits.push({
      m,
      small: true,
      on: false,
      still: false,
      x: 0,
      y: 0,
      z: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      yaw: 0,
      rx: 0,
      rz: 0,
      wy: 0,
      wx: 0,
      wz: 0,
      l: 1,
      t: 1,
      w: 1,
      down: 0,
    });
  }
}
// one cube, about `size` wide, flies off in room r
function bitFly(r, c, x, y, z, size, vx, vy, vz) {
  if (!PLACE.bits) return;
  const q = () => size * (0.7 + Math.random() * 0.6);
  scrapFly(r, c, x, y, z, q(), q(), q(), Math.random() * 6.3, 0, vx, vy, vz, PLACE.bits);
}

// ---- cutting ----
// the list `L` without the ball of radius r round c (in the list's own metres), cut in cubes of s. edge: the colour of the cut, mixed in by `burn`
function boxesCarve(L, c, r, s, edge, burn = 0.6) {
  const out = [], r1 = r + s * 1.8; // prettier-ignore
  for (const b of L) {
    const lo = b.lo || b.a, hi = b.hi || b.b; // prettier-ignore
    let d2 = 0;
    for (let i = 0; i < 3; i++) d2 += (c[i] - clamp(c[i], lo[i], hi[i])) ** 2;
    if (d2 > r * r) {
      out.push(b);
      continue;
    }
    if (b.turn || b.glow) {
      // (what stands askew, or shines, goes whole once its middle is in the hole)
      if (len3(...lo.map((v, i) => (v + hi[i]) / 2 - c[i])) > r) out.push(b);
      continue;
    }
    const part = (a, e, col) => out.push({ ...b, a, b: e, c: col || b.c, lo: undefined, hi: undefined, near: undefined, far: undefined, rim: 0, seed: b.seed ?? hash(b.a[0] * 3.1 + b.a[1] * 7.7 + b.a[2] * 5.3 + b.b[0]) }); // prettier-ignore
    // first the slabs that lie outside the cube round the ball, then the cube in small ones
    const p = [...b.a], q = [...b.b]; // prettier-ignore
    for (let i = 0; i < 3; i++) {
      const u = Math.max(p[i], p[i] + Math.floor((c[i] - r1 - p[i]) / s) * s), v = Math.min(q[i], p[i] + Math.ceil((c[i] + r1 - p[i]) / s) * s); // prettier-ignore
      if (u > p[i] + 1e-5)
        (part(
          [...p],
          q.map((n, k) => (k === i ? u : n)),
        ),
          (p[i] = u));
      if (v < q[i] - 1e-5) (part(p.map((n, k) => (k === i ? v : n)), [...q]), (q[i] = v)); // prettier-ignore
    }
    const n = [0, 1, 2].map(i => Math.max(1, Math.round((q[i] - p[i]) / s))), w = n.map((v, i) => (q[i] - p[i]) / v), dark = b.c.map((v, i) => lerp(v, edge[i], burn)); // prettier-ignore
    // runs of cubes along the longest side
    const k = n[0] >= n[1] && n[0] >= n[2] ? 0 : n[1] >= n[2] ? 1 : 2, i = (k + 1) % 3, j = (k + 2) % 3, at = [0, 0, 0]; // prettier-ignore
    for (at[i] = 0; at[i] < n[i]; at[i]++)
      for (at[j] = 0; at[j] < n[j]; at[j]++) {
        let from = 0, was = -1; // prettier-ignore
        for (at[k] = 0; at[k] <= n[k]; at[k]++) {
          let now = -1;
          if (at[k] < n[k]) {
            let d = 0;
            for (let e = 0; e < 3; e++) d += (p[e] + (at[e] + 0.5) * w[e] - c[e]) ** 2;
            const wild = 0.86 + 0.28 * hash(at[0] * 3.7 + at[1] * 11.3 + at[2] * 5.9 + c[0] * 91);
            d = Math.sqrt(d) / wild;
            now = d < r ? 0 : d < r + s * 1.1 ? 2 : 1;
          }
          if (now === was) continue;
          if (was > 0) {
            const a = p.map((v, e) => v + (e === k ? from : at[e]) * w[e]), e2 = p.map((v, e) => v + (e === k ? at[k] : at[e] + 1) * w[e]); // prettier-ignore
            part(a, e2, was === 2 ? dark : null);
          }
          from = at[k];
          was = now;
        }
      }
  }
  return out;
}
// a point or (dir) a way of the world in mover m's own metres
function intoMover(o, m, v, dir) {
  const M = m.mat, x = v[0] - (dir ? 0 : M[12]), y = v[1] - (dir ? 0 : M[13]), z = v[2] - (dir ? 0 : M[14]); // prettier-ignore
  return vset(o, x * M[0] + y * M[1] + z * M[2], x * M[4] + y * M[5] + z * M[6], x * M[8] + y * M[9] + z * M[10]);
}
const outOfMover = (o, m, v) => { const M = m.mat; return vset(o, M[0] * v[0] + M[4] * v[1] + M[8] * v[2] + M[12], M[1] * v[0] + M[5] * v[1] + M[9] * v[2] + M[13], M[2] * v[0] + M[6] * v[1] + M[10] * v[2] + M[14]); }; // prettier-ignore
// the first box of list L that the ray from o along d meets within `far`: how far off, or -1
function boxesRay(L, o, d, far) {
  let best = far;
  for (const b of L) {
    const lo = b.lo || b.a, hi = b.hi || b.b; // prettier-ignore
    let t0 = 0, t1 = best; // prettier-ignore
    for (let i = 0; i < 3 && t0 < t1; i++) {
      const v = Math.abs(d[i]) < 1e-7 ? 1e-7 : d[i], p = (lo[i] - o[i]) / v, q = (hi[i] - o[i]) / v; // prettier-ignore
      ((t0 = Math.max(t0, Math.min(p, q))), (t1 = Math.min(t1, Math.max(p, q))));
    }
    if (t0 < t1) best = t0;
  }
  return best < far ? best : -1;
}
// the boxes of m are `list` from now on. The card gets them at the next carveTick, once however often it was cut
function moverList(m, list) {
  if (!m.whole) m.whole = { list: m.list, gpu: m.gpu };
  m.list = list;
  HOLES.torn.add(m);
}
// as it was built
function moverWhole(m) {
  if (!m.whole) return;
  m.list = m.whole.list;
  m.gpu = m.whole.gpu;
  m.whole = null;
  m.grp = m.told = null;
  if (m.now) m.now[12] = NaN;
  HOLES.torn.delete(m);
}
function carveTick() {
  for (const m of HOLES.torn) {
    if (!m.gpu) continue; // (never drawn yet: it is packed as it is now when it is)
    m.look = "";
    m.gpu = runAll(packOf(m));
    m.grp = m.told = null;
    m.now[12] = NaN;
  }
  HOLES.torn.clear();
}
{
  const ready = breakReady, tick = breakTick, open = fightOpen; // prettier-ignore
  breakReady = () => (ready(), bitsReady());
  breakTick = dt => {
    tick(dt);
    if (PLACE.bits) for (const s of PLACE.bits) if (s.on && !s.still) scrapTick(s, dt);
    carveTick();
  };
  fightOpen = () => (open(), HOLES.torn.clear());
}

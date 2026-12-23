// ===== wreck: your ship after the raid, and the dead hauler that drifts beside her. Place "adrift" (the story), "outside" (the walk by itself) =====
// Rooms: helm and hold (content/ship.js), `out` (her skin, the sun on it; z up to 14), `hulk` (the wreck, z 17..23, 16 m off your hatch).
// What happens here is js/39-adrift.js. The far fleet is in PLACE.space.
const HULK = { x0: -9, x1: 5.5, y0: -1, y1: 2, z0: 17, z1: 22.4, tear: [-5.4, -1.5], spark: [-8.12, 0.42, 19.7], sentry: [-6.4, 1.35, 21.4], seat: [3.1, 19.7], bottle: [1.35, 0.1, 21.9] }; // prettier-ignore
const AD_SKIN = [[0.36, 0.23, 0.17], [0.33, 0.32, 0.35], [0.28, 0.27, 0.31], [0.24, 0.29, 0.31], [0.36, 0.33, 0.28]]; // prettier-ignore
// a wall of plates on a dark core. at(u0, v0, d0, u1, v1, d1, c, o); holes: [u0, u1, v0, v1]; torn plates hang where bad(u, v) is near 1
function hulkWall(at, u0, u1, v0, v1, seed, holes = [], bad = () => 0) {
  const n = Math.round((u1 - u0) / 0.95), m = Math.round((v1 - v0) / 0.8), s = (u1 - u0) / n, h = (v1 - v0) / m; // prettier-ignore
  const open = (i, j) => { const mu = u0 + (i + 0.5) * s, mv = v0 + (j + 0.5) * h; return holes.some(([p, r, k, l]) => mu > p && mu < r && mv > k && mv < l); }; // prettier-ignore
  for (let j = 0; j < m; j++)
    for (let i = 0, k = 1; i < n; i += k) {
      k = 1;
      if (open(i, j)) continue;
      const a = u0 + i * s, b = v0 + j * h, q = hash(seed + i * 3.1 + j * 7.7), w = bad(a + s / 2, b + h / 2); // prettier-ignore
      if (hash(q * 91) < w * 0.45) {
        at(a, b, -0.05, a + 0.05, b + h, 0.05, 15, { wear: 1 }); // only its rib is left
        continue;
      }
      // whole plates run over one to three ribs; where it is torn each hangs by itself
      if (w < 0.35) for (const most = 1 + Math.floor(hash(q * 17) * 3); k < most && i + k < n && !open(i + k, j) && bad(a + (k + 0.5) * s, b + h / 2) < 0.35; ) k++;
      const wide = s * k;
      at(a, b, -0.06, a + wide, b + h, 0.06, DARK, { wear: 0.6, rim: 0 });
      const run = hash(seed + Math.floor(i / 4) * 5.7 + Math.floor(j / 2) * 9.1), c = AD_SKIN[hash(q * 37) > 0.86 ? 0 : hash(q * 29) > 0.9 ? 3 : run > 0.7 ? 4 : run > 0.35 ? 1 : 2].map(v => v * (0.72 + 0.4 * hash(q * 11))); // prettier-ignore
      for (const d of [-1, 1]) {
        const lean = w > 0.3 && d < 0 ? (hash(q * 5 + d) - 0.3) * w * 0.5 : 0, z = (p, r) => (d > 0 ? [p, r] : [-r, -p]), [z0, z1] = z(0.06, 0.09), [y0, y1] = z(0.09, 0.12); // prettier-ignore
        at(a + 0.012, b + 0.012, z0, a + wide - 0.012, b + h - 0.012, z1, c, { wear: 1, rim: 0.12, solid: false, lean });
        const kind = hash(q * 53 + d);
        if (kind > 0.8) at(a + 0.14, b + 0.14, y0, a + Math.min(wide, 0.95) - 0.14, b + h * 0.5, y1, c.map(v => v * 0.75), { wear: 1, rim: 0.2, solid: false }); // a cover
        else if (kind > 0.62 && k > 1) at(a + 0.1, b + h * 0.62, y0, a + wide - 0.1, b + h * 0.7, y1, c.map(v => v * 0.6), { wear: 1, rim: 0.15, solid: false }); // a long rail
      }
    }
  for (let i = 0; i <= n; i += 3) for (let j = 0; j < m; j++) if (!open(Math.min(i, n - 1), j)) for (const d of [-1, 1]) at(u0 + i * s - 0.04, v0 + j * h, d > 0 ? 0.06 : -0.17, u0 + i * s + 0.05, v0 + (j + 1) * h, d > 0 ? 0.17 : -0.06, [0.33, 0.3, 0.31], { wear: 1, rim: 0.4, solid: false }); // prettier-ignore
}
// the dead hauler: a bay torn open toward you, a stern with its drive, a cockpit where its runner still sits
function* hulkBuild(r, movers) {
  const { x0, x1, y0, y1, z0, z1, tear } = HULK, S = { solid: false }, o = { wear: 1 }; // prettier-ignore
  const mid = (tear[0] + tear[1]) / 2, bad = (u, v) => clamp(1.25 - Math.abs(u - mid) / 3.4 - Math.abs(v - 0.6) * 0.15, 0, 1); // prettier-ignore
  const side = (z, out) => (u0, v0, d0, u1, v1, d1, c, q = {}) => r.box(u0, v0, z + d0 * out, u1, v1, z + d1 * out, c, { ...q, turn: q.lean ? [q.lean, q.lean * 0.7, 0] : undefined }), // prettier-ignore
    flat = (y, out) => (u0, v0, d0, u1, v1, d1, c, q = {}) => r.box(u0, y + d0 * out, v0, u1, y + d1 * out, v1, c, { ...q, turn: q.lean ? [q.lean, 0, q.lean] : undefined }), // prettier-ignore
    across = x => (u0, v0, d0, u1, v1, d1, c, q = {}) => r.box(x + d0, v0, u0, x + d1, v1, u1, c, q);
  hulkWall(side(z0, 1), x0, x1, y0, y1, 3, [[...tear, -0.6, 1.7]], bad);
  yield;
  hulkWall(side(z1, -1), x0, x1, y0, y1, 11, [[-2.6, -1.2, 0.4, 1.3]], (u, v) => bad(u, v) * 0.7);
  yield;
  hulkWall(flat(y0, 1), x0, x1, z0, z1, 19, [], (u, v) => bad(u, 0.6) * 0.3);
  hulkWall(flat(y1, -1), x0, x1, z0, z1, 29, [[-4.2, -3, 18, 19.6]], (u, v) => bad(u, 0.6) * 0.8);
  yield;
  hulkWall(across(x0), z0, z1, y0, y1, 41);
  hulkWall(across(0.6), z0, z1, y0, y1, 47, [[18.8, 20.6, y0, 1.1]]);
  for (const z of [18.72, 20.62]) r.box(0.46, y0, z - 0.05, 0.74, 1.3, z + 0.05, [0.52, 0.3, 0.15], o);
  r.box(0.46, 1.2, 18.7, 0.74, 1.32, 20.7, [0.52, 0.3, 0.15], o);
  // round the tear: bent ribs and skin, cables that hang out into nothing
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * 6.283, u = mid + Math.cos(a) * 2.1, v = 0.55 + Math.sin(a) * 1.3, q = hash(i * 5.3); // prettier-ignore
    r.box(u - 0.3, v - 0.25, z0 - 0.42 * q - 0.12, u + 0.3, v + 0.25, z0 - 0.42 * q - 0.09, AD_SKIN[i % 5], { ...o, solid: false, turn: [Math.sin(a) * (0.5 + q), Math.cos(a) * (0.5 + q), q * 0.8] });
    if (i % 3 === 0) cable(r, [u, v, z0], [u + Math.cos(a) * -0.6, v - Math.sin(a) * 0.7, z0 - 0.7 - q], 0.12, i % 2 ? [0.5, 0.17, 0.08] : BLACK, 0.016);
  }
  // ribs right round the bay, pipes, straps, what was its cargo
  for (const x of [-8.3, -6.4, -0.7]) for (const q of [0, 1]) (r.box(x, y0 + 0.1, q ? z1 - 0.3 : z0 + 0.1, x + 0.14, y1 - 0.1, q ? z1 - 0.1 : z0 + 0.3, [0.34, 0.31, 0.32], o), r.box(x, q ? y1 - 0.28 : y0 + 0.06, z0 + 0.1, x + 0.14, q ? y1 - 0.08 : y0 + 0.14, z1 - 0.1, [0.34, 0.31, 0.32], { ...o, solid: false })); // prettier-ignore
  for (const [y, z, c] of [[1.7, 22.1, [0.42, 0.22, 0.14]], [1.55, 22.12, [0.34, 0.33, 0.37]], [1.72, 17.4, [0.2, 0.32, 0.35]]]) pipe(r, [x0 + 0.1, y, z], [0.5, y, z], 0.05, c, { joints: 1.3 });
  for (const [x, y, z, w, h, d, c] of [[-7.7, y0 + 0.14, 17.5, 1, 0.8, 0.9, 0], [-7.6, y0 + 0.94, 17.55, 0.7, 0.55, 0.7, 3], [-0.9, y0 + 0.14, 21.2, 0.9, 0.9, 0.9, 4], [-2.2, y0 + 0.14, 21.35, 1.1, 0.7, 0.8, 2]]) { // prettier-ignore
    r.box(x, y, z, x + w, y + h, z + d, AD_SKIN[c], o);
    for (const k of [0.08, 0.84]) r.box(x + w * k, y - 0.01, z - 0.02, x + w * k + 0.07, y + h + 0.02, z + d + 0.02, [0.24, 0.23, 0.27], { ...o, solid: false });
    r.box(x + w * 0.3, y + h * 0.5, z - 0.035, x + w * 0.7, y + h * 0.62, z, RIM, { ...o, solid: false });
  }
  yield;
  // the drive in the stern: a block with a round eye, the socket its spark sits in
  const [ex, ey, ez] = HULK.spark;
  r.box(x0 + 0.1, y0 + 0.1, ez - 1.1, ex - 0.35, 1.5, ez + 1.1, [0.22, 0.21, 0.25], o);
  for (let i = 0; i < 12; i++) r.box(ex - 0.36, ey + 0.52, ez - 0.17, ex - 0.26, ey + 0.66, ez + 0.17, i % 2 ? RIM : [0.3, 0.28, 0.3], { ...o, solid: false, turn: [(i / 12) * 6.283, 0, 0], pivot: [ex, ey, ez] }); // prettier-ignore
  r.box(ex - 0.35, ey - 0.3, ez - 0.3, ex - 0.3, ey + 0.3, ez + 0.3, BLACK, S);
  for (const q of [-1, 1]) (r.box(ex - 0.32, ey - 0.2, ez + q * 0.2 - 0.03, ex + 0.06, ey - 0.12, ez + q * 0.2 + 0.03, 15, S), pipeRun(r, [[ex - 0.5, 1.42, ez + q * 0.8], [ex + 0.1, 1.42, ez + q * 0.8], [ex + 0.1, 1.86, ez + q * 0.8]], 0.05, [0.42, 0.22, 0.14], {})); // prettier-ignore
  // the cockpit: a chair, a desk, the empty frame of its glass
  const [sx, sz] = HULK.seat;
  r.box(sx - 0.3, y0 + 0.1, sz - 0.18, sx + 0.1, y0 + 0.36, sz + 0.18, [0.2, 0.2, 0.25], o);
  r.box(sx - 0.34, y0 + 0.36, sz - 0.27, sx + 0.24, y0 + 0.45, sz + 0.27, [0.25, 0.3, 0.32], { kind: "cloth" });
  r.box(sx - 0.42, y0 + 0.4, sz - 0.27, sx - 0.31, y0 + 1.2, sz + 0.27, [0.25, 0.3, 0.32], { kind: "cloth", turn: [0, 0, 0.08] });
  r.box(4.2, y0 + 0.1, z0 + 0.7, 5.1, y0 + 0.86, z1 - 0.7, [0.2, 0.2, 0.26], o);
  r.box(4.12, y0 + 0.86, z0 + 0.6, 5.2, y0 + 0.92, z1 - 0.6, [0.31, 0.29, 0.31], o);
  for (let i = 0; i < 18; i++) r.box(4.2 + 0.24 * (i % 3), y0 + 0.92, 18.2 + i * 0.18, 4.26 + 0.24 * (i % 3), y0 + 0.96, 18.26 + i * 0.18, i % 5 ? [0.4, 0.38, 0.36] : [0.6, 0.2, 0.1], S);
  for (let z = z0; z <= z1 + 0.01; z += 1.08) r.box(x1 - 0.06, y0 + 0.9, z - 0.05, x1 + 0.08, y1, z + 0.05, [0.33, 0.31, 0.34], o);
  r.box(x1 - 0.08, y0, z0, x1 + 0.1, y0 + 0.92, z1, AD_SKIN[1], o);
  r.box(x1 - 0.08, y1 - 0.12, z0, x1 + 0.1, y1 + 0.05, z1, AD_SKIN[0], o);
  for (let i = 0; i < 9; i++) r.box(x1 - 0.01, y0 + 0.95, z0 + 0.1 + i * 0.6, x1 + 0.01, y0 + 1.05 + hash(i * 3) * 0.5, z0 + 0.3 + i * 0.6, [0.3, 0.36, 0.42], { kind: "glass", solid: false, turn: [hash(i) * 0.7, 0, 0] });
  yield;
  // her outside: tanks under the belly, drives, a broken mast, frames that held freight
  for (const q of [0, 1]) {
    const z = z0 + 0.8 + q * 3.2;
    r.box(-7.6, y0 - 1.3, z - 0.55, -1, y0 - 0.2, z + 0.65, AD_SKIN[q + 1], o);
    for (const x of [-6.8, -4.6, -2.3]) r.box(x, y0 - 1.36, z - 0.62, x + 0.2, y0 - 0.1, z + 0.72, 15, o);
    r.box(x0 - 1.7, -0.6, z - 0.75, x0 - 0.1, 1.5, z + 0.85, AD_SKIN[q * 2], o);
    r.box(x0 - 2.5, -0.35, z - 0.5, x0 - 1.7, 1.25, z + 0.6, [0.3, 0.22, 0.19], o);
    r.box(x0 - 2.52, -0.1, z - 0.28, x0 - 2.48, 1, z + 0.38, [0.03, 0.03, 0.04], S);
    pipe(r, [x0, y1 + 0.18, z], [x1 - 0.4, y1 + 0.18, z], 0.09, [0.36, 0.28, 0.25], { joints: 1.7 });
  }
  r.box(-7.2, y1 + 0.06, 18.6, -5.4, y1 + 0.9, 20.8, AD_SKIN[2], o);
  r.box(-6.5, y1 + 0.9, 19.6, -6.38, y1 + 3.4, 19.72, 15, { ...o, turn: [0.3, 0, 0.45], solid: false });
  r.box(1.2, y1 + 0.06, 18, 4.4, y1 + 0.42, 21.4, AD_SKIN[0], o);
  // what hangs in the bay and round the wreck
  for (let i = 0; i < 46; i++) {
    const h = k => hash(i * 4.7 + k * 1.3), far = i > 20, p = far ? [lerp(-13, 9, h(1)), lerp(-4.5, 4.6, h(2)), lerp(9.5, 27, h(3))] : [lerp(-6.4, 0, h(1)), lerp(-0.6, 1.7, h(2)), lerp(17.4, 21.6, h(3))], s = far ? 0.09 + h(4) ** 3 * 0.55 : 0.04 + h(4) ** 3 * 0.16; // prettier-ignore
    if (far && p[0] > -9.8 && p[0] < 6 && p[1] > -2.6 && p[1] < 3 && p[2] > 15.8 && p[2] < 23) continue;
    if (far && Math.abs(p[0] + 3.4) < 1.6 && p[2] < 17) continue; // (the way across stays clear)
    r.box(p[0] - s, p[1] - s * 0.12, p[2] - s * (0.4 + h(6)), p[0] + s, p[1] + s * 0.12, p[2] + s * (0.4 + h(6)), AD_SKIN[Math.floor(h(5) * 5)], { ...o, solid: false, turn: [h(7) * 6, h(8) * 6, h(9) * 6] });
  }
}
// the fleet from afar: thousands of lit ships strung on long bowed threads, a web right across the dark
let FLEET_MESH = null;
function* fleetMake() {
  if (FLEET_MESH) return FLEET_MESH;
  const B = new Boxes(), knots = []; // prettier-ignore
  for (let i = 0; i < 26; i++) {
    const a = 0.1 + (i / 26) * 6.283 + hash(i) * 0.3, e = (hash(i * 3.3) - 0.42) * 1.15, R = 5200 + 4200 * hash(i * 7); // prettier-ignore
    knots.push([Math.cos(a) * Math.cos(e) * R, Math.sin(e) * R, Math.sin(a) * Math.cos(e) * R]);
  }
  const lamp = (x, y, z, s, k) => B.box(x - s, y - s * 0.45, z - s, x + s, y + s * 0.45, z + s, hash(x * 0.37 + y) > 0.9 ? [0.6, 0.72, 0.95] : k > 0.3 ? [1, 0.66, 0.34] : [0.9, 0.42, 0.2], { glow: 0.006 + 0.13 * k ** 7, solid: false, noShadow: true }); // prettier-ignore
  let n = 0;
  for (let i = 0; i < knots.length; i++) {
    const near = knots.map((k, j) => [len3(k[0] - knots[i][0], k[1] - knots[i][1], k[2] - knots[i][2]), j]).sort((p, q) => p[0] - q[0]).slice(1, 5); // prettier-ignore
    for (const [l, j] of near) {
      if (j < i && hash(i * 5 + j) > 0.35) continue;
      const a = knots[i], b = knots[j], m = Math.round(l / 62), bow = l * 0.09; // prettier-ignore
      for (let k = 0; k < m; k++) {
        const t = (k + hash(n * 1.7) * 0.8) / m, w = Math.sin(t * Math.PI) * -bow, q = hash(++n * 2.9), s = 6.5 + 17 * q ** 8, wide = 60 + 240 * hash(i * 3 + j), off = wide * (hash(n) - 0.5) * hash(n * 3.3), of2 = wide * (hash(n * 1.9) - 0.5) * hash(n * 4.1); // prettier-ignore
        lamp(lerp(a[0], b[0], t) + off, lerp(a[1], b[1], t) + w + of2, lerp(a[2], b[2], t) - off, s, q);
      }
      if (n % 3 === 0) yield;
    }
    for (let k = 0; k < 60; k++) { const h = q => hash(i * 31 + k * 2.3 + q) - 0.5, d = 620 * Math.abs(h(4)) ** 0.5; lamp(knots[i][0] + h(1) * d, knots[i][1] + h(2) * d * 0.6, knots[i][2] + h(3) * d, 10 + 150 * Math.abs(h(5)) ** 5, h(6) + 0.5); } // prettier-ignore
  }
  B.pixel = 6;
  B.cell = 2600;
  return (FLEET_MESH = B);
}
// the whole place
function* adriftSteps(from) {
  const P = yield* shipSteps({ name: from ? "Outside" : "Adrift", ready: () => adReady(from) }),
    [helm, hold] = P.rooms,
    movers = P.movers,
    out = new Room("out", [-60, -40, 60, 14], [0.016, 0.02, 0.038]),
    hulk = new Room("hulk", [-60, 14, 60, 60], [0.016, 0.02, 0.038]),
    K = P.kit,
    o = { wear: 1 },
    S = { solid: false },
    part = (name, room, at, f, q = {}) => {
      const m = Object.assign(new Mover(name, room, at), { mat: matMove(...at), ...q });
      f((...a) => m.box(...a), m);
      movers.push(m);
      return m;
    };
  helm.bounds.push(-0.4, 2.3);
  hold.bounds.push(-0.4, 2.5);
  P.rooms.push(out, hulk);
  out.sees.push(hulk, hold);
  hulk.sees.push(out);
  hold.sees.push(out);
  out.haze = hulk.haze = 0.0002;
  yield;
  dockYours(out);
  shipAtRest(out);
  // round her hatch: a sill with teeth, a lamp, rails to hold, the ring for your line
  for (const x of [-4.12, -2.58]) out.box(x, -0.05, 2.6, x + 0.1, 2.35, 2.74, [0.55, 0.32, 0.15], o);
  out.box(-4.12, -0.16, 2.44, -2.48, -0.02, 2.82, [0.5, 0.36, 0.2], { kind: "hazard" });
  for (const x of [-4.4, -2.3]) { out.box(x - 0.02, 0.5, 2.78, x + 0.02, 1.6, 2.82, [0.62, 0.45, 0.28], o); for (const y of [0.55, 1.5]) out.box(x - 0.02, y, 2.6, x + 0.02, y + 0.05, 2.8, 15, o); } // prettier-ignore
  for (const [u, v] of [[-4.42, 0.2], [-2.28, 0.26]]) out.box(u - 0.09, v - 0.09, 2.6, u + 0.09, v + 0.09, 2.7, RIM, { ...o, solid: false });
  const face = out.box(-3.45, 2.36, 2.62, -3.15, 2.42, 2.74, [1, 0.6, 0.28], { glow: 0.3, solid: false }),
    porch = out.lamp(-3.3, 2.3, 2.78, { face, dir: [0, -0.75, 0.65], power: 5, reach: 9, cone: 130, c: [1, 0.62, 0.3], fill: 0.05 });
  yield;
  yield* hulkBuild(hulk, movers);
  // ---- light: the great lamp far off, your head lamp in each room, the last lamps of the wreck ----
  const d = [0.52, 0.42, -0.74].map((v, i, a) => v / len3(...a)),
    at = d.map((v, i) => v * 80 + [-2, 0, 11][i]),
    sun = out.lamp(...at, { bare: true, pure: true, shadow: true, dir: d.map(v => -v), power: 9000, reach: 1000, cone: 44, c: [1, 0.68, 0.4], fill: 0.004 }),
    heads = [helm, hold, out, hulk].map(r => r.lamp(r === hulk ? -3 : -2, 1, r === hulk ? 19 : 1, { bare: true, pure: true, shadow: false, dir: [0, 0, 1], power: 1e7, reach: 600, cone: 74, c: [0.82, 0.9, 1], fill: 0.05 })),
    red = hold.lamp(-3.1, 2.24, -0.7, { on: 0, pure: true, power: 13, reach: 8, c: [1, 0.13, 0.055], fill: 0.5, face: hold.box(-3.2, 2.24, -0.8, -3.0, 2.3, -0.6, [1, 0.2, 0.08], { glow: 0.4, solid: false }) }), // prettier-ignore
    hand = hulk.lamp(3.75, 0.2, 20.5, { bare: true, power: 2.4, reach: 6, dir: [-0.6, 0.2, -0.3], c: [1, 0.6, 0.28], fill: 0.3 }),
    glow = hulk.lamp(HULK.spark[0] + 0.2, HULK.spark[1], HULK.spark[2], { bare: true, pure: true, shadow: true, dir: [1, 0, 0], power: 2.6, reach: 6, c: [0.35, 0.72, 1], fill: 0.3 }),
    eye = hulk.lamp(...HULK.sentry, { bare: true, pure: true, shadow: false, on: 0, power: 5, reach: 8, cone: 60, dir: [0, 0, -1], c: [1, 0.12, 0.05], fill: 0.2 });
  hold.box(-3.24, 2.3, -0.84, -2.96, 2.38, -0.56, 15, S);
  // the runner's lamp, on its strap
  hulk.box(3.66, 0.05, 20.44, 3.84, 0.13, 20.56, [0.5, 0.3, 0.14], S);
  hulk.box(3.62, 0.06, 20.46, 3.66, 0.12, 20.54, [1, 0.7, 0.36], { glow: 0.4, solid: false });
  yield;
  // ---- the machines in the hold ----
  const A = (P.adrift = { out, hulk, sun, heads, red, hand, glow, eye, porch, floats: [], base: [] });
  A.base = [...hold.lamps, ...helm.lamps].filter(l => !heads.includes(l) && l !== red && l !== K.red && l !== K.burst && l !== K.sun).map(l => [l, l.on]);
  // the board (east wall, over the taped cable): a socket, a big switch
  hold.box(-0.3, 1.04, 0.86, -0.2, 1.72, 1.52, [0.27, 0.26, 0.3], o);
  panelFrame(wallFace(hold, "E", -0.3), 0.88, 1.06, 1.5, 1.7, 0.03, 0.02, RIM);
  hold.box(-0.325, 1.3, 0.96, -0.3, 1.62, 1.14, [0.05, 0.05, 0.07], S);
  for (const y of [1.3, 1.585]) hold.box(-0.35, y, 0.965, -0.3, y + 0.035, 1.135, [0.6, 0.4, 0.2], S);
  hold.box(-0.33, 1.2, 1.26, -0.3, 1.62, 1.42, [0.15, 0.15, 0.19], S);
  const cell = (b, dead) => { b(-0.045, -0.12, -0.045, 0.045, 0.12, 0.045, dead ? [0.09, 0.08, 0.08] : [0.24, 0.33, 0.36], { ...S, wear: 1 }); for (const y of [-0.14, 0.11]) b(-0.052, y, -0.052, 0.052, y + 0.03, 0.052, dead ? [0.2, 0.13, 0.1] : [0.66, 0.44, 0.22], S); b(-0.048, -0.06, -0.02, -0.044, 0.06, 0.02, dead ? [0.1, 0.03, 0.02] : [1, 0.75, 0.35], dead ? S : { glow: 0.25, solid: false, lampless: true }); }; // prettier-ignore
  A.burnt = part("ad burnt", hold, [-0.37, 1.46, 1.05], b => cell(b, true));
  A.fresh = part("ad cell", hold, [-0.95, 0.9, 1.72], b => cell(b, false));
  A.lever = part("ad lever", hold, [-0.33, 1.3, 1.34], b => (b(-0.03, -0.02, -0.02, 0, 0.02, 0.02, 15, S), b(-0.045, 0, -0.014, -0.02, 0.2, 0.014, [0.6, 0.58, 0.55], S), b(-0.06, 0.18, -0.045, -0.01, 0.225, 0.045, [0.7, 0.2, 0.08], S)));
  // the air pump (south wall between the stove and the hatch): a grille packed with a burnt filter, a crank, a row of lamps that says how much air
  hold.box(-4.5, 0.95, 1.84, -4.06, 1.75, 2.0, [0.28, 0.31, 0.33], o);
  panelFrame(wallFace(hold, "S", 1.84), -4.49, 0.97, -4.07, 1.74, 0.025, 0.02, RIM);
  hold.box(-4.44, 1.36, 1.815, -4.12, 1.66, 1.84, [0.04, 0.04, 0.06], S);
  for (const u of [-4.45, -4.12]) hold.box(u, 0, 1.9, u + 0.06, 0.95, 2.0, 15, o);
  A.filter = part("ad filter", hold, [-4.28, 1.51, 1.8], b => { b(-0.15, -0.14, -0.02, 0.15, 0.14, 0.03, [0.11, 0.09, 0.08], { kind: "cloth", solid: false }); for (let i = 0; i < 6; i++) b(-0.14 + i * 0.05, -0.135, -0.032, -0.115 + i * 0.05, 0.135, -0.02, i % 2 ? [0.16, 0.12, 0.1] : [0.07, 0.06, 0.06], { kind: "cloth", solid: false }); }); // prettier-ignore
  A.crank = part("ad crank", hold, [-4.28, 1.16, 1.8], b => (b(-0.025, -0.025, -0.03, 0.025, 0.025, 0.04, 15, S), b(-0.016, 0, -0.045, 0.016, 0.13, -0.028, [0.55, 0.5, 0.46], S), b(-0.02, 0.11, -0.12, 0.02, 0.15, -0.04, [0.66, 0.2, 0.08], S)));
  A.airs = Array.from({ length: 10 }, (_, i) => part("ad air", hold, [-4.43 + i * 0.033, 1.72, 1.815], b => b(-0.012, -0.018, -0.006, 0.012, 0.018, 0.004, i < 3 ? [1, 0.22, 0.08] : [1, 0.68, 0.3], { glow: 0.22, solid: false, lampless: true }), { fx: true }));
  // the drive (stern wall): the socket for its spark, a switch
  hold.box(-6.02, 0.62, -0.16, -5.86, 1.28, 0.26, [0.25, 0.24, 0.28], o);
  hold.box(-5.86, 0.74, -0.07, -5.83, 1.16, 0.17, [0.04, 0.04, 0.05], S);
  for (const y of [0.72, 1.13]) hold.box(-5.86, y, -0.08, -5.72, y + 0.05, 0.18, [0.55, 0.36, 0.18], { ...o, solid: false });
  const spark = (b, c, g) => { for (const y of [-0.17, 0.12]) b(-0.06, y, -0.06, 0.06, y + 0.05, 0.06, [0.6, 0.4, 0.2], S); for (const [x, z] of [[-0.05, -0.05], [0.034, -0.05], [-0.05, 0.034], [0.034, 0.034]]) b(x, -0.13, z, x + 0.016, 0.13, z + 0.016, [0.4, 0.38, 0.4], S); b(-0.028, -0.12, -0.028, 0.028, 0.12, 0.028, c, g ? { glow: g, solid: false, lampless: true } : S); }; // prettier-ignore
  A.dead = part("ad dead", hold, [-5.76, 0.95, 0.05], b => spark(b, [0.05, 0.05, 0.06]));
  A.spark = part("ad spark", hulk, HULK.spark, b => spark(b, [0.4, 0.78, 1], 0.35));
  A.coldbars = part("ad cold", hold, [-6.2, 0, 0], b => b(0.0803, 0.43, 0.5, 0.083, 1.49, 1.6, [0.035, 0.035, 0.045], { ...S, rim: 0 }), { hidden: true });
  A.throw = part("ad throw", hold, [-5.84, 1.36, 0.05], b => (b(-0.02, -0.02, -0.02, 0.03, 0.02, 0.02, 15, S), b(0.01, 0, -0.014, 0.035, 0.2, 0.014, [0.6, 0.58, 0.55], S), b(0, 0.18, -0.05, 0.05, 0.225, 0.05, [0.72, 0.5, 0.16], S)));
  hold.box(-6.02, 1.28, -0.06, -5.84, 1.5, 0.16, [0.2, 0.2, 0.24], o);
  // the suit on its hook (east wall, the other side of the way to the helm), its helmet on the shelf over it
  hold.box(-0.34, 1.66, -1.36, -0.2, 1.7, -0.86, [0.3, 0.28, 0.3], o);
  hold.box(-0.28, 1.56, -1.13, -0.25, 1.66, -1.09, 15, S);
  // (one length of a padded limb: three slabs crossed, lit as one round thing)
  const pad = (b, x, z, y0, y1, rx, rz, c, q = {}) => { for (const [p, t] of [[1, 0.5], [0.82, 0.82], [0.5, 1]]) b(x - rx * p, y0, z - rz * t, x + rx * p, y1, z + rz * t, c, { kind: "cloth", rim: 0.1, ...q, solid: false, round: [x, y0 - 0.1, z, x, y1 + 0.1, z] }); }; // prettier-ignore
  A.suit = part("ad suit", hold, [-0.36, 1.5, -1.11], b => {
    const c = [0.5, 0.25, 0.12], e = [0.22, 0.2, 0.23], tan = [0.66, 0.5, 0.28], dk = c.map(v => v * 0.8), x = -0.03; // prettier-ignore
    pad(b, x, 0, 0.03, 0.09, 0.085, 0.1, tan, { kind: undefined, wear: 1 }); // the neck ring
    pad(b, x, 0, -0.03, 0.03, 0.085, 0.15, c);
    pad(b, x, 0, -0.22, -0.03, 0.115, 0.205, c);
    pad(b, x, 0, -0.4, -0.22, 0.1, 0.185, dk);
    pad(b, x, 0, -0.45, -0.4, 0.108, 0.192, e); // the belt
    pad(b, x, 0, -0.62, -0.45, 0.11, 0.18, c);
    b(-0.17, -0.28, -0.08, -0.13, -0.1, 0.08, [0.3, 0.29, 0.33], { ...S, wear: 1 }); // the box on the chest, its hose
    b(-0.18, -0.24, 0.02, -0.17, -0.2, 0.06, [0.9, 0.55, 0.2], { ...S, glow: 0.1 });
    for (let i = 0; i < 6; i++) b(-0.165 + i * 0.012, -0.1 + i * 0.028, 0.05 + i * 0.006, -0.135 + i * 0.012, -0.068 + i * 0.028, 0.08 + i * 0.006, i % 2 ? e : [0.12, 0.12, 0.15], S);
    for (const d of [-1, 1]) {
      // an arm hangs a little out, in folds; a glove; a leg; a boot
      for (let i = 0; i < 7; i++) pad(b, x - i * 0.004, d * (0.225 + i * 0.008), -0.13 - i * 0.075, -0.05 - i * 0.075, i % 2 ? 0.056 : 0.064, i % 2 ? 0.05 : 0.058, i === 3 ? e : i % 2 ? dk : c);
      pad(b, x - 0.028, d * 0.283, -0.595, -0.565, 0.06, 0.055, tan, { kind: undefined, wear: 1 });
      pad(b, x - 0.03, d * 0.283, -0.7, -0.595, 0.045, 0.034, e);
      b(-0.105, -0.67, d * 0.283 - 0.012, -0.07, -0.61, d * 0.283 + 0.012, e, { kind: "cloth", solid: false });
      for (let i = 0; i < 8; i++) pad(b, x, d * (0.092 + i * 0.002), -0.67 - i * 0.082, -0.58 - i * 0.082, (i % 2 ? 0.08 : 0.09) - i * 0.002, (i % 2 ? 0.075 : 0.084) - i * 0.002, i === 4 ? e : i % 2 ? dk : c);
      pad(b, x, d * 0.108, -1.36, -1.24, 0.08, 0.072, e);
      b(-0.16, -1.42, d * 0.108 - 0.06, 0.055, -1.34, d * 0.108 + 0.06, e, { ...S, wear: 1 });
      b(-0.165, -1.44, d * 0.108 - 0.066, 0.06, -1.415, d * 0.108 + 0.066, 15, S);
    }
  });
  // (its helmet: a round shell in rings, dark glass in front)
  A.helmet = part("ad helmet", hold, [-0.42, 1.86, -1.11], b => {
    const c = [0.52, 0.3, 0.16], q = { kind: undefined, wear: 1, rim: 0.1 }; // prettier-ignore
    pad(b, 0, 0, -0.17, -0.135, 0.115, 0.12, [0.3, 0.29, 0.32], q);
    for (const [y0, y1, k] of [[-0.135, -0.08, 0.135], [-0.08, 0.07, 0.15], [0.07, 0.11, 0.136], [0.11, 0.14, 0.108], [0.14, 0.158, 0.07]]) pad(b, 0, 0, y0, y1, k, k, c, q);
    pad(b, -0.014, 0, -0.07, 0.062, 0.145, 0.125, [0.04, 0.055, 0.085], { kind: undefined, rim: 0 });
    for (const y of [-0.082, 0.062]) pad(b, -0.014, 0, y, y + 0.014, 0.151, 0.132, [0.6, 0.56, 0.5], q);
    b(-0.05, 0.1, 0.1, 0.05, 0.15, 0.15, [0.3, 0.29, 0.33], S);
    b(-0.056, 0.112, 0.11, -0.05, 0.14, 0.14, [0.85, 0.85, 0.8], S);
  });
  // the hatch's own valve
  hold.box(-2.55, 1.18, 1.94, -2.41, 1.5, 2.0, [0.26, 0.25, 0.29], o);
  A.valve = part("ad valve", hold, [-2.48, 1.34, 1.9], b => { for (let i = 0; i < 4; i++) b(-0.012, 0, -0.02, 0.012, 0.085, 0, [0.68, 0.22, 0.09], { ...S, turn: [0, 0, i * 1.5708], pivot: [0, 0, 0] }); b(-0.022, -0.022, -0.03, 0.022, 0.022, 0.05, 15, S); }); // prettier-ignore
  yield;
  // ---- the hook through the roof, the boarding tube, the wrench ----
  A.claw = part("ad claw", hold, [-1.75, 2.4, 0.35], b => {
    b(-0.07, -0.5, -0.07, 0.07, 0.3, 0.07, [0.3, 0.28, 0.3], { ...S, wear: 1 });
    b(-0.13, -0.56, -0.13, 0.13, -0.44, 0.13, [0.42, 0.22, 0.12], { ...S, wear: 1 });
    for (let i = 0; i < 3; i++) (b(0.08, -0.52, -0.045, 0.52, -0.44, 0.045, [0.36, 0.33, 0.34], { ...S, wear: 1, turn: [0, i * 2.094, 0], pivot: [0, 0, 0] }), b(0.44, -0.5, -0.04, 0.52, -0.1, 0.04, [0.52, 0.48, 0.46], { ...S, wear: 1, turn: [0, i * 2.094, 0], pivot: [0, 0, 0] }));
    for (let i = 0; i < 7; i++) b(0.12, -0.26 * (0.5 + hash(i)), -0.1, 0.16, 0.02, 0.1, [0.3, 0.3, 0.36], { ...S, wear: 1, turn: [0, i * 0.9, 0.5], pivot: [0, 0, 0] });
    b(0.05, -0.36, -0.1, 0.09, -0.28, 0.1, [0.85, 0.6, 0.2], S); // its pin
  }, { hidden: true });
  A.tube = part("ad tube", out, [-3.3, 0, 2.7], b => {
    const c = [0.2, 0.17, 0.17];
    b(-0.95, -0.14, 0, 0.95, 0, 3.4, [0.24, 0.22, 0.24], { kind: "deck" });
    b(-0.95, 2.2, 0, 0.95, 2.3, 3.4, c);
    for (const q of [-1, 1]) b(q > 0 ? 0.85 : -0.95, 0, 0, q > 0 ? 0.95 : -0.85, 2.2, 3.4, c, o);
    b(-0.95, 0, 3.4, 0.95, 2.2, 3.5, [0.08, 0.07, 0.09]);
    for (let z = 0.2; z < 3.3; z += 0.6) for (const q of [-1, 1]) b(q * 0.85 - 0.05, 0, z, q * 0.85 + 0.05, 2.2, z + 0.1, [0.36, 0.26, 0.19], { ...S, wear: 1 });
    b(-0.2, 2.16, 1.6, 0.2, 2.2, 1.8, [1, 0.4, 0.15], { glow: 0.3, solid: false });
  }, { hidden: true });
  A.tubeLamp = out.lamp(-3.3, 1.9, 4.4, { on: 0, bare: true, power: 5, reach: 7, dir: [0, -0.4, -0.9], c: [1, 0.42, 0.16], fill: 0.3 });
  A.wrench = part("ad wrench", hold, [-1.72, 0.765, 1.46], b => (b(-0.2, -0.018, -0.02, 0.16, 0.018, 0.02, [0.5, 0.47, 0.46], { ...S, wear: 1 }), b(0.14, -0.024, -0.05, 0.27, 0.024, 0.05, [0.56, 0.3, 0.14], { ...S, wear: 1 }), b(0.21, -0.026, -0.018, 0.28, 0.026, 0.024, [0.06, 0.06, 0.08], S), b(-0.2, -0.024, -0.024, -0.06, 0.024, 0.024, [0.42, 0.13, 0.07], { kind: "rubber", solid: false }))); // prettier-ignore
  A.sparks = sparks([-1.75, 2.3, 0.35], hold, null, 0.9, 0.4);
  A.cut = sparks([-3.3, 1.2, 2.15], hold, null, 0.12, -1);
  A.cold = steam([-1.6, 2.3, 0.5], hold, [0, -0.8, 0], 7);
  A.puffs = hold.fx.filter(m => m.name === "steam");
  movers.push(...hold.fx.filter(m => !movers.includes(m)));
  // ---- the wreck's own things: the bottle, the tin, the sentry and its shot ----
  A.bottle = part("ad bottle", hulk, HULK.bottle, b => (b(-0.1, -0.3, -0.1, 0.1, 0.24, 0.1, [0.3, 0.42, 0.42], { ...S, wear: 1 }), b(-0.106, 0.02, -0.106, 0.106, 0.08, 0.106, [0.85, 0.6, 0.22], S), b(-0.04, 0.24, -0.04, 0.04, 0.33, 0.04, RIM, S)));
  A.tin = part("ad tin", hulk, [HULK.seat[0] + 0.42, 0.42, HULK.seat[1] + 0.2], b => (b(-0.07, -0.02, -0.05, 0.07, 0.025, 0.05, [0.55, 0.42, 0.22], { ...S, wear: 1 }), b(-0.072, 0.012, -0.052, 0.072, 0.018, 0.052, [0.3, 0.2, 0.12], S), b(-0.03, 0.025, -0.02, 0.03, 0.028, 0.02, [0.7, 0.25, 0.12], S)));
  A.sentry = part("ad sentry", hulk, HULK.sentry, b => {
    b(-0.22, -0.16, -0.2, 0.16, 0.16, 0.2, [0.3, 0.29, 0.33], { ...S, wear: 1 });
    for (const q of [-1, 1]) (b(-0.3, -0.07, q * 0.3 - 0.09, 0.26, 0.07, q * 0.3 + 0.09, [0.42, 0.24, 0.13], { ...S, wear: 1 }), b(0.26, -0.03, q * 0.3 - 0.03, 0.42, 0.03, q * 0.3 + 0.03, [0.16, 0.16, 0.19], S));
    b(0.16, -0.09, -0.09, 0.2, 0.09, 0.09, [0.05, 0.05, 0.07], S);
    b(-0.28, -0.07, -0.07, -0.22, 0.07, 0.07, [0.6, 0.42, 0.2], S);
    b(-0.05, 0.16, -0.01, -0.03, 0.4, 0.01, 15, S);
  });
  A.iris = part("ad iris", hulk, HULK.sentry, b => b(0.19, -0.045, -0.045, 0.215, 0.045, 0.045, [1, 0.16, 0.06], { glow: 0.8, solid: false, lampless: true }), { hidden: true, fx: true });
  A.bolt = part("ad bolt", hulk, [0, -30, 0], b => (b(-0.05, -0.05, -0.05, 0.05, 0.05, 0.05, [1, 0.85, 0.7], { glow: 1, solid: false, lampless: true }), b(-0.09, -0.02, -0.02, 0.09, 0.02, 0.02, [1, 0.3, 0.1], { glow: 0.8, solid: false, lampless: true })), { hidden: true, fx: true });
  A.boltLamp = hulk.lamp(-4, 1, 20, { on: 0, bare: true, pure: true, shadow: false, power: 3, reach: 6, c: [1, 0.3, 0.1], fill: 0.6 });
  yield;
  // ---- loose things: at rest where they lie until the weight goes ----
  const loose = (name, x, y, z, r, f, room = hold) => { const m = part("ad loose", room, [x, y, z], f); A.floats.push({ name, m, r, p: [x, y, z], home: [x, y, z], v: [0, 0, 0], a: [hash(x * 9) * 0.4, 0, 0], w: [0, 0, 0] }); return m; }; // prettier-ignore
  const steel = [0.5, 0.48, 0.48];
  loose("mug", -0.82, 0.79, 1.62, 0.06, b => ITEM_SHAPES.cup({ box: b }));
  loose("mug", -1.18, 0.79, 1.5, 0.06, b => ITEM_SHAPES.cup({ box: b }));
  for (const [i, x, z] of [[0, -4.75, 1.72], [1, -2.05, -1.45], [2, -5.2, 1.0]]) loose("tin", x, i === 0 ? 0.05 : i === 1 ? 0.5 : 0.05, z, 0.06, b => (b(-0.045, -0.05, -0.045, 0.045, 0.05, 0.045, [[0.5, 0.26, 0.13], [0.26, 0.4, 0.4], [0.55, 0.46, 0.28]][i], S), b(-0.048, 0.03, -0.048, 0.048, 0.05, 0.048, steel, S))); // prettier-ignore
  for (const [x, z, c] of [[-0.7, 0.75, 0], [-1.05, -1.3, 3], [-4.2, -1.55, 4]]) loose("box", x, 0.115, z, 0.14, b => (b(-0.15, -0.11, -0.11, 0.15, 0.11, 0.11, AD_SKIN[c], { ...S, wear: 1 }), b(-0.156, 0.05, -0.116, 0.156, 0.075, 0.116, [0.24, 0.23, 0.27], S), b(-0.05, 0.11, -0.012, 0.05, 0.13, 0.012, RIM, S))); // prettier-ignore
  for (let i = 0; i < 9; i++) loose("bolt", -1.9 + i * 0.13, 0.755 + (i % 2) * 0.004, 1.42 + 0.04 * (i % 3), 0.03, b => b(-0.012, -0.01, -0.012, 0.012 + 0.014 * (i % 3), 0.01, 0.012, i % 3 ? steel : [0.62, 0.42, 0.2], S)); // prettier-ignore
  loose("cloth", -2.0, 0.03, 0.55, 0.12, b => { for (let i = 0; i < 6; i++) b(-0.15 + i * 0.05, 0.012 * Math.sin(i * 1.4) - 0.012, -0.12, -0.1 + i * 0.05, 0.012 * Math.sin(i * 1.4) + 0.002, 0.12, [0.45, 0.17, 0.11], { kind: "cloth", solid: false }); });
  loose("book", -5.0, 0.42, -1.3, 0.1, b => (b(-0.09, -0.02, -0.065, 0.09, 0.02, 0.065, [0.62, 0.56, 0.44], S), b(-0.095, 0.02, -0.07, 0.095, 0.026, 0.07, [0.3, 0.16, 0.12], S), b(-0.095, -0.026, -0.07, 0.095, -0.02, 0.07, [0.3, 0.16, 0.12], S)));
  // the line you go out on
  A.rope = Array.from({ length: 30 }, (_, i) => part("ad rope", out, [0, -40, 0], b => b(-0.5, -0.011, -0.011, 0.5, 0.011, 0.011, i % 4 ? [0.78, 0.42, 0.16] : [0.72, 0.68, 0.6], { kind: "rubber", solid: false }), { fx: true, hidden: true }));
  yield;
  // ---- space: the fleet as a web of lit ships ----
  const fleet = yield* fleetMake();
  P.space.things.push(spaceThing(fleet, [0, 0, 0], [0, 0, 0], { still: false }));
  const hatch = P.doors.hatch;
  P.portals = [P.portals[0], { rooms: [hold, out], box: [-3.8, 0, 2.0, -2.8, 2.05, 2.6], door: hatch }, { rooms: [helm, out], box: [2.3, 0.9, -1.3, 2.95, 2.0, 1.3] }, { rooms: [hold, out], box: [-2.75, 1.24, -2.3, -1.95, 1.72, -2.1] }];
  for (const q of [-1, 1]) P.portals.push({ rooms: [helm, out], box: [0.86, 1.02, q * 1.7 - 0.1, 1.9, 1.84, q * 1.7 + 0.1] });
  A.toHulk = { rooms: [out, hulk], box: [-60, -40, 13.8, 60, 40, 14.2] };
  // faces that would lie in one plane are moved apart by a millimetre or two, so that they never shimmer
  for (const q of [out, hulk, ...movers.filter(m => m.name.startsWith("ad "))]) (q.list || []).forEach((b, n) => { for (let j = 0; j < 3; j++) { const e = ((n * (j + 2)) % 9) * 0.00095, w = b.b[j] - b.a[j]; if (w > 0.025) ((b.a[j] += e), (b.b[j] -= e)); } }); // prettier-ignore
  const tick = P.tick, helmUse = P.uses[0], off = helmUse.off; // prettier-ignore
  helmUse.off = () => off() || !adHelm();
  P.uses.push(...adUses(A, hatch));
  P.tick = dt => {
    tick(dt);
    adTick(dt);
  };
  return P;
}
addPlaceSteps("adrift", () => adriftSteps(""));
addPlaceSteps("outside", () => adriftSteps("outside"));
FOLK.lead = { voice: "deep", name: "The one in front", look: { h: 1.76, fat: -0.2, broad: 1.08, skin: 12, hair: [0.3, 0.28, 0.27], style: "short", chin: "strong", nose: "broken", brow: "thick", gaunt: 0.5, stubble: 0.5, top: "jacket", suit: DYE.rust, under: DYE.ash, patch: DYE.mud, dark: DYE.ink, side: 1, scarf: DYE.sand, strap: true, knees: true } }; // prettier-ignore
FOLK.grab = { voice: "high", name: "The other", look: { h: 1.84, fat: -0.4, broad: 1.02, skin: 4, hair: [0.15, 0.12, 0.11], style: "buzz", chin: "long", nose: "hooked", gaunt: 0.7, top: "vest", suit: DYE.moss, under: DYE.umber, patch: DYE.rust, dark: DYE.ink, side: -1, goggles: true, wraps: true } }; // prettier-ignore
FOLK.gone = { voice: "mid", name: "A runner", look: { h: 1.72, fat: -0.6, broad: 0.95, skin: 4, hair: [0.2, 0.16, 0.14], style: "short", chin: "long", nose: "straight", gaunt: 1, old: true, top: "overall", suit: DYE.slate, patch: DYE.umber, dark: DYE.mud, side: 1, scarf: DYE.rust, knees: true } }; // prettier-ignore
// the lane guard, and Hob's two: who comes instead of the raiders (content/meets.js)
FOLK.gfront = { ...FOLK.dguard, name: "The lane guard" };
FOLK.gother = { ...FOLK.dguard, voice: "young", name: "The young guard", look: { ...FOLK.dguard.look, h: 1.74, fat: -0.3, broad: 0.96, skin: 4, style: "short", nose: "straight", chin: "pointed", stubble: 0 } };
FOLK.hfront = { ...FOLK.dock2, name: "Hob's friend" };
FOLK.hother = { ...FOLK.dock1, name: "The loader" };
const adriftLife = () => ({
  people: [
    { id: "man", ...FOLK.man, x: -0.72, z: 0.3, yaw: 0 },
    { id: "lead", ...FOLK[(adMeets().cast || ["lead"])[0]], x: -3.1, z: 5.2, yaw: -Math.PI / 2 },
    { id: "grab", ...FOLK[(adMeets().cast || ["", "grab"])[1]], x: -3.6, z: 5.6, yaw: -Math.PI / 2 },
    { id: "gone", ...FOLK.gone, x: HULK.seat[0] + 0.3, z: HULK.seat[1], y: HULK.y0 + 0.1, yaw: 0, shut: true, seat: { x: HULK.seat[0] - 0.04, z: HULK.seat[1], yaw: 0, h: HULK.y0 + 0.45 } },
  ],
  items: [],
  furniture: [],
  scenes: {},
});
addLife("adrift", adriftLife);
addLife("outside", adriftLife);

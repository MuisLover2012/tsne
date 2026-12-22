// ===== wrecks: the ship you were torn off, and the graveyard of hulls you drift into =====
// Both are drawn by OPEN.far (17yb), in space round the hall. wreckHull builds a broken hull of any size from a seed: bays one after another, each
// with plates on its four sides, fewer and fewer toward its broken ends, the bare ribs and decks showing where they are gone. restShip builds what is left of the raiders'
// ship: a torn face with its decks open like a cut loaf, lamps in rows down its flanks, a tower. Where they are and how they move: AMBUSH_DATA.loose.rest and the
// `wrecks` of a level (content/levels/adrift.js).
const HULKS = { M: {}, list: [], bits: [] };
// a broken hull: `long` cells, `wide` and `high` as parts of that, `bare`: how much of its skin is gone (0 to 1); one or both ends torn
function wreckHull(seed, { long: L, wide = 0.2, high = 0.16, bare = 0.35, both = true }) {
  let n = 0;
  const R = () => hsh(seed, n++, 7717),
    boxes = [],
    add = (x0, x1, y0, y1, z0, z1, c) => boxes.push([x0, x1, y0, y1, z0, z1, c]),
    bays = L > 250 ? 15 : 10,
    t = L * 0.006,
    skin = [15, 14, 15, 13, 15, 8];
  for (let i = 0; i < bays; i++) {
    const x0 = -L / 2 + (i * L) / bays,
      x1 = x0 + L / bays,
      end = both ? Math.abs((i + 0.5) / bays - 0.5) * 2 : (i + 0.5) / bays,
      gone = bare * 0.5 + end ** 3 * 0.75,
      taper = both ? 1 : 0.55 + 0.45 * Math.min(1, (i + 1) / 3),
      w = (L * wide * (0.85 + R() * 0.3) * taper) / 2,
      h = (L * high * (0.85 + R() * 0.3) * taper) / 2,
      c = skin[(R() * skin.length) | 0];
    // its skin: each side in two plates, some gone
    for (const s of [-1, 1])
      for (const [a, b] of [
        [-1, 0],
        [0, 1],
      ]) {
        if (R() > gone) add(x0, x1 - t * 0.4, s > 0 ? w - t : -w, s > 0 ? w : -w + t, a * h, b * h, c);
        if (R() > gone) add(x0, x1 - t * 0.4, a * w, b * w, s > 0 ? h - t : -h, s > 0 ? h : -h + t, R() < 0.2 ? 13 : c);
      }
    // its ribs and decks, which outlast the skin
    if (end < 0.97 || R() < 0.6) {
      const r = t * 1.5;
      for (const s of [-1, 1]) {
        add(x0 - r / 2, x0 + r / 2, s > 0 ? w - r : -w - r * 0.3, s > 0 ? w + r * 0.3 : -w + r, -h, h, 14);
        add(x0 - r / 2, x0 + r / 2, -w, w, s > 0 ? h - r : -h - r * 0.3, s > 0 ? h + r * 0.3 : -h + r, 14);
      }
    }
    if (R() > end * 0.6) add(x0, x1 + (R() - 0.3) * L * 0.03, -w * 0.94, w * (R() < 0.4 ? 0.1 : 0.9), -t * 0.4, t * 0.4, 0);
    if (R() < 0.45) add(x0 + L * 0.02, x0 + L * 0.07, -w * 0.3, w * 0.4, h, h * (1.2 + R() * 0.5), 14);
  }
  // what stood on it: masts, tanks, the stubs of cranes, long pipes
  for (let i = 0; i < 14; i++) {
    const x = (R() - 0.5) * L * 0.86,
      y = (R() - 0.5) * L * wide * 0.8,
      k = L * (0.006 + 0.014 * R()),
      h = (L * high) / 2,
      tall = R() < 0.3 ? L * (0.05 + 0.08 * R()) : k * 1.6;
    add(
      x,
      x + k * (tall > k * 2 ? 0.3 : 1 + R() * 4),
      y,
      y + k * (tall > k * 2 ? 0.3 : 1),
      h,
      h + tall,
      [14, 13, 8, 15][(R() * 4) | 0],
    );
  }
  add(-L * 0.5, L * (0.44 + R() * 0.12), -L * wide * 0.07, L * wide * 0.07, -L * high * 0.12, L * high * 0.1, 15); // its spine
  for (let i = 0; i < 4; i++) {
    const x = (R() - 0.5) * L * 0.8,
      s = R() < 0.5 ? -1 : 1,
      y = (L * wide) / 2;
    add(x, x + L * 0.05, s > 0 ? y : -y * (1.5 + R()), s > 0 ? y * (1.5 + R()) : -y, -t * 0.4, t * 0.4, 15); // fins
  }
  return { boxes, tile: Math.max(2, L / 34), len: L };
}
// what is left of their ship: x 0 is its torn face, the rest runs back from it. Lamps down its sides (drawLights)
function restShip() {
  const B = [],
    lights = [],
    nav = [],
    D = AMBUSH_DATA.loose.rest,
    { long: L, wide: Y, high: Z } = D,
    storey = Z / 5;
  B.push([-L, -9, -Y, Y, -Z * 0.45, Z * 0.55, 15]);
  // the cut: five decks one over the other, each room its own depth, some still lit
  for (let k = 0; k < 5; k++) {
    const z = -Z * 0.45 + k * storey;
    B.push([-9, hsh(k, 1, 611) * 5 - 1, -Y, Y, z - 0.35, z + 0.35, 14]);
    for (let j = 0; j < 9; j++) {
      const y = -Y + (j * 2 * Y) / 9,
        d = 1.5 + hsh(j, k, 612) * 6;
      B.push([-9, -d + 3, y - 0.3, y + 0.3, z, z + storey, 14]);
      const on = hsh(j, k, 613);
      if (on < 0.42) B.push([-9, -8.6, y + 1, y + (2 * Y) / 9 - 1, z + storey * 0.62, z + storey * 0.8, on < 0.3 ? 20 : 19]);
    }
  }
  B.push([-9, 1, -Y, Y, Z * 0.55 - 0.35, Z * 0.55 + 0.35, 15]);
  for (const s of [-1, 1])
    B.push([-9, hsh(s + 2, 5, 611) * 4 - 1, s > 0 ? Y - 0.7 : -Y, s > 0 ? Y : -Y + 0.7, -Z * 0.45, Z * 0.55, 15]);
  // its back: the bridge tower, stacks, masts, fins
  B.push([-L * 0.52, -L * 0.44, -Y * 0.3, Y * 0.3, Z * 0.55, Z * 1.5, 14]);
  B.push([-L * 0.53, -L * 0.43, -Y * 0.45, Y * 0.45, Z * 1.3, Z * 1.5, 13]);
  B.push([-L * 0.43, -L * 0.429, -Y * 0.4, Y * 0.4, Z * 1.37, Z * 1.44, 20]);
  for (let i = 0; i < 16; i++) {
    const x = -L * (0.06 + 0.88 * hsh(i, 1, 614)),
      y = (hsh(i, 2, 614) - 0.5) * 1.7 * Y;
    B.push([x - 7, x, y - 3, y + 3, Z * 0.55, Z * 0.55 + 1.5 + hsh(i, 3, 614) * 5, [14, 15, 13, 8][i % 4]]);
  }
  for (let i = 0; i < 12; i++)
    for (const s of [-1, 1]) {
      const x = -10 - (i * (L - 14)) / 12;
      B.push([x - 1.4, x, s > 0 ? Y : -Y - 1.2, s > 0 ? Y + 1.2 : -Y, -Z * 0.45, Z * 0.55, 14]);
    }
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 46; i++)
      for (const s of [-1, 1])
        if (hsh(i, k * 2 + s, 615) < 0.72)
          lights.push([
            -10 - (i * (L - 16)) / 46,
            s * (Y + 0.1),
            -Z * 0.45 + (k + 0.6) * storey,
            hsh(i, k + 9 * s, 616) < 0.8 ? 20 : 19,
          ]);
  for (let i = 0; i < 30; i++) lights.push([-6 - (i * L) / 31, (i % 2 ? 1 : -1) * Y * 0.86, Z * 0.55 + 0.3, 20]);
  nav.push([-L * 0.48, 0, Z * 1.56, 18, 1], [-L, 0, Z * 0.6, 18, 2], [-2, Y, Z * 0.56, 18, 3], [-2, -Y, Z * 0.56, 18, 4]);
  return { boxes: B, tile: 5, len: L, lights, nav };
}
// ---- the ship you were torn off ----
// where it is `t` seconds after it let go, and how it lies: it hangs there, then slides off faster and faster, and turns away
function restAt(t) {
  const D = AMBUSH_DATA.loose.rest,
    d = D.start + D.first * t + D.more * t ** D.pow;
  return { p: [-d, 11 + D.side * t ** 1.5, D.sink * t], B: basis3(D.turn * t ** 1.6, D.nod * t ** 1.4, D.roll * t) };
}
// draw it: dead dark but for its lamps, which go out row by row, and what burns in it
function restDraw(halos, t) {
  const M = (HULKS.M.rest ||= restShip()),
    D = AMBUSH_DATA.loose.rest,
    { p, B } = restAt(t),
    d = Math.hypot(...p);
  if (!inView([p[0] - (M.len / 2) * B.f[0], p[1] - (M.len / 2) * B.f[1], p[2]], M.len * 0.6)) return;
  const out = clamp((t - D.dark[0]) / D.dark[1], 0, 1); // (how far along it the lamps have gone out, from the tear on)
  drawModel(M, p, B, {
    dark: -0.5 + Math.min(1.2, d / 900),
    hurt: pt => (pt.c >= 16 && hsh(pt.faces[0].q[0][1] * 7, 1, 617) < out ? 0.3 : 0),
  });
  HULKS.lit = HULKS.lit || { lights: [], nav: M.nav };
  HULKS.lit.lights = M.lights.filter(l => -l[0] / M.len > out * 1.1 || hsh(l[0] * 3, Math.floor(TIME * 7), 618) < 0.04);
  drawLights(HULKS.lit, p, B, d * 0.4, TIME, halos);
  // it burns: at the cut, along its back, and worse after the last blast in it
  for (const [i, f] of D.fires.entries()) {
    if (t < f[3]) continue;
    const k = 0.6 + 0.4 * hsh(Math.floor(TIME * 10), i, 619),
      at = toWorld(p, B, f),
      q = evaProj(...at);
    if (!q || behind([q[0], q[1], q[2] - 6])) continue;
    halos.push({ x: q[0], y: q[1], z: 0, r: clamp((f[4] * EC.fv * k) / q[2], 1, 60) * RS, i: 0.8 * k, c: [255, 140, 60] });
    streak3(at, [at[0], at[1], at[2] + f[4] * 0.8 * k], 28);
  }
}
// ---- the graveyard ----
// set up a level's wrecks (`wrecks`: { light: where the cold light on them comes from, near: [[seed, long, [x, y, z], [yaw, pitch, roll], [turning], how], ...], far: how many more, all round, bits }), all in space round the hall
function wrecksBuild() {
  const D = LEVEL.wrecks;
  HULKS.list = [];
  HULKS.bits = [];
  if (!D) return;
  for (const [seed, long, p, a, w, how] of D.near)
    HULKS.list.push({ M: (HULKS.M[seed] ||= wreckHull(seed, { long, ...how })), p, a, w, rad: long * 0.62 });
  for (let i = 0; i < D.far; i++) {
    const h = k => hsh(i, k, 7723),
      a = (h(1) - 0.5) * 6.283,
      d = 420 + 2400 * h(2) ** 1.5,
      long = 60 + 240 * h(3) ** 2,
      kind = 60 + (i % 7),
      M = (HULKS.M[kind] ||= wreckHull(kind, {
        long: 100,
        bare: 0.2 + (i % 3) * 0.25,
        wide: 0.14 + (i % 4) * 0.05,
        both: i % 2 === 0,
      })),
      k = long / 100;
    HULKS.list.push({
      M:
        k > 1.4
          ? (HULKS.M[kind + "b"] ||= { boxes: M.boxes.map(b => b.map((v, j) => (j < 6 ? v * 2 : v))), tile: 8, len: 200 })
          : M,
      p: [Math.cos(a) * d, Math.sin(a) * d, (h(4) - 0.46) * d * 0.62],
      a: [h(5) * 6, (h(6) - 0.5) * 2, h(7) * 6],
      w: [(h(8) - 0.5) * 0.012, (h(9) - 0.5) * 0.008, 0],
      rad: long * 0.7,
    });
  }
  HULKS.list.sort((a, b) => Math.hypot(...b.p) - Math.hypot(...a.p));
  for (let i = 0; i < D.bits; i++) {
    const h = k => hsh(i, k, 7727);
    HULKS.bits.push({ p: [14 + 170 * h(1), (h(2) - 0.5) * 190, (h(3) - 0.45) * 90], w: 0.05 + h(4) * 0.2, i });
  }
}
on("built", wrecksBuild);
// a hull as coarse as it can be at px pixels long: [up to so long on the screen, plates along her length, the thinnest edge still drawn, part of her length]
const HULK_LOD = [[26, 4, 0], [110, 6, 0.011], [260, 11, 0.0075], [1e9, 22, 0]]; // prettier-ignore
function hulkAt(M, px) {
  const i = HULK_LOD.findIndex(l => px < l[0]),
    [, n, thin] = HULK_LOD[i],
    side = (q, a, b) => Math.hypot(q[a][0] - q[b][0], q[a][1] - q[b][1], q[a][2] - q[b][2]);
  M.lods ||= [];
  if (M.lods[i]) return M.lods[i];
  const m = { boxes: i ? M.boxes : M.boxes.slice(-6), tile: M.len / n };
  for (const p of modelParts(m)) p.faces = p.faces.filter(({ q }) => Math.min(side(q, 0, 1), side(q, 1, 2)) >= thin * M.len);
  return (M.lods[i] = m);
}
// draw them, far ones first: cold light from one side, black on the other
function wrecksDraw(halos) {
  if (LEVEL.wrecks.inside(P.x, P.y)) return; // (walls all round you)
  const L = openWay(norm3(LEVEL.wrecks.light));
  for (const h of HULKS.list) {
    if (!inView(h.p, h.rad)) continue;
    const d = Math.hypot(h.p[0] - EC.x, h.p[1] - EC.y, h.p[2] - EC.z),
      px = (h.M.len * EC.fv) / d;
    if (px < 2) continue;
    const B = basis3(h.a[0] + TIME * h.w[0], h.a[1] + TIME * h.w[1], h.a[2] + TIME * (h.w[2] || 0));
    drawModel(hulkAt(h.M, px), h.p, B, {
      light: L,
      dark: -0.55 + Math.min(1.7, d / 1100),
    });
  }
  // plates and struts between them, turning, one side bright
  for (const b of HULKS.bits) {
    if (!inView(b.p, 1)) continue;
    const a = b.i + TIME * b.w,
      s = 0.25 + (b.i % 5) * 0.22,
      u = [Math.cos(a) * s, Math.sin(a) * s, 0.3 * s],
      v = [-0.3 * s, 0.2 * s, Math.cos(a * 0.7) * s * 0.6],
      at = (i, j) => b.p.map((c, q) => c + u[q] * i + v[q] * j),
      q = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)];
    evaPoly(q, 14, 0.6 + 1.6 * Math.abs(Math.sin(a + 0.6)));
    evaPoly([...q].reverse(), 15, 1.6);
  }
}

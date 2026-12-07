// ===== station map (raycaster) =====
// ===== surfaces: 32px textures with a baked shading layer (soft gradients, grime, rounded pipes) =====
const TS = 64;
const hsh = (x, y, k) => {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul((k | 0) + 1, 1442695041);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
const vnz = (x, y, k, P) => {
  const w = v => (P ? ((v % P) + P) % P : v),
    xi = Math.floor(x),
    yi = Math.floor(y),
    fx = x - xi,
    fy = y - yi,
    u = fx * fx * (3 - 2 * fx),
    v = fy * fy * (3 - 2 * fy);
  const a = hsh(w(xi), w(yi), k),
    b = hsh(w(xi + 1), w(yi), k),
    c = hsh(w(xi), w(yi + 1), k),
    d = hsh(w(xi + 1), w(yi + 1), k);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
};
// a texture is colour indices plus a shade offset per texel (in 1/16ths of a shade step)
// textures are designed on a 32 grid, then built at 64 with fine detail on top: crisp bevels along every seam,
// metal grain, scratches, worn specks and rivets. A 32 copy (c2, s2) is kept for distant surfaces so they don't shimmer
let MKN = 0;
function mk(fn, o = {}) {
  const n = MKN++,
    bc = new Uint8Array(1024),
    bs = new Float32Array(1024);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      let r = fn(x, y);
      if (typeof r === "number") r = [r, 0];
      bc[y * 32 + x] = r[0];
      bs[y * 32 + x] = r[1];
    }
  const c = new Uint8Array(4096),
    s = new Int8Array(4096),
    B = (X, Y) => bc[(Y & 31) * 32 + (X & 31)],
    plain = k => k < 16;
  const scr = new Float32Array(4096);
  if (o.wear !== 0) {
    const k = o.wear ?? 1;
    for (let i = 0; i < 7 * k; i++) {
      let x = hsh(i, n, 7) * 64,
        y = hsh(n, i, 8) * 64;
      const a = (hsh(i, i + n, 9) - 0.5) * 0.9 + (hsh(n, i, 10) < 0.3 ? Math.PI / 2 : 0),
        L = 4 + hsh(i, n, 11) * 12;
      for (let t = 0; t < L; t++) {
        const xi = (x + Math.cos(a) * t) & 63,
          yi = (y + Math.sin(a) * t) & 63;
        scr[yi * 64 + xi] -= 0.3;
        scr[((yi + 1) & 63) * 64 + xi] += 0.14;
      }
    }
  }
  for (let y = 0; y < 64; y++)
    for (let x = 0; x < 64; x++) {
      const X = x >> 1,
        Y = y >> 1,
        b = bc[Y * 32 + X],
        i = y * 64 + x;
      let v = bs[Y * 32 + X];
      c[i] = b;
      if (plain(b)) {
        if (y & 1) {
          if (B(X, Y + 1) !== b && Y < 31) v += 0.2;
        } else if (B(X, Y - 1) !== b && Y > 0) v -= 0.24; // a lit top lip and a shadowed bottom on every seam
        if (x & 1) {
          if (B(X + 1, Y) !== b && X < 31) v += 0.12;
        } else if (B(X - 1, Y) !== b && X > 0) v -= 0.12;
        v += (hsh(x, y, n * 3 + 1) - 0.5) * (o.grain ?? 0.2) + (vnz(x / 3, y / 3, n + 500, 22) - 0.5) * 0.16 + scr[i];
        const sp = hsh(x, y, n * 3 + 2);
        if (sp < 0.012) v -= 0.32;
        else if (sp > 0.988) v += 0.3;
        if (o.hi) {
          const r = o.hi(x, y, b, v);
          if (r != null) {
            if (typeof r === "number") v = r;
            else {
              c[i] = r[0];
              v = r[1];
            }
          }
        }
      }
      s[i] = Math.max(-127, Math.min(127, Math.round(v * 16)));
    }
  const h = o.flat ? null : heightMap(c, s, o.ht);
  if (h)
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        // light from above and a little from the left falls on the bevels: slopes facing it brighten, the others darken
        const i = y * 64 + x,
          gy = h[((y - 1) & 63) * 64 + x] - h[((y + 1) & 63) * 64 + x],
          gx = h[y * 64 + ((x - 1) & 63)] - h[y * 64 + ((x + 1) & 63)];
        s[i] = Math.max(-127, Math.min(127, s[i] + (gy * 0.9 + gx * 0.4) * 0.05));
      }
  const c2 = new Uint8Array(1024),
    s2 = new Int8Array(1024);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const i = y * 2 * 64 + x * 2;
      c2[y * 32 + x] = c[i];
      s2[y * 32 + x] = Math.round((s[i] + s[i + 1] + s[i + 64] + s[i + 65]) / 4);
    }
  return { c, s, c2, s2, h };
}
const PLUM = PAL.map(
  h => parseInt(h.slice(0, 2), 16) * 0.3 + parseInt(h.slice(2, 4), 16) * 0.55 + parseInt(h.slice(4, 6), 16) * 0.15,
);
// a height for every texel of a 64 texture (0 = sunk deepest, 255 = sticks out furthest), read by the parallax in the walls,
// floors and ceilings. The texture's main colour is the surface; lighter parts (rims, frames, plates) stand out, darker parts
// (gaps, vents, glass) sink in, the edges are bevelled, and the baked relief adds the fine bumps.
// A texture can set its own heights per colour with the option ht: { colour: 0..1 }
function heightMap(c, s, ht) {
  const cnt = new Uint16Array(256);
  for (let i = 0; i < 4096; i++) cnt[c[i]]++;
  let base = 0;
  for (let k = 1; k < 256; k++) if (cnt[k] > cnt[base]) base = k;
  const bl = PLUM[base & 15] || 0,
    lv = new Float32Array(256);
  for (let k = 0; k < 256; k++) {
    if (k === base) lv[k] = 0.55;
    else if (k === 255) lv[k] = 0;
    else if (k >= 16) lv[k] = 0.4;
    else {
      const d = PLUM[k] - bl;
      lv[k] = d > 12 ? 0.95 : d < -12 ? 0.12 : 0.7;
    }
  }
  if (ht) for (const k in ht) lv[k] = ht[k];
  let a = new Float32Array(4096),
    b = new Float32Array(4096);
  for (let i = 0; i < 4096; i++) a[i] = lv[c[i]];
  for (let pass = 0; pass < 2; pass++) {
    for (let y = 0; y < 64; y++)
      for (let x = 0; x < 64; x++) {
        let t = 0;
        for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) t += a[((y + j) & 63) * 64 + ((x + i) & 63)];
        b[y * 64 + x] = t / 9;
      }
    [a, b] = [b, a];
  }
  const h = new Uint8Array(4096);
  for (let i = 0; i < 4096; i++) h[i] = Math.max(0, Math.min(255, (a[i] * 0.7 + lv[c[i]] * 0.3 + s[i] * 0.004) * 255));
  return h;
}
// raised rivets: a bright upper-left and a dark lower-right texel
const rivet = (x, y, v, cx, cy) => {
  const dx = x - cx,
    dy = y - cy;
  if (dx < 0 || dy < 0 || dx > 1 || dy > 1) return null;
  return v + (dx + dy === 0 ? -0.45 : dx + dy === 2 ? 0.45 : -0.1);
};
// every wall gets a shadowed cornice, a kick plate at the floor and grime that thickens toward the floor
function wall(body, o = {}) {
  const k = o.k || 1,
    trim = o.trim ?? 13,
    base = o.base ?? 15,
    dirt = o.dirt ?? 1;
  const hi = (x, y, b, v) => {
    if (y >= 57 && y <= 58 && (x % 12 === 5 || x % 12 === 6)) return rivet(x, y, v, x - (x % 12) + 5, 57);
    if ((y === 3 || y === 4) && (x % 16 === 9 || x % 16 === 10)) return rivet(x, y, v, x - (x % 16) + 9, 3);
    if (
      o.rv &&
      (x === 6 || x === 7 || x === 57 || x === 58) &&
      [
        [9, 10],
        [23, 24],
        [35, 36],
        [49, 50],
      ].some(([a, bb]) => y === a || y === bb)
    ) {
      const cy = y & 1 ? y - 1 : y,
        cx = x < 32 ? 6 : 57;
      return rivet(x, y, v, cx, cy);
    }
    if (o.streak && b < 16 && y > 8 && y < 54) {
      const sx = hsh(x, 0, k + 40) < 0.08;
      if (sx) return v + (0.12 * (y - 8)) / 46;
    }
    return null;
  };
  return mk(
    (x, y) => {
      let r;
      if (y === 0) r = [0, 0];
      else if (y === 1) r = [trim, -0.15];
      else if (y === 2) r = [15, 0.25];
      else if (y === 27) r = [trim, 0];
      else if (y >= 28) r = [base, 0.1 + (y - 28) * 0.12];
      else {
        r = body(x, y);
        if (typeof r === "number") r = [r, 0];
      }
      if (r[0] >= 16 || r[0] === 255) return r;
      const g = vnz(x / 4, y / 4, k, 8) * 0.7 + vnz(x / 2, y / 2, k + 3, 16) * 0.3,
        low = Math.max(0, (y - 12) / 19);
      return [r[0], r[1] + (g - 0.45) * (0.25 + low * 0.9 * dirt) + (y >= 3 && y <= 5 ? 0.12 * (6 - y) : 0)];
    },
    { hi, grain: o.grain, ht: o.ht },
  );
}
const plates = (x, y) => {
  if (x === 0 || y === 14) return [0, 0];
  if (x === 1 || y === 15) return [13, 0.1];
  if ((x === 4 || x === 28) && (y === 5 || y === 12 || y === 17 || y === 24)) return [12, 0];
  const py = y < 14 ? (y - 3) / 11 : (y - 16) / 11;
  return [14, -0.2 + py * 0.45 + (((x - 16) * (x - 16)) / 256) * 0.25];
}; // pillowed plates, lit from above
const vent = (x, y) => {
  if (x >= 7 && x <= 24 && y >= 6 && y <= 21) {
    if (x === 7 || y === 6) return [0, 0];
    if (x === 24 || y === 21) return [13, 0];
    const m = (y - 7) % 3;
    return m === 0 ? [13, -0.1] : m === 1 ? [15, 0.1] : [0, 0];
  }
  return plates(x, y);
};
const pipes = (x, y) => {
  for (const [cx, r, col] of [
    [5, 3.5, 14],
    [13, 2.2, 7],
    [23, 4.5, 15],
  ]) {
    const d = (x + 0.5 - cx) / r;
    if (Math.abs(d) <= 1) {
      if (y === 9 || y === 10 || y === 21 || y === 22) return [y === 9 || y === 21 ? 13 : 0, 0]; // brackets
      return [col, -0.45 + (d + 0.35) * (d + 0.35) * 0.9];
    }
  } // round shading, lit from the left
  return [15, 0.35 + (x % 8 === 0 ? 0.3 : 0)];
};
const conduit = (x, y) => {
  if (y >= 5 && y <= 9) {
    const d = (y - 7) / 2.5;
    return [14, -0.4 + (d + 0.3) * (d + 0.3) * 0.8];
  }
  if (y === 10) return [0, 0.3];
  if (x >= 17 && x <= 27 && y >= 13 && y <= 23) {
    if (x === 17 || y === 13) return [13, 0];
    if (x === 27 || y === 23) return [0, 0];
    if (x === 20 && y === 16) return [21, 0];
    if (x === 22 && y === 16) return [18, 0];
    if (y === 20 && x >= 19 && x <= 25) return [4, 0.1];
    return [15, 0];
  }
  if (x === 22 && y > 10 && y < 13) return [0, 0];
  return plates(x, y);
};
const ribs = (x, y) => {
  if (y >= 13 && y <= 16) return y === 13 ? [13, 0] : y === 16 ? [0, 0] : [15, 0.15];
  const m = x & 3;
  return m === 0 ? [13, -0.05] : m === 3 ? [15, 0.2] : [14, (y < 13 ? (y - 3) / 10 : (y - 17) / 10) * 0.3];
};
const screen = k => (x, y) => {
  if (x >= 6 && x <= 25 && y >= 6 && y <= 19) {
    if (x === 6 || y === 6) return [0, 0];
    if (x === 25 || y === 19) return [13, 0];
    if ((y - 8) % 3 === 0 && x >= 8 && x <= 10 + ((hsh(y, k, 5) * 15) | 0)) return [hsh(x >> 2, y, k) < 0.15 ? 20 : 27, 0];
    return [8, 0.2];
  }
  if (y === 22 && (x === 9 || x === 12 || x === 15)) return [x === 9 ? 18 : x === 12 ? 20 : 21, 0];
  return plates(x, y);
};
const hazard = (x, y) => {
  if (y >= 19 && y <= 24) return y === 19 ? [0, 0] : y === 24 ? [13, 0] : [((x + y) >> 2) & 1 ? 4 : 0, 0.1];
  return plates(x, y);
};
const cables = (x, y) => {
  for (const [b, a, col] of [
    [8, 3, 0],
    [11, 5, 1],
    [16, 4, 15],
  ]) {
    const d = y - (b + Math.sin(((x + 0.5) / 32) * Math.PI) * a);
    if (Math.abs(d) < 1.3) return [col, d < -0.4 ? -0.3 : 0.2];
  }
  return plates(x, y);
};
const wains = (x, y) => {
  if (x <= 2) return x === 0 ? [0, 0] : x === 1 ? [13, -0.1] : [14, 0.1]; // pilaster edge
  if (y === 16) return [4, -0.1];
  if (y === 17) return [3, 0.3];
  if (y > 17) return x % 8 === 2 ? [1, 0] : [2, 0.15 + (vnz(x / 2, y / 6, 9, 16) - 0.5) * 0.6]; // dark wood boards
  return [14, -0.15 + ((y - 3) / 13) * 0.35];
};
const banner = (x, y) => {
  if (x >= 9 && x <= 22 && y >= 3 && y <= 23) {
    if (y >= 20 && Math.abs(x - 15.5) < (y - 19) * 1.6) return wains(x, y);
    if (x === 9 || x === 22) return [4, 0];
    const r = Math.hypot(x - 15.5, y - 11);
    if (r < 3.2) return [4, -0.1];
    if (r < 4.2) return [1, 0];
    return [2, (((x - 15.5) * (x - 15.5)) / 49) * 0.3];
  }
  return wains(x, y);
};
const up = fn => (x, y) => fn(x >> 1, y >> 1);
const panel16 = (x, y) => {
  if (x === 0 || y === 0) return 15;
  if (x === 15 || y === 15) return 0;
  if (x === 1 || y === 1) return 13;
  if ((x === 3 || x === 12) && (y === 3 || y === 12)) return 12;
  if (y >= 7 && y <= 8 && x >= 4 && x <= 11) return 15;
  return 14;
};
const WTEX = {
  C: wall(banner, { k: 31, trim: 4, dirt: 0.3 }),
  D: mk(
    up((x, y) => {
      if (x === 0 || x === 15) return 15;
      if (y >= 6 && y <= 9) return (x + y) & 2 ? 4 : 0;
      if (y === 3 && (x === 7 || x === 8)) return 21;
      if (x === 7 || x === 8) return 14;
      return 13;
    }),
  ),
  H: wall(
    up((x, y) => {
      if (x <= 1 || x >= 14 || y <= 1) return 15;
      const r = Math.hypot(x - 7.5, y - 6.5);
      if (r < 3) return 27;
      if (r < 4.2) return 14;
      if (y >= 11 && y <= 12) return (x + y) & 2 ? 4 : 0;
      return 13;
    }),
    { k: 32, ht: { 13: 0.5, 14: 1, 15: 0.85, 27: 0.05, 4: 0.6, 0: 0.35 } }, // a sunken window in a raised brim, on a reinforced frame
  ),
  T: wall(
    up((x, y) => {
      if (x >= 3 && x <= 12 && y >= 3 && y <= 9) {
        if (x === 3 || x === 12 || y === 3 || y === 9) return 15;
        return y & 1 && (x * 7 + y * 3) % 5 < 3 ? 27 : 23;
      }
      if (y >= 11 && y <= 12 && x >= 3 && x <= 12) return x & 1 ? 13 : 14;
      return panel16(x, y);
    }),
    { k: 33 },
  ),
  X: mk((x, y) => {
    const e = Math.min(x, y, 31 - x, 31 - y);
    if (e === 0) return [1, 0.2];
    if (e <= 2) return [2, e === 1 ? -0.1 : 0.1];
    if (y >= 14 && y <= 16 && x >= 10 && x <= 19 && (x >> 1) & 1) return [1, 0.2]; // stencilled cargo marks
    if (Math.abs(x - y) <= 1 || Math.abs(x - (31 - y)) <= 1) return [2, 0];
    return [3, -0.1 + (y / 31) * 0.35 + (vnz(x / 4, y / 4, 21, 8) - 0.5) * 0.35];
  }),
  W: mk(
    up((x, y) => {
      if (x < 2 || x > 13 || y < 3 || y > 12) return x === 0 || y === 0 ? 15 : 14;
      return 255;
    }),
  ),
};
WTEX["#"] = wall(plates, { rv: 1, streak: 1 });
WTEX["V"] = WTEX["W"];
// wall faces pick a panel type by room, so the same box never repeats down a corridor
const WV = {
  hangar: [
    wall(plates, { k: 1, rv: 1, streak: 1 }),
    wall(pipes, { k: 2 }),
    wall(hazard, { k: 3 }),
    wall(vent, { k: 4 }),
    wall(conduit, { k: 5 }),
  ],
  walk: [
    wall(plates, { k: 6, dirt: 0.4, rv: 1 }),
    wall(ribs, { k: 7, dirt: 0.4 }),
    wall(screen(1), { k: 8, dirt: 0.4 }),
    wall(ribs, { k: 9, dirt: 0.4 }),
    wall(screen(2), { k: 10, dirt: 0.4 }),
  ],
  council: [
    wall(wains, { k: 11, trim: 4, dirt: 0.3 }),
    wall(wains, { k: 12, trim: 4, dirt: 0.3 }),
    wall(banner, { k: 13, trim: 4, dirt: 0.3 }),
  ],
  ship: [
    wall(plates, { k: 20, dirt: 0.6, rv: 1 }),
    wall(conduit, { k: 21, dirt: 0.6 }),
    wall(vent, { k: 22, dirt: 0.6 }),
    wall(ribs, { k: 23, dirt: 0.6 }),
    wall(pipes, { k: 24, dirt: 0.6 }),
  ],
  south: [
    wall(pipes, { k: 14, dirt: 1.4 }),
    wall(conduit, { k: 15, dirt: 1.4 }),
    wall(cables, { k: 16, dirt: 1.4 }),
    wall(vent, { k: 17, dirt: 1.4 }),
    wall(plates, { k: 18, dirt: 1.4, rv: 1, streak: 1 }),
    wall(hazard, { k: 19, dirt: 1.4 }),
  ],
};
const WCACHE = [];
let CUR = null; // CUR: the level you're in (Concord Spire or a district)
// tall levels: a level can dress each storey of a wall itself (tower facades, lit windows); otherwise the ground storey keeps its tile and the rest is plain wall
function wallTall(t, mx, my, side, st, f, h) {
  if (CUR.tallTex) {
    const r = CUR.tallTex(t, mx, my, side, st, f, h);
    if (r) return r;
  }
  return f === 0 && t !== "#" ? WTEX[t] || WTEX["#"] : wallTex(mx, my, side, st);
}
function wallTex(mx, my, side, st) {
  if (mx < 0 || my < 0 || mx >= MW || my >= MH) return WV.south[4];
  if (CUR && CUR.wover) {
    const o = CUR.wover[my * MW + mx];
    if (o) return o;
  }
  const f = side * 2 + (st > 0 ? 1 : 0),
    k = (my * MW + mx) * 4 + f;
  let t = WCACHE[k];
  if (t) return t;
  const vx = side === 0 ? mx - st : mx,
    vy = side === 0 ? my : my - st,
    r = region(clamp(vx, 0, MW - 1), clamp(vy, 0, MH - 1));
  const pool =
    CUR && CUR.pools
      ? CUR.pools[CUR.fcat[clamp(vy, 0, MH - 1) * MW + clamp(vx, 0, MW - 1)]] || CUR.pools.base
      : r === "Your skiff"
        ? WV.ship
        : r === "Tram platform"
          ? WV.walk
          : r === "Hangar bay"
            ? WV.hangar
            : r === "Observation walk"
              ? WV.walk
              : r === "Council chamber"
                ? WV.council
                : WV.south;
  return (WCACHE[k] = pool[(hsh(mx, my, f + 77) * pool.length) | 0]);
}
// floors: deck plates, gratings and hatches in grey; a patterned carpet in the council; oil-stained plates in the hangar
const fbase = (x, y, k) => (vnz(x / 4, y / 4, k, 8) - 0.5) * 0.35;
const tread = (x, y, b, v) => {
  const a = x & 7,
    c = y & 7,
    o = ((x >> 3) + (y >> 3)) & 1;
  if (o ? a === c && a > 1 && a < 6 : a + c === 7 && a > 1 && a < 6) return v - 0.3;
  if (o ? a === c - 1 && a > 0 && a < 5 : a + c === 8 && a > 2 && a < 7) return v + 0.18;
  return null;
};
const FLT = [
  [
    mk(
      (x, y) => {
        if (x === 0 || y === 0) return [0, 0.2];
        if (x === 1 || y === 1) return [14, 0];
        if ((x === 4 || x === 27) && (y === 4 || y === 27)) return [14, 0];
        return [15, fbase(x, y, 40)];
      },
      { hi: tread },
    ),
    mk(
      (x, y) => {
        const a = x & 15,
          b = y & 15;
        if (a === 0 || b === 0) return [0, 0.2];
        if (a === 1 || b === 1) return [14, 0];
        return [15, fbase(x, y, 41) + (b / 15) * 0.15];
      },
      { hi: (x, y, b, v) => (b === 15 && ((x >> 4) + (y >> 4)) & 1 ? tread(x, y, b, v) : null) },
    ),
    mk((x, y) => {
      if (x <= 2 || y <= 2 || x >= 29 || y >= 29) return x === 0 || y === 0 ? [0, 0.2] : [15, fbase(x, y, 42)];
      return (y & 3) < 2 ? [0, 0.15] : [14, 0.05];
    }),
    mk((x, y) => {
      if (x === 0 || y === 0) return [0, 0.2];
      if (x >= 6 && x <= 25 && y >= 6 && y <= 25) {
        if (x === 6 || y === 6 || x === 25 || y === 25) return [0, 0];
        const c = Math.min(x - 7, y - 7, 24 - x, 24 - y);
        if (c <= 0 && (x < 10 || x > 21) && (y < 10 || y > 21)) return [3, 0.45];
        return [15, -0.05 + fbase(x, y, 43)];
      }
      return [15, fbase(x, y, 44)];
    }),
  ],
  [
    mk((x, y) => {
      const d = Math.abs(((x + 16) % 32) - 15.5) + Math.abs(((y + 16) % 32) - 15.5),
        d2 = Math.abs(x - 15.5) + Math.abs(y - 15.5);
      if (d < 1.6) return [4, 0.3];
      if (d >= 14 && d < 16) return [2, 0.15];
      if (d2 < 4) return [2, 0.1];
      return [1, fbase(x, y, 45) * 0.8];
    }),
  ],
  [
    mk((x, y) => {
      if (x === 15 || x === 16) return [4, vnz(x / 4, y / 4, 46, 8) > 0.62 ? 0.4 : 0];
      if (x === 0 || y === 0) return [15, 0.1];
      if (x === 1 || y === 1) return [13, 0];
      return [14, (vnz(x / 6, y / 6, 47, 8) > 0.6 ? 0.45 : 0) + fbase(x, y, 48)];
    }),
    mk((x, y) => {
      if (x === 15 || x === 16) return [4, 0];
      if (x === 0 || y === 0) return [15, 0.1];
      if (x === 1 || y === 1) return [13, 0];
      if ((x === 5 || x === 26) && (y === 5 || y === 26)) return [13, 0];
      return [14, fbase(x, y, 49) + 0.05];
    }),
  ],
];
// ceilings: beams at the cell edges, with pipes or vents between them
const beams = (x, y, f) => {
  if (x === 0 || y === 0) return [0, 0];
  if (x <= 2 || y <= 2) return [15, -0.1];
  return f(x, y);
};
const CEILS = [
  mk((x, y) => beams(x, y, (x, y) => (x % 8 === 4 ? [0, 0.2] : [15, 0.1 + fbase(x, y, 50)]))),
  mk((x, y) =>
    beams(x, y, (x, y) => {
      if (y >= 13 && y <= 18) {
        const d = (y - 15.5) / 2.5;
        return [14, -0.3 + (d + 0.3) * (d + 0.3) * 0.8];
      }
      return [15, 0.15 + fbase(x, y, 51)];
    }),
  ),
  mk((x, y) =>
    beams(x, y, (x, y) =>
      x >= 8 && x <= 23 && y >= 8 && y <= 23
        ? x === 8 || y === 8
          ? [0, 0]
          : y & 1
            ? [0, 0.1]
            : [14, 0.1]
        : [15, 0.1 + fbase(x, y, 52)],
    ),
  ),
];
const CEIL_LAMP = mk((x, y) =>
  beams(x, y, (x, y) => {
    if (x >= 12 && x <= 19 && y >= 9 && y <= 22) return [28, 0];
    if (x >= 10 && x <= 21 && y >= 7 && y <= 24) return [13, -0.2];
    const d = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
    return [14, (d - 10) * 0.08];
  }),
);
// the void outside the windows: every light is a ship
let SKY = new Uint8Array(512 * 180);
(function () {
  seed = 31;
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 512; x++) {
      const band = Math.exp(-Math.pow((y - 90 + Math.sin(x / 81) * 14) / 22, 2));
      SKY[y * 512 + x] = rnd() < band * 0.35 ? (rnd() < 0.5 ? 8 : 15) : 0;
    }
  for (let i = 0; i < 14; i++) {
    const sx = (rnd() * 512) | 0,
      sy = (40 + rnd() * 100) | 0,
      w = (14 + rnd() * 50) | 0,
      h = (2 + rnd() * 5) | 0;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        const X = (sx + x) % 512;
        SKY[(sy + y) * 512 + X] = y === 0 ? 14 : 15;
        if (y === 1 && x % 4 === 1) SKY[(sy + y) * 512 + X] = rnd() < 0.6 ? 4 : 11;
      }
  }
  for (let i = 0; i < 300; i++) {
    const x = (rnd() * 512) | 0,
      y = (rnd() * 180) | 0;
    SKY[y * 512 + x] = [12, 11, 4, 3, 13, 10][(rnd() * 6) | 0];
  }
})();

// the great shaft: the ring's far wall seen across kilometres of air. Deck after deck of lit windows, the tram rings,
// and the sun-line, a long lamp down the shaft's axis that the ship's day and night follow
const SHAFT = new Uint8Array(512 * 180);
(function () {
  seed = 57;
  for (let y = 0; y < 180; y++)
    for (let x = 0; x < 512; x++) {
      const h = Math.abs(y - 70) / 110;
      SHAFT[y * 512 + x] = h < 0.06 ? 8 : rnd() < 0.18 * (1 - h) ? 15 : 0;
    }
  const put = (x, y, c) => {
    if (y >= 0 && y < 180) SHAFT[y * 512 + (((x % 512) + 512) % 512)] = c;
  };
  for (let d = 0; d < 26; d++) {
    const y = 40 + d * 5 + ((d * d) % 3);
    if (y > 176) break;
    const far = 1 - d / 26; // deck bands, nearer ones lower down
    for (let x = 0; x < 512; x++) {
      if (rnd() < 0.85) put(x, y, 15);
      if (rnd() < 0.22 * far + 0.08)
        put(x, y - 1 - ((rnd() * 2) | 0), rnd() < 0.12 ? 3 : rnd() < 0.5 ? 4 : rnd() < 0.4 ? 12 : 13);
    }
  }
  for (let x = 0; x < 512; x += 22 + ((rnd() * 10) | 0))
    for (let y = 36; y < 180; y++) if (rnd() < 0.8) put(x, y, y % 7 ? 15 : 14); // ribs between the decks
  for (const [y, c] of [
    [62, 11],
    [96, 10],
    [131, 11],
  ])
    for (let x = 0; x < 512; x++) if ((x >> 2) % 3) put(x, y, c); // tram rings
  for (let i = 0; i < 18; i++) {
    const x = (rnd() * 512) | 0,
      y = [62, 96, 131][i % 3];
    for (let k = 0; k < 7; k++) put(x + k, y - 1, 4);
  } // trams on them
  for (let y = 12; y <= 17; y++)
    for (let x = 0; x < 512; x++) put(x, y, y === 14 || y === 15 ? 12 : y === 13 || y === 16 ? 4 : 3); // the sun-line
  for (let i = 0; i < 500; i++) put((rnd() * 512) | 0, (20 + rnd() * 16) | 0, rnd() < 0.5 ? 14 : 8);
})(); // haze under the sun-line
let MW = 28,
  MH = 25,
  MAP = [];
for (let y = 0; y < MH; y++) MAP.push(Array(MW).fill("#"));
let FLR = new Uint8Array(MW * MH);
function carve(x0, y0, w, h, f) {
  for (let y = y0; y < y0 + h; y++)
    for (let x = x0; x < x0 + w; x++) {
      MAP[y][x] = ".";
      FLR[y * MW + x] = f;
    }
}
carve(1, 1, 6, 4, 2);
carve(8, 2, 9, 3, 0);
carve(18, 1, 9, 7, 1);
carve(1, 6, 16, 10, 0);
for (let x = 8; x <= 16; x++) MAP[1][x] = "W";
for (let x = 18; x <= 26; x++) MAP[0][x] = "C";
for (let y = 2; y <= 6; y++) MAP[y][27] = "W";
MAP[3][7] = "D";
MAP[3][17] = "D";
MAP[5][12] = "D";
MAP[2][0] = "H";
MAP[3][0] = "H";
MAP[14][0] = "T";
MAP[1][6] = "X";
// the tram platform under the council chamber, with a view down the great shaft
carve(18, 9, 9, 3, 0);
MAP[8][22] = "D";
for (let x = 18; x <= 26; x++) MAP[12][x] = "V";
for (const [x, y] of [
  [4, 8],
  [5, 8],
  [9, 10],
  [13, 8],
  [13, 9],
  [4, 12],
  [10, 13],
  [14, 13],
  [16, 6],
  [1, 15],
  [7, 13],
  [8, 13],
])
  MAP[y][x] = "X";
// which floor and ceiling texture each cell uses
const FW = [0, 0, 0, 1, 1, 2, 3]; // plain plates most often, a grating or hatch here and there
let CFL = [],
  CCL = [];
for (let y = 0; y < MH; y++)
  for (let x = 0; x < MW; x++) {
    const f = FLT[FLR[y * MW + x]] || FLT[0],
      h = hsh(x, y, 60);
    CFL.push(f.length === 4 ? f[FW[(h * FW.length) | 0]] : f[(h * f.length) | 0]);
    CCL.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
  }
// your skiff: its own sealed interior below the station on the grid (you get there by boarding, not by walking)
// engine room x1-3, cabin x5-11, cockpit x13-15 with the canopy at x16; the hatch is in the cabin's south wall
carve(1, 19, 3, 4, 0);
carve(5, 19, 7, 4, 0);
carve(13, 19, 3, 4, 0);
carve(12, 20, 1, 2, 0);
MAP[20][4] = "D";
for (let y = 19; y <= 22; y++) MAP[y][16] = "W";
MAP[18][7] = "W";
MAP[18][9] = "W";
MAP[23][8] = "H";
const SEAT = { x: 14.35, y: 20.95 };
let DOORS = {};
for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (MAP[y][x] === "D") DOORS[y * MW + x] = { x, y, open: 0 };
// give a placed prop its model and footprint (half-widths along world x and y for how it's turned, and height);
// false if the model doesn't exist
function fitProp(p) {
  const M = PROP_M[p.m];
  if (!M) return false;
  const a = Math.abs(Math.sin(p.fa)) > 0.7;
  p.mm = M;
  p.h = M.Z * M.s;
  p.hx = ((a ? M.X : M.Y) * M.s) / 2;
  p.hy = ((a ? M.Y : M.X) * M.s) / 2;
  return true;
}
// furniture and clutter at 1/32 of a tile, sculpted with a small kit so things read as shaped objects, not blocks.
// x across, y front-to-back with the front at y=Y-1 (the side you walk up to), z up; colours >=16 glow
function model(X, Y, Z, fn, res, flat) {
  const g = new Uint8Array(X * Y * Z).fill(255),
    E = 255;
  const box = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) g[(z * Y + y) * X + x] = c;
  };
  const paint = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
        for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++) {
          const i = (z * Y + y) * X + x;
          if (g[i] !== E) {
            const v = typeof c === "function" ? c(x, y, z) : c;
            if (v !== undefined) g[i] = v;
          }
        }
  };
  // a box with chamfered vertical edges and top rim (e voxels deep)
  const bev = (x0, x1, y0, y1, z0, z1, c, e = 1) => {
    box(x0, x1, y0, y1, z0, z1, c);
    for (let k = 0; k < e; k++)
      for (let j = 0; j < e - k; j++)
        for (const x of [x0 + k, x1 - k]) for (const y of [y0 + j, y1 - j]) box(x, x, y, y, z0, z1, E);
    for (let k = 0; k < e; k++) {
      const z = z1 - k,
        w = e - 1 - k;
      box(x0, x0 + w, y0, y1, z, z, E);
      box(x1 - w, x1, y0, y1, z, z, E);
      box(x0, x1, y0, y0 + w, z, z, E);
      box(x0, x1, y1 - w, y1, z, z, E);
    }
  };
  // upright elliptical cylinder; r may be a function of z for tapers and bulges
  const ell = (cx, cy, rx, ry, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++) {
      const k = typeof rx === "function" ? rx(z) : 1,
        ax = typeof rx === "function" ? k : rx,
        ay = typeof rx === "function" ? k * (ry || 1) : ry;
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) if (((x + 0.5 - cx) / ax) ** 2 + ((y + 0.5 - cy) / ay) ** 2 <= 1) g[(z * Y + y) * X + x] = c;
    }
  };
  const cyl = (cx, cy, r, z0, z1, c) => (typeof r === "function" ? ell(cx, cy, r, 1, z0, z1, c) : ell(cx, cy, r, r, z0, z1, c));
  const ring = (cx, cy, r0, r1, z0, z1, c) => {
    for (let z = Math.max(0, z0); z <= Math.min(Z - 1, z1); z++)
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++) {
          const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
          if (d >= r0 && d <= r1) g[(z * Y + y) * X + x] = c;
        }
  };
  const cylX = (cy, cz, r, x0, x1, c) => {
    for (let x = Math.max(0, x0); x <= Math.min(X - 1, x1); x++)
      for (let z = 0; z < Z; z++)
        for (let y = 0; y < Y; y++) if ((y + 0.5 - cy) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) g[(z * Y + y) * X + x] = c;
  };
  const cylY = (cx, cz, r, y0, y1, c) => {
    for (let y = Math.max(0, y0); y <= Math.min(Y - 1, y1); y++)
      for (let z = 0; z < Z; z++)
        for (let x = 0; x < X; x++) if ((x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) g[(z * Y + y) * X + x] = c;
  };
  const ball = (cx, cy, cz, rx, ry, rz, c) => {
    for (let z = Math.max(0, Math.floor(cz - rz)); z <= Math.min(Z - 1, Math.ceil(cz + rz)); z++)
      for (let y = 0; y < Y; y++)
        for (let x = 0; x < X; x++)
          if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 + ((z + 0.5 - cz) / rz) ** 2 <= 1)
            g[(z * Y + y) * X + x] = c;
  };
  fn({ X, Y, Z, box, paint, bev, ell, cyl, ring, cylX, cylY, ball, E });
  return vmodel(g, X, Y, Z, 1 / (res || 32), null, !flat && UP && (res || 32) < 64);
}
const stripes = (a, b) => (x, y, z) => (((x + z) >> 1) & 1 ? a : b); // hazard paint
// a crate: recessed boards with grooves, a heavy frame on every edge and a cross brace on each side
// a crate with real relief: a frame of beams on every edge, raised planks with dark gaps between them, diagonal braces
// on two sides, a planked lid, steel corner caps and a stencilled mark
// a crate at fine scale (64 voxels to a metre-ish cell): thin planks with hairline grooves, a slim frame on every edge,
// one diagonal brace, small steel corner caps with bolts, a paper label and worn paint along the edges
function crate(k, x0, y0, z0, n, h, c, d, st) {
  const x1 = x0 + n - 1,
    y1 = y0 + n - 1,
    z1 = z0 + h - 1,
    g = DK[2][c],
    c2 = DK[1][c],
    H = (a, b) => hsh(a + x0 * 7, b + z0 * 3, c * 13 + n);
  k.box(x0 + 1, x1 - 1, y0 + 1, y1 - 1, z0 + 1, z1 - 1, g);
  // planks: alternate tones, a hairline groove between each
  for (let z = z0 + 3, i = 0; z <= z1 - 3; z += 6, i++) {
    const pc = H(i, 1) < 0.35 ? c2 : c,
      zt = Math.min(z + 4, z1 - 3);
    k.box(x0, x1, y0, y1, z, zt, pc);
    k.box(x0 + 1, x1 - 1, y0 + 1, y1 - 1, z, zt, g);
  }
  for (let x = x0 + 3; x <= x1 - 3; x += 7) k.box(x, Math.min(x + 5, x1 - 3), y0 + 2, y1 - 2, z1, z1, H(x, 2) < 0.4 ? c2 : c); // lid boards
  // frame: slim beams on all twelve edges
  const e = (ax, bx, ay, by, az, bz) => k.box(ax, bx, ay, by, az, bz, d);
  for (const y of [y0, y1 - 1]) for (const z of [z0, z1 - 1]) e(x0, x1, y, y + 1, z, z + 1);
  for (const x of [x0, x1 - 1]) for (const z of [z0, z1 - 1]) e(x, x + 1, y0, y1, z, z + 1);
  for (const x of [x0, x1 - 1]) for (const y of [y0, y1 - 1]) e(x, x + 1, y, y + 1, z0, z1);
  // one diagonal brace on the two long faces
  for (let t = 0; t < h - 6; t++) {
    const z = z0 + 3 + t,
      x = x0 + 3 + Math.round((t * (n - 8)) / Math.max(1, h - 7));
    for (const y of [y0 - 0, y1]) k.box(x, x + 1, y, y, z, z, d);
  }
  // steel corner caps with a bolt on each
  for (const x of [x0, x1 - 3])
    for (const y of [y0, y1 - 3])
      for (const z of [z0, z1 - 3]) {
        k.box(x, x + 3, y, y + 3, z, z + 3, 15);
        k.box(x + 1, x + 2, y === y0 ? y : y + 3, y === y0 ? y : y + 3, z + 1, z + 2, 13);
      }
  for (const x of [x0 + 6, x1 - 6]) for (const y of [y0, y1]) for (const z of [z0 + 1, z1 - 1]) k.box(x, x, y, y, z, z, 13);
  // a paper label with two lines of print, and a stencilled code
  const lx = x0 + (n >> 1) - 6,
    lz = z0 + (h >> 1) - 1;
  k.box(lx, lx + 8, y1, y1, lz, lz + 6, 13);
  for (let x = lx + 1; x <= lx + 7; x++) {
    if (H(x, 3) < 0.7) k.box(x, x, y1, y1, lz + 4, lz + 4, 0);
    if (H(x, 4) < 0.55) k.box(x, x, y1, y1, lz + 2, lz + 2, 0);
  }
  for (let i = 0; i < 5; i++) if (H(i, 5) < 0.7) k.box(x0 + 5 + i * 2, x0 + 5 + i * 2, y0, y0, z1 - 8, z1 - 6, st);
  // worn paint: specks of bare wood along the frame edges
  k.paint(x0, x1, y0, y1, z0, z1, (x, y, z) => {
    const edge = (x === x0 || x === x1) + (y === y0 || y === y1) + (z === z0 || z === z1);
    return edge >= 2 && H(x * 3 + y, z) < 0.12 ? DK[0][c] : undefined;
  });
}
// things that stand out from a wall, so no wall is a flat picture: columns, pipe bundles, ducts, wall units, junction boxes
const WALLDRESS = {
  pilaster: model(14, 7, 32, k => {
    k.bev(1, 12, 0, 5, 0, 31, 15, 1);
    k.box(0, 13, 0, 6, 0, 2, 14);
    k.box(0, 13, 0, 6, 28, 31, 14);
    k.box(4, 9, 5, 6, 6, 24, 13);
    k.box(5, 8, 6, 6, 8, 22, 0);
    k.box(6, 7, 6, 6, 9, 21, 27);
  }),
  pipes2: model(14, 7, 32, k => {
    k.cyl(3, 3, 2.2, 0, 31, 13);
    k.cyl(8, 3, 1.6, 0, 31, 15);
    k.cyl(11.5, 3.5, 1.2, 0, 31, 7);
    for (const z of [5, 18, 29]) k.box(0, 13, 0, 1, z, z + 1, 14);
    k.ring(3, 3, 2.4, 3.2, 11, 12, 2);
    k.box(2, 4, 5, 6, 11, 12, 2);
  }),
  duct: model(30, 8, 32, k => {
    k.bev(0, 29, 0, 7, 22, 30, 14, 1);
    for (let x = 3; x < 29; x += 6) k.box(x, x, 0, 7, 22, 30, 15);
    k.box(4, 5, 0, 2, 0, 22, 15);
    k.box(24, 25, 0, 2, 0, 22, 15);
    k.box(12, 17, 7, 7, 25, 27, 0);
  }),
  acunit: model(18, 10, 32, k => {
    k.bev(0, 17, 0, 9, 12, 26, 13, 1);
    k.ring(9, 9, 1.2, 4.8, 15, 23, 15);
    k.cyl(9, 9, 1.2, 15, 23, 14);
    k.box(2, 15, 0, 1, 10, 11, 15);
    k.box(3, 4, 0, 9, 10, 11, 15);
    k.box(13, 14, 0, 9, 10, 11, 15);
    k.box(15, 16, 9, 9, 24, 25, 21);
    k.box(8, 9, 0, 2, 0, 12, 15);
  }),
  jbox: model(12, 6, 32, k => {
    k.box(1, 10, 0, 4, 10, 22, 15);
    k.box(2, 9, 4, 5, 11, 21, 14);
    k.box(3, 4, 5, 5, 18, 19, 20);
    k.box(7, 8, 5, 5, 18, 19, 21);
    k.box(5, 6, 0, 2, 22, 31, 13);
    k.box(5, 6, 0, 2, 0, 10, 13);
  }),
};
// put wall dressing along the walls of a map: on floor cells next to a plain wall, facing into the room, spaced apart
function dressWalls(map, props, W, H, prob, skip) {
  const near = (x, y) => props.some(p => Math.abs(p.x - x) < 1.3 && Math.abs(p.y - y) < 1.3),
    keys = Object.keys(WALLDRESS);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      if (map[y][x] !== "." || (skip && skip(x, y)) || rnd() > prob) continue;
      const sides = [
        [0, -1],
        [0, 1],
        [-1, 0],
        [1, 0],
      ].filter(([dx, dy]) => map[y + dy][x + dx] === "#");
      if (!sides.length) continue;
      let door = false;
      for (let v = -1; v <= 1; v++)
        for (let u = -1; u <= 1; u++) {
          const t = map[y + v] && map[y + v][x + u];
          if (t && "DELHTW".includes(t)) door = true;
        }
      if (door || near(x + 0.5, y + 0.5)) continue;
      const [dx, dy] = sides[(rnd() * sides.length) | 0],
        m = keys[(rnd() * keys.length) | 0],
        M = WALLDRESS[m],
        dep = M.Y / 32;
      props.push({
        m,
        x: x + 0.5 + dx * (0.5 - dep / 2 - 0.02),
        y: y + 0.5 + dy * (0.5 - dep / 2 - 0.02),
        fa: Math.atan2(-dy, -dx),
      });
    }
}
const PROP_M = {
  ...WALLDRESS,
  tram: model(80, 26, 24, k => {
    k.bev(1, 78, 1, 24, 2, 22, 9, 3);
    k.paint(1, 78, 1, 24, 2, 5, 15);
    k.paint(1, 78, 1, 24, 9, 10, 4);
    for (let x = 6; x <= 70; x += 9) k.box(x, x + 6, 24, 24, 12, 19, 26);
    k.box(36, 43, 24, 24, 3, 19, 13);
    k.box(39, 40, 24, 24, 3, 19, 0);
    k.box(30, 50, 10, 16, 23, 23, 15);
    for (const x of [1, 78]) k.box(x, x, 8, 18, 12, 14, 20);
  }),
  crate: model(40, 40, 36, k => crate(k, 0, 0, 0, 40, 36, 3, 1, 0), 64),
  crateM: model(40, 40, 36, k => crate(k, 0, 0, 0, 40, 36, 7, 15, 4), 64),
  stack: model(
    44,
    44,
    72,
    k => {
      crate(k, 0, 0, 0, 44, 36, 3, 1, 0);
      crate(k, 6, 4, 36, 34, 34, 7, 15, 4);
    },
    64,
  ),
  lockers: model(32, 12, 30, k => {
    k.bev(0, 31, 0, 10, 1, 29, 14, 1);
    k.box(1, 30, 1, 9, 0, 0, 0);
    k.box(0, 31, 0, 10, 27, 29, 15);
    k.bev(0, 31, 0, 11, 27, 28, 15, 1);
    for (const [a, b] of [
      [1, 9],
      [11, 20],
      [22, 30],
    ]) {
      k.box(a, b, 10, 10, 2, 25, 13);
      k.box(a + 1, b - 1, 10, 10, 3, 24, 14); // door with a raised frame
      for (let z = 19; z <= 23; z += 2) k.box(a + 2, b - 2, 10, 10, z, z, 0);
      for (let z = 3; z <= 6; z += 2) k.box(a + 2, b - 2, 10, 10, z, z, 0); // vents top and bottom
      k.box(b - 2, b - 1, 11, 11, 11, 15, 13);
      k.box(a + 2, a + 5, 11, 11, 16, 17, 12);
    }
    k.box(13, 15, 11, 11, 9, 11, 2);
    k.box(24, 26, 11, 11, 9, 9, 4);
  }),
  console: model(28, 14, 24, k => {
    k.bev(0, 27, 1, 13, 1, 13, 15, 1);
    k.box(1, 26, 2, 12, 0, 0, 0);
    for (let x = 3; x <= 24; x += 2) k.box(x, x, 13, 13, 3, 9, 0);
    k.box(2, 25, 13, 13, 11, 11, 14);
    k.bev(0, 27, 0, 13, 13, 14, 14, 1);
    k.box(0, 27, 13, 13, 14, 15, 13); // desk with a front lip
    for (let x = 4; x <= 22; x += 2) for (let y = 8; y <= 11; y += 2) k.box(x, x, y, y, 15, 15, (x * 7 + y) % 9 === 0 ? 28 : 13); // keys
    for (let z = 15; z <= 23; z++) {
      const y0 = Math.round((z - 15) * 0.3);
      k.box(1, 26, y0, y0 + 2, z, z, 15);
      if (z >= 16 && z <= 22) k.box(3, 24, y0 + 3, y0 + 3, z, z, z & 1 ? 27 : 26);
    }
    k.box(3, 4, 7, 7, 15, 15, 18);
    k.box(6, 7, 6, 6, 15, 15, 20);
    k.box(9, 10, 6, 6, 15, 15, 21);
  }),
  pipes: model(32, 12, 32, k => {
    const P = [
      [6, 4.4, 14],
      [17, 3.2, 7],
      [26, 4.8, 15],
    ];
    k.box(0, 31, 0, 1, 12, 16, 15);
    k.box(0, 31, 0, 1, 2, 3, 15); // wall brackets
    for (const [x, r, c] of P) {
      k.cyl(x, 6, r, 0, 31, c);
      for (const z of [4, 24]) k.cyl(x, 6, r + 1, z, z + 1, 13);
      k.ring(x, 6, r, r + 0.9, 14, 14, 0);
    }
    k.paint(21, 31, 5, 11, 6, 10, stripes(4, 0));
    for (let a = 0; a < 12; a++) {
      const t = (a / 12) * Math.PI * 2;
      k.box(
        (17 + Math.cos(t) * 3) | 0,
        (17 + Math.cos(t) * 3) | 0,
        11,
        11,
        (19 + Math.sin(t) * 3) | 0,
        (19 + Math.sin(t) * 3) | 0,
        2,
      );
    }
    k.box(17, 17, 10, 11, 19, 19, 15);
  }),
  shelf: model(32, 10, 28, k => {
    for (const x of [0, 31]) k.box(x, x, 0, 9, 0, 27, 15);
    k.box(1, 30, 0, 0, 0, 27, 15);
    for (const z of [0, 9, 18, 27]) {
      k.box(0, 31, 0, 9, z, z, 14);
      k.box(0, 31, 9, 9, z, z + (z ? 1 : 0), 13);
    }
    seed = 11;
    for (const z of [1, 10, 19]) {
      let x = 2;
      while (x < 28) {
        const t = rnd(),
          c = [3, 9, 13, 2, 6, 4, 15, 7][(rnd() * 8) | 0];
        if (t < 0.4) {
          const w = 2 + ((rnd() * 4) | 0),
            h = 2 + ((rnd() * 5) | 0);
          k.bev(x, x + w, 2, 6 + ((rnd() * 2) | 0), z, z + h, c, 1);
          x += w + 2;
        } // boxes
        else if (t < 0.75) {
          const r = 1.3 + rnd(),
            h = 3 + ((rnd() * 4) | 0);
          k.cyl(x + r, 5, r, z, z + h, c);
          k.cyl(x + r, 5, r * 0.6, z + h + 1, z + h + 1, 15);
          x += Math.ceil(r * 2) + 1;
        } // canisters
        else {
          k.cyl(x + 1, 6, 1, z, z + 4, c);
          k.box(x + 1, x + 1, 5, 5, z + 5, z + 6, 12);
          x += 3;
        }
      }
    }
  }), // bottles
  vending: model(18, 12, 28, k => {
    k.bev(0, 17, 0, 10, 1, 27, 2, 2);
    k.box(1, 16, 1, 9, 0, 0, 0);
    k.box(1, 12, 11, 11, 4, 24, 15);
    k.box(2, 11, 11, 11, 5, 23, 8);
    for (const z of [6, 10, 14, 18])
      for (let x = 3; x <= 10; x += 2) {
        k.box(x, x, 11, 11, z, z + 2, [3, 9, 6, 4, 12][(x + z) % 5]);
        k.box(2, 11, 11, 11, z + 3, z + 3, 13);
      }
    k.box(13, 16, 11, 11, 4, 24, 1);
    k.box(14, 15, 11, 11, 18, 19, 28);
    for (let z = 12; z <= 15; z++) for (const x of [14, 15]) k.box(x, x, 11, 11, z, z, z & 1 ? 12 : 14);
    k.box(14, 15, 11, 11, 8, 8, 0);
    k.box(2, 11, 11, 11, 1, 2, 0);
    k.box(1, 16, 11, 11, 25, 26, 27);
  }),
  brazier: model(12, 12, 26, k => {
    for (let a = 0; a < 3; a++) {
      const t = (a / 3) * Math.PI * 2,
        x = (6 + Math.cos(t) * 4) | 0,
        y = (6 + Math.sin(t) * 4) | 0;
      k.box(x, x, y, y, 0, 9, 15);
    }
    k.cyl(6, 6, z => 2 + (z - 8) * 0.45, 8, 16, 14);
    k.ring(6, 6, 4.6, 5.8, 15, 16, 4);
    k.cyl(6, 6, 4, 13, 16, k.E);
    k.cyl(6, 6, 4, 13, 13, 1);
    seed = 8;
    for (let z = 14; z <= 24; z++) {
      const r = Math.max(0.6, 3.4 - (z - 14) * 0.32);
      for (let i = 0; i < 8; i++) {
        const t = rnd() * 6.28,
          d = rnd() * r;
        k.box(
          (6 + Math.cos(t) * d) | 0,
          (6 + Math.cos(t) * d) | 0,
          (6 + Math.sin(t) * d) | 0,
          (6 + Math.sin(t) * d) | 0,
          z,
          z,
          z < 17 ? 18 : z < 20 ? 19 : z < 23 ? 20 : 28,
        );
      }
    }
  }),
  seat: model(16, 16, 22, k => {
    k.cyl(8, 8, 6, 0, 1, 14);
    k.cyl(8, 8, 2.4, 2, 7, 15);
    k.ring(8, 8, 2.4, 3.2, 4, 4, 13);
    k.bev(2, 13, 2, 15, 7, 10, 8, 2);
    k.paint(2, 13, 2, 15, 10, 10, 9);
    k.bev(2, 13, 0, 3, 10, 21, 8, 2);
    for (const z of [13, 17]) k.paint(3, 12, 3, 3, z, z, 9);
    k.bev(4, 11, 0, 2, 21, 21, 15, 1);
    for (const x of [0, 14]) k.bev(x, x + 1, 3, 13, 9, 12, 14, 1);
    k.cyl(1, 12, 0.8, 13, 15, 15);
    k.box(1, 1, 12, 12, 16, 16, 18);
    k.cyl(15, 12, 0.8, 13, 15, 15);
    k.box(15, 15, 12, 12, 16, 16, 22);
  }),
  bunk: model(44, 20, 18, k => {
    k.bev(0, 43, 0, 18, 0, 7, 15, 1);
    for (const [a, b] of [
      [2, 20],
      [23, 41],
    ]) {
      k.box(a, b, 19, 19, 1, 6, 14);
      k.box(a + 7, b - 7, 19, 19, 4, 4, 13);
    } // drawers
    k.bev(1, 42, 1, 18, 8, 11, 13, 2);
    k.paint(1, 42, 1, 18, 8, 8, 14); // mattress
    k.bev(16, 42, 1, 18, 10, 13, 9, 2);
    k.paint(16, 42, 1, 18, 13, 13, 10);
    k.box(16, 18, 1, 18, 12, 14, 10);
    k.paint(30, 31, 1, 18, 10, 14, 8); // blanket
    k.ball(8, 10, 13, 5.5, 7.5, 2.6, 12);
    k.box(0, 1, 0, 18, 8, 16, 15);
    k.box(0, 1, 0, 18, 16, 16, 14);
  }),
  spool: model(18, 18, 12, k => {
    for (const z of [0, 11]) k.cyl(9, 9, 9, z, z, 14);
    k.cyl(9, 9, 7.4, 1, 10, 3);
    for (let z = 1; z <= 10; z += 2) k.ring(9, 9, 6.6, 7.4, z, z, DK[1][3]);
    for (let a = 0; a < 5; a++) {
      const t = (a / 5) * Math.PI * 2;
      k.cyl(9 + Math.cos(t) * 5.6, 9 + Math.sin(t) * 5.6, 1.3, 0, 11, k.E);
      k.cyl(9 + Math.cos(t) * 5.6, 9 + Math.sin(t) * 5.6, 1.3, 1, 10, 3);
    }
    k.cyl(9, 9, 2.4, 0, 11, 13);
    k.cyl(9, 9, 1.2, 0, 11, 1);
  }),
  table: model(52, 26, 32, k => {
    k.ell(26, 13, 10, 5, 0, 1, 15);
    k.ell(26, 13, 5, 3, 2, 10, 14);
    for (let z = 3; z <= 9; z += 3) k.ell(26, 13, 5.4, 3.4, z, z, 15);
    k.ell(26, 13, 26, 13, 11, 12, 14);
    k.ell(26, 13, 25.5, 12.5, 13, 13, 13);
    k.ell(26, 13, 23, 11, 13, 13, 9);
    k.ell(26, 13, 6, 3.2, 13, 14, 15);
    k.ell(26, 13, 4.5, 2.4, 14, 14, 27);
    seed = 3;
    for (let i = 0; i < 40; i++) {
      const t = (i / 40) * 6.28,
        r = 4 + rnd() * 12;
      const x = (26 + Math.cos(t) * r) | 0,
        y = (13 + Math.sin(t) * r * 0.45) | 0,
        z = (18 + rnd() * 12) | 0;
      k.box(x, x, y, y, z, z, rnd() < 0.3 ? 20 : 27);
    }
  }),
  lectern: model(14, 8, 22, k => {
    k.bev(2, 11, 0, 7, 0, 1, 15, 1);
    k.bev(5, 8, 2, 5, 2, 16, 14, 1);
    for (let z = 4; z <= 14; z += 3) k.paint(5, 8, 2, 5, z, z, 15);
    for (let z = 16; z <= 21; z++) k.box(0, 13, 0, Math.max(1, (7 - (z - 16) * 1.3) | 0), z, z, 15);
    k.box(0, 13, 7, 7, 16, 16, 4);
    k.box(4, 9, 2, 4, 20, 20, 27);
  }),
  tanks: model(40, 20, 40, k => {
    for (const cx of [10, 30]) {
      k.cyl(cx, 10, 8, 0, 3, 15);
      k.cyl(cx, 10, 9, 4, 31, 2);
      k.ball(cx, 10, 31, 9, 9, 6.5, 2);
      for (const z of [8, 26]) k.cyl(cx, 10, 9.6, z, z + 1, 14);
      k.cyl(cx, 10, 2, 36, 38, 15);
      k.ring(cx, 10, 1.6, 3.2, 39, 39, 13);
      k.box(cx - 3, cx + 3, 18, 19, 15, 22, 4);
      for (let z = 16; z <= 21; z += 2) k.box(cx - 2, cx + 2, 19, 19, z, z, 0);
    }
    k.cylX(10, 20, 1.8, 18, 22, 15);
    k.cylY(20, 24, 2.2, 10, 15, 13);
    k.box(20, 20, 16, 16, 24, 25, 2);
  }),
  cart: model(24, 14, 22, k => {
    for (const x of [2, 21])
      for (const y of [1, 12]) {
        k.box(x - 1, x, y - 1, y, 2, 9, 15);
        k.cylY(x, 1.6, 1.6, y - 1, y, 0);
      }
    k.box(1, 22, 1, 12, 3, 3, 15);
    k.bev(0, 23, 0, 13, 8, 10, 14, 1);
    for (const [a, b, c, d] of [
      [0, 23, 0, 0],
      [0, 23, 13, 13],
      [0, 0, 0, 13],
      [23, 23, 0, 13],
    ])
      k.box(a, b, c, d, 11, 11, 13);
    k.box(0, 1, 1, 2, 11, 20, 15);
    k.box(0, 1, 11, 12, 11, 20, 15);
    k.box(0, 1, 1, 12, 19, 20, 15);
    k.bev(3, 10, 2, 8, 11, 14, 3, 1);
    k.box(5, 8, 5, 5, 15, 16, 1);
    k.cyl(16, 7, 2.5, 11, 17, 4);
    k.cyl(16, 7, 1.2, 18, 18, 15);
    k.box(13, 20, 10, 11, 11, 11, 13);
  }),
  bench: model(48, 12, 14, k => {
    for (const x of [3, 43]) {
      k.box(x, x + 2, 1, 10, 1, 7, 15);
      k.box(x - 1, x + 3, 0, 11, 0, 0, 15);
    }
    for (let y = 0; y < 12; y += 3) k.bev(0, 47, y, y + 1, 8, 9, 14, 1);
    for (const x of [2, 45]) for (let y = 0; y < 12; y += 3) k.box(x, x, y, y, 9, 9, 13);
    k.box(0, 47, 0, 1, 10, 12, 15);
  }),
  counter: model(28, 12, 22, k => {
    k.bev(0, 27, 0, 9, 1, 15, 14, 1);
    k.box(1, 26, 1, 9, 0, 0, 0);
    for (const [a, b] of [
      [1, 13],
      [14, 26],
    ]) {
      k.box(a, b, 10, 10, 2, 14, 7);
      k.box(a + 1, b - 1, 10, 10, 3, 13, 6);
      k.box(a === 1 ? b - 2 : a + 1, a === 1 ? b - 2 : a + 1, 11, 11, 9, 12, 13);
    }
    k.box(0, 27, 0, 11, 16, 17, 13);
    k.box(0, 27, 11, 11, 15, 15, 13);
    k.box(3, 9, 3, 8, 17, 17, 0);
    k.box(6, 6, 1, 2, 18, 21, 12);
    k.box(6, 6, 2, 4, 21, 21, 12);
    k.cyl(16, 6, 2.2, 18, 21, 15);
    k.cyl(16, 6, 1.2, 22, 22, 14);
    k.box(18, 19, 6, 6, 19, 20, 15);
    k.box(13, 13, 5, 6, 20, 20, 15);
    k.ring(23, 6, 1.6, 2.6, 17, 17, 18);
    k.cyl(12, 9, 1, 18, 19, 12);
    k.cyl(25, 2, 1, 18, 19, 9);
  }),
  planter: model(20, 20, 30, k => {
    k.cyl(10, 10, z => 6 + z * 0.2, 0, 10, 15);
    k.ring(10, 10, 7.4, 8.6, 10, 11, 14);
    k.cyl(10, 10, 7.4, 11, 11, 0);
    k.cyl(10, 10, 0.9, 11, 24, 6);
    seed = 5;
    for (let i = 0; i < 9; i++) {
      const t = (i / 9) * 6.28 + rnd(),
        h = 13 + i * 1.3,
        r = 2 + rnd() * 3.5;
      k.ball(10 + Math.cos(t) * r, 10 + Math.sin(t) * r, h, 2.6, 2.6, 1.2, i & 1 ? 6 : 5);
    }
    k.ball(10, 10, 26, 2.4, 2.4, 2.6, 5);
  }),
  barrel: model(14, 14, 22, k => {
    k.cyl(7, 7, z => 6 + Math.sin((z / 21) * Math.PI) * 0.9, 0, 21, 3);
    for (const z of [4, 16]) k.cyl(7, 7, z => 6.4 + Math.sin((z / 21) * Math.PI) * 0.9, z, z + 1, 15);
    k.cyl(7, 7, 5.2, 21, 21, 14);
    k.cyl(10, 7, 1, 21, 21, 13);
    k.paint(4, 9, 9, 13, 8, 13, stripes(4, 0));
  }),
  medpod: model(20, 20, 34, k => {
    k.cyl(10, 10, 9.6, 0, 3, 15);
    k.cyl(10, 10, 9.8, 4, 4, 14);
    k.cyl(10, 10, 8, 5, 26, 10);
    k.ring(10, 10, 7, 8.2, 15, 15, 13);
    for (const [x, y] of [
      [4.4, 4.4],
      [15.6, 4.4],
      [4.4, 15.6],
      [15.6, 15.6],
    ])
      k.cyl(x, y, 0.8, 6, 25, 27); // lit strips
    for (const [x, y] of [
      [1, 10],
      [19, 10],
      [10, 1],
      [10, 19],
    ])
      k.cyl(x, y, 1, 4, 27, 14); // struts
    k.cyl(10, 10, 9.6, 27, 29, 15);
    k.ball(10, 10, 30, 7, 7, 4, 14);
    k.cyl(10, 10, 2, 33, 33, 22);
    for (const v of [0, 19]) {
      k.paint(9, 10, v, v, 0, 3, 18);
      k.paint(8, 11, v, v, 1, 2, 18);
      k.paint(v, v, 9, 10, 0, 3, 18);
      k.paint(v, v, 8, 11, 1, 2, 18);
    }
  }), // red crosses on the base
  gvat: model(20, 20, 40, k => {
    k.cyl(10, 10, 9.5, 0, 3, 15);
    k.ring(10, 10, 8, 9.5, 4, 5, 14);
    k.cyl(10, 10, 7.5, 4, 31, 23);
    k.paint(0, 19, 0, 19, 13, 28, (x, y, z) =>
      Math.min(Math.abs(x + 0.5 - 10), Math.abs(y + 0.5 - 10)) ** 2 / 8 + (z - 19) ** 2 / 36 < 1
        ? (x + y + z) % 5
          ? (z === 19 || z === 20) && Math.min(Math.abs(x + 0.5 - 10), Math.abs(y + 0.5 - 10)) < 1.2
            ? 2
            : 14
          : 3
        : 23,
    );
    for (const z of [11, 27]) k.ring(10, 10, 7, 7.8, z, z, 7); // an old module floating in the imprint tank
    k.cyl(10, 10, 9, 32, 35, 15);
    k.ring(10, 10, 8, 9, 36, 36, 14);
    for (const [x, y] of [
      [4, 10],
      [16, 10],
    ])
      k.cyl(x, y, 1, 36, 39, 14);
    k.cyl(10, 10, 1.5, 36, 38, 21);
  }),
  generator: model(36, 20, 26, k => {
    k.box(0, 35, 0, 19, 0, 1, 15);
    k.paint(0, 35, 18, 19, 0, 1, stripes(4, 0));
    k.bev(1, 34, 1, 17, 2, 21, 14, 2);
    for (let x = 3; x <= 32; x += 3) if (x < 12 || x > 23) k.box(x, x, 18, 18, 5, 17, 15);
    k.box(12, 23, 18, 18, 6, 16, 15);
    k.box(13, 22, 18, 18, 7, 15, 0);
    for (let z = 8; z <= 14; z += 2) k.box(14, 21, 18, 18, z, z, z % 4 ? 21 : 22);
    k.cyl(7, 9, 3, 22, 25, 15);
    k.cyl(7, 9, 2, 26, 26, 13);
    k.cyl(28, 9, 2.6, 22, 24, 4);
    k.cyl(28, 9, 1.4, 25, 25, 15);
    k.cylX(4, 23, 1.1, 7, 28, 0);
    for (const [x, y] of [
      [3, 3],
      [32, 3],
      [3, 15],
      [32, 15],
    ])
      k.box(x, x, y, y, 22, 22, 13);
    k.box(30, 32, 18, 18, 18, 19, 18);
  }),
};
let PROPS = [
  { m: "table", x: 22.6, y: 4.4, fa: Math.PI / 2 },
  { m: "lectern", x: 22.5, y: 2.3, fa: Math.PI / 2 },
  { m: "tanks", x: 1.75, y: 1.35, fa: Math.PI / 2 },
  { m: "cart", x: 5.8, y: 4.3, fa: Math.PI / 2 },
  { m: "bench", x: 14.2, y: 2.5, fa: Math.PI / 2 },
  { m: "counter", x: 14.9, y: 4.4, fa: 0 },
  { m: "planter", x: 8.5, y: 4.55, fa: 0 },
  { m: "planter", x: 16.4, y: 2.45, fa: 0 },
  { m: "barrel", x: 1.5, y: 7, fa: 0 },
  { m: "barrel", x: 2.3, y: 6.75, fa: 0.5 },
  { m: "barrel", x: 15.4, y: 14.5, fa: 0 },
  { m: "barrel", x: 11.6, y: 6.6, fa: 1 },
  { m: "barrel", x: 1.6, y: 12.9, fa: 0 },
  { m: "generator", x: 7.4, y: 14.45, fa: Math.PI / 2 },
  // set dressing: lockers, pipes, crates, shelving and consoles against the walls, a few crates out in the open for cover
  { m: "lockers", x: 2.0, y: 4.79, fa: -Math.PI / 2 },
  { m: "stack", x: 4.3, y: 1.36, fa: Math.PI / 2 },
  { m: "pipes", x: 6.81, y: 4.5, fa: Math.PI },
  { m: "vending", x: 13.65, y: 4.79, fa: -Math.PI / 2 },
  { m: "brazier", x: 18.45, y: 1.45, fa: 0 },
  { m: "brazier", x: 26.55, y: 1.45, fa: 0 },
  { m: "brazier", x: 18.45, y: 7.55, fa: 0 },
  { m: "brazier", x: 26.55, y: 7.55, fa: 0 },
  { m: "console", x: 20.5, y: 7.77, fa: -Math.PI / 2 },
  { m: "console", x: 24.5, y: 7.77, fa: -Math.PI / 2 },
  { m: "pipes", x: 6.0, y: 6.2, fa: Math.PI / 2 },
  { m: "lockers", x: 9.2, y: 6.2, fa: Math.PI / 2 },
  { m: "pipes", x: 14.5, y: 6.2, fa: Math.PI / 2 },
  { m: "shelf", x: 1.17, y: 9.6, fa: 0 },
  { m: "stack", x: 16.66, y: 11.8, fa: Math.PI },
  { m: "console", x: 5.6, y: 15.78, fa: -Math.PI / 2 },
  { m: "shelf", x: 13.0, y: 15.84, fa: -Math.PI / 2 },
  // your skiff
  { m: "generator", x: 2.0, y: 19.35, fa: Math.PI / 2 },
  { m: "pipes", x: 2.0, y: 22.8, fa: -Math.PI / 2 },
  { m: "bunk", x: 6.3, y: 19.32, fa: Math.PI / 2 },
  { m: "lockers", x: 6.0, y: 22.8, fa: -Math.PI / 2 },
  { m: "medpod", x: 8.6, y: 19.32, fa: Math.PI / 2 },
  { m: "counter", x: 10.6, y: 19.2, fa: Math.PI / 2 },
  { m: "shelf", x: 10.8, y: 22.85, fa: -Math.PI / 2 },
  { m: "seat", x: SEAT.x, y: SEAT.y, fa: 0 },
  { m: "console", x: 15.72, y: 20.95, fa: Math.PI },
  { m: "console", x: 14.0, y: 19.23, fa: Math.PI / 2 },
  { m: "console", x: 14.0, y: 22.77, fa: -Math.PI / 2 },
  { m: "crate", x: 7.0, y: 11.3, fa: 0 },
  { m: "tram", x: 22.5, y: 11.58, fa: -Math.PI / 2 },
  { m: "bench", x: 19.2, y: 9.3, fa: Math.PI / 2 },
  { m: "bench", x: 25.8, y: 9.3, fa: Math.PI / 2 },
  { m: "crateM", x: 11.6, y: 9.4, fa: 0 },
  { m: "spool", x: 12.4, y: 14.6, fa: 0 },
  { m: "crateM", x: 16.66, y: 9.0, fa: Math.PI },
];
const ITEM_M = {
  pad: model(10, 7, 3, k => {
    k.bev(0, 9, 0, 6, 0, 1, 15, 1);
    k.box(1, 8, 1, 5, 2, 2, 0);
    k.box(2, 7, 2, 4, 2, 2, 27);
    k.box(8, 8, 5, 5, 2, 2, 20);
  }),
};
for (const p of PROPS) fitProp(p);
// two-handed grip: right hand on the grip, left hand cupping it, both forearms reaching back to the bottom corners
const gunModel = (lk = { skin: 4, suit: 9, acc: 4 }, supp) => {
  const m = prop(30, 48, 16, set0 => {
    const set = (a, b, ...r) => set0(a + 2, b + 2, ...r); // 2 voxels of margin each side for thick arms

    const sk = lk.skin,
      sl = lk.suit;
    for (let y = 0; y <= 19; y++) {
      const t = y / 19; // forearms, wrist (t=1) to elbow (t=0)
      const rx = Math.round(21 - t * 8.5),
        lx = Math.round(3 + t * 6.5),
        z = Math.round(t * 3);
      const c = y >= 15 ? lk.acc : sl; // cuffs at the wrists
      const th = Math.round(4 - t * 1.5);
      set(rx - th, rx + th, y, y, Math.max(0, z - th), z + th, c);
      set(lx - th, lx + th, y, y, Math.max(0, z - th), z + th - 1, c);
    } // thick at the elbow, tapering to the wrist
    set(11, 14, 20, 24, 0, 8, 15); // grip
    set(11, 14, 21, 35, 7, 9, 15); // frame
    set(11, 14, 20, 37, 10, 13, 14);
    set(11, 14, 20, 37, 13, 13, 13); // slide, lit top edge
    set(11, 11, 22, 35, 11, 11, 27);
    set(14, 14, 22, 35, 11, 11, 27); // glowing strips down both sides
    set(11, 11, 20, 21, 14, 15, 0);
    set(14, 14, 20, 21, 14, 15, 0);
    set(12, 13, 36, 36, 14, 15, 0); // sights: a notch at the back, a post at the front
    set(11, 11, 20, 20, 15, 15, 21);
    set(14, 14, 20, 20, 15, 15, 21);
    set(12, 13, 35, 35, 15, 15, 20); // glowing dots: green at the back, yellow up front
    set(12, 13, 37, 37, 11, 12, 0); // muzzle
    set(14, 14, 25, 28, 12, 12, 0); // ejection port
    set(12, 13, 25, 29, 5, 5, 0);
    set(12, 13, 29, 29, 5, 6, 0); // trigger guard
    set(10, 15, 19, 25, 1, 7, sk);
    set(10, 10, 23, 27, 9, 9, sk);
    set(15, 15, 24, 26, 7, 8, sk); // right hand, thumb, finger
    set(7, 11, 18, 25, 0, 4, sk);
    set(10, 15, 26, 26, 1, 5, sk); // left hand cupping, fingers over the front
    if (supp) {
      set(11, 14, 38, 45, 10, 13, 15);
      for (const y of [39, 42, 45]) set(11, 14, y, y, 10, 13, 14);
      set(12, 13, 45, 45, 11, 12, 0);
    } // the suppressor: a dark can with ribbed bands
  });
  m.s = 1 / 175;
  return m;
};
let GUNM = gunModel();
function propAt(x, y, r) {
  for (const p of PROPS) if (!p.gone && Math.abs(x - p.x) < p.hx + r && Math.abs(y - p.y) < p.hy + r) return true;
  return false;
}
// lamps: x, y, radius, strength; fl = flickers
let LAMPS = [
  { x: 2.5, y: 21, r: 3, i: 0.75, fl: 1 },
  { x: 6.5, y: 20.9, r: 3.2, i: 0.9 },
  { x: 10, y: 20.9, r: 3.2, i: 0.85 },
  { x: 14.6, y: 20.9, r: 2.6, i: 0.55 },
  { x: 3.5, y: 2.5, r: 5, i: 1.1 },
  { x: 9.5, y: 3, r: 4.2, i: 0.9 },
  { x: 14, y: 3.2, r: 4.2, i: 0.9 },
  { x: 20, y: 2.5, r: 5, i: 1 },
  { x: 25, y: 2.5, r: 5, i: 1 },
  { x: 22.5, y: 5.6, r: 4.6, i: 0.9 },
  { x: 20, y: 10, r: 4, i: 0.9 },
  { x: 25, y: 10, r: 4, i: 0.9 },
  { x: 3, y: 8.5, r: 3.8, i: 0.85, fl: 1 },
  { x: 10.5, y: 9.5, r: 4, i: 0.8 },
  { x: 5.5, y: 13.5, r: 4, i: 0.9, fl: 1 },
  { x: 13.5, y: 13.5, r: 3.6, i: 0.7 },
  { x: 14.5, y: 7.5, r: 3, i: 0.5 },
];
for (const l of LAMPS) CCL[(l.y | 0) * MW + (l.x | 0)] = CEIL_LAMP;
const LR = 6;
let LMW, LMH, LMS, LMF, LM;
// bake the light map: ambient occlusion and grime per cell, then each lamp over the cells it can reach
function bakeLight() {
  LMW = MW * LR;
  LMH = MH * LR;
  LMS = new Float32Array(LMW * LMH);
  LMF = new Float32Array(LMW * LMH);
  LM = new Float32Array(LMW * LMH);
  const sol = (x, y) => {
    if (x < 0 || y < 0 || x >= MW || y >= MH) return true;
    const t = MAP[y][x];
    return t !== "." && t !== "D";
  };
  const clear = (ax, ay, bx, by) => {
    const d = Math.hypot(bx - ax, by - ay),
      n = Math.ceil(d / 0.08);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (sol(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t))) return false;
    }
    return true;
  };
  const A = d => Math.max(0, 1 - d / 0.42);
  for (let j = 0; j < LMH; j++)
    for (let i = 0; i < LMW; i++) {
      const x = (i + 0.5) / LR,
        y = (j + 0.5) / LR,
        cx = x | 0,
        cy = y | 0,
        k = j * LMW + i;
      if (sol(cx, cy)) continue;
      // corners and wall bases get darker (ambient occlusion)
      const fx = x - cx,
        fy = y - cy;
      let ao = 0;
      if (sol(cx - 1, cy)) ao += A(fx);
      if (sol(cx + 1, cy)) ao += A(1 - fx);
      if (sol(cx, cy - 1)) ao += A(fy);
      if (sol(cx, cy + 1)) ao += A(1 - fy);
      if (sol(cx - 1, cy - 1)) ao += A(Math.hypot(fx, fy)) * 0.5;
      if (sol(cx + 1, cy - 1)) ao += A(Math.hypot(1 - fx, fy)) * 0.5;
      if (sol(cx - 1, cy + 1)) ao += A(Math.hypot(fx, 1 - fy)) * 0.5;
      if (sol(cx + 1, cy + 1)) ao += A(Math.hypot(1 - fx, 1 - fy)) * 0.5;
      LMS[k] = -ao * 0.32 + (vnz(x * 1.6, y * 1.6, 5) - 0.5) * 0.22;
    } // world-space grime, so no two floor plates match
  const box = (x0, y0, x1, y1, f) => {
    for (let j = Math.max(0, Math.floor(y0 * LR)); j < Math.min(LMH, Math.ceil(y1 * LR)); j++)
      for (let i = Math.max(0, Math.floor(x0 * LR)); i < Math.min(LMW, Math.ceil(x1 * LR)); i++) {
        const x = (i + 0.5) / LR,
          y = (j + 0.5) / LR;
        if (!sol(x | 0, y | 0)) f(j * LMW + i, x, y);
      }
  };
  for (const p of PROPS)
    box(p.x - p.hx - 0.1, p.y - p.hy - 0.1, p.x + p.hx + 0.1, p.y + p.hy + 0.1, k => {
      LMS[k] -= 0.45;
    });
  for (const l of LAMPS)
    box(l.x - l.r, l.y - l.r, l.x + l.r, l.y + l.r, (k, x, y) => {
      const d = Math.hypot(x - l.x, y - l.y);
      if (d >= l.r || !clear(l.x, l.y, x, y)) return;
      (l.fl ? LMF : LMS)[k] += l.i * 1.15 * (1 - d / l.r) ** 1.6;
    });
  LM[0] = -9;
}
bakeLight();
let flick = 1;
function updLight() {
  if (!LM) return;
  const f = Math.sin(TIME * 13) + Math.sin(TIME * 7.7) + Math.sin(TIME * 2.1) > 1.9 ? 0.25 : 1;
  if (f === flick && LM[0] !== -9) return;
  flick = f;
  for (let i = 0; i < LM.length; i++) LM[i] = LMS[i] + LMF[i] * f;
  LM[0] = LM[0] === -9 ? 0 : LM[0];
}
function lmAt(x, y) {
  const i = (x * LR) | 0,
    j = (y * LR) | 0;
  return i < 0 || j < 0 || i >= LMW || j >= LMH ? 0 : LM[j * LMW + i];
}
// how dark something is: distance fog minus the light falling on it
const AMB = 0.48; // base darkness of an unlit surface: lower is brighter
function lightAt(x, y, dist) {
  return AMB + dist * ((CUR && CUR.fog) || 0.1) - lmAt(x, y) * 1.5 + DARK;
}
let DUST = [];
function makeDust(n) {
  DUST = [];
  for (let i = 0; i < n; i++) {
    const l = LAMPS[i % LAMPS.length];
    DUST.push({ x: l.x + (rnd() - 0.5) * 2, y: l.y + (rnd() - 0.5) * 2, z: 0.15 + rnd() * 0.8, ph: rnd() * 6, l });
  }
}
seed = 77;
makeDust(70);
const onSkiff = () => !!P && !!CUR && CUR.id === "skiff";
function region(x, y) {
  if (y >= 18) return "Your skiff";
  if (y <= 4 && x <= 7) return "Hangar bay";
  if (y <= 4 && x <= 17) return "Observation walk";
  if (x >= 17 && y <= 7) return "Council chamber";
  if (x >= 17 && y <= 12) return "Tram platform";
  return "South maintenance";
}

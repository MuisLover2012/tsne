// ===== station map (raycaster) =====
// ===== surfaces: 32px textures with a baked shading layer (soft gradients, grime, rounded pipes) =====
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
  const f = side * 2 + (st > 0 ? 1 : 0),
    k = (my * MW + mx) * 4 + f;
  let t = WCACHE[k];
  if (t) return t;
  const vx = side === 0 ? mx - st : mx,
    vy = side === 0 ? my : my - st;
  const pool = CUR.pools[CUR.fcat[clamp(vy, 0, MH - 1) * MW + clamp(vx, 0, MW - 1)]] || CUR.pools.base;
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
// the guns you can hold, at fine scale (1/300 of a cell to a voxel): a 60 x 128 x 40 box, x across (centre 30), y forward
// (the grip at 48-58, the box's front at 127), z up; the line you aim along sits at z 27. Modern, clean shapes: slides
// with cut serrations, rails, open optics, slotted handguards, polymer furniture, with a glowing accent per gun.
// Colours: 0 black, 15 dark polymer, 14 gunmetal, 13 lit edges, 8 deep blue panels; 16+ glow (21 green, 27 cyan,
// 19 orange, 18 red). lh: where the left hand holds (the y of its palm). Each part list gets the kit below.
// the kit: B a box; R a round bar along y (cx, cz, r); notch cuts a row of dark slots
const gunKit = set => {
  const B = set,
    R = (cx, cz, r, y0, y1, c) => {
      for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++)
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++)
          if ((x + 0.5 - cx) ** 2 + (z + 0.5 - cz) ** 2 <= r * r) set(x, x, y0, y1, z, z, c);
    },
    notch = (x0, x1, y0, y1, z0, z1, step, c = 0) => {
      for (let y = y0; y <= y1; y += step) set(x0, x1, y, y, z0, z1, c);
    };
  return { B, R, notch };
};
// an open sight on top (a red dot or holographic): two posts and a hood, so you look through it, a glowing dot inside
const openSight = (B, y0, y1, glow) => {
  B(25, 35, y0, y1, 26, 26, 15); // its base
  B(25, 25, y0, y1, 26, 32, 15);
  B(35, 35, y0, y1, 26, 32, 15);
  B(25, 35, y0, y1, 33, 33, 14); // the hood
  B(26, 34, y1, y1, 33, 33, 13);
  B(30, 30, y1, y1, 27, 27, glow); // the dot, at the far end
};
// the stock: a polymer body from the grip back toward your shoulder, a rubber pad at the end
const stock = (B, notch, y0, y1) => {
  B(26, 34, y0, y1, 13, 24, 15);
  B(27, 33, y0 + 3, y1 - 6, 15, 21, 0); // a cut-out to lighten it
  B(25, 35, y0, y0 + 3, 10, 25, 0); // the pad
  notch(25, 35, y0, y0 + 3, 11, 24, 2, 15);
};
// a raked pistol grip below the receiver, with grip texture
const grip = (B, y, top = 13) => {
  for (let z = 0; z <= top; z++) {
    const k = Math.round((top - z) * 0.35);
    B(26, 34, y - k, y + 9 - k, z, z, z % 3 ? 15 : 0);
  }
};
const GUNS = {
  // the sidearm: a long slide with cut serrations, a frame with an accessory rail, a red-dot optic and a cyan line
  pistol: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(25, 35, 48, 94, 17, 25, 14); // the slide
    B(26, 34, 48, 94, 25, 25, 13);
    notch(25, 35, 50, 60, 19, 24, 2); // serrations, back
    notch(25, 35, 84, 90, 19, 24, 2); // and front
    B(25, 35, 52, 92, 13, 16, 15); // the frame
    notch(26, 34, 78, 90, 12, 12, 3, 14); // the rail under the front
    B(25, 25, 54, 90, 16, 16, 27);
    B(35, 35, 54, 90, 16, 16, 27); // a glowing line down both sides
    grip(B, 48);
    B(28, 32, 60, 72, 8, 9, 15);
    B(28, 32, 72, 72, 8, 12, 15); // trigger guard
    B(29, 31, 64, 65, 9, 12, 13); // trigger
    R(30, 21, 2, 94, 95, 0); // the muzzle
    openSight(B, 62, 72, 18);
    B(29, 31, 92, 93, 26, 27, 13); // front post
    k.supp = y => R(30, 21, 4.5, y, y + 26, 15); // a suppressor can on the muzzle
    k.at = { muz: 95, bore: 21, top: 26, under: 80, uz: 12, mag: 52, side: 70 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
    k.tape = [[44, 50]];
  },
  // a hand cannon: a long slide with a ported compensator, a heavy frame and orange accents (the gunslinger's)
  cannon: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 46, 104, 16, 25, 14);
    B(25, 35, 46, 104, 25, 25, 13);
    notch(24, 36, 48, 60, 18, 24, 2);
    B(24, 36, 104, 114, 17, 25, 15); // the compensator
    notch(27, 33, 105, 113, 25, 25, 3, 19); // ports glowing on top
    B(24, 36, 50, 100, 12, 15, 15);
    B(24, 24, 52, 100, 15, 15, 19);
    B(36, 36, 52, 100, 15, 15, 19);
    grip(B, 47);
    B(28, 32, 58, 72, 7, 8, 15);
    B(28, 32, 72, 72, 7, 11, 15);
    R(30, 21, 2.5, 114, 115, 0);
    openSight(B, 60, 70, 19);
    B(29, 31, 110, 111, 26, 27, 13);
    k.at = { muz: 115, bore: 21, top: 26, under: 92, uz: 11, mag: 52, side: 76 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
  },
  // a compact gun: a short receiver, a straight magazine, a vertical foregrip, a stub stock (run and gun)
  smg: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 44, 100, 14, 25, 14);
    B(25, 35, 44, 100, 25, 25, 13);
    notch(24, 36, 80, 98, 17, 22, 3); // vents
    B(24, 36, 46, 70, 14, 15, 8); // a blue panel
    B(27, 33, 26, 44, 18, 22, 15); // the stub stock
    B(26, 34, 24, 27, 14, 24, 0);
    grip(B, 50);
    B(27, 33, 68, 76, 1, 13, 15); // the magazine
    notch(27, 33, 68, 76, 2, 12, 2, 14);
    B(27, 33, 86, 91, 3, 13, 15); // foregrip
    notch(26, 34, 50, 98, 26, 26, 3, 15); // top rail
    openSight(B, 56, 66, 27);
    R(30, 20, 3, 100, 110, 15); // muzzle device, ported
    notch(27, 33, 102, 108, 22, 23, 3);
    B(24, 24, 74, 98, 23, 23, 27);
    B(36, 36, 74, 98, 23, 23, 27);
    k.at = { muz: 110, bore: 20, top: 27, under: 94, uz: 13, mag: 72, side: 70 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 88;
    k.tape = [[86, 91]];
  },
  // an assault rifle: a stock, a receiver with a full top rail, a curved magazine, a slotted handguard, a brake
  rifle: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 4, 42);
    B(24, 36, 40, 86, 13, 25, 14);
    B(25, 35, 40, 86, 25, 25, 13);
    B(36, 36, 46, 62, 18, 22, 0); // ejection port
    grip(B, 48);
    for (let z = 0; z <= 13; z++) B(27, 33, 66 + ((13 - z) >> 1), 74 + ((13 - z) >> 1), z, z, z % 4 ? 15 : 14); // curved magazine
    B(25, 35, 86, 118, 14, 24, 15); // handguard
    for (let y = 89; y < 116; y += 6) B(25, 35, y, y + 2, 17, 20, 0); // its slots
    notch(26, 34, 40, 118, 26, 26, 3, 15);
    R(30, 20, 2, 118, 122, 14);
    R(30, 20, 3, 122, 127, 15); // muzzle brake
    notch(28, 32, 123, 126, 22, 23, 2);
    openSight(B, 56, 66, 21);
    B(29, 31, 114, 115, 27, 30, 14);
    B(24, 24, 88, 116, 22, 22, 21);
    B(36, 36, 88, 116, 22, 22, 21);
    k.at = { muz: 127, bore: 20, top: 27, under: 108, uz: 13, mag: 70, side: 72 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 98;
    k.tape = [
      [100, 106],
      [66, 70],
    ];
  },
  // a long rifle on a chassis: a skeleton stock, a box magazine, a bolt with a ball knob, a slotted forend, a big
  // scope on a raised mount, and a long suppressor (the marksman's)
  sniper: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(27, 33, 4, 40, 22, 25, 15); // skeleton stock: top bar, bottom bar, pad
    B(27, 33, 4, 34, 12, 14, 15);
    B(27, 33, 18, 22, 14, 22, 15);
    B(26, 34, 2, 5, 10, 26, 0);
    B(25, 35, 40, 78, 13, 24, 14); // the action
    B(36, 38, 50, 52, 19, 20, 13);
    R(41, 19.5, 2, 49, 53, 15); // bolt handle and knob
    grip(B, 46);
    B(27, 33, 62, 72, 3, 13, 15); // box magazine
    B(25, 35, 78, 112, 14, 23, 14); // forend
    for (let y = 81; y < 110; y += 5) B(25, 35, y, y + 2, 17, 19, 0);
    notch(26, 34, 40, 110, 24, 24, 3, 15); // rail
    R(30, 19, 1.6, 112, 116, 13); // the barrel
    R(30, 19, 4, 104, 127, 15); // the suppressor
    B(28, 32, 54, 56, 25, 29, 15);
    B(28, 32, 82, 84, 25, 29, 15); // scope rings
    R(30, 32, 3, 48, 96, 15); // scope tube
    R(30, 32, 4, 44, 52, 14); // eyepiece
    R(30, 32, 5, 88, 100, 14); // objective bell
    R(30, 32, 3.5, 100, 100, 18); // its lens, glowing red
    B(29, 31, 66, 70, 36, 37, 13); // turret
    B(26, 34, 92, 108, 10, 12, 0); // folded bipod
    k.at = { muz: 127, bore: 19, top: 37, under: 100, uz: 13, mag: 67, side: 64 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 90;
    k.tape = [
      [14, 20],
      [110, 114],
    ];
  },
  // a pump scatter gun: a box magazine, a perforated heat shield over the barrel, a ribbed pump on the tube
  // under it, ghost-ring sights (the breacher's)
  scatter: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 6, 44);
    B(24, 36, 42, 76, 12, 25, 15); // receiver
    B(25, 35, 42, 76, 25, 25, 14);
    grip(B, 47);
    B(26, 34, 58, 70, 0, 12, 15); // box magazine
    notch(26, 34, 58, 70, 2, 11, 3, 14);
    R(30, 21, 3, 76, 126, 14); // barrel
    R(30, 21, 4.5, 78, 112, 15); // heat shield
    for (let y = 80; y < 110; y += 4) B(25, 35, y, y + 1, 22, 24, 0); // its holes
    R(30, 12.5, 3, 76, 114, 15); // magazine tube
    R(30, 12.5, 4.5, 86, 106, 14); // the pump
    notch(25, 35, 87, 105, 8, 9, 2, 15);
    R(30, 21, 2, 126, 127, 0);
    B(26, 34, 62, 64, 26, 30, 14);
    B(29, 31, 62, 64, 28, 29, 255); // ghost ring
    B(29, 31, 120, 121, 26, 28, 19);
    B(24, 24, 46, 72, 18, 18, 19);
    B(36, 36, 46, 72, 18, 18, 19);
    k.at = { muz: 127, bore: 21, top: 26, under: 110, uz: 8, mag: 64, side: 62 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 96;
    k.tape = [
      [20, 26],
      [114, 118],
    ];
  },
  // a light machine gun: a stock, a big receiver with a top cover rail, a carry handle, an ammo box hung under the
  // left side, a heavy barrel with a gas tube, a tall front sight and a folded bipod (the juggernaut's)
  heavy: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    stock(B, notch, 2, 38);
    B(22, 38, 36, 88, 12, 27, 14); // receiver
    B(23, 37, 36, 88, 27, 27, 13);
    notch(24, 36, 40, 86, 28, 28, 3, 15); // top cover rail
    B(21, 21, 50, 80, 16, 24, 15); // feed tray, left
    grip(B, 46);
    B(12, 26, 54, 78, 0, 13, 15); // the ammo box
    B(12, 12, 56, 76, 6, 7, 19); // its glowing band
    B(13, 25, 54, 54, 2, 12, 14);
    B(29, 31, 76, 80, 28, 34, 15);
    B(27, 33, 70, 84, 34, 36, 14); // carry handle
    B(24, 36, 88, 100, 14, 24, 15); // handguard
    R(30, 21, 3.5, 100, 127, 14); // the barrel
    R(30, 14, 2, 88, 120, 15); // gas tube
    R(30, 21, 4.5, 118, 127, 15); // flash hider
    notch(28, 32, 119, 126, 24, 25, 2);
    B(29, 31, 112, 114, 25, 31, 14); // front sight
    B(28, 32, 112, 114, 31, 31, 13);
    openSight(B, 50, 60, 19);
    B(26, 34, 96, 120, 9, 11, 0); // folded bipod
    B(38, 38, 40, 86, 20, 20, 19);
    k.at = { muz: 127, bore: 21, top: 29, under: 100, uz: 9, mag: 66, side: 74 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 94;
    k.tape = [
      [88, 92],
      [10, 16],
    ];
  },
  // a smart gun: a bulky pistol with a sensor block that tracks targets and a cyan glow (the augment's)
  smart: (set, k = gunKit(set)) => {
    const { B, R, notch } = k;
    B(24, 36, 46, 96, 15, 25, 14);
    B(25, 35, 46, 96, 25, 25, 13);
    notch(24, 36, 48, 58, 18, 24, 2);
    B(24, 36, 50, 92, 12, 15, 8);
    B(24, 24, 50, 92, 15, 15, 27);
    B(36, 36, 50, 92, 15, 15, 27);
    grip(B, 47);
    B(28, 32, 58, 72, 7, 8, 15);
    B(28, 32, 72, 72, 7, 11, 15);
    B(26, 34, 76, 92, 26, 31, 15); // the sensor block
    B(27, 33, 92, 92, 27, 30, 27);
    openSight(B, 58, 68, 27);
    R(30, 20, 2.5, 96, 97, 0);
    k.at = { muz: 97, bore: 20, top: 32, under: 86, uz: 12, mag: 52, side: 72 }; // where parts fit: muzzle, bore height, top, under the front, mag, side
    k.lh = 0;
  },
};
// ===== the gun builder: a body from pieces, so every variant has its own shape =====
// A body (WBODY in 15a) names one of each piece: recv (the receiver), barrel, stock, mag, grip, fore (under the
// barrel), sight, plus where they sit: r0-r1 the receiver's length, muz the muzzle, top its top, magY the magazine.
// The bore is always at z 20 and the grip at y gy (about 47) so your hands fit. Pieces draw with the kit (gunKit).
const BORE = 20;
// a disc in the y-z plane (a drum magazine), x from x0 to x1
const discYZ = (B, x0, x1, cy, cz, r, c, rim) => {
  for (let z = Math.floor(cz - r); z <= cz + r; z++)
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      if ((y - cy) ** 2 + (z - cz) ** 2 <= r * r)
        B(x0, x1, y, y, z, z, rim && (y - cy) ** 2 + (z - cz) ** 2 > (r - 1.5) ** 2 ? rim : c);
};
const RECVS = {
  // a flat slide or receiver with serrations at the back
  slab: ({ B, notch }, b) => {
    B(25, 35, b.r0, b.r1, 14, b.top, 14);
    B(26, 34, b.r0, b.r1, b.top, b.top, 13);
    notch(25, 35, b.r0 + 2, b.r0 + 10, 17, b.top - 1, 2);
  },
  // a round pipe with welded bands
  tube: ({ R, B }, b) => {
    R(30, BORE, 5.5, b.r0, b.r1, 14);
    for (let y = b.r0 + 3; y < b.r1; y += 9) R(30, BORE, 6, y, y + 1, 0);
    B(27, 33, b.r0, b.r1, 13, 15, 15);
  },
  // a tall closed box, panel lines down it
  box: ({ B, notch }, b) => {
    B(24, 36, b.r0, b.r1, 12, b.top + 3, 15);
    B(25, 35, b.r0, b.r1, b.top + 3, b.top + 3, 14);
    notch(24, 36, b.r0 + 4, b.r1 - 4, b.top - 2, b.top - 2, 1, 8);
    B(24, 24, b.r0 + 6, b.r1 - 6, 16, 18, 8);
    B(36, 36, b.r0 + 6, b.r1 - 6, 16, 18, 8);
  },
  // an open frame: two rails and posts, the works showing through
  skel: ({ B, R }, b) => {
    B(25, 35, b.r0, b.r1, b.top - 1, b.top, 14);
    B(25, 35, b.r0, b.r1, 13, 15, 14);
    for (let y = b.r0; y <= b.r1; y += 9) B(25, 35, y, y + 1, 15, b.top, 14);
    R(30, BORE, 2.5, b.r0, b.r1, 0);
  },
  // a receiver with a carry handle on top
  hump: (k, b) => {
    RECVS.slab(k, b);
    k.B(28, 32, b.r0 + 8, b.r1 - 8, b.top + 5, b.top + 6, 14);
    k.B(28, 32, b.r0 + 8, b.r0 + 10, b.top, b.top + 5, 14);
    k.B(28, 32, b.r1 - 10, b.r1 - 8, b.top, b.top + 5, 14);
  },
  // a revolver: a frame, a big fluted cylinder, a top strap
  revolver: ({ B, R }, b) => {
    B(26, 34, b.r0, b.r1, 13, 18, 14);
    B(27, 33, b.r0, b.r1, 24, 26, 14);
    R(30, BORE, 7, b.r0 + 12, b.r0 + 26, 13);
    for (let a = 0; a < 6; a++) R(30 + Math.cos(a) * 6.5, BORE + Math.sin(a) * 6.5, 1.2, b.r0 + 14, b.r0 + 24, 0);
    B(26, 34, b.r0, b.r0 + 6, 18, 26, 14); // the hammer end
    B(29, 31, b.r0 - 3, b.r0, 24, 28, 13); // the hammer
  },
  // a sleek wedge, tall at the back and low at the front
  wedge: ({ B }, b) => {
    for (let y = b.r0; y <= b.r1; y++) {
      const t = Math.round(b.top + 3 - ((y - b.r0) / (b.r1 - b.r0)) * 7);
      B(25, 35, y, y, 13, t, 15);
      B(26, 34, y, y, t, t, 13);
    }
    B(25, 25, b.r0 + 4, b.r1 - 4, 17, 17, 27);
    B(35, 35, b.r0 + 4, b.r1 - 4, 17, 17, 27);
  },
};
const BARRELS = {
  plain: ({ R }, b) => {
    R(30, BORE, 2, b.r1, b.muz, 14);
    R(30, BORE, 1, b.muz, b.muz, 0);
  },
  // thick, with dark flutes along it
  heavy: ({ R, B }, b) => {
    R(30, BORE, 3.4, b.r1, b.muz, 14);
    B(30, 30, b.r1 + 2, b.muz - 2, BORE + 3, BORE + 3, 0);
    B(26, 26, b.r1 + 2, b.muz - 2, BORE, BORE, 0);
    B(34, 34, b.r1 + 2, b.muz - 2, BORE, BORE, 0);
    R(30, BORE, 1.4, b.muz, b.muz, 0);
  },
  // a fat slotted shroud (or a built-in suppressor)
  shroud: ({ R, B }, b) => {
    R(30, BORE, 4.5, b.r1, b.muz, 15);
    for (let y = b.r1 + 3; y < b.muz - 2; y += 5) B(24, 36, y, y + 1, BORE - 1, BORE + 1, 0);
    R(30, BORE, 1.5, b.muz, b.muz, 0);
  },
  // an old cooling jacket full of holes, a thin barrel poking out
  jacket: ({ R, B }, b) => {
    R(30, BORE, 5, b.r1, b.muz - 8, 14);
    for (let y = b.r1 + 2; y < b.muz - 10; y += 4) for (const z of [BORE - 3, BORE + 2]) B(24, 36, y, y + 1, z, z + 1, 0);
    R(30, BORE, 2, b.muz - 8, b.muz, 13);
  },
  // two barrels, one over the other
  twin: ({ R }, b) => {
    R(30, BORE, 2.6, b.r1, b.muz, 14);
    R(30, BORE - 5, 2.6, b.r1, b.muz - 2, 14);
    R(30, BORE, 1.2, b.muz, b.muz, 0);
    R(30, BORE - 5, 1.2, b.muz - 2, b.muz - 2, 0);
  },
  // three barrels in a triangle
  triple: ({ R }, b) => {
    for (const [x, z] of [
      [30, BORE + 2],
      [27, BORE - 2],
      [33, BORE - 2],
    ])
      R(x, z, 2, b.r1, b.muz, 14);
  },
  // glowing magnetic rings along the barrel
  coil: ({ R }, b) => {
    R(30, BORE, 2, b.r1, b.muz, 13);
    for (let y = b.r1 + 2; y < b.muz - 1; y += 5) R(30, BORE, 4.5, y, y + 1, 27);
  },
  // two flat prongs with a glowing line between: a rail gun
  rail: ({ B }, b) => {
    B(25, 26, b.r1, b.muz, BORE - 4, BORE + 4, 14);
    B(34, 35, b.r1, b.muz, BORE - 4, BORE + 4, 14);
    B(27, 33, b.r1, b.r1 + 6, BORE - 4, BORE - 3, 14);
    B(30, 30, b.r1, b.muz - 2, BORE, BORE, 27);
  },
  // a bell that widens to the muzzle (a flame or shot spreader)
  bell: ({ R }, b) => {
    for (let y = b.r1; y <= b.muz; y++) R(30, BORE, 2.5 + Math.max(0, (y - (b.muz - 14)) * 0.3), y, y, 14);
    R(30, BORE, 3, b.muz, b.muz, 0);
  },
  // several barrels round a hub (a spinning gun)
  rotary: ({ R }, b) => {
    for (let a = 0; a < 6; a++) R(30 + Math.cos(a) * 3.8, BORE + Math.sin(a) * 3.8, 1.3, b.r1, b.muz, 14);
    R(30, BORE, 5, b.r1 + 4, b.r1 + 6, 15);
    R(30, BORE, 5, b.muz - 6, b.muz - 4, 15);
  },
};
// stocks run back from the receiver (r0) toward your shoulder (y 2)
const STOCKS = {
  none: () => {},
  solid: ({ B }, b) => {
    for (let y = 3; y < b.r0; y++) B(26, 34, y, y, Math.round(9 + ((y - 3) / b.r0) * 5), BORE + 4, 15);
    B(25, 35, 3, 5, 8, BORE + 5, 0);
  },
  skel: ({ B }, b) => {
    B(27, 33, 4, b.r0, BORE + 2, BORE + 4, 15);
    for (let y = 4; y < b.r0; y++)
      B(27, 33, y, y, Math.round(10 + ((y - 4) / b.r0) * 4), Math.round(11 + ((y - 4) / b.r0) * 4), 15);
    B(25, 35, 3, 6, 9, BORE + 5, 0);
  },
  wire: ({ B }, b) => {
    B(29, 31, 8, b.r0, BORE + 3, BORE + 3, 13);
    B(29, 31, 8, b.r0, 13, 13, 13);
    B(27, 33, 7, 8, 13, BORE + 3, 13);
  },
  tube: ({ R, B }, b) => {
    R(30, BORE + 1, 2.5, 14, b.r0, 14);
    B(26, 34, 8, 14, 11, BORE + 5, 15);
    B(25, 35, 7, 8, 10, BORE + 6, 0);
  },
  thumb: ({ B }, b) => {
    for (let y = 3; y < b.r0; y++) B(26, 34, y, y, 9, BORE + 4, 15);
    B(25, 35, 3, 5, 8, BORE + 5, 0);
    B(26, 34, 14, b.r0 - 6, 13, BORE, 255); // the thumbhole
  },
  brace: ({ B }, b) => {
    B(28, 32, b.r0 - 16, b.r0, BORE - 2, BORE + 2, 15);
    B(26, 34, b.r0 - 18, b.r0 - 16, 12, BORE + 3, 15);
  },
};
// magazines (y: magY, the middle of it)
const MAGS = {
  none: () => {},
  grip: ({ B }, b) => B(26, 34, b.gy - 6, b.gy + 4, 0, 1, 13), // a base plate under the grip
  straight: ({ B, notch }, b) => {
    B(27, 33, b.magY - 4, b.magY + 4, 1, 13, 15);
    notch(27, 33, b.magY - 4, b.magY + 4, 2, 12, 3, 14);
  },
  curved: ({ B }, b) => {
    for (let z = 0; z <= 13; z++) B(27, 33, b.magY - 4 + ((13 - z) >> 1), b.magY + 4 + ((13 - z) >> 1), z, z, z % 4 ? 15 : 14);
  },
  box: ({ B }, b) => {
    B(25, 35, b.magY - 8, b.magY + 8, 0, 13, 15);
    B(25, 35, b.magY - 8, b.magY + 8, 6, 6, 14);
  },
  drum: ({ B }, b) => discYZ(B, 23, 37, b.magY, 6, 8, 15, 14),
  // a flat pan on top
  pan: ({ B }, b) => {
    for (let x = 18; x <= 42; x++)
      for (let y = b.magY - 12; y <= b.magY + 12; y++)
        if ((x - 30) ** 2 + (y - b.magY) ** 2 <= 144)
          B(x, x, y, y, b.top + 1, b.top + 3, (x - 30) ** 2 + (y - b.magY) ** 2 > 110 ? 14 : 15);
  },
  // sticking straight out of the left side
  side: ({ B }, b) => {
    B(36, 50, b.magY - 3, b.magY + 3, BORE - 3, BORE + 2, 15);
    B(48, 50, b.magY - 4, b.magY + 4, BORE - 4, BORE + 3, 14);
  },
  // a tube under the barrel
  tube: ({ R }, b) => R(30, BORE - 6, 2.5, b.r1, b.muz - 8, 14),
  // along the top, from the back
  top: ({ B }, b) => {
    B(26, 34, b.r0, b.r1 - 4, b.top + 1, b.top + 4, 15);
    B(27, 33, b.r0, b.r1 - 4, b.top + 4, b.top + 4, 8);
  },
  // a box on the side feeding a belt of rounds
  belt: ({ B }, b) => {
    B(36, 46, b.magY - 9, b.magY + 9, 2, 16, 15);
    for (let z = 4; z < 18; z += 2) B(34, 36, b.magY - 2, b.magY + 2, z, z, 4);
  },
};
const GRIPS = {
  raked: ({ B }, b) => grip(B, b.gy),
  vertical: ({ B }, b) => B(27, 33, b.gy + 2, b.gy + 9, 0, 13, 15),
  // a grip joined to the stock below your hand
  wrap: ({ B }, b) => {
    grip(B, b.gy);
    B(27, 33, Math.max(4, b.gy - 22), b.gy - 4, 0, 2, 15);
  },
};
const FORES = {
  none: () => {},
  vgrip: ({ B }, b) => B(27, 33, b.lh - 3, b.lh + 3, 2, 13, 15),
  pump: ({ B, notch }, b) => {
    B(24, 36, b.lh - 8, b.lh + 8, 10, 15, 15);
    notch(24, 36, b.lh - 7, b.lh + 7, 10, 15, 2, 0);
  },
  guard: ({ B }, b) => {
    B(25, 35, b.r1, b.muz - 10, 14, BORE + 5, 15);
    for (let y = b.r1 + 3; y < b.muz - 12; y += 6) B(25, 35, y, y + 2, 17, BORE, 0);
  },
  bipod: ({ B }, b) => {
    B(26, 26, b.muz - 26, b.muz - 6, 12, 13, 14);
    B(34, 34, b.muz - 26, b.muz - 6, 12, 13, 14);
    B(25, 35, b.muz - 6, b.muz - 5, 12, 17, 14);
  },
};
const SIGHTS = {
  none: () => {},
  iron: ({ B }, b) => {
    B(27, 33, b.r0 + 8, b.r0 + 9, b.top + 1, b.top + 3, 13);
    B(29, 31, b.r0 + 8, b.r0 + 9, b.top + 2, b.top + 3, 255);
    B(29, 31, b.muz - 3, b.muz - 2, BORE + 2, Math.max(BORE + 6, b.top + 2), 13);
  },
  dot: ({ B }, b) => {
    const y0 = b.r0 + 12,
      z = b.top + 1;
    B(25, 35, y0, y0 + 10, z, z, 15);
    B(25, 25, y0, y0 + 10, z, z + 6, 15);
    B(35, 35, y0, y0 + 10, z, z + 6, 15);
    B(25, 35, y0, y0 + 10, z + 7, z + 7, 14);
    B(30, 30, y0 + 10, y0 + 10, z + 2, z + 2, 18);
  },
  holo: ({ B }, b) => {
    const y0 = b.r0 + 10,
      z = b.top + 1;
    B(24, 36, y0, y0 + 14, z, z + 1, 15);
    B(24, 24, y0 + 8, y0 + 14, z, z + 8, 15);
    B(36, 36, y0 + 8, y0 + 14, z, z + 8, 15);
    B(24, 36, y0 + 8, y0 + 14, z + 9, z + 9, 15);
    B(30, 30, y0 + 14, y0 + 14, z + 4, z + 4, 27);
  },
  scope: ({ R, B }, b) => {
    const z = b.top + 6;
    B(28, 32, b.r0 + 12, b.r0 + 14, b.top, z, 15);
    B(28, 32, b.r1 - 8, b.r1 - 6, b.top, z, 15);
    R(30, z, 3, b.r0 + 6, b.r1, 15);
    R(30, z, 4, b.r1, b.r1 + 6, 14);
    R(30, z, 2, b.r1 + 6, b.r1 + 6, 9);
  },
  longscope: ({ R, B }, b) => {
    const z = b.top + 7;
    B(28, 32, b.r0 + 10, b.r0 + 12, b.top, z, 15);
    B(28, 32, b.r1 - 4, b.r1 - 2, b.top, z, 15);
    R(30, z, 3.4, b.r0 - 4, b.r1 + 14, 15);
    R(30, z, 5, b.r1 + 14, b.r1 + 24, 14);
    R(30, z, 3, b.r1 + 24, b.r1 + 24, 9);
    R(30, z, 4, b.r0 - 6, b.r0 - 4, 14);
    R(36, z, 1.5, b.r0 + 20, b.r0 + 24, 14); // the side turret
  },
};
// build a body: the pieces, a trigger and guard, then where add-on parts and the left hand go
function gunBody(k, body) {
  const b = {
    recv: "slab",
    barrel: "plain",
    stock: "none",
    mag: "straight",
    grip: "raked",
    fore: "none",
    sight: "iron",
    gy: 47,
    top: 25,
    ...body,
  };
  b.r0 = b.r0 ?? b.gy - 4;
  b.r1 = b.r1 ?? b.gy + 40;
  b.muz = Math.min(127, b.muz ?? b.r1 + 22);
  b.magY = b.magY ?? b.gy + 22;
  b.lh = b.fore === "vgrip" || b.fore === "pump" ? (b.lhY ?? b.r1 + 6) : b.muz > 108 ? b.r1 + 10 : 0;
  RECVS[b.recv](k, b);
  BARRELS[b.barrel](k, b);
  STOCKS[b.stock](k, b);
  MAGS[b.mag](k, b);
  GRIPS[b.grip](k, b);
  FORES[b.fore](k, b);
  SIGHTS[b.sight](k, b);
  if (b.bolt) k.R(41, BORE - 1, 2, b.r0 + 4, b.r0 + 8, 15); // a bolt handle and knob
  k.B(28, 32, b.gy + 12, b.gy + 24, 7, 8, 15);
  k.B(28, 32, b.gy + 24, b.gy + 24, 7, 12, 15); // the trigger guard
  k.B(29, 31, b.gy + 16, b.gy + 17, 9, 12, 13); // the trigger
  k.supp = y => k.R(30, BORE, 4.5, y, y + 20, 15);
  k.at = {
    muz: b.muz + 1,
    bore: BORE,
    top: b.top + 1,
    under: Math.round((b.r1 + b.muz) / 2),
    uz: 12,
    mag: b.magY,
    side: Math.round((b.r0 + b.r1) / 2),
    gy: b.gy,
  };
  k.lh = b.lh;
}
// the add-on parts that still go on a built body (the big ones, like drums and scopes, are pieces of the body now)
const SMALL_PARTS = ["light", "laser", "cables", "plate", "fins", "spike", "antenna", "comp", "tubes", "cells", "tank", "supp"];
// add-on parts, so the variants of one type look different: each is drawn round the type's anchor points (k.at).
// Scrap-built and rugged: welded plates, cables, cans, fins, drums. c is the variant's glow
const GUN_PARTS = {
  // a fat suppressor can with ribbed bands
  supp: ({ B, R }, a) => {
    R(30, a.bore, 4.5, a.muz, a.muz + 20, 15);
    for (let y = a.muz + 2; y < a.muz + 20; y += 5) R(30, a.bore, 5, y, y, 14);
  },
  // a blocky compensator with side ports
  comp: ({ B }, a) => {
    B(25, 35, a.muz, a.muz + 8, a.bore - 4, a.bore + 4, 14);
    for (let y = a.muz + 1; y < a.muz + 8; y += 3) B(24, 36, y, y, a.bore - 1, a.bore + 2, 0);
  },
  // a long barrel sticking out past the muzzle
  barrel: ({ R }, a) => R(30, a.bore, 2, a.muz, Math.min(136, a.muz + 16), 13),
  // a round drum magazine hung under the gun
  drum: ({ R, B }, a, c) => {
    for (let x = 22; x <= 38; x++)
      for (let z = 0; z <= 14; z++)
        for (let y = a.mag - 8; y <= a.mag + 8; y++)
          if ((y - a.mag) ** 2 + (z - 7) ** 2 <= 56) B(x, x, y, y, z, z, x === 22 || x === 38 ? 14 : 15);
    B(21, 21, a.mag - 1, a.mag + 1, 4, 10, c);
  },
  // a box of glowing cells on the side (power packs, self-printers)
  cells: ({ B }, a, c) => {
    B(37, 42, a.side - 8, a.side + 8, 12, 22, 15);
    for (let y = a.side - 6; y <= a.side + 6; y += 4) B(43, 43, y, y + 1, 14, 20, c);
  },
  // glowing coils round the barrel (magnetic rounds)
  coils: ({ R }, a, c) => {
    for (let y = a.muz - 30; y < a.muz; y += 6) R(30, a.bore, 5, y, y + 1, c);
  },
  // three barrels in a cluster that spin up
  spinner: ({ R, B }, a) => {
    for (const [dx, dz] of [
      [0, 3],
      [-3, -2],
      [3, -2],
    ])
      R(30 + dx, a.bore + dz, 1.6, a.muz - 28, Math.min(136, a.muz + 6), 14);
    R(30, a.bore, 5.5, a.muz - 6, a.muz - 4, 15);
    R(30, a.bore, 5.5, a.muz - 24, a.muz - 22, 15);
  },
  // a blade under the muzzle
  spike: ({ B }, a) => {
    for (let y = 0; y < 16; y++) B(30, 31, a.muz - 4 + y, a.muz - 4 + y, a.bore - 6 + (y >> 2), a.bore - 3, y > 12 ? 12 : 13);
  },
  // a torch under the front, its lens glowing
  light: ({ R, B }, a, c) => {
    R(30, a.uz - 2, 3, a.under - 8, a.under + 4, 15);
    R(30, a.uz - 2, 2.5, a.under + 5, a.under + 5, c);
  },
  // a laser box on the side, with its emitter lit
  laser: ({ B }, a, c) => {
    B(37, 40, a.under - 6, a.under + 6, a.bore - 3, a.bore + 1, 15);
    B(38, 39, a.under + 7, a.under + 7, a.bore - 2, a.bore, c);
  },
  // a scrap plate welded on the side, with bolts
  plate: ({ B }, a) => {
    B(18, 21, a.side - 14, a.side + 14, 12, 25, 14);
    for (const y of [a.side - 12, a.side + 12]) for (const z of [14, 23]) B(17, 17, y, y, z, z, 13);
    B(17, 17, a.side - 13, a.side + 13, 18, 18, 1); // a weld seam
  },
  // heat-sink fins across the top of the barrel
  fins: ({ B }, a) => {
    for (let y = a.muz - 26; y < a.muz - 2; y += 3) B(24, 36, y, y, a.bore + 2, a.top - 1, 13);
  },
  // cables looping from the body to the front
  cables: ({ B }, a, c) => {
    for (let y = a.side - 20; y < a.muz - 6; y++) {
      const z = a.bore - 6 - Math.round(3 * Math.sin(((y - a.side) / 30) * Math.PI));
      B(38, 39, y, y, z, z + 1, 2);
      if (y % 9 === 0) B(38, 39, y, y, z, z + 1, c);
    }
  },
  // a fuel can on the side, its gauge glowing (burning rounds)
  tank: ({ R, B }, a, c) => {
    for (let x = 38; x <= 44; x++)
      for (let z = 8; z <= 22; z++)
        for (let y = a.side - 10; y <= a.side + 10; y++) if ((x - 41) ** 2 + (z - 15) ** 2 <= 12) B(x, x, y, y, z, z, 2);
    B(45, 45, a.side - 2, a.side + 2, 14, 16, c);
  },
  // an ammo belt hanging from the side
  belt: ({ B }, a) => {
    for (let y = a.side - 18; y < a.side + 4; y += 3) B(16, 20, y, y + 1, 2, 12 - ((y - a.side + 18) >> 2), 13);
  },
  // a short scope on top
  scope: ({ R }, a, c) => {
    R(30, a.top + 4, 2.5, a.side - 12, a.side + 10, 15);
    R(30, a.top + 4, 3.5, a.side + 8, a.side + 12, 14);
    R(30, a.top + 4, 2.5, a.side + 12, a.side + 12, c);
  },
  // an antenna and sensor dish on top (tracking)
  antenna: ({ B }, a, c) => {
    B(33, 34, a.side - 2, a.side - 1, a.top, a.top + 10, 14);
    B(31, 36, a.side - 3, a.side, a.top + 10, a.top + 11, 13);
    B(33, 34, a.side - 2, a.side - 1, a.top + 12, a.top + 12, c);
  },
  // a vertical foregrip under the front
  grip2: ({ B }, a) => B(27, 33, a.under - 3, a.under + 3, Math.max(0, a.uz - 12), a.uz, 15),
  // a skeleton stock frame sticking back (scrap tubes)
  tubes: ({ B }, a) => {
    B(27, 28, 10, 46, 22, 23, 14);
    B(32, 33, 10, 46, 14, 15, 14);
    B(26, 34, 8, 11, 12, 25, 0);
  },
};
// your arms and hands round a gun: forearms from the elbows (off the bottom corners) to the wrists, gloved hands,
// the right one on the grip, the left one under the grip (pistols) or on the forend at y = lh (long guns)
function gunArms(set, lk, lh) {
  const sk = lk.glove ?? lk.skin,
    sl = lk.suit,
    arm = (x0, x1, y1, z1) => {
      for (let y = 0; y <= y1; y++) {
        const t = y / y1,
          x = Math.round(x0 + (x1 - x0) * t),
          z = Math.round(z1 * t),
          th = Math.round(9 - t * 3.5);
        set(x - th, x + th, y, y, Math.max(0, z - th), z + th, t > 0.82 ? sk : sl); // the cuff of the glove at the wrist
      }
    };
  arm(52, 33, 44, 6);
  set(24, 36, 46, 58, 2, 14, sk); // right hand round the grip
  set(22, 23, 58, 68, 15, 17, sk); // the thumb along the side
  set(36, 37, 62, 66, 9, 11, sk); // trigger finger
  if (!lh) {
    arm(6, 26, 44, 4);
    set(20, 30, 48, 60, 0, 10, sk); // left hand cupping the right
    set(24, 36, 58, 60, 2, 12, sk);
  } else {
    arm(4, 26, lh - 8, 10);
    set(23, 37, lh - 6, lh + 6, 6, 13, sk); // left hand on the forend
    set(36, 38, lh - 4, lh + 4, 13, 19, sk); // fingers up its side
  }
}
// wear and tear, so no gun looks fresh from the rack: chipped and dented edges, scratches, rust and grime in
// patches, rubbed-through paint, and worn tape wrapped round the parts listed in tape ([y0, y1] bands)
function gunWear(g, X, Y, Z, seed, tape) {
  const E = 255,
    at = (x, y, z) => (x < 0 || y < 0 || z < 0 || x >= X || y >= Y || z >= Z ? E : g[(z * Y + y) * X + x]),
    out = [];
  for (let z = 0; z < Z; z++)
    for (let y = 0; y < Y; y++)
      for (let x = 0; x < X; x++) {
        const i = (z * Y + y) * X + x,
          c = g[i];
        if (c !== 13 && c !== 14 && c !== 15 && c !== 8) continue;
        const open =
          (at(x - 1, y, z) === E) +
          (at(x + 1, y, z) === E) +
          (at(x, y - 1, z) === E) +
          (at(x, y + 1, z) === E) +
          (at(x, y, z + 1) === E) +
          (at(x, y, z - 1) === E);
        if (!open) continue;
        const h = hsh(x * 7 + y, z * 13 + y * 3, seed),
          patch = hsh(x >> 1, (y >> 1) + (z >> 1) * 41, seed + 9); // rust and grime come in small patches
        if (open >= 2 && h < 0.22)
          out.push([i, E]); // a chipped or dented edge
        else if (tape && tape.some(([a, b]) => y >= a && y <= b))
          out.push([i, (y + z) % 3 ? 1 : 0]); // worn tape
        else if (patch < 0.045)
          out.push([i, h < 0.7 ? 1 : 2]); // rust
        else if (patch > 0.93)
          out.push([i, 0]); // grime
        else if ((x + 2 * y + z) % 13 === 0 && h < 0.6)
          out.push([i, 13]); // a scratch catching the light
        else if (c === 15 && h > 0.93) out.push([i, 14]); // paint rubbed through
      }
  for (const [i, c] of out) g[i] = c;
}
// ===== makers: who built a gun decides its body, not just its colour =====
// station: the troopers' clean polymer (the gun as drawn). scav: welded together from scrap, with wood furniture, an
// open frame stock, cord wraps and a bare pipe barrel. corp: a sealed, smooth shell over the works, no stock, a glow
// seam. relic: old-deck steel and dark wood, blued metal, brass fittings, a long barrel (and a cylinder on handguns).
// Each runs inside gunModel on the raw voxels (v: get/put by gun coordinates) after the parts, before the wear.
const GRIP_Y = { pistol: 48, cannon: 47, smg: 50, rifle: 48, sniper: 46, scatter: 47, heavy: 46, smart: 47 }; // the grip's y
// wood grain: dark (relic) or reddish scrap wood (scav), streaks running along the gun
const woodAt = (x, y, z, dark) => {
  const gr = (y * 0.45 + Math.sin(z * 1.1 + x * 0.7) * 1.8) | 0;
  return gr % 5 === 0 ? (dark ? 1 : 2) : dark ? (gr % 4 ? 2 : 1) : gr % 6 === 2 ? 4 : 3;
};
// which part of the gun a voxel is in: stock (behind the grip), grip, fore (the handguard ahead of the magazine) or body
const gunRegion = (y, z, at, gy) =>
  y < gy - 3 && z >= 9
    ? "stock"
    : z < 13 && y >= gy - 6 && y <= gy + 12
      ? "grip"
      : y > at.mag + 12 && y < at.muz - 5 && z >= 12 && z <= at.bore + 5
        ? "fore"
        : "body";
const MAKERS = {
  station: () => {},
  scav: ({ v, k, at, gy, box }) => {
    const st = box(y => y < gy - 3, 9);
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 14 || c === 8)) v.put(x, y, z, woodAt(x, y, z));
      // an open frame stock: the middle cut out
      if (st && r === "stock" && y > st.y0 + 4 && y < st.y1 - 3 && z > st.z0 + 3 && z < st.z1 - 3) v.put(x, y, z, 255);
    });
    // cord wraps round the handguard and stock
    const wrap = (y0, w) => {
      const b = box(y => y >= y0 && y < y0 + w, 9);
      if (b) for (let y = y0; y < y0 + w; y++) k.B(b.x0 - 1, b.x1 + 1, y, y, b.z0 - 1, b.z1 + 1, (y + b.z0) % 2 ? 1 : 0);
    };
    wrap(at.mag + 16, 3);
    wrap(Math.min(at.muz - 12, at.mag + 26), 2);
    if (st) wrap(gy - 8, 3);
    k.R(30, at.bore, 1.5, at.muz, Math.min(134, at.muz + 12), 14); // a bare pipe barrel
    k.B(29, 31, at.muz + 8, at.muz + 9, at.bore + 1, at.bore + 5, 13); // a filed-down sight post on it
    k.B(25, 35, at.side - 4, at.side + 4, 15, 16, 13); // a welded strap across the body
  },
  // clean white panels over a dark frame, a glow seam along the body, a flush muzzle cap: the shape stays its own
  corp: ({ v, k, at, gy }) => {
    v.each((x, y, z, c) => {
      if (c === 15) v.put(x, y, z, 13);
      else if (c === 14) v.put(x, y, z, z < at.bore - 2 ? 15 : 14);
    });
    k.B(25, 25, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27);
    k.B(35, 35, gy + 2, at.side + 10, at.bore - 3, at.bore - 3, 27); // the glow seam
    k.R(30, at.bore, 2.6, at.muz - 1, at.muz + 1, 15); // a muzzle cap
  },
  relic: ({ v, k, at, gy, box }) => {
    v.each((x, y, z, c) => {
      const r = gunRegion(y, z, at, gy);
      if ((r === "stock" || r === "fore" || r === "grip") && (c === 15 || c === 8 || c === 14))
        v.put(x, y, z, woodAt(x, y, z, 1));
      else if (c === 15)
        v.put(x, y, z, 8); // blued steel
      else if (c >= 16) v.put(x, y, z, 4); // brass where the glow was
    });
    const st = box(y => y < gy - 3, 9);
    if (st)
      for (let y = st.y0; y < gy - 3; y++) {
        const lo = Math.round(8 + ((y - st.y0) / Math.max(1, gy - 3 - st.y0)) * 5); // a full wooden stock, deep at the butt
        k.B(27, 33, y, y, lo, Math.min(st.z1, 24), woodAt(30, y, lo, 1));
      }
    if (at.muz < 120) {
      k.R(30, at.bore - 5, 7, gy + 8, gy + 20, 13); // a revolving cylinder on handguns, fluted
      for (let a = 0; a < 6; a++) k.R(30 + Math.cos(a) * 6.5, at.bore - 5 + Math.sin(a) * 6.5, 1, gy + 10, gy + 18, 0);
    }
    k.R(30, at.bore, 1.8, at.muz, Math.min(134, at.muz + 18), 8); // a long barrel
    k.B(29, 31, Math.min(132, at.muz + 15), Math.min(133, at.muz + 16), at.bore + 1, at.bore + 5, 4); // a brass front sight
    if (st) k.B(29, 31, st.y0 + 8, st.y0 + 10, st.z0 - 2, st.z0, 0); // a sling loop
  },
};
// what a maker works with: the voxels by gun coordinates (y without YOFF), the kit, the anchors, and the bounds of a
// slice of the gun (box(test, zmin): the x, y and z extent of voxels whose y passes test and that sit at zmin or above)
function makerCtx(g, k, at, kind) {
  const X = 60,
    Y = 146,
    Z = 40,
    idx = (x, y, z) => (z * Y + y + YOFF) * X + x,
    v = {
      put: (x, y, z, c) => (g[idx(x, y, z)] = c),
      each: fn => {
        for (let z = 0; z < Z; z++)
          for (let y = -YOFF; y < Y - YOFF; y++)
            for (let x = 0; x < X; x++) {
              const c = g[idx(x, y, z)];
              if (c !== 255) fn(x, y, z, c);
            }
      },
    },
    box = (test, zmin) => {
      let b = null;
      v.each((x, y, z) => {
        if (z < zmin || !test(y)) return;
        b = b || { x0: x, x1: x, y0: y, y1: y, z0: z, z1: z };
        ((b.x0 = Math.min(b.x0, x)), (b.x1 = Math.max(b.x1, x)), (b.y0 = Math.min(b.y0, y)), (b.y1 = Math.max(b.y1, y)));
        ((b.z0 = Math.min(b.z0, z)), (b.z1 = Math.max(b.z1, z)));
      });
      return b;
    };
  return { v, k, at, gy: at.gy ?? GRIP_Y[kind] ?? 48, box };
}
// the gun in your hands: its parts (narrowed a little so aiming doesn't fill the view), worn, then your arms, and a
// suppressor on pistols. Everything sits YOFF further forward so the back of the gun is just behind your eye
const YOFF = 9;
const gunModel = (lk = { skin: 4, suit: 9, acc: 4 }, supp, kind = "pistol", glow = 0, look = {}) => {
  const m = prop(60, 146, 40, (set0, ell, g) => {
    const set = (x0, x1, y0, y1, ...r) => set0(x0, x1, y0 + YOFF, y1 + YOFF, ...r),
      slim = (x0, x1, y0, y1, ...r) => set(Math.round(30 + (x0 - 30) * 0.75), Math.round(30 + (x1 - 30) * 0.75), y0, y1, ...r),
      k = gunKit(slim),
      gn = GUNS[kind] || GUNS.pistol;
    if (look.body) gunBody(k, look.body);
    else gn(slim, k);
    if (supp && k.supp) k.supp(95);
    for (const pn of look.parts || []) if (!look.body || SMALL_PARTS.includes(pn)) GUN_PARTS[pn](k, k.at, glow || 27);
    if (glow) for (let i = 0; i < g.length; i++) if (g[i] >= 16 && g[i] !== 255) g[i] = glow; // the variant's own glow
    if (look.maker) MAKERS[look.maker](makerCtx(g, gunKit(set), k.at, kind)); // un-narrowed kit
    gunWear(
      g,
      60,
      146,
      40,
      kind.length * 17 + glow + (look.parts || []).length * 5,
      (k.tape || []).map(([a, b]) => [a + YOFF, b + YOFF]),
    );
    if (look.paint != null && (!look.maker || look.maker === "station"))
      for (let i = 0; i < g.length; i++) if (g[i] === 15) g[i] = look.paint; // the body's colour
    if (lk) gunArms(set, lk, k.lh); // no look: the gun alone (the armoury)
  });
  m.s = 1 / 300;
  return m;
};
let GUNM = gunModel();
function propAt(x, y, r) {
  for (const p of PROPS) if (!p.gone && Math.abs(x - p.x) < p.hx + r && Math.abs(y - p.y) < p.hy + r) return true;
  return false;
}
let LAMPS = [];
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
    if (!l.off)
      box(l.x - l.r, l.y - l.r, l.x + l.r, l.y + l.r, (k, x, y) => {
        const d = Math.hypot(x - l.x, y - l.y);
        if (d >= l.r || !clear(l.x, l.y, x, y)) return;
        (l.fl ? LMF : LMS)[k] += l.i * 1.15 * (1 - d / l.r) ** 1.6;
      });
  LM[0] = -9;
}
let flick = 1;
// this frame's light map: the baked light, flickering lamps at their current flicker, then the moving lights on top
function updLight() {
  if (!LM) return;
  flick = Math.sin(TIME * 13) + Math.sin(TIME * 7.7) + Math.sin(TIME * 2.1) > 1.9 ? 0.25 : 1;
  for (let i = 0; i < LM.length; i++) LM[i] = LMS[i] + LMF[i] * flick;
  addDynLights();
}
function lmAt(x, y) {
  const i = (x * LR) | 0,
    j = (y * LR) | 0;
  return i < 0 || j < 0 || i >= LMW || j >= LMH ? 0 : LM[j * LMW + i];
}
// how dark something is: distance fog minus the light falling on it
let AMB = 0.48, // base darkness of an unlit surface: lower is brighter (a room may set its own)
  LGAIN = 1; // how strongly lamps light surfaces when drawn; with a high AMB this gives deep shadows and bright pools
function lightAt(x, y, dist) {
  return AMB + dist * ((CUR && CUR.fog) || 0.1) - lmAt(x, y) * 1.5 * LGAIN + DARK;
}
let DUST = [];
function makeDust(n) {
  DUST = [];
  for (let i = 0; i < n; i++) {
    const l = LAMPS[i % LAMPS.length];
    DUST.push({ x: l.x + (rnd() - 0.5) * 2, y: l.y + (rnd() - 0.5) * 2, z: 0.15 + rnd() * 0.8, ph: rnd() * 6, l });
  }
}

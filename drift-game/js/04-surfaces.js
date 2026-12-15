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
// (o.seed: a texture's own wear pattern, without moving the count every other texture's wear comes from)
function mk(fn, o = {}) {
  const n = o.seed ?? MKN++,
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
  return { c, s, h, ...shrink(c, s) };
}
// the smaller copies of a 64 texture, for far surfaces: c2 (32, every other colour, the relief averaged, as it always was)
// and c3, c4 (16 and 8: each texel the commonest colour of its 4x4 or 8x8 block and the block's mean relief, so thin lines
// and lone lit specks fade out with distance instead of shimmering). mc / ms list the four sizes, largest first
function shrink(c, s) {
  const c2 = new Uint8Array(1024),
    s2 = new Int8Array(1024);
  for (let y = 0; y < 32; y++)
    for (let x = 0; x < 32; x++) {
      const i = y * 128 + x * 2;
      c2[y * 32 + x] = c[i];
      s2[y * 32 + x] = Math.round((s[i] + s[i + 1] + s[i + 64] + s[i + 65]) / 4);
    }
  const [c3, s3] = blockMip(c, s, 4),
    [c4, s4] = blockMip(c, s, 8);
  return { c2, s2, c3, s3, c4, s4, mc: [c, c2, c3, c4], ms: [s, s2, s3, s4], rip: null };
}
const MIPN = new Uint16Array(256),
  MIPG = new Uint16Array(256);
// one far copy of a 64 texture: a texel per b x b block, its mean relief and its colour: the block's own when that fills
// more than 3/4 of it, else the texture's main colour (so thin lines, the crossings of seams and lone specks fade into
// the surface instead of breaking up into dashes and dots)
function blockMip(c, s, b) {
  MIPG.fill(0);
  let main = 0;
  for (let i = 0; i < 4096; i++) if (++MIPG[c[i]] > MIPG[main]) main = c[i];
  const n = 64 / b,
    oc = new Uint8Array(n * n),
    os = new Int8Array(n * n);
  for (let by = 0; by < n; by++)
    for (let bx = 0; bx < n; bx++) {
      let best = 0,
        top = -1,
        sum = 0;
      for (let y = by * b; y < by * b + b; y++)
        for (let x = bx * b; x < bx * b + b; x++) {
          const i = y * 64 + x,
            k = c[i],
            m = ++MIPN[k];
          sum += s[i];
          if (m > top) ((top = m), (best = k));
        }
      for (let y = by * b; y < by * b + b; y++) for (let x = bx * b; x < bx * b + b; x++) MIPN[c[y * 64 + x]] = 0;
      oc[by * n + bx] = top * 4 > b * b * 3 ? best : main;
      os[by * n + bx] = Math.round(sum / (b * b));
    }
  return [oc, os];
}
// the floor copies of a texture (13-world drawFloors, planeSpan; made the first time a floor or ceiling shows it): sizes
// across (u) and down (v) apart, 64, 32, 16 or 8 each way, in c / s [lu * 4 + lv]. A floor seen at a slant then loses
// detail only along the view, where it crowds, and keeps it across: a lane or seam running away from you stays a line.
// They hang on the texture as rip: { c, s, a, f } (lists of 16), null until made.
// A texel is its block's top-left colour while the block is at most 2 x 2, else the block's commonest colour (the main one
// where none fills 3/4, as blockMip); the relief is the block's mean. Where lit texels (colours 16 up) cover part of a block
// that came out unlit, a holds the lit colour and f how much of the block it covers (0..255; f null where none does):
// the floor dithers that much of it in, so a thin lit line runs on, thinner and fainter, instead of ending
function ripMaps(t) {
  const { c, s } = t;
  MIPG.fill(0);
  let main = 0;
  for (let i = 0; i < 4096; i++) if (++MIPG[c[i]] > MIPG[main]) main = c[i];
  const R = { c: [c], s: [s], a: [c], f: [null] };
  for (let lu = 0; lu < 4; lu++)
    for (let lv = 0; lv < 4; lv++) {
      if (!lu && !lv) continue;
      const bu = 1 << lu,
        bv = 1 << lv,
        nu = 64 >> lu,
        nv = 64 >> lv,
        oc = new Uint8Array(nu * nv),
        os = new Int8Array(nu * nv),
        oa = new Uint8Array(nu * nv),
        of = new Uint8Array(nu * nv),
        point = bu <= 2 && bv <= 2;
      let lit = false;
      for (let by = 0; by < nv; by++)
        for (let bx = 0; bx < nu; bx++) {
          const y0 = by * bv,
            x0 = bx * bu;
          // one pass: the relief's sum, the lit texels, and a candidate for the colour filling most (a majority vote)
          let cand = -1,
            votes = 0,
            sum = 0,
            nl = 0,
            lc = 0;
          for (let y = y0; y < y0 + bv; y++)
            for (let i = y * 64 + x0, e = i + bu; i < e; i++) {
              const k = c[i];
              sum += s[i];
              if (k >= 16) ((nl += 1), (lc = k));
              if (k === cand) votes++;
              else if (votes) votes--;
              else ((cand = k), (votes = 1));
            }
          let k;
          if (point) k = c[y0 * 64 + x0];
          else {
            let n = 0; // a second pass: does the candidate fill more than 3/4?
            for (let y = y0; y < y0 + bv; y++) for (let i = y * 64 + x0, e = i + bu; i < e; i++) n += c[i] === cand;
            k = n * 4 > bu * bv * 3 ? cand : main;
          }
          const o = by * nu + bx;
          oc[o] = k;
          os[o] = Math.round(sum / (bu * bv));
          if (k < 16 && nl) ((oa[o] = lc), (of[o] = Math.round((255 * nl) / (bu * bv))), (lit = true));
        }
      R.c.push(oc);
      R.s.push(os);
      R.a.push(oa);
      R.f.push(lit ? of : null);
    }
  return (t.rip = R);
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
// every wall gets a shadowed cornice, a kick plate at the floor and grime that thickens toward the floor (o.seed: as in `mk`)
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
    { hi, grain: o.grain, ht: o.ht, seed: o.seed },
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
// window glass (a level's `glass` cells, 06-level): a tall pane between steel mullions over a riveted sill, and above
// the first storey the pane goes on to a heavy transom and a header under the ceiling. The clear texels (255) show the
// level's view (13q-window)
{
  const mull = x => (x <= 1 || x >= 30 ? [x === 0 || x === 31 ? 0 : 15, x === 1 || x === 30 ? -0.15 : 0.2] : null);
  WTEX.G = mk(
    (x, y) => {
      if (y >= 22)
        return [y === 22 ? 13 : y === 23 ? 14 : 15, y === 22 ? -0.2 : x % 15 === 3 && y % 4 === 0 ? -0.3 : 0.1 + (y - 23) * 0.03];
      if (y >= 20) return [y === 20 ? 0 : 15, 0.25];
      return mull(x) || 255;
    },
    { wear: 0 },
  );
  WTEX.G.up = mk(
    (x, y) => {
      if (y <= 13) return [y === 13 ? 0 : 15, y === 12 ? -0.1 : 0.2];
      return mull(x) || 255;
    },
    { wear: 0 },
  );
}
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
  // a club: old dark boards up to a rail, worn plate above, the odd vent
  club: [
    wall(wains, { k: 34, trim: 3, dirt: 0.5 }),
    wall(wains, { k: 35, trim: 3, dirt: 0.5 }),
    wall(vent, { k: 36, dirt: 0.5 }),
  ],
};
const WCACHE = [];
// a plain wall face's panel: picked from the level's set (WV) by cell, side and storey, the same every time it is asked
function wallTex(mx, my, side, st) {
  if (mx < 0 || my < 0 || mx >= MW || my >= MH) return WV.south[4];
  const f = side * 2 + (st > 0 ? 1 : 0),
    k = (my * MW + mx) * 4 + f;
  let t = WCACHE[k];
  if (t) return t;
  const pool = CUR.pool;
  return (WCACHE[k] = pool[(hsh(mx, my, f + 77) * pool.length) | 0]);
}

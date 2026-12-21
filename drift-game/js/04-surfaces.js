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
// the floor copies of a texture (13-walk drawFloors, planeSpan; made the first time a floor or ceiling shows it): sizes
// across (u) and down (v) apart, 64, 32, 16 or 8 each way, in c / s [lu * 4 + lv]. A floor seen at a slant then loses
// detail only along the view, where it crowds, and keeps it across: a lane or seam running away from you stays a line.
// They hang on the texture as rip: { c, s, a, f } (lists of 16), null until made. A texture that shares its colours (c) with
// another, like (a floor tile only shaded darker, 04j-ground), takes like's colour maps and makes only its own relief ones.
// A texel is its block's top-left colour while the block is at most 2 x 2, else the block's commonest colour (the main one
// where none fills 3/4, as blockMip); the relief is the block's mean. Where lit texels (colours 16 up) cover part of a block
// that came out unlit, a holds the lit colour and f how much of the block it covers (0..255; f null where none does):
// the floor dithers that much of it in, so a thin lit line runs on, thinner and fainter, instead of ending
function ripMaps(t, like) {
  const { c, s } = t;
  if (like && like.c === c) return ripRelief(t, like.rip || ripMaps(like));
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
// t's far copies with the colour maps of L (the far copies of a texture with the same colours): only the relief is made
function ripRelief(t, L) {
  const s = t.s,
    R = { c: L.c, s: [s], a: L.a, f: L.f };
  for (let lu = 0; lu < 4; lu++)
    for (let lv = 0; lv < 4; lv++) {
      if (!lu && !lv) continue;
      const bu = 1 << lu,
        bv = 1 << lv,
        nu = 64 >> lu,
        nv = 64 >> lv,
        os = new Int8Array(nu * nv);
      for (let by = 0; by < nv; by++)
        for (let bx = 0; bx < nu; bx++) {
          let sum = 0;
          for (let y = by * bv; y < (by + 1) * bv; y++) for (let i = y * 64 + bx * bu, e = i + bu; i < e; i++) sum += s[i];
          os[by * nu + bx] = Math.round(sum / (bu * bv));
        }
      R.s.push(os);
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
// ----- worn walls: a damaged wall cell keeps its scars where they were made -----
// WEAR[cell] = { marks, ver, hot }, filled by 13p-break: each mark is where rounds struck one face of the cell, in that
// face's texture: { face, f (storey), u, v (texel), n (rounds there) }. A mark grows with every round put into it: a chip,
// then a crater with cracks running off it and a scorched ring, then (from WORN.hole rounds) a hole torn through onto the
// pipes and glowing works inside, glowing hot while the cell vents (hot)
const WORN = { hole: 4, crack: 6 };
// a face's texture with its scars on it (face: side * 2 + 1 for a ray going +x or +y, f: storey), rebuilt when they change
function wornTex(t, wr, face, f) {
  const k = face * 32 + ((f + 8) & 31),
    c = (wr.cache ||= [])[k];
  if (c && c.base === t && c.ver === wr.ver) return c.tex;
  const marks = wr.marks.filter(m => m.face === face && m.f === f),
    grime = (wr.grime || []).filter(m => m.face === face && m.f === f); // a level's painted wear (04g-grime), under the scars
  const tex = marks.length ? wearMarks(t, marks, wr.hot, grime) : grime.length ? grimeTex(t, grime) : t; // (grime alone: a shared copy)
  wr.cache[k] = { base: t, ver: wr.ver, tex };
  return tex;
}
// each colour a step darker for grime (texelPut -2, -3): the cold ramps (white, steel, slate, blue, teal) go down; the
// warm ones (red, orange, yellow, green: paint and hazard bands) stay, since a darkened red reads as rust-brown speckle
const DIMC = [0, 1, 2, 3, 4, 5, 6, 0, 0, 8, 9, 10, 13, 14, 15, 0];
// a painter for a 64 texture's tables: put(x, y, col, ds, ht) sets one texel: a colour (keep it with -1; -2 and -3 take the
// colour one or two steps darker on its ramp, DIMC), how much lighter
// (+) or darker (-), a height (or keep it with -1; a height only ever goes down, except with `flat`, which sets it). In s a
// higher number is darker, so the change is taken off. Off the edge of the texture is left alone
function texelPut(c, s, h) {
  return (x, y, col, ds, ht, flat) => {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x > 63 || y > 63) return;
    const i = y * 64 + x;
    if (col >= 0) c[i] = col;
    else if (col < -1 && c[i] < 16) c[i] = col < -2 ? DIMC[DIMC[c[i]]] : DIMC[c[i]];
    s[i] = Math.max(-127, Math.min(127, s[i] - ds));
    if (h && ht >= 0) h[i] = flat ? ht : Math.min(h[i], ht);
  };
}
// paint scars (and a level's grime, 04g-grime) onto a copy of a 64 texture { c, s, h }, then shrink it again for far walls
function wearMarks(t, marks, hot, grime = []) {
  const c = t.c.slice(),
    s = t.s.slice(),
    h = t.h ? t.h.slice() : null,
    put = texelPut(c, s, h);
  for (const m of grime) grimeMark(m, put, t);
  const dark = (x, y) => {
    const k = c[(y & 63) * 64 + (x & 63)];
    return k < 16 ? NEXT[k] : k;
  };
  for (const m of marks) scorchMark(m, put);
  for (const m of marks) crackMark(m, put);
  for (const m of marks) holeMark(m, put, dark, hot);
  return { ...t, c, s, h, ...shrink(c, s) };
}
// a soot ring round a mark that's taken a few rounds
function scorchMark(m, put) {
  if (m.n < 2) return;
  const r = Math.min(3 + m.n * 1.6, 14);
  for (let y = -r; y <= r; y++)
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d < 1 && hsh(x + 99, y, m.seed) > d * 0.85) put(m.u + x, m.v + y, -1, -(1 - d) * 34, -1);
    }
}
// cracks running out from a mark, more and longer with every round, with a lit edge under each
function crackMark(m, put) {
  const n = Math.min(m.n, WORN.crack);
  for (let j = 0; j < n; j++) {
    let x = m.u,
      y = m.v,
      a = hsh(j, m.seed, 1) * Math.PI * 2;
    const L = 3 + hsh(j, m.seed, 2) * 3 + m.n * 2.5;
    for (let k = 0; k < Math.min(L, 26); k++) {
      a += (hsh(k, j, m.seed + 50) - 0.5) * 0.9;
      x += Math.cos(a);
      y += Math.sin(a);
      put(x, y, 0, -40, 10);
      put(x, y + 1, -1, 26, -1);
    }
  }
}
// the mark itself: a chip knocked out, wider each round; from WORN.hole rounds the middle is torn through onto the works
function holeMark(m, put, dark, hot) {
  const r = Math.min(1.3 + m.n * 0.8, 10),
    hole = m.n >= WORN.hole ? r * 0.75 : 0;
  for (let y = -r - 1; y <= r + 1; y++)
    for (let x = -r - 1; x <= r + 1; x++) {
      const d = Math.hypot(x, y * 1.15) - (hsh(x, y, m.seed + 70) - 0.5) * 1.6,
        X = m.u + x,
        Y = m.v + y;
      if (d > r) {
        if (d < r + 1 && y > 0) put(X, Y, -1, 30, -1); // the lit lower lip
        continue;
      }
      if (d > hole) {
        put(X, Y, dark(X | 0, Y | 0), -30, 40); // the chipped floor
        continue;
      }
      const py = ((Y + 64) % 6) | 0,
        glow = hsh(x, y, m.seed + 80) < (hot ? 0.35 : 0.12);
      if (py < 2)
        put(X, Y, py ? 13 : 12, py ? 6 : 24, 60); // a pipe across the gap
      else if (glow)
        put(X, Y, hot ? 20 : 19, 0, 20); // the works glowing
      else if (x === (m.seed % 5) - 2)
        put(X, Y, 2, 0, 30); // a red wire hanging down
      else put(X, Y, 0, -30, 6);
    }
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
// floors that sound different get their own look (02b-acoustics: FLOORS). dirt: packed earth with grit, stones and a few
// tufts; wood: worn boards; mat: ribbed rubber matting; grate: the open grating plate
const FLOOR_TEX = {
  dirt: [46, 47, 48].map(k =>
    mk(
      (x, y) => {
        const n = vnz(x / 5, y / 5, k, 8),
          sp = hsh(x, y, k + 9);
        if (sp < 0.025) return [6, 0.1]; // a tuft
        if (sp > 0.965) return [15, 0.2]; // a stone
        if (n > 0.64) return [0, 0.25]; // a damp patch
        return [1, -0.4 + (n - 0.5) * 0.5 + (hsh(x, y, k + 3) - 0.5) * 0.3];
      },
      { wear: 0, grain: 0.35, ht: { 1: 0.5, 2: 0.45, 6: 0.7, 15: 0.8 } },
    ),
  ),
  wood: [53, 54].map(k =>
    mk(
      (x, y) => {
        const row = y >> 3,
          off = (row * 11 + k) % 32,
          xb = (x + off) & 31;
        if ((y & 7) === 0) return [0, 0.2]; // the gap between boards
        if (xb === 0) return [1, 0]; // a board's end
        const g = Math.sin((xb + row * 7) * 0.9 + (y & 7) * 0.3 + vnz(xb / 4, row, k, 8) * 4);
        return [g > 0.93 ? 1 : 15, -0.3 + g * 0.08 + (hsh(row, (x + off) >> 5, k) - 0.5) * 0.3];
      },
      { wear: 0.5, grain: 0.12 },
    ),
  ),
  mat: [
    mk((x, y) => ((x & 3) === 0 ? [0, 0.1] : [15, -0.05 + (hsh(x >> 2, y >> 4, 55) - 0.5) * 0.15]), { wear: 0.3, grain: 0.1 }),
  ],
  grate: [FLT[0][2]],
};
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
// a dead lamp's fitting (a level lamp with `dead: true`): the same housing round a dark, dusty lens
const CEIL_LAMP_DEAD = mk(
  (x, y) =>
    beams(x, y, (x, y) => {
      if (x >= 12 && x <= 19 && y >= 9 && y <= 22) return [15, 0.1 + (vnz(x / 3, y / 3, 93) - 0.5) * 0.3];
      if (x >= 10 && x <= 21 && y >= 7 && y <= 24) return [13, -0.2];
      const d = Math.max(Math.abs(x - 15.5), Math.abs(y - 15.5));
      return [14, (d - 10) * 0.08];
    }),
  { seed: 930 },
);
// give a placed prop its model and footprint (half-widths along world x and y for how it's turned, and height);
// false if the model doesn't exist
function fitProp(p) {
  const M = scaledModel(p.m, p.sc);
  if (!M) return false;
  const a = Math.abs(Math.sin(p.fa)) > 0.7;
  p.mm = M;
  p.h = M.Z * M.s;
  p.hx = ((a ? M.X : M.Y) * M.s) / 2;
  p.hy = ((a ? M.Y : M.X) * M.s) / 2;
  if (M.thru) p.hx = p.hy = -1; // a wall fitting or a rug (04e `thru`): no footprint, it blocks no one
  return true;
}
// a prop's model at k times its size (a level's `propScale`, 06-level): a copy made once and shared. The faces are the original's;
// only the voxel size differs, so breaking it (13p) works on the same grid at the new size. The prop keeps its name
const SCALED = {};
function scaledModel(m, k) {
  const M = PROP_M[m];
  if (!k || k === 1 || !M) return M;
  const id = m + "@" + k;
  return (SCALED[id] =
    SCALED[id] || Object.assign(Object.create(M), { s: M.s * k, grid: M.grid && { ...M.grid, s: M.grid.s * k } }));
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
  const up = !flat && UP && (res || 32) < 64;
  return vmodel(g, X, Y, Z, 1 / (res || 32), { grid: { g, X, Y, Z, s: 1 / (res || 32), up } }, up); // the grid: for breaking (13p)
}
const stripes = (a, b) => (x, y, z) => (((x + z) >> 1) & 1 ? a : b); // hazard paint
// the gear closet (16 across, 14 deep, 31 tall): its hollow body, and/or its louvred door across the front (y = 13)
function closetModel(body, door) {
  return model(16, 14, 31, k => {
    if (body) {
      k.bev(0, 15, 0, 12, 0, 30, 15, 1);
      k.box(1, 14, 1, 12, 1, 29, k.E); // hollow: room to stand in
      k.paint(1, 14, 0, 0, 1, 29, 0); // the dark back
      k.box(1, 14, 3, 3, 26, 26, 13); // a hanging rail
      k.box(0, 15, 0, 13, 30, 30, 14);
      k.box(0, 15, 12, 13, 0, 1, 14); // the sill
      k.paint(0, 15, 12, 12, 0, 1, stripes(2, 15));
    }
    if (door) {
      k.box(1, 14, 13, 13, 2, 29, 14);
      for (let z = 6; z <= 25; z += 3) k.box(3, 12, 13, 13, z, z, k.E); // the louvres: gaps to see out through
      k.box(1, 14, 13, 13, 17, 17, 15);
      k.box(12, 13, 13, 13, 14, 16, 13); // the handle
      k.box(3, 6, 13, 13, 27, 28, 12); // a stencilled number plate
    }
  });
}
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
// a stretch of the runners' bar: a cabinet of old hull plate, a worn top that overhangs the customers' side (knees go
// under it) with an elbow-polished front edge, a foot rail, and what's left on it (k: 0 a glass, 1 a cup and a ration
// tin, 2 the cell reader, 3 nothing but rings). 32 wide, the customers at the front (y = 19)
function barCounter(k, items) {
  k.bev(0, 31, 0, 12, 0, 12, 15, 1);
  k.box(1, 30, 1, 12, 0, 1, 0); // kick plate
  for (const [a, b] of [
    [1, 14],
    [17, 30],
  ]) {
    k.box(a, b, 12, 12, 2, 11, 14);
    k.box(a + 1, b - 1, 12, 12, 3, 10, 15); // inset plates
    for (const [x, z] of [
      [a + 1, 3],
      [b - 1, 3],
      [a + 1, 10],
      [b - 1, 10],
    ])
      k.box(x, x, 12, 12, z, z, 13); // rivets
  }
  k.box(15, 16, 12, 12, 1, 12, 0); // the seam between plates
  if (items === 1) k.bev(4, 9, 12, 13, 4, 8, 15, 1); // a welded patch
  k.cylX(15.5, 3.5, 0.9, 0, 31, 13); // the foot rail
  for (const x of [5, 26]) k.box(x, x, 12, 15, 3, 3, 15);
  for (const x of [3, 28]) k.box(x, x, 13, 18, 11, 12, 15); // brackets under the overhang
  k.box(0, 31, 0, 19, 13, 14, 15); // the top: old dark plate
  k.paint(0, 31, 0, 19, 14, 14, (x, y) => (x === 10 || x === 22 ? 0 : hsh(x >> 1, y >> 1, 91 + items) < 0.12 ? 14 : undefined)); // seams and wear
  k.box(0, 31, 19, 19, 13, 14, 13); // the front edge, polished by elbows
  k.box(0, 31, 0, 0, 15, 15, 15); // a lip on the far side
  k.ring(items === 3 ? 9 : 24, 13, 1.4, 2.1, 14, 14, 15); // rings left by cups
  if (items === 0) {
    k.cyl(9, 14, 1.6, 15, 18, 13); // a squat glass, dregs in it
    k.cyl(9, 14, 1.1, 18, 18, 0);
    k.cyl(9, 14, 1.1, 15, 15, 3);
  } else if (items === 1) {
    k.cyl(6, 13, 1.5, 15, 17, 14);
    k.box(7, 7, 13, 13, 16, 16, 15); // a tin cup
    k.bev(18, 21, 11, 14, 15, 16, 14, 1); // a ration tin
    k.box(18, 21, 12, 12, 16, 16, 13);
  } else if (items === 2) {
    k.bev(20, 25, 6, 9, 15, 17, 15, 1); // the cell reader, for paying
    k.box(21, 24, 9, 9, 16, 16, 26);
    k.box(22, 23, 7, 8, 17, 17, 13);
  }
}
// a made-up cursive word for a neon sign (no real script): pen strokes from a small invented alphabet, joined along a
// baseline and run through smooth curves, laid as glowing tube (colour c) on the front of a model (y), from x0 along
// width w, baseline z0, letters h high; a swash under it. seed picks the letters
const NEON_GLYPHS = [
  "0,.2 .15,1.15 .45,1.3 .42,.6 .2,0 .5,.3 .8,.62 1,.1", // the big first letter
  "0,0 .1,.45 .35,.55 .6,.4 .7,0 1,.05",
  "0,.5 .1,.1 .4,0 .8,.15 .9,.5 .95,.05 1,0",
  "0,0 .4,.6 .55,1 .35,1.05 .3,.6 .4,.05 1,.1",
  "0,.3 .3,.5 .7,.45 .8,.15 .5,0 .25,.2 .5,.45 1,.4",
  "0,.45 .3,.1 .5,-.4 .35,-.55 .2,-.3 .6,.05 1,.15",
].map(g => g.split(" ").map(p => p.split(",").map(Number)));
// a word of glowing tubes in the made-up script, from seed0 (a sign's lettering)
function neonScript(k, seed0, x0, w, z0, h, y, c) {
  seed = seed0;
  const word = [NEON_GLYPHS[0]];
  for (let i = 0, n = 4 + ((rnd() * 2) | 0); i < n; i++) word.push(NEON_GLYPHS[1 + ((rnd() * (NEON_GLYPHS.length - 1)) | 0)]);
  const gw = w / (word.length + 0.6),
    pts = [];
  word.forEach((g, i) => {
    const wide = i ? gw : gw * 1.6,
      at = i ? gw * (i + 0.6) : 0;
    for (const [u, v] of g) pts.push([x0 + at + u * wide, z0 + v * h]);
  });
  pts.push([x0 + w * 0.98, z0 - h * 0.2], [x0 + w * 0.5, z0 - h * 0.32], [x0 + w * 0.1, z0 - h * 0.18]); // the swash back under it
  neonTube(k, pts, y, c);
}
// a glowing tube along points (x, z), smoothed through them (Catmull-Rom), two voxels wide
function neonTube(k, pts, y, c) {
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.05) {
      const f = (a, b, c2, d) =>
          0.5 * (2 * b + (c2 - a) * t + (2 * a - 5 * b + 4 * c2 - d) * t * t + (3 * b - a - 3 * c2 + d) * t * t * t),
        x = Math.round(f(p0[0], p1[0], p2[0], p3[0])),
        z = Math.round(f(p0[1], p1[1], p2[1], p3[1]));
      k.box(x, x + 1, y, y, z, z, c);
    }
  }
}
// a round club table on one foot (top at 10/32, sitting height), what's left on it: items 0 a little shaded lamp and
// two glasses, 1 a bottle, a glass and an ashtray with a cigarette smouldering
function clubTable(k, items) {
  k.cyl(10, 10, 4, 0, 0, 15);
  k.cyl(10, 10, 1.2, 1, 8, 14);
  k.cyl(10, 10, 9.6, 9, 9, 15);
  k.cyl(10, 10, 9.2, 10, 10, 14);
  k.ring(10, 10, 8.6, 9.6, 10, 10, 15);
  if (items === 0) {
    k.cyl(8, 9, 1.4, 11, 11, 15); // the lamp: a foot, a stem and a low shade glowing through
    k.cyl(8, 9, 0.6, 12, 14, 0);
    k.cyl(8, 9, 2.6, 15, 16, 2);
    k.cyl(8, 9, 2, 14, 14, 20);
    for (const [x, y] of [
      [13, 12],
      [6, 14],
    ]) {
      k.cyl(x, y, 1.1, 11, 13, 13);
      k.cyl(x, y, 0.8, 11, 12, 3);
    }
  } else {
    k.cyl(12, 7, 1.5, 11, 16, 7); // a bottle, its neck, a cap
    k.cyl(12, 7, 0.7, 17, 18, 7);
    k.cyl(12, 7, 0.7, 19, 19, 2);
    k.cyl(7, 12, 1.1, 11, 13, 13);
    k.cyl(7, 12, 0.8, 11, 12, 3);
    k.ring(13, 13, 1, 2, 11, 11, 15); // the ashtray
    k.box(14, 15, 13, 13, 11, 11, 12);
    k.box(15, 15, 13, 13, 11, 11, 19);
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
  // a low footlocker with a hinged lid, two straps and a lit latch: a chest to store things in (18g)
  chest: model(28, 14, 12, k => {
    k.bev(0, 27, 0, 13, 0, 8, 14, 1);
    k.bev(0, 27, 0, 13, 9, 11, 15, 1); // the lid
    k.box(1, 26, 1, 12, 8, 8, 0); // the seam under it
    for (const x of [4, 22]) k.box(x, x + 1, 0, 13, 0, 11, 13); // straps
    k.box(12, 15, 13, 13, 5, 9, 13); // the latch, its light on
    k.box(13, 14, 13, 13, 7, 7, 4);
    for (const x of [0, 27]) k.box(x, x, 5, 8, 6, 7, 12); // handles at the ends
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
  // a tall gear closet with a louvred door, deep enough to stand in (a cutscene hides someone in it: 18r); its open
  // body and its door on their own, for a door swinging open
  closet: closetModel(true, true),
  closetOpen: closetModel(true, false),
  closetDoor: closetModel(false, true),
  // the runner's helm seat: a pedestal, a padded seat and a high back with a headrest, an orange harness, a flight
  // stick on the right arm and a throttle on the left, their buttons lit (the pilot faces the front, y = Y-1)
  pilotseat: model(20, 22, 32, k => {
    k.cyl(10, 9, 5, 0, 1, 15);
    k.cyl(10, 9, 2.4, 2, 2, 14);
    // the seat: its top at 6/32, 0.42 m, where a seated body's hips sit, and its front edge short of the knees, so the
    // shins hang clear of it (ANIMATION.md)
    k.bev(3, 16, 3, 14, 3, 5, 8, 2);
    k.paint(4, 15, 4, 13, 5, 5, 9);
    k.bev(3, 16, 0, 4, 5, 27, 8, 2); // the back
    for (const z of [14, 18, 22]) k.paint(4, 15, 4, 4, z, z, 9);
    k.bev(5, 14, 0, 3, 27, 31, 15, 1); // the headrest
    k.paint(6, 13, 3, 3, 28, 30, 14);
    for (const x of [6, 13]) k.box(x, x, 4, 4, 12, 26, 3); // the harness straps
    k.box(6, 13, 4, 4, 17, 17, 3);
    k.box(9, 10, 4, 4, 16, 18, 13); // its buckle
    for (const x of [0, 17]) k.bev(x, x + 2, 3, 16, 6, 8, 14, 1); // the arms, at a seated elbow's height
    k.cyl(18.5, 13, 1, 9, 13, 15); // the stick, its trigger lit
    k.box(18, 19, 12, 12, 13, 14, 13);
    k.box(18, 18, 14, 14, 12, 12, 18);
    k.box(19, 19, 12, 12, 14, 14, 20);
    k.box(0, 2, 10, 14, 9, 10, 15); // the throttle in its slot
    k.box(1, 1, 11, 11, 10, 13, 14);
    k.box(0, 2, 11, 11, 13, 14, 13);
    k.box(0, 0, 13, 13, 9, 9, 27);
  }),
  // the flight console under the runner's glass: a slanted desk of screens (a scanner in the middle, systems either
  // side), rows of keys, a throttle quadrant and switch banks, a lip along the front; the pilot sits at the front
  flightdash: model(64, 18, 22, k => {
    k.bev(0, 63, 4, 17, 0, 11, 15, 1);
    k.box(1, 62, 5, 16, 0, 0, 0);
    for (let x = 3; x <= 60; x += 3) k.box(x, x, 17, 17, 2, 9, 0); // vents along the base
    k.bev(0, 63, 6, 17, 11, 12, 14, 1);
    k.box(0, 63, 17, 17, 12, 13, 13); // the lip
    // the slanted face rising toward the glass, with its screens
    for (let z = 13; z <= 21; z++) {
      const y0 = 15 - Math.round((z - 13) * 1.4);
      k.box(1, 62, Math.max(0, y0 - 2), y0, z, z, 15);
      if (z >= 14 && z <= 20) {
        const scan = (x, c) => k.box(x, x, y0 + 1, y0 + 1, z, z, c);
        for (let x = 24; x <= 39; x++) {
          const d = Math.hypot(x - 31.5, (z - 17) * 2.2);
          scan(x, d < 1.2 ? 28 : Math.abs(d - 5) < 0.5 || Math.abs(d - 2.7) < 0.4 ? 27 : (x + z) % 7 === 0 ? 26 : 23);
        }
        for (let x = 6; x <= 19; x++) scan(x, z === 15 || z === 18 ? 27 : x < 6 + ((z * 5) % 13) ? 26 : 24);
        for (let x = 44; x <= 57; x++) scan(x, (x * 3 + z * 5) % 11 < 2 ? 20 : z % 2 ? 24 : 23);
      }
    }
    for (const [a, b] of [
      [5, 20],
      [23, 40],
      [43, 58],
    ]) {
      k.box(a, b, 4, 4, 14, 21, 14); // the screens' bezels
      k.box(a, b, 4, 4, 21, 21, 13);
    }
    for (let x = 4; x <= 59; x += 2)
      for (let y = 9; y <= 13; y += 2) if (x < 22 || x > 41) k.box(x, x, y, y, 13, 13, (x * 7 + y) % 9 === 0 ? 20 : 13); // keys
    // the throttle quadrant in the middle, two levers forward
    k.bev(26, 37, 9, 15, 13, 14, 14, 1);
    for (const x of [29, 34]) {
      k.box(x, x, 10, 10, 14, 18, 15);
      k.box(x - 1, x + 1, 10, 11, 18, 19, 3);
    }
    for (let x = 27; x <= 36; x += 3) k.box(x, x, 14, 14, 14, 14, x % 2 ? 18 : 22); // its warning lamps
  }),
  // a galley along a bulkhead: cupboards under a steel worktop, a cooker with two rings glowing, a kettle and cups, a
  // rack of tins, wall cupboards over it and a light strip under them
  galley: model(60, 14, 36, k => {
    k.bev(0, 59, 0, 11, 0, 14, 14, 1);
    k.box(1, 58, 1, 11, 0, 0, 0);
    for (let x = 2; x < 56; x += 11) {
      k.box(x, x + 9, 12, 12, 2, 13, 15); // doors with a handle each
      k.box(x + 1, x + 8, 12, 12, 3, 12, 14);
      k.box(x + 7, x + 7, 13, 13, 9, 11, 13);
    }
    k.box(0, 59, 0, 13, 15, 16, 13); // the worktop
    k.box(3, 17, 2, 11, 17, 17, 15); // the cooker, its rings hot
    for (const x of [7, 14]) {
      k.ring(x, 7, 1.6, 2.8, 17, 17, 19);
      k.box(x, x, 7, 7, 17, 17, 18);
    }
    k.box(4, 16, 12, 12, 13, 14, 15);
    for (const x of [5, 9, 13]) k.box(x, x, 13, 13, 14, 14, 20);
    k.cyl(27, 6, 2.6, 17, 22, 13); // the kettle
    k.cyl(27, 6, 1.2, 23, 23, 15);
    k.box(30, 30, 5, 7, 18, 21, 15);
    k.box(24, 24, 6, 6, 20, 21, 15);
    for (const x of [35, 39]) k.cyl(x, 9, 1.3, 17, 19, x === 35 ? 7 : 3); // cups
    k.bev(44, 57, 1, 6, 17, 20, 15, 1); // a rack of tins
    for (let x = 45; x <= 56; x += 3) k.cyl(x + 1, 4, 1.2, 21, 23, [3, 13, 6, 4][(x >> 1) % 4]);
    k.box(0, 59, 0, 1, 17, 26, 15); // the splashback
    k.bev(0, 59, 0, 8, 27, 35, 14, 1); // wall cupboards
    for (let x = 2; x < 56; x += 11) {
      k.box(x, x + 9, 9, 9, 28, 34, 15);
      k.box(x + 1, x + 8, 9, 9, 29, 33, 14);
      k.box(x + 7, x + 7, 10, 10, 29, 30, 13);
    }
    k.box(2, 57, 7, 7, 26, 26, 28); // the light strip under them
  }),
  // the mess table bolted to the deck: a steel top with a raised rim on one heavy leg, two trays, cups, a tin and a
  // hand lamp, a deck of worn cards
  messtable: model(48, 24, 16, k => {
    k.bev(18, 29, 8, 15, 0, 1, 15, 1);
    k.box(21, 26, 10, 13, 2, 11, 14);
    k.bev(0, 47, 0, 23, 12, 13, 14, 2); // the top
    k.paint(2, 45, 2, 21, 13, 13, 13);
    for (const [x, y] of [
      [6, 4],
      [30, 14],
    ]) {
      k.box(x, x + 9, y, y + 5, 14, 14, 15); // a tray with food on it
      k.box(x + 1, x + 4, y + 1, y + 4, 15, 15, 3);
      k.box(x + 6, x + 8, y + 1, y + 3, 15, 15, 6);
    }
    k.cyl(20, 6, 1.4, 14, 16, 7); // cups
    k.cyl(42, 18, 1.4, 14, 16, 13);
    k.cyl(26, 17, 1.8, 14, 15, 4); // a tin
    k.box(36, 39, 4, 6, 14, 15, 15); // the hand lamp, on
    k.box(39, 39, 5, 5, 14, 14, 20);
    for (let i = 0; i < 4; i++) k.box(12 + i, 15 + i, 15 + i, 17 + i, 14, 14, i & 1 ? 12 : 13); // cards
  }),
  // two bunks stacked in a steel frame: mattresses, rumpled blankets and pillows, a ladder at the foot, a privacy
  // curtain half drawn on the top one, a warm reading lamp on each
  bunks: model(44, 20, 42, k => {
    for (const x of [0, 42]) for (const y of [0, 17]) k.box(x, x + 1, y, y + 2, 0, 41, 15); // the posts
    for (const z of [5, 22]) {
      k.bev(0, 43, 0, 19, z, z + 2, 14, 1); // the frame
      k.bev(2, 41, 1, 18, z + 3, z + 5, 13, 1); // the mattress
      k.bev(12, 41, 1, 18, z + 5, z + 7, z === 5 ? 9 : 7, 1); // the blanket, rumpled
      for (let x = 14; x < 40; x += 5) k.box(x, x + 1, 2, 17, z + 7, z + 7, z === 5 ? 8 : 6);
      k.ball(6, 9, z + 7, 4.5, 6.5, 2, 12); // the pillow
      k.box(1, 3, 0, 0, z + 9, z + 11, 15); // the reading lamp
      k.box(2, 2, 1, 1, z + 9, z + 10, 20);
    }
    k.box(0, 43, 0, 0, 0, 41, 15); // the back panel
    k.box(0, 43, 0, 43, 39, 41, 14); // the top
    for (let z = 3; z <= 26; z += 5) k.box(38, 41, 19, 19, z, z, 15); // the ladder's rungs
    for (const x of [37, 42]) k.box(x, x, 19, 19, 0, 30, 15);
    for (let x = 2; x <= 20; x++) k.box(x, x, 19, 19, 25, 38, x % 3 ? 15 : 0); // the curtain, half drawn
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
  barA: model(32, 20, 19, k => barCounter(k, 0)),
  barB: model(32, 20, 19, k => barCounter(k, 1)),
  barC: model(32, 20, 19, k => barCounter(k, 2)),
  barD: model(32, 20, 19, k => barCounter(k, 3)),
  // a bar stool: a weighted foot, a post, a ring to rest your boots on, a round seat patched with tape (top at 9/32)
  stool: model(12, 12, 9, k => {
    k.cyl(6, 6, 4.4, 0, 0, 15);
    k.cyl(6, 6, 3.4, 1, 1, 14);
    k.cyl(6, 6, 1, 1, 7, 14);
    k.ring(6, 6, 3.4, 4.3, 3, 3, 13);
    for (const [x, y] of [
      [6, 2],
      [6, 9],
      [2, 6],
      [9, 6],
    ])
      k.box(Math.min(x, 6), Math.max(x, 6), Math.min(y, 6), Math.max(y, 6), 3, 3, 15);
    k.cyl(6, 6, 3.6, 7, 8, 8);
    k.ring(6, 6, 3, 3.7, 7, 7, 15);
    k.box(4, 7, 5, 6, 8, 8, 13); // tape over a split
  }),
  // a low stool for the band: a post on a weighted foot, a round padded seat with its top at 6/32 (0.42 m, where a
  // seated body's hips sit: ANIMATION.md)
  stoolLow: model(12, 12, 6, k => {
    k.cyl(6, 6, 4, 0, 0, 15);
    k.cyl(6, 6, 1, 1, 3, 14);
    k.cyl(6, 6, 3.4, 4, 5, 8);
    k.ring(6, 6, 2.8, 3.5, 4, 4, 15);
  }),
  // a pendant lamp hung on its cord from a 1.6-high ceiling: a cut-down canister for a shade, a cage under it, the
  // bulb glowing amber inside (the bar's one warm light; its glow and pool are the level's lamp at z 1.0)
  pendant: model(10, 10, 52, k => {
    k.box(5, 5, 5, 5, 37, 51, 0);
    k.cyl(5, 5, 1.6, 36, 37, 15);
    for (let z = 31; z <= 35; z++) k.ring(5, 5, 1 + (35 - z) * 0.45, 2 + (35 - z) * 0.45, z, z, z === 31 ? 14 : 15);
    k.cyl(5, 5, 1.3, 31, 33, 20);
    for (const [x, y] of [
      [2, 5],
      [8, 5],
      [5, 2],
      [5, 8],
    ])
      k.box(x, x, y, y, 28, 30, 0);
    k.ring(5, 5, 2.5, 3.4, 28, 28, 0);
  }),
  // behind the bar under the window: a low cabinet as high as the sill, its top crowded with flasks, tins and a still
  backbar: model(32, 12, 20, k => {
    k.bev(0, 31, 0, 11, 0, 10, 15, 1);
    for (const x of [1, 11, 21]) {
      k.box(x, x + 9, 11, 11, 2, 9, 14);
      k.box(x + 4, x + 5, 11, 11, 6, 6, 13);
    }
    k.box(0, 31, 0, 11, 10, 10, 14);
    seed = 23;
    for (let x = 2; x < 17; x += 2 + ((rnd() * 2) | 0)) {
      const h = 3 + ((rnd() * 5) | 0),
        c = [7, 6, 9, 13, 15, 4, 2][(rnd() * 7) | 0],
        y = 3 + ((rnd() * 6) | 0);
      k.cyl(x, y, 1 + rnd() * 0.6, 11, 10 + h, c);
      k.cyl(x, y, 0.6, 11 + h, 11 + h, 15);
    }
    k.cyl(24, 6, 3, 11, 17, 14); // the still: a pot, a coil, a gauge
    k.cyl(24, 6, 1.8, 18, 18, 15);
    k.box(27, 30, 6, 6, 16, 16, 13);
    for (let z = 11; z <= 15; z += 2) k.ring(29, 6, 1, 1.8, z, z, 13);
    k.box(22, 23, 9, 9, 13, 14, 19);
  }),
  // the stranger's package (the opening, 18n): a small parcel about a forearm long, wrapped in dark brown cloth with
  // one strap of pale cord round it and a red seal on the strap. Drawn a step darker (dk, drawVox) so it stays brown
  package: model(
    9,
    6,
    4,
    k => {
      k.bev(0, 8, 0, 5, 0, 3, 3, 1);
      k.box(0, 8, 0, 5, 0, 0, 15); // the cloth folded under
      k.box(5, 5, 0, 5, 0, 4, 13); // the strap
      k.box(5, 5, 2, 3, 4, 4, 2); // the seal
    },
    64,
  ),
  // the club (runners' deck): a low stage of old boards, a heavy drape behind the band, booths, round tables and chairs,
  // the band's keyboard, upright bass, drums and amp, a mic stand, the lamps rigged over the stage and the neon signs.
  // The stage: boards on a dark skirt, a worn brass lip along the front (4/32 high: the band stand up on it, cast up)
  riser: model(120, 64, 4, k => {
    k.box(0, 119, 0, 63, 0, 3, 15);
    k.paint(0, 119, 0, 63, 3, 3, (x, y) => (x % 10 === 0 ? 0 : hsh((x / 10) | 0, y >> 3, 7) < 0.25 ? 1 : 14)); // the boards
    k.box(0, 119, 63, 63, 0, 2, 0);
    k.box(0, 119, 63, 63, 3, 3, 4);
  }),
  // a long drape hung behind the band: deep folds of dark red cloth from a rail
  drape: model(72, 4, 50, k => {
    for (let x = 0; x < 72; x++) {
      const f = Math.sin(x * 0.55) + 0.4 * Math.sin(x * 1.7),
        d = f > 0.3 ? 1 : f > -0.4 ? 2 : 3;
      k.box(x, x, 0, d, 0, 47, f > 0.9 ? 2 : f > -0.2 ? 1 : 0);
    }
    k.box(0, 71, 0, 3, 48, 49, 15);
  }),
  // a booth: a high padded back and a long seat in worn dark-red cloth, buttoned, on a dark frame (seat top at 6/32,
  // 0.42 m: the height a seated body's hips sit at, ANIMATION.md)
  booth: model(44, 16, 26, k => {
    k.box(0, 43, 0, 15, 0, 3, 15);
    k.box(1, 42, 2, 15, 4, 5, 1);
    k.box(1, 42, 15, 15, 4, 4, 2);
    k.box(0, 43, 0, 3, 4, 25, 15);
    k.box(1, 42, 3, 4, 8, 24, 1);
    k.paint(1, 42, 4, 4, 8, 24, (x, y, z) => (x % 6 === 3 && z % 6 === 2 ? 0 : (x + z) % 7 === 0 ? 2 : undefined)); // buttons, wear
    k.box(0, 43, 0, 4, 25, 25, 14);
    for (const x of [0, 43]) k.box(x, x, 0, 15, 0, 25, 15);
  }),
  rtableA: model(20, 20, 17, k => clubTable(k, 0)),
  rtableB: model(20, 20, 20, k => clubTable(k, 1)),
  // a small chair: thin legs, a round seat (top at 6/32, 0.42 m: where a seated body's hips sit), a low bent back (the
  // front, y 9, faces the table)
  chair: model(10, 10, 16, k => {
    for (const [x, y] of [
      [2, 2],
      [7, 2],
      [2, 7],
      [7, 7],
    ])
      k.box(x, x, y, y, 0, 4, 15);
    k.cyl(5, 5, 4.2, 4, 5, 14);
    k.box(2, 7, 0, 0, 6, 13, 15);
    k.box(1, 8, 0, 1, 11, 13, 14);
  }),
  // an old electric keyboard on a cross stand, the keys along its front, a dial or two lit
  keys: model(34, 12, 13, k => {
    k.box(4, 5, 4, 7, 0, 8, 15);
    k.box(28, 29, 4, 7, 0, 8, 15);
    k.box(4, 29, 5, 6, 3, 3, 14);
    k.bev(0, 33, 0, 11, 9, 11, 15, 1);
    k.box(1, 32, 7, 11, 11, 11, 12);
    for (let x = 2; x < 32; x += 2) if (x % 14 !== 6) k.box(x, x, 7, 9, 12, 12, 0); // the black keys
    k.box(1, 32, 0, 5, 12, 12, 14);
    k.box(3, 4, 2, 2, 12, 12, 20);
    k.box(8, 8, 2, 2, 12, 12, 18);
    k.box(26, 30, 0, 2, 12, 12, 0);
    k.box(1, 32, 0, 1, 12, 17, 15); // the back panel, a slot of vents in it
    for (let x = 5; x < 29; x += 3) k.box(x, x, 0, 0, 14, 15, 0);
  }),
  // an upright bass, nearly as tall as its player, stood on its pin (fine scale)
  bass: model(
    18,
    10,
    50,
    k => {
      k.cyl(9, 5, 0.6, 0, 3, 13);
      k.ell(9, 5, z => (z < 18 ? 7 - Math.abs(z - 11) * 0.12 : z < 22 ? 5.6 : 5.8 - Math.abs(z - 27) * 0.18), 0.5, 4, 32, 3);
      k.paint(0, 17, 0, 9, 4, 32, (x, y, z) =>
        y >= 8
          ? (z === 19 || z === 20) && Math.abs(x - 9) > 2
            ? 0
            : x === 6 || x === 12
              ? z > 14 && z < 25
                ? 0
                : 3
              : 3
          : y < 2
            ? 1
            : undefined,
      );
      k.box(8, 9, 8, 9, 32, 46, 0);
      k.ball(9, 8, 47, 1.6, 1.6, 1.8, 3);
      for (const x of [8, 9]) k.box(x, x, 9, 9, 8, 44, 13);
      k.box(7, 10, 9, 9, 10, 11, 0);
    },
    64,
  ),
  // a small drum kit: the kick drum lying on its side facing out, a snare, a floor tom, a hi-hat and a ride cymbal
  drums: model(30, 22, 20, k => {
    k.cylY(15, 6, 6, 12, 21, 2);
    k.cylY(15, 6, 5.2, 21, 21, 13);
    k.cylY(15, 6, 1.4, 21, 21, 15);
    k.cyl(7, 15, 3.4, 8, 10, 13);
    k.cyl(7, 15, 3.4, 11, 11, 12);
    k.box(7, 7, 15, 15, 0, 7, 15);
    k.cyl(23, 14, 3.8, 0, 9, 2);
    k.cyl(23, 14, 3.8, 10, 10, 12);
    k.box(2, 2, 8, 8, 0, 14, 15);
    k.cyl(2, 8, 3.4, 14, 14, 4);
    k.cyl(2, 8, 3.4, 15, 15, 3);
    k.box(27, 27, 8, 8, 0, 17, 15);
    k.cyl(27, 8, 4.4, 18, 18, 4);
    k.cyl(15, 12, 2.6, 13, 15, 2); // a rack tom on the kick
  }),
  // an amp: a grille cloth front, a dial lit red
  amp: model(16, 10, 18, k => {
    k.bev(0, 15, 0, 9, 0, 17, 15, 1);
    k.box(2, 13, 9, 9, 2, 13, 0);
    k.paint(2, 13, 9, 9, 2, 13, (x, y, z) => ((x + z) % 3 ? undefined : 15));
    k.box(2, 13, 9, 9, 15, 16, 14);
    k.box(12, 12, 9, 9, 15, 15, 18);
  }),
  // a mic stand: a heavy round foot, a thin pole, the mic on its clip
  mic: model(8, 8, 26, k => {
    k.cyl(4, 4, 3, 0, 0, 15);
    k.box(4, 4, 4, 4, 1, 21, 13);
    k.box(4, 4, 4, 6, 21, 21, 13);
    k.cyl(4, 6.5, 1, 21, 24, 0);
    k.ring(4, 6.5, 0.6, 1.2, 23, 23, 13);
  }),
  // lamps rigged over the stage on a bar hung from the ceiling: three cans pointing down, their lenses lit
  rig: model(72, 8, 52, k => {
    k.box(0, 71, 3, 4, 48, 49, 15);
    for (const x of [8, 63]) k.box(x, x, 4, 4, 49, 51, 0);
    for (const x of [14, 36, 58]) {
      k.box(x, x, 4, 4, 45, 47, 14);
      k.cyl(x, 4, 2.6, 39, 44, 0);
      k.ring(x, 4, 2, 2.8, 39, 39, 15);
      k.cyl(x, 4, 1.8, 38, 38, 20);
    }
  }),
  // a neon sign on a wall: a word in a made-up script in glowing tube, on a dark rail, high up (seed 3)
  neon: model(60, 3, 46, k => {
    k.box(2, 57, 0, 0, 33, 34, 0);
    for (const x of [8, 50]) k.box(x, x, 0, 1, 32, 44, 0);
    neonScript(k, 3, 4, 50, 34, 9, 2, 18);
  }),
  // a small neon sign: a made-up mark, a cup tipped under a crescent, in warm tube
  neonB: model(20, 3, 44, k => {
    k.box(9, 10, 0, 0, 30, 43, 0);
    neonTube(
      k,
      [
        [3, 38],
        [5, 33],
        [10, 31],
        [15, 33],
        [17, 38],
      ],
      2,
      19,
    );
    neonTube(
      k,
      [
        [5, 38],
        [15, 38],
      ],
      2,
      19,
    );
    neonTube(
      k,
      [
        [7, 41],
        [10, 43],
        [14, 42],
        [11, 41],
        [9, 40],
      ],
      2,
      20,
    );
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
// things that leave no dark patch on the deck under them (bakeLight): a lamp hanging overhead, a slim stool, the bar
// (its top overhangs where people sit, and they would take the dark patch for their own light), the stage and what
// hangs over it or on a wall, thin stands and chairs
for (const m of ["pendant", "stool", "barA", "barB", "barC", "barD", "riser", "rig", "neon", "neonB", "mic", "chair", "drape"])
  PROP_M[m].noShadow = true;
PROP_M.package.dk = 2.5;
PROP_M.package.vmin = 1.7;
// is a standing prop within r of (x, y)
function propAt(x, y, r) {
  for (const p of PROPS) if (!p.gone && Math.abs(x - p.x) < p.hx + r && Math.abs(y - p.y) < p.hy + r) return true;
  return false;
}

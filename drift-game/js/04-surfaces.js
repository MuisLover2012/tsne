// ===== surfaces: wall, floor and ceiling textures; the props placed in levels are in 04-props =====
// 32px textures with a baked shading layer (soft gradients, grime, rounded pipes), height maps, worn walls, lamps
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
// the smaller copies of a 64 texture, for far surfaces: c2 (32), c3 (16) and c4 (8), each texel the colour and shade that
// match what its block looks like together (farTexel). mc / ms list the four sizes, largest first
function shrink(c, s) {
  const main = mainTexel(c),
    [c2, s2] = blockMip(c, s, 2, main),
    [c3, s3] = blockMip(c, s, 4, main),
    [c4, s4] = blockMip(c, s, 8, main);
  return { c2, s2, c3, s3, c4, s4, mc: [c, c2, c3, c4], ms: [s, s2, s3, s4], rip: null };
}
// how a far texel stands for its block. line: how much more the texels that differ from the texture's main colour count (seams,
// rims and rails), so a thin line far off stays a line, a little softer, instead of dropping out until you come close.
// li: the shade the colours are compared at. main: how much worse the main colour may fit and still be taken, so a line keeps one colour. lit: a glowing colour takes the texel from this much of the block up
const FAR = { line: 3, li: 9, lit: 0.3, main: 24 };
const FAR_N = new Uint16Array(256), // how often each colour is in the block, and FAR_L which ones are
  FAR_L = new Uint8Array(64),
  FARK = { c: 0, k: 0 }; // farTexel's answer: the colour, and how much darker to draw it (in relief units)
// the brightness of palette colour c at shade step li of 41
const farLum = (c, li) => {
  const i = 16 + c * NL + li;
  return XRGB[i * 3] * 0.3 + XRGB[i * 3 + 1] * 0.55 + XRGB[i * 3 + 2] * 0.15;
};
// the commonest colour of a texture
function mainTexel(c) {
  MIPG.fill(0);
  let main = 0;
  for (let i = 0; i < 4096; i++) if (++MIPG[c[i]] > MIPG[main]) main = c[i];
  return main;
}
// the colour and shade (into FARK) that look like the bu x bv block of texture c at (x0, y0): of the block's own colours the one that
// comes nearest its mean, darkened or lightened to its brightness. unlit: leave glowing texels out unless they fill it (the floors dither those in)
function farTexel(c, main, x0, y0, bu, bv, unlit) {
  const n = bu * bv,
    first = c[y0 * 64 + x0];
  let nd = 0,
    lit = 0,
    litC = 0,
    holes = 0;
  for (let y = y0; y < y0 + bv; y++)
    for (let i = y * 64 + x0, e = i + bu; i < e; i++) {
      const k = c[i];
      if (!FAR_N[k]++) FAR_L[nd++ & 63] = k;
      if (k >= 250) holes++;
      else if (k >= 16) (lit++, (litC = k));
    }
  FARK.c = first;
  FARK.k = 0;
  if (nd > 1) {
    if (holes * 2 >= n || lit >= n * (unlit ? 0.75 : FAR.lit)) {
      // a hole or a light: whichever special colour there is most of
      let best = holes * 2 >= n ? 255 : litC,
        m = 0;
      for (let q = 0; q < nd; q++)
        if (FAR_L[q] >= (holes * 2 >= n ? 250 : 16) && FAR_N[FAR_L[q]] > m) ((m = FAR_N[FAR_L[q]]), (best = FAR_L[q]));
      FARK.c = best;
    } else {
      let r = 0,
        g = 0,
        b = 0,
        w = 0;
      for (let q = 0; q < nd; q++) {
        const k = FAR_L[q];
        if (k >= 16) continue;
        const f = FAR_N[k] * (k === main ? 1 : FAR.line),
          i = (16 + k * NL + FAR.li) * 3;
        r += XRGB[i] * f;
        g += XRGB[i + 1] * f;
        b += XRGB[i + 2] * f;
        w += f;
      }
      r /= w;
      g /= w;
      b /= w;
      const lum = r * 0.3 + g * 0.55 + b * 0.15;
      let err = 1e9;
      for (let q = 0; q < nd; q++) {
        const k = FAR_L[q];
        if (k >= 16) continue;
        let li = FAR.li;
        while (li < NL - 1 && farLum(k, li + 1) >= lum) li++;
        while (li > 3 && farLum(k, li) < lum) li--;
        const i = (16 + k * NL + li) * 3,
          d = Math.abs(XRGB[i] - r) + Math.abs(XRGB[i + 1] - g) + Math.abs(XRGB[i + 2] - b) - (k === main ? FAR.main : 0);
        if (d < err) ((err = d), (FARK.c = k), (FARK.k = (li - FAR.li) / 8 / RELIEF));
      }
    }
  }
  for (let q = 0; q < nd; q++) FAR_N[FAR_L[q]] = 0;
}
const clampByte = v => Math.max(-127, Math.min(127, Math.round(v)));
const MIPG = new Uint16Array(256);
// one far copy of a 64 texture: a texel per b x b block, its colour (farTexel) and its mean relief with the colour's own darkening
function blockMip(c, s, b, main) {
  const n = 64 / b,
    oc = new Uint8Array(n * n),
    os = new Int8Array(n * n);
  for (let by = 0; by < n; by++)
    for (let bx = 0; bx < n; bx++) {
      let sum = 0;
      for (let y = by * b; y < by * b + b; y++) for (let i = y * 64 + bx * b, e = i + b; i < e; i++) sum += s[i];
      farTexel(c, main, bx * b, by * b, b, b);
      oc[by * n + bx] = FARK.c;
      os[by * n + bx] = clampByte(sum / (b * b) + FARK.k);
    }
  return [oc, os];
}
// the floor copies of a texture (13-walkview drawFloors, planeSpan; made the first time a floor or ceiling shows it): sizes
// across (u) and down (v) apart, 64, 32, 16 or 8 each way, in c / s [lu * 4 + lv]. A floor seen at a slant then loses
// detail only along the view, where it crowds, and keeps it across: a lane or seam running away from you stays a line.
// They hang on the texture as rip: { c, s, a, f, k } (lists of 16), null until made. A texture that shares its colours (c) with
// another, like (a floor tile only shaded darker, 04j-ground), takes like's colour maps and makes only its own relief ones.
// A texel is what its block looks like together (farTexel); k keeps how much darker its colour is drawn for that, on top of
// the block's mean relief. Where lit texels (colours 16 up) cover part of a block
// that came out unlit, a holds the lit colour and f how much of the block it covers (0..255; f null where none does):
// the floor dithers that much of it in, so a thin lit line runs on, thinner and fainter, instead of ending
function ripMaps(t, like) {
  const { c, s } = t;
  if (like && like.c === c) return ripRelief(t, like.rip || ripMaps(like));
  const main = mainTexel(c),
    R = { c: [c], s: [s], a: [c], f: [null], k: [null] };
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
        ok = new Float32Array(nu * nv);
      let lit = false;
      for (let by = 0; by < nv; by++)
        for (let bx = 0; bx < nu; bx++) {
          const y0 = by * bv,
            x0 = bx * bu;
          let sum = 0, // the relief's, and the lit texels
            nl = 0,
            lc = 0;
          for (let y = y0; y < y0 + bv; y++)
            for (let i = y * 64 + x0, e = i + bu; i < e; i++) {
              sum += s[i];
              if (c[i] >= 16) ((nl += 1), (lc = c[i]));
            }
          farTexel(c, main, x0, y0, bu, bv, true);
          const k = FARK.c;
          const o = by * nu + bx;
          oc[o] = k;
          ok[o] = FARK.k;
          os[o] = clampByte(sum / (bu * bv) + FARK.k);
          if (k < 16 && nl) ((oa[o] = lc), (of[o] = Math.round((255 * nl) / (bu * bv))), (lit = true));
        }
      R.c.push(oc);
      R.s.push(os);
      R.a.push(oa);
      R.f.push(lit ? of : null);
      R.k.push(ok);
    }
  return (t.rip = R);
}
// t's far copies with the colour maps of L (the far copies of a texture with the same colours): only the relief is made
function ripRelief(t, L) {
  const s = t.s,
    R = { c: L.c, s: [s], a: L.a, f: L.f, k: L.k };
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
          os[by * nu + bx] = clampByte(sum / (bu * bv) + L.k[lu * 4 + lv][by * nu + bx]);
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
  const t = mk(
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
  if (o.up) t.up = o.up;
  if (o.low) t.low = true; // (something at hand height, never on the storeys above)
  return t;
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
// a pipe that comes out of the wall through a flange, runs along under the trim and goes back in, with a control box on its
// cable, over plates of the wall's own kind (`on`)
const conduitOn = on => (x, y) => {
  const end = Math.min(x, 31 - x);
  if (end < 5 && y >= 4 && y <= 10) {
    if (end < 1) return on(x, y);
    if (end === 1 || y === 10) return [0, 0.1];
    if (y === 4 || (end === 2 && y < 10)) return [13, -0.05]; // the flange
    return (end === 3 && (y === 5 || y === 9)) || end === 4 ? [15, 0.25] : [14, 0.05];
  }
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
  return on(x, y);
};
const conduit = conduitOn(plates);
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
// the same boards with a vent let into the plate above the rail
const wainVent = (x, y) => {
  if (x < 9 || x > 24 || y < 5 || y > 13) return wains(x, y);
  if (x === 9 || y === 5) return [0, 0];
  if (x === 24 || y === 13) return [13, 0];
  return [
    [13, -0.1],
    [15, 0.1],
    [0, 0],
  ][(y - 6) % 3];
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
const CLUB_UP = wall((x, y) => (x <= 2 ? wains(x, y) : [14, -0.05 + ((y - 3) / 24) * 0.3]), { k: 37, trim: 3, dirt: 0.5 }); // over a club's boards: bare plate
// (`up`: what the wall shows over its ground storey, true: the set's plain plate, so boxes with buttons stay at hand height)
const WV = {
  hangar: [
    wall(plates, { k: 1, rv: 1, streak: 1 }),
    wall(pipes, { k: 2 }),
    wall(hazard, { low: true, k: 3 }),
    wall(vent, { k: 4 }),
    wall(conduit, { up: true, k: 5 }),
  ],
  walk: [
    wall(plates, { k: 6, dirt: 0.4, rv: 1 }),
    wall(ribs, { k: 7, dirt: 0.4 }),
    wall(screen(1), { low: true, k: 8, dirt: 0.4 }),
    wall(ribs, { k: 9, dirt: 0.4 }),
    wall(screen(2), { low: true, k: 10, dirt: 0.4 }),
  ],
  council: [
    wall(wains, { k: 11, trim: 4, dirt: 0.3 }),
    wall(wains, { k: 12, trim: 4, dirt: 0.3 }),
    wall(banner, { k: 13, trim: 4, dirt: 0.3 }),
  ],
  ship: [
    wall(plates, { k: 20, dirt: 0.6, rv: 1 }),
    wall(conduit, { up: true, k: 21, dirt: 0.6 }),
    wall(vent, { k: 22, dirt: 0.6 }),
    wall(ribs, { k: 23, dirt: 0.6 }),
    wall(pipes, { k: 24, dirt: 0.6 }),
  ],
  south: [
    wall(pipes, { k: 14, dirt: 1.4 }),
    wall(conduit, { up: true, k: 15, dirt: 1.4 }),
    wall(cables, { low: true, k: 16, dirt: 1.4 }),
    wall(vent, { k: 17, dirt: 1.4 }),
    wall(plates, { k: 18, dirt: 1.4, rv: 1, streak: 1 }),
    wall(hazard, { low: true, k: 19, dirt: 1.4 }),
  ],
  // a club: old dark boards up to a rail that runs all round, worn plate above, the odd vent in it
  club: [
    wall(wains, { k: 34, trim: 3, dirt: 0.5, up: CLUB_UP }),
    wall(wains, { k: 35, trim: 3, dirt: 0.5, up: CLUB_UP }),
    wall(wainVent, { k: 36, trim: 3, dirt: 0.5, up: CLUB_UP }),
  ],
};
let WCACHE = [],
  HUNG = new Set(); // the wall faces (as in WCACHE) with something hung on them (hungFaces): they stay plain
// find the wall faces with a thing hung on them (a board, a lamp, a shelf), so no pipe or vent shows behind it
function hungFaces() {
  HUNG = new Set();
  for (const p of PROPS) {
    if (!(p.z > 0.35)) continue;
    for (const [side, st, a, b] of [
      [0, 0, p.x, p.y],
      [0, 1, p.x, p.y],
      [1, 0, p.y, p.x],
      [1, 1, p.y, p.x],
    ]) {
      const at = Math.round(a), // the wall's face, and how far the thing hangs from it into the room
        off = st ? at - a : a - at;
      if (off < -0.02 || off > 0.16) continue;
      const c = st ? at : at - 1,
        half = (Math.max(p.mm.X, p.mm.Y) * p.mm.s) / 2 - 0.02; // (what hangs on a wall is flat: its long side runs along it)
      for (let q = Math.floor(b - half); q <= Math.floor(b + half); q++) {
        const x = side ? q : c,
          y = side ? c : q;
        if (x >= 0 && y >= 0 && x < MW && y < MH) HUNG.add((y * MW + x) * 4 + side * 2 + st);
      }
    }
  }
}
// a plain wall cell's panel from a wall set (WV): picked by cell and face (side * 2 + direction), the same every time it is
// asked, and never the same fitting twice in a row: the second cell shows the set's plain plate
function pickPanel(pool, mx, my, f) {
  const pick = (x, y) => pool[(hsh(x, y, f + 77) * pool.length) | 0],
    t = pick(mx, my);
  return t === (f > 1 ? pick(mx - 1, my) : pick(mx, my - 1)) ? pool[0] : t;
}
// the level's panel on a wall cell's face, as pickPanel, but the plain plate round a door (its strips run on from the wall
// beside it) and behind a thing hung on the wall
function wallTex(mx, my, side, st) {
  if (mx < 0 || my < 0 || mx >= MW || my >= MH) return WV.south[4];
  const f = side * 2 + (st > 0 ? 1 : 0),
    k = (my * MW + mx) * 4 + f;
  let t = WCACHE[k];
  if (t) return t;
  t = MAP[my][mx] === "D" || HUNG.has(k) ? CUR.pool[0] : pickPanel(CUR.pool, mx, my, f);
  // what hangs on a world-aligned plate would be cut off by a floor at half height
  if (t.wa && t !== CUR.pool[0]) {
    const z = faceSpot(mx, my, side, st, FACE)[2];
    if (Math.abs(z - Math.round(z)) > 0.02) t = CUR.pool[0];
  }
  return (WCACHE[k] = t);
}
// the spot before a wall face, in the middle of its cell, and the floor's height there
const FACE = [0, 0, 0];
function faceSpot(mx, my, side, st, o) {
  o[0] = side ? mx + 0.5 : mx + (st > 0 ? -0.5 : 1.5);
  o[1] = side ? my + (st > 0 ? -0.5 : 1.5) : my + 0.5;
  o[2] = CUR.fh ? fhAt(o[0], o[1]) : 0;
  return o;
}
// the panel over the first storey: the plain plate in a low room, where the ceiling would cut any fitting off; in a tall one another
// panel of the set than the one below, but nothing that belongs at hand height. A cell with a look of its own keeps it (a lift, a hatch)
function wallOver(mx, my, side, st) {
  const k = (MH * MW + my * MW + mx) * 4 + side * 2 + (st > 0 ? 1 : 0); // (kept behind the first storey's)
  let t = WCACHE[k];
  if (t) return t;
  const own = wallTex(mx, my, side, st);
  if (!CUR.pool.includes(own)) t = own;
  else {
    const [x, y, z] = faceSpot(mx, my, side, st, FACE);
    t = ceilAt(x, y) - z < 1.9 ? CUR.pool[0] : wallTex(mx, my, side, -st);
    if (t.low || t.up === true || t === own) t = CUR.pool[0];
  }
  return (WCACHE[k] = t);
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
  if (!tex) return t; // (its grime comes a frame or two later)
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
        if (sp < 0.02) return [7, 0.35]; // a tuft
        if (sp > 0.965) return [15, 0.2]; // a stone
        if (n > 0.66) return [37, 0.55 + (hsh(x, y, k + 3) - 0.5) * 0.2]; // a damp patch
        return [37, 0.12 + (n - 0.5) * 0.7 + (hsh(x, y, k + 3) - 0.5) * 0.25];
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
        if (xb === 0) return [0, 0.1]; // a board's end
        const g = Math.sin((xb + row * 7) * 0.9 + (y & 7) * 0.3 + vnz(xb / 4, row, k, 8) * 4);
        return [37, (g > 0.93 ? 0.3 : 0.1) + g * 0.06 + (hsh(row, (x + off) >> 5, k) - 0.5) * 0.3];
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

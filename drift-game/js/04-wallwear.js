// ===== worn walls: scars, scorches, cracks and holes where walls were shot =====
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

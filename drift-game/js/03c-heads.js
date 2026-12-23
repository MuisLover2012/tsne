// ===== heads =====
// A head is sculpted in half voxels, the fine detail a body is drawn at (up2): a rounded skull, a jaw, cheeks, ears, hair with
// volume and a face cut into it (headSculpt). The sculpt is kept apart from the body's grid. A turned head looks every fine
// voxel up in the sculpt through its rotation (headMarks, paintHead), so nothing tears; the body's own grid gets a plain copy
// at whole voxels (for gear that sits on the head, clip checks and people far away), so both always have the same shape.
// Places in the sculpt: s across from the middle (as x in the plan), v forward from the face (minus: into the
// head), c up from the chin, all in half voxels
const HEAD_BOX = { X: 44, Y: 50, Z: 52, s: 22, v: 42, c: 14 }; // its size, and where (0, 0, 0) lies in it
// how a head's outline changes from the chin (0) to the crown (1): points [height, value], straight lines between
const HEAD_FORM = {
  jaw: { round: [0.44, 0.72, 0.91], square: [0.66, 0.91, 0.97], pointed: [0.34, 0.64, 0.86], strong: [0.6, 0.86, 0.95] }, // half width at the chin, the jaw, its corner
  side: [[0.42, 0.98], [0.55, 0.95], [0.72, 1], [0.86, 0.94], [0.95, 0.76], [1, 0.5]], // half width from the cheekbones up
  front: [[0, 0.5], [0.1, 0], [0.7, 0], [0.82, 0.5], [0.92, 1.8], [1, 4.4]], // how far the face lies back, in half voxels
  back: [[0, 0.5], [0.12, 0.42], [0.27, 0.24], [0.42, 0.08], [0.6, 0], [0.8, 0.02], [0.92, 0.13], [1, 0.34]], // how far the back is cut in, a share of the depth
}; // prettier-ignore
// the value at t of a line of points [t, value]
function formAt(line, t) {
  if (t <= line[0][0]) return line[0][1];
  for (let i = 1; i < line.length; i++)
    if (t <= line[i][0]) {
      const [a, u] = line[i - 1],
        [b, w] = line[i];
      return u + ((w - u) * (t - a)) / (b - a);
    }
  return line[line.length - 1][1];
}
// a steady random number 0..1 for a place and a seed
const headRnd = (a, b, n) =>
  ((Math.imul(Math.imul(a + 37, 73856093) ^ Math.imul(b + 91, 19349663) ^ Math.imul(n + 7, 83492791), 1597334677) >>> 8) & 1023) /
  1023;
// the shape of someone's head: yours as you made it (18ua), anyone else's their own, picked by what they look like
function headCut(o) {
  if (o.you) return { chin: o.chin || "round", ears: o.ears ?? 1, jaw: 0, hollow: 0 };
  const n = ((o.skin ?? 0) * 7 + (o.hair ?? 0) * 13 + (o.suit ?? 0) * 31 + (o.acc ?? 0) * 5) | 0,
    r = k => headRnd(n, k, 3);
  return {
    chin: ["round", "round", "square", "pointed", "strong"][(r(1) * 4.99) | 0],
    ears: (r(2) * 2.99) | 0,
    jaw: r(3) * 0.12 - 0.06,
    hollow: r(4) > 0.5 ? 0.8 : 0,
  };
}
// which way a head is worn: sizes shared by the sculpt and the gear on it (plan voxels; the face is the front plane y = 15)
function headSize(o) {
  const HS = o.hs ?? 1,
    FW = o.fw || 0,
    HH = Math.min(11, [9, 10, 11][HS] + (o.hh || 0));
  return {
    x0: [9, 8, 7][HS] - FW,
    x1: [14, 15, 16][HS] + FW,
    y0: [9, 8, 7][HS],
    y1: 15,
    HH,
    eK: Math.round((HH + 1) * 0.47) + (o.eh || 0),
  };
}
const HEAD_KEYS = "hair style hs fw hh eh eye ew brow nose mouth mw beard bst imp mark acc mask".split(" "); // what of a look shapes its head
const SCULPTS = new Map(); // the last heads sculpted, by what shapes them: a body has many poses and one head
// the sculpted head for a look o with a face F (03b-rig), its skin in colour sk
function headSculpt(o, F, sk) {
  const cut = headCut(o),
    key = JSON.stringify([cut, sk, F.eyes, F.gaze, F.brow, F.mouth, HEAD_KEYS.map(k => o[k]), o.hood, o.maskc, o.cowl != null]);
  let S = SCULPTS.get(key);
  if (S) return S;
  S = sculptHead(o, F, sk, cut);
  if (SCULPTS.size > 90) SCULPTS.delete(SCULPTS.keys().next().value);
  SCULPTS.set(key, S);
  return S;
}
// make one: g its colours (255 empty), skull its bare head (1 solid), for the gear's shape
function sculptHead(o, F, sk, cut) {
  const { x0, x1, y0, y1, HH, eK } = headSize(o),
    B = HEAD_BOX,
    W = x1 - x0 + 1, // half its width
    D = 2 * (y1 - y0 + 1), // its depth
    H = 2 * (HH + 1), // its height
    g = new Uint8Array(B.X * B.Y * B.Z).fill(255),
    ix = (s, v, c) => ((c + B.c) * B.Y + v + B.v) * B.X + s + B.s,
    put = (s, v, c, col) => {
      if (s >= -B.s && s < B.X - B.s && v >= -B.v && v < B.Y - B.v && c >= -B.c && c < B.Z - B.c) g[ix(s, v, c)] = col;
    },
    J = HEAD_FORM.jaw[cut.chin] || HEAD_FORM.jaw.round,
    side = [[0, J[0] + cut.jaw], [0.1, J[1] + cut.jaw], [0.24, J[2] + cut.jaw / 2], ...HEAD_FORM.side], // prettier-ignore
    rows = new Map(),
    // the outline at a height, grown by n half voxels: [half width, middle, half depth]
    row = (c, n) => {
      const k = c * 64 + n;
      let r = rows.get(k);
      if (!r) {
        const t = clamp((c + 0.5) * (H / (H + Math.max(0, n))) / H, 0, 1), // prettier-ignore
          f = -formAt(HEAD_FORM.front, t) + n,
          b = -D * (1 - formAt(HEAD_FORM.back, t)) - n;
        rows.set(k, (r = [W * formAt(side, t) + n, (f + b) / 2, (f - b) / 2]));
      }
      return r;
    },
    // is a place inside the skull, grown by n
    inside = (s, v, c, n = 0) => {
      if (c < 0 || c >= H + n) return false;
      const [w, m, d] = row(c, n),
        a = Math.abs(s + 0.5) / w,
        b = Math.abs(v + 0.5 - m) / d;
      if (a >= 1 || b >= 1) return false;
      return v + 0.5 > m ? a ** 3.4 + b ** 3.4 <= 1 : a ** 2.4 + b ** 2.4 <= 1;
    },
    // every place in a box where f gives a colour
    each = (s1, v0, v1, c0, c1, f) => {
      for (let c = c0; c <= c1; c++)
        for (let v = v0; v <= v1; v++)
          for (let s = -s1; s < s1; s++) {
            const col = f(s, v, c, Math.abs(s + 0.5), -(v + 0.5) / D, (c + 0.5) / H);
            if (col !== undefined && col !== false) put(s, v, c, col);
          }
    };
  each(
    W,
    -D,
    0,
    0,
    H - 1,
    (s, v, c, a, q, t) => inside(s, v, c) && !(cut.hollow && t > 0.24 && t < 0.4 && a > W * 0.6 && v > -2) && sk,
  );
  const skull = g.map(c => (c === 255 ? 0 : 1)),
    dim = NEXT[sk],
    flesh = sk >= 32 && sk < 32 + FLESH.n;
  const T = { g, ix, put, inside, each, W, D, H, sk, dim, flesh, o, F, cut, eK };
  if (cut.chin === "strong") each(3, 0, 0, 0, 2, (s, v, c, a) => a < 3 - (c === 2) && sk); // a chin that juts out
  headEars(T);
  if (o.cowl == null) {
    headHair(T);
    headBeard(T);
    headFace(T);
  } else for (let i = 0; i < g.length; i++) if (g[i] !== 255) g[i] = 0; // far back in a cowl: only its shadow
  if (o.hood != null || o.mask === "wrap")
    // under cloth: nothing behind the face sticks out past the whole voxels the cloth is laid on, and what is there takes its colour
    for (let c = 0; c < (o.hood != null ? B.Z : B.c + 2 * eK - 2); c += 2)
      for (let v = 0; v < B.v - 4; v += 2)
        for (let s = 0; s < B.X; s += 2) {
          const i = (c * B.Y + v) * B.X + s;
          const out = eighth(skull, i) < 4;
          for (const d of EIGHT) if (g[i + d] !== 255) g[i + d] = out ? 255 : (o.hood ?? o.maskc ?? 15);
        }
  return { g, skull };
}
// ears: a rim standing off the head behind the middle, a shaded hollow in it
function headEars({ put, W, D, eK, sk, dim, cut }) {
  const v0 = -Math.round(D * 0.56),
    z = 2 * eK - 2,
    tall = 3 + cut.ears;
  for (const e of [-1, 1])
    for (let c = 0; c < tall; c++)
      for (let v = 0; v < 3; v++) {
        const s = e < 0 ? -W - 1 : W;
        if (c === 0 && v === 0) continue; // the lobe narrows
        put(s, v0 + v, z + c, v === 1 && c > 0 && c < tall - 1 ? dim : sk);
        if (v === 0 && c > 0 && cut.ears) put(s + e, v0, z + c, sk); // the back of the rim stands off
      }
}
// hair: a cap of its own thickness over the skull down to the hairline, a little ragged, and what each style adds
function headHair({ put, inside, each, W, D, H, o }) {
  const h = o.hair,
    st = o.style,
    n = (h ?? 0) * 3 + (o.skin ?? 0),
    under = o.hood != null, // under a hood it lies flat
    top = H + 8,
    // how high the hair starts at a depth q (0 the face, 1 the back) and a distance a from the middle
    line = (q, a) =>
      q < 0.13 ? 0.83 + (a > W * 0.6 ? 0.05 : 0) : q < 0.3 ? 0.76 : q < 0.42 ? 0.5 : q < 0.64 ? 0.72 : q < 0.76 ? 0.42 : 0.26,
    lock = (s, v, c) => headRnd(s >> 1, v >> 1, n) - 0.5, // each lock its own length
    shade = (s, v) => (headRnd(Math.abs(s + 0.5) > W * 0.7 ? v : s + 60, 50, n) > 0.8 ? GRIME[h] : h), // a few darker strands, from front to back and down the sides
    cap = (thick, crown) =>
      each(W + 3, -D - 3, 3, 0, top, (s, v, c, a, q, t) => {
        const m = under ? 0 : t > 0.8 ? crown : thick;
        return t >= line(q, a) + lock(s, v) * 0.07 && inside(s, v, c, m) && shade(s, v);
      });
  if (st === "bald") return;
  if (st === "buzz") return cap(0, 0);
  if (st === "crest")
    return each(
      3,
      -D - 3,
      3,
      0,
      top,
      (s, v, c, a, q, t) => t > 0.74 + (q > 0.7 ? -0.2 : 0) && a < 2.6 && inside(s, v, c, under ? 0 : 2) && shade(s, v),
    );
  if (st === "mohawk")
    return each(
      2,
      -D - 3,
      3,
      0,
      top,
      (s, v, c, a, q, t) =>
        t > (q > 0.6 ? 0.55 : 0.78) && inside(s, v, c, under ? 0 : 3.5 + (Math.abs(v) % 4 < 2 ? 2 : 0)) && shade(s, v),
    );
  if (st === "monk")
    return each(
      W + 2,
      -D - 2,
      0,
      0,
      H,
      (s, v, c, a, q, t) =>
        t < 0.74 + lock(s, v) * 0.05 && t >= line(q, a) && q > 0.3 && inside(s, v, c, under ? 0 : 1) && shade(s, v),
    );
  if (st === "afro") {
    cap(1, 1);
    if (!under)
      each(W + 6, -D - 5, 0, 0, H + 7, (s, v, c, a, q, t) => {
        const r =
          Math.hypot((s + 0.5) / (W + 5), (v + 0.5 + D * 0.56) / (D / 2 + 4.5), (c + 0.5 - H * 0.76) / (H * 0.56)) +
          lock(s + c, v + c) * 0.09;
        return r < 1 && t > 0.4 && (v < -D * 0.36 || t > 0.86) && !inside(s, v, c) && shade(s, v + c);
      });
    return;
  }
  cap(1, st === "ponytail" || st === "bun" ? 1 : 1.6);
  if (st === "fringe")
    each(
      W + 1,
      -4,
      2,
      0,
      H,
      (s, v, c, a, q, t) =>
        t > 0.72 + (s + W) * 0.012 + lock(s, 0) * 0.08 && t < 0.9 && !inside(s, v, c) && inside(s, v, c, 1.4) && shade(s, 0),
    ); // swept over the brow
  if (under) return;
  if (st === "long")
    // falls straight from the widest part of the head, down past the jaw beside the face and further behind
    each(W + 3, -D - 3, -3, -12, Math.round(H * 0.75), (s, v, c, a, q) => {
      const k = Math.max(c, H * 0.55) | 0;
      return (
        q > 0.36 &&
        c > (q > 0.75 ? -5 : 1) + lock(s, v) * 3 &&
        inside(s, v, k, 1.8) &&
        (!inside(s, v, k, 0) || (q > 0.8 && c < H * 0.4)) &&
        shade(s, v)
      );
    });
  const ball = (v0, c0, r, rc = r) =>
    each(6, -D - 9, 0, 0, top, (s, v, c, a) => Math.hypot(a / r, (v + 0.5 - v0) / r, (c + 0.5 - c0) / rc) < 1 && shade(s, v + c));
  if (st === "bun") ball(-D - 1.6, H * 0.8, 3.6);
  if (st === "ponytail") {
    ball(-D - 0.6, H * 0.74, 2.4);
    each(4, -D - 9, -D + 4, -12, Math.round(H * 0.76), (s, v, c, a) => {
      const k = 1 - (c + 0.5) / (H * 0.76), // down the tail
        r = 2.5 - k * 0.8;
      return Math.hypot(a, v + 0.5 + D + 1 + Math.min(1, k * 2.2) * 3) < r && shade(s, v);
    });
  }
}
// a beard: full (cheeks, jaw and lip), a goatee, or stubble (the skin a shade darker in specks)
function headBeard({ inside, each, W, D, H, o, dim, flesh }) {
  const b = o.beard;
  if (b == null) return;
  const n = (o.hair ?? 0) + (o.skin ?? 0) * 3,
    rough = (s, c) => headRnd(s, c, n),
    coat = f =>
      each(
        W + 2,
        -D,
        2,
        0,
        Math.round(H * 0.52),
        (s, v, c, a, q, t) =>
          inside(s, v, c, o.bst === "stubble" ? 0 : 1) &&
          f(a, q, t, s, c) &&
          (o.bst !== "stubble" && rough(s >> 1, c >> 1) > 0.8 ? GRIME[b] : o.bst === "stubble" && flesh ? dim : b),
      );
  const lip = (a, t) => a < 4 && t > 0.29 && t < 0.36; // over the mouth
  if (o.bst === "goatee") coat((a, q, t) => q < 0.3 && a < 3 && t < 0.18);
  else if (o.bst === "stubble")
    coat((a, q, t, s, c) => q < 0.42 && (t < 0.24 + (q > 0.2 ? 0.1 : 0) || lip(a, t)) && rough(s, c) > 0.45);
  else coat((a, q, t) => q < 0.44 && (t < 0.24 + Math.max(0, q - 0.12) * 0.9 || lip(a, t)));
}
// the face, cut into the front: eyes are flat black blocks set back under a heavy brow (no whites: sem's choice), the nose is a
// small bump in plain skin (also sem's), the mouth a dark line over a lip. It can act (F, 03b-rig): eyes shut or glancing aside,
// brows up, down in the middle (angry) or up in the middle (worried), the mouth open, wide, smiling or turned down
function headFace({ g, ix, put, W, D, H, o, F, sk, dim, flesh, eK }) {
  const line = flesh ? FLESH.line : 0,
    lip = o.mouth ?? (flesh ? sk + 2 * FLESH.n : dim),
    glow = { cyan: [27, o.eye ?? 0], red: [18, o.eye ?? 0], both: [27, 27], green: [21, 21], amber: [20, 20] }[o.imp],
    // colour the frontmost voxel at (s, c); d: that many voxels cut away in front of it (minus: built out from it)
    dot = (s, c, col, d = 0) => {
      for (let v = 3; v > -D / 2; v--)
        if (g[ix(s, v, c)] !== 255) {
          for (let k = 0; k < d; k++) put(s, v - k, c, 255);
          put(s, v - Math.max(0, d), c, col);
          if (d < 0) for (let k = 1; k <= -d; k++) put(s, v + k, c, col);
          return;
        }
    },
    e0 = 2 * eK, // the eyes' lower row
    ew = o.ew ? 1 : 0,
    full = o.beard != null && o.bst !== "goatee" && o.bst !== "stubble";
  // a nose in plain skin, one half voxel out (large: two)
  for (let n = 1; n <= (o.nose ?? 1); n++) for (let c = e0 - 3; c < e0 - (n > 1 ? 1 : 0); c++) for (const s of c < e0 - 1 ? [-2, -1, 0, 1] : [-1, 0]) if (n < 2 || (s > -2 && s < 1)) dot(s, c, sk, -1); // prettier-ignore
  for (const e of [-1, 1]) {
    const at = i => (e < 0 ? -3 - i - ew : 2 + i + ew), // the i-th column from the nose to the ear
      gz = F.gaze || 0,
      shut = F.eyes === "shut",
      ic = glow ? glow[e < 0 ? 0 : 1] : (o.eye ?? 0);
    for (let i = 0; i < 3; i++) {
      if (i < 2 || shut) dot(at(i) + gz, e0, shut ? line : ic, shut ? 0 : 1);
      if (!shut) dot(at(i) + gz, e0 + 1, ic, 1);
    }
    if (o.brow !== "none") {
      const lift = { up: [1, 1, 1, 1], angry: [-1, 0, 1, 1], worried: [1, 1, 0, -1] }[F.brow || o.brow] || [0, 0, 0, 0]; // from the nose out
      for (let i = 0; i < 4; i++)
        for (let k = 0; k < (o.brow === "thin" ? 1 : 2); k++) dot(at(i), e0 + 2 + lift[i] + k, o.hair ?? 0, k ? 0 : -1); // its lower edge overhangs
    }
  }
  const mw = o.mw ? 4 : 3,
    open = { open: 2, wide: 4 }[F.mouth] || 0;
  for (let s = -mw; s < mw; s++) {
    if (s === -mw || s === mw - 1) dot(s, 5 + ({ smile: 1, frown: -1 }[F.mouth] ?? 0), F.mouth ? line : full ? o.beard : dim);
    else {
      for (let k = 0; k < Math.max(1, open); k++) dot(s, 5 - k, line, open ? 1 : 0);
      if (open < 4) dot(s, open ? 3 : 4, lip);
    }
  }
  if (o.mark === "scar")
    for (const [s, c] of [[2, 6], [3, 4], [3, 5], [3, -1], [3, -2], [4, -3], [4, -4]]) dot(s, e0 + c, 2); // prettier-ignore
  else if (o.mark === "tattoo")
    for (const [s, c] of [[-5, -1], [-5, -2], [-4, -2], [-4, -3], [-4, -4], [-3, -5], [-5, 5], [-4, 5]]) dot(s, e0 + c, o.acc); // prettier-ignore
  else if (o.mark === "plate")
    for (let c = e0 - 6; c <= e0 + 4; c++)
      for (let v = 0; v > -D * 0.4; v--)
        for (let s = W; s > W * 0.5; s--)
          if (g[ix(s, v, c)] !== 255) {
            put(s, v, c, c === e0 - 2 && v < -2 && v > -5 ? 27 : 14); // a lit slit in it
            break;
          }
}
// ---- on the body ----
// neck, collar, the head and what is on it, drawn into a body's grid. q.marks takes the sculpt for the fine detail (headMarks)
function voxHead(q) {
  const { put, ell, cap, paint, o, cx, cy, T, sk, marks } = q,
    size = headSize(o),
    { x0, x1, y0, y1, HH, eK } = size,
    zc = Math.round(T(42)),
    B = HEAD_BOX;
  cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.7, 1.6, sk); // neck
  ell(cx, cy + 0.3, T(41.6), 3, 2.7, 1, o.acc); // collar
  if (o.collar === "high") cap([cx, cy + 0.3, T(41)], [cx, cy + 0.6, zc + 0.5], 2.3, 2.1, o.acc); // a stiff high collar, closed up to the jaw
  if (o.helmet !== undefined) {
    for (let z = zc + 1; z <= Math.min(VZ - 1, zc + 11); z++)
      for (let y = 7; y <= 16; y++)
        for (let x = 7; x <= 16; x++) {
          const k = z - zc;
          if ((x === 7 || x === 16) && (y === 7 || y === 16)) continue;
          if (k === 11 && (x === 7 || x === 16 || y === 7 || y === 16)) continue;
          put(x, y, z, o.helmet);
        }
    for (let x = 8; x <= 15; x++) for (let z = zc + 4; z <= zc + 6; z++) put(x, 16, z, o.visor);
    for (let x = 8; x <= 15; x++) put(x, 16, zc + 3, 15);
  } else {
    const S = headSculpt(o, q.face || {}, sk),
      ix = (x, y, z) => ((2 * z + B.c) * B.Y + 2 * (y - 16) + B.v) * B.X + 2 * (x - 12) + B.s; // a whole voxel's first corner in the sculpt
    marks.S = S.g;
    marks.at = q.at(12, 16, zc);
    // the plain copy: a voxel that is half full or more takes the colour it shows most (codes from 64: marks.lo, until headMarks)
    for (let z = -B.c / 2; z < (B.Z - B.c) / 2; z++)
      for (let y = 16 - B.v / 2; y < 16 + (B.Y - B.v) / 2; y++)
        for (let x = 12 - B.s / 2; x < 12 + (B.X - B.s) / 2; x++) {
          const c = mainColour(S.g, ix(x, y, z), sk);
          if (c === 255) continue;
          let k = marks.lo.indexOf(c);
          if (k < 0) k = marks.lo.push(c) - 1;
          put(x, y, zc + z, 64 + k);
        }
    const inHead = (x, y, z) =>
      y >= y0 && y <= y1 && x >= x0 && x <= x1 && z >= zc && z <= zc + HH && eighth(S.skull, ix(x, y, z - zc)) >= 4;
    headGear(o, { put, inHead, ...size, zc, ex: o.ew ? [9, 14] : [10, 13] });
  }
  // the rest of your modules: a lit port at the temple, a copper-and-iron ridge down the spine, plates on the neck, an amber pulse in the chest
  if (o.cy) {
    const C = o.cy;
    if (C.brain && o.helmet === undefined) {
      for (const x of [x0, x1]) {
        put(x, 11, zc + 6, 20);
        put(x, 12, zc + 6, 3);
        put(x, 11, zc + 7, 14);
        put(x, 10, zc + 5, 14);
      }
    }
    if (C.spine && !o.pack) for (let z = T(28); z <= T(41); z++) put(11 + (z & 1), 3, z, z % 3 ? (z & 1 ? 14 : 3) : 20);
    if (C.skin) {
      cap([cx, cy + 0.4, T(40.5)], [cx, cy + 0.8, zc + 1], 1.8, 1.7, 14);
      for (const z of [T(34), T(31)]) for (const x of [7, 16]) paint(x, z, 3);
    }
    if (C.heart) {
      paint(12, T(38), 20);
      paint(13, T(38), 20);
      paint(12, T(37), 19);
      paint(13, T(37), 20);
    }
  }
}
// the eight half voxels of a whole one, from its first corner i in the sculpt
const EIGHT = [0, 1, HEAD_BOX.X, HEAD_BOX.X + 1].flatMap(d => [d, d + HEAD_BOX.X * HEAD_BOX.Y]);
// how many of them are solid in a skull
const eighth = (k, i) => EIGHT.reduce((n, d) => n + k[i + d], 0);
// the colour a whole voxel shows: 255 when it is less than half full, else its commonest, where a face's or hair's counts double
function mainColour(g, i, sk) {
  let n = 0,
    best = 255,
    most = 0;
  for (const d of EIGHT) if (g[i + d] !== 255) n++;
  if (n < 4) return 255;
  for (const d of EIGHT) {
    const c = g[i + d];
    if (c === 255) continue;
    let k = 0;
    for (const e of EIGHT) if (g[i + e] === c) k += c === sk ? 1 : 2;
    if (k > most) ((most = k), (best = c));
  }
  return best;
}
const faceMarks = () => ({ lo: [], S: null, at: null });
// after a body is built and posed: give the head's voxels (codes 64 and up) their plain colours in the grid g, and return what
// the finer grid needs to put the sculpt there (paintHead). turn = [N, Nw, Q]: the neck's place before and after, its rotation
function headMarks(g, marks, turn) {
  if (!marks.S) return null;
  const cells = [];
  for (let i = 0; i < g.length; i++)
    if (g[i] >= 64 && g[i] !== 255) {
      cells.push(i);
      g[i] = marks.lo[g[i] - 64];
    }
  const [N, Nw, Q] = turn || [[0, 0, 0], [0, 0, 0], [1, 0, 0, 0, 1, 0, 0, 0, 1]]; // prettier-ignore
  return { S: marks.S, cells, N, Nw, Q, at: marks.at, px: GPX, py: GPY };
}
// a turned head comes out a little rough: fill its one-voxel pits (four or more sides closed) and take off lone bumps, so its
// skin and hair shade evenly. box: where the head is in the grid h, WX x WY across
function smoothHead(h, WX, WY, [[x0, x1], [y0, y1], [z0, z1]]) {
  const WXY = WX * WY,
    near = [1, -1, WX, -WX, WXY, -WXY],
    todo = [];
  for (let z = Math.max(1, z0); z <= z1 - 1; z++)
    for (let y = Math.max(1, y0); y <= y1 - 1; y++)
      for (let x = Math.max(1, x0); x <= x1 - 1; x++) {
        const j = z * WXY + y * WX + x;
        let n = 0,
          c = 255;
        for (const d of near)
          if (h[j + d] !== 255) {
            n++;
            c = Math.max(c === 255 ? 0 : c, h[j + d]); // (skin before a dark eye or hair)
          }
        if (h[j] === 255 ? n >= 4 : n === 1) todo.push(j, h[j] === 255 ? c : 255);
      }
  for (let i = 0; i < todo.length; i += 2) h[todo[i]] = todo[i + 1];
}
// a body's grid at twice the detail (up2) with its sculpted head in it. Whatever is worn over the head stays on top
function paintHead(g, X, Y, Z, M) {
  if (!M || !M.cells.length) return up2(g, X, Y, Z);
  const body = g.slice(),
    B = HEAD_BOX,
    { S, cells, N, Nw, Q, at } = M,
    lo = [1e9, 1e9, 1e9],
    hi = [-1, -1, -1];
  for (const i of cells) {
    body[i] = 254; // solid while the rest is rounded off (so a hood stays whole round it), then cleared for the sculpt
    [i % X, ((i / X) | 0) % Y, (i / X / Y) | 0].forEach((p, k) => ((lo[k] = Math.min(lo[k], p)), (hi[k] = Math.max(hi[k], p))));
  }
  const h = up2(body, X, Y, Z),
    box = [0, 1, 2].map(k => [Math.max(0, 2 * lo[k] - 2), Math.min(2 * [X, Y, Z][k] - 1, 2 * hi[k] + 3)]);
  for (let z = box[2][0]; z <= box[2][1]; z++)
    for (let y = box[1][0]; y <= box[1][1]; y++)
      for (let x = box[0][0]; x <= box[0][1]; x++) {
        const j = (z * Y * 2 + y) * X * 2 + x;
        if (h[j] < 254) continue;
        h[j] = 255;
        const a = (x + 0.5) / 2 - M.px - Nw[0],
          b = (y + 0.5) / 2 - M.py - Nw[1],
          d = (z + 0.5) / 2 - Nw[2],
          s = Math.floor(2 * (N[0] + Q[0] * a + Q[3] * b + Q[6] * d - at[0])) + B.s,
          v = Math.floor(2 * (N[1] + Q[1] * a + Q[4] * b + Q[7] * d - at[1])) + B.v,
          c = Math.floor(2 * (N[2] + Q[2] * a + Q[5] * b + Q[8] * d - at[2])) + B.c;
        if (s < 0 || v < 0 || c < 0 || s >= B.X || v >= B.Y || c >= B.Z) continue;
        const col = S[(c * B.Y + v) * B.X + s];
        if (col === 255) continue;
        const worn = body[((z >> 1) * Y + (y >> 1)) * X + (x >> 1)]; // where up2 rounded a corner off a hood or a collar, no skin shows
        h[j] = worn < 254 ? worn : col;
      }
  smoothHead(h, X * 2, Y * 2, box);
  h.soft = box;
  h.box = h.box.map((b, k) => (k & 1 ? Math.max(b, box[k >> 1][1]) : Math.min(b, box[k >> 1][0])));
  return h;
}
// what covers a head against the dust and the bad air (all optional, from the person's wear):
// hood (a cloth shell over the head and shoulders), mask "wrap" (a scarf over nose and mouth) or "breather" (a filter
// snout with two side cans), goggles (a strap and two lenses over the eyes; goggleGlow lights them)
function headGear(o, h) {
  const { put, inHead, x0, x1, y0, y1, HH, zc, eK, ex } = h,
    shell = (x, y, z) =>
      !inHead(x, y, z) &&
      (inHead(x + 1, y, z) || inHead(x - 1, y, z) || inHead(x, y + 1, z) || inHead(x, y - 1, z) || inHead(x, y, z - 1));
  if (o.cowl != null) {
    // a deep cowl: a thick shell standing well off the head, peaked at the crown and reaching past the face, so the
    // face sits far back in it, in shadow (painted dark, one eye catching the light); it falls in folds to the shoulders
    const mx = (x0 + x1) / 2,
      my = (y0 + y1) / 2 + 1.2,
      mz = zc + HH / 2 + 0.6,
      rx = (x1 - x0) / 2 + 2.7,
      ry = (y1 - y0) / 2 + 3.6,
      rz = HH / 2 + 2.6;
    for (let z = zc - 4; z <= zc + HH + 4; z++)
      for (let y = y0 - 4; y <= y1 + 4; y++)
        for (let x = x0 - 4; x <= x1 + 4; x++) {
          const dx = (x + 0.5 - mx) / rx,
            dy = (y + 0.5 - my) / ry,
            dz = (z + 0.5 - mz) / (z > mz ? rz + (1 - Math.abs(dx)) * 1.6 : rz + 1.5),
            d = dx * dx + dy * dy + dz * dz,
            gap = (w, top) => y > y1 - 2 && Math.abs(x + 0.5 - mx) < w - Math.max(0, z - top) && z > zc - 3 && z < top + 3,
            open = gap((x1 - x0) / 2 + 0.6, zc + HH - 3),
            rim = gap((x1 - x0) / 2 + 1.8, zc + HH - 2); // the opening's edge, where the cloth catches the light
          if (d <= 1 && d > 0.6 && !open && !inHead(x, y, z))
            put(x, y, z, rim && y > y1 ? 14 : (x + y + z) % 4 === 0 && z < zc + 1 ? GRIME[o.cowl] : o.cowl);
        }
    for (let z = zc; z <= zc + HH; z++)
      for (let x = x0 - 1; x <= x1 + 1; x++) {
        if (inHead(x, y1, z)) put(x, y1, z, 0);
        put(x, y1 + 1, z, 255);
        put(x, y1 + 2, z, 255);
      }
    put(ex[1], y1, zc + eK, 12); // one eye in the dark, catching the light
    if (o.clasp != null) for (const x of [11, 12]) put(x, y1 + 2, zc - 3, o.clasp); // a clasp at the throat: someone of standing
  } else if (o.hood != null) {
    for (let z = zc + 2; z <= zc + HH + 1; z++)
      for (let y = y0 - 1; y <= y1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z) && (y < y1 - 1 || z >= zc + HH)) put(x, y, z, o.hood);
    for (let x = x0; x <= x1; x++) put(x, y1 + 1, zc + HH, o.hood); // the brim, shading the eyes
    for (let z = zc - 2; z <= zc + 1; z++)
      for (let x = x0 - 2; x <= x1 + 2; x++)
        for (let y = y0 - 2; y <= y1 - 2; y++) if (z === zc - 2 || shell(x, y, z)) put(x, y, z, o.hood); // falls onto the shoulders
  }
  const mc = o.maskc ?? 15;
  if (o.mask === "wrap") {
    for (let z = zc - 1; z < zc + eK - 1; z++)
      for (let y = y0; y <= y1 + 1; y++)
        for (let x = x0 - 1; x <= x1 + 1; x++) if (inHead(x, y, z) ? y === y1 : shell(x, y, z)) put(x, y, z, mc);
    for (let x = x0 + 1; x < x1; x++) put(x, y1 + 1, zc + 1, mc); // folds
    if (o.nose > 1) for (const x of [11, 12]) put(x, y1 + 2, zc + eK - 2, mc); // over the tip of a big nose
    for (let z = zc - 3; z <= zc; z++) put(x1 - 1, y0 - 1 - (z < zc - 1), z, mc); // the knot's loose ends at the back
  } else if (o.mask === "breather") {
    for (let z = zc; z <= zc + eK - 2; z++)
      for (let x = 10; x <= 13; x++)
        for (let y = y1 + 1; y <= y1 + 2; y++) put(x, y, z, z === zc + 1 && y === y1 + 2 && x & 1 ? 0 : mc);
    for (const x of [9, 14])
      for (let z = zc; z <= zc + 1; z++) {
        put(x, y1 + 1, z, 14);
        put(x + (x < 12 ? -1 : 1), y1, z, 14);
      } // filter cans
    for (let x = x0; x <= x1; x++) put(x, y1, zc + eK - 2, mc);
  }
  if (o.goggles != null) {
    for (let z = zc + eK; z <= zc + eK + 1; z++)
      for (let y = y0 - 1; y <= y1 + 1; y++) for (let x = x0 - 1; x <= x1 + 1; x++) if (shell(x, y, z)) put(x, y, z, o.goggles);
    for (const x of [ex[0], ex[1]])
      for (const dx of [0, x < 12 ? -1 : 1]) {
        put(x + dx, y1 + 1, zc + eK, o.goggleGlow ?? 0);
        put(x + dx, y1 + 1, zc + eK + 1, 14);
      }
  }
}

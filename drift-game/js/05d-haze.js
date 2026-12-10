// ===== haze: smoke and steam that hang in the room =====
// A coarse grid over the deck (HAZE.res samples a cell) holds how thick the air is at each spot, and how much of that is
// dark smoke rather than white steam. Every smoke or steam particle (05c-fx) leaves what it carried here when it fades
// (its kind's haze and soot), so a leaking pillar slowly fills the air round it with a white fog, a burning wreck with
// a dark one, a long firefight with a gun-smoke haze. The haze spreads into the open cells next to it (never through a
// wall), and thins out over about half a minute. It's drawn as soft see-through blobs into the particle layers, lit by
// the room's light, and it hides you: guards see through it worse (hazeAlong, used by 13b's sight check).
const HAZE = {
  res: 2, // samples a cell
  step: 0.1, // seconds between updates
  spread: 1.1, // how fast it flows into the open air next to it
  life: 28, // seconds for thin haze to fade (thick haze lasts a little longer: it fades slower the thicker it is)
  max: 2.5, // the thickest the air gets
  look: 0.35, // how thick it looks: cover = 1 - exp(-density × look)
  cover: 0.8, // the most it ever covers: you always see a little through it
  block: 8, // pixels a side of each block the haze is worked out for (at the best detail; fewer at lower detail)
  trail: 0.05, // what a round or a bolt leaves along its way through the air, a cell
  hide: 0.9, // how hard it hides you: a guard's sight is multiplied by exp(-thickness along its line × hide)
  steam: [196, 204, 212], // white haze colour, at full light
  smoke: [46, 44, 48], // dark haze colour
};
// the grid: density and soot (the share of it that is smoke) per sample; gw × gh samples
let HZD = new Float32Array(0),
  HZS = new Float32Array(0),
  HZC = new Float32Array(0), // per sample: its colour lit by the room (r, g, b), worked out with each update
  HZR = new Float32Array(0), // per sample: the density softened with its neighbours', which is what's drawn
  HZN = new Float32Array(0), // scratch for the update
  HZW = 0,
  HZH = 0,
  HZT = 0; // time since the last update
// clear air (a room reset)
function hazeClear() {
  HZD.fill(0);
  HZS.fill(0);
  HZR.fill(0);
}
// a fresh, clear grid for the room just built
on("built", () => {
  HZW = MW * HAZE.res;
  HZH = MH * HAZE.res;
  HZD = new Float32Array(HZW * HZH);
  HZS = new Float32Array(HZW * HZH);
  HZN = new Float32Array(HZW * HZH);
  HZC = new Float32Array(HZW * HZH * 3);
  HZR = new Float32Array(HZW * HZH);
});
// the sample at world (x, y), or -1 off the grid
function hazeCell(x, y) {
  const gx = Math.floor(x * HAZE.res),
    gy = Math.floor(y * HAZE.res);
  return gx < 0 || gy < 0 || gx >= HZW || gy >= HZH ? -1 : gy * HZW + gx;
}
// put amt of haze into the air at (x, y); soot: how much of it is dark smoke (0 steam .. 1 smoke)
function hazeAdd(x, y, amt, soot = 0) {
  const i = hazeCell(x, y);
  if (i < 0 || solid(x, y)) return;
  const d = HZD[i],
    n = Math.min(HAZE.max, d + amt);
  HZS[i] = n > 0 ? (HZS[i] * d + soot * (n - d)) / n : 0;
  HZD[i] = n;
}
// a thin line of haze from a to b (amt a cell): the trail a round or a bolt leaves through the air
function hazeLine(ax, ay, bx, by, amt, soot = 0.3) {
  const L = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(L / 0.5);
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    hazeAdd(ax + (bx - ax) * t, ay + (by - ay) * t, (amt * L) / n, soot);
  }
}
// how thick the air is at (x, y)
function hazeAt(x, y) {
  const i = hazeCell(x, y);
  return i < 0 ? 0 : HZD[i];
}
// how much haze lies along the line from a to b (density × cells)
function hazeAlong(ax, ay, bx, by) {
  const L = Math.hypot(bx - ax, by - ay),
    n = Math.ceil(L / 0.25);
  let s = 0;
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    s += hazeAt(ax + (bx - ax) * t, ay + (by - ay) * t);
  }
  return (s * L) / Math.max(1, n);
}
// a guard's sight through the haze between it and (bx, by): 1 in clear air, toward 0 in thick smoke
const hazeSight = (ax, ay, bx, by) => Math.exp(-hazeAlong(ax, ay, bx, by) * HAZE.hide);
// let the haze spread and thin out (ten times a second)
function hazeTick(dt) {
  if ((HZT += dt) < HAZE.step) return;
  const h = HZT,
    k = Math.min(0.24, HAZE.spread * h),
    D = HZD,
    N = HZN,
    r = HAZE.res;
  HZT = 0;
  let any = false;
  for (let gy = 0; gy < HZH; gy++)
    for (let gx = 0; gx < HZW; gx++) {
      const i = gy * HZW + gx,
        d = D[i];
      let lap = 0;
      if (gx > 0 && !solid((gx - 0.5) / r, (gy + 0.5) / r)) lap += D[i - 1] - d;
      if (gx < HZW - 1 && !solid((gx + 1.5) / r, (gy + 0.5) / r)) lap += D[i + 1] - d;
      if (gy > 0 && !solid((gx + 0.5) / r, (gy - 0.5) / r)) lap += D[i - HZW] - d;
      if (gy < HZH - 1 && !solid((gx + 0.5) / r, (gy + 1.5) / r)) lap += D[i + HZW] - d;
      if (d === 0 && lap === 0) {
        N[i] = 0;
        continue;
      }
      const v = (d + k * lap) * (1 - h / (HAZE.life * (1 + d * 0.5)));
      N[i] = v < 0.004 ? 0 : v;
      any = true;
    }
  if (!any) return;
  // soot moves with the haze: a sample takes on the darkness of what flowed into it
  for (let i = 0; i < D.length; i++) if (N[i] > D[i] && D[i] < N[i] * 0.5) HZS[i] = hazeSootNear(i);
  HZD = N;
  HZN = D;
  hazeColours();
}
// what's drawn: each sample's density softened with its eight neighbours' (so the grid's cells never show), and its
// colour, white steam to dark smoke by its soot, lit by the room's light there
function hazeColours() {
  const S = HAZE.steam,
    K = HAZE.smoke,
    r = HAZE.res,
    D = HZD,
    w = HZW;
  for (let gy = 0; gy < HZH; gy++)
    for (let gx = 0; gx < w; gx++) {
      const i = gy * w + gx,
        l = gx > 0 ? -1 : 0,
        rr = gx < w - 1 ? 1 : 0,
        u = gy > 0 ? -w : 0,
        d = gy < HZH - 1 ? w : 0,
        v =
          (4 * D[i] +
            2 * (D[i + l] + D[i + rr] + D[i + u] + D[i + d]) +
            D[i + u + l] +
            D[i + u + rr] +
            D[i + d + l] +
            D[i + d + rr]) /
          16;
      HZR[i] = v < 0.005 ? 0 : v;
      if (v < 0.005) continue;
      const s = HZS[i],
        L = Math.min(1.1, 0.25 + lmAt((gx + 0.5) / r, (gy + 0.5) / r) * 0.85);
      HZC[i * 3] = (S[0] + (K[0] - S[0]) * s) * L;
      HZC[i * 3 + 1] = (S[1] + (K[1] - S[1]) * s) * L;
      HZC[i * 3 + 2] = (S[2] + (K[2] - S[2]) * s) * L;
    }
}
// the darkest soot share among a sample's neighbours that have haze (what just flowed in)
function hazeSootNear(i) {
  let s = HZS[i],
    w = HZD[i];
  for (const j of [i - 1, i + 1, i - HZW, i + HZW])
    if (j >= 0 && j < HZD.length && HZD[j] > 0) {
      s = (s * w + HZS[j] * HZD[j]) / (w + HZD[j]);
      w += HZD[j];
    }
  return s;
}
// draw the haze in the deck's view into the particle smoke layer (05c-fx), after walkPost has worked out each pixel's
// depth (DEP). On a grid of blocks (HAZE.block pixels a side), the ray through each block's middle is marched from the
// eye to what it meets, adding up the softened haze it passes (each step blends the four samples round it, so there are
// no cell edges or streaks) and its colour; then each pixel blends the four blocks round it
const HZB = Math.max(4, Math.round((HAZE.block * W) / 640)),
  HBW = Math.ceil(W / HZB) + 1,
  HBH = Math.ceil(H / HZB) + 1,
  HZA = new Float32Array(HBW * HBH * 4), // per block: cover, then the colour it lays over
  HZROW = new Float32Array(HBW * 4); // one pixel row's blend of the two block rows round it
// where in its first step each block's ray starts, by its place in a 4 × 4 square (an ordered pattern: every
// neighbour differs a lot)
const HZJ = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16),
  HZT2 = new Float32Array(HBW * HBH * 4); // scratch for the blur
// blend each block with its neighbours (1-2-1 across, then down), which smooths the staggered starts into one volume
function hazeBlur() {
  const A = HZA,
    T = HZT2,
    n = HBW * 4;
  for (let by = 0; by < HBH; by++)
    for (let bx = 0; bx < HBW; bx++) {
      const o = by * n + bx * 4,
        l = bx > 0 ? o - 4 : o,
        r = bx < HBW - 1 ? o + 4 : o;
      for (let c = 0; c < 4; c++) T[o + c] = (A[l + c] + 2 * A[o + c] + A[r + c]) * 0.25;
    }
  for (let by = 0; by < HBH; by++)
    for (let bx = 0; bx < HBW; bx++) {
      const o = by * n + bx * 4,
        u = by > 0 ? o - n : o,
        d = by < HBH - 1 ? o + n : o;
      for (let c = 0; c < 4; c++) A[o + c] = (T[u + c] + 2 * T[o + c] + T[d + c]) * 0.25;
    }
}
// how thick the softened haze is at grid point (fx, fy), blended from the four samples round it; also leaves the
// nearest sample's index in HZI for its colour
let HZI = 0;
function hazeSoft(fx, fy) {
  const x = fx | 0,
    y = fy | 0;
  if (x < 0 || y < 0 || x >= HZW - 1 || y >= HZH - 1) return 0;
  const i = y * HZW + x,
    wx = fx - x,
    wy = fy - y,
    R = HZR,
    a = R[i] + (R[i + 1] - R[i]) * wx,
    b = R[i + HZW] + (R[i + HZW + 1] - R[i + HZW]) * wx;
  HZI = i + (wx > 0.5 ? 1 : 0) + (wy > 0.5 ? HZW : 0);
  return a + (b - a) * wy;
}
function hazeDraw() {
  const B = HZB,
    far = 12,
    st = 0.5,
    r = HAZE.res,
    look = HAZE.look,
    top = HAZE.cover;
  let any = false;
  for (let by = 0; by < HBH; by++)
    for (let bx = 0; bx < HBW; bx++) {
      const sx = Math.min(W - 1, bx * B),
        sy = Math.min(H - 1, by * B),
        cam = (2 * sx) / W - 1,
        rx = DX + PX * cam,
        ry = DY + PY * cam,
        d = Math.min(far, DEP[sy * W + sx]),
        o = (by * HBW + bx) * 4;
      let tau = 0,
        T = 1, // how much light from behind still gets through
        cr = 0,
        cg = 0,
        cb = 0;
      // each block starts its steps a little further on than its neighbours (a 4 × 4 pattern): with every ray stepping
      // the same distances, the steps lined up into flat sheets; staggered and then blended, they make one smooth volume
      for (let a = 0.1 + HZJ[((by & 3) << 2) | (bx & 3)] * st; a < d && T > 0.05; a += st) {
        const h = hazeSoft((CX + rx * a) * r - 0.5, (CY + ry * a) * r - 0.5);
        if (h < 0.01) continue;
        const seg = h * (a + st > d ? d - a : st),
          w = T * seg, // nearer haze hides what's behind it
          c = HZI * 3;
        cr += HZC[c] * w;
        cg += HZC[c + 1] * w;
        cb += HZC[c + 2] * w;
        tau += seg;
        T = Math.exp(-tau * look);
      }
      const A = (1 - T) * top,
        wsum = tau > 0 ? (1 - T) / look : 0, // the weights above add up to about this
        k = wsum > 0 ? A / wsum : 0;
      HZA[o] = A;
      HZA[o + 1] = cr * k;
      HZA[o + 2] = cg * k;
      HZA[o + 3] = cb * k;
      if (A > 0.004) any = true;
    }
  if (!any) return;
  hazeBlur();
  // every pixel row: blend the two block rows round it once, then each pixel the two blocks beside it, laid over
  const Sm = FXL.smoke,
    A = HZA,
    R = HZROW,
    n = HBW * 4,
    iB = 1 / B;
  for (let y = 0; y < H; y++) {
    const by = (y * iB) | 0,
      wy = (y - by * B) * iB,
      p = by * n,
      q = p + n;
    let hit = false;
    for (let j = 0; j < n; j++) {
      const v = A[p + j] + (A[q + j] - A[p + j]) * wy;
      R[j] = v;
      if (!(j & 3) && v > 0.004) hit = true;
    }
    if (!hit) continue;
    let xa = W,
      xb = -1;
    for (let bx = 0; bx < HBW - 1; bx++) {
      const c = bx * 4,
        a0 = R[c],
        a1 = R[c + 4];
      if (a0 < 0.004 && a1 < 0.004) continue;
      const x0 = bx * B,
        x1 = Math.min(W, x0 + B),
        r0 = R[c + 1],
        g0 = R[c + 2],
        b0 = R[c + 3],
        da = (a1 - a0) * iB,
        dr = (R[c + 5] - r0) * iB,
        dg = (R[c + 6] - g0) * iB,
        db = (R[c + 7] - b0) * iB;
      for (let x = x0, t = 0, i = (y * W + x0) * 4; x < x1; x++, t++, i += 4) {
        const a = a0 + da * t,
          m = 1 - a;
        Sm[i] = Sm[i] * m + r0 + dr * t;
        Sm[i + 1] = Sm[i + 1] * m + g0 + dg * t;
        Sm[i + 2] = Sm[i + 2] * m + b0 + db * t;
        Sm[i + 3] = Sm[i + 3] * m + a;
      }
      if (x0 < xa) xa = x0;
      xb = x1 - 1;
    }
    if (xb >= xa) fxSpan(y, y, xa, xb);
  }
  FXL.n++;
  FXL.on = true;
}

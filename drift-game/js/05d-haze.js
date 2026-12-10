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
  max: 4, // the thickest the air gets
  look: 0.8, // how thick it looks: cover = 1 - exp(-density × look)
  trail: 0.05, // what a round or a bolt leaves along its way through the air, a cell
  hide: 0.9, // how hard it hides you: a guard's sight is multiplied by exp(-thickness along its line × hide)
  steam: [196, 204, 212], // white haze colour, at full light
  smoke: [46, 44, 48], // dark haze colour
};
// the grid: density and soot (the share of it that is smoke) per sample; gw × gh samples
let HZD = new Float32Array(0),
  HZS = new Float32Array(0),
  HZC = new Float32Array(0), // per sample: its colour lit by the room (r, g, b), worked out with each update
  HZN = new Float32Array(0), // scratch for the update
  HZW = 0,
  HZH = 0,
  HZT = 0; // time since the last update
// clear air (a room reset)
function hazeClear() {
  HZD.fill(0);
  HZS.fill(0);
}
// a fresh, clear grid for the room just built
on("built", () => {
  HZW = MW * HAZE.res;
  HZH = MH * HAZE.res;
  HZD = new Float32Array(HZW * HZH);
  HZS = new Float32Array(HZW * HZH);
  HZN = new Float32Array(HZW * HZH);
  HZC = new Float32Array(HZW * HZH * 3);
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
// each sample's colour: white steam to dark smoke by its soot, lit by the room's light there
function hazeColours() {
  const S = HAZE.steam,
    K = HAZE.smoke,
    r = HAZE.res;
  for (let i = 0; i < HZD.length; i++) {
    if (HZD[i] === 0) continue;
    const s = HZS[i],
      L = Math.min(1.2, 0.25 + lmAt(((i % HZW) + 0.5) / r, (((i / HZW) | 0) + 0.5) / r) * 0.9);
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
// depth (DEP). On a grid of 4 × 4 pixel blocks, the ray through each block's middle is marched from the eye to what it
// meets, adding up the haze it passes (and its colour, lit by the room); pixels then blend the four blocks round them
const HZA = new Float32Array((W >> 2) * (H >> 2) * 4); // per block: cover, then the colour it lays over
function hazeDraw() {
  const bw = W >> 2,
    bh = H >> 2,
    far = 12,
    st = 0.4,
    r = HAZE.res;
  let any = false;
  for (let by = 0; by < bh; by++)
    for (let bx = 0; bx < bw; bx++) {
      const sx = bx * 4 + 2,
        sy = by * 4 + 2,
        cam = (2 * sx) / W - 1,
        rx = DX + PX * cam,
        ry = DY + PY * cam,
        d = Math.min(far, DEP[sy * W + sx]),
        o = (by * bw + bx) * 4;
      let tau = 0,
        T = 1, // how much light from behind still gets through
        cr = 0,
        cg = 0,
        cb = 0;
      for (let a = 0.2; a < d && T > 0.03; a += st) {
        const gx = ((CX + rx * a) * r) | 0,
          gy = ((CY + ry * a) * r) | 0;
        if (gx < 0 || gy < 0 || gx >= HZW || gy >= HZH) continue;
        const i = gy * HZW + gx,
          h = HZD[i];
        if (h < 0.01) continue;
        const seg = h * (a + st > d ? d - a : st),
          w = T * seg; // nearer haze hides what's behind it
        cr += HZC[i * 3] * w;
        cg += HZC[i * 3 + 1] * w;
        cb += HZC[i * 3 + 2] * w;
        tau += seg;
        T = Math.exp(-tau * HAZE.look);
      }
      const A = 1 - T,
        wsum = tau > 0 ? A / HAZE.look : 0, // the weights above add up to about this
        k = wsum > 0 ? A / wsum : 0;
      HZA[o] = A;
      HZA[o + 1] = cr * k;
      HZA[o + 2] = cg * k;
      HZA[o + 3] = cb * k;
      if (A > 0.004) any = true;
    }
  if (!any) return;
  // every pixel: the blocks round it, blended (the bloom's column tables BX0, BWX from 01-core), laid over what's there
  const Sm = FXL.smoke,
    A = HZA;
  for (let y = 0; y < H; y++) {
    const fy = Math.min(bh - 1.001, Math.max(0, (y + 0.5) / 4 - 0.5)),
      r0 = (fy | 0) * bw * 4,
      r1 = r0 + bw * 4,
      wy = fy - (fy | 0),
      vy = 1 - wy;
    let xa = W,
      xb = -1;
    for (let x = 0; x < W; x++) {
      const c = BX0[x] * 4,
        wx = BWX[x],
        vx = 1 - wx,
        w00 = vx * vy,
        w10 = wx * vy,
        w01 = vx * wy,
        w11 = wx * wy,
        p = r0 + c,
        q = r1 + c,
        a = A[p] * w00 + A[p + 4] * w10 + A[q] * w01 + A[q + 4] * w11;
      if (a < 0.004) continue;
      const i = (y * W + x) * 4,
        m = 1 - a;
      Sm[i] = Sm[i] * m + A[p + 1] * w00 + A[p + 5] * w10 + A[q + 1] * w01 + A[q + 5] * w11;
      Sm[i + 1] = Sm[i + 1] * m + A[p + 2] * w00 + A[p + 6] * w10 + A[q + 2] * w01 + A[q + 6] * w11;
      Sm[i + 2] = Sm[i + 2] * m + A[p + 3] * w00 + A[p + 7] * w10 + A[q + 3] * w01 + A[q + 7] * w11;
      Sm[i + 3] = Sm[i + 3] * m + a;
      if (x < xa) xa = x;
      xb = x;
    }
    if (xb >= xa) fxSpan(y, y, xa, xb);
  }
  FXL.n++;
  FXL.on = true;
}

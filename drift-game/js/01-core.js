// ===== core: low-res buffer, palette, dithering =====
// render size: QUALITY 1 is 320x180, 1.5 is 480x270, 2 is 640x360 (picked in the pause menu, kept between visits)
const QUALITY = [1, 1.5, 2].includes(+localStorage.getItem("drift.quality")) ? +localStorage.getItem("drift.quality") : 1.5,
  W = 320 * QUALITY,
  H = 180 * QUALITY,
  RS = QUALITY; // screen pixels per pixel of the old 320x180 frame: pixel-sized looks and the horizon offsets scale by it
// the frame is drawn at W x H into SRC, then blown up by a whole number (UPK, sharp square pixels) onto the screen
// canvas, which sits at about one canvas pixel per screen pixel, so full screen stays crisp at any window size
// The screen canvas gets its 2D context only when the CPU finishing pass first needs it (01b-gpu may take it for WebGL)
const cv = document.getElementById("c"),
  SRC = document.createElement("canvas"),
  sctx = SRC.getContext("2d");
SRC.width = cv.width = W;
SRC.height = cv.height = H;
let UPK = 1,
  ctx = null;
const IMG = sctx.createImageData(W, H),
  U32 = new Uint32Array(IMG.data.buffer),
  FB = new Uint16Array(W * H);
const PAL = [
  "1a1c2c",
  "5d275d",
  "b13e53",
  "ef7d57",
  "ffcd75",
  "a7f070",
  "38b764",
  "257179",
  "29366f",
  "3b5dc9",
  "41a6f6",
  "73eff7",
  "f4f4f4",
  "94b0c2",
  "566c86",
  "333c57",
];
// each colour's darker neighbour, for fog and shading ramps
const NEXT = [0, 0, 1, 2, 3, 6, 7, 0, 0, 8, 9, 10, 13, 14, 15, 0];
const DK = [];
for (let l = 0; l < 6; l++) {
  DK[l] = new Uint8Array(16);
  for (let c = 0; c < 16; c++) {
    let k = c;
    for (let i = 0; i < l; i++) k = NEXT[k];
    DK[l][c] = k;
  }
}
// skin: real skin tones of its own, past the sixteen flat colours and the glowing ones (codes 32 and up, never glowing).
// SKINT: the tone for each of the palette numbers a look may give as its skin; fleshCode turns that number into its code
// (any other number, a mask's or a machine's, stays as it is). Each tone has a shade (NEXT of it) and a lip colour; all
// share one dark line (FLESH.line: shut lids, the line of the mouth) and a softer dark for the nostrils (FLESH.nostril)
const SKINT = { 4: "d6a07c", 3: "a4694c", 12: "e2c4b0", 13: "ad978e", 2: "70483a" },
  FLESH = { n: 5, line: 47, nostril: 48, rgb: [] },
  fleshCode = c => (SKINT[c] ? 32 + Object.keys(SKINT).indexOf(String(c)) : c);
{
  const tones = Object.values(SKINT).map(h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16))),
    mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
  FLESH.rgb = [
    ...tones,
    ...tones.map(t => mix(t, [58, 26, 40], 0.34)),
    ...tones.map(t => mix(t, [128, 40, 48], 0.42)),
    [44, 28, 36],
    [84, 52, 48],
  ];
  for (let i = 0; i < FLESH.n; i++) {
    NEXT[32 + i] = 32 + FLESH.n + i;
    NEXT[32 + FLESH.n + i] = NEXT[32 + 2 * FLESH.n + i] = FLESH.line;
  }
  NEXT[FLESH.line] = NEXT[FLESH.nostril] = FLESH.line;
}
const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
// colours >=16 are emissive (colour-16): they barely fade with distance
// how strongly each texel's baked relief (bevels, grain, rivets, scratches) shows: smooth light needs more of it than dither did
const RELIEF = 0.0625 * 1.35;
// parallax relief: how deep the deepest texel of a texture sits behind its surface (in cells), and how much darker it gets
let PLXD = 0.07,
  PLXAO = 0.35;
const KNEE = v => (v < 0.85 ? 0.85 + (v - 0.85) * 0.3 : v); // strong light lifts, but never so far that every texel of a surface lands on one shade
// smooth light: past the 16 flat colours, each colour has NL shades (1/8 of a step each), blended between its own
// darker neighbours and a plain dimming towards the deep night blue, so light falls off softly instead of in hard bands
const NL = 41,
  XE = 16 + 16 * NL,
  XS = XE + 16 * NL, // the skin tones' shades (FLESH), as the flat colours'
  XN = XS + FLESH.rgb.length * NL,
  RGBX = new Uint32Array(XN),
  XRGB = new Float32Array(XN * 3),
  GLOWK = new Float32Array(XN); // XE..: the same shades, but glowing
{
  const rgb = h => {
      const n = parseInt(h, 16);
      return [n >> 16, (n >> 8) & 255, n & 255];
    },
    P = PAL.map(rgb),
    nb = [14, 14, 26];
  const set = (i, r, g, b) => {
    r = clamp2(r);
    g = clamp2(g);
    b = clamp2(b);
    XRGB[i * 3] = r;
    XRGB[i * 3 + 1] = g;
    XRGB[i * 3 + 2] = b;
    RGBX[i] = (0xff000000 | (b << 16) | (g << 8) | r) >>> 0;
  };
  function clamp2(v) {
    return v < 0 ? 0 : v > 255 ? 255 : v | 0;
  }
  for (let c = 0; c < 16; c++) set(c, ...P[c]);
  for (let c = 0; c < 16; c++)
    for (let li = 0; li < NL; li++) {
      const s = li / 8,
        a = Math.floor(s),
        b = Math.min(5, a + 1),
        f = s - a,
        A = P[DK[a][c]],
        B = P[DK[b][c]];
      const m = Math.pow(Math.max(0, 1 - s / 5.2), 1.35);
      const o = [0, 1, 2].map(k => {
        const ramp = A[k] + (B[k] - A[k]) * f,
          dim = nb[k] + (P[c][k] - nb[k]) * m;
        return ramp * 0.42 + dim * 0.58;
      });
      set(16 + c * NL + li, ...o);
      set(XE + c * NL + li, ...o);
      GLOWK[XE + c * NL + li] = Math.max(0, 1 - li / 24);
    }
  for (const c of [12, 4, 11, 3, 2]) GLOWK[c] = 0.8;
  FLESH.rgb.forEach((t, c) => {
    for (let li = 0; li < NL; li++) {
      const s = li / 8,
        m = Math.pow(Math.max(0, 1 - s / 5.2), 1.35),
        dusk = [t[0] * 0.5 ** (s / 1.6), t[1] * 0.46 ** (s / 1.6), t[2] * 0.52 ** (s / 1.6)];
      set(XS + c * NL + li, ...[0, 1, 2].map(k => dusk[k] * 0.42 + (nb[k] + (t[k] - nb[k]) * m) * 0.58));
    }
  });
}
// darken any pixel by l whole steps, or swap its base colour, keeping its shade
const XB = v => (v < XE ? 16 : v < XS ? XE : XS),
  DKX = [0, 1, 2, 3, 4, 5].map(l => {
    const t = new Uint16Array(XN);
    for (let v = 0; v < XN; v++) {
      if (v < 16) {
        t[v] = 16 + v * NL + Math.min(NL - 1, l * 8);
        continue;
      }
      const b = XB(v),
        c = ((v - b) / NL) | 0,
        li = (v - b) % NL;
      t[v] = b + c * NL + Math.min(NL - 1, li + l * 8);
    }
    return t;
  });
// a palette index c at shade s (lower is brighter), dithered by the pixel (x, y); glowing colours (16 and up) keep their light
function shade(c, s, x, y) {
  if (c >= 16 && c < 32) s *= 0.3;
  let l = (s * 8 + BAY[((y & 3) << 2) | (x & 3)]) | 0;
  if (l > 40) l = 40;
  else if (l < 0) l = 0;
  return 16 + c * NL + l;
}
// ----- the finish: soft glow round anything bright, haze that scatters lamplight, and air that thickens with depth -----
const DEP = new Float32Array(W * H),
  GLW = new Float32Array(W * H * 3),
  BW = W >> 2,
  BH = H >> 2,
  BLM = new Float32Array(BW * BH * 3),
  BLT = new Float32Array(BW * BH * 3);
const FOGN = 1024,
  FOGL = new Float32Array(FOGN),
  BNZ = new Uint8Array(BW * BH),
  BX0 = new Int32Array(W),
  BWX = new Float32Array(W),
  EXQ = new Float32Array(260); // exp(-q) for q in 0..8 in 1/32 steps
for (let x = 0; x < W; x++) {
  const f = Math.min(BW - 1.001, Math.max(0, (x + 0.5) / 4 - 0.5));
  BX0[x] = f | 0;
  BWX[x] = f - (f | 0);
}
for (let k = 0; k < 260; k++) EXQ[k] = Math.exp(-k / 32);
// the mood grade: a darkening toward the screen's edges, a tone curve that sinks the shadows but keeps mid-tones readable,
// and a fine moving film grain, strongest in the dark (MOOD 0 turns it off)
let MOOD = 1;
// a scene's cold grade (18m 'grade cold K', 0..1): steel-grey and blue everything but the warm, bright key lights
let GRADE = 0;
const VIG = new Float32Array(W * H),
  CRV = new Uint8Array(512),
  GRN = new Int8Array(65536);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    const dx = (x - W / 2) / (W / 2),
      dy = (y - H / 2) / (H / 2),
      q = dx * dx * 0.8 + dy * dy;
    VIG[y * W + x] = 1 - 0.28 * Math.min(1, q * q * 0.55 + q * 0.25);
  }
for (let k = 0; k < 512; k++) {
  const v = Math.min(1, k / 255);
  // faded: blacks lifted a touch, everything above them darker and flatter, highlights rolled off
  CRV[k] = Math.min(255, Math.round(255 * (0.035 + 0.9 * Math.pow(v, 1.18)) + (k > 255 ? (k - 255) * 0.25 : 0)));
}
for (let k = 0; k < 65536; k++) GRN[k] = Math.round((Math.random() + Math.random() + Math.random() - 1.5) * 9);
// the old dot-dither look: after the grade each pixel is pulled toward the nearest colour of the base palette (and the
// half-steps between each colour and its darker neighbour), with a fixed 4x4 pattern deciding which way gradients break.
// DITH is how far the pull goes (0 = smooth), DSPR how wide a gradient band dithers.
let DITH = 0.9,
  DSPR = 36;
const DLUT = new Uint8Array(65536), // (the second half: with the in-between colours of lamplight, for a room whose lamps have colours)
  DPAL = [],
  DOFF = new Float32Array(16),
  DOFS = new Float32Array(16); // DOFF scaled by DSPR, worked out each frame
{
  const rgb = h => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  for (let c = 0; c < 16; c++) {
    const a = rgb(PAL[c]),
      b = rgb(PAL[NEXT[c]]);
    DPAL.push(a);
    if (c !== 1) DPAL.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [a[0] * 0.6, a[1] * 0.6, a[2] * 0.6]); // no dark purples: dark greys stay grey
  }
  // a ramp of blue-greys from black to the light steel, so dark neutral surfaces never snap to a hue
  const G = [
    [8, 9, 16],
    [26, 28, 44],
    [51, 60, 87],
    [86, 108, 134],
    [148, 176, 194],
    [244, 244, 244],
  ];
  for (let k = 0; k < G.length - 1; k++)
    for (let t = 0; t < 1; t += 0.25) DPAL.push(G[k].map((v, j) => v + (G[k + 1][j] - v) * t));
  DPAL.push(G[G.length - 1]);
  // skin, lit to shadowed
  for (let c = 0; c < FLESH.n; c++)
    for (const li of [0, 5, 10, 16, 23]) DPAL.push([...XRGB.subarray((XS + c * NL + li) * 3, (XS + c * NL + li) * 3 + 3)]);
  const cold = DPAL.length; // up to here: the palette of space, cut scenes and rooms with plain light
  // what coloured light makes of grey plate: without these in-between colours a lamplit wall breaks into orange and blue dots
  for (const R of [
    // lamplight: umber, brown, ochre, gold, sand
    [
      [16, 12, 17],
      [44, 30, 32],
      [86, 56, 44],
      [138, 92, 58],
      [194, 140, 84],
      [238, 198, 136],
    ],
    // the edge of a lamp's pool: browns with some of the colour gone
    [
      [34, 27, 34],
      [70, 54, 51],
      [114, 89, 73],
      [166, 133, 98],
      [220, 186, 138],
    ],
    // half lamplight, half cold light: greys, a little warmer the brighter they are
    [
      [48, 48, 60],
      [92, 90, 96],
      [146, 142, 138],
      [206, 199, 186],
    ],
    // painted orange under a lamp (doors, crates, jackets)
    [
      [58, 28, 26],
      [118, 56, 34],
      [178, 92, 50],
      [222, 136, 76],
    ],
    // red lamps
    [
      [34, 16, 24],
      [82, 32, 36],
      [134, 50, 46],
      [190, 74, 62],
    ],
    // screens and cold blue-green light
    [
      [16, 28, 44],
      [30, 52, 74],
      [56, 90, 118],
      [106, 146, 166],
    ],
    // sick green tubes
    [
      [56, 80, 60],
      [96, 128, 90],
      [148, 182, 130],
    ],
    // rose club light
    [
      [40, 24, 38],
      [90, 54, 72],
      [146, 96, 110],
    ],
  ])
    for (let k = 0; k < R.length - 1; k++)
      for (let t = 0; t < 1; t += 0.25) DPAL.push(R[k].map((v, j) => v + (R[k + 1][j] - v) * t));
  for (let r = 0; r < 32; r++)
    for (let g = 0; g < 32; g++)
      for (let b = 0; b < 32; b++) {
        let best = 0,
          bd = 1e9;
        DPAL.forEach((p, k) => {
          if (k === cold) DLUT[(r << 10) | (g << 5) | b] = best;
          const dr = r * 8 + 4 - p[0],
            dg = g * 8 + 4 - p[1],
            db = b * 8 + 4 - p[2],
            d = dr * dr * 0.3 + dg * dg * 0.55 + db * db * 0.25;
          if (d < bd) ((bd = d), (best = k));
        });
        DLUT[32768 | (r << 10) | (g << 5) | b] = best;
      }
  for (let k = 0; k < 16; k++) DOFF[k] = BAY[k] - 0.5;
}
const DPR = new Float32Array(DPAL.flat());
let POST = { refl: false, fog: 0, dens: 0.05, fc: [30, 40, 58], halos: [], bloom: 1, on: true, wash: null }; // set each frame by whichever view drew it
// a warm wash over the frame (18r washLight): the light it adds to each shade (WASHL, the last entry adds nothing), and
// which shade each pixel showed when it was washed (WASHFB), so the finish adds it per pixel from a table, not a pass of its own
// how lamplight takes a surface (levelWash, the lamps' own colours): none on shades darker than `from`, all of it `over` higher,
// so shadows stay cold; `own`: how much of its own colour a grey surface keeps under the light (a painted one keeps more); `paint`:
// how much less of the light a painted surface takes. A raw shade, and a glowing one (XE and up), takes none. Worked out per
// shade: LITO its own colour's share, LITM how much light it takes, LITC the colour that the light falls on (times LITM)
const LITK = { from: 42, over: 95, own: 0.15, paint: 0.6 },
  LITO = new Float32Array(XN),
  LITM = new Float32Array(XN),
  LITC = new Float32Array(XN * 3);
for (let v = 16; v < XN; v++) {
  if (v === XE) v = XS;
  const c = XRGB.subarray(v * 3, v * 3 + 3),
    m = Math.max(...c, 1),
    L = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15,
    own = Math.min(0.82, LITK.own + (m - Math.min(...c)) / m);
  LITO[v] = own;
  LITM[v] = Math.min(1, Math.max(0, (L - LITK.from) / LITK.over)) * (1 - LITK.paint * Math.max(0, (own - 0.45) / 0.37));
  for (let k = 0; k < 3; k++) LITC[v * 3 + k] = (L + (c[k] - L) * own) * LITM[v];
}
const WASHL = new Float32Array((XN + 1) * 3),
  WASHFB = new Uint16Array(W * H);
// blur an RGB image a (w x h) into itself with a box of radius r, across then down (t holds the halfway pass)
function blurBox(a, t, w, h, r) {
  for (let y = 0; y < h; y++) for (let c = 0; c < 3; c++) blurLine(a, t, y * w * 3 + c, 3, w, r);
  for (let x = 0; x < w; x++) for (let c = 0; c < 3; c++) blurLine(t, a, x * 3 + c, w * 3, h, r);
}
// one line of blurBox: n values of src from index o, step s apart, box-blurred with radius r into the same places of dst.
// A running sum: each step adds the value coming into the box and drops the one leaving it (zero past either end)
function blurLine(src, dst, o, s, n, r) {
  const k = 2 * r + 1;
  let acc = 0;
  for (let j = 0; j < r && j < n; j++) acc += src[o + j * s];
  for (let x = 0; x < n; x++) {
    if (x + r < n) acc += src[o + (x + r) * s];
    if (x > r) acc -= src[o + (x - r - 1) * s];
    dst[o + x * s] = acc / k;
  }
}
// bloom: the brightest quarter-res pixels, blurred (BLM)
function bloomPass() {
  BLM.fill(0);
  for (let by = 0; by < BH; by++)
    for (let bx = 0; bx < BW; bx++) {
      let r = 0,
        g = 0,
        b = 0;
      for (let k = 0; k < 16; k++) {
        const q = FB[((by << 2) + (k >> 2)) * W + (bx << 2) + (k & 3)],
          f = GLOWK[q];
        if (f > 0) {
          const v = q * 3;
          r += XRGB[v] * f;
          g += XRGB[v + 1] * f;
          b += XRGB[v + 2] * f;
        }
      }
      const o = (by * BW + bx) * 3;
      BLM[o] = r / 16;
      BLM[o + 1] = g / 16;
      BLM[o + 2] = b / 16;
    }
  blurBox(BLM, BLT, BW, BH, Math.round(2 * RS));
  blurBox(BLM, BLT, BW, BH, Math.round(2 * RS));
}
// which bloom blocks have any glow near them (BNZ), so the CPU finish skips the rest (the graphics card checks itself)
function bloomMask() {
  for (let by = 0; by < BH; by++)
    for (let bx = 0; bx < BW; bx++) {
      const o = (by * BW + bx) * 3,
        o2 = Math.min(BH - 1, by + 1) * BW * 3 + bx * 3,
        s1 = bx < BW - 1 ? 3 : 0;
      BNZ[by * BW + bx] =
        BLM[o] +
          BLM[o + 1] +
          BLM[o + 2] +
          BLM[o + s1] +
          BLM[o + s1 + 1] +
          BLM[o + s1 + 2] +
          BLM[o2] +
          BLM[o2 + 1] +
          BLM[o2 + 2] +
          BLM[o2 + s1] +
          BLM[o2 + s1 + 1] +
          BLM[o2 + s1 + 2] >
        0.5
          ? 1
          : 0;
    }
}
// the finishing pass: bloom, haze, fog, lamp glows, the floor sheen and the grade, from FB to the screen
function present() {
  const P2 = POST;
  if (P2.bloom > 0) bloomPass();
  const bk = P2.bloom * 1.15,
    fog = P2.fog,
    dens = P2.dens,
    fr = P2.fc[0],
    fg = P2.fc[1],
    fb = P2.fc[2],
    hal = P2.halos.length > 0,
    refl = P2.refl;
  if (hal && !(GPU && P2.halos.length <= HALO_GPU)) halos(P2.halos); // the graphics card draws up to HALO_GPU itself
  // look-up table: fog thickness by depth (1/8 m steps)
  if (fog > 0) for (let k = 0; k < FOGN; k++) FOGL[k] = fog * (1 - Math.exp(-(k / 8) * dens));
  const mood = MOOD && P2.on !== false,
    go = (Math.random() * 60000) | 0,
    tn = P2.tint, // a coloured light washing over everything (the alarm beacons), added before the roll-off
    gk = DITH > 0 ? 0.3 : 1;
  for (let k = 0; k < 16; k++) DOFS[k] = DOFF[k] * DSPR;
  if (GPU) return void (gpuPresent(go, gk, tn), postReset()); // the same finish, done on the graphics card (01b-gpu)
  if (P2.bloom > 0) bloomMask();
  // the per-pixel loop reads only locals: shared tables copied in once (much faster than reaching the globals each time)
  const src = FB,
    rgb = XRGB,
    refA = REFA,
    refC = REF,
    dep = DEP,
    fogL = FOGL,
    glw = GLW,
    bnz = BNZ,
    bx0s = BX0,
    bwx = BWX,
    blm = BLM,
    vig = VIG,
    grn = GRN,
    crv = CRV,
    dlut = P2.wash && P2.lamp ? DLUT.subarray(32768) : DLUT,
    dpr = DPR,
    out = U32,
    dith = DITH,
    tr = tn ? tn[0] : 0,
    tg = tn ? tn[1] : 0,
    tb = tn ? tn[2] : 0,
    dofs = DOFS,
    fx = FXL.on, // particle effects (05c-fx): smoke laid over the frame, glow added to it, on each row's span fx0..fx1
    fxs = FXL.smoke,
    fxg = FXL.glow,
    wl = P2.wash,
    wfb = WASHFB,
    lamp = P2.wash ? P2.lamp : null, // the lamps' own colours on what they light (13-walkview levelWash)
    hue = lamp ? lampHues() : null,
    doff = DOFF,
    lw = lamp ? LMW : 0,
    lh = lamp ? LMH : 0,
    lk = lamp ? lamp.k : 0,
    [lx, ly, ldx, ldy, lpx, lpy] = lamp ? lamp.cam : [0, 0, 0, 0, 0, 0],
    fxa = FXL.x0,
    fxb = FXL.x1;
  for (let y = 0; y < H; y++) {
    const fx0 = fx ? fxa[y] : W,
      fx1 = fx ? fxb[y] : -1,
      byf = Math.min(BH - 1.001, Math.max(0, (y + 0.5) / 4 - 0.5)),
      by0 = byf | 0,
      wy = byf - by0;
    for (let x = 0; x < W; x++) {
      const i = y * W + x,
        v = src[i] * 3;
      let r = rgb[v],
        g = rgb[v + 1],
        b = rgb[v + 2];
      if (refl) {
        const a = refA[i];
        if (a) {
          const q = refC[i] * 3,
            k = a / 255,
            m = 1 - k * 0.45;
          r = r * m + rgb[q] * k * 0.95;
          g = g * m + rgb[q + 1] * k * 0.95;
          b = b * m + rgb[q + 2] * k * 0.95;
        }
      }
      const fxr = x >= fx0 && x <= fx1;
      if (fxr) {
        const o = i * 4,
          a = fxs[o + 3];
        if (a > 0) {
          const m = 1 - a;
          r = r * m + fxs[o];
          g = g * m + fxs[o + 1];
          b = b * m + fxs[o + 2];
        }
      }
      if (fog > 0) {
        const k = (dep[i] * 8) | 0,
          f = fogL[k < FOGN ? k : FOGN - 1];
        r += (fr - r) * f;
        g += (fg - g) * f;
        b += (fb - b) * f;
      }
      if (fxr) {
        const o = i * 3;
        r += fxg[o];
        g += fxg[o + 1];
        b += fxg[o + 2];
      }
      if (wl) {
        const o = wfb[i] * 3;
        r += wl[o];
        g += wl[o + 1];
        b += wl[o + 2];
        if (lamp && o < XN * 3 && LITM[wfb[i]] > 0) {
          // where in the level this pixel is, and the lamps' light there
          const D = dep[i],
            u = ((x + 0.5) / W) * 2 - 1,
            tx = Math.floor((lx + (ldx + lpx * u) * D) * LR + doff[((y & 3) << 2) | (x & 3)]),
            ty = Math.floor((ly + (ldy + lpy * u) * D) * LR + doff[((x & 3) << 2) | (y & 3)]);
          if (tx >= 0 && ty >= 0 && tx < lw && ty < lh) {
            const h = (ty * lw + tx) * 4,
              s = hue[h + 3];
            if (s > 0) {
              const m = LITM[wfb[i]] * lk;
              r += LITC[o] * lk * hue[h] - (rgb[o] * m + wl[o]) * s;
              g += LITC[o + 1] * lk * hue[h + 1] - (rgb[o + 1] * m + wl[o + 1]) * s;
              b += LITC[o + 2] * lk * hue[h + 2] - (rgb[o + 2] * m + wl[o + 2]) * s;
            }
          }
        }
      }
      if (hal) {
        const o = i * 3;
        r += glw[o];
        g += glw[o + 1];
        b += glw[o + 2];
      }
      if (bk > 0 && bnz[by0 * BW + bx0s[x]]) {
        const bx0 = bx0s[x],
          wx = bwx[x],
          o = (by0 * BW + bx0) * 3,
          o2 = o + BW * 3;
        const w00 = (1 - wx) * (1 - wy),
          w10 = wx * (1 - wy),
          w01 = (1 - wx) * wy,
          w11 = wx * wy;
        r += bk * (blm[o] * w00 + blm[o + 3] * w10 + blm[o2] * w01 + blm[o2 + 3] * w11);
        g += bk * (blm[o + 1] * w00 + blm[o + 4] * w10 + blm[o2 + 1] * w01 + blm[o2 + 4] * w11);
        b += bk * (blm[o + 2] * w00 + blm[o + 5] * w10 + blm[o2 + 2] * w01 + blm[o2 + 5] * w11);
      }
      if (tn) {
        r += tr;
        g += tg;
        b += tb;
      }
      // a gentle filmic roll-off so glow piles up softly instead of clipping
      if (r > 200) r = 200 + (r - 200) * 0.5;
      if (g > 200) g = 200 + (g - 200) * 0.5;
      if (b > 200) b = 200 + (b - 200) * 0.5;
      if (mood) {
        const vg = vig[i],
          L = r * 0.3 + g * 0.55 + b * 0.15,
          n = grn[(i + go) & 65535] * (L < 24 ? L * 0.03 : L < 90 ? 0.72 : 0.72 - (L - 90) * 0.003) * gk; // grain: none on black, faint under the dither
        // muted colour: a little of the way to grey
        // muted colour, and the cold grade: warm, bright pixels (lamps, engine fire, bolts) keep their colour
        const kw = GRADE > 0 ? Math.min(1, Math.max(0, (r - b - 18) / 40)) * Math.min(1, Math.max(0, (L - 25) / 50)) : 1,
          ds = 0.12 + GRADE * 0.5 * (1 - kw);
        r += (L - r) * ds - GRADE * 7 * (1 - kw);
        g += (L - g) * ds;
        b += (L - b) * ds + GRADE * 9 * (1 - kw);
        r = crv[Math.min(511, (r * vg) | 0)] + n;
        g = crv[Math.min(511, (g * vg) | 0)] + n;
        b = crv[Math.min(511, (b * vg) | 0)] + n + (L < 50 ? (50 - L) * 0.1 : 0); // a cold cast in the deep shadow
        if (dith > 0) {
          const o = dofs[((y & 3) << 2) | (x & 3)],
            qr = r + o,
            qg = g + o,
            qb = b + o,
            q =
              dlut[
                ((qr < 0 ? 0 : qr > 255 ? 31 : qr >> 3) << 10) |
                  ((qg < 0 ? 0 : qg > 255 ? 31 : qg >> 3) << 5) |
                  (qb < 0 ? 0 : qb > 255 ? 31 : qb >> 3)
              ] * 3;
          r += (dpr[q] - r) * dith;
          g += (dpr[q + 1] - g) * dith;
          b += (dpr[q + 2] - b) * dith;
        }
        if (r < 0) r = 0;
        if (g < 0) g = 0;
        if (b < 0) b = 0;
      }
      out[i] = 0xff000000 | ((b > 255 ? 255 : b | 0) << 16) | ((g > 255 ? 255 : g | 0) << 8) | (r > 255 ? 255 : r | 0);
    }
  }
  sctx.putImageData(IMG, 0, 0);
  ctx = ctx || cv.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(SRC, 0, 0, W * UPK, H * UPK);
  postReset();
}
// after a frame is shown: the next view sets its own finish
function postReset() {
  POST.fog = 0;
  POST.refl = false;
  POST.halos = [];
  POST.bloom = 1;
  POST.tint = null;
  POST.wash = null;
  POST.lamp = null;
  FXL.on = false;
}
// the rows of GLW that hold any glow (first, last): only those need clearing, or sending to the graphics card
const GLWR = [0, H - 1];
// how much of a lamp's glow still shows in front of something at `part` of the lamp's distance: only the air between glows, and
// that lies near the lamp, so a wall well in front of it shows none (haloGlow in 01b-gpu does the same)
const haloBehind = part => (part > 0.5 ? (part * 2 - 1) ** 2 : 0);
// lamplight caught in the air: each light seen on screen leaves a soft glow, thinner where something stands between you and it
function halos(list) {
  if (GLWR[1] >= GLWR[0]) GLW.fill(0, GLWR[0] * W * 3, (GLWR[1] + 1) * W * 3);
  GLWR[0] = H;
  GLWR[1] = -1;
  for (const h of list) {
    const R0 = h.r,
      x0 = Math.max(0, (h.x - R0 * 2.7) | 0),
      x1 = Math.min(W - 1, (h.x + R0 * 2.7) | 0),
      y0 = Math.max(0, (h.y - R0 * 2.4) | 0),
      y1 = Math.min(H - 1, (h.y + R0 * 2.4) | 0),
      c0 = h.c[0],
      c1 = h.c[1],
      c2 = h.c[2],
      inv = 1 / (R0 * R0),
      lz = h.z;
    glwRows(y0, y1);
    for (let y = y0; y <= y1; y++) {
      // only the row's span inside the glow's edge (q < 8), a pixel wider each side so rounding loses none
      const dy = (y - h.y) * 1.15,
        hw = Math.sqrt(Math.max(0, 8 * R0 * R0 - dy * dy)) + 1,
        xa = Math.max(x0, Math.floor(h.x - hw)),
        xb = Math.min(x1, Math.ceil(h.x + hw));
      for (let x = xa; x <= xb; x++) {
        const dx = x - h.x,
          q = (dx * dx + dy * dy) * inv;
        if (q >= 8) continue;
        let g = h.i * EXQ[(q * 32) | 0];
        if (lz > 0) {
          const pd = DEP[y * W + x];
          if (pd < lz) g *= haloBehind(pd / lz);
        }
        const o = (y * W + x) * 3;
        GLW[o] += c0 * g;
        GLW[o + 1] += c1 * g;
        GLW[o + 2] += c2 * g;
      }
    }
    const C = h.cone;
    if (C) {
      const ya = Math.max(0, Math.ceil(h.y)),
        yb = Math.min(H - 1, C.yb | 0),
        span = C.yb - h.y,
        k = h.i * 0.75;
      glwRows(ya, yb);
      for (let y = ya; y <= yb; y++) {
        const t = (y - h.y) / span,
          cx = h.x + (C.xb - h.x) * t,
          hw = C.wt + (C.wb - C.wt) * t,
          a = k * (1 - t) * (1 - t * 0.3);
        if (hw < 0.5) continue;
        for (let x = Math.max(0, (cx - hw) | 0); x <= Math.min(W - 1, (cx + hw) | 0); x++) {
          const e = 1 - Math.abs(x - cx) / hw;
          if (e <= 0) continue;
          let g = a * e * e * (0.85 + 0.15 * Math.sin(x * 0.7 + y * 0.3 + TIME * 0.6));
          const pd = DEP[y * W + x];
          if (pd < lz * 0.85) g *= pd / lz;
          const o = (y * W + x) * 3;
          GLW[o] += h.c[0] * g;
          GLW[o + 1] += h.c[1] * g;
          GLW[o + 2] += h.c[2] * g;
        }
      }
    }
  }
}
// widen GLWR to take in rows a..b
function glwRows(a, b) {
  if (b < a) return;
  if (a < GLWR[0]) GLWR[0] = a;
  if (b > GLWR[1]) GLWR[1] = b;
}
let SCALE = 1,
  UIK = 1; // how big the type and menus are drawn: laid out for a 1280x720 window and scaled with it (css zoom on .ui)
// fill the window: the biggest size that fits whole (not only whole multiples, which left wide borders)
function resize() {
  SCALE = Math.max(innerWidth / W, innerHeight / H); // cover the window: a sliver of the edges is cut off, never bars
  UPK = Math.max(1, Math.round(SCALE * (devicePixelRatio || 1)));
  if (cv.width !== W * UPK) {
    cv.width = W * UPK;
    cv.height = H * UPK;
  }
  cv.style.width = W * SCALE + "px";
  cv.style.height = H * SCALE + "px";
  CVR = null;
  UIK = Math.min(3, Math.max(0.7, Math.min(innerWidth / 1280, innerHeight / 720)));
  document.documentElement.style.setProperty("--uiK", UIK.toFixed(3));
}
addEventListener("resize", resize);
// the screen canvas's place on the page, kept until the window changes: reading it fresh every frame, after the HUD
// moved things, makes the browser lay the whole page out again in the middle of the frame
let CVR = null;
function cvRect() {
  return CVR || (CVR = cv.getBoundingClientRect());
}
resize();
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
let seed = 7;
const rnd = () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const $ = id => document.getElementById(id);
// set an element's text (or html) only when it changed
function put(id, v, html) {
  const e = $(id);
  if (e._v !== v) {
    e._v = v;
    if (html) e.innerHTML = v;
    else e.textContent = v;
  }
} // DOM writes only when the text changes

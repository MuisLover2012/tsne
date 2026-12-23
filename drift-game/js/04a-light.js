// ===== lamps and light maps: the level's lamps baked into a light map (bakeLight, a few tiles a frame with bakeMore), this
// frame's flicker and moving lights on top (updLight), how lit a point is (lmAt, lightAt), and dust drifting in the lamps' light =====
let LAMPS = []; // the level's lamps (06-level buildRoom)
const LR = 6; // light map points per cell
let LMW, LMH, LMS, LMF, LM;
let LMC = null; // the lamps' colours on the light map (tintTexel): four numbers a texel, see lampHues
// a light bake still going on (bakeLight with `near`): the tiles of cells left to bake and the walls as they were when it began
let BAKE = null;
// bake the light map: ambient occlusion and grime per cell, then each lamp over the cells it can reach. With `near` ([x, y, r]) only
// the cells within r of (x, y) are baked now and the rest a tile at a time by bakeMore (18x-transit: the lift car is lit at once,
// the level behind its shut doors over the next frames). Either way each light-map texel comes out the same
function bakeLight(near) {
  LMW = MW * LR;
  LMH = MH * LR;
  LMS = new Float32Array(LMW * LMH);
  LMF = new Float32Array(LMW * LMH);
  LM = new Float32Array(LMW * LMH);
  LMC = { sum: new Float32Array(LMW * LMH * 4), hue: new Float32Array(LMW * LMH * 4), dirty: true, id: (LMC ? LMC.id : 0) + 1 };
  const sol = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) sol[y * MW + x] = MAP[y][x] !== "." && MAP[y][x] !== "D" ? 1 : 0;
  BAKE = { sol, q: [] };
  for (const l of LAMPS) if (!l.off && FLICKER[l.fl]) l.bk = []; // a broken lamp's own share of the map (lampShare)
  if (lightKept()) return; // (baked before, or ahead of time: 18xa)
  if (!near) bakeTile(0, 0, MW, MH);
  else {
    const T = 2; // tiles of 2 x 2 cells, the nearest first
    for (let y = 0; y < MH; y += T) for (let x = 0; x < MW; x += T) BAKE.q.push([x, y, Math.min(MW, x + T), Math.min(MH, y + T)]);
    const [nx, ny, r] = near,
      far = t => Math.hypot(clamp(nx, t[0], t[2]) - nx, clamp(ny, t[1], t[3]) - ny);
    BAKE.q.sort((a, b) => far(b) - far(a)); // popped from the end
    while (BAKE.q.length && far(BAKE.q[BAKE.q.length - 1]) < r) bakeTile(...BAKE.q.pop());
  }
  if (!BAKE.q.length) bakeDone();
  LM[0] = -9;
}
// finished light maps by level id, so that a level you have been in, or that was made ready ahead (18xa), is lit at once. Each is good
// only for the very lamps, walls and things it was baked from (lightSig)
const LIGHT_KEPT = new Map();
// what a bake comes from, as one string: the solid cells, the lamps, what stands on the floor
function lightSig() {
  let h = 7;
  for (const v of BAKE.sol) h = (h * 31 + v + 1) | 0;
  if (CUR.leap) h = 0; // (its raised things shade too: never kept)
  const at = v => Math.round(v * 1000);
  return JSON.stringify([
    MW,
    h,
    CUR.ceil,
    LAMPS.map(l => [l.x, l.y, l.z, l.r, l.i, l.c, l.fl, !!l.off, !!l.dead]),
    PROPS.map(p => (p.gone || p.mm.noShadow ? 0 : [at(p.x), at(p.y), at(p.hx), at(p.hy)])),
  ]);
}
// lay the kept light of this level over the empty maps; false if there is none that fits
function lightKept() {
  const K = LIGHT_KEPT.get(LEVEL.id);
  BAKE.sig = lightSig();
  if (!K || K.sig !== BAKE.sig || CUR.leap) return false;
  LMS.set(K.s);
  LMF.set(K.f);
  LMC.sum.set(K.sum);
  if (K.hue) (LMC.hue.set(K.hue), Object.assign(LMC, { dirty: false, yard: K.yard })); // (its colours are all worked out: 18xa)
  LAMPS.forEach((l, i) => K.bk[i] && (l.bk = K.bk[i]));
  BAKE = null;
  LMK.of = null;
  LM[0] = -9;
  return true;
}
// a bake is all done: keep it
function bakeDone() {
  if (!CUR.leap)
    LIGHT_KEPT.set(LEVEL.id, { sig: BAKE.sig, s: LMS.slice(), f: LMF.slice(), sum: LMC.sum.slice(), bk: LAMPS.map(l => l.bk) });
  BAKE = null;
}
// bake more of a light bake that is still going on, for about this many milliseconds; true when there is none left
function bakeMore(ms) {
  const t0 = performance.now();
  while (BAKE && BAKE.q.length && performance.now() - t0 < ms) bakeTile(...BAKE.q.pop());
  if (BAKE && !BAKE.q.length) bakeDone();
  return !BAKE;
}
// bake the light of the cells cx0..cx1-1, cy0..cy1-1 (bakeLight)
function bakeTile(cx0, cy0, cx1, cy1) {
  LMK.of = null;
  const S = BAKE.sol,
    sol = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || S[y * MW + x] === 1;
  // what stands on a deck (13y `leap`) shades it as high as it is: za, zb: the lamp's height and the lit spot's
  const lift = CUR.leap ? (x, y) => riseAt(x, y) : null;
  const clear = (ax, ay, bx, by, z) => {
    const d = Math.hypot(bx - ax, by - ay),
      n = Math.ceil(d / 0.08),
      za = lift && lift(ax, ay) + (z ?? CUR.ceil),
      zb = lift && lift(bx, by) + 0.03;
    for (let i = 1; i < n; i++) {
      const t = i / n,
        x = ax + (bx - ax) * t,
        y = ay + (by - ay) * t;
      if (sol(Math.floor(x), Math.floor(y))) return false;
      if (lift && lift(x, y) > za + (zb - za) * t) return false;
    }
    return true;
  };
  // is the next cell a wall to this one, for the dark that gathers in corners
  const wall = lift ? (x, y, cx, cy) => sol(x, y) || lift(x, y) - lift(cx, cy) > MOVE.stepH : sol;
  const A = d => Math.max(0, 1 - d / 0.42),
    I0 = cx0 * LR,
    I1 = cx1 * LR,
    J0 = cy0 * LR,
    J1 = cy1 * LR;
  LMC.dirty = true;
  for (let j = J0; j < J1; j++)
    for (let i = I0; i < I1; i++) {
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
      if (wall(cx - 1, cy, cx, cy)) ao += A(fx);
      if (wall(cx + 1, cy, cx, cy)) ao += A(1 - fx);
      if (wall(cx, cy - 1, cx, cy)) ao += A(fy);
      if (wall(cx, cy + 1, cx, cy)) ao += A(1 - fy);
      if (wall(cx - 1, cy - 1, cx, cy)) ao += A(Math.hypot(fx, fy)) * 0.5;
      if (wall(cx + 1, cy - 1, cx, cy)) ao += A(Math.hypot(1 - fx, fy)) * 0.5;
      if (wall(cx - 1, cy + 1, cx, cy)) ao += A(Math.hypot(fx, 1 - fy)) * 0.5;
      if (wall(cx + 1, cy + 1, cx, cy)) ao += A(Math.hypot(1 - fx, 1 - fy)) * 0.5;
      LMS[k] = -ao * 0.32 + (vnz(x * 1.6, y * 1.6, 5) - 0.5) * 0.22;
    } // world-space grime, so no two floor plates match
  const box = (x0, y0, x1, y1, f) => {
    for (let j = Math.max(J0, Math.floor(y0 * LR)); j < Math.min(J1, Math.ceil(y1 * LR)); j++)
      for (let i = Math.max(I0, Math.floor(x0 * LR)); i < Math.min(I1, Math.ceil(x1 * LR)); i++) {
        const x = (i + 0.5) / LR,
          y = (j + 0.5) / LR;
        if (!sol(x | 0, y | 0)) f(j * LMW + i, x, y);
      }
  };
  for (const p of PROPS)
    if (!p.gone && !p.mm.noShadow)
      box(p.x - p.hx - 0.1, p.y - p.hy - 0.1, p.x + p.hx + 0.1, p.y + p.hy + 0.1, k => {
        LMS[k] -= 0.45;
      });
  for (const l of LAMPS)
    if (!l.off && !l.dead) {
      const hu = lampHue(l);
      box(l.x - l.r, l.y - l.r, l.x + l.r, l.y + l.r, (k, x, y) => {
        const d = Math.hypot(x - l.x, y - l.y);
        if (d >= l.r || !clear(l.x, l.y, x, y, l.z)) return;
        const v = l.i * 1.15 * (1 - d / l.r) ** 1.6;
        if (hu) for (let c = 0; c < 4; c++) LMC.sum[k * 4 + c] += v * v * hu[c]; // squared: where two lamps meet the nearer wins, not a grey mix
        if (l.bk) (l.bk.push(k, v), (LMS[k] += v));
        else (l.fl ? LMF : LMS)[k] += v;
      });
    }
}
// ----- the colour of the lamps' light: every lamp with a colour of its own (`c`) turns what it lights to that colour, in the
// finish (01-core present, GPU_FS in 01b-gpu), over the level's own wash (levelWash in 13-walkview)
// (warm, cold: how far apart the strongest and weakest of red, green and blue are in the light of a lamp of that kind: a lens
// looks nearly white, but what it lights takes its colour; amber: what a pale warm lens is really lit by; most: the most of one
// colour; half: the light at which it is half in)
const LAMPC = { warm: 3, cold: 1.38, sick: 1.18, amber: [255, 172, 100], most: 2.3, half: 0.26 };
// a lamp's colour as light at an even brightness: [r, g, b, 1], or null for a lamp that has no colour of its own
function lampHue(l) {
  if (!l.c) return null;
  const apart = c => Math.max(...c) / Math.max(1, Math.min(...c)),
    warm = l.c[0] > l.c[1],
    pale = warm && apart(l.c) < 2,
    c = pale ? l.c.map((v, i) => (v + LAMPC.amber[i]) / 2) : l.c,
    L = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15,
    sick = !warm && c[1] > c[2] && apart(c) < 1.6, // a pale tube gone green: only a hint of it
    p = clamp(
      Math.log(warm ? LAMPC.warm : sick ? LAMPC.sick : LAMPC.cold) / Math.max(0.01, Math.log(apart(c))),
      warm ? 1 : 0.3,
      2.6,
    );
  return c.map((v, i) => Math.min(warm && i === 1 ? 0.94 : LAMPC.most, (v / L) ** p)).concat(1); // (a warm lamp never turns green)
}
// the lamps' colours ready for the finish: per light-map texel the colour of the light there times how much it counts (rgb),
// and how much it counts (0 none, towards 1 close to a lamp). A wall's texels take the light just outside them. Worked out
// again only after a bake
function lampHues() {
  const { sum, hue } = LMC;
  if (!LMC.dirty) return hue;
  LMC.dirty = false;
  LMC.id++; // the graphics card's copy is old now
  for (let j = 0, k = 0; j < LMH; j++)
    for (let i = 0; i < LMW; i++, k += 4) {
      let r = sum[k],
        g = sum[k + 1],
        b = sum[k + 2],
        n = sum[k + 3];
      if (!n)
        for (let q = 0; q < 8; q++) {
          const x = i + LMN8[q][0],
            y = j + LMN8[q][1];
          if (x < 0 || y < 0 || x >= LMW || y >= LMH) continue;
          const o = (y * LMW + x) * 4;
          if (sum[o + 3] > n) ((r = sum[o]), (g = sum[o + 1]), (b = sum[o + 2]), (n = sum[o + 3]));
        }
      const m = n > 0 ? 1 / (n + LAMPC.half * LAMPC.half) : 0;
      hue[k] = r * m;
      hue[k + 1] = g * m;
      hue[k + 2] = b * m;
      hue[k + 3] = n * m;
    }
  return hue;
}
const LMN8 = [-1, 0, 1].flatMap(y => [-1, 0, 1].map(x => [x, y])).filter(v => v[0] || v[1]); // the eight texels round one
let flick = 1;
// the light map with every lamp as bright as it is now, kept from frame to frame: a lamp that changes is laid over it by what it changed
// (of: the baked light it was made from; null: that changed, make it again)
const LMK = { map: null, of: null, flick: 1 };
// this frame's light map: the baked light, flickering lamps at their current flicker, then the moving lights on top
function updLight() {
  if (!LM) return;
  flick = Math.sin(TIME * 13) + Math.sin(TIME * 7.7) + Math.sin(TIME * 2.1) > 1.9 ? 0.25 : 1;
  const anew = LMK.of !== LMS || LMK.flick !== flick;
  if (anew) {
    if (!LMK.map || LMK.map.length !== LM.length) LMK.map = new Float32Array(LM.length);
    for (let i = 0; i < LM.length; i++) LMK.map[i] = LMS[i] + LMF[i] * flick;
    Object.assign(LMK, { of: LMS, flick });
  }
  for (const l of LAMPS) {
    if (!l.bk) continue;
    const lv = l.off ? 1 : Math.round(lampBeat(l) * 20) / 20; // (in steps: a slow swell need not lay its light anew every frame)
    lampShare(l, LMK.map, lv - (anew ? 1 : (l.kept ?? 1)));
    l.kept = lv;
  }
  LM.set(LMK.map);
  addDynLights();
}
// ----- broken lamps: a level lamp with `fl` set to one of these names has a fault of its own, out of step with every other
// lamp (`fl: 1` is the old shared flicker, `dead: true` a lamp that is out: no light, a dark lens, no glow). Each takes the
// time and the lamp's own seed and gives how much of its light it gives now, 0 to 1; the same every time for the same time
const FLICKER = {
  // mostly steady, then every few seconds a short fit of rapid stutter with a buzz (the starter is going)
  buzz: (t, s) => {
    const n = Math.floor(t / 2.6 + s),
      at = (t / 2.6 + s - n) * 2.6 - hsh(n, 1, 41) * 1.8;
    return at > 0 && at < 0.12 + hsh(n, 2, 41) * 0.35 ? (hsh(Math.floor(t * 28), 3, 41) < 0.5 ? 0.25 : 1) : 1;
  },
  // nervous and uneven: dips and drops all the time, never quite dark
  flicker: (t, s) => {
    const v = hsh(Math.floor(t * 11 + s * 13), 4, 41);
    return v < 0.1 ? 0.15 : v < 0.3 ? 0.55 + v : 1;
  },
  // nearly dead: a faint glow, now and then it tries to strike and sputters bright for a moment
  dying: (t, s) => {
    const n = Math.floor(t * 0.9 + s);
    return hsh(n, 5, 41) < 0.35 && hsh(Math.floor(t * 20), 6, 41) < 0.55 ? 0.85 : 0.07;
  },
};
// what sets a broken lamp out of step with the others: its own seed, or where it hangs
const lampSeed = l => l.seed ?? l.x * 0.37 + l.y * 0.61;
// how much of its light a lamp gives this frame: a broken lamp's fault, the shared flicker (`fl: 1`), or all of it
function lampLevel(l) {
  return l.bk ? (l.lv ?? 1) : l.fl ? flick : 1;
}
// a broken lamp's level this frame from its fault (FLICKER), and a buzz when a buzzing lamp starts a fit near you
function lampBeat(l) {
  const lv = FLICKER[l.fl](TIME, lampSeed(l)),
    was = l.lv ?? 1;
  l.lv = lv;
  if (lv < 0.5 && was >= 0.5 && l.fl === "buzz" && TIME - (l.sndT ?? -9) > 0.6 && Math.hypot(l.x - P.x, l.y - P.y) < 9) {
    l.sndT = TIME; // one buzz a fit
    sfx("buzz", 0.35, { pos: [l.x, l.y] });
  }
  return lv;
}
// k times all the light of a broken lamp, laid over the map m
function lampShare(l, m, k) {
  const b = l.bk;
  if (k) for (let i = 0; i < b.length; i += 2) m[b[i]] += b[i + 1] * k;
}
// a fluorescent tube's starter buzzing and ticking as the lamp stutters
SFX.buzz = (nz, tone) => {
  tone("sawtooth", 120, 118, 0.16, 0.05);
  tone("square", 240, 236, 0.12, 0.025);
  nz(0.08, 3800, 2600, 0.06, "bandpass", 3);
};
// the light at a point of the deck, from this frame's light map
function lmAt(x, y) {
  const i = (x * LR) | 0,
    j = (y * LR) | 0;
  return i < 0 || j < 0 || i >= LMW || j >= LMH ? 0 : LM[j * LMW + i];
}
// the same along a wall (side 0: it runs along y), running evenly from texel to texel instead of in steps
function lmWall(x, y, side) {
  const t = (side ? x : y) * LR - 0.5,
    a = Math.floor(t),
    A = side ? lmAt((a + 0.5) / LR, y) : lmAt(x, (a + 0.5) / LR),
    B = side ? lmAt((a + 1.5) / LR, y) : lmAt(x, (a + 1.5) / LR);
  return A <= 0 ? B : B <= 0 ? A : A + (B - A) * (t - a); // (a texel inside the next wall has no light of its own)
}
// how dark something is: distance fog minus the light falling on it
let AMB = 0.48, // base darkness of an unlit surface: lower is brighter (a room may set its own)
  LGAIN = 1; // how strongly lamps light surfaces when drawn; with a high AMB this gives deep shadows and bright pools
// how dark a point at distance dist is: the room's darkness and fog minus the light falling on it
function lightAt(x, y, dist) {
  return AMB + dist * ((CUR && CUR.fog) || 0.1) - lmAt(x, y) * 1.5 * LGAIN + DARK;
}
let DUST = [];
// n specks of dust drifting round the level's lamps
function makeDust(n) {
  DUST = [];
  for (let i = 0; LAMPS.length && i < n; i++) {
    const l = LAMPS[i % LAMPS.length];
    DUST.push({ x: l.x + (rnd() - 0.5) * 2, y: l.y + (rnd() - 0.5) * 2, z: 0.15 + rnd() * 0.8, ph: rnd() * 6, l });
  }
}

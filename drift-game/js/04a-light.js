// ===== lamps and light maps: the level's lamps baked into a light map (bakeLight, a few tiles a frame with bakeMore), this
// frame's flicker and moving lights on top (updLight), how lit a point is (lmAt, lightAt), and dust drifting in the lamps' light =====
let LAMPS = []; // the level's lamps (06-level buildRoom)
const LR = 6; // light map points per cell
let LMW, LMH, LMS, LMF, LM;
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
  const sol = new Uint8Array(MW * MH);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) sol[y * MW + x] = MAP[y][x] !== "." && MAP[y][x] !== "D" ? 1 : 0;
  BAKE = { sol, q: [] };
  if (!near) bakeTile(0, 0, MW, MH);
  else {
    const T = 2; // tiles of 2 x 2 cells, the nearest first
    for (let y = 0; y < MH; y += T) for (let x = 0; x < MW; x += T) BAKE.q.push([x, y, Math.min(MW, x + T), Math.min(MH, y + T)]);
    const [nx, ny, r] = near,
      far = t => Math.hypot(clamp(nx, t[0], t[2]) - nx, clamp(ny, t[1], t[3]) - ny);
    BAKE.q.sort((a, b) => far(b) - far(a)); // popped from the end
    while (BAKE.q.length && far(BAKE.q[BAKE.q.length - 1]) < r) bakeTile(...BAKE.q.pop());
  }
  if (!BAKE.q.length) BAKE = null;
  LM[0] = -9;
}
// bake more of a light bake that is still going on, for about this many milliseconds; true when there is none left
function bakeMore(ms) {
  const t0 = performance.now();
  while (BAKE && BAKE.q.length && performance.now() - t0 < ms) bakeTile(...BAKE.q.pop());
  if (BAKE && !BAKE.q.length) BAKE = null;
  return !BAKE;
}
// bake the light of the cells cx0..cx1-1, cy0..cy1-1 (bakeLight)
function bakeTile(cx0, cy0, cx1, cy1) {
  const S = BAKE.sol,
    sol = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || S[y * MW + x] === 1;
  const clear = (ax, ay, bx, by) => {
    const d = Math.hypot(bx - ax, by - ay),
      n = Math.ceil(d / 0.08);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      if (sol(Math.floor(ax + (bx - ax) * t), Math.floor(ay + (by - ay) * t))) return false;
    }
    return true;
  };
  const A = d => Math.max(0, 1 - d / 0.42),
    I0 = cx0 * LR,
    I1 = cx1 * LR,
    J0 = cy0 * LR,
    J1 = cy1 * LR;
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
    if (!l.off)
      box(l.x - l.r, l.y - l.r, l.x + l.r, l.y + l.r, (k, x, y) => {
        const d = Math.hypot(x - l.x, y - l.y);
        if (d >= l.r || !clear(l.x, l.y, x, y)) return;
        (l.fl ? LMF : LMS)[k] += l.i * 1.15 * (1 - d / l.r) ** 1.6;
      });
}
let flick = 1;
// this frame's light map: the baked light, flickering lamps at their current flicker, then the moving lights on top
function updLight() {
  if (!LM) return;
  flick = Math.sin(TIME * 13) + Math.sin(TIME * 7.7) + Math.sin(TIME * 2.1) > 1.9 ? 0.25 : 1;
  for (let i = 0; i < LM.length; i++) LM[i] = LMS[i] + LMF[i] * flick;
  addDynLights();
}
// the light at a point of the deck, from this frame's light map
function lmAt(x, y) {
  const i = (x * LR) | 0,
    j = (y * LR) | 0;
  return i < 0 || j < 0 || i >= LMW || j >= LMH ? 0 : LM[j * LMW + i];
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

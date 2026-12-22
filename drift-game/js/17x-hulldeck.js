// ===== out on a hull, on your feet: the open deck of a ship far bigger than yours, space all round it =====
// A walking level with `hull` lies on the outside of the big ship you were caught by (17s). Overhead and past its edges is the same
// space the flight shows, seen from where your eye is on it (hullSky). It pulls at you weakly, so you leap high and come down slowly
// (stats "grav" and "jumpV"), onto what stands on its deck too (13y `leap`). There is no air: what you hear comes through your suit and your
// soles (acoustics "vacuum"), and your own breath (hullBreath).
//   hull: { at: [x, y] (where your own ship's middle lies on this level's map), deck: its height, big: the big ship (17s), concord: which way
//           the Concord stands on the deck (radians), pull: [gravity, a jump's speed],
//           roofs: [[x0, y0, x1, y1, z], ...] what hangs over the deck, how high (your helmet stays under it) }
// The level's east is the way to its tower; places in space come from hullAt and hullDir.
const HULL = {
  unit: BRIDGE.unit, // cells of a deck to a cell of space
  air: 0.55, // how much you can steer in a leap (a share of what your legs do on the deck)
  breath: 3.4, // seconds a breath, at rest; quicker when you run and when they hunt you
  fog: 0.16, // how much of the visor's foot a breath fogs
  helmet: 0.2, // from your eye to the top of the helmet
};
const HD = {
  on: null, // the level's `hull`, while you are on it
  br: 0, // breaths since you came out
  halos: [],
};
on("built", c => {
  HD.on = LEVEL.hull || null;
  c.sky = HD.on ? OUTB : null;
  dropMods("hull");
  if (!HD.on) return;
  const [g, v] = HD.on.pull;
  addMod("hull", "grav", { mul: g / MOVE.grav });
  addMod("hull", "jumpV", { mul: v / MOVE.jumpV });
  addMod("hull", "airAccel", { mul: HULL.air / MOVE.airAccel });
  bigHold(HD.on.big);
  // it has turned meanwhile: the Concord stands where the level wants it (`concord`: which way, on the deck)
  const C = spaceWorld().concord.at,
    yaw = Math.atan2(C.y - BIG.y, C.x - BIG.x) - HD.on.concord + PI;
  bigSet(HD.on.big, "hold", bigP(), yaw);
  for (const k of ["eye", 0, 1, 2, 3, "ports"]) BIG.lit[k] = -99;
});
// a direction on the deck (east, south, up) and a place on it, in space
const hullDir = v => BIG.B.f.map((f, i) => -f * v[0] - BIG.B.r[i] * v[1] + BIG.B.u[i] * v[2]);
const hullAt = p =>
  bigAt([
    BIG.on.rest[0] - (p[0] - HD.on.at[0]) / HULL.unit,
    -(p[1] - HD.on.at[1]) / HULL.unit,
    CREW.floor + (p[2] - HD.on.deck) / HULL.unit,
  ]);
// space, from your eye on the deck, into CUR.sky, before the deck is drawn over it (13-walkview); called with the walking camera set
function hullSky() {
  const [x, y, z] = hullAt([CX, CY, CHt + PF]);
  Object.assign(EC, { x, y, z, f: hullDir([DX, DY, 0]), r: hullDir([-DY, DX, 0]), u: BIG.B.u, fv: W / 2 / Math.hypot(PX, PY) });
  camSlide(HZ, FV);
  HD.halos = drawSky();
  camSlide();
  CUR.sky.set(FB);
}
// the space camera (17-eva EC) as the walking camera in the level's own cells, for whatever `draw` draws with drawModel, streak3 and
// evaProj: it stands over the deck, hides behind what is there and hides what is behind it (one ZBUF)
function deckDraw(draw) {
  Object.assign(EC, { x: CX, y: CY, z: CHt + PF, f: [DX, DY, 0], r: [-DY, DX, 0], u: [0, 0, 1], fv: W / 2 / Math.hypot(PX, PY) });
  camSlide(HZ, FV);
  draw();
  camSlide();
}
// the lights out there that nothing on the deck hides, for the finish (walkPost)
const hullGlows = () =>
  HD.halos
    .filter(h => {
      const x = h.x | 0,
        y = h.y | 0;
      return x >= 0 && y >= 0 && x < W && y < H && ZBUF[y * W + x] === 0;
    })
    .sort((a, b) => b.r * b.i - a.r * a.i)
    .slice(0, 16);
// under something that hangs over the deck you can leap no higher than it
function hullRoof() {
  const z = P.jz + riseAt(P.x, P.y) + EYE + HULL.helmet;
  for (const [x0, y0, x1, y1, top] of HD.on.roofs || [])
    if (P.x > x0 && P.x < x1 && P.y > y0 && P.y < y1 && z > top && z - top < 1)
      return ((P.jz -= z - top), (P.jv = Math.min(P.jv, -0.2)));
}
// your breath: slow at rest, quick when you run or they are after you
on("tick", d => {
  if (!HD.on) return;
  hullRoof();
  HD.br += (d.dt / HULL.breath) * (P.run ? 1.7 : 1) * (HOSTILE ? 1.35 : 1);
});
// ---- light out there that comes and goes: a gun's flash, a searchlight, a fire on the plates ----
// a surface under more light than its colour has shades for (dark plates in a searchlight): for each of the 16 flat colours and the
// skin tones, OVERS steps up from its full light, each the nearest shade the palette has of any colour; under warm light, then under cold
const OVERS = 28,
  OVERC = 16 + FLESH.rgb.length,
  OVERLIT = new Uint16Array(OVERC * OVERS * 2);
function overlitFill() {
  for (let j = 0; j < OVERLIT.length; j++) {
    const c = ((j / OVERS) | 0) % OVERC,
      own = (c < 16 ? 16 + c * NL : XS + (c - 16) * NL) * 3,
      up = 1 + ((j % OVERS) + 1) * 0.09,
      L = (XRGB[own] * 0.3 + XRGB[own + 1] * 0.55 + XRGB[own + 2] * 0.15) * up + 2,
      [r, g, b] = (j < OVERC * OVERS ? [1.24, 0.98, 0.72] : [0.8, 1, 1.24]).map(
        (k, i) => XRGB[own + i] * up * 0.45 + L * k * 0.55,
      );
    let best = 1e9;
    for (let v = 16; v < XE; v++) {
      const d = (XRGB[v * 3] - r) ** 2 * 0.8 + (XRGB[v * 3 + 1] - g) ** 2 + (XRGB[v * 3 + 2] - b) ** 2 * 0.6;
      if (d < best) ((best = d), (OVERLIT[j] = v));
    }
  }
}
// every pixel that stands there is lifted out of the dark by how it faces the light: which way it faces is read from the depths beside it
// (one over the depth is a plane across the picture). Worked out for every 2 x 2 pixels. lights: { from: [x, y, z] towards it, k: shades }
// far off; { at, r, k } a glow r cells round; { spot: from where, to, wide: half its angle, k } a beam. cold: its light is
// blue-white (a beam's always), else that of a fire
function hullLight(lights) {
  if (!lights.length) return;
  if (!OVERLIT[0]) overlitFill();
  const n = lights.length,
    fx = W / 2 / Math.hypot(PX, PY),
    ez = CHt + PF,
    top = XE;
  const L = lights.map(l => {
    if (l.from)
      return { t: 0, k: l.k, cold: l.cold, a: [-DY * l.from[0] + DX * l.from[1], l.from[2], DX * l.from[0] + DY * l.from[1]] };
    const p = l.at || l.spot,
      x = p[0] - CX,
      y = p[1] - CY,
      a = [-DY * x + DX * y, p[2] - ez, DX * x + DY * y]; // where it is from your eye: right, up, ahead
    if (l.at) return { t: 1, k: l.k, cold: l.cold, a, r: l.r };
    const u = l.to[0] - CX,
      v = l.to[1] - CY,
      b = [-DY * u + DX * v, l.to[2] - ez, DX * u + DY * v],
      d = norm3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]);
    return { t: 2, k: l.k, cold: true, a, d, c: Math.cos(l.wide), in: Math.cos(l.wide * 0.84) };
  });
  for (let y = 0; y < H; y += 2)
    for (let x = 0; x < W; x += 2) {
      const i = y * W + x,
        sx = (x - W / 2) / fx,
        sy = (HZ - y) / FV;
      let z = ZBUF[i],
        A = 0,
        B = 1,
        C = 0; // which way it faces: right, up, ahead
      if (z > 0) {
        const zx = x + 2 < W ? ZBUF[i + 2] : 0,
          zy = y + 2 < H ? ZBUF[i + 2 * W] : 0,
          gx = Math.abs(zx - z) < z * 0.12 ? (zx - z) / 2 : x > 1 ? (z - ZBUF[i - 2]) / 2 : 0,
          gy = Math.abs(zy - z) < z * 0.12 ? (zy - z) / 2 : y > 1 ? (z - ZBUF[i - 2 * W]) / 2 : 0;
        A = gx * fx;
        B = -gy * FV;
        C = z - A * sx - B * sy;
        const m = -1 / Math.sqrt(A * A + B * B + C * C + 1e-12);
        A *= m;
        B *= m;
        C *= m;
      } else if (sy < 0 && COVER[i])
        z = -sy / (ez - HD.on.deck); // the deck itself: it keeps no depth
      else continue;
      const t = 1 / z;
      let s = 0,
        cold = 0;
      for (let j = 0; j < n; j++) {
        const l = L[j],
          a = l.a;
        if (l.t === 0) {
          const f = A * a[0] + B * a[1] + C * a[2];
          const q = l.k * (f > 0 ? 0.22 + 0.78 * f : 0.1);
          s += q;
          if (l.cold) cold += q;
          continue;
        }
        const vx = a[0] - sx * t,
          vy = a[1] - sy * t,
          vz = a[2] - t,
          d2 = vx * vx + vy * vy + vz * vz;
        if (l.t === 1) {
          if (d2 > l.r * l.r) continue;
          const d = Math.sqrt(d2) + 0.01,
            f = (A * vx + B * vy + C * vz) / d;
          const q = l.k * (1 - d / l.r) ** 1.4 * (f > 0 ? 0.35 + 0.65 * f : 0.15);
          s += q;
          if (l.cold) cold += q;
          continue;
        }
        const w = -(vx * l.d[0] + vy * l.d[1] + vz * l.d[2]) / Math.sqrt(d2);
        if (w <= l.c) continue;
        const f = (A * vx + B * vy + C * vz) / Math.sqrt(d2),
          q = l.k * Math.min(1, (w - l.c) / (l.in - l.c)) * (f > 0 ? 0.3 + 0.7 * f : 0.08);
        s += q;
        cold += q;
      }
      if (s < 0.06) continue;
      const over = cold > s / 2 ? OVERC * OVERS - 1 : -1;
      for (let q = 0; q < 4; q++) {
        const xx = x + (q & 1),
          yy = y + (q >> 1);
        if (xx >= W || yy >= H) continue;
        const o = yy * W + xx,
          v = FB[o];
        if (v < 16 || (v >= top && v < XS)) continue;
        const own = v - (v < top ? 16 : XS),
          li = (own % NL) - ((s * 8 + BAY[((yy & 3) << 2) | (xx & 3)]) | 0);
        FB[o] =
          li >= 0 ? v - (own % NL) + li : OVERLIT[over + (((own / NL) | 0) + (v < top ? 0 : 16)) * OVERS + Math.min(OVERS, -li)];
      }
    }
}

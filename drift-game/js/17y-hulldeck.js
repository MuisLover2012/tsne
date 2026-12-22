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
  if (!OVERLIT[0]) overlitFill();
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
  OVERLIT = new Uint16Array(OVERC * OVERS * 2),
  OVERAT = new Uint16Array(XN), // where a shade's colour starts in it
  OVERLI = new Uint8Array(XN).fill(255); // and which of the colour's shades it is (255: it takes no light)
function overlitFill() {
  for (let v = 16; v < XN; v++)
    if (v < XE || v >= XS) {
      const own = v - (v < XE ? 16 : XS);
      OVERAT[v] = (((own / NL) | 0) + (v < XE ? 0 : 16)) * OVERS;
      OVERLI[v] = own % NL;
    }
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
// does a light far off reach the place x, y, z through one of its windows
function paneLit({ from, panes }, x, y, z) {
  for (const [ax, at, lo, hi, z0, z1] of panes) {
    const k = (at - (ax ? y : x)) / from[ax],
      side = ax ? x + from[0] * k : y + from[1] * k,
      up = z + from[2] * k;
    if (k > 0 && side > lo && side < hi && up > z0 && up < z1) return true;
  }
  return false;
}
// every pixel that stands there is lifted out of the dark by how it faces the light: which way it faces is read from the depths beside it
// (one over the depth is a plane across the picture). Worked out for every 2 x 2 pixels. lights: { from: [x, y, z] towards it, k: shades }
// far off; { at, r, k } a glow r cells round; { spot: from where, to, wide: half its angle, k } a beam. cold: its light is
// blue-white (a beam's always), else that of a fire. A light far off may come in through windows only, and what stands between them throws its
// shadow (box: only this part of the picture): panes: [[0 (a wall across x) or 1 (across y), where, from, to, from what height, to what height]]
function hullLight(lights, [bx0, by0, bx1, by1] = [0, 0, W - 1, H - 1]) {
  lights = lights.filter(l => l.k > 0.12 && (l.from || inView(l.at || l.to, l.at ? l.r : 9))); // (what falls outside the picture costs nothing)
  if (!lights.length) return;
  if (!OVERLIT[0]) overlitFill();
  const fx = W / 2 / Math.hypot(PX, PY),
    ez = CHt + PF,
    Q = HULLQ,
    n = Math.min(lights.length, 12) * 12,
    ahead = (v, j) => ((Q[j] = -DY * v[0] + DX * v[1]), (Q[j + 1] = v[2]), (Q[j + 2] = DX * v[0] + DY * v[1])); // right, up, ahead of your eye
  // how far apart it reads the depth to tell which way a thing faces: wider for a `broad` light, where someone stands close (steps of voxels even out)
  const span = lights.some(l => l.broad) ? 7 : 2;
  const panes = []; // of the lights far off, in their order
  let far = 0, // the lights far off come first
    plate = 0, // what they give the deck, which faces up all over
    plateCold = 0;
  for (const back of [false, true])
    for (const l of lights) {
      if (!l.from !== back || far >= n) continue;
      const j = far;
      Q[j] = l.k;
      Q[j + 1] = l.cold || l.spot ? 1 : 0;
      Q[j + 5] = 0;
      far += 12;
      if (l.from) {
        ahead(l.from, j + 2);
        panes.push(l.panes ? l : null);
        const q = l.k * (Q[j + 3] > 0 ? 0.22 + 0.78 * Q[j + 3] : 0.1);
        plate += q;
        plateCold += q * Q[j + 1];
        continue;
      }
      const p = l.at || l.spot,
        b = j / 3; // (what part of the picture it can reach)
      ahead([p[0] - CX, p[1] - CY, p[2] - ez], j + 2);
      Q[j + 5] = l.r || 0;
      HULLB[b] = HULLB[b + 2] = 1e9;
      HULLB[b + 1] = HULLB[b + 3] = -1e9;
      if (l.at) {
        hullReach(b, l.at, l.r, fx, ez);
        continue;
      }
      const far10 = Math.hypot(l.to[0] - p[0], l.to[1] - p[1], l.to[2] - p[2]) * l.wide * 1.3 + 1.5,
        low = Math.min(1, 9 / Math.max(1, p[2] - l.to[2])); // (its pool, and what of the beam is under 9 cells: nothing on the deck is higher)
      hullReach(b, l.to, far10, fx, ez);
      hullReach(b, l.to.map((v, i) => v + (p[i] - v) * low), far10, fx, ez); // prettier-ignore
      ahead(norm3([l.to[0] - p[0], l.to[1] - p[1], l.to[2] - p[2]]), j + 6);
      Q[j + 9] = Math.cos(l.wide);
      Q[j + 10] = 1 / (Math.cos(l.wide * 0.84) - Q[j + 9]);
      Q[j + 11] = Q[j + 9] * Q[j + 9];
    }
  far = lights.reduce((m, l) => m + (l.from ? 12 : 0), 0);
  for (let y = Math.max(0, by0) & ~1; y < H - 1 && y <= by1; y += 2) {
    const sy = (HZ - y) / FV,
      deck = HD.on && sy < 0 ? -sy / (ez - HD.on.deck) : 0;
    let on = 0; // the lights near by that reach this row
    for (let j = far; j < n; j += 12) if (y >= HULLB[j / 3 + 2] && y <= HULLB[j / 3 + 3]) HULLON[on++] = j;
    for (let x = Math.max(0, bx0) & ~1; x < W - 1 && x <= bx1; x += 2) {
      const i = y * W + x,
        sx = (x - W / 2) / fx;
      let z = ZBUF[i],
        A = 0,
        B = 1,
        C = 0, // which way it faces: right, up, ahead
        known = z <= 0, // (worked out once a light reaches it; the deck itself faces up)
        s = 0,
        cold = 0;
      if (z > 0) {
        if (far) {
          hullFace(i, x, y, z, sx, sy, fx, span);
          known = true;
          A = HULLN[0];
          B = HULLN[1];
          C = HULLN[2];
        }
        for (let j = 0; j < far; j += 12) {
          const w = panes[j / 12];
          if (w && !paneLit(w, CX + (DX - DY * sx) / z, CY + (DY + DX * sx) / z, ez + sy / z)) continue;
          const f = A * Q[j + 2] + B * Q[j + 3] + C * Q[j + 4],
            q = Q[j] * (f > 0 ? 0.22 + 0.78 * f : 0.1);
          s += q;
          cold += q * Q[j + 1];
        }
      } else if (deck > 0 && COVER[i]) {
        z = deck; // the deck itself: it keeps no depth
        s = plate;
        cold = plateCold;
      } else continue;
      const t = 1 / z;
      for (let a = 0; a < on; a++) {
        const j = HULLON[a];
        if (x < HULLB[j / 3] || x > HULLB[j / 3 + 1]) continue;
        const vx = Q[j + 2] - sx * t,
          vy = Q[j + 3] - sy * t,
          vz = Q[j + 4] - t,
          d2 = vx * vx + vy * vy + vz * vz,
          r = Q[j + 5];
        if (r > 0) {
          if (d2 > r * r) continue;
        } else {
          const to = vx * Q[j + 6] + vy * Q[j + 7] + vz * Q[j + 8];
          if (to >= 0 || to * to < Q[j + 11] * d2) continue; // (outside the beam: nearly all of the picture)
        }
        if (!known) {
          hullFace(i, x, y, z, sx, sy, fx, span);
          known = true;
          A = HULLN[0];
          B = HULLN[1];
          C = HULLN[2];
        }
        const d = Math.sqrt(d2) + 0.01,
          f = (A * vx + B * vy + C * vz) / d;
        let q = Q[j];
        if (r > 0) {
          const u = 1 - d / r;
          q *= u * (0.4 + 0.6 * u) * (f > 0 ? 0.35 + 0.65 * f : 0.15);
        } else {
          const w = -(vx * Q[j + 6] + vy * Q[j + 7] + vz * Q[j + 8]) / d - Q[j + 9];
          if (w <= 0) continue;
          q *= Math.min(1, w * Q[j + 10]) * (f > 0 ? 0.3 + 0.7 * f : 0.08);
        }
        s += q;
        cold += q * Q[j + 1];
      }
      if (s < 0.06) continue;
      const over = cold > s / 2 ? OVERC * OVERS - 1 : -1;
      for (let q = 0; q < 4; q++) {
        const o = i + (q & 1) + (q >> 1) * W,
          v = FB[o],
          li = OVERLI[v];
        if (li === 255) continue;
        const by = (s * 8 + BAY[(((y & 2) + (q >> 1)) << 2) | ((x & 2) + (q & 1))]) | 0;
        FB[o] = li >= by ? v - by : OVERLIT[over + OVERAT[v] + Math.min(OVERS, by - li)];
      }
    }
  }
}
// which way what stands at pixel (x, y) faces, read from the depths `span` pixels beside it: HULLN = right, up, ahead of your eye
function hullFace(i, x, y, z, sx, sy, fx, span) {
  const zx = ZBUF[i + span],
    zy = y + span < H ? ZBUF[i + span * W] : 0,
    A = (Math.abs(zx - z) < z * 0.12 ? (zx - z) / span : x >= span ? (z - ZBUF[i - span]) / span : 0) * fx,
    B = -(Math.abs(zy - z) < z * 0.12 ? (zy - z) / span : y >= span ? (z - ZBUF[i - span * W]) / span : 0) * FV,
    C = z - A * sx - B * sy,
    m = -1 / Math.sqrt(A * A + B * B + C * C + 1e-12);
  HULLN[0] = A * m;
  HULLN[1] = B * m;
  HULLN[2] = C * m;
}
const HULLN = new Float64Array(3);
// widen the part of the picture light b can reach by all that lies within r of p: HULLB[b...] = first x, last x, first y, last y
function hullReach(b, p, r, fx, ez) {
  const dx = p[0] - CX,
    dy = p[1] - CY,
    right = -DY * dx + DX * dy,
    up = p[2] - ez,
    z = DX * dx + DY * dy,
    all = z < r + 0.3, // (you stand in it, or nearly)
    at = v => v / (v > 0 ? z - r : z + r),
    box = all ? [0, W, 0, H] : [W / 2 - at(r - right) * fx, W / 2 + at(right + r) * fx, HZ - at(up + r) * FV, HZ + at(r - up) * FV]; // prettier-ignore
  HULLB[b] = Math.min(HULLB[b], box[0] - 2);
  HULLB[b + 1] = Math.max(HULLB[b + 1], box[1] + 2);
  HULLB[b + 2] = Math.min(HULLB[b + 2], box[2] - 2);
  HULLB[b + 3] = Math.max(HULLB[b + 3], box[3] + 2);
}
const HULLB = new Float32Array(48), // where in the picture each of its lights reaches
  HULLON = new Int32Array(12); // those that reach the row being lit
const HULLQ = new Float32Array(144); // its lights, twelve numbers each: how strong, cold, where (or which way), how far, a beam's way and edge

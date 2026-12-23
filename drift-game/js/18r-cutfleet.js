// ===== the fleet round a space cutscene, and the Concord far off: the world between the stars =====
// The lore (world bible): no planets and no sun near, only far stars; hundreds of thousands of old, patched ships
// drifting together as one web; at its centre the Concord, the biggest ship of all: two separate rings round a huge
// sphere where the reactor burns, and a huge dock. A scene in space shows them with two header lines (CUTSCENES.md):
//   fleet [seed N] [clear R]           old hulls at every distance, their window lights and blinking pin lights, slow
//                                      shuttles, far lights past them, dust streaking past a moving camera; no sun.
//                                      The way from the scene's start (0 0 0) to the Concord is kept clear (R cells)
//   concord at X Y Z [radius R]        the Concord there, its sphere R cells across the middle (it lights the ships)
// Everything sits at its real place in 3D, so it slides past with true parallax as the camera moves. Hull models are
// made from a seed (fleetHull) out of the same boxes as SHIPS (18p); a few are in SHIPS for scenes to place by hand.

// the numbers
const FLEET = {
  hulls: 190, // old ships round the way
  far: 900, // lights of ships too far off to see
  shuttles: 28, // small craft moving between them
  clear: 80, // cells kept clear round the way to the Concord
  span: [-1400, 6400], // along the way, from the start
  reach: 1500, // how far out to the sides the near fleet goes
  flat: 0.55, // the fleet is flatter up and down than across
  motes: 70, // dust round the camera
  moteBox: 60,
};

// ---- hulls ----
// an old hull from a seed: kind 0 a spine of modules, 1 a habitat block, 2 a stepped drum, 3 a half-stripped wreck; L
// long. Plates in steel and dark blue with mismatched patch bands, radiator fins (the reactor's heat, the only way to
// lose it out here), masts; lights: its windows in rows (most dark), pin lights at its ends and mast tips
function fleetHull(seed, kind, L) {
  let n = 0;
  const R = () => hsh(seed, n++, 4242),
    pick = a => a[(R() * a.length) | 0],
    boxes = [],
    lights = [],
    nav = [],
    box = (x0, x1, y0, y1, z0, z1, c) => boxes.push([x0 * L, x1 * L, y0 * L, y1 * L, z0 * L, z1 * L, c]);
  let hy, hz; // the main body's half width and height
  if (kind === 0) {
    hy = hz = 0.04;
    box(-0.5, 0.42, -hy, hy, -hz, hz, 15);
    for (let x = -0.38; x < 0.3; x += 0.07 + R() * 0.06) {
      const w = 0.05 + R() * 0.06,
        l = 0.05 + R() * 0.06,
        c = pick([14, 15, 13, 8, 15]);
      if (R() < 0.35) {
        box(x, x + l, 0.01, w + 0.01, -w * 0.6, w * 0.6, c);
        box(x, x + l, -w - 0.01, -0.01, -w * 0.6, w * 0.6, pick([14, 15, 8]));
      } else box(x, x + l, -w, w, -w, w, c);
    }
    box(0.3, 0.5, -0.07, 0.07, -0.06, 0.08, 14);
    box(0.36, 0.46, -0.04, 0.04, 0.08, 0.12, 15);
    hy = 0.07;
    hz = 0.08;
  } else if (kind === 2) {
    const a = 0.11,
      b = 0.045;
    hy = hz = a;
    box(-0.5, 0.45, -a, a, -b, b, 15);
    box(-0.5, 0.45, -b, b, -a, a, 15);
    box(-0.5, 0.45, -0.085, 0.085, -0.085, 0.085, 14);
    for (let x = -0.4; x < 0.4; x += 0.16 + R() * 0.08) box(x, x + 0.025, -0.095, 0.095, -0.095, 0.095, pick([13, 8, 14]));
    box(0.45, 0.56, -0.05, 0.05, -0.05, 0.05, 14);
  } else {
    hy = 0.16;
    hz = 0.1;
    const x0 = kind === 3 ? -0.15 : -0.5;
    box(x0, 0.5, -hy, hy, -hz, hz, 15);
    box(x0 + 0.1, 0.25, -0.12, 0.12, hz, hz + 0.05, 14);
    box(x0 + 0.25, 0.1, -0.07, 0.07, hz + 0.05, hz + 0.09, 15);
    box(0.5, 0.56, -0.05, 0.05, -0.04, 0.04, 14);
    for (let k = 0; k < 3; k++) {
      const x = x0 + 0.05 + R() * (0.4 - x0),
        y = (R() - 0.5) * 0.2;
      box(x, x + 0.1 + R() * 0.06, y - 0.04, y + 0.04, -hz - 0.07, -hz, pick([14, 13, 8]));
    }
    if (kind === 3)
      // the stripped half: bare frames where the plating was taken
      for (let x = -0.5; x < -0.15; x += 0.07) {
        box(x, x + 0.012, -hy, hy, -hz, -hz + 0.012, 14);
        box(x, x + 0.012, -hy, hy, hz - 0.012, hz, 14);
        box(x, x + 0.012, hy - 0.012, hy, -hz, hz, 14);
        box(-0.5, -0.15, hy - 0.01, hy, -0.005, 0.005, 13);
      }
  }
  // patch bands round the body, in plate that doesn't match
  for (let k = 0, m = 2 + R() * 4; k < m; k++) {
    const x = -0.45 + R() * 0.85,
      e = 0.004;
    box(x, x + 0.02 + R() * 0.05, -hy - e, hy + e, -hz - e, hz + e, pick([13, 8, 14, 0]));
  }
  // radiator fins at the stern: wide thin plates, up and down or out to the sides
  if (kind !== 3 && R() < 0.8) {
    const up = R() < 0.5,
      s = 0.18 + R() * 0.2;
    for (const sg of [-1, 1])
      up
        ? box(-0.48, -0.3, -0.004, 0.004, sg > 0 ? hz : -hz - s, sg > 0 ? hz + s : -hz, 15)
        : box(-0.48, -0.3, sg > 0 ? hy : -hy - s, sg > 0 ? hy + s : -hy, -0.004, 0.004, 15);
  }
  // masts, with a blinking red light on top
  for (let k = 0, m = R() * 3; k < m; k++) {
    const x = -0.3 + R() * 0.6,
      h = 0.08 + R() * 0.15;
    box(x, x + 0.006, -0.003, 0.003, hz, hz + h, 14);
    nav.push([x * L, 0, (hz + h) * L + 0.3, 18, R()]);
  }
  // window rows down both sides, lit in runs
  const gap = Math.max(1.1, L * 0.016);
  for (const sg of [-1, 1])
    for (let row = 0, rows = 1 + ((R() * 3) | 0); row < rows; row++) {
      const z = (-0.6 + (row + 0.5) * (1.2 / rows)) * hz * L,
        warm = pick([19, 19, 19, 20, 28, 27]);
      for (let x = -0.45 * L; x < 0.45 * L; x += gap)
        if (hsh(seed + row, (x / (gap * 5)) | 0, 77) < 0.42 && R() < 0.8) lights.push([x, sg * (hy * L + 0.08), z, warm]);
    }
  nav.push([0.56 * L + 0.3, 0, 0, 28, R()], [-0.4 * L, hy * L + 0.3, 0, 18, R()], [-0.4 * L, -hy * L - 0.3, 0, 22, R()]);
  return { name: "Hull", glow: [255, 180, 110], eng: [], boxes, lights, nav, len: L, tile: Math.max(2.5, L / 14) };
}
// a few hulls for scenes to place by hand (cast wreck = ship hulkA at X Y Z)
Object.assign(SHIPS, { hulkA: fleetHull(11, 0, 150), hulkB: fleetHull(23, 1, 110), hulkC: fleetHull(37, 2, 130) });
// a tiny shuttle: a cab and a cargo box
const SHUTTLE = {
  boxes: [
    [-1.2, 0.6, -0.5, 0.5, -0.4, 0.4, 14],
    [0.6, 1.3, -0.35, 0.35, -0.3, 0.3, 13],
    [1.3, 1.35, -0.25, 0.25, -0.1, 0.15, 20],
  ],
};
// the fleet for a scene, laid out once from its seed: hulls, far lights, shuttles
function fleetLayout(sc) {
  const seed = sc.fleet.seed || 1,
    key = seed + ":" + (sc.fleet.clear ?? FLEET.clear) + ":" + (sc.concord ? sc.concord.at.x : 0);
  if (sc.fleetKey === key) return sc.fleetL;
  let n = 0;
  const R = () => hsh(seed, n++, 9191),
    C = concordAt({ concord: sc.concord }),
    ax = C ? norm3([C.x, C.y, C.z]) : [1, 0, 0],
    side = norm3(cross3(ax, [0, 0, 1])),
    up = cross3(side, ax),
    clear = sc.fleet.clear ?? FLEET.clear,
    at = (x, r, th) => [0, 1, 2].map(i => ax[i] * x + (side[i] * Math.cos(th) + up[i] * Math.sin(th) * FLEET.flat) * r),
    L = { ax, hulls: [], far: [], shuttles: [] };
  for (let i = 0; i < FLEET.hulls; i++) {
    const len = 25 + R() ** 2 * 190,
      x = FLEET.span[0] + R() * (FLEET.span[1] - FLEET.span[0]),
      r = clear + len * 0.6 + R() ** 1.5 * (sc.fleet.spread ?? FLEET.reach),
      p = at(x, r, R() * 6.283);
    if (Math.hypot(...p) < 260 + len || (C && Math.hypot(p[0] - C.x, p[1] - C.y, p[2] - C.z) < C.r * 3.4 + len)) continue;
    L.hulls.push({
      M: fleetHull(seed * 1000 + i, (R() * 4) | 0, len),
      p,
      B: basis3(Math.atan2(ax[1], ax[0]) + (R() - 0.5) * 0.7, (R() - 0.5) * 0.16, (R() - 0.5) * 0.6),
    });
  }
  for (let i = 0; i < (sc.fleet.far ?? FLEET.far); i++) {
    const d = 2600 + R() * 7000,
      th = R() * 6.283,
      z = (R() * 2 - 1) * FLEET.flat * 0.6,
      s = Math.sqrt(1 - z * z),
      toC = C && R() < 0.2, // the fleet thickens round its centre
      p = toC
        ? [C.x + (R() - 0.5) * 2600, C.y + (R() - 0.5) * 2600, C.z + (R() - 0.5) * 1100]
        : [s * Math.cos(th) * d, s * Math.sin(th) * d, z * d];
    L.far.push({
      p,
      c: sc.fleet.calm ? (R() < 0.1 ? 20 : 29) : R() < 0.05 ? 18 : R() < 0.2 ? 20 : 29,
      ph: R() * 6.283,
      bl: R() < 0.2,
    });
  }
  for (let i = 0; i < FLEET.shuttles; i++) {
    const x = -200 + R() * 1600,
      p = at(x, clear + 30 + R() * 700, R() * 6.283),
      v = norm3([R() - 0.5, R() - 0.5, (R() - 0.5) * 0.3]),
      sp = 3 + R() * 7;
    L.shuttles.push({ p, v: v.map(c => c * sp), c: R() < 0.5 ? [255, 170, 100] : [140, 210, 255] });
  }
  sc.fleetKey = key;
  return (sc.fleetL = L);
}
// one glowing dot (a window, a pin light) at a world point, if nothing nearer covers it; big: 2 × 2 pixels
function pinDot(p, c, lvl, big) {
  const q = evaProj(...p);
  if (!q) return null;
  const x = q[0] | 0,
    y = q[1] | 0,
    iz = (1 / q[2]) * 1.004;
  for (let k = 0; k < (big ? 4 : 1); k++) {
    const xx = x + (k & 1),
      yy = y + (k >> 1);
    if (xx < 0 || yy < 0 || xx >= W || yy >= H || iz < ZBUF[yy * W + xx]) continue;
    FB[yy * W + xx] = shade(c, lvl, xx, yy);
  }
  return q;
}
// a hull's windows and pin lights (pins blink, each in its own time); returns glows for the near pins
function drawLights(M, p, B, d, t, halos, reach = 2600) {
  if (!M.lights) return;
  const lvl = 0.6 + d / 900,
    big = d < 120;
  if (d < reach) for (const l of M.lights) pinDot(toWorld(p, B, l), l[3], lvl, big);
  for (const l of M.nav) {
    if (Math.sin(t * 2.4 + l[4] * 9) < 0.55) continue;
    const q = pinDot(toWorld(p, B, l), l[3], 0, d < 400);
    if (q && d < 700 && halos.length < 60)
      halos.push({
        x: q[0],
        y: q[1],
        z: 0,
        r: Math.max(2, 50 / q[2]) * RS,
        i: 0.7,
        c: l[3] === 18 ? [255, 80, 70] : l[3] === 22 ? [120, 255, 140] : [230, 240, 255],
      });
  }
}
// the hulls: far ones darker, tiny ones only their lights, small ones just their main body; slide: how far they have slid back
// along the way (a long burn, 17n; a hull that falls behind comes round again far ahead); thin: 0..1, how far they have gone into the dark
function drawHulls(L, light, t, halos, reach, minPx = 3, haze = 1300, slide = 0, thin = 0) {
  const [s0, s1] = FLEET.span;
  for (const h0 of L.hulls) {
    let h = h0;
    if (slide) {
      const x = dot3(h0.p, L.ax),
        k = s0 + ((((x - slide - s0) % (s1 - s0)) + (s1 - s0)) % (s1 - s0)) - x;
      h = { M: h0.M, B: h0.B, p: [h0.p[0] + L.ax[0] * k, h0.p[1] + L.ax[1] * k, h0.p[2] + L.ax[2] * k] };
    }
    if (!inView(h.p, h.M.len * 0.6)) continue;
    const d = Math.hypot(h.p[0] - EC.x, h.p[1] - EC.y, h.p[2] - EC.z),
      px = (h.M.len * EC.fv) / d;
    if (px > minPx) {
      h.M.lod = h.M.lod || { boxes: h.M.boxes.slice(0, 3), tile: h.M.len / 4 };
      drawModel(px < 40 ? h.M.lod : h.M, h.p, h.B, { light, time: t, dark: Math.min(2.2, d / haze) + thin * 2.6 });
    }
    if (thin < 0.6) drawLights(h.M, h.p, h.B, d + thin * 2600, t, halos, reach);
  }
}
// is something of radius rad at p anywhere in the picture
function inView(p, rad) {
  const v = [p[0] - EC.x, p[1] - EC.y, p[2] - EC.z],
    cz = dot3(v, EC.f);
  if (cz < -rad) return false;
  if (cz < rad) return true;
  const r = (rad * EC.fv) / cz,
    sx = W / 2 + (dot3(v, EC.r) * EC.fv) / cz,
    sy = camRow() - (dot3(v, EC.u) * camUp()) / cz;
  return sx > -r && sx < W + r && sy > -r && sy < H + r;
}
// lights of the fleet too far off to make out, and shuttles crawling between the near ships
function drawTraffic(L, light, t, halos, thin = 0) {
  for (const f of L.far) if (!f.bl || Math.sin(t * 2 + f.ph) > 0.3) pinDot(f.p, f.c, 1.8 + Math.hypot(...f.p) / 5000, false);
  if (thin > 0.3) return; // (no shuttles this far out)
  for (const s of L.shuttles) {
    const p = s.p.map((v, i) => v + s.v[i] * t),
      d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
    if (d < 260) drawModel(SHUTTLE, p, basis3(Math.atan2(s.v[1], s.v[0]), 0), { light, time: t, dark: d / 400 });
    const q = pinDot(
      p.map((v, i) => v - s.v[i] * 0.25),
      20,
      0.3,
      d < 150,
    );
    if (q && d < 500 && halos.length < 60) halos.push({ x: q[0], y: q[1], z: 0, r: Math.max(2, 30 / q[2]) * RS, i: 0.6, c: s.c });
  }
}
// dust round the camera, streaking past as it moves (the feel of speed out where nothing else is near)
function cutMotes(sc, t) {
  const c0 = camAt(sc, Math.max(0, t - 0.04)),
    c1 = camAt(sc, t),
    v = [(c1.x - c0.x) / 0.04, (c1.y - c0.y) / 0.04, (c1.h - c0.h) / 0.04],
    sp = Math.hypot(...v),
    k = Math.min(0.08, sp * 0.0016),
    B = FLEET.moteBox;
  if (sp < 4 || sp > 400) return; // a cut is not a move
  for (let i = 0; i < FLEET.motes; i++) {
    const p = [EC.x, EC.y, EC.z].map((c, j) => c - B / 2 + ((((hsh(i, j, 313) * B - c) % B) + B) % B)),
      d = Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z);
    if (d > 3) streak3(p, [p[0] - v[0] * k, p[1] - v[1] * k, p[2] - v[2] * k], 13, 1.6 + (d / B) * 2.4);
  }
}
// the sky out here: black, far stars (a few bright, most faint), and the faint band of the galaxy; no sun
const FAR_STARS = Array.from({ length: 1800 }, (_, i) => {
  const N = norm3([0.25, 0.85, 0.45]);
  let d = norm3([hsh(i, 1, 61) * 2 - 1, hsh(i, 2, 62) * 2 - 1, hsh(i, 3, 63) * 2 - 1]);
  if (hsh(i, 4, 64) < 0.75) {
    const k = dot3(d, N) * 0.88; // most crowd into the band
    d = norm3(d.map((v, j) => v - N[j] * k));
  }
  return { d, c: hsh(i, 5, 65) < 0.08 ? 13 : 15, l: 0.6 + hsh(i, 6, 66) * 2.2 };
});
// the galaxy's dust: how bright the band is in each direction, worked out once as a map (longitude by latitude round the band),
// uneven along its length with dark lanes through its middle
const GALAXY = { w: 256, h: 48, wide: 0.62, step: 8, N: norm3([0.25, 0.85, 0.45]), map: null };
GALAXY.U = norm3([GALAXY.N[1], -GALAXY.N[0], 0]);
GALAXY.V = [
  GALAXY.N[1] * GALAXY.U[2] - GALAXY.N[2] * GALAXY.U[1],
  GALAXY.N[2] * GALAXY.U[0] - GALAXY.N[0] * GALAXY.U[2],
  GALAXY.N[0] * GALAXY.U[1] - GALAXY.N[1] * GALAXY.U[0],
];
function galaxyMap() {
  const { w, h } = GALAXY,
    m = (GALAXY.map = new Float32Array(w * h)),
    // soft noise that joins up round the band: nx by ny lumps
    lump = (u, v, nx, ny, k) => {
      const x = u * nx,
        y = v * ny,
        x0 = Math.floor(x),
        y0 = Math.floor(y),
        fx = smooth01(x - x0),
        fy = smooth01(y - y0),
        at = (i, j) => hsh(((i % nx) + nx) % nx, j, k);
      return (
        (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy) + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy
      );
    };
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const u = i / w,
        v = j / (h - 1),
        n = lump(u, v, 14, 4, 71) * 0.55 + lump(u, v, 34, 8, 72) * 0.3 + lump(u, v, 80, 18, 73) * 0.15,
        lat = v * 2 - 1 + (lump(u, 0, 9, 1, 74) - 0.5) * 0.3,
        lane = Math.exp(-(((lat - 0.06) / 0.13) ** 2)) * lump(u, v, 26, 6, 75) * 1.1;
      m[j * w + i] =
        Math.max(0, Math.exp(-((lat / 0.42) ** 2)) * (0.42 + n * 0.95) - 0.16 - lane * 0.5) * (1 - Math.abs(v * 2 - 1) ** 4);
    }
}
// paint the band behind the stars: its brightness is read at every 8th pixel and eased between
function drawGalaxy() {
  if (!GALAXY.map) galaxyMap();
  const { w, h, step, N, U, V, map, wide } = GALAXY,
    nx = Math.ceil(W / step) + 1,
    ny = Math.ceil(H / step) + 1,
    hz = camRow(),
    fy = camUp(),
    g = GALAXY.grid && GALAXY.grid.length === nx * ny ? GALAXY.grid : (GALAXY.grid = new Float32Array(nx * ny));
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const sx = (i * step - W / 2) / EC.fv,
        sy = (hz - j * step) / fy,
        x = EC.f[0] + EC.r[0] * sx + EC.u[0] * sy,
        y = EC.f[1] + EC.r[1] * sx + EC.u[1] * sy,
        z = EC.f[2] + EC.r[2] * sx + EC.u[2] * sy,
        l = Math.hypot(x, y, z),
        lat = (x * N[0] + y * N[1] + z * N[2]) / l / wide;
      if (lat <= -1 || lat >= 1) {
        g[j * nx + i] = 0;
        continue;
      }
      const a = Math.atan2(x * V[0] + y * V[1] + z * V[2], x * U[0] + y * U[1] + z * U[2]) / 6.2832 + 1;
      g[j * nx + i] = map[((((lat + 1) / 2) * (h - 1) + 0.5) | 0) * w + (((a * w) | 0) % w)];
    }
  const c14 = shade(14, 0, 0, 0); // the darks of one grey-blue, looked up in place (shade(14, 4.7 - k * 2.6) written out)
  for (let j = 0; j < ny - 1; j++)
    for (let i = 0; i < nx - 1; i++) {
      const a = g[j * nx + i],
        b = g[j * nx + i + 1],
        c = g[(j + 1) * nx + i],
        d = g[(j + 1) * nx + i + 1];
      if (a + b + c + d < 0.02) continue; // clear sky
      for (let y = 0, py = j * step; y < step && py < H; y++, py++) {
        const l = a + ((c - a) * y) / step,
          r = (b + ((d - b) * y) / step - l) / step;
        for (let x = 0, px = i * step; x < step && px < W; x++, px++) {
          const k = l + r * x;
          if (k > 0.02) FB[py * W + px] = c14 + ((37.6 - k * 20.8 + BAY[((py & 3) << 2) | (px & 3)]) | 0);
        }
      }
    }
}
// the sky behind a space cutscene's fleet: dark, with stars and far lights
function fleetSky() {
  FB.fill(shade(0, 2.2, 0, 0));
  drawGalaxy();
  ZBUF.fill(0);
  DEP.fill(60);
  const dot = (d, c, l) => {
    const cz = dot3(d, EC.f);
    if (cz < 0.1) return;
    const x = (W / 2 + (dot3(d, EC.r) * EC.fv) / cz) | 0,
      y = (camRow() - (dot3(d, EC.u) * camUp()) / cz) | 0;
    if (x >= 0 && y >= 0 && x < W && y < H) FB[y * W + x] = shade(c, l, x, y);
  };
  for (const s of FAR_STARS) dot(s.d, s.c, s.l);
  for (const s of STARS) dot(s.d, s.c, 0.9);
}

// ---- the Concord ----
// where the Concord is in this scene (null without one): its middle and its sphere's radius
// (near: how big it looks, as a share of how big it looks round the station: further back down the lane, 17n)
const concordAt = sc =>
  sc.concord && sc.concord.at && { ...sc.concord.at, z: sc.concord.at.z || 0, r: (sc.concord.radius || 400) * (sc.near || 1) };
// where the light on the ships comes from: the Concord's glow (and a little from above), or a faint light from above
const FLEET_LIGHT = norm3([0.55, -0.45, 0.5]);
function cutLight(sc) {
  const C = concordAt(sc);
  return C ? norm3([...norm3([C.x, C.y, C.z]).slice(0, 2), norm3([C.x, C.y, C.z])[2] + 0.7]) : FLEET_LIGHT;
}
// its rings: radius and half width and thickness (in sphere radii), the ring's axis, how fast it turns
const CONCORD_RINGS = [
  { r: 1.75, w: 0.15, th: 0.11, ax: [-1, -0.15, 0.55], spin: 0.012 },
  { r: 2.45, w: 0.1, th: 0.08, ax: [-0.75, 0.55, -0.35], spin: -0.008 },
];
// the light on the Concord itself: from high on the fleet's side, so the face you come toward reads
const CONCORD_KEY = norm3([-1, -0.5, 0.9]);
// the sphere: dark plate in panels, lit from the fleet's side, rows of lit windows, a few seams glowing from the
// reactor inside, a thin cold rim; drawn pixel by pixel
function drawSphere(C) {
  const q = evaProj(C.x, C.y, C.z);
  if (!q) return null;
  const rp = (C.r * EC.fv) / q[2],
    A = norm3([0.25, -0.2, 1]),
    X = norm3(cross3(A, [1, 0, 0])),
    Y = cross3(A, X);
  for (let y = Math.max(0, Math.ceil(q[1] - rp)); y <= Math.min(H - 1, q[1] + rp); y++)
    for (let x = Math.max(0, Math.ceil(q[0] - rp)); x <= Math.min(W - 1, q[0] + rp); x++) {
      const nx = (x + 0.5 - q[0]) / rp,
        ny = (y + 0.5 - q[1]) / rp,
        rr = nx * nx + ny * ny;
      if (rr >= 1) continue;
      const nz = Math.sqrt(1 - rr),
        i = y * W + x,
        iz = 1 / (q[2] - nz * C.r);
      if (iz <= ZBUF[i]) continue;
      ZBUF[i] = iz;
      const n0 = nx * EC.r[0] - ny * EC.u[0] - nz * EC.f[0],
        n1 = nx * EC.r[1] - ny * EC.u[1] - nz * EC.f[1],
        n2 = nx * EC.r[2] - ny * EC.u[2] - nz * EC.f[2],
        la = n0 * A[0] + n1 * A[1] + n2 * A[2],
        lo = Math.atan2(n0 * X[0] + n1 * X[1] + n2 * X[2], n0 * Y[0] + n1 * Y[1] + n2 * Y[2]),
        u = (la + 1) * 18,
        v = (lo / 6.283 + 0.5) * 48,
        cu = u | 0,
        cv = v | 0,
        lit = Math.max(0, n0 * CONCORD_KEY[0] + n1 * CONCORD_KEY[1] + n2 * CONCORD_KEY[2]),
        win = hsh(cu, cv, 811) < 0.3 && Math.abs(u - cu - 0.5) < 0.18 && Math.abs(v - cv - 0.5) < 0.22;
      let c = 14,
        l = 3 - lit * 1.6 + (hsh(cu, cv, 812) - 0.5) * 0.5;
      if (Math.abs(la) < 0.03) ((c = 20), (l = 1.8));
      else if (cu % 6 === 0 && u - cu < 0.12 && hsh(cv, 1, 813) < 0.6) ((c = 19), (l = 2.4));
      else if (win) ((c = hsh(cu, cv, 814) < 0.6 ? 20 : 29), (l = 1.8 + (1 - nz)));
      else if (nz < 0.12) ((c = 13), (l = 2.8));
      FB[i] = shade(c, l, x, y);
    }
  return { x: q[0], y: q[1], rp };
}
// one ring: a band of plate in segments, turning slowly, lit habitat windows along its outer face, a few thin spokes
function drawConcordRing(C, g, t) {
  const ax = norm3(g.ax),
    a = norm3(cross3(ax, [1, 0, 0])),
    b = cross3(ax, a),
    far = (g.r * C.r * EC.fv) / Math.max(1, Math.hypot(C.x - EC.x, C.y - EC.y, C.z - EC.z)), // the ring's radius on screen
    N = far < 30 ? 24 : far < 60 ? 36 : 72, // a far ring needs fewer segments
    ro = g.r * C.r,
    ri = ro - g.th * C.r,
    hw = g.w * C.r,
    rot = t * g.spin,
    pt = (ang, r, h) => [0, 1, 2].map(i => [C.x, C.y, C.z][i] + (a[i] * Math.cos(ang) + b[i] * Math.sin(ang)) * r + ax[i] * h);
  const face = (q, n, c, lvl) => {
    if (dot3([EC.x - q[0][0], EC.y - q[0][1], EC.z - q[0][2]], n) <= 0) return;
    evaPoly(q, c, c >= 16 ? lvl : 2.6 - Math.max(0, dot3(n, CONCORD_KEY)) * 1.8 + lvl);
  };
  for (let k = 0; k < N; k++) {
    const a0 = rot + (k / N) * 6.283,
      a1 = rot + ((k + 1) / N) * 6.283,
      am = (a0 + a1) / 2,
      out = [0, 1, 2].map(i => a[i] * Math.cos(am) + b[i] * Math.sin(am));
    face([pt(a0, ro, -hw), pt(a1, ro, -hw), pt(a1, ro, hw), pt(a0, ro, hw)], out, k % 6 ? 14 : 13, 0);
    face(
      [pt(a0, ri, hw), pt(a1, ri, hw), pt(a1, ri, -hw), pt(a0, ri, -hw)],
      out.map(v => -v),
      15,
      0.4,
    );
    face([pt(a0, ri, hw), pt(a0, ro, hw), pt(a1, ro, hw), pt(a1, ri, hw)], ax, 13, 0.2);
    face(
      [pt(a1, ri, -hw), pt(a1, ro, -hw), pt(a0, ro, -hw), pt(a0, ri, -hw)],
      ax.map(v => -v),
      15,
      0.3,
    );
    if (hsh(k, g.r * 10, 515) < 0.55)
      face(
        [
          pt(a0 + 0.01, ro * 1.002, -hw * 0.3),
          pt(a1 - 0.01, ro * 1.002, -hw * 0.3),
          pt(a1 - 0.01, ro * 1.002, hw * 0.3),
          pt(a0 + 0.01, ro * 1.002, hw * 0.3),
        ],
        out,
        hsh(k, 3, 516) < 0.35 ? 29 : 20,
        1.5,
      );
    if (k % (N / 4) === 0) {
      const s = 0.012 * C.r;
      face([pt(am - s / ri, C.r, 0), pt(am + s / ri, C.r, 0), pt(am + s / ri, ri, 0), pt(am - s / ri, ri, 0)], ax, 14, 0.6);
      face(
        [pt(am + s / ri, C.r, 0), pt(am - s / ri, C.r, 0), pt(am - s / ri, ri, 0), pt(am + s / ri, ri, 0)],
        ax.map(v => -v),
        14,
        0.6,
      );
    }
  }
}
// the dock: a huge arm out of the sphere toward the fleet, berths along it with ships tied up, a lit mouth at its end
// (a model in sphere radii, scaled once to this Concord)
function dockModel(R) {
  const b = [
    [0, 2.2, -0.16, 0.16, -0.1, 0.1, 14],
    [0.2, 2.1, -0.12, 0.12, 0.1, 0.15, 14],
    [2.2, 2.3, -0.2, 0.2, -0.14, 0.14, 14],
    [2.3, 2.302, -0.12, 0.12, -0.07, 0.07, 19],
    ...Array.from({ length: 7 }, (_, i) => [0.4 + i * 0.25, 0.46 + i * 0.25, 0.16, 0.42, -0.02, 0.02, 14]),
    ...Array.from({ length: 7 }, (_, i) => [0.4 + i * 0.25, 0.46 + i * 0.25, -0.42, -0.16, -0.02, 0.02, 14]),
    ...Array.from({ length: 6 }, (_, i) => [
      0.5 + i * 0.25,
      0.6 + i * 0.25,
      0.22 + (i % 2) * 0.1,
      0.27 + (i % 2) * 0.1,
      0.02,
      0.06,
      13,
    ]),
    ...Array.from({ length: 5 }, (_, i) => [0.55 + i * 0.3, 0.68 + i * 0.3, -0.33, -0.25, 0.02, 0.07, 13]),
    ...Array.from({ length: 20 }, (_, i) => [0.1 + i * 0.1, 0.13 + i * 0.1, 0.1605, 0.162, -0.03, 0, i % 3 ? 19 : 20]),
    ...Array.from({ length: 20 }, (_, i) => [0.1 + i * 0.1, 0.13 + i * 0.1, -0.162, -0.1605, -0.03, 0, i % 4 ? 19 : 20]),
  ];
  return { boxes: b.map(x => x.map((v, i) => (i < 6 ? v * R : v))), tile: R * 0.08 };
}
// the whole Concord: sphere, rings, dock, and its glow for the bloom
function drawConcord(sc, t, light, halos) {
  const C = concordAt(sc);
  if (!C) return;
  const s = drawSphere(C);
  for (const g of CONCORD_RINGS) drawConcordRing(C, g, t);
  const D = norm3(sc.concord.dock || [-0.35, -0.93, -0.1]); // (which way its dock's arm points)
  if (s && s.rp < 24) return void halos.push(concordGlow(sc, s)); // too far to make out its dock
  if (!sc.dockM || sc.dockM.R !== C.r) sc.dockM = { ...dockModel(C.r), R: C.r };
  drawModel(
    sc.dockM,
    [C.x + D[0] * C.r * 0.9, C.y + D[1] * C.r * 0.9, C.z + D[2] * C.r * 0.9],
    basis3(Math.atan2(D[1], D[0]), Math.asin(D[2])),
    {
      light,
      time: t,
      dark: 0.4,
    },
  );
  if (s) halos.push(concordGlow(sc, s));
}
// the glow the post pass puts round the Concord's sphere
const concordGlow = (sc, s) => ({
  x: s.x,
  y: s.y,
  z: 0,
  r: Math.max(10, s.rp * 2.6),
  i: sc.concord.glow ?? 0.12,
  c: [255, 160, 100],
  concord: true, // (a ship in front of it puts it out: 17s coverConcord)
});
// the world round a scene in space: the sky with no sun, the Concord, the fleet, its traffic; returns glows
function drawFleet(sc, t) {
  const halos = [],
    light = cutLight(sc);
  fleetSky();
  drawConcord(sc, t, light, halos);
  if (sc.fleet) {
    const L = fleetLayout(sc);
    drawTraffic(L, light, t, halos, sc.thin);
    if (!(sc.thin >= 1)) drawHulls(L, light, t, halos, sc.fleet.reach, sc.fleet.minPx, sc.fleet.haze, sc.slide, sc.thin);
  }
  return halos;
}

// ---- the world round the station: in flight and on a spacewalk ----
// The same fleet and Concord as a space cutscene, laid out round the station (0 0 0), the Concord far down the lane in +x.
// A fight's data may name its own (`world: { fleet: { seed, clear }, concord: { at: {x, y, z}, radius } }`, ambush.js).
// (far: how many lights too far to see as ships, calm: only white and a little amber, reach: how near a hull must be to show its window lights, minPx: the smallest a hull is drawn as a body, not just its lights, spread: how far out to the sides the near fleet goes, haze: the distance at which a hull is as dark as the sky)
const SPACE_WORLD = {
  fleet: { seed: 7, clear: 70, far: 520, calm: true, reach: 1100, minPx: 12, spread: 700, haze: 3200 },
  concord: { at: { x: 5200, y: -460, z: 380 }, radius: 360, glow: 0.3 },
};
const SPW = { src: null, fleet: null, concord: null, key: null };
// the scene-like record the fleet painters want for this moment's world (laid out once per world)
function spaceWorld() {
  const w = (CUR && CUR.open && (CUR.open.world || AMBUSH_DATA.loose.world)) || (SF.on && SF.on.world) || SPACE_WORLD; // (a hall open to space has its own: 17yb)
  if (SPW.src !== w) Object.assign(SPW, { src: w, fleet: w.fleet, concord: w.concord, fleetKey: null, key: cutLight(w) });
  return SPW;
}
// where the light on hulls comes from: the Concord's side, a little from above (never a sun)
const spaceKey = () => spaceWorld() && SPW.key;

// ===== windows onto the fleet: what a level's clear glass looks out on =====
// A level with a `view` (content/README.md) has glass cells (`glass`, the "G" wall: tall panes in steel frames) whose
// clear pixels look out on deep black and far stars, the fleet's old hulls hanging still at every distance with pin
// lights blinking on them, traffic crawling into a dock, a slow shuttle crossing, and the Concord far off: its great
// sphere inside two rings, its dock hanging under it. No planet and no sun: the fleet drifts between the stars.
// Each distance is a layer: a flat picture standing that far out past the glass, painted once when the level is built
// (viewBuild), so near hulls slide against far ones as the camera moves. A clear pixel (viewPixel, called from
// drawWalls in 13-walkview) looks the layers up nearest first. Levels without a view pay nothing.
// Layer pixels are palette shades (01-core); a shade with bits above VIEW_BITS set is a light that moves: codes 1-15
// blink (each its own beat), 16-31 march along a lane (a traffic stream), and dark march steps are see-through.
const VIEW_BITS = 11,
  VIEW_LOW = (1 << VIEW_BITS) - 1,
  VIEW_SPAN = { u: [-1.9, 1.9], v: [-0.7, 1.05] }, // how much of the outside a layer covers, in tangents of the angle
  VIEW_CACHE = {};
// the moment the view shows: the scene's clock in a cutscene (so its frames can be drawn on their own), else play time
const viewTime = () => (CUT.on ? CUT.t : TIME);
// more kinds of hull, added by other files: VIEW_HULLS[kind](kit) builds one with windowHull's own tools (the docks' moored ships, js/13r-dockships.js)
const VIEW_HULLS = {};

// ---- building: the hulls, the stars, the Concord, painted into layers ----
// a small seeded luck for one view, so the same level always looks out on the same fleet
function viewLuck(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
// an empty layer at distance d (cells past the window; Infinity for the stars) covering VIEW_SPAN
function viewLayer(d) {
  const su = W / 1.32, // pixels per unit of tangent across (as walkCamera's view plane) and up
    sv = H,
    w = Math.ceil((VIEW_SPAN.u[1] - VIEW_SPAN.u[0]) * su),
    h = Math.ceil((VIEW_SPAN.v[1] - VIEW_SPAN.v[0]) * sv);
  return { d, su, sv, w, h, u0: VIEW_SPAN.u[0], v0: VIEW_SPAN.v[1], px: new Uint16Array(w * h), movers: [], k: 1, ou: 0, ov: 0 };
}
// one old hull of the fleet as boxes in its own frame (x forward, y to its left, z up; [x0, x1, y0, y1, z0, z1, colour])
// plus its lights ([x, y, z, colour, blinks]). Kinds: ark (a city of stacked decks), spine (a truss hung with modules
// and radiator vanes), hab (a long drum turning a ring on spokes), hauler (a keel stacked with containers), needle
// (long and stepped, a big dish), shuttle (a small boxy hopper). Every big box is crusted with smaller ones
// (old add-ons, patches, tanks), so the hulls read as built on for two thousand years
function windowHull(kind, rnd) {
  const B = [],
    Lt = [],
    hull = () => (rnd() < 0.55 ? 14 : rnd() < 0.75 ? 15 : rnd() < 0.9 ? 13 : 3), // plating, now and then a rusty patch
    box = (x0, x1, y0, y1, z0, z1, c = hull()) => B.push([x0, x1, y0, y1, z0, z1, c]),
    // small boxes crusted on the top, bottom and sides of a box
    crust = (x0, x1, y0, y1, z0, z1, n) => {
      for (let i = 0; i < n; i++) {
        const sx = (x1 - x0) * (0.05 + rnd() * 0.18),
          s = Math.min(y1 - y0, z1 - z0) * (0.12 + rnd() * 0.25),
          x = x0 + rnd() * (x1 - x0 - sx),
          f = (rnd() * 4) | 0,
          t = rnd();
        if (f === 0) box(x, x + sx, y0 + t * (y1 - y0 - s), y0 + t * (y1 - y0 - s) + s, z1, z1 + s * 0.7);
        else if (f === 1) box(x, x + sx, y0 + t * (y1 - y0 - s), y0 + t * (y1 - y0 - s) + s, z0 - s * 0.6, z0);
        else
          box(
            x,
            x + sx,
            f === 2 ? y1 : y0 - s * 0.6,
            f === 2 ? y1 + s * 0.6 : y0,
            z0 + t * (z1 - z0 - s),
            z0 + t * (z1 - z0 - s) + s,
          );
      }
    },
    block = (x0, x1, y0, y1, z0, z1, n = 4, c) => {
      box(x0, x1, y0, y1, z0, z1, c);
      crust(x0, x1, y0, y1, z0, z1, n);
    },
    tube = (x0, x1, r, c) => {
      box(x0, x1, -r, r, -r * 0.42, r * 0.42, c);
      box(x0, x1, -r * 0.42, r * 0.42, -r, r, c);
      box(x0, x1, -r * 0.76, r * 0.76, -r * 0.76, r * 0.76, c);
    },
    ring = (x, R, w, n) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          y = Math.cos(a) * R,
          z = Math.sin(a) * R,
          s = ((Math.PI * R) / n) * 1.1;
        box(x - w, x + w, y - s, y + s, z - s, z + s, i % 5 ? 14 : 13);
        if (i % 3 === 0) Lt.push([x + w + 0.02, y, z, 28, 0]);
      }
    },
    windows = (x0, x1, y, z, n, c = 28) => {
      for (let i = 0; i < n; i++)
        for (const sy of [-1, 1])
          if (rnd() < 0.55) Lt.push([x0 + ((x1 - x0) * (i + 0.5)) / n, y * sy, z, rnd() < 0.25 ? 20 : c, 0]);
    },
    nav = (x, y, z) => Lt.push([x, y, z, rnd() < 0.5 ? 18 : 28, 1]),
    engines = (x, r) => {
      block(x - 2.4, x, -r, r, -r, r, 3, 15);
      for (const [y, z] of [
        [-r * 0.5, -r * 0.5],
        [r * 0.5, -r * 0.5],
        [0, r * 0.45],
      ])
        box(x - 3.1, x - 2.4, y - r * 0.32, y + r * 0.32, z - r * 0.32, z + r * 0.32, 0); // dead bells
    };
  if (VIEW_HULLS[kind]) VIEW_HULLS[kind]({ B, Lt, box, block, tube, windows, nav, engines, rnd });
  else if (kind === "ark") {
    // a city: stacked decks stepping in, rows of lit windows, masts and a dock at the bow
    const L = 18 + rnd() * 6;
    let w = 2.6,
      z = -1.6;
    for (let k = 0; k < 4; k++) {
      const h = 0.9 + rnd() * 0.5,
        a = -L / 2 + k * (0.8 + rnd()),
        b = L / 2 - k * (1.2 + rnd() * 1.5);
      block(a, b, -w, w, z, z + h, 10);
      for (let r = 0.25; r < h - 0.1; r += 0.32) windows(a + 0.3, b - 0.3, w + 0.02, z + r, Math.round((b - a) * 2.2));
      z += h;
      w *= 0.78;
    }
    for (let i = 0; i < 3; i++) box(rnd() * 6 - 3, rnd() * 6 - 2.8, -0.08, 0.08, z, z + 1.5 + rnd() * 2, 13);
    block(L / 2, L / 2 + 2.5, -1.4, 1.4, -1.2, 0.4, 3, 15);
    engines(-L / 2, 1.8);
    nav(L / 2 + 2.5, 0, 0.4);
    nav(-L / 2, 0, z);
  } else if (kind === "spine") {
    const L = 16 + rnd() * 10;
    box(-L / 2, L / 2, -0.4, 0.4, -0.4, 0.4, 15);
    for (let x = -L / 2 + 1.2; x < L / 2 - 2.5; x += 0.9 + rnd() * 1.4) {
      const s = 0.7 + rnd() * 1.3,
        up = rnd() < 0.5 ? 1 : -1;
      block(x, x + s * (0.8 + rnd()), -s / 2, s / 2, up > 0 ? 0.35 : -0.35 - s, up > 0 ? 0.35 + s : -0.35, 2);
      if (rnd() < 0.6) windows(x, x + s, s / 2 + 0.05, up * (0.35 + s / 2), 4);
    }
    for (let x = -L / 4, n = 0; n < 4; n++, x += 1.1) box(x, x + 0.8, -3.6, 3.6, -0.06, 0.06, n & 1 ? 15 : 14); // radiator vanes
    tube(L / 2 - 0.4, L / 2 + 2.4, 1.1, 14);
    windows(L / 2, L / 2 + 2.2, 1.12, 0.3, 7);
    windows(L / 2, L / 2 + 2.2, 1.12, -0.3, 7);
    engines(-L / 2, 1.4);
    if (rnd() < 0.6) ring(-L / 6, 2.4, 0.3, 18);
    box(L / 4, L / 4 + 0.15, -0.08, 0.08, 0.4, 2.6 + rnd() * 2, 13);
    nav(L / 2 + 2.4, 0, 1.1);
    nav(-L / 2 - 2.4, 0, 1.4);
  } else if (kind === "hab") {
    const L = 12 + rnd() * 8,
      R = 1.6 + rnd() * 0.9;
    tube(-L / 2, L / 2, R);
    crust(-L / 2, L / 2, -R, R, -R, R, 16);
    for (let x = -L / 2 + 0.8; x < L / 2 - 0.8; x += 1.2 + rnd() * 0.8)
      box(x, x + 0.22, -R * 1.04, R * 1.04, -R * 0.44, R * 0.44, 15);
    for (const z of [-0.3, 0, 0.3]) windows(-L / 2 + 0.6, L / 2 - 0.6, R + 0.03, z * R, 16);
    const rx = rnd() * 3 - 1.5;
    ring(rx, R * 2.2, 0.55, 24);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4,
        c = Math.cos(a),
        sn = Math.sin(a);
      for (let t = R; t < R * 2.2; t += 0.4)
        box(rx - 0.12, rx + 0.12, c * t - 0.15, c * t + 0.15, sn * t - 0.15, sn * t + 0.15, 15); // spokes
    }
    tube(L / 2, L / 2 + 1.8, R * 0.5, 15);
    engines(-L / 2, R * 0.8);
    nav(L / 2 + 1.8, 0, R * 0.5);
    nav(-L / 2 - 2.4, 0, -R * 0.8);
  } else if (kind === "hauler") {
    const L = 14 + rnd() * 9;
    box(-L / 2, L / 2, -0.5, 0.5, -0.5, 0.5, 15);
    for (let x = -L / 2 + 0.4; x < L / 2 - 3; x += 1.2)
      for (const [y0, z0] of [
        [-1.5, 0.5],
        [0.5, 0.5],
        [-1.5, -1.5],
        [0.5, -1.5],
      ])
        if (rnd() < 0.8) box(x, x + 1.08, y0, y0 + 1, z0, z0 + 1, rnd() < 0.12 ? 3 : rnd() < 0.15 ? 7 : rnd() < 0.5 ? 14 : 13);
    block(L / 2 - 3, L / 2, -1.2, 1.2, -1, 1.6, 4, 14);
    windows(L / 2 - 2.8, L / 2 - 0.2, 1.22, 1.1, 6);
    engines(-L / 2, 1.5);
    nav(L / 2, 0, 1.6);
    nav(-L / 2 - 2.4, 0, 1.5);
  } else if (kind === "needle") {
    const L = 18 + rnd() * 8;
    for (let i = 0, x = -L / 2, r = 1.3; i < 5; i++, r *= 0.8) {
      const sl = L / 5;
      tube(x, x + sl, r);
      crust(x, x + sl, -r, r, -r, r, 3);
      windows(x + 0.3, x + sl - 0.3, r + 0.03, 0, 7);
      x += sl;
    }
    box(-1, 1, -0.2, 0.2, 1.3, 3.2, 15);
    box(-0.25, 0.25, -2.4, 2.4, 3, 3.3, 13); // the dish's rim, side on
    box(-0.7, 0.7, -1.7, 1.7, 3.3, 3.7, 14);
    box(L / 2, L / 2 + 3, -0.05, 0.05, -0.05, 0.05, 13); // a long probe
    engines(-L / 2, 1.2);
    nav(L / 2 + 3, 0, 0);
    nav(0, 0, 3.7);
  } else {
    box(-1.2, 1.2, -0.6, 0.6, -0.45, 0.45, 13);
    box(0.4, 1.3, -0.45, 0.45, 0.45, 0.8, 14);
    box(-1.6, -1.2, -0.7, 0.7, -0.35, 0.35, 15);
    box(-0.8, 0.2, 0.6, 0.75, -0.3, 0.2, 15);
    Lt.push([1.32, 0.3, 0.62, 27, 0], [1.32, -0.3, 0.62, 27, 0]);
    Lt.push([-1.65, 0.3, 0, 27, 0], [-1.65, -0.3, 0, 27, 0], [0, 0, 0.82, 18, 1]);
  }
  return { boxes: B, lights: Lt };
}
// paint one hull into layer L, its middle at (u, v), size tangents long, turned yaw (0: side on, pointing right) and seen
// tip from above or below; dim darkens it with distance. Drawn with the space renderer (17-eva evaPoly) into the frame
// buffer, then copied out, its lights written last where the hull doesn't hide them
function viewHull(L, H0, u, v, size, yaw, tip, dim, rnd) {
  const M = { boxes: H0.boxes },
    xs = H0.boxes.flatMap(b => [b[0], b[1]]),
    len = Math.max(...xs) - Math.min(...xs) || 1,
    Dc = len / size,
    a = yaw - Math.PI / 2,
    f = [Math.cos(a) * Math.cos(tip), Math.sin(a) * Math.cos(tip), Math.sin(tip)],
    r = [-Math.sin(a), Math.cos(a), 0],
    up = [-Math.sin(tip) * Math.cos(a), -Math.sin(tip) * Math.sin(a), Math.cos(tip)],
    kx = L.su / L.sv,
    lit = norm3([r[0] * 0.6 + up[0] * 0.75 - f[0] * 0.25, r[1] * 0.6 + up[1] * 0.75 - f[1] * 0.25, up[2] * 0.75 - f[2] * 0.25]); // from the upper right, a little behind: the Concord's side
  Object.assign(EC, {
    x: -f[0] * Dc,
    y: -f[1] * Dc,
    z: -f[2] * Dc,
    f,
    r: r.map(c => c * kx),
    u: up,
    fv: L.sv,
  });
  const R = Math.min(W / 2 - 1, (size * L.su) / 2 + 3) | 0,
    RY = Math.min(H / 2 - 1, R) | 0;
  for (let y = H / 2 - RY; y < H / 2 + RY; y++) ZBUF.fill(0, y * W + W / 2 - R, y * W + W / 2 + R);
  for (const b of modelParts(M))
    for (const fc of b.faces) {
      const q0 = fc.q[0];
      if ((EC.x - q0[0]) * fc.n[0] + (EC.y - q0[1]) * fc.n[1] + (EC.z - q0[2]) * fc.n[2] <= 0) continue;
      const l = Math.max(0, dot3(fc.n, lit));
      evaPoly(fc.q, b.c, 2.7 - l * 2.3 + fc.v * 0.5 + dim);
    }
  const cu = ((u - L.u0) * L.su) | 0,
    cv = ((L.v0 - v) * L.sv) | 0;
  for (let y = H / 2 - RY; y < H / 2 + RY; y++)
    for (let x = W / 2 - R; x < W / 2 + R; x++) {
      if (!(ZBUF[y * W + x] > 0)) continue;
      const tx = cu + x - W / 2,
        ty = cv + y - H / 2;
      if (tx >= 0 && ty >= 0 && tx < L.w && ty < L.h) L.px[ty * L.w + tx] = FB[y * W + x];
    }
  for (const [x, y, z, c, blink] of H0.lights) {
    const p = evaProj(x, y, z);
    if (!p) continue;
    const sx = p[0] | 0,
      sy = p[1] | 0,
      tx = cu + sx - W / 2,
      ty = cv + sy - H / 2;
    if (sx < 0 || sy < 0 || sx >= W || sy >= H || tx < 0 || ty < 0 || tx >= L.w || ty >= L.h) continue;
    if (ZBUF[sy * W + sx] > 1 / p[2] + 0.02 / Dc) continue; // behind the hull
    const s = shade(c, dim * 1.3 + (blink ? 0 : 0.5), tx, ty);
    L.px[ty * L.w + tx] = blink ? s | ((1 + ((rnd() * 15) | 0)) << VIEW_BITS) : s;
  }
}
// the farthest layer: the black, a faint glow where the far fleet crowds, and the stars
function viewStars(L, V, rnd) {
  const band = V.band ?? 0.05;
  for (let y = 0; y < L.h; y++) {
    const v = L.v0 - y / L.sv,
      lv = 2.55 + Math.min(1, Math.abs(v - band) * 2.2) * 0.75;
    const g = Math.exp(-(((v - band) / 0.07) ** 2)) * 0.55;
    for (let x = 0; x < L.w; x++) L.px[y * L.w + x] = shade(hsh(x, y, 41) < g ? 8 : 0, lv, x, y);
  }
  const put = (x, y, c, s) => x >= 0 && y >= 0 && x < L.w && y < L.h && (L.px[y * L.w + x] = shade(c, s, x, y));
  for (let i = 0; i < (V.stars ?? 600); i++) {
    const x = (rnd() * L.w) | 0,
      y = (rnd() * L.h) | 0,
      b = rnd(),
      c = b < 0.08 ? 11 : b < 0.13 ? 4 : b < 0.5 ? 13 : 12;
    put(x, y, c, b > 0.985 ? 0.4 : 1.8 + rnd() * 2.2);
    if (b > 0.985)
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        put(x + dx, y + dy, c, 2.6);
  }
  // the far fleet as dust: thousands of hulls too far to see, only their lights, crowding along the band
  for (let i = 0; i < (V.far ?? 900); i++) {
    const g = (rnd() + rnd() + rnd() - 1.5) * 0.28,
      x = (rnd() * L.w) | 0,
      y = ((L.v0 - band - g) * L.sv) | 0;
    put(x, y, rnd() < 0.7 ? 13 : rnd() < 0.5 ? 4 : 11, 2.4 + rnd() * 1.4);
  }
}
// the Concord, far off: a great dim sphere (its reactor glowing through the seams of an equator band, its plating
// pricked with lights), two separate rings round it, and the dock: a spindle hanging under it with tiers of berths and
// ships lying in them, and traffic crawling in along lanes. C: { u, v, r } where it hangs and how big, in tangents
function viewConcord(L, lanes, C, rnd) {
  const R = C.r,
    tilt = [-0.1, -0.04],
    RG = [
      [1.62, 0.2, 0.16],
      [2.2, 0.24, 0.12],
    ]; // each ring: radius, how open its ellipse looks, its band's width (all in sphere radii)
  const x0 = Math.max(0, ((C.u - R * 2.5 - L.u0) * L.su) | 0),
    x1 = Math.min(L.w - 1, ((C.u + R * 2.5 - L.u0) * L.su) | 0),
    y0 = Math.max(0, ((L.v0 - C.v - R * 1.3) * L.sv) | 0),
    y1 = Math.min(L.h - 1, ((L.v0 - C.v + R * 2.9) * L.sv) | 0);
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      const du = (L.u0 + x / L.su - C.u) / R,
        dv = (L.v0 - y / L.sv - C.v) / R,
        d2 = du * du + dv * dv,
        i = y * L.w + x;
      let c = -1,
        s = 0,
        front = false;
      // the rings: a point on the band of either ellipse; the near half (below the middle) passes in front of the sphere
      for (let k = 0; k < 2; k++) {
        const [rr, open, wd] = RG[k],
          ct = Math.cos(tilt[k]),
          st = Math.sin(tilt[k]),
          rx = du * ct + dv * st,
          ry = -du * st + dv * ct,
          e = Math.hypot(rx / rr, ry / (rr * open)),
          side = ry < 0;
        // the band (its top face) and below it the ring's outer wall, a little darker
        const onTop = Math.abs(e - 1) < wd / rr / 2,
          onWall = !onTop && Math.abs(Math.hypot(rx / rr, (ry + 0.07) / (rr * open)) - 1) < wd / rr / 2 && side;
        if ((onTop || onWall) && (side || d2 > 1)) {
          const th = Math.atan2(ry / open, rx),
            seg = ((th / (Math.PI * 2)) * 36 + 36) % 1;
          c = seg < 0.08 ? 15 : onWall ? 14 : 13;
          s = onWall ? 2.5 : 1.5 + (1 - Math.abs(Math.sin(th))) * 0.5 + (side ? 0 : 0.7);
          if (onTop && hsh(x, y, 70 + k) < 0.09) {
            c = hsh(x, y, 72) < 0.7 ? 28 : 20;
            s = 0.8;
          }
          front = side;
          break;
        }
      }
      if (d2 <= 1 && !front) {
        // the sphere: plating in bands and gores, lit dimly from the upper left, a cold rim, the warm equator band
        const nz = Math.sqrt(1 - d2),
          lat = Math.asin(dv),
          lon = Math.atan2(du, nz),
          lit = Math.max(0, -du * 0.45 + dv * 0.5 + nz * 0.75),
          seam = Math.abs((((lat / Math.PI) * 14) % 1) + 1) % 1 < 0.08 || Math.abs((((lon / Math.PI) * 12) % 1) + 1) % 1 < 0.06;
        c = seam ? 15 : 14;
        s = 2.9 - lit * 1.9 + (1 - nz) * 0.4;
        if (Math.abs(dv + 0.04) < 0.045 && hsh(Math.round(lon * 30), 0, 74) < 0.7) {
          c = 19; // the reactor's light through the vents of the equator band
          s = 1 + Math.abs(dv + 0.04) * 14 + (1 - nz) * 2;
        } else if (!seam && hsh(x, y, 73) < 0.05 * nz) {
          c = hsh(x, y, 75) < 0.6 ? 20 : 28;
          s = 1.2;
        }
        if (nz < 0.22) {
          c = 13;
          s = 2.4 + nz * 4; // the cold rim
        }
      } else if (c < 0) {
        // the dock: a spindle down from the south pole, tiers of berth arms with ships in them; a mast up top
        const ax = Math.abs(du);
        if (dv < -0.9 && dv > -2.6 && ax < 0.13 - (dv < -2.3 ? 0.05 : 0)) {
          c = ax > 0.09 ? 15 : 14;
          s = 2 + ax * 6;
          if (hsh(x, y, 76) < 0.12) ((c = 20), (s = 1));
        } else
          for (const [ty, wd] of [
            [-1.35, 1.25],
            [-1.8, 1.0],
            [-2.2, 0.7],
          ])
            if (Math.abs(dv - ty) < 0.05 && ax < wd) {
              c = Math.abs(dv - ty) < 0.02 ? 13 : 15;
              s = 2 + ax;
              if (hsh(x, y, 77) < 0.16) ((c = hsh(x, y, 78) < 0.75 ? 20 : 28), (s = 0.8));
            } else if (
              dv < ty &&
              dv > ty - 0.16 &&
              ax < wd &&
              ax > 0.15 &&
              hsh((ax * 9) | 0, ty * 10, 79) < 0.55 &&
              (ax * 9) % 1 < 0.45
            ) {
              c = 14; // a ship lying in its berth
              s = 2.2;
            }
        if (c < 0 && dv > 0.9 && dv < 1.5 && ax < 0.03) ((c = 15), (s = 2.2));
        if (c < 0 && d2 > 1 && d2 < 2.6) {
          // the glow round it, faint in the black
          const g = (2.6 - d2) / 1.6;
          if (hsh(x, y, 80) < g * 0.5) ((c = 8), (s = 3.6 - g * 0.9));
        }
      }
      if (c >= 0) L.px[i] = shade(c, s, x, y);
    }
  // the mast's beacon, blinking red
  const bx = ((C.u - L.u0) * L.su) | 0,
    by = ((L.v0 - C.v - R * 1.52) * L.sv) | 0;
  if (bx > 0 && by > 0 && bx < L.w && by < L.h) L.px[by * L.w + bx] = shade(18, 0, bx, by) | (3 << VIEW_BITS);
  // traffic: lanes of lights crawling in toward the berths (march codes in a nearer layer, see-through between lights)
  for (let n = 0; n < 7; n++) {
    const side = n & 1 ? 1 : -1,
      fu = C.u + side * R * (3.5 + rnd() * 5),
      fv = C.v - R * (0.4 + rnd() * 3.2),
      tu = C.u + side * R * (0.4 + rnd() * 0.6),
      tv = C.v - R * (1.35 + ((rnd() * 3) | 0) * 0.43),
      steps = Math.ceil(Math.hypot((fu - tu) * lanes.su, (fv - tv) * lanes.sv));
    for (let j = 0; j < steps; j++) {
      const k = j / steps,
        x = ((fu + (tu - fu) * k - lanes.u0) * lanes.su) | 0,
        y = ((lanes.v0 - (fv + (tv - fv) * k)) * lanes.sv) | 0;
      if (x >= 0 && y >= 0 && x < lanes.w && y < lanes.h && j % 3 === 0)
        lanes.px[y * lanes.w + x] = shade(n % 3 ? 20 : 28, 1.2, x, y) | ((16 + ((j / 3 + n * 5) % 16)) << VIEW_BITS);
    }
  }
}
// build everything a view shows (once per level and picture size): layers far to near, hulls and the Concord painted in
function viewBuild(V) {
  const key = V.seed + ":" + W;
  if (VIEW_CACHE[key]) return VIEW_CACHE[key];
  const keep = { ...EC },
    rnd = viewLuck(V.seed || 7),
    sky = viewLayer(Infinity),
    layers = (V.layers || []).map(d => ({ def: d, L: viewLayer(d.d) })).sort((a, b) => b.L.d - a.L.d);
  viewStars(sky, V, rnd);
  const lanes = layers.length ? layers[0].L : sky;
  if (V.concord) viewConcord(sky, lanes, V.concord, rnd);
  const heading = V.heading ?? Math.PI;
  for (const { def, L } of layers) {
    const kinds = def.kinds || ["spine", "hab", "hauler", "needle"],
      [s0, s1] = def.size || [0.02, 0.06],
      [va, vb] = def.v || [-0.3, 0.3],
      [ua, ub] = def.u || VIEW_SPAN.u,
      ships = (def.ships || []).map(s => s.slice());
    for (let i = 0; i < (def.n || 0); i++)
      ships.push([
        ua + rnd() * (ub - ua),
        va + rnd() * (vb - va),
        s0 + rnd() * rnd() * (s1 - s0),
        kinds[(rnd() * kinds.length) | 0],
      ]);
    ships.sort((a, b) => a[2] - b[2]);
    for (const [u, v, size, kind, yaw] of ships)
      viewHull(
        L,
        windowHull(kind, rnd),
        u,
        v,
        size,
        yaw ?? heading + (rnd() - 0.5) * 0.5,
        (rnd() - 0.5) * 0.5,
        def.dim || 0,
        rnd,
      );
  }
  // shuttles: a hull of their own, sliding along their layer
  for (const s of V.shuttles || []) {
    const L = viewLayer(s.d),
      w = Math.ceil(s.size * L.su) + 8,
      h = Math.ceil(w * 0.7);
    viewHull(
      L,
      windowHull("shuttle", rnd),
      L.u0 + w / 2 / L.su,
      L.v0 - h / 2 / L.sv,
      s.size,
      s.from < s.to ? 0 : Math.PI,
      0.12,
      0.3,
      rnd,
    );
    const px = new Uint16Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) px[y * w + x] = L.px[y * L.w + x];
    L.px = null;
    L.movers.push({ ...s, w, h, spr: px, x: 0, y: 0 });
    layers.push({ def: s, L });
  }
  Object.assign(EC, keep);
  for (const l of layers) if (l.L.px) viewColumns(l.L);
  viewColumns(sky);
  const out = {
    sky,
    layers: layers.map(l => l.L).sort((a, b) => a.d - b.d), // nearest first, for the lookup
    concord: V.concord,
    at: V.at || [0, 0],
    nx: Math.cos(V.face ?? -Math.PI / 2),
    ny: Math.sin(V.face ?? -Math.PI / 2),
    seen: 0,
    sx: 0,
    sy: 0,
  };
  out.rx = -out.ny;
  out.ry = out.nx;
  return (VIEW_CACHE[key] = out);
}
on("built", c => (c.view = LEVEL.view ? viewBuild(LEVEL.view) : null));

// ---- looking out: once a frame, then per clear pixel ----
// the depth of each screen pixel where a clear pane showed the view this frame (0 elsewhere), so the scene's warm light
// leaves what is outside alone (18r washLight)
const VIEWZ = new Float32Array(W * H);
// where the camera stands against the window this frame: each layer's slide (parallax), the shuttles' places
function viewFrame() {
  VIEWZ.fill(0);
  const V = CUR.view,
    t = viewTime(),
    ex = CX - V.at[0],
    ey = CY - V.at[1],
    cn = ex * V.nx + ey * V.ny,
    cr = ex * V.rx + ey * V.ry;
  for (const L of V.layers) {
    const f = L.d === Infinity ? 0 : 1 / L.d;
    L.k = 1 - cn * f;
    L.ou = cr * f;
    L.ov = (CHt + PF - 0.5) * f; // (PF: the floor under your eye, on a level with floor heights)
    for (const m of L.movers) {
      const k = ((((t + (m.phase || 0)) / m.time) % 1) + 1) % 1;
      m.x = (((m.from + (m.to - m.from) * k - L.u0) * L.su) | 0) - (m.w >> 1);
      m.y = (((L.v0 - m.v) * L.sv) | 0) - (m.h >> 1);
    }
  }
  V.t = t;
  V.seen = V.sx = V.sy = 0;
  V.cx = -1; // the layers slid: every column's lookup is worked out again
}
// a moving light's shade now, or 0 where a marching lane is dark (see-through)
function viewLight(c, t) {
  const code = c >> VIEW_BITS,
    s = c & VIEW_LOW;
  if (code < 16) return Math.sin(t * 2.4 + code * 1.9) > 0.55 ? s : DKX[3][s];
  return (((t * 5 - code) % 16) + 16) % 16 < 1.6 ? s : 0;
}
// the parts of a clear pixel's lookup that stay the same all down a screen column (its ray): where it meets each layer
// across, kept until the column changes
function viewColumn(V, x, rdx, rdy) {
  const rn = rdx * V.nx + rdy * V.ny;
  V.cx = x;
  V.crx = rdx;
  V.cry = rdy;
  V.crn = rn;
  if (rn < 0.05) return;
  const u = (rdx * V.rx + rdy * V.ry) / rn,
    S = V.sky;
  V.cu = u;
  for (let j = 0; j < V.layers.length; j++) {
    const L = V.layers[j],
      iu = ((u * L.k + L.ou - L.u0) * L.su) | 0;
    L.ciu = iu;
    // the layer rows this column has anything in (painted, or a shuttle passing), then the screen rows they fall on
    // (with a row to spare each side: each pixel inside still looks itself up exactly)
    let lo = L.pc && iu >= 0 && iu < L.w ? L.top[iu] : L.h,
      hi = L.pc && iu >= 0 && iu < L.w ? L.bot[iu] : -1;
    for (const m of L.movers)
      if (iu >= m.x && iu < m.x + m.w) {
        lo = Math.min(lo, m.y);
        hi = Math.max(hi, m.y + m.h - 1);
      }
    if (lo > hi) {
      L.ya = 1;
      L.yb = 0;
    } else if (L.k <= 0) {
      L.ya = -1e9;
      L.yb = 1e9;
    } else {
      const f = (FV * rn) / L.k;
      L.ya = Math.floor(HZ - (L.v0 - L.ov - lo / L.sv) * f) - 1;
      L.yb = Math.ceil(HZ - (L.v0 - L.ov - (hi + 1) / L.sv) * f) + 1;
    }
  }
  S.ciu = ((u - S.u0) * S.su) | 0;
}
// what a clear pane shows at screen pixel (x, y) on the ray (rdx, rdy): the nearest layer with something there (a
// layer's column outside the rows it has anything in is skipped without a look)
function viewPixel(x, y, rdx, rdy) {
  const V = CUR.view;
  if (x !== V.cx || rdx !== V.crx || rdy !== V.cry) viewColumn(V, x, rdx, rdy);
  const rn = V.crn;
  if (rn < 0.05) return shade(0, 3, x, y);
  const u = V.cu,
    v = (HZ - y) / (FV * rn),
    LS = V.layers;
  for (let j = 0; j < LS.length; j++) {
    const L = LS[j];
    if (y < L.ya || y > L.yb) continue;
    const iu = L.ciu,
      iv = ((L.v0 - v * L.k - L.ov) * L.sv) | 0;
    for (const m of L.movers) {
      const mx = iu - m.x,
        my = iv - m.y;
      if (mx >= 0 && my >= 0 && mx < m.w && my < m.h) {
        const c = m.spr[my * m.w + mx];
        if (c) return c > VIEW_LOW ? viewLight(c, V.t) || shade(0, 3, x, y) : c;
      }
    }
    if (!L.pc || iu < 0 || iu >= L.w || iv < L.top[iu] || iv > L.bot[iu]) continue;
    const c = L.pc[iu * L.h + iv];
    if (!c) continue;
    if (c > VIEW_LOW) {
      const s = viewLight(c, V.t);
      if (s) return s;
      continue;
    }
    return c;
  }
  const S = V.sky,
    iu = S.ciu,
    iv = ((S.v0 - v) * S.sv) | 0;
  if (iu < 0 || iv < 0 || iu >= S.w || iv >= S.h) return shade(0, 3.2, x, y);
  const C = V.concord;
  if (C && Math.abs(u - C.u) < C.r && Math.abs(v - C.v) < C.r) {
    V.seen++;
    V.sx += x;
    V.sy += y;
  }
  const c = S.pc[iu * S.h + iv];
  return c > VIEW_LOW ? viewLight(c, V.t) || shade(0, 3, x, y) : c;
}
// lay a painted layer out column by column (pc: a screen column walks down a layer's column, so its looks stay close in
// memory instead of a whole row apart) and keep each column's first and last row with anything in it (top > bot: an
// empty column), so a look skips the rest
function viewColumns(L) {
  const w = L.w,
    h = L.h,
    pc = new Uint16Array(w * h);
  L.top = new Int16Array(w).fill(h);
  L.bot = new Int16Array(w).fill(-1);
  for (let y = 0; y < h; y++)
    for (let x = 0, i = y * w; x < w; x++, i++) {
      const c = L.px[i];
      if (!c) continue;
      pc[x * h + y] = c;
      if (y < L.top[x]) L.top[x] = y;
      L.bot[x] = y;
    }
  L.pc = pc;
  L.px = null;
}
// the Concord's soft glow through the glass (a halo for the finish, 01-core), as much as the panes show of it
function viewGlow(hs) {
  const V = CUR.view,
    C = V.concord;
  if (!C || V.seen < 4) return;
  const area = C.r * C.r * 4 * (W / 1.32) * H * (FV / H) * (FV / H),
    k = Math.min(1, V.seen / area);
  hs.push({ x: V.sx / V.seen, y: V.sy / V.seen, z: 40, r: C.r * FV * 2.6, i: 0.55 * k, c: [255, 170, 110], cone: false });
}

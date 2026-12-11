// ===== the skill screen's scene in voxels (15b draws the text and buttons over it). The ten trees stand in a ring
// round you on dark tiled ground, each perk a voxel dish on a stem with its ranks as blocks on top, wires of small
// blocks along the ground from each perk to the ones that grow from it. Seen from above in hard forced perspective, as
// in sem's sketch: the dish near you big, the far rows small. Drawn on a low-resolution canvas shown with crisp pixels,
// boxes sorted back to front; the camera glides between spots every frame =====

const VOX = {
  res: 2, // CSS pixels per canvas pixel
  colW: 13, // world units between two columns of a tree
  rowD: 12, // and between two rows
  root: 7, // from the ring's edge to a tree's root
  gap: 4, // ground between two trees in the ring
  ease: 6, // how fast the camera glides (per second)
  fog: [40, 190], // where the fog starts and where it is whole
  bg: [9, 9, 12],
  // the overview: from near the ring's middle, high, looking down at the middle of the chosen tree
  over: { back: -16, up: 36, look: 34, aim: 0.5, lens: 0.3 },
  // zoomed in: just behind and above the root, looking steeply down along the tree; follow moves it up the tree
  // with the picked perk. lens: the focal length as a share of the canvas width, small is a wide lens and a hard perspective
  zoom: { back: 0, up: 21, look: 25, aim: 0.56, follow: 0.5, side: 0.5, lens: 0.3 },
  locked: [42, 42, 48],
  open: [128, 126, 124],
  dark: [26, 26, 30], // a rank you don't hold
  ember: [255, 146, 54], // the orange (turned per tree by its look.hue)
  hot: [255, 206, 150],
};
// the camera now (cam) and where it's going (to): turn (degrees, any number of turns), along, height, aim, sideways
const VCAM = { cam: null, to: null, spin: 0 };
const VSCENE = { flat: [], objs: [], glows: [], wires: [], R: 0, t: 0, run: 0, last: 0 };

// an rgb colour turned round the colour wheel by deg
function hueTurn(c, deg) {
  const a = (deg * Math.PI) / 180,
    co = Math.cos(a),
    si = Math.sin(a),
    m = [
      0.213 + co * 0.787 - si * 0.213,
      0.715 - co * 0.715 - si * 0.715,
      0.072 - co * 0.072 + si * 0.928,
      0.213 - co * 0.213 + si * 0.143,
      0.715 + co * 0.285 + si * 0.14,
      0.072 - co * 0.072 - si * 0.283,
      0.213 - co * 0.213 - si * 0.787,
      0.715 - co * 0.715 + si * 0.715,
      0.072 + co * 0.928 + si * 0.072,
    ];
  return [0, 1, 2].map(i => Math.max(0, Math.min(255, m[i * 3] * c[0] + m[i * 3 + 1] * c[1] + m[i * 3 + 2] * c[2])));
}
const mixRgb = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// a perk's spot on its tree's ground: across (u) from the middle column, along (v) out from the ring's edge
const voxSpot = (L, x, y) => [(x - (L.cols - 1) / 2) * VOX.colW, VOX.root + y * VOX.rowD];
// the tile pattern under each tree (TREES look.floor): which tiles of the ground are lighter
const VOX_FLOORS = {
  hex: (i, j) => (i + j) % 2 === 0,
  lines: (i, j) => (i + j) % 4 === 0,
  dots: (i, j) => i % 3 === 0 && j % 3 === 0,
  grid: (i, j) => i % 4 === 0 || j % 4 === 0,
  diamond: (i, j) => (Math.abs(i) + j) % 4 === 0,
  rings: (i, j) => Math.round(Math.hypot(i, j)) % 3 === 0,
  radial: (i, j) => Math.round(Math.hypot(i, j)) % 4 === 0 || Math.abs(Math.atan2(i, j + 0.01) * 2.5) % 1 < 0.15,
};

// a disc of voxels (cells of size s) at radius r, height z0..z1, as one box per row
function voxDisc(u, v, r, z0, z1, s, c) {
  const out = [];
  for (let j = -Math.ceil(r); j <= Math.ceil(r); j++) {
    if (j * j > r * r) continue;
    const w = Math.floor(Math.sqrt(r * r - j * j));
    out.push({
      u0: u - (w + 0.5) * s,
      u1: u + (w + 0.5) * s,
      v0: v + (j - 0.5) * s,
      v1: v + (j + 0.5) * s,
      z0,
      z1,
      c: c.map(x => x * (j % 2 ? 0.94 : 1)),
    });
  }
  return out;
}
// a wire of small blocks along the ground from one spot to another: out along the tree, across, then on
function voxWire(a, b, c) {
  const mid = (a[1] + b[1]) / 2,
    w = 0.45,
    pts = [a, [a[0], mid], [b[0], mid], b],
    boxes = [];
  for (let i = 0; i < 3; i++) {
    const [p, q] = [pts[i], pts[i + 1]];
    if (p[0] === q[0] && p[1] === q[1]) continue;
    boxes.push({
      u0: Math.min(p[0], q[0]) - w,
      u1: Math.max(p[0], q[0]) + w,
      v0: Math.min(p[1], q[1]) - w,
      v1: Math.max(p[1], q[1]) + w,
      z0: 0,
      z1: 0.45,
      c,
    });
  }
  return { boxes, pts };
}

// build the scene from the ranks you hold: the chosen tree and the two either side of it
function voxBuild(sel, pick) {
  const n = TREES.length,
    S = VSCENE;
  S.flat = [];
  S.objs = [];
  S.glows = [];
  S.wires = [];
  S.R = Math.max(...TREES.map(T => treeLayout(T).cols * VOX.colW + VOX.gap)) * (n / (2 * Math.PI));
  for (let d = -2; d <= 2; d++) {
    const ti = (sel + d + n) % n,
      T = TREES[ti],
      L = treeLayout(T),
      hue = T.look ? T.look.hue : 0,
      ember = hueTurn(VOX.ember, hue),
      hot = hueTurn(VOX.hot, hue),
      lit = T.look && VOX_FLOORS[T.look.floor];
    // the ground: tiles with gaps, some lighter in the tree's own pattern
    const half = (L.cols * VOX.colW) / 2 + 4,
      far = VOX.root + L.rows * VOX.rowD + 2,
      tile = 3;
    for (let j = Math.floor((VOX.root - 6) / tile); j * tile < far; j++)
      for (let i = -Math.ceil(half / tile); i * tile < half; i++) {
        const on = lit && lit(i, j);
        S.flat.push({
          ti,
          u0: i * tile + 0.25,
          u1: (i + 1) * tile - 0.25,
          v0: j * tile + 0.25,
          v1: (j + 1) * tile - 0.25,
          z0: 0,
          z1: 0,
          c: on ? [30, 29, 33] : [19, 19, 23],
          top: 1,
        });
      }
    for (const k of T.k) {
      const p = L.at[k.id],
        [u, v] = voxSpot(L, p.x, p.y),
        r = rankOf(k.id),
        heat = r / k.max,
        base = r ? mixRgb(VOX.open, ember, 0.55 + 0.45 * heat) : skillBlock(k.id) ? VOX.locked : VOX.open,
        on = k.id === pick && d === 0,
        rim = on ? hot : base,
        s = 0.8,
        boxes = [{ u0: u - s / 2, u1: u + s / 2, v0: v - s / 2, v1: v + s / 2, z0: 0, z1: 2.2, c: base.map(x => x * 0.45) }]
          .concat(
            voxDisc(
              u,
              v,
              1.6,
              2.2,
              3,
              s,
              base.map(x => x * 0.75),
            ),
          )
          .concat(voxDisc(u, v, 2.7, 3, 3.6, s, rim));
      // its ranks: a row of blocks across the dish, those you hold lit
      for (let q = 0; q < k.max; q++) {
        const x = u + (q - (k.max - 1) / 2) * 1.05;
        boxes.push({ u0: x - 0.38, u1: x + 0.38, v0: v - 0.38, v1: v + 0.38, z0: 3.6, z1: 4.4, c: q < r ? hot : VOX.dark });
        if (q < r) S.glows.push({ ti, u: x, v, z: 4.4, r: 1.6, a: 0.5 });
      }
      if (r) S.glows.push({ ti, u, v, z: 3.6, r: 3 + 5 * heat, a: 0.25 + 0.35 * heat });
      if (on) S.glows.push({ ti, u, v, z: 3.6, r: 6, a: 0.3, beat: 1 });
      S.objs.push({ ti, u, v, boxes, bob: on });
      if (k.up) {
        const q = L.at[k.up],
          on = rankOf(k.up) > 0,
          w = voxWire(voxSpot(L, q.x, q.y), [u, v], on ? ember.map(x => x * 0.8) : [50, 50, 56]);
        for (const b of w.boxes) S.flat.push({ ti, ...b });
        if (on) S.wires.push({ ti, pts: w.pts, c: hot });
      }
    }
  }
}

// where the camera should be: turned to the chosen tree, close in on the picked perk when zoomed
function voxAim(sel, pick) {
  const T = TREES[sel],
    L = treeLayout(T),
    p = L.at[pick] || L.at[T.k[0].id],
    [u, v] = voxSpot(L, p.x, p.y),
    C = SK_ZOOM ? VOX.zoom : VOX.over,
    step = 360 / TREES.length;
  VCAM.spin += ((((sel * step - VCAM.spin) % 360) + 540) % 360) - 180; // the short way round
  const go = SK_ZOOM ? (v - VOX.root) * C.follow : 0;
  return {
    yaw: VCAM.spin,
    back: C.back + go,
    up: C.up,
    look: C.look + go,
    aim: C.aim,
    side: SK_ZOOM ? u * C.side : 0,
    lens: C.lens,
  };
}

// show the scene for the screen as it is now (after each redraw of the skills screen); keeps drawing while it's open
function skVoxShow() {
  const cv = $("menu").querySelector(".skVox");
  if (!cv) return;
  const sel = TREES.findIndex(T => T.id === SKILL_GROUP),
    pick = pickedOf(skillIds());
  voxBuild(sel, pick);
  VCAM.to = voxAim(sel, pick);
  if (!cv.voxSeen || !VCAM.cam) VCAM.cam = { ...VCAM.to }; // a fresh screen starts in place
  cv.voxSeen = true;
  voxDraw(cv, 0);
  if (!VSCENE.run) VSCENE.run = requestAnimationFrame(voxTick);
}
// one frame: glide the camera and draw; stops once the screen is gone
function voxTick(now) {
  const cv = $("menu").querySelector(".skVox");
  if (!cv) return (VSCENE.run = 0);
  const dt = Math.min(0.1, (now - (VSCENE.last || now)) / 1000);
  VSCENE.last = now;
  voxDraw(cv, dt);
  VSCENE.run = requestAnimationFrame(voxTick);
}

// the camera's frame: position, and its forward, right and up directions in the world
function voxCamera(c, R) {
  const a = (c.yaw * Math.PI) / 180,
    fx = Math.sin(a),
    fy = Math.cos(a),
    rx = fy,
    ry = -fx,
    px = fx * (R + c.back) + rx * c.side,
    py = fy * (R + c.back) + ry * c.side,
    tx = fx * (R + c.look) + rx * c.side * c.aim,
    ty = fy * (R + c.look) + ry * c.side * c.aim;
  let dx = tx - px,
    dy = ty - py,
    dz = -c.up;
  const l = Math.hypot(dx, dy, dz);
  ((dx /= l), (dy /= l), (dz /= l));
  const hl = Math.hypot(dx, dy),
    Rx = dy / hl,
    Ry = -dx / hl; // right: forward × up
  return { px, py, pz: c.up, F: [dx, dy, dz], Rt: [Rx, Ry, 0], Up: [Ry * dz, -Rx * dz, Rx * dy - Ry * dx] };
}

// draw the scene into the canvas and pin the text over it
function voxDraw(cv, dt) {
  const S = VSCENE,
    w = Math.max(1, Math.round(cv.clientWidth / VOX.res)),
    h = Math.max(1, Math.round(cv.clientHeight / VOX.res));
  if (cv.width !== w || cv.height !== h) ((cv.width = w), (cv.height = h));
  S.t += dt;
  const c = VCAM.cam,
    k = 1 - Math.exp(-VOX.ease * dt);
  for (const key in c) c[key] += (VCAM.to[key] - c[key]) * k;
  const cam = voxCamera(c, S.R),
    g = cv.getContext("2d"),
    f = c.lens * w,
    cx = w / 2,
    cy = h * 0.5,
    n = TREES.length,
    frames = TREES.map((_, i) => {
      const a = (i * 2 * Math.PI) / n;
      return [Math.sin(a), Math.cos(a)];
    });
  // a point on tree ti (across u, along v, height z) to the screen: [x, y, depth] (depth < 0.5: behind you)
  const proj = (ti, u, v, z) => {
    const [fx, fy] = frames[ti],
      X = fx * (S.R + v) + fy * u - cam.px,
      Y = fy * (S.R + v) - fx * u - cam.py,
      Z = z - cam.pz,
      d = X * cam.F[0] + Y * cam.F[1] + Z * cam.F[2];
    return [cx + ((X * cam.Rt[0] + Y * cam.Rt[1]) * f) / d, cy - ((X * cam.Up[0] + Y * cam.Up[1] + Z * cam.Up[2]) * f) / d, d];
  };
  const fogAt = d => Math.max(0, Math.min(1, (d - VOX.fog[0]) / (VOX.fog[1] - VOX.fog[0]))),
    paint = (col, sh, fog) => `rgb(${col.map((x, i) => (x * sh * (1 - fog) + VOX.bg[i] * fog) | 0).join(",")})`;
  // a box: its top and the sides that face you, lit from the upper left, faded into the fog
  const box = (ti, b, lift) => {
    const P = [];
    for (let i = 0; i < 8; i++) {
      const q = proj(ti, i & 1 ? b.u1 : b.u0, i & 2 ? b.v1 : b.v0, (i & 4 ? b.z1 : b.z0) + lift);
      if (q[2] < 0.5) return;
      P.push(q);
    }
    const fog = fogAt((P[0][2] + P[7][2]) / 2);
    if (fog >= 1) return;
    const [fx, fy] = frames[ti],
      side = (nx, ny, px, py) => nx * (px - cam.px) + ny * (py - cam.py) < 0,
      wx = (u, v) => fx * (S.R + v) + fy * u,
      wy = (u, v) => fy * (S.R + v) - fx * u,
      face = (ids, sh) => {
        g.fillStyle = g.strokeStyle = paint(b.c, sh, fog);
        g.beginPath();
        g.moveTo(P[ids[0]][0], P[ids[0]][1]);
        for (let i = 1; i < 4; i++) g.lineTo(P[ids[i]][0], P[ids[i]][1]);
        g.closePath();
        g.fill();
        g.stroke();
      };
    if (!b.top) {
      // the four sides: across (-u, +u) and along (-v toward the ring's middle, +v away)
      if (side(-fy, fx, wx(b.u0, b.v0), wy(b.u0, b.v0))) face([0, 2, 6, 4], 0.78);
      if (side(fy, -fx, wx(b.u1, b.v0), wy(b.u1, b.v0))) face([1, 3, 7, 5], 0.52);
      if (side(-fx, -fy, wx(b.u0, b.v0), wy(b.u0, b.v0))) face([0, 1, 5, 4], 0.64);
      if (side(fx, fy, wx(b.u0, b.v1), wy(b.u0, b.v1))) face([2, 3, 7, 6], 0.6);
    }
    if (cam.pz > b.z1 + lift) face([4, 5, 7, 6], 1);
  };
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "rgb(5,5,7)");
  sky.addColorStop(1, `rgb(${VOX.bg.join(",")})`);
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  g.lineWidth = 0.6;
  g.lineJoin = "round";
  const dist = (ti, u, v) => {
    const [fx, fy] = frames[ti];
    return Math.hypot(fx * (S.R + v) + fy * u - cam.px, fy * (S.R + v) - fx * u - cam.py);
  };
  // the ground and the wires lie flat: far first; then the dishes, far first, each from the bottom up
  for (const b of S.flat.map(b => [dist(b.ti, (b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2), b]).sort((a, b) => b[0] - a[0]))
    box(b[1].ti, b[1], 0);
  // a pulse running up each lit wire
  for (const wr of S.wires) {
    const segs = [0, 1, 2].map(i => Math.abs(wr.pts[i + 1][0] - wr.pts[i][0]) + Math.abs(wr.pts[i + 1][1] - wr.pts[i][1])),
      len = segs[0] + segs[1] + segs[2];
    let at = ((S.t * 9 + wr.pts[0][0] * 3) % (len + 14)) - 7,
      i = 0;
    if (at < 0 || at > len) continue;
    while (at > segs[i] && i < 2) at -= segs[i++];
    const [a, b] = [wr.pts[i], wr.pts[i + 1]],
      t = segs[i] ? at / segs[i] : 0,
      u = a[0] + (b[0] - a[0]) * t,
      v = a[1] + (b[1] - a[1]) * t;
    box(wr.ti, { u0: u - 0.55, u1: u + 0.55, v0: v - 0.55, v1: v + 0.55, z0: 0, z1: 0.7, c: wr.c }, 0);
    S.glows.push({ ti: wr.ti, u, v, z: 0.7, r: 2.2, a: 0.6, once: 1 });
  }
  for (const o of S.objs.map(o => [dist(o.ti, o.u, o.v), o]).sort((a, b) => b[0] - a[0]))
    for (const b of o[1].boxes) box(o[1].ti, b, o[1].bob ? 0.35 + 0.35 * Math.sin(S.t * 3) : 0);
  // glow: soft warm light over what's lit, added on top
  g.globalCompositeOperation = "lighter";
  for (const gl of S.glows) {
    const q = proj(gl.ti, gl.u, gl.v, gl.z);
    if (q[2] < 0.5) continue;
    const r = (gl.r * f) / q[2],
      a = gl.a * (1 - fogAt(q[2])) * (gl.beat ? 0.7 + 0.3 * Math.sin(S.t * 3) : 1),
      grd = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
    grd.addColorStop(0, `rgba(255,150,60,${a})`);
    grd.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = grd;
    g.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = "source-over";
  S.glows = S.glows.filter(gl => !gl.once);
  // the text: each label to its spot, bigger near you, fading into the fog
  for (const el of cv.parentNode.querySelectorAll("[data-at]")) {
    const [ti, x, y, z] = el.dataset.at.split(",").map(Number),
      L = treeLayout(TREES[ti]),
      [u, v] = voxSpot(L, x, y),
      q = proj(ti, u, v, z),
      fog = fogAt(q[2]);
    el.style.left = Math.round(q[0] * VOX.res) + "px";
    el.style.top = Math.round(q[1] * VOX.res) + "px";
    const sc = Math.min(1.5, 30 / q[2]); // far labels shrink, then fade out (the picked perk and the trees' names stay)
    el.style.setProperty("--s", Math.max(0.5, sc).toFixed(3));
    el.style.opacity =
      q[2] < 0.5 ? 0 : ((1 - fog) * (el.matches(".on, .skName") ? 1 : Math.max(0, Math.min(1, (sc - 0.45) / 0.2)))).toFixed(2);
  }
}

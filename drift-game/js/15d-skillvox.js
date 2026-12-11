// ===== the skill screen's scene in voxels (15b draws the text and buttons over it). The ten trees stand in a ring
// round you, floating over the screen's frosted pane (no backdrop or floor), each perk a voxel tube of light on a pad, one segment per rank (lit when held), wires of small
// blocks along the ground from each perk to the ones that grow from it. Seen from above in hard forced perspective, as
// in sem's sketch: the tube near you big, the far rows small. Drawn on a low-resolution canvas shown with crisp pixels,
// boxes sorted back to front; the camera glides between spots every frame =====

const VOX = {
  res: 2, // CSS pixels per canvas pixel
  colW: 30, // world units between two columns of a tree
  rowD: 30, // and between two rows
  turn: 0.3, // where a wire turns across, from the lower perk (0) to the upper (1)
  root: 7, // from the ring's edge to a tree's root
  gap: 4, // ground between two trees in the ring
  ease: 6, // how fast the camera glides (per second)
  fog: [40, 190], // where things start to fade out with distance and where they're gone
  // the overview: each tree from high above its root, whole
  mini: { back: -14, up: 100, look: 55, aim: 0.5, lens: 0.62, fog: [400, 900] },
  // zoomed in: just behind and above the root, looking steeply down along the tree; follow moves it up the tree
  // with the picked perk. lens: the focal length as a share of the canvas width, small is a wide lens and a hard perspective
  zoom: { back: -2, up: 40, look: 36, aim: 0.56, follow: 0.4, side: 0.5, lens: 0.32 },
  locked: [84, 84, 92],
  open: [128, 126, 124],
  glass: [215, 222, 235], // a rank you don't hold: see-through
  seg: 2.1, // a rank's segment of the tube, high
  ember: [255, 146, 54], // the orange (turned per tree by its look.hue)
  hot: [255, 206, 150],
};
// the camera now (cam) and where it's going (to): turn (degrees, any number of turns), along, height, aim, sideways
const VCAM = { cam: null, to: null, spin: 0 };
let VSCENE = null, // the zoomed-in scene; the overview's trees each have their own (VMINI: [canvas, scene] pairs)
  VMINI = [];
const VCLOCK = { t: 0, run: 0, last: 0 }; // time for the pulses, and the frame loop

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
// a wire of small blocks along the ground from one spot to another: out along the tree, across, then on. It turns
// near the lower perk (VOX.turn), leaving open ground under the upper one for its name and ranks
function voxWire(a, b, c) {
  const mid = a[1] + (b[1] - a[1]) * VOX.turn,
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

// build a scene from the ranks you hold: the chosen tree and span trees either side of it
function voxBuild(sel, pick, span) {
  const n = TREES.length,
    S = { flat: [], objs: [], glows: [], wires: [], R: 0 };
  S.R = Math.max(...TREES.map(T => treeLayout(T).cols * VOX.colW + VOX.gap)) * (n / (2 * Math.PI));
  for (let d = -span; d <= span; d++) {
    const ti = (sel + d + n) % n,
      T = TREES[ti],
      L = treeLayout(T),
      hue = T.look ? T.look.hue : 0,
      ember = hueTurn(VOX.ember, hue),
      hot = hueTurn(VOX.hot, hue);
    for (const k of T.k) {
      const p = L.at[k.id],
        [u, v] = voxSpot(L, p.x, p.y),
        r = rankOf(k.id),
        heat = r / k.max,
        open = !skillBlock(k.id),
        on = k.id === pick && d === 0,
        pad = on ? hot : r ? mixRgb(VOX.open, ember, 0.5 + 0.5 * heat) : open ? VOX.open : VOX.locked,
        s = 1.15,
        boxes = voxDisc(u, v, 2.2, 0, 0.35, s, pad);
      // the tube: one segment of light per rank stacked up from the pad, those you hold lit and glowing, the rest
      // clear glass
      for (let q = 0; q < k.max; q++) {
        const z0 = 0.5 + q * VOX.seg;
        boxes.push(
          ...voxDisc(u, v, 1.3, z0, z0 + VOX.seg - 0.3, s, q < r ? hot : VOX.glass).map(b => ({
            ...b,
            a: q < r ? 1 : open ? 0.22 : 0.1,
          })),
        );
        if (q < r) S.glows.push({ ti, u, v, z: z0 + VOX.seg / 2, r: 2.6 + 1.5 * heat, a: 0.35 + 0.25 * heat });
      }
      if (on) S.glows.push({ ti, u, v, z: 3.6, r: 6, a: 0.3, beat: 1 });
      S.objs.push({ ti, u, v, boxes, bob: on });
      if (k.up) {
        const q = L.at[k.up],
          on = rankOf(k.up) > 0,
          w = voxWire(voxSpot(L, q.x, q.y), [u, v], on ? ember.map(x => x * 0.8) : [88, 88, 96]);
        for (const b of w.boxes) S.flat.push({ ti, ...b });
        if (on) S.wires.push({ ti, pts: w.pts, c: hot });
      }
    }
  }
  return S;
}

// where the zoomed-in camera should be: turned to the chosen tree, close in on the picked perk
function voxAim(sel, pick) {
  const T = TREES[sel],
    L = treeLayout(T),
    p = L.at[pick] || L.at[T.k[0].id],
    [u, v] = voxSpot(L, p.x, p.y),
    C = VOX.zoom,
    step = 360 / TREES.length;
  VCAM.spin += ((((sel * step - VCAM.spin) % 360) + 540) % 360) - 180; // the short way round
  const go = (v - VOX.root) * C.follow;
  return {
    yaw: VCAM.spin,
    back: C.back + go,
    up: C.up,
    look: C.look + go,
    aim: C.aim,
    side: u * C.side,
    lens: C.lens,
  };
}

// show the scenes for the screen as it is now (after each redraw of the skills screen); keeps drawing while it's open.
// Zoomed in: one big scene; a fresh one flies down into place. The overview: each tree in its own canvas
function skVoxShow() {
  const root = $("menu").querySelector(".skWorld");
  if (!root) return;
  const cv = root.querySelector(".skVox"),
    sel = TREES.findIndex(T => T.id === SKILL_GROUP),
    pick = pickedOf(skillIds());
  VMINI = [...root.querySelectorAll(".skMini")].map(c => [c, voxBuild(+c.dataset.t, null, 0)]);
  const on = root.querySelector(".skTile.sel");
  if (on) on.scrollIntoView({ block: "nearest" }); // the list keeps the chosen tree in view
  if (cv) {
    VSCENE = voxBuild(sel, pick, 2);
    VCAM.to = voxAim(sel, pick);
    if (!cv.voxSeen || !VCAM.cam) VCAM.cam = { ...VCAM.to, up: VCAM.to.up + 70, back: VCAM.to.back - 40 };
    cv.voxSeen = true;
  }
  voxFrame(root, 0);
  if (!VCLOCK.run) VCLOCK.run = requestAnimationFrame(voxTick);
}
// one frame of every canvas on the screen
function voxFrame(root, dt) {
  VCLOCK.t += dt;
  const cv = root.querySelector(".skVox");
  if (cv) voxDraw(cv, dt);
  for (const [c, S] of VMINI) voxPaint(c, S, voxMiniCam(+c.dataset.t));
}
// the frame loop: stops once the screen is gone
function voxTick(now) {
  const root = $("menu").querySelector(".skWorld");
  if (!root) return (VCLOCK.run = VCLOCK.last = 0);
  const dt = Math.min(0.1, (now - (VCLOCK.last || now)) / 1000);
  VCLOCK.last = now;
  voxFrame(root, dt);
  VCLOCK.run = requestAnimationFrame(voxTick);
}
// the overview's camera for one tree: above its root, the whole tree in view
const voxMiniCam = ti => ({ yaw: (ti * 360) / TREES.length, side: 0, ...VOX.mini });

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

// the zoomed-in scene: glide the camera, draw, and pin the text over it, bigger near you, fading out with distance
function voxDraw(cv, dt) {
  const c = VCAM.cam,
    k = 1 - Math.exp(-VOX.ease * dt);
  for (const key in c) c[key] += (VCAM.to[key] - c[key]) * k;
  const [proj, fogAt] = voxPaint(cv, VSCENE, c);
  for (const el of cv.parentNode.querySelectorAll("[data-at]")) {
    const [ti, x, y, z] = el.dataset.at.split(",").map(Number),
      L = treeLayout(TREES[ti]),
      [u, v] = voxSpot(L, x, y),
      q = proj(ti, u, v, z),
      fog = fogAt(q[2]);
    el.style.left = Math.round(q[0] * VOX.res) + "px";
    el.style.top = Math.round(q[1] * VOX.res) + "px";
    const sc = Math.min(1.4, 60 / q[2]); // far labels shrink, then fade out (the picked perk stays)
    el.style.setProperty("--s", Math.max(0.85, sc).toFixed(3));
    el.style.opacity =
      q[2] < 0.5 ? 0 : ((1 - fog) * (el.matches(".on") ? 1 : Math.max(0, Math.min(1, (sc - 0.55) / 0.2)))).toFixed(2);
  }
}
// draw a scene into a canvas from camera spot c; returns the projection and the fade with distance, for the text
function voxPaint(cv, S, c) {
  const w = Math.max(1, Math.round(cv.clientWidth / VOX.res)),
    h = Math.max(1, Math.round(cv.clientHeight / VOX.res));
  if (cv.width !== w || cv.height !== h) ((cv.width = w), (cv.height = h));
  const fogD = c.fog || VOX.fog,
    cam = voxCamera(c, S.R),
    g = cv.getContext("2d"),
    f = c.lens * w,
    cx = w / 2,
    cy = h * 0.4,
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
  const fogAt = d => Math.max(0, Math.min(1, (d - fogD[0]) / (fogD[1] - fogD[0]))),
    paint = (col, sh) => `rgb(${col.map(x => (x * sh) | 0).join(",")})`;
  // a box: its top and the sides that face you, lit from the upper left, fading out with distance
  const box = (ti, b, lift) => {
    const P = [];
    for (let i = 0; i < 8; i++) {
      const q = proj(ti, i & 1 ? b.u1 : b.u0, i & 2 ? b.v1 : b.v0, (i & 4 ? b.z1 : b.z0) + lift);
      if (q[2] < 0.5) return;
      P.push(q);
    }
    const fog = fogAt((P[0][2] + P[7][2]) / 2);
    if (fog >= 1) return;
    g.globalAlpha = (1 - fog) * (b.a || 1);
    const [fx, fy] = frames[ti],
      side = (nx, ny, px, py) => nx * (px - cam.px) + ny * (py - cam.py) < 0,
      wx = (u, v) => fx * (S.R + v) + fy * u,
      wy = (u, v) => fy * (S.R + v) - fx * u,
      face = (ids, sh) => {
        g.fillStyle = g.strokeStyle = paint(b.c, sh);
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
    g.globalAlpha = 1;
  };
  g.clearRect(0, 0, w, h); // see-through: the pane shows behind
  g.lineWidth = 0.6;
  g.lineJoin = "round";
  const dist = (ti, u, v) => {
    const [fx, fy] = frames[ti];
    return Math.hypot(fx * (S.R + v) + fy * u - cam.px, fy * (S.R + v) - fx * u - cam.py);
  };
  // the wires lie flat: far first; then the tubes, far first, each from the bottom up
  for (const b of S.flat.map(b => [dist(b.ti, (b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2), b]).sort((a, b) => b[0] - a[0]))
    box(b[1].ti, b[1], 0);
  // a pulse running up each lit wire
  for (const wr of S.wires) {
    const segs = [0, 1, 2].map(i => Math.abs(wr.pts[i + 1][0] - wr.pts[i][0]) + Math.abs(wr.pts[i + 1][1] - wr.pts[i][1])),
      len = segs[0] + segs[1] + segs[2];
    let at = ((VCLOCK.t * 9 + wr.pts[0][0] * 3) % (len + 14)) - 7,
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
    for (const b of o[1].boxes) box(o[1].ti, b, o[1].bob ? 0.35 + 0.35 * Math.sin(VCLOCK.t * 3) : 0);
  // glow: soft warm light over what's lit, added on top
  g.globalCompositeOperation = "lighter";
  for (const gl of S.glows) {
    const q = proj(gl.ti, gl.u, gl.v, gl.z);
    if (q[2] < 0.5) continue;
    const r = (gl.r * f) / q[2],
      a = gl.a * (1 - fogAt(q[2])) * (gl.beat ? 0.7 + 0.3 * Math.sin(VCLOCK.t * 3) : 1),
      grd = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], r);
    grd.addColorStop(0, `rgba(255,150,60,${a})`);
    grd.addColorStop(1, "rgba(255,120,40,0)");
    g.fillStyle = grd;
    g.fillRect(q[0] - r, q[1] - r, r * 2, r * 2);
  }
  g.globalCompositeOperation = "source-over";
  S.glows = S.glows.filter(gl => !gl.once);
  return [proj, fogAt];
}

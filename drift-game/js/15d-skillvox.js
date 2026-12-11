// ===== the skill screen's scene in voxels (15b draws the text and buttons over it). The ten trees lie one behind
// another along a track (slot m holds tree m mod 10, so it runs on for ever both ways), floating over the screen's frosted pane (no backdrop or floor), each perk a voxel tube of light on a pad, one segment per rank (lit when held), wires of small
// blocks along the ground from each perk to the ones that grow from it. Seen from above in hard forced perspective, as
// in sem's sketch: the tube near you big, the far rows small. Drawn on a low-resolution canvas shown with crisp pixels,
// boxes sorted back to front; the camera glides between spots every frame, and RB / LB fly it forward over the top of
// this tree into the next one, or back; holding them a moment opens the quick picker =====

const VOX = {
  res: 2, // CSS pixels per canvas pixel
  colW: 30, // world units between two columns of a tree
  rowD: 30, // and between two rows
  turn: 0.3, // where a wire turns across, from the lower perk (0) to the upper (1)
  root: 7, // from the start of a tree's slot to its root
  gap: 40, // open space between one tree's top and the next one's root
  hop: 60, // flying between trees, the camera rises up to this much over the top
  pick: { hold: 0.4, step: 0.28, up: 90, back: -30, look: 90, far: 520 }, // the quick picker: hold time, time per tree, camera lift
  ease: 6, // how fast the camera glides: a spring that starts and stops softly (per second)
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
// the camera now (cam) and where it's going (to): along the track, height, aim, sideways
const VCAM = { cam: null, to: null, vel: {}, m: 0, hover: null }; // m: the slot you're at; vel: the spring's speeds
const VPICK = { on: false, way: 0, last: -9, start: 0, next: 0 }; // the quick picker: held which way, since when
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

// the length of one slot on the track: the deepest tree and the gap after it
const voxLen = () => VOX.root + Math.max(...TREES.map(T => treeLayout(T).rows)) * VOX.rowD + VOX.gap;
// build a scene from the ranks you hold: the trees in slots at+from to at+to (the chosen one at slot at); the perk
// under the mouse (hover) lights up, and perks you can learn now breathe a soft glow
function voxBuild(at, pick, from, to, hover) {
  const n = TREES.length,
    S = { flat: [], objs: [], glows: [], wires: [] };
  for (let m = at + from; m <= at + to; m++) {
    const d = m - at,
      T = TREES[((m % n) + n) % n],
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
        lit = on || (k.id === hover && d === 0),
        base = r ? mixRgb(VOX.open, ember, 0.5 + 0.5 * heat) : open ? VOX.open : VOX.locked,
        pad = on ? hot : lit ? mixRgb(base, [255, 255, 255], 0.4) : base,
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
        if (q < r) S.glows.push({ m, u, v, z: z0 + VOX.seg / 2, r: 2.6 + 1.5 * heat, a: 0.35 + 0.25 * heat });
      }
      if (lit) S.glows.push({ m, u, v, z: 3.6, r: 6, a: on ? 0.3 : 0.18, beat: 1 });
      else if (open && r < k.max && d === 0) S.glows.push({ m, u, v, z: 0.5, r: 4, a: 0.16, beat: 1 });
      S.objs.push({ m, u, v, boxes, bob: on });
      if (k.up) {
        const q = L.at[k.up],
          on = rankOf(k.up) > 0,
          w = voxWire(voxSpot(L, q.x, q.y), [u, v], on ? ember.map(x => x * 0.8) : [88, 88, 96]);
        for (const b of w.boxes) S.flat.push({ m, ...b });
        if (on) S.wires.push({ m, pts: w.pts, c: hot });
      }
    }
  }
  return S;
}

// where the zoomed-in camera should be: at the chosen tree's slot (the short way round the track), close in on the
// picked perk; risen up and looking ahead while the quick picker is open
function voxAim(sel, pick) {
  const T = TREES[sel],
    L = treeLayout(T),
    p = L.at[pick] || L.at[T.k[0].id],
    [u, v] = voxSpot(L, p.x, p.y),
    C = VOX.zoom,
    n = TREES.length,
    P = VPICK.on ? VOX.pick : { up: 0, back: 0, look: 0, far: VOX.fog[1] };
  VCAM.m += ((((sel - VCAM.m) % n) + n + Math.floor(n / 2)) % n) - Math.floor(n / 2);
  const go = VPICK.on ? 0 : (v - VOX.root) * C.follow;
  return {
    at: VCAM.m * voxLen(),
    back: C.back + go + P.back,
    up: C.up + P.up,
    look: C.look + go + P.look,
    aim: C.aim,
    side: VPICK.on ? 0 : u * C.side,
    lens: C.lens,
    far: P.far, // where things are gone in the fog: further off while the picker shows the trees ahead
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
  VMINI = [...root.querySelectorAll(".skMini")].map(c => [c, voxBuild(+c.dataset.t, null, 0, 0)]);
  const on = root.querySelector(".skTile.sel");
  if (on) on.scrollIntoView({ block: "nearest" }); // the list keeps the chosen tree in view
  if (cv) {
    VCAM.to = voxAim(sel, pick);
    VSCENE = voxBuild(VCAM.m, pick, -1, 3, VCAM.hover);
    if (!cv.voxSeen || !VCAM.cam)
      ((VCAM.cam = { ...VCAM.to, up: VCAM.to.up + 70, back: VCAM.to.back - 40, hop: 0 }), (VCAM.vel = {}));
    // the mouse over a perk lights its tube
    root.onmouseover = e => {
      const b = e.target.closest(".tNode"),
        id = b ? b.dataset.k.slice(2) : null;
      if (id !== VCAM.hover) ((VCAM.hover = id), (VSCENE = voxBuild(VCAM.m, pick, -1, 3, id)));
    };
    cv.voxSeen = true;
  }
  voxFrame(root, 0);
  if (!VCLOCK.run) VCLOCK.run = requestAnimationFrame(voxTick);
}
// one frame of every canvas on the screen
function voxFrame(root, dt) {
  VCLOCK.t += dt;
  const cv = root.querySelector(".skVox");
  if (cv) (voxPickTick(dt), voxDraw(cv, dt));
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
const voxMiniCam = m => ({ at: m * voxLen(), side: 0, ...VOX.mini });

// the camera's frame: position, and its forward, right and up directions in the world (the track runs along y)
function voxCamera(c) {
  const px = c.side,
    py = c.at + c.back,
    tx = c.side * c.aim,
    ty = c.at + c.look;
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
    to = { ...VCAM.to, hop: VOX.hop * Math.min(1, Math.abs(VCAM.to.at - c.at) / voxLen()) }, // flying: up over the top
    w = VOX.ease;
  // a critically damped spring on each number: it speeds up softly, never overshoots, and settles
  for (const key in to) {
    const vel = VCAM.vel[key] || 0;
    VCAM.vel[key] = vel + (w * w * (to[key] - c[key]) - 2 * w * vel) * dt;
    c[key] += VCAM.vel[key] * dt;
  }
  const [proj, fogAt] = voxPaint(cv, VSCENE, { ...c, up: c.up + c.hop });
  for (const el of cv.parentNode.querySelectorAll("[data-at]")) {
    const [ti, x, y, z] = el.dataset.at.split(",").map(Number),
      L = treeLayout(TREES[ti]),
      [u, v] = voxSpot(L, x, y),
      q = proj(VCAM.m, u, v, z),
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
  const fogD = c.fog || [VOX.fog[0], c.far],
    cam = voxCamera(c),
    len = voxLen(),
    g = cv.getContext("2d"),
    f = c.lens * w,
    cx = w / 2,
    cy = h * 0.4;
  // a point on tree m (across u, along v, height z) to the screen: [x, y, depth] (depth < 0.5: behind you)
  const proj = (m, u, v, z) => {
    const X = u - cam.px,
      Y = m * len + v - cam.py,
      Z = z - cam.pz,
      d = X * cam.F[0] + Y * cam.F[1] + Z * cam.F[2];
    return [cx + ((X * cam.Rt[0] + Y * cam.Rt[1]) * f) / d, cy - ((X * cam.Up[0] + Y * cam.Up[1] + Z * cam.Up[2]) * f) / d, d];
  };
  const fogAt = d => Math.max(0, Math.min(1, (d - fogD[0]) / (fogD[1] - fogD[0]))),
    paint = (col, sh) => `rgb(${col.map(x => (x * sh) | 0).join(",")})`;
  // a box: its top and the sides that face you, lit from the upper left, fading out with distance
  const box = (m, b, lift) => {
    const P = [];
    for (let i = 0; i < 8; i++) {
      const q = proj(m, i & 1 ? b.u1 : b.u0, i & 2 ? b.v1 : b.v0, (i & 4 ? b.z1 : b.z0) + lift);
      if (q[2] < 0.5) return;
      P.push(q);
    }
    const fog = fogAt((P[0][2] + P[7][2]) / 2);
    if (fog >= 1) return;
    g.globalAlpha = (1 - fog) * (b.a || 1);
    const side = (nx, ny, px, py) => nx * (px - cam.px) + ny * (py - cam.py) < 0,
      wx = u => u,
      wy = (u, v) => m * len + v,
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
      if (side(-1, 0, wx(b.u0), wy(b.u0, b.v0))) face([0, 2, 6, 4], 0.78);
      if (side(1, 0, wx(b.u1), wy(b.u1, b.v0))) face([1, 3, 7, 5], 0.52);
      if (side(0, -1, wx(b.u0), wy(b.u0, b.v0))) face([0, 1, 5, 4], 0.64);
      if (side(0, 1, wx(b.u0), wy(b.u0, b.v1))) face([2, 3, 7, 6], 0.6);
    }
    if (cam.pz > b.z1 + lift) face([4, 5, 7, 6], 1);
    g.globalAlpha = 1;
  };
  g.clearRect(0, 0, w, h); // see-through: the pane shows behind
  g.lineWidth = 0.6;
  g.lineJoin = "round";
  const dist = (m, u, v) => Math.hypot(u - cam.px, m * len + v - cam.py);
  // the wires lie flat: far first; then the tubes, far first, each from the bottom up
  for (const b of S.flat.map(b => [dist(b.m, (b.u0 + b.u1) / 2, (b.v0 + b.v1) / 2), b]).sort((a, b) => b[0] - a[0]))
    box(b[1].m, b[1], 0);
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
    box(wr.m, { u0: u - 0.55, u1: u + 0.55, v0: v - 0.55, v1: v + 0.55, z0: 0, z1: 0.7, c: wr.c }, 0);
    S.glows.push({ m: wr.m, u, v, z: 0.7, r: 2.2, a: 0.6, once: 1 });
  }
  for (const o of S.objs.map(o => [dist(o.m, o.u, o.v), o]).sort((a, b) => b[0] - a[0]))
    for (const b of o[1].boxes) box(o[1].m, b, o[1].bob ? 0.35 + 0.35 * Math.sin(VCLOCK.t * 3) : 0);
  // glow: soft warm light over what's lit, added on top
  g.globalCompositeOperation = "lighter";
  for (const gl of S.glows) {
    const q = proj(gl.m, gl.u, gl.v, gl.z);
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

// a tab's hold hook: LB / RB (or Q / E) still held, which way
function voxHold(way) {
  if (performance.now() / 1000 - VPICK.last > 0.15) VPICK.start = performance.now() / 1000;
  VPICK.way = way;
  VPICK.last = performance.now() / 1000;
}
// the quick picker: held a moment, the camera rises and the trees go by one every VOX.pick.step, their names in a
// strip along the bottom; letting go dives into the one you're on
function voxPickTick(dt) {
  const now = performance.now() / 1000,
    held = SK_ZOOM && now - VPICK.last < 0.15;
  if (!held) return VPICK.on && ((VPICK.on = false), renderSuit());
  if (!VPICK.on && now - VPICK.start < VOX.pick.hold) return;
  if (!VPICK.on) return ((VPICK.on = true), (VPICK.next = VOX.pick.step), renderSuit());
  if ((VPICK.next -= dt) > 0) return;
  VPICK.next = VOX.pick.step;
  flipTree(VPICK.way);
  renderSuit();
}

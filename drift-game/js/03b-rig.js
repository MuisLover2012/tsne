// ===== the posable body, and what it touches =====
// voxPerson (03-voxels) draws a straight body from a pose's name. This file gives it the rest of what a body does, as
// numbers, so anything can pose anyone (cutscene acting 18t-cutact, gameplay holds):
//   rig = { spine: [lean forward, lean to their left, twist to their left]  radians at the shoulders
//           hip:   [across, forward]   the pelvis shifted over the feet, plan voxels (weight on one leg)
//           shrug: [left, right]       each shoulder lifted, plan voxels
//           hands: [left, right]       each { shape, f: finger direction, n: palm direction, wrap: half-thickness held }
//           face:  { eyes: "shut", gaze: -1|1, brow: "up"|"angry"|"worried", mouth: "open"|"wide"|"smile"|"frown" }
//           legs:  [[knee, ankle], [knee, ankle]]   a limp or lifted body's legs, [across, forward, height] }
// and voxPerson's head = [yaw to their left, pitch down, roll to their left shoulder].
// Touch: a hand is put ON a surface, never near it. A touch names a point on the real voxel surface of a thing or a
// body (touchSurface marches to it), the palm goes there facing in, the arm bends to fit (touchArm), and what is
// carried is fitted to the hand that holds it (fitFrame), so it cannot float or slide. touchGap measures what is left:
// the gap between the hand and the surface and how deep the hand sits in it, in centimetres.

const CM = 225; // centimetres in a cell: a standing person is 0.8 cells, about 1.8 m
const smooth01 = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k],
  dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  mix3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
// v with its part along the unit vector u taken out, at length 1 (alt: used when nothing is left)
function square3(v, u, alt) {
  const w = sub3(v, mul3(u, dot3(v, u)));
  return Math.hypot(...w) > 1e-3 ? unit3(w) : square3(alt, u, [u[2], u[0], u[1]]);
}
// a body turned: pitched forward by a, rolled to its left by b, then yawed to its left by c (x across with their left
// at -x, y forward, z up), as nine numbers, row by row
function rigRot(a, b, c) {
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b),
    cc = Math.cos(c),
    sc = Math.sin(c),
    r0 = [cb, sb * sa, -sb * ca],
    r1 = [0, ca, sa];
  return [
    cc * r0[0] - sc * r1[0],
    cc * r0[1] - sc * r1[1],
    cc * r0[2] - sc * r1[2],
    sc * r0[0] + cc * r1[0],
    sc * r0[1] + cc * r1[1],
    sc * r0[2] + cc * r1[2],
    sb,
    -cb * sa,
    cb * ca,
  ];
}
const turn3 = (M, v) => [
    M[0] * v[0] + M[1] * v[1] + M[2] * v[2],
    M[3] * v[0] + M[4] * v[1] + M[5] * v[2],
    M[6] * v[0] + M[7] * v[1] + M[8] * v[2],
  ],
  turnMul = (A, B) =>
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(
      i => A[i - (i % 3)] * B[i % 3] + A[i - (i % 3) + 1] * B[(i % 3) + 3] + A[i - (i % 3) + 2] * B[(i % 3) + 6],
    );
// the body plan and the person grid, both ways (a plan point is [across, forward, height] on the 24 x 22 x 54 plan)
const planGrid = p => [PCX + (p[0] - 11.5) * PSX, PCY + (p[1] - 11) * PSY, p[2] * PS],
  gridPlan = g => [11.5 + (g[0] - PCX) / PSX, 11 + (g[1] - PCY) / PSY, g[2] / PS],
  planDir = d => unit3([d[0] * PSX, d[1] * PSY, d[2] * PS]); // a plan direction as a grid direction

// ---- the trunk and the head ----
// how a body bends, for a pose whose hips sit U plan voxels below standing: the pelvis shifts over the feet (the legs
// lean to follow), the spine bends and twists more the higher it goes (all of it at the shoulders), and the head turns
// on the neck, the neck taking a share. Returns where points go: body (a plan point of the straight body, to the bent
// one), grid and head (the same in grid voxels, for the trunk and for the head), and what rigWarp needs
function rigBend(head, R, U) {
  const sp = R.spine || [0, 0, 0],
    hp = R.hip || [0, 0],
    hs = [hp[0] * PSX, hp[1] * PSY, 0],
    C = planGrid([11.5, 11, 26 + U]),
    C2 = add3(C, hs),
    zh = C[2],
    zs = (40 + U) * PS,
    za = 4 * PS,
    N = [PCX, PCY - 1, Math.round((42 + U) * PS) + 1],
    NS = 48, // the spine's bend is worked out at this many heights
    MS = [],
    MH = [],
    still = !sp.some(v => Math.abs(v) > 1e-3) && !hp.some(v => Math.abs(v) > 1e-3) && !head.some(v => Math.abs(v) > 1e-3);
  for (let i = 0; i <= NS; i++) MS.push(rigRot((sp[0] * i) / NS, (sp[1] * i) / NS, (sp[2] * i) / NS));
  for (let i = 0; i <= 12; i++) MH.push(turnMul(MS[NS], rigRot((head[1] * i) / 12, (head[2] * i) / 12, (head[0] * i) / 12)));
  const sAt = z => Math.round(smooth01((z - zh) / (zs - zh)) * NS),
    wAt = z => Math.round(smooth01((z - (N[2] - 3)) / 3) * 12),
    grid = p => {
      if (p[2] < zh) {
        const w = clamp((p[2] - za) / (zh - za), 0, 1);
        return [p[0] + hs[0] * w, p[1] + hs[1] * w, p[2]];
      }
      return add3(C2, turn3(MS[sAt(p[2])], sub3(p, C)));
    },
    Nw = grid(N);
  return {
    body: p => gridPlan(grid(planGrid(p))),
    grid,
    head: p => add3(Nw, turn3(MH[wAt(p[2])], sub3(p, N))),
    still,
    k: { hs, C, C2, zh, za, N, Nw, MS, MH, sAt, wAt },
  };
}
// bend a body's voxels (rigBend B): g holds the legs and trunk, H the head, neck and what is worn on them, both drawn
// straight. Every cell of the bent body looks back to where it came from, so no holes open. The result goes into g
function rigWarp(g, H, B) {
  if (B.still) {
    for (let i = 0; i < g.length; i++) if (H[i] !== 255) g[i] = H[i];
    return B;
  }
  const { hs, C, C2, zh, za, N, Nw, MS, MH, sAt, wAt } = B.k,
    S = g.slice(),
    WX = VX + 2 * GPX,
    WY = VY + 2 * GPY,
    VXY = WX * WY,
    o0 = GPY * WX + GPX, // where the plain grid's corner is in the wide one
    z0 = Math.floor(za),
    zN = Nw[2] - 10,
    [hx0, hx1, hy0, hy1, hz0, hz1] = voxBounds(H, WX, WY, VZ, 0),
    hr =
      Math.hypot(
        Math.max(N[0] + GPX - hx0, hx1 + 1 - N[0] - GPX),
        Math.max(N[1] + GPY - hy0, hy1 + 1 - N[1] - GPY),
        Math.max(N[2] - hz0, hz1 + 1 - N[2]),
      ) + 1; // nothing of the head is further than this from the neck
  // only the box the bent body can reach is worked out (the rest of the grid above the knees is cleared): the straight
  // body's box turned back through every bend of the spine, shifted as far as the legs lean, and the head's ball
  const [bx0, bx1, by0, by1, bz0, bz1] = voxBounds(S, WX, WY, VZ, 0),
    lo = [Nw[0] - hr, Nw[1] - hr],
    hi = [Nw[0] + hr, Nw[1] + hr];
  for (const M of MS)
    for (let k = 0; k < 8; k++) {
      const sx = (k & 1 ? bx1 + 1 : bx0) - GPX - C[0],
        sy = (k & 2 ? by1 + 1 : by0) - GPY - C[1],
        sz = (k & 4 ? bz1 + 1 : bz0) - C[2];
      for (let a = 0; a < 2; a++) {
        const e = C2[a] + M[a * 3] * sx + M[a * 3 + 1] * sy + M[a * 3 + 2] * sz;
        lo[a] = Math.min(lo[a], e);
        hi[a] = Math.max(hi[a], e);
      }
    }
  lo[0] = Math.min(lo[0], bx0 - GPX - Math.abs(hs[0]));
  hi[0] = Math.max(hi[0], bx1 + 1 - GPX + Math.abs(hs[0]));
  lo[1] = Math.min(lo[1], by0 - GPY - Math.abs(hs[1]));
  hi[1] = Math.max(hi[1], by1 + 1 - GPY + Math.abs(hs[1]));
  const x0 = Math.max(-GPX, Math.floor(lo[0]) - 2),
    x1 = Math.min(VX + GPX, Math.ceil(hi[0]) + 2),
    y0 = Math.max(-GPY, Math.floor(lo[1]) - 2),
    y1 = Math.min(VY + GPY, Math.ceil(hi[1]) + 2);
  g.fill(255, z0 * VXY);
  for (let z = z0; z < VZ; z++) {
    const dz = z + 0.5,
      ez = dz - C2[2],
      M0 = MS[sAt(dz)],
      w = clamp((dz - za) / (zh - za), 0, 1);
    for (let y = y0; y < y1; y++) {
      const ey = y + 0.5 - C2[1];
      for (let x = x0; x < x1; x++) {
        const ex = x + 0.5 - C2[0];
        // the trunk: back through the bend at this height, then again at the height that gave
        let sz = C[2] + M0[2] * ex + M0[5] * ey + M0[8] * ez;
        const M = MS[sAt(sz)];
        sz = C[2] + M[2] * ex + M[5] * ey + M[8] * ez;
        let c = 255;
        if (sz >= zh) {
          const sx = Math.floor(C[0] + M[0] * ex + M[3] * ey + M[6] * ez),
            sy = Math.floor(C[1] + M[1] * ex + M[4] * ey + M[7] * ez);
          if (sx >= -GPX && sy >= -GPY && sx < VX + GPX && sy < VY + GPY && sz < VZ)
            c = S[Math.floor(sz) * VXY + sy * WX + sx + o0];
        } else if (dz < zh) {
          // below the hip line the legs lean after the pelvis
          const sx = Math.floor(x + 0.5 - hs[0] * w),
            sy = Math.floor(y + 0.5 - hs[1] * w);
          if (sx >= -GPX && sy >= -GPY && sx < VX + GPX && sy < VY + GPY) c = S[z * VXY + sy * WX + sx + o0];
        }
        if (z > zN) {
          const ax = x + 0.5 - Nw[0],
            ay = y + 0.5 - Nw[1],
            az = dz - Nw[2];
          if (ax * ax + ay * ay + az * az < hr * hr) {
            const A = MH[wAt(N[2] + az)],
              Q = MH[wAt(N[2] + A[2] * ax + A[5] * ay + A[8] * az)],
              sx = Math.floor(N[0] + Q[0] * ax + Q[3] * ay + Q[6] * az),
              sy = Math.floor(N[1] + Q[1] * ax + Q[4] * ay + Q[7] * az),
              sh = Math.floor(N[2] + Q[2] * ax + Q[5] * ay + Q[8] * az);
            if (sx >= -GPX && sy >= -GPY && sh >= 0 && sx < VX + GPX && sy < VY + GPY && sh < VZ) {
              const ch = H[sh * VXY + sy * WX + sx + o0];
              if (ch !== 255) c = ch;
            }
          }
        }
        g[z * VXY + y * WX + x + o0] = c;
      }
    }
  }
  return B;
}

// ---- hands ----
// A hand is boxes in its own frame, in grid voxels (2.6 cm): along the fingers from the wrist, out of the palm, and
// toward the thumb: [f0, f1, n0, n1, s0, s1]. The palm's face is at n = HAND.n and its middle at f = HAND.f: that
// point is what touches. r is the half-thickness of what is held, in grid voxels
const HAND = { f: 1.3, n: 0.8, half: 1.8 };
const HAND_PALM = [-0.6, 3.2, -0.8, 0.8, -1.8, 1.8],
  HAND_THUMB = [0.2, 2.6, -0.7, 0.5, 1.8, 2.9];
const HAND_SHAPES = {
  // loose: the fingers a little curled
  relaxed: () => [HAND_PALM, [3.2, 5, -0.6, 1.2, -1.8, 1.8], [4.2, 5.4, 0.4, 2, -1.8, 1.8], HAND_THUMB],
  // open and flat: a palm on a surface, a push, an offered hand
  flat: () => [HAND_PALM, [3.2, 6.2, -0.7, 0.6, -1.8, 1.8], HAND_THUMB],
  // flat with the fingertips turned up: under something carried
  cup: () => [HAND_PALM, [3.2, 5.4, -0.7, 0.6, -1.8, 1.8], [4.6, 5.8, 0.6, 2.2, -1.8, 1.8], HAND_THUMB],
  fist: () => [
    [-0.6, 3.4, -0.8, 0.8, -1.8, 1.8],
    [1.4, 4, 0.8, 2.4, -1.8, 1.8],
    [0.8, 3, 0, 2, 1.8, 2.8],
  ],
  // a fist with the first finger out
  point: () => [
    [-0.6, 3.4, -0.8, 0.8, -1.8, 1.8],
    [1.4, 4, 0.8, 2.4, -1.8, 0.6],
    [3.4, 6.8, -0.7, 0.5, 0.6, 1.8],
    [0.8, 3, 0, 2, 1.8, 2.8],
  ],
  // closed round something r thick each way (a wrist, an ankle, a handle, a glass, the edge of a box): the palm on
  // it, the fingers down the far side and (when it is thin enough) hooked under, the thumb down the near side
  grip: r => {
    const a = HAND.f + r,
      b = HAND.f - r,
      n = HAND.n,
      hook = r <= 2.6;
    return [
      [Math.min(-0.6, b - 1.2), Math.max(3.2, a + 1.3), -0.8, n, -1.8, 1.8],
      [a, a + 1.3, n, hook ? n + 2 * r + 1.2 : n + 1.7 * r, -1.8, 1.8],
      ...(hook ? [[HAND.f - 0.3 * r, a + 1.3, n + 2 * r, n + 2 * r + 1.2, -1.8, 1.8]] : []),
      [b - 1.2, b, n, n + 1.3 * r, 0.2, 1.8],
    ];
  },
};
// the hands of the gameplay hold poses (carry, drag, choke, human shield: 13b, 13l, 15f, 15g): closed round what they
// hold, by the legs' or the held arm pose's name, [left, right]. on: the middle of the palm sits where the pose puts
// the hand (so the fit worked out for each hold stays as it was measured)
const HOLD_GRIP = r => ({ shape: "grip", wrap: r, on: true }),
  HOLD_HANDS = {
    drag: [HOLD_GRIP(2), HOLD_GRIP(2)], // an ankle in each hand
    carry: [null, HOLD_GRIP(2.5)], // the arm hooked over the back of the knees
    choke: [HOLD_GRIP(1.6), HOLD_GRIP(1.6)],
    shield: [HOLD_GRIP(2.4), { shape: "fist", on: true }], // hooked over the shoulder; the gun hand
    clutch: [HOLD_GRIP(1.8), HOLD_GRIP(1.8)], // pulling at the arm that holds them
    clutch2: [HOLD_GRIP(1.8), HOLD_GRIP(1.8)],
  };
// one hand (i: 0 their left, 1 their right) on the wrist ha of a forearm from el, plan points; col its colour. The
// rig's hand says its shape and which way it faces; left alone it hangs loose with the palm toward the body
function rigHand(q, i, el, ha, col) {
  const hs = (q.rig.hands && q.rig.hands[i]) || {},
    side = i ? 1 : -1,
    W0 = planGrid(ha),
    fore = unit3(sub3(W0, planGrid(el))),
    f = hs.f ? planDir(hs.f) : fore,
    W = hs.on ? sub3(W0, mul3(f, HAND.f)) : W0,
    n = square3(hs.n ? planDir(hs.n) : [-side, 0, 0], f, [0, -1, 0]),
    s = side > 0 ? cross3(f, n) : cross3(n, f),
    boxes = (HAND_SHAPES[hs.shape] || HAND_SHAPES.relaxed)(hs.wrap ?? 1.5),
    cells = [],
    R = 8 + (hs.shape === "grip" ? (hs.wrap ?? 1.5) * 2 : 0);
  for (let z = Math.max(0, Math.floor(W[2] - R)); z <= Math.min(VZ - 1, W[2] + R); z++)
    for (let y = Math.max(-GPY, Math.floor(W[1] - R)); y <= Math.min(VY + GPY - 1, W[1] + R); y++)
      for (let x = Math.max(-GPX, Math.floor(W[0] - R)); x <= Math.min(VX + GPX - 1, W[0] + R); x++) {
        const v = [x + 0.5 - W[0], y + 0.5 - W[1], z + 0.5 - W[2]],
          uf = dot3(v, f),
          un = dot3(v, n),
          us = dot3(v, s);
        for (const b of boxes)
          if (uf >= b[0] && uf <= b[1] && un >= b[2] && un <= b[3] && us >= b[4] && us <= b[5]) {
            q.g[vi(x, y, z)] = col;
            cells.push([x, y, z]);
            break;
          }
      }
  (q.limbs.hands = q.limbs.hands || [])[i] = { cells, f, n, palm: add3(W, add3(mul3(f, HAND.f), mul3(n, HAND.n))) }; // in grid voxels
}

// ---- frames: where a drawn model's voxels are in the world ----
// the frame of a model drawn as b ({ m, x, y, fa, oz, lean }): its grid's corner and three axes (one grid voxel long
// each) in the world, and K, how many of the drawn model's lattice steps a grid voxel is
function rigFrame(b) {
  const m = b.m,
    G = m.raw || m.grid || m,
    K = m.X / G.X,
    { ax, ay, az, o } = voxAxes(m, b.x, b.y, b.fa, b.oz, b.lean),
    px = G.px || 0, // a posed body's wider grid: places are still counted as in the plain one
    py = G.py || 0,
    A = mul3(ax, K),
    B = mul3(ay, K);
  return { o: add3(o, add3(mul3(A, px), mul3(B, py))), ax: A, ay: B, az: mul3(az, K), G, s: m.s * K, b, px, py };
}
// is the frame's grid solid at the cell (x, y, z)
function frameCell(F, x, y, z) {
  const G = F.G;
  x += F.px;
  y += F.py;
  return x >= 0 && y >= 0 && z >= 0 && x < G.X && y < G.Y && z < G.Z && G.g[(z * G.Y + y) * G.X + x] !== 255;
}
// a grid point of a frame in the world, and a world point in a frame's grid
const frameWorld = (F, p) => [0, 1, 2].map(i => F.o[i] + F.ax[i] * p[0] + F.ay[i] * p[1] + F.az[i] * p[2]),
  frameGrid = (F, w) => {
    const d = sub3(w, F.o),
      k = 1 / (F.s * F.s);
    return [dot3(d, F.ax) * k, dot3(d, F.ay) * k, dot3(d, F.az) * k];
  },
  frameDir = (F, d) => unit3([0, 1, 2].map(i => F.ax[i] * d[0] + F.ay[i] * d[1] + F.az[i] * d[2])), // a grid direction in the world
  frameDirBack = (F, d) => unit3([dot3(d, F.ax), dot3(d, F.ay), dot3(d, F.az)]);
// is the world point w inside the solid of the model drawn as frame F
function frameSolid(F, w) {
  const p = frameGrid(F, w);
  return frameCell(F, Math.floor(p[0]), Math.floor(p[1]), Math.floor(p[2]));
}
// how a model must be drawn ({ x, y, fa, oz, lean }) so its grid points pA and pB sit on the world points wA and wB as
// well as they can (pA exactly, pB along the line), with its grid direction `front` turned as near to the world
// direction `up` as that leaves free: a carried body between two pairs of hands, a thing in a hand
function fitFrame(m, pA, pB, wA, wB, front, up) {
  const u = unit3(sub3(pB, pA)),
    v = unit3(sub3(wB, wA)),
    f = square3(front, u, [0, 0, 1]),
    g = square3(up, v, [1, 0, 0]),
    Bm = [u, f, cross3(u, f)],
    Wm = [v, g, cross3(v, g)],
    R = e => add3(add3(mul3(Wm[0], dot3(Bm[0], e)), mul3(Wm[1], dot3(Bm[1], e))), mul3(Wm[2], dot3(Bm[2], e))), // a grid direction, turned
    c3 = R([0, 0, 1]),
    th = Math.acos(clamp(c3[2], -1, 1)),
    hl = Math.hypot(c3[0], c3[1]),
    lean = hl > 1e-5 ? [(c3[0] / hl) * th, (c3[1] / hl) * th] : [0, 0];
  // the yaw left once the tilt is taken back out: where the grid's forward (y) points
  let fw = R([0, 1, 0]);
  if (th > 1e-5) {
    const k = [-lean[1] / th, lean[0] / th, 0],
      c = Math.cos(-th),
      sn = Math.sin(-th),
      kv = dot3(k, fw) * (1 - c);
    fw = add3(add3(mul3(fw, c), mul3(cross3(k, fw), sn)), mul3(k, kv));
  }
  const fa = Math.atan2(fw[1], fw[0]),
    b = { m, x: 0, y: 0, fa, oz: 0, lean },
    w0 = frameWorld(rigFrame(b), pA);
  return { m, x: wA[0] - w0[0], y: wA[1] - w0[1], fa, oz: wA[2] - w0[2], lean };
}

// ---- touching ----
// the point on the real surface of the model drawn as frame F that is reached going from the world point `from`
// along the unit direction dir: the last free spot before its solid, or null if there is none within far cells
function touchSurface(F, from, dir, far = 0.5) {
  const st = F.s * 0.25;
  if (frameSolid(F, from)) return null; // already inside: start further out
  for (let d = st; d <= far; d += st) if (frameSolid(F, add3(from, mul3(dir, d)))) return add3(from, mul3(dir, d - st));
  return null;
}
// where a point of the body plan ([across, forward, height] from between the feet, heights as on a standing body) is
// in the world for a body drawn as b whose hips sit U below standing
const bodyPoint = (b, U, p) => frameWorld(rigFrame(b), planGrid([11.5 + p[0], 11 + p[1], p[2] + U]));
// the arm for a touch. b: how the body is drawn (any model of the person will do for b.m: only its place is read), U
// how far its hips sit below standing and BW its build's width (a model's limbs.U and limbs.BW), rig and head what it
// will be built with. The palm of hand i (0 left, 1 right) goes on the world point at, facing the world direction n
// (into the surface), the fingers toward f; out: the elbow's side, a world direction (else out and down). Returns the
// elbow and wrist as ARM_POSES rows ([across, forward, height] from the body's middle), the rig's hand, and short:
// how far the palm stays from the point because the arm is too short, in cells, with away, the way it would have to go
function touchArm(b, U, BW, i, at, n, f, hand, out, rig, head) {
  const F = rigFrame(b),
    side = i ? 1 : -1,
    ng = frameDirBack(F, n),
    fg = square3(frameDirBack(F, f), ng, [0, 1, 0]),
    palm = frameGrid(F, at),
    wr0 = gridPlan(sub3(sub3(palm, mul3(fg, HAND.f)), mul3(ng, HAND.n))),
    sh = rigBend(head || [0, 0, 0], rig || {}, U).body([11.5 + side * 5.5 * BW, 11, 40 + U + ((rig && rig.shrug) || [0, 0])[i]]),
    d = sub3(wr0, sh),
    reach = Math.hypot(...d),
    full = ARM_LEN[0] + ARM_LEN[1] - 0.01,
    over = Math.max(0, reach - full),
    wr = over ? add3(sh, mul3(d, full / reach)) : wr0, // an arm doesn't stretch: out of reach, the hand stops short
    og = out ? frameDirBack(F, out) : unit3([side * 0.8, -0.25, -0.55]),
    el = add3(mix3(sh, wr, 0.5), mul3([og[0] / PSX, og[1] / PSY, og[2] / PS], 6)),
    row = p => [(p[0] - 11.5) / BW, p[1] - 11 - (p[1] - 11 > 2 ? (BW - 1) * 4 : 0), p[2] - U];
  return {
    el: row(el),
    ha: row(wr),
    hand: { ...hand, f: [fg[0] / PSX, fg[1] / PSY, fg[2] / PS], n: [ng[0] / PSX, ng[1] / PSY, ng[2] / PS] },
    short: over * PSX * F.s,
    over, // the same in plan voxels
    away: mul3(d, 1 / (reach || 1)), // from the shoulder to the wrist, in the plan
    wr: [wr[0] - 11.5, wr[1] - 11, wr[2] - U],
  };
}
// where hand i of the body drawn as b touches, in the world: its palm point, the way the palm faces and the fingers point
function handFrame(b, i) {
  const h = b.m.limbs && b.m.limbs.hands && b.m.limbs.hands[i];
  if (!h) return null;
  const F = rigFrame(b);
  return { at: frameWorld(F, h.palm), n: frameDir(F, h.n), f: frameDir(F, h.f) };
}
// how well hand i of the body drawn as b sits on the model drawn as t: gap, the space left between the hand and the
// surface (centimetres), deep, how far the hand's deepest voxel is inside it (centimetres), and inside, the share of
// the hand's voxels that are inside it. A good touch: gap under 3 (one voxel), deep under 3, inside under a tenth
function touchGap(b, i, t) {
  const h = b.m.limbs && b.m.limbs.hands && b.m.limbs.hands[i];
  if (!h) return null;
  const F = rigFrame(b),
    T = rigFrame(t),
    pts = h.cells.map(c => frameWorld(F, [c[0] + 0.5, c[1] + 0.5, c[2] + 0.5])),
    solid = (x, y, z) => frameCell(T, x, y, z);
  let gap = 9,
    deep = 0,
    inside = 0;
  for (const w of pts) {
    const p = frameGrid(T, w),
      x = Math.floor(p[0]),
      y = Math.floor(p[1]),
      z = Math.floor(p[2]),
      R = Math.ceil(0.06 / T.s) + 1; // look this many of its voxels round the point (6 cm and one more)
    if (solid(x, y, z)) {
      inside++;
      // how deep: the way out is the nearest free cell
      let outD = R;
      for (let dz = -R; dz <= R; dz++)
        for (let dy = -R; dy <= R; dy++)
          for (let dx = -R; dx <= R; dx++) if (!solid(x + dx, y + dy, z + dz)) outD = Math.min(outD, Math.hypot(dx, dy, dz));
      deep = Math.max(deep, outD * T.s);
      gap = 0;
      continue;
    }
    for (let dz = -R; dz <= R; dz++)
      for (let dy = -R; dy <= R; dy++)
        for (let dx = -R; dx <= R; dx++)
          if (solid(x + dx, y + dy, z + dz))
            gap = Math.min(gap, Math.hypot(x + dx + 0.5 - p[0], y + dy + 0.5 - p[1], z + dz + 0.5 - p[2]) * T.s);
  }
  // between voxel middles there is half a voxel of each side's own stuff
  gap = Math.max(0, gap - T.s / 2 - F.s / 2);
  return {
    gap: +(gap * CM).toFixed(1),
    deep: +(Math.max(0, deep - T.s / 2) * CM).toFixed(1),
    inside: +(inside / (pts.length || 1)).toFixed(2),
  };
}

// ---- clipping: one model inside another (the standard: drift-game/ANIMATION.md) ----
// how far the model drawn as b cuts into each model drawn as ts[k]: for each, n, how many of b's voxels are inside its
// solid, and deep, how deep it goes in centimetres (the shortest move along the world's six axes that takes it out, in 1 cm steps,
// up to 20), and cell, b's grid cell that is deepest. skip(k): a Set of b's grid cells ("x,y,z") not to count against ts[k] (a hand that holds it: touchGap
// measures those). Lying on, sitting on or leaning against something is a few centimetres deep at most
function clipDepths(b, ts, skip) {
  const F = rigFrame(b),
    G = F.G,
    out = ts.map(() => ({ n: 0, deep: 0 })),
    Ts = ts.map(t => {
      const T = rigFrame(t),
        c = [0, 1].flatMap(i =>
          [0, 1].flatMap(j => [0, 1].map(k => frameWorld(T, [i * T.G.X - T.px, j * T.G.Y - T.py, k * T.G.Z]))),
        ),
        lo = [0, 1, 2].map(a => Math.min(...c.map(p => p[a]))),
        hi = [0, 1, 2].map(a => Math.max(...c.map(p => p[a])));
      return { T, lo, hi };
    }),
    step = 1 / CM,
    axes = [
      [1, 0, 0],
      [-1, 0, 0],
      [0, 1, 0],
      [0, -1, 0],
      [0, 0, 1],
      [0, 0, -1],
    ];
  for (let z = 0; z < G.Z; z++)
    for (let y = 0; y < G.Y; y++)
      for (let x = 0; x < G.X; x++) {
        if (G.g[(z * G.Y + y) * G.X + x] === 255) continue;
        const c = [x - F.px, y - F.py, z],
          w = frameWorld(F, [c[0] + 0.5, c[1] + 0.5, c[2] + 0.5]);
        Ts.forEach(({ T, lo, hi }, k) => {
          if (w[0] < lo[0] || w[1] < lo[1] || w[2] < lo[2] || w[0] > hi[0] || w[1] > hi[1] || w[2] > hi[2]) return;
          if (!frameSolid(T, w) || (skip && skip(k) && skip(k).has(c.join()))) return;
          const o = out[k];
          o.n++;
          let d = 20;
          for (const a of axes)
            for (let s = 1; s < d; s++)
              if (!frameSolid(T, add3(w, mul3(a, s * step)))) {
                // what of the body lies the other way has to clear the thing too: a leg right through a thin seat is as deep
                // as it sticks out below, not as the seat is thick
                let e = 0;
                while (s + e < d && frameSolid(F, add3(w, mul3(a, -(e + 1) * step)))) e++;
                d = Math.min(d, s + e);
                break;
              }
          if (d > o.deep) ((o.deep = d), (o.cell = c));
        });
      }
  return out;
}
// which part of a person's model m a grid cell is in: "hand", "arm", "leg", "head" or "body" (by its plan voxels: the
// nearest limb within 3, else above the neck)
function bodyPart(m, cell) {
  const L = m.limbs;
  if (!L || !cell) return "body";
  const p = gridPlan([cell[0] + 0.5, cell[1] + 0.5, cell[2] + 0.5]),
    seg = (a, b) => {
      const ab = sub3(b, a),
        k = clamp(dot3(sub3(p, a), ab) / (dot3(ab, ab) || 1), 0, 1);
      return Math.hypot(...sub3(p, add3(a, mul3(ab, k))));
    },
    near = (list, d) => list.some(j => j.slice(1).some((q, i) => seg(j[i], q) < d));
  if (L.arms.some(j => Math.hypot(...sub3(p, j[j.length - 1])) < 3)) return "hand";
  if (near(L.arms, 3)) return "arm";
  if (near(L.legs, 3)) return "leg";
  return p[2] - (L.U || 0) > 43 ? "head" : "body";
}

// ===== the walk and run frames, body poses, a person's models, and drawing voxel models (drawVox) =====
// how far each leg reaches in each pose of the walk and run cycles (+ left foot forward)
const POSE_STRIDE = {
  a: 1,
  b: -1,
  qa: 0.5,
  qb: -0.5,
  aimA: 1,
  aimB: -1,
  aimQa: 0.5,
  aimQb: -0.5,
  ra: 1.7,
  rb: -1.7,
  rqa: 0.85,
  rqb: -0.85,
  crouchRA: 1.5,
  crouchRB: -1.5,
  crouchRQa: 0.75,
  crouchRQb: -0.75,
  crouchA: 1,
  crouchB: -1,
  crouchQa: 0.5,
  crouchQb: -0.5,
  crouchAimA: 1,
  crouchAimB: -1,
  crouchAimQa: 0.5,
  crouchAimQb: -0.5,
};
// side-steps while aiming: [how far each foot sits out from the hip, which foot is lifted (1 their left, at +x; -1 their right)]
const POSE_SIDE = { aimSw: [1.7, 0], aimSn: [-0.6, 0], aimSl: [0.6, 1], aimSr: [0.6, -1] };
// the cycles, eight frames each: stride, half, passing, half, the other stride, and back
const WALK8 = ["a", "qa", "idle", "qb", "b", "qb", "idle", "qa"],
  AIM8 = ["aimA", "aimQa", "aim", "aimQb", "aimB", "aimQb", "aim", "aimQa"],
  RUN8 = ["ra", "rqa", "rp", "rqb", "rb", "rqb", "rp", "rqa"],
  CROUCH8 = ["crouchA", "crouchQa", "crouchP", "crouchQb", "crouchB", "crouchQb", "crouchP", "crouchQa"],
  CROUCHAIM8 = CROUCH8.map(n => n.replace("crouch", "crouchAim")),
  CRUN8 = ["crouchRA", "crouchRQa", "crouchRP", "crouchRQb", "crouchRB", "crouchRQb", "crouchRP", "crouchRQa"], // the crouch run (15f)
  SIDE8 = ["aimSn", "aimSl", "aimSw", "aimSr", "aimSn", "aimSl", "aimSw", "aimSr"]; // stepping to their left; backwards to go right
// the body for this moment: crouched, sliding, in the air, or a frame of the walk, run, crouch run or side-step cycle
// (mode "run"/"jump"/"slide"/"crun", "hang" from a wall (your own body only), "wallrun" (the run cycle, set on the wall by playerBody), "left"/"right" for a side-step while aiming, "back" to walk backwards); hold: a held
// arm pose over the legs ("carry")
function bodyPose(v, ph, moving, aim, crouch, mode, hold) {
  const [n, oz] = poseName(ph, moving, aim, crouch, mode);
  return { m: poseModel(v, hold ? n + "+" + hold : n), oz };
}
// a set's model for a pose, built the first time it's needed (your own crouch run and carrying frames)
const poseModel = (v, n) => v[n] || (v[n] = voxPerson(v.look, n));
// the name of the pose for this moment (bodyPose) and how high the step lifts the body
function poseName(ph, moving, aim, crouch, mode) {
  if (mode === "slide") return ["slide", 0];
  if (mode === "jump") return ["jump", 0];
  if (mode === "hang") return [mode, 0]; // holding on to a wall (15e)
  const c = ((ph % 2) + 2) % 2,
    f = Math.floor(c * 4) & 7;
  if (mode === "wallrun") return [RUN8[f], 0.03 * Math.sin((c - 0.25) * Math.PI) ** 2]; // the run, on a wall (15e)
  if (mode === "crun") return [CRUN8[f], 0.014 * Math.sin(c * Math.PI * 2) ** 2]; // low and quick, bobbing on each push
  // moving while crouched (or halfway down): the crouch walk, with a small dip on each step
  if (crouch > 0.25 && moving) return [(aim ? CROUCHAIM8 : CROUCH8)[f], 0.008 * Math.sin(c * Math.PI * 2) ** 2];
  if (crouch > 0.75) return [aim ? "crouchAim" : "crouch", 0];
  if (crouch > 0.25) return [aim ? "halfAim" : "half", 0];
  if (!moving) return [aim ? "aim" : "idle", 0];
  if (mode === "left" || mode === "right") {
    const k = mode === "left" ? f : 7 - f; // a side-step: the cycle runs backwards the other way
    return [SIDE8[k], 0.006 * Math.sin(c * Math.PI * 2) ** 2];
  }
  if (mode === "back") return [(aim ? AIM8 : WALK8)[7 - f], 0.01 * Math.sin((c - 0.25) * Math.PI) ** 2]; // the cycle run backwards
  const run = mode === "run" && !aim,
    bob = (run ? 0.03 : 0.01) * Math.sin((c - 0.25) * Math.PI) ** 2;
  return [(aim ? AIM8 : run ? RUN8 : WALK8)[f], bob];
}
// the poses of a person's set: standing, walking, aiming, running, jumping, crouching and side-stepping frames
const PERSON_POSES = [
  ...["idle", "a", "b", "aim", "aimA", "aimB", "qa", "qb", "aimQa", "aimQb", "ra", "rb", "rqa", "rqb", "rp", "jump", "slide"],
  ...["crouch", "crouchAim", "half", "halfAim", ...new Set([...CROUCH8, ...CROUCHAIM8, ...SIDE8])],
];
// a person's models by pose name; lazy: each pose is built the first time it's asked for (the life's people, who only ever
// stand, walk and gesture, would otherwise build and mesh some 35 bodies each as a level is made)
function personSet(o, lazy) {
  const set = { look: o }; // look: to build any other pose later (poseModel)
  for (const n of PERSON_POSES)
    if (!lazy) set[n] = voxPerson(o, n);
    else
      Object.defineProperty(set, n, {
        get() {
          const m = voxPerson(o, n);
          Object.defineProperty(set, n, { value: m, enumerable: true, writable: true });
          return m;
        },
        enumerable: true,
        configurable: true,
      });
  return set;
}
const LN2 = (2 * (VX + 2 * WIDE[0]) + 1) * (2 * (VY + 2 * WIDE[2]) + 1) * (2 * VZ + 1), // lattice points of the finest person model, a posed one in its wider grid
  LSX = new Float32Array(LN2),
  LSY = new Float32Array(LN2),
  LIZ = new Float32Array(LN2),
  LWX = new Float32Array(LN2),
  LWY = new Float32Array(LN2),
  LWZ = new Float32Array(LN2);
// where a point of a person's body plan ([across, forward, height] from the middle of the feet, as ARM_POSES counts,
// heights as on a standing body) is in the world, for a body drawn as b ({ m, x, y, fa, oz, lean }): how one body
// finds another's shoulder or hands to hold on to
function planPoint(b, p) {
  const { ax, ay, az, o } = voxAxes(b.m, b.x, b.y, b.fa, b.oz, b.lean),
    R = b.m.raw || {},
    px = R.px || 0, // a posed body's grid is wider (WIDE)
    py = R.py || 0,
    K = b.m.X / (VX + 2 * px),
    g = [(PCX + px + p[0] * PSX) * K, (PCY + py + p[1] * PSY) * K, (p[2] + ((b.m.limbs || {}).U || 0)) * PS * K];
  return [0, 1, 2].map(i => o[i] + ax[i] * g[0] + ay[i] * g[1] + az[i] * g[2]);
}
// the height of a model's lowest point when drawn standing at height 0 with facing fa and tilt (to rest a body on the deck)
function voxLowest(m, fa, tilt) {
  const { ax, az, ay, o } = voxAxes(m, 0, 0, fa, 0, tilt),
    LX1 = m.X + 1,
    LY1 = m.Y + 1;
  let lo = 1e9;
  for (const i of m.used || usedOf(m)) {
    const rr = (i / LX1) | 0;
    lo = Math.min(lo, o[2] + ax[2] * (i % LX1) + ay[2] * (rr % LY1) + az[2] * ((rr / LY1) | 0));
  }
  return lo;
}
// where a model's voxel grid sits in the world: its three axes (one voxel long each) and its corner, for a model
// standing at (cx,cy) facing fa, raised oz and tipped over by tilt (radians, in the direction it points)
function voxAxes(m, cx, cy, fa, oz, tilt) {
  const X = m.X,
    Y = m.Y,
    VSc = m.s,
    R0 = -Math.sin(fa) * VSc,
    R1 = Math.cos(fa) * VSc;
  let ax = [R0, R1, 0],
    ay = [R1, -R0, 0],
    az = [0, 0, VSc];
  const th = tilt ? Math.hypot(tilt[0], tilt[1]) : 0;
  if (th > 1e-4) {
    const kx = -tilt[1] / th,
      ky = tilt[0] / th,
      c = Math.cos(th),
      sn = Math.sin(th); // Rodrigues about the horizontal axis k
    const rot = v => {
      const kv = (kx * v[0] + ky * v[1]) * (1 - c);
      return [v[0] * c + ky * v[2] * sn + kx * kv, v[1] * c - kx * v[2] * sn + ky * kv, v[2] * c + (kx * v[1] - ky * v[0]) * sn];
    };
    ax = rot(ax);
    ay = rot(ay);
    az = rot(az);
  }
  const o = [
    cx - (ax[0] * X) / 2 - (ay[0] * Y) / 2,
    cy - (ax[1] * X) / 2 - (ay[1] * Y) / 2,
    (oz || 0) - (ax[2] * X) / 2 - (ay[2] * Y) / 2,
  ];
  // a leaning body pivots between its feet, which would push the leading foot under the deck: lift it so its
  // lowest point stays on the ground (not for a body going down, which tips much further)
  if (th > 1e-4 && th < LEAN_MAX) {
    const L = m.low || lowOf(m);
    let dip = 0;
    for (let q = 0; q < L.length; q += 3)
      dip = Math.min(dip, o[2] + ax[2] * L[q] + ay[2] * L[q + 1] + az[2] * L[q + 2] - (oz || 0));
    o[2] -= dip;
  }
  return { ax, ay, az, o };
}
const LEAN_MAX = 0.8; // radians: past this a body is falling or lying, not leaning
// the lattice points in the lowest fifth of a model (its feet, or all of a body lying low), as x, y, z triples
function lowOf(m) {
  const LX1 = m.X + 1,
    LY1 = m.Y + 1,
    out = [];
  for (const i of m.used || usedOf(m)) {
    const rr = (i / LX1) | 0,
      z = (rr / LY1) | 0;
    if (z <= m.Z * 0.2) out.push(i % LX1, rr % LY1, z);
  }
  return (m.low = Int16Array.from(out));
}
// draw a voxel model standing (or lying, if dead) at (cx,cy), facing angle fa, depth-tested against walls
function usedOf(m) {
  const f = m.faces,
    seen = new Uint8Array((m.X + 1) * (m.Y + 1) * (m.Z + 1)), // (a mark per lattice point: a Set is many times slower)
    out = new Uint32Array(f.length);
  let n = 0;
  for (let k = 0; k < f.length; k += 6)
    for (let j = 0; j < 4; j++) {
      const i = f[k + j];
      if (!seen[i]) ((seen[i] = 1), (out[n++] = i));
    }
  // each used point's place in the lattice (x, y, z), worked out once so drawVox need not divide for every point every frame
  const LX1 = m.X + 1,
    LY1 = m.Y + 1,
    at = new Uint16Array(n * 3);
  for (let q = 0; q < n; q++) {
    const i = out[q],
      rr = (i / LX1) | 0;
    at[q * 3] = i % LX1;
    at[q * 3 + 1] = rr % LY1;
    at[q * 3 + 2] = (rr / LY1) | 0;
  }
  m.usedAt = at;
  return (m.used = out.slice(0, n)); // in the order first met, as before
}
// a cheap test before anything is built or projected: could something of radius r (cells) standing at (cx,cy) show
// in the view? Its depth from the eye if so, else 0 (behind you, off screen, or entirely behind the walls)
function voxSeen(cx, cy, r) {
  const ctY = INV * (-PY * (cx - CX) + PX * (cy - CY));
  if (ctY < 0.12) return 0;
  const sx = (W / 2) * (1 + (INV * (DY * (cx - CX) - DX * (cy - CY))) / ctY),
    hw = (r * FV * 1.5) / ctY + 2;
  if (sx + hw < 0 || sx - hw >= W) return 0;
  for (let x = Math.max(0, (sx - hw) | 0), x1 = Math.min(W, Math.ceil(sx + hw)); x < x1; x++)
    if (ZBV[x] > ctY - r - 0.6) return ctY;
  return 0;
}
// tilt [tx,ty]: lean toward that direction by |tilt| radians, pivoting on the feet, so people keep their size
function drawVox(m, cx, cy, fa, flash, oz, tilt) {
  oz = (oz || 0) + FHO(cx, cy); // standing on a floor that is higher or lower than yours
  if (m.lo) {
    const t = INV * (-PY * (cx - CX) + PX * (cy - CY));
    if (t > 0 && (m.s * FV) / t < 0.5) m = m.lo; // level of detail: a fine voxel under half a pixel
  }
  const X = m.X,
    Y = m.Y,
    VSc = m.s;
  const { ax, ay, az, o } = voxAxes(m, cx, cy, fa, oz, tilt);
  const ctY = voxSeen(cx, cy, (Math.hypot(X, Y, m.Z) * VSc) / 2);
  if (!ctY) return null;
  let mnx = 1e9,
    mxx = -1e9,
    mny = 1e9,
    mxy = -1e9;
  const UL = m.used || usedOf(m), // only the lattice points some face uses
    UA = m.usedAt;
  for (let q = 0, q3 = 0; q < UL.length; q++, q3 += 3) {
    const i = UL[q],
      x = UA[q3],
      y = UA[q3 + 1],
      z = UA[q3 + 2];
    const wx = o[0] + ax[0] * x + ay[0] * y + az[0] * z,
      wy = o[1] + ax[1] * x + ay[1] * y + az[1] * z,
      wz = o[2] + ax[2] * x + ay[2] * y + az[2] * z;
    const rx = wx - CX,
      ry = wy - CY,
      tY = INV * (-PY * rx + PX * ry),
      tX = INV * (DY * rx - DX * ry);
    LWX[i] = wx;
    LWY[i] = wy;
    LWZ[i] = wz;
    if (tY < 0.05) {
      LIZ[i] = -1;
      continue;
    }
    const sx = (W / 2) * (1 + tX / tY),
      sy = HZ + ((CHt - wz) * FV) / tY;
    LSX[i] = sx;
    LSY[i] = sy;
    LIZ[i] = 1 / tY;
    if (sx < mnx) mnx = sx;
    if (sx > mxx) mxx = sx;
    if (sy < mny) mny = sy;
    if (sy > mxy) mxy = sy;
  }
  if (mxx < 0 || mnx >= W) return null;
  let seen = false;
  for (let x = Math.max(0, mnx | 0); x < Math.min(W, Math.ceil(mxx)); x++)
    if (ZBV[x] > ctY - 0.6) {
      seen = true;
      break;
    }
  if (!seen) return null;
  const N = [ax, [-ax[0], -ax[1], -ax[2]], ay, [-ay[0], -ay[1], -ay[2]], az, [-az[0], -az[1], -az[2]]];
  const KL = [-DX * 0.55 + DY * 0.83, -DY * 0.55 - DX * 0.83],
    shadeN = N.map(n => {
      const l = Math.hypot(n[0], n[1], n[2]),
        nz = n[2] / l;
      return nz > 0.5 ? -0.3 : nz < -0.5 ? 1.25 : 0.32 - ((n[0] * KL[0] + n[1] * KL[1]) / l) * 0.62;
    });
  const f = m.faces,
    // your own gun and hands never sink below a faint suit light, however dark it gets; dk: a model that sits darker
    light = Math.min(m === GUNM ? 1.15 : 99, lightAt(cx, cy, ctY)) + (m.dk || 0) - MUZ * Math.max(0, 1 - ctY / 3) * 1.4,
    pts = [
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
      [0, 0, 0],
    ];
  for (let k = 0; k < f.length; k += 6) {
    const d = f[k + 4],
      a = f[k],
      n = N[d];
    if (n[0] * (CX - LWX[a]) + n[1] * (CY - LWY[a]) + n[2] * (CHt - LWZ[a]) <= 0) continue;
    let bad = false;
    for (let j = 0; j < 4; j++) {
      const q = f[k + j];
      if (LIZ[q] < 0) {
        bad = true;
        break;
      }
      pts[j][0] = LSX[q];
      pts[j][1] = LSY[q];
      pts[j][2] = LIZ[q];
    }
    if (bad) continue;
    const c = f[k + 5] & 63,
      rim = (f[k + 5] >> 6) * 0.2;
    if (c >= 16 && !flash) fillPoly(pts, c, Math.min(0.3, ctY * 0.06));
    else fillPoly(pts, flash ? 12 : c, light + shadeN[d] + rim);
  }
  return { scx: (mnx + mxx) / 2, ww: mxx - mnx, top: mny, hh: mxy - mny, tY: ctY };
}

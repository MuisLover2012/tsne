// ===== voxel people: legs, torso and arms =====
// ===== voxel people =====
// a character is a 24 x 22 x 54 voxel grid (x across, y front-to-back with the face toward y=21, z up), sculpted from
// rounded parts (ellipsoids and tapered capsules) and posed by its joints
// a person's voxel grid. The body is designed on a 24 x 22 x 54 plan and drawn PS times finer, the head at one
// voxel per plan voxel, so a person stands about seven heads tall (real proportions) with a detailed face
const PS = 1.27,
  PSX = 1.19, // a little narrower across and front to back than up: a solid, compact build
  PSY = 1.21,
  VX = 34,
  VY = 38, // room out front for a rifle (and the same behind, so the body stays centred)
  VZ = 69,
  VS = 0.8 / VZ,
  PCX = 16.5, // where the plan's middle (11.5, 11) lands in the grid; the head is moved by the same whole steps
  PCY = 19;
// how high a standing person's neck (where the head starts) and the top of their head are, in the world
const PERCH_DROP = 2; // how far a body up on a bar stool sits below standing, in plan voxels (its seat is 0.28 high)
const NECK_Z = 42 * PS * VS,
  TOP_Z = 51 * PS * VS;
// A posed body (03b-rig) is built in a wider grid, so a stretched arm has room: the same grid with GPX more voxels on
// each side across and GPY front and back. Places in it are counted as in the plain grid (so they can be below 0)
const WIDE = [8, 8, 22]; // [across, front and back, front and back for a body that bends or reaches far (rig.far)]
let GPX = 0,
  GPY = 0;
const vi = (x, y, z) => (z * (VY + 2 * GPY) + y + GPY) * (VX + 2 * GPX) + x + GPX;
// the drawing tools for a person's grid g: one voxel, a box, an ellipsoid, a tapered capsule, and paint (the
// frontmost voxel of a column recoloured, or one built out in front of it)
function voxTools(g) {
  const put = (x, y, z, c) => {
    if (x >= -GPX && y >= -GPY && z >= 0 && x < VX + GPX && y < VY + GPY && z < VZ) g[vi(x, y, z)] = c;
  };
  const set = (x0, x1, y0, y1, z0, z1, c) => {
    for (let z = z0; z <= z1; z++) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) put(x, y, z, c);
  };
  const ell = (cx, cy, cz, rx, ry, rz, c, keep) => {
    for (let z = Math.floor(cz - rz); z <= cz + rz; z++)
      for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
        for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
          const dx = (x + 0.5 - cx) / rx,
            dy = (y + 0.5 - cy) / ry,
            dz = (z + 0.5 - cz) / rz;
          if (dx * dx + dy * dy + dz * dz <= 1 && (!keep || keep(x + 0.5, y + 0.5, z + 0.5))) put(x, y, z, c);
        }
  };
  const cap = (a, b, r0, r1, c) => {
    const ex = b[0] - a[0],
      ey = b[1] - a[1],
      ez = b[2] - a[2],
      L2 = ex * ex + ey * ey + ez * ez || 1,
      R = Math.max(r0, r1);
    for (let z = Math.floor(Math.min(a[2], b[2]) - R); z <= Math.max(a[2], b[2]) + R; z++)
      for (let y = Math.floor(Math.min(a[1], b[1]) - R); y <= Math.max(a[1], b[1]) + R; y++)
        for (let x = Math.floor(Math.min(a[0], b[0]) - R); x <= Math.max(a[0], b[0]) + R; x++) {
          const px = x + 0.5 - a[0],
            py = y + 0.5 - a[1],
            pz = z + 0.5 - a[2];
          let t = (px * ex + py * ey + pz * ez) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const r = r0 + (r1 - r0) * t,
            qx = px - ex * t,
            qy = py - ey * t,
            qz = pz - ez * t;
          if (qx * qx + qy * qy + qz * qz <= r * r) put(x, y, z, c);
        }
  };
  // paint the frontmost voxel at (x,z); d=1 builds one out in front of it
  const paint = (x, z, c, d = 0) => {
    for (let y = VY + GPY - 1; y >= -GPY; y--)
      if (g[vi(x, y, z)] !== 255) {
        put(x, y + d, z, c);
        return;
      }
  };
  return { put, set, ell, cap, paint };
}
// what a pose's name says about the legs and the body's height: its parts ("legs+arms"), whether it aims, and U, how
// far its hips sit below standing. Legs never stretch, so the hips come down as far as it takes for a planted foot or
// knee to reach the deck: a little at full stride (the bob of a walk), more to kneel, or as far as the rig squats
function posePre(name, rig) {
  const [pose0, hold] = name.split("+"), // "legs+arms": a frame of the legs with a held arm pose (a body on your shoulder)
    gait = pose0.startsWith("wk:") ? pose0.split(":").slice(1).map(Number) : null,
    pose = gait ? "idle" : pose0,
    aim = pose.startsWith("aim") || pose.includes("Aim"),
    ck = pose.startsWith("crouch") ? 1 : pose.startsWith("half") ? 0.5 : 0,
    stride = gait ? Math.cos(gait[0] * 2 * Math.PI) * gait[1] : POSE_STRIDE[pose] || 0,
    spread = POSE_SIDE[pose],
    run = pose[0] === "r" || pose.startsWith("crouchR"),
    jump = pose === "jump",
    slide = pose === "slide",
    cx = 11.5,
    cy = 11,
    sit = pose === "sit",
    U0 = -8 * ck - (slide ? 6 : 0) - (sit ? 9 : 0) - (pose === "perch" ? PERCH_DROP : 0) - ((rig && rig.squat) || 0),
    mix = (a, b) => a.map((v, i) => v + (b[i] - v) * ck),
    pre = { pose, ck, stride, spread, run, jump, slide, sit, cx, cy, mix, gait, limp: rig && rig.legs },
    U = U0 - hipDrop(legTargets({ ...pre, T: z => z + U0 }));
  return { pose, hold, aim, U, pre };
}
// arms: an arm pose of its own ([left elbow, left hand, right elbow, right hand], as in ARM_POSES), for a hand that
// must be exactly where the thing it holds is
// head: the head turned on the neck, [yaw (to their left), pitch (down), roll (toward their left shoulder)] in radians.
// rig: the rest of a posed body (03b-rig: spine, hip, shrug, hands, face, limp legs). A legs name "wk:PHASE:REACH" is
// a moment of a real walk (legTargets): PHASE 0..1 through the cycle, REACH 1 a full stride
function voxPerson(o, name, arms, head, rig) {
  const held = HOLD_HANDS[name.split("+").pop()];
  if (held && !rig) rig = { hands: held, plain: true }; // a hold pose's hands close round what they hold (03b-rig), in the plain grid the holds are fitted in
  [GPX, GPY] = (head || rig) && !(rig && rig.plain) ? [WIDE[0], WIDE[rig && rig.far ? 2 : 1]] : [0, 0];
  const g = new Uint8Array((VX + 2 * GPX) * (VY + 2 * GPY) * VZ).fill(255),
    { put, set, ell, cap, paint } = voxTools(g),
    { pose, hold, aim, U, pre } = posePre(name, rig),
    { cx, cy } = pre,
    sk = o.skin,
    BW = [0.88, 1, 1.12][o.build ?? 1],
    body = planTools(put, ell, cap, paint),
    limbs = { arms: [], legs: [], U, BW }, // each limb's joints in plan voxels, to check lengths and find the hands (tools/clip.js); U: how far this pose sits below a standing body (planPoint)
    T = z => z + U,
    base = { g, hold, o, aim, U, sk, BW, limbs, arms, ...pre },
    q = { ...base, ...body, T };
  // a posed body (head turned, spine bent, shaped hands: 03b-rig) builds its head apart, bends the trunk and turns the
  // head on it, and only then hangs the arms from where the shoulders went; any other body is drawn straight
  const posed = !!(head || rig),
    R = rig || {},
    H = posed ? new Uint8Array(g.length).fill(255) : g,
    ht = posed ? voxTools(H) : { put, set, ell, cap, paint },
    things = () => o.hand && HAND_THINGS[o.hand](q, ...limbs.arms.slice(-2).map(a => a[2])), // a glass, a cigarette, a horn
    strap = () => {
      if (o.strap !== undefined)
        for (let z = T(29); z <= T(41); z++) body.paint(Math.round(7.5 + (z - T(29)) * 0.75), z, o.strap, 1); // a strap across the chest
    };
  voxLegs(q);
  voxTorso(q);
  if (!posed) {
    voxArms(q);
    things();
  }
  // the head at full detail, sat on the finer body's neck (its heights count from there, in grid voxels)
  const zc0 = Math.round(T(42) * PS),
    hx = PCX - cx,
    hy = PCY - cy;
  voxHead({
    ...base,
    g: H,
    face: R.face,
    put: (x, y, z, c) => ht.put(x + hx, y + hy, z, c),
    set: (x0, x1, y0, y1, z0, z1, c) => ht.set(x0 + hx, x1 + hx, y0 + hy, y1 + hy, z0, z1, c),
    ell: (x, y, z, rx, ry, rz, c, keep) =>
      ht.ell(x + hx, y + hy, z, rx, ry, rz, c, keep && ((a, b, d) => keep(a - hx, b - hy, d))),
    cap: (a, b, r0, r1, c) => ht.cap([a[0] + hx, a[1] + hy, a[2]], [b[0] + hx, b[1] + hy, b[2]], r0, r1, c),
    paint: (x, z, c, d) => ht.paint(x + hx, z, c, d),
    T: z => zc0 + z - 42,
  });
  if (posed) {
    strap();
    limbs.warp = rigWarp(g, H, rigBend(head || [0, 0, 0], R, U));
    q.rig = R;
    voxArms(q);
    things();
    if (o.plates) armourShell(q, o.plates);
  } else {
    if (o.plates) armourShell(q, o.plates);
    strap();
  }
  wearAndTear(g, o);
  // portrait: front view of the head (as built, before any turn)
  const pd = new Uint8Array(144).fill(255);
  for (let r = 0; r < 12; r++)
    for (let x = 0; x < 12; x++) {
      const z = zc0 + 11 - r;
      for (let y = VY + GPY - 1; y >= -GPY; y--) {
        const c = H[vi(x + 6 + hx, y, z)];
        if (c !== 255) {
          pd[r * 12 + x] = c;
          break;
        }
      }
    }
  const X = VX + 2 * GPX,
    Y = VY + 2 * GPY,
    raw = { X, Y, Z: VZ, g, px: GPX, py: GPY }; // raw: for menu renders (px, py: a posed body's wider grid)
  GPX = GPY = 0;
  return vmodel(g, X, Y, VZ, VS, { por: { w: 12, h: 12, d: pd }, raw, limbs }, UP, true);
}
// drawing tools that take the body plan's numbers (x across, y forward, z up, as on the 24 x 22 x 54 plan) and draw
// them PS times finer into the grid: the body's shapes stay smooth at the finer size
function planTools(put, ell, cap, paint) {
  const X = x => PCX + (x - 11.5) * PSX,
    Y = y => PCY + (y - 11) * PSY,
    Z = z => z * PS,
    P = a => [X(a[0]), Y(a[1]), Z(a[2])],
    // the grid voxels a plan voxel's span [a, a+1) covers along one axis
    span = (f, a, b) => [Math.round(f(a)), Math.max(Math.round(f(a)), Math.round(f(b + 1)) - 1)];
  const set = (x0, x1, y0, y1, z0, z1, c) => {
    const [ax, bx] = span(X, x0 - 0.5, x1 - 0.5),
      [ay, by] = span(Y, y0 - 0.5, y1 - 0.5),
      [az, bz] = span(Z, z0, z1);
    for (let z = az; z <= bz; z++) for (let y = ay; y <= by; y++) for (let x = ax; x <= bx; x++) put(x, y, z, c);
  };
  return {
    set,
    P,
    put: (x, y, z, c) => set(x, x, y, y, z, z, c),
    ell: (x, y, z, rx, ry, rz, c, keep) =>
      ell(
        X(x),
        Y(y),
        Z(z),
        rx * PSX,
        ry * PSY,
        rz * PS,
        c,
        keep && ((a, b, d) => keep(11.5 + (a - PCX) / PSX, 11 + (b - PCY) / PSY, d / PS)),
      ),
    cap: (a, b, r0, r1, c) => cap(P(a), P(b), r0 * PSX, r1 * PSX, c), // limbs as slim as the body
    paint: (x, z, c, d = 0) => {
      const [ax, bx] = span(X, x - 0.5, x - 0.5),
        [az, bz] = span(Z, z, z);
      for (let gz = az; gz <= bz; gz++) for (let gx = ax; gx <= bx; gx++) paint(gx, gz, c, d);
    },
  };
}
// armour worn over the clothes: a one-voxel shell of plate grown out over the chest, the arms and the legs
// (plates: { chest, arms, legs } colours, any of them left out). Plates have a darker rim where they end
function armourShell(q, plates) {
  const { g, T } = q,
    at = (x, y, z) => (x < -GPX || y < -GPY || z < 0 || x >= VX + GPX || y >= VY + GPY || z >= VZ ? 255 : g[vi(x, y, z)]),
    // which plate covers a body voxel here, if any
    part = (x, gz) => {
      const ax = Math.abs(x + 0.5 - PCX) / PSX,
        z = Math.floor(gz / PS); // back to the plan's heights
      if (plates.legs !== undefined && z >= T(3) && z <= T(22)) return plates.legs;
      if (plates.chest !== undefined && z >= T(29) && z <= T(40) && ax <= 5.6) return plates.chest;
      if (plates.arms !== undefined && z >= T(30) && z <= T(41) && ax > 5.6) return plates.arms;
    },
    add = [];
  for (let z = 1; z < VZ - 1; z++)
    for (let y = -GPY; y < VY + GPY; y++)
      for (let x = -GPX; x < VX + GPX; x++) {
        if (at(x, y, z) !== 255) continue;
        for (const [dx, dy, dz] of [
          [1, 0, 0],
          [-1, 0, 0],
          [0, 1, 0],
          [0, -1, 0],
          [0, 0, 1],
          [0, 0, -1],
        ]) {
          if (at(x + dx, y + dy, z + dz) === 255) continue;
          const c = part(x + dx, z + dz),
            pz = Math.floor(z / PS);
          if (c !== undefined) {
            add.push([x, y, z, pz === T(3) || pz === T(22) || pz === T(29) || pz === T(40) || pz === T(41) ? DK[1][c & 15] : c]);
            break;
          }
        }
      }
  for (const [x, y, z, c] of add) g[vi(x, y, z)] = c;
}
// how far a foot reaches forward and back from the hip at full stride, in plan voxels: long enough that a planted foot
// keeps up with the deck going by (feet slide much less), short enough to stay a walk and not a lunge
const GAIT = { walk: 6.5, run: 6, stance: 0.62 }; // stance: the share of a walk's cycle a foot spends planted (gaitLeg)
// leg length in person voxels: thigh and shin. Like the arms (ARM_LEN), the same in every pose: a pose says where the
// foot (or a kneeling knee) goes and which way the knee points, and the knee bends to fit
const LEG_LEN = [11, 10.4];
// where each leg wants to be in this pose: the hip, a knee and an ankle to aim for ([left, right], each
// { hip, knee, ank, plant }); plant: "foot" on the deck, "knee" on the deck (kneeling), or null in the air
function legTargets(q) {
  const { ck, stride, spread, run, jump, slide, sit, cx, cy, T, mix, pose } = q;
  return [-1, 1].map(side => {
    const hx = cx + side * 2.3,
      up = spread && spread[1] === side, // side-step: this foot is off the deck
      s = side < 0 ? stride : -stride,
      hip = [hx, cy, T(24)];
    let knee, ank;
    // a limp or lifted body's legs go where its rig says (03b-rig): knee and ankle, [across, forward, height]
    if (q.limp) {
      const [k, a] = q.limp[side < 0 ? 0 : 1];
      return { hip, knee: [cx + k[0], cy + k[1], k[2]], ank: [cx + a[0], cy + a[1], a[2]], plant: null };
    }
    if (ck && (stride || pose.endsWith("P"))) {
      // the crouch walk: hips low, knees bent forward, the back heel lifting as it pushes off
      knee = [hx, cy + s * 2.2 + 0.5 + ck * 3.5, 13 - ck * 2 + Math.max(0, s) * ck * 1.2];
      ank = [hx, cy + s * 3.6, 2.6 + Math.max(0, -s) * 1.4 * ck];
    } else if (ck) {
      knee = mix([hx, cy + 0.5, 13], side < 0 ? [hx, cy + 5.5, 15] : [hx, cy + 1.5, 2.4]);
      ank = mix([hx, cy, 2.6], side < 0 ? [hx, cy + 4.5, 2.6] : [hx, cy - 8.6, 2.8]);
    } // kneeling on the right knee, the shin flat on the deck behind it
    else if (pose === "hang") {
      // hanging from the hands: legs loose, knees a little bent, toes against the wall
      knee = [hx, cy + 1.6, 12.5];
      ank = [hx + side * 0.4, cy + 2.2, 3];
    } else if (jump) {
      // knees tucked up, feet hanging back
      knee = [hx, cy + 3.5, 14.5];
      ank = [hx, cy - 0.5 + side, 7.5];
    } else if (sit) {
      // sitting on a bench: thighs level, shins down to the deck
      knee = [hx, cy + 6, 15.5];
      ank = [hx, cy + 10, 2.6];
    } else if (pose === "perch") {
      // up on a bar stool: thighs forward and a little down, boots hooked on the stool's ring
      knee = [hx + side * 0.6, cy + 10, T(22)];
      ank = [hx + side * 0.9, cy + 4.5, 9.4];
    } else if (pose === "drape") {
      // limp over a shoulder: bent at the hips, the legs hanging a little bent
      knee = [hx, cy + 9, T(20)];
      ank = [hx, cy + 12, T(11.5)];
    } else if (slide) {
      // the left leg out in front, the right folded under
      knee = side < 0 ? [hx, cy + 5.5, 12] : [hx, cy + 3, 4.5];
      ank = side < 0 ? [hx, cy + 10, 3] : [hx, cy - 2.5, 2.6];
    } else if (spread) {
      // side-step: feet planted wide or close, the moving foot lifted with a bent knee
      const fx = hx + side * spread[0];
      knee = [hx + side * spread[0] * 0.6, cy + 0.5 + (up ? 1.6 : 0), 13 + (up ? 1.2 : 0)];
      ank = [fx, cy + (up ? 0.6 : 0), 2.6 + (up ? 2.4 : 0)];
    } else if (run) {
      // the front knee lifts, the back heel kicks up
      const f = Math.max(0, s),
        k = Math.max(0, -s);
      knee = [hx, cy + s * GAIT.run * 0.8 + 0.8, 13 + f * 1.6];
      ank = [hx, cy + s * GAIT.run - k * 0.5, 2.6 + k * 2.8 + f * 0.5];
    } else if (q.gait) {
      // a real walk: each foot stays planted while the body passes over it (the heel peeling up at the end), then
      // lifts and swings through to land a stride ahead; the right foot is half a cycle behind the left
      const p = (((q.gait[0] + (side < 0 ? 0 : 0.5)) % 1) + 1) % 1,
        S = GAIT.walk * q.gait[1],
        u = p < GAIT.stance ? p / GAIT.stance : (p - GAIT.stance) / (1 - GAIT.stance),
        fy = p < GAIT.stance ? S * (1 - 2 * u) : S * (2 * u * u * (3 - 2 * u) - 1),
        lift =
          p < GAIT.stance
            ? Math.max(0, (u - 0.82) / 0.18) * 0.9
            : Math.max(Math.sin(u * Math.PI), (1 - u) * 0.9) * (0.35 + q.gait[1] * 0.65);
      knee = [hx, cy + fy * 0.6 + 0.5 + lift * 2.2, 13 + lift * 1.3];
      ank = [hx, cy + fy, 2.6 + lift * 3];
    } else {
      knee = [hx, cy + s * GAIT.walk * 0.6 + 0.5, 13];
      ank = [hx, cy + s * GAIT.walk, 2.6];
    }
    return { hip, knee, ank, plant: knee[2] < 3.5 ? "knee" : ank[2] < 3.6 && !sit && pose !== "hang" ? "foot" : null };
  });
}
// how far the hips must come down so every planted foot is within a leg's reach, or a kneeling knee exactly a thigh
// away (it can be negative: a kneel sits as high as the thigh allows)
function hipDrop(legs) {
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]),
    kneel = legs.find(l => l.plant === "knee");
  if (kneel) return kneel.hip[2] - (kneel.knee[2] + Math.sqrt(Math.max(0, LEG_LEN[0] ** 2 - far(kneel.hip, kneel.knee) ** 2)));
  let d = 0;
  for (const l of legs)
    if (l.plant === "foot") {
      const L = LEG_LEN[0] + LEG_LEN[1] - 0.05;
      d = Math.max(d, l.hip[2] - (l.ank[2] + Math.sqrt(Math.max(0, L * L - far(l.hip, l.ank) ** 2))));
    }
  return d;
}
// a leg at full length: the knee placed so thigh and shin keep their lengths, bending the way a knee does (out in
// front of the line from hip to ankle); a kneeling leg puts its knee on the deck first and lays the shin from there
function legReach({ hip, knee, ank, plant }) {
  if (plant === "knee") {
    const k = unit3(knee.map((v, i) => v - hip[i])).map((v, i) => hip[i] + v * LEG_LEN[0]);
    return [k, unit3(ank.map((v, i) => v - k[i])).map((v, i) => k[i] + v * LEG_LEN[1])];
  }
  const n = unit3(ank.map((v, i) => v - hip[i])),
    off = v => {
      const k = v[0] * n[0] + v[1] * n[1] + v[2] * n[2];
      return v.map((x, i) => x - n[i] * k); // the part of v square to the leg's line
    },
    fwd = off(Math.abs(n[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0]),
    want = off(knee.map((v, i) => v - hip[i])),
    bend = want[0] * fwd[0] + want[1] * fwd[1] + want[2] * fwd[2] > 0.3 ? want : [want[0], fwd[1] * 4, fwd[2] * 4]; // never backwards
  return limbReach(
    hip,
    hip.map((v, i) => v + n[i] * 5 + bend[i]),
    ank,
    LEG_LEN,
  );
}
// a person's legs and boots, posed for the stride, crouch, run, jump or slide
function voxLegs(q) {
  const { put, ell, cap, o } = q;
  for (const leg of legTargets(q)) {
    const hip = leg.hip,
      [knee, ank] = legReach(leg);
    q.limbs.legs.push([hip, knee, ank]);
    cap(hip, knee, 2.4, 1.9, o.dark);
    cap(knee, ank, 1.9, 1.4, o.cy && o.cy.legs ? 14 : o.dark);
    if (o.cy && o.cy.legs) {
      ell(knee[0], knee[1] + 1.2, knee[2], 1.3, 1, 1.3, 3);
      put(Math.round(knee[0]), Math.round(knee[1] + 2.2), Math.round(knee[2]), 20);
    }
    // the boot: flat on the deck, or pointing the way the shin's end does when the foot is in the air or laid back
    const flat = ank[2] < 4 && leg.plant !== "knee",
      t = flat ? [0, 1, 0] : unit3([0, ank[1] - knee[1] + 3, ank[2] - knee[2] > -3 ? -2 : 0.5]);
    ell(ank[0], ank[1] + 1.2 * t[1], ank[2] - 1.2 + 1.2 * t[2], 1.9, flat ? 3.1 : 2.6, flat ? 1.5 : 2, 15);
    cap([ank[0], ank[1], ank[2]], [ank[0], ank[1], ank[2] + 2.4], 1.6, 1.6, 15);
  }
}
// the coat's skirt, hips, waist, chest and shoulders, belt, pack and emblem
function voxTorso(q) {
  const { put, ell, paint, o, cx, cy, T, BW } = q;
  // long coat: a flared skirt from the belt to the knees, open at the front
  if (o.coat)
    for (let z = T(11); z <= T(27); z++) {
      const f = (T(27) - z) / 16,
        rx = 4.9 + f * 1.7,
        ry = 3.5 + f * 1.3;
      for (let y = 0; y < VY; y++)
        for (let x = 0; x < VX; x++) {
          const dx = (x + 0.5 - cx) / rx,
            dy = (y + 0.5 - cy) / ry,
            d = dx * dx + dy * dy;
          if (d <= 1 && d > 0.55) put(x, y, z, Math.abs(x + 0.5 - cx) < 1 && y + 0.5 > cy ? o.acc : o.suit);
        }
    }
  // torso
  ell(cx, cy, T(25.5), 4.6, 3.3, 3.2, o.dark); // hips
  if (o.bulk) {
    // a guard's padded fatigues: a straight, square-shouldered trunk
    ell(cx, cy, T(31), 4.6 * BW, 3.3, 4.6, o.suit); // waist
    ell(cx, cy + 0.2, T(37), 5.1 * BW, 3.6 * (BW > 1 ? 1.05 : 1), 5, o.suit); // chest
    ell(cx, cy, T(40.6), 5.9 * BW, 3.1, 2.2, o.suit); // shoulders
  } else {
    ell(cx, cy, T(31), 4.4 * BW, 3.1, 4.6, o.suit); // waist
    ell(cx, cy + 0.2, T(37.2), 4.8 * BW, 3.2 * (BW > 1 ? 1.05 : 1), 4.8, o.suit); // chest, tapering to the waist
    ell(cx, cy, T(40.5), 4.4 * BW, 2.8, 1.8, o.suit); // the top of the shoulders, sloping to the neck
    for (const sx of [-1, 1]) ell(cx + sx * 5 * BW, cy, T(39.4), 1.9, 2.1, 2, o.suit); // rounded shoulder caps
  }
  // a belly (0 none, 1 round, 2 big): the trunk swells forward and a little wider, and hangs over the belt
  if (o.belly) {
    const b = o.belly;
    ell(cx, cy + b * 1.1, T(31), 4.4 * BW + b * 0.9, 3.1 + b * 1.7, 4.6 + b * 0.6, o.suit);
    ell(cx, cy + b * 1.3, T(27.8), 4.5 * BW + b * 0.9, 3.3 + b * 1.8, 2.2 + b * 0.5, o.suit);
  }
  ell(cx, cy + (o.belly || 0) * 0.7, T(27.4), 4.7 + (o.belly || 0) * 0.5, 3.4 + (o.belly || 0), 0.9, o.belt ?? 15); // belt
  paint(11, T(27), 13);
  paint(12, T(27), 13); // buckle
  if (o.pack) {
    if (o.bulk) ell(cx, cy - 4.4, T(35), 3.6, 1.8, 5, o.pack);
    else ell(cx, cy - 3.9, T(35), 3, 1.5, 4.4, o.pack);
    ell(cx, cy - 5.6, T(33), 2.4, 1, 2, 15);
  }
  for (const x of [9, 10]) for (const z of [T(36), T(37)]) paint(x, z, o.acc); // emblem
}
// held arm poses (hands up, working, and the cutscene gestures in 18m-cutscene): left elbow, left hand, right elbow,
// right hand, each [across, forward, height] from the body's centre. Arms not in the table swing with the stride
// prettier-ignore
const ARM_POSES = {
  hands: [[-7.4, 0.5, 41], [-6.6, 1, 49], [7.4, 0.5, 41], [6.6, 1, 49]], // surrender
  work: [[-6.6, 3.5, 34], [-3.5, 7.5, 33], [6.6, 3.5, 34], [3.5, 7.5, 33]],
  wave: [[-6.8, 0, 33.5], [-7, 0, 27], [8, 0.5, 42], [8.8, 1.5, 49.5]],
  wave2: [[-6.8, 0, 33.5], [-7, 0, 27], [8.6, 0.5, 42], [10.6, 1.5, 48.5]],
  point: [[-6.8, 0, 33.5], [-7, 0, 27], [6.8, 4.5, 39], [6.4, 9.8, 39.5]],
  cross: [[-6.6, 3.2, 33], [3.2, 5.8, 35], [6.6, 3.2, 33.5], [-3.2, 6.1, 34.4]],
  give: [[-6, 2.5, 32.5], [-2.2, 8.2, 34], [6, 2.5, 32.5], [2.2, 8.2, 34]],
  parcel: [[-6, 2.5, 32.5], [-2.6, 7.6, 35], [6, 2.5, 32.5], [2.6, 7.6, 35]],
  hips: [[-9, -0.5, 33], [-5.4, 0.5, 28.5], [9, -0.5, 33], [5.4, 0.5, 28.5]],
  shrug: [[-7.6, 2, 33.5], [-9.6, 5, 36.5], [7.6, 2, 33.5], [9.6, 5, 36.5]],
  explain: [[-6.8, 0, 33.5], [-7, 0, 27], [7, 1.5, 33.5], [5.6, 7, 34.5]],
  think: [[-6.4, 2.6, 33], [3.5, 4.6, 34.5], [5.5, 4, 35], [1.5, 5, 44]],
  sit: [[-6.6, 1.5, 32], [-4.2, 5.5, 26.5], [6.6, 1.5, 32], [4.2, 5.5, 26.5]],
  // at the bar (18n opening1), the heights for someone up on a stool (perch: the bar top is at 34 in their frame):
  // perch, hands resting on the thighs; bar, both forearms on the bar; slump, chin propped on the right hand, bored;
  // reachBar, both hands out to something on the bar; deal, the right hand out to shake on a deal
  perch: [[-6.4, 2.5, 32.5], [-4, 8, 28.5], [6.4, 2.5, 32.5], [4, 8, 28.5]],
  bar: [[-6.6, 8, 34.6], [-2.6, 13, 35.2], [6.6, 8, 34.6], [2.2, 12.6, 35.2]],
  slump: [[-6.6, 8, 34.6], [-1.8, 12.4, 35.2], [4.6, 9.5, 34.8], [0.8, 4.6, 41.6]],
  reachBar: [[-7.6, 6, 35], [-8.4, 13, 39.2], [7.6, 6, 35], [8.4, 13, 39.2]],
  deal: [[-6.6, 2.5, 32.5], [-4.2, 8, 28.8], [7.2, 6, 34], [1.4, 13.4, 37]],
  // package, carrying something in both hands (18m carries a prop between the hands); hug, holding it up close to the
  // chest (sitting); reachLow, hands down on a bar, standing; nudge, the right hand flat on top of something on the
  // bar, sliding it along
  package: [[-7.2, 3.5, 32.5], [-8.4, 9, 33.5], [7.2, 3.5, 32.5], [8.4, 9, 33.5]],
  hug: [[-7.2, 3, 33.5], [-8.4, 7, 37], [7.2, 3, 33.5], [8.4, 7, 37]],
  reachLow: [[-7.6, 6, 34], [-8.4, 12.6, 36.4], [7.6, 6, 34], [8.4, 12.6, 36.4]],
  nudge: [[-6.8, 0.5, 33.5], [-7, 1.5, 27.5], [7.6, 6, 37], [6.2, 13.4, 41.6]],
  // forearms up in front of the chest, palms out: a flinch, warding something off (18t)
  guard: [[-6.5, 4.5, 36], [-3.5, 8.5, 43], [6.5, 4.5, 36], [3.5, 8.5, 43]],
  // thrown off balance (the stumble reaction, 18t, goes to and fro between them): one arm flung up and forward, the
  // other out low for a hold; kept within a door's width
  flailA: [[-8, 3, 41], [-8.5, 7, 48.5], [8.5, 4.5, 35], [10.5, 9.5, 36]],
  flailB: [[-8.5, 4.5, 35], [-10.5, 9.5, 36], [8, 3, 41], [8.5, 7, 48.5]],
  // arms hanging still, and the hand movements people make while they talk (18m blends between them)
  down: [[-6.8, 0, 33.5], [-7, 0, 27], [6.8, 0, 33.5], [7, 0, 27]],
  talkA: [[-6.8, 0.5, 33.5], [-7, 1, 27.5], [7, 2, 33.5], [5.4, 7, 34]],
  talkB: [[-6.8, 2, 33], [-4.6, 6.8, 33], [6.8, 2, 33], [4.6, 6.8, 33]],
  talkC: [[-7, 2, 33.5], [-5.4, 7, 34], [6.8, 0.5, 33.5], [7, 1, 27.5]],
  talkD: [[-6.8, 0.5, 33.5], [-7, 0.5, 27.5], [6.8, 3, 35], [3.8, 7, 38.5]],
  // a takedown in a killcam (18q): grab with the left, cock the right fist high, then drive it down
  grab: [[-5.4, 4.5, 38], [-2, 9.5, 41.5], [8.4, -2.5, 43], [6.8, -0.5, 49.5]],
  // a rear choke (13l): the right arm goes past the side of their neck and hooks across the front of their throat
  // (chokeArms puts the hand there for how close they stand; this entry stops beside the neck, with no hand, and only
  // measures the fit). The left hand pushes the back of their head
  choke: [[-8.5, 0.5, 39], [-2.5, 6, 46.5], [8.5, 0.5, 39], [6.4, 9.5, 42.6]],
  windup: [[-5.4, 4.5, 38], [-2, 9.8, 41.5], [9, -4.5, 46], [6, -4, 53.5]],
  strike: [[-5.6, 3.5, 36.5], [-3, 8, 38], [5.6, 6.5, 38.5], [1.8, 12, 34]],
  follow: [[-6.2, 2, 35], [-5, 5.5, 33], [3.5, 6.5, 35], [-2.5, 9, 29]],
  // a human shield (15g): the guard stands right in front of you, its back to your chest; your left arm goes over
  // its shoulder beside the helmet and the hand hooks down over the front of that shoulder (placed for
  // JUGG.shield's fit and side), the right pushes a pistol out past them; the held guard pulls at that hand with both
  shield: [[-9.5, 6, 45], [-8.3, 14.2, 42.8], [8.8, 4.5, 40.5], [7.2, 14.5, 42.5]],
  clutch: [[-7, 4, 35], [-5.3, 5.6, 41.9], [5, 6, 35], [-3, 6.2, 40.9]],
  // hanging on a wall (Wall grab, 15e): both hands up over the head, gripping the wall in front
  hang: [[-6.6, 3, 46.5], [-4.6, 7, 51.5], [6.6, 3, 46.5], [4.6, 7, 51.5]],
  // a body over your right shoulder (Infiltration's running grab): the right arm hooked up under its knees, clamping
  // its legs to your chest, the left hanging free; and the body itself, limp, its arms dangling past its head
  carry: [[-6.8, 0, 33.5], [-7, 0, 27], [9, 2, 31], [10.5, 9, 36.3]],
  // dragging a body (13b): both arms back and down, a hand round each ankle
  drag: [[-6, -4, 32], [-3, -12.5, 28.5], [6, -4, 32], [3, -12.5, 28.5]],
  drape: [[-8.5, 5, 43], [-6, 11, 49.5], [8.5, 5, 43], [6, 11, 49.5]],
  // carrying a body between two (18r): the one at its head lifts it under the arms, both hands out in front, low
  lift: [[-6.5, 3, 31], [-4.5, 9.5, 28.5], [6.5, 3, 31], [4.5, 9.5, 28.5]],
  // holding something small in both hands in front of the chest (the package, 18r)
  hold: [[-6, 2.5, 32], [-2.4, 7.6, 32.5], [6, 2.5, 32], [2.4, 7.6, 32.5]],
  // in a club (18n opening1; a loop in 18m steps between them): drink, the left forearm on the bar and the right hand's
  // glass at the mouth; table, both forearms on a low table, sitting; lips, sitting, the right hand at the lips (a
  // cigarette or a glass, the look's hand), rest, that hand resting out on the table; polishA/B, a glass turned in a rag
  // at the chest (the bartender)
  drink: [[-6.6, 8, 34.6], [-2.6, 13, 35.2], [6.4, 4.5, 37], [2.2, 5.6, 44.5]],
  table: [[-6.6, 5, 31], [-2.8, 10.5, 30.5], [6.6, 5, 31], [2.6, 10.5, 30.5]],
  // leanTable, standing at a low round table (top 0.34 cell, 22 in the body's frame) with both forearms on it, the body bent over them
  leanTable: [[-6.6, 5, 27], [-2.8, 11, 23.5], [6.6, 5, 27], [2.8, 11, 23.5]],
  lips: [[-6.6, 5, 31], [-2.8, 10.5, 30.5], [7, 4, 34], [2.4, 5.4, 44]],
  rest: [[-6.6, 5, 31], [-2.8, 10.5, 30.5], [7.2, 5, 31.5], [5.6, 11.2, 32]],
  polishA: [[-6.4, 3.5, 32.5], [-1.6, 8, 35.5], [6.4, 3.5, 32.5], [1.4, 8.6, 37.6]],
  polishB: [[-6.4, 3.5, 32.5], [-1.4, 8.2, 36], [6.4, 3.5, 32.5], [2.8, 7.6, 35.4]],
  // the band: keysA/B, hands on a keyboard, sitting (chords, then the left hand down the low end); hornA/B, both hands
  // on the horn (its mouthpiece at the lips, drawn with the body: hand "horn"); bassA/B, the left hand up the neck of an
  // upright bass at their left, the right plucking; drumA/B, brushes on the drums, sitting
  keysA: [[-6.6, 4, 32], [-4, 11.5, 31.5], [6.6, 4, 32], [4.4, 11.5, 31.5]],
  keysB: [[-7.4, 3.5, 32], [-7.6, 11, 31], [6.4, 4, 32.5], [2.6, 11.8, 32.5]],
  hornA: [[-6, 4.5, 33.5], [1.2, 7.4, 38], [7.2, 3.5, 31], [2.4, 7.8, 32]],
  hornB: [[-6, 4.5, 34], [1, 7.4, 38.8], [7.2, 3.5, 31.5], [2.6, 7.8, 32.8]],
  bassA: [[-8.6, 3, 37], [-7.4, 6.5, 45], [6.6, 3.5, 31], [0.2, 7.5, 30]],
  bassB: [[-8.6, 3, 36.5], [-7.4, 6.5, 43], [6.6, 3.5, 31.5], [-0.8, 7.6, 31.2]],
  drumA: [[-6.6, 3.5, 31.5], [-4, 10.5, 30.5], [6.6, 3.5, 32], [4.8, 9.5, 34]],
  drumB: [[-6.6, 3.5, 32], [-4.8, 9.5, 34], [6.6, 3.5, 31.5], [4, 10.5, 30.5]],
};
// small things a person holds whatever their pose (their look's hand): drawn with plan tools q at the hands l and r
// (plan points), or, for an instrument, against the body
const HAND_THINGS = {
  // a squat glass, a finger of something amber in it
  glass: (q, l, r) => {
    q.cap([r[0], r[1] + 1.1, r[2] - 1], [r[0], r[1] + 1.1, r[2] + 1.6], 1.1, 1.1, 13);
    q.cap([r[0], r[1] + 1.1, r[2] - 0.6], [r[0], r[1] + 1.1, r[2] + 0.2], 0.8, 0.8, 3);
  },
  // a cigarette between two fingers, its tip burning
  cig: (q, l, r) => {
    q.cap([r[0], r[1] + 0.8, r[2] + 0.4], [r[0] + 0.3, r[1] + 2.6, r[2] + 0.9], 0.35, 0.35, 12);
    q.put(Math.round(r[0] + 0.3), Math.round(r[1] + 2.9), Math.round(r[2] + 1), 19);
  },
  // the bartender's glass in the left hand and a rag in the right
  rag: (q, l, r) => {
    HAND_THINGS.glass(q, r, l);
    q.ell(r[0], r[1] + 0.6, r[2] + 0.4, 1.6, 1.2, 1.8, 12);
  },
  // brushes for the drums, one in each hand
  brushes: (q, l, r) => {
    for (const h of [l, r]) q.cap([h[0], h[1] + 0.6, h[2]], [h[0], h[1] + 6, h[2] - 2.4], 0.35, 0.6, 13);
  },
  // a horn played at the lips: the mouthpiece at the mouth, the neck bending down into a long body, a U at the bottom
  // and the bell flaring up and out
  horn: q => {
    const { cx, cy, T } = q,
      P = (x, y, z) => [cx + x, cy + y, T(z)],
      pts = [
        P(0.3, 4.6, 44.6),
        P(0.8, 7, 42.6),
        P(1.6, 8, 38),
        P(2.2, 8.2, 31),
        P(2.8, 7.4, 27.6),
        P(3.4, 5.8, 29),
        P(3.8, 5.6, 33),
      ],
      rad = [0.45, 0.7, 1, 1.2, 1.5, 1.6, 2.6];
    for (let i = 1; i < pts.length; i++) q.cap(pts[i - 1], pts[i], rad[i - 1], rad[i], i < 2 ? 15 : 4);
    for (const z of [36, 34, 32]) q.ell(cx + 1.6, cy + 9.2, T(z), 0.6, 0.6, 0.5, 3); // the keys down its front
    q.ell(cx + 3.8, cy + 5.6, T(33.6), 1.9, 1.9, 0.5, 0); // the dark mouth of the bell
  },
};
// arm length in person voxels: upper arm and forearm. A hanging hand reaches the upper thigh
const ARM_LEN = [9.2, 8.6];
// an arm that points where its pose says, at full length: the elbow along the upper arm's line, the hand along the
// forearm's
function armSwing(sh, e0, h0) {
  const u = unit3(e0.map((v, i) => v - sh[i])),
    f = unit3(h0.map((v, i) => v - e0[i])),
    el = sh.map((v, i) => v + u[i] * ARM_LEN[0]);
  return [el, el.map((v, i) => v + f[i] * ARM_LEN[1])];
}
// a two-part limb (arm or leg, part lengths [A, B]) whose end must be at h0, as far as it reaches: the middle joint
// bends out toward e0
function limbReach(sh, e0, h0, [A, B]) {
  const v = h0.map((x, i) => x - sh[i]),
    d = Math.min(Math.hypot(...v), A + B - 0.01),
    n = unit3(v),
    ha = sh.map((x, i) => x + n[i] * d),
    w = e0.map((x, i) => x - sh[i]),
    k = w[0] * n[0] + w[1] * n[1] + w[2] * n[2],
    bend = unit3(w.map((x, i) => x - n[i] * k)), // the joint's side, square to the line from one end to the other
    a = (A * A - B * B + d * d) / (2 * d),
    h = Math.sqrt(Math.max(0, A * A - a * a));
  return [sh.map((x, i) => x + n[i] * a + bend[i] * h), ha];
}
// a 3D vector scaled to length 1 (zero stays zero)
function unit3(v) {
  const l = Math.hypot(...v) || 1;
  return v.map(x => x / l);
}
// a held pose by name; "a~b~0.5" is halfway from pose a to pose b (for smooth changes between poses)
function armPose(pose) {
  if (ARM_POSES[pose]) return ARM_POSES[pose];
  const [a, b, k] = pose.split("~"),
    A = ARM_POSES[a],
    B = ARM_POSES[b];
  return A && B ? A.map((p, i) => p.map((v, j) => v + (B[i][j] - v) * +k)) : null;
}
// the arms for the pose (hands up, working, aiming, swinging, pumping), and the gun in the right hand
function voxArms(q) {
  const { put, set, ell, cap, pose, hold, o, aim, stride, run, jump, slide, cx, cy, T, sk, BW } = q;
  // arms: shoulder, elbow, hand
  // (a posed body's shoulders go where its bent spine carries them, and lift with a shrug: 03b-rig)
  const W = q.limbs.warp,
    shrug = (q.rig && q.rig.shrug) || [0, 0],
    sL = W ? W.body([cx - 5.5 * BW, cy, T(40) + shrug[0]]) : [cx - 5.5 * BW, cy, T(40)],
    sR = W ? W.body([cx + 5.5 * BW, cy, T(40) + shrug[1]]) : [cx + 5.5 * BW, cy, T(40)];
  const CYB = o.cy || {},
    chromeArm = !!CYB.arms; // old gunmetal forearms with copper joints when there's an arm module
  // every arm is ARM_LEN long whatever its pose: a pose's elbow and hand say which way each part points, or, when
  // the hand holds something (a gun, a parcel, a neck), where the hand must be, and the elbow bends to fit
  const arm = (sh, e0, h0, bare, hold) => {
    const [el, ha] = hold ? limbReach(sh, e0, h0, ARM_LEN) : armSwing(sh, e0, h0);
    q.limbs.arms.push([sh, el, ha]);
    cap(sh, el, 2, 1.7, o.suit);
    cap(el, ha, 1.7, 1.4, chromeArm ? 14 : o.suit);
    if (bare) return; // the arm carries on in another model (the choke, 13l)
    if (!chromeArm)
      cap(
        [el[0] + (ha[0] - el[0]) * 0.82, el[1] + (ha[1] - el[1]) * 0.82, el[2] + (ha[2] - el[2]) * 0.82],
        ha,
        1.5,
        1.5,
        o.acc === 12 ? o.suit : o.dark,
      );
    if (q.rig)
      rigHand(q, sh === sL ? 0 : 1, el, ha, chromeArm ? 3 : (o.glove ?? sk)); // a real hand, shaped for what it does
    else ell(ha[0], ha[1], ha[2], 1.4, 1.5, 1.6, chromeArm ? 3 : (o.glove ?? sk));
    if (chromeArm) {
      put(Math.round(el[0]), Math.round(el[1] + 1.6), Math.round(el[2]), 20);
      put(Math.round((el[0] + ha[0]) / 2), Math.round((el[1] + ha[1]) / 2 + 1.4), Math.round((el[2] + ha[2]) / 2), 20);
    }
    return ha;
  };
  const ap = q.arms || armPose(hold || pose);
  if (ap) {
    // a held pose from the table: left elbow and hand, then right elbow and hand, around the body's centre; broad
    // people hold their arms wider and further out, so the arms clear the chest
    const at = v => [cx + v[0] * BW, cy + v[1] + (v[1] > 2 ? (BW - 1) * 4 : 0), T(v[2])],
      hangs = (e, h) => e[2] - h[2] > 5 && Math.hypot(e[0] - h[0], e[1] - h[1]) < 1.5; // a loose arm: it just gets longer
    arm(sL, at(ap[0]), at(ap[1]), false, !hangs(ap[0], ap[1]));
    const hR = arm(sR, at(ap[2]), at(ap[3]), pose === "choke" && !q.arms, !hangs(ap[2], ap[3])); // the table's choke stops at their neck: only to measure the fit (13l)
    if (pose === "shield") {
      cap([hR[0], hR[1] + 0.4, hR[2] + 1.1], [hR[0], hR[1] + 3.2, hR[2] + 1.1], 0.8, 0.8, 15); // the pistol's slide
      cap([hR[0], hR[1] + 0.6, hR[2] + 0.6], [hR[0], hR[1] + 0.2, hR[2] - 1], 0.7, 0.7, 0); // its grip in the fist
    }
    if (pose === "parcel") {
      set(10, 13, cy + 7, cy + 9, T(34), T(36), 13); // a sealed parcel held out in both hands, with a red seal
      set(11, 12, cy + 9, cy + 9, T(35), T(35), 2);
    }
  } else if (aim && o.rifle) voxRifleAim(q, arm, sL, sR);
  else if (aim) {
    // a pistol pushed out in both hands: arms nearly straight from the shoulders, meeting in front of the face,
    // the left hand cupped under the right
    const z = T(39.4);
    arm(sR, [cx + 4.2, cy + 7.5, T(37.6)], [cx + 1.2, cy + 13.4, z - 0.4], false, true);
    arm(sL, [cx - 4.4, cy + 7, T(37)], [cx - 0.6, cy + 13, z - 1.2], false, true);
    cap([cx + 0.5, cy + 12.6, z + 1.1], [cx + 0.5, cy + 15.2, z + 1.1], 0.8, 0.8, 15); // slide
    cap([cx + 0.5, cy + 13, z + 0.6], [cx + 0.5, cy + 12.6, z - 1], 0.7, 0.7, 0); // grip
  } else {
    // each arm swings against its leg; running bends the elbows and pumps them
    let hR;
    if (jump) {
      arm(sL, [cx - 7.4, cy + 1, T(36)], [cx - 7.8, cy + 2.5, T(31.5)]);
      hR = arm(sR, [cx + 7.4, cy + 1, T(36)], [cx + 7.8, cy + 2.5, T(31.5)]);
    } else if (slide) {
      arm(sL, [cx - 7, cy - 1.5, T(33)], [cx - 7.6, cy - 4.5, T(26)]);
      hR = arm(sR, [cx + 6.8, cy + 1.5, T(33.5)], [cx + 7, cy + 3.5, T(28)]);
    } else if (run) {
      const a = stride * 1.3;
      arm(sL, [cx - 6.8, cy - a - 0.5, T(34)], [cx - 6.3, cy - a + 3, T(31 + Math.max(0, a))]);
      hR = arm(sR, [cx + 6.8, cy + a - 0.5, T(34)], [cx + 6.3, cy + a + 3, T(31 + Math.max(0, -a))]);
    } else {
      const a = stride * 1.6;
      arm(sL, [cx - 6.8, cy - a, T(33.5)], [cx - 7, cy - a * 2, T(27)]);
      hR = arm(sR, [cx + 6.8, cy + a, T(33.5)], [cx + 7, cy + a * 2, T(27)]);
    }
    if (o.gun) {
      const hx = Math.round(hR[0]),
        hy = Math.round(hR[1]),
        hz = Math.round(hR[2]);
      set(hx - 1, hx, hy, hy + 3, hz - 1, hz, 14);
      set(hx - 1, hx, hy, hy, hz - 3, hz - 2, 15);
    }
  }
}
// the tip of a guard's shouldered rifle: [across, forward, height] in the body plan (guardMuzzle, 13c, fires from it)
const RIFLE_MUZZLE = [1.1, 15.5, 39.1];
// a guard's rifle at the ready, shouldered: the stock in the right shoulder, the right hand on the grip with the elbow
// winged out, the left arm reaching under the barrel to the handguard, the muzzle well out in front (guardMuzzle, 13c)
function voxRifleAim(q, arm, sL, sR) {
  const { cap, set, cx, cy, T } = q,
    z = T(38.8),
    rx = (a, b) => [cx + a, cy + b, z], // a point on the rifle's line: across, forward
    muzzle = [cx + RIFLE_MUZZLE[0], cy + RIFLE_MUZZLE[1], T(RIFLE_MUZZLE[2])];
  arm(sR, [cx + 9.2, cy + 0.6, T(36.6)], [cx + 3, cy + 4.4, T(37.2)], false, true);
  arm(sL, [cx - 4.6, cy + 4.4, T(32.4)], [cx + 1.6, cy + 8.4, T(37.4)], false, true);
  cap([cx + 2.8, cy + 0.6, z - 0.6], rx(2.3, 6), 1.5, 1.4, 15); // stock and receiver
  cap(rx(2.3, 6), rx(1.8, 11.5), 1.3, 1.2, 14); // handguard
  cap(rx(1.8, 11.5), muzzle, 0.9, 0.9, 0); // barrel
  cap(rx(2.2, 5.8), [cx + 2.1, cy + 6.6, T(35.8)], 0.7, 0.7, 0); // magazine
  cap([cx + 2.6, cy + 4, z - 0.4], [cx + 2.8, cy + 3.6, T(37)], 0.6, 0.6, 0); // grip
  const sx = Math.round(cx + 2.2);
  set(sx, sx, Math.round(cy + 3.6), Math.round(cy + 5), Math.round(z + 1.4), Math.round(z + 1.4), 0); // sight
}

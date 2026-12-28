// ===== body: you. Walking, looking, and not going through things. Steps of 1/120 s, drawn in between =====
const BODY = {
  x: 0,
  y: 0,
  z: 0,
  vx: 0,
  vy: 0,
  vz: 0,
  yaw: 0,
  pitch: 0,
  r: 0.24,
  tall: 1.78,
  low: 0, // 0 standing, 1 crouched
  step: 0, // footfalls so far: one at every whole number
  pace: 0, // how much of a walk you are in, eased (1 walking, about 1.9 running)
  lift: 0, // how far your eyes still trail behind a step up or down, and how fast they come after it
  liftV: 0,
  stairs: 0, // how much of your way is stairs, eased, and the way you last went (08e)
  wayX: 1,
  wayZ: 0,
  ground: true,
  old: [0, 0, 0],
  was: { low: 0, step: 0, pace: 0, lift: 0, poseT: 0 }, // the numbers of the step before, to draw in between
  fresh: true, // no step taken yet since you were put here
  stuck: 0, // how long you have pushed against something
  gaze: null, // what your eyes go to by themselves, see bodyGaze
  pose: null, // a set movement of your eyes (getting out of bed), see bodyPose
  odd: 0, // how much of your way is sideways or backwards, eased
  still: true, // you stood: the next step begins with one foot leaving the deck (feelStart, 66)
  // what is drawn: the numbers above in between two steps, and where your eyes would be without steps, dips and lag (`eye`)
  // (base: the floor as your hips take it, a slope over stairs)
  see: { x: 0, y: 0, z: 0, low: 0, step: 0, pace: 0, base: 0, eye: [0, 0, 0] },
};
// how far one step goes at this pace, so low, and going so far askew (1: sideways or backwards, with shorter steps)
// (on stairs it is two treads, three in a run)
const bodyStride = (pace, low) =>
  lerp(lerp(WALK.stride, WALK.runStride, clamp(pace - 1, 0, 1)) * lerp(1, 0.8, clamp(low, 0, 1)) * (1 - 0.24 * BODY.odd), lerp(0.6, 0.88, clamp(pace - 1, 0, 1)), BODY.stairs);
const WALK = { speed: 1.9, run: 3.7, crouch: 0.95, start: 9.5, stop: 13, stepUp: 0.32, eye: 1.66, eyeLow: 1.02, bob: 0.014, stride: 0.74, runStride: 1.12 }; // prettier-ignore
// what you ask of your body, from keys, pad or thumb (10-main fills it in every frame): forward and right from -1 to 1
const KEYS = {},
  INPUT = { f: 0, s: 0, run: false, low: false, to: null }; // to: [vx, vz], a step your body takes itself to reach a thing
// stand at x, z looking along yaw
// (y: the floor's height; left out, the place says how high it is there, `ground(x, z)`, or it is 0)
function bodyPlace(x, z, yaw, y = PLACE && PLACE.ground ? PLACE.ground(x, z) : 0) {
  Object.assign(BODY, {
    x,
    y,
    z,
    yaw,
    hip: yaw,
    pitch: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    pace: 0,
    lift: 0,
    liftV: 0,
    stairs: 0,
    wayX: Math.cos(yaw),
    wayZ: Math.sin(yaw),
    pose: null,
    old: [x, y, z],
    jam: 0,
    fine: null,
    fresh: true,
    still: true,
  });
  feelRest(); // (66)
}
// (lengths with len2 and len3 from 12-people: Math.hypot makes little numbers in memory at every call)
const bodyTop = () => BODY.y + lerp(BODY.tall, 1.15, BODY.low);
const NOBODY = [];
// the people round you
const bodyPeople = () => (typeof PEOPLE !== "undefined" ? PEOPLE : NOBODY);
// push the body out of what it overlaps, the deepest first, so flat walls stay flat and corners let you round
function bodyClear(solids) {
  const b = BODY,
    top = bodyTop();
  for (let k = 0; k < 5; k++) {
    let deep = 1e-5,
      ox = 0,
      oz = 0;
    for (let sI = 0, sL = solids; sI < sL.length; sI++) {
      const s = sL[sI];
      if (s[4] <= b.y + WALK.stepUp || s[1] >= top - 0.09) continue; // (a head just touching what is over it: bodyRoof)
      const dx = b.x - clamp(b.x, s[0], s[3]),
        dz = b.z - clamp(b.z, s[2], s[5]),
        d = len2(dx, dz);
      if (b.r - d <= deep) continue;
      if (d > 1e-6) ((deep = b.r - d), (ox = dx / d), (oz = dz / d));
      else {
        const w = b.x - s[0],
          e = s[3] - b.x,
          n = b.z - s[2],
          q = s[5] - b.z,
          m = Math.min(w, e, n, q);
        deep = m + b.r;
        ox = m === w ? -1 : m === e ? 1 : 0;
        oz = ox ? 0 : m === n ? -1 : 1;
      }
    }
    for (let pI = 0, pL = bodyPeople(); pI < pL.length; pI++) {
      const p = pL[pI];
      if (p.hidden || !p.at || p.over > 0 || Math.abs((p.base || 0) - b.y) > 1.7) continue;
      const dx = b.x - p.at[0],
        dz = b.z - p.at[p.at.length - 1],
        d = len2(dx, dz) || 1e-6,
        r = b.r + (p.r || 0.24);
      if (r - d > deep) ((deep = r - d), (ox = dx / d), (oz = dz / d));
    }
    if (!ox && !oz) return;
    b.pushX = ox;
    b.pushZ = oz;
    b.x += ox * deep;
    b.z += oz * deep;
    const into = b.vx * ox + b.vz * oz;
    if (into < 0) ((b.vx -= into * ox), (b.vz -= into * oz));
  }
}
// would you stand in something at x, z?
function bodyHits(solids, x, z) {
  const top = bodyTop();
  for (let sI = 0, sL = solids; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s[4] > BODY.y + WALK.stepUp && s[1] < top && len2(x - clamp(x, s[0], s[3]), z - clamp(z, s[2], s[5])) < BODY.r - 0.01) return true;
  } // prettier-ignore
  return false;
}
// walking against the edge of something (a rib, a door jamb) that you could pass with a small step aside: which way, or 0
function bodyAside(solids, dx, dz) {
  // (straight against its face a small step only; at a slant, as in a door's recess, all the way out past the jamb)
  const most = BODY.pushX * dx + BODY.pushZ * dz < -0.96 ? 0.4 : 0.75;
  for (let off = 0.1; off <= most; off += 0.1)
    for (let s = 1; s > -2; s -= 2) {
      const x = BODY.x - dz * off * s,
        z = BODY.z + dx * off * s;
      if (!bodyHits(solids, x, z) && !bodyHits(solids, x + dx * 0.22, z + dz * 0.22)) return s;
    }
  return 0;
}
// how high the floor is under the body
function bodyFloor(solids) {
  const b = BODY;
  let y = -9;
  for (let sI = 0, sL = solids; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s[4] > b.y + WALK.stepUp || s[4] < y) continue;
    if (len2(b.x - clamp(b.x, s[0], s[3]), b.z - clamp(b.z, s[2], s[5])) < b.r * 0.8) y = s[4];
  }
  return y;
}
// is there room above you to stand up?
function bodyHeadroom(solids) {
  const b = BODY;
  for (let sI = 0, sL = solids; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s[1] < b.y + b.tall && s[4] > b.y + 1.15 && len2(b.x - clamp(b.x, s[0], s[3]), b.z - clamp(b.z, s[2], s[5])) < b.r - 0.02) return false;
  } // prettier-ignore
  return true;
}
// how high your head may go: the underside of the lowest thing over it
function bodyRoof(solids) {
  const b = BODY, top = bodyTop() - 0.1; // prettier-ignore
  let y = 999;
  for (let sI = 0, sL = solids; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s[1] >= top && s[1] < y && len2(b.x - clamp(b.x, s[0], s[3]), b.z - clamp(b.z, s[2], s[5])) < b.r - 0.01) y = s[1];
  }
  return y;
}
// legs in a fight: how much faster you walk, run and creep, and how hard you push off. BODY.legs goes to 1 while somebody is after you or your gun is up
const QUICK_LEGS = { walk: 1.55, run: 1.36, crouch: 1.35, ads: 0.72, start: 27, stop: 32, sharp: 28 };
// one step of 1/120 s
function bodyStep(dt) {
  const b = BODY;
  b.old[0] = b.x;
  b.old[1] = b.y;
  b.old[2] = b.z;
  b.was.low = b.low;
  b.was.step = b.step;
  b.was.pace = b.pace;
  b.was.lift = b.lift;
  b.was.poseT = b.pose ? b.pose.t : 0;
  b.fresh = false;
  if (b.pose) return (feelStep(dt), bodyPoseStep(dt));
  if (typeof movesStep === "function") movesStep(dt); // 20-moves: dodge, slide, leap
  const solids = solidNear(b.x, b.z, 0.8),
    n = Math.max(1, len2(INPUT.f, INPUT.s)),
    run = INPUT.run && INPUT.f > 0.3 && b.low < 0.3 && !GUN.ads && !BAG.over,
    creep = INPUT.run && b.low > 0.7 && !GUN.ads && !BAG.over && skill("silent") ? 2.05 : 1, // (a bag that is too full: 49-bag; nobody runs with an eye along a gun)
    legs = (b.legs = clamp((b.legs || 0) + (typeof fightLegs === "function" && fightLegs() ? dt / 0.2 : -dt / 0.8), 0, 1)),
    quick = lerp(1, lerp(run ? QUICK_LEGS.run : QUICK_LEGS.walk, QUICK_LEGS.crouch, b.low), legs),
    v = quick * (GUN.ads ? lerp(0.72, QUICK_LEGS.ads, legs) : 1) * lerp(run ? WALK.run : WALK.speed * (INPUT.f < -0.3 ? 0.8 : 1), WALK.crouch * creep, b.low),
    c = Math.cos(b.yaw),
    q = Math.sin(b.yaw),
    to = INPUT.to,
    dx = (to ? to[0] : ((c * INPUT.f - q * INPUT.s) / n) * v) - b.vx,
    dz = (to ? to[1] : ((q * INPUT.f + c * INPUT.s) / n) * v) - b.vz,
    d = len2(dx, dz),
    push = (INPUT.f || INPUT.s || to ? WALK.start * lerp(1, QUICK_LEGS.start / 9.5, legs) : WALK.stop * lerp(1, QUICK_LEGS.stop / 13, legs)) * dt, // legs push only so hard: weight in starts, stops and turns
    k = d > 1e-9 ? Math.min(1 - Math.exp(-lerp(16, QUICK_LEGS.sharp, legs) * dt), push / d) : 0;
  if (b.still && (INPUT.f || INPUT.s) && !to && b.ground) feelStart();
  b.vx += dx * k;
  b.vz += dz * k;
  if (!INPUT.f && !INPUT.s && !to && len2(b.vx, b.vz) < 0.02) b.vx = b.vz = 0;
  const wantLow = INPUT.low || ((b.low > 0 || b.jam > 0) && !bodyHeadroom(solids));
  b.low = clamp(b.low + (wantLow ? dt : -dt) * 4.2, 0, 1);
  b.x += b.vx * dt;
  b.z += b.vz * dt;
  const px = b.x, pz = b.z; // prettier-ignore
  bodyClear(solids);
  // (nothing may throw you across the room, or through a wall: then you stay where you were; only who is really stuck goes back to where they last stood well)
  if (len2(b.x - px, b.z - pz) > 0.2 && (b.jam = (b.jam || 0) + dt) < 0.6)
    ((b.x = b.old[0]), (b.z = b.old[2]), (b.vx = b.vz = 0), (b.vy = Math.min(b.vy, 0)));
  else if (b.jam) {
    if (b.jam >= 0.6 && b.fine) [b.x, b.y, b.z] = b.fine;
    b.jam = 0;
  } else if (b.ground && b.x === px && b.z === pz) vset((b.fine ||= v3()), b.x, b.y, b.z);
  const wx = c * INPUT.f - q * INPUT.s,
    wz = q * INPUT.f + c * INPUT.s,
    wl = len2(wx, wz);
  if (wl > 0.3 && !to) {
    const on = ((b.x - b.old[0]) * wx + (b.z - b.old[2]) * wz) / wl / dt;
    b.stuck = on < v * 0.4 ? (b.stuck || 0) + dt : 0;
    if (b.stuck > 0.05) {
      const s = bodyAside(solids, wx / wl, wz / wl),
        g = 9 * dt; // you slip round it
      if (s) ((b.vx -= (wz / wl) * s * g), (b.vz += (wx / wl) * s * g), (b.stuck = 0.05));
    }
  }
  const floor = bodyFloor(solids);
  b.vy -= 14 * dt;
  let y = b.y + b.vy * dt;
  if (b.vy > 0) {
    // (against the roof you stop: a head that goes into it is pushed out sideways, through the wall)
    const most = bodyRoof(solids) - (bodyTop() - b.y) - 0.01;
    if (y > most) ((y = Math.min(b.y, most)), (b.vy = 0));
  }
  b.ground = y <= floor + 0.03 || (b.ground && b.vy < 0 && b.y - floor < lerp(WALK.stepUp, 0.6, b.stairs)); // (down a step you stay on your feet, down stairs two at a time as well)
  if (b.ground) {
    if (Math.abs(floor - b.y) > 0.004) b.lift = clamp(b.lift + b.y - floor, -0.6, 0.6); // your feet are on it at once, your eyes follow
    y = floor;
    b.vy = 0;
  }
  if (floor < -5) ((y = b.y), (b.vy = 0)); // never fall out of the world
  b.y = y;
  // (a spring without a bounce: your eyes set off softly and come to rest softly; over stairs they go down the slope of them: 08e)
  b.liftV += (((b.ground ? treadSlope(dt) - b.y : 0) - b.lift) * 400 - b.liftV * 40) * dt;
  b.lift += b.liftV * dt;
  const went = len2(b.x - b.old[0], b.z - b.old[2]),
    was = Math.floor(b.step),
    pace = went / dt / WALK.speed / quick; // (a quicker walk is still a walk: for your hands, your eyes and who hears you)
  b.pace += (pace - b.pace) * (1 - Math.exp(-9 * dt));
  if (went > 0.002) {
    const fore = ((b.x - b.old[0]) * c + (b.z - b.old[2]) * q) / went;
    b.odd += (clamp(1.05 - Math.max(fore, 0) * 1.3, 0, 1) - b.odd) * (1 - Math.exp(-9 * dt));
  }
  // (off the deck your next foot goes ahead, so that it is the one that lands)
  if (b.glide && !b.ground) b.step += Math.max(0, Math.floor(b.step) + 0.96 - b.step) * (1 - Math.exp(-7 * dt));
  if (!b.glide) b.step += went / bodyStride(b.pace, b.low) / Math.sqrt(quick);
  if (b.ground && !b.glide && b.pace < 0.08 && !INPUT.f && !INPUT.s) b.still = true;
  if (Math.floor(b.step) !== was && b.ground && b.pace > 0.15) sfx(b.low > 0.5 ? "stepSoft" : "step", null, pace > 1.3 ? 1 : 0.6);
  feelStep(dt); // (what your head and hands make of it: 66)
}
// ---- set movements of your eyes: keys [time, x, y, z, yaw, pitch, roll], smooth through all of them. You can still look round
// while they run: what your hand adds stays added. `then` is called at the end; hold: true stays at the first key until bodyPoseGo
function bodyPose(keys, then, hold) {
  BODY.pose = { keys, then, hold, t: 0 };
  BODY.fresh = true;
  BODY.vx = BODY.vz = BODY.pace = 0;
  BODY.yaw = keys[0][4];
  BODY.pitch = keys[0][5];
}
// value i of a set movement at time t
function bodyPoseAt(keys, t, i) {
  let k = 0;
  while (k < keys.length - 2 && t > keys[k + 1][0]) k++;
  const a = keys[k],
    b = keys[k + 1] || a,
    p = keys[k - 1],
    n = keys[k + 2],
    len = b[0] - a[0] || 1,
    u = clamp((t - a[0]) / len, 0, 1),
    from = p ? (b[i] - p[i]) / (b[0] - p[0]) : 0, // how it leaves the one key and comes to the next
    into = n ? (n[i] - a[i]) / (n[0] - a[0]) : 0,
    u2 = u * u,
    u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * a[i] + (u3 - 2 * u2 + u) * len * from + (3 * u2 - 2 * u3) * b[i] + (u3 - u2) * len * into;
}
function bodyPoseStep(dt) {
  const p = BODY.pose,
    was = p.t;
  if (p.hold) return;
  p.t += dt;
  BODY.yaw += bodyPoseAt(p.keys, p.t, 4) - bodyPoseAt(p.keys, was, 4);
  BODY.pitch = clamp(BODY.pitch + bodyPoseAt(p.keys, p.t, 5) - bodyPoseAt(p.keys, was, 5), p.legs && bodyPoseAt(p.legs, p.t, 7) > 0.6 ? -0.36 : -1.45, 1.45);
  const end = p.keys[p.keys.length - 1];
  if (p.t < end[0]) return;
  const { yaw, pitch } = BODY;
  bodyPlace(end[1], end[3], yaw);
  BODY.pitch = pitch;
  if (p.then) p.then();
}
// your eyes go to something by themselves (somebody starts to talk to you), softly, until you look elsewhere
// `within` (radians): near enough, no need to look right at it
// up: so much above (or under) the point, pull: how quickly
const bodyGaze = (at, secs = 1.1, within = 0, up = 0, pull = 7) => (BODY.gaze = { at, t: secs, within, up, pull, age: 0 });
function bodyGazeTick(dt) {
  const g = BODY.gaze;
  if (!g) return;
  if ((g.t -= dt) <= 0 || BODY.pose) return void (BODY.gaze = null);
  const p = val(g.at),
    e = USE_CAM.eye,
    x = p[0] - e[0],
    z = p[2] - e[2],
    y = Math.atan2(z, x) - BODY.yaw,
    dy = Math.atan2(Math.sin(y), Math.cos(y)),
    dp = Math.atan2(p[1] + (g.up || 0) - e[1], len2(x, z)) - BODY.pitch,
    off = len2(dy, dp),
    soft = Math.min(1, (g.age += dt) * 3), // the head gets going softly
    k = off > g.within ? (1 - Math.exp(-(g.pull || 7) * soft * dt)) * (1 - g.within / off) : 0;
  BODY.yaw += dy * k;
  BODY.pitch += dp * k;
}
const CAMERA = { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12, fade: 1 };
// the numbers of your body `t` of the way from the last step to this one, for all that is drawn with it (BODY.see)
function bodySee(t) {
  const b = BODY, S = b.see, w = b.was; // prettier-ignore
  if (b.fresh) t = 1;
  S.x = lerp(b.old[0], b.x, t);
  S.y = lerp(b.old[1], b.y, t);
  S.base = S.y + lerp(w.lift, b.lift, t);
  S.z = lerp(b.old[2], b.z, t);
  S.step = lerp(w.step, b.step, t);
  S.pace = lerp(w.pace, b.pace, t);
  feelSee(t);
}
// where your eyes are, `t` of the way from the last step to this one (always the same object, written again)
function bodyCam(t) {
  const b = BODY,
    w = b.fresh ? b : b.was,
    C = CAMERA,
    e = C.eye;
  C.fov = innerWidth < innerHeight ? 1.35 : 1.12;
  if (WHO.ease > 0) C.fov = lerp(C.fov, WHO_CAM.fov, smooth(WHO.ease)); // (just now you stood before the mirror: 36-who)
  C.yaw = b.yaw;
  C.pitch = b.pitch;
  C.fade = 1;
  bodySee(t);
  const S = b.see;
  if (b.pose) {
    const T = b.fresh ? b.pose.t : lerp(w.poseT, b.pose.t, t);
    for (let i = 0; i < 3; i++) e[i] = bodyPoseAt(b.pose.keys, T, i + 1);
    vecTo(S.eye, e);
    C.roll = bodyPoseAt(b.pose.keys, T, 6);
    const flat = b.pose.legs ? clamp(bodyPoseAt(b.pose.legs, T, 7), 0, 1) : 0;
    if (flat > 0) C.pitch = Math.max(C.pitch, lerp(-1.45, -0.36, smooth(clamp(flat * 1.6, 0, 1)))); // (your own chin is in the way)
    selfNod(C, b.pose.legs ? 1 - clamp(flat * 2, 0, 1) : b.pose.hold ? 0 : 1); // (08c)
    if (flat > 0) selfHeadUp(C, flat, bodyPoseAt(b.pose.keys, T, 5));
    return C;
  }
  e[0] = S.x;
  e[1] = S.base + lerp(WALK.eye, WALK.eyeLow, S.low);
  e[2] = S.z;
  vecTo(S.eye, e);
  C.roll = 0;
  feelCam(C); // (your steps, starts, stops and landings: 66)
  if (typeof movesCam === "function") movesCam(C);
  selfNod(C); // (looking down, your eyes tip round your neck: 08c)
  return C;
}

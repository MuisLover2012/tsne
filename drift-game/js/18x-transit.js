// ===== transit: a lift ride from any level to any level, as a seamless loading screen =====
// A level with a `lift` block (content/lift-car.js makes one) gets a panel you press with E. The doors shut, the car hums and sways,
// lamps slide past on its walls, the floor counter on the panel ticks from this level's floor to the next one's, the car slows to a
// stop, and the doors open on the next place in the very same car, at the same spot and facing. The screen never goes black.
// It feels like a heavy car on ropes: the doors ease shut, the brake lets go (the car sags a hair), it gathers speed on an S-curve,
// runs, slows on the same curve, bobs on its ropes and settles. Your knees give with every change of speed (a damped spring on your
// eye), the car sways softly on its rails, the motor hums and the shaft rushes louder and higher as it goes faster, and the shaft's
// lamps pass the door gap at the car's speed. The next level is made so that no frame hitches:
//   1. while the car travels, its slow part (the standing and walking poses of the people in its life scenes, the panel's
//      digits) is built a few milliseconds a frame (`transitPrep`: voxPerson answers from a cache), and the car runs on until that is done; the models the
//      next place shows first go to the front of the warm-up queue (03-voxels LAZY), so the doors open on people already made;
//   2. at the stop, when the car stands still behind shut doors, `introGo` builds the map, but its light is baked only round the car
//      at once (06-level BUILD_NEAR) and the rest of the light and the guards' nav grid a few milliseconds a frame (buildMore) before
//      the bell; the doors open only once all of it is done. The picture before and after the swap is the same.
// `INTRO.ride` is the ride in progress and `INTRO.arrive` the doors opening after it (other files read INTRO.ride to know you are
// held in a car). How to give a level a lift, floors, timing: content/README.md "Lifts".
const TRANSIT = {
  shut: 1.4, // seconds for the doors to ease shut
  brake: 0.5, // the brake lets go: the car sags a hair on its ropes before it moves
  acc: 1.7, // seconds to gather full speed (an S-curve: no jolt at either end)
  perFloor: 0.7, // seconds at full speed for each floor on the counter
  minGo: 2.4, // the least a ride travels, in seconds at full speed
  stop: 1.9, // seconds to slow to a halt (the same S-curve)
  settle: 0.75, // the car bobs on its ropes after the stop, smaller and smaller (the bell rings)
  still: 0.25, // standing still after the swap, before the doors open (longer if the next place is not all built yet)
  open: 1.5, // seconds for the doors to ease open
  budget: 5, // milliseconds of building in one frame
  // how the car moves you: yaw (radians) and pitch (buffer rows) of the sway, roll (degrees), heave (how far your eye gives, in cells
  // for each unit of the car's acceleration), tremble (buffer rows of the rails' fine shake at full speed)
  sway: { yaw: 0.004, pitch: 0.55, roll: 0.3, heave: 0.011, tremble: 0.12 },
};
// the poses a person of a life scene shows in plain frames (standing and the walk: 03-voxels GAITS), built one at a time by the
// prep; any other (a run, a crouch) is built the first time it's needed (their sets are lazy: 03-voxels personSet)
const TRANSIT_POSES = ["idle", ...gaitNames("walk")];
const TRANSIT_CACHE = new Map();
// voxPerson answers again from a cache when asked for the same look and pose: the prep builds them ahead, the real level then
// finds them made (a plain call only; a posed head, arms or rig is built as always)
const voxPersonBuild = voxPerson;
voxPerson = function (o, name, arms, head, rig) {
  if (arms || head || rig) return voxPersonBuild(o, name, arms, head, rig);
  const k = JSON.stringify(o) + "|" + name;
  let m = TRANSIT_CACHE.get(k);
  if (!m) TRANSIT_CACHE.set(k, (m = voxPersonBuild(o, name)));
  return m;
};
// the doors of the lift in this level: `lift.doors` (a wide goods lift has several side by side), else the one `lift.door`
function liftDoors() {
  const L = LEVEL.lift;
  return L ? (L.doors || [L.door]).map(d => DOORS[d[1] * MW + d[0]]).filter(Boolean) : [];
}
// open the lift's doors to this much (0 shut, 1 wide)
function liftHold(v) {
  for (const d of liftDoors()) d.hold = v;
}
// the lift's panel prop in this level, shown as the floor digit n (null: a dash) with an arrow ("up", "down", "-" for none)
function transitPanel(n, dir) {
  const p = PROPS.find(q => q.m.startsWith("liftPanel"));
  if (p && typeof liftPanelModel === "function") p.mm = PROP_M[liftPanelModel(n, dir)];
}
// press the panel: the ride starts (the doors shut together) and the next level's slow work is lined up
function transitRide() {
  const L = LEVEL.lift,
    to = LEVELS[L.to];
  if (!to) return void toast("The lift does not move.", 1.6);
  const next = to.lift,
    from = L.floor ?? 5,
    dest = next && next.floor !== undefined ? next.floor : L.dir === "up" ? from + 3 : Math.max(0, from - 4),
    T = { ...TRANSIT, ...(L.ride || {}) },
    n = Math.abs(dest - from),
    go = Math.max(T.minGo, n * T.perFloor); // seconds of travel at full speed
  INTRO.ride = {
    t: 0,
    t0: 0, // when this phase began
    x: P.x,
    y: P.y,
    to: L.to,
    from,
    dest,
    n,
    phase: "shut",
    T,
    go,
    vc: Math.max(1, n) / go, // full speed, in floors a second
    dir: dest >= from ? "up" : "down",
    prep: transitPrep(L.to, from, dest, dest >= from ? "up" : "down"),
    hot: [], // the models the next place shows first: everyone as their scene starts (meshed before the doors open)
    warm: [], // and their steps (meshed too if there is time)
    sw: { a: 0, p: 0 },
    look: transitLook({ ...LEVEL, warm: L.warm0 ?? LEVEL.warm, amb: AMB, gain: LGAIN, air: CUR.air }),
    look1: transitLook(to),
    lamp: 0, // how far the shaft's lamps have slid (in passes)
    v: 0, // the car's speed (1: full speed; below 0 for a moment when it sags or bobs back)
    d: 0, // how far it has gone, in floors
    amp: 0, // how much it sways now (follows the speed)
    eye: 0, // your eye's give (cells) and how fast it moves: a damped spring the car's acceleration pushes
    ev: 0,
  };
  setPrompt(null);
  WARM_HOLD = true; // no model is meshed by the warm-up while you are in the car (the hot ones are, behind still doors: transitWarm)
  sfx("liftDoor", 0.9, { pos: [L.at[0], L.at[1]] });
  transitPanel(from, INTRO.ride.dir);
  transitHush(true);
}
// the slow work of the next level as small steps: the poses of everyone in its life scenes, in a generator (one pose a step)
function* transitPrep(id, from, dest, dir) {
  const keep = LEVEL,
    lvl = LEVELS[id],
    done = new Set(),
    R = INTRO.ride || { hot: [], warm: [] },
    nl = lvl.lift || {};
  // the panel's digits this ride shows, and the next car's own, made and meshed before they are needed
  for (let f = Math.min(from, dest); f <= Math.max(from, dest); f++)
    for (const d of [dir, "-"]) {
      const m = PROP_M[liftPanelModel(f, d)];
      if (m) m.faces;
      yield;
    }
  if (nl.floor !== undefined) PROP_M[liftPanelModel(nl.floor, nl.dir || "-")]?.faces;
  for (const e of LIFE_SETS[lvl.life] || []) {
    let sc = null;
    LEVEL = lvl; // a scene is read against the level it plays in (its people), for this one call only
    try {
      sc = compileScene(e.scene, LIFE_SRC[e.scene]);
    } catch (err) {
      sc = null;
    }
    LEVEL = keep;
    yield;
    for (const a of sc ? Object.values(sc.actors) : []) {
      if (a.ship || a.prop || a.item) continue;
      const look = a.look,
        k = JSON.stringify(look);
      if (!done.has(k)) {
        done.add(k);
        for (const name of TRANSIT_POSES) {
          voxPerson(look, name);
          yield;
        }
      }
      // what sceneWarm (18m-cutscene) does for this actor, a pose a step; the real call then finds it all made
      if (!a.set) a.set = personSet(look, true);
      R.warm.push(a.set.walk0, a.set.walk6); // a walk's steps
      for (const c of a.cues)
        if (c.pose && (ARM_POSES[c.pose] || !a.set[c.pose])) {
          actorModel(a, { pose: c.pose });
          yield;
        }
      R.hot.push(actorModel(a, a.init).m); // as the scene starts
      yield;
    }
  }
}
// run the prep for a few milliseconds; true when it is all done
function transitPrepRun(R) {
  const t0 = performance.now();
  do {
    if (R.prep.next().done) return true;
  } while (performance.now() - t0 < R.T.budget);
  return false;
}
// mesh the models the next place shows first, behind the still, shut doors after the swap, for about this many milliseconds (one model
// can take longer: nothing on the screen moves); true when everyone as they start is done (their steps go on only while there is time)
function transitWarm(R, ms, more) {
  const t0 = performance.now();
  while (R.hot.length && performance.now() - t0 < ms) {
    const m = R.hot.pop();
    if (m) (m.faces, m.lo && m.lo.faces);
  }
  while (more && R.warm.length && performance.now() - t0 < ms) R.warm.pop()?.faces;
  return !R.hot.length;
}
// swap to the next level while the car stands still behind shut doors, and put you in the same place of its car: your spot and your
// eye are carried over from one car to the other (turned if the two cars face different ways)
function transitSwap() {
  const R = INTRO.ride,
    A0 = LEVEL.lift.arrive,
    { a, pitch, cr } = P,
    rx = P.x - A0[0],
    ry = P.y - A0[1],
    ox = P.ex - P.x, // your eye off your feet (a lean): the camera of this very frame is drawn from it
    oy = P.ey - P.y;
  BUILD_NEAR = [...LEVELS[R.to].lift.at, 2.5]; // the car is lit at once, the rest of the level over the next frames (bakeMore)
  introGo(R.to);
  BUILD_NEAR = null;
  const A1 = LEVEL.lift.arrive,
    da = A1[2] - A0[2],
    c = Math.cos(da),
    s = Math.sin(da);
  P.x = A1[0] + rx * c - ry * s;
  P.y = A1[1] + rx * s + ry * c;
  P.ex = P.x + ox * c - oy * s;
  P.ey = P.y + ox * s + oy * c;
  P.a = a + da;
  P.pitch = pitch;
  P.cr = cr;
  R.x = P.x;
  R.y = P.y;
  R.swapped = true;
  liftHold(0);
  for (const d of liftDoors()) d.open = 0;
  transitPanel(R.dest, "-");
  transitHush(true);
  transitWash();
  updLight(); // this frame's light map, which the frame's own update has already passed
  $("toast").style.display = "none";
  emit("lift", { to: R.to });
}
// the car's lamps (kind "shaft", dark by default): the shaft's lamps passing the door gap, one a floor, at the car's speed; they
// fade as the car slows, so none is left lit when it stops
function transitShaft(R, dt) {
  const v = R.v;
  R.lamp += dt * v * R.vc * (R.dir === "down" ? 1 : -1);
  for (const l of DLIGHTS) {
    if (l.k !== "shaft") continue;
    const f = (((R.lamp + (l.ph || 0)) % 1) + 1) % 1;
    l.x = l.a[0] + (l.b[0] - l.a[0]) * f;
    l.y = l.a[1] + (l.b[1] - l.a[1]) * f;
    l.lv = clamp(Math.abs(v) * 3, 0, 1) * Math.sin(Math.PI * f) ** 2 * (l.ph ? 0.6 : 1);
  }
}
// hush (or bring back) the glow of every lamp outside the car, so the halos of the lobby's lamps do not bleed through shut doors
function transitHush(on) {
  const L = LEVEL.lift;
  for (const l of LAMPS) if (Math.hypot(l.x - L.at[0], l.y - L.at[1]) > 2.2) l.off = on;
}
// the level's warm amber wash (`warm`) is eased off while you are in the car: its steel stays steel. So is the floor's mirror sheen
// (13-walkview GLOSS: a level with floor heights has none), so the car's floor looks the same in every level
function transitWash() {
  const L = LEVEL.lift;
  if (!L || !CUR) return;
  const k = clamp((Math.hypot(P.x - L.at[0], P.y - L.at[1]) - 1.2) / 1.4, 0, 1),
    e = k * k * (3 - 2 * k);
  CUR.gloss0 ??= CUR.gloss ?? 0.3;
  CUR.gloss = CUR.gloss0 * e;
  if (LEVEL.warm === undefined) return;
  L.warm0 ??= LEVEL.warm;
  LEVEL.warm = L.warm0 * (0.2 + 0.8 * e);
}
// a number, or a list of numbers (a colour), from a to b by m; null when either is missing
const transitMix = (a, b, m) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * m) : a + (b - a) * m);
// the look of the place round the car (ambient, light gain, haze, warm wash) goes from this level's to the next one's while the car moves, so the
// swap changes nothing you can see: `m` is how far (0 to 1)
function transitMorph(R, m) {
  const a = R.look,
    b = R.look1;
  AMB = transitMix(a.amb, b.amb, m);
  LGAIN = transitMix(a.gain, b.gain, m);
  LEVEL.lift.warm0 = transitMix(a.warm, b.warm, m);
  const air = {};
  for (const k in { ...a.air, ...b.air })
    air[k] = a.air[k] != null && b.air[k] != null ? transitMix(a.air[k], b.air[k], m) : (m < 0.5 ? a.air : b.air)[k];
  CUR.air = air;
}
// the numbers that make a level's look (see transitMorph), from its data, with the defaults the renderer uses
const transitLook = d => ({ amb: d.amb ?? 1, gain: d.gain ?? 1, warm: d.warm ?? 0, air: d.air || {} });
// 0 to 1 with no jump in speed or acceleration at either end (smootherstep): how the car gathers speed and slows, how the doors move
const transitEase = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
// the car's speed this moment of its phase `ph`, `u` seconds in (1: full speed; the sag as the brake lets go and the bob on the ropes
// after the stop dip below 0)
function transitSpeed(R, ph, u) {
  const T = R.T;
  if (ph === "brake") return -0.05 * Math.sin(Math.PI * clamp(u / T.brake, 0, 1));
  if (ph === "acc") return transitEase(u / T.acc);
  if (ph === "run") return 1;
  if (ph === "dec") return 1 - transitEase(u / T.stop);
  if (ph === "settle") return -0.08 * Math.exp(-u / 0.28) * Math.sin(Math.PI * 3 * u) * (1 - clamp(u / T.settle, 0, 1));
  return 0;
}
// how the car moves you this frame: your knees give with its acceleration (a damped spring on your eye height, P.vz, which only a
// vault uses otherwise), it sways softly on its rails as much as it is moving, and the rails tremble at speed. Sway is applied as a
// change since last frame, so turning your head still works
function transitBody(R, dt, v0) {
  const S0 = R.T.sway,
    t = R.t,
    acc = ((R.v - v0) / Math.max(dt, 1e-3)) * (R.dir === "up" ? 1 : -1), // the car's acceleration upward
    w = Math.PI * 2 * 1.3, // the spring: 1.3 bounces a second, damped
    z = 0.4;
  for (let k = 0, h = dt / 2; k < 2; k++) {
    R.ev += (w * w * (-S0.heave * acc - R.eye) - 2 * z * w * R.ev) * h;
    R.eye += R.ev * h;
  }
  const moving = R.phase === "acc" || R.phase === "run" || R.phase === "dec";
  R.amp += ((moving ? 0.25 + 0.75 * R.v : Math.abs(R.v) * 4) - R.amp) * Math.min(1, dt * 2.5);
  const a = R.amp,
    na = a * S0.yaw * (Math.sin(t * 1.9 + 1) + 0.5 * Math.sin(t * 4.3)),
    np =
      a * S0.pitch * (Math.sin(t * 2.6) + 0.4 * Math.sin(t * 6.1 + 2)) + R.v * R.v * S0.tremble * Math.sin(t * 47) + R.eye * 25; // a little nod with the give of your knees
  P.a += na - R.sw.a;
  P.pitch += np - R.sw.p;
  R.sw.a = na;
  R.sw.p = np;
  P.vz = R.eye;
  P.rollKick = a * S0.roll * (Math.sin(t * 1.4 + 0.5) + 0.4 * Math.sin(t * 3.7));
}
// the motor's hum and the rush of air in the shaft, held for the whole ride: louder and higher as the car goes faster (`on` false
// lets it die away; `end` stops it)
function transitHum(R, on, end) {
  try {
    if (!R.hum) {
      if (!on) return;
      sfx("tink", 0); // makes the audio context and its noise
      const C = AC,
        out = C.createGain(),
        motor = C.createOscillator(),
        lp = C.createBiquadFilter(),
        whine = C.createOscillator(),
        wg = C.createGain(),
        air = C.createBufferSource(),
        bp = C.createBiquadFilter(),
        ag = C.createGain();
      motor.type = "sawtooth";
      lp.type = "lowpass";
      lp.frequency.value = 240;
      whine.type = "sine";
      air.buffer = NOISE;
      air.loop = true;
      bp.type = "bandpass";
      bp.Q.value = 0.8;
      out.gain.value = 0;
      wg.gain.value = 0;
      ag.gain.value = 0;
      motor.connect(lp).connect(out);
      whine.connect(wg).connect(out);
      air.connect(bp).connect(ag).connect(out);
      out.connect(C.destination);
      for (const o of [motor, whine, air]) o.start();
      R.hum = { out, motor, lp, whine, wg, bp, ag, all: [motor, whine, air] };
    }
    const H = R.hum,
      t = AC.currentTime,
      v = clamp(Math.abs(R.v), 0, 1),
      k = on ? 0.08 : 0.35;
    if (end) return void (H.out.gain.setTargetAtTime(0, t, 0.2), H.all.forEach(o => o.stop(t + 1.2)), (R.hum = { dead: 1 }));
    if (H.dead) return;
    H.out.gain.setTargetAtTime(on ? 0.05 + 0.07 * v : 0, t, k);
    H.motor.frequency.setTargetAtTime(38 + 30 * v, t, 0.08);
    H.lp.frequency.setTargetAtTime(200 + 260 * v, t, 0.08);
    H.whine.frequency.setTargetAtTime(150 + 330 * v, t, 0.08);
    H.wg.gain.setTargetAtTime(0.05 * v, t, 0.08);
    H.bp.frequency.setTargetAtTime(90 + 300 * v, t, 0.08);
    H.ag.gain.setTargetAtTime(0.15 + 0.85 * v * v, t, 0.08);
  } catch (e) {}
}
// the lift's own sounds: the brake letting go, the car coming to rest, the door motor, the doors meeting, the bell
SFX.liftBrake = (nz, tone) => {
  tone("sine", 70, 42, 0.3, 0.22);
  nz(0.14, 900, 180, 0.1);
};
SFX.liftStop = (nz, tone) => {
  tone("sine", 62, 38, 0.4, 0.26);
  nz(0.22, 1100, 140, 0.12);
  tone("triangle", 310, 300, 0.7, 0.015, 0.05);
};
SFX.liftDoor = nz => {
  nz(1.2, 520, 820, 0.04, "bandpass", 2.5);
  nz(0.3, 2600, 1200, 0.025, "bandpass", 1.2);
};
SFX.liftThud = (nz, tone) => {
  nz(0.12, 600, 120, 0.12);
  tone("sine", 95, 60, 0.14, 0.14);
};
SFX.liftBell = (nz, tone) => {
  tone("sine", 880, 878, 0.9, 0.07);
  tone("sine", 659, 657, 1.2, 0.065, 0.3);
};
// each frame of a ride: the doors ease shut, the brake lets go, the car gathers speed, runs (the counter ticks, lamps pass, the next
// level's slow work goes on; it runs on until that is done), slows, bobs and settles; then the swap, and the rest of the build
// behind the still, shut doors
function rideTick(dt) {
  const R = INTRO.ride,
    L = LEVEL.lift,
    T = R.T,
    at = { pos: [L.at[0], L.at[1]] },
    v0 = R.v;
  R.t += dt;
  let u = R.t - R.t0;
  const next = ph => ((R.phase = ph), (R.t0 = R.t), (u = 0));
  P.x = R.x;
  P.y = R.y; // you stay in the car; you can look about
  P.vx = P.vy = 0;
  // the next level's slow work goes on while the car travels (not while the doors shut: a step can be long, and moving doors show it)
  if (R.phase !== "shut" && R.phase !== "swapped" && !R.ready) R.ready = transitPrepRun(R);
  if (R.phase === "shut") {
    liftHold(1 - transitEase(u / T.shut));
    if (u >= T.shut) (sfx("liftThud", 0.8, at), next("brake"), sfx("liftBrake", 0.9, at));
  } else if (R.phase === "brake" && u >= T.brake) next("acc");
  else if (R.phase === "acc" && u >= T.acc) next("run");
  else if (R.phase === "run" && u >= Math.max(0.3, R.go - (T.acc + T.stop) / 2) && R.ready) next("dec");
  else if (R.phase === "dec" && u >= T.stop) (next("settle"), sfx("liftStop", 0.9, at));
  else if (R.phase === "settle" && u >= 0.4 && !R.bell) ((R.bell = 1), sfx("liftBell", 0.9));
  else if (R.phase === "settle" && u >= T.settle) {
    next("swapped");
    R.v = 0;
    transitMorph(R, 1);
    transitSwap(); // the long frame: the car stands still, nothing on the screen moves
  }
  if (R.phase !== "swapped") R.v = transitSpeed(R, R.phase, u);
  R.d += R.v * R.vc * dt;
  transitBody(R, dt, v0);
  transitShaft(R, dt);
  transitHum(R, R.phase !== "shut" && R.phase !== "swapped");
  if (R.phase === "swapped") {
    const ready = buildMore(T.budget) && transitWarm(R, T.budget * 2, u < T.still);
    if (ready && u > T.still) {
      transitHum(R, false, true);
      P.vz = 0;
      INTRO.ride = null;
      INTRO.arrive = { t: 0 };
    }
    return;
  }
  const D = Math.max(1, R.n);
  transitMorph(R, transitEase(clamp(R.d / D, 0, 1)));
  const late = R.phase === "dec" || R.phase === "settle",
    f = R.from + Math.sign(R.dest - R.from) * Math.min(late ? R.n : Math.max(0, R.n - 1), Math.floor(R.d + 1e-6));
  if (f !== R.shown) {
    if (R.shown !== undefined) sfx("tink", 0.12, at);
    R.shown = f;
    transitPanel(f, R.dir);
  }
}
// arriving: the car stands still (the bell has rung), then the doors ease open on the new place
function arriveTick(dt) {
  const A = INTRO.arrive,
    L = LEVEL.lift,
    T = { ...TRANSIT, ...(L.ride || {}) },
    t1 = 0.1; // the doors begin to open
  A.t += dt;
  if (A.t > t1 && !A.lit) {
    transitPanel(L.floor ?? 5, L.dir || "-"); // the arrow lights again: the way you would go next
    transitHush(false); // the lobby's lamps show as the doors begin to open
    sfx("liftDoor", 0.9, { pos: [L.at[0], L.at[1]] });
    A.lit = true;
  }
  liftHold(transitEase((A.t - t1) / T.open));
  // as the doors open your eye drifts slowly to the view (`lift.look: [turn, pitch]` from where you face), until you move the mouse
  if (L.look && !A.free) {
    if (A.a0 === undefined) ((A.a0 = P.a), (A.p0 = P.pitch));
    if (Math.abs(mdx) + Math.abs(mdy) > 0.5) A.free = true;
    else {
      const e = transitEase((A.t - 1.0) / 2.4);
      P.a = A.a0 + L.look[0] * e;
      P.pitch = A.p0 + L.look[1] * e;
    }
  }
  if (A.t > Math.max(t1 + T.open, L.look ? 3.4 : 0) + 0.1) {
    liftHold(1); // the doors stay open on the new place
    INTRO.arrive = null;
    WARM_HOLD = false;
  }
}
on("tick", d => {
  TRANSIT_WALLED.length && transitUnwall();
  transitWash();
  if (INTRO.ride) rideTick(d.dt);
  else if (INTRO.arrive) arriveTick(d.dt);
  else WARM_HOLD = false; // the ride was called off some other way (18u: the intro skipped or begun again)
});
// the doors' cells are walls while the light is baked (a lamp in the lobby must not paint the car's steel amber); put back at once
let TRANSIT_WALLED = [];
// every level with a lift: two lamps in its car for the ride (kind "shaft": dark until the ride moves them), and the panel to press
on("built", () => {
  TRANSIT_WALLED = []; // (a level built and never walked leaves its list behind)
  const L = LEVEL.lift;
  if (!L) return;
  const f = L.arrive[2],
    [fx, fy] = [Math.cos(f), Math.sin(f)], // toward the door
    ends = s => [L.at[0] + fx * 0.6 - fy * 0.9 * s, L.at[1] + fy * 0.6 + fx * 0.9 * s]; // along the door's width
  for (const i of [0, 1])
    DLIGHTS.push({
      k: "shaft",
      lv: 0,
      x: L.at[0],
      y: L.at[1],
      r: 3.2,
      i: 1.6,
      c: i ? [150, 190, 255] : [255, 205, 140],
      a: ends(-1),
      b: ends(1),
      ph: i * 0.5,
    });
  for (const dx of [0, 1])
    for (const dy of [0, 1]) {
      const i = (Math.floor(L.at[1] - 0.5) + dy) * MW + Math.floor(L.at[0] - 0.5) + dx;
      ((CFL[i] = FLT[0][0]), (CCL[i] = CEILS[0])); // the car's floor and ceiling are the same in every level
    }
  // the wall slab of the door cells round the openings (and over them) is the car's own steel, not the level's walls, so the door
  // wall you look at in the ride is the same in every level (03 wallTex reads this cache first)
  // (and their floor and ceiling are the car's)
  for (const [x, y] of L.doors || [L.door]) {
    for (let f = 0; f < 4; f++) WCACHE[(y * MW + x) * 4 + f] = WTEX.L || WCACHE[(y * MW + x) * 4 + f];
    ((CFL[y * MW + x] = FLT[0][0]), (CCL[y * MW + x] = CEILS[0]));
  }
  for (const [x, y] of L.doors || [L.door]) (TRANSIT_WALLED.push([x, y]), (MAP[y][x] = "#"));
  CUR.things.push({
    get x() {
      return !INTRO.ride && !INTRO.lock ? L.panel[0] : -99;
    },
    y: L.panel[1],
    n: "Lift panel",
    a: () => L.verb || "go " + (LEVELS[L.to] ? "down" : "on"), // the word is the level's (lift.verb: "go down", "go up")
    f: transitRide,
  });
});
// the door cells are doors again (the light is baked: a built level always goes on to a reset or a frame)
function transitUnwall() {
  for (const [x, y] of TRANSIT_WALLED) MAP[y][x] = "D";
  TRANSIT_WALLED = [];
}
on("reset", () => {
  transitUnwall();
  if (!INTRO.ride) WARM_HOLD = false; // a level left or loaded some other way: the warm-up goes on
});

// ===== transit: a lift ride from any level to any level, as a seamless loading screen =====
// A level with a `lift` block (content/lift-car.js makes one) gets a panel you press with E. The doors shut, the car hums and sways,
// lamps slide past on its walls, the floor counter on the panel ticks from this level's floor to the next one's, the car slows to a
// stop, and the doors open on the next place in the very same car, at the same spot and facing. The screen never goes black.
// The next level is made in two parts so that no frame hitches:
//   1. while the car travels, its slow part (every pose of every person in its life scenes) is built a few milliseconds a frame
//      (`transitPrep`: voxPerson answers from a cache, `transitMemo`), and the ride goes on until that is done;
//   2. the one part that cannot be cut up (the map and its light, `introGo`, 100 to 200 ms) is done at the stop, when the car stands
//      still behind shut doors with the sway and the lamps dead: the picture before and after is the same, so the long frame is not seen.
// `INTRO.ride` is the ride in progress and `INTRO.arrive` the doors opening after it (other files read INTRO.ride to know you are
// held in a car). How to give a level a lift, floors, timing: content/README.md "Lifts".
const TRANSIT = {
  shut: 1.0, // seconds for the doors to shut
  perFloor: 0.7, // seconds of travel for each floor on the counter
  minGo: 2.4, // the least a ride travels
  stop: 0.9, // the car slows to a halt
  still: 0.3, // standing still after the swap, before the bell
  budget: 5, // milliseconds of building in one frame
  sway: { pitch: 0.9, yaw: 0.0035 }, // how far the car rocks the view (pitch in buffer rows, yaw in radians)
};
// the poses of a person (03-voxels personSet), built one at a time by the prep
const TRANSIT_POSES = "idle a b aim aimA aimB qa qb aimQa aimQb ra rb rqa rqb rp jump slide crouch crouchAim hands work".split(
  " ",
);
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
// the floor counter at progress u (0 to 1): from this car's floor to the next car's
function transitFloor(R, u) {
  const n = Math.abs(R.dest - R.from);
  return R.from + Math.sign(R.dest - R.from) * Math.min(n, Math.floor(u * n + 1e-6));
}
// press the panel: the ride starts (the doors shut together) and the next level's slow work is lined up
function transitRide() {
  const L = LEVEL.lift,
    to = LEVELS[L.to];
  if (!to) return void toast("The lift does not move.", 1.6);
  const next = to.lift,
    from = L.floor ?? 5,
    dest = next && next.floor !== undefined ? next.floor : L.dir === "up" ? from + 3 : Math.max(0, from - 4),
    T = { ...TRANSIT, ...(L.ride || {}) };
  INTRO.ride = {
    t: 0,
    x: P.x,
    y: P.y,
    to: L.to,
    from,
    dest,
    phase: "shut",
    T,
    go: Math.max(T.minGo, Math.abs(dest - from) * T.perFloor), // how long it travels (longer if the next level is not ready)
    dir: dest >= from ? "up" : "down",
    prep: transitPrep(L.to),
    sw: { a: 0, p: 0 },
    look: transitLook({ ...LEVEL, warm: L.warm0 ?? LEVEL.warm, amb: AMB, gain: LGAIN, air: CUR.air }),
    look1: transitLook(to),
    lamp: 0, // how far the lamps have slid (in passes)
  };
  setPrompt(null);
  sfx("hatch", 0.9, { pos: [L.at[0], L.at[1]] });
  transitPanel(from, INTRO.ride.dir);
  transitHush(true);
}
// the slow work of the next level as small steps: the poses of everyone in its life scenes, in a generator (one pose a step)
function* transitPrep(id) {
  const keep = LEVEL,
    lvl = LEVELS[id],
    done = new Set();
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
      if (!a.set) a.set = personSet(look);
      for (const c of a.cues)
        if (c.pose && (ARM_POSES[c.pose] || !a.set[c.pose])) {
          actorModel(a, { pose: c.pose });
          yield;
        }
      if (a.init.pose !== "idle") actorModel(a, a.init);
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
// swap to the next level while the car stands still behind shut doors, and put you in the same place of its car: your spot and your
// eye are carried over from one car to the other (turned if the two cars face different ways)
function transitSwap() {
  const R = INTRO.ride,
    A0 = LEVEL.lift.arrive,
    { a, pitch, cr } = P,
    rx = P.x - A0[0],
    ry = P.y - A0[1];
  introGo(R.to);
  const A1 = LEVEL.lift.arrive,
    da = A1[2] - A0[2],
    c = Math.cos(da),
    s = Math.sin(da);
  P.x = A1[0] + rx * c - ry * s;
  P.y = A1[1] + rx * s + ry * c;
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
// the car's lamps (kind "shaft", dark by default): they slide along the wall like the shaft's lamps passing a gap; `k` is how fast the car goes (0 to 1)
function transitShaft(R, dt, k) {
  R.lamp += dt * k * 1.3 * (R.dir === "down" ? 1 : -1);
  for (const l of DLIGHTS) {
    if (l.k !== "shaft") continue;
    const f = (((R.lamp + (l.ph || 0)) % 1) + 1) % 1;
    l.x = l.a[0] + (l.b[0] - l.a[0]) * f;
    l.y = l.a[1] + (l.b[1] - l.a[1]) * f;
    l.lv = k * Math.sin(Math.PI * f) ** 2 * (l.ph ? 0.6 : 1);
  }
}
// hush (or bring back) the glow of every lamp outside the car, so the halos of the lobby's lamps do not bleed through shut doors
function transitHush(on) {
  const L = LEVEL.lift;
  for (const l of LAMPS) if (Math.hypot(l.x - L.at[0], l.y - L.at[1]) > 2.2) l.off = on;
}
// the level's warm amber wash (`warm`) is eased off while you are in the car: its steel stays steel
function transitWash() {
  const L = LEVEL.lift;
  if (!L || LEVEL.warm === undefined) return;
  L.warm0 ??= LEVEL.warm;
  const k = clamp((Math.hypot(P.x - L.at[0], P.y - L.at[1]) - 1.2) / 1.4, 0, 1);
  LEVEL.warm = L.warm0 * (0.2 + 0.8 * k * k * (3 - 2 * k));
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
// rock the view: the car's gentle sway, as a change since last frame (so turning your head still works)
function transitSway(R, k) {
  const t = R.t,
    S0 = R.T.sway,
    na = k * S0.yaw * (Math.sin(t * 2.3 + 1) + 0.5 * Math.sin(t * 5.1)),
    np = k * S0.pitch * (Math.sin(t * 3.4) + 0.4 * Math.sin(t * 7.7 + 2));
  P.a += na - R.sw.a;
  P.pitch += np - R.sw.p;
  R.sw.a = na;
  R.sw.p = np;
}
// each frame of a ride: shut, travel (counter, sway, lamps; the next level's slow work goes on), slow to a stop, swap, stand still
function rideTick(dt) {
  const R = INTRO.ride,
    L = LEVEL.lift,
    ease = x => x * x * (3 - 2 * x); // x already in 0..1
  R.t += dt;
  P.x = R.x;
  P.y = R.y; // you stay in the car; you can look about
  P.vx = P.vy = 0;
  if (R.phase !== "settle" && !R.ready) R.ready = transitPrepRun(R);
  if (R.phase === "shut") {
    liftHold(Math.max(0, 1 - R.t / R.T.shut));
    if (R.t > R.T.shut + 0.2) {
      R.phase = "go";
      R.t0 = R.t;
      sfx("clankL", 1, { pos: [L.at[0], L.at[1]] });
    }
  } else if (R.phase === "go") {
    const u = R.t - R.t0,
      k = ease(clamp(u / 0.9, 0, 1)),
      p = Math.min(1, u / R.go);
    transitSway(R, k);
    transitShaft(R, dt, k);
    transitMorph(R, 0.6 * ease(p));
    const f = transitFloor(R, p);
    if (f !== R.shown) {
      R.shown = f;
      transitPanel(f, R.dir);
      if (u > 0.3) sfx("tink", 0.18, { pos: [L.at[0], L.at[1]] });
    }
    if (Math.floor(u * 3) !== Math.floor((u - dt) * 3)) sfx("deck", 0.16 * k, { pos: [L.at[0], L.at[1]] });
    if (u >= R.go && !R.ready)
      R.go = u + 0.5; // not ready yet: the car goes on a little longer
    else if (u >= R.go) {
      R.phase = "stop";
      R.t0 = R.t;
      sfx("clankL", 0.5, { pos: [L.at[0], L.at[1]] });
    }
  } else if (R.phase === "stop") {
    const u = R.t - R.t0,
      k = 1 - ease(clamp(u / R.T.stop, 0, 1));
    transitSway(R, k);
    transitShaft(R, dt, k);
    transitMorph(R, 0.6 + 0.4 * ease(clamp(u / R.T.stop, 0, 1)));
    if (u >= R.T.stop) {
      transitSway(R, 0);
      R.phase = "swapped";
      R.t0 = R.t;
      transitPanel(R.dest, "-");
      transitSwap(); // the long frame: the car stands still, nothing on the screen moves
    }
  } else if (R.phase === "swapped") {
    if (R.t - R.t0 > R.T.still) {
      INTRO.ride = null;
      INTRO.arrive = { t: 0 };
    }
  }
}
// arriving: the car is still, a bell, then the doors slide open on the new place
function arriveTick(dt) {
  const A = INTRO.arrive,
    L = LEVEL.lift;
  A.t += dt;
  if (!A.bell && A.t > 0.3) {
    A.bell = 1;
    sfx("tink", 0.9);
    sfx("hatch", 0.9, { pos: [L.at[0], L.at[1]] });
    transitPanel(L.floor ?? 5, L.dir || "-"); // the arrow lights again: the way you would go next
  }
  if (A.t > 0.6) liftHold(clamp((A.t - 0.6) / 1.2, 0, 1));
  if (A.t > 0.6 && !A.lit) (transitHush(false), (A.lit = true)); // the lobby's lamps show as the doors begin to open
  // as the doors open your eye drifts slowly to the view (`lift.look: [turn, pitch]` from where you face), until you move the mouse
  if (L.look && !A.free) {
    if (A.a0 === undefined) ((A.a0 = P.a), (A.p0 = P.pitch));
    if (Math.abs(mdx) + Math.abs(mdy) > 0.5) A.free = true;
    else {
      const u = clamp((A.t - 1.0) / 2.2, 0, 1),
        e = u * u * (3 - 2 * u);
      P.a = A.a0 + L.look[0] * e;
      P.pitch = A.p0 + L.look[1] * e;
    }
  }
  if (A.t > (L.look ? 3.4 : 2.2)) {
    liftHold(1); // the doors stay open on the new place
    INTRO.arrive = null;
  }
}
on("tick", d => {
  TRANSIT_WALLED.length && transitUnwall();
  transitWash();
  if (INTRO.ride) rideTick(d.dt);
  else if (INTRO.arrive) arriveTick(d.dt);
});
// the doors' cells are walls while the light is baked (a lamp in the lobby must not paint the car's steel amber); put back at once
let TRANSIT_WALLED = [];
// every level with a lift: two lamps in its car for the ride (kind "shaft": dark until the ride moves them), and the panel to press
on("built", () => {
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
on("reset", transitUnwall);

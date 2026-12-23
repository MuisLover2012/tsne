// ===== takedowns in first person: your own arms do the whole grab =====
// The rules are 13b's and 13l's (who, how long, noise, the kill's moment); this is only the picture. You step in behind
// them (your eye just off their neck), one forearm goes across their throat and the other hand takes the back of their
// head; they are pulled back against you and fight; then you sink with them and lay them down on their side (the fall
// is 13r's "lowered", or "snapped" for a quick one). Your arms are drawn in the world, depth-tested against them, on
// points taken from their body's own voxels. Third person keeps 13l's side camera; a killcam (18q) keeps its own.

// the numbers: the picture only. Distances in cells (1 cell is about 2.27 m), from their neck
const TAKE = {
  in: 0.2, // seconds to step in
  back: 0.33, // your eye behind their neck,
  side: 0.15, // off to one side of it
  up: 0.16, // and above it
  turn: 0.14, // how far you look back in toward them (radians)
  look: -0.3, // and down over their shoulder (slope)
  neck: 0.125, // the neck, this far under the top of their head
  lower: { dur: 1, out: 0.72 }, // a choke: letting him down, and when your eye starts back
  quick: { dur: 0.8, out: 0.56 }, // a quick one: grab, twist, down
  sink: 0.2, // the most your eye goes down with him
  fly: 0.25, // losing him: seconds from your own eyes to watching the throw
  hurtOut: 0.15, // letting go when you move or are hit
  heavy: 1.8, // how much more a heavy throws your view about
  jab: 1.1, // and how often their elbow finds you (seconds): your view is knocked back
  rustle: 0.45, // cloth and scuffing, this often while they still fight
  stand: 0.17, // third person: how far behind them you do a quick one
  room: 0.6, // the least room beside them to lay them down on their side (cells)
  touch: 0.007, // your palm is never further from them than this while you have hold (cells: 1.6 cm)
  squat: [0, 3, 6, 9], // and the steps your own body sinks by, laying them down (plan voxels)
  lowArms: [
    [-9, 3, 32],
    [-3.5, 11, 24],
    [9, 3, 32],
    [3.5, 11, 24],
  ], // your arms at the bottom of it (voxel person rows)
};
// your two arms' segments, in the hands' voxels (HVOX): forearm, upper arm and its run on out of sight, and radius
const TAKE_ARM = { fore: 40, upper: 120, r: [6, 4.6, 7, 6.2] };
// their body as it's drawn now: a guard, or one of the market's people (13j)
const takeBody = e => (e.role ? personBody(e) : enemyBody(e));
const TD = { on: false, e: null, t: 0, kind: "", w: 0, side: 1, from: null, held: null, pts: null, last: null, hp: 0, at: null };

// ---- their body, as points to take hold of ----
// the middle of the head and the back of it, the neck and the upper chest, in a model's grid (kept on the model)
function takePoints(m) {
  if (m.take) return m.take;
  const p = bodyVoxels(m),
    X = m.X / 2;
  let top = 0;
  for (let i = 2; i < p.length; i += 3) top = Math.max(top, p[i]);
  const band = (lo, hi) => {
    let x = 0,
      y = 0,
      z = 0,
      n = 0,
      back = 1e9;
    for (let i = 0; i < p.length; i += 3) {
      const h = (top - p[i + 2]) * m.s;
      if (h < lo || h > hi || Math.abs(p[i] - X) * m.s > 0.07) continue;
      ((x += p[i]), (y += p[i + 1]), (z += p[i + 2]), n++);
      back = Math.min(back, p[i + 1]);
    }
    n = n || 1;
    return { c: [x / n, y / n, z / n], back };
  };
  const head = band(0, 0.11),
    chest = band(0.17, 0.3);
  return (m.take = {
    head: head.c,
    crown: [head.c[0], head.back, head.c[2]], // the back of the head
    neck: [X, head.c[1], top - TAKE.neck / m.s],
    chest: chest.c,
  });
}
// those points in the world, for a body as it is drawn now (b: enemyBody), with its facing and right hand directions
function takeWorld(b) {
  const P0 = takePoints(b.m),
    { ax, ay, az, o } = voxAxes(b.m, b.x, b.y, b.fa, b.oz, b.lean),
    out = { F: [Math.cos(b.fa), Math.sin(b.fa), 0], R: [-Math.sin(b.fa), Math.cos(b.fa), 0] };
  for (const [k, [u, v, t]] of Object.entries(P0)) out[k] = [0, 1, 2].map(i => o[i] + ax[i] * u + ay[i] * v + az[i] * t);
  return out;
}
// a point from another: f ahead, r right, z up (cells), by a body's directions
const takeAt = (W0, p, f, r, z = 0) => [p[0] + W0.F[0] * f + W0.R[0] * r, p[1] + W0.F[1] * f + W0.R[1] * r, p[2] + z];

// ---- the start ----
// called each frame you hold someone (13l): step in from where you both stood, and keep what the fall starts from
function takedownHeld(e) {
  const u = smooth01(Math.min(1, GRAB.t / TAKE.in)),
    S0 = TD.from;
  e.x = S0.x + (e.x - S0.x) * u;
  e.y = S0.y + (e.y - S0.y) * u;
  e.fa = S0.fa + angDiff(S0.fa, e.fa) * u;
  P.a = S0.look + angDiff(S0.look, TD.a) * u; // and you turn square to their back
  TD.held = e.holdM;
  TD.lean = takeBody(e).lean;
  TD.lift = e.lift || 0;
  const fight = (1 - GRAB.grip) * smooth01(Math.min(1, (STRUGGLE.len - GRAB.t) / 0.9));
  if (GRAB.t >= TD.rustle && fight > 0.1) {
    sfx("rustle", 0.45 * fight);
    TD.rustle = GRAB.t + TAKE.rustle;
  }
}
// a takedown begins on e: where they stood, which side you take them from (the side there is no wall to lay them on)
function takedownBegin(e, kind) {
  const a = GRAB.on ? GRAB.a : Math.atan2(e.y - P.y, e.x - P.x),
    room = s => fallRoom(e, Math.cos(a - (s * Math.PI) / 2), Math.sin(a - (s * Math.PI) / 2)),
    side = room(1) >= Math.min(0.85, room(-1)) ? 1 : -1;
  Object.assign(TD, {
    on: true,
    e,
    kind,
    t: 0,
    w: 0,
    side,
    a,
    held: null,
    rustle: TAKE.rustle,
    lean: null,
    hp: S.hp,
    go: null,
    at: [P.x, P.y],
  });
  TD.from = { x: e.x, y: e.y, fa: e.fa ?? a, look: P.a };
  P.pitch = 0;
  if (kind === "choke") warmTakedown(e); // (a quick one has no spare time: its models are made as it goes)
  if (TPV) for (const n of TAKE.squat.keys()) warmLater(() => takedownModel(n), true);
}
// the models their way down uses, made in spare time
function warmTakedown(e) {
  const v = e.vox || EV;
  for (const style of ["lowered", "snapped"])
    for (const k of FALLS[style]) {
      // (the fine mesh too, so what's this close to your eye isn't the rough one)
      if (k[1])
        for (const end of k[1].endsWith("*") ? ["Side", "Front"] : [""])
          for (const tail of ["", "~"]) warmLater(() => sharpFall(v, k[1].replace("*", end) + tail), true);
    }
}
// a fall model with its fine mesh made: returns the faces (a warm job)
function sharpFall(v, key) {
  const m = fallModel(v, key);
  m.sharp = true;
  return m.faces;
}
// they have been taken down (13b): lay them down where you hold them, not thrown about
on("downed", ({ who: e }) => {
  if (KC.on) return void (TD.on = false);
  const quick = !TD.on || TD.e !== e || TD.kind !== "choke";
  if (quick) takedownBegin(e, "quick");
  P.a = TD.a; // square to their back
  const style = quick ? "snapped" : "lowered",
    fa = quick ? TD.a : (e.fa ?? TD.a),
    beside = TD.a - (TD.side * Math.PI) / 2,
    room = a => fallRoom(e, Math.cos(a), Math.sin(a)),
    // down to the side you aren't on; in a narrow way, on their face along it
    ahead = room(beside) < TAKE.room && room(TD.a) > room(beside),
    d = ahead ? TD.a : beside,
    keys = FALLS[style];
  e.fa = fa;
  e.ddx = Math.cos(d);
  e.ddy = Math.sin(d);
  e.kvx = e.kvy = 0;
  e.fl = 0; // (the sway of your grip is in the fall's own start, not a flinch on top)
  e.fall = {
    style,
    end: ahead ? "Front" : "Side",
    to: angDiff(d, fa),
    flip: TD.side < 0,
    alt: false,
    tip: 0.99,
    pace: 1,
    skew: 0,
    room: 0,
    from: (!quick && TD.held) || (e.vox || EV).idle,
    lean0: (!quick && TD.lean) || [0, 0],
    lift0: (!quick && TD.lift) || 0,
    turnFrom: quick ? TD.from.fa : null,
    dur: keys[keys.length - 1][0],
  };
  Object.assign(TD, { kind: quick ? "quick" : "down", t: 0, hp: S.hp, go: null });
});

// ---- the camera ----
// after you've let go (moved, hit): what is left of it, 1 to 0
const takedownLeft = () => (TD.go == null ? 1 : 1 - smooth01(clamp((TD.t - TD.go) / TAKE.hurtOut, 0, 1)));
// how much of the picture is the takedown's own (0: your eyes as they are), this frame
function takedownWeight() {
  if (TD.kind === "choke") return GRAB.on ? smooth01(Math.min(1, GRAB.t / TAKE.in)) : 0;
  const T = TD.kind === "quick" ? TAKE.quick : TAKE.lower,
    come = TD.kind === "quick" ? smooth01(Math.min(1, TD.t / 0.16)) : 1;
  return come * (1 - smooth01(clamp((TD.t - T.out) / (T.dur - T.out), 0, 1))) * takedownLeft();
}
// keep the takedown's clock, and let go cleanly: it's over, or you moved, were hit, or took hold of someone else
function takedownClock() {
  if (!TD.on) return;
  if (TD.kind === "choke") {
    if (!GRAB.on) TD.on = false;
    return;
  }
  const T = TD.kind === "quick" ? TAKE.quick : TAKE.lower,
    broke = Math.hypot(P.x - TD.at[0], P.y - TD.at[1]) > 0.1 || S.hp < TD.hp || GRAB.on;
  TD.t += FDT;
  if (broke && TD.go == null) TD.go = TD.t;
  if (TD.t >= T.dur || takedownLeft() <= 0 || KC.on) TD.on = false;
}
// the shot from your own eyes, behind their neck: { x, y, a, h, sl } and the points your hands take
function takedownShot() {
  const e = TD.e,
    b = takeBody(e),
    W0 = takeWorld(b),
    s = TD.side,
    down = TD.kind !== "choke",
    // they're held: your eye follows their neck. Going down: it stays by where they stood, and sinks after the head
    N = down && TD.neck ? TD.neck : W0.neck,
    F = [Math.cos(TD.a), Math.sin(TD.a), 0],
    S0 = { F, R: [-F[1], F[0], 0] },
    drop = down ? Math.min(TAKE.sink, Math.max(0, N[2] - W0.head[2]) * 0.45) : 0,
    g = GRAB,
    w = e.heavy ? TAKE.heavy : 1,
    fight = down || !g.sway ? 0 : (1 - g.grip) * smooth01(Math.min(1, (STRUGGLE.len - g.t) / 0.9)),
    sway = Math.sin(g.t * (e.heavy ? 6 : 10)) * fight * w * SET.motion,
    breathe = Math.sin(TIME * (down ? 2 : 5)) * 0.004 * SET.motion,
    jab = e.heavy && fight ? Math.exp(-7 * (g.t % TAKE.jab)) * fight * SET.motion : 0; // a heavy's elbow
  if (!down) TD.neck = W0.neck.slice();
  let back = TAKE.back + (down ? drop * 0.35 : 0) + jab * 0.07,
    side = TAKE.side * s + sway * 0.022,
    q = takeAt(S0, N, -back, side, TAKE.up - drop + breathe - Math.abs(sway) * 0.016 - jab * 0.04);
  for (; back > 0.04 && (solid(q[0], q[1]) || !los(N[0], N[1], q[0], q[1])); back -= 0.02)
    q = takeAt(S0, N, -back, side * 0.5, TAKE.up - drop);
  const h = Math.min(q[2], ceilAt(q[0], q[1]) - 0.08),
    // you look over their shoulder; going down, your eyes go after their head
    k = down ? smooth01(Math.min(1, TD.t / (TD.kind === "quick" ? 0.3 : 0.45))) : 0,
    hx = W0.head[0] - q[0],
    hy = W0.head[1] - q[1],
    yaw = TD.a - s * TAKE.turn + sway * 0.05 + s * jab * 0.12,
    a = yaw + clamp(angDiff(yaw, Math.atan2(hy, hx)), -0.8, 0.8) * k * 0.9,
    sl = TAKE.look + (Math.max(-1.3, (W0.head[2] - h) / Math.max(0.25, Math.hypot(hx, hy))) - TAKE.look) * k * 0.9;
  return { x: q[0], y: q[1], h, a, sl, W: W0 };
}
// the camera while you take someone down (13-walkview): returns how far into the shot (0: your own eyes)
function takedownCam(cam) {
  takedownClock();
  if (TPV) return takedownSide(cam);
  if (GRAB.on && GRAB.ph !== "hold" && GRAB.ph !== "win") return takedownThrown(cam);
  if (!TD.on) return 0;
  const k = takedownWeight(),
    q = takedownShot();
  takedownMix(cam, q, k);
  TD.pts = q.W;
  TD.w = k;
  TD.last = { x: cam.x, y: cam.y, a: cam.a, h: cam.h, zm: cam.zm, sl: cam.sl };
  if (GRAB.on && GRAB.light) Object.assign(GRAB.light, { x: q.x, y: q.y, lv: 0.3 * k });
  return Math.max(0.001, k);
}
// the camera cam moved k of the way to the shot q
function takedownMix(cam, q, k) {
  const sl = cam.sl || 0;
  cam.x += (q.x - cam.x) * k;
  cam.y += (q.y - cam.y) * k;
  cam.h += (q.h - cam.h) * k;
  cam.a += angDiff(cam.a, q.a) * k;
  cam.sl = sl + (q.sl - sl) * k;
}
// they threw you off: from your own eyes out to the side view, with no cut
function takedownThrown(cam) {
  TD.on = false;
  const u = GRAB.ph === "fly" ? smooth01(Math.min(1, GRAB.pt / TAKE.fly)) : 1,
    mine = TD.last,
    spin = GRAB.ph === "fly" ? smooth01(Math.min(1, GRAB.pt / 0.35)) : 1;
  if (spin < 1) GRAB.e.fa = GRAB.a + Math.PI * spin; // they turn round on you, not all at once
  const tk = struggleCam(cam);
  if (u < 1 && mine) {
    const side = { x: cam.x, y: cam.y, a: cam.a, h: cam.h, sl: cam.sl };
    Object.assign(cam, mine);
    takedownMix(cam, side, u);
  }
  return tk;
}
// third person: 13l's side camera, eased back to your shoulder when it lets go
function takedownSide(cam) {
  if (GRAB.on) {
    const tk = struggleCam(cam);
    TD.last = { x: cam.x, y: cam.y, a: cam.a, h: cam.h, zm: cam.zm, sl: cam.sl, t: TIME };
    return tk;
  }
  const L = TD.last,
    k = L && L.t ? 1 - smooth01((TIME - L.t) / 0.45) : 0;
  if (k <= 0 || k > 1) return 0;
  takedownMix(cam, L, k);
  cam.zm += (L.zm - cam.zm) * k;
  return k;
}
// third person, once they're taken down: your body steps in and sinks with them, then stands (same pose as the grab)
function takedownBody() {
  const T = TD.kind === "quick" ? TAKE.quick : TAKE.lower,
    come = smooth01(Math.min(1, TD.t / 0.16)),
    stay = 1 - smooth01(clamp((TD.t - T.out) / (T.dur - T.out), 0, 1)),
    sink = smooth01(clamp((TD.t - 0.1) / 0.35, 0, 1)) * stay,
    S0 = TD.from,
    k = come * stay;
  const m = GRAB.poses["down" + Math.round(sink * (TAKE.squat.length - 1))]; // (made in spare time: never mid-move)
  if (stay <= 0.05 || !m) return playerBody();
  const x = TD.kind === "quick" ? P.x + (S0.x - Math.cos(TD.a) * TAKE.stand - P.x) * k : P.x,
    y = TD.kind === "quick" ? P.y + (S0.y - Math.sin(TD.a) * TAKE.stand - P.y) * k : P.y;
  return { x, y, fa: TD.a, m, oz: 0, lean: [0, 0] };
}
// your arms round someone, sunk by step n (one model a step, kept)
function takedownModel(n) {
  const k = "down" + n;
  const u = n / (TAKE.squat.length - 1), // and your arms come down with them
    arms = ARM_POSES.choke.map((p, i) => vMix(p, TAKE.lowArms[i], u));
  return (GRAB.poses[k] =
    GRAB.poses[k] || voxPerson({ ...myLook(), belt: 15, cy: {} }, "choke", arms, undefined, { squat: TAKE.squat[n] }));
}
// is your own body drawn? Not while it's your own eyes in the grab (only your arms, takedownHands)
const takedownSeesBody = () =>
  TPV || (GRAB.ph !== "hold" && GRAB.ph !== "win" && (GRAB.ph !== "fly" || GRAB.pt > TAKE.fly * 0.5));

// ---- your arms ----
// a sleeve from y = 0 to len, r0 thick at the start and r1 at the end; glove: from this far along, your glove
function takeLimb(lk, len, r0, r1, glove) {
  const key = `take:${len}:${r0}:${glove}:${lk.glove ?? lk.skin}:${lk.suit}`;
  return handCached(key, 17, len + 1, 17, set => {
    const sk = lk.glove ?? lk.skin,
      sl = lk.suit ?? 9,
      dim = NEXT[sl];
    for (let y = 0; y <= len; y++) {
      const t = y / len,
        cuff = glove < 1 && t > glove - 0.12 && t <= glove,
        crease = t < glove - 0.12 && y % 9 < 2,
        r = r0 + (r1 - r0) * t + (cuff ? 1 : crease ? -0.8 : 0);
      for (let d = -Math.floor(r); d <= r; d++) {
        const w = Math.round(Math.sqrt(r * r - d * d)),
          c = t > glove ? (y % 7 === 5 ? NEXT[sk] : sk) : cuff ? 15 : crease ? NEXT[dim] : dim;
        set(8 - w, 8 + w, y, y, 8 + d, 8 + d, c);
        if (d > r - 2.5 && c === dim) set(7, 9, y, y, 8 + d, 8 + d, sl);
      }
    }
  });
}
// view axes for a thing lying along d (view space [forward, right, up]), its top kept toward up
function takeAxes(d, up = [0, 0, 1]) {
  const f = unit3(d),
    r = unit3(cross(up, f)),
    u = cross(f, r);
  return [r, f, u].map(v => v.map(c => c * HVOX));
}
// w moved (by k of the way) so the palm, at w + ahead, is no further than TAKE.touch from the nearest of their voxels p
function takeStick(p, w, ahead, k) {
  let best = 1e9,
    at = 0;
  const q = vAdd(w, ahead);
  for (let i = 0; i < p.length; i += 3) {
    const d = (p[i] - q[0]) ** 2 + (p[i + 1] - q[1]) ** 2 + (p[i + 2] - q[2]) ** 2;
    if (d < best) ((best = d), (at = i));
  }
  best = Math.sqrt(best);
  if (best <= TAKE.touch) return w;
  const u = k * (1 - TAKE.touch / best);
  return [w[0] + (p[at] - q[0]) * u, w[1] + (p[at + 1] - q[1]) * u, w[2] + (p[at + 2] - q[2]) * u];
}
// one arm: the wrist at w, the forearm back toward the elbow's pole, the upper arm on out of sight toward your shoulder;
// the hand beyond the wrist along dir, its back toward top. Returns the world points (for checks)
function takeArm(lk, side, w0, pole, shoulder, shape, dir, top, l, p, k) {
  const dn = (a, b) => unit3([b[0] - a[0], b[1] - a[1], b[2] - a[2]]),
    step = (p, d, n) => [p[0] + d[0] * n, p[1] + d[1] * n, p[2] + d[2] * n],
    w = takeStick(p, w0, step([0, 0, 0], unit3(dir), 7 * HVOX), k), // the palm on them, not beside them
    el = step(w, dn(w, pole), TAKE_ARM.fore * HVOX),
    sh = step(el, dn(el, shoulder), TAKE_ARM.upper * HVOX),
    view = p => {
      const dx = p[0] - CX,
        dy = p[1] - CY;
      return [dx * DX + dy * DY, dy * DX - dx * DY, p[2] - CHt];
    },
    [r0, r1, r2, r3] = TAKE_ARM.r,
    piece = (m, a, b) => drawHeld(Object.assign(m, { pivot: [8, 0, 8] }), view(a), takeAxes(vSub(view(b), view(a))), l);
  piece(takeLimb(lk, TAKE_ARM.upper, r2, r3, 1), sh, el);
  piece(takeLimb(lk, TAKE_ARM.fore, r0, r1, 0.82), el, w);
  const hand = handShape(lk, side, shape),
    ahead = vSub(view(step(w, unit3(dir), 0.1)), view(w)),
    crown = vSub(view(step(w, unit3(top), 0.1)), view(w));
  drawHeld(hand, view(w), takeAxes(ahead, unit3(crown)), l);
  return { w, el, sh, palm: step(w, unit3(dir), 7 * HVOX) };
}
// your arms in the grab, on their body: the forearm across the throat and the other hand on the back of the head; going
// down, that hand goes to the chest as they roll, and both come away as you get up
function takedownHands() {
  if (!TD.on || TPV || !TD.pts || TD.w <= 0 || CUT.on || KC.on) return;
  const W0 = TD.pts,
    s = TD.side,
    lk = armLook(),
    F = [Math.cos(TD.a), Math.sin(TD.a), 0],
    S0 = { F, R: [-F[1], F[0], 0] },
    eye = [CX, CY, CHt],
    T = TD.kind === "quick" ? TAKE.quick : TAKE.lower,
    down = TD.kind !== "choke",
    // how far the arms are on them: up from below at the start, away again at the end
    on0 =
      (down
        ? (TD.kind === "quick" ? smooth01(Math.min(1, TD.t / 0.14)) : 1) *
          (1 - smooth01(clamp((TD.t - T.out + 0.05) / 0.25, 0, 1)))
        : smooth01(Math.min(1, GRAB.t / TAKE.in))) * takedownLeft(),
    squeeze = !down && GRAB.ph === "win" ? 0.008 : !down && GRAB.sway ? 0.004 * GRAB.grip : 0,
    // a quick one twists the head; laying down, the right hand slides from the throat to the chest
    twist = TD.kind === "quick" ? smooth01(clamp((TD.t - 0.16) / 0.1, 0, 1)) : 0,
    chest = down ? smooth01(clamp((TD.t - 0.3) / 0.25, 0, 1)) : 0,
    mix = (a, b, u) => vMix(a, b, u),
    away = (p, r) => mix(takeAt(S0, eye, 0.12, r, -0.2), p, on0),
    l = Math.min(1, handLight(W0.neck[0], W0.neck[1], 0.3) + 0.05);
  // the arm across the throat: its wrist just past the far side of the neck, the elbow out on your side
  const throat = takeAt(W0, W0.neck, 0.056 - squeeze, -0.05 * s - twist * 0.03 * s, -0.012),
    onChest = takeAt(W0, W0.chest, 0.06, -0.02 * s, 0.03),
    wA = away(mix(throat, onChest, chest), 0.1 * s),
    poleA = mix(takeAt(W0, W0.neck, 0.05, 0.11 * s, -0.02), takeAt(S0, eye, 0.04, 0.14 * s, -0.13), chest),
    across = mix(
      W0.R.map(v => -v * s),
      W0.F,
      chest,
    );
  // the other hand: on the back of the head (turning it, in a quick one)
  const behind = takeAt(W0, W0.crown, -0.02 + squeeze, -0.012 * s - twist * 0.05 * s, -0.035),
    wB = away(behind, -0.1 * s),
    poleB = takeAt(S0, eye, 0.07, -0.15 * s, -0.12),
    upB = [W0.F[0] * 0.15, W0.F[1] * 0.15, 1];
  const shoulder = r => takeAt(S0, eye, 0.09, r * 1.5, -0.4),
    pts = bodyPoints(takeBody(TD.e)),
    k = on0 * on0 * on0, // (only once they're really on them)
    A = takeArm(lk, s, wA, poleA, shoulder(0.13 * s), "fist", across, [0, 0, 1], l, pts, k),
    B = takeArm(
      lk,
      -s,
      wB,
      poleB,
      shoulder(-0.13 * s),
      "open",
      upB,
      W0.F.map(v => -v),
      l,
      pts,
      k,
    );
  TD.arms = { A, B, on: on0 };
}
on("hands", takedownHands);
on("reset", () => Object.assign(TD, { on: false, e: null, last: null, pts: null, neck: null, arms: null }));

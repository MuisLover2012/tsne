// ===== docking: the runner lines up and locks on, seen from outside =====
// Docking at the station or coming alongside a crippled ship to board it plays a short shot from outside the runner
// before the deck or the boarding level: the camera pulls out, the autopilot swings the runner round and lines it up,
// cold-gas thrusters puff it in on small corrections, it slows to a crawl, the docking collar reaches out from its
// belly hatch (to a hulk) or the dock's clamps close on its stern (at the station), amber lamps go green, a clank and a
// shudder, a hiss of air: hard seal. Then the screen goes dark and what docking does happens (`done`).
// Any key that uses (E, Space, A or B) skips it. At a hulk the runner settles over its back, so the wings clear.
// Phases, in seconds from the start: swing round and close in to the standoff, the slow last metres, the collar, the
// clamps and the fade.
// Leaving a berth ("launch": the Holdfast's, at the start of the ambush flight) is the same shot played the other way:
// the clamps open, the runner eases out, swings onto the lane and lights her drive (DOCK.burn), and the camera settles
// into the chase view over `DOCK.settle` s. The berth and the lane are data (`launchStart`, content/ambush.js).
const DOCK = {
  swing: 3.4, // to the standoff point, lined up
  creep: 2.2, // the last metres
  reach: 0.9, // the collar going out
  seal: 1.5, // the clamps, the hiss, the fade
  standoff: 4.5, // how far off the port the runner lines up before creeping in
  gap: 0.9, // the collar's length, hatch to hulk
  belly: [-0.6, 0, -0.5], // the runner's belly hatch, where the collar comes out (its own frame)
  burn: 1.1, // leaving: the drive lit, the runner pulling away down the lane (real seconds)
  outRate: 1.7, // leaving: the shot runs this much faster than a docking (it is about 5 s, not 8)
  settle: 1, // leaving: the camera easing from the shot into the chase view
  cam: { hulk: [3, 8, 0.6], station: [2.5, 7, 2.6], launch: [16, -6, 4] }, // where the camera hangs for the shot: along the runner's nose, its right, up
};
const DKS = {
  on: false,
  t: 0,
  kind: "",
  tgt: null,
  done: null,
  from: null,
  at: null,
  stand: null,
  view: "chase",
  puffT: 0,
  step: 0,
  bt: 0, // leaving: seconds of burn so far
  dir: 1, // 1 docking, -1 leaving a berth (the same shot, backwards)
  lane: null, // leaving: where the runner ends up and how fast (launchStart)
};
// does this shot end with her stern in clamps (the station, a berth) rather than a collar on a hulk's back
const sternDock = () => DKS.kind !== "hulk";
const dockEnd = () => DOCK.swing + DOCK.creep + DOCK.reach + DOCK.seal;
// smooth in and out (0..1)
const easeIO = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

// ---- the plan: where the runner ends up ----
// the runner's last pose for this dock: at the station stern-first into the collar (where it sits docked, 17d); at a
// hulk over its back, parallel to it, the belly hatch the collar's length above the hulk's spine (so the wings clear).
// n: the way the runner comes in from (away from the port)
function dockPose(kind, h) {
  if (kind === "launch") {
    const B = basis3(h.yaw, 0); // her stern in the clamps, the nose out
    return { p: h.at.slice(), B, n: B.f.slice() };
  }
  if (kind === "station") {
    const B = basis3(0, 0),
      p = [SHIP.dock[0] - 2, SHIP.dock[1], SHIP.dock[2]];
    return { p, B, n: [1, 0, 0] };
  }
  const B = { f: h.B.f.slice(), u: h.B.u.slice(), r: h.B.r.slice() },
    top = Math.max(...h.M.boxes.filter(b => !b[7] && b[3] - b[2] > 0.5).map(b => b[5])), // the top of its spine
    p = toWorld([h.x, h.y, h.z], h.B, [-DOCK.belly[0], 0, top + DOCK.gap - DOCK.belly[2]]);
  return { p, B, n: B.u.slice() };
}
// start docking: freeze the controls, take the camera out, line up the plan
function dockStart(kind, h, done) {
  const to = dockPose(kind, h),
    stand = to.p.map((v, i) => v + to.n[i] * DOCK.standoff);
  Object.assign(DKS, {
    on: true,
    t: 0,
    kind,
    tgt: kind === "launch" ? null : h,
    done,
    to,
    stand,
    from: { p: [SH.x, SH.y, SH.z], B: { f: SH.B.f.slice(), u: SH.B.u.slice(), r: SH.B.r.slice() } },
    view: SH.view,
    puffT: 0,
    step: 0,
    bt: 0,
    dir: kind === "launch" ? -1 : 1,
    lane: kind === "launch" ? h.lane : null,
  });
  if (kind === "launch") DKS.from = { p: h.lane.at.slice(), B: basis3(h.lane.yaw, 0) }; // where the swing ends
  if (h && kind !== "launch") Object.assign(h, { vx: 0, vy: 0, vz: 0, spin: [0, 0], flash: 0 }); // your grapple line catches the hulk's drift and tumble
  SH.view = "chase";
  SH.thr = 0;
  setPrompt(null);
  sfx("thrust", 0.4);
  if (kind !== "launch") toast(kind === "station" ? "Autopilot. Lining up with the dock." : "Autopilot. Coming alongside.", 2.5);
}
// leave a berth: h = { at: [x, y, z] and yaw: where she sits with her stern in the clamps, lane: { at, yaw, speed }: where
// the shot ends and how fast she is going then }; done runs when you have the stick
function launchStart(h, done) {
  SF.camBlend = null;
  [SH.x, SH.y, SH.z] = h.at;
  SH.B = basis3(h.yaw, 0);
  SH.vx = SH.vy = SH.vz = 0;
  SH.bank = 0;
  dockStart("launch", h, done);
}
// a pose between two: the place along a straight line, the nose and the top turned between theirs
function dockBlend(a, b, k) {
  const L = (x, y) => x.map((v, i) => v + (y[i] - v) * k);
  return { p: L(a.p, b.p), B: squareUp({ f: L(a.B.f, b.B.f), u: L(a.B.u, b.B.u), r: [0, 0, 0] }) };
}

// ---- each frame ----
// the autopilot's work this frame: where the runner is, its thrusters, the collar and clamps, the sounds; at the end, done
function dockTick(dt) {
  DKS.t += dt * (DKS.dir < 0 ? DOCK.outRate : 1);
  if (DKS.dir < 0 && DKS.t >= dockEnd()) DKS.bt += dt; // real seconds of the burn
  const end = dockEnd(),
    out = DKS.dir < 0,
    t = out ? end - Math.min(DKS.t, end) : DKS.t, // leaving plays the docking backwards
    burn = out ? DKS.bt : 0,
    S1 = DOCK.swing,
    S2 = S1 + DOCK.creep,
    S3 = S2 + DOCK.reach,
    stand = { p: DKS.stand, B: DKS.to.B };
  if (keyOnce("KeyE") || keyOnce("Space") || PAD.b[0] || PAD.b[1]) DKS.t = Math.max(DKS.t, end); // skip
  if (DKS.tgt) hulkTick(DKS.tgt, dt); // still smoking (17e), held still by the grapple
  const pose = t < S1 ? dockBlend(DKS.from, stand, easeIO(t / S1)) : dockBlend(stand, DKS.to, easeIO((t - S1) / DOCK.creep)),
    was = [SH.x, SH.y, SH.z];
  if (burn > 0) {
    // the drive lit: she pulls away along the lane, up to speed over DOCK.burn s
    const k = Math.min(1, burn / DOCK.burn),
      go = DKS.lane.speed * (burn <= DOCK.burn ? (burn * k) / 2 : burn - DOCK.burn / 2); // metres since the burn began
    pose.p = pose.p.map((v, i) => v + pose.B.f[i] * go);
    SH.thr = k;
  }
  [SH.x, SH.y, SH.z] = pose.p;
  SH.B = pose.B;
  [SH.vx, SH.vy, SH.vz] = pose.p.map((v, i) => (v - was[i]) / Math.max(dt, 1e-3));
  SH.bank = 0;
  if (burn > 0) engineTrail(dt); // the plume grows with the burn (17c)
  // cold-gas puffs from the side thrusters on small corrections, more often on the creep
  DKS.puffT -= dt;
  if (t < S2 && burn <= 0 && DKS.puffT <= 0) {
    DKS.puffT = t < S1 ? 0.35 : 0.22;
    const s = Math.random() < 0.5 ? -1 : 1,
      o = toWorld(pose.p, pose.B, [(Math.random() - 0.3) * 4, s * 0.6, 0.3 * (Math.random() - 0.5)]);
    for (let i = 0; i < 6; i++)
      fxEmit(
        "coldgas",
        ...o,
        pose.B.r[0] * s * 2 + (Math.random() - 0.5),
        pose.B.r[1] * s * 2 + (Math.random() - 0.5),
        pose.B.r[2] * s * 2,
        0.6,
        0.6,
      );
    sfx("hiss", 0.12);
  }
  // the moments: docking, the collar touches, the clamps close twice, the air; leaving, the air, the clamps open, the drive
  const at = (k, f) => {
    if (DKS.step === k) {
      DKS.step++;
      f();
    }
  };
  if (out) {
    if (DKS.t >= 0.25) at(0, () => (sfx("hiss", 0.6), (SH.shake = 0.2)));
    if (DKS.t >= 0.9)
      at(1, () => {
        sfx("clank", 0.7);
        sparkAt(...dockHatch(), 10, 19, 2, 0.5);
      });
    if (DKS.t >= 1.5) at(2, () => sfx("clank", 0.5));
    if (DKS.t >= end) at(3, () => (sfx("thrust", 0.9), (SH.shake = 0.35)));
    if (DKS.bt >= DOCK.burn) dockFinish();
    return;
  }
  if (t >= S2) at(0, () => sfx("thrust", 0.2));
  if (t >= S3 - 0.1)
    at(1, () => {
      sfx("clank", 0.9);
      SH.shake = 0.5;
      sparkAt(...dockHatch(), 14, 19, 2, 0.5);
    });
  if (t >= S3 + 0.35) at(2, () => sfx("clank", 0.6));
  if (t >= S3 + 0.6)
    at(3, () => {
      sfx("hiss", 0.6);
      toast("Hard seal.", 1.5);
    });
  if (t >= dockEnd()) dockFinish();
}
// where the runner's docking hatch is now: its belly (the station's collar on its stern for a stern dock)
function dockHatch() {
  return toWorld([SH.x, SH.y, SH.z], SH.B, sternDock() ? [-3.1, 0, 0] : DOCK.belly);
}
// done: the view back as it was, the runner where it ended, and the dock's own outcome. Leaving: she keeps her speed down
// the lane and the camera eases from the shot into the chase view
function dockFinish() {
  DKS.on = false;
  SH.view = DKS.view;
  if (DKS.dir < 0) {
    const f = SH.B.f;
    [SH.vx, SH.vy, SH.vz] = f.map(v => v * DKS.lane.speed);
    SF.camBlend = { t: 0, from: { ...EC, f: EC.f.slice(), r: EC.r.slice(), u: EC.u.slice() } };
  } else SH.vx = SH.vy = SH.vz = 0;
  SF.cam = null;
  DKS.done && DKS.done();
}

// ---- drawing ----
// the camera for the shot: off the runner's right side, a little ahead and above, between the runner and the port,
// pushing slowly in as the runner closes, so the gap and the collar read across the frame
function dockCamera() {
  const k = easeIO(Math.min(1, (DKS.dir < 0 ? dockEnd() - DKS.t : DKS.t) / dockEnd())), // leaving: from the berth outwards
    B = DKS.to.B,
    o = DOCK.cam[DKS.kind],
    mid = DKS.to.p.map((v, i) => v - DKS.to.n[i] * (DKS.kind === "hulk" ? 0.8 : 2.5)),
    run = [SH.x, SH.y, SH.z],
    follow = DKS.dir < 0 ? 0.8 * (1 - k) : 0, // leaving: the camera goes part of the way with her
    p = mid.map(
      (v, i) =>
        v + B.f[i] * o[0] * (1.4 - k * 0.5) + B.r[i] * o[1] * (1.3 - k * 0.4) + [0, 0, 1][i] * o[2] + (run[i] - v) * follow,
    ),
    look = mid.map((v, i) => v * (DKS.dir < 0 ? k : 0.35 + 0.65 * k) + run[i] * (DKS.dir < 0 ? 1 - k : 0.65 - 0.65 * k)), // the runner early, the port by the end (leaving: the other way)
    f = norm3(look.map((v, i) => v - p[i])),
    r = norm3(cross3([0, 0, 1], f)),
    u = cross3(f, r),
    sh = SH.shake > 0 ? SH.shake : 0;
  SH.shake = Math.max(0, (SH.shake || 0) - FDT);
  Object.assign(EC, {
    x: p[0] + (Math.random() - 0.5) * sh * 0.2,
    y: p[1] + (Math.random() - 0.5) * sh * 0.2,
    z: p[2] + (Math.random() - 0.5) * sh * 0.2,
    f,
    r,
    u,
    fv: H * 1.15,
  });
}
// a box in a frame (centre c, basis B, half sizes along f, r, u), its faces lit from above
function dockBox(c, B, s, col, lvl) {
  const P = (a, b, d) => toWorld(c, B, [a * s[0], b * s[1], d * s[2]]),
    F = [
      [[1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1], 0.1],
      [[-1, -1, -1], [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], 0.3],
      [[-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1], 0.2],
      [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], 0.2],
      [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1], -0.2],
      [[-1, -1, -1], [-1, 1, -1], [1, 1, -1], [1, -1, -1], 0.5],
    ];
  for (const f of F)
    evaPoly(
      f.slice(0, 4).map(q => P(...q)),
      col,
      col >= 16 ? 0 : lvl + f[4],
    );
}
// the collar reaching out, its lamps, the clamps; and the fade at the end. Returns glows for the finish
function drawDock() {
  const t = DKS.dir < 0 ? dockEnd() - DKS.t : DKS.t, // leaving: the same picture backwards
    S2 = DOCK.swing + DOCK.creep,
    S3 = S2 + DOCK.reach,
    sealed = t > S3 + 0.2,
    halos = [],
    lamp = sealed ? 21 : Math.sin(t * 9) > 0 ? 20 : 15;
  if (!sternDock()) {
    // the collar: a ribbed tube down out of the belly hatch onto the hulk's spine, growing over the reach
    const len = DOCK.gap * easeIO((t - S2) / DOCK.reach) + 0.05,
      B = SH.B,
      h0 = dockHatch();
    for (let i = 0; i < 4; i++) {
      const c = h0.map((v, j) => v - (B.u[j] * (len * (i + 0.5))) / 4);
      dockBox(c, B, [i % 2 ? 0.34 : 0.38, i % 2 ? 0.3 : 0.34, len / 8], i % 2 ? 14 : 13, 1.6);
    }
  }
  if (sternDock()) {
    // the clamps: two arms on pylons from the port's face, shut round her stern (they close at the end of a docking)
    const B = SH.B,
      h0 = dockHatch(),
      shut = easeIO((t - (S3 - 0.1)) / 0.45);
    for (const s of [-1, 1]) {
      const at = (f, r) => h0.map((v, i) => v + B.f[i] * f + B.r[i] * s * r);
      dockBox(at(0.1, 2.6 - shut * 1.5), B, [0.5, 0.35, 0.32], 13, 1.6);
      dockBox(at(-0.9, 2.9 - shut * 0.9), B, [0.9, 0.3, 0.4], 14, 1.6);
    }
  }
  // the lamps by the port: amber blinking, green once sealed
  const q = evaProj(...toWorld(dockHatch(), SH.B, sternDock() ? [0, 0, 0.42] : [0.45, 0.4, 0]));
  if (q && t > S2 - 1) {
    px(q[0], q[1], shade(lamp, 0, 0, 0));
    halos.push({ x: q[0], y: q[1], z: 0, r: 5 * RS, i: 0.9, c: sealed ? [120, 255, 160] : [255, 180, 90] });
  }
  // the fade to dark at the very end
  const fade = clamp((t - (dockEnd() - 0.7)) / 0.7, 0, 1);
  if (fade > 0) for (let i = 0; i < FB.length; i++) if (Math.random() < fade) FB[i] = shade(0, 4.5, 0, 0);
  return halos;
}
// a reset of the room ends any shot from outside (a launch left half way, say)
on("reset", () => {
  DKS.on = false;
  if (typeof SF !== "undefined") SF.camBlend = null;
});

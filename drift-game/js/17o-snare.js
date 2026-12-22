// ===== the loss: caught =====
// When a fight says she is lost (event "shiplost", held by a story), she is not blown apart: her drive coughs and dies, and what
// waited in the dark (the fight's big ship, 17s) comes over her. You keep the stick all the way, weak as it is, and your guns: its
// bow slides in under you, its deck lamps wake row by row, its searchlights settle on you, lines bite into your hull one after
// another and haul you down between its bulwarks, however hard you pull. The last seconds you see from your own seat: on their bridge, right
// ahead, a gun lights up (`big.gun`); as she touches the deck it puts one shot into her nose, and in the white of that `done` runs (the
// story, 18z). Give up (gentle) and nothing hits her before that: the lines take a ship that still runs.
// Your ship hangs from a point that drifts to a stop (SN.p); the big ship moves past that point along a path in its own frame, and
// what you do with the stick only swings her on her lines.
const SNARE = {
  sputter: [0.12, 0.34, 0.5, 0.78], // when the drive coughs; after the last it is dead
  klaxon: 1.1, // seconds between klaxon blasts
  smoke: 20, // puffs of smoke and showers of sparks a second
  sparks: 6,
  knock: [2.3, 1, 0.4], // the last hit throws her over: roll, yaw, pitch (radians a second), and how fast that dies off
  settle: 1.5,
  slack: [0.55, 0.5], // how much of the stick and of the mouse she still answers to
  come: [0.4, 6], // the big ship comes over you between these times
  over: 6.2, // how high above its deck you hang when it has (cells)
  pull: [0.5, 2.6], // how hard your nose is brought round to its bridge (radians a second), first and last
  rows: [
    ["ports", 200],
    [3, 74],
    [2, 27],
    [1, 11],
    [0, 1],
  ], // a row of its lamps wakes when you are this far along it
  lines: [5.1, 5.45, 5.95, 6.2], // when each line bites
  fly: 0.32, // how long a line is in the air
  haul: [6.8, 7.7, 8.6], // the pulls that bring you down, and how long one takes
  each: 0.75,
  swing: [2.6, 0.5], // how far you can still swing her on her lines (cells), free and at the deck
  inside: 7.9, // the view goes in to your seat
  gun: 8.2, // the gun on their bridge starts to glow
  down: 9.5, // she strikes the deck, and it fires
  white: [0.05, 0.07], // the picture is gone in this, and stays gone this long
  clear: 0.7, // after the hand-over the white clears over this
  escort: [13, 6, 5], // where the cutters fall in beside you: out, up, one behind the other
};
// on: the big ship's data while it lasts; t: seconds of it; glow: what is left of the drive; after: the white clearing
const SN = { on: null, t: 0, glow: 1, after: 0, done: null };
// it begins: `done` runs once, in the white at the end
function snareStart(done, gentle = false) {
  if (!BIG.on) bigLie([SH.x, SH.y, SH.z]);
  const D = BIG.on,
    yaw = Math.atan2(SH.y - BIG.y, SH.x - BIG.x), // how it will lie in the end: its nose to you, your nose to its bridge
    from = bigIn([SH.x, SH.y, SH.z]),
    end = [D.rest[0], D.rest[1], D.rest[2] + SNARE.over], // (over the place where she will lie)
    round = from[0] < 50 && Math.abs(from[1]) < 28; // you are beside it or behind its nose: it swings wide under you
  Object.assign(SN, {
    on: D,
    done,
    gentle,
    t: 0,
    glow: 1,
    coughs: 0,
    klaxT: 0,
    p: [SH.x, SH.y, SH.z],
    swing: [0, 0, 0],
    sv: [0, 0, 0],
    side: Math.sign(angDiff(Math.atan2(SH.B.f[1], SH.B.f[0]), yaw + PI)) || 1,
    yaw: [BIG.yaw, yaw],
    path: [from, [Math.max(from[0] * 0.6, 66), from[1] * 0.5, round ? 42 : Math.max(from[2] * 0.6, 13)], [27, 0, 11.5], end],
    bit: 0, // lines in her
    shot: 0, // lines fired
    pulls: 0,
    struck: false,
  });
  SF.snare = SN;
  BIG.st = "take";
  BIG.v = [0, 0, 0];
  SH.boost = SH.boostOn = false;
  SH.tgt = null;
  SH.lock = 0;
  for (const e of SF.foes) ((e.lockOn = 0), (e.pass = null));
  setPrompt(null);
  $("toast").style.display = "none";
  sfx("alert", 0.6);
}
// where you are along the big ship (its frame) t seconds in: over its bow, over its deck, then hauled down to it
function snarePath(t) {
  const S = SNARE,
    [a, b, c, d] = SN.path,
    k = easeIO(clamp((t - S.come[0]) / (S.come[1] - S.come[0]), 0, 1)),
    m = 1 - k,
    q = a.map((v, i) => m * m * m * v + 3 * m * m * k * b[i] + 3 * m * k * k * c[i] + k * k * k * d[i]),
    pulls = S.haul.reduce((n, h) => n + easeIO((t - h) / S.each), 0) / S.haul.length;
  q[2] -= S.over * pulls;
  return q;
}
// one frame of it
function snareTick(dt) {
  const S = SNARE,
    D = SN.on,
    t = (SN.t += dt);
  if (SN.struck) return snareWhite(t);
  if (keyOnce("KeyV")) toggleShipView();
  snareDrive(dt, t);
  // the point she hangs from: it drifts on and comes to rest
  const slow = Math.exp(-dt * (t < 3 ? 0.5 : 1.6));
  [SH.vx, SH.vy, SH.vz] = [SH.vx * slow, SH.vy * slow, SH.vz * slow];
  SN.p = SN.p.map((v, i) => v + [SH.vx, SH.vy, SH.vz][i] * dt);
  // the big ship, past that point
  const yk = easeIO(clamp(t / (S.come[1] * 0.8), 0, 1)),
    yaw = SN.yaw[0] + angDiff(SN.yaw[0], SN.yaw[1]) * yk,
    was = bigP();
  BIG.yaw = yaw;
  BIG.B = basis3(yaw, 0);
  [BIG.x, BIG.y, BIG.z] = toWorld(
    SN.p,
    BIG.B,
    snarePath(t).map(v => -v),
  );
  BIG.v = bigP().map((v, i) => clamp((v - was[i]) / Math.max(dt, 0.001), -60, 60));
  const x = bigIn(SN.p)[0];
  for (const [row, at] of S.rows) if (x < at) bigWake(row, clamp(1.1 - x / 90, 0.35, 1));
  bigShove(dt);
  BIG.seen = Math.min(1, BIG.seen + dt);
  BIG.spread += (BIGS.beam.spread[1] - BIG.spread) * (1 - Math.exp(-dt * 1.6));
  BIG.t += dt;
  beamsTick(dt);
  snareSwing(dt, t);
  snareLines(t);
  // your guns still work, whatever good they do
  shipGuns(dt, 1);
  snareEscort(dt);
  updSlugs(dt);
  seekerTick(dt);
  wreckTick(dt);
  tornSmoke(dt);
  for (const b of SF.booms) b.l -= dt;
  SF.booms = SF.booms.filter(b => b.l > 0);
  flightHud(Math.hypot(SH.vx, SH.vy, SH.vz), 0);
  const bad = !SN.gentle && Math.random() < 0.35 * Math.min(1, t); // the readouts flicker as she goes
  for (const id of ["hud", "ammo"]) $(id).style.opacity = bad ? 0.2 : 1;
  if (t >= S.inside && SH.view === "chase" && BRG.on) bridgeSlide(false);
  if (t >= S.down) snareStrike();
}
// the drive coughs and dies, smoke and sparks off her plates, the klaxon (a ship that gave up only idles)
function snareDrive(dt, t) {
  const S = SNARE,
    last = S.sputter[S.sputter.length - 1];
  SH.thr = 0;
  if (SN.gentle) return void ((SN.glow = 0.35), engineTrail(dt));
  SN.glow = t > last ? 0 : S.sputter.some((s, i) => t > s && t < s + 0.1 + (i % 2) * 0.05) ? 0.1 : 0.8 - (t / last) * 0.5;
  SH.thr = SN.glow > 0.3 ? 0.4 : 0;
  if (SN.coughs < S.sputter.length && t >= S.sputter[SN.coughs]) sfx("thrust", 0.35 - 0.06 * ++SN.coughs);
  engineTrail(dt); // what is left of the plume (17c)
  const at = () =>
      toWorld([SH.x, SH.y, SH.z], SH.B, [(Math.random() - 0.6) * 5, (Math.random() - 0.5) * 4, (Math.random() - 0.3) * 1.2]),
    v = [SH.vx, SH.vy, SH.vz];
  for (let i = 0; i < S.sparks * dt + Math.random() - 0.5; i++) sparkAt(...at(), 5, 19, 4, 0.5, v);
  for (let i = 0; i < S.smoke * dt + Math.random() - 0.5; i++) fxEmit("vent", ...at(), ...v.map(q => q * 0.9), 0.5, 0.9);
  if ((SN.klaxT -= dt) <= 0) ((SN.klaxT = S.klaxon), sfx("alert", 0.32));
}
// her attitude and her swing: your stick against the pull. The last hit throws her round, then her nose is brought to its bridge
function snareSwing(dt, t) {
  const S = SNARE,
    B = SH.B,
    held = clamp((t - S.lines[0]) / (S.down - S.lines[0]), 0, 1),
    pd = PAD.ship || { mx: 0, my: 0 },
    k = (1 - held * 0.75) * (1 - held);
  steerShip(dt, S.slack[0] * (1 - held * 0.8), S.slack[1] * (1 - held * 0.8));
  if (!SN.gentle) {
    const w = S.knock.map((v, i) => v * Math.exp(-t * S.settle) * (i < 2 ? SN.side : 1) * dt);
    B.f = rot3(B.f, B.u, w[1]);
    B.u = rot3(B.u, B.f, -w[0]);
    B.f = rot3(B.f, B.r, -w[2]);
    squareUp(B);
  }
  const eye = bigAt(BIG.on.eye),
    lies = restBasis(),
    level = lies.f,
    near = clamp((t - S.come[1] * 0.5) / (S.come[1] * 0.5), 0, 1),
    to = norm3(eye.map((v, i) => v - [SH.x, SH.y, SH.z][i])),
    want = norm3(to.map((v, i) => v + (level[i] - v) * near)),
    rate = S.pull[0] + (S.pull[1] - S.pull[0]) * clamp(t / S.come[1], 0, 1);
  turnToward(B, want, rate * dt * clamp(t - 0.5, 0, 1));
  B.u = B.u.map((v, i) => v + (i === 2 ? 1 : 0) * rate * 0.9 * dt); // and level with its deck
  if (t > S.down - 1) for (const a of ["f", "u"]) B[a] = B[a].map((v, i) => v + (lies[a][i] - v) * dt * 5);
  squareUp(B);
  // thrust and slide swing her on her lines; they haul her back
  const push = Math.abs(pd.my) > 0.12 ? -pd.my : (keys.KeyW ? 1 : 0) - (keys.KeyS ? 1 : 0),
    slide = (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0) + (Math.abs(pd.mx) > 0.2 ? pd.mx : 0),
    far = S.swing[1] + (S.swing[0] - S.swing[1]) * k,
    goal = [0, 1, 2].map(i => (B.f[i] * push + B.r[i] * slide) * far + BIG.B.u[i] * Math.sin(TIME * 1.7) * 0.12 * (1 - held));
  SN.sv = SN.sv.map((v, i) => v + ((goal[i] - SN.swing[i]) * 9 - v * 4.2) * dt);
  SN.swing = SN.swing.map((v, i) => v + SN.sv[i] * dt);
  if (SN.bit && Math.hypot(push, slide) > 0.5 && Math.random() < dt * 5) {
    sfx("strain", 0.5);
    SH.shake = Math.max(SH.shake || 0, 0.12);
  }
  [SH.x, SH.y, SH.z] = SN.p.map((v, i) => v + SN.swing[i]);
}
// the lines: fired one after another, each bites with a clang; then the winches take in
function snareLines(t) {
  const S = SNARE;
  if (SN.shot < S.lines.length && t >= S.lines[SN.shot] - S.fly) {
    const a = bigAt(SN.on.lines[SN.shot++].from);
    fxBurst("flash", ...a, 3, 2, 0.2, { size: 1.2 });
    sfx("linegun", 0.8);
  }
  if (SN.bit < S.lines.length && t >= S.lines[SN.bit]) {
    const L = SN.on.lines[SN.bit++],
      at = toWorld([SH.x, SH.y, SH.z], SH.B, L.to),
      s = Math.sign(L.to[1]) || 1;
    sparkAt(...at, 26, 19, 7, 0.6, [SH.vx, SH.vy, SH.vz]);
    fxBurst(chipKind(15), ...at, 6, 5, 1.4, { base: [SH.vx, SH.vy, SH.vz] });
    SH.B.u = rot3(SH.B.u, SH.B.f, s * 0.1);
    SH.B.f = rot3(SH.B.f, SH.B.u, s * 0.05);
    squareUp(SH.B);
    SH.shake = Math.max(SH.shake || 0, 0.5);
    SN.sv = SN.sv.map((v, i) => v + SH.B.r[i] * s * 3);
    sfx("linebite", 1);
    rumble(180, 0.8, 0.5);
    emit("snare", { st: "line", n: SN.bit });
  }
  if (SN.pulls < S.haul.length && t >= S.haul[SN.pulls]) {
    SN.pulls++;
    SH.shake = Math.max(SH.shake || 0, 0.25);
    sfx("winch", 0.9);
    rumble(300, 0.3, 0.3);
    emit("snare", { st: "haul", n: SN.pulls });
  }
}
// the cutters stop shooting and fall in on either side of you
function snareEscort(dt) {
  const [out, up, back] = SNARE.escort,
    B = SH.B;
  let n = 0;
  for (const e of SF.foes) {
    if (e.dead || e.wait > 0) continue;
    e.flash -= dt;
    const s = n % 2 ? -1 : 1,
      row = n >> 1,
      goal = [0, 1, 2].map(
        i => SN.p[i] + BIG.B.r[i] * s * (out + row * 4) + BIG.B.u[i] * (up + row * 2) + BIG.B.f[i] * (row * back - 3),
      ),
      way = goal.map((v, i) => (v - [e.x, e.y, e.z][i]) * 1.1),
      sp = Math.min(1, 58 / (Math.hypot(...way) || 1)),
      v = way.map((w, i) => w * sp + [SH.vx, SH.vy, SH.vz][i]);
    n++;
    [e.vx, e.vy, e.vz] = [e.vx, e.vy, e.vz].map((q, i) => q + (v[i] - q) * Math.min(1, dt * 1.6));
    e.x += e.vx * dt;
    e.y += e.vy * dt;
    e.z += e.vz * dt;
    const fast = Math.hypot(...way) > 9;
    turnToward(e.B, fast ? norm3([e.vx, e.vy, e.vz]) : B.f, 1.5 * dt);
    e.mode = "attack"; // (its blades lie flat)
    trailTick(e, dt);
    shipPlume(e, e.M, [e.x, e.y, e.z], e.B, [e.vx, e.vy, e.vz], fast ? 0.7 : 0.25, dt);
  }
}
// the lines in the picture: a taut cable from each winch to where it bit, a hook at its end (they hang a little until it hauls)
const HOOK = {
  boxes: [
    [-0.5, 0, -0.09, 0.09, -0.09, 0.09, 15],
    [0, 0.14, -0.22, 0.22, -0.07, 0.07, 14],
    [0, 0.14, -0.07, 0.07, -0.22, 0.22, 14],
    [-0.3, -0.22, -0.11, 0.11, -0.11, 0.11, 18, "blink"],
  ],
};
function snareDraw(halos) {
  const S = SNARE;
  SN.on.lines.forEach((L, i) => {
    const u = (SN.t - S.lines[i] + S.fly) / S.fly;
    if (u > 0) lineDraw(L, i, Math.min(1, u), 1.3 * clamp((S.haul[0] - SN.t) / 1.2, 0, 1) * Math.min(1, u), halos);
  });
  snareGun(halos);
}
// how far the gun on their bridge is with its charge, 0 to 1
const snareGlow = () => (SN.on ? clamp((SN.t - SNARE.gun) / (SNARE.down - SNARE.gun), 0, 1) : 0);
// it: a point of white between its barrels that grows and trembles, and its shot
function snareGun(halos) {
  const k = snareGlow();
  if (k <= 0) return;
  const at = bigAt(SN.on.gun),
    q = evaProj(...at);
  if (q)
    halos.push({
      x: q[0],
      y: q[1],
      z: 0,
      r: (3 + 30 * k * k * (0.9 + 0.1 * Math.sin(SN.t * 61))) * RS,
      i: 0.5 + 1.6 * k,
      c: [255, 226, 190],
    });
  if (SN.t > SNARE.down - 0.07) for (const s of [-0.3, 0.3]) ribbon3(at.map((v, i) => v + BIG.B.r[i] * s), toWorld([SH.x, SH.y, SH.z], SH.B, [3.4, s, 0.1]), 0.35, 28, 0); // prettier-ignore
}
// one line from their ship to your hull, `u` of the way there, hanging `sag` cells in the middle, w cells to either side, its hook blinking
function lineDraw(L, i, u, sag, halos, w = 0.08) {
  const a = bigAt(L.from),
    b0 = toWorld([SH.x, SH.y, SH.z], SH.B, L.to),
    b = u >= 1 ? b0 : a.map((v, j) => v + (b0[j] - v) * u),
    d = b.map((v, j) => v - a[j]),
    l = Math.hypot(...d) || 1,
    f = d.map(v => v / l);
  let p = a;
  for (let k = 1; k <= 6; k++) {
    const s = k / 6,
      q = a.map((v, j) => v + d[j] * s - BIG.B.u[j] * sag * Math.sin(s * PI));
    ribbon3(p, q, w, 13, 0.45);
    p = q;
  }
  drawModel(HOOK, b, squareUp({ f, u: BIG.B.u.slice(), r: [0, 0, 0] }), { phase: i });
  const h = evaProj(...b);
  if (h && Math.sin(TIME * 4 + i) > 0.2) halos.push({ x: h[0], y: h[1], z: 0, r: 3 * RS, i: 0.7, c: [255, 80, 60] });
}
// a flat strip from a to b, w cells to either side (thinner close to your eye: a cable stays a cable), always broad side to you
function ribbon3(a, b, w, c, lvl) {
  const s = norm3(cross3([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [a[0] - EC.x, a[1] - EC.y, a[2] - EC.z])),
    side = (p, k) => {
      const h = k * Math.min(w, 0.02 + 0.006 * Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z));
      return p.map((v, i) => v + s[i] * h);
    },
    q = [side(a, -1), side(b, -1), side(b, 1), side(a, 1)];
  evaPoly(q, c, lvl);
}
// she strikes the deck and the shot is in her: a crunch, a blast, and every light aboard goes
function snareStrike() {
  SN.struck = true;
  SN.end = SN.t;
  SN.swing = [0, 0, 0];
  SH.vx = SH.vy = SH.vz = 0;
  SH.B = restBasis();
  [SH.x, SH.y, SH.z] = bigAt(SN.on.rest);
  SH.shake = 1;
  SH.bank = 0;
  sfx("bang", 1);
  sfx("blast", 1);
  rumble(500, 1, 0.8);
  emit("snare", { st: "down" });
}
// white: the picture goes, and a moment later the story has her
function snareWhite(t) {
  const u = t - SN.end,
    [gone, stay] = SNARE.white;
  snareFlash(clamp(u / gone, 0, 1));
  for (const id of ["hud", "ammo"]) $(id).style.opacity = 0;
  if (u >= gone + stay) snareEnd();
}
// the white over the picture (the cutscene layer's fade, 18m)
function snareFlash(k) {
  const f = $("cutFade").style;
  f.display = k > 0.001 ? "block" : "none";
  f.opacity = k.toFixed(3);
  f.background = "#fff4e2";
}
// she lies on its deck: the flight is over, what follows is `done`, then the white clears
function snareEnd() {
  const done = SN.done;
  SF.snare = null;
  SN.on = null;
  SN.after = SNARE.clear;
  BIG.st = "hold";
  BIG.v = [0, 0, 0];
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
  done && done();
}
// after the hand-over the white clears, fast at first (the flight's own frames have stopped by then)
on("tick", d => {
  if (SN.after <= 0) return;
  SN.after -= d.dt;
  snareFlash(Math.max(0, SN.after / SNARE.clear) ** 2);
});
// it is broken off (the room reset, a new flight): the readouts and the picture come back
function snareOff() {
  if (!SN.on) return;
  SF.snare = SN.on = null;
  snareFlash(0);
  for (const id of ["hud", "ammo"]) $(id).style.opacity = "";
}
on("reset", snareOff);
Object.assign(SFX, {
  // a line fired: a hollow thump and the cable running out
  linegun: (nz, tone) => {
    nz(0.08, 1600, 300, 0.4, "lowpass", 0.8);
    tone("sine", 130, 52, 0.18, 0.4);
    nz(0.34, 2600, 4200, 0.09, "bandpass", 2.5, 0.05);
  },
  // it bites: a hard clang through the whole hull, and her frame ringing after it
  linebite: (nz, tone) => {
    nz(0.06, 5200, 900, 0.5, "lowpass", 0.7);
    tone("sine", 78, 34, 0.5, 0.55);
    tone("triangle", 288, 280, 0.9, 0.09, 0.01);
    tone("triangle", 431, 424, 0.7, 0.05, 0.01);
    tone("sawtooth", 61, 52, 0.7, 0.06, 0.12);
  },
  // the winches take in: a motor under load, its pawl ticking over
  winch: (nz, tone) => {
    tone("sawtooth", 46, 58, 0.8, 0.1);
    tone("square", 92, 116, 0.8, 0.025);
    for (let i = 0; i < 7; i++) nz(0.02, 2400, 1200, 0.12, "bandpass", 2, 0.04 + i * 0.1);
  },
  // plate and cable under strain
  strain: (nz, tone) => {
    tone("sawtooth", 96 + Math.random() * 40, 70, 0.4, 0.035);
    tone("triangle", 300 + Math.random() * 90, 210, 0.5, 0.03, 0.05);
    nz(0.25, 700, 300, 0.05, "bandpass", 3);
  },
});

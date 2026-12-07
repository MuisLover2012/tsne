// ===== the prologue: THE SEALED TALLY =====
// You are a courier with no name on the manifest, flying the Sealed Tally (the outer ships' votes on the Turning) to the
// Council. In the Hollows, a dark stretch of dead hulls, the Unchained (escaped Unvoted bond-slaves turned pirates) cut
// your runner in half and tow the vault away. You wake in the broken cabin, cross to the picket cutter they left behind,
// take it, and fly to the Concord to tell the Guard.
// --- cinematics: a scene is a list of shots. Each shot places the camera from its own clock, can fire a beat when it
// starts, and carries a subtitle and a title card. Black bars, cards, subtitles and fades are HTML over the canvas.
let CINE = null;
const ease = t => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)),
  lerp3 = (a, b, t) => add(a, mul(sub(b, a), t));
function cine(sc, done) {
  MODE = "cine";
  close();
  setPrompt(null);
  freeMouse();
  toastT = 0;
  $("toast").style.display = "none";
  for (const k in keys) keys[k] = false;
  CINE = { sc, i: -1, t: 0, T: 0, done, shake: 0, flash: 0, bolts: [] };
  document.body.classList.add("film");
  $("ffade").style.transition = "none";
  droneOn(true);
  cineShot(0);
}
function cineShot(i) {
  const c = CINE;
  c.i = i;
  c.t = 0;
  const s = c.sc.shots[i];
  if (!s) return cineEnd();
  if (s.beat) s.beat(c);
  const sb = $("fsub");
  sb.classList.remove("on");
  void sb.offsetWidth;
  sb.innerHTML = s.sub
    ? (s.who ? "<b>" + s.who + "</b>" : "") + '<span class="' + (s.who ? "" : "nar") + '">' + s.sub + "</span>"
    : "";
  if (s.sub) sb.classList.add("on");
  const cd = $("fcard");
  if (s.card) {
    cd.innerHTML = "<h1>" + s.card[0] + "</h1>" + (s.card[1] ? "<p>" + s.card[1] + "</p>" : "");
    cd.classList.add("on");
  } else if (s.card === null) cd.classList.remove("on");
}
function cineEnd() {
  if (!CINE) return;
  const d = CINE.done;
  CINE = null;
  document.body.classList.remove("film");
  $("fsub").classList.remove("on");
  $("fcard").classList.remove("on");
  droneOn(false);
  PARTS.length = 0;
  const ff = $("ffade");
  ff.style.opacity = 1;
  $("fflash").style.opacity = 0;
  MODE = "walk";
  d();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      ff.style.transition = "opacity 1.8s";
      ff.style.opacity = 0;
    }),
  );
}
function updCine(dt) {
  const c = CINE;
  if (!c) return;
  const s = c.sc.shots[c.i];
  c.t += dt;
  if (!s.hold) c.T += dt * (c.sc.rate || 1);
  if (c.sc.tick) c.sc.tick(c.T, dt, c);
  if (s.fx) s.fx(c.t, dt * (c.sc.rate || 1), c);
  let op = s.black ? 1 : 0;
  if (s.fi) op = Math.max(op, 1 - clamp(c.t / s.fi, 0, 1));
  if (s.fo) op = Math.max(op, clamp((c.t - (s.d - s.fo)) / s.fo, 0, 1));
  $("ffade").style.opacity = op;
  c.flash = Math.max(0, c.flash - dt * 1.6);
  $("fflash").style.opacity = c.flash;
  c.shake = Math.max(0, c.shake - dt * 0.8);
  for (let i = c.bolts.length - 1; i >= 0; i--) {
    const b = c.bolts[i];
    b.p = add(b.p, mul(b.v, dt));
    b.l -= dt;
    if (b.hit && len(sub(b.p, b.hit())) < 9) {
      boom(b.p, 8, [11, 12, 10]);
      snd("hit");
      c.shake = Math.max(c.shake, 0.25);
      b.l = 0;
    }
    if (b.l <= 0) c.bolts.splice(i, 1);
  }
  stepSpaceParts(dt, dt);
  if (c.t >= s.d) cineShot(c.i + 1);
}
function renderCine() {
  const c = CINE;
  if (!c) {
    return;
  }
  const s = c.sc.shots[c.i];
  if (!s) return;
  if (s.black) {
    FB.fill(0);
    return;
  }
  const [p, at, up] = s.cam(clamp(c.t / s.d, 0, 1), c.t, c.T),
    sh = c.shake + (s.shake || 0),
    j = () => (Math.random() - 0.5) * sh * 1.6;
  const pp = sh ? add(p, [j(), j(), j()]) : p,
    b = basis(sub(at, pp), up || HB.u);
  CAM = { p: pp, ...b };
  drawBackdrop();
  drawMeshes(c.sc.meshes(c.T));
  for (const L of c.sc.lines ? c.sc.lines(c.T) : []) beam(L[0], L[1], L[2]);
  for (const b of c.bolts) {
    const a = camSpace(b.p),
      e = camSpace(sub(b.p, mul(b.v, 0.03)));
    if (a[2] > 1 && e[2] > 1) {
      const q = proj(a),
        r = proj(e);
      line(q[0], q[1], r[0], r[1], b.c || 2);
    }
  }
  for (const p of PARTS) {
    const q = camSpace(p.p);
    if (q[2] > 1) {
      const r = proj(q);
      px(r[0], r[1], p.c);
      if (q[2] < 80) px(r[0] + 1, r[1], p.c);
    }
  }
}
function beam(a, b, col) {
  let A = camSpace(a),
    B = camSpace(b);
  if (A[2] < 1 && B[2] < 1) return;
  if (A[2] < 1) {
    const t = (1 - A[2]) / (B[2] - A[2]);
    A = lerp3(A, B, t);
  }
  if (B[2] < 1) {
    const t = (1 - B[2]) / (A[2] - B[2]);
    B = lerp3(B, A, t);
  }
  const p = proj(A),
    q = proj(B);
  line(p[0], p[1], q[0], q[1], col);
}
// a low drone under the cinematics: two detuned saws through a slowly breathing filter
let DRONE = null;
function droneOn(on) {
  try {
    AC = AC || new AudioContext();
    const t = AC.currentTime;
    if (on && !DRONE) {
      const g = AC.createGain(),
        f = AC.createBiquadFilter(),
        l = AC.createOscillator(),
        lg = AC.createGain();
      f.type = "lowpass";
      f.frequency.value = 260;
      f.Q.value = 4;
      l.frequency.value = 0.07;
      lg.gain.value = 160;
      l.connect(lg);
      lg.connect(f.frequency);
      const os = [
        [55, "sawtooth"],
        [55.3, "sawtooth"],
        [82.4, "triangle"],
      ].map(([hz, ty]) => {
        const o = AC.createOscillator();
        o.type = ty;
        o.frequency.value = hz;
        o.connect(f);
        o.start();
        return o;
      });
      f.connect(g);
      g.connect(AC.destination);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(0.045, t + 3);
      l.start();
      DRONE = { g, os: [...os, l] };
    } else if (!on && DRONE) {
      const d = DRONE;
      DRONE = null;
      d.g.gain.cancelScheduledValues(t);
      d.g.gain.setValueAtTime(d.g.gain.value, t);
      d.g.gain.linearRampToValueAtTime(0, t + 1.5);
      setTimeout(() => d.os.forEach(o => o.stop()), 1700);
    }
  } catch (e) {}
}
function alarmBeep() {
  try {
    AC = AC || new AudioContext();
    const t = AC.currentTime;
    for (const [at, hz] of [
      [0, 740],
      [0.22, 560],
    ]) {
      const o = AC.createOscillator(),
        g = AC.createGain();
      o.type = "square";
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.025, t + at);
      g.gain.exponentialRampToValueAtTime(0.001, t + at + 0.2);
      o.connect(g);
      g.connect(AC.destination);
      o.start(t + at);
      o.stop(t + at + 0.22);
    }
  } catch (e) {}
}

// --- the Hollows: a dark stretch of dead hulls on the long way in to the Concord. +z in Hollows space points at the Concord.
const H0 = [3200, 900, -6400],
  HB = basis(mul(H0, -1), [0, 1, 0]),
  HD = v => add(add(mul(HB.r, v[0]), mul(HB.u, v[1])), mul(HB.f, v[2])),
  HW = v => add(H0, HD(v)),
  hb = (f, u) => basis(HD(f), HD(u || [0, 1, 0]));
seed = 417;
const H_PIECES = [
  { c: [-430, -60, -700], f: [0.04, 0.02, 1], L: 1500, X: 300, Y: 240, strip: 0.12, brk: 0, paint: 1, n: "the Widow" },
  { c: [420, 150, -420], f: [1, 0.1, 0.35], L: 420, X: 110, Y: 90, strip: 0.35, brk: 1, paint: 2 },
  { c: [300, -280, 700], f: [0.3, -0.2, 1], L: 360, X: 90, Y: 80, strip: 0.3, brk: -1, paint: 1 },
  { c: [-260, 320, 900], f: [1, 0.3, -0.2], L: 400, X: 120, Y: 90, strip: 0.4, brk: 2, paint: 14 },
  { c: [150, 35, 300], f: [0.9, 0, 0.4], L: 240, X: 60, Y: 50, strip: 0.3, brk: 1, paint: 2, n: "lure" },
].map(p => {
  p.m = mesh(hullQuads(p.L, p.X, p.Y, p.strip, p.brk, p.paint), HW(p.c), hb(p.f, [0, 1, 0]), 9000, p.L / 2 + 90);
  return p;
});
const LURE = H_PIECES[4],
  LURE_L = [
    [0, 0.5, -0.3],
    [0, 0.5, 0.05],
    [0, 0.5, 0.4],
  ].map(([a, b, c]) =>
    mesh(
      (q => {
        box(q, 0, 0, 0, 4, 4, 4, 2, 1);
        return q;
      })([]),
      toW(LURE.m, [LURE.X / 2 + 5, LURE.Y * b * 0.5, LURE.L * c]),
      null,
      9000,
      4,
    ),
  );
function hollowsHit(p) {
  if (len(sub(p, H0)) > 2600 || (S && S.f.pro >= 1 && S.f.pro < 6)) return null;
  for (const pc of H_PIECES) {
    const m = pc.m,
      l = invW(m, p),
      h = [pc.X / 2 + 5, pc.Y / 2 + 5, pc.L / 2 + 40];
    if (Math.abs(l[0]) < h[0] && Math.abs(l[1]) < h[1] && Math.abs(l[2]) < h[2]) {
      const pen = h.map((v, i) => v - Math.abs(l[i])),
        i = pen.indexOf(Math.min(...pen));
      return { n: norm(mul([m.r, m.u, m.f][i], Math.sign(l[i]) || 1)), d: pen[i] };
    }
  }
  return null;
}
// the Unchained: raw hulls in Unvoted red. A heavy hauler with claws, and the picket cutter they leave behind to strip wrecks
// the Vigil: the Overseer's ship. A long pale keel with a bridge tower near the bow, a witness mast, rows of warm
// windows, a main airlock on the port side and a small maintenance lock under the stern
function vigilQuads() {
  const q = [];
  loft(
    q,
    KEEL,
    [
      [-30, 6, 5],
      [-26, 7.6, 6],
      [12, 7.6, 6],
      [22, 6.2, 5],
      [29, 3.6, 3],
      [32.5, 0.9, 0.9],
    ],
    (i, j) => (j === 1 || j === 2 ? (i % 2 ? 12 : 13) : j === 5 || j === 6 ? 15 : i % 2 ? 14 : 13),
  );
  for (const z of [-22, -14, -6, 2, 10])
    loft(
      q,
      KEEL,
      [
        [z - 0.5, 7.95, 6.3],
        [z + 0.5, 7.95, 6.3],
      ],
      15,
      0,
      0,
    );
  loft(
    q,
    OCT,
    [
      [13, 2.2, 1.4, 0, 6],
      [14.5, 3.2, 2.2, 0, 8.4],
      [23, 2.9, 1.9, 0, 8.8],
      [25, 0.8, 0.6, 0, 7.4],
    ],
    (i, j) => (i === 1 && (j === 0 || j === 3 || j === 4 || j === 7) ? 4 : 13),
    (i, j) => i === 1 && (j === 0 || j === 3 || j === 4 || j === 7),
  );
  box(q, 0, 11.6, 18, 0.4, 4.6, 0.4, 13);
  box(q, 0, 14.1, 18, 0.9, 0.9, 0.9, 4, 1);
  for (const s of [-1, 1]) box(q, s * 1.4, 12.6, 18, 2.4, 0.2, 0.2, 13);
  for (let z = -20; z <= 20; z += 4) mirror(s => box(q, s * 7.45, 2.4, z, 0.2, 0.7, 1.8, z % 8 ? 4 : 11, 1, 0, s > 0 ? 1 : 2));
  box(q, -7.4, 1.6, 4, 0.6, 3.4, 3.4, 15);
  box(q, -7.75, 1.6, 4, 0.2, 2.4, 2.4, 5, 1, 0, 2);
  for (const y of [-0.4, 3.6]) box(q, -7.8, y, 4, 0.3, 0.3, 3.6, 4, 1, 0, 2);
  box(q, 0, -5.95, -22, 3, 0.3, 3, 15);
  box(q, 0, -6.15, -22, 2, 0.2, 2, 11, 1, 0, 8);
  for (const x of [-1.8, 1.8]) box(q, x, -6.1, -22, 0.2, 0.2, 2.6, 4, 1, 0, 8);
  mirror(s => {
    nozzle(q, s * 3.6, -0.6, -30.1, 2.3);
    slab(
      q,
      [
        [s * 6, -16],
        [s * 11, -24],
        [s * 11, -28],
        [s * 6, -27],
      ],
      "y",
      -1,
      0.4,
      14,
    );
  });
  nozzle(q, 0, 3.4, -30.1, 1.5);
  loft(
    q,
    RND,
    [
      [-4, 0.2, 0.2, 0, -7],
      [-3.4, 2.2, 0.6, 0, -7.4],
      [-2.6, 2.4, 0.3, 0, -7.6],
    ],
    13,
  );
  return q;
}
const RUN_F = mesh(runnerQuads("front"), HW([0, 0, 0]), hb([0, 0, 1]), 2000, 20),
  RUN_R = mesh(runnerQuads("rear"), HW([0, 0, 0]), hb([0, 0, 1]), 2000, 20),
  HAUL = mesh(haulerQuads(), HW([0, 0, 0]), null, 4000, 60),
  TITHE = mesh(titheQuads(), HW([0, 0, 0]), null, 2000, 14),
  RAID3 = [0, 1, 2].map(() => mesh(raiderQuads(), HW([0, 0, 0]), null, 1500, 12)),
  VIGIL = mesh(vigilQuads(), HW([0, 0, 0]), null, 3000, 40);
const WRECK_P = HW([-20, -25, 40]),
  HOVER = HW([0, 30, 125]),
  AWAY = HD(norm([-0.35, 0.45, 1]));
const zr = T => (T < 40 ? -1600 + 40 * T : T < 44 ? 40 * (T - 40) - 5 * (T - 40) ** 2 : 80),
  RPOS = T => HW([0, 0, zr(Math.min(T, 53.5))]);
// the Vigil flies off your right shoulder; hit at the same moment, it coasts to a stop and lists a little
const VOFF = [150, 20, 15],
  VPOS = T => HW([VOFF[0], VOFF[1], zr(T) + VOFF[2]]);
function vigPose(T) {
  const ang = 0.16 * (1 - Math.exp(-Math.max(0, T - 44) / 6)),
    b = hb([0, 0, 1]),
    ax = b.f;
  return { p: VPOS(T), f: b.f, r: rotAx(b.r, ax, ang), u: rotAx(b.u, ax, ang) };
}
function frontPose(T) {
  const dt = Math.max(0, T - 53.5),
    k = ease(Math.min(1, dt / 9)),
    b = hb([0, 0, 1]),
    ax = HD(norm([0.3, 1, 0.2])),
    ang = 2.2 * (1 - Math.exp(-dt / 3)),
    fx = HD([0, 0, 1]),
    rl = 1.3 * (1 - Math.exp(-dt / 4));
  const r = v => rotAx(rotAx(v, ax, ang), rotAx(fx, ax, ang), rl);
  return { p: lerp3(RPOS(T), WRECK_P, k), f: r(b.f), r: r(b.r), u: r(b.u) };
}
function setM(m, o) {
  m.pos = o.p;
  m.f = o.f;
  m.r = o.r;
  m.u = o.u;
}
// the hauler drops out of the dark ahead, takes the vault and slips away into it again, slowly
function haulPose(T) {
  if (T < 55.5) {
    const p = T < 44 ? lerp3(HW([-200, 120, 520]), HOVER, ease((T - 40) / 4)) : HOVER;
    return { p, ...basis(sub(RPOS(T), p), HB.u) };
  }
  const t = T - 55.5,
    f0 = norm(sub(RPOS(55.5), HOVER)),
    f = norm(lerp3(f0, AWAY, ease(t / 4)));
  return { p: add(HOVER, mul(AWAY, 1.6 * t * t)), ...basis(f, HB.u) };
}
// where each raider and the Red Tithe latch on to the Vigil, in the Vigil's frame
const VDOCK = [
    [9.4, 0, -10],
    [9.4, 0, 12],
    [0, 8.2, -16],
  ],
  TDOCK = [-12.6, 1.6, 4];
function raidPos(i, T) {
  const w = 0.6,
    ph = i * 2.1,
    o = add(RPOS(Math.min(T, 56)), HD([Math.cos(w * T + ph) * 70, 18 + 10 * Math.sin(T * 0.7 + i), Math.sin(w * T + ph) * 70]));
  let p = lerp3(HW([190 + i * 25, 40 + i * 15, 360 + i * 20]), o, ease((T - 35.5) / 3.5));
  if (T > 56) {
    const v = vigPose(T);
    p = lerp3(p, toW({ pos: v.p, ...v }, VDOCK[i]), ease((T - 56) / (7 + i * 1.5)));
  }
  return p;
}
function tithePose(T) {
  const v = vigPose(T),
    dock = { p: toW({ pos: v.p, ...v }, TDOCK), f: v.f, r: v.r, u: v.u };
  if (T >= 63) return dock;
  const k = ease((T - 49) / 14);
  return { p: lerp3(HW([-260, -60, -200]), dock.p, k), ...(k < 0.6 ? hb([0.3, 0, 1]) : { f: v.f, r: v.r, u: v.u }) };
}
// the whole ambush, posed at a moment in the scene; at the end everything rests where the walking part needs it
function proPose(T) {
  setM(RUN_F, T < 53.5 ? { p: RPOS(T), ...hb([0, 0, 1]) } : frontPose(T));
  setM(VIGIL, vigPose(T));
  const hp = haulPose(Math.max(T, 40));
  setM(HAUL, hp);
  if (T < 53.5) setM(RUN_R, { p: RPOS(T), ...hb([0, 0, 1]) });
  else {
    const k = ease((T - 53.5) / 3),
      sl = toW(HAUL, [0, -15, 0]);
    setM(RUN_R, { p: lerp3(RPOS(53.5), sl, k), f: norm(lerp3(hb([0, 0, 1]).f, HAUL.f, k)), r: HAUL.r, u: HAUL.u });
    const b = basis(RUN_R.f, HAUL.u);
    RUN_R.r = b.r;
    RUN_R.u = b.u;
  }
  RAID3.forEach((m, i) => {
    const a = raidPos(i, T),
      b = raidPos(i, T + 0.05);
    if (T >= 56 + 7 + i * 1.5 + 1) {
      setM(m, { p: a, f: VIGIL.f, r: VIGIL.r, u: VIGIL.u });
      m.thr = 0;
      return;
    }
    setM(m, { p: a, ...basis(sub(b, a).some(Math.abs) ? sub(b, a) : HD([0, 0, 1]), HB.u) });
    m.thr = T > 35.4 ? 1 : 0;
  });
  setM(TITHE, tithePose(Math.max(T, 49)));
  TITHE.thr = T > 49 && T < 63 ? 1 : 0;
  HAUL.thr = T > 40 ? 1 : 0;
  RUN_F.thr = T < 44 ? 0.7 : 0;
  RUN_R.thr = 0;
  VIGIL.thr = T < 44 ? 0.6 : 0;
}
const WRECK_HATCH = () => toW(RUN_F, [0, 0, 2]),
  VIGIL_HATCH = () => toW(VIGIL, [0, -7.2, -22]),
  VIGIL_LOCK = () => toW(VIGIL, [-9, 1.6, 4]);
// the wreckage of the ambush: torn hull plates, broken girders, split tanks and pieces of the runner's own keel strewn
// between the wreck and the Vigil. They tumble slowly, block a sentry's lamp, and you can hide in their shadow
let PRO_DEB = null;
function proDebris() {
  if (PRO_DEB) return PRO_DEB;
  const fp = frontPose(80),
    v = vigPose(80),
    V = { pos: v.p, ...v },
    A = fp.p,
    B = toW(V, [0, -7.2, -22]),
    C = toW(V, [0, 0, 0]);
  const sv = seed;
  seed = 4242;
  PRO_DEB = [];
  const n0 = norm(sub(B, A)),
    p1 = norm(cross(n0, v.u)),
    p2 = norm(cross(p1, n0)),
    DL = len(sub(B, A));
  // a trail of cover: a piece every 9 m or so along the whole crossing, swinging from side to side so there is always
  // something to duck behind, right up to the Vigil's belly; then looser wreckage scattered all around it
  const SPATH = [
    [
      [13, 4, -24],
      [13, 6, 16],
    ],
    [
      [-15, -3, -8],
      [-16, 8, 16],
    ],
    [
      [6, -14, -12],
      [-7, -12, -32],
    ],
  ].map(pp => pp.map(w => toW(V, w)));
  const segD = (p, a, b) => {
    const ab = sub(b, a),
      t = clamp(dot(sub(p, a), ab) / (dot(ab, ab) || 1), 0, 1);
    return len(sub(p, add(a, mul(ab, t))));
  };
  const ok = (p, r) => {
    const l = invW(V, p);
    if (Math.abs(l[0]) < 9.5 + r * 0.5 && Math.abs(l[1]) < 8 + r * 0.5 && Math.abs(l[2]) < 31 + r * 0.5) return false;
    if (len(sub(p, B)) < 6 + r || len(sub(p, A)) < 12) return false;
    for (const [a, b] of SPATH) if (segD(p, a, b) < r * 0.7 + 2.5) return false;
    for (const d of PRO_DEB) if (len(sub(p, d.m.pos)) < (d.r + r * 0.62) * 1.15 + 1.5) return false;
    return true;
  };
  const cand = [];
  const NS = Math.max(6, Math.round((DL - 18) / 9));
  for (let i = 0; i < NS; i++) {
    const t = (14 + (i * (DL - 20)) / (NS - 1)) / DL,
      side = (i & 1 ? 1 : -1) * (2.5 + rnd() * 3),
      up = (rnd() - 0.5) * 4;
    cand.push({ p: add(lerp3(A, B, t), add(mul(p1, side), mul(p2, up))), r: 2.6 + rnd() * 2.2 });
  }
  // and a ring of pieces hanging off the hull near the lock, where the third sentry sweeps
  for (let i = 0; i < 6; i++) {
    const w = toW(V, [((i % 3) - 1) * 7 + (rnd() - 0.5) * 3, -11 - rnd() * 5, -22 + (i < 3 ? -8 : 8) + (rnd() - 0.5) * 4]);
    cand.push({ p: w, r: 2.4 + rnd() * 1.8 });
  }
  for (let i = 0; i < 40; i++) {
    const t = 0.05 + 0.9 * rnd(),
      sp = 8 + rnd() * 24;
    cand.push({
      p: add(lerp3(A, B, t), add(mul(p1, (rnd() - 0.5) * 2 * sp), mul(p2, (rnd() - 0.5) * sp * 1.2))),
      r: 3 + rnd() * rnd() * 9,
    });
  }
  for (let ci = 0; ci < cand.length && PRO_DEB.length < 46; ci++) {
    let { p, r } = cand[ci];
    if (!ok(p, r)) {
      let moved = false;
      for (let tr = 0; tr < 6 && !moved; tr++) {
        const p2b = add(p, mul(norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), 2 + tr * 1.5));
        if (ok(p2b, r)) {
          p = p2b;
          moved = true;
        }
      }
      if (!moved) continue;
    }
    const k = rnd(),
      q = [];
    if (k < 0.3) {
      const m = 6 + ((rnd() * 3) | 0),
        pts = [];
      for (let j = 0; j < m; j++) {
        const a = (j / m) * Math.PI * 2,
          rr = r * (0.5 + rnd() * 0.6);
        pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      slab(q, pts, "y", 0, 0.35, rnd() < 0.5 ? 14 : 15);
      for (let j = 0; j < 3; j++) box(q, (j - 1) * r * 0.4, 0.3, 0, 0.3, 0.35, r * 1.2, 13);
      if (rnd() < 0.4) box(q, 0, 0.55, r * 0.3, r * 0.4, 0.2, 0.3, 2, 1);
    } else if (k < 0.55) {
      const L = r * 2.2;
      for (const s2 of [-1, 1]) box(q, s2 * r * 0.25, 0, 0, 0.35, 0.35, L, 13);
      for (let z = -L / 2 + 0.5; z < L / 2; z += r * 0.45) box(q, 0, 0, z, r * 0.5, 0.25, 0.25, 14, 0, ((z * 3) % 2) - 1);
      box(q, 0, 0, L / 2 - 0.2, r * 0.6, 0.5, 0.5, 2, 1);
    } else if (k < 0.8) {
      loft(
        q,
        RND,
        [
          [-r * 0.8, r * 0.5, r * 0.5],
          [-r * 0.3, r * 0.55, r * 0.55],
          [r * 0.4, r * 0.5, r * 0.5],
          [r * 0.7, r * 0.25, r * 0.4, r * 0.1, 0],
        ],
        (i2, j) => (j % 3 ? 14 : 15),
        0,
        1,
      );
      for (const z of [-r * 0.4, r * 0.2])
        loft(
          q,
          RND,
          [
            [z - 0.15, r * 0.58, r * 0.58],
            [z + 0.15, r * 0.58, r * 0.58],
          ],
          13,
          0,
          0,
        );
    } else {
      loft(
        q,
        KEEL,
        [
          [-r * 0.6, r * 0.8, r * 0.6],
          [0, r * 0.85, r * 0.65],
          [r * 0.5, r * 0.7, r * 0.5],
        ],
        (i2, j) => (j === 1 || j === 2 ? 13 : 14),
        0,
        0,
      );
      box(q, 0, -r * 0.1, 0, r * 1.2, 0.2, r, 15);
      for (let j = 0; j < 3; j++) box(q, (rnd() - 0.5) * r, r * 0.3, (rnd() - 0.5) * r, 0.3, 0.3, 0.3, rnd() < 0.5 ? 4 : 2, 1);
    }
    const m = mesh(q, p, basis(norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5])), 1500, r * 1.3);
    PRO_DEB.push({ m, r: r * 0.62, ax: norm([rnd() - 0.5, rnd() - 0.5, rnd() - 0.5]), sp: 0.03 + rnd() * 0.12 });
  }
  seed = sv;
  return PRO_DEB;
}
function debTick(dt) {
  for (const d of proDebris()) {
    yawB(d.m, d.sp * dt);
    rollB(d.m, d.sp * dt * 0.6);
  }
}
function hollowsMeshes() {
  const pro = S && S.f.pro >= 1 && S.f.pro < 6;
  return [
    ...(pro ? [] : [...H_PIECES.map(p => p.m), ...LURE_L]),
    ...(S && S.f.pro >= 1 ? [RUN_F] : []),
    ...(pro ? [VIGIL, ...proDebris().map(d => d.m), ...(S.f.pro < 4 ? [TITHE, ...RAID3] : [RAID3[2]])] : []),
  ];
}
const nearHollows = p => len(sub(p, H0)) < 3500;
// scene one: the ambush, out in the Long Dark between the fleet's clusters. Nothing out here but you, the Vigil and the stars
const SC_AMBUSH = {
  meshes: T => [
    RUN_F,
    VIGIL,
    ...(T > 53.6 ? proDebris().map(d => d.m) : []),
    ...(T < 70 ? [RUN_R] : []),
    ...(T > 40 && T < 78 ? [HAUL] : []),
    ...(T > 35.4 ? RAID3 : []),
    ...(T > 49 ? [TITHE] : []),
  ],
  lines: T => {
    const L = [];
    if (T >= 44 && T < 70) {
      const k = ease((T - 44) / 1.1);
      for (const s of [-1, 1]) {
        const a = toW(HAUL, [s * 7, -6, 34]),
          b = toW(RUN_R, [s * 3, 4, -6]);
        L.push([a, lerp3(a, b, k), 13]);
      }
    }
    if (T >= 48 && T < 53.5) {
      const a = T * 4,
        j = toW(RUN_R, [Math.cos(a) * 4, Math.sin(a) * 4, 2.2]);
      L.push([toW(HAUL, [0, -8, 33]), j, ((T * 20) | 0) % 2 ? 11 : 12]);
    }
    RAID3.forEach((m, i) => {
      const t0 = 56 + 7 + i * 1.5;
      if (T > t0 - 1 && T < t0 + 6) {
        const a = toW(m, [0, 0, 4]);
        L.push([
          a,
          toW(
            VIGIL,
            VDOCK[i].map((v, k) => (k === 0 ? v * 0.82 : v)),
          ),
          13,
        ]);
      }
    });
    return L;
  },
  tick: (T, dt, c) => {
    proPose(T);
    if (T >= 35.5 && !c.lit) {
      c.lit = 1;
      c.flash = 0.5;
      sfx("alert");
      RAID3.forEach(m => boom(m.pos, 18, [2, 3, 12]));
    }
    if (T > 36.5 && T < 47 && Math.random() < dt * 6) {
      const i = (Math.random() * 3) | 0,
        a = RAID3[i].pos,
        vig = Math.random() < 0.4,
        tg = add(vig ? VIGIL.pos : RPOS(T), [(Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 8]);
      c.bolts.push({
        p: a.slice(),
        v: mul(norm(sub(tg, a)), 260),
        l: 1.5,
        c: 2,
        hit: vig ? () => VIGIL.pos : () => RPOS(CINE ? CINE.T : T),
      });
      snd("laser");
    }
    if (T >= 48 && T < 53.5 && Math.random() < 0.7) {
      const a = T * 4;
      PARTS.push({
        p: toW(RUN_R, [Math.cos(a) * 4, Math.sin(a) * 4, 2.2]),
        v: mul(norm([Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5]), 8 + Math.random() * 20),
        l: 0.3 + Math.random() * 0.4,
        c: Math.random() < 0.5 ? 12 : 4,
      });
    }
    if (T >= 53.5 && !c.broke) {
      c.broke = 1;
      boom(toW(RUN_R, [0, 0, 2.5]), 70, [12, 4, 3, 2, 11]);
      snd("boom");
      sfx("kill");
      rumble(600, 1, 0.8);
      c.flash = 1;
      c.shake = 1.4;
    }
    if (T >= 44 && !c.harp) {
      c.harp = 1;
      sfx("gun");
      rumble(200, 0.6, 0.4);
      c.shake = 0.6;
    }
    RAID3.forEach((m, i) => {
      const t0 = 56 + 7 + i * 1.5;
      if (T >= t0 && !(c.dk & (1 << i))) {
        c.dk = (c.dk || 0) | (1 << i);
        snd("door");
        c.shake = Math.max(c.shake, 0.15);
      }
    });
  },
  shots: [
    {
      d: 7,
      black: 1,
      hold: 1,
      card: [
        "COURIER OFFICE OF THE CONCORD",
        "Manifest 7-0-4 &middot; Cargo: the Sealed Tally &middot; Escort: the Vigil, Overseer Anselm Roe &middot; Courier: no name, seal 41",
      ],
      sub: "Some cargo is worth more than the one who carries it.",
    },
    {
      d: 12,
      fi: 4,
      card: ["THE LONG DRIFT", "Year 4,117 of the Drift &middot; The Long Dark"],
      sub: "Forty thousand ships fall through the dark, toward a world no one alive has seen.",
      cam: (k, t, T) => [HW([-240, 70 - k * 20, -1520 + k * 160]), lerp3(RPOS(T), VIGIL.pos, 0.5)],
    },
    {
      d: 10,
      card: null,
      sub: "Between the fleet's clusters lies the Long Dark. Days of nothing. No beacons, no patrols, no one to hear.",
      cam: (k, t, T) => [add(RPOS(T), HD([-34, 8, -12 + k * 24])), add(RPOS(T), HD([0, 0, 12]))],
    },
    {
      d: 8,
      sub: "In your vault rides the Sealed Tally: the outer ships' votes on the Turning, bound for the Council.",
      cam: (k, t, T) => [add(RPOS(T), HD([26, 12, -40 + k * 12])), add(RPOS(T), HD([0, 0, -2]))],
    },
    {
      d: 9,
      sub: "Beside you flies the Vigil. Overseer Anselm Roe has watched every sealed vote since he was young.",
      cam: (k, t, T) => [add(VIGIL.pos, HD([44 - k * 10, 14, 34 - k * 46])), VIGIL.pos],
    },
    {
      d: 6.5,
      who: "OVERSEER ROE",
      sub: "Courier. Eleven hours to the Concord. Keep your lights low and your seal unbroken.",
      cam: (k, t, T) => [add(RPOS(T), HD([-10, 5, -30])), lerp3(VIGIL.pos, RPOS(T), 0.15)],
    },
    {
      d: 6.5,
      sub: "Then the dark opens its eyes.",
      shake: 0.05,
      cam: (k, t, T) => [add(RPOS(T), HD([-22, 9, -46])), add(RPOS(T), HD([70, 14, 260]))],
    },
    {
      d: 6,
      who: "UNKNOWN SHIP",
      sub: "Cut your drives. Both of you.",
      shake: 0.15,
      beat: c => {
        c.shake = 0.8;
        snd("boom");
      },
      cam: (k, t, T) => {
        const m = RAID3.reduce((a, r) => add(a, mul(r.pos, 1 / 3)), [0, 0, 0]);
        return [add(RPOS(T), HD([-10, 5, -22])), lerp3(m, RPOS(T), 0.35)];
      },
    },
    {
      d: 5.5,
      who: "ODA VESK",
      sub: "Nothing personal, courier. The Council sells our children by the ton.",
      cam: (k, t, T) => [HW([150, 50, -30 + k * 20]), lerp3(RPOS(T), HAUL.pos, 0.45)],
    },
    {
      d: 8.5,
      who: "ODA VESK",
      sub: "Tonight, we sell their votes.",
      fx: (t, dt, c) => {
        if (t < 2) c.shake = Math.max(c.shake, t * 0.1);
      },
      cam: (k, t, T) => [add(lerp3(VIGIL.pos, RPOS(53), 0.6), HD([0, 26, -40 - k * 12])), lerp3(RUN_R.pos, HAUL.pos, 0.2)],
    },
    {
      d: 8,
      sub: "Your vault goes with them, into the dark. The rest stay, and latch on to the Vigil like ticks.",
      cam: (k, t, T) => [add(VIGIL.pos, HD([46, 22, -44 + k * 16])), add(VIGIL.pos, HD([0, 0, -4]))],
    },
    {
      d: 8,
      fo: 2.6,
      who: "ODA VESK",
      sub: "Take the Overseer alive. Leave the courier to the dark.",
      cam: (k, t, T) => [toW(RUN_F, [1.5, 4.5, -1]), VIGIL.pos, RUN_F.u],
    },
    { d: 6, black: 1, card: ["I &middot; THE LONG DARK", ""], sub: "Cold. Dark. Breathe." },
  ],
};
// scene two: leaving the Vigil in the Unchained cutter, with or without the Overseer
const SC_HELM = {
  meshes: T => [RUN_F, VIGIL, TITHE, ...RAID3, ...proDebris().map(d => d.m)],
  tick: (T, dt) => {
    const v = vigPose(80),
      d0 = toW({ pos: v.p, ...v }, TDOCK),
      f = norm(lerp3(v.f, HD(norm([-0.3, 0.1, 1])), ease((T - 1) / 4))),
      b = basis(f, v.u);
    setM(TITHE, { p: add(add(d0, mul(v.r, -Math.min(T, 2) * 3)), mul(f, T < 2 ? 0 : 5 * (T - 2) ** 2)), ...b });
    TITHE.thr = T > 2 ? 1 : 0;
  },
  shots: [
    {
      d: 7,
      fi: 1.2,
      sub: "The Red Tithe pushes off the Vigil's side. Her crew never sees you go.",
      cam: (k, t, T) => [add(VIGIL.pos, HD([-46, 16, -30])), TITHE.pos],
    },
    {
      d: 7,
      fo: 1.8,
      sub: "Eight kilometres to the Concord. Somebody has to tell them.",
      cam: (k, t, T) => [add(TITHE.pos, HD([0, 7, -42])), add(TITHE.pos, HD([0, 0, 500]))],
    },
  ],
};
// scene three: arriving at the Concord under Guard guns
const ARR0 = add(DOCK_PT, [40, 40, 760]),
  ARRP = T => lerp3(ARR0, add(DOCK_PT, [0, 0, 10]), ease(T / 23)),
  GUARDS = [0, 1].map(() => mesh(shuttleQuads(), [0, 0, 0], null, 1200, 8));
const SC_ARRIVE = {
  meshes: T => [...ARKS, ...STN, ...TRAFFIC.map(t => t.m), ...(T > 5 ? GUARDS : []), TITHE],
  tick: T => {
    const p = ARRP(T),
      f = norm(sub(add(DOCK_PT, [0, 0, -50]), p));
    setM(TITHE, { p, ...basis(f, [0, 1, 0]) });
    GUARDS.forEach((g, i) => {
      const s = i ? 1 : -1,
        q = add(p, [s * 18, 6, -12 + (1 - ease((T - 5) / 3)) * 120]);
      setM(g, { p: q, ...basis(f, [0, 1, 0]) });
    });
  },
  shots: [
    {
      d: 9,
      fi: 1.5,
      sub: "The Concord. A million people under ceilings fifty storeys high, and the forty seats that rule the fleet.",
      cam: (k, t, T) => [add(DOCK_PT, [-320, -140, 620 - k * 60]), lerp3(TITHE.pos, [0, -200, 0], 0.45)],
    },
    {
      d: 8,
      who: "CONCORD GUARD",
      sub: "Unregistered cutter, you are flying Unchained red. Cut your drive. Keep your hands where we can see them.",
      cam: (k, t, T) => [add(TITHE.pos, [30, 10, 40]), TITHE.pos],
    },
    { d: 6, fo: 2.4, sub: "Home. Or the nearest thing to it.", cam: (k, t, T) => [add(DOCK_PT, [20, 30, 160]), TITHE.pos] },
  ],
};

// --- the walking parts: the broken cabin and the pirate cutter, each a small hand-made deck
function genDeck(id, w, h, rooms, cb) {
  const map = [];
  for (let y = 0; y < h; y++) map.push(Array(w).fill("#"));
  for (const [x0, y0, x1, y1] of rooms) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) map[y][x] = ".";
  const props = [],
    lamps = [],
    npcs = [],
    things = [],
    enemies = [];
  const put = (m, x, y, fa, o) => props.push(Object.assign({ m, x, y, fa: fa || 0 }, o || {}));
  cb({ map, put, lamps, npcs, things, enemies });
  dressWalls(map, props, w, h, 0.22);
  const P2 = [];
  for (const p of props) {
    const M = PROP_M[p.m];
    if (!M) continue;
    const a = Math.abs(Math.sin(p.fa)) > 0.7;
    p.mm = M;
    p.h = M.Z * M.s;
    p.hx = ((a ? M.X : M.Y) * M.s) / 2;
    p.hy = ((a ? M.Y : M.X) * M.s) / 2;
    P2.push(p);
  }
  for (const n of npcs) {
    n.spr = n.vox.idle.por;
    n.pose = "idle";
    n.si = 0;
    n.t = 0;
    n.attnT = 0;
    n.barkT = 99;
    n.phase = 0;
    n.bub = null;
    n.hx = n.x;
    n.hy = n.y;
    n.hroute = n.route;
  }
  const fl = [],
    cl = [];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      fl.push(FLT[0][(hsh(x, y, 60) * 4) | 0]);
      cl.push(CEILS[(hsh(x, y, 61) * CEILS.length) | 0]);
    }
  for (const l of lamps) cl[(l.y | 0) * w + (l.x | 0)] = CEIL_LAMP;
  return {
    id,
    kind: "deck",
    MW: w,
    MH: h,
    MAP: map,
    FLR: new Uint8Array(w * h),
    CFL: fl,
    CCL: cl,
    PROPS: P2,
    LAMPS: lamps,
    NPCS: npcs,
    things,
    enemies,
    nomap: 1,
    pools: { base: WV.ship },
    fcat: new Array(w * h).fill("s"),
    def: { id: "hollows", n: "The Long Dark", d: "" },
  };
}
const PRO_AIR = 240;
function genWreck() {
  return Object.assign(
    genDeck(
      "wreck",
      18,
      8,
      [
        [1, 2, 3, 5],
        [5, 1, 11, 6],
        [13, 2, 15, 5],
        [4, 3, 4, 4],
        [12, 3, 12, 4],
      ],
      ({ map, put, lamps, things }) => {
        map[3][0] = map[4][0] = "H";
        for (let y = 2; y <= 5; y++) map[y][16] = "W";
        for (let x = 6; x <= 10; x++) map[0][x] = "W";
        put("lockers", 8, 1.35, PI / 2);
        put("lockers", 10.2, 1.35, PI / 2);
        put("bunk", 6, 6.1, 0);
        put("console", 15.2, 3.5, PI);
        put("crate", 2.2, 2.6, 0.4);
        put("spool", 10.5, 5.6, 0);
        put("crateM", 6.6, 3.2, 1.2);
        put("pipes", 2.6, 5.4, 0);
        put("crate", 9.4, 4.6, 0.7);
        put("crate", 14.2, 2.4, 0.3);
        lamps.push(
          { x: 8, y: 3.5, r: 4.5, i: 0.32, fl: 1 },
          { x: 14, y: 3.5, r: 3.5, i: 0.3, fl: 0 },
          { x: 2, y: 4, r: 3, i: 0.38, fl: 1 },
        );
        things.push(
          {
            x: 8,
            y: 1.9,
            n: "Weapons locker",
            a: () => (S.f.proGun ? "Empty" : "Take your sidearm"),
            f: () => {
              if (S.f.proGun) return toast("Empty. You already took everything.", 2);
              S.f.proGun = 1;
              S.supp = 1;
              GUNM = gunModel(LOOK, S.supp);
              S.res = Math.max(S.res, 36);
              S.mag = MAGN();
              if (!S.armed) toggleGun();
              sfx("reload");
              toast(
                "<b>Pulse pistol, suppressed</b><br><small>Courier Office issue, with a suppressor screwed on: a soft cough instead of a crack, and a small flash. Three cell packs. H holsters it; Q strikes with it. Take the suppressor off in your pack (I) for full damage.</small>",
                5,
              );
            },
          },
          {
            x: 10.2,
            y: 1.9,
            n: "Suit locker",
            a: () => (S.f.proSuit ? "Empty" : "Put on the vacuum suit"),
            f: () => {
              if (S.f.proSuit) return toast("Empty.", 2);
              S.f.proSuit = 1;
              snd("door");
              toast(
                "<b>Vacuum suit</b><br><small>Ninety seconds of air in the pack, and a cracked visor. It will have to do.</small>",
                3.5,
              );
            },
          },
          {
            x: 6,
            y: 5.5,
            n: "Emergency kit",
            a: () => (S.f.proKit ? "Empty" : "Patch yourself up"),
            f: () => {
              if (S.f.proKit) return toast("Nothing left in it.", 2);
              S.f.proKit = 1;
              S.hp = S.maxHp;
              snd("blip");
              toast("Foam on the cuts, a stim in the thigh. You can stand straight again.", 3);
            },
          },
          {
            x: 14.6,
            y: 3.5,
            n: "Flight console",
            a: () => "Read the last log",
            f: () =>
              say(
                { name: "Flight console", spr: portraitTram },
                "RUNNER SEVEN · COURIER OFFICE OF THE CONCORD. VAULT COUPLING: SEVERED. DRIVE: GONE WITH THE VAULT. BEACON: CUT. CABIN AIR: " +
                  Math.max(0, Math.ceil(S.f.proAir || 0)) +
                  " S. Last contact: a cutter, call sign RED TITHE, holding forty metres off the breach.",
                [bye("Close the log.")],
              ),
          },
        );
      },
    ),
    {
      n: "Runner Seven",
      region: x => (x < 4 ? "The breach" : x < 12 ? "Cabin" : "Cockpit"),
      onDown: () => {
        toast("You black out... and come to on the deck, gasping. The scrubbers found one more breath for you.", 4);
        proWake(true);
      },
      tick: dt => {
        DARK = 0.18 - BRIGHT * 0.5;
        if (MODE !== "walk") return;
        if (CUR.wake > 0) {
          CUR.wake -= dt;
          if (CUR.wake < 2.2) P.pitch += (-8 - P.pitch) * Math.min(1, dt * 1.3);
        }
        S.f.proAir = (S.f.proAir ?? PRO_AIR) - dt;
        if (TIME % 2.6 < dt) alarmBeep();
        if (S.f.proAir <= 0) {
          S.f.proAir = PRO_AIR;
          playerDown();
        }
      },
      useTile: t => {
        if (t === "H") {
          setPrompt(S.f.proSuit ? "Step out through the breach" : "The breach (you need a suit first)", () => {
            if (!S.f.proSuit) return toast("Torn plastic, and vacuum behind it. Not without a suit.", 2.5);
            goEVA("pro");
          });
          return true;
        }
        if (t === "W") {
          setPrompt("Look out", () =>
            toast(
              CUR.MAP[3][16] === "W" && P.x > 12
                ? "Stars, slowly turning. Forty metres off: a small red cutter, its airlock lit green. Someone left the door on."
                : "Dead hulls in every direction. No lights but one: the cutter they left behind.",
              3.5,
            ),
          );
          return true;
        }
        return false;
      },
    },
  );
}
// the Vigil inside: stern to bow, a maintenance lock, the engine room, the archive hold of sealed ballots, crew quarters,
// the mess and its little chapel (with the port airlock where the Red Tithe is clamped), a corridor, the brig, and the bridge
const VIG_BRIDGE = 37;
function genVigil() {
  return Object.assign(
    genDeck(
      "vigil",
      46,
      17,
      [
        [1, 7, 3, 9],
        [5, 2, 13, 14],
        [15, 2, 24, 14],
        [26, 1, 31, 5],
        [26, 7, 31, 14],
        [33, 8, 35, 12],
        [33, 2, 35, 6],
        [37, 3, 44, 14],
        [4, 8, 4, 8],
        [14, 8, 14, 8],
        [25, 4, 25, 4],
        [25, 11, 25, 11],
        [28, 6, 28, 6],
        [32, 10, 32, 10],
        [34, 7, 34, 7],
        [36, 10, 36, 10],
      ],
      ({ map, put, lamps, npcs, things, enemies }) => {
        for (const [x, y] of [
          [4, 8],
          [14, 8],
          [25, 4],
          [25, 11],
          [28, 6],
          [32, 10],
          [34, 7],
          [36, 10],
        ])
          map[y][x] = "D";
        for (let y = 7; y <= 9; y++) map[y][0] = "H";
        map[15][28] = map[15][29] = "H";
        for (let y = 5; y <= 12; y++) map[y][45] = "W";
        for (let x = 38; x <= 43; x++) map[2][x] = "W";
        // maintenance lock
        put("lockers", 2, 7.35, PI / 2);
        put("pipes", 2.4, 9.6, 0);
        // engine room: two big generators, tanks, a spool, crates for cover
        put("generator", 7.5, 2.7, PI / 2);
        put("generator", 11.2, 2.7, PI / 2);
        put("tanks", 6, 13.3, 0);
        put("tanks", 12.4, 13.3, 0);
        put("pipes", 9.2, 13.6, 0);
        put("spool", 8.2, 8.6, 0);
        put("crate", 10.6, 7, 0.3);
        put("crate", 6.4, 9.8, 0.2);
        put("crateM", 11.8, 10.6, 0);
        put("console", 12.8, 5.6, PI);
        put("cart", 8.6, 11.4, 0.4);
        put("crateM", 6.2, 6.2, 0);
        // the archive hold: shelves of sealed ballot boxes in rows, stacked cargo
        for (const [x, y] of [
          [16.6, 4.4],
          [18.8, 4.4],
          [22.4, 4.4],
          [16.6, 7.6],
          [20, 7.6],
          [23, 7.6],
        ])
          put("shelf", x, y, 0);
        put("stack", 16.2, 12.6, 0);
        put("stack", 21.6, 12.4, 0);
        put("crate", 18.6, 10.6, 0.4);
        put("crate", 23.6, 13.4, 0);
        put("crateM", 19.8, 12.9, 0);
        put("crate", 24, 10.4, 0.2);
        put("crateM", 17.4, 9.8, 0.6);
        // crew quarters
        put("bunk", 27.4, 1.5, 0);
        put("bunk", 30.2, 1.5, 0);
        put("table", 28.6, 3.9, 0);
        put("lockers", 31.4, 3.8, PI);
        // mess and chapel
        put("table", 27.6, 9.2, 0);
        put("table", 30.2, 9.2, 0);
        put("bench", 27.6, 10.3, 0);
        put("bench", 30.2, 10.3, 0);
        put("bench", 27.6, 8.1, 0);
        put("counter", 31.4, 7.8, PI);
        put("lectern", 28.6, 13.4, 0);
        put("brazier", 26.6, 13.4, 0);
        put("brazier", 30.6, 13.4, 0);
        put("crate", 33.5, 11.7, 0);
        put("bunk", 34.2, 2.5, 0);
        // the bridge
        put("console", 39.5, 3.4, 0);
        put("console", 42.4, 3.4, 0);
        put("seat", 40, 5, 0);
        put("seat", 42.6, 5, 0);
        put("console", 44.4, 8.6, PI);
        put("hologram", 39.8, 11.4, 0);
        put("crate", 38, 13.4, 0.2);
        put("crateM", 43.6, 13.2, 0);
        lamps.push(
          { x: 2, y: 8, r: 2.5, i: 0.45, fl: 1 },
          { x: 9, y: 5, r: 5, i: 0.42 },
          { x: 9, y: 11.5, r: 4, i: 0.38, fl: 1 },
          { x: 19, y: 6, r: 5, i: 0.5 },
          { x: 20, y: 12, r: 4, i: 0.42 },
          { x: 28.5, y: 3, r: 3.5, i: 0.5 },
          { x: 28.5, y: 10.5, r: 5, i: 0.62 },
          { x: 34, y: 10, r: 2.5, i: 0.5 },
          { x: 34, y: 4, r: 2.5, i: 0.35, fl: 1 },
          { x: 41, y: 6, r: 5, i: 0.58 },
          { x: 41, y: 12, r: 4, i: 0.5 },
        );
        for (const [x, y, fa, pat, o] of [
          [
            8.5,
            6.5,
            0,
            [
              [8.5, 6.5],
              [11.6, 11.8],
              [6.6, 11.9],
            ],
          ],
          [12.2, 9.4, PI],
          [
            17.8,
            5.95,
            0,
            [
              [15.6, 5.95],
              [23.6, 5.95],
              [23.6, 9.1],
              [15.6, 9.1],
            ],
          ],
          [21.5, 11.2, PI / 2],
          [28.8, 3.2, PI * 0.5],
          [27, 12, 0],
          [
            30.6,
            11.6,
            PI,
            [
              [30.6, 11.6],
              [30.6, 7.4],
              [26.8, 7.4],
            ],
          ],
          [38.4, 8, 0, null, { bridge: 1 }],
          [43.4, 5.2, PI, null, { bridge: 1 }],
          [41.4, 11, -PI / 2, null, { bridge: 1, hp: 170, lt: 1 }],
        ]) {
          const e = mkFoe(x, y);
          e.fa = fa;
          if (pat) e.pat = pat;
          Object.assign(e, o || {});
          enemies.push(e);
        }
        const look = { skin: 2, hair: 13, suit: 13, dark: 0, acc: 12, mouth: 0, coat: true, style: "short" },
          il = { skin: 3, hair: 12, suit: 1, dark: 0, acc: 4, mouth: 1, coat: true, style: "short" };
        const vx = l => ({
          idle: voxPerson(l, "idle"),
          a: voxPerson(l, "idle"),
          b: voxPerson(l, "idle"),
          work: voxPerson(l, "idle"),
        });
        npcs.push(
          {
            id: "roe",
            name: "Overseer Anselm Roe",
            x: 42.6,
            y: 9.4,
            fa: PI,
            att: "busy",
            sp: 0,
            look,
            vox: vx(look),
            route: [{ wait: 99, face: PI }],
            onTalk: roeTalk,
          },
          {
            id: "ilo",
            name: "Ilo Marr, bond-broker",
            x: 34.6,
            y: 3.4,
            fa: PI / 2,
            att: "busy",
            sp: 0,
            look: il,
            vox: vx(il),
            route: [{ wait: 99, face: PI / 2 }],
            onTalk: iloTalk,
          },
        );
        things.push(
          {
            x: 2,
            y: 7.8,
            n: "Lock locker",
            a: () => (S.f.proCells ? "Empty" : "Take the spare cells"),
            f: () => {
              if (S.f.proCells) return toast("Empty.", 2);
              S.f.proCells = 1;
              S.res += 24;
              sfx("reload");
              toast("Two cell packs, Vigil issue. +24 cells.", 2.5);
            },
          },
          {
            x: 31,
            y: 3.8,
            n: "Med cabinet",
            a: () => (S.f.proMed ? "Empty" : "Take the med patches"),
            f: () => {
              if (S.f.proMed) return toast("Empty.", 2);
              S.f.proMed = 1;
              S.meds = (S.meds || 0) + 2;
              snd("blip");
              toast("Two med patches. G injects one.", 2.5);
            },
          },
          {
            x: 44,
            y: 8.6,
            n: "Lieutenant's slate",
            a: () => (S.f.proNote ? "Read it again" : "Read it"),
            f: () => {
              S.f.proNote = 1;
              say(
                { name: "Slate · signed O. Vesk", spr: portraitTram },
                '"Kesh: the Overseer stays alive until I have the Tally open. Every name on the Turning list is one of ours. Forty seats decided which ships get the new sails and which are left in the dark, and they never asked us. If the Tally reaches the chamber, our hulls are left behind for good. We are not stealing votes. We are stealing our lives back. Bring Roe to the Sump. Leave the courier."',
                [bye("Keep the slate.")],
              );
            },
          },
        );
      },
    ),
    {
      n: "The Vigil",
      stealth: 1,
      region: x =>
        x < 4
          ? "Maintenance lock"
          : x < 14
            ? "Engine room"
            : x < 25
              ? "Archive hold"
              : x < 32
                ? P && P.y < 6
                  ? "Crew quarters"
                  : "Mess and chapel"
                : x < VIG_BRIDGE
                  ? "Corridor"
                  : "Bridge",
      onDown: () => {
        toast("You go down... and come round in the maintenance lock. They dragged you there to space you, and got careless.", 4);
        S.hp = S.maxHp;
        for (const e of ENEMIES) if (!e.dead) e.hp = Math.max(e.hp, 100);
        goWalk(2, 8, 0);
        goHostile("They know you're aboard!");
      },
      tick: dt => {
        const f = S.f;
        if (f.proRoe) return;
        const bg = ENEMIES.filter(e => e.bridge),
          alive = bg.filter(e => !e.dead);
        if (!alive.length) {
          f.proRoe = "saved";
          snd("blip");
          toast("The bridge is yours. Overseer Roe is alive.<br><small>Talk to him.</small>", 4);
          return;
        }
        if (P && P.x > VIG_BRIDGE - 1 && !CUR.seenB) {
          CUR.seenB = 1;
          toast(
            '<b>LIEUTENANT KESH</b>: "...and when the courier\'s people come asking, you tell them the dark took you, Overseer."',
            4.5,
          );
        }
        if (HOSTILE) {
          if (CUR.execT == null) {
            CUR.execT = 60;
            toast(
              'Someone on the bridge shouts: "Bring the Overseer! If they get past the hold, he dies!"<br><small>Get to the bridge in time.</small>',
              4.5,
            );
          }
          CUR.execT -= dt;
          if (CUR.execT <= 0) {
            f.proRoe = "dead";
            const i = NPCS.findIndex(n => n.id === "roe");
            if (i >= 0) NPCS.splice(i, 1);
            sfx("egun");
            toast("A single shot, from the bridge. Overseer Roe is dead.", 4.5);
          }
        }
      },
      useTile: t => {
        if (t === "H") {
          if (P.x < 5) {
            setPrompt("The maintenance lock", () => toast("Vacuum outside, and the way you came in. The job is in here.", 2.5));
            return true;
          }
          setPrompt(
            S.f.proRoe ? "Cross into the Red Tithe and take her helm" : "The port airlock (the Red Tithe is clamped here)",
            () => {
              if (!S.f.proRoe) return toast("Not without the Overseer. He's on the bridge.", 2.5);
              if (ENEMIES.some(e => !e.dead && Math.hypot(e.x - P.x, e.y - P.y) < 7))
                return toast("Not with them right behind you.", 2.5);
              proHelm();
            },
          );
          return true;
        }
        if (t === "W") {
          setPrompt("Look out", () =>
            toast(
              P.y < 4
                ? "Stars, and in them, very far away, the lights of the fleet."
                : "Your runner, dark and turning slowly, a few hundred metres off. Nothing else, all the way to the stars.",
              3.5,
            ),
          );
          return true;
        }
        return false;
      },
    },
  );
}
function roeTalk(n) {
  const f = S.f;
  if (!f.proRoe) return say(n, "He looks past you at the guards, and says nothing.", [bye()]);
  return say(
    n,
    f.proRoeMet
      ? "Their cutter is clamped to our port lock, in the chapel. Take it. I'm coming with you."
      : "You came for me. A courier with no name, and the only one who came.",
    roeOpts(n),
  );
}
function roeOpts(n) {
  const f = S.f,
    o = [];
  f.proRoeMet = 1;
  if (!f.proRoeWho)
    o.push({
      t: "Who were they?",
      act: () => {
        f.proRoeWho = 1;
        say(
          n,
          "The Unchained. Oda Vesk's people. Bond-slaves who broke their chains and took ships. They wanted me alive: an Overseer's seal opens a Tally without spoiling it.",
          roeOpts(n),
        );
      },
    });
  if (!f.proSump)
    o.push({
      t: "Where did they take the Tally?",
      act: () => {
        f.proSump = 1;
        say(
          n,
          "The Sump. Kesh said it twice, as if I'd be glad to hear it. A dead water tanker past the Warren hulls, where the Unchained sell what they steal.",
          roeOpts(n),
        );
      },
    });
  o.push({
    t: "Can you walk?",
    act: () =>
      say(
        n,
        "Far enough. Their cutter is clamped to our port lock, in the chapel. We take it to the Concord, and we tell the Guard everything.",
        [bye("Stay close.")],
      ),
  });
  o.push(bye());
  return o;
}
function iloTalk(n) {
  const f = S.f;
  return say(
    n,
    f.proIlo === 1
      ? "I'll keep my head down. Get us to the Concord, courier."
      : f.proIlo === -1
        ? "..."
        : "You're not one of them. Thank the forty seats. Get me out of these.",
    iloOpts(n),
  );
}
function iloOpts(n) {
  const f = S.f,
    o = [];
  if (!f.proIloWho)
    o.push({
      t: "Who are you?",
      act: () => {
        f.proIloWho = 1;
        say(
          n,
          "Ilo Marr. Bond-broker, Lantern Syndicate. I buy Unvoted debt, and sell it on. All legal, all filed with the Council. They took my tug two days ago. They mean to space me for it.",
          iloOpts(n),
        );
      },
    });
  if (!f.proSump)
    o.push({
      t: "Where did they take my vault?",
      act: () => {
        f.proSump = 1;
        say(
          n,
          "The Sump. A dead water tanker past the Warren hulls, where the Unchained sell what they steal. Vesk said the Tally was worth more than water. Someone out there wants the Turning list to pass, or wants to sell it back to the Council. Either way she gets rich.",
          iloOpts(n),
        );
      },
    });
  if (!f.proIlo) {
    o.push({
      t: "I'll cut you loose.",
      act: () => {
        f.proIlo = 1;
        addRep("syndicate", 1);
        snd("blip");
        say(n, "You won't regret it. I have friends on the Council, courier. Friends remember.", [bye()]);
      },
    });
    o.push({
      t: "You sell people. Stay in your chains.",
      act: () => {
        f.proIlo = -1;
        addRep("unvoted", 1);
        say(
          n,
          "You'll leave me for them? They'll space me! ...Vesk was right about your kind. Couriers carry whatever they're paid to.",
          [bye()],
        );
      },
    });
  }
  o.push(bye());
  return o;
}
// --- the flow
function startPrologue() {
  S.f.pro = 0;
  S.f.proAir = PRO_AIR;
  S.armed = false;
  S.shield = 10;
  proPose(0);
  cine(SC_AMBUSH, () => {
    proPose(80);
    S.f.pro = 1;
    proWake(false);
  });
}
function proWake(again) {
  useLevel(getLevel("wreck"));
  goWalk(7.2, 4.4, PI);
  P.pitch = -120;
  CUR.wake = 4;
  P.ta = P.a = PI - 0.4;
  S.hp = again ? S.maxHp : 2;
  if (again) S.f.proAir = PRO_AIR;
  if (!again)
    toast(
      "You wake on the deck of your cabin. Your ears are ringing. Red lights. An alarm.<br><small>The air will not last. Find your sidearm and a suit.</small>",
      6,
    );
}
function proHelm() {
  S.f.pro = 4;
  HOSTILE = false;
  cine(SC_HELM, () => goFly("pro"));
}

function proArrive() {
  S.f.pro = 5;
  RAIDERS = [];
  SBOLTS = [];
  setPrompt(null);
  if (SKIFF.q0) {
    SKIFF.quads = SKIFF.q0;
  }
  cine(SC_ARRIVE, () => {
    const L = getLevel("bay"),
      k = L.skiff;
    useLevel(L);
    goWalk(k.ex, k.ey, k.ea);
    inesReport();
  });
}
function inesReport() {
  const n = LEVELS.spire.NPCS.find(n => n.id === "ines"),
    who = { name: "Cmdr Ines Halvard, Concord Guard", spr: n ? n.spr : portraitTram },
    f = S.f;
  const main = () => {
    const o = [];
    if (!f.proAskV)
      o.push({
        t: "Who leads them?",
        act: () => {
          f.proAskV = 1;
          say(
            who,
            "Oda Vesk. Born on a debt-hull in the Warren, sold at nine, broke her chains at twenty. Half the lower decks call her a saint. The Council calls her the reason we need more Guard.",
            main(),
          );
        },
      });
    if (f.proSump && !f.proAskS)
      o.push({
        t: "They're taking it to the Sump.",
        act: () => {
          f.proAskS = 1;
          say(
            who,
            "The Sump. That's Lantern water. If the Syndicate buys the Tally, the outer ships' votes go to whoever pays the most. Good. Now I know where to look.",
            main(),
          );
        },
      });
    if (f.proNote && !f.proSlate)
      o.push({
        t: "Show her Vesk's slate.",
        act: () =>
          say(
            who,
            'She reads it twice. "Every name on the Turning list is one of ours." ...Where did you get this? If the Speaker sees it, he\'ll have every Unvoted hull searched by morning.',
            [
              {
                t: "Take it. It's evidence.",
                act: () => {
                  f.proSlate = "guard";
                  S.cr += 60;
                  addRep("guard", 1);
                  say(who, "Good. It goes in my safe, not his fire. Sixty credits for your trouble.", main());
                },
              },
              {
                t: "I'll keep it. People should know what the list is.",
                act: () => {
                  f.proSlate = "kept";
                  addRep("unvoted", 1);
                  say(who, "Then keep it out of sight, courier. People have vanished for less.", main());
                },
              },
            ],
          ),
      });
    if (!f.proAskR)
      o.push({
        t:
          f.proRoe === "saved"
            ? "They boarded the Vigil. I got the Overseer out."
            : "They boarded the Vigil. I couldn't save the Overseer.",
        act: () => {
          f.proAskR = 1;
          if (f.proRoe === "saved") {
            S.cr += 80;
            addRep("guard", 1);
            say(
              who,
              "Roe told me. He says you came in through the maintenance lock, alone. Eighty credits from the Council's purse, and the Guard owes you.",
              main(),
            );
          } else
            say(who, "Anselm Roe watched the votes for forty years. ...We'll send a tug for the Vigil. And for him.", main());
        },
      });
    if (f.proIlo === 1 && !f.proAskI)
      o.push({
        t: "I brought someone out: Ilo Marr, a bond-broker.",
        act: () => {
          f.proAskI = 1;
          S.cr += 40;
          say(
            who,
            "Marr? We have wanted him for a year. Debts sold twice, children listed as cargo. He's ours now. Forty credits, and thank you.",
            main(),
          );
        },
      });
    o.push({
      t: "What happens now?",
      act: () =>
        say(
          who,
          "Now you stay in the city and keep your mouth shut. The Courier Office has lent you a skiff, the oldest one it has, on the pad behind you. When the Guard finds where Vesk went, I'll want the one who saw her face.",
          [{ t: "I'll be ready.", act: proDone }],
        ),
    });
    return o;
  };
  say(
    who,
    (f.proRoe === "saved"
      ? "A courier, flying Unchained red, with Overseer Roe in the back. My medics have him. "
      : "A courier, flying Unchained red, and alive. That's a first. ") +
      "Your runner and the Vigil left the outer ships on time. Where is your runner, and where is the vault?",
    [
      {
        t: "The Unchained cut my runner apart. They took the Sealed Tally.",
        act: () =>
          say(
            who,
            'She is quiet for a moment. "The Tally. The outer ships\' votes on the Turning. Without them, the list passes the way the Council wrote it, and every ship on it is left behind in the dark."',
            main(),
          ),
      },
    ],
  );
}
function proDone() {
  close();
  S.f.pro = 6;
  S.f.shipDocked = 1;
  snd("blip");
  setTimeout(
    () =>
      toast(
        "<b>Your skiff</b><br><small>On loan from the Courier Office. Board it on the pad nearby. The Concord is yours to explore while the Guard hunts for Vesk.</small>",
        6,
      ),
    600,
  );
}
function proObjective() {
  const f = S.f,
    air = f.proAir != null ? " · AIR " + Math.max(0, Math.ceil(f.proAir)) + " S" : "";
  if (f.pro === 1)
    return (
      (!f.proGun
        ? "Find your sidearm in the cabin lockers."
        : !f.proSuit
          ? "Put on the vacuum suit from the cabin lockers."
          : "Go to the breach at the back of the cabin and step out.") + (MODE === "walk" ? air : "")
    );
  if (f.pro === 2)
    return MODE === "eva"
      ? "Cross to the Vigil and slip in through the maintenance lock under her stern. Keep out of the sentries' lamps."
      : "Get to the Vigil.";
  if (f.pro === 3) {
    if (f.proRoe === "saved")
      return f.proRoeMet
        ? "Take the Red Tithe: she is clamped to the port airlock in the chapel."
        : "Talk to Overseer Roe on the bridge.";
    if (f.proRoe === "dead") return "Roe is dead. Take the Red Tithe from the port airlock in the chapel, and get out.";
    const x = CUR && CUR.execT != null && HOSTILE ? " · HE DIES IN " + Math.max(0, Math.ceil(CUR.execT)) + " S" : "";
    return (
      (HOSTILE
        ? "Fight through to the bridge and free the Overseer."
        : "Reach the bridge unseen and free the Overseer. C sneaks · Q takes down.") + x
    );
  }
  if (f.pro === 4) return "Fly the Red Tithe to the Concord and dock in the Loading Bay.";
  if (f.pro === 5) return "Report to Commander Halvard.";
  return null;
}

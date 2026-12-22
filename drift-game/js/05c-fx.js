// ===== particle effects: one engine for every plume, puff, spark, flash and wisp of smoke =====
// Particles live in one pool of typed arrays (no garbage while playing). Each has a kind from FXK (data): how it moves
// (drag, gravity, bounce off the deck and walls) and how it looks over its life (a colour and opacity ramp, a size that
// grows from s0 to s1 cells). Kinds are drawn in one of two ways:
//   glow  adds light (engine exhaust, sparks, flashes, embers): overlapping glow piles up toward white, like a flame
//   smoke covers what's behind it (steam, smoke, gun smoke): soft, see-through, thinning as it spreads
//   solid a hard little square in a flat colour (blood, chips, casings): the old pixel bits, now in the same pool
// Each particle is a soft round blob (a streak along its motion for "streak" kinds) drawn into two full-frame layers
// that present() (01-core) lays over the frame, so effects blend smoothly instead of as hard pixels, and fade where
// they meet a wall instead of cutting off. Two worlds use it: the deck (x, y on the map, z up; floor and walls stop
// particles) and space (nothing in the way). Each view ticks with fxTick and draws with fxDraw(its projection).
// Emitters: fxEmit (one), fxBurst (a spray), fxJet (a steady stream from a moving nozzle, spread evenly through the
// frame so a fast ship leaves a smooth plume, not a dotted line).

// the kinds. ramp: [t, r, g, b, a] keys over the life (0..1); s0/s1: size (radius, cells) at birth and death; drag: how
// fast it slows (per second); g: gravity (cells/s², down; negative rises); bounce: kept speed off the deck (deck only);
// soft: how far (cells) it fades out before a wall it's behind; streak: seconds of motion drawn as a line; front: drawn
// over your gun, with no wall in the way (your casings); tink: a sound the first time it lands on the deck; haze, soot:
// what it leaves hanging in the air along its way over its life, and how dark (05d-haze, on the deck only)
const FXK = {
  // steam out of a cracked pipe or a hurt pillar: white, quick to spread and slow, rising, thinning out
  steam: {
    draw: "smoke",
    ramp: [
      [0, 200, 208, 214, 0],
      [0.08, 196, 204, 212, 0.3],
      [0.5, 170, 180, 190, 0.12],
      [1, 150, 160, 172, 0],
    ],
    s0: 0.015,
    s1: 0.16,
    drag: 2.6,
    g: -0.5,
    soft: 0.25,
    haze: 0.08, // what each leaves hanging in the air along its way (05d-haze)
  },
  // dark smoke off a fire: slow, rising, spreading wide
  smoke: {
    draw: "smoke",
    ramp: [
      [0, 70, 62, 58, 0],
      [0.15, 52, 48, 48, 0.55],
      [0.6, 40, 40, 44, 0.3],
      [1, 36, 38, 44, 0],
    ],
    s0: 0.05,
    s1: 0.35,
    drag: 0.9,
    g: -0.35,
    soft: 0.3,
    haze: 0.03,
    soot: 1,
  },
  // the wisp a gunshot leaves at the muzzle
  gunsmoke: {
    draw: "smoke",
    ramp: [
      [0, 190, 186, 176, 0.32],
      [0.4, 160, 160, 160, 0.14],
      [1, 140, 142, 148, 0],
    ],
    s0: 0.012,
    s1: 0.09,
    drag: 3.5,
    g: -0.25,
    soft: 0.15,
    haze: 0.004,
    soot: 0.4,
  },
  // a spark: white-hot, cooling through yellow and orange to a dull red as it falls and bounces
  spark: {
    draw: "glow",
    streak: 0.035,
    ramp: [
      [0, 255, 250, 220, 1.4],
      [0.25, 255, 200, 90, 1.1],
      [0.7, 240, 100, 30, 0.7],
      [1, 150, 40, 20, 0],
    ],
    s0: 0.012,
    s1: 0.008,
    drag: 0.4,
    g: 7,
    bounce: 0.35,
    soft: 0,
  },
  // an ember floating up off a fire
  ember: {
    draw: "glow",
    ramp: [
      [0, 255, 190, 90, 0.9],
      [0.6, 240, 110, 40, 0.6],
      [1, 140, 40, 20, 0],
    ],
    s0: 0.012,
    s1: 0.008,
    drag: 0.6,
    g: -0.4,
    soft: 0,
  },
  // a muzzle flash: a blink of white-yellow light, gone in a couple of frames
  flash: {
    draw: "glow",
    ramp: [
      [0, 255, 245, 210, 2.2],
      [0.4, 255, 190, 90, 1.2],
      [1, 200, 90, 30, 0],
    ],
    s0: 0.04,
    s1: 0.07,
    drag: 0,
    g: 0,
    soft: 0.1,
  },
  // a spent casing flipping out of your gun: brass, it bounces and rings on the deck
  casing: {
    draw: "solid",
    ramp: [
      [0, 255, 205, 117, 1],
      [1, 200, 150, 80, 1],
    ],
    s0: 0.007,
    s1: 0.007,
    drag: 0,
    g: 6,
    bounce: 0.35,
    front: true,
    tink: "tink",
  },
  // a drop of water falling from a leak: a pale bead with a short streak; it bursts into a splash where it lands
  drop: {
    draw: "solid",
    streak: 0.02,
    ramp: [
      [0, 170, 196, 214, 1],
      [1, 150, 180, 200, 1],
    ],
    s0: 0.006,
    s1: 0.006,
    drag: 0,
    g: 9,
    splash: "splash",
  },
  // the splash of a drop on the deck: a few fine beads flicked up and gone
  splash: {
    draw: "solid",
    ramp: [
      [0, 180, 204, 220, 1],
      [1, 120, 150, 170, 1],
    ],
    s0: 0.004,
    s1: 0.003,
    drag: 1,
    g: 7,
  },
  // a puff of cold gas from a suit's or a ship's thrusters in vacuum: white, gone in a moment as it spreads
  dustfall: {
    draw: "smoke",
    ramp: [
      [0, 206, 190, 168, 0],
      [0.06, 206, 190, 168, 0.95],
      [0.5, 160, 150, 140, 0.6],
      [1, 120, 116, 116, 0],
    ],
    s0: 0.16,
    s1: 0.9,
    drag: 0.5,
    g: 1.3,
    soft: 0,
  },
  // broken bits of a ship's vault that come down with it, and hop once
  rubble: {
    draw: "solid",
    ramp: [
      [0, 190, 180, 168, 1],
      [1, 130, 126, 126, 1],
    ],
    s0: 0.045,
    s1: 0.045,
    drag: 0,
    g: 4.6,
    bounce: 0.3,
  },
  coldgas: {
    draw: "smoke",
    ramp: [
      [0, 225, 235, 245, 0.5],
      [0.3, 200, 212, 225, 0.22],
      [1, 180, 190, 205, 0],
    ],
    s0: 0.05,
    s1: 0.5,
    drag: 0,
    g: 0,
    soft: 0,
  },
  // the heart of a blast in space: white-hot, through yellow and orange to a deep red glow, swelling as it slows
  fireball: {
    draw: "glow",
    ramp: [
      [0, 255, 250, 225, 2],
      [0.12, 255, 214, 120, 1.5],
      [0.4, 250, 120, 45, 0.85],
      [0.75, 150, 45, 25, 0.35],
      [1, 70, 20, 20, 0],
    ],
    s0: 0.15,
    s1: 0.55,
    drag: 2.4,
    g: 0,
    soft: 0,
  },
  // a tongue of a fire that burns on: wide and yellow at its foot, thin and red where it goes out
  flame: {
    draw: "glow",
    ramp: [
      [0, 255, 190, 90, 0],
      [0.12, 255, 176, 80, 0.55],
      [0.45, 240, 110, 40, 0.42],
      [0.8, 170, 50, 22, 0.24],
      [1, 80, 20, 16, 0],
    ],
    s0: 0.13,
    s1: 0.03,
    drag: 0.6,
    g: -1.1,
    soft: 0,
  },
  // the smoke a blast leaves in space: lit warm from inside at first, then dark and spreading, no up or down
  soot: {
    draw: "smoke",
    ramp: [
      [0, 100, 76, 64, 0],
      [0.08, 70, 62, 62, 0.7],
      [0.45, 50, 52, 60, 0.45],
      [1, 34, 38, 48, 0],
    ],
    s0: 0.2,
    s1: 1.4,
    drag: 0.8,
    g: 0,
    soft: 0,
  },
  // smoke out of a torn hull in space: grey, spreading, no up or down
  vent: {
    draw: "smoke",
    ramp: [
      [0, 120, 122, 128, 0.55],
      [0.4, 90, 92, 100, 0.3],
      [1, 70, 72, 80, 0],
    ],
    s0: 0.15,
    s1: 1.1,
    drag: 0,
    g: 0,
    soft: 0,
  },
};
// the pool: position, velocity, age, life, size and brightness, kind, a random number for each
// the biggest a blob is drawn (pixels of the old 320x180 frame): a puff right by the camera costs a lot and shows little
const FX_RMAX = 16,
  FX_COARSE = 6; // a blob wider than this (same pixels) is drawn at half detail: it's soft, nobody can tell
const FXN = 4096,
  FXP = new Float32Array(FXN * 6),
  FXA = new Float32Array(FXN * 4), // age, life, size, brightness
  FXT = new Uint8Array(FXN),
  FXR = new Float32Array(FXN),
  FXF = new Uint8Array(FXN); // 1 once it has landed (for its tink)
let FXC = 0; // how many are alive (the first FXC slots)
// kinds by number, each with its looks over life baked into a 32-step table: r, g, b, a, size
const FXLIST = [],
  FXRES = 32;
// bake a kind's ramp and size into its table, and give it a number
function fxBake(name, k) {
  const L = new Float32Array(FXRES * 5);
  for (let i = 0; i < FXRES; i++) {
    const t = i / (FXRES - 1);
    let j = 0;
    while (j < k.ramp.length - 2 && k.ramp[j + 1][0] < t) j++;
    const A = k.ramp[j],
      B = k.ramp[j + 1] || A,
      f = B[0] > A[0] ? clamp((t - A[0]) / (B[0] - A[0]), 0, 1) : 0;
    for (let c = 0; c < 4; c++) L[i * 5 + c] = A[c + 1] + (B[c + 1] - A[c + 1]) * f;
    L[i * 5 + 4] = k.s0 + (k.s1 - k.s0) * Math.sqrt(t); // a puff spreads fast at first, then slower
  }
  k.lut = L;
  k.id = FXLIST.length;
  k.smoke = k.draw !== "glow";
  k.solid = k.draw === "solid";
  FXLIST.push(k);
  FXK[name] = k;
  return k;
}
for (const n of Object.keys(FXK)) fxBake(n, FXK[n]);
// an engine's exhaust kind for its glow colour (made once per colour): white-hot at the nozzle, its own colour a little
// way back, then a faint, wide, deep haze as it spreads out into the dark
function jetKind(rgb) {
  const name = "jet" + rgb.join("_");
  if (FXK[name]) return FXK[name];
  const [r, g, b] = rgb,
    mix = (k, m) => [r + (255 - r) * k, g + (255 - g) * k, b + (255 - b) * k].map(v => v * m);
  return fxBake(name, {
    draw: "glow",
    ramp: [
      [0, ...mix(0.8, 1), 1.2],
      [0.06, ...mix(0.15, 1), 0.85],
      [0.35, ...mix(0, 0.85), 0.4],
      [1, ...mix(0, 0.4), 0],
    ],
    s0: 0.1,
    s1: 0.5,
    drag: 0,
    g: 0,
    soft: 0.4,
  });
}
// a spark kind in one of the palette's colours (space sparks, gas, bits of debris), made once per colour
function sparkKind(c) {
  const name = "spark" + c;
  if (FXK[name]) return FXK[name];
  const v = (16 + (c & 15) * NL) * 3, // the colour at full light
    r = XRGB[v],
    g = XRGB[v + 1],
    b = XRGB[v + 2];
  return fxBake(name, {
    draw: "glow",
    streak: 0.03,
    ramp: [
      [0, r, g, b, 1.3],
      [0.6, r, g, b, 0.8],
      [1, r * 0.5, g * 0.5, b * 0.5, 0],
    ],
    s0: 0.05,
    s1: 0.03,
    drag: 0,
    g: 0,
    soft: 0,
  });
}
// a chip in one of the palette's colours on the deck (blood, bits of what was hit, debris), made once per colour: the
// hot colours (white, yellow, orange) glow as falling sparks, the rest are solid bits; blood doesn't bounce. space: no
// gravity (debris off a ship)
function chipKind(c, space = false) {
  c &= 15;
  const name = "chip" + c + (space ? "s" : "");
  if (FXK[name]) return FXK[name];
  const r = XRGB[c * 3],
    g = XRGB[c * 3 + 1],
    b = XRGB[c * 3 + 2],
    hot = c === 12 || c === 4 || c === 3;
  return fxBake(name, {
    draw: hot ? "glow" : "solid",
    streak: hot ? 0.02 : 0,
    ramp: hot
      ? [
          [0, r, g, b, 1.2],
          [1, r * 0.6, g * 0.4, b * 0.3, 0.2],
        ]
      : [
          [0, r, g, b, 1],
          [1, r, g, b, 1],
        ],
    s0: 0.007,
    s1: 0.006,
    drag: 0,
    g: space ? 0 : 5,
    bounce: c === 1 || c === 2 ? 0 : 0.35,
  });
}
// one particle: kind k (a name or a kind), at x y z moving vx vy vz, living life seconds; size and bright scale it
function fxEmit(k, x, y, z, vx, vy, vz, life, size = 1, bright = 1) {
  if (FXC >= FXN) return -1;
  const K = typeof k === "string" ? FXK[k] : k,
    i = FXC++,
    o = i * 6,
    a = i * 4;
  FXP[o] = x;
  FXP[o + 1] = y;
  FXP[o + 2] = z;
  FXP[o + 3] = vx;
  FXP[o + 4] = vy;
  FXP[o + 5] = vz;
  FXA[a] = 0;
  FXA[a + 1] = life;
  FXA[a + 2] = size;
  FXA[a + 3] = bright;
  FXT[i] = K.id;
  FXR[i] = Math.random();
  FXF[i] = 0;
  return i;
}
// a particle that is already age seconds old, standing still (a frame built from a clock, like a cutscene's trails);
// v: the way it's moving, for a streak's tail
function fxAt(k, x, y, z, age, life, size = 1, bright = 1, v = null) {
  const i = fxEmit(k, x, y, z, v ? v[0] : 0, v ? v[1] : 0, v ? v[2] : 0, life, size, bright);
  if (i >= 0) FXA[i * 4] = age;
}
// a spray of n: out in every direction (or within a cone of half-angle spread round dir), each at up to speed on top of
// base (what the source was moving at), living life (give or take half)
function fxBurst(k, x, y, z, n, speed, life, o = {}) {
  const base = o.base || [0, 0, 0],
    dir = o.dir,
    spread = o.spread ?? 1;
  for (let i = 0; i < n; i++) {
    let v = [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1];
    if (dir) v = [dir[0] + v[0] * spread, dir[1] + v[1] * spread, dir[2] + v[2] * spread];
    const l = Math.hypot(v[0], v[1], v[2]) || 1,
      s = (speed * (0.35 + Math.random() * 0.65)) / l;
    fxEmit(
      k,
      x,
      y,
      z,
      base[0] + v[0] * s,
      base[1] + v[1] * s,
      base[2] + v[2] * s,
      life * (0.5 + Math.random()),
      o.size ?? 1,
      o.bright ?? 1,
    );
  }
}
// a pop of sparks from a broken panel at x y z (thrown along dir), a flash of light of colour c and a sound
function fxPop(x, y, z, dir, n, c, snd) {
  fxBurst("spark", x, y, z, n, 2.4, 0.6, { dir, spread: 0.6 });
  DLIGHTS.push({ k: "flash", x, y, r: 2.2, i: 1.1, c, lv: 1 });
  sfx(snd, 0.2, { pos: [x, y] });
}
// a drop let go from a leak at x y z: it falls, splashes on the deck and is gone; returns how long it falls (for its plip)
function fxDrip(x, y, z) {
  fxEmit("drop", x, y, z, 0, 0, -0.2, 3);
  return Math.sqrt((2 * z) / FXK.drop.g);
}
// a panel shorting out: a hard electric crack
SFX.zap = (nz, tone) => {
  nz(0.05, 6000, 2500, 0.18, "highpass", 0.7);
  tone("sawtooth", 180, 90, 0.06, 0.06);
};
// a drop landing in water or on the deck
SFX.plip = (nz, tone) => {
  tone("sine", 1500, 620, 0.07, 0.07);
  nz(0.03, 3000, 1800, 0.03, "bandpass", 2);
};
// a spray as it looks age seconds after it left x y z, worked out from a seed rather than moved frame by frame (a
// cutscene is drawn from its clock): the same n particles as fxBurst, each slowed by its kind's drag, carried along by
// base (the source's velocity) and gone once its own life is over. o: dir, spread, base, size, bright as fxBurst
function fxBurstAt(k, x, y, z, n, speed, life, age, seed, o = {}) {
  const K = typeof k === "string" ? FXK[k] : k,
    base = o.base || [0, 0, 0],
    dir = o.dir,
    spread = o.spread ?? 1,
    slow = K.drag ? (1 - Math.exp(-K.drag * age)) / K.drag : age,
    keep = K.drag ? Math.exp(-K.drag * age) : 1;
  for (let i = 0; i < n; i++) {
    const r = j => hsh(seed, i, j),
      li = life * (0.5 + r(4));
    if (age >= li || age < 0) continue;
    let v = [r(0) * 2 - 1, r(1) * 2 - 1, r(2) * 2 - 1];
    if (dir) v = [dir[0] + v[0] * spread, dir[1] + v[1] * spread, dir[2] + v[2] * spread];
    const l = Math.hypot(v[0], v[1], v[2]) || 1,
      s = (speed * (0.35 + r(3) * 0.65)) / l,
      j = fxEmit(
        K,
        x + base[0] * age + v[0] * s * slow,
        y + base[1] * age + v[1] * s * slow,
        z + base[2] * age + v[2] * s * slow,
        base[0] + v[0] * s * keep,
        base[1] + v[1] * s * keep,
        base[2] + v[2] * s * keep,
        li,
        (o.size ?? 1) * (0.7 + r(5) * 0.6),
        o.bright ?? 1,
      );
    if (j >= 0) FXA[j * 4] = age;
  }
}
// a steady stream from a nozzle that moves (a ship's engine, a leak, a suit jet). st: the emitter's own memory (any
// object, kept by the caller); p: where the nozzle is now; dir: where the jet points (unit); base: the nozzle's own
// velocity; o: rate (a second), speed, spread (sideways, as a share of speed), life, size, bright. The particles of one
// frame are laid along the path the nozzle took and aged by when in the frame they left, so the plume stays smooth
function fxJet(st, k, p, dir, base, dt, o) {
  const prev = st.p || p;
  st.p = [p[0], p[1], p[2]];
  st.carry = (st.carry || 0) + o.rate * dt;
  const n = st.carry | 0;
  st.carry -= n;
  for (let j = 0; j < n; j++) {
    const f = (j + Math.random()) / n, // when in this frame it left: 0 at the start, 1 now
      ago = (1 - f) * dt,
      sp = o.speed * (0.85 + Math.random() * 0.3),
      sx = (Math.random() * 2 - 1) * o.spread,
      sy = (Math.random() * 2 - 1) * o.spread,
      sz = (Math.random() * 2 - 1) * o.spread,
      vx = base[0] + (dir[0] + sx) * sp,
      vy = base[1] + (dir[1] + sy) * sp,
      vz = base[2] + (dir[2] + sz) * sp,
      i = fxEmit(
        k,
        prev[0] + (p[0] - prev[0]) * f + vx * ago,
        prev[1] + (p[1] - prev[1]) * f + vy * ago,
        prev[2] + (p[2] - prev[2]) * f + vz * ago,
        vx,
        vy,
        vz,
        o.life * (0.75 + Math.random() * 0.5),
        o.size ?? 1,
        o.bright ?? 1,
      );
    if (i >= 0) FXA[i * 4] = ago;
  }
}
// everything gone (a new room, out to space and back)
function fxClear() {
  FXC = 0;
}
// move every particle; on the deck the floor, the ceiling and walls stop them
function fxTick(dt, deck) {
  const ceil = deck ? CUR.ceil || 1 : 0;
  if (deck) hazeTick(dt); // what smoke and steam left in the air spreads and thins (05d-haze)
  for (let i = 0; i < FXC; i++) {
    const a = i * 4;
    if ((FXA[a] += dt) >= FXA[a + 1]) {
      fxKill(i--);
      continue;
    }
    const K = FXLIST[FXT[i]],
      o = i * 6;
    // smoke and steam leave a little of themselves in the air all along their way: a trail that hangs on (05d-haze)
    if (deck && K.haze) hazeAdd(FXP[o], FXP[o + 1], (K.haze * FXA[a + 2] * dt) / FXA[a + 1], K.soot || 0);
    const dr = K.drag > 0 ? Math.max(0, 1 - K.drag * dt) : 1;
    FXP[o + 3] *= dr;
    FXP[o + 4] *= dr;
    FXP[o + 5] = FXP[o + 5] * dr - K.g * dt;
    const nx = FXP[o] + FXP[o + 3] * dt,
      ny = FXP[o + 1] + FXP[o + 4] * dt;
    let nz = FXP[o + 2] + FXP[o + 5] * dt;
    if (deck) {
      if (solid(nx, FXP[o + 1])) FXP[o + 3] *= -(K.bounce || 0);
      else FXP[o] = nx;
      if (solid(FXP[o], ny)) FXP[o + 4] *= -(K.bounce || 0);
      else FXP[o + 1] = ny;
      if (nz < 0.005) {
        nz = 0.005;
        if (K.splash && !FXF[i]) {
          FXF[i] = 1; // a drop: a splash where it lands, and it is gone
          fxBurst(K.splash, FXP[o], FXP[o + 1], 0.01, 4, 0.7, 0.22, { dir: [0, 0, 1], spread: 0.9 });
          FXA[a] = FXA[a + 1];
        }
        if (K.tink && !FXF[i]) {
          FXF[i] = 1;
          sfx(K.tink, 0.5);
        }
        const b = K.bounce || 0;
        FXP[o + 5] = -FXP[o + 5] * b;
        FXP[o + 3] *= b ? 0.6 : 0.3;
        FXP[o + 4] *= b ? 0.6 : 0.3;
      } else if (nz > ceil - 0.02 && FXP[o + 5] > 0) {
        nz = ceil - 0.02; // smoke and steam pool under the ceiling
        FXP[o + 5] = 0;
      }
    } else {
      FXP[o] = nx;
      FXP[o + 1] = ny;
    }
    FXP[o + 2] = nz;
  }
}
// drop particle i: the last one moves into its slot
function fxKill(i) {
  const j = --FXC;
  if (i === j) return;
  FXP.copyWithin(i * 6, j * 6, j * 6 + 6);
  FXA.copyWithin(i * 4, j * 4, j * 4 + 4);
  FXT[i] = FXT[j];
  FXR[i] = FXR[j];
  FXF[i] = FXF[j];
}

// ---- drawing ----
// the two layers present() lays over the frame: smoke (colour already times its cover, and the cover) and glow (light
// added). x0[y]..x1[y]: the span of each row drawn into this frame (x1 < x0: none), so present() and the next wipe touch
// only those pixels; on: whether present should use them (reset after each frame)
const FXL = {
  smoke: new Float32Array(W * H * 4),
  glow: new Float32Array(W * H * 3),
  x0: new Int16Array(H).fill(W),
  x1: new Int16Array(H).fill(-1),
  on: false,
  n: 0,
};
// clear what the last frame drew
function fxWipe() {
  for (let y = 0; y < H; y++) {
    const a = FXL.x0[y],
      b = FXL.x1[y];
    if (b < a) continue;
    FXL.smoke.fill(0, (y * W + a) * 4, (y * W + b + 1) * 4);
    FXL.glow.fill(0, (y * W + a) * 3, (y * W + b + 1) * 3);
    FXL.x0[y] = W;
    FXL.x1[y] = -1;
  }
}
// draw every particle into the layers. proj(x, y, z) gives [screen x, screen y, depth] (or null behind you), focal: how
// many pixels a cell spans at depth 1. Particles behind a wall (ZBUF, nearer = bigger) are hidden, fading out softly.
// front: the second pass, after your gun is drawn: only the "front" kinds (casings), over everything
function fxDraw(proj, focal, front = false) {
  if (!front) {
    fxWipe();
    FXL.n = 0;
  }
  for (let i = 0; i < FXC; i++) {
    const o = i * 6,
      a = i * 4,
      K = FXLIST[FXT[i]];
    if (!K.front !== !front) continue;
    const L = K.lut,
      t = ((FXA[a] / FXA[a + 1]) * (FXRES - 1)) | 0,
      l = t * 5,
      alpha = L[l + 3] * FXA[a + 3];
    if (alpha <= 0.003) continue;
    const q = proj(FXP[o], FXP[o + 1], FXP[o + 2]);
    if (!q || q[2] < 0.08) continue;
    const z = q[2],
      near = z < 1.2 ? (z - 0.08) / 1.12 : 1, // thin out right in front of the camera instead of filling it
      r = Math.min(FX_RMAX * RS, (L[l + 4] * FXA[a + 2] * focal) / z);
    if (K.streak) {
      const s = K.streak,
        e = proj(FXP[o] - FXP[o + 3] * s, FXP[o + 1] - FXP[o + 4] * s, FXP[o + 2] - FXP[o + 5] * s);
      if (e) {
        fxLine(q[0], q[1], e[0], e[1], z, L[l], L[l + 1], L[l + 2], alpha * near);
        continue;
      }
    }
    if (K.solid) fxSquare(q[0], q[1], z, r, L[l], L[l + 1], L[l + 2], front);
    else fxBlob(q[0], q[1], z, r, K, L[l], L[l + 1], L[l + 2], alpha * near);
  }
  FXL.on ||= FXL.n > 0; // (||=: a scene's light (18r) may already have switched the layer on)
}
// a soft round blob at screen (sx, sy), depth z, radius r pixels; a blob smaller than a pixel lands on one pixel, as
// bright as its area
function fxBlob(sx, sy, z, r, K, cr, cg, cb, al) {
  const iz = 1 / z,
    soft = K.soft,
    sm = K.smoke;
  if (r < 0.75) {
    const x = sx | 0,
      y = sy | 0;
    if (x < 0 || y < 0 || x >= W || y >= H || iz < ZBUF[y * W + x]) return;
    fxPut(y * W + x, cr, cg, cb, al * Math.max(0.15, r * r * 1.8), sm);
    fxSpan(y, y, x, x);
    return;
  }
  const x0 = Math.max(0, Math.ceil(sx - r)),
    x1 = Math.min(W - 1, (sx + r) | 0),
    y0 = Math.max(0, Math.ceil(sy - r)),
    y1 = Math.min(H - 1, (sy + r) | 0),
    ir = 1 / (r * r);
  if (x0 > x1 || y0 > y1) return;
  fxSpan(y0, y1, x0, x1);
  const st = r > FX_COARSE * RS ? 2 : 1; // a big soft blob is worked out on every other pixel and each result laid on 2 × 2
  for (let y = y0; y <= y1; y += st) {
    const dy = y + st * 0.5 - sy;
    for (let x = x0; x <= x1; x += st) {
      const dx = x + st * 0.5 - sx,
        d = (dx * dx + dy * dy) * ir;
      if (d >= 1) continue;
      const i = y * W + x,
        zb = ZBUF[i];
      let k = (1 - d) * al;
      if (zb > 0) {
        if (iz < zb) {
          // behind the surface here: gone, unless only just behind and soft
          if (!soft) continue;
          const behind = z - 1 / zb;
          if (behind >= soft) continue;
          k *= 1 - behind / soft;
        } else if (soft) {
          const gap = 1 / zb - z; // just in front of a wall: fade into it instead of cutting a hard edge
          if (gap < soft) k *= gap / soft;
        }
      }
      if (k <= 0.002) continue;
      fxPut(i, cr, cg, cb, k, sm);
      if (st === 1) continue;
      const rt = x < x1,
        dn = y < y1;
      if (rt) fxPut(i + 1, cr, cg, cb, k, sm);
      if (dn) fxPut(i + W, cr, cg, cb, k, sm);
      if (rt && dn) fxPut(i + W + 1, cr, cg, cb, k, sm);
    }
  }
}
// a hard square bit at screen (sx, sy), depth z, about r pixels round (at least one pixel), in a flat colour; front: no
// wall can hide it
function fxSquare(sx, sy, z, r, cr, cg, cb, front) {
  const n = Math.max(1, Math.round(r * 2)),
    x0 = sx | 0,
    y0 = sy | 0,
    iz = 1 / z;
  if (x0 + n <= 0 || y0 + n <= 0 || x0 >= W || y0 >= H) return;
  fxSpan(Math.max(0, y0), Math.min(H - 1, y0 + n - 1), Math.max(0, x0), Math.min(W - 1, x0 + n - 1));
  for (let y = Math.max(0, y0); y < Math.min(H, y0 + n); y++)
    for (let x = Math.max(0, x0); x < Math.min(W, x0 + n); x++) {
      const i = y * W + x;
      if (!front && iz <= ZBUF[i]) continue;
      fxPut(i, cr, cg, cb, 1, true);
    }
}
// take the particles off what's covering them since they were drawn (your gun: whatever it wrote into ZBUF, inside the
// box the raster kept of it, 03a FB_BOX)
function fxUnder() {
  const S = FXL.smoke,
    G = FXL.glow;
  for (let y = Math.max(0, FB_BOX[1]); y <= FB_BOX[3]; y++) {
    const a = Math.max(FXL.x0[y], FB_BOX[0]),
      b = Math.min(FXL.x1[y], FB_BOX[2]);
    for (let x = a, i = y * W + a; x <= b; x++, i++) {
      if (ZBUF[i] <= 0) continue;
      S[i * 4] = S[i * 4 + 1] = S[i * 4 + 2] = S[i * 4 + 3] = 0;
      G[i * 3] = G[i * 3 + 1] = G[i * 3 + 2] = 0;
    }
  }
}
// a thin glowing line from (x0, y0) to (x1, y1) at depth z (a spark's streak), brighter at its head
function fxLine(x0, y0, x1, y1, z, cr, cg, cb, al) {
  const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0))),
    iz = 1 / z;
  for (let s = 0; s <= n; s++) {
    const t = s / n,
      x = (x0 + (x1 - x0) * t) | 0,
      y = (y0 + (y1 - y0) * t) | 0;
    if (x < 0 || y < 0 || x >= W || y >= H || iz < ZBUF[y * W + x]) continue;
    fxPut(y * W + x, cr, cg, cb, al * (1 - t * 0.7), false);
    fxSpan(y, y, x, x);
  }
}
// add one pixel's worth: light onto the glow layer, or a layer of smoke over what's there
function fxPut(i, r, g, b, k, smoke) {
  if (smoke) {
    const o = i * 4,
      S = FXL.smoke,
      a = k > 1 ? 1 : k,
      m = 1 - a;
    S[o] = S[o] * m + r * a;
    S[o + 1] = S[o + 1] * m + g * a;
    S[o + 2] = S[o + 2] * m + b * a;
    S[o + 3] = S[o + 3] * m + a;
  } else {
    const o = i * 3,
      G = FXL.glow;
    G[o] += r * k;
    G[o + 1] += g * k;
    G[o + 2] += b * k;
  }
  FXL.n++;
}
// widen the spans drawn into this frame: rows a..b, columns x0..x1
function fxSpan(a, b, x0, x1) {
  for (let y = a; y <= b; y++) {
    if (x0 < FXL.x0[y]) FXL.x0[y] = x0;
    if (x1 > FXL.x1[y]) FXL.x1[y] = x1;
  }
}

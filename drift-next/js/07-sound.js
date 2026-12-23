// ===== sound: all made in code. A recipe per thing, heard from where it happens, through walls, in the room you are in =====
// sfx(name, at, vol, o): at = [x, y, z] in the world, or nothing for your own body. Names: the keys of SFX; others are silent.
// voiceSay(text, at, voice, id): a mumbled line. soundVolume(0..1) for all, voiceVolume(0..1) for voices only.
// A place may give `drips: [[x, y, z]]` (water from a pipe) and `acoustic: "soft"` on a room that rings less.
let AC = null;
// how loud the room's own sound is: the hum (well under your footsteps) and the worst lamp's buzz
const HUM = 0.013,
  BUZZ = 0.012;
const SOUND = { vol: 0.8, voice: 0.9, g: null, live: [], timer: 0, dripAt: [], lastStep: 1 };

// ---------- the graph ----------
// everything goes: source -> (place in the world) -> master -> soft limit -> speakers; a send goes to the room's echo
function soundGraph(C) {
  const g = { C, rooms: new Map(), noise: C.createBuffer(1, C.sampleRate * 2, C.sampleRate) };
  const d = g.noise.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  g.limit = C.createWaveShaper();
  const curve = new Float32Array(1025);
  for (let i = 0; i < 1025; i++) {
    const x = i / 512 - 1,
      a = Math.abs(x);
    curve[i] = Math.sign(x) * (a < 0.6 ? a : 0.6 + 0.3 * Math.tanh((a - 0.6) / 0.3)); // straight up to 0.6, never past 0.9
  }
  g.limit.curve = curve;
  g.limit.connect(C.destination);
  g.master = C.createGain();
  g.master.gain.value = SOUND.vol;
  g.master.connect(g.limit);
  g.voice = C.createGain();
  g.voice.gain.value = SOUND.voice;
  g.voice.connect(g.master);
  return g;
}
// the echo of a room of this size (metres), made once: early bounces off its walls, then a ringing steel tail
const soundRoom = (...a) => runAll(soundRoomSteps(...a));
// (the same a little at a time, for a place that is made while you walk: 17-world)
function* soundRoomSteps(g, w, l, h, soft) {
  const key = [w, l, h, soft].join();
  if (g.rooms.has(key)) return g.rooms.get(key);
  const C = g.C,
    sr = C.sampleRate,
    absorb = soft ? 0.6 : 0.27,
    area = 2 * (w * l + w * h + l * h),
    rt = clamp((0.161 * w * l * h) / (area * absorb), 0.1, 1.8),
    n = Math.ceil(sr * Math.min(2, rt + 0.1)),
    ir = C.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c);
    let low = 0,
      e = 0;
    for (let i = Math.floor(sr * 0.008); i < n; i++) {
      if (!(i % 6000)) yield;
      low += (Math.random() * 2 - 1 - low) * (soft ? 0.18 : 0.45);
      d[i] = low * Math.exp((-6.9 * i) / sr / rt) * Math.min(1, (n - i) / (sr * 0.05));
    }
    [h, Math.min(w, l), Math.max(w, l)].forEach((m, k) => {
      const i = Math.floor(((2 * m) / 343) * sr) + c * 37;
      if (i < n) d[i] += (1 - absorb) * (0.9 - k * 0.22);
    });
    yield;
    for (let i = 0; i < n; i++) e += d[i] * d[i];
    e = Math.sqrt(e) || 1;
    yield;
    for (let i = 0; i < n; i++) d[i] /= e;
    yield;
  }
  // in pieces of a fifth of a second, each with its own delay (one long echo takes 14 ms to hand over; together they sound the same)
  const send = C.createGain(),
    back = C.createGain(),
    piece = Math.ceil(sr * 0.2);
  back.gain.value = clamp(0.12 + rt * 0.3, 0.1, 0.45);
  for (let from = 0; from < n; from += piece) {
    const conv = C.createConvolver(),
      late = C.createDelay(2.2),
      part = C.createBuffer(2, Math.min(piece, n - from), sr);
    for (let c = 0; c < 2; c++) part.copyToChannel(ir.getChannelData(c).subarray(from, from + piece), c);
    conv.normalize = false;
    conv.buffer = part;
    late.delayTime.value = from / sr;
    send.connect(late);
    late.connect(conv);
    conv.connect(back);
    yield;
  }
  back.connect(g.master);
  g.rooms.set(key, send);
  return send;
}
// the echo of a room of the place
const soundEcho = (g, r) => soundRoom(...soundEchoOf(g, r));
function soundEchoOf(g, r) {
  if (!r) return [g, 6, 6, 2.5, false];
  const [x0, z0, x1, z1] = r.bounds;
  const side = m => Math.max(2, 3 * Math.round(m / 3)) || 3; // rooms much alike share one echo
  return [g, side(x1 - x0), side(z1 - z0), r.tall || 2.6, r.acoustic === "soft"];
}

// ---------- where a sound is ----------
// does a wall or a shut door stand between two points? (only big things muffle: a crate does not)
function soundBlocked(a, b) {
  const ax = a[0],
    az = a[2],
    dx = b[0] - ax || 1e-9,
    dy = b[1] - a[1] || 1e-9,
    dz = b[2] - az || 1e-9,
    lox = Math.min(ax, b[0]),
    hix = Math.max(ax, b[0]),
    loz = Math.min(az, b[2]),
    hiz = Math.max(az, b[2]);
  // the box w (x0, y0, z0, x1, y1, z1), moved by m, against the way from a to b (its last bit is the thing itself)
  const hit = (x0, y0, z0, x1, y1, z1) => {
    if (x1 < lox || x0 > hix || z1 < loz || z0 > hiz) return false;
    let p = (x0 - ax) / dx,
      q = (x1 - ax) / dx,
      t0 = Math.max(0.02, p < q ? p : q),
      t1 = Math.min(0.94, p < q ? q : p);
    p = (y0 - a[1]) / dy;
    q = (y1 - a[1]) / dy;
    t0 = Math.max(t0, p < q ? p : q);
    t1 = Math.min(t1, p < q ? q : p);
    p = (z0 - az) / dz;
    q = (z1 - az) / dz;
    return Math.max(t0, p < q ? p : q) < Math.min(t1, p < q ? q : p);
  };
  if (SOUND.wallsOf !== PLACE) {
    SOUND.wallsOf = PLACE;
    SOUND.walls = PLACE.rooms.flatMap(r => r.list.filter(soundWall).map(x => [...x.a, ...x.b]));
    SOUND.doors = PLACE.movers.filter(m => m.want !== undefined);
  }
  for (const w of SOUND.walls) if (hit(w[0], w[1], w[2], w[3], w[4], w[5])) return true;
  for (const m of SOUND.doors) {
    const [x, y, z] = m.at;
    for (const c of m.list)
      if (soundWall(c) && hit(c.a[0] + x, c.a[1] + y, c.a[2] + z, c.b[0] + x, c.b[1] + y, c.b[2] + z)) return true;
  }
  return false;
}
// a box big enough to muffle what is behind it
const soundWall = b => b.solid && b.b[1] - b.a[1] >= 1.4 && Math.max(b.b[0] - b.a[0], b.b[2] - b.a[2]) >= 0.4;
// your ears
const soundEar = () => [BODY.x, BODY.y + lerp(WALK.eye, WALK.eyeLow, BODY.low || 0), BODY.z];
// the middle of a door's opening (a door slides along x, or along z when axis is 2)
const soundDoorway = m => (m.axis === 2 ? [m.at[0], 1.3, m.shut] : [m.shut ?? m.at[0], 1.3, m.at[2]]);
// how a sound at `at` reaches you: loudness, side, how muffled (lowpass Hz)
function soundPlaceAt(at) {
  const ear = soundEar(),
    dist = Math.hypot(at[0] - ear[0], at[1] - ear[1], at[2] - ear[2]);
  const toward = p => {
    const a = Math.atan2(p[2] - ear[2], p[0] - ear[0]) - BODY.yaw;
    return clamp(Math.sin(a) * Math.min(1, dist / 1.5) * 0.8, -0.8, 0.8);
  };
  const out = { v: clamp(1.1 - dist / 22, 0, 1) / (1 + Math.max(0, dist - 1) * 0.16), pan: toward(at), lp: 16000 };
  if (dist > 0.6 && PLACE && soundBlocked(ear, at)) {
    // round the corner through an open door, or else through the wall
    const door = SOUND.doors.find(m => {
      if (m.open < 0.5) return false;
      const p = soundDoorway(m);
      return Math.hypot(p[0] - ear[0], p[2] - ear[2]) < 12 && !soundBlocked(ear, p) && !soundBlocked(p, at);
    });
    if (door) Object.assign(out, { v: out.v * 0.7, lp: 2400, pan: toward(soundDoorway(door)) });
    else Object.assign(out, { v: out.v * 0.4, lp: 650 });
  }
  return out;
}
// a chain into the master for one sound (or voice): muffle, loudness, side, and its share of the room's echo
function soundChain(g, at, o = {}) {
  const C = g.C,
    lp = C.createBiquadFilter(),
    gain = C.createGain(),
    pan = C.createStereoPanner(),
    wet = C.createGain();
  lp.type = "lowpass";
  lp.Q.value = 0.5;
  let p = at && !o.flat ? soundPlaceAt(at) : { v: 1, pan: 0, lp: 16000 };
  if (!Number.isFinite(p.v + p.pan + p.lp)) {
    console.warn(`sound: no way to place ${JSON.stringify(at)} from ${[BODY.x, BODY.y, BODY.z, BODY.yaw, BODY.low]}`);
    p = { v: 1, pan: 0, lp: 16000 };
  }
  lp.frequency.value = Math.min(p.lp, C.sampleRate * 0.45);
  gain.gain.value = p.v;
  pan.pan.value = p.pan;
  lp.connect(gain);
  gain.connect(pan);
  pan.connect(o.voice ? g.voice : g.master);
  wet.gain.value = o.wet ?? 0.5;
  gain.connect(wet);
  if (!o.flat) wet.connect(soundEcho(g, PLACE && roomAt(BODY.x, BODY.y, BODY.z)));
  return {
    in: lp,
    heard: p.v > 0.005,
    // follow you and the doors while the sound lasts
    move() {
      if (!at) return;
      const q = soundPlaceAt(at),
        t = C.currentTime;
      lp.frequency.setTargetAtTime(Math.min(q.lp, C.sampleRate * 0.45), t, 0.08);
      gain.gain.setTargetAtTime(q.v, t, 0.08);
      pan.pan.setTargetAtTime(q.pan, t, 0.08);
    },
  };
}

// ---------- the recipes ----------
// the two things every recipe is made of: a burst of filtered noise and a gliding tone. Both rise in 4 ms and fall to nothing
function soundKit(g, out, v, t) {
  const C = g.C;
  const env = (start, dur, peak, rise) => {
    const e = C.createGain(),
      up = Math.min(rise, dur * 0.4);
    e.gain.value = 0;
    e.gain.setValueAtTime(0, start);
    e.gain.linearRampToValueAtTime(peak * v, start + up);
    e.gain.exponentialRampToValueAtTime(Math.max(1e-5, peak * v * 0.002), start + dur - 0.004);
    e.gain.linearRampToValueAtTime(0, start + dur);
    e.connect(out);
    return e;
  };
  return {
    // noise from f0 to f1 Hz through a filter
    nz(dur, f0, f1, peak, type = "lowpass", q = 0.7, at = 0, rise = 0.004) {
      const s = C.createBufferSource(),
        f = C.createBiquadFilter(),
        a = t + at;
      s.buffer = g.noise;
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(f0, a);
      f.frequency.exponentialRampToValueAtTime(f1, a + dur);
      s.connect(f);
      f.connect(env(a, dur, peak, rise));
      s.start(a, Math.random() * Math.max(0, 1.9 - dur));
      s.stop(a + dur + 0.02);
    },
    // a wave gliding from f0 to f1 Hz
    tone(type, f0, f1, dur, peak, at = 0, rise = 0.004, lp = 0) {
      const o = C.createOscillator(),
        a = t + at;
      o.type = type;
      o.frequency.setValueAtTime(f0, a);
      o.frequency.exponentialRampToValueAtTime(f1, a + dur);
      if (lp) {
        const f = C.createBiquadFilter();
        f.type = "lowpass";
        f.frequency.value = lp;
        o.connect(f);
        f.connect(env(a, dur, peak, rise));
      } else o.connect(env(a, dur, peak, rise));
      o.start(a);
      o.stop(a + dur + 0.02);
    },
  };
}
// a footstep's pitch: 0.84 to 1.16, and never near the one before
function soundStepPitch() {
  let r;
  do r = 0.84 + Math.random() * 0.32;
  while (Math.abs(r - SOUND.lastStep) < 0.06);
  return (SOUND.lastStep = r);
}
// a boot on deck plate: heel thud, a short ring of the plate (partials that do not line up), scuff; running, it rattles
function soundBoot(k, loud, run, soft) {
  const r = soundStepPitch(),
    f = (run ? 250 : 270) * r;
  k.tone("sine", 92 * r, 42, 0.11, (soft ? 0.14 : 0.3) * loud);
  k.nz(0.07, 900 * r, 240, (soft ? 0.07 : 0.14) * loud, "lowpass", 0.7);
  k.tone("sine", f, f * 0.985, soft ? 0.08 : 0.15, (soft ? 0.015 : 0.05) * loud);
  if (!soft) k.tone("sine", f * 2.76 * (0.97 + Math.random() * 0.06), f * 2.7, 0.08, 0.024 * loud);
  k.nz(0.035, 1500 * r, 500, (soft ? 0.03 : 0.06) * loud);
  k.nz(soft ? 0.09 : 0.05, 2600 * r, 1300, 0.018 * loud, "bandpass", 1.2, 0.04); // the sole leaving
  if (run) k.nz(0.13, 1100 * r, 600, 0.09 * loud, "bandpass", 5, 0.025);
}
// a sliding door's motor and rollers, as long as the leaf takes to travel (0.6 s)
function soundRoller(k) {
  k.tone("sawtooth", 52, 66, 0.6, 0.11, 0.03, 0.08, 420);
  k.tone("square", 104, 128, 0.56, 0.025, 0.05, 0.1, 700);
  k.nz(0.56, 420, 900, 0.09, "bandpass", 2.5, 0.04, 0.12);
}
// name: (kit, vol as asked) => the sound. wet: how much of it rings in the room
const SFX = {
  step: (k, v) => soundBoot(k, v >= 0.9 ? 1.2 : 0.9, v >= 0.9, false),
  stepSoft: k => soundBoot(k, 0.7, false, true),
  land: k => {
    soundBoot(k, 1.4, false, false);
    k.nz(0.18, 500, 120, 0.2);
  },
  doorOpen: k => {
    k.tone("sine", 120, 55, 0.09, 0.3); // the latch
    k.nz(0.04, 2400, 900, 0.14, "bandpass", 2);
    k.nz(0.35, 5200, 1800, 0.08, "bandpass", 0.8, 0.01, 0.02); // the seal letting go
    soundRoller(k);
    k.tone("sine", 75, 40, 0.14, 0.24, 0.57);
    k.nz(0.09, 600, 150, 0.14, "lowpass", 0.7, 0.57);
  },
  doorShut: k => {
    k.nz(0.04, 2000, 800, 0.1, "bandpass", 2);
    soundRoller(k);
    k.tone("sine", 70, 32, 0.32, 0.5, 0.56); // the weight arriving
    k.nz(0.16, 900, 100, 0.34, "lowpass", 0.7, 0.56);
    k.tone("triangle", 212, 208, 0.34, 0.035, 0.57);
    k.tone("triangle", 547, 540, 0.22, 0.018, 0.57);
    k.nz(0.3, 2400, 4200, 0.04, "bandpass", 0.9, 0.62, 0.03);
  },
  locked: k => {
    for (const at of [0, 0.13]) {
      k.tone("sine", 140, 80, 0.07, 0.26, at);
      k.nz(0.04, 1800, 600, 0.16, "bandpass", 3, at);
    }
    k.tone("square", 165, 160, 0.22, 0.05, 0.28, 0.02, 900);
  },
  switch: k => {
    k.nz(0.018, 5200, 2600, 0.2, "highpass", 1);
    k.tone("sine", 340, 180, 0.04, 0.12);
    k.nz(0.014, 3600, 2000, 0.09, "highpass", 1, 0.06);
  },
  button: k => {
    SFX.switch(k);
    k.tone("triangle", 880, 880, 0.09, 0.05, 0.05);
  },
  cloth: k => {
    for (let i = 0; i < 4; i++)
      k.nz(0.11 + Math.random() * 0.1, 1500 + Math.random() * 2200, 700, 0.17, "bandpass", 0.9, i * 0.1, 0.04);
    k.nz(0.3, 500, 250, 0.13, "lowpass", 0.7, 0.05, 0.1);
  },
  pickup: k => {
    k.nz(0.09, 2200, 900, 0.22, "bandpass", 1, 0, 0.02);
    k.tone("triangle", 1500, 1400, 0.05, 0.1, 0.05);
    k.tone("triangle", 2250, 2100, 0.04, 0.07, 0.11);
  },
  rattle: k => {
    for (let i = 0; i < 4; i++) {
      const at = i * 0.07 + Math.random() * 0.025;
      k.tone("triangle", 600 + Math.random() * 500, 420, 0.05, 0.26, at);
      k.nz(0.04, 3200, 1200, 0.36, "bandpass", 3, at);
    }
  },
  locker: k => {
    k.nz(0.03, 3000, 1200, 0.34, "bandpass", 3);
    k.tone("sawtooth", 380, 250, 0.34, 0.07, 0.04, 0.1, 1400); // the hinge
    k.tone("triangle", 233, 228, 0.4, 0.13, 0.02);
    k.tone("triangle", 619, 610, 0.25, 0.06, 0.02);
    k.nz(0.1, 800, 200, 0.34);
  },
  // one rap on a steel leaf: whoever raps calls it once for each time the fist lands
  knock: (k, v, at = 0) => {
    k.tone("sine", 170, 85, 0.13, 0.42, at);
    k.nz(0.06, 1300, 300, 0.3, "lowpass", 0.8, at);
    k.tone("triangle", 312, 306, 0.2, 0.06, at);
    k.tone("triangle", 731, 722, 0.12, 0.025, at);
  },
  knocks: (k, v) => [0, 0.24, 0.5].forEach(at => SFX.knock(k, v, at)),
  // two dice landing on a steel table: a click and two smaller hops
  dice: k => {
    for (const [at, g] of [
      [0, 1],
      [0.035, 0.8],
      [0.13, 0.45],
      [0.21, 0.2],
    ]) {
      k.nz(0.02, 4200, 1800, 0.34 * g, "bandpass", 2.5, at);
      k.tone("triangle", 1900, 1500, 0.03, 0.14 * g, at);
    }
  },
  // the same two dice shaken in a tin cup
  shaker: k => {
    for (let i = 0; i < 7; i++) {
      const at = i * 0.045 + Math.random() * 0.02;
      k.nz(0.022, 3800, 1700, 0.3, "bandpass", 3, at);
      k.tone("triangle", 1100 + Math.random() * 700, 900, 0.028, 0.1, at);
    }
  },
  // a cell dropped into a tin
  cell: k => {
    k.nz(0.025, 2600, 900, 0.3, "bandpass", 2);
    k.tone("triangle", 1240, 1220, 0.22, 0.17);
    k.tone("triangle", 2930, 2890, 0.14, 0.06);
    k.tone("sine", 520, 500, 0.06, 0.12);
    k.nz(0.018, 2400, 1100, 0.14, "bandpass", 2, 0.09);
  },
  lift: k => {
    k.tone("sine", 90, 50, 0.16, 0.34); // the brake off
    k.nz(0.1, 1200, 300, 0.2);
    k.tone("sawtooth", 38, 62, 2.6, 0.12, 0.1, 0.5, 300);
    k.tone("sine", 76, 124, 2.6, 0.07, 0.1, 0.5);
    k.nz(2.5, 180, 420, 0.1, "bandpass", 1.5, 0.15, 0.6);
    for (let i = 0; i < 4; i++) k.nz(0.07, 900, 300, 0.07, "bandpass", 4, 0.5 + i * 0.55);
  },
  liftStop: k => {
    k.tone("sawtooth", 60, 34, 0.5, 0.1, 0, 0.02, 300);
    k.tone("sine", 75, 35, 0.25, 0.4, 0.42);
    k.nz(0.12, 700, 150, 0.22, "lowpass", 0.7, 0.42);
  },
  spark: k => {
    for (let i = 0; i < 5; i++) {
      const at = i * 0.022 + Math.random() * 0.018;
      k.nz(0.016, 7000, 2600, 0.22 * (1 - i * 0.14), "highpass", 1.2, at);
    }
    k.tone("sawtooth", 210, 90, 0.09, 0.05, 0, 0.004, 1800);
  },
  drip: k => {
    const f = 850 + Math.random() * 500;
    k.tone("sine", f, f * 1.9, 0.05, 0.09);
    k.tone("sine", f * 1.6, f * 2.4, 0.04, 0.025, 0.07);
  },
};
const SFX_WET = { step: 0.6, stepSoft: 0.3, cloth: 0.15, pickup: 0.2, switch: 0.3, drip: 0.9, knock: 0.7, doorShut: 0.7 };

// a spot that is really one; a broken one is told once, and the sound plays at your own ears
function soundSpot(name, at) {
  if (!at || (Number.isFinite(at[0]) && Number.isFinite(at[1]) && Number.isFinite(at[2]))) return at;
  if (!SOUND.told) console.warn(`sound "${name}" was given a broken spot: ${JSON.stringify(at)}`);
  SOUND.told = true;
  return null;
}
// other files' recipes brought to level: no bang peaks over 0.6 on its own (the limiter is for when many meet); one is raised to be heard
const SFX_TRIM = { noBreath: 2.5, maul: 0.8, gate: 0.5, blast: 0.57, slam: 0.57, hullhit: 0.72, shipheavy: 0.75, foeboom: 0.8, tack: 0.76, lightsOut: 0.82 };
// play a sound by name at a spot (or in your ears when no spot is given). o (tests): { graph, when, flat }
function sfx(name, at = null, vol = 1, o = {}) {
  if (name === "talk") return voiceSay(o.text || "Mm. Hm, yes.", at, o.voice, o.id, o);
  const g = o.graph || SOUND.g,
    make = SFX[name];
  if (!g || !make) return;
  at = soundSpot(name, at);
  const c = soundChain(g, at, { wet: SFX_WET[name], flat: o.flat });
  if (!c.heard) return;
  // the body's own steps pass the vol as speed; the rest as loudness
  const loud = name === "step" || name === "stepSoft" ? Math.min(1, 0.4 + vol * 0.6) : clamp(vol, 0, 1);
  let into = c.in;
  if (/^step|^land/.test(name)) {
    // no rumble under the boots: the same thud again and again hurts on headphones
    into = g.C.createBiquadFilter();
    into.type = "highpass";
    into.frequency.value = 110;
    into.connect(c.in);
  }
  make(soundKit(g, into, loud * (SFX_TRIM[name] || 1), o.when ?? g.C.currentTime + 0.005), vol);
}

// ---------- voices: made-up babble with the rhythm and tune of the line (from the first game's mumble) ----------
const VOWELS = {
  ah: [730, 1090, 2440],
  eh: [530, 1840, 2480],
  ee: [300, 2250, 2990],
  oh: [570, 850, 2410],
  oo: [320, 900, 2240],
  uh: [640, 1190, 2390],
};
const VOICE_BASE = { f: 120, tract: 1, breath: 0.14, rate: 1, lp: 4200, amp: 1, lift: 0.15 };
const VOICES = {
  mid: {},
  low: { f: 100, tract: 0.95, breath: 0.16 },
  deep: { f: 82, tract: 0.9, breath: 0.2, rate: 0.92 },
  high: { f: 205, tract: 1.17, breath: 0.2 },
  woman: { f: 200, tract: 1.17, breath: 0.22 },
  child: { f: 285, tract: 1.32, breath: 0.18, rate: 1.08 },
  old: { f: 132, breath: 0.26, rate: 0.85 },
  muffled: { f: 128, lp: 1500, breath: 0.2 },
};
// which vowel a group of letters makes
const VOWEL_OF = [
  [/^(oo|ou|ew|ue|ui)/, "oo"],
  [/^(ai|ay|ei|ey)/, "eh"],
  [/^(ee|ea|ie|i|y)/, "ee"],
  [/^o/, "oh"],
  [/^a/, "ah"],
  [/^e/, "eh"],
  [/^u/, "uh"],
];
// someone's voice: a name in VOICES or { of, f, ... }, shifted a little by who they are so no two sound alike
function voiceOf(voice, id = "?") {
  const h = [...String(id)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7),
    own = typeof voice === "object" && voice ? voice : null,
    V = { ...VOICE_BASE, ...VOICES[own ? own.of || "mid" : voice || "mid"], ...own, seed: h };
  V.f *= 1 + (hash(h) - 0.5) * 0.16;
  V.tract *= 1 + (hash(h + 1) - 0.5) * 0.07;
  return V;
}
// a line planned: each sound's start, vowel, pitch and length. Commas and stops pause; a question rises
function mumblePlan(text, V) {
  const syl = [];
  let t = 0,
    phrase = [];
  const endPhrase = how => {
    phrase.forEach((s, i) => {
      const p = phrase.length > 1 ? i / (phrase.length - 1) : 0,
        last = i === phrase.length - 1;
      s.f0 = (1.07 - V.lift * p) * (1 + (hash(V.seed + s.t * 7) - 0.5) * 0.12) * (how === "!" ? 1.18 : 1);
      s.f1 = s.f0 * (how === "?" && last ? 1.35 : last ? 0.88 : 0.97);
      s.a = (how === "!" ? 1.15 : 1) * (0.8 + hash(V.seed + s.t * 5) * 0.3);
    });
    phrase = [];
  };
  for (const [word] of text.matchAll(/[A-Za-z']+|[.?!,;:…]+/g)) {
    if (/^[^A-Za-z']/.test(word)) {
      endPhrase(word.includes("?") ? "?" : word.includes("!") ? "!" : ".");
      t += (/[.?!…]/.test(word) ? 0.24 : 0.12) / V.rate;
      continue;
    }
    const groups = word.match(/[aeiouy]+/gi) || ["u"];
    if (groups.length > 1 && /[^aeiouy]e$/i.test(word)) groups.pop();
    for (const v of groups) {
      const s = { t, v: VOWEL_OF.find(([r]) => r.test(v.toLowerCase()))[1], dur: (0.13 + v.length * 0.02) / V.rate };
      t += s.dur * 0.95;
      phrase.push(s);
      syl.push(s);
    }
    t += 0.035 / V.rate;
  }
  endPhrase(".");
  return { syl, len: t + 0.15 };
}
// the buzz of the throat, one wave per audio context
function soundBuzz(C) {
  if (!C.glottal) {
    const re = new Float32Array(40),
      im = new Float32Array(40);
    for (let k = 1; k < 40; k++) im[k] = 1 / k ** 1.35;
    C.glottal = C.createPeriodicWave(re, im);
  }
  return C.glottal;
}
// say a line out loud from `at`. Returns how long it takes (s). A new line from the same id cuts the old one off
function voiceSay(text, at = null, voice, id = "?", o = {}) {
  const g = o.graph || SOUND.g,
    V = voiceOf(voice, id),
    P = mumblePlan(text, V);
  if (!g || !P.syl.length) return P.len;
  at = soundSpot("talk", at);
  if (!o.graph) {
    for (const l of SOUND.live) if (l.id === id) l.stop();
    SOUND.live = SOUND.live.filter(l => !l.dead);
    while (SOUND.live.length >= 2) SOUND.live.shift().stop(); // never a crowd of voices
  }
  const C = g.C,
    t0 = o.when ?? C.currentTime + 0.03,
    end = t0 + P.len,
    chain = soundChain(g, at, { voice: true, wet: 0.35, flat: o.flat }),
    src = C.createOscillator(),
    br = C.createBufferSource(),
    brG = C.createGain(),
    env = C.createGain(),
    lp = C.createBiquadFilter(),
    out = C.createGain();
  src.setPeriodicWave(soundBuzz(C));
  src.frequency.value = V.f;
  br.buffer = g.noise;
  br.loop = true;
  brG.gain.value = V.breath * 0.6;
  env.gain.value = 0;
  lp.type = "lowpass";
  lp.frequency.value = V.lp;
  out.gain.value = 0.36 * V.amp;
  br.connect(brG);
  const bands = [1, 0.5, 0.28].map((gain, j) => {
    const f = C.createBiquadFilter(),
      n = C.createGain();
    f.type = "bandpass";
    f.frequency.value = VOWELS.uh[j] * V.tract;
    f.Q.value = VOWELS.uh[j] / [90, 110, 160][j];
    n.gain.value = gain * 2.2;
    src.connect(f);
    brG.connect(f);
    f.connect(n);
    n.connect(env);
    return f;
  });
  env.connect(lp);
  lp.connect(out);
  out.connect(chain.in);
  for (const s of P.syl) {
    const a = t0 + s.t;
    VOWELS[s.v].forEach((F, j) => bands[j].frequency.setTargetAtTime(F * V.tract, Math.max(0, a - 0.01), 0.018));
    src.frequency.setTargetAtTime(V.f * s.f0, a, 0.012);
    src.frequency.setTargetAtTime(V.f * s.f1, a + s.dur * 0.35, s.dur * 0.35);
    env.gain.setTargetAtTime(s.a, a, s.dur * 0.16);
    env.gain.setTargetAtTime(0, a + s.dur * 0.6, s.dur * 0.14);
  }
  out.gain.setValueAtTime(0.36 * V.amp, end - 0.04);
  out.gain.linearRampToValueAtTime(0, end);
  for (const n of [src, br]) (n.start(t0), n.stop(end + 0.01));
  if (!o.graph) {
    const line = {
      id,
      end,
      move: chain.move,
      stop() {
        if (this.dead) return;
        this.dead = true;
        const n = C.currentTime;
        out.gain.cancelScheduledValues(n);
        out.gain.setValueAtTime(out.gain.value, n);
        out.gain.linearRampToValueAtTime(0, n + 0.04);
        for (const x of [src, br]) x.stop(n + 0.05);
      },
    };
    SOUND.live.push(line);
  }
  return P.len;
}

// ---------- the room's own sound: the ship's hum, buzzing lamps, a dripping pipe ----------
function soundAmbience(g) {
  const C = g.C,
    amb = { hum: C.createGain(), buzz: [] };
  amb.hum.gain.value = 0;
  amb.hum.connect(g.master);
  for (const [f, v] of [
    [46, 0.5],
    [46.35, 0.4],
    [92.2, 0.16],
    [138.6, 0.05],
  ]) {
    const o = C.createOscillator(),
      n = C.createGain();
    o.frequency.value = f;
    n.gain.value = v;
    o.connect(n);
    n.connect(amb.hum);
    o.start();
  }
  const air = C.createBufferSource(),
    f = C.createBiquadFilter(),
    a = C.createGain();
  air.buffer = g.noise;
  air.loop = true;
  f.type = "lowpass";
  f.frequency.value = 320;
  a.gain.value = 0.3;
  air.connect(f);
  f.connect(a);
  a.connect(amb.hum);
  air.start();
  // the three nearest lamps buzz: a thin edge of mains hum, a little different each
  for (let i = 0; i < 3; i++) {
    const o = C.createOscillator(),
      hp = C.createBiquadFilter(),
      gain = C.createGain(),
      pan = C.createStereoPanner();
    o.type = "sawtooth";
    o.frequency.value = 100 + i * 0.4;
    hp.type = "bandpass";
    hp.frequency.value = 1900 + i * 500;
    hp.Q.value = 2;
    gain.gain.value = 0;
    o.connect(hp);
    hp.connect(gain);
    gain.connect(pan);
    pan.connect(g.master);
    o.start();
    amb.buzz.push({ gain, pan });
  }
  return amb;
}
// a few times a second: the hum comes up, the buzz follows the lamps near you, pipes drip, voices follow you
function soundTick() {
  const g = SOUND.g;
  if (!g || !PLACE || g.C.state !== "running") return;
  const t = g.C.currentTime,
    ear = soundEar();
  g.amb.hum.gain.setTargetAtTime(HUM, t, 0.8);
  const lamps = PLACE.rooms
    .flatMap(r => r.lamps)
    .filter(l => l.on && !l.bare)
    .map(l => ({ l, d: Math.hypot(l.at[0] - ear[0], l.at[1] - ear[1], l.at[2] - ear[2]) }))
    .sort((a, b) => a.d - b.d);
  g.amb.buzz.forEach((b, i) => {
    const n = lamps[i];
    let v = 0,
      pan = 0;
    if (n && n.d < 6) {
      const p = soundPlaceAt(n.l.at),
        bad = hash(n.l.at[0] * 7 + n.l.at[2]); // some ballasts are worse than others
      v = p.v * (p.lp < 2000 ? 0.15 : 1) * (0.2 + bad * bad * 0.8) * BUZZ;
      pan = p.pan;
    }
    b.gain.gain.setTargetAtTime(v, t, 0.15);
    b.pan.pan.setTargetAtTime(pan, t, 0.1);
  });
  (PLACE.drips || []).forEach((at, i) => {
    if (t < (SOUND.dripAt[i] ||= t + 1 + Math.random() * 2)) return;
    SOUND.dripAt[i] = t + 1.6 + Math.random() * 2.4;
    sfx("drip", at, 1);
  });
  SOUND.live = SOUND.live.filter(l => !l.dead && l.end > t);
  for (const l of SOUND.live) l.move();
}
// start on your first click (browsers want that)
function soundStart() {
  if (!AC) {
    AC = new AudioContext();
    SOUND.g = soundGraph(AC);
    SOUND.g.amb = soundAmbience(SOUND.g);
    // the echoes of the place's rooms are made now, on the click, not on the first step through a door
    if (PLACE) for (const r of PLACE.rooms) soundEcho(SOUND.g, r);
    SOUND.timer = setInterval(soundTick, 90);
  }
  AC.resume();
}
// the volume of everything, 0 to 1
function soundVolume(v) {
  SOUND.vol = clamp(v, 0, 1);
  if (SOUND.g) SOUND.g.master.gain.setTargetAtTime(SOUND.vol, AC.currentTime, 0.03);
}
// the volume of voices alone, 0 to 1
function voiceVolume(v) {
  SOUND.voice = clamp(v, 0, 1);
  if (SOUND.g) SOUND.g.voice.gain.setTargetAtTime(SOUND.voice, AC.currentTime, 0.03);
}
// for the tools: render offline at full volume and measure. peak; loud: the loudest quarter second (RMS, dB); onset and tail:
// is there a jump at the start or end; secs: how long. What is rendered: every name, a voice, the hum, three lamps buzzing at
// their worst, and a busy moment (steps, talk, a door and knocks at once, over hum and buzz, ringing in the room)
async function soundMeasure() {
  const out = {},
    keep = [SOUND.vol, SOUND.voice];
  SOUND.vol = SOUND.voice = 1;
  const line = "No! Who is that, at my door?";
  const room = (g, hum, buzz) => {
    const amb = soundAmbience(g);
    amb.hum.gain.value = hum;
    for (const b of amb.buzz) b.gain.gain.value = buzz;
  };
  const scenes = {
    ...Object.fromEntries(Object.keys(SFX).map(n => [n, g => sfx(n, null, 1, { graph: g, when: 0.05, flat: true })])),
    talk: g => voiceSay(line, null, "deep", "x", { graph: g, when: 0.05, flat: true }),
    hum: g => room(g, HUM, 0),
    buzz: g => room(g, 0, BUZZ),
    busy: g => {
      room(g, HUM, BUZZ);
      voiceSay(line, null, "deep", "x", { graph: g, when: 0.1 });
      voiceSay("Rent. You are late again.", null, "old", "y", { graph: g, when: 0.2 });
      sfx("doorShut", null, 1, { graph: g, when: 0.2 });
      sfx("knocks", null, 1, { graph: g, when: 0.3 });
      for (let i = 0; i < 5; i++) sfx("step", null, 1, { graph: g, when: 0.2 + i * 0.32 });
    },
  };
  for (const [name, play] of Object.entries(scenes)) {
    const C = new OfflineAudioContext(2, 48000 * 4, 48000);
    play(soundGraph(C));
    const d = (await C.startRendering()).getChannelData(0),
      win = 12000;
    let peak = 0,
      end = 0,
      sum = 0,
      loud = 0;
    for (let i = 0; i < d.length; i++) {
      const a = Math.abs(d[i]);
      peak = Math.max(peak, a);
      if (a > 0.001) end = i;
      sum += d[i] * d[i] - (i >= win ? d[i - win] * d[i - win] : 0);
      loud = Math.max(loud, sum / win);
    }
    let first = 0;
    while (first < d.length && Math.abs(d[first]) < 1e-6) first++;
    out[name] = {
      peak: +peak.toFixed(3),
      loud: +(10 * Math.log10(loud + 1e-12)).toFixed(1),
      onset: +Math.abs(d[first] || 0).toFixed(4),
      tail: +Math.abs(d[d.length - 1]).toFixed(5),
      secs: +(end / 48000).toFixed(2),
    };
  }
  [SOUND.vol, SOUND.voice] = keep;
  return out;
}

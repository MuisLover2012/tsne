// ===== sound: all made in code. A recipe per thing, heard from where it happens, through walls, in the room you are in =====
// sfx(name, at, vol, o): at = [x, y, z] in the world, or nothing for your own body. Names: the keys of SFX; others are silent.
// voiceSay(text, at, voice, id): a murmured line. soundVolume(0..1) for all, voiceVolume(0..1) for voices only,
// voiceMode("full" | "soft" | "off"): the setting "Voices". BEDS: the quiet warm sound under each place.
// A place may give `drips: [[x, y, z]]` (water from a pipe) and `acoustic: "soft"` on a room that rings less.
let AC = null;
// how loud the room's own sound is: the hum (well under your footsteps) and the worst lamp's buzz
const HUM = 0.01,
  BUZZ = 0.006;
const SOUND = { vol: 0.8, voice: 0.9, mode: "full", g: null, live: [], timer: 0, dripAt: [], lastStep: 1 };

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
  // the very top a little down for everything: nothing hisses for hours
  const shelf = C.createBiquadFilter();
  shelf.type = "highshelf";
  shelf.frequency.value = 4000;
  shelf.gain.value = -6;
  g.master.connect(shelf);
  shelf.connect(g.limit);
  g.voice = C.createGain();
  g.voice.gain.value = voiceLoud();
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
      if (!(i % 1500)) yield;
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
    for (let i = 0; i < n; i++) {
      if (!(i % 24000)) yield;
      d[i] /= e;
    }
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
// `carry`: something that is after you: it comes through from further off
function soundPlaceAt(at, carry) {
  const ear = soundEar(),
    dist = Math.hypot(at[0] - ear[0], at[1] - ear[1], at[2] - ear[2]);
  const toward = p => {
    const a = Math.atan2(p[2] - ear[2], p[0] - ear[0]) - BODY.yaw;
    return clamp(Math.sin(a) * Math.min(1, dist / 1.5) * 0.8, -0.8, 0.8);
  };
  const out = { v: carry ? clamp(1.15 - dist / 42, 0, 1) / (1 + Math.max(0, dist - 1) * 0.06) : clamp(1.1 - dist / 22, 0, 1) / (1 + Math.max(0, dist - 1) * 0.16), pan: toward(at), lp: 16000 };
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
  let p = at && !o.flat ? soundPlaceAt(at, o.carry) : { v: 1, pan: 0, lp: 16000 };
  if (!Number.isFinite(p.v + p.pan + p.lp)) {
    console.warn(`sound: no way to place ${JSON.stringify(at)} from ${[BODY.x, BODY.y, BODY.z, BODY.yaw, BODY.low]}`);
    p = { v: 1, pan: 0, lp: 16000 };
  }
  lp.frequency.value = Math.min(p.lp, o.lp || 16000, C.sampleRate * 0.45);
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
// (r: every pitch in it times this, so the same shot twice is not quite the same)
function soundKit(g, out, v, t, r = 1) {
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
      f.frequency.setValueAtTime(f0 * r, a);
      f.frequency.exponentialRampToValueAtTime(f1 * r, a + dur);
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
      o.frequency.setValueAtTime(f0 * r, a);
      o.frequency.exponentialRampToValueAtTime(f1 * r, a + dur);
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
    k.nz(0.022, 1700, 900, 0.3, "bandpass", 0.8);
    k.tone("sine", 300, 170, 0.05, 0.14);
    k.nz(0.018, 1300, 800, 0.14, "bandpass", 0.8, 0.06);
  },
  button: k => {
    SFX.switch(k);
    k.tone("sine", 520, 510, 0.12, 0.05, 0.05, 0.012);
  },
  cloth: k => {
    for (let i = 0; i < 4; i++)
      k.nz(0.11 + Math.random() * 0.1, 900 + Math.random() * 1100, 500, 0.2, "bandpass", 0.9, i * 0.1, 0.04);
    k.nz(0.3, 500, 250, 0.13, "lowpass", 0.7, 0.05, 0.1);
  },
  pickup: k => {
    k.nz(0.09, 1500, 700, 0.24, "bandpass", 0.9, 0, 0.02);
    k.tone("triangle", 820, 780, 0.06, 0.08, 0.05);
    k.tone("sine", 1230, 1180, 0.05, 0.05, 0.11);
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
  // a machine that wakes, runs a little and rests
  hum: k => {
    k.tone("triangle", 82, 98, 1.8, 0.2, 0, 0.5, 420);
    k.tone("sine", 164, 196, 1.6, 0.12, 0.05, 0.5);
    k.nz(1.6, 260, 340, 0.1, "lowpass", 0.5, 0.05, 0.5);
  },
  drip: k => {
    const f = 850 + Math.random() * 500;
    k.tone("sine", f, f * 1.9, 0.05, 0.09);
    k.tone("sine", f * 1.6, f * 2.4, 0.04, 0.025, 0.07);
  },
};
const SFX_WET = { step: 0.6, stepSoft: 0.3, cloth: 0.15, pickup: 0.2, switch: 0.3, drip: 0.9, knock: 0.7, doorShut: 0.7 };

// how loud a recipe is played, where it came out too loud or too soft next to the rest (tools/smoke.js --only sound measures them)
const SFX_LOUD = {
  pledgesnap: 0.47, pledgemirror: 0.74, breach: 0.94, columnBlow: 0.93, takenring: 0.55, pledgecrash: 0.88, pledgebell: 0.85, rungun: 0.85, runplate: 0.64, runtear: 0.7, takensnap: 0.65, takenclamp: 0.74, gatseat: 0.86, lungSnap: 0.58, lungTear: 0.63,
  nightstir: 2.6, nightsalt: 2.8, hpuff: 2.2, gatscratch: 1.8, hsteps: 1.6,
}; // prettier-ignore

// a spot that is really one; a broken one is told once, and the sound plays at your own ears
function soundSpot(name, at) {
  if (!at || (Number.isFinite(at[0]) && Number.isFinite(at[1]) && Number.isFinite(at[2]))) return at;
  if (!SOUND.told) console.warn(`sound "${name}" was given a broken spot: ${JSON.stringify(at)}`);
  SOUND.told = true;
  return null;
}
// other files' recipes brought to level: no bang peaks over 0.6 on its own (the limiter is for when many meet); one is raised to be heard
const SFX_TRIM = {
  meteor: 0.68, breach: 0.76, fuse: 0.66, fallclamp: 0.62, lob: 0.72, burst: 0.58, arcRing: 0.7,
  rasp: 0.78, tailDrop: 0.93, sting: 0.92, crate: 0.94, adknock: 0.95, tailPing5: 0.95, noBreath: 9, dry: 2, whizz: 1.7, maul: 0.72, gate: 0.5, blast: 0.57, slam: 0.57, hullhit: 0.72,
  bodyFall: 0.85, hitlast: 0.8, shipheavy: 0.75, foeboom: 0.7,
  adhiss: 0.6,
  adfill: 0.8,
  adtear: 0.65,
  adzap: 0.8, tack: 0.63, lightsOut: 0.82,
  shipslow: 0.55, cloud: 1.1, spark: 1.6, cellOut: 1.6, charge: 0.6, turn: 0.6, spit: 0.65, needle: 0.62, foeCall: 0.75, rattle: 0.75, shieldhit: 0.7, ironHit: 0.7,
  stagger: 0.8, slowIn: 0.8, foering: 0.85, clank: 0.8,
  warrant: 0.62, elder: 0.47, marcher: 0.64, dray: 0.5, broom: 0.42, thresher: 0.56, longhand: 0.51, widow: 0.51, anvil: 0.47,
}; // prettier-ignore
// how dark the ones are that were shrill (lowpass, Hz): the snap stays, the hiss and the ring at the top go
const SFX_DARK = {
  adhiss: 1800,
  adfill: 1800,
  adtear: 2000,
  adzap: 2600,
  adjet: 1900,
  adbreath: 1700,
  adhook: 2000,
  needleIn: 2200, clank: 2000, dice: 2100, shaker: 2000, cellOut: 1900, ironBack: 1700, cloud: 1900, cellFall: 1800, blast: 1700, spark: 3400,
  slide: 1700, gate: 1900, cell: 2000, shipbrake: 1700, breathOut: 1600, breathIn: 1700, drumOut: 1900, dodge: 2000, hullhit: 1700, ironIn: 1800,
  ironHit: 2000, ironPull: 1900, gateOpen: 2000, gateShut: 2200, doorOpen: 2000, stagger: 1900, by: 2000, shipdash: 1700, whizz: 1800, ironOut: 2000,
  needle: 2000, tack: 2300, blockShut: 2200, charge: 1700, toolFall: 2000, shieldhit: 1800, maul: 2300, cellIn: 2200, rattle: 2200, lightsOut: 2000,
}; // prettier-ignore
// the ones with a tune keep their pitch, and steps have their own; all others differ a little each time
const SFX_TUNED = new Set(["step", "stepSoft", "land", "earned", "shiplock", "shieldup", "shipalarm"]);
// what tells you that somebody is after you: so much louder than its recipe, and for a moment your own gun and boots step back for it
const SFX_WARN = { gunUp: 6, heave: 1.6, charge: 1.6, knives: 1.6, foeCall: 1.6, droneWind: 1.8, foewind: 1.9, shipalarm: 3.4 };
const WARN_TIME = 0.5; // (seconds)
// how loud your own noise may be at `t`: a gun half as loud right after a warning, boots softer while somebody is awake
function soundOwn(name, t) {
  if (!SOUND.guns) SOUND.guns = new Set([...Object.values(GUNS).map(g => g.sound), "shipgun"]);
  const since = t - (SOUND.warnT ?? -9), k = since >= 0 && since < WARN_TIME ? 0.45 : 1; // prettier-ignore
  if (SOUND.guns.has(name)) return k;
  return name === "step" && FIGHT.on && FOES.list.some(f => f.awake && !f.dead && !f.off) ? 0.42 * k : 1;
}
// play a sound by name at a spot (or in your ears when no spot is given). o (tests): { graph, when, flat }
function sfx(name, at = null, vol = 1, o = {}) {
  if (name === "talk") return voiceSay(o.text || "Mm. Hm, yes.", at, o.voice, o.id, o);
  const g = o.graph || SOUND.g,
    make = SFX[name];
  if (!g || !make) return;
  at = soundSpot(name, at);
  const when = o.when ?? g.C.currentTime + 0.005,
    own = at || o.flat ? 1 : soundOwn(name, when),
    warns = o.flat ? 0 : SFX_WARN[name];
  if (warns) SOUND.warnT = when;
  const c = soundChain(g, at, { wet: SFX_WET[name], flat: o.flat, lp: SFX_DARK[name], carry: !!warns || (!!at && !!SOUND.guns && SOUND.guns.has(name)) });
  if (!c.heard) return;
  // the body's own steps pass the vol as speed; the rest as loudness
  const loud = name === "step" || name === "stepSoft" ? Math.min(1, 0.4 + vol * 0.6) : clamp(vol, 0, 1) * (SFX_LOUD[name] || 1);
  let into = c.in;
  if (/^step|^land/.test(name)) {
    // no rumble under the boots: the same thud again and again hurts on headphones
    into = g.C.createBiquadFilter();
    into.type = "highpass";
    into.frequency.value = 110;
    into.connect(c.in);
  }
  make(
    soundKit(
      g,
      into,
      loud * (SFX_TRIM[name] || 1) * (warns || 1) * own,
      when,
      SFX_TUNED.has(name) ? 1 : 0.96 + Math.random() * 0.08,
    ),
    vol,
  );
}

// ---------- voices: a soft murmur with the rhythm and tune of the line, not its words ----------
// the mouth's three rings (Hz) for each round vowel, drawn in towards the middle: no wide "ee", nothing that whistles
const VOWELS = {
  ah: [660, 1080, 2350],
  eh: [500, 1480, 2350],
  ee: [340, 1780, 2450],
  oh: [480, 860, 2250],
  oo: [340, 820, 2150],
  uh: [570, 1150, 2300],
};
// f: pitch (Hz); tract: size of the head (more = smaller); breath: air in it; rate: speed; lp: how dark (Hz); amp: loudness;
// lift: how far the tune falls over a phrase; sing: how lively the tune is; gravel: a soft roughness, 0 to 1
const VOICE_BASE = { f: 116, tract: 1, breath: 0.3, rate: 1, lp: 2700, amp: 1, lift: 0.16, sing: 1, gravel: 0.1 };
const VOICES = {
  mid: { amp: 1.65 },
  low: { f: 98, tract: 0.95, rate: 0.94, sing: 0.85, gravel: 0.2, amp: 1.7 },
  deep: { f: 84, tract: 0.9, rate: 0.88, sing: 0.75, gravel: 0.25, lp: 2300, amp: 2.6 },
  high: { f: 148, tract: 1.07, rate: 1.08, sing: 1.2, gravel: 0, amp: 1.2 },
  young: { f: 158, tract: 1.1, rate: 1.1, sing: 1.3, gravel: 0, amp: 0.95 },
  woman: { f: 186, tract: 1.15, breath: 0.36, gravel: 0, amp: 1.05 },
  child: { f: 246, tract: 1.27, breath: 0.4, rate: 1.05, sing: 1.25, gravel: 0, lp: 2500, amp: 0.75 },
  old: { f: 122, breath: 0.42, rate: 0.84, gravel: 0.4, sing: 0.9, amp: 1.35 },
  tired: { f: 106, breath: 0.5, rate: 0.8, sing: 0.55, lift: 0.22, lp: 2200, gravel: 0.15, amp: 1.5 },
  muffled: { f: 122, breath: 0.2, lp: 900, amp: 1.5 },
  // people with a voice of their own: found by who speaks, whatever voice is asked for (behind the door or face to face)
  hob: { f: 90, tract: 0.92, breath: 0.4, rate: 0.88, sing: 0.85, lift: 0.2, lp: 2000, gravel: 0.75, amp: 2.2, own: true },
};
// the setting "Voices": how loud, and how dark at most (Hz). Choose with voiceMode(name)
const VOICE_MODES = { full: { vol: 1, lp: 9999 }, soft: { vol: 0.5, lp: 1300 }, off: { vol: 0, lp: 1300 } };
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
// how a syllable begins: [how far the voice closes, a breath of air, for how long (s)]. Hums stay open; hard letters only shut the lips a moment
const ONSET_OF = [
  [/[mnlrwy]$/i, [0.45, 0, 0.05]],
  [/(s|sh|f|th|h|c|z|v|ch)$/i, [0.2, 1, 0.08]],
  [/[ptkbdgqjx]$/i, [0.12, 0.45, 0.045]],
];
// someone's voice: a name in VOICES or { of, f, ... }, shifted a little by who they are so no two sound alike
function voiceOf(voice, id = "?") {
  const who = String(id).replace(/^far:/, "").toLowerCase(),
    h = [...who].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7),
    own = typeof voice === "object" && voice ? voice : null,
    V = {
      ...VOICE_BASE,
      ...(VOICES[who]?.own ? VOICES[who] : { ...VOICES[own ? own.of || "mid" : voice || "mid"], ...own }),
      seed: h,
    };
  if (V.own) return V;
  V.f *= 1 + (hash(h) - 0.5) * 0.2;
  V.tract *= 1 + (hash(h + 1) - 0.5) * 0.09;
  V.rate *= 1 + (hash(h + 2) - 0.5) * 0.16;
  V.breath *= 0.75 + hash(h + 3) * 0.5;
  V.sing *= 0.8 + hash(h + 4) * 0.4;
  return V;
}
const SMALL_WORD =
  /^(a|an|the|of|to|in|is|it|it's|i|i'm|and|or|at|on|as|you|you're|he|he's|we|be|for|my|me|so|that|was|are|do|can)$/i;
// a line planned: each sound's start, vowel, length, pitch and weight. About two of three syllables are heard. The first of a long
// word carries the weight. Commas and stops pause; a comma hangs, a question rises, all else comes down to rest
function mumblePlan(text, V) {
  const syl = [];
  let t = 0,
    skip = 0,
    phrase = [];
  const endPhrase = how => {
    const n = phrase.length;
    phrase.forEach((s, i) => {
      const last = i === n - 1,
        p = n > 1 ? i / (n - 1) : 0.5,
        own = (hash(V.seed + s.t * 7) - 0.5) * 0.1;
      s.f0 = 1 + V.lift * (0.5 - p) + V.sing * (own + (s.big ? 0.09 : -0.02)) + (how === "!" ? 0.08 : 0);
      s.f1 = s.f0 * (!last ? 0.96 : how === "?" ? 1 + 0.26 * V.sing : how === "," ? 1.05 : 0.82);
      if (how === "?" && last) s.f0 *= 0.95;
      s.a = (s.big ? 1 : 0.68) * (0.9 + hash(V.seed + s.t * 5) * 0.2) * (1 - 0.22 * p);
      if (last) s.dur *= 1.35; // the end of a phrase is drawn out
    });
    if (n) t += phrase[n - 1].dur * 0.26;
    phrase = [];
  };
  for (const [word] of text.matchAll(/[A-Za-z']+|[0-9]+|[.?!,;:…]+/g)) {
    if (/^[.?!,;:…]/.test(word)) {
      endPhrase(word.includes("?") ? "?" : word.includes("!") ? "!" : /[,;:]/.test(word) ? "," : ".");
      t += (/[.?!…]/.test(word) ? 0.3 : 0.17) / V.rate;
      continue;
    }
    const parts = [...(/^[0-9]/.test(word) ? "nana" : word).matchAll(/([^aeiouy]*)([aeiouy]+)/gi)],
      small = SMALL_WORD.test(word);
    if (parts.length > 1 && /[^aeiouy]e$/i.test(word)) parts.pop();
    if (!parts.length) parts.push(["", "m", "u"]);
    parts.forEach(([, c, v], i) => {
      // small words and the tails of long ones: every other one is swallowed
      if ((small || i) && phrase.length && ++skip % 2) return void (t += 0.03 / V.rate);
      const big = !small && !i,
        s = {
          t,
          v: VOWEL_OF.find(([r]) => r.test(v.toLowerCase()))[1],
          on: (ONSET_OF.find(([r]) => r.test(c)) || [0, [0.5, 0, 0.04]])[1],
          dur: ((big ? 0.19 : 0.145) + Math.min(word.length, 8) * (big ? 0.008 : 0)) / V.rate,
          big,
        };
      t += s.dur;
      phrase.push(s);
      syl.push(s);
    });
    t += 0.02 / V.rate;
  }
  endPhrase(".");
  return { syl, len: t + 0.2 };
}
// the plan as smooth lines through time, 200 points a second: loudness, air, pitch and the mouth's three rings. Nothing in them
// jumps, so nothing clicks; between two syllables of a phrase the voice dips and never quite stops
function mumbleLines(P, V) {
  const N = Math.ceil(P.len * 50) * 4 + 1,
    gain = new Float32Array(N),
    air = new Float32Array(N),
    pitch = new Float32Array(N),
    mouth = [0, 1, 2].map(() => new Float32Array(N)),
    ease = x => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
  let k = 0,
    rough = 0,
    drift = 0,
    fp = P.syl[0].f0;
  const at = VOWELS[P.syl[0].v].slice();
  for (let i = 0; i < N; i++) {
    const t = i / 200;
    while (k < P.syl.length - 1 && t >= P.syl[k + 1].t) k++;
    const s = P.syl[k],
      next = P.syl[k + 1],
      u = t - s.t,
      p = clamp(u / s.dur, 0, 1),
      linked = next && next.t - s.t - s.dur < 0.1,
      before = k && s.t - P.syl[k - 1].t - P.syl[k - 1].dur < 0.1 ? P.syl[k - 1].a * s.on[0] : 0,
      after = linked ? s.a * next.on[0] : 0;
    // up in 50 ms (most of it in 30), a slow sag, and down to where the next one starts
    const up = before + (s.a - before) * ease((u - s.on[2] * 0.4) / 0.05),
      off = linked ? ease((u - s.dur + 0.075) / 0.075) : ease((u - s.dur * 0.55) / (s.dur * 0.75));
    gain[i] = up * (1 - 0.15 * p) * (1 - off) + after * off;
    air[i] = s.on[1] * s.a * ease((u + 0.01) / 0.03) * (1 - ease((u - s.on[2] * 0.4) / 0.07));
    // the throat of an old man: loudness and pitch tremble, unevenly and not deep
    rough += (Math.random() * 2 - 1 - rough) * 0.42;
    drift += (Math.random() * 2 - 1) * 0.05 - drift * 0.03;
    gain[i] *= 1 - V.gravel * 0.42 * Math.max(0, rough);
    fp += (s.f0 + (s.f1 - s.f0) * ease(p) - fp) * 0.13;
    pitch[i] = V.f * fp * (1 + drift * 0.02 + V.gravel * rough * 0.018 + 0.005 * Math.sin(t * 31 + V.seed));
    // the mouth is on its way to the next shape before the sound is over
    const to = VOWELS[(next && linked && p > 0.75 ? next : s).v];
    for (let j = 0; j < 3; j++) {
      at[j] += (to[j] - at[j]) * 0.12;
      mouth[j][i] = at[j] * V.tract * (j ? 1 : 0.86 + 0.14 * clamp(gain[i] / (s.a || 1), 0, 1));
    }
  }
  gain[0] = gain[N - 1] = air[0] = air[N - 1] = 0;
  // (handing a line over costs time by the point: 100 a second is plenty, 50 for the mouth)
  const thin = (line, n) => line.filter((_, i) => i % n === 0);
  return {
    gain: thin(gain, 2),
    air: thin(air, 2),
    pitch: thin(pitch, 2),
    mouth: mouth.map(m => thin(m, 4)),
    secs: (N - 1) / 200,
  };
}
// the throat, one wave per audio context: round, each octave up 11 dB softer (a hard buzz falls 6 to 8)
function soundThroat(C) {
  if (!C.glottal) {
    const re = new Float32Array(32),
      im = new Float32Array(32);
    for (let k = 1; k < 32; k++) {
      const a = 1 / k ** 1.8;
      re[k] = a * Math.cos(k * k * 0.35); // (the parts do not all peak at once: a softer edge at the same loudness)
      im[k] = a * Math.sin(k * k * 0.35);
    }
    C.glottal = C.createPeriodicWave(re, im);
  }
  return C.glottal;
}
// is this line said to you (0), or by others in the background (1)? Whoever you talk with, and voices the story sends through a wall, are for you
function voiceAside(at, id) {
  if (typeof TALK !== "undefined" && TALK.on) return TALK.person && (TALK.person.id === id || TALK.person.name === id) ? 0 : 1;
  if (!at || String(id).startsWith("far:")) return 0;
  const ear = soundEar();
  return clamp((Math.hypot(at[0] - ear[0], at[1] - ear[1], at[2] - ear[2]) - 1.8) / 3, 0, 1);
}
// say a line out loud from `at`. Returns how long it takes (s). A new line from the same id cuts the old one off
function voiceSay(text, at = null, voice, id = "?", o = {}) {
  const g = o.graph || SOUND.g,
    V = voiceOf(voice, id),
    P = mumblePlan(text, V),
    mode = VOICE_MODES[SOUND.mode];
  if (!g || !P.syl.length || (!mode.vol && !o.graph)) return P.len;
  at = soundSpot("talk", at);
  const aside = o.graph ? o.aside || 0 : voiceAside(at, id);
  if (!o.graph) {
    for (const l of SOUND.live) if (l.id === id) l.stop();
    SOUND.live = SOUND.live.filter(l => !l.dead);
    // never a crowd of voices; and somebody in the background never cuts off who speaks to you
    while (SOUND.live.length >= 2) {
      const i = Math.max(
        0,
        SOUND.live.findIndex(l => l.aside > 0.5),
      );
      if (SOUND.live[i].aside < aside) return P.len;
      SOUND.live.splice(i, 1)[0].stop();
    }
  }
  const C = g.C,
    S = mumbleLines(P, V),
    t0 = o.when ?? C.currentTime + 0.03,
    chain = soundChain(g, at, { voice: true, wet: 0.2 + aside * 0.15, flat: o.flat }),
    src = C.createOscillator(),
    noise = C.createBufferSource(),
    out = C.createGain();
  const node = (kind, set, from) => {
    const n = C["create" + kind]();
    for (const k in set) typeof n[k] === "object" ? (n[k].value = set[k]) : (n[k] = set[k]);
    if (from) from.connect(n);
    return n;
  };
  src.setPeriodicWave(soundThroat(C));
  src.frequency.value = V.f;
  noise.buffer = g.noise;
  noise.loop = true;
  // warm air without hiss, breathed through the same mouth
  const warm = node("BiquadFilter", { type: "lowpass", frequency: 1500, Q: 0.4 }, noise),
    breath = node("Gain", { gain: V.breath * 0.42 }, warm),
    open = node("Gain", { gain: 0 });
  // the chest: the lowest of the voice, straight past the mouth
  const chest = node("BiquadFilter", { type: "lowpass", frequency: V.f * 2.2, Q: 0.5 }, src);
  node("Gain", { gain: 0.34 }, chest).connect(open);
  S.mouth.forEach((line, j) => {
    const f = node("BiquadFilter", { type: "bandpass", frequency: line[0], Q: [3.2, 4.2, 4.5][j] }, src);
    breath.connect(f);
    node("Gain", { gain: [2.4, 1.2, 0.5][j] }, f).connect(open);
    f.frequency.setValueCurveAtTime(line, t0, S.secs);
  });
  src.frequency.setValueCurveAtTime(S.pitch, t0, S.secs);
  open.gain.setValueCurveAtTime(S.gain, t0, S.secs);
  // s, f, t: a touch of air, low and wide
  const puff = node("Gain", { gain: 0 }, node("BiquadFilter", { type: "bandpass", frequency: 1700 * V.tract, Q: 0.6 }, noise));
  puff.gain.setValueCurveAtTime(
    S.air.map(a => a * 0.09),
    t0,
    S.secs,
  );
  // the top taken off, twice, gently
  const dark = Math.min(V.lp * (1 - 0.5 * aside), mode.lp),
    top = node("BiquadFilter", { type: "lowpass", frequency: dark, Q: 0.5 }, open);
  puff.connect(top);
  const lp = node("BiquadFilter", { type: "lowpass", frequency: dark * 1.3, Q: 0.5 }, top),
    hp = node("BiquadFilter", { type: "highpass", frequency: 75, Q: 0.5 }, lp);
  const vol = 0.2 * V.amp * (1 - 0.5 * aside);
  out.gain.value = vol;
  hp.connect(out);
  out.connect(chain.in);
  const end = t0 + S.secs;
  for (const n of [src, noise]) (n.start(t0), n.stop(end + 0.01));
  if (!o.graph) {
    SOUND.live.push({
      id,
      end,
      aside,
      move: chain.move,
      stop() {
        if (this.dead) return;
        this.dead = true;
        const n = C.currentTime;
        out.gain.setValueAtTime(vol, n);
        out.gain.linearRampToValueAtTime(0, n + 0.09);
        for (const x of [src, noise]) x.stop(n + 0.1);
      },
    });
  }
  return P.len;
}

// ---------- the room's own sound: the ship's hum, the place's bed, buzzing lamps, a dripping pipe ----------
// what lies under each place, felt more than heard: three round tones (Hz) that swell and sink by themselves, air (how much, how dark in
// Hz) and people (a far murmur). loud: of the whole. A place that isn't here gets `other`
const BEDS = {
  "berth-row": { tones: [110, 164.8, 220], air: 0.5, dark: 300, people: 0, loud: 1 },
  well: { tones: [82.4, 123.5, 164.8], air: 1, dark: 260, people: 0.3, loud: 1 },
  bar: { tones: [116.5, 174.6, 233], air: 0.3, dark: 340, people: 0.8, loud: 1.1 },
  docks: { tones: [87.3, 130.8, 174.6], air: 1.1, dark: 380, people: 0.1, loud: 1 },
  lane: { tones: [87.3, 130.8, 196], air: 0.4, dark: 220, people: 0, loud: 0.7 },
  ship: { tones: [98, 146.8, 196], air: 0.6, dark: 260, people: 0, loud: 0.9 },
  flight: { tones: [98, 146.8, 196], air: 0.2, dark: 220, people: 0, loud: 0.6 },
  arena: { tones: [77.8, 116.5, 155.6], air: 0.7, dark: 240, people: 0, loud: 0.8 },
  raid: { tones: [92.5, 138.6, 185], air: 0.5, dark: 240, people: 0, loud: 0.9 },
  cell: { tones: [73.4, 110, 146.8], air: 0.9, dark: 200, people: 0, loud: 0.9 },
  adrift: { tones: [69.3, 103.8, 138.6], air: 0.35, dark: 190, people: 0, loud: 0.8 },
  outside: { tones: [61.7, 92.5, 123.5], air: 0.1, dark: 160, people: 0, loud: 0.5 },
  other: { tones: [98, 146.8, 196], air: 0.6, dark: 280, people: 0, loud: 0.8 },
};
const BED = 0.0055; // how loud a bed is
// the parts of a bed, silent until soundBed says which place it is
function soundBedParts(g) {
  const C = g.C,
    out = C.createGain(),
    bed = { out, id: null, tones: [] };
  out.gain.value = 0;
  out.connect(g.master);
  // a slow wave up and down on a loudness, so nothing stands still
  const swell = (param, hz, deep) => {
    const o = C.createOscillator(),
      n = C.createGain();
    o.frequency.value = hz;
    n.gain.value = deep;
    o.connect(n);
    n.connect(param);
    o.start();
  };
  for (let i = 0; i < 3; i++) {
    const o = C.createOscillator(),
      n = C.createGain();
    n.gain.value = [0.55, 0.3, 0.16][i];
    swell(n.gain, [0.061, 0.083, 0.047][i], [0.2, 0.17, 0.12][i]);
    o.connect(n);
    n.connect(out);
    o.start();
    bed.tones.push(o.frequency);
  }
  const noise = (type, f, q) => {
    const s = C.createBufferSource(),
      w = C.createBiquadFilter(),
      n = C.createGain();
    s.buffer = g.noise;
    s.loop = true;
    w.type = type;
    w.frequency.value = f;
    w.Q.value = q;
    n.gain.value = 0;
    s.connect(w);
    w.connect(n);
    s.start(0, Math.random());
    return { w, n };
  };
  const air = noise("lowpass", 280, 0.4);
  air.n.connect(out);
  // people far off: two dark bands that come and go at the pace of talk
  const people = C.createGain();
  people.gain.value = 0;
  people.connect(out);
  for (const [f, a, b] of [
    [290, 2.3, 0.71],
    [430, 3.1, 0.53],
  ]) {
    const v = noise("bandpass", f, 1.6);
    v.n.gain.value = 0.5;
    swell(v.n.gain, a, 0.22);
    swell(v.n.gain, b, 0.24);
    v.n.connect(people);
  }
  return Object.assign(bed, { air: air.n.gain, dark: air.w.frequency, people: people.gain });
}
// let the bed be that of place `id`; it goes over in some `slow` seconds
function soundBed(amb, id, slow = 1.5) {
  const bed = amb.bed,
    b = BEDS[id] || BEDS.other,
    t = amb.C.currentTime;
  if (bed.id === id) return;
  bed.id = id;
  const go = (param, v) => (slow ? param.setTargetAtTime(v, t, slow) : (param.value = v));
  bed.tones.forEach((f, i) => go(f, b.tones[i]));
  go(bed.air, b.air);
  go(bed.dark, b.dark);
  go(bed.people, b.people * 1.6);
  go(bed.out.gain, b.loud * BED);
}
function soundAmbience(g) {
  const C = g.C,
    amb = { C, hum: C.createGain(), buzz: [], bed: soundBedParts(g) };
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
  // the three nearest lamps buzz: a low, round edge of mains hum, a little different each
  for (let i = 0; i < 3; i++) {
    const o = C.createOscillator(),
      hp = C.createBiquadFilter(),
      gain = C.createGain(),
      pan = C.createStereoPanner();
    o.type = "sawtooth";
    o.frequency.value = 100 + i * 0.4;
    hp.type = "bandpass";
    hp.frequency.value = 420 + i * 110;
    hp.Q.value = 1;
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
  soundBed(g.amb, PLACE.id);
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
  soundWake();
  if (!SET.vol) hudTell("The sound is off. You can turn it on in Settings", 5);
}
// The browser or the computer can put the sound to sleep: another device is plugged in, a call comes, the click did not count. Every click and key
// wakes it; when its clock stands still although it says it runs, it is stopped and started again. If it stays asleep, you are told
const WAKE = { t: -1, at: 0, busy: false, told: false };
function soundWake() {
  if (!AC || WAKE.busy || AC.state === "closed") return;
  const now = performance.now(), stuck = AC.state === "running" && WAKE.t === AC.currentTime && now - WAKE.at > 500; // prettier-ignore
  if (AC.state === "running" && !stuck) {
    if (WAKE.t !== AC.currentTime) ((WAKE.t = AC.currentTime), (WAKE.at = now));
    return void (WAKE.told = false);
  }
  WAKE.busy = true;
  setTimeout(() => (WAKE.busy = false), 1000); // (a promise of a sleeping device may never come back)
  (stuck ? AC.suspend().then(() => AC.resume()) : AC.resume()).catch(() => {});
  setTimeout(() => {
    if (AC.state === "running" || WAKE.told || !PLAYING) return;
    WAKE.told = true;
    hudTell("Your browser keeps the sound off. Click in the game, and check that this tab is not muted", 6);
  }, 2500);
}
for (const e of ["pointerdown", "pointerup", "keydown", "touchend"]) addEventListener(e, soundWake, { capture: true, passive: true });
if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) navigator.mediaDevices.addEventListener("devicechange", () => setTimeout(soundWake, 800));
// the volume of everything, 0 to 1. When you change it, you hear how loud it is now
function soundVolume(v) {
  const other = SOUND.g && AC.state === "running" && HUD.menu === "set" && Math.abs(v - SOUND.vol) > 0.01;
  SOUND.vol = clamp(v, 0, 1);
  if (other && v) setTimeout(() => sfx("knock", null, 0.8), 120);
  if (SOUND.g) SOUND.g.master.gain.setTargetAtTime(SOUND.vol, AC.currentTime, 0.03);
}
// how loud the voices' own way out is: their volume and the setting "Voices"
const voiceLoud = () => SOUND.voice * VOICE_MODES[SOUND.mode].vol;
// the volume of voices alone, 0 to 1
function voiceVolume(v) {
  SOUND.voice = clamp(v, 0, 1);
  if (SOUND.g) SOUND.g.voice.gain.setTargetAtTime(voiceLoud(), AC.currentTime, 0.03);
}
// the setting "Voices": "full", "soft" (a quiet, dark murmur) or "off"
function voiceMode(name) {
  if (VOICE_MODES[name]) SOUND.mode = name;
  voiceVolume(SOUND.voice);
}
// for the tools: render offline at full volume and measure. peak; loud: the loudest quarter second (RMS, dB); onset and tail:
// is there a jump at the start or end; secs: how long. What is rendered: every name, a voice, the hum, three lamps buzzing at
// their worst, and a busy moment (steps, talk, a door and knocks at once, over hum and buzz, ringing in the room)
async function soundMeasure() {
  const out = {},
    keep = [SOUND.vol, SOUND.voice, SOUND.mode];
  SOUND.vol = SOUND.voice = 1;
  SOUND.mode = "full";
  const line = "No! Who is that, at my door?";
  const room = (g, hum, buzz) => {
    const amb = soundAmbience(g);
    amb.hum.gain.value = hum;
    if (hum) soundBed(amb, "bar", 0); // (the fullest of the beds)
    for (const b of amb.buzz) b.gain.gain.value = buzz;
  };
  const scenes = {
    ...Object.fromEntries(
      Object.keys(SFX).map(n => [n === "hum" ? "humOnce" : n, g => sfx(n, null, 1, { graph: g, when: 0.05, flat: true })]),
    ),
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
    const heard = async secs => {
      const C = new OfflineAudioContext(2, 48000 * secs, 48000);
      play(soundGraph(C));
      return (await C.startRendering()).getChannelData(0);
    };
    let d = await heard(4);
    if (SFX[name] && Math.abs(d[d.length - 1]) > 0.0005) d = await heard(14); // (a long one: to its own end)
    const win = 12000;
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
  [SOUND.vol, SOUND.voice, SOUND.mode] = keep;
  return out;
}

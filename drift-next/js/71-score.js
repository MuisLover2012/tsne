// ===== score: the music of the big quests: moods that go over into one another, and hits (Stage) =====
// scoreMood(name, secs): the music goes over into that mood in so many seconds; the same mood again changes nothing. Moods: the keys of MOODS.
// scoreStrike(name): one hit over it. Names: the keys of STRIKES.
// All of it hangs in one key (D) and on one clock (96 beats a minute, a bar is 2.5 s), so any mood can go over into any other. A mood is a few layers; what two
// moods share plays on. It follows the volume, gives way to voices, and is still behind a menu. Old machines humming in tune, a choir far off, struck iron.
const SCORE = { mood: "none", asked: null, on: null, timer: 0, still: false };
const SIXTEENTH = 60 / 96 / 4, BAR = SIXTEENTH * 16, SCORE_LOUD = 0.42; // prettier-ignore
const noteHz = m => 440 * 2 ** ((m - 69) / 12);

// ---------- the graph: the moods' bed and the strikes into one way out, with a big dark room of its own ----------
function scoreGraph(g) {
  const C = g.C, S = { g, C, parts: new Map(), t0: C.currentTime + 0.05 }; // prettier-ignore
  const gain = (v, to) => { const n = C.createGain(); n.gain.value = v; if (to) n.connect(to); return n; }; // prettier-ignore
  const filt = (type, f, q, to) => { const n = C.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; n.connect(to); return n; }; // prettier-ignore
  Object.assign(S, { gain, filt });
  S.out = gain(1, g.master); // (0 behind a menu)
  S.top = filt("lowpass", 3600, 0.4, filt("highpass", 34, 0.5, S.out)); // nothing sharp at the top, no rumble below
  S.bed = gain(SCORE_LOUD, S.top); // the moods: they give way to a voice and to a strike
  S.hit = gain(0.8, S.top);
  // the room: four long ways round that feed one another, each a little darker every time (a lowpass has its Q in dB: at -4 nothing in the ring is raised, or it would howl) (no convolver: making one takes a frame)
  S.room = gain(0.8);
  const way = filt("highpass", 170, -3, gain(1)); // (the bass stays out of it: a room full of bass is a drone)
  S.room.connect(way);
  const lines = [0.137, 0.191, 0.233, 0.311].map((secs, i) => {
    const d = C.createDelay(0.5), pan = C.createStereoPanner(), dark = filt("lowpass", 1500 - i * 180, -4, d); // prettier-ignore
    d.delayTime.value = secs;
    pan.pan.value = [-0.7, 0.6, -0.3, 0.4][i];
    d.connect(pan);
    pan.connect(gain(0.28, S.top));
    way.connect(dark);
    return { d, dark };
  });
  lines.forEach((a, i) => lines.forEach((b, j) => a.d.connect(gain((i === j ? 0.5 : -0.5) * 0.78, b.dark))));
  // a throat far away: round, few overtones
  const re = new Float32Array(14), im = new Float32Array(14); // prettier-ignore
  for (let k = 1; k < 14; k++) im[k] = 1 / k ** 1.35;
  S.throat = C.createPeriodicWave(re, im);
  return S;
}

// ---------- instruments: each plays one note at a time t into `to` ----------
// a loudness that rises in `up`, holds, and has gone by t + dur; it never starts or ends with a jump
function scoreEnv(S, to, t, dur, v, up = 0.01, down = dur - up) {
  const n = S.gain(0, to);
  n.gain.setValueAtTime(0, t);
  n.gain.linearRampToValueAtTime(v, t + up);
  if (down < dur - up) n.gain.setValueAtTime(v, t + dur - down);
  n.gain.setTargetAtTime(0, t + Math.max(up, dur - down), down / 5);
  n.gain.setValueAtTime(v * 0.0067, t + dur);
  n.gain.linearRampToValueAtTime(0, t + dur + 0.03);
  return n;
}
function scoreOsc(S, to, t, dur, f, type = "sine", cents = 0, f1 = 0) {
  const o = S.C.createOscillator();
  if (type === "throat") o.setPeriodicWave(S.throat);
  else o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  o.detune.value = cents;
  o.connect(to);
  o.start(t);
  o.stop(t + dur + 0.05);
  return o;
}
function scoreNoise(S, to, t, dur, seed = 0) {
  const s = S.C.createBufferSource();
  s.buffer = S.g.noise;
  s.loop = true;
  s.connect(to);
  s.start(t, hash(seed + 3) * 1.5);
  s.stop(t + dur + 0.05);
  return s;
}
const SCORE_KIT = {
  // a blow on a hull, far off: the deck gives, then the air in it
  drum(S, to, t, v, f = 48, long = 0.7) {
    scoreOsc(S, scoreEnv(S, to, t, long, v, 0.006), t, long, f * 1.9, "sine", 0, f * 0.92);
    scoreOsc(S, scoreEnv(S, to, t, long * 0.5, v * 0.32, 0.006), t, long * 0.5, f * 4.1, "triangle", 0, f * 2.6); // (so a small speaker has it too)
    scoreNoise(S, S.filt("lowpass", 420, 0.6, scoreEnv(S, to, t, 0.16, v * 0.5, 0.004)), t, 0.16, t);
  },
  // a pipe tapped with a knuckle
  tick(S, to, t, v, m = 74) {
    const f = noteHz(m);
    scoreOsc(S, scoreEnv(S, to, t, 0.16, v, 0.003), t, 0.16, f, "triangle");
    scoreOsc(S, scoreEnv(S, to, t, 0.09, v * 0.4, 0.003), t, 0.09, f * 2.76);
  },
  // struck iron: partials that do not line up, the high ones gone first
  bell(S, to, t, v, m, long = 6) {
    const f = noteHz(m);
    for (const [r, a, d] of [[0.5, 0.35, 1], [1, 1, 0.9], [1.003, 0.5, 0.95], [2.41, 0.32, 0.45], [3.9, 0.14, 0.22]]) scoreOsc(S, scoreEnv(S, to, t, long * d, v * a, 0.005), t, long * d, f * r); // prettier-ignore
  },
  // a tuning fork: a tap, and one clean note that takes its time
  fork(S, to, t, v, m = 69, long = 7) {
    const f = noteHz(m);
    scoreOsc(S, scoreEnv(S, to, t, long, v, 0.008), t, long, f);
    scoreOsc(S, scoreEnv(S, to, t, long * 0.8, v * 0.45, 0.02), t, long * 0.8, f * 1.0016);
    scoreOsc(S, scoreEnv(S, to, t, 0.5, v * 0.14, 0.004), t, 0.5, f * 5.4);
    scoreNoise(S, S.filt("bandpass", 900, 1.5, scoreEnv(S, to, t, 0.05, v * 0.7, 0.003)), t, 0.05, 1);
  },
  // a tin box with tongues, played with the thumbs
  pluck(S, to, t, v, m) {
    const f = noteHz(m);
    scoreOsc(S, scoreEnv(S, to, t, 1.9, v, 0.006), t, 1.9, f);
    scoreOsc(S, scoreEnv(S, to, t, 0.7, v * 0.3, 0.005), t, 0.7, f * 2.01, "triangle");
    scoreNoise(S, S.filt("bandpass", 1300, 2, scoreEnv(S, to, t, 0.04, v * 0.4, 0.003)), t, 0.04, m);
  },
  // a wire drawn over an edge: slow to speak, never quite steady
  bow(S, to, t, dur, v, m) {
    const f = noteHz(m), e = scoreEnv(S, to, t, dur, v, Math.min(0.7, dur * 0.35), dur * 0.4), lp = S.filt("lowpass", 780, 0.8, e); // prettier-ignore
    const a = scoreOsc(S, lp, t, dur, f, "sawtooth", -4), b = scoreOsc(S, lp, t, dur, f, "sawtooth", 5), w = S.gain(5); // prettier-ignore
    scoreOsc(S, w, t, dur, 4.6);
    w.connect(a.detune);
    w.connect(b.detune);
    scoreOsc(S, S.gain(0.7, e), t, dur, f);
    lp.frequency.setValueAtTime(420, t);
    lp.frequency.linearRampToValueAtTime(900, t + dur * 0.45);
    lp.frequency.linearRampToValueAtTime(400, t + dur);
  },
  // horns made of duct: a low swell with an edge that opens and shuts
  horn(S, to, t, dur, v, m, open = 760) {
    const lp = S.filt("lowpass", 160, 1.1, scoreEnv(S, to, t, dur, v, Math.min(0.12, dur * 0.3), dur * 0.5)), f = noteHz(m); // prettier-ignore
    for (const c of [-7, 6]) scoreOsc(S, lp, t, dur, f, "sawtooth", c);
    scoreOsc(S, lp, t, dur, f * 0.5, "triangle");
    lp.frequency.setValueAtTime(160, t);
    lp.frequency.linearRampToValueAtTime(open, t + dur * 0.35);
    lp.frequency.linearRampToValueAtTime(140, t + dur);
  },
  // people singing, a hall away: every voice two throats, into the mouth of the layer (scoreMouth)
  voice(S, to, t, dur, v, m, up = 2, down = 3) {
    const e = scoreEnv(S, to, t, dur, v, up, down), f = noteHz(m); // prettier-ignore
    for (const c of [-6 - hash(m) * 4, 5 + hash(m + 1) * 4]) scoreOsc(S, e, t + hash(m + c) * 0.05, dur, f, "throat", c);
  },
};
// the mouth a choir sings through: "oo" is shut and far, "ah" is open
const MOUTHS = { oo: [330, 780, 0.9, 0.35], oh: [470, 880, 0.9, 0.55], ah: [640, 1080, 0.8, 0.75] };
function scoreMouth(S, to, how = "oh") {
  const [f1, f2, a, b] = MOUTHS[how], into = S.gain(1); // prettier-ignore
  into.connect(S.filt("bandpass", f1, 1.6, S.gain(a, to)));
  into.connect(S.filt("bandpass", f2, 2.6, S.gain(b, to)));
  into.connect(S.filt("lowpass", 330, 0.4, S.gain(0.4, to)));
  return into;
}

// ---------- layers: (S, out, o) => what it does at every sixteenth n (time t), and how it is put out ----------
const LAYERS = {
  // machines that found one another's pitch: they swell and sink, each in its own time
  hum(S, out, { notes, sway = 0.5 }) {
    const all = notes.flatMap(([m, v], i) => {
      const f = noteHz(m), e = S.gain(v * (1 - sway / 2), out), w = S.C.createOscillator(), k = S.gain((v * sway) / 2, e.gain); // prettier-ignore
      w.frequency.value = 0.045 + hash(i + m) * 0.06;
      w.connect(k);
      return [w, ...[-3, 3].map(c => { const o = S.C.createOscillator(); o.type = m < 40 ? "triangle" : "sine"; o.frequency.value = f; o.detune.value = c * (1 + i * 0.4); o.connect(e); return o; })]; // prettier-ignore
    });
    for (const o of all) o.start();
    return { stop: t => all.forEach(o => o.stop(t)) };
  },
  // air in a long duct
  wind(S, out, { v, f = 260 }) {
    const s = S.C.createBufferSource(), e = S.gain(v * 0.6, out), bp = S.filt("bandpass", f, 1.4, e), w = S.C.createOscillator(); // prettier-ignore
    s.buffer = S.g.noise;
    s.loop = true;
    s.connect(bp);
    w.frequency.value = 0.07;
    w.connect(S.gain(v * 0.35, e.gain));
    w.connect(S.gain(f * 0.35, bp.frequency));
    s.start();
    w.start();
    return { stop: t => (s.stop(t), w.stop(t)) };
  },
  // chords, each `bars` long, breathing into one another
  choir(S, out, { chords, bars = 4, v = 0.1, mouth = "oh", up = 2.4, down = 4 }) {
    const into = scoreMouth(S, out, mouth), every = bars * 16; // prettier-ignore
    let first = true;
    return {
      at(n, t) {
        // (it does not wait for its turn to come in: the first chord starts with the mood)
        if (n % every && !first) return;
        const left = (every - (n % every)) * SIXTEENTH;
        if (first && left < 1.2 && every > 16) return;
        first = false;
        chords[Math.floor(n / every) % chords.length].forEach((m, i) => SCORE_KIT.voice(S, into, t + i * 0.12, left + down * 0.95, v * (i ? 1 : 1.25), m, Math.min(up, left * 0.45), down));
      },
    };
  },
  // a tune: [sixteenth, note, how long in sixteenths], again after `bars`
  tune(S, out, { notes, bars, v, by = "bow" }) {
    return { at: (n, t) => { for (const [k, m, l] of notes) if (n % (bars * 16) === k) by === "bow" ? SCORE_KIT.bow(S, out, t, l * SIXTEENTH, v, m) : SCORE_KIT[by](S, out, t, v, m); } }; // prettier-ignore
  },
  // now and then a struck thing: one of the notes, on a beat, `odds` of the time
  now(S, out, { notes, every = 16, odds = 0.5, v, by = "bell" }) {
    return { at: (n, t) => n % every === 0 && hash(n * 1.7 + every) < odds && SCORE_KIT[by](S, out, t, v * (0.7 + hash(n) * 0.3), notes[Math.floor(hash(n + 5) * notes.length) % notes.length]) };
  },
  // drums from a line of digits, one for each sixteenth: 0 nothing, 9 full
  beat(S, out, { line, v, f = 48, long = 0.6 }) {
    return { at: (n, t) => { const k = +line[n % line.length]; k && SCORE_KIT.drum(S, out, t, (v * k) / 9, f * (1 + hash(n % 32) * 0.05), long); } }; // prettier-ignore
  },
  tick(S, out, { line, v, notes = [74, 77] }) {
    return { at: (n, t) => { const k = +line[n % line.length]; k && SCORE_KIT.tick(S, out, t, (v * k) / 9, notes[Math.floor(n / line.length) % notes.length]); } }; // prettier-ignore
  },
  // a low engine of notes, short and shut in
  engine(S, out, { line, notes, bars = 2, v, open = 420 }) {
    return {
      at(n, t) {
        const k = +line[n % line.length], m = notes[Math.floor(n / (bars * 16)) % notes.length]; // prettier-ignore
        if (!k) return;
        const long = SIXTEENTH * 1.7, lp = S.filt("lowpass", open * (0.6 + k / 14), 1.5, scoreEnv(S, out, t, long, (v * (3 + k)) / 12, 0.008)); // prettier-ignore
        scoreOsc(S, lp, t, long, noteHz(m), "sawtooth", -5);
        scoreOsc(S, lp, t, long, noteHz(m) * 2, "triangle", 5);
      },
    };
  },
  horns(S, out, { notes, v, open }) {
    return { at: (n, t) => { for (const [k, m, l] of notes) if (n % (16 * 8) === k) SCORE_KIT.horn(S, out, t, l * SIXTEENTH, v, m, open); } }; // prettier-ignore
  },
};
// chords by their notes (60: middle C)
const CH = { Dsus: [50, 57, 62, 64], Dm: [50, 57, 62, 65], Dm9: [50, 57, 64, 65], Bb: [46, 53, 62, 65], F: [53, 57, 60, 67], C: [48, 55, 62, 64], Gm: [43, 55, 58, 62], A4: [45, 57, 62, 64], D: [50, 57, 62, 66], Bm: [47, 54, 62, 66], G: [43, 55, 62, 71], A: [45, 57, 61, 69], cold: [50, 51, 57], cold2: [48, 50, 56] }; // prettier-ignore
const DRONE = { notes: [[26, 0.1], [38, 0.085], [45, 0.05], [50, 0.022]] }; // prettier-ignore
// a mood: [layer, how loud, its settings, how much of it in the big room]
const MOODS = {
  none: [],
  // something huge, and you small before it
  wonder: [
    ["hum", 1, DRONE, 0.2],
    ["choir", 1, { chords: [CH.Dsus, CH.Bb, CH.F, CH.C], v: 0.15, mouth: "oh" }, 0.9],
    ["now", 1, { notes: [69, 74, 76, 81], every: 20, odds: 0.45, v: 0.035 }, 1],
  ],
  // it is quiet, and it should not be
  dread: [
    ["hum", 1, { notes: [[26, 0.13], [38, 0.09], [39, 0.05], [45, 0.03]], sway: 0.8 }, 0.3],
    ["wind", 1, { v: 0.16 }, 0.5],
    ["choir", 1, { chords: [CH.cold, CH.cold2], v: 0.07, mouth: "oo", up: 5 }, 1],
    ["beat", 1, { line: "50030000000000000000000000000000", v: 0.22, f: 40, long: 0.8 }, 0.4],
    ["now", 1, { notes: [57, 63], every: 40, odds: 0.5, v: 0.03 }, 1.2],
  ],
  // somebody is looking for you
  hunt: [
    ["hum", 1, { notes: [[26, 0.13], [38, 0.09], [39, 0.05], [45, 0.03]], sway: 0.8 }, 0.3],
    ["engine", 1, { line: "7000400050004000", notes: [38, 38, 39, 36], v: 0.13 }, 0.2],
    ["beat", 1, { line: "80000000005000000000000000000000", v: 0.26, f: 42 }, 0.4],
    ["tick", 1, { line: "00500020005000200050003000500403", v: 0.022, notes: [74, 74, 75, 72] }, 0.7],
    ["tune", 1, { notes: [[0, 51, 24], [64, 50, 28]], bars: 8, v: 0.045 }, 0.9],
  ],
  fight: [
    ["engine", 1, { line: "8040604080406050", notes: [38, 38, 41, 36], v: 0.16, open: 560 }, 0.15],
    ["beat", 1, { line: "90000050060000009000050006004050", v: 0.36, f: 46 }, 0.3],
    ["tick", 1, { line: "0050005300500050", v: 0.03, notes: [74, 77] }, 0.4],
    ["horns", 1, { notes: [[0, 38, 14], [32, 41, 12], [64, 38, 14], [96, 36, 10], [112, 33, 14]], v: 0.12, open: 620 }, 0.5],
    ["choir", 1, { chords: [CH.Dm, CH.Bb, CH.Dm, CH.C], bars: 2, v: 0.07, mouth: "ah", up: 0.8, down: 1.6 }, 0.8],
  ],
  // one of you leaves this room
  boss: [
    ["engine", 1, { line: "9005009060050040", notes: [38, 39, 38, 34], v: 0.17, open: 520 }, 0.15],
    ["beat", 1, { line: "90000090000070009000009000503070", v: 0.42, f: 41, long: 0.85 }, 0.4],
    ["horns", 1, { notes: [[0, 38, 24], [32, 39, 24], [64, 38, 20], [96, 34, 14], [112, 33, 16]], v: 0.16, open: 820 }, 0.6],
    ["choir", 1, { chords: [CH.Dm, [51, 58, 63, 67], CH.Gm, CH.A4], bars: 2, v: 0.12, mouth: "ah", up: 0.7, down: 1.6 }, 0.9],
    ["now", 1, { notes: [50, 57], every: 32, odds: 1, v: 0.09 }, 0.9],
  ],
  // a table, a lamp, somebody across from you
  warm: [
    ["hum", 0.6, { notes: [[29, 0.09], [41, 0.08], [48, 0.05]], sway: 0.4 }, 0.2],
    ["choir", 1, { chords: [CH.F, CH.C, CH.Dm9, CH.Bb], v: 0.08, mouth: "oo", up: 3 }, 0.6],
    ["tune", 1, { notes: [[0, 65, 4], [6, 69, 4], [12, 72, 4], [22, 69, 4], [32, 67, 4], [40, 64, 4], [46, 67, 4], [64, 65, 4], [70, 69, 4], [76, 74, 4], [86, 72, 4], [96, 70, 4], [104, 69, 4], [110, 65, 4]], bars: 8, v: 0.075, by: "pluck" }, 0.6], // prettier-ignore
  ],
  // it cannot be made right
  grief: [
    ["hum", 0.7, DRONE, 0.2],
    ["choir", 1, { chords: [CH.Dm, CH.Gm, CH.Bb, CH.A4], v: 0.075, mouth: "oo", up: 4 }, 1],
    ["tune", 1, { notes: [[8, 62, 22], [32, 65, 14], [46, 64, 26], [72, 57, 26], [104, 58, 14], [118, 62, 20], [140, 60, 14], [154, 57, 34], [200, 55, 16], [216, 57, 36]], bars: 16, v: 0.085 }, 0.9], // prettier-ignore
  ],
  // out, now
  run: [
    ["engine", 1, { line: "9449449484494495", notes: [38, 38, 34, 36], bars: 1, v: 0.15, open: 620 }, 0.12],
    ["beat", 1, { line: "9007007090070455", v: 0.32, f: 50, long: 0.45 }, 0.25],
    ["tick", 1, { line: "0020202000202020", v: 0.026, notes: [74, 74, 77, 79] }, 0.4],
    ["choir", 1, { chords: [CH.Dm, CH.Dm, CH.Bb, CH.C], bars: 1, v: 0.09, mouth: "ah", up: 0.5, down: 1.1 }, 0.7],
    ["horns", 1, { notes: [[0, 50, 14], [32, 53, 14], [64, 57, 26], [96, 55, 26]], v: 0.07, open: 900 }, 0.6],
  ],
  // the ring is off
  free: [
    ["hum", 1, { notes: [[26, 0.09], [38, 0.08], [45, 0.06], [54, 0.02]] }, 0.3],
    ["choir", 1, { chords: [CH.D, CH.Bm, CH.G, CH.A], bars: 3, v: 0.16, mouth: "ah", up: 1.8 }, 1],
    ["tune", 1, { notes: [[0, 66, 4], [8, 69, 4], [16, 74, 4], [28, 73, 4], [36, 69, 4], [48, 66, 4], [56, 69, 4], [64, 71, 4], [80, 69, 4]], bars: 6, v: 0.05, by: "pluck" }, 0.8], // prettier-ignore
    ["beat", 1, { line: "700000000000000040000000000000000000000000000000", v: 0.2, f: 44, long: 0.9 }, 0.6],
  ],
}; // prettier-ignore
// how loud each is as a whole: what is quiet lies well under a voice, a fight stands up beside its shots
const MOOD_LOUD = { wonder: 0.7, dread: 0.75, hunt: 1, fight: 1.7, boss: 1.15, warm: 0.7, grief: 0.7, run: 1.6, free: 0.85 };
const STRIKES = {
  // you see it: the floor opens and the choir with it
  reveal: (S, to, t) => {
    const into = scoreMouth(S, to, "ah"), k = SCORE_KIT; // prettier-ignore
    k.horn(S, to, t, 1.5, 0.1, 38, 500);
    k.drum(S, to, t + 1.1, 0.42, 36, 1.6);
    [38, 50, 57, 62, 69, 74].forEach((m, i) => k.voice(S, into, t + i * 0.06, 6.4, 0.16, m, 1.3, 4.6));
    k.bell(S, to, t + 1.12, 0.05, 62, 6);
  },
  // something hits
  blow: (S, to, t) => {
    const k = SCORE_KIT;
    k.drum(S, to, t, 0.6, 38, 1.5);
    k.drum(S, to, t + 0.05, 0.25, 71, 0.6);
    k.horn(S, to, t, 1.7, 0.16, 26, 700);
    k.bell(S, to, t, 0.07, 45, 3.5);
  },
  // it is not what you thought: the air is drawn in, and the floor is half a tone lower
  turn: (S, to, t) => {
    const k = SCORE_KIT, e = S.gain(0, to), bp = S.filt("bandpass", 240, 1, e); // prettier-ignore
    scoreNoise(S, bp, t, 1.3, 2);
    e.gain.setValueAtTime(0, t);
    e.gain.linearRampToValueAtTime(0.3, t + 1.12);
    e.gain.linearRampToValueAtTime(0, t + 1.2);
    bp.frequency.setValueAtTime(200, t);
    bp.frequency.exponentialRampToValueAtTime(900, t + 1.15);
    k.drum(S, to, t + 1.2, 0.5, 34, 1.8);
    [37, 49, 56].forEach(m => k.horn(S, to, t + 1.2, 3, 0.09, m, 460));
    k.bell(S, to, t + 1.2, 0.05, 61, 5);
  },
  // somebody has gone: two beats of a heart, and one note that sinks
  death: (S, to, t) => {
    const k = SCORE_KIT, into = scoreMouth(S, to, "oo"); // prettier-ignore
    k.drum(S, to, t, 0.36, 40, 0.9);
    k.drum(S, to, t + 0.42, 0.22, 38, 0.9);
    k.bow(S, to, t + 0.9, 5.2, 0.11, 50);
    [50, 53, 57].forEach((m, i) => k.voice(S, into, t + 0.9 + i * 0.5, 5.5 - i * 0.5, 0.14, m, 1.6, 3.4));
    scoreOsc(S, scoreEnv(S, to, t + 1, 4.6, 0.16, 0.8), t + 1, 4.6, 73, "triangle", 0, 49);
  },
  // it is yours
  win: (S, to, t) => {
    const k = SCORE_KIT, into = scoreMouth(S, to, "ah"); // prettier-ignore
    k.drum(S, to, t, 0.34, 44, 1);
    [[50, 0], [57, 0.32], [62, 0.64], [66, 0.96]].forEach(([m, d]) => (k.horn(S, to, t + d, 2.6 - d, 0.05, m, 900), k.voice(S, into, t + d, 5.4 - d, 0.15, m, 0.5, 3.6)));
    k.bell(S, to, t + 0.96, 0.05, 74, 4);
  },
  // Orsa Toll taps something and listens
  toll: (S, to, t) => SCORE_KIT.fork(S, to, t, 0.13),
}; // prettier-ignore
// (how far the moods step back for a strike, and for how long)
const STRIKE_ROOM = { reveal: [0.55, 2.5], blow: [0.6, 1], turn: [0.25, 2.6], death: [0.12, 5], win: [0.5, 3], toll: [0.45, 3] };

// ---------- playing ----------
const scoreLevel = (p, t) => (t >= p.tb ? p.to : lerp(p.from, p.to, clamp((t - p.ta) / (p.tb - p.ta), 0, 1)));
// a layer to so loud, in so many seconds
function scoreGo(S, p, to, secs, t) {
  p.from = scoreLevel(p, t);
  Object.assign(p, { to, ta: t, tb: t + Math.max(0.05, secs) });
  p.e.gain.cancelScheduledValues(t);
  p.e.gain.setValueAtTime(p.from, t);
  p.e.gain.linearRampToValueAtTime(to, p.tb);
}
// the layers of that mood come up, the others go
function scoreSet(S, name, secs, t = S.C.currentTime + 0.02) {
  const want = new Set();
  for (const [layer, loud, o, room = 0.3] of MOODS[name]) {
    const v = loud * MOOD_LOUD[name], key = layer + JSON.stringify(o); // prettier-ignore
    want.add(key);
    let p = S.parts.get(key);
    if (!p) {
      const e = S.gain(0, S.bed);
      e.connect(S.gain(room, S.room));
      p = { e, from: 0, to: 0, ta: 0, tb: 0, n: Math.max(0, Math.ceil((t - S.t0) / SIXTEENTH)) };
      p.play = LAYERS[layer](S, e, o);
      S.parts.set(key, p);
    }
    // (what beats is there sooner than what breathes: a fight must not creep in)
    scoreGo(S, p, v, layer === "beat" || layer === "engine" || layer === "tick" ? secs * 0.5 : secs, t);
  }
  for (const [key, p] of S.parts) if (!want.has(key) && p.to) scoreGo(S, p, 0, secs, t);
}
// write the notes from now to `until`; put out what has gone silent
function scorePump(S, now, until) {
  for (const [key, p] of S.parts) {
    if (!p.to && now > p.tb + 0.1) {
      if (p.play.stop) p.play.stop(now + 0.05);
      setTimeout(() => p.e.disconnect(), 9000); // (its last notes are ringing in no one's ears)
      S.parts.delete(key);
      continue;
    }
    if (!p.play.at) continue;
    p.n = Math.max(p.n, Math.ceil((now - S.t0) / SIXTEENTH)); // (late, as after a stop: from here on)
    for (let t; (t = S.t0 + p.n * SIXTEENTH) < until; p.n++) p.play.at(p.n, t);
  }
}
// eight times a second: the notes ahead; still behind a menu, softer under a voice
function scoreTick() {
  const g = SOUND.g;
  if (!g || g.C.state !== "running") return;
  const S = (SCORE.on ||= scoreGraph(g)), t = S.C.currentTime, still = !PLAYING && !(typeof OPENING === "object" && OPENING.on); // prettier-ignore (the film before a new game, 36d, has its music)
  if (SCORE.asked) (scoreSet(S, ...SCORE.asked), (SCORE.asked = null));
  if (still !== SCORE.still) ((SCORE.still = still), S.out.gain.cancelScheduledValues(t), S.out.gain.setTargetAtTime(still ? 0 : 1, t, still ? 0.12 : 0.5));
  if (still && t > (SCORE.stillAt ||= t) + 1) return; // (nothing is written while you are away)
  if (!still) SCORE.stillAt = 0;
  const v = (SOUND.live.length ? 0.62 : 1) * (t < SCORE.backAt ? SCORE.back : 1);
  if (v !== SCORE.v) S.bed.gain.setTargetAtTime((SCORE.v = v) * SCORE_LOUD, t, v < 0.6 ? 0.08 : 0.5);
  scorePump(S, t, t + 0.55);
}
const scoreWake = () => (SCORE.timer ||= setInterval(() => callSafe("score", scoreTick), 125));
function scoreMood(name, secs = 3) {
  if (!MOODS[name]) return console.warn(`score: there is no mood "${name}"`);
  if (SCORE.mood === name) return;
  SCORE.mood = name;
  SCORE.asked = [name, secs];
  scoreWake();
}
function scoreStrike(name) {
  if (!STRIKES[name]) return console.warn(`score: there is no strike "${name}"`);
  const g = SOUND.g;
  scoreWake();
  if (!g || g.C.state !== "running") return;
  const S = (SCORE.on ||= scoreGraph(g)), t = g.C.currentTime + 0.02, e = S.gain(1, S.hit); // prettier-ignore
  e.connect(S.gain(0.6, S.room));
  STRIKES[name](S, e, t);
  [SCORE.back, SCORE.backAt] = [STRIKE_ROOM[name][0], t + STRIKE_ROOM[name][1]];
  setTimeout(() => e.disconnect(), 14000);
}
// from the top, from a save, into one part alone: no music left over from before
addEventListener("DOMContentLoaded", () => {
  const fresh = playFresh, load = saveLoad, part = playPart; // prettier-ignore
  playFresh = (...a) => (scoreMood("none", 1), fresh(...a));
  saveLoad = (...a) => (scoreMood("none", 1), load(...a));
  playPart = (...a) => (scoreMood("none", 1), part(...a));
});
// for the tools: a mood (or "from>to"), or a strike, played offline for so many seconds at full volume: what the ears get, as { left, right, rate }
async function scoreRender(name, secs = 20) {
  const C = new OfflineAudioContext(2, 44100 * secs, 44100), keep = SOUND.vol; // prettier-ignore
  SOUND.vol = 1;
  const S = scoreGraph(soundGraph(C));
  SOUND.vol = keep;
  S.t0 = 0.05;
  if (STRIKES[name]) {
    const e = S.gain(1, S.hit);
    e.connect(S.gain(0.6, S.room));
    STRIKES[name](S, e, 0.05);
  } else {
    const [a, b] = name.split(">");
    scoreSet(S, a, 0.5, 0);
    scorePump(S, 0, b ? secs / 2 + 3 : secs);
    if (b) (scoreSet(S, b, 3, secs / 2), scorePump(S, secs / 2, secs));
  }
  const r = await C.startRendering();
  return { left: r.getChannelData(0), right: r.getChannelData(1), rate: 44100 };
}

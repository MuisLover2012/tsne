// ===== voices, another way: notes (chosen with voiceWay("notes"); the shape of a way: VOICE_WAYS in 07-sound) =====
// People speak in small, soft played notes, one for each syllable heard. Everybody has an instrument, and all share one scale (A C D E G),
// so two who talk sound good together. The rhythm is the line's own; the tune is that of speech, moved onto the nearest note.
// parts: [times the note's pitch, how strong, how long it rings (s)]; reg: times the voice's pitch; rise: softest start (s); ring: how far
// a note rings on past its syllable (s); hold: a blown note stays; bend: how far a note can slide (half steps); sag: a slack string starts
// a bit high (part); knock: the felt or wood that touches it; air: breath in the note; dark: where the top goes (Hz); vol: evens them out
const NOTE_KINDS = {
  // a slack low string with a felt mute
  string: { parts: [[1, 1, 0.36], [2.003, 0.62, 0.24], [3.01, 0.36, 0.15], [4.02, 0.12, 0.1], [5.04, 0.1, 0.07], [6.07, 0.06, 0.05]], reg: 1.2, rise: 0.006, ring: 0.13, bend: 0.7, sag: 0.018, knock: 0.16, air: 0, dark: 1100, vol: 1.13 }, // prettier-ignore
  // a warm wooden bar
  bar: { parts: [[1, 1, 0.3], [3.94, 0.2, 0.06], [2, 0.05, 0.12], [9.2, 0.02, 0.018]], reg: 1.4, rise: 0.005, ring: 0.2, bend: 0.12, sag: 0, knock: 0.2, air: 0, dark: 1700, vol: 1.05 }, // prettier-ignore
  // a low stopped pipe, blown softly
  pipe: { parts: [[1, 1, 2.5], [2, 0.12, 1.2], [3, 0.26, 1], [5, 0.05, 0.5]], reg: 1.5, rise: 0.014, ring: 0.045, hold: true, bend: 0.9, sag: -0.012, knock: 0, air: 0.12, dark: 900, vol: 1.05 }, // prettier-ignore
  // a small thumb piano
  thumb: { parts: [[1, 1, 0.34], [2.0, 0.16, 0.16], [5.4, 0.045, 0.035], [3.01, 0.05, 0.07]], reg: 2.5, rise: 0.005, ring: 0.24, bend: 0.12, sag: 0, knock: 0.1, air: 0, dark: 2000, vol: 1.05 }, // prettier-ignore
  // plain felted keys, in between all of them
  keys: { parts: [[1, 1, 0.42], [2.001, 0.34, 0.24], [3.003, 0.13, 0.13], [4.01, 0.05, 0.08]], reg: 1.7, rise: 0.009, ring: 0.17, bend: 0.2, sag: 0, knock: 0.09, air: 0, dark: 1400, vol: 1.05 }, // prettier-ignore
};
const NOTE_SCALE = [0, 3, 5, 7, 10]; // half steps above A
const NOTE_SAD = /\b(sorry|dead|died|gone|lost|alone|miss(ed)?|buried|grave|cry|hurts?|goodbye|never came|too late)\b|…|\.\.\./i;
const NOTE_ANGRY = /\b(damn|hell|bastards?|shut up|get out|thief|liar|kill|don't you)\b/i;
const NOTE_BOXES = new Map(); // each person's instrument, one played note, kept
// the pitch (Hz) of a step on the scale, counted from the A at 55
const noteHz = i => 55 * 2 ** (Math.floor(i / 5) + NOTE_SCALE[((i % 5) + 5) % 5] / 12);
// who plays what: a worn throat a string, a low one a pipe, a weary one low wood, a light one a thumb piano, a woman wood, others keys
function noteKind(V) {
  if (V.gravel >= 0.3) return "string";
  if (V.gravel >= 0.18 || V.lp < 1200) return "pipe";
  if (V.breath > 0.37 && V.gravel > 0.12) return "bar";
  if (V.gravel >= 0.05) return "keys";
  return V.f < 171 || V.f > 215 ? "thumb" : "bar";
}
// the note someone comes to rest on: the A, D or E nearest to their voice
function noteHome(V, kind) {
  const want = Math.min(V.f * kind.reg, 440); // (nobody plays so high that it whistles)
  let best = 0;
  for (let i = 0; i < 25; i++)
    if ([0, 2, 3].includes(i % 5) && Math.abs(Math.log(noteHz(i) / want)) < Math.abs(Math.log(noteHz(best) / want))) best = i;
  return best;
}
// a person's instrument: one note worked out by hand, 24000 points a second, equally loud for everyone
function noteBox(C, V, name) {
  const key = name + V.seed + ":" + Math.round(V.f);
  if (NOTE_BOXES.has(key)) return NOTE_BOXES.get(key);
  if (NOTE_BOXES.size > 60) NOTE_BOXES.delete(NOTE_BOXES.keys().next().value);
  const K = NOTE_KINDS[name],
    rate = 24000,
    N = Math.round(rate * 0.95),
    hz = noteHz(noteHome(V, K) + 1),
    buf = C.createBuffer(1, N, rate),
    d = buf.getChannelData(0);
  // each part is a sine that dies away by itself (every point follows from the two before it)
  K.parts.forEach(([times, strong, ring], j) => {
    const w = (2 * Math.PI * hz * times * (j ? 1 + (hash(V.seed + j) - 0.5) * 0.004 : 1)) / rate,
      r = Math.exp(-1 / (ring * (0.85 + hash(V.seed + 20 + j) * 0.3) * rate)),
      c = 2 * r * Math.cos(w),
      a = strong * (j ? 0.7 + hash(V.seed + 40 + j) * 0.6 : 1);
    let y2 = -(a / r) * Math.sin(w),
      y1 = 0;
    for (let i = 0, n = Math.min(N, ring * rate * 8); i < n; i++) {
      d[i] += y1;
      const y = c * y1 - r * r * y2;
      y2 = y1;
      y1 = y;
    }
  });
  // the touch of felt or wood, and breath: dull noise
  let n1 = 0,
    n2 = 0,
    sum = 0;
  const heard = Math.round(rate * 0.22),
    up = K.rise * rate;
  for (let i = 0, n = K.air ? N : 2000; i < n; i++) {
    n1 += (Math.random() * 2 - 1 - n1) * 0.13;
    n2 += (n1 - n2) * 0.13;
    d[i] += n2 * 4 * (K.knock * Math.exp(-i / (0.012 * rate)) + K.air);
  }
  // up smoothly, and all the way down at the end
  for (let i = 0; i < up; i++) d[i] *= (i / up) ** 2;
  for (let i = 1; i <= 1200; i++) d[N - i] *= (i - 1) / 1200;
  for (let i = 0; i < heard; i++) sum += d[i] * d[i];
  const even = 0.1 / Math.sqrt(sum / heard);
  for (let i = 0; i < N; i++) d[i] *= even;
  NOTE_BOXES.set(key, { buf, hz });
  return NOTE_BOXES.get(key);
}
// a line planned as notes: { t, i: step on the scale, a: weight, dur, slide: half steps, firm: 0 to 1 }
function notePlan(text, V) {
  const name = noteKind(V),
    K = NOTE_KINDS[name],
    home = noteHome(V, K),
    M = mumblePlan(text, V),
    hows = text.split(/([.?!,;:…]+)/),
    sad = NOTE_SAD.test(text) ? 1 : 0,
    angry = !sad && NOTE_ANGRY.test(text) ? 1 : 0,
    slow = 1.08 + sad * 0.14 - angry * 0.05,
    ends = [],
    notes = [];
  for (let i = 0; i < hows.length; i += 2) if (/[A-Za-z0-9']/.test(hows[i])) ends.push(hows[i + 1] || ".");
  let ph = 0,
    prev = null,
    before = null;
  M.syl.forEach((s, k) => {
    const bent = s.f1 / s.f0,
      last = Math.abs(bent - 0.96) > 0.02,
      end = ends[ph] || ".",
      how = end.includes("?") ? "?" : end.includes("!") ? "!" : /[,;:]/.test(end) ? "," : ".",
      r = q => hash(V.seed + k * 13 + q) - 0.5,
      firm = how === "!" ? 1 : angry * 0.7,
      first = prev === null;
    // speech's own tune, about one step for two half steps; never far from the note before
    let i = Math.round(home + 1.4 - sad * 0.5 + Math.log2(s.f0) * 7.5 * (1 - sad * 0.35) + r(1) * 0.9);
    if (!first) i = clamp(i, prev - 2, prev + 2);
    // never the same note three times running
    if (!last && i === prev && i === before) i += i > home ? -1 : 1;
    // a question ends high, a comma hangs above the resting note, all else comes home (or nearly, if there is more to say)
    if (last && how === "?") i = Math.max(home + 2, (prev ?? home) + 1);
    else if (last && how === ",") i = home + (r(2) > 0 ? 2 : 1);
    else if (last) i = home + (ph < ends.length - 1 && r(6) > 0 ? 1 : 0);
    const n = {
      t: s.t * slow + (first ? 0 : r(3) * 0.026),
      i,
      a: s.a * (1 + r(4) * 0.16) * (1 - sad * 0.2) * (1 + firm * 0.3),
      dur: s.dur * slow * (how === "!" && last ? 0.75 : 1),
      slide: !last ? r(5) * 0.3 : how === "?" ? 1 : how === "," ? 0.15 : -0.6 - sad * 0.4,
      firm,
      soft: s.on[0] > 0.4, // m, n, l, r, w: a rounder start
      sad,
    };
    notes.push(n);
    // a question ends in two: a note, and a lighter one above it
    if (last && how === "?") {
      n.dur *= 0.6;
      n.slide = 0;
      notes.push({ ...n, t: n.t + Math.max(0.13, n.dur), i: i + 1, a: n.a * 0.85, dur: n.dur * 1.3, slide: 0.5, soft: true });
    }
    before = prev;
    prev = last ? null : i;
    if (last) ph++;
  });
  return { name, notes, len: M.len * slow + 0.05 };
}
VOICE_WAYS.notes = {
  plan: (text, V) => notePlan(text, V),
  // every note: the person's one note at its pitch, through a filter (a light touch is darker) and a loudness that lets go into the next
  play({ C, V, P, t0, out }) {
    const K = NOTE_KINDS[P.name],
      stop = [];
    let end = t0 + P.len;
    if (!P.notes.length) return { stop, end };
    const box = noteBox(C, V, P.name);
    P.notes.forEach((n, k) => {
      const src = C.createBufferSource(),
        lp = C.createBiquadFilter(),
        amp = C.createGain(),
        t = Math.max(t0, t0 + n.t),
        rate = (noteHz(n.i) / box.hz) * (1 + (Math.random() - 0.5) * 0.005),
        next = P.notes[k + 1],
        rest = !next || next.t - n.t - n.dur > 0.09,
        up = K.rise + (n.soft ? 0.009 : 0.002),
        fade = (K.ring * (rest ? 1.5 : 1) * (1 + n.sad * 0.4) * (1 - n.firm * 0.25)) / 2,
        off = t + Math.max(n.dur * (K.hold ? 0.82 : 0.9), up + 0.05),
        done = off + fade * 7;
      src.buffer = box.buf;
      src.playbackRate.setValueAtTime(rate * (1 + K.sag), t);
      src.playbackRate.exponentialRampToValueAtTime(rate, t + 0.05);
      src.playbackRate.exponentialRampToValueAtTime(rate * 2 ** ((n.slide * K.bend) / 12), t + 0.05 + n.dur);
      lp.type = "lowpass";
      lp.Q.value = 0.4;
      lp.frequency.value = K.dark * (0.55 + 0.5 * n.a + 0.3 * n.firm) * (1 - 0.25 * n.sad);
      amp.gain.setValueAtTime(0, t);
      amp.gain.linearRampToValueAtTime(n.a * K.vol, t + up);
      amp.gain.setTargetAtTime(0, off, fade);
      src.connect(lp);
      lp.connect(amp);
      amp.connect(out);
      src.start(t);
      src.stop(done);
      stop.push(src);
      end = Math.max(end, done);
    });
    return { stop, end };
  },
};

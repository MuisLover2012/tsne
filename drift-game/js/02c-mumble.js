// ===== mumble speech: people "talk" in made-up voiced babble built from the line itself; nothing is recorded =====
// A voice is a buzz (the vocal folds) sent through a tube (throat and mouth) that lifts three bands of pitch: that is the
// vowel. The text decides the rest: one sound per group of vowels (about ten a second), the vowel from its letters, the
// rhythm from a typewriter timer (a comma waits, a full stop waits longer), and the tune from the punctuation: the pitch
// drifts down through a phrase and starts again at each comma, a question goes up at the end, "!" starts high, "..."
// trails off and a word in CAPITALS is shouted. The same line from the same person always sounds the same.
// What makes it Drift's own: nobody here speaks a real language. Each part of the station has its own tongue (ACCENTS):
// the corp guards' clipped, flat drill-speak, the market's sing-song drawl, the dockhands' low, creaking grumble, all with
// a few vowels no Earth language quite has (ue, oe, ae). Voices crack into a throat creak at the end of a phrase, and
// anyone in a helmet comes through a gritty suit speaker that keys on with a click and drops off with a hiss.
// Used live (02b-acoustics: liveVoice, so it's placed and rings in the room), in the talk box (13k) and in cutscenes (18o).

// the three vowel bands (formants, Hz) of an adult man for each vowel sound (Peterson and Barney's measurements)
const VOWELS = {
  ah: [730, 1090, 2440],
  eh: [530, 1840, 2480],
  ee: [300, 2250, 2990],
  oh: [570, 850, 2410],
  oo: [320, 900, 2240],
  uh: [640, 1190, 2390],
  // the station's own vowels: a rounded "ee" (ue), a rounded "eh" (oe) and a flat, open "a" (ae)
  ue: [300, 1700, 2150],
  oe: [460, 1450, 2300],
  ae: [680, 1700, 2400],
};
// the station's tongues: how a part of the station turns English vowels into its own (map), and the tune it speaks in.
// fall: how far pitch sinks through a phrase; lift: where a phrase starts; lilt: a sing-song up and down each syllable;
// ask: how a question ends (up, or for the corp a lift then a drop); clip: how long each sound holds; fry: the throat
// creak at a phrase's end; rate: speed
const ACCENTS = {
  corp: { map: { ee: "ue", uh: "oe" }, fall: 0.06, lift: 1.0, lilt: 0, ask: -0.1, clip: 0.72, fry: 0.15, rate: 1.08 },
  market: { map: { ah: "ae", oh: "oe" }, fall: 0.14, lift: 1.05, lilt: 0.07, ask: 0.3, clip: 1.15, fry: 0.25, rate: 0.95 },
  hull: { map: { ah: "uh", eh: "oe", ee: "eh" }, fall: 0.18, lift: 1.02, lilt: 0, ask: 0.15, clip: 0.95, fry: 0.6, rate: 0.92 },
  plain: { map: {}, fall: 0.15, lift: 1.07, lilt: 0, ask: 0.25, clip: 1, fry: 0.2, rate: 1 },
};
// which vowel a group of vowel letters makes: the first pattern that fits its start
const VOWEL_OF = [
  [/^(oo|ou|ew|ue|ui)/, "oo"],
  [/^(ai|ay|ei|ey)/, "eh"],
  [/^(ee|ea|ie|i|y)/, "ee"],
  [/^o/, "oh"],
  [/^a/, "ah"],
  [/^e/, "eh"],
  [/^u/, "uh"],
];
// the typewriter: seconds each character waits before the next shows (a comma about three letters, a stop two commas)
const TYPE = { letter: 1 / 30, pause: 3 / 30, stop: 6 / 30 };
// what every voice starts from. f: pitch (Hz), tract: the tube's size (1 a man, ~1.17 a woman, ~1.3 a child; shorter
// lifts all three bands), breath: air in the buzz, jit: how unsteady each buzz is, wob: an old voice's slow wobble,
// vary: how much each syllable's pitch strays, mouth: 1 open, lower mutters, rate: speed, lp: how muffled,
// helm: heard through a helmet's speaker, amp: loudness, accent: which tongue (ACCENTS)
const VOICE_BASE = {
  f: 120,
  tract: 1,
  breath: 0.14,
  jit: 0.012,
  wob: 0,
  vary: 0.05,
  mouth: 1,
  rate: 1,
  lp: 4200,
  helm: 0,
  amp: 1,
  accent: "plain",
};
// the named voices (cutscene cast lines use these names too: "voice deep")
const VOICES = {
  mid: {},
  low: { f: 100, tract: 0.95, breath: 0.16 },
  deep: { f: 82, tract: 0.9, breath: 0.2, rate: 0.92, fry: 0.3 }, // a heavy
  high: { f: 205, tract: 1.17, breath: 0.2 },
  woman: { f: 200, tract: 1.17, breath: 0.22 },
  child: { f: 285, tract: 1.32, breath: 0.18, rate: 1.08 },
  old: { f: 132, breath: 0.26, wob: 0.045, rate: 0.85, jit: 0.02 },
  oldwoman: { f: 190, tract: 1.14, breath: 0.28, wob: 0.045, rate: 0.85, jit: 0.02 },
  muffled: { f: 128, mouth: 0.4, lp: 1500, breath: 0.2 }, // behind a face wrap, or muttering with the mouth near shut
  radio: { f: 118, helm: 1, accent: "corp" }, // a guard's helmet
};
// who sounds like what in a cutscene, unless the cast line says "voice NAME"
const VOICE_OF = { you: "mid", pell: "high", quay: "muffled", dace: "radio", guard: "radio", heavy: "deep", look: "mid" };
// how a temper shows in the voice: pitch, speed, how much it strays, loudness and extra breath (13o tempers, 13j hotheads)
const TEMPER_VOICE = {
  reckless: { f: 1.05, rate: 1.12, vary: 1.4, amp: 1.2 },
  hothead: { f: 1.04, rate: 1.1, vary: 1.4, amp: 1.2 },
  timid: { f: 1.1, rate: 1.15, vary: 1.2, amp: 0.85, breath: 0.08 },
  tactical: { rate: 0.95, vary: 0.7 },
};
// a repeatable random number from a seed (the same line always babbles the same way)
const rnd01 = n => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// a number from a piece of text, for seeding
const textSeed = s => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7);

// someone's own voice: their named voice (or { of: name, ...changes }), shifted a little by who they are (so two troopers
// don't sound alike), by their temper, and by drill (a drilled one speaks flat and clipped); helm: heard through a helmet.
// Kept on them once worked out
function voiceFor(e, fallback = "mid", helm = false) {
  const v = e.voice,
    key = (typeof v === "string" ? v : (v && v.of) || fallback) + (helm ? "+h" : "");
  if (e.vc && e.vcK === key) return e.vc;
  const V = { ...VOICE_BASE, ...VOICES[key.replace("+h", "")], ...(v && typeof v === "object" ? v : null) },
    h = textSeed(e.id || e.name || "?"),
    T = TEMPER_VOICE[e.temper];
  V.f *= 1 + (rnd01(h) - 0.5) * 0.16;
  V.tract *= 1 + (rnd01(h + 1) - 0.5) * 0.07;
  if (T) for (const k in T) V[k] = k === "breath" ? V[k] + T[k] : V[k] * T[k];
  if (e.rank !== undefined) V.vary *= 1.3 - 0.6 * e.rank;
  if (helm) V.helm = 1;
  // a tongue from where they're from, unless their voice names one: helmets are corp, market folk sing, hotheads grumble
  if (!(v && v.accent) && !VOICES[key.replace("+h", "")]?.accent)
    V.accent = helm ? "corp" : e.temper === "hothead" ? "hull" : e.role ? "market" : V.accent;
  V.seed = h;
  e.vcK = key;
  return (e.vc = V);
}

// when each character of a line shows on the typewriter (seconds from the start), at a voice's speed
function typeTimes(text, rate = 1) {
  const out = [];
  let t = 0;
  for (const ch of text) {
    out.push(t);
    t += (/[.?!…]/.test(ch) ? TYPE.stop : /[,;:—]/.test(ch) ? TYPE.pause : TYPE.letter) / rate;
  }
  out.push(t);
  return out;
}
// the vowel group starts in one word (i is where the word starts in the line): a final "e" after a consonant is silent
// when the word has another vowel ("make"), and a word with no vowel at all ("Hm") is a closed-mouth hum
function wordVowels(w, i) {
  const out = [],
    re = /[aeiouy]+/gi;
  let m;
  while ((m = re.exec(w))) out.push({ i: i + m.index, v: VOWEL_OF.find(([r]) => r.test(m[0].toLowerCase()))[1] });
  const l = out[out.length - 1];
  if (out.length > 1 && /[^aeiouy]e$/i.test(w) && l.i === i + w.length - 1) out.pop();
  if (!out.length) out.push({ i, v: "uh", hum: true });
  return out;
}
// a line, planned: each syllable's time, vowel, pitch (start and end, times the voice's pitch), loudness and length;
// plus when each character shows (for the typewriter) and how long the whole line runs
function mumblePlan(text, V) {
  const A = ACCENTS[V.accent] || ACCENTS.plain,
    times = typeTimes(text, V.rate * A.rate),
    syl = [],
    words = [...text.matchAll(/[A-Za-z']+/g)];
  let phrase = [];
  const endPhrase = how => {
    phrase.forEach((s, k) => {
      const n = phrase.length,
        p = n > 1 ? k / (n - 1) : 0,
        last = k === n - 1,
        lastWord = s.w === phrase[n - 1].w;
      // the drift down through a phrase (as far as the tongue lets it), its sing-song, and a little stray per syllable
      let f = (A.lift - A.fall * p) * (1 + (k % 2 ? -A.lilt : A.lilt)) * (1 + (rnd01(V.seed + s.i * 7) - 0.5) * 2 * V.vary),
        a = 1;
      if (how === "!") ((f *= 1.2 - 0.08 * p), (a = 1.2));
      if (how === "…") ((a = 1 - 0.65 * p), (f *= 1 - 0.06 * p));
      s.v = A.map[s.v] || s.v;
      s.f0 = f;
      // a question's last word goes up (the corp lifts it, then drops it flat); a statement settles at its end
      s.f1 = f * (how === "?" && lastWord ? 1 + A.ask * (0.5 + p) : last ? 0.9 : 0.97);
      if (how === "?" && lastWord) s.f0 *= 1 + Math.abs(A.ask) * 0.3;
      // nobody hits every syllable just as hard or just on time: a little unevenness in each
      s.a = a * (s.shout ? 1.5 : 1) * (s.hum ? 0.6 : 1) * (0.85 + rnd01(V.seed + s.i * 5) * 0.3);
      s.t += (rnd01(V.seed + s.i * 11) - 0.5) * 0.022;
      if (s.shout) ((s.f0 *= 1.25), (s.f1 *= 1.25));
      // the throat creaks as the breath runs out at a phrase's end (not in a shout or a question)
      s.fry = last && how !== "!" && how !== "?" ? Math.min(0.9, A.fry + (V.fry || 0) + (how === "…" ? 0.3 : 0)) : 0;
      syl.push(s);
    });
    phrase = [];
  };
  words.forEach((m, wi) => {
    const w = m[0],
      shout = w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w);
    wordVowels(w, m.index).forEach((g, gi) =>
      // a word that starts on a breathy letter (s, h, f) gets a soft rush of air before its vowel
      phrase.push({ ...g, t: times[g.i], w: wi, shout, air: !gi && /^[shfSHF]/.test(w) ? times[m.index] : null }),
    );
    // the punctuation before the next word ends a phrase
    const gap = text.slice(m.index + w.length, words[wi + 1] ? words[wi + 1].index : text.length);
    if (/\.\.\.|…/.test(gap)) endPhrase("…");
    else if (/\?/.test(gap)) endPhrase("?");
    else if (/!/.test(gap)) endPhrase("!");
    else if (/[.,;:—]/.test(gap)) endPhrase(".");
  });
  endPhrase(".");
  // each sound runs a little past the next one's start, so they blur into one stream; before a pause it rounds off.
  // The corp clip theirs short, the market draws them out
  syl.forEach((s, k) => {
    const gap = syl[k + 1] ? syl[k + 1].t - s.t : 0.2;
    s.dur = Math.min(gap * 1.3, 0.2 / V.rate) * A.clip * (s.fry ? 1.5 : 1);
  });
  return { syl, times, len: times[times.length - 1] };
}

// the buzz of the vocal folds: a pulse whose overtones fall away smoothly (one wave per audio context)
const GLOTTAL = new WeakMap();
function glottalWave(C) {
  if (!GLOTTAL.has(C)) {
    const n = 48,
      re = new Float32Array(n),
      im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = 1 / k ** 1.35;
    GLOTTAL.set(C, C.createPeriodicWave(re, im));
  }
  return GLOTTAL.get(C);
}
// soft noise for the breath in a voice, made once per sample rate
const BREATH = {};
function breathNoise(C) {
  const sr = C.sampleRate;
  if (!BREATH[sr]) {
    const b = new AudioBuffer({ length: sr, sampleRate: sr }),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    BREATH[sr] = b;
  }
  return BREATH[sr];
}
// the three bands for one syllable's vowel in this voice: a shorter tube lifts them all together, a near-shut mouth
// pulls them in towards a plain "uh", a shout opens the mouth (the first band goes up)
function formantsOf(s, V) {
  return VOWELS[s.v].map((F, j) => {
    const mid = [500, 1500, 2500][j],
      m = s.hum ? 0.3 : V.mouth;
    return (mid + (F - mid) * m) * V.tract * (s.shout && j === 0 ? 1.15 : 1);
  });
}
// play a line in voice V on audio context C from time `at`, into `out`. o: { scale: stretch the timing, from: skip
// syllables before this context time, amp }. Returns { plan, end, stop() } (stop: cut it short, as when a line is skipped)
function mumble(C, text, V, at, out, o = {}) {
  const P0 = mumblePlan(text, V),
    sc = o.scale || 1,
    end = at + P0.len * sc + 0.3,
    src = C.createOscillator(),
    br = C.createBufferSource(),
    brG = C.createGain(),
    env = C.createGain(),
    lp = C.createBiquadFilter(),
    master = C.createGain(),
    bands = [0, 1, 2].map(() => C.createBiquadFilter()),
    bandG = [1, 0.5, 0.28].map(g => {
      const n = C.createGain();
      n.gain.value = g * 2.2;
      return n;
    });
  src.setPeriodicWave(glottalWave(C));
  src.frequency.value = V.f;
  br.buffer = breathNoise(C);
  br.loop = true;
  brG.gain.value = V.breath * 0.9;
  env.gain.value = 0;
  lp.type = "lowpass";
  lp.frequency.value = V.lp;
  master.gain.value = 0.45 * V.amp * (o.amp ?? 1);
  // buzz and breath go through the three bands together, then the voice's loudness envelope, then its muffling
  bands.forEach((b, j) => {
    b.type = "bandpass";
    b.frequency.value = VOWELS.uh[j] * V.tract;
    b.Q.value = VOWELS.uh[j] / [90, 110, 160][j];
    src.connect(b);
    brG.connect(b);
    b.connect(bandG[j]);
    bandG[j].connect(env);
  });
  br.connect(brG);
  // the throat's creak: at a phrase's end the voice breaks into slow uneven pulses (a gain shaken by a low square wave)
  const cr = C.createGain(),
    fry = C.createOscillator(),
    fryD = C.createGain();
  fry.type = "square";
  fry.frequency.value = 34 + rnd01(V.seed + 2) * 10;
  fryD.gain.value = 0;
  fry.connect(fryD);
  fryD.connect(cr.gain);
  env.connect(cr);
  cr.connect(lp);
  // a soft rush of air before a breathy word, and (in a helmet) the speaker's static
  const air = C.createBufferSource(),
    airF = C.createBiquadFilter(),
    airG = C.createGain();
  air.buffer = breathNoise(C);
  air.loop = true;
  airF.type = "bandpass";
  airF.frequency.value = V.helm ? 2200 : 3800;
  airF.Q.value = 0.7;
  airG.gain.value = 0;
  air.connect(airF);
  airF.connect(airG);
  airG.connect(lp);
  let tail = lp;
  if (V.helm) {
    // a helmet speaker: no low end, no top, a boxy middle
    const hp = C.createBiquadFilter(),
      box = C.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 380;
    box.type = "peaking";
    box.frequency.value = 1400;
    box.Q.value = 1.2;
    box.gain.value = 6;
    lp.frequency.value = Math.min(V.lp, 3200);
    lp.connect(hp);
    hp.connect(box);
    // a cheap suit speaker driven a little hard: the grit that makes a trooper sound like a trooper
    const grit = C.createWaveShaper(),
      curve = new Float32Array(256);
    for (let i = 0; i < 256; i++) curve[i] = Math.tanh(((i / 255) * 2 - 1) * 3) / Math.tanh(3);
    grit.curve = curve;
    box.connect(grit);
    tail = grit;
    // it keys on with a click of static, and drops off with a short hiss after the last word
    const last = P0.syl[P0.syl.length - 1],
      off = at + (last ? last.t + last.dur : 0) * sc + 0.04;
    airG.gain.setValueAtTime(0.7, at - 0.05);
    airG.gain.setTargetAtTime(0, at - 0.04, 0.008);
    airG.gain.setValueAtTime(0.35, off);
    airG.gain.setTargetAtTime(0, off + 0.04, 0.05);
  }
  tail.connect(master);
  master.connect(out);
  // the folds never buzz the same twice: small random wanders in pitch; an old voice also wobbles about twice a second
  const cents = 1200 * Math.log2(1 + V.jit);
  for (let t = at, i = 0; t < end; t += 0.03, i++)
    src.detune.linearRampToValueAtTime((rnd01(V.seed + i * 3.1) - 0.5) * 2 * cents, t);
  if (V.wob) {
    const lfo = C.createOscillator(),
      dep = C.createGain();
    lfo.frequency.value = 2 + rnd01(V.seed) * 0.6;
    dep.gain.value = 1200 * Math.log2(1 + V.wob);
    lfo.connect(dep);
    dep.connect(src.detune);
    lfo.start(at);
    lfo.stop(end);
  }
  for (const s of P0.syl) {
    const st = at + s.t * sc,
      d = s.dur * sc;
    if (o.from !== undefined && st < o.from) continue;
    // the vowel: the tube glides into its new shape
    formantsOf(s, V).forEach((F, j) => bands[j].frequency.setTargetAtTime(F, st - 0.01, 0.018));
    // the tune: into this syllable's pitch, sliding to where it ends
    src.frequency.setTargetAtTime(V.f * s.f0, st - 0.005, 0.012);
    src.frequency.setTargetAtTime(V.f * s.f1, st + d * 0.35, d * 0.35);
    // a voice swells, holds a moment, and lets go (not a drum's hit and fade)
    env.gain.setTargetAtTime(s.a, st, d * 0.16);
    env.gain.setTargetAtTime(0, st + d * 0.6, d * 0.14);
    // the creak comes in as the phrase runs out of breath, the pitch sagging with it
    fryD.gain.setTargetAtTime(s.fry, st + d * 0.2, 0.03);
    if (s.fry) src.frequency.setTargetAtTime(V.f * s.f1 * 0.85, st + d * 0.4, d * 0.3);
    // breath before a breathy word
    if (s.air !== null && !V.helm) {
      const a0 = at + s.air * sc;
      airG.gain.setTargetAtTime(0.18 * s.a, a0, 0.02);
      airG.gain.setTargetAtTime(0, st, 0.015);
    }
  }
  const t0 = at - 0.06;
  for (const n of [src, br, fry, air]) (n.start(t0, n === br ? rnd01(V.seed + 5) * 0.5 : 0), n.stop(end));
  return {
    plan: P0,
    end,
    // cut the voice off now (the line was skipped)
    stop() {
      this.end = 0;
      try {
        const n = C.currentTime;
        master.gain.cancelScheduledValues(n);
        master.gain.setTargetAtTime(0, n, 0.02);
        for (const x of [src, br, fry, air]) x.stop(n + 0.15);
      } catch (e) {}
    },
  };
}

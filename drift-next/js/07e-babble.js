// ===== voices, another way: a lively murmur. Every syllable is said with its own vowel and a soft beginning (ba, no, wee), without being words =====
// Three flavours of one voice: voiceWay("warm" | "bouncy" | "singsong"). The shape of a way: VOICE_WAYS in 07-sound
// the mouth's three rings (Hz) for each vowel, well apart, so you can tell them by ear
const BAB_VOWELS = {
  ah: [740, 1180, 2500],
  eh: [540, 1750, 2500],
  ee: [310, 2150, 2750],
  ih: [410, 1900, 2550],
  oh: [470, 830, 2400],
  oo: [330, 760, 2250],
  uh: [600, 1220, 2450],
};
// words whose letters lie about their sound: a vowel per syllable ("ah-ee" glides from one to the other)
const BAB_WORDS = {
  i: "ah-ee", "i'm": "ah-ee", my: "ah-ee", mine: "ah-ee", why: "ah-ee", by: "ah-ee", like: "ah-ee", line: "ah-ee", time: "ah-ee", fine: "ah-ee", kind: "ah-ee", right: "ah-ee",
  you: "oo", "you're": "oh", your: "oh", to: "oo", do: "oo", too: "oo", two: "oo", who: "oo", the: "uh", a: "uh", of: "uh", was: "uh", what: "uh", one: "uh", some: "uh", much: "uh",
  have: "ah", there: "eh", "there's": "eh", "where's": "eh", where: "eh", they: "eh-ee", late: "eh-ee", today: "uh eh-ee", days: "eh-ee", pay: "eh-ee", pays: "eh-ee", say: "eh-ee",
  he: "ee", "he's": "ee", she: "ee", me: "ee", we: "ee", be: "ee", hear: "ee-uh", here: "ee-uh", people: "ee uh", know: "oh-oo", no: "oh-oo", go: "oh-oo", "don't": "oh-oo",
  now: "ah-oo", how: "ah-oo", out: "ah-oo", again: "uh eh", everyone: "eh ee uh", already: "oh eh ee", all: "oh", water: "oh uh", job: "oh", well: "eh", nine: "ah-ee", cells: "eh",
}; // prettier-ignore
// other words: the vowel of a group of letters
const BAB_LETTERS = [
  [/^(oo|ew|ue|ui)/, "oo"], [/^(ou|ow)/, "ah-oo"], [/^(oa|oe)/, "oh-oo"], [/^(oi|oy)/, "oh-ee"], [/^(ai|ay|ei|ey)/, "eh-ee"], [/^(ee|ea|ie)/, "ee"],
  [/^i/, "ih"], [/^y/, "ee"], [/^o/, "oh"], [/^a/, "ah"], [/^e/, "eh"], [/^u/, "uh"],
]; // prettier-ignore
// how a syllable begins: hold = how open the voice stays (0 shut), secs, puff = air, mouth = where the rings come from
const BAB_ONSETS = [
  [/m$/, { hold: 0.42, secs: 0.065, puff: 0, mouth: [250, 950, 2200] }],
  [/(n|ng)$/, { hold: 0.42, secs: 0.06, puff: 0, mouth: [260, 1500, 2400] }],
  [/w$|wh$/, { hold: 0.5, secs: 0.06, puff: 0, mouth: [300, 650, 2200] }],
  [/y$/, { hold: 0.55, secs: 0.055, puff: 0, mouth: [290, 2150, 2700] }],
  [/[lr]$/, { hold: 0.5, secs: 0.05, puff: 0, mouth: [340, 1150, 2200] }],
  [/(s|sh|ch|th|c|z|f|v|h|x)$/, { hold: 0.12, secs: 0.065, puff: 0.7, mouth: [380, 1500, 2500] }],
  [/[bp]$/, { hold: 0.03, secs: 0.045, puff: 0.3, mouth: [280, 750, 2200] }],
  [/[td]$/, { hold: 0.03, secs: 0.042, puff: 0.4, mouth: [300, 1750, 2600] }],
  [/[kgqj]$/, { hold: 0.03, secs: 0.048, puff: 0.4, mouth: [300, 1900, 2350] }],
];
const BAB_OPEN = { hold: 0.35, secs: 0.03, puff: 0, mouth: null };
// the flavours. pitch, head, rate: times the person's own; short: how much of a syllable sounds (1 = all joined up); tune: how far the
// melody moves; hop: a little jump up into a heavy syllable; steps: the pitch rests on notes; wave: a tremble on long
// ends; top: how bright (Hz); loud: brings them all to the same loudness
const BAB_FLAVOURS = {
  warm: { pitch: 1.1, head: 1.04, rate: 1, short: 0.95, tune: 1.3, hop: 0.05, steps: false, wave: 0.008, top: 2900, loud: 0.56 },
  bouncy: { pitch: 1.36, head: 1.16, rate: 1.14, short: 0.72, tune: 1.7, hop: 0.13, steps: false, wave: 0, top: 2900, loud: 0.64 },
  singsong: { pitch: 1.2, head: 1.08, rate: 0.9, short: 1, tune: 2, hop: 0.03, steps: true, wave: 0.02, top: 2900, loud: 0.51 },
};
// the vowels of a word, one per syllable, each with the letters before it
function babSyllables(word) {
  const w = word.toLowerCase(),
    parts = [...(/^[0-9]/.test(w) ? "nana" : w).matchAll(/([^aeiouy']*)(y(?=[aeiou])|)([aeiouy]+)/g)].map(m => [m[1] + m[2], m[3]]);
  if (parts.length > 1 && /[^aeiouyl]e[sd]?$/.test(w)) parts.pop();
  if (!parts.length) return [[w[0] || "", "uh"]];
  const known = BAB_WORDS[w]?.split(" ");
  return (known || parts).map((p, i) => [parts[i]?.[0] || "", known ? p : BAB_LETTERS.find(([r]) => r.test(p[1]))[1]]);
}
// a line planned: when each syllable comes, its vowel, beginning, length, weight and tune
function babPlan(text, V, F) {
  const syl = [],
    rate = V.rate * F.rate;
  let t = 0,
    phrase = [];
  const endPhrase = how => {
    const n = phrase.length;
    phrase.forEach((s, i) => {
      const p = n > 1 ? i / (n - 1) : 0.4,
        last = i === n - 1,
        own = hash(V.seed + syl.length * 3 + i * 7) - 0.5,
        // it climbs a little, then comes down to rest; a question goes the other way
        arc = how === "?" ? 0.3 * p * p - 0.04 : 0.09 * Math.sin(Math.PI * Math.min(1, p * 1.5)) - 0.12 * p;
      let f = 12 * Math.log2(1 + F.tune * V.sing * (arc + own * 0.1 + (s.big ? 0.05 : -0.03)) * 0.8) + (how === "!" ? 1.5 : 0);
      if (F.steps) f = [-7, -5, -3, 0, 2, 4, 7, 9].reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a));
      s.f0 = 2 ** (f / 12);
      s.f1 = s.f0 * (!last ? 0.98 : how === "?" ? 1.22 : how === "," ? 1.05 : 0.86);
      s.a = (s.big ? 1 : 0.76) * (0.92 + hash(V.seed + i * 5) * 0.16) * (1 - 0.15 * p) * (how === "!" ? 1.08 : 1);
      s.last = last;
      if (last) s.dur *= 1.4;
    });
    if (n) t += phrase[n - 1].dur * 0.29;
    phrase = [];
  };
  for (const [word] of text.matchAll(/[A-Za-z']+|[0-9]+|[.?!,;:…]+/g)) {
    if (/^[.?!,;:…]/.test(word)) {
      endPhrase(word.includes("?") ? "?" : word.includes("!") ? "!" : /[,;:]/.test(word) ? "," : ".");
      t += (/[.?!…]/.test(word) ? 0.27 : 0.14) / rate;
      continue;
    }
    const small = SMALL_WORD.test(word);
    babSyllables(word).forEach(([c, v], i) => {
      const big = !small && !i,
        [from, to] = v.split("-"),
        s = { t, from, to: to || from, on: (BAB_ONSETS.find(([r]) => r.test(c)) || [0, BAB_OPEN])[1], big };
      s.dur = ((big ? 0.185 : small ? 0.115 : 0.135) + (to ? 0.03 : 0)) / rate;
      t += s.dur;
      phrase.push(s);
      syl.push(s);
    });
    t += 0.012 / rate;
  }
  endPhrase(".");
  return { syl, len: t + 0.2 };
}
// the plan as smooth lines, 100 points a second: loudness, air, pitch and the mouth's rings
function babLines(P, V, F) {
  const N = Math.ceil(P.len * 100) + 1,
    line = () => new Float32Array(N),
    gain = line(),
    air = line(),
    pitch = line(),
    mouth = [line(), line(), line()],
    ease = x => smooth(clamp(x, 0, 1)),
    at = BAB_VOWELS[P.syl[0].from].slice();
  let k = 0,
    fp = P.syl[0].f0,
    rough = 0;
  for (let i = 0; i < N; i++) {
    const t = i / 100;
    while (k < P.syl.length - 1 && t >= P.syl[k + 1].t) k++;
    const s = P.syl[k],
      next = P.syl[k + 1],
      u = t - s.t,
      p = clamp(u / s.dur, 0, 1),
      on = s.on,
      linked = next && next.t - s.t - s.dur < 0.06,
      floor = linked && F.short > 0.9 ? next.on.hold * s.a : 0,
      up = s.a * (on.hold * ease(u / 0.03) + (1 - on.hold) * ease((u - on.secs * 0.6) / 0.045)),
      end = s.dur * (s.last ? 1.25 : F.short),
      off = ease((u - end + 0.05) / (s.last ? 0.16 : 0.06));
    rough += (Math.random() * 2 - 1 - rough) * 0.5;
    gain[i] = (up * (1 - 0.2 * p) * (1 - off) + floor * off) * (1 - V.gravel * 0.35 * Math.max(0, rough));
    air[i] = on.puff * s.a * ease((u + 0.01) / 0.025) * (1 - ease((u - on.secs * 0.5) / 0.05));
    // a quick hop up at the start of a heavy syllable, then on its way to where it ends
    const hop = s.big ? F.hop * Math.sin(Math.PI * clamp(u / 0.16, 0, 1)) : 0,
      wave = s.last ? F.wave * ease((u - 0.12) / 0.12) * Math.sin(t * 33) : 0;
    fp += (lerp(s.f0, s.f1, ease(p)) - fp) * (F.steps ? 0.42 : 0.3);
    pitch[i] = V.f * F.pitch * fp * (1 + hop + wave + V.gravel * rough * 0.015 + 0.004 * Math.sin(t * 29 + V.seed));
    const to = on.mouth && u < on.secs * 0.7 ? on.mouth : BAB_VOWELS[p > 0.5 ? s.to : s.from];
    for (let j = 0; j < 3; j++) {
      at[j] += (to[j] - at[j]) * 0.38;
      mouth[j][i] = at[j] * V.tract * F.head;
    }
  }
  gain[0] = gain[N - 1] = air[0] = air[N - 1] = 0;
  return { gain, air, pitch, mouth, secs: (N - 1) / 100 };
}
// the throat: warm, with just enough top for the vowels to be told apart
function babThroat(C) {
  if (!C.babble) {
    const re = new Float32Array(40),
      im = new Float32Array(40);
    for (let k = 1; k < 40; k++) {
      const a = 1 / k ** 1.45;
      re[k] = a * Math.cos(k * k * 0.35);
      im[k] = a * Math.sin(k * k * 0.35);
    }
    C.babble = C.createPeriodicWave(re, im);
  }
  return C.babble;
}
// say a planned line
function babPlay({ C, g, V, P, t0, out }, F) {
  if (!P.syl.length) return { stop: [], end: t0 + P.len };
  const S = babLines(P, V, F),
    src = C.createOscillator(),
    noise = C.createBufferSource();
  const node = (kind, set, from) => {
    const n = C["create" + kind]();
    for (const k in set) typeof n[k] === "object" ? (n[k].value = set[k]) : (n[k] = set[k]);
    if (from) from.connect(n);
    return n;
  };
  src.setPeriodicWave(babThroat(C));
  src.frequency.setValueCurveAtTime(S.pitch, t0, S.secs);
  noise.buffer = g.noise;
  noise.loop = true;
  const open = node("Gain", { gain: 0 }),
    breath = node("Gain", { gain: V.breath * 0.16 }, node("BiquadFilter", { type: "lowpass", frequency: 1800, Q: 0.4 }, noise));
  open.gain.setValueCurveAtTime(S.gain, t0, S.secs);
  node("Gain", { gain: 0.22 }, node("BiquadFilter", { type: "lowpass", frequency: V.f * F.pitch * 1.8, Q: 0.5 }, src)).connect(open);
  S.mouth.forEach((line, j) => {
    const f = node("BiquadFilter", { type: "bandpass", Q: [4.5, 8, 8][j] }, src);
    breath.connect(f);
    f.frequency.setValueCurveAtTime(line, t0, S.secs);
    node("Gain", { gain: [1.7, 1.9, 0.7][j] }, f).connect(open);
  });
  const puff = node("Gain", { gain: 0 }, node("BiquadFilter", { type: "bandpass", frequency: 1900, Q: 0.6 }, noise)),
    top = node("BiquadFilter", { type: "lowpass", frequency: F.top, Q: 0.5 }, open),
    vol = node("Gain", { gain: F.loud * V.amp ** 0.2 }, node("BiquadFilter", { type: "highpass", frequency: 85, Q: 0.5 }, top));
  puff.gain.setValueCurveAtTime(
    S.air.map(a => a * 0.06),
    t0,
    S.secs,
  );
  puff.connect(top);
  vol.connect(out);
  const end = t0 + S.secs;
  for (const n of [src, noise]) (n.start(t0), n.stop(end + 0.01));
  return { stop: [src, noise], end };
}
for (const [name, F] of Object.entries(BAB_FLAVOURS))
  VOICE_WAYS[name] = { plan: (text, V) => babPlan(text, V, F), play: o => babPlay(o, F) };

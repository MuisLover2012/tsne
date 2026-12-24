// ===== voices, another way: sing-song with a human throat. voiceWay("lilt" | "hum" | "tale" | "hush") =====
// Worked out wave by wave: no two waves are alike, breath leaks through the voice, the tongue is slower than the notes, and the same line
// never comes out twice the same. Vowels and beginnings of syllables come from 07e-babble. The shape of a way: VOICE_WAYS in 07-sound
const SING_RATE = 24000,
  SING_STEP = 120; // a new mouth and pitch every 5 ms, smooth in between
// pitch, head, rate: times the person's own. tune: how far the melody moves; snap: how much it rests on notes (0 to 1); glide: how slowly it
// slides there (s); breath: air in the voice; mouth: how far it opens (0 hums, 1 wide); linger: how long heavy syllables are held; loose:
// uneven timing and strength; grace: how often a heavy note is reached from a small one above; wave: tremble on long notes; inhale: how
// often you hear a breath before a phrase; creak: a rough low end of a phrase; top: how bright (Hz);
// clear: how much the vowels stand out (dB); loud: brings them all to the same loudness
const SINGS = {
  lilt: { pitch: 1.22, head: 1.08, rate: 1.02, tune: 1.15, snap: 0.6, glide: 0.028, breath: 0.35, mouth: 0.9, linger: 1.2, loose: 0.8, grace: 0.55, wave: 0.012, inhale: 0.2, creak: 0.1, top: 3300, clear: 9, loud: 0.43 },
  hum: { pitch: 1.12, head: 1.02, rate: 0.9, tune: 0.95, snap: 0.55, glide: 0.05, breath: 0.25, mouth: 0.38, linger: 1.3, loose: 0.7, grace: 0.12, wave: 0.016, inhale: 0.3, creak: 0.15, top: 2600, clear: 5, loud: 0.54 },
  tale: { pitch: 1.1, head: 1.03, rate: 0.96, tune: 1.6, snap: 0.2, glide: 0.045, breath: 0.45, mouth: 1, linger: 1.6, loose: 1.2, grace: 0.15, wave: 0.008, inhale: 0.7, creak: 0.7, top: 3200, clear: 9, loud: 0.4 },
  hush: { pitch: 1.14, head: 1.06, rate: 0.86, tune: 0.8, snap: 0.45, glide: 0.06, breath: 1.25, mouth: 0.75, linger: 1.35, loose: 0.8, grace: 0.05, wave: 0.014, inhale: 0.55, creak: 0.05, top: 2700, clear: 8, loud: 0.45 },
}; // prettier-ignore
// the notes everybody shares, in half steps from their own middle: two people talking always sound good together
const SING_NOTES = [-12, -9, -7, -5, -2, 0, 3, 5, 7, 10, 12];
// the shapes a phrase can take, from 0 to 1 along it: up and over, falling, a dip, two waves
const SING_SHAPES = [
  p => Math.sin(Math.PI * Math.min(1, p * 1.25)) * 5 - p * 3,
  p => 4.5 - 7 * p,
  p => 3 - 6 * Math.sin(Math.PI * Math.min(1, p * 1.15)) - p,
  p => 3 * Math.cos(p * 8) - 2.5 * p,
];
// a number around 0, mostly near it
const singOdd = () => Math.random() + Math.random() + Math.random() - 1.5;

// a line planned: phrases of syllables, each with its time, length, note and strength
function singPlan(text, V, F) {
  const phrases = [],
    rate = V.rate * F.rate,
    words = [...text.matchAll(/[A-Za-z']+|[0-9]+|[.?!,;:…]+/g)].map(m => m[0]);
  let t = 0.03,
    list = [],
    shape = Math.floor(Math.random() * 4);
  const endPhrase = how => {
    const n = list.length;
    if (!n) return;
    const from = t,
      inhale = phrases.length && n > 3 && Math.random() < F.inhale ? 0.24 : 0,
      far = F.tune * V.sing * Math.min(1, 0.45 + n * 0.09);
    shape = (shape + 1 + Math.floor(Math.random() * 3)) % 4; // never the same tune twice in a row
    t += inhale;
    list.forEach((s, i) => {
      const p = n > 1 ? i / (n - 1) : 0.5,
        last = i === n - 1;
      let f = SING_SHAPES[shape](p) * far * (how === "?" ? 0.5 : 1) + (s.big ? 1.2 : -0.7) * F.tune + singOdd() * F.loose * 1.3;
      if (how === "!") f += 2;
      if (last) f = how === "?" ? 5 : how === "," ? 2 : -3.5 * Math.min(1.3, F.tune);
      const note = SING_NOTES.reduce((a, b) => (Math.abs(b - f) < Math.abs(a - f) ? b : a));
      s.note = lerp(f, note, F.snap);
      s.slide = last ? (how === "?" ? 4.5 : how === "," ? 1 : -2.5) : singOdd() * F.loose;
      s.grace = s.big && !last && i && Math.random() < F.grace ? 2 + Math.random() * 2 : 0;
      // slow into a phrase and out of it, quicker through the middle; heavy ones held, light ones thrown away
      s.dur *= (s.big ? F.linger : 0.92) * (1.1 - 0.25 * Math.sin(Math.PI * p)) * (1 + singOdd() * 0.22 * F.loose) * (last ? 1.55 : 1);
      s.a = (s.big ? 1 : 0.62) * (1 + singOdd() * 0.16 * F.loose) * (1 - 0.15 * p) * (last ? 1.15 : 1) * (how === "!" ? 1.12 : 1);
      s.t = t - from;
      s.last = last;
      t += s.dur;
    });
    phrases.push({ t: from, list, inhale, how, len: t - from + 0.16 });
    t += 0.05;
    list = [];
  };
  for (const word of words) {
    if (/^[.?!,;:…]/.test(word)) {
      endPhrase(word.includes("?") ? "?" : word.includes("!") ? "!" : /[,;:]/.test(word) ? "," : ".");
      t += ((/[.?!…]/.test(word) ? 0.27 : 0.12) * (1 + singOdd() * 0.35 * F.loose)) / rate;
      continue;
    }
    const small = SMALL_WORD.test(word);
    babSyllables(word).forEach(([c, v], i) => {
      const big = !small && !i,
        [from, to] = v.split("-");
      list.push({
        from,
        to: to || from,
        on: (BAB_ONSETS.find(([r]) => r.test(c)) || [0, BAB_OPEN])[1],
        big,
        dur: ((big ? 0.17 : small ? 0.115 : 0.135) + (to ? 0.03 : 0)) / rate,
      });
    });
  }
  endPhrase(".");
  return { phrases, len: t + 0.15 };
}
// one phrase as sound: the moving lines first (every 5 ms), then the voice itself, wave by wave
function singPhrase(ph, V, F) {
  const N = Math.ceil((ph.len * SING_RATE) / SING_STEP),
    d = new Float32Array(N * SING_STEP),
    dt = SING_STEP / SING_RATE,
    ease = x => smooth(clamp(x, 0, 1)),
    base = V.f * F.pitch,
    size = V.tract * F.head,
    L = ph.list,
    at = BAB_VOWELS[L[0].from].slice(),
    vel = [0, 0, 0],
    wob = 4.6 + Math.random() * 1.1,
    res = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]); // per ring: three numbers of the filter, two of memory
  let k = 0,
    note = L[0].note - 1.5,
    speed = 0,
    drift = 0,
    sag = 0,
    phase = 0,
    size1 = 1,
    odd = 1,
    turn = 0,
    g0 = 0,
    a0 = 0,
    f0 = base,
    lipHz = 900,
    dull = 0,
    lip = 0,
    lip2 = 0,
    air = 0,
    before = 0;
  for (let i = 0; i < N; i++) {
    const t = i * dt - ph.inhale;
    while (k < L.length - 1 && t >= L[k + 1].t - ph.inhale) k++;
    const s = L[k],
      next = L[k + 1],
      u = t - (s.t - ph.inhale),
      p = clamp(u / s.dur, 0, 1),
      on = s.on;
    // loudness: opens, swells a little, sags; shuts partly for the next one
    const shut = next ? next.on.hold : 0,
      up = on.hold * ease(u / 0.035) + (1 - on.hold) * ease((u - on.secs * 0.55) / 0.055),
      down = next ? ease((u - s.dur + 0.045) / 0.05) : ease((u - s.dur * 0.55) / (s.dur * 0.45 + 0.14));
    let g = t < 0 ? 0 : s.a * up * (0.88 + 0.16 * Math.sin(Math.PI * Math.min(1, p * 1.3))) * (1 - down * (1 - shut * 0.8));
    // the pitch has weight: it is pulled to the note, slides past it a little, and wanders
    const want = s.note + s.slide * ease((p - 0.35) / 0.65) + (s.grace && u < 0.065 ? s.grace : 0),
      w = 1 / F.glide;
    speed += ((want - note) * w * w - 1.5 * w * speed) * dt;
    note += speed * dt;
    drift += singOdd() * 0.09 - drift * 0.04;
    sag += (singOdd() * 0.5 - sag) * 0.12;
    const hold = ease((u - 0.13) / 0.15) * (s.last || s.dur > 0.24 ? 1 : 0.2),
      f1 = base * 2 ** ((note + drift * F.loose) / 12) * (1 + F.wave * hold * Math.sin(t * 6.283 * wob + sag)),
      low = s.last && ph.how === "." ? ease((p - 0.55) / 0.4) * F.creak : 0;
    g *= 1 + sag * 0.1;
    const a1 =
      t < 0
        ? 0.1 * Math.sin((Math.PI * i * dt) / ph.inhale)
        : on.puff * s.a * 0.34 * ease((u + 0.012) / 0.02) * (1 - ease((u - on.secs * 0.45) / 0.05));
    // the tongue: heavier than the voice, and already on its way to the next vowel
    const V1 = BAB_VOWELS[p > 0.45 ? s.to : s.from],
      soon = next && p > 0.72 ? BAB_VOWELS[next.from] : V1,
      to = on.mouth && u < on.secs * 0.6 ? on.mouth : V1,
      open = F.mouth * (s.big ? 1 : 0.8);
    for (let j = 0; j < 5; j++) {
      let hz = [0, 0, 0, 3500, 4300][j];
      if (j < 3) {
        const aim = lerp(to[j], soon[j], 0.35),
          m = j ? aim : 260 + (aim - 260) * (0.4 + 0.6 * open); // a mouth half shut lowers the first ring
        vel[j] += ((m - at[j]) * 5200 - vel[j] * 118) * dt;
        at[j] += vel[j] * dt;
        hz = Math.max(180, at[j]);
      }
      const bw = [75 + 70 * F.breath, 105, 160, 260, 340][j],
        r = Math.exp((-Math.PI * bw) / SING_RATE),
        q = res[j];
      q[2] = -r * r;
      q[1] = 2 * r * Math.cos((6.283185 * Math.min(hz * size, 9000)) / SING_RATE);
      q[0] = 1 - q[1] - q[2];
    }
    const lipTo = 420 + 4600 * open * (t < 0 ? 0.5 : u < on.secs * 0.6 ? on.hold : 1) * (0.55 + 0.45 * Math.min(1, g)),
      soft = 1 - Math.exp((-6.283 * (900 + 2400 * g)) / SING_RATE); // softly said is rounder
    for (let n = 0; n < SING_STEP; n++) {
      const x = n / SING_STEP,
        amp = g0 + (g - g0) * x,
        o = i * SING_STEP + n;
      phase += ((f0 + (f1 - f0) * x) * odd) / SING_RATE;
      if (phase >= 1) {
        phase -= 1;
        turn ^= 1;
        odd = 1 + singOdd() * (0.012 + V.gravel * 0.03 + low * 0.09); // every wave a little longer or shorter,
        size1 = 1 + singOdd() * (0.07 + V.gravel * 0.3) - (turn ? low * 0.55 : 0); // and louder or softer
      }
      // the folds: open slowly, close quicker; then what changes in the flow is what you hear
      const flow =
          phase < 0.42 ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.42) : phase < 0.62 ? Math.cos((Math.PI * (phase - 0.42)) / 0.4) : 0,
        hiss = Math.random() * 2 - 1;
      dull += (flow * size1 - dull) * soft;
      air += (hiss - air) * 0.3;
      let y =
        (dull - before) * 9 * amp +
        air * (amp * (0.25 + flow) * (0.05 + V.breath * 0.12) * (0.3 + F.breath) + (a0 + (a1 - a0) * x) * 0.3) * 0.5;
      before = dull;
      for (let j = 0; j < 5; j++) {
        const q = res[j],
          z = q[0] * y + q[1] * q[3] + q[2] * q[4];
        q[4] = q[3];
        q[3] = z;
        y = z;
      }
      lipHz += (lipTo - lipHz) * 0.002;
      const c = lipHz / (lipHz + 3820);
      lip += (y - lip) * c;
      lip2 += (lip - lip2) * Math.min(1, c * 1.8);
      d[o] = lip2;
    }
    g0 = g;
    a0 = a1;
    f0 = f1;
  }
  // everybody equally loud; the last hundredth of a second goes to nothing
  let sum = 0,
    count = 1;
  for (let i = 0; i < d.length; i += 7) if (Math.abs(d[i]) > 1e-4) ((sum += d[i] * d[i]), count++);
  const v = 0.1 / (Math.sqrt(sum / count) || 1);
  for (let i = 0; i < d.length; i++) d[i] *= v * Math.min(1, (d.length - 1 - i) / 240);
  return d;
}
// say a planned line: the first phrase now, the others worked out while it sounds
function singPlay({ C, V, P, t0, out }, F) {
  const stop = [],
    top = C.createBiquadFilter(),
    clear = C.createBiquadFilter(),
    low = C.createBiquadFilter(),
    vol = C.createGain();
  top.type = "lowpass";
  top.frequency.value = F.top;
  low.type = "highpass";
  low.frequency.value = 80;
  top.Q.value = low.Q.value = 0.5;
  vol.gain.value = F.loud * clamp((150 / V.f) ** 0.25, 0.8, 1.2);
  // the ring that tells one vowel from another, brought forward
  clear.type = "peaking";
  clear.frequency.value = 1700;
  clear.Q.value = 0.55;
  clear.gain.value = F.clear;
  top.connect(clear);
  clear.connect(low);
  low.connect(vol);
  vol.connect(out);
  const give = ph => {
    const d = singPhrase(ph, V, F),
      src = C.createBufferSource();
    src.buffer = C.createBuffer(1, d.length, SING_RATE);
    src.buffer.copyToChannel(d, 0);
    src.connect(top);
    src.start(Math.max(t0 + ph.t, C.currentTime));
    stop.push(src);
  };
  P.phrases.forEach((ph, i) => (i && !C.startRendering ? setTimeout(give, 40 * i, ph) : give(ph)));
  return { stop, end: t0 + P.len };
}
for (const [name, F] of Object.entries(SINGS)) VOICE_WAYS[name] = { plan: (text, V) => singPlan(text, V, F), play: o => singPlay(o, F) };

// The singer: sings typed words the way people in Drift speak. You hear the vowels and the soft beginnings of the words, never real words.
// The one sound here that is not a recording. It is worked out wave by wave, by the game's own sing-song voice (drift-next js/07e-babble and 07f-sing).
// Singer.spell(word) gives syllables, Singer.fit(lines, ...) puts words on beats, Singer.phrase(notes, voice, way, seed) gives the sound.
{
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x)),
    lerp = (a, b, t) => a + (b - a) * t,
    ease = x => ((x = clamp(x, 0, 1)), x * x * (3 - 2 * x));
  const RATE = 32000,
    STEP = 160; // a new mouth and pitch every 5 ms, smooth in between

  // ---- how words sound
  // the mouth's three rings (Hz) for each vowel
  const VOWELS = {
    ah: [740, 1180, 2500],
    eh: [540, 1750, 2500],
    ee: [310, 2150, 2750],
    ih: [410, 1900, 2550],
    oh: [470, 830, 2400],
    oo: [330, 760, 2250],
    uh: [600, 1220, 2450],
  };
  // words whose letters lie about their sound: a vowel per syllable ("ah-ee" glides from one to the other)
  const WORDS = Object.fromEntries(
    Object.entries({
      "ah-ee":
        "i i'm i'll my mine why by like line time fine kind right light night life side wide try cry fly high mind quite smile wire tired write inside",
      oo: "you to do too two who through blue true new knew",
      oh: "your you're more door floor all call fall wall small hall for or on job lost long song gone off stop drop got not",
      uh: "the a of was what one some much love come done from up but just us enough blood",
      ah: "have are hard dark part start heart",
      eh: "there there's where where's well cells said says dead bread head air care chair",
      "eh-ee": "they late pay pays say day days way stay wait same name game wake take make break",
      "ee-uh": "hear here near year clear",
      ee: "he she me we be he's she's",
      "oh-oo": "know no go don't own home slow low old cold hold told so though those",
      "ah-oo": "now how out our down round sound",
      er: "her were turn burn first work word world learn heard",
    }).flatMap(([v, l]) => l.split(" ").map(w => [w, v === "er" ? "uh" : v])),
  );
  Object.assign(WORDS, {
    today: "uh eh-ee", again: "uh eh", everyone: "eh ee uh", everything: "eh ee ih", every: "eh ee", already: "oh eh ee", people: "ee uh", water: "oh uh",
    only: "oh ee", over: "oh uh", away: "uh eh-ee", around: "uh ah-oo", alone: "uh oh-oo", tonight: "oo ah-ee", behind: "ee ah-ee", nobody: "oh ah ee",
    somebody: "uh ah ee", something: "uh ih", nothing: "uh ih", someone: "uh uh", tired: "ah-ee uh", empty: "eh ee", quiet: "ah-ee uh", maybe: "eh-ee ee", never: "eh uh", ever: "eh uh", before: "ee oh", because: "ee uh",
  }); // prettier-ignore
  const LETTERS = [
    [/^(oo|ew|ue|ui)/, "oo"], [/^(ou|ow)/, "ah-oo"], [/^(oa|oe)/, "oh-oo"], [/^(oi|oy)/, "oh-ee"], [/^(ai|ay|ei|ey)/, "eh-ee"], [/^(ee|ea|ie)/, "ee"],
    [/^i/, "ih"], [/^y/, "ee"], [/^o/, "oh"], [/^a/, "ah"], [/^e/, "eh"], [/^u/, "uh"],
  ]; // prettier-ignore
  // how a syllable begins: hold = how open the voice stays (0 shut), secs, puff = air, mouth = where the rings come from
  const ONSETS = [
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
  const OPEN = { hold: 0.35, secs: 0.03, puff: 0, mouth: null };
  const SMALL =
    /^(a|an|the|of|to|in|is|it|it's|i|i'm|i'll|and|or|at|on|as|you|you're|he|he's|we|be|for|my|me|so|that|was|are|do|can|her|his|she|your|our|with|but|from)$/i;
  // The syllables of a word: [{from, to, on, big}], vowels and beginning.
  function spell(word) {
    const w = word
        .toLowerCase()
        .normalize("NFD")
        .replace(/[^a-z0-9']/g, ""),
      parts = [...(/^[0-9]/.test(w) ? "nana" : w).matchAll(/([^aeiouy']*)(y(?=[aeiou])|)([aeiouy]+)/g)].map(m => [
        m[1] + m[2],
        m[3],
      ]);
    if (!w) return [];
    if (parts.length > 1 && /[^aeiouyl]e[sd]?$/.test(w)) parts.pop();
    const known = WORDS[w]?.split(" "),
      small = SMALL.test(w),
      list = !parts.length
        ? [[w, "uh"]]
        : (known || parts).map((p, i) => [parts[i]?.[0] || "", known ? p : LETTERS.find(([r]) => r.test(p[1]))[1]]);
    return list.map(([c, v], i) => {
      const [from, to] = v.split("-");
      return {
        from,
        to: to || from,
        on: Math.max(
          -1,
          ONSETS.findIndex(([r]) => r.test(c)),
        ),
        big: !small && !i,
      };
    });
  }

  // ---- putting words on beats
  // Reads lyrics with [Verse], [Chorus] and [Bridge] above the parts: {A: [[line, ...], ...], B, C}. Words without a heading are a verse.
  function read(text) {
    const out = { A: [], B: [], C: [] };
    let L = "A",
      now = null;
    for (const raw of String(text || "").split("\n")) {
      const line = raw.trim(),
        tag = /^[[(]?\s*(verse|couplet|chorus|refrein|refrain|hook|bridge|brug|intro|outro|ending)\b[^\])]*[\])]?\s*:?\s*$/i.exec(
          line,
        );
      if (tag) {
        L = /chorus|refr|hook/i.test(tag[1])
          ? "B"
          : /bri?ug|bridge/i.test(tag[1])
            ? "C"
            : /intro|outro|ending/i.test(tag[1])
              ? null
              : "A";
        now = null;
      } else if (!line) now = null;
      else if (L && /[a-z0-9]/i.test(line)) {
        if (!now) out[L].push((now = []));
        now.push(line.slice(0, 160));
      }
    }
    return out;
  }
  // Spreads lines of words over some bars. Gives lines of syllables with a beat and a length: [{text, notes: [{t, d, from, to, on, big, w}]}]
  function fit(lines, bars, B, bpm) {
    const sing = lines.map(text => {
        const words = text.split(/\s+/).filter(w => /[a-z0-9]/i.test(w));
        return { text, words, syl: words.flatMap((w, i) => spell(w).map(s => ({ ...s, w: i }))) };
      }),
      ok = sing.filter(l => l.syl.length),
      spb = 60 / bpm;
    if (!ok.length) return [];
    const most = Math.max(...ok.map(l => l.syl.length)),
      rest = span => Math.min(span * B * 0.25, 1.5);
    // the fewest bars a line needs so nobody has to gabble, then as many as there is room for
    let span = [0.5, 1, 2, 4, 8].find(s => (s >= 1 || B % 2 === 0) && ((s * B - rest(s)) * spb) / most > 0.2) || 8;
    while (span * 2 * ok.length <= bars && (span * B * spb < 5 || span < 1)) span *= 2;
    span = Math.min(span, bars);
    const room = Math.max(1, Math.floor(bars / span)),
      every = Math.max(1, Math.floor(room / ok.length)); // leaves gaps for the band when there are few lines
    return ok.slice(0, room).map((l, k) => {
      const n = l.syl.length,
        W = span * B,
        use = W - rest(span);
      let step = [1, 0.5, 0.25].find(s => n * s <= use && (s < 1 || s * spb < 0.75)) || use / n;
      const start = k * every * W + (step >= 0.5 && use - n * step >= 1 && !l.syl[0].big ? 0.5 : 0);
      let spare = Math.max(0, Math.floor((use - (start - k * every * W)) / step + 0.001) - n),
        t = start;
      const notes = [];
      l.syl.forEach((s, i) => {
        // a heavy syllable waits for a beat when there is time for it
        const beat = step >= 0.5 ? 1 : 0.5,
          off = (t - k * every * W) % beat;
        if (i && s.big && spare > 0 && off > 0.01) {
          notes[i - 1].d += step;
          t += step;
          spare--;
        }
        notes.push({ ...s, t, d: step });
        t += step;
      });
      // what is left over goes to the last word, which is held
      notes[n - 1].d += Math.min(spare * step, 2.5);
      if (notes[n - 1].d < 0.75) notes[n - 1].d = Math.min(0.75, W - ((notes[n - 1].t - start) % W));
      return { text: l.text, words: l.words, notes };
    });
  }

  // ---- the singers and their ways of singing
  // size: of the head (more = smaller); breath: air in the voice; gravel: roughness, 0 to 1; lo, hi: how far they reach; at: where they sit best
  const VOICES = {
    vlow: { name: "Deep singer", size: 0.92, breath: 0.35, gravel: 0.25, lo: 38, hi: 62, at: 50 },
    vworn: { name: "Worn singer", size: 0.99, breath: 0.6, gravel: 0.4, lo: 42, hi: 67, at: 55 },
    vrough: { name: "Rough singer", size: 0.97, breath: 0.4, gravel: 0.85, lo: 43, hi: 69, at: 57 },
    vbright: { name: "Bright singer", size: 1.15, breath: 0.35, gravel: 0.02, lo: 53, hi: 77, at: 65 },
    vsmall: { name: "Small, young singer", size: 1.25, breath: 0.4, gravel: 0, lo: 57, hi: 81, at: 69 },
    vcrowd: { name: "Neighbours singing along", size: 1.02, breath: 0.4, gravel: 0.25, lo: 43, hi: 69, at: 56, crowd: 4 },
  };
  const CAT = Object.fromEntries(
    Object.entries(VOICES).map(([k, v]) => [
      k,
      { name: v.name, fam: "Singers", lo: v.lo, hi: v.hi, sus: 1, voice: true, bytes: 0, src: [] },
    ]),
  );
  // glide: how slowly the voice slides to a note (s); mouth: how far it opens (0 hums, 1 wide); wave: tremble on long notes; loose: unevenness;
  // scoop: how far below a heavy note it starts; creak: a rough low end of a line; push: how hard the voice is pressed; top: how bright (Hz); clear: how much the vowels stand out (dB)
  const WAYS = {
    lilt: { name: "Light and playful", glide: 0.026, breath: 0.35, mouth: 0.9, wave: 0.009, loose: 0.7, scoop: 1.5, creak: 0.05, push: 0, top: 4200, clear: 8 },
    hum: { name: "Humming", glide: 0.05, breath: 0.25, mouth: 0.34, wave: 0.011, loose: 0.6, scoop: 0.6, creak: 0.1, push: 0, top: 2700, clear: 4 },
    tale: { name: "Half talking", glide: 0.04, breath: 0.5, mouth: 1, wave: 0.004, loose: 1.3, scoop: 2.2, creak: 0.7, push: 0.1, top: 4000, clear: 9 },
    hush: { name: "Hushed", glide: 0.055, breath: 1.3, mouth: 0.75, wave: 0.008, loose: 0.7, scoop: 0.8, creak: 0.05, push: 0, top: 3600, clear: 8 },
    full: { name: "Full voice", glide: 0.03, breath: 0.25, mouth: 1, wave: 0.013, loose: 0.6, scoop: 1.4, creak: 0.1, push: 0.35, top: 5200, clear: 9 },
    shout: { name: "Shouting", glide: 0.022, breath: 0.45, mouth: 1.15, wave: 0.004, loose: 1.1, scoop: 3, creak: 0.35, push: 0.9, top: 6500, clear: 10 },
  }; // prettier-ignore

  // One line sung. notes: [{t, d (seconds), m (note), v, from, to, on, big}]; gives {data, rate, lead}: lead = seconds before the first note.
  function phrase(notes, voice, way, seed) {
    const V = VOICES[voice] || VOICES.vworn,
      F = WAYS[way] || WAYS.full;
    if (V.crowd) {
      // a few people who never quite agree
      const all = Array.from({ length: V.crowd }, (_, i) =>
        one(
          notes.map(n => ({ ...n, t: n.t + i * 0.011 })),
          { ...V, size: V.size * [1, 1.13, 0.93, 1.07][i % 4], gravel: V.gravel * [1, 0, 1.6, 0.5][i % 4] },
          { ...F, loose: F.loose + 0.5 },
          seed + i * 977,
        ),
      );
      const d = new Float32Array(Math.max(...all.map(a => a.length)));
      for (const a of all) for (let i = 0; i < a.length; i++) d[i] += a[i] * 0.55;
      return { data: d, rate: RATE, lead: LEAD };
    }
    return { data: one(notes, V, F, seed), rate: RATE, lead: LEAD };
  }
  const LEAD = 0.09;
  function one(L, V, F, seed) {
    let s0 = seed | 0 || 1;
    const rnd = () => {
        s0 = (s0 + 0x6d2b79f5) | 0;
        let t = Math.imul(s0 ^ (s0 >>> 15), 1 | s0);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      },
      odd = () => rnd() + rnd() + rnd() - 1.5,
      on = L.map(s => (s.on < 0 ? OPEN : ONSETS[s.on][1])),
      endAt = L.at(-1).t + L.at(-1).d,
      N = Math.ceil(((endAt + 0.3 + LEAD) * RATE) / STEP),
      d = new Float32Array(N * STEP),
      dt = STEP / RATE,
      at = VOWELS[L[0].from].slice(),
      vel = [0, 0, 0],
      wob = 4.9 + rnd() * 0.9,
      gravel = Math.min(1, V.gravel + F.push * 0.35),
      breath = F.breath,
      res = [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]); // per ring: three numbers of the filter, two of memory
    let k = 0,
      note = L[0].m - 1.5,
      speed = 0,
      drift = 0,
      sag = 0,
      phase = 0,
      size1 = 1,
      wide = 1,
      turn = 0,
      g0 = 0,
      a0 = 0,
      f0 = 440 * 2 ** ((note - 69) / 12),
      lipHz = 900,
      dull = 0,
      lip = 0,
      lip2 = 0,
      air = 0,
      before = 0;
    for (let i = 0; i < N; i++) {
      const t = i * dt - LEAD;
      // a syllable begins a little early, so its vowel lands on the beat
      while (k < L.length - 1 && t >= L[k + 1].t - on[k + 1].secs * 0.8) k++;
      const s = L[k],
        o1 = on[k],
        next = L[k + 1],
        from = s.t - o1.secs * 0.8,
        to = next && next.t - (s.t + s.d) < 0.07 ? next.t - on[k + 1].secs * 0.8 : s.t + s.d,
        joined = next && to !== s.t + s.d,
        dur = Math.max(0.08, to - from),
        u = t - from,
        p = clamp(u / dur, 0, 1);
      const shut = joined ? on[k + 1].hold : 0,
        up = o1.hold * ease(u / 0.035) + (1 - o1.hold) * ease((u - o1.secs * 0.55) / 0.055),
        down = joined ? ease((u - dur + 0.045) / 0.05) : ease((u - dur + Math.min(0.12, dur * 0.35)) / 0.2),
        a = 0.45 + s.v * 0.75;
      let g = u < 0 ? 0 : a * up * (0.9 + 0.12 * Math.sin(Math.PI * Math.min(1, p * 1.2))) * (1 - down * (1 - shut * 0.8));
      // the pitch has weight: it is pulled to the note, slides past it a little, and wanders
      const scoop = s.big && dur > 0.2 ? F.scoop * (1 - ease(u / 0.11)) : 0,
        fall = !joined && p > 0.8 ? -1.6 * F.loose * ease((p - 0.8) / 0.2) : 0,
        w = 1 / F.glide;
      speed += ((s.m - scoop + fall - note) * w * w - 1.6 * w * speed) * dt;
      note += speed * dt;
      drift += odd() * 0.035 - drift * 0.04;
      sag += (odd() * 0.5 - sag) * 0.12;
      const hold = ease((u - 0.28) / 0.35),
        f1 = 440 * 2 ** ((note + drift * F.loose - 69) / 12) * (1 + F.wave * hold * Math.sin(t * 6.283 * wob + sag)),
        low = !next ? ease((p - 0.7) / 0.3) * F.creak : 0;
      g *= 1 + sag * 0.08;
      const a1 = o1.puff * a * 0.34 * ease((u + 0.012) / 0.02) * (1 - ease((u - o1.secs * 0.45) / 0.05));
      // the tongue: heavier than the voice, and on its way to the next vowel only at the very end of a long note
      const late = Math.max(0.45, 1 - 0.14 / dur),
        V1 = VOWELS[p > late ? s.to : s.from],
        soon = joined && p > Math.max(0.72, 1 - 0.07 / dur) ? VOWELS[next.from] : V1,
        aim3 = o1.mouth && u < o1.secs * 0.6 ? o1.mouth : V1,
        open = F.mouth * (s.big ? 1 : 0.85);
      for (let j = 0; j < 5; j++) {
        let hz = [0, 0, 0, 3500, 4300][j];
        if (j < 3) {
          const aim = lerp(aim3[j], soon[j], 0.35),
            m = j ? aim : Math.max(260 + (aim - 260) * (0.4 + 0.6 * open), (f1 / V.size) * 0.95); // high notes open the mouth by themselves
          vel[j] += ((m - at[j]) * 5200 - vel[j] * 118) * dt;
          at[j] += vel[j] * dt;
          hz = Math.max(180, at[j]);
        }
        const bw = [80 + 70 * breath, 110, 160, 240, 320][j],
          r = Math.exp((-Math.PI * bw) / RATE),
          q = res[j];
        q[2] = -r * r;
        q[1] = 2 * r * Math.cos((6.283185 * Math.min(hz * V.size, 9000)) / RATE);
        q[0] = 1 - q[1] - q[2];
      }
      const lipTo = 420 + (4600 + F.push * 3500) * open * (u < o1.secs * 0.6 ? o1.hold : 1) * (0.55 + 0.45 * Math.min(1, g)),
        soft = 1 - Math.exp((-6.283 * (900 + (2400 + F.push * 3000) * g)) / RATE), // softly sung is rounder
        shutAt = 0.62 - F.push * 0.12; // a pressed voice closes sooner and rings harder
      for (let n = 0; n < STEP; n++) {
        const x = n / STEP,
          amp = g0 + (g - g0) * x;
        phase += ((f0 + (f1 - f0) * x) * wide) / RATE;
        if (phase >= 1) {
          phase -= 1;
          turn ^= 1;
          wide = 1 + odd() * (0.006 + gravel * 0.026 + low * 0.08); // every wave a little longer or shorter,
          size1 = 1 + odd() * (0.05 + gravel * 0.34) - (turn ? low * 0.5 + Math.max(0, gravel - 0.5) * 0.45 : 0); // and louder or softer
        }
        const flow =
            phase < 0.42
              ? 0.5 - 0.5 * Math.cos((Math.PI * phase) / 0.42)
              : phase < shutAt
                ? Math.cos((Math.PI * (phase - 0.42)) / (2 * (shutAt - 0.42)))
                : 0,
          hiss = rnd() * 2 - 1;
        dull += (flow * size1 - dull) * soft;
        air += (hiss - air) * 0.3;
        let y =
          (dull - before) * 12 * amp +
          air *
            (amp * (0.25 + flow) * (0.05 + V.breath * 0.12 + gravel * 0.1) * (0.3 + breath) + (a0 + (a1 - a0) * x) * 0.3) *
            0.5;
        before = dull;
        for (let j = 0; j < 5; j++) {
          const q = res[j],
            z = q[0] * y + q[1] * q[3] + q[2] * q[4];
          q[4] = q[3];
          q[3] = z;
          y = z;
        }
        lipHz += (lipTo - lipHz) * 0.002;
        const c = lipHz / (lipHz + RATE / 6.283);
        lip += (y - lip) * c;
        lip2 += (lip - lip2) * Math.min(1, c * 1.8);
        d[i * STEP + n] = lip2;
      }
      g0 = g;
      a0 = a1;
      f0 = f1;
    }
    // everybody equally loud before the mixing desk; the last hundredth of a second goes to nothing
    let sum = 0,
      count = 1,
      v2 = 0;
    for (let i = 0; i < d.length; i += 7) if (Math.abs(d[i]) > 1e-4) ((sum += d[i] * d[i]), count++);
    for (const n of L) v2 += n.v / L.length;
    const level = (0.16 * (0.45 + v2 * 0.75)) / (Math.sqrt(sum / count) || 1);
    for (let i = 0; i < d.length; i++) d[i] *= level * Math.min(1, (d.length - 1 - i) / 320);
    return d;
  }

  // ---- words when nobody has written any. Ordinary lives on old ships: no ground, no weather, no sky
  const VERSES = [
    "The kettle takes its time again\nThe heater knocks and then it's still\nI fold the blanket, count to ten\nThe same as always, and I will",
    "There's a light above the stairs\nThat's been dying since last year\nNobody fixes it, nobody cares\nWe walk around it, we're still here",
    "I patched the pipe with kitchen tape\nIt held a week, it's dripping now\nMy hands have learned the leaking shape\nWe carry on, I don't know how",
    "Morning shift and nobody talks\nCoffee tastes like yesterday\nI know the sound of all their walks\nI know what they're not going to say",
    "She left her coat behind the door\nI never moved it from the hook\nIt doesn't smell like her no more\nI only pass it, I don't look",
    "Somebody hums behind the wall\nA tune I nearly used to know\nI put my hand there, that is all\nAnd wait until I hear it go",
    "Rust on the railing, rust on the spoon\nRust in the water, rust in my name\nThey said they'd be here sometime soon\nThe door stays shut, it's all the same",
    "The number on my card ran low\nI traded shoes for half a meal\nI told my brother take it slow\nHe asked me what was even real",
  ];
  const CHORUSES = [
    "And it's all wearing down\nSlow, slow, slow\nIt's all wearing down\nAnd there's nowhere to go",
    "Leave the light on for me\nI'll be late, I'll be late\nLeave the light on for me\nSomebody has to wait",
    "Oh, we are still here\nStill here, still here\nHolding on to nothing\nYear after year",
    "Turn it up, let it break\nI don't care, I don't care\nEvery sound that I make\nGoes nowhere, nowhere",
    "Hold the wall, hold the wall\nIt's only the metal that's crying\nHold the wall, hold the wall\nWe are all so tired of trying",
  ];
  const BRIDGES = [
    "And nobody told us\nNobody told us at all",
    "Say my name, say it slow\nBefore I let it go",
    "One more day, one more day\nThat's what we always say",
  ];
  function words(r, chorusOnly) {
    const pick = (l, n) => {
      const pool = l.slice(),
        out = [];
      while (out.length < n && pool.length) out.push(pool.splice(Math.floor(r() * pool.length), 1)[0]);
      return out;
    };
    const [a, b, c] = pick(VERSES, 3),
      [h] = pick(CHORUSES, 1),
      [q] = pick(BRIDGES, 1);
    return chorusOnly ? `[Chorus]\n${h}` : `[Verse]\n${a}\n\n[Chorus]\n${h}\n\n[Verse]\n${b}\n\n[Bridge]\n${q}\n\n[Verse]\n${c}`;
  }

  const api = { VOICES, CAT, WAYS, VOWELS, spell, read, fit, phrase, words };
  if (typeof module !== "undefined") module.exports = api;
  else window.Singer = api;
}

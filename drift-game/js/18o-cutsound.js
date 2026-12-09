// ===== cutscene sound: the room, footsteps, voices and everything else a scene needs, worked out from its script =====
// A scene's sound is laid out all at once when it starts (cutSound), from the same clock as its pictures: boots ring on
// the deck plates for every step a walk takes, people babble in little voiced blips (an old-school "voice") while their
// subtitle shows, clothes and gear rustle when someone changes pose, doors hiss open as people reach them, and the deck
// hums, breathes through its vents and knocks in the distance. Everything sends into a big metal-room echo, and is
// panned and made quieter by where it happens as seen from the camera. The same layout plays live (AC) or renders
// offline into a .wav for tools/cutscene.js --mp4 (cutAudio).

// short sounds for scenes, in the same recipe form as the rest of SFX (02-audio)
Object.assign(SFX, {
  // cloth and webbing moving: a soft brush of noise
  rustle: nz => {
    const r = 0.8 + Math.random() * 0.4;
    nz(0.16, 2400 * r, 1100 * r, 0.05, "bandpass", 0.8);
    nz(0.09, 5200, 3000, 0.018, "highpass", 0.7, 0.05);
  },
  // buckles, plates and the gun on a strap knocking together
  gear: (nz, tone) => {
    const r = 0.9 + Math.random() * 0.2;
    tone("triangle", 1850 * r, 1800 * r, 0.09, 0.018);
    tone("triangle", 2950 * r, 2900 * r, 0.07, 0.01, 0.045);
    nz(0.05, 3400, 1800, 0.03, "bandpass", 2, 0.02);
  },
  // a sealed parcel: wrap crinkling, then a dull knock as it settles in the hands
  parcel: (nz, tone) => {
    for (let i = 0; i < 5; i++)
      nz(0.03, 6000 + Math.random() * 2500, 3500, 0.035, "highpass", 0.9, i * 0.035 + Math.random() * 0.02);
    tone("sine", 160, 90, 0.09, 0.09, 0.2);
    nz(0.07, 900, 300, 0.05, "lowpass", 0.7, 0.2);
  },
  // a deck door: a hiss of air, the latch clunk and the leaf grinding aside
  hatch: (nz, tone) => {
    nz(0.5, 3800, 900, 0.07, "bandpass", 0.9);
    tone("sine", 75, 40, 0.18, 0.2, 0.05);
    tone("square", 140, 110, 0.05, 0.03, 0.05);
    nz(0.55, 500, 260, 0.06, "bandpass", 4, 0.12);
  },
  // the title card: a slow deep swell under it
  swell: (nz, tone) => {
    tone("sine", 41, 38, 3, 0.22);
    tone("sine", 82, 77, 2.6, 0.05, 0.1);
    nz(2.4, 380, 120, 0.05, "lowpass", 0.7, 0.2);
  },
  // far away in the hull: a heavy knock, and the machine-hall boom it starts
  knock: (nz, tone) => {
    const r = 0.8 + Math.random() * 0.4;
    tone("sine", 58 * r, 30, 0.5, 0.18);
    tone("triangle", 210 * r, 200 * r, 0.6, 0.025, 0.01);
    tone("triangle", 590 * r, 575 * r, 0.4, 0.012, 0.01);
    nz(0.25, 700, 150, 0.06, "lowpass", 0.7);
  },
});

// a heavy boot on a big resonant metal floor (modelled on a reference recording): a short click on contact, a dull
// thump, then a dense rumble of partials between about 100 and 450 Hz that rings for over half a second, some low-mid
// clang above it, and hardly any highs
SFX.deck = (nz, tone, k) => {
  const m = k ? k[4] : "W",
    r = 0.98 + Math.random() * 0.04, // nearly the same each step: steady, not distracting
    loud = m === "S" ? 0.4 : m === "R" ? 1.2 : m === "L" ? 1.5 : 1,
    ring = m === "S" ? 0.5 : 1;
  nz(0.012, 5000, 2500, 0.06 * loud, "highpass", 0.7);
  tone("sine", 100 * r, 70, 0.12, 0.16 * loud);
  nz(0.35 * ring, 240 * r, 110, 0.12 * loud, "lowpass", 1.2);
  [104, 118, 130, 154, 178, 206, 264, 298, 360, 430].forEach((f, i) => {
    tone(i % 2 ? "triangle" : "sine", f * r, f * r * 0.98, (0.45 - i * 0.025) * ring, (0.035 * loud) / (1 + i * 0.18));
  });
  [690, 880, 1130].forEach((f, i) => tone("triangle", f * r, f * r * 0.99, 0.2 * ring, (0.006 * loud) / (i + 1), 0.005));
  nz(0.18 * ring, 900 * r, 500, 0.03 * loud, "bandpass", 1.2, 0.005);
};
for (const m of "WRSL") SFX["deck" + m] = SFX.deck;
// voices: how each kind of person babbles. f: the pitch, w: the wave, lp: how muffled, bp: a radio's narrow band
const VOICES = {
  high: { f: 235, w: "triangle", lp: 3800 },
  mid: { f: 165, w: "square", lp: 2600 },
  low: { f: 120, w: "square", lp: 2000 },
  deep: { f: 88, w: "sawtooth", lp: 1500 },
  muffled: { f: 175, w: "square", lp: 1100 }, // behind a face wrap
  radio: { f: 125, w: "sawtooth", lp: 2600, bp: 1300 }, // through a helmet
};
// who sounds like what, unless the cast line says "voice NAME"
const VOICE_OF = { you: "mid", pell: "high", quay: "muffled", dace: "radio", guard: "radio", heavy: "deep", look: "mid" };
// the vowel's ring (formant) for each letter, so the blips follow the words
const FORMANT = { a: 850, e: 1750, i: 2300, o: 600, u: 420, y: 2000 };
// a repeatable random number from a seed (the same line always babbles the same way)
const rnd01 = n => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

// the room's echo for scenes: early reflections off the plates, then a long metallic tail
function cutRoom(C) {
  const sr = C.sampleRate,
    n = (sr * 2.2) | 0,
    b = C.createBuffer(2, n, sr);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      d[i] = (Math.random() * 2 - 1) * Math.exp(-t * 3.1) * (0.6 + 0.4 * Math.sin(t * 2 * PI * (ch ? 431 : 377)) ** 2);
    }
    for (const [ms, g] of [
      [19, 0.7],
      [37, 0.5],
      [61, 0.45],
      [89, 0.3],
      [131, 0.22],
    ])
      d[((ms + ch * 7) * sr) / 1000] += g * (ch ? -1 : 1);
  }
  const cv = C.createConvolver(),
    g = C.createGain();
  cv.buffer = b;
  g.gain.value = 0.3;
  cv.connect(g);
  return { in: cv, out: g };
}
// where a sound at (x, y) sits for the camera at time t: { pan, v } (further off is quieter; behind a wall, more so)
function cutPlace(sc, t, x, y, z) {
  const c = camAt(sc, t),
    d = Math.hypot(x - c.x, y - c.y, z === undefined ? 0 : z - c.h),
    a = angDiff(c.a, Math.atan2(y - c.y, x - c.x));
  return {
    pan: clamp(Math.sin(a) * 0.8, -0.8, 0.8),
    v: clamp(1.8 / (d + 0.8), 0.12, 1) * (!sc.space && wallBetween(c.x, c.y, x, y) ? 0.45 : 1),
  };
}

// lay out all of a scene's sound on audio context C: scene time t plays at C time base + t; only what starts after
// "from" is played. Returns the master gain, so a skip can fade it out
function cutSound(sc, C, base, from = 0) {
  const master = C.createGain(),
    room = cutRoom(C),
    end = base + sc.dur + 0.6;
  master.connect(C.destination);
  room.out.connect(master);
  // the sound fades with the picture (never quite to nothing under black)
  for (let t = 0; t <= sc.dur; t += 0.1) {
    const f0 = sc.fades[0],
      fade = rampAt(sc.fades, t, f0 && f0.t0 === 0 && f0.to === 0 ? 1 : 0);
    master.gain.setValueAtTime(1 - 0.8 * fade, base + t);
  }
  const at = t => base + t,
    when = t => t >= from && t <= sc.dur;
  // a recipe from SFX, placed in the room
  const play = (k, t, x, y, v = 1) => {
    if (!when(t)) return;
    const p = x === undefined ? { pan: 0, v: 1 } : cutPlace(sc, t, x, y);
    sfx(k, v * p.v, { ctx: C, at: at(t), out: master, room: room.in, pan: p.pan });
  };
  cutAmbience(sc, C, master, room, base, from, end);
  // footsteps: one per step of the walk cycle, on metal; a turn scuffs; a pose change rustles (and clinks, in armour)
  for (const id of sc.order) {
    const a = sc.actors[id],
      armour = !!(a.look.helmet !== undefined || a.look.plates || a.look.gun);
    for (const c of a.cues) {
      if (c.pts && a.ship) continue; // ships have their engines (cutEngine), not feet
      if (c.pts) {
        const v = c.len / (c.t1 - c.t0),
          n = Math.floor(c.len * CUT_STEP),
          k = c.mode === "run" ? "deckR" : c.mode === "sneak" ? "deckS" : "deckW";
        for (let i = 1; i <= n; i++) {
          const t = c.t0 + i / (CUT_STEP * v),
            s = actorAt(sc, id, t);
          play(k, t, s.x, s.y, 0.45);
          if (armour && i % 2) play("gear", t + 0.03, s.x, s.y, 0.3);
        }
        const s = actorAt(sc, id, c.t1);
        play("deckS", c.t1 + 0.05, s.x, s.y, 0.4); // feet coming together
      } else if (c.d && c.t0 > 0) {
        const s = actorAt(sc, id, c.t1);
        if (Math.abs(angDiff(c.from, s.fa)) > 0.6) play("step", c.t0 + 0.05, s.x, s.y, 0.35);
      } else if (c.pose) {
        const s = actorAt(sc, id, c.t0);
        play("rustle", c.t0, s.x, s.y, 0.6);
        if (armour) play("gear", c.t0 + 0.06, s.x, s.y);
        if (c.pose === "parcel") play("parcel", c.t0 + 0.05, s.x, s.y);
        if (c.back) play("rustle", c.t1, s.x, s.y, 0.7);
      }
    }
  }
  for (const id of sc.order) if (sc.actors[id].ship) cutEngine(sc, C, id, master, room, base, from);
  // voices
  for (const q of sc.says) cutVoice(sc, C, q, master, room, base, from);
  // doors that open during the scene
  const shut = {};
  for (let t = 0; t <= sc.dur; t += 0.05) {
    cutDoors(sc, t);
    for (const k in DOORS) {
      const d = DOORS[k];
      if (d.open > 0 && shut[k] !== false && t > 0) play("hatch", t, d.x + 0.5, d.y + 0.5, 0.6);
      shut[k] = d.open === 0;
    }
  }
  // title cards swell; the script's own sounds
  for (const ti of sc.titles) play("swell", ti.t0, undefined, undefined, 0.5);
  for (const f of sc.fire) if (f.sfx && SFX[f.sfx]) play(f.sfx, f.t, undefined, undefined, f.vol);
  return master;
}
// one line of speech as babble: a short voiced blip per syllable, its ring following the vowel, pausing at commas and
// full stops, rising at a question. Fitted into the time the subtitle shows
function cutVoice(sc, C, q, master, room, base, from) {
  const a = sc.actors[q.who],
    V = VOICES[a.voice] || VOICES.mid,
    words = q.text.split(/\s+/).filter(Boolean),
    seed = [...q.text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 9973, 7),
    syl = [];
  let t = 0;
  words.forEach((w, wi) => {
    const groups = w.toLowerCase().match(/[aeiouy]+/g) || ["a"];
    groups.forEach((g, gi) => {
      syl.push({ t, vowel: g[0], last: wi === words.length - 1 && gi === groups.length - 1, q: /\?$/.test(w) });
      t += 0.1 + rnd01(seed + syl.length) * 0.03;
    });
    t += /[.!?]$/.test(w) ? 0.3 : /[,;:]$/.test(w) ? 0.18 : 0.04;
  });
  const k = Math.min(1.25, (q.t1 - q.t0 - 0.25) / t);
  const s = actorAt(sc, q.who, (q.t0 + q.t1) / 2),
    p = cutPlace(sc, (q.t0 + q.t1) / 2, s.x, s.y),
    pan = C.createStereoPanner(),
    lp = C.createBiquadFilter(),
    out = C.createGain();
  pan.pan.value = p.pan;
  lp.type = "lowpass";
  lp.frequency.value = V.lp;
  out.gain.value = 0.8 * p.v;
  lp.connect(out);
  out.connect(pan);
  pan.connect(master);
  out.connect(room.in);
  let tail = lp;
  if (V.bp) {
    // a helmet radio: narrow band, a little crackle at the start
    const bp = C.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = V.bp;
    bp.Q.value = 1.4;
    bp.connect(lp);
    tail = bp;
    if (q.t0 >= from) sfx("thrust", 0.25 * p.v, { ctx: C, at: base + q.t0, out: master, room: room.in, pan: p.pan });
  }
  syl.forEach((y, i) => {
    const ts = q.t0 + 0.05 + y.t * k;
    if (ts < from || ts > q.t1) return;
    const st = base + ts,
      dur = 0.07 + rnd01(seed + i * 3) * 0.03,
      f = V.f * (1 + (rnd01(seed + i) - 0.5) * 0.28) * (y.q && y.last ? 1.3 : y.last ? 0.88 : 1),
      o = C.createOscillator(),
      fm = C.createBiquadFilter(),
      g = C.createGain();
    o.type = V.w;
    o.frequency.setValueAtTime(f, st);
    o.frequency.exponentialRampToValueAtTime(f * (y.q && y.last ? 1.15 : 0.93), st + dur);
    fm.type = "peaking";
    fm.frequency.value = FORMANT[y.vowel] || 900;
    fm.Q.value = 3;
    fm.gain.value = 14;
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(0.3, st + 0.008);
    g.gain.setValueAtTime(0.3, st + dur * 0.55);
    g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
    o.connect(fm);
    fm.connect(g);
    g.connect(tail);
    o.start(st);
    o.stop(st + dur + 0.01);
  });
}
// the deck itself: a low hum, air in the vents, lamp buzz, knocks far off in the hull; "ambience market" adds the
// murmur of a crowd and the odd clink of trade; "ambience none" is silence
function cutAmbience(sc, C, master, room, base, from, end) {
  const kind = sc.ambience || (sc.space ? "space" : "deck");
  if (kind === "space") return cutSpaceAmbience(C, master, base + from, end);
  if (kind === "none") return;
  const s0 = base + from,
    bed = C.createGain();
  bed.gain.setValueAtTime(0.0001, s0);
  bed.gain.exponentialRampToValueAtTime(0.32, s0 + 1.2);
  bed.connect(master);
  const osc = (type, f, g, lp) => {
    const o = C.createOscillator(),
      gn = C.createGain();
    o.type = type;
    o.frequency.value = f;
    gn.gain.value = g;
    let n = o;
    if (lp) {
      n = C.createBiquadFilter();
      n.type = "lowpass";
      n.frequency.value = lp;
      o.connect(n);
    }
    n.connect(gn);
    gn.connect(bed);
    o.start(s0);
    o.stop(end);
  };
  osc("sine", 55, 0.05);
  osc("sine", 110, 0.018);
  osc("sawtooth", 55.4, 0.022, 160);
  osc("sine", 120, 0.003);
  osc("sine", 240, 0.0015);
  // the vents: looped noise through a soft band, breathing slowly
  const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const src = C.createBufferSource(),
    bp = C.createBiquadFilter(),
    vg = C.createGain(),
    lfo = C.createOscillator(),
    lg = C.createGain();
  src.buffer = nb;
  src.loop = true;
  bp.type = "bandpass";
  bp.frequency.value = 650;
  bp.Q.value = 0.6;
  vg.gain.value = 0.045;
  lfo.frequency.value = 0.13;
  lg.gain.value = 0.018;
  lfo.connect(lg);
  lg.connect(vg.gain);
  src.connect(bp);
  bp.connect(vg);
  vg.connect(bed);
  src.start(s0);
  src.stop(end);
  lfo.start(s0);
  lfo.stop(end);
  // far knocks and clanks in the hull, mostly echo
  const far = C.createGain();
  far.gain.value = 1.4;
  far.connect(bed);
  const dist = { ctx: C, out: far, room: room.in };
  for (let t = 1.5 + rnd01(3) * 2, i = 0; t < sc.dur; t += 3 + rnd01(i++) * 4)
    if (t >= from) sfx(i % 3 === 1 ? "clankL" : "knock", 0.5, { ...dist, at: base + t, pan: rnd01(i + 50) * 1.4 - 0.7 });
  if (kind !== "market") return;
  // the crowd: blips of far-off talk behind a low filter, now and then a clink from a stall
  const crowd = C.createBiquadFilter(),
    cg = C.createGain();
  crowd.type = "lowpass";
  crowd.frequency.value = 700;
  cg.gain.value = 1.2;
  crowd.connect(cg);
  cg.connect(bed);
  cg.connect(room.in);
  for (let t = 0.3, i = 0; t < sc.dur; i++) {
    const talker = i >> 4,
      burst = (i & 15) < 9; // each far voice says a few syllables, then a pause
    t += burst ? 0.11 + rnd01(i) * 0.06 : 0.05;
    if (!burst || t < from) continue;
    const st = base + t,
      f = 130 + rnd01(talker * 7) * 140,
      o = C.createOscillator(),
      g = C.createGain(),
      pn = C.createStereoPanner();
    o.type = "square";
    o.frequency.setValueAtTime(f * (1 + (rnd01(i * 5) - 0.5) * 0.25), st);
    g.gain.setValueAtTime(0.0001, st);
    g.gain.exponentialRampToValueAtTime(0.03, st + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, st + 0.08);
    pn.pan.value = rnd01(talker * 13) * 1.6 - 0.8;
    o.connect(g);
    g.connect(pn);
    pn.connect(crowd);
    o.start(st);
    o.stop(st + 0.09);
  }
  for (let t = 2 + rnd01(9) * 3, i = 0; t < sc.dur; t += 2.5 + rnd01(i++ + 90) * 4)
    if (t >= from) sfx(i % 2 ? "tink" : "gear", 0.18, { ...dist, at: base + t, pan: rnd01(i + 70) * 1.2 - 0.6 });
}

// live: start the scene's sound from where its clock is now
function cutSoundStart() {
  try {
    AC = AC || new AudioContext();
    sfx("tink", 0); // makes sure the shared noise buffer exists
    CUT.snd = cutSound(CUT.sc, AC, AC.currentTime - CUT.t + 0.05, CUT.t);
  } catch (e) {}
}
// live: fade the scene's sound out (when it ends or is skipped)
function cutSoundStop() {
  const m = CUT.snd;
  if (!m) return;
  CUT.snd = null;
  m.gain.cancelScheduledValues(AC.currentTime);
  m.gain.setValueAtTime(m.gain.value, AC.currentTime);
  m.gain.linearRampToValueAtTime(0, AC.currentTime + 0.4);
  setTimeout(() => m.disconnect(), 600);
}
// offline: the whole scene's sound as a 16-bit stereo .wav, base64 (tools/cutscene.js puts it under the mp4)
async function cutAudio(name) {
  AC = AC || new AudioContext();
  sfx("tink", 0);
  const sc = compileScene(name),
    sr = 44100,
    C = new OfflineAudioContext(2, Math.ceil((sc.dur + 0.6) * sr), sr);
  cutSound(sc, C, 0, 0);
  const buf = await C.startRendering(),
    L = buf.getChannelData(0),
    R = buf.getChannelData(1),
    n = L.length,
    v = new DataView(new ArrayBuffer(44 + n * 4));
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const gain = peak > 0.6 ? 0.6 / peak : 1; // leaves headroom: a calm level, not pushed loud
  const str = (o, s) => [...s].forEach((ch, i) => v.setUint8(o + i, ch.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + n * 4, true);
  str(8, "WAVEfmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 2, true);
  v.setUint32(24, sr, true);
  v.setUint32(28, sr * 4, true);
  v.setUint16(32, 4, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, n * 4, true);
  for (let i = 0; i < n; i++) {
    v.setInt16(44 + i * 4, clamp(L[i] * gain, -1, 1) * 32767, true);
    v.setInt16(46 + i * 4, clamp(R[i] * gain, -1, 1) * 32767, true);
  }
  let bin = "";
  const u = new Uint8Array(v.buffer);
  for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768));
  return btoa(bin);
}

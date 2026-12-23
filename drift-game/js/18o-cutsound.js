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
  // a ship's gun in space: a hard electric crack dropping in pitch, and a hiss
  shipfire: (nz, tone) => {
    const r = 0.9 + Math.random() * 0.2;
    tone("square", 1400 * r, 180 * r, 0.12, 0.05);
    tone("sawtooth", 620 * r, 90, 0.16, 0.04);
    nz(0.08, 5000, 1500, 0.06, "bandpass", 1.2);
  },
  // a bolt striking plate: a bright clang, a crackle of sparks
  shiphit: (nz, tone) => {
    const r = 0.9 + Math.random() * 0.2;
    tone("triangle", 980 * r, 900 * r, 0.25, 0.05);
    tone("triangle", 1530 * r, 1490 * r, 0.18, 0.03, 0.01);
    tone("sine", 140, 70, 0.2, 0.12);
    for (let i = 0; i < 5; i++) nz(0.03, 7000, 4000, 0.04, "highpass", 0.8, 0.03 + i * 0.04 + Math.random() * 0.03);
  },
  // flak bursting near: a sharp crack and a short boom
  flak: (nz, tone) => {
    nz(0.05, 3000, 900, 0.12, "bandpass", 0.8);
    tone("sine", 90, 38, 0.5, 0.22);
    nz(0.5, 600, 120, 0.1, "lowpass", 0.7, 0.02);
  },
  // a ship's part blowing out: a crack, a deep boom that rolls on, the fire's roar, pieces rattling off
  shipblast: (nz, tone) => {
    nz(0.06, 6000, 1200, 0.2, "bandpass", 0.7);
    tone("sine", 70, 24, 1.6, 0.6);
    tone("sine", 46, 22, 2, 0.35, 0.05);
    nz(0.65, 900, 90, 0.42, "lowpass", 0.8, 0.01);
    nz(0.65, 420, 70, 0.2, "lowpass", 0.8, 0.5);
    nz(0.6, 2200, 600, 0.05, "bandpass", 0.6, 0.15);
    for (let i = 0; i < 6; i++) tone("triangle", 1800 + Math.random() * 1600, 1500, 0.12, 0.012, 0.25 + Math.random() * 0.9);
  },
  // a ship going dead: its engines' whine falling away, a last clunk, then nothing
  powerdown: (nz, tone) => {
    tone("sawtooth", 240, 30, 2.2, 0.07);
    tone("sine", 480, 55, 1.8, 0.04);
    tone("sine", 60, 30, 0.4, 0.2, 1.6);
    nz(0.4, 500, 120, 0.06, "lowpass", 2, 1.6);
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
  if (sc.music) cutMusic(sc, C, master, room, base, from, end);
  // footsteps: one per step of the walk cycle, on metal; a turn scuffs; a pose change rustles (and clinks, in armour)
  for (const id of sc.order) {
    const a = sc.actors[id],
      armour = !!(a.look.helmet !== undefined || a.look.plates || a.look.gun);
    for (const c of a.cues) {
      if (c.pts && a.ship) continue; // ships have their engines (cutEngine), not feet
      if (a.prop) {
        // a thing: its wrapping crinkles when it's taken up, set down or slid, and it knocks down on what it's set on
        const s = actorAt(sc, id, c.t0);
        if (c.pts || c.with || c.drop) play("parcel", c.t0, s.x, s.y, 0.7);
        if (c.drop) play("knock", c.t0 + 0.02, s.x, s.y, 0.25);
        continue;
      }
      if (c.pts) {
        const v = c.len / (c.t1 - c.t0),
          G = cueGait(c, actorAt(sc, id, c.t0).size || 1, cueLoad(sc.actors[id], c)),
          k = c.mode === "run" ? "deckR" : c.mode === "sneak" ? "deckS" : "deckW";
        for (let i = 1; i <= G.n; i++) {
          const t = c.t0 + ((i - G.rest) * G.len) / v,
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
  for (const id of sc.order)
    if (sc.actors[id].ship && sc.actors[id].look.eng.length) cutEngine(sc, C, id, master, room, base, from);
  // a fight out in space (18s): far off still heard, as games have it
  cutFightSound(sc, (k, t, x, y, z, v) => {
    if (!when(t)) return;
    const c = camAt(sc, t),
      p = cutPlace(sc, t, x, y, z);
    sfx(k, v * clamp(14 / (Math.hypot(x - c.x, y - c.y, z - c.h) + 8), 0.12, 1), {
      ctx: C,
      at: at(t),
      out: master,
      room: room.in,
      pan: p.pan,
    });
  });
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
  stageSound(sc, play); // hits, sparks, breaches, falls (18r)
  return master;
}
// one line of speech as mumble speech (02c-mumble), fitted into the time the subtitle shows and placed where the
// speaker stands
function cutVoice(sc, C, q, master, room, base, from) {
  const a = sc.actors[q.who],
    V = voiceFor({ voice: a.voice, name: a.name }),
    len = mumblePlan(q.text, V).len,
    s = actorAt(sc, q.who, (q.t0 + q.t1) / 2),
    p = cutPlace(sc, (q.t0 + q.t1) / 2, s.x, s.y),
    pan = C.createStereoPanner(),
    out = C.createGain();
  if (q.t1 < from) return;
  pan.pan.value = p.pan;
  out.gain.value = 1.1 * p.v;
  out.connect(pan);
  pan.connect(master);
  out.connect(room.in);
  mumble(C, q.text, V, base + q.t0 + 0.05, out, { scale: Math.min(1.25, (q.t1 - q.t0 - 0.25) / len), from: base + from });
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
  bed.gain.exponentialRampToValueAtTime(kind === "club" ? 0.16 : 0.32, s0 + 1.2); // a club's music covers the hum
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
  if (kind !== "market" && kind !== "club") return;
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

// tunes a band can play in a scene (music NAME at X Y): its tempo, a loop of bars (each a chord for the keys and a
// walking bass line, as note numbers, 69 is A 440) and the horn's phrases (note:beats, 0 a rest; | between bars), looping too
const TUNES = {
  // slow and smoky, in a minor key: keys comping soft chords, a walking bass, brushes, a horn taking its time
  smoky: {
    bpm: 66,
    bars: [
      { keys: [53, 57, 60, 64], bass: [38, 41, 45, 44] },
      { keys: [53, 59, 64, 69], bass: [43, 47, 45, 44] },
      { keys: [52, 55, 59, 62], bass: [36, 40, 43, 45] },
      { keys: [55, 61, 65, 70], bass: [45, 43, 41, 39] },
    ],
    horn: "0:1 69:1 72:1 74:1 | 77:2.5 76:.5 74:1 | 76:3 0:1 | 0:1 73:1 74:.5 76:.5 70:1 | 69:4 | 0:2 71:1 74:1 | 79:2 77:1 76:1 | 73:2 69:2",
  },
  // one tired horn alone: slow, low, long breaths between a few notes (no keys, bass or brushes: `bars` is empty)
  tired: {
    bpm: 44,
    bars: [],
    lead: 0,
    horn: "0:2 62:2.5 65:1.5 | 64:3 0:3 | 0:1 65:1 62:1 60:1.5 | 62:5 0:3 | 0:2 57:2 60:2 | 58:3.5 57:.5 55:4 | 0:4",
  },
};
// the band in a scene playing its tune from where it stands: keys, bass, brushes and horn, placed for the camera (a
// little quieter while someone talks)
function cutMusic(sc, C, master, room, base, from, end) {
  const T = TUNES[sc.music.tune],
    band = C.createGain(),
    pan = C.createStereoPanner();
  band.connect(pan);
  pan.connect(master);
  band.connect(room.in);
  for (let t = from; t <= sc.dur; t += 0.25) {
    const p = cutPlace(sc, t, sc.music.x, sc.music.y),
      talk = sc.says.some(q => t >= q.t0 - 0.2 && t < q.t1 + 0.2) ? 0.6 : 1;
    band.gain.setValueAtTime(0.9 * p.v * talk, base + t);
    pan.pan.setValueAtTime(p.pan * 0.7, base + t);
  }
  tuneVoices(T, C, band, base, from, sc.dur, end);
}
// the notes of a tune laid on audio context C into `band`: tune time t plays at C time base + t, from `from` to `dur`;
// the horn starts after T.lead seconds (a bar, unless the tune says)
function tuneVoices(T, C, band, base, from, dur, end) {
  const beat = 60 / T.bpm,
    s0 = base + from,
    sc = { dur };
  const hz = m => 440 * 2 ** ((m - 69) / 12),
    noise = C.createBuffer(1, C.sampleRate, C.sampleRate);
  noise.getChannelData(0).forEach((v, i, d) => (d[i] = Math.random() * 2 - 1));
  // one voice: an oscillator (or noise) through a filter and a gain shaped by env [[time, level], ...] from t
  const voice = (type, f, t, env, g, lp, q = 0.7) => {
    const at = base + t;
    if (at < s0 || t > sc.dur) return null;
    const src = type === "noise" ? C.createBufferSource() : C.createOscillator(),
      fl = C.createBiquadFilter(),
      gn = C.createGain();
    if (type === "noise") src.buffer = noise;
    else ((src.type = type), (src.frequency.value = f));
    fl.type = type === "noise" ? "bandpass" : "lowpass";
    fl.frequency.value = lp;
    fl.Q.value = q;
    gn.gain.setValueAtTime(0.0001, at);
    for (const [u, v] of env) gn.gain.exponentialRampToValueAtTime(Math.max(0.0001, v * g), at + u);
    src.connect(fl);
    fl.connect(gn);
    gn.connect(band);
    src.start(at);
    src.stop(Math.min(end, at + env[env.length - 1][0] + 0.05));
    return src;
  };
  const barLen = beat * 4;
  for (let b = 0, t0 = 0; T.bars.length && t0 < sc.dur; b++, t0 += barLen) {
    const bar = T.bars[b % T.bars.length];
    // the keys: the chord on one, again softer on the and of two, like an old electric piano (a tine over a sine)
    for (const [k, v] of [
      [0, 1],
      [2.5, 0.55],
    ])
      bar.keys.forEach((m, i) => {
        const t = t0 + k * beat + i * 0.012;
        voice(
          "sine",
          hz(m),
          t,
          [
            [0.01, 1],
            [0.4, 0.45],
            [2.2, 0.001],
          ],
          0.038 * v,
          3000,
        );
        voice(
          "sine",
          hz(m) * 2.002,
          t,
          [
            [0.005, 1],
            [0.25, 0.1],
            [0.9, 0.001],
          ],
          0.008 * v,
          4000,
        );
      });
    // the bass walks a note a beat, plucked
    bar.bass.forEach((m, i) => {
      const t = t0 + i * beat;
      voice(
        "triangle",
        hz(m),
        t,
        [
          [0.012, 1],
          [0.25, 0.4],
          [beat * 0.95, 0.001],
        ],
        0.13,
        650,
      );
      voice(
        "sine",
        hz(m),
        t,
        [
          [0.012, 1],
          [beat * 0.9, 0.001],
        ],
        0.1,
        400,
      );
    });
    // brushes: a swish round each beat, a light slap on two and four
    for (let i = 0; i < 4; i++) {
      voice(
        "noise",
        0,
        t0 + i * beat - 0.06,
        [
          [0.08, 1],
          [0.32, 0.001],
        ],
        0.022,
        4200,
        0.6,
      );
      if (i % 2)
        voice(
          "noise",
          0,
          t0 + i * beat,
          [
            [0.004, 1],
            [0.1, 0.001],
          ],
          0.03,
          2600,
          1,
        );
    }
  }
  // the horn: a breathy reed through a soft filter, swelling in, a slow vibrato once the note settles
  const horn = T.horn.split(/[\s|]+/).map(w => w.split(":").map(Number)),
    loop = horn.reduce((n, h) => n + h[1], 0) * beat;
  for (let t1 = T.lead ?? barLen; t1 < sc.dur; t1 += loop) {
    let t = t1;
    for (const [m, n] of horn) {
      const d = n * beat;
      if (m) {
        const env = [
          [0.08, 0.8],
          [0.25, 1],
          [Math.max(0.3, d - 0.12), 0.8],
          [d + 0.1, 0.001],
        ];
        for (const det of [1, 1.004]) {
          const o = voice("sawtooth", hz(m) * det, t, env, 0.03, 1300, 1.2);
          if (o && d > 0.6) {
            const lfo = C.createOscillator(),
              lg = C.createGain();
            lfo.frequency.value = 5.2;
            lg.gain.setValueAtTime(0, base + t);
            lg.gain.linearRampToValueAtTime(hz(m) * 0.008, base + t + Math.min(0.5, d * 0.6));
            lfo.connect(lg);
            lg.connect(o.frequency);
            lfo.start(base + t);
            lfo.stop(Math.min(end, base + t + d + 0.2));
          }
        }
        voice("noise", 0, t, env, 0.012, 1600, 1.5); // breath in the reed
      }
      t += d;
    }
  }
}

// life music: a life scene's `music TUNE at X Y [vol V] [muffled]` loops the tune from that spot for as long as the scene runs,
// laid a loop at a time a few seconds ahead. Louder near the spot, panned by where it is from you, dull behind a wall (or always, `muffled`)
function tuneLoopLen(T) {
  return T.horn.split(/[\s|]+/).reduce((n, w) => n + +w.split(":")[1], 0) * (60 / T.bpm) + (T.lead ?? 240 / T.bpm);
}
// one life scene's music for this frame: start it, keep it scheduled, set its volume, pan and dullness
function lifeMusic(L, on) {
  const M = L.sc.music;
  if (!M) return;
  if (!on) return void (L.mus && lifeMusicStop(L));
  try {
    AC = AC || new AudioContext();
    sfx("tink", 0);
    const T = TUNES[M.tune];
    if (!L.mus) {
      const band = AC.createGain(),
        lp = AC.createBiquadFilter(),
        pan = AC.createStereoPanner();
      lp.type = "lowpass";
      band.connect(lp);
      lp.connect(pan);
      pan.connect(AC.destination);
      band.gain.value = 0;
      L.mus = { band, lp, pan, next: AC.currentTime + 0.2, loops: 0 };
    }
    const m = L.mus,
      len = tuneLoopLen(T);
    while (m.next < AC.currentTime + 3) {
      tuneVoices(T, AC, m.band, m.next, 0, len, m.next + len + 2.5);
      m.next += len;
      m.loops++;
    }
    const d = Math.hypot(M.x - P.x, M.y - P.y),
      behind = M.muffled || wallBetween(P.x, P.y, M.x, M.y),
      v = M.vol * clamp(2.4 / (d + 1.4), 0.04, 1) * (behind ? 0.5 : 1) * (d > 22 ? 0 : 1) * lifeHush(L);
    m.vol = v;
    m.band.gain.setTargetAtTime(v * 0.9, AC.currentTime, 0.15);
    m.lp.frequency.setTargetAtTime(behind ? 420 : 5000, AC.currentTime, 0.2);
    m.pan.pan.setTargetAtTime(
      clamp(Math.sin(angDiff(P.a, Math.atan2(M.y - P.y, M.x - P.x))) * 0.7, -0.7, 0.7),
      AC.currentTime,
      0.1,
    );
  } catch (e) {}
}
// stop a life scene's music: fade out (the notes already laid are cut by it)
function lifeMusicStop(L) {
  const m = L.mus;
  L.mus = null;
  if (!m) return;
  m.band.gain.cancelScheduledValues(AC.currentTime);
  m.band.gain.setTargetAtTime(0, AC.currentTime, 0.1);
  setTimeout(() => m.pan.disconnect(), 800);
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

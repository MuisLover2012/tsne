// ===== audio =====
let AC;
// layered weapon sounds: filtered noise for the crack and tail, a low sine for the thump
let NOISE = null; // white noise every burst is filtered from
// the room's echo and tone now come from where you are (02b-acoustics: ROOMS, roomBus); the steel hull is the old echo
// each sound effect: a recipe of noise bursts (nz) and tones; k is the name it was played by
const SFX = {
  sgun: (nz, tone) => {
    nz(0.07, 3200, 420, 0.28);
    tone("sine", 120, 40, 0.09, 0.3);
    tone("square", 1700, 600, 0.018, 0.04);
    nz(0.12, 900, 200, 0.05, "lowpass", 0.7, 0.02);
  },
  gun: (nz, tone) => {
    nz(0.16, 7000, 500, 0.55);
    tone("sine", 160, 36, 0.2, 0.6);
    tone("square", 2600, 900, 0.025, 0.07);
    nz(0.55, 1100, 160, 0.12, "lowpass", 0.7, 0.04);
  },
  gunL: (nz, tone) => {
    // light: a sharp, short crack
    nz(0.09, 8000, 900, 0.45);
    tone("sine", 220, 60, 0.1, 0.35);
    tone("square", 3200, 1200, 0.02, 0.06);
    nz(0.3, 1600, 250, 0.08, "lowpass", 0.7, 0.03);
  },
  gunH: (nz, tone) => {
    // heavy: a deep boom with a long tail
    nz(0.22, 5000, 250, 0.7);
    tone("sine", 110, 28, 0.35, 0.85);
    tone("square", 1800, 500, 0.03, 0.08);
    nz(0.9, 800, 90, 0.18, "lowpass", 0.7, 0.05);
  },
  gunE: (nz, tone) => {
    // energy: a zap that falls, with a hum
    tone("sawtooth", 1900, 180, 0.14, 0.16);
    tone("sine", 600, 90, 0.18, 0.3);
    nz(0.08, 6000, 2000, 0.2, "bandpass", 3);
  },
  hitb: (nz, tone) => {
    tone("square", 240, 70, 0.09, 0.12);
    nz(0.07, 1800, 400, 0.25, "bandpass", 2);
  },
  head: (nz, tone) => {
    tone("triangle", 2000, 1550, 0.14, 0.13);
    tone("sine", 320, 80, 0.12, 0.25);
  },
  kill: (nz, tone) => {
    tone("sine", 200, 38, 0.35, 0.4);
    nz(0.3, 1400, 150, 0.25);
    tone("triangle", 1500, 1100, 0.18, 0.07, 0.05);
  },
  ric: (nz, tone) => {
    nz(0.09, 4500, 1500, 0.14, "bandpass", 4);
    tone("sine", 2400 + Math.random() * 1800, 700, 0.14, 0.03);
  },
  tink: (nz, tone) => {
    tone("triangle", 3300, 2900, 0.06, 0.05);
    tone("triangle", 4100, 3800, 0.04, 0.03, 0.05);
  },
  reload: (nz, tone) => {
    tone("square", 900, 500, 0.03, 0.08, 0.08);
    nz(0.05, 3000, 800, 0.2, "bandpass", 3, 0.45);
    tone("square", 1300, 600, 0.05, 0.12, 1.0);
  },
  empty: (nz, tone) => {
    tone("square", 1500, 800, 0.025, 0.09);
  },
  dash: (nz, tone) => {
    nz(0.3, 500, 2600, 0.22, "bandpass", 1.2);
  },
  slide: (nz, tone) => {
    nz(0.65, 1500, 250, 0.14, "bandpass", 0.8);
  },
  whiz: (nz, tone) => {
    tone("sine", 2000, 500, 0.18, 0.06);
  },
  clank: (nz, tone, k, taps = STEP_ECHO) => {
    // a boot on a metal deck, dull rather than sharp: a heel thud, a low short ring of the plate (partials that don't
    // line up, like real metal), a muffled scuff of the sole and, running, the grating rattling; then the steel hall
    // throws it back (taps: the room's boot echo, 02b-acoustics; each echo later, quieter and duller). W walk, R run, S crouched, L landing.
    // Each step is pitched apart from the last (stepPitch), so a walk never sounds like one sample on repeat
    const m = k[5],
      r = stepPitch(),
      f = (m === "L" ? 190 : m === "R" ? 250 : 270) * r,
      loud = m === "S" ? 0.21 : m === "L" ? 0.78 : m === "R" ? 0.53 : 0.39,
      hit = (g, at, dull) => {
        tone("sine", 85 * r, 38, m === "L" ? 0.2 : 0.1, 0.3 * loud * g, at);
        nz(0.07, 900 * r * dull, 240, 0.09 * loud * g, "lowpass", 0.7, at);
        [1, 2.76 * (0.97 + Math.random() * 0.06)].forEach((h, i) => {
          if (m === "S" && i > 0) return;
          tone("sine", f * h, f * h * 0.985, (m === "L" ? 0.3 : 0.13) / (i + 1), (0.03 * loud * g * dull) / (i + 1), at);
        });
      };
    hit(1, 0, 1);
    nz(0.035, 1500 * r, 500, 0.04 * loud, "lowpass", 0.7);
    if (m === "R" || m === "L") nz(0.12, 1100 * r, 600, 0.03 * loud, "bandpass", 5, 0.025);
    taps.forEach(([at, g]) => hit(g, at, 0.55));
  },
  step: (nz, tone) => {
    const r = 0.85 + Math.random() * 0.3;
    nz(0.06, 2600 * r, 700 * r, 0.16, "bandpass", 1.4);
    tone("sine", 95 * r, 45, 0.08, 0.22);
    nz(0.04, 5200, 2500, 0.05, "highpass", 0.7, 0.03);
  },
  egun: (nz, tone) => {
    nz(0.12, 4200, 380, 0.45, "bandpass", 0.9);
    tone("sawtooth", 880, 140, 0.13, 0.12);
    tone("sine", 140, 40, 0.16, 0.35);
    nz(0.4, 900, 140, 0.1, "lowpass", 0.7, 0.05);
  },
  impact: (nz, tone) => {
    nz(0.08, 3000, 600, 0.3, "bandpass", 2);
    tone("square", 600 + Math.random() * 400, 180, 0.06, 0.05);
  },
  glass: (nz, tone) => {
    // a lamp shot out: a sharp crack, falling shards, the hum dying
    nz(0.08, 6000, 2500, 0.3, "highpass", 1);
    for (let i = 0; i < 5; i++) tone("triangle", 2600 + Math.random() * 2400, 1800, 0.07, 0.05, 0.05 + i * 0.05);
    tone("sawtooth", 120, 40, 0.5, 0.05);
  },
  throw: (nz, tone) => {
    nz(0.16, 700, 2200, 0.16, "bandpass", 1.4);
  },
  clatter: (nz, tone) => {
    // a noise-maker hitting the deck: metal on metal, a few bounces
    for (let i = 0; i < 3; i++) {
      tone("square", 900 + Math.random() * 600, 500, 0.05, 0.08 / (i + 1), i * 0.09);
      nz(0.05, 3500, 1200, 0.18 / (i + 1), "bandpass", 3, i * 0.09);
    }
  },
  vault: (nz, tone) => {
    nz(0.22, 300, 1400, 0.16, "bandpass", 1);
    tone("sine", 110, 60, 0.12, 0.2, 0.3);
  },
  takedown: (nz, tone) => {
    nz(0.12, 900, 120, 0.5, "lowpass", 0.9);
    tone("sine", 120, 35, 0.25, 0.5);
    nz(0.06, 2500, 800, 0.25, "bandpass", 2, 0.12);
    tone("sine", 90, 30, 0.3, 0.3, 0.14);
  },
  // a thin high ringing in the ears after a blast (it is not dimmed with the rest, see SOUND_DIM)
  ring: (nz, tone) => {
    tone("sine", 3300, 3150, 3.2, 0.04);
    tone("sine", 4150, 4050, 2.4, 0.012);
  },
  alert: (nz, tone) => {
    tone("square", 520, 520, 0.09, 0.1);
    tone("square", 780, 780, 0.14, 0.1, 0.11);
    nz(0.3, 1600, 400, 0.08, "bandpass", 1.5);
  },
  sus: (nz, tone) => {
    tone("triangle", 440, 520, 0.18, 0.07);
  },
  heart: (nz, tone) => {
    tone("sine", 62, 40, 0.12, 0.5);
    tone("sine", 58, 36, 0.14, 0.38, 0.2);
  },
};
// the airlock cycling (air rushing), and a suit jet as you hear it through the suit
SFX.hiss = nz => {
  nz(1.4, 5000, 600, 0.22, "bandpass", 0.6);
  nz(0.5, 900, 200, 0.12, "lowpass", 0.7, 0.9);
};
SFX.thrust = nz => nz(0.09, 2400, 1400, 0.08, "bandpass", 1.2);
// the steel hall's echo of a footstep: [delay in seconds, loudness] (scenes use it; live, each room has its own, ROOMS)
// how loud every sound is (0..1): pulled down while you are stunned by a blast (18z-ambush)
let SOUND_DIM = 1;
const STEP_ECHO = [
  [0.13, 0.32],
  [0.27, 0.16],
  [0.43, 0.07],
];
// a footstep's pitch: anywhere from 0.84 to 1.16, but always at least 0.06 from the step before
let STEP_R = 1;
function stepPitch() {
  let r;
  do r = 0.84 + Math.random() * 0.32;
  while (Math.abs(r - STEP_R) < 0.06);
  return (STEP_R = r);
}
for (const m of "WRSL") SFX["clank" + m] = SFX.clank; // clankW walk, clankR run, clankS crouched, clankL landing
// sounds out in the world (not UI cues): they take the room's tone and ring in its echo
const WORLD =
  /^(clank|grate|dirt|wood|mat|deck|gun|sgun|egun|hitb|kill|ric|impact|imp_|glass|clatter|takedown|vault|throw|dash|slide|reload|empty|knock|hatch|rustle|gear|whiz|zip|snap|splinter|crunch|vent|blast)/;
// footsteps lose their lowest rumble (two high-pass filters at this many Hz): the boot thud repeating every step, plus
// its echoes, made a constant low drone that hurt on headphones. The knock and scuff above it are left as they were
const STEP_HP = 130;
// o (optional): for cutscenes (18o) { ctx: another audio context, at: when, out: where it goes, room: an echo to send it
// to (wet sounds), pan: -1 left to 1 right }; or, live, { pos: [x, y] } for a sound that happens somewhere in the room:
// it's placed by where it is from you, quieter further off, and muffled behind walls (02b-acoustics: soundPlace)
function sfx(k, v = 1, o) {
  if (k !== "ring") v *= SOUND_DIM;
  try {
    AC = AC || new AudioContext();
    const live = !o || !!o.pos,
      C = (!live && o.ctx) || AC,
      t = !live && o.at !== undefined ? o.at : C.currentTime,
      world = WORLD.test(k),
      // live: the room you're in (02b-acoustics). In a scene: the scene's own echo, and the steel hall's boot taps
      bus = live && world ? roomBus(AC, roomNow()) : null,
      wet = world && (k.startsWith("clank") || k.startsWith("gun") || k.startsWith("deck") || !!bus),
      taps = bus ? bus.R.taps : STEP_ECHO,
      tailK = bus ? bus.R.tail : 1;
    let out = (!live && o.out) || (bus ? bus.in : C.destination),
      rev = live ? bus && bus.rev : o.room;
    if (!live && o.pan) {
      const pn = C.createStereoPanner();
      pn.pan.value = o.pan;
      pn.connect(out);
      out = pn;
    }
    if (live && o && o.pos) {
      const pl = soundPlace(o.pos[0], o.pos[1]);
      if (!pl) return; // too far off to hear, or nothing to carry it (vacuum)
      v *= pl.v;
      [out, rev] = placeChain(C, out, rev, pl);
    }
    if (/^(clank|grate|dirt|wood|mat)/.test(k)) [out, rev] = [highCut(C, out), rev && highCut(C, rev)];
    if (!NOISE) {
      NOISE = AC.createBuffer(1, (AC.sampleRate * 0.7) | 0, AC.sampleRate);
      const d = NOISE.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const nz = (dur, f0, f1, g, type = "lowpass", q = 0.7, at = 0) => {
      if (dur > 0.25) dur *= tailK; // long tails are part room: a dead room cuts them short, a hold draws them out
      const b = C.createBufferSource();
      b.buffer = NOISE;
      const f = C.createBiquadFilter();
      f.type = type;
      f.Q.value = q;
      f.frequency.setValueAtTime(f0, t + at);
      f.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      const gn = C.createGain();
      gn.gain.setValueAtTime(g * v, t + at);
      gn.gain.exponentialRampToValueAtTime(0.001, t + at + dur);
      b.connect(f);
      f.connect(gn);
      gn.connect(out);
      if (wet && rev) gn.connect(rev);
      b.start(t + at);
      b.stop(t + at + dur);
    };
    const tone = (type, f0, f1, dur, g, at = 0) => {
      if (dur > 0.25) dur *= tailK;
      const os = C.createOscillator(),
        gn = C.createGain();
      os.type = type;
      os.frequency.setValueAtTime(f0, t + at);
      os.frequency.exponentialRampToValueAtTime(f1, t + at + dur);
      gn.gain.setValueAtTime(g * v, t + at);
      gn.gain.exponentialRampToValueAtTime(0.001, t + at + dur);
      os.connect(gn);
      gn.connect(out);
      if (wet && rev) gn.connect(rev);
      os.start(t + at);
      os.stop(t + at + dur);
    };
    SFX[k]?.(nz, tone, k, taps);
    if (bus && /^(gun|sgun|egun)/.test(k)) gunReport(nz, tone, bus.R, k); // the shot ringing round the room (02b)
  } catch (e) {}
}
// a pair of high-pass filters at STEP_HP leading into dest: returns what to connect a sound to
function highCut(C, dest) {
  let to = dest;
  for (let i = 0; i < 2; i++) {
    const hp = C.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = STEP_HP;
    hp.Q.value = 0.6;
    hp.connect(to);
    to = hp;
  }
  return to;
}
const SND = {
  laser: ["sawtooth", 1100, 240, 0.14, 0.04],
  hit: ["square", 160, 60, 0.16, 0.08],
  boom: ["sawtooth", 140, 30, 0.5, 0.12],
  blip: ["triangle", 660, 880, 0.08, 0.05],
  hurt: ["square", 90, 40, 0.25, 0.1],
  door: ["triangle", 220, 330, 0.2, 0.04],
  step: ["sine", 120, 55, 0.09, 0.07],
  holster: ["triangle", 300, 180, 0.12, 0.05],
  draw: ["triangle", 260, 520, 0.12, 0.05],
  tell: ["square", 1300, 1700, 0.14, 0.035], // a guard about to fire
};
// play a simple tone from SND (a blip, a door, a guard's tell)
function snd(k) {
  try {
    AC = AC || new AudioContext();
    const P = SND[k];
    const o = AC.createOscillator(),
      g = AC.createGain(),
      t = AC.currentTime;
    o.type = P[0];
    o.frequency.setValueAtTime(P[1], t);
    o.frequency.exponentialRampToValueAtTime(P[2], t + P[3]);
    g.gain.setValueAtTime(P[4], t);
    g.gain.exponentialRampToValueAtTime(0.001, t + P[3]);
    o.connect(g);
    // the ones that happen out in the world take the room's tone and echo (02b-acoustics); the rest are cues
    if (/^(laser|boom|door|step|hit)$/.test(k)) {
      const bus = roomBus(AC, roomNow());
      g.connect(bus.in);
      g.connect(bus.rev);
    } else g.connect(AC.destination);
    o.start(t);
    o.stop(t + P[3]);
  } catch (e) {}
}

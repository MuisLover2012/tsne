// ===== radio: the old radio on your sink, and the song it plays while you make yourself and until you go out of your door =====
// One recording, content/music/kitchen-hum-radio.mp3 (made to sound like a small old set by tools/radio-song.sh); all else you hear is made in
// code (07). It is heard from where the radio stands (soundPlaceAt):
// clear beside it, dull through the wall. radioPlay() and radioStop(secs); RADIO.on. Where it stands and what you see of it: spot("radio")
const RADIO = { on: false, bytes: null, tape: null, node: null, src: null, el: null, timer: 0, t0: 0 };
const RADIO_SONG = "content/music/kitchen-hum-radio.mp3", RADIO_LOUD = 0.26, RADIO_LAP = [1, 4032000 / 44100]; // prettier-ignore
// fetch the song ahead, behind the first menu
function radioFetch() {
  if (location.protocol === "file:") return Promise.resolve(null); // (such a page may not read files: radioPlain)
  return (RADIO.bytes ||= fetch(RADIO_SONG)
    .then(r => (r.ok ? r.arrayBuffer() : Promise.reject(new Error("HTTP " + r.status))))
    .catch(e => (console.warn("radio: " + e.message), null)));
}
// the song as sound, made once; null when it could not be fetched (a page opened from a folder)
function radioTape() {
  return (RADIO.tape ||= radioFetch()
    .then(b => b && SOUND.g.C.decodeAudioData(b))
    .catch(e => (console.warn("radio: " + e.message), null)));
}
// its way to your ears: the small case it sounds in, then the place it stands
function radioGraph() {
  const g = SOUND.g,
    C = g.C,
    filt = (type, f, q, to) => {
      const n = C.createBiquadFilter();
      n.type = type;
      n.frequency.value = f;
      n.Q.value = q;
      n.connect(to);
      return n;
    },
    fade = C.createGain(),
    pan = C.createStereoPanner(),
    wall = filt("lowpass", 9000, 0.5, fade),
    low = filt("highpass", 420, 0.6, wall);
  fade.gain.value = 0;
  fade.connect(pan);
  pan.connect(g.master);
  return { C, fade, pan, wall, low, into: low };
}
// the key goes down: a click, a search along the band, then the song, thin at first and soon warm
function radioPlay() {
  if (RADIO.on) return;
  callSafe("soundStart", soundStart);
  const run = (RADIO.on = {}),
    at = val(spot("radio").at) || null;
  sfx("switch", at, 0.7);
  if (!SOUND.g) return;
  const N = (RADIO.node ||= radioGraph()),
    C = N.C,
    hiss = C.createBufferSource(),
    band = C.createBiquadFilter(),
    loud = C.createGain(),
    t = C.currentTime + 0.1;
  hiss.buffer = SOUND.g.noise;
  hiss.loop = true;
  band.type = "bandpass";
  band.Q.value = 3;
  [700, 1700, 900, 1300].forEach((f, i) => band.frequency.setTargetAtTime(f, t + i * 0.32, 0.09));
  loud.gain.value = 0;
  loud.gain.setTargetAtTime(0.16, t, 0.05);
  hiss.connect(band);
  band.connect(loud);
  loud.connect(N.into);
  hiss.start(t);
  hiss.onended = () => loud.disconnect();
  N.fade.gain.cancelScheduledValues(0);
  N.fade.gain.setTargetAtTime(RADIO_LOUD, C.currentTime, 0.05);
  N.low.frequency.cancelScheduledValues(0);
  N.low.frequency.setValueAtTime(420, C.currentTime);
  RADIO.hiss = hiss;
  RADIO.t0 = t;
  RADIO.timer ||= setInterval(() => callSafe("radio", radioTick), 90);
  radioTape().then(tape => {
    // (it may have been put out while the song was still on its way)
    if (RADIO.on !== run) return;
    const from = Math.max(C.currentTime, t + 1.2);
    if (tape) {
      const s = (RADIO.src = C.createBufferSource());
      s.buffer = tape;
      s.loop = true; // (one exact lap, inside a file with a little more on both sides: no join to hear)
      s.loopStart = RADIO_LAP[0];
      s.loopEnd = RADIO_LAP[0] + RADIO_LAP[1];
      s.connect(N.into);
      s.start(from, RADIO_LAP[0]);
    } else radioPlain();
    loud.gain.setTargetAtTime(0, from, 0.35);
    hiss.stop(from + 3);
    N.low.frequency.setTargetAtTime(95, from + 0.4, 0.8);
  });
}
// the song without the case it sounds in: where a page may not read its own files
function radioPlain() {
  const e = (RADIO.el = new Audio(RADIO_SONG));
  e.loop = true;
  e.volume = 0;
  e.play().catch(q => console.warn("radio: " + q.message));
}
// put it out: at once with the key, or let it die away in so many seconds
function radioStop(secs = 0.06) {
  if (!RADIO.on) return;
  const { node: N, src, hiss, el: plain } = RADIO;
  Object.assign(RADIO, { on: false, src: null, hiss: null, el: null });
  clearInterval(RADIO.timer);
  RADIO.timer = 0;
  if (plain) plain.pause();
  if (!N) return;
  const t = N.C.currentTime;
  N.fade.gain.cancelScheduledValues(0);
  N.fade.gain.setTargetAtTime(0, t, secs / 3);
  // (each run has its own way out: put on again at once, the old song is not heard under the new one)
  RADIO.node = null;
  for (const s of [src, hiss]) if (s) s.stop(t + secs * 2);
  setTimeout(() => N.pan.disconnect(), secs * 2000 + 200);
}
// eleven times a second: as loud and as dull as it is from where you stand; it steps back for a voice and behind a menu, and stays behind in its place
function radioTick() {
  const at = val(spot("radio").at),
    N = RADIO.node;
  if (!at || !N) return radioStop(1.2); // (you are in another place)
  const p = WHO.on ? { v: 1, pan: 0, lp: 16000 } : soundPlaceAt(at);
  // in your own berth you go on hearing it well, also in your open door; from there down the hall it is soon as far off as it is
  const D = spot("doorCell"),
    home = spot("radio").rooms.includes(roomAt(BODY.x, BODY.y, BODY.z)),
    near = home ? 1 : clamp(1.15 - len2(BODY.x - D.at[0], BODY.z - D.at[2]) / 6, 0, 1) * D.open;
  p.v = Math.max(p.v, 0.6 * near);
  p.lp = Math.max(p.lp, 5000 * near);
  const away = !WHO.on && !PLAYING,
    v = RADIO_LOUD * p.v * (away ? 0.25 : SOUND.live.length ? 0.45 : 1),
    t = N.C.currentTime;
  N.fade.gain.setTargetAtTime(v, t, 0.15);
  N.pan.pan.setTargetAtTime(p.pan * 0.6, t, 0.15);
  N.wall.frequency.setTargetAtTime(Math.min(9000, p.lp), t, 0.15);
  if (RADIO.el) RADIO.el.volume = clamp(v * SOUND.vol * (p.lp < 1000 ? 0.5 : 1), 0, 1);
}
addEventListener("load", () => setTimeout(radioFetch, 1500));

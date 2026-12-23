// ===== voices, another way: words (chosen with voiceWay("words"); the shape of a way: VOICE_WAYS in 07-sound) =====
// People really say their lines. The speech is made beforehand and lies in voices/clips.js as WORD_CLIPS["who|text"] = [seconds, MP3 in
// base64]; that file is only fetched once this way is used. A line that has no clip is murmured
const WORDS = {
  src: document.currentScript?.src ? new URL("../voices/clips.js", document.currentScript.src).href : "voices/clips.js",
  loud: 0.64, // brings the clips to the loudness of the other ways
  bufs: new Map(), // "who|text" -> the sound, ready to play
  loading: null,
};
// the name a line's clip goes by: "far:Hob" behind the door is hob as well
const wordKey = (id, text) => String(id).replace(/^far:/, "").toLowerCase() + "|" + text;
// all clips, or null while the file isn't here
const wordClips = () => (typeof WORD_CLIPS === "undefined" ? null : WORD_CLIPS);
// fetch the clips' file, unless the page has it already. Never fails: without it everybody murmurs
function wordsFetch() {
  if (wordClips()) return Promise.resolve();
  return new Promise(done => {
    const s = document.createElement("script");
    s.src = WORDS.src;
    s.onload = done;
    s.onerror = () => (console.warn("words: no " + WORDS.src), done());
    document.head.append(s);
  });
}
// turn one clip into sound
async function wordDecode(C, key, clip) {
  try {
    WORDS.bufs.set(key, await C.decodeAudioData(Uint8Array.from(atob(clip[1]), c => c.charCodeAt(0)).buffer));
  } catch (e) {
    console.warn("words: cannot read the clip of " + key, e);
  }
}
// load all this way needs, once
function wordsReady() {
  return (WORDS.loading ||= wordsFetch().then(async () => {
    const C = new OfflineAudioContext(1, 1, 48000);
    for (const [key, clip] of Object.entries(wordClips() || {})) await wordDecode(C, key, clip);
  }));
}
// a clip, as it is
function wordPlay(C, buf, t0, out) {
  const src = C.createBufferSource(),
    vol = C.createGain();
  src.buffer = buf;
  vol.gain.value = WORDS.loud;
  src.connect(vol);
  vol.connect(out);
  src.start(t0);
  return { stop: [src], end: t0 + buf.duration };
}
// a line without a clip: the murmur's tune through three rings of a mouth
function wordMurmur({ C, V, P, t0, out }) {
  const S = mumbleLines(P.murmur, V),
    src = C.createOscillator(),
    open = C.createGain(),
    top = C.createBiquadFilter(),
    vol = C.createGain();
  src.setPeriodicWave(soundThroat(C));
  src.frequency.setValueCurveAtTime(S.pitch, t0, S.secs);
  S.mouth.forEach((line, j) => {
    const f = C.createBiquadFilter(),
      n = C.createGain();
    f.type = "bandpass";
    f.Q.value = [3.2, 4.2, 4.5][j];
    f.frequency.setValueCurveAtTime(line, t0, S.secs);
    n.gain.value = [2.4, 1.2, 0.5][j];
    src.connect(f);
    f.connect(n);
    n.connect(open);
  });
  open.gain.value = 0;
  open.gain.setValueCurveAtTime(S.gain, t0, S.secs);
  top.type = "lowpass";
  top.Q.value = 0.5;
  top.frequency.value = V.lp;
  vol.gain.value = 0.2 * V.amp;
  open.connect(top);
  top.connect(vol);
  vol.connect(out);
  src.start(t0);
  src.stop(t0 + S.secs + 0.01);
  return { stop: [src], end: t0 + S.secs };
}
VOICE_WAYS.words = {
  ready: wordsReady,
  // how long a line takes: its clip's length, or the murmur's
  plan(text, V, id) {
    wordsReady();
    const key = wordKey(id, text),
      buf = WORDS.bufs.get(key);
    if (buf) return { len: buf.duration + 0.1, buf };
    const murmur = mumblePlan(text, V);
    return { len: murmur.len, murmur };
  },
  // speak the clip, murmur what has none, and stay silent when there is nothing to say ("...")
  play(o) {
    if (o.P.buf) return wordPlay(o.C, o.P.buf, o.t0, o.out);
    return o.P.murmur.syl.length ? wordMurmur(o) : { stop: [], end: o.t0 + o.P.len };
  },
};

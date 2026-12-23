// The lines a way of speaking is judged by, rendered through the game's own voiceSay: node drift-next/tools/voices.js WAY OUTDIR [--only clip]
// (NODE_PATH=$(npm root -g)). Writes a WAV and a spectrogram per clip, and prints: loud (LUFS), peak (dB), harsh = share of the energy
// between 2 and 5 kHz (%), hiss = above 5 kHz (%), edge = the biggest jump between two samples against the peak (a click is over 0.35)
const { chromium } = require("playwright"),
  fs = require("fs"),
  path = require("path"),
  { spawnSync } = require("child_process");
// who, voice, line. A clip is a few lines after each other, in a room like Berth Row
const CLIPS = {
  hob: [
    ["hob", "old", "Rent. You're late again."],
    ["hob", "old", "I like you, kid. But I can't have everyone know I keep a freeloader."],
  ],
  maret: [
    ["maret", "woman", "He's in there. I can hear him breathing."],
    ["maret", "woman", "Enough that I'm standing here."],
  ],
  guard: [
    ["hutman", "deep", "Hey! What was that for?"],
    ["hutman", "deep", "Mind your own. Just passing? Then pass."],
  ],
  venn: [
    ["venn", "high", "Not my pump. Don't look at me."],
    ["venn", "high", "Why am I even in this line?"],
  ],
  talk: [
    ["hob", "old", "Listen. There's a job. It pays well, but it's today."],
    ["you", "mid", "Where's the bar?"],
    ["hob", "old", "Bottom of the Well. You can't miss it."],
    ["maret", "woman", "Two days, Hob. Two days."],
    ["hob", "old", "Hah. Don't butter me, there's too much of me already."],
  ],
};
module.exports = { CLIPS };
if (require.main === module)
  (async () => {
    const a = process.argv.slice(2),
      i = a.indexOf("--only"),
      only = i >= 0 ? a.splice(i, 2)[1] : null,
      [way, dir] = a;
    fs.mkdirSync(dir, { recursive: true });
    const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--allow-file-access-from-files"] }),
      p = await b.newPage();
    p.on("pageerror", e => console.log("ERR", e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    const starts = {}; // when each line of a clip begins (s), for subtitles
    for (const [name, lines] of Object.entries(CLIPS)) {
      if (only && only !== name) continue;
      const r = await p.evaluate(
        async ([way, lines]) => {
          if (way !== "murmur" && !VOICE_WAYS[way]) throw new Error("no such way: " + way);
          SOUND.way = way;
          SOUND.vol = 0.8;
          SOUND.voice = 0.9;
          if (VOICE_WAYS[way]?.ready) await VOICE_WAYS[way].ready();
          const plan = (l, V) => (VOICE_WAYS[way] ? VOICE_WAYS[way].plan(l[2], V, l[0]) : mumblePlan(l[2], V)).len;
          let t = 0.1;
          const at = lines.map(l => [t, (t += plan(l, voiceOf(l[1], l[0])) + 0.35)][0]);
          const C = new OfflineAudioContext(2, Math.ceil((t + 1.2) * 48000), 48000),
            g = soundGraph(C);
          lines.forEach((l, i) => voiceSay(l[2], null, l[1], l[0], { graph: g, when: at[i] }));
          const buf = await C.startRendering(),
            L = buf.getChannelData(0),
            R = buf.getChannelData(1),
            pcm = new Int16Array(L.length * 2);
          let peak = 0,
            jump = 0;
          for (let i = 0; i < L.length; i++) {
            peak = Math.max(peak, Math.abs(L[i]));
            if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1]));
            pcm[2 * i] = 32767 * clamp(L[i], -1, 1);
            pcm[2 * i + 1] = 32767 * clamp(R[i], -1, 1);
          }
          const u = new Uint8Array(pcm.buffer);
          let s = "";
          for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
          return { at, pcm: btoa(s), edge: jump / (peak || 1), secs: L.length / 48000 };
        },
        [way, lines],
      );
      starts[name] = r.at.map(x => +x.toFixed(2));
      const raw = path.join(dir, name + ".raw"),
        wav = path.join(dir, name + ".wav"),
        ff = (...x) => String(spawnSync("ffmpeg", ["-hide_banner", "-y", ...x]).stderr);
      fs.writeFileSync(raw, Buffer.from(r.pcm, "base64"));
      ff("-f", "s16le", "-ar", "48000", "-ac", "2", "-i", raw, wav);
      fs.unlinkSync(raw);
      ff("-i", wav, "-lavfi", "showspectrumpic=s=1000x360:legend=1:stop=9000:scale=log", path.join(dir, name + ".png"));
      const rms = f => 10 ** (+(ff("-i", wav, "-af", f + "volumedetect", "-f", "null", "-").match(/mean_volume: (-?[\d.]+)/) || [0, -99])[1] / 10),
        all = rms(""),
        lufs = ff("-i", wav, "-af", "ebur128", "-f", "null", "-").match(/I:\s+(-?[\d.]+) LUFS/g).pop(),
        top = ff("-i", wav, "-af", "volumedetect", "-f", "null", "-").match(/max_volume: (-?[\d.]+)/)[1],
        pc = x => ((100 * x) / all).toFixed(2);
      console.log(
        `${way} ${name}: ${r.secs.toFixed(1)} s, ${lufs}, peak ${top}, harsh ${pc(rms("highpass=f=2000:p=2,highpass=f=2000:p=2,lowpass=f=5000:p=2,lowpass=f=5000:p=2,"))}%, hiss ${pc(rms("highpass=f=5000:p=2,highpass=f=5000:p=2,"))}%, edge ${r.edge.toFixed(3)}`,
      );
    }
    fs.writeFileSync(path.join(dir, "starts.json"), JSON.stringify(starts));
    await b.close();
  })();

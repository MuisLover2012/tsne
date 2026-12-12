// Hear the mumble speech (js/02c-mumble.js) without playing: renders lines in voices, in rooms, to sound files.
//   node drift-game/tools/mumble.js                     every demo below, to /tmp/mumble-*.mp3 (or --out DIR)
//   node drift-game/tools/mumble.js --say "Hm? Who's there?" --voice deep --room bay   one line, one voice, one room
// A demo is a list of [voice, line, room]; voice is a name in VOICES or { of, ...changes } or a guard-like
// { temper, rank, name, role, heavy, helm, voice } worked out by voiceFor. Room: a name in ROOMS (02b-acoustics), or "dry".
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const OUT = opt("out", "/tmp");
const LINE = "Hold it. You're not on my roster, are you?";
const DEMOS = {
  // how it grew, as in the video: a beep a letter, then a real vowel, then everything
  "1-steps": [
    ["beep", LINE, "dry"],
    ["mid", LINE, "dry"],
  ],
  // the station's tongues: the same man saying the same line as a corp guard (in and out of his helmet), a market
  // trader, a dockhand, and with no accent at all
  accents: [
    [{ voice: { of: "mid", accent: "corp" }, helm: 1 }, LINE, "dry"],
    [{ voice: { of: "mid", accent: "corp" } }, LINE, "dry"],
    [{ voice: { of: "mid", accent: "market" } }, LINE, "dry"],
    [{ voice: { of: "mid", accent: "hull" } }, LINE, "dry"],
    [{ voice: { of: "mid", accent: "plain" } }, LINE, "dry"],
  ],
  // the cast saying the same line
  cast: ["mid", "low", "deep", "woman", "high", "child", "old", "oldwoman", "muffled", "radio"].map(v => [v, LINE, "dry"]),
  // punctuation gives the tune: a statement, a question, a shout, a trail-off, a word in capitals
  tune: [
    ["mid", "The shift changes at the bell.", "dry"],
    ["mid", "The shift changes at the bell?", "dry"],
    ["mid", "The shift changes at the bell!", "dry"],
    ["mid", "The shift changes at the bell...", "dry"],
    ["mid", "The shift changes at the BELL.", "dry"],
  ],
  // guards by temper, through their helmets (the training deck's crew)
  guards: [
    [{ name: "Vel", temper: "steady", helm: 1 }, "Hm? Who's there?", "dry"],
    [{ name: "Rook", temper: "reckless", rank: 0.4, helm: 1 }, "Contact! Calling it in!", "dry"],
    [{ name: "Sable", temper: "timid", rank: 0.45, voice: "woman", helm: 1 }, "Staying back! I'll cover from here!", "dry"],
    [{ name: "Teo", temper: "tactical", rank: 0.6, helm: 1 }, "Going round. Keep them busy.", "dry"],
    [{ name: "Brask", temper: "reckless", heavy: 1, rank: 0.55, helm: 1 }, "Stand still!", "dry"],
    [{ name: "Ivo", temper: "tactical", helm: 1 }, "Lost them. Searching.", "dry"],
  ],
  // the market's people
  people: [
    [{ name: "Mother Quay", role: "vendor", voice: { of: "oldwoman", mouth: 0.6 } }, "You've got some nerve, coming back here.", "dry"],
    [{ name: "Pell", role: "citizen", voice: "high" }, "Have you seen the lift? It's been stuck all day...", "dry"],
    [{ name: "Grell", role: "citizen", temper: "hothead", voice: { of: "deep", mouth: 0.7 } }, "Back off. I said BACK OFF!", "dry"],
    [{ name: "Saro", role: "citizen", temper: "hothead" }, "Not another step, friend.", "dry"],
  ],
  // the same guard in each kind of room (the room system: steel hull, padded gallery, cargo bay, open garden)
  rooms: ["hull", "insulated", "bay", "warm", "open"].map(r => [{ name: "Vel", helm: 1 }, "Hm? Who's there? Show yourself.", r]),
};
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(500);
  const demos = opt("say") ? { say: [[opt("voice", "mid"), opt("say"), opt("room", "dry")]] } : DEMOS;
  for (const [name, lines] of Object.entries(demos)) {
    const wav = await pg.evaluate(async lines => {
      const sr = 44100;
      // each line in turn with a gap: plan the lengths first
      const vs = lines.map(([v]) =>
        typeof v === "string" ? voiceFor({ voice: v, name: v }) : voiceFor(v, v.heavy ? "deep" : "mid", !!v.helm),
      );
      let t = 0.3;
      const at = lines.map((l, i) => {
        const a = t;
        t += mumblePlan(l[1], vs[i]).len + 1.1;
        return a;
      });
      const C = new OfflineAudioContext(2, Math.ceil((t + 0.8) * sr), sr);
      lines.forEach(([v, text, room], i) => {
        let out = C.destination;
        if (room !== "dry") {
          const bus = roomBus(C, deriveRoom(room, 12, 16, 1));
          const g = C.createGain();
          g.connect(bus.in);
          g.connect(bus.rev);
          out = g;
        }
        if (v === "beep") {
          // the simplest flavour, for comparison: one beep for every letter
          typeTimes(text).forEach((s, k) => {
            if (k >= text.length || !/[a-z]/i.test(text[k])) return;
            const o = C.createOscillator(),
              gn = C.createGain();
            o.type = "square";
            o.frequency.value = 330;
            gn.gain.setValueAtTime(0.08, at[i] + s);
            gn.gain.setTargetAtTime(0, at[i] + s + 0.02, 0.01);
            o.connect(gn);
            gn.connect(out);
            o.start(at[i] + s);
            o.stop(at[i] + s + 0.08);
          });
        } else mumble(C, text, vs[i], at[i], out);
      });
      const buf = await C.startRendering(),
        L = buf.getChannelData(0),
        R = buf.getChannelData(1);
      let peak = 0;
      for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
      const k = 0.7 / (peak || 1),
        pcm = new Int16Array(L.length * 2);
      for (let i = 0; i < L.length; i++) ((pcm[i * 2] = L[i] * k * 32767), (pcm[i * 2 + 1] = R[i] * k * 32767));
      return { pcm: Array.from(pcm), sr, peak };
    }, lines);
    const n = wav.pcm.length,
      buf = Buffer.alloc(44 + n * 2);
    buf.write("RIFF", 0);
    buf.writeUInt32LE(36 + n * 2, 4);
    buf.write("WAVEfmt ", 8);
    buf.writeUInt32LE(16, 16);
    buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(2, 22);
    buf.writeUInt32LE(wav.sr, 24);
    buf.writeUInt32LE(wav.sr * 4, 28);
    buf.writeUInt16LE(4, 32);
    buf.writeUInt16LE(16, 34);
    buf.write("data", 36);
    buf.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, wav.pcm[i] | 0)), 44 + i * 2);
    const w = path.join(OUT, `mumble-${name}.wav`),
      m = w.replace(/\.wav$/, ".mp3");
    fs.writeFileSync(w, buf);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", w, "-b:a", "160k", m]);
    console.log(`${m}  (peak ${wav.peak.toFixed(2)})`);
  }
  if (errs.length) console.log("page errors:\n" + errs.join("\n"));
  await b.close();
})();

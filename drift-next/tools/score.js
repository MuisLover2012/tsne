// The music, listened to by a machine: node tools/score.js [OUTDIR for wavs] [names...]. For each mood, strike and a few goings-over: peak, loudness, its loudest and
// softest second, how much lies over 2.5 kHz, the sharpest step between two samples (a click), broken numbers
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const [out, ...only] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 180 } });
    p.on("pageerror", e => console.log("ERR", e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    const names = only.length ? only : await p.evaluate(() => [...Object.keys(MOODS).slice(1), ...Object.keys(STRIKES), "wonder>dread", "hunt>fight", "fight>grief", "boss>free", "warm>run"]);
    for (const n of names) {
      const r = await p.evaluate(async ([n, wav]) => {
        const t0 = performance.now(), secs = STRIKES[n] ? 9 : 26, { left: L, right: R, rate } = await scoreRender(n, secs); // prettier-ignore
        let peak = 0, sum = 0, hi = 0, h = 0, bad = 0, step = 0, stepAt = 0; const a = 1 - Math.exp((-2 * Math.PI * 2500) / rate), win = []; let w = 0; // prettier-ignore
        for (let i = 0; i < L.length; i++) {
          const x = L[i];
          if (!Number.isFinite(x + R[i])) bad++;
          peak = Math.max(peak, Math.abs(x), Math.abs(R[i]));
          sum += x * x; w += x * x;
          h += (x - h) * a; hi += (x - h) ** 2;
          if (i > 1) { const d = Math.abs(x - 2 * L[i - 1] + L[i - 2]); if (d > step) ((step = d), (stepAt = i / rate)); } // prettier-ignore
          if (i % rate === rate - 1) (win.push(10 * Math.log10(w / rate + 1e-12)), (w = 0));
        }
        let data = "";
        if (wav) {
          const v = new DataView(new ArrayBuffer(44 + L.length * 4)), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); // prettier-ignore
          s(0, "RIFF"); v.setUint32(4, 36 + L.length * 4, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 2, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 4, true); v.setUint16(32, 4, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, L.length * 4, true); // prettier-ignore
          for (let i = 0; i < L.length; i++) (v.setInt16(44 + i * 4, clamp(L[i], -1, 1) * 32767, true), v.setInt16(46 + i * 4, clamp(R[i], -1, 1) * 32767, true));
          const u = new Uint8Array(v.buffer); for (let i = 0; i < u.length; i += 32768) data += String.fromCharCode(...u.subarray(i, i + 32768)); // prettier-ignore
          data = btoa(data);
        }
        return { data, line: `peak ${peak.toFixed(3)}  loud ${(10 * Math.log10(sum / L.length + 1e-12)).toFixed(1)} dB  seconds ${Math.min(...win.slice(3, -1)).toFixed(0)}..${Math.max(...win).toFixed(0)}  high ${(10 * Math.log10(hi / sum + 1e-12)).toFixed(0)} dB  step ${step.toFixed(4)} at ${stepAt.toFixed(2)}  broken ${bad}  made in ${((performance.now() - t0) / 1000).toFixed(1)} s` };
      }, [n, !!out && out !== "-"]);
      console.log(n.padEnd(13), r.line);
      if (r.data) (fs.mkdirSync(out, { recursive: true }), fs.writeFileSync(path.join(out, n.replace(">", "-") + ".wav"), Buffer.from(r.data, "base64")));
    }
  } finally {
    await b.close();
  }
})();

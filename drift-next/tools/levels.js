// Is the picture as light at every quality level (LEVELS in js/06-draw.js)? node drift-next/tools/levels.js [--pics DIR] (NODE_PATH=$(npm root -g)), half a minute
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const dir = process.argv.includes("--pics") && process.argv[process.argv.indexOf("--pics") + 1];
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), p = await b.newPage({ viewport: { width: 640, height: 360 } }); // prettier-ignore
  await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  const rows = await p.evaluate(() => {
    cv.requestPointerLock = null;
    DRAW.auto = false;
    Object.assign(TRY, { who: 2, mood: 2, safe: 1 });
    tryBegin();
    PLAYTEST.step(0.3);
    const c = Object.assign(document.createElement("canvas"), { width: 64, height: 36 }), x = c.getContext("2d", { willReadFrequently: true }); // prettier-ignore
    return [
      [4.2, 8.8, 7, 1.3, 7.6],
      [15.6, 7.7, 20, 1.4, 6],
      [24, 14, 12, 1, 4],
    ].map(([bx, bz, ...at]) => {
      // prettier-ignore
      bodyPlace(bx, bz, 0);
      PLAYTEST.step(0.4);
      PLAYTEST.look(...at);
      return LEVELS.map((_, l) => {
        DRAW.level = l;
        drawSize();
        for (let i = 0; i < 12; i++) drawNow();
        x.drawImage(cv, 0, 0, 64, 36);
        const d = x.getImageData(0, 0, 64, 36).data;
        let n = 0;
        for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2];
        return { light: Math.round(n / 2304 / 3), pic: cv.toDataURL("image/jpeg", 0.9) };
      });
    });
  });
  let bad = 0;
  rows.forEach((r, i) => {
    const ok = r.every(q => q.light > r[0].light * 0.85);
    if (!ok) bad++;
    console.log(`${ok ? "ok   " : "FAULT"} view ${i + 1}: light at each level ${r.map(q => q.light).join(" ")}`);
    if (dir)
      r.forEach((q, l) => fs.writeFileSync(path.join(dir, `level-${i + 1}-${l}.jpg`), Buffer.from(q.pic.slice(23), "base64")));
  });
  await b.close();
  console.log(bad ? bad + " faults" : "all well");
  process.exit(bad ? 1 : 0);
})();

// Memory our own script makes a frame, in every place, and who makes it: node drift-next/tools/memory.js [--only well,bar] [--top 6] [--dir FOLDER]
// (NODE_PATH=$(npm root -g)). You walk about in each for 20 s at 60 frames a second; what has been swept away again is counted too. The aim is under 20 KB.
const { chromium } = require("playwright"), path = require("path"); // prettier-ignore
const args = process.argv.slice(2), arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d); // prettier-ignore
const list = arg("--only", "berth-row,well,bar,docks,lane,ship,flight,adrift,outside,bigship,cell,raid,arena").split(","), N = 1200; // prettier-ignore
const walk = n => {
  for (let i = 0; i < n; i++) {
    if (i % 100 === 0) BODY.yaw += 2.4 * hash(i);
    if (typeof FIGHT !== "undefined") FIGHT.hp = 5;
    if (TALK.on && TALK.ready) talkPick(0);
    PLAYING = true;
    PLAYTEST.hold("KeyW");
    PLAYTEST.step(1 / 60);
    drawNow();
  }
};
(async () => {
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  for (const id of list) {
    const p = await b.newPage({ viewport: { width: 96, height: 54 } }), c = await p.context().newCDPSession(p); // prettier-ignore
    p.on("pageerror", e => console.log("ERR", e.message));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(arg("--dir", path.join(__dirname, ".."))) + "/index.html");
    await p.evaluate(id => {
      for (const k of ["bufferData", "bufferSubData", "drawArrays", "drawArraysInstanced", "texSubImage2D", "texSubImage3D", "texImage2D", "clear"]) gl[k] = () => {}; // prettier-ignore
      DRAW.auto = false;
      menuShut();
      placeStart(id);
      ((QUEST.on = false), (HUD.menu = null), (PLAYING = true));
    }, id);
    await p.evaluate(walk, 900); // (made once, and the browser's quick code)
    await c.send("HeapProfiler.enable");
    await c.send("HeapProfiler.startSampling", { samplingInterval: 8192, includeObjectsCollectedByMajorGC: true, includeObjectsCollectedByMinorGC: true }); // prettier-ignore
    await p.evaluate(walk, N);
    const { profile } = await c.send("HeapProfiler.stopSampling"), by = {}; // prettier-ignore
    let all = 0;
    const go = n => {
      const f = n.callFrame;
      if (f.url && /\/(js|content)\//.test(f.url)) { const k = `${f.functionName || "?"}:${f.url.split("/").pop().split(".")[0]}:${f.lineNumber + 1}`; ((by[k] = (by[k] || 0) + n.selfSize), (all += n.selfSize)); } // prettier-ignore
      n.children.forEach(go);
    };
    go(profile.head);
    console.log(`${id.padEnd(10)} ${(all / N / 1024).toFixed(1).padStart(6)} KB  ${Object.entries(by).sort((x, y) => y[1] - x[1]).slice(0, +arg("--top", 6)).map(([k, v]) => `${k} ${(v / N / 1024).toFixed(1)}`).join(", ")}`); // prettier-ignore
    await p.close();
  }
  await b.close();
})();

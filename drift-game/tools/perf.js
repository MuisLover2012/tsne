// Frame-time profile of the whole game: node drift-game/tools/perf.js [--frames 240] [--quality 1.5] [--top 25] [--only fight] [--gpu]
// Plays a few scenes headless (calm deck, the whole deck fighting, the market, the spacewalk, flying) at 60 fps steps
// and prints, per scene, the average and slow-frame milliseconds split into update, drawing, HUD and the finishing pass.
// The Chrome profiler then names the functions that take the most time across all scenes (self time).
// Headless Chrome has only a software graphics card, so the finishing pass runs on the CPU as it would there. --gpu
// forces the graphics-card finish (01b-gpu) in a small window, so the emulated card keeps up and the times show what the
// game itself still spends on the CPU.
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const FRAMES = +arg("--frames", 240),
  QUAL = arg("--quality", "1.5"),
  TOP = +arg("--top", 25),
  ONLY = arg("--only", ""),
  GPU = process.argv.includes("--gpu");
// each scene: set it up in the page (string run there), then how to step a frame
const SCENES = {
  calm: `resetRoom(4); place(3.5, 3.5, 0.6);`,
  fight: `resetRoom(4); place(15, 8, 0); stealthAlert("perf", [P.x, P.y]);`,
  market: `resetRoom(0); place(3.5, 22, -1.2);`,
  eva: `startEVA();`,
  ship: `startFlight();`,
};
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: GPU ? { width: 480, height: 270 } : { width: 1280, height: 720 } });
  await ctx.addInitScript(
    ([q, gpu]) => {
      localStorage.setItem("drift.quality", q);
      if (gpu) localStorage.setItem("drift.gpu", "1");
      window.requestAnimationFrame = () => 0;
      let s = 7; // the same luck every run
      Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    },
    [QUAL, GPU],
  );
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  await pg.evaluate(() => {
    $("clickplay").style.display = "none";
    window.place = (x, y, a) => Object.assign(P, { x, y, a, vx: 0, vy: 0 });
    KC.off = true;
    // one frame like 19-main's frame(), timing each part; you can't die and the warm-up queue is drained first
    window.perfFrame = t => {
      const dt = 1 / 60;
      TIME += dt;
      FDT = dt;
      S.hp = Math.max(S.hp, 50);
      const md = MODES[MODE] || MODES.walk,
        a = performance.now();
      md.upd(dt);
      const b = performance.now();
      if (MODE === "walk") renderWalk();
      else if (MODE === "eva") renderEVA();
      else renderFlight();
      const c = performance.now();
      if (MODE === "walk") {
        applyTilt();
        stealthIcons();
        updHud(dt);
      } else fadeUi(dt);
      const d = performance.now();
      present();
      const e = performance.now();
      mdx = mdy = 0;
      t.upd.push(b - a);
      t.draw.push(c - b);
      t.hud.push(d - c);
      t.post.push(e - d);
      t.all.push(e - a);
    };
    while (LAZY.length) warmModels(50);
  });
  const cdp = await ctx.newCDPSession(pg);
  await cdp.send("Profiler.enable");
  await cdp.send("Profiler.setSamplingInterval", { interval: 200 });
  const rows = [];
  const self = new Map();
  for (const [name, setup] of Object.entries(SCENES)) {
    if (ONLY && !ONLY.split(",").includes(name)) continue;
    await pg.evaluate(s => {
      if (MODE !== "walk") {
        useLevel("training");
        MODE = "walk";
      }
      new Function(s)();
      window.PT = { upd: [], draw: [], hud: [], post: [], all: [] };
      for (let i = 0; i < 30; i++) perfFrame({ upd: [], draw: [], hud: [], post: [], all: [] }); // settle
    }, setup);
    await cdp.send("Profiler.start");
    await pg.evaluate(n => {
      for (let i = 0; i < n; i++) {
        // keep moving and turning, and hold the trigger now and then, so the scene stays busy
        P.a += 0.01;
        perfFrame(PT);
      }
    }, FRAMES);
    const { profile } = await cdp.send("Profiler.stop");
    addSelf(profile, self);
    const r = await pg.evaluate(() => {
      const st = a => {
        const s = [...a].sort((x, y) => x - y);
        return { avg: a.reduce((x, y) => x + y, 0) / a.length, p95: s[Math.floor(s.length * 0.95)], max: s[s.length - 1] };
      };
      const o = { foes: typeof ENEMIES !== "undefined" ? ENEMIES.filter(e => e.hp > 0).length : 0 };
      for (const k in PT) o[k] = st(PT[k]);
      return o;
    });
    rows.push([name, r]);
  }
  const f = v => v.toFixed(2).padStart(6);
  console.log(
    `quality ${QUAL}, finish on the ${GPU ? "graphics card" : "CPU"}, ${FRAMES} frames per scene (ms; avg / 95th percentile)`,
  );
  console.log("scene     total           update          draw            hud             finish");
  for (const [n, r] of rows)
    console.log(
      n.padEnd(9) +
        ["all", "upd", "draw", "hud", "post"].map(k => f(r[k].avg) + " /" + f(r[k].p95) + "  ").join("") +
        `  (${r.foes} guards up)`,
    );
  const tot = [...self.values()].reduce((a, v) => a + v.ms, 0);
  console.log(`\ntop functions by self time (all scenes, ${tot.toFixed(0)} ms sampled):`);
  [...self.entries()]
    .sort((a, b) => b[1].ms - a[1].ms)
    .slice(0, TOP)
    .forEach(([k, v]) => console.log(f(v.ms) + " ms " + ((100 * v.ms) / tot).toFixed(1).padStart(5) + "%  " + k));
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();
// add a CPU profile's self time per function (name file:line) into the map
function addSelf(profile, map) {
  const byId = new Map(profile.nodes.map(n => [n.id, n]));
  const dts = profile.timeDeltas;
  for (let i = 0; i < profile.samples.length; i++) {
    const n = byId.get(profile.samples[i]),
      cf = n.callFrame;
    const key = (cf.functionName || "(anon)") + " " + cf.url.split("/").pop() + ":" + (cf.lineNumber + 1);
    const m = map.get(key) || { ms: 0 };
    m.ms += (dts[i] || 0) / 1000;
    map.set(key, m);
  }
}

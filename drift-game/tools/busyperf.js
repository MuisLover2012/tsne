// Frame times in the real loop, in the busy spots of the intro: node drift-game/tools/busyperf.js [--secs 6] [--gpu] [--quality 1.5]
// The page runs its own frame loop (requestAnimationFrame left on). For each place it walks in (introGo, timed: the first
// frames after a level change count too), stands at the busiest spot (the most people and life-scene actors within 9 cells)
// and turns slowly round, looking over the crowd. It prints, per place, the frame's median, p95, p99 and worst (the work in
// frame(), not the wait for the screen) and the time each system takes per frame (inclusive: drawBodies holds rigWarp).
// --places well,docks picks places; --json prints JSON; --gpu asks for the graphics-card finish (a software one in headless).
const { chromium } = require("playwright");
const path = require("path");
const URL =
  "file://" +
  path.resolve(
    process.argv.includes("--root") ? process.argv[process.argv.indexOf("--root") + 1] : path.join(__dirname, ".."),
    "index.html",
  ); // --root DIR: another copy of the game (to compare)
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const SECS = +arg("--secs", 6),
  QUAL = arg("--quality", "1.5"),
  GPUON = process.argv.includes("--gpu"),
  PLACES = arg("--places", "training,berth-row,well,dry-cell,docks").split(","),
  JSONOUT = process.argv.includes("--json");
// the systems timed per frame (global functions, wrapped)
const SYS = [
  "updWalk",
  "lifeTick",
  "updLight",
  "bakeMore",
  "warmModels",
  "renderWalk",
  "drawWalls",
  "drawFloors",
  "reflectFloor",
  "drawBodies",
  "actModel",
  "castBody",
  "voxPerson",
  "rigWarp",
  "drawVox",
  "outlineBodies",
  "drawWorldSprites",
  "fxDraw",
  "walkPost",
  "hazeDraw",
  "washLight",
  "stealthIcons",
  "updHud",
  "present",
];
(async () => {
  const b = await chromium.launch({
    args: GPUON ? ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] : [],
  });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(
    ([q, g]) => {
      localStorage.setItem("drift.quality", q);
      localStorage.setItem("drift.gpu", g ? "1" : "0");
      let s = 7;
      Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    },
    [QUAL, GPUON],
  );
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(1500);
  const gpu = await pg.evaluate(() => !!GPU);
  // wrap the frame and the systems
  await pg.evaluate(SYS => {
    window.BP = { on: false, frames: [], sys: {}, cur: {} };
    for (const n of SYS) {
      const f = window[n];
      if (typeof f !== "function") continue;
      BP.sys[n] = [];
      window[n] = function () {
        const t0 = performance.now();
        try {
          return f.apply(this, arguments);
        } finally {
          BP.cur[n] = (BP.cur[n] || 0) + performance.now() - t0;
        }
      };
    }
    const fr = window.frame;
    window.frame = function (t) {
      BP.cur = {};
      const t0 = performance.now();
      fr(t);
      if (!BP.on) return;
      BP.frames.push(performance.now() - t0);
      for (const n in BP.sys) BP.sys[n].push(BP.cur[n] || 0);
    };
  }, SYS);
  const out = [];
  for (const id of PLACES) {
    // walk in: the level change itself, then the first second of frames
    const go = await pg.evaluate(id => {
      KC.off = true;
      INTRO.on = id !== "training";
      INTRO.lock = null;
      INTRO.step = 5;
      INTRO.dressed = true;
      const t0 = performance.now();
      if (id === "training") (useLevel("training"), resetRoom(0));
      else introGo(id);
      S.armed = false;
      P.gun = 0;
      if (id === "dry-cell") lifeStart("strangerin"); // the man walks in
      BP.frames = [];
      for (const n in BP.sys) BP.sys[n] = [];
      BP.on = true;
      return performance.now() - t0;
    }, id);
    await pg.waitForTimeout(1500);
    const entry = await pg.evaluate(() => ((BP.on = false), BP.frames.slice()));
    // the busiest spot: walkable cells scored by people within 9 cells
    await pg.evaluate(() => {
      const who = [];
      for (const p of PEOPLE) if (!p.hidden && !p.dead) who.push([p.x, p.y]);
      for (const L of LIFE.list)
        if (!L.hidden)
          for (const a of L.sc.order) {
            const A = L.sc.actors[a];
            if (A.prop || A.item || A.ship) continue;
            const s = actorAt(L.sc, a, L.t);
            if (s.vis) who.push([s.x, s.y]);
          }
      let best = [CUR.spawn[0], CUR.spawn[1]],
        bs = -1,
        look = CUR.spawn[2];
      for (let y = 0; y < MH; y++)
        for (let x = 0; x < MW; x++) {
          if (MAP[y][x] !== "." || (CUR.nowalk && CUR.nowalk[y * MW + x]) || !spotFree(x + 0.5, y + 0.5, 0.3)) continue;
          let n = 0,
            sx = 0,
            sy = 0;
          for (const [px, py] of who) {
            const d = Math.hypot(px - x - 0.5, py - y - 0.5);
            if (d < 9 && d > 1.5) (n++, (sx += px), (sy += py));
          }
          if (n > bs) ((bs = n), (best = [x + 0.5, y + 0.5]), (look = n ? Math.atan2(sy / n - y - 0.5, sx / n - x - 0.5) : 0));
        }
      window.BPSPOT = { at: best, a: look, n: bs, people: who.length };
      Object.assign(P, { x: best[0], y: best[1], a: look, vx: 0, vy: 0 });
      // turn slowly over the crowd: a half turn either way of it, as the loop runs
      BP.turn = on("tick", () => {
        if (!BP.on) return;
        P.a = BPSPOT.a + Math.sin((performance.now() - BP.t0) / 1000) * 1.2;
        P.x = BPSPOT.at[0];
        P.y = BPSPOT.at[1];
      });
      BP.frames = [];
      for (const n in BP.sys) BP.sys[n] = [];
      BP.t0 = performance.now();
      BP.on = true;
    });
    // the frames' CPU time too (the trace's thread time: what a busy machine's other work does not add to)
    const cdp = await pg.context().newCDPSession(pg),
      evs = [];
    cdp.on("Tracing.dataCollected", d => evs.push(...d.value));
    await cdp.send("Tracing.start", { categories: "devtools.timeline", transferMode: "ReportEvents" });
    await pg.waitForTimeout(SECS * 1000);
    const done = new Promise(r => cdp.once("Tracing.tracingComplete", r));
    await cdp.send("Tracing.end");
    await done;
    const cpu = evs.filter(e => e.name === "FireAnimationFrame" && e.ph === "X" && e.tdur).map(e => e.tdur / 1000);
    const r = await pg.evaluate(() => {
      BP.on = false;
      const q = (a, p) => {
        const s = a.slice().sort((x, y) => x - y);
        return +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(2);
      };
      const mean = a => +(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length)).toFixed(2);
      const sys = {};
      for (const n in BP.sys) if (BP.sys[n].length) sys[n] = [mean(BP.sys[n]), q(BP.sys[n], 0.99)];
      const F = BP.frames;
      // the slowest frames, and what took the time in each (systems over 2 ms)
      const slow = F.map((v, i) => [v, i])
        .sort((a, b) => b[0] - a[0])
        .slice(0, 3)
        .map(([v, i]) => [
          +v.toFixed(1),
          Object.keys(BP.sys)
            .filter(n => BP.sys[n][i] > 2)
            .map(n => n + " " + BP.sys[n][i].toFixed(1))
            .join(", "),
        ]);
      return { spot: BPSPOT, n: F.length, med: q(F, 0.5), p95: q(F, 0.95), p99: q(F, 0.99), worst: q(F, 1), sys, slow };
    });
    const eq = a => (a.length ? +Math.max(...a).toFixed(1) : 0);
    const qs = (a, p) => +(a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(p * a.length))] || 0).toFixed(2);
    r.cpu = { n: cpu.length, med: qs(cpu, 0.5), p95: qs(cpu, 0.95), p99: qs(cpu, 0.99), worst: qs(cpu, 1) };
    out.push({ id, go: +go.toFixed(1), entryWorst: eq(entry), entry: entry.slice(0, 6).map(v => +v.toFixed(1)), ...r });
  }
  if (JSONOUT) console.log(JSON.stringify({ gpu, out }));
  else {
    console.log("finish on the " + (gpu ? "graphics card (software)" : "CPU") + ", quality " + QUAL);
    console.log("place      go ms  entry worst  frames  median  p95    p99    worst   people  spot");
    for (const r of out)
      console.log(
        r.id.padEnd(10),
        (r.go + "").padEnd(6),
        (r.entryWorst + "").padEnd(12),
        (r.n + "").padEnd(7),
        (r.med + "").padEnd(7),
        (r.p95 + "").padEnd(6),
        (r.p99 + "").padEnd(6),
        (r.worst + "").padEnd(7),
        (r.spot.n + "/" + r.spot.people).padEnd(7),
        r.spot.at.join(","),
      );
    for (const r of out) for (const [v, w] of r.slow) console.log("slow frame", r.id, v, "ms:", w);
    console.log("\nCPU time of a frame (thread time, from a trace): median p95 p99 worst");
    for (const r of out) console.log(r.id.padEnd(10), r.cpu.n, r.cpu.med, r.cpu.p95, r.cpu.p99, r.cpu.worst);
    console.log("\nper system: mean ms a frame (p99)");
    const names = Object.keys(out[0].sys);
    console.log("system".padEnd(17) + out.map(r => r.id.padEnd(14)).join(""));
    for (const n of names)
      console.log(n.padEnd(17) + out.map(r => ((r.sys[n] || ["-", "-"]).join(" (") + ")").padEnd(14)).join(""));
  }
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();

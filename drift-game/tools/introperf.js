// Frame cost of the intro's places against the training deck: node drift-game/tools/introperf.js [--frames 20] [--quality 1.5]
// For each place it stands you at a few spots (the spawn and walkable cells spread over the level; on a level with floor
// heights, cells at the low, middle and high floors, so the Well's ramp is covered), looks 8 ways at each, and times one frame
// as 19-main draws it: the update (MODES.walk.upd), renderWalk and present. It prints the median frame per place (and its
// update, draw and finish parts), the slowest spot, and the cost against the training deck. Aim: every place <= ~1.3x.
// --places berth-row,well picks places; --spots prints each spot; --json prints the table as JSON.
const { chromium } = require("playwright");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const FRAMES = +arg("--frames", 20),
  QUAL = arg("--quality", "1.5"),
  PLACES = arg("--places", "training,berth-row,well,dry-cell").split(","),
  SPOTS = process.argv.includes("--spots"),
  JSONOUT = process.argv.includes("--json");
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(q => {
    localStorage.setItem("drift.quality", q);
    window.requestAnimationFrame = () => 0;
    let s = 7; // the same luck every run
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }, QUAL);
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  const rows = [];
  for (const id of PLACES) {
    const r = await pg.evaluate(
      ([id, N]) => {
        KC.off = true;
        INTRO.on = id !== "training";
        INTRO.lock = null;
        if (id === "training") (useLevel("training"), resetRoom(0));
        else introGo(id);
        S.armed = false;
        while (LAZY.length) warmModels(50);
        // the spots: the spawn, then walkable cells spread over the level (by floor height where floors have heights)
        const walk = [];
        for (let y = 0; y < MH; y++)
          for (let x = 0; x < MW; x++)
            if (MAP[y][x] === "." && !(CUR.nowalk && CUR.nowalk[y * MW + x]) && spotFree(x + 0.5, y + 0.5, 0.3)) walk.push([x + 0.5, y + 0.5]);
        if (CUR.fh) walk.sort((a, b) => CUR.fh[(a[1] | 0) * MW + (a[0] | 0)] - CUR.fh[(b[1] | 0) * MW + (b[0] | 0)]);
        const spots = [[CUR.spawn[0], CUR.spawn[1]]];
        for (const f of [0.1, 0.35, 0.6, 0.85]) spots.push(walk[Math.floor(f * (walk.length - 1))]);
        const med = a => a.slice().sort((p, q) => p - q)[a.length >> 1];
        const all = [],
          upd = [],
          draw = [],
          post = [],
          per = [];
        for (const [x, y] of spots) {
          const st = [];
          for (let k = 0; k < 8; k++) {
            Object.assign(P, { x, y, a: (k * Math.PI) / 4, vx: 0, vy: 0 });
            for (let i = 0; i < N + 6; i++) {
              const dt = 1 / 60;
              TIME += dt;
              FDT = dt;
              Object.assign(P, { x, y, vx: 0, vy: 0 });
              const t0 = performance.now();
              MODES.walk.upd(dt);
              const t1 = performance.now();
              renderWalk();
              const t2 = performance.now();
              present();
              const t3 = performance.now();
              mdx = mdy = 0;
              if (i < 6) continue; // warm-up: caches, lazy models
              all.push(t3 - t0);
              upd.push(t1 - t0);
              draw.push(t2 - t1);
              post.push(t3 - t2);
              st.push(t3 - t0);
            }
          }
          per.push({ at: [+x.toFixed(1), +y.toFixed(1)], ms: +med(st).toFixed(2) });
        }
        const r2 = v => +v.toFixed(2);
        return { id, ms: r2(med(all)), upd: r2(med(upd)), draw: r2(med(draw)), post: r2(med(post)), worst: per.reduce((p, q) => (q.ms > p.ms ? q : p)), per };
      },
      [id, FRAMES],
    );
    rows.push(r);
  }
  const base = (rows.find(r => r.id === "training") || rows[0]).ms;
  if (JSONOUT) console.log(JSON.stringify(rows));
  else {
    console.log("place        frame   update  draw    finish  x deck  slowest spot");
    for (const r of rows)
      console.log(
        r.id.padEnd(12),
        (r.ms + "").padEnd(7),
        (r.upd + "").padEnd(7),
        (r.draw + "").padEnd(7),
        (r.post + "").padEnd(7),
        ((r.ms / base).toFixed(2) + "x").padEnd(7),
        r.worst.ms + " ms at " + r.worst.at.join(","),
      );
    if (SPOTS) for (const r of rows) console.log(r.id, r.per.map(p => p.at.join(",") + "=" + p.ms).join("  "));
  }
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();

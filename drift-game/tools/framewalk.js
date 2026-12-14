// Real-loop frame times, per place and per system: node drift-game/tools/framewalk.js [--places berth-row,well,dry-cell,docks]
//   [--quality 1.5] [--speed 3.5] [--cap 500 frames a place] [--out DIR] [--tag name] [--quick] [--verbose]
// Unlike introperf.js (which calls renderWalk by hand), this leaves requestAnimationFrame on and lets the page's own `frame`
// run, while a scripted route walks you through each busy place at a fixed pace (the route moves a fixed 0.05 s a frame, the
// luck is seeded, the camera sweeps a fixed way). Functions are wrapped with performance.now in the page: each frame records
// its total (the `frame` call, CPU) and the gap since the last frame (wall: what you feel), and a SELF time per system (time
// in a function not counting wrapped functions it calls), so the parts add up to the frame.
// Places: berth-row (the hall east to the lift lobby and back, stopping for the shove and the life scenes), well (the plaza,
// the market and its crowd), dry-cell (you step in and wait while the Stranger walks in: scene strangerin), docks (the long
// hall, then the quay north and south). Writes <out>/framewalk-<tag>.json and .md (and framewalk-latest.*) to
// /mnt/project-files/drift/intro/engine/speed/ unless --out says otherwise. --quick walks the routes at 1.6x pace.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const URL = "file://" + path.resolve(__dirname, "../index.html") + "#intro";
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const VERBOSE = process.argv.includes("--verbose");
const QUICK = process.argv.includes("--quick");
const PLACES = arg("--places", "berth-row,well,dry-cell,docks").split(","),
  QUAL = arg("--quality", "1.5"),
  SPEED = +arg("--speed", QUICK ? 5 : 3.5),
  OUT = arg("--out", "/mnt/project-files/drift/intro/engine/speed/"),
  TAG = arg("--tag", new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-"));

// fixed routes: cell-centre waypoints [x, y]; the page finds the way between them over the level's own map. look: face this
// spot while at the waypoint; wait: seconds to stand there (the life scenes play on).
const ROUTES = {
  "berth-row": {
    start: [3.5, 7.5],
    way: [
      { p: [12.5, 7.5], look: [17.5, 7.5], wait: 1 },
      { p: [14.5, 7.5], look: [17.5, 7.5], wait: 7 }, // the shove starts within 5 cells of (17.5, 7.5)
      { p: [28.5, 7.5], wait: 0.5 },
      { p: [30.5, 7.5], look: [35, 7.5], wait: 1 },
      { p: [15, 8.5], look: [15, 3], wait: 3 }, // the mender
      { p: [3.5, 8.5], look: [2.5, 6], wait: 2 }, // the counting man
    ],
  },
  well: {
    start: [15.5, 27.5],
    way: [
      { p: [15.5, 22.5], wait: 0.5 },
      { p: [6.5, 19.5], look: [4, 21], wait: 2 },
      { p: [6.5, 8.5], wait: 1 },
      { p: [20.5, 5.5], wait: 1 },
      { p: [27.5, 14.5], wait: 1 },
      { p: [20.5, 16.5], look: [20.5, 18], wait: 2 },
      { p: [28.5, 24.5], wait: 0.5 },
      { p: [40.5, 24.5], wait: 1 },
      { p: [35.5, 23.5], wait: 0.5 },
    ],
  },
  "dry-cell": {
    start: [2.5, 6.5],
    arrive: true,
    way: [
      { p: [5.5, 6.5], look: [2, 6.5], wait: 8 }, // the Stranger comes in at the door (strangerin)
      { p: [9.5, 3.5], look: [8, 5.5], wait: 3 },
      { p: [11.5, 6.5], look: [8, 5.5], wait: 3 },
      { p: [6.5, 4.5], look: [8, 5.5], wait: 2 },
    ],
  },
  docks: {
    start: [3.5, 20.5],
    way: [
      { p: [12.5, 20.5], look: [12.5, 18], wait: 1 },
      { p: [24.5, 20.5], wait: 0.5 },
      { p: [36.5, 20.5], wait: 1 },
      { p: [41.5, 12.5], wait: 1 },
      { p: [41.5, 4.5], look: [49, 9], wait: 1 },
      { p: [41.5, 34.5], wait: 1 },
      { p: [48.5, 30.5], look: [38, 32], wait: 2 },
    ],
  },
};

// everything that runs inside the page: seeded luck, wrappers, the route walker, the recorder
function inPage(cfg) {
  let seed = 7; // the same luck every run
  Math.random = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const FW = (window.__fw = { done: false, places: {}, cur: null, queue: cfg.places.slice(), log: [] });
  // ---- the wrappers: self time per system, kept on a stack ----
  const stack = [],
    acc = {}; // this frame: name -> self ms; calls
  const calls = {};
  const wrap = name => {
    const f = window[name];
    if (typeof f !== "function" || f.__fw) return false;
    const w = function (...a) {
      const fr = { c: 0 },
        t0 = performance.now();
      stack.push(fr);
      try {
        return f.apply(this, a);
      } finally {
        stack.pop();
        const d = performance.now() - t0;
        acc[name] = (acc[name] || 0) + d - fr.c;
        calls[name] = (calls[name] || 0) + 1;
        if (stack.length) stack[stack.length - 1].c += d;
      }
    };
    w.__fw = true;
    window[name] = w;
    return true;
  };
  const SYS = [
    // update
    "updLight",
    "moveTick",
    "lookTick",
    "gunTick",
    "doorTick",
    "fxTick",
    "updThrown",
    "dragTick",
    "healTick",
    "lootTick",
    "peopleTick",
    "updEnemies",
    "lifeTick",
    "lifeFx",
    "lifeLines",
    "lifeDoors",
    "lifeBlocks",
    "hazeTick",
    "introLock",
    "pollPad",
    "warmModels",
    "takedownTarget",
    "levelThing",
    "talkTarget",
    "vaultSpot",
    "setPrompt",
    "updHud",
    "stealthIcons",
    "applyTilt",
    "bakeLight",
    // draw
    "walkCamera",
    "drawWalls",
    "drawFloors",
    "reflectFloor",
    "drawBodies",
    "drawDust",
    "outlineBodies",
    "drawDecals",
    "drawTrails",
    "drawWorldSprites",
    "drawSprite",
    "drawEnemy",
    "drawPerson",
    "drawCast",
    "fxDraw",
    "walkPost",
    "hazeDraw",
    "washLight",
    "talkBars",
    "drawViewmodel",
    "drawCrosshair",
    "killPost",
    "stageFront",
    "cutOverlay",
    "present",
    "halos",
    // bodies
    "voxPerson",
    "rigWarp",
    "actBuild",
    "personModel",
    "actorAt",
    "drawVox",
    "drawVoxTurn",
  ];
  const wrapped = SYS.filter(wrap);
  FW.wrapped = wrapped;
  // the two mode entries hold their own references to the update and draw
  const timed = (name, f) => {
    const w = function (...a) {
      const fr = { c: 0 },
        t0 = performance.now();
      stack.push(fr);
      try {
        return f.apply(this, a);
      } finally {
        stack.pop();
        const d = performance.now() - t0;
        acc[name] = (acc[name] || 0) + d - fr.c;
        if (stack.length) stack[stack.length - 1].c += d;
      }
    };
    return w;
  };
  wrap("renderWalk");
  // ---- the route walker: runs after the game's own update and sets where you stand and look ----
  let path = [],
    wi = 0,
    waitT = 0,
    clock = 0,
    stuck = 0;
  const bfs = (a, b) => {
    const key = (x, y) => y * MW + x,
      s = [a[0] | 0, a[1] | 0],
      g = [b[0] | 0, b[1] | 0],
      prev = new Map([[key(...s), -1]]),
      q = [s];
    for (let i = 0; i < q.length; i++) {
      const [x, y] = q[i];
      if (x === g[0] && y === g[1]) break;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx,
          ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= MW || ny >= MH || prev.has(key(nx, ny))) continue;
        if (MAP[ny][nx] !== "." && MAP[ny][nx] !== "D") continue;
        if (CUR.nowalk && CUR.nowalk[key(nx, ny)]) continue;
        prev.set(key(nx, ny), key(x, y));
        q.push([nx, ny]);
      }
    }
    if (!prev.has(key(...g))) return [b];
    const out = [];
    for (let k = key(...g); k !== -1; k = prev.get(k)) out.push([(k % MW) + 0.5, ((k / MW) | 0) + 0.5]);
    out.reverse();
    out[0] = a;
    out[out.length - 1] = b;
    return out;
  };
  const openDoors = () => {
    for (const k in DOORS) if (DOORS[k] && typeof DOORS[k].open === "number") DOORS[k].open = 1;
  };
  const startPlace = id => {
    const R = cfg.routes[id];
    KC.off = true;
    INTRO.on = true;
    INTRO.lock = null;
    INTRO.step = 5; // dressed and out: no knocking, Hob not at the door
    INTRO.dressed = true;
    INTRO.waited = !R.arrive; // only the Dry Cell waits for the man
    INTRO.waitT = 0;
    introGo(id);
    S.armed = false;
    while (LAZY.length) warmModels(50);
    INTRO.lock = null;
    Object.assign(P, { x: R.start[0], y: R.start[1], vx: 0, vy: 0 });
    if (R.arrive) introArrive();
    // the way: the route's waypoints joined by the level's own cells
    path = [];
    let from = R.start;
    for (const w of R.way) {
      const seg = bfs(from, w.p);
      seg.forEach((pt, i) => path.push({ p: pt, w: i === seg.length - 1 ? w : null }));
      from = w.p;
    }
    wi = 1;
    waitT = 0;
    clock = 0;
    FW.cur = { id, frames: [], t0: performance.now() };
    FW.places[id] = FW.cur;
    FW.log.push(id + ": " + path.length + " steps");
  };
  let heapPrev = 0;
  const walkRoute = dt => {
    const cur = FW.cur;
    if (!cur) return;
    INTRO.lock = null;
    clock += dt;
    let a = P.a;
    if (wi >= path.length || cur.frames.length >= cfg.cap) {
      cur.over = true;
      return;
    }
    FW.dbg = [wi, path.length, waitT, clock];
    const tgt = path[wi],
      w = tgt.w;
    const dx = tgt.p[0] - P.x,
      dy = tgt.p[1] - P.y,
      d = Math.hypot(dx, dy);
    if (waitT > 0) {
      waitT -= dt;
      if (waitT <= 0) wi++;
    } else if (d < cfg.speed * dt + 0.02) {
      P.x = tgt.p[0];
      P.y = tgt.p[1];
      stuck = 0;
      if (w && w.wait) waitT = w.wait * cfg.waitK;
      else wi++;
    } else if (++stuck > 40) {
      // something holds you (a person in the way): carry on from the next step, and say so
      FW.log.push(cur.id + ": held at " + P.x.toFixed(1) + "," + P.y.toFixed(1) + " step " + wi);
      P.x = tgt.p[0];
      P.y = tgt.p[1];
      stuck = 0;
      wi++;
    } else {
      const k = (cfg.speed * dt) / d;
      P.x += dx * k;
      P.y += dy * k;
    }
    // look: along the way (with a fixed slow sweep either side), or at the spot while standing
    const sweep = Math.sin(clock * 1.3) * 0.45;
    const lk = waitT > 0 && path[wi].w && path[wi].w.look;
    const want = lk ? Math.atan2(lk[1] - P.y, lk[0] - P.x) : Math.atan2(dy, dx) + sweep;
    let da = want - a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    P.a = a + da * Math.min(1, dt * 6);
    P.vx = P.vy = 0;
  };
  // ---- the recorder around the page's own frame ----
  const ctx = () => {
    let running = 0;
    for (const L of LIFE.list) if (L.state === "run") running++;
    let seen = 0;
    for (const p of PEOPLE) if (!p.hidden && Math.hypot(p.x - P.x, p.y - P.y) < 14) seen++;
    return {
      at: [+P.x.toFixed(1), +P.y.toFixed(1)],
      people: seen,
      lifeRun: running,
      fx: typeof FXC === "number" ? FXC : 0,
      enemies: typeof ENEMIES !== "undefined" ? ENEMIES.length : 0,
    };
  };
  const orig = window.frame;
  let lastT = 0,
    n = 0;
  const frameW = function (t) {
    const cur = FW.cur;
    if (!cur) return orig.call(this, t);
    for (const k in acc) delete acc[k];
    for (const k in calls) delete calls[k];
    const fr = { c: 0 },
      t0 = performance.now();
    stack.push(fr);
    try {
      orig.call(this, t);
    } finally {
      stack.pop();
    }
    const tot = performance.now() - t0,
      gap = lastT ? t - lastT : 0;
    lastT = t;
    let heap = performance.memory ? performance.memory.usedJSHeapSize : 0;
    const gc = heap && heapPrev && heap < heapPrev - 524288;
    heapPrev = heap;
    if (n++ >= 5 && !cur.over) {
      // the first frames of a place are skipped: lazy models, caches
      const self = {};
      let sum = 0;
      for (const k in acc) {
        self[k] = +acc[k].toFixed(3);
        sum += acc[k];
      }
      self.other = +Math.max(0, tot - sum).toFixed(3);
      cur.frames.push({ tot: +tot.toFixed(3), gap: +gap.toFixed(2), self, calls: { ...calls }, gc, ...ctx() });
    }
    if (cur.over) {
      cur.ms = performance.now() - cur.t0;
      FW.cur = null;
      n = 0;
      lastT = 0;
      const next = FW.queue.shift();
      if (next) requestAnimationFrame(() => startPlace(next));
      else FW.done = true;
    }
  };
  window.frame = frameW;
  // route driver and timers on the walk mode
  const W = MODES.walk,
    upd0 = W.upd,
    draw0 = W.draw;
  W.upd = timed("upd.other", function (dt) {
    upd0(dt);
    if (!PAUSEO && !MENUO) walkRoute(0.05); // a fixed step a frame: the same route, whatever the machine
  });
  W.draw = timed("draw.other", draw0);
  // start (the page's #intro is already running its wake: skip it)
  const first = FW.queue.shift();
  requestAnimationFrame(() => startPlace(first));
}

// one place in its own browser (the memory of one level is dropped before the next; a crash costs only that place)
async function walkPlace(id, errs) {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(q => localStorage.setItem("drift.quality", q), QUAL);
  const pg = await ctx.newPage();
  pg.on("pageerror", e => (errs.push(e.stack), console.log("page error:", e.stack)));
  await pg.goto(URL);
  await pg.waitForTimeout(1200);
  await pg.evaluate(inPage, { places: [id], routes: ROUTES, speed: SPEED, waitK: QUICK ? 0.5 : 0.7, cap: +arg("--cap", 500) });
  const t0 = Date.now(),
    got = {};
  let log = [],
    failed = null;
  try {
    for (;;) {
      await pg.waitForTimeout(700);
      const r = await pg.evaluate(() => {
        const c = __fw.places[Object.keys(__fw.places)[0]];
        return { c: c && c.ms ? c : null, done: __fw.done, log: __fw.log, at: __fw.cur && __fw.cur.frames.length };
      });
      log = r.log;
      if (VERBOSE) console.log(id, r.at);
      if (r.c) Object.assign(got, { [id]: r.c });
      if (r.done) break;
      if (Date.now() - t0 > 400000) throw new Error("timed out");
    }
  } catch (e) {
    failed = id + ": " + e.message.split("\n")[0];
    console.log("stopped early: " + failed);
  }
  await b.close().catch(() => 0);
  return { got, log, failed };
}
(async () => {
  const errs = [],
    got = {},
    fails = [];
  let log = [];
  for (const id of PLACES) {
    const r = await walkPlace(id, errs);
    Object.assign(got, r.got);
    log = log.concat(r.log);
    if (r.failed) fails.push(r.failed);
  }
  const failed = fails.join("; ");
  const raw = { places: got, log };
  // ---- numbers ----
  const q = (a, p) => {
    const s = a.slice().sort((x, y) => x - y);
    return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : 0;
  };
  const r2 = v => +v.toFixed(2);
  const stat = a => ({
    median: r2(q(a, 0.5)),
    p95: r2(q(a, 0.95)),
    p99: r2(q(a, 0.99)),
    worst: r2(Math.max(0, ...a)),
    mean: r2(a.reduce((x, y) => x + y, 0) / (a.length || 1)),
  });
  const result = {
    when: new Date().toISOString(),
    quality: QUAL,
    speed: SPEED,
    browser: "chromium",
    places: {},
    errors: errs.slice(0, 5),
  };
  for (const id of PLACES) {
    const P_ = raw.places[id];
    if (!P_) continue;
    const F = P_.frames,
      tot = F.map(f => f.tot),
      gap = F.map(f => f.gap).filter(v => v > 0);
    // per-system: mean self ms over the frames, and the share of the mean frame; and the worst-frame (p95+) means
    const names = new Set();
    F.forEach(f => Object.keys(f.self).forEach(k => names.add(k)));
    const meanSelf = {},
      p95Self = {};
    const hi = F.slice()
      .sort((a, b2) => b2.tot - a.tot)
      .slice(0, Math.max(1, Math.ceil(F.length * 0.05)));
    for (const k of names) {
      meanSelf[k] = r2(F.reduce((s, f) => s + (f.self[k] || 0), 0) / F.length);
      p95Self[k] = r2(hi.reduce((s, f) => s + (f.self[k] || 0), 0) / hi.length);
    }
    const worst = F.map((f, i) => ({ i, ...f }))
      .sort((a, b2) => b2.tot - a.tot)
      .slice(0, 10)
      .map(f => ({
        frame: f.i,
        total: r2(f.tot),
        gap: f.gap,
        gc: f.gc,
        at: f.at,
        people: f.people,
        lifeRunning: f.lifeRun,
        fx: f.fx,
        top: Object.entries(f.self)
          .sort((a, b2) => b2[1] - a[1])
          .slice(0, 5)
          .map(([k, v]) => k + " " + v.toFixed(1)),
        calls: Object.fromEntries(
          Object.entries(f.calls).filter(([k]) =>
            ["voxPerson", "rigWarp", "actBuild", "personModel", "drawPerson", "drawSprite", "drawEnemy", "bakeLight"].includes(k),
          ),
        ),
      }));
    result.places[id] = {
      frames: F.length,
      seconds: r2(P_.ms / 1000),
      frame: stat(tot),
      gap: stat(gap),
      over16: F.filter(f => f.gap > 16.9).length,
      over33: F.filter(f => f.gap > 33.5).length,
      gcFrames: F.filter(f => f.gc).length,
      meanSelf,
      p95Self,
      worst,
    };
  }
  fs.mkdirSync(OUT, { recursive: true });
  const md = [];
  md.push(
    "# framewalk: real-loop frame times",
    "",
    `${result.when}, quality ${QUAL}, ${result.browser}, route pace ${SPEED} cells/s of game time. Frame = the page's own \`frame\` call (CPU, with timer wrappers: about 1-3% overhead); gap = wall time between frames (what you feel; headless is not vsync-capped by a screen, so a busy machine adds to it).`,
    "",
  );
  md.push(
    "| place | frames | median | p95 | p99 | worst | gap median | gap p95 | gap > 16.9 ms | gap > 33 ms |",
    "|---|---|---|---|---|---|---|---|---|---|",
  );
  for (const id in result.places) {
    const p = result.places[id];
    md.push(
      `| ${id} | ${p.frames} | ${p.frame.median} | ${p.frame.p95} | ${p.frame.p99} | ${p.frame.worst} | ${p.gap.median} | ${p.gap.p95} | ${p.over16} | ${p.over33} |`,
    );
  }
  for (const id in result.places) {
    const p = result.places[id];
    const top = Object.entries(p.meanSelf)
      .sort((a, b2) => b2[1] - a[1])
      .slice(0, 12);
    md.push(
      "",
      `## ${id}`,
      "",
      `${p.frames} frames over ${p.seconds} s. Self time per system (ms, mean over all frames | mean over the slowest 5% of frames):`,
      "",
      "| system | mean | slowest 5% |",
      "|---|---|---|",
    );
    for (const [k, v] of top) md.push(`| ${k} | ${v} | ${p.p95Self[k]} |`);
    md.push(
      "",
      "Worst 10 frames:",
      "",
      "| # | ms | gap | at | people | scenes running | fx | gc | top self (ms) | calls |",
      "|---|---|---|---|---|---|---|---|---|---|",
    );
    for (const w of p.worst)
      md.push(
        `| ${w.frame} | ${w.total} | ${w.gap} | ${w.at.join(",")} | ${w.people} | ${w.lifeRunning} | ${w.fx} | ${w.gc ? "yes" : ""} | ${w.top.join("; ")} | ${JSON.stringify(w.calls)} |`,
      );
  }
  if (failed) md.push("", "Stopped early: " + failed);
  if (errs.length) md.push("", "Page errors: " + errs.slice(0, 3).join(" | "));
  const text = md.join("\n") + "\n",
    json = JSON.stringify(result, null, 1);
  for (const name of ["framewalk-" + TAG, "framewalk-latest"]) {
    fs.writeFileSync(path.join(OUT, name + ".json"), json);
    fs.writeFileSync(path.join(OUT, name + ".md"), text);
  }
  console.log(text);
  console.log("written to " + OUT + "framewalk-" + TAG + ".{json,md}");
})();

// Glitch sweep: finds drawing holes and "hall of mirrors" areas in every level.  node drift-game/tools/glitchsweep.js
//   [--places berth-row,well,...] [--spots 40] [--angles 8] [--pitches 0,25,-25] [--quality 1] [--min 4] [--mirror 120]
//   [--out /mnt/project-files/drift/intro/engine/sweep/] [--stills 8]
// HOLES: for each spot (walkable cells spread over the level), angle and pitch, the frame buffer is filled with a magic value,
//   renderWalk runs (gun and crosshair left out), and every pixel still holding the magic value was never drawn. Neighbouring
//   holes join into one patch (size, box); patches under --min pixels are counted as specks, not reported one by one.
// MIRRORS: at pitch 0 the frame is drawn again after a 1.7 degree turn. A patch of >= --mirror pixels that is identical in both
//   frames while its content, shifted by the turn, would differ (so not flat dither) is fixed on screen: a hall of mirrors.
//   Also "stripes": 24+ identical adjacent columns of detailed content (a smear).
// Writes sweep.json, sweep.md and stills (sweep-<level>-<n>.png, the frame cropped round the patch) into --out.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html") + "#intro";
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const OUT = arg("--out", "/mnt/project-files/drift/intro/engine/sweep/").replace(/\/?$/, "/");
const PLACES = arg("--places", "");
const OPT = {
  spots: +arg("--spots", 40),
  angles: +arg("--angles", 8),
  pitches: arg("--pitches", "0,25,-25").split(",").map(Number),
  min: +arg("--min", 4),
  mirror: +arg("--mirror", 120),
};
const STILLS = +arg("--stills", 8);
const QUAL = arg("--quality", "1");

// runs in the page: sweep one level, return its findings
function sweepLevel([id, opt]) {
  const MAGIC = 65535;
  KC.off = true;
  INTRO.on = !!LEVELS[id].intro || ["berth-row", "well", "dry-cell", "docks"].includes(id);
  INTRO.lock = null;
  try {
    INTRO.on ? introGo(id) : (useLevel(id), resetRoom(0));
  } catch (e) {
    return { id, error: String(e) };
  }
  INTRO.lock = null;
  S.armed = false;
  while (LAZY.length) warmModels(50);
  const saveVM = drawViewmodel,
    saveCH = drawCrosshair;
  drawViewmodel = () => {};
  drawCrosshair = () => {};
  // the walkable cells, spread evenly (by floor height first where the level has heights)
  const walk = [];
  for (let y = 0; y < MH; y++)
    for (let x = 0; x < MW; x++)
      if (MAP[y][x] === "." && !(CUR.nowalk && CUR.nowalk[y * MW + x]) && spotFree(x + 0.5, y + 0.5, 0.3)) walk.push([x + 0.5, y + 0.5]);
  const spots = [[CUR.spawn[0], CUR.spawn[1]]];
  const n = Math.min(opt.spots - 1, walk.length);
  for (let i = 0; i < n; i++) spots.push(walk[Math.floor(((i + 0.5) * walk.length) / n)]);
  // flood fill a boolean mask into patches {n, x0, y0, x1, y1}
  const seen = new Uint8Array(W * H),
    stack = new Int32Array(W * H);
  const patches = (test, minN) => {
    seen.fill(0);
    const out = [];
    for (let s = 0; s < W * H; s++) {
      if (seen[s] || !test(s)) continue;
      let sp = 0,
        cnt = 0,
        x0 = W,
        y0 = H,
        x1 = 0,
        y1 = 0;
      stack[sp++] = s;
      seen[s] = 1;
      while (sp) {
        const i = stack[--sp],
          x = i % W,
          y = (i / W) | 0;
        cnt++;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
        if (x > 0 && !seen[i - 1] && test(i - 1)) ((seen[i - 1] = 1), (stack[sp++] = i - 1));
        if (x < W - 1 && !seen[i + 1] && test(i + 1)) ((seen[i + 1] = 1), (stack[sp++] = i + 1));
        if (y > 0 && !seen[i - W] && test(i - W)) ((seen[i - W] = 1), (stack[sp++] = i - W));
        if (y < H - 1 && !seen[i + W] && test(i + W)) ((seen[i + W] = 1), (stack[sp++] = i + W));
      }
      if (cnt >= minN) out.push({ n: cnt, x0, y0, x1, y1 });
    }
    return out;
  };
  const draw = (x, y, a, pitch) => {
    TIME += 1 / 60;
    FDT = 1 / 60;
    Object.assign(P, { x, y, ex: x, ey: y, a, vx: 0, vy: 0, pitch, down: 0 });
    FB.fill(MAGIC);
    renderWalk();
  };
  const T = { draw: 0, patch: 0 };
  const res = { id, views: 0, holeViews: 0, holePx: 0, specks: 0, mirrorViews: 0, holes: [], mirrors: [], stripes: [] };
  const hole = (a, b) => FB[b] === MAGIC;
  const A = new Uint16Array(W * H),
    M = new Uint8Array(W * H);
  for (const [x, y] of spots) {
    // let the player's own update place the eye (floor height) once
    Object.assign(P, { x, y, ex: x, ey: y, vx: 0, vy: 0 });
    MODES.walk.upd(1 / 60);
    for (let k = 0; k < opt.angles; k++) {
      const a = (k * 2 * Math.PI) / opt.angles + 0.2;
      for (const pitch of opt.pitches) {
        draw(x, y, a, pitch);
        res.views++;
        const ps = patches(i => FB[i] === MAGIC, 1);
        const big = ps.filter(p => p.n >= opt.min);
        res.specks += ps.length - big.length;
        if (big.length) {
          res.holeViews++;
          for (const p of big) {
            res.holePx += p.n;
            res.holes.push({ spot: [+x.toFixed(2), +y.toFixed(2)], angle: +a.toFixed(3), pitch, ...p });
          }
        }
        if (pitch !== 0) continue;
        // mirrors: the same view turned a little; look for textured patches that did not change
        A.set(FB);
        draw(x, y, a + 0.03, pitch);
        // a pure turn moves the picture sideways by about dx pixels; a pixel that stays and whose turned-by-dx neighbours differ
        // is not just flat dither: it is fixed on the screen
        const dx = Math.max(2, Math.round((0.03 * W) / 1.32));
        // judged on 4x4 blocks of brightness, so flat dither is ignored: the block is the same in both frames, but the block
        // dx pixels either side in the first frame is clearly different (so there is real detail that should have moved)
        const lum = (F, x0, y0) => {
          let t = 0;
          for (let y = y0; y < y0 + 4; y++) for (let x = x0; x < x0 + 4; x++) t += XRGB[F[y * W + x] * 3] + XRGB[F[y * W + x] * 3 + 1] + XRGB[F[y * W + x] * 3 + 2];
          return t / 48;
        };
        M.fill(0);
        for (let by = 0; by + 4 <= H; by += 4)
          for (let bx = dx; bx + 4 + dx <= W; bx += 4) {
            const f = lum(FB, bx, by);
            if (Math.abs(lum(A, bx, by) - f) > 1.5) continue;
            if (Math.abs(lum(A, bx - dx, by) - f) < 8 || Math.abs(lum(A, bx + dx, by) - f) < 8) continue;
            if (FB[by * W + bx] === MAGIC) continue;
            for (let y = by; y < by + 4; y++) M.fill(1, y * W + bx, y * W + bx + 4);
          }
        const same = i => M[i] === 1;
        const ms = patches(same, opt.mirror).filter(p => p.x1 - p.x0 >= 8 && p.y1 - p.y0 >= 8); // thin edges (poles) are not mirrors
        if (ms.length) {
          res.mirrorViews++;
          for (const p of ms) res.mirrors.push({ spot: [+x.toFixed(2), +y.toFixed(2)], angle: +a.toFixed(3), pitch, ...p });
        }
        // stripes: runs of identical adjacent columns with detail
        let run = 0;
        for (let c = 1; c < W; c++) {
          let eq = 0,
            det = 0;
          for (let r = 0; r < H; r++) {
            const i = r * W + c;
            if (A[i] === A[i - 1] && A[i] !== MAGIC) eq++;
            if (r && A[i] !== A[i - W]) det++;
          }
          if (eq > H * 0.98 && det > H * 0.25) run++;
          else {
            if (run >= 24) res.stripes.push({ spot: [+x.toFixed(2), +y.toFixed(2)], angle: +a.toFixed(3), pitch, x0: c - run, x1: c, y0: 0, y1: H - 1, n: run });
            run = 0;
          }
        }
      }
    }
  }
  drawViewmodel = saveVM;
  drawCrosshair = saveCH;
  res.size = [MW, MH];
  res.spots = spots.length;
  return res;
}
// runs in the page: show one view normally (post pass on) for a still
function showView([x, y, a, pitch]) {
  Object.assign(P, { x, y, ex: x, ey: y, a, vx: 0, vy: 0, pitch, down: 0 });
  MODES.walk.upd(1 / 60);
  Object.assign(P, { a, pitch });
  introFade(0);
  const vm = drawViewmodel,
    ch = drawCrosshair;
  drawViewmodel = drawCrosshair = () => {};
  renderWalk();
  present();
  drawViewmodel = vm;
  drawCrosshair = ch;
  const r = cv.getBoundingClientRect();
  return { r: [r.left, r.top, r.width, r.height], W, H };
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(q => {
    localStorage.setItem("drift.quality", q);
    window.requestAnimationFrame = () => 0;
    let s = 7;
    Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  }, QUAL);
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  const all = await pg.evaluate(() => Object.keys(LEVELS));
  const ids = PLACES ? PLACES.split(",") : all;
  const results = [];
  for (const id of ids) {
    const t = Date.now();
    const r = await pg.evaluate(sweepLevel, [id, OPT]);
    r.secs = +((Date.now() - t) / 1000).toFixed(1);
    results.push(r);
    console.log(id, r.error || `${r.views} views, ${r.holeViews} with holes (${r.holes.length} patches, ${r.holePx} px, ${r.specks} specks), ${r.mirrors.length} mirror patches, ${r.stripes.length} stripes, ${r.secs}s`);
  }
  // stills: the worst few patches of all, by size
  const worst = [];
  for (const r of results)
    for (const kind of ["holes", "mirrors", "stripes"]) for (const p of r[kind] || []) worst.push({ level: r.id, kind, p });
  worst.sort((a, b) => b.p.n - a.p.n);
  const taken = {},
    stills = [];
  for (const w of worst) {
    const key = w.level + w.kind;
    if ((taken[key] = (taken[key] || 0) + 1) > STILLS) continue;
    await pg.evaluate(id => {
      INTRO.on = ["berth-row", "well", "dry-cell", "docks"].includes(id) || !!LEVELS[id].intro;
      INTRO.lock = null;
      CUR && LEVEL && LEVEL.id === id ? 0 : INTRO.on ? introGo(id) : (useLevel(id), resetRoom(0));
      INTRO.lock = null;
    }, w.level);
    const v = await pg.evaluate(showView, [...w.p.spot, w.p.angle, w.p.pitch]);
    const k = v.r[2] / v.W,
      m = 24;
    const x0 = Math.max(0, w.p.x0 - m),
      y0 = Math.max(0, w.p.y0 - m),
      x1 = Math.min(v.W, w.p.x1 + 1 + m),
      y1 = Math.min(v.H, w.p.y1 + 1 + m);
    const name = `sweep-${w.level}-${w.kind}-${taken[key]}.png`;
    const full = name.replace(".png", "-full.png");
    await pg.screenshot({ path: OUT + full, clip: { x: v.r[0], y: v.r[1], width: v.r[2], height: v.r[3] } });
    await pg.screenshot({ path: OUT + name, clip: { x: v.r[0] + x0 * k, y: v.r[1] + y0 * k, width: (x1 - x0) * k, height: (y1 - y0) * k } });
    w.p.still = name;
    stills.push(name);
  }
  fs.writeFileSync(OUT + "sweep.json", JSON.stringify({ options: OPT, quality: QUAL, errors: errs, results }, null, 1));
  // markdown
  let md = `# Glitch sweep\n\nTool: \`node drift-game/tools/glitchsweep.js\` (options ${JSON.stringify(OPT)}, quality ${QUAL}, buffer ${320 * QUAL}x${180 * QUAL}).\nHole = pixel never drawn by renderWalk (frame buffer pre-filled with a magic value). Spot is the camera cell [x, y], angle in radians (0 = +x), pitch in pixels.\n\n| level | views | views with holes | hole patches | hole px | specks | mirror patches | stripes |\n|---|---|---|---|---|---|---|---|\n`;
  for (const r of results)
    md += r.error ? `| ${r.id} | error: ${r.error} |\n` : `| ${r.id} | ${r.views} | ${r.holeViews} | ${r.holes.length} | ${r.holePx} | ${r.specks} | ${r.mirrors.length} | ${r.stripes.length} |\n`;
  for (const r of results) {
    if (r.error) continue;
    for (const [kind, title] of [["holes", "Holes"], ["mirrors", "Hall of mirrors (static textured patch after a turn)"], ["stripes", "Stripes (identical columns)"]]) {
      const list = (r[kind] || []).slice().sort((a, b) => b.n - a.n);
      if (!list.length) continue;
      md += `\n## ${r.id}: ${title} (${list.length}, worst 15)\n\n| size px | box x0,y0-x1,y1 | spot | angle | pitch | still |\n|---|---|---|---|---|---|\n`;
      for (const p of list.slice(0, 15)) md += `| ${p.n} | ${p.x0},${p.y0}-${p.x1},${p.y1} | ${p.spot} | ${p.angle} | ${p.pitch} | ${p.still ? `[${p.still}](${p.still})` : ""} |\n`;
    }
  }
  if (errs.length) md += `\nPage errors: ${errs.slice(0, 5).join("; ")}\n`;
  fs.writeFileSync(OUT + "sweep.md", md);
  console.log("wrote", OUT + "sweep.md", stills.length, "stills", errs.length ? "page errors: " + errs[0] : "");
  await b.close();
})();

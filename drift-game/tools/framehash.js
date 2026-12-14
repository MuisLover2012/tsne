// Frame hashes: renders every level from a few fixed spots with a fixed clock and fixed random numbers and prints a hash of each
// frame, so a change that should keep the pictures identical can prove it.
//   node drift-game/tools/framehash.js --save            write the baseline (hashes + a small picture per spot)
//   node drift-game/tools/framehash.js                   compare with the baseline: lists the spots that changed, and saves
//                                                        a picture of each (baseline | now | changed pixels in red)
// Options: --base FILE (baseline, default /tmp/framehash/base.json)   --out DIR (pictures, default /tmp/framehash)
//          --levels well,docks (only these)   --spots N (spots per level, default 5: the spawn and N-1 spread over the level)
//          --list (print every hash)   --quality 1|1.5|2 (frame size, default 1.5, the game's own default)
// Run it once with --save BEFORE your change (git stash is not needed: just run it on the commit you start from), then without
// --save after. Spots are chosen from the level's own map (spawn, then open cells spread evenly, each facing its longest view), so
// a level's spots move when its map changes: those show up as "new"/"gone", the rest as "changed" only when the picture differs.
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const args = process.argv.slice(2),
  arg = (k, d) => (args.includes(k) ? args[args.indexOf(k) + 1] : d),
  SAVE = args.includes("--save"),
  OUT = arg("--out", "/tmp/framehash"),
  BASE = arg("--base", path.join(OUT, "base.json")),
  ONLY = arg("--levels", "") ? arg("--levels", "").split(",") : null,
  NSPOT = +arg("--spots", 5),
  QUALITY = arg("--quality", "1.5");
const png = u => Buffer.from(u.slice(u.indexOf(",") + 1), "base64");
(async () => {
  fs.mkdirSync(path.join(OUT, "base"), { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 640, height: 360 } });
  await ctx.addInitScript(q => {
    localStorage.setItem("drift.quality", q);
    localStorage.setItem("drift.gpu", "0");
    window.requestAnimationFrame = () => 0; // nothing draws or moves but what we ask for
    window.__seed = n => {
      let a = (0x9e3779b9 ^ Math.imul(n + 1, 0x85ebca6b)) | 0;
      Math.random = () => {
        a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    };
    window.__seed(0);
  }, QUALITY);
  const pg = await ctx.newPage(),
    errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(800);
  // in the page: the level ids, then for a level its spots, and a frame (hash and pixels) for a spot
  await pg.evaluate(() => {
    // how far you can see from (x, y) along angle a, in cells (to 40)
    const view = (x, y, a) => {
      let d = 0;
      while (d < 40 && !solid(x + Math.cos(a) * d, y + Math.sin(a) * d)) d += 0.25;
      return d;
    };
    // the level's spots: the spawn, then open cells spread evenly through the map in reading order, each facing its longest view
    window.__spots = (id, n) => {
      useLevel(id);
      resetRoom(0);
      const open = [];
      for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) if (!solid(x + 0.5, y + 0.5)) open.push([x + 0.5, y + 0.5]);
      const out = [["spawn", CUR.spawn[0], CUR.spawn[1], CUR.spawn[2]]];
      for (let k = 1; k < n && open.length; k++) {
        const [x, y] = open[Math.floor((open.length * (2 * k - 1)) / (2 * n - 2))];
        let best = 0,
          ba = 0;
        for (let i = 0; i < 16; i++) {
          const v = view(x, y, (i * Math.PI) / 8);
          if (v > best + 0.01) ((best = v), (ba = (i * Math.PI) / 8));
        }
        out.push(["s" + k, x, y, ba]);
      }
      return out;
    };
    // one frame from a spot: the level reset, the clock and the random numbers fixed; it is drawn twice (the second is the picture:
    // the first lets anything that builds on a first frame settle)
    window.__frame = (id, i, x, y, a) => {
      useLevel(id);
      resetRoom(0);
      while (LAZY.length) warmModels(50);
      INTRO.on = false;
      TIME = 100;
      FDT = 1 / 60;
      Object.assign(P, { x, y, a, pitch: 0, vx: 0, vy: 0 });
      for (let k = 0; k < 2; k++) {
        __seed(i * 2 + k);
        renderWalk();
        present();
      }
      let h = 2166136261;
      for (let k = 0; k < U32.length; k++) h = Math.imul(h ^ U32[k], 16777619);
      const c = document.createElement("canvas");
      c.width = W;
      c.height = H;
      c.getContext("2d").putImageData(new ImageData(new Uint8ClampedArray(IMG.data), W, H), 0, 0);
      return { hash: (h >>> 0).toString(16).padStart(8, "0"), png: c.toDataURL("image/png") };
    };
    // the baseline picture next to this one with the changed pixels in red: [base | now | diff]; returns the picture and the count
    window.__diff = async (baseUrl, nowUrl) => {
      const load = u =>
        new Promise(r => {
          const im = new Image();
          im.onload = () => r(im);
          im.src = u;
        });
      const [A, B] = await Promise.all([load(baseUrl), load(nowUrl)]);
      const px = im => {
        const c = document.createElement("canvas");
        c.width = im.width;
        c.height = im.height;
        const g = c.getContext("2d");
        g.drawImage(im, 0, 0);
        return g.getImageData(0, 0, im.width, im.height);
      };
      const a = px(A),
        bb = px(B),
        w = B.width,
        h = B.height,
        c = document.createElement("canvas");
      c.width = w * 3;
      c.height = h;
      const g = c.getContext("2d"),
        d = new ImageData(w, h);
      let n = 0;
      for (let i = 0; i < w * h; i++) {
        const same = a.width === w && a.data[i * 4] === bb.data[i * 4] && a.data[i * 4 + 1] === bb.data[i * 4 + 1] && a.data[i * 4 + 2] === bb.data[i * 4 + 2];
        n += same ? 0 : 1;
        for (let k = 0; k < 3; k++) d.data[i * 4 + k] = same ? bb.data[i * 4 + k] >> 2 : k === 0 ? 255 : 0;
        d.data[i * 4 + 3] = 255;
      }
      g.drawImage(A, 0, 0);
      g.drawImage(B, w, 0);
      g.putImageData(d, w * 2, 0);
      return { png: c.toDataURL("image/png"), n };
    };
  });
  const ids = (await pg.evaluate(() => Object.keys(LEVELS))).filter(id => !ONLY || ONLY.includes(id));
  const now = {},
    pics = {};
  for (const id of ids) {
    const spots = await pg.evaluate(([id, n]) => __spots(id, n), [id, NSPOT]);
    for (const [i, [name, x, y, a]] of spots.entries()) {
      const r = await pg.evaluate(([id, i, x, y, a]) => __frame(id, i, x, y, a), [id, i, x, y, a]);
      const key = id + "/" + name;
      now[key] = { hash: r.hash, at: [+x.toFixed(2), +y.toFixed(2), +a.toFixed(2)] };
      pics[key] = r.png;
      if (args.includes("--list")) console.log(r.hash + "  " + key);
    }
  }
  const file = key => path.join(OUT, "base", key.replace("/", "--") + ".png");
  if (SAVE) {
    for (const k of Object.keys(now)) fs.writeFileSync(file(k), png(pics[k]));
    fs.writeFileSync(BASE, JSON.stringify({ quality: QUALITY, frames: now }, null, 1));
    console.log("saved " + Object.keys(now).length + " frame hashes of " + ids.length + " levels to " + BASE);
  } else {
    if (!fs.existsSync(BASE)) {
      console.log("no baseline at " + BASE + ": run with --save first");
      process.exit(2);
    }
    const base = JSON.parse(fs.readFileSync(BASE, "utf8")).frames;
    // only the levels we drew are compared when --levels is given
    const inScope = k => !ONLY || ONLY.includes(k.split("/")[0]);
    const changed = [],
      fresh = Object.keys(now).filter(k => !base[k]),
      gone = Object.keys(base).filter(k => inScope(k) && !now[k]);
    let same = 0;
    for (const k of Object.keys(now)) {
      if (!base[k]) continue;
      if (base[k].hash === now[k].hash) {
        same++;
        continue;
      }
      let n = "?";
      if (fs.existsSync(file(k))) {
        const d = await pg.evaluate(([a, c]) => __diff(a, c), ["data:image/png;base64," + fs.readFileSync(file(k)).toString("base64"), pics[k]]);
        n = d.n;
        fs.writeFileSync(path.join(OUT, "diff-" + k.replace("/", "--") + ".png"), png(d.png));
      }
      changed.push(k);
      console.log("CHANGED " + k + "  " + base[k].hash + " -> " + now[k].hash + "  " + n + " pixels  diff-" + k.replace("/", "--") + ".png");
    }
    for (const k of fresh) console.log("new     " + k + "  " + now[k].hash);
    for (const k of gone) console.log("gone    " + k);
    console.log(`${same} same, ${changed.length} changed, ${fresh.length} new, ${gone.length} gone (pictures in ${OUT})`);
    if (errs.length) console.log("page errors:", errs.slice(0, 3));
    await b.close();
    process.exit(changed.length || gone.length ? 1 : 0);
  }
  if (errs.length) console.log("page errors:", errs.slice(0, 3));
  await b.close();
})();

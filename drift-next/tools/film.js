// See a scene as you would: a sheet of pictures, or a small film, with everything on the screen (bars, titles, bubbles, HUD).
//   node tools/film.js SCENE [OUT.jpg] [--mp4 OUT.mp4] ...
// SCENE: a chapter (grandTry: taken gather lung quota eye breakout), a place id (you stand at its beginning), or code run in the page: "arriveGo()"
//   --place ID     open this place first (for code that wants one)         --secs N    how long (default: until the scenes are over and 2 s more, at most 40)
//   --every N      a picture every so many seconds (default: 12 pictures)   --skip N    let so many seconds go by first
//   --fps N        of the film (24)                                         --size WxH  640x360
//   --do "4:EXPR"  code at that second (again for more; "0.5:pressUse()")   --hold "W ShiftLeft"  keys held (codes, or a letter)
//   --cut          only the picture of the 3D, no words (much faster for a film)   --shots  only list the scene's shots and what is wrong with them
//   --fine         steps of 1/60 s also without a film (left out: 1/30, twice as fast)
//   --real         pictures as the browser itself shows them (left out: the page's words are painted over the 3D by hand: many times faster, very nearly the same)
//   --frames DIR   keeps the single pictures too: DIR/00000.jpg ... (with --size 960x540: a chapter's pictures)
//   --as ID        a background (deck, guard ...)                            --own FILE   also run this file in the page first
// It tells: each shot as it begins, a camera inside a wall, faults, and where you stand at the end.
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"), os = require("os"), { execFileSync } = require("child_process"); // prettier-ignore
const args = process.argv.slice(2),
  has = k => args.includes(k) && !!args.splice(args.indexOf(k), 1),
  take = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d),
  all = k => { const out = []; for (let v; (v = take(k)); ) out.push(v); return out; }; // prettier-ignore
const mp4 = take("--mp4"), secs = +take("--secs", 0), every = +take("--every", 0), skip = +take("--skip", 0), fps = +take("--fps", 24), size = take("--size", "640x360").split("x").map(Number); // prettier-ignore
const frames = take("--frames"), place = take("--place"), as = take("--as"), own = take("--own"), hold = take("--hold", ""), cut = has("--cut"), fine = has("--fine"), real = has("--real"), only = has("--shots"); // prettier-ignore
const does = all("--do").map(s => [parseFloat(s), s.slice(s.indexOf(":") + 1)]).sort((a, b) => a[0] - b[0]);
const [scene, sheet] = args;
if (!scene) return console.log(fs.readFileSync(__filename, "utf8").split("\nconst")[0]);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "film-"));
let b;
const over = setTimeout(() => (console.log("film: too long, stopped"), b && b.close(), process.exit(1)), 1000 * +(process.env.FILM_MOST || 280));
(async () => {
  b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"] });
  try {
    const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.on("pageerror", e => console.log("ERR", (e.stack || e.message).slice(0, 500)));
    p.on("console", m => ["error", "warning"].includes(m.type()) && !/GPU stall|GL Driver/.test(m.text()) && console.log(m.type() === "error" ? "ERR" : "   !", m.text().slice(0, 500)));
    await p.addInitScript(() => (window.requestAnimationFrame = () => 0));
    await p.goto("file://" + path.resolve(__dirname, "../index.html"), { timeout: 120000 });
    if (own) await p.addScriptTag({ path: own });
    // begin
    await p.evaluate(
      ([scene, place, as, hold, FINE]) => {
        const E = eval; // (what the page's own names mean)
        window.FILMING = { t: 0, shot: "", said: [], scene: null, n: 0 };
        if (as && typeof whoFrom === "function") factSet("you.from", as);
        document.getElementById("start").hidden = true;
        if (place) (playPart(place), PLACE.id !== place && console.error("no place " + place));
        if (typeof GRAND !== "undefined" && GRAND.some(g => g[0] === scene)) grandTry(scene);
        else if (PLACES[scene]) playPart(scene);
        else {
          if (!place && !PLAYING) playGo();
          E(scene);
        }
        const film = () => typeof OPENING === "object" && OPENING.on; // (the film before a new game runs behind no menu and is not play)
        if (!PLAYING && !film()) playGo();
        const keys = hold.split(" ").filter(Boolean).map(k => (k.length === 1 ? "Key" + k.toUpperCase() : k)); // prettier-ignore
        FILMING.go = secs => {
          for (let t = 0; t < secs - 1e-6; t += FINE) {
            const dt = Math.min(FINE, secs - t);
            if (!PLAYING && !film()) playGo(); // (a page in the back goes to its menu)
            for (const k of keys) KEYS[k] = true;
            time += dt;
            frameDt = dt;
            tick(dt);
            FILMING.t += dt;
            // (hands, prompts and the figure go with every step, as when they are drawn)
            const cam = bodyCam(1);
            useLook(cam);
            handsPlace(cam);
            selfPlace(cam);
            const S = STAGE.on, id = S ? (S.id || "scene") + " shot " + STAGE.i : ""; // prettier-ignore
            if (id !== FILMING.shot) {
              const c = S && (S.shots || [])[STAGE.i];
              FILMING.said.push(`${FILMING.t.toFixed(1)} s  ${id ? `${id}${c ? ` (${c.t} s${c.eyes ? ", your own eyes" : ""})` : ""} in ${PLACE.id}` : "your own eyes again"}`);
              FILMING.shot = id;
              if (S) FILMING.n++;
            }
          }
          return FILMING.said.splice(0);
        };
        FILMING.draw = lab => {
          drawNow();
          let e = document.getElementById("filmlab");
          if (!e) ((e = document.body.appendChild(document.createElement("div"))), (e.id = "filmlab"), (e.style = "position:fixed;right:6px;top:4px;font:12px monospace;color:#fff;text-shadow:0 0 3px #000;z-index:99"));
          e.textContent = lab ? `${FILMING.t.toFixed(1)} s ${FILMING.shot}` : "";
        };
      },
      [scene, place, as, hold, mp4 || fine ? 1 / 60 : 1 / 30],
    );
    const css = fs.readFileSync(path.resolve(__dirname, "../index.html"), "utf8").match(/href="([^"]+\.css)"/g).map(m => fs.readFileSync(path.resolve(__dirname, "..", m.slice(6, -1)), "utf8")).join("\n"); // prettier-ignore
    await p.evaluate(css => {
      const out = document.createElement("canvas"), c = out.getContext("2d"); // prettier-ignore
      // the 3D, and over it all that stands on the page, as a picture inside a picture (nothing waits for the screen that way)
      FILMING.paint = async words => {
        ((out.width = innerWidth), (out.height = innerHeight), (c.imageSmoothingEnabled = false));
        drawNow();
        const r = cv.getBoundingClientRect();
        c.drawImage(cv, r.left, r.top, r.width, r.height);
        if (words) {
          const own = [...document.querySelectorAll("style")].map(e => e.textContent).join("\n"), ser = new XMLSerializer(); // prettier-ignore
          const all = [...document.body.children].filter(e => e !== cv && e.id !== "start" && !["SCRIPT", "STYLE"].includes(e.tagName) && getComputedStyle(e).display !== "none").map(e => ser.serializeToString(e)).join(""); // prettier-ignore
          const cls = e => `class="${e.className}" style="${(e.getAttribute("style") || "").replace(/"/g, "'")}"`;
          const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${innerWidth}" height="${innerHeight}"><foreignObject width="100%" height="100%"><html xmlns="http://www.w3.org/1999/xhtml" ${cls(document.documentElement)}><style><![CDATA[${css}\n${own}\nhtml,body{background:none!important;height:${innerHeight}px;width:${innerWidth}px;display:block}*{animation:none!important;transition:none!important}]]></style><body ${cls(document.body)}>${all}</body></html></foreignObject></svg>`;
          const img = new Image();
          img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
          await img.decode().catch(e => console.error("film: the page's words could not be painted: " + e.message));
          if (img.naturalWidth) c.drawImage(img, 0, 0);
        }
        return out.toDataURL("image/jpeg", 0.92);
      };
    }, css);
    let t = 0;
    const go = async to => {
      while (t < to - 1e-6) {
        const next = does.length && does[0][0] <= to ? Math.max(t, does[0][0]) : to, n = Math.min(next, t + 2); // prettier-ignore
        if (n > t) for (const l of await p.evaluate(s => FILMING.go(s), n - t)) console.log(l);
        t = n;
        while (does.length && does[0][0] <= t + 1e-6) await p.evaluate(x => void (0, eval)(x), does.shift()[1]);
      }
    };
    if (skip) await go(skip);
    // how long: what is told, or till the scenes are over (looked at by what the scene says of itself)
    const left = () => p.evaluate(() => (STAGE.on ? STAGE.on.long - STAGE.t : 0));
    let most = secs;
    if (!most) most = Math.min(40, Math.max(6, (await left()) + 2));
    const start = t, step = mp4 ? 1 / fps : every || most / 12, n = Math.max(1, Math.round(most / step)); // prettier-ignore
    let shots = 0;
    // (straight from the browser: on a busy machine the usual way waits for frames that never come. If this does too, the 3D alone)
    const cdp = await p.context().newCDPSession(p);
    const shoot = async () => {
      let got = null;
      for (const most of [2500, 6000, 12000]) {
        got = await Promise.race([cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 90, optimizeForSpeed: true }).catch(() => null), new Promise(r => setTimeout(r, most))]);
        if (got) break;
        await p.evaluate(() => ((document.body.style.outline = document.body.style.outline ? "" : "0 solid"), drawNow())); // (asked again, with something new on the page)
      }
      if (got) return Buffer.from(got.data, "base64");
      console.log(`   ! picture ${shots}: without its words (the machine is too busy)`);
      return Buffer.from((await p.evaluate(() => (drawNow(), cv.toDataURL("image/jpeg", 0.92)))).split(",")[1], "base64");
    };
    for (let i = 0; i < n; i++) {
      await go(start + (i + (mp4 ? 0 : 0.5)) * step);
      if (only) continue;
      await p.evaluate(l => FILMING.draw(l), !mp4);
      const file = path.join(dir, String(shots++).padStart(5, "0") + ".jpg");
      fs.writeFileSync(file, real ? await shoot() : Buffer.from((await p.evaluate(w => FILMING.paint(w), !cut)).split(",")[1], "base64"));
    }
    await go(start + most);
    console.log(await p.evaluate(() => `end: ${FILMING.t.toFixed(1)} s, place ${PLACE.id}, you at ${[BODY.x, BODY.y, BODY.z].map(n => n.toFixed(2))}, scene ${STAGE.on ? "still on: " + (STAGE.on.id || "") : "over"}, ${FILMING.n} shots, music ${typeof SCORE === "object" ? SCORE.mood : ""}`));
    if (only) return;
    if (frames) (fs.mkdirSync(frames, { recursive: true }), fs.readdirSync(dir).forEach(f => fs.copyFileSync(path.join(dir, f), path.join(frames, f))));
    const ff = a => execFileSync("/usr/bin/ffmpeg", ["-y", "-loglevel", "error", ...a]);
    if (mp4) (ff(["-framerate", String(fps), "-i", dir + "/%05d.jpg", "-pix_fmt", "yuv420p", "-crf", "20", mp4]), console.log(mp4));
    if (sheet) {
      const cols = shots < 3 ? shots : 3, pick = mp4 ? Math.max(1, Math.floor(shots / 12)) : 1, m = Math.min(mp4 ? 12 : shots, Math.ceil(shots / pick)); // prettier-ignore
      ff(["-i", dir + "/%05d.jpg", "-vf", `select=not(mod(n\\,${pick})),scale=${Math.min(size[0], 640)}:-2,tile=${cols}x${Math.ceil(m / cols)}:padding=4`, "-frames:v", "1", "-q:v", "3", "-fps_mode", "vfr", sheet]);
      console.log(sheet);
    }
  } catch (e) {
    console.log("ERR", e.message.slice(0, 900));
    process.exitCode = 1;
  } finally {
    clearTimeout(over);
    fs.rmSync(dir, { recursive: true, force: true });
    await Promise.race([b.close(), new Promise(r => setTimeout(r, 8000))]);
    process.exit();
  }
})();

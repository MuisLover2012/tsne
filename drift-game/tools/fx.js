// Watch effects (js/05c-fx.js) frame by frame: a scripted run, drawn from a fixed clock with seeded luck, into a clip.
//   node drift-game/tools/fx.js                     your runner flying: thrust, boost, a hard turn, coasting (chase view)
//   node drift-game/tools/fx.js --cam side          the same run from beside the ship, to see the plume's shape
//   node drift-game/tools/fx.js --cam orbit         a camera that circles the ship as it flies
//   node drift-game/tools/fx.js --deck --seconds 16 on foot: a pillar shot until it leaks and fills the air with haze, then blows
//   --seconds 8  --fps 30  --size 1280x720  --seed 3  --out /tmp/drift-fx  --sheet (a contact sheet, no clip)
// Output: OUT/fx.mp4 (or fx-sheet.png), and fx-<time>.png stills every second. Needs ffmpeg.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { spawn, execFileSync } = require("child_process");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const has = k => args.includes("--" + k);
const OUT = opt("out", "/tmp/drift-fx"),
  SECS = +opt("seconds", 8),
  FPS = +opt("fps", 30),
  SEED = +opt("seed", 3),
  CAM = opt("cam", "chase"),
  [VW, VH] = opt("size", "1280x720").split("x").map(Number);
fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  // the game's own loop held, the best detail, the same luck every run
  await pg.addInitScript(
    seed => {
      localStorage.setItem("drift.quality", "2");
      window.requestAnimationFrame = () => 0;
      let s = seed;
      Math.random = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    },
    SEED * 7919 + 1,
  );
  await pg.goto(URL);
  await pg.waitForTimeout(500);
  await pg.evaluate(
    ([deck, cam]) => {
      $("clickplay").style.display = "none";
      if (deck) {
        // the training deck's east hall, nobody about: you a few steps from a pillar, looking at it
        resetRoom(0);
        ENEMIES.length = 0;
        const q = PILLARS.find(q => !solid(q.x - 1.5, q.y + 0.5) && !solid(q.x - 2.8, q.y + 0.5)) || PILLARS[0];
        Object.assign(P, { x: q.x - 2.3, y: q.y + 0.9, a: Math.atan2(-0.4, 2.8) });
        // the run: rounds into two spots on its face (scars that leak, then jet steam, filling the air with haze), a few
        // shots of your own, then it blows and burns
        window.fxDeckStep = t => {
          // five rounds into one spot (a jet), four into another higher up
          for (const [k, z] of [
            [0.4, 0.5],
            [0.8, 0.5],
            [1.2, 0.5],
            [1.6, 0.5],
            [2, 0.5],
            [2.6, 1.05],
            [3, 1.05],
            [3.4, 1.05],
            [3.8, 1.05],
          ])
            if (Math.abs(t - k) < 0.008) hitPillar(q.x + 0.01, q.y + 0.5, SHOT.body, "you", z, 1, 0);
          if ([5.2, 5.5, 5.8].some(s => Math.abs(t - s) < 0.008)) shootWalk();
          if (Math.abs(t - 11) < 0.008) hitPillar(q.x + 0.5, q.y + 0.5, 1e4, "you");
          S.hp = 100;
        };
        return;
      }
      startFlight();
      SF.on = null; // no fight: just the flying
      if (cam !== "chase") {
        const own = flightCamera;
        // a camera off the ship's side (or circling it), looking at it
        flightCamera = () => {
          own();
          const a = cam === "orbit" ? TIME * 0.5 : Math.PI / 2,
            B = SH.B,
            off = toWorld([0, 0, 0], B, [Math.cos(a) * -9 + 2, Math.sin(a) * 9, 2.2]),
            p = [SH.x + off[0], SH.y + off[1], SH.z + off[2]],
            f = norm3([SH.x - B.f[0] * 4 - p[0], SH.y - B.f[1] * 4 - p[1], SH.z - B.f[2] * 4 - p[2]]),
            r = norm3(cross3(B.u, f));
          Object.assign(EC, { x: p[0], y: p[1], z: p[2], f, r, u: cross3(f, r) });
        };
      }
      // the run: thrust, boost, a hard turn under boost, let go and coast
      window.fxInput = t => {
        keys.KeyW = t > 0.5 && t < 5.5;
        keys.ShiftLeft = t > 2.2 && t < 5.5;
        keys.ArrowRight = t > 3.6 && t < 5;
        keys.ArrowUp = t > 4.2 && t < 4.8;
      };
    },
    [has("deck"), CAM],
  );
  const sheet = has("sheet");
  const ff = sheet
    ? null
    : spawn(
        "ffmpeg",
        ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-"]
          .concat(["-vf", `scale=${VW}:${VH}:flags=neighbor`, "-pix_fmt", "yuv420p", "-c:v", "libx264", "-crf", "18"])
          .concat([path.join(OUT, "fx.mp4")]),
        { stdio: ["pipe", "inherit", "inherit"] },
      );
  const per = Math.max(1, Math.round(60 / FPS)),
    stills = [];
  for (let f = 0; f < SECS * 60; f++) {
    const shot = f % per === 0;
    const png = await pg.evaluate(
      ([shot, deck]) => {
        const dt = 1 / 60;
        TIME += dt;
        FDT = dt;
        if (deck) {
          fxDeckStep(TIME - (window.fxT0 ??= TIME));
          updWalk(dt);
          if (!shot) return null;
          renderWalk();
        } else {
          fxInput(TIME - (window.fxT0 ??= TIME));
          updFlight(dt);
          if (!shot) return null;
          renderFlight();
        }
        present();
        return cv.toDataURL("image/png").split(",")[1];
      },
      [shot, has("deck")],
    );
    if (!png) continue;
    const buf = Buffer.from(png, "base64");
    if (ff) ff.stdin.write(buf);
    if (f % 60 === 0) {
      const p = path.join(OUT, `fx-${(f / 60).toFixed(0)}.png`);
      fs.writeFileSync(p, buf);
      stills.push(p);
    }
  }
  if (errs.length) console.log("page errors:\n" + errs.join("\n"));
  await b.close();
  if (ff) {
    ff.stdin.end();
    await new Promise(r => ff.on("close", r));
    console.log("clip: " + path.join(OUT, "fx.mp4"));
  } else {
    const to = path.join(OUT, "fx-sheet.png");
    execFileSync(
      "ffmpeg",
      ["-y", "-loglevel", "error", ...stills.flatMap(s => ["-i", s])].concat([
        "-filter_complex",
        `${stills.map((_, i) => `[${i}]`).join("")}xstack=inputs=${stills.length}:grid=3x${Math.ceil(stills.length / 3)}:fill=black`,
        to,
      ]),
    );
    console.log("sheet: " + to);
  }
})();

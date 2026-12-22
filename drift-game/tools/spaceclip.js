// A clip of a space fight played by the bot (tools/spacebot.js), with the page's own HUD and toasts:
//   node drift-game/tools/spaceclip.js flight|eva|ID OUTDIR [--secs 15] [--seed 777] [--fps 30] [--size 1280x720]
// flight: the ambush flight in the chase view from the cast-off until the runner is lost (or --secs). eva: the crossing,
// from the lock opening until the fight is over (or --secs). ID: another ship fight (content/space/), with every Pilot perk. Writes OUTDIR/NAME.mp4 and a still every 5 s. Needs ffmpeg.
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const arg = (n, d) => (process.argv.includes(n) ? process.argv[process.argv.indexOf(n) + 1] : d);
const WHAT = process.argv[2] || "flight",
  OUT = process.argv[3] || "/tmp/spaceclip",
  SECS = +arg("--secs", 0),
  FPS = +arg("--fps", 30),
  [VW, VH] = arg("--size", "1280x720").split("x").map(Number);
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: VW, height: VH } });
  await c.addInitScript(seed => {
    window.requestAnimationFrame = () => 0;
    let a = seed;
    Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
  }, +arg("--seed", 777));
  const pg = await c.newPage();
  pg.on("pageerror", e => console.log("PAGE ERROR", e.message));
  await pg.goto(URL + (["eva", "flight"].includes(WHAT) ? "#ambush=" : "#ship=") + WHAT);
  await pg.waitForTimeout(1200);
  await pg.addScriptTag({ content: fs.readFileSync(path.join(__dirname, "spacebot.js"), "utf8") });
  const file = path.join(OUT, { eva: "spacewalk-fight.mp4", flight: "ambush-flight.mp4" }[WHAT] || WHAT + ".mp4");
  const ff = spawn(
    "ffmpeg",
    ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-"].concat([
      "-vf",
      `scale=${VW}:${VH}`,
      "-pix_fmt",
      "yuv420p",
      "-c:v",
      "libx264",
      "-crf",
      "20",
      file,
    ]),
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  const per = Math.round(60 / FPS);
  let after = 0, // frames to keep going once it is over
    shotN = 0;
  for (let f = 0; f < (SECS || 90) * 60; f++) {
    const over = await pg.evaluate(
      ([what, f, per]) => {
        window.bs = window.bs || { t0: null };
        TIME += 1 / 60;
        FDT = 1 / 60;
        if (what !== "eva") {
          if (what !== "flight" && !f)
            for (const k of ["shipLock", "shipDodge", "shipSeekers", "shipChaff", "shipPerfect"]) addMod("bot", k, { add: 1 });
          if (SF.came) botWeave((bs.t0 ??= TIME) && TIME - bs.t0, bs);
          if (MODE !== "ship" || SF.dead > 0 || (what !== "flight" && SF.came && SF.foes.every(e => e.dead))) return true;
        } else {
          if (EF.came) botEva((bs.t0 ??= TIME) && TIME - bs.t0);
          if (EF.dead > 0 || (EF.foes.length && EF.foes.every(e => e.dead))) return true;
        }
        (MODES[MODE] || MODES.walk).upd(1 / 60);
        mdx = mdy = 0;
        if (f % per === 0) {
          (MODES[MODE] || MODES.walk).draw(1 / 60);
          present();
        }
        return false;
      },
      [WHAT, f, per],
    );
    if (f % per === 0) {
      const buf = await pg.screenshot({ type: "png" });
      ff.stdin.write(buf);
      if (f % (60 * 5) === 0) fs.writeFileSync(path.join(OUT, `${WHAT}-still-${shotN++}.png`), buf);
    }
    if (over && ++after > 90) break;
  }
  ff.stdin.end();
  await new Promise(r => ff.on("close", r));
  await b.close();
  console.log("clip: " + file);
})();

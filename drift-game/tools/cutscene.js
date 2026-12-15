// Check and look at a cutscene without playing it (how to write scenes: drift-game/CUTSCENES.md).
//   node drift-game/tools/cutscene.js parcel                 timeline, warnings, and a contact sheet (a frame a second)
//   node drift-game/tools/cutscene.js parcel --every 0.5     a frame every half second
//   node drift-game/tools/cutscene.js parcel --at 4.5,9,12   just these moments, each as its own big frame too
//   node drift-game/tools/cutscene.js --file my.scene        a scene from a text file, not yet in the game
//   node drift-game/tools/cutscene.js parcel --video         plays it in real time and saves a .webm
//   node drift-game/tools/cutscene.js parcel --mp4 --size 1280x720   every frame drawn from the clock (30 a second,
//                                                          --fps to change) and the scene's sound, made into an .mp4 with ffmpeg; --wav for the sound alone;
//                                                          --from A --to B for only that part
//   node drift-game/tools/cutscene.js --list                 the scenes in the game
// Pictures go to /tmp/cut-NAME-*.png (or --out DIR). Exit code 1 if the scene doesn't read; warnings don't fail it.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const URL = "file://" + path.resolve(__dirname, "../index.html");
const args = process.argv.slice(2);
const opt = (k, d) => {
  const i = args.indexOf("--" + k);
  return i < 0 ? d : args[i + 1];
};
const has = k => args.includes("--" + k);
const OUT = opt("out", "/tmp");
const [VW, VH] = opt("size", "640x360").split("x").map(Number);
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: VW, height: VH },
    ...(has("video") ? { recordVideo: { dir: OUT, size: { width: VW, height: VH } } } : {}),
  });
  const pg = await ctx.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(600);
  if (has("list")) {
    console.log((await pg.evaluate(() => Object.keys(SCENES))).join("\n"));
    return b.close();
  }
  // the scene: from a file, or by name
  let name = args.find((a, i) => !a.startsWith("--") && !(i > 0 && args[i - 1].startsWith("--") && args[i - 1] !== "--video"));
  const file = opt("file");
  try {
    if (file) name = await pg.evaluate(src => addScene(src), fs.readFileSync(file, "utf8"));
    if (!name) throw new Error("name a scene (--list shows them) or give --file");
    console.log(await pg.evaluate(n => cutTimeline(n), name));
  } catch (e) {
    console.log("\nSCENE ERROR: " + e.message.split("\n    at ")[0]);
    await b.close();
    process.exit(1);
  }
  // the room as a new game has it, the HUD and start card gone
  await pg.evaluate(() => {
    resetRoom(SETUP_START);
  });
  const warns = await pg.evaluate(n => cutCheck(n, true), name);
  console.log(warns.length ? "\nwarnings:\n" + warns.map(w => "  " + w.m).join("\n") : "\nno warnings");
  if (has("video")) {
    // real time, with the game's own loop
    const dur = await pg.evaluate(n => (playScene(n), CUT.sc.dur), name);
    await pg.waitForTimeout(dur * 1000 + 500);
    const v = await pg.video().path();
    await ctx.close();
    const to = path.join(OUT, `cut-${name}.webm`);
    fs.renameSync(v, to);
    console.log("\nvideo: " + to);
    return b.close();
  }
  // still frames: each moment drawn on its own from the scene clock
  if (has("wav")) {
    const wav = path.join(OUT, `cut-${name}.wav`);
    fs.writeFileSync(wav, Buffer.from(await pg.evaluate(n => cutAudio(n), name), "base64"));
    console.log("\nsound: " + wav);
    return b.close();
  }
  // the game's own loop keeps drawing, but its clock is held so it only ever shows the moment asked for
  const dur = await pg.evaluate(n => (playScene(n), (cutTick = () => {}), CUT.sc.dur), name);
  if (has("mp4")) {
    // the sound first (rendered offline, exactly as it plays live), then every frame from the scene clock, piped into
    // ffmpeg: smooth whatever the machine's speed
    const fps = +opt("fps", 30),
      from = +opt("from", 0), // --from A --to B: only that part of the scene
      end = Math.min(dur, +opt("to", dur)),
      to = path.join(OUT, `cut-${name}${from || end < dur ? `-${from}-${end}` : ""}.mp4`),
      wav = path.join(OUT, `cut-${name}.wav`);
    fs.writeFileSync(wav, Buffer.from(await pg.evaluate(n => cutAudio(n), name), "base64"));
    const ff = require("child_process").spawn(
      "ffmpeg",
      [
        "-y",
        "-loglevel",
        "error",
        "-f",
        "image2pipe",
        "-framerate",
        String(fps),
        "-i",
        "-",
        "-ss",
        String(from),
        "-i",
        wav,
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-crf",
        "18",
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-shortest",
        "-movflags",
        "+faststart",
        to,
      ],
      { stdio: ["pipe", "inherit", "inherit"] },
    );
    for (let f = Math.round(from * fps); f < Math.ceil(end * fps); f++) {
      await pg.evaluate(t => (cutSeek(t), renderWalk(), present()), f / fps);
      const ok = ff.stdin.write(await pg.screenshot({ type: "jpeg", quality: 95 }));
      if (!ok) await new Promise(r => ff.stdin.once("drain", r));
    }
    ff.stdin.end();
    await new Promise(r => ff.on("close", r));
    console.log("\nmp4: " + to + "\nsound: " + wav);
    return b.close();
  }
  const at = opt("at");
  const every = +opt("every", 1);
  const times = at ? at.split(",").map(Number) : [];
  if (!at) for (let t = 0; t <= dur - 0.05; t += every) times.push(+t.toFixed(2));
  const shots = [];
  for (const t of times) {
    const info = await pg.evaluate(t => {
      cutSeek(t);
      renderWalk();
      present();
      const sc = CUT.sc,
        say = sc.says.find(q => t >= q.t0 && t < q.t1),
        cam = [...sc.cam].reverse().find(q => q.t0 <= t);
      return (
        (cam
          ? "cam " + cam.rig + " " + cam.who.map(w => (typeof w === "string" ? w : w.name || w.x + "," + w.y)).join(" ")
          : "") + (say ? " · " + say.who : "")
      );
    }, t);
    const buf = await pg.screenshot();
    shots.push({ t, info, b64: buf.toString("base64") });
    if (at) fs.writeFileSync(path.join(OUT, `cut-${name}-${t}.png`), buf);
  }
  // the contact sheet: four across, each frame with its time and what the camera does
  const sheet = await b.newPage({ viewport: { width: 4 * 330 + 10, height: 400 } });
  await sheet.setContent(
    `<body style="margin:0;background:#111;font:12px monospace;color:#ccc;display:grid;grid-template-columns:repeat(4,330px);gap:2px;padding:4px">` +
      `<div style="grid-column:1/-1;padding:6px 4px;font-size:14px;color:#fff">${name} · ${dur.toFixed(1)} s · ${shots.length} frames</div>` +
      shots
        .map(
          s =>
            `<div><img src="data:image/png;base64,${s.b64}" style="width:326px;display:block"><div style="padding:2px 4px 6px"><b style="color:#e8573a">${s.t.toFixed(2)}s</b> ${s.info}</div></div>`,
        )
        .join("") +
      `</body>`,
  );
  const sp = path.join(OUT, `cut-${name}-sheet.png`);
  await sheet.screenshot({ path: sp, fullPage: true });
  console.log(`\ncontact sheet: ${sp}${at ? `\nframes: ${OUT}/cut-${name}-<time>.png` : ""}`);
  if (errs.length) console.log("\npage errors:\n  " + errs.join("\n  "));
  await b.close();
  if (errs.length) process.exit(1);
})();

// Watch the AI (a few seconds to a minute): node drift-game/tools/scene.js [options]
// Loads the game headless, sets up a guard setup, places you, then steps the game's own update at 60 fps while you
// stand, crouch, walk a route or run a script. Every --every seconds it saves a frame: your first-person view on the
// left, a top-down map on the right (walls, props, pillars, every guard with its facing, view cone, path, state,
// role or job, temper and what it last shouted; you in cyan). Writes a contact sheet, a log of every state change and
// callout, and with --mp4 a clip. Output in /tmp/drift-scene (or --out DIR).
//   --level training        level id (LEVELS in content/levels/)          --setup 2 | "Squad"   setup index or part of its name
//   --at 12,5,0             where you stand (x, y, facing in radians)      --alert               the alarm is up from the start
//   --you still|crouch|walk:x,y;x,y|shoot   what you do (default still); shoot = turn to the nearest guard you see and fire
//   --god                   you can't go down (to watch a long fight)      --seed 1              fixes the luck
//   --seconds 20            how long                                       --every 1             a frame every n seconds
//   --script my.js          a file run in the page first: may define sceneSetup() (after the setup is built) and
//                           sceneStep(t) (each frame, before the update; return false to stop). It can use any game global.
//   --mp4                   a clip at 15 frames a second of game time (--fps to change)     --size 960x540   first-person size
//   --nofp                  map only (faster)                              --people             log the market people's talk too
const { chromium } = require("playwright");
const path = require("path");
const fs = require("fs");
const args = process.argv.slice(2);
const has = k => args.includes("--" + k);
const opt = (k, d) => (args.includes("--" + k) ? args[args.indexOf("--" + k) + 1] : d);
const OUT = opt("out", "/tmp/drift-scene");
fs.mkdirSync(OUT, { recursive: true });
const [VW, VH] = opt("size", "960x540").split("x").map(Number);
const CFG = {
  level: opt("level", "training"),
  setup: opt("setup", "2"),
  at: opt("at", null),
  alert: has("alert"),
  you: opt("you", "still"),
  god: has("god"),
  seed: +opt("seed", 1),
  seconds: +opt("seconds", 20),
  every: +opt("every", 1),
  fps: has("mp4") ? +opt("fps", 15) : 0,
  fp: !has("nofp"),
  people: has("people"),
};
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: VW, height: VH } });
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message + " " + (e.stack || "").split("\n")[1]));
  await pg.addInitScript(() => {
    window.requestAnimationFrame = () => 0; // the game's own loop never runs: the tool steps it
  });
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(500);
  if (has("script")) await pg.addScriptTag({ content: fs.readFileSync(path.resolve(opt("script")), "utf8") });
  await pg.evaluate(PAGE);
  const info = await pg.evaluate(SETUP, CFG);
  console.log(`${info.level} · setup ${info.setup}: ${info.name} · ${info.guards} guards · you at ${info.at}`);
  // frames: map-only ones are drawn in the page; with the first-person view the page is screenshotted beside the map
  const ff = CFG.fps
    ? require("child_process").spawn(
        "ffmpeg",
        ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(CFG.fps), "-i", "-"]
          .concat(["-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20"])
          .concat(["-movflags", "+faststart", path.join(OUT, "scene.mp4")]),
        { stdio: ["pipe", "inherit", "inherit"] },
      )
    : null;
  const frame = async () => {
    const png = Buffer.from(await pg.evaluate(fp => sceneFrame(fp), CFG.fp), "base64");
    return png;
  };
  const sheet = [];
  const step = CFG.fps ? 1 / CFG.fps : CFG.every;
  let nextSheet = 0;
  for (let t = 0; t <= CFG.seconds + 1e-6; t += step) {
    if (t > 0 && (await pg.evaluate(s => sceneRun(s), step)) === "stop") break;
    if (CFG.fp) await pg.evaluate(() => (renderWalk(), stealthIcons(), present()));
    const png = await frame();
    if (ff && !ff.stdin.write(png)) await new Promise(r => ff.stdin.once("drain", r));
    if (t >= nextSheet - 1e-6) {
      nextSheet += CFG.every;
      sheet.push({ t, b64: png.toString("base64") });
      fs.writeFileSync(path.join(OUT, `scene-${t.toFixed(1).padStart(5, "0")}.png`), png);
    }
  }
  if (ff) {
    ff.stdin.end();
    await new Promise(r => ff.on("close", r));
  }
  const log = await pg.evaluate(() => SCENE.log);
  fs.writeFileSync(path.join(OUT, "scene-log.txt"), log.join("\n") + "\n");
  // contact sheet: three across, each frame with its time
  const cw = CFG.fp ? 640 : 420;
  const sp = await b.newPage({ viewport: { width: 3 * (cw + 4) + 8, height: 400 } });
  await sp.setContent(
    `<body style="margin:0;background:#111;font:12px monospace;color:#ccc;display:grid;grid-template-columns:repeat(3,${cw}px);gap:4px;padding:4px">` +
      `<div style="grid-column:1/-1;padding:6px 4px;font-size:14px;color:#fff">${info.name} · you: ${CFG.you}${CFG.alert ? " · alert" : ""} · seed ${CFG.seed}</div>` +
      sheet
        .map(
          s =>
            `<div><img src="data:image/png;base64,${s.b64}" style="width:${cw}px;display:block"><b style="color:#e8573a">${s.t.toFixed(1)}s</b></div>`,
        )
        .join("") +
      `</body>`,
  );
  await sp.screenshot({ path: path.join(OUT, "scene-sheet.png"), fullPage: true });
  console.log(log.slice(-40).join("\n"));
  console.log(
    `\nsheet: ${OUT}/scene-sheet.png\nframes: ${OUT}/scene-<time>.png\nlog: ${OUT}/scene-log.txt` +
      (ff ? `\nclip: ${OUT}/scene.mp4` : ""),
  );
  if (errs.length) console.log("\npage errors:\n  " + errs.join("\n  "));
  await b.close();
  if (errs.length) process.exit(1);
})();

// ---- in the page: build the scene, step it, draw the map ----
const SETUP = C => {
  window.__s = C.seed * 7919;
  Math.random = () => (window.__s = (window.__s * 1664525 + 1013904223) >>> 0) / 4294967296;
  $("clickplay").style.display = "none";
  KC.off = true; // no killcams: they slow time and move the camera
  if (LEVEL !== LEVELS[C.level]) useLevel(C.level);
  let k = +C.setup;
  if (isNaN(k)) k = SETUPS.findIndex(s => s.name.toLowerCase().includes(C.setup.toLowerCase()));
  resetRoom(Math.max(0, k));
  wearBuild("none");
  if (C.at) {
    const [x, y, a] = C.at.split(",").map(Number);
    Object.assign(P, { x, y, a: a || 0, vx: 0, vy: 0 });
  }
  if (C.alert) stealthAlert("x", [P.x, P.y]);
  const route = C.you.startsWith("walk:")
    ? C.you
        .slice(5)
        .split(";")
        .map(s => s.split(",").map(Number))
    : null;
  window.SCENE = { C, t: 0, log: [], seen: new Map(), route, ri: 0 };
  if (window.sceneSetup) sceneSetup();
  sceneNote();
  return {
    level: LEVEL.id,
    setup: SETUP,
    name: SETUPS[SETUP].name,
    guards: ENEMIES.length,
    at: [P.x, P.y].map(v => v.toFixed(1)),
  };
};
// the helpers, defined in the page
const PAGE = () => {
  // what each guard is doing, in one short line
  window.guardLine = e =>
    e.dead ? "down" : [...new Set([e.st, e.role, e.job, e.flank ? "flank" : "", e.task].filter(Boolean))].join(" ");
  // log state changes and callouts since the last look
  window.sceneNote = () => {
    const S0 = SCENE;
    for (const e of [...ENEMIES, ...PEOPLE]) {
      const was = S0.seen.get(e) || {},
        now = { line: e.role && !ENEMIES.includes(e) ? e.state : guardLine(e), bark: e.bark && TIME < e.barkT ? e.bark : null };
      const tag = `${S0.t.toFixed(1).padStart(5)}s ${(e.name || "?").padEnd(12)}`;
      if (now.line !== was.line) S0.log.push(`${tag} ${now.line}  at ${e.x.toFixed(1)},${e.y.toFixed(1)}`);
      if (now.bark && now.bark !== was.bark && (S0.C.people || ENEMIES.includes(e))) S0.log.push(`${tag} says "${now.bark}"`);
      S0.seen.set(e, now);
    }
    if (P.down > 0 && !S0.down) S0.log.push(`${S0.t.toFixed(1).padStart(5)}s YOU WENT DOWN`);
    S0.down = P.down > 0;
  };
  // your side of the scene for one frame: hold keys for the chosen behaviour
  window.sceneYou = () => {
    const C = SCENE.C;
    for (const k of ["KeyW", "KeyS", "KeyA", "KeyD", "ShiftLeft", "KeyJ"]) keys[k] = false;
    keys.KeyC = C.you === "crouch";
    if (SCENE.route) {
      const w = SCENE.route[SCENE.ri];
      if (w) {
        const d = Math.hypot(w[0] - P.x, w[1] - P.y);
        if (d < 0.25) SCENE.ri++;
        else {
          P.a += clamp(angDiff(P.a, Math.atan2(w[1] - P.y, w[0] - P.x)), -0.15, 0.15);
          keys.KeyW = true;
        }
      }
    }
    if (C.you === "shoot") {
      const tg = ENEMIES.filter(e => !e.dead && los(P.x, P.y, e.x, e.y)).sort(
        (a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y),
      )[0];
      if (tg) {
        const a = Math.atan2(tg.y - P.y, tg.x - P.x);
        P.a += clamp(angDiff(P.a, a), -0.08, 0.08);
        keys.KeyJ = Math.abs(angDiff(P.a, a)) < 0.06;
        keys.KeyR = S.mag === 0 && P.rel <= 0;
      }
    }
  };
  // step the game sec seconds at 60 fps; "stop" when the script says so
  window.sceneRun = sec => {
    for (let i = 0; i < Math.round(sec * 60); i++) {
      TIME += 1 / 60;
      FDT = 1 / 60;
      sceneYou();
      if (window.sceneStep && sceneStep(SCENE.t) === false) return "stop";
      if (SCENE.C.god) S.hp = Math.max(S.hp, 60);
      updWalk(1 / 60);
      mdx = mdy = 0;
      SCENE.t += 1 / 60;
      sceneNote();
    }
  };
  // the top-down map, beside the first-person view (fp) or alone; returns a PNG as base64
  window.sceneFrame = fp => {
    const cs = Math.max(8, Math.min(18, Math.floor(560 / Math.max(MW, MH)))),
      mw = MW * cs,
      mh = MH * cs + 22;
    const src = $("c"),
      gw = fp ? Math.round((src.width / src.height) * mh) : 0;
    const cv = document.createElement("canvas");
    cv.width = gw + mw;
    cv.height = mh;
    const g = cv.getContext("2d");
    g.fillStyle = "#0b0d10";
    g.fillRect(0, 0, cv.width, cv.height);
    if (fp) {
      g.imageSmoothingEnabled = false;
      g.drawImage(src, 0, 0, gw, mh);
    }
    g.translate(gw, 22);
    const X = x => x * cs,
      lineTo = (a, b) => g.lineTo(X(a), X(b));
    for (let y = 0; y < MH; y++)
      for (let x = 0; x < MW; x++) {
        const c = MAP[y][x];
        g.fillStyle = c === "#" ? "#2b3038" : c === "D" ? "#6b5a2e" : "#141820";
        g.fillRect(x * cs, y * cs, cs, cs);
      }
    g.fillStyle = "#5c4a36";
    for (const p of PROPS) if (!p.gone) g.fillRect(X(p.x - p.hx), X(p.y - p.hy), X(p.hx * 2), X(p.hy * 2));
    for (const q of PILLARS || []) {
      g.fillStyle = q.hp <= 0 ? "#3b2a20" : "#8a5a2a";
      g.fillRect(X(q.x - 0.4), X(q.y - 0.4), X(0.8), X(0.8));
    }
    for (const c of CHARGES || []) {
      g.fillStyle = "#ffb020";
      g.beginPath();
      g.arc(X(c.x), X(c.y), cs * 0.25, 0, 7);
      g.fill();
    }
    g.strokeStyle = "#ff5a3c";
    for (const bo of BOLTS) {
      g.beginPath();
      g.moveTo(X(bo.x), X(bo.y));
      lineTo(bo.x - (bo.vx || 0) * 0.04, bo.y - (bo.vy || 0) * 0.04);
      g.stroke();
    }
    g.font = "11px monospace";
    const STC = {
      patrol: "#8fa3b8",
      stare: "#e0c050",
      search: "#e09a30",
      fight: "#ff4a3a",
      cover: "#c070ff",
      chase: "#ff7aa0",
      hunt: "#ff9a60",
    };
    for (const e of [...PEOPLE, ...ENEMIES]) {
      const guard = ENEMIES.includes(e),
        col = e.dead ? "#555" : guard ? STC[e.st] || "#ddd" : "#7fd07f";
      if (guard && !e.dead) {
        // view cone (unaware) or a line to where it thinks you are (aware)
        g.fillStyle = col + "22";
        g.beginPath();
        g.moveTo(X(e.x), X(e.y));
        g.arc(X(e.x), X(e.y), cs * 4, e.fa - 1, e.fa + 1);
        g.fill();
        if (e.path && e.path.length) {
          g.strokeStyle = col + "aa";
          g.setLineDash([3, 3]);
          g.beginPath();
          g.moveTo(X(e.x), X(e.y));
          for (let i = e.wp || 0; i < e.path.length; i++) lineTo(e.path[i][0], e.path[i][1]);
          g.stroke();
          g.setLineDash([]);
        }
        if (e.lk && (HOSTILE || e.aggro)) {
          g.strokeStyle = "#ffffff55";
          g.strokeRect(X(e.lk[0]) - 3, X(e.lk[1]) - 3, 6, 6);
        }
      }
      g.fillStyle = col;
      g.beginPath();
      g.arc(X(e.x), X(e.y), cs * (e.heavy ? 0.38 : 0.3), 0, 7);
      g.fill();
      g.strokeStyle = "#000";
      g.beginPath();
      g.moveTo(X(e.x), X(e.y));
      lineTo(e.x + Math.cos(e.fa) * 0.45, e.y + Math.sin(e.fa) * 0.45);
      g.stroke();
      if (!guard) continue;
      g.fillStyle = "#fff";
      g.fillText(`${e.name} ${e.dead ? "down" : guardLine(e)}`, X(e.x) + 7, X(e.y) - 4);
      if (!e.dead && e.bark && TIME < e.barkT) {
        g.fillStyle = "#ffe08a";
        g.fillText(`"${e.bark}"`, X(e.x) + 7, X(e.y) + 9);
      }
    }
    // you
    g.fillStyle = P.down > 0 ? "#555" : "#38e0ff";
    g.beginPath();
    g.arc(X(P.x), X(P.y), cs * 0.32, 0, 7);
    g.fill();
    g.strokeStyle = "#38e0ff";
    g.beginPath();
    g.moveTo(X(P.x), X(P.y));
    lineTo(P.x + Math.cos(P.a) * 0.9, P.y + Math.sin(P.a) * 0.9);
    g.stroke();
    g.translate(-gw, -22);
    g.fillStyle = "#ddd";
    g.font = "13px monospace";
    g.fillText(
      `${SCENE.t.toFixed(1)}s  ${SETUPS[SETUP].name}  ·  hp ${Math.round(S.hp)}  ·  ${HOSTILE ? "ALARM" : "quiet"}  ·  guards up ${ENEMIES.filter(e => !e.dead).length}/${ENEMIES.length}`,
      gw + 6,
      15,
    );
    return cv.toDataURL("image/png").split(",")[1];
  };
};

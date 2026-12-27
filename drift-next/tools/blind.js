// The game for a player who knows nothing: only what is on the screen, and the keys and mouse. For playtests by people (or agents) who may not see the code.
//   node drift-next/tools/blind.js NAME "words of what you do"     (NODE_PATH=$(npm root -g); the first call opens the game for NAME and keeps it open)
// It answers with a picture (its path), the words on the screen, and what was said, shown and heard since. NAME gets a browser, a save and a log of its own
// (BLIND_DIR/NAME, default /tmp/blind). `help` tells the player what there is to do; `quit` closes it. The clock stands still while the player thinks.
// For whoever runs the test: log.jsonl beside the pictures has every order with where they stood, the step of the story and faults of the page. Start from a save: BLIND_SAVE=file.json
require("./fast.js");
const fs = require("fs"), path = require("path"), http = require("http"), { spawn } = require("child_process"); // prettier-ignore
const [name, ...words] = process.argv.slice(2), DIR = path.join(process.env.BLIND_DIR || "/tmp/blind", name || "x"), SOCK = path.join(DIR, "sock"); // prettier-ignore
const HELP = `Orders (put ; between them to do several in a row; time only passes while an order runs):
  wait 3                 let 3 seconds pass            see             just look again
  walk 2                 walk ahead 2 s (also: back 1, left 1, right 1, run 2, sneak 2 = walk crouched)
  turn 45                turn right 45 degrees (turn -45 = left)      up 20 / down 20   look up / down
  look 640 300           turn so that this spot of the picture is in the middle (picture is 960 wide, 540 high)
  go 640 400             walk to what you see at that spot of the picture, round obstacles, as far as you can get
  key E                  press a key (any: E F C Tab J Escape Space 1 2 3 ArrowDown Enter V M ...)
  hold E 2               hold a key for 2 s (also: hold W+Shift 2, hold mouse 1, hold right 1)
  click 300 200          click with the mouse at that spot (menus, sliders, buttons)
  drag 300 200 500 200   drag with the mouse
  type words             type text into a field
  shoot 5                in a fight on foot: aim at the nearest enemy you can see, fire and sidestep for 5 s, as a fair player would
  pilot 20               at the helm in a space fight: fly and shoot for 20 s, as a fair player would`;

if (process.env.BLIND_SERVE) serve();
else ask();

// ---- the short program: hand on the order, print the answer ----
async function ask() {
  if (!name) return console.log("who?");
  fs.mkdirSync(DIR, { recursive: true });
  const order = words.join(" ").trim();
  if (order === "help") return console.log(HELP);
  const send = () => new Promise((ok, no) => {
    const r = http.request({ socketPath: SOCK, method: "POST", timeout: 580000 }, q => { let t = ""; q.on("data", d => (t += d)); q.on("end", () => ok(t)); }); // prettier-ignore
    r.on("error", no);
    r.end(order || "see");
  }); // prettier-ignore
  let up = await send().catch(() => null);
  if (up === null) {
    fs.rmSync(SOCK, { force: true });
    const out = fs.openSync(path.join(DIR, "server.txt"), "a");
    spawn(process.execPath, [__filename, name], { detached: true, stdio: ["ignore", out, out], env: { ...process.env, BLIND_SERVE: "1" } }).unref();
    for (let i = 0; i < 300 && !fs.existsSync(SOCK); i++) await new Promise(r => setTimeout(r, 300));
    up = await send().catch(e => "The game does not open: " + e.message);
  }
  console.log(up);
}

// ---- in the page: a clock of our own, and ears and eyes ----
function CLOCK() {
  let now = 1000, id = 1; // prettier-ignore
  const raf = [], later = []; // prettier-ignore
  performance.now = () => now;
  window.requestAnimationFrame = f => (raf.push(f), raf.length);
  window.setTimeout = (f, ms = 0, ...a) => (later.push({ id: ++id, at: now + ms, f: () => f(...a) }), id);
  window.setInterval = (f, ms = 0, ...a) => (later.push({ id: ++id, at: now + ms, ms: Math.max(ms, 16), f: () => f(...a) }), id);
  window.clearTimeout = window.clearInterval = n => { const i = later.findIndex(q => q.id === n); if (i >= 0) later.splice(i, 1); }; // prettier-ignore
  window.vframe = dt => {
    now += dt * 1000;
    for (const q of [...later]) if (q.at <= now && later.includes(q)) { q.ms ? (q.at = now + q.ms) : later.splice(later.indexOf(q), 1); try { q.f(); } catch (e) { console.error(e.stack); } } // prettier-ignore
    for (const f of raf.splice(0)) f(now);
  };
  // a mouse that can be caught, as in a window of its own
  let held = null;
  Object.defineProperty(document, "pointerLockElement", { get: () => held });
  Element.prototype.requestPointerLock = function () { if (held !== this) ((held = this), document.dispatchEvent(new Event("pointerlockchange"))); return Promise.resolve(); }; // prettier-ignore
  document.exitPointerLock = () => { if (held) ((held = null), document.dispatchEvent(new Event("pointerlockchange"))); }; // prettier-ignore
}
function PLAYER() {
  const B = (window.B = { log: [], t: 0, heard: new Set(), want: "" }), real = drawFrame, seen = new Map(); // prettier-ignore
  const shown = e => { if (!e || !e.isConnected || e.hidden) return false; for (let q = e; q && q !== document.body; q = q.parentElement) { const s = getComputedStyle(q); if (q.hidden || s.display === "none" || s.visibility === "hidden") return false; } return true; }; // prettier-ignore
  const words = e => (e.innerText || "").replace(/\s*\n\s*/g, " | ").trim();
  const quick = { said: "", tell: "", todo: "goal in the corner", mline: "" };
  const look = () => {
    for (const b of HUD.bubbles) if (!b.gone && !b.said && !(b.wait > 0 && b.t > b.busy) && !b.e.hidden) ((b.said = true), B.log.push(`${(b.person.name || "Somebody")}: "${b.text}"`)); // prettier-ignore
    for (const k in quick) {
      const e = document.getElementById(k), w = e && !e.hidden ? words(e) : ""; // prettier-ignore
      if (w && seen.get(k) !== w && !B.log.some(l => l.endsWith(`"${w}"`))) B.log.push(`${quick[k] ? quick[k] + ": " : ""}"${w}"`);
      seen.set(k, w);
    }
  };
  // time goes on; only the last frame is drawn
  B.run = (secs, until) => {
    drawFrame = () => {};
    try { for (let t = 0; t < secs - 1e-6; t += 1 / 60) { vframe(1 / 60); B.t += 1 / 60; look(); if (until && until()) return true; } } finally { drawFrame = real; } // prettier-ignore
    return false;
  };
  PLAYTEST.step = secs => B.run(secs);
  // the picture as it is now: twice, so that it has no blur of a jump in it, and with the page's own fades as far as our clock
  let faded = 0;
  B.draw = () => { const by = (B.t - faded) * 1000; for (const a of document.getAnimations()) try { a.currentTime = +a.currentTime + by; } catch {} for (let i = 0; i < 2; i++) (vframe(1 / 60), (B.t += 1 / 60), look()); faded = B.t; }; // prettier-ignore
  const sfx0 = sfx;
  sfx = (n, at, vol, o) => { if (n !== "talk" && !/step|foot|cloth|switch|hum/i.test(n) && !(at && len3(at[0] - BODY.x, at[1] - BODY.y - 1.5, at[2] - BODY.z) > 14)) B.heard.add(n); return sfx0(n, at, vol, o); }; // prettier-ignore
  B.move = (x, y) => { while (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) { const a = clamp(x, -300, 300), b = clamp(y, -300, 300); dispatchEvent(new MouseEvent("mousemove", { movementX: a, movementY: b, bubbles: true })); x -= a; y -= b; } }; // prettier-ignore
  B.turn = (yaw, pitch) => { const k = 0.0021 * SET.look * (GUN.ads ? 1 - aimSlow(0.4) : 1); B.run(0.25); B.move(yaw / k, -pitch / k); B.run(0.05); }; // prettier-ignore
  // the way through a spot of the picture
  const ray = (x, y) => { const c = HELM.on ? FLYCAM : USE_CAM, t = Math.tan((c.fov || 1.12) / 2), r = ((x - innerWidth / 2) / (innerHeight / 2)) * t, u = ((innerHeight / 2 - y) / (innerHeight / 2)) * t; return { r, u, c }; }; // prettier-ignore
  B.look = (x, y) => { const q = ray(x, y); B.turn(Math.atan(q.r), Math.atan(q.u)); };
  B.go = (x, y) => {
    const { r, u, c } = ray(x, y), cy = Math.cos(c.yaw), sy = Math.sin(c.yaw), cp = Math.cos(c.pitch), sp = Math.sin(c.pitch); // prettier-ignore
    const d = [cy * cp - sy * r - cy * sp * u, sp + cp * u, sy * cp + cy * r - sy * sp * u], l = Math.hypot(...d), D = d.map(v => v / l); // prettier-ignore
    let far = Math.min(useRay(c.eye, D, 30), 30);
    if (D[1] < -0.02) { const f = (c.eye[1] - BODY.y) / -D[1]; far = Math.min(far, f); } // (the floor you stand on) // prettier-ignore
    const X = c.eye[0] + D[0] * far, Z = c.eye[2] + D[2] * far; // prettier-ignore
    if (len2(X - BODY.x, Z - BODY.z) < 0.5) return "You are already there.";
    let way = null;
    for (const tol of [0.25, 0.8, 1.3, 2]) if ((way = J.path(X, Z, tol))) break;
    const was = [BODY.x, BODY.z], at = PLACE.id; // prettier-ignore
    if (!way) { B.turn(turnTo(BODY.yaw, Math.atan2(Z - BODY.z, X - BODY.x)), 0); PLAYTEST.hold("KeyW"); B.run(Math.min(6, len2(X - was[0], Z - was[1]) / 2)); PLAYTEST.hold(); return len2(BODY.x - was[0], BODY.z - was[1]) < 0.4 ? "Something is in the way." : ""; } // prettier-ignore
    for (let j = 0; j < way.length; j += 3) {
      const [px, pz] = way[Math.min(way.length - 1, j + 2)];
      for (let n = 0; len2(px - BODY.x, pz - BODY.z) > 0.12; n++) {
        if (TALK.on || HUD.menu || PLACE.id !== at || !PLAYING || (STAGE.on && !STAGE.on.free)) return (PLAYTEST.hold(), "You stop: something happens.");
        if (n > 90) return (PLAYTEST.hold(), "You are stopped by something.");
        BODY.yaw = Math.atan2(pz - BODY.z, px - BODY.x); BODY.pitch *= 0.9; PLAYTEST.hold("KeyW"); B.run(1 / 60); // prettier-ignore
      }
    }
    PLAYTEST.hold();
    B.turn(turnTo(BODY.yaw, Math.atan2(Z - BODY.z, X - BODY.x)) * (len2(X - BODY.x, Z - BODY.z) > 0.3 ? 1 : 0), 0);
    return "";
  };
  B.shoot = secs => {
    let t = 0, any = false; // prettier-ignore
    B.run(secs, () => {
      t += 1 / 60;
      const f = FOES.list.filter(f => !f.dead && !f.off && f.awake).sort((a, b) => len2(a.p.x - BODY.x, a.p.z - BODY.z) - len2(b.p.x - BODY.x, b.p.z - BODY.z))[0]; // prettier-ignore
      if (!f || FIGHT.down) return true;
      any = true;
      const h = f.p.neck ? f.p.neck.p : [f.p.x, 1.3, f.p.z], w = Math.sin(t * 5) * 0.12; // prettier-ignore
      PLAYTEST.look(h[0] + w, h[1] - 0.25, h[2] - w);
      const d = len2(f.p.x - BODY.x, f.p.z - BODY.z), loaded = GUN.id && GUN.load[GUN.id]; // prettier-ignore
      PLAYTEST.hold((Math.floor(t * 0.8) % 2 ? "KeyA" : "KeyD") + (d > 8 || !f.see ? " KeyW" : d < 3 ? " KeyS" : ""));
      KEYS.Mouse0 = !!(f.see && t % 0.4 < 0.2);
      if (GUN.id && !loaded && GUN.state === "ready") gunReload();
      return false;
    });
    PLAYTEST.hold(); KEYS.Mouse0 = false; // prettier-ignore
    return any ? "" : "There is nobody here you are fighting.";
  };
  B.pilot = secs => {
    if (!HELM.on) return "You are not at the helm.";
    const H = HELM, S = SPACE.ship, got = B.run(secs, () => { // prettier-ignore
      if (H.dead || H.won || !HELM.on) return true;
      const d = HELMTEST.dodge(H, S);
      KEYS.KeyD = d.r > 0.3; KEYS.KeyA = d.r < -0.3; KEYS.KeyE = d.u > 0.3; KEYS.KeyQ = d.u < -0.3; KEYS.Space = d.dash; // prettier-ignore
      return false;
    });
    PLAYTEST.hold(); H.trig = H.heavy = false; // prettier-ignore
    return got ? "You let go of the stick." : "";
  };
  B.words = () => {
    const out = [];
    for (const k of ["who", "start", "ask", "talk", "todo", "cells", "vital", "trade", "shop", "over"]) { const e = document.getElementById(k); if (shown(e) && words(e)) out.push(`[${{ who: "menu", start: "menu", ask: "at the dot", talk: "answers", todo: "goal", cells: "money", vital: "you" }[k] || k}] ${words(e).slice(0, 900)}`); } // prettier-ignore
    for (const e of document.body.children) if (!["who", "start", "hud", "c", "trade", "shop", "over"].includes(e.id) && !/SCRIPT|STYLE/.test(e.tagName) && shown(e) && words(e)) out.push(`[screen] ${words(e).slice(0, 700)}`);
    return out;
  };
  B.take = () => { const o = { log: B.log.splice(0), heard: [...B.heard] }; B.heard.clear(); return o; }; // prettier-ignore
  B.state = () => ({ t: Math.round(B.t), place: PLACE.id, step: QUEST.step, at: [BODY.x, BODY.y, BODY.z].map(v => +v.toFixed(1)), cells: QUEST.cells, talk: TALK.on ? TALK.id || TALK.person?.id : undefined, menu: HUD.menu || undefined, hp: Math.round(FIGHT.hp), down: !!FIGHT.down || undefined, line: HUD.line }); // prettier-ignore
}

// ---- the long program: one browser, one player ----
async function serve() {
  const { chromium } = require("playwright");
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }), faults = []; // prettier-ignore
  p.on("pageerror", e => faults.push(e.message + (e.stack || "").split("\n").slice(1, 3).join(" ")));
  p.on("console", m => m.type() === "error" && !/ERR_|Failed to load/.test(m.text()) && faults.push(m.text().slice(0, 400)));
  await p.addInitScript(CLOCK);
  if (process.env.BLIND_SAVE) await p.addInitScript(t => localStorage.getItem("drift-next:1") || localStorage.setItem("drift-next:1", t), fs.readFileSync(process.env.BLIND_SAVE, "utf8")); // prettier-ignore
  await p.goto("file://" + path.resolve(__dirname, "../index.html"));
  await p.evaluate(() => (SET.pic = SET.pic || 0));
  await p.evaluate(require("./journey-hands.js"));
  await p.evaluate(PLAYER);
  await p.evaluate(() => { delete cv.requestPointerLock; B.run(1); }); // prettier-ignore
  let n = 0;
  if (process.env.BLIND_PEEK) fs.watchFile(path.join(DIR, "peek.js"), { interval: 200 }, async () => fs.writeFileSync(path.join(DIR, "peek.txt"), String(JSON.stringify(await p.evaluate(fs.readFileSync(path.join(DIR, "peek.js"), "utf8")).catch(e => e.message))))); // (for whoever mends it)
  const code = k => ({ e: "KeyE", shift: "ShiftLeft", ctrl: "ControlLeft", space: "Space", esc: "Escape", tab: "Tab", enter: "Enter", up: "ArrowUp", down: "ArrowDown", left: "ArrowLeft", right: "ArrowRight" })[k.toLowerCase()] || (/^[a-z]$/i.test(k) ? "Key" + k.toUpperCase() : /^\d$/.test(k) ? "Digit" + k : k); // prettier-ignore
  const run = s => p.evaluate(s => void B.run(s), s), num = (v, d) => (Number.isFinite(+v) && v !== "" && v !== undefined ? +v : d); // prettier-ignore
  const held = async (keys, secs) => { for (const k of keys) await p.keyboard.down(code(k)); await run(secs); for (const k of keys) await p.keyboard.up(code(k)); }; // prettier-ignore
  const one = async line => {
    const [w, ...a] = line.trim().split(/\s+/), secs = Math.min(60, num(a[0], 1)); // prettier-ignore
    switch (w.toLowerCase()) {
      case "": case "see": return; // prettier-ignore
      case "wait": return run(Math.min(60, num(a[0], 1)));
      case "walk": case "forward": return held(["w"], secs); // prettier-ignore
      case "run": return held(["w", "shift"], secs);
      case "back": return held(["s"], secs);
      case "left": return held(["a"], secs);
      case "right": return held(["d"], secs);
      case "sneak": return held(["w", "c"], secs);
      case "turn": return p.evaluate(v => B.turn((v * Math.PI) / 180, 0), num(a[0], 45));
      case "up": case "down": return p.evaluate(v => B.turn(0, (v * Math.PI) / 180), num(a[0], 20) * (w === "up" ? 1 : -1)); // prettier-ignore
      case "look": return p.evaluate(v => B.look(...v), [num(a[0], 480), num(a[1], 270)]);
      case "go": return p.evaluate(v => B.go(...v), [num(a[0], 480), num(a[1], 270)]);
      case "key": case "press": await p.keyboard.down(code(a[0] || "e")); await run(0.1); await p.keyboard.up(code(a[0] || "e")); return run(0.5); // prettier-ignore
      case "hold": {
        const s = Math.min(60, num(a[1], 1));
        if (/^(mouse|right|leftmouse)$/i.test(a[0])) { const o = { button: /right/i.test(a[0]) ? "right" : "left" }; await p.mouse.down(o); await run(s); await p.mouse.up(o); return; } // prettier-ignore
        return held(a[0].split("+"), s);
      }
      case "click": if (a.length > 1) await p.mouse.move(num(a[0], 480), num(a[1], 270)); await run(0.05); await p.mouse.down(); await run(0.08); await p.mouse.up(); return run(0.5); // prettier-ignore
      case "drag": await p.mouse.move(+a[0], +a[1]); await p.mouse.down(); await run(0.1); await p.mouse.move(+a[2], +a[3], { steps: 6 }); await run(0.1); await p.mouse.up(); return run(0.3); // prettier-ignore
      case "type": await p.keyboard.type(a.join(" ")); return run(0.2); // prettier-ignore
      case "shoot": return p.evaluate(s => B.shoot(s), Math.min(30, secs));
      case "pilot": return p.evaluate(s => B.pilot(s), secs);
      default: return `(there is no order "${w}"; say help)`;
    }
  };
  let busy = Promise.resolve();
  const answer = async order => {
    const said = [];
    for (const l of order.split(";")) { const r = await one(l).catch(e => "(that did not work: " + e.message.split("\n")[0].slice(0, 200) + ")"); if (r) said.push(r); } // prettier-ignore
    const file = path.join(DIR, `${String(++n).padStart(3, "0")}.jpg`);
    await p.evaluate(() => B.draw());
    await new Promise(r => setTimeout(r, 40)); // (the page takes away what has faded)
    await p.screenshot({ path: file, type: "jpeg", quality: 82 });
    const t = await p.evaluate(() => ({ ...B.take(), words: B.words(), state: B.state(), save: localStorage.getItem("drift-next:1") }));
    fs.appendFileSync(path.join(DIR, "log.jsonl"), JSON.stringify({ n, order, said, ...t.state, log: t.log, words: t.words, faults: faults.splice(0) }) + "\n");
    if (t.save) fs.writeFileSync(path.join(DIR, "save.json"), t.save);
    return [`picture ${n}: ${file}`, ...said, t.log.length ? "Since then:\n  " + t.log.join("\n  ") : "", t.heard.length ? "Sounds: " + t.heard.join(", ") : "", "On the screen now:\n  " + (t.words.join("\n  ") || "(no words)")].filter(Boolean).join("\n"); // prettier-ignore
  };
  http
    .createServer((q, r) => {
      let t = "";
      q.on("data", d => (t += d));
      q.on("end", () => {
        if (t === "quit") return (r.end("The game is closed."), b.close().then(() => process.exit(0)));
        busy = busy.then(() => answer(t)).then(v => r.end(v), e => r.end("The game broke: " + e.message.slice(0, 300))); // prettier-ignore
      });
    })
    .listen(SOCK);
}

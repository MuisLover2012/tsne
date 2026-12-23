// Play a talk and what comes of it (a deal, js/18wb-deals.js) as the player would, and look at it from the player's own eyes:
//   node drift-game/tools/deal.js FILE [--mp4] [--every 0.5] [--from A --to B] [--out DIR] [--size 1280x720]
// FILE: a play, lines of steps (tools/deals/*.play). Writes OUT/NAME.png, a contact sheet of a frame every --every seconds (with the time
// and where the deal's scene stands), OUT/NAME-T.png for each `still`, with --mp4 OUT/NAME.mp4 (no sound), and prints a log: what was
// said, the prompts, the gates, cells and quest steps, page errors. --from/--to: only that stretch is drawn (it is all played).
//   level ID               the room (js/18u introGo); first line
//   quest ID N | ID out X  a side quest at step N, or ended with X          cells N      stat nrv 1     run JS   any code in the page
//   at X Y                 stand there                                      crouch on|off
//   look WHAT [over S]     turn your eyes: scene.cast (their face), scene.cast.hands, or X Y Z; it stays on them (look off: your own)
//   walk X Y               go there (your eyes stay where they look)        wait S
//   talk WHAT              E on them: starts their talk                     pick TEXT    wait for the answers, say the one with TEXT
//   do TEXT                wait for a prompt with TEXT, press E             until over   wait until the deal is over
//   card A|B|C             at a card table (18wh): wait for your turn, choose the first of these that is on offer
//   ride A|B              ...and check or call till one of these is on offer, then choose it
//   still NAME             save this frame
const { chromium } = require("playwright");
const { spawn, execFileSync } = require("child_process");
const fs = require("fs");
const path = require("path");
const arg = (n, d) => (process.argv.includes("--" + n) ? process.argv[process.argv.indexOf("--" + n) + 1] : d);
const FILE = process.argv[2],
  NAME = path.basename(FILE).replace(/\.\w+$/, ""),
  OUT = arg("out", "/tmp/deal"),
  EVERY = +arg("every", 0.5),
  FROM = +arg("from", 0),
  TO = +arg("to", 1e9),
  MP4 = process.argv.includes("--mp4"),
  [VW, VH] = arg("size", "1280x720").split("x").map(Number),
  STUCK = 25; // seconds a step may wait
// in the page: one frame of the step that is on; true when the step is done
function kit() {
  const at = { look: null, over: 0.4 };
  const spot = w => {
    if (!isNaN(+w[0])) return w.slice(0, 3).map(Number);
    const [scene, id, part] = w[0].split("."),
      ids = [scene, ...(DEAL.id ? [DEAL.id] : [])], // the deal that took over from their scene has the same people
      L = ids
        .map(lifeOf)
        .filter(q => q && q.sc.actors[id] && !q.hidden)
        .pop();
    if (!L) return at.last || null;
    const q = actorAt(L.sc, id, L.t),
      low = q.down || /sit|crouch|floor/.test(q.pose || "") ? 0.52 : 0.74;
    return (at.last = [q.x, q.y, L.sc.actors[id].item ? q.z : part === "hands" ? 0.5 : low * (L.sc.actors[id].look.size || 1)]);
  };
  const log = [];
  const seen = { text: "", prompt: "", cr: null, q: "", gate: "" };
  const note = s => log.push(TIME.toFixed(2) + "  " + s);
  window.playLog = () => log.splice(0);
  window.playState = () => {
    const L = DEAL.id && lifeOf(DEAL.id);
    return L ? DEAL.id + " " + L.t.toFixed(2) : TALK.p ? "talk" : "";
  };
  window.playTick = (w, first) => {
    const cmd = w[0];
    let done = false;
    if (first) window.stepT = 0;
    if (cmd === "look" && first) {
      const i = w.indexOf("over");
      at.over = i > 0 ? +w[i + 1] : 0.4;
      at.look = w[1] === "off" ? null : w.slice(1, i > 0 ? i : undefined);
    }
    for (const k in keys) if (k !== "KeyC") keys[k] = false;
    if (cmd === "walk") {
      const dx = +w[1] - P.x,
        dy = +w[2] - P.y,
        f = dx * Math.cos(P.a) + dy * Math.sin(P.a),
        r = dy * Math.cos(P.a) - dx * Math.sin(P.a),
        d = Math.hypot(dx, dy);
      done = d < 0.12;
      if (!done) Object.assign(keys, { KeyW: f > d * 0.38, KeyS: f < -d * 0.38, KeyD: r > d * 0.38, KeyA: r < -d * 0.38 });
    }
    TIME += 1 / 60;
    FDT = 1 / 60;
    window.stepT += 1 / 60;
    const p = at.look && spot(at.look);
    if (p) {
      const a = angDiff(P.a, Math.atan2(p[1] - P.y, p[0] - P.x)),
        f = Math.max(0.1, Math.hypot(p[0] - P.x, p[1] - P.y)),
        k = Math.min(1, 3 / 60 / Math.max(0.05, at.over));
      P.a += a * k;
      P.pitch += (((p[2] - CHt) * FV) / (RS * f) - P.pitch) * k;
    }
    (MODES[MODE] || MODES.walk).upd(1 / 60);
    mdx = mdy = 0;
    const pr = (promptCB && PROMPT_ASK.t) || "";
    if (TALK.p && TALK.say && TALK.say.text !== seen.text) note(TALK.p.name + ": " + (seen.text = TALK.say.text));
    if (pr !== seen.prompt) ((seen.prompt = pr), pr && note("[E] " + pr));
    if (S.cr !== seen.cr) note("cells " + (seen.cr = S.cr));
    if (JSON.stringify(QS) !== seen.q) note("quests " + (seen.q = JSON.stringify(QS)));
    if (cmd === "wait") done = window.stepT >= +w[1];
    else if (cmd === "look") done = true;
    else if (cmd === "talk") {
      if (TALK.p) done = true;
      else if (/^Talk to/.test(pr) && promptCB) promptCB();
    } else if (cmd === "card" || cmd === "ride") {
      const i = cardsTurn()
        ? w
            .slice(1)
            .join(" ")
            .split("|")
            .map(q => CARDS.on.opts.findIndex(o => o[0].startsWith(q)))
            .find(k => k >= 0)
        : undefined;
      if (cmd === "ride" && i === undefined && cardsTurn() && !handing()) cardsPick(0);
      if (i !== undefined && !handing()) (note("CARDS " + CARDS.on.opts[i][0]), cardsPick(i), (done = true));
    } else if (cmd === "pick") {
      const t = w.slice(1).join(" "),
        i = TALK.p && TALK.shown ? TALK.opts.findIndex(o => String(o[0]).includes(t)) : -1;
      if (i >= 0 && window.stepT > 0.8) (note("You: " + TALK.opts[i][0]), talkPick(i), (done = true));
      else if (TALK.shown && i < 0 && window.stepT > 3)
        throw new Error("no answer with: " + t + " in " + TALK.opts.map(o => o[0]).join(" | "));
    } else if (cmd === "do") {
      if (pr.includes(w.slice(1).join(" ")) && window.stepT > 0.5 && promptCB)
        (note("pressed E: " + pr), promptCB(), (done = true));
    } else if (cmd === "until") done = !DEAL.id;
    else if (cmd === "still") done = true;
    return done;
  };
  // toasts go by the game's clock here, not the machine's
  const toastWas = toast;
  let toastEnd = 0;
  toast = (s, t = 1.5, ...more) => (toastWas(s, 1e6, ...more), (toastEnd = TIME + t));
  window.playDraw = () => {
    if (toastEnd && TIME > toastEnd) ((toastEnd = 0), ($("toast").style.display = "none"));
    (MODES[MODE] || MODES.walk).draw(1 / 60);
    present();
  };
}
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const steps = fs
    .readFileSync(FILE, "utf8")
    .split("\n")
    .map(s => s.replace(/^\s*#.*/, "").trim())
    .filter(Boolean)
    .map(s => s.split(/\s+/));
  const b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: VW, height: VH } });
  await c.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    let a = 777;
    Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await c.newPage();
  pg.on("pageerror", e => console.log("PAGE ERROR " + e.message));
  await pg.goto("file://" + path.resolve(__dirname, "../index.html"));
  await pg.waitForTimeout(1200);
  // the intro as it is once the man has asked for a sidearm
  await pg.evaluate(`(${kit})()`);
  const setup = async w => {
    const [cmd, x, y, z] = w;
    await pg.evaluate(
      ([cmd, x, y, z, rest]) => {
        if (cmd === "level") {
          if (!INTRO.on) {
            document.querySelectorAll("#title, #menu").forEach(e => (e.style.display = "none"));
            introHalt();
            Object.assign(INTRO, { on: true, step: 5, met: false, busy: true, docks: 0 });
            introQuest(true);
            questSet("gun", 1);
          }
          introGo(x);
        } else if (cmd === "quest") questSet(x, y === "out" ? 0 : +y, y === "out" ? z : undefined);
        else if (cmd === "cells") S.cr = +x;
        else if (cmd === "stat") SK.stat[x] = +y;
        else if (cmd === "at") Object.assign(P, { x: +x, y: +y, vx: 0, vy: 0 });
        else if (cmd === "crouch") keys.KeyC = x === "on";
        else if (cmd === "run") (0, eval)(rest);
        $("toast").style.display = "none";
      },
      [cmd, x, y, z, w.slice(1).join(" ")],
    );
  };
  const SETUP = ["level", "quest", "cells", "stat", "at", "crouch", "run"];
  let ff = null;
  const mp4 = path.join(OUT, NAME + ".mp4");
  if (MP4)
    ff = spawn(
      "ffmpeg",
      `-y -loglevel error -f image2pipe -framerate 30 -c:v mjpeg -i - -pix_fmt yuv420p -c:v libx264 -crf 20 ${mp4}`.split(" "),
      { stdio: ["pipe", "inherit", "inherit"] },
    );
  const tiles = path.join(OUT, NAME + "-tiles");
  fs.rmSync(tiles, { recursive: true, force: true });
  fs.mkdirSync(tiles);
  let f = 0,
    n = 0,
    next = FROM,
    bad = false;
  play: for (const w of steps) {
    if (SETUP.includes(w[0])) {
      await setup(w);
      continue;
    }
    for (let i = 0; ; i++, f++) {
      const t = f / 60,
        inside = t >= FROM && t <= TO,
        tile = inside && t >= next - 1e-6,
        draw = tile || (MP4 && inside && f % 2 === 0) || w[0] === "still" || f % 4 === 0; // (now and then anyway: bodies are placed as they are drawn)
      let r;
      try {
        r = await pg.evaluate(
          ([w, first, draw]) => {
            const done = playTick(w, first);
            if (draw) playDraw();
            return { done, log: playLog(), state: playState() };
          },
          [w, i === 0, draw],
        );
      } catch (e) {
        console.log("FAILED at " + w.join(" ") + ": " + e.message.split("\n")[0]);
        bad = true;
        break play;
      }
      for (const s of r.log)
        console.log(`${t.toFixed(1).padStart(6)}s ${(r.state || "").padEnd(18)} ${s.replace(/^\S+\s+/, "")}`);
      if (MP4 && inside && f % 2 === 0) ff.stdin.write(await pg.screenshot({ type: "jpeg", quality: 92 }));
      if (tile) {
        next += EVERY;
        const shot = path.join(tiles, String(n++).padStart(4, "0") + ".jpg");
        await pg.evaluate(
          s => {
            const d =
              document.getElementById("playTag") ||
              document.body.appendChild(Object.assign(document.createElement("div"), { id: "playTag" }));
            d.style.cssText =
              "position:fixed;left:0;top:0;z-index:99999;background:#000;color:#fff;font:22px monospace;padding:4px 8px";
            d.textContent = s;
            d.hidden = false;
          },
          `${t.toFixed(1)}s ${r.state}`,
        );
        await pg.screenshot({ path: shot, type: "jpeg", quality: 85 });
        await pg.evaluate(() => (document.getElementById("playTag").style.display = "none"));
      }
      if (w[0] === "still") await pg.screenshot({ path: path.join(OUT, `${NAME}-${w[1]}.png`) });
      if (r.done) {
        f++;
        break;
      }
      if (i > STUCK * 60 * (w[0] === "ride" ? 5 : 1) && w[0] !== "wait") {
        console.log(`STUCK at: ${w.join(" ")} (${r.state})`);
        bad = true;
        break play;
      }
    }
  }
  if (ff) {
    ff.stdin.end();
    await new Promise(r => ff.on("close", r));
    console.log("clip: " + mp4);
  }
  await b.close();
  // sheets of 4 across, 24 a sheet
  if (n) {
    execFileSync("ffmpeg", [
      "-y",
      "-loglevel",
      "error",
      "-i",
      path.join(tiles, "%04d.jpg"),
      "-vf",
      "scale=640:-1,tile=4x6",
      path.join(OUT, NAME + "-%02d.png"),
    ]);
    console.log(`sheets: ${path.join(OUT, NAME)}-01.png .. (${n} frames, one every ${EVERY} s)`);
  }
  console.log(`${(f / 60).toFixed(1)} s played`);
  process.exit(bad ? 1 : 0);
})();

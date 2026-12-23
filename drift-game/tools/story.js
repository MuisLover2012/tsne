// The whole main story played from the start screen as a person would, by a bot (a few minutes; much longer on a busy machine):
//   node drift-game/tools/story.js [--shots DIR] [--from STAGE] [--fate both|man|box|none] [--until STAGE] [--easy]
// It only looks, presses keys, presses E on the prompt that shows, picks answers and shoots. The game's clock is stepped without
// drawing between pictures. A picture at every change (level, quest step, prompt, voice line, card, fade) and every few seconds,
// on sheets of 24 in DIR. --from: a checkpoint (the game's own test starts, index.html#ambush=STAGE, or `intro`).
// --easy (or a fight) keeps your health and spare rounds up for the bot, and says so in the log. Ends with the times per stage and PASS / STUCK.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const arg = (n, d) => (process.argv.includes("--" + n) ? process.argv[process.argv.indexOf("--" + n) + 1] : d);
const SHOTS = arg("shots", null),
  FROM = arg("from", null),
  FATE = arg("fate", "both"),
  UNTIL = arg("until", null),
  LIMIT = +arg("minutes", 45) * 60, // game time
  WALL = +arg("wall", 3600); // real seconds before it gives up
const URL =
  "file://" + path.resolve(__dirname, "../index.html") + (FROM ? "#" + (FROM === "intro" ? "intro" : "ambush=" + FROM) : "");

// ---- in the page: the player's hands ----
function installBot(opts) {
  const B = (window.BOT = {
    t: 0,
    log: [],
    said: {},
    seenOpt: {},
    pressed: {},
    hurt: 0,
    downs: 0,
    found: 0,
    stuckT: 0,
    last: null,
    path: null,
    pathT: 0,
    hp: null,
    notes: [],
  });
  const down = code => dispatchEvent(new KeyboardEvent("keydown", { code, key: code, bubbles: true }));
  const up = code => dispatchEvent(new KeyboardEvent("keyup", { code, key: code, bubbles: true }));
  const tap = code => (down(code), up(code));
  const hold = (code, on) => (on ? !keys[code] && down(code) : keys[code] && up(code));
  const halt = () => ["KeyW", "KeyA", "KeyS", "KeyD", "KeyE", "ShiftLeft"].forEach(k => hold(k, false));
  const vis = id => {
    const e = $(id);
    if (!e) return "";
    for (let q = e; q && q !== document.body; q = q.parentElement) {
      const s = getComputedStyle(q);
      if (s.display === "none" || s.visibility === "hidden" || +s.opacity < 0.05) return "";
    }
    return e.innerText.replace(/\s+/g, " ").trim();
  };
  B.vis = vis;
  B.note = m => B.log.push(`${B.t.toFixed(0)}s ${LEVEL.id} (${P.x.toFixed(1)},${P.y.toFixed(1)}) ${m}`);
  const step = () => (typeof trackedStep === "function" ? trackedStep() : null);
  B.stepName = () => {
    const s = step();
    return s ? (typeof s.t === "function" ? s.t() : s.t) : "";
  };
  // which stage of the story this is
  B.stage = () => {
    if (LOOKS.on && INTRO.lock === "build") return "0-builder";
    if (AMBU.ended) return "11-over";
    if (LEVEL.id === "adrift") return "10-adrift";
    if (LOOSE.on) return "9-loose";
    if (AMBU.stage >= 4) return "8-hold";
    if (AMBU.stage === 3 && LEVEL.id === AMBUSH_DATA.cross.level) return "7-crossing";
    if (AMBU.stage >= 2) return "6-boarded";
    if (AMBU.stage === 1) return "5-ambush";
    if (INTRO.docks) return "4-docks";
    if (INTRO.met || INTRO.step === 6) return "3-bar";
    if (INTRO.step === 5) return questOf("gun").at && !questOf("gun").out ? "3-gun" : "3-bar";
    if (INTRO.step >= 3) return "2-row";
    return "1-berth";
  };
  // turn your head towards a heading (and level your eye), at a hand's pace
  const look = (a, pitch = 0, k = 0.12) => {
    P.a += angDiff(P.a, a) * k;
    if (pitch !== null) P.pitch += (pitch - P.pitch) * k;
    return Math.abs(angDiff(P.a, a));
  };
  // walk the way to a place; true when there
  const walk = (x, y, near = 1, run = false) => {
    const d = Math.hypot(x - P.x, y - P.y);
    if (d < near) {
      halt();
      look(Math.atan2(y - P.y, x - P.x));
      return true;
    }
    if (B.t > B.pathT) {
      B.path = navPath(P.x, P.y, x, y);
      B.pathT = B.t + 0.6;
    }
    const p = B.path;
    while (p && p.length > 1 && Math.hypot(p[0][0] - P.x, p[0][1] - P.y) < 0.4) p.shift();
    const q = p && p.length && d > 1.6 ? p[0] : [x, y],
      off = look(Math.atan2(q[1] - P.y, q[0] - P.x), 0, 0.14);
    hold("KeyW", off < 0.9);
    hold("ShiftLeft", run && d > 4);
    // caught on something: step aside a moment
    if (B.stuckT > 1.2) {
      hold((B.t / 2) % 2 < 1 ? "KeyA" : "KeyD", true);
      if (B.stuckT > 2.4) B.stuckT = 0;
    } else (hold("KeyA", false), hold("KeyD", false));
    B.stuckT = keys.KeyW && P.spd < 0.3 ? B.stuckT + 1 / 60 : B.stuckT > 1.2 ? B.stuckT + 1 / 60 : 0;
    return false;
  };
  // an answer of the talk: the ones that move the story first, then one not tried yet, never the way out while there is more
  const WANT = [
    /four cells\. here/i,
    /^whose\?/i,
    /ten cells\. here/i,
    /eight\./i,
    /want something|bangs/i,
    /^forty-one\.$/i,
    /i need a cell/i,
    /off the dead ship/i,
    /need the box|bring the launch back|he comes with me|get up\. we|let me through/i,
  ];
  function talk() {
    halt();
    if (!TALK.shown) return (B.readT = 0);
    if (talkOver()) return;
    B.readT += 1 / 60;
    if (B.readT < 1.2) return;
    B.readT = 0;
    const o = TALK.opts.map(v => v[0]),
      key = TALK.p.name + "|" + TALK.say.text;
    const seen = (B.seenOpt[key] = B.seenOpt[key] || []);
    let i = o.findIndex((t, k) => !seen.includes(k) && WANT.some(r => r.test(t)));
    if (i < 0) i = o.findIndex((t, k) => !seen.includes(k) && !/^(leave|no\.|not now|nothing)/i.test(t));
    if (i < 0) i = o.length - 1;
    seen.push(i);
    B.note(`talk ${TALK.p.name}: "${TALK.say.text.slice(0, 60)}" [${o.join(" | ")}] -> ${i + 1}`);
    if (seen.length > 5) B.note("ODD the same talk asked again and again: " + TALK.say.text.slice(0, 60));
    tap("Digit" + (i + 1));
  }
  // the prompt that shows: press E on the story's ones, once each few seconds
  const SKIP = /vault|(?<!stick · )sit down|drink|peek|stand up|read the|climb|drop|hide|whistle|tag/i;
  // talking to someone is for the story only when it is the man you were sent to (or whoever a stage names)
  const chatter = t => /talk to/i.test(t) && !/talk to hob/i.test(t) && !(B.want && B.want.test(t));
  function usePrompt() {
    const t = vis("prompt");
    if (!t || !promptCB || SKIP.test(t) || chatter(t)) return false;
    // a door to somewhere else is for going through only when it is where we are headed (not every shop passed by)
    const s = step(),
      to = B.door || (s && s.where && s.where());
    if (/go (in|out|up|back)/i.test(t) && !(to && Math.hypot(to.x - P.x, to.y - P.y) < 2.6)) return false;
    if (B.t - (B.pressed[t] ?? -99) < 5) return false;
    // a moment to read it
    if (B.promptSeen !== t) ((B.promptSeen = t), (B.promptT = B.t));
    if (B.t - B.promptT < 0.5) return true;
    B.pressed[t] = B.t;
    B.note(t);
    tap("KeyE");
    return true;
  }
  const trigger = on => hold("KeyJ", on);
  // up or down to the middle of somebody, wherever the floors under you both are
  const aimAt = e =>
    (P.pitch +=
      ((-(riseAt(P.x, P.y) + EYE - 0.2 * P.cr - riseAt(e.x, e.y) - 0.5) / Math.hypot(e.x - P.x, e.y - P.y)) * (FV / RS) -
        P.pitch) *
      0.3);
  // anyone to shoot? aim and fire
  function fight() {
    if (typeof ENEMIES === "undefined" || !HOSTILE || P.held) return (trigger(false), false);
    let best = null;
    for (const e of ENEMIES)
      if (!e.dead && !e.down && los(P.x, P.y, e.x, e.y)) {
        const d = Math.hypot(e.x - P.x, e.y - P.y);
        if (d < 16 && (!best || d < best.d)) best = { e, d };
      }
    if (!best || !S.armed) return (trigger(false), false);
    halt();
    const off = look(Math.atan2(best.e.y - P.y, best.e.x - P.x), null, 0.2);
    aimAt(best.e);
    if (S.mag === 0) tap("KeyR");
    trigger(off < 0.06 && Math.floor(B.t * 5) % 2 === 0); // (J: the trigger without the mouse held)
    return true;
  }
  // on foot: the compass says where; the prompt says what
  B.foot = () => {
    const st = step(),
      to = st && st.where && st.where();
    B.want =
      LEVEL.meet &&
      personById(LEVEL.meet.who) &&
      Math.hypot(personById(LEVEL.meet.who).x - P.x, personById(LEVEL.meet.who).y - P.y) < 3.5
        ? new RegExp(personById(LEVEL.meet.who).name, "i")
        : null;
    if (usePrompt()) return halt();
    if (!to) return halt(); // nothing marked: wait
    if (Math.hypot(to.x - P.x, to.y - P.y) > 1.8) return ((B.atMark = 0), walk(to.x, to.y, 0.9));
    // at the mark and nothing to press: try the things round it one after another, facing each
    B.atMark = (B.atMark || 0) + 1 / 60;
    if (B.atMark < 2) return walk(to.x, to.y, 0.9);
    const near = CUR.things.filter(t => Math.hypot(t.x - to.x, t.y - to.y) < 3.5);
    if (!near.length) return walk(to.x, to.y, 0.4);
    const k = Math.floor((B.atMark - 2) / 3) % near.length,
      th = near[k];
    if (walk(th.x, th.y, 1.1)) {
      look(Math.atan2(th.y - P.y, th.x - P.x), ((B.atMark % 1.5) - 0.75) * 30);
      if (B.atMark % 3 > 2.9) B.note(`at the mark, facing "${th.n}": prompt "${vis("prompt")}"`);
    }
  };
  // go for whoever is left (aboard your own ship, the hold): walk until you see them, then shoot
  function hunt() {
    const left = ENEMIES.filter(e => !e.dead);
    if (!left.length || !S.armed) return false;
    const e = left.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
    if (!los(P.x, P.y, e.x, e.y) || Math.hypot(e.x - P.x, e.y - P.y) > 9) return (walk(e.x, e.y, 0.5), trigger(false), true); // (near on the plan can be a floor below)
    halt();
    const off = look(Math.atan2(e.y - P.y, e.x - P.x), null, 0.2);
    aimAt(e);
    if (S.mag === 0) tap("KeyR");
    trigger(off < 0.08 && Math.floor(B.t * 5) % 2 === 0);
    return true;
  }
  // turn your ship's nose to a heading with the mouse
  const fly = yaw => {
    const f = basis3(yaw, 0).f,
      Q = SH.B,
      d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    mdx = clamp(d(f, Q.r) * 50, -10, 10);
    mdy = clamp(-d(f, Q.u) * 50, -10, 10);
  };
  // the parts of the story the compass and the prompt are not enough for
  // the sidearm: nothing marks the way, so the bot knows it as a player who has asked about: out to the Well, to the man
  // by the west pillar who sells a warden's piece (four cells), and back
  function sidearm() {
    const gun = questOf("gun"),
      door = to => (LEVEL.exits || []).find(e => e.to === to);
    const go = e => e && ((B.door = e), usePrompt() || walk(e.x, e.y, 0.9));
    if (gun.out) return LEVEL.id === "well" ? (go(door("dry-cell")), true) : false;
    if (LEVEL.id === "dry-cell") return (go(door("well")), true);
    if (LEVEL.id !== "well") return false;
    for (const L of LIFE.list)
      for (const id in LIFE_CHAT[L.id] || {})
        if (LIFE_CHAT[L.id][id] === "well-fence") {
          const q = actorAt(L.sc, id, L.t);
          B.want = /talk/i;
          if (walk(q.x, q.y, 1.4)) usePrompt();
          return true;
        }
    return false;
  }
  // berth four: the balcony, the stair and the hall floor to her side hatch (the way finding cuts across the pit)
  const HALL = [
    [6, 14],
    [8, 14],
    [18.6, 13.8],
    [30.5, 13.4],
    [30.5, 15.9],
  ];
  function berth() {
    if (usePrompt()) return (halt(), true);
    B.leg = B.leg || 0;
    if (B.leg === 4 && !/open her up/.test(vis("prompt")) && BOARDING.st === 1) return (halt(), look(Math.PI / 2), true);
    const [x, y] = HALL[B.leg];
    hold("KeyW", look(Math.atan2(y - P.y, x - P.x)) < 0.9 && Math.hypot(x - P.x, y - P.y) > 0.25);
    if (Math.hypot(x - P.x, y - P.y) <= 0.25 && B.leg < 4 && (B.leg < 3 || BOARDING.st !== 1)) B.leg++;
    return true;
  }
  function special() {
    B.door = null;
    if (B.stage() === "3-gun" || (questOf("gun").out && !INTRO.met && LEVEL.id === "well")) return sidearm();
    if (LEVEL.id === "berth-four" && AMBU.stage < 1) return berth();
    if (MENUO) {
      // the Search screen over a body: take everything, then close it
      B.menuT = (B.menuT || 0) + 1 / 60;
      if (B.menuT > 1) {
        const btns = [...document.querySelectorAll("#menu button")],
          b = btns.find(q => /take everything|take it/i.test(q.textContent));
        B.note("menu: " + (b ? b.textContent.trim() : "close it"));
        b ? b.click() : closeSuit();
        B.menuT = 0;
      }
      return true;
    }
    if (AMBU.stage === 1 && MODE === "ship") {
      if (usePrompt()) return (halt(), true);
      hold("KeyW", !BRG.held && BTH.door >= 1 && !/long burn/.test(vis("prompt")) && !["burn", "done"].includes(LANE.st));
      mouseDown = !!SF.came;
      return true;
    }
    if (AMBU.raid && AMBU.stage === 1) return (AMBU.hold && usePrompt(), halt(), true);
    if (AMBU.stage === 2) {
      // (from the bridge, where you see the whole ship: a shot at whoever shows, and down to the last ones)
      if (S.armed && ENEMIES.some(e => !e.dead)) return (hunt(), true);
      return false;
    }
    if (AMBU.stage === 3 && LEVEL.id === AMBUSH_DATA.cross.level) {
      const C = AMBUSH_DATA.cross;
      if (CROSS.st === "lock" || CROSS.st === "ask") return (usePrompt(), halt(), true);
      if (CROSS.st === "open" && P.y > 27.2) return (look(-Math.PI / 2), hold("KeyW", true), true);
      if (CROSS.st === "in") return (halt(), true);
      if (CROSS.st === "shut" && (CROSS.crank >= 1 || Math.hypot(P.x - 110.52, P.y - 31.86) < 0.45)) {
        if (CROSS.crank < 1) {
          halt();
          look(0);
          if (promptCB && !CROSS.wound) tap("KeyE");
          hold("KeyE", true);
        } else {
          hold("KeyE", false);
          walk(P.x < 110.9 && Math.abs(P.y - 30.5) > 0.3 ? 110.6 : 114.4, 30.5, 0.25);
        }
        return true;
      }
      if (WALL.past < 2 && CROSS.st === "battle") {
        if (WALL.friend) return (walk(92.4, 29.4, 0.4, true), true);
        if (P.x < 75.8) return (walk(76.2, 28.6, 0.4, true), true);
        return (usePrompt(), halt(), true);
      }
      if (CROSS.st === "shut" || CROSS.st === "battle") return (walk(110.52, 31.86, 0.4, true), true);
      // the gate: a word with the deck boss; then up to the barricade from behind the crates before it, and call out
      if (WALL.past < 1 && WALL.gate < 1) {
        B.want = /deck boss/i;
        const boss = wallBoss();
        if (HOSTILE) return fight() || (walk(47, 33.5, 0.6), true);
        if (
          WALL.let ||
          (Math.hypot(boss.x - P.x, boss.y - P.y) < 2.4 && (look(Math.atan2(boss.y - P.y, boss.x - P.x)), usePrompt()))
        )
          return (halt(), true);
        return (walk(boss.x - 1.6, boss.y, 0.4), true);
      }
      return (walk(CROSS.st === "found" || CROSS.st === "hail" || WALL.past ? 64 : 60, 30.5, 0.5), true);
    }
    if (AMBU.stage === 4 && LEVEL.id === "their-ship") {
      // their ship: Oru first (your word for the package), then the man, by what the talk with Dov allows, then the great door
      const man = B.fate === "man" || B.fate === "both",
        box = B.fate !== "man";
      if (HOSTILE) return hunt();
      B.want = ARK.mine ? /talk to (dov|nesh|stranger|harl)/i : /talk to (oru|dov|nesh|stranger|harl)/i; // (Oru once: the rest is up to your hands)
      if (TALK.p) return false;
      const to = P.x > 76 ? { x: 99.6, y: 25.9 } : !ARK.mine && !ARK.gone ? lifeSpot("last-lamp", "oru") : box && !ARK.gone ? { x: 36.6, y: 37.2 } : man && !ARK.leave ? personById("dov") : man && !ARK.up ? lifeSpot("sick-bay", "man") : !ARK.wind ? personById("harl") : { x: 78, y: 24.4 }; // prettier-ignore
      if (!to) return (halt(), true);
      // from the galleries to the east end: down the west stair first (the street under the bridge is a way only from the floor)
      if (to.x > 62 && P.x < 62 && ARK.high && !navPath(P.x, P.y, to.x, to.y)) return (walk(31, 16.5, 0.5), true);
      if (Math.hypot(to.x - P.x, to.y - P.y) < 1.5 && usePrompt()) return (halt(), true);
      return (walk(to.x, to.y, 1), true);
    }
    if (LOOSE.on && LEVEL.id === "loose") {
      // it comes apart: the strap by the post, then what --fate says you hold on to
      const [x, y] = loosePost(),
        L = lifeOf("loose-man"),
        next = ["man", "box"].find(k => AMBU.got[k] && !LOOSE.held[k] && (B.fate === k || B.fate === "both"));
      if (P.held) return (halt(), true);
      if (LOOSE.t > 24 && next) {
        const q = next === "man" ? lifeWhere(L, "man", L.t) : LOOSE.box;
        look(Math.atan2(q.y - P.y, q.x - P.x));
        if (promptCB && (next === "man" ? /hand/ : /package/).test(vis("prompt"))) tap("KeyE");
        return (halt(), true);
      }
      if (LOOSE.t < 15) return (halt(), true);
      if (promptCB && /strap/.test(vis("prompt"))) tap("KeyE");
      return (walk(x, y, 0.7), true);
    }
    return false;
  }
  B.special = special;
  B.dbg = () =>
    [
      B.stage(),
      MODE,
      "held " + P.held,
      typeof AMBU !== "undefined" ? "ambu " + AMBU.stage : "",
      LOOSE.on ? "loose " + LOOSE.t.toFixed(0) : "",
      typeof CROSS !== "undefined" ? "cross " + CROSS.st : "",
      "foes " + ENEMIES.filter(e => !e.dead).length,
    ].join(" ");
  // one frame of the player
  B.frame = () => {
    B.t += 1 / 60;
    if (S.hp < (B.hp ?? S.hp) - 0.5) B.hurt++;
    if (opts.easy || ENEMIES.some(e => !e.dead && HOSTILE)) {
      if (S.hp < S.maxHp * 0.5) {
        if (!B.easied) ((B.easied = true), B.note("EASY health and spare rounds kept up for the bot"));
        S.hp = S.maxHp;
      }
      if (S.armed && S.res < 7) S.res = 14; // (it shoots worse than you do)
    }
    B.hp = S.hp;
    const h = !!HOSTILE;
    if (h && !B.wasH) B.found++;
    B.wasH = h;
    if (LOOKS.on) {
      B.lkT = (B.lkT || 0) + 1 / 60;
      if (B.lkT > 1.5) ((B.lkT = 0), B.note("pick in the locker/builder"), $("lkGo").click());
      return;
    }
    // someone speaks to you: stand, turn to them, hear them out
    if (TALK.p) return (look(Math.atan2(TALK.p.y - P.y, TALK.p.x - P.x)), talk());
    if (B.special && B.special()) return;
    if (fight()) return;
    trigger(false);
    if (MODE === "walk") return B.foot();
  };
}

(async () => {
  const b = await chromium.launch();
  const c = await b.newContext({ viewport: { width: 960, height: 540 } });
  await c.addInitScript(() => {
    window.requestAnimationFrame = () => 0;
    Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false }); // so the start screen shows, as for a player
    let a = 12345;
    Math.random = () => ((a = (a * 16807) % 2147483647) - 1) / 2147483646;
  });
  const pg = await c.newPage();
  const errs = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.goto(URL);
  await pg.waitForTimeout(1200);
  await pg.evaluate(installBot, { easy: process.argv.includes("--easy") });
  await pg.evaluate(f => (BOT.fate = f), FATE);
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  const shots = [];
  let nShot = 0,
    nSheet = 0;
  const sheet = () => {
    if (!shots.length) return;
    const args = ["-font", "DejaVu-Sans"];
    for (const [f, n] of shots) args.push("-label", n, f);
    const out = path.join(SHOTS, `sheet-${String(++nSheet).padStart(2, "0")}.jpg`);
    execFileSync("montage", [
      ...args,
      "-tile",
      "4x",
      "-geometry",
      "480x270+3+3",
      "-pointsize",
      "12",
      "-background",
      "#0a0c12",
      "-fill",
      "#cfd6e6",
      out,
    ]);
    console.log("sheet " + out);
    shots.length = 0;
  };
  const picture = async (info, why) => {
    if (!SHOTS) return;
    await pg.evaluate(() => {
      $("hit").style.opacity = 0;
      (MODES[MODE] || MODES.walk).draw(1 / 60);
      present();
    });
    const f = path.join(SHOTS, `p${String(++nShot).padStart(4, "0")}.jpg`);
    await pg.screenshot({ path: f, quality: 80, type: "jpeg" });
    const cut = (s, n) => (s.length > n ? s.slice(0, n - 1) + "…" : s);
    shots.push([
      f,
      `p${String(nShot).padStart(4, "0")} ${info.t}s ${info.level} (${info.x},${info.y}) ${why}\n${cut(info.step, 70)}\n${cut((info.prompt ? "[" + info.prompt + "] " : "") + info.line, 76)}`
        .replace(/%/g, "%%")
        .replace(/^@/, ""),
    ]);
    if (shots.length === 24) sheet();
  };
  // the start screen: skip the title as it says (Enter), then New game
  if (!FROM) {
    const info = { t: 0, level: "title", x: 0, y: 0, step: "", prompt: "", line: "" };
    await picture(info, "start screen");
    await pg.click("#bMain"); // New game: the opening lines come, frame by frame
    for (let i = 0; i < 3; i++) {
      await pg.evaluate(() => {
        for (let k = 0; k < 240 && STARTPICK; k++) {
          TIME += 1 / 60;
          FDT = 1 / 60;
          titleTick(1 / 60);
          (MODES[MODE] || MODES.walk).upd(1 / 60);
        }
        (MODES[MODE] || MODES.walk).draw(1 / 60);
        present();
      });
      await pg.waitForTimeout(100);
      await picture(info, "the opening lines");
    }
    await pg.keyboard.press("Enter"); // a key skips the rest
    await pg.waitForTimeout(200);
  }
  const t0 = Date.now(),
    stages = [],
    quiet = [];
  let was = {},
    lastPic = -99,
    lastChange = 0,
    result = null;
  while (!result) {
    const info = await pg.evaluate(() => {
      const B = BOT,
        V = B.vis;
      const sig = () =>
        [
          LEVEL.id,
          B.stepName(),
          V("prompt").replace(/\d+ ?%/g, ""),
          V("toast"),
          TALK.p ? TALK.say.text : "",
          CAPS.on ? CAPS.on.text : "",
          V("cutTitle"),
          INTRO.fade > 0.95 || V("cutFade") ? "dark" : "",
          B.stage(),
          MODE,
        ].join("|");
      const s0 = B.sig ?? sig();
      let changed = false;
      for (let i = 0; i < 360; i++) {
        TIME += 1 / 60;
        FDT = 1 / 60;
        B.frame();
        (MODES[MODE] || MODES.walk).upd(1 / 60);
        if (typeof fadeUi === "function") fadeUi(1 / 60);
        mdx = mdy = 0;
        if (i % 20 === 19) {
          if (i % 120 === 119) (MODES[MODE] || MODES.walk).draw(1 / 3);
          else if (typeof compassTick === "function") compassTick();
          if (sig() !== s0 && i > 40) {
            changed = true;
            break;
          }
        }
      }
      B.sig = sig();
      const line = [
        TALK.p ? TALK.p.name + ": " + TALK.say.text : "",
        CAPS.on ? CAPS.on.who + ": " + CAPS.on.text : "",
        V("bark") ? "bark: " + V("bark") : "",
        V("toast") ? "toast: " + V("toast") : "",
        V("cutTitle") ? "CARD " + V("cutTitle") : "",
      ]
        .filter(Boolean)
        .join(" / ");
      return {
        t: +B.t.toFixed(0),
        level: LEVEL.id,
        x: +P.x.toFixed(1),
        y: +P.y.toFixed(1),
        step: B.stepName(),
        prompt: V("prompt"),
        line,
        stage: B.stage(),
        mode: MODE,
        changed,
        card: V("cutTitle"),
        log: B.log.splice(0),
        dbg: B.dbg ? B.dbg() : "",
      };
    });
    for (const l of info.log) console.log("  " + l);
    const why = [];
    if (info.stage !== was.stage) {
      why.push("STAGE " + info.stage);
      stages.push([info.stage, info.t]);
      console.log(`== ${info.t}s ${info.stage}  (${info.level})`);
    }
    if (info.level !== was.level) why.push("level");
    if (info.step !== was.step) {
      why.push("step");
      console.log(`  ${info.t}s step: ${info.step}`);
    }
    if (info.prompt && info.prompt !== was.prompt) why.push("prompt");
    // (the passers-by talking over their own heads is no news: they are in the log and on the pictures, but take none of their own)
    const news = info.line
        .split(" / ")
        .filter(l => !l.startsWith("bark:"))
        .join(" / "),
      newLine = news && !(was.news || "").startsWith(news.slice(0, 14));
    info.news = news || was.news;
    if (newLine) {
      why.push("line");
      console.log(`  ${info.t}s ${news.slice(0, 200)}`);
    }
    if (info.changed || why.length) {
      if (info.t - lastChange > 20)
        quiet.push(`${lastChange}s-${info.t}s nothing new in ${info.level} (before p${String(nShot + 1).padStart(4, "0")})`);
      lastChange = info.t;
    }
    if (why.length || info.t - lastPic >= 10) {
      await picture(info, why.join(",") || "…");
      lastPic = info.t;
    }
    was = info;
    const stageT = info.t - (stages.at(-1) || [0, 0])[1];
    if (errs.length) result = "STUCK page error: " + errs[0];
    else if (info.stage === "11-over") result = "PASS";
    else if (UNTIL && info.stage.includes(UNTIL)) result = "stopped at --until " + UNTIL;
    else if (info.t - lastChange > 100 || stageT > 420 || info.t > LIMIT)
      result = `STUCK in ${info.stage}, ${info.level} (${info.x},${info.y}), step "${info.step}", prompt "${info.prompt}" ${info.dbg}`;
    else if ((Date.now() - t0) / 1000 > WALL)
      result = `out of time in ${info.stage}, ${info.level} (${info.x},${info.y}), step "${info.step}" ${info.dbg}`;
  }
  await picture(was, "END");
  sheet();
  const end = await pg.evaluate(() => ({ t: BOT.t, hurt: BOT.hurt, down: BOT.downs, found: BOT.found }));
  console.log("\nstages:");
  stages.forEach(([s, t], i) => console.log(`  ${s.padEnd(12)} ${Math.round((stages[i + 1] ? stages[i + 1][1] : end.t) - t)} s`));
  for (const q of quiet) console.log("  quiet: " + q);
  console.log(
    `game time ${Math.round(end.t)} s, hurt ${end.hurt} times, went down ${end.down}, alarms ${end.found}, page errors ${errs.length}`,
  );
  console.log(result);
  await b.close();
  process.exit(result === "PASS" ? 0 : 1);
})();

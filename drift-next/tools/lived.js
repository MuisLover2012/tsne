// Is it lived, not watched? (LIVED.md) Plays the events of a chapter as five players and says what took the picture, the legs or the story away.
//   node tools/lived.js                     every chapter's file in tools/lived/, one after another
//   node tools/lived.js collar              the events in tools/lived/collar.js
//   node tools/lived.js collar:neck eye     one event, and all of another file
//   --as meant,still    only these players (meant still away off wild)      --most 40   nobody plays an event longer than so many seconds
//   --say               also where the time without legs was, and what was said while it ran      --pics DIR  what the player sees, every 3 seconds (--every 1), of "meant" (slower)
//   --from 6 --to 14  only that piece of it is pictured (for a film: --every 0.05 --size 960x540)
//   --words  with --from and --to: only what stands on the screen (NAME-ID.json), no pictures
//   --fresh             a new page for every event (when one spoils the next)      --load FILE  also run this file in the page first
//
// A CHAPTER'S FILE, tools/lived/NAME.js (yours alone): module.exports = [ row, row ]. A row:
//   id      its name
//   open    code (a string) or a function: what brings you there. It runs in the page and may wait (async); LIVED.run(2) lets two seconds go by. The facts are as in a new game before it
//   meant   what a player does who does what is meant: a list of steps, or a generator function* (P) { yield* P.go(3, 4); ... } (P below)
//   ends    code or a function: true when the story has gone on. Asked of ALL five players: standing still, looking away and walking off have an outcome too
//   most    seconds by which it must have (90)
//   at      [x, y, z] or a function: the thing to look at, for the one who looks away from it (left out: what the running scene waits for, or the nearest person)
//   legs    seconds you may at most be without your legs (10). A seat you took yourself does not count: the helm, or seat: () => true
//   not     { wild: "why", ... } players who can't be judged here, with the reason (it is printed)
//   check   function (who) => "" or what is wrong, asked at the end: what should have changed for good
//   (module.exports.page = () => { window.bag = ... }: run in the page first, for what several of your rows use)
//   as      facts to set before open: { "you.from": "hauler" }
// STEPS: ["go", x, z, keys]  ["look", [x, y, z] or fn]  ["hold", "KeyE", secs or fn]  ["press", "KeyE"]  ["until", fn, most]  ["wait", secs]  ["pick", "words of an answer"]
//        ["talk"] (answers whatever is asked, till the talk is over)  ["keys", "KeyW ShiftLeft", secs or fn]  ["do", fn]. Any function may be code in a string
// In a generator the same: yield* P.go(...), P.look, P.hold, P.press, P.until, P.wait, P.pick, P.talk, P.keys; P.t the seconds so far; P.can(point) you see it.
//   P.hold(key, secs | fn, most, at): holds it, eyes on `at` when given. P.go walks round corners as well as somebody who tries left and right does; true when there.
// Everything a function here names is the page's own (BODY, PEOPLE, fact ...). It is played by keys and mouse: put nothing into the world by hand, except in `open`.
// HOW IT IS FAST: no picture is painted (only made ready), the clock is the test's own (setTimeout too), places are built at once.
require("./fast.js");
const { chromium } = require("playwright"), path = require("path"), fs = require("fs"); // prettier-ignore
const args = process.argv.slice(2),
  has = k => args.includes(k) && !!args.splice(args.indexOf(k), 1),
  take = (k, d) => (args.includes(k) ? args.splice(args.indexOf(k), 2)[1] : d); // prettier-ignore
const as = take("--as", "meant,still,away,off,wild").split(","), most = +take("--most", 0), pics = take("--pics"), each = +take("--every", 3), load = take("--load"), size = take("--size", "640x360").split("x").map(Number), from = +take("--from", 0), blind = has("--words"), to = +take("--to", 0), told = has("--say"), fresh = has("--fresh"); // prettier-ignore
const dir = path.join(__dirname, "lived");

// ---------- in the page ----------
function inPage() {
  const E = eval, DT = 1 / 30; // prettier-ignore
  const L = (window.LIVED = { on: false, t: 0, cam: null, faults: [], keys: new Set(), later: [], n: 0 });
  // the test's own clock
  const realLater = setTimeout, realEvery = setInterval; // prettier-ignore
  L.sleep = ms => new Promise(r => realLater(r, ms));
  window.setTimeout = (f, ms = 0, ...a) => (L.on ? (L.later.push({ id: ++L.n + 1e6, at: L.t + ms / 1000, f, a }), L.n + 1e6) : realLater(f, ms, ...a));
  window.setInterval = (f, ms = 0, ...a) => (L.on ? (L.later.push({ id: ++L.n + 1e6, at: L.t + ms / 1000, every: Math.max(0.03, ms / 1000), f, a }), L.n + 1e6) : realEvery(f, ms, ...a));
  for (const n of ["clearTimeout", "clearInterval"]) { const real = window[n]; window[n] = id => { const i = L.later.findIndex(l => l.id === id); i < 0 ? real(id) : L.later.splice(i, 1); }; } // prettier-ignore
  const laters = () => {
    for (const l of L.later.filter(l => l.at <= L.t)) {
      if (!L.later.includes(l)) continue;
      l.every ? (l.at = L.t + l.every) : L.later.splice(L.later.indexOf(l), 1);
      try { typeof l.f === "function" ? l.f(...l.a) : E(l.f); } catch (e) { L.faults.push("later: " + e.message + " " + ((e.stack || "").split("\n")[1] || "").trim()); } // prettier-ignore
    }
  };
  // what is really drawn: the last hand on it is 06's own drawFrame, and this is the first thing it calls
  const pace = drawPace;
  drawPace = cam => {
    L.cam = { eye: [...cam.eye], yaw: cam.yaw, pitch: cam.pitch, fade: cam.fade ?? 1, out: CHASE.out && !!PLACE.space };
    pace(cam);
  };
  // no paint: the picture is made ready and not painted
  const paint = {};
  for (const n of ["drawArrays", "drawElements", "drawArraysInstanced", "drawElementsInstanced", "clear", "blitFramebuffer"]) if (typeof gl[n] === "function") paint[n] = gl[n].bind(gl);
  L.paint = on => { for (const n in paint) gl[n] = on ? paint[n] : () => {}; }; // prettier-ignore
  const spot = p => { if (typeof p === "string") p = E(p); while (typeof p === "function") p = p(); return !p ? null : p.head ? p.head() : p.at && typeof p.at !== "function" ? p.at : p; }; // prettier-ignore
  const fn = f => (typeof f === "string" ? (/^\s*(async\s+)?(\([^()]*\)|\w+)\s*=>|^\s*function/.test(f) ? E(`(${f})`) : () => E(f)) : f);
  L.fn = fn;

  // ---------- hands on keys and mouse ----------
  const key = (code, down) => {
    if (down === L.keys.has(code)) return;
    down ? L.keys.add(code) : L.keys.delete(code);
    const m = /^Mouse(\d)$/.exec(code);
    if (m) return void cv.dispatchEvent(new MouseEvent(down ? "mousedown" : "mouseup", { button: +m[1], bubbles: true }));
    (document.activeElement || document.body).dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, key: code, bubbles: true, cancelable: true }));
  };
  const keys = list => { for (const k of [...L.keys]) if (!list.includes(k)) key(k, false); for (const k of list) key(k, true); }; // prettier-ignore
  const eye = () => (L.cam && L.cam.eye) || bodyCam(1).eye;
  // turn as a hand does: at most 5 radians a second, and never by setting it
  const turn = (yaw, pitch, k = 1) => {
    const c = bodyCam(1), a = turnTo(c.yaw, yaw), b = pitch === undefined ? 0 : pitch - c.pitch, m = 5 * DT * k; // prettier-ignore
    lookBy(clamp(a, -m, m), (SET.flip ? 1 : -1) * clamp(b, -m, m));
    return Math.abs(a) < 0.04 && Math.abs(b) < 0.05;
  };
  const turnAt = p => { const q = spot(p), e = bodyCam(1).eye; return !q || turn(Math.atan2(q[2] - e[2], q[0] - e[0]), Math.atan2(q[1] - e[1], len2(q[0] - e[0], q[2] - e[2]))); }; // prettier-ignore
  const P = (L.P = {
    get t() { return L.t; }, // prettier-ignore
    can: p => stageSeen(() => spot(p)),
    *wait(secs) { for (const t = L.t + secs; L.t < t; ) yield; }, // prettier-ignore
    *until(f, most = 60) { f = fn(f); for (const t = L.t + most; L.t < t; ) { if (f()) return true; yield; } return false; }, // prettier-ignore
    *look(p, most = 4) { for (const t = L.t + most; L.t < t; ) { if (turnAt(p)) return true; yield; } return false; }, // prettier-ignore
    *press(k = "KeyE") { key(k, true); yield; yield; yield; key(k, false); yield; }, // prettier-ignore
    *hold(k, how, most = 20, at) { const f = typeof how === "number" ? null : fn(how), t = L.t + (f ? most : how); key(k, true); let ok = !f; while (L.t < t) { if (f && f()) { ok = true; break; } if (at) turnAt(at); if (!L.keys.has(k) || !KEYS[k]) KEYS[k] = L.keys.has(k); yield; } key(k, false); yield; return ok; }, // prettier-ignore
    *keys(list, how = 1, most = 20) { list = list.split(" ").filter(Boolean); const f = typeof how === "number" ? null : fn(how), t = L.t + (f ? most : how); while (L.t < t && !(f && f())) { keys(list); yield; } keys([]); yield; }, // prettier-ignore
    *go(x, z, more = "", most = 40, near = 0.3) {
      const held = more.split(" ").filter(Boolean), t = L.t + most; // prettier-ignore
      let was = [BODY.x, BODY.z], still = 0, side = 1, round = 0; // prettier-ignore
      while (L.t < t) {
        const X = typeof x === "function" ? x() : x, Z = typeof z === "function" ? z() : z, dx = X - BODY.x, dz = Z - BODY.z, d = len2(dx, dz); // prettier-ignore
        if (d < near) return (keys([]), true);
        const to = Math.atan2(dz, dx) + (round > 0 ? side * 1.15 : 0), off = Math.abs(turnTo(BODY.yaw, to)); // prettier-ignore
        turn(to, 0, 1.6);
        keys(off < 0.6 ? ["KeyW", ...(d > 1.6 ? held : held.filter(k => k !== "ShiftLeft"))] : []);
        round -= DT;
        still = off < 0.6 && len2(BODY.x - was[0], BODY.z - was[1]) < 0.012 ? still + DT : 0;
        was = [BODY.x, BODY.z];
        if (still > 0.35) ((still = 0), (round = 0.7), (side = -side));
        yield;
      }
      keys([]);
      return false;
    },
    *pick(words) {
      if (!(yield* P.until(() => TALK.on, 12))) return false;
      for (const t = L.t + 30; L.t < t && TALK.on; ) {
        if (!TALK.ready) { talkPick(0); yield* P.wait(0.2); continue; } // prettier-ignore
        const i = TALK.opts.findIndex(o => o[0].includes(words));
        if (i < 0) return (L.faults.push(`no such answer: ${words} (${TALK.opts.map(o => o[0]).join(" | ")})`), false);
        talkPick(i);
        yield* P.wait(0.2);
        return true;
      }
      return false;
    },
    *talk(most = 60) { let n = 0; for (const t = L.t + most; L.t < t && TALK.on; ) { talkPick(TALK.ready ? n++ % Math.max(1, TALK.opts.length) : 0); yield* P.wait(0.3); } }, // prettier-ignore
  });
  // ---------- the five ----------
  const anyTalk = function* (n) { if (TALK.on) (yield* P.wait(0.5), talkPick(TALK.ready && TALK.opts.length ? n % TALK.opts.length : 0)); }; // prettier-ignore
  const PLAYERS = {
    *meant(R) {
      const M = typeof R.meant === "string" ? E(`(${R.meant})`) : R.meant;
      if (typeof M === "function") return yield* M(P);
      for (const [what, ...a] of M || []) {
        if (what === "do") fn(a[0])();
        else if (what === "look") yield* P.look(fn(a[0]), a[1]);
        else if (what === "go") yield* P.go(fn(a[0]), fn(a[1]), a[2], a[3]);
        else if (P[what]) yield* P[what](...a);
        else L.faults.push("no such step: " + what);
      }
    },
    // only stands. (a talk that opens is answered at last: somebody who does not even press a key would sit there for ever)
    *still() { for (let n = 0; ; yield) if (TALK.on) (yield* P.wait(3), yield* anyTalk(n++)); }, // prettier-ignore
    *away(R) {
      for (let n = 0; ; yield) {
        const S = STAGE.on, b = S && S.left && S.left[0], w = b && b[3] && b[3].see, e = bodyCam(1).eye; // prettier-ignore
        let q = null;
        try { q = spot(R.at) || spot(w); } catch {} // prettier-ignore
        if (!q) { let d = 12; for (const p of PEOPLE) if (!p.hidden && p.head) { const h = p.head(), l = len2(h[0] - e[0], h[2] - e[2]); if (l < d) ((d = l), (q = h)); } } // prettier-ignore
        if (q) turn(Math.atan2(e[2] - q[2], e[0] - q[0]), -0.2);
        if (TALK.on) (yield* P.wait(2), yield* anyTalk(n++));
      }
    },
    *off() {
      const x0 = BODY.x, z0 = BODY.z, place = PLACE.id; let to = Math.random() * 6.28, was = [x0, z0], still = 0; // prettier-ignore
      for (let n = 0; ; yield) {
        if (TALK.on) { keys([]); yield* P.wait(1); yield* anyTalk(n++); continue; } // prettier-ignore
        turn(to, 0);
        keys(["KeyW"]);
        still = len2(BODY.x - was[0], BODY.z - was[1]) < 0.012 ? still + DT : 0;
        was = [BODY.x, BODY.z];
        // (at a wall: along it or back, rather away from where it began; a door in the way is opened)
        if (still > 0.4) { still = 0; if (USE && USE.door && Math.random() < 0.8) { yield* P.press("KeyE"); yield* P.wait(0.8); } const far = Math.atan2(BODY.z - z0, BODY.x - x0); to = place === PLACE.id && Math.random() < 0.4 ? far + (Math.random() - 0.5) * 2 : to + (Math.random() < 0.5 ? 1 : -1) * (0.8 + Math.random() * 1.6); } // prettier-ignore
      }
    },
    // (not V, which looks from behind you, and not the keys of the menus)
    *wild() {
      const all = "KeyE KeyE KeyE KeyF Space KeyC KeyQ KeyR KeyH KeyG KeyN KeyX KeyZ Mouse0 Mouse2 Digit1 Digit2 Digit3".split(" ");
      for (;;) {
        const go = ["KeyW", ["KeyA", "KeyD", "KeyS", "ShiftLeft", "KeyW"][Math.floor(Math.random() * 5)]], w = (Math.random() - 0.5) * 6, till = L.t + 0.3 + Math.random() * 0.9, p = (Math.random() - 0.5) * 2; // prettier-ignore
        const one = all[Math.floor(Math.random() * all.length)], long = Math.random() < 0.3; // prettier-ignore
        for (let i = 0; L.t < till; i++) {
          keys(long || i < 3 ? [...new Set([...go, one])] : go);
          lookBy(clamp(w * DT, -0.2, 0.2), p * DT);
          yield;
        }
      }
    },
  };

  // ---------- one step, and what is watched ----------
  const build = () => { const N = WORLD.next; if (!N || N.ready || N.from !== PLACE) return; worldTurn(N.kept); try { for (let i = 0; !N.ready && i < 1e5; i++) if (N.work.next().done) N.ready = true; } finally { worldTurn(N.kept); } }; // prettier-ignore
  const OUT = () => {
    const S = STAGE, B = BODY, c = L.cam; // prettier-ignore
    if (S.cam) return "a camera of the stage";
    if (S.bars > 0.02) return "black bars";
    if (!c || L.drawn !== L.t) return "";
    if (c.out && !(CHASE.k > 0)) return "space seen from outside your ship";
    if (WHO.on) return "";
    if (HELM.on) return len3(c.eye[0] - HELM_EYE[0], c.eye[1] - HELM_EYE[1], c.eye[2] - HELM_EYE[2]) > 2 && HELM.k > 0.95 && !(CHASE.k > 0) ? "a camera that is not at the helm" : "";
    if (B.pose) return "";
    const d = len2(c.eye[0] - B.x, c.eye[2] - B.z), y = c.eye[1] - B.y; // prettier-ignore
    if (d > 1.1 || y < -0.3 || y > 2.6) return `a camera ${len2(d, y - 1.6).toFixed(1)} m from your head`;
    return Math.abs(turnTo(c.yaw, B.yaw)) > 0.35 ? "your head held another way than you turn it" : "";
  };
  const note = (R, k, v) => { const l = R.wrong.find(w => w[0] === k); l ? (l[1] += DT) : R.wrong.push([k, DT, L.t, v || ""]); }; // prettier-ignore
  const step = (R, row) => {
    laters();
    build();
    if (!PLAYING) {
      // (a menu a player opened is shut again; the talk of a dead man's menu too)
      if (HUD.menu) R.menus = (R.menus || 0) + 1;
      if (HUD.end) return void (R.card = true);
      playGo();
    }
    time += DT;
    frameDt = DT;
    for (const k of L.keys) if (KEYS[k] === undefined) KEYS[k] = true;
    // is the mouse alive? now and then a small push there and back, by itself
    const k = Math.round(L.t / DT) % 45, seat = HELM.on, free = !HUD.menu && !WHO.on && !TALK.on && !TRADE.on; // prettier-ignore
    if (free && k === 0 && seat && HELM.k > 0.95 && !HELM.dead) {
      const m = HELM.mx;
      lookBy(0.05, 0);
      const ok = HELM.mx !== m;
      lookBy(-0.05, 0);
      R.mouse = ok ? 0 : (R.mouse || 0) + 45 * DT;
      if (R.mouse) (note(R, "the stick is dead at the helm", PLACE.id), (R.dead = Math.max(R.dead || 0, R.mouse)));
    }
    if (free && k === 0 && !seat && !(STAGE.fade < 0.1)) {
      lookBy(0.05, 0);
      drawLook();
      const y1 = L.cam ? L.cam.yaw : bodyCam(1).yaw;
      lookBy(-0.1, 0);
      drawLook();
      const y2 = L.cam ? L.cam.yaw : bodyCam(1).yaw;
      lookBy(0.05, 0);
      R.mouse = turnTo(y2, y1) > 0.03 ? 0 : (R.mouse || 0) + 45 * DT;
      if (R.mouse) note(R, "the mouse does not turn the picture", `${PLACE.id}${STAGE.on ? ", " + (STAGE.on.id || "a scene") : ""}`), (R.dead = Math.max(R.dead || 0, R.mouse));
    }
    const x = BODY.x, z = BODY.z; // prettier-ignore
    tick(DT);
    const cam = bodyCam(1);
    useLook(cam);
    handsPlace(cam);
    selfPlace(cam);
    L.t += DT;
    if (Math.round(L.t / DT) % 5 === 0) drawLook();
    const out = OUT();
    if (out) note(R, out, `${PLACE.id}${STAGE.on ? ", " + (STAGE.on.id || "a scene") : ""}`);
    // legs: you ask for a step and there is nothing to walk with. (a wall you push against, a seat you took and a talk you are in are no fault)
    const ask = L.keys.has("KeyW") || L.keys.has("KeyA") || L.keys.has("KeyD") || L.keys.has("KeyS"), g = STAGE.grip; // prettier-ignore
    const own = seat || TALK.on || TRADE.on || WHO.on || HUD.menu || FIGHT.down || (row.seat && fn(row.seat)());
    const held = !own && (BODY.pose ? "a pose" : g && g.slow < 0.2 ? "held: " + (g.why || "?") : ask && !INPUT.f && !INPUT.s && !INPUT.to ? "your keys are taken" : INPUT.to && ask && len2(BODY.x - x, BODY.z - z) > 0.002 && STAGE.way === INPUT.to ? "your feet go by themselves" : ""); // prettier-ignore
    if (held) {
      R.held ||= [L.t, held];
      const n = L.t - R.held[0];
      if (n > R.legs[0]) R.legs = [n, R.held[1], R.held[0], PLACE.id];
    } else if (R.held && (own || ask || !BODY.pose)) ((R.held = null)); // prettier-ignore
    if (TALK.on) R.talk = (R.talk || 0) + DT;
    if (STAGE.fade < 0.1) ((R.dark = (R.dark || 0) + DT), (R.darkest = Math.max(R.darkest || 0, R.dark)));
    else R.dark = 0;
    if (!isFinite(BODY.x + BODY.y + BODY.z)) (note(R, "you are nowhere (not a number)", JSON.stringify([STAGE.grip && STAGE.grip.why, BODY.x, BODY.y, BODY.z, BODY.yaw])), (R.card = true));
  };
  const drawLook = () => { L.drawn = L.t; try { drawNow(); } catch (e) { L.faults.push("draw: " + e.message); } }; // prettier-ignore

  // for `open`: the world goes on by so many seconds, nobody plays
  L.run = secs => { const R = { wrong: [], legs: [0] }; for (const t = L.t + secs; L.t < t; ) step(R, {}); L.t = 0; }; // prettier-ignore

  // ---------- one event, one player ----------
  const clean = { facts: null };
  L.begin = async (row, facts) => {
    clean.facts ||= JSON.stringify(LEDGER.facts);
    L.on = false;
    keys([]);
    L.keys.clear();
    for (const k in KEYS) KEYS[k] = false;
    L.later.length = 0;
    if (TALK.on) ((TALK.done = null), talkShut());
    if (STAGE.on) STAGE.on.done = null;
    stageClear();
    for (const l of [WORLD.later]) l.length = 0;
    if (WORLD.next) worldDrop();
    if (typeof TAIL === "object") TAIL.run = null;
    if (HELM.on) Object.assign(HELM, { on: false, k: 0, away: null, raid: null });
    Object.assign(BODY, { pose: null, gaze: null });
    CHASE.out = false;
    FIGHT.down = 0;
    HUD.end = false;
    localStorage.clear();
    LEDGER.facts = JSON.parse(clean.facts);
    for (const k in facts || {}) factSet(k, facts[k]);
    document.getElementById("start").hidden = true;
    L.on = true;
    L.t = 0;
    L.cam = null;
    L.faults.length = 0;
    await fn(row.open)();
    if (!PLAYING) playGo();
    PLAYWITH.lockAt = PLAYWITH.locked = -1e9;
  };
  const RUN = {};
  L.start = async (row, who) => {
    await L.begin(row, row.as);
    Object.assign(RUN, { R: { who, wrong: [], legs: [0, "", 0, ""], over: 0, said: [] }, row, it: PLAYERS[who](row), done: false });
  };
  // so many seconds of it at once; tells when it is over
  L.go = (secs, most) => {
    const { R, row } = RUN, end = L.t + secs, ends = fn(row.ends); // prettier-ignore
    while (L.t < end) {
      if (!RUN.done) {
        try { if (RUN.it.next().done) ((RUN.done = true), keys([])); } catch (e) { (L.faults.push("the player: " + e.message + " " + ((e.stack || "").split("\n")[1] || "").trim()), (RUN.done = true)); } // prettier-ignore
      }
      step(R, row);
      const said = STAGE.sub || (HUD.bubbles[HUD.bubbles.length - 1] || {}).text;
      if (said && said !== R.last) ((R.last = said), R.said.push(`${L.t.toFixed(0)} s ${said}`));
      if (!R.over) { let ok = false; try { ok = !!ends(); } catch (e) { L.faults.push("ends: " + e.message); R.over = -1; } if (ok) R.over = L.t; } // prettier-ignore
      if (R.card || L.t >= most || L.faults.length > 6 || (R.over && L.t > Math.abs(R.over) + 1.5)) return L.end(most);
    }
    return null;
  };
  L.end = most => {
    const { R, row } = RUN; // prettier-ignore
    keys([]);
    const bad = R.wrong.map(w => `${w[0]} (${/mouse|stick/.test(w[0]) ? "about " + (R.dead || 0).toFixed(0) + " s" : w[1] < 0.1 ? "a moment" : w[1].toFixed(1) + " s"}, first at ${w[2].toFixed(1)} s, ${w[3]})`);
    const legs = row.legs ?? 10;
    if (R.legs[0] > legs) bad.push(`${R.legs[0].toFixed(1)} s without your legs from ${R.legs[2].toFixed(1)} s on (${R.legs[1]}, ${R.legs[3]})`);
    if ((R.darkest || 0) > 6) bad.push(`${R.darkest.toFixed(1)} s black`);
    if (!(R.over > 0)) bad.push(`the story does not go on within ${Math.min(L.t, most).toFixed(0)} s (${PLACE.id}, you at ${BODY.x.toFixed(1)} ${BODY.z.toFixed(1)}${STAGE.on ? `, scene ${STAGE.on.id || "?"} at ${STAGE.t.toFixed(1)} s` : ""}${STAGE.act ? ", to do: " + val(STAGE.act.say) : ""}${TALK.on ? ", in a talk" : ""}${HUD.line ? ", task: " + (typeof HUD.line === "string" ? HUD.line : "") : ""})`);
    else if (row.check) { let c = ""; try { c = fn(row.check)(R.who); } catch (e) { c = "check: " + e.message; } if (c) bad.push(c); } // prettier-ignore
    bad.push(...new Set(L.faults));
    L.faults.length = 0;
    L.on = false;
    return { bad, over: R.over, t: L.t, legs: R.legs, talk: R.talk || 0, said: R.said };
  };
  L.picture = async () => { L.paint(true); drawNow(); const u = cv.toDataURL("image/jpeg", 0.9); L.paint(false); return u; }; // prettier-ignore
  L.paint(false);
}

// ---------- outside ----------
const src = f => (typeof f !== "function" ? JSON.stringify(f) : /^(async\s+)?(function|\(|[\w$]+\s*=>)/.test(f + "") ? `(${f})` : `(${(f + "").replace(/^(async\s+)?(\*?)\s*/, (_, a, g) => `${a || ""}function${g} `)})`);
const text = v => (typeof v === "function" ? src(v) : Array.isArray(v) ? `[${v.map(text)}]` : v && typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}:${text(x)}`)}}` : v === undefined ? "undefined" : JSON.stringify(v));
(async () => {
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith(".js")).map(f => f.slice(0, -3)) : []; // prettier-ignore
  const list = [];
  for (const a of args.length ? args : files) {
    const [name, id] = a.split(":");
    if (!files.includes(name)) return (console.log(`no tools/lived/${name}.js (there is: ${files.join(" ") || "nothing"})`), process.exit(1));
    const file = require(path.join(dir, name)), rows = file.filter(r => !id || r.id === id);
    if (!rows.length) return (console.log(`no event ${a}`), process.exit(1));
    list.push(...rows.map(r => ({ ...r, name, page: file.page })));
  }
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), t0 = Date.now(); // prettier-ignore
  let p = null, wrong = 0, n = 0, loud = []; // prettier-ignore
  const shut = () => Promise.race([b.close().catch(() => {}), new Promise(r => setTimeout(r, 6000))]);
  for (const s of ["SIGTERM", "SIGINT"]) process.on(s, async () => (await shut(), process.exit(1)));
  const page = async () => {
    if (p) await p.close().catch(() => {});
    p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
    p.setDefaultTimeout(120000);
    p.on("pageerror", e => loud.push("page error: " + (e.stack || e.message).slice(0, 260).replace(/\n\s*/g, " ")));
    p.on("console", m => { const s = m.text(); if (m.type() === "error" || (m.type() === "warning" && /^stage:/.test(s))) loud.push(s.slice(0, 260).replace(/\n\s*/g, " ")); }); // prettier-ignore
    await p.addInitScript(() => {
      window.requestAnimationFrame = () => 0;
      for (const n of ["blur", "visibilitychange", "pointerlockchange", "pagehide"]) for (const o of [window, document]) o.addEventListener(n, e => e.stopImmediatePropagation(), true);
    });
    await p.goto("file://" + path.resolve(__dirname, "../index.html"));
    await p.waitForTimeout(100);
    if (load) await p.addScriptTag({ path: load });
    await p.evaluate(inPage);
  };
  try {
    if (pics) fs.mkdirSync(pics, { recursive: true });
    for (const row of list) {
      const line = [];
      if (fresh || !p) await page();
      for (const who of as) {
        if (row.not && row.not[who]) { console.log(`--    ${row.name}:${row.id}  ${who.padEnd(5)}  not judged: ${row.not[who]}`); continue; } // prettier-ignore
        n++;
        loud = [];
        const end = Math.min(row.most || 90, most || 1e9), t1 = Date.now(); // prettier-ignore
        let r = null;
        const words = []; // what stands on the screen with each picture
        try {
          if (row.page) await p.evaluate(`(${src(row.page)})()`);
          await p.evaluate(`LIVED.start(${text({ ...row, page: undefined })}, ${JSON.stringify(who)})`);
          if (pics && from) r = await p.evaluate(([s, m]) => LIVED.go(s, m), [from, end]);
          for (let i = 0; !r && !(to && i * each >= to - from); i++) {
            r = await p.evaluate(([s, m]) => LIVED.go(s, m), [pics && who === "meant" ? each : 6, end]);
            if (pics && who === "meant") blind || fs.writeFileSync(path.join(pics, `${row.name}-${row.id}-${String(i).padStart(to ? 4 : 2, "0")}.jpg`), Buffer.from((await p.evaluate(() => LIVED.picture())).split(",")[1], "base64")), words.push(await p.evaluate(() => [STAGE.sub || "", ...["ask"].map(i => { const e = document.getElementById(i); return !e || e.hidden ? "" : e.innerText.replace(/\n/g, " / "); })].join("\n"))); // prettier-ignore
          }
          if (to) fs.writeFileSync(path.join(pics, `${row.name}-${row.id}.json`), JSON.stringify(words));
          if (!r) continue; // (only a piece of it was wanted)
        } catch (e) {
          r = { bad: ["it broke: " + e.message.slice(0, 300).replace(/\n\s*/g, " ")], legs: [0], over: 0, t: 0, said: [] };
          await page().catch(() => {});
        }
        const bad = [...new Set([...r.bad, ...loud])];
        if (bad.some(q => q.startsWith("you are nowhere"))) await page(); // (nothing after it could be trusted)
        if (bad.length) wrong++;
        console.log(`${bad.length ? "WRONG" : "ok   "} ${row.name}:${row.id}  ${who.padEnd(5)}  ${r.over > 0 ? "went on after " + r.over.toFixed(0) + " s" : "did not go on"}, legs away ${r.legs[0].toFixed(1)} s${told ? ` (played in ${((Date.now() - t1) / 1000).toFixed(0)} s)` : ""}`); // prettier-ignore
        for (const q of bad) console.log("        " + q);
        if (told) (r.legs[0] > 0.5 && console.log(`        legs: ${r.legs[1]} from ${r.legs[2].toFixed(1)} s, ${r.legs[3]}`), r.said.slice(0, 30).forEach(s => console.log("        " + s)));
        line.push(bad.length);
      }
    }
  } catch (e) {
    console.log("lived: " + e.message.slice(0, 600));
    wrong++;
  }
  await shut();
  console.log(`${n} plays in ${((Date.now() - t0) / 1000).toFixed(0)} s: ${wrong ? wrong + " wrong" : "all well"}`);
  process.exit(wrong ? 1 : 0);
})();

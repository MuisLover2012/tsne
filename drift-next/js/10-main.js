// ===== main: what you play with (keys, mouse, pad, thumbs) and the loop =====
const $ = id => document.getElementById(id),
  STEP = 1 / 120;
let last = 0,
  rest = 0,
  time = 0,
  PLAYING = false,
  frameDt = 0;
const FRAMES = [];
const PLAYWITH = { now: matchMedia("(pointer: coarse)").matches ? "touch" : "keys", low: false, stick: null, view: null, pad: {}, drag: false, lockAt: 0 };
const TOLD = new Set();
// call another file's function if it is there; a fault in it is told once and never stops the game
function callSafe(name, f, a, b) {
  if (typeof f !== "function") return;
  try {
    return f(a, b);
  } catch (e) {
    if (!TOLD.has(name)) (TOLD.add(name), console.error("fault in " + name + ": " + e.message + "\n" + e.stack));
  }
}
// the world goes on by dt: your body in steps of 1/120 s, everything else once
function tick(dt) {
  inputRead();
  const slow = typeof fightPace === "function"; // the slow moment (20-moves): the world's share of the time, and yours
  for (rest += slow ? dt * fightPace(dt) : dt; rest >= STEP; rest -= STEP) bodyStep(STEP);
  bodyGazeTick(dt);
  useTick(dt);
  if (slow) dt *= PACES.world * impactPace(dt); // (and a blink of nearly nothing when a blow lands: 46)
  for (const m of PLACE.movers) if (m.tick) callSafe(m.name, m.tick, dt);
  if (PLACE.tick) callSafe("place", PLACE.tick, dt);
  if (typeof sceneTick === "function") callSafe("sceneTick", sceneTick, dt);
  if (typeof fightTick === "function") callSafe("fightTick", fightTick, dt);
  callSafe("questTick", questTick, dt);
  callSafe("worldTick", worldTick, dt);
  callSafe("whoTick", whoTick, dt);
  hudTick(dt);
  saveTick(dt);
}
// draw where things are now
function drawNow() {
  if (WHO.on) return whoDraw(); // (you stand before the mirror)
  const cam = bodyCam(!BODY.fresh ? rest / STEP : 1);
  if (BODY.pose && BODY.pose.hold) {
    // a sleeper's breath, and the first blinks
    cam.eye[1] += Math.sin(time * 1.5) * 0.004;
    if (PLAYING) cam.fade = clamp(0.35 + QUEST.t * 0.45 - 0.3 * Math.max(0, 1 - Math.abs(QUEST.t - 1.3) * 6), 0.3, 1);
  }
  uiCam(cam, frameDt);
  useLook(cam);
  if (BODY.pose && (BODY.pose.hold || (BODY.pose.up && QUEST.seated)) && PLAYING) (hudShow(el("ask"), PLAYWITH.now !== "touch"), hudText(el("ask"), `<span><b>${hudKey()}</b>Get up</span>`), hudShow(el("tuse"), PLAYWITH.now === "touch"), hudText(el("tuse"), "Get up")); // prettier-ignore
  handsPlace(cam);
  callSafe("wrist", wristPlace, cam);
  selfPlace(cam);
  if (HUD.menu && !UI.playing) (uiHook("first", cam), useLook(cam)); // (you lie in your bunk; the look may show another place)
  drawFrame(cam, time);
}
function frame(now) {
  const gap = now - last,
    dt = clamp(gap / 1000, 0, 0.1),
    t0 = performance.now();
  last = now;
  time += dt;
  frameDt = dt;
  padRead(dt);
  if (PLAYING) tick(dt);
  else peopleReady(HUD.menu === "start" && gap < 40 ? 8 : 3); // (nothing else to do behind a menu: 12)
  drawNow();
  uiTurning(now);
  const f = FRAMES.length < 120 ? [0, 0] : FRAMES.shift();
  f[0] = gap;
  f[1] = performance.now() - t0;
  FRAMES.push(f);
  if (!$("fps").hidden && FRAMES.length % 20 === 0) {
    const g = FRAMES.map(f => f[0]).sort((a, b) => a - b);
    $("fps").textContent =
      `${(1000 / g[g.length >> 1]).toFixed(0)} fps\nslowest ${g[g.length - 1].toFixed(1)} ms\nour work ${Math.max(...FRAMES.map(f => f[1])).toFixed(1)} ms`;
  }
  requestAnimationFrame(frame);
}
// ---- what you ask of your body ----
function inputRead() {
  const k = KEYS,
    s = PLAYWITH.stick,
    p = PLAYWITH.pad;
  INPUT.f = clamp((k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (s ? s.f : 0) + (p.f || 0), -1, 1);
  INPUT.s = clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (s ? s.s : 0) + (p.s || 0), -1, 1);
  INPUT.run = !!(k.ShiftLeft || k.ShiftRight || (s && s.run) || p.run);
  INPUT.low = !!k.KeyC || PLAYWITH.low;
  if (BODY.pose && BODY.pose.hold && (INPUT.f > 0.5 || k.Space)) questRise();
  else if (BODY.pose && BODY.pose.up && (INPUT.f || INPUT.s || k.Space)) BODY.pose.up();
}
// turn your head by so many radians
function lookBy(x, y) {
  if (Math.abs(x) + Math.abs(y) > 0.004) BODY.gaze = null;
  BODY.yaw += x;
  BODY.pitch = clamp(BODY.pitch + (SET.flip ? y : -y), -1.45, 1.45);
}
// the use button, whatever it is on what you play with
function pressUse(second) {
  if (HUD.menu) return;
  if (TALK.on) return talkPick(HUD.sel); // (first: at the card table you sit, which is a pose, and still choose)
  if (BODY.pose) return BODY.pose.up ? BODY.pose.up() : questRise();
  usePress(second);
}
// ---- starting, pausing, going on ----
// go into the place `id`, with your hands and the story's things in it
function placeStart(id) {
  const make = PLACES[id];
  let hands;
  hudShow(el("tell"), false); // (what was said in the last place)
  PLACES[id] = () => {
    const p = make();
    p.uses ||= [];
    p.movers ||= [];
    p.story ||= p.spots || {}; // the places the story uses: bunk, locker, doorCell, lift...
    callSafe("whoWear", whoWear); // (your skin and your colours: 36-who)
    hands = handsBuild(p.rooms[0]);
    p.movers.push(...hands, ...(callSafe("wrist", wristBuild, p.rooms[0]) || []));
    selfBuild(p.rooms[0]);
    return p;
  };
  try {
    ACT = USE = HANDS.hold = null;
    INPUT.to = null;
    if (HELM.on) (Object.assign(HELM, { on: false, k: 0, away: null, raid: null }), helmThumbs()); // (you left her at the helm: by the menu)
    placeOpen(id);
  } finally {
    PLACES[id] = make;
  }
  bodyPlace(...PLACE.spawn);
  if (PLACE.ready) callSafe("ready", PLACE.ready);
  callSafe("questUses", questUses);
}
function playGo() {
  PLAYWITH.locked = performance.now();
  menuShut();
  // what the first moment of a place would have to make, before it instead of in it
  if (PLACE !== SCENES.place) sceneOpen();
  if (GEAR.place !== PLACE && !GEAR.hand) gearOpen();
  if (PLACE !== FIGHT.place) (fightOpen(), fightHud());
  PLAYING = UI.playing = true;
  $("hud").classList.add("live");
  callSafe("soundStart", soundStart);
  settingsApply();
  PLAYWITH.lockAt = performance.now();
  if (PLAYWITH.now !== "keys" || !cv.requestPointerLock) return;
  const p = cv.requestPointerLock();
  if (p && p.catch) p.catch(() => {}); // (no lock, as in some frames of a page: then you look by dragging)
}
// from the top: a clean place, in your bunk
// step into one part by itself, with no story running (and so nothing saved over it)
function playPart(id) {
  if (TALK.on) ((TALK.done = null), talkShut());
  HUD.end = QUEST.on = false;
  for (const b of HUD.bubbles) b.t = 0;
  placeStart(id);
  playGo();
}
// from a part back to the story, where you left it
function playStory() {
  placeStart("berth-row");
  saveHas() && saveLoad() ? playGo() : playFresh();
}
function playFresh() {
  if (TALK.on) ((TALK.done = null), talkShut());
  if (!QUEST.on && PLACE.fight) return (placeStart(PLACE.id), playGo()); // (the arena, opened by itself: no story in it)
  HUD.end = false;
  for (const b of HUD.bubbles) b.t = 0;
  saveWrite(SAVE_KEY, null);
  if (QUEST.on || PLACE.id !== "berth-row") placeStart("berth-row");
  questStart();
  playGo();
}
// stop playing and show a menu
function playStop(menu = "pause") {
  if (menu === "pause" || UI.tabs.includes(menu)) saveNow();
  PLAYING = false;
  INPUT.f = INPUT.s = 0;
  PLAYWITH.stick = PLAYWITH.view = null;
  for (const k in KEYS) KEYS[k] = false;
  menuOpen(menu);
  $("hud").classList.remove("live");
  hudAsk(null);
  if (document.pointerLockElement) document.exitPointerLock();
}
// ---- keys and mouse ----
addEventListener("keydown", e => {
  if (e.code === "F3") return (e.preventDefault(), ($("fps").hidden = !$("fps").hidden));
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(e.code)) e.preventDefault();
  PLAYWITH.now = "keys";
  if (HUD.menu) {
    const c = e.code;
    if (c === "ArrowDown" || c === "KeyS") menuTurn(1);
    else if (c === "ArrowUp" || c === "KeyW") menuTurn(-1);
    else if (c === "ArrowRight" || c === "KeyD") menuSide(1);
    else if (c === "ArrowLeft" || c === "KeyA") menuSide(-1);
    else if (e.repeat) return;
    else if (c === "Tab") uiTabsNow().length ? uiTabGo(e.shiftKey ? -1 : 1) : 0;
    else if (c === "KeyF") uiAct(1);
    else if (c === "Enter" || c === "KeyE" || c === "Space") (e.preventDefault(), menuPick());
    else if (c === "Escape") menuBack();
    return;
  }
  if (e.repeat) return;
  KEYS[e.code] = true;
  if (typeof fightKey === "function" && fightKey(e.code)) return;
  if (e.code === "KeyE") pressUse();
  if (e.code === "KeyF") pressUse(true);
  if (e.code === "Escape" || e.code === "KeyP") playStop();
  if (!HELM.on && (e.code === "Tab" || e.code === "KeyI")) uiOpen("items");
  if (!HELM.on && e.code === "KeyJ") uiOpen("tasks");
  if (TALK.on) {
    if (/^Digit[1-9]$/.test(e.code) && TALK.ready) talkPick(+e.code[5] - 1);
    if (e.code === "ArrowDown") talkTurn(1);
    if (e.code === "ArrowUp") talkTurn(-1);
    if (e.code === "Enter" || e.code === "Space") talkPick(HUD.sel);
  }
});
// left or right in a menu: turn the row's setting, or go to the next tab
function menuSide(d) {
  const r = HUD.rows[HUD.sel];
  if (r && r[2]) menuPick(HUD.sel, d);
  else uiTabGo(d);
}
// Escape in a menu: one back
function menuBack() {
  if (HUD.menu === "set") menuOpen(HUD.back || "pause");
  else if (HUD.menu === "sure") menuOpen("pause");
  else if (HUD.menu === "pause") playGo();
  else if (MENUS[HUD.menu] && MENUS[HUD.menu].back) MENUS[HUD.menu].back(); // (a screen that says itself where back is: the skills, 24)
}
addEventListener("keyup", e => (KEYS[e.code] = false));
addEventListener("blur", () => Object.keys(KEYS).forEach(k => (KEYS[k] = false)));
addEventListener("pagehide", () => PLAYING && saveNow());
document.addEventListener("visibilitychange", () => document.hidden && PLAYING && playStop());
addEventListener("mousemove", e => {
  if (!PLAYING || !(document.pointerLockElement || PLAYWITH.drag)) return;
  if (performance.now() - PLAYWITH.locked < 200) return; // (taking hold of the mouse can itself count as a big move)
  if (Math.abs(e.movementX) > 400 || Math.abs(e.movementY) > 400) return; // (some browsers throw a wild jump in now and then)
  const k = 0.0021 * SET.look * (GUN.ads ? 1 - 0.4 * GUN.aim : 1);
  lookBy(e.movementX * k, e.movementY * k);
});
cv.addEventListener("mousedown", e => {
  if (!PLAYING || performance.now() - (PLAYWITH.touched || -9e9) < 900) return; // (browsers make a mouse press out of a tap: that is not one)
  PLAYWITH.now = "keys";
  if (TALK.on) return talkPick(HUD.sel);
  const shot = typeof fightMouse === "function" && fightMouse(e.button, true);
  if (document.pointerLockElement) return shot || pressUse(e.button === 2);
  PLAYWITH.drag = true;
  const p = cv.requestPointerLock && cv.requestPointerLock();
  if (p && p.catch) p.catch(() => {});
});
addEventListener("mouseup", e => ((PLAYWITH.drag = false), typeof fightMouse === "function" && fightMouse(e.button, false)));
addEventListener("contextmenu", e => e.preventDefault());
addEventListener("wheel", e => TALK.on && talkTurn(Math.sign(e.deltaY)), { passive: true });
document.addEventListener("pointerlockchange", () => {
  PLAYWITH.locked = performance.now();
  if (!document.pointerLockElement && PLAYING && PLAYWITH.now === "keys" && !TRADE.on && performance.now() - PLAYWITH.lockAt > 500) playStop(); // (at a counter you need the mouse: 40-trade)
});
// the menu's rows and the talk's choices, for mouse and finger
$("mrows").addEventListener("pointermove", e => {
  const b = e.target.closest("button");
  if (b && e.pointerType !== "touch" && +b.dataset.i !== HUD.sel) ((HUD.sel = +b.dataset.i), menuMark());
});
$("mrows").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  // (a finger on a thing with more than one use chooses it; its uses are the buttons beside it)
  const r = UI.page && UI.page.now[+b.dataset.i];
  if (r && !r.turn && (r.acts || !r.go)) ((HUD.sel = +b.dataset.i), menuMark());
  else menuPick(+b.dataset.i);
});
$("mtabs").addEventListener("click", e => (e = e.target.closest("button")) && (sfx("switch", null, 0.18), menuOpen(e.dataset.tab)));
$("macts").addEventListener("click", e => (e = e.target.closest("button")) && uiAct(+e.dataset.a));
$("mback").onclick = () => menuBack();
$("opts").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b) talkPick(+b.dataset.i);
});
// ---- thumbs: the left half of the screen walks (push far to run), the right half looks ----
addEventListener("pointerdown", e => {
  if (e.pointerType !== "touch") return;
  PLAYWITH.touched = performance.now();
  PLAYWITH.now = "touch";
  $("thumbs").hidden = false;
  if (!PLAYING || e.target.closest("button")) return;
  if (TALK.on && !TALK.ready) return talkPick(0);
  if (e.clientX < innerWidth * 0.45 && !PLAYWITH.stick) {
    PLAYWITH.stick = { id: e.pointerId, x: e.clientX, y: e.clientY, f: 0, s: 0, run: false };
    $("stick").style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    $("stick").hidden = false;
    $("knob").style.transform = "";
  } else if (!PLAYWITH.view) PLAYWITH.view = { id: e.pointerId, x: e.clientX, y: e.clientY };
});
addEventListener("pointermove", e => {
  const s = PLAYWITH.stick,
    v = PLAYWITH.view;
  if (s && e.pointerId === s.id) {
    const dx = e.clientX - s.x,
      dy = e.clientY - s.y,
      l = len2(dx, dy),
      far = clamp((l - 8) / 44, 0, 1) / (l || 1);
    Object.assign(s, { s: dx * far, f: -dy * far, run: l > 74 && -dy > Math.abs(dx) });
    const k = Math.min(1, 52 / (l || 1));
    $("knob").style.transform = `translate(${dx * k}px, ${dy * k}px)`;
  }
  if (v && e.pointerId === v.id) {
    const k = 0.0048 * SET.look;
    lookBy((e.clientX - v.x) * k, (e.clientY - v.y) * k);
    Object.assign(v, { x: e.clientX, y: e.clientY });
  }
});
for (const t of ["pointerup", "pointercancel"])
  addEventListener(t, e => {
    if (e.pointerType === "touch") PLAYWITH.touched = performance.now();
    if (PLAYWITH.stick && PLAYWITH.stick.id === e.pointerId) ((PLAYWITH.stick = null), ($("stick").hidden = true));
    if (PLAYWITH.view && PLAYWITH.view.id === e.pointerId) PLAYWITH.view = null;
  });
$("tuse").onclick = () => pressUse();
$("tuse2").onclick = () => pressUse(true);
$("tlow").onclick = () => $("tlow").classList.toggle("on", (PLAYWITH.low = !PLAYWITH.low));
$("tpause").onclick = () => playStop();
addEventListener("gamepadconnected", () => (PLAYWITH.padSeen = true));
// ---- a pad: sticks, A use, X the second thing, B crouch, L3 or a shoulder to run, Start to pause ----
function padRead(dt) {
  const P = PLAYWITH.pad;
  let g = null;
  if (PLAYWITH.padSeen && navigator.getGamepads) for (const q of navigator.getGamepads()) if (q && q.connected && q.mapping === "standard") g ||= q;
  if (!g) return void ((P.f = P.s = 0), (P.run = false));
  const dead = (x, y) => {
      const l = len2(x, y),
        k = l < 0.16 ? 0 : Math.min(1, (l - 0.16) / 0.8) / l;
      return [x * k, y * k];
    },
    [lx, ly] = dead(g.axes[0], g.axes[1]),
    [rx, ry] = dead(g.axes[2], g.axes[3]),
    was = P.down || [],
    down = g.buttons.map(b => b.pressed),
    hit = i => down[i] && !was[i];
  P.down = down;
  if (down.some(Boolean) || lx || ly || rx || ry) PLAYWITH.now = "pad";
  Object.assign(P, { f: -ly, s: lx, run: down[10] || down[4] || down[6] });
  if (WHO.on) return whoPad(hit, rx, dt);
  if (TRADE.on && !HUD.menu) return tradePad(hit);
  if (HUD.menu) {
    if (hit(12) || hit(13)) menuTurn(hit(13) ? 1 : -1);
    if (hit(14) || hit(15)) menuSide(hit(15) ? 1 : -1);
    if (hit(4) || hit(5)) uiTabGo(hit(5) ? 1 : -1);
    if (hit(2)) BAG.on ? bagKey("F") : uiAct(1);
    if (hit(3) && BAG.on) bagLift();
    if (hit(11) && BAG.on) BAG.held ? bagTurnHeld() : bagKey("R");
    if (hit(0)) menuPick();
    if (hit(1) || hit(9)) menuBack();
    return;
  }
  if (!PLAYING) return;
  const curve = v => v * (0.35 + 0.65 * Math.abs(v)); // small moves of the stick are fine ones
  lookBy(curve(rx) * 2.9 * dt * SET.look, curve(ry) * 2.1 * dt * SET.look);
  if (TALK.on && (hit(12) || hit(13))) talkTurn(hit(13) ? 1 : -1);
  if (typeof fightPad === "function" && fightPad(down, hit)) return;
  if (hit(0)) pressUse();
  if (hit(2)) pressUse(true);
  if (hit(1)) PLAYWITH.low = !PLAYWITH.low;
  if (hit(9)) playStop();
  if (hit(8) && !HELM.on) uiOpen("items");
}
// ---- for the tests: play without a clock or a screen ----
const PLAYTEST = {
  // hold these keys (codes, "KeyW ShiftLeft"), let go of all others
  hold: (keys = "") => (Object.keys(KEYS).forEach(k => (KEYS[k] = false)), keys.split(" ").filter(Boolean).forEach(k => (KEYS[k] = true))), // prettier-ignore
  // the world goes on by so many seconds, at `fps`, without drawing (hands and prompts are kept up)
  step: (secs, fps = 60) => {
    for (let t = 0; t < secs - 1e-6; t += 1 / fps) {
      if (!PLAYING) return;
      time += 1 / fps;
      tick(1 / fps);
      const cam = bodyCam(!BODY.fresh ? rest / STEP : 1);
      useLook(cam);
      handsPlace(cam);
      selfPlace(cam);
    }
  },
  // stand somewhere, looking on as you did
  at: (x, z) => {
    const { yaw, pitch } = BODY;
    bodyPlace(x, z, yaw);
    BODY.pitch = pitch;
  },
  // look at a point in the world
  look: (x, y, z) => {
    const e = bodyCam(1).eye;
    BODY.yaw = Math.atan2(z - e[2], x - e[0]);
    BODY.pitch = Math.atan2(y - e[1], len2(x - e[0], z - e[2]));
    useLook(bodyCam(1));
  },
  // walk to a spot on your own feet, `keys` held as well; true when you got there
  walk: (x, z, keys = "", most = 40) => {
    for (let t = 0; t < most; t += 0.1) {
      const dx = x - BODY.x,
        dz = z - BODY.z;
      if (len2(dx, dz) < 0.12) return (PLAYTEST.hold(), PLAYTEST.step(0.3), true);
      BODY.yaw = Math.atan2(dz, dx);
      BODY.pitch = 0;
      PLAYTEST.hold("KeyW " + keys);
      PLAYTEST.step(Math.min(0.1, 0.05 + len2(dx, dz) / 12));
    }
    PLAYTEST.hold();
    return [BODY.x, BODY.z];
  },
  use: second => (pressUse(second), !!ACT),
  touchGap: () => ({ l: handGap(-1), r: handGap(1) }),
  draw: () => (drawNow(), cv.toDataURL("image/png")),
};
// ---- from the last file to the menu, in steps, each run by a script tag of its own (js/99-boot.js, at the end of index.html), so the browser can
// show the line of the next step before that step is worked at ----
const BOOT = {
  n: 0,
  steps: [
    ["Making the light", () => (settingsLoad(), SET.pic && (DRAW.h = SET.pic), drawInit())],
    ["Building the place", () => {
      const only = (location.hash.match(/^#place-([\w-]+)/) || [])[1]; // a place in the making: index.html#place-well
      BOOT.only = !!PLACES[only];
      if (BOOT.only || !saveHas() || !(BOOT.saved = saveLoad())) placeStart(BOOT.only ? only : "berth-row");
      settingsApply();
    }],
    ["Waking its people", () => {
      if (!BOOT.only && !BOOT.saved && (saveHas() || spot("bunk").at)) questLie();
      if (PLACE !== SCENES.place) sceneOpen(); // (now, and not after the click)
      menuOpen("start");
      requestAnimationFrame(frame);
    }],
  ],
}; // prettier-ignore
function bootStep() {
  if (!gl) return void (el("mfoot").textContent = "This browser gives no 3D picture (WebGL 2). Try another one, or turn it on in its settings.");
  const row = BOOT.steps[BOOT.n++],
    next = BOOT.steps[BOOT.n];
  if (row) row[1]();
  if (next) el("mfoot").textContent = `${next[0]}...`;
}
if (gl) el("mfoot").textContent = `${BOOT.steps[0][0]}...`;

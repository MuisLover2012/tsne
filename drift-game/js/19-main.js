// ===== input and the main loop =====
// keyboard: WASD move · mouse look · click fire · right-click aim · R reload · Shift sprint · C crouch (slide while
// sprinting) · double-tap A/D/S or Alt dodge · Space jump (vault by low cover) · Z/X lean · O back to the editor (in a play-test) · G throw a noise-maker (N a smoke bomb) · Q or middle-click
// strike (hold behind someone unaware: takedown) · E use and talk · T next weapon variant · H holster · V third person · P or Esc pause · I suit menu (K skills, M map, L log) · F stim · B bandage (Patch up) · Y tag
// · [ ] brightness
const TAPS = {};
addEventListener("keydown", e => {
  if (STARTPICK) return void ((e.code === "Digit1" || e.code === "Digit2") && startPicked(e.code === "Digit1")); // the start screen: 1 main game, 2 demo room
  if (LOOKS.on) return void (looksKey(e.code) && e.preventDefault()); // the character builder or the locker (18ua)
  if (cutKey(e.code) || talkKey(e.code)) return void e.preventDefault();
  if (e.code === "KeyO" && PLAYTEST) return void backToEditor(); // out of a play-test, back to the editor
  if (e.code === "F5" || e.code === "F9") {
    e.preventDefault();
    if (!e.repeat) e.code === "F5" ? saveGame() : loadGame();
    return;
  }
  if (MENUO) return void (suitKey(e) && e.preventDefault()); // the suit menu takes the keys while open (18b-menu)
  keys[e.code] = true;
  if (PAUSEO) {
    if (e.code === "Escape" || e.code === "KeyP") pauseBack();
    else if (e.code === "Enter") togglePause(false);
    keys[e.code] = false;
    return;
  }
  if (e.code === "KeyP" || e.code === "Escape") {
    e.preventDefault();
    keys[e.code] = false;
    togglePause(true);
    return;
  }
  if (!e.repeat && SUIT_KEYS[e.code] != null) {
    keys[e.code] = false;
    return openSuit(SUIT_KEYS[e.code]);
  }
  if (e.code === "KeyE" && promptCB) promptCB();
  if (MODE !== "walk") {
    // out on a spacewalk (17-eva): the keys are read each frame there
    if (["Space", "Tab"].includes(e.code)) e.preventDefault();
    return;
  }
  if (e.code === "Space" && P && !e.repeat) {
    const vs = vaultSpot();
    if (vs) startVault(vs);
    else tryJump();
  }
  if (e.code === "KeyH") toggleGun();
  if (e.code === "KeyG" && !e.repeat) throwDecoy();
  if (e.code === "KeyN" && !e.repeat) throwSmoke(); // a smoke bomb (15f)
  if (e.code === "KeyF" && !e.repeat) useStim();
  if (e.code === "KeyB" && !e.repeat) emit("bandage", {});
  if (!e.repeat && !TALK.p && (e.code === "Digit1" || e.code === "Digit2")) swapWeapon(e.code === "Digit1" ? 0 : 1);
  if (e.code === "Tab") {
    e.preventDefault();
    if (!e.repeat) swapWeapon();
  }
  if (e.code === "KeyQ" && !e.repeat) melee();
  if (e.code === "KeyV" && !e.repeat) toggleView();
  if (e.code === "KeyY" && !e.repeat) emit("tagkey", {});
  if (e.code === "KeyT" && !e.repeat && P) cycleWeapon();
  if (e.code === "BracketLeft" || e.code === "BracketRight") {
    BRIGHT = clamp(BRIGHT + (e.code === "BracketRight" ? 0.1 : -0.1), -0.2, 0.9);
    try {
      localStorage.setItem("ldBright", BRIGHT.toFixed(2));
    } catch (err) {}
    toast("Brightness " + Math.round(BRIGHT * 10 + 3) + " / 12<br><small>[ darker · ] brighter</small>", 1.5);
  }
  if (P && !e.repeat) {
    // double-tap a direction (not forward) to dodge that way
    if (["KeyA", "KeyD", "KeyS"].includes(e.code)) {
      const now = performance.now();
      if (now - (TAPS[e.code] || 0) < 260) {
        P.dodgeReq = e.code === "KeyA" ? [0, -1] : e.code === "KeyD" ? [0, 1] : [-1, 0];
        TAPS[e.code] = 0;
      } else TAPS[e.code] = now;
    }
    if (e.code === "AltLeft" || e.code === "AltRight") {
      e.preventDefault();
      P.dodgeReq = dodgeDir();
    }
  }
  if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Tab"].includes(e.code)) e.preventDefault();
});
addEventListener("keyup", e => {
  keys[e.code] = false;
});
addEventListener("blur", () => {
  for (const k in keys) keys[k] = false;
  mouseDown = false;
  rDown = false;
});
addEventListener("mousemove", e => {
  // browsers sometimes report one huge jump when the mouse is captured: skip it rather than whip the view round
  if (document.pointerLockElement === cv && Math.abs(e.movementX) < 400 && Math.abs(e.movementY) < 400) {
    mdx += e.movementX;
    mdy += e.movementY;
  }
});
cv.addEventListener("mousedown", e => {
  try {
    AC = AC || new AudioContext();
    AC.resume();
  } catch (err) {}
  if (document.pointerLockElement !== cv) {
    goFull(); // the first click goes full screen and takes the mouse (there is no start card)
    if (cv.requestPointerLock) cv.requestPointerLock();
    return;
  }
  if (e.button === 2) rDown = true;
  else if (e.button === 1) {
    e.preventDefault();
    if (P) P.midDown = true;
    melee();
  } else mouseDown = true;
});
cv.addEventListener("contextmenu", e => e.preventDefault());
addEventListener("mouseup", e => {
  if (e.button === 2) rDown = false;
  else if (e.button === 1) P && (P.midDown = false);
  else mouseDown = false;
});
// go full screen (the page fills the monitor); quietly does nothing where the browser won't allow it
function goFull() {
  const d = document.documentElement;
  if (!document.fullscreenElement && d.requestFullscreen) d.requestFullscreen().catch(() => {});
}
const WARM_SPARE = 10; // a frame that took less than this many ms has room to mesh a waiting model
let last = performance.now(),
  slowT = 0, // how long frames have been taking too long (seconds), to suggest a lower detail once
  slowSaid = false;
// one frame: read the pad, update (unless paused), draw, the HUD, the finishing pass. Every refresh of the screen is
// drawn, so a fast screen (90, 120, 144 Hz) gets as many frames as the computer can make
function frame(t) {
  const dt = clamp((t - last) / 1000, 0, 0.05),
    t0 = performance.now();
  last = t;
  TIME += dt;
  FDT = dt;
  pollPad(dt);
  DARK = -BRIGHT;
  const md = MODES[MODE] || MODES.walk;
  if (!PAUSEO && !MENUO) md.upd(dt * (MODE === "walk" || MODE === "ship" ? timeScale(dt) : 1));
  md.draw(dt);
  present();
  mdx = mdy = 0;
  // models still to mesh: one in the spare time of a quick frame only (a person takes a few ms), so a busy frame never
  // carries one on top; anything needed before then is meshed when it is first drawn
  if (LAZY.length && performance.now() - t0 < WARM_SPARE) warmModels(2);
  slowHint(performance.now() - t0, dt);
  requestAnimationFrame(frame);
}
// frames taking over 20 ms for 4 seconds of play at more than Low detail: say once where to lower it
function slowHint(ms, dt) {
  if (slowSaid || QUALITY === 1 || PAUSEO || MENUO || navigator.webdriver) return; // not in headless runs (smoke, screenshots)
  slowT = ms > 20 ? slowT + dt : Math.max(0, slowT - dt);
  if (slowT < 4) return;
  slowSaid = true;
  toast("Running slow? Pause and set Detail to Low", 4);
}
// what each mode does in a frame: on foot (the deck), or out on a spacewalk (17-eva)
const MODES = {
  walk: {
    upd: updWalk,
    draw: dt => {
      renderWalk();
      if (CUT.on) return; // a cutscene: no tilt, head icons or HUD
      applyTilt();
      stealthIcons();
      updHud(dt);
    },
  },
  eva: {
    upd: updEVA,
    draw: dt => {
      renderEVA();
      fadeUi(dt);
    },
  },
  // flying your runner (17c)
  ship: {
    upd: updFlight,
    draw: dt => {
      renderFlight();
      fadeUi(dt);
    },
  },
};
// start: you, the training deck, its first setup
S = newState();
buildPlayer();
useLevel("training");
resetRoom(SETUP_START);
// back from changing the picture detail: pick up where you were
const RESUMED = !!localStorage.getItem("drift.resume");
if (RESUMED) {
  loadGame(localStorage.getItem("drift.resume") === "1" ? SAVE_KEY : "drift.resume"); // "1": kept by an older version in your own save
  localStorage.removeItem("drift.resume");
}
// index.html#play=editor: the level the editor saved under "drift.editor.play", on the guard setup picked there (it may have none)
if (location.hash === "#play=editor") {
  try {
    PLAYTEST = JSON.parse(localStorage.getItem("drift.editor.play"));
    const lv = PLAYTEST.level;
    if (lv.setups && !lv.setups.length) delete lv.setups;
    addLevel(lv);
    useLevel(lv.id);
    resetRoom(PLAYTEST.setup || 0); // puts you at the level's spawn
    $("playtest").style.display = "block";
  } catch (e) {
    PLAYTEST = null;
    toast("No level from the editor to play-test", 3);
  }
}
// leave a play-test for the editor, on the level that was being tried
function backToEditor() {
  const back = /^[\w.-]+\.html$/.test(PLAYTEST.back || "") ? PLAYTEST.back : "editor.html"; // the page the editor was on
  location.href = back + "#level=" + encodeURIComponent(PLAYTEST.slot || PLAYTEST.level.id);
}
$("playtest").onclick = backToEditor;
// straight out in the runner, to try flying and ship fights (#ship=ID: that fight, from content/space/)
if (location.hash.startsWith("#ship")) {
  SF.try = location.hash.split("=")[1] || null;
  startFlight();
}
// the start screen: Main game (the playable intro, 18u, from scratch) or Demo room (the training deck). index.html#intro skips
// it into the intro; any other hash, headless tools (navigator.webdriver) and coming back from a Detail change skip it
let STARTPICK = false; // the start screen is up: Main game (the intro, from scratch) or Demo room (the training deck)
// close the start screen and begin what was picked
function startPicked(main) {
  STARTPICK = false;
  $("startPick").style.display = "none";
  if (main)
    introStart(true); // a new game: the character builder first (18ua)
  else if (LEVEL.id !== "training") {
    useLevel("training"); // back from the intro (Start over): the training deck, its first setup
    resetRoom(SETUP_START);
  }
}
// Start over (the pause menu) asks again: Main game or Demo room
function startPickShow() {
  STARTPICK = true;
  $("startPick").style.display = "flex";
}
$("bMain").onclick = () => startPicked(true);
$("bDemo").onclick = () => startPicked(false);
if (location.hash === "#intro")
  introStart(!navigator.webdriver); // headless tools skip the character builder
else if (!location.hash && !navigator.webdriver && !RESUMED) {
  startPickShow();
}
if (location.hash.startsWith("#ambush")) ambushTry(location.hash.split("=")[1]); // the ambush after the intro, or one part of it (18z)
if (location.hash === "#eva") startEVA(); // a way straight out onto the hull, to try the spacewalk on its own
// index.html#cut=NAME (or #cut=NAME&t=4 to start four seconds in) plays a cutscene straight away (18m)
const CUT_HASH = location.hash.match(/cut=([\w-]+)(?:&t=([\d.]+))?/);
if (CUT_HASH) playScene(CUT_HASH[1], { at: +CUT_HASH[2] || 0 });
requestAnimationFrame(frame);

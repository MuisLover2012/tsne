// ===== full: the game fills the whole screen. A row in the first menu and in the pause menu, and the key O. Test: tools/full.js =====
// What you chose is kept (SET.full): leaving it with Escape only pauses, and going on fills the screen again.
// stop: when the last menu came up; no: why it did not work, in words
const FULLSCR = { stop: -9e9, no: "", root: document.documentElement };
FULLSCR.go = FULLSCR.root.requestFullscreen || FULLSCR.root.webkitRequestFullscreen; // (an iPhone has none: then there is no row and no key)
SET.full = 0;
const fullOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const fullMay = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
// the menu says what is so now
const fullSay = () => HUD.menu && ["start", "pause"].includes(HUD.menu) && menuOpen(HUD.menu, 1);
// it did not work: say why
function fullNot() {
  FULLSCR.no = fullMay()
    ? "The browser wants a click or a key for full screen: press O, or click the row."
    : "Full screen is shut off where the game is now. Open it in a browser tab of its own, and it works.";
  SET.full = 0;
  saveSettings();
  HUD.menu ? fullSay() : hudTell(FULLSCR.no, 5);
}
// fill the screen. Only inside a click or a key press: browsers refuse it otherwise
function fullAsk() {
  if (fullOn()) return;
  if (!fullMay()) return fullNot();
  FULLSCR.no = "";
  const p = FULLSCR.go.call(FULLSCR.root, { navigationUI: "hide" });
  // (where the browser allows it, Escape stays a key of the game, and does not shut the full screen)
  const keep = () => navigator.keyboard && navigator.keyboard.lock && navigator.keyboard.lock(["Escape"]).catch(() => {});
  if (p && p.then) p.then(keep, fullNot);
}
// the row and the key: on or off
function fullTurn() {
  SET.full = SET.full ? 0 : 1;
  saveSettings();
  if (SET.full) fullAsk();
  else if (fullOn()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
  fullSay();
}
if (FULLSCR.go) {
  const row = () => [`Full screen<em>${SET.full ? "On" : "Off"}</em>`, () => fullTurn(), 1];
  for (const id of ["start", "pause"]) {
    const menu = MENUS[id];
    MENUS[id] = () => {
      const [head, rows, foot, page] = menu(),
        i = rows.findIndex(r => r[0] === "Settings");
      return [
        head,
        rows.toSpliced(i + 1, 0, row()),
        FULLSCR.no || (foot && PLAYWITH.now !== "touch" ? foot + " · O full screen" : foot),
        page,
      ];
    };
  }
  addEventListener("keydown", e => {
    if (e.code !== "KeyO" || e.repeat || e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA)$/.test(e.target.tagName))
      return;
    fullTurn();
  });
  const go = playGo, halt = playStop; // prettier-ignore
  playGo = (...a) => {
    go(...a);
    FULLSCR.no = "";
    if (SET.full) fullAsk();
  };
  playStop = (...a) => ((FULLSCR.stop = performance.now()), halt(...a));
  const change = () => {
    // shut while you play, or by the same Escape that paused: it comes back when you go on. Shut in a menu: you want it so
    if (!fullOn() && SET.full && HUD.menu && performance.now() - FULLSCR.stop > 600) ((SET.full = 0), saveSettings());
    fullSay();
  };
  for (const n of ["fullscreenchange", "webkitfullscreenchange"]) document.addEventListener(n, change);
}

// ===== saving: one slot in the browser's own storage =====
// A save holds your whole state (S), your looks and where you stand. Places are rebuilt from their data when you load,
// so changes inside a place (open doors, downed enemies, loot on the floor) are not kept yet. The game saves by itself
// when you go to another place, and from the pause menu (Save). Only on foot: in a cockpit or a spacewalk, the last save
// on foot stands.
const SAVE_KEY = "ldSave1";
function readSave() {
  try {
    const d = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    return d && d.v === 1 && d.S && d.lvl ? d : null;
  } catch (e) {
    return null;
  }
}
// write the save; returns true when it worked. quiet: no message (for the automatic saves)
function saveGame(quiet) {
  if (MODE !== "walk" || !S || !CUR || !CUR.id || !P || CUR.nosave) {
    if (!quiet) toast("You can only save on foot.", 2);
    return false;
  }
  try {
    const d = { v: 1, t: Date.now(), S, look: LOOK, lvl: CUR.id, x: P.x, y: P.y, a: P.a, place: CUR.n || CUR.id };
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch (e) {
    if (!quiet) toast("Could not save: " + e.message, 3);
    return false;
  }
  if (!quiet) toast("Saved.", 1.5);
  showContinue();
  return true;
}
// save by itself a moment after you arrive somewhere new on foot
let SAVED_AT = null,
  SAVE_T = 0;
function autoSaveTick(dt) {
  if (MODE !== "walk" || !CUR || DLG || CUR === SAVED_AT) return (SAVE_T = 0);
  SAVE_T += dt;
  if (SAVE_T > 1.5) {
    SAVED_AT = CUR;
    saveGame(true);
  }
}
// start from the save
function loadGame() {
  const d = readSave();
  if (!d) return false;
  $("title").style.display = "none";
  S = Object.assign(newState(), d.S);
  LOOK = Object.assign({}, LOOK, d.look);
  buildPlayer();
  ENEMIES = [];
  HOSTILE = false;
  useLevel(getLevel(d.lvl));
  goWalk(d.x, d.y, d.a);
  SAVED_AT = CUR;
  toast("Welcome back. " + (d.place || ""), 2.5);
  if (!TOUCH && cv.requestPointerLock) cv.requestPointerLock();
  return true;
}
// the title's Continue button: only there when a save exists, with where and when it was made
function showContinue() {
  const d = readSave(),
    b = $("bCont");
  b.style.display = d ? "block" : "none";
  if (d)
    b.querySelector("span").textContent =
      (d.S.name || "Drifter") + " · " + (d.place || d.lvl) + " · " + new Date(d.t).toLocaleString();
}
$("bCont").onclick = () => startZoom(loadGame);
$("bSave").onclick = () => saveGame(false) && togglePause(false);
showContinue();

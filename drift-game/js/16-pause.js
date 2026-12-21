// ===== the pause menu: resume, or reset the room =====
let PAUSEO = false;
// open or close the pause menu
function togglePause(open = !PAUSEO) {
  PAUSEO = open;
  $("pause").style.display = open ? "flex" : "none";
  if (open) {
    $("pause").querySelector("h2").textContent = STARTPICK ? "Settings" : "Paused"; // from the title (18y): no save, no suit
    $("bResume").textContent = STARTPICK ? "Back" : "Resume";
    showControls(false); // always opens on its own list (16a)
    $("bEditor").textContent = PLAYTEST ? "Back to editor (O)" : "Level editor";
    freeMouse();
    for (const k in keys) keys[k] = false;
    mouseDown = rDown = false;
  }
  snd("blip");
}
// the mouse let go mid-play (in full screen the browser takes Esc for itself, so the key never reaches the game; or
// the window lost focus): pause, so the fight doesn't go on without you
document.addEventListener("pointerlockchange", () => {
  if (document.pointerLockElement) return;
  if (MOUSE_FREED) return void (MOUSE_FREED = false);
  if (!PAUSEO && !MENUO && !TALK.p && !CUT.on) togglePause(true);
});
// back (B, Esc, P): out of the controls screen first, then out of the pause menu
function pauseBack() {
  if ($("ctlBox").style.display !== "none") return (showControls(false), snd("blip"));
  togglePause(false);
}
$("bResume").onclick = () => togglePause(false);
const QNAMES = { 1: "Low (320x180, fastest)", 1.5: "Medium (480x270)", 2: "High (640x360, needs a fast computer)" };
$("bQual").textContent = "Detail: " + QNAMES[QUALITY];
// the next picture detail: keeps where you are in a slot of its own (your own save stays as it was) and reloads at the
// new size (the frame buffers are made once, at load)
$("bQual").onclick = () => {
  const q = QUALITY === 1 ? 1.5 : QUALITY === 1.5 ? 2 : 1;
  try {
    localStorage.setItem("drift.resume", JSON.stringify(saveData()));
  } catch (e) {}
  localStorage.setItem("drift.quality", q);
  location.reload();
};
$("bEditor").onclick = () => (PLAYTEST ? backToEditor() : (location.href = "editor.html")); // the level editor (editor.html)
$("bSave").onclick = () => {
  togglePause(false);
  saveGame();
};
$("bLoad").onclick = () => {
  togglePause(false);
  loadGame();
};
$("bReset").onclick = () => {
  togglePause(false);
  startOver();
  if (!PLAYTEST) startPickShow(); // then pick again: Main game or Demo room
};
// test help: every stat and perk at its top in one press (kept out of the Skills screen so it is never pressed by accident)
$("bAll").onclick = () => {
  togglePause(false);
  learnAll();
  toast("Every skill learned", 2);
};

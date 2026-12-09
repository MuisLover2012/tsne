// ===== the pause menu: resume, or reset the room =====
let PAUSEO = false;
function togglePause(open = !PAUSEO) {
  PAUSEO = open;
  $("pause").style.display = open ? "flex" : "none";
  if (open) {
    freeMouse();
    for (const k in keys) keys[k] = false;
    mouseDown = rDown = false;
  }
  snd("blip");
}
$("bResume").onclick = () => togglePause(false);
const QNAMES = { 1: "Low (320x180, fastest)", 1.5: "Medium (480x270)", 2: "High (640x360, needs a fast computer)" };
$("bQual").textContent = "Detail: " + QNAMES[QUALITY];
// the next picture detail: saves the game and reloads at the new size (the frame buffers are made once, at load)
$("bQual").onclick = () => {
  const q = QUALITY === 1 ? 1.5 : QUALITY === 1.5 ? 2 : 1;
  saveGame();
  localStorage.setItem("drift.quality", q);
  localStorage.setItem("drift.resume", "1");
  location.reload();
};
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
  resetRoom();
};

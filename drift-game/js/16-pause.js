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

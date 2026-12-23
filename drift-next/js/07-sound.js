// ===== sound =====
let AC = null;
function soundStart() {
  AC ||= new AudioContext();
  AC.resume();
}
// play a sound by name at a spot (or in your ears when no spot is given)
function sfx(name, at, vol = 1) {}

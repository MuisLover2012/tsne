// ===== settings: how the game plays in your hands (mouse and stick speed, flipped look, how wide you see, how much the
// camera moves) and what the picture costs. Rows in the pause menu's right column: a click on the right half of a row goes
// one step up and on the left half one step down; with the keys or a pad, left and right on the picked row.
// Kept in localStorage drift.set. Readers: SET.mouse and SET.flip (19-main, 09-ui), SET.stick (09-ui), SET.view and
// SET.motion (13-walk, 13g-feel), SET.panes (here: the frosted glass behind text) =====
const pctName = v => Math.round(v * 100) + "%";
const SETTINGS = [
  { k: "mouse", n: "Mouse speed", v: [0.3, 0.45, 0.6, 0.8, 1, 1.25, 1.5, 1.8, 2.2, 2.7], d: 4, name: pctName },
  { k: "stick", n: "Stick speed", v: [0.5, 0.65, 0.8, 1, 1.2, 1.4, 1.7], d: 3, name: pctName },
  { k: "flip", n: "Look up and down", v: [1, -1], names: ["Normal", "Flipped"] },
  { k: "view", n: "View width", v: [1.1, 1, 0.93, 0.86, 0.8], d: 1, names: ["Narrow", "Normal", "Wide", "Wider", "Widest"] },
  { k: "motion", n: "Camera motion", v: [1, 0.5, 0], names: ["Full", "Calm", "Still"] },
  { k: "panes", n: "Frosted glass", v: ["auto", "on", "off"], names: ["Auto", "On", "Off"] },
];
const SET = {}; // the values now, by key
const SETI = {}; // and which step each is at
// is the glass off: chosen, or on Auto once frames have been slow for a while (slowWatch)
let PANES_SLOW = false;
const panesApply = () => document.body.classList.toggle("plain", SET.panes === "off" || (SET.panes === "auto" && PANES_SLOW));
// draw the rows' values and keep them
function settingsApply() {
  for (const s of SETTINGS) {
    SET[s.k] = s.v[SETI[s.k]];
    const b = $("setRows").querySelector(`[data-set="${s.k}"]`);
    b.querySelector("b").textContent = s.names ? s.names[SETI[s.k]] : s.name(SET[s.k]);
    b.querySelector("u").style.width = (100 * SETI[s.k]) / (s.v.length - 1) + "%";
  }
  $("bLight").querySelector("b").textContent = Math.round(BRIGHT * 10 + 3) + " / 12";
  $("bLight").querySelector("u").style.width = (100 * (BRIGHT + 0.2)) / 1.1 + "%";
  panesApply();
  try {
    localStorage.setItem("drift.set", JSON.stringify(SETI));
  } catch (e) {}
}
// one row a step up or down (choices with two or three names go round)
function settingStep(k, d) {
  const s = SETTINGS.find(s => s.k === k),
    n = s.v.length;
  SETI[k] = n <= 3 ? (SETI[k] + d + n) % n : clamp(SETI[k] + d, 0, n - 1);
  settingsApply();
  snd("blip");
}
// the picture's brightness a step up or down ([ and ] in play, or its row)
function brightStep(d) {
  BRIGHT = clamp(BRIGHT + 0.1 * d, -0.2, 0.9);
  try {
    localStorage.setItem("ldBright", BRIGHT.toFixed(2));
  } catch (e) {}
  settingsApply();
}
// left or right on a settings row that is picked with the keys or a pad; true when it was one
function settingPad(el, dx) {
  const b = el.querySelector(".padfocus");
  if (!dx || !b || !b.classList.contains("setRow")) return false;
  if (b.id === "bLight") brightStep(dx);
  else settingStep(b.dataset.set, dx);
  return true;
}
// which way a click on a row goes: the left half down, the right half up
const rowSide = (b, e) =>
  e.clientX && e.clientX < b.getBoundingClientRect().left + b.getBoundingClientRect().width / 2 ? -1 : 1;
{
  const row = (id, n) => `<button class="btn setRow" ${id}><span>${n}</span><b></b><i><u></u></i></button>`;
  $("setRows").innerHTML = SETTINGS.map(s => row(`data-set="${s.k}"`, s.n)).join("") + row('id="bLight"', "Brightness");
  let kept = {};
  try {
    kept = JSON.parse(localStorage.getItem("drift.set")) || {};
  } catch (e) {}
  for (const s of SETTINGS) SETI[s.k] = Number.isInteger(kept[s.k]) && s.v[kept[s.k]] !== undefined ? kept[s.k] : s.d || 0;
  for (const b of $("setRows").children)
    b.onclick = e => (b.id === "bLight" ? brightStep(rowSide(b, e)) : settingStep(b.dataset.set, rowSide(b, e)));
  settingsApply();
}

// ---- slow frames: what counts is the time between frames as you see them (the graphics card's share is in it), not only
// the code's own. After a few seconds of slow play the frosted glass goes first (it blurs the whole picture under every
// pane, every frame); if it stays slow the player is told once where to lower the detail
const SLOW = { ms: 16, t: 0, limit: 25, told: false };
// each frame of play: gap is the time since the last one (ms)
function slowWatch(gap) {
  if (navigator.webdriver || gap > 250 || document.hidden || PAUSEO || MENUO) return; // headless runs, and coming back to the tab
  SLOW.ms += (gap - SLOW.ms) * 0.05;
  SLOW.t = SLOW.ms > SLOW.limit ? SLOW.t + gap / 1000 : 0;
  if (SLOW.t < 3) return;
  SLOW.t = 0;
  if (!PANES_SLOW && SET.panes === "auto") {
    PANES_SLOW = true;
    panesApply();
  } else if (!SLOW.told && QUALITY > 1) {
    SLOW.told = true;
    toast("Running slow? Pause and set Detail to Low", 4);
  }
}

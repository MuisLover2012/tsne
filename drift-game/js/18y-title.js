// ===== the title screen: the game's name over the living docks, and what happens between it and your bunk =====
// Behind the menu the docks of the Holdfast (content/levels/docks.js) really run: people work, ships hang behind the glass,
// and the view turns slowly along them. Continue picks up your newest save or checkpoint; New game plays the prologue's few
// lines over the same view (TITLE.lines, any key skips) and then starts the intro (18u); Training deck is the demo room.
// Checkpoints: in the story the game keeps itself in a slot of its own (AUTO_KEY) each time you are free in a new place.
let STARTPICK = false; // the title is up (its menu or the prologue's lines)
const AUTO_KEY = "driftGameAuto";
const TITLE = {
  level: "docks",
  at: [37.2, 9.6], // where the view stands: on the quay, the ships behind the glass
  a: 0.3, // the middle of its slow turn, how far it goes either way (radians), and how fast (radians of the swing a second)
  swing: 0.34,
  speed: 0.045,
  t: 0,
  line: -1, // the prologue's line on show, -1: the menu
  // [words, seconds]. sem's world bible: two thousand years out, one push from the sun, never enough power, runners between ships
  lines: [
    ["Two thousand years ago, the last of us left the ground.", 4.6],
    ["A hundred thousand ships, and one long push. We have been falling through the dark ever since.", 5.6],
    ["There is never enough power for everyone. Somebody always decides who goes cold.", 5.2],
    ["Not you. You just carry things.", 3.6],
  ],
};
// the newest thing Continue can load: { key, d } for your own save or the checkpoint, or null
function titleSave() {
  let best = null;
  for (const key of [SAVE_KEY, AUTO_KEY])
    try {
      const d = JSON.parse(localStorage.getItem(key));
      if (d && d.parts && (!best || (d.at || 0) > (best.d.at || 0))) best = { key, d };
    } catch (e) {}
  return best;
}
// put the title up: the docks behind it, the HUD away, and Continue only when there is something to continue
function startPickShow() {
  STARTPICK = true;
  TITLE.line = -1;
  TITLE.t = 0;
  if (LEVEL.id !== TITLE.level) useLevel(TITLE.level);
  resetRoom(0);
  $("toast").style.display = "none";
  document.body.classList.add("title");
  const s = titleSave(),
    lv = s && s.d.parts.room && LEVELS[s.d.parts.room.level];
  $("bCont").style.display = s ? "" : "none";
  $("bCont").querySelector("small").textContent = lv ? lv.name : "";
  $("titleLine").textContent = "";
  $("startPick").classList.remove("telling");
  $("startPick").style.display = "flex";
  menuMove($("startPick"), 0, 0); // the first choice is lit from the start
}
// take the title down
function titleClose() {
  STARTPICK = false;
  $("startPick").style.display = "none";
  document.body.classList.remove("title");
}
// begin what was picked: a new game (the character builder first, 18ua) or the training deck
function startPicked(main) {
  titleClose();
  if (main) return introStart(true);
  useLevel("training");
  resetRoom(SETUP_START);
}
// New game: the prologue's lines, one after another over the view, then the game
function titleTell() {
  TITLE.line = 0;
  TITLE.lt = 0;
  $("startPick").classList.add("telling");
}
// Continue: your newest save
function titleContinue() {
  const s = titleSave();
  titleClose();
  if (s) loadGame(s.key);
}
// each frame of the title, in place of the player's own: the view turns, and the prologue's lines come and go
function titleTick(dt) {
  TITLE.t += dt;
  S.armed = false;
  P.gun = 0;
  introPlace(...TITLE.at, TITLE.a + Math.sin(TITLE.t * TITLE.speed) * TITLE.swing);
  if (TITLE.line < 0) return;
  const el = $("titleLine"),
    [words, len] = TITLE.lines[TITLE.line];
  if (el.textContent !== words) el.textContent = words;
  TITLE.lt += dt;
  el.style.opacity = clamp(Math.min(TITLE.lt / 0.9, (len - TITLE.lt) / 0.7), 0, 1);
  if (TITLE.lt < len) return;
  TITLE.lt = 0;
  if (++TITLE.line >= TITLE.lines.length) startPicked(true);
}
// a key on the title: the arrows and Enter work its menu, 1 and 2 are New game and the training deck, any key skips the lines
function titleKey(code) {
  if (TITLE.line >= 0) return void (["Escape", "Enter", "Space", "KeyE"].includes(code) && startPicked(true));
  const el = $("startPick"),
    dy = { ArrowDown: 1, KeyS: 1, ArrowUp: -1, KeyW: -1 }[code];
  if (dy) menuMove(el, 0, dy);
  else if (code === "Enter" || code === "Space") menuMove(el, 0, 0).click();
  else if (code === "Digit1") titleTell();
  else if (code === "Digit2") startPicked(false);
}
$("bCont").onclick = titleContinue;
$("bMain").onclick = titleTell;
$("bDemo").onclick = () => startPicked(false);
$("bSet").onclick = () => togglePause(true);
$("startPick").addEventListener("click", e => TITLE.line >= 0 && !e.target.closest("button") && startPicked(true));

// ---- checkpoints ----
const CHECK = { at: null }; // the place the last one was made in
// in the story, on your feet and free in a place you have not been saved in yet: keep the game, with a small word
on("tick", () => {
  if (!INTRO.on || INTRO.lock || STARTPICK || PLAYTEST || TALK.p || CUT.on || P.down > 0 || CHECK.at === LEVEL.id) return;
  if (HOSTILE || INTRO.step < 1 || INTRO.fade > 0) return;
  CHECK.at = LEVEL.id;
  try {
    localStorage.setItem(AUTO_KEY, JSON.stringify(saveData()));
  } catch (e) {}
  document.body.classList.remove("kept");
  void document.body.offsetWidth; // (restarts the word's fade)
  document.body.classList.add("kept");
});
on("newgame", () => (CHECK.at = null));
on("load", () => (CHECK.at = LEVEL.id));

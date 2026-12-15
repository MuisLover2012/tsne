// ===== how you look: the character builder before you wake, and the locker you dress from (the intro, 18u) =====
// One glass panel (#looks) with a list down the left and you, turning, on the right (the suit menu's preview, 18c).
// The builder ("build") steps through the rows of LOOK_ROWS and changes LOOK, the base everyone is made from (10-player);
// the locker ("wardrobe") lists the clothes that hang in it (INTRO_DATA.wardrobe) and puts the one you pick on. Keys: up and
// down pick a row, left and right change it, Enter (or E, Space) is done, Esc closes the locker; a pad's d-pad or stick, A and
// B do the same (padMenu, 09-ui). Your look is part of a save.
const LOOKS = { on: null, row: 0, done: null, back: null };
// the builder's rows: the LOOK key, its name, the values it steps through and how each shows (a colour swatch, or a name)
const LOOK_ROWS = [
  { k: "build", n: "Build", v: [0, 1, 2], names: ["Slight", "Average", "Broad"] },
  { k: "skin", n: "Skin", v: [4, 3, 12, 13, 2], swatch: true },
  { k: "hs", n: "Head", v: [0, 1, 2], names: ["Small", "Medium", "Large"] },
  { k: "chin", n: "Jaw", v: ["round", "square", "pointed", "strong"], names: ["Round", "Square", "Pointed", "Strong"] },
  { k: "nose", n: "Nose", v: [0, 1, 2], names: ["Small", "Medium", "Large"] },
  { k: "eye", n: "Eyes", v: [0, 7, 9, 6, 15], swatch: true },
  {
    k: "brow",
    n: "Brows",
    v: ["thick", "thin", "angry", "worried", "up"],
    names: ["Heavy", "Thin", "Hard", "Worried", "Raised"],
  },
  {
    k: "style",
    n: "Hair",
    v: ["short", "buzz", "fringe", "long", "ponytail", "bun", "crest", "mohawk", "afro", "monk", "bald"],
    names: ["Short", "Buzzed", "Fringe", "Long", "Ponytail", "Bun", "Crest", "Mohawk", "Full", "Thinning", "Shaved"],
  },
  { k: "hair", n: "Hair colour", v: [8, 0, 15, 14, 13, 2, 3, 12], swatch: true },
  { k: "bst", n: "Beard", v: [null, "stubble", "goatee", "full"], names: ["None", "Stubble", "Goatee", "Full"] },
  { k: "mark", n: "Mark", v: ["none", "scar", "tattoo", "plate"], names: ["None", "Scar", "Tattoo", "Steel plate"] },
];
// the value a row shows now (a beard row reads "none" off a missing beard)
const rowVal = R => (R.k === "bst" && LOOK.beard == null ? null : LOOK[R.k]);
// step a builder row to its next or last value (a beard takes the hair's colour)
function lookStep(R, d) {
  const i = Math.max(0, R.v.indexOf(rowVal(R))),
    v = R.v[(i + d + R.v.length) % R.v.length];
  if (R.k === "bst") {
    LOOK.beard = v == null ? null : LOOK.hair;
    if (v) LOOK.bst = v;
  } else LOOK[R.k] = v;
  if (R.k === "hair" && LOOK.beard != null) LOOK.beard = v;
}
// what one row shows on the right: a swatch of its colour or its name
function rowShow(R) {
  const v = rowVal(R);
  return R.swatch ? `<i class="lkSw" style="background:#${PAL[v]}"></i>` : R.names[Math.max(0, R.v.indexOf(v))];
}
// the rows of the open panel: the builder's, or the clothes in the locker
function looksRows() {
  if (LOOKS.on === "build") return LOOK_ROWS.map(R => ({ n: R.n, show: rowShow(R), step: d => lookStep(R, d) }));
  return INTRO_DATA.wardrobe.clothes.map(id => ({ id, n: GEAR[id].n, show: GEAR[id].g, d: GEAR[id].d }));
}
// the outfit shown on you in the preview: your pyjamas in the builder, the picked clothes in the locker
const looksOutfit = () => (LOOKS.on === "build" ? "pyjamas" : looksRows()[LOOKS.row].id);
// draw the panel's list and its words, and show you in the preview
function looksDraw() {
  const W = LOOKS.on === "build" ? INTRO_DATA.builder : INTRO_DATA.wardrobe,
    rows = looksRows(),
    build = LOOKS.on === "build",
    cur = rows[LOOKS.row];
  $("lkSide").innerHTML =
    `<h2>${W.title}</h2><p class="small">${W.line}</p><div class="lkRows">` +
    rows
      .map(
        (r, i) =>
          `<div class="lkRow${i === LOOKS.row ? " on" : ""}" data-i="${i}"><span>${r.n}</span>` +
          (build ? `<b data-d="-1">‹</b><em>${r.show}</em><b data-d="1">›</b>` : `<em>${r.show}</em>`) +
          `</div>`,
      )
      .join("") +
    `</div>` +
    (build ? "" : `<p class="lkDesc">${cur.d}</p>`) +
    `<div class="lkBtns"><button class="btn" id="lkGo">${build ? W.go : "Wear it"}</button>` +
    (build ? "" : `<button class="btn alt" id="lkBack">Close the locker</button>`) +
    `</div>` +
    `<small class="lkKeys">${build ? "↑ ↓ pick · ← → change" : "↑ ↓ pick"} · Enter ${build ? W.go.toLowerCase() : "wear it"}${build ? "" : " · Esc close"} · drag to turn</small>`;
  const worn = { outfit: looksOutfit(), head: null, arms: null, legs: null, suit: null };
  showPreview($("lkPrev"), {
    id: "look",
    mkey: "look:" + JSON.stringify(LOOK) + worn.outfit,
    model: () => personModel(worn),
  });
}
// open the panel: "build" (done(): when you are happy) or "wardrobe" (done(id): the clothes picked; back(): closed)
function looksOpen(kind, done, back) {
  Object.assign(LOOKS, { on: kind, row: 0, done, back });
  PREV_A = 0.35; // turned a little, so the face shows
  freeMouse();
  $("looks").style.display = "flex";
  $("looks").classList.toggle("lkBuild", kind === "build");
  looksDraw();
}
// close the panel; the mouse is taken back for play
function looksClose() {
  LOOKS.on = null;
  $("looks").style.display = "none";
  if (cv.requestPointerLock && !padOn()) cv.requestPointerLock();
}
// done: the builder's look is kept (your body is built again), or the picked clothes go on
function looksDone() {
  const kind = LOOKS.on,
    f = LOOKS.done,
    id = kind === "wardrobe" ? looksOutfit() : null;
  sfx(kind === "build" ? "blip" : "rustle", 0.6);
  looksClose();
  if (kind === "build") buildPlayer();
  if (f) f(id);
}
// Esc or B: the locker closes with nothing changed (the builder has no way back: you must be someone)
function looksBack() {
  if (LOOKS.on !== "wardrobe") return;
  const f = LOOKS.back;
  looksClose();
  if (f) f();
}
// one step of the keys or the pad: dy picks a row, dx changes it (the builder)
function looksMove(dx, dy) {
  const rows = looksRows();
  if (dy) LOOKS.row = (LOOKS.row + dy + rows.length) % rows.length;
  if (dx && rows[LOOKS.row].step) rows[LOOKS.row].step(dx);
  if (dx || dy) {
    snd("blip");
    looksDraw();
  }
}
// a key while the panel is open (19-main hands it here); true when it was the panel's
function looksKey(code) {
  const d =
    { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0] }[code] ||
    { ArrowRight: [1, 0], KeyD: [1, 0] }[code];
  if (d) looksMove(...d);
  else if (code === "Enter" || code === "KeyE" || code === "Space") looksDone();
  else if (code === "Escape") looksBack();
  else return false;
  return true;
}
// the pad while the panel is open (padMenu, 09-ui): the d-pad or stick moves, A is done, B closes the locker
function looksPad(dx, dy) {
  looksMove(dx, dy);
  if (pressed(0)) looksDone();
  else if (pressed(1)) looksBack();
}
// the mouse: a row picks it, its arrows change it, the buttons are done and close
$("looks").addEventListener("click", e => {
  const t = e.target.closest("[data-d], .lkRow, #lkGo, #lkBack");
  if (!t || !LOOKS.on) return;
  if (t.id === "lkGo") return looksDone();
  if (t.id === "lkBack") return looksBack();
  const row = t.closest(".lkRow");
  LOOKS.row = +row.dataset.i;
  looksMove(t.dataset.d ? +t.dataset.d : 0, 0);
  looksDraw();
});
// your face and build are part of a save (the base look; what you wear is the gear's, 18a)
saveable(
  "look",
  () => ({ ...LOOK }),
  d => {
    Object.assign(LOOK, d);
    if (P) buildPlayer();
  },
);

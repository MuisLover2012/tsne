// ===== how you look: the character builder before you wake, and the locker you dress from (the intro, 18u) =====
// One glass panel (#looks) with a list down the left. In the locker you turn on the right (the suit menu's preview, 18c); the
// builder is you at the bathroom mirror (the level's `intro.mirror`), the panel on the left and your reflection in the glass.
// The builder ("build") has two pages (LOOKS.tab): Look steps through the rows of LOOK_ROWS and changes LOOK, the base everyone
// is made from (10-player); Training spends your first stat and perk points (LEVELUP's start points, 15b) on the five stats and
// the root perk of each tree. Q / E, Tab, a pad's LB / RB or a click on the tabs turn the page. The locker ("wardrobe") lists the clothes that hang in it (INTRO_DATA.wardrobe) and puts the one you pick on. Keys: up and
// down pick a row, left and right change it, Enter (or E, Space) is done, Esc closes the locker; a pad's d-pad or stick, A and
// B do the same (padMenu, 09-ui). Your look is part of a save.
const LOOKS = { on: null, row: 0, tab: 0, done: null, back: null };
const LOOK_TABS = ["Look", "Training"];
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
// a stat or perk as a builder row: right learns a rank, left gives one back; its words and what stops it, below the list.
// sec: a heading over the row (the first stat, the first perk)
function trainRow(id, n, d, perk, sec) {
  const r = rankOf(id),
    why = skillBlock(id);
  return {
    n,
    sec,
    show: perk ? (r ? "Taken" : "—") : r,
    d: d + (why && !r ? ` <b>${why}</b>` : ""),
    step: dd => (dd > 0 ? learnSkill(id) : unlearnSkill(id)),
  };
}
// the rows of the open panel: the builder's page (your look, or your training), or the clothes in the locker
function looksRows() {
  if (LOOKS.on === "build" && LOOKS.tab === 1)
    return [
      ...STATS.map((st, i) => trainRow(st.id, st.n, st.d, false, i ? "" : "Stats")),
      ...TREES.map(T => T.k.find(k => !k.up)).map((k, i) => trainRow(k.id, k.n, k.d, true, i ? "" : "Perks")),
    ];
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
  const tabs = build
      ? `<nav class="lkTabs">${LOOK_TABS.map((n, i) => `<b class="${i === LOOKS.tab ? "on" : ""}" data-tab="${i}">${n}</b>`).join("")}</nav>`
      : "",
    pts = build && LOOKS.tab === 1 ? `<p class="lkPts">${INTRO_DATA.builder.points(statPtsFree(), perkPtsFree())}</p>` : "";
  $("lkSide").innerHTML =
    `<h2>${W.title}</h2><p class="small">${W.line}</p>${tabs}${pts}<div class="lkRows">` +
    rows
      .map(
        (r, i) =>
          (r.sec ? `<h4 class="lkSec">${r.sec}</h4>` : "") +
          `<div class="lkRow${i === LOOKS.row ? " on" : ""}" data-i="${i}"><span>${r.n}</span>` +
          (build ? `<b data-d="-1">‹</b><em>${r.show}</em><b data-d="1">›</b>` : `<em>${r.show}</em>`) +
          `</div>`,
      )
      .join("") +
    `</div>` +
    (cur.d ? `<p class="lkDesc">${cur.d}</p>` : "") +
    `<div class="lkBtns"><button class="btn" id="lkGo">${build ? W.go : "Wear it"}</button>` +
    (build ? "" : `<button class="btn alt" id="lkBack">Close the locker</button>`) +
    `</div>` +
    `<small class="lkKeys">${build ? "Q E page · ↑ ↓ pick · ← → change" : "↑ ↓ pick"} · Enter ${build ? W.go.toLowerCase() : "wear it"}${build ? "" : " · Esc close · drag to turn"}</small>`;
  if (build) return void (MIRROR.key = null); // the reflection is drawn again next frame (mirrorTick)
  const worn = { outfit: looksOutfit(), head: null, arms: null, legs: null, suit: null };
  showPreview($("lkPrev"), {
    id: "look",
    mkey: "look:" + JSON.stringify(LOOK) + worn.outfit,
    model: () => personModel(worn),
  });
}
// open the panel: "build" (done(): when you are happy) or "wardrobe" (done(id): the clothes picked; back(): closed)
function looksOpen(kind, done, back) {
  Object.assign(LOOKS, { on: kind, row: 0, tab: 0, done, back });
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
  $("lkMirror").style.display = "none";
  MIRROR.shot = null;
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
// turn the builder's page (Look, Training) by d
function looksTab(d) {
  if (LOOKS.on !== "build") return;
  LOOKS.tab = (LOOKS.tab + d + LOOK_TABS.length) % LOOK_TABS.length;
  LOOKS.row = 0;
  snd("blip");
  looksDraw();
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
  else if (LOOKS.on === "build" && (code === "KeyQ" || code === "KeyE" || code === "Tab")) looksTab(code === "KeyQ" ? -1 : 1);
  else if (code === "Enter" || code === "Space" || code === "KeyE") looksDone();
  else if (code === "Escape") looksBack();
  else return false;
  return true;
}
// the pad while the panel is open (padMenu, 09-ui): the d-pad or stick moves, A is done, B closes the locker
function looksPad(dx, dy) {
  looksMove(dx, dy);
  if (pressed(4) || pressed(5)) looksTab(pressed(4) ? -1 : 1);
  if (pressed(0)) looksDone();
  else if (pressed(1)) looksBack();
}
// the mouse: a row picks it, its arrows change it, the buttons are done and close
$("looks").addEventListener("click", e => {
  const t = e.target.closest("[data-d], [data-tab], .lkRow, #lkGo, #lkBack");
  if (!t || !LOOKS.on) return;
  if (t.dataset.tab) return looksTab(+t.dataset.tab - LOOKS.tab);
  if (t.id === "lkGo") return looksDone();
  if (t.id === "lkBack") return looksBack();
  const row = t.closest(".lkRow");
  LOOKS.row = +row.dataset.i;
  looksMove(t.dataset.d ? +t.dataset.d : 0, 0);
  looksDraw();
});
// ---- the mirror: your reflection over the mirror cabinet's glass while you build ----
// The room behind you is one picture taken from the glass looking back (mirrorShot), shown flipped; you are drawn into it as
// far behind the glass as you stand in front of it, facing you, at the eye height you have. MIRROR.key: what it was drawn
// for (redrawn when the look or the window changes)
const MIRROR = { shot: null, key: null, body: null };
// a point of the world on the screen, in the buffer's pixels, from this frame's camera (13-walk); d: how far ahead
function screenAt(x, y, z) {
  const rx = x - CX,
    ry = y - CY,
    d = INV * (-PY * rx + PX * ry);
  return { x: (W / 2) * (1 + (INV * (DY * rx - DX * ry)) / d), y: HZ + ((CHt - z) * FV) / d, d };
}
// the picture of the room the mirror shows: drawn once from the glass looking back the way your look bounces off it
function mirrorShot() {
  const G = LEVEL.intro.mirror.glass,
    was = { x: P.x, y: P.y, ex: P.ex, ey: P.ey, a: P.a },
    c = document.createElement("canvas");
  Object.assign(P, { x: G[0] - 0.03, ex: G[0] - 0.03, y: P.y, ey: P.y, a: Math.PI - P.a });
  MODES.walk.draw(0);
  present();
  c.width = cv.width;
  c.height = cv.height;
  c.getContext("2d").drawImage(cv, 0, 0);
  Object.assign(P, was);
  MODES.walk.draw(0); // the camera back where you stand, for placing the glass on the screen
  MIRROR.shot = c;
}
// each frame while you build: the reflection's canvas kept over the glass, drawn again when something changed
function mirrorTick() {
  const M = LEVEL.intro && LEVEL.intro.mirror;
  if (!M || LOOKS.on !== "build") return;
  if (!MIRROR.shot) return mirrorShot();
  const [gx, gy, gw, z0, z1] = M.glass,
    cs = [
      screenAt(gx, gy - gw / 2, z1),
      screenAt(gx, gy + gw / 2, z1),
      screenAt(gx, gy + gw / 2, z0),
      screenAt(gx, gy - gw / 2, z0),
    ],
    bx0 = Math.floor(Math.min(...cs.map(q => q.x))),
    bx1 = Math.ceil(Math.max(...cs.map(q => q.x))),
    by0 = Math.floor(Math.min(...cs.map(q => q.y))),
    by1 = Math.ceil(Math.max(...cs.map(q => q.y))),
    R = cv.getBoundingClientRect(),
    key = [bx0, bx1, by0, by1, R.width, R.height, JSON.stringify(LOOK)].join();
  if (key === MIRROR.key) return;
  MIRROR.key = key;
  const el = $("lkMirror"),
    bw = bx1 - bx0,
    bh = by1 - by0,
    sx = R.width / W,
    sy = R.height / H;
  Object.assign(el.style, {
    display: "block",
    left: R.left + bx0 * sx + "px",
    top: R.top + by0 * sy + "px",
    width: bw * sx + "px",
    height: bh * sy + "px",
    clipPath: `polygon(${cs.map(q => ((100 * (q.x - bx0)) / bw).toFixed(2) + "% " + ((100 * (q.y - by0)) / bh).toFixed(2) + "%").join(",")})`,
  });
  el.width = bw;
  el.height = bh;
  const c = el.getContext("2d"),
    u = cv.width / W;
  c.imageSmoothingEnabled = false;
  c.save();
  c.scale(-1, 1); // the room, flipped: what is on your left shows on the mirror's left
  c.drawImage(MIRROR.shot, (W - bx1) * u, by0 * u, bw * u, bh * u, -bw, 0, bw, bh);
  c.restore();
  // you, facing yourself, as far behind the glass as you stand before it
  const me = screenAt(2 * gx - P.x, P.y, 0),
    m = personModel({ ...GEAR_ST.worn, suit: null }),
    { h } = voxPoints(m),
    k = (VS * FV) / me.d,
    body = (MIRROR.body = MIRROR.body || document.createElement("canvas"));
  body.width = bw;
  body.height = bh;
  drawVoxTurn(body, m, 0, { k, x: bw - (me.x - bx0), y: me.y - ((h - 1) / 2) * k - by0, tilt: 0, dim: 0.8 });
  c.save();
  c.translate(bw, 0);
  c.scale(-1, 1); // a mirror image of you
  c.drawImage(body, 0, 0);
  c.restore();
  c.fillStyle = "rgba(170, 205, 215, 0.07)"; // the glass's own faint sheen
  c.fillRect(0, 0, bw, bh);
}
// your face and build are part of a save (the base look; what you wear is the gear's, 18a)
saveable(
  "look",
  () => ({ ...LOOK }),
  d => {
    Object.assign(LOOK, d);
    if (P) buildPlayer();
  },
);

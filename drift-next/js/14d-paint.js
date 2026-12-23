// ===== look 4: Hull paint. Slabs of flat paint, stencilled words, one loud red. How it looks is css/ui4.css =====
// What css alone cannot do: the choice you made stays standing while they answer, and menus with nothing to turn get a painted side of their own
const PAINT = { own: [], mine: null, side: null, sel: -1, thing: null, still: matchMedia("(prefers-reduced-motion: reduce)") };
// how many letters a name has, for the style sheet: long names are painted smaller
const paintFit = (e, name) => e.style.setProperty("--letters", Math.max(4, String(name || "").replace(/<[^>]*>/g, "").length));
// a short hard knock, as if the slab was slammed on
function paintSlam(e, from = "scale(0.86)") {
  if (!PAINT.still.matches && e.animate) e.animate([{ transform: from }, { transform: "scale(1.05)", offset: 0.6 }, { transform: "none" }], { duration: 190, easing: "ease-out" }); // prettier-ignore
}
// the look is chosen: its own elements
function paintOn() {
  PAINT.mine = uiMake("div", "", el("low"));
  PAINT.mine.id = "paintmine";
  PAINT.side = uiMake("div", "", el("mbox"));
  PAINT.side.id = "paintside";
  PAINT.mine.hidden = PAINT.side.hidden = true;
  PAINT.side.onclick = e => ((e = e.target.closest("button")), e && paintSet(+e.dataset.v));
  PAINT.own = [PAINT.mine, PAINT.side];
  if (TALK.on) paintFit(el("said"), TALK.person.name);
  if (HUD.menu) (paintMenu(), paintMark());
}
// another look is chosen: nothing of this one stays
function paintOff() {
  for (const e of PAINT.own) e.remove();
  PAINT.own = [];
  PAINT.mine = PAINT.side = PAINT.thing = null;
  el("opts").style.removeProperty("--fit");
  for (const id of ["said", "mhead", "mtext"]) el(id).style.removeProperty("--letters");
}
// a line of a talk: theirs goes on the bone slab; yours stays on its red one until they are done
function paintLine(name, text, mine) {
  if (!mine) return void (paintFit(el("said"), name), paintSlam(el("said"), "translateX(-26px)"));
  hudText(PAINT.mine, `<span>${text}</span>`);
  hudShow(PAINT.mine, true);
}
// the choices stand there: yours from before goes
function paintChoices(opts) {
  hudShow(PAINT.mine, false);
  el("opts").classList.toggle("many", opts.length > 7);
  el("opts").scrollTop = 0;
  PAINT.sel = 0;
  paintFill();
}
// with large words the choices are painted a little smaller, until all of them stand on the screen at once
function paintFill() {
  const e = el("opts");
  let k = 1;
  e.style.setProperty("--fit", k);
  if (el("hud").classList.contains("cards")) return;
  while (e.scrollHeight > e.clientHeight + 2 && k > 0.62) e.style.setProperty("--fit", (k = +(k - 0.06).toFixed(2)));
}
// a menu is drawn: its title as big as it fits
function paintMenu() {
  paintFit(el("mhead"), el("mhead").firstChild ? el("mhead").firstChild.textContent : "");
}
// another row is chosen: its name huge, and for a menu without things a painted side: all ways a setting can be, or a way's skills
function paintMark() {
  if (!PAINT.side) return;
  const html = UI.page ? "" : paintSide();
  hudShow(PAINT.side, !!html);
  hudText(PAINT.side, html);
  const r = UI.page && UI.page.now[HUD.sel];
  if (r) paintFit(el("mtext"), r.name);
  const now = HUD.menu + HUD.sel;
  if (PAINT.thing === now) return;
  PAINT.thing = now;
  paintSlam(html ? PAINT.side : el("mthing"));
}
// the painted side of settings and skills, in words
function paintSide() {
  const i = HUD.sel;
  if (HUD.menu === "set" && SETTINGS[i]) {
    const [name, key, all] = SETTINGS[i];
    return `${paintName(name)}<div class="ways">${all.map(([w, v], j) => `<button data-v="${j}" class="${SET[key] === v ? "on" : ""}">${w}</button>`).join("")}</div>`;
  }
  const w = HUD.menu === "skills" && Object.keys(WAYS)[i];
  if (w) return `${paintName(WAYS[w].name)}<div class="ways">${WAYS[w].skills.map(k => `<div class="${skill(k.id) ? "on" : ""}">${k.name}</div>`).join("")}</div><p>Counts here: ${WAYS[w].deed}.</p>`; // prettier-ignore
  const k = HUD.menu === "way" && WAYS[SKILLED.way].skills[i];
  return k ? `${paintName(k.name)}<p>${k.say}</p>` : "";
}
const paintName = n => `<h2 style="--letters:${Math.max(4, n.length)}">${n}</h2>`;
// a way of a setting is pressed: that one, at once
function paintSet(j) {
  const s = HUD.menu === "set" && SETTINGS[HUD.sel];
  if (!s || !s[2][j]) return;
  sfx("switch", null, 0.25);
  SET[s[1]] = s[2][j][1];
  settingsApply();
  saveSettings();
  menuOpen("set", 1);
}
// every frame of a talk: the chosen slab is in sight when there are more than fit
function paintTick() {
  if (!TALK.ready || PAINT.sel === HUD.sel) return;
  PAINT.sel = HUD.sel;
  const b = el("opts").children[HUD.sel];
  if (b && b.scrollIntoView) b.scrollIntoView({ block: "nearest" });
}
UI_LOOKS[4] = {
  cam: { wide: [0.66, 0.3, -0.13], tall: [0.62, 0, -0.3] },
  on: paintOn,
  off: paintOff,
  line: paintLine,
  choices: paintChoices,
  talkOff: () => hudShow(PAINT.mine, false),
  menu: paintMenu,
  mark: paintMark,
  tick: paintTick,
};

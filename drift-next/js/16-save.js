// ===== save: where you were, and your settings, in the browser. When the browser refuses, you just play without =====
const SAVE_KEY = "drift-next:1",
  SET_KEY = "drift-next:settings";
const SAVE = { last: 0, known: null, news: "" }; // known: every line of what you know, at the last save; news: the newest of them
function saveRead(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function saveWrite(key, v) {
  try {
    v === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(v));
  } catch {}
}
const saveHas = () => {
  const s = saveRead(SAVE_KEY);
  return !!(s && s.place && s.quest);
};
// what the scenes keep with the save (`saveable` in 13): written here in saveNow, given back at the end of saveLoad
const saveParts = () => (typeof KEPT !== "undefined" ? KEPT : {});
saveParts().hooked = true; // (so 13 does not hang itself round these functions as well)
function savePartsOut() {
  const K = saveParts(),
    out = {};
  if (typeof SCENES !== "undefined" && PLACE === SCENES.place) for (const name in K) if (K[name].save && !worldKeeps(name)) out[name] = K[name].save();
  return out;
}
function savePartsIn(parts) {
  const K = saveParts();
  if (typeof sceneOpen === "function" && PLACE !== SCENES.place) sceneOpen(); // (the place's people are made first, then put where the save had them)
  for (const name in parts || {}) if (K[name] && K[name].load) K[name].load(parts[name]);
}
// for whoever comes back after a day: where you are, what you are on, and the newest thing you know (JOURNAL, content/jobs.js)
function saveTell() {
  const lines = typeof JOURNAL === "undefined" ? [] : JOURNAL.lines().flatMap(j => j.text),
    fresh = SAVE.known ? lines.filter(t => !SAVE.known.has(t)) : [];
  if (fresh.length) SAVE.news = fresh[fresh.length - 1];
  if (!lines.length) SAVE.news = "";
  SAVE.known = new Set(lines);
  return { where: PLACE.name || "", on: HUD.line || "", news: SAVE.news };
}
// what the first menu says of a game that is waiting; "" when it knows nothing (an old save)
function saveSays() {
  const t = (saveRead(SAVE_KEY) || {}).tell;
  return t && (t.where || t.on) ? [t.where && `<b>${t.where}</b>`, t.on, t.news && t.news !== t.on && `<i>${t.news}</i>`].filter(Boolean).join("<br>") : "";
}
// keep where you are: the place, your spot, the story and which doors stand open
function saveNow() {
  if (!PLACE || BODY.pose || !QUEST.on) return;
  SAVE.last = 0;
  saveWrite(SAVE_KEY, {
    place: PLACE.id,
    at: (HELM.on ? [0.4, 0.95, Math.PI, 0, 0] : [BODY.x, BODY.z, BODY.yaw, BODY.pitch, BODY.y]).map(v => +v.toFixed(3)),
    doors: PLACE.movers.flatMap((m, i) => (m.want !== undefined ? [[m.name, i, m.want]] : [])),
    quest: questSave(),
    ledger: ledgerOut(),
    parts: savePartsOut(),
    tell: saveTell(),
  });
}
// go back to it; false when there is nothing (good) to go back to
function saveLoad() {
  const s = saveRead(SAVE_KEY);
  try {
    if (!s || !PLACES[s.place]) return false;
    ledgerIn(s.ledger);
    placeStart(s.place);
    for (const [name, i, want] of s.doors || []) {
      const m = PLACE.movers[i];
      if (m && m.name === name && m.want !== undefined) ((m.want = m.open = want), m.tick && m.tick(0));
    }
    bodyPlace(...s.at.slice(0, 3), s.at[4] || undefined);
    BODY.pitch = s.at[3] || 0;
    questLoad(s.quest);
    savePartsIn(s.parts);
    SAVE.known = null;
    SAVE.news = (s.tell && s.tell.news) || "";
    return true;
  } catch (e) {
    console.warn("could not go back to the save", e);
    return false;
  }
}
// every few seconds
function saveTick(dt) {
  if ((SAVE.last += dt) > 6) saveNow();
}
const saveSettings = () => saveWrite(SET_KEY, SET);
function settingsLoad() {
  const s = saveRead(SET_KEY) || {};
  for (const k in SET) if (k !== "ui" && typeof s[k] === "number" && isFinite(s[k])) SET[k] = s[k];
  if (!SET.picNew) ((SET.picNew = 1), PHONE || (SET.pic = 1080)); // (the film look came later than most saves: everybody sees it once, and can go back)
}

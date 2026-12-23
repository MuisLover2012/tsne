// ===== save: where you were, and your settings, in the browser. When the browser refuses, you just play without =====
const SAVE_KEY = "drift-next:1",
  SET_KEY = "drift-next:settings";
const SAVE = { last: 0 };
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
// keep where you are: the place, your spot, the story and which doors stand open
function saveNow() {
  if (!PLACE || BODY.pose || !QUEST.on) return;
  SAVE.last = 0;
  saveWrite(SAVE_KEY, {
    place: PLACE.id,
    at: [BODY.x, BODY.z, BODY.yaw, BODY.pitch].map(v => +v.toFixed(3)),
    doors: PLACE.movers.flatMap((m, i) => (m.want !== undefined ? [[m.name, i, m.want]] : [])),
    quest: questSave(),
  });
}
// go back to it; false when there is nothing (good) to go back to
function saveLoad() {
  const s = saveRead(SAVE_KEY);
  try {
    if (!s || !PLACES[s.place]) return false;
    placeStart(s.place);
    for (const [name, i, want] of s.doors || []) {
      const m = PLACE.movers[i];
      if (m && m.name === name && m.want !== undefined) ((m.want = m.open = want), m.tick && m.tick(0));
    }
    bodyPlace(...s.at.slice(0, 3));
    BODY.pitch = s.at[3] || 0;
    questLoad(s.quest);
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
  for (const k in SET) if (typeof s[k] === "number" && isFinite(s[k])) SET[k] = s[k];
}

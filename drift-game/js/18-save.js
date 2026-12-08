// ===== saving: each system saves and loads its own part =====
// A system registers a part with saveable(name, save, load): save() returns plain data (numbers, strings, arrays,
// objects), load(data) puts it back. saveGame() collects every part into one save in the browser's storage;
// loadGame() hands each part back to its owner. A part missing from an older save is skipped, so adding a system never
// breaks old saves. F5 saves, F9 loads (also in the pause menu).
const SAVE_KEY = "driftGameSave",
  SAVE_VER = 1;
const SAVERS = {};
// register a part of the game that is saved and loaded
function saveable(name, save, load) {
  SAVERS[name] = { save, load };
}
// everything worth keeping, as plain data
function saveData() {
  const parts = {};
  for (const k in SAVERS) parts[k] = SAVERS[k].save();
  return { ver: SAVE_VER, at: Date.now(), parts };
}
// put a save's parts back, each into the system that owns it
function applySave(d) {
  if (!d || !d.parts) return false;
  for (const k in SAVERS) if (d.parts[k] !== undefined) SAVERS[k].load(d.parts[k]);
  emit("load", { data: d });
  return true;
}
function saveGame() {
  const d = saveData();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch (e) {
    return void toast("Couldn't save here", 1.6);
  }
  emit("save", { data: d });
  toast("Saved", 1.2);
}
function loadGame() {
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch (e) {}
  toast(applySave(d) ? "Loaded" : "No save yet", 1.2);
}
// the parts the core game owns: your kit and where you are, the setup, and how the market's people feel about you
// (the room itself starts fresh: guards back at work, bodies gone)
saveable(
  "room", // first: the room starts fresh in the saved setup, then the other parts go into it
  () => ({ setup: SETUP }),
  d => resetRoom(d.setup),
);
saveable(
  "you",
  () => ({ S: { ...S }, x: P.x, y: P.y, a: P.a }),
  d => {
    Object.assign(S, d.S);
    P.x = d.x;
    P.y = d.y;
    P.a = d.a;
    P.vx = P.vy = 0;
  },
);
saveable(
  "weapons", // the variant you picked of each gun type (15a); before the build, which puts the gun in your hands
  () => ({ ...WPICK }),
  d => Object.assign(WPICK, d),
);
saveable(
  "build", // the build you picked (15-builds); registered here because saving loads after it
  () => BUILD,
  k => BUILDS[k] && wearBuild(k),
);
saveable(
  "people",
  () => PEOPLE.map(p => ({ id: p.id, disp: p.disp, fear: p.fear, gift: p.gift || 0 })),
  list => {
    for (const d of list) {
      const p = personById(d.id);
      if (p) Object.assign(p, { disp: d.disp, fear: d.fear, gift: d.gift });
    }
  },
);

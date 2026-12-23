// ===== saving: each system saves and loads its own part =====
// A system registers a part with saveable(name, save, load): save() returns plain data (numbers, strings, arrays,
// objects), load(data) puts it back. saveGame() collects every part into one save in the browser's storage;
// loadGame() hands each part back to its owner. A part missing from an older save is skipped, so adding a system never
// breaks old saves. F5 saves, F9 loads (also in the pause menu).
const SAVE_KEY = "driftGameSave",
  SAVE_VER = 1;
const SAVERS = {};
let PLAYTEST = null; // set while play-testing a level from the editor (19-main.js): the real save is left alone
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
// save every system's part
function saveGame() {
  if (PLAYTEST) return void toast("No saving in a play-test", 1.6);
  const d = saveData();
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(d));
  } catch (e) {
    return void toast("Couldn't save here", 1.6);
  }
  emit("save", { data: d });
  toast("Saved", 1.2);
}
// load the save in a slot of the browser's storage (the player's save, or the one kept over a change of detail)
function loadGame(key = SAVE_KEY) {
  if (PLAYTEST) return void toast("No loading in a play-test", 1.6);
  let d = null;
  try {
    d = JSON.parse(localStorage.getItem(key));
  } catch (e) {}
  toast(applySave(d) ? "Loaded" : "No save yet", 1.2);
}
// the parts the core game owns: your kit and where you are, the setup, and how the market's people feel about you
// (the room itself starts fresh: guards back at work, bodies gone)
// the level a save puts you back in: aboard a cutter you boarded (17e), that's your own deck, by its helm
const saveHome = () => (BD.hulk ? BD.from : LEVEL.id);
saveable(
  "room", // first: the level and the room start fresh in the saved setup, then the other parts go into it
  () => ({ setup: BD.hulk ? null : SETUP, level: saveHome(), cabin: CB.from }),
  d => {
    if (d.level && LEVELS[d.level] && d.level !== LEVEL.id) useLevel(d.level); // saved on another deck (your runner's cabin, 17f)
    CB.from = d.cabin || null; // standing in your runner: the helm still takes you back to where you came from
    BD.hulk = null;
    resetRoom(d.setup ?? SETUP_START);
  },
);
saveable(
  "you",
  () => {
    const h = BD.hulk && (LEVELS[BD.from].helm || { x: 4.5, y: 2.5 }); // aboard a cutter: saved standing by your own helm
    return { S: { ...S }, x: h ? h.x : P.x, y: h ? h.y + 0.6 : P.y, a: P.a };
  },
  d => {
    Object.assign(S, d.S);
    P.x = d.x;
    P.y = d.y;
    P.a = d.a;
    if (!".D".includes(MAP[P.y | 0]?.[P.x | 0] || "#")) [P.x, P.y, P.a] = LEVEL.spawn; // the place was rebuilt since: never inside a wall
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

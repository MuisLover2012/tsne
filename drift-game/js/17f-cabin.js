// ===== your runner's cabin: stand up from the helm and walk round your own ship =====
// In flight, slow right down with no fight on and the helm offers "Stand up": the autopilot holds the runner still
// where it is and you walk its deck (content/levels/runner.js). The level's cabin data places three things: the helm
// (sit back down and fly on from the same spot), the bunk (sleep: full health) and the lockers (rounds and stims back
// up to a courier's stock). The deck you left is put back as it was set up when you sit down again, like boarding (17e).
const CABIN = { slow: 6, res: 90, stims: 3 }; // slow: the speed you must be under to stand; res, stims: the lockers' stock
const CB = { from: null };
// the helm's "Stand up" prompt: slow, no fight on or coming, not dead
function standPrompt(sp, key) {
  const fight = SF.foes.some(e => !e.dead) || (SF.on && !SF.came);
  if (fight || sp > CABIN.slow || SF.dead > 0) return false;
  setPrompt("Stand up", standUp, key);
  return true;
}
// out of the seat: the runner holds station and you're on its deck
function standUp() {
  const keep = { ...S };
  CB.from = LEVEL.id;
  SH.vx = SH.vy = SH.vz = 0;
  MODE = "walk";
  setPrompt(null);
  $("stealth").style.display = "";
  useLevel("runner");
  resetRoom(0);
  Object.assign(S, keep);
  toast("Autopilot holds her steady. You unstrap.", 2.5);
}
// back in the seat: the deck you left is put back, and you fly on from where you stood up
function sitDown() {
  const keep = { ...S };
  useLevel(CB.from || Object.keys(LEVELS)[0]);
  resetRoom(SETUP_START);
  Object.assign(S, keep);
  CB.from = null;
  MODE = "ship";
  $("stealth").style.display = "none";
  SF.cam = null;
  setPrompt(null);
  toast("Strapped in.", 1.2);
}
// the bunk: a sleep, and you wake whole
function sleepBunk() {
  if (S.hp >= S.maxHp) return void toast("You're not tired.", 1.2);
  S.hp = S.maxHp;
  sfx("tink");
  toast("You sleep a few hours. The runner hums on.", 2.5);
}
// the lockers: rounds and stims back up to the stock kept aboard
function openLockers() {
  const r = Math.max(0, CABIN.res - S.res),
    st = Math.max(0, CABIN.stims - S.stims);
  if (!r && !st) return void toast("You're already carrying what's in there.", 1.4);
  S.res += r;
  S.stims += st;
  sfx("clatter", 0.5);
  toast("From the lockers: " + r + " rounds" + (st ? ", " + st + " stims" : ""), 2);
}
// a cabin level's helm, bunk and lockers, as things to use
on("built", () => {
  const c = LEVEL.cabin;
  if (!c) return;
  CUR.things.push({ x: c.helm.x, y: c.helm.y, n: "Helm", a: () => "sit down and fly", f: sitDown });
  CUR.things.push({ x: c.bunk.x, y: c.bunk.y, n: "Bunk", a: () => "sleep", f: sleepBunk });
  CUR.things.push({ x: c.locker.x, y: c.locker.y, n: "Lockers", a: () => "restock", f: openLockers });
});

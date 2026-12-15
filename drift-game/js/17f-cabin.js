// ===== your runner's cabin: stand up from the helm and walk round your own ship =====
// In flight, slow right down with no fight on and the helm offers "Stand up": the autopilot holds the runner still
// where it is and you walk its deck (content/levels/runner.js). The level's cabin data places three things: the helm
// (sit back down and fly on from the same spot), the bunk (sleep: full health) and the lockers (rounds and stims back
// up to a courier's stock). The deck you left is put back as it was set up when you sit down again, like boarding (17e).
const CABIN = { slow: 6, res: 90, stims: 3, meal: 25, fedGap: 60 }; // slow: the speed you must be under to stand; res, stims: the lockers' stock; a meal's health, and seconds between meals
const CB = { from: null, fedT: 0 };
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
  SH.B = basis3(0, 0); // the autopilot squares her up, nose along the lane (a spacewalk round her needs her so: 17-eva)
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
  undockRunner(); // no boxes of hers left behind from a spacewalk (17d)
  MODE = "ship";
  $("stealth").style.display = "none";
  SF.cam = null;
  SH.view = "cockpit"; // you sat down at the helm: you see out through its glass (17l); V for the chase view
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
// the galley: a hot ration, a little health back, once in a while
function eatRation() {
  if (TIME < CB.fedT) return void toast("You've eaten. The next one keeps.", 1.4);
  CB.fedT = TIME + CABIN.fedGap;
  S.hp = Math.min(S.maxHp, S.hp + CABIN.meal);
  sfx("tink", 0.6);
  toast("The cooker ticks. A tin of grain paste, hot. Better than it sounds.", 2.5);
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
  if (c.bunks) CUR.things.push({ x: c.bunks.x, y: c.bunks.y, n: "Crew bunks", a: () => "sleep", f: sleepBunk });
  CUR.things.push({ x: c.locker.x, y: c.locker.y, n: "Lockers", a: () => "restock", f: openLockers });
  if (c.galley) CUR.things.push({ x: c.galley.x, y: c.galley.y, n: "Galley", a: () => "heat a ration", f: eatRation });
});

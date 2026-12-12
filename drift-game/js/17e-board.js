// ===== boarding a crippled ship, and fighting inside it =====
// A ship in a fight's data with `board: "<level>"` isn't blown apart when its hull runs out: its engines die and it
// drifts, a hulk, smoking (17c hurtCutter calls cripple). Once nothing else is shooting at you, fly up to it slowly
// and B (E) boards it: you're inside that level (content/levels/), on foot, with your own health, rounds and kit, and
// its crew to deal with in the usual way. The level's `strongbox` holds their take, once; its `boardExit` (the lock
// you came in by) takes you back to your runner, beside the hulk, to fly home. Going down inside starts the boarding
// over, as on the deck.
const BOARD = { reach: 16, slow: 10 };
const BD = { hulk: null, from: null, keep: null, looted: {} };
// a ship that can be boarded runs out of hull: it's crippled, not destroyed
function cripple(e) {
  e.dead = true;
  e.hulk = true;
  e.spin = [(Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.2];
  sparkAt(e.x, e.y, e.z, 30, 19, 6, 1, [e.vx, e.vy, e.vz]);
  sfx("boom", 0.5);
  toast(
    "Its engines die. The cutter drifts, crippled.<br><small>Clear the rest, then come alongside slowly to board it</small>",
    3.5,
  );
}
// a hulk drifting: slowing, turning over, smoking
function hulkTick(e, dt) {
  e.vx *= 1 - dt * 0.3;
  e.vy *= 1 - dt * 0.3;
  e.vz *= 1 - dt * 0.3;
  e.x += e.vx * dt;
  e.y += e.vy * dt;
  e.z += e.vz * dt;
  e.B.f = rot3(e.B.f, e.B.u, e.spin[0] * dt);
  e.B.u = rot3(e.B.u, e.B.f, e.spin[1] * dt);
  squareUp(e.B);
  if (Math.random() < dt * 8) fxEmit("vent", e.x, e.y, e.z, e.vx * 0.9, e.vy * 0.9, e.vz * 0.9 + 0.5, 1.5); // smoke trailing off it
}
// in flight: a hulk close by, slow, and nothing else fighting you: the prompt to board. Returns true if it took the prompt
function boardPrompt(sp, key) {
  if (SF.foes.some(e => !e.dead)) return false;
  const h = SF.foes.find(e => e.hulk && !e.boarded && Math.hypot(e.x - SH.x, e.y - SH.y, e.z - SH.z) < BOARD.reach);
  if (!h) return false;
  if (sp > BOARD.slow) setPrompt("Slow down to board the cutter", null, key);
  else setPrompt("Board the cutter", () => dockStart("hulk", h, () => startBoarding(h)), key); // dock alongside first (17m)
  return true;
}
// across to the hulk: its level, its crew, you as you were
function startBoarding(h) {
  BD.hulk = h;
  BD.from = LEVEL.id;
  BD.keep = { ...S };
  MODE = "walk";
  setPrompt(null);
  $("stealth").style.display = "";
  useLevel(h.board);
  resetRoom(0);
  Object.assign(S, BD.keep);
  toast("You cut through its lock. Inside it's dark, red, and not empty.", 3.5);
}
// back through the lock to your runner: the deck you left is put back as it was set up, the fight stays won
function endBoarding() {
  const id = SF.on && SF.on.id,
    keep = { ...S };
  BD.hulk.boarded = true;
  useLevel(BD.from);
  resetRoom(SETUP_START);
  Object.assign(S, keep);
  if (id) SF.done[id] = true;
  BD.hulk = null;
  MODE = "ship";
  $("stealth").style.display = "none";
  SF.cam = null;
  toast("Back aboard the runner. Home's the dock.", 2.5);
}
// what the crew took: credits, seekers for your runner and a can of sealant, once per boarding level
function openStrongbox() {
  const b = LEVEL.strongbox;
  if (BD.looted[LEVEL.id]) return void toast("Empty. You already took it.", 1.2);
  BD.looted[LEVEL.id] = true;
  S.cr += b.cr || 0;
  SHIP_ST.seekers += b.seekers || 0;
  GEAR_ST.seal += b.seal || 0;
  sfx("tink");
  toast("The crew's take: " + (b.cr || 0) + " PC, " + (b.seekers || 0) + " seekers, " + (b.seal || 0) + " sealant", 3);
}
// a boarding level's lock back to the runner and its strongbox, as things to use
on("built", () => {
  const x = LEVEL.boardExit,
    b = LEVEL.strongbox;
  if (x)
    CUR.things.push({
      x: x.x,
      y: x.y,
      n: "The lock",
      a: () => (BD.hulk ? "back to your runner" : "sealed"),
      f: () => BD.hulk && endBoarding(),
    });
  if (b)
    CUR.things.push({ x: b.x, y: b.y, n: "Strongbox", a: () => (BD.looted[LEVEL.id] ? "empty" : "open it"), f: openStrongbox });
});

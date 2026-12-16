// ===== fixing your runner after a fight: on a spacewalk yourself, or paying the dock's crew =====
// Between flights the runner sits in the station's dock, nose out (SHIP.dock). On a spacewalk it's part of the hull
// (its boxes join EVA_BOXES, so you can bump into it and grab it), and every breach a fight left on it glows and
// sparks. Float up to one, press E (B on a pad) and hold still while you weld it: the bigger the breach, the longer
// (REPAIR.perDmg seconds a point). Drifting off stops the weld, and raiders don't wait for you to finish.
// Or pay the crew at the helm to do it all (REPAIR.cr power cells a point of damage), and restock seekers and chaff.
const REPAIR = { reach: 1.3, perDmg: 0.12, min: 1.5, cr: 0.25, seekerCr: 30, chaffCr: 8 };
const RW = { spot: null, t: 0, need: 0, at: null }; // the weld under way; at: where the runner holds station, off the dock
// where the runner sits for a spacewalk: in the dock, or out where it holds station (RW.at, set by a spacewalk from its
// own lock, 17-eva); either way facing +x
const dockedAt = () => RW.at || [SHIP.dock[0] - 2, SHIP.dock[1], SHIP.dock[2]];
// take the runner's boxes off the station (it's out flying)
function undockRunner() {
  for (let i = EVA_BOXES.length - 1; i >= 0; i--) if (EVA_BOXES[i].k === "runner") EVA_BOXES.splice(i, 1);
}
// put the runner's boxes on the station where it sits (they face +x, so they go on as they are), replacing the last ones
function dockRunner() {
  undockRunner();
  const p = dockedAt();
  for (const b of SHIPS.runner.boxes) {
    evaBox(p[0] + b[0], p[0] + b[1], p[1] + b[2], p[1] + b[3], p[2] + b[4], p[2] + b[5], b[6], "runner");
    const nb = EVA_BOXES[EVA_BOXES.length - 1];
    nb.faces = boxFaces(nb);
  }
}
// a breach's place in the world, with the runner in the dock
const spotAt = s => [dockedAt()[0] + s.v[0], dockedAt()[1] + s.v[1], dockedAt()[2] + s.v[2]];
// the breach nearest you, and how far
function nearestSpot() {
  let best = null,
    bd = 1e9;
  for (const s of SHIP_ST.spots) {
    const p = spotAt(s),
      d = Math.hypot(p[0] - ES.x, p[1] - ES.y, p[2] - ES.z);
    if (d < bd) [best, bd] = [s, d];
  }
  return best ? { s: best, d: bd } : null;
}
// out here: a breach in reach gets the prompt (before grabbing the hull). Returns true if it took the prompt
function repairPrompt(key) {
  if (RW.spot) {
    setPrompt("Welding... " + Math.round((RW.t / RW.need) * 100) + "% <small>(hold still)</small>", stopWeld, key);
    return true;
  }
  const n = nearestSpot();
  if (!n || n.d > REPAIR.reach) return false;
  setPrompt("Weld the breach <small>(" + Math.ceil(weldTime(n.s)) + " s)</small>", () => startWeld(n.s), key);
  return true;
}
const weldTime = s => Math.max(REPAIR.min, s.dmg * REPAIR.perDmg);
// start welding: you hang on to the runner while you work
function startWeld(s) {
  RW.spot = s;
  RW.t = 0;
  RW.need = weldTime(s);
  ES.vx = ES.vy = ES.vz = 0;
  sfx("clank", 0.4);
}
// stop welding
function stopWeld() {
  RW.spot = null;
}
// the weld: sparks and a hiss while you stay close; done, the breach is gone
function repairTick(dt) {
  const s = RW.spot;
  if (!s) return;
  const p = spotAt(s);
  if (Math.hypot(p[0] - ES.x, p[1] - ES.y, p[2] - ES.z) > REPAIR.reach + 0.3 || EF.breachT > 0) return stopWeld();
  RW.t += dt;
  if (Math.random() < dt * 30) sparkAt(...p, 2, Math.random() < 0.5 ? 28 : 19, 1.5, 0.4);
  if (Math.random() < dt * 4) sfx("tink", 0.3);
  if (RW.t < RW.need) return;
  SHIP_ST.spots = SHIP_ST.spots.filter(x => x !== s);
  RW.spot = null;
  sfx("clank", 0.6);
  toast(SHIP_ST.spots.length ? "Breach sealed · " + SHIP_ST.spots.length + " left" : "The runner's hull is whole again", 1.8);
}
// the breaches on the docked runner: torn plates glowing orange, sparking now and then; a marker on the nearest
function drawBreaches() {
  const halos = [],
    n = nearestSpot();
  for (const s of SHIP_ST.spots) {
    const p = spotAt(s),
      q = evaProj(...p);
    if (!q) continue;
    const r = Math.max(1, Math.round((0.12 * Math.min(3, 1 + s.dmg / 15) * EC.fv) / q[2]));
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y <= r * r && hsh(x + 9, y + 9, 991) < 0.7) px(q[0] + x, q[1] + y, shade(19, 0.2 + hsh(x, y, 992), x, y));
    if (Math.random() < FDT * 3) sparkAt(...p, 2, 19, 1, 0.4);
    if (q[2] < 25) halos.push({ x: q[0], y: q[1], z: 0, r: 4 * RS, i: 0.6, c: [255, 150, 60] });
    if (n && n.s === s && n.d > REPAIR.reach && q[2] < 60)
      for (let k = -2; k <= 2; k++) px(q[0] + k * RS, q[1] - r - 4 * RS + Math.abs(k) * RS, shade(19, 0, 0, 0));
  }
  return halos;
}
// the HUD line out here, when the runner needs work
const repairHud = () =>
  SHIP_ST.spots.length ? `<small>RUNNER: ${SHIP_ST.spots.length} BREACHES · HULL ${hullPct(shipHull())}</small><br>` : "";
// the dock's crew, at the helm: they patch every breach for credits
const crewCost = () => Math.max(1, Math.ceil((shipMax() - shipHull()) * REPAIR.cr));
// pay the dock's crew to patch every breach
function crewRepair() {
  if (!SHIP_ST.spots.length) return void toast("The runner needs nothing.", 1.4);
  if (S.cr < crewCost())
    return void toast(
      "The crew wants " + crewCost() + " PC. You have " + S.cr + ".<br><small>Or suit up and weld it yourself</small>",
      2.5,
    );
  S.cr -= crewCost();
  SHIP_ST.spots = [];
  sfx("clank");
  toast("The crew suits up and patches the runner.", 2);
}
// a level's helm gets the crew beside it, and the stall sells seekers and chaff for the runner
on("built", () => {
  const h = LEVEL.helm;
  if (!h) return;
  CUR.things.push({
    x: h.x - 1.2,
    y: h.y,
    n: "Dock crew",
    a: () =>
      SHIP_ST.spots.length
        ? "patch the runner's " + SHIP_ST.spots.length + " breaches for " + crewCost() + " PC"
        : "the runner is whole",
    f: crewRepair,
  });
});
SHOP.push(
  {
    n: "Seeker for the runner",
    cr: REPAIR.seekerCr,
    buy: () => SHIP_ST.seekers++,
    ok: () => SHIP_ST.seekers < SHIP.seekers,
  },
  {
    n: "Chaff for the runner",
    cr: REPAIR.chaffCr,
    buy: () => SHIP_ST.chaff++,
    ok: () => SHIP_ST.chaff < SHIP.chaff,
  },
);

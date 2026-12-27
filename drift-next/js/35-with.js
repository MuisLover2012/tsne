// ===== with: the man with the package comes along. He has told you so at his table (manReveal), gets up, and walks with you (33-mate) from the bar through
// the Well to the docks and aboard. A lock carries both of you over: he stands in the next place where he stood in this one =====
const WITH = { on: false, up: false, want: false };
const withMan = () => PEOPLE.find(p => p.id === "man");
const withIn = room => { const p = MATE.p; return !WITH.on || !p || p.hidden || !MATE.on || roomAt(p.pos[0], p.pos[1] + 1, p.pos[2]) === room; }; // prettier-ignore
// up from the table: he first, the package on his back (content/story.js), then you; from then on he walks with you
function withRise() {
  const m = withMan();
  WITH.on = true;
  WITH.up = false;
  worldAfter(3.6, questStand);
  if (!m || !m.sitting) return withJoin();
  MATE.p = m;
  MATE.n = 0;
  mateStep(true);
  delete SCENES.actors.man;
  manShoulders();
  worldAfter(5.4, () => PLACE.id === "bar" && bodyGaze(m.head, 1.4, 0.1, -0.2, 3)); // (up, and you look at him)
}
// he starts to walk with you from where he is (your steps since he got up are the way he takes)
function withJoin() {
  const m = withMan();
  if (!m) return;
  delete SCENES.actors.man;
  const n = MATE.n;
  mateStart(m, WITH_SHOWS[PLACE.id] ? WITH_SHOWS[PLACE.id]() : []);
  if (!WITH.up && n > 1) MATE.n = n;
  WITH.on = WITH.up = true;
}
// stand him there now, all of him
function withPut(m, x, z, yaw) {
  personPlace(m, x, z, yaw);
  m.pos[0] = x;
  m.pos[2] = z;
  personPose(m, 1 / 60);
}
// after a load: he stands behind you, or beside you where it is narrow
function withHere() {
  const m = withMan();
  Object.assign(WITH, { on: true, up: false, want: !m });
  if (!m || PLACE.id === "lane") return; // (a place just opened makes its people a tick later: withTick)
  m.hidden = m.sitting = false;
  m.sit = 0;
  delete SCENES.actors.man;
  for (const a of [Math.PI, 2.5, -2.5, 1.9, -1.9, 1.4, -1.4, 0.7, -0.7])
    for (const d of [1.1, 0.8]) {
      const x = BODY.x + Math.cos(BODY.yaw + a) * d, z = BODY.z + Math.sin(BODY.yaw + a) * d; // prettier-ignore
      if (!clearAt(x, z, 0.24) || !clearAt((x + BODY.x) / 2, (z + BODY.z) / 2, 0.15)) continue;
      withPut(m, x, z, BODY.yaw);
      return void withMeet(m);
    }
  withMeet(m);
}
const withMeet = () => ((WITH.up = true), PLACE.id !== "docks" && withJoin()); // (the docks have words of their own for him: docksMeet)
const WITH_SHOWS = {
  bar: () => [],
  well: () => STORY_SHOWS.well(), // (content/story.js)
};
// the change-over (17-world): what he was, just before, and then the same in the next place, `move` further on
function withLeave() {
  const m = MATE.p;
  if (!WITH.on || !MATE.on || !m || m.hidden) return null;
  return { x: m.pos[0], z: m.pos[2], yaw: m.yaw, stance: m.stance, trail: MATE.trail.slice(), n: MATE.n, side: MATE.side };
}
function withArrive(w, dx, dz) {
  const m = withMan();
  if (!w || !m) return;
  m.hidden = m.sitting = false;
  m.sit = 0;
  m.stance = w.stance;
  for (const i of [0, 1]) (armRest(m, i, 0.05), (m.arms[i].t = 1));
  delete SCENES.actors.man;
  withPut(m, w.x + dx, w.z + dz, w.yaw);
  withMeet(m);
  for (let i = 0; i < 60; i++) ((MATE.trail[i * 2] = w.trail[i * 2] + dx), (MATE.trail[i * 2 + 1] = w.trail[i * 2 + 1] + dz));
  MATE.n = w.n;
  MATE.side = w.side;
}
// every frame of the story. (in the docks and in the ship they move him themselves)
function withTick(dt) {
  if (!WITH.on) return;
  MATE.set.behind = LOCK.on ? 0.85 : 1.25; // (in a lock he comes close, so the door can shut)
  if (WITH.want) return void (withMan() && withHere());
  if (!WITH.up) return void mateStep(false);
  if (PLACE.id !== "docks" && PLACE.id !== "lane") mateTick(dt);
}
// what you do now: the two at the docks' door have to be got past, one way or another
const withLine = () =>
  PLACE.id === "docks" ? "Your ship is at Berth 4. Bring him aboard"
  : PLACE.id === "well" && !fact("walk.check") && BODY.x > 15 && BODY.y < 1 ? "Get past the two guards: pay, talk, or slip by when they look away"
  : "Walk with him to your ship: the docks are behind the orange door in the Well"; // prettier-ignore
// where the way to the ship leads on from here
const withWay = () => {
  const D = PLACE.doors || {}, at = d => d && [d.at[0], 1.3, d.at[2]]; // prettier-ignore
  if (PLACE.id === "bar") return at(BODY.z > 9.2 ? D.stair : D.street);
  const lock = PLACE.id === "well" && roomAt(BODY.x, BODY.y + 1, BODY.z); // prettier-ignore
  if (lock && lock.name === "lock") return at(D.quay); // (between the two doors: the far one)
  if (PLACE.id === "well") return BODY.z > 9 && BODY.x < 5.8 ? [5.8, 1.4, 1.7] : at(D.dock);
  return PLACE.id === "docks" ? [-3.3, 1.2, 2.3] : null;
};

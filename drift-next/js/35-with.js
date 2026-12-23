// ===== with: the man with the package comes along. He tells you so at his table, gets up, and walks with you (33-mate) from the bar through
// the Well to the docks and aboard. A lock carries both of you over: he stands in the next place where he stood in this one =====
const WITH = { on: false, up: false, want: false, told: false };
const withMan = () => PEOPLE.find(p => p.id === "man");
const withIn = room => { const p = MATE.p; return !WITH.on || !p || p.hidden || !MATE.on || roomAt(p.pos[0], p.pos[1] + 1, p.pos[2]) === room; }; // prettier-ignore
// what he says when you have sat down; then he is with you
function withTalk() {
  const m = withMan(),
    P = MINDS.keep.parcel,
    go = [["All right. Where to?", "where"], ["Hob said a package. Not a man", "job"]],
    start = P === "yours" ? "robbed" : P === "given" ? "given" : "hello"; // prettier-ignore
  WITH.told = false;
  if (!m) return void (WITH.told = true);
  personLook(m, "you");
  talkOpen(m, {
    start,
    nodes: {
      hello: { say: ["You're Hob's runner. Sit. Don't look at the door.", "You carry it. But where it goes, I go."], opts: go },
      given: { say: ["You have it already. Good.", "Then we leave now. Both of us."], opts: go },
      robbed: { say: ["You took it off my table.", "Keep it. You're quick, and I need quick. But where it goes, I go."], opts: go },
      job: { say: ["Hob doesn't know. They count the people in here now, not the tables."], next: "where" },
      where: { say: ["The docks. Berth 4. She's old, and she's ours.", "Walk. Don't run."] },
    },
  }, () => {
    personLook(m, null);
    if (!parcelGone()) parcelTake("given");
    WITH.told = true;
  }); // prettier-ignore
}
// up from the table, both of you; from then on he walks with you
function withRise() {
  const m = withMan();
  WITH.on = true;
  WITH.up = false;
  questStand();
  if (!m || !m.sitting) return withJoin();
  MATE.p = m;
  MATE.n = 0;
  mateStep(true);
  const s = PLACE.story.man.seat;
  delete SCENES.actors.man;
  actorRun("man", [["wait", 0.9], ["set", "leanWant", 0], ["all", ["rest", 0, 0.6], ["rest", 1, 0.6]], ["stand"], ["look", "you"], ["walk", [[s.x + 0.36, s.z + 0.95]], 0.9, null], ["call", () => withJoin()]]); // prettier-ignore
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
  well: () => [
    { at: [9, 1.7], r: 3, say: "Past the stalls. Under the terrace.", secs: 2.6 },
    { at: [23, -2.6], r: 3.5, see: [32, 1.4, -3.15], say: "That door. It goes to the docks.", secs: 3 },
  ],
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
// where the way to the ship leads on from here
const withWay = () => {
  const D = PLACE.doors || {}, at = d => d && [d.at[0], 1.3, d.at[2]]; // prettier-ignore
  if (PLACE.id === "bar") return at(BODY.z > 9.2 ? D.stair : D.street);
  if (PLACE.id === "well") return BODY.z > 9 && BODY.x < 5.8 ? [5.8, 1.4, 1.7] : at(D.dock);
  return PLACE.id === "docks" ? [-3.3, 1.2, 2.3] : null;
};

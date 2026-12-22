// ===== the man in the cloak at the Dry Cell: he is not there when you come down; he comes, and waits for you to speak (the intro, 18u) =====
// The bar says when (event `barman` { how }): "wait" (you turned the game down and sat), "won", "lost", "out" (as you step back into the
// bar), "gun" (the moment the back room's door opens). His scene (content/life/dry-cell-meet.js, built here for where you are) is his body
// until your talk is over; his person of the level (`stranger`: the talk, the compass, the walk) is hidden meanwhile at the same spot, so
// nothing pops when the two swap. He says one line and waits as long as you like (never a talk that opens by itself). When your talk is
// over (introMet) the gate `tuck` opens: he takes the package under his cloak and is the person again.
const MEET = {
  scene: "manin",
  who: "man",
  ring: [8, 5.5], // the counter's middle
  counter: 1.16, // where he stands at it, from its middle
  stool: 1.28, // where the stools stand
  stools: [-2.356, -1.571, 1.571], // their angles (the west one is Orrin's)
  old: { x: 8.79, y: 6.29, fa: -2.356 }, // where he stood in saves made before he came and went
  after: null, // what to do once the tuck has finished (the walk to the docks)
  line: { wait: "Thirty-one.", won: null, lost: null, out: null, gun: null }, // said as he gets to you (null: INTRO_DATA.meet.line)
  sat: 0, // the stand-in for the seats: how long you have stood by a stool
};
const meetScene = () => (LEVEL.meet ? lifeOf(MEET.scene) : null);
// is the scene his body now (he has come and you have not set off, or the tuck is still playing)?
function meetActing() {
  const L = meetScene();
  return !!L && !!INTRO.come && INTRO.on && INTRO.step >= 5 && L.state !== "done";
}
// where the man is as a person now
function meetPerson() {
  return LEVEL.meet ? personById(LEVEL.meet.who) : null;
}
// a place round the counter at the angle t, r cells from its middle
const meetAt = (t, r) => ({ x: +(MEET.ring[0] + Math.cos(t) * r).toFixed(3), y: +(MEET.ring[1] + Math.sin(t) * r).toFixed(3) });
// where he is to stand: beside you if you are at the counter, else at the counter's near side
function meetSpot(how) {
  if (how === "gun") return { x: 5.55, y: 2.75, fa: PI / 2, z: 0.35, pkg: [5.45, 3.0], table: true };
  if (how !== "wait") return meetCounter(-0.05);
  const dx = P.x - MEET.ring[0],
    dy = P.y - MEET.ring[1],
    you = Math.atan2(dy, dx);
  if (Math.hypot(dx, dy) > 1.75) return meetCounter(Math.atan2(6.29 - 5.5, 8.79 - 8));
  return meetCounter(you + 0.55 * (Math.sin(you) < 0 ? -1 : 1)); // the side of you he comes from (the door is west)
}
function meetCounter(t) {
  const p = meetAt(t, MEET.counter),
    k = meetAt(t, 0.9);
  return { ...p, fa: +angDiff(0, t + PI).toFixed(3), z: 0.5, pkg: [k.x, k.y] };
}
// build his scene for INTRO.come at INTRO.spot, in place of the one the room was made with
function meetBuild() {
  const kind = INTRO.come === "gun" || INTRO.come === "wait" ? INTRO.come : "inside",
    L = meetScene();
  addLifeScene(MEET_SCENES[kind](INTRO.spot));
  const N = lifeEntry(L);
  Object.assign(N, { key: INTRO.come, held: true }); // held: he does not wait for someone in his way (you, sat where he passes)
  LIFE.list[LIFE.list.indexOf(L)] = N;
  return N;
}
// he has been there a while (a load, a room made again): his hand is on the package already
function meetSettle(L) {
  const g = L.gates.find(q => q.name === "tuck");
  for (const q of L.gates) if (q !== g) q.open = true;
  L.state = "run";
  L.hidden = false;
  L.t = g.t0;
  INTRO.arrived = true;
}
// the bar says he is to come
on("barman", ({ how }) => {
  if (!INTRO.on || INTRO.come || INTRO.met || INTRO.step !== 5 || !meetScene()) return;
  INTRO.come = how;
  INTRO.spot = meetSpot(how);
  INTRO.arrived = false;
  meetBuild();
  lifeStart(MEET.scene);
  const st = meetPerson();
  if (st) st.hidden = true;
});
// he stands there: one line (and then he waits)
on("lifeat", d => {
  if (d.scene !== MEET.scene || d.name !== "tuck" || INTRO.arrived || !INTRO.come) return;
  INTRO.arrived = true;
  const L = meetScene(),
    line = MEET.line[INTRO.come] || INTRO_DATA.meet.line[INTRO.come];
  if (line) bark(Object.assign(lifeSpeaker(L, MEET.who), lifeWhere(L, MEET.who, L.t)), line, 1.2);
});
// each frame: the scene shows and the person hides while he is its; after a load it is built again and put where it was
function meetSync(dt) {
  let L = meetScene();
  const st = meetPerson();
  if (!L || !st) return;
  if (!meetActing()) {
    L.hidden = true;
    if (INTRO.on && !INTRO.come && INTRO.step >= 3 && INTRO.step <= 5) st.hidden = true;
    return;
  }
  if (L.key !== INTRO.come) L = meetBuild();
  if (L.state === "wait") meetSettle(L);
  L.hidden = false;
  st.hidden = true;
  if (INTRO.met && !MEET.after) {
    // loaded in the middle of the tuck: it is over
    L.t = L.dur;
    L.state = "done";
    st.hidden = false;
    return;
  }
  const q = lifeWhere(L, MEET.who, L.t);
  Object.assign(st, { x: q.x, y: q.y, fa: q.fa }); // (the talk, the compass and E find him where the scene has him)
  const out = L.gates.find(g => g.name === "out");
  if (out && out.there && !out.open && (out.wait += dt || 0) > 6) lifeGo(L.id, "out"); // (in the back room's door: not for long)
}
on("tick", d => meetSync(d.dt));
// until the bar has seats (18wd), standing by a free stool for a while does for sitting on one
on("tick", d => {
  if (typeof seatSit === "function" || !INTRO.on || INTRO.come || INTRO.step !== 5 || LEVEL.id !== "dry-cell") return;
  const by = MEET.stools.some(t => Math.hypot(P.x - meetAt(t, MEET.stool).x, P.y - meetAt(t, MEET.stool).y) < 0.8);
  MEET.sat = by ? MEET.sat + d.dt : 0;
  if (MEET.sat > 8) emit("barman", { how: "wait" });
});
on("reset", () => (MEET.sat = 0));
// E near him: "Talk to ..."
on("prompt", A => {
  const st = meetPerson(),
    L = meetScene();
  if (!st || !L || !meetActing() || !INTRO.arrived || TALK.p || INTRO.lock || CUT.on || DEAL.id) return;
  const dx = st.x - P.x,
    dy = st.y - P.y,
    d = Math.hypot(dx, dy) || 0.01;
  if (d > 1.6 || (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d < 0.5) return;
  A.t = "Talk to " + st.name;
  A.cb = () => meetTalk(st);
});
// start his talk (he turns head and chest to you, as anyone in a life scene does)
function meetTalk(st) {
  const L = meetScene();
  if (L && meetActing()) chatWith(st, L, MEET.who, true);
  startTalk(st, "hello");
}
// the talk is over: he takes the package under his cloak (the scene's gate opens), and `after` runs when he has done it.
// False: no scene to play (nothing to wait for)
function meetTuck(after) {
  const L = meetScene();
  if (!L || !meetActing()) return false;
  MEET.after = after;
  if (L.state === "wait") meetSettle(L);
  for (const g of L.gates) if (g.name !== "tuck") g.open = true;
  L.t = Math.max(L.t, L.gates.find(g => g.name === "tuck").t0);
  lifeGo(L.id, "tuck");
  return true;
}
on("lifedone", d => {
  if (!d || d.name !== MEET.scene || !MEET.after) return;
  const st = meetPerson(),
    f = MEET.after;
  MEET.after = null;
  if (st) {
    // the same tick the scene's man hides: he is the person again, where the scene left him
    const e = actorAt(meetScene().sc, MEET.who, meetScene().dur);
    Object.assign(st, { x: e.x, y: e.y, fa: e.fa, hidden: false });
  }
  f();
});

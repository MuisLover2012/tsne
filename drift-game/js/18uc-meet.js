// ===== staging the meeting at the bar: he is busy when you find him, the package, the tuck (the intro, 18u) =====
// Rules for introducing a person: heard before seen, met in the middle of their own business, a reason on both sides, a small test
// before trust, a trace after. This file is the second one for the man in the cloak. Until you have talked with him, the life scene
// `barbusy` (content/life/dry-cell-meet.js) plays him: he stands at the counter with his hand on the brown package, a runner is
// turned away (you hear it as you come in), and he waits at the scene's gate `tuck`. His own person of the level (`stranger`,
// whose talk and walk are everything else) is hidden meanwhile, at the same spot in the same coat, so nothing pops when the two swap.
// When your talk is over (introMet) the gate opens: he takes the package under his cloak, the scene ends and he is the person again.
const MEET = {
  scene: "barbusy",
  who: "man",
  near: [3.0, 6.5, 2.4], // you come in from the vestibule: the scene starts
  hear: 2.5, // the runner who passes you this close says his line, low
  pass: [13.2, 21.3], // the scene's seconds in which the runner is crossing the room
  turnK: 3, // how fast the runner's head turns to you, per second
  after: null, // what to do once the tuck has finished (the walk to the docks)
  said: false,
  look: 0,
};
// the scene that stands in for the man, if there is one in this level
const meetScene = () => (LEVEL.meet ? lifeOf(MEET.scene) : null);
// is the scene his body now (the meeting is ahead, or the tuck is still playing)?
function meetActing() {
  const L = meetScene();
  return !!L && INTRO.on && INTRO.step >= 5 && L.state !== "done";
}
// the runner has gone from the room (the scene says so, 'busyfree': the world waits while you talk, so he must be gone first): he is free to talk
const meetFree = L => !!INTRO.busy || L.state === "done";
// put the scene at its gate: the runner gone, the man at the counter with his hand on the package
function meetSettle(L) {
  const g = L.gates[0];
  L.state = "run";
  L.near = null;
  L.t = g.t0;
  INTRO.busy = true;
}
// a room just made: the runner has not passed anyone yet, and the scene may not start before meetSync has said whether it should
on("reset", () => {
  MEET.said = false;
  MEET.look = 0;
  const L = meetScene();
  if (L) L.near = null;
});
on("busyfree", () => (INTRO.busy = true));
// where the man is as a person now (the talk, the compass and the guide use him; he stands where the scene's man does)
function meetPerson() {
  return LEVEL.meet ? personById(LEVEL.meet.who) : null;
}
// each frame while the meeting is ahead: the scene shows and the person hides, the scene may start only when the meeting is
// still ahead (the sidearm not asked for yet), and after a load it picks up where it was
function meetSync() {
  const L = meetScene(),
    st = meetPerson();
  if (!L || !st) return;
  if (!meetActing()) return void (L.hidden = true);
  L.hidden = false;
  st.hidden = true;
  if (INTRO.met && !MEET.after) {
    // loaded in the middle of the tuck: it is over
    L.t = L.dur;
    L.state = "done";
    st.hidden = false;
    return;
  }
  if (L.state === "wait") {
    MEET.said = false;
    L.near = MEET.near;
    if (INTRO.busy || questOf(GUN).at || INTRO.met) meetSettle(L);
  }
  if (L.state === "run" && !MEET.said) meetPass(L);
}
on("tick", meetSync);
// the runner as he crosses the room: within `hear` cells of you he turns his head to you and says it low
function meetPass(L) {
  if (L.t < MEET.pass[0] || L.t > MEET.pass[1] || L.sc.cast.rn === undefined) return;
  const q = lifeWhere(L, "rn", L.t);
  if (Math.hypot(q.x - P.x, q.y - P.y) > MEET.hear) return;
  MEET.said = true;
  MEET.look = TIME;
  bark(Object.assign(lifeSpeaker(L, "rn"), q), INTRO_DATA.meet.busyHint, 1);
}
// the runner's head follows you while he says it (the same turn the chat uses, 18w)
on("tick", () => {
  const L = meetScene();
  if (!L || !MEET.look) return;
  const k = clamp((TIME - MEET.look) * MEET.turnK, 0, 1) * clamp(1 - (TIME - MEET.look - 1.6) * MEET.turnK, 0, 1);
  if (k <= 0 && TIME - MEET.look > 1) return void ((MEET.look = 0), (ACT.turnTo = null));
  ACT.turnTo = { sc: L.sc, id: "rn", x: P.x, y: P.y, z: EYE, k };
});
// E near him: "Talk to ..." or, while the runner is at the counter, his "Wait."
on("prompt", A => {
  const st = meetPerson(),
    L = meetScene();
  if (!st || !L || !meetActing() || TALK.p || INTRO.lock || CUT.on) return;
  const dx = st.x - P.x,
    dy = st.y - P.y,
    d = Math.hypot(dx, dy) || 0.01;
  if (d > 1.6 || (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d < 0.5) return;
  A.t = "Talk to " + st.name;
  A.cb = () => meetTalk(st);
});
// start his talk (he turns head and chest to you, as anyone in a life scene does), or "Wait." while he is busy
function meetTalk(st) {
  const L = meetScene();
  if (!L || !meetActing()) return startTalk(st, "hello");
  if (!meetFree(L))
    return void bark(Object.assign(lifeSpeaker(L, MEET.who), lifeWhere(L, MEET.who, L.t)), INTRO_DATA.meet.busy, 1.2);
  Object.assign(CHAT, { sp: st, sc: L.sc, id: MEET.who, t0: TIME, t1: 0, fa: st.fa, still: true });
  startTalk(st, "hello");
}
// the talk is over: he takes the package under his cloak (the scene's gate opens), and `after` runs when he has done it.
// False: no scene to play (nothing to wait for)
function meetTuck(after) {
  const L = meetScene();
  if (!L || !meetActing()) return false;
  MEET.after = after;
  if (L.state === "wait") meetSettle(L);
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

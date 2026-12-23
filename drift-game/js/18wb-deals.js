// ===== deals: what you settle with someone, played out in the world with your own hands (the side jobs, content/quests/*.js) =====
// A talk (18w) is where you choose; what you chose then happens in a life scene of its own, with you in control: cells laid in a palm, a
// gun taken off a ledge, a card turned. addDeal(scene, { from, gates, asks, rest, done }) says what goes with the scene (content/life/*.js,
// `event: scene, story: true` on its addLife entry); dealPlay(scene) starts it, from an answer of a talk that ends there
// ([answer, null, () => dealPlay("pawnbuy")]).
//   from    the looped scene (or scenes) it takes over from: hidden while it plays, back at its start when it is over. The script begins
//           with the same people (same cast ids, places, facing, pose) and ends as `from` begins; small differences are eased (lifeHop).
//   gates   { gate name: f } what the opening of a gate does to the story: cells, a quest's step. By the gate's name your hands work it:
//             take-ID       someone holds it out, or it lies there: E takes it (18v). ID: an item of the cast, hidden 0.01 s after the gate
//             give-ID[-ID]  your hands bring it by themselves, as you said they would; the script shows it 0.01 s after the gate. Up to two
//             anything else what you may do there: `asks`
//   asks    { gate name: [{ t, at, hands, with, on }] }: t the prompt, at the thing or person (cast id, or [x, y, z]) you must look at (the
//           nearest to the middle of your view wins), hands a move of HANDS (13s) that goes there, with what is in your hand, on() at its
//           touch: it may start another deal, that goes on from here (its script begins as this one stands). Without `on` the gate opens.
//           when(L): offered only while it says so (L: the deal's scene, for its clock). In a looped scene, `loop` stands for a gate: its
//           asks are offered all the while it goes round, and only an `on` ends it
//   rest()  what comes of it when you never get to an ask (you leave the room)
//   done()  when the scene has run out
// Leave the room in the middle and what was agreed is done at once (dealRush); so it is where the scene is not in the level (tests).
const DEALS = {}, // by scene
  DEAL = { id: null, did: [] }; // the one that plays, and the gates that have been opened
const DEALING = { near: 1.35, aim: 0.42 }; // how near you must be for a gate, and how far off the middle of your view a thing may be
function addDeal(id, def) {
  DEALS[id] = { gates: {}, asks: {}, from: [], ...def, id };
}
// the looped scenes a deal stands in for
const dealFrom = D => [].concat(D.from).map(lifeOf).filter(Boolean);
// walking out of the room: introGo (18u, loaded after this) keeps your things as they were as it began, so what was agreed has to be
// done before it looks, not at the room's reset
let dealDoor = false;
function dealHookDoor() {
  if (dealDoor || typeof introGo !== "function") return;
  dealDoor = true;
  const go = introGo;
  introGo = id => {
    if (DEAL.id) dealRush();
    go(id);
  };
}
// play a deal; from another deal's `asks` it goes on from there
function dealPlay(id) {
  dealHookDoor();
  const L = lifeOf(id),
    old = DEAL.id && DEALS[DEAL.id],
    from = [].concat(DEALS[id].from);
  let was = DEAL.id && lifeOf(DEAL.id);
  // someone else's still waits: what was agreed there is done, and they go back to what they were doing
  if (was && from.length && !from.some(q => [].concat(old.from).includes(q))) {
    dealRush();
    dealBack(was, old);
    was = null;
  }
  if (DEAL.id && !was) dealRush();
  Object.assign(DEAL, { id, did: [] });
  if (!L) return dealRush();
  lifeStart(id);
  for (const F of was ? [was] : dealFrom(DEALS[id])) {
    F.hidden = true;
    lifeHop(F, L);
  }
  if (was) was.state = "done";
}
// all that is left of it, at once: the gates not yet opened, then its end
function dealRush() {
  const D = DEALS[DEAL.id],
    did = DEAL.did;
  DEAL.id = null;
  if (!D) return;
  for (const g in D.gates) if (!did.includes(g)) D.gates[g]();
  if (D.rest) D.rest();
  if (D.done) D.done();
}
// a scene takes over the bodies of another (or jumps to another moment of its own): they ease from how they stood. Same cast ids
function lifeHop(A, B) {
  for (const id of B.sc.order) {
    const a = A.sc.actors[id],
      b = B.sc.actors[id];
    if (!a || !a.actLast || b.item || b.prop) continue;
    b.hop = { t0: TIME, act: a.actLast.act };
    if (a !== b) b.actLast = a.actLast;
  }
  if (A !== B) B.sc.idle = A.t + (A.sc.idle || 0) - B.t; // (their breathing goes on)
}
on("lifegate", ({ scene, name }) => {
  if (scene !== DEAL.id) return;
  DEAL.did.push(name);
  const f = DEALS[scene].gates[name];
  if (f) f();
});
// it has run out: the people go back to what they were doing
on("lifedone", d => {
  if (!d || d.name !== DEAL.id) return;
  const L = lifeOf(d.name),
    D = DEALS[d.name];
  DEAL.id = null;
  if (D.done) D.done();
  dealBack(L, D);
});
// the deal's scene `L` goes, and the looped scenes it stood in for start over
function dealBack(L, D) {
  L.hidden = true;
  for (const F of dealFrom(D)) {
    if (!lifeWhen(F)) continue;
    F.hidden = false;
    F.t = 0;
    lifeHop(L, F);
  }
}
// the gate the deal waits at
function dealGate() {
  const L = DEAL.id && lifeOf(DEAL.id),
    g =
      L &&
      L.state === "run" &&
      (L.gates.find(q => q.there && !q.open) || (L.loop && DEALS[DEAL.id].asks.loop && { name: "loop" }));
  return g ? { L, g, D: DEALS[DEAL.id] } : null;
}
// where something of the scene is now: [x, y, z, facing]
function dealAt(L, at) {
  if (Array.isArray(at)) return at;
  const q = actorAt(L.sc, at, L.t);
  return [q.x, q.y, q.z || 0, q.fa];
}
// how far off the middle of your view a point is (0: right in it), or null when it is behind you or out of reach
function dealAim([x, y, z]) {
  const [f, r, u] = viewPoint(x, y, z); // (13s)
  return f < 0.05 || Math.hypot(x - P.x, y - P.y) > DEALING.near ? null : Math.hypot(r, u) / f;
}
// your hands bring what you said you would, once you are near
on("tick", () => {
  const W = !handing() && !HANDOVER.on && dealGate();
  if (!W || !W.g.name.startsWith("give-")) return;
  const ids = W.g.name.slice(5).split("-"),
    at = () => {
      const all = ids.map(id => dealAt(W.L, id));
      return [0, 1, 2].map(i => all.reduce((s, q) => s + q[i], 0) / all.length).concat(all[0][3]);
    },
    [x, y] = at();
  if (Math.hypot(x - P.x, y - P.y) < DEALING.near)
    handGive(
      ids.map(id => W.L.sc.actors[id].name),
      at,
      () => DEAL.id === W.L.id && lifeGo(W.L.id, W.g.name),
    );
});
// what you may do at this gate: of the things there, the one you look at
on("prompt", A => {
  if (TALK.p || handing()) return;
  const W = dealGate(),
    asks = W && W.D.asks[W.g.name];
  if (!asks) return;
  let best = null,
    off = DEALING.aim;
  for (const q of asks) {
    if (q.when && !q.when(W.L)) continue;
    const k = dealAim(dealAt(W.L, q.at));
    if (k !== null && k < off) ((off = k), (best = q));
  }
  if (!best) return;
  const go = () => {
    if (DEAL.id !== W.L.id) return; // (you left the room meanwhile: it has been settled)
    if (best.on) best.on();
    else lifeGo(W.L.id, W.g.name);
  };
  A.t = best.t;
  A.cb = () => (best.hands ? handDo(best.hands, () => dealAt(W.L, best.at), go, best.with || []) : go());
});
// ---- who is about: a scene with `when: () => true or false` on its addLife entry is only there while that holds (someone who left, or
// sits somewhere else after a job). It changes as a room is made or loaded, and otherwise only where you don't see it
const lifeWhen = L => !L.when || !!L.when();
function whenSync(all) {
  for (const L of LIFE.list) {
    if (!L.when || DEAL.id === L.id || (DEAL.id && [].concat(DEALS[DEAL.id].from).includes(L.id))) continue;
    if (L.hidden === !lifeWhen(L)) continue;
    const seen = L.sc.order.some(id =>
      ((q = actorAt(L.sc, id, L.t)) => voxSeen(q.x, q.y, 0.5) && Math.hypot(q.x - P.x, q.y - P.y) < 20)(),
    );
    if (all || !seen) L.hidden = !lifeWhen(L);
  }
}
let whenAt = 0;
on("tick", () => {
  if (Math.abs(TIME - whenAt) < 0.5) return;
  whenAt = TIME;
  whenSync(false);
});
on("reset", () => {
  if (DEAL.id) dealRush();
  whenSync(true);
});
on("load", () => {
  if (DEAL.id) dealRush(); // (saved in the middle of one: done now that everything is back, cells and quests)
  whenSync(true);
});
on("newgame", () => (DEAL.id = null));
// saved in the middle of one: what was agreed is done as you load ("load", above)
saveable(
  "deals",
  () => ({ id: DEAL.id, did: [...DEAL.did] }),
  d => {
    Object.assign(DEAL, { id: null, did: [] }, d);
  },
);

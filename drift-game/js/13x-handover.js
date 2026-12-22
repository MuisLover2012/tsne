// ===== handing things over: your own hands give and take, in first person =====
// handGive(things, at, done): your hands come up with the things, go to the place `at` in the world and leave them there (someone's
// palm, a counter). handTake(things, at, done): they go there empty and bring them in. things: names of HELD (13s), the first in your
// right hand, a second in your left; the same names are things people hold in scenes (STAGE_ITEMS, 18r). at(): [x, y, z, facing], where
// the first thing's foot is, asked every frame. done() runs at the touch: whoever shows the things in the world hides them or puts
// them there at that moment, so they are never seen twice or not at all.
// Further off than an arm's reach you step up to it, unless you walk yourself; walk off, and the deal is done without your hands.
// handShow(done): you draw your sidearm, turn it over for them to look at, and put it away; done() once they have seen it.
const HANDOVER = {
  on: null, // { kind, things, at, done, wait, touched }
  reach: 0.48, // cells from your eye to the thing, at most, before a hand goes out (an arm and a lean)
  across: 0.55, // (a move of your own, handDo, reaches over a table: what stands between you keeps you further off)
  pace: 1.5, // how fast you step up to it, cells a second, and for how long at most
  patience: 1.4,
  far: 0.95, // further off than this at the end of it: no hands, it is just done
  apart: 0.075, // two things: how far each is from the middle of them
  lie: 0, // how the thing lies in the world, turned from how it lies in your hand (therePoint)
};
// your hands bring something: true until it has changed hands (a talk's next line and the scenes' next part wait for it, 13k, 18v)
const handing = () => !!HANDOVER.on && !HANDOVER.on.touched;
// your sidearm is out only to be looked at
const showing = () => !!HANDOVER.on && HANDOVER.on.kind === "show";
const handGive = (things, at, done) => handStart("give", things, at, done);
const handTake = (things, at, done) => handStart("take", things, at, done);
// handDo(name, at, done, things): any other move of HANDS that goes to a place (a card turned, a wrist lifted); done() at its `touch`
const handDo = (name, at, done, things = []) => {
  handStart("do", things, at, done);
  HANDOVER.on.name = name;
};
const handShow = done => handStart("show", [], null, done);
// begin one: whatever your hands were doing is done with first
function handStart(kind, things, at, done) {
  if (HANDOVER.on) handTouch();
  HANDOVER.on = { kind, things, at, done, wait: 0, touched: false, away: !S.armed };
  if (kind === "show") S.armed = true;
  setPrompt(null);
}
// the thing changes hands
function handTouch() {
  const G = HANDOVER.on;
  if (!G || G.touched) return;
  G.touched = true;
  if (G.done) G.done();
}
// each frame: step up to it, then the hands' move (HANDS.give, HANDS.take), the touch, and it is over
function handoverTick(dt) {
  const G = HANDOVER.on;
  if (!G) return;
  if (G.move) {
    const T = HS.timed,
      k = T && T.name === G.move.name ? (TIME - T.t0) / T.dur : 1; // (your hands had something else to do: it is over)
    if (k >= G.move.touch) handTouch();
    if (k < 1) return;
    if (showing() && G.away) S.armed = false;
    HANDOVER.on = null;
    return;
  }
  if (showing()) {
    if (P.gun < 1 && (G.wait += dt) < HANDOVER.patience) return; // out it comes first
    G.move = { ...HANDS.show, name: "show" };
    return handsPlay("show");
  }
  const [x, y] = G.at(),
    dx = x - P.x,
    dy = y - P.y,
    d = Math.hypot(dx, dy);
  if (d <= (G.kind === "do" ? HANDOVER.across : HANDOVER.reach) || (G.wait += dt) > HANDOVER.patience) {
    if (d > HANDOVER.far || P.down > 0 || P.drag || P.vault) return (handTouch(), void (HANDOVER.on = null));
    const name = G.name || G.kind + (P.gun > 0 ? "Left" : G.things.length > 1 ? "Two" : "");
    G.move = { ...HANDS[name], name };
    handsPlay(name, G.things);
    return;
  }
  P.nudge = [(dx / d) * HANDOVER.pace, (dy / d) * HANDOVER.pace]; // (13a moveTick: only while you don't walk yourself)
}
on("tick", d => handoverTick(d.dt));
on("reset", () => ((HANDOVER.on = null), (P.nudge = null)));
// the place your hand goes to, seen from your eye (voxels: forward, right, up; viewPoint, 13s): the middle of the thing, never further than an arm goes
function therePoint(side) {
  const G = HANDOVER.on;
  if (!G || !G.at) return [100, side * 20, -50];
  const i = G.things.length > 1 && side < 0 ? 1 : 0,
    [x, y, z, fa = P.a] = G.at(),
    held = G.things[i],
    [f, r0, u] = viewPoint(x, y, z + (held ? heldThing(held).Z * HVOX * 0.5 : 0)),
    r = r0 + (G.things.length > 1 ? side * HANDOVER.apart : 0),
    k = Math.min(1, 0.5 / Math.hypot(f, r, u)),
    a = angDiff(P.a, fa) + ((held && HELD[held][3]) || 0) + Math.PI / 2;
  HANDOVER.lie = (((a % Math.PI) + Math.PI) % Math.PI) - Math.PI / 2; // (a stack looks the same from behind: a quarter turn at most)
  return [Math.max(0.12, f * k) / HVOX, (r * k) / HVOX, (u * k) / HVOX];
}
// how the thing in your hand is turned at time t of the move: straight in the hand, but as it lies in the world where it changes hands
function thingLie(t) {
  const G = HANDOVER.on,
    { touch } = (G && G.move) || HANDS.take,
    k = G && G.kind === "give" ? (t - touch + 0.24) / 0.2 : 1 - (t - touch - 0.05) / 0.2;
  return HANDOVER.lie * smooth01(k);
}

// ===== boarded: your ship lies on their deck, and they come for the man =====
// The lines have pulled her down (17o). What follows is one life scene, ambush-blast (content/life/ambush.js; every time and place the game
// itself needs is in AMBUSH_DATA.blast), played round you while you keep the controls. AMBU.hold says what has you for the moment, its phase:
//   seat   in your seat as the emergency light comes on: look round, out through the glass at their deck (17p, 17s); E or any step gets you up
//   rise   getting up
//   free   on your feet. He goes aft to the gear closet: hide in it (E), or do not, and the charge finds you in the open
//   in     stepping into the closet; hid: in it, looking out through the louvres. Look about, lean in to them (forward), step out when you like (E)
//   step   stepping out. While they are aboard they see you, and it ends as if you had never hidden
//   flat   knocked down: black, and you come to when they have gone
// When the scene is over the four who stayed are the level's guards. From the closet you can take one who stands with his back to it.
const HOLD_TICK = {
  seat: ambSeatTick,
  rise: ambRiseTick,
  free: ambFreeTick,
  in: ambHideTick,
  hid: ambHideTick,
  step: ambStepTick,
  flat: ambFlatTick,
};
// the runner lies on their deck: you are in your seat, and the boarding goes on round you
function ambBlast() {
  const B = AMBUSH_DATA.blast,
    look = BRG.on && SH.view === "cockpit" ? [angDiff(0, P.a), P.pitch] : [0, 0]; // you go on looking where you looked
  AMBU.stage = 1;
  SF.on = null;
  SF.foes = [];
  MODE = "walk";
  $("stealth").style.display = "";
  ambGo(AMBUSH_DATA.ship.level);
  ENEMIES = [];
  AMBU.hold = { phase: "seat", lean: 0, jolts: 0, black: 0 };
  [P.x, P.y] = B.seat;
  [P.a, P.pitch] = look;
  P.cr = B.seatCr;
  S.armed = false; // no gun in your hands at the helm
  P.gun = P.ads = 0;
  BIG.crew = { list: B.deck, scene: "ambush-blast" }; // their people come over the deck (17s)
  lifeStart("ambush-blast");
  P.shake = 0.5;
}
// each frame of it: what has you, what you see and hear, and what shakes the ship
function ambHoldTick(dt) {
  const B = AMBUSH_DATA.blast,
    H = AMBU.hold,
    L = lifeOf("ambush-blast"),
    t = L ? L.t : 0;
  if (!L) return ambHoldOff();
  document.body.classList.toggle("hid", H.phase === "hid"); // the prompt out of the picture (css)
  P.unseen = 2; // the boarders of the scene act on their own: nothing sees you until the guards take over
  P.held = false;
  H.dark = 0;
  H.sound = ambBangDim(t - B.bang);
  HOLD_TICK[H.phase](H, L, t, dt);
  if (AMBU.hold !== H) return;
  for (; H.jolts < B.jolts.length && t >= B.jolts[H.jolts][0]; H.jolts++) {
    const [at, k, hid] = B.jolts[H.jolts];
    if (t < at + 0.5 && (!hid || H.phase === "hid")) ((P.shake = Math.max(P.shake, k)), rumble(180, k, k * 0.6));
    if (hid && H.phase === "hid") H.rattle = TIME;
  }
  SOUND_DIM = H.sound;
  if (H.dark !== H.black) introFade((H.black = H.dark));
  if (t >= B.bang && !H.cut) ((H.cut = true), (lifeSpeaker(L, "man").barkT = 0)); // the charge cuts his words off
  if (L.state === "done" && !H.over) ambHoldOver(H);
}
// how far sounds are down just after the charge goes: in, held, out
function ambBangDim(u) {
  const D = AMBUSH_DATA.blast.dimBang;
  return u < 0 ? 1 : 1 - (1 - D.to) * clamp(Math.min(u / D.in, (D.in + D.hold + D.out - u) / D.out, 1), 0, 1);
}
// in your seat: your head is your own, and any step gets you out of it
function ambSeatTick(H, L, t) {
  const B = AMBUSH_DATA.blast,
    [f, s] = moveInput();
  [P.x, P.y] = B.seat;
  P.vx = P.vy = 0;
  P.cr = B.seatCr;
  P.crT = false;
  P.fov = BRIDGE.zoom[0];
  P.a = clamp(angDiff(0, P.a), -BRIDGE.head[0], BRIDGE.head[0]);
  P.pitch = clamp(P.pitch, BRIDGE.head[2], BRIDGE.head[1]);
  if (t >= B.up && Math.hypot(f, s) > 0.5) ambUp(H);
}
// up out of the seat
const ambUp = H => Object.assign(H, { phase: "rise", t0: TIME });
// getting up: you come to stand behind the seat
function ambRiseTick(H) {
  const { seat, seatCr, rise } = AMBUSH_DATA.blast,
    k = smooth01((TIME - H.t0) / rise.over);
  P.x = seat[0] + (rise.to[0] - seat[0]) * k;
  P.y = seat[1] + (rise.to[1] - seat[1]) * k;
  P.vx = P.vy = 0;
  P.cr = seatCr * (1 - k);
  P.fov = BRIDGE.zoom[0] + (1 - BRIDGE.zoom[0]) * k;
  P.held = true;
  if (k >= 1) H.phase = "free";
}
// on your feet: the hint to hide, and his orders while the scene waits for you; the charge finds you in the open
function ambFreeTick(H, L, t) {
  const B = AMBUSH_DATA.blast,
    closed = L.gates.some(g => !g.open && t >= g.t0);
  if (t >= B.hint[0] && !H.hint) ((H.hint = true), toast(B.hint[1], 4));
  if (closed && TIME - (H.nag || 0) >= B.nagEvery) {
    const sp = lifeSpeaker(L, "man");
    Object.assign(sp, lifeWhere(L, "man", t));
    H.nag = TIME;
    H.nags = (H.nags || 0) + 1;
    bark(sp, B.nag[(H.nags - 1) % B.nag.length], 1);
  }
  if (t >= B.bang && L.state !== "done") ambFlat(H);
}
// E at the closet: you step in, the door swings shut over you and the louvres close over the view; the scene runs on
function ambHide() {
  const B = AMBUSH_DATA.blast,
    H = AMBU.hold,
    L = lifeOf("ambush-blast");
  Object.assign(H, { phase: "in", t0: TIME, from: [P.x, P.y, P.a], lean: 0 });
  sfx("door", 0.6, { pos: [B.closet.x, B.closet.y] });
  lifeGo("ambush-blast", "hide");
  L.closet = 1;
}
// stepping in, then standing in there: the door, the louvres, where you may look, and how far you lean in to them
function ambHideTick(H, L, t, dt) {
  const B = AMBUSH_DATA.blast,
    k = H.phase === "in" ? clamp((TIME - H.t0) / B.inOver, 0, 1) : 1,
    e = smooth01(k),
    [fx, fy, fa] = H.from || B.spot,
    [sx, sy, sa] = B.spot,
    pit = B.look.pitch;
  L.closet = 1 - e; // the door swings shut as you go in
  L.sc.slats = clamp((k - B.slatFrom) / (1 - B.slatFrom), 0, 1);
  L.sc.rattle = Math.exp(-(TIME - (H.rattle || -9)) * 5);
  P.vx = P.vy = 0;
  P.cr = 0;
  P.crT = false;
  if (H.phase === "in") {
    P.x = fx + (sx - fx) * e;
    P.y = fy + (sy - fy) * e;
    P.a = fa + angDiff(fa, sa) * e;
    P.pitch += (B.look.rest - P.pitch) * Math.min(1, dt * 5);
    P.held = true;
    if (k >= 1) ((H.phase = "hid"), sfx("clank", 0.35, { pos: [B.closet.x, B.closet.y] }));
    return;
  }
  H.lean += ((moveInput()[0] > 0.3 ? 1 : 0) - H.lean) * Math.min(1, dt * 7);
  L.sc.slatsNear = H.lean;
  P.x = sx + Math.cos(sa) * B.look.lean * H.lean;
  P.y = sy + Math.sin(sa) * B.look.lean * H.lean;
  P.fovK = 1 + B.look.zoom * L.sc.slats * (1 + H.lean);
  P.a = sa + clamp(angDiff(sa, P.a), -B.look.yaw, B.look.yaw);
  P.pitch = clamp(P.pitch, pit[0], pit[1]);
  // his face at the louvres: lean in then, and he finds your eyes behind them
  const near = t >= B.peer[0] && t < B.peer[1] && H.lean > 0.5;
  H.peered = near ? (H.peered || 0) + dt : 0;
  if (H.peered > B.peer[2]) ambSeen(H, L);
}
// can you get out of the closet now: not while he lies against the door
const ambShut = t => t >= AMBUSH_DATA.blast.blocked[0] && t < AMBUSH_DATA.blast.blocked[1];
// stepping out: the louvres open, the door swings wide as you push it, you stand in front of the closet, and whoever is aboard sees you
function ambStepTick(H, L, t) {
  const B = AMBUSH_DATA.blast,
    k = clamp((TIME - H.t0) / B.step.over, 0, 1),
    e = smooth01(k),
    [fx, fy, fa] = B.spot,
    [ox, oy, oa] = B.step.out;
  L.sc.slats = 1 - clamp(k / 0.4, 0, 1);
  P.fovK = 1 + B.look.zoom * L.sc.slats;
  L.closet = clamp((k - 0.2) / 0.6, 0, 1);
  P.x = fx + (ox - fx) * e;
  P.y = fy + (oy - fy) * e;
  P.a = fa + angDiff(fa, oa) * e;
  P.vx = P.vy = 0;
  P.held = true;
  if (k < 1) return;
  if (t >= B.bang && L.state !== "done") return ambSeen(H, L);
  if (H.over) return ambHoldOff();
  H.phase = "free";
  delete L.closet;
}
// they have seen you: one calls out, and that is the last you hear
function ambSeen(H, L) {
  const B = AMBUSH_DATA.blast,
    who = B.seen.who
      .map(id => ({ id, ...lifeWhere(L, id, L.t) }))
      .sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
  bark(Object.assign(lifeSpeaker(L, who.id), who, { id: L.id + "." + who.id }), B.seen.say, 1);
  sfx("shot", 1, { pos: [who.x, who.y] });
  ambFlat(H);
}
// knocked flat: black, and the scene runs on without you
function ambFlat(H) {
  Object.assign(H, { phase: "flat", t0: TIME, from: [P.x, P.y, P.a], jumped: false });
  P.shake = 0.9;
  hurtYou(AMBUSH_DATA.blast.hurt, "blast");
}
// the picture goes black, the sound with it; after `hold` s the scene is run on to its last moments, and you come to in the cockpit, where they
// dragged you out of the way, the picture and the sound back over `back` s, then up on your feet
function ambFlatTick(H, L) {
  const F = AMBUSH_DATA.blast.flat,
    u = TIME - H.t0,
    back = smooth01((u - F.hold) / F.back),
    up = smooth01((u - F.hold - F.back * 0.5) / F.up);
  if (u >= F.hold && !H.jumped) {
    H.jumped = true;
    H.from = F.at;
    L.t = Math.max(L.t, L.dur - F.tail); // what they did meanwhile you never saw
    L.sc.slats = L.sc.slatsNear = 0;
    L.closet = 0;
    P.fovK = 1;
    toast(F.say, 4);
  }
  [P.x, P.y, P.a] = H.from;
  P.vx = P.vy = 0;
  P.held = true;
  P.cr = 0.9 * (1 - up);
  P.rollKick = 10 * (1 - back) * Math.min(1, u * 4);
  H.dark = Math.min(1, u / F.in) * (1 - back);
  H.sound = 1 - H.dark * 0.9;
  if (H.over && up >= 1) ambHoldOff();
}
// the scene is over: the four who stayed are the level's guards. In the closet you stay where you are until you step out
function ambHoldOver(H) {
  H.over = true;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  ambOnShip();
  if (H.phase === "free") ambHoldOff();
}
// nothing holds you any more
function ambHoldOff() {
  const L = lifeOf("ambush-blast");
  AMBU.hold = BIG.crew = null;
  document.body.classList.remove("hid");
  P.held = false;
  P.unseen = P.jz = P.rollKick = 0;
  P.fovK = 1;
  SOUND_DIM = 1;
  introFade(0);
  if (!L) return;
  L.sc.slats = L.sc.slatsNear = L.sc.rattle = 0;
  delete L.closet;
}
// one of them within reach of the closet with his back to it, once the scene is over
const ambPrey = () =>
  ENEMIES.find(
    e => !e.dead && !e.held && !e.heavy && Math.hypot(e.x - P.x, e.y - P.y) < AMBUSH_DATA.blast.grab.reach && unaware(e),
  );
// out of the closet and onto his back, all at once: the choke (13l)
function ambPounce(e) {
  const L = lifeOf("ambush-blast"),
    a = Math.atan2(e.y - P.y, e.x - P.x);
  ambHoldOff();
  L.sc.closets = { ...(L.sc.closets || {}), closet: 1 };
  [P.x, P.y, P.a] = [e.x - Math.cos(a) * AMBUSH_DATA.blast.grab.at, e.y - Math.sin(a) * AMBUSH_DATA.blast.grab.at, a];
  sfx("door", 0.8, { pos: [P.x, P.y] });
  struggleStart(e, true);
}
// E: up out of the seat, into the closet once he has sent you there (and before the charge), out of it again, or onto the one in front of it
on("prompt", d => {
  const H = AMBU.hold,
    B = AMBUSH_DATA.blast,
    L = H && lifeOf("ambush-blast");
  if (!L) return;
  const offer = (t, cb) => ((d.t = t), (d.cb = cb));
  if (H.phase === "seat" && L.t >= B.closet.from) offer("stand up", () => ambUp(H));
  else if (
    H.phase === "free" &&
    Math.hypot(P.x - B.closet.x, P.y - B.closet.y) < B.closet.reach &&
    L.t >= B.closet.from &&
    L.t < B.bang
  )
    offer(B.closet.a, ambHide);
  else if (H.phase === "hid" && !ambShut(L.t)) {
    const e = H.over && ambPrey();
    if (e) offer(B.grab.a, () => ambPounce(e));
    else offer(B.step.a, () => Object.assign(H, { phase: "step", t0: TIME }));
  }
});
// the same, put at once: you are in the closet with the scene over (index.html#ambush=ship)
function ambInCloset() {
  const B = AMBUSH_DATA.blast,
    L = lifeOf("ambush-blast");
  L.state = "done";
  L.t = L.dur;
  L.hidden = false;
  AMBU.hold = { phase: "hid", over: true, lean: 0, jolts: B.jolts.length, black: 0 };
  [P.x, P.y, P.a] = B.spot;
}

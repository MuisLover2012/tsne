// ===== asked: a press a moment too early still counts. What your body and your hands were asked for and could not do yet, done as soon as they can =====
// One wish for the body (dodge, leap) and one for the hands (a gun, a full one); the newest wins. Only "not yet" is remembered, never "you can't" (no
// breath, not learned). Forgotten by a menu, a talk, a thing your hand goes to, a fall, and when a place opens. (Shooting has its own: GUN.asked, 21)
const EARLY = { body: "", bodyT: 0, f: 0, s: 0, hand: "", handT: 0 };
const ASK_TIME = 0.15; // how long the body remembers, in your own seconds; the hands remember until the gun you were taking is up
function askDrop() {
  EARLY.body = EARLY.hand = "";
}
// may anything be asked of you now?
const askFree = () => PLAYING && FIGHT.on && !FIGHT.down && !HUD.menu && !TALK.on && !BODY.pose && !ACT;
// could you dodge, or leap, this very moment?
function askReady(what) {
  const M = MOVE;
  if (what === "leap") return BODY.ground && !(M.kind === "dodge" && M.t < 0.1);
  if (M.kind === "dodge" || M.rest > 0) return false;
  return BODY.ground || (skill("airstep") && M.airLeft > 0 && !(M.kind === "airdodge" && M.t < 0.12));
}
// "dodge" or "leap", pressed: now, or as soon as it can be
function askBody(what) {
  EARLY.body = "";
  const did = what === "dodge" ? moveDodge() : moveLeap();
  if (!did && askFree() && !GRAB.f && !askReady(what)) ((EARLY.body = what), (EARLY.bodyT = ASK_TIME), (EARLY.f = INPUT.f), (EARLY.s = INPUT.s));
  return did;
}
// your hands: the gun you choose, or "load": now, or when the one you are taking is in them
function askHand(what) {
  EARLY.hand = "";
  if (what !== "load" && !(GUNS[what] && GUN.have.includes(what))) return;
  if (GUN.state !== "swap" || !askFree()) return void (what === "load" ? gunReload() : gunTake(what));
  if (what !== GUN.next) ((EARLY.hand = what), (EARLY.handT = 0.7));
}
// the gun that will be in your hands when all is done that you asked for
const askGun = () => (GUNS[EARLY.hand] ? EARLY.hand : GUN.next || GUN.id);
// every frame of a fight, before your guns. dt: your own time
function askTick(dt) {
  const A = EARLY;
  if (!A.body && !A.hand) return;
  if (!askFree()) return askDrop();
  if (A.body) {
    if (askReady(A.body)) {
      const what = A.body, f = INPUT.f, s = INPUT.s; // prettier-ignore
      A.body = "";
      if (!f && !s) ((INPUT.f = A.f), (INPUT.s = A.s)); // (the way you pressed, if you press none now)
      what === "dodge" ? moveDodge() : moveLeap();
      INPUT.f = f;
      INPUT.s = s;
    } else if ((A.bodyT -= dt) <= 0) A.body = "";
  }
  if (A.hand) {
    if (GUN.state !== "swap") {
      const what = A.hand;
      A.hand = "";
      what === "load" ? gunReload() : gunTake(what);
    } else if ((A.handT -= dt) <= 0) A.hand = "";
  }
}

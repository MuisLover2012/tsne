// ===== seats: any stool or chair the level lists is yours to sit on. E on it; E or your walking keys get you up =====
// A level writes `seats: [{ id, x, y, fa, h }]`: the seat's middle, the way you face on it and its top's height (a cell is 2.25 m).
// Sat, you look about and lean as ever, your eye low on the seat, and you do not walk. seatSit(id) / seatUp() from code; SEAT.on is
// the id you sit on or null; events `sit` and `stand` { id }. A scene that wants you to stay sets SEAT.quiet (no "Get up" on E: only
// your walking keys, or the answer of a talk). The words stand only just after you sit, and while you look down.
const SEAT = { on: null, s: null, k: 0, from: null, quiet: false, was: 0 };
// eye over the seat, seconds to sit down, how near E finds a seat; "Get up" stands this long after you sit, or while you look down
const SEATED = { eye: 0.31, over: 0.55, reach: 1.0, push: 0.6, settle: 0.4, hint: 3.6, down: -55 };
const seatDef = id => (LEVEL.seats || []).find(s => s.id === id);
// is somebody of the room sitting there already?
function seatTaken(s) {
  return LIFE.list.some(
    L =>
      !L.hidden &&
      L.sc.order.some(id => {
        const a = L.sc.actors[id];
        if (a.prop || a.item || a.ship) return false;
        const q = actorAt(L.sc, id, L.t);
        return q.vis && Math.hypot(q.x - s.x, q.y - s.y) < 0.2;
      }),
  );
}
// sit down on seat `id` of this level (at once: with no movement, for a load)
function seatSit(id, at) {
  const s = seatDef(id);
  if (!s) return false;
  if (SEAT.on) seatDrop();
  Object.assign(SEAT, { on: id, s, k: at ? 1 : 0, was: 0, quiet: false, from: { x: P.x, y: P.y, a: P.a, pitch: P.pitch } });
  P.vx = P.vy = P.spd = P.cr = 0;
  P.crT = false;
  setPrompt(null);
  if (!at) sfx("rustle", 0.5);
  emit("sit", { id });
  return true;
}
// get up: back to where you stood as you sat down
function seatUp() {
  const id = SEAT.on;
  if (!id) return false;
  seatDrop();
  sfx("rustle", 0.5);
  emit("stand", { id });
  return true;
}
// off the seat, no sound and no word (a room made anew)
function seatDrop() {
  if (!SEAT.on) return;
  const F = SEAT.from;
  SEAT.on = SEAT.s = null;
  SEAT.quiet = false;
  SEAT.rise = { t: TIME, x: P.x, y: P.y, jz: P.jz, to: F };
  P.jz = P.jv = 0;
}
// a frame on a seat: you ease onto it and stay; pushing to walk gets you up
function seatMove(dt) {
  const s = SEAT.s,
    F = SEAT.from,
    [f, side] = moveInput();
  leanTick(dt);
  P.nudge = P.dodgeReq = null;
  P.vx = P.vy = P.spd = P.jv = P.cr = 0;
  P.run = P.crun = false;
  SEAT.was += dt;
  SEAT.k = Math.min(1, SEAT.k + dt / SEATED.over);
  const k = smooth01(SEAT.k);
  P.x = F.x + (s.x - F.x) * k;
  P.y = F.y + (s.y - F.y) * k;
  P.jz = (s.h + SEATED.eye - EYE) * k;
  if (SEAT.k < 1 && s.fa !== undefined) {
    P.a += angDiff(P.a, s.fa) * Math.min(1, dt * 7);
    P.pitch += (-8 - P.pitch) * Math.min(1, dt * 6);
  }
  P.ex = P.x + P.leanOff * -Math.sin(P.a);
  P.ey = P.y + P.leanOff * Math.cos(P.a);
  if (SEAT.was > SEATED.settle && Math.hypot(f, side) > SEATED.push) seatUp();
}
// getting up: your eye and body come back over half a second (your walking is yours at once)
function seatRise() {
  const R = SEAT.rise;
  if (!R) return;
  const k = smooth01((TIME - R.t) / SEATED.over);
  P.jz = R.jz * (1 - k);
  if (k >= 1) SEAT.rise = null;
}
const seatMoveBase = moveTick;
moveTick = dt => {
  if (SEAT.on) return seatMove(dt);
  const R = SEAT.rise;
  if (R && R.to) {
    // off the chair and back to the floor you came from (a seat stands in furniture: from it your body would be stuck)
    const k = smooth01((TIME - R.t) / SEATED.over);
    P.x = R.x + (R.to.x - R.x) * k;
    P.y = R.y + (R.to.y - R.y) * k;
    if (k >= 1) R.to = null;
  } else seatMoveBase(dt);
  seatRise();
};
// the seat you look at, near enough, and free
function seatFind() {
  const c = Math.cos(P.a),
    sn = Math.sin(P.a);
  let best = null,
    bd = 0.8;
  for (const s of LEVEL.seats || []) {
    const dx = s.x - P.x,
      dy = s.y - P.y,
      d = Math.hypot(dx, dy) || 0.01,
      face = (dx * c + dy * sn) / d;
    if (d < SEATED.reach && face > bd && !seatTaken(s)) ((bd = face), (best = s));
  }
  return best;
}
// E: sit, or get up, when nothing else wants it
on("prompt", A => {
  if (CUT.on || INTRO.lock || (TALK.p && SEAT.on)) return;
  if (SEAT.on) {
    if (A.t) return;
    const asked = SEAT.was < SEATED.hint || P.pitch < SEATED.down; // (else it would hang over the table all the while)
    if (!SEAT.quiet && SEAT.k >= 1 && asked) ((A.t = "Get up"), (A.cb = seatUp));
    return;
  }
  const s = seatFind();
  // a seat right under you comes before talking to somebody further off (the keeper across his counter)
  const f = CHAT.near,
    far = f && A.t === "Talk to " + lifeSpeaker(f.L, f.id).name && Math.hypot(f.q.x - P.x, f.q.y - P.y);
  if (s && (!A.t || far > Math.hypot(s.x - P.x, s.y - P.y) + 0.2)) ((A.t = "Sit"), (A.cb = () => seatSit(s.id)));
});
on("reset", () => {
  seatDrop();
  SEAT.rise = null;
  P.jz = 0;
});
saveable(
  "seats",
  () => ({ on: SEAT.on, from: SEAT.on && SEAT.from }),
  d => {
    if (d && d.on && seatDef(d.on)) {
      Object.assign(P, { x: d.from.x, y: d.from.y });
      seatSit(d.on, true);
      SEAT.from = d.from;
    }
  },
);

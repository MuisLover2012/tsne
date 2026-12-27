// ===== morning: before the maker you lean on your sink, before the small glass full of steam. You may look round; you put the old radio on,
// the glass clears, you stand up and turn to the tall mirror =====
// WHO.page "radio" (36-who). WHO.morning: { since: seconds since the press (-1: not yet), ax, ay: how far you have turned your head, x, y: what it shows }.
// radioDress moves the radio's key, needle and lamp after RADIO.on (36b), in the maker and in play
const MORNING = {
  neck: [12.78, 1.3, 10.86], tilt: 0.66, pitch: -0.43, fov: 1.21, tallFov: 1.5, tallYaw: 0.22,
  hands: { 1: [12.366, 0.873, 10.665], "-1": [12.366, 0.873, 11.055] }, // the middle of each wrist end of the palm, over the basin's front rim
  reach: 0.55, hold: 0.22, clear: [1.2, 3.2], free: 4, stand: [4.35, 5.65], tube: 4.3, end: 5.75, lost: -1e9, drag: null,
}; // prettier-ignore
const DIAL = { k: 0, a: -0.9, v: 0, hit: -9, t: 0 };
// how far between a and b, starting and stopping softly
const morningPart = (t, a, b) => smooth(clamp((t - a) / (b - a), 0, 1));
// a head turned x of at most lim: free most of the way, then softly stopped
const morningSoft = (x, lim) => (Math.abs(x) < lim * 0.7 ? x : Math.sign(x) * lim * (0.7 + 0.3 * Math.tanh((Math.abs(x) - lim * 0.7) / (lim * 0.3))));
// your hand over the rim of the basin: the palm on it, the fingers down inside, the thumb down outside
function morningGrip(s) {
  const at = MORNING.hands[s],
    F = FORMS.rim,
    n = [0, 1, 0];
  return { at, n, form: "rim", carved: "rim", pose: { f: handFrame(at, vec.unit([-1, -0.06, 0]), n), curl: F.curl, thumb: F.thumb, at, n } };
}
// start the moment: your hands on the sink, steam in the small glass, the room dark but for the bulb over you
function morningBegin() {
  WHO.morning = { since: -1, rate: 1, down: false, ax: 0, ay: 0, x: 0, y: 0 };
  WHO.page = "radio";
  Object.assign(DIAL, { k: 0, a: -0.9, v: 0, hit: -9 });
  BODY.lean = { N: [...MORNING.neck], U: [-Math.sin(MORNING.tilt), Math.cos(MORNING.tilt), 0], yaw: Math.PI, w: 1 };
  for (const s of [-1, 1]) {
    handTouch(s, morningGrip(s), 0.1);
    Object.assign(HANDS.arms[s], { k: 1, from: null });
  }
  morningDress(0);
  whoPage();
  lockTake();
}
// the room and the glass, k of the way from the dark morning (0) to how they always are (1); clear: how far the steam has gone; tube: over the tall mirror
function morningDress(k, clear = k, tube = k) {
  const M = spot("mirror"),
    R = spot("radio");
  if (!R.glass || !R.dim) return;
  R.glass.mist = clear >= 1 ? 0 : 1;
  R.glass.clear = clear;
  M.lamp.on = tube;
  M.lamp.face && (M.lamp.face.glow = 0.4 * tube);
  for (const l of [M.lamp, ...R.dim, R.bulb]) l.full ??= l.fill;
  M.lamp.fill = M.lamp.full * lerp(0.02, 1, k);
  for (const l of R.dim) {
    l.on = lerp(0.05, 1, k);
    l.fill = l.full * lerp(0.03, 1, k);
    l.face && (l.face.glow = 0.3 * l.on);
  }
  R.bulb.on = lerp(2.3, 1, k); // (the one lamp over you, hard on your face)
  R.bulb.fill = R.bulb.full * lerp(0.3, 1, k);
}
// leaving, whichever way: the glass and the lamps as they always are, your body your own again, and the radio as it is now
function morningEnd() {
  if (WHO.morning) {
    morningDress(1);
    for (const s of [-1, 1]) handFree(s, 0.4);
    WHO.morning = null;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  BODY.lean = null;
  BODY.stepping = false;
  radioDress(9);
}
// is the radio somewhere in your picture?
function morningSees() {
  const s = hudSpot(spot("radio").at, 0, WHO_CAM);
  return !!s && s[0] > 0 && s[0] < innerWidth && s[1] > 0 && s[1] < innerHeight;
}
// the key: the first press sends your right hand to it (only while you can see it), a second one hurries the rest along
function morningPress() {
  const m = WHO.morning,
    R = spot("radio");
  if (!m || WHO.page !== "radio") return;
  if (m.since >= 0) return void (m.hurry = true);
  if (!morningSees()) return;
  m.since = 0;
  const b = document.querySelector("#who .press");
  if (b) b.classList.add("gone");
  handTouch(1, { at: () => [R.keyMover.at[0] + 0.0224, R.key[1], R.key[2]], n: R.n, form: "press" }, MORNING.reach);
}
// turn your head by so many radians (mouse, finger, stick), until your hand is on its way
function morningLook(x, y) {
  const m = WHO.morning;
  if (!m || m.since >= 0) return;
  m.ax = clamp(m.ax + x, -2.4, 2.4);
  m.ay = clamp(m.ay + (SET.flip ? y : -y), -1.4, 1.7);
}
// Escape while the mouse is held only lets go of it (some browsers hand on that key too)
function morningFree() {
  if (document.pointerLockElement) return (document.exitPointerLock(), true);
  return performance.now() - MORNING.lost < 250;
}
// one frame of the moment, over the maker's own camera C and your body: returns the time your hands go on by
function morningFrame(C, dt, M) {
  const m = WHO.morning,
    R = spot("radio"),
    b = BODY,
    L = b.lean,
    tall = innerWidth < innerHeight;
  m.rate = lerp(m.rate, m.hurry ? 4 : 1, 1 - Math.exp(-7 * dt));
  const step = dt * m.rate;
  if (m.since >= 0) m.since += step;
  const t = Math.max(0, m.since),
    h = HANDS.arms[1];
  // your finger meets the key: it goes down, and the song starts that very moment; then your hand goes back to the rim
  if (m.since >= 0 && !m.down && h.k >= 1) {
    m.down = true;
    m.at = t;
    DIAL.hit = time;
    radioPlay();
  }
  if (m.down && !m.back && t > m.at + MORNING.hold) ((m.back = true), handTouch(1, morningGrip(1), MORNING.reach));
  if (!m.freed && t >= MORNING.free) ((m.freed = true), handFree(-1, 0.55), handFree(1, 0.55));
  // your head: where you turned it; at the press your eyes go to the radio and back to the glass
  const soft = 1 - Math.exp(-22 * dt),
    go = morningPart(t, 0, 0.45) * (1 - morningPart(t, 0.95, 1.65)),
    mine = 1 - morningPart(t, 0, 0.45);
  m.x = lerp(m.x, morningSoft(m.ax, 1.75), soft);
  m.y = lerp(m.y, m.ay < 0 ? morningSoft(m.ay, 0.95) : morningSoft(m.ay, 1.25), soft);
  const tall0 = WALK.eye - 1.66,
    N = L.N;
  N[0] = MORNING.neck[0] - 0.05 * go;
  N[1] = MORNING.neck[1] + tall0 * 0.4 - 0.02 * go;
  N[2] = MORNING.neck[2] - 0.04 * go;
  let yaw = Math.PI + (tall ? MORNING.tallYaw : 0) + m.x * mine,
    pitch = MORNING.pitch + m.y * mine;
  yaw = lerp(yaw, Math.PI + (tall ? 0.52 : 0.42), go);
  pitch = lerp(pitch, -0.6, go);
  L.yaw = Math.PI + clamp(m.x * mine * 0.15, -0.22, 0.22);
  // your eyes, ahead of and over your neck; your head turns on it
  const fwd = 0.1 + 0.06 * (1 - Math.cos(Math.min(0, pitch))),
    breath = Math.sin(time * 1.35) * 0.0025,
    eye = [
      N[0] + Math.cos(yaw) * fwd,
      N[1] + 0.14 + breath + 0.035 * (1 - Math.cos(yaw - Math.PI)) - 0.04 * (1 - Math.cos(Math.min(0, pitch))),
      N[2] + Math.sin(yaw) * fwd,
    ];
  // then you stand up and step back, and turn to the tall mirror
  const w = 1 - morningPart(t, ...MORNING.stand); // (1: at the sink, 0: the maker's own view)
  L.w = 1 - morningPart(t, MORNING.stand[0] - 0.05, MORNING.stand[1] - 0.35);
  for (let i = 0; i < 3; i++) C.eye[i] = lerp(C.eye[i], eye[i], w);
  C.yaw += turnTo(C.yaw, yaw) * w;
  C.pitch = lerp(C.pitch, pitch, w);
  C.fov = lerp(C.fov, tall ? MORNING.tallFov : MORNING.fov, w);
  // your feet: back from the sink while you lean, and with you when you step away
  const feet = N[0] - L.U[0] * TRUNK_LONG() - 0.1,
    x = lerp(b.x, feet, w),
    z = lerp(b.z, MORNING.neck[2], w),
    last = m.last || [x, z],
    vx = dt > 0 ? (x - last[0]) / dt : 0,
    vz = dt > 0 ? (z - last[1]) / dt : 0,
    moved = len2(x - last[0], z - last[1]);
  m.last = [x, z];
  m.pace = lerp(m.pace || 0, Math.min(1, len2(vx, vz) / WALK.speed), 1 - Math.exp(-9 * dt));
  m.step = (m.step || 0) + moved / bodyStride(m.pace, 0);
  b.y = PLACE.ground ? PLACE.ground(x, z) : 0;
  b.yaw = b.hip = Math.PI + turnTo(Math.PI, b.yaw) * (1 - w);
  Object.assign(b, { x, z, vx, vz, pace: m.pace, step: m.step, old: [x, b.y, z], still: false, ground: true, stepping: t > MORNING.stand[0] });
  bodySee(1);
  SELF.look.yaw += turnTo(SELF.look.yaw, yaw) * w;
  SELF.look.pitch = lerp(SELF.look.pitch, pitch * 0.55, w);
  SELF.gaze[0] = lerp(SELF.gaze[0], clamp(m.x * mine * 1.5, -1, 1), w);
  SELF.gaze[1] = lerp(SELF.gaze[1], 0.6, w);
  // the tube over the tall mirror catches, stutters and holds; the small glass clears from the middle outward
  const u = t - MORNING.tube,
    tube = u < 0 ? 0 : u < 0.08 ? 0.7 : u < 0.22 ? 0.08 : u < 0.3 ? 0.55 : u < 0.46 ? 0.15 : Math.min(1, 0.5 + (u - 0.46) * 1.6);
  if (u >= 0 && !m.buzz) ((m.buzz = true), typeof lampBuzz === "function" && callSafe("lampBuzz", lampBuzz, M.lamp, "catch"));
  morningDress(morningPart(t, MORNING.tube - 0.1, MORNING.end), morningPart(t, ...MORNING.clear), tube);
  if (t > MORNING.end - 0.2 && document.pointerLockElement) document.exitPointerLock(); // (the panel wants a free mouse)
  if (t >= MORNING.end) {
    morningEnd();
    whoGo("look");
    document.getElementById("who").classList.add("arrive");
  }
  return step;
}
// the one thing to do, written like the game's own prompt
function morningPage(e) {
  const key = hudKey();
  e.innerHTML = `<button class="press${key ? "" : " touch"}">${key ? `<b>${key}</b>` : ""}Play the radio</button>`;
}
// keep the prompt over the radio while you can see it
function morningPrompt() {
  const e = document.querySelector("#who .press");
  if (!e) return;
  e.classList.toggle("away", !morningSees());
  const s = hudSpot(spot("radio").at, 0.15, WHO_CAM);
  if (!s) return;
  const w = e.offsetWidth / 2 + 10;
  e.style.left = clamp(s[0], w, innerWidth - w) + "px";
  e.style.top = clamp(s[1], e.offsetHeight + 10, innerHeight - 10) + "px";
}
// a press of the mouse or a finger that did not drag: on the prompt or the radio itself; with the mouse held, anywhere while you see the radio
function morningTap(ev) {
  const m = WHO.morning;
  if (m.since >= 0 || document.pointerLockElement) return morningPress();
  const R = spot("radio"),
    s = hudSpot(R.at, 0, WHO_CAM),
    near = s && len2(ev.clientX - s[0], ev.clientY - s[1]) < (innerHeight / 2 / Math.tan(WHO_CAM.fov / 2) / s[2]) * 0.16;
  if (near || (ev.target.closest && ev.target.closest(".press"))) return morningPress();
  if (ev.pointerType === "mouse") ((PLAYWITH.now = "keys"), lockTake()); // (a click takes the mouse again)
}
// are you standing at the sink, as far as mouse and finger go?
const morningOn = () => WHO.on && WHO.page === "radio" && !!WHO.morning;
addEventListener("mousemove", ev => {
  if (!morningOn() || !document.pointerLockElement || performance.now() - (PLAYWITH.locked || 0) < 200) return;
  if (Math.abs(ev.movementX) > 400 || Math.abs(ev.movementY) > 400) return;
  morningLook(ev.movementX * 0.0021 * SET.look, ev.movementY * 0.0021 * SET.look);
});
addEventListener("pointerdown", ev => morningOn() && (MORNING.drag = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, far: 0 }));
addEventListener("pointermove", ev => {
  const d = MORNING.drag;
  if (!d || d.id !== ev.pointerId || !morningOn() || document.pointerLockElement) return;
  const dx = ev.clientX - d.x,
    dy = ev.clientY - d.y;
  d.far += Math.abs(dx) + Math.abs(dy);
  Object.assign(d, { x: ev.clientX, y: ev.clientY });
  if (d.far > 8) morningLook(dx * 0.0048 * SET.look, dy * 0.0048 * SET.look);
});
addEventListener("pointerup", ev => {
  const d = MORNING.drag;
  MORNING.drag = null;
  if (d && d.id === ev.pointerId && d.far <= 8 && morningOn()) morningTap(ev);
});
addEventListener("pointercancel", () => (MORNING.drag = null));
document.addEventListener("pointerlockchange", () => !document.pointerLockElement && morningOn() && (MORNING.lost = performance.now()));
// the radio's key, needle and dial after what it is doing (RADIO.on): every frame, in the maker and in play
function radioDress(dt) {
  const R = spot("radio");
  if (!R.lamp) return;
  dt = clamp(dt, 0, 9);
  DIAL.k = clamp(DIAL.k + (RADIO.on ? dt : -dt) / 0.6, 0, 1);
  R.lamp.on = lerp(0.13, 1, smooth(DIAL.k));
  // the needle swings along the band and settles; with the radio out it falls back
  const to = RADIO.on ? 0.42 : -0.9;
  for (let left = Math.min(dt, 1.5); left > 0; left -= 0.02) {
    const d = Math.min(0.02, left);
    DIAL.v += ((to - DIAL.a) * 55 - DIAL.v * 6.5) * d;
    DIAL.a += DIAL.v * d;
  }
  if (dt > 1.5) ((DIAL.a = to), (DIAL.v = 0));
  const u = (time - DIAL.hit) / 0.3,
    N = R.needle,
    c = Math.cos(DIAL.a),
    s = Math.sin(DIAL.a);
  R.keyMover.at[0] = R.home - (u >= 0 && u < 1 ? Math.sin(Math.PI * u) * 0.006 : 0);
  R.keyMover.was = null;
  if (N.angle !== DIAL.a) {
    N.angle = DIAL.a;
    N.mat = new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, ...N.at, 1]);
    N.was = null;
  }
}
// in play the radio stays on your sink, to put out and on again
function radioUse() {
  const R = spot("radio");
  if (!R.key) return;
  PLACE.uses.push({
    at: R.key,
    near: 1.6,
    tight: () => true, // (the tap is right beside it)
    say: () => (QUEST.busy || ACT ? "" : RADIO.on ? "Turn off the radio" : "Play the radio"),
    touch: { at: () => [R.keyMover.at[0] + 0.0224, R.key[1], R.key[2]], n: R.n, form: "press", hold: 0.2, stand: R.stand, look: R.at, lookFor: 1.2 },
    go: () => {
      DIAL.hit = time;
      RADIO.on ? radioStop() : radioPlay();
    },
  });
}

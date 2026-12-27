// ===== morning: before the maker you stand at your sink, the glass full of steam, and put the old radio on; then the glass clears =====
// WHO.page "radio" (36-who). WHO.morning: { since: seconds since the press (-1: not yet), rate: faster after a second press, down: the key went down }.
// radioDress moves the radio's key, needle and lamp after RADIO.on (36b), in the maker and in play
const MORNING = { eye: [12.78, 10.19], tallEye: [13.0, 10.14], lean: [-0.22, 0.09, -0.05], reach: 0.6, hold: 0.22, ease: [1.4, 3.8], clear: [1.4, 4.4] }; // prettier-ignore
const DIAL = { k: 0, a: -0.9, v: 0, hit: -9, t: 0 };
// how far between a and b, starting and stopping softly
const morningPart = (t, a, b) => smooth(clamp((t - a) / (b - a), 0, 1));
// start the moment: steam in the glass, the room dim, the radio dark, only the prompt to play it
function morningBegin() {
  WHO.morning = { since: -1, rate: 1, down: false };
  WHO.page = "radio";
  Object.assign(DIAL, { k: 0, a: -0.9, v: 0, hit: -9 });
  morningDress(0);
  whoPage();
}
// the room and the glass, k of the way from the dim morning (0) to how they always are (1); clear: how far the steam has gone
function morningDress(k, clear = k, tube = k) {
  const M = spot("mirror"),
    R = spot("radio");
  if (!M.glass || !R.dim) return;
  M.glass.mist = clear >= 1 ? 0 : 1;
  M.glass.clear = clear;
  M.lamp.on = lerp(0.09, 1, tube);
  M.lamp.face && (M.lamp.face.glow = 0.4 * M.lamp.on);
  for (const l of R.dim) {
    l.on = lerp(0.56, 1, k);
    l.face && (l.face.glow = 0.3 * l.on);
  }
}
// leaving, whichever way: the glass and the lamps as they always are, and the radio as it is now
function morningEnd() {
  if (WHO.morning) {
    morningDress(1);
    for (const s of [-1, 1]) handFree(s, 0.4);
    WHO.morning = null;
  }
  radioDress(9);
}
// the key: the first press sends your hand to it, a second one hurries the rest along
function morningPress() {
  const m = WHO.morning,
    R = spot("radio");
  if (!m || WHO.page !== "radio") return;
  if (m.since >= 0) return void (m.rate = 4);
  m.since = 0;
  const b = document.querySelector("#who .press");
  if (b) b.classList.add("gone");
  handTouch(-1, { at: () => [R.keyMover.at[0] + 0.0224, R.key[1], R.key[2]], n: R.n, form: "press" }, MORNING.reach);
}
// one frame of the moment, over the maker's own camera C and your body: returns the time your hands go on by
function morningFrame(C, dt, M) {
  const m = WHO.morning,
    R = spot("radio"),
    b = BODY,
    tall = innerWidth < innerHeight,
    step = dt * m.rate;
  if (m.since >= 0) m.since += step;
  const t = Math.max(0, m.since);
  // your finger meets the key: it goes down, and the song starts that very moment
  const h = HANDS.arms[-1];
  if (m.since >= 0 && !m.down && h.k >= 1) {
    m.down = true;
    m.at = t;
    DIAL.hit = time;
    radioPlay();
  }
  if (m.down && !m.home && t > m.at + MORNING.hold) ((m.home = true), handFree(-1, 0.6));
  const w = 1 - morningPart(t, ...MORNING.ease), // (1: looking at the radio, 0: the maker's own view)
    lean = morningPart(t, 0, MORNING.reach) * (1 - morningPart(t, MORNING.reach + 0.3, MORNING.reach + 1.2)),
    spotAt = tall ? MORNING.tallEye : MORNING.eye,
    ex = spotAt[0] + MORNING.lean[0] * lean,
    ez = spotAt[1] + MORNING.lean[1] * lean,
    fov = tall ? 1.3 : 1.03,
    wide = Math.tan(fov / 2) * (innerWidth / innerHeight),
    sx = WHO.hx * 0.012,
    sy = WHO.hy * 0.012;
  const x = lerp(b.x, ex, w),
    z = lerp(b.z, ez, w);
  C.eye[0] += x - b.x;
  C.eye[2] += z - b.z;
  C.eye[1] += MORNING.lean[2] * lean * w;
  b.x = x;
  b.z = z;
  b.y = PLACE.ground ? PLACE.ground(x, z) : 0;
  // the radio stands left of the middle and below it, the glass takes the right of the picture; as you lean in, your eyes go down to your finger
  const dx = R.at[0] - lerp(spotAt[0], ex, 0.7),
    dz = R.at[2] - lerp(spotAt[1], ez, 0.7),
    yaw = Math.atan2(dz, dx) + (tall ? 0.17 : Math.atan(wide * 0.45)),
    pitch = Math.atan2(R.at[1] - C.eye[1], len2(dx, dz)) + Math.atan(Math.tan(fov / 2) * (tall ? 0.2 : 0.66 - 0.4 * lean));
  // you step back from the sink to see yourself: your feet go with you
  const moved = m.last ? len2(x - m.last[0], z - m.last[1]) : 0,
    pace = dt > 0 ? Math.min(1, moved / dt / WALK.speed) : 0;
  m.last = [x, z];
  m.pace = lerp(m.pace || 0, pace, 1 - Math.exp(-9 * dt));
  m.step = (m.step || 0) + moved / bodyStride(m.pace, 0);
  if (w < 0.002) m.step = lerp(m.step, Math.round(m.step), 1 - Math.exp(-6 * dt));
  Object.assign(b, { pace: m.pace, step: m.step, old: [x, b.y, z] });
  bodySee(1);
  const turn = turnTo(C.yaw, yaw - sx);
  C.yaw += turn * w;
  C.pitch = lerp(C.pitch, pitch + sy, w);
  C.fov = lerp(C.fov, fov, w);
  b.yaw = b.hip = b.yaw + turnTo(b.yaw, Math.atan2(dz, dx) + 0.2) * w;
  SELF.look.yaw = SELF.look.yaw + turnTo(SELF.look.yaw, C.yaw) * w;
  SELF.look.pitch = lerp(SELF.look.pitch, C.pitch, w * 0.7);
  // the tube catches, stutters and holds; the steam goes from the middle outward
  const u = t - MORNING.ease[0],
    tube = u < 0 ? 0 : u < 0.08 ? 0.7 : u < 0.22 ? 0.08 : u < 0.3 ? 0.55 : u < 0.46 ? 0.15 : Math.min(1, 0.5 + (u - 0.46) * 1.6);
  if (u >= 0 && !m.buzz) ((m.buzz = true), typeof lampBuzz === "function" && callSafe("lampBuzz", lampBuzz, M.lamp, "catch"));
  morningDress(morningPart(t, ...MORNING.ease), morningPart(t, ...MORNING.clear), tube);
  if (WHO.page === "radio" && t >= MORNING.ease[1]) {
    whoGo("look");
    document.getElementById("who").classList.add("arrive");
  }
  if (t >= MORNING.clear[1]) (morningDress(1), (WHO.morning = null));
  return step;
}
// the one thing to do, written like the game's own prompt
function morningPage(e) {
  const key = hudKey();
  e.innerHTML = `<button class="press${key ? "" : " touch"}">${key ? `<b>${key}</b>` : ""}Play the radio</button>`;
}
// keep the prompt over the radio, wherever that is on the screen now
function morningPrompt() {
  const e = document.querySelector("#who .press"),
    s = e && hudSpot(spot("radio").at, 0.17, WHO_CAM);
  if (!s) return;
  const w = e.offsetWidth / 2 + 10;
  e.style.left = clamp(s[0], w, innerWidth - w) + "px";
  e.style.top = clamp(s[1], e.offsetHeight + 10, innerHeight - e.offsetHeight - 10) + "px";
}
// a click or a finger: on the prompt or the radio itself; once your hand is on its way, anywhere
function morningClick(ev) {
  if (WHO.morning && WHO.morning.since >= 0) return morningPress();
  if (ev.target.closest(".press")) return morningPress();
  const R = spot("radio"),
    s = hudSpot(R.at, 0, WHO_CAM);
  if (s && len2(ev.clientX - s[0], ev.clientY - s[1]) < (innerHeight / 2 / Math.tan(WHO_CAM.fov / 2) / s[2]) * 0.14) morningPress();
}
// the radio's key, needle and dial after what it is doing (RADIO.on): every frame, in the maker and in play
function radioDress(dt) {
  const R = spot("radio");
  if (!R.lamp) return;
  dt = clamp(dt, 0, 9);
  DIAL.k = clamp(DIAL.k + (RADIO.on ? dt : -dt) / 0.6, 0, 1);
  R.lamp.on = lerp(0.04, 1, smooth(DIAL.k));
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

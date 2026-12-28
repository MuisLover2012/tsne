// ===== morning: you lean on your sink before the small glass full of steam. You may look round; you put the old radio on, wipe the glass with your
// hand, and make your face there, in your night clothes; then you straighten up and you are in the story, where you stand =====
// WHO.page "radio" then the maker's own pages (36-who), then "up". WHO.morning: { t: seconds here, since: seconds since the press (-1: not yet),
// ax, ay: how far you have turned your head, x, y: what it shows, up: seconds since you began to straighten (-1: not yet) }.
// radioDress moves the radio's key, needle and lamp after RADIO.on (36b), in the maker and in play
const MORNING = {
  neck: [12.78, 1.3, 10.86], tilt: 0.66, pitch: -0.43, fov: 1.21, phoneFov: 1.5, phoneYaw: 0.22, stood: -0.12,
  hands: { 1: [12.366, 0.873, 10.665], "-1": [12.366, 0.873, 11.055] }, // the middle of each wrist end of the palm, over the basin's front rim
  reach: 0.55, hand: 0.18, hold: 0.22, toGlass: 0.55, wipe: [1.52, 2.42], back: 0.6, maker: [3.35, 4.45], end: 4.5,
  glass: { x: 11.968, y: 1.39, from: 10.765, to: 10.965, arc: 0.045, w: 0.05, h: 0.095, up: 0.015 }, // the hand's way over the steam
  lost: -1e9, drag: null,
}; // prettier-ignore
const DIAL = { k: 0, a: -0.9, v: 0, hit: -9, t: 0 };
// how far between a and b, starting and stopping softly
const morningPart = (t, a, b) => smooth(clamp((t - a) / (b - a), 0, 1));
// a head turned x of at most lim: free most of the way, then softly stopped
const morningSoft = (x, lim) => (Math.abs(x) < lim * 0.7 ? x : Math.sign(x) * lim * (0.7 + 0.3 * Math.tanh((Math.abs(x) - lim * 0.7) / (lim * 0.3))));
// a spring from where s is towards `to`, never faster than `top` a second: it overshoots a little and settles
function morningSpring(s, to, dt, w = 7, top = 1.3) {
  for (let left = Math.min(dt, 0.5); left > 1e-6; left -= 0.008) {
    const d = Math.min(0.008, left);
    s.v = clamp(s.v + ((to - s.a) * w * w - s.v * 1.5 * w) * d, -top, top);
    s.a += s.v * d;
  }
  return s.a;
}
// your hand over the rim of the basin: the palm on it, the fingers down inside, the thumb down outside
function morningGrip(s) {
  const at = MORNING.hands[s],
    F = FORMS.rim,
    n = [0, 1, 0],
    curl = F.curl.map(c => [...c]); // (your own: the fingers tap)
  return { at, n, form: "rim", carved: "rim", pose: { f: handFrame(at, vec.unit([-1, -0.06, 0]), n), curl, thumb: F.thumb, at, n } };
}
// where the flat of your hand is on the glass, v of the way through the wipe
function morningWipeAt(v) {
  const G = MORNING.glass;
  return [G.x, G.y + (WALK.eye - 1.66) * 0.4 + G.arc * Math.sin(Math.PI * v), lerp(G.from, G.to, v)];
}
// where your feet are at the sink, and how you stand there when you have straightened up
const morningStood = () => ({ x: MORNING.neck[0] + Math.sin(MORNING.tilt) * TRUNK_LONG() - 0.1, z: MORNING.neck[2], yaw: Math.PI, pitch: MORNING.stood });
// a line you say: in your voice, and written low over the picture for as long as it takes
function morningSay(text) {
  if (typeof voiceSay === "function") callSafe("voiceSay", voiceSay, text, null, WHO.voice, "you");
  document.getElementById("mline")?.remove();
  const e = document.createElement("div");
  e.id = "mline";
  e.innerHTML = `<i>You</i>${text}`;
  e.addEventListener("animationend", () => e.remove());
  document.body.appendChild(e);
}
// start the moment: your hands on the sink, your head down, steam in the small glass, the room dark but for the bulb over you
function morningBegin() {
  WHO.morning = {
    t: 0, since: -1, rate: 1, ax: 0, ay: 0, x: 0, y: 0, woke: 0, up: -1, k: 0, near: 0.2, wv: 0, ws: 0, wsFrom: 0, wsTo: 0, wsT: 0, wsNext: 2.5,
    yaw: { a: Math.PI + (innerWidth < innerHeight ? MORNING.phoneYaw : 0), v: 0 }, pitch: { a: -1.1, v: 0 }, tapAt: 3, glanceAt: 4, glance: 0,
  }; // prettier-ignore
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
// straight to the glass with the steam gone, as if the radio moment were over (tools)
function morningSkip() {
  const m = WHO.morning;
  Object.assign(m, { t: 9, since: MORNING.wipe[1] + 6, woke: 1, reached: true, down: true, up2: true, back: true, wiped: true, said: 3, shown: true, k: 1, near: 0.2 });
  m.pitch.a = 0;
  m.yaw.a = Math.PI;
  document.querySelector("#who .press")?.remove();
  if (document.pointerLockElement) document.exitPointerLock();
  whoGo("look");
}
// the room and the glass, k of the way from the dark morning (0) to how they always are (1); clear: how far the steam has thinned by itself;
// tube: over the tall mirror; mist: how much steam there is at all
function morningDress(k, clear = k, tube = k, mist = 1 - k) {
  const M = spot("mirror"),
    R = spot("radio");
  if (!R.glass || !R.dim) return;
  R.glass.mist = mist > 0.001 ? mist : 0;
  R.glass.clear = clear;
  if (!mist) R.glass.wipe = null;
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
    morningDress(1, 1, 1, 0);
    for (const s of [-1, 1]) handFree(s, 0.4);
    WHO.morning = null;
    if (document.pointerLockElement) document.exitPointerLock();
  }
  BODY.lean = null;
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
  m.woke = 1;
  const e = document.querySelector("#who .press");
  if (e) e.classList.add("gone");
}
// turn your head by so many radians (mouse, finger, stick), until your hand is on its way
function morningLook(x, y) {
  const m = WHO.morning;
  if (!m || m.since >= 0) return;
  if (x || y) m.woke ||= 0.001;
  m.ax = clamp(m.ax + x, -2.4, 2.4);
  m.ay = clamp(m.ay + (SET.flip ? y : -y), -1.4, 1.7);
}
// Escape while the mouse is held only lets go of it (some browsers hand on that key too)
function morningFree() {
  if (document.pointerLockElement) return (document.exitPointerLock(), true);
  return performance.now() - MORNING.lost < 250;
}
// you straighten up from the sink: your hands leave the rim first, then your eyes go to where you will have them when you play
function morningUp() {
  const m = WHO.morning;
  if (!m || m.up >= 0) return;
  whoWork(1e9);
  whoDay();
  const b = { ...BODY },
    ease = WHO.ease,
    st = morningStood();
  WHO.ease = 0;
  bodyPlace(st.x, st.z, st.yaw);
  BODY.pitch = st.pitch;
  const C = bodyCam(1);
  m.to = { eye: [...C.eye], yaw: C.yaw, pitch: C.pitch, fov: C.fov };
  Object.assign(BODY, b);
  WHO.ease = ease;
  m.from = { eye: [...WHO_CAM.eye], yaw: WHO_CAM.yaw, pitch: WHO_CAM.pitch, fov: WHO_CAM.fov };
  m.up = 0;
  WHO.act = null;
  WHO.turn = WHO.spin = 0;
  WHO.held = null;
  whoGo("up");
  for (const s of [-1, 1]) handFree(s, 0.45);
}
// one frame of the radio, and what your hands do at it and at the glass. t: seconds since the press
function morningHands(m, t) {
  const R = spot("radio"),
    h = HANDS.arms[1],
    T = MORNING;
  if (m.since < 0) return;
  if (!m.reached && t >= T.hand) ((m.reached = true), handTouch(1, { at: () => [R.keyMover.at[0] + 0.0224, R.key[1], R.key[2]], n: R.n, form: "press" }, T.reach));
  // your finger meets the key: it goes down, and the song starts that very moment
  if (m.reached && !m.down && h.k >= 1) {
    m.down = true;
    m.at = t;
    DIAL.hit = time;
    radioPlay();
  }
  // then your hand goes up to the glass, wipes it once, and goes back to the rim
  if (m.down && !m.up2 && t > m.at + T.hold) {
    m.up2 = true;
    // (it comes at the glass from in front of it, so no finger swings through)
    const goal = { at: () => morningWipeAt(m.wv), n: [1, 0, 0], form: "flat", along: [0, 1, 0.1], get lift() { return 0.09 * (1 - morningPart(m.since, T.wipe[0] - 0.32, T.wipe[0])); } }; // prettier-ignore
    handTouch(1, goal, T.toGlass);
  }
  if (m.up2 && !m.back) {
    m.wv = morningPart(t, ...T.wipe);
    const G = T.glass,
      M = R.glass;
    if (m.wv > 0) M.wipe = [G.from - M.at[2], morningWipeAt(0)[1] + G.up - M.at[1], G.to - M.at[2], m.wv, G.arc, G.w, G.h];
    if (!m.wiped && m.wv > 0) ((m.wiped = true), sfx("cloth", null, 0.5));
    if (t >= T.wipe[1] + 0.06) ((m.back = true), handTouch(1, morningGrip(1), T.back));
  }
}
// alive: your weight goes from one arm to the other, at no fixed beat
function morningWeight(m, dt) {
  if ((m.wsNext -= dt) <= 0) {
    Object.assign(m, { wsFrom: m.ws, wsTo: (m.wsTo > 0 ? -1 : 1) * (0.01 + Math.random() * 0.016), wsT: 0, wsNext: 4 + Math.random() * 5 });
  }
  m.wsT += dt;
  m.ws = lerp(m.wsFrom, m.wsTo, morningPart(m.wsT, 0, 2.2));
}
// the fingers of your left hand tap the rim in time with the song, now and then; your eyes in the glass flick aside now and then
function morningTaps(m) {
  const h = HANDS.arms[-1],
    on = RADIO.on && m.wiped && m.since > 3.2;
  if (on && !m.tapping) ((m.tapping = true), (m.tapAt = m.t + 1.2));
  if (m.t > m.tapAt + 1.7) m.tapAt = m.t + 3.5 + Math.random() * 5;
  if (h.goal && h.goal.form === "rim") {
    const R = FORMS.rim.curl;
    for (let i = 0; i < 4; i++) {
      // (little finger first, each a little after the last)
      const u = (m.t - m.tapAt - (3 - i) * 0.09) * 1.9,
        lift = on && u > 0 && u < 3 ? Math.pow(Math.sin(Math.PI * u), 2) : 0;
      for (let j = 0; j < 2; j++) h.goal.pose.curl[i][j] = R[i][j] * (1 - 0.34 * lift);
    }
  }
  if (m.t > m.glanceAt) ((m.glance = (Math.random() < 0.5 ? -1 : 1) * 0.45), (m.glanceEnd = m.t + 0.35 + Math.random() * 0.4), (m.glanceAt = m.t + 3 + Math.random() * 5));
  if (m.t > m.glanceEnd) m.glance = 0;
}
// before the maker you stand as near as your arms are long: neck and hips go to the rim until both shoulders reach their hands
const LEAN_REACH = 0.585;
function morningNear(m, L) {
  if (m.k <= 0) return;
  const d = (NECK_UP * SELF.k - SELF.sh[1]) * L.U[1],
    c = Math.cos(L.yaw),
    q = Math.sin(L.yaw);
  let need = 0;
  for (let s = -1; s < 2; s += 2) {
    const h = MORNING.hands[s],
      x = L.N[0] - L.U[0] * (NECK_UP * SELF.k - SELF.sh[1]) - q * SELF.sh[0] * s - h[0],
      y = L.N[1] - d - h[1],
      z = L.N[2] + c * SELF.sh[0] * s - h[2],
      flat = LEAN_REACH ** 2 - y * y - z * z;
    need = Math.max(need, x - Math.sqrt(Math.max(0.01, flat)));
  }
  L.N[0] -= need * m.k;
}
// one frame at the sink: your body, your eyes (the camera C) and the room. Returns the time your hands go on by
function morningFrame(C, dt) {
  const m = WHO.morning,
    b = BODY,
    L = b.lean,
    T = MORNING,
    tall = innerWidth < innerHeight,
    look = WHO.page === "look",
    soft = r => 1 - Math.exp(-r * dt);
  m.rate = lerp(m.rate, m.hurry && m.since < T.end ? 4 : 1, soft(7));
  const step = dt * m.rate;
  m.t += step;
  if (m.since >= 0) m.since += step;
  if (m.woke > 0) m.woke = Math.min(1, m.woke + dt * 2.5);
  const t = Math.max(0, m.since);
  morningHands(m, t);
  morningWeight(m, dt);
  morningTaps(m);
  // what you say
  if (!(m.said & 1) && m.since < 0 && m.t > 1.35) ((m.said |= 1), morningSay("Mm. Morning already."));
  if (!(m.said & 2) && m.wiped && t > T.wipe[0] + 0.35 && m.since < T.end) ((m.said |= 2), morningSay("Alright. Let's get ready."));
  // where you lean: your hips stay, your back tips forward to wipe, and for your face; back for the whole of you
  if (look) m.near = lerp(m.near, WHO_TABS[WHO.tab][1], soft(1.6));
  else if (WHO.page !== "radio" && WHO.page !== "up") m.near = lerp(m.near, 0.3, soft(1.6));
  m.k = morningPart(t, ...T.maker);
  const reach = m.since < 0 ? 0 : morningPart(t, T.hand + T.reach + T.hold - 0.1, T.wipe[0]) * (1 - morningPart(t, T.wipe[1], T.wipe[1] + 0.75)),
    dip = m.since < 0 ? 0 : Math.sin(Math.PI * clamp((t - 0.1) / 0.6, 0, 1)),
    breath = Math.sin(time * 1.35),
    down = (1 - morningPart(m.t, 1.0, 2.1)) * (1 - smooth(clamp(m.woke, 0, 1))), // (your head still hangs)
    trunk = TRUNK_LONG(),
    tilt = lerp(T.tilt, lerp(0.38, 0.7, m.near), m.k) + reach * 0.34 + down * 0.04 + breath * 0.006,
    hipX = T.neck[0] + Math.sin(T.tilt) * trunk - reach * 0.06,
    hipY = T.neck[1] - Math.cos(T.tilt) * trunk + (WALK.eye - 1.66) * 0.4,
    N = L.N;
  L.U[0] = -Math.sin(tilt);
  L.U[1] = Math.cos(tilt);
  N[0] = hipX + L.U[0] * trunk - reach * 0.02;
  N[1] = hipY + L.U[1] * trunk + breath * 0.004 - dip * 0.016;
  N[2] = T.neck[2] + m.ws - dip * 0.02;
  morningNear(m, L);
  // drag to turn: your head, and a little of your shoulders; it comes back by itself
  WHO.turn = clamp(WHO.turn, -1.3, 1.3);
  if (!WHO.held) ((WHO.spin *= Math.exp(-6 * dt)), (WHO.turn *= Math.exp(-2.2 * dt)));
  WHO.hx = lerp(WHO.hx, look ? WHO.px : 0, soft(5));
  WHO.hy = lerp(WHO.hy, look ? WHO.py : 0, soft(5));
  L.yaw = Math.PI + WHO.turn * 0.16 + clamp(m.x * 0.15, -0.22, 0.22) * (1 - morningPart(t, 0, 0.8)) - reach * 0.14 + m.ws * 0.6;
  // your eyes: they lead, the head after them and the hand last (they overshoot a little and settle)
  const radio = m.since >= 0 && t < 0.95,
    atGlass = m.since >= 0.95 && t < T.maker[0],
    fov = lerp(tall ? T.phoneFov : T.fov, lerp(tall ? 1.4 : 1.02, tall ? 1.12 : 0.8, m.near), m.k),
    wide = Math.tan(fov / 2) * (innerWidth / innerHeight),
    side = tall ? 0 : Math.atan(wide * (WHO.page === "look" || m.k < 1 ? 0.47 : 0.52));
  let yawTo = Math.PI + (tall ? T.phoneYaw : 0),
    pitchTo = down > 0 && m.t < 1.0 ? -1.1 : T.pitch;
  if (radio) ((yawTo = Math.PI + (tall ? 0.5 : 0.4)), (pitchTo = -0.62));
  if (atGlass) ((yawTo = Math.PI), (pitchTo = -0.1));
  if (m.since >= T.maker[0]) ((yawTo = Math.PI - side), (pitchTo = tall ? -Math.atan(Math.tan(fov / 2) * 0.44) : lerp(-0.1, -0.04, m.near)));
  morningSpring(m.yaw, yawTo, step, 6, 1.15);
  morningSpring(m.pitch, pitchTo, step, m.t < 2.6 && m.since < 0 ? 4.2 : 6, 1.15);
  // and where you turned your head yourself, until the press
  const mine = 1 - morningPart(t, 0, 0.85);
  m.x = lerp(m.x, morningSoft(m.ax, 1.75), soft(22));
  m.y = lerp(m.y, m.ay < 0 ? morningSoft(m.ay, 0.95) : morningSoft(m.ay, 1.25), soft(22));
  const nod = RADIO.on && m.since > 3 ? Math.pow(Math.max(0, Math.sin(time * 5.4)), 2) * morningPart(t, 3, 4.5) : 0,
    driftY = Math.sin(time * 0.47) * 0.006 + Math.sin(time * 0.83 + 1) * 0.004,
    driftP = Math.sin(time * 0.61) * 0.004 + Math.sin(time * 0.29 + 2) * 0.004;
  let yaw = m.yaw.a + m.x * mine + driftY + WHO.hx * 0.02 * m.k,
    pitch = m.pitch.a + m.y * mine + driftP + breath * 0.003 - nod * 0.012 + WHO.hy * 0.015 * m.k;
  // your eyes, ahead of and over your neck; your head turns on it
  const low = 1 - Math.cos(Math.min(0, pitch)),
    fwd = 0.1 + 0.06 * low,
    eye = [N[0] + Math.cos(yaw) * fwd, N[1] + 0.14 + 0.035 * (1 - Math.cos(yaw - Math.PI)) - 0.04 * low - nod * 0.004, N[2] + Math.sin(yaw) * fwd];
  // your feet stay where they are
  const x = morningStood().x,
    z = T.neck[2];
  b.y = PLACE.ground ? PLACE.ground(x, z) : 0;
  Object.assign(b, { x, z, yaw: Math.PI, hip: Math.PI, vx: 0, vz: 0, pace: 0, step: 0, low: 0, lift: 0, old: [x, b.y, z], fresh: true, still: true, ground: true });
  // you in the glass: your head where your eyes are, then up to look at yourself
  const S = (SELF.look ||= { yaw: Math.PI, pitch: 0 });
  S.yaw = lerp(yaw, Math.PI + WHO.turn + WHO.hx * 0.25 + driftY * 2, m.k);
  S.pitch = lerp(pitch * 0.55, WHO.hy * 0.2 + driftP * 2, m.k) - nod * 0.05;
  SELF.gaze[0] = clamp(lerp(m.x * mine * 1.5, (WHO.turn + WHO.hx * 0.25) * 2.4, m.k) + m.glance, -1, 1);
  SELF.gaze[1] = lerp(0.6, clamp(-WHO.hy * 1.2, -1, 1), m.k);
  let fovNow = fov,
    w = 0;
  if (m.up >= 0) {
    // up from the sink, into the eyes you play with
    m.up += dt;
    w = morningPart(m.up, 0.25, 1.4);
    for (let i = 0; i < 3; i++) eye[i] = lerp(m.from.eye[i], m.to.eye[i], w);
    yaw = m.from.yaw + turnTo(m.from.yaw, m.to.yaw) * w;
    pitch = lerp(m.from.pitch, m.to.pitch, w);
    fovNow = lerp(m.from.fov, m.to.fov, w);
    L.w = 1 - w;
    S.yaw += turnTo(S.yaw, m.to.yaw) * w;
    S.pitch = lerp(S.pitch, m.to.pitch * 0.55, w);
    if (!(m.said & 4) && m.up > 0.3) ((m.said |= 4), morningSay("Good enough."));
  }
  for (let i = 0; i < 3; i++) C.eye[i] = eye[i];
  C.yaw = yaw;
  C.pitch = pitch;
  C.fov = fovNow;
  bodySee(1);
  // the room comes up a little to see your face by, and all the way as you stand; the steam you did not wipe thins out slowly
  const some = morningPart(t, T.wipe[0] - 0.8, T.wipe[0]) * 0.44,
    clear = morningPart(t, T.wipe[1] + 0.2, T.wipe[1] + 5) * 0.92;
  morningDress(lerp(some, 1, w), clear, w, 1 - w);
  if (t > T.end - 0.2 && m.up < 0 && !m.shown && document.pointerLockElement) document.exitPointerLock(); // (the panel wants a free mouse)
  if (m.since >= T.end && !m.shown) {
    m.shown = true;
    if (tall) document.getElementById("mline")?.remove(); // (upright, the panel takes the bottom)
    whoGo("look");
    document.getElementById("who").classList.add("arrive");
  }
  if (m.up >= 1.5) whoShut();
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
  const m = WHO.morning;
  e.classList.toggle("away", !morningSees() || (!!m && m.t < 1.9 && !m.woke));
  const s = hudSpot(spot("radio").at, 0.15, WHO_CAM);
  if (!s) return;
  const w = e.offsetWidth / 2 + 10;
  e.style.left = clamp(s[0], w, innerWidth - w) + "px";
  const line = document.getElementById("mline");
  e.style.top = clamp(s[1], e.offsetHeight + 10, line ? line.offsetTop - 8 : innerHeight - 10) + "px"; // (never under what you say)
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

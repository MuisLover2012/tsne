// ===== stage: the director. Camera shots, black bars, chapter titles, shake, fades, subtitles, music. What the big quests are filmed with (GRAND.md) =====
// stagePlay({ id, shots, beats, done, bars, free }) plays one scene. In a shot the picture leaves your eyes, or stays in them ({ eyes: true }).
//   a shot: { t: seconds, from: [x, y, z, lookX, lookY, lookZ, fov], to: the same (left out: it stands still), ease: k => k, roll: [a, b], shake: 0..1, blend: seconds
//     from the picture before (0 or left out: a cut), at: (k, t, cam) => {} writes the camera by hand, eyes: true your own eyes, look: point or function to turn your eyes to, you: true shows your own figure }
//   beats: [[second, fn, must]]: once each; `must`: also done when somebody skips. done(): always, at the end or after a skip: put ALL lasting changes there.
//   free: true: you can walk and look while it plays (bars and beats only, no camera).
// Every scene can be skipped: hold E (Space, pad X, the thumb button) for 0.7 s.
const STAGE = { on: null, t: 0, i: 0, st: 0, bars: 0, barsTo: 0, fade: 1, fadeTo: 1, fadeV: 1, shake: 0, shakeT: 0, shakeS: 1, hold: 0, key: false, cam: null, out: false, subs: [], seen: new Set(),
  c: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12, fade: 1 }, was: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12 }, blendT: 1, blend: 0 }; // prettier-ignore
{
  const box = document.createElement("div");
  box.id = "stage";
  box.innerHTML = '<i class="bar top"></i><i class="bar low"></i><div id="stitle"><b></b><span></span></div><div id="ssub"></div><div id="sskip"><u></u>Hold to skip</div>';
  (document.getElementById("hud") || document.body).parentNode.appendChild(box);
}
const stageEl = id => document.getElementById(id);
// is a scene playing that holds you?
const stageHolds = () => !!STAGE.on && !STAGE.on.free;
// play a scene. A second one started during the first ends the first as a skip does
function stagePlay(scene) {
  if (STAGE.on) stageStop(true);
  Object.assign(STAGE, { on: scene, t: 0, i: -1, st: 0, hold: 0 });
  scene.left = (scene.beats || []).slice();
  scene.long = scene.secs || Math.max((scene.shots || []).reduce((n, s) => n + s.t, 0), 0.01);
  STAGE.barsTo = scene.bars === false ? 0 : 1;
  if (typeof INPUT === "object" && !scene.free) INPUT.f = INPUT.s = 0;
  stageShot(0);
  return scene;
}
// go to shot number i
function stageShot(i) {
  const S = STAGE, s = (S.on.shots || [])[i]; // prettier-ignore
  if (S.out) (vcopy(S.was.eye, S.c.eye), (S.was.yaw = S.c.yaw), (S.was.pitch = S.c.pitch), (S.was.roll = S.c.roll), (S.was.fov = S.c.fov));
  Object.assign(S, { i, st: 0, cam: s || null, blend: (s && s.blend) || 0, blendT: 0 });
  if (s && s.start) s.start();
}
// it is over (skipped: what must still happen happens now)
function stageStop(skipped) {
  const s = STAGE.on;
  if (!s) return;
  Object.assign(STAGE, { on: null, cam: null, out: false, barsTo: 0, hold: 0, fadeTo: 1, fadeV: 2 });
  if (skipped) for (const b of s.left) if (b[2]) callSafe("stage beat", b[1]);
  if (skipped) stageSub("");
  s.left = [];
  if (s.done) callSafe("stage done", s.done, !!skipped);
}
// the picture shakes: amp 0..1, for so many seconds (also in your own eyes)
const stageShake = (amp, secs = 0.6) => ((STAGE.shake = Math.max(STAGE.shake, amp)), (STAGE.shakeS = secs), (STAGE.shakeT = 0));
// to black (0) or back (1), in so many seconds
const stageFade = (to, secs = 1) => ((STAGE.fadeTo = to), (STAGE.fadeV = 1 / Math.max(0.01, secs)));
// a chapter's name, large, for a few seconds
function stageTitle(name, under = "", secs = 4) {
  const e = stageEl("stitle");
  e.children[0].textContent = name;
  e.children[1].textContent = under;
  e.classList.add("on");
  clearTimeout(e.off);
  e.off = setTimeout(() => e.classList.remove("on"), secs * 1000);
}
// a line under the picture, for who is far off, out of the picture, or in your ear. who: { name, voice, id, at } or a person
function stageSub(text, who = null, secs = 0) {
  const e = stageEl("ssub");
  e.innerHTML = "";
  if (text && who) e.appendChild(Object.assign(document.createElement("i"), { textContent: who.name || "" }));
  if (text) e.appendChild(document.createTextNode(text));
  const len = text && who && who.voice && typeof voiceSay === "function" ? voiceSay(text, who.head ? who.head() : who.at || null, who.voice, who.id || who.name) || 0 : 0;
  STAGE.subT = text ? Math.max(secs, len + 0.7, 1.2 + text.length * 0.05) : 0;
  return STAGE.subT;
}
// music: moods that go over into one another, and single hits. (js/71-score.js makes the sound; without it nothing is heard)
const score = (mood, secs = 3) => typeof scoreMood === "function" && scoreMood(mood, secs);
const scoreHit = name => typeof scoreStrike === "function" && scoreStrike(name);
// ---------- the story's list ----------
// put a step in the story before or after the one named so
const storyBefore = (id, ...steps) => STORY.splice(STORY.findIndex(s => s.id === id), 0, ...steps);
const storyAfter = (id, ...steps) => STORY.splice(STORY.findIndex(s => s.id === id) + 1, 0, ...steps);

// ---------- every frame ----------
function directorTick(dt) {
  const S = STAGE, s = S.on; // prettier-ignore
  S.bars += clamp(S.barsTo - S.bars, -dt * 1.6, dt * 1.6);
  S.fade += clamp(S.fadeTo - S.fade, -dt * S.fadeV, dt * S.fadeV);
  if (S.shake > 0 && (S.shakeT += dt) > S.shakeS) S.shake = 0;
  if (S.subT > 0 && (S.subT -= dt) <= 0) stageSub("");
  const box = stageEl("stage");
  if (S.barsWas !== S.bars) (box.style.setProperty("--bars", S.bars.toFixed(3)), (S.barsWas = S.bars));
  if (!s) return;
  S.t += dt;
  S.st += dt;
  S.blendT += dt;
  for (let i = 0; i < s.left.length; i++) if (s.left[i][0] <= S.t) (callSafe("stage beat", s.left.splice(i--, 1)[0][1]), 0);
  if (STAGE.on !== s) return;
  if (s.tick) s.tick(S.t, dt);
  while (S.cam && S.st >= S.cam.t && S.i + 1 < s.shots.length) { const over = S.st - S.cam.t; stageShot(S.i + 1); S.st = over; } // prettier-ignore
  if (S.cam && S.cam.eyes && S.cam.look) bodyGaze(val(S.cam.look), 0.3, 0, 0, S.cam.pull || 3);
  // hold to skip
  const down = S.key || (typeof KEYS === "object" && (KEYS.KeyE || KEYS.Space));
  S.hold = s.free || S.t < 0.5 || !down || TALK.on ? 0 : S.hold + dt;
  box.classList.toggle("skip", S.hold > 0.12);
  box.style.setProperty("--skip", clamp(S.hold / 0.7, 0, 1).toFixed(2));
  if (S.hold >= 0.7) return stageStop(true);
  if (S.t >= s.long && !(s.until && !s.until())) stageStop(false);
}
// where the camera of the scene is now, written in STAGE.c; false when the picture is that of your own eyes
function stageCam(cam) {
  const S = STAGE, s = S.cam, C = S.c; // prettier-ignore
  if (!s || s.eyes) return (S.out = false);
  const k = (s.ease || smooth)(clamp(S.st / s.t, 0, 1)), a = s.from, b = s.to || a, L = i => lerp(a ? a[i] : 0, b ? b[i] : 0, k); // prettier-ignore
  C.fov = 1.12;
  C.roll = s.roll ? lerp(s.roll[0], s.roll[1], k) : 0;
  if (a) {
    for (let i = 0; i < 3; i++) C.eye[i] = L(i);
    const x = L(3) - C.eye[0], y = L(4) - C.eye[1], z = L(5) - C.eye[2]; // prettier-ignore
    C.yaw = Math.atan2(z, x);
    C.pitch = Math.atan2(y, len2(x, z));
    if (a[6]) C.fov = lerp(a[6], b[6] || a[6], k);
  }
  if (s.at) s.at(k, S.st, C);
  if (S.blend > 0 && S.blendT < S.blend) {
    const w = S.i > 0 && S.out ? S.was : cam, q = smooth(S.blendT / S.blend); // prettier-ignore
    for (let i = 0; i < 3; i++) C.eye[i] = lerp(w.eye[i], C.eye[i], q);
    C.yaw = w.yaw + Math.atan2(Math.sin(C.yaw - w.yaw), Math.cos(C.yaw - w.yaw)) * q;
    C.pitch = lerp(w.pitch, C.pitch, q);
    C.fov = lerp(w.fov, C.fov, q);
  }
  return (S.out = true);
}
addEventListener("DOMContentLoaded", () => {
  const draw = drawFrame, look = useLook, read = inputRead, world = worldTick, self = selfPlace, hands = handsPlace; // prettier-ignore
  const outside = () => !!STAGE.on && !!STAGE.cam && !STAGE.cam.eyes;
  worldTick = dt => (directorTick(dt), world(dt));
  inputRead = () => { read(); if (stageHolds()) INPUT.f = INPUT.s = 0; }; // prettier-ignore
  useLook = cam => { look(cam); if (stageHolds() && USE) ((USE = null), hudAsk(null)); }; // prettier-ignore
  handsPlace = cam => { hands(cam); if (outside()) for (const s of [-1, 1]) for (const m of HANDS.arms[s].list) m.hidden = true; }; // prettier-ignore
  selfPlace = cam => { self(cam); if (outside() && SELF.all) for (const m of SELF.all) m.hidden = true; }; // prettier-ignore
  drawFrame = (cam, t) => {
    const S = STAGE, out = stageCam(cam), c = out ? S.c : cam, f = c.fade ?? 1; // prettier-ignore
    const a = S.shake * (1 - S.shakeT / S.shakeS) * 0.05, y = c.yaw, p = c.pitch, r = c.roll; // prettier-ignore
    if (a > 0) ((c.yaw += Math.sin(t * 61) * a * 0.5), (c.pitch += Math.sin(t * 53 + 1) * a * 0.6), (c.roll += Math.sin(t * 47 + 2) * a));
    c.fade = Math.min(out ? 1 : f, S.fade);
    draw(c, t);
    Object.assign(c, { yaw: y, pitch: p, roll: r, fade: f });
  };
});

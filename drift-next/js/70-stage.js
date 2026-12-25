// ===== stage: the director. Camera shots, black bars, chapter titles, shake, fades, subtitles, music. What the big quests are filmed with (GRAND.md) =====
// stagePlay({ id, shots, beats, done, bars, free, until, tick, back, secs }) plays one scene.
//
// A SHOT is a row { t: seconds, ... }. Where the camera is:
//   from: [x, y, z, lookX, lookY, lookZ, fov], to: the same (left out: it stands still). Three numbers are enough when `on` says what it looks at
//   on: what it looks at and follows: a person, "you", a mover, [x, y, z], a function, or [who, who] (the middle of two); onTo: it goes over from `on` to this one
//   with: from and to are [ahead, up, right] of this one (a person, "you", a mover) and go along with them, softly: `lag` 0.35 s
//   space: from and to are metres out in space (js/30-space.js): "ship" round your own ship (x ahead, y up, z right), "world", or { at: [x, y, z], yaw } or a function
//     (x, y, z, out). Your ship is drawn from outside then. For places with a helm or a window on space
//   at: (k, t, cam) => {} writes the camera by hand      eyes: true your own eyes; look: a point, person or function to turn them to, pull: how hard (3); hands: false without your hands and gun in the picture
// How it moves and what is with it:
//   lift: metres it looks over (or under) `on`
//   ease: "soft" (from rest to rest) "heavy" "go" (already moving, stops) "off" (sets off, is cut moving) "even", or k => k. Left out: moving at a cut, at rest at a blend
//   blend: seconds from the picture before (0 or left out: a cut)   fov: a number or [a, b]   roll: [a, b]   shake: 0..1   hand: 0..2, how much the camera breathes (0: on rails)
//   you: true shows your own figure, as you are; { at: [x, z, yaw, y] } somewhere else   slow: 0.3 the world goes at that pace   safe: true comes nearer rather than behind a wall
//   start: () => {} when it begins    dark: true no word about walls (you mean it)
// SHOTS READY-MADE (each gives a shot; `o` may hold any of the above): shotFace(who, o) shotTwo(a, b, o) shotFollow(who, o) shotOrbit(who, o) shotPush(who, o) shotCrane(who, o)
//
//   beats: [[second, fn, must]]: once each; `must`: also done when somebody skips. done(skipped): always, at the end or after a skip: put ALL lasting changes there
//   free: true: you can walk and look while it plays (bars and beats only, no camera)     until: () => it may end now (after its last shot; 60 s at most)
//   back: seconds in which the last picture goes over into your own eyes (left out: a cut)
// Every scene can be skipped: hold E (Space, pad X, the button on a phone) for 0.7 s. While it holds you nothing can hurt you, nothing is saved and no key does anything else.
// A talk (talkOpen) may run in it: keys answer the talk, and the last shot waits until the talk is over.
const STAGE = { on: null, t: 0, i: 0, st: 0, bars: 0, barsTo: 0, fade: 1, fadeTo: 1, fadeV: 1, shake: 0, shakeT: 0, shakeS: 1, hold: 0, key: false, fresh: false, cam: null, out: false, sub: "", subT: 0, seen: new Set(),
  title: 0, titleS: 0, hint: 0, over: 0, look: 0, real: 1 / 60, told: "", back: 0, backS: 0, backYou: null, aim: [0, 0, 0], base: [0, 0, 0], byaw: 0, sp: { on: false, eye: [0, 0, 0], to: [0, 0, 0], fov: 1, roll: 0 }, box: [], boxAt: [1e9, 0, 0], boxR: 0, boxOf: null,
  c: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12, fade: 1 }, was: { eye: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, fov: 1.12 }, blendT: 1, blend: 0 }; // prettier-ignore
{
  const box = document.createElement("div");
  box.id = "stage";
  box.innerHTML = '<i class="bar top"></i><i class="bar low"></i><div id="stitle"><s></s><b></b><span></span></div><div id="ssub"></div><button id="sskip" tabindex="-1"><u></u><span></span></button>';
  (document.getElementById("hud") || document.body).parentNode.appendChild(box);
  const b = box.querySelector("#sskip"), key = on => e => (e.preventDefault(), e.stopPropagation(), (STAGE.key = on)); // prettier-ignore
  b.addEventListener("pointerdown", key(true));
  for (const n of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(n, key(false));
}
const stageEl = id => document.getElementById(id);
// is a scene playing that holds you?
const stageHolds = () => false; // (never: LIVED.md. Here until nobody asks any more)
// play a scene. A second one started during the first ends the first as a skip does
function stagePlay(scene) {
  if (STAGE.on) stageStop(true);
  Object.assign(STAGE, { on: scene, t: 0, i: 0, st: 0, hold: 0, over: 0, waited: 0, fresh: false, told: "", back: 0, cam: null, barsTo: 0, hint: 0 });
  scene.free = true;
  scene.left = (scene.beats || []).slice().sort((a, b) => a[0] - b[0]);
  const shots = scene.shots || [];
  scene.long = scene.secs || Math.max(shots.reduce((n, s) => n + s.t, 0), scene.left.length ? scene.left[scene.left.length - 1][0] + 0.01 : 0, 0.01);
  if (shots.some(s => !s.eyes)) console.warn(`stage: ${scene.id || "scene"} is still a film (LIVED.md)`);
  // (what a shot did when it began still happens, at its time)
  shots.reduce((t, s) => (s.start && scene.left.push([t, s.start]), t + s.t), 0);
  scene.left.sort((a, b) => a[0] - b[0]);
  scene.shots = [];
  return scene;
}
// ---------- your own part in it ----------
const STAGE_PUT = [0, 0, 0];
// is this point in your view now? cone: how far off the middle (radians), far: metres
function stageSeen(at, cone = 0.45, far = 60) {
  const p = stageSpot(at, STAGE_PUT), e = USE_CAM.eye, x = p[0] - e[0], y = p[1] - e[1], z = p[2] - e[2], l = len3(x, y, z); // prettier-ignore
  if (l > far) return false;
  return Math.abs(turnTo(USE_CAM.yaw, Math.atan2(z, x))) < cone && Math.abs(Math.atan2(y, len2(x, z)) - USE_CAM.pitch) < cone;
}
// may this beat go now? (its `wait` is met, or it waited long enough)
function stageGoes(b, dt) {
  const w = b[3];
  if (!w) return true;
  if (w.see ? stageSeen(w.see, w.cone, w.far) : w.near ? len2(val(w.near[0]) - BODY.x, val(w.near[1]) - BODY.z) < w.near[2] : w.when()) return true;
  if ((STAGE.waited += dt) < (w.most ?? 8)) return false;
  if (w.else) callSafe("stage else", w.else);
  return true;
}
// something to do with E held down: { say, at, near, secs, most, tick(k), done(k) } (LIVED.md)
function stageAct(o) {
  stageActStop();
  STAGE.act = Object.assign(o, { k: 0, left: o.most ?? 1e9, up: !stageActKey() });
  return o;
}
function stageActStop() {
  if (STAGE.act) (hudAsk(null), (STAGE.act = null));
}
const stageActKey = () => !!(STAGE.key || KEYS.KeyE || (PLAYWITH.pad.down && PLAYWITH.pad.down[2]));
const stageActHere = a => !a.at || (len3(...stageSpot(a.at, STAGE_PUT).map((v, i) => v - USE_CAM.eye[i])) < (a.near ?? 2) && stageSeen(a.at, 0.6));
function stageActTick(dt) {
  const a = STAGE.act;
  if (!a || TALK.on) return;
  const down = stageActKey(), here = stageActHere(a); // prettier-ignore
  if (!down) a.up = true; // (a key that was down before it began does not count)
  a.on = here && down && a.up;
  a.k = a.secs ? clamp(a.k + (a.on ? dt / a.secs : -dt / a.secs / 2), 0, 1) : a.on ? 1 : 0;
  if (a.tick) callSafe("stage act", a.tick, a.k, a.on);
  if (STAGE.act !== a) return;
  const over = a.k >= 1 ? 1 : (a.left -= dt) <= 0 ? 0 : null; // prettier-ignore
  if (over === null) return;
  stageActStop();
  if (over) KEYS.KeyE = false;
  if (a.done) callSafe("stage act done", a.done, over);
}
// something holds or drags your body, and you keep your eyes and your keys: { to: () => [vx, vz], slow: 0..1, most }. null: it lets go
const stageGrip = g => (STAGE.grip = g ? { slow: 0, most: 10, ...g, t: 0 } : null);
function stageGripTick(dt) {
  const g = STAGE.grip;
  if (g && g.to && !BODY.pose) {
    // (moved a little each frame: the next step of the body keeps it out of the walls)
    const v = g.to();
    BODY.x += clamp(v[0], -8, 8) * dt;
    BODY.z += clamp(v[1], -8, 8) * dt;
  }
  if (g && (g.t += dt) > g.most) (console.warn(`stage: held for ${g.most} s (${g.why || "?"}): let go`), stageGrip(null));
}
// your head goes there softly, once, until you move it yourself
const stageNudge = (at, secs = 1.2) => bodyGaze(() => stageSpot(at, [0, 0, 0]), secs, 0.25, 0, 2.2);
// go to shot number i
function stageShot(i) {
  const S = STAGE, s = (S.on.shots || [])[i]; // prettier-ignore
  if (S.out) stageKeep();
  Object.assign(S, { i, st: 0, cam: s || null, blend: (s && s.blend) || 0, blendT: 0, cut: true });
  if (s && s.shake) stageShake(s.shake, s.t);
  if (s && s.start) callSafe("stage shot", s.start);
}
const stageKeep = () => { const S = STAGE; vecTo(S.was.eye, S.c.eye); for (const k of ["yaw", "pitch", "roll", "fov"]) S.was[k] = S.c[k]; }; // prettier-ignore
// it is over (skipped: what must still happen happens now)
function stageStop(skipped) {
  const S = STAGE, s = S.on; // prettier-ignore
  if (!s) return;
  if (s.back && !skipped && S.out && !S.sp.on) (stageKeep(), (S.back = S.backS = s.back), (S.backYou = S.cam && S.cam.you));
  Object.assign(S, { on: null, cam: null, out: S.back > 0, barsTo: 0, hold: 0, fadeTo: 1, fadeV: 2, key: false, hint: 0 });
  // (a skip is a blink of black, so that nobody sees the world being put right)
  if (skipped) ((S.fade = 0), (S.fadeV = 2.6));
  if (skipped) for (const b of s.left) if (b[2]) callSafe("stage beat", b[1]);
  if (skipped) stageSub("");
  s.left = [];
  // (the key that skipped it is not also a use, a leap or a shot)
  if (!s.free) for (const k of ["KeyE", "Space", "Mouse0"]) KEYS[k] = false;
  if (s.done) callSafe("stage done", s.done, !!skipped);
}
// no scene and nothing left of one: from the top, from a save, into another part
function stageClear() {
  Object.assign(STAGE, { on: null, cam: null, out: false, act: null, grip: null, back: 0, bars: 0, barsTo: 0, fade: 1, fadeTo: 1, shake: 0, title: 0, key: false, hint: 0 });
  stageSub("");
}
// the picture shakes: amp 0..1, for so many seconds (also in your own eyes)
const stageShake = (amp, secs = 0.6) => ((STAGE.shake = Math.max(STAGE.shake, amp)), (STAGE.shakeS = secs), (STAGE.shakeT = 0));
// to black (0) or back (1), in so many seconds. 0 seconds: at once
const stageFade = (to, secs = 1) => ((STAGE.fadeTo = to), (STAGE.fadeV = 1 / Math.max(0.01, secs)), secs ? 0 : (STAGE.fade = to));
// a chapter's name, large, for a few seconds
function stageTitle(name, under = "", secs = 4) {
  const e = stageEl("stitle");
  e.children[1].textContent = name;
  e.children[2].textContent = under;
  STAGE.title = STAGE.titleS = secs + 1;
}
// a line under the picture, for who is far off, out of the picture, or in your ear. who: { name, voice, id, at } or a person
function stageSub(text, who = null, secs = 0) {
  const e = stageEl("ssub");
  e.innerHTML = "";
  if (text && who && who.name) e.appendChild(Object.assign(document.createElement("i"), { textContent: who.name }));
  if (text) e.appendChild(document.createTextNode(text));
  const len = text && who && who.voice && typeof voiceSay === "function" ? voiceSay(text, who.head ? who.head() : who.at || null, who.voice, who.id || who.name) || 0 : 0;
  STAGE.sub = text || "";
  STAGE.subOf = null;
  STAGE.subT = text ? Math.max(secs, len + 0.7, 1.2 + text.length * 0.05) : 0;
  return STAGE.subT;
}
// music: moods that go over into one another, and single hits (js/71-score.js)
const score = (mood, secs = 3) => typeof scoreMood === "function" && scoreMood(mood, secs);
const scoreHit = name => typeof scoreStrike === "function" && scoreStrike(name);
// walk by yourself towards (x, z), for a scene's tick: true when you are there. pace: metres a second
function stageWalk(x, z, pace = 1.3) {
  const dx = x - BODY.x, dz = z - BODY.z, d = len2(dx, dz); // prettier-ignore
  if (d < 0.12) return ((INPUT.to = null), true);
  const v = Math.min(pace, d * 3) / d;
  INPUT.to = STAGE.way = [dx * v, dz * v];
  BODY.yaw += turnTo(BODY.yaw, Math.atan2(dz, dx)) * Math.min(1, STAGE.real * 4);
  return false;
}
// ---------- the story's list ----------
// put a step in the story before or after the one named so
const storyBefore = (id, ...steps) => STORY.splice(STORY.findIndex(s => s.id === id), 0, ...steps);
const storyAfter = (id, ...steps) => STORY.splice(STORY.findIndex(s => s.id === id) + 1, 0, ...steps);

// ---------- where things are ----------
const SPT = [0, 0, 0];
// the spot of a person's face, a mover, "you", a point, a function, or the middle of two
function stageSpot(w, o = [0, 0, 0]) {
  if (typeof w === "function" && !w.head) w = w();
  if (w === "you") return vecTo(o, stageYouSeen() ? VIEW.p.head() : [BODY.x, BODY.y + lerp(WALK.eye, WALK.eyeLow, BODY.low || 0) - 0.05, BODY.z]);
  if (!w) return o;
  if (w.head) return vecTo(o, w.head());
  if (typeof w[0] === "number") return vecTo(o, w);
  if (w.length) {
    const a = stageSpot(w[0]), b = stageSpot(w[1]); // prettier-ignore
    for (let i = 0; i < 3; i++) o[i] = (a[i] + b[i]) / 2;
    return o;
  }
  return vecTo(o, w.at || [w.x || 0, w.y || 0, w.z || 0]);
}
// where somebody stands (their feet) and which way they face
function stageFoot(w, o = [0, 0, 0]) {
  if (typeof w === "function" && !w.head) w = w();
  if (w === "you") return vecTo(o, STAGE.cam && STAGE.cam.you && STAGE.cam.you.at ? [STAGE.cam.you.at[0], STAGE.cam.you.at[3] ?? BODY.y, STAGE.cam.you.at[1]] : [BODY.x, BODY.y, BODY.z]);
  if (w.pos) return ((o[0] = w.pos[0]), (o[1] = w.base ?? w.pos[1]), (o[2] = w.pos[2]), o);
  return vecTo(o, w.at || w);
}
const stageYaw = w => (typeof w === "function" && !w.head ? stageYaw(w()) : w === "you" ? (STAGE.cam && STAGE.cam.you && STAGE.cam.you.at ? STAGE.cam.you.at[2] || 0 : BODY.yaw) : (w && w.yaw) || 0);
const stageYouSeen = () => !!(STAGE.cam && STAGE.cam.you && VIEW.p && !VIEW.p.hidden);

// ---------- ready-made shots ----------
// a face: from `side` degrees off the way they look (default 25, right), `dist` metres off, a little above or below (up)
function shotFace(who, { t = 3, side = 25, dist = 1.15, up = -0.05, near = 0.12, fov = 0.75, ...o } = {}) {
  const a = (side * Math.PI) / 180, p = d => [Math.cos(a) * d, 0, Math.sin(a) * d]; // prettier-ignore
  return { t, on: who, fov, lift: -0.06, safe: true, at: (k, _, c) => { const h = stageSpot(who), y = STAGE.cut ? (o.yaw = stageYaw(who)) : o.yaw, q = p(dist - near * k), C = Math.cos(y), Z = Math.sin(y); vset(c.eye, h[0] + C * q[0] - Z * q[2], h[1] + up, h[2] + Z * q[0] + C * q[2]); }, ...o }; // prettier-ignore
}
// over the shoulder of a, onto b (side: 1 his right shoulder, -1 his left)
function shotTwo(a, b, { t = 4, side = 1, back = 0.75, out = 0.42, up = 0.12, near = 0.12, fov = 0.8, ...o } = {}) {
  return { t, on: b, fov, safe: true, you: a === "you" || b === "you" || undefined, at: (k, _, c) => { const p = stageSpot(a), q = stageSpot(b), x = q[0] - p[0], z = q[2] - p[2], l = len2(x, z) || 1, B = back - near * k; vset(c.eye, p[0] - (x / l) * B - (z / l) * out * side, p[1] + up, p[2] - (z / l) * B + (x / l) * out * side); }, ...o }; // prettier-ignore
}
// goes along with somebody or something: [ahead, up, right] of them (default: behind, over the shoulder)
// (it looks past them, where they are going: `ahead` metres)
function shotFollow(who, { from = [-2.1, 1.75, 0.7], to, t = 5, ahead = 3, ...o } = {}) {
  const past = () => { const f = stageFoot(who, [0, 0, 0]), y = stageYaw(who); return ((f[0] += Math.cos(y) * ahead), (f[1] += 1.45), (f[2] += Math.sin(y) * ahead), f); }; // prettier-ignore
  return { t, with: who, on: past, body: who, from, to: to || from, safe: true, you: who === "you" || undefined, ...o };
}
// round it: r metres off, `up` over it, from angle a to b (degrees; 0 is along x, 90 along z)
function shotOrbit(who, { t = 6, r = 4, up = 0.6, a = 0, b = a + 25, r1 = r, up1 = up, ...o } = {}) {
  const c0 = [0, 0, 0];
  return { t, on: who, you: who === "you" || undefined, safe: true, at: (k, _, c) => { if (STAGE.cut || o.live) stageSpot(who, c0); const q = (lerp(a, b, k) * Math.PI) / 180, R = lerp(r, r1, k); vset(c.eye, c0[0] + Math.cos(q) * R, c0[1] + lerp(up, up1, k), c0[2] + Math.sin(q) * R); }, ...o }; // prettier-ignore
}
// straight in at it from a spot: `by` metres nearer at the end (less than none: away from it)
function shotPush(who, { from, by = 1, t = 4, ...o }) {
  return { t, on: who, you: who === "you" || undefined, at: (k, _, c) => { const p = stageSpot(who), x = p[0] - from[0], y = p[1] - from[1], z = p[2] - from[2], l = len3(x, y, z) || 1, g = (Math.min(by, l - 0.4) * k) / l; vset(c.eye, from[0] + x * g, from[1] + y * g, from[2] + z * g); }, ...o }; // prettier-ignore
}
// up or down from a spot, looking at it all the while: `rise` metres, and `by` sideways or away [x, z]
const shotCrane = (who, { from, rise = 3, by = [0, 0], t = 6, ...o }) => ({ t, on: who, from, to: [from[0] + by[0], from[1] + rise, from[2] + by[1]], you: who === "you" || undefined, ...o });

// ---------- walls ----------
// the solid boxes round p, gathered again when it has gone on
function stageBoxes(p, r) {
  const S = STAGE, A = S.boxAt, B = S.box; // prettier-ignore
  if (S.boxOf === PLACE && S.boxR >= r && len3(p[0] - A[0], p[1] - A[1], p[2] - A[2]) < S.boxR - r + 1.5) return B;
  ((S.boxOf = PLACE), (S.boxR = r + 1), vecTo(A, p), (B.length = 0));
  const R = r + 3, near = (b, o) => b.a[0] + o[0] < p[0] + R && b.b[0] + o[0] > p[0] - R && b.a[2] + o[2] < p[2] + R && b.b[2] + o[2] > p[2] - R && b.a[1] + o[1] < p[1] + R && b.b[1] + o[1] > p[1] - R; // prettier-ignore
  for (const q of PLACE.rooms) {
    const w = q.bounds;
    if (w[0] > p[0] + R || w[2] < p[0] - R || w[1] > p[2] + R || w[3] < p[2] - R) continue;
    for (const b of q.list) if (b.solid && !b.turn && b.kind !== "glass" && near(b, ZERO3)) B.push(b, ZERO3);
  }
  for (const m of PLACE.movers) if (!m.person && !m.eye && !m.self && !m.mat && !m.hidden) for (const b of m.list) if (b.solid && !b.turn && near(b, m.at)) B.push(b, m.at);
  return B;
}
// the box the camera stands in, or null
function stageInside(p, r = 0.05) {
  const B = stageBoxes(p, 1);
  for (let i = 0; i < B.length; i += 2) {
    const { a, b } = B[i], m = B[i + 1]; // prettier-ignore
    if (p[0] > a[0] + m[0] - r && p[0] < b[0] + m[0] + r && p[1] > a[1] + m[1] - r && p[1] < b[1] + m[1] + r && p[2] > a[2] + m[2] - r && p[2] < b[2] + m[2] + r) return B[i];
  }
  return null;
}
// how much of the way from p to q is free of walls, 0 to 1
function stageFree(p, q, r = 0.12) {
  const l = len3(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
  if (l < 0.01 || l > 14) return 1;
  const B = stageBoxes([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], l / 2);
  let best = 1;
  for (let i = 0; i < B.length; i += 2) {
    const { a, b } = B[i], m = B[i + 1]; // prettier-ignore
    let t0 = 0, t1 = best; // prettier-ignore
    for (let j = 0; j < 3 && t0 <= t1; j++) {
      const d = q[j] - p[j], lo = a[j] + m[j] - r - p[j], hi = b[j] + m[j] + r - p[j]; // prettier-ignore
      if (Math.abs(d) < 1e-6) { if (lo > 0 || hi < 0) t1 = -1; continue; } // prettier-ignore
      t0 = Math.max(t0, Math.min(lo / d, hi / d));
      t1 = Math.min(t1, Math.max(lo / d, hi / d));
    }
    if (t0 <= t1 && t0 > 0) best = t0;
  }
  return best;
}
// a camera in a wall is told, once for each shot, to whoever made the shot
function stageCheck(e) {
  const S = STAGE, id = `${S.on.id || "scene"} shot ${S.i}`; // prettier-ignore
  if (S.told === id) return;
  const w = stageInside(e), out = !w && !(PLACE.eyeRoom && PLACE.eyeRoom()) && !roomAt(e[0], e[1], e[2]); // prettier-ignore
  if (!w && !out) return;
  S.told = id;
  const n = v => v.map(x => +x.toFixed(2)).join(", ");
  console.warn(`stage: ${id} at ${S.st.toFixed(1)} s: the camera (${n([...e])}) is ${w ? `inside a solid from ${n([...w.a])} to ${n([...w.b])}` : "outside every room"}`);
}

// ---------- every frame ----------
const STAGE_EASE = { soft: smooth, even: k => k, heavy: k => k * k * k * (k * (k * 6 - 15) + 10) };
// from rest or already moving (a), to rest or still moving (b)
const stageSwing = (k, a, b) => (k * k * k - 2 * k * k + k) * a + (3 * k * k - 2 * k * k * k) + (k * k * k - k * k) * b;
function directorTick(dt) {
  const S = STAGE, s = S.on; // prettier-ignore
  const talk = s && TALK.on, bars = S.barsTo * (talk ? 0.45 : 1); // (a talk needs the room)
  S.bars += clamp(bars - S.bars, -dt * 1.4, dt * 1.4);
  S.fade += clamp(S.fadeTo - S.fade, -dt * S.fadeV, dt * S.fadeV);
  if (S.shake > 0 && (S.shakeT += dt) > S.shakeS) S.shake = 0;
  if (S.subT > 0 && (S.subT -= dt) <= 0) stageSub("");
  if (S.title > 0 && TALK.on) S.title = Math.min(S.title, 1.2); // (a name does not stand under a talk)
  if (S.title > 0) S.title -= dt;
  if (S.back > 0 && (S.back -= dt) <= 0) S.out = !!s && S.out;
  // (nothing of ours on the screen: nothing to write)
  const idle = !s && S.bars === 0 && S.fade === 1 && !(S.title > 0 || S.back > 0 || S.hint > 0 || S.hold > 0); // prettier-ignore
  if (!idle || !S.idle) stageShow(dt);
  S.idle = idle;
  if (!stageHolds()) callSafe("stage warm", stageWarm);
  stageActTick(dt);
  stageGripTick(dt);
  if (!s) return;
  S.t += dt;
  S.st += dt;
  S.blendT += dt;
  while (s.left.length && s.left[0][0] <= S.t && STAGE.on === s) {
    if (!stageGoes(s.left[0], dt)) { S.t = s.left[0][0]; break; } // prettier-ignore
    S.waited = 0;
    callSafe("stage beat", s.left.shift()[1]);
  }
  if (STAGE.on !== s) return;
  if (s.tick) callSafe("stage tick", s.tick, S.t, dt);
  if (STAGE.on !== s) return;
  while (S.cam && S.st >= S.cam.t && S.i + 1 < s.shots.length) { const over = S.st - S.cam.t; stageShot(S.i + 1); S.st = over; } // prettier-ignore
  if (S.cam && S.cam.eyes && S.cam.look && !BODY.pose) bodyGaze(() => stageSpot(S.cam && S.cam.look ? S.cam.look : BODY_AHEAD()), 0.3, 0, 0, S.cam.pull || 3);
  if (!s.free) {
    HELM.on && (HELM.mercy = Math.max(HELM.mercy || 0, 0.25)); // (nobody shoots her down while you look on)
    // hold to skip: a press of its own, not the one that began the scene
    const P = PLAYWITH.pad.down, down = S.key || KEYS.KeyE || KEYS.Space || !!(P && (P[2] || P[0])); // prettier-ignore
    if (!down) S.fresh = true;
    S.hold = !down || !S.fresh || talk ? 0 : S.hold + dt;
    if (S.hold >= 0.7) return stageStop(true);
  }
  if (S.t < s.long || talk) return;
  // (nobody is left standing in a scene that never ends)
  if (s.until && !s.until() && (S.over += dt) < 60) return;
  if (S.over >= 60) console.warn(`stage: ${s.id || "scene"} never ended by itself (until)`);
  stageStop(false);
}
const BODY_AHEAD = () => [BODY.x + Math.cos(BODY.yaw) * 4, BODY.y + WALK.eye + Math.tan(BODY.pitch) * 4, BODY.z + Math.sin(BODY.yaw) * 4];
// bars, title, the skip's words: only what changed is written
const STAGE_WAS = {};
function stageStyle(e, k, v) {
  if (STAGE_WAS[k] !== v) (e.style.setProperty(k, v), (STAGE_WAS[k] = v));
}
function stageClass(e, k, on) {
  if (STAGE_WAS[k] !== on) (e.classList.toggle(k, on), (STAGE_WAS[k] = on));
}
function stageShow(dt) {
  const S = STAGE, box = stageEl("stage"), left = S.title, gone = S.titleS - S.title; // prettier-ignore
  stageStyle(box, "--bars", S.bars.toFixed(3));
  stageStyle(box, "--title", (left > 0 ? smooth(clamp(Math.min(gone / 1.1, left / 1.3), 0, 1)) : 0).toFixed(3));
  stageStyle(box, "--slide", (left > 0 ? smooth(clamp(gone / 2.2, 0, 1)) : 1).toFixed(3));
  if (S.hint > 0) S.hint -= dt;
  stageStyle(box, "--skip", clamp(S.hold / 0.7, 0, 1).toFixed(2));
  stageClass(box, "skip", stageHolds() && !TALK.on && (S.hold > 0.1 || S.hint > 0 || PLAYWITH.now === "touch"));
  stageClass(document.body, "filmed", stageHolds() || S.back > 0 || S.fade < 0.08); // (in the black there is nothing to press)
}
// where the camera of the scene is now, written in STAGE.c; false when the picture is that of your own eyes
function stageCam(cam) {
  const S = STAGE, C = S.c, dt = clamp(time - (S.camT ?? time), 0, 0.1); // prettier-ignore
  let s = S.cam;
  S.camT = time;
  S.sp.on = false;
  if (!s || s.eyes) {
    // the way back into your own eyes
    if (S.back > 0) return (stageMix(S.was, cam, smooth(1 - S.back / S.backS)), (S.out = true));
    return (S.out = false);
  }
  const u = clamp(S.st / s.t, 0, 1), list = S.on.shots, next = list[S.i + 1], e = s.ease, soft0 = S.blend > 0 || e === "off", soft1 = e === "go" || (next && next.blend) || S.on.back; // prettier-ignore
  const k = typeof e === "function" ? e(u) : STAGE_EASE[e] && s.t ? STAGE_EASE[e](u) : stageSwing(u, soft0 ? 0 : 0.8, soft1 ? 0 : 0.8); // prettier-ignore
  const a = val(s.from), b = s.to ? val(s.to) : a, E = C.eye; // prettier-ignore
  C.fov = Array.isArray(s.fov) ? lerp(s.fov[0], s.fov[1], k) : s.fov || 1.12;
  if (a && a[6]) C.fov = lerp(a[6], b[6] || a[6], k);
  C.roll = s.roll ? lerp(s.roll[0], s.roll[1], k) : 0;
  if (s.space) return stageSpace(s, a, b, k, cam);
  if (a) for (let i = 0; i < 3; i++) E[i] = lerp(a[i], b[i], k);
  const soft = 1 - Math.exp(-dt / (s.lag ?? 0.35)), cut = S.cut; // prettier-ignore
  if (s.with && a) {
    // along with somebody: their spot and the way they face, both a little late
    const f = stageFoot(s.with, SPT), y = stageYaw(s.with); // prettier-ignore
    for (let i = 0; i < 3; i++) S.base[i] = cut ? f[i] : S.base[i] + (f[i] - S.base[i]) * Math.min(1, soft * 2.2);
    S.byaw = cut ? y : S.byaw + turnTo(S.byaw, y) * soft;
    const c = Math.cos(S.byaw), q = Math.sin(S.byaw), x = E[0], z = E[2]; // prettier-ignore
    vset(E, S.base[0] + c * x - q * z, S.base[1] + E[1], S.base[2] + q * x + c * z);
  }
  if (s.at) s.at(k, S.st, C);
  if (s.on || (a && a.length > 5)) {
    const A = S.aim;
    if (s.on) {
      stageSpot(s.on, SPT);
      if (s.onTo) { const q = stageSpot(s.onTo), w = smooth(clamp((u - 0.15) / 0.7, 0, 1)); for (let i = 0; i < 3; i++) SPT[i] = lerp(SPT[i], q[i], w); } // prettier-ignore
      // (what moves is followed a little late: a heavy head on a tripod)
      for (let i = 0; i < 3; i++) A[i] = cut || !dt ? (cut ? SPT[i] : A[i]) : A[i] + (SPT[i] - A[i]) * soft;
      if (s.safe) {
        const O = s.body ? vcopy(SPT, S.base) : A; // (from whoever it goes along with, or from what it looks at)
        if (s.body) SPT[1] += 1.45;
        const w = stageFree(O, E);
        S.near = cut || w < S.near ? w : S.near + (w - S.near) * Math.min(1, dt * 2.5); // (in at once, out softly)
        if (S.near < 1) for (let i = 0; i < 3; i++) E[i] = lerp(O[i], E[i], Math.max(0.06, S.near));
      }
    } else for (let i = 0; i < 3; i++) A[i] = lerp(a[i + 3], b[i + 3] ?? a[i + 3], k);
    const x = A[0] - E[0], y = A[1] + (s.lift || 0) - E[1], z = A[2] - E[2]; // prettier-ignore
    C.yaw = Math.atan2(z, x);
    C.pitch = Math.atan2(y, len2(x, z));
  }
  // (the words of a talk stand on the right, or below on an upright screen: whoever is looked at moves out from under them)
  S.side = clamp((S.side || 0) + (TALK.on ? dt : -dt) / 0.8, 0, 1);
  if (S.side > 0 && s.on) { const w = smooth(S.side) * C.fov; innerWidth > innerHeight ? (C.yaw += w * 0.29) : (C.pitch -= w * 0.13); } // prettier-ignore
  S.cut = false;
  if (S.blend > 0 && S.blendT < S.blend) {
    const w = S.i > 0 ? S.was : cam; // prettier-ignore
    stageMix(w, C, smooth(S.blendT / S.blend));
  } else if (!s.dark) stageCheck(E);
  return (S.out = true);
}
// the picture between w and c, written in STAGE.c
function stageMix(w, c, q) {
  const C = STAGE.c, y = w.yaw + turnTo(w.yaw, c.yaw) * q; // prettier-ignore
  for (let i = 0; i < 3; i++) C.eye[i] = lerp(w.eye[i], c.eye[i], q);
  C.pitch = lerp(w.pitch, c.pitch, q);
  C.roll = lerp(w.roll || 0, c.roll || 0, q);
  C.fov = lerp(w.fov, c.fov, q);
  C.yaw = y;
}
// a camera out in space: your own eye stays where it is (the rooms are not drawn), space gets this one (chaseCam)
function stageSpace(s, a, b, k, cam) {
  const S = STAGE, P = S.sp, C = S.c, H = SPACE.ship, L = i => lerp(a[i], b[i], k); // prettier-ignore
  const put = (x, y, z, o) => {
    if (typeof s.space === "function") return s.space(x, y, z, o);
    const w = s.space === "ship" ? H : s.space === "world" ? null : s.space, q = w ? w.yaw || 0 : 0; // prettier-ignore
    o[0] = (w ? w.at[0] : 0) + Math.cos(q) * x - Math.sin(q) * z;
    o[1] = (w ? w.at[1] : 0) + y;
    o[2] = (w ? w.at[2] : 0) + Math.sin(q) * x + Math.cos(q) * z;
  };
  put(L(0), L(1), L(2), P.eye);
  if (a.length > 5) put(L(3), L(4), L(5), P.to);
  else if (s.on) stageSpot(s.on, P.to);
  else put(0, 0, 0, P.to);
  if (s.at) s.at(k, S.st, P);
  ((P.on = true), (P.fov = C.fov), (P.roll = C.roll), (S.cut = false));
  vecTo(C.eye, cam.eye);
  ((C.yaw = cam.yaw), (C.pitch = cam.pitch), (C.roll = 0));
  return (S.out = true);
}
// the sway of a camera held by somebody who stands very still. o: { eye, yaw, pitch, roll }, which it is added to; gives back how to take it off again
const STAGE_SWAY = [0, 0, 0];
function stageSway(t, k) {
  const W = STAGE_SWAY;
  W[0] = (Math.sin(t * 0.83) * 0.55 + Math.sin(t * 1.91 + 1.3) * 0.3 + Math.sin(t * 3.3 + 4) * 0.1) * 0.0042 * k;
  W[1] = (Math.sin(t * 0.67 + 2) * 0.6 + Math.sin(t * 1.53 + 0.4) * 0.35 + Math.sin(t * 2.9) * 0.1) * 0.0036 * k;
  W[2] = Math.sin(t * 0.52 + 1) * 0.0022 * k;
  return W;
}
// your figure's carving, done ahead a little at a time (2 ms a frame, in the first seconds after you put something on), so that no shot has to wait for it
const STAGE_WARM = { worn: "", work: null, next: 0 };
function stageWarm() {
  const W = STAGE_WARM;
  if (!W.work && Math.abs(W.next - time) < 0.3) return; // (what you wear is asked three times a second)
  W.next = time;
  if (VIEW.p && VIEW.wear === viewWorn()) return;
  if (!W.work) {
    if (W.worn === viewWorn()) return;
    W.worn = viewWorn();
    W.work = (function* (look) {
      const p = yield* personSteps({ id: "you-trial", look, x: 0, z: 0 }, true);
      for (const m of Object.values(p.parts).flat(2)) if (m) yield* packOf(m); // (ready for the card as well)
    })(viewLook());
  }
  for (const t = performance.now(); W.work && performance.now() - t < 2; ) if (W.work.next().done) W.work = null;
}
// your own figure in a shot, where you are or somewhere else (js/37-view.js)
function stageYou(cam, o) {
  const V = VIEW, b = BODY, dt = clamp(time - (STAGE.youT ?? time), 0, 0.1), at = o.at; // prettier-ignore
  STAGE.youT = time;
  if (V.live && V.d >= 0.5 && !at) return; // (you look at yourself from outside already: it stands there)
  if (!V.p || V.wear !== viewWorn()) viewFigure();
  viewEnter();
  if (!at) return viewBody(cam, dt);
  const was = [b.x, b.y, b.z, b.yaw, b.hip, b.old, b.pose, cam], c = { ...cam, eye: [at[0], (at[3] ?? b.y) + WALK.eye, at[1]], yaw: at[2] || 0, pitch: o.pitch || 0 }; // prettier-ignore
  Object.assign(b, { x: at[0], y: at[3] ?? b.y, z: at[1], yaw: at[2] || 0, hip: at[2] || 0, old: [at[0], at[3] ?? b.y, at[1]], pose: null });
  viewBody(c, dt);
  [b.x, b.y, b.z, b.yaw, b.hip, b.old, b.pose] = was;
}
addEventListener("DOMContentLoaded", () => {
  const draw = drawFrame, look = useLook, read = inputRead, world = worldTick, self = selfPlace, hands = handsPlace, hud = hudTick, step = tick, press = pressUse, by = lookBy, own = bodyCam, hurt = fightHurt, key = fightKey, mouse = fightMouse, chase = chaseCam, glass = glassDraw, padF = padFight, ui = uiOpen, save = saveNow, fresh = playFresh, load = saveLoad, part = playPart; // prettier-ignore
  const outside = () => (!!STAGE.on && !!STAGE.cam && !STAGE.cam.eyes) || STAGE.back > 0;
  tick = dt => {
    STAGE.real = dt;
    const s = STAGE.cam;
    step(s && s.slow ? dt * s.slow : dt);
  };
  worldTick = dt => (directorTick(STAGE.real), world(dt)); // (the camera keeps its own time, whatever the world does)
  inputRead = () => {
    read();
    const g = STAGE.grip;
    if (g) ((INPUT.f *= g.slow), (INPUT.s *= g.slow), (INPUT.run = INPUT.run && g.slow > 0.7));
    if (!stageHolds()) return;
    INPUT.f = INPUT.s = 0;
    INPUT.run = false;
    if (INPUT.to === STAGE.way && STAGE.way) STAGE.way = null; // (stageWalk says it anew every frame)
    else if (INPUT.to && INPUT.to === STAGE.wayWas) INPUT.to = null;
    STAGE.wayWas = INPUT.to;
  };
  // what you press while it holds you does nothing but skip, or answer a talk
  pressUse = second => (STAGE.act && !TALK.on && stageActHere(STAGE.act) ? undefined : press(second));
  lookBy = (x, y) => (outside() || (stageHolds() && STAGE.cam && STAGE.cam.look) ? undefined : by(x, y));
  fightKey = code => (stageHolds() ? !["Escape", "KeyP"].includes(code) && !TALK.on : key(code));
  fightMouse = (b, down) => (stageHolds() ? true : mouse(b, down));
  padFight = (...a) => (stageHolds() ? undefined : padF(...a));
  uiOpen = (...a) => (stageHolds() ? undefined : ui(...a));
  fightHurt = (n, at, sure) => (stageHolds() ? false : hurt(n, at, sure));
  saveNow = () => (STAGE.on || STAGE.grip ? undefined : save()); // (not in the middle of something that happens)
  playFresh = (...a) => (stageClear(), fresh(...a));
  saveLoad = (...a) => (stageClear(), load(...a));
  playPart = (...a) => (stageClear(), part(...a));
  useLook = cam => {
    look(cam);
    const a = STAGE.act;
    if (!a || TALK.on || !stageActHere(a)) return void (STAGE.asked && ((STAGE.asked = false), stageStyle(el("ask"), "--held", "0"), USE || hudAsk(null)));
    ((USE = null), (STAGE.asked = true));
    hudAsk({ say: () => val(a.say), at: a.at ? () => stageSpot(a.at, STAGE_PUT) : () => BODY_AHEAD() });
    stageStyle(el("ask"), "--held", a.k.toFixed(2)); // (css/stage.css: a line under the words fills up)
  };
  handsPlace = cam => { hands(cam); if (outside() || (stageHolds() && STAGE.cam && STAGE.cam.hands === false)) for (const m of PLACE.movers) if (m.eye && !m.hidden) m.hidden = true; if (outside()) for (const s of [-1, 1]) for (const m of HANDS.arms[s].list) m.hidden = true; }; // prettier-ignore
  selfPlace = cam => {
    const you = STAGE.on ? STAGE.cam && !STAGE.cam.eyes && STAGE.cam.you : STAGE.back > STAGE.backS * 0.5 && STAGE.backYou; // (on the way back it goes before you are in it)
    self(cam);
    if (!outside()) return;
    if (you) callSafe("stage you", stageYou, cam, you);
    for (const m of PLACE.movers) if ((m.self || m.eye) && !m.hidden) m.hidden = true;
  };
  // your head turns where a scene looks also when you sit, lie or stand at the helm
  bodyCam = t => {
    const c = own(t), S = STAGE, s = S.cam && S.cam.eyes && S.cam.look && BODY.pose; // prettier-ignore
    S.look = clamp(S.look + (s ? S.real : -S.real) / 1.1, 0, 1);
    if (S.look <= 0) return c;
    if (s) stageSpot(S.cam.look, (S.lookAt ||= [0, 0, 0]));
    const p = S.lookAt, x = p[0] - c.eye[0], y = p[1] - c.eye[1], z = p[2] - c.eye[2], k = smooth(S.look); // prettier-ignore
    c.yaw += turnTo(c.yaw, Math.atan2(z, x)) * k;
    c.pitch = lerp(c.pitch, Math.atan2(y, len2(x, z)), k);
    return c;
  };
  // bubbles stand over heads as the scene's camera sees them; who is out of the picture gets a line under it
  hudTick = dt => {
    const S = STAGE, was = USE_CAM; // prettier-ignore
    if (S.out && S.on && !S.sp.on) USE_CAM = S.c;
    hud(dt);
    USE_CAM = was;
    if (!S.on || S.on.free) return void (S.subOf && !HUD.bubbles.includes(S.subOf) && stageSub(""));
    let b = null;
    for (const q of HUD.bubbles) {
      if (S.sp.on && !q.e.hidden) hudShow(q.e, false);
      if (q.gone || !q.e.hidden || q.t < 0.05) continue;
      const at = q.person.head ? q.person.head() : q.person.at, e = S.out ? S.c.eye : was.eye; // prettier-ignore
      if (S.sp.on || q.loud || q.person.where !== undefined || !at || len3(at[0] - e[0], at[1] - e[1], at[2] - e[2]) < 16 || len2(at[0] - BODY.x, at[2] - BODY.z) < 9) b = q; // (the last one who spoke)
    }
    if (!TALK.on) hudShow(el("said"), false);
    if (b && S.subOf !== b && !(S.subT > 0 && !S.subOf)) (stageSub(b.text, { name: b.person.name }), (S.subOf = b));
    if (S.subOf) S.subT = S.subOf.gone || !HUD.bubbles.includes(S.subOf) || !S.subOf.e.hidden ? 0.01 : 1;
  };
  chaseCam = () => {
    const P = STAGE.sp, f = SPACE.fwd, r = SPACE.right, u = SPACE.up; // prettier-ignore
    if (!P.on) return chase();
    for (let i = 0; i < 3; i++) ((SPACE.eye[i] = P.eye[i]), (f[i] = P.to[i] - P.eye[i]));
    const l = len3(f[0], f[1], f[2]) || 1;
    for (let i = 0; i < 3; i++) f[i] /= l;
    const h = len2(f[0], f[2]) || 1, x = -f[2] / h, z = f[0] / h, U = [-f[1] * z, f[0] * z - f[2] * x, f[1] * x], c = Math.cos(P.roll), s = Math.sin(P.roll); // prettier-ignore
    for (let i = 0; i < 3; i++) { const R = i ? (i > 1 ? z : 0) : x; r[i] = R * c + U[i] * s; u[i] = U[i] * c - R * s; } // prettier-ignore
  };
  glassDraw = t => (STAGE.sp.on ? undefined : glass(t));
  drawFrame = (cam, t) => {
    const S = STAGE, out = stageCam(cam), c = out ? S.c : cam, f = c.fade ?? 1, was = CHASE.out; // prettier-ignore
    const a = S.shake * (1 - S.shakeT / S.shakeS) * 0.05, y = c.yaw, p = c.pitch, r = c.roll, v = c.fov; // prettier-ignore
    // a camera has a hand on it; nobody's hand is on one out in space
    const W = out && !S.sp.on ? stageSway(t, (S.cam ? (S.cam.hand ?? 0.5) : 0) * clamp(c.fov, 0.4, 1.2)) : null;
    if (W) ((c.yaw += W[0]), (c.pitch += W[1]), (c.roll += W[2]));
    if (a > 0) ((c.yaw += Math.sin(t * 61) * a * 0.5), (c.pitch += Math.sin(t * 53 + 1) * a * 0.6), (c.roll += Math.sin(t * 47 + 2) * a));
    if (a > 0 && S.sp.on) for (let i = 0; i < 3; i++) S.sp.to[i] += Math.sin(t * (47 + i * 7) + i) * a * 0.4 * len3(S.sp.to[0] - S.sp.eye[0], S.sp.to[1] - S.sp.eye[1], S.sp.to[2] - S.sp.eye[2]);
    // (upright screens: as much from side to side as a wide one would nearly show, so that nobody is cut off)
    if (out && S.cam) c.fov = 2 * Math.atan(Math.tan(c.fov / 2) * clamp(1.3 / (innerWidth / innerHeight), 1, 1.75));
    if (S.sp.on) CHASE.out = true;
    c.fade = Math.min(out ? 1 : f, S.fade);
    draw(c, t);
    if (S.sp.on) CHASE.out = was;
    Object.assign(c, { yaw: y, pitch: p, roll: r, fade: f, fov: v });
  };
});

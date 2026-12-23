// ===== main: input and the loop =====
const $ = id => document.getElementById(id),
  STEP = 1 / 120;
let last = 0,
  rest = 0,
  time = 0,
  PLAYING = false;
const FRAMES = [];
function tick(dt) {
  bodyStep(dt);
  for (const m of PLACE.movers) if (m.tick) m.tick(dt);
}
function frame(now) {
  const gap = now - last,
    dt = clamp(gap / 1000, 0, 0.05),
    t0 = performance.now();
  last = now;
  time += dt;
  if (PLAYING) for (rest += dt; rest >= STEP; rest -= STEP) tick(STEP);
  const cam = bodyCam(rest / STEP);
  useLook(cam);
  drawFrame(cam, time);
  FRAMES.push([gap, performance.now() - t0]);
  if (FRAMES.length > 120) FRAMES.shift();
  if (!$("fps").hidden && FRAMES.length % 20 === 0) {
    const g = FRAMES.map(f => f[0]).sort((a, b) => a - b);
    $("fps").textContent =
      `${(1000 / g[g.length >> 1]).toFixed(0)} fps\nslowest ${g[g.length - 1].toFixed(1)} ms\nour work ${Math.max(...FRAMES.map(f => f[1])).toFixed(1)} ms`;
  }
  requestAnimationFrame(frame);
}
addEventListener("keydown", e => {
  if (e.repeat) return;
  KEYS[e.code] = true;
  if (e.code === "KeyE" && USE && PLAYING) USE.go();
  if (e.code === "F3") (e.preventDefault(), ($("fps").hidden = !$("fps").hidden));
});
addEventListener("keyup", e => (KEYS[e.code] = false));
addEventListener("blur", () => Object.keys(KEYS).forEach(k => (KEYS[k] = false)));
addEventListener("mousemove", e => {
  if (!document.pointerLockElement) return;
  BODY.yaw += e.movementX * 0.0021;
  BODY.pitch = clamp(BODY.pitch - e.movementY * 0.0021, -1.45, 1.45);
});
$("start").onclick = () => {
  $("start").hidden = PLAYING = true;
  soundStart();
  const p = cv.requestPointerLock && cv.requestPointerLock();
  if (p && p.catch) p.catch(() => {});
};
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement) (($("start").hidden = false), (PLAYING = false), ($("go").textContent = "Click to go on"));
});
if (gl) {
  drawInit();
  placeOpen("berth-row");
  bodyPlace(...PLACE.spawn);
  if (PLACE.ready) PLACE.ready();
  requestAnimationFrame(frame);
}

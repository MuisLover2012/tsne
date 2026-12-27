// ===== finish: what happens to the picture after the surfaces are drawn (shaders: 03c). Two looks: `film` (SET.pic 1080: smooth, drawn at the
// level's share of the screen and made whole over time, with blur where things move) and the pixel look (240 to 540 lines, whole square pixels) =====
const FILM = {
  lines: 1080, // the most lines of the smooth picture
  n: 0, // frames so far
  jit: new Float32Array(2), // where in its pixel this frame looks, in the lens's own measure
  spots: Array.from({ length: 16 }, (_, i) => [2, 3].map(b => { let f = 1, r = 0; for (let k = i + 1; k; k = Math.floor(k / b)) r += (f /= b) * (k % b); return r - 0.5; })), // prettier-ignore
  was: new Float32Array(16), // the camera a frame ago
  eye: new Float64Array([1e9, 0, 0]),
  fwd: new Float64Array(3),
  place: null,
  time: 0,
  fresh: true, // nothing to build on: the first frame, a cut, another place
  turn: 0,
  tmp: new Float32Array(16),
};
// how long the card itself is busy with a frame, where the browser can tell (Chrome): so a quick card is given more to do, before you see anything of it
const GPUTIME = { ext: undefined, q: null, on: false, sum: 0, n: 0, ms: 0, done: 0 };
function cardStart() {
  const C = GPUTIME;
  if (C.ext === undefined || C.epoch !== DRAW.epoch) ((C.ext = gl.getExtension("EXT_disjoint_timer_query_webgl2")), (C.epoch = DRAW.epoch), (C.q = null));
  if (!C.ext || !DRAW.auto) return;
  if (C.q) {
    if (!gl.getQueryParameter(C.q, gl.QUERY_RESULT_AVAILABLE)) return;
    if (!gl.getParameter(C.ext.GPU_DISJOINT_EXT)) ((C.sum += gl.getQueryParameter(C.q, gl.QUERY_RESULT) / 1e6), C.n++);
    if (C.n >= 16) ((C.ms = C.sum / C.n), (C.sum = C.n = 0), C.done++);
  } else C.q = gl.createQuery();
  gl.beginQuery(C.ext.TIME_ELAPSED_EXT, C.q);
  C.on = true;
}
function cardEnd() {
  if (GPUTIME.on) gl.endQuery(GPUTIME.ext.TIME_ELAPSED_EXT);
  GPUTIME.on = false;
}
let progCalm, progJoin, progTime, progQuick, progSmear, progDown, progUp, progPupil;
const filmOn = () => DRAW.h > 700 && FLOAT_OK;
function finishMake() {
  [progCalm, progJoin, progTime, progQuick, progSmear, progDown, progUp, progPupil] = glPrograms(
    [FULL_VS, CALM_FS],
    [FULL_VS, JOIN_FS],
    [FULL_VS, TIME_FS],
    [FULL_VS, QUICK_FS],
    [FULL_VS, SMEAR_FS],
    [FULL_VS, DOWN_FS],
    [FULL_VS, UP_FS],
    [FULL_VS, PUPIL_FS],
  );
}
// the pictures it goes through. w, h: what is drawn; W, H: what comes out
function finishSize(w, h, W, H) {
  const film = filmOn(),
    kept = DRAW.film === FILM.film && DRAW.old && DRAW.old[0] === W && DRAW.old[1] === H; // (another level, the same screen: what is known of the picture stays, so nothing shows)
  if (DRAW.join) glFreeTarget(DRAW.join);
  DRAW.join = glTarget(w, h);
  if (kept) return;
  FILM.film = DRAW.film;
  DRAW.old = [W, H];
  for (const k of ["old0", "old1", "smear", "quick", "quick2"]) if (DRAW[k]) (glFreeTarget(DRAW[k]), (DRAW[k] = null));
  for (const t of DRAW.glow || []) glFreeTarget(t);
  DRAW.glow = [];
  for (let i = 0, a = W >> 1, b = H >> 1; i < (film ? 6 : 4) && b > 5; i++, a >>= 1, b >>= 1) DRAW.glow.push(glTarget(Math.max(1, a), Math.max(1, b)));
  DRAW.pupil ||= glTarget(1, 1);
  if (film) {
    DRAW.old0 = glTarget(W, H);
    DRAW.old1 = glTarget(W, H);
    DRAW.smear = glTarget(W, H);
    DRAW.quick = glTarget(Math.ceil(W / 16), Math.ceil(H / 16));
    DRAW.quick2 = glTarget(Math.ceil(W / 16), Math.ceil(H / 16));
  }
  FILM.fresh = true;
}
// before a frame: where in its pixels it looks, and whether the last frame is of any use
function finishStart(cam, time) {
  const F = FILM,
    { main } = DRAW,
    e = CAM.eye,
    gone = len3(e[0] - F.eye[0], e[1] - F.eye[1], e[2] - F.eye[2]),
    turned = F.fwd[0] * CAM.fwd[0] + F.fwd[1] * CAM.fwd[1] + F.fwd[2] * CAM.fwd[2];
  F.cut = F.fresh || F.place !== PLACE || gone > 1.5 || turned < 0.75 || Math.abs(F.lens - CAM.lens[5]) > 0.25;
  F.n++;
  if (filmOn()) {
    const s = F.spots[F.n % F.spots.length];
    F.jit[0] = (2 * s[0]) / main.w;
    F.jit[1] = (2 * s[1]) / main.h;
  } else F.jit.fill(0);
  if (F.cut) F.was.set(CAM.vp);
  F.shut = clamp((time - F.time > 0 ? 1 / 60 / clamp(time - F.time, 1 / 240, 0.1) : 1), 0.15, 2); // (the blur of a slow frame is no longer than that of a quick one)
  F.time = time;
}
// what the camera sees, moved by this frame's hair
function viewJit(vp, o = FILM.tmp) {
  const [x, y] = FILM.jit;
  for (let c = 0; c < 16; c += 4) {
    o[c] = vp[c] + x * vp[c + 3];
    o[c + 1] = vp[c + 1] + y * vp[c + 3];
    o[c + 2] = vp[c + 2];
    o[c + 3] = vp[c + 3];
  }
  return o;
}
// tell program p the cameras of this frame and the last, and the frame's noise
function finishView(p, now = CAM.vp, was = FILM.was) {
  gl.uniformMatrix4fv(p.u.uViewIs, false, now);
  gl.uniformMatrix4fv(p.u.uViewWas, false, was);
  finishTick(p);
}
const finishTick = p => gl.uniform1f(p.u.uTick, filmOn() ? 1 + (FILM.n % 61) : 0);
// begin with program p
const finishProg = p => (gl.useProgram(p.p), p.u);
const finishRays = u => {
  const kx = 1 / CAM.lens[0],
    ky = 1 / CAM.lens[5];
  gl.uniform3f(u.uFwd, CAM.fwd[0], CAM.fwd[1], CAM.fwd[2]);
  gl.uniform3f(u.uAcross, CAM.right[0] * kx, CAM.right[1] * kx, CAM.right[2] * kx);
  gl.uniform3f(u.uUpward, CAM.up[0] * ky, CAM.up[1] * ky, CAM.up[2] * ky);
};
// after the half-size pass: everything up to the screen. haze: how thick the air of this room is
function finishDraw(cam, here, haze) {
  const D = DRAW,
    F = FILM,
    { main, air, air2, join, glow, pupil } = D,
    film = filmOn();
  let u;
  // calm the half-size pictures, across and then down
  u = finishProg(progCalm);
  glUse(u.uDepth, 2, main.depth);
  gl.uniform2f(u.uLens, CAM.lens[10], CAM.lens[14]);
  for (const [a, b, x, y] of [
    [air, air2, 1, 0],
    [air2, air, 0, 1],
  ]) {
    glUse(u.uTex, 0, a.tex);
    glUse(u.uTex2, 1, a.more[0]);
    gl.uniform2f(u.uStep, x / a.w, y / a.h);
    drawFull(b.fb, b.w, b.h);
  }
  // together
  u = finishProg(progJoin);
  glUse(u.uTex, 0, main.tex);
  glUse(u.uAir, 1, air.tex);
  glUse(u.uRefl, 2, air.more[0]);
  glUse(u.uSpec, 3, main.more[1]);
  glUse(u.uDepth, 4, main.depth);
  roomlightUse(progJoin, 5);
  gl.uniform2f(u.uSize, main.w, main.h);
  gl.uniform2f(u.uHalf, air.w, air.h);
  gl.uniform2f(u.uLens, CAM.lens[10], CAM.lens[14]);
  gl.uniform1f(u.uFar, haze * 2.3);
  gl.uniform1i(u.uHere, here && here.id < ROOMS_ROOM && here.lit ? here.id : -1);
  finishRays(u);
  drawFull(join.fb, join.w, join.h);
  let out = join;
  if (film) {
    // over time
    const old = F.turn ? D.old1 : D.old0,
      now = F.turn ? D.old0 : D.old1;
    F.turn ^= 1;
    u = finishProg(progTime);
    glUse(u.uTex, 0, join.tex);
    glUse(u.uOld, 1, old.tex);
    glUse(u.uVel, 2, main.more[2]);
    glUse(u.uDepth, 3, main.depth);
    gl.uniform2f(u.uSize, main.w, main.h);
    gl.uniform2f(u.uOut, now.w, now.h);
    gl.uniform2f(u.uJit, (F.jit[0] * main.w) / 2, (F.jit[1] * main.h) / 2);
    gl.uniform1f(u.uFresh, F.cut ? 1 : 0);
    drawFull(now.fb, now.w, now.h);
    out = now;
    // where it moves
    if (SET.smear > 0 && !F.cut && !PACE.loud) {
      // (never in a fight: there you need to see where they are, and the card has enough to do)
      u = finishProg(progQuick);
      glUse(u.uTex, 0, main.more[2]);
      gl.uniform2f(u.uStep, 0.25 / D.quick.w, 0.25 / D.quick.h);
      gl.uniform1i(u.uWide, 0);
      drawFull(D.quick.fb, D.quick.w, D.quick.h);
      glUse(u.uTex, 0, D.quick.tex);
      gl.uniform2f(u.uStep, 1 / D.quick.w, 1 / D.quick.h);
      gl.uniform1i(u.uWide, 1);
      drawFull(D.quick2.fb, D.quick2.w, D.quick2.h);
      u = finishProg(progSmear);
      glUse(u.uTex, 0, now.tex);
      glUse(u.uVel, 1, main.more[2]);
      glUse(u.uQuick, 2, D.quick2.tex);
      glUse(u.uDepth, 3, main.depth);
      gl.uniform2f(u.uOut, now.w, now.h);
      gl.uniform2f(u.uLens, CAM.lens[10], CAM.lens[14]);
      gl.uniform1f(u.uShut, SET.smear * F.shut);
      finishTick(progSmear);
      drawFull(D.smear.fb, D.smear.w, D.smear.h);
      out = D.smear;
    }
  }
  // glow: down, then up again
  u = finishProg(progDown);
  gl.uniform1f(u.uCut, 2.1);
  gl.uniform1f(u.uSqueezed, film ? 1 : 0);
  for (let i = 0; i < glow.length; i++) {
    const a = i ? glow[i - 1] : out;
    if (i === 1) (gl.uniform1f(u.uCut, 0), gl.uniform1f(u.uSqueezed, 0));
    glUse(u.uTex, 0, a.tex);
    gl.uniform2f(u.uStep, 1 / a.w, 1 / a.h);
    drawFull(glow[i].fb, glow[i].w, glow[i].h);
  }
  u = finishProg(progUp);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE);
  gl.uniform1f(u.uMuch, 0.72);
  for (let i = glow.length - 1; i > 0; i--) {
    glUse(u.uTex, 0, glow[i].tex);
    gl.uniform2f(u.uStep, 1 / glow[i].w, 1 / glow[i].h);
    drawFullOver(glow[i - 1].fb, glow[i - 1].w, glow[i - 1].h);
  }
  // the eye
  u = finishProg(progPupil);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  glUse(u.uTex, 0, out.tex);
  gl.uniform1f(u.uSqueezed, film ? 1 : 0);
  gl.uniform1f(u.uKeep, F.cut ? 1 : 0.025);
  drawFullOver(pupil.fb, 1, 1);
  gl.disable(gl.BLEND);
  // the film
  u = finishProg(progFinish);
  glUse(u.uTex, 0, out.tex);
  glUse(u.uGlow, 1, glow[0].tex);
  glUse(u.uPupil, 2, pupil.tex);
  gl.uniform2f(u.uSize, out.w, out.h);
  gl.uniform1f(u.uUp, D.blow);
  gl.uniform1f(u.uFade, cam.fade ?? 1);
  gl.uniform1f(u.uFilm, film ? 1 : 0);
  gl.uniform1f(u.uMuch, 1);
  finishTick(progFinish);
  drawFull(null, cv.width, cv.height);
  // for the next frame
  F.was.set(CAM.vp);
  for (let i = 0; i < 3; i++) ((F.eye[i] = CAM.eye[i]), (F.fwd[i] = CAM.fwd[i]));
  F.lens = CAM.lens[5];
  F.place = PLACE;
  F.fresh = false;
}
// a whole picture laid over what is there
function drawFullOver(target, w, h) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target);
  gl.viewport(0, 0, w, h);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ===== mirrors: real ones. The room is drawn once more as the glass sees it, only where the glass is on the screen, only when you are near =====
// A place's mirrors: PLACE.mirrors = [{ at: [x, y, z] (the middle of the glass), n: [x, 0, z] (the way it looks), w, h, room, steam: 0 to 1, crack }]. mist and clear (0 to 1): full of steam, and how far that has cleared from the middle.
// In it you see yourself: the body of 08c with its own head and your own hands (a mover's `ghost`: 1 only in mirrors, 2 nowhere; both cast shadows)
const MIRROR = { far: 6, p: null, vao: null, to: [null, null], rect: [new Float32Array(4), new Float32Array(4)], v: [0, 0, 0], on: [null, null], far2: [0, 0] }; // (two at once: the two nearest)
const MIRROR_VS = `uniform mat4 uView; uniform vec3 uAt, uX, uY; out vec2 vP;
void main() { vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vP = q; gl_Position = uView * vec4(uAt + uX * q.x + uY * q.y, 1.); }`;
const MIRROR_FS =
  `in vec2 vP; uniform sampler2D uTex; uniform vec2 uSize, uHalf; uniform float uSteam, uCrack, uMist, uClear; uniform vec3 uBreath; uniform vec4 uWipe, uHand; out vec4 o;` +
  NOISE_GLSL +
  `
void main() {
  vec2 p = vP * uHalf, c = floor(p / .008) * .008, e = uHalf - abs(p); // metres on the glass; the dirt lies on it in small squares
  float edge = min(e.x, e.y), seed = uHalf.x * 31.;
  vec2 at = gl_FragCoord.xy / uSize;
  // a broken corner: its pieces hang a little askew
  float crack = 0.;
  if (uCrack > .5) {
    vec2 k = vec2(-p.x, p.y) - uHalf; // (the corner over your right shoulder)
    float a = dot(k, normalize(vec2(1., .8))) + .27 + .012 * sin(p.y * 40.), b = dot(k, normalize(vec2(-.5, 1.))) + .03, d = dot(k, normalize(vec2(.25, -1.))) - .1;
    if (a > 0.) { at += b > 0. ? vec2(.006, .004) : vec2(-.004, .007); crack = max(step(abs(b), .0014), step(abs(d), .0012) * step(b, 0.)); if (d > 0. && b < 0.) at += vec2(.005, -.006); }
    crack = max(crack, step(abs(a), .0016));
  }
  vec3 s = textureLod(uTex, at, 0.).rgb;
  float dirt = noise(c * 9. + seed) * .6 + noise(c * 31. + seed) * .4, spots = h2(floor(p / .008) + seed);
  s *= vec3(.86, .93, .9) * mix(.8, 1., smoothstep(.0, .12, edge + dirt * .05));
  s = mix(s, vec3(.02, .02, .024), step(edge + .045 * (noise(c * 24. + seed) - .5) + .012 * spots, .006)); // the silver has gone along the edge
  s = mix(s, s * .55, step(.9975, spots));
  vec2 q = floor(p / .004) * .004; // scratches: a few short thin ones askew, faint, so that they never cut through you
  float line = 0.;
  for (int i = 0; i < 5; i++) {
    float f = float(i), t = h2(vec2(f, seed)) * 1.6 - .3, l = abs(q.x * cos(t) + q.y * sin(t) - (h2(vec2(seed, f)) - .5) * uHalf.x * 1.7 + .006 * sin(q.y * 9. + f));
    line += step(l, .0021) * step(.7, noise(q * 6. + f * 7.));
  }
  s += min(line, 1.) * (.006 + dot(s, vec3(.045)));
  vec3 grey = (textureLod(uTex, at + vec2(.012, .006), 0.).rgb + textureLod(uTex, at - vec2(.012, .004), 0.).rgb + textureLod(uTex, at + vec2(-.005, .014), 0.).rgb) / 3.; // what steam or grime makes of it
  float fog = clamp(uSteam * (1.25 - (p.y / uHalf.y * .5 + .5) * 1.5) + (dirt - .72) * .9 + smoothstep(.13, .0, edge) * .5 + uBreath.z * smoothstep(.1, .02, length((p - uBreath.xy) * vec2(1., 1.25)) + dirt * .02), 0., .85);
  fog = floor(fog * 7.) / 7.;
  s = mix(s, grey * .75 + vec3(.012, .013, .013), fog);
  if (uMist > 0.) { // a glass full of steam, that clears from its middle outward (36c): you are a soft shape in it
    float far = length(p / uHalf * vec2(.8, .62)) + (noise(c * 7. + seed) - .5) * .34 + (dirt - .5) * .12, r = uClear * 1.75 - .35;
    float m = floor(smoothstep(r, r + .35, far) * uMist * 7. + .5) / 7., drop = 0.;
    if (uWipe.w > 0.) { // where your hand has been (from uWipe.xy across to uWipe.z, so far: uWipe.w; uHand: the arc, half the hand's width and height)
      float v = clamp((c.x - uWipe.x) / (uWipe.z - uWipe.x), 0., uWipe.w);
      vec2 d = abs(c + .004 - vec2(mix(uWipe.x, uWipe.z, v), uWipe.y + uHand.x * sin(3.14159 * v))) - uHand.yz + .035;
      float sd = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - .035 + (h2(floor(p / .008) + seed + 3.) - .5) * .014;
      if (sd < 0.) m = min(m, floor((h2(vec2(floor(c.y / .024), seed)) > .66 ? 2. : 1.) * uMist * (1. - uClear) + .5) / 7.); // a haze and thin streaks left in it
      // a few drops at its lower edge, each with a short run under it; they dry as the steam thins
      float col = floor(p.x / .008), low = uWipe.y - uHand.z + uHand.x * sin(3.14159 * v), under = low - p.y, run = .008 + .026 * h2(vec2(col, seed + 7.));
      if (h2(vec2(col, seed + 5.)) > .72 && abs(c.x - mix(uWipe.x, uWipe.z, v)) < uHand.y && under > 0. && under < run) drop = uMist * (1. - uClear) * (under > run - .008 ? 1. : .4);
    }
    if (m > 0.) {
      vec3 soft = vec3(0.);
      for (int i = 0; i < 12; i++) { float a = float(i) * 2.4, l = .004 + .0021 * float(i); soft += textureLod(uTex, at + vec2(cos(a), sin(a)) * l * vec2(uSize.y / uSize.x, 1.), 0.).rgb; }
      vec3 milk = mix(soft / 12. * 1.35, vec3(.13, .16, .165), .24) * (.93 + .14 * h2(floor(p / .008) + seed)) * (.9 + .2 * noise(c * 5. + seed));
      s = mix(s, milk, m * .93);
    }
    if (drop > 0.) s = mix(s, grey * .8 + vec3(.14, .17, .18), drop * .8);
  }
  s = mix(s, vec3(.02), crack * .8);
  o = vec4(s, 0.);
}`;
// the mirrors to draw this frame: the two nearest before you whose glass is on the screen. Their rectangles go into MIRROR.rect
function mirrorSeen() {
  const on = MIRROR.on,
    at = MIRROR.far2;
  on[0] = on[1] = null;
  at[0] = at[1] = MIRROR.far;
  for (const M of PLACE.mirrors || []) {
    const e = CAM.eye,
      d = (e[0] - M.at[0]) * M.n[0] + (e[2] - M.at[2]) * M.n[2],
      far = len3(e[0] - M.at[0], e[1] - M.at[1], e[2] - M.at[2]);
    if (d < 0.05 || far > at[1] || !M.room.seen.on) continue;
    const x = Math.abs(M.n[2]) * M.w * 0.5,
      z = Math.abs(M.n[0]) * M.w * 0.5;
    if (!boxOnScreen([M.at[0] - x, M.at[1] - M.h / 2, M.at[2] - z, M.at[0] + x, M.at[1] + M.h / 2, M.at[2] + z], M.room.seen.box)) continue;
    const i = far > at[0] ? 1 : 0;
    if (!i) ((at[1] = at[0]), (on[1] = on[0]), MIRROR.rect[1].set(MIRROR.rect[0]));
    at[i] = far;
    on[i] = M;
    MIRROR.rect[i].set(RECT);
  }
}
// a way or a point turned over in the glass of M, in place
function mirrorFlip(v, M, point) {
  const d = 2 * ((v[0] - (point ? M.at[0] : 0)) * M.n[0] + (v[2] - (point ? M.at[2] : 0)) * M.n[2]);
  v[0] -= d * M.n[0];
  v[2] -= d * M.n[2];
}
// draw what is in the glass, into a picture of its own; the camera is put back after (camSet)
function mirrorDraw(cam, here) {
  mirrorSeen();
  for (let i = 0; i < 2; i++) if (MIRROR.on[i]) mirrorOne(i, cam, here);
}
// one of them, into its own picture
function mirrorOne(i, cam, here) {
  const M = MIRROR.on[i],
    main = DRAW.main;
  let to = MIRROR.to[i];
  if (!to || to.w !== main.w || to.h !== main.h) {
    if (to) glFreeTarget(to);
    to = MIRROR.to[i] = glTarget(main.w, main.h, true);
  }
  // the same eye, turned over: it stands behind the glass, and what lies between is cut away (the near plane lies in the glass)
  const C = CAM,
    P = C.lens;
  mirrorFlip(C.eye, M, true);
  for (const v of [C.fwd, C.right, C.up, C.back]) mirrorFlip(v, M);
  matView(C.eye, C.right, C.up, C.back, C.view);
  const V = C.view,
    n = [0, 1, 2].map(i => V[i] * M.n[0] + V[8 + i] * M.n[2]),
    a = [M.at[0] + M.n[0] * 0.004, M.at[1], M.at[2] + M.n[2] * 0.004],
    q = [0, 1, 2].map(i => V[i] * a[0] + V[4 + i] * a[1] + V[8 + i] * a[2] + V[12 + i]),
    w = -(n[0] * q[0] + n[1] * q[1] + n[2] * q[2]),
    k = 2 / ((n[0] * Math.sign(n[0])) / P[0] + (n[1] * Math.sign(n[1])) / P[5] - n[2] + (w * (1 + P[10])) / P[14]);
  matMul(P, V, C.vp);
  // (rooms are looked for with the plain lens, then the near plane is laid into the glass)
  const rect = MIRROR.rect[i];
  FULL.set(rect);
  roomsLook(M.room);
  FULL.set([-1, -1, 1, 1]);
  P[2] = n[0] * k;
  P[6] = n[1] * k;
  P[10] = n[2] * k + 1;
  P[14] = w * k;
  matMul(P, V, C.vp);
  DRAW.main = to;
  gl.bindFramebuffer(gl.FRAMEBUFFER, to.fb);
  gl.viewport(0, 0, main.w, main.h);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const p = progScene;
  sceneProg(p, 1);
  drawRooms(p, false);
  drawEyes(p, true);
  glassOn(true);
  drawRooms(p, true);
  glassOn(false);
  DRAW.main = main;
  camSet(cam);
  roomsLook(here);
}
// its program, made once (behind the first menu: 68)
const mirrorProg = () => (MIRROR.p ||= glPrograms([MIRROR_VS, MIRROR_FS])[0]);
// the glass itself, in the room, with the picture on it
function mirrorShow() {
  for (let i = 0; i < 2; i++) if (MIRROR.on[i]) mirrorGlass(i);
}
// one glass with its picture
function mirrorGlass(i) {
  const M = MIRROR.on[i],
    p = mirrorProg(),
    x = M.w / 2;
  gl.useProgram(p.p);
  glMarks(false);
  gl.uniformMatrix4fv(p.u.uView, false, viewJit(CAM.vp));
  gl.uniform3f(p.u.uAt, M.at[0], M.at[1], M.at[2]);
  gl.uniform3f(p.u.uX, -M.n[2] * x, 0, M.n[0] * x);
  gl.uniform3f(p.u.uY, 0, M.h / 2, 0);
  gl.uniform2f(p.u.uSize, DRAW.main.w, DRAW.main.h);
  gl.uniform2f(p.u.uHalf, x, M.h / 2);
  gl.uniform1f(p.u.uSteam, M.steam || 0);
  gl.uniform1f(p.u.uCrack, M.crack ? 1 : 0);
  gl.uniform1f(p.u.uMist, M.mist || 0);
  gl.uniform1f(p.u.uClear, M.clear || 0);
  const W = M.mist && M.wipe;
  gl.uniform4f(p.u.uWipe, W ? W[0] : 0, W ? W[1] : 0, W ? W[2] : 1, W ? W[3] : 0);
  gl.uniform4f(p.u.uHand, W ? W[4] : 0, W ? W[5] : 0, W ? W[6] : 0, 0);
  // your breath on it, when you stand near
  const e = CAM.eye,
    near = clamp(1.6 - len2(e[0] - M.at[0], e[2] - M.at[2]) * 1.9, 0, 1),
    out = Math.max(0, Math.sin(time * 1.35 + 2));
  gl.uniform3f(p.u.uBreath, (e[0] - M.at[0]) * -M.n[2] + (e[2] - M.at[2]) * M.n[0], e[1] - M.at[1] - 0.13, near * (0.12 + 0.5 * out * out));
  glUse(p.u.uTex, 5, MIRROR.to[i].tex);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.activeTexture(gl.TEXTURE5);
  gl.bindTexture(gl.TEXTURE_2D, null);
  glMarks(true);
  gl.useProgram(progScene.p);
}

// ===== space: the long dark between places. Drawn before the rooms, with a camera of its own, so it stands behind every window =====
// A place that has it gives `space: spaceMake({ things, ... })`. The rooms never move: the ship is a turn and a spot in space (SPACE.ship),
// and the cabin's camera is carried by it. A thing: { mesh, mat, hidden }, its mesh a Boxes list in metres (hundreds of them).
// One hard light far off (the great station's lamp), a shadow map for what stands still, your head lamp, the eight nearest small lights.
// On top: stars, dust that streaks as you go, and sprites (shots, fire, smoke, marks), all written into arrays made once.
const SPACE = {
  on: null, // the space of the place you are in
  ship: { at: new Float64Array(3), yaw: 0, pitch: 0, roll: 0, mat: new Float32Array(16), back: new Float32Array(16), vel: new Float64Array(3) },
  seat: [0, 0, 0], // the spot of the cabin that is the ship's middle (the pilot's eyes)
  view: new Float32Array(16), vp: new Float32Array(16), lens: new Float32Array(16), vpm: new Float32Array(16), tmp: new Float32Array(16),
  vpj: new Float32Array(16), was: new Float32Array(16), eyeWas: new Float64Array(3), wasOn: null, cut: true, // (for the picture over time: 06c)
  eye: new Float64Array(3), right: new Float64Array(3), up: new Float64Array(3), fwd: new Float64Array(3),
  sun: new Float64Array([0.62, 0.16, -0.77]),
  far: 14000, near: 0.6,
  maps: 2048, // the side of the still shadow map
  epoch: null,
  lights: [], // small lights: { at, c, reach, on }
  lamp: 1, // your head lamp
  streak: 0.03, // seconds of travel a speck of dust is drawn long
  count: 0,
}; // prettier-ignore
const SPRITES = { max: 2000, n: 0, d: null }; // 12 numbers each: a, b, width, kind, colour, solid
const SPR = { glow: 0, orb: 1, ring: 2, smoke: 3, beam: 4, mark: 5, line: 6 };
let progSpace, progSky, progStar, progDrift, progSprite, spaceSunMap, spriteBuf, spriteVao;

// ----- shaders -----
const SPACE_SKY_GLSL =
  NOISE_GLSL +
  `
uniform vec3 uSun;
// the dark itself: old dust in bands, warmer toward the light
vec3 sky(vec3 d) {
  float n = noise(d.xy * 3.1 + d.z * 2.3) * .55 + noise(d.zy * 6.7 + d.x * 5.) * .3 + noise(d.xz * 15. + d.y * 9.) * .15;
  float band = exp(-pow((d.y * .9 + d.x * .28 - .05 + (n - .5) * .5) * 2.6, 2.)), s = max(dot(d, uSun), 0.);
  vec3 c = vec3(.0022, .0028, .0068) + vec3(.0085, .0052, .0065) * band * smoothstep(.3, .75, n);
  c += vec3(.020, .0085, .0034) * pow(s, 6.) * (.25 + band * n * 1.9) + vec3(.075, .030, .010) * pow(s, 90.) * (.3 + n * 1.2) + vec3(.5, .26, .11) * pow(s, 900.);
  return c;
}`;
const SKY_FS =
  `in vec2 vUv; uniform vec3 uFwd, uAcross, uUpward, uEye, uEyeWas;` +
  MARKS_GLSL +
  SPACE_SKY_GLSL +
  `
void main() { vec2 n = vUv * 2. - 1.; vec3 d = normalize(uFwd + uAcross * n.x + uUpward * n.y); float s = max(dot(d, uSun), 0.);
  o = vec4(sky(d) + vec3(1., .72, .42) * (smoothstep(.99985, .99996, s) * 9. + pow(s, 2600.) * 1.1), 0.); marks(-d, 1., vec3(0.), -1, uEye + d * 9000., uEyeWas + d * 9000.); }`;
const STAR_VS = `
uniform mat4 uView; uniform vec3 uEye; out vec3 vC; float h1(float n) { return fract(sin(n * 91.345) * 47453.545); }
void main() { float n = float(gl_VertexID), z = h1(n + .3) * 2. - 1., a = h1(n + .7) * 6.2832, r = sqrt(1. - z * z), k = h1(n + .9);
  vec3 d = vec3(cos(a) * r, z, sin(a) * r); if (h1(n + .15) < .55) d.y = d.y * .22 - d.x * .3; d = normalize(d);
  vC = mix(vec3(.55, .66, 1.), vec3(1., .74, .5), step(.6, h1(n + .5))) * (.03 + pow(k, 9.) * .75);
  gl_Position = uView * vec4(uEye + d * 9000., 1.); gl_PointSize = k > .985 ? 2. : 1.; }`;
const DRIFT_VS = `
uniform mat4 uView; uniform vec3 uEye, uVel, uSun; out vec3 vC; float h1(float n) { return fract(sin(n * 91.345) * 47453.545); }
void main() { float n = float(gl_VertexID >> 1), B = n < 260. ? 46. : 190.; vec3 q = vec3(h1(n + .1), h1(n + .4), h1(n + .7)),
  p = uEye + (fract(q - uEye / B) - .5) * B; float d = length(p - uEye);
  p -= uVel * float(gl_VertexID & 1); vec4 s = uView * vec4(p, 1.); float k = smoothstep(B * .5, B * .28, d) * smoothstep(1.5, 5., d);
  vC = mix(vec3(.16, .17, .24), vec3(.42, .27, .15), h1(n + .9)) * k * (.35 + .65 * h1(n + .2)) * (gl_VertexID % 2 == 1 ? .25 : 1.); gl_Position = s; gl_PointSize = 1.; }`;
const LIT_FS = `in vec3 vC; out vec4 o; void main() { o = vec4(vC, 0.); }`;
const SPACE_VS =
  BOX_VS +
  `
out vec3 vW, vN, vTu, vTv; out vec2 vQ; flat out vec2 vS; flat out vec4 vCol, vMat; flat out float vRim; uniform mat4 uModelWas; out vec3 vWas;
void main() {` +
  BOX_CORNER +
  `
  vWas = (uModelWas * vec4(mid + turn(qt, dd * (c - .5)), 1.)).xyz; mat3 m = mat3(uModel); vW = w.xyz; vN = m * turn(qt, n); vTu = m * turn(qt, tu); vTv = m * turn(qt, tv); vS = vec2(dot(d, tu), dot(d, tv)); vQ = q * vS;
  vCol = aCol; vMat = vec4(float(bits & 15), aMat.yzw); vRim = float((bits >> 4) & 7) / 7.; gl_Position = gone ? vec4(2., 2., 2., 1.) : uView * w; }`;
const SPACE_FS =
  `
in vec3 vW, vN, vTu, vTv; in vec2 vQ; flat in vec2 vS; flat in vec4 vCol, vMat; flat in float vRim;
uniform vec3 uEye, uFwd; uniform mat4 uSunMat; uniform highp sampler2DShadow uSunMap; uniform float uT, uFlash, uLampOn, uIn, uSunK, uMist; uniform vec4 uAt[8]; uniform vec3 uLit[8]; uniform sampler2DArray uMats; in vec3 vWas;` +
  MARKS_GLSL +
  GLOSS_GLSL +
  SPACE_SKY_GLSL +
  `
void main() {
  vec3 N = normalize(vN), base = vCol.rgb * vCol.rgb, away = vW - uEye; float dist = length(away); vec3 dir = away / dist;
  vec2 ft = max(fwidth(vQ), vec2(1e-5)); float foot = max(ft.x, ft.y), T = uT, fine = clamp(log2(T / (foot * 2.)), 0., 6.), T1 = T * exp2(-floor(fine)), near = clamp(1.7 - foot / T * .7, 0., 1.);
  vec2 tq = (floor(vQ / T1) + .5) * T1; float seed = vMat.z * 255., wear = vMat.w, kind = vMat.x;
  float mist = .62 * uMist * (1. - exp(-pow(dist / 4200., 1.2))); vec3 far = min(sky(dir), vec3(.05)) * 1.1;
  marks(N, 1., vec3(0.), -1, vW, vWas);
  if (vMat.y > 0.) { o = vec4(mix(base * (.4 + vMat.w * 7.), far, mist * .7), 0.); return; }
  // the plate's own map (03b), as big as its pixels: it leans, it is worn smooth here and there
  vec4 map = texture(uMats, vec3(vQ / (uT * 26.) + vec2(seed * .377, seed * .619), 0.)), map2 = texture(uMats, vec3(vQ / (uT * 90.) + seed * .21, 0.)); vec2 lean = (map.xy + map2.xy * 1.4 - 1.2) * .45 * smoothstep(.0, .5, abs(dot(N, dir))) * mix(.3, 1., smoothstep(3., 12., dist)); vec3 Ng = N; N = normalize(N + vTu * lean.x + vTv * lean.y);
  float rough = max(clamp(.52 + (map.z + map2.z - 1.) * .55, .2, 1.), mix(.62, .2, smoothstep(3., 12., dist))), nv = max(dot(N, -dir), .03);
  float big = noise(tq * .06 / uT + seed) - .5, mid = noise(tq * .31 / uT + seed * 3.) - .5, grain = (h2(floor(vQ / T1) + seed * 17.) - .5) * near;
  vec3 c = base * (1. + big * .7 * wear + mid * .4 * wear + grain * .16), add = vec3(0);
  if (kind < .5) { // hull plate: smaller plates let into it, their seams, rust that runs from them, soot
    vec2 ps = uT * vec2(15., 11.), pq = tq / ps + vec2(seed, seed * .7), id = floor(pq), f = abs(fract(pq) - .5) * 2.; float t = h2(id + seed);
    c *= .8 + .42 * t * wear + .1; float seam = max(smoothstep(1. - 1.6 * uT / ps.x, 1., f.x), smoothstep(1. - 1.6 * uT / ps.y, 1., f.y));
    c *= 1. - .55 * seam * near; float ru = noise(tq * vec2(.21, .045) / uT + seed) * .6 + noise(tq * .5 / uT + seed * 2.) * .4; c = mix(c, vec3(.105, .036, .014), smoothstep(.6, .82, ru + .16 * seam + .14 * (t - .5)) * wear * .85);
    c = mix(c, vec3(.012, .012, .018), smoothstep(.66, .8, noise(tq * .085 / uT + seed * 1.7)) * wear * .75);
    if (t > .95) c = mix(c, vec3(.24, .075, .022), .6 * wear); // a plate from another ship
  } else if (kind > 5.5 && kind < 6.5) { // rows of small windows, most of them dark
    vec2 cs = vec2(1.9, 3.2) * uT / .5, id = floor(tq / cs), f = fract(tq / cs); float on = step(1. - .55 * wear * smoothstep(.25, .7, noise(id * .21 + seed)), h2(id + seed)), in1 = step(.22, f.x) * step(f.x, .78) * step(.3, f.y) * step(f.y, .72);
    float sharp = clamp(1.4 - foot / cs.x * 2.2, 0., 1.); vec3 lit = mix(vec3(1., .5, .17), vec3(.75, .8, .9), step(.86, h2(id + 9.)));
    add = lit * mix(.11 * wear, on * in1 * (.5 + 1.3 * h2(id + 3.)), sharp) * 1.5; c = mix(c, vec3(.008, .01, .018), in1 * near);
  } else if (kind > 3.5 && kind < 4.5) c = mix(vec3(.012, .012, .02), base, step(.5, fract((tq.x + tq.y) / uT * .09)));
  // the edges, rubbed bare; only light brings them out
  vec2 wide = max(vec2(uT * .55), ft), e = min(vQ, vS - vQ), on2 = step(e, wide) * smoothstep(3., 9., vS / ft); float rim = max(on2.x, on2.y) * vRim * .6 * smoothstep(.25, .6, noise(vQ * .2 / uT + seed)) * clamp(uT * 3. / foot, .25, 1.);
  vec3 bare = vec3(.62, .37, .17), light = vec3(0); float flat_ = dot(Ng, uSun), nl = uIn > .5 ? -.2 : flat_ <= 0. ? min(flat_, dot(N, uSun)) : dot(N, uSun) * smoothstep(0., .15, flat_); // (uIn: in a hall, where no far light comes)
  if (nl > 0.) { vec4 s = uSunMat * vec4(vW + Ng * (1.2 + dist * .0012), 1.); vec3 q = s.xyz * .5 + .5; float k = 1.;
    if (q.x > 0. && q.x < 1. && q.y > 0. && q.y < 1. && q.z < 1.) k = texture(uSunMap, vec3(q.xy, q.z - .0008));
    light += vec3(2.15, 1.42, .84) * uSunK * nl * k; vec3 h = normalize(uSun - dir); add += vec3(2.15, 1.42, .84) * uSunK * gloss(mix(vec3(.05), c * 1.4 + .04, .35), rough * rough, nl, nv, max(dot(N, h), 0.), max(dot(-dir, h), 0.)) * nl * k * map.w; }
  vec3 amb = vec3(.011, .017, .036) * (1. + .5 * N.y) + vec3(.02, .022, .035) * max(-nl, 0.) * .7;
  float spot = smoothstep(.93, .985, dot(dir, uFwd)) * uLampOn / (1. + dist * dist * .0011) * max(dot(N, -dir), 0.); light += vec3(.75, .85, 1.) * spot * 1.5;
  for (int i = 0; i < 8; i++) { if (uAt[i].w <= 0.) break; vec3 to = uAt[i].xyz - vW; float d = length(to), k = max(0., 1. - d / uAt[i].w); light += uLit[i] * k * k * (.25 + .75 * max(dot(N, to / d), 0.)); }
  if (uIn < .5) { vec3 r = reflect(dir, N); add += (sky(r) + vec3(.010, .013, .024) * (.6 + .4 * r.y)) * glossAll(vec3(.10), rough, nv) * 2. * map.w; } // (what the dark itself gives back)
  rim *= .05 + .95 * smoothstep(.02, .5, dot(light, vec3(.4, .5, .1)));
  vec3 col = mix(c, bare, rim) * (light + amb) + add; col = mix(col, vec3(1., .85, .7) * 2.2, uFlash);
  o = vec4(mix(col, far, mist), 0.); }`;
const SPRITE_VS = `
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aK; layout(location=3) in vec4 aC;
uniform mat4 uView; uniform vec3 uEye, uRight, uUp; uniform float uThin; out vec2 vP; flat out vec4 vC; flat out vec3 vK; flat out float vPix;
const vec2 Q[6] = vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
void main() { vec2 q = Q[gl_VertexID]; vec3 d = aB - aA; float l = length(d), far = length(aA - uEye), w = max(aK.x, far * uThin * (aK.y > 5.5 ? .55 : .9)); vec3 x = uRight, y = uUp, m = (aA + aB) * .5;
  if (l > .01) { x = d / l; y = normalize(cross(x, m - uEye)); } vP = vec2(q.x * (l * .5 + w) / w, q.y); vK = vec3(aK.y, l * .5 / w, fract(aA.x * .37 + aA.z * .11)); vC = aC; vPix = far * uThin / w;
  gl_Position = uView * vec4(m + x * q.x * (l * .5 + w) + y * q.y * w, 1.); }`;
const SPRITE_FS =
  `in vec2 vP; flat in vec4 vC; flat in vec3 vK; flat in float vPix; out vec4 o;` +
  NOISE_GLSL +
  `
void main() { vec2 p = vP; p.x = sign(p.x) * max(0., abs(p.x) - vK.y); float r = length(p), k = vK.x; if (r > 1.) discard;
  if (k < .5) o = vec4(vC.rgb * pow(1. - r, 2.4) * vC.a, 0.); // a glow
  else if (k < 1.5) { // a shot: a white heart, a thick ring of its colour, a dark edge so it reads on anything, a glow round it
    float in0 = step(r, .22), in1 = step(r, .56), in2 = step(r, .64); vec3 c = mix(vC.rgb * 1.25, vec3(3.4, 3.3, 3.1), in0) * in1;
    if (vC.a > 1.5) c = mix(vec3(3.2), vC.rgb * 1.2, step(r, .3)) * in1; // (it will hit you: white, with its colour at the heart)
     o = vec4(c + vC.rgb * .3 * pow(1. - r, 1.6) * (1. - in1), max(in1, in2 * .8)); }
  else if (k < 2.5) o = vec4(vC.rgb * step(1. - max(vPix * 1.3, .05), r) * vC.a, 0.); // a thin ring
  else if (k < 3.5) { float n = noise(p * 2.3 + vK.z * 90.) * .65 + noise(p * 6. + vK.z * 31.) * .35, a = vC.a * smoothstep(1., .35, r + (n - .5) * .9); o = vec4(vC.rgb * a * (.5 + n), a); } // smoke
  else if (k < 4.5) o = vec4(mix(vC.rgb * 2.2, vec3(4., 3.7, 3.), step(r, .4)) * step(r, .75) + vC.rgb * pow(1. - r, 2.), step(r, .6)); // a beam
  else if (k > 5.5) o = vec4(vC.rgb, 0.); // a thin flat line: light on glass
  else { vec2 a = abs(p); float e = max(a.x, a.y) * 1.42, t = max(vPix * 1.6, .06); o = vec4(vC.rgb * vC.a * step(1. - t, e) * step(e, 1.) * step(.62, min(a.x, a.y) * 1.42), 0.); } } // four corners`;

// ----- getting it ready -----
// a space for a place: things [{ mesh, mat }], lights, sun (the way its light comes from), hits: big hulls as thick lines { a, b, r }
function spaceMake(o) {
  return { things: [], lights: [], hits: [], middle: [0, 0, 0], reach: 900, ...o };
}
// a thing at `at`, turned by yaw, pitch, roll
function spaceThing(mesh, at, turn = [0, 0, 0], o = {}) {
  const t = { mesh, mat: new Float32Array(16), still: true, hidden: false, flash: 0, ...o };
  spacePose(t.mat, at[0], at[1], at[2], turn[0], turn[1], turn[2]);
  return t;
}
// write the matrix of a thing that looks along yaw, pitch (its own x), rolled about it
function spacePose(m, x, y, z, yaw, pitch, roll) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll), u0 = -cy * sp, u2 = -sy * sp; // prettier-ignore
  m[0] = cy * cp;
  m[1] = sp;
  m[2] = sy * cp;
  m[4] = u0 * cr + sy * sr;
  m[5] = cp * cr;
  m[6] = u2 * cr - cy * sr;
  m[8] = -sy * cr + u0 * sr;
  m[9] = cp * sr;
  m[10] = cy * cr + u2 * sr;
  m[3] = m[7] = m[11] = 0;
  m[12] = x;
  m[13] = y;
  m[14] = z;
  m[15] = 1;
  return m;
}
// a big hull as a thick line: from x0 to x1 along its own x, r thick
const spaceLine = (m, x0, x1, r) => ({ a: [0, 1, 2].map(i => m[12 + i] + m[i] * x0), b: [0, 1, 2].map(i => m[12 + i] + m[i] * x1), r });
// its programs and what they need, made at load (drawMake in 06) and again if the card was taken away
function spaceCards() {
  [progSpace, progSky, progStar, progDrift, progSprite] = glPrograms([SPACE_VS, SPACE_FS], [FULL_VS, SKY_FS], [STAR_VS, LIT_FS], [DRIFT_VS, LIT_FS], [SPRITE_VS, SPRITE_FS]); // prettier-ignore
  const i = gl.getUniformBlockIndex(progSpace.p, "Lamps");
  if (i !== gl.INVALID_INDEX) gl.uniformBlockBinding(progSpace.p, i, 0);
  SPRITES.d ||= new Float32Array(SPRITES.max * 12);
  spriteBuf = gl.createBuffer();
  spriteVao = gl.createVertexArray();
  gl.bindVertexArray(spriteVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
  gl.bufferData(gl.ARRAY_BUFFER, SPRITES.d.byteLength, gl.DYNAMIC_DRAW);
  [3, 3, 2, 4].reduce((at, n, k) => (gl.enableVertexAttribArray(k), gl.vertexAttribPointer(k, n, gl.FLOAT, false, 48, at), gl.vertexAttribDivisor(k, 1), at + n * 4), 0);
  gl.bindVertexArray(null);
  const fb = gl.createFramebuffer(),
    tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SPACE.maps, SPACE.maps);
  glSampling(gl.TEXTURE_2D, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
  spaceSunMap = { fb, tex, mat: new Float32Array(16) };
}
// what the card needs of this place: the meshes and the sun's map whenever the place (or the card) is new
function spaceReady(S) {
  if (SPACE.on === S && SPACE.epoch === DRAW.near) return;
  SPACE.on = S;
  SPACE.epoch = DRAW.near;
  const l = len3(...(S.sun || SPACE.sun));
  for (let i = 0; i < 3; i++) SPACE.sun[i] = (S.sun || SPACE.sun)[i] / l;
  const meshes = new Set(S.things.map(t => t.mesh));
  for (const m of meshes) if (!m.gpu || !DRAW.packs.includes(m.gpu)) m.gpu = drawPack(m, m.cell || 60); // (mostly there already: placeSteps)
  spaceSun(S);
}
// the still shadow map: a box of space as the far light sees it
function spaceSun(S) {
  const s = SPACE.sun,
    k = 1 / Math.sqrt(s[0] * s[0] + s[2] * s[2]),
    r = [s[2] * k, 0, -s[0] * k],
    u = [s[1] * r[2] - s[2] * r[1], s[2] * r[0] - s[0] * r[2], s[0] * r[1] - s[1] * r[0]],
    R = S.reach,
    eye = S.middle.map((v, i) => v + s[i] * R),
    lens = new Float32Array(16);
  lens[0] = lens[5] = 1 / R;
  lens[10] = -1 / R;
  lens[14] = -1;
  lens[15] = 1;
  matMul(lens, matView(eye, r, u, [...s]), spaceSunMap.mat);
  const p = progShadow,
    from = S.middle.map((v, i) => v + s[i] * 1e5);
  gl.useProgram(p.p);
  gl.bindFramebuffer(gl.FRAMEBUFFER, spaceSunMap.fb);
  gl.viewport(0, 0, SPACE.maps, SPACE.maps);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL);
  gl.polygonOffset(2, 3);
  gl.uniform1f(p.u.uThin, 0);
  gl.uniformMatrix4fv(p.u.uView, false, spaceSunMap.mat);
  for (const t of S.things) if (t.still && !t.noShade) drawMover(p, t.mesh, t.mat, from, false);
  gl.disable(gl.POLYGON_OFFSET_FILL);
}

// ----- one frame -----
// where the camera of the cabin is in space, carried by the ship
function spaceCam() {
  const S = SPACE,
    h = S.ship,
    m = h.mat,
    C = CAM;
  spacePose(m, h.at[0], h.at[1], h.at[2], h.yaw, h.pitch, h.roll);
  for (let i = 0; i < 3; i++) {
    const x = m[i], y = m[4 + i], z = m[8 + i]; // prettier-ignore
    S.eye[i] = h.at[i] + x * (C.eye[0] - S.seat[0]) + y * (C.eye[1] - S.seat[1]) + z * (C.eye[2] - S.seat[2]);
    S.right[i] = x * C.right[0] + y * C.right[1] + z * C.right[2];
    S.up[i] = x * C.up[0] + y * C.up[1] + z * C.up[2];
    S.fwd[i] = x * C.fwd[0] + y * C.fwd[1] + z * C.fwd[2];
  }
  if (CHASE.out) chaseCam(); // (seen from outside: 31b)
  const v = S.view, r = S.right, u = S.up, f = S.fwd, e = S.eye; // prettier-ignore
  for (let i = 0; i < 3; i++) ((v[i * 4] = r[i]), (v[i * 4 + 1] = u[i]), (v[i * 4 + 2] = -f[i]), (v[i * 4 + 3] = 0));
  v[12] = -(r[0] * e[0] + r[1] * e[1] + r[2] * e[2]);
  v[13] = -(u[0] * e[0] + u[1] * e[1] + u[2] * e[2]);
  v[14] = f[0] * e[0] + f[1] * e[1] + f[2] * e[2];
  v[15] = 1;
  S.lens.set(C.lens);
  const k = 1 / (S.near - S.far);
  S.lens[10] = (S.far + S.near) * k;
  S.lens[14] = 2 * S.far * S.near * k;
  matMul(S.lens, v, S.vp);
}
// the eight lights nearest the camera, for the card
const SPLIT = { at: new Float32Array(32), c: new Float32Array(24), d: new Float32Array(8), far: 0 };
function spaceLight(x, y, z, reach, r, g, b) {
  const L = SPLIT,
    dx = x - SPACE.eye[0], dy = y - SPACE.eye[1], dz = z - SPACE.eye[2], // prettier-ignore
    d = Math.sqrt(dx * dx + dy * dy + dz * dz) / reach;
  let i = 0;
  while (i < 8 && L.d[i] <= d) i++;
  if (i > 7) return;
  for (let k = 7; k > i; k--) {
    L.d[k] = L.d[k - 1];
    for (let j = 0; j < 4; j++) L.at[k * 4 + j] = L.at[k * 4 - 4 + j];
    for (let j = 0; j < 3; j++) L.c[k * 3 + j] = L.c[k * 3 - 3 + j];
  }
  L.d[i] = d;
  L.at[i * 4] = x;
  L.at[i * 4 + 1] = y;
  L.at[i * 4 + 2] = z;
  L.at[i * 4 + 3] = reach;
  L.c[i * 3] = r;
  L.c[i * 3 + 1] = g;
  L.c[i * 3 + 2] = b;
}
// one sprite for this frame, from a to b (the same point: round, facing you)
function spaceSprite(kind, ax, ay, az, bx, by, bz, w, r, g, b, a = 1) {
  if (SPRITES.n >= SPRITES.max) return;
  const d = SPRITES.d;
  let o = SPRITES.n++ * 12;
  d[o++] = ax;
  d[o++] = ay;
  d[o++] = az;
  d[o++] = bx;
  d[o++] = by;
  d[o++] = bz;
  d[o++] = w;
  d[o++] = kind;
  d[o++] = r;
  d[o++] = g;
  d[o++] = b;
  d[o] = a;
}
const SPACE_BACK = new Float64Array(3);
// draw one mesh: only the chunks in view, of each only the boxes big enough to see
function spaceMesh(p, t) {
  const m = t.mesh.gpu,
    S = SPACE,
    keep = CAM.vp;
  matMul(S.vp, t.mat, S.vpm);
  CAM.vp = S.vpm;
  planesFor(FULL);
  CAM.vp = keep;
  if (!ballInView(m.at, m.r)) return;
  matBack(t.mat, S.eye[0], S.eye[1], S.eye[2], SPACE_BACK);
  const e = SPACE_BACK;
  gl.uniform3f(p.u.uFrom, e[0], e[1], e[2]);
  gl.uniformMatrix4fv(p.u.uModel, false, t.mat);
  gl.uniformMatrix4fv(p.u.uModelWas, false, t.was && !S.cut ? t.was : t.mat);
  t.was ||= new Float32Array(16);
  gl.uniform1f(p.u.uFlash, t.flash || 0);
  gl.uniform1f(p.u.uIn, t.indoor ? 1 : 0);
  gl.uniform1f(p.u.uMist, t.mist ?? 1);
  gl.uniform1f(p.u.uT, t.mesh.pixel || 0.5);
  for (const c of m.chunks) {
    if (!boxInView(c.lo, c.hi)) continue;
    const dx = Math.max(c.lo[0] - e[0], e[0] - c.hi[0], 0), dy = Math.max(c.lo[1] - e[1], e[1] - c.hi[1], 0), dz = Math.max(c.lo[2] - e[2], e[2] - c.hi[2], 0), // prettier-ignore
      n = bigOnes(c, Math.sqrt(dx * dx + dy * dy + dz * dz) * CAM.thin * 0.9);
    if (!n) continue;
    gl.bindVertexArray(c.vao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 18, n);
    S.count += n;
  }
}
// all of space, into the picture; then its depth is wiped, so the cabin stands before it (06-draw calls this)
function spaceDraw(time) {
  const S = SPACE,
    P = PLACE.space,
    { main } = DRAW;
  if (S.on !== P || S.epoch !== DRAW.near) {
    spaceReady(P);
    gl.bindFramebuffer(gl.FRAMEBUFFER, main.fb);
    gl.viewport(0, 0, main.w, main.h);
  }
  spaceCam();
  S.count = 0;
  SPRITES.n = 0;
  SPLIT.d.fill(1e9);
  SPLIT.at.fill(0);
  if (P.draw) P.draw(time); // (sprites and lights of what moves)
  for (let lI = 0, lL = P.lights; lI < lL.length; lI++) {
    const l = lL[lI];
    const on = l.on ?? 1;
    if (on <= 0) continue;
    spaceLight(l.at[0], l.at[1], l.at[2], l.reach, l.c[0] * on, l.c[1] * on, l.c[2] * on);
    spaceSprite(0, l.at[0], l.at[1], l.at[2], l.at[0], l.at[1], l.at[2], l.size || 7, l.c[0] * 0.6, l.c[1] * 0.6, l.c[2] * 0.6, on);
  }
  const kx = 1 / CAM.lens[0],
    ky = 1 / CAM.lens[5];
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);
  const vpj = viewJit(S.vp, S.vpj);
  if (FILM.cut || S.wasOn !== P || len3(S.eye[0] - S.eyeWas[0], S.eye[1] - S.eyeWas[1], S.eye[2] - S.eyeWas[2]) > (S.jump || 60)) (S.was.set(S.vp), S.eyeWas.set(S.eye), (S.wasOn = P), (S.cut = true)); // (nothing to go by: a cut)
  let p = progSky;
  gl.useProgram(p.p);
  finishView(p, S.vp, S.was);
  gl.uniform3f(p.u.uEye, S.eye[0], S.eye[1], S.eye[2]);
  gl.uniform3f(p.u.uEyeWas, S.eyeWas[0], S.eyeWas[1], S.eyeWas[2]);
  gl.uniform3f(p.u.uSun, S.sun[0], S.sun[1], S.sun[2]);
  gl.uniform3f(p.u.uFwd, S.fwd[0], S.fwd[1], S.fwd[2]);
  gl.uniform3f(p.u.uAcross, S.right[0] * kx, S.right[1] * kx, S.right[2] * kx);
  gl.uniform3f(p.u.uUpward, S.up[0] * ky, S.up[1] * ky, S.up[2] * ky);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  glMarks(false);
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
  p = progStar;
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, vpj);
  gl.uniform3f(p.u.uEye, S.eye[0], S.eye[1], S.eye[2]);
  gl.drawArrays(gl.POINTS, 0, 1500);
  gl.disable(gl.BLEND);
  gl.enable(gl.DEPTH_TEST);
  glMarks(true);
  p = progSpace;
  gl.useProgram(p.p);
  finishView(p, S.vp, S.was);
  glUse(p.u.uMats, 1, ROOMLIGHT.mats, gl.TEXTURE_2D_ARRAY);
  gl.uniformMatrix4fv(p.u.uView, false, vpj);
  gl.uniform3f(p.u.uEye, S.eye[0], S.eye[1], S.eye[2]);
  gl.uniform3f(p.u.uFwd, S.ship.mat[0], S.ship.mat[1], S.ship.mat[2]);
  gl.uniform3f(p.u.uSun, S.sun[0], S.sun[1], S.sun[2]);
  gl.uniform1f(p.u.uThin, CAM.thin);
  gl.uniform1f(p.u.uSunK, S.sunK ?? 1); // (how strong the far light is: the film before a new game turns it down, 36d)
  gl.uniform1f(p.u.uLampOn, CHASE.out ? S.lamp * 0.35 : S.lamp);
  gl.uniformMatrix4fv(p.u.uSunMat, false, spaceSunMap.mat);
  gl.uniform4fv(p.u.uAt, SPLIT.at);
  gl.uniform3fv(p.u.uLit, SPLIT.c);
  glUse(p.u.uSunMap, 0, spaceSunMap.tex);
  for (let tI = 0, tL = P.things; tI < tL.length; tI++) {
    const t = tL[tI];
    if (!t.hidden) spaceMesh(p, t);
    if (t.was) t.was.set(t.mat);
  }
  S.cut = false;
  glMarks(false);
  gl.enable(gl.BLEND);
  gl.depthMask(false);
  // dust, then the sprites
  gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
  p = progDrift;
  gl.useProgram(p.p);
  gl.uniformMatrix4fv(p.u.uView, false, vpj);
  gl.uniform3f(p.u.uEye, S.eye[0], S.eye[1], S.eye[2]);
  const v = S.ship.vel, l = len3(v[0], v[1], v[2]), k = l > 3 ? S.streak : (0.1 / Math.max(l, 0.1)) * 0.6; // prettier-ignore
  l > 0.05 ? gl.uniform3f(p.u.uVel, v[0] * k, v[1] * k, v[2] * k) : gl.uniform3f(p.u.uVel, 0.05, 0, 0);
  gl.bindVertexArray(emptyVao);
  gl.drawArrays(gl.LINES, 0, 1040);
  if (SPRITES.n) {
    p = progSprite;
    gl.useProgram(p.p);
    gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
    gl.uniformMatrix4fv(p.u.uView, false, vpj);
    gl.uniform3f(p.u.uEye, S.eye[0], S.eye[1], S.eye[2]);
    gl.uniform3f(p.u.uRight, S.right[0], S.right[1], S.right[2]);
    gl.uniform3f(p.u.uUp, S.up[0], S.up[1], S.up[2]);
    gl.uniform1f(p.u.uThin, CAM.thin);
    gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, SPRITES.d, 0, SPRITES.n * 12);
    gl.bindVertexArray(spriteVao);
    gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, SPRITES.n);
  }
  gl.disable(gl.BLEND);
  gl.depthMask(true);
  glMarks(true);
  S.was.set(S.vp);
  S.eyeWas.set(S.eye);
  gl.clear(gl.DEPTH_BUFFER_BIT);
}

// ----- the old ships -----
// a hull along x from x0 to x1 of eight sides: rings of ribs, thick plates with gaps, pipes, hatches, rows of windows, towers, tanks.
// at(x) 0 to 1: how thick it is there (times R); broken(x) 0 to 1: how much of its skin is gone; lit: how many windows burn
function oldHull(B, o) {
  const { x0, x1, R, seed = 1, step = 26, lit = 0, tint = [0.35, 0.36, 0.41] } = o,
    at = o.at || (() => 1),
    broken = o.broken || (() => 0),
    flat = o.flat || 0.72, // how high it is, for its width
    rnd = (a, b = 0) => hash(seed * 13.7 + a * 3.31 + b * 7.77),
    M = 8;
  // one box on side k of the ring round the axis: along x, across the side, out from its face
  const put = (x, xx, k, v0, v1, r, d0, d1, c, q = {}) => {
    const a = (k / M) * Math.PI * 2,
      turn = q.lean ? [a + q.lean, 0, 0] : [a, 0, 0];
    return B.box(x, r + d0, v0, xx, r + d1, v1, c, { wear: 0.9, ...q, turn, pivot: [x, 0, 0] });
  };
  let i = 0;
  for (let x = x0; x < x1 - 1; x += step, i++) {
    const xx = Math.min(x1, x + step),
      r = R * at((x + xx) / 2),
      gone = broken((x + xx) / 2),
      half = r * Math.tan(Math.PI / M);
    if (r < 1) continue;
    // the dark inside
    for (let k = 0; k < 4; k++) if (gone < 0.97) put(x, xx, k, -half * 0.86, half * 0.86, 0, -r * 0.86, r * 0.86, [0.1, 0.1, 0.13], { rim: 0.3, noShadow: gone > 0.6 });
    for (let k = 0; k < M; k++) {
      // a rib at the foot of each piece; where she is torn they are bent
      if (rnd(i, k + 40) > gone * 0.55) put(x - 1.3, x + 1.3, k, -half - 1, half + 1, r, -3.5, 2.6, [0.36, 0.33, 0.34], { wear: 0.8, lean: gone > 0.2 ? (rnd(i, k) - 0.5) * gone * 0.5 : 0 }); // prettier-ignore
      const n = rnd(i, k + 90) > 0.5 ? 2 : 1;
      for (let j = 0; j < n; j++) {
        if (rnd(i * 3 + j, k) < gone) {
          if (rnd(i, k + 7) > 0.6) put(x + 2, xx - 2, k, -0.7, 0.7, r, -5, -3.6, [0.3, 0.2, 0.15], { rim: 0.9 }); // a bare pipe
          continue;
        }
        const a = x + 1.6 + ((xx - x) / n) * j,
          b = a + (xx - x) / n - 1.1,
          t = rnd(i * 5 + j, k + 3),
          up = 0.4 + t * 1.6,
          old = t > 0.9 ? [0.42, 0.21, 0.13] : tint.map(v => v * (0.72 + 0.5 * rnd(i + j * 9, k + 5)));
        put(a, b, k, -half + 0.5, half - 0.5, r, -1.5, up, old);
        const g = rnd(i * 7 + j, k + 11);
        if (g < 0.22) put(a + 2, b - 2, k, -half * 0.55, -half * 0.55 + 2.2, r, up, up + 1.7, [0.33, 0.31, 0.33]);
        else if (g < 0.4) put(a + (b - a) * 0.3, a + (b - a) * 0.6, k, -half * 0.3, half * 0.35, r, up, up + 1.4 + g * 4, [0.4, 0.36, 0.34]);
        else if (g < 0.5) for (let q = 0; q < 4; q++) put(a + 2 + q * 2.6, a + 3.2 + q * 2.6, k, -half * 0.5, half * 0.5, r, up, up + 0.8, [0.22, 0.22, 0.27]);
        if (lit && k !== 4 && rnd(i + j, k + 21) < 0.62) put(a + 1, b - 1, k, half * -0.1, half * 0.62, r, up, up + 0.25, [0.2, 0.2, 0.25], { kind: "screen", wear: lit * (0.4 + 0.6 * rnd(i, k)), rim: 0.3 });
      }
      // now and then a long pipe or a tank along her
      if (rnd(i, k + 60) > 0.86 && gone < 0.3) {
        put(x - 6, xx + 14, k, half * 0.7, half * 0.7 + 2.4, r, 1.5, 4, [0.34, 0.27, 0.24], { rim: 1 });
        put(x + 4, x + 6, k, half * 0.6, half * 0.7 + 3.4, r, 0, 4.8, [0.26, 0.25, 0.3]);
      }
    }
  }
}
// a tower on a hull's back: stepped blocks with a lit bridge, masts, a dish
function oldTower(B, x, y, z, s, seed, lit) {
  const c = [0.34, 0.34, 0.39];
  B.box(x - 22 * s, y, z - 12 * s, x + 22 * s, y + 9 * s, z + 12 * s, c, { wear: 0.9 });
  B.box(x - 14 * s, y + 9 * s, z - 9 * s, x + 15 * s, y + 19 * s, z + 9 * s, c.map(v => v * 0.85), { wear: 0.9 }); // prettier-ignore
  B.box(x - 6 * s, y + 19 * s, z - 11 * s, x + 12 * s, y + 24 * s, z + 11 * s, c, { wear: 0.8 });
  B.box(x + 12 * s, y + 20 * s, z - 9.5 * s, x + 12.3 * s, y + 23 * s, z + 9.5 * s, [0.2, 0.2, 0.25], { kind: "screen", wear: lit });
  for (const q of [-1, 1]) B.box(x - 12 * s, y + 11 * s, z + q * 9 * s, x + 13 * s, y + 17 * s, z + q * 9.25 * s, [0.2, 0.2, 0.25], { kind: "screen", wear: lit });
  for (let i = 0; i < 5; i++) {
    const h = (12 + 26 * hash(seed + i)) * s,
      u = x + (hash(seed + i * 3) * 26 - 16) * s,
      w = z + (hash(seed + i * 5) - 0.5) * 16 * s;
    B.box(u - 0.5 * s, y + 19 * s, w - 0.5 * s, u + 0.5 * s, y + 19 * s + h, w + 0.5 * s, 15, { rim: 1 });
    B.box(u - 3 * s, y + 19 * s + h * 0.7, w - 0.3 * s, u + 3 * s, y + 19 * s + h * 0.7 + 0.5 * s, w + 0.3 * s, 15, {});
  }
}
// a truss from a to b along x: four long bars and its slanted ones
function oldTruss(B, x0, x1, y, z, w, c = [0.34, 0.27, 0.22]) {
  for (const u of [-1, 1]) for (const v of [-1, 1]) B.box(x0, y + u * w - 0.5, z + v * w - 0.5, x1, y + u * w + 0.5, z + v * w + 0.5, c, { rim: 1 });
  const n = Math.round((x1 - x0) / (w * 2));
  for (let i = 0; i < n; i++) {
    const m = x0 + ((i + 0.5) * (x1 - x0)) / n,
      h = ((x1 - x0) / n) * 0.68;
    for (const v of [-1, 1]) {
      B.box(m - h, y - 0.35, z + v * w - 0.35, m + h, y + 0.35, z + v * w + 0.35, c, { turn: [0, 0, i % 2 ? 0.78 : -0.78] });
      B.box(m - h, y + v * w - 0.35, z - 0.35, m + h, y + v * w + 0.35, z + 0.35, c, { turn: [0, i % 2 ? 0.78 : -0.78, 0] });
    }
  }
}
// loose plates and beams that hang round a wreck, inside the box lo..hi; bad(x, y, z): where none may be
function oldScrap(B, n, lo, hi, seed, size = 1) {
  for (let i = 0; i < n; i++) {
    const h = k => hash(seed + i * 7.13 + k * 1.9),
      p = lo.map((v, k) => lerp(v, hi[k], h(k))),
      s = size * (0.6 + 5 * h(4) ** 3),
      beam = h(5) > 0.6,
      d = beam ? [5 * s, 0.5 * s, 0.5 * s] : [2.6 * s, 0.3 * s, (1 + 2 * h(6)) * s];
    B.box(p[0] - d[0], p[1] - d[1], p[2] - d[2], p[0] + d[0], p[1] + d[1], p[2] + d[2], [0.37, 0.36, 0.4].map(v => v * (0.6 + 0.6 * h(7))), { turn: [h(8) * 6, h(9) * 6, h(10) * 6], wear: 1, rim: 1 }); // prettier-ignore
  }
}

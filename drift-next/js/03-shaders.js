// ===== shaders. Everything in the world is a box; one box is one instance, its 36 corners are made on the card =====
const MAX_LIT = 6; // the most lamps that light one room's boxes
const BOX_VS = `
layout(location=0) in vec3 aMin; layout(location=1) in vec3 aMax; layout(location=2) in vec4 aCol; layout(location=3) in vec4 aMat;
uniform mat4 uView, uModel;
const vec2 Q[6] = vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
`;
const BOX_CORNER = `
  int f = gl_VertexID / 6, ax = f >> 1; bool hi = (f & 1) == 1;
  vec2 q = Q[gl_VertexID % 6]; if (hi) q = q.yx;
  vec3 d = aMax - aMin, c, n = vec3(0), tu = vec3(0), tv = vec3(0);
  float s = hi ? 1. : 0.;
  if (ax == 0) { c = vec3(s, q.x, q.y); n.x = 1.; tu.z = 1.; tv.y = 1.; q = q.yx; }
  else if (ax == 1) { c = vec3(q.y, s, q.x); n.y = 1.; tu.x = 1.; tv.z = 1.; q = q.yx; }
  else { c = vec3(q.x, q.y, s); n.z = 1.; tu.x = 1.; tv.y = 1.; }
  n *= hi ? 1. : -1.;
  vec4 w = uModel * vec4(aMin + d * c, 1.);
`;
const SHADOW_VS =
  BOX_VS + `void main() {` + BOX_CORNER + `gl_Position = uView * w; if (aMat.y > .5) gl_Position = vec4(2.,2.,2.,1.); }`; // (what glows casts no shadow)
const SHADOW_FS = `void main() {}`;
const SCENE_VS =
  BOX_VS +
  `
out vec3 vW, vN, vTu, vTv; out vec2 vQ; flat out vec2 vS; flat out vec4 vCol, vMat;
void main() {` +
  BOX_CORNER +
  `
  vW = w.xyz; mat3 m = mat3(uModel); vN = m * n; vTu = m * tu; vTv = m * tv;
  vS = vec2(dot(d, tu), dot(d, tv)); vQ = q * vS; vCol = aCol; vMat = aMat;
  gl_Position = uView * w;
}`;
// the light of the lamps on a point, shared by the surfaces and the haze
const LIGHT_GLSL = `
uniform vec4 uLPos[${MAX_LIT}]; uniform vec4 uLCol[${MAX_LIT}]; uniform mat4 uLMat[${MAX_LIT}]; uniform vec4 uLInfo[${MAX_LIT}]; uniform int uLN;
uniform highp sampler2DArrayShadow uShadow;
// how much of lamp i reaches p: 0 in shadow or outside its cone
float lampSees(int i, vec3 p) {
  vec4 s = uLMat[i] * vec4(p, 1.);
  if (s.w <= 0.) return 0.;
  vec3 q = s.xyz / s.w; float r = length(q.xy);
  if (r >= 1.) return 0.;
  q = q * .5 + .5;
  return texture(uShadow, vec4(q.xy, uLInfo[i].x, q.z - .0004)) * smoothstep(1., .72, r);
}
float lampFade(int i, float d) { float k = clamp(1. - d / uLPos[i].w, 0., 1.); return k * k / (1. + d * d * .55); }
`;
const SCENE_FS =
  `
in vec3 vW, vN, vTu, vTv; in vec2 vQ; flat in vec2 vS; flat in vec4 vCol, vMat;
uniform vec3 uEye, uAmb; uniform float uTime;
out vec4 o;
` +
  LIGHT_GLSL +
  `
float h2(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
const float T = .025; // one painted pixel: 2.5 cm
void main() {
  vec3 N = normalize(vN), base = vCol.rgb * vCol.rgb;
  float kind = floor(vMat.x * 255. + .5), glow = vMat.y, seed = vMat.z * 255., wear = vMat.w;
  float foot = max(length(fwidth(vQ)), 1e-5), near = clamp(1.6 - foot / T * .8, 0., 1.);
  // work out the light once per painted pixel, so shadows have the same grain as the paint
  vec2 tq = (floor(vQ / T) + .5) * T, dq = (tq - vQ) * step(foot, T);
  vec3 W = vW + vTu * dq.x + vTv * dq.y;
  if (glow > .5) { o = vec4(base * (1. + vMat.w * 24.), 1.); return; }
  vec2 g = floor(vQ / T) + seed * 17.;
  float grain = (h2(g) - .5) * near, big = noise(tq * 2.3 + seed) - .5, mid = noise(tq * 9. + seed * 3.) - .5;
  vec2 e2 = min(tq, vS - tq); float edge = min(e2.x, e2.y), big2 = step(.12, min(vS.x, vS.y));
  float line = clamp(T / foot, 0., 1.); // (a line thinner than a pixel fades instead of flickering)
  float rough = .62, metal = .35;
  vec3 c = base;
  if (kind < .5) { // painted steel: mottled, its rims rubbed bare
    c *= 1. + grain * .13 + big * .5 * wear + mid * .22 * wear;
    float rim = step(edge, T) * big2 * line;
    c = mix(c, vec3(.42, .30, .19) , rim * (.34 + .5 * wear) * (.55 + mid));
    float sc = step(.83, noise(vec2(tq.x * 3. + seed, tq.y * 60.))) * near * wear;
    c += sc * .035; c *= 1. - .45 * smoothstep(.35, 0., tq.y) * step(.5, abs(N.x) + abs(N.z)) * wear * (.6 + mid);
  } else if (kind < 1.5) { // deck plate: raised studs, walked smooth in the middle
    vec2 p = mod(floor(tq / T), 6.); float stud = step(p.x, 1.) * step(1., p.y) * step(p.y, 3.) + step(3., p.x) * step(p.x, 4.) * step(4., p.y);
    c *= 1. + grain * .16 + big * .7 * wear; c += stud * .02 * near; c = mix(c, vec3(.30, .22, .15), step(edge, T) * line * .4);
    rough = .42 + big * .3; metal = .6;
  } else if (kind < 2.5) { // cloth: woven, no shine
    float weave = mod(g.x + g.y, 2.) - .5; c *= 1. + weave * .14 * near + big * .5 + grain * .2; rough = 1.; metal = 0.;
  } else if (kind < 3.5) { // rubber and plastic
    c *= 1. + grain * .08 + big * .25; rough = .75; metal = .08;
  } else { // hazard paint
    float st = step(.5, fract((tq.x + tq.y) * 5.)); c = mix(vec3(.02, .02, .03), base, st) * (1. + grain * .2);
    c = mix(c, vec3(.06), step(.62, noise(tq * 14. + seed)) * wear);
  }
  vec3 V = normalize(uEye - W), col = c * uAmb * (.72 + .28 * N.y) ;
  for (int i = 0; i < uLN; i++) {
    vec3 L = uLPos[i].xyz - W; float d = length(L); L /= d;
    float f = lampFade(i, d); if (f <= 0.) continue;
    float nl = max(dot(N, L), 0.), s = nl > 0. ? lampSees(i, W + N * .02) : 0.;
    vec3 hv = normalize(L + V); float sh = mix(110., 5., rough), sp = pow(max(dot(N, hv), 0.), sh) * (sh + 8.) * .025 * metal;
    col += uLCol[i].rgb * f * (c * (nl * s + uLCol[i].w * uLInfo[i].y * (.65 + .35 * nl)) + sp * nl * s * mix(vec3(.6), c * 5., .5));
  }
  o = vec4(col, 1.);
}`;
const FULL_VS = `out vec2 vUv; void main() { vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(vUv * 2. - 1., 0., 1.); }`;
// half size: dark in corners where things meet (a), and the lamps' light on the dusty air (rgb)
const AIR_FS =
  `
in vec2 vUv; uniform sampler2D uDepth; uniform mat4 uInv; uniform vec3 uEye, uFwd; uniform float uHaze, uPix; uniform vec2 uSize;
out vec4 o;
` +
  LIGHT_GLSL +
  `
vec3 spot(vec2 uv) { float z = texture(uDepth, uv).r; vec4 p = uInv * vec4(vec3(uv, z) * 2. - 1., 1.); return p.xyz / p.w; }
void main() {
  vec3 P = spot(vUv), px = spot(vUv + vec2(1./uSize.x, 0)), py = spot(vUv + vec2(0, 1./uSize.y));
  vec3 mx = spot(vUv - vec2(1./uSize.x, 0)), my = spot(vUv - vec2(0, 1./uSize.y));
  vec3 a = length(px - P) < length(P - mx) ? px - P : P - mx, b = length(py - P) < length(P - my) ? py - P : P - my;
  vec3 N = normalize(cross(a, b)); float dist = length(P - uEye);
  float r0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
  float occ = 0., R = .32;
  for (int i = 0; i < 10; i++) {
    float t = (float(i) + r0) / 10., an = (float(i) + r0) * 2.39996;
    vec2 uv = vUv + vec2(cos(an) * uSize.y / uSize.x, sin(an)) * t * R * uPix / max(dot(P - uEye, uFwd), .2);
    vec3 v = spot(uv) - P; float l = length(v);
    occ += max(dot(v, N) / (l + 1e-4) - .12, 0.) * smoothstep(R * 1.6, R * .4, l);
  }
  vec3 air = vec3(0), dir = (P - uEye) / dist; float far = min(dist, 14.), st = far / 10.;
  for (int k = 0; k < 10; k++) {
    vec3 p = uEye + dir * (float(k) + r0) * st;
    for (int i = 0; i < min(uLN, 4); i++) { float d = distance(p, uLPos[i].xyz), f = lampFade(i, d); if (f > .002) air += uLCol[i].rgb * f * lampSees(i, p); }
  }
  o = vec4(air * st * uHaze, 1. - clamp(occ * .24, 0., .8));
}`;
// a blur one way, for the glow round bright things and to calm the half-size picture
const BLUR_FS = `
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut; out vec4 o;
void main() { vec4 s = vec4(0); float w = 0.;
  for (int i = -4; i <= 4; i++) { float k = exp(-float(i * i) / 7.); vec4 c = texture(uTex, vUv + uStep * float(i));
    if (uCut > 0.) c.rgb *= smoothstep(uCut, uCut * 2.2, max(c.r, max(c.g, c.b))); s += c * k; w += k; }
  o = s / w; }`;
// the finish: corners, air, glow, the game's night-blue and amber, a fine dither, and whole square pixels on the screen
const FINISH_FS = `
in vec2 vUv; uniform sampler2D uTex, uAir, uGlow; uniform vec2 uSize; uniform float uUp, uFade; out vec4 o;
const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy / uUp); vec2 uv = (vec2(p) + .5) / uSize;
  vec4 air = texture(uAir, uv); vec3 c = texelFetch(uTex, p, 0).rgb;
  float lum = dot(c, vec3(.3, .6, .1)); c *= mix(air.a, 1., smoothstep(1.2, 4., lum));
  c += air.rgb + texture(uGlow, uv).rgb * .42;
  c = c * 1.25; c = c * (2.3 * c + .05) / (c * (2.1 * c + .6) + .1);
  float l = dot(c, vec3(.3, .59, .11));
  c += mix(vec3(.030, .036, .072), vec3(0), smoothstep(0., .34, l)); c *= mix(vec3(.93, .97, 1.1), vec3(1.05, 1., .92), smoothstep(.05, .5, l));
  vec2 v = uv - .5; c *= 1. - dot(v, v) * .62;
  c = pow(max(c, 0.), vec3(1. / 2.05));
  float q = 44.; c = floor(c * q + (B[(p.y & 3) * 4 + (p.x & 3)] + .5) / 16.) / q;
  o = vec4(c * uFade, 1.);
}`;

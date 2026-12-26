// ===== finish shaders: from the picture of the surfaces to the picture on the screen. In order: the half-size pass (03: corners, contact shadows, air,
// reflections) calmed; all of it laid together; smoothed over time; blurred where it moves; glow; the eye that gets used to the dark; the film =====
// calm the half-size pictures one way, but never across the edge of a thing
const CALM_FS = `
in vec2 vUv; uniform sampler2D uTex, uTex2, uDepth; uniform vec2 uStep, uLens; layout(location=0) out vec4 o; layout(location=1) out vec4 o2;
float deep(vec2 uv) { return uLens.y / (textureLod(uDepth, uv, 0.).r * 2. - 1. + uLens.x); }
void main() { float d = deep(vUv), w = 0.; vec4 a = vec4(0), b = vec4(0);
  for (int i = -2; i <= 2; i++) { vec2 uv = vUv + uStep * float(i); float k = exp(-float(i * i) / 3.) * exp(-abs(deep(uv) - d) / (.03 + d * .025)); a += textureLod(uTex, uv, 0.) * k; b += textureLod(uTex2, uv, 0.) * k * exp(-float(i * i) / 2.); w += k; }
  o = a / w; w = 0.; for (int i = -2; i <= 2; i++) w += exp(-float(i * i) / 3.) * exp(-float(i * i) / 2.) * exp(-abs(deep(vUv + uStep * float(i)) - d) / (.03 + d * .025)); o2 = b / w; }`;
// lay it together: light, corners, reflections, and the air between you and what is far
const JOIN_FS =
  `
in vec2 vUv; uniform sampler2D uTex, uAir, uRefl, uSpec, uDepth; uniform vec2 uSize, uHalf, uLens; uniform vec3 uFwd, uAcross, uUpward; uniform float uFar; uniform int uHere; out vec4 o;
` +
  ENV_GLSL +
  `
float deep(float z) { return uLens.y / (z * 2. - 1. + uLens.x); }
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy); vec4 s = texelFetch(uTex, p, 0), sp = texelFetch(uSpec, p, 0); float z = texelFetch(uDepth, p, 0).r, d = deep(z);
  // the half-size pictures: from their four nearest points, those at this depth
  vec2 q = vUv * uHalf - .5, f = fract(q); ivec2 b = ivec2(floor(q)), m = ivec2(uHalf) - 1; vec4 a = vec4(0), r = vec4(0); float w = 0.;
  for (int i = 0; i < 4; i++) { ivec2 e = ivec2(i & 1, i >> 1), c = clamp(b + e, ivec2(0), m); float k = (e.x == 1 ? f.x : 1. - f.x) * (e.y == 1 ? f.y : 1. - f.y) + .002;
    k *= 1. / (.01 + abs(deep(textureLod(uDepth, (vec2(c) + .5) / uHalf, 0.).r) - d) / d); a += texelFetch(uAir, c, 0) * k; r += texelFetch(uRefl, c, 0) * k; w += k; }
  a /= w; r /= w;
  vec3 c = s.rgb; float lum = dot(c, vec3(.3, .6, .1));
  c = max(c + r.rgb * sp.rgb * sp.rgb, 0.); c *= mix(a.a, 1., smoothstep(.7, 2.5, lum));
  if (uFar > 0. && uHere >= 0 && z < 1. && z > .05) { // the air takes the colour of the light that is in it (what glows shines through it longer)
    vec3 dir = uFwd + uAcross * (vUv.x * 2. - 1.) + uUpward * (vUv.y * 2. - 1.); float far = d * length(dir), k = (1. - exp(-max(far - 2.5, 0.) * uFar)) * mix(1., .45, smoothstep(.7, 2.5, lum));
    c = mix(c, (envDull(uHere, normalize(dir)) + envDull(uHere, vec3(0, 1, 0))) * .55 + vec3(.0012, .0016, .0034), k);
  }
  o = vec4(c + a.rgb, 1.);
}`;
// a colour squeezed under one and back, so one bright point does not outweigh the rest
const SQUEEZE_GLSL = `
vec3 squeeze(vec3 c) { return c / (1. + max(c.r, max(c.g, c.b))); }
vec3 unsqueeze(vec3 c) { return c / max(1. - max(c.r, max(c.g, c.b)), .002); }
`;
// smooth over time: every frame looks a hair beside the last (uJit), and the frames together know more than one of them. Drawn small, it comes out big
const TIME_FS =
  `
in vec2 vUv; uniform sampler2D uTex, uOld, uVel, uDepth; uniform vec2 uSize, uOut, uJit; uniform float uFresh; out vec4 o;
` +
  SQUEEZE_GLSL +
  `
vec3 yc(vec3 c) { return vec3(dot(c, vec3(.25, .5, .25)), c.r * .5 - c.b * .5, -c.r * .25 + c.g * .5 - c.b * .25); }
vec3 cy(vec3 c) { float t = c.x - c.z; return vec3(t + c.y, c.x + c.z, t - c.y); }
void main() {
  vec2 p = vUv * uSize; ivec2 b = ivec2(floor(p + uJit)), m = ivec2(uSize) - 1, near = b;
  vec3 now = vec3(0), m1 = vec3(0), m2 = vec3(0), lo = vec3(9), hi = vec3(-9); float w = 0., z = 2., best = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    ivec2 q = clamp(b + ivec2(x, y), ivec2(0), m); vec3 c = yc(squeeze(texelFetch(uTex, q, 0).rgb)); vec2 d = vec2(b + ivec2(x, y)) + .5 - uJit - p;
    float k = exp(-2.3 * dot(d, d)), dz = texelFetch(uDepth, q, 0).r; now += c * k; w += k; best = max(best, k); m1 += c; m2 += c * c; lo = min(lo, c); hi = max(hi, c); if (dz < z) { z = dz; near = q; }
  }
  now /= w; vec2 vel = texelFetch(uVel, near, 0).xy, was = vUv - vel;
  if (uFresh > .5 || was.x < 0. || was.y < 0. || was.x > 1. || was.y > 1.) { o = vec4(cy(now), 1.); return; }
  // the old picture, read sharply (five looks that make a cubic)
  vec2 s = was * uOut, c1 = floor(s - .5) + .5, f = s - c1, w0 = f * (-.5 + f * (1. - .5 * f)), w1 = 1. + f * f * (-2.5 + 1.5 * f), w2 = f * (.5 + f * (2. - 1.5 * f)), w3 = f * f * (-.5 + .5 * f), w12 = w1 + w2;
  vec2 t0 = (c1 - 1.) / uOut, t3 = (c1 + 2.) / uOut, t12 = (c1 + w2 / w12) / uOut;
  vec4 h = vec4(textureLod(uOld, vec2(t12.x, t0.y), 0.).rgb, 1.) * w12.x * w0.y + vec4(textureLod(uOld, vec2(t0.x, t12.y), 0.).rgb, 1.) * w0.x * w12.y + vec4(textureLod(uOld, t12, 0.).rgb, 1.) * w12.x * w12.y
    + vec4(textureLod(uOld, vec2(t3.x, t12.y), 0.).rgb, 1.) * w3.x * w12.y + vec4(textureLod(uOld, vec2(t12.x, t3.y), 0.).rgb, 1.) * w12.x * w3.y;
  vec3 old = yc(max(h.rgb / h.a, 0.));
  // what cannot have been there is pulled to what is there now
  m1 /= 9.; vec3 dev = sqrt(max(m2 / 9. - m1 * m1, 0.)); float quick = clamp(length(vel * uOut) / 12., 0., 1.), g = mix(1.6, .9, quick);
  vec3 a = max(lo, m1 - dev * g), e = min(hi, m1 + dev * g), mid = (a + e) * .5, half_ = (e - a) * .5 + 1e-4, off = (old - mid) / half_; float k = max(abs(off.x), max(abs(off.y), abs(off.z)));
  if (k > 1.) old = mid + (old - mid) / k;
  o = vec4(max(cy(mix(old, now, mix(.055, .13, quick) + .05 * best)), 0.), 1.);
}`;
// the quickest thing in each patch of the screen, then in the patches round it
const QUICK_FS = `
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform int uWide; out vec4 o;
void main() { vec2 v = vec2(0); float l = -1.; int n = uWide == 1 ? 1 : 2;
  for (int y = -n; y <= 1; y++) for (int x = -n; x <= 1; x++) { vec2 q = textureLod(uTex, vUv + (vec2(x, y) + (uWide == 1 ? 0. : .5)) * uStep, 0.).xy; float k = dot(q, q); if (k > l) { l = k; v = q; } }
  o = vec4(v, 0., 1.); }`;
// blur along the way things move, as long as a film camera's shutter is open. What moves smears over what stands still, never the other way
const SMEAR_FS =
  `
in vec2 vUv; uniform sampler2D uTex, uVel, uQuick, uDepth; uniform vec2 uOut, uLens; uniform float uShut; out vec4 o;
` +
  TICK_GLSL +
  `
float deep(float z) { return uLens.y / (z * 2. - 1. + uLens.x); }
vec2 cap(vec2 v) { v *= uShut; float l = length(v * uOut) / (uOut.y * .035); return l > 1. ? v / l : v; }
void main() {
  vec4 c = textureLod(uTex, vUv, 0.); vec2 v = cap(textureLod(uQuick, vUv + (ign(gl_FragCoord.yx) - .5) * 10. / uOut, 0.).xy); float l = length(v * uOut); if (l < 1.) { o = c; return; }
  float z = deep(textureLod(uDepth, vUv, 0.).r), mine = length(cap(textureLod(uVel, vUv, 0.).xy) * uOut), w = 1. / max(mine, 1.), j = ign(gl_FragCoord.xy) - .5; vec3 sum = c.rgb * w;
  for (int i = 0; i < 10; i++) {
    float t = (float(i) + .5 + j) / 10. - .5; vec2 uv = clamp(vUv + v * t, vec2(0), vec2(1)); float d = abs(t) * l, y = deep(textureLod(uDepth, uv, 0.).r), its = length(cap(textureLod(uVel, uv, 0.).xy) * uOut);
    float front = clamp(1. - (y - z) / (.04 * z), 0., 1.), back = clamp(1. - (z - y) / (.04 * z), 0., 1.);
    float k = front * clamp(1. - d / max(its, .5), 0., 1.) + back * clamp(1. - d / max(mine, .5), 0., 1.) + 2. * (1. - smoothstep(.95 * its, 1.05 * its + .01, d)) * (1. - smoothstep(.95 * mine, 1.05 * mine + .01, d));
    k /= max(its, 1.); sum += textureLod(uTex, uv, 0.).rgb * k; w += k;
  }
  o = vec4(sum / w, 1.);
}`;
// glow: the bright parts, halved again and again, then laid over one another from the smallest up
const DOWN_FS =
  `
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uCut, uSqueezed; out vec4 o;
` +
  SQUEEZE_GLSL +
  `
vec3 at(float x, float y) { vec3 c = textureLod(uTex, vUv + uStep * vec2(x, y), 0.).rgb; if (uSqueezed > .5) c = unsqueeze(c); if (uCut > 0.) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(uCut * .6, uCut * 2.2, l); c /= 1. + max(l - 5., 0.) * .2; } return c; }
void main() { vec3 a = at(-1., -1.) + at(1., -1.) + at(-1., 1.) + at(1., 1.), b = at(-2., -2.) + at(2., -2.) + at(-2., 2.) + at(2., 2.), c = at(0., -2.) + at(-2., 0.) + at(2., 0.) + at(0., 2.);
  o = vec4(a * .125 + b * .03125 + c * .0625 + at(0., 0.) * .125, 1.); }`;
const UP_FS = `
in vec2 vUv; uniform sampler2D uTex; uniform vec2 uStep; uniform float uMuch; out vec4 o;
vec3 at(float x, float y) { return textureLod(uTex, vUv + uStep * vec2(x, y), 0.).rgb; }
void main() { o = vec4((at(0., 0.) * 4. + (at(-1., 0.) + at(1., 0.) + at(0., 1.) + at(0., -1.)) * 2. + at(-1., -1.) + at(1., -1.) + at(-1., 1.) + at(1., 1.)) / 16. * uMuch, 1.); }`;
// how light the picture is as a whole, one point; it follows slowly (the blend), as an eye does
const PUPIL_FS =
  `
uniform sampler2D uTex; uniform float uSqueezed, uKeep; out vec4 o;
` +
  SQUEEZE_GLSL +
  `
void main() { float s = 0., w = 0.; for (int y = 0; y < 9; y++) for (int x = 0; x < 9; x++) { vec2 p = (vec2(x, y) + .5) / 9.; vec3 c = textureLod(uTex, p, 0.).rgb; if (uSqueezed > .5) c = unsqueeze(c); float k = exp(-dot(p - .5, p - .5) * 5.); s += log2(max(dot(c, vec3(.3, .6, .1)), .002)) * k; w += k; }
  o = vec4(s / w, 0., 0., uKeep); }`;
// the film: glow, the eye, a film's curve, the game's night-blue and amber, and then either fine grain, or (the pixel look) a dither on whole square pixels
const FINISH_FS =
  `
in vec2 vUv; uniform sampler2D uTex, uGlow, uPupil; uniform vec2 uSize; uniform float uUp, uFade, uFilm; out vec4 o;
const float B[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.);
` +
  SQUEEZE_GLSL +
  TICK_GLSL +
  `
vec3 aces(vec3 c) { // (the film curve of the Academy, as Stephen Hill wrote it short)
  c = mat3(.59719, .07600, .02840, .35458, .90834, .13383, .04823, .01566, .83777) * c;
  c = (c * (c + .0245786) - .000090537) / (c * (.983729 * c + .4329510) + .238081);
  return clamp(mat3(1.60475, -.10208, -.00327, -.53108, 1.10813, -.07276, -.07367, -.00605, 1.07602) * c, 0., 1.);
}
void main() {
  ivec2 p = ivec2(gl_FragCoord.xy / uUp); vec2 uv = (vec2(p) + .5) / uSize; vec3 c;
  if (uFilm > .5) { // (sharpened a little: what time made soft. Never past what is beside it)
    c = texelFetch(uTex, p, 0).rgb; vec3 a = textureLod(uTex, uv + vec2(1., 0.) / uSize, 0.).rgb, b = textureLod(uTex, uv - vec2(1., 0.) / uSize, 0.).rgb, d = textureLod(uTex, uv + vec2(0., 1.) / uSize, 0.).rgb, e = textureLod(uTex, uv - vec2(0., 1.) / uSize, 0.).rgb;
    vec3 lo = min(c, min(min(a, b), min(d, e))), hi = max(c, max(max(a, b), max(d, e))); c = unsqueeze(clamp(c + (c * 4. - a - b - d - e) * .22, lo, hi));
  } else c = texelFetch(uTex, p, 0).rgb;
  c += textureLod(uGlow, uv, 0.).rgb * vec3(1.05, .96, .88);
  c *= clamp(exp2((-3.6 - texelFetch(uPupil, ivec2(0), 0).r) * .16), .88, 1.16); // (only a little: the dark must stay dark, for who hides in it)
  c *= 1.42; float l0 = dot(c, vec3(.3, .59, .11)), l = l0 * (2.5 * l0 + .012) / (l0 * (2.35 * l0 + .62) + .165);
  c = mix(c * (l / max(l0, 1e-5)), aces(c * 1.55), .5); // (half on the whole colour, half on each part, so orange stays orange)
  c = mix(c, vec3(l) * vec3(.70, .92, 1.85), .85 * smoothstep(.095, .015, l) * (1. - .55 * smoothstep(.7, .95, (max(c.r, c.g) - c.b) / (max(c.r, c.g) + 1e-4)))); // (the dark goes blue, but strong paint keeps its colour)
  c += vec3(.0016, .0022, .0078);
  vec2 v = uv - .5; c *= 1. - dot(v, v) * .55;
  c = pow(max(c, 0.), vec3(1. / 2.2));
  if (uFilm > .5) { float g = ign(gl_FragCoord.xy) + ign(gl_FragCoord.yx + 37.) - 1.; c += g * (.010 * (1. - smoothstep(.1, .8, l)) + .0035); }
  else { float q = 30.; c = floor(c * q + (B[(p.y & 3) * 4 + (p.x & 3)] + .5) / 16.) / q; }
  o = vec4(c * uFade, 1.);
}`;

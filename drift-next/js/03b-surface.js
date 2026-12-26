// ===== surface: what a thing is made of, and the room it mirrors. Maps of bumps and gloss for every material, light captured in the room itself
// (an HDR picture all round, one for each room), and the way real surfaces give light back. The shaders of 03, 30 and 06c share these pieces =====
const ENV_SIZE = 128, // a room's picture all round, folded into a square (an octahedron laid flat)
  ENV_MIPS = 5, // each half as big and rougher; the last holds the light that falls on a dull face from its whole side
  MAT_SIZE = 512, // a material's map: how the surface leans (xy), how rough (z), how deep in a hollow (w)
  MAT_KINDS = 9; // one for each KIND (04)
// a way into the flat square and back
const OCTA_GLSL = `
vec2 octa(vec3 d) { d /= abs(d.x) + abs(d.y) + abs(d.z); return d.y >= 0. ? d.xz : (1. - abs(d.zx)) * vec2(d.x >= 0. ? 1. : -1., d.z >= 0. ? 1. : -1.); }
vec3 unocta(vec2 e) { vec3 d = vec3(e.x, 1. - abs(e.x) - abs(e.y), e.y); if (d.y < 0.) d.xz = (1. - abs(d.zx)) * vec2(d.x >= 0. ? 1. : -1., d.z >= 0. ? 1. : -1.); return normalize(d); }
`;
// noise that no eye finds a pattern in, another one each frame (uTick): the picture over time (06c) makes it smooth
const TICK_GLSL = `
uniform float uTick;
float ign(vec2 p) { p += 5.588238 * uTick; return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
`;
// what a room looks like all round, from a point p in it: the picture was taken in one spot, so the look is bent to where its walls really are
const ENV_GLSL =
  OCTA_GLSL +
  `
struct Probe { vec4 at, lo, hi; }; // where it was taken, and how much it counts; the room's box
layout(std140) uniform Probes { Probe PB[64]; };
uniform sampler2DArray uEnv;
vec3 envLod(vec3 d, float layer, float lod) { float s = ${ENV_SIZE}. * exp2(-lod); return textureLod(uEnv, vec3((octa(d) * .5 + .5) * (s - 2.) / s + 1. / s, layer), lod).rgb; }
vec3 envAt(int room, vec3 d, float lod) { float a = floor(lod), f = lod - a; vec3 c = envLod(d, float(room), a); return f > .01 ? mix(c, envLod(d, float(room), a + 1.), f) : c; }
// what comes from the way r, on a surface this rough
vec3 envSpec(int room, vec3 p, vec3 r, float rough) {
  vec3 lo = PB[room].lo.xyz, hi = PB[room].hi.xyz, q = clamp(p, lo + .01, hi - .01), s = mix(r, vec3(1e-4), lessThan(abs(r), vec3(1e-4)));
  vec3 m = max((hi - q) / s, (lo - q) / s); float t = min(min(m.x, m.y), m.z);
  return envAt(room, mix(normalize(q + r * t - PB[room].at.xyz), r, rough * rough), clamp(rough * 1.25, 0., 1.) * ${ENV_MIPS - 2}.) * PB[room].at.w;
}
// all that falls on a dull face that looks along n
vec3 envDull(int room, vec3 n) { return envLod(n, float(room), ${ENV_MIPS - 1}.) * PB[room].at.w; }
`;
// how much of a light a surface throws at you: tiny faces that lean every way (GGX), that stand in each other's shade (Smith), and shine more
// the flatter you look at them (Fresnel)
const GLOSS_GLSL = `
vec3 gloss(vec3 f0, float a, float nl, float nv, float nh, float vh) {
  float a2 = a * a, d = nh * nh * (a2 - 1.) + 1., v = .5 / max(mix(2. * nl * nv, nl + nv, a), 1e-3), f = pow(1. - vh, 5.);
  return (f0 + (clamp(50. * f0.g, 0., 1.) - f0) * f) * min(a2 / (d * d) * v, 24.); // (times pi, as the light of a lamp is told here without it)
}
// the same for light from all sides
vec3 glossAll(vec3 f0, float rough, float nv) {
  vec4 r = rough * vec4(-1., -.0275, -.572, .022) + vec4(1., .0425, 1.04, -.04); float k = min(r.x * r.x, exp2(-9.28 * nv)) * r.x + r.y;
  return f0 * (-1.04 * k + r.z) + clamp(50. * f0.g, 0., 1.) * (1.04 * k + r.w);
}
`;
// what every surface tells the finish besides its colour: which way it looks, how rough, what it mirrors, its room, and how it moved on the screen
const MARKS_GLSL =
  `
layout(location=0) out vec4 o; layout(location=1) out vec4 oN; layout(location=2) out vec4 oS; layout(location=3) out vec2 oV;
uniform mat4 uViewIs, uViewWas;
` +
  OCTA_GLSL.replace("vec2 octa", "vec2 octaN").replace("vec3 unocta", "vec3 unoctaN") +
  `
void marks(vec3 n, float rough, vec3 spec, int room, vec3 w, vec3 was) {
  uvec2 q = uvec2((octaN(n) * .5 + .5) * 4095. + .5);
  oN = vec4(vec3(float(q.x >> 4u), float(((q.x & 15u) << 4u) | (q.y >> 8u)), float(q.y & 255u)) / 255., rough);
  oS = vec4(sqrt(clamp(spec, 0., 1.)), float(room + 1) / 255.);
  vec4 a = uViewIs * vec4(w, 1.), b = uViewWas * vec4(was, 1.); oV = b.w > .01 && a.w > .01 ? (a.xy / a.w - b.xy / b.w) * .5 : vec2(0.);
}
`;
const UNMARK_GLSL = `
vec3 unmark(vec3 c) { uvec3 b = uvec3(c * 255. + .5); return unocta(vec2(float((b.x << 4u) | (b.y >> 4u)), float(((b.y & 15u) << 8u) | b.z)) / 4095. * 2. - 1.); }
`;
// the maps of the materials, made by the card itself while the game loads. high(): how high the surface is, in a tile that runs on without a seam
const MATMAP_FS = `
in vec2 vUv; uniform int uKind; out vec4 o;
float h2(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float nz(vec2 u, float n) { vec2 p = u * n, i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 a = mod(i, n), b = mod(i + 1., n);
  return mix(mix(h2(a), h2(vec2(b.x, a.y)), f.x), mix(h2(vec2(a.x, b.y)), h2(b), f.x), f.y); }
float fb(vec2 u, float n) { return nz(u, n) * .5 + nz(u + .37, n * 2.) * .25 + nz(u + .71, n * 4.) * .15 + nz(u + .13, n * 8.) * .1; }
// how far the nearest of n x n scattered points is
float cell(vec2 u, float n) { vec2 p = u * n, i = floor(p), f = fract(p); float d = 9.;
  for (int y = -1; y < 2; y++) for (int x = -1; x < 2; x++) { vec2 g = vec2(x, y), c = mod(i + g, n); d = min(d, length(g + vec2(h2(c), h2(c + 71.)) - f)); } return d; }
// scratches: long, thin, few
float scratch(vec2 u, float n) { float s = 0.; for (int k = 0; k < 3; k++) { vec2 v = k == 0 ? u : k == 1 ? vec2(u.x + u.y, u.y) : vec2(u.x, u.y - u.x * 2.); s = max(s, smoothstep(.06, 0., abs(fract(v.y * n + nz(v, 5.) * .7) - .5)) * smoothstep(.80, .88, nz(v + float(k) * .31, 9.))); } return s; }
float stud(vec2 p, vec2 m, vec2 r) { vec2 q = abs(p - m) - r + .42; return smoothstep(.46, -.12, length(max(q, 0.)) + min(max(q.x, q.y), 0.)); }
float high(vec2 u) {
  if (uKind == 0 || uKind == 4) return fb(u, 40.) * .42 + nz(u, 160.) * .16 + nz(u, 6.) * .7 - scratch(u, 9.) * .22 - smoothstep(.74, .80, fb(u + .2, 8.)) * .4; // paint: a roller's skin, dents, chips
  if (uKind == 1) { vec2 p = mod(u * 48., 6.); return max(stud(p, vec2(1., 2.5), vec2(1., 1.5)), stud(p, vec2(4., 5.), vec2(1., 1.))) * 2.4 + fb(u, 40.) * .5 - scratch(u + .2, 11.) * .35; } // deck: studs where the paint has them (03)
  if (uKind == 2) { vec2 p = u * 64.; float a = sin(p.x * 6.2832), b = sin(p.y * 6.2832), k = mod(floor(p.x) + floor(p.y), 2.); return mix(abs(a), abs(b), k) * .8 + fb(u, 6.) * 2.2 + nz(u, 128.) * .25; } // cloth
  if (uKind == 3) return nz(u, 170.) * .3 + fb(u, 12.) * .4; // rubber: a fine grain
  if (uKind == 8) return -smoothstep(.45, .05, cell(u, 46.)) * .5 + fb(u, 14.) * .9 - smoothstep(.12, 0., abs(cell(u + .4, 15.) - .55)) * .14; // skin: pores, fine lines
  return nz(u, 5.) * .15 - scratch(u, 9.) * .12; // glass and screens
}
float gleam(vec2 u, float h) { // how much rougher (above a half) or smoother
  if (uKind == 0 || uKind == 4) return .5 + (fb(u + .5, 5.) - .5) * .7 + (fb(u, 30.) - .5) * .3 - scratch(u, 14.) * .22;
  if (uKind == 1) return .62 - h * .11 + (fb(u + .3, 6.) - .5) * .7;
  if (uKind == 5 || uKind == 6 || uKind == 7) return .42 + smoothstep(.45, .8, fb(u, 5.)) * .5 + scratch(u, 9.) * .2; // finger marks
  return .5 + (fb(u + .5, 9.) - .5) * .5;
}
void main() {
  float e = 1. / ${MAT_SIZE}., h = high(vUv), k = uKind == 1 ? 5.5 : uKind == 2 ? 3.2 : uKind == 8 ? 3. : uKind > 4 ? 2. : 3.6;
  vec2 s = vec2(high(vUv + vec2(e, 0.)) - high(vUv - vec2(e, 0.)), high(vUv + vec2(0., e)) - high(vUv - vec2(0., e))) * k * .5;
  float round_ = (high(vUv + vec2(3. * e, 0.)) + high(vUv - vec2(3. * e, 0.)) + high(vUv + vec2(0., 3. * e)) + high(vUv - vec2(0., 3. * e))) * .25;
  o = vec4(-s / sqrt(1. + dot(s, s)) * .5 + .5, clamp(gleam(vUv, h), 0., 1.), clamp(1. - max(round_ - h, 0.) * 1.5, 0., 1.));
}`;
// a room's picture made ready for one roughness: many looks round each way, the wider the rougher (from the six sides the camera took)
const ENVMAKE_FS =
  `
uniform samplerCube uCube; uniform float uSide, uRough; uniform int uDull; out vec4 o;` +
  OCTA_GLSL +
  `
void main() {
  vec2 e = (gl_FragCoord.xy - 1.) / (uSide - 2.) * 2. - 1.; // (a rim of one point runs on over the fold, so nothing shows where the square was cut)
  if (abs(e.x) > 1.) e = vec2(sign(e.x) * (2. - abs(e.x)), -e.y);
  if (abs(e.y) > 1.) e = vec2(-e.x, sign(e.y) * (2. - abs(e.y)));
  vec3 n = unocta(e), t = normalize(cross(abs(n.y) < .9 ? vec3(0, 1, 0) : vec3(1, 0, 0), n)), b = cross(n, t), c = vec3(0);
  if (uDull == 0 && uRough < .01) { o = vec4(min(textureLod(uCube, n, 0.).rgb, 12.), 1.); return; }
  float a = uRough * uRough, w = 0.; const int N = 40;
  for (int i = 0; i < N; i++) {
    float u = (float(i) + .5) / float(N), p = float(i) * 2.399963, z, lod; vec3 l;
    if (uDull == 1) { z = sqrt(1. - u); l = vec3(cos(p) * sqrt(u), sin(p) * sqrt(u), z); lod = 3.2; }
    else { z = sqrt((1. - u) / (1. + (a * a - 1.) * u)); float s = sqrt(1. - z * z); vec3 h = vec3(cos(p) * s, sin(p) * s, z); l = 2. * h.z * h - vec3(0, 0, 1); lod = 1. + uRough * 2.6; }
    float k = uDull == 1 ? 1. : max(l.z, 0.); if (k <= 0.) continue;
    c += min(textureLod(uCube, t * l.x + b * l.y + n * l.z, lod).rgb, 8.) * k; w += k;
  }
  o = vec4(c / max(w, 1e-4), 1.);
}`;

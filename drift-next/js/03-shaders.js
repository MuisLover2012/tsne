// ===== shaders. Everything in the world is a box; one box is one instance. Only the three faces that look at you are made =====
const MAX_LAMPS = 96, // in a place
  CELL_LAMPS = 8; // the most lamps that light one spot
// a lamp as the card reads it: at + reach, colour + fill, (shadow map, room, map of moving things, is a spot), direction, its lens
const LAMPS_GLSL = `
struct Lamp { vec4 pos, col, info, dir; mat4 mat; };
layout(std140) uniform Lamps { Lamp L[${MAX_LAMPS}]; };
`;
const BOX_VS =
  `
layout(location=0) in vec3 aMin; layout(location=1) in vec3 aMax; layout(location=2) in vec4 aCol; layout(location=3) in vec4 aMat; layout(location=4) in vec4 aTurn;
layout(location=5) in vec4 aLineA; layout(location=6) in vec3 aLineB; layout(location=7) in vec3 aFlat; // the line a round box's light wraps round (a quarter of its size), how much, the shape
uniform mat4 uView, uModel; uniform vec3 uFrom; uniform float uThin; // uFrom: the eye (or lamp) as this thing sees it; uThin: a pixel's size at 1 m
const vec2 Q[6] = vec2[6](vec2(0,0),vec2(1,0),vec2(1,1),vec2(0,0),vec2(1,1),vec2(0,1));
vec3 turn(vec4 q, vec3 v) { return v + 2. * cross(q.xyz, cross(q.xyz, v) + q.w * v); }
` + LAMPS_GLSL;
// one corner: c 0..1 in the box, w its place in the world, n the way the face looks, tu and tv the ways the paint runs
const BOX_CORNER = `
  int ax = gl_VertexID / 6, bits = int(aMat.x * 255. + .5);
  vec2 q = Q[gl_VertexID % 6];
  vec4 qt = normalize(aTurn);
  vec3 mid = (aMin + aMax) * .5, d = aMax - aMin, c, n = vec3(0), tu = vec3(0), tv = vec3(0);
  vec3 e = turn(vec4(-qt.xyz, qt.w), uFrom - mid);
  vec3 dd = max(d, vec3(length(e) * uThin)); // (never thinner than a pixel, so thin things do not flicker)
  bool gone = abs(e[ax]) <= dd[ax] * .5;
  float s = e[ax] > 0. ? 1. : 0.;
  if (ax == 0) { c = vec3(s, q.y, q.x); n.x = 1.; tu.z = 1.; tv.y = 1.; }
  else if (ax == 1) { c = vec3(q.x, s, q.y); n.y = 1.; tu.x = 1.; tv.z = 1.; }
  else { c = vec3(q.x, q.y, s); n.z = 1.; tu.x = 1.; tv.y = 1.; }
  n *= s * 2. - 1.;
  vec4 w = uModel * vec4(mid + turn(qt, dd * (c - .5)), 1.);
`;
// the same for things of the rooms: many moving parts go in one call. A box carries the number of its part; the part's place in the world,
// the way back into it, its room, and if it stands still are in a list (Parts). uRoom: the room these boxes stand in, or -1: they are parts
const PART_ROOM = 64, // the most parts in one list
  ROOMS_ROOM = 64; // the most rooms in a place
const PART_VS =
  BOX_VS.replace("uniform mat4 uView, uModel; uniform vec3 uFrom;", "uniform mat4 uView; mat4 uModel; vec3 uFrom; uniform vec3 uEye; uniform int uRoom, uWant, uGlass;")
    .replace("in vec3 aFlat;", "in vec4 aFlatPart;\n#define aFlat aFlatPart.xyz\n") +
  `
struct Part { vec4 r0, r1, r2, i0, i1, i2, is, w0, w1, w2; }; // (w: where it was a frame ago)
layout(std140) uniform Parts { Part PT[${PART_ROOM}]; };
int inRoom; mat4 uModelWas; bool away, ghost = false, held = false; // held: in your hand; ghost: only its shadow is drawn (or it is only seen in mirrors, uGlass); away: not of the kind asked for (uWant 0: moving, 1: standing still, -1: all)
void partLook() {
  if (uRoom >= 0) { uModel = uModelWas = mat4(1.); uFrom = uEye; inRoom = uRoom; away = false; return; }
  int k = int(aFlatPart.w * 255. + .5); vec4 e = vec4(uEye, 1.), is = PT[k].is;
  uModel = transpose(mat4(PT[k].r0, PT[k].r1, PT[k].r2, vec4(0., 0., 0., 1.))); uModelWas = transpose(mat4(PT[k].w0, PT[k].w1, PT[k].w2, vec4(0., 0., 0., 1.)));
  uFrom = vec3(dot(PT[k].i0, e), dot(PT[k].i1, e), dot(PT[k].i2, e));
  inRoom = int(is.y); ghost = is.z > 1.5 || (uGlass == 0 && is.z > .5) || (uGlass == 1 && is.z < -1.5); held = is.z < -.5 && is.z > -1.5 && uGlass == 0; away = is.x > 1.5 || (uWant >= 0 && int(is.x) != uWant);
}
`;
// only how deep everything is (06 draws this first, so that no point of a wall is lit that something stands before). The places must come out to the last
// bit as in SCENE_VS, so both say `invariant` and reckon them the same way
const DEPTH_VS =
  "invariant gl_Position;\n" +
  PART_VS +
  `void main() { partLook();` +
  BOX_CORNER +
  `gl_Position = gone || away || ghost ? vec4(2., 2., 2., 1.) : uView * w;
  if (held) gl_Position.z = .045 * (gl_Position.z + gl_Position.w) - gl_Position.w; }`;
const SHADE_VS =
  PART_VS + `void main() { partLook();` + BOX_CORNER + `gl_Position = uView * w; if (gone || away || bits >= 128) gl_Position = vec4(2.,2.,2.,1.); }`;
const SHADOW_VS =
  BOX_VS + `void main() {` + BOX_CORNER + `gl_Position = uView * w; if (gone || bits >= 128) gl_Position = vec4(2.,2.,2.,1.); }`;
const SHADOW_FS = `void main() {}`;
const SCENE_VS =
  "invariant gl_Position;\n" +
  PART_VS +
  `
out vec3 vW, vN, vTu, vTv; out vec2 vQ; flat out vec2 vS; flat out vec4 vCol, vMat; flat out float vOn, vRim; out vec3 vP; flat out vec3 vO; flat out int vRoom; out vec3 vWas; // vP: the point in the thing's own frame; vO: where its paint starts, and 1 if it is round
void main() { partLook(); vRoom = inRoom;` +
  BOX_CORNER +
  `
  vW = w.xyz; mat3 m = mat3(uModel); vN = m * turn(qt, n); vTu = m * turn(qt, tu); vTv = m * turn(qt, tv);
  vS = vec2(dot(d, tu), dot(d, tv)); vQ = q * vS; vCol = aCol; vMat = vec4(float(bits & 15), aMat.yzw); vRim = float((bits >> 4) & 7) / 7.;
  vP = mid + turn(qt, dd * (c - .5)); vWas = (uModelWas * vec4(vP, 1.)).xyz; vO = vec3(0);
  if (aLineA.w > 0.) { // round: every corner looks away from the nearest point of the line, and the card smooths it over the faces
    vec3 a = aLineA.xyz * 4., b = aLineB * 4. - a, p = (vP - a - b * clamp(dot(vP - a, b) / max(dot(b, b), 1e-6), 0., 1.)) / (aFlat * aFlat);
    vN = m * normalize(mix(turn(qt, n), p / max(length(p), 1e-5), aLineA.w)); vO = vec3(dot(aMin, tu), dot(aMin, tv), 1.);
  }
  int g = int(aMat.y * 255. + .5); vOn = g > 0 && g < 255 ? L[g - 1].info.w : 1.; // (a lamp's own face is as bright as the lamp is on)
  gl_Position = gone || away || ghost ? vec4(2., 2., 2., 1.) : uView * w;
  if (held) gl_Position.z = .045 * (gl_Position.z + gl_Position.w) - gl_Position.w; // (among your hands, in the nearest slice of the depth: see drawEyes)
}`;
// the light of the lamps on a point, shared by the surfaces, the haze and the dust
const LIGHT_GLSL =
  LAMPS_GLSL +
  `
uniform highp sampler2DArrayShadow uStill, uMoving;
// how much of lamp i reaches p: 0 in shadow. r: how far from the middle of the lamp's view (1 is its edge)
float lampSees(int i, vec3 p, float bias, out float r) {
  r = 2.;
  if (L[i].info.x < 0.) return 1.;
  vec4 s = L[i].mat * vec4(p, 1.);
  if (s.w <= 0.) return 1.;
  vec3 q = s.xyz / s.w; vec2 a = abs(q.xy); r = max(a.x, a.y);
  if (r >= 1.) return 1.;
  q = q * .5 + .5; q.z -= bias;
  float k = texture(uStill, vec4(q.xy, L[i].info.x, q.z));
  if (L[i].info.z >= 0. && k > 0.) k *= texture(uMoving, vec4(q.xy, L[i].info.z, q.z));
  return k;
}
// (a lamp with beam, dir.w below zero: its light stays together, so it hardly gets weaker, and ends at the edge of its map)
float lampFade(int i, float d) { float k = clamp(1. - d / L[i].pos.w, 0., 1.); return L[i].dir.w < 0. ? k : k * k / (1. + d * d * .55); }
// lamp i seen from the way l (from the lamp to the point): a panel shines most straight ahead and nothing sideways, a spot has an edge
float lampAim(int i, vec3 l) {
  if (L[i].dir.w < 0.) return 1.;
  float c = dot(l, L[i].dir.xyz);
  return L[i].dir.w > 0. ? smoothstep(L[i].dir.w, mix(L[i].dir.w, 1., .35), c) : smoothstep(-.12, .75, c);
}
`;
const NOISE_GLSL = `
float h2(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
`;
const SCENE_FS =
  `
in vec3 vW, vN, vTu, vTv; in vec2 vQ; flat in vec2 vS; flat in vec4 vCol, vMat; flat in float vOn, vRim; in vec3 vP; flat in vec3 vO;
flat in int vRoom; in vec3 vWas;
uniform sampler2DArray uMats; uniform float uRoomLight; // the materials' maps (03b); how much of the captured light counts (0 while it is being captured)
uniform int uRings; uniform vec4 uRing[4]; uniform vec3 uRingC[4]; // the small lamps on the iron rings (79-collar): where and how far, colour
uniform vec3 uEye; uniform int uTaps, uMost; // uTaps: 4, 2 or 1 looks at each shadow; uMost: the most lamps a point is lit by
struct RoomL { vec4 amb, cells; ivec4 grid; };
layout(std140) uniform Rooms { RoomL RL[${ROOMS_ROOM}]; };
#define uAmb RL[vRoom].amb.rgb
#define uCells RL[vRoom].cells
#define uGrid RL[vRoom].grid
#define uRoom vRoom
uniform highp usampler2D uNear; // for every cell of every room: the lamps that light it, strongest first
` +
  LIGHT_GLSL +
  NOISE_GLSL +
  MARKS_GLSL +
  ENV_GLSL +
  GLOSS_GLSL +
  TICK_GLSL +
  `
uniform float uT; // one painted pixel: 2.5 cm, finer on what you hold before your eyes
#define T uT
// the made-up script on a w x h grid of dots: letters of joined strokes hanging on a line
float script(vec2 p, float seed) {
  vec2 cell = vec2(5., 8.), i = floor(p / cell), f = floor(p - i * cell); float id = h2(i + seed * 7.3);
  if (id < .16 || f.y < 1. || f.y > 6.) return 0.;
  float b = h2(i * 3.1 + seed), k = h2(i * 5.7 + seed + 9.);
  float on = step(abs(f.y - 2.), .1) * step(f.x, 3. + step(.3, b)); // the line
  on += step(abs(f.x - floor(b * 3.)), .1) * step(2., f.y) * step(f.y, 3. + floor(id * 4.)); // a stem up
  on += step(abs(f.x - 1. - floor(k * 3.)), .1) * step(f.y, 2. + floor(k * 3.));
  on += step(abs(f.y - 4. - floor(b * 2.)), .1) * step(1., f.x) * step(f.x, 1. + floor(k * 4.)); // a bar
  return min(on, 1.);
}
// what years do to a painted wall: rust below bolts and seams, dirt at its foot, water that ran, paint knocked off. Uneven on purpose: much: where it is bad
vec3 wall(vec3 c, vec2 p, vec2 size, float wear, float seed, float near, inout float rim) {
  float x = vP.x + vP.z * 1.7, y = vP.y, much = wear * mix(.25, 1.7, smoothstep(.35, .7, noise(vec2(x * .5, y * .35) + 7.)));
  float drop = size.y - p.y, side = min(p.x, size.x - p.x), left = step(p.x, size.x * .5), wob = (noise(vec2(p.y * 5., seed)) - .5) * .03;
  if (min(size.x, size.y) > .3) {
    // from the bolts in its corners, and from its top seam
    float luck = h2(vec2(seed, left)), run = luck * 1.1 * much, k = smoothstep(.045, .008, abs(side - .085 + wob)) * step(.08, drop) * smoothstep(run, run * .2, drop) * step(.3, luck);
    float col = noise(vec2(p.x * 16. + seed * 5., .5 + p.y * .5)), len = max(0., noise(vec2(p.x * 7. + seed * 3., 2.)) - .42) * 3. * much;
    k = max(k, smoothstep(.5, .72, col) * smoothstep(len, len * .25, drop) * step(.001, len));
    c = mix(c, mix(c, vec3(.15, .058, .020), .8), clamp(k * (.55 + .9 * noise(p * vec2(40., 9.))), 0., 1.));
    // paint knocked off, most along the edges: a dark bite with a rusty lip
    float bite = noise(p * 13. + seed) * .6 + noise(p * 37. + seed) * .4 + smoothstep(.10, 0., min(min(side, drop), p.y)) * .24 + (much - 1.) * .09;
    c = mix(c, vec3(.13, .06, .03), smoothstep(.83, .86, bite) * .6); c = mix(c, vec3(.02, .02, .03), smoothstep(.89, .91, bite) * .7); rim *= 1. - .8 * smoothstep(.83, .87, bite);
  }
  // water that came down from above and dried: a grey-green film with a paler edge
  float w = noise(vec2(x * 1.6, y * .22) + 30.) + (noise(vec2(x * 7., y * .8)) - .5) * .22; w = (w - .66 + .05 * y) * 6. * much;
  c *= 1. - .34 * clamp(w, 0., 1.) * vec3(1.15, .95, 1.); c += c * .3 * smoothstep(.0, .06, w) * smoothstep(.16, .08, w);
  // dirt and kicks at the foot
  float foot = smoothstep(.62, 0., y + (noise(vec2(x * 3., 1.)) - .5) * .5 + (noise(vec2(x * 11., y * 6.)) - .5) * .18) * step(-.5, y);
  c = mix(c, c * vec3(.40, .33, .28), foot * min(much, 1.) * .9);
  return c * (1. - .2 * smoothstep(.2, 1.3, much) * noise(p * 5. + seed));
}
void main() {
  vec3 N = normalize(vN), base = vCol.rgb * vCol.rgb;
  float kind = vMat.x, seed = vMat.z * 255., wear = vMat.w, wet = 0.;
  vec2 ft = max(fwidth(vQ), vec2(1e-5)); float foot = max(ft.x, ft.y), near = clamp(1.6 - foot / T * .8, 0., 1.);
  // the painted pixels halve in size as you come near, again and again, so none is ever a big square on the screen
  float fine = clamp(log2(T / (foot * 2.2)), 0., 5.), T1 = T * exp2(-floor(fine));
  vec2 tq = (floor(vQ / T1) + .5) * T1;
  vec3 W = vW, V = normalize(uEye - W); // (light is asked for just where the point is: the middle of its painted pixel may lie behind a frame)
  bool soft = vO.z > .5; vec2 vq = vQ; // (the paint of round things runs on from box to box)
  if (soft) { seed = 7.; vq += vO.xy + 8.; tq += vO.xy + 8.; }
  vec2 g = floor(vq / T) + seed * 17., e2 = min(vQ, vS - vQ);
  // (the side of a thin plate, less than a pixel or two wide on the screen, is lit like its front: else it is a row of dark dots)
  if (!soft) N = normalize(mix(N, V, .85 * smoothstep(3., 1.2, min(vS.x / ft.x, vS.y / ft.y))));
  bool writes = kind > 5.5 && kind < 7.5;
  if (vMat.y > 0. && !writes) { // what glows: a white heart, its edge in the lamp's colour
    float in1 = smoothstep(0., max(min(vS.x, vS.y) * .3, .02), min(e2.x, e2.y)), b = vMat.w * vOn;
    vec3 c = mix(base, vec3(1.0, 1.02, 1.05) * dot(base, vec3(.35, .5, .15)) * 1.15, in1 * smoothstep(.15, .6, vMat.w));
    o = vec4(c * (.22 + b * (2.2 + 3.6 * in1)) * mix(.12, 1., clamp(vOn * 1.5, 0., 1.)), 0.); marks(N, 1., vec3(0.), uRoom, vW, vWas); return;
  }
  float grain = mix(h2(floor(vq / T1) + seed * 17.), h2(floor(vq / T1 * 2.) + seed * 13.), fract(fine)) - .5; grain *= near * mix(1., .55, min(fine * .5, 1.));
  float big = noise(tq * 2.3 + seed) - .5, mid = noise(tq * 9. + seed * 3.) - .5;
  float rough = .56, metal = 0., alpha = 1., shine = .04; // (metal: how much of it is bare; shine: what it mirrors when you look straight at it)
  // the map of its material: how it leans, how rough it is, its hollows
  int k0 = int(kind + .5); float tile = kind < .5 ? .8 : kind < 1.5 ? 1.2 : kind < 2.5 ? .45 : kind < 3.5 ? .3 : kind > 7.5 ? .13 : .8;
  vec2 mq = kind > .5 && kind < 1.5 ? vQ / tile : vq / tile + vec2(seed * .377, seed * .619); vec4 map = texture(uMats, vec3(mq, float(k0)));
  vec2 lean = (map.xy * 2. - 1.) * (kind < .5 ? .30 + .35 * wear : kind < 1.5 ? .62 : kind < 2.5 ? .5 : .4) * smoothstep(1., 4., min(vS.x / ft.x, vS.y / ft.y)) * (soft ? 1. : smoothstep(0., .4, abs(dot(N, V)))); // (seen along its face, a bump would be a row of sparks)
  vec3 Ng = N, c0 = vec3(0.); N = normalize(N + vTu * lean.x + vTv * lean.y); vec3 c = base, add = vec3(0), NR = N; float rim = 0.;
  // the edge of a plate, rubbed bare: a line of one painted pixel, and never thinner than one on the screen
  if (vRim > 0. && vMat.y == 0.) {
    vec2 wide = max(vec2(T), ft), on = step(e2, wide) * step(.1, vS.yx) * smoothstep(3., 9., vS / ft) * mix(vec2(.5), vec2(1.), clamp(T / ft, 0., 1.)); // (fainter far off)
    vec2 side = sign(vQ - vS * .5), at = vQ + seed * 3.;
    float worn = smoothstep(.28, .62, noise(at * 2.6) * .65 + noise(at * 11.) * .35 + (wear - .5) * .3);
    if (N.y < -.7 || (N.y > .7 && (kind == 1. || min(vS.x, vS.y) > .8))) { // floors and ceilings: dark seams, and here and there one lit edge
      c *= 1. - .6 * max(on.x, on.y); on *= step(side, vec2(0.)) * .5 * smoothstep(.45, .7, noise(at * 1.3 + 40.)); worn = .25 + .75 * worn;
    } else worn = .4 + .6 * worn;
    rim = max(on.x, on.y); NR = normalize(N + (on.y > on.x ? vTv * side.y : vTu * side.x) * .75 * step(.01, rim));
    rim *= vRim * worn * (1. + grain * .3);
  }
  if (kind < .5) { // painted steel: mottled, its rims rubbed bare
    c *= 1. + grain * .16 + big * .8 * wear + mid * .34 * wear;
    if (abs(N.y) < .5) c = wall(c, tq, vS, wear, seed, near, rim);
    float sc = step(.86, noise(vec2(tq.x * 3. + seed, tq.y * 60.))) * near * wear;
    c += sc * .02 * (base + .3);
  } else if (kind < 1.5) { // deck plate: raised studs, walked smooth in the middle
    vec2 p = mod(floor(tq / T), 6.); float stud = step(p.x, 1.) * step(1., p.y) * step(p.y, 3.) + step(3., p.x) * step(p.x, 4.) * step(4., p.y);
    c *= 1. + grain * .2 + big * .9 * wear + mid * .25; c += c * (stud - .35) * .22 * near;
    rough = .46 + big * .3; metal = .3; wet = .12 + max(0., big) * .5;
    // feet keep the middle of a room pale and smooth; dirt gathers along the walls and in the corners
    vec2 room = vec2(uGrid.yz) / uCells.zw, in2 = min(vP.xz - uCells.xy, uCells.xy + room - vP.xz); float edge = min(in2.x, in2.y);
    if (room.x > room.y * 1.4) edge = in2.y; else if (room.y > room.x * 1.4) edge = in2.x; // (a hall is walked along)
    float half_ = min(room.x, room.y) * .5, path = smoothstep(.35, .8, edge / max(half_, .5) + (noise(vP.xz * .8) - .5) * .6), dirt = smoothstep(.75, .1, edge + (noise(vP.xz * 2.1 + 9.) - .5) * .9 + (noise(vP.xz * 9.) - .5) * .25);
    float scuffs = smoothstep(.66, .82, noise(vec2(vP.x * 1.1 + vP.z * .9, vP.z * 9. - vP.x * 7.) + 3.)) * path;
    c *= 1. + (path * .28 + scuffs * .3) * wear; rough -= path * .1 * wear; rough += dirt * .3 * wear; metal *= 1. - dirt * wear * .8; c = mix(c, c * vec3(.42, .34, .28), dirt * wear * .85);
    c = mix(c, vec3(.05, .026, .012), smoothstep(.70, .80, noise(vP.xz * 1.3 + 20.) * .75 + noise(vP.xz * 7.) * .25) * wear * .7); // old spills
  } else if (kind < 2.5) { // cloth: woven, no shine
    float weave = mod(floor(vq.x / T * (soft ? 2. : 1.)) + floor(vq.y / T * (soft ? 2. : 1.)), 2.) - .5; c *= 1. + weave * (soft ? .09 * near * clamp(2. - foot / T * 4., 0., 1.) : .16 * near) + big * .5 + mid * .3 + grain * .2; rough = .92; metal = 0.;
  } else if (kind < 3.5) { // rubber and plastic
    c *= 1. + grain * .08 + big * .25; rough = .58;
  } else if (kind < 4.5) { // hazard paint
    float st = step(.5, fract((tq.x + tq.y) * 5.)); c = mix(vec3(.012, .012, .02), base, st) * (1. + grain * .2);
    c = mix(c, vec3(.03), step(.62, noise(tq * 14. + seed)) * wear);
  } else if (kind < 5.5) { // a pane: mostly what is behind it, a sheen, dirt at its edges
    float f = pow(1. - abs(dot(N, V)), 4.), dirt = smoothstep(.07, 0., min(e2.x, e2.y)) * .35 + max(0., big) * .16 * wear;
    c = base * .5; alpha = clamp(.1 + dirt + f * .5, 0., .85); rough = .06;
    add = vec3(.02, .03, .05) * (f * 2. + .12) + vec3(.03, .04, .06) * smoothstep(.02, 0., abs(fract((vQ.x + vQ.y * .6) * .55 + dot(V, vTu) * .5) - .5) - .05);
  } else if (kind < 7.5) { // a screen, or a sign: writing that shines on dark glass
    bool sign = kind > 6.5; float t = sign ? max(.02, floor(min(vS.x, vS.y) / 9. / .01) * .01) : .0125;
    vec2 p = vS.x >= vS.y || !sign ? vQ : vec2(vS.y - vQ.y, vQ.x), sz = vS.x >= vS.y || !sign ? vS : vS.yx;
    p -= sign ? vec2(t * 2., (sz.y - 8. * t) * .5) : vec2(t * 2., t);
    if (dot(vTu, cross(vTv, vN)) * (sz.x == vS.x ? 1. : -1.) < 0.) p.x = sz.x - t * 4. - p.x; // (read from the left, whichever side it is on)
    vec2 cp = floor(p / t); float w = 0.;
    if (p.x > 0. && p.y > 0. && p.x < sz.x - t * 4. && p.y < (sign ? 8. * t : sz.y - t * 2.)) w = script(cp, seed) * (sign ? 1. : step(cp.x / 5., 4. + 14. * h2(vec2(floor(cp.y / 8.), seed))));
    w = mix(w, .045, clamp(foot / t * .8 - .8, 0., 1.) * step(.001, w + .3 * step(t, min(e2.x, e2.y)))); // (too far to read: an even shine)
    float b = vMat.y > 0. ? vMat.w * vOn : 0.;
    add = base * w * b * 3.4 + base * b * (sign ? .03 : .07) * (.8 + .2 * step(1., mod(cp.y, 2.)));
    c = sign ? mix(vec3(.012, .013, .02), base * .5, w * .7) : vec3(.006, .008, .014); rough = .1;
    float f = pow(1. - abs(dot(N, V)), 3.); add += vec3(.012, .016, .028) * (f * 3. + .25 * smoothstep(.1, -.1, abs(vQ.x / vS.x + vQ.y / vS.y - .8) - .08));
  } else { c *= 1. + grain * .07 + mid * .1; rough = .5; shine = .028; } // skin
  if (soft) c *= mix(.62, 1., smoothstep(0., .65, dot(N, V))); // (a round thing darkens where it turns away)
  vec3 bare = kind > .5 ? vec3(.40, .27, .15) : vec3(.72, .46, .21), fall = vec3(0);
  if (vCol.a > 0. && N.y > .5) { // water: dark, smooth, in puddles that follow the low spots
    float p = smoothstep(.46 - vCol.a * .5, .66 - vCol.a * .5, noise(W.xz * 1.7 + 3.) * .7 + noise(W.xz * 6.) * .3); wet = mix(wet, 1., p); c *= 1. - .4 * p; shine = mix(shine, .07, p); rough = mix(rough, .05, p); metal *= 1. - p; map.z = mix(map.z, .5, p); N = normalize(mix(N, Ng, p)); NR = mix(NR, N, p);
  }
  rough = clamp(rough + (map.z - .5) * .5 - rim * .12, .04, 1.); metal = mix(metal, .55, rim); c *= mix(.55, 1., map.w);
  // (a bumpy surface far away, or a sharp edge, glitters: so it counts as rougher the more its lean changes from point to point)
  vec3 nx = dFdx(N), ny = dFdy(N); float lit0 = max(rough * rough, .003); lit0 = sqrt(min(lit0 * lit0 + min(.5 * (dot(nx, nx) + dot(ny, ny)), .18), 1.)); rough = sqrt(lit0);
  float nv = max(abs(dot(NR, V)), .02); vec3 f0 = mix(vec3(shine), mix(max(c * 1.6, vec3(.22)), vec3(.80, .52, .26), rim), metal), glint = vec3(0);
  vec2 turn_ = vec2(1., 0.); if (uTick > 0.) { float q = ign(gl_FragCoord.xy) * 6.2832; turn_ = vec2(cos(q), sin(q)); }
  vec3 col = c * uAmb * vec3(.7, .98, 1.8) * (.62 + .38 * N.y);
  vec2 cell = clamp(floor((W.xz - uCells.xy) * uCells.zw), vec2(0), vec2(uGrid.yz) - 1.);
  int at = uGrid.x + (int(cell.y) * uGrid.y + int(cell.x)) * 2; 
  for (int j = 0, lit = 0; j < ${CELL_LAMPS}; j++) {
    int i = int(texelFetch(uNear, ivec2((at + (j >> 2)) & 255, (at + (j >> 2)) >> 8), 0)[j & 3]);
    if (i == 255 || lit >= uMost) break; // (only lamps that are on count: else a slow computer leaves out the one lamp that burns)
    vec3 to = L[i].pos.xyz - W; float d = length(to); to /= d;
    float f = lampFade(i, d); if (f * L[i].col.a <= 0.) continue; lit++;
    bool own = int(L[i].info.y) == uRoom; float nl = max(dot(NR, to), 0.) * (soft ? 1. : max(step(.01, vRim * rim), smoothstep(0., .14, dot(Ng, to)))), s = 0., r;
    if (nl > 0. && (own || L[i].info.x >= 0.)) {
      s = lampAim(i, -to);
      // (asked at four points round this one: a lamp is not a dot, so its shadows have soft edges)
      if (s > 0.) {
        vec3 p = W + Ng * (soft ? .035 : .02), a = (vTu + vTv * .4) * .022, b = (vTv - vTu * .4) * .022; float r1;
        if (uTick > 0.) { float wide = .012 + .006 * d; a = (vTu * turn_.x + vTv * turn_.y) * wide; b = (vTv * turn_.x - vTu * turn_.y) * wide * .55; } // (over time these looks fill the whole soft edge)
        float k = lampSees(i, uTaps > 1 ? p + a : p, .0004, r);
        if (uTaps > 1) k = (k + lampSees(i, p - a, .0004, r1)) * .5;
        if (uTaps > 3) k = k * .5 + (lampSees(i, p + b, .0004, r1) + lampSees(i, p - b, .0004, r1)) * .25;
        s *= k;
        if (!own) s *= smoothstep(1., .85, r);
      }
    }
    if (s > 0.) { vec3 hv = normalize(to + V); glint += min(L[i].col.rgb, vec3(14.)) * gloss(f0, min(lit0 + .09 / (.4 + d), 1.), nl, nv, max(dot(NR, hv), 0.), max(dot(V, hv), 0.)) * nl * s * f; } // (a lamp is not a dot: near it, its shine is wider)
    if (kind > 7.5) { float in_ = max(dot(Ng, to) * .75 + .25, 0.); fall += L[i].col.rgb * s * f * vec3(.34, .10, .05) * max(in_ - nl, 0.); } // (light goes a little way under skin)
    float round_ = 0.;
    if (own) { // what comes back off the walls: from the lamp's side, and up from the pool it makes
      vec3 up = L[i].pos.xyz + L[i].dir.xyz * 1.9 - W; float ud = length(up);
      round_ = L[i].col.a * f * (.35 + .65 * max(dot(N, to), 0.)) + L[i].col.a * .5 * lampFade(i, ud + .8) * max(dot(N, up / ud) * .7 + .3, 0.);
    }
    fall += L[i].col.rgb * (nl * s * f + round_ * mix(1., .72, uRoomLight));
  }
  // (right under a lamp a face stays a face: what is over a good light on skin is held in, softly)
  if (kind > 7.5) { float most = max(fall.r, max(fall.g, fall.b)), over = max(most - 1.1, 0.); fall *= (most - over + over / (1. + over * .9)) / max(most, .001); }
  for (int j = 0; j < uRings; j++) {
    vec3 to = uRing[j].xyz - W; float d = length(to), f = clamp(1. - d / uRing[j].w, 0., 1.);
    if (f > 0.) fall += uRingC[j] * (max(dot(NR, to / d), 0.) * .88 + .12) * f * f / (.05 + d * d);
  }
  // bare metal shows by the lamps' light; where they do not reach, an edge is hardly there
  rim *= .06 + .94 * smoothstep(.03, .5, dot(fall, vec3(.4, .5, .1)));
  vec3 dull = mix(c, bare, rim) * (1. - metal * .55), all_ = glossAll(f0, rough, nv);
  col = mix(col, bare * uAmb, rim) + fall * dull + glint / (1. + dot(glint, vec3(.3, .5, .1)) * 1.1);
  // the room itself: what falls on it from all sides, and what it mirrors
  if (uRoomLight > 0.) {
    col += dull * envDull(uRoom, NR) * 1.15 * uRoomLight;
    if (kind > 1.5 && kind < 2.5) all_ += c * pow(1. - nv, 4.) * .5; // (the fluff of cloth)
    col += envSpec(uRoom, W, reflect(-V, NR), rough) * all_ * map.w * uRoomLight;
  }
  marks(NR, rough, all_ * map.w, uRoom, vW, vWas);
  o = vec4(col * (kind > 4.5 && kind < 5.5 ? alpha : 1.) + add, kind > 4.5 && kind < 5.5 ? alpha : soft ? -1. : wet * step(.9, N.y)); // (below zero: round, so the corners between its small boxes stay light)
}`;
// dust in the light: specks that drift round you and shine where a lamp reaches them
const DUST_VS =
  `
uniform mat4 uView; uniform vec3 uEye; uniform float uTime, uDust, uBig; uniform int uAir[4]; uniform vec4 uAirK; out vec3 vC;
` +
  LIGHT_GLSL +
  `
float h1(float n) { return fract(sin(n * 91.345) * 47453.545); }
void main() {
  float n = float(gl_VertexID); vec3 q = vec3(h1(n + .1), h1(n + .4), h1(n + .7)), v = vec3(h1(n + .2), h1(n + .5), h1(n + .8)) - .5;
  q += (v * vec3(.05, .03, .05) - vec3(0, .008, 0)) * uTime + sin(uTime * (.3 + v) + n) * .012;
  vec3 b = vec3(6., 2.6, 6.), p = uEye + (fract(q - uEye / b) - .5) * b; vC = vec3(0);
  for (int k = 0; k < 4; k++) { int i = uAir[k]; if (i < 0) break;
    vec3 l = p - L[i].pos.xyz; float d = length(l), r, f = lampFade(i, d); if (f < .004) continue; f *= lampAim(i, l / d) * uAirK[k]; vC += L[i].col.rgb * f * lampSees(i, p, .0004, r); }
  vec4 s = uView * vec4(p, 1.); vC = min(vC * uDust, vec3(.16)) * smoothstep(.25, .8, s.w) * smoothstep(3.2, 2., s.w);
  gl_Position = dot(vC, vec3(1)) < .004 ? vec4(2., 2., 2., 1.) : s; gl_PointSize = uBig;
}`;
const DUST_FS = `in vec3 vC; out vec4 o; void main() { o = vec4(vC, 0.); }`;
const FULL_VS = `out vec2 vUv; void main() { vUv = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.; gl_Position = vec4(vUv * 2. - 1., 0., 1.); }`;
// half size: dark in corners where things meet and right behind what stands in a lamp's way (a), the lamps' light on the dusty air (rgb);
// and (o2) how what a surface mirrors differs from the room's picture, where the thing it mirrors is on the screen
const AIR_FS =
  `
in vec2 vUv; uniform sampler2D uDepth, uMain; uniform mat4 uView; uniform vec3 uEye, uFwd, uAcross, uUpward; uniform float uHaze, uPix; uniform vec2 uSize, uLens;
uniform ivec2 uBeam; uniform vec2 uBeamK; // strong beams in the air (lamps with beam), -1: none; how thick the air is in them
uniform ivec3 uSteps; uniform int uAir[4]; uniform vec4 uAirK; uniform sampler2D uNorm, uSpec; uniform vec2 uJit; uniform int uTouch; uniform float uTime; // uTouch: steps toward the lamp, for contact shadows; uSteps: samples for corners, air, mirror
layout(location=0) out vec4 o; layout(location=1) out vec4 o2;
` +
  LIGHT_GLSL +
  NOISE_GLSL +
  ENV_GLSL +
  UNMARK_GLSL +
  TICK_GLSL +
  `
float deep(float z) { return uLens.y / (z * 2. - 1. + uLens.x); } // metres straight ahead, from what the depth picture holds
vec3 ray(vec2 uv) { vec2 n = uv * 2. - 1. - uJit; return uFwd + uAcross * n.x + uUpward * n.y; }
vec3 spot(vec2 uv) { uv = (floor(uv * uSize + .02) + .5) / uSize; return ray(uv) * deep(textureLod(uDepth, uv, 0.).r); } // seen from the eye (the middle of a point of the depth: between two, a flat ceiling gets stripes; the .02: half-size points lie right on the border of two)
void main() {
  o2 = vec4(0.);
  float z = texture(uDepth, vUv).r;
  if (z < .05) { o = vec4(0., 0., 0., 1.); return; } // (your own hands)
  vec3 P = spot(vUv), px = spot(vUv + vec2(1./uSize.x, 0)), py = spot(vUv + vec2(0, 1./uSize.y));
  vec3 mx = spot(vUv - vec2(1./uSize.x, 0)), my = spot(vUv - vec2(0, 1./uSize.y));
  vec3 a = length(px - P) < length(P - mx) ? px - P : P - mx, b = length(py - P) < length(P - my) ? py - P : P - my;
  vec3 N = normalize(cross(a, b)); float dist = length(P); vec3 dir = P / dist;
  float r0 = ign(gl_FragCoord.xy), r1 = ign(gl_FragCoord.yx + 19.);
  vec4 mark = texelFetch(uNorm, ivec2(vUv * uSize + .02), 0), sp = texelFetch(uSpec, ivec2(vUv * uSize + .02), 0); int room = int(sp.a * 255. + .5) - 1;
  float wet = texelFetch(uMain, ivec2(vUv * uSize + .02), 0).a, soft = step(wet, -.5);
  float occ = 0., R = mix(.4, .22, soft), n = float(uSteps.x);
  for (int i = 0; i < uSteps.x; i++) {
    float t = (float(i) + r0) / n, an = float(i) * 2.39996 + r1 * 6.28319; // (a whole turn over the noise: anything else leaves stripes)
    vec2 uv = vUv + vec2(cos(an) * uSize.y / uSize.x, sin(an)) * t * R * uPix / max(dot(P, uFwd), .2);
    vec3 v = spot(uv) - P; float l = length(v);
    occ += max(dot(v, N) / (l + 1e-4) - .12, 0.) * smoothstep(R * 1.6, R * .4, l) * mix(1., smoothstep(.02, .06, dot(v, N)), soft);
  }
  vec3 air = vec3(0);
  if (uSteps.y > 0) {
    float st = min(dist, 14.) / float(uSteps.y), r;
    for (int k = 0; k < uSteps.y; k++) {
      vec3 p = uEye + dir * (float(k) + r0) * st;
      for (int j = 0; j < 4; j++) { int i = uAir[j]; if (i < 0) break;
        vec3 l = p - L[i].pos.xyz; float d = length(l), f = lampFade(i, d); if (f < .003) continue; f *= lampAim(i, l / d) * uAirK[j];
        if (f > .002) air += L[i].col.rgb * f * lampSees(i, p, .0004, r); }
    }
    air *= st * uHaze * vec3(1.15, .92, .85);
  }
  for (int b = 0; b < 2; b++) { // a beam: only the stretch of the look that is inside it is walked, however long the hall
    int i = uBeam[b]; if (i < 0) break;
    vec4 p0 = L[i].mat * vec4(uEye, 1.), p1 = L[i].mat * vec4(dir, 0.); float t0 = 0., t1 = min(dist, 88.), r;
    for (int k = 0; k < 4; k++) { // the four sides: w - s > 0
      float s = k < 2 ? 1. : -1.; int a = k & 1; float u = p0.w - s * p0[a], v = p1.w - s * p1[a];
      if (abs(v) < 1e-6) { if (u < 0.) t1 = -1.; } else if (v > 0.) t0 = max(t0, -u / v); else t1 = min(t1, -u / v);
    }
    float u = p0.z + p0.w, v = p1.z + p1.w; // (and not before its map begins)
    if (v > 1e-6) t0 = max(t0, -u / v); else if (v < -1e-6) t1 = min(t1, -u / v); else if (u < 0.) t1 = -1.;
    if (t1 <= t0) continue;
    int m = uSteps.y > 5 ? 16 : 8; float st = (t1 - t0) / float(m), g = 0.;
    for (int k = 0; k < m; k++) { vec3 p = uEye + dir * (t0 + (float(k) + r0) * st); float s = lampSees(i, p, .0002, r);
      g += s * smoothstep(1., .72, r) * lampFade(i, length(p - L[i].pos.xyz)) * (.55 + .9 * noise(p.xz * .5 + vec2(uTime * .13, p.y * .7))); }
    air += L[i].col.rgb * (1. - exp(-g * st * uBeamK[b])) * .5;
  }
  // contact shadows: from the point toward the lamp that lights it most, over the last stretch, where a shadow map is too coarse
  float touch = 1.;
  if (uTouch > 0 && dist < 14. && z < 1.) {
    float all_ = 1e-5, most = 0.; vec3 to = vec3(0); int who = -1;
    for (int j = 0; j < 4; j++) { int i = uAir[j]; if (i < 0) break; vec3 l = L[i].pos.xyz - (uEye + P); float d = length(l); l /= d;
      float k = lampFade(i, d) * lampAim(i, -l) * max(dot(N, l), 0.) * dot(L[i].col.rgb, vec3(.4, .5, .1)) * uAirK[j]; all_ += k; if (k > most) { most = k; to = l; who = i; } }
    if (who >= 0 && most > .002) {
      float len = .10 + .03 * dist, hit = 0., t0 = .012 + .003 * dist;
      for (int k = 0; k < uTouch; k++) { float t = t0 + len * (float(k) + r1) / float(uTouch); vec4 q = uView * vec4(uEye + P + N * t0 + to * t, 1.); vec2 uv = q.xy / q.w * .5 + .5;
        if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) break; float zz = texture(uDepth, uv).r, w = q.w - deep(zz); if (zz > .05 && w > .006 + .002 * dist && w < .07 + .03 * dist) { hit = 1. - .5 * float(k) / float(uTouch); break; } }
      touch = 1. - .62 * hit * most / all_ * mix(1., .5, soft) * smoothstep(14., 9., dist);
    }
  }
  // reflections: followed over the screen; where the look runs off it, the room's own picture stays (it is in the surface's colour already)
  float rough = mark.a, much = max(sp.r, max(sp.g, sp.b));
  if (uSteps.z > 0 && room >= 0 && z < 1. && rough < .5 && much > .12) {
    vec3 n = unmark(mark.rgb), rnd = vec3(r0, r1, fract(r0 * 7.3 + r1 * 3.1)) - .5, rd = normalize(reflect(dir, n) + rnd * rough * rough * .9);
    if (wet > .05) rd = normalize(rd + (vec3(noise((P + uEye).xz * 14.), 0., noise((P + uEye).zx * 14.)) - .5) * vec3(.05, 0., .05));
    if (dot(rd, N) < .02) rd = normalize(rd + N * (.04 - dot(rd, N)));
    float t = .05 + r0 * .07, was = 0., conf = 0.; vec3 hit = vec3(0);
    for (int k = 0; k < uSteps.z; k++) {
      vec4 q = uView * vec4(uEye + P + N * .01 + rd * t, 1.); vec2 uv = q.xy / q.w * .5 + .5;
      if (q.w < .05 || uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) break;
      float zz = texture(uDepth, uv).r, w = deep(zz);
      if (zz > .05 && q.w > w + .01 && q.w < w + .12 + (t - was) * 1.3) {
        float a = was, b = t; for (int e = 0; e < 4; e++) { float m = (a + b) * .5; q = uView * vec4(uEye + P + N * .01 + rd * m, 1.); uv = q.xy / q.w * .5 + .5; if (q.w > deep(texture(uDepth, uv).r) + .01) b = m; else a = m; } // (nearer and nearer to where it hits)
        vec2 rim = smoothstep(vec2(0), vec2(.12), min(uv, 1. - uv)); hit = min(textureLod(uMain, uv, 0.).rgb, vec3(4.)); conf = rim.x * rim.y; break; }
      was = t; t = t * 1.22 + .05;
    }
    conf *= smoothstep(.5, .3, rough) * smoothstep(16., 9., dist);
    if (conf > 0.) o2 = vec4((hit - envSpec(room, uEye + P, rd, rough)) * conf, conf);
  }
  o = vec4(air, 1. - clamp(occ * 2.9 / n, 0., .88)); o.a *= touch;
}`;

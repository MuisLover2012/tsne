// ===== stealth: what hides you (steam, the dark, being quiet), how they notice, search and remember, and holding someone from behind =====
// ---- soft things in the air: steam and hot shots. One picture for all: discs that face you, blended, drawn after the glass (06 calls puffsDraw) ----
// A place gives `steams: [{ at: [x, y, z], r }]`: a cloud r metres wide and 2.2 m high. cloudMake adds one of your own
const STEAM = { all: [], n: 26, high: 2.2, mine: null, rest: 0 };
const PUFF = { max: 1100, n: 0, data: null, prog: null, vao: null, buf: null, light: [0, 0, 0] };
const PUFF_VS = `
layout(location=0) in vec4 aAt; layout(location=1) in vec4 aCol; layout(location=2) in vec2 aMore; // where and how big; colour and strength; seed, sort
uniform mat4 uView; uniform vec3 uRight, uUp, uEye; out vec2 vQ; out vec4 vC; out vec2 vM; out float vY;
void main() {
  vec2 q = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float far = length(aAt.xyz - uEye);
  vec3 a = uRight, b = uUp;
  if (aMore.y > 3.5 && aMore.y < 7.) { a = aMore.y < 4.5 ? vec3(0, 0, 1) : vec3(1, 0, 0); b = aMore.y > 4.5 && aMore.y < 5.5 ? vec3(0, 0, 1) : vec3(0, 1, 0); } // (a mark lies on its wall: 46)
  vec3 p = aAt.xyz + (a * q.x + b * q.y) * aAt.w; if (aMore.y > 3.5 && aMore.y < 7.) p += (uEye - p) * .004;
  vQ = q; vC = aCol; vM = aMore; vY = p.y; if (aMore.y < .5) vC.a *= smoothstep(.12, .8, far);
  gl_Position = uView * vec4(p, 1.);
}`;
const PUFF_FS = `
in vec2 vQ; in vec4 vC; in vec2 vM; in float vY; out vec4 o; uniform float uTime;
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
void main() {
  float r = length(vQ); if (r > 1.) discard;
  if (vM.y > 9.5) { // the side flames of a gun (67): 10 + how many; two stand left and right, more go round about, no two alike
    int m = int(vM.y - 9.5); float k = 0., w = floor(vM.x * 64. + .5) / 64., x = w * 6.283;
    for (int i = 0; i < m; i++) {
      float j = h(vec2(float(i) + 1., w)), a = m == 2 ? float(i) * 3.1416 + (w - .5) * .5 : x + (float(i) + j * .7) * 6.283 / float(m), l = .55 + .45 * j;
      vec2 d = vec2(cos(a), sin(a)); float u = dot(vQ, d) / l, v = dot(vQ, vec2(-d.y, d.x)) + (n(vec2(u * 5., w * 40. + float(i) * 7.)) - .5) * .16 * u;
      if (u > 0. && u < 1.) k = max(k, smoothstep(1., .15, abs(v) / (.03 + .15 * sin(min(1., u * 1.5 + .15) * 2.2) * (1. - u))) * smoothstep(1., .45, u));
    }
    k = max(k, smoothstep(.34, .1, r)); o = vec4(mix(vC.rgb * vec3(1., .5, .3), vC.rgb * vec3(1.4, 1.5, 1.6), k * smoothstep(.95, .1, r)) * k * vC.a, k * vC.a * .6); return;
  }
  if (vM.y > 3.5) { // a hole (46): black, torn, with a scraped edge
    float t = atan(vQ.y, vQ.x), e = r + (n(vec2(t * 2.2 + vM.x * 31., vM.x * 9.)) - .5) * .34, hole = smoothstep(.5, .36, e), rim = smoothstep(.95, .5, e) * (.45 + .55 * n(vQ * 5. + vM.x * 20.));
    float k = max(hole, rim * .8) * vC.a; o = vec4(mix(vC.rgb * 1.6, vC.rgb * .06, hole) * k, k); return;
  }
  if (vM.y > 2.5) { // a tongue of fire (49b): torn at its edge, hotter inside
    vec2 q = vQ * 1.4 + vM.x * 13.; q.y -= uTime * 1.9;
    float v = n(q * 1.6 + vM.x * 5.) * .6 + n(q * 3.7 + 3.) * .4, k = smoothstep(1., .25, r + (v - .45) * .95), hot = smoothstep(.45, 1., k * (.55 + v));
    o = vec4(mix(vC.rgb * vec3(.8, .55, .4), vC.rgb * vec3(1.5, 1.7, 1.9), hot) * k * vC.a, k * vC.a * .55); return;
  }
  if (vM.y > 1.5) { o = vec4(vC.rgb * vC.a, vC.a); return; } // a hard little bit (46)
  if (vM.y > .5) { // a hot ball: a white heart that hurts, a coloured skin, a soft halo that does not
    float heart = smoothstep(.33, .17, r), skin = smoothstep(.55, .46, r), halo = pow(1. - r, 3.);
    vec3 c = mix(vC.rgb * .85, vec3(3.2, 2.7, 1.9), heart) * skin + vC.rgb * halo * .5;
    o = vec4(c * vC.a, skin * vC.a); return;
  }
  vec2 q = vQ * 1.5 + vM.x * 17.; q.y -= uTime * .16;
  float v = n(mat2(.8, .6, -.6, .8) * q * 1.3 + vM.x * 9.) * .55 + n(mat2(.5, -.87, .87, .5) * q * 2.9 + 7.) * .45, a = vC.a * smoothstep(1., .15, r + (v - .5) * .75) * smoothstep(-.02, .35, vY);
  o = vec4(vC.rgb * (.8 + .4 * v) * a, a);
}`;
// how much light falls on a point, and its colour (into `out`): the lamps near it, without their shadows
function lightAt(x, y, z, out) {
  let r = 0,
    g = 0,
    b = 0;
  const L = DRAW.lamps;
  for (let i = 0; i < L.length; i++) {
    const l = L[i];
    if (l === FOES.tip || l === FOES.glow || l === GUN.light) continue;
    const dx = x - l.at[0],
      dy = y - l.at[1],
      dz = z - l.at[2],
      d2 = dx * dx + dy * dy + dz * dz;
    if (d2 > l.reach * l.reach || l.on < 0.01) continue;
    const d = Math.sqrt(d2) || 1e-3,
      cone = Math.cos((Math.min(l.cone, 179) * Math.PI) / 360),
      aim = (dx * l.dir[0] + dy * l.dir[1] + dz * l.dir[2]) / d / (l.len ||= Math.hypot(...l.dir) || 1),
      f = 1 - d / l.reach,
      k = (l.power * l.on * (l.flick ?? 1) * f * f * (aim > cone ? 1 : l.fill * 0.5)) / (1.5 + d2);
    r += l.c[0] * k;
    g += l.c[1] * k;
    b += l.c[2] * k;
  }
  if (out) ((out[0] = r), (out[1] = g), (out[2] = b));
  return r * 0.35 + g * 0.5 + b * 0.15;
}
function steamReady(P) {
  STEAM.all = (P.steams || []).map(s => Object.assign(s, { thick: 1, life: Infinity, seed: s.at[0], lit: [] }));
}
function steamTick(dt) {
  STEAM.rest = Math.max(0, STEAM.rest - dt);
  for (let i = STEAM.all.length - 1; i >= 0; i--) {
    const s = STEAM.all[i];
    if (s.life === Infinity) continue;
    s.life -= dt;
    s.thick = Math.min(1, (s.age = (s.age || 0) + dt) * 2.2, Math.max(0, s.life / 1.5));
    if (s.life <= 0) STEAM.all.splice(i, 1);
  }
}
// your own cloud (the Steamer's second skill): the bottle on your belt, all at once
function cloudMake() {
  if (!FIGHT.on || FIGHT.down || !skill("cloud")) return false;
  if (STEAM.rest > 0) return (sfx("noBreath", null, 0.5), false);
  STEAM.rest = 11;
  STEAM.all.push({ at: [BODY.x, BODY.y + 0.1, BODY.z], r: 2, thick: 0, life: 7.5, seed: Math.random() * 9, lit: [] });
  sfx("cloud", null, 1);
  // (who was fighting you has to look for you now)
  ((SQ.slip = true), (SQ.seenT = Math.min(SQ.seenT, FOES.t - 2.4)));
  for (const f of FOES.list)
    if (!f.dead && f.awake && f.state !== "held" && len2(f.p.x - BODY.x, f.p.z - BODY.z) > 1.5)
      ((f.lost = Math.max(f.lost, 2.4)), (f.see = false), (f.seeT = 0.6));
  return true;
}
function puffAdd(x, y, z, r, cr, cg, cb, a, seed, hot) {
  if (PUFF.n >= PUFF.max) return;
  const d = PUFF.data,
    i = PUFF.n++ * 10;
  d[i] = x;
  d[i + 1] = y;
  d[i + 2] = z;
  d[i + 3] = r;
  d[i + 4] = cr;
  d[i + 5] = cg;
  d[i + 6] = cb;
  d[i + 7] = a;
  d[i + 8] = seed;
  d[i + 9] = hot; // prettier-ignore
}
// the same, for the ones there are many of: its ten numbers lie in PUFF_IN (handed on one by one each would be put on the heap)
const PUFF_IN = new Float64Array(10);
function puffPut() {
  if (PUFF.n < PUFF.max) PUFF.data.set(PUFF_IN, PUFF.n++ * 10);
}
const PUFF_BALL = new Float64Array(3);
// the program and the list of discs, made at load (drawMake in 06)
function puffsMake() {
  PUFF.data ||= new Float32Array(PUFF.max * 10);
  [PUFF.prog] = glPrograms([PUFF_VS, PUFF_FS]);
  PUFF.vao = gl.createVertexArray();
  PUFF.buf = gl.createBuffer();
  gl.bindVertexArray(PUFF.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, PUFF.buf);
  gl.bufferData(gl.ARRAY_BUFFER, PUFF.data.byteLength, gl.DYNAMIC_DRAW);
  for (const [i, n, at] of [[0, 4, 0], [1, 4, 16], [2, 2, 32]]) (gl.enableVertexAttribArray(i), gl.vertexAttribPointer(i, n, gl.FLOAT, false, 40, at), gl.vertexAttribDivisor(i, 1)); // prettier-ignore
  gl.bindVertexArray(null);
}
function puffsDraw(t) {
  if (!FIGHT.on || FIGHT.place !== PLACE) return;
  if (!PUFF.prog) puffsMake();
  PUFF.n = 0;
  planesFor(FULL);
  for (let sI = 0, sL = STEAM.all; sI < sL.length; sI++) {
    const s = sL[sI];
    PUFF_BALL[0] = s.at[0];
    PUFF_BALL[1] = s.at[1] + STEAM.high / 2;
    PUFF_BALL[2] = s.at[2];
    if (!ballInView(PUFF_BALL, s.r * 1.6 + STEAM.high / 2)) continue;
    for (let i = 0; i < STEAM.n; i++) {
      const u0 = t * 0.16 + hash(i * 7.7 + s.seed),
        n = Math.floor(u0) * STEAM.n + i,
        u = u0 - Math.floor(u0),
        a = hash(n * 1.3 + s.seed) * 6.283 + u * 0.8,
        out = s.r * (0.15 + 0.72 * hash(n * 3.1 + s.seed)) * (0.45 + 0.55 * Math.sqrt(u)),
        x = s.at[0] + Math.cos(a) * out,
        y = s.at[1] + 0.12 + u * (STEAM.high - 0.5) * (0.75 + 0.35 * hash(n * 9.1)),
        z = s.at[2] + Math.sin(a) * out,
        k = s.thick * smooth(clamp(u * 5, 0, 1)) * smooth(clamp((1 - u) * 2.6, 0, 1));
      if (k < 0.02) continue;
      const L = (s.lit[i % 8] ||= [0.1, 0.1, 0.1]);
      if (i < 8)
        lightAt(s.at[0] + Math.cos(i * 0.8) * s.r * 0.6, 0.5 + (i % 3) * 0.6, s.at[2] + Math.sin(i * 0.8) * s.r * 0.6, L);
      const m = L[0] * 0.3 + L[1] * 0.55 + L[2] * 0.15; // (steam greys the light)
      // (puffAdd written out: some hundred discs a frame, and numbers handed on are put on the heap)
      if (PUFF.n >= PUFF.max) continue;
      const d = PUFF.data,
        o = PUFF.n++ * 10;
      d[o] = x;
      d[o + 1] = y;
      d[o + 2] = z;
      d[o + 3] = s.r * (0.34 + 0.26 * Math.sqrt(u));
      d[o + 4] = 0.03 + (L[0] * 0.5 + m * 0.5) * 0.3;
      d[o + 5] = 0.033 + (L[1] * 0.5 + m * 0.5) * 0.3;
      d[o + 6] = 0.042 + (L[2] * 0.5 + m * 0.5) * 0.33;
      d[o + 7] = 0.34 * k;
      d[o + 8] = hash(n * 2.3);
      d[o + 9] = 0;
    }
  }
  for (let sI = 0, sL = FOES.shots; sI < sL.length; sI++) {
    const s = sL[sI];
    if (!s.on || s.round) continue; // (a round is a line of light: 49b)
    if (s.h === 0.2) {
      // what a slam sends over the floor: dust with sparks in it
      puffAdd(s.x, 0.16, s.z, 0.3, 0.16, 0.13, 0.11, 0.5, s.vx, 0);
      puffAdd(s.x, 0.1, s.z, 0.09, 1.5, 0.45, 0.08, 1, 0, 1);
      continue;
    }
    const k = Math.min(1, 0.5 + s.t * 6) * (1 + 0.06 * Math.sin(s.t * 31));
    if (s.mine) puffAdd(s.x, s.y, s.z, 0.12 * k, 0.25, 0.75, 1.5, 1, 0, 1);
    else puffAdd(s.x, s.y, s.z, 0.12 * k, 1.5, 0.36, 0.06, 1, 0, 1);
  }
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (!f.dead && f.charge > 0.03) muzzleDraw(f);
  }
  flamesDraw();
  impactDraw();
  if (!PUFF.n) return;
  const p = PUFF.prog;
  gl.useProgram(p.p);
  gl.bindBuffer(gl.ARRAY_BUFFER, PUFF.buf);
  gl.bufferSubData(gl.ARRAY_BUFFER, 0, PUFF.data, 0, PUFF.n * 10);
  glassOn(true);
  gl.uniformMatrix4fv(p.u.uView, false, viewJit(CAM.vp));
  gl.uniform3fv(p.u.uEye, CAM.eye);
  gl.uniform3fv(p.u.uRight, CAM.right);
  gl.uniform3fv(p.u.uUp, CAM.up);
  gl.uniform1f(p.u.uTime, t);
  gl.bindVertexArray(PUFF.vao);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, PUFF.n);
  gl.bindVertexArray(null);
  gl.useProgram(progScene.p);
}
// is there a cloud between (x, z) and you, more than a step thick? (standing in one yourself counts, if they are not right by you)
function bodyHidden(x, z) {
  const L = STEAM.all;
  if (!L.length) return false;
  const dx = BODY.x - x,
    dz = BODY.z - z,
    d = len2(dx, dz) || 1e-3;
  if (d < 1.3) return false;
  for (let sI = 0, sL = L; sI < sL.length; sI++) {
    const s = sL[sI];
    if (s.thick < 0.5) continue;
    const t = ((s.at[0] - x) * dx + (s.at[2] - z) * dz) / d,
      off = len2(s.at[0] - x - (dx / d) * t, s.at[2] - z - (dz / d) * t),
      r = s.r * 0.85;
    if (off >= r) continue;
    const h = Math.sqrt(r * r - off * off);
    if (Math.min(d, t + h) - Math.max(0, t - h) > 0.7) return true;
  }
  return false;
}
// the same between any two places
function steamBetween(ax, az, bx, bz) {
  const d = len2(bx - ax, bz - az) || 1e-3;
  for (const s of STEAM.all) {
    const t = clamp(((s.at[0] - ax) * (bx - ax) + (s.at[2] - az) * (bz - az)) / d, 0, d);
    if (s.thick > 0.5 && len2(s.at[0] - lerp(ax, bx, t / d), s.at[2] - lerp(az, bz, t / d)) < s.r * 0.75) return true;
  }
  return false;
}
// ---- what they can know of you: how much light is on you, how loud you are ----
const SNEAK = { light: 1, lightWas: 1, t: 0, step: 0, loud: 0, marks: [], hid: false };
const NOISE = { low: 1.3, walk: 4.2, run: 9.5, silent: 1.6, land: 6 }; // how far each is heard, in metres
function stealthOpen() {
  Object.assign(SNEAK, { light: 1, t: 0, step: 0, loud: 0 });
  Object.assign(GRAB, { f: null, can: null, next: null, dash: 0, t: 0, choke: 0 });
}
// a sound of yours at (x, z), heard as far as `far` metres: who hears it wonders, and comes to look if there are more
function noiseMake(x, z, far, how = 0.34) {
  SNEAK.loud = Math.max(SNEAK.loud, far);
  for (const f of FOES.list)
    if (!f.dead && !f.awake && f.state !== "held" && len2(f.p.x - x, f.p.z - z) < far) foeHears(f, x, z, how);
}
function foeHears(f, x, z, how) {
  const d = len2(f.p.x - x, f.p.z - z);
  f.seen = Math.min(0.92, f.seen + how * (d < 2.5 ? 1.5 : 1) * (f.wary ? 1.35 : 1));
  f.lx = x;
  f.lz = z;
  f.heard = 1;
}
function stealthTick(dt, mine) {
  const b = BODY,
    S = SNEAK;
  if ((S.t -= dt) <= 0) {
    S.t = 0.12;
    S.lightWas = clamp(lightAt(b.x, b.y + 1.1, b.z) * 1.5, 0, 1);
  }
  S.light += (Math.max(S.lightWas, GUN.flash) - S.light) * Math.min(1, dt * 9);
  S.loud = Math.max(0, S.loud - dt * 9);
  // steps
  if (b.ground && !b.pose) {
    S.step += len2(b.vx, b.vz) * dt;
    if (S.step > 0.8) {
      S.step = 0;
      const run = b.pace > 1.35 && b.low < 0.5,
        far =
          b.low > 0.5 && MOVE.kind !== "slide"
            ? NOISE.low
            : run || MOVE.kind
              ? skill("silent") && !MOVE.kind
                ? NOISE.silent
                : NOISE.run
              : skill("silent")
                ? NOISE.low
                : NOISE.walk;
      noiseMake(b.x, b.z, far, run ? 0.34 : 0.2);
    }
  }
  grabTick(mine);
}
// ---- the calm half of a foe's mind (22 has the fighting half). f.seen: 0 knows nothing, 1 has seen you ----
// 0.22: the head turns; 0.5: the body too; 0.75: comes to look; 1: fights. Says which way the body wants to face
function foeCalm(f, dt, d, to) {
  const p = f.p,
    head = turnTo(p.yaw - (p.headYaw || 0) * 0.6, to),
    off = Math.abs(head);
  f.walk = false;
  f.slowly = 1.05;
  // (someone in the way for too long: this is far enough)
  if (f.ways && p.v < 0.2) (f.held = (f.held || 0) + dt) > 1.2 && ((f.ways = 0), (f.held = 0));
  else f.held = 0;
  if (FIGHT.down) return ((p.look_ = null), p.face);
  const wide = d < 2 ? 1.5 : lerp(1.35, 1.1, clamp((d - 2) / 8, 0, 1));
  if (f.see && off < wide) {
    const move = Math.min(1, 0.55 + BODY.pace * 0.45),
      r =
        1.9 *
        (1 - Math.min(d, 21) / 22) ** 1.7 *
        lerp(0.14, 1, SNEAK.light) *
        lerp(1, 0.42, BODY.low) *
        move *
        lerp(1, 0.35, smooth(clamp((off - 0.3) / 0.8, 0, 1)));
    f.seen += dt * (d < 2.4 ? Math.max(r, 2.6) : r) * (f.wary ? (f.state === "search" ? 1.45 : 1.9) : 1) * (PLACE.notice ? PLACE.notice(f, d) : 1); // (notice: in a coat like theirs you go by)
    if (f.seen > 0.15) ((f.lx = BODY.x), (f.lz = BODY.z));
    if (f.seen >= 1) return (foeWake(f), to);
  } else if (f.state !== "check" && f.state !== "search")
    f.seen = Math.max(f.wary ? 0.12 : 0, f.seen - dt * (f.wary ? 0.06 : 0.13));
  else if (f.state === "search" && f.seen > 0.3) f.seen -= dt * 0.05;
  foeFinds(f, dt);
  const spot = Math.atan2(f.lz - p.z, f.lx - p.x);
  // what they do about it
  if (f.state === "check" || f.state === "search") {
    f.slowly = f.state === "search" ? 1.7 : 1.25;
    p.look_ = null;
    if (f.ways) {
      f.walk = true;
      if (f.seen > 0.3 && off < 1.2 && f.see) p.look_ = vset(f.look, f.lx, 1.3, f.lz);
      f.stay = 2.1;
      return p.face;
    }
    // there: a look to both sides, then the next place, then back
    f.stay -= dt;
    if (f.stay < 0) {
      if (f.state === "search" && f.tries-- > 0 && searchNext(f)) return p.face;
      if (f.fooled !== f.lx) ((f.fooled = f.lx), lean("throw.fool"));
      squadSay(f, f.state === "search" ? "give" : "nothing");
      f.state = "idle";
      f.seen = Math.min(f.seen, 0.3);
      navWay(f, f.home[0], f.home[1]);
      f.wayN = -1;
    }
    return f.stay > 2 ? p.face : (f.base ?? p.yaw) + Math.sin(f.stay * 3) * 1.1;
  }
  f.base = p.yaw;
  if (f.seen > 0.75) {
    // they go to see what it was
    if (!f.asked) ((f.asked = true), sfx("foeHuh", p.pos, 0.9), squadSay(f, "huh"));
    if (navWay(f, f.lx, f.lz)) ((f.state = "check"), (f.stay = 2.1), (f.wary = true));
    return spot;
  }
  if (f.seen > 0.22) {
    p.look_ = vset(f.look, f.lx, 1.3, f.lz);
    f.pause = 1.4;
    return f.seen > 0.5 ? spot : p.face;
  }
  f.asked = false;
  if ((f.pause = (f.pause || 0) - dt) > 0) return p.face;
  p.look_ = null;
  // their round, or back to their post
  if (f.ways) return ((f.walk = true), p.face);
  if (f.wayN < 0) {
    if (len2(p.x - f.home[0], p.z - f.home[1]) > 0.6 && navWay(f, f.home[0], f.home[1])) return p.face;
    f.wayN = 0;
  }
  if (f.way0 && (f.stay -= dt) < 0) {
    const w = f.way0[f.wayN % f.way0.length];
    if (len2(w[0] - p.x, w[1] - p.z) < 0.6) {
      f.wayN++;
      f.stay = w[3] ?? 1.6 + Math.random() * 2; // (a fourth number in a stop: how long they stand there)
      f.turned = w[2];
    } else navWay(f, w[0], w[1]);
  }
  return f.way0 ? (f.turned ?? p.face) : f.home[2] + (f.wary ? Math.sin(FOES.t * 0.7 + f.home[0]) * 1.3 : 0); // (who was fooled once keeps looking about)
}
// you are gone: they look where they last saw you, and in places near it
function foeLose(f) {
  f.awake = false;
  f.wary = true;
  f.blow = null;
  f.charge = 0;
  f.state = "search";
  f.seen = 0.45;
  f.tries = 2;
  f.stay = 1.2;
  sfx("foeHuh", f.p.pos, 1);
  navWay(f, f.lx, f.lz);
}
function searchNext(f) {
  for (let i = 0; i < 8; i++) {
    const a = Math.random() * 6.283,
      r = 1.5 + Math.random() * 4,
      x = f.lx + Math.cos(a) * r,
      z = f.lz + Math.sin(a) * r;
    if (navOk(x, z) && navWay(f, x, z)) return true;
  }
  return false;
}
// one of theirs on the floor: whoever sees that is never calm again, and tells the others
function foeFinds(f, dt) {
  if ((f.findT = (f.findT ?? Math.random()) - dt) > 0) return;
  f.findT = 0.4;
  for (const g of FOES.list) {
    if (!g.dead || g.off || g.found || !g.rag || g.rag.t < 0.8) continue;
    const x = g.p.pos[0] - f.p.x,
      z = g.p.pos[2] - f.p.z,
      d = len2(x, z);
    if (d > (lightAt(g.p.pos[0], 0.4, g.p.pos[2]) < 0.13 ? 2.4 : 9) || Math.abs(turnTo(f.p.yaw, Math.atan2(z, x))) > 1.1)
      continue;
    vset(LOOK_O, f.p.x, 1.6, f.p.z);
    vset(LOOK_D, x, 0.25 - 1.6, z);
    const l = Math.hypot(x, 1.35, z);
    vunit(LOOK_D);
    if (stillRay(LOOK_O, LOOK_D, l) < l - 0.4 || steamBetween(f.p.x, f.p.z, g.p.pos[0], g.p.pos[2])) continue;
    g.found = true;
    sfx("foeCall", f.p.pos, 1);
    squadSay(f, "body", true);
    for (const h of FOES.list)
      if (!h.dead && !h.awake && h.state !== "held" && len2(h.p.x - f.p.x, h.p.z - f.p.z) < 15)
        ((h.wary = true), (h.seen = 0.8), (h.lx = g.p.pos[0]), (h.lz = g.p.pos[2]));
    return;
  }
}
// ---- holding someone from behind. They stand in front of you, your left arm round them: E chokes, the right button throws, and they stop shots ----
const GRAB = { f: null, can: null, next: null, dash: 0, t: 0, choke: 0, in: 0, hp: 0 };
const HOLD = { ahead: 0.42, side: 0.15, choke: 1.5, reach: 1.45 };
const GV = v3(),
  GP = v3();
// can you take f: from behind while they don't know, or while they reel
function grabCan(f) {
  if (f.dead || f.off || f.state === "held" || f.K.fly || (f.shield && f.awake && f.state !== "stagger")) return false; // (43, 22: drones, plates)
  const p = f.p,
    dx = p.x - BODY.x,
    dz = p.z - BODY.z,
    d = len2(dx, dz);
  if (d > HOLD.reach || Math.abs(BODY.y - (p.base || 0)) > 0.5 || Math.abs(turnTo(BODY.yaw, Math.atan2(dz, dx))) > 0.75) return false;
  if (f.K.tool === "bar" && !skill("big")) return false;
  const behind = Math.abs(turnTo(p.yaw, Math.atan2(-dz, -dx))) > 1.6;
  return f.state === "stagger" || (skill("front") && f.awake && !f.blow) || (behind && (!f.awake || !f.see || skill("big")));
}
// E, in a fight: take, or choke who you hold. True when it did something
function fightUse() {
  if (!FIGHT.on || FIGHT.down) return false;
  const G = GRAB;
  G.long = skill("hop") || GREAT.on === "blind" || GREAT.on === "necks" ? 0.3 : HOLD.choke;
  if (G.f) return (G.choke || ((G.choke = 0.001), sfx("cloth", null, 0.9)), true);
  if (G.can) return (grabTake(G.can), true);
  if (G.next) return ((G.dash = 0.32), (G.to = G.next), sfx("dodge", null, 0.8), true);
  return false;
}
function grabTake(f) {
  const p = f.p,
    G = GRAB;
  Object.assign(G, {
    f,
    t: 0,
    choke: 0,
    in: 0,
    can: null,
    next: null,
    dash: 0,
    x0: p.x,
    z0: p.z,
    yaw0: p.yaw,
    hp: f.hp,
    clean: !f.awake,
  });
  f.state = "held";
  f.awake = false;
  f.blow = null;
  f.charge = 0;
  f.tip.hidden = true;
  if (f.shield) foeUnshield(f, [Math.cos(p.yaw), 0, Math.sin(p.yaw)]);
  f.fallen = { vy: 0.5, vx: Math.cos(p.yaw) * 0.8, vz: Math.sin(p.yaw) * 0.8, spin: 1.5, still: false };
  f.body.at[0] = f.body.at[2] = -99; // (you two touch now: nothing pushes you apart)
  p.path = null;
  p.look_ = null;
  // their hands go to your arm
  for (const i of [0, 1]) {
    const a = armGo(p, i, "world", 0.25, 0.8);
    a.grip = GRIP.hold;
    a.hasF = false;
    a.at = o => {
      vmix(o, GRABARM.el, GRABARM.wr, p.arms[i].side > 0 ? 0.3 : 0.78);
      vadd(o, o, p.chest.z, 0.035);
      vset(a.n, -p.chest.z[0], -p.chest.z[1], -p.chest.z[2]);
    };
  }
  if (GUN.id !== "tack") gunTake("tack");
  breathHold(false);
  BODY.vx *= 0.3;
  BODY.vz *= 0.3;
  for (const g of FOES.list) if (g !== f && g.awake) FOES.turn = 1.4; // (the others hold their fire for a moment: one of theirs is in the way)
  sfx("grab", null, 1);
  noiseMake(p.x, p.z, 2.6, 0.3);
}
// where your left forearm is while you hold someone: elbow, wrist
const GRABARM = { el: v3(), wr: v3() };
// your left hand on the far side of their collar, the arm across under their chin
function grabHand(o) {
  const p = GRAB.f.p,
    C = p.chest,
    k = p.k,
    c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw),
    up = GRAB.choke ? 0.02 * smooth(Math.min(1, GRAB.choke * 4)) : 0;
  // (x to your right, z ahead of you, from the root of their neck)
  const P = (x, y, z) => vecOf(p.neck.p[0] - s * x + c * z, p.neck.p[1] + y, p.neck.p[2] + c * x + s * z);
  const at = P(0.13, -0.075 + up, 0.125),
    X = vecOf(-s * 0.8 - c * 0.55, 0.12, c * 0.8 - s * 0.55),
    Y = vecOf(c * 0.8 - s * 0.5, 0.2, s * 0.8 + c * 0.5);
  frameTo(o.f, handFrame(at, X, Y));
  for (let i = 0; i < 4; i++) ((o.curl[i][0] = 0.55 + i * 0.05), (o.curl[i][1] = 0.75));
  o.thumb[0] = 0.3;
  o.thumb[1] = 0.5;
  vset(GRABARM.wr, at[0], at[1], at[2]);
  vset(GRABARM.el, p.neck.p[0] + s * 0.16 + c * 0.1, p.neck.p[1] - 0.12, p.neck.p[2] - c * 0.16 + s * 0.1);
}
// one step of the one you hold
function heldStep(f, dt) {
  const p = f.p,
    G = GRAB,
    c = Math.cos(BODY.yaw),
    s = Math.sin(BODY.yaw),
    u = smooth(G.in),
    x = BODY.x + c * HOLD.ahead - s * -HOLD.side,
    z = BODY.z + s * HOLD.ahead + c * -HOLD.side,
    ox = p.x,
    oz = p.z;
  p.x = lerp(G.x0, x, u);
  p.z = lerp(G.z0, z, u);
  p.yaw = G.yaw0 + turnTo(G.yaw0, BODY.yaw) * u;
  p.face = p.yaw;
  const vx = (p.x - ox) / Math.max(dt, 1e-4),
    vz = (p.z - oz) / Math.max(dt, 1e-4),
    v = Math.min(2.5, len2(vx, vz));
  p.v = v;
  p.path = v > 0.15 ? f.goal : null;
  if (p.path) ((f.goal[0][0] = p.x + (vx / v) * 3), (f.goal[0][1] = p.z + (vz / v) * 3));
  vset(p.pos, p.x, p.base || 0, p.z);
  stepFeet(p, dt, v > 0.01 ? vx / v : 0, v > 0.01 ? vz / v : 0);
  // pulled back off their balance, knees soft; choked they fight it, then sink
  const w = G.choke ? clamp(G.choke / G.long, 0, 1) : 0,
    kick = G.choke ? Math.sin(FOES.t * 17) * 0.05 * (1 - w) : Math.sin(FOES.t * 5) * 0.012;
  p.crouchWant = 0.07 * u + 0.3 * w * w;
  p.leanWant = -0.1 * u;
  p.twistWant = kick * 2;
  p.crouch += (p.crouchWant - p.crouch) * Math.min(1, 7 * dt);
  personPose(p, dt);
  toolFall(f, dt);
}
function heldHit(f, dir, at) {
  sfx("thud", at, 1);
  f.p.leanV -= 1.4;
  GRAB.hp -= 1;
  lean("grab.open", 0.34);
  if (GRAB.hp <= 0) foeFall(f, dir, 1.6, false);
}
function grabEnd() {
  const f = GRAB.f;
  GRAB.f = null;
  GRAB.choke = 0;
  if (f) ((f.body.at[0] = f.p.x), (f.body.at[2] = f.p.z));
}
// let go: they stumble away, and know you
function grabLoose() {
  const f = GRAB.f;
  if (!f) return;
  grabEnd();
  f.fallen = null;
  for (const i of [0, 1]) foeGrip(f, i);
  vset(GV, Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw));
  foeStagger(f, GV, 2.4);
  foeWake(f, true);
  f.state = "stagger";
}
function grabThrow() {
  const f = GRAB.f,
    G = GRAB;
  if (!f || G.in < 0.8) return;
  gunAim();
  vset(GV, AIMD[0], 0, AIMD[2]);
  vunit(GV);
  foeFall(f, GV, 4, false);
  foeBall(f, GV, 5.5);
  GUN.riseV += 2;
  MOVE.dipV -= 0.5;
  sfx("throw", null, 1);
  noiseMake(f.p.x, f.p.z, 9, 0.6);
  lean("grab.open");
}
function grabTick(dt) {
  const G = GRAB,
    b = BODY;
  G.can = G.next = null;
  if (FIGHT.down) return void (G.f && grabLoose());
  if (!G.f) {
    let near = 9;
    for (const f of FOES.list) {
      const d = len2(f.p.x - b.x, f.p.z - b.z);
      if (d < near && grabCan(f)) ((near = d), (G.can = f));
    }
    if (G.dash > 0) {
      // the Steamer's last skill: at their back before they know it
      G.dash -= dt;
      const f = G.to,
        x = f.p.x - Math.cos(f.p.yaw) * 0.75 - b.x,
        z = f.p.z - Math.sin(f.p.yaw) * 0.75 - b.z,
        d = len2(x, z),
        v = Math.min(d / Math.max(dt, 1e-3), 24);
      if (d > 0.05) ((b.x += (x / d) * v * dt), (b.z += (z / d) * v * dt));
      b.yaw += turnTo(b.yaw, Math.atan2(f.p.z - b.z, f.p.x - b.x)) * Math.min(1, dt * 16);
      if (f.dead) G.dash = 0;
      else if (d < 0.25 || G.dash <= 0) ((G.dash = 0), (b.yaw = f.p.yaw), d < 1.2 && grabTake(f));
    } else if (!G.can && ((skill("hop") && FIGHT.t - (G.last ?? -9) < 4) || GREAT.on === "blind" || GREAT.on === "necks")) {
      // the next one, a few steps away, for a few seconds after the last
      const every = GREAT.on === "necks"; // (Every neck: further, and you need not look so well)
      let best = every ? 0.9 : 0.5;
      for (const f of FOES.list) {
        const x = f.p.x - b.x,
          z = f.p.z - b.z,
          a = Math.abs(turnTo(b.yaw, Math.atan2(z, x)));
        if (!f.dead && f.line && len2(x, z) < (every ? 14 : 7.5) && a < best && (every || navLine(b.x, b.z, f.p.x, f.p.z)))
          ((best = a), (G.next = f));
      }
    }
    return;
  }
  const f = G.f;
  G.t += dt;
  G.in = Math.min(1, G.in + dt / 0.28);
  // not into a wall with them
  vset(GP, b.x, b.y + 1, b.z);
  vset(GV, Math.cos(b.yaw), 0, Math.sin(b.yaw));
  const room = stillRay(GP, GV, 1.1);
  if (room < 0.82) ((b.x -= GV[0] * (0.82 - room) * Math.min(1, dt * 12)), (b.z -= GV[2] * (0.82 - room) * Math.min(1, dt * 12)));
  if (!G.choke) return;
  if ((G.choke += dt) < G.long) return;
  vset(GV, Math.cos(b.yaw), 0, Math.sin(b.yaw));
  sfx("outCold", null, 0.8);
  if (G.clean) lean("grab.hide");
  G.last = FIGHT.t;
  foeFall(f, GV, 0.25, false);
}
// ---- what you see of it: a small mark over a head, after the head has turned ----
function stealthHud() {
  const S = SNEAK;
  if (!S.el) {
    S.el = document.createElement("div");
    S.el.innerHTML = '<div class="eye"><i></i></div>'.repeat(6) + '<div class="lit"><i></i></div>';
    const st = document.createElement("style");
    st.textContent = `#fight .eye { position: absolute; left: 0; top: 0; width: 26px; height: 5px; margin: 0 0 0 -13px; opacity: 0; background: rgb(12 12 18 / .75); box-shadow: 0 0 0 1px rgb(0 0 0 / .7) }
#fight .eye i { position: absolute; inset: 0; background: rgb(236 218 190); transform-origin: 50% 50%; box-shadow: none } #fight .eye.on i { background: rgb(240 120 50) } #fight .eye.sees i { background: rgb(232 66 36) }
#fight .lit { position: absolute; left: 3.2vmin; bottom: calc(5vmin + 17px); width: 64px; height: 3px; background: rgb(12 12 18 / .72); box-shadow: 0 0 0 1px rgb(0 0 0 / .8) } #fight .lit i { position: absolute; inset: 0; transform-origin: 0 50%; background: rgb(170 190 214); box-shadow: none }`;
    document.head.append(st);
    FHUD.el.append(S.el);
    S.eyes = [...S.el.querySelectorAll(".eye")];
    S.lit = S.el.querySelector(".lit");
  }
  let n = 0,
    calm = false;
  for (const f of FOES.list) {
    if (f.dead || n >= 6) continue;
    if (!f.awake) calm = true;
    f.alarm = Math.max(0, (f.alarm || 0) - 0.012);
    const v = f.state === "held" ? 0 : f.awake ? (f.alarm > 0 ? 1 : 0) : f.seen;
    if (v < 0.16 || (!f.line && v < 0.5)) continue;
    GP[0] = f.p.x;
    GP[1] = 2.02 * f.p.k;
    GP[2] = f.p.z;
    const at = hudSpot(GP),
      e = S.eyes[n];
    if (!at) {
      foeSign(f, f.awake ? 0 : v * 0.6, false);
      continue;
    }
    n++;
    const o = Math.round((f.awake ? f.alarm : clamp((v - 0.16) * 5, 0, 1)) * 20) / 20;
    if (e.o !== o) e.style.opacity = e.o = o;
    e.style.transform = `translate(${Math.round(at[0])}px, ${Math.round(at[1])}px)`;
    const w = Math.round(v * 25) / 25;
    if (e.w !== w) e.firstChild.style.transform = `scaleX(${(e.w = w)})`;
    const c = f.awake ? "eye sees" : v > 0.72 || f.state !== "idle" ? "eye on" : "eye";
    if (e.className !== c) e.className = c;
  }
  for (; n < 6; n++) if (S.eyes[n].o) S.eyes[n].style.opacity = S.eyes[n].o = 0;
  // how much light is on you, while someone could still be fooled
  hudShow(S.lit, calm);
  const l = Math.round(SNEAK.light * lerp(1, 0.6, BODY.low) * 20) / 20;
  if (S.litWas !== l) S.lit.firstChild.style.transform = `scaleX(${(S.litWas = l)})`;
}
// the line of words for the hold
function grabWord() {
  if (PLAYWITH.now === "touch") return "";
  const pad = PLAYWITH.now === "pad",
    E = pad ? padName("X") : "E";
  if (GRAB.f)
    return GRAB.choke ? "" : `${E} choke · ${pad ? padName("LT") : "Right button"} throw · ${pad ? padName("B") : "Q"} let go`;
  if (GRAB.can) return `${E} grab`;
  return GRAB.next ? `${E} the next one` : "";
}
Object.assign(SFX, {
  foeHuh: k => {
    k.tone("sawtooth", 128, 176, 0.17, 0.26, 0, 0.03, 760);
    k.nz(0.14, 700, 420, 0.07, "bandpass", 2);
  },
  grab: k => {
    k.nz(0.13, 900, 260, 0.42, "lowpass", 0.8);
    k.tone("sine", 130, 62, 0.12, 0.45);
    k.tone("sawtooth", 210, 140, 0.13, 0.13, 0.03, 0.01, 600);
  },
  outCold: k => {
    k.nz(0.6, 700, 240, 0.12, "bandpass", 1.4, 0, 0.1);
    k.tone("sine", 82, 44, 0.3, 0.3, 0.2);
  },
  throw: k => {
    k.nz(0.3, 300, 1300, 0.42, "bandpass", 1, 0, 0.09);
    k.tone("sawtooth", 180, 96, 0.22, 0.24, 0.05, 0.02, 700);
  },
  cloud: k => {
    k.nz(1.5, 5200, 1500, 0.36, "bandpass", 0.7, 0, 0.03);
    k.nz(0.2, 900, 300, 0.4);
  },
});

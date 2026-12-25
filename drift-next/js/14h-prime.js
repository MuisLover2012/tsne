// ===== prime: the polished look (Screen: Drift). One system for every screen: css/prime.css says how it looks, this file moves it =====
// A light that glides to what you choose, things and sums that change softly, things lit like a photograph (their own small WebGL),
// and the skills on a ring round you. The rule: one accent, one family of letters, the world stays in the picture
const PRM = {
  menu: "",
  bars: {},
  rot: 3.5,
  near: 0,
  eye: 0,
  x: 0,
  y: 0,
  mx: 0,
  my: 0,
  turn: 0,
  spin: 0,
  dust: null,
  still: false,
  at: {},
};
// ---------- the light behind the chosen row ----------
// one bar in `box`; it goes to element `on` (null: away). name: the box's, so that it goes on from where it was when the box is made again
function prmGlide(name, box, on) {
  const S = (PRM.bars[name] ||= { e: Object.assign(document.createElement("i"), { className: "glide" }), sig: "" });
  if (!on) return void (S.e.style.opacity = 0);
  const x = on.offsetLeft, y = on.offsetTop, w = on.offsetWidth, h = on.offsetHeight, sig = [x, y, w, h].join(); // prettier-ignore
  const made = S.e.parentNode !== box;
  if (!made && S.sig === sig) return;
  if (made) (box.append(S.e), (S.e.style.transition = "none"));
  if (!made || !S.sig) S.sig = sig;
  Object.assign(S.e.style, { transform: `translate(${x}px, ${y}px)`, width: w + "px", height: h + "px", opacity: 1 });
  S.sig = sig;
  if (made) (void S.e.offsetWidth, (S.e.style.transition = ""));
}
function prmTalk() {
  const o = el("opts");
  if (TALK.on && TALK.ready) prmGlide("talk", o, o.querySelector("button.on"));
}
// a menu is drawn: only a new page comes in with a movement, and the keys that work stand at the foot
function prmMenu() {
  const m = el("mbox"), id = HUD.menu; // prettier-ignore
  m.classList.toggle("still", PRM.menu === id);
  PRM.menu = id;
  PRM.keys ||= uiMake("div", "keys", m);
  const on = el("mtabs").hidden ? null : el("mtabs").querySelector(".on");
  prmGlide("tabs", el("mtabs"), on);
  const k = PLAYWITH.now === "pad" ? [padName("B"), padName("A"), `${padName("LB")} ${padName("RB")}`] : ["Esc", "Enter", "Tab"];
  hudText(
    PRM.keys,
    PLAYWITH.now === "touch" || id === "start"
      ? ""
      : `<span><b>${k[1]}</b>Choose</span>${on ? `<span><b>${k[2]}</b>Next page</span>` : ""}<span><b>${k[0]}</b>Back</span>`,
  );
}
function prmMark() {
  prmGlide("rows", el("mrows"), el("mrows").querySelector("button.on"));
  if (UI.thing !== PRM.thing) {
    PRM.thing = UI.thing;
    PRM.turn = 0;
    const s = el("mside");
    s.classList.remove("swap");
    void s.offsetWidth;
    s.classList.add("swap");
  }
}
// ---------- the shop: how near you are to the price, and sums that count up ----------
function prmTrade(T) {
  if (!T.on) return;
  const D = T.on, s = dealSum(D), all = D.cells + s.mine + D.owe, e = T.e, near = s.his ? clamp(all / s.his, 0, 1) : all ? 1 : 0; // prettier-ignore
  e.style.setProperty("--near", near.toFixed(3));
  e.classList.toggle("even", s.gap <= 0 && D.his.length + D.mine.length > 0);
  e.classList.toggle("thin", D.pat <= 2);
}
// ---------- where the mouse is: the far layers move a little less than the near ones ----------
addEventListener("pointermove", e => {
  if (UI.look !== 13 || e.pointerType !== "mouse" || document.pointerLockElement) return;
  PRM.mx = (e.clientX / innerWidth) * 2 - 1;
  PRM.my = (e.clientY / innerHeight) * 2 - 1;
  if (PRM.drag) PRM.spin += e.movementX * 0.011;
});
addEventListener("pointerdown", e => UI.look === 13 && e.target === el("mthing") && (PRM.drag = true));
addEventListener("pointerup", () => (PRM.drag = false));
function prmLoop(now) {
  if (UI.look !== 13) return void (PRM.going = false);
  requestAnimationFrame(prmLoop);
  const dt = Math.min(0.05, (now - (PRM.last || now)) / 1000), u = 1 - Math.exp(-dt * 6); // prettier-ignore
  PRM.last = now;
  if (PRM.still || (!HUD.menu && !TRADE.on)) return;
  PRM.x += (PRM.mx - PRM.x) * u;
  PRM.y += (PRM.my - PRM.y) * u;
  const s = `${(PRM.x * 10).toFixed(1)}px ${(PRM.y * 6).toFixed(1)}px`;
  if (s !== PRM.lean) for (const e of [el("mbox"), TRADE.e]) if (e) e.style.setProperty("--lean", (PRM.lean = s));
}
// ---------- a thing, lit like a photograph: a warm lamp on the left, a cool edge from behind, and edges that catch the light ----------
const PRM_VS = `#version 300 es
in vec3 o; in vec3 n; in vec3 t; in vec4 c; in vec4 q; uniform vec4 turn; uniform vec2 size; uniform float r;
out vec3 vn, vt, vp; out vec4 vc, vq;
vec3 see(vec3 v) { v = vec3(v.x * turn.x - v.z * turn.y, v.y, v.x * turn.y + v.z * turn.x); return vec3(v.x, v.y * turn.z - v.z * turn.w, v.z * turn.z + v.y * turn.w); }
void main() { vn = see(n); vt = see(t); vp = see(o) / r; vc = c; vq = q / r;
  float d = 4.6 - vp.z; gl_Position = vec4(vp.xy * 4.25 * size, (d - 3.) * 1.4 * .7 - .9, d); }`;
const PRM_FS = `#version 300 es
precision highp float; in vec3 vn, vt, vp; in vec4 vc, vq; out vec4 col;
void main() { vec3 N = normalize(vn), T = normalize(vt), B = cross(N, T), V = normalize(vec3(0., 0., 4.6) - vp);
  vec2 left = vq.zw - abs(vq.xy); vec2 w = min(vec2(.028), vq.zw * .45); vec2 k = smoothstep(w, vec2(0.), left);
  N = normalize(N + T * k.x * sign(vq.x) * .8 + B * k.y * sign(vq.y) * .8);
  vec3 L = normalize(vec3(-.55, .75, .62)), F = normalize(vec3(.8, .1, .5)), R = normalize(vec3(.62, .5, -.72)), H = normalize(L + V);
  float a = .5 + .5 * N.y, fr = pow(1. - max(dot(N, V), 0.), 3.);
  vec3 base = pow(vc.rgb, vec3(1.5));
  vec3 x = base * (vec3(1., .84, .66) * max(dot(N, L), 0.) * 1.75 + vec3(.30, .40, .62) * max(dot(N, F), 0.) * .42 + mix(vec3(.10, .075, .06), vec3(.20, .21, .26), a));
  x += vec3(1., .86, .68) * pow(max(dot(N, H), 0.), 42.) * .32 + vec3(.55, .72, 1.) * max(dot(N, R), 0.) * (.10 + fr * .8) * .5;
  x += vec3(1., .85, .65) * max(k.x, k.y) * max(dot(N, L), 0.) * .10;
  x *= .74 + .26 * smoothstep(-1., .3, vp.y);
  x = mix(x, base * 2.6 + .12, step(.01, vc.a));
  x = x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14);
  col = vec4(pow(clamp(x, 0., 1.), vec3(1. / 2.2)), 1.); }`;
function prmGl() {
  if (PRM.gl !== undefined) return PRM.gl;
  const c = document.createElement("canvas"), g = c.getContext("webgl2", { antialias: true, alpha: true, preserveDrawingBuffer: true }); // prettier-ignore
  if (!g) return (PRM.gl = null);
  const p = g.createProgram();
  for (const [k, s] of [
    [g.VERTEX_SHADER, PRM_VS],
    [g.FRAGMENT_SHADER, PRM_FS],
  ]) {
    // prettier-ignore
    const h = g.createShader(k);
    g.shaderSource(h, s);
    g.compileShader(h);
    if (!g.getShaderParameter(h, g.COMPILE_STATUS)) return (console.error(g.getShaderInfoLog(h)), (PRM.gl = null));
    g.attachShader(p, h);
  }
  ["o", "n", "t", "c", "q"].forEach((n, i) => g.bindAttribLocation(p, i, n));
  g.linkProgram(p);
  g.useProgram(p);
  g.enable(g.DEPTH_TEST);
  c.addEventListener("webglcontextlost", () => (PRM.gl = undefined));
  return (PRM.gl = {
    g,
    c,
    turn: g.getUniformLocation(p, "turn"),
    size: g.getUniformLocation(p, "size"),
    r: g.getUniformLocation(p, "r"),
  });
}
// the faces of a model (uiModel) as triangles, once for each model
function prmMesh(G, m) {
  if (m.mesh && m.mesh.G === G) return m.mesh;
  const { g } = G, d = [], len = v => Math.hypot(...v) || 1e-6; // prettier-ignore
  for (const f of m.faces) {
    const lu = len(f.u), lw = len(f.w); // prettier-ignore
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) // prettier-ignore
      d.push(
        ...f.o.map((v, i) => v + f.u[i] * a + f.w[i] * b),
        ...f.n,
        ...f.u.map(v => v / lu),
        ...f.c.slice(0, 3),
        f.glow,
        a * lu,
        b * lw,
        lu,
        lw,
      );
  }
  const v = g.createVertexArray();
  g.bindVertexArray(v);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW);
  [3, 3, 3, 4, 4].reduce(
    (at, n, i) => (g.enableVertexAttribArray(i), g.vertexAttribPointer(i, n, g.FLOAT, false, 68, at * 4), at + n),
    0,
  );
  return (m.mesh = { G, v, n: d.length / 17 });
}
// draw model m on canvas c, as sharp as the screen. true: done (uiTurn draws it otherwise)
function prmTurn(c, m, a, tip) {
  const G = prmGl();
  if (!G) return false;
  const k = Math.min(2, window.devicePixelRatio || 1), W = Math.round((c.offsetWidth || c.width) * k), H = Math.round((c.offsetHeight || c.height) * k), { g } = G; // prettier-ignore
  if (c.width !== W || c.height !== H) ((c.width = W), (c.height = H), (c.im = c.z = null));
  if (G.c.width < W || G.c.height < H) ((G.c.width = Math.max(G.c.width, W)), (G.c.height = Math.max(G.c.height, H)));
  const M = prmMesh(G, m), s = Math.min(W, H); // prettier-ignore
  g.viewport(0, G.c.height - H, W, H);
  g.clearColor(0, 0, 0, 0);
  g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
  g.bindVertexArray(M.v);
  g.uniform4f(G.turn, Math.cos(a), Math.sin(a), Math.cos(tip), Math.sin(tip));
  g.uniform2f(G.size, s / W, s / H);
  g.uniform1f(G.r, m.r);
  g.drawArrays(g.TRIANGLES, 0, M.n);
  const q = (c.pen ||= c.getContext("2d"));
  q.clearRect(0, 0, W, H);
  q.drawImage(G.c, 0, 0, W, H, 0, 0, W, H);
  return true;
}
// ---------- the skills: what you have become are lamps on a deck, and you look down on them from high up ----------
// Only what is yours stands there. Each move that has changed is a road; its lamps stand along it in the order they came, two beside each other.
// Every road leaves you and goes away into the dark; the deck turns until yours lies straight ahead. In metres from where you stand.
// Each number twice: when you see all, and one. step: the turn from one road to the next; far: where the first row stands, and from row to row; pair: how far beside each other
const PRM_ALL = ["throw", "crouch", "grab", "dodge", "leap", "run", "shoot", "kinds", "arms", "endure", "speak", "ship"];
let PRM_RING = PRM_ALL; // (those with something on them)
const PRM_R = {
  step: [0.27, 0.6],
  far: [
    [3.0, 0.72],
    [2.6, 1.02],
  ],
  pair: [0.5, 0.84],
  ring: [2.05, 1.5],
  size: [0.74, 1],
  r: 0.15,
  great: 0.2,
  tile: 0.46,
};
// the eye: how steep it looks down, how far from what it looks at, and where that is. All ten, or one road
const PRM_EYE = { all: { tip: 0.95, off: 10.2, at: 3.7 }, one: { tip: 0.8, off: 5.5, at: 3.8 } };
const PRM_INK = [243, 238, 230], PRM_ON = [255, 176, 92]; // prettier-ignore
const prmWay = id => (SKILL_AT[id] ? PRM_RING.indexOf(SKILL_AT[id].way) : (PRM_RING.length - 1) / 2);
// where each one stands: [which road, how far beside its middle, how far along it, how big (prmPlace writes these three), which of the three it is (-1, 0, 1), which row, its own size]
function prmLay() {
  PRM.spot = {};
  PRM.road = {};
  PRM.back = {};
  const L = TREE.order.slice(1).map(id => SKILL_AT[id]);
  PRM_RING = PRM_ALL.filter(m => L.some(k => k.way === m));
  // (few roads stand further apart)
  PRM_R.step[0] = clamp(2.5 / Math.max(1, PRM_RING.length), 0.27, 0.5);
  PRM_R.size[0] = clamp(4.9 / Math.max(1, PRM_RING.length), 0.74, 0.96);
  PRM_RING.forEach((m, w) => {
    if (m === "arms" || m === "kinds")
      return prmArms(
        w,
        m,
        L.filter(k => k.way === m),
      );
    const mine = L.filter(k => k.way === m && k.tier < 4), great = L.find(k => k.way === m && k.tier === 4), n = mine.length; // prettier-ignore
    PRM.road[m] = [...mine, ...(great ? [great] : [])].map(k => k.id);
    // (one alone in its row stands in the middle, a little aside)
    mine.forEach((k, i) => (PRM.spot[k.id] = [w, 0, 0, 0, i === n - 1 && !(i % 2) ? 0 : (i % 2) - 0.5, i >> 1, PRM_R.r]));
    if (great) PRM.spot[great.id] = [w, 0, 0, 0, 0, (n + 1) >> 1, PRM_R.great];
  });
}
function prmSize(T) {
  const [, , w, h] = T.field;
  PRM.fOne = Math.min(h * 1.36, w * 1.5);
  PRM.fAll = Math.min(h * 1.5, w * 0.98);
  PRM.mid = h * (T.h > T.w ? 0.62 : 0.56);
  PRM.rot = prmWay(T.sel);
  PRM.near = T.sel === "you" ? 0 : 1;
  PRM.along = prmAlong(T.sel);
  prmPlace(T);
}
// the weapons, and the kinds of weapon: one road each, and across it a row for each of them, in the order they changed
function prmArms(w, m, L) {
  const arms = [...new Set(L.map(k => k.arm))];
  PRM.road[m] = L.map(k => k.id);
  arms.forEach((arm, row) => {
    const mine = L.filter(k => k.arm === arm).sort((a, b) => a.step - b.step);
    mine.forEach((k, i) => {
      PRM.spot[k.id] = [w, 0, 0, 0, (i - (mine.length - 1) / 2) * 0.8, row, PRM_R.r * 0.92];
      // (what it hangs on: the one beside it, or the weapon before)
      PRM.back[k.id] = i ? mine[i - 1].id : row ? L.find(q => q.arm === arms[row - 1]).id : "";
    });
  });
}
// how far along its road the chosen one stands: the eye goes with it a little
const prmAlong = id => (PRM.spot[id] ? PRM_R.far[1][0] + PRM_R.far[1][1] * PRM.spot[id][5] : PRM_EYE.one.at);
// the eye for this picture
function prmEye() {
  const { all, one } = PRM_EYE, n = PRM.near, E = (PRM.view ??= {}), tip = lerp(all.tip, one.tip, n) - PRM.y * 0.035, off = lerp(all.off, one.off, n), at = lerp(all.at, one.at + (PRM.along - one.at) * 0.42, n); // prettier-ignore
  E.c = Math.cos(tip);
  E.s = Math.sin(tip);
  E.x = PRM.x * 0.22;
  E.y = off * E.s;
  E.z = at - off * E.c;
  E.off = off;
  E.step = lerp(PRM_R.step[0], PRM_R.step[1], n);
  E.f = lerp(PRM.fAll, PRM.fOne, n);
}
// a place on the deck (x beside you, z ahead, y above it) on the screen: PRM_P = [x, y, scale, how far away]
const PRM_P = [0, 0, 0, 0];
function prmAt(x, y, z) {
  const E = PRM.view, X = x - E.x, Y = y - E.y, Z = z - E.z, d = Math.max(0.3, Z * E.c - Y * E.s), k = E.f / d; // prettier-ignore
  PRM_P[0] = TREE.mx + (X + E.x * (d / E.off)) * k;
  PRM_P[1] = PRM.mid - (Y * E.c + Z * E.s) * k;
  PRM_P[2] = k;
  PRM_P[3] = d;
  return PRM_P;
}
// how far a way is from straight ahead (in roads), and a place on it: side beside its middle, r along it, y above the deck
const prmOff = way => way - PRM.rot;
function prmSee(way, side, r, y = 0) {
  const a = prmOff(way) * PRM.view.step, c = Math.cos(a), s = Math.sin(a); // prettier-ignore
  return prmAt(s * r + c * side, y, c * r - s * side);
}
// tell the screen's own rules (what a click, an arrow finds) where each one is seen now
function prmPlace(T) {
  prmEye();
  const U = T.unit * T.zoom;
  // (nearer by they stand closer to you, and further apart)
  const u = PRM.near, F = PRM_R.far, wide = lerp(...PRM_R.pair, u), size = lerp(...PRM_R.size, u); // prettier-ignore
  PRM.ring = lerp(...PRM_R.ring, u);
  for (const id in PRM.spot) {
    const q = PRM.spot[id];
    q[1] = q[4] * wide;
    q[2] = lerp(F[0][0] + F[0][1] * q[5], F[1][0] + F[1][1] * q[5], u);
    q[3] = q[6] * size;
  }
  for (const id in PRM.spot) {
    const [w, side, r, size] = PRM.spot[id], p = prmSee(w, side, r, size * 1.5), n = T.at[id]; // prettier-ignore
    n.x = (p[0] - T.mx) / U;
    n.y = (p[1] - T.my) / U;
    n.r = (size * p[2] * 1.2) / U;
  }
  T.at.you.y = 9; // (nobody stands there to be pressed)
}
const prmMine = m => !!SKILL_AT[TREE.sel] && SKILL_AT[TREE.sel].way === m;
// from far off a finger chooses a way; the mouse chooses by passing over only in the way that stands before you
function prmWayAt(x, y) {
  if (x > TREE.field[2] || y > TREE.field[3] || y < 60) return null;
  const off = w => Math.min(...[0, 1, 2].map(i => PRM_R.far[0][0] + PRM_R.far[0][1] * i).map(r => { const p = prmSee(PRM_RING.indexOf(w), 0, r); return len2(p[0] - x, p[1] - y); })); // prettier-ignore
  return PRM_RING.length && PRM_RING.reduce((a, b) => (off(a) < off(b) ? a : b));
}
const prmHover = id => TREE.sel !== "you" && Math.abs(prmWay(id) - prmWay(TREE.sel)) < 0.6;
// what is far to the side or far away goes into the dark
const prmGone = (d, r) =>
  clamp((5.1 - Math.abs(d)) * 2.4, 0, 1) * clamp(1.3 - (Math.abs(d) * PRM.near) / 3.4, 0.25, 1) * clamp((8.4 - r) / 2, 0, 1);
// the deck: plates with seams between them, lit by the lamps that burn. It turns with the roads
function prmDeck(g) {
  const S = PRM_R.tile, a = (PRM.rot - 4.5) * PRM.view.step, c = Math.cos(a), s = Math.sin(a), n = 15, L = PRM.fires, V = (PRM.deck ??= new Float32Array((2 * n + 1) * (2 * n + 1) * 5)), W = 2 * n + 1; // prettier-ignore
  // (the plates are fixed to the deck; the place that lies ahead of you is where we draw them)
  const ox = Math.round((s * 3.6) / S),
    oz = Math.round((c * 3.6) / S);
  for (let j = 0, i = 0; j < W; j++)
    for (let q = 0; q < W; q++, i += 5) {
      const X = (q - n + ox) * S, Z = (j - n + oz) * S, x = X * c - Z * s, z = X * s + Z * c, p = prmAt(x, 0, z); // prettier-ignore
      ((V[i] = p[0]), (V[i + 1] = p[1]), (V[i + 2] = x), (V[i + 3] = z), (V[i + 4] = p[3]));
    }
  for (let j = 0; j < W - 1; j++)
    for (let q = 0; q < W - 1; q++) {
      const i = (j * W + q) * 5, e = i + W * 5, x = (V[i + 2] + V[e + 7]) / 2, z = (V[i + 3] + V[e + 8]) / 2, off = len2(x, (z - 3.6) * 1.05), dim = clamp((5.6 - off) / 3.4, 0, 1); // prettier-ignore
      if (dim <= 0 || V[i + 4] < 0.9 || V[e + 9] < 0.9) continue;
      let hot = 0;
      for (const f of L) {
        const d = (x - f[0]) * (x - f[0]) + (z - f[1]) * (z - f[1]);
        if (d < 1.6) hot += f[2] * (1 - d / 1.6) * (1 - d / 1.6);
      }
      hot = Math.min(1, hot * 0.55);
      const v = 17 + ((((q + ox) * 7 + (j + oz) * 13) % 5) + 5) % 5 * 1.7; // prettier-ignore
      g.fillStyle = `rgb(${(v + hot * 92) | 0} ${(v * 0.97 + hot * 47) | 0} ${(v * 0.97 + hot * 14) | 0} / ${dim * 0.82})`;
      const m = 0.035, P = (k, x, y) => ((k ? g.lineTo : g.moveTo).call(g, x, y)); // prettier-ignore
      const mx = (V[i] + V[i + 5] + V[e] + V[e + 5]) / 4, my = (V[i + 1] + V[i + 6] + V[e + 1] + V[e + 6]) / 4; // prettier-ignore
      g.beginPath();
      P(0, V[i] + (mx - V[i]) * m, V[i + 1] + (my - V[i + 1]) * m);
      P(1, V[i + 5] + (mx - V[i + 5]) * m, V[i + 6] + (my - V[i + 6]) * m);
      P(1, V[e + 5] + (mx - V[e + 5]) * m, V[e + 6] + (my - V[e + 6]) * m);
      P(1, V[e] + (mx - V[e]) * m, V[e + 1] + (my - V[e + 1]) * m);
      g.fill();
    }
}
// a line over the deck from one skill to the next, as a soft curve. u: how much of it is lit
function prmLine(g, a, b, u, dim) {
  const see = prmGone(prmOff(a[0]), a[2]), r0 = a[2] + (a[3] || 0) * 1.2, r1 = b[2] - (b[3] || 0) * 1.2, way = t => { const m = t * t * (3 - 2 * t); return prmSee(a[0], lerp(a[1], b[1], m), lerp(r0, r1, t)); }; // prettier-ignore
  if (see <= 0) return;
  const k = way(0.5)[2], n = a[1] === b[1] ? 1 : 12; // prettier-ignore
  const path = to => {
    g.beginPath();
    for (let i = 0; i <= n; i++) {
      const p = way((i / n) * to);
      i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
    }
  };
  g.lineWidth = Math.max(1, k * 0.014);
  g.strokeStyle = rgb(PRM_INK, dim * see);
  path(1);
  g.stroke();
  if (!u) return;
  path(u);
  g.lineWidth = k * 0.085;
  g.strokeStyle = rgb(PRM_ON, 0.16 * see);
  g.stroke();
  g.lineWidth = Math.max(1.5, k * 0.024);
  g.strokeStyle = rgb(PRM_ON, 0.95 * see);
  g.stroke();
  if (PRM.still) return;
  // a pulse runs along it
  const t = (TREE.t * 0.55 + a[2] * 0.7 + a[0] * 0.23) % 1.6;
  if (t >= u) return;
  const tail = way(Math.max(0, t - 0.12)), x = tail[0], y = tail[1], p = way(t); // prettier-ignore
  g.lineCap = "round";
  g.lineWidth = Math.max(2, k * 0.034);
  g.strokeStyle = `rgb(255 244 224 / ${see * Math.min(1, t * 8, (u - t) * 8)})`;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(p[0], p[1]);
  g.stroke();
  g.lineCap = "butt";
}
function prmTree(g, U, E, e, now) {
  const T = TREE, sel = SKILL_AT[T.sel], dt = Math.min(0.05, (now - (PRM.seen || now)) / 1000), u = PRM.still ? 1 : 1 - Math.exp(-dt * 6.5); // prettier-ignore
  PRM.seen = now;
  T.cx = T.cy = 0;
  // the deck turns to your way; with nothing chosen you see all of it
  PRM.rot += prmOff(prmWay(T.sel)) * u;
  PRM.near += ((sel ? 1 : 0) - PRM.near) * u;
  PRM.along += (prmAlong(T.sel) - PRM.along) * u;
  prmPlace(T);
  // what burns now, and how strong: it lights the deck
  PRM.fires = [];
  const all = Object.keys(PRM.spot);
  for (const id of all) {
    const [w, side, r] = PRM.spot[id], v = SKILLED.got[id] ? 1 : 0.25 + (PRM.at[id] || 0) * 0.4, a = prmOff(w) * PRM.view.step, c = Math.cos(a), s = Math.sin(a); // prettier-ignore
    if (v > 0.03) PRM.fires.push([s * r + c * side, c * r - s * side, v * prmGone(prmOff(w), r)]);
  }
  prmDeck(g);
  // where you stand: a ring on the deck that all the roads leave from
  for (const [r, a] of [
    [PRM.ring - 0.08, 0.5],
    [PRM.ring, 0.14],
  ]) {
    // prettier-ignore
    g.beginPath();
    for (let i = 0; i <= 48; i++) {
      const p = prmAt(Math.sin(i / 7.64) * r, 0, Math.cos(i / 7.64) * r);
      i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]);
    }
    g.lineWidth = Math.max(1, prmAt(0, 0, 1.4)[2] * 0.012);
    g.strokeStyle = rgb(PRM_ON, a);
    g.stroke();
  }
  PRM_RING.forEach((w, i) => {
    const on = prmMine(w) || !sel, n = PRM.road[w].length, start = [i, 0, PRM.ring]; // prettier-ignore
    // (each grows out of the one two before it: the row nearer to you)
    PRM.road[w].forEach((id, j) => {
      const v = SKILLED.got[id] ? (E && E.id === id ? clamp(e / 0.24, 0, 1) : 1) : 0, great = SKILL_AT[id].tier === 4; // prettier-ignore
      const back = SKILL_AT[id].arm && PRM.back[id];
      const from = back
        ? [PRM.spot[back]]
        : (SKILL_AT[id].arm ? [] : great ? [j - 1, j - 2] : [j - 2]).filter(q => q >= 0).map(q => PRM.spot[PRM.road[w][q]]);
      for (const p of from.length ? from : [start]) prmLine(g, p, PRM.spot[id], v, on ? 0.34 : 0.16);
    });
    prmName(g, w, i, on, n);
  });
  // the far ones first
  const deep = id => { const [w, side, r] = PRM.spot[id]; return prmSee(w, side, r)[3]; }; // prettier-ignore
  for (const [id] of all.map(id => [id, deep(id)]).sort((a, b) => b[1] - a[1]))
    prmNode(g, id, E, e, !sel || prmMine(SKILL_AT[id].way));
  prmDust(g, T);
}
// write on the deck, as if painted there: the middle of it at this place of a way, high metres high, wide at most
function prmPaint(g, text, way, side, r, high, ink, wide = 0.62) {
  const o = prmSee(way, side, r), x = o[0], y = o[1], a = prmSee(way, side + 0.1, r), ax = (a[0] - x) * 10, ay = (a[1] - y) * 10, b = prmSee(way, side, r - 0.1), bx = (b[0] - x) * 10, by = (b[1] - y) * 10, k = high / 40; // prettier-ignore
  g.save();
  g.transform(ax * k, ay * k, bx * k, by * k, x, y);
  g.font = `650 40px ${TREE.font}`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = ink;
  // (a long name goes on two lines, and gets smaller if it still is too wide)
  let at = -1;
  if (g.measureText(text).width > wide / k)
    for (let i = text.indexOf(" "); i > 0; i = text.indexOf(" ", i + 1))
      if (at < 0 || Math.abs(i - text.length / 2) < Math.abs(at - text.length / 2)) at = i;
  const L = at < 0 ? [text] : [text.slice(0, at), text.slice(at + 1)], z = Math.min(1, wide / k / Math.max(...L.map(t => g.measureText(t).width))); // prettier-ignore
  g.scale(z, z);
  // (a dark edge first: the road and the lamps' stems run under the words)
  g.lineJoin = "round";
  g.lineWidth = 13;
  g.strokeStyle = "rgb(12 10 9 / 0.85)";
  g.globalAlpha = Math.min(1, +(ink.match(/([\d.]+)\)$/) || [0, 1])[1]);
  L.forEach((t, i) => g.strokeText(t, 0, (i - (L.length - 1) / 2) * 42));
  g.globalAlpha = 1;
  L.forEach((t, i) => g.fillText(t, 0, (i - (L.length - 1) / 2) * 42));
  g.restore();
}
// the name of a way, painted where its road begins, and how many of it are yours. On your road each lamp has its name too
function prmName(g, w, i, on, n) {
  const T = TREE, o = prmGone(prmOff(i), 2), all = Math.min(9, n), mine = prmMine(w); // prettier-ignore
  if (o <= 0) return;
  const small = T.small && !SKILL_AT[T.sel], ink = rgb(mine ? PRM_ON : PRM_INK, o * (on ? 0.95 : 0.4)), high = lerp(small ? 0.17 : 0.13, 0.15, PRM.near); // prettier-ignore
  prmPaint(g, WAYS[w].name, i, 0, PRM.ring + (small && i % 2 ? 0.22 : 0.5), high, ink, lerp(0.5, 0.85, PRM.near));
  if (!small)
    for (let j = 0; j < all; j++) {
      const s = (j - (all - 1) / 2) * 0.1, a = prmSee(i, s - 0.036, PRM.ring + 0.3), x = a[0], y = a[1], b = prmSee(i, s + 0.036, PRM.ring + 0.3); // prettier-ignore
      g.lineWidth = Math.max(1.5, b[2] * 0.02);
      g.strokeStyle = j < n ? rgb(PRM_ON, o) : rgb(PRM_INK, o * 0.2);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(b[0], b[1]);
      g.stroke();
    }
  if (!mine || PRM.near < 0.5) return;
  for (const id of PRM.road[w]) {
    const k = SKILL_AT[id];
    const [, side, r, size] = PRM.spot[k.id];
    prmPaint(
      g,
      k.name,
      i,
      side * 1.04,
      r - size * 1.2 - 0.15,
      0.066,
      rgb(k.id === T.sel ? [255, 250, 240] : SKILLED.got[k.id] ? PRM_ON : PRM_INK, (PRM.near - 0.5) * (k.id === T.sel ? 2 : 1.2)),
      0.4,
    );
  }
}
// specks in the air, near and far: they show how deep it is
function prmDust(g, T) {
  PRM.dust ||= Array.from({ length: 46 }, (_, i) => [(i * 0.618) % 1, (i * 0.377 + 0.13) % 1, 0.3 + ((i * 0.731) % 1) * 1.1]);
  if (PRM.still) return;
  for (const [a, b, z] of PRM.dust) {
    const x = ((((a - PRM.rot * 0.125 * z + Math.sin(T.t * 0.11 + a * 40) * 0.01) % 1) + 1) % 1) * T.field[2], y = ((((b - T.t * 0.006 * z) % 1) + 1) % 1) * T.field[3]; // prettier-ignore
    g.fillStyle = rgb(PRM_ON, 0.09 + 0.16 * (0.5 + 0.5 * Math.sin(T.t * 0.7 + a * 60)));
    g.beginPath();
    g.arc(x, y, z * 1.25, 0, 7);
    g.fill();
  }
}
// ---------- a skill is a lamp of glass on a glowing pad (the first game's tubes of light): its sign is the wire that burns inside ----------
// in half widths of the glass: how high its collar and its glass are; round: how much wider the globe of a great one is
const PRM_TUBE = { collar: 0.42, high: 2.7, round: 1.3 };
// the outline of the glass, w wide, from its neck up to the middle of its round top. grow: how much nearer to you the top is
function prmGlass(g, w, ball, neck, top, flat, grow) {
  const n = w * (ball ? 0.6 : 0.94), R = w * grow * (ball ? PRM_TUBE.round : 0.94); // prettier-ignore
  g.beginPath();
  g.moveTo(-n, neck);
  if (ball) {
    const y = top + R * 0.72;
    if (y < neck) g.quadraticCurveTo(-n, lerp(neck, y, 0.6), -R * 0.7, y);
    g.arc(0, top, R, Math.PI * 0.75, Math.PI * 0.25);
    if (y < neck) g.quadraticCurveTo(n, lerp(neck, y, 0.6), n, neck);
  } else (g.lineTo(-R, top), g.arc(0, top, R, Math.PI, 0), g.lineTo(n, neck));
  g.ellipse(0, neck, n, n * flat, 0, 0, Math.PI);
  g.closePath();
}
// one skill. Yours: it burns. To take: its pad is lit and the wire glows dull. The rest: dark glass. The one you look at warms up, and cools slowly after
function prmNode(g, id, E, e, on) {
  const T = TREE, [way, side, y, size] = PRM.spot[id], me = id === T.sel, born = E && E.id === id, Q = PRM_TUBE, ball = SKILL_AT[id].tier === 4; // prettier-ignore
  const late = born && e < 0.24, st = SKILLED.got[id] && !late ? "got" : "yes", got = st === "got", o = prmGone(prmOff(way), y) * (on ? 1 : got ? 0.75 : 0.42); // prettier-ignore
  if (o <= 0) return;
  const pop = born && !late ? Math.max(0, 1 - (e - 0.24) * 2.2) : 0, S = (PRM.at[id] ??= 0), warm = (PRM.at[id] += ((me ? 1 : 0) - S) * (PRM.still ? 1 : me ? 0.14 : 0.05)); // prettier-ignore
  // where its foot and the middle of its round top are seen: so it stands up from the deck, leans away and comes nearer at the top
  const big = 1 + warm * 0.1 + pop * 0.12, up = size * big * (ball ? 2.05 : Q.high), P = prmSee(way, side, y, up), tx = P[0], ty = P[1], tk = P[2], p = prmSee(way, side, y), w = size * p[2] * big; // prettier-ignore
  const flat = clamp(PRM.view.y / p[3], 0.3, 0.96), lean = Math.atan2(tx - p[0], p[1] - ty), top = -len2(tx - p[0], ty - p[1]), grow = tk / p[2], foot = 0, neck = (top * Q.collar) / (ball ? 2.05 : Q.high), mid = ball ? top : lerp(neck, top, 0.62), half = w * (ball ? Q.round : 0.94) * grow; // prettier-ignore
  // how much it burns: it trembles a little, as a wire does
  const hum = PRM.still ? 1 : 0.95 + 0.05 * Math.sin(T.t * 5.1 + y * 31 + way * 7), burn = got ? hum * (0.86 + warm * 0.14) + pop * 0.6 : (st === "yes" ? 0.12 + 0.08 * (PRM.still ? 0 : Math.sin(T.t * 1.7 + way)) : 0) + warm * (st === "full" ? 0.12 : 0.34), lit = Math.min(1, burn); // prettier-ignore
  const ring = (rx, a, c, wide, dy = 0) => (
    (g.lineWidth = wide),
    (g.strokeStyle = rgb(c, a)),
    g.beginPath(),
    g.ellipse(0, foot + dy, rx, rx * flat, 0, 0, 7),
    g.stroke()
  );
  const glow = (x, y, r, a, sy = 1) => {
    const b = g.createRadialGradient(0, 0, 0, 0, 0, r);
    b.addColorStop(0, rgb(PRM_ON, a));
    b.addColorStop(0.4, rgb(PRM_ON, a * 0.4));
    b.addColorStop(1, rgb(PRM_ON, 0));
    g.save();
    g.translate(x, y);
    g.scale(1, sy);
    g.fillStyle = b;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
  };
  g.save();
  g.translate(prmSee(way, side, y)[0], PRM_P[1]);
  g.globalAlpha = o;
  // the pad it stands on, and its light on it
  g.fillStyle = "rgb(9 8 8 / 0.75)";
  g.beginPath();
  g.ellipse(0, foot + w * 0.09, w * 1.5, w * 1.5 * flat, 0, 0, 7);
  g.fill();
  if (lit > 0.02) (glow(0, foot, w * 3.1, 0.55 * lit, flat * 1.2), glow(0, mid, w * (3.3 + pop * 2), 0.4 * lit));
  ring(
    w * 1.5,
    got ? 0.95 : st === "yes" ? 0.8 : 0.16 + warm * 0.3,
    got || st === "yes" ? PRM_ON : PRM_INK,
    Math.max(1, w * 0.055),
    w * 0.09,
  );
  ring(w * 1.22, got ? 0.4 : st === "yes" ? 0.28 : 0.07, got || st === "yes" ? PRM_ON : PRM_INK, 1);
  if (warm > 0.02) ring(w * (1.85 + (1 - warm) * 0.35), warm * 0.9, [255, 250, 240], 1.5, w * 0.09);
  if (pop) ring(w * (1.5 + (1 - pop) * 2.6), pop, PRM_ON, 2, w * 0.09);
  g.rotate(lean);
  // the metal collar: a short round body, lit from above by its own lamp
  const n = w * (ball ? 0.72 : 1.04), m = g.createLinearGradient(-n, 0, n, 0); // prettier-ignore
  for (const [at, v] of [[0, 0.16], [0.2, 0.62], [0.36, 0.34], [0.72, 0.16], [0.9, 0.3], [1, 0.1]]) m.addColorStop(at, `rgb(${Math.round(v * (190 + 65 * lit))} ${Math.round(v * (164 + 14 * lit))} ${Math.round(v * (136 - 40 * lit))})`); // prettier-ignore
  g.fillStyle = m;
  g.beginPath();
  g.ellipse(0, neck, n, n * flat, 0, Math.PI, 0, true);
  g.lineTo(n, neck);
  g.lineTo(n, foot);
  g.ellipse(0, foot, n, n * flat, 0, 0, Math.PI);
  g.lineTo(-n, neck);
  g.fill();
  g.lineWidth = Math.max(0.6, w * 0.03);
  g.strokeStyle = "rgb(0 0 0 / 0.5)";
  for (const v of [0.34, 0.62]) (g.beginPath(), g.ellipse(0, neck * (1 - v), n, n * flat, 0, 0, Math.PI), g.stroke());
  g.fillStyle = lit > 0.4 ? rgb([255, 190, 110], 0.5 + 0.4 * lit) : "#1d1a18";
  g.beginPath();
  g.ellipse(0, neck, n * 0.94, n * 0.94 * flat, 0, 0, 7);
  g.fill();
  // inside the glass: the light in it, the two holders, and the wire
  prmGlass(g, w, ball, neck, top, flat, grow);
  g.fillStyle = "rgb(16 14 13 / 0.5)";
  g.fill();
  if (lit > 0.02) {
    const b = g.createRadialGradient(0, mid, 0, 0, mid, w * (ball ? 1.4 : 1.65));
    b.addColorStop(0, rgb([255, 196, 116], 0.62 * lit));
    b.addColorStop(0.55, rgb([255, 142, 52], 0.42 * lit));
    b.addColorStop(1, rgb([214, 88, 22], 0.26 * lit));
    g.fillStyle = b;
    g.fill();
  }
  const s = (w * (ball ? 1.6 : 1.8)) / 24, hot = `rgb(255 ${Math.round(214 + 32 * lit)} ${Math.round(160 + 62 * lit)})`; // prettier-ignore
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = Math.max(0.7, w * 0.045);
  g.strokeStyle = lit > 0.5 ? rgb([255, 206, 140], 0.75) : rgb([170, 156, 140], 0.4);
  for (const q of [-1, 1])
    (g.beginPath(),
      g.moveTo(q * w * 0.2, neck),
      g.lineTo(q * w * 0.2, neck - w * 0.3),
      g.lineTo(q * w * 0.42, mid + s * 12),
      g.stroke());
  if (w > 5) {
    const path = iconPath(id);
    g.save();
    g.translate(0, mid);
    g.scale(s, s);
    g.translate(-12, -12);
    const thin = Math.max(1.7, 1.15 / s);
    if (lit > 0.1) {
      g.strokeStyle = rgb([255, 122, 28], 0.34 * lit);
      g.lineWidth = thin * 3.6;
      g.stroke(path);
      g.strokeStyle = rgb([255, 164, 66], 0.6 * lit);
      g.lineWidth = thin * 2;
      g.stroke(path);
    }
    g.lineWidth = thin;
    g.strokeStyle = got
      ? hot
      : st === "yes" || warm > 0.05
        ? rgb([255, Math.round(222 - 30 * lit), Math.round(190 - 70 * lit)], Math.max(st === "yes" ? 0.92 : 0.4, warm * 0.75))
        : rgb(PRM_INK, st === "shut" ? 0.2 : 0.4);
    g.stroke(path);
    g.restore();
  }
  // the glass over it: bright where it turns away from you, a long shine at the left, a small one at the right
  prmGlass(g, w, ball, neck, top, flat, grow);
  const a = got ? 0.5 : st === "shut" ? 0.13 : 0.32, k = g.createLinearGradient(-half, 0, half, 0), tint = got ? [255, 214, 160] : PRM_INK; // prettier-ignore
  for (const [at, v] of [
    [0, 1],
    [0.13, 0.12],
    [0.3, 0],
    [0.74, 0],
    [0.9, 0.14],
    [1, 0.8],
  ])
    k.addColorStop(at, rgb(tint, a * v));
  g.fillStyle = k;
  g.fill();
  g.lineWidth = Math.max(0.8, w * 0.035);
  g.strokeStyle = rgb(tint, a * 1.15 + warm * 0.25);
  g.stroke();
  g.lineWidth = w * 0.12;
  g.strokeStyle = `rgb(255 255 255 / ${st === "shut" ? 0.1 : 0.34})`;
  g.beginPath();
  if (ball) g.ellipse(0, mid, half * 0.76, half * 0.76, 0, Math.PI * 1.02, Math.PI * 1.36);
  else
    (g.moveTo(-half * 0.68, neck - w * 0.45), g.lineTo(-half * 0.68, top), g.arc(0, top, half * 0.68, Math.PI, Math.PI * 1.32));
  g.stroke();
  g.lineWidth = w * 0.06;
  g.strokeStyle = `rgb(255 255 255 / ${st === "shut" ? 0.05 : 0.18})`;
  g.beginPath();
  ball
    ? g.ellipse(0, mid, half * 0.8, half * 0.8, 0, 0.1, 0.8)
    : (g.moveTo(half * 0.74, neck - w * 0.3), g.lineTo(half * 0.74, lerp(neck, top, 0.6)));
  g.stroke();
  g.restore();
}
UI_LOOKS[13] = {
  cam: { wide: [0.76, 0.2, -0.015], tall: [0.9, 0, -0.16] },
  // behind the first screen: the row you live on, with your own door in it, and you drift along it slowly
  first(cam) {
    if (PLACE.id !== "berth-row" || UI.playing) return;
    const t = PRM.still ? 0 : Math.sin(performance.now() / 14000), tall = innerWidth < innerHeight; // prettier-ignore
    Object.assign(cam, {
      yaw: (tall ? 0.12 : -0.04) + t * 0.03 + PRM.x * 0.02,
      pitch: (tall ? -0.12 : 0) - PRM.y * 0.015,
      fov: tall ? 1 : 0.86,
      roll: 0,
      fade: 1,
    });
    ((cam.eye[0] = 9.4 + t * 0.5), (cam.eye[1] = 1.35), (cam.eye[2] = 1.05));
  },
  on() {
    PRM.still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    PRM.menu = "";
    if (!PRM.going) ((PRM.going = true), requestAnimationFrame(prmLoop));
    if (HUD.menu) (prmMenu(), prmMark());
    prmTalk();
    if (document.fonts) document.fonts.ready.then(() => UI.look === 13 && HUD.menu && (prmMenu(), prmMark())); // (the letters have come: other widths)
  },
  off() {
    for (const k in PRM.bars) (PRM.bars[k].e.remove(), (PRM.bars[k].sig = ""));
    if (PRM.keys) (PRM.keys.remove(), (PRM.keys = null));
  },
  choices: prmTalk,
  tick: prmTalk,
  menu: prmMenu,
  mark: prmMark,
  menuOff: () => (PRM.menu = ""),
  trade: prmTrade,
  turn: prmTurn,
};

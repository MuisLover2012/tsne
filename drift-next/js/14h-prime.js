// ===== prime: the polished look (Screen: Drift). One system for every screen: css/prime.css says how it looks, this file moves it =====
// A light that glides to what you choose, things and sums that change softly, things lit like a photograph (their own small WebGL),
// and the skills on a ring round you. The rule: one accent, one family of letters, the world stays in the picture
const PRM = { menu: "", bars: {}, rot: 3.5, fan: 0, near: 0, eye: 0, x: 0, y: 0, mx: 0, my: 0, turn: 0, spin: 0, dust: null, still: false, at: {} };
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
  const k = PLAYWITH.now === "pad" ? ["B", "A", "LB RB"] : ["Esc", "Enter", "Tab"];
  hudText(PRM.keys, PLAYWITH.now === "touch" || id === "start" ? "" : `<span><b>${k[1]}</b>Choose</span>${on ? `<span><b>${k[2]}</b>Next page</span>` : ""}<span><b>${k[0]}</b>Back</span>`);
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
  for (const [k, s] of [[g.VERTEX_SHADER, PRM_VS], [g.FRAGMENT_SHADER, PRM_FS]]) { // prettier-ignore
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
  return (PRM.gl = { g, c, turn: g.getUniformLocation(p, "turn"), size: g.getUniformLocation(p, "size"), r: g.getUniformLocation(p, "r") });
}
// the faces of a model (uiModel) as triangles, once for each model
function prmMesh(G, m) {
  if (m.mesh && m.mesh.G === G) return m.mesh;
  const { g } = G, d = [], len = v => Math.hypot(...v) || 1e-6; // prettier-ignore
  for (const f of m.faces) {
    const lu = len(f.u), lw = len(f.w); // prettier-ignore
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) // prettier-ignore
      d.push(...f.o.map((v, i) => v + f.u[i] * a + f.w[i] * b), ...f.n, ...f.u.map(v => v / lu), ...f.c.slice(0, 3), f.glow, a * lu, b * lw, lu, lw);
  }
  const v = g.createVertexArray();
  g.bindVertexArray(v);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array(d), g.STATIC_DRAW);
  [3, 3, 3, 4, 4].reduce((at, n, i) => (g.enableVertexAttribArray(i), g.vertexAttribPointer(i, n, g.FLOAT, false, 68, at * 4), at + n), 0);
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
// ---------- the skills: the eight ways stand on a ring, and it turns to the one you look at ----------
// Who shares a bridge are neighbours. In metres: the ring's middle lies behind it, so the ways at the side go away from you
const PRM_RING = ["slow", "trickster", "runner", "steamer", "talker", "rammer", "breacher", "pilot"];
const PRM_R = { far: 3.3, high: [0, 0.76, 1.52, 2.36], pair: 0.27, r: 0.165, great: 0.25, thick: 0.05 };
const PRM_INK = [243, 238, 230], PRM_ON = [255, 176, 92]; // prettier-ignore
const prmWay = id => { const K = SKILL_AT[id]; return K ? (K.bridge ? K.of.reduce((s, w) => s + PRM_RING.indexOf(w), 0) / 2 : PRM_RING.indexOf(K.way)) : 3.5; }; // prettier-ignore
// where each skill is on the ring: [which way (0 to 7), how far beside it, how high, how big]
function prmLay(T) {
  PRM.spot = {};
  for (const w of PRM_RING)
    for (const k of WAYS[w].skills) {
      const L = WAYS[w].skills.filter(q => q.tier === k.tier), i = TREE_WAYS[w].tiers.indexOf(k.tier); // prettier-ignore
      PRM.spot[k.id] = [PRM_RING.indexOf(w), L.length > 1 ? (L[0] === k ? -1 : 1) * PRM_R.pair : 0, PRM_R.high[i], k.tier === 4 ? PRM_R.great : PRM_R.r];
    }
  for (const b of BRIDGES) PRM.spot[b.id] = [prmWay(b.id), 0, 1.9, 0.14];
}
function prmSize(T) {
  const [, , w, h] = T.field;
  PRM.f = Math.min((h * (T.small ? 0.62 : 0.66)) / 2.85, w / (T.small ? 2.1 : 3.4));
  PRM.small = Math.min(0.92, w / 2 / (3.7 * PRM.f)); // (how far off you stand when you see all eight)
  PRM.mid = h * (T.small ? 0.8 : 0.79);
  PRM.rot = prmWay(T.sel);
  PRM.near = PRM.fan = T.sel === "you" ? 0 : 1;
  prmPlace(T);
}
// a place on the ring on the screen: PRM_P = [x, y, scale, how much it faces you, how far to the side]
const PRM_P = [0, 0, 0, 0, 0];
function prmSee(way, side, y, lift = 0) {
  let d = way - PRM.rot;
  d -= Math.round(d / 8) * 8;
  const a = d * lerp(0.165, 0.56, PRM.fan), R = lerp(6.2, PRM_R.far, PRM.fan) + lift, c = Math.cos(a), s = Math.sin(a), x = s * R + c * side - PRM.x * 0.09, z = R - lift - c * R + s * side; // prettier-ignore
  const k = (PRM.f * lerp(PRM.small, 1, PRM.near) * 5) / (5 + z);
  PRM_P[0] = TREE.mx + x * k;
  PRM_P[1] = PRM.mid - (y - 0.25 + PRM.y * 0.04) * k - lerp(PRM.f * (1 - PRM.small) * 1.1, 0, PRM.near);
  PRM_P[2] = k;
  PRM_P[3] = c;
  PRM_P[4] = d;
  return PRM_P;
}
// tell the screen's own rules (what a click, an arrow finds) where each one is seen now
function prmPlace(T) {
  const U = T.unit * T.zoom;
  for (const id in PRM.spot) {
    const [w, side, y, r] = PRM.spot[id], p = prmSee(w, side, y), n = T.at[id]; // prettier-ignore
    n.x = (p[0] - T.mx) / U;
    n.y = (p[1] - T.my) / U;
    n.r = (r * p[2]) / U;
    n.hid = p[3] < 0.25;
  }
  T.at.you.y = 9; // (nobody stands there to be pressed)
}
// from far off a finger chooses a way; the mouse chooses by passing over only in the way that stands before you
function prmWayAt(x, y) {
  if (x > TREE.field[2] || y > TREE.field[3] || y < 60) return null;
  const off = w => { const p = prmSee(PRM_RING.indexOf(w), 0, 1); return p[3] < 0.25 ? 1e9 : Math.abs(p[0] - x); }; // prettier-ignore
  return PRM_RING.reduce((a, b) => (off(a) < off(b) ? a : b));
}
const prmHover = id => TREE.sel !== "you" && Math.abs(prmWay(id) - prmWay(TREE.sel)) < 0.6;
const prmGone = d => clamp((3.9 - Math.abs(d)) * 3, 0, 1);
// a line from one skill up to the next, as a soft curve. u: how much of it is lit
function prmLine(g, a, b, u, dim) {
  const p = prmSee(...a), x0 = p[0], y0 = p[1], see = prmGone(p[4]) * clamp(p[3] * 1.5 - 0.35, 0, 1), k = p[2], q = prmSee(...b), x1 = q[0], y1 = q[1], m = (y0 + y1) / 2; // prettier-ignore
  if (see <= 0) return;
  const path = to => {
    g.beginPath();
    g.moveTo(x0, y0);
    if (to >= 1) return g.bezierCurveTo(x0, m, x1, m, x1, y1);
    for (let i = 1; i <= 12; i++) {
      const t = (i / 12) * to, v = 1 - t; // prettier-ignore
      g.lineTo((v * v * v + 3 * v * v * t) * x0 + (3 * v * t * t + t * t * t) * x1, v * v * v * y0 + 3 * v * t * m + t * t * t * y1);
    }
  };
  g.lineWidth = Math.max(1, k * 0.007);
  g.strokeStyle = rgb(PRM_INK, dim * see);
  path(1);
  g.stroke();
  if (!u) return;
  path(u);
  g.lineWidth = k * 0.05;
  g.strokeStyle = rgb(PRM_ON, 0.13 * see);
  g.stroke();
  g.lineWidth = Math.max(1.5, k * 0.014);
  g.strokeStyle = rgb(PRM_ON, 0.95 * see);
  g.stroke();
}
function prmTree(g, U, E, e, now) {
  const T = TREE, sel = SKILL_AT[T.sel], dt = Math.min(0.05, (now - (PRM.seen || now)) / 1000), u = PRM.still ? 1 : 1 - Math.exp(-dt * 6.5); // prettier-ignore
  PRM.seen = now;
  T.cx = T.cy = 0;
  // the ring turns to your way by the short side; from nothing chosen you see all eight
  let d = prmWay(T.sel) - PRM.rot;
  d -= Math.round(d / 8) * 8;
  PRM.rot += d * u;
  PRM.fan += ((sel ? 1 : 0) - PRM.fan) * u;
  PRM.near += ((sel ? 1 : 0) - PRM.near) * u;
  prmPlace(T);
  // the floor it stands on: rings that go away under it
  for (let i = 0; i < 3; i++) {
    g.beginPath();
    for (let a = -10; a <= 10; a++) {
      const p = prmSee(PRM.rot + a * 0.39, 0, -0.42, 0.28 - i * 0.5);
      a === -10 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]);
    }
    g.lineWidth = i ? 1 : 1.5;
    g.strokeStyle = rgb(i ? PRM_INK : PRM_ON, i ? 0.07 : 0.3);
    g.stroke();
  }
  prmDust(g, T);
  const mine = w => sel && (sel.bridge ? sel.of.includes(w) : sel.way === w), order = PRM_RING.map((w, i) => [w, prmSee(i, 0, 0)[3], i]).sort((a, b) => a[1] - b[1]); // prettier-ignore
  for (const [w, face, i] of order) {
    if (face < 0.12) continue;
    const W = TREE_WAYS[w], on = mine(w) || !sel, n = wayCount(w); // prettier-ignore
    let from = [i, 0, -0.42], lit = n > 0; // prettier-ignore
    W.tiers.forEach((t, j) => {
      const L = WAYS[w].skills.filter(k => k.tier === t), got = L.find(k => SKILLED.got[k.id]), v = got && E && E.id === got.id ? clamp(e / 0.24, 0, 1) : 1; // prettier-ignore
      for (const k of L) prmLine(g, from, PRM.spot[k.id], lit && got === k ? v : 0, on ? 0.26 : 0.1);
      const next = got || L.find(k => k.id === T.sel);
      lit = lit && !!got;
      if (next || L.length === 1) from = PRM.spot[(next || L[0]).id];
      else from = [i, 0, PRM_R.high[j]];
    });
    for (const k of WAYS[w].skills) prmNode(g, k.id, E, e, on);
    prmName(g, w, i, on, n);
  }
  for (const b of BRIDGES) if (SKILLED.got[b.id] || (sel && (T.sel === b.id || b.of.some(mine)))) prmNode(g, b.id, E, e, true);
}
// the name of a way under it, and how many of it are yours
function prmName(g, w, i, on, n) {
  const T = TREE, p = prmSee(i, 0, -0.42), o = prmGone(p[4]) * clamp(p[3] * 1.6 - 0.45, 0, 1), all = TREE_WAYS[w].tiers.length, px = clamp(p[2] * 0.078, T.small ? 10 : 11, 19); // prettier-ignore
  if (o <= 0) return;
  if (T.small && TREE.sel === "you" && Math.abs(p[4]) > 3) return;
  g.textAlign = "center";
  g.textBaseline = "top";
  g.font = `650 ${px}px ${T.font}`;
  if ("fontStretch" in g) g.fontStretch = SKILL_AT[T.sel] ? "expanded" : "normal";
  g.fillStyle = rgb(on && SKILL_AT[T.sel] ? PRM_ON : PRM_INK, o * (on ? 1 : 0.5));
  const low = T.small && !SKILL_AT[T.sel] && i % 2 ? px * 1.5 : 0; // (on a phone every second one stands lower)
  g.fillText(WAYS[w].name, p[0], p[1] + px * 0.9 + low);
  if ("fontStretch" in g) g.fontStretch = "normal";
  const s = px * 0.9;
  if (!low && !(T.small && !SKILL_AT[T.sel]))
    for (let j = 0; j < all; j++) {
      g.fillStyle = j < n ? rgb(PRM_ON, o) : rgb(PRM_INK, o * 0.2);
      g.fillRect(p[0] + (j - all / 2) * s * 1.25 + s * 0.125, p[1] + px * 2.4, s, 2);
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
// one skill: a thick coin that turns with the ring. Yours: full of light. To take: a bright edge. The rest: glass
function prmNode(g, id, E, e, on) {
  const T = TREE, [w, side, y, size] = PRM.spot[id], p = prmSee(w, side, y), me = id === T.sel, born = E && E.id === id; // prettier-ignore
  const late = born && e < 0.24, st = SKILLED.got[id] && !late ? "got" : SKILLED.lent || late ? "yes" : skillState(id), got = st === "got", o = prmGone(p[4]) * clamp(p[3] * 1.7 - 0.4, 0, 1) * (on || got ? 1 : 0.55); // prettier-ignore
  if (o <= 0) return;
  const pop = born && !late ? Math.max(0, 1 - (e - 0.24) * 5) : 0, S = (PRM.at[id] ??= 0), grow = (PRM.at[id] += ((me ? 1 : 0) - S) * (PRM.still ? 1 : 0.2)); // prettier-ignore
  const r = size * p[2] * (1 + grow * 0.14 + pop * 0.2), a = Math.asin(clamp(Math.sin((p[4]) * lerp(0.165, 0.56, PRM.fan)), -1, 1)), wide = Math.max(0.3, Math.cos(a)), off = Math.sin(a) * PRM_R.thick * p[2]; // prettier-ignore
  g.save();
  g.translate(p[0], p[1]);
  g.globalAlpha = o;
  if (got) {
    const q = r * (2.3 + pop * 2), b = g.createRadialGradient(0, 0, r * 0.6, 0, 0, q); // prettier-ignore
    b.addColorStop(0, rgb(PRM_ON, 0.42));
    b.addColorStop(1, rgb(PRM_ON, 0));
    g.fillStyle = b;
    g.fillRect(-q, -q, q * 2, q * 2);
  }
  // its thickness, then its face
  g.fillStyle = got ? "#7a4514" : "#0b0a0a";
  for (let i = 3; i > 0; i--) (g.beginPath(), g.ellipse((-off * i) / 3, (r * 0.05 * i) / 3, r * wide, r, 0, 0, 7), g.fill());
  const f = g.createLinearGradient(-r * 0.5, -r, r * 0.5, r);
  if (got) (f.addColorStop(0, "#ffd9a0"), f.addColorStop(0.5, "#ffb35e"), f.addColorStop(1, "#e88a35"));
  else (f.addColorStop(0, st === "shut" ? "#1b1918" : "#38322d"), f.addColorStop(1, "#141211"));
  g.fillStyle = f;
  g.beginPath();
  g.ellipse(0, 0, r * wide, r, 0, 0, 7);
  g.fill();
  g.lineWidth = Math.max(1, r * (st === "yes" ? 0.06 : 0.035));
  g.strokeStyle = got ? "#ffe9c6" : st === "yes" ? rgb(PRM_ON, 0.95) : rgb(PRM_INK, st === "shut" ? 0.14 : 0.32);
  g.stroke();
  if (grow > 0.02) {
    g.lineWidth = 2;
    g.strokeStyle = `rgb(255 250 240 / ${grow})`;
    g.beginPath();
    g.ellipse(0, 0, (r + 7 + (1 - grow) * 10) * wide, r + 7 + (1 - grow) * 10, 0, 0, 7);
    g.stroke();
  }
  if (pop) {
    g.lineWidth = 2;
    g.strokeStyle = rgb(PRM_ON, pop);
    g.beginPath();
    g.arc(0, 0, r + (1 - pop) * r * 2.4, 0, 7);
    g.stroke();
  }
  if (r > 7) {
    const s = (r * 1.16) / 24;
    g.scale(s * wide, s);
    g.translate(-12, -12);
    g.lineWidth = Math.max(1.7, 1.1 / s);
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = got ? "#3b1f07" : rgb(PRM_INK, st === "yes" ? 1 : st === "shut" ? 0.22 : 0.55);
    g.stroke(iconPath(id));
  }
  g.restore();
}
UI_LOOKS[13] = {
  cam: { wide: [0.76, 0.2, -0.015], tall: [0.9, 0, -0.16] },
  // behind the first screen: the row you live on, with your own door in it, and you drift along it slowly
  first(cam) {
    if (PLACE.id !== "berth-row" || UI.playing) return;
    const t = PRM.still ? 0 : Math.sin(performance.now() / 14000), tall = innerWidth < innerHeight; // prettier-ignore
    Object.assign(cam, { yaw: (tall ? 0.12 : -0.04) + t * 0.03 + PRM.x * 0.02, pitch: (tall ? -0.12 : 0) - PRM.y * 0.015, fov: tall ? 1 : 0.86, roll: 0, fade: 1 });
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
  treeLay: prmLay,
  treeSize: prmSize,
  treeDraw: prmTree,
  treeWayAt: prmWayAt,
  treeHover: prmHover,
};

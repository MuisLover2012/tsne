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
const PRM_R = { far: 3.3, high: [0, 0.77, 1.54, 2.36], pair: 0.27, r: 0.17, great: 0.23 };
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
  const p = prmSee(a[0], a[1], a[2] + (a[3] ? a[3] * 1.06 : 0)), x0 = p[0], y0 = p[1], see = prmGone(p[4]) * clamp(p[3] * 1.5 - 0.35, 0, 1), k = p[2], q = prmSee(b[0], b[1], b[2] - (b[3] || 0) * 1.36), x1 = q[0], y1 = q[1], m = (y0 + y1) / 2; // prettier-ignore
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
  if (PRM.still) return;
  // a pulse runs up it
  const t = (TREE.t * 0.55 + a[2] * 0.7 + a[0] * 0.23) % 1.6, v = 1 - t; // prettier-ignore
  if (t >= u) return;
  g.fillStyle = `rgb(255 244 224 / ${see * Math.min(1, t * 8, (u - t) * 8)})`;
  g.beginPath();
  g.ellipse((v * v * v + 3 * v * v * t) * x0 + (3 * v * t * t + t * t * t) * x1, v * v * v * y0 + 3 * v * t * m + t * t * t * y1, k * 0.013, k * 0.03, 0, 0, 7);
  g.fill();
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
    for (let a = -30; a <= 30; a++) {
      const p = prmSee(PRM.rot + a * 0.13, 0, -0.42, 0.28 - i * 0.5);
      a === -30 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]);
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
      else {
        // (nothing chosen yet at a fork: both sides come together again above it)
        from = [i, 0, PRM_R.high[j] + 0.4];
        for (const k of L) prmLine(g, PRM.spot[k.id], from, 0, on ? 0.2 : 0.08);
      }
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
// ---------- a skill is a lamp of glass on a glowing pad (the first game's tubes of light): its sign is the wire that burns inside ----------
// in half widths of the glass: where its foot is under the middle, how high the collar and the glass are, how flat a circle lies
const PRM_TUBE = { foot: 1.62, collar: 0.5, high: 2.5, flat: 0.27 };
// the outline of the glass, w wide: a straight tube with a round top, or (ball) a globe on a neck
function prmGlass(g, w, ball) {
  const T = PRM_TUBE, y0 = (T.foot - T.collar) * w, y1 = y0 - T.high * w, e = T.flat * w * (ball ? 0.55 : 0.94); // prettier-ignore
  g.beginPath();
  if (ball) {
    const n = w * 0.55, R = w * 1.18, c = y1 + R * 0.93; // prettier-ignore
    g.moveTo(-n, y0);
    g.bezierCurveTo(-n, y0 - w * 0.35, -R, c + R * 0.95, -R, c);
    g.bezierCurveTo(-R, c - R * 1.3, R, c - R * 1.3, R, c);
    g.bezierCurveTo(R, c + R * 0.95, n, y0 - w * 0.35, n, y0);
    g.ellipse(0, y0, n, e, 0, 0, Math.PI);
  } else {
    const n = w * 0.94;
    g.moveTo(-n, y0);
    g.lineTo(-n, y1 + w * 0.72);
    g.bezierCurveTo(-n, y1 - w * 0.12, -w * 0.3, y1 - w * 0.02, -w * 0.14, y1 - w * 0.08);
    g.quadraticCurveTo(0, y1 - w * 0.3, w * 0.14, y1 - w * 0.08); // (the tip where it was drawn shut)
    g.bezierCurveTo(w * 0.3, y1 - w * 0.02, n, y1 - w * 0.12, n, y1 + w * 0.72);
    g.lineTo(n, y0);
    g.ellipse(0, y0, n, e, 0, 0, Math.PI);
  }
  g.closePath();
}
// one skill. Yours: it burns. To take: its pad is lit and the wire glows dull. The rest: dark glass. The one you look at warms up, and cools slowly after
function prmNode(g, id, E, e, on) {
  const T = TREE, [way, side, y, size] = PRM.spot[id], p = prmSee(way, side, y), me = id === T.sel, born = E && E.id === id; // prettier-ignore
  const late = born && e < 0.24, st = SKILLED.got[id] && !late ? "got" : SKILLED.lent || late ? "yes" : skillState(id), got = st === "got", o = prmGone(p[4]) * clamp(p[3] * 1.7 - 0.4, 0, 1) * (on || got ? 1 : 0.55); // prettier-ignore
  if (o <= 0) return;
  const pop = born && !late ? Math.max(0, 1 - (e - 0.24) * 2.2) : 0, S = (PRM.at[id] ??= 0), warm = (PRM.at[id] += ((me ? 1 : 0) - S) * (PRM.still ? 1 : me ? 0.14 : 0.05)); // prettier-ignore
  const w = size * 0.8 * p[2] * (1 + warm * 0.1 + pop * 0.12), Q = PRM_TUBE, ball = SKILL_AT[id].tier === 4, foot = Q.foot * w, neck = foot - Q.collar * w, top = neck - Q.high * w, mid = ball ? top + w * 1.12 : (neck + top) / 2 + w * 0.1, half = w * (ball ? 1.18 : 0.94), flat = Q.flat; // prettier-ignore
  // how much it burns: it trembles a little, as a wire does
  const hum = PRM.still ? 1 : 0.95 + 0.05 * Math.sin(T.t * 5.1 + y * 31 + way * 7), burn = got ? hum * (0.86 + warm * 0.14) + pop * 0.6 : (st === "yes" ? 0.16 + 0.08 * (PRM.still ? 0 : Math.sin(T.t * 1.7 + way)) : 0) + warm * (st === "shut" ? 0.12 : 0.34), lit = Math.min(1, burn); // prettier-ignore
  const ring = (rx, a, c, wide, dy = 0) => ((g.lineWidth = wide), (g.strokeStyle = rgb(c, a)), g.beginPath(), g.ellipse(0, foot + dy, rx, rx * flat, 0, 0, 7), g.stroke());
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
  g.translate(p[0], p[1]);
  g.globalAlpha = o;
  // the pad it stands on, and its light on it
  g.fillStyle = "rgb(9 8 8 / 0.75)";
  g.beginPath();
  g.ellipse(0, foot + w * 0.09, w * 1.5, w * 1.5 * flat, 0, 0, 7);
  g.fill();
  if (lit > 0.02) (glow(0, foot, w * 3.1, 0.55 * lit, flat * 1.2), glow(0, mid, w * (3.3 + pop * 2), 0.4 * lit));
  ring(w * 1.5, got ? 0.95 : st === "yes" ? 0.8 : 0.16 + warm * 0.3, got || st === "yes" ? PRM_ON : PRM_INK, Math.max(1, w * 0.055), w * 0.09);
  ring(w * 1.22, got ? 0.4 : st === "yes" ? 0.28 : 0.07, got || st === "yes" ? PRM_ON : PRM_INK, 1);
  if (warm > 0.02) ring(w * (1.85 + (1 - warm) * 0.35), warm * 0.9, [255, 250, 240], 1.5, w * 0.09);
  if (pop) ring(w * (1.5 + (1 - pop) * 2.6), pop, PRM_ON, 2, w * 0.09);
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
  for (const v of [0.34, 0.62]) (g.beginPath(), g.ellipse(0, neck + v * Q.collar * w, n, n * flat, 0, 0, Math.PI), g.stroke());
  g.fillStyle = lit > 0.4 ? rgb([255, 190, 110], 0.5 + 0.4 * lit) : "#1d1a18";
  g.beginPath();
  g.ellipse(0, neck, n * 0.94, n * 0.94 * flat, 0, 0, 7);
  g.fill();
  // inside the glass: the light in it, the two holders, and the wire
  prmGlass(g, w, ball);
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
  const s = (w * (ball ? 1.42 : 1.24)) / 24, hot = `rgb(255 ${Math.round(214 + 32 * lit)} ${Math.round(160 + 62 * lit)})`; // prettier-ignore
  g.lineCap = g.lineJoin = "round";
  g.lineWidth = Math.max(0.7, w * 0.045);
  g.strokeStyle = lit > 0.5 ? rgb([255, 206, 140], 0.75) : rgb([170, 156, 140], 0.4);
  for (const q of [-1, 1]) (g.beginPath(), g.moveTo(q * w * 0.2, neck), g.lineTo(q * w * 0.2, neck - w * 0.3), g.lineTo(q * w * 0.42, mid + s * 12), g.stroke());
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
    g.strokeStyle = got ? hot : st === "yes" || warm > 0.05 ? rgb([255, Math.round(222 - 30 * lit), Math.round(190 - 70 * lit)], Math.max(st === "yes" ? 0.92 : 0.4, warm * 0.75)) : rgb(PRM_INK, st === "shut" ? 0.2 : 0.4);
    g.stroke(path);
    g.restore();
  }
  // the glass over it: bright where it turns away from you, a long shine at the left, a small one at the right
  prmGlass(g, w, ball);
  const a = got ? 0.5 : st === "shut" ? 0.13 : 0.32, k = g.createLinearGradient(-half, 0, half, 0), tint = got ? [255, 214, 160] : PRM_INK; // prettier-ignore
  for (const [at, v] of [[0, 1], [0.13, 0.12], [0.3, 0], [0.74, 0], [0.9, 0.14], [1, 0.8]]) k.addColorStop(at, rgb(tint, a * v));
  g.fillStyle = k;
  g.fill();
  g.lineWidth = Math.max(0.8, w * 0.035);
  g.strokeStyle = rgb(tint, a * 1.15 + warm * 0.25);
  g.stroke();
  g.lineWidth = w * 0.12;
  g.strokeStyle = `rgb(255 255 255 / ${st === "shut" ? 0.1 : 0.34})`;
  g.beginPath();
  if (ball) g.ellipse(0, mid, half * 0.76, half * 0.76, 0, Math.PI * 1.02, Math.PI * 1.36);
  else (g.moveTo(-half * 0.68, neck - w * 0.45), g.lineTo(-half * 0.68, top + w * 0.78), g.quadraticCurveTo(-half * 0.66, top + w * 0.42, -half * 0.4, top + w * 0.26));
  g.stroke();
  g.lineWidth = w * 0.06;
  g.strokeStyle = `rgb(255 255 255 / ${st === "shut" ? 0.05 : 0.18})`;
  g.beginPath();
  ball ? g.ellipse(0, mid, half * 0.8, half * 0.8, 0, 0.1, 0.8) : (g.moveTo(half * 0.74, neck - w * 0.3), g.lineTo(half * 0.74, neck - w * 1.2));
  g.stroke();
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

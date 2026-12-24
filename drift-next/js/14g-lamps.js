// ===== three quiet looks made of lamps: 10 small glass bulbs, 11 words that light up, 12 one hanging lamp. Looks: css/lamps.css =====
// What they share: words bare on the picture, dim until chosen, on slanted layers that move with you; real 3D lamps;
// and the skills as a dark room full of hanging lamps, which you light from the floor up and turn through.
const LMP = { ready: false, cord: null, dark: null, title: null, glow: null, at: -1, balls: {}, eye: [0, 0, 0], x: 0, y: 0 };
const LMP_INK = [236, 226, 208]; // prettier-ignore
// a glass lamp in a wire cage, as boxes. on: does it burn
function lmpModel(on) {
  const m = new Boxes(), iron = [0.16, 0.13, 0.11], glass = on ? [1.75, 1.05, 0.52] : [0.17, 0.15, 0.14]; // prettier-ignore
  m.box(-0.13, 0.8, -0.13, 0.13, 0.9, 0.13, iron);
  m.box(-0.09, 0.9, -0.09, 0.09, 1, 0.09, [0.26, 0.2, 0.15]);
  m.box(-0.17, 0.68, -0.17, 0.17, 0.8, 0.17, glass);
  m.box(-0.25, 0.28, -0.25, 0.25, 0.68, 0.25, glass);
  m.box(-0.17, 0.14, -0.17, 0.17, 0.28, 0.17, glass);
  if (on) m.box(-0.09, 0.32, 0.25, 0.09, 0.6, 0.262, [1, 0.86, 0.66], { glow: 1 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) m.box(x * 0.27 - 0.02, 0.14, z * 0.27 - 0.02, x * 0.27 + 0.02, 0.8, z * 0.27 + 0.02, iron); // prettier-ignore
  for (const [y, w] of [[0.46, 0.3], [0.1, 0.2]]) for (const q of [-1, 1]) (m.box(-w, y, q * w - 0.02, w, y + 0.035, q * w + 0.02, iron), m.box(q * w - 0.02, y, -w, q * w + 0.02, y + 0.035, w, iron)); // prettier-ignore
  return Object.assign(uiModel(m), { r: 0.42 });
}
// the lamps of the style sheet, dark and lit, and the round ones of the skills, once
function lmpParts() {
  if (LMP.ready) return;
  LMP.ready = true;
  for (const [n, on, w, h] of [["off", 0, 24, 34], ["lit", 1, 24, 34], ["hang", 1, 42, 60]]) { // prettier-ignore
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    uiTurn(c, lmpModel(on), 0.55, 0.22);
    document.documentElement.style.setProperty("--lmp-" + n, `url(${c.toDataURL()})`);
  }
  const round = (n, f) => {
    const c = (LMP.balls[n] = document.createElement("canvas"));
    c.width = c.height = 64;
    f(c.getContext("2d"));
  };
  const fill = (g, x, y, r, stops, whole) => {
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    stops.forEach(([a, c]) => q.addColorStop(a, c));
    g.fillStyle = q;
    g.beginPath();
    whole ? g.rect(0, 0, 64, 64) : g.arc(32, 32, 30, 0, 7);
    g.fill();
  };
  round("glow", g => fill(g, 32, 32, 32, [[0, "rgb(255 190 105 / .75)"], [0.4, "rgb(255 160 70 / .24)"], [1, "rgb(255 140 50 / 0)"]], true)); // prettier-ignore
  LMP.glow = LMP.balls.glow;
  // balls of glass: lit from inside, or dark with the light of the room on its upper left and a thin edge below
  round("got", g => fill(g, 27, 25, 40, [[0, "#fffdf0"], [0.3, "#ffe9b4"], [0.68, "#f7b765"], [1, "#a85e24"]])); // prettier-ignore
  const dark = (rim, body) => g => {
    fill(g, 25, 21, 48, [[0, body], [0.55, "#1a1613"], [1, "#0b0909"]]);
    fill(g, 32, 32, 30, [[0, "rgb(0 0 0 / 0)"], [0.84, "rgb(0 0 0 / 0)"], [1, rim]]);
    fill(g, 22, 18, 9, [[0, "rgb(255 236 206 / .55)"], [1, "rgb(255 236 206 / 0)"]]);
  };
  round("yes", dark("rgb(255 186 104 / .95)", "#5a4531"));
  round("no", dark("rgb(200 186 166 / .34)", "#3a332d"));
  round("shut", dark("rgb(120 110 100 / .14)", "#191615"));
}
// where the mouse is, -1 to 1: the layers lean after it (css/lamps.css). Without a mouse: after what you are at
function lmpLean(x, y) {
  x = Math.round(x * 50) / 50;
  y = Math.round(y * 50) / 50;
  if (x === LMP.x && y === LMP.y) return;
  LMP.x = x;
  LMP.y = y;
  for (const e of [el("low"), el("mbox"), TRADE.e]) if (e) (e.style.setProperty("--px", x), e.style.setProperty("--py", y));
  if (LMP.title && HUD.menu === "start") lmpTitleTurn();
}
addEventListener("pointermove", e => UI.look >= 10 && UI.look <= 12 && e.pointerType === "mouse" && !document.pointerLockElement && lmpLean((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1)); // prettier-ignore
// ---------- the title: letters as thick as they are wide, that turn a little after your mouse ----------
const LMP_SIGN = { D: "1110 1001 1001 1001 1001 1001 1110", R: "1110 1001 1001 1110 1010 1001 1001", I: "1 1 1 1 1 1 1", F: "1111 1000 1000 1110 1000 1000 1000", T: "11111 00100 00100 00100 00100 00100 00100" }; // prettier-ignore
function lmpTitle() {
  const c = document.createElement("canvas"), m = new Boxes(), kind = UI.look; // prettier-ignore
  c.id = "lmptitle";
  c.width = 340;
  c.height = 132;
  let x0 = 0, n = 0; // prettier-ignore
  for (const l of "DRIFT") {
    const R = LMP_SIGN[l].split(" ");
    R.forEach((r, y) => [...r].forEach((d, x) => {
      if (d !== "1") return;
      const X = x0 + x, Y = 6 - y, dead = ++n === 23; // prettier-ignore
      // (10: iron with a lamp in every square, one of them gone; 11: all light, on dark sides; 12: pale plaster under one lamp)
      m.box(X, Y, -0.9, X + 1, Y + 1, 0.5, kind === 12 ? [0.84, 0.72, 0.55] : [0.2, 0.15, 0.115]);
      if (kind === 10) m.box(X + 0.26, Y + 0.26, 0.5, X + 0.74, Y + 0.74, 0.78, dead ? [0.14, 0.12, 0.11] : [1, 0.68, 0.38], dead ? {} : { glow: 1 });
      if (kind === 11) m.box(X, Y, 0.5, X + 1, Y + 1, 0.56, [1, 0.74, 0.46], { glow: 1 });
    })); // prettier-ignore
    x0 += R[0].length + 1;
  }
  LMP.word = Object.assign(uiModel(m), { r: 4.95 });
  return c;
}
const lmpTitleTurn = () => LMP.title && uiTurn(LMP.title, LMP.word, -0.3 + LMP.x * 0.32, 0.16 + LMP.y * 0.14);
// ---------- the third look: the lamp on its cord ----------
function lmpHang(box) {
  LMP.cord ||= Object.assign(document.createElement("i"), { id: "lmpcord" });
  if (LMP.cord.parentNode !== box) ((LMP.at = -1), (LMP.cord.style.transform = ""), box.append(LMP.cord));
}
// in a talk it comes down to the words you are at
function lmpTalk() {
  const o = el("opts");
  if (!TALK.on || !o.children.length || TRADE.on) return;
  if (document.pointerLockElement || PLAYWITH.now !== "keys") lmpLean(0, (HUD.sel / Math.max(1, o.children.length - 1)) * 2 - 1);
  if (UI.look !== 12) return;
  lmpHang(el("low"));
  const b = o.querySelector("button.on") || o.firstElementChild,
    at = b.offsetTop + b.offsetHeight / 2 + o.offsetTop - el("talk").scrollTop;
  if (at === LMP.at) return;
  LMP.at = at;
  LMP.cord.style.transform = `translate(${o.offsetLeft}px, ${Math.round(at) - 9}px)`;
}
const lmpHangOff = () => LMP.cord && (LMP.cord.remove(), (LMP.at = -1));
// in the shop it burns as long as he has patience
function lmpShop(T) {
  if (!T.on || UI.look !== 12) return;
  lmpHang(T.e);
  LMP.dark ||= Object.assign(document.createElement("i"), { id: "lmpdark" });
  if (LMP.dark.parentNode !== T.e) T.e.append(LMP.dark);
  T.e.style.setProperty("--lmp-left", (T.on.pat / 6).toFixed(2));
}
function lmpMenu() {
  if (HUD.menu !== "start") return;
  if (!LMP.title) (el("mhead").prepend((LMP.title = lmpTitle())), lmpTitleTurn());
  if (UI.look === 12) lmpHang(el("mbox"));
}
// ---------- the skills: a dark room full of lamps ----------
// The ways hang beside each other in a shallow bow round you (who shares a bridge are neighbours), the first skills low, the great ones high and far.
// Your eye goes along with what you look at. All of it is in metres of its own: x to the right, y up from the floor, z away from you
const LMP_WALL = ["slow", "trickster", "runner", "steamer", "talker", "rammer", "breacher", "pilot"];
const LMP_ROOM = { far: 6.4, near: 5.2, close: 3.1, lamp: 0.135, great: 0.21, pair: 0.24, high: [0.72, 1.5, 2.28, 3.14], back: 0.34 };
const LMP_P = [0, 0, 0];
// a place of the room on the screen: LMP_P is [x, y, how big a metre is there]
function lmpSee(x, y, z) {
  const d = Math.max(0.4, z - LMP.eye[2]), k = LMP.f / d; // prettier-ignore
  LMP_P[0] = TREE.mx + (x - LMP.eye[0]) * k;
  LMP_P[1] = LMP.mid - (y * LMP.tall - LMP.eye[1]) * k;
  LMP_P[2] = k;
  return LMP_P;
}
// where every lamp hangs in the room
function lmpLay(T) {
  const R = LMP_ROOM;
  LMP.room = {};
  LMP_WALL.forEach((w, i) => {
    const x = (i - 3.5) * 1.04, z = -0.055 * (i - 3.5) ** 2; // prettier-ignore
    LMP.room[w] = [x, z];
    for (const k of WAYS[w].skills) {
      const L = WAYS[w].skills.filter(q => q.tier === k.tier), t = TREE_WAYS[w].tiers.indexOf(k.tier), side = L.length > 1 ? (L[0] === k ? -1 : 1) : 0; // prettier-ignore
      LMP.room[k.id] = [x + side * R.pair, R.high[t], z + t * R.back + side * 0.12, k.tier === 4 ? R.great : R.lamp];
    }
  });
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => LMP.room[w]);
    LMP.room[b.id] = [(p[0] + q[0]) / 2, 1.9, (p[1] + q[1]) / 2 + 0.3, 0.12];
  }
  LMP.sort = T.order.filter(id => id !== "you").sort((a, b) => LMP.room[b][2] - LMP.room[a][2]);
  LMP.eye = [0, 1.75, -LMP_ROOM.far];
}
// how wide you see, for this screen
function lmpSize(T) {
  const [, , w, h] = T.field;
  LMP.tall = w < h * 0.9 ? 1.45 : 1;
  LMP.f = Math.min((w / 2 / 5.4) * LMP_ROOM.far, (h / (4.1 * LMP.tall)) * LMP_ROOM.far);
  LMP.mid = h * (T.small ? 0.53 : 0.52);
  lmpPlace(T);
}
// tell the screen's own rules (what a click, an arrow finds) where each lamp is seen now
function lmpPlace(T) {
  const U = T.unit * T.zoom;
  for (const id of LMP.sort) {
    const [x, y, z, r] = LMP.room[id], p = lmpSee(x, y, z), n = T.at[id]; // prettier-ignore
    n.x = (p[0] - T.mx) / U;
    n.y = (p[1] - T.my) / U;
    n.r = (r * p[2]) / U;
  }
  T.at.you.y = 1.2;
}
// which way a finger means from far off: the lamps nearest to it from side to side
function lmpWayAt(x, y) {
  const T = TREE;
  if (x > T.field[2] || y > T.field[3] || y < 60) return null;
  return LMP_WALL.reduce((a, b) => (Math.abs(lmpSee(LMP.room[a][0], 1, LMP.room[a][1])[0] - x) < Math.abs(lmpSee(LMP.room[b][0], 1, LMP.room[b][1])[0] - x) ? a : b));
}
// a wire between two places of the room
function lmpWire(g, a, b, c, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  lmpSee(a[0], a[1], a[2]);
  g.moveTo(LMP_P[0], LMP_P[1]);
  lmpSee(b[0], b[1], b[2]);
  g.lineTo(LMP_P[0], LMP_P[1]);
  g.stroke();
}
const lmpMix = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
// all of it: the floor, the wires, the lamps from far to near, the names on the floor
function lmpTree(g, U, E, e) {
  const T = TREE, R = LMP_ROOM, sel = SKILL_AT[T.sel], sees = sel ? (sel.bridge ? sel.of : [sel.way]) : [], at = sel && LMP.room[T.sel], up = E ? clamp(e / 0.27, 0, 1) : 1; // prettier-ignore
  // your eye: goes along to what you look at, and leans after the mouse
  T.cx = T.cy = 0;
  const u = LMP.still ? 1 : 0.09, near = T.small ? R.close : R.near, sway = LMP.still ? 0 : Math.sin(T.t * 0.4) * 0.05; // prettier-ignore
  const to = at ? [at[0] * (T.small ? 1 : 0.42) + LMP.x * 0.3 + sway, (T.small ? at[1] : lerp(1.75, at[1], 0.3)) * LMP.tall - LMP.y * 0.2, -near] : [LMP.x * 0.55 + sway, 1.75 * LMP.tall - LMP.y * 0.3, -R.far]; // prettier-ignore
  for (let i = 0; i < 3; i++) LMP.eye[i] += (to[i] - LMP.eye[i]) * u;
  lmpPlace(T);
  const fog = z => clamp(1.25 - (z - LMP.eye[2] - 3) * 0.11, 0.25, 1);
  // the floor: planks that run away from you, and light that falls on them
  for (let i = -9; i <= 9; i++) lmpWire(g, [i * 0.62, 0, -2.6], [i * 0.62, 0, 3.2], `rgb(236 210 170 / ${0.075 - Math.abs(i) * 0.005})`, 1);
  g.imageSmoothingEnabled = true;
  for (const w of LMP_WALL) {
    const n = wayCount(w), p = lmpSee(LMP.room[w][0], 0, LMP.room[w][1]); // prettier-ignore
    if (!n) continue;
    const q = p[2] * (1.1 + n * 0.22);
    g.globalAlpha = Math.min(1, 0.4 + n * 0.16);
    g.drawImage(LMP.glow, p[0] - q, p[1] - q * 0.2, q * 2, q * 0.4);
    g.globalAlpha = 1;
  }
  // the cords out of the dark above, and the wires from lamp to lamp
  for (const w of LMP_WALL) {
    const [x, z] = LMP.room[w], W = TREE_WAYS[w], on = sees.includes(w), dim = `rgb(236 220 196 / ${on ? 0.3 : 0.13})`, hot = `rgb(255 196 120 / ${on ? 1 : 0.8})`; // prettier-ignore
    let from = [x, 0, z], lit = wayCount(w) > 0; // prettier-ignore
    W.tiers.forEach((t, i) => {
      const L = WAYS[w].skills.filter(k => k.tier === t), knot = [x, R.high[i] - 0.36, z + i * R.back], mine = L.find(k => SKILLED.got[k.id]), v = mine && E && E.id === mine.id ? up : 1; // prettier-ignore
      lmpWire(g, from, knot, dim, 1);
      for (const k of L) (lmpWire(g, knot, LMP.room[k.id], dim, 1), lmpWire(g, LMP.room[k.id], [LMP.room[k.id][0], 5, LMP.room[k.id][2]], `rgb(236 220 196 / ${on ? 0.12 : 0.05})`, 1));
      if (lit && mine) (lmpWire(g, from, lmpMix(from, knot, Math.min(1, v * 1.6)), hot, 2), v > 0.6 && lmpWire(g, knot, lmpMix(knot, LMP.room[mine.id], (v - 0.6) / 0.4), hot, 2));
      lit = lit && !!mine && v === 1;
      from = mine ? LMP.room[mine.id] : [x, R.high[i], z + i * R.back];
      if (!mine && L.length > 1) (from = [x, R.high[i] + 0.2, z + i * R.back], L.forEach(k => lmpWire(g, LMP.room[k.id], from, dim, 1)));
    });
  }
  for (const id of LMP.sort) lmpOne(g, id, E, e, sees, fog(LMP.room[id][2]));
  g.textAlign = "center";
  g.textBaseline = "middle";
  LMP_WALL.forEach((w, i) => {
    const on = sees.includes(w), p = lmpSee(LMP.room[w][0], 0, LMP.room[w][1] - 0.5), px = clamp(p[2] * 0.125, T.small ? 11 : 14, 24); // prettier-ignore
    g.font = `${on ? 700 : 500} ${px}px ${T.font}`;
    g.fillStyle = on ? "#fff0cf" : rgb(LMP_INK, wayCount(w) ? 0.85 : 0.55);
    g.fillText(WAYS[w].name, p[0], p[1] + (p[2] < 90 && i % 2 ? 15 : 0));
  });
}
// one lamp of the room
function lmpOne(g, id, E, e, sees, fog) {
  const T = TREE, K = SKILL_AT[id], me = id === T.sel, near = me || sees.includes(K.way) || (K.bridge && K.of.some(w => sees.includes(w))); // prettier-ignore
  const late = E && E.id === id && e < 0.27, st = SKILLED.got[id] && !late ? "got" : SKILLED.lent || late ? "yes" : skillState(id), got = st === "got"; // prettier-ignore
  if (K.bridge && !near && !got) return;
  const S = LMP.room[id], p = lmpSee(S[0], S[1], S[2]), x = p[0], y = p[1]; // prettier-ignore
  if (x < -60 || x > T.w + 60 || y < -60 || y > T.h + 60) return;
  const pop = E && E.id === id && !late ? Math.max(0, 1 - (e - 0.27) * 4) : 0, r = S[3] * p[2] * (1 + pop * 0.35 + (me ? 0.14 : 0)); // prettier-ignore
  if (got) {
    const q = r * (K.tier === 4 ? 9 : 6.6) * (1 + pop);
    g.drawImage(LMP.glow, x - q / 2, y - q / 2, q, q);
  }
  // its cap, then the glass
  g.fillStyle = got ? "#6d4f30" : "#2a241f";
  g.fillRect(x - r * 0.34, y - r * 1.42, r * 0.68, r * 0.6);
  g.globalAlpha = got || near ? 1 : fog;
  g.drawImage(LMP.balls[got ? "got" : st === "yes" ? "yes" : st === "shut" ? "shut" : "no"], x - r * 1.067, y - r * 1.067, r * 2.133, r * 2.133);
  g.globalAlpha = 1;
  if (me) (g.beginPath(), g.arc(x, y, r + 5, 0, 7), (g.lineWidth = 2), (g.strokeStyle = "#fff3da"), g.stroke());
  if (r < 11 || !(near || got)) return;
  const s = (r * 1.2) / 24;
  g.save();
  g.translate(x - 12 * s, y - 12 * s);
  g.scale(s, s);
  g.lineWidth = Math.max(1.5, 1.2 / s);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = got ? "#4a290c" : rgb(LMP_INK, st === "shut" ? 0.25 : st === "yes" ? 1 : 0.62);
  g.stroke(iconPath(id));
  g.restore();
}
const LMP_LOOK = {
  cam: { wide: [0.76, 0.17, -0.01], tall: [0.92, 0, -0.24] },
  on: () => ((LMP.still = matchMedia("(prefers-reduced-motion: reduce)").matches), lmpParts(), lmpMenu(), lmpTalk()),
  off() {
    lmpHangOff();
    if (LMP.dark) LMP.dark.remove();
    if (LMP.title) (LMP.title.remove(), (LMP.title = null));
  },
  choices: lmpTalk,
  line: (name, text, mine) => mine && lmpHangOff(),
  talkOff: lmpHangOff,
  tick: () => TALK.on && TALK.ready && lmpTalk(),
  menu: lmpMenu,
  menuOff: () => TRADE.on || lmpHangOff(),
  trade: lmpShop,
  tradeOff: lmpHangOff,
  treeLay: lmpLay,
  treeSize: lmpSize,
  treeWayAt: lmpWayAt,
  treeDraw: lmpTree,
};
UI_LOOKS[10] = UI_LOOKS[11] = UI_LOOKS[12] = LMP_LOOK;

// ===== three quiet looks made of lamps: 10 small glass bulbs, 11 words that light up, 12 one hanging lamp. Looks: css/lamps.css =====
// What they share: words bare on the picture, dim until chosen; and the skills as a dark wall of lamps that you light from the floor up.
const LMP = { ready: false, cord: null, dark: null, title: null, glow: null, at: -1 };
const LMP_WARM = [255, 209, 138], LMP_INK = [236, 226, 208]; // prettier-ignore
// a small picture out of letters, each a colour: rows of dots
function lmpArt(rows, C) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = rows[0].length;
  c.height = rows.length;
  rows.forEach((r, y) => [...r].forEach((k, x) => C[k] && ((g.fillStyle = C[k]), g.fillRect(x, y, 1, 1))));
  return c;
}
// the glass bulbs of the style sheet, dark and lit, once
function lmpParts() {
  if (LMP.ready) return;
  LMP.ready = true;
  const bulb = ["..ooo..", "..oOo..", "..ooo..", ".ggggg.", "gg...gg", "g..f..g", "g.f.f.g", "gg.f.gg", ".gg.gg.", "..ggg.."],
    off = { o: "#4a3b2a", O: "#6d583c", g: "#6b6257", f: "#8a5a34", ".": "" },
    lit = { o: "#6d5232", O: "#a37e4a", g: "#ffc978", f: "#fffdf2" },
    fill = (c, col) => { const g = c.getContext("2d"); g.globalCompositeOperation = "destination-over"; g.fillStyle = col; g.fillRect(1, 4, 5, 4); g.fillRect(2, 8, 3, 1); return c.toDataURL(); }, // prettier-ignore
    put = (n, u) => document.documentElement.style.setProperty("--lmp-" + n, `url(${u})`);
  put("off", fill(lmpArt(bulb, off), "rgb(30 25 22 / .75)"));
  put("lit", fill(lmpArt(bulb, lit), "#ffe3a8"));
  put("hang", fill(lmpArt(bulb, { ...lit, o: "#1c1510", O: "#3a2c1d" }), "#fff0c8"));
  // a soft round glow, for the skills
  const c = (LMP.glow = document.createElement("canvas")), g = c.getContext("2d"); // prettier-ignore
  c.width = c.height = 64;
  const q = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  q.addColorStop(0, "rgb(255 190 105 / .75)");
  q.addColorStop(0.4, "rgb(255 160 70 / .24)");
  q.addColorStop(1, "rgb(255 140 50 / 0)");
  g.fillStyle = q;
  g.fillRect(0, 0, 64, 64);
}
// ---------- the first look: the title is a sign of bulbs, and one of them has gone ----------
const LMP_SIGN = { D: "1110 1001 1001 1001 1001 1001 1110", R: "1110 1001 1001 1110 1010 1001 1001", I: "1 1 1 1 1 1 1", F: "1111 1000 1000 1110 1000 1000 1000", T: "11111 00100 00100 00100 00100 00100 00100" }; // prettier-ignore
function lmpTitle() {
  const c = document.createElement("canvas"), g = c.getContext("2d"), s = 11, k = 2, w = 24; // prettier-ignore
  c.id = "lmptitle";
  c.width = (w + 1) * s;
  c.height = 8 * s;
  c.style.width = `min(100%, ${c.width * k}px)`;
  let x0 = 1, n = 0; // prettier-ignore
  for (const l of "DRIFT") {
    const R = LMP_SIGN[l].split(" ");
    R.forEach((r, y) => [...r].forEach((d, x) => {
      if (d !== "1") return;
      const X = (x0 + x) * s, Y = (y + 0.8) * s, dead = ++n === 23; // prettier-ignore
      if (!dead) g.drawImage(LMP.glow, X - 11, Y - 11, 22, 22);
      g.fillStyle = dead ? "#3c332b" : "#ffc978";
      (g.fillRect(X - 2, Y - 3, 4, 6), g.fillRect(X - 3, Y - 2, 6, 4));
      if (!dead) ((g.fillStyle = "#fffbea"), g.fillRect(X - 1, Y - 2, 2, 4));
    })); // prettier-ignore
    x0 += R[0].length + 1.4;
  }
  return c;
}
// ---------- the third look: the lamp on its cord ----------
function lmpHang(box) {
  LMP.cord ||= Object.assign(document.createElement("i"), { id: "lmpcord" });
  if (LMP.cord.parentNode !== box) ((LMP.at = -1), (LMP.cord.style.transform = ""), box.append(LMP.cord));
}
// in a talk it comes down to the words you are at
function lmpTalk() {
  const o = el("opts");
  if (UI.look !== 12 || !TALK.on || !o.children.length || TRADE.on) return;
  lmpHang(el("talk"));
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
  if (UI.look === 10 && !LMP.title) el("mhead").prepend((LMP.title = lmpTitle()));
  if (UI.look === 12) lmpHang(el("mbox"));
}
// ---------- the skills: a wall of lamps ----------
// the ways stand beside each other (who shares a bridge are neighbours); the first skills at the floor, the great ones on top
const LMP_WALL = ["slow", "trickster", "runner", "steamer", "talker", "rammer", "breacher", "pilot"];
const lmpX = i => (i - 3.5) * 0.41;
function lmpLay(T) {
  const tall = innerWidth < innerHeight, high = tall ? 0.62 : 0.56, top = tall ? -0.98 : -0.86; // prettier-ignore
  LMP.floor = top + high * 3 + (tall ? 0.42 : 0.36);
  T.at.you = { x: 0, y: LMP.floor, r: 0 };
  LMP_WALL.forEach((w, i) => {
    for (const k of WAYS[w].skills) {
      const L = WAYS[w].skills.filter(q => q.tier === k.tier), n = T.at[k.id], t = TREE_WAYS[w].tiers.indexOf(k.tier); // prettier-ignore
      Object.assign(n, { x: lmpX(i) + (L.length > 1 ? (L[0] === k ? -0.09 : 0.09) : 0), y: top + high * (3 - t), r: k.tier === 4 ? 0.075 : 0.053 });
    }
  });
  for (const b of BRIDGES) {
    const [p, q] = b.of.map(w => lmpX(LMP_WALL.indexOf(w)));
    Object.assign(T.at[b.id], { x: (p + q) / 2, y: top + high * 1.5, r: 0.05 });
  }
}
// which way a finger means from far off: the column under it
function lmpWayAt(x, y) {
  const T = TREE;
  if (x > T.field[2] || y > T.field[3] || y < 60) return null;
  return LMP_WALL[clamp(Math.round((x - T.mx) / (T.unit * T.zoom) / 0.41 + 3.5), 0, 7)];
}
// a thin wire
function lmpWire(g, x0, y0, x1, y1, lit) {
  g.strokeStyle = lit ? "rgb(255 196 120 / .85)" : "rgb(236 226 208 / .13)";
  g.lineWidth = lit ? 1.6 : 1;
  g.beginPath();
  g.moveTo(treeX(x0), treeY(y0));
  g.lineTo(treeX(x1), treeY(y1));
  g.stroke();
}
// all of it. What you learned burns; what you may learn has a warm rim; the way you look at shows its signs
function lmpTree(g, U, E, e) {
  const T = TREE, sel = SKILL_AT[T.sel], sees = sel ? (sel.bridge ? sel.of : [sel.way]) : []; // prettier-ignore
  const up = E ? clamp(e / 0.27, 0, 1) : 1; // (the light climbs the wire, then the lamp takes)
  for (const w of LMP_WALL) {
    const W = TREE_WAYS[w], i = LMP_WALL.indexOf(w); // prettier-ignore
    let y0 = LMP.floor - 0.12, lit = wayCount(w) > 0; // prettier-ignore
    W.tiers.forEach(t => {
      const L = WAYS[w].skills.filter(k => k.tier === t), y = T.at[L[0].id].y, x = lmpX(i), mid = y + 0.17, mine = L.find(k => SKILLED.got[k.id]); // prettier-ignore
      const going = mine && E && E.id === mine.id, u = going ? up : 1; // prettier-ignore
      lmpWire(g, x, y0, x, L.length > 1 ? mid : y, false);
      if (L.length > 1) for (const k of L) lmpWire(g, x, mid, T.at[k.id].x, y, false);
      if (lit && mine) {
        const n = T.at[mine.id], to = L.length > 1 ? mid : y; // prettier-ignore
        lmpWire(g, x, y0, x, lerp(y0, to, Math.min(1, u * 1.6)), true);
        if (L.length > 1 && u > 0.6) lmpWire(g, x, mid, lerp(x, n.x, (u - 0.6) / 0.4), lerp(mid, y, (u - 0.6) / 0.4), true);
      }
      lit = lit && !!mine;
      if (L.length > 1 && t !== W.tiers[W.tiers.length - 1]) for (const k of L) lmpWire(g, T.at[k.id].x, y, x, y - 0.14, lit && k === mine && !going);
      y0 = L.length > 1 ? y - 0.14 : y;
    });
  }
  for (const id of T.order) if (id !== "you") lmpOne(g, id, U, E, e, sees);
  g.textAlign = "center";
  g.textBaseline = "middle";
  const small = T.small && T.zoom < 1.4, px = T.small ? (small ? 11 : 14) : Math.max(14, T.h * 0.018); // prettier-ignore
  LMP_WALL.forEach((w, i) => {
    const on = sees.includes(w), y = treeY(LMP.floor) + (small && i % 2 ? 15 : 0); // prettier-ignore
    g.font = `${on ? 700 : 500} ${px}px ${T.font}`;
    g.fillStyle = on ? "#fff0cf" : rgb(LMP_INK, wayCount(w) ? 0.85 : 0.5);
    g.fillText(WAYS[w].name, treeX(lmpX(i)), y);
  });
}
// one lamp of the wall
function lmpOne(g, id, U, E, e, sees) {
  const T = TREE, n = T.at[id], K = SKILL_AT[id], me = id === T.sel, near = me || sees.includes(K.way) || (K.bridge && K.of.some(w => sees.includes(w))); // prettier-ignore
  const late = E && E.id === id && e < 0.27, st = SKILLED.got[id] && !late ? "got" : SKILLED.lent ? "lent" : late ? "yes" : skillState(id), got = st === "got", x = treeX(n.x), y = treeY(n.y); // prettier-ignore
  if (K.bridge && !near && !got) return;
  if (x < -40 || x > T.w + 40 || y < -40 || y > T.h + 40) return;
  const pop = E && E.id === id && !late ? Math.max(0, 1 - (e - 0.27) * 4) : 0, r = n.r * U * (1 + pop * 0.35), shut = st === "shut", yes = st === "yes" || st === "lent"; // prettier-ignore
  if (got) {
    const q = r * (K.tier === 4 ? 9 : 6.4) * (1 + pop);
    g.imageSmoothingEnabled = true;
    g.drawImage(LMP.glow, x - q / 2, y - q / 2, q, q);
  }
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fillStyle = got ? "#ffdf9f" : shut ? "#0d0b0b" : "#1b1714";
  g.fill();
  g.lineWidth = yes ? 1.8 : 1.2;
  g.strokeStyle = got ? "#fff3d0" : yes ? "rgb(255 190 110 / .9)" : rgb(LMP_INK, shut ? 0.1 : near ? 0.45 : 0.22);
  g.stroke();
  if (me) (g.beginPath(), g.arc(x, y, r + 5, 0, 7), (g.lineWidth = 2), (g.strokeStyle = "#fff3da"), g.stroke());
  if (r < 11 || !(near || got)) return;
  const s = (r * 1.25) / 24;
  g.save();
  g.translate(x - 12 * s, y - 12 * s);
  g.scale(s, s);
  g.lineWidth = Math.max(1.5, 1.2 / s);
  g.lineCap = g.lineJoin = "round";
  g.strokeStyle = got ? "#40240c" : rgb(LMP_INK, shut ? 0.22 : yes ? 0.95 : 0.55);
  g.stroke(iconPath(id));
  g.restore();
}
const LMP_LOOK = {
  cam: { wide: [0.76, 0.17, -0.01], tall: [0.92, 0, -0.24] },
  on: () => (lmpParts(), lmpMenu(), lmpTalk()),
  off() {
    lmpHangOff();
    if (LMP.dark) LMP.dark.remove();
    if (LMP.title) (LMP.title.remove(), (LMP.title = null));
  },
  choices: lmpTalk,
  line: (name, text, mine) => mine && lmpHangOff(),
  talkOff: lmpHangOff,
  tick: () => TALK.on && LMP.at !== -1 && lmpTalk(),
  menu: lmpMenu,
  menuOff: () => TRADE.on || lmpHangOff(),
  trade: lmpShop,
  tradeOff: lmpHangOff,
  treeLay: lmpLay,
  treeSize: T => (T.unit *= 0.98),
  treeWayAt: lmpWayAt,
  treeDraw: lmpTree,
};
UI_LOOKS[10] = UI_LOOKS[11] = UI_LOOKS[12] = LMP_LOOK;

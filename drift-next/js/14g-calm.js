// ===== the look "Calm": words bare on the picture, brass for what is chosen, and one small machine part on each screen =====
// A talk has a valve, a shop has a gauge, the start page a gear, the skills a wheel. Nothing else is drawn. Looks: css/ui10.css.
// The parts are drawn with the tools of 14d-pressure.js (prsArt, prsWheel, prsFace, prsGear, prsHand)
const CLM = { valve: null, row: -1, turn: 0, gear: null, pat: null, face: null, v: 0, to: 0, raf: 0, hub: null };
const CLM_BRASS = [226, 184, 98], CLM_INK = [238, 230, 214]; // prettier-ignore
// a part on a canvas of its own: n dots wide, drawn by f(A, middle)
function clmPart(n, f) {
  const A = prsArt(n, n);
  f(A, (n - 1) / 2);
  return prsPut(A);
}
// ---------- a talk ----------
// the valve stands on the rail beside the chosen words, and turns when it goes to others
function clmValve() {
  const o = el("opts");
  if (!TALK.on || !o.children.length) return;
  if (!CLM.valve) {
    CLM.valve = document.createElement("i");
    CLM.valve.id = "clmvalve";
    CLM.valve.append(clmPart(22, (A, m) => prsWheel(A, m, m, 10.4, PRS_METAL.brass)));
  }
  if (CLM.valve.parentNode !== el("talk")) (el("talk").append(CLM.valve), (CLM.row = -1));
  const b = o.querySelector("button.on") || o.querySelector("button"),
    at = b.offsetTop + b.offsetHeight / 2 + o.offsetTop - el("talk").scrollTop;
  if (at === CLM.row) return;
  if (CLM.row >= 0) CLM.turn += at > CLM.row ? 60 : -60;
  CLM.row = at;
  CLM.valve.style.transform = `translate(${o.offsetLeft}px, ${Math.round(at)}px)`;
  CLM.valve.firstChild.style.rotate = CLM.turn + "deg";
}
const clmValveOff = () => CLM.valve && (CLM.valve.remove(), (CLM.row = -1));
// ---------- the shop ----------
// the gauge of the keeper: it climbs to the red as you use up his patience
function clmShop(T) {
  if (!T.on) return;
  if (!CLM.pat || CLM.pat.parentNode !== TRADE.q("header")) {
    CLM.face ||= clmPart(49, (A, m) => prsFace(A, m, m, 24, { red: [0.7, 1], marks: 6 }));
    CLM.pat = document.createElement("canvas");
    CLM.pat.id = "clmpat";
    CLM.pat.width = CLM.pat.height = 49;
    TRADE.q("header").prepend(CLM.pat);
    CLM.v = 0;
    clmNeedle();
  }
  CLM.to = 0.06 + 0.88 * (1 - T.on.pat / 6);
  if (!CLM.raf) CLM.raf = requestAnimationFrame(clmSwing);
}
function clmNeedle() {
  const g = CLM.pat.getContext("2d");
  g.clearRect(0, 0, 49, 49);
  g.drawImage(CLM.face, 0, 0);
  prsHand(g, 24, 24, 15, CLM.v);
}
// the needle goes to where it should be, then rests
function clmSwing() {
  CLM.raf = 0;
  CLM.v += (CLM.to - CLM.v) * 0.16;
  if (Math.abs(CLM.to - CLM.v) < 0.004) CLM.v = CLM.to;
  clmNeedle();
  if (CLM.v !== CLM.to && TRADE.on) CLM.raf = requestAnimationFrame(clmSwing);
}
// ---------- the start page ----------
function clmMenu() {
  if (HUD.menu !== "start" || CLM.gear) return;
  CLM.gear = clmPart(220, (A, m) => prsGear(A, m, m, 108, 26, PRS_METAL.brass, 0, 1, 0.62));
  CLM.gear.id = "clmgear";
  el("mbox").prepend(CLM.gear);
}
// ---------- the skills ----------
// a plain round plate, filled or not
function clmDot(g, x, y, r, fill, line, w = 1.5) {
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  if (fill) ((g.fillStyle = fill), g.fill());
  if (line) ((g.strokeStyle = line), (g.lineWidth = w), g.stroke());
}
// a straight line between two places of the tree
function clmLine(g, a, b, c, w) {
  g.strokeStyle = c;
  g.lineWidth = w;
  g.beginPath();
  g.moveTo(treeX(a[0]), treeY(a[1]));
  g.lineTo(treeX(b[0]), treeY(b[1]));
  g.stroke();
}
// all of it: eight thin lines out of one wheel. A way shows its signs only while you look at it; the others are dots
function clmTree(g, U, E, e) {
  const T = TREE, sel = SKILL_AT[T.sel], sees = sel ? (sel.bridge ? sel.of : [sel.way]) : [], still = matchMedia("(prefers-reduced-motion: reduce)").matches; // prettier-ignore
  const state = id => (SKILLED.got[id] ? "got" : SKILLED.lent ? "lent" : skillState(id));
  const run = E ? clamp(e / 0.27, 0, 1) : 1; // (what you learn comes along its line, and then lights)
  for (const w in WAYS) {
    const W = TREE_WAYS[w], on = sees.includes(w), base = rgb(CLM_INK, on ? 0.4 : 0.16); // prettier-ignore
    let from = [0, 0], got = true; // prettier-ignore
    for (const t of W.tiers) {
      const L = WAYS[w].skills.filter(k => k.tier === t);
      let to = null;
      for (const k of L) {
        const n = T.at[k.id], p = [n.x, n.y], mine = SKILLED.got[k.id] && got; // prettier-ignore
        clmLine(g, from, p, base, 1);
        if (mine) {
          const u = E && E.id === k.id ? run : 1;
          clmLine(g, from, [lerp(from[0], p[0], u), lerp(from[1], p[1], u)], rgb(CLM_BRASS, 1), 2);
          to = p;
        }
      }
      if (L.length > 1) for (const k of L) { const n = T.at[k.id], j = W.joint[W.tiers.indexOf(t)]; if (t !== W.tiers[W.tiers.length - 1]) clmLine(g, [n.x, n.y], j, SKILLED.got[k.id] ? rgb(CLM_BRASS, 1) : base, SKILLED.got[k.id] ? 2 : 1); } // prettier-ignore
      got = !!to;
      from = L.length > 1 ? W.joint[W.tiers.indexOf(t)] : [T.at[L[0].id].x, T.at[L[0].id].y];
    }
  }
  for (const id of T.order) {
    if (id === "you") continue;
    const n = T.at[id], K = SKILL_AT[id], on = sees.includes(K.way) || id === T.sel, near = K.bridge && K.of.some(w => sees.includes(w)), st = state(id), late = E && E.id === id && e < 0.27, got = st === "got" && !late, x = treeX(n.x), y = treeY(n.y); // prettier-ignore
    if (K.bridge && !near && !got && id !== T.sel) continue;
    if (!on) {
      if (got) clmDot(g, x, y, 5, rgb(CLM_BRASS, 1));
      else (clmDot(g, x, y, K.tier === 4 ? 7 : 4, "#141213", rgb(st === "yes" ? CLM_BRASS : CLM_INK, st === "yes" ? 0.9 : st === "shut" ? 0.12 : 0.34)), st === "yes" && clmDot(g, x, y, 1.5, rgb(CLM_BRASS, 0.9)));
      continue;
    }
    const pop = E && E.id === id && e > 0.27 ? Math.max(0, 1 - (e - 0.27) * 5) : 0, r = Math.max(15, n.r * U) * (1 + pop * 0.5), o = st === "shut" ? 0.28 : got || st === "yes" || st === "lent" ? 1 : 0.6; // prettier-ignore
    clmDot(g, x, y, r, got ? rgb(CLM_BRASS, 1) : "#141213", rgb(got || st === "yes" ? CLM_BRASS : CLM_INK, o * (got || st === "yes" ? 1 : 0.6)));
    if (id === T.sel) clmDot(g, x, y, r + 5, null, rgb(CLM_INK, 1), 2);
    const s = (r * 1.25) / 24;
    g.save();
    g.translate(x - 12 * s, y - 12 * s);
    g.scale(s, s);
    g.lineWidth = Math.max(1.5, 1.2 / s);
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = got ? "#1a120a" : rgb(CLM_INK, o);
    g.stroke(iconPath(id));
    g.restore();
  }
  // the wheel in the middle is you
  CLM.hub ||= clmPart(44, (A, m) => prsWheel(A, m, m, 21, PRS_METAL.brass));
  const q = 44 * (U > 420 ? 3 : 2) * (T.small && T.zoom < 1.4 ? 0.7 : 1);
  g.save();
  g.translate(treeX(0), treeY(0));
  g.rotate(still ? 0 : T.t * 0.06 + (E ? (1 - Math.pow(1 - Math.min(1, e * 2), 3)) * 1.05 : 0));
  g.imageSmoothingEnabled = false;
  g.drawImage(CLM.hub, -q / 2, -q / 2, q, q);
  g.restore();
  clmNames(g, U, sees);
}
// the names, past the end of each line
function clmNames(g, U, sees) {
  const T = TREE;
  g.textBaseline = "middle";
  for (const w in WAYS) {
    const W = TREE_WAYS[w], x = treeX(W.x * W.end), y = treeY(W.y * W.end), on = sees.includes(w), side = Math.abs(W.x) > 0.75; // prettier-ignore
    g.font = `${on ? 700 : 500} ${T.small ? 13 : Math.max(14, T.h * 0.019)}px ${T.font}`;
    g.textAlign = side ? (W.x > 0 ? "left" : "right") : "center";
    g.fillStyle = on ? rgb(CLM_BRASS, 1) : rgb(CLM_INK, wayCount(w) ? 0.9 : 0.62);
    const off = Math.max(24, U * 0.1);
    g.fillText(WAYS[w].name, x + (side ? (W.x > 0 ? off : -off) : 0), y + (side ? 0 : W.y > 0 ? off + 8 : -off - 8));
  }
}
UI_LOOKS[10] = {
  cam: { wide: [0.76, 0.17, -0.01], tall: [0.92, 0, -0.24] },
  on: () => (clmMenu(), clmValve()),
  off() {
    clmValveOff();
    if (CLM.pat) (CLM.pat.remove(), (CLM.pat = null));
    if (CLM.gear) (CLM.gear.remove(), (CLM.gear = null));
  },
  choices: clmValve,
  line: (name, text, mine) => mine && clmValveOff(),
  talkOff: clmValveOff,
  tick: () => TALK.on && CLM.valve && CLM.valve.parentNode && clmValve(),
  menu: clmMenu,
  trade: clmShop,
  treeSize: T => (T.unit *= innerWidth < innerHeight ? 0.74 : T.small ? 0.84 : 0.96),
  treeDraw: clmTree,
};

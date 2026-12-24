// ===== ui: the pieces every screen is made of: pages, tabs, lists, meters, a thing that turns round. How they look is css/hud.css =====
// A page: uiPage(id, { tab, title, say, rows, foot, back, empty }). It opens with menuOpen(id) or uiOpen(id), and keys, mouse, pad and thumbs
// work in it by themselves. All of these may be functions. rows: a list of
//   { name, note, count, tag, off, text, thing, acts: [[words, fn], [words, fn]], go, turn }
// text: words beside the list while the row is chosen. thing: (m) => m.box(...), or a Mover: it turns beside the list. acts: what you
// can do with it (E, F, or a press). go: when there are no acts. `tab`: the page's name in the row of tabs (their order: UI.tabs)
const UI = {
  look: 1,
  tabs: ["items", "tasks", "skills", "you", "pause"],
  names: { skills: "Skills", pause: "Game" },
  zoom: 0,
  side: 0,
  seen: new Set(),
  spin: 0,
  vital: "",
};
// A look with files of its own (css/uiN.css, js/14x-*.js) puts itself here: UI_LOOKS[n] = { cam, on, off, line, choices, talkOff, menu, mark, menuOff, tick, shop, tree }.
// All are optional. cam: { wide, tall }, each [how much closer, turn, dip] in a talk (see uiCam). on(), off(): the look is chosen, left.
// line(name, text, mine): a line of a talk is said, by them or by you. choices(opts): the choices stand in #opts. talkOff(): the talk is over.
// trade(TRADE): the shop (#trade, 40-trade.js) is drawn or another thing is chosen. tradeOff(): it is shut. The skills (42-tree.js): tree(TREE): its words are drawn. treeLay(TREE): put its plates elsewhere (TREE.at).
// treeSize(TREE): the screen has another size. treeDraw(g, U, E, e, now): draw all of the canvas yourself. treeWayAt(x, y): which way a finger means from far off, or null.
// treeHover(id): may the mouse choose it by passing over. first(cam): where the eye is behind the first screen. turn(canvas, model, a, tip): draw a turning thing yourself (true: done)
// menu(page): a menu is drawn (page: null for start, pause, settings). mark(): another row is chosen. menuOff(): menus are gone. tick(dt): every frame of play
const UI_LOOKS = {};
const uiHook = (name, a, b, c) => {
  const l = UI_LOOKS[UI.look];
  if (l && l[name]) l[name](a, b, c);
};
const uiEsc = s => String(s ?? "").replace(/</g, "&lt;");
// a new element with a class, put into `into`
function uiMake(kind, cls, into, html) {
  const e = document.createElement(kind);
  e.className = cls;
  if (html !== undefined) hudText(e, html);
  if (into) into.appendChild(e);
  return e;
}
// a panel of your own over the screen: { e, head, body, foot }. Most screens want uiPage instead
function uiPanel(id, title = "") {
  const e = uiMake("section", "panel", document.body);
  e.id = id;
  return { e, head: uiMake("h1", "", e, title), body: uiMake("div", "body", e), foot: uiMake("div", "foot", e) };
}
// a row of a list, in words: name, what it is about, how many, and why
const uiRow = r =>
  `<span class="n">${r.name}${r.count > 1 ? `<i class="x">${r.count}</i>` : ""}${r.tag ? `<em class="tag">${r.tag}</em>` : ""}</span>${r.note ? `<em class="note">${r.note}</em>` : ""}`;
// a list you choose from, in your own panel: rows as above; pick(i) when one is pressed
function uiList(into, rows, pick, on = 0) {
  into.classList.add("list");
  hudText(
    into,
    rows
      .map((r, i) => `<button data-i="${i}" class="${i === on ? "on" : ""}${r.off ? " off" : ""}">${uiRow(r)}</button>`)
      .join(""),
  );
  into.onclick = e => ((e = e.target.closest("button")), e && pick(+e.dataset.i));
}
// tabs in your own panel: names, which one is on, pick(i)
function uiTabs(into, names, on, pick) {
  into.classList.add("tabs");
  hudText(into, names.map((n, i) => `<button data-i="${i}" class="${i === on ? "on" : ""}">${n}</button>`).join(""));
  into.onclick = e => ((e = e.target.closest("button")), e && pick(+e.dataset.i));
}
// so many of so many, as marks: `have` may be 2.4. uiMeterSet changes one that stands there
const uiMeter = (kind, most) => `<div class="meter ${kind}">${"<i><b></b></i>".repeat(most)}</div>`;
function uiMeterSet(box, have, most) {
  if (!box) return;
  if (box.children.length !== most) box.innerHTML = "<i><b></b></i>".repeat(most);
  for (let i = 0; i < most; i++) {
    const v = Math.round(clamp(have - i, 0, 1) * 20) / 20,
      c = box.children[i];
    if (c.v === v) continue;
    c.v = v;
    c.style.setProperty("--v", v);
    c.classList.toggle("out", v <= 0);
  }
}
// ---- pages ----
const uiVal = (v, a) => (typeof v === "function" ? v(a) : v);
const PAGES = {};
function uiPage(id, page) {
  PAGES[id] = page;
  if (page.tab) UI.names[id] = page.tab;
  if (page.tab && !UI.tabs.includes(id)) UI.tabs.splice(-1, 0, id);
  MENUS[id] = () => {
    const rows = (page.now = uiVal(page.rows) || []);
    return [
      [uiVal(page.title) || "", uiVal(page.say) || ""],
      rows.map(r => [uiRow(r), d => uiGo(r, d), r.turn]),
      uiVal(page.foot) || "",
      page,
    ];
  };
  MENUS[id].back = page.back || (() => (PLAYING || !page.tab ? menuOpen("pause") : playGo()));
}
// a row is pressed: its first act, or its own go
const uiGo = (r, d) => {
  if (r.turn) r.turn(d || 1);
  else if (r.acts && r.acts.length) r.acts[0][1](r);
  else if (r.go) r.go(r);
};
// open a page while you play
function uiOpen(id) {
  if (HUD.menu || TALK.on || (BODY.pose && BODY.pose.hold)) return;
  playStop(id);
}
// the tabs of the page that is open (none: it is not one of them)
const uiTabsNow = () =>
  (QUEST.on || PLACE.id !== "berth-row") && UI.tabs.includes(HUD.menu) && HUD.back !== "start" && !BAG.box
    ? UI.tabs.filter(t => MENUS[t])
    : [];
function uiTabGo(d) {
  const t = uiTabsNow(),
    i = t.indexOf(HUD.menu);
  if (i < 0) return false;
  sfx("switch", null, 0.18);
  menuOpen(t[(i + d + t.length) % t.length]);
  return true;
}
// called when a menu opens: its tabs and what stands beside the list
function uiMenu(page) {
  const t = uiTabsNow();
  hudShow(el("mtabs"), t.length > 1);
  hudText(
    el("mtabs"),
    t.map(n => `<button data-tab="${n}" class="${n === HUD.menu ? "on" : ""}">${UI.names[n] || n}</button>`).join(""),
  );
  UI.page = page || null;
  el("start").classList.toggle("page", !!page);
  hudText(el("mhave"), t.length ? uiHave() : "");
  hudShow(el("mhave"), t.length > 0);
  if (page && !page.now.length) hudText(el("mrows"), `<p class="none">${uiVal(page.empty) || "Nothing yet."}</p>`);
  document.documentElement.classList.toggle("inmenu", !!HUD.menu);
  uiHook("menu", page || null);
}
// what you have, for the foot of every page: cells and how you are
const uiHave = () => `<span class="cells"><i></i>${uiCells(QUEST.cells ?? 0)}</span>${uiMeter("hp", FIGHT.max)}`;
const uiCells = n => `<b class="num">${String(n).replace(/\d/g, d => `<u>${d}</u>`)}</b> <s>${n === 1 ? "cell" : "cells"}</s>`;
// what stands beside the chosen row
function uiSide() {
  const r = UI.page && UI.page.now[HUD.sel],
    has = !!r && !!(r.text || r.thing || r.acts);
  hudShow(el("mside"), has);
  if (!has) return void (UI.thing = null);
  hudShow(el("mthing"), !!r.thing);
  if (UI.thing !== r.thing) ((UI.thing = r.thing), (UI.model = r.thing && uiModel(r.thing)));
  hudText(el("mtext"), `<h2>${r.name}</h2><p>${uiVal(r.text, r) || ""}</p>`);
  hudText(
    el("macts"),
    (r.acts || [])
      .map((a, i) => `<button data-a="${i}"><b>${PLAYWITH.now === "touch" ? "" : menuKey(i)}</b>${a[0]}</button>`)
      .join(""),
  );
}
const uiAct = i => {
  const r = UI.page && UI.page.now[HUD.sel],
    a = r && r.acts && r.acts[i];
  if (a) (sfx("switch", null, 0.25), a[1](r));
};
// ---- a thing that turns round: its boxes drawn in big pixels on a small canvas (no light of the world on it: one warm lamp) ----
function uiModel(thing) {
  const m = thing.list ? thing : new Boxes();
  if (!thing.list) thing(m);
  const lo = [9e9, 9e9, 9e9],
    hi = [-9e9, -9e9, -9e9],
    faces = [];
  for (const b of m.list) {
    if (b.a[0] === b.b[0]) continue;
    const t = boxTurn(b),
      mid = [0, 1, 2].map(i => (b.a[i] + b.b[i]) / 2),
      half = [0, 1, 2].map(i => (b.b[i] - b.a[i]) / 2);
    for (let i = 0; i < 3; i++) ((lo[i] = Math.min(lo[i], t.lo[i])), (hi[i] = Math.max(hi[i], t.hi[i])));
    const put = v => (b.quat ? quatPut(b.quat, v) : v);
    for (let ax = 0; ax < 3; ax++)
      for (const s of [-1, 1]) {
        const n = [0, 0, 0],
          u = [0, 0, 0],
          w = [0, 0, 0];
        n[ax] = s;
        u[(ax + 1) % 3] = half[(ax + 1) % 3];
        w[(ax + 2) % 3] = half[(ax + 2) % 3];
        const o = put(n.map((v, i) => v * half[i]));
        faces.push({ o: o.map((v, i) => v + mid[i]), n: put(n), u: put(u), w: put(w), c: b.c, glow: b.glow || 0 });
      }
  }
  const at = lo.map((v, i) => (v + hi[i]) / 2);
  for (const f of faces) for (let i = 0; i < 3; i++) f.o[i] -= at[i];
  return { faces, r: Math.hypot(...lo.map((v, i) => hi[i] - v)) / 2 || 1 };
}
// draw model `m` turned by `a` onto canvas `c`; tip: how far you look down on it
function uiTurn(c, m, a, tip = 0.42) {
  const own = UI_LOOKS[UI.look] && UI_LOOKS[UI.look].turn;
  if (own && own(c, m, a, tip)) return;
  const W = c.width,
    H = c.height,
    g = (c.pen ||= c.getContext("2d")),
    im = (c.im ||= g.createImageData(W, H)),
    z = (c.z ||= new Float32Array(W * H)),
    px = im.data,
    k = (Math.min(W, H) / 2 / m.r) * 0.96,
    ca = Math.cos(a),
    sa = Math.sin(a),
    ct = Math.cos(tip),
    st = Math.sin(tip),
    see = v => {
      const x = v[0] * ca - v[2] * sa,
        q = v[0] * sa + v[2] * ca;
      return [x, v[1] * ct - q * st, q * ct + v[1] * st];
    };
  px.fill(0);
  z.fill(-1e9);
  for (const f of m.faces) {
    const n = see(f.n);
    if (n[2] <= 0.001) continue;
    const o = see(f.o),
      u = see(f.u),
      w = see(f.w),
      det = u[0] * w[1] - u[1] * w[0];
    if (Math.abs(det) < 1e-12) continue;
    const l = f.glow ? 1.25 : 0.34 + Math.max(0, n[0] * -0.45 + n[1] * 0.72 + n[2] * 0.5) * 1.05,
      cold = f.glow ? 0 : Math.max(0, n[0]) * 0.13,
      R = Math.min(255, (f.c[0] * l * 1.06 + cold * 0.3) ** 0.8 * 255),
      G = Math.min(255, (f.c[1] * l * 0.96 + cold * 0.5) ** 0.8 * 255),
      B = Math.min(255, (f.c[2] * l * 0.84 + cold) ** 0.8 * 255),
      ex = (Math.abs(u[0]) + Math.abs(w[0])) * k,
      ey = (Math.abs(u[1]) + Math.abs(w[1])) * k,
      cx = W / 2 + o[0] * k,
      cy = H / 2 - o[1] * k;
    for (let y = Math.max(0, Math.floor(cy - ey)); y <= Math.min(H - 1, cy + ey); y++)
      for (let x = Math.max(0, Math.floor(cx - ex)); x <= Math.min(W - 1, cx + ex); x++) {
        const dx = (x + 0.5 - cx) / k,
          dy = -(y + 0.5 - cy) / k,
          p = (dx * w[1] - dy * w[0]) / det,
          q = (dy * u[0] - dx * u[1]) / det;
        if (p < -1.001 || p > 1.001 || q < -1.001 || q > 1.001) continue;
        const d = o[2] + p * u[2] + q * w[2],
          i = y * W + x;
        if (d <= z[i]) continue;
        z[i] = d;
        px[i * 4] = R;
        px[i * 4 + 1] = G;
        px[i * 4 + 2] = B;
        px[i * 4 + 3] = 255;
      }
  }
  g.putImageData(im, 0, 0);
}
// ---- what you found or lost: a short line at the side, with the thing itself. n: how many ----
function uiFound(name, thing, n = 1, words = "") {
  const e = uiMake(
    "div",
    "found",
    el("finds"),
    `<canvas width="44" height="44"></canvas><span>${words ? `<i>${words}</i>` : ""}${uiRow({ name, count: n })}</span>`,
  );
  if (thing) uiTurn(e.firstChild, uiModel(thing), 0.7);
  else e.firstChild.remove();
  while (el("finds").children.length > 4) el("finds").firstChild.remove();
  setTimeout(() => e.remove(), 4200);
}
// ---- every frame while you play: health, breath, shots, the strip of ways (look 2), where a talk's choices stand (look 1) ----
function uiTick(dt) {
  const f = FIGHT.on && !(typeof HELM === "object" && HELM.on);
  hudShow(el("vital"), f);
  if (f) {
    uiMeterSet(el("vhp"), FIGHT.hp, FIGHT.max);
    uiMeterSet(el("vbr"), FIGHT.breath, FIGHT.most);
    if (UI.breath !== FIGHT.breath) (el("vital").style.setProperty("--breath", (UI.breath = FIGHT.breath) / FIGHT.most), 0);
    const g = GUN.id && gunNow(),
      say = g ? `${g.slot === "hand" ? "" : `<b class="num">${uiDigits(GUN.load[GUN.id] + (g.slot === "throw" ? ARMS.stock[GUN.id] || 0 : 0), g.load > 9 ? 2 : 1)}</b>`}<s>${g.name || GUN.id}</s>` : "";
    hudText(el("vgun"), say);
    el("vital").classList.toggle("low", FIGHT.hp < 2);
  }
  uiHook("tick", dt);
  if (UI.look === 2 || !el("ways").hidden) uiWays();
  if (UI.look === 1 && TALK.on && TALK.person.head) {
    const s = hudSpot(TALK.person.head());
    if (s) uiAt(el("low"), clamp(s[0], innerWidth * 0.3, innerWidth * 0.6), clamp(s[1], innerHeight * 0.2, innerHeight * 0.55));
  }
}
const uiDigits = (n, long) => String(Math.max(0, Math.ceil(n || 0))).padStart(long, "0").replace(/\d/g, d => `<u>${d}</u>`); // prettier-ignore
// tell the style sheet where a point is: --x and --y, in whole pixels, only when they change
function uiAt(e, x, y) {
  x = Math.round(x);
  y = Math.round(y);
  if (Math.abs((e.ux ?? -99) - x) < 2 && Math.abs((e.uy ?? -99) - y) < 2) return;
  e.ux = x;
  e.uy = y;
  e.style.setProperty("--x", x + "px");
  e.style.setProperty("--y", y + "px");
}
// the strip at the top: marks every 15 degrees, the ship's four ways, and where your task is. Its marks and words are drawn once, on two long
// strips (the four ways, and the small marks); after that they are only shoved along and faded to the sides: writing with a shadow took 5 ms a time
const COMPASS = { wide: 1.05, w: 0, big: null, small: null, fades: null, pen: null }; // (wide: radians each side)
function compassMake(c, W, H, k) {
  const long = Math.ceil((W / 2 / COMPASS.wide) * Math.PI * 2),
    sheet = (w, draw) => {
      const s = document.createElement("canvas");
      s.width = w;
      s.height = H;
      draw(s.getContext("2d"));
      return s;
    },
    font = `500 ${13 * k}px ${getComputedStyle(c).fontFamily}`,
    strip = big =>
      sheet(long + W, g => {
        g.textAlign = "center";
        g.font = font;
        g.shadowColor = "#000";
        g.shadowBlur = 4 * k;
        g.fillStyle = "rgb(240 232 216)";
        for (let i = -6; i < 36; i++) {
          if ((i % 6 === 0) !== big) continue;
          const x = Math.round(W / 2 + (i / 24) * long);
          g.fillRect(x, 0, Math.max(1, Math.round(k)), (big ? 13 : i % 3 ? 6 : 9) * k);
          if (big) g.fillText(["Fore", "Starboard", "Aft", "Port"][(i / 6 + 4) % 4], x, 28 * k);
        }
      }),
    fade = most =>
      sheet(W, g => {
        for (let x = 0; x < W; x++) ((g.fillStyle = `rgb(0 0 0 / ${Math.min(1, most * Math.max(0, 1 - ((x + 0.5) / (W / 2) - 1) ** 2))})`), g.fillRect(x, 0, 1, H)); // prettier-ignore
      });
  Object.assign(COMPASS, { w: W, long, big: strip(true), small: strip(false), fades: [fade(1.6), fade(0.9)] });
  COMPASS.pen = sheet(W, () => {}).getContext("2d");
}
function uiWays() {
  const c = el("ways"),
    show = UI.look === 2 && !TALK.on && !(typeof HELM === "object" && HELM.on);
  hudShow(c, show);
  if (!show) return;
  const k = Math.min(2, window.devicePixelRatio || 1),
    W = Math.round(Math.min(560, innerWidth * 0.46) * k),
    H = Math.round(34 * k),
    yaw = USE_CAM.yaw,
    at = questMark(),
    mark = at ? Math.atan2(at[2] - USE_CAM.eye[2], at[0] - USE_CAM.eye[0]) : null,
    turned = Math.round(yaw * 200),
    to = mark === null ? 1e6 : Math.round(mark * 100);
  if (c.width === W && UI.wayYaw === turned && UI.wayTo === to) return;
  UI.wayYaw = turned;
  UI.wayTo = to;
  if (c.width !== W || !COMPASS.big) {
    ((c.width = W), (c.height = H), (c.style.width = W / k + "px"), (c.style.height = H / k + "px"));
    compassMake(c, W, H, k);
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => (COMPASS.big = null)); // (written with the wrong letters: again)
  }
  const g = (c.pen ||= c.getContext("2d")),
    q = COMPASS.pen,
    from = Math.round((((yaw / (Math.PI * 2)) % 1) + 1) % 1 * COMPASS.long); // prettier-ignore
  g.clearRect(0, 0, W, H);
  g.fillStyle = "rgb(240 232 216 / 0.35)";
  g.fillRect(W * 0.06, 0, W * 0.88, k);
  for (let i = 0; i < 2; i++) {
    q.globalCompositeOperation = "copy";
    q.drawImage(i ? COMPASS.small : COMPASS.big, from, 0, W, H, 0, 0, W, H);
    q.globalCompositeOperation = "destination-in";
    q.drawImage(COMPASS.fades[i], 0, 0);
    g.drawImage(q.canvas, 0, 0);
  }
  if (mark === null) return;
  const d = Math.atan2(Math.sin(mark - yaw), Math.cos(mark - yaw)),
    x = clamp(W / 2 + (d / COMPASS.wide) * (W / 2), 7 * k, W - 7 * k);
  g.fillStyle = "#ff9d4a";
  g.shadowColor = "#000";
  g.shadowBlur = 4 * k;
  g.beginPath();
  (g.moveTo(x, 13 * k), g.lineTo(x - 6 * k, 1 * k), g.lineTo(x + 6 * k, 1 * k), g.fill());
  g.shadowBlur = 0;
}
// ---- your eyes, a little: closer to who you talk with; down to your wrist while you read it (look 1) ----
function uiCam(cam, dt) {
  const p = TALK.on && TALK.person,
    near = p && p.head && !$("hud").classList.contains("cards") && !(typeof HELM === "object" && HELM.on),
    go = (v, to, s) => (v < to ? Math.min(to, v + dt * s) : Math.max(to, v - dt * s)),
    tall = innerWidth < innerHeight;
  UI.zoom = go(UI.zoom, near ? 1 : 0, 1.7);
  WRIST.k = go(WRIST.k, WRIST.want() ? 1 : 0, 3.4);
  const k = smooth(UI.zoom);
  if (k > 0) {
    const own = UI_LOOKS[UI.look] && UI_LOOKS[UI.look].cam,
      [close, turn, dip] = own
        ? own[tall ? "tall" : "wide"]
        : tall
          ? [0.9, 0, -0.16]
          : [0, [0.88, 0, 0], [0.72, 0.17, -0.02], [0.8, 0, -0.1]][UI.look];
    cam.fov *= lerp(1, close, k);
    cam.yaw += turn * k * (cam.fov / 0.8);
    cam.pitch += dip * k;
  }
  if (WRIST.k > 0) cam.pitch = lerp(cam.pitch, -0.62, smooth(WRIST.k));
}
// ---- look 1: a slab worn on your left arm, always there. Its lamps are your health; lifted, it is the menu ----
const WRIST = {
  k: 0, list: [], hp: [], br: [], at: 0.142, w: 0.0915, h: 0.057, top: 0.054, far: 0.2025, frames: {},
  // is it lifted: every menu but the first one, when you have an arm free to lift
  want: () => UI.look === 1 && !!HUD.menu && UI.playing && innerWidth > innerHeight && !(BODY.pose && BODY.pose.hold) && !(typeof HELM === "object" && HELM.on) && WRIST.list.length > 0,
}; // prettier-ignore
// its parts, on the left forearm (along x from the elbow, up is y)
function wristBuild(room) {
  const W = WRIST,
    arm = HANDS.arms[-1];
  W.list = [];
  W.hp = [];
  W.br = [];
  if (!arm || !arm.frames.fore) return [];
  const add = name => {
      const m = new Mover("wrist:" + name, room, [0, 0, 0]);
      Object.assign(m, { eye: true, hidden: true, mat: matMove(0, -9, 0), frame: arm.frames.fore, wear: "" });
      W.list.push(m);
      arm.list.push(m);
      return m;
    },
    b = add("slab"),
    x0 = W.at - W.w / 2,
    x1 = W.at + W.w / 2,
    z = W.h / 2,
    t = W.top,
    steel = [0.2, 0.21, 0.24],
    pale = [0.42, 0.38, 0.32],
    dark = [0.05, 0.05, 0.07],
    o = { solid: false, wear: 0.9 };
  b.box(x0 - 0.008, 0.03, -z - 0.006, x1 + 0.008, t - 0.004, z + 0.006, steel, o);
  b.box(x0, t - 0.005, -z, x1, t - 0.002, z, [0.09, 0.05, 0.025], { ...o, wear: 0 });
  for (const s of [-1, 1]) {
    b.box(x0 - 0.012, 0.04, s * (z + 0.001), x1 + 0.012, t + 0.002, s * (z + 0.009), pale, o); // the rails over and under the glass
    for (let i = 0; i < 7; i++)
      b.box(
        x0 + 0.006 + i * 0.01335,
        t + 0.001,
        s * (z + 0.003),
        x0 + 0.01 + i * 0.01335,
        t + 0.0035,
        s * (z + 0.0075),
        i === 3 ? [0.7, 0.3, 0.09] : steel,
        o,
      );
    b.box(W.at - 0.0165, t + 0.001, s * (z + 0.0088), W.at + 0.0165, t - 0.012, s * (z + 0.0125), steel, o);
    b.box(W.at + s * (W.w / 2 + 0.001), 0.03, -z - 0.004, W.at + s * (W.w / 2 + 0.013), t + 0.003, z + 0.004, steel, o);
    b.box(W.at + s * 0.033 - 0.012, -0.042, -0.05, W.at + s * 0.033 + 0.012, 0.034, -0.04, dark, { ...o, kind: "cloth" }); // the straps
    b.box(W.at + s * 0.033 - 0.012, -0.042, 0.04, W.at + s * 0.033 + 0.012, 0.034, 0.05, dark, { ...o, kind: "cloth" });
    b.box(W.at + s * 0.033 - 0.012, -0.05, -0.05, W.at + s * 0.033 + 0.012, -0.04, 0.05, dark, { ...o, kind: "cloth" });
    for (const q of [-1, 1])
      b.box(
        W.at + s * (W.w / 2 + 0.007) - 0.003,
        t + 0.002,
        q * (z - 0.008) - 0.003,
        W.at + s * (W.w / 2 + 0.007) + 0.003,
        t + 0.005,
        q * (z - 0.008) + 0.003,
        dark,
        o,
      ); // bolts
  }
  b.box(x1 + 0.013, 0.036, -0.009, x1 + 0.019, 0.047, 0.009, [0.62, 0.27, 0.08], o); // the knob
  b.box(x1 + 0.002, t + 0.003, 0.006, x1 + 0.011, t + 0.007, 0.024, [0.62, 0.27, 0.08], o);
  for (let i = 0; i < 5; i++) {
    const m = add("hp" + i),
      x = x0 + 0.0098 + i * 0.015;
    m.box(x, t - 0.002, -0.0165, x + 0.0105, t - 0.0008, 0.006, [1, 0.6, 0.2], { solid: false, glow: 0.8 });
    W.hp.push(m);
  }
  for (let i = 0; i < 3; i++) {
    const m = add("br" + i),
      x = x0 + 0.0098 + i * 0.025;
    m.box(x, t - 0.002, 0.012, x + 0.02, t - 0.0008, 0.018, [1, 0.83, 0.5], { solid: false, glow: 0.6 });
    W.br.push(m);
  }
  return W.list;
}
const EYE0 = { p: [0, 0, 0], x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] };
const WRIST_POSE = { curl: [[0.5, 0.7], [0.55, 0.8], [0.6, 0.85], [0.65, 0.9]], thumb: [0.35, 0.4] }; // prettier-ignore
// after the hands are placed: its lamps, and the lift. All in the eye's own axes: x right, y up, z back
function wristPlace(cam) {
  const W = WRIST,
    arm = HANDS.arms[-1];
  if (!W.list.length || !arm) return;
  // (the other looks do without it; and both hands on a gun is no moment to read it)
  const on = UI.look === 1 && (W.k > 0 || !(FIGHT.on && gunNow() && !GRAB.f));
  for (const m of W.list) ((m.wear = on ? "" : "off"), (m.hidden = !on));
  if (!on) return;
  for (let i = 0; i < 5; i++) W.hp[i].wear = !W.k && i < Math.ceil(FIGHT.on ? FIGHT.hp : 5) ? "" : "off";
  for (let i = 0; i < 3; i++) W.br[i].wear = !W.k && i < Math.round(FIGHT.on ? FIGHT.breath : 3) ? "" : "off";
  if (!W.k) return;
  for (const m of [...W.hp, ...W.br]) m.hidden = true;
  const k = smooth(W.k),
    phone = innerHeight < 500,
    size = Math.min((innerHeight * (phone ? 0.86 : 0.64)) / W.h, (innerWidth * 0.84) / W.w), // css pixels to a metre at the glass
    fov = 2 * Math.atan(innerHeight / 2 / size / W.far),
    tilt = (1 - k) * 1.1 + 0.045,
    turn = 0.05 - (1 - k) * 0.5,
    ax = [Math.cos(turn), 0.02, Math.sin(turn)],
    ay = [-Math.sin(turn) * Math.cos(tilt), Math.sin(tilt), Math.cos(turn) * Math.cos(tilt)],
    f = handFrame([0, 0, 0], ax, ay),
    mid = [0, -(1 - k) * 0.24, -W.far];
  cam.fov = lerp(cam.fov, fov, k);
  for (let i = 0; i < 3; i++) f.p[i] = mid[i] - f.x[i] * W.at - f.y[i] * W.top;
  const F = arm.frames;
  frameTo(F.fore, f);
  const palm = handFrame([0, 0, 0], f.x, f.y);
  for (let i = 0; i < 3; i++) palm.p[i] = f.p[i] + f.x[i] * ARM.fore;
  handParts(F, palm, -1, WRIST_POSE.curl, WRIST_POSE.thumb);
  for (const m of arm.list) if (!m.hidden) (F.up && m.frame === F.up ? (m.hidden = true) : handEyeMat(m.frame, EYE0, m.mat)); // prettier-ignore
  // the menu lies on the glass: where its four corners are on the screen
  const px = innerHeight / 2 / Math.tan(cam.fov / 2),
    P = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([a, b]) => {
      const q = [0, 1, 2].map(i => mid[i] + (f.x[i] * a * W.w) / 2 + (f.z[i] * b * W.h) / 2);
      return [innerWidth / 2 - (q[0] * px) / q[2], innerHeight / 2 + (q[1] * px) / q[2]];
    });
  wristLay(P, Math.round(W.w * size), Math.round(W.h * size));
  el("mbox").style.opacity = clamp((W.k - 0.7) / 0.3, 0, 1);
}
// lay the menu (w by h) onto four points of the screen
function wristLay(P, w, h) {
  const [a, b, c, d] = P,
    x1 = b[0] - c[0],
    x2 = d[0] - c[0],
    x3 = a[0] - b[0] + c[0] - d[0],
    y1 = b[1] - c[1],
    y2 = d[1] - c[1],
    y3 = a[1] - b[1] + c[1] - d[1], // prettier-ignore
    det = x1 * y2 - x2 * y1,
    g = (x3 * y2 - x2 * y3) / det,
    q = (x1 * y3 - x3 * y1) / det,
    e = el("mbox"),
    n = v => +v.toFixed(7),
    m = [
      (b[0] - a[0] + g * b[0]) / w,
      (b[1] - a[1] + g * b[1]) / w,
      0,
      g / w,
      (d[0] - a[0] + q * d[0]) / h,
      (d[1] - a[1] + q * d[1]) / h,
      0,
      q / h,
      0,
      0,
      1,
      0,
      a[0],
      a[1],
      0,
      1,
    ];
  if (!WRIST.laid) ((WRIST.laid = true), document.documentElement.classList.add("lifted"));
  if (e.lw !== w || e.lh !== h) ((e.style.width = (e.lw = w) + "px"), (e.style.height = (e.lh = h) + "px"));
  const s = `matrix3d(${m.map(n).join()})`;
  if (e.ls !== s) e.style.transform = e.ls = s;
}
function wristOff() {
  if (!WRIST.laid) return;
  WRIST.laid = false;
  document.documentElement.classList.remove("lifted");
  const e = el("mbox");
  e.style.width = e.style.height = e.style.transform = e.style.opacity = e.ls = "";
  e.lw = e.lh = 0;
}
// ---- which look: #ui=1 to 3 or 7 to 13 in the address, else the setting ----
function uiLook(n) {
  uiHook("off");
  UI.look = n;
  document.documentElement.classList.remove("ui1", "ui2", "ui3", "ui7", "ui8", "ui9", "ui10", "ui11", "ui12", "ui13", "lamps");
  document.documentElement.classList.add("ui" + n);
  if (n >= 10 && n <= 12) document.documentElement.classList.add("ui2", "lamps"); // (the three with lamps stand on the lists)
  wristOff();
  uiHook("on");
  uiAgain();
}
// a shop or the skills open while the look changes: drawn again
function uiAgain() {
  if (TRADE.on) ((TRADE.sig = ""), tradeDraw());
  if (TREE.on) (treeLay(), treeSize(), treePanel());
}
// in a menu the thing beside the list goes on turning
function uiTurning(now) {
  if (!HUD.menu || !UI.model || el("mthing").hidden) return;
  const own = UI.look === 13; // (this one is smooth, and your hand can turn it)
  if (now - UI.spin < (own ? 12 : 40)) return;
  UI.spin = now;
  uiTurn(el("mthing"), UI.model, own ? now / 3600 + PRM.spin : now / 1900, own ? 0.56 : undefined);
}
// ---- the first pages; Gear and Jobs make them again with all there is ----
uiPage("items", {
  tab: "Items",
  title: "What you carry",
  empty: "Your pockets are empty.",
  rows: () => [
    {
      name: "Cells",
      count: QUEST.cells,
      text: "Old power cells. Everybody down here takes them, so they are money.",
      thing: uiCell,
    },
    ...(QUEST.dressed || !QUEST.on
      ? [{ name: "Work coat", note: "On", text: "Orange once. Thick, and it has pockets.", thing: uiCoat }]
      : []),
    { name: "Key to Berth 31", text: "Yours as long as the rent is paid.", thing: uiKey },
  ],
});
uiPage("tasks", {
  tab: "Tasks",
  title: "What you are on",
  empty: "Nobody is waiting for you.",
  rows: () =>
    HUD.line
      ? [{ name: HUD.line, note: "Now", text: "You see the way at the edge of your view after a while.", go: () => playGo() }]
      : [],
});
const uiCell = m => (m.box(-0.05, -0.09, -0.05, 0.05, 0.09, 0.05, [0.3, 0.28, 0.27]), m.box(-0.055, -0.05, -0.055, 0.055, 0.04, 0.055, [1, 0.62, 0.2], { glow: 1 }), m.box(-0.06, 0.04, -0.06, 0.06, 0.065, 0.06, [0.2, 0.2, 0.24]), m.box(-0.06, -0.075, -0.06, 0.06, -0.05, 0.06, [0.2, 0.2, 0.24]), m.box(-0.02, 0.09, -0.02, 0.02, 0.11, 0.02, [0.62, 0.5, 0.3]), [-1, 1].map(s => m.box(s * 0.052, -0.05, -0.012, s * 0.062, 0.04, 0.012, [0.25, 0.25, 0.28]))); // prettier-ignore
const uiKey = m => (m.box(-0.09, -0.012, -0.012, 0.07, 0.012, 0.012, [0.5, 0.46, 0.4]), m.box(-0.16, -0.045, -0.014, -0.08, 0.045, 0.014, [0.75, 0.33, 0.1]), m.box(-0.145, -0.02, -0.016, -0.105, 0.02, 0.016, [0.12, 0.1, 0.1]), [0.02, 0.045, 0.062].map((x, i) => m.box(x, -0.045 + i * 0.008, -0.009, x + 0.012, 0, 0.009, [0.5, 0.46, 0.4]))); // prettier-ignore
const uiCoat = m => {
  const o = [0.6, 0.27, 0.1],
    d = [0.38, 0.17, 0.08];
  m.box(-0.2, -0.3, -0.09, 0.2, 0.22, 0.09, o);
  m.box(-0.015, -0.3, 0.09, 0.015, 0.2, 0.1, [0.16, 0.14, 0.15]);
  m.box(-0.12, 0.2, -0.08, 0.12, 0.27, 0.08, d);
  m.box(-0.205, -0.2, -0.095, 0.205, -0.17, 0.095, [0.85, 0.75, 0.5]);
  for (const s of [-1, 1])
    (m.box(s * 0.2, -0.24, -0.07, s * 0.29, 0.2, 0.07, o, { turn: [0, 0, s * 0.1] }),
      m.box(s * 0.05, -0.14, 0.09, s * 0.16, -0.02, 0.105, d),
      m.box(s * 0.21, -0.28, -0.075, s * 0.32, -0.22, 0.075, d));
};

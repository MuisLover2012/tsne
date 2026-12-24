// ===== look 5: Runner's log. Everything stands in your own notebook. How it looks is css/ui5.css =====
// The paper, its torn edges and the wire are drawn here once, in the same big pixels as the world. A talk is written down as it goes (#logrec);
// in the menus the right page holds the thing as an ink sketch that turns (#logpic), or what there is to say about the row (#logside).
const LOG = { made: false, pen: 0, spun: 0, model: null, thing: null, sel: -1, stroke: null };
const LOG_SVG = "http://www.w3.org/2000/svg";
// a small steady dice: the same paper every time
function logDice(seed) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}
// draw a picture of w by h big pixels and keep it for the style sheet as --name
function logPaint(name, w, h, draw) {
  const c = document.createElement("canvas"),
    g = c.getContext("2d");
  c.width = w * 3;
  c.height = h * 3;
  g.scale(3, 3);
  draw(g, w, h);
  document.documentElement.style.setProperty("--" + name, `url(${c.toDataURL()})`);
}
// paper with its fibres and a faint printed grid; the tile is whole on all sides
function logPaper(name, base, grid) {
  logPaint(name, 120, 120, (g, w, h) => {
    const r = logDice(77);
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = r() < 0.5 ? "rgb(255 255 240 / 0.16)" : "rgb(70 80 60 / 0.055)";
      g.fillRect((r() * w) | 0, (r() * h) | 0, 1 + ((r() * 4) | 0), 1);
    }
    for (let i = 0; i < 26; i++) {
      g.fillStyle = "rgb(60 66 60 / 0.16)";
      g.fillRect((r() * w) | 0, (r() * h) | 0, 1, 1);
    }
    g.fillStyle = grid;
    for (let i = 0; i < 120; i += 10) (g.fillRect(i, 0, 1, h), g.fillRect(0, i, w, 1));
  });
}
// one torn side as a mask: `deep` pixels, torn away towards the outside; side: 0 left, 1 right, 2 top, 3 bottom
function logTear(name, side, seed) {
  const deep = 4,
    long = 90,
    up = side < 2;
  logPaint(name, up ? deep : long, up ? long : deep, g => {
    const r = logDice(seed);
    let d = 1;
    for (let i = 0; i < long; i++) {
      if (r() < 0.36) d = clamp(d + (r() < 0.5 ? -1 : 1), 0, 2);
      if (r() < 0.02) d = 3;
      const a = side % 2 ? 0 : d;
      if (up) g.fillRect(a, i, deep - d, 1);
      else g.fillRect(i, a, 1, deep - d);
    }
  });
}
// all the paper there is
function logStuff() {
  if (LOG.made) return;
  LOG.made = true;
  logPaper("logpaper", "#d9d8c4", "rgb(66 104 110 / 0.13)");
  logPaper("logplain", "#e2e0cd", "rgb(0 0 0 / 0)");
  ["logtl", "logtr", "logtt", "logtb"].forEach((n, i) => logTear(n, i, 31 + i * 17));
  // tape: dull orange, its threads, its ends bitten off
  logPaint("logtape", 60, 12, (g, w, h) => {
    const r = logDice(5);
    g.fillStyle = "#c98645";
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgb(90 34 10 / 0.07)";
    for (let x = 0; x < w; x += 2) g.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
    for (const x of [13, 14, 37]) {
      g.fillStyle = x % 2 ? "rgb(255 232 190 / 0.3)" : "rgb(90 34 10 / 0.2)"; // (where it creased)
      for (let y = 0; y < h; y++) g.fillRect(x + ((y / 4) | 0), y, 1, 1);
    }
    for (let i = 0; i < 9; i++) {
      g.fillStyle = "rgb(70 30 12 / 0.2)";
      g.fillRect((r() * w) | 0, (r() * h) | 0, 1, 1);
    }
  });
  // the wire through the holes
  logPaint("logwire", 16, 11, g => {
    g.fillStyle = "#171b29";
    (g.fillRect(1, 4, 3, 4), g.fillRect(12, 4, 3, 4));
    g.fillStyle = "#4b505c";
    g.fillRect(2, 4, 12, 3);
    g.fillStyle = "#a5a99f";
    (g.fillRect(3, 3, 10, 2), g.fillRect(2, 4, 1, 2));
    g.fillStyle = "#e6e4d4";
    g.fillRect(5, 3, 5, 1);
  });
  // DRIFT, cut as a stencil: thick strokes with bridges, the paint worn off here and there
  logPaint("logdrift", 106, 28, g => {
    const r = logDice(21);
    g.fillStyle = "#000";
    const put = (...all) => all.forEach(q => g.fillRect(...q)),
      cut = (...all) => all.forEach(q => g.clearRect(...q));
    put([0, 0, 15, 28], [15, 1, 3, 26], [18, 3, 2, 22]); // D
    cut([7, 6, 5, 16], [12, 7, 1, 14], [8, 0, 2, 6], [8, 22, 2, 6]);
    put([25, 0, 16, 16], [41, 1, 3, 14], [25, 16, 7, 12], [34, 16, 6, 4], [36, 20, 6, 4], [38, 24, 7, 4]); // R
    cut([32, 6, 5, 4], [33, 0, 2, 6], [32, 16, 2, 12]);
    put([50, 0, 7, 28]); // I
    put([63, 0, 18, 6], [63, 6, 7, 22], [72, 11, 7, 6]); // F
    cut([70, 0, 2, 6]);
    put([85, 0, 21, 6], [92, 8, 7, 20]); // T
    for (let i = 0; i < 24; i++) cut([(r() * 105) | 0, (r() * 28) | 0, 1, 1]);
  });
  // the cover: worn board, scuffed at random
  logPaint("logboard", 120, 120, (g, w, h) => {
    const r = logDice(9);
    g.fillStyle = "#38465a";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = r() < 0.45 ? "rgb(190 200 190 / 0.06)" : "rgb(8 12 26 / 0.12)";
      g.fillRect((r() * w) | 0, (r() * h) | 0, 1 + r() * 4, 1 + r() * 2);
    }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = "rgb(205 208 190 / 0.3)";
      g.fillRect((r() * w) | 0, (r() * h) | 0, 1 + r() * 5, 1);
    }
  });
}
// a loop drawn round something w by h, by a quick hand: it starts on the left, goes over the top and overshoots its own start
function logLoop(w, h, seed) {
  const r = logDice(seed * 97 + 13),
    j = n => (r() - 0.5) * n,
    c = Math.min(h * 0.5, 26), // (how round its corners are: words on more than one line need the room)
    f = (...v) => v.map(n => n.toFixed(1)).join(" ");
  return `M${f(1 + j(3), h * 0.62)}C${f(-2, 4)} ${f(c * 0.4, 2)} ${f(c * 1.4, 1 + j(2))}S${f(w - c * 1.6, -1 + j(3))} ${f(w - c, 2)}S${f(w + 2, h * 0.2)} ${f(w - 1, h * 0.55 + j(3))}S${f(w - c * 0.6, h - 1)} ${f(w - c * 1.5, h + j(2))}S${f(c * 1.7, h + 2)} ${f(c, h - 1)}S${f(-3, h * 0.75)} ${f(1, h * 0.42)}S${f(c * 0.6, 3)} ${f(Math.min(w * 0.3, 90), -2 + j(3))}`;
}
// two quick strokes under something w wide
function logUnder(w, h) {
  return `M0 ${h - 2}Q${(w * 0.5).toFixed(1)} ${h - 6} ${w} ${h - 3}L${(w * 0.2).toFixed(1)} ${h + 2}`;
}
// put a pencil stroke into `host` round (or under) its part `e`
function logStroke(host, e, how, seed) {
  const w = Math.min(e.offsetWidth, host.offsetWidth - e.offsetLeft) + 20, // (offsets: they hold while the page swings in, turned)
    h = e.offsetHeight + (how === "loop" ? 6 : 0),
    s = document.createElementNS(LOG_SVG, "svg"),
    p = document.createElementNS(LOG_SVG, "path");
  s.setAttribute("class", "logstroke");
  s.setAttribute("width", w);
  s.setAttribute("height", h);
  s.style.left = e.offsetLeft - 11 + "px";
  s.style.top = e.offsetTop - (how === "loop" ? 3 : 0) + "px";
  p.setAttribute("pathLength", 1);
  p.setAttribute("d", how === "loop" ? logLoop(w, h, seed + 1) : logUnder(w, h));
  s.appendChild(p);
  host.appendChild(s);
  return s;
}
// ---- the talk, written down ----
// one more line in the record
function logLine(name, text, mine) {
  if (el("hud").classList.contains("cards")) return;
  if (name) hudText(LOG.head, `<b>${uiEsc(name)}</b>`);
  uiMake("p", mine ? "me" : "they", LOG.rec, `<span>${text}</span>`);
  while (LOG.rec.children.length > 24) LOG.rec.firstChild.remove();
  LOG.rec.scrollTop = 1e6;
}
// the choices stand there: each gets its pencil loop, the one of your background its badge
function logChoices(opts) {
  if (el("hud").classList.contains("cards")) return;
  const all = el("opts").children;
  el("opts").classList.toggle("many", opts.length > 6);
  opts.forEach((o, i) => {
    const b = all[i],
      tag = b.querySelector(".tag");
    b.classList.toggle("mine", !!tag);
    b.classList.toggle("short", !tag && o[0].length < 23);
    if (tag && !b.querySelector("canvas")) {
      const c = document.createElement("canvas");
      c.width = c.height = 40;
      logBadge(c, tag.textContent);
      b.prepend(c);
    }
  });
  // however full the page is, his last words stay whole
  LOG.rec.style.minHeight = LOG.rec.lastChild ? LOG.rec.lastChild.offsetHeight + 12 + "px" : "";
  logLoops();
  LOG.rec.scrollTop = 1e6;
}
// measure the choices once and lay a loop round each (only the chosen one's shows)
function logLoops() {
  for (const s of el("opts").querySelectorAll(".logstroke")) s.remove();
  if (!TALK.on || !TALK.ready || el("hud").classList.contains("cards")) return;
  [...el("opts").children].forEach((b, i) => logStroke(b, b.querySelector("span"), "loop", i));
}
// every frame: when another choice is taken up and the page is too full for all, it comes into view
function logTick() {
  if (!TALK.on || !TALK.ready || LOG.sel === HUD.sel) return;
  LOG.sel = HUD.sel;
  const b = el("opts").children[HUD.sel];
  if (b && el("talk").scrollHeight > el("talk").clientHeight + 2) b.scrollIntoView({ block: "nearest" });
}
// the picture on the badge: something of the work you came from
function logBadge(c, tag) {
  const of = { hauler: "hook", fallen: "ring", guard: "guardcap", thief: "pick", choir: "singer", tinker: "coil" },
    id = Object.keys(of).find(k => BACKGROUNDS[k] && BACKGROUNDS[k].name === tag),
    t = THINGS[of[id]] || THINGS.eye;
  if (t) uiTurn(c, uiModel(t.make), 0.6, 0.35);
}
// the talk is over: a clean page
function logTalkOff() {
  LOG.rec.textContent = "";
}
// ---- the menus ----
// words for the right page, by which menu it is
function logBeside() {
  const m = HUD.menu,
    i = HUD.sel;
  if (m === "set" && SETTINGS[i]) {
    const [n, k, c] = SETTINGS[i];
    return `<h2>${n}</h2><div class="form">${c.map((o, j) => `<button data-set="${j}" class="${o[1] === SET[k] ? "on" : ""}"><i></i><span>${o[0]}</span></button>`).join("")}</div>`;
  }
  if (m === "skills" && Object.keys(WAYS)[i]) {
    const W = WAYS[Object.keys(WAYS)[i]];
    return `<h2>${W.name}</h2><p class="typed">${W.gun}</p><ul>${W.skills.map(s => `<li class="${skill(s.id) ? "got" : ""}">${s.name}<small>${s.say}</small></li>`).join("")}</ul>`;
  }
  if (m === "way" && WAYS[SKILLED.way].skills[i]) {
    const s = WAYS[SKILLED.way].skills[i],
      key = KEYSAY[s.id];
    return `<h2>${s.name}</h2><p>${s.say}</p>${key ? `<p class="keyed"><b>${key[PLAYWITH.now] || key.keys}</b></p>` : ""}`;
  }
  if (m === "parts" && PARTS[i])
    return `<h2>${PARTS[i][0]}</h2><ul class="typed">${PARTS[i][2]
      .split(" · ")
      .map(w => `<li>${w}</li>`)
      .join("")}</ul>`;
  if (m === "pause")
    return `<b class="sten" aria-label="DRIFT"></b>${HUD.line ? `<p class="slip">${HUD.line}</p>` : ""}<ul class="typed">${el("mfoot").textContent.split(" · ").filter(Boolean).map(w => `<li>${w}</li>`).join("")}</ul>`; // prettier-ignore
  return "";
}
// another row is chosen: its pencil stroke, its sketch, its words
function logMark() {
  const row = el("mrows").children[HUD.sel],
    m = el("start"),
    r = UI.page && UI.page.now[HUD.sel],
    beside = UI.page ? "" : logBeside();
  if (TREE.on) return hudShow(LOG.side, false);
  if (UI.page) UI.page.now.forEach((q, i) => el("mrows").children[i].classList.toggle("off", !!q.off)); // (what is over is crossed out)
  if (LOG.stroke) LOG.stroke.remove();
  LOG.stroke = null;
  hudText(LOG.words, beside);
  hudShow(LOG.side, !!beside);
  m.classList.toggle("logone", !UI.page && !beside);
  if (row && row.tagName === "BUTTON") {
    const at = row.querySelector(".n, span") || logWords(row);
    LOG.stroke = logStroke(row, at, HUD.menu === "tasks" || HUD.menu === "you" ? "under" : "loop", HUD.sel);
  }
  hudShow(LOG.pic, !!(r && r.thing));
  logShow((r && r.thing) || (beside && logAid()), r && r.thing ? LOG.pic : LOG.aid);
}
// a thing (or none) is sketched on canvas `out` from now on
function logShow(thing, out) {
  hudShow(LOG.aid, !!thing && out === LOG.aid);
  LOG.out = out;
  if (!thing) return void (LOG.thing = LOG.model = null);
  if (LOG.thing !== thing) ((LOG.thing = thing), (LOG.model = uiModel(thing)));
  LOG.calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  logSketch(performance.now());
  if (!LOG.pen) LOG.pen = requestAnimationFrame(logSpin);
}
// a small sketch in the corner of a page that has only words: something that goes with the row
function logAid() {
  const id = HUD.menu === "set" ? { pic: "eye", bright: "lampstick", vol: "singer", look: "figure", flip: "valve", text: "letter", ui: "tape", bob: "guardcap" }[(SETTINGS[HUD.sel] || [])[1]]
    : HUD.menu === "parts" ? { well: "lampstick", bar: "grog", arena: "hook", flight: "coil", docks: "crate", ship: "valve" }[(PARTS[HUD.sel] || [])[1]]
    : ""; // prettier-ignore
  return id && THINGS[id] ? THINGS[id].make : HUD.menu === "pause" ? uiKey : null;
}
// the plain words of a row (a setting's name), put in a piece of their own so that they can be measured
function logWords(row) {
  const e = document.createElement("span"),
    t = row.firstChild;
  if (!t) return row;
  row.insertBefore(e, t);
  e.appendChild(t);
  return e;
}
// the sketch turns while a menu shows one: twelve drawings a second, as by hand
function logSpin(now) {
  LOG.pen = 0;
  if (!(HUD.menu || SHOPPING.on) || !LOG.model || UI.look !== 5) return;
  if (now - LOG.spun > 83) logSketch(now);
  LOG.pen = requestAnimationFrame(logSpin);
}
// a new drawing of the thing that stands on the page now
function logSketch(now) {
  LOG.spun = now;
  logInk(LOG.raw, LOG.out, LOG.model, LOG.calm ? 0.7 : now / 2600);
}
// draw a model, then go over it with ink: its outline, its edges, lines where it is dark, and a thin wash of its own colours
function logInk(c, out, model, angle) {
  const W = c.width,
    H = c.height;
  uiTurn(c, model, angle);
  const a = c.im.data,
    z = c.z,
    g = (out.pen ||= out.getContext("2d")),
    im = (out.im ||= g.createImageData(W, H)),
    o = im.data,
    far = model.r * 0.07;
  o.fill(0);
  for (let y = 1; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const i = y * W + x,
        p = i * 4,
        on = a[p + 3],
        r = p + 4,
        d = p + W * 4;
      let ink = 0;
      if (on !== a[r + 3] || on !== a[d + 3] || (on && (!a[p - 1] || !a[p - W * 4 + 3]))) ink = 1;
      else if (on) {
        const l = a[p] * 0.4 + a[p + 1] * 0.45 + a[p + 2] * 0.15,
          lr = a[r] * 0.4 + a[r + 1] * 0.45 + a[r + 2] * 0.15,
          ld = a[d] * 0.4 + a[d + 1] * 0.45 + a[d + 2] * 0.15;
        if (Math.abs(z[i] - z[i + 1]) > far || Math.abs(z[i] - z[i + W]) > far || Math.abs(l - lr) > 13 || Math.abs(l - ld) > 13)
          ink = 0.88;
        else if (l < 95 && (x + y) % 4 === 0) ink = 0.6;
        else if (l < 60 && (x - y + H) % 4 === 0) ink = 0.55;
        else if (l < 135 && (x + y) % 8 === 0) ink = 0.42;
      }
      if (!on && !ink) continue;
      // the wash lies lighter than the thing is, so that the ink reads
      const wash = 0.62;
      o[p] = ink ? 27 : 235 - (235 - a[p]) * 0.72;
      o[p + 1] = ink ? 34 : 232 - (232 - a[p + 1]) * 0.72;
      o[p + 2] = ink ? 51 : 214 - (214 - a[p + 2]) * 0.72;
      o[p + 3] = 255 * (ink || wash);
    }
  g.putImageData(im, 0, 0);
}
// a value on the form is pressed
function logSet(e) {
  const b = e.target.closest("[data-set]"),
    s = SETTINGS[HUD.sel];
  if (!b || !s || HUD.menu !== "set") return;
  sfx("switch", null, 0.25);
  SET[s[1]] = s[2][+b.dataset.set][1];
  settingsApply();
  saveSettings();
  menuOpen("set", 1);
}
// a mouse over a choice chooses it, as in the menus
function logOver(e) {
  const b = e.target.closest("button");
  if (UI.look !== 5 || !b || e.pointerType === "touch" || !TALK.ready || +b.dataset.i === HUD.sel) return;
  HUD.sel = +b.dataset.i;
  talkMark();
}
// the window has another size: the pencil goes round again
function logSize() {
  if (UI.look !== 5) return;
  logLoops();
  if (HUD.menu) logMark();
}
// the look is chosen: its paper, and its own parts of the page
function logOn() {
  logStuff();
  LOG.head = uiMake("div", "logown");
  LOG.head.id = "loghead";
  LOG.rec = uiMake("div", "logown");
  LOG.rec.id = "logrec";
  el("low").prepend(LOG.head, LOG.rec);
  LOG.pic = uiMake("canvas", "logown");
  LOG.pic.id = "logpic";
  LOG.raw = document.createElement("canvas");
  LOG.pic.width = LOG.pic.height = LOG.raw.width = LOG.raw.height = 150;
  el("mside").prepend(LOG.pic);
  LOG.side = uiMake("div", "logown", el("mbox"));
  LOG.side.id = "logside";
  LOG.words = uiMake("div", "", LOG.side);
  LOG.aid = uiMake("canvas", "", LOG.side);
  LOG.aid.width = LOG.aid.height = 150;
  LOG.side.addEventListener("click", logSet);
  uiMake("div", "logown", el("mbox")).id = "logbind";
  el("opts").addEventListener("pointermove", logOver);
  addEventListener("resize", logSize);
  document.fonts.load("20px LogHand").then(logSize, () => 0);
  document.fonts.load("20px LogType");
  // (chosen in the middle of a talk or a menu: write down what stands there)
  if (TALK.on && TALK.node && TALK.person.name) {
    for (let i = 0; i <= TALK.page; i++) logLine(TALK.person.name, TALK.node.say[i], false);
    if (TALK.ready) logChoices(TALK.opts);
  }
  if (HUD.menu) logMark();
}
// another look is chosen: nothing of this one stays
function logOff() {
  cancelAnimationFrame(LOG.pen);
  LOG.pen = 0;
  LOG.thing = LOG.model = LOG.stroke = null;
  removeEventListener("resize", logSize);
  el("opts").removeEventListener("pointermove", logOver);
  for (const e of document.querySelectorAll(".logown, .logstroke, #opts button > canvas")) e.remove();
  el("start").classList.remove("logone");
}
// ---- the shop: a bill on a clipboard that you both write on. Red is his pencil, blue is yours ----
// a small ink drawing of a thing
function logSmall(into, thing, size) {
  const c = uiMake("canvas", "", null),
    raw = document.createElement("canvas");
  c.width = c.height = raw.width = raw.height = size;
  logInk(raw, c, uiModel(thing), 0.7);
  into.prepend(c);
}
// start a short movement again
function logKick(e, how) {
  e.classList.remove(how);
  void e.offsetWidth;
  e.classList.add(how);
}
// everything of the shop that stays: the sheets, and the thing on each
function logShopOpen(box, S) {
  const keyed = PLAYWITH.now === "touch" ? "" : "keyed",
    b = (say, cls, words) => `<button class="${cls}" data-do="${say}">${words}</button>`;
  box.innerHTML = `<div class="lfold ${keyed}"><div class="lstock logsheet"></div>
    <div class="lkeep logsheet"><b>${S.name}</b><em>${S.mood || ""}</em><div class="lpen"><u></u><span></span><q></q></div></div>
    <div class="lsays logsheet"><p></p></div>
    <div class="lways"></div>
    <div class="lbill"><div class="lsheet logsheet"></div><div class="lclip"></div>
      <div class="lthing"><canvas width="150" height="150"></canvas><div></div></div>
      <div class="lsums"><div class="he"></div><div class="you"></div></div>
      <div class="lrule"><i class="lay"></i><i class="mine"></i><i class="his"></i><span></span></div>
      <div class="lbid">${b("offer:-1", "step", "&minus;")}${b("name", "say", "")}${b("offer:1", "step", "+")}</div>
      <div class="lpay"></div><div class="lstamp">SOLD</div></div>
    <div class="lpurse logsheet"><div class="lcells"></div><div class="lyours"></div></div>
    ${b("leave", "lleave", (keyed ? "<kbd>Esc</kbd>" : "") + "Leave")}</div>`;
  const q = s => box.querySelector(s);
  LOG.shop = { box, q, patience: S.patience, spans: 0 };
  S.goods.forEach((g, i) => {
    g.logHis = [g.first];
    g.logMine = [];
    const e = uiMake("button", "", q(".lstock"));
    e.dataset.do = "pick:" + i;
    e.innerHTML = `<span><b>${g.name}</b><em>${g.note || ""}</em></span><strong></strong>`;
    logSmall(e, g.thing, 48);
  });
  S.yours.forEach((y, i) => {
    const e = uiMake("button", "", q(".lyours"));
    e.dataset.do = "add:" + i;
    e.innerHTML = `<span>${y.name}</span><b>+${y.worth}</b>`;
    logSmall(e, y.thing, 40);
  });
  q(".lpen span").innerHTML = "<i></i>".repeat(S.full);
  q(".lrule").addEventListener("pointerdown", logDrag);
  q(".lbid").addEventListener("pointerdown", logHold);
}
// draw the shop as it stands, and move what has changed
function logShop(box, S, what) {
  if (what === "open" || !LOG.shop || LOG.shop.box !== box || !box.firstChild) logShopOpen(box, S);
  const L = LOG.shop,
    q = L.q,
    g = shopGood(),
    laid = shopAdded(),
    all = S.offer + laid,
    due = shopDue(),
    shut = S.over === "enough",
    bid = what === "offer" && S.patience < L.patience,
    keys = PLAYWITH.now !== "touch",
    end = Math.max(Math.ceil(g.first * 1.25), 2); // (his side of the measure is there from the start)
  if (bid || (what === "sold" && S.paid)) g.logMine.push(what === "sold" ? S.paid + (g.logLaid || 0) : all);
  g.logLaid = laid;
  if (g.logHis[g.logHis.length - 1] !== g.ask) (g.logHis.push(g.ask), logKick(q(".he"), "fresh"));
  // what lies on his shelf
  S.goods.forEach((o, i) => {
    const e = q(".lstock").children[i];
    e.className = (i === S.sel ? "on" : "") + (o.gone ? " gone" : "");
    hudText(e.lastChild, o.gone ? "Sold" : (o.ask < o.first ? `<s>${o.first}</s>` : "") + o.ask);
  });
  if (what === "pick" || what === "open") q(".lstock").children[S.sel].scrollIntoView({ block: "nearest", inline: "nearest" });
  // him: his patience is a pencil, a piece shorter each time
  const pen = q(".lpen");
  [...pen.querySelector("span").children].forEach((e, i) => e.classList.toggle("used", i >= S.patience));
  pen.classList.toggle("last", S.patience === 1);
  pen.classList.toggle("snap", shut);
  if (S.patience < L.patience) logKick(pen, "cut");
  L.patience = S.patience;
  if (q(".lsays p").words !== S.says) logKick(q(".lsays"), "fresh");
  hudText(q(".lsays p"), S.says);
  // your words
  hudText(
    q(".lways"),
    S.ways
      .map((w, i) => {
        const used = S.wayUsed[i],
          off = w.shut || used || shut || g.gone;
        return `<button data-do="way:${i}" class="logsheet${w.tag ? " tagged" : ""}${w.shut ? " locked" : ""}${used ? " used" : ""}${off ? " off" : ""}">${keys ? `<kbd>${i + 1}</kbd>` : ""}<span>${w.tag ? `<em>${w.tag}</em>` : ""}<b>${w.words}</b><small>${w.shut || w.hint || ""}</small></span>${w.shut ? "" : `<strong><u>${used ? "" : "&minus;"}${used ? "Said" : w.less || 0}</u>${"<i></i>".repeat(w.tired || 0)}</strong>`}</button>`;
      })
      .join(""),
  );
  // the bill
  hudText(q(".lthing div"), `<h2>${g.name}</h2><p>${g.text || ""}</p>`);
  const column = (who, list, now) => `<i>${who}</i><p>${list.map(n => `<s>${n}</s>`).join("")}</p><b>${now}</b>`;
  hudText(q(".he"), column(S.name, g.logHis.slice(0, -1).slice(-3), g.ask));
  hudText(
    q(".you"),
    column("You", (bid || g.gone ? g.logMine.slice(0, -1) : g.logMine).slice(-3), g.gone ? g.logMine[g.logMine.length - 1] : all),
  );
  const r = q(".lrule");
  r.style.setProperty("--lay", clamp(laid / end, 0, 1));
  r.style.setProperty("--mine", clamp(all / end, 0, 1));
  r.style.setProperty("--his", clamp(g.ask / end, 0, 1));
  r.style.setProperty("--n", end);
  hudText(r.lastChild, g.gone || all >= g.ask ? "" : `${g.ask - all} apart`);
  hudText(q(".say"), `${keys ? "<kbd>Enter</kbd>" : ""}Offer ${S.offer}`);
  q(".lbid").classList.toggle("off", !!g.gone || shut);
  hudText(
    q(".lpay"),
    `<button data-do="buy" class="${S.cells < due || g.gone ? "off" : ""}">${keys ? "<kbd>B</kbd>" : ""}Pay ${due}${S.cells < due && !g.gone ? `<small>${due - S.cells} short</small>` : ""}</button>`,
  );
  q(".lbill").classList.toggle("sold", !!g.gone);
  // your side of the counter: cells as they lie there, the ones you offer pushed forward
  const many = Math.min(S.cells, 40);
  hudText(q(".lcells"), `<b>${S.cells}</b><span>${"<i></i>".repeat(many)}</span>`);
  [...q(".lcells span").children].forEach((e, i) => e.classList.toggle("out", !g.gone && i < S.offer));
  S.yours.forEach((y, i) => (q(".lyours").children[i].className = (S.added[i] ? "on" : "") + (y.gone ? " gone" : "")));
  if (what === "open" || what === "pick") (logShow(g.thing, q(".lthing canvas")), logKick(q(".lthing"), "fresh"));
  if (what === "sold") logKick(q(".lbill"), "stamped");
  if (what === "no") logKick(q(".lbill"), "nope");
  if (what === "enough") logKick(q(".lsays"), "loud");
  q(".lsays").classList.toggle("shut", shut);
}
// drag along the measure: that is what you offer
function logDrag(e) {
  const r = e.currentTarget,
    go = e => {
      const S = SHOPPING.on;
      if (!S || S.over === "enough" || shopGood().gone) return;
      const a = r.getBoundingClientRect(),
        want = Math.round(clamp((e.clientX - a.left) / a.width, 0, 1) * +r.style.getPropertyValue("--n")) - shopAdded();
      if (want !== S.offer) shopOffer1(want - S.offer);
    },
    end = () => (
      r.removeEventListener("pointermove", go),
      r.removeEventListener("pointerup", end),
      r.removeEventListener("pointercancel", end)
    );
  r.setPointerCapture(e.pointerId);
  r.addEventListener("pointermove", go);
  r.addEventListener("pointerup", end);
  r.addEventListener("pointercancel", end);
  go(e);
}
// hold - or + and it goes on
function logHold(e) {
  const b = e.target.closest(".step");
  if (!b) return;
  const d = b.dataset.do === "offer:1" ? 1 : -1;
  let t = setTimeout(function again() {
    if (!SHOPPING.on) return;
    shopOffer1(d);
    t = setTimeout(again, 75);
  }, 380);
  const end = () => (clearTimeout(t), removeEventListener("pointerup", end), removeEventListener("pointercancel", end));
  addEventListener("pointerup", end);
  addEventListener("pointercancel", end);
}
// ---- the tree: a map of roads you drew yourself, from a thin pencil line to a wide inked road ----
const LOG_INK = {
  runner: "#cf7b34",
  rammer: "#b8412c",
  steamer: "#5b8a62",
  slow: "#33689c",
  breacher: "#b08c26",
  talker: "#875179",
};
// small signs, one for each skill, on a sheet of 24 by 24
const LOG_SIGN = {
  wallkick: "M4 2V22M4 14L11 10M11 10L16 14L20 9M16 14V20M12 6H12.1", slideload: "M3 19H21M5 15L13 14L18 8M9 6A5 5 0 1 1 5 10M5 5V10H9",
  wallrun: "M3 4H21M5 9L10 12L15 8L20 11M10 12L8 18M15 8L17 16M2 21H12", shadow: "M8 21V14L5 10L8 6M15 21V14L12 10L15 6L19 10M8 3H8.1M15 3H15.1",
  borrowed: "M6 2H18M6 22H18M7 2C7 10 17 14 17 22M17 2C17 10 7 14 7 22", ram: "M6 3V14H13L20 17V20H6ZM2 7H4M1 12H4",
  drop: "M12 2V13M7 9L12 14L17 9M3 20L7 17M21 20L17 17M12 21V17", throw: "M6 3H18V21H6ZM15 12H15.1M1 8H4M1 14H4",
  bowl: "M3 17A4 4 0 1 0 11 17A4 4 0 1 0 3 17M12 12L21 4M15 4H21V10", quake: "M2 15H8L10 11L13 19L15 15H22M6 9V4M12 7V2M18 9V4",
  silent: "M5 15C5 6 11 4 12 9C13 15 10 20 7 20C5 20 5 18 5 15M16 12H20M15 17H21M17 7H20", cloud: "M6 18A4 4 0 0 1 6 10A6 6 0 0 1 17 9A4.5 4.5 0 0 1 18 18Z",
  pipes: "M2 8H12V20M2 13H7V20M16 10C14 7 18 6 16 3M20 11C18 8 22 7 20 4", coat: "M8 3L3 8L6 11V21H18V11L21 8L16 3L12 7ZM12 7V21",
  above: "M2 4H22M9 4V9L12 13L15 9V4M12 13V18M8 21L12 17L16 21", breath: "M2 12C6 5 18 5 22 12C18 19 6 19 2 12M9 12A3 3 0 1 0 15 12A3 3 0 1 0 9 12",
  turn: "M3 6H15A5 5 0 0 1 15 17H5M9 12L4 17L9 22", through: "M12 2V8M12 16V22M2 12H21M16 7L21 12L16 17", hang: "M12 9V15M8 21L12 15L16 21M5 11L12 10L19 11M12 5H12.1M4 2V5M20 2V5",
  mark2: "M3 8A4 4 0 1 0 11 8A4 4 0 1 0 3 8M13 16A4 4 0 1 0 21 16A4 4 0 1 0 13 16M7 8H7.1M17 16H17.1", door: "M5 3H17V21H5ZM5 9H17M2 6V18M20 8L23 5M20 16L23 19M21 12H23",
  skittle: "M4 21L7 9A2 2 0 1 1 9 9L10 21ZM13 19L18 10A2 2 0 1 1 20 12L18 21Z", plant: "M6 3H18V15H6ZM8 15L4 21M16 15L20 21M12 3V15", catch: "M4 3C4 14 8 20 12 21C16 20 20 14 20 3M8 8L12 12L16 8M12 12V4",
  walk: "M4 4V18H9V4ZM14 7H14.1M14 10V16L12 21M14 16L16 21M20 8H20.1M20 11V16L19 21M20 16L22 21", ear: "M8 20C4 14 5 4 12 4C19 4 19 12 15 14C12 16 14 20 10 21M9 10C9 7 14 7 14 10L11 13",
  price: "M3 12L12 3H21V12L12 21ZM17 7H17.1M9 12L13 16", lie: "M4 4H20V12C20 18 15 21 12 21C9 21 4 18 4 12ZM8 9H10M14 9H16M9 15H15", debt: "M4 3H20V21L16 18L12 21L8 18L4 21ZM8 8H16M8 12H14", fear: "M12 3V14M12 19V20M3 21L12 1L21 21Z",
}; // prettier-ignore
// one of the little people in the big pictures: head, body and limbs from a middle, in ink
const logMan = (x, y, limbs, k = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})"><path d="M0 -4V13${limbs}"/><circle cx="0" cy="-11" r="6.5"/></g>`;
// the big picture at the end of each road, on a sheet of 150 by 96; class "c" gets the road's colour
const LOG_TOP = {
  storm: `<path class="c" d="M88 2L58 44H79L62 94L118 36H92L108 2Z"/>${logMan(30, 44, "L-12 26M0 13L14 22L10 34M0 1L-14 8M0 1L13 -5", 0.8)}${logMan(54, 46, "L-12 26M0 13L14 22L10 34M0 1L-14 8M0 1L13 -5", 0.95)}${logMan(104, 46, "L-16 24L-26 20M0 13L15 22L10 36M0 1L-15 9M0 1L16 -7", 1.2)}<path d="M4 30H18M2 50H14M6 70H20M126 26L146 18M130 50H148M126 72L144 80"/>`,
  ride: `<path class="c" d="M75 44C62 60 42 62 34 82C48 74 50 92 62 80C66 96 84 96 88 80C100 92 102 74 116 82C108 62 88 60 75 44Z"/>${logMan(75, 24, "L-13 25M0 13L13 25M0 1L-19 9M0 1L18 10", 1.15)}<path d="M56 34L48 46H62ZM12 90H40M110 90H140M20 66L30 74M130 66L120 74M24 40V52M126 40V52"/>`,
  next: `<path class="c" d="M4 70C30 20 60 90 84 40S130 20 146 30L144 40C120 34 104 56 92 66S36 60 6 84Z"/>${logMan(22, 66, "L-18 12M0 13L10 22M0 1L-16 -4", 0.8)}${logMan(60, 58, "L-14 18M0 13L14 16M0 1L-12 -10M0 1L14 -8", 0.9)}<path d="M108 14C122 4 134 14 134 28L142 80H98L106 28C105 22 106 18 108 14Z"/><path d="M114 24H119M125 24H130M98 50L80 44"/>`,
  still: `<circle class="c" cx="75" cy="48" r="43"/><circle cx="75" cy="48" r="31"/><path d="M75 0V26M75 70V96M20 48H52M98 48H130"/><path d="M75 48L64 34M75 48H86"/><path d="M8 20H26L31 24L26 28H8ZM4 68H22L27 72L22 76H4ZM118 16H138L143 20L138 24H118Z"/>`,
  ship: `<path class="c" d="M50 4L70 12L98 2L112 24L136 34L122 54L134 78L104 82L84 94L62 84L36 92L42 66L22 50L42 34Z"/><path d="M2 4H40M2 24H30M2 48H18M2 72H28M2 94H42M112 4H148M130 24H148M134 54H148M138 78H148M18 4V24M12 48V72M138 4V24"/><path d="M62 22H92V72H62ZM62 36H92"/>${logMan(104, 46, "L-4 34M0 13L14 32M0 1L-12 8", 1)}<path d="M50 24L38 14M48 46H34M52 68L40 78"/>`,
  turncoat: `<path class="c" d="M75 78C36 54 44 22 62 22C70 22 75 30 75 34C75 30 80 22 88 22C106 22 114 54 75 78Z"/>${logMan(24, 48, "L-9 28M0 13L9 28M0 1L20 6", 1.2)}${logMan(126, 48, "L-9 28M0 13L9 28M0 1L-20 6", 1.2)}<path d="M34 6H60V16H46L38 23V16H34ZM40 11H54M66 48L73 56L86 40"/>`,
};
// one road, drawn into its column: `W` by `H` pixels
function logRoad(way, W, H, news) {
  const ink = LOG_INK[way.id] || "#33689c",
    top = way.steps.length - 1,
    r = logDice(way.id.length * 131 + way.name.charCodeAt(0)),
    wob = n => (r() - 0.5) * n,
    low = innerHeight < 500, // (a phone on its side: the names stand beside the signs)
    big = Math.min(W, 176, innerHeight * 0.21) * 0.7 + 28, // (the big picture and its name)
    y0 = H - (low ? 28 : 62),
    y2 = big + (low ? 34 : 44),
    y = s => (s === top ? big / 2 + 7 : y0 - ((y0 - y2) * s) / (top - 1)),
    at = (s, k) => [way.steps[s].length > 1 ? W * (low ? (k ? 0.62 : 0.12) : k ? 0.76 : 0.24) : W / 2, y(s)],
    line = (a, b) =>
      `M${a[0].toFixed(1)} ${a[1].toFixed(1)}C${(a[0] + wob(9)).toFixed(1)} ${(a[1] - (a[1] - b[1]) * 0.55).toFixed(1)} ${(b[0] + wob(9)).toFixed(1)} ${(b[1] + (a[1] - b[1]) * 0.5).toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`,
    roads = [],
    nodes = [];
  for (let s = 0; s <= top; s++)
    way.steps[s].forEach((k, i) => {
      const st = treeState(k.id),
        p = at(s, i),
        sel = k.id === TREE.at ? " at" : "",
        fresh = news === k.id ? " new" : "";
      if (s)
        way.steps[s - 1].forEach((o, j) => {
          const was = treeState(o.id),
            d = line(at(s - 1, j), p),
            on = st === "got" && was === "got";
          if (was === "shut" || (st === "shut" && was !== "got")) return;
          if (on)
            roads.push(
              `<path class="bed${fresh}" pathLength="1" d="${d}" style="stroke-width:${7 + s * 4}"/><path class="paint${fresh}" pathLength="1" d="${d}" style="stroke-width:${3 + s * 4}"/>`,
            );
          else roads.push(`<path class="${st === "shut" ? "dead" : was === "got" ? "open" : "guess"}" d="${d}"/>`);
        });
      const art =
        s === top
          ? `<svg viewBox="0 0 150 96">${LOG_TOP[k.id] || ""}</svg>`
          : `<svg viewBox="0 0 24 24"><path d="${LOG_SIGN[k.id] || "M4 12H20M12 4V20"}"/></svg>`;
      nodes.push(
        `<button data-do="look:${k.id}" class="n${s} ${s === top ? "top " : ""}${st}${sel}${fresh}" style="left:${p[0].toFixed(1)}px;top:${p[1].toFixed(1)}px"><i>${art}</i><span>${k.name}</span></button>`,
      );
      if (i) nodes.push(`<em class="or" style="top:${p[1].toFixed(1)}px">or</em>`);
    });
  return `<svg class="roads" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${roads.join("")}</svg>${nodes.join("")}`;
}
// the whole map, and the note about the skill you look at
function logTree(box, T, what) {
  if (!box.firstChild) {
    box.innerHTML = `<div class="tpick"></div><div class="tmap">${T.ways.map(w => `<section style="--c:${LOG_INK[w.id] || "#33689c"}"><div class="troad"></div><h3>${w.name}<small>${w.gun}</small></h3></section>`).join("")}</div><div class="tnote"></div><div class="tdo"></div>`;
  }
  const f = treeFind(T.at),
    [pick, map, note, act] = box.children,
    st = treeState(T.at),
    keys = PLAYWITH.now !== "touch",
    other = f.way.steps[f.s][1 - f.k],
    before = f.s && f.way.steps[f.s - 1].map(k => k.name).join(" or "),
    why = { got: "You know this.", yes: other ? `If you learn this, ${other.name} is gone for good.` : "You can learn this now.", poor: "No points left. You earn them by doing.", far: `First: ${before}.`, shut: `You chose ${other ? other.name : "the other"}. This road is closed.` }[st]; // prettier-ignore
  hudText(pick, T.ways.map(w => `<button data-do="look:${w.steps[0][0].id}" class="${w === f.way ? "on" : ""}" style="--c:${LOG_INK[w.id] || "#33689c"}"><svg viewBox="0 0 24 24"><path d="${LOG_SIGN[w.steps[0][0].id] || ""}"/></svg>${w.name}</button>`).join("")); // prettier-ignore
  T.ways.forEach((w, i) => map.children[i].classList.toggle("here", w === f.way));
  note.style.setProperty("--c", LOG_INK[f.way.id] || "#33689c");
  hudText(note, `<h2>${f.skill.name}</h2><p>${f.skill.say}</p>`);
  hudText(
    act,
    `<div class="tpoints"><b>${T.points}</b><span>${T.points === 1 ? "point" : "points"} left</span></div><div class="tlearn ${st}"><button data-do="learn">${keys && st === "yes" ? "<kbd>Enter</kbd>" : ""}${st === "got" ? "Learned" : "Learn"}</button><small>${why}</small></div>`,
  );
  T.ways.forEach((w, i) => {
    const e = map.children[i].firstChild;
    if (e.clientWidth) hudText(e, logRoad(w, e.clientWidth, e.clientHeight, what === "learn" ? T.at : ""));
  });
  if (what === "learn") (logKick(note, "fresh"), logKick(act, "spent"));
  if (what === "no") logKick(act, "nope");
  if (what === "look") logKick(note, "fresh");
}
UI_LOOKS[5] = {
  cam: { wide: [0.8, 0.27, -0.05], tall: [0.9, 0, -0.3] },
  on: logOn,
  off: logOff,
  line: logLine,
  choices: logChoices,
  talkOff: logTalkOff,
  mark: logMark,
  tick: logTick,
  shop: logShop,
  tree: logTree,
};

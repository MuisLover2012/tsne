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
    return `<h2>${PARTS[i][0]}</h2><ul class="typed">${PARTS[i][2].split(" · ").map(w => `<li>${w}</li>`).join("")}</ul>`;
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
  if (UI.page) UI.page.now.forEach((q, i) => el("mrows").children[i].classList.toggle("off", !!q.off)); // (what is over is crossed out)
  if (LOG.stroke) LOG.stroke.remove();
  LOG.stroke = null;
  hudText(LOG.side, beside);
  hudShow(LOG.side, !!beside);
  m.classList.toggle("logone", !UI.page && !beside);
  if (row && row.tagName === "BUTTON") {
    const at = row.querySelector(".n, span") || logWords(row);
    LOG.stroke = logStroke(row, at, HUD.menu === "tasks" || HUD.menu === "you" ? "under" : "loop", HUD.sel);
  }
  hudShow(LOG.pic, !!(r && r.thing));
  if (!r || !r.thing) return void (LOG.thing = LOG.model = null);
  if (LOG.thing !== r.thing) ((LOG.thing = r.thing), (LOG.model = uiModel(r.thing)));
  logSketch(performance.now());
  if (!LOG.pen) LOG.pen = requestAnimationFrame(logSpin);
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
  if (!HUD.menu || !LOG.model || UI.look !== 5) return;
  if (now - LOG.spun > 83) logSketch(now);
  LOG.pen = requestAnimationFrame(logSpin);
}
// draw the thing, then go over it with ink: its outline, its edges, lines where it is dark, and a thin wash of its own colours
function logSketch(now) {
  LOG.spun = now;
  const c = LOG.raw,
    out = LOG.pic,
    W = c.width,
    H = c.height;
  uiTurn(c, LOG.model, matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.7 : now / 2600);
  const a = c.im.data,
    z = c.z,
    g = (out.pen ||= out.getContext("2d")),
    im = (out.im ||= g.createImageData(W, H)),
    o = im.data,
    far = LOG.model.r * 0.07;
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
        if (Math.abs(z[i] - z[i + 1]) > far || Math.abs(z[i] - z[i + W]) > far || Math.abs(l - lr) > 13 || Math.abs(l - ld) > 13) ink = 0.88;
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
UI_LOOKS[5] = {
  cam: { wide: [0.8, 0.27, -0.05], tall: [0.9, 0, -0.3] },
  on: logOn,
  off: logOff,
  line: logLine,
  choices: logChoices,
  talkOff: logTalkOff,
  mark: logMark,
  tick: logTick,
};

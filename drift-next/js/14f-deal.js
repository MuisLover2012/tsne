// ===== look 6: Dealt cards. What you can do and what you own are thick worn cards; you play them. How it looks is css/ui6.css =====
const DEAL = { on: false, thumbs: new Map(), todo: [], wait: 0, side: "", menu: null, fly: null, name: null, high: [0.66, 0, -0.15], low: [0.74, 0, -0.21] };
// what a card's colour means, by the word that says its kind
const DEAL_KINDS = { Care: "moss", Clothes: "dusk", Food: "ochre", Tool: "brick", Part: "bone", Keepsake: "plum", Relic: "relic", Contraband: "ink", Stolen: "ink", Over: "bone", Now: "ochre" }; // prettier-ignore
// and for the cards of the start and pause pages, by what they do: [words, colour, picture]
const DEAL_ACTS = [
  [/^(Go on|Start$|Keep playing|Walk round|Back to the story)/, "moss", "door"],
  [/^(Start over|Again from)/, "brick", "bunk"],
  [/^Settings/, "dusk", "dial"],
  [/^Skills/, "plum", "hook"],
  [/^Try a/, "ochre", "crate"],
];
// small things for those cards, made of boxes like everything else
const DEAL_THINGS = {
  door: m => {
    m.box(-0.62, -1, -0.12, 0.62, 1, 0.02, [0.3, 0.29, 0.33]);
    m.box(-0.46, -0.94, 0.02, 0.46, 0.84, 0.1, [0.82, 0.34, 0.1]);
    m.box(-0.3, 0.34, 0.1, 0.3, 0.6, 0.13, [1, 0.75, 0.35], { glow: 1 });
    m.box(-0.36, -0.7, 0.1, 0.36, -0.5, 0.13, [0.55, 0.22, 0.07]);
    m.box(0.28, -0.16, 0.1, 0.38, 0.14, 0.2, [0.85, 0.8, 0.7]);
    for (const x of [-0.56, 0.5]) for (const y of [-0.8, 0.8]) m.box(x, y - 0.05, 0.02, x + 0.07, y + 0.05, 0.07, [0.6, 0.57, 0.52]);
  },
  bunk: m => {
    for (const x of [-1, 0.9]) for (const z of [-0.45, 0.37]) m.box(x, -0.6, z, x + 0.1, x < 0 ? 0.35 : 0.1, z + 0.08, [0.36, 0.35, 0.4]);
    m.box(-1, -0.25, -0.45, 1, -0.12, 0.45, [0.42, 0.4, 0.44]);
    m.box(-0.92, -0.12, -0.4, 0.92, 0.06, 0.4, [0.8, 0.74, 0.62]);
    m.box(-0.2, -0.14, -0.43, 0.94, 0.12, 0.43, [0.66, 0.26, 0.17]);
    m.box(-0.88, 0.06, -0.3, -0.42, 0.2, 0.3, [0.92, 0.88, 0.78]);
  },
  dial: m => {
    m.box(-0.8, -0.8, -0.2, 0.8, 0.8, 0.05, [0.34, 0.38, 0.46]);
    for (let i = 0; i < 9; i++) {
      const a = -2.2 + i * 0.55;
      m.box(Math.sin(a) * 0.6 - 0.05, Math.cos(a) * 0.6 - 0.05, 0.05, Math.sin(a) * 0.6 + 0.05, Math.cos(a) * 0.6 + 0.05, 0.12, i < 6 ? [1, 0.68, 0.25] : [0.18, 0.18, 0.22], { glow: i < 6 ? 1 : 0 }); // prettier-ignore
    }
    m.box(-0.34, -0.34, 0.05, 0.34, 0.34, 0.36, [0.85, 0.8, 0.7]);
    m.box(-0.06, 0.02, 0.36, 0.06, 0.34, 0.42, [0.72, 0.27, 0.12]);
  },
  hook: m => {
    m.box(-0.09, -0.1, -0.09, 0.09, 0.9, 0.09, [0.55, 0.53, 0.52]);
    m.box(-0.2, 0.82, -0.13, 0.2, 1, 0.13, [0.82, 0.34, 0.1]);
    m.box(-0.09, -0.5, -0.09, 0.09, -0.1, 0.09, [0.68, 0.64, 0.58]);
    m.box(-0.09, -0.68, -0.09, 0.6, -0.5, 0.09, [0.68, 0.64, 0.58]);
    m.box(0.44, -0.5, -0.09, 0.6, -0.1, 0.09, [0.8, 0.76, 0.68]);
  },
  crate: m => {
    m.box(-0.8, -0.6, -0.6, 0.8, 0.45, 0.6, [0.5, 0.38, 0.22]);
    m.box(-0.86, 0.45, -0.66, 0.86, 0.62, 0.66, [0.66, 0.5, 0.28]);
    for (const x of [-0.86, 0.7]) m.box(x, -0.64, -0.66, x + 0.16, 0.45, 0.66, [0.34, 0.33, 0.38]);
    m.box(-0.18, 0.2, 0.6, 0.18, 0.52, 0.72, [0.85, 0.8, 0.7]);
    m.box(-0.35, -0.35, 0.6, 0.35, -0.05, 0.63, [0.82, 0.34, 0.1]);
  },
};
// a small tile of big pixels as a picture for the style sheet: size, then draw(set) with set(x, y, colour)
function dealTile(size, draw) {
  const c = document.createElement("canvas"),
    g = ((c.width = c.height = size), c.getContext("2d"));
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  draw((x, y, w, h, colour) => ((g.fillStyle = colour), g.fillRect(x | 0, y | 0, w, h)), rnd, size);
  return `url(${c.toDataURL()})`;
}
// the wear on every card and the cloth of the table: made once
function dealPaint() {
  if (DEAL.painted) return;
  DEAL.painted = true;
  const s = document.documentElement.style;
  s.setProperty(
    "--deal-wear",
    dealTile(96, (put, rnd, n) => {
      for (let i = 0; i < 46; i++) put(rnd() * n, rnd() * n, 1 + rnd() * 2, 1, `rgb(255 255 255 / ${0.05 + rnd() * 0.13})`);
      for (let i = 0; i < 40; i++) put(rnd() * n, rnd() * n, 1 + rnd() * 2, 1, `rgb(20 12 24 / ${0.04 + rnd() * 0.1})`);
      for (let i = 0; i < 3; i++) {
        const x = rnd() * n,
          y = rnd() * n;
        for (let j = 0; j < 9; j++) put(x + j, y - j * 0.5, 1, 1, "rgb(255 255 255 / 0.16)"); // a long scratch
      }
    }),
  );
  s.setProperty(
    "--deal-cloth",
    dealTile(64, (put, rnd, n) => {
      for (let y = 0; y < n; y++)
        for (let x = 0; x < n; x++)
          if (rnd() < 0.3) put(x, y, 1, 1, rnd() < 0.5 ? "rgb(255 220 240 / 0.022)" : "rgb(0 0 0 / 0.1)");
    }),
  );
}
// ---- talk: the hand of cards ----
// how wide each card is, how far apart they lie, and how they turn, for `n` cards on this screen
function dealHand() {
  const box = el("opts"),
    cards = [...box.children].filter(c => c.tagName === "BUTTON"),
    n = cards.length;
  if (!DEAL.on || !n || $("hud").classList.contains("cards")) return;
  const W = innerWidth,
    H = innerHeight,
    tall = W < H,
    size = SET.text,
    over = tall ? 0 : W < 1000 ? 7 : 14,
    room = W - (W < 1000 ? 56 : 124),
    step = tall ? 0 : Math.min((W < 1000 ? 158 : 214 * Math.max(1, W / 1700)) * Math.max(1, size), (room - over) / n),
    low = el("hud").style;
  let fs = (tall ? 15 : W < 1000 ? 14.5 : Math.max(20, W / 70)) * size;
  const least = (W < 1000 ? 13 : 16) * Math.min(size, 1.15),
    most = H * (W < 1000 ? 0.4 : 0.29) * Math.min(1.45, Math.max(1, size));
  UI_LOOKS[6].cam.wide = H < 500 ? DEAL.low : DEAL.high; // (a low screen needs his face higher)
  low.setProperty("--w", Math.floor(step + over) + "px");
  for (;; fs -= 1) {
    low.setProperty("--fs", Math.max(fs, least) + "px");
    if (tall) break;
    low.setProperty("--h", "auto");
    let h = 0;
    for (const c of cards) h = Math.max(h, c.offsetHeight);
    let fits = true;
    for (const c of cards) if (c.children[1].scrollWidth > c.children[1].clientWidth + 1) fits = false; // (a long word is not cut)
    if ((h <= most && fits) || fs <= least) {
      low.setProperty("--h", Math.round(Math.max(h, W < 1000 ? 104 : 200)) + "px");
      break;
    }
  }
  const mid = (n - 1) / 2,
    turn = Math.min(2.4, 13 / n),
    drop = (W < 1000 ? 7 : 17) / Math.max(1, mid * mid);
  cards.forEach((c, i) => {
    const s = c.style,
      k = i - mid;
    s.setProperty("--x", tall ? "0px" : Math.round(k * step) + "px");
    s.setProperty("--y", tall ? "0px" : Math.round(k * k * drop) + "px");
    s.setProperty("--turn", (tall ? (i % 3) * 0.7 - 0.7 : k * turn).toFixed(2) + "deg");
  });
  low.setProperty("--low", (tall ? box.offsetHeight : cards[0].offsetHeight) + "px");
}
// the card you play flies to the person (a copy of it: the hand itself is put away at once)
function dealPlay(words) {
  const box = el("opts"),
    i = (TALK.opts || []).findIndex(o => o[0] === words),
    was = box.children[i];
  if (!was || $("hud").classList.contains("cards")) return;
  DEAL.fly.textContent = "";
  const card = was.cloneNode(true);
  card.classList.add("on");
  DEAL.fly.appendChild(card);
  clearTimeout(DEAL.gone);
  DEAL.gone = setTimeout(() => (DEAL.fly.textContent = ""), 480);
}
// the mouse over a card chooses it
function dealOver(e) {
  const b = e.target.closest("button");
  if (b && e.pointerType !== "touch" && TALK.ready && +b.dataset.i !== HUD.sel) ((HUD.sel = +b.dataset.i), talkMark());
}
// ---- menus: cards on a table ----
// the picture of a thing on a card: drawn once, kept, and copied. The work waits for a quiet moment
function dealThumb(thing, into) {
  const c = uiMake("canvas", "dealpic", into);
  c.width = c.height = 88;
  const have = DEAL.thumbs.get(thing);
  if (have) return void c.getContext("2d").drawImage(have, 0, 0);
  DEAL.todo.push([thing, c]);
  if (!DEAL.wait) DEAL.wait = setTimeout(dealDraw, 0);
}
// draw the pictures that wait, a few milliseconds at a time
function dealDraw() {
  const t0 = performance.now();
  DEAL.wait = 0;
  while (DEAL.todo.length && performance.now() - t0 < 7) {
    const [thing, c] = DEAL.todo.shift();
    let pic = DEAL.thumbs.get(thing);
    if (!pic) {
      pic = document.createElement("canvas");
      pic.width = pic.height = 88;
      uiTurn(pic, uiModel(thing), 0.62);
      DEAL.thumbs.set(thing, pic);
    }
    c.getContext("2d").drawImage(pic, 0, 0);
  }
  if (DEAL.todo.length) DEAL.wait = setTimeout(dealDraw, 8);
}
// the colour of a row's card
const dealFace = r => (r && (DEAL_KINDS[r.note] || (r.tag ? "dusk" : ""))) || "bone";
// a menu is drawn: give its rows their colours and pictures
function dealMenu(page) {
  const box = el("mrows"),
    rows = page ? page.now : null,
    pics = !!rows && rows.some(r => r.thing),
    id = HUD.menu,
    acts = !page && !["set", "skills", "way", "parts"].includes(id);
  box.classList.toggle("dealgrid", pics);
  box.classList.toggle("dealacts", acts);
  if (DEAL.menu !== id) {
    DEAL.menu = id;
    DEAL.side = "";
    box.classList.remove("dealin");
    void box.offsetWidth;
    box.classList.add("dealin");
    clearTimeout(DEAL.dealt);
    DEAL.dealt = setTimeout(() => box.classList.remove("dealin"), 450); // (a row that is drawn again is not dealt again)
  }
  [...box.children].forEach((b, i) => {
    if (b.tagName !== "BUTTON" || b.dealt) return;
    b.dealt = true;
    b.style.setProperty("--i", i);
    b.style.setProperty("--turn", (((i * 37) % 7) - 3) * 0.32 + "deg");
    let face = "bone";
    if (rows) ((face = dealFace(rows[i])), rows[i].thing && dealThumb(rows[i].thing, b));
    else {
      const a = DEAL_ACTS.find(a => a[0].test(b.textContent.trim()));
      if (a) ((face = a[1]), acts && dealThumb(DEAL_THINGS[a[2]], b));
      else if (id === "skills" && b.querySelector("em")) face = ["brick", "ochre", "moss", "dusk", "plum"][i % 5];
      else if (/^Back/.test(b.textContent)) ((face = "ink"), b.classList.add("dealback"));
    }
    b.dataset.face = face;
  });
}
// another row is chosen: its card is shown big at the side
function dealMark() {
  const r = UI.page && UI.page.now[HUD.sel];
  if (!r) return;
  const e = el("mside"),
    key = HUD.menu + HUD.sel + r.name;
  e.dataset.face = dealFace(r);
  hudText(DEAL.name, `<span>${r.note || r.tag || ""}</span>${r.count > 1 ? `<b>${r.count}</b>` : ""}`);
  e.classList.toggle("bare", !r.thing);
  if (DEAL.side === key) return;
  DEAL.side = key;
  e.classList.remove("dealflip");
  void e.offsetWidth;
  e.classList.add("dealflip");
}
// a press on the left arrow of a setting turns it back
function dealBack(e) {
  const v = e.target.closest(".turns em");
  if (!v || e.clientX > v.getBoundingClientRect().left + v.offsetWidth * 0.36) return;
  e.stopPropagation();
  menuPick(+v.closest("button").dataset.i, -1);
}
// cards lie side by side, so left and right go along them too, where they have no other work
function dealKey(e) {
  const d = e.code === "ArrowRight" ? 1 : e.code === "ArrowLeft" ? -1 : 0;
  if (!d || e.metaKey || e.ctrlKey || e.altKey) return;
  if (TALK.on && !HUD.menu) return talkTurn(d);
  const r = HUD.menu && HUD.rows[HUD.sel];
  if (r && !r[2] && !uiTabsNow().includes(HUD.menu)) menuTurn(d);
}
// the look is chosen, or left again
function dealOn() {
  DEAL.on = true;
  dealPaint();
  if (!DEAL.fly) {
    DEAL.fly = uiMake("div", "", null);
    DEAL.fly.id = "dealfly";
    DEAL.title = uiMake("div", "", null, [..."DRIFT"].map(c => `<b>${c}</b>`).join(""));
    DEAL.title.id = "dealtitle";
    DEAL.title.setAttribute("aria-hidden", "true");
    DEAL.name = uiMake("div", "", null);
    DEAL.name.id = "dealname";
  }
  el("low").appendChild(DEAL.fly);
  el("mbox").insertBefore(DEAL.title, el("mhead"));
  el("mside").insertBefore(DEAL.name, el("mthing"));
  el("mrows").addEventListener("click", dealBack, true);
  el("opts").addEventListener("pointermove", dealOver);
  addEventListener("keydown", dealKey);
  addEventListener("resize", dealHand);
  if (HUD.menu) (dealMenu(UI.page || null), dealMark());
  if (TALK.on) dealHand();
}
function dealOff() {
  DEAL.on = false;
  DEAL.menu = null;
  for (const e of [DEAL.fly, DEAL.title, DEAL.name]) e.remove();
  el("mrows").removeEventListener("click", dealBack, true);
  el("opts").removeEventListener("pointermove", dealOver);
  removeEventListener("keydown", dealKey);
  removeEventListener("resize", dealHand);
  el("mrows").classList.remove("dealgrid", "dealacts", "dealin");
  el("mside").classList.remove("dealflip", "bare");
  delete el("mside").dataset.face;
  for (const b of el("mrows").children) {
    b.dealt = false;
    delete b.dataset.face;
    b.classList.remove("dealback");
    for (const c of b.querySelectorAll(".dealpic")) c.remove();
  }
}
UI_LOOKS[6] = {
  cam: { wide: innerHeight < 500 ? DEAL.low : DEAL.high, tall: [0.8, 0, -0.2] },
  on: dealOn,
  off: dealOff,
  line: (name, text, mine) => mine && dealPlay(text),
  choices: dealHand,
  menu: dealMenu,
  mark: dealMark,
  menuOff: () => (DEAL.menu = null),
};

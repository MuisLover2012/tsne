// ===== look 6: Dealt cards. What you can do and what you own are thick worn cards; you play them. How it looks is css/ui6.css =====
const DEAL = {
  on: false,
  thumbs: new Map(),
  todo: [],
  wait: 0,
  side: "",
  menu: null,
  fly: null,
  name: null,
  high: [0.66, 0, -0.15],
  low: [0.74, 0, -0.21],
  big: null,
  bigThing: null,
  bigModel: null,
  spun: 0,
  turning: false,
  was: null,
  paid: {},
};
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
    for (const x of [-0.56, 0.5])
      for (const y of [-0.8, 0.8]) m.box(x, y - 0.05, 0.02, x + 0.07, y + 0.05, 0.07, [0.6, 0.57, 0.52]);
  },
  bunk: m => {
    for (const x of [-1, 0.9])
      for (const z of [-0.45, 0.37]) m.box(x, -0.6, z, x + 0.1, x < 0 ? 0.35 : 0.1, z + 0.08, [0.36, 0.35, 0.4]);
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
  // few words stand bigger
  for (const c of cards) {
    const l = c.children[1].textContent.length;
    c.style.setProperty("--grow", tall ? (l < 20 ? 1.15 : 1) : l < 16 ? 1.5 : l < 32 ? 1.24 : l < 48 ? 1.08 : 1);
  }
  low.setProperty("--w", Math.floor(step + over) + "px");
  for (; ; fs -= 1) {
    low.setProperty("--fs", Math.max(fs, least) + "px");
    if (tall) break;
    low.setProperty("--h", "auto");
    let h = 0;
    for (const c of cards) h = Math.max(h, c.offsetHeight);
    let fits = true;
    for (const c of cards) if (c.children[1].scrollWidth > c.children[1].clientWidth + 1) fits = false; // (a long word is not cut)
    if ((h <= most && fits) || fs <= least) {
      low.setProperty("--h", Math.round(Math.max(h, W < 1000 ? 96 : 170)) + "px");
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
  if (SHOPPING.on) ((el("shop").innerHTML = ""), shopTell("open"));
  if (TREE.on) treeShow();
}
function dealOff() {
  DEAL.on = false;
  DEAL.menu = null;
  for (const e of [DEAL.fly, DEAL.title, DEAL.name]) e.remove();
  el("mrows").removeEventListener("click", dealBack, true);
  el("opts").removeEventListener("pointermove", dealOver);
  removeEventListener("keydown", dealKey);
  removeEventListener("resize", dealHand);
  if (SHOPPING.on) el("shop").innerHTML = "";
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
// ---- pictures for the six ways: one thing each, made of boxes ----
const DEAL_WAYS = {
  // a boot with a lit heel
  runner: m => {
    m.box(-0.3, -0.35, -0.28, 0.12, 0.8, 0.28, [0.72, 0.3, 0.12]);
    m.box(-0.36, 0.62, -0.33, 0.18, 0.86, 0.33, [0.85, 0.78, 0.62]);
    m.box(-0.3, -0.6, -0.3, 0.85, -0.2, 0.3, [0.6, 0.24, 0.1]);
    m.box(-0.38, -0.8, -0.34, 0.92, -0.6, 0.34, [0.2, 0.19, 0.24]);
    m.box(-0.5, -0.62, -0.2, -0.36, -0.3, 0.2, [1, 0.72, 0.3], { glow: 1 });
    for (const y of [-0.05, 0.18, 0.41]) m.box(0.12, y, -0.2, 0.17, y + 0.09, 0.2, [0.85, 0.78, 0.62]);
  },
  // a hammer
  rammer: m => {
    m.box(-0.1, -1, -0.1, 0.1, 0.4, 0.1, [0.5, 0.34, 0.18]);
    m.box(-0.72, 0.25, -0.34, 0.72, 0.85, 0.34, [0.5, 0.5, 0.56]);
    for (const x of [-0.82, 0.62]) m.box(x, 0.2, -0.39, x + 0.2, 0.9, 0.39, [0.84, 0.6, 0.2]);
    m.box(-0.13, -1, -0.13, 0.13, -0.6, 0.13, [0.72, 0.28, 0.14]);
  },
  // a bottle of steam
  steamer: m => {
    m.box(-0.36, -0.9, -0.36, 0.36, 0.15, 0.36, [0.36, 0.48, 0.3]);
    m.box(-0.4, -0.55, -0.4, 0.4, -0.35, 0.4, [0.85, 0.78, 0.62]);
    m.box(-0.14, 0.15, -0.14, 0.14, 0.36, 0.14, [0.6, 0.57, 0.52]);
    m.box(-0.45, 0.42, -0.25, 0.2, 0.72, 0.25, [0.86, 0.88, 0.9]);
    m.box(-0.1, 0.6, -0.3, 0.6, 0.98, 0.3, [0.94, 0.95, 0.96]);
  },
  // one long shot, standing
  slow: m => {
    m.box(-0.24, -0.95, -0.24, 0.24, 0.2, 0.24, [0.82, 0.62, 0.26]);
    m.box(-0.29, -1, -0.29, 0.29, -0.86, 0.29, [0.62, 0.44, 0.18]);
    m.box(-0.19, 0.2, -0.19, 0.19, 0.6, 0.19, [0.45, 0.6, 0.82]);
    m.box(-0.11, 0.6, -0.11, 0.11, 0.86, 0.11, [0.6, 0.76, 0.95]);
    m.box(-0.05, 0.86, -0.05, 0.05, 1, 0.05, [0.8, 0.92, 1], { glow: 1 });
  },
  // a plate to stand behind
  breacher: m => {
    m.box(-0.62, -0.95, -0.08, 0.62, 0.95, 0.08, [0.44, 0.45, 0.52]);
    m.box(-0.5, -0.2, 0.08, 0.5, 0.05, 0.13, [0.84, 0.6, 0.2]);
    m.box(-0.34, 0.45, 0.08, 0.34, 0.66, 0.11, [0.1, 0.1, 0.14]);
    m.box(-0.5, -0.7, 0.08, 0.5, -0.55, 0.12, [0.72, 0.28, 0.14]);
    for (const x of [-0.54, 0.44]) for (const y of [-0.87, 0.77]) m.box(x, y, 0.08, x + 0.1, y + 0.1, 0.14, [0.85, 0.8, 0.7]);
  },
  // a horn to speak through
  talker: m => {
    m.box(-0.8, -0.16, -0.16, -0.35, 0.16, 0.16, [0.85, 0.78, 0.62]);
    m.box(-0.35, -0.3, -0.3, 0, 0.3, 0.3, [0.6, 0.34, 0.56]);
    m.box(0, -0.45, -0.45, 0.3, 0.45, 0.45, [0.68, 0.4, 0.63]);
    m.box(0.3, -0.62, -0.62, 0.48, 0.62, 0.62, [0.84, 0.6, 0.2]);
    m.box(-0.5, -0.62, -0.09, -0.32, -0.16, 0.09, [0.3, 0.28, 0.33]);
  },
};
const DEAL_FACES = ["brick", "ochre", "moss", "dusk", "plum", "teal"];
const dealWayThing = (id, i) => DEAL_WAYS[id] || Object.values(DEAL_WAYS)[i % 6];
// a sign for each skill of the forks: eight rows of eight pixels, a byte to a row
const DEAL_SIGNS = {
  slideload: "49DBDBDBDBDB00DB", wallrun: "2373FB2323232323", shadow: "F8889F9FFF1F1F1F", borrowed: "FF7E3C1818247EFF",
  drop: "18187E3C1800FFFF", throw: "E0E4E6EFEFE6E4E0", bowl: "050565F5F5650500", quake: "0C18307E0C1800FF",
  cloud: "001C3E7FFFFF7E00", pipes: "FCFC0C0C0C3F1224", coat: "66FFFFBD3C3C3C3C", above: "FFFF18183C5A1824",
  turn: "1E3F3333FB732303", through: "18181AFFFF1A1818", hang: "183C66C3183C66C3", mark2: "60F0F0660F0F0600",
  skittle: "181800666600DBDB", plant: "7E7E7E7E7E183CFF", catch: "3E60C6CFCFC6603E", walk: "C0C6C6C0CFCFC6C6",
  price: "7E7E007E7E007E7E", lie: "7EFF99FFFFC3FF7E", debt: "FE82BA82BA8282FE", fear: "183C3C1818001818",
}; // prettier-ignore
// draw a skill's sign into its card (no sign: the thing of its way)
function dealSign(id, thing, into) {
  const rows = DEAL_SIGNS[id];
  if (!rows) return dealThumb(thing, into);
  const c = uiMake("canvas", "dealpic sign", into),
    g = ((c.width = c.height = 9), c.getContext("2d"));
  for (const [d, colour] of [[1, "rgb(23 21 28 / 0.45)"], [0, "#fff4dd"]]) // (its hard shadow first)
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) if ((parseInt(rows.substr(y * 2, 2), 16) >> (7 - x)) & 1) ((g.fillStyle = colour), g.fillRect(x + d, y + d, 1, 1)); // prettier-ignore
}
// let an element make its short movement again
function dealMove(e, cls) {
  if (!e) return;
  e.classList.remove(cls);
  void e.offsetWidth;
  e.classList.add(cls);
}
// the big thing in the shop or the tree turns while it is on the screen
function dealTurn(now = performance.now()) {
  const c = DEAL.big;
  if (!c || !c.isConnected || !DEAL.bigModel) return void (DEAL.turning = false);
  if (!(now - DEAL.spun < 40)) ((DEAL.spun = now), uiTurn(c, DEAL.bigModel, now / 1900));
  DEAL.turning = true;
  requestAnimationFrame(dealTurn);
}
// put thing on the big canvas c
function dealBig(c, thing) {
  if (DEAL.big === c && DEAL.bigThing === thing) return;
  Object.assign(DEAL, { big: c, bigThing: thing, bigModel: uiModel(thing), spun: 0 });
  uiTurn(c, DEAL.bigModel, 0.62);
  if (!DEAL.turning) dealTurn();
}
const dealKeyName = k => (PLAYWITH.now === "touch" ? "" : `<kbd>${k}</kbd>`);
// ---- the shop: a counter with cards on it ----
// what never changes while the shop is open
function dealShopBuild(box, S) {
  box.innerHTML = `<div class="dscounter"></div>
    <div class="dsgoods">${S.goods.map((g, i) => `<button class="dc" data-do="pick:${i}" data-face="${DEAL_KINDS[g.note] || (g.note === "Gun" ? "brick" : "bone")}"><span>${g.name}</span><b></b></button>`).join("")}</div>
    <div class="dsthing dc"><div class="dskind"></div><canvas width="132" height="132"></canvas><div class="dstext"></div></div>
    <button class="dsleave dc" data-face="ink" data-do="leave">${dealKeyName("Esc")}Leave</button>
    <div class="dstower"><div>${"<i></i>".repeat(S.full)}</div><em>Patience</em></div>
    <div class="dssays dc"></div>
    <div class="dsduel">
      <div class="dsmine dc"><em>You offer</em><button data-do="offer:-1" aria-label="Less">\u2212</button><strong></strong><button data-do="offer:1" aria-label="More">+</button></div>
      <div class="dstrack"><div class="dsfill"></div><div class="dslaid"></div><div class="dstaken"></div><u class="dsgap"></u></div>
      <div class="dshis dc"><em></em><s></s><strong></strong></div>
    </div>
    <div class="dsdone dc"></div>
    <div class="dsbuttons"><button class="dsname dc" data-do="name"></button><button class="dsbuy dc" data-do="buy"></button></div>
    <div class="dshand"><div class="dswords">${S.ways.map((w, i) => `<button class="dc" data-do="way:${i}" style="--turn:${(((i * 5) % 3) - 1) * 0.9}deg;--grow:${w.words.length < 32 ? 1.2 : 1}">${w.tag ? `<em>${w.tag}</em>` : ""}<span>${w.words}</span><small>${w.shut || w.hint || ""}</small><i>${w.shut ? "" : `${w.less ? `<b>\u2212${w.less}</b>` : ""}${"<u></u>".repeat(w.tired || 0)}`}</i>${w.shut ? "" : `<kbd>${i + 1}</kbd>`}</button>`).join("")}</div>
      <div class="dsown"><p class="dscells"></p><div class="dsyours">${S.yours.map((y, i) => `<button class="dc" data-do="add:${i}"><b>+${y.worth}</b><span>${y.name}</span></button>`).join("")}</div></div></div>`; // prettier-ignore
  [...box.querySelector(".dsgoods").children].forEach((b, i) => dealThumb(S.goods[i].thing, b));
  [...box.querySelector(".dsyours").children].forEach((b, i) => dealThumb(S.yours[i].thing, b));
  box.onpointerdown = dealPull;
  DEAL.paid = {};
}
// your side of the row is pulled with the mouse or a finger; a button held goes on counting
function dealPull(e) {
  const track = e.target.closest(".dstrack"),
    step = e.target.closest("[data-do^='offer:']");
  if (!track && !step) return;
  const set = q => {
    if (!SHOPPING.on) return;
    const r = track.getBoundingClientRect(),
      n = Math.round(((q.clientX - r.left) / r.width) * shopGood().first) - shopAdded() - SHOPPING.on.offer;
    if (n) shopOffer1(n);
  };
  let wait = 0;
  const again = () => (SHOPPING.on && shopOffer1(+step.dataset.do.split(":")[1]), (wait = setTimeout(again, 70))),
    stop = () => {
      clearTimeout(wait);
      removeEventListener("pointermove", set);
      for (const n of ["pointerup", "pointercancel"]) removeEventListener(n, stop);
    };
  if (track) (set(e), addEventListener("pointermove", set));
  else wait = setTimeout(again, 380);
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, stop);
}
// the shop as it stands now; what: what just changed
function dealShop(box, S, what) {
  if (!box.querySelector(".dscounter")) dealShopBuild(box, S);
  const q = c => box.querySelector(c),
    g = shopGood(),
    laid = shopAdded(),
    all = S.offer + laid,
    due = shopDue(),
    gap = Math.max(0, g.ask - all),
    enough = S.over === "enough",
    was = DEAL.was || {},
    pct = n => clamp(n / g.first, 0, 1) * 100 + "%";
  box.className = `${enough ? "enough" : ""} ${g.gone ? "gone" : ""}`;
  [...q(".dsgoods").children].forEach((b, i) => {
    const o = S.goods[i];
    b.classList.toggle("on", i === S.sel);
    b.classList.toggle("sold", !!o.gone);
    hudText(b.children[1], o.gone ? "Sold" : o.ask + "");
    if (i === S.sel && what !== "offer" && b.scrollIntoView) b.scrollIntoView({ block: "nearest", inline: "nearest" });
  });
  q(".dsthing").dataset.face = q(".dsgoods").children[S.sel].dataset.face;
  hudText(q(".dskind"), g.note || "");
  hudText(q(".dstext"), `<h2>${g.name}</h2><p>${g.text || ""}</p>`);
  dealBig(q(".dsthing canvas"), g.thing);
  // his patience: a tower of chits; the lost ones lie on the counter
  [...q(".dstower div").children].forEach((c, i) => c.classList.toggle("off", i >= S.patience));
  q(".dstower").classList.toggle("last", S.patience === 1);
  hudText(q(".dssays"), `<i>${S.name}<b>${enough ? "Had enough" : S.mood}</b></i>${S.says}`);
  // the two sides
  hudText(q(".dsmine strong"), S.offer + (laid ? `<small>+${laid}</small>` : ""));
  hudText(q(".dshis em"), `${S.name} wants`);
  hudText(q(".dshis s"), g.ask < g.first ? g.first + "" : "");
  hudText(q(".dshis strong"), g.ask + "");
  const t = q(".dstrack").style;
  t.setProperty("--n", g.first);
  t.setProperty("--laid", pct(laid));
  t.setProperty("--all", pct(all));
  t.setProperty("--ask", pct(g.ask));
  hudText(q(".dsgap"), gap ? `<b>${gap}</b> apart` : "<b>Even</b>");
  q(".dstrack").classList.toggle("even", !gap);
  const name = q(".dsname"),
    buy = q(".dsbuy");
  hudText(name, `${dealKeyName("Enter")}Offer ${all}`);
  name.classList.toggle("off", enough || !!g.gone);
  hudText(buy, S.cells < due ? `Pay ${due}<small>${due - S.cells} short</small>` : `${dealKeyName("B")}Pay ${due}`);
  buy.classList.toggle("off", S.cells < due || !!g.gone);
  [...q(".dswords").children].forEach((b, i) => {
    b.classList.toggle("used", !!S.wayUsed[i]);
    b.classList.toggle("shut", !!S.ways[i].shut);
  });
  hudText(q(".dscells"), `<i></i><b>${S.cells}</b>${S.cells === 1 ? "cell" : "cells"}`);
  [...q(".dsyours").children].forEach((b, i) => {
    b.classList.toggle("on", !!S.added[i]);
    b.classList.toggle("gone", !!S.yours[i].gone);
  });
  // what is yours already says so, in place of the two sides
  if (what === "sold") DEAL.paid[S.sel] = S.paid;
  if (g.gone) {
    const n = DEAL.paid[S.sel],
      e = q(".dsdone"),
      had = e.words;
    hudText(e, `<canvas width="88" height="88"></canvas><div><h2>${g.name}</h2><p>Yours</p></div>${n === undefined ? "" : `<b>${n}<small>${n === 1 ? "cell" : "cells"}</small></b>`}`); // prettier-ignore
    if (had !== e.words) uiTurn(e.firstChild, uiModel(g.thing), 0.62);
  }
  // what moves
  if (was.good === S.sel && g.ask !== was.ask) dealMove(q(".dshis"), "dsdrop");
  if (what === "pick") dealMove(q(".dsthing"), "dealflip");
  if (what === "way") dealMove(q(".dswords").children[S.last], "dsplay");
  if (what === "sold") dealMove(q(".dsdone"), "dsflip");
  if (what === "no") dealMove(q(".dsbuttons"), "dsno");
  if (S.says !== was.says) dealMove(q(".dssays"), "dssay");
  if (S.patience < was.patience) dealMove(q(".dstower"), "dshit");
  DEAL.was = { good: S.sel, ask: g.ask, says: S.says, patience: S.patience };
}
// ---- the tree: six columns of cards laid on the table, small and plain below, large and bright above ----
const DEAL_STATE = { got: "Yours", yes: "Yours for one point", poor: "No points left. You earn them by doing.", far: "First the card before it.", shut: "You took the other one." }; // prettier-ignore
function dealTree(box, T, what) {
  if (!box.firstChild) dealTreeBuild(box, T);
  const at = treeFind(T.at);
  if (!at) return;
  box.querySelectorAll(".dtcol").forEach((c, w) => {
    const way = T.ways[w];
    c.classList.toggle("on", w === at.w);
    let up = 0;
    way.steps.forEach((s, i) => s.some(k => T.got[k.id]) && (up = i + 1));
    c.dataset.up = up;
  });
  box.querySelectorAll(".dtways button").forEach((b, w) => {
    b.classList.toggle("on", w === at.w);
    const got = T.ways[w].steps.flat().filter(k => T.got[k.id]).length;
    hudText(b.lastChild, "<i></i>".repeat(got));
  });
  box.querySelectorAll(".dtcard").forEach(b => {
    const state = treeState(b.dataset.id);
    if (what === "learn" && state === "shut" && b.dataset.state !== "shut") dealMove(b, "dtturned");
    b.dataset.state = state;
    b.classList.toggle("on", b.dataset.id === T.at);
  });
  if (what === "learn") dealMove(box.querySelector(".dtcard.on"), "dtwon");
  const state = treeState(T.at),
    side = box.querySelector(".dtside");
  side.dataset.face = DEAL_FACES[at.w % 6];
  side.dataset.state = state;
  side.classList.toggle("top", at.s === at.way.steps.length - 1);
  hudText(side.querySelector(".dtkind"), `<span>${at.way.name}</span><small>${at.way.gun}</small>`);
  hudText(side.querySelector(".dtsay"), `<h2>${at.skill.name}</h2><p>${at.skill.say}</p><em>${DEAL_STATE[state]}</em>`);
  dealBig(side.querySelector("canvas"), dealWayThing(at.way.id, at.w));
  const learn = side.querySelector(".dtlearn");
  hudShow(learn, state !== "got" && state !== "shut");
  learn.classList.toggle("off", state !== "yes");
  hudText(learn, `${dealKeyName("Enter")}Learn`);
  hudText(
    box.querySelector(".dtpoints"),
    `<b>${T.points}</b><span>${T.points === 1 ? "point to spend" : "points to spend"}</span>`,
  );
  box.querySelector(".dtpoints").classList.toggle("none", !T.points);
  if (what === "look") dealMove(side, "dealflip");
  if (what === "learn") dealMove(box.querySelector(".dtpoints"), "dtspent");
  if (what === "no") dealMove(learn, "dsno");
}
// the cards of the tree, once
function dealTreeBuild(box, T) {
  const card = (k, s, w) => `<button class="dtcard dc" data-do="look:${k.id}" data-id="${k.id}" style="--turn:${(((s * 3 + w * 5 + k.name.length) % 5) - 2) * 0.55}deg"><span>${k.name}</span></button>`; // prettier-ignore
  box.innerHTML = `<div class="dtways">${T.ways.map((w, i) => `<button class="dc" data-face="${DEAL_FACES[i % 6]}" data-do="look:${w.steps[0][0].id}"><span>${w.name}</span><u></u></button>`).join("")}</div>
    <div class="dtcols">${T.ways.map((w, i) => `<div class="dtcol" data-face="${DEAL_FACES[i % 6]}"><h3>${w.name}<small>${w.text}</small></h3>${w.steps.map((s, j) => `<div class="dtstep s${j}${j === w.steps.length - 1 ? " top" : ""}${s.length > 1 ? " fork" : ""}">${s.map(k => card(k, j, i)).join("<i>or</i>")}</div>`).join("")}</div>`).join("")}</div>
    <div class="dtright"><div class="dtpoints"></div><div class="dtside dc"><div class="dtkind"></div><canvas width="132" height="132"></canvas><div class="dtsay"></div><button class="dtlearn dc" data-do="learn"></button></div></div>`; // prettier-ignore
  box
    .querySelectorAll(".dtcol")
    .forEach((c, i) => c.querySelectorAll(".dtcard").forEach(b => dealSign(b.dataset.id, dealWayThing(T.ways[i].id, i), b)));
  box.querySelectorAll(".dtways button").forEach((b, i) => dealThumb(dealWayThing(T.ways[i].id, i), b.firstChild));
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
  shop: dealShop,
  tree: dealTree,
};

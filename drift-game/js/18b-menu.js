// ===== the suit menu: Character, Inventory, Skills, Map and Log, as tabs (a plain layout, to be styled later) =====
// I opens it on a wheel: Skills up, Character right, Map down, Inventory left, the Log in the middle; push a
// direction to open that screen, Esc (B) goes back to the wheel. K, M and L open Skills, Map and Log straight away.
// In a screen: Q / E or LB / RB change
// tab, 1 to 5 jump to one; arrows or WASD (d-pad or left stick) move, Enter or Space (A) picks, the
// right stick scrolls. On a pad, press View to open it; the pause menu has a button too. The game stands still meanwhile.
// Each tab is an entry in SUIT_TABS: a name and a draw() that gives its HTML. Most tabs are a list on the left and the
// picked entry's details on the right. Everything you can pick is a <button> with a data-k, so the pad, the keys and the
// mouse all move round it the same way (menuMove, 09-ui). Real data where the game has it (stats, armour, guns, stims,
// the deck's layout); placeholders where it doesn't yet (head, arms and legs slots, where skill points come from, story
// quests). Those are tables, so filling them in is data, not code. Look: plain classes in css/style.css (".suit").
let MENUO = false,
  SUIT_TAB = -1; // -1: the wheel in the middle
const SUIT_SEL = {}; // the picked entry on each tab
let LOG_GROUP = "active"; // the log shows active or done quests
const SUIT_KEYS = { KeyI: -1, KeyK: 2, KeyM: 3, KeyL: 4 }; // -1: the wheel
// the wheel: which tab sits at each point of it, and the line under its name
const HUB = [
  { at: "up", tab: 2, sub: () => (SK.free ? "test mode" : skillPtsFree() + " points free") },
  { at: "right", tab: 0, sub: () => (BACKGROUND || BUILDS[BUILD]).n },
  { at: "down", tab: 3, sub: () => (P && areaAt(P.x, P.y) ? areaAt(P.x, P.y).n : "") },
  { at: "left", tab: 1, sub: () => weaponNow().v.n },
  { at: "mid", tab: 4, sub: () => QUEST_LOG.filter(q => !questDone(q)).length + " active" },
];
// the dial under the wheel: a 3D device lying back, built from stacked layers at different heights (a glass base, a
// ring of ticks, a turning dashed ring, the inner ring), and a light wedge that swings to the screen you point at
// (--aim, set by hubAim)
function hubRing() {
  const c = 170,
    m = (x, y) => `M${c + x} ${c + y}`,
    ring = (cls, inner) => `<svg class="hL ${cls}" viewBox="0 0 340 340" fill="none">${inner}</svg>`;
  return (
    `<div class="hRing" style="--aim:${HUB_AIM}deg"><i class="hBase"></i><i class="hWedge"></i>` +
    ring("hL1", `<circle cx="${c}" cy="${c}" r="157" class="r3"/><circle cx="${c}" cy="${c}" r="150" class="r1"/>`) +
    ring(
      "hL2",
      `<circle cx="${c}" cy="${c}" r="126" class="r4"/><path class="r1" d="${m(0, -150)}v14${m(0, 136)}v14${m(-150, 0)}h14${m(136, 0)}h14"/>`,
    ) +
    ring("hL3", `<circle cx="${c}" cy="${c}" r="104" class="r2"/>`) +
    `</div>`
  );
}
// the wheel in the middle: four screens round it, the log in its centre, your state along the bottom
function hubHtml() {
  const bar = (l, v, max, c) =>
    `<div class="hBar"><span>${l}</span><i><b class="${c}" style="width:${(100 * Math.max(0, v)) / Math.max(1, max)}%"></b></i><em>${Math.ceil(v)}</em></div>`;
  return (
    `<div class="sHub"><div class="hWheel">${hubRing()}` +
    HUB.map(h => sBtn("tab:" + h.tab, `<span>${SUIT_TABS[h.tab].n}</span><small>${h.sub()}</small>`, "hArm " + h.at)).join("") +
    `</div><div class="hBars">${bar("Health", S.hp, S.maxHp, "hp")}` +
    `<div class="hBar"><span>Armor rating</span><em>${armorScore()}</em><span>Stims</span><em>${S.stims}</em><span>Power cells</span><em>${S.cr}</em></div></div>` +
    `<p class="sHint">${
      padOn()
        ? padGlyphs([
            ["LS", "point at a screen"],
            ["A", "open"],
            ["B", "close"],
          ])
        : "arrows pick a screen · Enter opens the log · Esc closes"
    }</p></div>`
  );
}

// ---- skills: levels, attributes and perks live in 15b-skills (skillsTab)

// ---- equipment: the items, their models and the Inventory screen live in 18c-items

// ---- the map: the level drawn from its own grid (MAP), so any level gets one. Areas are named by rectangles; the
// ones you haven't been to yet stay dark.
const MAP_AREAS = [
  { n: "West room", r: [[1, 1, 8, 9]] },
  { n: "North hall", r: [[10, 4, 12, 6]] },
  { n: "East hall", r: [[13, 1, 28, 16]] },
  {
    n: "South corridor",
    r: [
      [4, 11, 4, 13],
      [4, 14, 12, 14],
      [8, 15, 8, 24],
      [9, 24, 12, 24],
    ],
  },
  {
    n: "Gallery",
    r: [
      [30, 1, 44, 10],
      [43, 11, 43, 17],
    ],
  },
  {
    n: "Yard",
    r: [
      [13, 18, 44, 30],
      [20, 17, 20, 17],
      [26, 17, 27, 17],
    ],
  },
  { n: "Market", r: [[1, 16, 6, 30]] },
];
const SEEN = new Set(); // the areas you've been to
// the area a cell is in, or null
function areaAt(x, y) {
  if (LEVEL.id !== "training") return null; // MAP_AREAS are the training deck's
  x |= 0;
  y |= 0;
  for (const a of MAP_AREAS) for (const [x0, y0, x1, y1] of a.r) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return a;
  return null;
}
// the middle of an area's first rectangle, for the compass
const areaMid = a => ({ x: (a.r[0][0] + a.r[0][2] + 1) / 2, y: (a.r[0][1] + a.r[0][3] + 1) / 2 });
on("tick", () => {
  const a = P && areaAt(P.x, P.y);
  if (a) SEEN.add(a.n);
});

// ---- the log: quests as data. A quest has a name, a line about it, and steps that say when they're done; it is
// done when every step is. These few use the deck; story quests come with the quest system (PLAN: later).
const QF = {}; // things quests watch for (talked to someone, bought something)
on("talk", d => d.who && (QF["talk_" + d.who.id] = 1));
on("buy", () => (QF.bought = 1));
const guardsDown = () => ENEMIES.filter(e => e.dead).length;
const QUEST_LOG = [
  {
    id: "walk",
    level: "training",
    n: "Walk the deck",
    main: true,
    d: "The training deck is yours to learn before you fight on it. Go round every part of it.",
    steps: MAP_AREAS.map(a => ({ t: "See the " + a.n.toLowerCase(), done: () => SEEN.has(a.n), where: () => areaMid(a) })),
  },
  {
    id: "quiet",
    level: "training",
    n: "Quiet the deck",
    d: "The guards run the deck. Put every one of them down, loud or quiet.",
    steps: [
      {
        t: () => `Drop every guard (${guardsDown()} of ${ENEMIES.length})`,
        done: () => ENEMIES.length > 0 && guardsDown() === ENEMIES.length,
      },
    ],
  },
  {
    id: "stall",
    n: "Mother Quay's stall",
    d: "An old trader keeps a stall in the market off the south corridor. She sells what the deck runs short of.",
    steps: [
      { t: "Talk to Mother Quay", done: () => !!QF.talk_quay, where: () => personById("quay") },
      { t: "Buy something at her stall", done: () => !!QF.bought, where: () => personById("quay") },
    ],
  },
];
const questDone = q => q.steps.every(s => s.done());
const stepText = s => (typeof s.t === "function" ? s.t() : s.t);
// the steps the log shows: of a story quest what is behind you and what is next, never what is still to come
const knownSteps = q => (q.level ? q.steps : q.steps.filter((s, i) => s.done() || q.steps.slice(0, i).every(p => p.done())));

// ---- drawing
// a button you can pick: k is its key (kept across redraws so the focus stays put); cls adds classes
const sBtn = (k, html, cls = "") => `<button class="${cls}" data-k="${k}">${html}</button>`;
// a list on the left and the picked entry on the right
const twoCols = (list, detail) => `<div class="sCols"><div class="sList">${list}</div><div class="sDet">${detail}</div></div>`;
// the picked entry on this tab: the stored one if it's still in the list, else the first
function pickedOf(ids) {
  const s = SUIT_SEL[SUIT_TAB];
  return ids.includes(s) ? s : ids[0];
}
// the stats the character tab shows: label, key, base, and how to write the value; a fifth entry marks a row about a build's
// kit (its stims), left out when you are not a build (the story: BACKGROUND, 18za)
const pct = v => Math.round(v * 100) + "%";
// in five groups, one for each stat (Body, Endurance, Reflex, Nerve, Focus), its points in the heading
const SUIT_STATS = [
  [
    "body",
    [
      ["Max health", "maxHp", 100, v => Math.round(v)],
      ["Kick", "recoil", 1, pct],
      ["Punch damage", "melee", 1, pct],
      ["Takedown strength", "takedown", 1, pct],
    ],
  ],
  [
    "end",
    [
      ["Damage taken", "dmgTaken", 1, pct],
      ["Stamina", "stamina", 1, pct],
      ["Air on a spacewalk", "breath", 1, pct],
      ["Stims", "stims", 2, v => Math.round(v), true],
    ],
  ],
  [
    "ref",
    [
      ["Aim speed", "aimSpeed", 10, v => pct(v / 10)],
      ["Run speed", "run", 1, pct],
      ["Reload", "reload", 1.25, v => v.toFixed(2) + " s"],
      ["Dodge cooldown", "dodgeCd", 1, pct],
    ],
  ],
  [
    "nrv",
    [
      ["Stealth", "stealth", 4, v => v.toFixed(1) + " of 10"],
      ["Disguise suspicion", "disguise", 1, pct],
      ["Takedown time", "takedownHold", 0.6, v => v.toFixed(2) + " s"],
    ],
  ],
  [
    "foc",
    [
      ["Critical chance", "critCh", 0, pct],
      ["Critical damage", "critMul", 1.5, v => "×" + v.toFixed(2)],
      ["Spread", "spread", 1, pct],
      ["Gun noise", "gunNoise", 1, pct],
    ],
  ],
];
// the places armour guards, for the Character screen
const ARMOR_ROWS = [
  ["Head", "head"],
  ["Chest", "chest"],
  ["Arms", "arms"],
  ["Legs", "legs"],
];
// one stat's card on the Character screen: its points as ten pips, and what it feeds, read live
function statCard(g, rows, row) {
  const lv = rankOf(g);
  return (
    `<section class="chCard"><header><b>${STAT_BY[g].n}</b><em>${lv} / 10</em></header><div class="chPips">` +
    Array.from({ length: 10 }, (_, i) => `<i${i < lv ? ' class="lit"' : ""}></i>`).join("") +
    `</div><table class="sTable">` +
    rows
      .filter(r => !(r[4] && BACKGROUND))
      .map(([l, k, base, f]) => row(l, f(stat(k, base)), Math.abs(stat(k, base) - base) > 1e-6 ? "changed" : ""))
      .join("") +
    `</table></section>`
  );
}
let BACKGROUND = null; // who you are when it is not a build: { n, d } (the story sets it, 18za)
const SUIT_TABS = [
  {
    n: "Character",
    draw() {
      const b = BACKGROUND || BUILDS[BUILD],
        row = (l, v, c = "") => `<tr class="${c}"><td>${l}</td><td>${v}</td></tr>`;
      return (
        `<div class="sCols chCols"><div class="sDet chYou">` +
        `<canvas class="sPortrait" id="sPortrait" width="300" height="260"></canvas>` +
        `<h3>${b.n}</h3><p class="chBack">${b.d}</p>` +
        `<table class="sTable">` +
        row("Health", Math.ceil(S.hp) + " / " + S.maxHp) +
        row("Chest armour", armorNow().n + (armorNow().dur ? " · " + Math.ceil(S.ap) + " / " + armorNow().dur : "")) +
        row("Damage taken", pct(stat("dmgTaken", 1)) + " after armour") +
        row("Power cells", String(S.cr)) +
        row("Standing", crimeStanding()) + // how wanted you are, by faction (18wf)
        row("Ammo", S.mag + " + " + S.res) +
        row("Skill points", SK.free ? "no limit" : skillPtsFree() + " free") +
        `</table><div class="chArm">` +
        ARMOR_ROWS.map(([l, loc]) => `<span><b>${Math.round(armorCut(armorAt(loc)) * 100)}%</b>${l}</span>`).join("") +
        `</div><p class="sNote">How much of a hit there your armour stops.</p>` +
        `</div><div class="chStats">` +
        SUIT_STATS.map(([g, rows]) => statCard(g, rows, row)).join("") +
        `<p class="sNote">A dot marks what your build, gun, armour or skills have changed.</p></div></div>`
      );
    },
    // your portrait: your body in what you wear, turning
    after() {
      showPreview($("sPortrait"), {
        id: "me",
        mkey: "body:" + JSON.stringify(GEAR_ST.worn),
        model: () => personModel(GEAR_ST.worn),
      });
    },
  },
  {
    n: "Inventory",
    draw: equipDraw,
    after: equipAfter,
    click: equipClick,
    focus: equipFocus,
    side: equipSide,
    sideName: "slot",
    groups: () => EQ_GROUPS,
    group: () => eqGroup().id,
    setGroup: equipGroup,
  },
  skillsTab,
  {
    n: "Map",
    draw() {
      const id = pickedOf(MAP_AREAS.map(a => a.n)),
        here = P && areaAt(P.x, P.y);
      return twoCols(
        MAP_AREAS.map(a =>
          sBtn(
            "i:" + a.n,
            `<span>${SEEN.has(a.n) ? a.n : "Not been there"}</span>${a === here ? "<em>you</em>" : ""}`,
            "sItem" + (a.n === id ? " on" : "") + (SEEN.has(a.n) ? "" : " empty"),
          ),
        ).join(""),
        `<h3>${CUR ? CUR.n : "Map"}</h3><canvas id="sMap"></canvas><div class="mapLegend"><span><i class="you"></i>You</span><span><i></i>Doors</span><span><i class="pick"></i>The picked area</span></div>`,
      );
    },
    after() {
      drawSuitMap($("sMap"), pickedOf(MAP_AREAS.map(a => a.n)));
    },
  },
  {
    n: "Log",
    // active and done quests along the top
    groups: () => [
      { id: "active", n: "Active" },
      { id: "done", n: "Done" },
    ],
    group: () => LOG_GROUP,
    setGroup(id) {
      LOG_GROUP = id;
    },
    draw() {
      const list = QUEST_LOG.filter(x => questDone(x) === (LOG_GROUP === "done")),
        q = list.find(x => x.id === pickedOf(list.map(x => x.id)));
      if (!q) return `<p class="sNote">${LOG_GROUP === "done" ? "Nothing finished yet." : "Nothing to do right now."}</p>`;
      return twoCols(
        list
          .map(x =>
            sBtn(
              "i:" + x.id,
              `<small>${x.main ? "Main" : "Side"}</small><span>${x.n}</span><em>${questDone(x) ? "done" : "active"}</em>`,
              "sItem" + (x === q ? " on" : "") + (questDone(x) ? " own" : ""),
            ),
          )
          .join(""),
        `<h3>${q.n}</h3><p>${q.d}</p><ul class="sSteps">` +
          knownSteps(q)
            .map(s => `<li class="${s.done() ? "done" : ""}">${stepText(s)}</li>`)
            .join("") +
          `</ul>`,
      );
    },
  },
];
// draw the level's grid, the picked area lit, you as an arrow
function drawSuitMap(c, pick) {
  if (!c || !MAP) return;
  const cs = 16,
    h = MAP.length,
    w = MAP[0].length;
  c.width = w * cs;
  c.height = h * cs;
  const g = c.getContext("2d");
  g.clearRect(0, 0, c.width, c.height);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const m = MAP[y][x];
      if (m === "#") continue;
      const a = areaAt(x, y),
        seen = !a || SEEN.has(a.n);
      // hollow: only doors and the picked area are filled; the rest is the outline drawn below
      if (m !== "D" && !(seen && a && a.n === pick)) continue;
      g.fillStyle = m === "D" ? "#e8573a" : "#ece8e126";
      g.fillRect(x * cs, y * cs, cs, cs);
    }
  // a faint outline round the floor
  g.strokeStyle = "#ece8e199";
  g.lineWidth = 1;
  g.beginPath();
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      if (MAP[y][x] === "#") continue;
      const wall = (dx, dy) => (MAP[y + dy] || [])[x + dx] === "#" || (MAP[y + dy] || [])[x + dx] == null;
      if (wall(0, -1)) g.rect(x * cs, y * cs, cs, 0);
      if (wall(0, 1)) g.rect(x * cs, (y + 1) * cs, cs, 0);
      if (wall(-1, 0)) g.rect(x * cs, y * cs, 0, cs);
      if (wall(1, 0)) g.rect((x + 1) * cs, y * cs, 0, cs);
    }
  g.stroke();
  if (!P) return;
  g.save();
  g.translate(P.x * cs, P.y * cs);
  g.rotate(P.a);
  g.fillStyle = "#e8573a";
  g.beginPath();
  g.moveTo(cs * 0.9, 0);
  g.lineTo(-cs * 0.5, cs * 0.5);
  g.lineTo(-cs * 0.2, 0);
  g.lineTo(-cs * 0.5, -cs * 0.5);
  g.fill();
  g.restore();
}
// put new HTML into an element by changing only what differs from what is there, so nothing on screen is rebuilt:
// no flash, and transitions (the skill tree's camera) glide from where they were
function morphInto(el, html) {
  const t = document.createElement("template");
  t.innerHTML = html;
  morphKids(el, t.content);
}
// make a's children match b's, pair by pair
function morphKids(a, b) {
  const nb = [...b.childNodes];
  nb.forEach((n, i) => {
    const o = a.childNodes[i];
    if (!o) a.appendChild(n);
    else if (o.nodeType !== n.nodeType || o.nodeName !== n.nodeName) a.replaceChild(n, o);
    else if (n.nodeType !== 1) o.nodeValue !== n.nodeValue && (o.nodeValue = n.nodeValue);
    else {
      for (const at of [...o.attributes]) if (!n.hasAttribute(at.name)) o.removeAttribute(at.name);
      for (const at of [...n.attributes]) if (o.getAttribute(at.name) !== at.value) o.setAttribute(at.name, at.value);
      morphKids(o, n);
    }
  });
  while (a.childNodes.length > nb.length) a.lastChild.remove();
}
// draw the open tab, keeping the focus on the same button
function renderSuit() {
  const el = $("menu"),
    T = SUIT_TABS[SUIT_TAB],
    f = el.querySelector(".padfocus"),
    fk = f && f.dataset.k;
  el.classList.toggle("hub", !T);
  if (!T) {
    el.innerHTML = hubHtml();
    return el.querySelector(".hArm.mid").classList.add("padfocus"); // from the centre, any direction picks a screen
  }
  morphInto(
    el,
    `<div class="panel suit"><nav class="sTabs${T.groups && T.groups().length > 6 ? " many" : ""}">` +
      sBtn("hub", "‹ " + T.n, "sTab sBack") +
      (T.groups
        ? T.groups()
            .map(g => sBtn("g:" + g.id, g.n, "sTab" + (g.id === T.group() ? " on" : "")))
            .join("")
        : "") +
      `</nav><div class="sBody">${T.draw()}</div>` +
      `<p class="sHint"></p></div>`,
  );
  if (T.after) T.after();
  const back =
    (fk && el.querySelector(`[data-k="${CSS.escape(fk)}"]`)) ||
    el.querySelector(".sBody [data-k^='i:'].on") ||
    el.querySelector("button");
  if (back) back.classList.add("padfocus");
  suitHint(T);
}
// the line along the bottom of a screen: with a pad, each button's key and what it does now; the action buttons
// get their key drawn on them
function suitHint(T) {
  const el = $("menu"),
    h = el.querySelector(".sHint");
  const own = T.hints && T.hints(); // a screen's own words for its keys: { keys: "...", pad: [[button, what], ...] }
  if (!padOn()) return (h.textContent = own ? own.keys : "Q / E group · arrows move · Enter pick · Esc back · or use the mouse");
  const acts = suitActs(),
    keys = ["A", "X", "Y"];
  acts.forEach((b, i) => b.insertAdjacentHTML("afterbegin", `<i class="pg">${keys[i]}</i>`));
  const side = T.side && el.querySelector(".eqCats") ? [["◀ ▶", T.sideName]] : [];
  const actHints = acts.map((b, i) => [keys[i], b.textContent.slice(1)]);
  if (own) return (h.innerHTML = padGlyphs([own.pad[0], ...actHints, ...own.pad.slice(1)]));
  h.innerHTML = padGlyphs([
    ...(el.querySelector(".sBody .sItem") ? [["▲ ▼", "choose"]] : []),
    ...side,
    ...actHints,
    ...(T.groups ? [["LB RB", T.groups()[0].n === "Active" ? "active / done" : "group"]] : []),
    ["B", "back"],
  ]);
}
// open the menu on a tab, or on the wheel (-1); the same key on the screen you're on closes it
function openSuit(tab = -1) {
  if (MENUO && tab === SUIT_TAB) return closeSuit();
  SUIT_TAB = tab;
  MENUO = true;
  freeMouse();
  for (const k in keys) keys[k] = false;
  mouseDown = rDown = false;
  $("menu").style.display = "flex";
  renderSuit();
  snd("blip");
}
// close the suit menu
function closeSuit() {
  MENUO = false;
  $("menu").style.display = "none";
  snd("blip");
}
// back: from a screen to the wheel, from the wheel out of the menu
function suitBack() {
  if (SUIT_TAB < 0 || SUIT_TABS[SUIT_TAB].modal) return closeSuit(); // a screen of its own (Search, 18e) closes
  SUIT_TAB = -1;
  renderSuit();
  snd("blip");
}
// the next or previous group along the top of a screen (Inventory: Armory, Apparel, Med, Misc; Skills: the trees)
function suitGroup(d) {
  const T = SUIT_TABS[SUIT_TAB];
  if (!T || !T.groups) return; // the wheel has no groups
  const gs = T.groups(),
    i = gs.findIndex(g => g.id === T.group());
  T.setGroup(gs[(i + d + gs.length) % gs.length].id);
  for (const x of $("menu").querySelectorAll(".padfocus")) x.classList.remove("padfocus");
  renderSuit();
  snd("blip");
}
// show a tab, with the focus on its picked entry
function showTab(i) {
  SUIT_TAB = (i + SUIT_TABS.length) % SUIT_TABS.length;
  for (const x of $("menu").querySelectorAll(".padfocus")) x.classList.remove("padfocus");
  renderSuit();
}
// a key while the menu is open; true when it was used
function suitKey(e) {
  const c = e.code,
    dir = {
      ArrowLeft: [-1, 0],
      KeyA: [-1, 0],
      ArrowRight: [1, 0],
      KeyD: [1, 0],
      ArrowUp: [0, -1],
      KeyW: [0, -1],
      ArrowDown: [0, 1],
      KeyS: [0, 1],
    }[c];
  if (c === "Escape" || c === "Backspace") suitBack();
  else if (SUIT_KEYS[c] != null && !e.repeat) openSuit(SUIT_KEYS[c]);
  else if (c === "KeyQ" || c === "KeyE") {
    if (!e.repeat) suitGroup(c === "KeyE" ? 1 : -1);
  } else if (/^Digit[1-5]$/.test(c)) {
    showTab(+c[5] - 1);
  } else if (dir) SUIT_TAB < 0 ? menuMove($("menu"), ...dir) : suitNav(...dir);
  else if (c === "Enter" || c === "Space") {
    const f = $("menu").querySelector(".padfocus");
    if (f) f.click();
  } else return c === "Tab";
  return true;
}
// the hub with a pad: the card the left stick (or the d-pad) points at lights
// up (the log when the stick rests), A opens it, B closes the menu. Nothing opens until you press A
function hubPad(x, y) {
  const d = PAD.b;
  if (d[12] || d[13] || d[14] || d[15]) [x, y] = [d[15] ? 1 : d[14] ? -1 : 0, d[13] ? 1 : d[12] ? -1 : 0];
  const r = Math.hypot(x, y),
    at = r < 0.5 ? "mid" : Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up";
  hubAim(at, r < 0.5 ? null : (Math.atan2(x, -y) * 180) / Math.PI); // the light follows the stick itself
  const arm = $("menu").querySelector(".hArm." + at);
  if (pressed(0) && arm) arm.click();
  else if (pressed(1) || pressed(8) || pressed(9)) closeSuit();
}
// light up the card at one point of the wheel (it slides forward, grows and glows, see .hArm.padfocus in the CSS)
// and swing the light wedge on the dial: to the stick's own angle (deg, 0 up, clockwise) when given, else to the card;
// always the short way round, so going from Inventory to Skills is a quarter turn, not three
let HUB_AIM = 0;
function hubAim(at, deg) {
  const el = $("menu"),
    arm = el.querySelector(".hArm." + at),
    ring = el.querySelector(".hRing");
  if (at !== "mid") {
    const to = deg ?? { up: 0, right: 90, down: 180, left: 270 }[at];
    HUB_AIM += ((((to - HUB_AIM) % 360) + 540) % 360) - 180;
    if (ring) ring.style.setProperty("--aim", HUB_AIM.toFixed(1) + "deg");
  }
  if (ring) ring.classList.toggle("aimed", at !== "mid");
  if (arm && !arm.classList.contains("padfocus")) {
    for (const b of el.querySelectorAll(".padfocus")) b.classList.remove("padfocus");
    arm.classList.add("padfocus");
    if (at !== "mid") snd("blip");
  }
}
// button names drawn as small keys with what they do, for the hint line
function padGlyphs(list) {
  return list.map(([b, t]) => `<span class="pgw"><i class="pg">${b}</i>${t}</span>`).join("");
}
// a screen with a pad, the same layout on every screen: up and down walk the list (the entry you're on is the picked
// one), left and right change category (Inventory) or column (Skills), A, X and Y press the buttons under the
// picked entry (their keys are drawn on them), LB and RB change screen, B goes back to the wheel, the right stick scrolls
function suitPad(dx, dy, ly, dt) {
  const el = $("menu");
  suitNav(dx, dy);
  if (Math.abs(ly) > 0.2) {
    const sc = [...el.querySelectorAll(".eqInfo, .sDet, .skCard, .chStats, .sBody, .panel")].find(
      x => x.scrollHeight > x.clientHeight + 2,
    );
    if (sc) sc.scrollTop += ly * 700 * dt;
  }
  const acts = suitActs();
  const T = SUIT_TABS[SUIT_TAB];
  if (pressed(4) || pressed(5)) suitGroup(pressed(5) ? 1 : -1);
  else if (pressed(0) && acts[0]) acts[0].click();
  else if (pressed(2) && acts[1]) acts[1].click();
  else if (pressed(3) && acts[2]) acts[2].click();
  else if (pressed(1)) suitBack();
  else if (pressed(8) || pressed(9)) closeSuit();
}
// the buttons under the picked entry on a screen, in order: A, X and Y press them
function suitActs() {
  return [...$("menu").querySelectorAll(".sBody .btn")].filter(b => b.offsetParent).slice(0, 3);
}
// one step round a screen's list (arrows or pad): up and down along it, left and right to the next category or column
// what the d-pad and arrows move between on a screen: its entries (a list's items, a tree's boxes)
const SUIT_PICKS = '.sBody .sItem, .sBody [data-k^="i:"]:not(.tLab)'; // a perk's floor label picks it by mouse only
function suitNav(dx, dy) {
  if (!dx && !dy) return;
  const T = SUIT_TABS[SUIT_TAB];
  const b = T.nav && T.nav(dx, dy); // a screen that knows its own layout (the skill tree) says where each way goes
  if (b) {
    document.querySelectorAll("#menu .padfocus").forEach(x => x.classList.remove("padfocus"));
    b.classList.add("padfocus");
    return ($("menu").onfocusmove(b), snd("blip"));
  }
  if (T.nav) return;
  if (dx && T.grid) return menuMove($("menu"), dx, 0, SUIT_PICKS) && snd("blip"); // a screen laid out in 2D (skill trees)
  if (dx && !T.side) return suitGroup(dx);
  if (dx) return T.side(dx) && (renderSuit(), snd("blip"));
  if (menuMove($("menu"), dx, dy, SUIT_PICKS)) snd("blip");
}
// clicks: a tab, an entry in the list (picks it), or a button in the details
$("menu").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  const k = b.dataset.k,
    T = SUIT_TABS[SUIT_TAB];
  if (k === "hub" && T && T.modal) return closeSuit();
  if (k === "hub") SUIT_TAB = -1;
  else if (k.startsWith("tab:")) SUIT_TAB = +k.slice(4);
  else if (k.startsWith("g:")) T.setGroup(k.slice(2));
  else if (T && T.click && T.click(k)); // a screen's own clicks first (the skills: a click on the picked perk learns it)
  else if (k.startsWith("i:")) SUIT_SEL[SUIT_TAB] = k.slice(2);
  else if (T[k]) T[k]();
  document.querySelectorAll("#menu .padfocus").forEach(x => x.classList.remove("padfocus"));
  b.classList.add("padfocus");
  renderSuit();
};
// moving the focus onto an entry picks it, so its details follow the pad or the arrow keys; on the wheel, pushing a direction opens the screen that way
$("menu").onfocusmove = b => {
  const T = SUIT_TABS[SUIT_TAB];
  if (SUIT_TAB < 0 && b.dataset.k.startsWith("tab:")) showTab(+b.dataset.k.slice(4));
  else if (T && T.focus && T.focus(b.dataset.k)) renderSuit();
  else if (b.dataset.k.startsWith("i:")) {
    SUIT_SEL[SUIT_TAB] = b.dataset.k.slice(2);
    renderSuit();
  }
};
// the mouse over a card of the hub lights it up
$("menu").onmouseover = e => {
  const a = SUIT_TAB < 0 && e.target.closest(".hArm");
  if (a) hubAim(["up", "down", "left", "right", "mid"].find(c => a.classList.contains(c)));
};
$("bSuit").onclick = () => {
  togglePause(false);
  openSuit();
};
saveable(
  "suit", // areas you've seen, what the quests watch for (skills save their own part, 15b)
  () => ({ seen: [...SEEN], qf: { ...QF } }),
  d => {
    SEEN.clear(); // what you'd seen and done after the save is forgotten with the rest of it
    for (const n of d.seen || []) SEEN.add(n);
    for (const k in QF) delete QF[k];
    Object.assign(QF, d.qf || {});
  },
);

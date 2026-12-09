// ===== the suit menu: Character, Equipment, Skills, Map and Log, as tabs (a plain layout, to be styled later) =====
// I opens it on a wheel: Skills up, Character right, Map down, Equipment left, the Log in the middle; push a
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
  { at: "up", tab: 2, sub: () => skillPtsFree() + " points free" },
  { at: "right", tab: 0, sub: () => BUILDS[BUILD].n },
  { at: "down", tab: 3, sub: () => (P && areaAt(P.x, P.y) ? areaAt(P.x, P.y).n : "") },
  { at: "left", tab: 1, sub: () => weaponNow().v.n },
  { at: "mid", tab: 4, sub: () => QUEST_LOG.filter(q => !questDone(q)).length + " active" },
];
// the ring in the middle of the wheel (SVG): two fine circles, a mark at each point, and the dark disc in the centre
// that the stick moves (hubAim)
function hubRing() {
  const c = 170,
    m = (x, y) => `M${c + x} ${c + y}`;
  return (
    `<svg class="hRing" viewBox="0 0 340 340" fill="none">` +
    `<circle cx="${c}" cy="${c}" r="150" class="r1"/><circle cx="${c}" cy="${c}" r="104" class="r2"/>` +
    `<path class="r1" d="${m(0, -150)}v14${m(0, 136)}v14${m(-150, 0)}h14${m(136, 0)}h14"/>` +
    `<circle cx="${c}" cy="${c}" r="44" class="stk"/>` +
    `</svg>`
  );
}
// the wheel in the middle: four screens round it, the log in its centre, your state along the bottom
function hubHtml() {
  const bar = (l, v, max, c) =>
    `<div class="hBar"><span>${l}</span><i><b class="${c}" style="width:${(100 * Math.max(0, v)) / Math.max(1, max)}%"></b></i><em>${Math.ceil(v)}</em></div>`;
  return (
    `<div class="sHub"><div class="hWheel">${hubRing()}` +
    HUB.map(h =>
      sBtn("tab:" + h.tab, `<i>0${h.tab + 1}</i><span>${SUIT_TABS[h.tab].n}</span><small>${h.sub()}</small>`, "hArm " + h.at),
    ).join("") +
    `</div><div class="hBars">${bar("Health", S.hp, S.maxHp, "hp")}${bar("Armour", S.ap, armorNow().ap, "ap")}` +
    `<div class="hBar"><span>Stims</span><em>${S.stims}</em><span>Credits</span><em>${S.cr}</em></div></div>` +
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

// ---- skills: three small trees as data. Each skill costs points, may need the one before it, and adds stat modifiers
// (05b) while you have it. Points are a placeholder (a fixed few) until levelling up decides where they come from.
const SKILL_PTS = 4;
const SKILLS = [
  {
    tree: "Body",
    k: [
      { id: "spring", n: "Spring legs", d: "You jump 10% higher.", c: 1, mods: { jumpV: { mul: 1.1 } } },
      { id: "lungs", n: "Deep lungs", d: "You sprint 8% faster.", c: 1, prev: "spring", mods: { run: { mul: 1.08 } } },
      {
        id: "reflex",
        n: "Wired reflexes",
        d: "You can dodge again 20% sooner.",
        c: 2,
        prev: "lungs",
        mods: { dodgeCd: { mul: 0.8 } },
      },
    ],
  },
  {
    tree: "Gun",
    k: [
      { id: "steady", n: "Steady hands", d: "Your rounds spread 20% less.", c: 1, mods: { spread: { mul: 0.8 } } },
      { id: "loader", n: "Quick loader", d: "You reload 15% faster.", c: 1, prev: "steady", mods: { reload: { mul: 0.85 } } },
      {
        id: "drum",
        n: "Long magazines",
        d: "Four more rounds in every magazine.",
        c: 2,
        prev: "loader",
        mods: { mag: { add: 4 } },
      },
    ],
  },
  {
    tree: "Shadow",
    k: [
      {
        id: "soft",
        n: "Soft steps",
        d: "One more point of stealth: guards take longer to see you.",
        c: 1,
        mods: { stealth: { add: 1 } },
      },
      { id: "hush", n: "Hushed fire", d: "Your gun is 20% quieter.", c: 1, prev: "soft", mods: { gunNoise: { mul: 0.8 } } },
      {
        id: "still",
        n: "Still hands",
        d: "Takedowns are 30% quicker.",
        c: 2,
        prev: "hush",
        mods: { takedownHold: { mul: 0.7 } },
      },
    ],
  },
];
const SKILL_BY = {};
for (const T of SKILLS) for (const k of T.k) SKILL_BY[k.id] = { ...k, tree: T.tree };
let SKILLS_HAD = []; // the ids of the skills you have
const skillPtsFree = () => SKILL_PTS - SKILLS_HAD.reduce((n, id) => n + SKILL_BY[id].c, 0);
// what stops you taking a skill now ("" when nothing does)
function skillBlock(k) {
  if (SKILLS_HAD.includes(k.id)) return "You have it.";
  if (k.prev && !SKILLS_HAD.includes(k.prev)) return "Needs " + SKILL_BY[k.prev].n + " first.";
  if (skillPtsFree() < k.c) return "Not enough points.";
  return "";
}
// put every skill you have in place as stat modifiers
function applySkills() {
  for (const id in SKILL_BY) dropMods("skill:" + id);
  for (const id of SKILLS_HAD) for (const [key, m] of Object.entries(SKILL_BY[id].mods)) addMod("skill:" + id, key, m);
}
// take a skill, if nothing stops you
function learnSkill(id) {
  if (skillBlock(SKILL_BY[id])) return;
  SKILLS_HAD.push(id);
  applySkills();
  snd("blip");
}
// give back every point (while this is a test deck)
function resetSkills() {
  SKILLS_HAD = [];
  applySkills();
}

// ---- equipment: the items, their models and the Equipment screen live in 18c-items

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
  x |= 0;
  y |= 0;
  for (const a of MAP_AREAS) for (const [x0, y0, x1, y1] of a.r) if (x >= x0 && x <= x1 && y >= y0 && y <= y1) return a;
  return null;
}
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
    n: "Walk the deck",
    main: true,
    d: "The training deck is yours to learn before you fight on it. Go round every part of it.",
    steps: MAP_AREAS.map(a => ({ t: "See the " + a.n.toLowerCase(), done: () => SEEN.has(a.n) })),
  },
  {
    id: "quiet",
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
      { t: "Talk to Mother Quay", done: () => !!QF.talk_quay },
      { t: "Buy something at her stall", done: () => !!QF.bought },
    ],
  },
];
const questDone = q => q.steps.every(s => s.done());
const stepText = s => (typeof s.t === "function" ? s.t() : s.t);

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
// the stats the character tab shows: label, key, base, and how to write the value
const pct = v => Math.round(v * 100) + "%";
const SUIT_STATS = [
  ["Walk speed", "walk", 1, pct],
  ["Run speed", "run", 1, pct],
  ["Jump", "jumpV", 1, pct],
  ["Dodge cooldown", "dodgeCd", 1, pct],
  ["Stealth", "stealth", 4, v => v.toFixed(0) + " of 10"],
  ["Damage", "damage", 1, pct],
  ["Fire rate", "fireCd", 0.26, v => Math.round(60 / v) + " a min"],
  ["Magazine", "mag", 12, v => Math.round(v)],
  ["Reload", "reload", 1.25, v => v.toFixed(2) + " s"],
  ["Spread", "spread", 1, pct],
  ["Gun noise", "gunNoise", 1, pct],
  ["Takedown time", "takedownHold", 0.6, v => v.toFixed(2) + " s"],
];
const SUIT_TABS = [
  {
    n: "Character",
    draw() {
      const b = BUILDS[BUILD],
        row = (l, v, c = "") => `<tr class="${c}"><td>${l}</td><td>${v}</td></tr>`;
      return (
        `<div class="sCols"><div class="sDet">` +
        `<canvas class="sPortrait" id="sPortrait" width="240" height="300"></canvas>` +
        `<h3>Drifter</h3><p class="sNote">Your name comes with character creation. Change what you wear under Equipment.</p>` +
        `<p><b>Background:</b> ${b.n}<br><small>${b.d}</small></p>` +
        `<table class="sTable">` +
        row("Health", Math.ceil(S.hp) + " / " + S.maxHp) +
        row("Armour", Math.ceil(S.ap) + " / " + armorNow().ap) +
        row("Credits", S.cr + " cr") +
        row("Cells", S.mag + " + " + S.res) +
        row("Skill points", skillPtsFree() + " free") +
        `</table></div><div class="sDet"><h3>Stats</h3><table class="sTable">` +
        SUIT_STATS.map(([l, k, base, f]) => {
          const v = stat(k, base);
          return row(l, f(v), Math.abs(v - base) > 1e-6 ? "changed" : "");
        }).join("") +
        `</table><p class="sNote">Highlighted: changed by your build, gun, armour or skills.</p></div></div>`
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
    n: "Equipment",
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
  {
    n: "Skills",
    // the three trees along the top; a tree opens on its first skill
    groups: () => SKILLS.map(T => ({ id: T.tree, n: T.tree })),
    group: () => SKILL_BY[pickedOf(Object.keys(SKILL_BY))].tree,
    setGroup(id) {
      SUIT_SEL[SUIT_TAB] = SKILLS.find(T => T.tree === id).k[0].id;
    },
    draw() {
      const id = pickedOf(Object.keys(SKILL_BY)),
        k = SKILL_BY[id],
        why = skillBlock(k);
      return (
        `<p class="sTop">${skillPtsFree()} of ${SKILL_PTS} points free <span class="sNote">(where points come from is decided later)</span></p>` +
        twoCols(
          `<div class="sTrees">` +
            SKILLS.filter(T => T.tree === k.tree)
              .map(
                T =>
                  `<div class="sTree">` +
                  T.k
                    .map(x => {
                      const own = SKILLS_HAD.includes(x.id);
                      return sBtn(
                        "i:" + x.id,
                        `<span>${x.n}</span><em>${own ? "have" : x.c + " pt"}</em>`,
                        "sItem" + (x.id === id ? " on" : "") + (own ? " own" : skillBlock(x) ? " empty" : ""),
                      );
                    })
                    .join("") +
                  `</div>`,
              )
              .join("") +
            `</div>`,
          `<h3>${k.n}</h3><p><small>${k.tree} · ${k.c} point${k.c > 1 ? "s" : ""}</small></p><p>${k.d}</p>` +
            (why ? `<p class="sNote">${why}</p>` : sBtn("act", "Learn it", "btn alt")) +
            (SKILLS_HAD.length ? sBtn("reset", "Give back all points", "btn") : ""),
        )
      );
    },
    act() {
      learnSkill(pickedOf(Object.keys(SKILL_BY)));
    },
    reset: resetSkills,
  },
  {
    n: "Map",
    draw() {
      const id = pickedOf(MAP_AREAS.map(a => a.n)),
        here = P && areaAt(P.x, P.y);
      return twoCols(
        MAP_AREAS.map(a =>
          sBtn(
            "i:" + a.n,
            `<span>${SEEN.has(a.n) ? a.n : "Unknown"}</span>${a === here ? "<em>you</em>" : ""}`,
            "sItem" + (a.n === id ? " on" : "") + (SEEN.has(a.n) ? "" : " empty"),
          ),
        ).join(""),
        `<h3>${CUR ? CUR.n : "Map"}</h3><canvas id="sMap"></canvas><p class="sNote">You: the red arrow. Doors: red. Dark: not seen yet. The mini-map (PLAN step 4) will use this too.</p>`,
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
          q.steps.map(s => `<li class="${s.done() ? "done" : ""}">${stepText(s)}</li>`).join("") +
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
  g.fillStyle = "#0b0b0c";
  g.fillRect(0, 0, c.width, c.height);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const m = MAP[y][x];
      if (m === "#") continue;
      const a = areaAt(x, y),
        seen = !a || SEEN.has(a.n);
      g.fillStyle = m === "D" ? "#e8573a" : !seen ? "#111112" : a && a.n === pick ? "#2c2b29" : "#1c1c1c";
      g.fillRect(x * cs, y * cs, cs, cs);
    }
  // a faint outline round the floor
  g.strokeStyle = "#ece8e166";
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
  el.innerHTML =
    `<div class="panel suit"><nav class="sTabs">` +
    sBtn("hub", "‹ " + T.n, "sTab sBack") +
    (T.groups
      ? T.groups()
          .map(g => sBtn("g:" + g.id, g.n, "sTab" + (g.id === T.group() ? " on" : "")))
          .join("")
      : "") +
    `</nav><div class="sBody">${T.draw()}</div>` +
    `<p class="sHint"></p></div>`;
  if (T.after) T.after();
  const back =
    (fk && el.querySelector(`[data-k="${CSS.escape(fk)}"]`)) || el.querySelector(".sItem.on") || el.querySelector("button");
  if (back) back.classList.add("padfocus");
  suitHint(T);
}
// the line along the bottom of a screen: with a pad, each button's key and what it does now; the action buttons
// get their key drawn on them
function suitHint(T) {
  const el = $("menu"),
    h = el.querySelector(".sHint");
  if (!padOn()) return (h.textContent = "Q / E group · arrows move · Enter pick · Esc back · or use the mouse");
  const acts = suitActs(),
    keys = ["A", "X", "Y"];
  acts.forEach((b, i) => b.insertAdjacentHTML("afterbegin", `<i class="pg">${keys[i]}</i>`));
  const side = T.side && el.querySelector(".eqCats") ? [["◀ ▶", T.sideName]] : [];
  h.innerHTML = padGlyphs([
    ...(el.querySelector(".sBody .sItem") ? [["▲ ▼", "choose"]] : []),
    ...side,
    ...acts.map((b, i) => [keys[i], b.textContent.slice(1)]),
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
  $("clickplay").style.display = "none";
  renderSuit();
  snd("blip");
}
function closeSuit() {
  MENUO = false;
  $("menu").style.display = "none";
  if (!padOn()) $("clickplay").style.display = ""; // click to take the mouse again
  snd("blip");
}
// back: from a screen to the wheel, from the wheel out of the menu
function suitBack() {
  if (SUIT_TAB < 0) return closeSuit();
  SUIT_TAB = -1;
  renderSuit();
  snd("blip");
}
// the next or previous group along the top of a screen (Equipment: outfits, armour...; Skills: the trees)
function suitGroup(d) {
  const T = SUIT_TABS[SUIT_TAB];
  if (!T.groups) return;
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
  else if (c === "KeyQ" || c === "KeyE") suitGroup(c === "KeyE" ? 1 : -1);
  else if (/^Digit[1-5]$/.test(c)) {
    showTab(+c[5] - 1);
  } else if (dir) SUIT_TAB < 0 ? menuMove($("menu"), ...dir) : suitNav(...dir);
  else if (c === "Enter" || c === "Space") {
    const f = $("menu").querySelector(".padfocus");
    if (f) f.click();
  } else return c === "Tab";
  return true;
}
// the wheel with a pad: the disc in the middle follows the left stick (or the d-pad), the screen it points at lights
// up (the log when the stick rests), A opens it, B closes the menu. Nothing opens until you press A
function hubPad(x, y) {
  const d = PAD.b;
  if (d[12] || d[13] || d[14] || d[15]) [x, y] = [d[15] ? 1 : d[14] ? -1 : 0, d[13] ? 1 : d[12] ? -1 : 0];
  const r = Math.hypot(x, y),
    at = r < 0.5 ? "mid" : Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up";
  hubAim(at, x, y);
  const arm = $("menu").querySelector(".hArm." + at);
  if (pressed(0) && arm) arm.click();
  else if (pressed(1) || pressed(8) || pressed(9)) closeSuit();
}
// light up the screen at one point of the wheel and move the disc towards it (x, y: the stick, or that point)
function hubAim(at, x, y) {
  const el = $("menu"),
    arm = el.querySelector(".hArm." + at),
    disc = el.querySelector(".stk");
  if (x == null) [x, y] = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0], mid: [0, 0] }[at];
  const r = Math.hypot(x, y),
    k = Math.min(1, r) * 58;
  if (disc) {
    disc.setAttribute("cx", (170 + (x / (r || 1)) * k).toFixed(1));
    disc.setAttribute("cy", (170 + (y / (r || 1)) * k).toFixed(1));
    disc.classList.toggle("lit", at !== "mid");
  }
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
// one), left and right change category (Equipment) or column (Skills), A, X and Y press the buttons under the
// picked entry (their keys are drawn on them), LB and RB change screen, B goes back to the wheel, the right stick scrolls
function suitPad(dx, dy, ly, dt) {
  const el = $("menu");
  suitNav(dx, dy);
  if (Math.abs(ly) > 0.2) {
    const sc = [...el.querySelectorAll(".eqInfo, .sBody, .panel")].find(x => x.scrollHeight > x.clientHeight + 2);
    if (sc) sc.scrollTop += ly * 700 * dt;
  }
  const acts = suitActs();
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
function suitNav(dx, dy) {
  if (!dx && !dy) return;
  const T = SUIT_TABS[SUIT_TAB];
  if (dx && !T.side) return suitGroup(dx);
  if (dx) return T.side(dx) && (renderSuit(), snd("blip"));
  if (menuMove($("menu"), dx, dy, ".sBody .sItem")) snd("blip");
}
// clicks: a tab, an entry in the list (picks it), or a button in the details
$("menu").onclick = e => {
  const b = e.target.closest("button");
  if (!b) return;
  const k = b.dataset.k,
    T = SUIT_TABS[SUIT_TAB];
  if (k === "hub") SUIT_TAB = -1;
  else if (k.startsWith("tab:")) SUIT_TAB = +k.slice(4);
  else if (k.startsWith("g:")) T.setGroup(k.slice(2));
  else if (k.startsWith("i:")) SUIT_SEL[SUIT_TAB] = k.slice(2);
  else if (T && T.click && T.click(k));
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
// the mouse over a point of the wheel moves the disc there
$("menu").onmouseover = e => {
  const a = SUIT_TAB < 0 && e.target.closest(".hArm");
  if (a) hubAim(["up", "down", "left", "right", "mid"].find(c => a.classList.contains(c)));
};
$("bSuit").onclick = () => {
  togglePause(false);
  openSuit();
};
saveable(
  "suit", // skills you have, areas you've seen, what the quests watch for
  () => ({ skills: SKILLS_HAD, seen: [...SEEN], qf: { ...QF } }),
  d => {
    SKILLS_HAD = (d.skills || []).filter(id => SKILL_BY[id]);
    applySkills();
    for (const n of d.seen || []) SEEN.add(n);
    Object.assign(QF, d.qf || {});
  },
);

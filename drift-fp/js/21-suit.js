// ===== the suit menu: a radial wheel of four screens (equipment, skills, ship log, map). The map is a 3D hologram of
// the deck around you that you can turn and zoom. Keys and item data live in 16-inventory.js =====
// which key opens which screen (pressing it again closes the menu)
const SUIT_KEYS = { Tab: 0, KeyI: 0, KeyK: 1, KeyJ: 2, KeyM: 3 };
// each screen: its colours (accent, dim, ground), a line for the hub, where it sits on the wheel, its items and its drawing
const SUITS = [
  {
    n: "EQUIPMENT",
    hint: "Gear and modules",
    ang: -90,
    a: "#ef7d57",
    d: "#b13e53",
    bg: "#211722",
    items: equipItems,
    draw: drawEquip,
  },
  {
    n: "SKILLS",
    hint: "Five skill trees",
    ang: 0,
    a: "#a7f070",
    d: "#38b764",
    bg: "#11201d",
    items: skillNodes,
    draw: drawSkills,
  },
  {
    n: "SHIP LOG",
    hint: "Quests and standing",
    ang: 90,
    a: "#ffcd75",
    d: "#a8743c",
    bg: "#211b18",
    items: logItems,
    draw: drawLog,
  },
  {
    n: "MAP",
    hint: "Hologram of this deck",
    ang: 180,
    a: "#73eff7",
    d: "#3b5dc9",
    bg: "#0f1530",
    items: mapItems,
    draw: drawMapScr,
  },
];
// pixel icons for the wheel buttons (12x12)
const SUIT_ICON = [
  "M3 1h6v1h1v1h1v6h-1v1h-1v1h-6v-1h-1v-1h-1v-6h1v-1h1zM3 4h6v3h-6z",
  "M5 0h2v4h5v2h-2v1h-1v2h1v3h-2v-1h-1v-1h-2v1h-1v1h-2v-3h1v-2h-1v-1h-2v-2h5z",
  "M2 1h8v10h-8zM4 3h4v1h-4zM4 5h4v1h-4zM4 7h3v1h-3z",
  "M0 2h12v8h-12zM4 2h1v8h-1zM7 2h1v8h-1z",
];
const SUIT_POS = [
  [130, 0],
  [260, 130],
  [130, 260],
  [0, 130],
];
SUITS.forEach((T, i) => {
  const b = document.createElement("button");
  b.className = "sw";
  b.style.left = SUIT_POS[i][0] + "px";
  b.style.top = SUIT_POS[i][1] + "px";
  b.innerHTML = `<svg width="28" height="28" viewBox="0 0 12 12" shape-rendering="crispEdges" fill="currentColor" fill-rule="evenodd"><path d="${SUIT_ICON[i]}"/></svg><span>${T.n}</span>`;
  b.onclick = () => ITAB !== i && invTab(i - ITAB);
  $("sWheel").appendChild(b);
});
// a row of small blocks: a meter in the game's pixel style
const blocks = (n, on, c, off = "#333c57") =>
  Array.from({ length: n }, (_, i) => `<i style="background:${i < on ? c : off}"></i>`).join("");
// draw the whole menu for the open screen
function renderSuit() {
  const T = SUITS[ITAB],
    el = $("suit");
  el.style.setProperty("--a", T.a);
  el.style.setProperty("--d", T.d);
  el.style.setProperty("--bg", T.bg);
  $("sHead").innerHTML =
    `<div><small>PAUSED · SUIT INTERFACE</small><b>${S.name.toUpperCase()} · ${ORIGINS[S.origin].n.toUpperCase()}</b></div>` +
    `<div class="meters"><span><small>HEALTH ${S.hp}/${S.maxHp}</small><span class="blk">${blocks(S.maxHp, S.hp, "#ef7d57")}</span></span>` +
    (kindled()
      ? `<span><small>CHARGE ${Math.floor(S.chg || 0)}</small><span class="blk">${blocks(10, Math.round(((S.chg || 0) / cyMax()) * 10), "#73eff7")}</span></span>`
      : "") +
    `<span><small>CREDITS</small><b>${S.cr}</b></span><span><small>MED PATCHES</small><b>${S.meds || 0}</b></span></div>`;
  document.querySelectorAll(".sw").forEach((b, i) => b.classList.toggle("on", i === ITAB));
  put("sHubL", T.n);
  put("sHubH", T.hint);
  const L = invItems(),
    scr = $("sScr");
  T.draw(scr, L, L[ISEL]);
  scr.querySelectorAll("[data-i]").forEach(e => {
    const i = +e.dataset.i;
    e.onmouseenter = () => {
      if (ISEL === i) return;
      ISEL = i;
      renderInv();
    };
    e.onclick = () => {
      ISEL = i;
      useInv();
      renderInv();
    };
  });
  const use = scr.querySelector(".use");
  if (use) use.onclick = () => (useInv(), renderInv());
  $("invHint").textContent = padOn()
    ? "D-pad choose · A use · LB/RB screen · B close"
    : "W/S choose · A/D or Tab, K, J, M screen · E use · Esc close" + (ITAB === 3 ? " · Q/R turn · +/- zoom · drag to turn" : "");
}
// one selectable card; `cls` adds its look, `on` marks the chosen one
const card = (i, cls, inner) => `<button class="${cls}${i === ISEL ? " sel" : ""}" data-i="${i}">${inner}</button>`;
// the detail panel shared by every screen: a label, a name, a text and the use button
const detail = (it, label, extra = "") =>
  `<div class="det bx"><small>${label}</small><b>${it.n}</b>${it.q ? `<em>${it.q}</em>` : ""}<p>${it.d || ""}</p>${extra}<div class="grow"></div>` +
  (it.use ? `<button class="use">${it.use.toUpperCase()} <kbd>E</kbd></button>` : "") +
  `</div>`;

// ---- EQUIPMENT: your pack as tiles, your modules pinned to a figure of you on the rack
const MODPOS = {
  brain: [96, 8],
  eyes: [168, 40],
  arms: [4, 118],
  legs: [168, 230],
  spine: [168, 120],
  skin: [4, 200],
  heart: [4, 40],
};
// the pack, then each module slot
function equipItems() {
  const L = packItems().map(it => ({ ...it, g: "pack" })),
    M = cyItems();
  L.push({ ...M[0], g: "tol" });
  CYSLOTS.forEach(([s, sn], i) => L.push({ ...M[i + 1], n: M[i + 1].n.replace(sn + " · ", ""), g: "mod", slot: s, sn }));
  return L;
}
function drawEquip(el, L, cur) {
  const pc = PAL[LOOK.suit] ? "#" + PAL[LOOK.suit] : "#3b5dc9",
    ac = PAL[LOOK.acc] ? "#" + PAL[LOOK.acc] : "#ffcd75",
    hd = "#" + PAL[LOOK.dark || 8];
  const mods = L.map((it, i) => [it, i]).filter(([it]) => it.g === "mod"),
    tol = L.findIndex(it => it.g === "tol");
  el.innerHTML =
    `<div class="sTop"><h2>EQUIPMENT</h2><span>${S.mag} / ${S.res} CELLS · ${L.filter(it => it.g === "pack").length} ITEMS</span></div>` +
    `<div class="sRow"><div class="rack bx">` +
    `<svg class="doll" width="104" height="240" viewBox="0 0 13 30" shape-rendering="crispEdges">` +
    `<path d="M4 0h5v1h1v4h-1v1h-5v-1h-1v-4h1z" fill="${hd}"/><path d="M5 2h3v2h-3z" fill="${ac}"/>` +
    `<path d="M3 7h7v8h-7z" fill="${pc}"/><path d="M5 9h3v2h-3z" fill="${ac}"/>` +
    `<path d="M1 7h2v8h-2zM10 7h2v8h-2zM1 15h2v2h-2zM10 15h2v2h-2z" fill="${pc}"/>` +
    `<path d="M3 16h3v11h-3zM7 16h3v11h-3zM2 27h4v2h-4zM7 27h4v2h-4z" fill="${hd}"/></svg>` +
    mods
      .map(
        ([it, i]) =>
          `<button class="chip${i === ISEL ? " sel" : ""}${/empty/.test(it.n) ? " off" : ""}" data-i="${i}" style="left:${MODPOS[it.slot][0]}px;top:${MODPOS[it.slot][1]}px"><small>${it.sn.toUpperCase()}</small><span>${it.n}</span></button>`,
      )
      .join("") +
    card(tol, "chip tol", `<small>TOLERANCE</small><span>${L[tol].q}</span>`) +
    `</div><div class="col">` +
    `<div class="tiles">${L.map((it, i) => (it.g === "pack" ? card(i, "tile", `<span>${it.n}</span><small>${it.q}</small>`) : "")).join("")}</div>` +
    detail(cur, cur.g === "pack" ? "IN YOUR PACK" : cur.g === "tol" ? "YOUR BLOOD" : cur.sn.toUpperCase() + " SLOT") +
    `</div></div>`;
}

// ---- SKILLS: five trees side by side on a circuit board, each skill wired to the one before it
function skillNodes() {
  const L = [];
  for (const T of SKTREES)
    for (const k of T.k) {
      const own = has(k.id),
        can = !own && (!k.prev || has(k.prev)) && spFree() >= k.c;
      L.push({
        n: k.n,
        T,
        k,
        own,
        can,
        q: own ? "Taken" : k.c + " point" + (k.c > 1 ? "s" : ""),
        d:
          k.d +
          (own
            ? ""
            : k.prev && !has(k.prev)
              ? " Needs " + SKN[k.prev].n + " first."
              : spFree() < k.c
                ? " Not enough points yet."
                : ""),
        use: can ? "Take skill" : null,
        fn: () => {
          if (skillTake(k.id, false)) {
            snd("blip");
            toast("<b>" + k.n + "</b><br><small>" + k.d + "</small>", 3);
          }
        },
      });
    }
  return L;
}
function drawSkills(el, L, cur) {
  let b = "";
  SKTREES.forEach((T, ti) => {
    b += `<div class="tree" style="--t:${T.c}"><small>${T.n}</small>`;
    T.k.forEach((k, ki) => {
      const i = ti * 4 + ki,
        it = L[i];
      if (ki) b += `<i class="trace${has(T.k[ki - 1].id) ? " lit" : ""}"></i>`;
      b += card(
        i,
        "node" + (it.own ? " own" : it.can ? " can" : " lock"),
        `<span>${k.n}</span><small>${it.own ? "TAKEN" : it.can ? k.c + " PT" : "LOCKED"}</small>`,
      );
    });
    b += `</div>`;
  });
  el.innerHTML =
    `<div class="sTop"><h2>SKILL TREE</h2><span>${spFree()} OF ${spTotal()} POINTS FREE · STEALTH ${stealthStat()}</span></div>` +
    `<div class="sRow"><div class="board bx">${b}</div>` +
    detail(
      cur,
      cur.T.n + " · SKILL " + (cur.T.k.indexOf(cur.k) + 1),
      `<div class="cost"><span>COST</span><b>${cur.k.c} PT</b></div>`,
    ) +
    `</div>`;
}

// ---- SHIP LOG: quests on the left (active, then done), your standing with each faction under them; a datapad shows one
function logItems() {
  const L = [];
  for (const q of QUESTS) {
    const s = qState(q);
    if (s.s === "on")
      L.push({
        g: "on",
        q: S.track === q.id ? "TRACKED" : "",
        n: q.n,
        quest: q,
        st: s,
        d: q.d,
        use: S.track === q.id ? null : "Track",
        fn: () => (S.track = q.id),
      });
  }
  for (const q of QUESTS) {
    const s = qState(q);
    if (s.s === "done") L.push({ g: "done", n: q.n, quest: q, st: s, q: "DONE", d: q.d });
  }
  if (!L.length)
    L.push({ g: "on", n: "No quests yet", q: "", d: "Explore the Concord: people with work for you will find you." });
  for (const [k, f] of Object.entries(FACTIONS)) {
    const it = factionItems().find(x => x.n === f.n);
    L.push({ g: "fac", n: f.n, q: it.q, d: it.d, v: rep(k) });
  }
  for (const it of placeItems()) L.push({ ...it, g: "place", q: it.q.toUpperCase() });
  return L;
}
function drawLog(el, L, cur) {
  let list = "",
    last = "";
  const head = { on: "ACTIVE", done: "DONE", fac: "STANDING", place: "PLACES" };
  L.forEach((it, i) => {
    if (it.g !== last) list += `<small class="sec">${head[(last = it.g)]}</small>`;
    list +=
      it.g === "fac"
        ? card(
            i,
            "qcard fac",
            `<span>${it.n}</span><span class="blk">${blocks(10, Math.round((it.v + 10) / 2), it.v >= 0 ? "#a7f070" : "#ef7d57")}</span>`,
          )
        : it.g === "place"
          ? card(i, "qcard fac", `<span>${it.n}</span><small>${it.q}</small>`)
          : card(
              i,
              "qcard",
              `<small>${it.quest && it.quest.main ? "MAIN" : "SIDE"}${it.q ? " · " + it.q : ""}</small><span>${it.n}</span>`,
            );
  });
  let extra = "",
    label = cur.g === "place" ? "PLACE" : "STANDING";
  if (cur.quest) {
    const q = cur.quest,
      s = cur.st;
    label = (q.main ? "MAIN" : "SIDE") + " QUEST · " + (s.s === "on" ? "ACTIVE" : "DONE") + " · FROM " + q.giver.toUpperCase();
    extra =
      `<small>OBJECTIVES</small><ul>` +
      q.steps
        .map((st, i) =>
          s.s === "done" || i < s.i ? `<li class="ok">${st.t}</li>` : i === s.i ? `<li class="now">${st.t}</li>` : "",
        )
        .join("") +
      `</ul>` +
      (s.s === "done" && s.o ? `<div class="cost"><span>OUTCOME</span><b>${s.o}</b></div>` : "");
  }
  el.innerHTML =
    `<div class="sTop"><h2>SHIP LOG</h2><span>DAY ${Math.floor((S.clock || 0) / 1440) + 1} · ${L.filter(x => x.g === "on" && x.quest).length} ACTIVE</span></div>` +
    `<div class="sRow"><div class="qlist">${list}</div>${detail(cur, label, extra).replace('class="det bx"', 'class="det bx pad"')}</div>`;
}

// ---- MAP: the deck around you as a 3D hologram on a round projector table
const HOLO = { a: 0.7, ta: 0.7, z: 1, tz: 1, tilt: 0.5, cx: 0, cy: 0, idle: 0, c: null, drag: null, last: 0 };
// what you can pick on the map: you, your tracked goal, then landmarks from near to far
function mapItems() {
  if (MODE !== "walk" || !CUR || !CUR.MAP) return [{ n: "No deck under you", q: "", d: "The map shows the deck you stand on." }];
  const L = [{ n: "You", q: "here", d: "Where you stand. The hologram turns around you.", x: P.x, y: P.y, c: "#f4f4f4", s: "" }];
  const q = S.track && QI[S.track],
    st = q && qState(q),
    tg = st && st.s === "on" ? qTarget(st.step.at) : null;
  if (tg) L.push({ n: q.n, q: "", d: st.step.t, x: tg[0], y: tg[1], c: "#ffcd75", s: "◆", goal: 1 });
  const marks = (CUR.kind === "inside" ? [] : CUR._mm || (CUR._mm = mapMarks(CUR))).slice();
  marks.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  for (const m of marks.slice(0, 24)) L.push({ ...m, q: "", d: "" });
  for (const it of L)
    if (it.x != null && it !== L[0]) {
      const dx = it.x - P.x,
        dy = it.y - P.y;
      it.q =
        Math.round(Math.hypot(dx, dy) * 2) +
        " m " +
        "E SE S SW W NW N NE".split(" ")[Math.round(Math.atan2(dy, dx) / (PI / 4) + 8) % 8];
      it.d = it.d || "A landmark on this deck.";
    }
  return L;
}
function drawMapScr(el, L, cur) {
  const nm = CUR && CUR.region ? CUR.region() : CUR ? CUR.n || CUR.id : "";
  if (!HOLO.c) {
    HOLO.c = document.createElement("canvas");
    HOLO.c.width = 360;
    HOLO.c.height = 250;
    HOLO.c.className = "holo";
    holoMouse(HOLO.c);
  }
  el.innerHTML =
    `<div class="sTop"><h2>MAP</h2><span>${String(nm).toUpperCase()}</span></div>` +
    `<div class="stage bx"><div class="hctl"><button data-h="-1">◄</button><small>TURN</small><button data-h="1">►</button>` +
    `<button data-z="-1">+</button><button data-z="1">-</button></div>` +
    `<div class="legend bx"><span><i style="background:#f4f4f4"></i>YOU</span><span><i style="background:#ffcd75"></i>GOAL</span>` +
    `<span><i style="background:#73eff7"></i>STATION</span><span><i style="background:#ff6b6b"></i>CLINIC</span></div>` +
    `<div class="mcard bx"><small>${ISEL + 1} / ${L.length}</small><b>${cur.n}</b><em>${cur.q}</em><p>${cur.d}</p>` +
    `<div class="hpick">${card(Math.max(0, ISEL - 1), "mini", "◄ prev")}${card(Math.min(L.length - 1, ISEL + 1), "mini", "next ►")}</div></div></div>`;
  el.querySelector(".stage").prepend(HOLO.c);
  el.querySelectorAll("[data-h]").forEach(b => (b.onclick = () => holoTurn(+b.dataset.h)));
  el.querySelectorAll("[data-z]").forEach(b => (b.onclick = () => holoZoom(+b.dataset.z)));
  HOLO.last = 0;
}
// turn the hologram an eighth of a turn
function holoTurn(d) {
  HOLO.ta += (d * PI) / 4;
  HOLO.idle = 0;
}
// zoom in (-1) or out (1)
function holoZoom(d) {
  HOLO.tz = clamp(HOLO.tz * (d > 0 ? 1.3 : 1 / 1.3), 0.45, 2.6);
  HOLO.idle = 0;
}
// drag to turn and tilt, scroll to zoom
function holoMouse(c) {
  c.onpointerdown = e => {
    HOLO.drag = [e.clientX, e.clientY];
    c.setPointerCapture(e.pointerId);
  };
  c.onpointermove = e => {
    if (!HOLO.drag) return;
    HOLO.ta += (e.clientX - HOLO.drag[0]) * 0.01;
    HOLO.a = HOLO.ta;
    HOLO.tilt = clamp(HOLO.tilt + (e.clientY - HOLO.drag[1]) * 0.004, 0.28, 0.85);
    HOLO.drag = [e.clientX, e.clientY];
    HOLO.idle = 0;
  };
  c.onpointerup = () => (HOLO.drag = null);
  c.onwheel = e => {
    e.preventDefault();
    holoZoom(e.deltaY > 0 ? 1 : -1);
  };
}
// the deck's floor as a flat picture: walkable cells glow faintly, with a grid every four cells
function holoBase(L) {
  if (L._holo) return L._holo;
  const c = document.createElement("canvas");
  c.width = L.MW;
  c.height = L.MH;
  const g = c.getContext("2d");
  for (let y = 0; y < L.MH; y++)
    for (let x = 0; x < L.MW; x++) {
      const t = L.MAP[y][x];
      if (t !== "." && t !== "D" && t !== "E") continue;
      g.fillStyle = t === "E" ? "#ffcd75" : t === "D" ? "#41a6f6" : x % 4 === 0 || y % 4 === 0 ? "#2b4688" : "#1f2c5c";
      g.fillRect(x, y, 1, 1);
    }
  return (L._holo = c);
}
const HSIDE = ["#1d2650", "#29366f", "#3b5dc9", "#41a6f6"];
// how tall a wall cell stands in the hologram
function holoH(L, x, y) {
  const t = L.MAP[y] && L.MAP[y][x];
  if (!t || t === "." || t === "E") return 0;
  if (t === "D") return 0.3;
  if (L.kind === "inside") return 1;
  const b = L.bix ? L.bix[y * L.MW + x] : -1;
  return b >= 0 ? 1.6 + ((b * 7) % 5) * 0.45 : 1.25;
}
const HCELLS = [];
// draw the hologram: the table, the floor, every wall as a block, then the pins
function holoDraw() {
  const c = HOLO.c,
    g = c.getContext("2d"),
    W = c.width,
    H = c.height;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  const rx = W * 0.44,
    ty = HOLO.tilt,
    ry = rx * ty,
    ox = W / 2,
    oy = H * 0.56;
  // the projector table: a thick disc under the picture
  for (let k = 10; k > 0; k -= 2) {
    g.fillStyle = k > 6 ? "#0b0c14" : "#141a38";
    g.beginPath();
    g.ellipse(ox, oy + k, rx + 6, ry + 6 * ty, 0, 0, 7);
    g.fill();
  }
  g.strokeStyle = "#29366f";
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(ox, oy, rx + 5, ry + 5 * ty, 0, 0, 7);
  g.stroke();
  const L = CUR;
  if (MODE !== "walk" || !L || !L.MAP) {
    g.fillStyle = "#73eff7";
    g.font = "8px Silkscreen";
    g.textAlign = "center";
    g.fillText("NO DECK UNDER YOU", ox, oy);
    return;
  }
  const R = Math.min(L.kind === "inside" ? 12 : 24, Math.max(L.MW, L.MH) * 0.62) * HOLO.z,
    s = rx / R,
    hz = s * 0.95,
    co = Math.cos(HOLO.a),
    si = Math.sin(HOLO.a),
    cx = HOLO.cx,
    cy = HOLO.cy;
  const prj = (x, y, z) => {
    const dx = x - cx,
      dy = y - cy;
    return [ox + (dx * co - dy * si) * s, oy + (dx * si + dy * co) * s * ty - z * hz];
  };
  // the floor, drawn as one tilted picture inside the round table
  g.save();
  g.beginPath();
  g.ellipse(ox, oy, rx, ry, 0, 0, 7);
  g.fillStyle = "#0c1230";
  g.fill();
  g.clip();
  g.imageSmoothingEnabled = false;
  g.setTransform(s * co, s * ty * si, -s * si, s * ty * co, ox - s * (co * cx - si * cy), oy - s * ty * (si * cx + co * cy));
  g.drawImage(holoBase(L), 0, 0);
  g.restore();
  // the walls near you, far ones first
  HCELLS.length = 0;
  const r0 = Math.ceil(R);
  for (let y = Math.max(0, (cy | 0) - r0); y <= Math.min(L.MH - 1, (cy | 0) + r0); y++)
    for (let x = Math.max(0, (cx | 0) - r0); x <= Math.min(L.MW - 1, (cx | 0) + r0); x++) {
      const dx = x + 0.5 - cx,
        dy = y + 0.5 - cy;
      if (dx * dx + dy * dy > R * R) continue;
      const h = holoH(L, x, y);
      if (h > 0) HCELLS.push(((dx * si + dy * co + 1000) * 65536) | 0, x, y, h);
    }
  const order = [];
  for (let i = 0; i < HCELLS.length; i += 4) order.push(i);
  order.sort((a, b) => HCELLS[a] - HCELLS[b]);
  const quad = (a, b, cc, d, col) => {
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(a[0], a[1]);
    g.lineTo(b[0], b[1]);
    g.lineTo(cc[0], cc[1]);
    g.lineTo(d[0], d[1]);
    g.fill();
  };
  const SIDES = [
    [0, -1, 0, 0, 1, 0],
    [0, 1, 0, 1, 1, 1],
    [-1, 0, 0, 0, 0, 1],
    [1, 0, 1, 0, 1, 1],
  ];
  for (const i of order) {
    const x = HCELLS[i + 1],
      y = HCELLS[i + 2],
      h = HCELLS[i + 3];
    for (const [nx, ny, ax, ay, bx, by] of SIDES) {
      if (nx * si + ny * co <= 0) continue;
      const nh = holoH(L, x + nx, y + ny);
      if (nh >= h) continue;
      const lit = nx * co - ny * si,
        col = HSIDE[Math.max(0, Math.min(3, Math.round(1.6 + lit * 1.4 + (h > 2 ? 0.4 : 0))))];
      quad(prj(x + ax, y + ay, nh), prj(x + bx, y + by, nh), prj(x + bx, y + by, h), prj(x + ax, y + ay, h), col);
    }
    quad(
      prj(x, y, h),
      prj(x + 1, y, h),
      prj(x + 1, y + 1, h),
      prj(x, y + 1, h),
      h < 0.5 ? "#41a6f6" : h > 2 ? "#94e6f2" : "#73eff7",
    );
  }
  // pins: a thin beam up from the floor and a marker on top; the chosen one carries its name
  const L2 = invItems();
  g.font = "8px Silkscreen";
  g.textAlign = "center";
  g.textBaseline = "middle";
  L2.forEach((it, i) => {
    if (it.x == null) return;
    const dx = it.x - cx,
      dy = it.y - cy,
      far = Math.hypot(dx, dy) > R * 0.96,
      sel = i === ISEL;
    if (far) {
      if (!it.goal && !sel) return;
      const u = dx * co - dy * si,
        v = dx * si + dy * co,
        k = Math.hypot(u, v);
      const X = ox + (u / k) * rx,
        Y = oy + (v / k) * ry;
      g.fillStyle = it.c;
      g.fillRect((X - 3) | 0, (Y - 3) | 0, 6, 6);
      if (sel) g.fillText(it.n.toUpperCase(), X, Y - 9);
      return;
    }
    const top = it.goal ? 4.5 : i === 0 ? 2.4 : 3,
      a = prj(it.x, it.y, 0),
      b = prj(it.x, it.y, top);
    g.fillStyle = it.c;
    g.globalAlpha = 0.55;
    g.fillRect(a[0] | 0, b[1] | 0, it.goal ? 2 : 1, (a[1] - b[1]) | 0);
    g.globalAlpha = 1;
    if (i === 0) {
      const fx = Math.cos(P.a),
        fy = Math.sin(P.a);
      const k = 1 + R / 24,
        f = prj(it.x + fx * 1.6 * k, it.y + fy * 1.6 * k, 0),
        l = prj(it.x - fx * 0.6 * k - fy * 0.9 * k, it.y - fy * 0.6 * k + fx * 0.9 * k, 0),
        r = prj(it.x - fx * 0.6 * k + fy * 0.9 * k, it.y - fy * 0.6 * k - fx * 0.9 * k, 0),
        m = prj(it.x - fx * 0.1 * k, it.y - fy * 0.1 * k, 0);
      quad(f, l, m, r, "#f4f4f4");
    } else {
      const z = sel ? 5 : 3;
      g.fillStyle = "#0b0c14";
      g.fillRect((b[0] - z - 1) | 0, (b[1] - z - 1) | 0, z * 2 + 2, z * 2 + 2);
      g.fillStyle = it.c;
      g.fillRect((b[0] - z) | 0, (b[1] - z) | 0, z * 2, z * 2);
      if (it.s && z > 3) {
        g.fillStyle = "#0b0c14";
        g.fillText(it.s, b[0], b[1] + 1);
      }
    }
    if (sel) {
      const t = it.n.toUpperCase(),
        w = g.measureText(t).width + 8;
      g.fillStyle = "#0b0c14";
      g.fillRect((b[0] - w / 2) | 0, (b[1] - 19) | 0, w | 0, 11);
      g.fillStyle = it.c;
      g.fillText(t, b[0], b[1] - 13);
    }
  });
  // hologram lines and a faint flicker
  g.fillStyle = "#0b0c1440";
  for (let y = (TIME * 20) & 1; y < H; y += 2) g.fillRect(0, y, W, 1);
  // the table's rim with tick marks that turn with the map
  g.strokeStyle = "#73eff7";
  g.lineWidth = 1;
  g.beginPath();
  g.ellipse(ox, oy, rx, ry, 0, 0, 7);
  g.stroke();
  g.fillStyle = "#73eff7";
  for (let k = 0; k < 16; k++) {
    const q = k * (PI / 8) + HOLO.a;
    g.fillRect((ox + Math.cos(q) * (rx + 3)) | 0, (oy + Math.sin(q) * (ry + 3 * ty)) | 0, k % 4 ? 1 : 2, k % 4 ? 1 : 2);
  }
  const n = prj(cx, cy - R * 1.08, 0);
  g.fillStyle = "#ffcd75";
  g.fillText("N", n[0], n[1]);
}
// keep the menu alive while it is open: the wheel's light swings to the chosen screen, the hologram turns
const RING = { a: -90, t: 0 };
function suitStart() {
  if (RING.t) return;
  RING.t = performance.now();
  const tm = $("suit");
  $("inv").onmousemove = e => {
    const x = e.clientX / innerWidth - 0.5,
      y = e.clientY / innerHeight - 0.5;
    tm.style.transform = `rotateY(${(x * 5).toFixed(2)}deg) rotateX(${(-y * 4).toFixed(2)}deg)`;
  };
  const step = now => {
    if (!INVO) return (RING.t = 0);
    const dt = Math.min(0.1, (now - RING.t) / 1000);
    RING.t = now;
    let d = SUITS[ITAB].ang - RING.a;
    d = ((d + 540) % 360) - 180;
    RING.a += d * Math.min(1, dt * 9);
    ringDraw();
    if (ITAB === 3 && HOLO.c) {
      const it = invItems()[ISEL];
      HOLO.idle += dt;
      if (HOLO.idle > 3 && !HOLO.drag) HOLO.ta += dt * 0.12;
      HOLO.a += (HOLO.ta - HOLO.a) * Math.min(1, dt * 6);
      HOLO.z += (HOLO.tz - HOLO.z) * Math.min(1, dt * 6);
      if (it && it.x != null) {
        HOLO.cx += (it.x - HOLO.cx) * Math.min(1, dt * 5);
        HOLO.cy += (it.y - HOLO.cy) * Math.min(1, dt * 5);
      }
      holoDraw();
    }
    requestAnimationFrame(step);
  };
  if (P) ((HOLO.cx = P.x), (HOLO.cy = P.y));
  requestAnimationFrame(step);
}
// the wheel's ring in big pixels: a thick disc with a lit arc toward the chosen screen
function ringDraw() {
  const c = $("sRing"),
    g = c.getContext("2d"),
    T = SUITS[ITAB];
  g.clearRect(0, 0, 48, 48);
  for (let pass = 0; pass < 2; pass++)
    for (let y = 0; y < 48; y++)
      for (let x = 0; x < 48; x++) {
        const dx = x + 0.5 - 24,
          dy = y + 0.5 - 24 - (pass ? 0 : 1.5),
          d = Math.hypot(dx, dy);
        let df = Math.abs((Math.atan2(dy, dx) * 180) / PI - RING.a);
        if (df > 180) df = 360 - df;
        let col = null;
        if (Math.abs(d - 21) < 1.6) col = df < 38 ? T.a : T.d;
        else if (Math.abs(d - 17.5) < 0.8 && (x + y) % 2 === 0) col = T.d;
        else if (Math.abs(d - 11) < 0.9) col = T.d;
        else if (d < 10.5) col = "#0b0c14";
        if (!col) continue;
        g.fillStyle = pass ? col : "#05060c";
        g.fillRect(x, y, 1, 1);
      }
}

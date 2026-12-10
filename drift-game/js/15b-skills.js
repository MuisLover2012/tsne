// ===== skills: levels, five stats and their skill trees (the tables are data in content/skills.js) =====
// You earn XP from kills (the "kill" and "killcam" events); each level gives a stat point and a perk point (LEVELUP);
// while testing (LEVELUP.free, or SK.free) points never run out. The five stats (Body, Endurance, Reflex, Nerve, Focus)
// go from 0 to 10 and each point adds a little to some game stats. Perks sit in trees (TREES): one root, branching
// down; a perk needs a rank of the perk above it, and its tier (depth) needs the tree's stat at TIER_NEED (a bridge
// tree between two stats goes by their average). Everything works through stat modifiers (05b); perks tied to a gun
// type or a moment ("when") are switched on and off as that changes (skillLive). A few perks do something the stats
// can't, through events: bullet dodge and slide focus (slow motion), adrenaline (heal on a kill), hot swap (rounds on
// a kill); the abilities ("act") live in 15c-abilities. The Skills screen (skillsTab, used by 18b-menu) draws each tree as a tree.
// testLevel spends a level's points the way a build would (for the difficulty bots). Saved.
const SK = { lv: 1, xp: 0, stat: {}, perk: {}, free: LEVELUP.free, lastShot: -9, live: "" };
const PERK_BY = {};
const TREE_BY = Object.fromEntries(TREES.map(T => [T.id, T]));
for (const T of TREES) for (const k of T.k) PERK_BY[k.id] = { ...k, tree: T.id };
// how deep each perk sits (the root is 0) and the perks right under it
for (const k of Object.values(PERK_BY)) {
  k.kids = Object.values(PERK_BY).filter(c => c.up === k.id);
  for (let p = k, d = 0; ; p = PERK_BY[p.up], d++)
    if (!p.up) {
      k.tier = d;
      break;
    }
}
const STAT_BY = Object.fromEntries(STATS.map(a => [a.id, a]));
const rankOf = id => (STAT_BY[id] ? SK.stat[id] : SK.perk[id]) || 0;
const spentOn = o => Object.values(o).reduce((n, r) => n + r, 0);
const statPtsFree = () => (SK.free ? Infinity : LEVELUP.statStart + LEVELUP.statPer * (SK.lv - 1) - spentOn(SK.stat));
const perkPtsFree = () => (SK.free ? Infinity : LEVELUP.perkStart + LEVELUP.perkPer * (SK.lv - 1) - spentOn(SK.perk));
// all unspent points (the suit menu's wheel shows it)
const skillPtsFree = () => statPtsFree() + perkPtsFree();
// a tree's level: its stat, or the average of a bridge's two stats
const treeLevel = T => T.stats.reduce((n, s) => n + rankOf(s), 0) / T.stats.length;
// what a tree's level must reach for a perk at this tier
const tierNeed = k => TIER_NEED[Math.min(k.tier, TIER_NEED.length - 1)];
// what one modifier table does at a given rank, as { key: { add, mul } }
function modsAt(per, r) {
  const out = {};
  for (const [key, m] of Object.entries(per)) {
    const n = m.every ? Math.floor(r / m.every) : r;
    out[key] = { add: (m.add || 0) * n, mul: m.mul ? Math.max(0.05, 1 + m.mul * n) : 1 };
  }
  return out;
}
// the tree's stats, written out ("Body", or "Body + Reflex average")
const treeStatName = T => T.stats.map(s => STAT_BY[s].n).join(" + ") + (T.stats.length > 1 ? " average" : "");
// what stops you raising a stat or perk now ("" when nothing does)
function skillBlock(id) {
  if (STAT_BY[id]) return SK.stat[id] >= 10 ? "At the top." : statPtsFree() < 1 ? "No stat points free." : "";
  const k = PERK_BY[id],
    T = TREE_BY[k.tree];
  if (rankOf(id) >= k.max) return "At the top rank.";
  if (k.up && !rankOf(k.up)) return "Needs " + PERK_BY[k.up].n + " first.";
  if (treeLevel(T) < tierNeed(k)) return `Needs ${treeStatName(T)} ${tierNeed(k)}.`;
  return perkPtsFree() < 1 ? "No perk points free." : "";
}
// what stops you taking a rank back ("" when nothing does): a perk under it that you still have
function unlearnBlock(id) {
  if (!rankOf(id)) return "Nothing to give back.";
  const k = PERK_BY[id];
  if (k && rankOf(id) === 1 && k.kids.some(c => rankOf(c.id))) return "Give back the perks under it first.";
  return "";
}
// does this perk work right now (its gun type and moment)
function perkOn(k) {
  if (k.guns && !k.guns.includes(weaponNow().t)) return false;
  if (!k.when) return true;
  if (k.when === "still") return Math.hypot(P.vx || 0, P.vy || 0) < 0.4;
  if (k.when === "firing") return TIME - SK.lastShot < 0.5;
  if (k.when === "slow") return SLOWMO.t > 0;
  if (k.when === "low") return S.hp > 0 && S.hp < S.maxHp / 3;
  if (k.when === "moving") return P.dodgeT > 0 || P.slide > 0 || P.jz > 0;
  if (k.when === "light") return armorLight();
  return true;
}
// put stats and always-on perks in place as stat modifiers (after any change of ranks)
function applySkills() {
  dropMods("skill");
  for (const A of STATS) if (SK.stat[A.id]) addModsAt("skill", A.per, SK.stat[A.id]);
  for (const id in SK.perk) if (!PERK_BY[id].guns && !PERK_BY[id].when) addPerkMods("skill", PERK_BY[id], SK.perk[id]);
  SK.live = null; // the gun- and moment-bound perks are redone next frame
  // more or less health now: keep the same damage taken
  const m = Math.round(stat("maxHp", 100));
  if (S.maxHp && m !== S.maxHp) {
    S.hp = Math.max(1, Math.min(m, S.hp + m - S.maxHp));
    S.maxHp = m;
  }
}
// add a table of per-rank modifiers at a rank, from a source
function addModsAt(src, per, r) {
  for (const [key, m] of Object.entries(modsAt(per, r))) addMod(src, key, m);
}
// add a perk's modifiers at a rank: each stage's own when per is a list, else add × rank and mul to the power of rank
function addPerkMods(src, k, r) {
  const stages = Array.isArray(k.per) ? k.per.slice(0, r) : [k.per];
  for (const per of stages)
    for (const [key, m] of Object.entries(per)) {
      const n = Array.isArray(k.per) ? 1 : r;
      addMod(src, key, { add: (m.add || 0) * n, mul: m.mul == null ? 1 : m.mul ** n });
    }
}
// once a frame: switch the gun- and moment-bound perks on or off when that changes
function skillLive() {
  const on = Object.keys(SK.perk).filter(id => (PERK_BY[id].guns || PERK_BY[id].when) && perkOn(PERK_BY[id])),
    sig = on.join();
  if (sig === SK.live) return;
  SK.live = sig;
  dropMods("skill-live");
  for (const id of on) addPerkMods("skill-live", PERK_BY[id], SK.perk[id]);
}
// raise a stat or perk one rank, if nothing stops you
function learnSkill(id) {
  if (skillBlock(id)) return false;
  const o = STAT_BY[id] ? SK.stat : SK.perk;
  o[id] = (o[id] || 0) + 1;
  applySkills();
  return true;
}
// take one rank back, if no perk under it still needs it
function unlearnSkill(id) {
  if (unlearnBlock(id)) return false;
  const o = STAT_BY[id] ? SK.stat : SK.perk;
  if (!--o[id]) delete o[id];
  applySkills();
  return true;
}
// give back every point
function resetSkills() {
  SK.stat = {};
  SK.perk = {};
  applySkills();
}
// earn XP; each level reached says so
function gainXp(n) {
  if (SK.lv >= LEVELUP.max) return;
  SK.xp += n;
  while (SK.lv < LEVELUP.max && SK.xp >= LEVELUP.xp(SK.lv)) {
    SK.xp -= LEVELUP.xp(SK.lv);
    SK.lv++;
    toast(
      `Level ${SK.lv}<br><small>+${LEVELUP.statPer} stat, +${LEVELUP.perkPer} perk point · open Skills (View, up)</small>`,
      2.6,
    );
    sfx("tink");
  }
}
// a test character: level lv with its points spent the way this build would (PLANS): stats in turn, then perks in
// its trees from the top down, each as far as the points and stats allow. Points are counted, not free
function testLevel(lv) {
  SK.lv = lv;
  SK.xp = 0;
  SK.free = false;
  resetSkills();
  const plan = PLANS[BUILD] || PLANS.none;
  for (let i = 0; statPtsFree() > 0 && i < 60; i++) learnSkill(plan.stats[i % plan.stats.length]);
  const order = plan.trees.flatMap(t => [...TREE_BY[t].k].sort((a, b) => PERK_BY[a.id].tier - PERK_BY[b.id].tier));
  for (let again = true; again && perkPtsFree() > 0; ) {
    again = false;
    for (const k of order) if (learnSkill(k.id)) again = true;
  }
  resetRoom(); // a fresh room so the new health and kit apply
}
// slow motion from a skill: longer with Focus; focusSelf (Predator time) lets you move faster inside it
function focusSlow(len, k) {
  slowMo(len * stat("focusLen", 1), k, "focus");
}

on("kill", h => {
  if (!ENEMIES.includes(h.who)) return; // only guards count, not the market's people
  gainXp(XP_FOR[h.how] || 20);
  const ad = rankOf("adrenaline");
  if (ad && S.hp > 0) S.hp = Math.min(S.maxHp, S.hp + 6 * ad);
  if (rankOf("hotswap")) S.mag = Math.min(MAGN(), S.mag + Math.ceil(MAGN() / 3));
});
on("killcam", () => gainXp(XP_FOR.killcam));
// bullet dodge: a bolt through your dodge slows the world, longer each stage (a build's bullet time counts as rank 1);
// at stage 3 the world slows by half and Predator-style you keep most of your own speed (focusSelf)
on("dodged", () => {
  const r = Math.round(stat("bulletTime", 0));
  if (r > 0) focusSlow(0.6 + 0.4 * r, r >= 3 ? 0.5 : 0.3);
});
// slide focus: a slide while guards are after you
on("slide", () => {
  const r = rankOf("slide");
  if (r && ENEMIES.some(e => !e.dead && (e.aggro || HOSTILE))) focusSlow(0.5 + 0.35 * r, 0.35);
});
on("shot", () => (SK.lastShot = TIME));
// Endurance and some perks: you take less damage
on("youhurt", h => (h.dmg *= stat("dmgTaken", 1)));
on("tick", skillLive);
on("reset", () => (SK.live = null));
// only the ids the tables still have (an old save may hold stats or perks that have since gone)
const knownRanks = (o, by) => Object.fromEntries(Object.entries(o || {}).filter(([id]) => by[id]));
saveable(
  "skills",
  () => ({ lv: SK.lv, xp: SK.xp, stat: SK.stat, perk: SK.perk, free: SK.free }),
  d => {
    Object.assign(SK, {
      lv: d.lv || 1,
      xp: d.xp || 0,
      stat: knownRanks(d.stat, STAT_BY),
      perk: knownRanks(d.perk, PERK_BY),
      free: d.free ?? LEVELUP.free,
    });
    applySkills();
  },
);

// ---- the Skills screen (a tab of the suit menu, 18b): an Overview, then every tree, along the top. The Overview is
// the map of it all: the five stats in a ring, each bridge tree on the line between its two stats; pick a stat to raise
// it, pick either to open its tree. A tree is drawn as a tree: the root at the top, each perk under the one it grows
// from, lines between them, each row's need on the left and each branch's name under it
const SKILL_GROUPS = [{ id: "Overview", n: "Overview" }, ...TREES.map(T => ({ id: T.id, n: T.n }))];
let SKILL_GROUP = "Overview";
const TREE_CELL = { w: 150, h: 86, bw: 132, bh: 54, left: 70, foot: 30 }; // a perk's cell and box, the need column, branch names
const RING = { w: 580, h: 420, rx: 235, ry: 170, sw: 112, sh: 58, bw: 112, bh: 40 }; // the Overview's ring: its size, stat and bridge boxes
const BRIDGES = TREES.filter(T => T.stats.length > 1);
const isOverview = () => SKILL_GROUP === "Overview";
// the ids shown in the picked group: on the Overview the stats and the bridge trees ("tree:" + id)
const skillIds = () =>
  isOverview() ? [...STATS.map(a => a.id), ...BRIDGES.map(T => "tree:" + T.id)] : TREE_BY[SKILL_GROUP].k.map(k => k.id);
// pips for a rank out of max
const pips = (r, max) => "●".repeat(r) + "○".repeat(max - r);
// where each perk of a tree sits: its row is its depth; its column is the middle of the leaves under it
function treeLayout(T) {
  const at = {};
  let leaf = 0;
  const place = k => {
    if (!k.kids.length) at[k.id] = { x: leaf++, y: k.tier };
    else {
      const xs = k.kids.map(c => place(c).x);
      at[k.id] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: k.tier };
    }
    return at[k.id];
  };
  for (const k of T.k) if (!k.up) place(PERK_BY[k.id]);
  return { at, cols: leaf, rows: 1 + Math.max(...Object.values(at).map(p => p.y)) };
}
// a tree, drawn: lines from each perk down to the ones under it, the perks as boxes, the stat each row needs
function treeHtml(T, pick) {
  const L = treeLayout(T),
    C = TREE_CELL,
    cx = p => C.left + p.x * C.w + C.w / 2,
    cy = p => p.y * C.h + C.bh / 2,
    w = C.left + L.cols * C.w,
    h = (L.rows - 1) * C.h + C.bh,
    lvl = treeLevel(T);
  let lines = "";
  for (const k of T.k) {
    if (!k.up) continue;
    const a = L.at[k.up],
      b = L.at[k.id],
      my = (cy(a) + cy(b)) / 2;
    lines += `<path class="${rankOf(k.up) ? "lit" : ""}" d="M${cx(a)} ${a.y * C.h + C.bh}V${my}H${cx(b)}V${b.y * C.h}"/>`; // edge to edge: the boxes stay hollow
  }
  let rows = "";
  for (let y = 0; y < L.rows; y++) {
    const n = TIER_NEED[Math.min(y, TIER_NEED.length - 1)];
    rows += `<span class="tNeed${lvl >= n ? " ok" : ""}" style="top:${y * C.h + C.bh / 2 - 8}px">${n ? "≥ " + n : "root"}</span>`;
  }
  const feet = T.k
    .filter(k => k.branch)
    .map(k => `<span class="tBranch" style="left:${cx(L.at[k.id]) - C.w / 2}px;top:${h + 8}px;width:${C.w}px">${k.branch}</span>`)
    .join("");
  const boxes = T.k
    .map(k => {
      const p = L.at[k.id],
        r = rankOf(k.id),
        state = r ? (r >= k.max ? " own full" : " own") : skillBlock(k.id) ? " locked" : " open";
      return (
        `<button class="tNode${state}${k.id === pick ? " on" : ""}" data-k="i:${k.id}" ` +
        `style="left:${cx(p) - C.bw / 2}px;top:${p.y * C.h}px;width:${C.bw}px;height:${C.bh}px">` +
        `<span>${k.n}</span><em>${pips(r, k.max)}</em></button>`
      );
    })
    .join("");
  return (
    treeHeadHtml(T) +
    `<div class="sSkTree" style="width:${w}px;height:${h + C.foot}px"><svg width="${w}" height="${h}">${lines}</svg>${rows}${boxes}${feet}</div>`
  );
}
// a tree's level, written short (a bridge's average can be a half)
const lvlText = T => (Number.isInteger(treeLevel(T)) ? treeLevel(T) : treeLevel(T).toFixed(1));
// what a tree is and how it hangs together: what it's for, which stat opens its rows, and what it connects to
function treeLinks(T) {
  if (T.stats.length > 1)
    return `A bridge between ${T.stats.map(s => STAT_BY[s].n).join(" and ")}: its rows open by their average (now ${lvlText(T)}).`;
  const br = BRIDGES.filter(B => B.stats.includes(T.stats[0])).map(
    B => `${B.n} (with ${STAT_BY[B.stats.find(s => s !== T.stats[0])].n})`,
  );
  return `Its rows open as ${STAT_BY[T.stats[0]].n} rises (now ${lvlText(T)}). ${STAT_BY[T.stats[0]].n} also opens the bridges ${br.join(" and ")}.`;
}
// the line over a tree: its name, what it's for and how it connects
function treeHeadHtml(T) {
  return `<p class="tHead">${T.n} · ${treeStatName(T)} ${lvlText(T)}</p><p class="tAbout">${T.d}<br><span>${treeLinks(T)}</span></p>`;
}
// the Overview: the five stats round a ring (in the order the bridges join them), a bridge tree on each line
function ringHtml(pick) {
  const R = RING,
    at = i => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
      return [R.w / 2 + R.rx * Math.cos(a), R.h / 2 + 20 + R.ry * Math.sin(a)];
    },
    order = ["body", "ref", "nrv", "foc", "end"], // the ring: each next to the two it shares a bridge with
    // a line from box a (centre, half size) to box b, cut back to their edges so the boxes stay hollow
    seg = (x1, y1, w1, h1, x2, y2, w2, h2) => {
      const dx = x2 - x1,
        dy = y2 - y1,
        cut = (w, h) => Math.min(w / Math.abs(dx || 1e-9), h / Math.abs(dy || 1e-9)) + 0.04,
        t1 = cut(w1, h1),
        t2 = 1 - cut(w2, h2);
      return `<path d="M${x1 + dx * t1} ${y1 + dy * t1}L${x1 + dx * t2} ${y1 + dy * t2}"/>`;
    },
    pts = order.map((s, i) => at(i)),
    box = (k, x, y, w, h, cls, html) =>
      `<button class="${cls}${k === pick ? " on" : ""}" data-k="i:${k}" style="left:${x - w / 2}px;top:${y - h / 2}px;width:${w}px;height:${h}px">${html}</button>`;
  let lines = "",
    boxes = "";
  order.forEach((s, i) => {
    const [x, y] = pts[i],
      [x2, y2] = pts[(i + 1) % 5],
      B = BRIDGES.find(T => T.stats.includes(s) && T.stats.includes(order[(i + 1) % 5]));
    const [bx, by] = [(x + x2) / 2, (y + y2) / 2];
    lines +=
      seg(x, y, R.sw / 2, R.sh / 2, bx, by, R.bw / 2, R.bh / 2) + seg(bx, by, R.bw / 2, R.bh / 2, x2, y2, R.sw / 2, R.sh / 2);
    boxes += box(
      s,
      x,
      y,
      R.sw,
      R.sh,
      "rStat" + (rankOf(s) ? " own" : ""),
      `<span>${STAT_BY[s].n}</span><em>${rankOf(s)} / 10</em>`,
    );
    boxes += box("tree:" + B.id, (x + x2) / 2, (y + y2) / 2, R.bw, R.bh, "rBridge", `<span>${B.n}</span>`);
  });
  return (
    `<p class="tHead">Five stats, ten trees</p><p class="tAbout">Each stat has its own tree. Between each two neighbours sits a ` +
    `bridge tree that grows with both. Pick a stat to raise it; pick any box to open its tree.</p>` +
    `<div class="sRing" style="width:${R.w}px;height:${R.h + 20}px"><svg width="${R.w}" height="${R.h + 20}">${lines}</svg>${boxes}</div>`
  );
}
// the right-hand side on the Overview for a bridge tree: what it is, its branches, and a way in
function treeCardHtml(T) {
  return (
    `<h3>${T.n}</h3><p><small>Bridge tree · ${T.stats.map(s => STAT_BY[s].n).join(" + ")}</small></p><p>${T.d}</p>` +
    `<p class="sNote">${treeLinks(T)}</p>` +
    `<p class="sNote">Branches: ${T.k
      .filter(k => k.branch)
      .map(k => k.branch)
      .join(", ")}. ${T.k.filter(k => rankOf(k.id)).length} of ${T.k.length} perks learnt.</p>` +
    sBtn("open", "Open the tree", "btn alt")
  );
}
// the trees a stat feeds: its own and the two bridges it is part of
const treesOf = s => TREES.filter(T => T.stats.includes(s)).map(T => T.n);
// the right-hand side: what the picked stat or perk does and the buttons for it
function skillDetailHtml(id) {
  if (id.startsWith("tree:")) return treeCardHtml(TREE_BY[id.slice(5)]);
  const A = STAT_BY[id],
    k = A || PERK_BY[id],
    r = rankOf(id),
    why = skillBlock(id),
    T = !A && TREE_BY[k.tree],
    tags = A
      ? `Stat · ${r} of 10`
      : `${T.n} · rank ${r} of ${k.max}` +
        (k.guns ? " · " + k.guns.map(t => WTYPES[t].n).join(", ") : "") +
        (k.when
          ? " · only when " +
            {
              still: "still",
              firing: "firing",
              slow: "in slow motion",
              low: "low on health",
              moving: "dodging, sliding or jumping",
              light: "in light armour",
            }[k.when]
          : "");
  return (
    `<h3>${k.n}</h3><p><small>${tags}</small></p><p>${k.d}</p>` +
    (!A && k.stages
      ? `<ol class="sStages">${k.stages.map((t, i) => `<li class="${i < r ? "done" : ""}">${t}</li>`).join("")}</ol>`
      : "") +
    (A ? `<p class="sNote">Opens deeper rows in: ${treesOf(id).join(", ")}.</p>` : "") +
    (!A && k.tier
      ? `<p class="sNote">Tier ${k.tier}: needs ${treeStatName(T)} ${tierNeed(k)}${k.up ? " and " + PERK_BY[k.up].n : ""}.</p>`
      : "") +
    (why ? `<p class="sNote">${why}</p>` : sBtn("act", A ? "Raise it" : r ? "Next rank" : "Learn it", "btn alt")) +
    (r && !unlearnBlock(id) ? sBtn("back", "Give one back", "btn") : "") +
    (A ? sBtn("open", "Open the " + A.n + " tree", "btn") : "") +
    (spentOn(SK.stat) + spentOn(SK.perk) ? sBtn("reset", "Give back all points", "btn") : "")
  );
}
// the line along the top: level, XP and points
function skillTopHtml() {
  const pts = SK.free
    ? "test mode: points never run out"
    : `<b>${statPtsFree()}</b> stat and <b>${perkPtsFree()}</b> perk points free`;
  return `<p class="sTop">Level ${SK.lv} · ${SK.lv < LEVELUP.max ? SK.xp + " / " + LEVELUP.xp(SK.lv) + " XP" : "top level"} · ${pts}</p>`;
}
const skillsTab = {
  n: "Skills",
  grid: true, // the ring and the trees are 2D: left and right move between boxes (Q / E, LB / RB change group)
  groups: () => SKILL_GROUPS,
  group: () => SKILL_GROUP,
  setGroup(id) {
    SKILL_GROUP = id;
  },
  draw() {
    const id = pickedOf(skillIds());
    const left = isOverview() ? ringHtml(id) : treeHtml(TREE_BY[SKILL_GROUP], id);
    return skillTopHtml() + `<div class="sCols sTreeCols"><div>${left}</div><div class="sDet">${skillDetailHtml(id)}</div></div>`;
  },
  act() {
    if (learnSkill(pickedOf(skillIds()))) snd("blip");
  },
  back() {
    if (unlearnSkill(pickedOf(skillIds()))) snd("blip");
  },
  // open the picked stat's tree, or the picked bridge tree
  open() {
    SKILL_GROUP = pickedOf(skillIds()).replace("tree:", "");
    snd("blip");
  },
  reset: resetSkills,
};

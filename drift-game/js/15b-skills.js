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
for (const [key, m] of Object.entries(START)) addMod("start", key, m); // you start from zero (content/skills.js)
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

// ---- the Skills screen (a tab of the suit menu, 18b), laid out like sem's sketch: one tree at a time on a big pane,
// growing up from its root at the bottom (its own icon faint behind it, once it has one), arrows along the
// pane's foot to flip to the next tree; under the pane, the five stats in a row (hover one to read what it does).
// Every perk and stat is a box you can pick; the picked one's details sit on the pane's right
const SKILL_GROUPS = TREES.map(T => ({ id: T.id, n: T.n }));
let SKILL_GROUP = TREES[0].id;
const BRIDGES = TREES.filter(T => T.stats.length > 1);
// the ids you can pick: the shown tree's perks, then the five stats under the pane
const skillIds = () => [...TREE_BY[SKILL_GROUP].k.map(k => k.id), ...STATS.map(a => a.id)];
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
// the numbers beside a perk's name: one per rank, 1 to max, the ranks you hold lit and the one you're at brightest
const tubeDigits = (r, max) =>
  Array.from({ length: max }, (_, n) => `<u class="${n < r ? "lit" : ""}${n === r - 1 ? " now" : ""}">${n + 1}</u>`).join("");
// the skill screen's voxel canvases (15d-skillvox draws them) and the text and buttons. The overview: a canvas per
// tree with its name under it, in a list. Zoomed in: one big scene of the chosen tree, a button over each perk's
// tube with its name and ranks, and each row the level it needs, each pinned to a spot in the scene (data-at="tree,
// column,row,height" in the tree's own layout) that 15d moves with the camera every frame
let SK_ZOOM = false;
function treeWorldHtml(T, pick) {
  const n = TREES.length,
    sel = TREES.indexOf(T);
  let html = "";
  if (!SK_ZOOM) {
    // the overview: a list of every tree in two columns, each small with its name under it, and the chosen one big
    // beside it
    html = TREES.map((N, i) => {
      const held = N.k.reduce((m, q) => m + rankOf(q.id), 0);
      return (
        `<button class="skTile${i === sel ? " sel" : ""}" data-k="zoom:${N.id}"><canvas class="skMini" data-t="${i}"></canvas>` +
        `<b>${N.n}<small>${lvlText(N)} · ${held}</small></b></button>`
      );
    }).join("");
    html = `<div class="skGrid">${html}</div><canvas class="skMini skBig" data-t="${sel}"></canvas>`;
  } else {
    const L = treeLayout(T),
      lvl = treeLevel(T);
    for (let y = 0; y < L.rows; y++) {
      const need = TIER_NEED[Math.min(y, TIER_NEED.length - 1)];
      html += `<span class="tNeed${lvl >= need ? " ok" : ""}" data-at="${sel},${L.cols - 0.55},${y},0">${need ? "≥ " + need : "root"}</span>`;
    }
    for (const k of T.k) {
      const p = L.at[k.id],
        r = rankOf(k.id),
        state = r ? (r >= k.max ? " own full" : " own") : skillBlock(k.id) ? " locked" : " open";
      html +=
        `<button class="tNode${state}${k.id === pick ? " on" : ""}" data-k="i:${k.id}" data-at="${sel},${p.x},${p.y},2">` +
        `<span class="tLab${state}">${k.n}<q>${tubeDigits(r, k.max)}</q></span></button>`;
    }
    // the rail: the trees before and after this one up the left side, the next one above (the way RB flies), each a
    // click away; it lights up while the quick picker runs (15d voxPickTick)
    let rail = "";
    for (let d = -3; d <= 3; d++) {
      const N = TREES[(sel + d + n) % n];
      rail += `<button class="skRailT${d ? "" : " on"}" data-k="g:${N.id}" style="--d:${d};--k:${Math.abs(d)}">${N.n}</button>`;
    }
    html = `<div class="sSkTree">${html}</div><div class="skRail${VPICK.on ? " on" : ""}">${rail}</div>`;
  }
  return `<div class="skWorld ${SK_ZOOM ? "zoom" : "over"}">${SK_ZOOM ? '<canvas class="skVox"></canvas>' : ""}${html}</div>`;
}
// the right-hand card in the overview: the chosen tree, what you hold in it, and the way in
function treeOverviewHtml(T) {
  const held = T.k.reduce((n, k) => n + rankOf(k.id), 0),
    all = T.k.reduce((n, k) => n + k.max, 0);
  return (
    `<h3>${T.n}</h3><p class="sTags">${treeStatName(T)} ${lvlText(T)} · ${held} of ${all} ranks</p><p>${T.d}</p>` +
    sBtn("zoomIn", "Open the tree", "btn alt")
  );
}
// the d-pad and arrows on the tree: up to the perk that grows from this one, down to the one it grows from, left and
// right along the row; down from the root reaches the stats, up from the stats the root. Returns the button to focus
function treeStep(dx, dy) {
  if (SK_ZOOM && VPICK.on) return (dy && (flipTree(-dy), renderSuit()), null); // holding LB / RB: up and down choose a tree
  if (!SK_ZOOM) {
    // the overview's list, two to a row: left and right step one tree, up and down a row; down off the end, its stat
    const j = TREES.findIndex(T => T.id === SKILL_GROUP) + (dx || dy * 2);
    if (j >= 0 && j < TREES.length) return (flipTree(dx || dy * 2), renderSuit(), null);
    return dy > 0 && $("menu").querySelector(`.skStat[data-k="i:${TREE_BY[SKILL_GROUP].stats[0]}"]`);
  }
  const id = pickedOf(skillIds()),
    T = TREE_BY[SKILL_GROUP],
    L = treeLayout(T),
    k = PERK_BY[id],
    p = L.at[id],
    nearest = (row, x, way) =>
      T.k
        .filter(q => L.at[q.id].y === row && (!way || (L.at[q.id].x - x) * way > 0))
        .sort((a, b) => Math.abs(L.at[a.id].x - x) - Math.abs(L.at[b.id].x - x))[0];
  let to;
  if (STAT_BY[id]) {
    const i = STATS.findIndex(a => a.id === id);
    to = dy < 0 ? T.k[0] : STATS[Math.max(0, Math.min(STATS.length - 1, i + dx))];
  } else if (dy > 0) to = k.up ? PERK_BY[k.up] : STAT_BY[T.stats[0]];
  else if (dy < 0)
    to = k.kids.length
      ? [...k.kids].sort((a, b) => Math.abs(L.at[a.id].x - p.x) - Math.abs(L.at[b.id].x - p.x))[0]
      : nearest(p.y + 1, p.x);
  else to = nearest(p.y, p.x, dx);
  return to && $("menu").querySelector(`.sSkTree .tNode[data-k="i:${to.id}"], .skStat[data-k="i:${to.id}"]`);
}
// a tree's own icon, faint behind it on the frosted pane, when the data gives one (icon: an image path in TREES)
const treeIconHtml = T => (T.icon ? `<img class="skIcon" src="${T.icon}" alt="">` : "");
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
// the trees a stat feeds: its own and the two bridges it is part of
const treesOf = s => TREES.filter(T => T.stats.includes(s)).map(T => T.n);
// the right-hand side: what the picked stat or perk does and the buttons for it
function skillDetailHtml(id) {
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
    // the buttons keep their places whatever you can do now, so a second click never lands on a different one: the
    // first is greyed out when it can't be used, and why is said under them
    (why
      ? `<button class="btn alt" disabled>${r >= (A ? 10 : k.max) ? "At the top" : "Not yet"}</button>`
      : sBtn("act", A ? "Raise it" : r ? "Next rank" : "Learn it", "btn alt")) +
    (r && !unlearnBlock(id) ? sBtn("back", "Give one back", "btn") : "") +
    (A ? sBtn("open", "Show the " + A.n + " tree", "btn") : "") +
    (why ? `<p class="sNote">${why}</p>` : "") +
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
// the five stats in a row under the pane: each shows its points; hovering one shows what a point does
function statBarHtml(pick) {
  return (
    `<div class="skStats">` +
    STATS.map(
      a =>
        `<button class="skStat${a.id === pick ? " on" : ""}${STAT_BY[a.id] && TREE_BY[SKILL_GROUP].stats.includes(a.id) ? " feeds" : ""}" data-k="i:${a.id}">` +
        `<small>${a.n}</small><b>${rankOf(a.id)}<em>/10</em></b><i><u style="width:${rankOf(a.id) * 10}%"></u></i>` +
        `<span class="tip"><b>${a.n}</b>${a.d}<br><em>Opens: ${treesOf(a.id).join(", ")}</em></span></button>`,
    ).join("") +
    `</div>`
  );
}
// the foot of the pane: zoomed in, the way back out to all the trees (the trees either side are on the rail)
const treeFlipHtml = () => `<div class="skFlip">${SK_ZOOM ? sBtn("zoomOut", "All trees", "skArrow skOut") : ""}</div>`;
// step to the tree d places on (wrapping round)
function flipTree(d) {
  const i = TREES.findIndex(T => T.id === SKILL_GROUP);
  SKILL_GROUP = TREES[(i + d + TREES.length) % TREES.length].id;
  snd("blip");
}
const skillsTab = {
  n: "Skills",
  grid: true, // the tree is 2D: left and right move between boxes (Q / E, LB / RB flip trees)
  groups: () => SKILL_GROUPS,
  group: () => SKILL_GROUP,
  setGroup(id) {
    SKILL_GROUP = id;
  },
  // B, Esc: from a tree back out to the overview (from the overview, out of the screen)
  leave() {
    if (!SK_ZOOM) return false;
    SK_ZOOM = false;
    return true;
  },
  zoomIn() {
    SK_ZOOM = true;
    snd("blip");
  },
  zoomOut() {
    SK_ZOOM = false;
    snd("blip");
  },
  // clicking a tree in the overview: the first click chooses it, a click on the chosen one goes in. In a tree, a
  // click on the perk you've already picked learns a rank of it
  click(k) {
    const id = k.slice(2);
    if (k.startsWith("i:") && SK_ZOOM && PERK_BY[id] && pickedOf(skillIds()) === id) return (learnSkill(id) && snd("blip"), true);
    if (!k.startsWith("zoom:")) return false;
    if (SKILL_GROUP === k.slice(5)) SK_ZOOM = true;
    SKILL_GROUP = k.slice(5);
    snd("blip");
    return true;
  },
  draw() {
    const id = pickedOf(skillIds()),
      T = TREE_BY[SKILL_GROUP];
    return (
      skillTopHtml() +
      `<div class="skStage">${treeIconHtml(T)}<div class="skHead"><h3>${T.n}</h3><small>${treeStatName(T)} ${lvlText(T)}</small>` +
      `<p>${T.d} <span>${treeLinks(T)}</span></p></div><div class="skBody"><div class="skTreeWrap">${treeWorldHtml(T, id)}</div>` +
      `<div class="sDet skCard">${SK_ZOOM ? skillDetailHtml(id) : treeOverviewHtml(T)}</div></div>${treeFlipHtml()}</div>` +
      statBarHtml(id)
    );
  },
  nav: treeStep,
  after: () => skVoxShow(), // the voxel scene (15d) follows each redraw
  hold: () => voxHold(), // LB / RB held: the quick picker (15d)
  // the key line under the screen: what each key does here, in or out of a tree
  hints: () =>
    SK_ZOOM
      ? {
          keys: "arrows move along the tree · Enter learn · Q / E next tree · click a perk, click again to learn · Esc all trees",
          pad: [
            ["✚", "move"],
            ["LB RB", "next tree · hold + ▲▼ jump"],
            ["B", "all trees"],
          ],
        }
      : {
          keys: "arrows choose a tree · Enter open it · Esc back · or click a tree",
          pad: [
            ["✚", "choose"],
            ["B", "back"],
          ],
        },
  act() {
    if (learnSkill(pickedOf(skillIds()))) snd("blip");
  },
  back() {
    if (unlearnSkill(pickedOf(skillIds()))) snd("blip");
  },
  // show the picked stat's own tree
  open() {
    const id = pickedOf(skillIds());
    if (STAT_BY[id]) ((SKILL_GROUP = id), (SK_ZOOM = true));
    snd("blip");
  },
  prevTree: () => flipTree(-1),
  nextTree: () => flipTree(1),
  reset: resetSkills,
};

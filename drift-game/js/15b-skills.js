// ===== skills: levels, five stats and their skill trees (the tables are data in content/skills.js) =====
// You earn XP from kills (the "kill" and "killcam" events); each level gives a stat point and a perk point (LEVELUP);
// while testing (LEVELUP.free, or SK.free) points never run out. The five stats (Body, Endurance, Reflex, Nerve, Focus)
// go from 0 to 10 and each point adds a little to some game stats. Perks sit in trees (TREES): one root, branching
// down; a perk needs a rank of the perk above it, and its tier (depth) needs the tree's stat at TIER_NEED (a signature
// perk always needs the top tier). Each stat has one main tree. Everything works through stat modifiers (05b); perks tied to a gun
// type or a moment ("when") are switched on and off as that changes (skillLive). A few perks do something the stats
// can't, through events: hot swap (rounds on a kill); the abilities ("act") live in 15c-abilities. The Skills screen (skillsTab, used by 18b-menu) draws each tree as a tree.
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
      k.tier = k.sig ? TIER_NEED.length - 1 : d; // a signature perk always needs the top tier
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
// a tree's level: its stat (the average if a tree ever has two)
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
// test mode: every stat to 10 and every perk to its top rank, to try it all at once (the Skills screen's button)
function learnAll() {
  for (const st of STATS) while (learnSkill(st.id));
  for (let more = true; more; ) {
    more = false;
    for (const T of TREES) for (const k of T.k) while (learnSkill(k.id)) more = true;
  }
}
// start over for testing: level 1, no XP, every point given back, points never run out, a fresh room (pause menu)
function startOver() {
  Object.assign(SK, { lv: 1, xp: 0, free: true });
  resetSkills();
  resetRoom();
  emit("newgame", {}); // systems with things kept through resets start fresh too (your runner's hull, 17c)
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
});
on("killcam", () => gainXp(XP_FOR.killcam));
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

// ---- the Skills screen (a tab of the suit menu, 18b): one page per stat. A page shows that stat's tree on a big
// pane, growing up from its root at the bottom, and under the pane the stat itself as one wide bar. Q / E (LB / RB)
// or the tabs along the top turn the page. Every perk and the stat is a box you can pick; the picked one's details,
// how to use it and its buttons sit on the pane's right
const SKILL_GROUPS = TREES.map(T => ({ id: T.id, n: `${T.ship ? "Ship" : STAT_BY[T.stats[0]].n} · ${T.n}` }));
let SKILL_GROUP = TREES[0].id;
// the ids you can pick on the page: the tree's perks, then its stat under the pane
const skillIds = () => [...TREE_BY[SKILL_GROUP].k.map(k => k.id), TREE_BY[SKILL_GROUP].stats[0]];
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
// the tree's voxel canvas (15d-skillvox draws it) and the text and buttons over it: a button over each perk's tube
// with its name and ranks, and each row the stat level it needs, each pinned to a spot in the scene (data-at="tree,
// column,row,height" in the tree's own layout) that 15d moves with the camera every frame
function treeWorldHtml(T, pick) {
  const sel = TREES.indexOf(T),
    L = treeLayout(T),
    lvl = treeLevel(T),
    st = treeStatName(T);
  let html = "";
  for (let y = 0; y < L.rows; y++) {
    const need = TIER_NEED[Math.min(y, TIER_NEED.length - 1)],
      right = Math.max(
        ...Object.values(L.at)
          .filter(p => p.y === y)
          .map(p => p.x),
      ); // just past the row's last perk
    html += `<span class="tNeed${lvl >= need ? " ok" : ""}" data-at="${sel},${right + 0.62},${y},0">${need ? st + " " + need : "start"}</span>`;
  }
  for (const k of T.k) {
    const p = L.at[k.id],
      r = rankOf(k.id),
      state = r ? (r >= k.max ? " own full" : " own") : skillBlock(k.id) ? " locked" : " open";
    html +=
      `<button class="tNode${state}${k.id === pick ? " on" : ""}" data-k="i:${k.id}" data-at="${sel},${p.x},${p.y},2">` +
      `<span class="tLab${state}">${k.n}<q>${tubeDigits(r, k.max)}</q></span></button>`;
  }
  return `<div class="skWorld zoom"><canvas class="skVox"></canvas><div class="sSkTree">${html}</div></div>`;
}
// the d-pad and arrows on the page: up to the perk that grows from this one, down to the one it grows from, left and
// right along the row; down from the tree's first perk reaches the stat's bar, up from the bar goes back to it.
// Returns the button to focus
function treeStep(dx, dy) {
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
  if (STAT_BY[id]) to = dy < 0 && T.k[0];
  else if (dy > 0) to = k.up ? PERK_BY[k.up] : STAT_BY[T.stats[0]];
  else if (dy < 0)
    to = k.kids.length
      ? [...k.kids].sort((a, b) => Math.abs(L.at[a.id].x - p.x) - Math.abs(L.at[b.id].x - p.x))[0]
      : nearest(p.y + 1, p.x);
  else to = nearest(p.y, p.x, dx);
  return to && $("menu").querySelector(`.sSkTree .tNode[data-k="i:${to.id}"], .skStat[data-k="i:${to.id}"]`);
}
// a tree's own icon, faint behind it on the frosted pane, when the data gives one (icon: an image path in TREES)
const treeIconHtml = T => (T.icon ? `<img class="skIcon" src="${T.icon}" alt="">` : "");
// a tree's level, written short
const lvlText = T => (Number.isInteger(treeLevel(T)) ? treeLevel(T) : treeLevel(T).toFixed(1));
// how to use a perk (its "how" in the data): by itself, or the keys or the controller's buttons, whichever you hold now
function skillHowHtml(k) {
  const h = k.how;
  if (!h) return "";
  return `<div class="sHow"><b>How to use${h.auto ? "" : padOn() ? " · controller" : " · keyboard"}</b><p>${h.auto || (padOn() ? h.pad : h.keys)}</p></div>`;
}
// the right-hand side: what the picked stat or perk does, how to use it, and the buttons for it
function skillDetailHtml(id) {
  const A = STAT_BY[id],
    k = A || PERK_BY[id],
    r = rankOf(id),
    why = skillBlock(id),
    T = !A && TREE_BY[k.tree],
    tags = A
      ? `Base stat · ${r} of 10`
      : `Perk · ${T.n} tree · rank ${r} of ${k.max}` + (k.guns ? " · " + k.guns.map(t => WTYPES[t].n).join(", ") : "");
  return (
    `<h3>${k.n}</h3><p><small>${tags}</small></p><p>${k.d}</p>` +
    (!A && k.stages
      ? `<ol class="sStages">${k.stages.map((t, i) => `<li class="${i < r ? "done" : ""}">${t}</li>`).join("")}</ol>`
      : "") +
    (!A && k.tier && !why
      ? `<p class="sNote">Needs ${treeStatName(T)} ${tierNeed(k)}${k.up ? " and " + PERK_BY[k.up].n : ""}.</p>`
      : "") +
    // the buttons keep their places whatever you can do now, so a second click never lands on a different one: the
    // first is greyed out when it can't be used, and why is said under them
    (why
      ? `<button class="btn alt" disabled>${r >= (A ? 10 : k.max) ? "At the top" : "Not yet"}</button>`
      : sBtn("act", A ? "Raise it" : r ? "Next rank" : "Learn it", "btn alt")) +
    (r && !unlearnBlock(id) ? sBtn("back", "Give one back", "btn") : `<button class="btn" disabled>Give one back</button>`) +
    (why ? `<p class="sNote">${why}</p>` : "") +
    (A ? "" : skillHowHtml(k))
  );
}
// the line along the top: level, XP and points
function skillTopHtml() {
  const pts = SK.free
    ? "test mode: points never run out"
    : `<b>${statPtsFree()}</b> stat and <b>${perkPtsFree()}</b> perk points free`;
  return `<p class="sTop">Level ${SK.lv} · ${SK.lv < LEVELUP.max ? SK.xp + " / " + LEVELUP.xp(SK.lv) + " XP" : "top level"} · ${pts}</p>`;
}
// the page's stat as one wide bar under the tree: its points, and what a point does
function statBarHtml(T, pick) {
  const a = STAT_BY[T.stats[0]];
  return (
    `<button class="skStat${a.id === pick ? " on" : ""}" data-k="i:${a.id}"><small>Base stat</small>` +
    `<b>${a.n} ${rankOf(a.id)}<em>/10</em></b><i><u style="width:${rankOf(a.id) * 10}%"></u></i><span>${a.d}</span></button>`
  );
}
const skillsTab = {
  n: "Skills",
  grid: true, // the tree is 2D: left and right move between boxes (Q / E, LB / RB turn to the next stat's page)
  groups: () => SKILL_GROUPS,
  group: () => SKILL_GROUP,
  setGroup(id) {
    SKILL_GROUP = id;
  },
  // a click on the perk you've already picked learns a rank of it
  click(k) {
    const id = k.slice(2);
    return k.startsWith("i:") && !!PERK_BY[id] && pickedOf(skillIds()) === id && (learnSkill(id) && snd("blip"), true);
  },
  draw() {
    const id = pickedOf(skillIds()),
      T = TREE_BY[SKILL_GROUP];
    return (
      skillTopHtml() +
      `<div class="skStage">${treeIconHtml(T)}<div class="skHead"><small>Skill tree</small><h3>${T.n}</h3>` +
      `<p>${T.d} <span>Its rows open as ${treeStatName(T)} rises (now ${lvlText(T)}).</span></p></div>` +
      `<div class="skBody"><div class="skTreeWrap">${treeWorldHtml(T, id)}</div>` +
      `<div class="sDet skCard">${skillDetailHtml(id)}</div></div></div>` +
      statBarHtml(T, id)
    );
  },
  nav: treeStep,
  after: () => skVoxShow(), // the voxel scene (15d) follows each redraw
  // the key line under the screen: what each key does here
  hints: () => ({
    keys: "arrows move along the tree, down to the base stat · Enter learn · Q / E next stat · or click a perk, click again to learn · Esc back",
    pad: [
      ["✚", "move"],
      ["LB RB", "next stat"],
      ["B", "back"],
    ],
  }),
  act() {
    if (learnSkill(pickedOf(skillIds()))) snd("blip");
  },
  back() {
    if (unlearnSkill(pickedOf(skillIds()))) snd("blip");
  },
};

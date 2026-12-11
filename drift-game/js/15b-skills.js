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

// ---- the Skills screen (a tab of the suit menu, 18b), laid out like sem's sketch: one tree at a time on a big pane,
// growing up from its root at the bottom, a stained-glass emblem of the tree glowing behind it, arrows along the
// pane's foot to flip to the next tree; under the pane, the five stats in a row (hover one to read what it does).
// Every perk and stat is a box you can pick; the picked one's details sit on the pane's right
const SKILL_GROUPS = TREES.map(T => ({ id: T.id, n: T.n }));
let SKILL_GROUP = TREES[0].id;
const TREE_CELL = { w: 118, h: 88, d: 42, lab: 26, left: 64, top: 34 }; // a perk's cell, its dot, its name, the need column, the branch names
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
// a tree, drawn upward: the root at the bottom, each perk above the one it grows from, lines between them, the stat
// each row needs on the left, each branch's name over its column
function treeHtml(T, pick) {
  const L = treeLayout(T),
    C = TREE_CELL,
    cx = p => C.left + p.x * C.w + C.w / 2,
    top = p => C.top + (L.rows - 1 - p.y) * C.h, // the top of a perk's dot
    w = C.left + L.cols * C.w,
    h = C.top + L.rows * C.h,
    lvl = treeLevel(T);
  let lines = "";
  for (const k of T.k) {
    if (!k.up) continue;
    const a = L.at[k.up],
      b = L.at[k.id],
      y0 = top(a) - 4, // just over the lower perk's dot
      y1 = top(b) + C.d + C.lab, // just under the upper perk's name
      my = (y0 + y1) / 2;
    lines += `<path class="${rankOf(k.up) ? "lit" : ""}" d="M${cx(a)} ${y0}V${my}H${cx(b)}V${y1}"/>`;
  }
  let rows = "";
  for (let y = 0; y < L.rows; y++) {
    const n = TIER_NEED[Math.min(y, TIER_NEED.length - 1)];
    rows += `<span class="tNeed${lvl >= n ? " ok" : ""}" style="top:${top({ y }) + C.d / 2 - 8}px">${n ? "≥ " + n : "root"}</span>`;
  }
  const heads = T.k
    .filter(k => k.branch)
    .map(k => `<span class="tBranch" style="left:${cx(L.at[k.id]) - C.w / 2}px;top:0;width:${C.w}px">${k.branch}</span>`)
    .join("");
  const nodes = T.k
    .map(k => {
      const p = L.at[k.id],
        r = rankOf(k.id),
        state = r ? (r >= k.max ? " own full" : " own") : skillBlock(k.id) ? " locked" : " open";
      return (
        `<button class="tNode${state}${k.id === pick ? " on" : ""}" data-k="i:${k.id}" ` +
        `style="left:${cx(p) - C.w / 2}px;top:${top(p)}px;width:${C.w}px">` +
        `<i style="width:${C.d}px;height:${C.d}px">${r}/${k.max}</i><span>${k.n}</span></button>`
      );
    })
    .join("");
  return `<div class="sSkTree" style="width:${w}px;height:${h}px"><svg width="${w}" height="${h}">${lines}</svg>${rows}${nodes}${heads}</div>`;
}
// ---- the stained-glass emblem behind a tree: a round window of coloured panes held in dark lead, three rings round
// a disc, and the tree's sign in the middle in brighter glass. Its colour and sign are data (glass in TREES); the panes'
// shades come from a seeded random, so each tree's window is always the same
const GLASS_SIGNS = {
  mountain: '<path d="M-46 32L-12 -30L14 14L24 -4L48 32Z"/><path d="M-12 -30L-2 -12L-12 -6L-22 -12Z" class="hi"/>',
  shield: '<path d="M0 -46L-38 -30V4Q-34 30 0 46Z"/><path d="M0 -46L38 -30V4Q34 30 0 46Z" class="hi"/>',
  bolt: '<path d="M12 -48L-30 6H-4L-14 48L30 -8H4Z"/>',
  eye: '<path d="M-48 0Q0 -44 48 0Q0 44 -48 0Z"/><circle r="15" class="hi"/><circle r="6"/>',
  sight: '<circle r="40"/><circle r="22" class="hi"/><path d="M-3 -46H3V46H-3Z M-46 -3H46V3H-46Z"/>',
  cross: '<path d="M-44 -34L-34 -44L44 34L34 44Z"/><path d="M34 -44L44 -34L-34 44L-44 34Z" class="hi"/>',
  moon: '<path d="M8 -42A42 42 0 1 0 8 42A33 33 0 1 1 8 -42Z"/>',
  cylinder:
    '<circle r="42"/>' +
    [0, 1, 2, 3, 4, 5]
      .map(
        i =>
          `<circle cx="${(24 * Math.cos(i * 1.047)).toFixed(1)}" cy="${(24 * Math.sin(i * 1.047)).toFixed(1)}" r="9" class="hi"/>`,
      )
      .join(""),
  planet: '<circle r="25" class="hi"/><ellipse rx="48" ry="12" transform="rotate(-18)" class="ring"/>',
  helm: '<path d="M-36 40V-6L-24 -32L0 -44L24 -32L36 -6V40H14V8H-14V40Z"/><path d="M-14 8H14V40H-14Z" class="hi"/>',
};
// a pane between two radii and two angles (an annular sector)
function glassPane(r0, r1, a0, a1) {
  const p = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`;
  return `M${p(r0, a0)}L${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`;
}
// the window for one tree, as SVG
function glassSvg(T) {
  const G = T.glass || { hue: 0, motif: "sight" };
  let seed = [...T.id].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296,
    tint = (l0, l1) =>
      `hsl(${(G.hue + (rnd() - 0.5) * 36).toFixed(0)} ${(42 + rnd() * 26).toFixed(0)}% ${(l0 + rnd() * (l1 - l0)).toFixed(0)}%)`;
  let panes = "";
  const ring = (r0, r1, n, off) => {
    for (let i = 0; i < n; i++) {
      const a0 = ((i + off) / n) * 2 * Math.PI,
        a1 = ((i + 1 + off) / n) * 2 * Math.PI;
      panes += `<path d="${glassPane(r0, r1, a0, a1)}" fill="${tint(22, 44)}"/>`;
    }
  };
  ring(78, 97, 18, 0);
  ring(58, 78, 10, 0.5);
  ring(0.01, 58, 8, 0.25);
  return (
    `<svg viewBox="-100 -100 200 200" class="skGlass"><defs><radialGradient id="gl_${T.id}" cx="38%" cy="32%" r="75%">` +
    `<stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>` +
    `<g class="panes">${panes}</g><g class="sign" style="--sg:hsl(${G.hue} 70% 62%)">${GLASS_SIGNS[G.motif]}</g>` +
    `<circle r="97" fill="url(#gl_${T.id})" stroke="none"/><circle r="98" class="rim"/></svg>`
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
    (why ? `<p class="sNote">${why}</p>` : sBtn("act", A ? "Raise it" : r ? "Next rank" : "Learn it", "btn alt")) +
    (r && !unlearnBlock(id) ? sBtn("back", "Give one back", "btn") : "") +
    (A ? sBtn("open", "Show the " + A.n + " tree", "btn") : "") +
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
// the foot of the pane: the trees before and after this one, and a dot for each tree
function treeFlipHtml() {
  const i = TREES.findIndex(T => T.id === SKILL_GROUP),
    at = d => TREES[(i + d + TREES.length) % TREES.length];
  return (
    `<div class="skFlip">${sBtn("prevTree", "← " + at(-1).n, "skArrow")}<span class="skDots">` +
    TREES.map((T, j) => `<i class="${j === i ? "on" : ""}"></i>`).join("") +
    `</span>${sBtn("nextTree", at(1).n + " →", "skArrow")}</div>`
  );
}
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
  draw() {
    const id = pickedOf(skillIds()),
      T = TREE_BY[SKILL_GROUP];
    return (
      skillTopHtml() +
      `<div class="skStage">${glassSvg(T)}<div class="skHead"><h3>${T.n}</h3><small>${treeStatName(T)} ${lvlText(T)}</small>` +
      `<p>${T.d} <span>${treeLinks(T)}</span></p></div><div class="skBody"><div class="skTreeWrap">${treeHtml(T, id)}</div>` +
      `<div class="sDet skCard">${skillDetailHtml(id)}</div></div>${treeFlipHtml()}</div>` +
      statBarHtml(id)
    );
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
    if (STAT_BY[id]) SKILL_GROUP = id;
    snd("blip");
  },
  prevTree: () => flipTree(-1),
  nextTree: () => flipTree(1),
  reset: resetSkills,
};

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
// growing up from its root at the bottom (its own icon faint behind it, once it has one), arrows along the
// pane's foot to flip to the next tree; under the pane, the five stats in a row (hover one to read what it does).
// Every perk and stat is a box you can pick; the picked one's details sit on the pane's right
const SKILL_GROUPS = TREES.map(T => ({ id: T.id, n: T.n }));
let SKILL_GROUP = TREES[0].id;
const TREE_CELL = { w: 118, h: 150, d: 64, th: 60, lab: 26, left: 64, top: 34 }; // a perk's cell, its tube (width, height), its name, the need column, the branch names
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
// a tree, drawn upward: each perk a hologram: a tube of light rising out of a pad, its ranks 1 to max stacked inside, those you hold glowing,
// the root at the bottom, each perk above the one it grows from, wires between them, the stat
// each row needs on the left, each branch's name over its column
function treeHtml(T, pick, ghost) {
  const L = treeLayout(T),
    C = TREE_CELL,
    cx = p => C.left + p.x * C.w + C.w / 2,
    top = p => C.top + (L.rows - 1 - p.y) * C.h, // the top of a perk's dot
    { w, h } = treeSize(L),
    lvl = treeLevel(T);
  let traces = "",
    cores = "";
  for (const k of T.k) {
    if (!k.up) continue;
    const a = L.at[k.up],
      b = L.at[k.id],
      y0 = top(a) + TUBE.pad - 12, // out of the back of the lower perk's pad
      y1 = top(b) + TUBE.pad + 14, // up to the front edge of the upper perk's pad
      d = tracePath(cx(a), y0, cx(b), y1),
      lit = rankOf(k.up) > 0 ? " lit" : "";
    // a circuit trace (an outer line with a dark core, so it reads as two rails); lit ones carry a pulse upward
    traces += `<path class="trace${lit}" d="${d}"/>`;
    cores += `<path class="core${lit}" d="${d}"/>` + (lit ? `<path class="pulse" d="${d}"/>` : "");
  }
  const lines = traces + cores; // all the outer rails first, so the cores merge where traces join
  let rows = "";
  for (let y = 0; y < L.rows; y++) {
    const n = TIER_NEED[Math.min(y, TIER_NEED.length - 1)];
    rows += `<span class="tNeed${lvl >= n ? " ok" : ""}" style="top:${top({ y }) + C.th / 2 - 8}px">${n ? "≥ " + n : "root"}</span>`;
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
        `<i style="width:${C.d}px;height:${C.th}px;--heat:${r / k.max}">${tubeSvg(r ? "W" : "C")}</i></button>` +
        // its name and ranks, lying flat on the floor in front of the pad, right of the wire
        `<button class="tLab${state}" data-k="i:${k.id}" style="left:${cx(p) + 14}px;top:${top(p) + C.th}px">${k.n} <q>${tubeDigits(r, k.max)}</q></button>`
      );
    })
    .join("");
  const html = `<div class="sSkTree${ghost ? " ghost" : ""}" style="width:${w}px;height:${h}px;--hue:${T.look ? T.look.hue : 0}deg"><svg width="${w}" height="${h}">${ghost ? "" : TUBE_DEFS}${treeFloor(T, cx(L.at[T.k[0].id]), top(L.at[T.k[0].id]) + TUBE.pad, w, h)}${lines}</svg>${rows}${nodes}${heads}</div>`;
  return ghost ? html.replace(/ data-k="[^"]*"/g, "") : html; // a faded neighbour can't be picked
}
// the patterns a tree's floor can carry (TREES look.floor): tiles, or rings and spokes round the root at (x, y)
const FLOOR_TILE = {
  hex: [28, 48, "M14 0L28 8V24L14 32L0 24V8ZM14 32V48"],
  lines: [16, 16, "M0 16L16 0"],
  dots: [18, 18, "M8 9h2"],
  grid: [40, 40, "M40 0H0V40"],
  diamond: [30, 30, "M15 0L30 15L15 30L0 15Z"],
};
const floorRings = (x, y) => [90, 170, 250, 330].map(r => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
const TREE_FLOORS = {
  rings: floorRings,
  radial: (x, y) =>
    floorRings(x, y) +
    [...Array(12)].map((_, i) => `<path d="M${x} ${y}l${Math.cos(i * 0.5236) * 360} ${Math.sin(i * 0.5236) * 360}"/>`).join(""),
};
// a tree's floor: its pattern faint on the ground, fading out from the middle
function treeFloor(T, x, y, w, h) {
  const f = (T.look && T.look.floor) || "grid",
    art = TREE_FLOORS[f] ? TREE_FLOORS[f](x, y) : `<rect width="${w}" height="${h}" style="fill:url(#fl-${f})"/>`;
  return `<g class="floor" mask="url(#flMask)">${art}</g>`;
}
// the floor tiles and the fade, shared by the trees' floors
const FLOOR_DEFS =
  Object.entries(FLOOR_TILE)
    .map(
      ([k, [tw, th, d]]) =>
        `<pattern id="fl-${k}" width="${tw}" height="${th}" patternUnits="userSpaceOnUse"><path d="${d}" style="fill:none;stroke:#fff;stroke-width:1"/></pattern>`,
    )
    .join("") +
  `<radialGradient id="flFade"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>` +
  `<mask id="flMask" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#flFade)"/></mask>`;
// a perk's tube: one cylinder of light drawn in true perspective (its top and bottom rims the same ellipse), standing on
// a projector pad; W is warm (owned), C cold. TUBE.pad is the pad's middle, where the tube meets the floor
const TUBE = { pad: 40 };
function tubeSvg(t) {
  const body = "M10 14V40A22 10 0 0 0 54 40V14A22 10 0 0 0 10 14Z";
  return (
    `<svg class="tube" width="64" height="60" viewBox="0 0 64 60">` +
    `<ellipse class="pad" fill="url(#tp${t})" cx="32" cy="40" rx="31" ry="13.5"/><ellipse class="padRing" cx="32" cy="40" rx="27" ry="11.6"/>` +
    `<path class="backRim" d="M10 40A22 10 0 0 1 54 40"/>` +
    `<path style="fill:url(#tb${t})" d="${body}"/><path style="fill:url(#tsh)" d="${body}"/><path style="fill:url(#tscan)" d="${body}"/>` +
    `<rect class="spec" x="16" y="17" width="4" height="21" rx="2"/><rect class="spec dim" x="45" y="18" width="3" height="19" rx="1.5"/>` +
    `<path class="rimLight" d="M10 40A22 10 0 0 0 54 40"/>` +
    `<ellipse class="top" fill="url(#tt${t})" cx="32" cy="14" rx="22" ry="10"/><ellipse class="glint" cx="25" cy="10.6" rx="9" ry="2.6"/></svg>`
  );
}
// a gradient from [offset, "r g b", opacity] stops
const grad = (tag, id, stops, at = "") =>
  `<${tag} id="${id}"${at}>${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="rgb(${c})" stop-opacity="${a}"/>`).join("")}</${tag}>`;
// the shading the tubes share, like rendered glossy glass turned to light (see-through, with scan lines): bands of reflection round the body, a hot top seen from
// above, a soft glow on the pad, light from above; warm (owned) and smoky cold
const TUBE_SHADES = {
  W: {
    body: [
      "50 10 3",
      "170 45 12",
      "255 150 60",
      "255 228 190",
      "255 130 40",
      "110 24 8",
      "230 80 25",
      "255 190 110",
      "200 70 20",
      "50 10 3",
    ],
    top: ["255 244 220", "255 170 70", "210 70 20", "120 30 8"],
    pad: "255 146 54",
  },
  C: {
    body: [
      "16 16 19",
      "55 55 62",
      "130 130 140",
      "200 200 208",
      "105 105 114",
      "28 28 33",
      "75 75 84",
      "150 150 160",
      "65 65 72",
      "16 16 19",
    ],
    top: ["225 225 232", "140 140 150", "62 62 70", "30 30 35"],
    pad: "236 232 225",
  },
};
// where the body's bands sit, and how see-through each is: solid light at the edges, nearly clear in the middle
const BODY_AT = [0, 0.07, 0.2, 0.28, 0.36, 0.52, 0.68, 0.82, 0.93, 1],
  BODY_A = [0.85, 0.55, 0.3, 0.5, 0.2, 0.04, 0.12, 0.35, 0.55, 0.85];
const tubeGrad = t => {
  const S = TUBE_SHADES[t];
  return (
    grad(
      "linearGradient",
      "tb" + t,
      S.body.map((c, i) => [BODY_AT[i], c, BODY_A[i]]),
    ) +
    grad(
      "radialGradient",
      "tt" + t,
      S.top.map((c, i) => [[0, 0.3, 0.75, 1][i], c, [0.8, 0.45, 0.22, 0.5][i]]),
      ' fx=".38" fy=".3"',
    ) +
    `<radialGradient id="tp${t}"><stop offset="0" stop-color="rgb(${S.pad})" stop-opacity=".4"/><stop offset="1" stop-color="rgb(${S.pad})" stop-opacity="0"/></radialGradient>`
  );
};
const TUBE_DEFS =
  `<defs>${FLOOR_DEFS}${tubeGrad("W")}${tubeGrad("C")}<linearGradient id="tsh" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".16"/>` +
  `<stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>` +
  `<pattern id="tscan" width="4" height="2.5" patternUnits="userSpaceOnUse"><rect width="4" height=".8" fill="#fff" fill-opacity=".09"/></pattern></defs>`;
// the numbers beside a perk's name: one per rank, 1 to max, the ranks you hold lit and the one you're at brightest
const tubeDigits = (r, max) =>
  Array.from({ length: max }, (_, n) => `<u class="${n < r ? "lit" : ""}${n === r - 1 ? " now" : ""}">${n + 1}</u>`).join("");
// a tree's size on the floor
const treeSize = L => ({ w: TREE_CELL.left + L.cols * TREE_CELL.w, h: TREE_CELL.top + L.rows * TREE_CELL.h });
const TREE_GAP = 140; // floor between two trees
// the trees stand in a ring around you, each facing in. The overview stands in the middle looking at the chosen
// one, its neighbours curving away to the sides, the names along the bottom; turning (left/right, LB/RB) swings the
// ring the short way round (SK_SPIN). Zoomed in (SK_ZOOM) the camera moves up close to the chosen tree, the rest
// fade out. Everything glides by CSS transitions on --spin and --cam
let SK_ZOOM = false,
  SK_SPIN = 0;
function treeWorldHtml(T, pick) {
  const n = TREES.length,
    sel = TREES.indexOf(T),
    step = 360 / n,
    sizes = TREES.map(N => treeSize(treeLayout(N))),
    W = Math.max(...sizes.map(z => z.w)),
    H = Math.max(...sizes.map(z => z.h)),
    R = Math.round((W + 220) / (2 * Math.sin(Math.PI / n))),
    half = R * Math.tan(Math.PI / n); // half a side of the ring, so the stretches meet corner to corner
  SK_SPIN += ((((sel * step - SK_SPIN) % 360) + 540) % 360) - 180; // the short way round
  const plots = TREES.map((N, i) => {
    const z = sizes[i],
      d = ((i - sel + n + Math.floor(n / 2)) % n) - Math.floor(n / 2),
      k = Math.abs(d),
      at = k ? (k <= 2 ? "near" : "far") : "sel",
      held = N.k.reduce((m, q) => m + rankOf(q.id), 0);
    return (
      `<div class="skPlot ${at}" style="left:${-z.w / 2}px;top:${H / 2 - z.h}px;width:${z.w}px;height:${z.h}px;--a:${-i * step}deg;--k:${k}">` +
      (k <= 2 ? treeHtml(N, k ? null : pick, !(k === 0 && SK_ZOOM)) : "") +
      // its stretch of the circuit that runs round the ring through every root, joining the trees into one web
      `<i class="skLink${held ? " lit" : ""}" style="left:${z.w / 2 - half}px;top:${z.h - TREE_CELL.h + 40}px;width:${2 * half}px"></i>` +
      `<i class="skLink high" style="left:${z.w / 2 - half}px;top:${z.h - H + 8}px;width:${2 * half}px"></i>` +
      `<b>${N.n}<small>${lvlText(N)} · ${held}</small></b>${SK_ZOOM ? "" : sBtn("zoom:" + N.id, "", "skPick")}</div>`
    );
  });
  // zoomed in, the camera leans a little toward the picked perk, so it drifts as you move round the tree
  const L = treeLayout(T),
    { w, h } = sizes[sel],
    p = L.at[pick],
    fx = p && SK_ZOOM ? Math.round((w / 2 - TREE_CELL.left - p.x * TREE_CELL.w - TREE_CELL.w / 2) * 0.35) : 0,
    fy = p && SK_ZOOM ? Math.round((h / 2 - TREE_CELL.top - (L.rows - 1 - p.y) * TREE_CELL.h) * 0.35) : 0;
  return (
    `<div class="skWorld ${SK_ZOOM ? "zoom" : "over"}" style="--spin:${SK_SPIN}deg;--R:${R}px;--cam:${SK_ZOOM ? R - 260 : R - 1250}px;` +
    `--fx:${fx}px;--fy:${fy}px">${plots.join("")}</div>`
  );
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
  if (!SK_ZOOM && dx) return (flipTree(dx), renderSuit(), null); // the overview: left and right choose a tree
  if (!SK_ZOOM) return dy > 0 && $("menu").querySelector(`.skStat[data-k="i:${TREE_BY[SKILL_GROUP].stats[0]}"]`); // down: its stat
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
  return to && $("menu").querySelector(`.sSkTree:not(.ghost) .tNode[data-k="i:${to.id}"], .skStat[data-k="i:${to.id}"]`);
}
// a trace from a lower point up to a higher one, its far turn cut at 45 degrees like a circuit board
function tracePath(xa, ya, xb, yb) {
  const my = Math.round((ya + yb) / 2),
    c = Math.min(8, Math.abs(xb - xa) / 2),
    s = Math.sign(xb - xa);
  if (!s) return `M${xa} ${ya}V${yb}`;
  return `M${xa} ${ya}V${my}H${xb - s * c}L${xb} ${my - c}V${yb}`; // square where it leaves a shared trunk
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
    `</span>${sBtn("nextTree", at(1).n + " →", "skArrow")}${SK_ZOOM ? sBtn("zoomOut", "All trees", "skArrow skOut") : ""}</div>`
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
  // clicking a tree in the overview: the first click chooses it, a click on the chosen one goes in
  click(k) {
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

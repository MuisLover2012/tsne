// ===== skills: levels, attributes and perks (the tables are data in content/skills.js) =====
// You earn XP from kills (the "kill" and "killcam" events); each level gives attribute and perk points (LEVELUP).
// Attributes (Vitality, Speed, Strength, Focus, Astronautics, Endurance, Speech) are ranks 0 to 10 that each add a
// little to some stats. Perks (8 trees, one per way of playing) are the big changes: each costs a perk point a rank and
// needs some attribute ranks first. Everything works through stat modifiers (05b); perks tied to a gun type or a
// moment ("when": still, firing, slow, low, moving) are switched on and off as that changes (skillLive). A few perks do
// something the stats can't, through events: bullet dodge and slide focus (slow motion), killcam frenzy (damage stacks),
// adrenaline (heal on a kill), hot swap (rounds on a kill). Stats other systems may read: price (shop prices), disguise
// (how long a disguise holds), persuade (bonus chance on lies), intimidate, speech, dmgTaken, focusLen, focusSelf.
// The Skills screen (skillsTab, used by 18b-menu) and "Test level" for trying each build at level 1, 10 or 20. Saved.
const SK = { lv: 1, xp: 0, attr: {}, perk: {}, frenzy: 0, frenzyT: 0, lastShot: -9, live: "" };
const PERK_BY = {};
for (const T of PERKS) for (const k of T.k) PERK_BY[k.id] = { ...k, tree: T.tree };
const ATTR_BY = Object.fromEntries(ATTRS.map(a => [a.id, a]));
const rankOf = id => (ATTR_BY[id] ? SK.attr[id] : SK.perk[id]) || 0;
const spentOn = o => Object.values(o).reduce((n, r) => n + r, 0);
const attrPtsFree = () => LEVELUP.attrStart + LEVELUP.attrPer * (SK.lv - 1) - spentOn(SK.attr);
const perkPtsFree = () => LEVELUP.perkStart + LEVELUP.perkPer * (SK.lv - 1) - spentOn(SK.perk);
// all unspent points (the suit menu's wheel shows it)
const skillPtsFree = () => attrPtsFree() + perkPtsFree();
// what one modifier table does at a given rank, as { key: { add, mul } }
function modsAt(per, r) {
  const out = {};
  for (const [key, m] of Object.entries(per)) {
    const n = m.every ? Math.floor(r / m.every) : r;
    out[key] = { add: (m.add || 0) * n, mul: m.mul ? Math.max(0.05, 1 + m.mul * n) : 1 };
  }
  return out;
}
// the attribute ranks a perk's next rank needs (2 more of each for every rank you already have)
function perkNeeds(k) {
  const r = rankOf(k.id),
    out = {};
  for (const [a, n] of Object.entries(k.need)) out[a] = n + 2 * r;
  return out;
}
// what stops you raising an attribute or perk now ("" when nothing does)
function skillBlock(id) {
  const A = ATTR_BY[id];
  if (A) return SK.attr[id] >= 10 ? "At the top rank." : attrPtsFree() < 1 ? "No attribute points free." : "";
  const k = PERK_BY[id];
  if (rankOf(id) >= k.max) return "At the top rank.";
  if (k.prev && !rankOf(k.prev)) return "Needs " + PERK_BY[k.prev].n + " first.";
  const miss = Object.entries(perkNeeds(k)).filter(([a, n]) => rankOf(a) < n);
  if (miss.length) return "Needs " + miss.map(([a, n]) => ATTR_BY[a].n + " " + n).join(", ") + ".";
  return perkPtsFree() < 1 ? "No perk points free." : "";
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
  return true;
}
// put attributes and always-on perks in place as stat modifiers (after any change of ranks)
function applySkills() {
  dropMods("skill");
  for (const A of ATTRS) if (SK.attr[A.id]) addModsAt("skill", A.per, SK.attr[A.id]);
  for (const id in SK.perk) if (!PERK_BY[id].guns && !PERK_BY[id].when) addModsAt("skill", PERK_BY[id].per, SK.perk[id]);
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
// once a frame: switch the gun- and moment-bound perks and the frenzy stacks on or off when that changes
function skillLive(dt) {
  if (SK.frenzyT > 0 && (SK.frenzyT -= dt) <= 0) {
    SK.frenzy = 0;
    toast("Frenzy fades", 0.8);
  }
  const on = Object.keys(SK.perk).filter(id => (PERK_BY[id].guns || PERK_BY[id].when) && perkOn(PERK_BY[id])),
    sig = on.join() + "|" + SK.frenzy;
  if (sig === SK.live) return;
  SK.live = sig;
  dropMods("skill-live");
  for (const id of on) addModsAt("skill-live", PERK_BY[id].per, SK.perk[id]);
  if (SK.frenzy) addMod("skill-live", "damage", { mul: 1 + 0.15 * SK.frenzy });
}
// raise an attribute or perk one rank, if nothing stops you
function learnSkill(id) {
  if (skillBlock(id)) return false;
  const o = ATTR_BY[id] ? SK.attr : SK.perk;
  o[id] = (o[id] || 0) + 1;
  applySkills();
  return true;
}
// give back every point
function resetSkills() {
  SK.attr = {};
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
      `Level ${SK.lv}<br><small>+${LEVELUP.attrPer} attribute, +${LEVELUP.perkPer} perk point · open Skills (View, up)</small>`,
      2.6,
    );
    sfx("tink");
  }
}
// learn a rank, first buying what it needs (the perk before it, the attribute ranks) if points allow
function reachSkill(id) {
  const k = PERK_BY[id];
  if (k) {
    if (k.prev && !rankOf(k.prev)) reachSkill(k.prev);
    if (rankOf(id) < k.max) for (const [a, n] of Object.entries(perkNeeds(k))) while (rankOf(a) < n && learnSkill(a));
  }
  return learnSkill(id);
}
// a test character: level lv with the points spent the way this build's plan says (PLANS), the rest on what it used most
function testLevel(lv) {
  SK.lv = lv;
  SK.xp = 0;
  resetSkills();
  const plan = PLANS[BUILD] || PLANS.none;
  for (const id of plan) reachSkill(id);
  const order = [...new Set([...plan, ...ATTRS.map(a => a.id), ...Object.keys(PERK_BY)])];
  for (const id of order) while (reachSkill(id));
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
  if (SK.frenzy) SK.frenzyT = 10; // kills keep a frenzy going
});
on("killcam", () => {
  gainXp(XP_FOR.killcam);
  const r = rankOf("frenzy");
  if (!r) return;
  SK.frenzy = Math.min(1 + r, SK.frenzy + 1);
  SK.frenzyT = 10;
  toast(`Frenzy ×${SK.frenzy}<br><small>+${15 * SK.frenzy}% damage</small>`, 1.4);
});
// bullet dodge: a bolt through your dodge slows the world, longer and deeper each rank (a build's bullet time counts as rank 1)
on("dodged", () => {
  const r = Math.round(stat("bulletTime", 0));
  if (r > 0) focusSlow(0.6 + 0.3 * r, Math.max(0.15, 0.4 - 0.08 * r));
});
// slide focus: a slide while guards are after you
on("slide", () => {
  const r = rankOf("slide");
  if (r && ENEMIES.some(e => !e.dead && (e.aggro || HOSTILE))) focusSlow(0.5 + 0.35 * r, 0.35);
});
on("shot", () => (SK.lastShot = TIME));
// Endurance and some perks: you take less damage
on("youhurt", h => (h.dmg *= stat("dmgTaken", 1)));
on("tick", h => skillLive(h.dt));
on("reset", () => {
  SK.frenzy = SK.frenzyT = 0;
  SK.live = null;
});
saveable(
  "skills",
  () => ({ lv: SK.lv, xp: SK.xp, attr: SK.attr, perk: SK.perk }),
  d => {
    Object.assign(SK, { lv: d.lv || 1, xp: d.xp || 0, attr: d.attr || {}, perk: d.perk || {} });
    applySkills();
  },
);

// ---- the Skills screen (a tab of the suit menu, 18b): Attributes, the eight perk trees, and Test along the top
const SKILL_GROUPS = [
  { id: "Attributes", n: "Attributes" },
  ...PERKS.map(T => ({ id: T.tree, n: T.tree })),
  { id: "Test", n: "Test" },
];
const TEST_LEVELS = [1, 5, 10, 15, 20];
let SKILL_GROUP = "Attributes";
// the ids listed in the picked group
const skillIds = () =>
  SKILL_GROUP === "Attributes"
    ? ATTRS.map(a => a.id)
    : SKILL_GROUP === "Test"
      ? TEST_LEVELS.map(l => "lv" + l)
      : PERKS.find(T => T.tree === SKILL_GROUP).k.map(k => k.id);
// pips for a rank out of max
const pips = (r, max) => "●".repeat(r) + "○".repeat(max - r);
// one line of what a rank's modifiers do, from the stats they change
function skillListHtml(id) {
  return skillIds()
    .map(x => {
      if (SKILL_GROUP === "Test")
        return sBtn("i:" + x, `<span>Level ${x.slice(2)}</span><em>${BUILDS[BUILD].n}</em>`, "sItem" + (x === id ? " on" : ""));
      const A = ATTR_BY[x],
        r = rankOf(x),
        max = A ? 10 : PERK_BY[x].max,
        dim = !r && skillBlock(x) && !A;
      return sBtn(
        "i:" + x,
        `<span>${(A || PERK_BY[x]).n}</span><em>${A ? r + " / 10" : pips(r, max)}</em>`,
        "sItem" + (x === id ? " on" : "") + (r ? " own" : dim ? " empty" : ""),
      );
    })
    .join("");
}
// the right-hand side: what the picked entry does and the buttons for it
function skillDetailHtml(id) {
  if (SKILL_GROUP === "Test")
    return (
      `<h3>Test level ${id.slice(2)}</h3><p>Sets you to level ${id.slice(2)} and spends every point the way a ` +
      `<b>${BUILDS[BUILD].n}</b> would (change build on the Character screen or the pause menu). The room resets so the ` +
      `new health and kit apply. Then change anything you like.</p>` +
      sBtn("test", "Use this level", "btn alt")
    );
  const A = ATTR_BY[id],
    k = A || PERK_BY[id],
    r = rankOf(id),
    why = skillBlock(id),
    need = !A && Object.entries(perkNeeds(k)),
    tags = A
      ? "Attribute · rank " + r + " of 10"
      : `${k.tree} perk · rank ${r} of ${k.max}` +
        (k.guns ? " · " + k.guns.map(t => WTYPES[t].n).join(", ") : "") +
        (k.when
          ? " · only when " +
            {
              still: "still",
              firing: "firing",
              slow: "in slow motion",
              low: "low on health",
              moving: "dodging, sliding or jumping",
            }[k.when]
          : "");
  return (
    `<h3>${k.n}</h3><p><small>${tags}</small></p><p>${k.d}</p>` +
    (need && need.length && r < k.max
      ? `<p class="sNote">Next rank needs ${need.map(([a, n]) => `${ATTR_BY[a].n} ${n}`).join(", ")}${k.prev && !rankOf(k.prev) ? " and " + PERK_BY[k.prev].n : ""}.</p>`
      : "") +
    (why ? `<p class="sNote">${why}</p>` : sBtn("act", A ? "Raise it" : r ? "Next rank" : "Learn it", "btn alt")) +
    (spentOn(SK.attr) + spentOn(SK.perk) ? sBtn("reset", "Give back all points", "btn") : "")
  );
}
const skillsTab = {
  n: "Skills",
  groups: () => SKILL_GROUPS,
  group: () => SKILL_GROUP,
  setGroup(id) {
    SKILL_GROUP = id;
  },
  draw() {
    const id = pickedOf(skillIds());
    return (
      `<p class="sTop">Level ${SK.lv} · ${SK.lv < LEVELUP.max ? SK.xp + " / " + LEVELUP.xp(SK.lv) + " XP" : "top level"} · ` +
      `<b>${attrPtsFree()}</b> attribute and <b>${perkPtsFree()}</b> perk points free</p>` +
      twoCols(skillListHtml(id), skillDetailHtml(id))
    );
  },
  act() {
    if (learnSkill(pickedOf(skillIds()))) snd("blip");
  },
  test() {
    testLevel(+pickedOf(skillIds()).slice(2));
    snd("blip");
  },
  reset: resetSkills,
};

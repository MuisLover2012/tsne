// ===== modules: cybernetics from old Earth. Metal outside, and inside each one a 'quick': a thumb-sized living nerve culture,
// grown from a person's own cells, that bridges the machine to the body. Memories live in its connections; it starves without
// current; foreign blood fights it. After the Kindling the fleet turned its back on thinking machines and on tech in
// the body, and lives on the bare minimum as a matter of faith. A few hidden scientists, the wrights, still refit old modules
// cut from wrecks and from spaced Kindled, and a very few can forge new ones. Every module holds memories, and its ability comes
// from them. Seven body slots, one module each; the body only tolerates so much. Active modules burn charge. Use builds kinship;
// pushing them hard raises the murmur, and when it peaks the old owners surface for a moment =====
const CYSLOTS = [
  ["brain", "Brain"],
  ["eyes", "Eyes"],
  ["arms", "Arms"],
  ["legs", "Legs"],
  ["spine", "Spine"],
  ["skin", "Skin"],
  ["heart", "Heart & lungs"],
];
const CYW = {
  lattice: {
    s: "brain",
    n: "Stillwater Core",
    load: 3,
    cr: 420,
    act: { c: 45, t: 6, cd: 2, k: "STILL" },
    dn: "Ama Ruo",
    dj: "a choir-keeper of the Quiet Hall",
    ln: [
      "Slower. The fleet has been falling for four thousand years. It can wait for you.",
      "I kept time in the Hall by counting breaths. You breathe too fast.",
      "You are learning to be still. I am glad it is you.",
    ],
    d: "A brain module holding a choir-keeper's calm. Wake it and the world slows to a third of its speed for 6 seconds while you keep yours.",
  },
  cortex: {
    s: "brain",
    n: "Archive Knot",
    load: 2,
    cr: 260,
    dn: "Teln Hasoko",
    dj: "a ledger-clerk of the Council",
    ln: [
      "Row forty, deck nine. I never forgot a number. Now you won't either.",
      "They burned my ledgers before they spaced me.",
      "We keep a good record, you and I.",
    ],
    d: "A knot of fine wire behind the ear, packed with a clerk's memory. +1 skill point and +25 charge.",
  },
  tactic: {
    s: "brain",
    n: "Duelist's Knot",
    load: 2,
    cr: 300,
    dn: "Dagh Ilo",
    dj: "a Pit fighter, thirty-one bouts",
    ln: ["Watch the shoulders, not the gun.", "Thirty wins. The thirty-first was a bad day.", "Good. Now you fight like me."],
    d: "A fighter's instincts, wired into yours. Head shots do 40% more damage, body shots 20% more, and you see how hurt an enemy is.",
  },
  scanner: {
    s: "eyes",
    n: "Heartsight",
    load: 1,
    cr: 150,
    act: { c: 20, t: 10, cd: 1, k: "HEARTSIGHT" },
    dn: "Nesh Panu",
    dj: "a ward midwife",
    ln: [
      "Hear that? Everyone has one. Even the ones shooting at you.",
      "I listened for first heartbeats for thirty years.",
      "You listen like a midwife now.",
    ],
    d: "An eye module that remembers a midwife's listening. For 10 seconds you see every heartbeat nearby through walls, with an enemy's health, and loose valuables too.",
  },
  lowlight: {
    s: "eyes",
    n: "Deepshift Eyes",
    load: 1,
    cr: 120,
    dn: "Kobo Rhee",
    dj: "a reactor-deck diver",
    ln: [
      "Dark is just light that's shy.",
      "Forty shifts in the cooling ducts. No lamps.",
      "You don't blink at the dark any more. Good.",
    ],
    d: "Old lenses from the unlit reactor decks. Dark streets and night shifts look like dusk.",
  },
  marksman: {
    s: "eyes",
    n: "Gunner's Eye",
    load: 2,
    cr: 300,
    act: { c: 30, t: 6, cd: 3, k: "LOCK" },
    dn: "Sael Okto",
    dj: "a Guard sharpshooter",
    ln: [
      "Breathe out. Then squeeze.",
      "I watched the Unvoted through this eye for eleven years.",
      "Steady. You shoot like a Guard now.",
    ],
    d: "A rangefinding eye with a sharpshooter's memory in it. Aiming zooms twice as far and your shots spread half as much. Wake it and for 6 seconds your aim pulls onto the nearest enemy and every shot finds their head, if nothing is in the way.",
  },
  piston: {
    s: "arms",
    n: "Riveter's Fist",
    load: 2,
    cr: 280,
    act: { c: 15, t: 0, cd: 0.7, k: "RIVET FIST" },
    dn: "Brannoc Teyu",
    dj: "a hull riveter",
    ln: ["These hands closed three thousand rivets. Close them.", "Hit it like it owes you air.", "Good hands. Ours."],
    d: "Forearm pistons that remember a riveter's swing. A punch that does 70 damage and throws an enemy across the room.",
  },
  gyro: {
    s: "arms",
    n: "Steady Wrists",
    load: 1,
    cr: 180,
    dn: "Lisse Amaru",
    dj: "a fleet surgeon",
    ln: [
      "Steady. Hands don't shake unless you let them.",
      "I sewed four hundred people shut. Maybe you, once.",
      "Your hands are calm. That was mine. Now it's yours.",
    ],
    d: "Gyro wrists holding a surgeon's calm. Your aim barely kicks and you reload 40% faster.",
  },
  arcpalm: {
    s: "arms",
    n: "Spark Palms",
    load: 2,
    cr: 320,
    act: { c: 25, t: 0, cd: 2, k: "SPARK" },
    dn: "Jessa Vohl",
    dj: "a grid linewoman of the Warrens",
    ln: [
      "Don't touch the live line. Unless you mean it.",
      "I kept the Warren grid alive with my bare hands for thirty years.",
      "We carry the spark together now.",
    ],
    d: "Capacitors in your palms, from a woman who fixed live lines barehanded. Clap them and everyone within a few metres takes 25 damage and seizes for 3 seconds.",
  },
  springs: {
    s: "legs",
    n: "Courier Springs",
    load: 2,
    cr: 240,
    dn: "Pip Saoru",
    dj: "a cargo runner",
    ln: ["Run! Ha. Sorry. Habit.", "I was the fastest runner on the bay deck. Ask anyone.", "We're fast. We're so fast."],
    d: "Spring tendons with a cargo runner's stride. Sprint 25% faster, dodge half again as far, and dodge twice as often.",
  },
  dampers: {
    s: "legs",
    n: "Moth Feet",
    load: 1,
    cr: 140,
    dn: "Hush Tamaq",
    dj: "a Lantern Syndicate night thief",
    ln: ["Heel last. Always heel last.", "Nobody heard me for nine years. Then somebody did.", "Quiet. Quieter. There."],
    d: "Felt dampers in your heels that remember a thief's step. No footsteps; enemies take longer to notice you and to react.",
  },
  kicker: {
    s: "legs",
    n: "Ram Shins",
    load: 2,
    cr: 260,
    act: { c: 20, t: 0, cd: 1.2, k: "RAM RUSH" },
    dn: "Ghel Moru",
    dj: "a sledge hauler",
    ln: [
      "Lift with the legs. Hit with them too.",
      "I pushed sledges up the spine ramps for twenty years.",
      "Strong legs. Good legs.",
    ],
    d: "Heavy shin pistons with a hauler's push. Rush forward and knock down anyone in the way for 40 damage.",
  },
  reflex: {
    s: "spine",
    n: "Startle Wire",
    load: 2,
    cr: 300,
    dn: "Ivo Senn",
    dj: "a hull walker who lived through three breaches",
    ln: [
      "Down! ...Sorry. I always think it's a breach.",
      "Three breaches. I was always already moving.",
      "We flinch together now. It keeps us alive.",
    ],
    d: "A wire along your spine from someone who survived three breaches. One shot in three that would hit you, you twist away from in slow motion.",
  },
  overclock: {
    s: "spine",
    n: "Fever Wire",
    load: 3,
    cr: 380,
    act: { c: 35, t: 8, cd: 3, k: "FEVER" },
    dn: "Ras Kiell",
    dj: "a courier who burned out at twenty-four",
    ln: [
      "Faster. Faster. Why are we stopping?",
      "I ran every deck in a day once. My heart didn't like it.",
      "Burn with me. Just a little.",
    ],
    d: "A courier's nerves, wired to run hot. For 8 seconds you move 35% faster, fire twice as fast and reload almost at once. Then the fever breaks and you are slow for 3 seconds.",
  },
  plating: {
    s: "skin",
    n: "Hull Plates",
    load: 2,
    cr: 200,
    dn: "Oren Kast",
    dj: "a hull plater",
    ln: ["Plates first. Then worry.", "Forty years patching hulls. Now I patch you.", "You hold together well."],
    d: "Thin hull plates fitted under your skin. +3 maximum health.",
  },
  weave: {
    s: "skin",
    n: "Scale Mail",
    load: 2,
    cr: 240,
    dn: "Doru Faal",
    dj: "a Breakers cutter",
    ln: [
      "Sparks don't hurt. Not much.",
      "Twenty years in the Breakers. Scales and all.",
      "The scales are yours now. Let them take it.",
    ],
    d: "Overlapping scales of old armour under your skin, from a Breakers cutter. Each hit has a 35% chance to glance off.",
  },
  chameleon: {
    s: "skin",
    n: "Ghost Veil",
    load: 3,
    cr: 400,
    act: { c: 40, t: 8, cd: 3, k: "VEIL" },
    dn: "Nim",
    dj: "a Lantern Syndicate ghost",
    ln: ["Think about the wall. Be the wall.", "Nobody saw me die either.", "You disappear well. I taught you that."],
    d: "A mesh under the skin that bends light, from a Syndicate ghost. For 8 seconds enemies can't see you unless you walk into them. Firing breaks it.",
  },
  twinheart: {
    s: "heart",
    n: "Spare Heart",
    load: 2,
    cr: 350,
    dn: "Hesi Venn",
    dj: "a twin who outlived her brother by a day",
    ln: [
      "Two hearts. I had two of everything once. A brother too.",
      "When yours stops, I keep going. I'm good at that.",
      "We beat together. Like we used to.",
    ],
    d: "A small pump beside your heart. Once a day, when you go down, it takes over and you get back up with half your health.",
  },
  medgland: {
    s: "heart",
    n: "Mender",
    load: 1,
    cr: 160,
    dn: null,
    dj: "an old Earth medical pump with no memory of anyone",
    ln: ["(a soft click, then warmth)", "(it drips, patient)", "(it has settled in for good)"],
    d: "A tiny Earth-made pump that drips medicine into your blood. You heal 1 health every 20 seconds.",
  },
  ironlung: {
    s: "heart",
    n: "Void Lung",
    load: 1,
    cr: 140,
    dn: "Matti Ostra",
    dj: "a spacewalker with four thousand hours outside",
    ln: ["Little sips. Space is long.", "Four thousand hours outside. Not one panic.", "We breathe slow now. Good."],
    d: "A spacewalker's filter lungs. 60 more seconds of air on spacewalks, and your charge comes back 25% faster during the Burn.",
  },
};
const cyOn = id => !!S && !!S.cy && Object.values(S.cy).includes(id);
const cyLoad = () => Object.values((S && S.cy) || {}).reduce((a, id) => a + (CYW[id] ? CYW[id].load : 0), 0),
  cyCap = () => (S && S.cyCap) || 8;
const cyMax = () => 100 + (cyOn("cortex") ? 25 : 0);
const cyActs = () => CYSLOTS.map(([s]) => (S.cy || {})[s]).filter(id => id && CYW[id].act);
// refitted (old, cheap, carries a dead owner, can stutter, murmurs more) or new-forged (rare, dear, imprinted from a recording, steady)
const cyTier = id => ((S && S.cyt) || {})[id] || "old";
const donor = id =>
  CYW[id].dn
    ? cyTier(id) === "new"
      ? "a recording of " + CYW[id].dn + ", " + CYW[id].dj
      : CYW[id].dn + ", " + CYW[id].dj
    : CYW[id].dj;
// kinship: a module learns you as you use it. Stranger, guest, kin, bonded. Closer modules cost less charge, last longer and murmur less
const RANKN = ["Stranger", "Guest", "Kin", "Bonded"],
  RANKP = [0, 8, 25, 60];
const kinRank = id => {
  const p = ((S && S.kin) || {})[id] || 0;
  return p >= 60 ? 3 : p >= 25 ? 2 : p >= 8 ? 1 : 0;
};
const actCost = id => Math.round(CYW[id].act.c * (1 - 0.1 * kinRank(id))),
  actDur = id => CYW[id].act.t * (1 + 0.1 * kinRank(id));
function kinAdd(id, n) {
  S.kin = S.kin || {};
  const r0 = kinRank(id);
  S.kin[id] = (S.kin[id] || 0) + n * (SIM ? 2 : 1);
  const r = kinRank(id);
  if (r > r0)
    toast(
      `<b>${CYW[id].n} · ${RANKN[r].toUpperCase()}</b><br><small>${CYW[id].dn ? CYW[id].dn + ': "' + CYW[id].ln[r >= 3 ? 2 : r - 1] + '"' : CYW[id].ln[r >= 3 ? 2 : r - 1]}</small>`,
      3.5,
    );
}
function echo(id, i) {
  const w = CYW[id];
  toast(
    `<span style="color:#ffcd75">${w.dn ? "<i>" + w.dn + (cyTier(id) === "new" ? " (recorded)" : "") + '</i>: "' + w.ln[i] + '"' : "<i>" + w.ln[i] + "</i>"}</span>`,
    3.2,
  );
}
let CYA = { focus: 0, scan: 0, cloak: 0, over: 0, kick: 0, refl: 0, flash: 0, ache: 0, surf: 0, lock: 0, msg: "", msgT: 0 },
  CYCD = {};
// what a module does while it's in you (and undoes when it comes out)
function cyFx(id, on) {
  const k = on ? 1 : -1;
  if (id === "plating") {
    S.maxHp += 3 * k;
    S.hp = clamp(S.hp + 3 * k, 1, S.maxHp);
  }
  if (id === "cortex") S.chg = Math.min(S.chg || 0, cyMax());
}
function cyFit(id, tier = "old") {
  const w = CYW[id],
    old = (S.cy = S.cy || {})[w.s];
  if (old) {
    cyFx(old, false);
    if (S.cyt) delete S.cyt[old];
  }
  S.cy[w.s] = id;
  (S.cyt = S.cyt || {})[id] = tier;
  if (tier === "new") {
    S.kin = S.kin || {};
    S.kin[id] = Math.max(S.kin[id] || 0, 8);
  }
  cyFx(id, true);
  if (S.chg == null) S.chg = cyMax();
  buildPlayer();
}
function cyPull(slot) {
  const id = (S.cy || {})[slot];
  if (!id) return null;
  cyFx(id, false);
  delete S.cy[slot];
  if (S.cyt) delete S.cyt[id];
  buildPlayer();
  return id;
}
// the one module a new drifter can start with: cheap, light, refitted ones
const CYSTART = ["scanner", "lowlight", "gyro", "piston", "dampers", "springs", "plating", "medgland", "ironlung"];
function setStarter(id) {
  for (const s of Object.keys(S.cy || {})) cyPull(s);
  if (id) cyFit(id);
  S.chg = cyMax();
}
// world time: the Stillwater Core and a startle dodge slow everything but you
const WTS = () => (CYA.focus > 0 ? 0.3 : CYA.refl > 0 ? 0.25 : 1);
function cyMsg(t) {
  CYA.msg = t;
  CYA.msgT = 1.6;
}
function cyUse(i) {
  if (MODE !== "walk" || !S || DLG || INVO) return;
  const id = cyActs()[i];
  if (!id) return;
  const w = CYW[id],
    a = w.act,
    c = Math.round(actCost(id) * (burnOn() ? 0.75 : 1)),
    t = actDur(id);
  if (CYA.surf > 0) {
    sfx("empty");
    return cyMsg("THE ECHOES ARE TOO LOUD");
  }
  if ((CYCD[id] || 0) > 0) return cyMsg(a.k + " · RESTING");
  if ((S.chg || 0) < c) {
    sfx("empty");
    return cyMsg("NOT ENOUGH CHARGE");
  }
  if (cyTier(id) === "old" && Math.random() < 0.08) {
    S.chg -= Math.ceil(c / 2);
    CYCD[id] = a.cd;
    sfx("empty");
    burst(P.x + Math.cos(P.a) * 0.3, P.y + Math.sin(P.a) * 0.3, 0.6, 8, [4, 3]);
    P.shake = Math.max(P.shake, 0.08);
    return cyMsg("THE OLD MODULE STUTTERS");
  }
  S.chg -= c;
  CYCD[id] = a.cd + t;
  cyMsg(a.k);
  CYA.flash = 0.25;
  kinAdd(id, 1);
  S.mur = (S.mur || 0) + a.c * 0.75 * (1 - 0.15 * kinRank(id)) * (burnOn() ? 1.5 : 1) * (cyTier(id) === "new" ? 0.7 : 1.3);
  cyWitness(
    { lattice: 6, piston: 20, arcpalm: 30, kicker: 20, overclock: 15, chameleon: 18 }[id] || 0,
    "Somebody saw your " + w.n + " wake.",
  );
  if (!(S.f.echoed || {})[id]) {
    (S.f.echoed = S.f.echoed || {})[id] = 1;
    echo(id, 0);
  }
  if (id === "lattice") {
    CYA.focus = t;
    sfx("slide");
    rumble(200, 0.3, 0.6);
  } else if (id === "scanner") {
    CYA.scan = t * (cyOn("cortex") ? 1.5 : 1);
    snd("blip");
  } else if (id === "overclock") {
    CYA.over = t;
    sfx("reload");
    rumble(200, 0.5, 0.5);
  } else if (id === "chameleon") {
    CYA.cloak = t;
    snd("door");
  } else if (id === "marksman") {
    CYA.lock = t;
    snd("blip");
    if (!S.armed) toggleGun();
  } else if (id === "piston") cyPunch();
  else if (id === "arcpalm") cyArc();
  else if (id === "kicker") {
    const c = Math.cos(P.a),
      s = Math.sin(P.a);
    P.vx = c * 9;
    P.vy = s * 9;
    P.dodgeT = 0.35;
    CYA.kick = 0.35;
    CYA.hit = [];
    sfx("dash");
    P.shake = Math.max(P.shake, 0.12);
    rumble(200, 0.7, 0.4);
  }
}
// hitting an enemy with your body or your modules
function cyHurt(e, dmg, dx, dy, kb, stag) {
  if (e.dead) return;
  e.hp -= dmg;
  e.flash = 0.1;
  e.fl = 0.25;
  e.fdx = dx;
  e.fdy = dy;
  e.kvx = dx * kb;
  e.kvy = dy * kb;
  e.stag = Math.max(e.stag || 0, stag);
  goHostile();
  P.hm = 0.18;
  P.hmh = false;
  P.hmk = false;
  if (e.hp <= 0) {
    e.dead = true;
    e.dieT = 0;
    e.ddx = dx;
    e.ddy = dy;
    P.hmk = true;
    sfx("kill");
    if (!e.holo) {
      LOOT.push({ x: e.x, y: e.y, n: 6 });
      if (Math.random() < 0.35) LOOT.push({ x: e.x + 0.3, y: e.y - 0.2, med: 1 });
    }
  } else sfx("hitb");
}
function cyPunch() {
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  let best = null,
    bd = 1.8;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * c + dy * s) / d > 0.6) {
      bd = d;
      best = e;
    }
  }
  P.shake = Math.max(P.shake, 0.15);
  P.kick = -6;
  rumble(180, 0.9, 0.3);
  if (best) {
    cyHurt(best, 70, c, s, 7, 1);
    burst(best.x - c * 0.15, best.y - s * 0.15, 0.6, 14, [12, 3, 2]);
    snd("boom");
  } else {
    const n = NPCS.find(n => Math.hypot(n.x - P.x, n.y - P.y) < 1.5 && (n.x - P.x) * c + (n.y - P.y) * s > 0);
    if (n) {
      toast(n.name.split(",")[0] + ': "Hey! Watch those hands!"', 2);
      addRep("commons", -1);
    }
    sfx("dash");
  }
}
function cyArc() {
  let n = 0;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < 3.6) {
      n++;
      cyHurt(e, 25, dx / (d || 1), dy / (d || 1), 2, 3);
      burst(e.x, e.y, 0.6, 10, [5, 11, 12]);
    }
  }
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * 6.283;
    WPARTS.push({
      x: P.x + Math.cos(a) * 0.3,
      y: P.y + Math.sin(a) * 0.3,
      z: 0.5,
      vx: Math.cos(a) * 6,
      vy: Math.sin(a) * 6,
      vz: 0,
      g: 0,
      life: 0.35,
      c: i % 2 ? 5 : 11,
    });
  }
  snd("boom");
  P.shake = Math.max(P.shake, 0.1);
  rumble(250, 0.6, 0.6);
  if (!n) cyMsg("SPARK · NOBODY IN REACH");
}
// the Gunner's Eye lock: the nearest enemy in front of you with nothing in the way
function cyLockTarget() {
  let best = null,
    ba = 0.65;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d > 26 || d < 0.4) continue;
    let da = Math.atan2(dy, dx) - P.a;
    da = Math.atan2(Math.sin(da), Math.cos(da));
    if (Math.abs(da) < ba && los(P.x, P.y, e.x, e.y)) {
      ba = Math.abs(da);
      best = e;
    }
  }
  return best;
}
// a locked shot: the angle and the vertical aim that put the bullet in the target's head
function cyLockShot() {
  if (!(CYA.lock > 0)) return null;
  const e = cyLockTarget();
  if (!e) return null;
  const t = Math.hypot(e.x - CX, e.y - CY),
    den = ((CHt - (e.crouch ? 0.52 : 0.72)) * FV) / t;
  return [Math.atan2(e.y - CY, e.x - CX), (den - (H / 2 - HZ)) / FV];
}
// people who knew a refitted module's dead owner sometimes know their grip, or their walk, on you
const PART = { brain: "stare", eyes: "eyes", arms: "grip", legs: "walk", spine: "stoop", skin: "skin", heart: "breathing" };
const RECOG = [
  (d, p) => `You've got ${d}'s ${p}... ${d} was spaced for being Kindled. Who are you?`,
  (d, p) => `${d}? No. ${d} went out the airlock. But that's ${d}'s ${p}...`,
  (d, p) => `I've seen that ${p} before. On ${d}. Before the Guard came.`,
  (d, p) => `You... move like ${d}. Stay away from my children.`,
];
function cyRecog() {
  const ids = Object.values(S.cy || {}).filter(id => CYW[id].dn && cyTier(id) === "old");
  if (!ids.length) return;
  const n = NPCS.find(n => !n.spec && !/Guard|Sable|Speaker|Marshal/.test(n.name) && Math.hypot(n.x - P.x, n.y - P.y) < 2.4);
  if (!n) return;
  const id = pick(ids),
    d = CYW[id].dn.split(" ")[0];
  toast(n.name.split(",")[0] + ' stares at you: "' + pick(RECOG)(d, PART[CYW[id].s]) + '"', 3.5);
  S.sus = (S.sus || 0) + 8;
  if (S.sus >= 100) cyExpose(n.name.split(",")[0] + " knew " + d + ", and now knows you.");
}
// ===== the Kindled. Earth died of the Kindling: machines that mended people until there were no people left, only the mending.
// The founders swore the Plain Oath (nothing that thinks, nothing in the body, burn only what you must). The Council keeps the
// fusion heart and beams its power to every ship; the Burn is when it raises the beam to the lower decks. Anyone with a module is Kindled.
// The Kindled hide what they are; their modules drink current from machines; if people see, the whispers start, and the Guard spaces them. =====
const burnOn = () => !!S && Math.floor(S.clock / 1440) % 3 === 2;
const kindled = () => !!S && Object.keys(S.cy || {}).length > 0;
const FEEDM = [
  "gvat",
  "medpod",
  "generator",
  "console",
  "vending",
  "tanks",
  "bigtank",
  "pylon",
  "adboard",
  "hologram",
  "kiosk",
  "lantern",
  "jobboard",
  "stationsign",
];
const SEENBY = [
  "Kindled!",
  "Did you see that? Its hands...",
  "Get away from it!",
  "Guard! GUARD!",
  "Oath keep us... a Kindled.",
  "Don't look at it. Don't let it look at you.",
  "That's how the Earth went. Just like that.",
];
// who saw that? people in sight nearby (fewer at night). Guards count double. Returns how many saw.
function cyWitness(sev, why) {
  if (!sev || SIM || MODE !== "walk") return 0;
  const r = 10 * (1 - 0.5 * nightAmt());
  let k = 0,
    g = 0,
    who = null;
  for (const n of NPCS) {
    if (n.sleep || n.ply || /Sable, wright|hooded/.test(n.name)) continue;
    const d = Math.hypot(n.x - P.x, n.y - P.y);
    if (d > r || !los(P.x, P.y, n.x, n.y)) continue;
    k++;
    if (/Guard|Marshal/.test(n.name)) g++;
    if (!who || d < who.d) who = { n, d };
  }
  if (!k) return 0;
  S.sus = (S.sus || 0) + sev * Math.min(2.5, 0.4 + (k + g) * 0.6);
  who.n.attnT = 3;
  who.n.barkT = 0;
  bark(who.n, pick(SEENBY));
  cyMsg("SEEN · " + k + (k > 1 ? " WITNESSES" : " WITNESS"));
  snd("blip");
  if (S.sus >= 100) cyExpose(why);
  return k;
}
// the hunt: the word goes round, the Guard sends a purge squad. Leave the deck, or fight
function cyExpose(why) {
  S.sus = 60;
  if (ENEMIES.some(e => e.purge && !e.dead)) return;
  S.f.exposed = (S.f.exposed || 0) + 1;
  addRep("guard", -10);
  addRep("council", -6);
  addRep("commons", -6);
  addRep("faith", -8);
  addRep("syndicate", 2);
  toast(
    '<b style="color:#b13e53">KINDLED!</b><br><small>' +
      (why || "Somebody screams it, and the word runs down the deck faster than you can.") +
      " The Guard is sending a purge squad. Run, or fight.</small>",
    5,
  );
  rumble(600, 0.8, 0.8);
  if (CUR.interior && !CUR.outdoor && CUR.range) return;
  let n = 0;
  for (let t = 0; t < 80 && n < 3; t++) {
    const a = Math.random() * 6.283,
      d = 8 + Math.random() * 5,
      x = P.x + Math.cos(a) * d,
      y = P.y + Math.sin(a) * d;
    if (solid(x, y) || solid(x + 0.4, y) || solid(x - 0.4, y) || solid(x, y + 0.4) || solid(x, y - 0.4)) continue;
    const e = mkFoe(x, y);
    e.purge = 1;
    e.hp = 110;
    ENEMIES.push(e);
    n++;
  }
  if (n) {
    HOSTILE = true;
    BOLTS = BOLTS || [];
  }
}
// feeding: lay a hand on a powered machine and let the modules drink. The lights stutter. Better nobody's watching.
function cyFeedSpot() {
  let best = null,
    bd = 1.9;
  for (const p of PROPS) {
    if (p.gone || !FEEDM.includes(p.m)) continue;
    const d = Math.hypot(p.x - P.x, p.y - P.y) - Math.max(p.hx || 0, p.hy || 0) * 0.6;
    if (d < bd) {
      bd = d;
      best = p;
    }
  }
  return best;
}
function cyFeed() {
  if (MODE !== "walk" || !kindled() || DLG || INVO) return;
  const p = cyFeedSpot();
  if (!p) return cyMsg("NOTHING HERE TO DRINK FROM");
  if (p.drank != null && S.clock - p.drank < 240) return cyMsg("THIS ONE IS DRAINED");
  if ((S.chg || 0) >= cyMax()) return cyMsg("YOUR MODULES ARE FULL");
  p.drank = S.clock;
  const got = Math.min(cyMax() - S.chg, burnOn() ? 60 : 40);
  S.chg += got;
  CYA.feed = 1.2;
  S.f.fed = (S.f.fed || 0) + 1;
  sfx("reload");
  rumble(400, 0.3, 0.5);
  cyMsg("YOU DRINK · +" + Math.round(got) + " CHARGE");
  cyWitness(22, "Somebody saw you drink current from a " + p.m + " with your bare hand.");
}
// every frame: charge, timers, the ram rush, the mender, the murmur, whispers
function cyTick(dt) {
  if (!S || MODE === "title" || MODE === "create") return;
  if (S.chg == null) S.chg = cyMax();
  const wasOver = CYA.over > 0;
  for (const k in CYCD) CYCD[k] -= dt;
  for (const k of ["focus", "scan", "cloak", "over", "kick", "refl", "flash", "msgT", "ache", "surf", "lock"])
    if (CYA[k] > 0) CYA[k] = Math.max(0, CYA[k] - dt);
  if (wasOver && !CYA.over) {
    CYA.ache = 3;
    cyMsg("THE FEVER BREAKS");
  }
  const busy = CYA.focus || CYA.over || CYA.cloak;
  if (!busy && !CYA.surf && burnOn()) S.chg = Math.min(cyMax(), S.chg + dt * 1.5 * (cyOn("ironlung") ? 1.25 : 1));
  S.sus = Math.max(0, (S.sus || 0) - dt * (MODE === "walk" ? 0.3 : 0.6));
  if (CYA.feed > 0) CYA.feed -= dt;
  const bn = burnOn();
  if (S.f.burnWas != null && bn !== S.f.burnWas && MODE !== "title")
    toast(
      bn
        ? '<b style="color:#ef7d57">THE BURN</b><br><small>Reactor Control opens the fusion heart and raises the beam to the lower decks. Lights come on in ships that have been dim for days; the walls hum.' +
            (kindled() ? " Your modules wake up, hungry and loud." : "") +
            "</small>"
        : "<b>THE BEAM DROPS</b><br><small>The Burn is over. The Council turns the beam back down, and the lower decks go dim again.</small>",
      4,
    );
  S.f.burnWas = bn;
  S.mur = Math.max(0, (S.mur || 0) - dt * (busy ? 0 : 2.5));
  if (S.mur >= 100 && MODE === "walk") {
    S.mur = 30;
    CYA.surf = 4;
    cyWitness(25, "You lost yourself in front of people, and somebody saw a stranger look out of your face.");
    CYA.focus = CYA.over = CYA.cloak = 0;
    const ids = Object.values(S.cy || {});
    if (ids.length) {
      const id = pick(ids);
      toast(
        `<b style="color:#ffcd75">THE ECHO SURFACES</b><br><small>For a moment you are ${donor(id)}. ${CYW[id].dn ? '"' + pick(CYW[id].ln.slice(0, 2)) + '"' : ""}</small>`,
        4,
      );
    }
    hurtFlash();
    rumble(500, 0.4, 0.8);
    snd("door");
  }
  if (CYA.surf > 0 && MODE === "walk") P.ta += Math.sin(TIME * 2.3) * dt * 0.5;
  if (CYA.lock > 0 && MODE === "walk") {
    const e = cyLockTarget();
    if (e) {
      let da = Math.atan2(e.y - P.y, e.x - P.x) - P.ta;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      P.ta += da * Math.min(1, dt * 9);
    }
  }
  if (kindled() && (S.chg || 0) < 5 && MODE === "walk") {
    S.f.stv = (S.f.stv || 0) + dt;
    if (S.f.stv > 60) {
      S.f.stv = 0;
      S.kin = S.kin || {};
      for (const id of Object.values(S.cy)) S.kin[id] = Math.max(0, (S.kin[id] || 0) - 2);
      toast(
        '<b style="color:#b13e53">THE QUICK IS STARVING</b><br><small>Your modules ache and go cold. The living cores inside them are dying for current, and forgetting you. Find a machine to drink from.</small>',
        3.5,
      );
    }
  } else S.f.stv = 0;
  if (cyOn("medgland") && S.hp < S.maxHp && MODE === "walk") {
    S.f.mgT = (S.f.mgT || 0) + dt;
    if (S.f.mgT > 20) {
      S.f.mgT = 0;
      S.hp++;
    }
  }
  const ids = Object.values(S.cy || {});
  if (ids.length && MODE === "walk" && !DLG) {
    S.f.kinT = (S.f.kinT || 0) + dt;
    if (S.f.kinT > 90) {
      S.f.kinT = 0;
      for (const id of ids) kinAdd(id, 1);
    }
    S.f.whT = (S.f.whT == null ? 120 : S.f.whT) - dt;
    if (S.f.whT <= 0) {
      S.f.whT = 150 + Math.random() * 120;
      const id = pick(ids);
      echo(id, Math.random() < 0.5 ? 0 : 1);
    }
    S.f.rcT = (S.f.rcT == null ? 60 : S.f.rcT) - dt;
    if (S.f.rcT <= 0) {
      S.f.rcT = 60;
      if (Math.random() < 0.2) cyRecog();
    }
  }
  simTick();
  if (ENEMIES.some(e => e.purge) && ENEMIES.every(e => e.dead)) {
    ENEMIES = ENEMIES.filter(e => !e.purge);
    HOSTILE = false;
    S.sus = Math.min(100, (S.sus || 0) + 20);
    toast("The purge squad is down. They will send more, and they will remember your face.", 3);
  }
  if (CYA.kick > 0 && MODE === "walk")
    for (const e of ENEMIES) {
      if (e.dead || CYA.hit.includes(e)) continue;
      if (Math.hypot(e.x - P.x, e.y - P.y) < 0.75) {
        CYA.hit.push(e);
        const c = Math.cos(P.a),
          s = Math.sin(P.a);
        cyHurt(e, 40, c, s, 6, 1.5);
        burst(e.x, e.y, 0.5, 10, [12, 3]);
        snd("boom");
      }
    }
}
// enemies: the ink hides you, the moth feet slow their reactions
const cyHidden = (e, d) => CYA.cloak > 0 && d > 1.2;
// incoming bolt: the startle cord twists you out of the way, the scales let it glance off
function cyBolt() {
  if (cyOn("reflex") && Math.random() < 0.33) {
    CYA.refl = 0.9;
    cyMsg("STARTLED");
    sfx("whiz");
    return true;
  }
  if (cyOn("weave") && Math.random() < 0.35) {
    cyMsg("IT GLANCED OFF THE SCALES");
    sfx("tink");
    return true;
  }
  return false;
}
// going down: the spare heart takes over once a day
function cyTwin() {
  if (!cyOn("twinheart")) return false;
  const day = Math.floor((S.clock - 360) / 1440);
  if (S.f.twinDay === day) return false;
  S.f.twinDay = day;
  S.hp = Math.ceil(S.maxHp / 2);
  hurtFlash();
  snd("boom");
  toast("<b>Spare Heart</b><br><small>Your heart stops. Hesi's keeps going. You get back up.</small>", 3);
  CYA.refl = 1.2;
  return true;
}
// the picture: stillness washes the world green-grey, ink shimmers, heartsight shows pulses through walls, a surfacing echo doubles the world in amber
// stillness washes the world grey-blue
const STILLMAP = [0, 15, 7, 7, 6, 7, 6, 7, 15, 7, 7, 6, 5, 6, 7, 15],
  CLOAKMAP = [0, 15, 8, 8, 13, 7, 7, 7, 8, 9, 10, 11, 13, 13, 14, 15],
  SURFMAP = [0, 1, 2, 3, 4, 3, 4, 3, 1, 2, 3, 4, 4, 4, 3, 1],
  STILLX = remapX(STILLMAP),
  CLOAKX = remapX(CLOAKMAP),
  SURFX = remapX(SURFMAP);
function cyPost() {
  if (MODE !== "walk" || DT > 0.3) return;
  if (CYA.focus > 0 || CYA.refl > 0) {
    const k = Math.min(1, (CYA.focus || CYA.refl) * 3);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x,
          ed = Math.max(Math.abs(x - W / 2) / (W / 2), Math.abs(y - H / 2) / (H / 2));
        if (ed > 0.55 || ((x + y) & 1) === 0) FB[i] = STILLX[FB[i]];
        if (ed > 0.85 && k > 0.5) FB[i] = DKX[2][FB[i]];
      }
  }
  if (CYA.cloak > 0) {
    for (let y = 0; y < H; y += 2)
      for (let x = (y >> 1) & 1; x < W; x += 2) {
        const i = y * W + x;
        FB[i] = CLOAKX[FB[i]];
      }
  }
  if (CYA.surf > 0) {
    const o = 3 + ((Math.sin(TIME * 3) * 3) | 0);
    for (let y = 0; y < H; y++)
      for (let x = W - 1; x >= o; x--) {
        const i = y * W + x;
        if ((x + y) & 1) FB[i] = SURFX[FB[i - o]];
      }
  }
  if (CYA.feed > 0 && ((TIME * 20) | 0) % 3 === 0) for (let i = 0; i < FB.length; i++) FB[i] = DKX[1][FB[i]];
  if (CYA.over > 0)
    for (let x = 0; x < W; x++) {
      FB[x] = FB[W + x] = FB[(H - 1) * W + x] = FB[(H - 2) * W + x] = ((TIME * 8) | 0) % 2 ? 2 : 3;
    }
  const hpBar = (sx, sy, hp) => {
    const n = Math.max(0, Math.ceil(hp / 20));
    for (let i = 0; i < 5; i++) {
      px(sx - 5 + i * 2, sy, i < n ? 2 : 15);
      px(sx - 4 + i * 2, sy, i < n ? 2 : 15);
    }
  };
  const pulse = (sx, sy, r, c, ph) => {
    const b = Math.max(0, Math.sin(TIME * 7 + ph));
    const rr = r * (1 + b * 0.6);
    for (let a = 0; a < 18; a++) {
      const t = (a / 18) * 6.283;
      px((sx + Math.cos(t) * rr) | 0, (sy + Math.sin(t) * rr) | 0, c);
    }
    px(sx, sy, c);
    if (b > 0.5) {
      px(sx + 1, sy, c);
      px(sx, sy + 1, c);
    }
  };
  if (CYA.scan > 0) {
    for (const e of ENEMIES) {
      if (e.dead) continue;
      const q = proj3(e.x, e.y, 0.62);
      if (!q || q[2] < 0.2 || q[2] > 30) continue;
      const s = Math.max(2, (4 / q[2]) | 0);
      pulse(q[0] | 0, q[1] | 0, s, 2, e.x);
      hpBar(q[0] | 0, (q[1] | 0) - s * 2 - 3, e.hp);
    }
    for (const n of NPCS) {
      const q = proj3(n.x, n.y, 0.62);
      if (!q || q[2] < 0.3 || q[2] > 22) continue;
      pulse(q[0] | 0, q[1] | 0, Math.max(1, (3 / q[2]) | 0), /Guard/.test(n.name) ? 10 : 5, n.x * 3);
    }
    for (const p of PROPS) {
      if (p.m !== "loot" || p.gone) continue;
      const q = proj3(p.x, p.y, 0.1);
      if (!q || q[2] < 0.3 || q[2] > 20) continue;
      px(q[0] | 0, q[1] | 0, 4);
      px((q[0] | 0) + 1, q[1] | 0, 4);
      px(q[0] | 0, (q[1] | 0) - 1, 4);
    }
  } else if (cyOn("tactic"))
    for (const e of ENEMIES) {
      if (e.dead || !HOSTILE || !e.rect) continue;
      const q = proj3(e.x, e.y, 0.95);
      if (!q || q[2] > 14) continue;
      hpBar(q[0] | 0, q[1] | 0, e.hp);
    }
  if (CYA.lock > 0) {
    const e = cyLockTarget();
    if (e) {
      const q = proj3(e.x, e.y, e.crouch ? 0.52 : 0.72);
      if (q && q[2] > 0.2) {
        const s = Math.max(3, (5 / q[2]) | 0),
          x = q[0] | 0,
          y = q[1] | 0;
        for (let i = -s; i <= s; i++) {
          px(x + i, y - s, 4);
          px(x + i, y + s, 4);
          px(x - s, y + i, 4);
          px(x + s, y + i, 4);
        }
        px(x, y, 4);
      }
    }
  }
  if (CYA.flash > 0) {
    const r = ((0.25 - CYA.flash) * W * 2) | 0;
    for (let a = 0; a < 120; a++) {
      const t = (a / 120) * 6.283;
      px(W / 2 + Math.cos(t) * r, H / 2 + Math.sin(t) * r * 0.6, 4);
    }
  }
}
// ===== the Scratched Door: Sable's hidden workshop on the Loading Bay deck =====
// Refitted modules are old Earth work cut from wrecks and spaced Kindled: cheap, haunted by their last owner, and they stutter.
// New-forged modules are made here from scratch and imprinted from Sable's recordings: rare, dear, steady, and nobody recognises them.
const cyPrice = (id, tier = "old") => Math.round(CYW[id].cr * (tier === "new" ? 1.6 : 0.65) * (has("f1") ? 0.9 : 1));
const SLOTLINE = {
  brain: "The brain. A knot of someone else's habits, wired into yours. Choose carefully: they don't leave quietly.",
  eyes: "Eyes. Old lenses are the easiest thing to find in a wreck. Good ones are not.",
  arms: "Arms. Hands remember work better than heads do.",
  legs: "Legs. Springs, dampers, pistons. You'll walk like the last owner for a week.",
  spine: "The spine. Wires laid along your own. They twitch before you think.",
  skin: "Skin. Plates, scales, veils. Under it, never on it, so nobody sees.",
  heart: "Heart and lungs. Pumps and filters. The chest stays open a while for these.",
};
function clinicTalk(n) {
  const first = !S.f.sable;
  S.f.sable = 1;
  const cap = cyCap(),
    capCost = 150 + (cap - 8) * 75;
  say(
    n,
    first
      ? "Shut the door. ...All the way. You found the scratched door, so you know what this is, or you want to. Sable. Wright. There are a handful of us left on the whole fleet, people who still read the old Earth manuals instead of burning them. Mostly I refit old modules: cut out of wrecks in the Breakers, or out of the Kindled the Guard spaces. Once in a long while I forge a new one and grow it a fresh quick. If the Council knew, they'd space us both."
      : pick([
          "Were you followed? ...Good. Sit.",
          "Mind the bench. That's four thousand years old and it still works.",
          "What are you carrying now? Let me listen to it.",
          "Lock it behind you.",
        ]),
    [
      { t: "See what I can fit", act: () => clinicSlots(n) },
      ...(Object.keys(S.cy || {}).length
        ? [
            {
              t: "Whose memories am I carrying?",
              act: () =>
                say(
                  n,
                  Object.values(S.cy)
                    .map(
                      id =>
                        CYW[id].n +
                        " (" +
                        (cyTier(id) === "new" ? "new-forged" : "refitted") +
                        "): " +
                        donor(id) +
                        ". " +
                        RANKN[kinRank(id)] +
                        ".",
                    )
                    .join(" ") +
                    " The refitted ones belonged to someone. The Guard spaced most of them. The new ones hold my recordings, copied from the old archives. " +
                    ((S.mur || 0) > 60 ? "Your murmur is high. Rest them, or the old owners will rise." : "They're quiet. Good."),
                  [{ t: "Something else", act: () => clinicTalk(n) }, bye()],
                ),
            },
            { t: "Take a module out", act: () => clinicPull(n) },
          ]
        : []),
      ...(cap < 16
        ? [
            {
              t: "Calm my blood: carry " + (cap + 2) + " (" + capCost + " cr)",
              act: () => {
                if (S.cr < capCost)
                  return say(n, "That's " + capCost + ". The parts for it come out of the dark one at a time.", [bye()]);
                S.cr -= capCost;
                S.cyCap = cap + 2;
                S.clock += 30;
                snd("blip");
                hurtFlash();
                say(
                  n,
                  "Drink this, all of it. Your blood attacks any quick that isn't yours; this teaches it to look away. You can carry " +
                    (cap + 2) +
                    " now. If your nose bleeds, that's normal.",
                  [{ t: "Something else", act: () => clinicTalk(n) }, bye()],
                );
              },
            },
          ]
        : []),
      {
        t: "Use the sparring floor",
        act: () => {
          close();
          simMenu();
        },
      },
      {
        t: "What happened to the Earth?",
        act: () =>
          say(
            n,
            "Depends who you ask. The Council says the machines ate it: thinking machines, machines in the body, the Kindling. So the founders swore the Oath and we live on the bare minimum, and call it holy. The old manuals say other things. That Earth cooked itself long before. That the people who had the answers kept them. That the same families who wrote the Oath came out of it very comfortable. I read manuals. I don't read sermons.",
            [{ t: "Something else", act: () => clinicTalk(n) }, bye()],
          ),
      },
      {
        t: "How do modules work?",
        act: () =>
          say(
            n,
            "Seven places: brain, eyes, arms, legs, spine, skin, heart. One module each. Your body only takes so much machine: you carry " +
              cyLoad() +
              " of " +
              cap +
              ". Every module is metal outside and alive inside: a quick, a thumb of living nerve grown from somebody's own cells. Metal can't talk to your nerves; the quick can. And nerve remembers, so the quick carries its owner: a sharpshooter's quick aims for you, a riveter's quick hits for you. Your blood fights other people's quick, which is why you can only carry so much. A refitted one is cheap, but it carries its last owner, it can stutter, and someone who knew them may know them in you. A new-forged one is dear, steady and quiet. The quick lives on current. The active ones burn charge, and charge does not come back by itself; let it run dry too long and the quick starts to starve and forget you. Lay your hand on a machine, a generator, a console, a vending box, and let them drink (F, or LT and the right stick). The lights stutter. Never where people can see, and never let them see a module wake: they talk, the whispers grow, and then the purge squads come. During the Burn there is more current in the walls: the modules are stronger and hungrier. Use them and they learn you: stranger, guest, kin, bonded. Push them too hard and the old owners surface. Bring me dead modules from the Breakers and I'll knock a hundred off a refit.",
            [{ t: "Something else", act: () => clinicTalk(n) }, bye()],
          ),
      },
      bye(),
    ],
  );
}
function clinicSlots(n) {
  say(
    n,
    "Which part of you?",
    CYSLOTS.map(([s, sn]) => ({
      t: sn + " · " + ((S.cy || {})[s] ? CYW[S.cy[s]].n : "empty"),
      act: () => clinicShop(n, s),
    })).concat([{ t: "Back", act: () => clinicTalk(n) }]),
  );
}
function clinicShop(n, s) {
  const L = Object.keys(CYW).filter(id => CYW[id].s === s);
  say(
    n,
    SLOTLINE[s],
    L.map(id => {
      const w = CYW[id],
        own = (S.cy || {})[s] === id;
      return {
        t: own
          ? w.n + " · yours (" + (cyTier(id) === "new" ? "new-forged" : "refitted") + ")"
          : w.n + " · from " + cyPrice(id) + " cr · weight " + w.load + (w.act ? " · active" : ""),
        act: () =>
          own
            ? say(n, w.d + " Memories of " + donor(id) + ".", [{ t: "Back", act: () => clinicShop(n, s) }])
            : clinicOffer(n, id),
      };
    }).concat([{ t: "Back", act: () => clinicSlots(n) }]),
  );
}
function clinicOffer(n, id) {
  const w = CYW[id],
    old = (S.cy || {})[w.s],
    wreck = (S.items || {}).implwreck > 0,
    refit = Math.max(40, cyPrice(id) - (wreck ? 100 : 0)),
    forge = cyPrice(id, "new"),
    back = old ? Math.round(cyPrice(old, cyTier(old)) * 0.4) : 0,
    room = cyCap() - cyLoad() + (old ? CYW[old].load : 0);
  const fit = (tier, cost) => {
    if (w.load > room)
      return say(
        n,
        "Your body won't carry it: it weighs " +
          w.load +
          " and you have " +
          room +
          " to spare. Take one out, or let me strengthen your nerves.",
        [{ t: "Back", act: () => clinicTalk(n) }],
      );
    if (S.cr < cost) return say(n, "That's " + cost + " credits. Parts don't fall out of the dark for free.", [bye()]);
    S.cr -= cost;
    if (tier === "old" && wreck) takeItem("implwreck");
    if (old) S.cr += back;
    cyFit(id, tier);
    S.clock += tier === "new" ? 90 : 40;
    snd("boom");
    hurtFlash();
    rumble(300, 0.6, 0.6);
    say(
      n,
      (tier === "new"
        ? pick([
            "New work. I grew this quick for six weeks and played my recording into it every night. Don't waste it.",
            "Ninety minutes on the bench. You talked in your sleep, in my recording's voice.",
          ])
        : pick([
            "Breathe. ... There. It'll ache while your blood decides whether to accept the quick. Wear long sleeves.",
            "Lie still. ... Done. It's old, so it may stutter.",
            "There. Say hello. Not out loud.",
            "Forty minutes under. You talked in your sleep, in a voice I didn't know.",
          ])) +
        " " +
        (w.act
          ? "It wakes when you call it: key " + (cyActs().indexOf(id) + 1) + ". Try it on the sparring floor."
          : "It works on its own. You won't notice it, until you do."),
      [{ t: "Something else", act: () => clinicTalk(n) }, bye("Thanks, Sable.")],
    );
    setTimeout(() => echo(id, 0), 2500);
  };
  say(
    n,
    w.n.toUpperCase() +
      " · weight " +
      w.load +
      ". " +
      w.d +
      " Its memories are " +
      (w.dn ? w.dn + "'s, " + w.dj : "nobody's: " + w.dj) +
      "." +
      (old ? " It replaces your " + CYW[old].n + ": I'll give you " + back + " cr for that one." : "") +
      " I can refit an old one, its quick still full of whoever carried it, or forge you a new one, with a fresh quick taught from my recording." +
      (wreck ? " Your dead module covers a hundred of a refit." : ""),
    [
      { t: "Refit an old one (" + refit + " cr) · cheap, may stutter, carries its owner", act: () => fit("old", refit) },
      { t: "Forge a new one (" + forge + " cr) · steady, quiet, nobody will know it", act: () => fit("new", forge) },
      { t: "Back", act: () => clinicShop(n, w.s) },
    ],
  );
}
function clinicPull(n) {
  say(
    n,
    "Taking one out? I pay 40% of what it's worth. Someone else will need it.",
    Object.entries(S.cy)
      .map(([s, id]) => {
        const v = Math.round(cyPrice(id, cyTier(id)) * 0.4);
        return {
          t: CYW[id].n + " (+" + v + " cr)",
          act: () => {
            cyPull(s);
            S.cr += v;
            S.clock += 20;
            snd("blip");
            if (S.kin) delete S.kin[id];
            say(n, "Out it comes, onto the bench. It will forget you. That's kinder.", [
              { t: "Something else", act: () => clinicTalk(n) },
              bye(),
            ]);
          },
        };
      })
      .concat([{ t: "Back", act: () => clinicTalk(n) }]),
  );
}
// the sparring floor: holo-partners in the back room. Their stingers hurt for real, but going down only ends the drill. Modules learn you twice as fast here.
let SIM = null;
function simMenu() {
  const v = { name: "Sparring floor", spr: portraitTram };
  say(
    v,
    "SPARRING FLOOR. HOLO-PARTNERS WITH LIVE STINGERS. MODULES LEARN YOU TWICE AS FAST HERE. A WIN PAYS.",
    [1, 2, 3, 4]
      .map(k => ({
        t: k + " partner" + (k > 1 ? "s" : "") + " (pays " + k * 15 + " cr)",
        act: () => {
          close();
          simStart(k);
        },
      }))
      .concat([bye("Not now.")]),
  );
}
function simStart(k) {
  const R = CUR.range;
  if (!R) return;
  SIM = { k, lvl: CUR.id };
  if (!S.armed) toggleGun();
  P.x = R.px;
  P.y = R.py;
  P.a = P.ta = -PI / 2;
  ENEMIES = [];
  for (let i = 0; i < k; i++) {
    const x = R.x0 + 2 + (R.x1 - R.x0 - 4) * (k > 1 ? i / (k - 1) : 0.5),
      e = mkFoe(x, R.y0 + 1.5 + (i % 2));
    e.holo = 1;
    e.hp = 80;
    ENEMIES.push(e);
  }
  BOLTS = [];
  HOSTILE = true;
  qNote("SPARRING · " + k + " PARTNER" + (k > 1 ? "S" : "") + "<br><small>Wake your modules: the number keys.</small>");
  snd("boom");
}
function simTick() {
  if (!SIM) return;
  if (CUR.id !== SIM.lvl || MODE !== "walk") {
    const L = LEVELS[SIM.lvl];
    if (L) L.enemies = [];
    if (CUR.id !== SIM.lvl) HOSTILE = false;
    SIM = null;
    return;
  }
  if (ENEMIES.length && ENEMIES.every(e => e.dead)) {
    S.cr += SIM.k * 15;
    qNote("DRILL COMPLETE · +" + SIM.k * 15 + " CR<br><small>Sable nods from the bench.</small>");
    snd("blip");
    SIM = null;
    HOSTILE = false;
    BOLTS = [];
    setTimeout(() => {
      if (!SIM && CUR.range) ENEMIES = [];
    }, 2500);
  }
}
function simDown() {
  if (!SIM || CUR.id !== SIM.lvl) return false;
  const R = CUR.range;
  SIM = null;
  HOSTILE = false;
  ENEMIES = [];
  BOLTS = [];
  S.hp = S.maxHp;
  goWalk(R.px, R.py + 3.2, PI / 2);
  hurtFlash();
  toast("The holo-partners flicker out. Drill failed: you'd be dead. Sable patches you up for free, laughing.", 3.5);
  return true;
}
// the HUD: charge, murmur and the actives on keys 1-7 (D-pad left / right / down, right stick click; LT plus the D-pad for 5-7)
const CYKEYS = ["1", "2", "3", "4", "5", "6", "7"],
  CYPAD = ["◀", "▶", "▼", "RS", "LT◀", "LT▶", "LT▼"];
function cyHud() {
  const el = $("cyber");
  if (!S || !S.cy || MODE !== "walk" || !Object.keys(S.cy).length) {
    el.style.display = "none";
    return;
  }
  el.style.display = "block";
  const mx = cyMax(),
    m = Math.min(100, S.mur || 0);
  let h = `<div class="cbar"><i style="width:${((S.chg || 0) / mx) * 100}%"></i></div><div class="mbar${m > 70 ? " hi" : ""}"><i style="width:${m}%"></i></div><small>CHARGE ${Math.floor(S.chg || 0)} / ${mx} · MURMUR ${Math.floor(m)}%</small>${(S.sus || 0) >= 1 ? `<small style="color:${S.sus > 70 ? "#b13e53" : "#ffcd75"}">WHISPERS ${Math.floor(S.sus)}%</small>` : ""}${cyFeedSpot() && S.chg < mx ? `<small style="color:#ffcd75">${padOn() ? "LT+RS" : "F"} · DRINK FROM THE ${cyFeedSpot().m.toUpperCase()}</small>` : ""}`;
  cyActs().forEach((id, i) => {
    const a = CYW[id].act,
      cd = CYCD[id] || 0,
      on =
        (id === "lattice" && CYA.focus) ||
        (id === "scanner" && CYA.scan) ||
        (id === "overclock" && CYA.over) ||
        (id === "chameleon" && CYA.cloak) ||
        (id === "marksman" && CYA.lock);
    h += `<div class="cslot ${on ? "on" : cd > 0 || CYA.surf > 0 ? "cd" : (S.chg || 0) < actCost(id) ? "lo" : ""}"><b>${padOn() ? CYPAD[i] : CYKEYS[i]}</b><small>${on ? "AWAKE" : cd > 0 ? cd.toFixed(1) + "S" : actCost(id)}</small>${a.k}</div>`;
  });
  if (CYA.msgT > 0) h += `<div class="cmsg">${CYA.msg}</div>`;
  put("cyber", h, 1);
}
// the journal page
function cyItems() {
  const L = [
    {
      n: "Tolerance",
      q: cyLoad() + " / " + cyCap(),
      d:
        "How much foreign quick (the living core of each module) your blood will accept. Sable, behind the Scratched Door in the Loading Bay, can calm your blood. Charge: " +
        Math.floor(S.chg || 0) +
        " / " +
        cyMax() +
        " (drink from machines: F). Murmur: " +
        Math.floor(S.mur || 0) +
        "% (at 100% an echo surfaces). Whispers: " +
        Math.floor(S.sus || 0) +
        "% (at 100% the Guard sends a purge squad)." +
        (burnOn() ? " THE BURN is on: modules are stronger, hungrier and louder." : ""),
    },
  ];
  for (const [s, sn] of CYSLOTS) {
    const id = (S.cy || {})[s],
      w = id && CYW[id];
    const ai = w && w.act ? cyActs().indexOf(id) : -1;
    L.push(
      w
        ? {
            n: sn + " · " + w.n,
            q:
              (cyTier(id) === "new" ? "new-forged" : "refitted") +
              " · " +
              (w.act ? "active · key " + (ai + 1) : "passive") +
              " · " +
              RANKN[kinRank(id)],
            d:
              w.d +
              " Memories of " +
              donor(id) +
              "." +
              (cyTier(id) === "old" ? " Old work: its quick is scarred, and it can stutter." : "") +
              (w.act && kinRank(id) ? " Kinship: costs " + actCost(id) + " charge." : ""),
          }
        : { n: sn + " · empty", q: "", d: "Nothing fitted. You are Plain here." },
    );
  }
  return L;
}

function openCreator() {
  $("title").style.display = "none";
  useLevel(LEVELS.spire);
  S = newState();
  S.origin = "concord";
  S.sk = {};
  ENEMIES = [];
  CAM = { p: [0, 0, 0], ...basis([0, 0, 1]) };
  S.f.shipDocked = 1;
  goWalk(SEAT.x - 0.8, SEAT.y, Math.PI);
  MODE = "create";
  document.body.classList.add("creating");
  $("create").style.display = "block";
  freeMouse();
  CTAB = 0;
  CSEL = -1;
  CFOC = null;
  if (!$("cName").value) $("cName").value = "Ren Vasquez";
  renderCreatorUI();
  buildPlayer();
}
// the creator's rows, on four tabs: chips (named options), swatches (colours), sliders, and skill trees
const HAIRS = [
  ["short", "Short"],
  ["long", "Long"],
  ["bun", "Bun"],
  ["ponytail", "Ponytail"],
  ["fringe", "Fringe"],
  ["afro", "Afro"],
  ["buzz", "Buzz"],
  ["crest", "Crest"],
  ["mohawk", "Mohawk"],
  ["bald", "Shaved"],
];
const CTABS = ["HOME SHIP", "FACE", "BODY", "SKILLS", "MODULES"];
const CROWS = [
  {
    t: 0,
    l: "Home ship",
    opts: () => Object.entries(HOMES).map(([k, v]) => [k, v.n]),
    get: () => S.origin,
    set: v => {
      S.origin = v;
      while (spFree() < 0) dropLast();
    },
  },
  { t: 1, l: "Skin", sw: [4, 3, 2, 1, 12, 13], k: "skin" },
  { t: 1, l: "Head size", sl: [0, 2], k: "hs", lab: ["Small", "Medium", "Large"] },
  { t: 1, l: "Head height", sl: [-1, 1], k: "hh", lab: ["Short", "Average", "Tall"] },
  { t: 1, l: "Face width", sl: [-1, 1], k: "fw", lab: ["Narrow", "Average", "Wide"] },
  {
    t: 1,
    l: "Jaw",
    opts: () => [
      ["pointed", "Pointed"],
      ["round", "Round"],
      ["square", "Square"],
      ["strong", "Strong"],
    ],
    k: "chin",
  },
  { t: 1, l: "Eye height", sl: [-1, 1], k: "eh", lab: ["Low", "Middle", "High"] },
  { t: 1, l: "Eye spacing", sl: [0, 1], k: "ew", lab: ["Close", "Wide"] },
  { t: 1, l: "Eye colour", sw: [0, 8, 7, 6, 3, 2, 13], k: "eye" },
  {
    t: 1,
    l: "Eye glow",
    opts: () => [
      ["none", "None"],
      ["cyan", "Cyan eye"],
      ["red", "Red eye"],
      ["both", "Both eyes"],
    ],
    k: "imp",
  },
  { t: 1, l: "Nose", sl: [0, 2], k: "nose", lab: ["Flat", "Average", "Long"] },
  { t: 1, l: "Mouth", sl: [0, 1], k: "mw", lab: ["Narrow", "Wide"] },
  { t: 1, l: "Ears", sl: [0, 2], k: "ears", lab: ["Small", "Average", "Big"] },
  {
    t: 1,
    l: "Brows",
    opts: () => [
      ["none", "None"],
      ["thin", "Thin"],
      ["thick", "Thick"],
    ],
    k: "brow",
  },
  {
    t: 1,
    l: "Face mark",
    opts: () => [
      ["none", "None"],
      ["scar", "Scar"],
      ["tattoo", "Tattoo"],
      ["plate", "Cyber plate"],
    ],
    k: "mark",
  },
  { t: 1, l: "Hair", opts: () => HAIRS, k: "style" },
  { t: 1, l: "Hair colour", sw: [0, 1, 2, 3, 4, 12, 13, 9, 5, 11], k: "hair" },
  {
    t: 1,
    l: "Beard",
    opts: () => [
      [null, "None"],
      ["stubble", "Stubble"],
      ["goatee", "Goatee"],
      ["full", "Full"],
    ],
    get: () => (LOOK.beard == null ? null : LOOK.bst),
    set: v => {
      LOOK.beard = v ? LOOK.hair : null;
      if (v) LOOK.bst = v;
    },
  },
  { t: 2, l: "Build", sl: [0, 2], k: "build", lab: ["Slim", "Average", "Broad"] },
  { t: 2, l: "Jacket", sw: [9, 8, 7, 6, 2, 1, 14, 15, 12, 3], k: "suit" },
  { t: 2, l: "Trim", sw: [4, 11, 5, 3, 12, 2, 10], k: "acc" },
  { t: 2, l: "Trousers", sw: [8, 15, 1, 0, 7, 14], k: "dark" },
  {
    t: 2,
    l: "Long coat",
    opts: () => [
      [false, "No"],
      [true, "Yes"],
    ],
    k: "coat",
  },
  {
    t: 2,
    l: "Backpack",
    opts: () => [
      [null, "None"],
      [15, "Black"],
      [14, "Grey"],
      [3, "Tan"],
      [6, "Green"],
    ],
    k: "pack",
  },
  ...SKTREES.map(T => ({ t: 3, l: T.n, tree: T })),
  {
    t: 4,
    l: "Starter module",
    opts: () => [[null, "None"], ...CYSTART.map(id => [id, CYW[id].n])],
    get: () => Object.values(S.cy || {})[0] || null,
    set: v => setStarter(v),
  },
];
const crGet = r => (r.get ? r.get() : LOOK[r.k]),
  crSet = (r, v) => {
    if (r.set) r.set(v);
    else LOOK[r.k] = v;
    if (LOOK.beard != null) LOOK.beard = LOOK.hair;
  };
const crList = r =>
  r.sw ? r.sw.map(c => [c]) : r.sl ? Array.from({ length: r.sl[1] - r.sl[0] + 1 }, (_, i) => [r.sl[0] + i]) : r.opts();
const dropLast = () => {
  const ks = Object.keys(S.sk || {}).filter(k => !SKN[k].next || !has(SKN[k].next));
  if (ks.length) skillTake(ks.sort((a, b) => SKN[b].c - SKN[a].c)[0], true);
};
let CSEL = -1,
  CTAB = 0,
  CFOC = null; // CSEL: the controller's row on this tab (-1 none, rows.length: the buttons); CFOC: the skill in focus
const tabRows = () => CROWS.filter(r => r.t === CTAB);
function skillInfo(id) {
  const k = SKN[id],
    st = has(id)
      ? "<i>TAKEN</i>"
      : k.prev && !has(k.prev)
        ? "needs " + SKN[k.prev].n
        : spFree() < k.c
          ? "not enough points"
          : "click to take";
  return `<b style="color:${k.t.c}">${k.t.n} · ${k.n.toUpperCase()}</b> · ${k.c} point${k.c > 1 ? "s" : ""} · ${st}<br>${k.d}`;
}
function renderCreatorUI() {
  const tb = $("cTabs");
  tb.innerHTML = "";
  CTABS.forEach((n, i) => {
    const b = document.createElement("button");
    b.textContent = i + 1 + " " + n;
    if (i === CTAB) b.className = "on";
    b.onclick = () => {
      CTAB = i;
      CSEL = -1;
      snd("blip");
      renderCreatorUI();
    };
    tb.appendChild(b);
  });
  $("cNameRow").style.display = CTAB === 0 ? "flex" : "none";
  const box = $("cRows");
  box.innerHTML = "";
  const rows = tabRows();
  if (CTAB === 3) {
    const p = document.createElement("div");
    p.className = "spts";
    p.textContent = "SKILL POINTS: " + spFree() + " OF " + spTotal() + " LEFT";
    box.appendChild(p);
  }
  rows.forEach((r, i) => {
    const row = document.createElement("div");
    row.className = "crow" + (i === CSEL ? " sel" : "");
    const lab = document.createElement("span");
    lab.textContent = r.l;
    if (r.tree) lab.style.color = r.tree.c;
    row.appendChild(lab);
    if (r.tree) {
      const w = document.createElement("div");
      w.className = "tree";
      r.tree.k.forEach((k, j) => {
        const b = document.createElement("button");
        b.className = (has(k.id) ? "own" : !k.prev || has(k.prev) ? "can" : "") + (CFOC === k.id ? " foc" : "");
        b.innerHTML = k.n + "<br><em>" + k.c + " pt</em>";
        b.onmouseenter = () => {
          CFOC = k.id;
          $("cInfo").innerHTML = skillInfo(k.id);
        };
        b.onclick = () => {
          CFOC = k.id;
          if (skillTake(k.id, true)) snd("blip");
          renderCreatorUI();
        };
        w.appendChild(b);
      });
      row.appendChild(w);
    } else if (r.sl) {
      const v = crGet(r),
        inp = document.createElement("input");
      inp.type = "range";
      inp.min = r.sl[0];
      inp.max = r.sl[1];
      inp.step = 1;
      inp.value = v;
      const sv = document.createElement("span");
      sv.className = "sv";
      sv.textContent = r.lab[v - r.sl[0]];
      inp.oninput = () => {
        crSet(r, +inp.value);
        sv.textContent = r.lab[+inp.value - r.sl[0]];
        buildPlayer();
      };
      row.appendChild(inp);
      row.appendChild(sv);
    } else {
      const el = document.createElement("div");
      el.className = r.sw ? "sw" : "chips";
      const cur = crGet(r);
      for (const [v, label] of crList(r)) {
        const b = document.createElement("button");
        if (r.sw) b.style.background = "#" + PAL[v];
        else b.textContent = label;
        if (v === cur) b.className = "on";
        b.onclick = () => {
          crSet(r, v);
          snd("blip");
          renderCreatorUI();
          buildPlayer();
        };
        el.appendChild(b);
      }
      row.appendChild(el);
    }
    box.appendChild(row);
  });
  $("cBtns").classList.toggle("sel", CSEL === rows.length);
  const H = HOMES[S.origin];
  $("cInfo").innerHTML =
    CTAB === 0
      ? `<b>${H.ship.toUpperCase()}</b><br>${H.d}<br><i>${H.bon}</i>`
      : CTAB === 3
        ? CFOC
          ? skillInfo(CFOC)
          : "Four specialist trees. Each skill needs the one before it. You get a new point every morning: spend it in your journal (J, SKILLS)."
        : CTAB === 4
          ? (() => {
              const id = Object.values(S.cy || {})[0];
              return id
                ? `<b>${CYW[id].n.toUpperCase()}</b> · ${CYSLOTS.find(c => c[0] === CYW[id].s)[1]} · weight ${CYW[id].load}${CYW[id].act ? " · active, key 1" : ""}<br>${CYW[id].d} Refitted, with the memories of ${donor(id)}. You start Kindled: keep it hidden.`
                : "Most drifters are Plain: nothing in the body, as the Oath says. Pick a module and you start Kindled: an old Earth machine refitted into you by a hidden wright before you left home, with a secret to keep. Modules are feared on every ship: if people see one wake, they talk, and the Guard spaces the Kindled.";
            })()
          : CTAB === 1
            ? "Sliders and options shape your face. The view moves in close while you work on it."
            : "Your build and what you wear. Drag on the right to turn around.";
  $("cHint").textContent = padOn()
    ? "LB/RB change tab · D-pad up/down picks a row, left/right changes it · A takes a skill · Y randomises · Menu begins"
    : "Tabs 1-5 or click · drag on the right to turn around · in game, V switches between first and third person";
}
// controller: tabs, rows, options; on the skills tab left/right moves along the tree and A takes the skill
function creatorPad(dy, dx, act) {
  const rows = tabRows();
  if (CSEL < 0) {
    CSEL = 0;
    dy = 0;
  }
  CSEL = clamp(CSEL + dy, 0, rows.length);
  const r = rows[CSEL];
  if (r && r.tree) {
    const ks = r.tree.k.map(k => k.id);
    let i = ks.indexOf(CFOC);
    if (i < 0 || dy)
      i = Math.max(
        0,
        ks.findIndex(id => !has(id)),
      );
    if (i < 0) i = 3;
    i = clamp(i + dx, 0, 3);
    CFOC = ks[i];
    if (act) skillTake(CFOC, true);
  } else if ((dx || act) && r) {
    const L = crList(r),
      i = L.findIndex(o => o[0] === crGet(r));
    crSet(r, L[(i + (dx || 1) + L.length) % L.length][0]);
    buildPlayer();
  }
  snd("blip");
  renderCreatorUI();
  const el = CSEL < rows.length ? $("cRows").children[CSEL + (CTAB === 3 ? 1 : 0)] : $("cGo");
  if (el) el.scrollIntoView({ block: "nearest" });
}
function creatorTab(d) {
  CTAB = (CTAB + d + CTABS.length) % CTABS.length;
  CSEL = -1;
  snd("blip");
  renderCreatorUI();
}
function randomLook() {
  const pk = a => a[(Math.random() * a.length) | 0],
    sl = (a, b) => a + ((Math.random() * (b - a + 1)) | 0);
  LOOK = {
    skin: pk([4, 3, 2, 1, 4, 3]),
    hs: pk([0, 1, 1, 2]),
    hh: sl(-1, 1),
    fw: sl(-1, 1),
    chin: pk(["pointed", "round", "round", "square", "strong"]),
    eh: pk([-1, 0, 0, 1]),
    ew: sl(0, 1),
    eye: pk([0, 0, 8, 7, 6, 3]),
    imp: pk(["none", "none", "none", "cyan", "red", "both"]),
    nose: sl(0, 2),
    mw: sl(0, 1),
    ears: sl(0, 2),
    brow: pk(["thin", "thin", "thick", "none"]),
    mark: pk(["none", "none", "scar", "tattoo", "plate"]),
    style: pk(HAIRS)[0],
    hair: pk([0, 1, 2, 3, 4, 12, 13, 9]),
    beard: null,
    bst: pk(["stubble", "goatee", "full"]),
    build: sl(0, 2),
    suit: pk([9, 8, 7, 6, 2, 1, 14, 15, 12, 3]),
    acc: pk([4, 11, 5, 3, 12, 2, 10]),
    dark: pk([8, 15, 1, 0, 7, 14]),
    coat: Math.random() < 0.35,
    pack: pk([null, null, 15, 14, 3, 6]),
  };
  if (Math.random() < 0.35) LOOK.beard = LOOK.hair;
  for (const k of Object.keys(S.sk || {})) skillFx(k, false);
  S.sk = {};
  S.origin = pk(Object.keys(HOMES));
  for (let n = 0; n < 20 && spFree() > 0; n++) {
    const T = pk(SKTREES),
      nx = T.k.find(k => !has(k.id));
    if (nx) skillTake(nx.id, true);
  }
  setStarter(Math.random() < 0.1 ? pk(CYSTART) : null);
  $("cName").value =
    pk(["Ren", "Ilse", "Tavi", "Mara", "Okon", "Sefa", "Juno", "Kade", "Nadia", "Bram", "Yusra", "Teo", "Liang", "Odile"]) +
    " " +
    pk([
      "Vasquez",
      "Oduya",
      "Lindqvist",
      "Achterberg",
      "Moreau",
      "Tanaka",
      "Petrov",
      "Halloran",
      "Abara",
      "Kestrel",
      "Imura",
      "Varga",
    ]);
  renderCreatorUI();
  buildPlayer();
}
function finishCreator(quick) {
  S.name = ($("cName").value || "Drifter").trim().slice(0, 22) || "Drifter";
  HOMES[S.origin].go();
  if (has("g3")) S.mag = 16;
  buildPlayer();
  $("create").style.display = "none";
  document.body.classList.remove("creating");
  VIEWO = null;
  if (!quick) {
    startPrologue();
    return;
  }
  goShip(true, 9.6, 20.9, 0);
  toast(
    S.name +
      " of " +
      HOMES[S.origin].ship +
      ". Your skiff, docked in the Loading Bay of the Concord.<br>The hatch is in the cabin's south wall. The city is waiting.<br>Look at anything aboard to see what it does.",
    5,
  );
  if (!TOUCH && cv.requestPointerLock) cv.requestPointerLock();
}
// the creator frames you in the hangar with the walking renderer
function creatorView() {
  if (!CRE.drag) CRE.rot += FDT * 0.35;
  CRE.k = (CRE.k || 0) + ((CTAB === 1 ? 1 : 0) - (CRE.k || 0)) * Math.min(1, FDT * 5);
  const k = CRE.k; // the face tab moves in close
  const cx = CRE.x - 2.05 + 0.85 * k,
    cy = CRE.y + 0.15 - 0.08 * k;
  VIEWO = { x: cx, y: cy, a: Math.atan2(CRE.y - cy, CRE.x - cx) - 0.26 + 0.1 * k, h: 0.5 + 0.2 * k, zm: 1.25 };
}

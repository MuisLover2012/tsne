// ===== gear: what you wear, piece by piece, and the space suit you seal yourself into =====
// Slots: outfit (your clothes), head, arms, legs and suit. Body armour stays its own system (14-armor). Each piece is
// data in GEAR: how it changes your look (keys of LOOK: suit, acc, dark colours, coat, collar, helmet, visor, glove,
// pack), what it changes in play (stat modifiers, 05b), and its price at Mother Quay's stall.
// A space suit goes on over everything and hides your outfit. It carries its own armour, its integrity, that takes a
// share of every hit after your body armour. Integrity never charges back: only suit sealant mends it, and sealant is
// scarce (you start with one, the stall holds a couple, a dropped guard carries one now and then). Integrity and sealant
// survive a reset of the deck, so a torn suit stays torn. A suit at zero is breached: "suitbreach" is emitted (17-eva
// can make air leak). Gear is bought in the Equipment screen while you stand at the stall.
const GEAR = {
  deckhand: {
    slot: "outfit",
    n: "Deckhand coveralls",
    d: "Plain work clothes of the lower decks. Nobody looks twice.",
    cr: 0,
    look: { suit: 9, acc: 4, dark: 8, coat: false, collar: "high" },
  },
  courier: {
    slot: "outfit",
    n: "Courier's long coat",
    d: "A long coat with a stiff collar, cut to hide what you carry.",
    cr: 35,
    look: { suit: 15, acc: 3, dark: 0, coat: true, collar: "high" },
    mods: { stealth: { add: 0.5 } },
  },
  tithe: {
    slot: "outfit",
    n: "Tithe-collector greys",
    d: "Grey and bone white, the colours people step aside for.",
    cr: 40,
    look: { suit: 13, acc: 12, dark: 14, coat: false, collar: "high" },
  },
  scav: {
    slot: "outfit",
    n: "Scavenger layers",
    d: "Patched and patched again, and full of pockets you can reach without looking.",
    cr: 25,
    look: { suit: 7, acc: 3, dark: 15, coat: false, collar: "low" },
    mods: { reload: { mul: 0.95 } },
  },
  optic: {
    slot: "head",
    n: "Optic visor",
    d: "A light shell with an aiming overlay on the glass.",
    cr: 30,
    look: { helmet: 15, visor: 16 + 11 },
    mods: { spread: { mul: 0.92 } },
  },
  shell: {
    slot: "head",
    n: "Shell helm",
    d: "A guard's heavy helm. It steadies your aim and dulls your ears to nothing.",
    cr: 45,
    look: { helmet: 13, visor: 18 },
    mods: { recoil: { mul: 0.9 }, stealth: { add: -0.5 } },
  },
  grips: {
    slot: "arms",
    n: "Grip gloves",
    d: "Thin gloves with a tacky palm. Magazines go in faster.",
    cr: 20,
    look: { glove: 15 },
    mods: { reload: { mul: 0.93 } },
  },
  gauntlets: {
    slot: "arms",
    n: "Plated gauntlets",
    d: "Fists with weight behind them, and slower hands for it.",
    cr: 40,
    look: { glove: 13 },
    mods: { melee: { mul: 1.25 }, reload: { mul: 1.05 } },
  },
  runners: {
    slot: "legs",
    n: "Runner's leggings",
    d: "Light, close-fitting, made for long sprints down long corridors.",
    cr: 25,
    look: { dark: 0 },
    mods: { run: { mul: 1.05 } },
  },
  greaves: {
    slot: "legs",
    n: "Plated greaves",
    d: "Heavy shin plates. Your armour settles and charges sooner behind them.",
    cr: 40,
    look: { dark: 14 },
    mods: { walk: { mul: 0.95 }, armorWait: { mul: 0.85 } },
  },
  hullrunner: {
    slot: "suit",
    n: "Hullrunner suit",
    d: "A patched work suit for jobs outside the hull. It has held air for three owners before you.",
    cr: 0,
    ap: 50,
    look: { suit: 14, acc: 3, dark: 15, coat: false, collar: "high", helmet: 14, visor: 16 + 4, glove: 15, pack: 15 },
    mods: { walk: { mul: 0.95 } },
  },
  vanguard: {
    slot: "suit",
    n: "Vanguard hardsuit",
    d: "Fleet plate sealed for vacuum. Hard to tear and hard to move in.",
    cr: 240,
    ap: 110,
    look: { suit: 12, acc: 2, dark: 13, coat: false, collar: "high", helmet: 12, visor: 16 + 11, glove: 13, pack: 13 },
    mods: { walk: { mul: 0.88 }, run: { mul: 0.9 }, stealth: { add: -1 } },
  },
};
const GEAR_SLOTS = ["outfit", "head", "arms", "legs", "suit"];
const SUIT = { share: 0.6, seal: 35, sealCr: 60, drop: 0.06 }; // share of each hit it takes; integrity a sealant mends
const GEAR_ST = {
  own: ["deckhand", "hullrunner"],
  worn: { outfit: "deckhand", head: null, arms: null, legs: null, suit: null },
  ap: {}, // integrity of each suit you own
  seal: 1, // suit sealant you carry
  stock: 2, // sealant left at the stall
};
const gearOwned = id => GEAR_ST.own.includes(id);
const suitWorn = () => GEAR[GEAR_ST.worn.suit] || null;
// a suit's integrity now (a new one comes whole)
const suitAp = id => GEAR_ST.ap[id] ?? GEAR[id].ap;
// your look from what you wear: the outfit, then the pieces, then the suit over everything
function gearLook(worn = GEAR_ST.worn) {
  const o = {};
  for (const s of GEAR_SLOTS) if (worn[s]) Object.assign(o, GEAR[worn[s]].look);
  return o;
}
// put every worn piece's modifiers in place and rebuild your body to show it
function applyGear() {
  for (const s of GEAR_SLOTS) dropMods("gear:" + s);
  for (const s of GEAR_SLOTS) {
    const g = GEAR[GEAR_ST.worn[s]];
    if (g) for (const [k, m] of Object.entries(g.mods || {})) addMod("gear:" + s, k, m);
  }
  if (P) buildPlayer();
}
// put a piece on, or take it off if it's on (the outfit always stays: there's always something on)
function wearGear(id) {
  const g = GEAR[id];
  if (!g || !gearOwned(id)) return;
  GEAR_ST.worn[g.slot] = GEAR_ST.worn[g.slot] === id && g.slot !== "outfit" ? null : id;
  applyGear();
  snd("draw");
}
// standing at Mother Quay's stall
const atStall = () => P && PEOPLE.some(p => p.role === "vendor" && !p.dead && Math.hypot(p.x - P.x, p.y - P.y) < 3);
// buy a piece at the stall
function buyGear(id) {
  const g = GEAR[id];
  if (!atStall()) return toast("Buy it at Mother Quay's stall", 1.5);
  if (S.cr < g.cr) return toast("Not enough credits", 1.4);
  S.cr -= g.cr;
  GEAR_ST.own.push(id);
  emit("buy", { item: g.n, cr: g.cr });
  sfx("tink");
  toast(g.n + "<br><small>Yours. Equip it here.</small>", 2);
}
// mend the suit you wear with one sealant
function sealSuit() {
  const id = GEAR_ST.worn.suit;
  if (!id || GEAR_ST.seal <= 0 || suitAp(id) >= GEAR[id].ap) return;
  GEAR_ST.seal--;
  GEAR_ST.ap[id] = Math.min(GEAR[id].ap, suitAp(id) + SUIT.seal);
  sfx("tink");
  toast("Suit sealed · " + Math.ceil(GEAR_ST.ap[id]) + " / " + GEAR[id].ap, 1.6);
}
// a hit: after the body armour, the suit takes its share while it holds; at zero it's breached
on("youhurt", h => {
  const id = GEAR_ST.worn.suit;
  if (!id || h.dmg <= 0 || suitAp(id) <= 0) return;
  const take = Math.min(suitAp(id), h.dmg * SUIT.share);
  GEAR_ST.ap[id] = suitAp(id) - take;
  h.dmg -= take;
  if (GEAR_ST.ap[id] <= 0) {
    toast(GEAR[id].n + " is breached<br><small>Only suit sealant mends it</small>", 2);
    emit("suitbreach", { id });
  }
});
// a dropped guard sometimes carries a sealant
on("kill", d => {
  if (d.who && ENEMIES.includes(d.who) && Math.random() < SUIT.drop) {
    GEAR_ST.seal++;
    toast("Found suit sealant", 1.4);
  }
});
on("load", applyGear);
SHOP.push({
  n: "Suit sealant (scarce)",
  cr: SUIT.sealCr,
  buy: () => {
    GEAR_ST.seal++;
    GEAR_ST.stock--;
  },
  ok: () => GEAR_ST.stock > 0,
});
saveable(
  "gear",
  () => JSON.parse(JSON.stringify(GEAR_ST)),
  d => {
    Object.assign(GEAR_ST, d);
    GEAR_ST.own = GEAR_ST.own.filter(id => GEAR[id]);
  },
);
applyGear();

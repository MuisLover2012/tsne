// ===== gear: what you wear, piece by piece, and the space suit you seal yourself into =====
// Slots: outfit (your clothes), head, arms, legs and suit. Chest armour is in 14-armor. Each piece is
// data in GEAR: how it changes your look (keys of LOOK: suit, acc, dark colours, coat, collar, helmet, visor, glove,
// pack), what it changes in play (stat modifiers, 05b), and its value.
// Clothes are for looks (and a little feel); they don't protect. Armour sits on top of them: a helmet, arm plates and
// leg plates here, chest armour in 14-armor; each has an armour rating (it cuts hits where it sits) and durability, and is drawn as plates over the
// outfit. A space suit goes on over everything and hides it. It is the outer layer: it takes a share of every hit
// first, before the armour under it, out of its integrity. Wearing it into a fight is a risk. Integrity never charges back: only suit sealant mends it, and sealant is
// scarce (you start with one, the stall holds a couple, a dropped guard carries one now and then). Integrity and sealant
// survive a reset of the deck, so a torn suit stays torn. A suit at zero is breached: "suitbreach" is emitted (17-eva
// can make air leak). Every piece is in your locker from the start: what is scarce is mending it.
// outfits from short rows: id: [name, group, price, line, look, mods]
function outfits(rows) {
  const o = {};
  for (const [id, [n, g, cr, d, look, mods]] of Object.entries(rows))
    o[id] = { slot: "outfit", n, g, cr, d, look: { coat: false, collar: "low", ...look }, mods };
  return o;
}
const GEAR = {
  deckhand: {
    slot: "outfit",
    g: "Lower decks",
    n: "Deckhand coveralls",
    d: "Plain work clothes of the lower decks. Nobody looks twice.",
    cr: 0,
    look: { suit: 9, acc: 4, dark: 8, coat: false, collar: "high" },
  },
  undershirt: {
    slot: "outfit",
    g: "Lower decks",
    n: "Undershirt",
    d: "What you slept in. Grey, thin, and not for the corridor.",
    cr: 0,
    look: { suit: 13, acc: 12, dark: 14, coat: false, collar: "low" },
  },
  pyjamas: {
    slot: "outfit",
    g: "Lower decks",
    n: "Pyjamas",
    d: "Faded blue with pale stripes, a drawstring for a belt, thick socks. What you sleep in.",
    cr: 0,
    look: { suit: 9, acc: 13, dark: 9, stripe: 13, belt: 9, boot: 14, coat: false, collar: "low" },
  },
  courier: {
    slot: "outfit",
    g: "Market",
    n: "Courier's long coat",
    d: "A long coat with a stiff collar, cut to hide what you carry.",
    cr: 35,
    look: { suit: 15, acc: 3, dark: 0, coat: true, collar: "high" },
    mods: { stealth: { add: 0.5 } },
  },
  tithe: {
    slot: "outfit",
    g: "Upper decks",
    n: "Tithe-collector greys",
    d: "Grey and bone white, the colours people step aside for.",
    cr: 40,
    look: { suit: 13, acc: 12, dark: 14, coat: false, collar: "high" },
  },
  scav: {
    slot: "outfit",
    g: "Outer ships",
    n: "Scavenger layers",
    d: "Patched and patched again, and full of pockets you can reach without looking.",
    cr: 25,
    look: { suit: 7, acc: 3, dark: 15, coat: false, collar: "low" },
    mods: { reload: { mul: 0.95 } },
  },
  // more clothes, by who wears them on the station. g: the group shown under the name
  ...outfits({
    // the lower decks
    stoker: [
      "Stoker's apron",
      "Lower decks",
      20,
      "Heavy cloth scorched along the hem. It smells of the furnaces.",
      { suit: 15, acc: 3, dark: 0, strap: 3 },
    ],
    ductrat: [
      "Duct-crawler wraps",
      "Lower decks",
      18,
      "Tight wraps that never snag in the vents.",
      { suit: 14, acc: 13, dark: 15, mask: "wrap", maskc: 14 },
      { stealth: { add: 0.5 }, run: { mul: 0.97 } },
    ],
    rigger: [
      "Rigger's harness",
      "Lower decks",
      30,
      "Work clothes under a harness of clips and straps.",
      { suit: 7, acc: 4, dark: 15, strap: 4, pack: 15 },
    ],
    scrubber: [
      "Scrubber greens",
      "Lower decks",
      15,
      "The air plant's crew wear green so nobody mistakes them for anyone important.",
      { suit: 6, acc: 5, dark: 8, mask: "breather", maskc: 15 },
    ],
    // the market and the stalls
    hawker: [
      "Hawker's motley",
      "Market",
      22,
      "Bright on purpose: you can't sell what nobody sees.",
      { suit: 2, acc: 4, dark: 1, coat: true },
    ],
    fixer: [
      "Fixer's sharp coat",
      "Market",
      60,
      "Cut close, collar up, pockets on the inside.",
      { suit: 0, acc: 11, dark: 0, coat: true, collar: "high" },
      { stealth: { add: 0.5 } },
    ],
    pilgrim: [
      "Pilgrim's hood",
      "Market",
      28,
      "Travellers from the outer ships wear the hood until they reach the Concord.",
      { suit: 12, acc: 13, dark: 14, hood: 12, coat: true },
    ],
    medic: [
      "Clinic whites",
      "Market",
      40,
      "Bone white with a red band. Most people still let a medic pass.",
      { suit: 12, acc: 2, dark: 12, collar: "high" },
      { stimHeal: { mul: 1.15 } },
    ],
    // the guard and the fleet
    cadet: [
      "Cadet's drab",
      "Guard",
      35,
      "What the Guard gives you before it trusts you with anything.",
      { suit: 8, acc: 13, dark: 8, collar: "high", belt: 13 },
    ],
    warden: [
      "Warden's blacks",
      "Guard",
      70,
      "The deck wardens' uniform. Guards nod you through before they think.",
      { suit: 0, acc: 2, dark: 0, collar: "high", strap: 2 },
    ],
    signal: [
      "Signal-crew jacket",
      "Fleet",
      45,
      "Fleet comms crew, high collar, a blue light on the shoulder.",
      { suit: 9, acc: 16 + 11, dark: 8, collar: "high" },
    ],
    gunner: [
      "Gunner's padding",
      "Fleet",
      55,
      "Quilted against recoil and the cold of a gun deck.",
      { suit: 13, acc: 3, dark: 14, strap: 15, belt: 14 },
      { recoil: { mul: 0.94 } },
    ],
    // the upper decks
    tallyclerk: [
      "Tally-clerk's frock",
      "Upper decks",
      50,
      "A clerk of the votes: long, grey and buttoned to the jaw.",
      { suit: 14, acc: 12, dark: 14, coat: true, collar: "high" },
    ],
    concord: [
      "Concord silks",
      "Upper decks",
      90,
      "Deep red and gold. Worn by people who never walk anywhere.",
      { suit: 1, acc: 4, dark: 1, coat: true, collar: "high" },
      { stealth: { add: -0.5 } },
    ],
    envoy: [
      "Envoy's white",
      "Upper decks",
      80,
      "Spotless white with a cyan seam. Nobody shoots an envoy first.",
      { suit: 12, acc: 11, dark: 13, collar: "high" },
    ],
    // the outer ships and the Long Dark
    breaker: [
      "Breaker leathers",
      "Outer ships",
      45,
      "Scavenger crews from the Long Dark. Patched hide and goggles.",
      { suit: 3, acc: 15, dark: 15, goggles: 15, goggleGlow: 16 + 3 },
    ],
    unchained: [
      "Unchained rags",
      "Outer ships",
      30,
      "Raider colours: torn red, a wrapped face.",
      { suit: 2, acc: 0, dark: 15, mask: "wrap", maskc: 2 },
      { stealth: { add: 0.5 } },
    ],
    drifter: [
      "Drifter's duster",
      "Outer ships",
      40,
      "A long dust-coloured coat for a long way from anywhere.",
      { suit: 13, acc: 3, dark: 15, coat: true, hood: 13 },
    ],
    kindled: [
      "Kindled robes",
      "Outer ships",
      65,
      "The Kindled wear their wiring on the outside, glowing faintly.",
      { suit: 15, acc: 16 + 5, dark: 0, hood: 15, strap: 16 + 5 },
    ],
    nightshift: [
      "Night-shift blacks",
      "Anywhere",
      55,
      "Everything matte, nothing that catches a lamp.",
      { suit: 0, acc: 15, dark: 0, hood: 0, mask: "wrap", maskc: 0 },
      { stealth: { add: 1 }, walk: { mul: 0.98 } },
    ],
  }),
  // armour, worn over the outfit: helmets, arm plates and leg plates (chest armour is body armour, 14-armor)
  optic: {
    slot: "head",
    n: "Optic visor",
    d: "A light shell with an aiming overlay on the glass.",
    cr: 30,
    look: { helmet: 15, visor: 16 + 11 },
    mods: { spread: { mul: 0.92 } },
  },
  patrol: {
    slot: "head",
    n: "Patrol helm",
    d: "The deck patrols' helm: a fair shell and an amber visor that sees in the dark a little.",
    cr: 40,
    look: { helmet: 14, visor: 16 + 4 },
  },
  shell: {
    slot: "head",
    n: "Shell helm",
    d: "A guard's heavy helm. It steadies your aim and dulls your ears to nothing.",
    cr: 55,
    look: { helmet: 13, visor: 18 },
    mods: { recoil: { mul: 0.9 }, stealth: { add: -0.5 } },
  },
  armguards: {
    slot: "arms",
    n: "Arm guards",
    d: "Light plates strapped over the forearms and shoulders.",
    cr: 25,
    look: { plates: { arms: 14 } },
  },
  bracers: {
    slot: "arms",
    n: "Fleet bracers",
    d: "Fleet issue: navy plate with grip pads on the palms. Magazines go in faster.",
    cr: 40,
    look: { plates: { arms: 8 }, glove: 15 },
    mods: { reload: { mul: 0.93 } },
  },
  gauntlets: {
    slot: "arms",
    n: "Plated gauntlets",
    d: "Heavy plate to the fingertips. Fists with weight behind them, and slower hands for it.",
    cr: 50,
    look: { plates: { arms: 13 }, glove: 13 },
    mods: { melee: { mul: 1.25 }, reload: { mul: 1.05 } },
  },
  shins: {
    slot: "legs",
    n: "Knee and shin plates",
    d: "Light plates over the knees. Barely slow you.",
    cr: 25,
    look: { plates: { legs: 14 } },
    mods: { run: { mul: 1.02 } },
  },
  legplates: {
    slot: "legs",
    n: "Patrol leg plates",
    d: "Plate down both legs, the patrols' standard.",
    cr: 40,
    look: { plates: { legs: 15 } },
  },
  greaves: {
    slot: "legs",
    n: "Plated greaves",
    d: "Heavy plate from hip to boot. Braced legs: you sprint a little longer in them.",
    cr: 55,
    look: { plates: { legs: 13 } },
    mods: { walk: { mul: 0.95 }, stamina: { mul: 1.15 } },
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
  // not in any locker: you take it off a boarder's body (a guard's `suit`, 18e-loot)
  spacer: {
    slot: "suit",
    n: "Spacer's soft suit",
    d: "A boarder's vac suit: black, red marks on the chest, thin and quick to move in. It holds air. It was not cut for you.",
    cr: 0,
    ap: 60,
    look: { suit: 15, acc: 2, dark: 0, coat: false, collar: "high", helmet: 15, visor: 16 + 2, glove: 0, pack: 0 },
    mods: {},
  },
};
// each piece's armour rating (ar), durability when new (dur) and weight in kg (wt). Clothes don't protect (0, 0); a
// suit's durability is its integrity (ap above) and it protects by taking its share of each hit, not by rating. A
// piece's rating cuts the hits that land where it sits (14-armor: rating / (rating + 100)); each of those hits wears 1
// durability off it, and a worn piece protects less, down to nothing at zero; the stall mends them (suits need sealant)
const GEAR_STATS = {
  deckhand: [0, 0, 2],
  courier: [0, 0, 3],
  tithe: [0, 0, 2],
  scav: [0, 0, 4],
  stoker: [0, 0, 4],
  ductrat: [0, 0, 1],
  rigger: [0, 0, 4],
  scrubber: [0, 0, 2],
  hawker: [0, 0, 2],
  fixer: [0, 0, 2],
  pilgrim: [0, 0, 3],
  medic: [0, 0, 2],
  cadet: [0, 0, 3],
  warden: [0, 0, 4],
  signal: [0, 0, 3],
  gunner: [0, 0, 5],
  tallyclerk: [0, 0, 3],
  concord: [0, 0, 2],
  envoy: [0, 0, 2],
  breaker: [0, 0, 5],
  unchained: [0, 0, 2],
  drifter: [0, 0, 4],
  kindled: [0, 0, 3],
  nightshift: [0, 0, 2],
  optic: [12, 60, 0.8],
  patrol: [20, 90, 1.6],
  shell: [32, 130, 2.6],
  armguards: [10, 70, 1.2],
  bracers: [16, 90, 1.8],
  gauntlets: [24, 130, 3],
  shins: [10, 70, 1.4],
  legplates: [18, 100, 3],
  greaves: [28, 140, 4.5],
  hullrunner: [0, 50, 9],
  vanguard: [0, 110, 18],
  spacer: [0, 60, 6],
};
for (const [id, [ar, dur, wt]] of Object.entries(GEAR_STATS)) Object.assign(GEAR[id], { ar, dur: GEAR[id].ap || dur, wt });
const GEAR_SLOTS = ["outfit", "head", "arms", "legs", "suit"];
const SUIT = { share: 0.5, seal: 35, sealCr: 60, drop: 0.06 }; // share of each hit it takes; integrity a sealant mends
const GEAR_ST = {
  own: ["deckhand", "hullrunner"],
  worn: { outfit: "deckhand", head: null, arms: null, legs: null, suit: null },
  ap: {}, // integrity of each suit you own
  dur: {}, // durability left of each other piece you own
  seal: 1, // suit sealant you carry
  stock: 2, // sealant left at the stall
};
const suitWorn = () => GEAR[GEAR_ST.worn.suit] || null;
// a suit's integrity now (a new one comes whole)
const suitAp = id => GEAR_ST.ap[id] ?? GEAR[id].ap;
// your look from what you wear: the outfit, then the pieces, then the suit over everything
// (armour plates sit on the outfit: chest from your body armour, arms and legs from those pieces; a suit covers them)
const ARMOR_PLATE = { wrap: 14, vest: 15, plate: 13 };
function gearLook(worn = GEAR_ST.worn) {
  const o = {},
    plates = {};
  for (const s of GEAR_SLOTS)
    if (worn[s]) {
      const { plates: p, ...rest } = GEAR[worn[s]].look;
      Object.assign(o, rest);
      Object.assign(plates, p);
    }
  if (typeof S !== "undefined" && S && ARMOR_PLATE[S.armor] !== undefined) plates.chest = ARMOR_PLATE[S.armor];
  if (!worn.suit) o.plates = plates;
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
// put a piece on, or take it off if it's on (the outfit always stays: there's always something on). Every piece is in
// your locker from the start; what's scarce is mending it (sealant, the stall)
function wearGear(id) {
  const g = GEAR[id];
  if (!g) return;
  if (!GEAR_ST.own.includes(id)) GEAR_ST.own.push(id); // worn once: the stall mends it from now on
  if (g.slot === "outfit" && P && P.disguise) dropDisguise(); // out of the uniform (13m) and into your own clothes
  GEAR_ST.worn[g.slot] = GEAR_ST.worn[g.slot] === id && g.slot !== "outfit" ? null : id;
  applyGear();
  snd("draw");
}
// a piece of gear becomes yours (taken off a body, 18e): a second one like it only makes yours whole again
function gainGear(id) {
  if (!GEAR[id]) return;
  if (!GEAR_ST.own.includes(id)) GEAR_ST.own.push(id);
  delete GEAR_ST.ap[id];
  delete GEAR_ST.dur[id];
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
// a piece's durability now, and the armour rating it still gives (a worn piece less, a breached suit none)
const gearDur = id => (GEAR[id].slot === "suit" ? suitAp(id) : (GEAR_ST.dur[id] ?? GEAR[id].dur));
const gearAr = id => (GEAR[id].dur ? GEAR[id].ar * Math.min(1, gearDur(id) / GEAR[id].dur) : 0);
// the armour rating guarding a place: the helmet the head, arm plates the arms, leg plates the legs (chest: 14-armor)
const gearArAt = loc => (GEAR_ST.worn[loc] && loc !== "outfit" && loc !== "suit" ? gearAr(GEAR_ST.worn[loc]) : 0);
// a hit landed here: the piece there wears a little ("all": every piece)
function wearGearAt(loc) {
  for (const s of loc === "all" ? ["head", "arms", "legs"] : [loc]) {
    const id = GEAR_ST.worn[s];
    if (id && GEAR[id].ar) GEAR_ST.dur[id] = Math.max(0, gearDur(id) - 1);
  }
}
// mend every piece of armour you own (not suits): the stall charges by how much is dented
const mendCost = () => Math.ceil(GEAR_ST.own.reduce((n, id) => n + (GEAR[id].ar ? GEAR[id].dur - gearDur(id) : 0), 0) / 8);
// a hit: the suit is the outer layer, so it takes its share first, before body armour and plates (it goes to the
// front of the listeners); risky, since nothing mends it but sealant. At zero it's breached
(BUS.youhurt = BUS.youhurt || []).unshift(h => {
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
// a dropped guard sometimes carries a sealant: it's on the body, to search (18e)
on("kill", d => d.who && ENEMIES.includes(d.who) && Math.random() < SUIT.drop && stowOnBody(d.who, "seal"));
on("load", applyGear);
on("buy", () => P && buildPlayer()); // new chest armour shows on you
SHOP.push({
  n: "Mend your armour",
  get cr() {
    return Math.max(1, mendCost());
  },
  buy: () => (GEAR_ST.dur = {}),
  ok: () => mendCost() > 0,
});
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

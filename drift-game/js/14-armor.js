// ===== armour: each piece you wear cuts the damage of a hit where it lands =====
// Armour is not a pool of points on top of health any more. Every piece has an armour rating, and a hit is cut by the
// rating of the piece where it lands: reduction = rating / (rating + ARMOR.k), so 20 stops about 17%, 50 a third, 100
// half, and more never stops it all. Where a hit lands is rolled (ARMOR.at: head, chest, arms, legs) unless the hit says
// (h.loc); a blast hits all of you, so it uses the average. The helmet guards the head (18a-gear), chest armour (here,
// ARMORS) the chest, arm and leg plates the limbs. A hit with armour piercing (h.pierce, 0 to 1) counts the rating that
// much lower. Each hit wears a point of durability off the piece it lands on, and a worn piece stops less; the stall
// mends them. Skills: armorRating (all pieces), armorHead (the helmet) raise the rating; Endurance's dmgTaken comes after.
// Heavier chest pieces slow you (stat modifiers, 05b). Listens to "youhurt" (13-shoot), "reset" and "load".
const ARMOR = { k: 100, at: { head: 0.15, chest: 0.5, arms: 0.15, legs: 0.2 }, light: 30 };
// chest pieces, as data. ar: armour rating; dur: durability when whole; mods: what wearing it changes; cr: price
const ARMORS = {
  none: { n: "No armour", ar: 0, dur: 0, mods: {}, cr: 0 },
  wrap: { n: "Scrap wrap", ar: 15, dur: 60, mods: {}, cr: 20 },
  vest: { n: "Weave vest", ar: 30, dur: 90, mods: { run: { mul: 0.97 } }, cr: 45 },
  plate: { n: "Bulwark plate", ar: 60, dur: 140, mods: { walk: { mul: 0.9 }, run: { mul: 0.88 } }, cr: 90 },
};
const START_ARMOR = "vest"; // what a new game starts in
// the chest piece you have on
const armorNow = () => ARMORS[S.armor] || ARMORS.none;
// in no chest armour or a light one (Infiltration's light-armour perks)
const armorLight = () => armorNow().ar <= ARMOR.light;
// the chest piece's rating now: less as it wears down
const chestAr = () => (armorNow().dur ? armorNow().ar * Math.min(1, S.ap / armorNow().dur) : 0);
// the rating guarding one place (head, chest, arms, legs), with skills
function armorAt(loc) {
  const r = loc === "chest" ? chestAr() : gearArAt(loc);
  return r * stat("armorRating", 1) * (loc === "head" ? stat("armorHead", 1) : 1);
}
// the share of a hit a rating stops
const armorCut = r => r / (r + ARMOR.k);
// the share an average hit loses to everything you wear (the Character screen, spacewalk fights)
const armorProt = () => Object.entries(ARMOR.at).reduce((n, [loc, w]) => n + w * armorCut(armorAt(loc)), 0);
// your armour rating overall: each place's rating by how often hits land there (the suit menu's wheel); higher is better
const armorScore = () => Math.round(Object.entries(ARMOR.at).reduce((n, [loc, w]) => n + w * armorAt(loc), 0));
// where a hit lands, by the shares in ARMOR.at
function hitLoc() {
  let r = Math.random();
  for (const [loc, w] of Object.entries(ARMOR.at)) if ((r -= w) < 0) return loc;
  return "chest";
}
// put the worn piece's speed changes in place (after a swap, a reset or a load)
function applyArmorMods() {
  dropMods("armor");
  for (const [k, m] of Object.entries(armorNow().mods)) addMod("armor", k, m);
}
// swap to another chest piece; it comes whole
function wearArmor(k) {
  S.armor = k;
  S.ap = ARMORS[k].dur;
  applyArmorMods();
}
// a hit: cut by the rating where it lands (less with armour piercing), and that piece wears a little
on("youhurt", h => {
  if (h.dmg <= 0) return;
  const loc = h.loc || (h.how === "blast" ? "all" : hitLoc()),
    keep = 1 - (h.pierce || 0);
  h.loc = loc;
  h.dmg *= 1 - (loc === "all" ? armorProt() : armorCut(armorAt(loc) * keep));
  if (loc === "chest" || loc === "all") S.ap = Math.max(0, S.ap - 1);
  if (loc !== "chest") wearGearAt(loc);
});
on("reset", applyArmorMods);
on("load", applyArmorMods);
// the stall sells every chest piece and patches the one you wear (a credit for every 3 points of durability)
const patchCost = () => Math.max(1, Math.ceil((armorNow().dur - S.ap) / 3));
SHOP.push(
  ...["wrap", "vest", "plate"].map(k => ({
    n: ARMORS[k].n + " (rating " + ARMORS[k].ar + ")",
    cr: ARMORS[k].cr,
    buy: () => wearArmor(k),
    ok: () => S.armor !== k,
  })),
  {
    n: "Patch your chest armour",
    get cr() {
      return patchCost();
    },
    buy: () => (S.ap = armorNow().dur),
    ok: () => S.ap < armorNow().dur,
  },
);

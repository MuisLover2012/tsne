// ===== armour: what you wear over your health =====
// Health is always 100. Armour is a second bar on top of it, and how much it holds and how much of each hit it takes
// depends on the piece you wear. While it has points left, armour takes its share (soak) of every hit and health the
// rest; once it's empty, hits go straight to health. Armour doesn't heal on its own: the stall patches it or sells a new
// piece. Heavier pieces slow you down (through stat(), 05b). Listens to "youhurt" (13-walk), "reset" and "load".
// Pieces, as data. ap: armour points when whole; soak: share of each hit it takes; mods: what wearing it changes; cr: price
const ARMORS = {
  none: { n: "No armour", ap: 0, soak: 0, mods: {}, cr: 0 },
  wrap: { n: "Scrap wrap", ap: 30, soak: 0.35, mods: {}, cr: 20 },
  vest: { n: "Weave vest", ap: 60, soak: 0.5, mods: { run: { mul: 0.97 } }, cr: 45 },
  plate: { n: "Bulwark plate", ap: 120, soak: 0.7, mods: { walk: { mul: 0.9 }, run: { mul: 0.88 } }, cr: 90 },
};
const START_ARMOR = "vest"; // what a new game starts in
// the piece you have on
const armorNow = () => ARMORS[S.armor] || ARMORS.none;
// put the worn piece's speed changes in place (after a swap, a reset or a load)
function applyArmorMods() {
  dropMods("armor");
  for (const [k, m] of Object.entries(armorNow().mods)) addMod("armor", k, m);
}
// swap to another piece; it comes whole
function wearArmor(k) {
  S.armor = k;
  S.ap = ARMORS[k].ap;
  applyArmorMods();
}
// a hit: the armour takes its share while it has points, health gets the rest
on("youhurt", h => {
  const a = armorNow();
  if (S.ap <= 0 || !a.soak) return;
  const take = Math.min(S.ap, h.dmg * a.soak);
  S.ap = Math.max(0, S.ap - take);
  h.dmg -= take;
  if (S.ap <= 0) toast(a.n + " is broken", 1.4);
});
on("reset", applyArmorMods);
on("load", applyArmorMods);
// the stall sells every piece and patches the one you wear (a credit for every 3 points)
const patchCost = () => Math.max(1, Math.ceil((armorNow().ap - S.ap) / 3));
SHOP.push(
  ...["wrap", "vest", "plate"].map(k => ({
    n: ARMORS[k].n + " (" + ARMORS[k].ap + " armour)",
    cr: ARMORS[k].cr,
    buy: () => wearArmor(k),
    ok: () => S.armor !== k,
  })),
  {
    n: "Patch your armour",
    get cr() {
      return patchCost();
    },
    buy: () => (S.ap = armorNow().ap),
    ok: () => S.ap < armorNow().ap,
  },
);

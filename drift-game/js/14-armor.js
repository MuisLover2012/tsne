// ===== armour: what you wear over your health =====
// Health is always 100. Armour is a layer on top of it (its bar sits above health): while it has points it takes its
// share (soak) of every hit, and once it's empty hits go straight to health. Out of harm's way for a few seconds
// (wait) it charges back up (rech points a second). Heavier pieces hold more but are slower (through stat(), 05b).
// Listens to "youhurt" (13-walk), "tick", "reset" and "load".
// Pieces, as data. ap: armour points when whole; soak: share of each hit it takes; rech: points back a second;
// wait: seconds without a hit before it charges; mods: what wearing it changes; cr: price
const ARMORS = {
  none: { n: "No armour", ap: 0, soak: 0, mods: {}, cr: 0 },
  wrap: { n: "Scrap wrap", ap: 30, soak: 0.8, rech: 15, wait: 3, mods: {}, cr: 20 },
  vest: { n: "Weave vest", ap: 60, soak: 0.8, rech: 12, wait: 4, mods: { run: { mul: 0.97 } }, cr: 45 },
  plate: { n: "Bulwark plate", ap: 120, soak: 1, rech: 9, wait: 5.5, mods: { walk: { mul: 0.9 }, run: { mul: 0.88 } }, cr: 90 },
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
  ARMOR_T = 0;
  if (S.ap <= 0) toast(a.n + " is broken", 1.4);
});
// seconds since your last hit: armour charges once it passes the piece's wait
let ARMOR_T = 0;
on("youhurt", () => (ARMOR_T = 0));
// charging back up, with a hum when it starts
on("tick", ({ dt }) => {
  const a = armorNow();
  ARMOR_T += dt;
  if (!a.rech || S.ap >= a.ap || ARMOR_T < a.wait * stat("armorWait", 1) || S.hp <= 0) return;
  if (ARMOR_T - dt < a.wait * stat("armorWait", 1)) sfx("tink", 0.5);
  S.ap = Math.min(a.ap, S.ap + a.rech * stat("armorRech", 1) * dt);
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

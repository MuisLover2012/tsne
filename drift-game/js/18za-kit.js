// ===== the story's kit: you own what you woke with, bought, found or took (the intro 18u, the ambush 18z) =====
// The demo room hands you a build's whole kit on every reset (15-builds buildKit): a gun, sixty rounds, noise-makers, stims,
// a vest, and every piece of gear in the locker. The story does not. From the moment you wake (the event `story`, at "start")
// you have your clothes and your cells; your own hull suit hangs in the pawn shop, pawned for rent. After that:
//   - the sidearm you got in the Well is on you from the sale (the gun quest's outcome picks which pistol), goes into the
//     footlocker when you board your runner ("aboard") and comes out of it with spare rounds ("gun")
//   - what the boarders carry is on their bodies (their `carry` and `suit`, content/ambush.js; 18e-loot): charge packs, a stim,
//     noise-makers, their gun (the loot kind `sidegun` below: your second gun), chest armour off the heavy one, and their vac
//     suit, which is the only way across to their ship (the lock stays shut without one: `lockout`)
// KIT.have is what you had when you came into the room: going down puts you back with that, not with a build's kit. The suit
// menu lists only what you own (so through the intro: the clothes on your back), the HUD leaves out what you have none of, and
// a gun you don't have can't be drawn or swapped to. Start over (`newgame`) gives the demo its kit back.
// The numbers and words are AMBUSH_DATA.kit (content/ambush.js).
const KIT = { on: false, gun: false, second: false, have: null, was: null, fresh: false };
// the kit's numbers and words (content, loaded after this file)
const kitData = () => AMBUSH_DATA.kit;
// do you have a gun of this type: the sidearm from the Well is the pistol, a boarder's gun the compact one, a gun chest's is yours
const kitHasGun = t => t === WMAIN.t || (t === "pistol" ? KIT.gun : t === "smg" && KIT.second);
// do you own a suit that holds air
const kitHasSuit = () => GEAR_ST.own.some(id => GEAR[id] && GEAR[id].slot === "suit");
// what you have now is what you came in with: going down in this room puts you back with it
function kitKeep() {
  KIT.have = {
    res: S.res,
    mag: S.mag,
    decoys: S.decoys,
    stims: S.stims,
    smokes: S.smokes || 0,
    cr: S.cr,
    armor: S.armor,
    ap: S.ap,
    seal: GEAR_ST.seal,
    suits: { ...GEAR_ST.ap },
  };
}
// the room was put back with a build's kit in your pockets: you have what you came in with instead
function kitBack() {
  const H = KIT.have;
  Object.assign(S, { res: H.res, decoys: H.decoys, stims: H.stims, smokes: H.smokes, cr: H.cr });
  S.mag = Math.min(H.mag, MAGN());
  S.armed = !INTRO.on && kitHasGun(gunKind());
  if (S.armor !== H.armor) wearArmor(H.armor);
  S.ap = H.ap;
  GEAR_ST.seal = H.seal;
  GEAR_ST.ap = { ...H.suits };
  if (P) buildPlayer();
}
// the HUD and the Character screen follow the kit: bare counts and who you are in the story, or the demo's
function kitShow() {
  HUD_BARE = KIT.on;
  BACKGROUND = KIT.on ? kitData().who : null;
}
// the story starts: the demo's kit is put away (remembered for Start over) and you have the clothes on your back
function kitStart() {
  if (!KIT.on)
    KIT.was = {
      build: BUILD,
      own: [...GEAR_ST.own],
      seal: GEAR_ST.seal,
      worn: { ...GEAR_ST.worn },
      pick: { ...WPICK },
      main: WMAIN.t,
    };
  Object.assign(KIT, { on: true, gun: false, second: false, fresh: true });
  kitShow();
  GEAR_ST.own = [];
  GEAR_ST.seal = 0;
  Object.assign(GEAR_ST.worn, { head: null, arms: null, legs: null, suit: null });
  WMAIN.t = null;
  wearBuild("none"); // no build's gun: the type of your main gun is the plain sidearm, when you have one
  applyGear();
  Object.assign(S, { res: 0, mag: 0, decoys: 0, stims: 0, smokes: 0, armed: false });
  wearArmor("none");
  if (P) buildPlayer();
  kitKeep();
}
// Start over: the kit of the demo again, as it was before the story took it
function kitStop() {
  const W = KIT.was;
  Object.assign(KIT, { on: false, gun: false, second: false, have: null, was: null, fresh: false });
  kitShow();
  if (!W) return;
  Object.assign(GEAR_ST, { own: W.own, seal: W.seal });
  Object.assign(GEAR_ST.worn, W.worn);
  for (const k in WPICK) delete WPICK[k];
  Object.assign(WPICK, W.pick);
  WMAIN.t = W.main;
  wearBuild(W.build);
  applyGear();
  resetRoom(); // and a build's kit in your pockets (15-builds buildKit)
}
// the sidearm of the gun quest's outcome as [type, make, spare rounds] (no outcome: a test that skipped the quest)
// (null: you said you had one, and had none)
const kitSidearm = () => {
  const G = kitData().gun[questOf(GUN).out];
  return G === undefined ? kitData().gun.none : G;
};
// the sidearm is on you (bought in the Well, or taken out of the footlocker with its spare rounds): loaded, in the main slot
function kitGun(spare) {
  const [t, i, n] = kitSidearm();
  KIT.gun = true;
  WPICK[t] = i;
  if (SLOT)
    SLOTMAG[0] = undefined; // the other gun is in your hands: this one comes up full when you swap to it
  else {
    wearWeapon();
    S.mag = MAGN();
  }
  if (spare) S.res += n;
  S.armed = !INTRO.on;
  kitKeep();
}
// aboard your runner the sidearm goes into the footlocker by the helm, where it rides on every run
function kitStow() {
  KIT.gun = false;
  S.armed = false;
  S.mag = 0;
  kitKeep();
}
// a boarder's gun off a body: the first is your second gun, from the next ones you take only the charge pack
function kitSecond() {
  const D = kitData(),
    [t, i] = D.second;
  S.res += D.spare;
  if (KIT.second || !KIT.on) return void toast(D.spareTook, 2);
  KIT.second = true;
  WPICK[t] = i;
  toast(WVARS[t][i].n + ". " + D.took, 3.2);
}
// a test start past the boarded ship (#ambush=eva, #ambush=deck): what you would have by then
function kitLater() {
  const D = kitData();
  kitGun(true);
  KIT.second = true;
  WPICK[D.second[0]] = D.second[1];
  gainGear(D.suit);
  Object.assign(S, { res: S.res + D.later.res, stims: D.later.stims, decoys: D.later.decoys });
  kitKeep();
}
// the story reached a point that changes what you own (18u introStart, 18z)
on("story", d => {
  if (d.at === "start") return kitStart();
  if (!KIT.on) {
    kitStart(); // a test that starts the story at the ambush
    S.cr = kitData().cells;
  }
  if (d.at === "aboard") kitStow();
  if (d.at === "gun") kitGun(true);
  if (d.at === "later") kitLater();
});
// the gun quest ends: the sidearm is on you from the sale (you show it to the man at the bar)
on("quest", d => KIT.on && d.id === GUN && d.out && kitSidearm() && kitGun(false));
// the room was put back (you went down, or a new room): what you came in with; the first frame after it is what you have now
on("reset", () => {
  if (!KIT.on || !KIT.have) return;
  kitBack();
  KIT.fresh = true;
});
on("tick", () => {
  if (!KIT.on) return;
  if (KIT.fresh) {
    KIT.fresh = false;
    kitKeep();
  }
  const [main, side] = carriedGunTypes(),
    other = SLOT ? main : side;
  if ((INTRO.on && !showing()) || (!kitHasGun(gunKind()) && !kitHasGun(other)))
    S.armed = false; // nothing to hold, or it stays under your coat until you show it to someone (13x)
  else if (!kitHasGun(gunKind())) swapWeapon(1 - SLOT); // the only gun you have is the other one
});
// the lock out of your runner stays shut while you have no suit that holds air, or no gun at all
on("lockout", q => {
  if (!KIT.on) return;
  if (!kitHasSuit()) q.no = kitData().noSuit;
  else if (!carriedGunTypes().some(kitHasGun)) q.no = kitData().noGun;
});
on("newgame", () => KIT.on && kitStop());
// ---- the suit menu and the keys follow what you own ----
// what a category of the suit menu shows when you own nothing of its kind
const NOTHING = {
  id: "none",
  n: "Nothing",
  q: "",
  d: "You carry nothing of this kind.",
  owned: false,
  acts: [],
  model: () => voxModel(2, 2, 2, () => 0),
};
// is this item of the suit menu yours: the clothes on your back and uniforms you took, the chest piece you wear, the guns
// you have (the make you carry of each), gear you own, and whatever you hold at least one of
function kitOwns(cat, it) {
  if (cat === "outfit") return it.id === GEAR_ST.worn.outfit || it.id.startsWith("uni:");
  if (cat === "armour") return it.worn;
  if (cat === "weapons") return it.worn && kitHasGun(it.id.split(":")[0]);
  if (cat === "aid" || cat === "misc") return it.owned;
  return GEAR_ST.own.includes(it.id);
}
for (const c of ITEM_CATS) {
  const all = c.items;
  c.items = () => {
    if (!KIT.on) return all();
    const mine = all().filter(it => kitOwns(c.id, it));
    return mine.length ? mine : [NOTHING];
  };
}
// a quick slot ([name, category, item id], 18c wornSlots) is empty when its thing is not yours
function kitSlot([n, cat, id]) {
  const has =
    cat === "weapons" ? kitHasGun(id.split(":")[0]) : cat === "misc" ? S.decoys > 0 : cat === "aid" ? S.stims > 0 : true;
  return [n, cat, has ? id : null];
}
const wornSlotsAll = wornSlots;
wornSlots = () => (KIT.on ? wornSlotsAll().map(kitSlot) : wornSlotsAll());
// the wheel's Inventory arm counts your cells in the story
const hubLeft = HUB.find(h => h.at === "left"),
  subAll = hubLeft.sub;
hubLeft.sub = () => (KIT.on ? S.cr + " cells" : subAll());
// what you can't do without the thing: draw a gun you don't have (H), swap to one (Tab, 1, 2), change its make (T: the demo's
// free pick), throw what you have none of (G, N). And while the intro runs you are only going for a drink: no gun, no stims,
// no fists or takedowns at all (a punch would send the man you are meeting running, and the intro could not end)
const KIT_MAY = {
  toggleGun: () => !INTRO.on && kitHasGun(gunKind()),
  swapWeapon: (n = 1 - SLOT) => !INTRO.on && kitHasGun(carriedGunTypes()[n]),
  cycleWeapon: () => false,
  throwDecoy: (can = DECOY) => !INTRO.on && (S[can.key] ?? can.n) > 0,
  useStim: () => !INTRO.on,
  melee: () => !INTRO.on || BRAWL.on, // (bare hands in the pawn shop, 18we)
  takedownTarget: () => !INTRO.on,
};
for (const [k, may] of Object.entries(KIT_MAY)) {
  const f = window[k];
  window[k] = (...a) => (KIT.on && !may(...a) ? null : f(...a));
}
// a boarder's gun as a thing on its body (a guard's `carry`, 18e): its name and model are the make's
LOOT_KINDS.sidegun = {
  get n() {
    return WVARS[kitData().second[0]][kitData().second[1]].n;
  },
  get d() {
    return WVARS[kitData().second[0]][kitData().second[1]].d + " Their gun: your second one, once you take it.";
  },
  model: () => {
    const [t, i] = kitData().second;
    return gunModel(null, WVARS[t][i].supp ? 1 : 0, t, WVARS[t][i].glow, gunLook(t, i));
  },
  take: kitSecond,
  has: () => +KIT.second,
};
// the kit is part of a save. A save from before this file has no such part: one made in the story is put right from where
// the story was (nothing on you; the sidearm if it was bought or taken out; a suit once your ship was cleared)
saveable(
  "kit",
  () => ({ on: KIT.on, gun: KIT.gun, second: KIT.second, have: KIT.have, was: KIT.was }),
  d => {
    Object.assign(KIT, { on: !!d.on, gun: !!d.gun, second: !!d.second, have: d.have || null, was: d.was || null, fresh: false });
    kitShow();
  },
);
on("load", ({ data }) => {
  if (data.parts.kit !== undefined) return;
  if (!INTRO.on && !(AMBU.stage > 0 && AMBU.stage < 5)) {
    Object.assign(KIT, { on: false, have: null, was: null }); // an old save of the demo: its own kit, as saved
    return kitShow();
  }
  kitStart();
  if (AMBU.stage ? AMBU.gun : questOf(GUN).out && kitSidearm()) kitGun(AMBU.stage > 0);
  if (AMBU.stage >= 3) gainGear(kitData().suit);
});

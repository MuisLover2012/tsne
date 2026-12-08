// ===== weapons: eight types of gun, five variants of each =====
// A type is a gun model (GUNS, 04-surfaces) and its base numbers; a variant changes those numbers, adds a feature
// and gives the gun its own glow colour. Both are stat modifiers from the source "weapon" (05b), on top of whatever
// the build gives. A build says which type it carries (15-builds); you pick the variant on the start screen or switch
// with T (pad: d-pad up). Features (read by the shooting code, 13-walk): burst (rounds per pull), spinUp (seconds to
// reach full speed), splash (radius of an exploding round), headMul, stagger, leech (share of damage healed),
// selfLoad (rounds per second back into the magazine), seek (radians a round bends toward a guard), plus the plain
// numbers: damage, fireCd, semi, pellets, spread, recoil, zoom, mag, reload, gunNoise, ammo.
const WTYPES = {
  pistol: { n: "Sidearm", mods: {} },
  cannon: {
    n: "Hand cannon",
    mods: {
      fireCd: { mul: 0.5 },
      damage: { mul: 1.35 },
      reload: { mul: 0.45 },
      mag: { add: 6 },
      spread: { mul: 0.55 },
      recoil: { mul: 0.7 },
      ammo: { add: 60 },
    },
  },
  smg: {
    n: "Compact gun",
    mods: {
      fireCd: { mul: 0.45 },
      mag: { add: 12 },
      ammo: { add: 60 },
      damage: { mul: 0.8 },
      reload: { mul: 0.6 },
      spread: { mul: 0.7 },
    },
  },
  rifle: {
    n: "Assault rifle",
    mods: {
      fireCd: { mul: 0.36 },
      damage: { mul: 0.75 },
      mag: { add: 18 },
      ammo: { add: 180 },
      recoil: { mul: 0.55 },
      spread: { mul: 1.1 },
      reload: { mul: 1.2 },
      zoom: { add: 0.3 },
    },
  },
  sniper: {
    n: "Long rifle",
    mods: {
      semi: { add: 1 },
      fireCd: { mul: 4 },
      damage: { mul: 3.2 },
      zoom: { add: 2.2 },
      spread: { mul: 0.15 },
      recoil: { mul: 2.2 },
      mag: { add: -7 },
      reload: { mul: 1.3 },
      gunNoise: { mul: 1.6 },
    },
  },
  scatter: {
    n: "Scatter gun",
    mods: {
      pellets: { add: 7 },
      damage: { mul: 2.4 },
      fireCd: { mul: 2.8 },
      mag: { add: -6 },
      reload: { mul: 1.4 },
      recoil: { mul: 2 },
      gunNoise: { mul: 1.4 },
      ammo: { add: 20 },
    },
  },
  heavy: {
    n: "Machine gun",
    mods: {
      fireCd: { mul: 0.3 },
      damage: { mul: 0.8 },
      mag: { add: 48 },
      ammo: { add: 300 },
      recoil: { mul: 0.5 },
      spread: { mul: 1.3 },
      reload: { mul: 2 },
    },
  },
  smart: { n: "Smart gun", mods: { reload: { mul: 0.8 }, seek: { add: 0.05 } } },
};
// the variants, per type: name, one line, glow colour (16+ palette index), changes on top of the type, supp: a can on it
const WVARS = {
  pistol: [
    { n: "Warden P9", d: "The deck guard's sidearm. Reliable, nothing more.", glow: 27, mods: {}, supp: 1 },
    {
      n: "Hush-7",
      d: "Built-in suppressor: barely a whisper, a little weaker.",
      glow: 21,
      mods: { gunNoise: { mul: 0.35 }, damage: { mul: 0.9 } },
      supp: 1,
    },
    {
      n: "Triplet",
      d: "Three rounds per pull.",
      glow: 20,
      mods: { burst: { add: 2 }, fireCd: { mul: 1.6 }, damage: { mul: 0.85 } },
    },
    {
      n: "Ricker .50",
      d: "Huge rounds that stagger: slow, few, brutal.",
      glow: 18,
      mods: { damage: { mul: 1.8 }, fireCd: { mul: 2 }, recoil: { mul: 1.8 }, mag: { add: -5 }, stagger: { add: 0.3 } },
    },
    {
      n: "Scav auto",
      d: "A machine pistol from scrap: full auto, wild spread.",
      glow: 19,
      mods: { fireCd: { mul: 0.35 }, damage: { mul: 0.6 }, mag: { add: 10 }, spread: { mul: 1.5 } },
    },
  ],
  cannon: [
    { n: "Bastion", d: "The classic hand cannon: fast, heavy and steady.", glow: 19, mods: {} },
    {
      n: "Judge's Hammer",
      d: "Each shot knocks them back. Five in the cylinder.",
      glow: 18,
      mods: { damage: { mul: 1.6 }, fireCd: { mul: 1.8 }, stagger: { add: 0.4 }, mag: { add: -4 } },
    },
    { n: "Twin-tap", d: "Two rounds per pull.", glow: 20, mods: { burst: { add: 1 }, fireCd: { mul: 1.5 } } },
    {
      n: "Ember slug",
      d: "Rounds burst on impact and hurt anyone close.",
      glow: 28,
      mods: { splash: { add: 1.2 }, damage: { mul: 0.8 }, fireCd: { mul: 1.6 }, mag: { add: -4 } },
    },
    {
      n: "Headsman",
      d: "Tuned for heads: head shots hit 80% harder.",
      glow: 21,
      mods: { headMul: { mul: 1.8 }, damage: { mul: 0.9 }, spread: { mul: 0.6 } },
    },
  ],
  smg: [
    { n: "Skitter", d: "A light, fast gun to shoot on the run.", glow: 27, mods: {} },
    {
      n: "Hornet",
      d: "Even faster, and harder to keep on target.",
      glow: 20,
      mods: { fireCd: { mul: 0.7 }, damage: { mul: 0.85 }, spread: { mul: 1.2 } },
    },
    {
      n: "Quiet Vex",
      d: "Suppressed: fights you can keep to yourself.",
      glow: 21,
      mods: { gunNoise: { mul: 0.4 }, damage: { mul: 0.9 } },
      supp: 1,
    },
    {
      n: "Leech-9",
      d: "Every hit heals you by a quarter of its damage.",
      glow: 18,
      mods: { leech: { add: 0.25 }, damage: { mul: 0.85 } },
    },
    {
      n: "Gale",
      d: "A drum magazine: 50 rounds, slower to reload.",
      glow: 25,
      mods: { mag: { add: 26 }, reload: { mul: 1.4 }, recoil: { mul: 0.8 } },
    },
  ],
  rifle: [
    { n: "Concord AR", d: "The standard rifle of the station's troopers.", glow: 21, mods: {} },
    {
      n: "Sentry BR",
      d: "Three-round bursts, tight and hard-hitting.",
      glow: 20,
      mods: { burst: { add: 2 }, fireCd: { mul: 2.2 }, damage: { mul: 1.2 }, spread: { mul: 0.7 } },
    },
    {
      n: "Ironline DMR",
      d: "One shot per pull, a longer scope, twice the punch.",
      glow: 26,
      mods: { semi: { add: 1 }, fireCd: { mul: 2.2 }, damage: { mul: 2 }, zoom: { add: 0.6 }, mag: { add: -10 } },
    },
    {
      n: "Riot carbine",
      d: "Heavy rounds that stagger, a little slower.",
      glow: 19,
      mods: { stagger: { add: 0.3 }, damage: { mul: 1.1 }, fireCd: { mul: 1.3 } },
    },
    {
      n: "Grit-ripper",
      d: "Rebuilt to fire faster than it should. It kicks.",
      glow: 18,
      mods: { fireCd: { mul: 0.75 }, damage: { mul: 0.9 }, recoil: { mul: 1.5 }, spread: { mul: 1.3 } },
    },
  ],
  sniper: [
    { n: "Longreach", d: "Bolt action: one shot, one guard.", glow: 18, mods: {} },
    {
      n: "Whisper",
      d: "Fully suppressed, slightly weaker.",
      glow: 21,
      mods: { gunNoise: { mul: 0.3 }, damage: { mul: 0.85 } },
      supp: 1,
    },
    {
      n: "Rail lance",
      d: "Magnetic rounds: harder hits, head shots +50%, slow to cycle.",
      glow: 27,
      mods: { headMul: { mul: 1.5 }, damage: { mul: 1.3 }, fireCd: { mul: 1.5 }, reload: { mul: 1.3 } },
    },
    {
      n: "Hailstorm",
      d: "Semi-auto: fire as fast as you pull, lighter rounds, ten in the box.",
      glow: 20,
      mods: { fireCd: { mul: 0.4 }, damage: { mul: 0.65 }, mag: { add: 5 } },
    },
    { n: "Shatter round", d: "Rounds burst where they land.", glow: 28, mods: { splash: { add: 1.6 }, damage: { mul: 0.9 } } },
  ],
  scatter: [
    { n: "Doorbreaker", d: "Pump action, eight pellets.", glow: 19, mods: {} },
    {
      n: "Slugger",
      d: "One heavy slug: accurate at range, it staggers.",
      glow: 20,
      mods: { pellets: { add: -7 }, spread: { mul: 0.3 }, stagger: { add: 0.5 } },
    },
    {
      n: "Auto-12",
      d: "Semi-automatic: as fast as you pull, a bigger box.",
      glow: 18,
      mods: { fireCd: { mul: 0.4 }, damage: { mul: 0.7 }, mag: { add: 4 }, recoil: { mul: 1.2 } },
    },
    {
      n: "Dragonmouth",
      d: "Burning pellets: the cone sets the air alight.",
      glow: 28,
      mods: { splash: { add: 0.9 }, damage: { mul: 0.8 } },
    },
    {
      n: "Wide choke",
      d: "Thirteen pellets in a wide cone. Point it at the room.",
      glow: 21,
      mods: { pellets: { add: 5 }, damage: { mul: 1.1 }, spread: { mul: 1.8 } },
    },
  ],
  heavy: [
    { n: "Bulwark LMG", d: "A belt-fed wall of fire.", glow: 19, mods: {} },
    {
      n: "Buzzsaw",
      d: "Spins up: slow at first, then twice as fast as the Bulwark.",
      glow: 18,
      mods: { spinUp: { add: 1.5 }, fireCd: { mul: 1.6 } },
    },
    {
      n: "Thunder",
      d: "Heavier rounds that stagger, slower.",
      glow: 20,
      mods: { damage: { mul: 1.5 }, fireCd: { mul: 1.8 }, stagger: { add: 0.4 } },
    },
    {
      n: "Sweeper",
      d: "A 120-round box for holding a corridor.",
      glow: 21,
      mods: { mag: { add: 60 }, spread: { mul: 1.4 }, damage: { mul: 0.85 } },
    },
    {
      n: "Furnace",
      d: "Every round bursts on impact.",
      glow: 28,
      mods: { splash: { add: 0.8 }, damage: { mul: 0.7 }, fireCd: { mul: 1.4 } },
    },
  ],
  smart: [
    { n: "Oracle", d: "Rounds bend a little toward the nearest guard.", glow: 27, mods: {} },
    {
      n: "Hunter",
      d: "Rounds bend hard toward guards; a little weaker.",
      glow: 21,
      mods: { seek: { add: 0.1 }, damage: { mul: 0.85 } },
    },
    { n: "Synapse", d: "Drains them: a third of every hit heals you.", glow: 18, mods: { leech: { add: 0.3 } } },
    { n: "Echo", d: "Prints its own rounds: the magazine refills on its own.", glow: 26, mods: { selfLoad: { add: 1.5 } } },
    {
      n: "Arc burst",
      d: "Three seeking rounds per pull that stagger.",
      glow: 20,
      mods: { burst: { add: 2 }, fireCd: { mul: 1.8 }, stagger: { add: 0.2 } },
    },
  ],
};
const WPICK = {}; // which variant of each type you chose (0 to 4)
// the type and variant you carry now
const weaponNow = () => {
  const t = gunKind();
  return { t, i: WPICK[t] || 0, v: WVARS[t][WPICK[t] || 0] };
};
// put your weapon's numbers in place and its model in your hands
function wearWeapon() {
  const { t, v } = weaponNow();
  dropMods("weapon");
  for (const m of [WTYPES[t].mods, v.mods]) for (const [key, x] of Object.entries(m)) addMod("weapon", key, x);
  GUNM = gunModel(LOOK, v.supp ? 1 : 0, t, v.glow);
}
// pick a variant of the type you carry; the room resets so you start with a full magazine of it
function pickWeapon(i) {
  const t = gunKind();
  WPICK[t] = (i + 5) % 5;
  wearWeapon();
  resetRoom();
  const v = WVARS[t][WPICK[t]];
  toast(v.n + " · " + WTYPES[t].n + "<br><small>" + v.d + "</small>", 3);
  buildList();
}
// switch to the next variant in play (T, or d-pad up): a fresh magazine of it, the room stays as it is
function cycleWeapon() {
  const t = gunKind();
  WPICK[t] = ((WPICK[t] || 0) + 1) % 5;
  wearWeapon();
  S.mag = MAGN();
  S.supp = WVARS[t][WPICK[t]].supp ? 1 : 0;
  P.burstLeft = 0;
  snd("draw");
  const v = WVARS[t][WPICK[t]];
  toast(v.n + "<br><small>" + v.d + "</small>", 2.2);
  buildList();
}
// leech guns heal you for a share of the damage your rounds do
on("hurt", d => d.how === "shot" && healLeech(d.dmg));
on("kill", d => d.how === "shot" && healLeech(d.dmg || 30));
function healLeech(dmg) {
  const l = stat("leech", 0);
  if (l > 0 && S.hp > 0) S.hp = Math.min(S.maxHp, S.hp + dmg * l);
}

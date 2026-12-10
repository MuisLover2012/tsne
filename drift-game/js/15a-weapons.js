// ===== weapons: eight types of gun, five variants of each =====
// A type is a gun model (GUNS, 04-surfaces) and its base numbers; a variant changes those numbers, adds a feature
// and gives the gun its own glow colour. Both are stat modifiers from the source "weapon" (05b), on top of whatever
// the build gives. A build says which type it carries (15-builds); you pick the variant on the start screen or switch
// with T (pad: d-pad up). Features (read by the shooting code, 13-walk): burst (rounds per pull), spinUp (seconds to
// reach full speed), splash (radius of an exploding round), headMul, stagger, leech (share of damage healed),
// selfLoad (rounds per second back into the magazine), seek (radians a round bends toward a guard), armorPierce (share
// of a guard's helmet or plate a round ignores: the long rifle and hand cannon), plus the plain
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
      ammo: { add: 60 },
      armorPierce: { add: 0.3 },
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
      mag: { add: -7 },
      reload: { mul: 1.3 },
      gunNoise: { mul: 1.6 },
      armorPierce: { add: 0.5 },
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
      spread: { mul: 1.3 },
      reload: { mul: 2 },
    },
  },
  smart: { n: "Smart gun", mods: { reload: { mul: 0.8 }, seek: { add: 0.05 } } },
};
// the variants, per type: name, one line, glow colour (16+ palette index), changes on top of the type, supp: quiet
// (a can on a pistol). How each looks is in WLOOKS below
const WVARS = {
  pistol: [
    { n: "Warden P9", d: "The deck guard's sidearm. Reliable, nothing more.", glow: 27, mods: {} },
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
      d: "Magnetic rounds punch through up to two guards in a line; head shots +50%, slow to cycle.",
      glow: 27,
      mods: {
        headMul: { mul: 1.5 },
        damage: { mul: 1.3 },
        fireCd: { mul: 1.5 },
        reload: { mul: 1.3 },
        pierce: { add: 2 },
        beam: { add: 0.4 },
      },
    },
    {
      n: "Hailstorm",
      d: "Semi-auto: fire as fast as you pull, lighter rounds, ten in the box.",
      glow: 20,
      mods: { fireCd: { mul: 0.4 }, damage: { mul: 0.65 }, mag: { add: 5 } },
    },
    {
      n: "Shatter round",
      d: "Rounds burst where they land.",
      glow: 28,
      mods: { splash: { add: 1.6 }, damage: { mul: 0.9 } },
    },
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
      mods: { seek: { add: 0.1 }, damage: { mul: 0.85 }, beam: { add: 0.12 } },
    },
    {
      n: "Synapse",
      d: "Drains them: a third of every hit heals you.",
      glow: 18,
      mods: { leech: { add: 0.3 }, beam: { add: 0.2 } },
    },
    { n: "Echo", d: "Prints its own rounds: the magazine refills on its own.", glow: 26, mods: { selfLoad: { add: 1.5 } } },
    {
      n: "Arc burst",
      d: "Three seeking rounds per pull; each hit arcs to a guard close by for half damage.",
      glow: 20,
      mods: { burst: { add: 2 }, fireCd: { mul: 1.8 }, stagger: { add: 0.2 }, arc: { add: 0.5 } },
    },
  ],
};
// how each variant looks, in the same order as WVARS: add-on parts (GUN_PARTS, 04-surfaces) and the body's paint
// colour, so no two share a shape
// who built each variant (MAKERS in 04-surfaces: station, scav, corp, relic), in WVARS order
const WMAKERS = {
  pistol: ["station", "corp", "station", "relic", "scav"],
  cannon: ["station", "relic", "corp", "scav", "relic"],
  smg: ["station", "scav", "corp", "relic", "scav"],
  rifle: ["station", "corp", "relic", "station", "scav"],
  sniper: ["relic", "corp", "corp", "scav", "station"],
  scatter: ["station", "relic", "corp", "scav", "relic"],
  heavy: ["station", "scav", "relic", "corp", "scav"],
  smart: ["corp", "station", "corp", "station", "scav"],
};
const WLOOKS = {
  pistol: [
    { parts: ["light"] },
    { parts: ["plate"], paint: 9 },
    { parts: ["comp", "grip2"], paint: 2 },
    { parts: ["barrel", "comp", "plate"], paint: 6 },
    { parts: ["drum", "cables", "tubes"], paint: 2 },
  ],
  cannon: [
    { parts: ["light"] },
    { parts: ["plate", "barrel"], paint: 9 },
    { parts: ["comp", "laser"], paint: 2 },
    { parts: ["tank", "fins"], paint: 6 },
    { parts: ["scope", "spike"], paint: 9 },
  ],
  smg: [
    { parts: [] },
    { parts: ["comp", "tubes"], paint: 2 },
    { parts: ["supp", "laser"], paint: 9 },
    { parts: ["cables", "cells"], paint: 6 },
    { parts: ["drum", "light"] },
  ],
  rifle: [
    { parts: ["light"] },
    { parts: ["scope", "comp"], paint: 9 },
    { parts: ["barrel", "scope", "plate"], paint: 6 },
    { parts: ["spike", "plate", "grip2"], paint: 2 },
    { parts: ["fins", "cables", "drum"], paint: 2 },
  ],
  sniper: [
    { parts: [] },
    { parts: ["laser"], paint: 9 },
    { parts: ["coils", "cells", "cables"], paint: 6 },
    { parts: ["drum", "light"], paint: 2 },
    { parts: ["fins", "tank"], paint: 9 },
  ],
  scatter: [
    { parts: ["light"] },
    { parts: ["scope", "barrel"], paint: 9 },
    { parts: ["drum", "grip2"], paint: 2 },
    { parts: ["tank", "fins", "spike"], paint: 6 },
    { parts: ["comp", "plate"], paint: 2 },
  ],
  heavy: [
    { parts: ["belt"] },
    { parts: ["spinner", "cells"], paint: 2 },
    { parts: ["plate", "comp", "fins"], paint: 9 },
    { parts: ["drum", "light", "belt"], paint: 6 },
    { parts: ["tank", "fins", "cables"], paint: 2 },
  ],
  smart: [
    { parts: ["antenna"] },
    { parts: ["antenna", "scope", "laser"], paint: 9 },
    { parts: ["cables", "cells"], paint: 2 },
    { parts: ["cells", "plate"], paint: 6 },
    { parts: ["coils", "comp"], paint: 9 },
  ],
};
// the gun you carry: its shot sound (02-audio) and the colour of its tracer and beams (set by wearWeapon)
let GUN_SOUND = "gun",
  GUN_TRACER = 4;
// how each type kicks (KICK0 in 13-walk says what each number does). A pistol snaps up and settles; a compact gun
// buzzes side to side; a rifle climbs and pulls right, so you drag it down and left; a long rifle or scatter gun
// throws the view up hard and slowly comes back; a machine gun climbs and wanders more the longer you hold it
const WKICK = {
  pistol: { up: 3.6, ramp: 0.2, wave: 0.004, jitter: 0.01, recover: 10, ret: 0.9, shake: 0.06, punch: 1, flash: 1 },
  cannon: { up: 8.5, ramp: 0.1, jitter: 0.02, recover: 5, ret: 0.9, shake: 0.16, punch: 1.7, flash: 1.5 },
  smg: { up: 1.5, ramp: 0.9, wave: 0.009, jitter: 0.012, recover: 11, ret: 0.85, shake: 0.04, punch: 0.6, flash: 0.8 },
  rifle: { up: 2.3, ramp: 1.1, drift: 0.0035, wave: 0.004, jitter: 0.006, recover: 6, ret: 0.6, shake: 0.06, punch: 0.8 },
  sniper: { up: 13, jitter: 0.01, recover: 3.2, ret: 0.95, shake: 0.22, punch: 2, flash: 1.6 },
  scatter: { up: 10, jitter: 0.025, recover: 4.5, ret: 0.9, shake: 0.2, punch: 1.8, flash: 1.8 },
  heavy: { up: 1.7, ramp: 1.6, wave: 0.014, jitter: 0.01, recover: 4.5, ret: 0.5, shake: 0.09, punch: 0.7, flash: 1.3 },
  smart: { up: 1.4, ramp: 0.2, jitter: 0.003, recover: 12, ret: 0.95, shake: 0.03, punch: 0.5, flash: 0.6 },
};
// how a maker changes the feel (multiplies the kick): scav guns are rough and wild, corp guns damped and smooth with a
// short energy beam on every shot, relics heavy and punchy
const MAKER_FEEL = {
  station: { kick: {} },
  scav: { kick: { jitter: 1.7, ramp: 1.3, shake: 1.2 } },
  corp: { kick: { up: 0.85, jitter: 0.5, recover: 1.25 }, beam: 0.08 },
  relic: { kick: { up: 1.15, punch: 1.2, ret: 1.05 } },
};
// the sound of each type: a light crack, the standard bang, a heavy boom (corp guns all zap: gunE)
const WSOUND = {
  pistol: "gunL",
  cannon: "gunH",
  smg: "gunL",
  rifle: "gun",
  sniper: "gunH",
  scatter: "gunH",
  heavy: "gun",
  smart: "gunE",
};
// each variant's own handling, fitted to what it does (in WVARS order). k: multiplies its kick (KICK0 keys);
// aim: how fast it comes up to the eye; wt: how fast you move with it; size: how big it sits in your hands;
// snd: its own shot sound. A heavy hitter snaps and settles slow, a spray gun buzzes, a quiet gun barely moves
const WFEEL = {
  pistol: [
    {},
    { k: { up: 0.7, flash: 0.4, shake: 0.5 }, aim: 1.1 }, // Hush-7: soft and steady
    { k: { ramp: 2.5, wave: 2 }, snd: "gunL" }, // Triplet: the burst walks up
    { k: { up: 2.4, recover: 0.55, shake: 2.5, punch: 1.8, flash: 1.8 }, aim: 0.8, size: 1.12, snd: "gunH" }, // Ricker
    { k: { up: 0.6, jitter: 2.5, wave: 2.5, ramp: 2 }, aim: 1.2, size: 0.92 }, // Scav auto: sprays everywhere
  ],
  cannon: [
    {},
    { k: { up: 1.6, recover: 0.6, punch: 1.4, shake: 1.6 }, aim: 0.8, wt: 0.97, size: 1.1 }, // Judge's Hammer
    { k: { ramp: 3, up: 0.8 }, aim: 1.1 }, // Twin-tap
    { k: { up: 1.2, flash: 1.6, shake: 1.3 }, snd: "gunH" }, // Ember slug
    { k: { up: 0.8, jitter: 0.3, recover: 1.3 }, aim: 1.25 }, // Headsman: dead steady for the head
  ],
  smg: [
    {},
    { k: { jitter: 1.8, wave: 1.8, up: 0.8 }, aim: 1.2, wt: 1.03, size: 0.9 }, // Hornet: buzzing, light
    { k: { up: 0.7, flash: 0.4, shake: 0.5, jitter: 0.6 } }, // Quiet Vex
    { k: { ramp: 1.4, drift: -0.003 }, snd: "gunE" }, // Leech-9: pulls left
    { k: { up: 1.2, ramp: 1.6, wave: 0.6 }, aim: 0.8, wt: 0.95, size: 1.1 }, // Gale: drum-heavy, climbs
  ],
  rifle: [
    {},
    { k: { ramp: 0.2, jitter: 0.4, recover: 1.5 }, aim: 1.1 }, // Sentry BR: tight bursts
    { k: { up: 2.6, ramp: 0, recover: 0.7, punch: 1.6, shake: 1.6 }, aim: 0.85, size: 1.08, snd: "gunH" }, // Ironline DMR
    { k: { up: 1.4, punch: 1.4, shake: 1.5 }, wt: 0.96 }, // Riot carbine: shoves
    { k: { jitter: 2, wave: 2.2, ramp: 1.5 }, aim: 1.15, size: 0.94 }, // Grit-ripper: kicks all over
  ],
  sniper: [
    {},
    { k: { up: 0.7, flash: 0.3, shake: 0.5 }, aim: 1.1 }, // Whisper
    { k: { up: 0.5, punch: 0.6, recover: 1.6, shake: 0.6 }, aim: 0.85, size: 1.08, snd: "gunE" }, // Rail lance: no kick, a hum
    { k: { up: 0.35, recover: 2, ramp: 1.5 }, aim: 1.3, wt: 1.03 }, // Hailstorm: fast follow-ups
    { k: { up: 1.2, shake: 1.6, flash: 1.4 } }, // Shatter round
  ],
  scatter: [
    {},
    { k: { up: 1.3, jitter: 0.4, punch: 1.3 }, aim: 1.1 }, // Slugger
    { k: { up: 0.45, recover: 1.8, jitter: 1.4 }, aim: 1.15, size: 1.06 }, // Auto-12
    { k: { flash: 2, shake: 1.2 } }, // Dragonmouth
    { k: { up: 1.15, shake: 1.3 }, aim: 0.85, size: 1.08 }, // Wide choke
  ],
  heavy: [
    {},
    { k: { wave: 1.6, ramp: 0.6, up: 0.7 }, aim: 0.8, wt: 0.95, snd: "gunL" }, // Buzzsaw: a fast rattle once spun
    { k: { up: 2, ramp: 0.6, shake: 1.8, punch: 1.6 }, aim: 0.8, wt: 0.94, size: 1.1, snd: "gunH" }, // Thunder
    { k: { ramp: 1.3, wave: 1.3 }, wt: 0.93, size: 1.12 }, // Sweeper: heavy box
    { k: { up: 1.3, flash: 1.6, shake: 1.4 }, snd: "gunH" }, // Furnace
  ],
  smart: [
    {},
    { k: { up: 0.8 }, aim: 1.2 }, // Hunter
    { k: { up: 0.7, punch: 0.7 } }, // Synapse
    { k: { recover: 1.3 }, snd: "gunL" }, // Echo
    { k: { ramp: 2, wave: 2 }, aim: 0.9 }, // Arc burst: the burst crackles about
  ],
};
// every variant's own body, built from pieces by gunBody (04-surfaces): recv slab, tube, box, skel, hump, revolver,
// wedge; barrel plain, heavy, shroud, jacket, twin, triple, coil, rail, bell, rotary; stock none, solid, skel, wire, tube,
// thumb, brace; mag none, grip, straight, curved, box, drum, pan, side, tube, top, belt; grip raked, vertical, wrap;
// fore none, vgrip, pump, guard, bipod; sight none, iron, dot, holo, scope, longscope. Numbers: r0-r1 the receiver,
// muz the muzzle, top its height, magY the magazine, bolt: a bolt handle. Unnamed pieces use gunBody's defaults
const WBODY = {
  pistol: [
    { r1: 90, muz: 94, mag: "grip", sight: "dot" },
    { recv: "wedge", r1: 80, barrel: "shroud", muz: 116, mag: "grip", top: 24 },
    { recv: "box", r1: 82, barrel: "triple", muz: 96, magY: 72, top: 23, sight: "holo" },
    { recv: "revolver", r0: 44, r1: 80, barrel: "heavy", muz: 112, mag: "none", top: 26 },
    { recv: "tube", r1: 84, muz: 112, mag: "side", magY: 66, stock: "wire" },
  ],
  cannon: [
    { r1: 102, muz: 112, mag: "grip", sight: "dot", top: 27, barrel: "heavy" },
    { recv: "revolver", r0: 44, r1: 82, barrel: "heavy", muz: 122, mag: "none", top: 26 },
    { r1: 92, barrel: "twin", muz: 112, mag: "grip", sight: "holo", top: 26 },
    { recv: "tube", r1: 86, barrel: "jacket", muz: 110, mag: "tube", sight: "iron" },
    { recv: "wedge", r1: 86, muz: 124, mag: "grip", sight: "scope", stock: "brace", top: 24 },
  ],
  smg: [
    { recv: "box", r0: 40, r1: 88, muz: 96, fore: "vgrip", lhY: 84, stock: "tube", sight: "dot", magY: 68, top: 23 },
    { recv: "skel", r0: 40, r1: 92, muz: 98, mag: "top", sight: "holo", stock: "none" },
    { recv: "tube", r1: 82, barrel: "shroud", muz: 118, mag: "side", magY: 64, stock: "wire" },
    { recv: "wedge", r1: 86, barrel: "coil", muz: 108, magY: 70, stock: "brace", sight: "dot" },
    { r1: 86, muz: 104, mag: "drum", magY: 70, fore: "vgrip", lhY: 94, stock: "skel" },
  ],
  rifle: [
    { recv: "hump", r1: 88, muz: 124, mag: "curved", magY: 68, fore: "guard", stock: "tube", sight: "none" },
    { recv: "box", r0: 18, r1: 100, muz: 124, magY: 34, stock: "none", sight: "scope", grip: "raked", top: 24 },
    { r1: 92, barrel: "heavy", muz: 127, mag: "box", magY: 68, stock: "solid", sight: "longscope", fore: "bipod", bolt: 1 },
    { recv: "tube", r1: 88, barrel: "shroud", muz: 118, magY: 68, fore: "vgrip", lhY: 100, stock: "wire" },
    { recv: "skel", r1: 92, barrel: "jacket", muz: 124, mag: "curved", magY: 68, stock: "thumb", grip: "wrap" },
  ],
  sniper: [
    { r1: 86, muz: 127, mag: "box", magY: 64, stock: "solid", sight: "longscope", bolt: 1, top: 24 },
    { recv: "tube", r1: 84, barrel: "shroud", muz: 127, magY: 64, stock: "skel", sight: "scope", bolt: 1 },
    { recv: "box", r1: 84, barrel: "rail", muz: 127, mag: "side", magY: 62, stock: "brace", sight: "scope" },
    { recv: "hump", r1: 90, barrel: "heavy", muz: 124, mag: "curved", magY: 66, stock: "tube", sight: "scope", fore: "bipod" },
    { recv: "wedge", r1: 88, barrel: "coil", muz: 126, mag: "drum", magY: 66, stock: "thumb", grip: "wrap", sight: "longscope" },
  ],
  scatter: [
    { recv: "tube", r1: 80, barrel: "plain", muz: 124, mag: "tube", fore: "pump", lhY: 96, stock: "solid" },
    { r1: 84, barrel: "heavy", muz: 124, mag: "tube", fore: "pump", lhY: 98, stock: "skel", sight: "scope" },
    {
      recv: "box",
      r1: 92,
      barrel: "shroud",
      muz: 120,
      mag: "drum",
      magY: 68,
      fore: "vgrip",
      lhY: 104,
      stock: "brace",
      sight: "holo",
    },
    { recv: "tube", r1: 82, barrel: "bell", muz: 120, mag: "side", magY: 64, stock: "wire" },
    { r1: 72, barrel: "twin", muz: 122, mag: "none", stock: "solid", top: 23, grip: "wrap" },
  ],
  heavy: [
    { recv: "hump", r1: 92, barrel: "jacket", muz: 127, mag: "belt", magY: 66, stock: "solid", fore: "bipod", top: 27 },
    { recv: "box", r1: 84, barrel: "rotary", muz: 124, mag: "belt", magY: 64, stock: "none", fore: "vgrip", lhY: 98, top: 26 },
    { r1: 92, barrel: "heavy", muz: 127, mag: "box", magY: 68, stock: "tube", fore: "bipod", sight: "scope", top: 27 },
    { recv: "box", r1: 96, barrel: "shroud", muz: 124, mag: "pan", magY: 70, stock: "skel", sight: "none", top: 25 },
    { recv: "tube", r1: 86, barrel: "coil", muz: 122, mag: "drum", magY: 68, stock: "thumb", grip: "wrap" },
  ],
  smart: [
    { recv: "wedge", r1: 84, muz: 96, mag: "grip", sight: "dot", top: 26 },
    { recv: "box", r1: 86, barrel: "coil", muz: 108, magY: 66, stock: "brace", sight: "scope", top: 24 },
    { recv: "skel", r1: 86, barrel: "rail", muz: 104, mag: "top", sight: "holo" },
    { r1: 82, barrel: "shroud", muz: 100, mag: "side", magY: 62, sight: "dot" },
    { recv: "tube", r1: 80, barrel: "triple", muz: 100, mag: "drum", magY: 66, stock: "wire" },
  ],
};
// how variant i of type t looks: its parts and paint, and who built it
const gunLook = (t, i) => ({ ...WLOOKS[t][i], maker: WMAKERS[t][i], body: WBODY[t][i] });
const WPICK = {}; // which variant of each type you chose (0 to 4)
// the type and variant you carry now
const weaponNow = () => {
  const t = gunKind();
  return { t, i: WPICK[t] || 0, v: WVARS[t][WPICK[t] || 0] };
};
// put your weapon's numbers in place and its model in your hands
function wearWeapon() {
  const { t, v } = weaponNow(),
    mk = WMAKERS[t][WPICK[t] || 0];
  dropMods("weapon");
  for (const m of [WTYPES[t].mods, v.mods]) for (const [key, x] of Object.entries(m)) addMod("weapon", key, x);
  for (const [k, x] of Object.entries(WKICK[t])) addMod("weapon", "kick_" + k, { add: x - KICK0[k] }); // its recoil
  for (const [k, x] of Object.entries(MAKER_FEEL[mk].kick)) addMod("weapon", "kick_" + k, { mul: x });
  if (MAKER_FEEL[mk].beam) addMod("weapon", "beam", { add: MAKER_FEEL[mk].beam });
  const f = WFEEL[t][WPICK[t] || 0];
  for (const [k, x] of Object.entries(f.k || {})) addMod("weapon", "kick_" + k, k === "drift" ? { add: x } : { mul: x });
  if (f.aim) addMod("weapon", "aimSpeed", { mul: f.aim });
  if (f.wt) for (const k of ["walk", "run"]) addMod("weapon", k, { mul: f.wt });
  GUN_SOUND = f.snd || (mk === "corp" ? "gunE" : WSOUND[t]);
  GUN_TRACER = v.glow;
  GUNM = gunModel(myLook(), v.supp ? 1 : 0, t, v.glow, gunLook(t, WPICK[t] || 0));
  GUNM.s *= f.size || 1; // bigger or smaller in your hands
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
// ===== the armoury: every variant of your gun type, drawn large and lit, side by side with its numbers =====
// Opened from the start screen (or the pause menu). Each gun is its voxels in an oblique view: depth runs up and to the
// right, lit from the top left, so the shape and add-on parts read clearly
function drawGunCard(cv, m) {
  const c = cv.getContext("2d"),
    { X, Y, Z, g } = m,
    rgb = i => {
      const h = PAL[i & 15];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
    };
  // the gun's extent, so it fills the card
  let y0 = Y,
    y1 = 0,
    z0 = Z,
    z1 = 0;
  for (let i = 0; i < g.length; i++)
    if (g[i] !== 255) {
      const y = ((i / X) | 0) % Y,
        z = (i / (X * Y)) | 0;
      ((y0 = Math.min(y0, y)), (y1 = Math.max(y1, y)), (z0 = Math.min(z0, z)), (z1 = Math.max(z1, z)));
    }
  const k = Math.min((cv.width - 70) / (y1 - y0 + 1), (cv.height - 50) / (z1 - z0 + 1)), // pixels per voxel
    ox = 14 - y0 * k,
    oy = cv.height - 16 + z0 * k;
  c.clearRect(0, 0, cv.width, cv.height);
  // far side first, bottom to top, so nearer voxels paint over; depth runs up and to the right
  for (let x = X - 1; x >= 0; x--)
    for (let z = 0; z < Z; z++)
      for (let y = 0; y < Y; y++) {
        const v = g[(z * Y + y) * X + x];
        if (v === 255) continue;
        const up = z + 1 >= Z || g[((z + 1) * Y + y) * X + x] === 255,
          [r, gg, b] = rgb(v),
          lit = v >= 16 ? 1.4 : up ? 1.25 : 0.75 + (x / X) * 0.25;
        c.fillStyle = `rgb(${Math.min(255, r * lit)},${Math.min(255, gg * lit)},${Math.min(255, b * lit)})`;
        c.fillRect(Math.floor(ox + y * k + x * 0.9), Math.floor(oy - z * k - x * 0.6), Math.ceil(k) + 1, Math.ceil(k) + 1);
      }
}
// the numbers worth showing for a variant, worked out from the stats as if you held it
function gunCardStats() {
  const f = (v, d = 0) => (+v).toFixed(d);
  return [
    "dmg " +
      f(SHOT.body * stat("damage", 1)) +
      (stat("pellets", 1) > 1 ? " (" + Math.round(stat("pellets", 1)) + " pellets)" : ""),
    f(60 / stat("fireCd", 0.26)) +
      " rpm" +
      (stat("burst", 1) > 1 ? " · burst " + Math.round(stat("burst", 1)) : "") +
      (stat("semi", 0) ? " · one per pull" : ""),
    "mag " + MAGN() + " · reload " + f(relTime(), 1) + " s",
  ].join("<br>");
}
// open the armoury for the type you carry: a card per variant
function openArmoury() {
  const { t } = weaponNow(),
    el = $("armoury"),
    keep = WPICK[t] || 0;
  el.innerHTML = `<h2>${WTYPES[t].n.toUpperCase()}S</h2><div class="cards"></div><p class="small">Click a gun to carry it · Esc or click outside to close</p>`;
  WVARS[t].forEach((v, i) => {
    WPICK[t] = i;
    wearWeapon();
    const card = document.createElement("div"),
      cv = document.createElement("canvas");
    card.className = "card" + (i === keep ? " on" : "");
    cv.width = 640;
    cv.height = 230;
    drawGunCard(cv, gunModel(null, v.supp ? 1 : 0, t, v.glow, gunLook(t, i))); // the gun alone, no arms
    card.appendChild(cv);
    card.insertAdjacentHTML("beforeend", `<b>${v.n}</b><small>${v.d}</small><i>${gunCardStats()}</i>`);
    card.onclick = e => {
      e.stopPropagation();
      el.style.display = "none";
      pickWeapon(i);
    };
    el.querySelector(".cards").appendChild(card);
  });
  WPICK[t] = keep;
  wearWeapon();
  el.style.display = "flex";
  el.onclick = e => {
    e.stopPropagation();
    if (e.target === el) el.style.display = "none";
  };
}
// rounds that go through: a hit guard doesn't stop the round, it carries on into up to "pierce" more behind
on("shot", d => {
  const n = Math.round(stat("pierce", 0));
  if (n <= 0 || d.hit !== "enemy") return;
  const l = Math.hypot(d.bx - d.ax, d.by - d.ay) || 1,
    dx = (d.bx - d.ax) / l,
    dy = (d.by - d.ay) / l,
    behind = ENEMIES.map(e => {
      const rx = e.x - d.bx,
        ry = e.y - d.by;
      return { e, t: rx * dx + ry * dy, off: Math.abs(rx * dy - ry * dx) };
    })
      .filter(o => !o.e.dead && o.e !== d.who && o.t > 0 && o.t < 14 && o.off < 0.4 && los(d.bx, d.by, o.e.x, o.e.y))
      .sort((a, b) => a.t - b.t)
      .slice(0, n);
  for (const o of behind) {
    hurtFoe(o.e, SHOT.body * stat("damage", 1) * 0.8, dx, dy, 1.5, 0.3);
    addTrail(
      [
        [d.bx, d.by, 0.9],
        [o.e.x, o.e.y, 0.9],
      ],
      GUN_TRACER,
      0.4,
    );
  }
});
// arcing rounds: a hit jumps to the nearest other guard within 4.5 cells for a share ("arc") of the damage
on("shot", d => {
  const k = stat("arc", 0);
  if (k <= 0 || d.hit !== "enemy") return;
  let best = null,
    bd = 4.5;
  for (const e of ENEMIES) {
    const r = Math.hypot(e.x - d.who.x, e.y - d.who.y);
    if (!e.dead && e !== d.who && r < bd && los(d.who.x, d.who.y, e.x, e.y)) [best, bd] = [e, r];
  }
  if (!best) return;
  hurtFoe(best, SHOT.body * stat("damage", 1) * k, best.x - d.who.x, best.y - d.who.y, 0.5, 0.5);
  const pts = [];
  for (let i = 0; i <= 6; i++) {
    const f = i / 6,
      j = i % 6 ? (Math.random() - 0.5) * 0.35 : 0; // a jagged bolt
    pts.push([d.who.x + (best.x - d.who.x) * f + j, d.who.y + (best.y - d.who.y) * f - j, 0.9 + j]);
  }
  addTrail(pts, 27, 0.3);
  sfx("impact", 0.6);
});
// ===== a second gun: your sidearm =====
// Y on a pad (or 1 and 2, or Tab) swaps between the gun your build carries and a sidearm: a pistol, or a compact gun
// if your main gun is a handgun already. Each keeps its own magazine; the cells in reserve are shared
let SLOT = 0,
  SLOTMAG = [];
// the sidearm that goes with a main gun type
const sidearmOf = t => (t === "pistol" || t === "cannon" ? "smg" : "pistol");
// swap to the other gun (or to slot n): the magazine you had stays with that gun, and the new one comes up
function swapWeapon(n = 1 - SLOT) {
  if (n === SLOT || BUILDS[BUILD].fists) return;
  SLOTMAG[SLOT] = S.mag;
  SLOT = n;
  P.rel = 0;
  P.burstLeft = 0;
  wearWeapon();
  S.mag = Math.min(SLOTMAG[SLOT] ?? MAGN(), MAGN());
  S.supp = weaponNow().v.supp ? 1 : 0;
  P.gun = Math.min(P.gun, 0.35); // it comes up
  S.armed = true;
  snd("draw");
  toast((SLOT ? "Sidearm: " : "Main: ") + weaponNow().v.n, 1);
}
// a reset (or a new build) puts the main gun back in your hands
on("reset", () => {
  SLOTMAG = [];
  if (SLOT) {
    SLOT = 0;
    wearWeapon();
  }
});

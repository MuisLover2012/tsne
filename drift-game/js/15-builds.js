// ===== builds: whole playstyles, for trying out how each way of fighting feels =====
// Each build carries its own gun (gun: a model in GUNS, 04-surfaces); its numbers are the build's mods.
// Until skill trees and gear (PLAN steps 1 and 3) exist, a build stands in for a character built around one style: one
// source of stat modifiers (05b), plus the kit you start with (armour, health, ammo, noise-makers). Pick one on the start
// screen or in the pause menu; picking resets the room so you start with its kit. Saved.
// Stat keys builds use (base in brackets): moving: walk, run, dodge, dodgeCd, dodgeIfr, airDodges [1], jumpV, wallJumps,
// wallKick, airAccel; the gun: damage [1], fireCd [0.26 s], semi [0], pellets [1], spread [1], recoil [1], zoom [0.6],
// mag [12], reload [1.25 s], gunNoise [1]; close in: melee [28], meleeCd [0.55 s], takedown [150], takedownHold [0.6 s];
// you: stealth [4 of 10], maxHp [100], regen [0 per s], ammo [60 spare], decoys [3], bulletTime [0]
const BUILDS = {
  none: { n: "Base", d: "The plain pistol and base moves.", mods: {} },
  runGun: {
    n: "Run and gun",
    d: "Never stop moving: a fast-firing compact gun, long fast dodges, two air dodges, six wall jumps, and bullet time when a bolt goes through your dodge.",
    gun: "smg",
    mods: {
      fireCd: { mul: 0.45 },
      mag: { add: 12 },
      ammo: { add: 60 },
      run: { mul: 1.25 },
      walk: { mul: 1.15 },
      dodge: { mul: 1.3 },
      dodgeCd: { mul: 0.45 },
      dodgeIfr: { mul: 1.6 },
      airDodges: { add: 1 },
      jumpV: { mul: 1.12 },
      wallJumps: { add: 3 },
      wallKick: { mul: 1.2 },
      airAccel: { mul: 2.4 },
      reload: { mul: 0.6 },
      spread: { mul: 0.7 },
      damage: { mul: 0.8 },
      bulletTime: { add: 1 },
    },
  },
  ghost: {
    n: "Ghost",
    d: "Stealth: hard to see, near-silent shots, quick takedowns that drop anyone, extra noise-makers. Weak in a straight fight.",
    mods: {
      stealth: { add: 5 },
      gunNoise: { mul: 0.3 },
      takedown: { mul: 3 },
      takedownHold: { mul: 0.45 },
      decoys: { add: 5 },
      maxHp: { mul: 0.8 },
    },
    armor: "wrap",
  },
  gunslinger: {
    n: "Gunslinger",
    gun: "cannon",
    d: "Pistols: a fast, hard-hitting hand cannon, quick reloads, a bigger magazine and steady aim on the move.",
    mods: {
      fireCd: { mul: 0.5 },
      damage: { mul: 1.35 },
      reload: { mul: 0.45 },
      mag: { add: 6 },
      spread: { mul: 0.55 },
      recoil: { mul: 0.7 },
      run: { mul: 1.1 },
      ammo: { add: 60 },
    },
  },
  marksman: {
    n: "Marksman",
    gun: "sniper",
    d: "Sniper: a scoped, one-pull-one-shot rifle that drops most guards in one hit. Loud, slow to work, and few rounds.",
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
      stealth: { add: 2 },
    },
  },
  rifleman: {
    n: "Rifleman",
    gun: "rifle",
    d: "Assault rifle: full auto, a long magazine and lots of spare rounds. Each round hits lighter; keep bursts short.",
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
    armor: "vest",
  },
  brawler: {
    n: "Brawler",
    d: "Hand to hand: you start with the gun holstered. Heavy, fast punches, instant takedowns, extra health and a quick step to close the gap.",
    fists: true,
    mods: {
      melee: { mul: 3 },
      meleeCd: { mul: 0.5 },
      takedown: { mul: 2.2 },
      takedownHold: { mul: 0.35 },
      maxHp: { mul: 1.4 },
      run: { mul: 1.15 },
      dodgeCd: { mul: 0.6 },
      regen: { add: 1 },
    },
    armor: "vest",
  },
  breacher: {
    n: "Breacher",
    gun: "scatter",
    d: "Scatter gun: eight pellets in a wide cone, brutal up close and weak far off. Heavy plate to walk through doors with.",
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
    armor: "plate",
  },
  juggernaut: {
    n: "Juggernaut",
    gun: "heavy",
    d: "Heavy: double health, the thickest plate, and a fast-firing gun with a huge magazine. Slow, and can barely dodge.",
    mods: {
      maxHp: { mul: 2 },
      fireCd: { mul: 0.3 },
      damage: { mul: 0.8 },
      mag: { add: 48 },
      ammo: { add: 300 },
      recoil: { mul: 0.5 },
      spread: { mul: 1.3 },
      reload: { mul: 2 },
      walk: { mul: 0.85 },
      run: { mul: 0.85 },
      dodge: { mul: 0.6 },
      melee: { mul: 2 },
    },
    armor: "plate",
  },
  implant: {
    n: "Augment",
    gun: "smart",
    d: "Cyber implants: a smart gun, a short-cooldown dash, high jumps, healing that never stops, and bullet time on every close dodge.",
    mods: {
      dodge: { mul: 1.7 },
      dodgeCd: { mul: 0.3 },
      dodgeIfr: { mul: 1.4 },
      jumpV: { mul: 1.25 },
      wallJumps: { add: 2 },
      regen: { add: 6 },
      bulletTime: { add: 1 },
      reload: { mul: 0.8 },
    },
  },
  saboteur: {
    n: "Saboteur",
    d: "Gadgets: a pack of noise-makers to pull guards where you want them, quiet moves, and lamps to shoot out for cover.",
    mods: {
      decoys: { add: 12 },
      stealth: { add: 2 },
      gunNoise: { mul: 0.6 },
      ammo: { add: 40 },
      run: { mul: 1.05 },
    },
    armor: "wrap",
  },
};
let BUILD = "runGun"; // the game starts on run and gun
// the gun the build carries (a model in GUNS)
const gunKind = () => BUILDS[BUILD].gun || "pistol";
// put a build's modifiers in place of the last one's
function wearBuild(k) {
  BUILD = k;
  dropMods("build");
  for (const [key, m] of Object.entries(BUILDS[k].mods)) addMod("build", key, m);
  GUNM = gunModel(LOOK, typeof S === "object" && S ? S.supp : 1, gunKind()); // its gun in your hands
  const b = $("bBuild");
  if (b) b.textContent = "Build: " + BUILDS[k].n;
  buildList();
}
// pick a build and start over in it: the room resets so you get its kit
function pickBuild(k) {
  wearBuild(k);
  resetRoom();
  toast(BUILDS[k].n + "<br><small>" + BUILDS[k].d + "</small>", 3.5);
}
// the next build in the list (the pause menu's button)
function cycleBuild() {
  const ks = Object.keys(BUILDS);
  pickBuild(ks[(ks.indexOf(BUILD) + 1) % ks.length]);
}
// the build's starting kit, after a fresh you (05 newState) on every reset: health, armour, rounds, noise-makers
function buildKit() {
  S.maxHp = S.hp = Math.round(stat("maxHp", 100));
  S.mag = MAGN();
  S.res = Math.round(stat("ammo", 60));
  S.decoys = Math.round(stat("decoys", 3));
  if (BUILDS[BUILD].fists) {
    S.armed = false; // a brawler starts with the gun put away
    P.gun = 0;
  }
  const a = BUILDS[BUILD].armor;
  if (a && a !== S.armor) wearArmor(a);
}
// the start screen's list of builds: one button each, the picked one lit
function buildList() {
  const el = $("builds");
  if (!el) return;
  el.innerHTML = Object.entries(BUILDS)
    .map(([k, b]) => `<button class="bld${k === BUILD ? " on" : ""}" data-k="${k}" title="${b.d}">${b.n}</button>`)
    .join("");
  $("buildD").textContent = BUILDS[BUILD].d;
}
$("builds").onclick = e => {
  e.stopPropagation(); // picking a build doesn't also start play
  const k = e.target.dataset && e.target.dataset.k;
  if (k) pickBuild(k);
};
// bullet time: with the right build, a bolt that goes through your dodge slows the world
on("dodged", () => {
  if (stat("bulletTime", 0) > 0) slowMo(0.9, 0.3);
});
on("reset", buildKit);
$("bBuild").onclick = cycleBuild;
wearBuild(BUILD);

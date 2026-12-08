// ===== builds: a whole playstyle's worth of upgrades at once, for trying out how a finished character feels =====
// Until skill trees (PLAN step 3) exist, a build stands in for a maxed-out tree: one source of stat modifiers (05b).
// Pick one in the pause menu; it stays through resets and is saved. Data: mods per stat key, plus a line about it.
const BUILDS = {
  none: { n: "No build", d: "Base moves.", mods: {} },
  runGun: {
    n: "Run and gun (maxed)",
    d: "Faster on your feet, quick dodges that slow time when a bolt goes through you, more wall jumps and air dodges, steady aim on the move.",
    mods: {
      run: { mul: 1.25 },
      walk: { mul: 1.15 },
      dodge: { mul: 1.3 }, // further
      dodgeCd: { mul: 0.45 }, // more often
      dodgeIfr: { mul: 1.6 }, // a longer window where bolts miss
      airDodges: { add: 1 }, // two per jump
      jumpV: { mul: 1.12 },
      wallJumps: { add: 3 },
      wallKick: { mul: 1.2 },
      airAccel: { mul: 2.4 }, // real steering in the air
      reload: { mul: 0.6 },
      spread: { mul: 0.7 },
      damage: { mul: 1.15 },
      bulletTime: { add: 1 }, // a dodged bolt slows the world (13g slowMo)
    },
  },
};
let BUILD = "runGun"; // for now the game starts on the maxed run-and-gun build, to try it out
// put a build's modifiers in place of the last one's
function wearBuild(k) {
  BUILD = k;
  dropMods("build");
  for (const [key, m] of Object.entries(BUILDS[k].mods)) addMod("build", key, m);
  const b = $("bBuild");
  if (b) b.textContent = "Build: " + BUILDS[k].n;
}
// the next build in the list (the pause menu's button)
function cycleBuild() {
  const ks = Object.keys(BUILDS);
  wearBuild(ks[(ks.indexOf(BUILD) + 1) % ks.length]);
  toast(BUILDS[BUILD].n + "<br><small>" + BUILDS[BUILD].d + "</small>", 3);
}
// bullet time: with the build, a bolt that goes through your dodge slows the world for a moment
on("dodged", () => {
  if (stat("bulletTime", 0) > 0) slowMo(0.9, 0.3);
});
$("bBuild").onclick = cycleBuild;
wearBuild(BUILD);

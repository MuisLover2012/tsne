// ===== Acrobatics (Reflex): moving as a weapon. The perks are data in content/skills.js (tree "acro") =====
// Dodge, Slide, Slide shot and Wall jump are stats (dodges, slides, slideAim, wallJumps, airDodges) that core play
// reads; Dodge reload is 15c's "dodgereload". This file does the rest, listening to core play's events:
//   wallgrab  jump at a wall pushing into it and you hang on (P.wall.kind "hang"): a few seconds still, then you slip
//             down slowly. Space kicks you off (a wall jump), crouch or pulling back drops you
//   wallrun   sprint along a wall in mid-air and you run on it for a moment (P.wall.kind "wallrun"), the view tipped
//             away from the wall; it ends when the wall or the time runs out, or you jump off
//   timeslip  Perfect dodge: slides and wall runs give i-frames too (a dodge has its own), and a bolt that arrives
//             inside them slows time, a little less for you than for them (focusSelf), on a cooldown. A normal dodge
//             never slows time; a build's "bulletTime" counts as having the perk. At the helm (17c "shipdodged") a
//             bolt through your dodge slows time longer, and your cannon fires twice as fast and staggers double for it
// Core play shows what P.wall says: the hang and wall-run poses (03-voxels, 13-walk playerBody), the gun lowered while
// you hang (gunTick) and the view's tilt (P.wallTilt, 13g feelTick).
const ACRO = {
  grab: { minZ: 0.18, rise: 1, face: 0.55, push: 0.3, hold: 2.5, slip: 0.35, again: 0.35 },
  run: { min: 2.2, lift: 1.3, len: 1.2, grav: 0.25, hug: 0.3, tilt: 5, step: 0.17 },
  slip: { ifr: 0.25, cd: 4, len: 1.6, k: 0.3, self: 0.35 },
  ship: { cd: 5, len: 2.2, k: 0.25, self: 0.6, fire: 0.5, stag: 2 }, // at the helm: a longer slow; cannon twice as fast, double stagger
};
const ACR = { again: 0, slow: false, ran: false };
// a hand on a wall, a glove scraping down it, and time folding in on a perfect dodge
SFX.grip = (nz, tone) => {
  nz(0.06, 1800, 500, 0.3, "bandpass", 1.5);
  tone("sine", 140, 70, 0.1, 0.25);
};
SFX.scrape = nz => nz(0.3, 2200, 1400, 0.07, "bandpass", 4);
SFX.slip = (nz, tone) => {
  tone("sine", 620, 90, 0.7, 0.16);
  nz(0.8, 3000, 200, 0.12, "lowpass", 0.8);
};

// the rank of Perfect dodge you have (a build's bullet time counts as the perk)
const slipRank = () => abilityRank("timeslip") || (stat("bulletTime", 0) >= 1 ? 1 : 0);
// the sprint button held with the stick (or W) pushed forward
const sprintHeld = () => (keys.ShiftLeft || keys.ShiftRight) && moveInput()[0] > 0.5;
// start hanging on or running along the wall whose way out is n
function wallStart(kind, n) {
  P.wall = { kind, nx: n[0], ny: n[1], t: 0, x: P.x, y: P.y, z: P.jz, n0: 0, step: 0 };
  P.wallLast = null; // you may kick off the wall you're on
  P.wallN = Math.min(P.wallN || 0, Math.max(0, Math.round(stat("wallJumps", MOVE.wallJumps)) - 1));
  P.wall.n0 = P.wallN;
  P.jv = kind === "wallrun" ? Math.max(P.jv, ACRO.run.lift) : 0;
  if (kind === "wallrun" && slipRank()) P.ifr = Math.max(P.ifr || 0, ACRO.slip.ifr);
  if (kind === "wallrun") chainMove("wallrun");
  P.dip = Math.max(P.dip, kind === "hang" ? 0.3 : 0.1);
  P.shake = Math.max(P.shake, 0.05);
  sfx(kind === "hang" ? "grip" : footKey("R", P.x, P.y), 1);
}
// off the wall: falling, kicked off or landed
function wallEnd() {
  P.wall = null;
  P.wallTilt = 0;
  ACR.again = TIME + ACRO.grab.again;
}
// in the air pushing into a wall you face: grab it
function tryWallGrab() {
  const G = ACRO.grab;
  if (!abilityRank("wallgrab") || P.jz < G.minZ || P.jv > G.rise || TIME < ACR.again || moveInput()[0] < G.push) return;
  const n = wallNormal();
  if (!n || -Math.cos(P.a) * n[0] - Math.sin(P.a) * n[1] < G.face) return;
  if (P.wallLast && n[0] * P.wallLast[0] + n[1] * P.wallLast[1] > 0.7) return; // not the wall you just kicked off
  wallStart("hang", n);
}
// in the air sprinting along a wall: run on it (once a jump)
function tryWallRun() {
  if (!abilityRank("wallrun") || ACR.ran || P.jz <= 0.05 || TIME < ACR.again || !sprintHeld()) return false;
  const n = wallNormal();
  if (!n) return false;
  const along = Math.abs(P.vx * -n[1] + P.vy * n[0]);
  if (along < ACRO.run.min || P.vx * n[0] + P.vy * n[1] > 0.5) return false;
  ACR.ran = true;
  wallStart("wallrun", n);
  return true;
}
// hanging: held in place, then slipping down; drop on crouch or pulling back
function hangTick(dt) {
  const w = P.wall,
    G = ACRO.grab;
  w.t += dt;
  P.vx = P.vy = 0;
  P.x = w.x;
  P.y = w.y;
  P.cr = 0;
  if (keys.KeyC || P.crT || moveInput()[0] < -0.5) {
    P.crT = false;
    P.jv = -0.5;
    return wallEnd();
  }
  if (w.t > stat("wallHold", G.hold)) {
    w.z -= G.slip * dt;
    if ((w.step += dt) > 0.3) {
      w.step = 0;
      sfx("scrape", 0.6);
    }
  }
  P.jz = Math.max(0.01, w.z);
  P.jv = 0;
  if (w.z <= 0.02) {
    P.jv = -0.5; // the deck: land
    wallEnd();
  }
}
// running along the wall: along it at a run, hugging it, falling slowly; striding on the wall, the view tipped
function runTick(dt) {
  const w = P.wall,
    R = ACRO.run,
    n = [w.nx, w.ny], // the wall you started on: a post or corner coming up never swings you off line
    reach = MOVE.r + MOVE.wallReach;
  w.t += dt;
  if (!solid(P.x - n[0] * reach, P.y - n[1] * reach) || w.t > stat("wallRunLen", R.len) || !sprintHeld()) return wallEnd();
  const tx = -n[1],
    ty = n[0],
    along = P.vx * tx + P.vy * ty,
    way = Math.sign(along || 1),
    v = way * Math.max(Math.abs(along), stat("run", MOVE.run));
  // too slow, or something in the way ahead: step off
  if (Math.abs(along) < R.min * 0.6 || solid(P.x + tx * way * reach, P.y + ty * way * reach)) return wallEnd();
  P.vx = tx * v - n[0] * R.hug;
  P.vy = ty * v - n[1] * R.hug;
  P.jv += MOVE.grav * (1 - R.grav) * dt; // most of the fall held back
  P.wallTilt = (Math.sin(P.a) * n[0] - Math.cos(P.a) * n[1]) * -R.tilt; // wall on your right: the view tips left
  // real strides on the wall: the same step count the deck uses, so the head bobs, the gun sways and your body's
  // legs run (13-walk), and each footfall sounds as the foot lands
  const ps = P.step;
  P.step += dt / R.step;
  if (Math.floor(P.step) !== Math.floor(ps)) sfx(footKey("R", P.x, P.y), 0.8);
}
// once a frame: grab or run on a wall, hold on, or let go
function acroTick(dt) {
  if (P.jz <= 0 || P.down > 0 || P.vault) {
    if (P.wall) wallEnd();
    ACR.ran = false;
  } else if (P.wall && P.wallN > P.wall.n0)
    wallEnd(); // jumped off (a wall jump)
  else if (P.wall) (P.wall.kind === "hang" ? hangTick : runTick)(dt);
  else if (!tryWallRun()) tryWallGrab();
  if (ACR.slow && SLOWMO.t <= 0) {
    ACR.slow = false;
    dropMods("timeslip");
  }
}
on("tick", ({ dt }) => acroTick(dt));
// a slide gives Perfect dodge's i-frames
on("slide", () => slipRank() && ((P.ifr = Math.max(P.ifr || 0, ACRO.slip.ifr)), chainMove("slide")));
// Perfect dodge chains your moves: a slide or a wall run makes the dodge ready at once, and a dodge makes the slide
// and the wall run ready again, so you can weave slide, wall run and dodge through gunfire without a pause
function chainMove(from) {
  if (!slipRank()) return;
  if (from === "dodge") {
    P.slideCd = 0;
    ACR.ran = false;
    ACR.again = 0;
  } else P.dodgeCd = 0;
}
on("dodge", () => chainMove("dodge"));
// a bolt through your i-frames: with Perfect dodge, time slows (you keep a little more of your speed than they do)
on("dodged", () => {
  const S2 = ACRO.slip;
  if (!slipRank() || !abilityReady("timeslip", S2.cd)) return;
  focusSlow(S2.len, S2.k);
  dropMods("timeslip");
  addMod("timeslip", "focusSelf", { add: S2.self });
  ACR.slow = true;
  sfx("slip");
  toast("Perfect dodge", 0.8);
});
// at the helm: a bolt through your dodge slows time, and for the slow your cannon fires twice as fast and staggers double
on("shipdodged", () => {
  const S2 = ACRO.ship;
  if (!slipRank() || !abilityReady("timeslip", S2.cd)) return;
  focusSlow(S2.len, S2.k);
  dropMods("timeslip");
  addMod("timeslip", "focusSelf", { add: S2.self });
  addMod("timeslip", "shipFireCd", { mul: S2.fire });
  addMod("timeslip", "shipStag", { mul: S2.stag });
  ACR.slow = true;
  sfx("slip");
  toast("<b>PERFECT DODGE</b><br><small>Counter now</small>", 1);
});
// the slow over at the helm: the counter ends
on("shiptick", () => {
  if (ACR.slow && SLOWMO.t <= 0) {
    ACR.slow = false;
    dropMods("timeslip");
  }
});
on("reset", () => {
  P.wall = null;
  P.wallTilt = 0;
  Object.assign(ACR, { again: 0, slow: false, ran: false });
  dropMods("timeslip");
});

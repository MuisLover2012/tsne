// ===== tactics: how a fight plays out, made to feel intense but fair =====
// Fair accuracy: a guard's aim settles the longer it has a clear view of you; until then it misses on purpose, close
// enough that you hear the bolt go by. Guards you can't see on screen fire less often and worse. Warnings: before
// every burst a guard's visor flares red and a tone sounds (sometimes a shout), so you get a moment to react.
// Roles (once two or more fight you): the nearest (or a heavy) pushes in close, the next flanks wide, the rest hang
// back and suppress (they fire more often, less accurately, and keep shooting where you just were). Reactions: rounds
// passing close make a guard duck and often break for cover; after a few bursts a guard stops to reload. Stay in one
// spot too long while the alarm is up and they flush you out: one rushes your position while the others cover it.
// They call it all out: "Flanking left!", "Reloading!", "Taking fire!", "Behind the crates!".
const TAC = {
  close: 4, // closer than this (m), a guard you are rushing barely pauses between bursts
  tell: 0.28, // seconds of warning before a burst: enough to duck if you're watching, not enough to stroll away
  settle: 1, // seconds of clear view for a guard's aim to settle fully
  offscreen: 0.65, // radians off the middle of your view that count as off-screen
  offCd: 1.3, // how much longer an off-screen guard waits between bursts
  roleT: 1.5, // seconds between role assignments
  campT: 7, // seconds in one spot (within campR cells) before they flush you out
  campR: 1.5,
  magBursts: 3, // bursts before a reload
  reload: 1.8,
  duck: 1.2, // seconds a guard ducks when your rounds pass close
};
const ROLE_KEEP = { push: 2.6, flank: 4.2, suppress: 6.5 };
// is this guard somewhere on your screen
function onScreen(e) {
  return Math.abs(angDiff(P.a, Math.atan2(e.y - P.ey, e.x - P.ex))) < TAC.offscreen;
}
// the chance a guard's round is aimed true: low at first, settling with time in clear view; worse off-screen or suppressing
function aimAcc(e) {
  let a = 0.45 + 0.55 * clamp((e.aimT || 0) / TAC.settle, 0, 1);
  if (!onScreen(e)) a *= 0.75;
  if (e.role === "suppress") a *= 0.85;
  return a;
}
// the extra angle on a round: none if aimed true, otherwise a near miss to one side (0.35–0.65 cells off at your range)
function missAngle(e, d) {
  if (Math.random() < aimAcc(e)) return 0;
  return ((Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.3)) / Math.max(d, 1);
}
// the warning before a burst: visor flare (drawn as a red glow), a tone, sometimes a shout
function tellCue(e) {
  e.tell = TAC.tell;
  snd("tell");
  if (Math.random() < 0.3) bark(e, e.heavy ? "Stand still!" : ["Got you!", "Target!", "There!"][(Math.random() * 3) | 0]);
}
// after a burst: count toward a reload, and set the pause before the next (longer off-screen, shorter suppressing)
function afterBurst(e) {
  e.bursts = (e.bursts || 0) + 1;
  const near = Math.hypot(P.x - e.x, P.y - e.y) < TAC.close; // you rushing in: no long pauses between bursts
  e.cd = (0.55 + Math.random() * 0.45) * (onScreen(e) ? 1 : TAC.offCd) * (e.role === "suppress" || near ? 0.6 : 1);
  if (e.bursts >= TAC.magBursts) {
    e.bursts = 0;
    e.reload = TAC.reload;
    bark(e, "Reloading!", 1);
    if (Math.random() < 0.6) takeCover(e);
  }
}
// hand out roles among the guards fighting you: push (nearest, or a heavy), flank, suppress
let ROLE_CLOCK = 0;
function roleTick(dt) {
  if ((ROLE_CLOCK -= dt) > 0) return;
  ROLE_CLOCK = TAC.roleT;
  const f = ENEMIES.filter(e => !e.dead && (HOSTILE || e.aggro) && !(e.roleHold > TIME));
  if (f.length < 2) {
    for (const e of f) e.role = e.flank = null;
    return;
  }
  f.sort((a, b) => (b.heavy ? 1 : 0) - (a.heavy ? 1 : 0) || Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  f.forEach((e, i) => {
    const role = i === 0 ? "push" : i === 1 ? "flank" : "suppress";
    if (e.role !== role) {
      e.role = role;
      e.tx = null; // pick a new spot for the new job
      const side = Math.cos(P.a) * (e.y - P.y) - Math.sin(P.a) * (e.x - P.x) > 0 ? "right" : "left";
      bark(e, role === "push" ? "Pushing in!" : role === "flank" ? "Flanking " + side + "!" : "Covering fire!");
    }
    e.flank = role === "flank";
  });
}
// your round went from (ax, ay) to (bx, by) without hitting them: guards it passed close to duck (aware ones) or
// jump and look your way (unaware ones)
function nearMiss(ax, ay, bx, by, hit) {
  const dx = bx - ax,
    dy = by - ay,
    L2 = dx * dx + dy * dy || 1;
  for (const e of ENEMIES) {
    if (e.dead || e === hit) continue;
    const t = clamp(((e.x - ax) * dx + (e.y - ay) * dy) / L2, 0, 1);
    if (t <= 0 || Math.hypot(ax + dx * t - e.x, ay + dy * t - e.y) > 0.8) continue;
    if (HOSTILE || e.aggro) {
      if (e.underImm > TIME) continue; // can't be pinned down again straight away
      e.underImm = TIME + 2;
      e.under = TAC.duck;
      e.cd = Math.max(e.cd, 0.35);
      bark(e, "Taking fire!");
      if (e.st === "fight" && Math.random() < 0.6) takeCover(e);
    } else {
      e.sus = Math.max(e.sus, 0.85);
      e.inv = [P.x + (Math.random() - 0.5) * 3, P.y + (Math.random() - 0.5) * 3];
      e.invT = 4;
      e.path = null;
      bark(e, "Whoa! That was close!", 1);
    }
  }
}
// once the alarm is up: if you stay put too long, send someone to rush your position
const CAMP = { x: 0, y: 0, t: 0 };
function campTick(dt) {
  if (!HOSTILE) return (CAMP.t = 0);
  if (Math.hypot(P.x - CAMP.x, P.y - CAMP.y) > TAC.campR) {
    CAMP.x = P.x;
    CAMP.y = P.y;
    CAMP.t = 0;
    return;
  }
  if ((CAMP.t += dt) < TAC.campT) return;
  CAMP.t = -4; // a breather before the next push
  const live = ENEMIES.filter(e => !e.dead);
  const e =
    live.find(o => o.role === "push") ||
    live.sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y))[0];
  if (!e) return;
  e.lk = [P.x, P.y];
  e.lkv = [0, 0];
  e.lkT = TIME;
  e.st = "chase";
  e.chaseTo = null;
  e.path = null;
  e.role = "push";
  e.roleHold = TIME + 6;
  bark(e, "They're dug in! Moving in!", 1);
  for (const o of live) if (o !== e) bark(o, "Covering!");
}
// as a guard loses sight of you: name the cover you were last seen by, if there's one close
function lostCall(e) {
  const NAMES = { crate: "the crates", crateM: "the crates", stack: "the stacks", barrel: "the barrels", console: "the console" };
  let best = null,
    bd = 1.4;
  for (const p of PROPS) {
    const d = Math.hypot(p.x - e.lk[0], p.y - e.lk[1]);
    if (NAMES[p.m] && d < bd) {
      bd = d;
      best = p;
    }
  }
  bark(e, best ? "Behind " + NAMES[best.m] + "!" : "Where'd they go?");
}
// a guard went down in a fight: the nearest one still standing calls it
function manDown(dead) {
  if (!HOSTILE && !ENEMIES.some(o => o.aggro && !o.dead)) return;
  let near = null;
  for (const o of ENEMIES)
    if (!o.dead && (!near || Math.hypot(o.x - dead.x, o.y - dead.y) < Math.hypot(near.x - dead.x, near.y - dead.y))) near = o;
  if (near) bark(near, dead.name + "'s down!", 1);
}

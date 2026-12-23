// ===== stealth and melee: detection meters, spotting and calling it in, noise, takedowns, strikes, and the icons over heads =====
// stealth: on some decks the enemy doesn't know you're there yet. Each one keeps watch in a cone, patrols or looks around,
// and its detection meter (e.sus) fills when it sees you (faster when you're close, standing, running or in light), hears
// you running, or finds a body. How fast it fills depends on your stealth stat. A full meter means that one guard has seen
// you: it fights you and calls it in (e.callT). Drop it before the call goes through and the rest of the deck never knows.
// Gunfire draws those who hear it. From behind, Q takes one down silently.
// how good you are at going unseen, 1 to 10 (a fixed 4 here; the full game raises it with skills)
const stealthStat = () => stat("stealth", 4);
// how much your stealth counts: 4 is the plain 1; low stealth (1) makes you seen, heard and slow to choke, high (10) the
// reverse. hear: how far a guard hears you walk up (crouched: crouch of it; standing still is silent); gain: how fast
// what it hears fills its meter; seen: a guard who sees a choke knows at once. A choke closes more slowly and carries
// further at low stealth (13l)
const SNEAK = { walk: 2.8, crouch: 0.45, gain: 1.8, seen: 4 };
// a factor from your stealth stat: 1 at stealth 4, a at stealth 1 and b at stealth 10, in a straight line each side
const sneakBy = (a, b) => {
  const st = clamp(stealthStat(), 0, 12);
  return st < 4 ? 1 + ((a - 1) * (4 - st)) / 3 : 1 + ((b - 1) * (st - 4)) / 6;
};
// how far a guard hears you moving at a walk (or crouched) on this floor: further at low stealth, close up at high
const hearReach = () =>
  SNEAK.walk * (P.cr > 0.5 ? SNEAK.crouch : 1) * sneakBy(1.5, 0.35) * stepCarry(P.x, P.y) * stat("stepNoise", 1);
// how well you show up to a guard's eyes (P.vis, 13a), with Nerve's darkSpot: the darker the spot, the more it hides you
// (not a muzzle flash)
const seenVis = () => (P.flashT > 0 ? P.vis : P.vis * (1 - (1 - stat("darkSpot", 1)) * (1 - P.lit)));
// guards can't see you at all: invisible (P.unseen 2, Vanish) or crouched in smoke (1, Smoke screen) to a guard without a
// thermal sight; a guard right on top of you still bumps into you (both set by 15f-infiltration)
const hiddenFrom = (e, d) => d > 0.9 && (P.unseen > 1 || (P.unseen === 1 && !e.thermal));
// what a guard shouts when it sees you for certain
const SPOT_BARKS = [
  "Contact! Calling it in!",
  "Freeze! Control, I've got an intruder!",
  "Hands where I can see them!",
  "There! Control, respond!",
];
// the call in: how fast it goes through. Slower while the caller can't see you (he isn't sure), faster with a second
// guard on you (two voices on the radio); a hit knocks it back (he drops the radio and has to start again)
const CALL = { blind: 0.5, backup: 1.5, hit: 1.2, max: 4 };
// one guard has seen you for certain: it opens fire and radios the rest unless you stop it first
function spotted(e) {
  if (e.dead || e.aggro || HOSTILE) return;
  e.aggro = true;
  e.sus = 1;
  e.callT = (2.6 + Math.random() * 0.8) * callTime(e); // by temper (13o): the reckless want you for themselves, the timid want help
  e.alT = TIME;
  e.inv = null;
  e.st = "fight";
  e.t = 2 + Math.random() * 2;
  e.t2 = 0;
  e.cd = firstShot(e); // a hothead fires almost at once, a nervous one takes a moment (13o)
  e.saw = true;
  sfx("alert");
  e.lk = [P.x, P.y];
  e.lost = 0;
  e.path = null;
  e.tx = null;
  bark(e, (P.disguise && disguiseBlown(e)) || temperOf(e).seen || "Contact! Calling it in!", 1);
  coach("Spotted! Drop him before he calls it in.", 2);
  shout(e);
}
// how far guards hear each other: a shout of "contact" (SHOUT.r, less through walls) and a muttered "what was that"
// (SHOUT.mutter) to a partner close by
const SHOUT = { r: 10, wall: 0.7, mutter: 5 };
// a guard that has seen you shouts: guards close by who can see you join the fight at once (and shout in turn); the
// rest are sure something is up and come to where the shouter saw you
function shout(e) {
  for (const o of ENEMIES) {
    if (o.dead || o.aggro || o === e) continue;
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    if (d > (los(o.x, o.y, e.x, e.y) ? SHOUT.r : SHOUT.r * SHOUT.wall)) continue;
    const od = Math.hypot(o.x - P.x, o.y - P.y);
    if (od < 12 && !hiddenFrom(o, od) && los(o.x, o.y, P.ex, P.ey)) {
      spotted(o);
      continue;
    }
    o.sus = Math.max(o.sus || 0, 0.9);
    o.wary = true;
    o.inv = [P.x, P.y];
    o.invT = 5;
    o.path = null;
    o.fa = o.look = Math.atan2(e.y - o.y, e.x - o.x);
    bark(o, "On you! Moving up!");
  }
}
// a guard that starts to wonder says so: a partner close by grows a little wary too and looks the same way
function mutter(e) {
  for (const o of ENEMIES) {
    if (o.dead || o.aggro || o === e || Math.hypot(o.x - e.x, o.y - e.y) > SHOUT.mutter) continue;
    if (!los(o.x, o.y, e.x, e.y)) continue;
    o.sus = Math.max(o.sus || 0, Math.min(0.5, e.sus * 0.7));
    if (!o.inv) o.look = Math.atan2(P.y - o.y, P.x - o.x);
  }
}
// how far a fight carries: a guard's gunfire is heard across the deck, a scream nearly as far; a fight nobody stops
// raises the alarm after a while (FIGHT.t), so a fight can't be had and then forgotten
const FIGHT = { gun: 18, near: 7, scream: 10, alarm: 6, t: 0 };
// gunfire in a fight nobody else has joined yet: those close by come running, everyone else who hears it comes to look
function fightNoise(x, y) {
  for (const o of ENEMIES) {
    if (o.dead || o.aggro) continue;
    const d = Math.hypot(o.x - x, o.y - y);
    if (d > FIGHT.gun) continue;
    if (d < FIGHT.near || (d < 10 && los(o.x, o.y, x, y))) spotted(o);
    else if (!o.inv || (o.sus || 0) < 0.7) {
      o.sus = Math.max(o.sus || 0, 0.7);
      o.inv = [x, y];
      o.invT = 4;
    }
  }
}
// a guard hurt or killed (not a silent takedown) cries out: everyone in earshot comes to look, and near ones are sure
function scream(e) {
  if (HOSTILE || e.role) return;
  bark(e, e.dead ? "Aagh—" : "Argh! I'm hit!", 1);
  for (const o of ENEMIES) {
    if (o.dead || o.aggro || o === e) continue;
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    const see = los(o.x, o.y, e.x, e.y);
    if (d > (see ? FIGHT.scream : FIGHT.scream * 0.6)) continue; // walls muffle it
    if (d < 4 && see) {
      spotted(o);
      continue;
    }
    o.sus = Math.max(o.sus || 0, 0.85);
    o.wary = true;
    o.inv = [e.x, e.y];
    o.invT = 5;
    o.path = null;
    bark(o, "That was a scream! Moving!");
  }
}
on("hurt", d => {
  if (!d.who) return;
  d.who.cried = true;
  scream(d.who);
  // shot while calling it in: the call is knocked back
  if (!HOSTILE && d.who.aggro && d.who.callT > 0 && !d.who.dead) {
    d.who.callT = Math.min(CALL.max, d.who.callT + CALL.hit);
    bark(d.who, "Agh! Control, say again!");
  }
});
// a clean one-shot kill on someone unaware makes no cry; anyone who was already hurt or fighting does
on("kill", d => d.how !== "takedown" && d.who && (d.who.cried || d.who.aggro) && scream(d.who));
// a fight that goes on is heard: while any guard is fighting you, the clock runs, and at FIGHT.alarm seconds the
// whole deck is on alert even if nobody got the call out. Calm again (no one fighting) and it winds back down slowly
function fightClock(dt) {
  if (HOSTILE) return;
  const on = ENEMIES.some(e => !e.dead && e.aggro);
  FIGHT.t = on ? FIGHT.t + dt : Math.max(0, FIGHT.t - dt * 0.25);
  if (FIGHT.t >= FIGHT.alarm) stealthAlert("The fight was heard. The whole deck is coming!", [P.x, P.y]);
}
// peripheral sight: how far past the cone (radians), at what share of the range, at what share of the speed
const PERIPH = { ang: 2.1, rng: 0.5, gain: 0.55 };
// the detection meter of one unaware guard: it fills while the guard sees you in its view cone (faster up close,
// standing, running or in light), when it hears you run, or when it finds a body; it drains slowly otherwise
function senseTick(e, d, dt, CH) {
  // darkness hides you: in deep shadow a guard sees you at about a third of the range, and makes you out more slowly
  const vis = seenVis(),
    // what it's busy with: head down at a console or resting it notices less (and in a narrower cone), on watch more;
    // after a body has been found everyone is wary
    fo = (FOCUS[e.task] ?? 1) * (e.wary ? 1.2 : 1),
    cone = e.task === "console" || e.task === "rest" ? 0.7 : e.task === "watch" || e.wary ? 1.2 : 1,
    rng = (P.cr > 0.5 ? 7 : 12) * vis * sneakBy(1.2, 0.65) * fo,
    hz = hazeSight(e.x, e.y, P.ex, P.ey); // smoke or steam hanging between you hides you (05d-haze)
  e.cone = cone; // kept for the sight lines perk (15h)
  let da = Math.atan2(P.ey - e.y, P.ex - e.x) - e.fa;
  da = Math.atan2(Math.sin(da), Math.cos(da));
  // they see your eye: leaning round a corner shows only your head, so it's harder to make out (shorter range)
  const lean = Math.abs(P.leanOff) > 0.1 ? 0.75 : 1;
  // the edge of their sight: past the cone but within PERIPH they make you out only close up, and slowly
  const side = Math.abs(da) >= cone && Math.abs(da) < PERIPH.ang && d < rng * PERIPH.rng;
  const see =
    d < rng * lean &&
    (Math.abs(da) < cone || side) &&
    hz > 0.15 &&
    !hiddenFrom(e, d) &&
    los(e.x, e.y, P.ex, P.ey) &&
    !coverBetween(e.x, e.y, P.ex, P.ey, CH + 0.02);
  let gain = see
    ? (2.4 * (1 - d / rng) + 0.7) *
      (P.run ? 2.6 : 1) *
      (P.cr > 0.5 ? 0.7 : 1) *
      sneakBy(1.35, 0.45) *
      (0.4 + 0.6 * vis) *
      fo *
      hz *
      (side ? PERIPH.gain : 1)
    : 0;
  // half-seeing you, they turn their head to get a proper look (so you can't hover at the edge of their view)
  if (see && e.sus > 0.25) turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 1.6 + e.sus * 2, dt);
  if (d < 1.1 && P.cr < 0.5 && Math.abs(da) < 1.6 && !P.unseen && los(e.x, e.y, P.x, P.y)) gain = Math.max(gain, 2.2);
  // one who hunts you and stands right over you looks behind what you crouch at
  if (HOSTILE && d < 1.2 && !P.unseen && los(e.x, e.y, P.x, P.y)) gain = Math.max(gain, 0.9);
  e.seeing = see;
  // a choke (13l) in plain view: they know at once
  if (see && GRAB.on) gain = Math.max(gain, SNEAK.seen);
  // walking up on them: they hear your steps close by (crouching halves it, standing still is silent) and turn to look,
  // so at low stealth you can't just stroll up behind someone
  const hr = hearReach();
  if (!see && P.spd > 0.4 && !P.unseen && d < hr && (d < hr * 0.6 || los(e.x, e.y, P.x, P.y))) {
    gain = Math.max(gain, SNEAK.gain * (1.15 - d / hr) * fo);
    if (e.sus > 0.12) turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 1.2 + e.sus * 3, dt);
  }
  // running and sliding are loud: heard through walls up close, and round corners a little further off
  const carry = stepCarry(P.x, P.y); // a hard floor in a ringing room carries further than dirt or matting (02b)
  const far = carry * stat("stepNoise", 1); // Infiltration perks: your sprint is heard less far
  // a crouch run (Infiltration) is only heard close by
  const loud = (P.run && P.spd > 2) || P.slide > 0 || !!P.vault || P.landT > 0 || (P.crun && d < 2 * far);
  if (loud && d < 7 * far && (d < 3 * far || los(e.x, e.y, P.x, P.y))) {
    gain = Math.max(gain, d < 4 ? 2.4 : 1.2); // boots pounding close by: they know someone is there in a moment
    turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 3, dt); // footsteps: they turn to see who it is
    if (!e.inv && e.sus > 0.15) {
      e.inv = [P.x, P.y];
      e.invT = 3;
      e.path = null;
    }
  }
  // in a disguise (13m) they don't see a stranger, only someone acting oddly, standing too close or hanging about
  if (P.disguise) {
    const g = disguiseGain(e, see, d);
    if (g !== null) gain = g;
  }
  for (const o of ENEMIES)
    if (o.dead && !o.found && !o.hidden && Math.hypot(o.x - e.x, o.y - e.y) < 6) {
      let db = Math.atan2(o.y - e.y, o.x - e.x) - e.fa;
      db = Math.atan2(Math.sin(db), Math.cos(db));
      if (Math.abs(db) < 1 && los(e.x, e.y, o.x, o.y)) {
        o.found = 1;
        bodyFound(e, o);
        e.sus = Math.max(e.sus, 0.7);
        e.inv = [o.x, o.y];
        e.invT = 4;
        e.path = null;
        sfx("sus");
        bark(e, "Man down! Someone's here.", 1);
      }
    }
  if (gain > 0) {
    const was = e.sus;
    e.sus += gain * dt * fuse(e); // the reckless jump to it, the timid need a longer look (13o)
    if (was < 0.3 && e.sus >= 0.3 && !disguiseAsk(e)) {
      sfx("sus");
      bark(e, see ? "Hm? Who's there?" : "What was that?");
      mutter(e);
    }
    if (e.sus > 0.45 && (!e.inv || see)) {
      if (!e.inv) e.path = null;
      e.inv = [P.x, P.y];
      e.invT = 2.5;
    }
  } else e.sus = Math.max(0, e.sus - dt * 0.06); // slow to forget
  if (e.sus >= 1) spotted(e);
}
// the call went through: the whole room is on alert, and they all head for where the caller last saw you
function stealthAlert(msg, at) {
  if (HOSTILE) return;
  for (const o of ENEMIES) {
    o.sus = 1;
    o.aggro = true;
    bark(o, "Copy. Moving in!", 1);
  }
  sfx("alert");
  goHostile(msg, at);
}
// your gunshot at (x, y), heard out to r. A loud shot heard by any guard (in sight of it, or near enough through the
// walls) raises the alarm at once: nobody needs to radio a gunshot in. A silenced one is seen by guards looking your
// way, and otherwise is only a sound to check out
function stealthNoise(x, y, r, quiet) {
  // with the alarm up, a loud shot tells them where you are (heard by any guard in range)
  if (HOSTILE)
    return void (
      !quiet &&
      ENEMIES.some(e => !e.dead && Math.hypot(e.x - x, e.y - y) < r) &&
      (ALERT = { x, y, vx: 0, vy: 0, t: TIME })
    );
  if (!quiet)
    for (const e of ENEMIES) {
      const d = Math.hypot(e.x - x, e.y - y);
      if (!e.dead && d <= r && (d < r * 0.6 || los(e.x, e.y, x, y)))
        return stealthAlert("Gunfire! Everyone in earshot heard it.", [x, y]);
    }
  for (const e of ENEMIES) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - x, e.y - y);
    // even a silenced shot is seen: a guard with you in view and close enough sees the flash and the kick
    if (quiet && !e.aggro && d < 12 && los(e.x, e.y, x, y)) {
      let da = Math.atan2(y - e.y, x - e.x) - e.fa;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) < 1.6) {
        if (d < 6) {
          spotted(e); // close and looking: it saw you fire
          continue;
        }
        e.sus = Math.max(e.sus || 0, 0.85);
        e.inv = [x, y];
        e.invT = 4;
        e.path = null;
        bark(e, "Was that a shot?!");
        continue;
      }
    }
    if (d > r) continue;
    if (e.aggro) continue;
    if (!quiet && los(e.x, e.y, x, y)) {
      spotted(e);
      continue;
    }
    e.sus = Math.max(e.sus || 0, quiet ? (d < r * 0.55 ? 0.9 : 0.6) : 0.92);
    if (!quiet) {
      e.fa = e.look = Math.atan2(y - e.y, x - e.x); // a gunshot: everyone who hears it spins round to look
      e.wary = true;
    }
    e.inv = [x, y];
    e.invT = 4;
    e.path = null;
    bark(e, quiet ? "What was that click?" : "Shots? Moving to check.");
  }
}
// someone you could take down from behind: a guard, or one of the market's people (13j), close, in front of you and
// not looking your way
function takedownTarget() {
  for (const e of [...ENEMIES, ...PEOPLE]) {
    if (e.dead || e.held || e.enemy || !unaware(e) || !takedownOk(e) || !sameFloor(P.x, P.y, e.x, e.y)) continue; // not one already in your hands
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d > 1.3 || ((e.x - P.x) * Math.cos(P.a) + (e.y - P.y) * Math.sin(P.a)) / d < 0.5) continue;
    return e;
  }
  return null;
}
// can you take this one down? You start with no takedowns: Infiltration's Takedowns gives a choke (stat "takedowns" 1),
// Quick takedown makes it land at once and on heavies too (2)
const takedownOk = e => stat("takedowns", 1) >= (e.heavy ? 2 : 1);
// a takedown from behind starts: a choke that takes a few seconds of struggle (13l) so others can see you, or with Quick
// takedown (or on one of the market's people) it lands at once. Listeners (15f) may change how ("opener": only breaks
// an elite's guard)
function takedownStart(e) {
  const t = { who: e, how: e.role || stat("takedowns", 1) >= 2 ? "quick" : "choke" };
  emit("takedown", t);
  if (t.how === "choke") return struggleStart(e, true);
  if (t.how !== "quick") return;
  e.hp = Math.min(e.hp, takedownDmg()); // a quick one drops anyone, heavies too
  takedown(e);
}
// how hard a takedown hits: enough for a trooper or a citizen; sturdier people (heavies) live through it, badly hurt.
// A strength stat (character creation, skills) will add to "takedown" later
const takedownDmg = () => stat("takedown", 150);
// take someone down: a kill on the spot, unless they have too much health (a heavy fights back: a struggle)
function takedown(e, loud) {
  const dx = e.x - P.x,
    dy = e.y - P.y,
    l = Math.hypot(dx, dy) || 1;
  if (e.hp > takedownDmg()) return e.role ? takedownSurvived(e, dx / l, dy / l) : struggleStart(e); // a heavy fights back (13l)
  emit("kill", { who: e, how: "takedown" });
  e.dead = true;
  e.hp = 0;
  e.dieT = 0;
  e.ddx = dx / l;
  e.ddy = dy / l;
  e.kvx = (dx / l) * 1.2;
  e.kvy = (dy / l) * 1.2;
  sfx("takedown");
  hitStop(0.06);
  P.shake = 0.2;
  rumble(250, 0.9, 0.5);
  burst(e.x, e.y, 0.5, 6, [2, 1]);
  for (const o of ENEMIES) {
    if (o.dead || o === e || !los(o.x, o.y, e.x, e.y)) continue;
    const d = Math.hypot(o.x - e.x, o.y - e.y);
    // one who was looking right at it saw you do it; others near enough hear the body hit the deck (further at low stealth)
    if (!HOSTILE && !o.aggro && d < 8 && Math.abs(angDiff(Math.atan2(e.y - o.y, e.x - o.x), o.fa)) < (o.cone || 1)) spotted(o);
    else if (d < 2.6 * sneakBy(1.5, 0.6)) {
      o.sus = Math.max(o.sus || 0, 0.75);
      o.inv = [e.x, e.y];
      o.invT = 3;
      o.path = null;
    }
  }
  if (e.role) peopleEvent("kill", e.x, e.y, e, !loud); // the market's people: only those who see it (or hear a loud one)
  emit("downed", { who: e, loud }); // the picture of laying them down (13z)
  toast(loud ? "Takedown." : "Silent takedown.", 1.2);
}
// a takedown on someone too sturdy to drop: a big chunk of their health, they reel, and the fight is on
function takedownSurvived(e, dx, dy) {
  sfx("takedown");
  hitStop(0.06);
  P.shake = 0.2;
  rumble(250, 0.9, 0.5);
  if (e.role) strikePerson(e, dx, dy, takedownDmg());
  else hurtFoe(e, takedownDmg(), dx, dy, 2, 1.2);
  toast("Too sturdy to drop. " + (e.name || "They") + " is still up.", 1.6);
}
// melee: a punch. Close in on someone who hasn't seen you, or who is hurt badly enough
// for your level, and the strike becomes a takedown that ends the fight
const finishHP = () => 40;
// has a guard not seen you (so a strike is a takedown)
function unaware(e) {
  if (e.blind > 0) return true; // steam in the face
  if (P.unseen > 1 && !e.role) return true; // invisible (Vanish, 15f): a guard can't know you're there
  if (e.role ? e.state !== "calm" : HOSTILE || e.aggro) return false; // a market person only needs to be going about their day
  let da = Math.atan2(P.y - e.y, P.x - e.x) - (e.fa ?? 0);
  da = Math.atan2(Math.sin(da), Math.cos(da));
  return Math.abs(da) > 1.7 || ((e.sus || 0) < 0.25 && Math.abs(da) > 1.1);
}
const canFinish = e => (unaware(e) && takedownOk(e)) || e.hp <= finishHP() || (e.stag || 0) > 0.6;
// the one you would hit: in front of you within r
function meleeTarget(r) {
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  let best = null,
    bd = r || 1.6;
  for (const e of [...ENEMIES, ...PEOPLE]) {
    if (e.dead || e.enemy || !sameFloor(P.x, P.y, e.x, e.y)) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * c + dy * s) / d > 0.45) {
      bd = d;
      best = e;
    }
  }
  return best;
}
// how long the strike button must be held on an unaware target for a takedown, so it never happens by accident
const TAKEDOWN_HOLD = 0.6; // builds change it through stat("takedownHold")
// the button shown for the takedown hold
const holdKey = () => (padOn() ? "B" : "Q");
// holding strike (Q, middle mouse or X) behind an unaware target fills up, then takes them down; letting go early cancels
function takedownHold(dt, tk) {
  const held = keys.KeyQ || P.midDown || (PAD.b && PAD.b[1]);
  if (!held) P.tdUsed = false;
  if (!tk || !held || P.tdUsed) return void (P.tdHold = 0);
  P.tdHold = (P.tdHold || 0) + dt;
  if (P.tdHold < stat("takedownHold", TAKEDOWN_HOLD)) return;
  P.tdHold = 0;
  P.tdUsed = true; // the release that follows is not a strike
  takedownStart(tk);
}
// a strike: a takedown from behind, else a blow
function melee() {
  if (MODE !== "walk" || !P || (P.melCd || 0) > 0 || GRAB.on) return;
  if (takedownTarget()) return; // behind someone unaware: the hold does it, a tap does nothing
  P.melCd = stat("meleeCd", 0.55);
  P.mel = 0.32;
  P.kick = -4;
  const e = meleeTarget(),
    c = Math.cos(P.a),
    s = Math.sin(P.a);
  if (!e) {
    sfx("dash");
    return;
  }
  const d = Math.hypot(e.x - P.x, e.y - P.y);
  if (d > 0.75) {
    P.vx += c * 4;
    P.vy += s * 4;
  } // lunge the last step
  if (canFinish(e)) return unaware(e) && takedownOk(e) ? takedownStart(e) : takedown(e, true);
  if (e.role) return strikePerson(e, c, s, stat("melee", 28));
  rumble(140, 0.8, 0.3);
  P.shake = Math.max(P.shake, 0.12);
  burst(e.x - c * 0.15, e.y - s * 0.15, 0.6, 8, [12, 13, 2]);
  sfx("impact");
  if (!HOSTILE) spotted(e);
  hurtFoe(e, stat("melee", 28), c, s, 4, 0.75);
}
// '?' and '!' over the heads of those who are wary of you
const GLY = { "?": ["111", "001", "011", "000", "010"], "!": ["1", "1", "1", "0", "1"], x: ["01110", "10101", "11111", "01010"] };
// the mark over anyone you can finish off now
function finishIcons() {
  if (MODE !== "walk" || !P) return;
  let shown = false;
  for (const e of [...ENEMIES, ...PEOPLE]) {
    if (e.dead || e.enemy || !e.rect) continue;
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d > 2.4 || !canFinish(e) || unaware(e) || !sameFloor(P.x, P.y, e.x, e.y)) continue;
    const g = GLY.x,
      sc = 2,
      x0 = (e.rect.scx - (g[0].length * sc) / 2) | 0,
      y0 = (e.rect.top - g.length * sc - 4) | 0,
      c = ((TIME * 6) | 0) % 2 ? 2 : 12;
    for (let y = 0; y < g.length; y++)
      for (let x = 0; x < g[0].length; x++)
        if (g[y][x] === "1") for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, c);
    if (!shown && d < 1.7) {
      shown = true;
      $("fin").style.display = "block";
      $("fin").textContent = (padOn() ? "Y" : "Q") + " · TAKEDOWN";
    }
  }
  if (!shown) $("fin").style.display = "none";
}
// a guard says what it's doing, in a line over its head: so you can read the AI as you play. Important lines (p) cut in;
// others wait until the last one has had its time
// what guards shout, in many words: a line used in the code is swapped for one of its variants at random (never the
// one said last), so a fight doesn't sound like a loop
const CALLOUTS = {
  "Contact! Calling it in!": SPOT_BARKS,
  "There! Got eyes on them!": [
    "There! Got eyes on them!",
    "Spotted! Over here!",
    "Found you.",
    "There you are!",
    "Got a visual!",
    "Contact, front!",
  ],
  "Copy. Moving in!": ["Copy. Moving in!", "On my way!", "Copy that.", "Coming to you!", "Heard. Converging."],
  "On you! Moving up!": ["On you! Moving up!", "Right behind you!", "Coming, hold on!", "Where? I'm coming!"],
  "Hm? Who's there?": ["Hm? Who's there?", "Someone there?", "...Hello?", "I saw something.", "Show yourself."],
  "What was that?": ["What was that?", "You hear that?", "...Huh?", "Something moved.", "That wasn't nothing."],
  "Must be the vents.": [
    "Must be the vents.",
    "Nothing. Jumpy tonight.",
    "Just the deck settling.",
    "Rats in the ducts again.",
    "Hm. Imagining things.",
  ],
  "Nothing... stay sharp.": [
    "Nothing... stay sharp.",
    "Gone. Keep your eyes open.",
    "Nobody. Still don't like it.",
    "Clear. For now.",
  ],
  "Not here. Spread out!": ["Not here. Spread out!", "They moved. Fan out!", "Lost them! Check the corners!", "Gone! Split up!"],
  "Gone... keep looking.": ["Gone... keep looking.", "Where did they go...", "Can't have gone far."],
  "Lost them. Searching.": ["Lost them. Searching.", "Lost contact. Looking.", "They slipped me. Searching."],
  "Where'd they go?": ["Where'd they go?", "Lost sight!", "They ducked out!", "Can't see them!"],
  "Pushing in!": ["Pushing in!", "Going forward!", "Closing in!", "I'm going in!"],
  "Covering fire!": ["Covering fire!", "Suppressing!", "Keeping them down!", "I've got you covered!"],
  "Hanging back, covering!": ["Hanging back, covering!", "Holding back here!", "I'll stay back!"],
  "Taking fire!": ["Taking fire!", "I'm under fire!", "Shots on me!", "Whoa, incoming!"],
  "Reloading!": ["Reloading!", "Changing packs!", "Dry! Reloading!", "Cover me, reloading!"],
  "Covering!": ["Covering!", "Got you!", "Go, go!"],
  "Moving round!": ["Moving round!", "Flanking!", "Going wide!", "Working round the side!"],
  "In position!": ["In position!", "Set!", "I'm on their side!"],
};
// shouting rules: nobody repeats a call (or one of its variants) someone just made, a guard waits a moment between
// its own lines, and only one guard starts talking at a time, so a squad calls out without echoing itself
const CHATTER = { same: 6, own: 3.5, gap: 0.9, t: 0, said: {}, last: {} };
on("reset", () => ((CHATTER.said = {}), (CHATTER.t = 0)));
// a call over someone's head (p: it must be said), kept from echoing round the squad
function bark(e, t, p) {
  if (e.dead) return;
  const guard = ENEMIES.includes(e) && !e.deck;
  if (guard) {
    if (TIME < (CHATTER.said[t] || 0)) return; // someone just said it
    if (!p && (TIME < (e.quietT || 0) || TIME < CHATTER.t)) return;
    CHATTER.said[t] = TIME + CHATTER.same;
    CHATTER.t = TIME + CHATTER.gap;
    e.quietT = TIME + CHATTER.own;
    const pool = CALLOUTS[t];
    if (pool) {
      const fresh = pool.filter(l => l !== CHATTER.last[t]);
      CHATTER.last[t] = t = fresh[(Math.random() * fresh.length) | 0];
    }
  } else if (!p && TIME < (e.barkT || 0)) return;
  // heard as mumble speech from where they stand, in the room you're in (02b-acoustics, 02c-mumble; once
  // something's up it's a callout, before that chatter); the words type
  // out over their head in step with it. Guards speak through their helmets
  const V = voiceFor(e, guard && e.heavy ? "deep" : "mid", guard || e.role === "guard"),
    say = liveVoice(e, t, V, HOSTILE || e.aggro || (e.sus || 0) > 0.3 || e.st === "fight" ? 1 : 0);
  e.bark = t;
  e.barkAt = TIME;
  e.barkTimes = say ? say.plan.times : typeTimes(t, V.rate);
  e.barkT = TIME + Math.max(2.4, e.barkTimes[e.barkTimes.length - 1] + 1.4);
}
// the newest line from a guard in view, placed over its head
function barkShow() {
  const deck = MODE === "walk" || bridgeView(); // (from outside your ship you see nobody aboard: all they say is a caption)
  let best = null,
    off = null; // the newest from someone of a story scene who is out of your sight: that one is a caption (09b)
  for (const e of [...ENEMIES, ...PEOPLE, ...LIFE.speakers]) {
    if (!e.bark || TIME >= e.barkT || e.dead || e.enemy) continue;
    if (e.rect && deck) best = best && best.barkT > e.barkT ? best : e;
    else if (e.story) off = off && off.barkT > e.barkT ? off : e;
  }
  CAPS.near =
    off && (!best || off.barkAt > best.barkAt) ? { who: off.name, text: off.bark, times: off.barkTimes, at: off.barkAt } : null;
  const el = $("bark");
  if (!best || TALK.p) {
    if (el.style.display !== "none") el.style.display = "none";
    return;
  }
  const r = cvRect();
  el.style.display = "block";
  put("bark", typed(best.bark, lettersOut(best.bark, best.barkTimes || [], best.barkAt)), 1);
  const half = Math.min(W / 2, 6 + (el.offsetWidth * UIK) / SCALE / 2); // (all of it stays in the picture)
  el.style.left = (r.left + clamp(best.rect.scx, half, W - half) * SCALE) / UIK + "px";
  el.style.top = (r.top + Math.max(24, best.rect.top - 14) * SCALE) / UIK + "px";
  if (toastT > 0) barkClear(el, $("toast"));
}
// a line over a head keeps off the message at the top: just above it
function barkClear(el, msg) {
  const a = el.getBoundingClientRect(),
    b = msg.getBoundingClientRect();
  if (b.height && a.top < b.bottom + 4 && a.bottom > b.top - 4 && a.left < b.right && a.right > b.left)
    el.style.top = (b.top - 6) / UIK + "px";
}
// the icons over heads: calls, finish marks, the guards' awareness
function stealthIcons() {
  barkShow();
  finishIcons();
  if (MODE !== "walk") return;
  for (const e of ENEMIES) {
    if (e.dead || !e.rect) continue;
    // the detection meter over each guard's head: fills yellow, then red, as he makes you out; while one who has seen
    // you is calling it in, a red bar runs down to the moment the call goes through
    const s = e.sus || 0,
      mx = e.rect.scx | 0,
      my = (e.rect.top - 3) | 0;
    if (!HOSTILE && (e.aggro || s > 0.02)) {
      const k = e.aggro ? clamp(e.callT / 3.2, 0, 1) : s,
        w = 15,
        n = Math.round(k * w),
        c = e.aggro ? (((TIME * 8) | 0) % 2 ? 2 : 12) : s > 0.6 ? 2 : 4;
      for (let x = -1; x <= w; x++) for (let y = -1; y <= 2; y++) px(mx - (w >> 1) + x, my + y, 0);
      for (let x = 0; x < w; x++) for (let y = 0; y < 2; y++) px(mx - (w >> 1) + x, my + y, x < n ? c : 15);
    }
    const k = HOSTILE || e.aggro ? "!" : s > 0.3 ? "?" : null;
    if (!k || (HOSTILE && TIME - (e.alT ?? (e.alT = TIME)) > 2.5)) continue;
    const g = GLY[k],
      c = HOSTILE || e.aggro || s > 0.7 ? 2 : 4,
      sc = 2,
      x0 = (e.rect.scx - (g[0].length * sc) / 2) | 0,
      y0 = (e.rect.top - g.length * sc - 8) | 0;
    for (let y = -1; y <= g.length; y++)
      for (let x = -1; x <= g[0].length; x++) {
        const on = g[y] && g[y][x] === "1";
        if (on) for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, c);
        else {
          let nb = false;
          for (const [u, v] of [
            [0, 1],
            [1, 0],
            [0, -1],
            [-1, 0],
          ])
            if (g[y + v] && g[y + v][x + u] === "1") nb = true;
          if (nb) for (let a = 0; a < sc; a++) for (let b = 0; b < sc; b++) px(x0 + x * sc + a, y0 + y * sc + b, 0);
        }
      }
  }
}
// the stealth meter: how close the guards are to seeing you
function stealthHud() {
  const el = $("stealth");
  const on = MODE === "walk" && !P.watching && ENEMIES.some(e => !e.dead); // (watching: it would lie over the very thing you look at, 18zd)
  if (!on) {
    el.style.display = "none";
    return;
  }
  if (el.style.display !== "block") el.style.display = "block";
  let caller = null,
    warden = null,
    m = HOSTILE ? 1 : 0;
  for (const e of ENEMIES) {
    if (e.dead) continue;
    if (!caller && e.aggro && !e.deck) caller = e;
    if (!warden && e.deck) warden = e;
    if (!HOSTILE && !e.deck && e.sus > m) m = e.sus;
  }
  const [t, c] = HOSTILE
    ? ["ALARM · THE ROOM KNOWS YOU'RE HERE", "#ef7d57"]
    : caller
      ? ["SEEN · CALLING IT IN · " + Math.max(0, Math.ceil(caller.callT)) + " S", "#ef7d57"]
      : warden
        ? ["THE MARKET'S WARDEN IS AFTER YOU", "#ef7d57"]
        : m > 0.6
          ? ["ALMOST SEEN", "#ef7d57"]
          : m > 0.3
            ? ["SUSPICIOUS", "#ffcd75"]
            : m > 0.03
              ? ["SOMETHING NOTICED YOU", "#ffcd75"]
              : [P.cr > 0.5 ? "HIDDEN · CROUCHING" : "HIDDEN", "#a7f070"];
  if (el._c !== c) el.style.color = el._c = c;
  put(
    "stealth",
    '<span class="eye">' +
      (m > 0.6 || caller || HOSTILE ? "◉" : m > 0.03 ? "◎" : "○") +
      "</span> " +
      t +
      '<i><b style="width:' +
      Math.round(m * 100) +
      "%;background:" +
      c +
      '"></b></i><small>' +
      (P.flashT > 0 ? "MUZZLE FLASH" : P.lit > 0.75 ? "IN LIGHT" : P.lit > 0.5 ? "DIM" : "IN SHADOW") +
      ' <span class="lit">' +
      "▮".repeat(1 + Math.round(Math.min(1, P.vis) * 4)) +
      "▯".repeat(4 - Math.round(Math.min(1, P.vis) * 4)) +
      "</span></small>" +
      alertHud(), // disguise, the guards' net alert and the station clock (13n)
    1,
  ); // written only when the words or the bar change, not every frame
}
// bodies: E by a downed guard grabs it by the collar and drags it behind you (slowly, gun lowered); E again lets go.
// Hide it out of sight: a guard who sees a body is alarmed and comes to look
function dragTarget() {
  if (P.drag || P.vault) return null;
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  for (const e of [...ENEMIES, ...PEOPLE]) {
    if (!e.dead || e.enemy || e.hidden) continue;
    const dx = e.x - P.x,
      dy = e.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < 1.2 && (dx * c + dy * s) / (d || 1) > 0.2) return e;
  }
  return null;
}
// pick up a body to drag, or let it go
function toggleDrag(e) {
  if (P.drag) holdEase(P.drag);
  else if (e) {
    holdEase(e);
    for (let k = -2; k <= 2; k++) warmLater(() => towPose(e, k), true);
  }
  P.drag = P.drag ? null : e;
  sfx(P.drag ? "takedown" : "step", 0.5);
}
// dragging: how far behind you the body's head end trails, how fast it swings round after you, how far it can lag
// before you lose your grip, and how high on the body your hands hold it (its ankles, plan voxels)
const DRAG = { trail: 0.95, swing: 8, snag: 1.7, ankle: 3.5, hands: [0, -9.5, 28.5] }; // hands: a cutscene's drag (18r)
let DRAG_B = null; // the body in your hands last frame, to lay it flat when you let go
// you haul the body by its ankles: its feet are in your hands behind you, its back and head slide over the deck after
// you, swinging round as you turn and sliding along walls like everything else. Your hands haul with each step (13u
// holdArms), so it comes in small tugs; its hips, arms and head sway with them and lag as you turn
function dragTick(dt) {
  const e = P.carry ? null : P.drag; // carried over the shoulder instead (15f)
  if (DRAG_B && DRAG_B !== e) Object.assign(DRAG_B, { drape: null, lift: 0, tail: null });
  DRAG_B = e;
  if (!e) return;
  const moving = (P.spd || 0) > 0.4,
    me = playerBody() || {
      ...bodyPose(PVOX.plain, P.gph || 0, moving, false, P.cr, null, "drag"),
      x: P.x,
      y: P.y,
      fa: P.a,
      lean: [0, 0],
    },
    h = handsOf(me), // between your hands
    t = (e.tail = e.tail || { x: e.x, y: e.y, turn: 0 }),
    k = Math.min(1, dt * DRAG.swing);
  bodyMove(t, (P.x - Math.cos(me.fa) * DRAG.trail - t.x) * k, (P.y - Math.sin(me.fa) * DRAG.trail - t.y) * k, 0.12);
  const dx = t.x - h[0],
    dy = t.y - h[1],
    l = Math.hypot(dx, dy) || 1,
    fa = Math.atan2(-dy, -dx),
    spin = e.fa === undefined || !e.drape ? 0 : angDiff(e.fa, fa) / Math.max(dt, 1 / 120);
  t.turn += (clamp(spin * 0.6, -1.4, 1.4) - t.turn) * Math.min(1, dt * 4); // how far the loose parts lag a turn
  const sway = moving ? Math.sin((P.gph || 0) * Math.PI) : 0,
    m = towPose(e, clamp(Math.round(sway + t.turn), -2, 2)),
    th = dragTilt(e, towPose(e, 0), h[2]),
    a = DRAG.ankle * PS * VS; // its ankles above its soles
  e.vx = e.vy = 0;
  e.ddx = dx / l;
  e.ddy = dy / l;
  e.fa = fa;
  e.drape = { m, lean: [e.ddx * th, e.ddy * th] };
  e.x = h[0] - e.ddx * a * Math.sin(th);
  e.y = h[1] - e.ddy * a * Math.sin(th);
  e.lift = h[2] - a * Math.cos(th);
  if (Math.hypot(t.x - P.x, t.y - P.y) > DRAG.snag) P.drag = null; // snagged: you let go
}
// the point between the two hands of a body drawn as me, in the world
function handsOf(me) {
  const L = me.m.limbs,
    [a, b] = L.arms.map(l => l[2]);
  return planPoint(me, [(a[0] + b[0]) / 2 - 11.5, (a[1] + b[1]) / 2 - 11, (a[2] + b[2]) / 2 - L.U]);
}
// how far over a dragged body tips (radians from standing) so that with its ankles at height hz its shoulders rest
// on the deck; worked out once per hand height (to the nearest centimetre)
function dragTilt(e, m, hz) {
  const key = Math.round(hz * 100);
  if (e.dragKey === key && e.dragM === m) return e.dragTh;
  const a = DRAG.ankle * PS * VS;
  let lo = Math.PI / 2,
    hi = Math.PI / 2 + 1;
  for (let i = 0; i < 10; i++) {
    const th = (lo + hi) / 2;
    if (hz - a * Math.cos(th) + voxLowest(m, 0, [-th, 0]) > 0)
      lo = th; // still clear of the deck: tip further
    else hi = th;
  }
  Object.assign(e, { dragKey: key, dragM: m, dragTh: lo });
  return lo;
}

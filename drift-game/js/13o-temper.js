// ===== temperaments: who each guard, person and ship crew is, and how well a squad works together =====
// Every guard has a temper (level data; "steady" if none) and a rank (0 untrained .. 1 drilled):
//  - reckless: charges in close and keeps coming (the push role), only ducks out when nearly dead;
//  - tactical: works round your side (flank);
//  - timid: hangs back far off and shoots from there (hang), and breaks for cover as soon as it's hurt;
//  - steady: fills whatever job the squad is missing (push, then flank, then covering fire).
// A squad is as organised as its average rank (squadOrg). A rabble (outer-fleet scavengers) shouts over each other,
// all shoot at once but badly, and never plans how to dig you out of cover. A drilled squad (elite guards) aims
// better, its leader (the highest rank) gives each one its job by name, and it works the plan to corner you.
// The same roles fly in ship fights (shipWant): reckless ships come head-on and break late, tactical ones go for your
// tail, timid ones stand off at the edge of their guns' reach.
// The market's people have tempers too: a hothead won't stand someone in its face for long, and takes the wrong word
// badly. An unarmed one fights you with its fists (brawlTick); an armed one draws (and becomes a guard, 13j).
const TEMPER = {
  reckless: {
    role: "push",
    hurt: 25,
    hes: 0.8,
    fuse: 1.35,
    first: 0.45,
    call: 1.4,
    seen: "There you are! You're mine!",
    lines: ["Come here! I'll do this myself!", "Charging! Stay out of my way!"],
  },
  tactical: {
    role: "flank",
    hurt: 50,
    hes: 2.5,
    fuse: 0.9,
    first: 1.05,
    call: 0.9,
    seen: "Contact. Calling it in, hold your posts.",
    lines: ["Going round. Keep them busy.", "Moving to their side."],
  },
  timid: {
    role: "hang",
    hurt: 95,
    hes: 4,
    fuse: 0.7,
    first: 1.5,
    call: 0.65,
    seen: "Intruder! Control, I need help here, now!",
    lines: ["Staying back! I'll cover from here!", "Not going near that one!"],
  },
  steady: { role: null, hurt: 50, hes: 2.5, fuse: 1, first: 0.85, call: 1, seen: null, lines: null },
};
// how fast a guard of this temper turns on you. fuse: how quickly a glimpse becomes certainty (the meter fills that
// much faster); first: seconds from "seen" to its first burst (give or take a quarter); call: how long its radio call
// takes (longer for one who wants you for itself, short for one who wants help); seen: what it shouts
const temperOf = e => TEMPER[e.temper] || TEMPER.steady;
const fuse = e => temperOf(e).fuse;
const firstShot = e => temperOf(e).first * (0.75 + Math.random() * 0.5);
const callTime = e => temperOf(e).call;
// how organised a squad is: below rabble they don't plan; at drilled and above the leader calls the jobs
const DRILL = { rabble: 0.35, drilled: 0.7 };
ROLE_KEEP.hang = 8.5; // the timid keep well back (13h)
const ROLE_LINES = {
  push: "Pushing in!",
  flank: "Flanking {side}!",
  suppress: "Covering fire!",
  hang: "Hanging back, covering!",
};
// the average rank of a squad, 0..1
const squadOrg = f => (f.length ? f.reduce((n, e) => n + (e.rank ?? 0.5), 0) / f.length : 0.5);
// seconds a guard of this temper holds its fire with a colleague held as your shield in the way (TEMPER.hes)
const hesitate = e => temperOf(e).hes;
// health below which a guard of this temper breaks for cover
const hurtHp = e => temperOf(e).hurt * (e.heavy ? 1.6 : 1);
// how many may shoot at once: a rabble all blaze away together
const squadShooters = () => (squadOrg(ENEMIES.filter(e => !e.dead && (HOSTILE || e.aggro))) < DRILL.rabble ? 6 : AI.shooters);
// how true a guard's rounds go, by its rank (1 at rank 0.5) and temper (the timid shake)
const rankAim = e => (0.85 + 0.3 * (e.rank ?? 0.5)) * (e.temper === "timid" ? 0.9 : 1);
// hand out jobs among the guards fighting you (2 or more): by temper first, the steady fill what's missing
function squadRoles(f) {
  f.sort((a, b) => (b.heavy ? 1 : 0) - (a.heavy ? 1 : 0) || Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
  const org = squadOrg(f),
    lead = f.reduce((a, b) => ((b.rank ?? 0.5) > (a.rank ?? 0.5) ? b : a)),
    has = {},
    want = new Map();
  for (const e of f) {
    const r = temperOf(e).role;
    if (r) (want.set(e, r), (has[r] = 1));
  }
  for (const e of f)
    if (!want.has(e)) {
      const r = !has.push ? "push" : !has.flank ? "flank" : "suppress";
      want.set(e, r);
      has[r] = 1;
    }
  const orders = [];
  for (const e of f) {
    const role = want.get(e);
    e.flank = role === "flank";
    if (e.role === role) continue;
    e.role = role;
    e.tx = null; // pick a new spot for the new job
    const side = Math.cos(P.a) * (e.y - P.y) - Math.sin(P.a) * (e.x - P.x) > 0 ? "right" : "left",
      line = ROLE_LINES[role].replace("{side}", side);
    if (org >= DRILL.drilled && e !== lead)
      orders.push(
        e.name +
          ", " +
          (role === "suppress" ? "cover" : role === "push" ? "push in" : role === "hang" ? "hold back" : "flank " + side) +
          "!",
      );
    else if (org >= DRILL.rabble || Math.random() < 0.5) {
      const own = temperOf(e).lines;
      bark(e, own && Math.random() < 0.5 ? own[(Math.random() * own.length) | 0] : line);
    }
  }
  // a drilled squad: the leader calls the jobs by name, and each one answers
  if (orders.length) {
    bark(lead, orders.slice(0, 3).join(" "), 1);
    f.filter(e => e !== lead).forEach((e, i) => RADIO.q.push({ t: 1 + i * 0.5, f: () => !e.dead && bark(e, "Copy.") }));
  }
}
// a rabble that has lost you doesn't plan: each one does what its temper says (true if so; 13i skips the plan)
function rabblePlan(f) {
  if (squadOrg(f) >= DRILL.rabble) return false;
  for (const e of f) {
    e.job = null;
    if (e.temper === "reckless" && e.st !== "chase") {
      e.st = "chase";
      e.chaseTo = null;
      e.path = null;
    }
  }
  bark(
    f[(Math.random() * f.length) | 0],
    ["Where'd they go?!", "Somebody find them!", "I'm not going first!"][(Math.random() * 3) | 0],
  );
  return true;
}
// ---- ships: the same jobs in a ship fight (17c asks shipWant which way each cutter heads while it attacks) ----
// give every ship in the fight its job once, by temper and then to fill what's missing; a drilled wing says so
function wingRoles(foes) {
  const has = {};
  for (const e of foes) if (TEMPER[e.temper] && TEMPER[e.temper].role) has[(e.srole = TEMPER[e.temper].role)] = 1;
  for (const e of foes) if (!e.srole) has[(e.srole = !has.flank ? "flank" : !has.push ? "push" : "hang")] = 1;
  if (bigDue()) return; // (their captain does the talking: 18z)
  const org = squadOrg(foes);
  const line =
    org >= DRILL.drilled
      ? "Two, take the runner's tail. Three, stand off and lock it. I'm going in."
      : org < DRILL.rabble
        ? "Mine! Get off it! No, that one's mine!"
        : "Spread out, get on the runner's tail!";
  say("Comms", line, { voice: "radio" }); // their talk, picked up on the radio (a caption, 09b)
}
// where a ship heads while it attacks: straight at your lead (push), round to your tail (flank), or holding off near
// the edge of its guns' reach (hang)
function shipWant(e, lead, me, d, to) {
  if (!e.srole) wingRoles(SF.foes);
  if (e.srole === "flank") {
    const f = SH.B.f,
      behind = -(to[0] * f[0] + to[1] * f[1] + to[2] * f[2]) / (d || 1); // >0: it's behind you
    if (behind > 0.5 || d < 40) return lead;
    return norm3([me[0] - f[0] * 70 - e.x, me[1] - f[1] * 70 - e.y, me[2] - f[2] * 70 - e.z]);
  }
  if (e.srole === "hang") {
    const hold = SHIP.enemyRange * 0.75;
    if (d < hold * 0.7) return norm3([-to[0] + e.B.r[0] * d * 0.5, -to[1] + e.B.r[1] * d * 0.5, -to[2] + e.B.r[2] * d * 0.5]);
  }
  return lead;
}
// how close a ship comes before it breaks off past you: the reckless leave it late
const shipBreak = e => (e.srole === "push" && e.temper === "reckless" ? 9 : 18);
// ---- the market's people: hotheads ----
// standing in someone's face (the market's people): how long, in seconds at an even temper, before the first warning,
// the last one and the fight; how fast the heat drops again once you step back; and how much a hothead's own fuse
// shortens all of it. Someone who likes you takes up to three times longer, someone who can't stand you half as long
const HEAT = { near: 1.25, warn: 2, last: 4.2, fight: 6.2, cool: 0.6, hothead: 1.25 };
// a hothead warns you twice, squaring up to you, then fights; anyone else just asks you to back off. True if busy
function crowdCheck(p, dt, d) {
  // (not through a shut door, nor someone a scene is playing just now: 18v)
  const close = d < HEAT.near && !TALK.p && !p.hidden && los(p.x, p.y, P.x, P.y),
    hot = p.temper === "hothead",
    rate = clamp(1 + (60 - p.disp) / 60, 0.33, 2) * (hot ? HEAT.hothead : 1);
  p.heat = Math.max(0, (p.heat || 0) + (close ? dt * rate : -dt * HEAT.cool));
  if (p.heat < HEAT.warn * 0.5) p.warnedHeat = 0; // cooled off: the warnings start again
  if (!close) return false;
  if (p.heat > HEAT.warn && !p.warnedHeat) {
    p.warnedHeat = 1;
    bark(p, hot ? "Back off. I won't say it twice." : "Do you mind? You're in my space.", 1);
  }
  if (hot && p.heat > HEAT.last && p.warnedHeat < 2) {
    p.warnedHeat = 2;
    turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 9, 0.2); // squares up to you
    bark(p, "Last warning. Step. Back.", 1);
    sfx("sus", 0.5);
  }
  if (hot && p.heat > HEAT.fight) {
    startBrawl(p, "That's it. You asked for this!");
    return true;
  }
  return false;
}
// a hothead starts a fight: an armed one draws, an unarmed one comes at you with its fists
function startBrawl(p, line) {
  p.heat = 0;
  p.warnedHeat = 0;
  p.disp = Math.min(p.disp, 25);
  if (TALK.p === p) endTalk();
  if (p.armed) return turnHostile(p, line);
  p.state = "brawl";
  p.punchT = 0.8;
  p.path = null;
  p.quiet = 0;
  bark(p, line, 1);
  sfx("alert", 0.6);
  peopleEvent("brawl", p.x, p.y, p);
}
// a fistfight: close in and swing every second or so. Beaten down, it gives up; run off and it lets you go
function brawlTick(p, dt) {
  const d = Math.hypot(P.x - p.x, P.y - p.y);
  p.act = "walk";
  p.quiet = 0;
  if (p.hp < 45) return endBrawl(p, "Enough! Enough... you win.", 0.6);
  p.farT = d > 9 ? (p.farT || 0) + dt : 0;
  if (p.farT > 4) return endBrawl(p, "Yeah, run! And stay out of my market!", 0.1);
  if (d > 0.8) steer(p, P.x, P.y, PPL.run * 0.85, dt);
  else brake(p, dt);
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 5, dt);
  if ((p.punchT -= dt) > 0 || d > 1.05) return;
  p.punchT = 0.9 + Math.random() * 0.5;
  sfx("impact", 0.7);
  P.shake = Math.max(P.shake || 0, 0.12);
  bark(p, ["Take that!", "Come on!", "Hah!"][(Math.random() * 3) | 0]);
  if (hurtYou(9, "punch", p)) playerDown();
}
// the fistfight's over: back to the day, sore and wary
function endBrawl(p, line, fear) {
  p.fear = Math.max(p.fear, fear);
  p.disp = Math.max(p.disp, 15);
  settle(p, line);
}
// a hothead hurt in a fistfight it started: the market sees a brawl, not a murder (13j asks; true if it was one)
const brawling = p => p.state === "brawl";
// a hothead doesn't run when its friend is hurt: it comes at you (true if it reacted)
function hotheadReact(o, kind, sev, victim, bond) {
  if (o.temper !== "hothead" || !(sev >= 3 && victim && bond > 0.4)) return false;
  startBrawl(o, "You'll pay for " + victim.name + "!");
  return true;
}
// what a hothead says, and your answers
function hotheadTalk(p, node) {
  const bye = ["Leave.", () => null];
  if (node === "look") return { text: "Then look somewhere else.", opts: [bye] };
  if (node === "drink") return { text: "...Huh. Alright. Maybe you're not so bad.", opts: [["Back to it.", () => "hello"], bye] };
  if (node === "story")
    return { text: p.goal || "Nothing worth telling a stranger.", opts: [["Back to it.", () => "hello"], bye] };
  if (node === "calm") return { text: "Then walk. Before I change my mind.", opts: [bye] };
  if (node === "problem")
    return {
      text: "My problem? Right now, you're my problem.",
      opts: [
        [
          "Easy. I didn't mean anything by it.",
          () => {
            p.heat = 0;
            p.disp = Math.max(0, p.disp - 5);
            return "calm";
          },
        ],
        ["Back down before you get hurt.", () => (startBrawl(p, "Big talk. Let's see it!"), null)],
      ],
    };
  return {
    text:
      p.disp < 35 ? "You again. What." : p.disp > 70 ? "Hey, it's you. What do you need?" : "What do you want? Make it quick.",
    opts: [
      ["Just looking around.", () => "look"],
      S.cr >= 5 && [
        "Buy you a drink? (5 power cells)",
        () => {
          S.cr -= 5;
          p.disp = Math.min(100, p.disp + 20);
          p.heat = 0;
          return "drink";
        },
      ],
      ["What are you saving up for?", () => "story"],
      [
        "What's your problem?",
        () => {
          p.heat += 2;
          return "problem";
        },
      ],
      bye,
    ].filter(Boolean),
  };
}
// once the market is set up: hotheads get their own talk, and the level's own pair lines join in
on("reset", () => {
  Object.assign(PAIR_LINES, LEVEL.pairLines || {});
  for (const p of PEOPLE) if (p.temper === "hothead") p.talk = hotheadTalk;
});

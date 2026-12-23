// ===== the market's people: friendly folk with their own day, who react to you and to each other =====
// Each person (the level's people, content/levels/) loops through tasks: the vendor minds the stall, restocks and sweeps; the warden
// watches the door, walks the floor and stops to chat; the citizen buys a ration, eats on the bench, chats with the
// warden and looks at the planters. Paired tasks wait for the other person (a sale needs the vendor at the stall).
// They notice what you do: gunshots (a silenced one only close by), your gun pointed at them, rounds passing close,
// and anyone being hurt or killed (seen, or heard screaming). How they react depends on who they are:
//  - the citizen runs for the furthest corner, cowers there and screams for the warden;
//  - the vendor puts her hands up when you're close and armed (and lets you rob the till), otherwise ducks;
//  - the warden draws and checks out trouble, warns you to lower a gun pointed at her, and fights you (with the full
//    guard AI, 13c) if you hurt anyone, kill anyone or rob the stall. A robbed vendor runs to tell her.
// Social ties: each remembers how they feel about you (disp, 0..100) and fear; harm to someone they're close to
// (bonds) counts double or triple. After a quiet spell they go back to their day, but the memory stays: a scared
// vendor won't sell to you, a frightened citizen backs away. Talking to them: 13k-talk.
const PEOPLE = [];
// a shot fired: rounds passing close, and the bang itself (a silenced one only close by)
on("shot", d => {
  peopleNearMiss(d.ax, d.ay, d.bx, d.by, d.who);
  peopleEvent("shot", d.x, d.y, null, d.quiet);
});
const PPL = { walk: 0.78, run: 2.5, see: 12, hearLoud: 14, hearQuiet: 3, cry: 8, help: 16, calmT: 20, warnT: 3, till: 60 };
const SEV = { brawl: 1, shot: 1, aimed: 1.5, near: 2, scream: 2, body: 2.5, rob: 2.5, hurt: 3, kill: 4 };
// what they say to each other on paired tasks, a pair at a time, by who does the task
const PAIR_LINES = {
  "pell-quay": [
    ["One ration brick, Mother.", "Two power cells. Don't drop it this time."],
    ["Any fruit come down from the farm decks?", "Fruit? On this deck? Dream on, child."],
  ],
  "dace-pell": [
    ["Quiet shift, Pell?", "Quiet as a sealed lock, Warden."],
    ["Heard you got your berth papers.", "Three more shifts and I'm gone."],
    ["Stay out of the south corridor.", "I know, I know. The Unvoted."],
  ],
};
const CALLS = {
  vendor: ["Charge packs! Noise-makers! Stims!", "Fresh stock, fair prices!", "Power cells first, questions after!"],
  guard: ["Keep it civil.", "Market's under watch.", "Move along, nothing to see."],
  citizen: ["...three more shifts.", "Ration bricks again.", "Wonder what the farm decks smell like."],
};
// their bodies: the guard set (walking, aiming, crouching) plus hands-up; what they do is acted (13t)
function peopleSet(o) {
  const w = { ...LOOK, belt: 15, cy: {}, ...o };
  return { ...personSet(w), hands: voxPerson(w, "hands") };
}
const PEOPLE_VOX = {};
// put everyone back at the start of their day
function resetPeople() {
  PEOPLE.length = 0;
  if (TALK.p) endTalk();
  TALK.left = null;
  for (const d of LEVEL.people || []) addPerson(d, LEVEL.market[d.tasks[0].at]);
}
// put one person (a level's `people` entry) in the room at a spot { x, y, fa }; returns them (the intro's man, who walks
// with you from level to level, comes in this way: 18u)
function addPerson(d, s0) {
  PEOPLE_VOX[d.id] = PEOPLE_VOX[d.id] || peopleSet(d.wear);
  const p = {
    ...d,
    x: s0.x,
    y: s0.y,
    fa: s0.fa,
    vx: 0,
    vy: 0,
    ph: 0,
    mv: false,
    hp: d.role === "guard" ? 130 : 100,
    dead: false,
    vox: PEOPLE_VOX[d.id],
    ti: 0,
    tT: 0,
    state: "calm",
    act: "walk",
    disp: 60, // how they feel about you, 0..100
    fear: 0,
    quiet: 99, // seconds since the last trouble they noticed
    aimedT: 0,
    sd: Math.random() * 9,
    flash: 0,
    fl: 0,
    fdx: 0,
    fdy: 0,
    callT: 6 + Math.random() * 10,
  };
  PEOPLE.push(p);
  return p;
}
// what someone says in trouble: their own words for it (`says` in the level's `people`), or the market's
const lineOf = (p, key, line) => (p.says && p.says[key]) || line;
const personById = id => PEOPLE.find(p => p.id === id);
// every frame: what each person does, by state
function peopleTick(dt) {
  for (const p of PEOPLE) {
    if (p.dead) {
      p.dieT = (p.dieT || 0) + dt;
      continue;
    }
    if (p.enemy) {
      // turned on you: it lives on as a guard in ENEMIES; follow it, and mourn it when it falls
      p.x = p.enemy.x;
      p.y = p.enemy.y;
      p.fa = p.enemy.fa;
      if (p.enemy.dead) {
        p.dead = true;
        p.dieT = 0;
        peopleEvent("kill", p.x, p.y, p);
      }
      continue;
    }
    p.quiet += dt;
    p.flash -= dt;
    p.fear = Math.max(0, p.fear - dt * 0.01);
    watchAim(p, dt);
    if (p.state === "calm" || p.state === "alarmed") spotBodies(p);
    if (TALK.p === p && p.state === "calm") listenTo(p, dt);
    else if (p.state === "calm") calmPerson(p, dt);
    else if (p.state === "brawl")
      brawlTick(p, dt); // a hothead's fistfight (13o)
    else if (p.state === "flee") {
      p.act = "run";
      if (!p.hideAt) p.hideAt = hideSpot(p);
      if (steer(p, p.hideAt[0], p.hideAt[1], PPL.run, dt)) p.state = "cower";
    } else if (p.state === "cower") {
      p.act = "cower";
      brake(p, dt);
      turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 2, dt);
      if (p.quiet > PPL.calmT) settle(p, "...is it over?");
    } else if (p.state === "surrender") {
      p.act = "hands";
      brake(p, dt);
      turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
      // robbed: once you step back she runs to tell the warden
      if (p.robbed && !p.reported && Math.hypot(P.x - p.x, P.y - p.y) > 2.2) reportRobbery(p);
      else if (p.quiet > PPL.calmT * 0.6 && Math.hypot(P.x - p.x, P.y - p.y) > 5) settle(p, "Gone. Thank the decks.");
    } else if (p.state === "report") {
      const g = PEOPLE.find(o => o.role === "guard" && !o.dead && !o.enemy);
      if (!g) p.state = "cower";
      else if (steer(p, g.x, g.y, PPL.run, dt) || Math.hypot(g.x - p.x, g.y - p.y) < 1.3) {
        bark(p, "Warden! I've been robbed! That one!", 1);
        p.state = "cower";
        p.quiet = 0;
        confront(g);
      }
    } else if (p.state === "alarmed") {
      // the warden checks out trouble, gun drawn
      p.act = "aim";
      if (steer(p, p.goTo[0], p.goTo[1], PPL.walk * 1.6, dt)) turnTo(p, p.fa + Math.sin(TIME * 1.5 + p.sd) * dt, 2, dt);
      if (p.quiet > 12) settle(p, lineOf(p, "clear", "All clear. Back to it."));
    } else if (p.state === "confront") {
      // the warden walks up to you to settle the robbery; run off and she treats you as hostile
      p.act = "walk";
      const d = Math.hypot(P.x - p.x, P.y - p.y);
      if (d > 1.4) steer(p, P.x, P.y, PPL.walk * 1.8, dt);
      else {
        brake(p, dt);
        turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
        if (!TALK.p) startTalk(p, "confront");
      }
      p.runT = d > 9 ? (p.runT || 0) + dt : 0;
      if (p.runT > 6) turnHostile(p, "Running? Wrong choice.");
    }
  }
}
// whoever talks with you stands where they are (and turns to you: 13k talkStep)
function listenTo(p, dt) {
  p.act = "idle";
  brake(p, dt);
}
// a calm person: keep away from you if scared, otherwise get on with the day
function calmPerson(p, dt) {
  const d = Math.hypot(P.x - p.x, P.y - p.y);
  if (crowdCheck(p, dt, d)) return; // standing in their face (13o)
  if (p.fear > 0.3 && d < 2.5 && p.role !== "guard") {
    // too close for comfort: back off
    p.act = "walk";
    steer(p, p.x + ((p.x - P.x) / d) * 2, p.y + ((p.y - P.y) / d) * 2, PPL.walk * 1.4, dt);
    if (Math.random() < dt * 0.5) bark(p, "Stay back from me.");
    return;
  }
  const k = p.tasks[p.ti],
    s = LEVEL.market[k.at];
  if (!steer(p, s.x, s.y, PPL.walk, dt)) {
    p.act = "walk";
    return;
  }
  p.act = k.act;
  if (!p.tT) p.tT = k.t[0] + Math.random() * (k.t[1] - k.t[0]);
  if (k.with) {
    // a paired task: wait for the other one to be ready, then trade lines
    const m = personById(k.with),
      mk = m && m.tasks[m.ti],
      ready =
        m &&
        !m.dead &&
        !m.enemy &&
        m.state === "calm" &&
        (k.act === "buy" ? m.act === "mind" : m.act === "chat" && mk.with === p.id);
    if (!ready) {
      turnTo(p, s.fa, 2, dt);
      if ((p.waitT = (p.waitT || 0) + dt) > 25) nextTask(p);
      return;
    }
    p.waitT = 0;
    turnTo(p, Math.atan2(m.y - p.y, m.x - p.x), 2.5, dt);
    const key = [p.id, m.id].sort().join("-"),
      lines = PAIR_LINES[key],
      first = p.id < m.id,
      beat = Math.floor(((p.pairT = (p.pairT || 0) + dt) + (first ? 1.6 : 0)) / 3.2);
    if (lines && beat !== p.beat) {
      p.beat = beat;
      bark(p, lines[Math.floor(beat / 1) % lines.length][first ? 0 : 1], 1);
    }
  } else {
    const sweep = k.act === "watch" ? 1 : k.act === "look" ? 0.4 : 0.15;
    turnTo(p, s.fa + Math.sin(TIME * 0.6 + p.sd) * sweep, 1.5, dt);
    // now and then a call out to the market (the vendor's wares, the warden's word, the citizen's mutter)
    if ((p.callT -= dt) <= 0 && d < 8 && !DEAL.id) {
      p.callT = 12 + Math.random() * 10;
      const c = p.calls || CALLS[p.role];
      if (!p.hidden) bark(p, c[(Math.random() * c.length) | 0]); // (someone not there says nothing)
    }
  }
  if ((p.tT -= dt) <= 0) nextTask(p);
}
// move a person on to the next task in their loop
function nextTask(p) {
  p.ti = (p.ti + 1) % p.tasks.length;
  p.tT = 0;
  p.pairT = 0;
  p.waitT = 0;
  p.path = null;
}
// back to the day after trouble, with a word
function settle(p, line) {
  p.state = "calm";
  p.hideAt = null;
  p.path = null;
  bark(p, line);
}
// the hiding place furthest from you that's open
function hideSpot(p) {
  return LEVEL.market.hide.slice().sort((a, b) => Math.hypot(b[0] - P.x, b[1] - P.y) - Math.hypot(a[0] - P.x, a[1] - P.y))[0];
}
// is your gun pointed at this person (aiming in, crosshair on them, in sight, not far)
function watchAim(p, dt) {
  const d = Math.hypot(p.x - P.ex, p.y - P.ey);
  const on =
    S.armed &&
    P.ads > 0.5 &&
    d < 8 &&
    Math.abs(angDiff(P.a, Math.atan2(p.y - P.ey, p.x - P.ex))) < Math.max(0.06, 0.3 / d) &&
    los(P.ex, P.ey, p.x, p.y);
  p.aimedT = on ? p.aimedT + dt : Math.max(0, p.aimedT - dt * 2);
  if (!on || p.aimedT < 0.4) return;
  p.quiet = 0;
  if (p.role === "vendor" && p.state !== "surrender") surrender(p);
  else if (p.role === "citizen" && p.state !== "flee" && p.state !== "cower") flee(p, "Don't shoot! Please!");
  else if (p.role === "guard") {
    if (!p.warned) {
      p.warned = true;
      bark(p, lineOf(p, "gun", "Lower your weapon. Now."), 1);
    }
    if (p.aimedT > PPL.warnT) turnHostile(p, lineOf(p, "warned", "You were warned."));
  }
}
// something happened at (x, y) (to victim, if anyone): tell everyone who saw or heard it, and let them react.
// quiet: a silenced shot, heard only close by
// quiet: a silenced shot, or a silent takedown, heard only close by
function peopleEvent(kind, x, y, victim, quiet) {
  for (const o of PEOPLE) {
    if (o.dead || o.enemy || o === victim) continue;
    const d = Math.hypot(o.x - x, o.y - y),
      sees = d < PPL.see && los(o.x, o.y, x, y),
      hears = d < (kind === "shot" ? (quiet ? PPL.hearQuiet : PPL.hearLoud) : quiet ? 2 : PPL.cry);
    if (kind === "shot" ? hears : sees || hears) witness(o, kind, x, y, victim);
  }
}
// o takes in what happened: likes you less and fears you more, twice or three times over if it was done to a friend
function witness(o, kind, x, y, victim) {
  const sev = SEV[kind],
    bond = victim && victim.role ? o.bonds[victim.id] || 0.2 : 0;
  o.disp = Math.max(0, o.disp - sev * 6 * (1 + bond * 2));
  o.fear = Math.min(1, o.fear + sev * 0.15 * (1 + bond));
  o.quiet = 0;
  emit("witness", { who: o, kind, sev: sev * (1 + bond), x, y, victim }); // their mind takes it in too (18wd)
  react(o, kind, sev, x, y, victim, bond);
}
// a body in plain view (a guard's or one of their own) that this person hasn't seen yet
function spotBodies(p) {
  for (const b of [...ENEMIES, ...PEOPLE]) {
    if (!b.dead || b.enemy || b.hidden || (p.saw && p.saw.includes(b))) continue;
    const d = Math.hypot(b.x - p.x, b.y - p.y);
    if (d > 7 || Math.abs(angDiff(p.fa, Math.atan2(b.y - p.y, b.x - p.x))) > 1.3 || !los(p.x, p.y, b.x, b.y)) continue;
    (p.saw = p.saw || []).push(b);
    witness(p, "body", b.x, b.y, b);
  }
}
// how each kind of person reacts
function react(o, kind, sev, x, y, victim, bond) {
  if (hotheadReact(o, kind, sev, victim, bond)) return; // a hothead comes at you instead (13o)
  if (o.role !== "guard" && mindSnap(o)) return; // who they are decides first: some come at you, some run (18wd)
  const near = Math.hypot(P.x - o.x, P.y - o.y) < 7;
  if (o.role === "citizen") {
    if (o.state !== "flee" && o.state !== "cower")
      flee(
        o,
        kind === "body"
          ? bond > 0.5
            ? victim.name + "?! No, no, no!"
            : "Someone's dead! Warden!"
          : victim && bond > 0.5
            ? kind === "kill"
              ? "No! " + victim.name + "!"
              : "Leave them alone!"
            : "Shooting! Run!",
      );
    if (victim || kind === "near") callHelp(o);
  } else if (o.role === "vendor") {
    if (o.state === "report") return;
    if (near && S.armed && sev >= 1.5) surrender(o);
    else if (o.state === "calm") {
      o.state = "cower";
      bark(o, kind === "kill" ? "Oh, no. No no no." : "Get down!", 1);
    }
  } else if (o.role === "guard") {
    if (sev >= 3)
      turnHostile(
        o,
        lineOf(o, "fight", victim && bond > 0.5 ? "You'll pay for " + victim.name + "!" : "That's it. You're done!"),
      );
    else if (o.state === "calm" || o.state === "alarmed") {
      o.state = "alarmed";
      o.goTo = [x, y];
      o.path = null;
      bark(
        o,
        lineOf(
          o,
          kind,
          kind === "shot" ? "Who's firing in my market?" : kind === "body" ? "A body. Who did this?" : "What's going on?",
        ),
        1,
      );
    }
  }
}
// a person runs for cover, with a line
function flee(p, line) {
  p.state = "flee";
  p.hideAt = null;
  p.path = null;
  bark(p, line, 1);
}
// a person gives up: hands up, stays put
function surrender(p) {
  p.state = "surrender";
  p.path = null;
  bark(p, "Don't shoot! Take the till, just take it!", 1);
}
// a scream for the warden: she hears it from across the market and comes running
function callHelp(p) {
  if (p.called > TIME) return;
  p.called = TIME + 6;
  bark(p, "Warden! Help!", 1);
  const g = PEOPLE.find(o => o.role === "guard" && !o.dead && !o.enemy);
  if (g && Math.hypot(g.x - p.x, g.y - p.y) < PPL.help && (g.state === "calm" || g.state === "alarmed")) {
    g.state = "alarmed";
    g.goTo = [p.x, p.y];
    g.path = null;
    g.quiet = 0;
  }
}
// your round hit a person
function hurtPerson(p, dmg, dx, dy) {
  p.hp -= dmg;
  p.flash = 0.1;
  noteHit(p, p.x, p.y, 0.55, dx, dy, dmg); // a flinch where it was hit (13r)
  p.quiet = 0;
  p.disp = 0;
  bark(p, p.role === "citizen" ? "Aaah! Why?!" : "Agh!", 1);
  burst(p.x - dx * 0.1, p.y - dy * 0.1, 0.55, 8, [2, 3, 12]);
  if (p.hp <= 0) {
    p.dead = true;
    p.dieT = 0;
    p.ddx = dx;
    p.ddy = dy;
    sfx("kill");
    peopleEvent("kill", p.x, p.y, p);
    return;
  }
  sfx("hitb");
  if (brawling(p)) return peopleEvent("brawl", p.x, p.y, p); // a fistfight it started: it fights on (13o)
  peopleEvent("hurt", p.x, p.y, p);
  if (p.role === "guard") turnHostile(p, lineOf(p, "hurt", "Big mistake."));
  else if (p.role === "vendor") surrender(p);
  else {
    flee(p, "Aaah! Help!");
    callHelp(p);
  }
}
// a person struck with the gun butt
function strikePerson(p, c, s, dmg = 28) {
  P.shake = Math.max(P.shake, 0.12);
  sfx("impact");
  hurtPerson(p, dmg, c, s);
  emit(p.dead ? "kill" : "hurt", { who: p, dmg, how: "strike" });
}
// is (x, y) on your storey: on a level with floor heights (`floorh`) a person a gallery above or below is not in reach, however near
function onMyFloor(x, y) {
  const fh = CUR.fh,
    at = (x, y) => fh[clamp(y | 0, 0, MH - 1) * MW + clamp(x | 0, 0, MW - 1)];
  return !fh || Math.abs(at(x, y) - at(P.x, P.y)) <= 1;
}
// the person in front of you within reach r (for talking, striking, robbing)
function personInFront(r) {
  const c = Math.cos(P.a),
    s = Math.sin(P.a);
  let best = null,
    bd = r;
  for (const p of PEOPLE) {
    if (p.dead || p.enemy || p.hidden || !onMyFloor(p.x, p.y)) continue;
    const dx = p.x - P.x,
      dy = p.y - P.y,
      d = Math.hypot(dx, dy);
    if (d < bd && (dx * c + dy * s) / (d || 1) > 0.5) {
      bd = d;
      best = p;
    }
  }
  return best;
}
// a round passed close by: that person reacts as if shot at
function peopleNearMiss(ax, ay, bx, by, hit) {
  const dx = bx - ax,
    dy = by - ay,
    L2 = dx * dx + dy * dy || 1;
  for (const p of PEOPLE) {
    if (p.dead || p.enemy || p === hit) continue;
    const t = clamp(((p.x - ax) * dx + (p.y - ay) * dy) / L2, 0, 1);
    if (t > 0 && Math.hypot(ax + dx * t - p.x, ay + dy * t - p.y) < 0.8) {
      p.quiet = 0;
      p.disp = Math.max(0, p.disp - 15);
      react(p, "near", SEV.near, p.x, p.y, null, 0);
    }
  }
}
// rob the vendor's till (she has her hands up)
function robTill(p) {
  S.cr += PPL.till;
  S.res += 12;
  p.robbed = PPL.till;
  p.disp = 0;
  p.quiet = 0;
  sfx("tink");
  toast("+" + PPL.till + " power cells, +12 charge packs", 1.6);
  bark(p, "Take it... take it and go.", 1);
  peopleEvent("rob", p.x, p.y, p);
  emit("rob", { who: p, cr: PPL.till }); // a crime for the factions to hear of (18wf)
}
// the robbed vendor goes to tell the warden, if there is one to tell
function reportRobbery(p) {
  p.reported = true;
  const g = PEOPLE.find(o => o.role === "guard" && !o.dead && !o.enemy);
  if (!g) return (p.state = "cower");
  p.state = "report";
  p.path = null;
}
// the warden comes to settle a robbery with you
function confront(g) {
  if (g.enemy || g.dead) return;
  g.state = "confront";
  g.path = null;
  g.runT = 0;
  bark(g, "You. Stay right there.", 1);
}
// the warden stops being friendly: she becomes a guard (13c) fighting you, only you; the Unvoted aren't told
function turnHostile(p, line) {
  if (p.enemy || p.dead) return;
  const e = mkFoe({ name: p.name, x: p.x, y: p.y, fa: Math.atan2(P.y - p.y, P.x - p.x) });
  Object.assign(e, {
    hp: p.hp,
    vox: p.vox,
    deck: true, // one of the market's own: never calls the Unvoted, not in their roll calls
    net: null,
    aggro: true,
    callT: Infinity,
    sus: 1,
    st: "fight",
    lk: [P.x, P.y],
    lkT: TIME,
    t: 2,
    t2: 0,
    cd: 0.6,
  });
  ENEMIES.push(e);
  p.enemy = e;
  p.state = "fight";
  if (TALK.p === p) endTalk();
  bark(e, line, 1);
  sfx("alert");
}
// draw one of the market's people
function drawPerson(p) {
  const b = personBody(p),
    draw = () => drawVox(b.m, b.x, b.y, b.fa, b.flash, b.oz, b.lean, personLight(p.x, p.y));
  return p.dead ? draw() : talkFace(p, b.m, draw);
}
// how the person looks this frame (model, place, facing, lift and lean), like enemyBody for guards
function personBody(p) {
  const v = p.vox;
  if (p.dead) return Object.assign(fallBody(p, v), { flash: false }); // falls like a guard (13r), resting on the deck
  // what they're doing (13t); the plain poses where no act fits, or until its bodies are made
  const settle = gaitSettle(p),
    a = actPerson(p),
    [ox, oy] = gaitOffset(p, p.ph);
  let m = settle && !p.react ? poseModel(v, settle) : a.m,
    bp;
  if (!m && p.act === "hands") m = v.hands;
  else if (!m && p.act === "cower") m = v.crouch;
  else if (!m) {
    const mode = stairMode(p) || (p.gait === "run" || p.gait === "brisk" ? p.gait : null);
    m = (bp = bodyPose(v, p.ph, p.mv, p.act === "aim", 0, mode)).m;
  }
  const b = { m, x: p.x + ox, y: p.y + oy, fa: a.fa, flash: p.flash > 0, oz: bp ? bp.oz : 0, lean: [p.vx * 0.04, p.vy * 0.04] };
  if (p.react) reactBody(p, b, v, reactBase(p, v, m)); // the flinch where it was hit (13r)
  return b;
}
// the person you could talk to: in front of you, close, and not running or hiding from you
function talkTarget() {
  if (P.drag || P.down > 0) return null;
  const p = personInFront(1.6);
  return p && ["calm", "surrender", "alarmed", "lead", "follow"].includes(p.state) ? p : null; // (lead: walking you somewhere, 18u)
}

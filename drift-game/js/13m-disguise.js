// ===== disguises: hide a body, take a downed guard's uniform and walk among them =====
// By a downed guard: E (A) searches it (18e-loot): take its uniform, then wear it from the Apparel screen; drag it from there. Drag a body to a stash
// spot in the level (a cargo bin, `stash` in the level file) to hide it for good: nobody stumbles on a hidden body.
// In a guard's uniform the others don't see a stranger, so the normal sight check stops. What gives you away instead
// (disguiseGain): standing close (in their face), hanging about near them, running, crouching, pointing your gun at
// them, and being seen dragging or stripping a body. Wary guards (a body was found, 13n) look twice as hard; a guard
// who knew the one you took the uniform from (they share a talk spot) knows the face better. Half-sure, a guard walks
// up and questions you (askTick): bluff, pull rank, pay them off or walk away. Fail and it's a fight, and once one
// guard has seen through it, the radio tells the rest: the disguise is blown until the room resets.
// stat("disguise", 1) scales how fast they grow suspicious, stat("speech", 0) improves every answer (skills, gear).
const DISGUISE = {
  near: 3.2, // within this they start to notice you hanging about...
  face: 1.4, // ...and within this you're in their face
  linger: 0.05, // suspicion a second just for being near (more the closer)
  close: 0.3, // and on top within face range
  run: 0.22,
  crouch: 0.25,
  aim: 0.9, // your gun on them
  wary: 1.8, // a wary guard looks this much harder
  knows: 1.7, // ...and one who knew the wearer
  ask: 0.3, // half-sure: walk up and question you
  cleared: 50, // seconds a guard who let you go keeps an easier eye on you
};
// a bribe is paid in power cells (S.cr, the station's money): base for a green trooper alone, more for rank, a heavy
// or an elite, each other guard on its net (more to share it with, more to lose) and on alert after a body
const BRIBE = { base: 3, rank: 1.5, heavy: 1.5, elite: 2, team: 0.25, alert: 1.5 };
// how many power cells this guard wants to look the other way
function bribeCost(e) {
  const team = ENEMIES.filter(o => !o.dead && o !== e && sameNet(o, e)).length;
  return Math.round(
    BRIBE.base *
      (1 + (e.rank ?? 0.5) * BRIBE.rank) *
      (e.heavy ? BRIBE.heavy : 1) *
      (e.elite ? BRIBE.elite : 1) *
      (1 + team * BRIBE.team) *
      (e.drawn ? BRIBE.alert : 1),
  );
}
// the body left behind: a guard in its plain undersuit
let STRIPPED = null;
const strippedVox = () =>
  (STRIPPED = STRIPPED || personSet({ ...EO, suit: 14, dark: 0, acc: 14, helmet: undefined, visor: 0, pack: null }));
// a body you could strip: a dead guard of the Unvoted (not the market's warden), still in its uniform
const canStrip = b => b && b.dead && !b.stripped && !b.deck && !PEOPLE.includes(b) && ENEMIES.includes(b);
// the stash spot by you, if any (level data: stash: [{ x, y, n }])
function stashNear() {
  for (const s of LEVEL.stash || []) if (Math.hypot(s.x - P.x, s.y - P.y) < 1.4) return s;
  return null;
}
// the prompt by a body: hide it (dragging it by a stash), let go, or search it (18e: take what it carries, a guard's
// uniform among it, and drag it from there)
function bodyPrompt(b) {
  const st = P.drag && stashNear();
  if (st) return setPrompt("Hide the body in the " + st.n, () => stashBody(P.drag, st));
  if (P.drag) return setPrompt("Let go of the body", () => toggleDrag(b));
  const q = { who: b, n: null, act: null };
  emit("bodyprompt", q); // a system may offer something else (15f: grab it on the run)
  if (q.act) return setPrompt(q.n, q.act);
  setPrompt("Search the body", () => emit("search", { who: b }));
}
// take a downed guard's uniform off it: the body is left in its undersuit, the uniform is yours to wear (wearUniform)
function stripUniform(b) {
  b.stripped = true;
  b.vox = strippedVox();
  return uniformOf(b);
}
// the uniform a guard wears, as you'd wear it: whose it was, heavy or not, who knew the wearer, and the look
function uniformOf(b) {
  // the guards who knew the wearer: those who share a talk spot with it
  const spots = (b.duties || []).filter(d => d.kind === "talk").map(d => d.talk),
    mates = ENEMIES.filter(o => o !== b && (o.duties || []).some(d => d.kind === "talk" && spots.includes(d.talk))).map(
      o => o.name,
    );
  const { gun, ...v } = b.heavy ? { ...EO, build: 2 } : EO; // the uniform, not the guard's gun
  return {
    name: b.name,
    heavy: !!b.heavy,
    mates,
    look: { ...v, skin: LOOK.skin, plates: {}, hood: null, mask: null, goggles: null, coat: false, strap: null },
  };
}
// put on a uniform you took (u from stripUniform): you look like one of them from now on
function wearUniform(u) {
  P.disguise = u;
  buildPlayer();
  sfx("takedown", 0.4);
  emit("disguise", { on: true, who: u });
  toast("You're in " + u.name + "'s uniform. Keep your distance, don't hang about, don't run or crouch near them.", 3.2);
}
// take the uniform off again: you put other clothes on (18e), or the room resets
function dropDisguise() {
  if (!P || !P.disguise) return;
  P.disguise = null;
  buildPlayer();
  emit("disguise", { on: false });
}
on("reset", dropDisguise);
// hide the body you drag in a stash spot: out of sight for good
function stashBody(b, st) {
  P.drag = null;
  b.hidden = true;
  b.x = st.x;
  b.y = st.y;
  sfx("impact", 0.5);
  toast("Body hidden in the " + st.n + ". Nobody will stumble on it.", 2);
  emit("bodyhidden", { who: b });
}
// how fast a guard grows suspicious of you in a uniform (per second), or null when the disguise doesn't count with it
// (blown, the alarm is up, or this guard has already seen through it)
function disguiseGain(e, see, d) {
  const D = P.disguise;
  if (!D || D.blown || HOSTILE || e.deck) return null;
  if (!see) return 0;
  if (P.drag || P.stripT > 0.25) return 3; // seen hauling or stripping a body: that's no guard
  let g = 0;
  if (d < DISGUISE.near) g += DISGUISE.linger + DISGUISE.linger * 3 * (1 - d / DISGUISE.near) ** 2;
  if (d < DISGUISE.face) g += DISGUISE.close * (1 - d / DISGUISE.face + 0.4);
  g *= 0.55 + 0.45 * P.vis; // a face in the dark is harder to make out
  if (d < 8) {
    if (P.run && P.spd > 2) g += DISGUISE.run;
    if (P.cr > 0.5) g += DISGUISE.crouch;
    if (S.armed && P.ads > 0.5 && Math.abs(angDiff(P.a, Math.atan2(e.y - P.ey, e.x - P.ex))) < Math.max(0.08, 0.4 / d))
      g += DISGUISE.aim;
  }
  if (e.wary || e.drawn) g *= DISGUISE.wary;
  if (D.mates.includes(e.name)) g *= DISGUISE.knows;
  if ((e.cleared || 0) > TIME) g *= 0.35;
  if ((e.watchT || 0) > TIME) g = Math.max(g, 0.1) * 1.5; // you walked off on it: it keeps an eye on you
  return g * stat("disguise", 1) * (0.85 + e.rank * 0.4); // drilled guards are sharper
}
// a guard half-sure about you walks up to ask; true if it does (instead of the usual "who's there?")
function disguiseAsk(e) {
  if (!P.disguise || P.disguise.blown || HOSTILE || e.deck || (e.cleared || 0) > TIME) return false;
  e.ask = { t: 0, lost: 0 };
  e.inv = null;
  e.path = null;
  bark(e, e.drawn ? "You. Stop right there. Let me see you." : "Hey. You. Hold up a moment.", 1);
  sfx("sus");
  return true;
}
// a guard on its way to question you: walk up, then talk. Running off while it's asking is as good as a confession
function askTick(e, dt) {
  const A = e.ask,
    d = Math.hypot(P.x - e.x, P.y - e.y);
  if (!P.disguise || P.disguise.blown) return void (e.ask = null);
  if (A.talked && !TALK.p) {
    // you walked out of the talk: as good as walking off
    e.sus = 0.85;
    e.watchT = TIME + 12;
    endAsk(e);
    bark(e, "Hey! Don't walk away from me!");
    return false;
  }
  A.t += dt;
  A.lost = los(e.x, e.y, P.ex, P.ey) && d < 10 ? 0 : A.lost + dt;
  if (A.lost > 4) {
    // lost you: suspicious still, so it searches where you went
    e.ask = null;
    e.sus = Math.max(e.sus, 0.6);
    e.inv = [P.x, P.y];
    e.invT = 3;
    bark(e, "Where'd that one go?");
    return false;
  }
  if (P.run && P.spd > 2 && d > 2) {
    e.sus += dt * 0.9;
    if (e.sus >= 1) return void spotted(e);
  }
  if (d > 1.35) {
    steer(e, P.x, P.y, AI.walk * (d > 4 ? 1.5 : 1.1), dt);
    return true;
  }
  brake(e, dt);
  turnTo(e, Math.atan2(P.y - e.y, P.x - e.x), 4, dt);
  if (!TALK.p && !GRAB.on && !(P.down > 0)) {
    A.talked = true;
    startTalk(Object.assign(e, { talk: disguiseTalk }), "ask");
  }
  return true;
}
// the odds of each answer working on this guard, 0 to 1
function askOdds(e) {
  const sp = stat("speech", 0),
    D = P.disguise,
    hard = (e.drawn ? 0.2 : 0) + (D.mates.includes(e.name) ? 0.3 : 0);
  return {
    bluff: clamp(0.7 + sp * 0.08 - hard - e.rank * 0.25, 0.05, 0.95),
    rank: clamp((D.heavy ? 0.65 : 0.3) + sp * 0.08 - e.rank * 0.35 - hard * 0.5, 0.05, 0.95),
    bribe: clamp(1.05 - e.rank * 0.9 + sp * 0.05 - hard * 0.5, 0.05, 0.95),
  };
}
const oddsText = k => Math.round(k * 100) + "%";
// what a questioning guard says, and your answers (13k shows it). Each answer rolls its odds once
function disguiseTalk(e, node) {
  const D = P.disguise,
    o = askOdds(e),
    who = D.name;
  if (node === "pass")
    return {
      text: e.drawn ? "...Fine. Keep your eyes open, there's a killer loose." : "...Right. Move along, then.",
      opts: [["Leave.", () => null]],
    };
  if (node === "blown")
    return {
      text: D.mates.includes(e.name)
        ? "That's " + who + "'s tag. I know " + who + ". Where is " + who + "?!"
        : "Nobody by that name on this deck. Hands up!",
      opts: [["...", () => (endAsk(e), spotted(e), null)]],
    };
  const tryIt = (k, cost) => () => {
    if (cost) S.cr -= cost; // power cells (the money), paid whether it works or not
    if (Math.random() < k) {
      e.sus = 0;
      e.cleared = TIME + DISGUISE.cleared;
      endAsk(e);
      return "pass";
    }
    return "blown";
  };
  return {
    text: e.drawn
      ? "Body on the deck and you're wandering about. Name and squad. Now."
      : "Don't know your face. Who are you with?",
    opts: [
      ['Bluff: "' + who + '. Transferred up from the lower decks." (' + oddsText(o.bluff) + ")", tryIt(o.bluff)],
      ['Pull rank: "Back to your post, trooper. That\'s an order." (' + oddsText(o.rank) + ")", tryIt(o.rank)],
      S.cr >= bribeCost(e) && [
        'Pay them off: "' + bribeCost(e) + ' power cells says you never saw me." (' + oddsText(o.bribe) + ")",
        tryIt(o.bribe, bribeCost(e)),
      ],
      [
        "Say nothing and walk away.",
        () => {
          e.sus = 0.8;
          endAsk(e);
          e.watchT = TIME + 12;
          bark(e, "Hey! I'm watching you.");
          return null;
        },
      ],
    ].filter(Boolean),
  };
}
// the questioning is over, one way or another
function endAsk(e) {
  e.ask = null;
  e.inv = null;
  e.path = null;
}
// a guard has seen through it: the disguise is blown for good (they radio it round). Returns what it shouts
function disguiseBlown(e) {
  const D = P.disguise;
  if (!D || D.blown || e.deck) return null;
  D.blown = true;
  endAsk(e);
  emit("disguise", { on: true, blown: true, who: e });
  setTimeout(() => toast("Disguise blown. They know what you look like now.", 2.4), 0);
  return D.mates.includes(e.name) ? "You're not " + D.name + "! Intruder!" : "That's not one of ours! Intruder!";
}
// a guard's own job before its calm routine: questioning you, or carrying off a body (13n). True if busy with one
function calmJob(e, dt) {
  if (e.ask) return askTick(e, dt);
  if (e.collect) return collectTick(e, dt);
  return false;
}

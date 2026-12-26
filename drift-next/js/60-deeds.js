// ===== deeds: the game notices what you do. Everything that matters is a note (`deedNote`), and a table of deeds reads the notes =====
// A deed is something worth telling, never a count. It is only one when somebody could have hurt, caught or refused you, and it counts once in
// a place and three times in all, so nothing is gained by doing it again and again.
// What a deed gives you is not decided here: who wants to know asks `onDeed(fn)`. 61 does: it leans your moves (24a).
// Loaded last: it wraps functions of other files by name. Yours are one fact of the ledger ("deeds"), so they are saved. Test: tools/deeds.js
//   note kinds: woke, hurt, fell, took, late, shot, load, hit (you), crate, lamp, fling, lost, won, fled, again (you lost and stand there again),
//               fact (key, now, was), words (a push in a talk), move (haggling), deal (a sale), pot (cards), near, down, sky (in space), here (a place opens)
// craft: what it belongs to; on: which notes it reads; is(e, F): is this it? F: what this fight was so far (deedFight)
const GREAT_DEEDS = {
  // ---- moving ----
  late: { craft: "moving", say: "Three times out of the way at the last instant", on: "late", is: (e, F) => F.late >= 3 },
  airhit: { craft: "moving", say: "You hit somebody while you were in the air", on: "hurt", is: e => e.mine && e.air > 0.12 && e.awake },
  slidehit: { craft: "moving", say: "You hit somebody out of a slide", on: "hurt", is: e => e.mine && e.slid < 0.35 && e.awake },
  clean: { craft: "moving", say: "They never touched you", on: "won", is: (e, F) => !F.hits && F.downs.length >= 3 },
  behind: { craft: "moving", say: "You got behind somebody who was shooting at you", on: "hurt", is: e => e.mine && e.awake && e.shooter && e.back },
  crossed: { craft: "moving", say: "Across the room, under fire, without a shot", on: "crossed", is: () => true },
  theirs: { craft: "moving", say: "They hit each other", on: "hurt", is: e => e.how === "theirs" },
  fled: { craft: "moving", say: "You were losing, and you got away", on: "fled", is: (e, F) => F.low <= 2 && F.hits > 0 },
  // ---- shooting ----
  far: { craft: "shooting", say: "From very far", on: "fell", is: e => e.how === "gun" && e.d > 16 },
  twoinone: { craft: "shooting", say: "Two with one shot", on: "fell", is: (e, F) => F.inShot >= 2 },
  peek: { craft: "shooting", say: "The moment he looked round the corner", on: "hurt", is: e => e.how === "gun" && e.awake && e.out < 0.6 },
  oneload: { craft: "shooting", say: "The whole fight on what was in your gun", on: "won", is: (e, F) => F.shots > 0 && !F.loads && F.guns.size < 2 && F.downs.length >= 3 },
  straight: { craft: "shooting", say: "Three down, and not a shot missed", on: "fell", is: (e, F) => F.straight >= 3 },
  lampout: { craft: "shooting", say: "You shot out the light, and they lost you", on: "lost", is: (e, F) => F.t - F.lamp < 12 },
  dry: { craft: "shooting", say: "Your gun was empty, and still you won", on: "won", is: (e, F) => F.dry && F.downs.some(q => q.t > F.dry) },
  // ---- heavy ----
  bowls: { craft: "heavy", say: "You threw one of them into another", on: "hurt", is: e => e.how === "ball" },
  shield: { craft: "heavy", say: "One of them stopped a shot that was yours", on: "held", is: () => true },
  uncover: { craft: "heavy", say: "You broke what he was hiding behind", on: "crate", is: e => e.hid },
  hands: { craft: "heavy", say: "You won with your hands", on: "won", is: (e, F) => F.downs.length >= 2 && F.downs.every(q => q.how === "hand" || q.how === "grab" || q.how === "ball") },
  three: { craft: "heavy", say: "Three down in eight seconds", on: "fell", is: (e, F) => F.downs.length >= 3 && F.t - F.downs.at(-3).t < 8 },
  open: { craft: "heavy", say: "You stood in the open, and won", on: "won", is: (e, F) => F.downs.length >= 3 && F.hits > 0 && !F.low1 && !F.dodges },
  big: { craft: "heavy", say: "You put down somebody twice your size", on: "fell", is: e => e.big && (e.how === "hand" || e.how === "grab" || e.d < 1.6) },
  last: { craft: "heavy", say: "You won on your last mark", on: "won", is: (e, F) => F.low <= 1 && FIGHT.hp <= 1 && F.downs.length >= 2 },
  // ---- sneaking ----
  never: { craft: "sneaking", say: "He never knew", on: "took", is: e => e.clean },
  two: { craft: "sneaking", say: "Two, before the first hit the floor", on: "quiet", is: () => DEED.quiet.length >= 2 && DEED.t - DEED.quiet.at(-2) < 6.5 },
  ghosts: { craft: "sneaking", say: "Three of them, and nobody woke", on: "quiet", is: () => DEED.quiet.length >= 3 },
  pass: { craft: "sneaking", say: "You walked past him in the light", on: "past", is: () => true },
  pocket: { craft: "sneaking", say: "A hand in a pocket, and nobody the wiser", on: "fact", is: e => /^who\.took\./.test(e.key) && e.now },
  unseen: { craft: "sneaking", say: "In, and out again with what is theirs", on: "gone", is: e => e.guards >= 2 && !e.woke && e.took },
  hunter: { craft: "sneaking", say: "He was looking for you. You found him", on: "took", is: e => e.search },
  vanish: { craft: "sneaking", say: "They saw you, and then there was nobody", on: "fled", is: (e, F) => !F.downs.length },
  // ---- talking ----
  words: { craft: "talking", say: "You talked somebody round", on: "words", is: e => e.ok && e.way !== "threat" },
  scared: { craft: "talking", say: "They believed what you would do", on: "words", is: e => e.ok && e.way === "threat" },
  calmed: { craft: "talking", say: "You calmed somebody who hated you", on: "words", is: e => e.ok && e.way !== "threat" && e.anger > 50 },
  kind: { craft: "talking", say: "A kindness you had no need to do", on: "fact", is: e => /^law\.kind\./.test(e.key) && e.now >= 1 && !(e.was >= 1) },
  lawtalk: { craft: "talking", say: "A guard let you go, for a few words", on: "fact", is: e => /^law\.once\./.test(e.key) && e.now },
  spared: { craft: "talking", say: "He could have fallen. He put it down", on: "yield", is: () => true },
  // ---- dealing ----
  low: { craft: "dealing", say: "Far under what they asked", on: "deal", is: e => e.bought && e.k < 0.35 },
  callback: { craft: "dealing", say: "Your first offer, and they said yes", on: "move", is: e => e.first && e.ok },
  cheat: { craft: "dealing", say: "You saw his hand go to his sleeve", on: "mind", is: e => e.kind === "called" },
  bluff: { craft: "dealing", say: "A pot, with nothing in your hand", on: "pot", is: e => e.you && e.n >= 10 && e.poor },
  sellback: { craft: "dealing", say: "You sold them their own thing", on: "deal", is: e => e.own },
  bribe: { craft: "dealing", say: "You paid him to forget", on: "fact", is: e => e.key === "law.bribed" },
  nojob: { craft: "dealing", say: "You said yes to what nobody else would take", on: "dare", is: e => e.id === "job" },
  cellout: { craft: "dealing", say: "They locked you up. You left", on: "crime", is: e => e.kind === "breakout" },
  // ---- gadgets ----
  ironback: { craft: "gadgets", say: "Your iron hit on its way back", on: "hurt", is: e => e.how === "ironback" },
  fooled: { craft: "gadgets", say: "They looked for you where you were not", on: "fooled", is: () => true },
  blinded: { craft: "gadgets", say: "He could not see what took him", on: "fell", is: e => e.blind },
  flings: { craft: "gadgets", say: "Two things thrown in one move", on: "fling", is: (e, F) => F.flung.length >= 2 && F.t - F.flung.at(-2) < 2.5 && F.on },
  noshot: { craft: "gadgets", say: "You won, and never fired", on: "won", is: (e, F) => !F.shots && F.downs.length >= 2 },
  burst: { craft: "gadgets", say: "One throw, two of them", on: "fell", is: (e, F) => e.how === "throw" && F.downs.filter(q => q.how === "throw" && F.t - q.t < 0.6).length >= 2 },
  // ---- flying ----
  grazes: { craft: "flying", say: "Ten close by, and not one hit", on: "near", is: (e, F) => F.near >= 10 },
  ownshot: { craft: "flying", say: "Down, with their own shots", on: "down", is: e => e.back },
  other: { craft: "flying", say: "You held on to one, and took another", on: "down", is: e => e.lock && !e.held },
  noheavy: { craft: "flying", say: "You won without the heavy shot", on: "sky", is: (e, F) => !F.heavy },
  whole: { craft: "flying", say: "Not a mark on her", on: "sky", is: e => e.whole },
  offship: { craft: "flying", say: "You threw them off your ship", on: "fact", is: e => e.key === "big.ren" && (e.now === "beaten" || e.now === "dead") },
  breath: { craft: "flying", say: "The last of your air was enough", on: "air", is: () => true },
}; // prettier-ignore
const deedFight = () => ({ on: false, t: 0, hits: 0, low: 9, low1: false, dodges: 0, late: 0, shots: 0, loads: 0, dry: 0, guns: new Set(), downs: [], inShot: 0, straight: 0, lamp: -99, flung: [], near: 0, heavy: false, end: 0, from: null }); // prettier-ignore
// got: { deed: [the places it counted in] }; F: this fight; how: what is hurting them at this moment; heard: who wants to know
const DEED = {
  F: deedFight(),
  how: [],
  heard: [],
  t: 0,
  quiet: [],
  slidT: -9,
  pass: null,
  guards: 0,
  woke: false,
  took: false,
  place: null,
  off: false,
  air: 1,
  last: "",
};
const DEED_BY = {}; // kind of note: the deeds that read it
for (const id in GREAT_DEEDS) (DEED_BY[GREAT_DEEDS[id].on] ||= []).push(id);
const deedGot = () => LEDGER.facts.deeds || {};
const onDeed = fn => DEED.heard.push(fn);
// where a deed counts: a place, one dead ship of the Scrap Tail, one fight in space
const deedPlace = () =>
  PLACE.id +
  (typeof TAIL !== "undefined" && TAIL.run && TAIL.run.seed ? "." + TAIL.run.seed : "") +
  (HELM.on && HELM.raid ? "." + HELM.raid : "");
// is it for real? Not in the test room, and not with everything lent to you
const deedReal = () => !DEED.off && !SKILLED.lent && !(typeof TRY !== "undefined" && TRY.on);
// something happened: who reads this kind of note looks whether it was a deed
function deedNote(kind, e = {}) {
  const L = DEED_BY[kind];
  if (!L || !deedReal()) return;
  for (const id of L) if (GREAT_DEEDS[id].is(e, DEED.F)) deedDone(id);
}
// it counts: once in a place, three times in all
function deedDone(id) {
  const was = deedGot()[id] || [], at = deedPlace(); // prettier-ignore
  if (was.length >= 3 || was.includes(at)) return false;
  LEDGER.facts.deeds = { ...deedGot(), [id]: [...was, at] };
  DEED.last = id;
  for (const fn of DEED.heard) fn(id, GREAT_DEEDS[id], was.length + 1);
  return true;
}
// how many deeds of a craft count so far
const deedCount = craft =>
  Object.keys(deedGot()).reduce(
    (n, id) => n + (GREAT_DEEDS[id] && GREAT_DEEDS[id].craft === craft ? deedGot()[id].length : 0),
    0,
  );

// ---- what a blow came from ----
// while fn runs, whoever is hurt is hurt by `how`
const deedBy = (how, fn) => (...a) => {
  DEED.how.push(typeof how === "function" ? how(...a) : how);
  try {
    return fn(...a);
  } finally {
    DEED.how.pop();
  }
}; // prettier-ignore
const deedHow = () => DEED.how.at(-1) || (gunNow() && gunNow().slot === "hand" ? "hand" : "gun");
const deedOut = f => !f.dead && !f.off && !f.yield && f.awake;

// ---- once a frame of a fight ----
function deedTick(dt) {
  const D = DEED, F = D.F, b = BODY; // prettier-ignore
  D.t += dt;
  F.t += dt;
  if (MOVE.kind === "slide") D.slidT = D.t;
  let up = 0, alive = 0; // prettier-ignore
  for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
    const f = fL[fI];
    if (f.dead || f.off) continue;
    alive++;
    if (deedOut(f)) up++;
    if (!f.line) f.hidT = D.t;
    if (f.yield && f.laid !== PLACE) ((f.laid = PLACE), deedNote("yield"));
  }
  if (up && !F.on) (Object.assign(F, deedFight()), (F.on = true), (F.low = FIGHT.hp));
  if (F.on) {
    F.low = Math.min(F.low, FIGHT.hp);
    if (b.low > 0.5) F.low1 = true;
    const l = GUN.load[GUN.id], g = gunNow(); // prettier-ignore
    if (g && g.slot !== "hand" && !g.free && l === 0 && F.shots && !F.dry) F.dry = F.t;
    // under fire from here to there: twelve metres, and not a shot of your own
    if (F.from && (F.from.shots !== F.shots || F.t - F.from.t > 6)) F.from = null;
    if (F.from && F.from.by >= 2 && len2(b.x - F.from.x, b.z - F.from.z) > 12) ((F.from = null), deedNote("crossed"));
    // over: nobody stands (won), or nobody knows where you are any more
    F.end = up ? 0 : F.end + dt;
    if (F.end > (alive ? 6 : 0.8) && !FIGHT.down) {
      deedNote(alive ? "fled" : "won");
      D.F = deedFight();
    }
  }
  // past somebody in the light: he is there, looks your way, and does not see who it is
  if (D.pass && (D.pass.f.dead || D.pass.f.awake || D.pass.f.seen > 0.75 || D.t - D.pass.t > 20)) D.pass = null;
  if (D.pass && len2(D.pass.f.p.x - b.x, D.pass.f.p.z - b.z) > 7) ((D.pass = null), deedNote("past"));
  if (!D.pass && !up && SNEAK.light > 0.55 && !SNEAK.hid)
    for (let fI = 0, fL = FOES.list; fI < fL.length; fI++) {
      const f = fL[fI];
      if (f.dead || f.off || f.awake || !f.see || f.state === "held") continue;
      const x = b.x - f.p.x, z = b.z - f.p.z; // prettier-ignore
      if (len2(x, z) < 4 && Math.abs(turnTo(f.p.yaw, Math.atan2(z, x))) < 1) D.pass = { f, t: D.t };
    }
}
// another place, or the same one again: what was going on there is over
function deedHere() {
  const D = DEED;
  if (D.place && D.place !== PLACE) deedNote("gone", { guards: D.guards, woke: D.woke, took: D.took });
  Object.assign(D, {
    F: deedFight(),
    place: PLACE,
    guards: FOES.list.filter(f => !f.off && !f.dead).length,
    woke: false,
    took: false,
    pass: null,
    slidT: -9,
  });
  D.quiet.length = D.how.length = 0;
}

// ---- the hooks ----
{
  const hurt = foeHurt, fall = foeFall, take = grabTake, held = heldHit, slow = slowStart, dodge = moveDodge, load = gunReload, struck = fightHurt, fire = gunFire, crack = crateBreak, lamp = lampBreak, fling = armFling, lose = foeLose, wake = foeWake, tick = foesTick, open = fightOpen, by = roundBy, calm = lean, dares = dare, iron = ironHurt, push = mindPush, did = mindDid, crime = crimeDone, haggle = dealOffer, sale = tradeDone, charge = helmCharge, rock = helmHit, heavy = helmHeavy, down = raiderHurt, sky = spFightTick, start = spFightStart, back = foeBack; // prettier-ignore
  foeBallTick = deedBy("ball", foeBallTick);
  // (these two run many times a frame: no lists made for them)
  const step = foeShotStep, grab = grabTick; // prettier-ignore
  foeShotStep = (s, dt, top) => {
    DEED.how.push(s.mine ? "back" : "theirs");
    step(s, dt, top);
    DEED.how.pop();
  };
  grabTick = dt => {
    DEED.how.push("grab");
    grab(dt);
    DEED.how.pop();
  };
  armBurst = deedBy("throw", armBurst);
  grabThrow = deedBy("grab", grabThrow);
  dropLand = deedBy("drop", dropLand);
  ironHurt = deedBy(() => (IRON.state === "back" ? "ironback" : "iron"), iron);
  gunFire = deedBy(g => (g.slot === "hand" ? "hand" : g.slot === "throw" ? "throw" : "gun"), g => {
    const F = DEED.F, was = F.landed || 0; // prettier-ignore
    F.inShot = 0;
    F.firing = true;
    if (g.slot !== "hand" && g.slot !== "throw") (F.shots++, F.guns.add(GUN.id));
    fire(g);
    F.firing = false;
    if ((F.landed || 0) === was) F.straight = 0;
  }); // prettier-ignore
  foeHurt = (f, n, dir, at, head, through) => {
    if (f.dead || f.off) return hurt(f, n, dir, at, head, through);
    const how = deedHow(), b = BODY, F = DEED.F, p = f.p; // prettier-ignore
    // (what is asked of a blow is asked before it lands: afterwards he is awake, or fallen)
    const e = { how, f, awake: f.awake, d: len2(p.x - b.x, p.z - b.z), air: b.ground ? 0 : MOVE.air, slid: DEED.t - DEED.slidT, shooter: !!f.K.gun, big: !!(f.K.plate || f.K.tool === "bar"), blind: f.blind > 0, out: f.line ? DEED.t - (f.hidT ?? -9) : 9, mine: how !== "theirs" && how !== "ball", back: Math.cos(p.yaw) * dir[0] + Math.sin(p.yaw) * dir[2] > 0.5 }; // prettier-ignore
    const hp = f.hp;
    f.deed = e;
    if (e.mine) F.landed = (F.landed || 0) + 1;
    hurt(f, n, dir, at, head, through);
    if (f.dead || f.hp < hp) deedNote("hurt", e);
    f.deed = null;
  };
  foeFall = (f, dir, push, head) => {
    const F = DEED.F, how = deedHow(), was = f === GRAB.f || f.state === "held"; // prettier-ignore
    const e = f.deed || {
      how,
      f,
      d: len2(f.p.x - BODY.x, f.p.z - BODY.z),
      big: !!(f.K.plate || f.K.tool === "bar"),
      blind: f.blind > 0,
    };
    fall(f, dir, push, head);
    F.downs.push({ t: F.t, how: e.how });
    if (F.firing) (F.inShot++, F.straight++);
    deedNote("fell", e);
    if (was && how === "grab" && !FOES.list.some(deedOut)) (DEED.quiet.push(DEED.t), deedNote("quiet"));
    // (nobody left: the fight may not even have begun)
    if (!F.on && !FOES.list.some(g => !g.dead && !g.off)) DEED.pass = null;
  };
  grabTake = f => {
    const e = { f, clean: !f.awake, search: !f.awake && f.state === "search" };
    take(f);
    deedNote("took", e);
  };
  heldHit = (f, dir, at) => (deedNote("held"), deedBy("theirs", held)(f, dir, at));
  slowStart = () => {
    const n = FIGHT.stats.slow;
    slow();
    if (FIGHT.stats.slow > n) (DEED.F.late++, deedNote("late"));
  };
  moveDodge = () => {
    const ok = dodge();
    if (ok) DEED.F.dodges++;
    return ok;
  };
  gunReload = () => {
    const was = GUN.state;
    load();
    if (was !== "reload" && GUN.state === "reload") DEED.F.loads++;
  };
  fightHurt = (n, at, sure) => {
    const ok = struck(n, at, sure);
    if (ok) ((DEED.F.hits += n), (DEED.F.low = Math.min(DEED.F.low, FIGHT.hp)));
    return ok;
  };
  // (a round by your ear: from here on you are under fire)
  roundBy = s => {
    const F = DEED.F;
    F.from ||= { x: BODY.x, z: BODY.z, t: F.t, shots: F.shots, by: 0 };
    F.from.by++;
    by(s);
  };
  crateBreak = (u, dir, hard) => {
    const near = f => len2(f.p.x - clamp(f.p.x, u.lo[0], u.hi[0]), f.p.z - clamp(f.p.z, u.lo[2], u.hi[2])) < 1.3;
    const hid = !u.broken && FOES.list.some(f => deedOut(f) && near(f));
    crack(u, dir, hard);
    deedNote("crate", { hid });
  };
  lampBreak = (l, f) => {
    const was = l.fail;
    lamp(l, f);
    if (was !== "broken" && l.fail === "broken") DEED.F.lamp = DEED.F.t;
  };
  armFling = (id, ...a) => {
    if (id === "knife" || (GUNS[id] && GUNS[id].slot === "throw")) (DEED.F.flung.push(DEED.F.t), deedNote("fling"));
    return fling(id, ...a);
  };
  foeLose = f => (lose(f), FOES.list.some(deedOut) || deedNote("lost"));
  foeWake = (f, call) => {
    const was = f.awake;
    wake(f, call);
    if (!was && f.awake) DEED.woke = true;
  };
  foeBack = (...a) => (back(...a), (DEED.woke = true)); // (a new wave: nobody there was ever calm)
  fightOpen = () => (open(), deedHere());
  foesTick = dt => (tick(dt), deedTick(dt));
  lean = (w, n) => (w === "throw.fool" && !DEED.how.length && deedNote("fooled"), calm(w, n));
  dare = id => (deedNote("dare", { id }), dares(id));
  onFact("*", (now, was, key) => key !== "deeds" && deedNote("fact", { key, now, was }));
  // ---- people ----
  mindPush = (id, way, o) => {
    const anger = mindOf(id).anger, ok = push(id, way, o); // prettier-ignore
    deedNote("words", { id, way, ok, anger });
    return ok;
  };
  mindDid = (kind, of, o) => (deedNote("mind", { kind, of }), did(kind, of, o));
  crimeDone = (kind, o) => (deedNote("crime", { kind }), crime(kind, o));
  dealOffer = (D, n) => {
    const r = haggle(D, n);
    deedNote("move", { ok: r.ok, how: r.how, first: r.first });
    return r;
  };
  tradeDone = r => {
    const D = TRADE.on;
    deedNote("deal", { bought: D.his.length > 0, k: D.k, own: D.mine.some(m => m.hot && m.hot === TRADE.id) });
    return sale(r);
  };
  const give = gearGive;
  gearGive = (id, n, o) => (o && o.hot && (DEED.took = true), give(id, n, o));
  const card = cardsPlay;
  cardsPlay = e => {
    if (e.k === "win") {
      const G = CARDS.on.G, p = G.seats.find(q => q.id === "you"); // prettier-ignore
      deedNote("pot", { you: e.who === "you", n: e.n, poor: p && G.board.length >= 3 && cardsPoor([...p.hole, ...G.board]) });
    }
    return card(e);
  };
  // ---- the ship ----
  helmCharge = () => (DEED.F.near++, deedNote("near"), charge());
  helmHit = (...a) => ((DEED.F.near = 0), rock(...a));
  helmHeavy = () => {
    const was = HELM.windT;
    heavy();
    if (HELM.windT > 0 && !(was > 0)) DEED.F.heavy = true;
  };
  raiderHurt = (e, s) => {
    down(e, s);
    if (!e.on)
      deedNote("down", { back: s.dmg === PILOT.net.dmg && !!s.seek, lock: !!HELM.lock || !!DEED.lock, held: DEED.lock === e });
  };
  spFightTick = dt => {
    const was = HELM.won;
    DEED.lock = HELM.lock;
    sky(dt);
    if (!was && HELM.won) deedNote("sky", { whole: HELM.plates === FLY.plates });
  };
  spFightStart = id => (start(id), (DEED.F = deedFight()));
  const adrift = adTick;
  adTick = dt => {
    // (nearly nothing left in the tank, and then you breathe again)
    adrift(dt);
    if (ADR.vac && ADR.air < 0.12) DEED.air = ADR.air;
    else if (DEED.air < 0.12 && !ADR.vac && ADR.on) ((DEED.air = 1), deedNote("air"));
    else if (!ADR.on) DEED.air = 1;
  };
}
// nothing in it: not even a pair
const cardsPoor = list => cardsKind(cardsValue(list)) === 0;

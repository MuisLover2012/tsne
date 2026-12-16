// ===== the ambush: what comes after the intro, from the dock to the fight aboard their ship =====
// The intro ends on the dock ("So, runner. Which one is yours?"). Then, in order (AMBU.stage):
// 1 aboard with the man (he walks up to the bridge with you), the helm casts off, and the flight for the Concord: ships with
//   no lane lights, a fight you can't win (waves without end, then the big hull's guns); when the runner dies you're back in
//   her cockpit at the helm as the hit comes: thrown behind the low wall, held there crouched while they take him (all in
//   first person: the people act in life scenes, content/life/ambush.js; no cutscenes)
// 2 aboard your dead runner, behind the cockpit's low wall: take your sidearm from the footlocker, clear the boarders left aboard
// 3 out of her lock on a spacewalk, past their suits on the hull, to their airlock (an EVA_DOORS hatch, 17-eva)
// 4 aboard their ship (the demo deck's hull), fighting on; once it's quiet, a card. Words, places, fights: content/ambush.js.
// index.html#ambush plays it from the dock's end, #ambush=flight|blast|ship|eva|deck one part.
const AMBU = {
  stage: 0,
  gun: false,
  cleared: false,
  flying: false,
  t: 0,
  flyT: 0,
  said: 0,
  flakT: 0,
  wave: 0,
  cardT: -1,
  startAt: -1,
  off: false,
  hold: null,
};
// the quest in the log: where you are in it, the footlocker marked while you're unarmed
function ambQuest(on) {
  const D = AMBUSH_DATA.quest,
    i = QUEST_LOG.findIndex(q => q.id === D.id);
  if (i >= 0) QUEST_LOG.splice(i, 1);
  if (!on) return;
  const G = AMBUSH_DATA.ship.gun;
  QUEST_LOG.unshift({
    id: D.id,
    n: D.n,
    main: true,
    d: D.d,
    steps: [
      { t: D.steps[0], done: () => AMBU.flying || AMBU.stage >= 2, where: () => (AMBU.flying ? null : ambHelm()) },
      { t: D.steps[1], done: () => AMBU.stage >= 2 },
      { t: D.steps[2], done: () => AMBU.gun, where: () => (AMBU.stage === 2 && !AMBU.gun ? { x: G.x, y: G.y } : null) },
      { t: D.steps[3], done: () => AMBU.cleared },
      { t: D.steps[4], done: () => AMBU.stage >= 4 },
      { t: D.steps[5], done: () => AMBU.stage >= 5 },
    ],
  });
}
// go to a level keeping everything of yours (as the intro does), standing at its spawn
function ambGo(id) {
  const keep = { ...S };
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
  $("toast").style.display = "none";
}
// the helm of your runner at her berth, while you haven't cast off yet (the compass mark)
const ambHelm = () => (LEVEL.id === AMBUSH_DATA.aboard.level ? AMBUSH_DATA.aboard.helm : null);
// the intro is over: you answer him, the screen goes black, and you're at your runner's lock with him beside you
function ambushStart() {
  INTRO.on = false;
  INTRO.lock = null;
  introQuest(false);
  AMBU.stage = 1;
  AMBU.gun = AMBU.cleared = AMBU.flying = false;
  ambQuest(true);
  setPrompt(null);
  ambGo(AMBUSH_DATA.aboard.level);
  lifeStart("ambush-aboard");
  toast(AMBUSH_DATA.dock.answer, 3);
}
// the helm at her berth: sit down and cast off
on("built", () => {
  const H = ambHelm();
  if (H) CUR.things.push({ x: H.x, y: H.y, n: H.n, a: () => H.a, f: ambFlight });
});
// out in the lane: you fly her, far up the way to the Concord, and the fight comes for you
function ambFlight() {
  const F = AMBUSH_DATA.flight;
  AMBU.stage = 1;
  AMBU.flying = true;
  AMBU.t = AMBU.flakT = AMBU.wave = AMBU.said = 0;
  AMBU.flyT = Infinity; // the talk starts when you have the stick
  SHIP_ST.spots = []; // she left the dock whole
  delete SF.done[F.fight];
  SF.try = F.fight;
  startFlight();
  SF.try = null;
  SF.startT = Infinity;
  laneStart();
  SH.view = F.view; // the chase view: the runner in front of you (V still takes you into the cockpit)
  SF.cam = null;
  $("toast").style.display = "none";
  // the shot from outside: the clamps open and she pulls away down the lane; the stick, the talk and the clock start after it
  launchStart(F.launch, () => {
    AMBU.flyT = TIME;
    SF.startT = TIME + F.delay;
    SH.thr = 1;
  });
}
// the fight you lose: each time they're all down the next wave comes, and after `doom` seconds the big hull fires on you
function ambFightTick(dt) {
  const F = AMBUSH_DATA.flight;
  if (AMBU.stage !== 1 || !SF.on || SF.on.id !== F.fight || SF.dead > 0) return;
  const line = F.talk[AMBU.said];
  if (line && TIME - AMBU.flyT >= line[0]) ((AMBU.said += 1), toast("<b>" + line[1] + ":</b> " + line[2], 4)); // talk on the way
  if (!SF.came) return;
  AMBU.t += dt;
  if (SF.foes.every(e => e.dead)) {
    const W = SF.on.waves[AMBU.wave++ % SF.on.waves.length];
    SF.on = { ...SF.on, ships: W.map(s => ({ ...s, at: [SH.x + s.at[0], SH.y + s.at[1], SH.z + s.at[2]] })) };
    shipFightArrive();
    toast(F.say.wave, 3);
  }
  if (AMBU.t < F.doom) return;
  SF.lamps = Math.min(1, SF.lamps + dt / 1.5); // their big hull wakes: its lamps come on
  if (!AMBU.doomSaid) ((AMBU.doomSaid = true), toast(F.say.doom, 4));
  if ((AMBU.flakT -= dt) > 0) return;
  AMBU.flakT = F.flak.every * (0.6 + Math.random() * 0.8);
  const r = () => (Math.random() - 0.5) * 14;
  shipBoom(SH.x + SH.vx * 0.3 + r(), SH.y + SH.vy * 0.3 + r(), SH.z + r() * 0.6, [SH.vx, SH.vy, SH.vz], false); // flak bursting round her
  shipHit(null, F.flak.dmg, Math.random() < 0.3);
}
on("shiptick", d => ambFightTick(d.dt));
// the runner is lost: no tow home this time. You're back in her cockpit, at the helm, as the hit comes (the blast, played round
// you: life scene ambush-blast); the boarders aren't guards until it's over
function ambBlast() {
  const B = AMBUSH_DATA.blast;
  AMBU.stage = 1;
  SF.on = null;
  SF.foes = [];
  MODE = "walk";
  $("stealth").style.display = "";
  ambGo(AMBUSH_DATA.ship.level);
  ENEMIES = [];
  [P.x, P.y, P.a] = B.seat;
  AMBU.hold = { hit: false };
  S.armed = false; // no gun in your hands at the helm
  P.gun = P.ads = 0;
  lifeStart("ambush-blast");
  P.shake = 0.5;
}
on("shiplost", d => {
  if (d.fight !== AMBUSH_DATA.flight.fight || AMBU.stage !== 1) return;
  d.held = true;
  crippleStart(AMBUSH_DATA.flight.crippled, ambBlast); // she dies slowly in the chase view, then the blast scene (17o)
});
// 0..1: how far down you are ducking at scene time t: the windows of `duck`, eased in and out
function ambDuck(t) {
  const B = AMBUSH_DATA.blast;
  let d = 0;
  for (const [a, b] of B.duck)
    d = Math.max(d, Math.min(clamp((t - a) / B.duckIn, 0, 1), clamp((b + B.duckOut - t) / B.duckOut, 0, 1)));
  return d * d * (3 - 2 * d);
}
// 0..1 through the knocked-out stretch after the hit: the black cover's strength (1 black) and how far sounds are down (1 normal)
function ambStun(u) {
  const B = AMBUSH_DATA.blast,
    ease = k => k * k * (3 - 2 * k),
    seg = (r, a, b) => clamp((u - r[a]) / (r[b] - r[a]), 0, 1);
  return {
    black: ease(seg(B.black, 0, 1)) * (1 - ease(seg(B.black, 2, 3))),
    sound: 1 - (1 - B.dimTo) * ease(seg(B.dim, 0, 1)) * (1 - ease(seg(B.dim, 2, 3))),
  };
}
// while the blast plays you can look but not move: in the seat until the hit, thrown over the wall, black and ringing, then you
// come to (the view leaning level, the sound back), lying behind it, then up on your knees to peek; flat down when a beam sweeps
function ambHoldTick() {
  const B = AMBUSH_DATA.blast,
    L = lifeOf("ambush-blast"),
    t = L ? L.t : 0,
    u = t - B.hit,
    k = clamp(u / B.throw, 0, 1),
    e = k * k * (3 - 2 * k);
  if (u >= 0 && !AMBU.hold.hit) {
    AMBU.hold.hit = true;
    P.shake = 0.9;
    hurtYou(8, "blast");
  }
  if (u >= B.ring && !AMBU.hold.ring) {
    AMBU.hold.ring = true;
    sfx("ring", 1);
  }
  const st = ambStun(u);
  SOUND_DIM = st.sound;
  introFade(st.black);
  P.x = B.seat[0] + (B.hide[0] - B.seat[0]) * e;
  P.y = B.seat[1] + (B.hide[1] - B.seat[1]) * e;
  P.jz = Math.sin(k * Math.PI) * 0.25; // a little up off the deck as you go over
  P.jv = 0;
  // thrown: a roll as you go over; then the leaning view you wake with eases level
  P.rollKick =
    Math.sin(k * Math.PI) * 6 + (u > 0 ? B.tilt * (1 - clamp((u - B.black[2]) / (B.black[3] + 1 - B.black[2]), 0, 1)) ** 2 : 0);
  // down behind the wall as you land, then up on your knees enough to peek over its cap at what they do aft
  const peek = clamp((u - B.throw - B.peek[0]) / B.peek[1], 0, 1),
    duck = ambDuck(t);
  P.crT = k > 0.5;
  if (k >= 1) {
    const cr = 1 - (1 - B.peek[2]) * peek;
    P.cr = cr + (1 - cr) * duck;
  }
  P.held = true; // nothing to use from here (no vaulting the wall: 13a)
  if (k > 0 && k < 1) P.a += angDiff(P.a, B.hide[2]) * 0.12; // the throw turns you round to face aft
  P.vx = P.vy = 0;
  if (!L || L.state === "done") ambHoldEnd();
}
// the scene is over: the four who stayed are the level's guards now, the scene's people gone, and you're free
function ambHoldEnd() {
  AMBU.hold = null;
  P.jz = P.rollKick = 0;
  P.held = false;
  SOUND_DIM = 1;
  introFade(0);
  const L = lifeOf("ambush-blast");
  if (L) L.hidden = true;
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  ambOnShip();
}
// you come to behind the low wall, unarmed, the boarders still aboard
function ambOnShip() {
  AMBU.stage = 2;
  S.armed = false;
  setPrompt(null);
}
// your runner holds where she died, off their hull, for the spacewalk across (17-eva uses SH as where she hangs)
function ambRunnerAt() {
  [SH.x, SH.y, SH.z] = AMBUSH_DATA.ship.at;
  SH.vx = SH.vy = SH.vz = 0;
  SH.B = basis3(0, 0);
  CB.from = AMBUSH_DATA.ship.level; // she's yours to walk, like standing up from the helm (17f)
}
// the footlocker: your sidearm, and the gun is yours to use from now on
function ambTakeGun() {
  AMBU.gun = true;
  S.armed = true;
  snd("draw");
  toast(AMBUSH_DATA.ship.tookBy[questOf("gun").out] || AMBUSH_DATA.ship.took, 3); // the gun you got for the drive, if you did
}
// the footlocker as a thing to use on your boarded runner, while you're still unarmed
on("built", () => {
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  const G = AMBUSH_DATA.ship.gun;
  CUR.things.push({ x: G.x, y: G.y, n: G.n, a: () => (AMBU.gun ? "empty" : G.a), f: () => !AMBU.gun && ambTakeGun() });
});
// each frame aboard: no gun until you've taken it; the last boarder down clears your ship, the last spacer down their deck
function ambTick(dt) {
  if (AMBU.startAt >= 0) return ambHandover();
  if (AMBU.hold) return ambHoldTick();
  if (AMBU.stage === 2 && !AMBU.gun) S.armed = false;
  if (AMBU.cardT >= 0) return ambCard(dt);
  if (MODE !== "walk" || CUT.on || !ENEMIES.length || ENEMIES.some(e => !e.dead)) return;
  if (AMBU.stage === 2 && LEVEL.id === AMBUSH_DATA.ship.level) {
    AMBU.cleared = true;
    AMBU.stage = 3;
    ambRunnerAt();
    toast(AMBUSH_DATA.ship.clear, 5);
  } else if (AMBU.stage === 4 && LEVEL.id === AMBUSH_DATA.deck.level) {
    AMBU.stage = 5;
    AMBU.cardT = 0;
    toast(AMBUSH_DATA.deck.clear, 4);
  }
}
on("tick", d => ambTick(d.dt));
// the card once their deck is quiet: it fades in over the frame and out again, and you're free
function ambCard(dt) {
  const t = (AMBU.cardT += dt),
    k = clamp(Math.min((t - 2) / 0.8, (8 - t) / 0.8), 0, 1),
    el = $("cutTitle");
  el.style.display = k > 0 ? "flex" : "none";
  el.innerHTML = `<div><h1>${AMBUSH_DATA.deck.card}</h1></div>`;
  el.style.opacity = k.toFixed(2);
  if (t >= 8) AMBU.cardT = -1;
}
// your runner made afresh (a load, going down aboard or out there): once she's cleared she stays clear, and you're by the lock
on("reset", () => {
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  const L = lifeOf("ambush-blast");
  if (L && !AMBU.hold) ((L.state = "done"), (L.hidden = true)); // the blast is over: its people are the guards now
  if (!AMBU.cleared) return;
  ENEMIES = [];
  [P.x, P.y, P.a] = AMBUSH_DATA.ship.lock;
  ambRunnerAt();
});
// in through their airlock: their deck, by the inner door
function ambEnterDeck() {
  MODE = "walk";
  GRADE = 0;
  $("stealth").style.display = "";
  undockRunner();
  AMBU.stage = 4;
  ambGo(AMBUSH_DATA.deck.level);
  GRADE = LEVEL.grade || 0;
  sfx("hiss");
  toast(AMBUSH_DATA.deck.in, 4);
}
// their airlock on the hull, open to you on the crossing (the prompt read when asked: the data loads after this file)
EVA_DOORS.push({
  at: EVA.hatch,
  get n() {
    return AMBUSH_DATA.deck.hatch;
  },
  f: ambEnterDeck,
  on: () => AMBU.stage === 3 && ES.ship,
});
// the intro's end on the dock hands over to the ambush instead of its card: the picture fades, then the boarding scene
// (AMBU.off: the intro ends on its own card, as it did before; smoke's intro checks use it)
on("introend", d => {
  if (AMBU.off) return;
  d.held = true;
  AMBU.startAt = TIME;
});
// the fade from the dock to the boarding scene
function ambHandover() {
  const k = (TIME - AMBU.startAt) / AMBUSH_DATA.dock.fade;
  introFade(clamp(k, 0, 1));
  if (k < 1) return;
  AMBU.startAt = -1;
  introFade(0);
  ambushStart();
}
on("newgame", () => {
  AMBU.stage = 0;
  AMBU.startAt = -1;
  AMBU.hold = null;
  AMBU.cardT = -1;
  ambQuest(false);
});
saveable(
  "ambush",
  () => ({ stage: AMBU.stage, gun: AMBU.gun, cleared: AMBU.cleared, flying: AMBU.flying }),
  d => {
    Object.assign(AMBU, { stage: d.stage || 0, gun: !!d.gun, cleared: !!d.cleared, flying: !!d.flying, cardT: -1, hold: null });
    ambQuest(AMBU.stage > 0);
    if (AMBU.stage === 1 && AMBU.flying)
      ambFlight(); // saved mid-run: the run starts again
    else if (AMBU.stage === 1) lifeStart("ambush-aboard"); // saved at her berth: he walks you up again
    if (AMBU.stage === 3) ambRunnerAt();
  },
);
// index.html#ambush (from the dock's end) or #ambush=PART: flight, blast, ship, eva, deck, to try one part on its own
function ambushTry(part) {
  if (!part) return ambushStart();
  INTRO.on = false;
  ambQuest(true);
  if (part === "flight") return ambFlight();
  if (part === "blast") return ambBlast();
  ambGo(AMBUSH_DATA.ship.level);
  AMBU.stage = 2;
  if (part === "ship") return ambOnShip();
  AMBU.gun = AMBU.cleared = true;
  AMBU.stage = 3;
  ENEMIES = [];
  ambRunnerAt();
  S.armed = true;
  if (part === "eva") return startEVA();
  ambEnterDeck();
}

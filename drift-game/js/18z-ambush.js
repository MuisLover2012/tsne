// ===== the ambush: what comes after the intro, from the dock to the fight aboard their ship =====
// The intro ends on the dock, and you walk him to your ship and aboard (18zc). Then, in order (AMBU.stage):
// 1 aboard with the man (he walks up to the bridge with you), the helm casts off, and the flight for the Concord: ships with
//   no lane lights, a fight you can't win (waves without end, then the big hull's guns); when the runner dies their ship catches her
//   (17o) and one shot into her nose throws him down the length of her and your seat over with you in it: from your bridge you see them take
//   him (18zd). The people act in life scenes (content/life/ambush.js); no cutscenes, the controls stay yours
// 2 he is gone, and four of them search your dead runner from the back to the front: take what lies about on your bridge, and clear her
// 3 out of her lock and over their open deck on foot, to the airlock in the tower (18ze)
// 4 aboard their ship (the demo deck's hull), past their crew to the hold and the choice that ends it (18zb). Words, places, fights: content/ambush.js.
// index.html#ambush plays it from the dock's end, #ambush=flight|blast|ship|cross|gate|battle|barricade|deck|hold|launch one part.
const AMBU = {
  stage: 0,
  gun: false, // you have your sidearm out of the footlocker; looked: you have opened it, whatever was in it
  looked: false,
  cleared: false,
  flying: false,
  asked: Infinity, // when their captain called you on the radio, and when you had heard it (ambYield); no: you said no, still: how long you hold still
  heard: Infinity,
  no: false,
  still: 0,
  gave: false, // you cut your drive and let them take her whole
  t: 0,
  viewT: -1, // seconds until the view slides out behind her
  callT: 0, // when he next calls you to the helm
  flakT: 0,
  wave: 0,
  fate: null, // what you told Oru to do with the man and the box: both, man, box (18zb)
  got: { man: false, box: false }, // who and what is with you now
  deeds: {}, // what you did, by name, for everyone who has a word on it later (ambDid)
  ended: false, // this story is over: you have seen where you are stranded (18zi)
  off: false, // the intro ends on its own card (smoke's intro checks)
  hold: null, // what has you while they board, the boarding itself, the steam that blows, is the hold dark, what you took on your bridge (18zd)
  raid: null,
  steam: null,
  dark: false,
  taken: {},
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
    get d() {
      return AMBU.ended ? adrEnding() : AMBU.stage >= 2 ? D.lost : D.d;
    },
    steps: [
      { t: D.steps.berth, done: () => AMBU.stage >= 1, where: boardWhere },
      { t: D.steps.helm, done: () => AMBU.flying || AMBU.stage >= 2, where: ambHelm },
      {
        t: D.steps.fly,
        done: () => AMBU.stage >= 2,
        where: () => (!AMBU.hold && AMBU.flying && !BRG.on ? ambHelm() : null),
      },
      {
        get t() {
          return AMBU.looked ? D.steps.theirs : D.steps.gun;
        },
        done: () => carriedGunTypes().some(kitHasGun),
        where: () => (AMBU.stage === 2 && !AMBU.looked ? { x: G.x, y: G.y } : null),
      },
      { t: D.steps.clear, done: () => AMBU.cleared },
      { t: D.steps.suit, done: () => AMBU.stage >= 4 || ambSuited(), where: ambSuitAt },
      { t: D.steps.out, done: () => AMBU.stage >= 4 || crossHere(), where: crossOut },
      { t: D.steps.cross, done: () => AMBU.stage >= 4, where: crossWhere },
      // their ship: what you look for follows what you know (18zb), then the way out
      {
        get t() {
          return holdStep();
        },
        done: () => AMBU.stage >= 6 || (ARK.gone && !ARK.boxAt && (ARK.up || ARK.traded)) || inHangar(),
        where: holdWhere,
      },
      { t: D.steps.way, done: () => AMBU.stage >= 6 || inHangar(), where: holdWayOut },
      {
        t: D.steps.launch,
        done: () => AMBU.stage >= 7 || LOOSE.on,
        where: () => (LEVEL.id === "loose" ? hangarSpot(HANGAR.hatch) : holdWayOut()), // (a save made as it came apart: at her hatch again)
      },
      {
        t: D.steps.hold,
        done: () => AMBU.stage >= 7,
        where: () => (looseHere() && LOOSE.t > 12 && LOOSE.t < 24 ? hangarSpot(HANGAR.posts[2]) : null),
      },
      { t: D.steps.left, done: () => AMBU.stage >= 7 && (ADR.knock || !!AMBU.deeds.wen) },
      { t: D.steps.knock, done: () => !!AMBU.deeds.wen, where: () => adrMark("door") },
      { t: D.steps.air, done: () => ADR.air, where: () => adrMark(ADR.bottle ? "valve" : "bottle") },
      { t: D.steps.lamp, done: () => ADR.lamp, where: () => adrMark("crank") },
      { t: D.steps.see, done: () => AMBU.ended, where: () => (LEVEL.torn ? hangarSpot([32.5, 11.5]) : null) },
    ],
  });
}
// do you own a suit that holds air (your own hangs in the pawn shop: theirs is the one to take, 18e-loot)
const ambSuited = () => GEAR_ST.own.some(id => GEAR[id] && GEAR[id].slot === "suit");
// the nearest body that still wears its suit (the compass mark while you have none)
function ambSuitAt() {
  if (AMBU.stage < 2 || AMBU.stage > 3 || ambSuited()) return null;
  const near = ENEMIES.filter(e => e.dead && e.suit && !e.stripped && !e.hidden).sort(
    (a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y),
  )[0];
  return near ? { x: near.x, y: near.y } : null;
}
// go to a level keeping everything of yours (as the intro does), standing at its spawn
function ambGo(id) {
  const keep = { ...S };
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
  $("toast").style.display = "none";
}
// keep something you did (how you got through a wall, who you helped): AMBU.deeds, saved at once
function ambDid(key, value = true) {
  AMBU.deeds[key] = value;
  emit("deed", { key, value });
}
// their crew you killed count, on the deck and in the ship
on("kill", d => {
  if (d.who && d.how !== "sky" && ENEMIES.includes(d.who) && AMBU.stage >= 3 && !AMBU.ended)
    ambDid("shot", (AMBU.deeds.shot || 0) + 1);
});
// the helm of your runner at her berth, while you haven't cast off yet (the compass mark)
const ambHelm = () => (LEVEL.id === AMBUSH_DATA.aboard.level ? AMBUSH_DATA.aboard.helm : null);
// you are aboard her at her berth, in the lock with him behind you (18zc brings you here)
// nothing of it has happened yet: the footlocker shut, your ship yours, everything aboard in its place
const ambFresh = () => Object.assign(AMBU, { gun: false, looked: false, cleared: false, flying: false, taken: {} });
function ambushStart() {
  INTRO.on = false;
  INTRO.lock = null;
  introQuest(false);
  emit("story", { at: "aboard" }); // your sidearm rides in the footlocker by the helm (the story's kit, 18za)
  AMBU.stage = 1;
  ambFresh();
  ambQuest(true);
  setPrompt(null);
  ambAboard();
}
// aboard her at the berth: the hall stands round her, so you see it through the glass (17q), and he walks up to the helm with you
function ambAboard() {
  if (LEVEL.id !== AMBUSH_DATA.aboard.level) ambGo(AMBUSH_DATA.aboard.level);
  berthHold(AMBUSH_DATA.flight.berth);
  lifeStart("ambush-aboard");
}
// the helm at her berth: sit down
on("built", () => {
  const H = ambHelm();
  if (H) CUR.things.push({ x: H.x, y: H.y, n: H.n, a: () => H.a, f: ambSit });
});
// E at the helm: at her berth the flight is on from here; up and about on the long burn you take your seat again, and what waits
// at its end only comes for you then
function ambSit() {
  if (!AMBU.flying) return ambFlight();
  bridgeSit(LANE.st === "burn");
  if (LANE.st !== "done" || SF.came) return;
  SF.startT = TIME + AMBUSH_DATA.flight.delay * 0.4;
}
// the burn has ended and nobody is at the helm: he calls you to it
on("tick", () => {
  const C = AMBUSH_DATA.flight.call,
    L = AMBU.flying && LANE.on && LANE.st === "done" && !SF.came && lifeOf("ambush-ride");
  if (!L || TIME < AMBU.callT) return;
  AMBU.callT = TIME + C.every;
  bark(lifeSpeaker(L, "man"), C.text, 1);
});
// you sit down at the helm: the flight is on from here. She is held until you wake her and let go of the clamps (17q); you fly her out,
// light the long burn (17n), and at its end the fight comes for you. He stands by your seat all the way (life scene ambush-ride)
function ambFlight() {
  const F = AMBUSH_DATA.flight,
    up = lifeOf("ambush-aboard");
  AMBU.stage = 1;
  AMBU.flying = true;
  AMBU.t = AMBU.flakT = AMBU.wave = 0;
  AMBU.viewT = -1;
  AMBU.doomSaid = false;
  AMBU.asked = AMBU.heard = Infinity;
  AMBU.gave = false;
  AMBU.no = false;
  AMBU.still = 0;
  SHIP_ST.spots = []; // she left the dock whole
  SHIP_ST.gone = [];
  delete SF.done[F.fight];
  SF.try = F.fight;
  startFlight();
  SF.try = null;
  SF.startT = Infinity;
  laneStart();
  berthHold(F.berth);
  bridgeSit();
  if (up && up.state === "run")
    up.pace = 1.5; // still on his way up: he hurries, and the ride's scene starts when he is there
  else ambRide();
  $("toast").style.display = "none";
}
// the ride's scene, from where the walk up left him; or on to one of its gates: what you do opens them (`at`: skip to it if he is still talking)
function ambRide(gate, at) {
  const L = lifeOf("ambush-ride"),
    up = lifeOf("ambush-aboard");
  if (!L) return;
  if (!gate) {
    if (up) up.hidden = true;
    return void lifeStart("ambush-ride");
  }
  const g = L.gates.find(q => q.name === gate);
  if (at && g && L.t < g.t0) ((L.t = g.t0 - 0.001), sayHush());
  for (const q of L.gates) if (g && q.t0 <= g.t0) lifeGo("ambush-ride", q.name);
}
on("lifedone", d => d.name === "ambush-aboard" && AMBU.flying && ambRide());
const ambOnRide = () => AMBU.stage === 1 && AMBU.flying && SF.on && SF.on.id === AMBUSH_DATA.flight.fight;
on("berth", d => {
  if (!ambOnRide()) return;
  const gate = { ready: "woke", loose: "loose", door: "door" }[d.st];
  if (gate) ambRide(gate);
});
on("berthout", () => {
  if (!ambOnRide()) return;
  ambRide("out");
  AMBU.viewT = AMBUSH_DATA.flight.slide; // the view slides out behind her (ambFightTick)
});
on("lane", d => {
  if (!ambOnRide()) return;
  if (d.st !== "done") return ambRide(d.st);
  ambRide("dark", true);
  AMBU.callT = TIME + AMBUSH_DATA.flight.call.first;
  SF.startT = BRG.on ? TIME + AMBUSH_DATA.flight.delay : Infinity;
});
// the way out, then the fight you lose. Their two cutters come past you, their captain calls: cut your drive, or don't. Each time all
// of them are down the next wave comes off the big ship, and after `doom` seconds its own guns are on you
function ambFightTick(dt) {
  const F = AMBUSH_DATA.flight;
  if (!ambOnRide() || SF.dead > 0) return;
  if (AMBU.viewT > 0 && (AMBU.viewT -= dt) <= 0 && BRG.on && !BRG.picked && F.view !== SH.view) bridgeSlide(F.view === "chase");
  if (!SF.came) return;
  if (!AMBU.t) ambRide("drives", true);
  AMBU.t += dt;
  if (BIG.onYou > 0.6 || AMBU.t > 14) ambRide("lights");
  if (ambYield(dt)) return;
  if (SF.foes.every(e => e.dead)) {
    SF.on = { ...SF.on, ships: SF.on.waves[AMBU.wave++ % SF.on.waves.length] };
    shipFightArrive();
    toast(F.say.wave, 3);
  }
  if (AMBU.t < F.doom) return;
  if (!AMBU.doomSaid) ((AMBU.doomSaid = true), toast(F.say.doom, 4));
  if ((AMBU.flakT -= dt) > 0) return;
  AMBU.flakT = F.flak.every * (0.6 + Math.random() * 0.8);
  bigFlak();
  shipHit(null, F.flak.dmg, Math.random() < 0.3);
}
on("shiptick", d => ambFightTick(d.dt));
// they have gone past you: now they ask
on("raiderpass", () => {
  if (!ambOnRide() || AMBU.asked < Infinity) return;
  AMBU.asked = TIME;
  ambRide("pass");
  bigWake("ports", 0.5); // and what asks shows how big it is
});
// what the hits take off her, he sees; and they break off after each, toward their own ship: your eye goes with them and finds it, nearer
on("shipshed", d => {
  if (!ambOnRide()) return;
  ambRide(d.part.startsWith("engine") ? "engine" : "hurt");
  SF.foes.forEach((e, i) => {
    if (e.dead || e.wait > 0 || e.pass) return;
    e.modeT = AMBUSH_DATA.flight.peel + i * 0.3;
    e.hold = TIME + e.modeT + 0.5;
    const to = bigAt([i * 9 - 14, i % 2 ? 26 : -26, 16]); // (over its deck, one on either side)
    [e.mode, e.away] = ["break", norm3([to[0] - e.x, to[1] - e.y, to[2] - e.z])];
  });
});
// they have asked, and wait for your answer with their guns quiet: fire, or fly on, and it is no; cut your drive and hold still, and their
// ship takes you as you are, whole. True once it does
function ambYield(dt) {
  const Y = AMBUSH_DATA.flight.yield,
    L = lifeOf("ambush-ride"),
    call = L && L.gates.find(g => g.name === "pass");
  if (AMBU.asked === Infinity || AMBU.no) return false;
  if (AMBU.heard === Infinity && (!call || L.t > call.t0 + Y.words)) ((AMBU.heard = TIME), toast(Y.hint, Y.wait));
  const slow = Math.hypot(SH.vx, SH.vy, SH.vz) < Y.slow && SH.thr <= 0;
  AMBU.still = slow && AMBU.heard < Infinity ? AMBU.still + dt : 0;
  if (SH.cd > 0 || (TIME - AMBU.heard > Y.wait && !AMBU.still))
    return ((AMBU.no = true), ($("toast").style.display = "none"), false);
  for (const e of SF.foes) e.hold = TIME + 0.2;
  if (AMBU.still < Y.for) return false;
  AMBU.gave = true; // (they remember it: her hull is whole)
  ambTaken("ambush-yield", true);
  return true;
}
// their big ship takes her, whole or not: the scene aboard, and what it does to her (17o)
function ambTaken(scene, gentle) {
  const ride = lifeOf("ambush-ride");
  if (ride) ((ride.hidden = true), (ride.state = "done"));
  sayHush();
  lifeStart(scene);
  snareStart(ambBlast, gentle); // it hauls her in, then the boarding
}
on("shiplost", d => {
  if (d.fight !== AMBUSH_DATA.flight.fight || AMBU.stage !== 1) return;
  d.held = true;
  ambTaken("ambush-snare");
});
// the footlocker: your sidearm, and the gun is yours to use from now on; or nothing, if you only said that you carry one
function ambTakeGun() {
  const D = AMBUSH_DATA.ship;
  AMBU.looked = true;
  if (ambUnarmed()) return ambGrab(D.empty); // you only said you had one
  toast(D.tookBy[questOf("gun").out] || D.took, 3); // the gun you got for the drive, if you did
  AMBU.gun = true;
  emit("story", { at: "gun" }); // the one you got in the Well, with its spare rounds (18za)
  S.armed = true;
  snd("draw");
}
// the footlocker as a thing to use on your boarded runner, once, and not while the belt has you
on("built", () => {
  dropMods("airloss");
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  addMod("airloss", "stepNoise", { mul: AMBUSH_DATA.ship.airloss }); // her air goes out past the cracked glass: it covers your steps
  const G = AMBUSH_DATA.ship.gun;
  CUR.things.push({
    x: G.x,
    y: G.y,
    n: G.n,
    a: () => G.a,
    f: ambTakeGun,
    off: () => !!AMBU.hold || !!AMBU.looked,
  });
});
// each frame aboard: the last boarder down clears your ship (no gun in your hands until you
// have one: the story's kit, 18za)
function ambTick(dt) {
  if (AMBU.hold) return ambHoldTick(dt); // boarded (18zd)
  if (MODE !== "walk" || CUT.on || !ENEMIES.length || ENEMIES.some(e => !e.dead)) return;
  if (AMBU.stage === 2 && !AMBU.raid && LEVEL.id === AMBUSH_DATA.ship.level) {
    AMBU.cleared = true;
    AMBU.stage = 3;
    ambStrap();
    toast(AMBUSH_DATA.ship.clear, 5);
  }
}
on("tick", d => ambTick(d.dt));
// your runner made afresh (you went down, a load, back in from out there). Down while they were aboard: it begins again as he has just been
// carried out, you low on your bridge. Once she's cleared she stays clear (the boarders lie where they stood, their suits still on them to
// take), and you're by the hatch
on("reset", () => {
  const D = AMBUSH_DATA.ship;
  if (LEVEL.id !== D.level) return;
  const L = lifeOf("ambush-blast");
  if (AMBU.raid) [AMBU.stage, AMBU.raid, BIG.crew] = [2, null, null];
  ambHoldOff();
  AMBU.steam = null;
  SOUND_DIM = 1;
  if (L) ((L.state = "done"), (L.t = L.dur), (L.hidden = false)); // the boarding is over: its light stays, its people are gone
  [P.x, P.y, P.a] = AMBU.cleared ? D.lock : D.back;
  ambStrap();
  if (!AMBU.cleared) return void ((P.crT = true), (P.cr = 1));
  for (const e of ENEMIES) Object.assign(e, { dead: true, hp: 0, dieT: 1 });
});
// in through their airlock: the inside of their ship, high up on its west gallery
function ambInside() {
  MODE = "walk";
  GRADE = 0;
  AMBU.stage = 4;
  ambGo(AMBUSH_DATA.deck.level);
  GRADE = LEVEL.grade || 0;
  sfx("hiss");
  toast(AMBUSH_DATA.deck.in, 6);
}
on("newgame", () => {
  AMBU.stage = 0;
  Object.assign(AMBU, { hold: null, raid: null, looked: false, taken: {} });
  Object.assign(AMBU, { fate: null, gave: false, ended: false, flying: false, got: { man: false, box: false }, deeds: {} });
  ambQuest(false);
});
saveable(
  "ambush",
  () => ({
    stage: AMBU.stage,
    gun: AMBU.gun,
    looked: AMBU.looked,
    taken: { ...AMBU.taken },
    cleared: AMBU.cleared,
    flying: AMBU.flying,
    fate: AMBU.fate,
    gave: AMBU.gave,
    got: { ...(LOOSE.on ? LOOSE.had : AMBU.got) }, // (as the hall comes apart: who was with you when it began, for it begins again)
    deeds: { ...AMBU.deeds },
    ended: AMBU.ended,
  }),
  d => {
    Object.assign(AMBU, {
      stage: d.stage || 0,
      gun: !!d.gun,
      looked: d.looked ?? !!d.gun,
      taken: { ...d.taken },
      raid: null,
      cleared: !!d.cleared,
      flying: !!d.flying,
      hold: null,
      fate: d.fate || null,
      gave: !!d.gave,
      got: { man: false, box: false, ...d.got },
      deeds: { ...d.deeds },
      ended: d.ended ?? !!d.fate, // (a save from before the launch: that story was over with the choice)
    });
    ambQuest(AMBU.stage > 0);
    if (AMBU.stage === 1 && LEVEL.id === AMBUSH_DATA.ship.level) return ambBlast(); // saved while they were aboard: from the shot again
    if (AMBU.stage === 1) ambAboard(); // saved at her berth: he walks you up again
    if (AMBU.stage === 1 && AMBU.flying) ambFlight(); // saved mid-run: you are back at the helm in the berth
  },
);
// where you stand to try one part of their ship: x, y, which way
const INSIDE_AT = { "ship-in": null, man: [55.6, 10.4, -1.2], oru: [34.6, 30.4, 1.57], hangar: [78, 24.2, 0] };
// index.html#ambush (aboard at her berth) or #ambush=PART: berth (the hall she lies in), flight, blast, ship, cross (their open deck), gate (before its
// first wall), battle (behind it), barricade (before the second), ship-in (their ship inside, from its lock), man, oru, hangar (at each of its three
// goals), loose, adrift, to try one part on its own
function ambushTry(part) {
  if (!part) return ambushStart();
  if (part === "berth") return boardTry();
  if (part === "loose" || part === "adrift") return adriftTry(part);
  INTRO.on = false;
  ambFresh();
  ambQuest(true);
  emit("story", { at: "aboard" });
  if (part === "flight") return (ambAboard(), ambFlight());
  if (part === "blast") return ambBlast();
  AMBU.stage = 2;
  ambGo(AMBUSH_DATA.ship.level);
  if (part === "ship") return;
  AMBU.gun = AMBU.looked = AMBU.cleared = true;
  AMBU.stage = 3;
  ENEMIES = [];
  emit("story", { at: "later" }); // the sidearm, their gun and one of their suits: what you would have by now (18za)
  S.armed = true;
  suitUp();
  if (part === "cross" || part === "battle") return crossStart(part === "battle" ? part : "");
  if (part === "gate" || part === "barricade") return wallsTry(part);
  ambInside();
  const at = INSIDE_AT[part];
  if (!at) return;
  Object.assign(P, { x: at[0], y: at[1], ex: at[0], ey: at[1], a: at[2] });
  $("toast").style.display = "none";
  if (part === "hangar") Object.assign(ARK, { gate: 1, wind: true });
}

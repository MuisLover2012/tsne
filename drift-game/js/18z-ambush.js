// ===== the ambush: what comes after the intro, from the dock to the fight aboard their ship =====
// The intro ends on the dock, and you walk him to your ship and aboard (18zc). Then, in order (AMBU.stage):
// 1 aboard with the man (he walks up to the bridge with you), the helm casts off, and the flight for the Concord: ships with
//   no lane lights, a fight you can't win (waves without end, then the big hull's guns); when the runner dies you're back in
//   her cockpit at the helm as the hit comes: thrown behind the low wall, held there crouched while they take him (all in
//   first person: the people act in life scenes, content/life/ambush.js; no cutscenes)
// 2 aboard your dead runner, behind the cockpit's low wall: take your sidearm from the footlocker, clear the boarders left aboard
// 3 out of her lock on a spacewalk, past their suits on the hull, to their airlock (an EVA_DOORS hatch, 17-eva)
// 4 aboard their ship (the demo deck's hull), past their crew to the hold and the choice that ends it (18zb). Words, places, fights: content/ambush.js.
// index.html#ambush plays it from the dock's end, #ambush=flight|blast|ship|eva|deck one part.
const AMBU = {
  stage: 0,
  gun: false,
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
  endT: -1, // the ending's clock
  off: false, // the intro ends on its own card (smoke's intro checks)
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
    get d() {
      return AMBU.stage >= 2 ? D.lost : D.d;
    },
    steps: [
      { t: D.steps.berth, done: () => AMBU.stage >= 1, where: boardWhere },
      { t: D.steps.helm, done: () => AMBU.flying || AMBU.stage >= 2, where: ambHelm },
      {
        t: D.steps.fly,
        done: () => AMBU.stage >= 2,
        where: () =>
          AMBU.hold && AMBU.hold.phase === "free" ? AMBUSH_DATA.blast.closet : AMBU.flying && !BRG.on ? ambHelm() : null,
      },
      { t: D.steps.gun, done: () => AMBU.gun, where: () => (AMBU.stage === 2 && !AMBU.gun ? { x: G.x, y: G.y } : null) },
      { t: D.steps.clear, done: () => AMBU.cleared },
      { t: D.steps.suit, done: () => AMBU.stage >= 4 || ambSuited(), where: ambSuitAt },
      { t: D.steps.cross, done: () => AMBU.stage >= 4 },
      { t: D.steps.crew, done: () => AMBU.stage >= 5 },
      {
        t: D.steps.door,
        done: () => AMBU.stage >= 5 && !!lifeOf("their-hold") && lifeOf("their-hold").state !== "wait",
        where: ambHoldMark,
      },
      { t: D.steps.choose, done: () => !!AMBU.fate, where: () => lifeSpot("their-hold", "oru") },
    ],
  });
}
// the shut door on their deck (the compass mark)
const ambHoldMark = () => {
  const [x, y] = AMBUSH_DATA.hold.door;
  return LEVEL.id === AMBUSH_DATA.deck.level ? { x: x + 0.5, y: y + 0.5 } : null;
};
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
// the helm of your runner at her berth, while you haven't cast off yet (the compass mark)
const ambHelm = () => (LEVEL.id === AMBUSH_DATA.aboard.level ? AMBUSH_DATA.aboard.helm : null);
// you are aboard her at her berth, in the lock with him behind you (18zc brings you here)
function ambushStart() {
  INTRO.on = false;
  INTRO.lock = null;
  introQuest(false);
  emit("story", { at: "aboard" }); // your sidearm rides in the footlocker by the helm (the story's kit, 18za)
  AMBU.stage = 1;
  AMBU.gun = AMBU.cleared = AMBU.flying = false;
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
// the runner is lost: no tow home this time. You are in her cockpit, at the helm, coming to (the boarding, played round you:
// life scene ambush-blast); the boarders aren't guards until it's over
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
  AMBU.hold = { phase: "wake", t0: 0, clang: [], ring: false, hint: false, nag: -1, bang: false };
  S.armed = false; // no gun in your hands at the helm
  P.gun = P.ads = 0;
  P.pitch = 0;
  lifeStart("ambush-blast");
  P.shake = 0.5;
}
on("shiplost", d => {
  if (d.fight !== AMBUSH_DATA.flight.fight || AMBU.stage !== 1) return;
  d.held = true;
  ambTaken("ambush-snare");
});
// 0..1 through a stretch of black and of quiet after a blow at u s into it: the black cover's strength (1 black) and how far sounds
// are down (1 normal); W: { black, dim, dimTo } of AMBUSH_DATA.blast
function ambStun(u, W) {
  const ease = k => k * k * (3 - 2 * k),
    seg = (r, a, b) => clamp((u - r[a]) / (r[b] - r[a]), 0, 1);
  return {
    black: ease(seg(W.black, 0, 1)) * (1 - ease(seg(W.black, 2, 3))),
    sound: 1 - (1 - W.dimTo) * ease(seg(W.dim, 0, 1)) * (1 - ease(seg(W.dim, 2, 3))),
  };
}
// how far sounds are down just after the charge goes (you are behind a door): in, held, out
function ambBangDim(u) {
  const D = AMBUSH_DATA.blast.dimBang;
  return u < 0 ? 1 : 1 - (1 - D.to) * clamp(Math.min(u / D.in, (D.in + D.hold + D.out - u) / D.out, 1), 0, 1);
}
// the first minute of the boarding: you can look but not move at the helm, then you stand and walk; in the closet you look out
// through the louvres; with no hiding the charge knocks you flat. Each frame it sets what you see and hear for the scene's time
function ambHoldTick() {
  const B = AMBUSH_DATA.blast,
    H = AMBU.hold,
    L = lifeOf("ambush-blast"),
    t = L ? L.t : 0,
    ease = k => k * k * (3 - 2 * k);
  if (!L) return ambHoldEnd();
  P.unseen = 2; // the boarders of the scene act on their own: nothing sees you until the guards take over
  if (H.phase === "out" || H.phase === "step") return ambClosetTick(L, H);
  let black = 0,
    sound = 1;
  if (H.phase === "flat") ({ black, sound } = ambFlatTick(L, H));
  else {
    const w = ambStun(t, B.wake);
    black = w.black;
    sound = Math.min(w.sound, ambBangDim(t - B.bang));
  }
  if (t >= B.wake.ring && !H.ring) ((H.ring = true), sfx("ring", 1));
  B.clang.forEach((c, i) => {
    if (t >= c && !H.clang[i]) ((H.clang[i] = true), (P.shake = B.clangShake));
  });
  if (t >= B.bang && !H.bang) {
    H.bang = true;
    P.shake = H.phase === "hid" ? 0.5 : 0.9;
  }
  SOUND_DIM = sound;
  introFade(black);
  if (H.phase === "wake" || H.phase === "rise") {
    // at the helm, leaning as you come to, then standing up out of the seat
    const k = H.phase === "rise" ? clamp((t - B.stand) / B.standOver, 0, 1) : 0;
    [P.x, P.y] = B.seat;
    P.a = ambLookAt(B.seatLook, t);
    P.pitch = 0;
    P.cr = B.seatCr * (1 - ease(k)); // 0 standing, 1 flat down
    P.crT = false;
    P.rollKick = B.wake.tilt * (1 - clamp((t - B.wake.black[2]) / (B.wake.black[3] + 1 - B.wake.black[2]), 0, 1)) ** 2;
    P.vx = P.vy = 0;
    P.held = true;
    if (t >= B.stand) H.phase = "rise";
    if (k >= 1) ((H.phase = "free"), (P.held = false), (P.rollKick = 0));
  } else if (H.phase === "free") ambFreeTick(L, H, t);
  else if (H.phase === "in" || H.phase === "hid") ambHidingTick(L, H);
  if (L.state === "done") ambHoldEnd();
}
// the value of a list of [seconds, value] at time t, easing between
function ambLookAt(list, t) {
  let v = list[0][1];
  for (let i = 1; i < list.length; i++) {
    const [t0, a] = list[i - 1],
      [t1, b] = list[i],
      k = clamp((t - t0) / (t1 - t0), 0, 1);
    v = a + (b - a) * k * k * (3 - 2 * k);
    if (t < t1) break;
  }
  return v;
}
// you can move: the hint to hide, and his orders while you don't; the charge finds you in the open at `bang`
function ambFreeTick(L, H, t) {
  const B = AMBUSH_DATA.blast,
    closed = L.gates.some(g => !g.open && L.t >= g.t0);
  if (t >= B.hint[0] && !H.hint) ((H.hint = true), toast(B.hint[1], 4));
  if (closed && TIME - H.nag >= B.nagEvery) {
    const sp = lifeSpeaker(L, "man");
    Object.assign(sp, lifeWhere(L, "man", L.t));
    H.nag = TIME;
    H.nags = (H.nags || 0) + 1;
    bark(sp, B.nag[(H.nags - 1) % B.nag.length], 1);
  }
  if (t >= B.bang) ambFlat(H);
}
// E at the closet: you step in, the door swings shut over you and the louvres close over the view; the scene runs on
function ambHide() {
  const B = AMBUSH_DATA.blast,
    H = AMBU.hold,
    L = lifeOf("ambush-blast");
  Object.assign(H, { phase: "in", t0: TIME, from: [P.x, P.y, P.a] });
  P.held = true;
  sfx("door", 0.6, { pos: [B.closet.x, B.closet.y] });
  lifeGo("ambush-blast", "hide");
  L.closet = 1;
}
// stepping into the closet, then standing in it: the door, the louvres, where you may look
function ambHidingTick(L, H) {
  const B = AMBUSH_DATA.blast,
    k = H.phase === "in" ? clamp((TIME - H.t0) / B.inOver, 0, 1) : 1,
    e = k * k * (3 - 2 * k),
    [fx, fy, fa] = H.from || B.spot,
    [sx, sy, sa] = B.spot;
  L.closet = 1 - e; // the door swings shut as you go in
  L.sc.slats = clamp((k - B.slatFrom) / (1 - B.slatFrom), 0, 1);
  P.fovK = 1 + B.look.zoom * L.sc.slats; // the view drawn in a little: you are looking at them through the slats
  P.x = fx + (sx - fx) * e;
  P.y = fy + (sy - fy) * e;
  P.vx = P.vy = 0;
  P.cr = 0;
  P.crT = false;
  P.held = true;
  if (H.phase === "in") {
    P.a = fa + angDiff(fa, sa) * e;
    if (k >= 1) ((H.phase = "hid"), sfx("clank", 0.35, { pos: [B.closet.x, B.closet.y] }));
    return;
  }
  // from in there you look out through the slats: a little either way, a little up and down
  const d = Math.atan2(Math.sin(P.a - sa), Math.cos(P.a - sa));
  P.a = sa + clamp(d, -B.look.yaw, B.look.yaw);
  P.pitch = clamp(P.pitch, B.look.pitch[0], B.look.pitch[1]);
}
// the charge and you in the open: flat, black, and the scene runs on without you
function ambFlat(H) {
  Object.assign(H, { phase: "flat", t0: TIME, from: [P.x, P.y, P.a], jumped: false });
  P.held = true;
  hurtYou(AMBUSH_DATA.blast.hurt, "blast");
}
// knocked flat: the picture goes black, the sound with it; after `hold` s the scene is run on to its last moments, and you come to
// where you fell, the picture and the sound back over `back` s, then up on your feet
function ambFlatTick(L, H) {
  const F = AMBUSH_DATA.blast.flat,
    u = TIME - H.t0,
    back = clamp((u - F.hold) / F.back, 0, 1),
    up = clamp((u - F.hold - F.back * 0.5) / F.up, 0, 1);
  if (u >= F.hold && !H.jumped) {
    H.jumped = true;
    L.t = Math.max(L.t, L.dur - F.tail); // what they did meanwhile you never saw
    toast(F.say, 4);
  }
  [P.x, P.y, P.a] = H.from;
  P.vx = P.vy = 0;
  P.cr = 0.9 * (1 - up * up * (3 - 2 * up));
  P.rollKick = 10 * (1 - back) * Math.min(1, u * 4);
  const k = 1 - back * back * (3 - 2 * back);
  return { black: Math.min(1, u / F.in) * k, sound: 1 - Math.min(1, u / F.in) * k * 0.9 };
}
// the scene is over: the four who stayed are the level's guards now, the scene's people gone; if you hid you are in the closet,
// looking out, until you step out; otherwise you are free where you fell
function ambHoldEnd() {
  const H = AMBU.hold,
    L = lifeOf("ambush-blast");
  P.jz = P.rollKick = 0;
  SOUND_DIM = 1;
  introFade(0);
  ENEMIES = SETUPS[SETUP].foes.map(mkFoe);
  ambOnShip();
  if (H && (H.phase === "hid" || H.phase === "in")) {
    H.phase = "out";
    P.held = false; // the E prompt works; ambClosetTick keeps you in
    return;
  }
  AMBU.hold = null;
  P.held = false;
  if (L) delete L.closet;
}
// in the closet when the scene is over: you stay and look until E ("Step out")
function ambClosetTick(L, H) {
  const B = AMBUSH_DATA.blast,
    S2 = B.step;
  if (H.phase === "out") {
    L.sc.slats = 1;
    P.fovK = 1 + B.look.zoom;
    [P.x, P.y, P.a] = B.spot;
    P.vx = P.vy = 0;
    const d = Math.atan2(Math.sin(P.a - B.spot[2]), Math.cos(P.a - B.spot[2]));
    P.a = B.spot[2] + clamp(d, -B.look.yaw, B.look.yaw);
    return;
  }
  // stepping out: the louvres open, the door swings wide as you push it, you stand in front of the closet
  const k = clamp((TIME - H.t0) / S2.over, 0, 1),
    e = k * k * (3 - 2 * k),
    [fx, fy, fa] = B.spot,
    [ox, oy, oa] = S2.out;
  L.sc.slats = 1 - clamp(k / 0.4, 0, 1);
  P.fovK = 1 + B.look.zoom * L.sc.slats;
  L.sc.closets = { ...(L.sc.closets || {}), closet: clamp((k - 0.3) / 0.7, 0, 1) };
  P.x = fx + (ox - fx) * e;
  P.y = fy + (oy - fy) * e;
  P.a = fa + angDiff(fa, oa) * e;
  P.vx = P.vy = 0;
  P.held = true;
  if (k >= 1) {
    AMBU.hold = null;
    P.held = false;
    P.unseen = 0;
    L.sc.slats = 0;
    P.fovK = 1;
    delete L.closet;
  }
}
// E at the closet: "Hide" once he has opened it (and before the charge), "Step out" when it is over
on("prompt", d => {
  const H = AMBU.hold,
    B = AMBUSH_DATA.blast,
    L = H && lifeOf("ambush-blast");
  if (!H || !L || Math.hypot(P.x - B.closet.x, P.y - B.closet.y) > B.closet.reach) return;
  if (H.phase === "free" && L.t >= B.closet.from && L.t < B.bang) ((d.t = B.closet.a), (d.cb = ambHide));
  else if (H.phase === "out") ((d.t = B.step.a), (d.cb = () => Object.assign(H, { phase: "step", t0: TIME })));
});
// the same, put at once: you are in the closet with the scene over (index.html#ambush=ship)
function ambInCloset() {
  const B = AMBUSH_DATA.blast,
    L = lifeOf("ambush-blast");
  L.state = "done";
  L.t = L.dur;
  L.hidden = false;
  L.closet = 0;
  AMBU.hold = { phase: "out" };
  [P.x, P.y, P.a] = B.spot;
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
  emit("story", { at: "gun" }); // the one you got in the Well, with its spare rounds (18za)
  S.armed = true;
  snd("draw");
  toast(AMBUSH_DATA.ship.tookBy[questOf("gun").out] || AMBUSH_DATA.ship.took, 3); // the gun you got for the drive, if you did
}
// the footlocker as a thing to use on your boarded runner, while you're still unarmed (not while they are coming aboard: you
// were told to hide, and the scene's people are not yet anyone you could fight)
on("built", () => {
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  const G = AMBUSH_DATA.ship.gun;
  CUR.things.push({
    x: G.x,
    y: G.y,
    n: G.n,
    a: () => (AMBU.gun ? "empty" : G.a),
    f: () => !AMBU.gun && ambTakeGun(),
    off: () => !!AMBU.hold,
  });
});
// each frame aboard: the last boarder down clears your ship, the last spacer down their deck (no gun in your hands until you
// have one: the story's kit, 18za)
function ambTick(dt) {
  if (AMBU.hold) return ambHoldTick();
  if (MODE !== "walk" || CUT.on || !ENEMIES.length || ENEMIES.some(e => !e.dead)) return;
  if (AMBU.stage === 2 && LEVEL.id === AMBUSH_DATA.ship.level) {
    AMBU.cleared = true;
    AMBU.stage = 3;
    ambRunnerAt();
    toast(AMBUSH_DATA.ship.clear, 5);
  } else if (AMBU.stage === 4 && LEVEL.id === AMBUSH_DATA.deck.level) {
    AMBU.stage = 5;
    toast(AMBUSH_DATA.deck.clear, 4);
  }
}
on("tick", d => ambTick(d.dt));
// your runner made afresh (a load, going down aboard or out there): once she's cleared she stays clear (the boarders lie where
// they stood, their suits still on them to take), and you're by the lock
on("reset", () => {
  if (LEVEL.id !== AMBUSH_DATA.ship.level) return;
  const L = lifeOf("ambush-blast");
  if (L && !AMBU.hold) ((L.state = "done"), (L.t = L.dur)); // the boarding is over: its people are the guards now
  if (!AMBU.cleared) return;
  for (const e of ENEMIES) Object.assign(e, { dead: true, hp: 0, dieT: 1 });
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
on("newgame", () => {
  AMBU.stage = 0;
  AMBU.hold = null;
  Object.assign(AMBU, { endT: -1, fate: null, gave: false, ended: false, flying: false });
  ambQuest(false);
});
saveable(
  "ambush",
  () => ({ stage: AMBU.stage, gun: AMBU.gun, cleared: AMBU.cleared, flying: AMBU.flying, fate: AMBU.fate, gave: AMBU.gave }),
  d => {
    Object.assign(AMBU, {
      stage: d.stage || 0,
      gun: !!d.gun,
      cleared: !!d.cleared,
      flying: !!d.flying,
      hold: null,
      fate: d.fate || null,
      gave: !!d.gave,
      ended: !!d.fate,
      endT: -1,
    });
    ambQuest(AMBU.stage > 0);
    if (AMBU.stage === 1) ambAboard(); // saved at her berth: he walks you up again
    if (AMBU.stage === 1 && AMBU.flying) ambFlight(); // saved mid-run: you are back at the helm in the berth
    if (AMBU.stage === 3) ambRunnerAt();
  },
);
// index.html#ambush (aboard at her berth) or #ambush=PART: berth (the hall she lies in), flight, blast, ship, eva, deck, to try one part on its own
function ambushTry(part) {
  if (!part) return ambushStart();
  if (part === "berth") return boardTry();
  INTRO.on = false;
  ambQuest(true);
  emit("story", { at: "aboard" });
  if (part === "flight") return (ambAboard(), ambFlight());
  if (part === "blast") return ambBlast();
  ambGo(AMBUSH_DATA.ship.level);
  AMBU.stage = 2;
  if (part === "ship") return (ambOnShip(), ambInCloset());
  AMBU.gun = AMBU.cleared = true;
  AMBU.stage = 3;
  ENEMIES = [];
  ambRunnerAt();
  emit("story", { at: "later" }); // the sidearm, their gun and one of their suits: what you would have by now (18za)
  S.armed = true;
  if (part === "eva") return startEVA();
  ambEnterDeck();
}

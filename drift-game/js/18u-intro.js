// ===== the intro: waking in Berth 31, Hob's knock, getting dressed, the row, the lift (beats 1 to 5 of the playable opening) =====
// The game's own opening, played on foot. A real player with no save starts here (19-main), or index.html#intro. Black, a knock
// on the door, you wake on the bunk; open the door (E): Hob, who owns the berths, wants the rent and has a job for you, and
// hands you 5 cells (a short acted scene); the door shuts; you must dress (the closet) before the door will let you out; walk
// Berth Row (its people are life scenes, 18v) to the lift, press the panel: the doors shut, a heavy ride of a few seconds, and
// the doors open on the next level (`well`). Where things are lives in the levels (`intro`, `lift`), the lines and the quest in
// content/intro.js (INTRO_DATA); this file is the flow. The lift ride is js/18x-transit.js.
const GUN = "gun"; // the quest of the sidearm (content/quests/intro-gun.js): the man will not take you unarmed
const INTRO = { on: false, step: 0, dressed: false, met: false, lock: null, t: 0, ride: null, fade: 0, idle: 0 };
// steps: 0 not in the intro, 1 answer the door, 2 get dressed, 3 go down to the bar (dressed), 5 in the bar (meet the man, fetch a sidearm), 6 done with him
const introSpot = k => (LEVEL.intro && LEVEL.intro[k]) || null;
// the quest in the log ("A job, maybe"); it is only there while the intro is
function introQuest(on) {
  const i = QUEST_LOG.findIndex(q => q.id === INTRO_DATA.quest.id);
  if (i >= 0) QUEST_LOG.splice(i, 1);
  if (!on) return;
  const Q = INTRO_DATA.quest;
  QUEST_LOG.unshift({
    id: Q.id,
    n: Q.n,
    main: true,
    d: Q.d,
    told: Q.told,
    steps: [
      { t: Q.steps[0], done: () => INTRO.step >= 2, where: () => introSpot("door") },
      { t: Q.steps[1], done: () => INTRO.dressed, where: () => introSpot("closet") },
      {
        t: () => (LEVEL.id === "berth-row" ? Q.steps[2] : Q.below),
        done: () => INTRO.step >= 5,
        where: () => (INTRO.step >= 3 && INTRO.step < 5 ? introSpot("goal") : null),
      },
      {
        t: () => (INTRO.come ? Q.steps[3] : INTRO_DATA.meet.step),
        at: INTRO_DATA.meet.level,
        done: () => !!questOf(GUN).at,
        where: () =>
          INTRO.step === 5 && !questOf(GUN).at && LEVEL.meet ? (INTRO.come ? personSpot(LEVEL.meet.who) : waitSpot()) : null,
      },
      {
        t: Q.steps[4],
        at: INTRO_DATA.meet.level,
        by: GUN, // until you have one, the compass shows the way to it
        done: () => INTRO.met,
        where: () => (INTRO.step === 5 && questOf(GUN).out && LEVEL.meet ? personSpot(LEVEL.meet.who) : null),
      },
      ...introDocksSteps(),
    ],
  });
}
// where to wait for him: a free stool at the counter
const waitSpot = () => {
  const s = (LEVEL.seats || [])[0];
  return s ? { x: s.x, y: s.y } : meetAt(MEET.stools[0], MEET.stool);
};
// the black cover over the picture (0 clear, 1 black)
function introFade(v) {
  INTRO.fade = v;
  const s = $("cutFade").style;
  s.display = v > 0.001 ? "block" : "none";
  s.opacity = v.toFixed(3);
  s.background = "#000";
}
// start the intro: the bunk in Berth 31 in the dark, in your pyjamas with almost nothing, the knock. With `build` (a new
// game), you are up already instead: at the bathroom mirror with the character builder (18ua: your look, and your first
// stat and perk points); when you are done the knocks come at the door
function introStart(build) {
  INTRO.on = true;
  INTRO.step = 1;
  INTRO.dressed = false;
  INTRO.met = false;
  INTRO.ride = null;
  INTRO.opened = false;
  meetForget();
  INTRO.calls = 0;
  INTRO.hint = false;
  introGo("berth-row");
  emit("story", { at: "start" }); // nothing on you but your clothes from here on (the story's kit, 18za)
  S.armed = false;
  S.cr = INTRO_DATA.cells.start;
  GEAR_ST.worn.outfit = "pyjamas";
  applyGear();
  introQuest(true);
  $("toast").style.display = "none";
  INTRO.lock = build ? "build" : "wake";
  INTRO.a0 = P.a;
  INTRO.knocks = INTRO_DATA.wake.knocks.slice();
  if (build) INTRO.t = 0;
  else introPreStart();
  introFade(build ? 0 : 1);
  if (!build) return;
  Object.assign(SK, { lv: 1, xp: 0, free: false }); // a real new game: points are counted, the first few spent at the mirror
  resetSkills();
  introPlace(...introSpot("mirror").stand);
  looksOpen("build", () => ((INTRO.lock = "knock"), introPreStart()));
}
// nothing of the man yet: not come, nothing asked, nothing answered
function meetForget() {
  Object.assign(INTRO, { come: null, spot: null, arrived: false, asked: [], said: {}, talked: null, due: null, slow: false });
}
// stand you at x, y facing a, your eye there too, looking level
const introPlace = (x, y, a) => Object.assign(P, { x, y, ex: x, ey: y, a, pitch: 0 });
// go to a level keeping everything of yours (the cutscene engine's trick), and place you where its spawn says
function introGo(id) {
  const keep = { ...S };
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
  if (INTRO.on) {
    $("toast").style.display = "none"; // not the room's setup name ("The Dry Cell."): the intro names places in its own words
    S.armed = false; // you are only going for a drink: no level change of the intro puts a gun in your hands
    P.gun = P.ads = 0; // and no rifle flashes up as the new room is made
  }
}
// where a person of the level stands now (the compass mark)
function personSpot(id) {
  const p = personById(id);
  return p ? { x: p.x, y: p.y } : null;
}
// ---- meeting the man at the bar: he is expected, and comes when the bar says (18uc). His talk: how he opens it (by how he came), the
// job, topics in any order with his own questions among them, "Are you armed?" (a lie with Nerve, the sidearm quest without), and when
// you come back with a gun a word on what you did meanwhile and on how you got it; then he walks you to the docks. The words and the
// tree are INTRO_DATA.meet (content/intro.js) ----
// one answer of his talk: its words (a check names its stat in front, greyed if you lack it), and where it leads
function meetOpt([words, to, need]) {
  const lack = need && rankOf(need[0]) < need[1];
  const o = [need ? `(${STAT_BY[need[0]].n}) ${words}` : words, () => meetTake(lack ? need[2] : to, to)];
  o.dim = lack;
  return o;
}
// what an answer does: `to` is where it was meant to go (a topic you asked, even if the check failed), `next` where it goes
function meetTake(next, to = next) {
  const T = INTRO_DATA.meet,
    topic = T.hub.some(h => h[1] === to) && to !== "arm";
  if (topic && !INTRO.asked.includes(to)) INTRO.asked.push(to);
  if (topic && INTRO.asked.length % 2 === 0) INTRO.due = Object.keys(T.asks).find(k => !(k in INTRO.said)) || null;
  if (next === "go") return (questSet(GUN, 1), null);
  if (next === "lie") return (questSet(GUN, 0, "lie"), "lie");
  if (next === "met") return (introMet(), null);
  if (next === "half") meetHalf();
  return next;
}
// half now, as far as he goes: fifty, taken off the counter
function meetHalf() {
  if (INTRO.said.half) return;
  INTRO.said.half = 1;
  const [x, y] = (INTRO.spot || MEET.old).pkg || [MEET.old.x, MEET.old.y],
    take = () => questCells(50, "Half now");
  // (in reach, your hand goes for them; else no step is made up to him: your view stays on his face)
  if (Math.hypot(x - P.x, y - P.y) > HANDOVER.reach) return take();
  handTake(["cells"], () => [x, y, 0.5, 0], take);
}
// his question, asked in the same breath as a reply: your answer is kept in INTRO.said
function meetAsk(id, say) {
  return {
    text: say + " " + INTRO_DATA.meet.asks[id].ask,
    part: "ask",
    opts: INTRO_DATA.meet.asks[id].opts.map(([words, value, reply]) => [
      words,
      () => ((INTRO.said[id] = value), (INTRO.due = null), (INTRO.reply = reply), "ack"),
    ]),
  };
}
// what he has heard of your side jobs: the first remark that fits, else his plain "Well?"
function meetRemark() {
  const T = INTRO_DATA.meet,
    r = T.remarks.find(([q, out]) => questOf(q).out === out);
  return r ? r[2] : T.well;
}
// the talk of the man at the bar. part: what he does while he says it, one of the parts of his scene (else the one named as the node)
function introMeetTalk(p, node = "hello") {
  const M = LEVEL.meet,
    T = INTRO_DATA.meet,
    out = questOf(GUN).out;
  if (INTRO.met && M.after) return { text: M.after, opts: [["Leave.", () => null]] };
  if (out && out !== "lie")
    return node === "gun"
      ? { text: T.back[out], opts: [[T.follow, () => (introMet(), null)]], part: out === "stolen" ? "backStolen" : "back" }
      : { text: meetRemark(), opts: [[T.show, () => (handShow(), "gun")]], part: "well" };
  if (out === "lie") node = "lie";
  else if (questOf(GUN).at) return { text: T.wait, opts: [[T.leave, () => null]], part: "wait" };
  const opener = T.open[INTRO.come === "gun" ? "gun" : INTRO.come === "wait" || !INTRO.come ? "wait" : "found"];
  if (node === "hello" && INTRO.talked) node = "more"; // you have heard the job: on from there
  const N = T.nodes[node] || opener,
    hub = N.hub || (N === T.nodes.price && INTRO.said.half);
  if (node === "job") INTRO.talked = 1;
  let say = node === "ack" ? INTRO.reply : (INTRO.come === "gun" && N.sayGun) || N.say;
  const part = N.part || node;
  if (hub && INTRO.due && node !== "ack") return meetAsk(INTRO.due, say);
  const opts = hub ? T.hub.filter(o => o[1] === "arm" || !INTRO.asked.includes(o[1])) : N.again ? T.nodes[N.again].opts : N.opts;
  return { text: say, part, opts: opts.map(meetOpt) };
}
// the end of the talk: the man tucks the package under his cloak (18uc) and then sets off with you (or, with no docks, a card shows)
function introMet() {
  if (INTRO.met) return;
  INTRO.met = true;
  INTRO.step = 6;
  if (!meetTuck(introAfterMeet)) introAfterMeet();
}
// after the tuck: the man walks you to the docks (the card comes there), else a card over a dim picture for a few seconds, then you are free
function introAfterMeet() {
  if (introDocksStart()) return;
  INTRO.card = LEVEL.meet;
  INTRO.lock = "card";
  INTRO.t = 0;
  setPrompt(null);
}
// the intro's people in a level just made (or loaded): the man at the bar and Hob get their talks, Hob is at your door only
// until you have answered it, and your door stays shut until you are dressed
function introCast() {
  if (!INTRO.on) return;
  const st = LEVEL.meet && personById(LEVEL.meet.who);
  if (st) {
    Object.assign(st, { talk: introMeetTalk, story: true }); // the man at the bar
    if (INTRO.step >= 3 && INTRO.step < 5) INTRO.step = 5; // in the bar: "Go down to the bar" is done
    st.hidden = !INTRO.come || meetActing(); // not come yet, or his body is the scene's (18uc)
  }
  const hob = personById("hob");
  if (hob) {
    Object.assign(hob, { talk: introHobTalk, story: true });
    hob.hidden = INTRO.step !== 1 || !!INTRO.lock; // at the door only until you have answered it
  }
  if (INTRO.step >= 2) {
    const D = DOORS[introDoorKey()];
    if (D && !INTRO.dressed) D.hold = 0;
  }
}
on("reset", introCast);
const introDoorKey = () => {
  const d = introSpot("doorCell");
  return d ? d[1] * MW + d[0] : -1;
};
// the things E can use in this level: your door and closet in Berth 31, the lift's panel. A thing with no use now has no place
on("built", () => {
  const I = LEVEL.intro,
    live = f => (INTRO.on ? f() : false);
  if (I && I.door) {
    CUR.things.push({
      get x() {
        return live(() => INTRO.step === 1 && !INTRO.lock && !INTRO.opened) ? I.door.x : -99; // once open, Hob is the thing to use (Talk to Hob)
      },
      y: I.door.y,
      n: "Door",
      a: () => "open it",
      f: introOpenDoor,
    });
    CUR.things.push({
      get x() {
        return live(() => INTRO.step >= 2 && !INTRO.dressed && !INTRO.opened) ? I.door.x : -99;
      },
      y: I.door.y,
      n: "Door",
      a: () => "go out",
      f: () => toast(INTRO_DATA.notDressed, 1.8),
    });
    CUR.things.push({
      get x() {
        return live(() => !INTRO.dressed && !INTRO.lock) ? I.closet.x : -99;
      },
      y: I.closet.y,
      n: "Locker",
      a: () => INTRO_DATA.locker,
      f: introDress,
    });
  }
  for (const e of LEVEL.exits || [])
    CUR.things.push({ x: e.x, y: e.y, n: e.n, a: () => e.verb || "go in", f: () => introExit(e) });
});
// ---- exits: a door to another level. E on it, or walking in, fades out, loads `to`, and puts you at its `arrive` (else `spawn`) ----
const EXIT = { t: -1, to: null, cool: 0 };
// start going through an exit of this level
function introExit(e) {
  if (EXIT.t >= 0 || !LEVELS[e.to]) return void (LEVELS[e.to] || toast("The door is stuck.", 1.6));
  const d = { to: e.to, stop: "" }; // (a system may keep you here: 18zc)
  emit("leaving", d);
  if (d.stop) return void toast(d.stop, 1.8);
  EXIT.t = 0;
  EXIT.to = e.to;
  EXIT.came = LEVEL.id;
  setPrompt(null);
  sfx("hatch", 0.8, { pos: [e.x, e.y] });
}
// each frame of an exit: the door opens, the picture fades, the level changes, the picture comes back
function exitTick(dt) {
  if (EXIT.cool > 0) EXIT.cool -= dt;
  if (EXIT.t < 0) {
    for (const e of LEVEL.exits || []) {
      const d = e.in && DOORS[Math.floor(e.y) * MW + Math.floor(e.x)];
      if (d && EXIT.cool <= 0 && Math.hypot(P.x - e.in[0], P.y - e.in[1]) < 0.55) introExit(e); // walked in through the door
    }
    return;
  }
  EXIT.t += dt;
  P.vx = P.vy = P.spd = 0;
  if (EXIT.t < 0.5) introFade(clamp(EXIT.t / 0.5, 0, 1));
  else if (EXIT.to) {
    introGo(EXIT.to);
    const A = LEVEL.arrive || LEVEL.spawn;
    P.x = A[0];
    P.y = A[1];
    P.a = A[2];
    EXIT.to = null;
    EXIT.cool = 2;
    emit("exit", { to: LEVEL.id, from: EXIT.came });
  } else {
    introFade(clamp(1 - (EXIT.t - 0.5) / 0.5, 0, 1));
    if (EXIT.t > 1.05) EXIT.t = -1;
  }
}
on("tick", d => exitTick(d.dt));
// ---- Hob at your door: the life scene INTRO_DATA.hob.scene (content/life/berth-row.js) is his body from the moment the door opens. It
// waits at its gate `talk` while he talks (a part for each line), then he holds the cells out at the gate `take-cells`, and goes on down
// the row. You are free all the while; he stands in the way out, and your door shuts behind him ----
const hobScene = () => (INTRO.on && INTRO.opened ? lifeOf(INTRO_DATA.hob.scene) : null);
// E on the door: it slides open on him, his fist still up from knocking
function introOpenDoor() {
  INTRO.opened = true;
  INTRO.hint = false;
  introNote(null);
  sayHush();
  setPrompt(null);
  lifeStart(INTRO_DATA.hob.scene);
}
// the person Hob (his talk, and where the compass finds him) goes with the scene's
on("tick", () => {
  const L = hobScene();
  if (L) Object.assign(personById("hob"), lifeWhere(L, "hob", L.t), { hidden: true });
});
// he talks as soon as he stands there, and again when you ask (E) after breaking off
function hobTalk() {
  const L = hobScene(),
    hob = personById("hob");
  chatWith(hob, L, "hob", true);
  startTalk(hob);
}
on("lifeat", d => hobScene() && d.scene === INTRO_DATA.hob.scene && d.name === "talk" && hobTalk());
// Hob's talk: a short opener, then sem's lines (INTRO_DATA.hob.hello is the opener and the job together; `open` and `job` may be set apart);
// "Thanks, Hob." lets his scene go on to the cells
function introHobTalk(p, node) {
  const T = INTRO_DATA.hob,
    open = T.open || "Rent. You're late again. Same payment as last time.",
    job = T.job || T.hello.replace(open, "").trim();
  if (node === "where") return { text: T.where, opts: [[T.take, () => void lifeGo(T.scene, "talk")]] };
  if (node === "why") return { text: T.why, opts: [[T.whereAsk, () => "where"]] };
  if (node === "job") return { text: job, opts: [[T.ask, () => "why"]] };
  return { text: open, opts: [[T.listen || "I know.", () => "job"]] };
}
// the cells are in your hand: that was it, get dressed now (or, dressed before he came, on to the bar)
on("lifegate", d => {
  if (!hobScene() || d.scene !== INTRO_DATA.hob.scene || d.name !== "take-cells") return;
  INTRO.step = INTRO.dressed ? 3 : 2;
  S.cr += INTRO_DATA.cells.give;
  sfx("tink", 0.7);
  toast("+" + INTRO_DATA.cells.give + " cells", 2.2);
});
// he is off, your door has shut
on("lifedone", d => {
  if (!hobScene() || d.name !== INTRO_DATA.hob.scene) return;
  INTRO.opened = false;
  const hob = personById("hob"),
    D = DOORS[introDoorKey()];
  if (hob) Object.assign(hob, { hidden: true, state: "gone", x: 1.5, y: 7 }); // off down the row (the life scene "hobround" shows him)
  if (D) {
    if (INTRO.dressed)
      delete D.hold; // dressed before he came: the door works as any door
    else D.hold = 0; // shut: it does not open until you are dressed
  }
  for (const id of INTRO_DATA.after) lifeStart(id); // Hob goes on to the next late payer; someone pounds on a door
  if (!INTRO.dressed) toast(INTRO_DATA.steps.dress, 4.5); // (on to the bar: the quest card says so)
});
// your own locker: the one of the level's `closetProp` nearest its `closet` spot
function introLocker() {
  const I = LEVEL.intro,
    m = I.closetProp || "closet";
  let best = null;
  for (const q of PROPS)
    if (
      q.m === m &&
      (!best || Math.hypot(q.x - I.closet.x, q.y - I.closet.y) < Math.hypot(best.x - I.closet.x, best.y - I.closet.y))
    )
      best = q;
  return best;
}
// open or shut your locker's door, where the model has an open look
function introLockerDoor(open) {
  const c = introLocker(),
    m = LEVEL.intro.closetProp || "closet";
  if (c && PROP_M[m + "Open"]) c.mm = PROP_M[open ? m + "Open" : m];
}
// the locker: its door swings open and the clothes in it show (the wardrobe panel, 18ua); pick something and it goes on,
// or close it and stay in your pyjamas
function introDress() {
  INTRO.lock = "closet";
  INTRO.t = 0;
  setPrompt(null);
  sfx("rustle", 0.5);
  introLockerDoor(true);
  looksOpen(
    "wardrobe",
    id => {
      INTRO.outfit = id;
      INTRO.lock = "dress";
      INTRO.t = 0;
    },
    () => {
      INTRO.lock = null;
      introLockerDoor(false);
    },
  );
}
// the knocks at your door that are due by time t of the lock
// the heard-before-seen prelude (INTRO_DATA.wake.before): the clock starts that many seconds early, so the knocks keep their own times
function introPreStart() {
  const B = INTRO_DATA.wake.before;
  INTRO.t = -B.len;
  INTRO.pre = B.beats.slice();
}
// whose voice a line of the prelude is in: Hob's own, a neighbour's, or someone whispering behind the wall (muffled by the walls, 02b)
const introPreVoice = k => (k === "hob" ? personById("hob").voice : k === "whisper" ? "low" : "mid");
// play the prelude beats that are due (t is the intro clock, negative until the prelude is over)
function introPreTick(t) {
  const B = INTRO_DATA.wake.before,
    H = B.hall;
  while (INTRO.pre && INTRO.pre.length && t + B.len >= INTRO.pre[0][0]) {
    const [, kind, a, b, c] = INTRO.pre.shift();
    if (kind === "knock") sfx("knock", a, { pos: H.door });
    else if (kind === "shut") sfx("hatch", 0.3, { pos: H.door });
    else if (kind === "step") sfx("clankW", 0.12 + a * 0.1, { pos: [H.far[0] - 1.8 * (a + 1) * 1.2, H.far[1]] });
    else if (kind === "say") say(b, c, { voice: introPreVoice(a), at: a === "whisper" ? H.wall : H.far, now: true });
  }
}
function introKnocks(t) {
  introPreTick(t);
  while (INTRO.knocks.length && t >= INTRO.knocks[0]) {
    INTRO.knocks.shift();
    sfx("knock", 1, { pos: [LEVEL.intro.door.x, LEVEL.intro.door.y] });
  }
}
// you are up and free after the knocks: Hob's first call through the door, the first-time hint
function introAwake() {
  INTRO.lock = null;
  introCall(false);
  INTRO.hint = true;
}
// every frame while the intro holds you (waking, the door opening, dressing, the lift): time, black, your eye
function introLock(dt) {
  const t = (INTRO.t += dt),
    W0 = INTRO_DATA.wake;
  if (INTRO.lock === "wake") {
    introKnocks(t);
    introFade(clamp(1 - (t - W0.fadeFrom) / W0.fadeLen, 0, 1));
    const k = clamp((t - W0.riseFrom) / W0.riseLen, 0, 1),
      e = k * k * (3 - 2 * k);
    P.cr = 1 - e;
    P.pitch = 45 * (1 - e);
    P.a = INTRO.a0 + angDiff(INTRO.a0, LEVEL.intro.stand[2]) * e; // turn to the door as you sit up
    if (t >= W0.riseFrom + W0.riseLen) {
      P.cr = 0;
      P.pitch = 0;
      introAwake();
    }
  } else if (INTRO.lock === "dress") {
    introFade(Math.sin(clamp(t / 1.3, 0, 1) * Math.PI) * 0.92);
    if (t > 0.65 && !INTRO.dressed) {
      INTRO.dressed = true;
      GEAR_ST.worn.outfit = INTRO.outfit || INTRO_DATA.wardrobe.clothes[0];
      for (const id of INTRO_DATA.wardrobe.clothes) if (!GEAR_ST.own.includes(id)) GEAR_ST.own.push(id); // the rest is yours too
      introLockerDoor(false);
      applyGear();
      const D = DOORS[introDoorKey()];
      if (D) delete D.hold;
    }
    if (t > 1.3) {
      INTRO.lock = null;
      introFade(0);
      if (INTRO.step < 3 && INTRO.step >= 2) INTRO.step = 3;
    }
  } else if (INTRO.lock === "card") {
    const M = INTRO.card, // { card, time }: the bar's `meet`, or the dock's end (introDocksTick)
      k = Math.min(1, t / 0.8, (M.time - t) / 0.8);
    introFade(0.7 * clamp(k, 0, 1));
    $("cutTitle").style.display = "flex";
    $("cutTitle").innerHTML = `<div><h1>${M.card}</h1></div>`;
    $("cutTitle").style.opacity = clamp(k, 0, 1).toFixed(2);
    if (t >= M.time) {
      INTRO.lock = null;
      introFade(0);
      $("cutTitle").style.display = "none";
    }
  } else if (INTRO.lock === "build") {
    const S0 = introSpot("mirror").stand; // at the mirror with the character builder open (18ua)
    introPlace(...S0);
    P.fov = P.fovK = 1.35; // a closer look: the mirror fills the right of the picture, a little above your eye
    P.pitch = -6;
    introFade(0);
    mirrorTick();
  } else if (INTRO.lock === "knock") {
    introKnocks(t); // done at the mirror: the knocks at your door, the view eases back, then you are free
    P.fov = P.fovK = 1 + 0.35 * clamp(1 - t / 0.8, 0, 1); // (the zoom holds through the prelude)
    if (!INTRO.knocks.length) introAwake();
  } else if (INTRO.lock === "closet") {
    const c = introLocker(); // the locker's panel is open (18ua): you turn to look into it
    if (c) P.a += angDiff(P.a, Math.atan2(c.y - P.y, c.x - P.x)) * Math.min(1, dt * 6);
    P.pitch += (-6 - P.pitch) * Math.min(1, dt * 6);
  } else INTRO.lock = null;
  P.vx = P.vy = P.spd = 0;
}
on("tick", d => {
  INTRO.on && INTRO.step === 1 && !INTRO.lock && !INTRO.opened && introIdle(d.dt);
});
// you broke off Hob's talk: he is still at the open door, and E offers to talk to him again (not "open it")
on("prompt", A => {
  const L = !TALK.p && hobScene(),
    g = L && L.gates.find(q => q.name === "talk"),
    hob = g && g.there && !g.open && personById("hob");
  if (!hob || Math.hypot(hob.x - P.x, hob.y - P.y) > 2.8) return;
  A.t = "Talk to Hob";
  A.cb = hobTalk;
});
// Hob's voice through the door: the next line of his calls, a mumble from his side of the door with its caption (INTRO.said counts them)
function introCall(knock) {
  INTRO.calls |= 0;
  const C = INTRO_DATA.wake.calls,
    t = C[INTRO.calls++ % C.length],
    hob = personById("hob");
  if (knock) sfx("knock", 1, { pos: [LEVEL.intro.door.x, LEVEL.intro.door.y] });
  say("Hob", t, { voice: hob.voice, at: [hob.x, hob.y] });
}
// left alone at the bunk, Hob knocks again and calls through the door
function introIdle(dt) {
  INTRO.idle += dt;
  if (INTRO.idle < INTRO_DATA.wake.again) return;
  INTRO.idle = 0;
  introCall(true);
}
// the first-time hint at the foot of the picture (until it is done; null: gone)
function introNote(text) {
  let el = $("introhint");
  if (!el) {
    el = document.createElement("div");
    el.id = "introhint";
    el.className = "introNote hint";
    document.body.appendChild(el);
  }
  el.textContent = text || "";
  el.style.display = text ? "block" : "none";
}
// the hint changes with where you stand: walk to the door, then press the key (only in the first minutes of a new game's intro)
on("tick", () => {
  if (!INTRO.hint) return;
  const I = LEVEL.intro,
    H = INTRO_DATA.wake;
  if (!INTRO.on || INTRO.opened || !I || LEVEL.id !== "berth-row" || TALK.p) return introNote(null);
  const near = Math.hypot(P.x - I.door.x, P.y - I.door.y) < H.hintNear,
    t = H.hint[near ? 1 : 0].replace("{key}", padOn() ? "A" : "E"),
    el = $("introhint");
  if (!el || el.textContent !== t || el.style.display === "none") introNote(t);
});
// a line about each new place the first time you are in it: the row once you step out into the hall, the Well a moment after you arrive
on("tick", d => {
  if (!INTRO.on || INTRO.lock || INTRO.ride || INTRO.arrive || TALK.p || CUT.on) return;
  const k = LEVEL.id,
    say = INTRO_DATA.places[k],
    seen = (INTRO.seen = INTRO.seen || {});
  INTRO.here = INTRO.lv === k ? INTRO.here + d.dt : ((INTRO.lv = k), 0);
  if (!say || seen[k] || (k === "berth-row" ? !INTRO.dressed || P.y > 9 : INTRO.here < 2.5)) return;
  seen[k] = 1;
  toast(say, 6);
});
// (what you carry in the intro, the clothes on your back and nothing else, and what you can't do there, draw a gun, throw, punch:
// the story's kit, js/18za-kit.js)
// stop whatever holds you (a lock, the lift ride, the arrival, a door's fade, the card) for a load or Start over; a ride cut short
// stops its hum with it
function introHalt() {
  if (INTRO.ride) transitHum(INTRO.ride, false, true);
  if (LOOKS.on) looksClose(); // the builder or the locker (18ua)
  INTRO.lock = INTRO.ride = INTRO.arrive = INTRO.pre = null;
  EXIT.t = -1;
  EXIT.to = null;
  $("cutTitle").style.display = "none";
}
// Start over leaves the intro
on("newgame", () => {
  INTRO.on = false;
  INTRO.hint = false;
  introNote(null);
  INTRO.step = 0;
  introHalt();
  introFade(0);
  introQuest(false);
});
// the intro is part of a save: where you are in it
saveable(
  "intro",
  () => ({
    on: INTRO.on,
    step: INTRO.step,
    dressed: INTRO.dressed,
    outfit: INTRO.outfit || null,
    met: INTRO.met,
    come: INTRO.come,
    spot: INTRO.spot,
    arrived: !!INTRO.arrived,
    asked: INTRO.asked,
    said: INTRO.said,
    talked: INTRO.talked,
    slow: !!INTRO.slow,
  }),
  d => {
    INTRO.on = !!d.on;
    INTRO.met = !!d.met;
    INTRO.step = d.step || 0;
    meetForget();
    const old = d.come === undefined && INTRO.step >= 5; // a save from before he came and went: he stands where he stood
    Object.assign(INTRO, {
      come: old ? "out" : d.come || null,
      spot: old ? meetCounter(Math.atan2(MEET.old.y - 5.5, MEET.old.x - 8), false) : d.spot || null,
      arrived: old || !!d.arrived,
      asked: d.asked || [],
      said: d.said || {},
      talked: d.talked || (old && questOf(GUN).at ? 1 : null),
      slow: !!d.slow,
    });
    INTRO.dressed = !!d.dressed;
    INTRO.outfit = d.outfit || null;
    introHalt();
    INTRO.opened = false; // the room was made afresh: your door is shut
    introFade(0);
    introQuest(INTRO.on);
    introCast(); // the room was reset before this part loaded, with the intro as it was before
    if (INTRO.on) {
      S.armed = false;
      GEAR_ST.worn.outfit = INTRO.dressed ? INTRO.outfit || INTRO_DATA.wardrobe.clothes[0] : "pyjamas";
      applyGear();
    }
  },
);
// ---- the walk to the docks: after the meeting the man walks you out of the bar, across the Well and down to the docks ----
// INTRO.docks: 0 not yet, 1 walking with him, 2 the intro's end card has shown on the dock. INTRO.manLv: how far along the
// route (INTRO_DATA.docks.route) he has come with you. Where he walks in a level and what he says on the way is the level's
// `guide`: { from: [x, y, facing] (where he is as you come in), to: [x, y, facing], leave (he goes out by the door there), says: [[x, y, r, line], ...] (said as he
// passes within r of the point), gate: [x, y] (a held door that opens for him), life: { stop: [...], start: [...] } (life
// scenes that end and begin once he walks with you) }. INTRO.man is him in this level, INTRO.guide his walk here.
// the walk's data, if this build has the docks at all
const introDocksData = () => (INTRO_DATA.docks && LEVELS[INTRO_DATA.docks.route.at(-1)] ? INTRO_DATA.docks : null);
// the quest's last step: follow him (the compass marks him, or the door on when he is not in this place)
function introDocksSteps() {
  const D = introDocksData();
  if (!D) return [];
  const where = () => {
    if (INTRO.docks !== 1) return null;
    if (INTRO.man) return { x: INTRO.man.x, y: INTRO.man.y };
    const e = (LEVEL.exits || []).find(x => x.to === D.route[D.route.indexOf(LEVEL.id) + 1]);
    return e ? { x: e.x, y: e.y } : null;
  };
  return [{ t: D.step, done: () => INTRO.docks === 2, where }];
}
// his walk in this level: its `guide`; a level on the route without one (the bar): to the door you came in by, and out (`leave`)
function introGuide() {
  const i = INTRO_DATA.docks.route.indexOf(LEVEL.id);
  if (i < 0) return null;
  return LEVEL.guide ? { i, says: [], ...LEVEL.guide } : { i, says: [], to: LEVEL.arrive || LEVEL.spawn, leave: true };
}
// the meeting is over: the man says to walk with him and sets off (false: this build has no docks, so the card shows now)
function introDocksStart() {
  const D = introDocksData();
  if (!D) return false;
  INTRO.docks = 1;
  INTRO.manLv = 0;
  introDocksCast();
  if (INTRO.guide) INTRO.guide.pending = [D.go, TIME + 0.7];
  return true;
}
// E on him while he walks: he stops and you choose what to ask; a question of his own waits the same way. Once the card has shown, a line
function introDocksTalk(p, node) {
  const D = INTRO_DATA.docks,
    G = INTRO.guide;
  if (INTRO.docks === 2) return { text: D.end.after, opts: [["Leave.", () => null]] };
  if (G && G.ask === "which")
    return {
      text: D.end.line,
      opts: D.end.opts.map(w => [w, () => ((G.ask = null), (G.endT = TIME + D.end.pause), null)]),
    };
  if (G && G.ask) {
    const A = D.asks[G.ask];
    return node === "reply"
      ? { text: INTRO.reply, opts: [[D.talk.on, () => ((G.ask = null), null)]] }
      : { text: A.say, opts: A.opts.map(([w, reply]) => [w, () => ((INTRO.reply = reply), "reply")]) };
  }
  if (node === "reply") return { text: INTRO.reply, opts: [[D.talk.on, () => null]] };
  return {
    text: D.talk.say,
    opts: D.talk.opts.map(([w, reply, does]) => [
      w,
      () => {
        if (does === "slow") INTRO.slow = true;
        INTRO.reply = reply;
        return reply ? "reply" : null;
      },
    ]),
  };
}
// what he says at a place on the way: "?name" asks you something and stops him, "@recall" is something from what you told him
function introSay(line) {
  const D = INTRO_DATA.docks,
    p = INTRO.man;
  if (line[0] === "?") {
    if (Math.hypot(P.x - p.x, P.y - p.y) < D.far) INTRO.guide.ask = line.slice(1); // (out of earshot he lets it be)
    return;
  }
  if (line === "@recall") {
    const id = Object.keys(D.recall).find(k => D.recall[k][INTRO.said[k]]);
    line = questOf(GUN).out === "lie" ? D.lieLine : id ? D.recall[id][INTRO.said[id]] : D.recallNone;
  }
  bark(p, line, 1);
}
// he has something to hear from you: he stands and faces you, says it once you are by him, and again (E) if you walk off
function introAsking(p, G, d, dt) {
  brake(p, dt);
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
  if (G.ask !== "which" && d > INTRO_DATA.docks.far * 2)
    G.ask = null; // you have gone on without answering
  else if (G.asked !== G.ask && d < INTRO_DATA.docks.end.near && !TALK.p) ((G.asked = G.ask), startTalk(p, "hello"));
}
// the man in a level just made (or loaded): with you in the place he has come to, at the dock for good once the card has shown,
// gone from everywhere else; the life scenes his coming changes; a gate he has already been through stands open
function introDocksCast() {
  INTRO.man = INTRO.guide = null;
  const D = introDocksData();
  if (!D || !INTRO.on || !INTRO.docks) return;
  const G = introGuide(),
    last = D.route.length - 1;
  let p = personById(D.who.id);
  for (const id of (G && G.life && G.life.stop) || []) {
    const L = lifeOf(id);
    if (L) ((L.state = "done"), (L.hidden = true));
  }
  for (const id of (G && G.life && G.life.start) || []) lifeStart(id);
  const gate = G && G.gate && DOORS[G.gate[1] * MW + G.gate[0]];
  if (gate && (INTRO.docks === 2 || INTRO.manLv > G.i)) gate.hold = 1;
  if (!G || (INTRO.docks === 2 ? G.i !== last : G.i < INTRO.manLv)) return void (p && PEOPLE.splice(PEOPLE.indexOf(p), 1)); // he is not here
  INTRO.manLv = G.i;
  const at = INTRO.docks === 2 ? G.to : G.from;
  if (!p)
    p = addPerson(
      LEVELS[D.who.level].people.find(q => q.id === D.who.id),
      { x: at[0], y: at[1], fa: at[2] || 0 },
    );
  Object.assign(p, { state: "lead", act: "walk", talk: introDocksTalk, hidden: false });
  INTRO.man = p;
  INTRO.guide = {
    ...G,
    via: INTRO.docks === 1 && LEVEL.meet ? meetWayOut(p) : null,
    said: {},
    waitT: D.waitEvery,
    there: INTRO.docks === 2,
  };
}
on("reset", introDocksCast);
// from one place to the next he is where you left him: beside you through a lock, in after you when you went ahead of him, and waiting
// for you just past the door only when you saw him go out first
let introLeft = null; // as you go: where he is from you (null: gone on ahead)
on("leaving", () => {
  if (INTRO.on && INTRO.met && !INTRO.docks && introDocksData()) {
    // you are off before he has the package under his cloak: he comes after you
    Object.assign(INTRO, { docks: 1, manLv: 0, man: personById(INTRO_DATA.docks.who.id) });
    MEET.after = null;
  }
  const p = INTRO.docks === 1 && INTRO.man;
  introLeft = p ? { dx: p.x - P.x, dy: p.y - P.y, d: Math.hypot(p.x - P.x, p.y - P.y) } : null;
});
function introHandover(lock) {
  const p = INTRO.man,
    G = INTRO.guide,
    w = introLeft;
  introLeft = null;
  if (!p || !G || INTRO.docks !== 1 || G.i < 1) return;
  if (!w) return void Object.assign(G, { greet: TIME + 1.4 }); // he has waited: a look at you, and on
  const x = P.x + w.dx,
    y = P.y + w.dy;
  if (lock && w.d < 3 && navFree(x, y) && los(P.x, P.y, x, y)) return void Object.assign(p, { x, y, fa: P.a });
  Object.assign(p, { x: P.x, y: P.y, fa: P.a, hidden: true });
  Object.assign(G, { door: [P.x, P.y, P.a], comes: TIME + clamp(w.d / INTRO_DATA.docks.pace, 0.8, 4) });
}
// he is still on the other side of the door you came by: he steps in once you are clear of it
function introComesIn(p, G) {
  if (TIME < G.comes || (Math.hypot(P.x - G.door[0], P.y - G.door[1]) < 0.9 && TIME < G.comes + 6)) return;
  Object.assign(p, { x: G.door[0], y: G.door[1], fa: G.door[2], hidden: false });
  G.comes = 0;
  sfx("hatch", 0.7, { pos: [p.x, p.y] });
}
// each frame of the walk: he goes on while you keep up (or are ahead of him), waits and calls when you fall behind, says his
// lines as he passes their places, and waits at the level's end; on the dock, with you beside him, his last line and the card
function introDocksTick(dt) {
  const D = INTRO_DATA.docks,
    p = INTRO.man,
    G = INTRO.guide;
  if (!p || !G || !INTRO.on || INTRO.lock || CUT.on) return;
  if (G.comes) return void introComesIn(p, G);
  if (EXIT.t >= 0) return void brake(p, dt);
  const d = Math.hypot(P.x - p.x, P.y - p.y),
    left = Math.hypot(G.to[0] - p.x, G.to[1] - p.y),
    say = t => bark(p, t, 1);
  if (G.pending && TIME >= G.pending[1] && !TALK.p) (say(G.pending[0]), (G.pending = null));
  const gate = G.gate && DOORS[G.gate[1] * MW + G.gate[0]];
  if (gate && gate.hold < 1 && Math.hypot(p.x - G.gate[0] - 0.5, p.y - G.gate[1] - 0.5) < 3.2)
    gate.hold = Math.min(1, gate.hold + dt * 1.2);
  if (!G.there && left < 0.3) G.there = true;
  if (TALK.p) return void brake(p, dt);
  if (G.greet > TIME) return void (brake(p, dt), turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 4, dt));
  if (G.ask) return void introAsking(p, G, d, dt);
  if (G.there && G.leave) {
    // out through the door ahead of you: it opens for him, he goes through, it shuts; he waits on the other side
    const e = LEVEL.exits[0],
      D = DOORS[Math.floor(e.y) * MW + Math.floor(e.x)];
    if (D && !G.out) ((G.out = TIME), sfx("hatch", 0.8, { pos: [e.x, e.y] }));
    if (D && Math.hypot(e.x - p.x, e.y - p.y) > 0.25 && TIME < G.out + 4) {
      D.hold = Math.min(1, (D.hold || 0) + dt * 2);
      if (D.hold < 0.8) return void (brake(p, dt), turnTo(p, Math.atan2(e.y - p.y, e.x - p.x), 5, dt));
      return void steer(p, e.x, e.y, 1.1, dt);
    }
    if (D) D.hold = 0;
    PEOPLE.splice(PEOPLE.indexOf(p), 1);
    INTRO.man = null;
    INTRO.manLv = G.i + 1;
    return void sfx("hatch", 0.7, { pos: [p.x, p.y] });
  }
  if (G.there) {
    brake(p, dt);
    const end = INTRO.docks === 1 && G.i === D.route.length - 1;
    turnTo(p, end || INTRO.docks === 2 || d > D.far ? G.to[2] || 0 : Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
    if (!end || d > D.end.near) return;
    if (!G.endT)
      G.ask = "which"; // (his last question: the card waits for your answer)
    else if (TIME >= G.endT) {
      INTRO.docks = 2;
      const next = { held: false }; // what comes after the intro (js/18z-ambush.js) may take over from the card
      emit("introend", next);
      if (next.held) return;
      INTRO.card = D.end;
      INTRO.lock = "card";
      INTRO.t = 0;
      setPrompt(null);
      $("toast").style.display = "none";
    }
    return;
  }
  if (d < D.far) G.ahead = false;
  if (Math.hypot(G.to[0] - P.x, G.to[1] - P.y) < left) G.ahead = true; // you went on before him: he keeps coming, wherever you go from there
  if (d < D.far || G.ahead) {
    const via = G.via || [];
    if (via.length && Math.hypot(p.x - via[0][0], p.y - via[0][1]) < 0.3) via.shift();
    const [tx, ty] = via[0] || G.to; // (G.to has a facing as well)
    steer(p, tx, ty, d > D.far + 2 ? D.hurry : INTRO.slow ? D.slowPace : D.pace, dt); // (you ran on ahead: he makes up the ground)
    for (const [i, [x, y, r, line]] of G.says.entries())
      if (!G.said[i] && Math.hypot(p.x - x, p.y - y) < r) ((G.said[i] = 1), introSay(line));
    return;
  }
  brake(p, dt);
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
  if ((G.waitT -= dt) <= 0) ((G.waitT = D.waitEvery), say(D.wait[(Math.random() * D.wait.length) | 0]));
}
on("tick", d => introDocksTick(d.dt));
// coming into a level from one that names its own way in (`arrives: { "level id": [x, y, facing] }`): you stand there
on("exit", d => {
  const A = LEVEL.arrives && LEVEL.arrives[d.from];
  if (A) Object.assign(P, { x: A[0], y: A[1], a: A[2] });
  const e = LEVELS[d.from] && (LEVELS[d.from].exits || []).find(e => e.to === LEVEL.id);
  introHandover(!!(e && e.in));
});
on("newgame", () => (INTRO.docks = 0));
saveable(
  "introdocks",
  () => ({ on: INTRO.docks || 0, lv: INTRO.manLv || 0 }),
  d => {
    INTRO.docks = d.on || 0;
    INTRO.manLv = d.lv || 0;
    introDocksCast(); // the room was reset before this part loaded
  },
);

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
    steps: [
      { t: Q.steps[0], done: () => INTRO.step >= 2, where: () => introSpot("door") },
      { t: Q.steps[1], done: () => INTRO.dressed, where: () => introSpot("closet") },
      {
        t: () => (LEVEL.id === "berth-row" ? Q.steps[2] : Q.below),
        done: () => INTRO.step >= 5,
        where: () => (INTRO.step >= 3 && INTRO.step < 5 ? introSpot("goal") : null),
      },
      {
        t: Q.steps[3],
        done: () => !!questOf(GUN).at,
        where: () => (INTRO.step === 5 && !questOf(GUN).at && LEVEL.meet ? personSpot(LEVEL.meet.who) : null),
      },
      {
        t: Q.steps[4],
        done: () => INTRO.met,
        where: () => (INTRO.step === 5 && questOf(GUN).out && LEVEL.meet ? personSpot(LEVEL.meet.who) : null),
      },
      ...introDocksSteps(),
    ],
  });
}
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
  INTRO.said = 0;
  INTRO.hint = false;
  INTRO.paid = false;
  introGo("berth-row");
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
    if (INTRO.say) toast(INTRO.say, 3.5);
    INTRO.say = null;
    S.armed = false; // you are only going for a drink: no level change of the intro puts a gun in your hands
    P.gun = P.ads = 0; // and no rifle flashes up as the new room is made
  }
}
// where a person of the level stands now (the compass mark)
function personSpot(id) {
  const p = personById(id);
  return p ? { x: p.x, y: p.y } : null;
}
// ---- meeting the man at the bar: he is expected. Come close or press E: he says why you, what the job is and his one condition
// (a sidearm), which starts the quest; come back with the gun (any way) and he has a word on what you did meanwhile and on how
// you got it, then he walks you to the docks. The words and the tree are INTRO_DATA.meet (content/intro.js) ----
// one answer of his talk: its words (a check names its stat in front), and where it leads (`go` starts the quest and ends the talk)
function meetOpt([words, to, need]) {
  const next = () => (need && rankOf(need[0]) < need[1] ? need[2] : to);
  return [
    need ? `(${STAT_BY[need[0]].n}) ${words}` : words,
    () => ((INTRO.asked = (INTRO.asked || []).concat(to)), next() === "go" ? (questSet(GUN, 1), null) : next()),
  ];
}
// what he has heard of your side jobs: the first remark that fits, else his plain "Well?"
function meetRemark() {
  const T = INTRO_DATA.meet,
    r = T.remarks.find(([q, out]) => questOf(q).out === out);
  return r ? r[2] : T.well;
}
function introMeetTalk(p, node) {
  const M = LEVEL.meet,
    T = INTRO_DATA.meet,
    out = questOf(GUN).out;
  if (INTRO.met && M.after) return { text: M.after, opts: [["Leave.", () => null]] };
  if (out)
    return node === "gun"
      ? { text: T.back[out], opts: [[T.follow, () => (introMet(), null)]] }
      : { text: meetRemark(), opts: [[T.show, () => "gun"]] };
  if (questOf(GUN).at) return { text: T.wait, opts: [[T.leave, () => null]] };
  const N = T.nodes[node] || T.nodes[T.start];
  if (N === T.nodes[T.start]) INTRO.asked = [];
  const opts = N.hub ? T.hub.filter((o, i) => i === T.hub.length - 1 || !(INTRO.asked || []).includes(o[1])) : N.opts;
  return { text: N.say, opts: opts.map(meetOpt) };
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
// the nearness trigger: within `near` cells of him, the first time
on("tick", () => {
  const M = LEVEL.meet;
  if (!INTRO.on || !M || INTRO.met || INTRO.step !== 5 || INTRO.lock || TALK.p || CUT.on) return;
  const q = questOf(GUN);
  if (q.at && !q.out) return; // looking for a sidearm: he speaks when you speak to him
  const p = personById(M.who);
  if (p && (!p.hidden || meetActing()) && Math.hypot(p.x - P.x, p.y - P.y) < M.near) meetTalk(p);
});
// the intro's people in a level just made (or loaded): the man at the bar and Hob get their talks, Hob is at your door only
// until you have answered it, and your door stays shut until you are dressed
function introCast() {
  if (!INTRO.on) return;
  const st = LEVEL.meet && personById(LEVEL.meet.who);
  if (st) {
    st.talk = introMeetTalk; // the man at the bar
    if (INTRO.step >= 3 && INTRO.step < 5) INTRO.step = 5; // in the bar: "Go down to the bar" is done
    st.hidden = meetActing(); // he waits at the counter (while the scene of 18uc plays him, his body is that scene's)
    if (INTRO.step === 5) INTRO.say = INTRO_DATA.quest.n + ": " + INTRO_DATA.quest.steps[questOf(GUN).at ? 4 : 3]; // shown by introGo
  }
  const hob = personById("hob");
  if (hob) {
    hob.talk = introHobTalk;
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
        return live(() => INTRO.step >= 2 && !INTRO.dressed) ? I.door.x : -99;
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
  if (I && I.notice) {
    const N = INTRO_DATA.notice; // the rent slip: readable all through the intro, never while a scene holds you
    CUR.things.push({
      get x() {
        return live(() => !INTRO.lock && !TALK.p) ? I.notice.x : -99;
      },
      y: I.notice.y,
      n: N.name,
      a: () => N.verb,
      f: () => toast(N.text, 5),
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
// the door of your berth: it slides open for the knock; then Hob, and the talk
function introOpenDoor() {
  const I = LEVEL.intro;
  INTRO.lock = "open";
  INTRO.opened = true;
  INTRO.t = 0;
  setPrompt(null);
  INTRO.from = { x: P.x, y: P.y, a: P.a };
  INTRO.hint = false;
  introNote("hint", null);
  introNote("voice", null);
  sfx("door", 0.8, { pos: [I.door.x, I.door.y] });
  const hob = personById("hob");
  if (hob) hob.hidden = false;
}
// Hob's talk: a short opener, then sem's lines (INTRO_DATA.hob.hello is the opener and the job together; `open` and `job` may be set apart);
// the one answer, "Why are you helping me?", takes the cells
function introHobTalk(p, node) {
  const T = INTRO_DATA.hob,
    open = T.open || "Rent. You're late again. Same payment as last time.",
    job = T.job || T.hello.replace(open, "").trim();
  if (node === "where") return { text: T.where, opts: [[T.take, () => void introTakeCells()]] };
  if (node === "why") return { text: T.why, opts: [[T.whereAsk, () => "where"]] };
  if (node === "job") return { text: job, opts: [[T.ask, () => "why"]] };
  return { text: open, opts: [[T.listen || "I know.", () => "job"]] };
}
// the hand-over scene: his hand reaches yours with the cells, the door shuts, he walks off to his next knock
function introTakeCells() {
  INTRO.lock = "cells";
  endTalk();
  playScene(INTRO_DATA.cellsScene);
}
on("introcells", () => {
  INTRO.paid = true;
  S.cr += INTRO_DATA.cells.give;
  sfx("tink", 0.7);
  toast("+" + INTRO_DATA.cells.give + " cells", 2.2);
});
on("cutend", d => {
  if (!INTRO.on || d.name !== INTRO_DATA.cellsScene) return;
  if (!INTRO.paid) emit("introcells"); // the scene skipped before his hand reached yours: the cells are yours all the same
  INTRO.lock = null;
  INTRO.step = 2;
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
  toast(INTRO_DATA.steps.dress, 4.5);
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
  INTRO.preSp = {};
}
// a far or wall-side speaker for a prelude line: placed where it is in the hall, heard muffled through the walls (02b)
function introPreSpeaker(k) {
  const H = INTRO_DATA.wake.before.hall,
    at = k === "whisper" ? H.wall : H.far,
    hob = personById("hob"),
    sp = (INTRO.preSp[k] = INTRO.preSp[k] || {
      id: k === "hob" ? "hob" : "pre-" + k,
      name: k === "hob" ? "Hob" : "Neighbour",
      voice: k === "hob" && hob ? hob.voice : k === "whisper" ? "low" : "mid",
      role: "runner",
      dead: false,
      rect: null,
    });
  [sp.x, sp.y] = at;
  return sp;
}
// play the prelude beats that are due (t is the intro clock, negative until the prelude is over)
function introPreTick(t) {
  const B = INTRO_DATA.wake.before,
    H = B.hall;
  while (INTRO.pre && INTRO.pre.length && t + B.len >= INTRO.pre[0][0]) {
    const [, kind, a, b, c] = INTRO.pre.shift();
    if (kind === "knock") sfx("knock", a, { pos: H.door });
    else if (kind === "shut") sfx("hatch", 0.3, { pos: H.door });
    else if (kind === "step") sfx("clankW", 0.12 + a * 0.1, { pos: [H.far[0] - 1.8 * (a + 1) * 1.2, H.far[1]] });
    else if (kind === "say") {
      bark(introPreSpeaker(a), c, 1);
      introNote("voice", b + ": " + c, 3);
    }
  }
}
function introKnocks(t) {
  introPreTick(t);
  while (INTRO.knocks.length && t >= INTRO.knocks[0]) {
    INTRO.knocks.shift();
    sfx("knock", 1, { pos: [LEVEL.intro.door.x, LEVEL.intro.door.y] });
  }
}
// you are up and free after the knocks: the quest's first step, Hob's first call through the door, the first-time hint
function introAwake() {
  INTRO.lock = null;
  toast(INTRO_DATA.quest.n + ": " + INTRO_DATA.quest.steps[0], 3);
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
  } else if (INTRO.lock === "open") {
    const D = DOORS[introDoorKey()],
      I = LEVEL.intro;
    D.hold = clamp(t / 0.7, 0, 1);
    D.open = D.hold;
    const k = clamp(t / 0.7, 0, 1);
    P.x = INTRO.from.x + (I.stand[0] - INTRO.from.x) * k;
    P.y = INTRO.from.y + (I.stand[1] - INTRO.from.y) * k;
    P.a += angDiff(P.a, I.stand[2]) * Math.min(1, dt * 8);
    if (t > 1) {
      INTRO.lock = null;
      startTalk(personById("hob"), "hello");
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
      toast(INTRO_DATA.steps.bar, 4.5);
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
  } else if (INTRO.lock !== "cells") INTRO.lock = null;
  P.vx = P.vy = P.spd = 0;
}
// dressed before Hob came: the step moves on with the knock
on("cutend", d => d.name === INTRO_DATA.cellsScene && INTRO.dressed && (INTRO.step = 3));
on("tick", d => {
  INTRO.on && INTRO.step === 1 && !INTRO.lock && !INTRO.opened && introIdle(d.dt);
});
// Esc out of Hob's talk: he is still at the open door, and E offers to talk to him again (not "open it")
on("prompt", A => {
  const hob = INTRO.on && INTRO.step === 1 && INTRO.opened && !INTRO.lock && !TALK.p && personById("hob");
  if (!hob || hob.hidden || Math.hypot(hob.x - P.x, hob.y - P.y) > 2.8) return;
  A.t = "Talk to Hob";
  A.cb = () => startTalk(hob, "hello");
});
// Hob's voice through the door: the next line of his calls, as a mumble from his side of the door and a caption (INTRO.said counts them)
function introCall(knock) {
  INTRO.said |= 0;
  const C = INTRO_DATA.wake.calls,
    t = C[INTRO.said++ % C.length],
    hob = personById("hob");
  if (knock) sfx("knock", 1, { pos: [LEVEL.intro.door.x, LEVEL.intro.door.y] });
  if (hob) bark(hob, t, 1);
  introNote("voice", "Hob, through the door: " + t, 4);
}
// left alone at the bunk, Hob knocks again and calls through the door
function introIdle(dt) {
  INTRO.idle += dt;
  if (INTRO.idle < INTRO_DATA.wake.again) return;
  INTRO.idle = 0;
  introCall(true);
}
// the two lines of words at the foot of the picture: the voice caption (a few seconds) and the first-time hint (until it is done)
const NOTE = { voice: { t: 0 }, hint: { t: 0 } };
function introNote(k, text, secs) {
  let el = $("intro" + k);
  if (!el) {
    el = document.createElement("div");
    el.id = "intro" + k;
    el.className = "introNote " + k;
    document.body.appendChild(el);
  }
  NOTE[k].t = text ? secs || 999 : 0;
  el.textContent = text || "";
  el.style.display = text ? "block" : "none";
}
// the hint changes with where you stand: walk to the door, then press the key (only in the first minutes of a new game's intro)
on("tick", d => {
  if (NOTE.voice.t > 0 && (NOTE.voice.t -= d.dt) <= 0) introNote("voice", null);
  if (NOTE.voice.t > 0 && (!INTRO.on || INTRO.opened || INTRO.step !== 1 || TALK.p || LEVEL.id !== "berth-row"))
    introNote("voice", null); // only while Hob is behind the door
  if (!INTRO.hint) return;
  const I = LEVEL.intro,
    H = INTRO_DATA.wake;
  if (!INTRO.on || INTRO.opened || !I || LEVEL.id !== "berth-row" || TALK.p) return introNote("hint", null);
  const near = Math.hypot(P.x - I.door.x, P.y - I.door.y) < H.hintNear,
    t = H.hint[near ? 1 : 0].replace("{key}", padOn() ? "A" : "E"),
    el = $("introhint");
  if (!el || el.textContent !== t || el.style.display === "none") introNote("hint", t);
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
// in the intro your pack is empty: no guns, armour, ammo or gear anywhere in the suit menu (a stand-in "Nothing" on every shelf), no
// worn slots, and the wheel's Inventory card shows only your cells (the money is S.cr, shown by the HUD)
const NOTHING = {
  id: "none",
  n: "Nothing",
  q: "",
  d: "You carry nothing of this kind.",
  owned: false,
  acts: [],
  model: () => voxModel(2, 2, 2, () => 0),
};
for (const c of ITEM_CATS) {
  const all = c.items;
  c.items = () => (INTRO.on ? [NOTHING] : all());
}
const hubLeft = HUB.find(h => h.at === "left"),
  subAll = hubLeft.sub;
hubLeft.sub = () => (INTRO.on ? S.cr + " cells" : subAll());
// no body armour shows over what you wear in the intro (you carry none of it there)
const gearLookAll = gearLook;
gearLook = (...a) => {
  const o = gearLookAll(...a);
  if (INTRO.on && o.plates) delete o.plates.chest;
  return o;
};
const wornSlotsAll = wornSlots;
wornSlots = () => wornSlotsAll().map(w => (INTRO.on ? [w[0], w[1], null] : w));
// and you are only going for a drink: no gun (H, Tab, 1, 2, T), nothing to throw (G, N), no stims, no fists or takedowns (a punch
// would send the man you are meeting running, and the intro could not end)
for (const k of ["toggleGun", "swapWeapon", "cycleWeapon", "throwDecoy", "useStim", "melee", "takedownTarget"]) {
  const f = window[k];
  window[k] = (...a) => (INTRO.on ? null : f(...a));
}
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
  introNote("hint", null);
  introNote("voice", null);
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
    busy: !!INTRO.busy, // the runner has been turned away (18uc)
  }),
  d => {
    INTRO.on = !!d.on;
    INTRO.met = !!d.met;
    INTRO.busy = !!d.busy;
    INTRO.step = d.step || 0;
    INTRO.dressed = !!d.dressed;
    INTRO.outfit = d.outfit || null;
    introHalt();
    INTRO.opened = false; // the room was made afresh: your door is shut
    introFade(0);
    introQuest(INTRO.on);
    introCast(); // the room was reset before this part loaded, with the intro as it was before
    INTRO.say = null;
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
  toast(INTRO_DATA.quest.n + ": " + D.step, 3.5);
  return true;
}
// E on him while he walks, or once the card has shown: one line
const introDocksTalk = () => ({
  text: INTRO.docks === 2 ? INTRO_DATA.docks.end.after : INTRO_DATA.docks.talk,
  opts: [["Leave.", () => null]],
});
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
  INTRO.guide = { ...G, said: {}, waitT: D.waitEvery, there: INTRO.docks === 2 };
}
on("reset", introDocksCast);
// each frame of the walk: he goes on while you keep up (or are ahead of him), waits and calls when you fall behind, says his
// lines as he passes their places, and waits at the level's end; on the dock, with you beside him, his last line and the card
function introDocksTick(dt) {
  const D = INTRO_DATA.docks,
    p = INTRO.man,
    G = INTRO.guide;
  if (!p || !INTRO.on || INTRO.lock || CUT.on || EXIT.t >= 0) return;
  const d = Math.hypot(P.x - p.x, P.y - p.y),
    left = Math.hypot(G.to[0] - p.x, G.to[1] - p.y),
    say = t => bark(p, t, 1);
  if (G.pending && TIME >= G.pending[1] && !TALK.p) (say(G.pending[0]), (G.pending = null));
  const gate = G.gate && DOORS[G.gate[1] * MW + G.gate[0]];
  if (gate && gate.hold < 1 && Math.hypot(p.x - G.gate[0] - 0.5, p.y - G.gate[1] - 0.5) < 3.2)
    gate.hold = Math.min(1, gate.hold + dt * 1.2);
  if (!G.there && left < 0.3) G.there = true;
  if (TALK.p) return void brake(p, dt);
  if (G.there && G.leave) {
    // out through the door ahead of you: he waits on the other side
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
    if (!G.endT) (say(D.end.line), (G.endT = TIME + D.end.pause));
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
  if (d < D.far || Math.hypot(G.to[0] - P.x, G.to[1] - P.y) < left) {
    steer(p, G.to[0], G.to[1], D.pace, dt);
    for (const [i, [x, y, r, line]] of G.says.entries())
      if (!G.said[i] && Math.hypot(p.x - x, p.y - y) < r) ((G.said[i] = 1), say(line));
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

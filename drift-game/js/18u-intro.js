// ===== the intro: waking in Berth 31, Hob's knock, getting dressed, the row, the lift (beats 1 to 5 of the playable opening) =====
// The game's own opening, played on foot. A real player with no save starts here (19-main), or index.html#intro. Black, a knock
// on the door, you wake on the bunk; open the door (E): Hob, who owns the berths, wants the rent and has a job for you, and
// hands you 5 cells (a short acted scene); the door shuts; you must dress (the closet) before the door will let you out; walk
// Berth Row (its people are life scenes, 18v) to the lift, press the panel: the doors shut, a heavy ride of a few seconds, and
// the doors open on the next level (`well`). Where things are lives in the levels (`intro`, `lift`), the lines and the quest in
// content/intro.js (INTRO_DATA); this file is the flow and the lift, and works for any level with a `lift` block.
const INTRO = { on: false, step: 0, dressed: false, met: false, lock: null, t: 0, ride: null, fade: 0, idle: 0 };
// steps: 0 not in the intro, 1 answer the door, 2 get dressed, 3 go down to the bar (dressed), 5 in the bar (meet the man), 6 met him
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
      { t: Q.steps[2], done: () => INTRO.step >= 5, where: () => (INTRO.step >= 3 && INTRO.step < 5 ? introSpot("goal") : null) },
      { t: Q.steps[3], done: () => INTRO.met, where: () => (INTRO.step === 5 && LEVEL.meet ? personSpot(LEVEL.meet.who) : null) },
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
// start the intro: the bunk in Berth 31 in the dark, in your undershirt with almost nothing, the knock
function introStart() {
  INTRO.on = true;
  INTRO.step = 1;
  INTRO.dressed = false;
  INTRO.met = false;
  INTRO.ride = null;
  INTRO.opened = false;
  INTRO.said = 0;
  INTRO.hint = false;
  introGo("berth-row");
  S.armed = false;
  S.cr = INTRO_DATA.cells.start;
  GEAR_ST.worn.outfit = "undershirt";
  applyGear();
  introQuest(true);
  $("toast").style.display = "none";
  INTRO.lock = "wake";
  INTRO.t = 0;
  INTRO.a0 = P.a;
  INTRO.knocks = INTRO_DATA.wake.knocks.slice();
  introFade(1);
}
// go to a level keeping everything of yours (the cutscene engine's trick), and place you where its spawn says
function introGo(id) {
  const keep = { ...S };
  useLevel(id);
  resetRoom(0);
  Object.assign(S, keep);
  if (INTRO.on) {
    S.armed = false; // you are only going for a drink: no level change of the intro puts a gun in your hands
    P.gun = P.ads = 0; // and no rifle flashes up as the new room is made
  }
}
// where a person of the level stands now (the compass mark)
function personSpot(id) {
  const p = personById(id);
  return p ? { x: p.x, y: p.y } : null;
}
// ---- meeting the man at the bar: come close or press E; he turns, says his line, a card, then you are free ----
// the talk is his only node: the line and one nod; the nod ends it with the card
function introMeetTalk() {
  const M = LEVEL.meet;
  return { text: M.line, opts: [[M.answer, () => (introMet(), null)]] };
}
// the end of the talk: a card over a dim picture for a few seconds, then you are free in the bar
function introMet() {
  if (INTRO.met) return;
  INTRO.met = true;
  INTRO.step = 6;
  INTRO.lock = "card";
  INTRO.t = 0;
  setPrompt(null);
}
// the nearness trigger: within `near` cells of him, the first time
on("tick", () => {
  const M = LEVEL.meet;
  if (!INTRO.on || !M || INTRO.met || INTRO.step !== 5 || INTRO.lock || TALK.p || CUT.on) return;
  const p = personById(M.who);
  if (p && Math.hypot(p.x - P.x, p.y - P.y) < M.near) startTalk(p, "hello");
});
on("reset", () => {
  if (!INTRO.on) return;
  const st = LEVEL.meet && personById(LEVEL.meet.who);
  if (st) {
    st.talk = introMeetTalk; // the man at the bar
    if (INTRO.step >= 3 && INTRO.step < 5) INTRO.step = 5; // in the bar: "Go down to the bar" is done
    if (INTRO.step === 5) toast(INTRO_DATA.quest.n + ": " + INTRO_DATA.quest.steps[3], 3.5);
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
});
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
  for (const e of LEVEL.exits || []) CUR.things.push({ x: e.x, y: e.y, n: e.n, a: () => "go in", f: () => introExit(e) });
  const L = LEVEL.lift;
  if (L)
    CUR.things.push({
      get x() {
        return !INTRO.ride && !INTRO.lock ? L.panel[0] : -99;
      },
      y: L.panel[1],
      n: "Lift panel",
      a: () => L.verb || "go " + (LEVELS[L.to] ? "down" : "on"), // the word is the level's (lift.verb: "go down", "go up")
      f: introRide,
    });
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
  S.cr += INTRO_DATA.cells.give;
  sfx("tink", 0.7);
  toast("+" + INTRO_DATA.cells.give + " cells", 2.2);
});
on("cutend", d => {
  if (!INTRO.on || d.name !== INTRO_DATA.cellsScene) return;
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
// the closet: your clothes go on; your look changes from undershirt to your own outfit
function introDress() {
  INTRO.lock = "dress";
  INTRO.t = 0;
  setPrompt(null);
  sfx("rustle", 0.7);
  const m = LEVEL.intro.closetProp || "closet",
    c = PROPS.find(q => q.m === m);
  if (c && PROP_M[m + "Open"]) c.mm = PROP_M[m + "Open"]; // the doors swing open where the model has an open look
}
// every frame while the intro holds you (waking, the door opening, dressing, the lift): time, black, your eye
function introLock(dt) {
  const t = (INTRO.t += dt),
    W0 = INTRO_DATA.wake;
  if (INTRO.lock === "wake") {
    while (INTRO.knocks.length && t >= INTRO.knocks[0]) {
      INTRO.knocks.shift();
      sfx("knock", 1, { pos: [LEVEL.intro.door.x, LEVEL.intro.door.y] });
    }
    introFade(clamp(1 - (t - W0.fadeFrom) / W0.fadeLen, 0, 1));
    const k = clamp((t - W0.riseFrom) / W0.riseLen, 0, 1),
      e = k * k * (3 - 2 * k);
    P.cr = 1 - e;
    P.pitch = 45 * (1 - e);
    P.a = INTRO.a0 + angDiff(INTRO.a0, LEVEL.intro.stand[2]) * e; // turn to the door as you sit up
    if (t >= W0.riseFrom + W0.riseLen) {
      INTRO.lock = null;
      P.cr = 0;
      P.pitch = 0;
      toast(INTRO_DATA.quest.n + ": " + INTRO_DATA.quest.steps[0], 3);
      introCall(false);
      INTRO.hint = true;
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
      GEAR_ST.worn.outfit = "deckhand";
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
    const M = LEVEL.meet,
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
  } else if (INTRO.lock !== "cells") INTRO.lock = null;
  P.vx = P.vy = P.spd = 0;
}
// dressed before Hob came: the step moves on with the knock
on("cutend", d => d.name === INTRO_DATA.cellsScene && INTRO.dressed && (INTRO.step = 3));
// ---- the lift: press the panel, the doors shut, a rumble, lamps passing, the doors open on the next level ----
// the doors of the lift in this level: `lift.doors` (a wide goods lift has several side by side), else the one `lift.door`
function liftDoors() {
  const L = LEVEL.lift;
  return L ? (L.doors || [L.door]).map(d => DOORS[d[1] * MW + d[0]]).filter(Boolean) : [];
}
// open the lift's doors to this much (0 shut, 1 wide)
function liftHold(v) {
  for (const d of liftDoors()) d.hold = v;
}
// press the panel: the ride starts (the doors shut together)
function introRide() {
  const L = LEVEL.lift,
    to = LEVELS[L.to];
  if (!to) return void toast("The lift does not move.", 1.6);
  INTRO.ride = { t: 0, x: P.x, y: P.y, to: L.to, phase: 0 };
  setPrompt(null);
  sfx("hatch", 0.9, { pos: [L.at[0], L.at[1]] });
  passingLamps(true);
}
// the lamps that pass the door gap in a ride: the level's "pulse" lights (liftCar makes two in the lobby by the door)
function passingLamps(on) {
  for (const l of DLIGHTS) if (l.k === "pulse") l.live = on;
}
// swap to the next level while the doors are shut, and put you in the same place of its car: your spot and your eye are carried over from
// one car to the other (turned if the two cars face different ways), so the one thing that changes is what the doors will open on
function rideSwap() {
  const R = INTRO.ride,
    A0 = LEVEL.lift.arrive,
    { a, pitch, cr } = P,
    rx = P.x - A0[0],
    ry = P.y - A0[1];
  introGo(R.to);
  const A1 = LEVEL.lift.arrive,
    da = A1[2] - A0[2],
    c = Math.cos(da),
    s = Math.sin(da);
  P.x = A1[0] + rx * c - ry * s;
  P.y = A1[1] + rx * s + ry * c;
  P.a = a + da;
  P.pitch = pitch;
  P.cr = cr;
  R.x = P.x;
  R.y = P.y;
  R.swapped = true;
  liftHold(INTRO_DATA.ride.gap ?? 0.04);
  passingLamps(true);
  $("toast").style.display = "none";
  emit("lift", { to: R.to });
}
// each frame of a ride: the doors shut together, the car shudders and rumbles with lamps sliding past the gap, the next level is made
// while the doors are shut, the car settles, then the doors open (arriveTick) on the other level. The screen never goes black.
function rideTick(dt) {
  const R = INTRO.ride,
    RD = INTRO_DATA.ride,
    gap = RD.gap ?? 0.04;
  R.t += dt;
  P.x = R.x;
  P.y = R.y; // you stay in the car; you can look about
  P.vx = P.vy = 0;
  const L = LEVEL.lift;
  if (R.phase === 0) {
    liftHold(Math.max(gap, 1 - R.t / RD.shut));
    if (R.t > RD.shut + 0.2) {
      R.phase = 1;
      R.t0 = R.t;
      sfx("clankL", 1, { pos: [L.at[0], L.at[1]] });
    }
  } else if (R.phase === 1) {
    const u = R.t - R.t0,
      k = Math.min(1, u / 0.8) * Math.min(1, (RD.time - u) / 0.9);
    P.shake = Math.max(P.shake, 0.05 * Math.max(0, k) + (Math.sin(u * 17) > 0.8 ? 0.03 : 0)); // a heavy old car: a steady shudder and jolts
    if (Math.floor(u * 1.3) !== Math.floor((u - dt) * 1.3))
      sfx("clankL", 0.35 + 0.2 * Math.random(), { pos: [L.at[0], L.at[1]] });
    if (Math.floor(u * 4) !== Math.floor((u - dt) * 4)) sfx("deck", 0.25 * k, { pos: [L.at[0], L.at[1]] });
    if (u > RD.time * 0.6 && !R.swapped) rideSwap(); // made while the car is loud and shaking
    if (u > RD.time) {
      R.phase = 2;
      R.t0 = R.t;
    }
  } else if (R.phase === 2) {
    // the car settles; a breath of stillness, then the lamps stop and the doors open
    if (R.t - R.t0 > 0.35) {
      passingLamps(false);
      INTRO.ride = null;
      INTRO.arrive = { t: 0 };
    }
  }
}
// arriving: the car is still, a bell, then the doors slide open on the new place
function arriveTick(dt) {
  const A = INTRO.arrive,
    L = LEVEL.lift;
  A.t += dt;
  if (!A.bell && A.t > 0.3) {
    A.bell = 1;
    sfx("tink", 0.9);
    sfx("hatch", 0.9, { pos: [L.at[0], L.at[1]] });
  }
  if (A.t > 0.6) liftHold(clamp((A.t - 0.6) / 1.2, 0.04, 1));
  // as the doors open your eye drifts slowly to the view (`lift.look: [turn, pitch]` from where you face), until you move the mouse
  if (L.look && !A.free) {
    if (A.a0 === undefined) ((A.a0 = P.a), (A.p0 = P.pitch));
    if (Math.abs(mdx) + Math.abs(mdy) > 0.5) A.free = true;
    else {
      const u = clamp((A.t - 1.0) / 2.2, 0, 1),
        e = u * u * (3 - 2 * u);
      P.a = A.a0 + L.look[0] * e;
      P.pitch = A.p0 + L.look[1] * e;
    }
  }
  if (A.t > (L.look ? 3.4 : 2.2)) {
    liftHold(1); // the doors stay open on the new place
    INTRO.arrive = null;
  }
}
on("tick", d => {
  if (INTRO.ride) rideTick(d.dt);
  else if (INTRO.arrive) arriveTick(d.dt);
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
const wornSlotsAll = wornSlots;
wornSlots = () => wornSlotsAll().map(w => (INTRO.on ? [w[0], w[1], null] : w));
// Start over leaves the intro
on("newgame", () => {
  INTRO.on = false;
  INTRO.hint = false;
  introNote("hint", null);
  introNote("voice", null);
  INTRO.step = 0;
  INTRO.lock = INTRO.ride = INTRO.arrive = null;
  introFade(0);
  introQuest(false);
});
// the intro is part of a save: where you are in it
saveable(
  "intro",
  () => ({ on: INTRO.on, step: INTRO.step, dressed: INTRO.dressed, met: INTRO.met }),
  d => {
    INTRO.on = !!d.on;
    INTRO.met = !!d.met;
    INTRO.step = d.step || 0;
    INTRO.dressed = !!d.dressed;
    INTRO.lock = INTRO.ride = INTRO.arrive = null;
    introFade(0);
    introQuest(INTRO.on);
    if (INTRO.on) {
      S.armed = false;
      GEAR_ST.worn.outfit = INTRO.dressed ? "deckhand" : "undershirt";
      applyGear();
    }
  },
);

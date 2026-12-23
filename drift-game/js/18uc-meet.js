// ===== the man in the cloak at the Dry Cell: he is not there when you come down; he comes, and waits for you to speak (the intro, 18u) =====
// The bar says when (event `barman` { how }): "wait" (you turned the game down and sat), "won", "lost", "out" (as you step back into the
// bar), "gun" (the moment the back room's door opens). His scene (content/life/dry-cell-meet.js, built here for where you are) is his body
// until your talk is over; his person of the level (`stranger`: the talk, the compass, the walk) is hidden meanwhile at the same spot, so
// nothing pops when the two swap. He says one line and waits as long as you like (never a talk that opens by itself). When your talk is
// over (introMet) the gate `tuck` opens: he takes the package under his cloak and is the person again.
const MEET = {
  scene: "manin",
  who: "man",
  ring: [8, 5.5], // the counter's middle
  counter: 1.16, // where he stands at it, from its middle
  stool: 1.28, // where the stools stand
  stools: [-2.356, -1.571, 1.571], // the angles of the free ones
  apart: 0.64, // how far round from yours his stool is (about 1.7 m)
  // standing at a table (tableR: a top of 0.16 cell round `mid`): the package on the top beside its middle, on his side
  table: { x: 5.47, y: 3.03, fa: 1.1, z: 0.35, mid: [5.4, 3.3], pkg: [5.42, 3.23], table: true, via: [[6.3, 2.75]] }, // by the window
  tableD: {
    x: 11.73,
    y: 4.75,
    fa: 2.55,
    z: 0.35,
    mid: [11.5, 4.9],
    pkg: [11.563, 4.859],
    table: true,
    via: [
      [10.2, 4.2],
      [11.4, 4.1],
    ],
  }, // ...and at the leaner's
  lit: 0.45,
  lieLook: 2.4, // seconds he looks at your coat before "...Good."
  old: { x: 8.79, y: 6.29, fa: -2.356 }, // where he stood in saves made before he came and went
  after: null, // what to do once the tuck has finished (the walk to the docks)
  line: { wait: "Thirty-one.", won: null, lost: null, out: null, gun: null }, // said as he gets to you (null: INTRO_DATA.meet.line)
  sat: 0, // the stand-in for the seats: how long you have stood by a stool
};
const meetScene = () => (LEVEL.meet ? lifeOf(MEET.scene) : null);
// is the scene his body now (he has come and you have not set off, or the tuck is still playing)?
function meetActing() {
  const L = meetScene();
  return !!L && !!INTRO.come && INTRO.on && INTRO.step >= 5 && L.state !== "done";
}
// where the man is as a person now
function meetPerson() {
  return LEVEL.meet ? personById(LEVEL.meet.who) : null;
}
// a place round the counter at the angle t, r cells from its middle
const meetAt = (t, r) => ({ x: +(MEET.ring[0] + Math.cos(t) * r).toFixed(3), y: +(MEET.ring[1] + Math.sin(t) * r).toFixed(3) });
// where he is to be: if you sit or stand at the counter, on a stool of his own a little further along it, turned half to you, the
// package between you; by a table's chair, across the table's corner from you
function meetSpot(how) {
  if (how === "gun") return MEET.table;
  if (how !== "wait") return meetCounter(-0.05, 2.45);
  const s = typeof SEAT !== "undefined" && SEAT.on ? SEAT.s : P;
  if (s.y < 4 && s.x < 7) return MEET.table;
  if (s.x > 10.5 && Math.hypot(s.x - 11.5, s.y - 5.14) < 0.6) return MEET.tableD;
  const dx = s.x - MEET.ring[0],
    dy = s.y - MEET.ring[1],
    you = Math.atan2(dy, dx);
  if (Math.hypot(dx, dy) > 1.75) return meetCounter(Math.atan2(6.29 - 5.5, 8.79 - 8));
  const t = Math.abs(angDiff(you + MEET.apart, PI)) < 0.45 ? you - MEET.apart : you + MEET.apart, // (Orrin has the west side)
    p = meetAt(t, MEET.stool),
    k = meetAt(t + angDiff(t, you) * 0.15, 1.01),
    mid = Math.atan2(MEET.ring[1] - p.y, MEET.ring[0] - p.x),
    fa = mid + angDiff(mid, Math.atan2(s.y - p.y, s.x - p.x)) * 0.4;
  return { ...p, fa: +fa.toFixed(3), z: 0.5, pkg: [k.x, k.y], perch: true };
}
// standing at the counter at the angle t (fa: how he is turned, else to its middle)
function meetCounter(t, fa = angDiff(0, t + PI)) {
  const p = meetAt(t, MEET.counter),
    k = meetAt(t, 0.9);
  return { ...p, fa: +fa.toFixed(3), z: 0.5, pkg: [k.x, k.y] };
}
// the point just outside his stool: he comes to it and steps back onto the seat
const meetOut = S => {
  const t = Math.atan2(S.y - MEET.ring[1], S.x - MEET.ring[0]),
    p = meetAt(t, MEET.stool + 0.26);
  return [p.x, p.y];
};
// his stool, stood where he is to sit (out of your view as you sit down on yours)
function meetStool(S) {
  if (!S || !S.perch || PROPS.some(q => q.m === "barStool" && Math.hypot(q.x - S.x, q.y - S.y) < 0.05)) return;
  const q = { m: "barStool", x: S.x, y: S.y, fa: S.fa };
  PROPS = PROPS.filter(o => o.m !== "barStool" || Math.hypot(o.x - S.x, o.y - S.y) > 0.45); // (one in his way is pulled along to him)
  if (fitProp(q)) PROPS.push(q);
}
on("sit", ({ id }) => {
  if (INTRO.on && !INTRO.come && INTRO.step === 5 && LEVEL.id === "dry-cell" && /^stool/.test(id)) meetStool(meetSpot("wait"));
});
// his way from where the talk left him out to the door: round the counter, clear of it and its stools (18u walks him along it)
function meetWayOut(p) {
  if (p.y < 4 && p.x < 7)
    return [
      [4.75, 2.8], // (round the sleeper's chair, not over their table)
      [4.75, 4.4],
      [4.6, 6.3],
    ];
  return MEET_SCENES.around([p.x, p.y], [6.2, 6.6]).concat([[4.3, 6.5]]);
}
// build his scene for INTRO.come at INTRO.spot, in place of the one the room was made with
function meetBuild() {
  const kind = INTRO.come === "gun" || INTRO.come === "wait" ? INTRO.come : "inside",
    L = meetScene();
  addLifeScene(MEET_SCENES[kind](INTRO.spot));
  meetStool(INTRO.spot);
  const N = lifeEntry(L);
  Object.assign(N, { key: INTRO.come, held: true }); // held: he does not wait for someone in his way (you, sat where he passes)
  LIFE.list[LIFE.list.indexOf(L)] = N;
  return N;
}
// he has been there a while (a load, a room made again): his hand is on the package already
function meetSettle(L) {
  const g = L.gates.find(q => q.name === "tuck");
  for (const q of L.gates) if (q !== g) q.open = true;
  L.state = "run";
  L.hidden = false;
  L.t = g.t0;
  INTRO.arrived = true;
}
// the bar says he is to come
on("barman", ({ how }) => {
  if (!INTRO.on || INTRO.come || INTRO.met || INTRO.step !== 5 || !meetScene()) return;
  INTRO.come = how;
  INTRO.spot = meetSpot(how);
  INTRO.arrived = false;
  meetBuild();
  lifeStart(MEET.scene);
  const st = meetPerson();
  if (st) st.hidden = true;
});
// he stands there: one line (and then he waits)
on("lifeat", d => {
  if (d.scene !== MEET.scene || d.name !== "tuck" || INTRO.arrived || !INTRO.come) return;
  INTRO.arrived = true;
  const L = meetScene(),
    line = MEET.line[INTRO.come] || INTRO_DATA.meet.line[INTRO.come];
  if (line) bark(Object.assign(lifeSpeaker(L, MEET.who), lifeWhere(L, MEET.who, L.t)), line, 1.2);
});
// each frame: the scene shows and the person hides while he is its; after a load it is built again and put where it was
function meetSync(dt) {
  let L = meetScene();
  const st = meetPerson();
  if (!L || !st) return;
  if (!meetActing()) {
    L.hidden = true;
    if (INTRO.on && !INTRO.come && INTRO.step >= 3 && INTRO.step <= 5) st.hidden = true;
    return;
  }
  if (L.key !== INTRO.come) L = meetBuild();
  if (L.state === "wait") meetSettle(L);
  L.hidden = false;
  st.hidden = true;
  if (INTRO.met && !MEET.after) {
    // loaded in the middle of the tuck: it is over
    L.t = L.dur;
    L.state = "done";
    st.hidden = false;
    return;
  }
  const q = lifeWhere(L, MEET.who, L.t);
  Object.assign(st, { x: q.x, y: q.y, fa: q.fa }); // (the talk, the compass and E find him where the scene has him)
  const out = L.gates.find(g => g.name === "out");
  if (out && out.there && !out.open && (out.wait += dt || 0) > 6) lifeGo(L.id, "out"); // (in the back room's door: not for long)
}
on("tick", d => meetSync(d.dt));
// until the bar has seats (18wd), standing by a free stool for a while does for sitting on one
on("tick", d => {
  if (typeof seatSit === "function" || !INTRO.on || INTRO.come || INTRO.step !== 5 || LEVEL.id !== "dry-cell") return;
  const by = MEET.stools.some(t => Math.hypot(P.x - meetAt(t, MEET.stool).x, P.y - meetAt(t, MEET.stool).y) < 0.8);
  MEET.sat = by ? MEET.sat + d.dt : 0;
  if (MEET.sat > 8) emit("barman", { how: "wait" });
});
on("reset", () => (MEET.sat = 0));
// as he stands in the doorway the two muttering by it fall silent and watch him in
const MEET_HUSH = { sc: "cells", from: 1.4, till: 7.5, turn: 0.6 };
function meetHushed() {
  const L = INTRO.come === "wait" && !INTRO.arrived && meetScene();
  return L && L.state === "run" && L.t > MEET_HUSH.from && L.t < MEET_HUSH.till + 1 ? L : null;
}
on("tick", () => {
  const C = LEVEL.meet && lifeOf(MEET_HUSH.sc);
  if (C) C.pace = meetHushed() ? 1e-6 : 1;
});
const actorAtMeet = actorAt;
actorAt = (sc, id, t) => {
  const s = actorAtMeet(sc, id, t),
    L = sc.name === MEET_HUSH.sc && meetHushed();
  if (!L) return s;
  const to = { ...actorAtMeet(L.sc, MEET.who, L.t), z: 0.72 },
    man = { to: { x: to.x, y: to.y, z: to.z }, t0: t - (L.t - MEET_HUSH.from), over: MEET_HUSH.turn };
  s.talk = 0;
  s.look =
    L.t < MEET_HUSH.till
      ? { now: man, was: null }
      : { now: { to: { mode: "ahead" }, t0: t - (L.t - MEET_HUSH.till), over: 0.8 }, was: man };
  return s;
};
// "Always.": a long look at your coat before he answers
on("talkline", ({ who, part }) => {
  const q = TALK.say;
  if (part !== "lie" || who !== meetPerson() || !q) return;
  q.t0 += MEET.lieLook;
  q.t1 += MEET.lieLook;
  q.lip = q.lip.map(t => t + MEET.lieLook);
});
// the ring light over the counter is on his cowl and eyes: he is drawn a shade lighter than the room round him
const castBodyMeet = castBody;
castBody = (sc, id, s, t) => {
  const b = castBodyMeet(sc, id, s, t);
  if (sc.name === MEET.scene && id === MEET.who) Object.assign(b.m, { dk: -MEET.lit, calm: true }); // (calm: lit as one, by the light on him)
  return b;
};
// his face is what you look at while you talk: the words stand at the left, clear of it
on("talk", ({ who }) =>
  document.body.classList.toggle("talkside", who === INTRO.man || !!who.aside || (!!LEVEL.meet && who === meetPerson())),
); // (walking too)
on("talkend", () => document.body.classList.remove("talkside"));
// E near him: "Talk to ..."
on("prompt", A => {
  const st = meetPerson(),
    L = meetScene();
  if (!st || !L || !meetActing() || !INTRO.arrived || INTRO.met || TALK.p || INTRO.lock || CUT.on || DEAL.id) return;
  const dx = st.x - P.x,
    dy = st.y - P.y,
    d = Math.hypot(dx, dy) || 0.01;
  if (d > 1.6 || (dx * Math.cos(P.a) + dy * Math.sin(P.a)) / d < 0.5) return;
  A.t = "Talk to " + st.name;
  A.cb = () => meetTalk(st);
});
// start his talk (he turns head and chest to you, as anyone in a life scene does)
function meetTalk(st) {
  const L = meetScene();
  if (L && meetActing()) chatWith(st, L, MEET.who, true);
  startTalk(st, "hello");
}
// the talk is over: he takes the package under his cloak (the scene's gate opens), and `after` runs when he has done it.
// False: no scene to play (nothing to wait for)
function meetTuck(after) {
  let L = meetScene();
  if (!L || !meetActing()) return false;
  if (L.key !== INTRO.come) L = meetBuild(); // (a room just made: his scene is not the one for this place yet)
  MEET.after = after;
  if (L.state === "wait") meetSettle(L);
  for (const g of L.gates) if (g.name !== "tuck") g.open = true;
  L.t = Math.max(L.t, L.gates.find(g => g.name === "tuck").t0);
  lifeGo(L.id, "tuck");
  return true;
}
on("lifedone", d => {
  if (!d || d.name !== MEET.scene || !MEET.after) return;
  const st = meetPerson(),
    f = MEET.after;
  MEET.after = null;
  if (st) {
    // the same tick the scene's man hides: he is the person again, where the scene left him
    const e = actorAt(meetScene().sc, MEET.who, meetScene().dur);
    Object.assign(st, { x: e.x, y: e.y, fa: e.fa, hidden: false });
  }
  f();
});

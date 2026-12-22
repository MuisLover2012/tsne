// ===== walking aboard: the man follows you from the docks' rail to berth four and in through your ship's side hatch =====
// The intro ends on the dock ("So, runner. Which one is yours?"). You answer him, and from here on he follows you (BOARDING.st):
// 1 over the docks to the hatch "Berth four" at the end of the berth heads, and into the hall behind it: high on its balcony, the
//   lamps waking rib after rib over your ship (content/levels/berth-four.js). In the hall he walks and talks as a life scene
//   (board-berth, content/life/ambush.js) that goes on as you do
// 2 you open her side hatch and step in, he steps in after you
// 3 the hatch slides shut behind you both. In a breath of dark this lock becomes the one inside her (level runner-launch)
// 4 the dark lifts, and the ambush goes on from there (18z ambushStart)
// You can walk and look all the way. Words, places and numbers: AMBUSH_DATA.dock. index.html#ambush=berth starts at the hall's door.
const BOARDING = {
  st: 0,
  man: null, // him on the docks (in the hall he is the life scene's)
  t: 0, // when this state began
  going: false, // he is walking after you
  lead: false, // he still has his word to say after your answer
  inT: 0, // seconds you have stood in her hatch, in his way
};
const boardIs = st => ((BOARDING.st = st), (BOARDING.t = TIME));
// you tell him which ship is yours; he comes along from here
on("introend", d => {
  const D = AMBUSH_DATA.dock;
  if (AMBU.off) return; // (the intro ends on its own card then: smoke's intro checks)
  d.held = true;
  boardIs(1);
  say("You", D.answer, { you: true });
  BOARDING.lead = true;
  boardMan();
  introQuest(false);
  ambQuest(true);
});
// he is no longer the one who leads (18u): on the docks he keeps behind you
function boardMan() {
  if (BOARDING.st !== 1) return;
  const at = LEVEL.id === AMBUSH_DATA.dock.level;
  INTRO.guide = null;
  BOARDING.man = at ? INTRO.man : null;
  if (at && INTRO.man) INTRO.man.talk = () => ({ text: AMBUSH_DATA.dock.talk, opts: [["Leave.", () => null]] });
}
on("reset", boardMan);
// where you take him: the next door on the way, then her hatch (the compass mark)
function boardWhere() {
  const D = AMBUSH_DATA.dock,
    way = [...INTRO_DATA.docks.route, D.hall];
  if (LEVEL.id === D.hall) return D.hatch;
  const e = (LEVEL.exits || []).find(x => x.to === way[way.indexOf(LEVEL.id) + 1]);
  return e ? { x: e.x, y: e.y } : null;
}
// nobody goes to the berth without him
on("leaving", d => {
  const D = AMBUSH_DATA.dock,
    p = BOARDING.man;
  if (d.to === D.hall && (BOARDING.st !== 1 || (p && Math.hypot(P.x - p.x, P.y - p.y) > D.lost))) d.stop = D.alone;
});
// back out of the hall again: he comes out after you
on("exit", d => {
  const p = BOARDING.man;
  if (p && d.from === AMBUSH_DATA.dock.hall) ((p.x = P.x), (p.y = P.y + 0.7));
});
// on the docks: he walks a little behind you, hurries when you do, stands and looks at you when you stop
function boardFollow(dt) {
  const D = AMBUSH_DATA.dock,
    p = BOARDING.man;
  if (!p) return;
  const d = Math.hypot(P.x - p.x, P.y - p.y);
  if (BOARDING.lead && sayQuiet()) ((BOARDING.lead = false), bark(p, D.lead, 1));
  BOARDING.going = !TALK.p && d > D.gap + (BOARDING.going ? 0 : 0.8);
  if (BOARDING.going) return void steer(p, P.x, P.y, D.pace[d > D.far ? 1 : 0], dt);
  brake(p, dt);
  turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 3, dt);
}
// her hatch: E opens it
on("built", () => {
  const D = AMBUSH_DATA.dock;
  if (LEVEL.id !== D.hall) return;
  YARD.pose.hatch = 0;
  CUR.things.push({ ...D.hatch, a: () => D.hatch.a, off: () => BOARDING.st !== 1, f: () => (boardIs(2), sfx("hatch", 0.9, { pos: [D.hatch.x, D.hatch.y] })) }); // prettier-ignore
});
// how far her hatch is open, for the eye (13v) and for whoever walks through it
function boardHatch(u) {
  const [x, y] = AMBUSH_DATA.dock.hatch.cell,
    door = DOORS[y * MW + x];
  YARD.pose.hatch = u;
  door.hold = door.open = u > 0.7 ? 1 : 0;
}
// in the hall: he comes in behind you, and his scene goes on when you go down, when her hatch is open, when you stand in the lock with
// room for him behind you
function boardHall(dt) {
  const D = AMBUSH_DATA.dock,
    L = lifeOf(D.scene),
    [hx, hy] = D.hatch.cell;
  if (!L) return;
  if (L.state === "wait") {
    if (Math.hypot(P.x - LEVEL.arrive[0], P.y - LEVEL.arrive[1]) < D.room && TIME - BOARDING.t < D.late) return;
    sfx("hatch", 0.7, { pos: LEVEL.exits[0] && [LEVEL.exits[0].x, LEVEL.exits[0].y] });
    return void lifeStart(D.scene);
  }
  const him = lifeWhere(L, "man", L.t);
  L.pace = Math.hypot(P.x - him.x, P.y - him.y) > D.far ? D.hurry : 1;
  if (P.x > D.down) lifeGo(D.scene, "down");
  if (BOARDING.st !== 2) return;
  boardHatch(clamp((TIME - BOARDING.t) / D.open, 0, 1));
  lifeGo(D.scene, "hatch");
  const deep = Math.abs(P.x - hx - 0.5) < 0.6 ? P.y - hy : 0; // how far into her lock you are
  if (deep > D.deep) lifeGo(D.scene, "in");
  else if (deep > 0.1 && (BOARDING.inT += dt) > D.nag[1]) ((BOARDING.inT = -9), bark(lifeSpeaker(L, "man"), D.nag[0], 1));
  if (L.state === "done" && deep > D.in) (boardIs(3), sfx("hatch", 0.9, { pos: [D.hatch.x, D.hatch.y] }));
}
// the hatch slides shut, the dark comes down, and you stand in the lock inside her, turned as she is
function boardShut() {
  const D = AMBUSH_DATA.dock,
    [hx, hy] = D.hatch.cell,
    t = TIME - BOARDING.t,
    k = clamp((t - D.dark[0]) / D.dark[1], 0, 1);
  boardHatch(1 - clamp(t / D.shut, 0, 1));
  DOORS[hy * MW + hx].hold = DOORS[hy * MW + hx].open = 1; // (you still see him in the way of it)
  P.y = Math.max(P.y, hy + D.in); // nobody slips out past it
  introFade(k);
  if (t < D.dark[0] + D.dark[1] + D.dark[2]) return;
  const { x, y, a } = P,
    [lx, ly] = D.lock;
  ambushStart();
  Object.assign(P, {
    x: clamp(lx + y - hy, lx + 0.4, lx + 1.6),
    y: clamp(ly - (x - hx - 0.5), ly - 0.2, ly + 0.2),
    a: a - Math.PI / 2,
  });
  sfx("hiss", 0.8);
  boardIs(4);
}
// each frame of it
on("tick", d => {
  if (!BOARDING.st || CUT.on || EXIT.t >= 0) return;
  const D = AMBUSH_DATA.dock;
  if (BOARDING.st === 4) {
    const k = 1 - clamp((TIME - BOARDING.t) / D.dark[3], 0, 1);
    introFade(k);
    if (!k) BOARDING.st = 0;
  } else if (BOARDING.st === 3) boardShut();
  else if (LEVEL.id === D.level) boardFollow(d.dt);
  else if (LEVEL.id === D.hall) boardHall(d.dt);
});
// at the hall's door with him behind you, for a test
function boardTry() {
  INTRO.on = true;
  INTRO.docks = 2;
  INTRO.step = 7;
  boardIs(1);
  introGo(AMBUSH_DATA.dock.hall);
  ambQuest(true);
  berthWake();
}
on("newgame", () => Object.assign(BOARDING, { st: 0, man: null }));
saveable(
  "boarding",
  () => (BOARDING.st > 0 && BOARDING.st < 4 ? 1 : 0),
  d => {
    BOARDING.st = d ? 1 : 0;
    BOARDING.t = TIME;
    boardMan(); // the room was made before this part loaded
    if (d) ambQuest(true);
  },
);

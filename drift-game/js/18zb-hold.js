// ===== inside the raiders' ship: the man, the package and the way out, in any order and each in more than one way =====
// The level is `their-ship` (content/levels/their-ship.js). What there is to do in it, none of it forced:
//   the man   in the sick bay on the north gallery, two guards at its door. Talk them round (`leave`), come in by the duct from the pump closet
//             beside it, or fight. Then he gets up and walks with you (mateTick): AMBU.got.man
//   the box   with Oru, by the last lamp. Oru gives it for what you did (AMBU.deeds), trades it, or you take it: AMBU.got.box. It takes both your
//             hands: no gun while you hold it. H puts it down; the man can carry it for you
//   the way   the great door at the far end: its two guards, the crank beside it, or the pump way under the floor. Behind it the hangar and the launch
// AMBU.deeds: sick ("talk", "duct", "force"), oru ("trust", "deal", "force"), promise (you gave Oru your word), broke (you broke the deal), gate.
// Who says what: content/life/their-hold.js. Places, numbers and single lines: AMBUSH_DATA.hold. How the ship comes apart meanwhile: 18zg.
const holdFresh = () => ({
  know: {}, // what you have found out: man, box, way
  leave: false, // the sick bay's guards let him go with you
  up: false, // he has left his seat
  traded: false, // you told Oru the man stays
  wait: false, // you told him to stand where he is
  mine: false, // Oru lets you have the box
  gone: false, // the box is off its case
  by: null, // who has the box: "you", "man"
  boxAt: null, // where you put it down: [x, y]
  duct: 0, // how far the covers are off, and the leaf in the great door is up
  grate: 0,
  gate: 0,
  wind: false,
  alone: false, // nobody at the gate will wind it for you any more
});
const ARK = { ...holdFresh(), mate: null, trail: [], prop: null, lampT: 0, seenT: 0, high: null, later: [] };
const holdD = () => AMBUSH_DATA.hold;
const holdHere = () => LEVEL.id === AMBUSH_DATA.deck.level;
const holdNear = ([x, y], r) => Math.hypot(P.x - x, P.y - y) < r;
// a guard of theirs who still stands at their post, not after you
const holdCalm = id => PEOPLE.some(p => p.id === id && !p.dead && !p.enemy && p.state === "calm");
// the floor under you, over the lowest of the ship
const holdHigh = () => riseAt(P.x, P.y);
// a line over the head of someone in one of the level's scenes: [scene, who, text]
function holdSay([scene, who, text]) {
  const L = lifeOf(scene);
  if (L && !L.hidden) bark(Object.assign(lifeSpeaker(L, who), lifeWhere(L, who, L.t)), text, 1.2);
}
// something a moment from now, as long as you are still in there
const holdLater = (s, f) => ARK.later.push([TIME + s, f]);
// what Oru thinks of you: what you did on the way here
function holdTrust() {
  const D = AMBU.deeds,
    n = D.shot || 0;
  return (D.pilot ? 2 : 0) + (AMBU.gave ? 1 : 0) + (n === 0 ? 2 : n < 3 ? 0 : n < 6 ? -1 : -3) + (D.sick === "force" ? -2 : 0);
}
// can you carry a claim like that off: a check of a stat, as an answer of a talk. yes: what it does and what they say; no: what they say, and you go on
const holdCheck = (stat, words, yes, no, more) => [
  `(${STAT_BY[stat].n}) ${words}`,
  "",
  () => (rankOf(stat) >= holdD().need[stat] ? yes() : { text: no, opts: more }),
];

// ---- the floors that move: the bridge you walk over and under, the piece of gallery that comes down ----
// put floor heights in a box of the map, as you walk on them and (seen) as they are drawn, and let people find their way round it
function holdFloor(x0, y0, x1, y1, h, seen = h) {
  if (!CUR.fhSeen) CUR.fhSeen = CUR.fh.slice();
  for (let y = y0; y <= y1; y++)
    for (let x = x0; x <= x1; x++) {
      if (h !== null) CUR.fh[y * MW + x] = h;
      if (seen !== null) CUR.fhSeen[y * MW + x] = seen;
    }
  navPatch(x0 - 1, y0 - 1, x1 + 2, y1 + 2);
}
// the bridge: its cells are floor up there while you are high enough to come onto it, and the hall's floor while you are below
function holdBridge() {
  const B = holdD().bridge,
    [x0, x1] = B.x,
    [y0, y1] = B.y,
    on = o => o.x >= x0 && o.x < x1 + 1 && o.y >= y0 && o.y < y1 + 1,
    fallen = (YARD.pose.bridge || 0) > 0,
    h = holdHigh(),
    high = !fallen && (ARK.high ? h > B.low || on(P) : h > B.high);
  if (high === ARK.high) return;
  ARK.high = high;
  const m = ARK.mate;
  if (high) return holdFloor(x0, y0, x1, y1, LEVEL.geo.up, null);
  if (m && on(m)) mateHop(true); // (you came down another way: he is not left hanging in the air)
  for (let y = y0; y <= y1; y++) {
    const lies = fallen && B.wreck.some(([a, b]) => y >= a && y <= b);
    for (let x = x0; x <= x1; x++) CUR.fh[y * MW + x] = lies ? B.sill : LEVEL.floorh[y][x];
  }
  navPatch(x0 - 1, y0 - 1, x1 + 2, y1 + 2);
}

// ---- the man ----
// he gets up: from what you said to him
function holdManUp() {
  ARK.up = true;
  ARK.know.man = true;
  ambDid("sick", ARK.leave ? "talk" : holdCalm("dov") && holdCalm("ila") ? "duct" : "force");
  if (ARK.traded) ((ARK.traded = false), ambDid("broke")); // (you had told Oru he stays)
  const a = lifeOf("sick-bay");
  if (a) Object.assign(a, { hidden: true, state: "done" });
  lifeStart("sick-up");
}
// he is on his feet: from now on he is a person who walks with you
on("lifedone", d => {
  if (d.name !== "sick-up" || !holdHere() || AMBU.got.man) return;
  AMBU.got.man = true;
  mateAdd(holdD().man.from);
  toast(holdD().say.man, 3);
});
// put him in the level at (x, y), walking with you
function mateAdd([x, y, fa]) {
  const D = INTRO_DATA.docks.who;
  ARK.mate = addPerson(
    LEVELS[D.level].people.find(q => q.id === D.id),
    { x, y, fa },
  );
  Object.assign(ARK.mate, { state: "follow", act: "idle", bonds: {}, hp: Infinity, talk: holdTalk("mate"), go: false, still: 0 });
}
// somewhere on the way you came, out of your sight if it can be (`near`: right behind you will do)
function mateHop(near) {
  const p = ARK.mate,
    T = ARK.trail,
    ok = T.filter(([x, y]) => navFree(x, y) && Math.abs(riseAt(x, y) - holdHigh()) < 5),
    at = ok.reverse().find(([x, y]) => Math.hypot(x - P.x, y - P.y) > (near ? 1 : 4) && (near || !los(P.x, P.y, x, y))) || ok[0];
  if (!at) return false;
  Object.assign(p, { x: at[0], y: at[1], vx: 0, vy: 0, path: null, stuck: 0 });
  return true;
}
// each frame: he keeps two steps behind you by the ways a person can walk, stands and turns to you when you stand, runs when you are far ahead, and
// keeps his head down while there is shooting
function mateTick(dt) {
  const p = ARK.mate,
    M = holdD().man,
    T = ARK.trail,
    d = Math.hypot(P.x - p.x, P.y - p.y),
    last = T[T.length - 1];
  if (!last || Math.hypot(last[0] - P.x, last[1] - P.y) > 0.9) (T.push([P.x, P.y]), T.length > 40 && T.shift());
  if (p.state !== "follow") p.state = "follow"; // (whatever he saw)
  p.quiet = 99;
  if (TALK.p === p) return void ((p.act = "idle"), brake(p, dt));
  if (ARK.wait) return void ((p.act = "idle"), brake(p, dt), d < 5 && turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 2, dt));
  const floor = Math.abs(riseAt(p.x, p.y) - holdHigh()) > 1;
  p.go = d > M.start || floor ? true : d < M.stop ? false : p.go;
  if (HOSTILE && d < 6 && !floor && los(p.x, p.y, P.x, P.y)) return void ((p.act = "cower"), brake(p, dt));
  if (d < 0.5) {
    // you want through where he stands: he steps aside for you, or you change places
    p.still += dt;
    if (p.still > 0.5 && P.spd > 0.2) ((p.still = 0), mateHop(true));
  } else p.still = 0;
  if (!p.go) {
    p.act = "idle";
    brake(p, dt);
    return void turnTo(p, Math.atan2(P.y - p.y, P.x - p.x), 2.5, dt);
  }
  const run = d > M.far || floor;
  p.act = run ? "run" : "walk";
  steer(p, P.x, P.y, run ? M.run : Math.max(M.pace, Math.min(1.9, P.spd * 1.02)), dt);
  p.lost = d > M.lost && !los(p.x, p.y, P.x, P.y) ? (p.lost || 0) + dt : 0;
  if (p.lost > M.trail && mateHop()) p.lost = 0;
}
// you traded him: he goes and sits it out by their lamp
function mateStay(dt) {
  const p = ARK.mate,
    [x, y, fa] = holdD().stays;
  p.quiet = 99;
  if (p.state !== "follow") p.state = "follow";
  const there = TALK.p === p || Math.hypot(p.x - x, p.y - y) < 0.25;
  p.act = there ? "idle" : "walk";
  if (there) (brake(p, dt), TALK.p !== p && turnTo(p, fa, 2, dt));
  else steer(p, x, y, holdD().man.pace, dt);
}
// the guards at the sick bay see him walk out with you, and nobody told them
function holdWatch(dt) {
  const D = holdD(),
    m = ARK.mate;
  if (ARK.leave || !m || HOSTILE || riseAt(m.x, m.y) < D.bridge.high) return;
  const sees = PEOPLE.find(
    p =>
      ["dov", "ila"].includes(p.id) &&
      !p.dead &&
      !p.enemy &&
      Math.hypot(p.x - m.x, p.y - m.y) < D.watch.near &&
      los(p.x, p.y, m.x, m.y),
  );
  if (!sees) return void (ARK.seenT = 0);
  if (TALK.p === sees) return;
  if (!ARK.seenT) bark(sees, D.calls.leaves[0], 1.2);
  ARK.seenT += dt;
  turnTo(sees, Math.atan2(P.y - sees.y, P.x - sees.x), 4, dt);
  if (ARK.seenT > D.watch.wait) for (const id of ["dov", "ila"]) turnHostile(personById(id), D.calls.leaves[1]);
}

// ---- the package ----
// into both your hands, or out of them again
function boxHold(on) {
  ARK.by = on ? "you" : null;
  AMBU.got.box = on;
  if (on) S.armed = false;
  HS.hold = on ? { name: "parcel" } : null;
}
// off its case (18v: the gate `take-box` opened under your hand)
on("lifegate", d => {
  if (d.scene !== "last-lamp" || d.name !== "take-box" || ARK.gone) return;
  const C = holdD().calls;
  ARK.gone = ARK.know.box = true;
  boxHold(true);
  toast(holdD().say.parcel, 3);
  if (ARK.mine) return void holdSay(C.given);
  ambDid("oru", "force");
  if (!ARK.lampT) {
    // nobody saw you: it is a while before they do
    ambDid("stolen");
    ARK.missT = TIME + 14;
    return;
  }
  holdSay(C.taken);
  holdLater(2.2, () => holdSay(C.tam));
  holdRouse();
});
// they are after you: the two who walk the hall
function holdRouse() {
  for (const id of ["rill", "pask"]) {
    const p = personById(id);
    if (p && !p.dead && !p.enemy) turnHostile(p, "There! That one!");
  }
}
// down on the floor before you, and up again
function boxDown() {
  const k = holdD().drop,
    c = Math.cos(P.a),
    s = Math.sin(P.a),
    r =
      [k, 0.4, 0].find(
        q => spotFree(P.x + c * q, P.y + s * q, 0.12) && Math.abs(riseAt(P.x + c * q, P.y + s * q) - holdHigh()) < 0.5,
      ) || 0;
  boxHold(false);
  ARK.boxAt = [P.x + c * r, P.y + s * r];
  boxLay();
  sfx("knock", 0.3, { pos: ARK.boxAt });
  toast(holdD().say.box, 1.6);
}
// the package as it lies there
function boxLay() {
  if (ARK.prop) ARK.prop.gone = true;
  ARK.prop = null;
  if (!ARK.boxAt) return;
  const [x, y] = ARK.boxAt;
  ARK.prop = { mm: PROP_M.package, k: "package", x, y, fa: 0.4, z: 0, h: 0.15, hx: 0.01, hy: 0.01 };
  PROPS.push(ARK.prop);
}
function boxUp() {
  const [x, y] = ARK.boxAt;
  handTake(["package"], () => [x, y, 0.08, 0.4], () => {
    ARK.boxAt = null;
    boxLay();
    boxHold(true);
  }); // prettier-ignore
}
// he takes it from you under his cloak, as he carried it to you; or gives it back
function boxPass(to) {
  if (to === "man") {
    boxHold(false);
    AMBU.got.box = true;
    ARK.by = "man";
  } else boxHold(true);
}

// ---- ways through ----
// a cover comes off a low way: its cells can be walked from then on
function holdCover(key, cells) {
  ARK[key] = 0.001;
  for (const [x, y] of cells) delete CUR.nowalk[y * MW + x];
  const [[x0, y0], [x1, y1]] = [cells[0], cells[cells.length - 1]];
  navPatch(x0 - 1, y0 - 1, x1 + 2, y1 + 2);
  sfx("clatter", 0.4, { pos: cells[0] });
}
// they let you through the great door: the leaf goes up
function holdGateGo(how) {
  if (how) ambDid("gate", how);
  ARK.wind = true;
  ARK.know.way = true;
}
// the guards of the sick bay stand aside
function holdLeave() {
  ARK.leave = true;
  ARK.seenT = 0;
  const [x, y] = holdD().sick;
  DOORS[y * MW + x].hold = 1;
  sfx("hiss", 0.6, { pos: [x + 0.5, y + 0.5] });
}
// the covers and the leaf on their way, and the yard's pieces with them
function holdDoors(dt) {
  const D = holdD();
  for (const k of ["duct", "grate"]) if (ARK[k] > 0) ARK[k] = Math.min(1, ARK[k] + dt * 1.1);
  if (ARK.wind && ARK.gate < 1) {
    const was = ARK.gate;
    ARK.gate = Math.min(1, was + dt / D.gate.time);
    if (Math.floor(was * 6) !== Math.floor(ARK.gate * 6)) sfx("winch", 0.35, { pos: [D.gate.x, D.gate.rows[1]] });
  }
  YARD.pose.duct = ARK.duct;
  YARD.pose.grate = ARK.grate;
  for (const y of D.gate.rows) yardLeaf("gate", [D.gate.x, y], ARK.gate, 0.6);
}
// the way out was used: what follows is the ship coming apart for good (`breakLoose`, 18zh)
function holdOut() {
  const m = ARK.mate;
  if (m && Math.hypot(m.x - P.x, m.y - P.y) > 9) ((AMBU.got.man = false), ARK.by === "man" && (AMBU.got.box = false)); // (you left him standing somewhere)
  if (typeof breakLoose === "function") breakLoose();
  else toast(holdD().say.stub, 5);
}
// what your hand can do in there
on("built", () => {
  if (!holdHere()) return;
  const D = holdD(),
    thing = (at, n, a, f, when) =>
      CUR.things.push({
        get x() {
          return when() ? at()[0] : -99;
        },
        get y() {
          return at()[1];
        },
        n,
        a,
        f,
      });
  CUR.things = CUR.things.filter(t => t.n !== "Door"); // (18v has a hand on every shut door: these are ours)
  CUR.nowalk = CUR.nowalk || {};
  for (const [x, y] of [D.duct.cell, ...D.grate.cells]) CUR.nowalk[y * MW + x] = 1;
  const door = ([x, y]) => DOORS[y * MW + x],
    mid = ([x, y]) => [x + 0.5, y + 0.5];
  thing(() => mid(D.closet), "Pump closet", () => "open it", () => ((door(D.closet).hold = 1), sfx("hiss", 0.5, { pos: D.closet })), () => door(D.closet).hold === 0); // prettier-ignore
  thing(() => mid(D.sick), "Sick bay", () => (holdCalm("dov") || holdCalm("ila") ? (P.y < D.sick[1] ? "open it" : "they are watching it") : "open it"), () => { // prettier-ignore
    if (P.y > D.sick[1] && (holdCalm("dov") || holdCalm("ila"))) return void bark(personById(holdCalm("dov") ? "dov" : "ila"), "That's shut. Talk to me first.", 1.2);
    door(D.sick).hold = 1;
    sfx("hiss", 0.6, { pos: D.sick });
  }, () => door(D.sick).hold === 0); // prettier-ignore
  thing(
    () => (P.x > D.duct.cell[0] ? [53.2, 3.5] : D.duct.at),
    "Duct cover",
    () => "slide it off",
    () => holdCover("duct", [D.duct.cell]),
    () => !ARK.duct,
  );
  thing(() => (P.y > 40 ? [36, 41.1] : D.grate.at), "Loose grating", () => "slide it off", () => holdCover("grate", D.grate.cells), () => !ARK.grate); // prettier-ignore
  for (const w of D.gate.wheel)
    thing(() => w, "Crank", () => (ARK.wind ? "" : holdCalm("harl") || holdCalm("sot") ? (P.x > D.gate.x ? "wind the door up" : "they are standing at it") : "wind the door up"), () => { // prettier-ignore
      if (P.x < D.gate.x && (holdCalm("harl") || holdCalm("sot"))) return void bark(personById(holdCalm("harl") ? "harl" : "sot"), "Hands off that.", 1.2);
      holdGateGo(P.x > D.gate.x ? "under" : "force");
    }, () => !ARK.wind); // prettier-ignore
  thing(
    () => ARK.boxAt || [-99, -99],
    "The package",
    () => "pick it up",
    boxUp,
    () => !!ARK.boxAt && !handing(),
  );
  if (!LEVEL.hangar) return;
  thing(
    () => hangarAt(HANGAR.hatch),
    "Their launch",
    holdAboard,
    holdOut,
    () => true,
  );
});
// what the launch's prompt says: who comes with you
function holdAboard() {
  const m = AMBU.got.man,
    b = AMBU.got.box;
  return (
    "go aboard <small>(" +
    (m && b ? "with the man and the package" : m ? "with the man" : b ? "with the package" : "alone") +
    ")</small>"
  );
}

// ---- keeping it ----
// the level as ARK has it: made afresh, or loaded
function holdPut() {
  if (!holdHere()) return;
  const D = holdD(),
    a = lifeOf("sick-bay"),
    b = lifeOf("sick-up"),
    L = lifeOf("last-lamp"),
    end = (S, done) =>
      Object.assign(S, done ? { state: "done", t: S.dur, hidden: false } : { hidden: true, state: "wait", t: 0 });
  ARK.high = null;
  ARK.trail = [];
  ARK.later = [];
  ARK.lampT = ARK.seenT = ARK.missT = 0;
  ARK.mate = null;
  if (a) ((a.hidden = ARK.up), end(b, ARK.up));
  if (L && ARK.gone) ((L.t = L.dur), (L.state = "done"), L.gates.forEach(g => (g.open = true)));
  if (ARK.up && (AMBU.got.man || ARK.traded))
    mateAdd(ARK.traded ? D.stays : [P.x - Math.cos(P.a) * 1.2, P.y - Math.sin(P.a) * 1.2, P.a]);
  if (ARK.leave || ARK.up) DOORS[D.sick[1] * MW + D.sick[0]].hold = 1;
  if (ARK.duct) holdCover("duct", [D.duct.cell]);
  if (ARK.grate) holdCover("grate", D.grate.cells);
  if (ARK.by === "you") boxHold(true);
  boxLay();
  for (const p of PEOPLE) if (p.chat) p.talk = holdTalk(p.chat);
}
// somebody of the level's people who talks by a chat (18w): content/life/their-hold.js
const holdTalk = id => (p, node) => {
  if (node === "hello") p.chatDef = typeof CHATS[id] === "function" ? CHATS[id](p) : CHATS[id];
  return chatTalk(p, node);
};
on("reset", holdPut);
on("newgame", () => Object.assign(ARK, holdFresh()));
saveable(
  "hold",
  () => Object.fromEntries(Object.keys(holdFresh()).map(k => [k, ARK[k]])),
  d => {
    Object.assign(ARK, holdFresh(), d);
    if (holdHere()) holdPut();
  },
);

// ---- each frame in there ----
on("tick", d => {
  if (!holdHere()) return;
  const D = holdD(),
    dt = d.dt;
  if (!LIFE.stage) AMB += (LEVEL.amb - AMB) * (1 - Math.exp(-dt * 4)); // (a blow takes some of the light: crossThud)
  for (const [t, f] of ARK.later.splice(0)) TIME >= t ? f() : ARK.later.push([t, f]);
  holdBridge();
  holdDoors(dt);
  if (ARK.mate && !ARK.traded) mateTick(dt);
  else if (ARK.mate) mateStay(dt);
  holdWatch(dt);
  if (ARK.by === "you") {
    if (S.armed)
      boxDown(); // H: your gun comes up, the package goes down
    else HS.hold = { name: "parcel" };
  }
  // by the lamp: guns stay down, and Oru speaks once
  if (holdNear(D.lamp, D.lamp[2]) && holdHigh() < 1) {
    ARK.know.box = true;
    if (!ARK.lampT && !ARK.gone && (P.y < 38.4 || (P.cr < 0.5 && P.y < 40))) {
      ARK.lampT = TIME;
      holdSay(D.calls.lamp[0]);
      holdLater(2, () => !TALK.p && !ARK.gone && holdSay(D.calls.lamp[1]));
    }
    if (ARK.lampT) ((S.armed = false), (P.gun = P.ads = 0));
  }
  if (ARK.missT && TIME > ARK.missT) {
    ARK.missT = 0;
    toast(`<small>Over the speaker</small><br>${D.calls.sneaked}`, 6);
    ARK.lampT = TIME;
  }
  const E = lifeOf("entry");
  if (E && E.t > D.heard && E.state === "run" && holdNear(E.near, 12)) ARK.know.man = ARK.know.box = true;
  if (holdNear(D.sick, 9) && holdHigh() > D.bridge.high) ARK.know.man = true;
  if (holdNear([D.gate.x, 24.5], 9)) ARK.know.way = true;
  if ((AMBU.deeds.shot || 0) >= D.rouse && !HOSTILE)
    for (const id of ["rill", "pask"]) {
      const p = personById(id);
      if (p && !p.dead && !p.enemy && Math.hypot(p.x - P.x, p.y - P.y) < 11 && los(p.x, p.y, P.x, P.y))
        turnHostile(p, "That's the one from the deck!");
    }
});
// one of theirs who had not even turned on you counts too
on("kill", d => {
  if (holdHere() && d.who && PEOPLE.includes(d.who) && !d.who.enemy) ambDid("shot", (AMBU.deeds.shot || 0) + 1);
});

// ---- the compass ----
// the nearest of what is still to be had, as far as you know of it
function holdWhere() {
  if (!holdHere()) return null;
  const D = holdD(),
    at = [];
  if (ARK.know.man && !ARK.up && !ARK.traded) at.push([D.sick[0] + 0.5, D.sick[1] + 1.4]);
  if (ARK.know.box && !ARK.gone) at.push([34.5, 34.2]);
  if (ARK.boxAt) at.push(ARK.boxAt);
  const [x, y] = at.sort((a, b) => Math.hypot(a[0] - P.x, a[1] - P.y) - Math.hypot(b[0] - P.x, b[1] - P.y))[0] || [];
  return x === undefined ? null : { x, y };
}
// the way out: the leaf in the great door, then the launch
const holdWayOut = () =>
  !holdHere() ? null : P.x < holdD().gate.x ? { x: 73.8, y: 24.5 } : (([x, y]) => ({ x, y }))(hangarAt(HANGAR.hatch));
// what the log asks for: what you know so far
function holdStep() {
  const T = AMBUSH_DATA.quest.steps,
    man = ARK.up || ARK.traded,
    box = ARK.gone;
  if (man !== box) return man ? (ARK.know.box ? T.box : T.lone) : ARK.know.man ? T.man : T.lone;
  const k = ARK.know;
  return k.man && k.box ? T.man + ". " + T.box : k.man ? T.man : k.box ? T.box : T.look;
}

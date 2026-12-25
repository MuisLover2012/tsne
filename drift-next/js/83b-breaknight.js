// The last night at the Gather, lived with your own hands (LIVED.md): the switch, supper and the bread, her word, her chair, the mast, the steam; every ring going dark; the yard coming apart; who you pull in. (Breakout)
// The flight after it: js/83-breakout.js. What stands in the hall and what is said: content/grand/breakout.js
// =====================================================================================================================
// ===== the last night: place "breaknight", the Gather with her table in it. Words and what stands there: content/grand/breakout.js =====
// =====================================================================================================================
// break.part: "" (nothing yet) "eve" (you go about) "dark" (the rings are out, or yours) "fly" (at your helm)
const BREAKN = { place: null, part: "", way: "", t: 0, lit: 0, litTo: 0, dim: 1, dimTo: 1, amber: 0, still: false, wave: 99, run: 0, gate: 0, gateTo: 0, busy: null, w: null, drop: 0, hf: null, acts: [], sup: "" }; // prettier-ignore
const breakOn = () => !!PLACE && PLACE.id === "breaknight";
const breakWho = id => PEOPLE.find(p => p.id === id && p.feet);
const breakN = () => PLACE.night;
const breakTold = key => !fact("break.said." + key) && (factSet("break.said." + key), true);
const breakYesses = () =>
  Object.keys(BREAK_STAND).filter(
    id => breakHere(id) && (breakAsked(id) === "yes" || breakWith(id) >= 2 || (fact("eye.signal") === "rack" && id !== "hadek")),
  );
const breakFree = id => !!breakIs("end") && breakIs("chair") !== "kept"; // (is somebody's ring off, after all this? Asked by others: 80)
const breakTo = (text, id, secs) => stageSub(text, id ? breakSpeaker(id) : null, secs);

if (PLACES.gather && PLACES.gather.steps) {
  addPlaceSteps("breaknight", function* () {
    const P = yield* PLACES.gather.steps();
    yield;
    yield* breakSet(P);
    Object.assign(P, {
      name: "The Gather",
      fight: true,
      foes: [],
      uses: [],
      spawn: [48.2, -5.6, 2.5],
      ready: breakNightReady,
      tick: breakNightTick,
    });
    fightReady(P);
    return P;
  });
  addLife("breaknight", () => ({ people: Object.keys(BREAK_EVE).filter(breakHere).map(id => ({ ...breakRow(id), x: BREAK_EVE[id][0], z: BREAK_EVE[id][1], yaw: BREAK_EVE[id][2] })), items: [], furniture: [], scenes: {} })); // prettier-ignore
  if (typeof BEDS === "object") BEDS.breaknight = BEDS.gather || BEDS.breakfly;
}

// ---------- in and out ----------
function breakGo() {
  const part = breakIs("part");
  if (part === "fly") return PLACE && PLACE.id === "breakfly" ? 0 : (placeStart("breakfly"), stageFade(0, 0), stageFade(1, 1.5));
  const go = () => (
    bodyPlace(...(part === "dark" ? BREAK_STARTS[breakIs("end")] || BREAK_STARTS.all : [48.2, -5.6, 2.5])),
    breakBegin()
  );
  if (breakOn()) return BREAKN.place === PLACE && BREAKN.part ? 0 : breakBegin(); // (out of a save: you stand where you stood)
  if (!PLACES.breaknight) return void (breakSay("end", "all"), breakSay("part", "fly"), breakGo());
  if (!PLACE || !PLAYING) return void (placeStart("breaknight"), go());
  stageFade(0, 0.9);
  worldNear("breaknight", true);
  worldAfter(1, () => (hudTell("", 0.1), worldJoin("breaknight", { then: go })));
}
// where you stand when the rings are out, for each way
const BREAK_STARTS = { all: [58.4, 0, Math.PI], word: [49.2, 1.7, 0], chair: [48.2, 25.4, -2.4], alone: [9, 1.2, Math.PI] };
function breakNightReady() {
  const N = breakN(), L = PLACE.L, B = BREAKN; // prettier-ignore
  for (const k in B) delete B[k];
  Object.assign(B, { place: PLACE, part: "", way: "", t: 0, lit: 0, litTo: 0, dim: 1, dimTo: 1, amber: 0, still: false, wave: 99, run: 0, gate: 0, gateTo: 0, busy: null, w: null, drop: 0, hf: null, acts: [], sup: "", out: false, seen: 0, held: false }); // prettier-ignore
  breakBar(1);
  // her ship is done: every piece in its place, the bridge open
  L.pieces.forEach(m => (m.hidden = false));
  (L.crane.put(L.valve, GAT_X, 12.4, 5.55, 0), L.crane.put(L.lens, GAT_X, 30.95, 0, 0));
  L.lens.hidden = fact("eye.lens") === "none" || fact("eye.end") === "burnt";
  L.sheet.hidden = L.lit.hidden = L.gate.hidden = true;
  if (L.sleep) L.sleep.forEach(m => (m.hidden = true));
  if (L.weld) L.weld.on = 0;
  if (L.bowls) L.bowls.forEach(m => (m.hidden = true));
  L.crane.set(-2.2, 26, 8.6);
  // her lamps, from the east to the west: they go in that order
  const own = new Set([...N.bulbs, ...N.faces, ...N.sides, N.arc, N.bells, N.warm, ...L.core]);
  N.lamps = PLACE.rooms
    .filter(r => ["hall", "quay", "gallery", "mast", "ammet"].includes(r.name))
    .flatMap(r => r.lamps.filter(l => !own.has(l)).map(l => ({ l, x: l.x ?? l.at[0], k: breakLampK(L, l), was: -1 })));
  N.n = -1;
  for (const id in BREAK_EVE) { const p = breakWho(id); if (p) breakPut(id); } // prettier-ignore
  if (breakIs("hadek.now") === "dead") jobHide("hadek");
  PLACE.doors.mast.locked = PLACE.doors.toll.locked = true;
  breakLights(1);
  breakUses();
}
// how bright each kind of lamp is tonight
const breakLampK = (L, l) =>
  L.floods.includes(l)
    ? 0.1
    : l === L.shaft
      ? 0.8
      : l === L.star
        ? 1
        : L.high.includes(l)
          ? 0.7
          : (L.hung || []).includes(l)
            ? 0.34
            : l === L.mast2
              ? 1
              : 0.85;
// to their evening place at once
function breakPut(id) {
  const [x, z, yaw, steps, seat] = BREAK_EVE[id];
  jobPut(id, x, z, yaw, seat, 0);
  actorRun(id, steps, true);
}
// everybody to the table. `eat`: their hands do something
const BREAK_EATS = (s, side, i) => [["wait", 0.4 + hash(i * 3.7 + side) * 2], ["touch", 1, [s.x + (side ? -0.4 : 0.4), 0.84, s.z + (side ? -0.1 : 0.1)], [0, -1, 0], 0.7, 0.5, "pinch"], ["wait", 0.5], ["hold", 1, [-0.03, 0.42, 0.24], [0.2, 0.9, 0.2], [0, 0, -1], 0.6, 0.6], ["wait", 0.7], ["touch", 1, [s.x + (side ? -0.4 : 0.4), 0.84, s.z + (side ? -0.1 : 0.1)], [0, -1, 0], 0.7, 0.5, "pinch"], ["look", hash(i + side * 7) > 0.5 ? [39, 12, 0] : [BREAKT.x, 1.1, s.z + 1.2]], ["wait", 1 + hash(i * 1.9) * 2]]; // prettier-ignore
function breakSeatAll(eat = true) {
  for (const id in BREAK_SEATS) { const p = breakWho(id); if (!p) continue; const [side, i] = BREAK_SEATS[id], s = breakSeat(side, i); jobPut(id, s.x, s.z, s.yaw, s, 0); if (eat) actorRun(id, BREAK_EATS(s, side, i), true); } // prettier-ignore
  jobPut("toll", ...BREAKT.toll, null, 0);
  jobPut("hadek", ...BREAKT.hadek, null, 0);
}

// ---------- what begins ----------
function breakBegin() {
  stageFade(1, 2);
  const B = BREAKN, part = breakIs("part"); // prettier-ignore
  if (PLACE !== SCENES.place) sceneOpen();
  B.place = PLACE;
  if (part !== "dark" && !breakIs("out") && !ringWorn()) ringPut({ quiet: true });
  if (part === "dark") {
    B.lit = B.litTo = 1;
    breakSeatAll(false);
    return breakDark(breakIs("end"), true);
  }
  B.part = "eve";
  if (part === "eve") {
    B.lit = B.litTo = 1;
    hudLine(breakIs("ways") ? "The mast, the steam, her word, her chair" : "Ask who is with you, before supper");
    score("dread", 5);
    if (breakIs("out") && !ringWorn()) {
      // (a save from after the steam: your neck is bare, and they are eating)
      B.out = true;
      ((B.sup = "on"), (B.st = 99), (B.set = true), (B.w = { n: 0, ate: true, k: "none" }));
      breakSeatAll(true);
      if (breakWho("bett")) jobPut("bett", 3.2, 2.2, 0, null, 0);
      hudLine("Past the table, quietly. Your ship is on the quay");
      score("hunt", 3);
    }
    return;
  }
  breakFirst();
}
// ---------- your hands: things to be done by what you look at (sitting down too), and things that take a while ----------
// { say, at, near, cone, secs, can, tick(k, on), done, keep }: of all of them the one nearest the middle of your view is shown (stageAct)
function breakActs(...list) {
  const a = STAGE.act;
  if (a && a.breaks) (a.tick && a.tick(0, false), stageActStop());
  BREAKN.acts = list;
}
const breakActOff = o => { const B = BREAKN; B.acts = B.acts.filter(q => q !== o); if (STAGE.act && STAGE.act.breaks === o) (o.tick && o.tick(0, false), stageActStop()); }; // prettier-ignore
const breakActAdd = o => (BREAKN.acts.push(o), o);
const BREAK_Q = [0, 0, 0];
function breakActTick() {
  const now = STAGE.act, e = USE_CAM.eye; // prettier-ignore
  if ((now && !now.breaks) || TALK.on || BREAKN.busy || !e) return;
  if (now && (now.on || now.k > 0.02)) return;
  let best = null, least = 9; // prettier-ignore
  for (const o of BREAKN.acts) {
    if (o.can && !o.can()) continue;
    let off = 0.7;
    if (o.at) {
      const q = stageSpot(o.at, BREAK_Q), x = q[0] - e[0], y = q[1] - e[1], z = q[2] - e[2], l = len3(x, y, z); // prettier-ignore
      if (l > (o.near ?? 2)) continue;
      off = len2(turnTo(USE_CAM.yaw, Math.atan2(z, x)), Math.atan2(y, len2(x, z)) - USE_CAM.pitch);
      if (off > (o.cone ?? 0.5)) continue;
    }
    if (off < least) ((best = o), (least = off));
  }
  if (best === (now ? now.breaks : null)) return;
  if (now) stageActStop();
  if (!best) return;
  // (a key held in good time counts, but not the one that has just done something else)
  const fresh = BREAKN.t - (BREAKN.did ?? -9) > 0.8;
  const a = stageAct({ breaks: best, say: val(best.say), at: best.at, near: (best.near ?? 2) + 0.4, secs: val(best.secs), tick: best.tick, done: k => { if (!k) return; BREAKN.did = BREAKN.t; best.keep || breakActOff(best); best.done && best.done(); } }); // prettier-ignore
  if (fresh) a.up = true;
}
// something in the hall you can use. secs: you hold it, both hands at the thing, for so long; let go or walk off, and it is nothing
function breakUse(at, say, go, more = {}) {
  const u = { near: 1.8, ...more, at, say: () => (BREAKN.busy || TALK.on || (STAGE.act && STAGE.act.breaks) ? "" : val(say)), go: () => (val(more.secs) ? breakHaul(String(val(say)), [...val(at)], go, more) : go()) }; // prettier-ignore
  PLACE.uses.push(u);
  return u;
}
function breakHaul(say, p, go, more) {
  const B = BREAKN, secs = val(more.secs), x = BODY.x, z = BODY.z, b = (B.busy = { idle: 0, t: 0 }), d = more.wide ?? 0.12; // prettier-ignore
  const c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw), H = more.hands ? more.hands() : [[p[0] + s * d, p[1], p[2] - c * d], [p[0] - s * d, p[1], p[2] + c * d]]; // prettier-ignore
  [-1, 1].forEach((k, i) => handTouch(k, { at: H[i], n: more.n || [-c, 0, -s], form: more.form || "hook" }, 0.26));
  sfx("rattle", p, 0.6);
  const stop = done => { if (B.busy !== b) return; B.busy = null; breakN().arc.on = 0; handFree(-1), handFree(1); if (STAGE.act === a) stageActStop(); if (more.over) more.over(done); }; // prettier-ignore
  const a = stageAct({ say: say.split(/[.]/)[0], secs, done: k => (stop(!!k), k && go()), tick: (k, on) => {
    const dt = B.dt || 1 / 60;
    b.idle = on ? 0 : b.idle + dt;
    b.t += dt;
    if (on && more.each) more.each(dt, a.k);
    else breakN().arc.on = 0;
    if (b.idle > 0.45 || len2(BODY.x - x, BODY.z - z) > (more.roam || 0.8) || FIGHT.down) stop(false);
  } }); // prettier-ignore
  a.up = true; // (the press that began it counts)
}

// ---------- people on their feet ----------
// round her table one goes by the north end: the points from there to the open hall
const breakSide = (x, z) => (x > 50 && x < 52.6 && z <= -2.6 && z > -4.2 ? [[50.1, -4.4]] : x > 50.55 && x < 56.5 && z > -4 && z < 7.4 ? [...(z > -2.6 && x < 53 ? [[53.15, z]] : []), [53, -4.7], [48.8, -5]] : x > 49.6 && x <= 50.55 && z > -2.6 ? [[49.2, z]] : null); // prettier-ignore
function breakPath(x, z, X, Z) {
  const a = breakSide(x, z), b = breakSide(X, Z); // prettier-ignore
  if (a && b && ((x > 52.6 && X > 52.6) || len2(X - x, Z - z) < 1.6)) return [[X, Z]];
  const from = a ? a[a.length - 1] : [x, z], to = b ? b[b.length - 1] : [X, Z]; // prettier-ignore
  const all = [...(a || []), ...gatherRoad(...from, ...to), ...(b ? b.slice().reverse() : []), [X, Z]];
  return all.filter((q, i) => !i || len2(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > 0.08);
}
// somebody goes there on their own feet; then: more steps, then a call
function breakSend(id, X, Z, yaw = null, pace = 1.3, more = [], then = null, first = []) {
  const p = breakWho(id);
  if (!p || p.hidden) return null;
  for (const i of [0, 1]) armRest(p, i, 0.4);
  p.look_ = null;
  p.crouchWant = p.leanWant = 0;
  const f = p.sitting && p.seat ? seatFront(p, p.seat) : [p.x, 0, p.z];
  actorRun(id, [...first, ["stand"], ["walk", breakPath(f[0], f[2], X, Z), pace, yaw], ...more], false, then);
  return p;
}
// somebody far off whom you don't see, at a spot you don't see either: they are there already
function breakHop(id, x, z, floor = 0) {
  const p = breakWho(id);
  if (!p || p.hidden || stageSeen(p.head, 0.75) || stageSeen([x, floor + 1.4, z], 0.75) || len2(x - BODY.x, z - BODY.z) < 5)
    return false;
  jobPut(id, x, z, 0, null, floor);
  return true;
}
const breakAll = () => Object.keys(BREAK_SEATS).filter(id => breakWho(id) && !breakWho(id).hidden);
const breakPalm = (p, i) => (p.arms[i].touch ? p.arms[i].touch : p.pos);

// ---------- the switch: she lets you light the Whole ----------
const BREAK_SWITCH = { x: 47.2, y: 1.12, z: -4.9, d: [0.83, -0.557], l: 0.27 }; // (the hinge; the way to whoever stands at it; how long the bar is)
// the bar at k: 0 up, 1 thrown
function breakBar(k) {
  const S = BREAK_SWITCH, a = lerp(-0.95, 0.75, k), at = [S.x + S.d[0] * 0.09, S.y, S.z + S.d[1] * 0.09]; // prettier-ignore
  breakMat(breakN().bar, at, [a, Math.atan2(S.d[0], S.d[1]), 0]);
  const h = Math.cos(a) * S.l;
  BREAKN.grip = vset(BREAKN.grip || [0, 0, 0], at[0] + S.d[0] * h, at[1] - Math.sin(a) * S.l, at[2] + S.d[1] * h);
}
function breakFirst() {
  const B = BREAKN;
  B.lit = B.litTo = 0;
  B.litV = 1.4;
  B.dim = B.dimTo = 0.45;
  B.sw = { t: 0, n: 0, say: 0, k: 0 };
  breakBar(0);
  jobPut("toll", 48.35, -3.95, 2.6, null, 0);
  actorRun("toll", [
    ["look", [39, 14, 0]],
    ["wait", 2.2],
    ["look", "you"],
  ]);
  score("none", 0.2);
  hudLine("");
  breakActs({
    say: "Throw the switch", at: () => [B.grip[0], 1.3, B.grip[2]], near: 1.6, cone: 0.62, // (at the plate, not at the bar: that goes down out of your sight)
    secs: 6.6,
    can: () => B.sw && !B.sw.she && B.sw.t > 3,
    tick: (k, on) => {
      const S = B.sw;
      if (!S) return;
      if (on !== S.on) on ? handTouch(1, { at: () => B.grip, n: [-BREAK_SWITCH.d[0], 0, -BREAK_SWITCH.d[1]], form: "grip" }, 0.3) : handFree(1);
      S.on = on;
      // (it catches at every tooth: let go, and it stays at the last one)
      const n = Math.floor(k * 6 + 0.001);
      if (!on && STAGE.act) STAGE.act.k = Math.max(STAGE.act.k, S.n / 6);
      breakBar(Math.max(k, S.n / 6));
      if (n > S.n) breakDeck(n);
    },
    done: () => (handFree(1, 0.6), breakBar(1), breakLit("you")),
  }); // prettier-ignore
}
// one deck of her comes on
function breakDeck(n) {
  const B = BREAKN, y = 4.4 + n * 4.2; // prettier-ignore
  B.sw.n = n;
  B.litTo = n >= 6 ? 1 : (n - 0.25) / 6.2;
  B.dim = 0.12; // (all the current there is goes up there first)
  (sfx("folkheavy", [BREAK_SWITCH.x, 1, BREAK_SWITCH.z], 0.8), sfx("cellIn", BREAKN.grip, 0.7));
  sfx("lightsOn", [41, y, 0], 0.9);
  stageShake(0.05 + n * 0.02, 0.4);
  if (n === 3)
    (fxSparks([...B.grip], [BREAK_SWITCH.d[0], 0.8, BREAK_SWITCH.d[1]], 10),
      sfx("spark", B.grip, 0.6),
      breakTo("It does that. Don't let go of it.", "toll", 2));
  if (n === 1) for (const id in BREAK_EVE) { const p = breakWho(id); if (p && id !== "toll") personLook(p, [39, 14, 0]); } // prettier-ignore
  if (n === 5) breakTo("(Somewhere behind you somebody has stopped stirring.)", "", 2.2);
}
function breakSwitchTick(dt) {
  const B = BREAKN, S = B.sw; // prettier-ignore
  if (!S) return;
  S.t += dt;
  const say = [[0.8, "Ten chairs, I said to Nell. She said, they're benches."], [4.6, "Forty bunks up there, and not one lamp lit yet. I've waited for it."], [8.6, "You carried half of her in here. You do it. All the way down, it sticks."], [17, "Runner. The bar, there. I don't bite, tonight."]]; // prettier-ignore
  while (S.say < say.length && S.t > say[S.say][0]) { if (!S.n && !S.she) breakTo(say[S.say][1], "toll", 3.4); S.say++; } // prettier-ignore
  if (B.dimTo === 0.45 && S.n) B.dimTo = 0.45 + S.n * 0.05;
  // nobody does it: then she does
  if (
    !S.she &&
    !S.on &&
    ((S.idle = (S.idle || 0) + dt) > (S.n ? 14 : 27) || (S.t > 9 && len2(BODY.x - BREAK_SWITCH.x, BODY.z - BREAK_SWITCH.z) > 9))
  ) {
    S.she = 0.001;
    breakActs();
    breakTo("No? ...No. It ought to be me.", "toll", 2.6);
    const T = breakWho("toll");
    actorRun(
      "toll",
      [["walk", [[47.95, -5.15]], 1, 2.77]],
      false,
      () => ((S.go = true), armTouch(T, 1, o => vcopy(o, B.grip), [-0.83, 0, 0.55], 0.5, 0.7)),
    );
  } else if (S.on) S.idle = 0;
  if (S.go && (S.she += dt * (S.n >= 6 ? 0 : 1)) > 0.9) {
    S.she = 0.001;
    breakDeck(S.n + 1);
    breakBar(S.n / 6);
    if (S.n >= 6) (armRest(breakWho("toll"), 1, 0.8), breakLit("toll"));
  }
}
// all six: she waits until you look up at it
function breakLit(who) {
  const B = BREAKN;
  B.sw = null;
  breakActs();
  B.litTo = 1;
  breakSay("lit", who);
  (score("wonder", 2), scoreHit("reveal"));
  breakSay("part", "eve");
  const up = () => stageSeen([39, 13, 0], 0.75, 60);
  worldWhen(t => (t > 0.6 && up()) || t > 7, () => {
    breakTo("Forty windows. Look at her. Somebody look at her with me.", "toll", 3.5);
    stageTitle("The last night", "The Gather, twenty past nine", 4);
    worldAfter(4.2, () => {
      B.dimTo = 1;
      B.litV = 0;
      for (const id in BREAK_EVE) { const p = breakWho(id); if (p && id !== "toll") p.look_ = null; } // prettier-ignore
      const [x, z, yaw, steps] = BREAK_EVE.toll;
      if (!B.sup) breakSend("toll", x, z, yaw, 0.9, [], () => actorRun("toll", steps, true));
      hudLine("Ask who is with you, before supper");
      score("dread", 6);
      QUEST.on && saveNow();
    });
  }); // prettier-ignore
}

function breakUses() {
  const B = BREAKN, D = PLACE.doors, N = breakN(), eve = () => B.part === "eve" && B.sup !== "word" && !B.sw && !(B.ch && B.ch.c), at = [0, 0, 0], nowhere = [0, -50, 0]; // prettier-ignore
  for (const k of ["mess", "rack", "ammet", "lines", "toll", "mast"]) if (D[k]) doorUse(D[k]);
  D.mast.guard = () => (B.part === "eve" ? "It's locked. There's a crawlway out of Ammet's" : "");
  // people
  for (const id in BREAK_EVE) {
    if (!breakHere(id)) continue;
    breakUse(() => { const p = breakWho(id); return p && !p.hidden ? vset(at, p.pos[0], p.neck.p[1], p.pos[2]) && at.slice() : nowhere; }, () => (id === "toll" && B.part === "dark" && B.tollReady ? "Speak to her" : eve() && !B.out && !(B.hf && id === "hadek") && !(B.sup && B.w && ["said", "press", "come"].includes(B.w.k)) && !(B.ch && B.ch.sat && B.ch.i > 1) ? "Talk" : ""), () => (B.part === "dark" ? breakTollNow() : breakAsk(id)), { near: 2.2, name: () => breakSpeaker(id).name }); // prettier-ignore
  }
  // supper
  breakUse(
    [50.1, 0.6, 1.7],
    () => (eve() && !B.out && !B.crowd ? (B.sup ? "Sit down" : "Sit down to supper") : ""),
    breakSupper,
    { near: 2 },
  );
  // Ammet's: the cutter, the pin, the grate
  breakUse(
    [64.2, 1.1, -20.8],
    () => (eve() && !breakIs("cutter") ? "Take the long cutter" : ""),
    () => (
      breakSay("cutter"),
      (N.cutter.hidden = true),
      sfx("ironBack", null, 0.7),
      hudTell("Two arms long, and somebody has kept it sharp", 3)
    ),
  );
  breakUse(
    [60.4, 0.95, -20.1],
    () =>
      eve() && !breakIs("pin") && !isFrom("thief")
        ? isFrom("tinker")
          ? "File a pin"
          : breakIs("duct")
            ? "Take the pin out of the cup"
            : ""
        : "",
    () => (breakSay("pin"), sfx("needle", null, 0.6), hudTell("A pin, thin as a hair", 2.5)),
    { secs: () => (isFrom("tinker") ? 3 : 0) },
  );
  const grate = PLACE.L.grate3, open = PLACE.L.grate2; // prettier-ignore
  if (open) open.hidden = true;
  if (breakIs("grate")) grate.hidden = true;
  if (breakIs("cutter")) N.cutter.hidden = true;
  const knows = () =>
    breakIs("duct") ||
    breakIs("ways") ||
    fact("eye.saw") ||
    fact("eye.signal") === "rack" ||
    (typeof ringKnows === "function" && ringKnows("mast"));
  for (const z of [-8.2, -7.9]) breakUse([65, 0.7, z], () => (grate.hidden || B.part !== "eve" ? "" : knows() ? "Pull the grate off" : "It won't move"), () => (knows() ? ((grate.hidden = true), breakSay("grate"), sfx("ironBack", [65, 0.6, -8], 0.9), sfx("clank", [65, 0.2, -8.4], 0.6)) : sfx("rattle", [65, 0.6, -8], 0.7)), { near: 1.7 }); // prettier-ignore
  breakUse(
    [56.2, 1.1, 0.7],
    () => (eve() && D.mast.locked && breakAsked("hadek") === "yes" ? "Hadek's key" : ""),
    () => ((D.mast.locked = false), doorSet(D.mast, true), sfx("cellIn", null, 0.8)),
    { near: 1.8 },
  );
  // the mast's foot
  breakUse([60.75, 1.15, 0], () => (eve() && breakCuts() < 3 && !B.held ? (!breakIs("cutter") ? "This wants a cutter" : ["Cut the first strand", "Cut the second strand", "Cut the last strand"][breakCuts()]) : ""), () => (breakIs("cutter") ? breakCut() : sfx("ironHit", [61, 1, 0], 0.6)), { near: 1.9, wide: 0.09, form: "grip", secs: () => (breakIs("cutter") ? (breakIs("hadek.now") === "beside" ? 2.2 : 3.6) : 0), each: breakArc }); // prettier-ignore
  // the steam
  breakUse([61.7, 0.5, -29.4], () => (eve() && !B.out && ringOn() ? (breakIs("pin") || isFrom("thief") ? "Work the ring open, in the steam" : "Steam. She can't hear you here. It wants a thin pin") : ""), () => (breakIs("pin") || isFrom("thief") ? breakPin() : 0), { near: 2.2, hands: () => [() => breakThroat([0, 0, 0]), () => breakThroat([0, 0, 0])], form: "loose", secs: () => (breakIs("pin") || isFrom("thief") ? (isFrom("thief") ? 4 : 6) : 0), each: breakPinning }); // prettier-ignore
  // her room, her chair
  const room = () => (breakIs("key") || fact("folk.give.quill") ? "Quill's key" : isFrom("thief") ? "Pick the lock" : isFrom("tinker") ? "Lift the hinge pin" : ""); // prettier-ignore
  breakUse(
    [41.5, 1.1, 21.9],
    () => (eve() && !B.out && D.toll.locked && room() ? room() : ""),
    () => ((D.toll.locked = false), doorSet(D.toll, true), sfx("cellIn", null, 0.7)),
    { near: 1.9, secs: () => (room() === "Quill's key" ? 0 : 4) },
  );
  breakUse(
    [50.1, 0.9, 27.8],
    () => (eve() && !B.out && !D.toll.locked && !(B.ch && B.ch.c) ? "Sit down in her chair" : ""),
    breakChair,
    { near: 2.2 },
  );
  // the way out: who lies there, who holds the gate, the lock
  breakUse([28.6, 0.6, -2.2], () => (B.run && B.pin === "lies" ? "Lift it off" : ""), breakLift, {
    near: 2.6,
    wide: 0.32,
    secs: () => (isFrom("hauler") || fact("folk.give.jory") ? 1.4 : 2.6),
  });
  breakUse(() => { const p = B.holder && breakWho(B.holder); return p ? [p.pos[0] - 0.2, 1.2, p.pos[2]] : nowhere; }, () => (B.run && B.gateHeld && BODY.x < 20.3 ? `Pull ${B.holder === "jory" ? "Jory" : "Hadek"} through` : ""), breakPull, { near: 2.3, wide: 0.16, form: "grip", secs: 1.8, each: breakPulling, over: done => done || (breakWho(B.holder) && B.gateHeld && ((B.gateHeld = undefined), breakHoldGate())), hands: () => [() => breakPalm(breakWho(B.holder), 1), () => breakPalm(breakWho(B.holder), 0)] }); // prettier-ignore
  breakUse([-0.12, 1.25, -0.98], () => (B.part === "dark" && B.way === "alone" && BODY.x < 0 && !B.gone ? "Shut the lock" : ""), () => (doorSet(D.tail, false), (B.gone1 = true), worldAfter(1.6, breakAway)), { near: 2.1, secs: 0.8, form: "grip" }); // prettier-ignore
  breakUse(
    [0.3, 1.2, 0],
    () => (B.part === "eve" && !B.out ? "Your ship. Not yet, she'd ring for you" : ""),
    () => sfx("rattle", [0.3, 1.1, 0], 0.5),
    { near: 1.8 },
  );
}
const breakCuts = () => breakIs("cuts") || 0;
function breakAsk(id) {
  const p = breakWho(id);
  if (!p || TALK.on) return;
  delete SCENES.actors[id];
  if (!p.sitting) p.face = Math.atan2(BODY.z - p.z, BODY.x - p.x);
  personLook(p, "you");
  talkOpen(p, BREAK_ASKS[id](), () => {
    p.look_ = null;
    if (BREAKN.part === "eve" && p.sitting && BREAKN.sup) actorRun(id, BREAK_EATS(breakSeat(...BREAK_SEATS[id]), ...BREAK_SEATS[id]), true);
    else if (BREAKN.part === "eve") actorRun(id, [["wait", 1.2], ...(p.sitting ? [] : [["walk", [BREAKN.sup && id === "hadek" ? BREAKT.hadek.slice(0, 2) : BREAKN.sup && id === "toll" ? BREAKT.toll.slice(0, 2) : [BREAK_EVE[id][0], BREAK_EVE[id][1]]], 0.8, BREAK_EVE[id][2]]])], false, () => (BREAKN.sup && ["toll", "hadek"].includes(id) ? 0 : actorRun(id, BREAK_EVE[id][3], true))); // prettier-ignore
    if (breakYesses().length === 3 && breakTold("three"))
      worldAfter(1, () => hudTell("Three who would come. That is a crew", 3.5));
    if (QUEST.on) worldAfter(1, () => !TALK.on && saveNow());
  });
}

// ---------- the mast ----------
// ---------- the mast ----------
function breakArc(dt, k) {
  const N = breakN();
  N.arc.on = 0.5 + 0.7 * Math.random();
  if (Math.random() < dt * 14)
    (fxSparks([61.0, 0.9 + 0.4 * Math.random(), (Math.random() - 0.5) * 0.5], [-1, 0.6, (Math.random() - 0.5) * 2], 3),
      Math.random() < 0.4 && sfx("spark", [61, 1, 0], 0.5));
}
function breakCut() {
  const B = BREAKN, n = breakCuts() + 1, N = breakN(); // prettier-ignore
  breakSay("cuts", n);
  N.arc.on = 0;
  (sfx("takensnap", [61.5, 3, 0], 1), sfx("folkheavy", [61.5, 1, 0], 1), stageShake(0.3 + 0.2 * n, 1.4));
  PLACE.L.ringLamps.forEach((m, i) => (m.hidden = i < n * 3));
  if (n === 3) return breakMastDown();
  if (n === 1) {
    const deaf = !!fact("folk.give.oru") || !!fact("folk.give.lisk"); // prettier-ignore
    worldAfter(1.3, () =>
      breakTo(
        deaf
          ? "(Very far up, somebody has begun to sing. It is in your ring, in all the rings, and nothing else gets past it.)"
          : "That's my mast. ...Who is at my mast?",
        deaf ? "" : "toll",
        4,
      ),
    );
    if (!deaf && ringOn()) worldAfter(4.5, () => ringOn() && breakCuts() < 3 && ringRule({ id: "mast", secs: 55, line: "She counts. Cut", say: "Runner. Take your hands off it. I'll count, and I hate counting.", free: () => TALK.on || B.held || !!(B.hf && !B.hf.dead), spare: () => (ringCalm(), worldAfter(3, () => breakTo("I can't. Not twice in one night. I can't.", "toll"))) })); // prettier-ignore
    B.held = true;
    worldAfter(3.2, breakHadekComes);
    // (the others have felt it in their necks: they get up from wherever they are)
    worldAfter(2, () => breakCrowd("all"));
  }
  if (QUEST.on) worldAfter(0.6, saveNow);
}
// Hadek has heard the line go slack
function breakHadekComes() {
  const B = BREAKN, D = PLACE.doors.mast; // prettier-ignore
  D.locked = false;
  doorSet(D, true);
  const h0 = breakWho("hadek"), p = h0 && !h0.hidden ? h0 : null, yours = fact("folk.hadek") === "yours" || breakAsked("hadek") === "yes"; // prettier-ignore
  if (!p) return void (B.held = false);
  if (yours) breakSay("hadek.now", "beside");
  if (p.x < 54 || p.z > 5) breakHop("hadek", 55.7, -3.4);
  worldWhen(
    t => p.x > 55.2 || t > 14,
    () => stageNudge(p.head, 1.2),
  );
  breakSend("hadek", 55.4, 0.1, 0, 1.9, [["walk", [[57.8, 0.2], [59.4, 0.9]], 1.3, 0]], () => {
    if (yours) return (say(p, "Low. Brace on the shoe. I've got the weight, you've got the edge.", 3), breakBeside(p));
    talkOpen(p, breakHadekMast(), () => {
      const h = breakIs("hadek.now");
      if (h === "beside") breakBeside(p);
      else if (h === "aside") (actorRun("hadek", [["walk", [[58, 3.6]], 0.8, -1.2], ["look", [62, 2, 0]]]), (B.held = false));
      else breakFight(p);
    });
  }); // prettier-ignore
}
function breakBeside(p) {
  BREAKN.held = false;
  ringCalm();
  actorRun("hadek", [
    ["walk", [[60.5, 1.1]], 1, -0.35],
    ["set", "crouchWant", 0.35],
    ["touch", 1, [61.2, 1.15, 0.35], [1, 0, 0], 0.5, 0.7, "palm"],
    ["touch", 0, [61.2, 0.9, 0.5], [1, 0, 0], 0.5, 0.7, "palm"],
  ]);
}
// he stands in the way. He goes down on his knees, never further, unless you do that
function breakFight(p) {
  const B = BREAKN;
  score("fight", 0.6);
  B.hf = foeMake({ kind: "hauler", x: p.x, z: p.z, yaw: p.yaw, name: "Hadek" }, 0, p);
  B.hf.breakMine = true;
  foeWake(B.hf, false);
  hudLine("Hadek stands in the way");
}
{
  const fall = foeFall;
  foeFall = (f, ...a) => {
    if (!f.breakMine || f.dead) return fall(f, ...a);
    if (!f.breakDown) return breakKnees(f);
    if (time - f.breakDown < 0.9) return void (f.hp = 1); // (the blow that was already on its way does not count)
    breakSay("hadek.now", "dead");
    BREAKN.held = false;
    BREAKN.hf = null;
    breakActs();
    fall(f, ...a);
    (sfx("ironHit", f.p.pos, 1), score("grief", 2), hudLine("The mast"));
    worldAfter(1.4, () => breakTo("(It takes one more. After that nobody is counting.)", "", 4));
  };
}
// he is on his knees, and he talks to the floor. Your hand gets him up; another blow is the end of him; or you leave him and cut
function breakKnees(f) {
  if (f.dead || f.breakDown) return;
  f.breakDown = time;
  f.hp = 1;
  foeYield(f);
  score("dread", 2);
  hudLine("The mast");
  breakSay("hadek.now", "down");
  BREAKN.held = false;
  const p = f.p, on = () => breakOn() && BREAKN.hf === f && !f.dead; // prettier-ignore
  worldAfter(1.2, () => on() && breakTo("Go on, then. Cut it. I've been hit by better.", "hadek", 3));
  worldAfter(
    5,
    () => on() && breakTo("When it goes, there's a gate on the quay. It drops. Somebody has to be under it.", "hadek", 4),
  );
  worldAfter(11, () => on() && breakTo("Eighty-one. Sixty-four. Fifty-two. I know all of them, to the kilo.", "hadek", 4));
  breakActAdd({ say: "Give him your hand", at: () => [p.pos[0], 0.95, p.pos[2]], near: 2.2, secs: 1, can: () => on() && time - f.breakDown > 1.5, tick: (k, o) => { if (o !== f.breakHand) ((f.breakHand = o), o ? handTouch(-1, { at: () => breakPalm(p, 1), n: [Math.cos(BODY.yaw), -0.4, Math.sin(BODY.yaw)], form: "grip" }, 0.3) : handFree(-1)); }, done: () => { handFree(-1); breakSay("hadek.now", "up"); breakUnfoe(f); breakTo("I can always stand. That's all I've ever been able to do.", "hadek", 3); actorRun("hadek", [["wait", 0.6], ["walk", [[58, 3.4]], 0.6, -1.2], ["look", [62, 2, 0]]]); } }); // prettier-ignore
}
// a foe is one of the people again
function breakUnfoe(f) {
  const p = f.p, i = PEOPLE.indexOf(f.body); // prettier-ignore
  if (i >= 0) PEOPLE.splice(i, 1);
  FOES.list = FOES.list.filter(q => q !== f);
  f.gone = f.off = f.dead = true;
  for (const m of [f.tool, f.tool2, f.tip, f.plate]) if (m) m.hidden = true;
  if (!PEOPLE.includes(p)) PEOPLE.push(p);
  BREAKN.hf = null;
  p.crouchWant = p.leanWant = 0;
  p.look_ = null;
  delete SCENES.actors.hadek;
}
function breakMastDown() {
  ringCalm();
  breakSay("end", "all");
  worldAfter(0.8, () => breakPicture("all"));
}

// ---------- alone: the pin, the hall, the quay ----------
function breakPinning(dt, k) {
  if (Math.random() < dt * 3) sfx("needle", null, 0.35);
  const b = BREAKN.busy,
    n = Math.floor(k * 3);
  if (b && n > (b.n ?? -1))
    ((b.n = n),
      sfx("cellIn", null, 0.4),
      breakTo(["The first tooth.", "The second. It scratches you, and you don't mind.", "The third."][n] || "", "", 2));
}
function breakPin() {
  const B = BREAKN;
  ringOff("open");
  B.out = true;
  breakSay("out");
  sfx("cellFall", null, 0.6);
  hudTell(
    "It lies on the crate, open, and its lamp goes on blinking. As long as it is in the steam she'll think you are thinking",
    6,
  );
  hudLine("Past the table, quietly. Your ship is on the quay");
  score("hunt", 3);
  ((B.sup = "on"), (B.st = 99), (B.set = true), (B.w = { n: 0, ate: true, k: "none" })); // (they are at the table by now)
  breakSeatAll(true);
  if (breakWho("bett")) jobPut("bett", 3.2, 2.2, 0, null, 0);
  if (fact("folk.give.lisk")) worldAfter(3, () => breakLisk());
  if (QUEST.on) worldAfter(1, saveNow);
}
// Lisk sings (a hum, over and over, from where she is)
function breakLisk() {
  if (!breakOn() || BREAKN.gone) return;
  const p = breakWho("lisk");
  if (p && !p.hidden) sfx("folkhum", p.head ? [...p.head()] : p.pos, 1.2);
  worldAfter(6.2, breakLisk);
}
function breakSneak(dt) {
  const B = BREAKN;
  if (!B.out || B.part !== "eve" || TALK.on || B.toldAlone) return;
  const h = breakWho("hadek"), room = roomAt(BODY.x, BODY.y + 1, BODY.z); // prettier-ignore
  if (h && !h.hidden && room && room.name === "hall") {
    const d = len2(BODY.x - h.x, BODY.z - h.z), far = (BODY.low > 0.5 ? 7 : 15) * (fact("folk.give.lisk") ? 0.7 : 1) * (isFrom("thief") ? 0.75 : 1), sees = d < far && useSees([...h.head()], USE_CAM.eye); // prettier-ignore
    B.seen = clamp(B.seen + (sees ? dt * (d < 6 ? 1.6 : 0.8) : -dt * 0.4), 0, 1);
    personLook(h, B.seen > 0.35 ? "you" : [39, 8, 2]);
    if (B.seen >= 1 && !B.caught) {
      B.caught = true;
      const soft = breakIs("hadek.soft") || fact("folk.hadek") || breakWith("hadek") >= 1; // prettier-ignore
      hudLine(soft ? "Hadek has seen you. He looks at the scales" : "Hadek has seen you. Walk");
      if (soft) (personLook(h, [39, 20, 0]), (h.face = Math.atan2(-h.z, 39 - h.x)));
      else
        actorRun(
          "hadek",
          [
            [
              "walk",
              [
                [47, 9.2],
                [39, 11.6],
                [31, 8.6],
                [27.6, 1.6],
              ],
              1.25,
              0,
            ],
          ],
          false,
          () => (B.stopHe = true),
        );
    }
  }
  if (B.stopHe && h && BODY.x < 30 && len2(BODY.x - h.x, BODY.z - h.z) < 3.4) {
    B.stopHe = false;
    talkOpen(h, { start: "a", nodes: { a: { say: ["Where's your ring?", "...In the boiler room. Clever. She'll know in a minute."], opts: [["Then I've got a minute", "b"], breakFor("guard", "Report it. Slowly", "c"), ["Come with me", "d"]] }, b: { say: ["I should stop you. I'm a man at supper. I've been told to be a man at supper."], next: null }, c: { say: ["I'd have to find the form."], next: null }, d: { say: ["I'd only stand in your ship and hold something up. Go."], next: null } } }, () => (breakSay("hadek.soft"), hudLine("Your ship"), actorRun("hadek", [["walk", [[29, 0.2]], 0.7, 0]]))); // prettier-ignore
  }
  if (BODY.x < 15.5 && Math.abs(BODY.z) < 5.4 && !B.toldAlone) breakAloneRing();
}
// at the scales she misses you
function breakAloneRing() {
  const B = BREAKN;
  B.toldAlone = true;
  score("dread", 1);
  breakTo("Runner. You've left your ring in the steam. I can hear it boil.", "toll", 4);
  ringSound("count", 0.3);
  hudLine("The lock");
  worldAfter(5, () => breakOn() && breakPicture("alone"));
}
// ---------- supper: bread, and her word ----------
// B.sup: "" nobody sits yet · "on" they are at the table (you may sit, stand, go) · "word" it is said and kept
const BREAK_YOURS = { x: 50.1, z: 1.7 };
const breakSeated = () => !!(BODY.pose && BODY.pose.breakSeat);
// where you are: on the seat, or on your feet
const breakYou = () => (breakSeated() ? BODY.pose.breakSeat : BODY);
// down onto a seat, in your own time, and up again as soon as you want to go
function breakSit(x, z, yaw, side, eye = 1.2) {
  const e = bodyCam(1).eye, f = BODY.y, y = BODY.yaw + turnTo(BODY.yaw, yaw), leg = (t, a, h, b) => [t, a[0], f + h, a[1], b[0], f + SELF.ankle, b[1], 0], c = Math.cos(yaw), s = Math.sin(yaw), foot = [x + c * 0.3, z + s * 0.3], back = [x - c * 0.04, z - s * 0.04]; // prettier-ignore
  bodyPose([[0, e[0], e[1], e[2], BODY.yaw, BODY.pitch, 0], [0.8, side[0], f + 1.56, side[1], y, -0.2, 0], [1.5, x, f + 1.38, z, y, -0.3, 0], [2, x + c * 0.1, f + eye, z + s * 0.1, y, -0.1, 0], [1e6, x + c * 0.1, f + eye, z + s * 0.1, y, -0.1, 0]], null); // prettier-ignore
  BODY.pose.legs = [
    leg(0, [e[0], e[2]], 0.93, [e[0], e[2]]),
    leg(0.8, side, 0.92, side),
    leg(1.5, back, 0.62, foot),
    leg(2, back, 0.53, foot),
    leg(1e6, back, 0.53, foot),
  ];
  BODY.pose.breakSeat = { x, z, yaw, side };
  sfx("cloth", null, 0.7);
}
function breakRise() {
  const p = BODY.pose,
    S = p && p.breakSeat;
  if (!S) return;
  const e = bodyCam(1).eye, y = BODY.yaw, f = BODY.y, w = BODY.pitch; // prettier-ignore
  sfx("cloth", null, 0.7);
  bodyPose(
    [
      [0, e[0], e[1], e[2], y, w, 0],
      [0.45, S.x, f + 1.4, S.z, y, w, 0],
      [0.95, S.side[0], f + WALK.eye, S.side[1], y, w, 0],
    ],
    null,
  );
  BODY.pose.legs = [
    [0, S.x, f + 0.53, S.z, S.x + Math.cos(S.yaw) * 0.3, f + SELF.ankle, S.z + Math.sin(S.yaw) * 0.3, 0],
    [0.45, S.x, f + 0.7, S.z, S.x, f + SELF.ankle, S.z, 0],
    [0.95, S.side[0], f + 0.92, S.side[1], S.side[0], f + SELF.ankle, S.side[1], 0],
  ];
}
// you sit down: that is what they have been waiting for
function breakSupper() {
  const B = BREAKN;
  breakSit(BREAK_YOURS.x, BREAK_YOURS.z, 0, [49.45, 1.7]);
  if (B.sup) return;
  B.sup = "on";
  B.st = 0;
  B.w = { n: 0 };
  hudLine("");
  score("warm", 3);
  breakTo("Nell. Nell, sit. It's soup, it can't get any thicker.", "toll", 3);
  sfx("knock", [51.1, 0.8, -2], 0.8);
  breakTable();
}
// everybody comes to her table and sits down
function breakTable() {
  for (const id in BREAK_SEATS) {
    const [side, i] = BREAK_SEATS[id], s = breakSeat(side, i), p = breakWho(id); // prettier-ignore
    if (!p || p.hidden || (p.sitting && p.seat && Math.abs(p.seat.z - s.z) < 0.1)) { if (p && !p.hidden) actorRun(id, BREAK_EATS(s, side, i), true); continue; } // prettier-ignore
    if (len2(p.x - s.x, p.z - s.z) > 11) breakHop(id, ...(side ? [54.4 + (i % 3) * 0.7, -5.4 - i * 0.5] : [46.1, 7.1 - i * 0.7]));
    const f = seatFront(p, s);
    breakSend(id, f[0], f[2], s.yaw, id === "nell" ? 1.9 : 1.5, [["sit", s]], () => actorRun(id, BREAK_EATS(s, side, i), true));
  }
  breakSend("toll", ...BREAKT.toll, 1.1, [["look", [51, 1, 2]]]);
}
// is that one in their place?
const breakSits = id => { const p = breakWho(id); return !!p && !p.hidden && p.sitting && p.sit >= 1 && p.x > 49; }; // prettier-ignore

// a point before you: so far ahead, to the right, up from your eyes
const breakBefore = (a, r, u, o = [0, 0, 0]) => { const e = CAMERA.eye, c = Math.cos(BODY.yaw), s = Math.sin(BODY.yaw); return vset(o, e[0] + c * a - s * r, e[1] + u, e[2] + s * a + c * r); }; // prettier-ignore

// ---- the bread goes round: from hand to hand, and one of the hands is yours ----
const BREAK_ROUND = ["nell", "sethe", "you", "bett", "breakb", "breaka", "jory", "ammet", "quill", "lisk", "oru"];
function breakBread() {
  const B = BREAKN;
  B.br = {
    list: BREAK_ROUND.filter(id => id === "you" || breakSits(id)),
    i: 0,
    t: 0,
    k: "has",
    a: [51, 0.8, -0.6],
    p: [51, 0.8, -0.6],
    torn: 0,
  };
  breakTo("Bread. One loaf. It goes round, and it comes back to me as a crust, or I count hands.", "nell", 3.6);
  breakN().loaf.hidden = false;
}
const breakLoafAt = (id, o) => { const p = breakWho(id), a = p.arms[1].touch; return vset(o, a[0], a[1] + 0.03, a[2]); }; // prettier-ignore
function breakBreadTick(dt) {
  const B = BREAKN, R = B.br, N = breakN(); // prettier-ignore
  if (!R || R.k === "done") return;
  R.t += dt;
  const id = R.list[R.i], next = R.list[R.i + 1], p = id !== "you" && breakWho(id), q = next && next !== "you" ? breakWho(next) : null; // prettier-ignore
  const spot = (a, b) => { const z = a[1] + clamp(b[1] - a[1], -0.62, 0.62) * (Math.abs(b[1] - a[1]) > 1.1 ? 1 : 0.5); return [51.1 + clamp(((a[0] + b[0]) / 2 - 51.1) * 0.62, -0.62, 0.62), 0.95, z]; }; // prettier-ignore
  const seatOf = w => (w === "you" ? [BREAK_YOURS.x, BREAK_YOURS.z] : [breakWho(w).x, breakWho(w).z]);
  const lay = (v, turn = 0.4) => { for (const m of [N.loaf, N.loaf2]) (m.hidden = (m === N.loaf2) !== R.i > 4), breakMat(m, v, [0, turn, 0]); }; // prettier-ignore
  const go = k => ((R.k = k), (R.t = 0));
  const ease = (to, r = 9) => { for (let i = 0; i < 3; i++) R.p[i] += (to[i] - R.p[i]) * Math.min(1, dt * r); }; // prettier-ignore
  if (id === "you") {
    if (R.k === "mine") return breakBreadMine(dt);
    // it is held out to you, over the table
    const from = breakWho(R.list[R.i - 1]);
    const far = from && Math.abs(from.z - BREAK_YOURS.z) > 1.7;
    if (from && !(R.off > 0) && !(far && R.t > 0.7)) ease(breakLoafAt(R.list[R.i - 1], BREAK_Q));
    else ease([50.72, 0.82, far && !R.off ? 1.35 : 1.75], 4); // (nobody sits between you: it is slid along the table)
    lay(R.p);
    if (!R.act) {
      R.act = breakActAdd({ say: "Take the bread", at: () => R.p, near: 1.75, cone: 0.7, secs: 0.35, tick: (k, on) => { if (on && !R.reach) ((R.reach = true), handTouch(1, { at: () => R.p, n: [0.9, -0.2, 0], form: "take" }, 0.3)); if (!on && R.reach) ((R.reach = false), handFree(1)); }, done: () => { R.reach = false; go("mine"); R.off = 0; if (from) armLap(from, 1, 0.7); R.from = BODY.pose ? 1 : 0; handTouch(1, { at: () => breakBefore(0.44, 0, -0.33, R.hold || (R.hold = [0, 0, 0])), n: [0, 1, 0], still: [0.9, -0.35, 0.1], form: "offer" }, 0.45); sfx("cloth", null, 0.4); breakTo("(It is warm. It's heavier than it looks.)", "", 2.2); } }); // prettier-ignore
      personLook(from, "you");
      say(from, from === breakWho("nell") ? "Take a piece. Pass it on. No speeches." : "Here.", 2.4);
    }
    if (R.t > 8 && !R.off)
      ((R.off = 1), from && (armLap(from, 1, 0.8), (from.look_ = null)), breakTo("(It is put down in front of you.)", "", 2));
    if (R.t > 13) return (breakActOff(R.act), breakSay("bread", "left"), breakBreadOn("bett", "Well, it won't walk by itself."));
    return;
  }
  if (!p || !p.sitting) return void (next ? (R.i++, go("has")) : ((R.k = "done"), breakBreadEnd()));
  if (R.k === "has") {
    // a piece torn off, with both hands, close to them
    if (!R.held) { R.held = true; delete SCENES.actors[id]; armHold(p, 1, [-0.07, 0.17, 0.3], [0.6, 0.2, 0.7], [0, 1, 0.2], 0.5, 0.5); armHold(p, 0, [0.09, 0.2, 0.3], [-0.6, 0.2, 0.7], [0, -1, 0.2], 0.5, 0.6); personLook(p, () => R.p); } // prettier-ignore
    ease(breakLoafAt(id, BREAK_Q), R.t < 0.5 ? 6 : 14);
    if (R.t > 0.75 && R.was < 0.75)
      (armHold(p, 0, [0.16, 0.24, 0.27], [-0.5, 0.4, 0.7], [0, -1, 0.2], 0.25, 0.7), sfx("cloth", R.p, 0.25));
    R.was = R.t;
    lay(R.p, 0.4 + p.yaw);
    if (R.t > 1.25) {
      R.held = false;
      if (!next) return void ((R.k = "done"), breakBreadEnd());
      R.m = spot([p.x, p.z], seatOf(next));
      (armTouch(p, 1, R.m, [0, 1, 0], 0.55, 0.4), armLap(p, 0, 0.8));
      personLook(p, next === "you" ? "you" : q.head);
      if (q)
        (delete SCENES.actors[next],
          personLook(q, () => R.p),
          armTouch(q, 1, [R.m[0] + (q.x - R.m[0]) * 0.12, R.m[1], R.m[2] + Math.sign(q.z - R.m[2]) * 0.05], [0, 1, 0], 0.7, 0.4));
      go(next === "you" ? "give" : "give");
      if (next === "you") (R.i++, go("offer"));
    }
    return;
  }
  // from palm to palm
  const a = breakLoafAt(id, [0, 0, 0]);
  if (q && R.t > 0.6) { const b = breakLoafAt(next, BREAK_Q), k = smooth(clamp((R.t - 0.6) / 0.35, 0, 1)); for (let i = 0; i < 3; i++) a[i] = lerp(a[i], b[i], k); } // prettier-ignore
  ease(a, 16);
  lay(R.p, 0.4 + p.yaw);
  if (R.t > 1.05) {
    const [side, i] = BREAK_SEATS[id];
    p.look_ = null;
    armLap(p, 1, 0.7);
    actorRun(
      id,
      [
        ["wait", 0.6],
        ["hold", 0, [0.03, 0.42, 0.24], [-0.2, 0.9, 0.2], [0, 0, -1], 0.6, 0.6],
        ["wait", 0.5],
        ["lap", 0, 0.6],
      ],
      false,
      () => actorRun(id, BREAK_EATS(breakSeat(side, i), side, i), true),
    );
    R.i++;
    go("has");
  }
}
// it is in your hand
function breakBreadMine(dt) {
  const B = BREAKN, R = B.br, N = breakN(), h = HANDS.arms[1].last, bett = breakWho("bett"); // prettier-ignore
  if (h && h.f && h.f.p)
    for (let i = 0; i < 3; i++) R.p[i] += (h.f.p[i] + (i === 1 ? 0.045 : 0) - R.p[i]) * Math.min(1, R.t > 0.6 ? 1 : dt * 12);
  for (const m of [N.loaf, N.loaf2]) ((m.hidden = (m === N.loaf2) !== R.torn > 0), breakMat(m, R.p, [0, BODY.yaw * -1 + 0.5, 0]));
  if (!R.a1) {
    R.a1 = breakActAdd({ say: "Tear a piece off", secs: 0.8, can: () => !R.torn && R.t > 0.7, tick: (k, on) => { if (on !== R.l) ((R.l = on), on ? handTouch(-1, { at: () => [R.p[0], R.p[1] + 0.05, R.p[2]], n: [0, -1, 0], form: "grip" }, 0.25) : handFree(-1)); }, done: () => { R.torn = 1; R.l = false; sfx("cloth", null, 0.5); handTouch(-1, { at: () => breakBefore(0.27, -0.04, -0.14, R.bite || (R.bite = [0, 0, 0])), n: [0, 0, 1], still: [0.4, 0.5, 0.7], form: "grip" }, 0.5); worldAfter(1.2, () => handFree(-1, 0.6)); breakTo("(It tastes of tin, and salt, and of somebody getting up early.)", "", 3); } }); // prettier-ignore
    R.a2 = breakActAdd({ say: () => "Pass it on to " + breakSpeaker("bett").name, at: () => (bett ? bett.head() : [50, 1, 3]), near: 2.6, cone: 0.6, secs: 0.3, can: () => R.t > 1 && breakSits("bett"), done: () => breakBreadGive(R.torn ? "passed" : "whole") }); // prettier-ignore
  }
  if (R.t > 5 && !R.asked && bett)
    ((R.asked = true), personLook(bett, "you"), say(bett, "Is it going round, or have you married it?", 2.4));
  if (R.t > 17 && breakSits("bett") && len2(breakYou().x - bett.x, breakYou().z - bett.z) < 2.4)
    return (say(bett, "Give.", 1.2), breakBreadGive(R.torn ? "passed" : "whole"));
  if (len2(breakYou().x - 51, breakYou().z - 2) > 6.5 || R.t > 45) {
    (breakActOff(R.a1), breakActOff(R.a2), handFree(1), handFree(-1));
    N.loaf.hidden = N.loaf2.hidden = true;
    R.k = "done";
    breakSay("bread", "kept");
    breakTo("You've still got the bread. ...No, go on. Take it. Somebody take a loaf for once.", "nell", 3.4);
    breakBreadEnd();
  }
}
function breakBreadGive(how) {
  const R = BREAKN.br, p = breakWho("bett"); // prettier-ignore
  (breakActOff(R.a1), breakActOff(R.a2));
  breakSay("bread", how);
  handTouch(1, { at: [50.62, 0.98, 2.55], n: [0, 0, 1], form: "offer" }, 0.4);
  delete SCENES.actors.bett;
  personLook(p, () => R.p);
  armTouch(p, 1, [50.6, 0.96, 2.62], [0, 1, 0], 0.5, 0.4);
  worldAfter(
    0.6,
    () => (handFree(1, 0.5), breakBreadOn("bett", how === "passed" ? "Ta." : "You've not had any. ...No? More for the far end.")),
  );
}
// it goes on from that one
function breakBreadOn(id, words) {
  const R = BREAKN.br, i = R.list.indexOf(id); // prettier-ignore
  (breakActOff(R.act), handFree(-1));
  if (i < 0 || !breakSits(id)) return ((R.k = "done"), (breakN().loaf.hidden = breakN().loaf2.hidden = true), breakBreadEnd());
  Object.assign(R, { i, k: "has", t: 0, held: false });
  say(breakWho(id), words, 2.2);
}
function breakBreadEnd() {
  const B = BREAKN;
  B.w.ate = true;
}

// ---- her word: said out loud, and then held to ----
const BREAK_AGAIN = { guard: ["You gave an order. You're standing under it", "I'm not in uniform. ...No. You're right, it doesn't make it lighter, does it?"], choir: ["Say it again. All of us will say it with you", "Don't. Not all at once. I've heard forty people say one thing all at once."], fallen: ["I come from people who said it, and didn't", "I'm looking at you. You're not the worst that could come of it."], tinker: ["A lock that's never opened is only a wall", "I had a very good lock-maker. She said that too, once, and then she didn't say it again."], thief: ["You owe us that one. Pay it", "I've never in my life owed anybody. ...No. That isn't true, is it?"], hauler: ["You set it down where you said you'd set it down", "Forty years I've told people that. Forty years."] }; // prettier-ignore
const breakTollHead = () => breakWho("toll").head();
const breakNearTable = () => len2(BODY.x - 51, BODY.z - 1) < 7.5;
function breakWordTick(dt) {
  const B = BREAKN, w = B.w, T = breakWho("toll"); // prettier-ignore
  if (!w || !T || TALK.on) return;
  w.t = (w.t || 0) + dt;
  const go = k => ((w.k = k), (w.t = 0));
  if (!w.k) {
    // (the bread has been past you, or it never came)
    const R = B.br, past = R && (R.k === "done" || R.i > R.list.indexOf("you")); // prettier-ignore
    if (!R && B.st > 7 && ["nell", "bett"].every(breakSits)) breakBread();
    if (!R && B.st > 26) { if (["nell", "bett"].some(id => !breakSits(id))) (w.ate = true); else breakBread(); } // prettier-ignore
    if ((past || w.ate) && breakNearTable()) go("eat");
    return;
  }
  const away = !breakNearTable();
  if (w.k === "eat") {
    if (w.t > 2 && !w.a) ((w.a = 1), personLook(T, [51, 0.9, 2]), breakTo("I had a speech. It was about ships. Eat.", "toll", 3));
    if (w.t > 6.5 && w.a === 1) ((w.a = 2), personLook(T, "you"), breakTo(breakSeated() ? "You're looking at me over that spoon as if it were a wall. Say it." : "You're standing there as if it were a door. Say it.", "toll", 3.4), hudLine("Her word, or eat and go another way"), (w.act = breakActAdd({ say: "Hold her to her word", at: breakTollHead, near: 7.5, cone: 0.4, secs: 0.5, done: () => (go("said"), (w.a = 0)) }))); // prettier-ignore
    return;
  }
  if (away && ["said", "press", "come"].includes(w.k)) return breakWordLapse("Let them sit. It's getting cold.");
  if (w.k === "said") {
    const L = [[0, "", "When she is whole, nobody aboard her wears a ring. You said that."], [3.2, "toll", "...I did say that."], [6.2, "toll", "Not tonight, though. There's the hinge on the third hatch. There's always one more thing, and then."]]; // prettier-ignore
    if (w.a < 3 && w.t > L[w.a][0])
      (breakTo(L[w.a][2], L[w.a][1], 3),
        w.a++ === 0 &&
          (score("dread", 2),
          hudLine(""),
          breakAll().forEach(
            id => (
              delete SCENES.actors[id],
              personLook(breakWho(id), breakWho("toll").head),
              armLap(breakWho(id), 0, 0.8),
              armLap(breakWho(id), 1, 0.8)
            ),
          )));
    if (w.a === 3 && w.t > 9.2) {
      go("press");
      w.calm = 0;
      w.up = [];
      w.see = {};
      hudTell(
        breakYesses().some(id => BREAK_STAND[id])
          ? "Nobody eats. Look at them"
          : "Nobody eats. She is looking past you, at her ship",
        4,
      );
      const g = Object.keys(BREAK_AGAIN).find(isFrom), A = BREAK_AGAIN[g] || ["Say it to her again", "You said it quieter, that time. That's worse."]; // prettier-ignore
      breakActAdd((w.again = { say: A[0], at: breakTollHead, near: 7.5, cone: 0.32, secs: 0.6, can: () => w.k === "press" && w.t > 3 && w.calm <= 0, done: () => breakPress("again", A[1], "toll") })); // prettier-ignore
      if (fact("folk.word")) breakActAdd((w.lab = { say: "Lay the label on the table", at: [50.78, 0.8, 1.7], near: 1.6, cone: 0.6, secs: 0.5, can: () => w.k === "press" && w.calm <= 0, tick: (k, on) => { if (on !== w.lh) ((w.lh = on), on ? handTouch(1, { at: [50.74, 0.79, 1.72], n: [0, -1, 0], form: "flat" }, 0.3) : handFree(1, 0.5)); }, done: () => { w.lh = false; handFree(1, 0.8); breakN().label.hidden = false; breakMat(breakN().label, [50.78, 0.79, 1.72], [0, 1.2, 0]); breakPress("label", "That's a label. I write labels on things so that I needn't remember them. ...No, leave it. I can read it from here.", "toll"); } })); // prettier-ignore
    }
    return;
  }
  if (w.k === "press") {
    w.calm -= dt;
    if (w.calm <= 0) {
      // whoever you look at, and who is with you, gets up
      for (const id of breakYesses()) {
        const p = BREAK_STAND[id] && breakWho(id);
        if (!p || p.hidden || w.up.includes(id) || w.up.length > 2) continue;
        w.see[id] = stageSeen(p.head, 0.2, 9) ? (w.see[id] || 0) + dt : 0;
        if (w.see[id] > 0.6) { w.up.push(id); breakStand(id); const n = w.up.length; breakPress("up" + n, n === 1 ? "Sit down. You're not in this." : n === 2 ? "And you. Is it all of you?" : "Yes. I can see you. I can see all of you.", "toll", 4.6); return; } // prettier-ignore
      }
      w.look = !w.bare && stageSeen([39, 13, 0], 0.5, 60) ? (w.look || 0) + dt : 0;
      if (w.look > 0.9) { w.bare = 1; for (const id of breakAll()) personLook(breakWho(id), [39, 14, 0]); personLook(T, [39, 14, 0]); breakTo("(You look at her, all the way up. One after the other they turn and look. There is nothing missing.)", "", 3.4); breakPress("bare", "Don't. If there's nothing missing, then it's finished, and if it's finished... What do you all want with me, when it's finished?", "toll", 3.8); return; } // prettier-ignore
    }
    if (w.n >= 2 && w.calm < -1.5) return (go("come"), breakTollComes());
    if (w.t > 42) return breakWordLapse("There. You see? It keeps. Eat.");
    return;
  }
  if (w.k === "come") {
    if (w.here && !w.hand && w.t > w.here + 14) {
      // you do nothing: whoever stood up does it for you
      const id = w.up[0], p = id && breakWho(id); // prettier-ignore
      if (!p) return breakWordLapse("No. I thought so. Eat, all of you.");
      breakActOff(w.act2);
      w.hand = 1;
      breakTo("(Somebody takes her by the wrist, quite gently, and lays her hand on your ring.)", "", 3);
      breakTollHand(1);
      worldAfter(2.4, breakWordKept);
    }
  }
}
// something you put before her. It counts; two of them, and she gets up
function breakPress(key, words, who, after = 0.4) {
  const w = BREAKN.w;
  if (key === "again") (breakTo(`(${val(w.again.say)}.)`, "", 2), (after = 2.4));
  w[key] = 1;
  w.n++;
  w.t = 0;
  w.calm = after + 3.4;
  worldAfter(after, () => w === BREAKN.w && w.k === "press" && (personLook(breakWho("toll"), "you"), breakTo(words, who, 3.2)));
}
// one of them gets up, and says it
function breakStand(id) {
  const p = breakWho(id);
  delete SCENES.actors[id];
  personStand(p);
  personLook(p, breakWho("toll").head);
  (sfx("cloth", p.pos, 0.8), sfx("ironHit", p.pos, 0.25));
  worldAfter(0.7, () => breakTo(BREAK_STAND[id][0], id, 3.6));
}
// she comes round the table to where you are, to put you back in your place
function breakTollComes() {
  const B = BREAKN, w = B.w, T = breakWho("toll"), h = breakWho("hadek"); // prettier-ignore
  w.act = w.again = w.lab = null;
  breakActs();
  breakTo("Hadek. Tell them to sit down.", "toll", 2.6);
  personLook(T, h ? h.head : null);
  if (h && breakIs("hadek.now") !== "dead") {
    delete SCENES.actors.hadek;
    worldAfter(
      3,
      () => (
        personLook(h, T.head),
        armHold(h, 0, [0.06, 0.02, 0.27], [-0.8, 0, 0.6], [0, 1, 0], 0.6, 0.5),
        armHold(h, 1, [-0.06, 0.05, 0.27], [0.8, 0, 0.6], [0, -1, 0], 0.6, 0.6),
        breakTo("(He takes his gloves off. He puts them on the table, one beside the other.)", "", 3)
      ),
    );
    worldAfter(6.2, () => (breakTo("No, Orsa.", "hadek", 2.4), score("grief", 2), armRest(h, 0, 0.8), armRest(h, 1, 0.8)));
  } else worldAfter(3, () => breakTo("(Nobody tells anybody anything.)", "", 2.4));
  worldAfter(8.6, () => {
    if (w !== B.w || w.k !== "come") return;
    const at = () => { if (breakSeated()) return [49.42, 1.14]; const a = Math.atan2(T.z - breakYou().z, T.x - breakYou().x); return [breakYou().x + Math.cos(a) * 0.82, breakYou().z + Math.sin(a) * 0.82]; }, q = at(); // prettier-ignore
    breakTo("Then I'll do it. You. Sit down. You too.", "toll", 2.4);
    breakSend("toll", q[0], q[1], null, 1.05, [], () => {
      if (w !== B.w || w.k !== "come") return;
      T.face = Math.atan2(breakYou().z - T.z, breakYou().x - T.x);
      personLook(T, "you");
      w.here = w.t;
      breakTo("...Why aren't you sitting?", "toll", 2.4);
      if (breakSeated()) breakTo("...Why aren't you afraid?", "toll", 2.4);
      w.act2 = breakActAdd({ say: "Lay her hand on your ring", at: () => { const t = breakTollHead(); return [t[0], t[1] - 0.25, t[2]]; }, near: 2.4, cone: 0.7, secs: 1.5, tick: (k, on) => { if (on !== w.gr) ((w.gr = on), on ? handTouch(-1, { at: () => breakPalm(T, 1), n: [0.6, 0, -0.6], form: "grip" }, 0.3) : handFree(-1, 0.5)); if (on || k > 0) breakTollHand(k); }, done: () => { w.hand = 1; w.gr = false; breakTollHand(1); worldAfter(1.4, () => handFree(-1, 0.8)); breakWordKept(); } }); // prettier-ignore
      hudTell(breakSeated() ? "She stands behind you with her hands hanging" : "She stands before you with her hands hanging", 3);
    }); // prettier-ignore
  });
}
// your throat, as others see it
const breakThroat = (o = [0, 0, 0]) => { const e = CAMERA.eye, y = BODY.yaw; return vset(o, e[0] + Math.cos(y) * 0.1, e[1] - 0.2, e[2] + Math.sin(y) * 0.1); }; // prettier-ignore
// her right hand: k of the way from her side to your ring
function breakTollHand(k) {
  const T = breakWho("toll"), w = BREAKN.w; // prettier-ignore
  w.hk = k;
  if (w.arm) return;
  w.arm = true;
  const from = [T.x + Math.cos(T.yaw) * 0.3, 0.95, T.z + Math.sin(T.yaw) * 0.3];
  armTouch(T, 1, o => { const q = breakThroat(), d = [q[0] - T.x, q[2] - T.z], l = len2(...d) || 1, s = smooth(clamp(BREAKN.w.hk || 0, 0, 1)); return vset(o, lerp(from[0], q[0] - (d[0] / l) * 0.03, s), lerp(from[1], q[1], s), lerp(from[2], q[2] - (d[1] / l) * 0.03, s)); }, [Math.cos(T.yaw), 0, Math.sin(T.yaw)], 0.4, 0.3); // prettier-ignore
}
function breakWordLapse(words) {
  const B = BREAKN, w = B.w, T = breakWho("toll"); // prettier-ignore
  breakActs();
  breakTo(words, "toll", 3);
  for (const id of w.up || []) { const p = breakWho(id); if (p) { const [side, i] = BREAK_SEATS[id], s = breakSeat(side, i); actorRun(id, [["wait", 1], ["sit", s]], false, () => actorRun(id, BREAK_EATS(s, side, i), true)); } } // prettier-ignore
  for (const id of breakAll())
    if (!(w.up || []).includes(id)) actorRun(id, BREAK_EATS(breakSeat(...BREAK_SEATS[id]), ...BREAK_SEATS[id]), true);
  if (len2(T.x - BREAKT.toll[0], T.z - BREAKT.toll[1]) > 0.6 || T.arms[1].kind === "world") breakSend("toll", ...BREAKT.toll, 1);
  score("warm", 4);
  // (it can be said again)
  B.w = { n: 0, ate: true, k: "eat", t: -9, a: 1 };
}
function breakWordKept() {
  const B = BREAKN;
  if (B.sup === "word") return;
  B.sup = "word";
  breakActs();
  breakSay("end", "word");
  breakTo("Well. To the letter, then. I never kept anything any other way.", "toll", 4);
  worldAfter(3.6, () => breakPicture("word"));
}
function breakSupperTick(dt) {
  const B = BREAKN;
  if (B.sup !== "on" || B.part !== "eve") return;
  B.st += dt;
  breakBreadTick(dt);
  breakWordTick(dt);
  // whoever could not get to their place while you looked is there when you look elsewhere
  if (B.st > 24 && !B.set) { B.set = true; for (const id of breakAll()) if (!breakSits(id) && !(B.w.up || []).includes(id)) { const s = breakSeat(...BREAK_SEATS[id]), p = breakWho(id); if (!stageSeen(p.head, 0.75) && !stageSeen([s.x, 1, s.z], 0.75)) (jobPut(id, s.x, s.z, s.yaw, s, 0), actorRun(id, BREAK_EATS(s, ...BREAK_SEATS[id]), true)); else B.set = B.st > 60; } } // prettier-ignore
}

// ---------- the chair: you hear them all, and it is in your hand ----------
function breakChair() {
  const B = BREAKN;
  breakSit(50.1, 27.98, Math.PI / 2, [49.35, 27.5], 1.22);
  B.ch ||= { t: 0, i: 0 };
  B.ch.sat = true;
  hudLine("");
  score("dread", 2);
  if (B.ch.called) return;
  B.ch.called = true;
  breakN().fork.hidden = false;
  breakTo("It's still warm.", "", 2);
  breakCrowd("chair");
}
// [seconds, what]: while you sit there
const BREAK_CHAIR = [
  [
    2.4,
    () =>
      breakTo(
        "Then you hear them. Turn your head, and there they are. It's like putting your ear to a wall, and it's a house.",
        "",
        4.4,
      ),
  ],
  [6, () => { for (const [id, x, z] of [["toll", 41, 23.7], ["hadek", 40.4, 21.2]]) if (!breakHop(id, x, z)) { const p = breakWho(id); if (p && len2(p.x - 41, p.z - 23) > 14) breakHop(id, 41, 18.6); } doorSet(PLACE.doors.toll, true); breakSend("hadek", 47.4, 28.2, 0, 1.4); breakSend("toll", 49.8, 31.2, -1.55, 1.3); }], // prettier-ignore
  [11, () => breakNearHadek() && breakTo("Whoever sits there, I work for. That's the whole trouble with me.", "hadek", 4)],
  [17, () => breakTo("No, stay. You look as I did. Straight up, with your feet together.", "toll", 3.4)],
  [
    21.5,
    () =>
      breakTo(
        "You hear them, don't you? That's Lisk, high up. That scratching is Oru. They never stop. Not when they sleep.",
        "toll",
        4,
      ),
  ],
  [26.5, () => breakTo("And there's one missing. I've always known there was one missing.", "toll", 3.2)],
  [
    30,
    () => (
      breakTo(
        "(She has it in her coat. She opens it, and looks at the inside. She puts it round her own neck, and it shuts.)",
        "",
        3.6,
      ),
      breakTollRing()
    ),
  ],
  [34.5, () => { breakTo("There. Now you've got all of them. What do you do, runner? You've about as long as I had.", "toll", 4.4); breakChairHands(); }], // prettier-ignore
  [
    46,
    () => BREAKN.ch.c || breakTo("I thought: only until she flies. It's a very good sentence. It lasted me years.", "toll", 4),
  ],
  [60, () => BREAKN.ch.c || (breakTo("No. Don't learn it. Give it here.", "toll", 3), breakTollFork())],
];
const breakNearHadek = () => { const h = breakWho("hadek"); return h && !h.hidden && len2(h.x - BODY.x, h.z - BODY.z) < 9; }; // prettier-ignore
function breakChairTick(dt) {
  const B = BREAKN, C = B.ch, N = breakN(); // prettier-ignore
  if (!C || B.part !== "eve" || TALK.on) return;
  const room = BODY.z > 22.4, T = breakWho("toll"); // prettier-ignore
  // before she has shut the last one you can get up and go, and nothing has happened
  if (
    C.i < 7 &&
    !breakSeated()
  ) { C.off = (C.off || 0) + dt; if (C.off > 6 || !room) { if (C.i > 1) (breakTo("You got up. ...I never thought of simply getting up.", "toll", 3), breakTable()); for (const id of breakAll()) if (BREAK_EVE[id] && !B.sup) breakSend(id, BREAK_EVE[id][0], BREAK_EVE[id][1], BREAK_EVE[id][2], 1.1, [], () => actorRun(id, BREAK_EVE[id][3], true)); B.ch = null; breakSay("sat", true); hudLine("The mast, the steam, her word, her chair"); return; } } // prettier-ignore
  else C.off = 0;
  C.t += dt;
  while (C.i < BREAK_CHAIR.length && C.t > BREAK_CHAIR[C.i][0] && B.ch === C && !C.c) BREAK_CHAIR[C.i++][1]();
  if (B.ch !== C) return;
  // each ring has its own voice, and it sits where that one is: it is loudest when you turn to it
  if ((C.hum = (C.hum ?? 1.4) - dt) < 0 && !C.c) {
    C.hum = 0.34 + Math.random() * 0.3;
    const all = breakAll(), id = all[(C.n = ((C.n || 0) + 1) % all.length)], p = breakWho(id), a = Math.abs(turnTo(BODY.yaw, Math.atan2(p.z - BODY.z, p.x - BODY.x))); // prettier-ignore
    sfx(
      "folkhum",
      [
        BODY.x + Math.cos(Math.atan2(p.z - BODY.z, p.x - BODY.x)) * 2,
        1.4,
        BODY.z + Math.sin(Math.atan2(p.z - BODY.z, p.x - BODY.x)) * 2,
      ],
      (0.05 + 0.3 * smooth(clamp(1 - a / 0.9, 0, 1))) * (breakSeated() ? 1 : 0.4),
    );
    if (Math.random() < 0.3) ringSound("tone", 0.12);
    if (a < 0.3 && breakSeated()) { C.hear ||= {}; if (!C.hear[id] && C.i > 0 && STAGE.subT <= 0) ((C.hear[id] = 1), breakTo(`(${breakSpeaker(id).name}.)`, "", 1)); } // prettier-ignore
  }
  // the fork on its foot, shaking
  if (!C.c) breakFork(C.k || 0, C.t);
}
// the fork before you: k 0 on its foot, 1 flat on the desk
function breakFork(k, t = 0) {
  const s = (1 - k) * 0.012;
  breakMat(breakN().fork, [50.24, BREAK_DESK + 0.012 + 0.04 * smooth(k), 28.8], [smooth(k) * 1.5, 0, s * Math.sin(t * 61)]);
}
function breakChairHands() {
  const B = BREAKN, C = B.ch; // prettier-ignore
  hudLine("The fork, or the horn");
  breakActs(
    { say: "Lay the fork down flat", at: [50.24, BREAK_DESK + 0.14, 28.8], near: 1.9, cone: 0.5, secs: 2.4, tick: (k, on) => {
      if (on !== C.l) ((C.l = on), on ? handTouch(1, { at: () => { const M = breakN().fork.mat; return [M[12] + M[4] * 0.2, M[13] + M[5] * 0.2 + 0.03, M[14] + M[6] * 0.2]; }, n: [0, -1, 0], form: "flat" }, 0.3) : handFree(1)); // prettier-ignore
      C.k = k;
      B.dimTo = 1 - 0.75 * k;
      if (on && Math.floor(k * 5) !== C.kn) ((C.kn = Math.floor(k * 5)), ringSound("tone", 0.5 - 0.4 * k), sfx("folkhum", null, 0.3 * (1 - k)));
    }, done: () => (worldAfter(1, () => handFree(1, 0.7)), (C.l = false), breakFork(1), breakChairDone("dark", "you")) },
    { say: "Speak into the horn", at: [49.72, BREAK_DESK + 0.2, 28.78], near: 1.9, cone: 0.42, secs: 1.3, tick: (k, on) => { if (on !== C.h) ((C.h = on), on ? handTouch(-1, { at: [49.72, BREAK_DESK + 0.12, 28.74], n: [0, 0, 1], form: "grip" }, 0.3) : handFree(-1)); }, done: () => (handFree(-1, 0.6), breakChairDone("kept", "you")) },
  ); // prettier-ignore
}
function breakTollFork() {
  const T = breakWho("toll"), C = BREAKN.ch; // prettier-ignore
  C.c = "she";
  breakActs();
  armTouch(T, 1, [50.2, BREAK_DESK + 0.05, 28.95], [0, -1, 0], 0.9, 0.2);
  let k = 0;
  worldWhen(() => (breakFork((k = Math.min(1, k + (BREAKN.dt || 0.016) / 1.8))), k >= 1), () => (armRest(T, 1, 1), breakChairDone("dark", "toll"))); // prettier-ignore
}
function breakChairDone(c, by) {
  const B = BREAKN, C = B.ch; // prettier-ignore
  C.c = c;
  breakActs();
  hudLine("");
  (breakSay("end", "chair"), breakSay("chair", c), breakSay("chair.by", by));
  sfx("clank", [50.2, 1, 28.8], 0.4);
  if (c === "dark") {
    if (by === "you") breakTo("You didn't even try it. Not one word into it, just to hear them go quiet.", "toll", 3.6);
    worldAfter(by === "you" ? 4 : 1.2, () =>
      breakTo("It takes a while to reach them. It always did. Go out and stand with them.", "toll", 4),
    );
    hudLine("They are standing outside her door");
    return breakPicture("chair");
  }
  breakTo("Everybody up. To the quay. Now.", "", 2.4);
  ringSound("count", 1);
  B.sup = "word";
  worldAfter(1.6, () => {
    // all of them at the same moment, on the same foot
    B.amber = B.amberTo = 0.35;
    B.dimTo = 0.5;
    for (const p of PEOPLE) if (p.ring) ((p.ring.fast = 1), (p.ring.t = 0));
    breakAll().filter(id => id !== "hadek").forEach((id, i) => breakSend(id, 47 - (i % 4) * 1.1, 9.4 + Math.floor(i / 4) * 1.1, Math.PI, 1.2)); // prettier-ignore
    breakTo("(Outside they all turn their heads at the same moment. You hadn't said to whom.)", "", 4);
    breakSay("part", "dark");
    worldAfter(
      4.4,
      () => (breakTo("Yes. That's it. That's exactly how it goes.", "toll", 3), breakDark("chair"), QUEST.on && saveNow()),
    );
  });
}
// she shuts the last one round her own neck
function breakTollRing() {
  const p = breakWho("toll");
  if (!p || p.ring) return;
  actorRun("toll", [
    [
      "all",
      ["hold", 1, [-0.1, 0.3, 0.13], [0.6, 0.6, 0.1], [0, 0, -1], 0.7, 0.6],
      ["hold", 0, [0.1, 0.3, 0.13], [-0.6, 0.6, 0.1], [0, 0, -1], 0.7, 0.6],
    ],
    ["wait", 0.3],
    ["all", ["rest", 0, 0.9], ["rest", 1, 0.9]],
  ]);
  worldAfter(0.8, () => (ringOnPerson(p), ringSound("there", 0.6), sfx("cellIn", p.pos, 0.9)));
}

// ---------- the picture: they stand there with nothing alight but what they wear, and you walk in among them ----------
// where they stand: before the mast's door, before hers. (At the table they are where they are)
const BREAK_CROWD = {
  all: [[54.6, -1.3], [55.3, 1.5], [54.0, 1.2], [53.4, -2.4], [55.6, -3.0], [54.7, 2.9], [53.4, 2.6], [54.4, -4.2], [55.8, 4.2], [54.0, 4.5]],
  chair: [[40.1, 19.6], [42.3, 19.9], [39.2, 18.2], [43.4, 18.5], [40.6, 17.4], [42.6, 16.9], [38.2, 16.8], [44.4, 17.2], [39.6, 15.8], [43.4, 15.6]],
}; // prettier-ignore
function breakCrowd(way) {
  const S = BREAK_CROWD[way], to = way === "chair" ? [41, 23] : [57, 0.2]; // prettier-ignore
  if (!S || BREAKN.crowd === way) return;
  BREAKN.crowd = way;
  // (the light their rings throw on them goes where they go)
  breakN().faces.forEach((l, i) => { const [x, z] = S[i * 2 + 1]; l.at[0] = x + (way === "chair" ? 0 : 0.5), l.at[1] = 0.75, l.at[2] = z + (way === "chair" ? 0.5 : 0); l.mat = l.mat && lampMat(l); }); // prettier-ignore
  ["lisk", "oru", "nell", "quill", "jory", "breakb", "bett", "ammet", "breaka", "sethe"].filter(breakWho).forEach((id, i) => {
    const p = breakWho(id), [x, z] = S[i]; // prettier-ignore
    if (!p || p.hidden) return;
    if (len2(p.x - x, p.z - z) > 13) breakHop(id, ...(way === "chair" ? [40 + (i % 5) * 0.8, 11] : [55.7, -9 - (i % 4) * 0.8]));
    breakSend(id, x, z, Math.atan2(to[1] - z, to[0] - x), 1.35, [["look", [to[0], 1.5, to[1]]]]);
  });
}
const breakRinged2 = () =>
  PEOPLE.filter(
    p => p.ring && !p.hidden && len2(p.x - breakYou().x, p.z - breakYou().z) < 3.6 && Math.abs((p.base || 0) - BODY.y) < 1,
  ).length;
function breakPicture(way) {
  const B = BREAKN;
  if (B.part === "pic") return;
  B.part = "pic";
  B.outNow = false;
  breakActs();
  ringCalm();
  hudTell("", 0.1);
  breakSay("end", way);
  B.pic = { way, t: 0, k: "glow", in: 0, beat: 1 };
  // the lamps dip: what is left is what they wear
  Object.assign(B, { dimTo: 0.03, amberTo: 1, bulbTo: 0, litTo: 0, litV: 0.7 });
  score("none", 1.5);
  breakCrowd(way);
  if (way === "all")
    (breakTo("It stops. There was a note in this place, all the time. Now there isn't.", "", 3.4),
      hudLine("They are standing outside the door"));
  if (way === "alone")
    (breakTo("I've thirty seconds. I ring, and you come back. They've all come back.", "toll", 4), hudLine("The lock"));
  if (way === "word" && breakSeated()) hudTell("", 0.1);
  if (way !== "all" && way !== "chair") for (const id of breakAll()) { const p = breakWho(id); personLook(p, breakWho("toll").head); if (p.sitting) (delete SCENES.actors[id], armLap(p, 0, 0.3), armLap(p, 1, 0.3)); } // prettier-ignore
}
function breakPicTick(dt) {
  const B = BREAKN, P = B.pic; // prettier-ignore
  if (!P) return;
  P.t += dt;
  const go = k => ((P.k = k), (P.t = 0)), way = P.way; // prettier-ignore
  if (P.k === "glow") {
    if ((P.beat -= dt) < 0)
      ((P.beat = Math.max(0.55, 1.7 - P.t * 0.05)), ringSound("count", 0.18), PEOPLE.forEach(p => p.ring && (p.ring.t = 0)));
    const in_ = way === "alone" ? stageSeen([51, 1.4, 1], 0.42, 70) : breakRinged2() >= 3;
    P.in = in_ ? P.in + dt : 0;
    if (in_ && !P.saw)
      ((P.saw = true),
        hudLine(""),
        way === "alone"
          ? breakTo(
              "(Far down the hall there is a row of small amber lights. Somebody lays a fork down on the table. Flat, with her whole hand on it.)",
              "",
              5,
            )
          : breakTo("(Nobody says anything. You can count them, by their necks.)", "", 3));
    if (P.t > 5 && (P.in > (way === "alone" ? 3.4 : 4.2) || P.t > 27))
      (go("hold"),
        (B.still = true),
        PEOPLE.forEach(p => p.ring && ((p.ring.fast = 1e9), (p.ring.t = 0))),
        ringSound("count", 0.9));
    return;
  }
  if (P.k === "hold" && P.t > 1.5) return (go("dark"), breakKill());
  if (P.k === "dark") {
    if (P.t > 2.2 && !P.lit) ((P.lit = true), (B.litTo = 0.55), (B.litV = 0.09)); // (her own lamps, from what is left in her cells)
    if (P.t > 4.6) (go("hand"), (B.still = false), breakThaw(way), breakHandComes(), breakActAdd({ say: "Feel your neck", secs: 0.9, can: () => ringWorn() && B.part === "pic", tick: (k, on) => { if (on !== P.nk) ((P.nk = on), on ? handTouch(1, { at: () => breakThroat(), n: [-0.9, 0.1, -0.3], form: "loose" }, 0.45) : handFree(1, 0.6)); }, done: () => ((P.nk = false), breakNeck()) })); // prettier-ignore
    return;
  }
  if (P.k !== "hand") return;
  if (P.t > 1.2 && !P.said)
    ((P.said = true),
      breakTo(
        way === "alone"
          ? "Go on, then. Quickly, before I'm myself again."
          : way === "chair"
            ? "(Nobody dares to be the first.)"
            : "Can you hear me? ...Say something, somebody.",
        way === "chair" ? "" : "toll",
        3.5,
      ));
  breakHandTick(dt);
  if (P.t > 4 && !P.ran) ((P.ran = true), breakRuns());
  if (P.t > (way === "alone" ? 5 : 11)) {
    if (B.hand) breakHandLets();
    if (way === "word" && ringWorn()) breakNeck();
    breakActs();
    B.pic = null;
    breakSay("part", "dark");
    if (way === "alone") return breakAloneEnd();
    breakDark(way);
    worldAfter(1.2, () => QUEST.on && saveNow());
  }
}
// every amber light, at one moment
function breakKill() {
  const B = BREAKN;
  B.outNow = true;
  B.amber = B.amberTo = B.dim = B.dimTo = B.bulb = B.bulbTo = B.lit = B.litTo = 0;
  ringAllOut();
  if (ringWorn() && !RING.dead) ringOff("dead");
  score("none", 0.05);
  sfx("cellOutSoft", null, 0.5);
  breakSay("part", "dark");
}
// your own: iron, and nothing in it. If she kept her word it opens
function breakNeck() {
  const B = BREAKN;
  if (B.felt) return;
  B.felt = true;
  if (breakIs("end") === "word") return (sfx("cellIn", null, 0.8), breakTo("(It clicks, like any other thing that is finished. It falls in your lap, and off it, and rolls away under the table.)", "", 4.4), factSet("ring.dead", false), (RING.dead = false), ringOff("open"), worldAfter(0.5, () => sfx("ironHit", [BODY.x, 0, BODY.z], 0.6)), worldAfter(0.8, () => handFree(1, 0.8))); // prettier-ignore
  sfx("clank", null, 0.2);
  breakTo("(Iron. It's only iron. It has never been so heavy.)", "", 3.2);
  worldAfter(1, () => handFree(1, 0.8));
}
// who moves first, and what they do
function breakThaw(way) {
  const go = (t, id, steps) => worldAfter(t, () => breakOn() && breakWho(id) && !breakWho(id).hidden && !(BREAKN.hand && BREAKN.hand.id === id) && actorRun(id, steps)); // prettier-ignore
  go(0, "lisk", [FOLK_POSE.neck, ["wait", 1.6], FOLK_POSE.low]);
  go(0.9, "oru", [["look", [51, 0.8, -1]], FOLK_POSE.neck]);
  go(1.4, "jory", [FOLK_POSE.chin, ["wait", 1], FOLK_POSE.neck]);
  go(1.9, "quill", [["look", breakWho("ammet") ? breakWho("ammet").head : null], FOLK_POSE.neck]);
  go(2.4, "breakb", [FOLK_POSE.neck, ["wait", 2], ["look", [30, 1.6, 0]]]);
  go(2.6, "nell", [["look", [52, 1.2, 0]], FOLK_POSE.heart]);
}
// in the dark somebody's hand finds yours
function breakHandComes() {
  const B = BREAKN;
  if (B.pic.way === "alone") return;
  const p = breakAll().filter(id => id !== "breaka" && id !== "hadek").map(breakWho).filter(p => len2(p.x - breakYou().x, p.z - breakYou().z) < 3.4).sort((a, b) => len2(a.x - breakYou().x, a.z - breakYou().z) - len2(b.x - breakYou().x, b.z - breakYou().z))[0]; // prettier-ignore
  if (!p) return;
  B.hand = { id: p.id, t: 0, k: "come" };
  const a = Math.atan2(p.z - breakYou().z, p.x - breakYou().x), d = len2(p.x - breakYou().x, p.z - breakYou().z); // prettier-ignore
  if (!p.sitting && d > 0.95)
    (delete SCENES.actors[p.id], personWalk(p, [[breakYou().x + Math.cos(a) * 0.8, breakYou().z + Math.sin(a) * 0.8]], 0.9));
}
function breakHandTick(dt) {
  const B = BREAKN, H = B.hand, p = H && breakWho(H.id); // prettier-ignore
  if (!p) return;
  H.t += dt;
  const d = len2(p.x - breakYou().x, p.z - breakYou().z);
  if (H.k === "come") {
    if (H.t > 4.5) return void (B.hand = null);
    if (d > 1.5 || personBusy(p)) return;
    H.k = "has";
    H.t = 0;
    // (the hand of yours that is nearer to them)
    const a = turnTo(BODY.yaw, Math.atan2(p.z - breakYou().z, p.x - breakYou().x));
    H.s = a > 0 ? 1 : -1;
    H.x = breakYou().x, H.z = breakYou().z; // prettier-ignore
    delete SCENES.actors[p.id];
    const at = o => { const k = 0.5 * Math.min(1, 1.1 / Math.max(d, 0.5)); return vset(o || H.o || (H.o = [0, 0, 0]), lerp(breakYou().x, p.x, k), breakSeated() ? 0.86 : 0.98, lerp(breakYou().z, p.z, k)); }; // prettier-ignore
    handTouch(H.s, { at: () => at(), n: [Math.cos(BODY.yaw + a), -0.3, Math.sin(BODY.yaw + a)], form: "grip" }, 0.5);
    armTouch(p, breakArmTo(p), at, [-Math.cos(BODY.yaw + a), 0.2, -Math.sin(BODY.yaw + a)], 0.5, 0.6);
    personLook(p, "you");
    breakTo({ lisk: "Is that you? Don't talk. Just, for a minute.", nell: "There. Hold on to something. That's all it is.", oru: "I've lost count. Hold still, I've lost count.", quill: "Is this allowed? ...I'm asking if this is allowed.", jory: "...Dark.", bett: "That's you, is it. Good. Don't let go yet.", ammet: "I'm sorry. I'm sorry. Is it cold? They're always cold after." }[p.id] || "Is that a hand? Whose hand is that?", p.id, 3.4); // prettier-ignore
    breakSay("hand", p.id);
  } else if (len2(breakYou().x - H.x, breakYou().z - H.z) > 0.7 || d > 1.7) breakHandLets();
}
const breakArmTo = p => (turnTo(p.yaw, Math.atan2(breakYou().z - p.z, breakYou().x - p.x)) > 0 ? 1 : 0);
function breakHandLets() {
  const H = BREAKN.hand, p = breakWho(H.id); // prettier-ignore
  BREAKN.hand = null;
  if (H.k !== "has") return;
  handFree(H.s, 0.7);
  p.sitting ? (armLap(p, 0, 0.8), armLap(p, 1, 0.8)) : (armRest(p, 0, 0.8), armRest(p, 1, 0.8));
}
// one of them doesn't wait to be told: into the dark, to the west
function breakRuns() {
  const B = BREAKN, p = breakWho("breaka"); // prettier-ignore
  if (!p || p.hidden || (B.hand && B.hand.id === "breaka")) return;
  say(p, "West. You said west!", 2);
  breakSend("breaka", 9, 1.8, Math.PI, 2.9);
  B.gone1 = true;
}

// ---------- after it: she, and then the yard ----------
function breakDark(way, again) {
  const B = BREAKN, kept = breakIs("chair") === "kept"; // prettier-ignore
  B.part = "dark";
  B.way = way;
  if (again) {
    if (!kept) (ringAllOut(), (B.lit = B.litTo = 0.55), (B.dim = B.dimTo = 0.1), (B.bulb = B.bulbTo = 0));
    else ((B.amber = B.amberTo = 0.35), (B.dim = B.dimTo = 0.5));
    if (way === "chair") (jobPut("toll", 49.8, 31.2, -1.55, null, 0), jobPut("hadek", 47.4, 28.2, 0, null, 0));
    if (breakIs("hadek.now") === "dead") jobHide("hadek");
  }
  const D = PLACE.doors;
  for (const k of ["mast", "toll"]) ((D[k].locked = false), doorSet(D[k], true));
  if (way === "alone") return breakAloneEnd();
  score(kept ? "dread" : "grief", 5);
  B.tollReady = true;
  hudLine("Orsa Toll");
  let t = 1.5;
  if (!kept)
    for (const id of ["lisk", "nell", "oru", "ammet", "bett"])
      if (breakWho(id)) ((t += 5), worldAfter(t, () => B.tollReady && !TALK.on && say(breakWho(id), BREAK_AFTER[id][0], 3)));
  worldAfter(3.5, () => B.tollReady && !kept && breakLisk());
  // (if you don't go to her she says it without you)
  worldAfter(50, () => B.tollReady && !TALK.on && breakTollNow(true));
}
function breakTollNow(far) {
  const B = BREAKN, p = breakWho("toll"); // prettier-ignore
  if (!B.tollReady || B.run) return;
  B.tollReady = false;
  breakEarly();
  const go = () => (breakSay("toll", "aboard"), breakLabelHold(p));
  if (far)
    return (
      breakTo("Runner. There's a label for you on the table. Go. I'll hold the door from in there.", "toll", 4),
      breakSay("toll", "aboard"),
      breakLabelLies(),
      void worldAfter(4, breakFalls)
    );
  breakActs();
  personLook(p, "you");
  talkOpen(p, breakTollTalk(B.way), go);
}
// two of them don't wait for the end of the talk: one goes to look at the way out, and Hadek to look at his line
function breakEarly() {
  const B = BREAKN,
    crew = breakCrew(B.way);
  B.first = ["quill", "breakb", "oru", "breaka"].find(id => crew.includes(id) && breakWho(id) && !breakWho(id).hidden && breakWho(id).x > 24) || ["quill", "breakb"].find(id => breakWho(id)); // prettier-ignore
  if (B.first) breakSend(B.first, 36.8, -10.2, Math.PI, 1.6, [["look", [30, 16, -8]]]);
  if (breakIs("hadek.now") !== "dead" && breakWho("hadek") && breakWho("hadek").z < 22)
    breakSend("hadek", 30.6, 2.6, -1.2, 1.7, [["look", [30, 14, -9]]]);
}
// she holds it out to you. Not taken, it is laid down where you can still get it
function breakLabelHold(p) {
  const B = BREAKN, m = breakN().label, C = Math.cos(p.yaw), S = Math.sin(p.yaw), at = [p.x + C * 0.42, 1.12, p.z + S * 0.42]; // prettier-ignore
  let over = false;
  const end = () => { if (over) return; over = true; breakActOff(act); worldAfter(0.5, () => armRest(p, 1, 0.8)); worldAfter(1.4, breakFalls); }; // prettier-ignore
  delete SCENES.actors.toll;
  armTouch(p, 1, at, [0, 1, 0], 0.5, 0.4);
  m.hidden = false;
  const act = breakActAdd({ say: "Take the label", at, near: 2.4, cone: 0.7, secs: 0.3, tick: (k, on) => { if (on !== B.lh) ((B.lh = on), on ? handTouch(1, { at, n: [C * -1, 0, S * -1], form: "take" }, 0.25) : handFree(1)); }, done: () => (handFree(1, 0.5), (m.hidden = true), (B.lh = false), breakLabelGive(), end()) }); // prettier-ignore
  worldWhen(t => { if (!over) { const q = p.arms[1].touch; breakMat(m, [q[0], q[1] + 0.02, q[2]], [0, -p.yaw, 0]); } return over || t > 7; }, () => over || (breakLabelLies(p), end())); // prettier-ignore
}
function breakLabelLies(p) {
  const at = p && p.z > 26 ? [50.3, 0.81, 29.3] : [51.1, 0.79, -1.9], m = breakN().label; // prettier-ignore
  m.hidden = false;
  breakMat(m, at, [0, 0.6, 0]);
  breakUse(
    at,
    () => (m.hidden ? "" : "Take the label"),
    () => ((m.hidden = true), breakLabelGive()),
    { near: 2.2 },
  );
}
const breakLabelGive = () => (breakSay("label"), THINGS.breaklabel && gearGive("breaklabel"));
if (typeof addThing === "function") addThing("breaklabel", { name: "Your label", get say() { return typeof breakLabel === "function" && breakIs("end") ? breakLabel() : "Paper, on a string."; }, kind: "keep", worth: 0, grip: ["palm"], make: m => (m.box(-0.045, 0, -0.03, 0.045, 0.003, 0.03, [0.74, 0.68, 0.54], { kind: "cloth" }), m.box(-0.03, 0.003, -0.012, 0.03, 0.004, -0.008, [0.2, 0.16, 0.14]), m.box(-0.03, 0.003, 0.004, 0.015, 0.004, 0.008, [0.2, 0.16, 0.14]), m.box(0.045, 0, -0.002, 0.13, 0.002, 0.002, [0.56, 0.5, 0.4], { kind: "cloth" })) }); // prettier-ignore

// who comes along: those who said yes, those on your side; and those who hadn't made up their minds, when it was done for all of them
function breakCrew(way) {
  const all = Object.keys(BREAK_SEATS).filter(breakHere), out = ["bett"]; // prettier-ignore
  for (const id of all) {
    if (id === "bett") continue;
    const a = breakAsked(id), w = breakWith(id); // prettier-ignore
    if (
      a === "yes" ||
      w >= 2 ||
      (way === "chair" && breakIs("chair") === "kept") ||
      (way === "all" && (a === "later" || w >= 1)) ||
      (way === "word" && a === "later")
    )
      out.push(id);
  }
  return out;
}

// ---------- the Gather comes apart: you run, and it falls ----------
// where each waits on the quay: along the two lines, one hand on them
const BREAK_LINE = [1.75, 2.6, 3.45, 4.3, 5.15, 6, 6.85, 7.7, 8.55, 9.4].map((x, i) => [x, i % 2 ? -1.02 : 1.02]);
function breakFalls() {
  const B = BREAKN, way = B.way, crew = breakCrew(way), h = breakIs("hadek.now"); // prettier-ignore
  if (B.run) return;
  breakSay("with", crew);
  B.crew = crew;
  B.wait = [];
  // who will stand under the gate
  B.holder = h === "dead" ? "jory" : "hadek";
  if (way === "word" && !fact("folk.hadek") && breakAsked("hadek") !== "yes" && breakWith("hadek") < 1)
    ((B.holder = "jory"), breakSay("hadek", "whole"));
  if (!breakWho(B.holder)) B.holder = "";
  B.run = 0.001;
  B.hopPin = B.hopGate = B.duck = false;
  B.said = 0;
  B.wave = 60;
  Object.assign(B, { dimTo: 1.6, litTo: 1, litV: 0.35 }); // (every lamp she has left, on what is left of the current)
  hudLine("The quay. Your ship");
  score("run", 1.2);
  (sfx("takensnap", [40, 26, -4], 1), sfx("foeboom", [40, 30, 0], 0.7), stageShake(0.7, 2));
  // the first of it, where you can see it, and nobody under it
  const a = BODY.yaw, x = clamp(BODY.x + Math.cos(a) * 9, 24, 55), z = clamp(BODY.z + Math.sin(a) * 9, -19, 19); // prettier-ignore
  if (BODY.z < 22 && breakClear(x, z)) breakDrop(x, z, 22);
  (breakDrop(43, -13, 26), breakDrop(45.6, -10.8, 31));
  worldAfter(1.5, () => (sfx("runtear", [56, 20, 10], 0.9), breakDrop(49.6, -9.6, 27), breakDrop(41, -15, 22)));
  // the one who will not get through: they run like the rest
  if (!B.first) breakEarly();
  const who = B.first;
  B.pinned = who || "";
  B.pin = who ? "runs" : "";
  if (who) breakSend(who, 28.5, -3.1, 1.5, 3.1, [], breakPinDown);
  if (B.holder) {
    if (B.holder === "hadek" && breakWho("hadek").x > 56.4) breakHop("hadek", 47, 9);
    breakSend(B.holder, 20.95, 0.75, Math.PI, 3.2, [], breakHoldGate);
  }
  // the others run
  let n = 0;
  for (const id of breakAll()) {
    if (!crew.includes(id) || id === who || id === B.holder) continue;
    breakToLine(id, 2.7 - 0.12 * (n % 4) - (id === "oru" || id === "jory" ? 0.3 : 0), 0.15 * n++);
  }
  // who goes with her, and she herself: home, over the stair and the bridge
  const left = breakAll().filter(id => !crew.includes(id) && id !== who).concat(breakIs("hadek") === "whole" && breakWho("hadek") ? ["hadek"] : []); // prettier-ignore
  B.home = ["toll", ...left];
  B.home.forEach((id, i) => {
    if (breakWho(id).z > 22.4 || breakWho(id).x > 57) breakHop(id, 41 - i, 14);
    breakSend(id, 24, 17.6, -Math.PI / 2, i ? 2.1 : 1.7, [], () => breakUpStair(id, i), [["wait", i * 0.4]]);
  }); // prettier-ignore
}
const breakClear = (x, z) =>
  x > 21.5 &&
  len2(x - 39, z) > 10.5 &&
  len2(x - 28.6, z + 2.6) > 2.6 &&
  len2(x - 21, z) > 3 &&
  PEOPLE.every(p => p.hidden || len2(p.x - x, p.z - z) > 1.9);
// to a place at the line on the quay
function breakToLine(id, pace, wait = 0) {
  const B = BREAKN, n = B.wait.length, [x, z] = BREAK_LINE[n % BREAK_LINE.length], p = breakWho(id); // prettier-ignore
  B.wait.push(id);
  const s = z > 0 ? 0 : 1; // (west they look: the south line is at their left hand)
  breakSend(id, x, z, Math.PI, pace, [["touch", s, [x - 0.12, 1.06, z + Math.sign(z) * 0.4], [0, -1, 0], 0.4, 0.8, "palm"], ["look", "you"]], () => ((p.at_ = true), (p.leanWant = 0.12)), [["wait", wait]]); // prettier-ignore
}
// up the stair and over her bridge, and in
function breakUpStair(id, i) {
  const p = breakWho(id);
  if (!p) return;
  p.stairs = true;
  const last = id === "toll" ? [["face", Math.PI], ["touch", 0, [34.9, 6.4, 0.9], [0, 0, 1], 0.7, 0.3, "palm"], ["look", "you"]] : [["set", "hidden", true]]; // prettier-ignore
  actorRun(id, [["walk", [[24, 10], [23.9, 7], [23.9, 0.2], [id === "toll" ? 34.35 : 35, i % 2 ? 0.25 : -0.1]], id === "toll" ? 1.5 : 2, 0], ...last]); // prettier-ignore
}
// it comes down on one of them, before your eyes if you look
function breakPinDown() {
  const B = BREAKN, id = B.pinned, p = breakWho(id), N = breakN(); // prettier-ignore
  if (!p || B.pin !== "runs") return;
  B.pin = "falls";
  breakDrop(28.6, -2.2, 9);
  const f = N.falls.find(q => q.on && !q.lies && Math.abs(q.at[0] - 28.6) < 0.01);
  p.crouchWant = 1;
  p.leanWant = 0.5;
  worldWhen(t => (f && f.lies) || t > 2, () => {
    if (f) ((f.on = false), (f.m.hidden = true));
    N.pin.hidden = false;
    B.pin = "lies";
    breakTo("My foot. It's only my foot. Go on, go on.", id, 3);
    actorRun(id, [["touch", 1, [28.7, 0.36, -2.6], [0, -1, 0], 0.4, 0.4, "palm"], ["touch", 0, [28.3, 0.36, -2.6], [0, -1, 0], 0.4, 0.4, "palm"], ["look", "you"]]);
  }); // prettier-ignore
}
// he is under it now
function breakHoldGate() {
  const B = BREAKN, p = breakWho(B.holder); // prettier-ignore
  if (!p || B.gateHeld !== undefined) return;
  personPlace(p, 20.95, 0.75, Math.PI);
  p.crouchWant = 0.22;
  p.leanWant = 0.24;
  actorRun(B.holder, [
    [
      "all",
      ["touch", 1, [20.4, 1.62, 0.45], [0, 1, 0], 0.4, 0.3, "palm"],
      ["touch", 0, [20.4, 1.62, 1.1], [0, 1, 0], 0.4, 0.3, "palm"],
    ],
    ["look", [28, 1.4, -3]],
  ]);
  B.gateHeld = true;
  B.gateTo = 1;
  (sfx("ironHit", [20.3, 2.2, 0], 1), sfx("clank", [20.3, 2.2, 0], 0.9), stageShake(0.3, 0.5));
}

// something comes down there
function breakDrop(x, z, y = 24) {
  const N = breakN(), f = N.falls.find(q => !q.on) || N.falls.reduce((a, b) => (len2(a.at[0] - BODY.x, a.at[2] - BODY.z) > len2(b.at[0] - BODY.x, b.at[2] - BODY.z) ? a : b)); // prettier-ignore
  Object.assign(f, { on: true, v: 0, lies: false });
  vset(f.at, x, y, z);
  (vset(f.turn, hash(x) * 3, hash(z) * 6, 0.5), vset(f.spin, 1.6 * hash(z + 1), 0.6, 2 * hash(x + 1) - 1));
  f.m.hidden = false;
  return f;
}
function breakFallTick(dt) {
  for (const f of breakN().falls) {
    if (!f.on || f.lies) continue;
    f.v += 11 * dt;
    f.at[1] -= f.v * dt;
    for (let i = 0; i < 3; i++) f.turn[i] += f.spin[i] * dt;
    if (f.at[1] < f.flat) {
      f.at[1] = f.flat;
      f.lies = true;
      f.turn[0] = f.turn[2] = 0;
      const d = len2(f.at[0] - BODY.x, f.at[2] - BODY.z); // prettier-ignore
      (sfx("foeboom", f.at, 0.8), sfx("clank", f.at, 1), stageShake(clamp(1.1 - d / 16, 0.08, 0.9), 0.7));
      fxSparks([f.at[0], 0.2, f.at[2]], [0, 1, 0], 8);
      if (d < 1.3) ((BODY.vx += ((BODY.x - f.at[0]) / (d || 1)) * 5), (BODY.vz += ((BODY.z - f.at[2]) / (d || 1)) * 5));
    }
    breakMat(f.m, f.at, f.turn);
  }
}
function breakMat(m, at, t) {
  const cy = Math.cos(t[1]), sy = Math.sin(t[1]), cx = Math.cos(t[0]), sx = Math.sin(t[0]), cz = Math.cos(t[2]), sz = Math.sin(t[2]), M = m.mat; // prettier-ignore
  M[0] = cy * cz + sy * sx * sz, M[1] = cx * sz, M[2] = -sy * cz + cy * sx * sz; // prettier-ignore
  M[4] = -cy * sz + sy * sx * cz, M[5] = cx * cz, M[6] = sy * sz + cy * sx * cz; // prettier-ignore
  M[8] = sy * cx, M[9] = -sx, M[10] = cy * cx; // prettier-ignore
  for (let i = 0; i < 3; i++) ((M[12 + i] = at[i]), (m.at[i] = at[i]));
}
// it has you for so many seconds, and lets go
function breakGrip(secs, g) {
  const on = stageGrip({ ...g, most: secs + 1 });
  worldAfter(secs, () => STAGE.grip === on && stageGrip(null));
}
// the floor goes over to one side, all of it, and you with it
function breakTilt() {
  const B = BREAKN, to = BODY.z > 0 ? -1 : 1; // prettier-ignore
  B.tilted = B.run;
  breakTo("(The floor goes.)", "", 1.4);
  (sfx("runtear", [39, 14, 0], 1), sfx("tailCreak", [45, 10, -10], 1), stageShake(0.8, 2.6));
  breakGrip(2.6, { why: "the yard tilts", slow: 0.45, to: () => { const k = Math.sin(Math.min(1, STAGE.grip.t / 2.6) * Math.PI); return [0.6 * k, 2.9 * k * to]; } }); // prettier-ignore
  for (const [i, x] of [26, 33, 45, 51].entries()) if (breakClear(x, to * 14)) worldAfter(0.3 * i, () => breakDrop(x, to * 14, 16)); // prettier-ignore
}
function breakRunTick(dt) {
  const B = BREAKN; // prettier-ignore
  B.run += dt;
  const t = B.run;
  if (!B.lock) B.wave = Math.max(BODY.x < 20 ? BODY.x + 18 : BODY.x + 11, 60 - t * 1.3);
  if (BODY.x > 21 && BODY.z < 22 && (B.drop -= dt) < 0) {
    B.drop = 1.0 + Math.random() * 1.1;
    const a = Math.atan2(BODY.vz, BODY.vx || -1), d = 5 + Math.random() * 6, x = BODY.x + Math.cos(a) * d + (Math.random() - 0.5) * 5, z = BODY.z + Math.sin(a) * d + (Math.random() - 0.5) * 5; // prettier-ignore
    if (x > 22 && x < 55 && Math.abs(z) < 20 && len2(x - 28.6, z + 3) > 4.5 && (x > 27 || Math.abs(z) > 3) && breakClear(x, z)) breakDrop(x, z, 20);
  }
  if ((B.rumble = (B.rumble || 0) - dt) < 0) ((B.rumble = 1.6 + Math.random() * 2), stageShake(0.12 + 0.18 * Math.random(), 1.2), sfx(["tailCreak", "takencreak", "runtear", "creak", "hullhit"][Math.floor(Math.random() * 5)], [BODY.x + (Math.random() - 0.5) * 20, 12, BODY.z + (Math.random() - 0.5) * 20], 0.8)); // prettier-ignore
  if (!B.tilted && t > 5 && BODY.x > 24 && BODY.x < 46 && BODY.z < 21 && !B.busy) breakTilt();
  while (B.said < BREAK_RUN.length && t > BREAK_RUN[B.said][0]) { const [, id, words] = BREAK_RUN[B.said++]; if ((B.crew.includes(id) || (id === "hadek" && B.holder === "hadek")) && !B.lock) breakTo(words, id, 2.6); } // prettier-ignore
  for (const id of B.home) { const p = breakWho(id); if (p && p.stairs) p.base = PLACE.ground(p.x, p.z); } // prettier-ignore
  // she in her door (if you see her)
  const T = breakWho("toll");
  if (T && !B.door) {
    if (t > 7 && T.base < 1 && breakHop("toll", 27, 0, 5)) breakUpStair2(T);
    if (T.base > 4 && T.x > 26 && (stageSeen(T.head, 0.5, 40) || (BODY.x < 30 && BODY.x > 22)))
      ((B.door = true),
        breakTo("There was a door once. I had it the wrong way round.", "toll", 3.6),
        stageSeen(T.head, 1.4, 40) && stageNudge(T.head, 1));
  }
  // (nobody waits for ever for somebody who is slow, out of your sight)
  if (t > 9 && B.pin === "runs" && !B.hopPin && breakHop(B.pinned, 28.5, -3.6)) ((B.hopPin = true), breakSend(B.pinned, 28.5, -3.1, 1.5, 2, [], breakPinDown));
  if (t > 9 && B.holder && B.gateHeld === undefined && !B.hopGate && (breakHop(B.holder, 24, 0.6) || t > 26))
    ((B.hopGate = true), breakSend(B.holder, 20.95, 0.75, Math.PI, 3, [], breakHoldGate));
  // past them
  if (B.pinned && BODY.x < 19.5 && !B.leftPin) ((B.leftPin = B.pinned), worldAfter(2.5, () => B.pinned && breakTo(fact("folk.give.nell") ? "I've got him! It's Dace! I've got the bar under it, go on!" : "(Somebody goes back. You hear iron ring twice on iron, and two people swearing.)", fact("folk.give.nell") && FOLK.dace ? "dace" : "", 3))); // prettier-ignore
  if (B.gateHeld && !B.gateSaid && BODY.x < 26)
    ((B.gateSaid = true),
      breakTo(
        B.holder === "jory" ? "Under. All of you. Chain's holding." : "Hinge. Holds. ...Under me. Come on, under me.",
        B.holder,
        3,
      ));
  // (you stand before it, upright: it is too low for that)
  if (B.gateHeld && !B.duck && BODY.low < 0.4 && BODY.x > 20 && BODY.x < 21.6 && KEYS.KeyW && (B.low = (B.low || 0) + dt) > 0.8) {
    B.duck = true;
    breakTo("Lower. Bend your back.", B.holder, 2);
    if (PLAYWITH.now !== "touch") hudTell(PLAYWITH.now === "pad" ? "It is low. Duck" : "C: duck", 3.5);
  }
  // you have gone on, and he is still there
  if (B.gateHeld && BODY.x < 11) {
    B.gateHeld = false;
    const p = breakWho(B.holder);
    breakTo(B.holder === "jory" ? "Good. You." : "Go on. Somebody has to stand there.", B.holder, 2.5);
    worldAfter(1.4, () => { B.gateTo = 2; sfx("gateShut", [20.2, 1, 0], 1), sfx("foeboom", [20.2, 1, 0], 0.9), stageShake(0.7, 1); if (p) p.hidden = true; breakHeld("stayed"); }); // prettier-ignore
  }
  // you only stand there: in the end something finds you
  if (BODY.x > 20.4 && !B.busy && !B.lock) {
    const went = len2(BODY.x - (B.wx ?? 0), BODY.z - (B.wz ?? 0));
    if (went > 5) ((B.wx = BODY.x), (B.wz = BODY.z), (B.idle = 0));
    else B.idle = (B.idle || 0) + dt;
    if (B.idle > 16 && !B.warn) ((B.warn = true), breakTo("Runner! Are you growing roots? Come on!", "bett", 2.4));
    if (B.idle > 30 || t > 120) breakKnocked();
  }
  if (BODY.x < 8.5 && !B.lock && B.way !== "alone") breakLockOpens();
}
function breakUpStair2(T) {
  delete SCENES.actors.toll;
  T.stairs = true;
  actorRun("toll", [
    ["walk", [[34.35, -0.1]], 1.3, 0],
    ["face", Math.PI],
    ["touch", 0, [34.9, 6.4, 0.9], [0, 0, 1], 0.7, 0.3, "palm"],
    ["look", "you"],
  ]);
}
// it hits you. Somebody has dragged you to the lock when you come to
function breakKnocked() {
  const B = BREAKN;
  if (B.down) return;
  B.down = true;
  B.idle = -99;
  if (breakSeated()) BODY.pose = null;
  (sfx("foeboom", null, 1), sfx("ironHit", null, 1), stageShake(1, 0.6), stageFade(0, 0.12));
  breakSay("dragged", true);
  worldAfter(2.6, () => {
    if (B.gateHeld || B.gateHeld === undefined)
      ((B.gateHeld = false), (B.gateTo = 2), breakHeld("stayed"), breakWho(B.holder) && (breakWho(B.holder).hidden = true));
    bodyPlace(3.0, 0, 0.1);
    B.wait.forEach((id, i) => breakAtLine(id, i));
    stageFade(1, 1.8);
    breakTo("There you are. You were lying there with a door on you. Get up. Get up, it's going.", "bett", 4);
    breakLockOpens();
  });
}
const breakAtLine = (id, i) => { const [x, z] = BREAK_LINE[i % BREAK_LINE.length], p = jobPut(id, x, z, Math.PI, null, 0), s = z > 0 ? 0 : 1; if (!p) return; armTouch(p, s, [x - 0.12, 1.06, z + Math.sign(z) * 0.4], [0, -1, 0], 0.1, 0.8); personLook(p, "you"); p.at_ = true; }; // prettier-ignore
const breakHeld = how =>
  BREAKN.holder === "hadek"
    ? breakSay("hadek", how)
    : how === "stayed"
      ? breakSay(
          "with",
          breakIs("with").filter(id => id !== "jory"),
        )
      : 0;
function breakLift() {
  const B = BREAKN, id = B.pinned, p = breakWho(id); // prettier-ignore
  B.pinned = "";
  B.pin = "";
  (sfx("lift", null, 0.8), sfx("clank", [28.6, 0.2, -2.2], 1));
  factAdd("break.lifted", 1);
  if (!breakIs("with").includes(id)) breakSay("with", [...breakIs("with"), id]);
  say(p, "You said you'd come back. No. You didn't say it. You just did.", 3);
  breakToLine(id, 2.4);
  // (it goes over onto its other side, and lies)
  let k = 0;
  const M = breakN().pin;
  worldWhen(() => { k = Math.min(1, k + (B.dt || 0.016) * 2.2); breakMat(M, [28.6, 0.5 * Math.sin(k * 2.2), -2.2 + 0.9 * k], [k * 1.2, 0, 0]); return k >= 1; }, () => (breakMat(M, [28.6, -0.1, -1.1], [0, 0, 0]), sfx("foeboom", [28.6, 0, -1], 0.6), stageShake(0.3, 0.4))); // prettier-ignore
}
function breakPull() {
  const B = BREAKN, p = breakWho(B.holder); // prettier-ignore
  B.gateHeld = false;
  B.gateTo = 2;
  (sfx("gateShut", [20.2, 1, 0], 1), sfx("foeboom", [20.2, 1, 0], 1), stageShake(0.8, 1));
  breakHeld("with");
  if (B.holder === "hadek") breakSay("with", [...breakIs("with").filter(id => id !== "hadek"), "hadek"]);
  say(
    p,
    B.holder === "jory"
      ? "...Thanks."
      : fact("folk.told.dace")
        ? "It's down. Nobody's under it? ...Dace is on this side. I looked. This time I looked."
        : "Who's got it? Who's got the gate? ...Nobody? It's down. It's just down.",
    3.5,
  );
  breakToLine(B.holder, 2, 0.6);
}
// he comes with your arm: under it, bent double, half a step at a time
function breakPulling(dt, k) {
  const B = BREAKN, p = breakWho(B.holder); // prettier-ignore
  if (!p) return;
  delete SCENES.actors[B.holder];
  personPlace(p, lerp(20.95, 20.0, smooth(k)), lerp(0.75, 0.5, k), Math.PI);
  p.crouchWant = 0.22 + 0.4 * Math.sin(k * 3.1);
}

// ---------- the quay lets go: one arm's length at a time, and you choose whose ----------
// B.lock: { t, in: [ids that are in], mine: [by your hand], tug: [Bett's] }
const BREAK_IN = [
  [-2.3, -0.9],
  [-2.4, 0.85],
  [-1.5, 1.02],
  [-1.35, -1.02],
  [-2.65, 0],
];
function breakLockOpens() {
  const B = BREAKN, D = PLACE.doors.tail; // prettier-ignore
  if (B.lock) return;
  B.lock = { t: 0, in: [], mine: [], tug: [], gust: 2.5, next: 7, act: {} };
  doorSet(D, true);
  score("run", 0.5);
  hudLine("Get in, and pull them in after you");
  breakTo("The quay's going! I'll take who I can reach. You take the rest!", "bett", 3.4);
  (sfx("runtear", [20, 4, 0], 1), sfx("shipwind", null, 0.8), stageShake(0.6, 1.5));
  if (breakWho("bett")) { B.wait = B.wait.filter(id => id !== "bett"); breakSend("bett", -0.62, 0.95, 0.1, 2.4, [["touch", 1, [-0.1, 1.2, 1.0], [1, 0, 0], 0.4, 0.6, "palm"]]); } // prettier-ignore
}
function breakLockTick(dt) {
  const B = BREAKN, K = B.lock; // prettier-ignore
  if (!K || B.gone || K.over) return;
  K.t += dt;
  // those who only now come running go to the line
  for (const id of B.wait) {
    const p = breakWho(id);
    if (!p || p.hidden || K.in.includes(id)) continue;
    if (K.t > 3 && p.x > 12 && !stageSeen(p.head, 0.8)) breakAtLine(id, B.wait.indexOf(id));
    if (!K.act[id]) K.act[id] = breakActAdd({ say: `Pull ${breakSpeaker(id).name} in`, at: p.head, near: 2.1, cone: 0.5, secs: 0.9, can: () => p.at_ && !K.in.includes(id), tick: (k, on) => { if (on !== p.pull_) { p.pull_ = on; if (on) (handTouch(1, { at: () => breakPalm(p, 0), n: [Math.cos(BODY.yaw), 0, Math.sin(BODY.yaw)], form: "grip" }, 0.25), armTouch(p, 0, o => vset(o, lerp(BODY.x, p.x, 0.55), 1.1, lerp(BODY.z, p.z, 0.55)), [Math.cos(BODY.yaw + 3.14), 0, Math.sin(BODY.yaw + 3.14)], 0.3, 0.7), personLook(p, "you")); else (handFree(1), armRest(p, 0, 0.5)); } }, done: () => ((p.pull_ = false), worldAfter(0.4, () => handFree(1, 0.5)), breakComesIn(id, true)) }); // prettier-ignore
  }
  // the wind goes out by the hall, and wants you along
  if ((K.gust -= dt) < 0) {
    K.gust = 5 + Math.random() * 2;
    (sfx("shipwind", [16, 1, 0], 1),
      sfx(["tailCreak", "runtear"][Math.floor(Math.random() * 2)], [14, 3, 0], 0.9),
      stageShake(0.35 + K.t * 0.01, 1.6));
    const v = 0.7 + K.t * 0.03;
    if (BODY.x > 0.2)
      breakGrip(2.3, { why: "the wind", slow: 0.25, to: () => [v * Math.sin(Math.min(1, STAGE.grip.t / 2.3) * Math.PI), 0] });
    for (const id of B.wait) { const p = breakWho(id); if (p && !K.in.includes(id)) p.leanWant = 0.32; } // prettier-ignore
  }
  // it goes from the far end: the lamps, and then the roof
  B.wave = 21 - K.t * 0.42;
  if ((K.fall = (K.fall ?? 1.5) - dt) < 0) {
    K.fall = 1.6 + Math.random();
    const x = 17.5 - K.t * 0.36 + Math.random() * 2,
      z = (Math.random() - 0.5) * 7;
    if (len2(x - BODY.x, z - BODY.z) > 2.5 && PEOPLE.every(p => p.hidden || len2(p.x - x, p.z - z) > 1.8)) { const f = breakDrop(x, z, 4.7); f.m.room = PLACE.rooms.find(r => r.name === "quay"); } // prettier-ignore
  }
  // Bett takes the nearest, as long as her arm lasts
  const lung = !!breakWho("lungsefa"), room = lung ? 1 : 3; // prettier-ignore
  if (K.t > K.next && K.tug.length < room) {
    K.next += 8;
    const id = B.wait.find(
      id => !K.in.includes(id) && breakWho(id) && breakWho(id).at_ && !breakWho(id).pull_ && breakWho(id).x < 7,
    );
    if (id) (breakTo(`${breakSpeaker(id).name}! Mine. In.`, "bett", 1.6), K.tug.push(id), breakComesIn(id, false));
  }
  if (K.t > 16 && !K.w1)
    ((K.w1 = true), breakTo("It won't hold. It won't hold!", B.wait.find(id => !K.in.includes(id)) || "bett", 2.2));
  if (K.t > 26 && !K.w2)
    ((K.w2 = true),
      breakTo("Shut it! Runner, now, or it takes all of us!", "bett", 2.6),
      stageShake(0.7, 3),
      sfx("cloud", null, 0.8));
  const inside = BODY.x < -0.15; // prettier-ignore
  if (!K.shut) K.shut = breakActAdd({ say: "Shut the lock", at: [-0.12, 1.25, -0.98], near: 2.1, cone: 0.5, secs: 0.8, can: () => BODY.x < -0.1, tick: (k, on) => { if (on !== K.sh) ((K.sh = on), on ? handTouch(1, { at: [-0.1, 1.25, -0.98], n: [1, 0, 0], form: "grip" }, 0.3) : handFree(1)); }, done: () => (handFree(1, 0.6), breakLockShuts("you")) }); // prettier-ignore
  if (K.t > 33 && !inside && !K.drag) {
    // somebody has you by the collar
    K.drag = true;
    breakTo("Oh no you don't. Not you.", "bett", 2);
    breakGrip(7, { why: "Bett pulls you in", slow: 0.7, to: () => { const d = len2(-1 - BODY.x, -BODY.z) || 1, z = BODY.x < 1.2 || Math.abs(BODY.z) < 0.4 ? 0 : -BODY.z; return [(BODY.x > 0.9 && Math.abs(BODY.z) > 0.5 ? -1.6 : -3.4) * Math.min(1, d), z * 3]; } }); // prettier-ignore
  }
  if (K.drag && BODY.x < -0.8 && STAGE.grip && STAGE.grip.why === "Bett pulls you in") stageGrip(null);
  if ((K.t > 36 && inside) || K.t > 41) breakLockShuts("");
}
// over the sill: they go by you and find room
function breakComesIn(id, mine) {
  const B = BREAKN, K = B.lock, p = breakWho(id), n = K.in.length; // prettier-ignore
  K.in.push(id);
  if (mine) K.mine.push(id);
  breakActOff(K.act[id]);
  p.leanWant = 0;
  for (const i of [0, 1]) armRest(p, i, 0.4);
  const s = BREAK_IN[n], z = Math.sign(p.z) * 0.35; // prettier-ignore
  const over = [
    ["walk", [[0.9, z], [-0.7, z * 0.6], s || [-2.2, 0]], 2.1, 0],
    ...(s ? [["look", [3, 1.3, 0]]] : [["set", "hidden", true]]),
  ];
  actorRun(id, over);
  p.insist = time + 4;
  if (mine) breakTo({ oru: "In. That's one. That's one in.", lisk: "I've got you. No, you've got me. Good.", quill: "I had it all written down for this. It isn't like what I'd written.", nell: "Don't look at me, look at who's behind me!", jory: "...In.", ammet: "Me? There's others. All right. All right.", sethe: "I'd have walked. Next one.", breaka: "Is this west?", breakb: "Say when. Was that when?", hadek: "Mind the hinge." }[id] || "In!", id, 2); // prettier-ignore
}
function breakLockShuts(by) {
  const B = BREAKN, K = B.lock; // prettier-ignore
  if (B.gone || K.over) return;
  K.over = true;
  stageGrip(null);
  breakActs();
  doorSet(PLACE.doors.tail, false);
  // who is in is with you. Who isn't runs back: there is one door left, and somebody holds it
  const was = breakIs("with") || [], rest = B.wait.filter(id => !K.in.includes(id)); // prettier-ignore
  breakSay(
    "with",
    was.filter(id => id === "bett" || K.in.includes(id)),
  );
  (breakSay("mine", K.mine), breakSay("tug", K.tug), breakSay("left", rest));
  for (const id of rest) { const p = breakWho(id); if (p && !p.hidden) breakSend(id, 18.5, 0.3, 0, 3); } // prettier-ignore
  if (rest.includes("hadek")) breakSay("hadek", "stayed");
  sfx("gateShut", null, 0.9);
  worldAfter(0.9, () => (sfx("runtear", [4, 1, 0], 1), stageShake(0.9, 2), sfx("shiplost", null, 0.35)));
  worldAfter(1.6, () =>
    breakTo(
      rest.length
        ? "Back! This way. There's forty bunks, and they're made up. This way!"
        : "Is that everybody? ...Then that's everybody.",
      rest.length ? "toll" : "bett",
      3.4,
    ),
  );
  worldAfter(4.2, breakAway);
}

// ---------- alone, the end of it: she lets you go ----------
function breakAloneEnd() {
  const B = BREAKN;
  B.part = "dark";
  B.way = "alone";
  B.out = true;
  B.run = 0;
  (breakSay("with", ["bett"]), breakSay("toll", "let"), breakSay("hadek", "whole"));
  B.litTo = 0.8;
  B.litV = 0.1;
  B.dimTo = 0.4;
  hudLine("Your ship");
  score("grief", 4);
  const b = breakWho("bett");
  if (b) (personLook(b, "you"), actorRun("bett", [FOLK_POSE.neck, ["wait", 1.5], FOLK_POSE.low, ["look", "you"]]));
  worldAfter(4, () => (sfx("tailCreak", [22, 4, 0], 0.9), stageShake(0.25, 1.5)));
  // she could still ring, and she counts; and you hear that she stops counting
  worldAfter(
    9,
    () => breakOn() && !B.gone && breakTo("Twenty-eight. Twenty-nine. ...I never learned what comes after.", "toll", 4),
  );
  worldAfter(1.2, () => QUEST.on && saveNow());
}

// ---------- into your ship ----------
function breakAway() {
  const B = BREAKN;
  if (B.gone) return;
  B.gone = true;
  if (B.gateHeld) ((B.gateHeld = false), breakHeld("stayed"));
  if (!breakIs("hadek")) breakSay("hadek", breakIs("hadek.now") === "dead" ? "dead" : "stayed");
  hudLine("");
  breakActs();
  breakSay("part", "fly");
  factSet("break.gate", 0);
  // (the lock's one lamp goes with the quay it hung on)
  (sfx("gateShut", null, 0.9), sfx("cellOutSoft", null, 0.6));
  stageFade(0, 0.5);
  worldNear("breakfly", true);
  worldAfter(0.8, () =>
    worldJoin("breakfly", {
      then: () => ((BREAKF.on = true), breakFlyReady(), stageFade(1, 0.8), worldAfter(2.5, () => QUEST.on && saveNow())),
    }),
  );
}

// ---------- every frame ----------
function breakLights(now) {
  const B = BREAKN, N = breakN(), L = PLACE.L; // prettier-ignore
  const key = B.dim * 1e3 + B.wave * 7.77 + B.lit * 31.1;
  if (key === N.key && !now) return;
  N.key = key;
  for (const q of N.lamps) { const v = q.x > B.wave ? 0 : q.k * B.dim; if (v !== q.was) q.l.on = q.was = v; } // prettier-ignore
  // her windows, from below
  const k = B.lit * 6.2;
  N.lit.forEach((m, i) => (m.hidden = k < i + 0.6));
  L.core.forEach((l, i) => (l.on = clamp(k - i * 2, 0, 1) * 1.15));
  N.warm.on =
    B.part === "eve"
      ? B.lit * clamp(1.05 - B.dim, 0, 1)
      : B.part === "pic" && !B.outNow
        ? 0
        : clamp(k / 3, 0, 1) * (B.run ? 1 : 1 - 0.6 * Math.min(1, B.dim));
  L.bellow.on = 0.35 * B.dim + 0.7 * clamp(k, 0, 1);
}
function breakNightTick(dt) {
  const B = BREAKN, N = breakN(); // prettier-ignore
  if (!N || !N.lamps) return;
  B.t += dt;
  B.dt = dt;
  const to = (v, a, r) => v + clamp(a - v, -r * dt, r * dt);
  B.lit = to(B.lit, B.litTo, B.litV || 0.125);
  B.dim = to(B.dim, B.dimTo, 0.6);
  B.amber = to(B.amber, B.amberTo ?? 0, 0.8);
  B.bulb = to(B.bulb ?? 1, B.bulbTo ?? 1, 1.6);
  breakLights();
  for (const l of N.bulbs) l.on = B.bulb * (B.wave < 51 ? 0 : 1);
  for (const l of N.sides) l.on = B.bulb * (B.wave < 51 || B.part !== "eve" ? 0 : B.sup ? 1 : 0.75);
  N.on.hidden = B.bulb < 0.3 || B.wave < 51;
  N.faces.forEach((l, i) => (l.on = B.amber * (0.86 + 0.14 * Math.sin(B.t * 2.1 + i * 1.7))));
  if (B.amber > 0.05) for (const p of PEOPLE) if (p.ring && p.ring.lit) p.ring.t = 0; // (nobody's blinks now: they all burn)
  // each of them carries its own
  for (const q of N.ambers) {
    const p = B.amber > 0.05 ? breakWho(q.id) : null, r = p && !p.hidden && p.ring && p.ring.lit ? p.ring : null; // prettier-ignore
    q.m.hidden = !r;
    if (!r) continue;
    const M = r.movers[0].mat, z = r.R * 1.06 + 0.02; // prettier-ignore
    q.m.mat.set(M);
    for (let i = 0; i < 3; i++) q.m.at[i] = q.m.mat[12 + i] = M[12 + i] + M[8 + i] * z;
  }
  // up from a seat as soon as you want to go
  if (breakSeated() && BODY.pose.t > 2 && (INPUT.f || INPUT.s || KEYS.Space)) breakRise();
  breakActTick();
  breakSwitchTick(dt);
  breakSupperTick(dt);
  breakChairTick(dt);
  breakPicTick(dt);
  if (B.hf && !B.hf.dead && B.hf.hp < 4 && !B.hf.breakDown) breakKnees(B.hf);
  breakSneak(dt);
  breakFallTick(dt);
  // the lines nobody walks tonight
  if ((B.part === "eve" || B.part === "dark") && !B.run && (B.creak = (B.creak ?? 14) - dt) < 0) {
    B.creak = (B.part === "dark" ? 4 : 17) + Math.random() * 8;
    sfx(["tailCreak", "takencreak"][Math.floor(Math.random() * 2)], [45, 18, -14], B.part === "dark" ? 0.9 : 0.4);
    if (B.part === "dark") stageShake(0.12, 1.4);
    else if (breakTold("creak"))
      worldAfter(1.5, () => hudTell("Somewhere up north a line groans. Nobody gets up to see to it", 4));
  }
  if (B.part === "eve" && !B.sup && !B.out && !B.sw && !TALK.on && (B.chat = (B.chat ?? 20) - dt) < 0) { B.chat = 22 + Math.random() * 16; const c = BREAK_CHAT[(B.chatN = (B.chatN ?? -1) + 1)]; if (c && breakWho(c[0])) say(breakWho(c[0]), c[1], 3); } // prettier-ignore
  if (B.run) breakRunTick(dt);
  breakLockTick(dt);
  if (B.run && BODY.x < 13 && !B.sefa && breakWho("lungsefa")) {
    B.sefa = true;
    say(breakWho("lungsefa"), "Nineteen, all in. I've counted, and Teo's counted. Come on, and mind the step.", 3.5);
    actorRun("lungsefa", [
      ["wait", 3],
      [
        "walk",
        [
          [2.4, -0.6],
          [0.6, 0],
          [-1.2, 0.2],
        ],
        1.5,
        Math.PI,
      ],
      ["set", "hidden", true],
    ]);
  }
  // the gate
  const g = [2.76, 1.66, 0.06][B.gateTo];
  if (N.gate.at[1] !== g) { N.gate.at[1] = to(N.gate.at[1], g, B.gateTo === 2 ? 7 : 2.4); N.gate.mat[13] = N.gate.at[1]; } // prettier-ignore
  // the bells of the Whole, once she means it
  N.bells.on = B.run ? clamp((B.run - 6) / 20, 0, 1) * (0.8 + 0.2 * Math.random()) : 0;
}
// nobody dares to move: not a finger, not a breath
{
  const pose = personPose;
  personPose = (p, dt) => pose(p, BREAKN.still && breakOn() ? 0 : dt);
}

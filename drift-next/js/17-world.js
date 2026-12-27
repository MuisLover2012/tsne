// ===== world: from one place to the next with nothing loading. The next place is made a little every frame while you are still in
// this one, and the two are changed over while you stand in a closed spot (a lift car) that looks the same in both. See NOTES-2.md, "Well" =====
const WORLD = {
  next: null, // the place being made: { id, work, ready, kept }
  budget: 1.6, // ms of each frame that may go into it
  hurry: 5, // the same, once you wait for it
  scrap: [], // what is left of the place you came from, thrown away a little at a time
  worst: 0, // the longest frame's work so far, ms (for the tools)
  mem: {}, // what places you left keep of their people ({ name: value }), given back when you return
  later: [], // what is to happen when something is so: { place, when, then }
  swap: 0, // how long the last change-over took, ms
};
const WAIT = "wait"; // (what a step of the making says when it was work for the card: no more of that in this frame, or in three when you wait)
// a place whose making is spread out: `make` is a generator that stops (`yield`) after every ms or so of work and returns what addPlace's would
function addPlaceSteps(id, make) {
  addPlace(id, () => runAll(make()));
  PLACES[id].steps = make;
}

// ---------- two places side by side: everything the game keeps about "the place", to be changed over as one ----------
const KEPT_DRAW = ["packs", "lamps", "far", "age", "faceOf", "still", "slots", "near", "fresh"],
  KEPT_SCENES = ["place", "list", "actors", "items", "flags", "acc", "used", "keeps"];
// an empty set of it, for a place that is still to be made
const worldEmpty = () => ({
  place: null,
  solids: new Map(),
  people: [],
  obstacles: new Float64Array(0),
  draw: { packs: [], lamps: [], far: null, age: null, faceOf: null, still: null, slots: [], near: null, fresh: false },
  scenes: { place: null, list: {}, actors: {}, items: {}, flags: {}, acc: 0, used: false, keeps: [] },
});
// change what the game works on for what is in `k`; `k` then holds what there was
function worldTurn(k) {
  const place = PLACE,
    solids = SOLID.still,
    obstacles = SOLIDS;
  PLACE = k.place;
  SOLID.still = k.solids;
  SOLIDS = k.obstacles;
  k.place = place;
  k.solids = solids;
  k.obstacles = obstacles;
  for (const n of KEPT_DRAW) {
    const v = DRAW[n];
    DRAW[n] = k.draw[n];
    k.draw[n] = v;
  }
  for (const n of KEPT_SCENES) {
    const v = SCENES[n];
    SCENES[n] = k.scenes[n];
    k.scenes[n] = v;
  }
  const was = PEOPLE.splice(0, PEOPLE.length, ...k.people); // (the list itself is shared by everyone, so what is on it changes)
  k.people = was;
}

// ---------- making the next place ----------
// all the work of opening place `id`, in small steps
function* worldMake(id) {
  const make = PLACES[id],
    made = make.steps ? yield* make.steps() : make();
  PLACE = { id, movers: [], uses: [], ...made };
  PLACE.story ||= PLACE.spots || {};
  boxesBuild(); // (what opens: 49b)
  yield;
  yield* solidSteps();
  if (PLACE.fight && !PLACE.tailW) (PLACE.navDone = yield* navSteps()); // (where they can walk: 22)
  yield* sceneSteps();
  if (PLACE.cards) (yield* cardsSteps(), yield); // (the table's cards and chips: 25b)
  yield* gearSteps(); // (what lies about: 38)
  yield* armsSteps(); // (and the weapons: 43)
  breakReady();
  yield* placeSteps();
  // its lamps' shadows, which a place opened at once draws in its first frame
  moversLook();
  for (const l of DRAW.lamps) {
    if (l.map < 0) continue;
    yield;
    shadowsStart();
    shadowMap(l, false);
    gl.disable(gl.POLYGON_OFFSET_FILL);
    l.stale = false;
    yield WAIT; // (little work for us, much for the card: one a frame)
  }
  yield;
  DRAW.fresh = false;
  // the echoes of its rooms
  if (SOUND.g) for (const r of PLACE.rooms) (yield* soundRoomSteps(...soundEchoOf(SOUND.g, r)), yield);
}
// start making place `id` (nothing happens if it is being made already)
// `fast`: you wait for it, so more of each frame goes into it
function worldNear(id, fast) {
  if (WORLD.next && WORLD.next.id === id) return void (WORLD.next.fast ||= fast);
  if (!PLACES[id]) return;
  worldDrop();
  WORLD.next = { fast, id, from: PLACE, work: worldMake(id), ready: false, kept: worldEmpty(), wait: null };
}
// does `name` (saveable in 13) belong to the place being made? It is not to be saved yet
const worldKeeps = name => !!WORLD.next && (WORLD.next.kept.scenes.keeps || []).includes(name);
const worldReady = id => !!(WORLD.next && WORLD.next.id === id && WORLD.next.ready);
// give up the place that was being made
function worldDrop() {
  if (!WORLD.next) return;
  WORLD.scrap.push(WORLD.next.kept);
  WORLD.next = null;
}
// go over to place `id` as soon as it is ready. o: { move: [dx, dy, dz] how much further on you stand in its metres, then: called right after }
function worldJoin(id, o = {}) {
  worldNear(id);
  WORLD.next.wait = o;
}
// the change-over: your body, speed, look, hands and step stay as they are; only what is round you is another
function worldSwap() {
  const t0 = performance.now(),
    { kept, wait } = WORLD.next,
    [dx, dy, dz] = wait.move || [0, 0, 0],
    old = PLACE,
    mine = old.movers.filter(m => m.eye || m.self),
    packs = mine.map(m => m.gpu),
    mate = withLeave();
  WORLD.next = null;
  for (const n of SCENES.keeps || []) if (KEPT[n] && KEPT[n].save) WORLD.mem[n] = KEPT[n].save();
  worldTurn(kept);
  // your hands and body come along, with what the card has of them
  for (const m of mine) if (!PLACE.movers.includes(m)) PLACE.movers.push(m);
  for (const p of packs) if (p) DRAW.packs.push(p);
  kept.draw.packs = kept.draw.packs.filter(p => !packs.includes(p));
  old.movers = old.movers.filter(m => !mine.includes(m));
  const b = BODY;
  ((b.x += dx), (b.y += dy), (b.z += dz), (b.old[0] += dx), (b.old[1] += dy), (b.old[2] += dz));
  const here = roomAt(b.x, b.y + 1, b.z) || PLACE.rooms[0];
  for (const m of mine) {
    m.room = here;
    if (m.self && m.mat) ((m.mat[12] += dx), (m.mat[13] += dy), (m.mat[14] += dz));
  }
  SELF.among = PLACE.movers;
  USE = null;
  if (!HANDS.hold || !mine.includes(HANDS.hold)) HANDS.hold = null;
  for (const h of HUD.bubbles) h.t = 0;
  DRAW.fresh = true; // (nothing of it is stale but the shadows of what moves near you: made at once)
  for (const n of kept.scenes.keeps || []) if (!(SCENES.keeps || []).includes(n)) delete KEPT[n]; // (the old place's people are not saved any more)
  callSafe("questUses", questUses);
  if (PLACE.ready) callSafe("ready", PLACE.ready);
  for (const n of SCENES.keeps || []) if (n in WORLD.mem && KEPT[n] && KEPT[n].load) KEPT[n].load(WORLD.mem[n]);
  withArrive(mate, dx, dz);
  WORLD.scrap.push(kept);
  if (wait.then) wait.then();
  WORLD.swap = performance.now() - t0;
}
// throw away a little of what is left of old places: what the card holds of them
function worldScrap() {
  const k = WORLD.scrap[0],
    d = k.draw;
  for (let i = 0; i < 6 && d.packs.length; i++) {
    const p = d.packs.pop();
    for (const c of p.chunks) gl.deleteVertexArray(c.vao);
    gl.deleteBuffer(p.buf);
  }
  if (d.packs.length) return;
  if (d.still) gl.deleteTexture(d.still.tex);
  if (d.near) gl.deleteTexture(d.near);
  WORLD.scrap.shift();
}
// every frame. A place says where its neighbours begin to be made: `next: [{ id, box: [x0, z0, x1, z1] }]`
function worldTick(dt = 0) {
  for (let i = WORLD.later.length; i--; ) {
    const l = WORLD.later[i];
    if (l.place !== PLACE) WORLD.later.splice(i, 1);
    else if ((l.t += dt) && l.when(l.t)) (WORLD.later.splice(i, 1), l.then());
  }
  lockWalk();
  if (DRAW.lost) return void (WORLD.next = null);
  const t0 = performance.now();
  if (WORLD.next && WORLD.next.from !== PLACE) worldDrop(); // (another place was opened meanwhile)
  if (!WORLD.next && PLACE.next)
    for (const n of PLACE.next) if (BODY.x > n.box[0] && BODY.z > n.box[1] && BODY.x < n.box[2] && BODY.z < n.box[3]) worldNear(n.id);
  const N = WORLD.next;
  if (N && !N.ready) {
    const most = N.wait || N.fast ? WORLD.hurry : WORLD.budget;
    worldTurn(N.kept);
    try {
      for (let left = N.wait || N.fast ? 3 : 1; !N.ready && left && performance.now() - t0 < most; ) {
        const step = N.work.next();
        if (step.done) N.ready = true;
        else if (step.value === WAIT) left--;
      }
    } catch (e) {
      console.error("fault while making " + N.id + ": " + e.message + "\n" + e.stack);
      N.broken = true;
    }
    worldTurn(N.kept);
    if (N.broken) worldDrop();
  } else if (N && N.wait) worldSwap();
  else if (WORLD.scrap.length) worldScrap();
  const ms = performance.now() - t0;
  if (ms > WORLD.worst) WORLD.worst = ms;
}
// call `then` as soon as `when(seconds since now)` is true; forgotten if you are in another place by then
const worldWhen = (when, then) => WORLD.later.push({ place: PLACE, when, then, t: 0 });
const worldAfter = (secs, then) => worldWhen(t => t >= secs, then);

// ---------- a lock: a small room between two doors that is the same in two places. Door d leads on to place `id`: using it shuts `other`
// behind you, and once that is shut you are in the other place (`move` further on), where the door of the same name opens. Both doors have their row in uses ----------
const LOCK = { on: false };
function lockUses(d, other, id, room, move) {
  doorUse(other);
  doorUse(d);
  d.leads = true; // (behind it is nothing in this place)
  const u = PLACE.uses[PLACE.uses.length - 1],
    say = u.say,
    inside = () => roomAt(BODY.x, BODY.y + 1, BODY.z) === room;
  LOCK.on = false;
  u.say = () => (LOCK.on ? "" : say());
  u.say2 = null;
  u.go = () => {
    if (LOCK.on || !inside()) return;
    LOCK.on = true;
    worldNear(id, true);
    worldWhen(() => withIn(room), () => LOCK.on && doorSet(other, false)); // (who walks with you comes in first)
    worldWhen(
      () => !inside() || (other.open === 0 && other.want === 0 && withIn(room) && worldReady(id)),
      () => {
        LOCK.on = false;
        if (inside()) worldJoin(id, { move, then: () => doorSet(PLACE.doors[d.name], true) });
      },
    );
  };
  d.through = () => inside() && u.go();
}
// between two places the door ahead opens by itself as you walk at it: in so small a room you would only stare at a wall
function lockWalk() {
  if (LOCK.on || BODY.pace < 0.3 || BODY.pose || TALK.on || ACT) return;
  for (const k in PLACE.doors) {
    const d = PLACE.doors[k], ax = d.axis || 0, off = d.through ? d.at[2 - ax] - (ax ? BODY.x : BODY.z) : 9; // prettier-ignore
    if (Math.abs(off) < 1.7 && (ax ? Math.cos(BODY.yaw) : Math.sin(BODY.yaw)) * Math.sign(off) > 0.6) d.through();
  }
}

// ---------- the lift: a car that is the same in every place it stops, so you can be moved from one to the next inside it ----------
const LIFT = { x0: 56.5, z0: 0.4, x1: 59.1, z1: 3, door: 56.25, mid: 1.7, top: 2.12 };
// the car, in room `room`, its floor at y: walls, rail, panel, lamp and a sliding gate of bars. All of it moves as one. n: the number on its panel
function liftCar(room, movers, y, n) {
  const car = new Mover("car", room, [0, y, 0]),
    c = { bounds: room.bounds, name: room.name, box: (...a) => car.box(...a), lamp: (x, h, z, o) => room.lamp(x, h + y, z, o) },
    { x0, z0, x1, z1 } = LIFT,
    M = [0.5, 0.44, 0.38],
    p = { kind: "pressed", c: M, plate: 1.3, top: 2.18, mix: 0 };
  deckAndRoof(c, x0, z0, x1, z1, 2.45, { plate: 1.3, c: [0.33, 0.34, 0.4], roof: [0.36, 0.35, 0.38] });
  c.box(56.3, -0.05, 0.6, x0, 0.004, 2.8, 15, { kind: "deck" });
  hullWall(c, "W", x0, z0, z1, 2.45, [[0.6, 2.8, 2.12]], p);
  const cn = hullWall(c, "N", z0, x0, x1, 2.45, [], p),
    cs = hullWall(c, "S", z1, x0, x1, 2.45, [], p),
    ce = hullWall(c, "E", x1, z0, z1, 2.45, [], p);
  const lamp = ceilingLamp(c, 57.8, 1.7, 2.45, { w: 1.2, d: 0.5, power: 4, reach: 5.5, c: [1, 0.84, 0.62] });
  for (const [put, a, b] of [
    [cn, 56.7, 58.9],
    [ce, 0.62, 2.78],
    [cs, 57.5, 58.9],
  ]) {
    put(a, 0.98, 0.075, b, 1.02, 0.115, 13, { solid: false, wear: 1 });
    for (const q of [a + 0.1, (a + b) / 2, b - 0.1]) put(q - 0.02, 0.97, 0, q + 0.02, 1.0, 0.09, 15, SOFT);
  }
  cs(56.86, 1.0, 0, 57.2, 1.66, 0.06, [0.62, 0.64, 0.68], { solid: false, wear: 0.7 });
  cs(56.9, 1.32, 0.06, 57.16, 1.62, 0.064, BLACK, SOFT);
  digits(cs, n, 57.03, 1.36, 0.064, 0.2, [1, 0.62, 0.22], -1, { glow: 0.08 });
  for (const x of [56.95, 57.03, 57.11]) cs(x - 0.025, 1.16, 0.06, x + 0.025, 1.21, 0.075, [1, 0.6, 0.24], { glow: 0.05, solid: false, lampless: true });
  paperSheet(ce, 0.95, 1.55, 0.26, 0.36, 88, { d: 0.05 });
  streaks(cn, 57.6, 2.1, 0.5, 0.9, 0.05);
  streaks(ce, 2.3, 2.1, 0.4, 1.2, 0.05);
  tapeCross(cn, 58.5, 1.5, 0.3, 0.052);
  // the gate: two frames of bars that run into the front wall
  const gates = [-1, 1].map(q => {
    const g = new Mover("gate" + (q < 0 ? "A" : "B"), room, [56.4, y, LIFT.mid]),
      f = [0.46, 0.33, 0.22];
    for (const h of [0.03, 1.02, 2.04]) g.box(-0.022, h, 0, 0.022, h + 0.05, q * 1.1, f, { wear: 1 });
    // (every third bar goes all the way up, so you can look out between them)
    for (let i = 0; i < 9; i++) g.box(-0.011, 0.08, q * (0.012 + i * 0.132), 0.011, i % 4 ? 1.02 : 2.04, q * (0.034 + i * 0.132), i ? [0.34, 0.33, 0.37] : f, { wear: 0.9 });
    movers.push(g);
    return g;
  });
  movers.push(car);
  const L = { car, gates, lamp, room, y, v: 0, stands: [car, ...gates], panel: { at: [57.03, 1.185 + y, 2.925], n: [0, 0, -1] } };
  L.gate = open => gates.forEach((g, i) => (g.at[2] = LIFT.mid + (i ? 1 : -1) * open * 1.08));
  L.gate(1);
  return L;
}
// the two leaves in the wall before the shaft, on the floor at y; the car's gate goes with them if `gate` is given
function liftDoors(room, movers, y, open, gate) {
  return [-1, 1].map(q => {
    const d = new Mover("lift" + (q < 0 ? "A" : "B"), room, [LIFT.door, y, LIFT.mid]);
    d.box(-0.03, 0.006, 0, 0.03, 2.12, q * 1.1, [0.5, 0.52, 0.57], { wear: 0.7 });
    for (const f of [-1, 1]) {
      d.box(f * 0.03, 0.15, q * 0.12, f * 0.036, 1.0, q * 0.98, [0.42, 0.44, 0.5], { solid: false, wear: 0.9 });
      d.box(f * 0.03, 1.1, q * 0.12, f * 0.036, 2.0, q * 0.98, [0.42, 0.44, 0.5], { solid: false, wear: 0.9 });
      d.box(f * 0.03, 0.006, q * 0.004, f * 0.034, 2.12, q * 0.05, [0.86, 0.6, 0.22], { kind: "hazard", solid: false });
    }
    Object.assign(d, { shut: LIFT.mid, axis: 2, wide: q * 1.08, half: 1.3, rate: 0.75, fixed: true, open, want: open, lift: true, touch: [] });
    d.tick = dt => (doorTick(d, dt), gate && q > 0 && gate(d.open));
    d.tick(0);
    movers.push(d);
    return d;
  });
}
// do you stand in the car
const liftIn = () => BODY.x > LIFT.x0 + 0.05 && BODY.x < LIFT.x1 && BODY.z > LIFT.z0 && BODY.z < LIFT.z1;
// the doors shut, and then the car goes: `go`. If you are not in it they open again
function liftLeave(doors, go) {
  for (const d of doors) doorSet(d, false);
  worldWhen(
    () => doors.every(d => d.open === 0),
    () => (liftIn() ? go() : doors.forEach(d => doorSet(d, true))),
  );
}
// put car L at height y, and you with it if you stand in it
function liftMove(L, y) {
  const dy = y - L.y,
    B = BODY,
    b = L.room.bounds;
  L.y = y;
  for (const m of L.stands) m.at[1] += dy;
  L.lamp.at[1] += dy;
  L.lamp.mat = lampMat(L.lamp);
  L.panel.at[1] += dy;
  b[4] = y - 1;
  b[5] = y + 2.7;
  if (B.x > LIFT.x0 - 0.3 && B.x < LIFT.x1 && B.z > LIFT.z0 && B.z < LIFT.z1 && Math.abs(B.y - (y - dy)) < 1) ((B.y += dy), (B.old[1] += dy));
}

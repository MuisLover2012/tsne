// ===== tail: the Scrap Tail, dead ships made new for each run. This file is what its makers agreed on: chance by seed, the lists, and what a plan is. See TAIL.md =====
// Lists filled by content: hulls and rooms (Yards), troubles (Maker), tales, asides, rigs, company (Teller)
const TAIL = { hulls: {}, rooms: {}, troubles: {}, tales: {}, asides: {}, rigs: {}, company: {}, run: null, plan: null, deck: 0 };
const tailList = kind => (id, d) => (TAIL[kind][id] = Object.assign(d, { id }));
// a hull: { name, say, names: [ship names], shape(P, rnd) or shape: "spine" | "ring" | "halls" | "winding" | "mirror" | "hub", pal: { wall, trim, paint, dark, lamp: [r,g,b], amb }, rooms: [start], tick(dt) }
const addHull = tailList("hulls");
// a kind of room: { hulls: ["hauler"], role: "entry" | "way" | "side" | "rest" | "heart" | "goal" | "hall" | "set", w: [least, most], d: [least, most], h, most: how many on a deck (1),
//   holds: ["body", "log", "person", "kit", "thing", "aside"] what a tale may put here, build(K) }. K: see tailKit in 52
const addTailRoom = tailList("rooms");
// what is wrong with the ship: { say (as the chart tells it), hulls (or all), plan(P, rnd) changes the plan, build(W) dresses it, tick(dt, W) }
const addTrouble = tailList("troubles");
// a story: { hull, ship, radio (its last words, for the chart), truths: { id: {...} }, beats: [{ id, room: role or kind, after: beat id, what(T) }], people, end } (56)
const addTale = tailList("tales");
// a tiny scene without a quest: { rooms (roles or kinds), size: [w, d], build(K, at), say } ; rigs: { name, say, on(), off(), tick(dt) } ; company: { say, weight, place(P, rnd) }
const addAside = tailList("asides");
const addRig = tailList("rigs");
const addCompany = tailList("company");

// ---------- chance by seed: the same seed is the same ship, always. Never Math.random in anything that is planned or built ----------
// tailRnd(seed): r() 0..1; r.int(a, b) both ends in; r.pick(list); r.mix(list) a new list; r.odds(p); r.weigh([[thing, weight]...]); r.fork("word") a chance of its own, so that one maker's draws never shift another's
function tailRnd(seed) {
  let s = typeof seed === "string" ? tailWord(seed) : seed >>> 0;
  const key = s,
    r = () => {
      s = (s + 0x6d2b79f5) >>> 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
  r.pick = list => list[Math.floor(r() * list.length)];
  r.odds = p => r() < p;
  r.mix = list => {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  r.weigh = rows => {
    let n = r() * rows.reduce((a, q) => a + q[1], 0);
    for (const [thing, w] of rows) if ((n -= w) <= 0) return thing;
    return rows[rows.length - 1][0];
  };
  r.fork = word => tailRnd((key ^ tailWord(word)) >>> 0);
  return r;
}
// a word as a number
function tailWord(w) {
  let h = 2166136261;
  for (let i = 0; i < w.length; i++) h = Math.imul(h ^ w.charCodeAt(i), 16777619);
  return h >>> 0;
}
// a deck of cards that is remembered in the save: tailDraw("asides", ids, r) gives one not yet seen; when all have been, the deck is new again (but never the last one first)
function tailDraw(deck, ids, r) {
  const seen = (tailKept().seen[deck] ||= []),
    left = ids.filter(id => !seen.includes(id));
  if (!left.length && ids.length) {
    const last = seen[seen.length - 1];
    seen.length = 0;
    left.push(...(ids.length > 1 ? ids.filter(id => id !== last) : ids));
  }
  if (!left.length) return null;
  const id = r.pick(left);
  seen.push(id);
  return id;
}
// what stays of the Tail between runs, one fact of the ledger, so it is saved with everything else
const tailKept = () => (LEDGER.facts.tail ||= { seen: {}, tales: {}, pages: [], parts: 0, kept: [], runs: 0, falls: 0, seed: Math.floor(Math.random() * 4294967296), chart: null });

// ---------- what a plan is (51 makes it, 52 builds it, 56 fills it). Plain data only: it can be saved, tested and drawn without a picture ----------
// RUN   { seed, hull, ship: name, tale, truth, troubles: [ids], company: id, reach: 0..2, decks: [DECK], keys: {} }
// DECK  { n, rooms: [ROOM], doors: [DOOR], entry: room id, exit: room id (lift or crossing to the next deck, or the short way back), bounds: [x0, z0, x1, z1] }
// ROOM  { id, kind, role, x0, z0, x1, z1, h, dist (doors from the entry), heat: 0..1 (how tense), air: true | false, power: section number, tags: [], put: [PUT] }   metres, inside measures, whole halves (0.5)
// DOOR  { id, a, b (room ids), ax: 0 (in a wall that runs along x) | 2 (along z), line (the middle of the wall), at (middle of the hole along the wall), w, kind: "door" | "arch" | "crawl" | "gate" | "breach" | "hatch",
//         lock: null | { by: "key" | "power" | "jam" | "person" | "far" (opens from the other side only), key: id, other: "crawl" | "force" | "rig" } , main: is it on the way to the goal }
// PUT   { what: "beat" | "aside" | "kit" | "key" | "foe" | "loot" | "person" | "bottle" | "cut", id, spot: [x, z, yaw] (the builder finds it when it is missing), data }
// Neighbouring rooms stand 0.5 apart (each wall 0.25). x east, z south, floor at y 0.

// ---------- K: what a room, an aside or a trouble is built with (tailKit in 52 makes it; one per room) ----------
// K.r         the Room (Boxes): K.r.box(...), K.r.lamp(...), modelAt(K.r, ...) and all of 05-kit take world metres
// K.room      its ROOM of the plan; K.x0 K.z0 K.x1 K.z1 K.h K.w K.d; K.hull (its entry in TAIL.hulls), K.pal; K.rnd (a chance of its own); K.plan, K.run
// K.wall      { N, S, W, E }: the `put` of each wall. The shell (floor, roof, walls with their holes, doors) is ALREADY built by 52 before build(K) is called; a room kind may set `shell: "own"` and do it itself
// K.doors     this room's doors: [{ door, side: "N", at, w, x, z, inX, inZ }]   (inX, inZ: a spot 0.9 m inside)
// K.clear     K.clear(x0, z0, x1, z1) true when nothing stands there and no way between doors is blocked by it; K.take(x0, z0, x1, z1) marks it as used. Ask before anything solid is put down
// K.along(len, deep, o) finds a free stretch of wall: { side, a, b, put, x0, z0, x1, z1, yaw } or null (o: { side, not: ["N"], far: bool }); K.spot(w, d, o) a free piece of floor: { x, z, yaw } or null. Both also take it
// K.mover(m)  adds a mover; K.use(row) adds a row of uses; K.tick(fn) runs every frame while you are in the place; K.onEnter(fn) once, the first time you come in
// K.light(l, o) a lamp that belongs to the ship's power (goes with K.room.power, with "dead dark"); o.own: true for one on its own cell
// K.puts(what) the PUTs of this room of that kind; K.place(put, x, z, yaw, y) says where it came to stand (tables, bunks: y the height of the top)
// K.say(id, words) registers something to be read or looked at here: a uses row with words; K.steam(x, z, r)
// build(K) may be a generator: yield after every 1 ms of work or so.
// At run time: TAIL.at (the ROOM you are in), tailRoomOf(x, z), tailPower(section, on), tailOpen(doorId), tailShut(doorId), tailFoeAt(roomId, kind), tailNoise(x, z, m)
// Events, so that nobody has to call another's code: tailEmit("name", data), tailOn("name", fn). Known: "enter" {room, first}, "beat" {id}, "take" {put}, "foeDown" {foe}, "unlock" {door}, "power" {section, on}, "air" {left}, "fall", "leave" {how}, "deck" {n}
const TAIL_EARS = {};
const tailOn = (name, fn) => (TAIL_EARS[name] ||= []).push(fn);
const tailEmit = (name, d) => (TAIL_EARS[name] || []).forEach(fn => fn(d));
// Who starts what: 55 calls tailRunMake(seed, wish) (51) -> RUN, then tailGo(run, deck) (52), which fills the places "tailA" and "tailB" (by turns, so the next deck is made while you walk this one).
// 55 gives the places' start: tailBuilt(W) is called by 52 when a deck is ready, tailTick(dt, W) every frame. W: { plan, run, kits: { roomId: K }, place }
// The tug is the place "tug". Its lock is a room at x -3..0, z -1.5..1.5 with door "ship" at x -3 side and door "tail" at the x 0 side; every deck's entry has the same lock at the same metres (tailLock(rooms, movers, doors) in content/tail/tug.js), so that worldJoin moves nothing.

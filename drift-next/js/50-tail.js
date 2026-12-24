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
const tailKept = () =>
  (LEDGER.facts.tail ||= {
    seen: {},
    tales: {},
    pages: [],
    parts: 0,
    kept: [],
    runs: 0,
    falls: 0,
    seed: Math.floor(Math.random() * 4294967296),
    chart: null,
  });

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

// ---------- added by Yards (content/tail/hulls.js): what a hull gives the builder, so that no hull is another one in a new paint. All of it may be missing (then: the kit's own) ----------
// hull.wall(r, side, line, a, b, h, holes, o) -> put    ONE wall of the shell, instead of hullWall (same arguments; holes [[a, b, top, foot]]; o: { room: ROOM, rnd }). Every hull has it. 52 calls it four times a room
// hull.deck(r, x0, z0, x1, z1, h, o)                    its floor and ceiling, instead of deckAndRoof (o: { room: ROOM, rnd })
// hull.arch(r, ax, line, a, b, top)                     the frame of an open way ("arch", "breach") through both walls (line: the middle between them, ax 0: walls run along x, 2: along z), floor of the gap too
// hull.leaf                                             the colour of its door leaves ({ c } for slideDoor); hull.gate(d, w, top): fills Mover d (its zero: the middle of the hole, on the floor; along x) with the leaf of a door of kind "gate"
// hull.amb, hull.haze                                   for new Room(...) and room.haze; hull.h: [least, most] height when a kind of room gives none; hull.top: how high its doorways are (2.17 when missing)
// hull.built(W)                                         called by 52 once when a deck stands (its uses and movers may still be added to W.place); hull.tick(dt, W) every frame in it
// hull.notice(foe, d)                                   a factor for P.notice (growth that hides you); hull.enter(room) not needed: tailOn("enter")
// A room kind may have `air: true` (you breathe there for free), `lit: false` (nobody expects a lamp), `tall: true` (h goes over 5 m), `edge: "out"` (it wants one wall at the outside of the plan, for a window)

// ---------- added by the Teller (24 Dec): how what I write reaches your plan, your rooms and the tug. Nothing above changes ----------
// FOR 51 (the plan). A tale is read like this: beats: [{ id, room, after, size: [w, d], floor: true, deck, spare }]
//   room   a role, a kind, or a list of either, best first ("heart", ["hall", "way"]). Give the first that fits; when none does, any room that is big enough and may hold "beat"
//   after  the id of a beat that must lie nearer to the entry (by `dist`), so that you come past them in order; without it the place is free
//   size   metres of floor it wants, 1.0 deep at least. floor: true = in the open, free on all sides; else its back is against a wall. deck: on that deck when there are more (else the last)
//   spare  true: may be left out when there is no place. All others must be there, always
//   apart: "ID"  not in the same room as that beat; near: "ID" the same room, or next door;  who: true = it is a living person's place (no foe's round through it)
//   Put down PUT { what: "beat", id, need: [w, d] } (one more kind of field). tale.want: { decks: [1, 2], troubles: [ids it goes well with], not: [ids it breaks on], company: [ids], rooms: [least, most] } is what else it asks
//   For the rest just say where: PUT { what: "aside" | "kit" | "loot" | "cut", id: "" }. Which one it is I fill in: 55 calls tailRunMake, then tailFill(run) (56), once, and the filled run is what gets built and saved.
//   About 1 aside for every 3 rooms, 1 or 2 kits a deck, 1 cut in the last deck (its main feed, off the way), 1 to 3 loot a deck in dead ends.
//   company.place(P, rnd) puts its own foes: PUT { what: "foe", id: name, spot, data: { kind, round: [[roomId or x, z]...] or null, later: true (made, but away until 55 calls them in) } }
// FOR 52 (building). After a room's own build(K), for each of its puts:  if (typeof tailPut === "function") yield* tailPut(K, put)   It builds beat, aside, kit, loot and cut by itself, and leaves key, foe, bottle to you (52/53).
//   K.who(d)  a living person of this place, as a row of `people` in addLife ({ id, ...FOLK.x, x, z, yaw, y, seat }), with d.acts = steps they do over and over. They are made with the place, like all others
//   P.again (down in a fight) calls tailFell("fight"); out of air: tailFell("air") (55). K.use(row) as in 09. Loose things are movers: K.mover(new Mover(...))
//   TAIL.run is there before the place is made, also after loading a save (55 sees to that). What is gone or open must be asked, not remembered: run.done["door:ID"], run.done["put:ID"]; tailDone(key) sets it (56) and it is saved
// THE LOCK. 55 gives the two doors of it their uses, in the tug (when PLACE.tail is there) and in each entry (in tailBuilt). Neither of you need do so
// FOR the tug. The place says PLACE.tail = { chart: { at: [x, y, z] middle of the table top, w, d }, bett: [x, z, yaw] where they stand at it, bettSeat: { x, z, h, yaw } or null, guests: [[x, z, yaw], ...] five free spots for people who come to live here,
//   shelf: [[x, y, z], ...] ten spots for things with a story, wall: [[x, y, z, yaw], ...] twelve spots to pin a page on, bench: [x, y, z] where a rig is taken apart, plant: [x, z] a free half metre on the floor by a lamp, bunk: [x, z, yaw] where you wake after a fall }
// tailLock({ ship: Room | null, tail: Room | null }, movers, doors) (tug.js) makes the Room "lock" and returns it; doors.ship, doors.tail. In a deck: { ship: null, tail: the entry's Room }. Its door "tail" stands at x 0.25, z 0;
//   it has windows north and south, so nothing of a deck may stand at x under 0.5. The entry room of a deck is x0 = 0.5, with its door in side "W" at z 0. A deck with `space: yield* tailSpace()` (54) has something behind the glass.
// The tug's hooks for the Teller: TAIL_TUG in tug.js (chartSay/chartGo, helmSay/helmGo, benchSay/benchGo, bunkSay/bunkGo, spots); tailBring(thing id) fills the shelf; tailKept().guests = [id or null, id or null] opens their curtains;
//   tailTugTick(dt, kit) is called every frame in the tug if you define it; tailWinch(kit, turns a second, dt) turns the drum.
// FROM the Maker (51, 52, 53), more in NOTES-5.md "Maker":
//   tailNear(run, deck) makes a deck ahead in small steps, tailGo(run, deck) goes there (what is not ready is made at once). TAIL.W is the deck you are in: W.plan, W.doors[id], W.kits[roomId], W.power, W.rooms
//   tailUnlock(TAIL.W.doors[id], how), tailOpen(id), tailShut(id), tailPower(section, on), tailFoeAt(roomId, kind, o), tailFoeIn(foeId, at)
//   TAIL.air is the state of the breath (head of 53). A trouble: addTrouble(id, { name, say, not: [ids it does not go with], hulls: [only these] or none, plan(D, rnd, run), build(W) a generator, tick(dt, W) })
//   run.size "small" (one deck, 5 to 8 rooms) | "middle" | "big" (three decks), run.shape and D.shape the name of the form (TAIL_SHAPES in 51). tailSizeOf(seed, { tale, reach }) tells the size before anything is made
//   wish.size, wish.shape ask for one. tailRunSteps(seed, wish) is tailRunMake a little at a time: `yield*` it, or call next() while there is time in the frame; its last value is the run
//   hull.shapes: [names of TAIL_SHAPES, or functions like shape(P, rnd)] the forms a hull has to draw from (without it: TAIL_FORMS by its `shape`)
//   ROOM.out: a gangway outside, no air, nothing is put there. A PUT "keeper" is somebody behind the locked door data.door (end of 53)
//   PUT of a beat has place: [x0, z0, x1, z1, wall side or null, yaw, metres before it you stand]: the plan has seen that it fits and that the room can still be walked

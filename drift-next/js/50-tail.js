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

// ===== world: a place is made of rooms; a room holds boxes, lamps and things that move =====
// Colours: the sixteen of the first game. A box may also give its own [r, g, b] (0 to 1).
const PAL = ["1a1c2c", "5d275d", "b13e53", "ef7d57", "ffcd75", "a7f070", "38b764", "257179", "29366f", "3b5dc9", "41a6f6", "73eff7", "f4f4f4", "94b0c2", "566c86", "333c57"].map(h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16) / 255)); // prettier-ignore
const KIND = { steel: 0, deck: 1, cloth: 2, rubber: 3, hazard: 4, glass: 5, screen: 6, sign: 7, skin: 8 };
// the place you are in: { rooms, movers, spawn, name }
let PLACE = null;
// bytes of one box as the card reads it: two corners, colour and wet, then kind, glow (a lamp's number, or 255), seed, wear, then its turn
// (from 40 on: the line its light wraps round, how much, and how wide the shape is each way)
const BOX_BYTES = 60;
// a list of boxes under construction. box(x0, y0, z0, x1, y1, z1, colour, o); o: { kind, wear, rim, wet, glow, seed, turn, pivot, solid, noShadow, round, flat, bend }
// round: [ax, ay, az, bx, by, bz]: the light falls as on a smooth sausage round that line (people); flat, bend: see NOTES.md
// turn: [rx, ry, rz] in radians, about `pivot` (or the box's own middle)
class Boxes {
  constructor() {
    this.list = [];
  }
  box(x0, y0, z0, x1, y1, z1, c = 14, o = {}) {
    const b = { a: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], b: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], c: typeof c === "number" ? PAL[c] : c, solid: true, wear: 0.5, ...o }; // prettier-ignore
    this.list.push(b);
    return b;
  }
}
// fill in where a turned box really is: its quaternion, its moved middle, and the upright box round it (lo, hi)
function boxTurn(b) {
  if (b.lo) return b;
  if (!b.turn) return ((b.lo = b.a), (b.hi = b.b), b);
  const q = (b.quat = quatTurn(b.turn)),
    mid = b.a.map((v, i) => (v + b.b[i]) / 2),
    half = b.a.map((v, i) => (b.b[i] - v) / 2);
  if (b.pivot) {
    const at = quatPut(
      q,
      mid.map((v, i) => v - b.pivot[i]),
    ).map((v, i) => v + b.pivot[i]);
    b.a = at.map((v, i) => v - half[i]);
    b.b = at.map((v, i) => v + half[i]);
    at.forEach((v, i) => (mid[i] = v));
    b.pivot = null; // (moved for good: packing it again must not move it again)
  }
  const ax = [0, 1, 2].map(i =>
      quatPut(
        q,
        [0, 1, 2].map(k => (k === i ? half[i] : 0)),
      ),
    ),
    out = [0, 1, 2].map(k => Math.abs(ax[0][k]) + Math.abs(ax[1][k]) + Math.abs(ax[2][k]));
  b.lo = mid.map((v, i) => v - out[i]);
  b.hi = mid.map((v, i) => v + out[i]);
  return b;
}
// how big a box looks: the root of its largest face
function boxSize(b) {
  const x = b.b[0] - b.a[0],
    y = b.b[1] - b.a[1],
    z = b.b[2] - b.a[2],
    most = Math.max(x, y, z),
    mid = Math.max(Math.min(x, y), Math.min(Math.max(x, y), z));
  return Math.sqrt(most * Math.max(mid, 0.004));
}
// write box b as entry i of the card's bytes; `lampOf` gives the number of the lamp whose face a box is
function boxWrite(b, i, view, lampOf, whole) {
  if (b.gone) {
    // (broken, 48: a box of no size, far under everything)
    view.setFloat32(i * BOX_BYTES + 4, -900, true);
    view.setFloat32(i * BOX_BYTES + 16, -900, true);
    return;
  }
  const o = i * BOX_BYTES,
    line = b.round === undefined ? whole.round : b.round;
  for (let k = 0; k < 3; k++) {
    view.setFloat32(o + k * 4, b.a[k], true);
    view.setFloat32(o + 12 + k * 4, b.b[k], true);
    view.setUint8(o + 24 + k, clamp(b.c[k], 0, 1) * 255);
  }
  const kind = b.kind || "steel",
    lit = lampOf && lampOf.get(b),
    rim = line || kind === "skin" || kind === "cloth" ? 0 : (b.rim ?? 0.72);
  if (KIND[kind] === undefined) console.warn("no such kind of box:", kind);
  view.setUint8(o + 27, clamp(b.wet || 0, 0, 1) * 255);
  view.setUint8(
    o + 28,
    (KIND[kind] || 0) | (Math.round(clamp(rim, 0, 1) * 7) << 4) | (b.noShadow || b.glow || kind === "glass" ? 128 : 0),
  );
  view.setUint8(o + 29, b.glow ? (lit === undefined ? 255 : lit + 1) : 0);
  view.setUint8(o + 30, b.seed ?? hash(b.a[0] * 3.1 + b.a[1] * 7.7 + b.a[2] * 5.3 + b.b[0]) * 255);
  view.setUint8(o + 31, clamp(b.glow || b.wear, 0, 1) * 255);
  for (let k = 0; k < 4; k++) view.setInt16(o + 32 + k * 2, b.quat ? Math.round(b.quat[k] * 32767) : k === 3 ? 32767 : 0, true);
  if (!line) return; // (no line: all zero, and its faces stay flat)
  const flat = b.flat || whole.flat || [1, 1, 1];
  for (let k = 0; k < 6; k++) view.setInt16(o + 40 + k * 2 + (k > 2 ? 2 : 0), clamp(line[k] / 4, -1, 1) * 32767, true);
  view.setInt16(o + 46, (b.bend ?? whole.bend ?? 0.9) * 32767, true);
  for (let k = 0; k < 3; k++) view.setUint8(o + 56 + k, clamp(flat[k], 0.1, 1) * 255);
}
// a room: its boxes, its lamps, and the bounds that say you are in it. `amb`: the faint light that is everywhere in it
class Room extends Boxes {
  constructor(name, bounds, amb = [0.05, 0.06, 0.1]) {
    super();
    Object.assign(this, { name, bounds, amb, lamps: [], sees: [] }); // sees: rooms whose lamps shine in here through a doorway
  }
  // a lamp that looks down (or along `dir`): reach in metres, colour, strength, `fill` the light that comes back off the walls,
  // `on` 0 to 1 (may change every frame), `cone` its whole angle (under 140 it is a spot with an edge), `shadow` false: casts none,
  // `face`: the glowing box that is this lamp, or `faces`: several
  lamp(x, y, z, o = {}) {
    const l = Object.assign(new Lamp(), { at: [x, y, z], dir: [0, -1, 0], reach: 7, c: [1, 0.72, 0.44], power: 5, cone: 150, fill: 0.16, on: 1, room: this }, o); // prettier-ignore
    this.lamps.push(l);
    return l;
  }
}
// everything a lamp ever has, always in the same order: the browser then reads all lamps the same quick way. (Built each in its own shape, every
// number read from one became a small thing in memory: 40 KB a frame in Berth Row.) A new field of lamps goes here too
class Lamp {
  constructor() {
    for (const k of ["at", "dir", "c", "mat", "burn", "room", "rooms", "chunks", "was", "face", "faces", "tin"]) this[k] = null;
    for (const k of ["reach", "power", "cone", "fill", "on", "wide", "flick", "from", "long"]) this[k] = 0.5;
    for (const k of ["fail", "failing", "act", "turn", "dark", "good", "id", "map", "stale", "slot", "liveStale", "near", "bare", "shadow", "pure", "dead", "want", "lamp", "lampless", "rank", "flicker", "glow", "size", "len", "w", "d", "u", "v", "r", "t"]) this[k] = undefined; // prettier-ignore
  }
}
// something that moves as one piece (a door, a crate, a forearm): its boxes round its own zero, and where it is now. `mat` (4x4,
// column-major), when set, places it instead of `at` (which then only says about where it is)
class Mover extends Boxes {
  constructor(name, room, at) {
    super();
    Object.assign(this, { name, room, at: [...at], tick: null });
    // (what most of them get later, in one order, so that the browser reads all of them the same quick way: see Lamp)
    for (const k of ["mat", "hidden", "person", "eye", "self", "fx", "solo", "ghost", "gpu", "grp", "hard", "dirty", "casts", "now", "shown", "ball", "idle", "baked", "gone", "slot", "told", "by", "look", "trail", "held"]) this[k] = undefined; // prettier-ignore
  }
}
// every solid box near (x, z), in world places: [x0, y0, z0, x1, y1, z1]
const SOLID = { cell: 2, still: new Map(), lent: Array.from({ length: 12 }, () => []), turn: [0, 0, 0], mark: 0 };
const solidBuild = () => runAll(solidSteps());
// (work that may be spread over frames is a generator: it stops at every `yield`. runAll does all of it at once; 17-world a little a frame)
function runAll(it) {
  let r = it.next();
  while (!r.done) r = it.next();
  return r.value;
}
function* solidSteps() {
  SOLID.still.clear();
  let n = 0;
  const put = s => {
    const k = SOLID.cell;
    for (let i = Math.floor(s[0] / k); i <= Math.floor(s[3] / k); i++)
      for (let j = Math.floor(s[2] / k); j <= Math.floor(s[5] / k); j++) {
        const key = i * 4096 + j;
        SOLID.still.has(key) ? SOLID.still.get(key).push(s) : SOLID.still.set(key, [s]);
      }
  };
  for (const r of PLACE.rooms) {
    // (what is solid and not drawn: the ground under open steps, a net you can't walk through)
    for (const s of r.blocks || []) put([...s, 0]);
    for (const b of r.list) {
      if (!(++n % 200)) yield;
      if (!b.solid || b.gone) continue;
      const t = boxTurn(b);
      put([...t.lo, ...t.hi, 0]); // (the last: which call saw it, so none comes twice)
    }
  }
}
// the solid boxes of a mover, round its own zero (o: x0 y0 z0 x1 y1 z1), each with a place to write where it is now (s)
function moverHard(m) {
  m.hard = m.list.filter(b => b.solid).map(b => {
    const t = boxTurn(b);
    return { o: new Float64Array([...t.lo, ...t.hi]), s: new Float64Array(6) };
  });
  return m.hard;
}
const NOWHERE = [1e6, 1e6, 1e6, 1e6, 1e6, 1e6, 0];
// the solid boxes round (x, z). The list is lent, not given: it is used again after four more calls
function solidNear(x, z, r = 0.6) {
  const S = SOLID,
    k = S.cell,
    // (small, middling and large askings have lists of their own, or every small one would throw away the length of the last large one)
    a = r < 0.8 ? 0 : r < 1.5 ? 1 : 2,
    out = S.lent[a * 4 + (S.turn[a] = (S.turn[a] + 1) & 3)],
    mark = ++S.mark;
  let n = 0; // (written over the old ones: emptying a list first would throw its memory away)
  for (let i = Math.floor((x - r) / k); i <= Math.floor((x + r) / k); i++)
    for (let j = Math.floor((z - r) / k); j <= Math.floor((z + r) / k); j++) {
      const cell = S.still.get(i * 4096 + j);
      if (!cell) continue;
      for (let sI = 0, sL = cell; sI < sL.length; sI++) {
        const s = sL[sI];
        if (s[6] !== mark) ((s[6] = mark), n < out.length ? (out[n] = s) : out.push(s), n++);
      } // (writing past a list's end makes the browser throw the quick version of this away)
    }
  for (let mI = 0, mL = PLACE.movers; mI < mL.length; mI++) {
    const m = mL[mI];
    if (m.eye || m.hidden) continue;
    const H = m.hard || moverHard(m);
    if (!H.length) continue;
    const ax = m.at[0],
      ay = m.at[1],
      az = m.at[2];
    for (let hI = 0, hL = H; hI < hL.length; hI++) {
      const h = hL[hI];
      const o = h.o,
        s = h.s;
      if (o[0] + ax > x + r || o[3] + ax < x - r || o[2] + az > z + r || o[5] + az < z - r) continue;
      ((s[0] = o[0] + ax), (s[1] = o[1] + ay), (s[2] = o[2] + az), (s[3] = o[3] + ax), (s[4] = o[4] + ay), (s[5] = o[5] + az));
      n < out.length ? (out[n] = s) : out.push(s);
      n++;
    }
  }
  // (shortening the list would give its memory away, so what is left of an older, longer answer becomes a box that is nowhere near)
  if (out.length > n + 200) out.length = n + 100;
  for (; n < out.length; n++) out[n] = NOWHERE;
  return out;
}
// the room a point is in; a room on another storey has bounds with heights too: [x0, z0, x1, z1, y0, y1]
function roomAt(x, y, z) {
  for (let rI = 0, rL = PLACE.rooms; rI < rL.length; rI++) {
    const r = rL[rI];
    const b = r.bounds;
    if (x >= b[0] && z >= b[1] && x <= b[2] && z <= b[3] && (b.length < 6 || (y >= b[4] && y <= b[5]))) return r;
  }
  return null;
}
// places by name: content files add them; `make()` returns { rooms, movers, spawn: [x, z, yaw], ... }
const PLACES = {};
const addPlace = (id, make) => (PLACES[id] = make);
function placeOpen(id) {
  PLACE = { id, movers: [], uses: [], ...PLACES[id]() };
  boxesBuild(); // (what opens: 49b)
  solidBuild();
  breakReady();
  drawPlace();
}

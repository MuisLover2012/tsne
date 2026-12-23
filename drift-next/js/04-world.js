// ===== world: a place is made of rooms; a room holds boxes, lamps and things that move =====
// Colours: the sixteen of the first game. A box may also give its own [r, g, b] (0 to 1).
const PAL = ["1a1c2c", "5d275d", "b13e53", "ef7d57", "ffcd75", "a7f070", "38b764", "257179", "29366f", "3b5dc9", "41a6f6", "73eff7", "f4f4f4", "94b0c2", "566c86", "333c57"].map(h => [0, 2, 4].map(k => parseInt(h.slice(k, k + 2), 16) / 255)); // prettier-ignore
const KIND = { steel: 0, deck: 1, cloth: 2, rubber: 3, hazard: 4 };
// the place you are in: { rooms, movers, spawn, name }
let PLACE = null;
// bytes of one box as the card reads it: two corners, a colour, and kind, glow, seed, wear (or brightness when it glows)
const BOX_BYTES = 32;
// a list of boxes under construction. box(x0, y0, z0, x1, y1, z1, colour, { kind, wear, glow, solid, noShadow })
class Boxes {
  constructor() {
    this.list = [];
  }
  box(x0, y0, z0, x1, y1, z1, c = 14, o = {}) {
    const b = { a: [Math.min(x0, x1), Math.min(y0, y1), Math.min(z0, z1)], b: [Math.max(x0, x1), Math.max(y0, y1), Math.max(z0, z1)], c: typeof c === "number" ? PAL[c] : c, solid: true, wear: 0.5, ...o }; // prettier-ignore
    this.list.push(b);
    return b;
  }
  // the boxes as bytes for the card
  pack() {
    const buf = new ArrayBuffer(this.list.length * BOX_BYTES),
      f = new Float32Array(buf),
      u = new Uint8Array(buf);
    this.list.forEach((b, i) => {
      f.set(b.a, i * 8);
      f.set(b.b, i * 8 + 3);
      const o = i * BOX_BYTES + 24;
      for (let k = 0; k < 3; k++) u[o + k] = clamp(b.c[k], 0, 1) * 255;
      u[o + 3] = 255;
      u[o + 4] = KIND[b.kind || "steel"];
      u[o + 5] = b.glow ? 255 : 0;
      u[o + 6] = (hash(b.a[0] * 3.1 + b.a[1] * 7.7 + b.a[2] * 5.3 + i) * 255) | 0;
      u[o + 7] = clamp(b.glow || b.wear, 0, 1) * 255;
    });
    return buf;
  }
}
// a room: its boxes, its lamps, and the bounds that say you are in it. `amb`: the faint light that is everywhere in it
class Room extends Boxes {
  constructor(name, bounds, amb = [0.05, 0.06, 0.1]) {
    super();
    Object.assign(this, { name, bounds, amb, lamps: [], sees: [] }); // sees: rooms whose lamps shine in here through a doorway
  }
  // a lamp that looks down (or along `dir`): reach in metres, colour, strength, `fill` the light that comes back off the walls
  lamp(x, y, z, o = {}) {
    const l = {
      at: [x, y, z],
      dir: [0, -1, 0],
      reach: 7,
      c: [1, 0.72, 0.44],
      power: 5,
      cone: 150,
      fill: 0.16,
      on: 1,
      room: this,
      ...o,
    };
    this.lamps.push(l);
    return l;
  }
}
// something that moves as one piece (a door, a crate, a forearm): its boxes round its own zero, and where it is now. `mat` (4x4,
// column-major), when set, places it instead of `at` (which then only says about where it is)
class Mover extends Boxes {
  constructor(name, room, at) {
    super();
    Object.assign(this, { name, room, at: [...at], was: null, tick: null });
  }
}
// every solid box near (x, z), in world places: [x0, y0, z0, x1, y1, z1]
const SOLID = { cell: 2, still: new Map() };
function solidBuild() {
  SOLID.still.clear();
  for (const r of PLACE.rooms)
    for (const b of r.list) {
      if (!b.solid) continue;
      const s = [...b.a, ...b.b],
        k = SOLID.cell;
      for (let i = Math.floor(s[0] / k); i <= Math.floor(s[3] / k); i++)
        for (let j = Math.floor(s[2] / k); j <= Math.floor(s[5] / k); j++) {
          const key = i * 4096 + j;
          SOLID.still.has(key) ? SOLID.still.get(key).push(s) : SOLID.still.set(key, [s]);
        }
    }
}
function solidNear(x, z, r = 0.6) {
  const out = new Set(),
    k = SOLID.cell;
  for (let i = Math.floor((x - r) / k); i <= Math.floor((x + r) / k); i++)
    for (let j = Math.floor((z - r) / k); j <= Math.floor((z + r) / k); j++)
      for (const s of SOLID.still.get(i * 4096 + j) || []) out.add(s);
  for (const m of PLACE.movers) {
    if (Math.hypot(m.at[0] - x, m.at[2] - z) > 4) continue;
    for (const b of m.list) if (b.solid) out.add([b.a[0] + m.at[0], b.a[1] + m.at[1], b.a[2] + m.at[2], b.b[0] + m.at[0], b.b[1] + m.at[1], b.b[2] + m.at[2]]); // prettier-ignore
  }
  return out;
}
const roomAt = (x, y, z) =>
  PLACE.rooms.find(r => x >= r.bounds[0] && z >= r.bounds[1] && x <= r.bounds[2] && z <= r.bounds[3]) || null;
// places by name: content files add them; `make()` returns { rooms, movers, spawn: [x, z, yaw], ... }
const PLACES = {};
const addPlace = (id, make) => (PLACES[id] = make);
function placeOpen(id) {
  PLACE = { id, movers: [], uses: [], ...PLACES[id]() };
  solidBuild();
  drawPlace();
}

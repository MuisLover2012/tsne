// ===== the Holdfast's berths: furniture, fittings and wall textures for the intro's cells and its lift =====
// New models in PROP_M (04-surfaces) and wall looks in WV / WTEX, made with the same kit. The prop sizes are in voxels at
// 1/32 of a cell unless a model says 64. Colours are the 16 of PAL; 16 and over glow (19 amber, 20 warm yellow, 18 red).
// Walls: WV.berth (the plain walls of the row), WTEX.F (a sealed bulkhead), door leaves (DOOR_LEAF) and the rework's material
// sets below. A level picks them with `walls`, `tiles` and `doorTex` (content/README.md).

// a bunk: a steel frame, a thin mattress with a rolled blanket and a pillow. c: the blanket's colour
const bunkModel = c =>
  model(50, 26, 15, k => {
    for (const x of [1, 47]) for (const y of [1, 23]) k.box(x, x + 1, y, y + 1, 0, 9, 15);
    k.box(0, 49, 0, 25, 9, 9, 14); // the frame
    k.box(0, 49, 0, 0, 10, 12, 15); // the head rail
    k.box(49, 49, 0, 25, 10, 14, 15); // the foot board
    k.box(1, 47, 1, 24, 10, 11, 13); // the mattress
    k.box(2, 46, 2, 23, 12, 12, 13);
    k.box(10, 46, 2, 23, 13, 13, c); // the blanket, thrown back on one side
    k.box(24, 46, 12, 23, 14, 14, c);
    k.box(2, 9, 4, 20, 13, 14, 12); // a flat grey pillow
    k.box(11, 12, 3, 22, 13, 13, 0);
  });
// a bucket: a dented tin pail with a skim of dark water in it
const bucketModel = k => {
  k.cyl(5, 5, z => 4 + z * 0.08, 0, 8, 14);
  k.ring(5, 5, 4.4, 5, 8, 8, 13);
  k.cyl(5, 5, 4, 7, 7, 8);
  k.box(0, 1, 4, 5, 6, 8, 15); // a handle
};
Object.assign(PROP_M, {
  bunk: bunkModel(7),
  bucket: model(10, 10, 9, bucketModel),
  // a small amber lamp in a cage, fixed to a wall (place it with z about 0.5): the warm point by every door
  doorlamp: model(10, 6, 12, k => {
    k.box(2, 7, 0, 1, 0, 11, 15); // the plate
    k.box(3, 6, 2, 3, 3, 8, 20); // the bulb
    k.box(4, 5, 3, 3, 5, 6, 12);
    for (const x of [2, 7]) k.box(x, x, 2, 4, 2, 9, 14); // a cage round it
    k.box(2, 7, 4, 4, 2, 2, 14);
    k.box(2, 7, 4, 4, 9, 9, 14);
  }),
  // a pipe junction with a hand wheel; steam can be let out of its seam (see the level's fx)
  pipeJoint: model(14, 10, 30, k => {
    k.box(5, 8, 0, 1, 0, 29, 15);
    k.cyl(7, 4, 3, 0, 29, 14);
    for (const z of [5, 14, 22]) k.cyl(7, 4, 3.8, z, z + 1, 13);
    k.cyl(7, 4, 1, 22, 27, 15);
    k.ring(7, 4, 3, 4.4, 28, 28, 2);
    k.box(7, 7, 4, 4, 25, 28, 2);
  }),
  // a cable torn out of the ceiling, hanging, its end bare
  cable: model(8, 8, 28, k => {
    k.box(3, 3, 3, 3, 4, 27, 0);
    k.box(4, 4, 3, 3, 6, 21, 15);
    k.box(2, 2, 3, 3, 8, 11, 0);
    k.box(3, 4, 3, 3, 2, 3, 19);
    k.box(3, 3, 3, 3, 1, 1, 20);
    k.box(1, 6, 2, 4, 26, 27, 15);
  }),
  // scraps on the floor: a flattened tin, a rag, a ration wrapper, a split cell
  scrap: model(20, 14, 5, k => {
    k.box(2, 6, 3, 6, 0, 1, 14);
    k.box(3, 5, 4, 5, 2, 2, 13);
    k.box(9, 16, 2, 7, 0, 0, 2);
    k.box(10, 14, 3, 6, 1, 1, 15);
    k.box(5, 12, 8, 11, 0, 1, 7);
    k.box(14, 17, 9, 12, 0, 2, 3);
    k.box(15, 16, 10, 11, 3, 3, 19);
  }),
  // a stack of five power cells, tied with a band, the way Hob counts them out
  cells: model(
    9,
    6,
    7,
    k => {
      for (let z = 0; z < 5; z++) {
        k.bev(0, 8, 0, 5, z + 1, z + 1, z & 1 ? 14 : 13, 1);
        k.box(1, 7, 5, 5, z + 1, z + 1, 20);
      }
      k.box(0, 8, 0, 5, 0, 0, 15);
      k.box(4, 4, 0, 5, 0, 6, 15); // the band round them
      k.box(5, 5, 5, 5, 3, 5, 2);
    },
    64,
  ),
  // a ration brick and a charge pack, for two people to trade
  brick: model(
    8,
    5,
    4,
    k => {
      k.bev(0, 7, 0, 4, 0, 3, 3, 1);
      k.box(2, 5, 4, 4, 1, 2, 4);
    },
    64,
  ),
  pack: model(
    8,
    5,
    4,
    k => {
      k.bev(0, 7, 0, 4, 0, 3, 15, 1);
      k.box(1, 3, 4, 4, 1, 2, 20);
      k.box(5, 6, 4, 4, 1, 2, 19);
    },
    64,
  ),
  // a straw broom leaned on or held
  broom: model(8, 8, 36, k => {
    k.box(3, 4, 3, 4, 8, 35, 2);
    k.box(1, 6, 1, 6, 0, 8, 3);
    k.box(2, 5, 2, 5, 0, 1, 4);
  }),
});
for (const m of ["doorlamp", "pipeJoint", "cable", "scrap", "bucket"]) PROP_M[m].noShadow = true;

// ---- walls ----
// a sealed bulkhead at a hall's dead end (tile F): one leaf of a pressure door a cell wide, welded shut: a heavy frame, a hazard
// band at head height, a locking bar across the middle with its lock plate, a weld seam down the join (two cells make a pair)
WTEX.F = mk(
  (x, y) => {
    if (y < 3) return plates(x, y);
    if (x <= 1 || x >= 30) return [0, x === 1 || x === 30 ? 0.3 : 0]; // the join between two leaves
    if (x <= 3 || x >= 28 || y === 3) return [15, 0.3]; // the frame
    if (y >= 5 && y <= 8) return ((x + y) >> 2) & 1 ? [0, 0.1] : [4, -0.3]; // the hazard band
    if (y === 4 || y === 9) return [0, 0];
    if (y >= 15 && y <= 17) return y === 17 ? [0, 0] : x >= 14 && x <= 17 ? [12, -0.1] : [13, y === 15 ? 0.25 : 0]; // the locking bar, its lock plate
    if ((x === 8 || x === 23) && (y === 12 || y === 21)) return [13, 0.4]; // bolt heads
    if (y >= 30) return [0, y === 30 ? 0.2 : 0]; // down to the floor
    return [14, -0.2 + ((y - 9) / 19) * 0.35 + ((x - 4) % 8 === 0 ? -0.15 : 0)];
  },
  { seed: 9004 },
);
// a framed door's leaf (13-walkview frameDoor): a door panel of its own look, never the wall's, so only the door is seen to slide.
// The texture spans the leaf's width and one cell of height from its foot, so a 0.9 leaf shows rows 4..31 (row 4 its top edge).
// paint: the panel's colour; kind "cell" (a vision slit, stencil, handle, a tall pressed panel) or "lift" (brushed, a hazard band at the foot)
const leafTex = (paint, kind, seed) =>
  mk(
    (x, y) => {
      if (y < 4) return [paint, 0];
      if (y === 4 || x === 0 || x === 31) return [0, 0]; // the rubber round its edge
      if (y === 5 || x === 1 || x === 30) return [paint, 0.35]; // the lit bevel
      if (kind === "lift") {
        if (y >= 26) return y === 26 ? [0, 0] : ((x + y) >> 2) & 1 ? [0, 0.1] : [4, -0.25]; // the hazard band
        if (y === 15 || y === 16) return [15, y === 15 ? -0.2 : 0.15]; // a groove at hip height
        return [paint, 0.1 + hsh(x, 0, 83) * 0.3 - 0.15 + (y > 16 ? -0.1 : 0)]; // brushing
      }
      if (y === 31) return [0, 0]; // the shadow at its foot
      if (x >= 9 && x <= 22 && y >= 8 && y <= 11) return x === 9 || x === 22 || y === 8 || y === 11 ? [0, 0] : [8, 0.25]; // the vision slit
      if (x >= 24 && x <= 26 && y >= 16 && y <= 21) return x === 24 || y === 16 ? [0, 0] : [12, -0.2]; // the handle in its recess
      if (y >= 13 && y <= 14 && x >= 6 && x <= 17 && ((x * 5 + y) & 3) < 2) return [4, -0.2]; // stencilled marks
      if (x >= 6 && x <= 21 && y >= 17 && y <= 28)
        return x === 6 || y === 17 ? [paint, 0.4] : x === 21 || y === 28 ? [paint, -0.3] : [paint, 0.12 + ((y - 17) / 11) * 0.12]; // the pressed panel: tall, so the door reads tall
      return [paint, -0.1 + ((y - 5) / 26) * 0.4]; // one sheet from top to floor, dirtier low down
    },
    { wear: 0.6, seed },
  );
// the slots of three retired textures (a row cell door, lift steel and a lift panel): keeps the wear of every texture below
MKN += 3;
// the plain walls of the row: cold riveted plate, pipe runs, a conduit, a dull vent, dirtier than a deck's
WV.berth = [
  wall(plates, { k: 54, dirt: 1.2, rv: 1, streak: 1 }),
  wall(conduit, { up: true, k: 55, dirt: 1.2 }),
  wall(ribs, { k: 56, dirt: 1.2 }),
  wall(pipes, { k: 57, dirt: 1.2 }),
  wall(plates, { k: 58, dirt: 1.4, rv: 1 }),
  wall(vent, { k: 59, dirt: 1.2 }),
];

// the Dry Cell's walls: darker plates than the row's, with stain streaks running down from the seams, a bolted-on patch,
// scorch by a dead lamp and heavy grime; no trim of any glamour
const worn = (patch, k) => (x, y) => {
  if (x === 0 || y === 14) return [0, 0];
  if (x === 1 || y === 15) return [14, -0.05];
  if (patch && x >= 9 && x <= 22 && y >= 5 && y <= 12)
    return x === 9 || y === 5 || x === 22 || y === 12 ? [13, -0.1] : [14, 0.12 + hsh(x, y, k) * 0.2]; // a bolted-on patch
  const run = hsh(x >> 1, 0, k + 3); // a stain that runs down from the top of a plate
  if (run < 0.22) {
    const len = 6 + hsh(x >> 1, 1, k + 4) * 12,
      top = y < 14 ? 3 : 16;
    if (y - top < len && y >= top) return [15, 0.45 + ((y - top) / len) * 0.2];
  }
  const py = y < 14 ? (y - 3) / 11 : (y - 16) / 11;
  return [15, -0.05 + py * 0.3 + hsh(x, y, k) * 0.12];
};
WV.dry = [
  wall(worn(false, 71), { k: 71, dirt: 1.6, rv: 1, streak: 1, trim: 15 }),
  wall(worn(true, 72), { k: 72, dirt: 1.6, rv: 1, trim: 15 }),
  wall(worn(false, 73), { k: 73, dirt: 1.9, rv: 1, streak: 1, trim: 15 }),
  wall(worn(false, 74), { k: 74, dirt: 1.5, rv: 1, trim: 15 }),
  wall(conduitOn(worn(false, 75)), { up: true, k: 75, dirt: 1.8, trim: 15 }),
  wall(pipes, { k: 76, dirt: 1.8, trim: 15 }),
];

// ---- the Well: wall looks and shop signs (content/levels/well.js) ----
// what a wall cell with a door in it shows beside and over the door (set below, once the hall's plate is there)
let doorWall = null;
// a shut door in the hall's plate, a person's size and down to the floor: x 8..23 with its frame, the leaf x 10..21 (a texel is a third
// wider than it is high, so a door that must look twice as tall as wide is narrow here). `face(x, y)`: what is on the leaf, or null
const shutDoor = (paint, face) => (x, y) => {
  if (x < 8 || x > 23 || y < 3) return doorWall(x, y);
  if (x === 8 || x === 23 || y === 3) return y > 4 && y % 7 === 2 ? [13, 0] : [15, x === 23 ? 0.35 : 0.15]; // the frame, bolted
  if (x === 9 || x === 22 || y === 4) return [0, 0]; // the gap round the leaf
  if (y === 31) return [13, 0.2]; // the threshold, worn bright
  if (y === 30) return [0, 0.1];
  const f = face(x, y);
  if (f) return f;
  if (x === 10 || y === 5) return [paint, -0.2]; // a lit edge
  if (x === 21) return [paint, 0.35];
  if (x >= 12 && x <= 17 && y >= 17 && y <= 27)
    return x === 12 || y === 17 ? [paint, 0.4] : x === 17 || y === 27 ? [paint, -0.15] : [paint, 0.2]; // a tall pressed panel
  return [paint, 0.02 + ((y - 5) / 25) * 0.3];
};
// a berth's door, with a bell plate beside it: its lamp lit (W) or dead (V), the leaf in teal paint or bare steel
const wellDoor = lit => {
  const door = shutDoor(lit ? 7 : 14, (x, y) => {
    if (x >= 13 && x <= 18 && y >= 9 && y <= 10) return [0, y === 9 ? 0 : 0.2]; // the slit
    if (x >= 19 && x <= 20 && y >= 17 && y <= 20) return y === 17 ? [0, 0] : [12, 0.1]; // the lock plate
    return null;
  });
  return (x, y) => {
    if (x >= 26 && x <= 28 && y >= 14 && y <= 18)
      return x === 27 && y === 15 ? (lit ? [19, 0] : [0, 0]) : x === 27 && y === 17 ? [0, 0.1] : [15, 0.15];
    return door(x, y);
  };
};
MKN += 3; // the slots of three retired textures (two shut doors, a counter)
// the Dry Cell's door: a scarred steel leaf with a round port and a warm light behind it; X the same with a red bar and no port; Xf
// with neither (framed doors' trim and reveals, js/06-level.js `ftex`)
const doorLeaf = (port, c) => (x, y) => {
  if (x === 0 || x === 31) return [0, 0];
  if (x === 1 || x === 30) return [15, 0.2];
  if (y >= 6 && y <= 17 && port) {
    const d = Math.hypot(x - 15.5, y - 11.5);
    if (d < 3.2) return [c, 0];
    if (d < 4.5) return [0, 0];
  }
  if (!port && c === 18 && y >= 9 && y <= 10 && x >= 8 && x <= 23) return [18, 0];
  return [14, -0.2 + (y / 27) * 0.4 + (x & 8 ? 0.05 : 0)];
};
WTEX.B = wall(doorLeaf(true, 19), { k: 65, dirt: 1.2 });
MKN++; // a retired door leaf's slot
WTEX.X = wall(doorLeaf(false, 18), { k: 67, dirt: 1.1 });
WTEX.Xf = mk(doorLeaf(false, 0), { seed: 906 }); // the same steel with no lamp in it, straight down to the floor: framed doors' trim
// a steel leaf with a round port and a warm light behind it, whole from its top edge (row 4) to the floor. n: how many upright panels it is
// made of (2: a wide leaf that folds in the middle, so each part is still a door's shape)
const portLeaf = (n, seed) => {
  const w = 32 / n;
  return mk(
    (x, y) => {
      const u = x % w;
      if (y <= 4 || y === 31 || u === 0 || u === w - 1) return [0, 0];
      const d = Math.hypot((u - (w - 1) / 2) / (n > 1 ? 1 : 1.6), y - 11.5);
      if (d < 2.5) return [19, 0];
      if (d < 3.6) return [0, 0];
      if (d < 4.6) return [15, y < 12 ? -0.1 : 0.3]; // the port's ring
      if (y === 5 || u === 1) return [14, -0.3];
      if (u === w - 2) return [14, 0.35];
      if (y >= 18 && y <= 19) return [13, y === 18 ? -0.1 : 0.35]; // the push bar, right across
      if (y === 20) return [0, 0.1];
      const a = n > 1 ? 4 : 5; // a pressed panel under it
      if (y >= 22 && y <= 28 && u >= a && u <= w - 1 - a && (u === a || u === w - 1 - a || y === 22 || y === 28))
        return [14, u === a || y === 22 ? 0.4 : -0.25];
      return [14, -0.1 + ((y - 5) / 26) * 0.4];
    },
    { wear: 0.7, seed },
  );
};
// framed doors' leaves by the level's doorTex key (`*` for the rest): orange cell doors on the row, pale steel in the lift, rust for the
// shut units; steel with a port for the Dry Cell's wide double door (B) and for a single door (P)
const DOOR_LEAF = {
  K: leafTex(3, "cell", 901),
  L: leafTex(12, "lift", 902),
  B: portLeaf(2, 907),
  P: portLeaf(1, 908),
  "*": leafTex(2, "cell", 903),
};

// ===== the intro rework's material sets: calm, connected walls, floors and ceilings (content/README.md, "Materials") =====
// Every wall texture is made with `wall`, so each has the same cornice at the top and kick plate at the floor, and every
// plate or tile edge sits on the cell edge, so cell joins cell. A level picks a whole set with `walls: "<name>"` (WV) or
// single wall cells with `tiles` (WTEX keys, one letter), doors with `doorTex`, floors with an `acoustics.zones` floor
// name (FLOOR_TEX) and, once the engine reads it, ceilings from CEIL_SETS.
// the room: painted plates, a light rail at half height, a dark dado below it, a skirting, no rivets
const roomWall = hatch => (x, y) => {
  if (x === 0) return [0, 0.1];
  if (x === 1) return [14, 0.15];
  if (hatch && x >= 21 && x <= 27 && y >= 5 && y <= 9) return y === 5 || x === 21 ? [0, 0] : (y - 6) & 1 ? [13, 0.1] : [15, 0.1]; // a small vent
  if (y <= 12) return [14, -0.15 + ((y - 3) / 9) * 0.25];
  if (y === 13) return [13, 0.2];
  if (y === 14) return [0, 0];
  return [15, -0.1 + ((y - 15) / 11) * 0.25];
};
WTEX.r = wall(roomWall(false), { k: 81, dirt: 0.5, trim: 13 });
WV.room = [
  wall(roomWall(false), { k: 82, dirt: 0.5, trim: 13 }),
  wall(roomWall(false), { k: 83, dirt: 0.6, trim: 13 }),
  wall(roomWall(true), { k: 84, dirt: 0.5, trim: 13 }),
];
// the bathroom: green tile, four texels a tile (eight to a cell), a darker border row of tile at half height, grout in dark teal
const tileWall = (x, y) => {
  if (x % 4 === 0 || (y - 3) % 4 === 0) return [7, 0.9]; // grout, a dark teal line
  if (y >= 11 && y <= 14) return [7, -0.45 + hsh(x >> 2, y >> 2, 85) * 0.15]; // the border row, a shade lighter
  const t = hsh(x >> 2, y >> 2, 86);
  return [7, -0.15 + t * 0.2 + ((y - 3) / 24) * 0.1];
};
WTEX.t = wall(tileWall, { k: 85, trim: 7, base: 7, dirt: 0.5 });
WV.bath = [wall(tileWall, { k: 86, trim: 7, base: 7, dirt: 0.5 }), wall(tileWall, { k: 87, trim: 7, base: 7, dirt: 0.7 })];
// the corridor: fine vertical ribs, a louvred vent band high up, a smooth kick panel below; a service hatch now and then
const corrWall = hatch => (x, y) => {
  if (y >= 5 && y <= 10) {
    if (y === 5) return [13, 0.15];
    if (y === 10) return [0, 0];
    return y & 1 ? [0, 0.1] : [15, 0.05 + (x % 8 === 0 ? 0.2 : 0)]; // the vent band, slats
  }
  if (hatch && x >= 9 && x <= 22 && y >= 12 && y <= 24) {
    if (x === 9 || y === 12) return [13, 0.2];
    if (x === 22 || y === 24) return [0, 0];
    if (x === 20 && y >= 16 && y <= 19) return [12, 0];
    return [15, 0.1];
  }
  if (y >= 21) return [14, 0.1 + ((y - 21) / 6) * 0.2]; // the smooth kick panel
  if (y <= 4) return [15, 0.1];
  const m = x % 8;
  return m === 0 ? [0, 0.1] : m === 1 ? [13, 0.15] : [14, -0.1 + ((y - 11) / 10) * 0.2];
};
WTEX.c = wall(corrWall(true), { k: 88, dirt: 0.8 });
WV.corr = [
  wall(corrWall(false), { k: 89, dirt: 0.8 }),
  wall(corrWall(false), { k: 90, dirt: 0.9 }),
  wall(corrWall(false), { k: 91, dirt: 0.8 }),
  wall(corrWall(true), { k: 92, dirt: 0.8 }),
];
// the lift: brushed steel in tall panels, a handrail groove at 0.9 m, a pale lit streak; and its door leaf (one half of the
// pair; the seam sits on the cell edge, a black rubber lip each side so two together close on a seam)
const liftBody = leaf => (x, y) => {
  if (leaf && (x === 0 || x === 31)) return [0, 0];
  if (leaf && (x === 1 || x === 30)) return [15, 0.2];
  if (!leaf && x === 0) return [0, 0];
  if (!leaf && x === 1) return [13, 0.15];
  if (y === 18 || y === 19) return y === 18 ? [0, 0.1] : [15, 0.2]; // the rail groove / the leaf's stamped band
  const st = hsh(0, y, 61) * 0.45 - 0.2 + hsh(x >> 3, y, 62) * 0.12;
  return [13, st + (x >= 6 && x <= 8 ? -0.25 : 0)];
};
WTEX.l = wall(liftBody(true), { k: 93, trim: 14, dirt: 0.4, grain: 0.35 });
WV.liftcar = [wall(liftBody(false), { k: 94, trim: 14, dirt: 0.4, grain: 0.35 })];
// the Well: hull plate, one plate a cell wide and half a storey high: a frame rib on every cell edge with rivets beside it, a
// stringer under every storey line and a conduit run (two thin pipes in clips) under that, a plate seam at half height.
// World-aligned (`wa`): its storey lines sit at the same height all round the hall, whatever the floor under them, so a wall
// reads as one run of plates across cells and floor steps. Flat (no parallax) and without wall()'s cornice and kick plate,
// which belong to a floor. `riser`: two pipes up the plate with a junction box at its foot (stacked, they run to the roof)
const wellPlate = riser => (x, y) => {
  if (x <= 1 || y <= 1) return [15, 0.1]; // the rib and the storey line: two texels, so they still show (and hold still) on the far copies
  if (y <= 3) return [14, -0.14]; // the stringer
  if (riser && x >= 20 && x <= 27) {
    if (y >= 25) return x === 20 || x === 27 || y === 25 ? [15, 0.2] : x === 23 && y === 28 ? [4, 0] : [14, 0.1]; // the junction box, a tag on it
    if (x === 21 || x === 25) return [13, 0.05];
    if (x === 22 || x === 26) return [15, 0.2];
  }
  if (y >= 5 && y <= 9) {
    if (x % 16 === 9) return [0, 0.1]; // a clip
    if (y === 5 || y === 8) return [13, 0.08];
    if (y === 6 || y === 9) return [15, 0.22];
  }
  if (y === 16) return [15, 0.05]; // the plate seam
  if (x === 3 && y % 8 === 4) return [13, -0.05]; // rivets beside the rib
  const stain = y > 9 && y < 16 && hsh(x, 3, 95) < 0.12 ? 0.1 : 0; // run-off under the pipes
  return [14, 0.05 + (vnz(x / 6, y / 6, 95, 6) - 0.5) * 0.25 + ((y % 16) / 15) * 0.1 + stain];
};
const wellBody = wellPlate(false);
doorWall = wellBody;
WTEX.W = mk(wellDoor(true), { wear: 0.4, grain: 0.08, flat: true, seed: 9011 }); // (the shut berth doors, as soon as there is a wall to put them in)
WTEX.V = mk(wellDoor(false), { wear: 0.4, grain: 0.08, flat: true, seed: 9012 });
WTEX.w = Object.assign(mk(wellBody, { wear: 0, grain: 0.06, flat: true }), { wa: true });
WV.well = [
  WTEX.w,
  WTEX.w,
  WTEX.w,
  Object.assign(mk(wellPlate(true), { wear: 0, grain: 0.06, flat: true, seed: 9001 }), { wa: true }),
];
// the Well's piers (tile I): the hall's frames, a steel column a cell square up to the roof: dark flanges, a braced web, a
// bolted plate at every storey; a hazard band round its foot on the first storey only
const pierBody = foot => (x, y) => {
  if (y <= 2) return y === 1 && x % 6 === 3 ? [13, 0] : [15, 0.15]; // the bolted plate
  if (foot && y >= 25 && y <= 29) return ((x + y) >> 2) & 1 ? [4, 0.1] : [0, 0]; // the hazard band
  if (y >= 30) return [15, 0.2];
  if (x <= 3 || x >= 28) return [15, x === 3 || x === 28 ? 0.3 : 0.12]; // the flanges
  if (x === 4 || x === 27) return [13, 0.1];
  const d = (y - 3) * 0.8;
  if (Math.abs(x - 5 - d) < 1.2 || Math.abs(26 - x - d) < 1.2) return [15, 0.05]; // the braces
  return [14, 0.22 + (vnz(x / 6, y / 6, 96, 6) - 0.5) * 0.2];
};
WTEX.I = Object.assign(mk(pierBody(true), { wear: 0, grain: 0.06, flat: true, seed: 9002 }), {
  up: mk(pierBody(false), { wear: 0, grain: 0.06, flat: true, seed: 9003 }),
});
// the Well's tiles: M U a shut unit's door, lamp lit or dead, under concrete
const withUp = (t, up) => Object.assign(Object.create(t), { up });
Object.assign(WTEX, { M: withUp(WTEX.W, WTEX.w), U: withUp(WTEX.V, WTEX.w) });
MKN++; // a retired parapet texture's slot
// the steps' riser (level key `step`: "S"), hung from its top: a light nosing, plain concrete under it
WTEX.S = mk((x, y) => (y <= 1 ? [13, y ? 0.1 : -0.15] : [14, 0.12 + (vnz(x / 6, y / 6, 122, 6) - 0.5) * 0.15]), {
  wear: 0,
  grain: 0.06,
  flat: true,
});
// a unit's front in the concrete, one cell of it: a lit window (`pane`) or a door with a lit transom (`unitDoor`), in the
// unit's own colour c; plain concrete above the first storey. kind: desk, ward and sheets (what the collector, the clinic and the hiring hall show), grille (bars), blind (slats),
// shelf (goods on shelves behind the glass)
const unitPane = (kind, c) => (x, y) => {
  if (x < 2 || x > 29 || y < 5 || y > 26) return wellBody(x, y);
  if (y > 24) return [13, y === 25 ? -0.1 : 0.15]; // the sill
  if (x === 2 || x === 29 || y === 5 || y === 24 || x === 15 || x === 16) return [0, 0]; // frame and mullion
  const dull = c === 27 ? 7 : c - 16; // the unit's colour where no lamp stands behind the glass
  if (kind === "grille") return x % 3 === 0 || y === 14 || y === 15 ? [0, 0] : [c, 0];
  if (kind === "blind") return y % 3 === 0 ? [c, 0] : [15, 0.1 + (y % 3) * 0.1];
  if (kind === "shelf") {
    if (y === 12 || y === 19) return [15, 0.1];
    if ((y > 8 && y < 12 && x % 5 === 2) || (y > 15 && y < 19 && x % 5 === 0)) return [7, 0.2];
  }
  // the collector's window: slats let down over the top half, and under them someone at a desk who does not look up
  if (kind === "desk") {
    if (y <= 12) return y & 1 ? [15, 0.1] : [dull, 0.1];
    if (y >= 21) return [15, y === 21 ? 0 : 0.3]; // the desk
    const h = Math.hypot((x - 22.5) / 1.5, y - 15.5);
    if (h < 2 || (y >= 18 && Math.abs(x - 22.5) < 1 + (y - 17) * 1.6)) return [0, 0.1];
    if (x >= 5 && x <= 10 && y >= 17) return [15, y & 1 ? 0.2 : 0]; // a heap of ledgers
  }
  // the clinic's: a curtain drawn across one side, bottles on a glass shelf on the other
  if (kind === "ward") {
    if (x < 15) return y === 6 ? [15, 0.1] : x % 3 === 0 ? [dull, 0.25] : y > 21 ? [dull, 0] : [c, 0];
    if (y === 15) return [13, 0];
    if (y >= 11 && y < 15 && (x === 19 || x === 20 || x === 25)) return [dull, 0.3];
    if (y > 17) return [dull, y > 20 ? 0.3 : 0.1]; // tiles below, out of the lamp's light
  }
  // the hiring hall's: sheets pinned in rows on the lit glass, a few of them gone
  if (kind === "sheets") {
    const u = (x < 15 ? x - 3 : x - 17) % 4,
      v = (y - 7) % 6;
    if (y >= 7 && u < 3 && v < 4 && hsh((x < 15 ? x - 3 : x + 3) >> 2, ((y - 7) / 6) | 0, 98) < 0.8)
      return v === 1 && u < 2 ? [15, 0.2] : [13, 0.05];
  }
  return [c, 0];
};
const unitDoor = (c, mark) => {
  const door = shutDoor(14, (x, y) => {
    if (mark && y >= 8 && y <= 14 && x >= 13 && x <= 18) return y === 8 || y === 14 || x === 13 || x === 18 ? [0, 0] : [c, 0]; // a small lit window
    if (x >= 19 && x <= 20 && y >= 18 && y <= 21) return y === 18 ? [0, 0] : [12, 0]; // the handle
    return null;
  });
  return (x, y) => (y >= 1 && y <= 2 && x >= 10 && x <= 21 ? [c, 0] : door(x, y)); // over it the lit transom: the unit's lamp
};
// a unit's door standing open: a wide doorway from the floor up, in a dark frame, the leaf slid back into the wall (a worn edge); the
// opening is the reserved texel 254: drawWalls draws the real room there (13r-inside). `c`: the unit's colour, in the line round the frame
const unitDoorOpen = c => (x, y) => {
  if (x < 4 || x > 27) return wellBody(x, y);
  if (y < 1) return [15, 0];
  if (x === 4 || x === 27 || y === 1) return [13, -0.1]; // the frame's pale edge
  if (x === 5 || x === 26 || y === 2) return y > 29 ? [15, 0.2] : [c, 0.4]; // the lit line in it
  if (x === 6 || x === 25 || y === 3) return [0, 0];
  if (x === 7) return [14, -0.25 + (y - 6) * 0.01]; // the leaf's edge
  if (y === 31) return [(x >> 1) & 1 ? 4 : 15, 0]; // the sill
  return [254, 0]; // the room behind: a baked box of the shop's own, ray-traced per pixel
};
// (`seed` for a texture made later, so the ones before it keep theirs)
const unitTex = (fn, seed) => Object.assign(mk(fn, { wear: 0, grain: 0.06, flat: true, seed }), { up: WTEX.w });
// the units' looks by name (level keys `faces` and, for the one-letter names, `tiles`): loan sharks (green, bars), debt
// collector (red), clinic (pale), the Hiring Hall (H, amber), the general store (E, goods on shelves), a shut or lit berth door
Object.assign(WTEX, {
  uLoanW: unitTex(unitPane("grille", 22)),
  uLoanD: unitTex(unitDoor(22, true)),
  uDebtW: unitTex(unitPane("desk", 18)),
  uDebtD: unitTex(unitDoor(18, false)),
  uClinW: unitTex(unitPane("ward", 27)),
  uClinD: unitTex(unitDoor(27, true)),
  uShutD: unitTex(unitDoor(15, false)),
  uLitD: unitTex(unitDoor(19, false)),
  uLoanO: unitTex(unitDoorOpen(22), 9101),
  uDebtO: unitTex(unitDoorOpen(18), 9102),
  uClinO: unitTex(unitDoorOpen(27), 9103),
  ">": unitTex(() => [254, 0], 9106), // nothing but the way on behind it (13r-inside, `full`)
  O: unitTex(unitDoorOpen(20), 9104), // the pawn counter's door open
  Q: unitTex(unitDoorOpen(23), 9105), // the general store's stock-room door open
  H: unitTex(unitPane("sheets", 19)),
  E: unitTex(unitPane("shelf", 27)),
});
// the Well's rails and lamp posts (content/levels/well.js). A rail is a thin solid balustrade 0.9 m high along a terrace's
// edge, n cells long, a pale cap on it and a lit strip along its foot on the void side: every gallery's edge shows as a line.
// more(k): the worn ones' damage on top (04h-wear wellRailWorn)
const wellRail = (n, more) =>
  model(32 * n, 3, 14, k => {
    k.box(0, 32 * n - 1, 0, 2, 0, 12, 14);
    k.box(0, 32 * n - 1, 0, 2, 13, 13, 13);
    for (let x = 0; x < 32 * n; x += 32) k.box(x, x, 0, 2, 0, 12, 15);
    k.box(0, 32 * n - 1, 2, 2, 0, 0, 19);
    if (more) more(k);
  });
for (const n of [1, 2, 3, 4]) PROP_M["wellRail" + n] = Object.assign(wellRail(n), { noShadow: true });
// a rail that goes up a flight of steps with it, one cell long, for steps that climb `RAIL_UP.rise` voxels a cell (the Well's: a quarter
// of a cell). Its panel and cap run up the slope, so its foot follows the treads with no gap under it, and a skirt on the void side
// laps down over the ends of the steps. up: 1 when it climbs along its own x, -1 when it goes down. post: "low" or "high", an end
// post there. It is placed `RAIL_UP.under` voxels below its cell's floor
const RAIL_UP = { rise: 8, under: 8 };
const wellRailUp = (up, post) =>
  model(32, 4, 30, k => {
    const at = x => RAIL_UP.under + Math.round(((up > 0 ? x : 31 - x) - 15.5) * (RAIL_UP.rise / 32)), // the slope at x
      end = post && up > 0 === (post === "high") ? 29 : 0;
    for (let x = 0; x < 32; x++) {
      const z = at(x);
      k.box(x, x, 0, 2, z - 2, z + 12, 14);
      k.box(x, x, 0, 2, z + 13, z + 13, 13);
      k.box(x, x, 3, 3, z - 4, z + 1, 15); // the skirt over the steps' ends
      k.box(x, x, 3, 3, z + 1, z + 1, 19); // and the lit strip along it
      const r = hsh(x >> 1, up + 2, 401);
      if (x > 1 && !(x & 1) && r < 0.12) k.box(x, x, 0, 2, z + 12 - ((2 + r * 50) | 0), z + 12, 15); // rust runs under the cap
    }
    k.box(0, 0, 0, 2, at(0) - 2, at(0) + 12, 15);
    if (post)
      (k.box(end, end + 2, 0, 3, at(end) - 4, at(end) + 14, 15), k.box(end, end + 2, 0, 3, at(end) + 15, at(end) + 15, 13));
  });
for (const [nm, up] of [
  ["Up", 1],
  ["Down", -1],
])
  for (const post of ["", "Low", "High"])
    PROP_M["wellRail" + nm + post + 1] = Object.assign(wellRailUp(up, post.toLowerCase()), { noShadow: true, top: 28 });
// the same length of rail as open bars (the docks' gulf): a painted top bar, two thin ones, a kick plate, posts every half cell
for (const n of [1, 2, 3, 4])
  PROP_M["wellRailOpen" + n] = Object.assign(
    model(32 * n, 3, 14, k => {
      const x1 = 32 * n - 1;
      k.box(0, x1, 0, 2, 0, 1, 14);
      for (let x = 0; x <= x1; x += 16) k.box(x, x, 1, 1, 0, 12, 15);
      for (const z of [5, 9]) k.box(0, x1, 1, 1, z, z, 14);
      k.box(0, x1, 0, 2, 13, 13, 4);
      for (let x = 0; x <= x1; x++) if (hsh(x >> 2, n, 88) < 0.3) k.box(x, x, 1, 1, 13, 13, 14); // where hands wore the paint off: down its middle, the edges stay a whole line
    }),
    { noShadow: true },
  );
// a lamp post 3 m high: a steel pole on a foot, a lit head (wellPost amber, wellPostC pale)
const wellPost = c =>
  model(5, 5, 46, k => {
    k.box(1, 3, 1, 3, 0, 2, 15);
    k.box(2, 2, 2, 2, 3, 39, 15);
    k.box(0, 4, 0, 4, 40, 43, c);
    k.box(0, 4, 0, 4, 44, 45, 15);
  });
PROP_M.wellPost = Object.assign(wellPost(19), { noShadow: true });
PROP_M.wellPostC = Object.assign(wellPost(28), { noShadow: true });
// ---- the Well's market floor and the way to the docks (content/levels/well.js) ----
// more fronts in the concrete, each in its own light: the pawn counter (yellow, barred; tiles p q beside the bar), the water
// kiosk (blue, jugs on shelves), the repair shop (pale, tools on a board; its door a roll shutter half up), the parts trader
// (teal, parts on shelves), the suit patcher (plum, slatted blinds), the noodle kitchen's pass (a wide warm hatch, pots and ladles hung over it)
const shopPane = (kind, c) => (x, y) => {
  if (x < 2 || x > 29 || y < 5 || y > 26) return wellBody(x, y);
  if (y > 24) return [13, y === 25 ? -0.1 : 0.15]; // the sill
  if (x === 2 || x === 29 || y === 5 || y === 24) return [0, 0]; // the frame
  if (kind === "jugs") {
    if (y === 13 || y === 21) return [15, 0.1]; // shelves
    const u = (x - 4) % 6;
    if (((y >= 8 && y <= 12) || (y >= 16 && y <= 20)) && u >= 1 && u <= 4)
      return y === 8 || y === 16 ? (u === 2 || u === 3 ? [8, 0] : [c, 0]) : [8, 0.2];
  }
  if (kind === "tools") {
    if (y <= 7) return y === 6 ? [15, 0.2] : [c, 0]; // the strip light over the bench
    if (y === 20) return [13, 0]; // the bench's edge
    if (y > 20) return [15, 0.3];
    const u = x % 5,
      n = (x / 5) | 0; // tools hung on the board, long and short, a red grip now and then
    if (u >= 1 && u <= 2 && y >= 10 && y <= 13 + ((n * 7) % 5))
      return y <= 11 ? [n % 3 === 1 ? 2 : 0, 0] : [12, u === 1 ? 0.1 : 0.5];
    return [14, y < 12 ? -0.25 : -0.05]; // the board
  }
  if (kind === "hatch") {
    if (y <= 7) return [15, 0.2]; // the hood over the pass
    if (y === 8) return [0, 0];
    if (y === 9) return [c, 0]; // the lamp under it
    if (y >= 21) return y === 21 ? [13, -0.1] : [15, 0.2]; // the ledge
    if (y === 11) return [15, 0]; // a rail, ladles and pots on it
    if (x % 8 === 4 && y <= 16) return [13, y === 16 ? 0.4 : 0.1];
    if (y >= 13 && y <= 16 && x % 8 <= 2 && x > 7) return [15, x % 8 === 0 ? -0.2 : 0.1];
    return y > 17 && (x + y) & 1 ? [3, 0.35] : [3, 0.1 + (y - 10) * 0.02]; // the warm wall behind, tiled low down
  }
  return [c, 0];
};
// a roll shutter let down to the floor in its frame, a line of the shop's light under it
const shutterDoor = c => (x, y) => {
  if (x < 4 || x > 27 || y < 3) return wellBody(x, y);
  if (x === 4 || x === 27) return [15, 0.3]; // the rails it runs in
  if (y <= 6) return y === 3 ? [13, -0.1] : y === 6 ? [0, 0] : [15, 0.05]; // the box it rolls up into
  if (y === 31) return [c, 0];
  if (y >= 29) return x >= 14 && x <= 17 ? [0, 0] : [13, y === 29 ? -0.1 : 0.25]; // the foot bar, a grip in it
  return y & 1 ? [14, 0.02 + (hsh(x >> 2, y, 97) - 0.5) * 0.1] : [15, 0.05]; // slats
};
Object.assign(WTEX, {
  p: unitTex(unitPane("grille", 20)),
  q: unitTex(unitDoor(20, true)),
  uWatW: unitTex(shopPane("jugs", 26)),
  uWatD: unitTex(unitDoor(26, true)),
  uRepW: unitTex(shopPane("tools", 28)),
  uRepD: unitTex(shutterDoor(28)),
  uPartW: unitTex(unitPane("shelf", 23)),
  uPartD: unitTex(unitDoor(23, true)),
  uFoodW: unitTex(shopPane("hatch", 20)),
  uSuitW: unitTex(unitPane("blind", 17)),
  uSuitD: unitTex(unitDoor(17, true)),
});
// the docks corridor's walls (tile d): the hall's concrete with a teal band at chest height and a lit line in it, the colour
// that leads to the docks; world-aligned like the concrete
WTEX.d = Object.assign(
  mk((x, y) => (y >= 12 && y <= 16 ? (y === 14 ? [27, 0] : [7, y === 12 || y === 16 ? 0.25 : 0.05]) : wellBody(x, y)), {
    wear: 0,
    grain: 0.06,
    flat: true,
  }),
  { wa: true, up: WTEX.w }, // (one line at chest height, plain plate over it)
);
// the docks gate (tile g), shut: heavy steel leaves a cell wide with ribs and a hazard band; over it a steel head with a red
// bar lit (shut)
const gateLeaf = (x, y) => {
  if (x === 0 || x === 31) return [0, 0]; // the seam between leaves
  if (x === 1 || x === 30) return [13, 0.3];
  if (y >= 19 && y <= 28) return ((x + y) >> 3) & 1 ? [4, 0] : [0, 0]; // hazard stripes
  if (y > 28) return [0, 0.2];
  if (y % 6 === 2) return [0, 0.1]; // deep ribs
  if (y % 6 === 3) return [13, 0.25];
  if (x >= 13 && x <= 18 && y >= 9 && y <= 13) return [13, 0.3]; // a bolt plate
  return [15, 0.15 + (y / 31) * 0.15];
};
const gateHead = (x, y) => {
  if (y >= 23 && y <= 29) return x >= 2 && x <= 29 && y >= 24 && y <= 28 ? [18, 0] : [0, 0]; // the red bar: shut
  if (x === 0 || x === 31) return [0, 0];
  if (y % 6 === 2) return [0, 0.1];
  if (y % 6 === 3) return [13, 0.25];
  return [15, 0.2];
};
WTEX.g = Object.assign(mk(gateLeaf, { wear: 0, grain: 0.06, flat: true }), {
  up: mk(gateHead, { wear: 0, grain: 0.06, flat: true }),
});
// a market stall: a steel booth (plate sides, back and roof, a band of two colours a, b on its fascia), a plank counter at
// 0.85 m, a back rack; 1 cell wide. goods: "mixed"
// (boxes, packs and globes: the plain `stall` of js/04e-interior.js), "tea" (urns, cups, a lit lantern), "lamps" (lit lanterns
// and packs) or "cloth" (bolts of cloth, hung lengths)
const marketStall = (a, b, goods) =>
  model(
    64,
    40,
    70,
    k => {
      for (const x of [0, 62]) for (const y of [0, 38]) k.box(x, x + 1, y, y + 1, 0, 64, 15);
      k.box(0, 63, 0, 3, 24, 40, 14); // the back rack panel
      for (const z of [30, 38]) k.box(2, 61, 2, 8, z, z, 2);
      k.box(0, 63, 22, 39, 1, 26, 14); // the counter body
      k.box(0, 63, 20, 39, 27, 28, 2);
      k.box(0, 63, 39, 39, 2, 26, 15);
      for (let x = 4; x < 62; x += 8) k.box(x, x, 39, 39, 3, 25, 0);
      if (goods === "tea") {
        for (const x of [8, 26]) {
          k.box(x, x + 9, 25, 34, 29, 40, 15); // an urn
          k.box(x + 1, x + 8, 34, 34, 30, 31, 19); // its fire slit
          k.box(x + 3, x + 6, 27, 32, 41, 42, 13);
        }
        for (const x of [42, 47, 52, 57]) k.box(x, x + 2, 27, 29, 29, 31, 12); // cups
        k.box(30, 33, 18, 21, 50, 55, 20); // a lantern hung under the awning
        for (const x of [6, 22, 40, 52]) k.box(x, x + 7, 3, 7, 31, 36, hsh(x, 2, 5) < 0.5 ? 3 : 2);
      } else if (goods === "mixed") {
        // goods: boxes, glowing packs and fruit-like globes
        for (const [x, c] of [
          [4, 7],
          [14, 3],
          [30, 4],
          [44, 6],
        ])
          k.box(x, x + 7, 26, 33, 29, 34, c);
        for (const x of [20, 24, 52, 56]) k.ball(x, 30, 31, 2.5, 2.5, 2.5, x < 30 ? 20 : 19);
        for (const x of [6, 30, 50]) k.box(x, x + 6, 3, 7, 31, 36, hsh(x, 1, 5) < 0.5 ? 9 : 10);
      } else if (goods === "lamps") {
        for (const [x, c] of [
          [4, 20],
          [14, 27],
          [24, 22],
          [36, 20],
          [48, 27],
        ]) {
          k.box(x, x + 6, 26, 32, 29, 30, 15); // a lantern: a foot, a lit body, a cap
          k.box(x + 1, x + 5, 27, 31, 31, 36, c);
          k.box(x, x + 6, 26, 32, 37, 37, 15);
        }
        for (const [x, c] of [
          [8, 27],
          [22, 20],
          [38, 22],
          [52, 20],
        ])
          k.box(x, x + 3, 2, 5, 44, 49, c); // more hung on the rack
        for (const x of [6, 30, 50]) k.box(x, x + 6, 3, 7, 31, 36, 15);
      } else {
        for (const [x, c] of [
          [3, 1],
          [16, 9],
          [29, 3],
          [42, 6],
          [53, 2],
        ])
          k.box(x, x + 9, 24, 36, 29, 32 + (x % 3), c); // folded bolts
        for (const [x, c] of [
          [4, 2],
          [18, 9],
          [34, 1],
          [48, 6],
        ])
          k.box(x, x + 10, 2, 3, 30, 56, c); // lengths hung at the back
      }
      // a steel booth, not a tent: plate side walls up to the counter's back edge, a full back, a flat plate roof with a
      // lit strip under its front edge and a band in the trade's two colours on its fascia
      for (const x of [0, 62]) k.box(x, x + 1, 0, 21, 0, 64, 14);
      k.box(0, 63, 0, 1, 0, 64, 14);
      for (const x of [0, 62]) k.box(x, x + 1, 0, 21, 44, 44, 15);
      k.box(0, 63, 0, 39, 65, 67, 15);
      k.box(0, 63, 0, 39, 68, 68, 14);
      for (const x of [0, 21, 42, 63]) k.box(x, x, 0, 39, 68, 68, 15);
      k.box(20, 30, 8, 18, 69, 69, 15); // a vent box on the roof
      k.box(0, 63, 39, 39, 58, 64, 15); // the fascia
      for (let x = 2; x < 62; x++) k.box(x, x, 39, 39, 60, 62, (x >> 3) & 1 ? a : b);
      k.box(2, 61, 37, 38, 64, 64, 19);
    },
    64,
  );
PROP_M.stallTea = marketStall(2, 3, "tea");
PROP_M.stallCloth = marketStall(1, 12, "cloth");
PROP_M.stallLamps = marketStall(4, 7, "lamps");
// the plate roof over one cell of a shop bay cut into a terrace (thru; give it z 1.3 under a terrace 1.5 up): ribbed plate on
// top with a seam round it, a dark underside with a lit strip, a fascia along the front with hazard ends
PROP_M.bayRoof = Object.assign(
  model(32, 32, 6, k => {
    k.box(0, 31, 0, 31, 1, 4, 15);
    k.box(0, 31, 0, 31, 5, 5, 14);
    for (const x of [0, 31]) k.box(x, x, 0, 31, 5, 5, 15);
    for (let y = 5; y < 30; y += 6) k.box(1, 30, y, y, 5, 5, 15);
    k.box(4, 27, 14, 17, 1, 1, 28); // the strip under it
    k.box(0, 31, 31, 31, 0, 5, 15); // the fascia
    k.box(0, 31, 31, 31, 5, 5, 13);
    for (let x = 0; x < 32; x++) k.box(x, x, 31, 31, 0, 0, (x >> 2) & 1 ? 4 : 0); // a thin hazard edge along its foot
  }),
  { thru: true, noShadow: true },
);
// a roof girder, 4 cells long (thru; hang it under the roof with z): two chords, posts and braces between them
PROP_M.girder4 = Object.assign(
  model(128, 6, 14, k => {
    k.box(0, 127, 0, 5, 12, 13, 15);
    k.box(0, 127, 0, 5, 0, 1, 15);
    k.box(0, 127, 5, 5, 13, 13, 14);
    k.box(0, 127, 5, 5, 0, 0, 14);
    for (let x = 0; x < 128; x += 16) {
      k.box(x, x + 1, 2, 3, 2, 11, 15);
      for (let i = 0; i < 10; i++) {
        const u = Math.round(2 + i * 1.4),
          a = (x >> 4) & 1 ? x + u : x + 15 - u;
        k.box(a, a + 1, 2, 3, 2 + i, 2 + i, 14);
      }
    }
    k.box(126, 127, 2, 3, 2, 11, 15);
  }),
  { thru: true, noShadow: true },
);
// a hazard strip on the floor, one cell long (flat, you walk over it): at a stair's head, a lift's sill
PROP_M.hazardStrip = Object.assign(
  model(32, 5, 1, k => {
    for (let x = 0; x < 32; x++) for (let y = 0; y < 5; y++) k.box(x, x, y, y, 0, 0, ((x + y) >> 2) & 1 ? 4 : 0);
  }),
  { soft: true, noShadow: true },
);
// the noodle cook's stove, to stand on a counter (thru; z 0.47): a wide pot on a burner with a lit slit, a stack of bowls
PROP_M.potStove = Object.assign(
  model(
    30,
    14,
    16,
    k => {
      k.box(0, 15, 1, 12, 0, 3, 15); // the burner
      k.box(2, 13, 12, 12, 1, 2, 19);
      k.box(1, 14, 2, 11, 4, 11, 13); // the pot
      k.box(1, 14, 2, 11, 12, 12, 14);
      k.box(2, 13, 3, 10, 12, 12, 4); // broth
      k.box(0, 0, 5, 8, 9, 10, 15); // handles
      k.box(15, 15, 5, 8, 9, 10, 15);
      for (let z = 0; z < 7; z += 2) k.box(20, 27, 3, 10, z, z, 12); // bowls
      for (let z = 1; z < 7; z += 2) k.box(21, 26, 4, 9, z, z, 13);
    },
    64,
  ),
  { thru: true, noShadow: true },
);
// the water kiosk's tank: a blue drum on a steel frame with a lit level glass and a tap, jugs at its foot
PROP_M.waterTank = model(14, 12, 30, k => {
  for (const x of [1, 12]) for (const y of [1, 10]) k.box(x, x, y, y, 0, 9, 15);
  k.box(0, 13, 0, 11, 9, 10, 15);
  k.box(1, 12, 1, 10, 11, 27, 9); // the drum
  k.box(1, 12, 1, 10, 14, 14, 8);
  k.box(1, 12, 1, 10, 24, 24, 8);
  k.box(2, 11, 2, 9, 28, 28, 14);
  k.box(6, 7, 11, 11, 13, 25, 27); // the level glass
  k.box(9, 10, 11, 11, 9, 10, 13); // the tap
  k.box(2, 4, 9, 11, 0, 4, 10); // a jug under it
  k.box(3, 3, 10, 10, 5, 5, 12);
});
// a row of three water jugs
PROP_M.jugs = model(16, 6, 8, k => {
  for (const x of [0, 6, 11]) {
    k.box(x, x + 4, 1, 5, 0, 5, x === 6 ? 13 : 10);
    k.box(x + 1, x + 3, 2, 4, 6, 6, 9);
    k.box(x + 2, x + 2, 3, 3, 7, 7, 12);
  }
});
// the repair shop's bench: a steel bench with a vice, a gutted unit with its lights on, an arm lamp, a tool board behind
PROP_M.workbench = model(28, 10, 26, k => {
  for (const x of [0, 26]) k.box(x, x + 1, 0, 9, 0, 13, 15);
  k.box(0, 27, 0, 9, 14, 15, 13); // the top
  k.box(0, 27, 0, 1, 16, 25, 15); // the tool board
  for (const [x, h] of [
    [3, 6],
    [6, 4],
    [9, 7],
    [20, 5],
    [23, 7],
  ])
    k.box(x, x, 2, 2, 24 - h, 24, 13);
  k.box(2, 5, 6, 9, 16, 18, 14); // the vice
  k.box(3, 4, 7, 8, 19, 19, 12);
  k.box(10, 18, 3, 8, 16, 20, 15); // the gutted unit
  k.box(11, 12, 9, 9, 18, 18, 27);
  k.box(14, 15, 9, 9, 18, 18, 19);
  k.box(11, 17, 4, 7, 21, 21, 3); // its open top: copper
  k.box(24, 24, 3, 3, 16, 23, 15); // the arm lamp
  k.box(21, 24, 3, 5, 23, 23, 15);
  k.box(21, 22, 4, 5, 22, 22, 28);
});
// a heap of scrap: bent plate, pipe ends, a coil, a cracked casing
PROP_M.scrapHeap = model(20, 16, 11, k => {
  k.box(0, 19, 2, 13, 0, 2, 15);
  k.box(2, 12, 0, 9, 3, 5, 14);
  k.box(9, 18, 6, 15, 3, 4, 13);
  k.box(4, 9, 4, 12, 6, 8, 15);
  k.box(11, 16, 3, 7, 5, 7, 3); // a coil
  k.box(12, 15, 4, 6, 8, 8, 2);
  k.box(1, 2, 10, 15, 3, 9, 14); // a pipe end stood up
  k.box(6, 7, 6, 7, 9, 10, 27); // one light still on
});
// a cargo trolley: a steel bed on four wheels, a push bar at one end, two crates and a drum roped on
PROP_M.trolley = model(26, 14, 22, k => {
  for (const x of [2, 21]) for (const y of [0, 12]) k.box(x, x + 2, y, y + 1, 0, 2, 0); // wheels
  k.box(0, 25, 0, 13, 3, 4, 14); // the bed
  k.box(0, 25, 0, 13, 5, 5, 15);
  for (const y of [0, 13]) k.box(0, 0, y, y, 5, 20, 15); // the push bar
  k.box(0, 0, 0, 13, 20, 21, 13);
  k.box(3, 12, 1, 12, 6, 14, 3); // a crate
  k.box(3, 12, 1, 12, 10, 10, 2);
  k.box(3, 3, 1, 12, 6, 14, 2);
  k.box(12, 12, 1, 12, 6, 14, 2);
  k.box(14, 23, 2, 11, 6, 12, 7); // a second, lower
  k.box(14, 23, 2, 11, 9, 9, 15);
  k.box(5, 10, 3, 9, 15, 19, 13); // a drum on top
  k.box(5, 10, 3, 9, 17, 17, 14);
});
// a big cargo box, 1.4 m: steel edges, hazard corners, a lit tag; stack a second on `z` 0.66
PROP_M.cargoBox = model(21, 21, 21, k => {
  k.box(0, 20, 0, 20, 0, 20, 14);
  for (const x of [0, 20]) for (const y of [0, 20]) k.box(x, x, y, y, 0, 20, 15);
  for (const z of [0, 20]) {
    k.box(0, 20, 0, 0, z, z, 15);
    k.box(0, 20, 20, 20, z, z, 15);
    k.box(0, 0, 0, 20, z, z, 15);
    k.box(20, 20, 0, 20, z, z, 15);
  }
  for (const y of [0, 20])
    for (let i = 0; i < 4; i++) {
      k.box(1 + i, 1 + i, y, y, 1, 4 - i, 4);
      k.box(19 - i, 19 - i, y, y, 16 + i, 19, 4);
    }
  for (const x of [0, 20]) k.box(x, x, 8, 12, 9, 11, 7);
  k.box(8, 12, 20, 20, 12, 13, 27);
});
// the Dry Cell's front (tile A): warm lit panes either side of its door, shelves of bottles behind; concrete above
WTEX.A = Object.assign(
  wall(
    (x, y) => {
      if (x < 2 || x === 15 || x === 16 || y < 6) return [0, 0]; // mullions and the head
      if (y > 23) return [13, 0.1]; // the sill
      if (y === 12 || y === 19) return [3, 0.1]; // shelves
      if ((y > 8 && y < 12 && x % 5 === 2) || (y > 15 && y < 19 && x % 5 === 0)) return [7, 0.2]; // bottles
      return [19, 0];
    },
    { k: 102, dirt: 0.8 },
  ),
  { up: WTEX.w },
);
// the bar: dark stained boards up to a rail at half height, darker plaster over; a polished counter front
const barBody = sconce => (x, y) => {
  if (y >= 15) {
    if (y === 15) return [2, 0.2];
    if (x % 4 === 0) return [0, 0.15];
    return [1, -0.2 + hsh(x >> 2, y >> 3, 101) * 0.35 + ((y - 16) / 11) * 0.15];
  }
  if (y === 14) return [0, 0];
  if (sconce && x >= 14 && x <= 17 && y >= 5 && y <= 10) return y <= 6 ? [20, 0] : [19, 0]; // a wall light
  return [15, -0.1 + ((y - 3) / 11) * 0.25];
};
WTEX.b = wall(barBody(false), { k: 102, trim: 2, dirt: 0.9 });
WV.bar = [
  wall(barBody(false), { k: 103, trim: 2, dirt: 1.0 }),
  wall(barBody(false), { k: 104, trim: 2, dirt: 1.2 }),
  wall(barBody(true), { k: 105, trim: 2, dirt: 1.0 }),
];
MKN++; // a retired counter front's slot

// ---- doors: a leaf at real size in a frame, a small window, a handle and a number plate, set in the middle of the cell
// face. `top` is the row the leaf starts at: 7 for a 2.6 m wall (ceil 1.2), 10 for 3.1 m (1.4), 12 for 3.3 m (1.5)
const doorFace = (top, kind, around) => (x, y) => {
  const jamb = x === 8 || x === 23 || (y === top - 1 && x >= 8 && x <= 23);
  if (y === 0) return [0, 0];
  if (y === 1) return [13, -0.15];
  if (y === 2) return [15, 0.25];
  if (jamb && y >= top - 1) return [13, x === 8 ? 0.15 : -0.1];
  if (x === 7 || x === 24 || (y === top - 2 && x >= 7 && x <= 24)) return y >= top - 2 ? [0, 0] : around(x, y);
  if (x < 9 || x > 22 || y < top) return around(x, y);
  const u = x - 9,
    v = y - top,
    H = 31 - top;
  if (kind === "steel") {
    if (u >= 3 && u <= 10 && v >= 3 && v <= 8) return u === 3 || v === 3 ? [0, 0] : (u + v) % 6 < 2 ? [11, 0.1] : [8, 0.2]; // the window
    if (u >= 11 && u <= 12 && v >= H * 0.45 && v <= H * 0.45 + 3) return [12, 0]; // the handle
    if (u >= 3 && u <= 7 && v >= 11 && v <= 13) return v === 12 && u !== 5 ? [0, 0] : [12, 0]; // the number plate
    if (v >= H - 4) return [15, 0.1];
    return [14, -0.15 + (v / H) * 0.35 + (u === 0 ? -0.1 : 0)];
  }
  if (kind === "shop") {
    if (u === 0 || u === 13 || v === 0 || v >= H - 6) return v >= H - 6 ? [14, 0.1] : [13, 0.1];
    if (u === 11 && v >= 8 && v <= H - 12) return [12, 0]; // the push bar
    return (u + v) % 7 < 2 ? [11, 0.15] : [8, 0.25 - (v / H) * 0.2]; // the glass, a warm light behind
  }
  return [14, 0];
};
for (const [key, top, kind, around] of [
  ["s", 7, "steel", plates],
  ["e", 10, "steel", corrWall(false)],
  ["o", 12, "shop", barBody(false)],
  ["h", 7, "steel", roomWall(false)],
  ["m", 10, "shop", corrWall(false)],
])
  WTEX[key] = mk(doorFace(top, kind, around), { wear: 0.5 });

// ---- floors, by name (an `acoustics.zones` floor): each one texture so plates meet; they sound like the deck/boards/matting
Object.assign(FLOORS, {
  roomF: { name: "room floor", key: "clank", carry: 0.9 },
  bathF: { name: "tile", key: "clank", carry: 1.1 },
  corrA: { name: "corridor plate", key: "clank", carry: 1 },
  corrB: { name: "corridor plate", key: "clank", carry: 1 },
  liftF: { name: "lift floor", key: "clank", carry: 1 },
  barF: { name: "stained boards", key: "wood", carry: 0.85 },
  concF: { name: "concrete", key: "clank", carry: 1.1 },
  stepF: { name: "concrete steps", key: "clank", carry: 1.1 },
});
const slat = (x, y) => ((x & 3) < 2 ? [0, 0.15] : [14, 0.05]);
// the corridor: dark plate with a seam every half cell; a drain strip down the middle. `corrA` for the row of cells on the
// north side (the strip along its south edge), `corrB` the south side (strip along its north edge)
const corrFloor = north => (x, y) => {
  const e = north ? 31 - y : y;
  if (e <= 2) return e === 0 ? [0, 0] : e === 2 ? [13, 0.1] : slat(x, y);
  if (e === 3) return [0, 0.2];
  if (x === 0 || x === 16) return [0, 0.2];
  if (x === 1 || x === 17) return [14, 0];
  return [15, fbase(x, y, 110) * 0.7];
};
FLOOR_TEX.corrA = [mk(corrFloor(true), { wear: 0.4 })];
FLOOR_TEX.corrB = [mk(corrFloor(false), { wear: 0.4 })];
// the room: worn vinyl, large squares, a faint seam at the half cell
FLOOR_TEX.roomF = [
  mk((x, y) => (x === 0 || y === 0 ? [0, 0.15] : x === 16 || y === 16 ? [14, -0.1] : [15, fbase(x, y, 111) * 0.6 + 0.05]), {
    wear: 0.5,
  }),
];
// the bathroom: small dark tiles, four texels each, with grout lines
FLOOR_TEX.bathF = [
  mk((x, y) => (x % 4 === 0 || y % 4 === 0 ? [0, 0.1] : [((x >> 2) + (y >> 2)) & 1 ? 15 : 14, fbase(x, y, 112) * 0.5]), {
    wear: 0.3,
  }),
];
// the lift: anti-slip diamond tread in steel with a dark rim
FLOOR_TEX.liftF = [
  mk(
    (x, y) => (x === 0 || y === 0 || x === 31 || y === 31 ? [0, 0.1] : x < 3 || y < 3 || x > 28 || y > 28 ? [15, 0] : [14, 0.1]),
    { hi: tread, wear: 0.3 },
  ),
];
// the bar: wide dark boards, long and straight, a lighter worn path
FLOOR_TEX.barF = [
  mk(
    (x, y) => {
      const row = y >> 3;
      if ((y & 7) === 0) return [0, 0.2];
      const xb = (x + row * 11) & 31;
      if (xb === 0) return [0, 0.1];
      return [
        hsh(row, 4, 113) < 0.25 ? 2 : 1,
        -0.25 + (hsh(row, (x + row * 11) >> 4, 114) - 0.5) * 0.3 + (vnz(x / 6, row, 115, 8) - 0.5) * 0.2,
      ];
    },
    { wear: 0.6, grain: 0.15 },
  ),
];
// the Well: poured concrete, one slab a cell, a two-texel joint on its edges (so it holds still on the far copies)
FLOOR_TEX.concF = [mk((x, y) => (x <= 1 || y <= 1 ? [15, 0.1] : [14, -0.1 + fbase(x, y, 116) * 0.8]), { wear: 0, grain: 0.06 })];

// the Well's stair treads: the same concrete with a pale nosing along the north edge (both flights fall to the north), so
// each step shows from above
FLOOR_TEX.stepF = [
  mk((x, y) => (y <= 2 ? [13, y === 2 ? 0.2 : -0.1] : x <= 1 ? [15, 0.1] : [14, -0.02 + fbase(x, y, 123) * 0.8]), {
    wear: 0,
    grain: 0.06,
  }),
];

// the docks corridor's middle lane: the Well's concrete with a lit teal line down it, east to west (the way to the docks)
FLOOR_TEX.dockF = [
  mk(
    (x, y) =>
      y >= 14 && y <= 17
        ? y === 14 || y === 17
          ? [7, 0.1]
          : [27, 0]
        : x <= 1 || y <= 1
          ? [15, 0.1]
          : [14, -0.1 + fbase(x, y, 116) * 0.8],
    {
      wear: 0,
      grain: 0.06,
    },
  ),
];

// ---- ceilings, by name: CEIL_SETS[name] is a list like CEILS (06-level reads it with a level's `ceilTex`, once the engine has it)
const CEIL_SETS = {
  room: [mk((x, y) => beams(x, y, (x, y) => (x === 16 || y === 16 ? [14, 0] : [15, 0.1 + fbase(x, y, 117) * 0.6])))],
  corr: [
    mk((x, y) =>
      beams(x, y, (x, y) => {
        if (y >= 13 && y <= 18) return y === 13 ? [13, 0] : y === 18 ? [0, 0] : [14, -0.1 + (y - 14) * 0.08]; // a cable tray down the middle
        return [15, 0.1 + fbase(x, y, 118) * 0.6];
      }),
    ),
  ],
  lift: [
    mk((x, y) =>
      beams(x, y, (x, y) => {
        if (x >= 6 && x <= 25 && y >= 12 && y <= 19) return y === 12 || y === 19 ? [13, 0] : [19, 0]; // an amber strip light
        return [14, -0.1 + fbase(x, y, 119) * 0.6];
      }),
    ),
  ],
  bar: [mk((x, y) => beams(x, y, (x, y) => (x % 16 < 3 ? [1, 0.1] : [15, 0.2 + fbase(x, y, 120) * 0.5])))],
  well: [mk((x, y) => beams(x, y, (x, y) => (x === 16 || y === 16 ? [0, 0.2] : [14, 0.1 + fbase(x, y, 121) * 0.8])))],
};

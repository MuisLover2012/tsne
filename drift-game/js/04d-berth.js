// ===== the Holdfast's berths: furniture, fittings and wall textures for the intro's cells and its lift =====
// New models in PROP_M (04-props) and wall looks in WV / WTEX, made with the same kit. The prop sizes are in voxels at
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
WTEX.F = wall(
  (x, y) => {
    if (y < 3) return plates(x, y);
    if (x <= 1 || x >= 30) return [0, x === 1 || x === 30 ? 0.3 : 0]; // the join between two leaves
    if (x <= 3 || x >= 28 || y === 3) return [15, 0.3]; // the frame
    if (y >= 5 && y <= 8) return ((x + y) >> 2) & 1 ? [0, 0.1] : [4, -0.3]; // the hazard band
    if (y === 4 || y === 9) return [0, 0];
    if (y >= 15 && y <= 17) return y === 17 ? [0, 0] : x >= 14 && x <= 17 ? [12, -0.1] : [13, y === 15 ? 0.25 : 0]; // the locking bar, its lock plate
    if ((x === 8 || x === 23) && (y === 12 || y === 21)) return [13, 0.4]; // bolt heads
    return [14, -0.2 + ((y - 9) / 19) * 0.35 + ((x - 4) % 8 === 0 ? -0.15 : 0)];
  },
  { k: 60, dirt: 1.3, seed: 9004 },
);
// a framed door's leaf (13-world frameDoor): a door panel of its own look, never the wall's, so only the door is seen to slide.
// The texture spans the leaf's width and one cell of height from its foot, so a 0.9 leaf shows rows 4..31 (row 4 its top edge).
// paint: the panel's colour; kind "cell" (a vision slit, stencil, handle, kick plate) or "lift" (brushed, a hazard band at the foot)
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
      if (y >= 27) return y === 27 ? [0, 0] : [14, 0.1 + (y - 28) * 0.08]; // the kick plate
      if (x >= 9 && x <= 22 && y >= 8 && y <= 11) return x === 9 || x === 22 || y === 8 || y === 11 ? [0, 0] : [8, 0.25]; // the vision slit
      if (x >= 24 && x <= 26 && y >= 16 && y <= 21) return x === 24 || y === 16 ? [0, 0] : [12, -0.2]; // the handle in its recess
      if (y >= 13 && y <= 14 && x >= 6 && x <= 17 && ((x * 5 + y) & 3) < 2) return [4, -0.2]; // stencilled marks
      if (y === 18 || y === 19) return [paint, y === 18 ? -0.25 : 0.25]; // a pressed rib
      return [paint, -0.1 + ((y - 5) / 22) * 0.3];
    },
    { wear: 0.6, seed },
  );
// the slots of three retired textures (a row cell door, lift steel and a lift panel): keeps the wear of every texture below
MKN += 3;
// the plain walls of the row: cold riveted plate, pipe runs, a conduit, a dull vent, dirtier than a deck's
WV.berth = [
  wall(plates, { k: 54, dirt: 1.2, rv: 1, streak: 1 }),
  wall(conduit, { k: 55, dirt: 1.2 }),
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
    if (y - top < len && y >= top) return [run < 0.11 ? 1 : 7, 0.15 + ((y - top) / len) * 0.2];
  }
  const py = y < 14 ? (y - 3) / 11 : (y - 16) / 11;
  return [15, -0.05 + py * 0.3 + hsh(x, y, k) * 0.12];
};
WV.dry = [
  wall(worn(false, 71), { k: 71, dirt: 1.6, rv: 1, streak: 1, trim: 15 }),
  wall(worn(true, 72), { k: 72, dirt: 1.6, rv: 1, trim: 15 }),
  wall(worn(false, 73), { k: 73, dirt: 1.9, rv: 1, streak: 1, trim: 15 }),
  wall(worn(false, 74), { k: 74, dirt: 1.5, rv: 1, trim: 15 }),
  wall(conduit, { k: 75, dirt: 1.8, trim: 15 }),
  wall(pipes, { k: 76, dirt: 1.8, trim: 15 }),
];

// ---- the Well: wall looks and shop signs (content/levels/well.js) ----
// a shut unit's door in the concrete, with a small lamp on its plate: lit (W), dead (V)
const wellDoor = lit => (x, y) => {
  if (x >= 5 && x <= 24 && y >= 4) {
    if (x === 5 || x === 24) return [0, 0];
    if (x === 6 || x === 23) return [15, 0.3];
    if (y === 4) return [0, 0];
    if (x >= 11 && x <= 18 && y === 8) return [0, 0]; // the slit
    if (x >= 20 && x <= 21 && y >= 16 && y <= 18) return [12, 0.1]; // the lock plate
    return [14, -0.15 + ((y - 4) / 23) * 0.4 + (x === 7 ? -0.1 : 0)];
  }
  if (x >= 27 && x <= 30 && y >= 7 && y <= 11)
    return x === 27 || x === 30 || y === 7 || y === 11 ? [15, 0] : lit ? [19, 0] : [15, 0.2];
  if (x === 0) return [0, 0.15];
  if (x === 1) return [13, 0.1];
  return [14, 0.05 + (y / 31) * 0.12];
};
WTEX.W = wall(wellDoor(true), { k: 61, dirt: 0.8 });
WTEX.V = wall(wellDoor(false), { k: 62, dirt: 0.9 });
MKN++; // a retired counter texture's slot
// the Dry Cell's door: a scarred steel leaf with a round port and a warm light behind it; X the same with a red bar and no port (it is
// also framed doors' trim and reveals, js/06-level.js `ftex`)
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
// framed doors' leaves by the level's doorTex key (`*` for the rest): teal cell doors on the row, darker steel in the lift, rust
// for the shut units; the Dry Cell's door (B above) keeps its leaf
const DOOR_LEAF = {
  K: leafTex(3, "cell", 901),
  L: leafTex(12, "lift", 902),
  B: WTEX.B,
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
// unit's own colour c; plain concrete above the first storey. kind: frost (a plain lit pane), grille (bars), blind (slats),
// shelf (goods on shelves behind the glass)
const unitPane = (kind, c) => (x, y) => {
  if (x < 2 || x > 29 || y < 5 || y > 26) return wellBody(x, y);
  if (y > 24) return [13, y === 25 ? -0.1 : 0.15]; // the sill
  if (x === 2 || x === 29 || y === 5 || y === 24 || x === 15 || x === 16) return [0, 0]; // frame and mullion
  if (kind === "grille") return x % 3 === 0 || y === 14 || y === 15 ? [0, 0] : [c, 0];
  if (kind === "blind") return y % 3 === 0 ? [c, 0] : [15, 0.1 + (y % 3) * 0.1];
  if (kind === "shelf") {
    if (y === 12 || y === 19) return [15, 0.1];
    if ((y > 8 && y < 12 && x % 5 === 2) || (y > 15 && y < 19 && x % 5 === 0)) return [7, 0.2];
  }
  return [c, 0];
};
const unitDoor = (c, mark) => (x, y) => {
  if (y >= 2 && y <= 3 && x >= 10 && x <= 21) return [c, 0]; // the lit transom: the unit's lamp
  if (x < 8 || x > 23 || y < 5) return wellBody(x, y);
  if ((x === 9 || x === 22) && (y === 6 || y === 27)) return [15, 0.3]; // a hatch's cut corners
  if (x === 8 || x === 23 || y === 5) return y > 5 && y % 6 === 2 ? [13, 0.1] : [15, 0.3]; // the frame, bolted
  if (y >= 28) return y < 30 && ((x + y) >> 1) & 1 ? [4, 0.15] : [15, 0.1]; // the sill, a hazard strip on it
  if (mark && y >= 9 && y <= 14 && x >= 12 && x <= 19) return y === 9 || y === 14 || x === 12 || x === 19 ? [0, 0] : [c, 0]; // a small lit window
  if (x >= 20 && x <= 21 && y >= 17 && y <= 19) return [12, 0]; // the handle
  return [14, -0.12 + ((y - 6) / 25) * 0.3 + (x === 9 ? -0.1 : 0)];
};
const unitTex = fn => Object.assign(mk(fn, { wear: 0, grain: 0.06, flat: true }), { up: WTEX.w });
// the units' looks by name (level keys `faces` and, for the one-letter names, `tiles`): loan sharks (green, bars), debt
// collector (red), clinic (pale), the Hiring Hall (H, amber), the general store (E, goods on shelves), a shut or lit berth door
Object.assign(WTEX, {
  uLoanW: unitTex(unitPane("grille", 22)),
  uLoanD: unitTex(unitDoor(22, true)),
  uDebtW: unitTex(unitPane("frost", 18)),
  uDebtD: unitTex(unitDoor(18, false)),
  uClinW: unitTex(unitPane("frost", 27)),
  uClinD: unitTex(unitDoor(27, true)),
  uShutD: unitTex(unitDoor(15, false)),
  uLitD: unitTex(unitDoor(19, false)),
  H: unitTex(unitPane("frost", 19)),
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

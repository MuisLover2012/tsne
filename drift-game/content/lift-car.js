// ===== The lift car: one 2 x 2 goods car, built the same at both ends of a ride =====
// liftCar({ x, y, face, verb, to }) returns the pieces of a car whose inside top-left cell is (x, y), with its double door on the side
// `face` ("N", "E", "S", "W"). The caller spreads them into its level (rects, doors, pairs, props, lamps, holds, lights, tiles, doorTex,
// ceils) and keeps `lift` as the level's `lift`. The car is designed facing east and turned for the other sides, so two cars of
// different faces are still the same car: the same size, props, lamps, and the same spot and facing for you inside (`lift.arrive`),
// and the ride (js/18u-intro.js) maps your place from one car to the other. The lobby outside the door is the level's own.
//   rects   [[x0, y0, x1, y1]]   the 2 x 2 inside      doors  [[x, y], [x, y]]   the two door cells      pairs  [[x1, y1, x2, y2]]
//   props   handrail, liftPanel (our own, bigger, with a floor digit), stripLamp (js/04e-interior.js; plain stand-ins are made here when it isn't loaded)
//   lamps   one amber ceiling lamp     (the ride's lamps are made by js/18x-transit.js for any level with a `lift`)
//   //   holds   [[x, y, 1]] the doors open     tiles { L: [...] } clean steel round the car     doorTex { "x,y": "L" }
//   ceils   [[x0, y0, x1, y1, 1.2]] the car's low ceiling (the lobby's own is its level's)
//   lift    { door, doors, at, panel, arrive: [x, y, facing], verb, to, floor, dir }  what js/18x-transit.js reads
// Options: x, y, face, verb ("go down" / "go up": the panel's prompt and the arrow on its screen), to (the level it rides to), floor
// (0 to 9, the digit on the panel here; the ride counts from this level's floor to the next one's; default 7 going down, 3 going up).
// The car's look is made here too: its own clean steel (WTEX.L), a cool lamp, rails fixed to the wall at
// hip height, and a panel whose screen shows the floor (liftPanelModel(digit, dir)); the ride swaps the digit as it counts.
if (typeof PROP_M !== "undefined") {
  for (const [name, old] of [
    ["handrail", "rail"],
    ["liftPanel", "liftpanel"],
    ["stripLamp", "strip"],
  ])
    if (!PROP_M[name] && PROP_M[old]) PROP_M[name] = PROP_M[old];
}

// ---- the car's own look ----
// clean brushed steel (WTEX.L, for the walls and the door leaves alike: the Well's own car code uses the key L too): the same pale panel
// everywhere with fine upright brushing, a dark thin lip on each cell edge (the seam, and a door leaf's rubber), a lit seam down the
// middle and a groove at hip height. No grime: the old walls read as brown smears under the amber lamp.
const liftSteel = (x, y) => {
  if (y === 0) return [15, 0];
  if (y === 1) return [14, -0.1];
  if (y === 2) return [13, 0.2];
  if (y >= 28) return [14, 0.05 + (y - 28) * 0.04]; // the kick plate
  if (y === 27) return [14, 0];
  if (x === 0 || x === 31) return [13, -0.15];
  if (x === 15 || x === 16) return [13, x === 15 ? -0.15 : 0.1];
  if (y === 17 || y === 18) return y === 17 ? [14, -0.12] : [13, 0.18];
  return [13, 0.02 + (hsh(x, 0, 71) - 0.5) * 0.05]; // brushing
};
if (typeof mk === "function" && typeof WTEX !== "undefined") WTEX.L = mk(liftSteel, { wear: 0, grain: 0.05 });
// seven segments of a digit, each a [x, z, w, h] bar of a 7 x 12 voxel figure (the panel's floor display)
const LIFT_SEG = {
  a: [1, 10, 5, 2],
  b: [5, 7, 2, 3],
  c: [5, 2, 2, 3],
  d: [1, 0, 5, 2],
  e: [0, 2, 2, 3],
  f: [0, 7, 2, 3],
  g: [1, 5, 5, 2],
};
const LIFT_DIGIT = ["abcdef", "bc", "abged", "abgcd", "fgbc", "afgcd", "afgedc", "abc", "abcdefg", "abcdfg"];
// the lift's panel (0.3 x 0.5 cell, 0.03 deep: a plate flat on the wall): a dark screen with the floor digit lit amber and an arrow above it, three buttons, in clean steel.
// One model per digit and arrow, made when asked (the ride swaps them as the floors tick by); `digit` null shows a dash
function liftPanelModel(digit, dir = "down") {
  const name = "liftPanel" + (digit === null ? "-" : digit) + dir[0];
  if (PROP_M[name] || typeof model !== "function") return PROP_M[name] ? name : "liftPanel";
  PROP_M[name] = model(
    19,
    2,
    32,
    k => {
      k.box(0, 18, 0, 0, 0, 31, 13); // the plate, flat on the wall (2 voxels deep: 0.03 cell)
      k.box(0, 18, 1, 1, 0, 0, 15); // its rim
      k.box(0, 18, 1, 1, 31, 31, 15);
      k.box(0, 0, 1, 1, 0, 31, 14);
      k.box(18, 18, 1, 1, 0, 31, 14);
      k.box(2, 16, 1, 1, 10, 30, 14); // the frame of the screen
      k.box(3, 15, 1, 1, 11, 29, 0); // the dark glass
      const bits = digit === null ? "g" : LIFT_DIGIT[digit];
      for (const c of bits) {
        const [x, z, w, h] = LIFT_SEG[c];
        k.box(13 - x - w, 12 - x, 1, 1, 12 + z, 12 + z + h - 1, 20); // the digit, lit amber (mirrored: x runs right to left seen from the front)
      }
      for (let r = 0; r < 4; r++) {
        const w = 3 - r, // the arrow's rows, wide to narrow toward its point
          z = dir === "down" ? 28 - r : 25 + r;
        k.box(9 - w, 9 + w, 1, 1, z, z, 19);
      }
      for (const x of [3, 8, 13]) k.box(x, x + 2, 1, 1, 3, 5, 19); // three buttons
    },
    64,
  );
  return name;
}
const LIFT_CEIL = 1.2; // the car's ceiling (2.6 m)
const LIFT_PANEL = { off: 0.016, z: 0.33 }; // the panel's middle off the wall (half its depth: flush) and its foot (its middle at chest height)
function liftCar({ x, y, face = "E", verb = "go down", to, floor } = {}) {
  const dir = /up/i.test(verb) ? "up" : "down";
  floor ??= dir === "down" ? 7 : 3;
  const turns = { E: 0, S: 1, W: 2, N: 3 }[face];
  if (turns === undefined) throw new Error("liftCar: face is N, E, S or W");
  const cx = x + 1,
    cy = y + 1,
    // a point of the car drawn facing east (lx, ly in 0..2 inside, door at lx = 2), turned about its middle to the real side
    at = (lx, ly) => {
      let rx = lx - 1,
        ry = ly - 1;
      for (let i = 0; i < turns; i++) [rx, ry] = [-ry, rx];
      return [cx + rx, cy + ry];
    },
    // a prop looking along `look` in the car's own frame (a model's front is its +y side and, turned by f, looks along f:
    // 03-voxels voxAxes, its x runs along f + PI/2; so it lies along the wall behind it)
    prop = (m, lx, ly, look, z) => {
      const [px, py] = at(lx, ly);
      return z === undefined ? [m, px, py, look + turns * (Math.PI / 2)] : [m, px, py, look + turns * (Math.PI / 2), z];
    },
    cell = (lx, ly) => at(lx + 0.5, ly + 0.5).map(Math.floor),
    N = (Math.PI / 2) * 3, // looking along -y (the north wall's face looks south: PI/2; the south wall's looks north: 3PI/2)
    S = Math.PI / 2,
    E = 0,
    inside = [0, 1].flatMap(i => [0, 1].map(j => cell(i, j))),
    ix = inside.map(c => c[0]),
    iy = inside.map(c => c[1]),
    door = [cell(2, 0), cell(2, 1)].sort((a, b) => a[1] - b[1] || a[0] - b[0]),
    // the cells of the car and its door, and the wall round them (not the lobby column beyond the door)
    inCar = new Set([...inside, ...door].map(c => c.join(","))),
    lobby = new Set([cell(3, -1), cell(3, 0), cell(3, 1), cell(3, 2)].map(c => c.join(","))),
    steel = [];
  for (let lx = -1; lx <= 2; lx++)
    for (let ly = -1; ly <= 2; ly++) {
      const c = cell(lx, ly).join(",");
      if (!inCar.has(c) && !lobby.has(c)) steel.push(cell(lx, ly));
    }
  const props = [],
    wall = 0.045; // the rail's back touches the wall (half its depth, in cells)
  // a hand rail at hip height round the back and both side walls (the panel takes the door end of the north wall)
  for (const ly of [0.5, 1.5]) props.push(prop("handrail", wall, ly, E, 0.42));
  for (const lx of [0.5, 1.5]) props.push(prop("handrail", lx, 2 - wall, N, 0.42));
  props.push(prop("handrail", 0.5, wall, S, 0.42));
  props.push(prop(liftPanelModel(floor, dir), 1.62, LIFT_PANEL.off, S, LIFT_PANEL.z)); // the control panel flat on the north wall by the door
  const [dx0, dy0] = door[0],
    [dx1, dy1] = door[1],
    [px, py] = at(1.62, 0.16),
    [ax, ay] = at(0.9, 1);
  const lamps = [{ x: cx, y: cy, z: 1.0, r: 3.6, i: 1.5, c: [232, 238, 246], hang: true, cone: false }]; // a cool white: steel stays steel
  return {
    rects: [[Math.min(...ix), Math.min(...iy), Math.max(...ix), Math.max(...iy)]],
    doors: door,
    pairs: [[dx0, dy0, dx1, dy1]],
    props,
    lamps,
    holds: door.map(d => [d[0], d[1], 1]),
    tiles: { L: steel },
    doorTex: { [dx0 + "," + dy0]: "L", [dx1 + "," + dy1]: "L" },
    ceils: [
      [Math.min(...ix, dx0, dx1), Math.min(...iy, dy0, dy1), Math.max(...ix, dx0, dx1), Math.max(...iy, dy0, dy1), LIFT_CEIL],
    ],
    lift: {
      door: door[0],
      doors: door,
      at: [cx, cy],
      panel: [px, py],
      arrive: [ax, ay, E + turns * (Math.PI / 2)],
      verb,
      to,
      floor,
      dir,
    },
  };
}

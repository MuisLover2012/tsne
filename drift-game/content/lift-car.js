// ===== The lift car: one 2 x 2 goods car, built the same at both ends of a ride =====
// liftCar({ x, y, face, verb, to }) returns the pieces of a car whose inside top-left cell is (x, y), with its double door on the side
// `face` ("N", "E", "S", "W"). The caller spreads them into its level (rects, doors, pairs, props, lamps, holds, lights, tiles, doorTex,
// ceils) and keeps `lift` as the level's `lift`. The car is designed facing east and turned for the other sides, so two cars of
// different faces are still the same car: the same size, props, lamps, and the same spot and facing for you inside (`lift.arrive`),
// and the ride (js/18u-intro.js) maps your place from one car to the other. The lobby outside the door is the level's own.
//   rects   [[x0, y0, x1, y1]]   the 2 x 2 inside      doors  [[x, y], [x, y]]   the two door cells      pairs  [[x1, y1, x2, y2]]
//   props   handrail, liftPanel, stripLamp (js/04e-interior.js; plain stand-ins are made here when it isn't loaded)
//   lamps   one amber ceiling lamp     lights  two "pulse" lamps in the lobby by the door: they sweep past the door gap in the ride
//   holds   [[x, y, 1]] the doors open     tiles { L: [...] } brushed steel round the car     doorTex { "x,y": "L" }
//   ceils   [[x0, y0, x1, y1, 1.2]] the car's low ceiling (the lobby's own is its level's)
//   lift    { door, doors, at, panel, arrive: [x, y, facing], verb, to }  what js/18u-intro.js reads
if (typeof PROP_M !== "undefined") {
  for (const [name, old] of [
    ["handrail", "rail"],
    ["liftPanel", "liftpanel"],
    ["stripLamp", "strip"],
  ])
    if (!PROP_M[name] && PROP_M[old]) PROP_M[name] = PROP_M[old];
}
const LIFT_CEIL = 1.2; // the car's ceiling (2.6 m)
// a model has its front on its +y side and, turned by f, looks along f - PI/2 (tested on the panel); a prop that looks along
// direction d is placed at facing d + PI/2
const LIFT_FRONT = Math.PI / 2;
function liftCar({ x, y, face = "E", verb = "go down", to } = {}) {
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
    prop = (m, lx, ly, look, z) => {
      const [px, py] = at(lx, ly);
      return z === undefined
        ? [m, px, py, look + turns * (Math.PI / 2) + LIFT_FRONT]
        : [m, px, py, look + turns * (Math.PI / 2) + LIFT_FRONT, z];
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
  const props = [];
  // a hand rail round the back and both side walls (the panel takes the door end of the north wall), amber strips above them
  for (const ly of [0.5, 1.5]) props.push(prop("handrail", 0.08, ly, E, 0.42), prop("stripLamp", 0.08, ly, E, 0.98));
  for (const lx of [0.5, 1.5]) props.push(prop("handrail", lx, 1.92, N, 0.42), prop("stripLamp", lx, 1.92, N, 0.98));
  props.push(prop("handrail", 0.5, 0.08, S, 0.42), prop("stripLamp", 0.5, 0.08, S, 0.98), prop("stripLamp", 1.5, 0.08, S, 0.98));
  props.push(prop("liftPanel", 1.62, 0.08, S, 0.22)); // the control panel on the north wall by the door
  const [dx0, dy0] = door[0],
    [dx1, dy1] = door[1],
    [px, py] = at(1.62, 0.16),
    [ax, ay] = at(0.9, 1);
  const lamps = [{ x: cx, y: cy, z: 1.0, r: 3.4, i: 0.95, c: [255, 168, 92], hang: true, cone: false }];
  // two lamps in the lobby by the door: the ride lets them pass through the gap between the leaves
  const lights = [
    { k: "pulse", x: at(3.5, 1)[0], y: at(3.5, 1)[1], r: 5, i: 1.6, c: [255, 190, 110], hz: 1.5, live: false },
    { k: "pulse", x: at(3.5, 0.5)[0], y: at(3.5, 0.5)[1], r: 4, i: 1.1, c: [255, 160, 90], hz: 1.5, ph: 2.1, live: false },
  ];
  return {
    rects: [[Math.min(...ix), Math.min(...iy), Math.max(...ix), Math.max(...iy)]],
    doors: door,
    pairs: [[dx0, dy0, dx1, dy1]],
    props,
    lamps,
    lights,
    holds: door.map(d => [d[0], d[1], 1]),
    tiles: { L: steel },
    doorTex: { [dx0 + "," + dy0]: "L", [dx1 + "," + dy1]: "L" },
    ceils: [
      [Math.min(...ix, dx0, dx1), Math.min(...iy, dy0, dy1), Math.max(...ix, dx0, dx1), Math.max(...iy, dy0, dy1), LIFT_CEIL],
    ],
    lift: { door: door[0], doors: door, at: [cx, cy], panel: [px, py], arrive: [ax, ay, E + turns * (Math.PI / 2)], verb, to },
  };
}

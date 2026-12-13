// ===== The lift car: one goods lift, built the same at both ends (STAND-IN written by the Berth Row builder; the lift builder's version wins) =====
// liftCar({ x, y, face }) -> { rects, doors, pairs, props, lamps, holds, lift }: a 2 x 2 cell car whose inside top-left cell is (x, y), with its
// double door on side `face` ("N", "E", "S", "W"). The caller merges the arrays into its level and sets `lift.to`.
function liftCar({ x, y, face }) {
  const d = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[face], // from the car's middle towards its door
    p = [-d[1], d[0]], // across the car
    cx = x + 1,
    cy = y + 1,
    dc = [[-0.5], [0.5]].map(([s]) => [Math.floor(cx + d[0] * 1.5 + p[0] * s), Math.floor(cy + d[1] * 1.5 + p[1] * s)]);
  const at = (a, b, k = 0) => [cx + d[0] * a + p[0] * b, cy + d[1] * a + p[1] * b, k];
  const props = [],
    wall = 0.93; // the side walls' distance from the middle
  const face2 = (a, b) => Math.atan2(b, a);
  const pan = at(0.55, wall);
  props.push(["liftPanel", pan[0], pan[1], face2(-p[0], -p[1]), 0.2]);
  for (const s of [-1, 1])
    for (const a of s > 0 ? [-0.45] : [-0.5, 0.5]) {
      const q = at(a, s * wall);
      props.push(["handrail", q[0], q[1], face2(-s * p[0], -s * p[1]), 0.4]);
    }
  for (const s of [-1, 1]) {
    const q = at(0, s * wall);
    props.push(["stripLamp", q[0], q[1], face2(-s * p[0], -s * p[1]), 0.95]);
  }
  return {
    rects: [[x, y, x + 1, y + 1], ...dc.map(([a, b]) => [a, b, a, b])],
    doors: dc,
    pairs: [[dc[0][0], dc[0][1], dc[1][0], dc[1][1]]],
    props,
    lamps: [{ x: cx, y: cy, z: 1.0, r: 3.4, i: 1.0, c: [255, 168, 92], hang: true, cone: false }],
    holds: dc.map(([a, b]) => [a, b, 0]),
    lift: {
      door: dc[0],
      doors: dc,
      at: [cx, cy],
      panel: [pan[0], pan[1]],
      arrive: [cx, cy, face2(d[0], d[1])],
      to: "well",
      lights: [0],
    },
  };
}

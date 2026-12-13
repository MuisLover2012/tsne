// ===== The lift car, the same at both ends of the ride (STAND-IN by the Well's builder; the lift builder's file wins) =====
// liftCar({ x, y, face }) gives a goods car 2 x 2 cells inside, whose inside top-left cell is (x, y), with one wide double
// door (two door cells that part from the middle) on side `face` ("N", "E", "S", "W"). The caller merges the arrays into its
// level and sets `lift.to`. Brushed steel walls (tile L), a rail and an amber strip on both side walls, the panel by the door.
globalThis.liftCar = ({ x, y, face }) => {
  const F = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] }[face],
    a = Math.atan2(F[1], F[0]), // the way you face to walk out
    cx = x + 1,
    cy = y + 1, // the car's middle
    side = [-F[1], F[0]], // along the door
    dd = [0, 1].map(i => [Math.floor(cx + F[0] * 1.5 + side[0] * (i - 0.5)), Math.floor(cy + F[1] * 1.5 + side[1] * (i - 0.5))]),
    walls = [];
  for (let j = y - 1; j <= y + 2; j++)
    for (let i = x - 1; i <= x + 2; i++)
      if ((i < x || i > x + 1 || j < y || j > y + 1) && !dd.some(d => d[0] === i && d[1] === j)) walls.push([i, j]);
  const props = [],
    back = [cx - F[0] * 0.95, cy - F[1] * 0.95];
  for (const s of [-1, 1])
    for (const t of [-0.5, 0.5]) {
      const px = cx + side[0] * s * 0.9 + F[0] * t,
        py = cy + side[1] * s * 0.9 + F[1] * t,
        fa = Math.atan2(-side[1] * s, -side[0] * s);
      props.push(["rail", px, py, fa, 0.42], ["strip", px, py, fa, 0.82]);
    }
  props.push(["liftpanel", back[0], back[1], a, 0.35]);
  return {
    rects: [[x, y, x + 1, y + 1]],
    doors: dd,
    pairs: [[dd[0][0], dd[0][1], dd[1][0], dd[1][1]]],
    props,
    lamps: [{ x: cx, y: cy, r: 3.4, i: 0.95, c: [255, 168, 92], z: 0.9, hang: true, cone: false }],
    holds: dd.map(d => [d[0], d[1], 0]),
    tiles: { L: walls },
    lights: [{ k: "pulse", x: cx, y: cy, r: 4, i: 1.6, c: [255, 190, 110], hz: 1.5, live: false }],
    lift: {
      door: dd[0],
      doors: dd,
      at: [cx, cy],
      panel: back,
      arrive: [cx, cy, a],
      lights: [0],
    },
  };
};

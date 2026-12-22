// (a plain stand-in for the hangar until its own file is here: the same interface)
const hangarPart = (ox, oy) => ({
  rects: [[ox, oy, ox + 29, oy + 21]],
  doors: [10, 11, 12].map(y => [ox - 1, oy + y]),
  holds: [10, 11, 12].map(y => [ox - 1, oy + y, 1]),
  props: [["cargoBox", ox + 5, oy + 4, 0.2]],
  lamps: [{ x: ox + 8, y: oy + 11, z: 4, r: 9, i: 1.2, c: [178, 204, 245], hang: true, cone: false }],
  grime: null,
  heights: [],
  way: [ox - 0.5, oy + 11.5],
});

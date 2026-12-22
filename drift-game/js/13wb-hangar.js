// ===== the raiders' launch hangar: the great hall at the stern of their ship, whole and torn (content/levels/hangar-part.js places it) =====
// One hall, 30 cells long and 22 wide, built of the yard's boxes (13v), so it is the same room in every level it stands in: whole in
// their-ship, coming apart in `loose`, torn open and dark in `adrift` (18zh). In its own cells x runs from the gate in the west (0) to the
// mouth on space in the east (30), y from the north wall (0) to the south (22), z up from the floor. The parts that go when it tears are models of
// their own (HANGAR.sets says which stand there in which state); hangarSet shows one state or the other without building anything again.
const HANGAR = {
  long: 30,
  wide: 22,
  high: 13,
  gate: [9, 12, 4.2], // the way in, in the west wall: from y to y, and how high
  mouth: [6.6, 20.4, 10.6], // the way out, in the east: from y to y, how high (what is north of it is the half of the door that stuck)
  boat: [18.6, 10.5], // the middle of the launch on her rails
  hatch: [18.6, 12.75], // where you stand to lay a hand on her hatch
  posts: [
    [6.5, 15.5],
    [6.5, 6],
    [12.5, 17],
    [18.5, 17],
    [12.5, 5.5],
  ], // the rail posts, each with its strap
  now: "whole", // the state it stands in
  near: 4.6, // the gate goes up when you are this near
  sets: {
    whole: ["hall", "west", "gate", "roof", "crane", "boat"],
    gone: ["hall", "west", "gate", "roof", "crane"], // the launch is out
    open: ["hall", "rim", "crane"], // and the west wall
    torn: ["hall", "rim", "wreck"], // long after
  },
};
// a number of its own for each place of the hall, 0 to 1
const hangarLuck = (i, k) => hsh(i, k, 9301);
// the torn edge of the west wall: how high the hole is at y (0: the wall still stands there)
const hangarHole = y => {
  const u = (y - 11.2) / 8.2;
  return Math.abs(u) >= 1 ? 0 : 9.6 * Math.sqrt(1 - u * u) + hangarLuck(Math.floor(y * 1.4), 3) * 1.6;
};
// is this piece of the roof gone once it is torn (its middle)
const hangarOpenRoof = (x, y) => {
  const d = Math.hypot((x - 17) / 11, (y - 13) / 6.4);
  return d + hangarLuck(Math.floor(x), Math.floor(y) + 50) * 0.35 < 1;
};
// the hall's own boxes: walls, ribs, beams, walkways, the control cabin, the mouth's frame and the half door that stuck. Never changes
YARD_KIT.hangar = () => {
  const { long: L, wide: D, high: Hh, mouth: M } = HANGAR,
    B = [],
    add = (x0, x1, y0, y1, z0, z1, c, look = "plate", sc = 2) => B.push([x0, x1, y0, y1, z0, z1, c, look, sc]),
    both = (x0, x1, a, b, z0, z1, c, look, sc) => (add(x0, x1, a, b, z0, z1, c, look, sc), add(x0, x1, D - b, D - a, z0, z1, c, look, sc)); // prettier-ignore
  // the long walls in three storeys of plates, a dark ribbed band along their foot, two pipes and a cable tray
  for (let i = 0; i < 6; i++)
    for (let k = 0; k < 3; k++)
      for (const s of [0, 1]) {
        const c = [14, 15, 14, 13, 15][(hangarLuck(i * 3 + k, s) * 5) | 0],
          x = i * 5,
          z = [0, 4.4, 8.8, Hh][k],
          z1 = [0, 4.4, 8.8, Hh][k + 1];
        add(x, x + 5, s ? D - 0.05 : -0.4, s ? D + 0.4 : 0.05, z, z1, c, k === 1 && hangarLuck(i, s + 9) < 0.4 ? "mark" : "plate", k ? 4.4 : 2.6); // prettier-ignore
      }
  both(0, L, 0.05, 0.24, 0, 1.1, 15, "rib", 1.1);
  both(0, L, 0.05, 0.3, 1.1, 1.22, 4, "hazard", 0.8);
  both(0, L, 0.05, 0.45, 5.4, 5.75, 13, "tank", 1.2);
  both(0, L - 3, 0.05, 0.36, 5.9, 6.1, 2, "tank", 1);
  both(0, L, 0.05, 0.6, 9.5, 9.7, 15, "truss", 0.4);
  // a rib every five cells, thick at its foot, a lattice beam over the hall from one to the other, its knees, and a lamp tray under it
  for (let x = 2.5, i = 0; x < L - 1; x += 5, i++) {
    both(x - 0.42, x + 0.42, 0.05, 1.15, 0, 2.2, 15, "plate", 1.2);
    both(x - 0.3, x + 0.3, 0.05, 0.8, 2.2, 10.9, 14, "plate", 1.4);
    both(x - 0.44, x - 0.3, 0.05, 0.92, 2.2, 10.9, 13, "plate", 1.4);
    both(x - 0.44, x + 0.44, 0.05, 1.17, 2.2, 2.4, 4, "hazard", 0.6);
    add(x - 0.3, x + 0.3, 0.4, D - 0.4, 10.9, 12.5, 14, "truss", 1.6);
    add(x - 0.4, x + 0.4, 0.4, D - 0.4, 12.5, 12.75, 13);
    both(x - 0.26, x + 0.26, 0.8, 2.6, 9.9, 10.9, 15, "truss", 1);
    both(x - 0.12, x + 0.12, 1.15, 1.28, 3.4, 3.66, i % 2 ? 15 : 18);
    add(x - 0.5, x + 0.5, 8.2, 13.8, 10.62, 10.86, 15);
    if (i < 4) add(x - 0.16, x + 0.16, 8.5, 13.5, 10.54, 10.62, i === 2 ? 15 : 28, i === 2 ? "plate" : "hangar " + (i + 1));
  }
  // the crane's two rails, and long girders under the roof
  both(0, L - 1.4, 1.2, 1.7, 9.7, 10.1, 13, "plate", 1.4);
  for (const y of [6, 15.6]) add(0, L, y, y + 0.4, 11.9, 12.6, 15, "truss", 0.7);
  // two walkways: along the north wall one storey up, along the south wall two; the south one broke long ago
  const walk = (x0, x1, y0, y1, z, rail) => {
    add(x0, x1, y0, y1, z, z + 0.12, 14, "grate", 1.5);
    for (const h of [0.26, 0.5]) add(x0, x1, rail - 0.03, rail + 0.03, z + h, z + h + 0.05, 13);
    for (let x = x0; x <= x1; x += 1.7) add(x, x + 0.06, rail - 0.035, rail + 0.035, z, z + 0.52, 13);
    for (let x = x0 + 0.8; x < x1; x += 3.4) add(x, x + 0.14, y0, y1, z - 0.32, z, 15);
  };
  walk(0.2, 26.4, 0.1, 1.9, 4.3, 1.86);
  walk(0.2, 9.8, D - 1.9, D - 0.1, 7.2, D - 1.86);
  walk(16.4, 26.4, D - 1.9, D - 0.1, 7.2, D - 1.86);
  // a ladder from the north walkway down to the floor
  for (const x of [5.2, 5.7]) add(x, x + 0.06, 1.92, 1.98, 0, 4.9, 13);
  for (let z = 0.25; z < 4.4; z += 0.3) add(5.2, 5.76, 1.93, 1.97, z, z + 0.05, 13);
  // the control cabin, hung on the north wall over the walkway: long lit panes under a brow
  add(9.6, 15.4, 0, 2.4, 6.6, 9.3, 14, "plate", 2);
  add(9.4, 15.6, 0, 2.7, 9.3, 9.6, 13, "plate", 2);
  add(9.7, 15.3, 2.4, 2.46, 7.35, 8.75, 15);
  for (let i = 0; i < 6; i++)
    add(9.86 + i * 0.91, 10.62 + i * 0.91, 2.46, 2.49, 7.5, 8.6, i === 3 ? 0 : 20, i === 3 ? "plate" : "hangar 6");
  for (const x of [10, 14.6]) add(x, x + 0.4, 0.1, 2.2, 5.7, 6.6, 15, "truss", 0.9);
  // the mouth: two great posts, a brow, a striped sill, and the half door that has not moved for years
  add(L - 1.8, L + 0.3, -0.4, 1.5, 0, Hh, 15, "plate", 2.6);
  add(L - 1.8, L + 0.3, M[1], D + 0.4, 0, Hh, 15, "plate", 2.6);
  add(L - 1.95, L - 1.8, M[1], M[1] + 0.5, 0, M[2], 4, "hazard", 1);
  add(L - 1.8, L + 0.3, -0.4, D + 0.4, M[2], Hh, 14, "plate", 2.6);
  add(L - 1.95, L - 1.8, 1.4, M[1] + 0.5, M[2], M[2] + 0.5, 4, "hazard", 1);
  add(L - 2.05, L - 1.8, 9, 18, 11.5, 12.3, 15, "mark", 1.6);
  add(L - 0.75, L + 0.3, -0.4, D + 0.4, -0.5, 0.03, 13, "plate", 2);
  add(L - 1.3, L - 0.75, M[0], M[1], 0, 0.02, 4, "hazard", 1);
  add(L - 0.95, L - 0.35, 1.5, M[0] - 0.9, 0, M[2], 14, "plate", 3.2);
  for (let i = 0; i < 4; i++) add(L - 0.95, L - 0.35, M[0] - 0.9, M[0] - 0.9 + 0.9 * [1, 0.7, 0.95, 0.55][i], (i * M[2]) / 4, ((i + 1) * M[2]) / 4, i % 2 ? 14 : 13, "plate", 2); // prettier-ignore
  for (const y of [2.2, 4.4]) add(L - 1.15, L - 0.95, y, y + 0.35, 0, M[2], 15);
  for (const z of [2.6, 5.4, 8.2]) add(L - 1.1, L - 0.95, 1.5, M[0] - 0.9, z, z + 0.3, 13);
  // the rails she runs out on, and the stripes beside them
  for (const y of [HANGAR.boat[1] - 1.1, HANGAR.boat[1] + 1.1]) add(5, L, y - 0.09, y + 0.09, 0, 0.09, 13, "plate", 2);
  for (let x = 5.4; x < L - 0.5; x += 1.6) add(x, x + 0.34, HANGAR.boat[1] - 1.3, HANGAR.boat[1] + 1.3, 0, 0.035, 15);
  for (const y of [HANGAR.boat[1] - 2.1, HANGAR.boat[1] + 2]) add(5, L - 1, y, y + 0.1, 0, 0.012, 4, "hazard", 0.6);
  // the posts with their straps: a thick stanchion, a yellow head, the strap wound on it
  for (const [x, y] of HANGAR.posts) {
    add(x - 0.16, x + 0.16, y - 0.16, y + 0.16, 0, 0.06, 15);
    add(x - 0.07, x + 0.07, y - 0.07, y + 0.07, 0.06, 0.62, 14);
    add(x - 0.1, x + 0.1, y - 0.1, y + 0.1, 0.54, 0.64, 4, "hazard", 0.4);
    add(x - 0.1, x + 0.1, y - 0.1, y + 0.1, 0.3, 0.42, 3);
    add(x + 0.02, x + 0.05, y + 0.1, y + 0.12, 0.08, 0.32, 3);
  }
  return B;
};
// the west wall and what it loses: whole; and the same wall with the hole in it
function hangarWest(torn) {
  const { wide: D, high: Hh, gate: G } = HANGAR,
    B = [];
  for (let y = 0; y < D; y += torn ? 0.8 : 2.75)
    for (let z = 0, dz = torn ? 0.9 : Hh / 4; z < Hh - 0.01; z += dz) {
      const dy = torn ? Math.min(0.8, D - y) : 2.75,
        hole = torn ? hangarHole(y + dy / 2) : 0;
      if (torn && z + dz * 0.5 < hole) continue;
      if (!torn && y + dy > G[0] && y < G[1] && z < G[2]) continue;
      const jag = torn && z < hole + 1.6 && hole ? hangarLuck((y * 9) | 0, (z * 7) | 0) * 0.5 : 0;
      B.push([-0.45 + jag * 0.5, 0.05, y, y + dy, z, Math.min(Hh, z + dz), torn && jag > 0.25 ? 15 : [14, 15, 14, 13][(hangarLuck((y / 2.75) | 0, (z / 3.3) | 0) * 4) | 0], "plate", torn ? 2 : 3.2]); // prettier-ignore
    }
  if (torn) return B;
  // round the gate: the panes over and beside it that the grid left out, a striped frame, a lamp, two fat pipes
  B.push([-0.45, 0.05, 8.25, G[0], 0, G[2], 15, "plate", 2], [-0.45, 0.05, G[1], 13.75, 0, G[2], 15, "plate", 2]);
  B.push([-0.45, 0.06, 8.25, 13.75, G[2], 6.5, 14, "win", 2.2]);
  B.push(
    [-0.5, 0.2, G[0] - 0.35, G[0], 0, G[2] + 0.35, 4, "hazard", 0.9],
    [-0.5, 0.2, G[1], G[1] + 0.35, 0, G[2] + 0.35, 4, "hazard", 0.9],
  );
  B.push([-0.5, 0.2, G[0], G[1], G[2], G[2] + 0.35, 4, "hazard", 0.9], [0.05, 0.22, 10.1, 10.9, G[2] + 0.5, G[2] + 0.7, 18]);
  for (const y of [3, 18.4]) B.push([0.05, 0.75, y, y + 0.7, 0, Hh, 13, "tank", 1.6], [0.05, 0.9, y - 0.1, y + 0.8, 3, 3.3, 15], [0.05, 0.9, y - 0.1, y + 0.8, 8, 8.3, 15]); // prettier-ignore
  return B;
}
YARD_KIT.hangarWest = () => hangarWest(false);
YARD_KIT.hangarGate = () => {
  const [a, b, z] = HANGAR.gate,
    B = [[-0.32, -0.16, a, b, 0, z, 14, "plate", 1.6], [-0.36, -0.12, a, b, 0, 0.3, 4, "hazard", 0.8]]; // prettier-ignore
  for (let k = 1; k < 5; k++) B.push([-0.38, -0.1, a, b, k * 0.8, k * 0.8 + 0.16, 13, "plate", 1.4]);
  B.push([-0.15, -0.12, a + 1.1, b - 1.1, 2.1, 2.7, 0]);
  return B;
};
// the roof's plates between the beams; torn: only what is left of them, and the beams that hang bare
function hangarRoof(torn) {
  const { long: L, wide: D, high: Hh } = HANGAR,
    B = [],
    n = torn ? 2 : 5;
  for (let x = 0; x < L; x += n)
    for (let y = 0; y < D; y += torn ? 2 : 5.5) {
      const dy = torn ? 2 : 5.5;
      if (torn && hangarOpenRoof(x + 1, y + 1)) continue;
      const c = [15, 14, 15, 0][(hangarLuck((x / 5) | 0, ((y / 5.5) | 0) + 20) * 4) | 0];
      B.push([x, x + n, y, Math.min(D, y + dy), Hh - 0.12, Hh + 0.25, c || 15, "plate", 3]);
    }
  return B;
}
YARD_KIT.hangarRoof = () => hangarRoof(false);
YARD_KIT.hangarRim = () => [...hangarWest(true), ...hangarRoof(true)];
// the crane over the hall: a lattice bridge on its two rails, a cab on it, two cables, and the container it has held for years
YARD_KIT.hangarCrane = () => [
  [8.3, 8.7, 1.2, 20.8, 10.1, 11, 4, "truss", 0.9],
  [9.9, 10.3, 1.2, 20.8, 10.1, 11, 4, "truss", 0.9],
  [8, 10.6, 1, 2, 10, 11.1, 15, "plate", 1.4],
  [8, 10.6, 20, 21, 10, 11.1, 15, "plate", 1.4],
  [8.2, 10.4, 15.4, 17.4, 10.9, 11.6, 14, "win", 1.6],
  [8.7, 9.9, 15.8, 17, 9.6, 10.2, 4, "hazard", 0.8],
  [8.96, 9.02, 16.2, 16.26, 7.2, 9.7, 0],
  [9.58, 9.64, 16.5, 16.56, 7.2, 9.7, 0],
  [8.4, 10.2, 16.1, 16.7, 7, 7.2, 4, "hazard", 0.7],
  [7.2, 11.4, 15.5, 17.3, 5.2, 7, 3, "rib", 1.6],
];
// their launch from outside, her nose to the east, her middle at 0: a fat patched boat 8 cells long on two cradles, glass in her brow, a tank on either
// side, two nozzles, and the hatch in her south side with its wheel and a lamp over it
YARD_KIT.launchboat = () => {
  const B = [
      [-3.4, 2.4, -1.25, 1.25, 0.75, 2.2, 14, "plate", 1.7],
      [-3, 2, -0.9, 0.9, 0.5, 0.75, 15, "plate", 1.4],
      [2.4, 3.5, -1, 1, 0.8, 2.05, 13, "plate", 1.4],
      [3.5, 4.1, -0.72, 0.72, 0.9, 1.6, 14, "plate", 1.2],
      [3.5, 3.54, -0.8, 0.8, 1.62, 2, 0],
      [3.54, 3.56, -0.7, -0.06, 1.66, 1.95, 20, "boat 1"],
      [3.54, 3.56, 0.06, 0.7, 1.66, 1.95, 20, "boat 1"],
      [-2.9, 1.2, -0.8, 0.8, 2.2, 2.5, 15, "plate", 1.4],
      [-1.2, 0.6, -0.5, 0.5, 2.5, 2.62, 3, "rib", 0.8],
      [-2.7, -2.5, -0.05, 0.05, 2.5, 3.7, 13],
      [-3.9, -3.4, -1, 1, 0.95, 2, 15, "plate", 1],
      [-1.6, -1.1, -1.27, 1.27, 0.74, 2.22, 3, "plate", 1.2],
      [1.7, 1.86, -1.27, 1.27, 0.74, 2.22, 4, "hazard", 0.5],
      // the hatch: its frame, the leaf, the wheel, a small lamp
      [-0.48, 0.48, 1.25, 1.31, 0.72, 2.0, 13, "plate", 0.8],
      [-0.38, 0.38, 1.31, 1.35, 0.8, 1.9, 15, "plate", 0.9],
      [-0.03, 0.03, 1.35, 1.42, 1.22, 1.58, 4],
      [-0.18, 0.18, 1.35, 1.42, 1.37, 1.43, 4],
      [-0.12, 0.12, 1.31, 1.4, 2.04, 2.12, 20, "boat 1"],
      [-0.5, 0.5, 1.3, 1.95, 0, 0.3, 14, "grate", 0.8],
    ],
    both = (x0, x1, y0, y1, z0, z1, c, look, sc) => B.push([x0, x1, y0, y1, z0, z1, c, look, sc], [x0, x1, -y1, -y0, z0, z1, c, look, sc]); // prettier-ignore
  both(-3.2, -0.7, 1.27, 1.75, 0.85, 1.45, 13, "tank", 0.8);
  both(-4.5, -3.9, 0.2, 0.85, 1.1, 1.75, 15, "tank", 0.6);
  both(-4.52, -4.5, 0.3, 0.75, 1.2, 1.65, 0);
  for (const x of [-2.4, 1.2]) {
    both(x - 0.2, x + 0.2, 0.5, 1.2, 0.09, 0.75, 15, "plate", 0.8);
    B.push([x - 0.14, x + 0.14, -0.5, 0.5, 0.09, 0.4, 13, "truss", 0.4]);
  }
  return B;
};
// what lies about once it is torn: the crane's bridge fallen across the hall, roof beams and plates hanging or down, the bent rails (each piece
// [its boxes, where, and how it is turned: yaw, pitch, roll])
HANGAR.fallen = [
  [[[-9.6, 9.6, -0.2, 0.2, -0.45, 0.45, 4, "truss", 0.9], [-9.6, 9.6, 1.4, 1.8, -0.45, 0.45, 4, "truss", 0.9], [-9.9, -9, -0.5, 2.1, -0.5, 0.6, 15, "plate", 1.4]], [9.3, 10.2, 4.5], [1.35, -0.42, 0.12]], // prettier-ignore
  [[[-2.1, 2.1, -0.9, 0.9, -0.9, 0.9, 3, "rib", 1.6]], [11.6, 17.4, 0.92], [0.5, 0, 0.13]],
  [[[-5.5, 5.5, -0.3, 0.3, -0.7, 0.7, 14, "truss", 1.4]], [21.5, 6.2, 3.7], [0.7, 0.62, 0.3]],
  [[[-1.5, 1.5, -1.1, 1.1, -0.06, 0.06, 15, "plate", 2]], [17.4, 7, 0.55], [0.4, 0.2, 0.5]],
  [[[-1.2, 1.2, -1.6, 1.6, -0.06, 0.06, 14, "plate", 2]], [23.8, 16.8, 11.4], [1, 0.9, 0.3]],
  [[[-1.6, 1.6, -0.9, 0.9, -0.06, 0.06, 13, "plate", 2]], [12.4, 9.6, 11.8], [2, -0.8, 0.5]],
  [[[-4, 4, -0.09, 0.09, -0.05, 0.05, 13, "plate", 1.4], [-4, 4, 2.1, 2.28, -0.05, 0.05, 13, "plate", 1.4]], [20, 9.8, 0.6], [0.16, 0.15, 0.24]], // prettier-ignore
  [[[-2.4, 2.4, -0.2, 0.2, -0.2, 0.2, 15, "plate", 1.2]], [1.3, 5.6, 6], [0.3, 0.5, 0]],
  [[[-1.8, 1.8, -0.8, 0.8, -0.05, 0.05, 14, "plate", 2]], [-0.7, 16.8, 2], [1.4, 0.2, 1.1]],
  [[[-1.4, 1.4, -1, 1, -0.05, 0.05, 15, "plate", 2]], [-0.9, 5.2, 3.4], [1.7, -0.3, 1.3]],
];
// those pieces as models of a yard, for a hall that stands at `at`
const hangarFallen = at =>
  HANGAR.fallen.map(([boxes, p, [yaw, pitch, roll]]) => ({ boxes, at: p.map((v, i) => v + at[i]), B: basis3(yaw, pitch, roll) }));
// the models of a hall that stands at `at`, each under the name of its part
function hangarYard(at) {
  const kit = (kit, part, more) => ({ kit, at, part, room: true, live: true, gain: 2, ...more });
  return [
    kit("hangar", "hall"),
    kit("hangarWest", "west"),
    kit("hangarGate", "gate", { move: { key: "hangar", by: [0, 0, 1.2], then: [0, 0, 4] } }),
    kit("hangarRoof", "roof"),
    kit("hangarCrane", "crane"),
    kit("launchboat", "boat", { at: [at[0] + HANGAR.boat[0], at[1] + HANGAR.boat[1], at[2]] }),
    kit("hangarRim", "rim"),
    ...hangarFallen(at).map(m => ({ ...m, part: "wreck", room: true, live: true, gain: 2 })),
  ];
}
// show the hall in one of its states (HANGAR.sets): what is not in it is left out of the picture
function hangarSet(state) {
  const on = HANGAR.sets[(HANGAR.now = state)];
  for (const m of LEVEL.yard.models) if (m.part) m.off = !on.includes(m.part);
}
// a place of the hall in the level's cells, and back
const hangarAt = ([x, y, z = 0]) => [x + LEVEL.hangar[0], y + LEVEL.hangar[1], z + (LEVEL.hangar[2] || 0)];
const inHangar = () => {
  if (!LEVEL.hangar) return false;
  const [x, y] = [P.x - LEVEL.hangar[0], P.y - LEVEL.hangar[1]];
  return x > 0 && x < HANGAR.long && y > 0 && y < HANGAR.wide;
};
// the same as a mark for the compass
const hangarSpot = at => {
  const [x, y] = hangarAt(at);
  return { x, y };
};
on("built", () => {
  if (!LEVEL.hangar) return;
  hangarSet(LEVEL.torn ? "torn" : "whole");
  YARD.pose.hangar = 0;
  HANGAR.hid = null;
});
// the gate goes up for you (and stays up while you or your people stand under it), and comes down again behind you; LEVEL.hangarShut holds it down
on("tick", d => {
  if (!LEVEL.hangar) return;
  // torn: the gate is gone, there is only the hole it hung in
  if (LEVEL.torn) {
    for (let k = HANGAR.gate[0]; k < HANGAR.gate[1]; k++) yardLeaf("hangar", [LEVEL.hangar[0] - 1, LEVEL.hangar[1] + k], 1);
    return;
  }
  const [ox, oy] = LEVEL.hangar,
    y = oy + (HANGAR.gate[0] + HANGAR.gate[1]) / 2,
    near = q => Math.hypot(q.x - ox, q.y - y) < HANGAR.near,
    was = YARD.pose.hangar || 0,
    to = !LEVEL.hangarShut && (near(P) || ENEMIES.some(e => !e.dead && near(e))) ? 1 : 0,
    u = clamp(was + Math.sign(to - was) * d.dt * 0.55, 0, 1);
  if (was === 0 && u > 0) sfx("hiss", 0.6, { pos: [ox, y] });
  if ((u === 1 && was < 1) || (u === 0 && was > 0)) sfx("clank", 0.7, { pos: [ox, y] });
  // while the gate is down nobody sees what stands behind it: it is left out of the picture
  const hid = openHid();
  if (hid !== HANGAR.hid) {
    HANGAR.hid = hid;
    for (const m of LEVEL.yard.models) if (["hall", "roof", "crane", "boat"].includes(m.part)) m.off = hid;
  }
  for (let k = HANGAR.gate[0]; k < HANGAR.gate[1]; k++) yardLeaf("hangar", [ox - 1, oy + k], u, 0.45);
});
// a wall cell with nothing in it: the hall's mouth in a level whose walls the engine draws. Its texels are all clear, on every storey
WTEX.Z = mk(() => 255, { wear: 0, grain: 0, flat: true, seed: 940 });
WTEX.Z.up = WTEX.Z;
WTEX.Z.open = true; // (nothing stands there at all: what is outside keeps its own depth, 13-walkview)

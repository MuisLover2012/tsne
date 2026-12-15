// ===== Level: the wear test, a short hall with every piece of the ship-in-disarray kit (js/04g-grime.js grime, broken lamps
// in js/04a-light.js, the broken props of js/04e-interior.js, the drip and short fx) to see them alone. `useLevel("wear-test")`
// Plan: a hall 14 x 3 cells running east from the spawn; the north wall has the leaks and damage, the south wall the wear,
// the floor its puddles and stains; five lamps overhead: fine, buzzing, dying, dead (hanging by one chain), flickering.
// South through the gap at x 7-8: a small Well (js/04h-wear.js): a plaza under a high roof, a gallery 1.5 up along its east
// side (unit fronts as its `faces`, worn rails along its edge), a stair of 0.25 steps up to it along the south wall, four
// piers (plain, rusted, dented, patched), dim lamps; the whole level has `wear` (base grime made from the map), and the
// hand grime here is on a face, a riser, a pier and the ceiling
// x:  0123456789012345
//  6  #......|....#     (| the gallery's edge at x 11: plaza x 1-10 at 0, gallery x 11-14 at 1.5)
// 15  #.SSSSSS....#     (the stair: x 5-10 rising 0.25 a cell to the gallery)
(() => {
  const PI = Math.PI,
    N = PI / 2, // a prop on the north wall faces south
    S = -PI / 2; // on the south wall, north
  const W = 16,
    H = 17,
    GAL = 1.5,
    FH = [];
  for (let y = 0; y < H; y++)
    FH.push(Array.from({ length: W }, (_, x) => (y < 6 || x < 5 ? 0 : x >= 11 ? GAL : y === 15 ? (x - 4) * 0.25 : 0)));
  const Wd = PI,
    T = 3 / 64,
    rail = (m, y) => ["wellRail" + m, 11 + T, y, Wd, 0]; // along the gallery's edge, facing the plaza
  addLevel({
    id: "wear-test",
    name: "Wear test",
    w: W,
    h: H,
    rects: [
      [1, 2, 14, 4],
      [7, 5, 8, 5],
      [1, 6, 14, 15],
    ],
    tiles: { I: [[3, 8]], Ir: [[3, 12]], Id: [[7, 9]], Ip: [[7, 12]] },
    faces: { uShutD: [[11, 8]], uLitD: [[11, 11]], uDebtW: [[11, 12]] },
    step: "S",
    floorh: FH,
    ceils: [[1, 2, 14, 5, 1.4]],
    wear: {
      level: 0.6,
      up: 0.15,
      seed: 3,
      ways: [
        [2, 3],
        [13, 3],
        [2, 13],
        [8, 7],
        [13, 14],
      ],
    }, // (ways: ends of walk lines)
    props: [
      ["pipeRag", 3, 2.08, N, 0.85],
      ["bucketLeak", 2.91, 2.3, 0],
      ["panelOpen", 7, 2.1, N],
      ["screenCracked", 12, 2.03, N, 0.55],
      ["fanStopped", 8.5, 4.96, S, 0.45],
      ["ductDent", 12, 4.9, S, 0.62],
      ["cableHang", 4.5, 4.95, S, 0.75],
      ["crateDump", 13.3, 2.5, N],
      ["tarp", 13.3, 4.35, S],
      ["trashPile", 1.5, 4.6, 0],
      ["lampHang", 11.5, 3.5, 0, 1.0],
      rail("Rust2", 7),
      rail("Dent1", 8.5),
      rail("Chain1", 9.5),
      rail("Tape1", 10.5),
      rail("Bent2", 12),
      rail("1", 13.5),
      rail("1", 14.5),
      ["pipeRag", 1.08, 10, 0, 1.6],
      ...[7, 10.5, 14].map(y => ["hoodLamp", 1.06, y, 0, 1.06]),
      ...[7, 13].map(y => ["hoodLamp", 14.94, y, PI, 1.06]), // a leaking pipe on the plaza's west wall: wear runs a stain down under it
    ],
    lamps: [
      { x: 2.5, y: 3.5, r: 3.4, i: 1.3 },
      { x: 5.5, y: 3.5, r: 3.4, i: 1.3, fl: "buzz" },
      { x: 8.5, y: 3.5, r: 3.4, i: 1.3, fl: "dying" },
      { x: 11.5, y: 3.5, r: 3.4, i: 1.3, dead: true, hang: true },
      { x: 13.5, y: 3.5, r: 3.4, i: 1.3, fl: "flicker" },
      // the small Well's lamps, as the Well's: brackets on the walls and piers, a cold fill from the roof; lit pools and dim
      // stretches, where the marks must still read
      ...[7, 10.5, 14].map(y => ({ x: 1.7, y, z: 1, r: 3.8, i: 2, c: [255, 172, 100], hang: true, cone: false })),
      ...[7, 13].map(y => ({ x: 13.6, y, z: 1, r: 3.8, i: 2, c: [255, 172, 100], hang: true, cone: false })),
      { x: 5.5, y: 10, z: 1, r: 3.4, i: 1.4, c: [255, 172, 100], hang: true, cone: false },
      { x: 8, y: 10.5, z: 3.1, r: 6, i: 0.9, c: [170, 195, 230], cone: false },
    ],
    grime: [
      { k: "stain", wall: [2, 2, "n"], u: 0.9, z: 0.82, h: 0.8 }, // under the leaking pipe
      { k: "rust", wall: [5, 2, "n"], u: 0.3, z: 0.6, s: 1.2 },
      { k: "scorch", wall: [7, 2, "n"], u: 0.35, z: 0.55 }, // the panel shorted out
      { k: "patch", wall: [9, 2, "n"], u: 0.5, z: 0.7, w: 0.5, h: 0.4 },
      { k: "crack", wall: [11, 2, "n"], u: 0.5, z: 0.6, tape: true },
      { k: "dirt", wall: [6, 4, "s"], u: 0.5, z: 0, w: 5 },
      { k: "stripe", wall: [11, 4, "s"], u: 0.5, z: 0.15, w: 3, worn: 0.6 },
      { k: "puddle", at: [5.5, 3.5], s: 1.3 },
      { k: "oil", at: [10.4, 3.1] },
      { k: "stain", at: [8.3, 3.6] },
      { k: "scorch", at: [7.1, 2.4], s: 0.8 },
      { k: "crack", at: [12.4, 3.2] },
      { k: "patch", at: [6.6, 2.9], c: 15 },
      { k: "stripe", at: [14.5, 3.5], w: 0.5, h: 3, worn: 0.5 },
      { k: "stain", wall: [10, 9, "e"], u: 0.5, z: 1.48, w: 0.4, h: 1.2 }, // a gallery's face: a long run-off from its lip
      { k: "crack", wall: [10, 14, "e"], u: 0.4, z: 0.8, tape: true },
      { k: "scorch", wall: [6, 15, "e"], u: 0.5, z: 0.05, s: 0.5 }, // a riser of the stair (z from the lower step's floor)
      { k: "rust", wall: [4, 12, "w"], u: 0.5, z: 0.6 }, // a pier's west face (the pier at 3, 12)
      { k: "stain", ceil: [5.5, 10.5], s: 1.4 }, // the roof: a leak's blotch, and rust round a joint
      { k: "rust", ceil: [9.5, 7.5], s: 1.2 },
    ],
    fx: [
      { k: "drip", x: 2.91, y: 2.3, z: 0.8, every: [0.9, 1.6] },
      { k: "short", x: 7, y: 2.2, z: 0.75, dir: [0, 1, 0.4], every: [1.5, 3.5] },
    ],
    setups: [{ name: "Wear test", foes: [] }],
    spawn: [1.5, 3.5, 0],
    walls: "well", // the Well's plate, to try its pieces on it
    ceil: 3.2,
    air: { fog: 0, dens: 0.08, fc: [26, 30, 42], hi: 0.14, hr: 0.25, lc: [255, 172, 100] }, // the Well's air and light
    amb: 2.2,
    gain: 3,
    litz: 4,
    fog: 0.035,
    warm: 0.35,
    warmHue: [1.42, 0.9, 0.5],
    ceilTex: "well",
    seed: 505,
    dress: 0,
    dust: 0,
  });
})();

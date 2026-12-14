// ===== Level: the wear test, a short hall with every piece of the ship-in-disarray kit (js/04g-grime.js grime, broken lamps
// in js/04a-light.js, the broken props of js/04e-interior.js, the drip and short fx) to see them alone. `useLevel("wear-test")`
// Plan: a hall 14 x 3 cells running east from the spawn; the north wall has the leaks and damage, the south wall the wear,
// the floor its puddles and stains; five lamps overhead: fine, buzzing, dying, dead (hanging by one chain), flickering
(() => {
  const PI = Math.PI,
    N = PI / 2, // a prop on the north wall faces south
    S = -PI / 2; // on the south wall, north
  addLevel({
    id: "wear-test",
    name: "Wear test",
    w: 16,
    h: 7,
    rects: [[1, 2, 14, 4]],
    props: [
      ["pipeRag", 3, 2.08, N, 0.85],
      ["bucketLeak", 3.1, 2.3, 0],
      ["panelOpen", 7, 2.1, N],
      ["screenCracked", 12, 2.03, N, 0.55],
      ["fanStopped", 8.5, 4.96, S, 0.45],
      ["ductDent", 12, 4.9, S, 0.62],
      ["cableHang", 4.5, 4.95, S, 0.75],
      ["crateDump", 13.3, 2.5, N],
      ["tarp", 13.3, 4.35, S],
      ["trashPile", 1.5, 4.6, 0],
      ["lampHang", 11.5, 3.5, 0, 1.0],
    ],
    lamps: [
      { x: 2.5, y: 3.5, r: 3.4, i: 1.3 },
      { x: 5.5, y: 3.5, r: 3.4, i: 1.3, fl: "buzz" },
      { x: 8.5, y: 3.5, r: 3.4, i: 1.3, fl: "dying" },
      { x: 11.5, y: 3.5, r: 3.4, i: 1.3, dead: true, hang: true },
      { x: 13.5, y: 3.5, r: 3.4, i: 1.3, fl: "flicker" },
    ],
    grime: [
      { k: "stain", wall: [3, 2, "n"], u: 0.55, z: 0.82, h: 0.8, c: 7 }, // under the leaking pipe
      { k: "rust", wall: [5, 2, "n"], u: 0.3, z: 0.6, s: 1.2 },
      { k: "scorch", wall: [7, 2, "n"], u: 0.35, z: 0.55 }, // the panel shorted out
      { k: "patch", wall: [9, 2, "n"], u: 0.5, z: 0.7, w: 0.5, h: 0.4, c: 7 },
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
    ],
    fx: [
      { k: "drip", x: 3.1, y: 2.3, z: 0.8, every: [0.9, 1.6] },
      { k: "short", x: 7, y: 2.2, z: 0.75, dir: [0, 1, 0.4], every: [1.5, 3.5] },
    ],
    setups: [{ name: "Wear test", foes: [] }],
    spawn: [1.5, 3.5, 0],
    walls: "berth",
    ceil: 1.4,
    air: { fog: 0.35, dens: 0.16, fc: [22, 28, 40], hi: 0.35, hr: 0.35 },
    amb: 1.0,
    gain: 3,
    warm: 0.4,
    seed: 505,
    dress: 0,
    dust: 0,
  });
})();

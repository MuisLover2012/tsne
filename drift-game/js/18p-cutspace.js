// ===== cutscenes in space: ships flying past the station, drawn like the spacewalk (17-eva) =====
// A scene with "place space" is drawn with the spacewalk's sky (stars and the sun) and the station's hull,
// seen from the scene's camera. Ships are cast like people (cast runner = ship runner at X Y Z) and move with
// "fly to X Y Z" (6 cells a second unless speed or over say otherwise; ease in/out/inout to speed up or slow down).
// They face where they fly and tip their nose up or down with the climb. Their engines glow, leave a fading trail and
// rumble as they pass the camera, higher coming in and lower going away.

// ship models: boxes in the ship's own frame (x forward, y to its left, z up, in cells), [x0, x1, y0, y1, z0, z1, colour,
// tag]; colours from 16 up glow. eng: where the engines' exhaust leaves, glow: its colour as rgb, for the bloom.
// anim: moving parts by tag (17a drawModel): a pivot p and axis ax, turned by an angle the flight code passes (key) or
// spinning on their own (spin, radians a second). A part tagged "blink" is a light that flashes
// a box and its mirror across the ship's middle (y to -y); a tag ending in L becomes R on the mirror
const mirror = bs =>
  bs.flatMap(b => [b, [b[0], b[1], -b[3], -b[2], b[4], b[5], b[6], b[7] && b[7].endsWith("L") ? b[7].slice(0, -1) + "R" : b[7]]]);
// an Unchained raider (v 0 or 1: no two match): a small arrowhead of scavenged plate, a red-lit canopy slit, stepped
// delta wings, one engine block, red marks daubed on; the second has a mismatched pale wing, a tank strapped under
// the other, twin engines and guns on the wing tips
const arrowhead = v => ({
  name: "Raider",
  glow: [255, 96, 70],
  eye: [0.8, 0, 0.38], // its red slit burns when it looks your way (17c raiderEye)
  eng: v
    ? [
        [-2.2, 0.22, 0],
        [-2.2, -0.22, 0],
      ]
    : [[-2.2, 0, 0]],
  guns: v
    ? [
        [1.15, 2.05, -0.1],
        [1.15, -2.05, -0.1],
      ]
    : [[2.5, 0, -0.28]],
  tips: [
    [-2.2, 2.5, 0],
    [-2.2, -2.5, 0],
  ],
  boxes: [
    [0.8, 2.3, -0.24, 0.24, -0.14, 0.16, 14],
    [2.3, 2.9, -0.1, 0.1, -0.08, 0.06, 15],
    [-1.7, 0.8, -0.5, 0.5, -0.24, 0.3, 15],
    [-1.5, 0.1, -0.2, 0.2, 0.3, 0.42, 14],
    [0.1, 0.8, -0.2, 0.2, 0.3, 0.44, 18],
    [-2.1, -1.6, -0.38, 0.38, -0.2, 0.22, 14],
    [-2.15, -2.1, -0.24, 0.24, -0.12, 0.14, 18],
    [1.4, 1.6, -0.25, 0.25, -0.15, 0.17, 2],
    ...mirror([
      [-1.8, -0.1, 0.5, 1.3, -0.07, 0.06, 14],
      [-0.4, 0.4, 0.5, 0.9, -0.05, 0.05, 14],
      [-2.0, -0.8, 1.3, 2.1, -0.06, 0.05, 15],
      [-2.2, -1.6, 2.1, 2.5, -0.05, 0.04, 14],
    ]),
    ...(v
      ? [
          [-1.9, -0.9, -2.0, -1.3, -0.08, 0.07, 13],
          [-1.2, 0.2, 0.85, 1.15, -0.3, -0.08, 8],
          [0, 1.15, 1.95, 2.15, -0.14, -0.06, 15],
          [0, 1.15, -2.15, -1.95, -0.14, -0.06, 15],
          [-1.2, -0.9, -0.52, 0.52, 0.3, 0.33, 2],
          [-2.2, -1.9, -2.5, -2.3, 0.04, 0.07, 2],
        ]
      : [
          [-1.5, -0.7, 0.7, 1.6, 0.06, 0.09, 2],
          [-2.2, -1.9, 2.3, 2.5, 0.04, 0.07, 2],
          [0.6, 2.5, -0.06, 0.06, -0.34, -0.22, 15],
        ]),
  ],
});
// the spacers' big ship, one step of its wedge: back (i 0) to nose (5), each 12 long, narrower and lower toward the
// nose; the back three are cut down to an open deck walled by bulwarks
const WEDGE = [
  [22, 5, -5],
  [19.5, 5, -4.6],
  [16.5, 4.5, -4],
  [13, 3.6, -3.2],
  [9, 2.6, -2.4],
  [5, 1.6, -1.4],
];
const wedgeSteps = () =>
  WEDGE.flatMap(([hw, top, bot], i) => {
    const x0 = -36 + i * 12,
      x1 = x0 + 12;
    if (i > 2) return [[x0, x1, -hw, hw, bot, top, 15]];
    return [
      [x0, x1, -hw, hw, bot, 1.5, 15],
      [x0, x1, 2.5 - hw, hw - 2.5, 1.5, 1.6, 14],
      ...mirror([
        [x0, x1, hw - 2.5, hw, 1.5, top + 0.8, 14],
        [x0 + 2, x0 + 2.8, hw - 2.7, hw - 2.5, 2.9, 3.5, 20],
        [x0 + 8, x0 + 8.8, hw - 2.7, hw - 2.5, 2.9, 3.5, 20],
      ]),
    ];
  });
// what makes a huge hull look built and patched and not a plain block: raised plates, long pipes, ducts and short
// rows of lit ports scattered over the faces of a hull box by fixed luck. box: [x0, x1, y0, y1, z0, z1]; n: pieces a
// face; faces: which sides get them (t top, b bottom, l left +y, r right -y, f front +x); sc: how big the pieces are
function hullDetail([x0, x1, y0, y1, z0, z1], seed, n, faces = "tblrf", sc = 1) {
  const out = [],
    L = (i, k) => hsh(seed * 31 + i, k, 7),
    PLATE = [15, 15, 14, 14, 0, 8, 13];
  [...faces].forEach((f, fi) => {
    // the face's two axes (u along it, v across) and the way out of it (w)
    const side = f === "l" || f === "r",
      front = f === "f",
      U = front ? [y0, y1] : [x0, x1],
      V = side || front ? [z0, z1] : [y0, y1],
      w0 = f === "t" ? z1 : f === "b" ? z0 : f === "l" ? y1 : f === "r" ? y0 : x1,
      sg = f === "b" || f === "r" ? -1 : 1,
      put = (u0, u1, v0, v1, h, c, tag) => {
        const a = Math.min(w0, w0 + sg * h),
          b = Math.max(w0, w0 + sg * h),
          bx = front ? [a, b, u0, u1, v0, v1] : side ? [u0, u1, a, b, v0, v1] : [u0, u1, v0, v1, a, b];
        out.push(tag ? [...bx, c, tag] : [...bx, c]);
      };
    for (let i = 0; i < n; i++) {
      const k = fi * 1000 + i,
        u = U[0] + L(k, 1) * (U[1] - U[0]),
        v = V[0] + L(k, 2) * (V[1] - V[0]),
        kind = L(k, 3),
        fitU = (a, len) => [Math.max(U[0], a), Math.min(U[1], a + len)],
        fitV = (a, len) => [Math.max(V[0], a), Math.min(V[1], a + len)];
      if (kind < 0.55) {
        // a plate, some thick as a housing
        const [a, b] = fitU(u, (3 + L(k, 4) * 11) * sc),
          [c, d] = fitV(v, (1.5 + L(k, 5) * 6) * sc);
        put(a, b, c, d, (0.15 + L(k, 6) ** 2 * 1.3) * sc, PLATE[(L(k, 7) * PLATE.length) | 0]);
      } else if (kind < 0.75) {
        // a pipe or a duct, running the long way, with a collar or two
        const [a, b] = fitU(u, (10 + L(k, 4) * 30) * sc),
          [c, d] = fitV(v, (0.25 + L(k, 5) * 0.5) * sc);
        put(a, b, c, d, 0.45 * sc, L(k, 6) < 0.3 ? 2 : 14);
        put(a + (b - a) * 0.3, a + (b - a) * 0.3 + 0.6 * sc, c - 0.15 * sc, d + 0.15 * sc, 0.6 * sc, 0);
      } else if (kind < 0.93) {
        // a short row of ports, most of them lit
        const m = 3 + ((L(k, 4) * 6) | 0),
          c = L(k, 5) < 0.7 ? 20 : 27;
        for (let j = 0; j < m; j++)
          if (L(k, 10 + j) < 0.7) {
            const [a, b] = fitU(u + j * 1.5 * sc, 0.8 * sc),
              [c0, d] = fitV(v, 0.5 * sc);
            if (b > a && d > c0) put(a, b, c0, d, 0.06, c);
          }
      } else {
        // a mast or a fin standing off the hull, a light at its tip
        const h = (3 + L(k, 4) * 7) * sc;
        put(u, u + 0.4 * sc, v, v + 0.4 * sc, h, 14);
        put(u, u + 0.4 * sc, v, v + 0.4 * sc, h + 0.4 * sc, L(k, 5) < 0.5 ? 18 : 19, "blink");
      }
    }
  });
  return out;
}
// a runner parked on a pad in a dock bay (a few boxes: hull, canopy, wings, fin), nose out (+x), at x y on a floor at z
const parkedRunner = (x, y, z, c = 13) => [
  [x - 2.4, x + 1.2, y - 0.5, y + 0.5, z + 0.3, z + 0.95, c],
  [x + 1.2, x + 2.8, y - 0.3, y + 0.3, z + 0.4, z + 0.8, 14],
  [x + 0.5, x + 1.5, y - 0.28, y + 0.28, z + 0.95, z + 1.12, 26],
  [x - 2, x - 0.2, y - 2.2, y + 2.2, z + 0.5, z + 0.62, 14],
  [x - 2.4, x - 1.4, y - 0.05, y + 0.05, z + 0.95, z + 1.7, 14],
  [x - 2.7, x - 2.4, y - 0.3, y + 0.3, z + 0.4, z + 0.85, 15],
  [x - 0.2, x + 0.1, y - 0.08, y + 0.08, z, z + 0.3, 0],
  [x - 1.6, x - 1.4, y - 1.2, y - 1.05, z, z + 0.5, 0],
  [x - 1.6, x - 1.4, y + 1.05, y + 1.2, z, z + 0.5, 0],
];
// Runner Seven's years on the lanes, as thin plates just proud of her hull (SHIPS.runner): patch plates newer (13) and
// older (15) than the plating, dark rust runs (1), soot (0) behind the drives, round the guns and under the canopy, and
// the orange band worn through; not mirrored, so she's worn unevenly
const RUNNER_WEAR = [
  [-1.2, -0.7, -0.5, -0.2, 0.32, 0.335, 13], // on her back
  [-0.2, 0.4, 0.15, 0.5, 0.32, 0.335, 15],
  [-2.55, -2.05, 0.1, 0.48, 0.32, 0.335, 15],
  [-2.45, -2.4, 0.15, 0.45, 0.335, 0.34, 1], // a weld seam gone to rust
  [0.25, 0.55, -0.52, -0.33, 0.32, 0.335, 0],
  [1.3, 1.9, -0.38, -0.1, 0.24, 0.255, 15],
  [-0.4, 0.3, 0.55, 0.565, -0.3, -0.1, 15], // her flanks
  [0.5, 0.9, 0.55, 0.565, 0.0, 0.25, 13],
  [-2.5, -2.25, 0.55, 0.565, -0.36, 0.05, 1],
  [-0.9, -0.75, 0.55, 0.565, -0.34, 0.2, 1],
  [0.1, 0.7, -0.565, -0.55, -0.32, -0.05, 15],
  [-2.55, -2.1, -0.565, -0.55, -0.1, 0.25, 13],
  [-0.6, -0.45, -0.565, -0.55, -0.36, 0.25, 1],
  [1.3, 1.8, 0.42, 0.435, -0.26, 0.0, 15],
  [1.6, 2.2, -0.435, -0.42, -0.2, 0.1, 0],
  [-0.3, 0.2, 0.55, 0.57, -0.06, 0.09, 15], // the band worn through
  [-1.7, -1.4, -0.57, -0.55, -0.06, 0.09, 15],
  [-1.0, 0.2, -0.4, 0.1, -0.395, -0.38, 15], // her belly
  [-2.4, -1.6, -0.2, 0.35, -0.395, -0.38, 0],
  [-2.6, -2.3, -0.3, 0.3, 0.48, 0.495, 0], // soot over the tail drive
  [-1.9, -1.3, 1.3, 1.7, 0.03, 0.045, 15], // the wings
  [-2.2, -1.8, 2.0, 2.4, 0.02, 0.035, 15],
  [-1.6, -1.1, -1.75, -1.3, 0.03, 0.045, 13],
  [-2.3, -2.0, -2.45, -2.05, 0.02, 0.035, 0],
  [1.0, 1.8, 0.98, 1.17, -0.255, -0.24, 0], // soot round the guns
  [1.0, 1.8, -1.17, -0.98, -0.255, -0.24, 0],
  [-3, -2.7, 0.85, 1.55, 0.22, 0.235, 0, "pod"], // and behind the drives
  [-3, -2.7, -1.55, -0.85, 0.22, 0.235, 0, "pod"],
  [-2.4, -2.3, 1.55, 1.565, -0.3, 0.1, 1, "pod"],
  [-2.2, -1.6, -1.565, -1.55, -0.2, 0.15, 13, "pod"],
];
const SHIPS = {
  runner: {
    name: "Runner",
    glow: [120, 220, 255],
    eng: [
      [-3.15, -1.2, -0.08],
      [-3.15, 1.2, -0.08],
      [-2.8, 0, -0.04],
    ],
    // the engine pods swing on their pylons: down when you pull up, forward when you brake
    anim: { pod: { p: [-1.7, 0, -0.08], ax: [0, 1, 0], key: "pod" } },
    // for cutscene fights (18s): its guns' muzzles, the wing tips that streak at speed, and the parts a shot can take
    // out (the boxes near "at", with that tag if one is given, and the engines they carry)
    guns: [
      [1.85, 1.075, -0.165],
      [1.85, -1.075, -0.165],
    ],
    tips: [
      [-1.1, 2.6, -0.02],
      [-1.1, -2.6, -0.02],
    ],
    spots: {
      engineL: { at: [-1.9, 1.2, -0.08], r: 1.4, tag: "pod", eng: [1] },
      engineR: { at: [-1.9, -1.2, -0.08], r: 1.4, tag: "pod", eng: [0] },
      engineT: { at: [-2.7, 0, -0.04], r: 0.3, eng: [2] },
      gunL: { at: [0.6, 1.08, -0.16], r: 1.25 },
      gunR: { at: [0.6, -1.08, -0.16], r: 1.25 },
    },
    // a courier's runner: a slim hull stepping down to a needle nose, an orange band, a blue-lit canopy, swept wings with
    // gun pods under them, two engine pods on pylons and a third engine in the tail, a tall dorsal fin. She's old and
    // dingy: dull slate plating gone dark, plates patched over with newer and older steel, rust runs, soot behind the
    // drives and round the guns, the band worn through in places (RUNNER_WEAR)
    boxes: [
      [-2.6, 1, -0.55, 0.55, -0.38, 0.32, 14],
      [1, 2.4, -0.42, 0.42, -0.3, 0.24, 14],
      [2.4, 3.3, -0.24, 0.24, -0.2, 0.12, 15],
      [3.3, 3.55, -0.06, 0.06, -0.1, -0.02, 15],
      [0.6, 1.9, -0.3, 0.3, 0.32, 0.54, 26],
      [0.55, 0.66, -0.32, 0.32, 0.3, 0.57, 15],
      [1.22, 1.3, -0.32, 0.32, 0.3, 0.57, 15],
      [-2.3, 0.55, -0.3, 0.3, 0.32, 0.48, 14],
      [-1.8, 0.8, -0.3, 0.3, -0.5, -0.38, 15],
      [-2.75, -2.6, -0.3, 0.3, -0.25, 0.18, 27],
      [-2.5, -1.3, -0.05, 0.05, 0.48, 1.15, 14],
      [-1.55, -1.35, -0.06, 0.06, 1.1, 1.2, 19, "blink"],
      [0, 0.05, 0.12, 0.17, 0.5, 0.95, 15],
      ...mirror([
        [-2.4, 0.9, 0.55, 0.57, -0.05, 0.08, 3],
        [-1.9, 0.3, 0.55, 1.2, -0.1, 0.04, 14],
        [-2.15, -0.35, 1.2, 1.9, -0.08, 0.03, 14],
        [-2.4, -1, 1.9, 2.55, -0.06, 0.02, 14],
        [-1.4, -0.9, 1.2, 2.3, 0.03, 0.05, 3],
        [-0.6, 1, 0.95, 1.2, -0.25, -0.08, 15],
        [1, 1.8, 1.03, 1.12, -0.2, -0.13, 14],
        [-2.2, -1.6, 0.3, 0.5, 0.32, 0.42, 15],
        [-2.2, -1.2, 0.55, 0.85, -0.12, -0.02, 15],
        [-3, -0.8, 0.85, 1.55, -0.38, 0.22, 15, "pod"],
        [-0.8, -0.62, 0.92, 1.48, -0.32, 0.16, 0, "pod"],
        [-2.9, -2.6, 0.82, 1.58, -0.41, 0.25, 14, "pod"],
        [-2.1, -1.5, 0.83, 1.57, 0.22, 0.26, 3, "pod"],
        [-3.12, -3, 0.95, 1.45, -0.3, 0.14, 27, "pod"],
      ]),
      [-1.2, -1, 2.55, 2.62, -0.06, 0.04, 18, "blink"],
      [-1.2, -1, -2.62, -2.55, -0.06, 0.04, 22, "blink"],
      [-2.05, -1.35, -0.585, -0.55, -0.3, 0.26, 4], // the side hatch out to a spacewalk: a yellow frame, the door, its lamp
      [-1.95, -1.45, -0.6, -0.57, -0.22, 0.18, 14],
      [-1.75, -1.65, -0.6, -0.55, 0.27, 0.31, 21],
      ...RUNNER_WEAR,
      // the big patches and the pale 7, the same as on her near model (content/ships/runner-near.js)
      [-1.04, -0.35, -0.52, -0.32, 0.32, 0.34, 13],
      [-0.67, -0.03, -0.25, 0.25, 0.48, 0.495, 7],
      [-2.08, -1.68, -0.24, 0.11, 0.48, 0.495, 12],
      [-2.32, -1.55, -2.48, -1.95, 0.02, 0.045, 4],
      [-2.27, -1.41, 1.96, 2.5, 0.02, 0.045, 9],
      [-1.15, -0.4, 0.67, 1.15, 0.04, 0.06, 2],
      [-2.62, -2.6, 0.33, 0.52, -0.03, 0.23, 2],
      [-2.59, -1.41, -1.63, -1.15, 0.26, 0.275, 0, "pod"],
      [-1.64, -1.47, -1.59, -1.19, 0.275, 0.29, 12, "pod"],
      [-2.05, -1.64, -1.45, -1.33, 0.275, 0.29, 12, "pod"],
      [-2.48, -2.05, -1.56, -1.44, 0.275, 0.29, 12, "pod"],
      [-2.61, -2.08, 1.12, 1.57, 0.26, 0.275, 7, "pod"],
    ],
  },
  dart: {
    name: "Dart",
    glow: [255, 220, 90],
    eng: [[-1.5, 0, 0]],
    // a swarm interceptor: a needle body no bigger than your cockpit, yellow delta wings with lit tips, one engine
    boxes: [
      [-1.2, 1.4, -0.25, 0.25, -0.2, 0.2, 14],
      [1.4, 2, -0.12, 0.12, -0.1, 0.1, 4],
      [0.3, 1, -0.12, 0.12, 0.2, 0.3, 27],
      [-1.4, -1.2, -0.18, 0.18, -0.15, 0.15, 20],
      ...mirror([
        [-1, 0.4, 0.25, 1.3, -0.05, 0.05, 4],
        [-0.9, 0.2, 1.3, 1.38, -0.06, 0.06, 20],
      ]),
    ],
  },
  lancer: {
    name: "Lancer",
    glow: [120, 230, 255],
    eng: [[-3.7, 0, 0]],
    // a sniper: a long teal spine carrying a rail gun longer than the ship, ringed with coils that glow before it fires
    boxes: [
      [-3.5, 3, -0.3, 0.3, -0.3, 0.3, 7],
      [-2.5, 0.5, -0.45, 0.45, -0.2, 0.45, 8],
      [-0.8, 0, -0.2, 0.2, 0.45, 0.6, 27],
      [3, 6, -0.12, 0.12, -0.12, 0.12, 15],
      [6, 6.3, -0.15, 0.15, -0.15, 0.15, 27],
      [1.2, 1.5, -0.4, 0.4, -0.4, 0.4, 11],
      [2.4, 2.7, -0.35, 0.35, -0.35, 0.35, 11],
      [3.8, 4, -0.25, 0.25, -0.25, 0.25, 27],
      [-3.7, -3.5, -0.25, 0.25, -0.25, 0.25, 27],
      ...mirror([
        [-3, -1.4, 0.3, 1.6, -0.04, 0.04, 7],
        [-2.6, -1.6, 1.6, 1.7, -0.06, 0.06, 27],
      ]),
    ],
  },
  hornet: {
    name: "Hornet",
    glow: [150, 255, 120],
    eng: [
      [-2.2, 0.5, 0],
      [-2.2, -0.5, 0],
    ],
    // a mine-layer: a fat green body banded in yellow, a glowing eye, two belly pods that spit mines and flak
    boxes: [
      [-2, 2, -1, 1, -0.8, 0.8, 6],
      [-0.5, 0.5, -1.02, 1.02, -0.82, 0.82, 4],
      [2, 2.3, -0.5, 0.5, -0.2, 0.2, 21],
      [-1.4, 1, -0.6, 0.6, 0.8, 1.1, 15],
      ...mirror([
        [-1.6, 1.2, 1, 1.6, -0.6, 0.2, 15],
        [-1.8, -1.6, 1.05, 1.55, -0.55, 0.15, 21],
        [1.2, 1.4, 1.1, 1.5, -0.5, 0.1, 4],
      ]),
    ],
  },
  warden: {
    name: "Warden",
    glow: [255, 90, 80],
    plume: 2.5,
    eng: [
      [-8.6, -1, 0],
      [-8.6, 1, 0],
      [-8.6, 0, 0.8],
    ],
    // its dorsal battery swings round to follow you
    anim: { turret: { p: [0, 0, 1.8], ax: [0, 0, 1], key: "turret" } },
    // a raider frigate: a long grey hull with a heavy prow, red armour bands, a tall bridge with a lit window, side
    // sponsons with gun ports, a dorsal battery, a wall of engines
    boxes: [
      [-8, 6, -2, 2, -1.5, 1.5, 14],
      [6, 9, -1.2, 1.2, -0.9, 0.9, 15],
      [9, 9.4, -0.5, 0.5, -0.4, 0.4, 18],
      [-6, 4, -2.05, 2.05, -0.6, -0.3, 2],
      [-6, 4, -2.05, 2.05, 0.6, 0.9, 2],
      [-5, -1, -1, 1, 1.5, 2.6, 13],
      [-1.2, -0.95, -0.8, 0.8, 1.9, 2.3, 18],
      [-8.4, -8, -1.5, 1.5, -1, 1, 18],
      [-1, 1, -0.8, 0.8, 1.5, 2.1, 15, "turret"],
      [1, 3.5, -0.45, -0.25, 1.7, 1.9, 15, "turret"],
      [1, 3.5, 0.25, 0.45, 1.7, 1.9, 15, "turret"],
      ...mirror([
        [-6, 2, 2, 3.4, -0.8, 0.8, 15],
        [2, 2.4, 2.3, 3.2, -0.4, 0.4, 18],
        [-1, -0.6, 3.4, 3.45, -0.3, 0.3, 18],
        [-4, -3.6, 3.4, 3.45, -0.3, 0.3, 18],
        [-7.5, -6, 2.2, 3, -0.6, 0.6, 18],
      ]),
    ],
  },
  hauler: {
    name: "Hauler",
    glow: [255, 190, 110],
    plume: 3, // how big its exhaust is next to a runner's
    eng: [[-18.3, 0, 0]],
    // a long-haul freighter: a spine stacked with containers, a bridge at the bow, one big engine block
    boxes: [
      [-15, 12, -0.8, 0.8, -0.8, 0.8, 14],
      ...Array.from({ length: 8 }, (_, i) => [
        -12 + i * 3.3,
        -9.2 + i * 3.3,
        0.9,
        2.3,
        -1.2,
        1.2,
        [15, 13, 3, 15, 7, 13, 15, 3][i],
      ]),
      ...Array.from({ length: 8 }, (_, i) => [
        -12 + i * 3.3,
        -9.2 + i * 3.3,
        -2.3,
        -0.9,
        -1.2,
        1.2,
        [13, 15, 15, 7, 13, 3, 15, 13][i],
      ]),
      [12, 16, -1.6, 1.6, -1.2, 2.2, 13],
      [15.2, 16.05, -1.3, 1.3, 1.2, 1.7, 20],
      [-18, -15, -1.7, 1.7, -1.7, 1.7, 15],
      [-18.2, -18, -1.2, 1.2, -1.2, 1.2, 19],
      [12.5, 13, -0.1, 0.1, 2.2, 4, 14],
      [12.6, 12.9, -0.12, 0.12, 4, 4.25, 18],
    ],
  },
  cutter: {
    name: "Cutter",
    glow: [255, 90, 80],
    eye: [2, 0, 0.42],
    eng: [
      [-3.3, -0.3, 0],
      [-3.3, 0.3, 0],
    ],
    // its blade wings fold up when it runs or breaks off, and lie flat when it comes at you
    anim: { bladeL: { p: [0, 0.6, 0], ax: [1, 0, 0], key: "blade" }, bladeR: { p: [0, -0.6, 0], ax: [-1, 0, 0], key: "blade" } },
    // a raider's cutter: a dark spine under red armour, a wedge nose between two mandible prongs (its guns, lit at the
    // tips), forward-swept blade wings with glowing edges, a slit of red cockpit, a heavy engine block
    boxes: [
      [-3, 2.2, -0.6, 0.6, -0.35, 0.35, 15],
      [-2.4, 1.6, -0.5, 0.5, 0.35, 0.5, 2],
      [-2, 1.2, -0.45, 0.45, -0.5, -0.35, 1],
      [2.2, 3.4, -0.4, 0.4, -0.25, 0.25, 15],
      [3.4, 4.2, -0.2, 0.2, -0.15, 0.12, 14],
      [1, 2, -0.3, 0.3, 0.35, 0.45, 18],
      [-3.2, -2, -0.7, 0.7, -0.45, 0.45, 14],
      [-0.6, 0.4, -0.05, 0.05, 0.5, 0.95, 2],
      ...mirror([
        [2, 4.4, 0.45, 0.6, -0.12, 0.05, 14],
        [4.2, 4.5, 0.47, 0.58, -0.1, 0.03, 18],
        [-2.5, 1.8, 0.6, 0.62, -0.1, 0, 18],
        [-3.3, -3.2, 0.1, 0.5, -0.3, 0.3, 18],
        [-2.6, -0.2, 0.6, 1.4, -0.08, 0.08, 2, "bladeL"],
        [-1.6, 0.8, 1.4, 2.2, -0.07, 0.07, 2, "bladeL"],
        [-0.6, 1.8, 2.2, 2.9, -0.06, 0.06, 15, "bladeL"],
        [1.5, 1.85, 2.25, 2.85, -0.07, 0.07, 18, "bladeL"],
        [-0.4, 0.4, 2.7, 2.85, -0.6, 0.06, 14, "bladeL"],
      ]),
    ],
  },
  reaver: {
    name: "Reaver",
    glow: [255, 120, 70],
    eye: [3.7, 0, 0.71],
    plume: 1.5,
    eng: [
      [-4.75, 0, 0],
      [-4.5, -1.5, -0.2],
      [-4.5, 1.5, -0.2],
    ],
    // a radar dish that never stops turning, and a gun turret on its back that swings to follow you
    anim: { dish: { p: [-2.6, 0, 1.2], ax: [0, 0, 1], spin: 1.6 }, turret: { p: [0.8, 0, 0.75], ax: [0, 0, 1], key: "turret" } },
    // a raid leader's gunship: a heavy armoured hull half again a cutter's size, plated in red and rust, a bridge with a
    // wide red window, side sponsons with their own engines, a dorsal turret with twin barrels, a turning dish
    boxes: [
      [-4.4, 3.2, -0.95, 0.95, -0.55, 0.55, 15],
      [-3.8, 2.6, -0.8, 0.8, 0.55, 0.75, 2],
      [3.2, 4.8, -0.65, 0.65, -0.4, 0.35, 14],
      [4.8, 5.6, -0.3, 0.3, -0.25, 0.15, 15],
      [2.2, 3.6, -0.6, 0.6, 0.55, 0.9, 15],
      [3.6, 3.66, -0.5, 0.5, 0.6, 0.82, 18],
      [-3.2, 2.4, -0.7, 0.7, -0.75, -0.55, 1],
      [-4.7, -4.4, -0.5, 0.5, -0.35, 0.35, 18],
      [-2.7, -2.5, -0.06, 0.06, 0.75, 1.2, 14],
      [-3.3, -1.9, -0.7, 0.7, 1.15, 1.25, 13, "dish"],
      [-2.7, -2.5, -0.7, 0.7, 1.25, 1.5, 14, "dish"],
      [-1.95, -1.85, -0.08, 0.08, 1.25, 1.35, 19, "dish"],
      [0.2, 1.4, -0.45, 0.45, 0.75, 1.1, 14, "turret"],
      [1.4, 3.4, 0.12, 0.22, 0.85, 0.95, 15, "turret"],
      [1.4, 3.4, -0.22, -0.12, 0.85, 0.95, 15, "turret"],
      [3.35, 3.45, -0.24, 0.24, 0.84, 0.96, 18, "turret"],
      [-1, 0, -0.06, 0.06, -1.3, -0.75, 19, "blink"],
      ...mirror([
        [-4.2, 0.6, 0.95, 1.9, -0.45, 0.3, 14],
        [-4.4, -3.4, 1.05, 1.95, -0.5, 0.35, 15],
        [-4.5, -4.4, 1.2, 1.8, -0.4, 0.2, 18],
        [0.6, 1.6, 1.05, 1.7, -0.35, 0.2, 2],
        [-3.6, 2.4, 0.95, 0.97, -0.05, 0.08, 18],
        [-1.4, 0.4, 1.9, 3.2, -0.08, 0.06, 15],
        [-1, 0.2, 3.2, 3.5, -0.4, 0.1, 2],
        [0.2, 0.3, 3.3, 3.45, -0.1, 0, 18, "blink"],
        [3.4, 5.2, 0.62, 0.72, -0.2, -0.1, 14],
      ]),
    ],
  },
  raider: arrowhead(0),
  raider2: arrowhead(1),
  spacer: {
    name: "Spacer ship",
    glow: [255, 110, 60],
    plume: 4,
    eng: [
      [-38.8, 0, 0],
      [-38.4, 13, 0],
      [-38.4, -13, 0],
    ],
    guns: [
      [11, 9, 4.2],
      [11, -9, 4.2],
    ],
    // lit ports down both flanks (most dark, in runs) and pins at its ends, drawn like a hull's (18r drawLights)
    lights: WEDGE.flatMap(([hw, top, bot], i) =>
      [-1, 1].flatMap(sg =>
        Array.from({ length: 10 }, (_, k) => [
          -35 + i * 12 + k * 1.2,
          sg * (hw + 0.05),
          (top + bot) * 0.3,
          (i * 7 + k) % 5 < 3 ? 19 : 0,
        ]),
      ),
    ).filter(l => l[3]),
    nav: [
      [41.2, 0, 0, 18, 0.1],
      [-30, 22.4, 0.3, 18, 0.5],
      [-30, -22.4, 0.3, 18, 0.9],
    ],
    // the spacers' big ship: a heavy, dark wedge of old plate seventy cells long, stepping down to its nose; its back
    // half is a great open deck between bulwarks lit by amber lamps, with crates, a crane and red deck stripes, under a
    // bridge tower with a red window slit; flak turrets forward, three dull engines, red Unchained slashes on the flanks
    boxes: [
      ...wedgeSteps(),
      [36, 41, -2, 2, -0.8, 0.8, 15],
      [40.6, 41.1, -0.2, 0.2, -0.2, 0.2, 18, "blink"],
      [-34, 10, -2, 2, -5.6, -3, 0],
      [-36, -29, -9, 9, 1.5, 11, 15],
      [-35, -30, -6, 6, 11, 12.5, 14],
      [-29.1, -28.9, -7, 7, 8, 9, 18],
      [-29, -28.1, -1.1, 1.1, 6, 7.3, 14], // the gun under the slit: its mount and two barrels
      [-28.1, -26.3, -0.6, -0.25, 6.5, 6.85, 15],
      [-28.1, -26.3, 0.25, 0.6, 6.5, 6.85, 15],
      [-33, -32.4, -0.3, 0.3, 12.5, 17, 14],
      [-32.9, -32.5, -0.25, 0.25, 17, 17.5, 18, "blink"],
      [-26, -25.5, -12, 12, 1.6, 1.66, 2],
      [-14, -13.5, -10, 10, 1.6, 1.66, 2],
      [-20, -16, -6, -2, 1.6, 4, 13],
      [-12, -9, 3, 8, 1.6, 3.5, 14],
      [-24, -21, 4, 7, 1.6, 3, 8],
      [-6, -5, 10, 11, 1.6, 9, 14],
      [-14, -5, 10.2, 10.8, 8.4, 9, 14],
      [-13.6, -13.2, 10.35, 10.65, 5, 8.4, 15],
      [-11, -3, 16.5, 16.62, -0.5, 1.2, 2],
      [4, 11, -13.12, -13, -1.5, 0.6, 2],
      [-30, -22, -20, -12, -5.1, -5, 8],
      [14, 20, -6, 2, 2.6, 2.7, 14],
      [2, 9, 4, 10, 3.6, 3.7, 0],
      [-38.5, -36, -4, 4, -3, 3, 15],
      [-38.7, -38.5, -3, 3, -2, 2, 19],
      ...[-28, -22, -16, -10].map(x => [x, x + 1, -0.5, 0.5, -5.7, -5.6, 19]),
      ...WEDGE.flatMap(([hw, top, bot], i) =>
        hullDetail(
          [-36 + i * 12, -24 + i * 12, -hw, hw, bot, i > 2 ? top : 1.5],
          40 + i,
          i > 2 ? 9 : 7,
          i > 2 ? "tblr" : "blr",
          0.55,
        ),
      ),
      ...mirror([
        [-38, -36, 10, 16, -2.5, 2.5, 15],
        [-38.2, -38, 11, 15, -1.6, 1.6, 19],
        [-31, -29, 21.8, 22.2, 0, 0.6, 18, "blink"],
        [4, 7, 8, 10, 3.6, 4.8, 14],
        [7, 11, 8.8, 9.2, 4, 4.4, 15],
      ]),
    ],
  },
  deckship: {
    name: "Runners' deck",
    glow: [255, 180, 110],
    eng: [],
    tile: 5, // plates twice a runner's size: it's huge
    // the runners' deck: the bow of a huge old hull, its dock mouth a lit bay you can fly a runner out of, guide lamps
    // down the bay floor, hazard stripes round the mouth, the long window of the runners' bar above it, ribs, patches,
    // radiator fins and masts with blinking tips
    boxes: [
      [-170, -36, -34, 34, -18, 18, 15],
      [-36, 0, -34, 34, 6, 18, 15],
      [-36, 0, -34, 34, -18, -6, 15],
      [-60, -2, -26, 26, 18, 24, 14],
      [-2.1, -2, -20, 20, 20, 22.5, 20],
      [-36.1, -35.9, -6, -5, -5, 3, 19],
      [-36.1, -35.9, 5, 6, -5, 3, 19],
      [-36.1, -35.9, -6, 6, 3, 3.6, 19],
      [-30, -20, 5, 9, -6, -3, 13],
      [-25, -24, 8.9, 9.05, -5.2, -4.4, 20],
      [-150, -110, -0.6, 0.6, 18, 52, 15],
      [-90, -89, -0.5, 0.5, 24, 44, 14],
      [-89.9, -89.1, -0.4, 0.4, 44, 44.8, 18, "blink"],
      [-120, -80, -36, -30, -20, -18, 8],
      [-70, -50, 20, 34, 18, 18.2, 13],
      ...Array.from({ length: 9 }, (_, i) => [-160 + i * 14, -158.6 + i * 14, -34.5, 34.5, -18.5, 18.5, 14]),
      ...Array.from({ length: 9 }, (_, i) => [-34 + i * 4, -33.4 + i * 4, -0.4, 0.4, 5.6, 6, 20]),
      ...Array.from({ length: 10 }, (_, i) => [0, 0.3, -10 + i * 2, -9 + i * 2, 6, 6.6, i % 2 ? 15 : 3]),
      ...Array.from({ length: 10 }, (_, i) => [0, 0.3, -10 + i * 2, -9 + i * 2, -6.6, -6, i % 2 ? 3 : 15]),
      ...Array.from({ length: 5 }, (_, i) => [-31 + i * 7, -30.4 + i * 7, -0.35, 0.35, 3, 6, 14]),
      ...mirror([
        ...Array.from({ length: 9 }, (_, i) => [-34 + i * 4, -33.5 + i * 4, 6.4, 7, -6, -5.85, 20, "blink"]),
        ...Array.from({ length: 14 }, (_, i) => [-150 + i * 9, -148.6 + i * 9, 34, 34.1, 8, 8.8, i % 3 ? 19 : 15]),
        ...Array.from({ length: 11 }, (_, i) => [-140 + i * 10, -139 + i * 10, 34, 34.1, -4, -3.3, i % 4 ? 20 : 15]),
        [0, 0.3, 9.4, 10, -6.6, 6.6, 3],
        [0.3, 0.4, 9.5, 9.9, 5.4, 5.9, 18, "blink"],
        [-140, -100, 34, 80, -0.6, 0.6, 15],
        [-139, -101, 79.8, 80.2, -0.2, 0.2, 18, "blink"],
        [-6, -2, 26, 34, 18, 30, 14],
      ]),
      // plate, pipes and ports over the bow and the flanks; the superstructure
      ...hullDetail([-36, 0, -34, 34, 6, 18], 1, 26, "f", 0.8),
      ...hullDetail([-36, 0, -34, 34, -18, -6], 2, 26, "f", 0.8),
      ...hullDetail([-170, 0, -34, 34, -18, 18], 3, 70, "lr", 1.2),
      ...hullDetail([-170, -60, -34, 34, -18, 18], 4, 40, "t", 1.4),
      ...hullDetail([-170, 0, -34, 34, -18, 18], 5, 50, "b", 1.4),
      ...hullDetail([-60, -2, -26, 26, 18, 24], 6, 30, "tlrf", 0.9),
      // inside the bay: pads with parked runners, crates, gantries overhead, strip lights, the control room's window,
      // side galleries with lit doors, pillars
      ...[
        [-27, -24, 13],
        [-16, -25, 14],
        [-28, -13, 14],
        [-8, 14, 13],
        [-20, 21, 13],
        [-29, 27, 14],
        [-9, 26, 14],
      ].flatMap(([x, y, c]) => [
        ...parkedRunner(x, y, -6, c),
        [x - 3.4, x + 3.6, y - 3, y + 3, -6, -5.94, 0],
        [x - 3.4, x + 3.6, y - 3.1, y - 2.9, -6, -5.9, 3],
        [x - 3.4, x + 3.6, y + 2.9, y + 3.1, -6, -5.9, 3],
        [x + 3.6, x + 3.9, y - 0.2, y + 0.2, -6, -5.8, 20, "blink"],
      ]),
      ...Array.from({ length: 12 }, (_, i) => {
        const x = -34 + hsh(i, 3, 9) * 30,
          y = (i % 2 ? 1 : -1) * (15 + hsh(i, 4, 9) * 17),
          w = 0.6 + hsh(i, 5, 9) * 0.9;
        return [x, x + w * 1.4, y, y + w, -6, -6 + w, [3, 14, 8, 13][i % 4]];
      }),
      ...[-30, -18, -6].flatMap(x => [
        [x, x + 0.8, -34, 34, 5, 6, 14],
        [x + 0.2, x + 0.6, -30, 30, 4.85, 5, 20],
        [x + 0.1, x + 0.7, -12 + x, -10.6 + x, 2.6, 5, 15],
        [x - 0.4, x + 1.2, -12.4 + x, -10.2 + x, 2, 2.6, 4],
      ]),
      [-36, -35.8, -30, 30, 1.2, 3.4, 20],
      ...Array.from({ length: 13 }, (_, i) => [-35.9, -35.7, -30 + i * 5, -29.6 + i * 5, 1, 3.6, 15]),
      [-35.9, -34.6, -34, 34, 0.4, 1, 14],
      ...mirror([
        [-36, 0, 33, 34, -2.2, -1.9, 14],
        [-36, 0, 32.9, 33, -1.9, -1.2, 15],
        ...Array.from({ length: 8 }, (_, i) => [-34 + i * 4.4, -33 + i * 4.4, 33.8, 34, -1.9, -0.1, i % 3 ? 20 : 26]),
        ...Array.from({ length: 5 }, (_, i) => [-35 + i * 8, -34 + i * 8, 32.6, 34, -6, 6, 15]),
        ...Array.from({ length: 6 }, (_, i) => [-33 + i * 6, -30 + i * 6, 33.5, 34, 3, 3.3, 14]),
        [-36, 0, 30, 30.5, 5.4, 6, 2],
      ]),
    ],
  },
};
// how a ship sits (its heading, the tip of its nose up or down, its roll) as a basis (17a)
const shipBasis = s => basis3(s.fa, s.pitch || 0, s.roll || 0);
// a point of a ship's frame (or a direction, with move false) in the world, for the ship as it is now (s)
function shipPoint(s, v, move = true) {
  return toWorld(move ? [s.x, s.y, s.z || 0] : [0, 0, 0], shipBasis(s), v);
}
// draw one ship: its plates lit like the hull (or by the Concord's glow), shot-out parts burnt or gone and its lights
// dying once it's dead (18s), a hull's windows and pin lights (18r), and a fading trail from each engine still burning
function drawShip(sc, a, s) {
  const M = a.look,
    t = CUT.t,
    p = [s.x, s.y, s.z || 0],
    B = shipBasis(s),
    halos = [];
  M.rad = M.rad || Math.max(...M.boxes.flatMap(b => [b[0], b[1], b[2], b[3], b[4], b[5]].map(Math.abs))) * 1.8;
  if (inView(p, M.rad)) {
    drawModel(M, p, B, { light: cutLight(sc), time: t, phase: a.id.length * 1.7, ...shipLooks(sc, a.id, t) });
    drawLights(M, p, B, Math.hypot(p[0] - EC.x, p[1] - EC.y, p[2] - EC.z), t, halos);
  }
  speedTrails(sc, a, t);
  // the exhaust (17a plumeLook, 05c-fx): a cutscene is drawn from its clock, so the plume is rebuilt each frame from
  // where the ship was: gas that left each nozzle at an earlier moment, at the ship's speed then plus the exhaust's
  // own, aged by how long ago it left. Moments sit on a fixed grid of times, each with its own fixed luck, so it stays still
  const K = jetKind(M.glow),
    o = plumeLook(M, CUT_PLUME.burn, CUT_PLUME.share),
    step = 1 / o.rate,
    t0 = Math.floor(t / step);
  M.eng.forEach((e, j) => {
    const now = evaProj(...shipPoint(s, e)),
      pw = enginePower(sc, a.id, j, t);
    if (now && pw > 0.02)
      halos.push({
        x: now[0],
        y: now[1],
        z: 0,
        r: Math.min(40, (2.2 * RS * EC.fv) / H / now[2]) * 6 * (0.5 + pw / 2),
        i: 1.2 * pw,
        c: M.glow,
      });
  });
  for (let k = 0; k * step < o.life * 1.25; k++) {
    const tk = (t0 - k) * step,
      age = t - tk;
    if (tk < 0) break;
    const st = shipAt(sc, a.id, tk),
      pr = shipAt(sc, a.id, Math.max(0, tk - 0.02)),
      v = [(st.x - pr.x) / 0.02, (st.y - pr.y) / 0.02, ((st.z || 0) - (pr.z || 0)) / 0.02],
      back = shipPoint(st, [-1, 0, 0], false);
    M.eng.forEach((e, j) => {
      const luck = i => {
          const x = Math.sin((t0 - k) * 12.9898 + j * 78.233 + i * 37.719) * 43758.5453;
          return x - Math.floor(x);
        },
        life = o.life * (0.75 + luck(0) * 0.5),
        pw = enginePower(sc, a.id, j, tk);
      if (age >= life || pw <= 0.02) return;
      const sp = o.speed * (0.85 + luck(1) * 0.3) * (0.4 + 0.6 * pw),
        d = [0, 1, 2].map(i => (back[i] + (luck(i + 2) * 2 - 1) * o.spread) * sp + v[i]),
        q = shipPoint(st, e);
      fxAt(K, q[0] + d[0] * age, q[1] + d[1] * age, q[2] + d[2] * age, age, life, o.size, o.bright * pw);
    });
  }
  return halos;
}
// thin lines streaming off a fast ship's wing tips (its tips in SHIPS), fading along the way it came: the storyboard's
// speed lines
function speedTrails(sc, a, t) {
  const M = a.look;
  if (!M.tips) return;
  const v = shipVel(sc, a.id, t),
    sp = Math.hypot(...v);
  if (sp < CUT_PLUME.trail) return;
  const al = Math.min(1, (sp - CUT_PLUME.trail) / 20) * 0.5;
  for (const tip of M.tips) {
    let last = null;
    for (let k = 0; k <= 10; k++) {
      const u = t - k * 0.035,
        q = u >= 0 ? evaProj(...shipPoint(shipAt(sc, a.id, u), tip)) : null;
      if (q && last) fxLine(last[0], last[1], q[0], q[1], q[2], 200, 220, 240, al * (1 - k / 10));
      last = q;
    }
  }
}
// how hard ships burn in cutscenes (0..1, as 17a PLUME), and the share of a live plume's particles they're built from
const CUT_PLUME = { burn: 0.75, share: 0.35, trail: 24 }; // trail: how fast a ship flies before its tips streak
// the frame of a scene in space: the camera from the script, the sky, the station, the ships, the bloom
function cutRenderSpace() {
  const sc = CUT.sc,
    c = camAt(sc, CUT.t),
    pitch = Math.atan(c.sl),
    cy = Math.cos(c.a),
    sy = Math.sin(c.a),
    cp = Math.cos(pitch),
    sp = Math.sin(pitch);
  if (!EVA_BOXES.length) buildStation();
  Object.assign(EC, {
    x: c.x,
    y: c.y,
    z: c.h,
    f: [cp * cy, cp * sy, sp],
    r: [-sy, cy, 0],
    u: [-sp * cy, -sp * sy, cp],
    fv: H * 1.05 * c.zm,
  });
  const t = CUT.t,
    world = sc.fleet || sc.concord,
    sky = world ? [] : drawSky();
  fxClear(); // the ships' plumes and the fight's sparks and smoke are built fresh for this moment
  const halos = world ? drawFleet(sc, t) : sky;
  if (!sc.hide.station && !world) drawHull();
  for (const id of sc.order) {
    const a = sc.actors[id],
      s = shipAt(sc, id, t);
    if (a.ship && s.vis) halos.push(...drawShip(sc, a, s));
  }
  halos.push(...drawFight(sc, t));
  fxDraw(evaProj, EC.fv);
  drawFightLines(sc, t);
  halos.push(...drawBolts(sc, t));
  if (sc.fleet) cutMotes(sc, t);
  POST.fog = 0;
  POST.refl = false;
  POST.bloom = 1.3;
  POST.tint = null;
  POST.halos = halos;
  cutOverlay();
}

// ---- sound out here ----
// a ship's engine: a low detuned rumble and a rush of air (games' licence: space is silent), louder as it nears the
// camera, panned with it, pitched up coming in and down going away
function cutEngine(sc, C, id, master, room, base, from) {
  const t0 = Math.max(from, 0),
    end = base + sc.dur + 0.5,
    g = C.createGain(),
    pan = C.createStereoPanner(),
    lp = C.createBiquadFilter(),
    bp = C.createBiquadFilter(),
    nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
    nd = nb.getChannelData(0),
    src = C.createBufferSource(),
    ng = C.createGain(),
    oscs = [44, 44.7, 88.3].map(f => {
      const o = C.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = f;
      o.connect(lp);
      o.start(base + t0);
      o.stop(end);
      return [o, f];
    });
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  src.buffer = nb;
  src.loop = true;
  lp.type = "lowpass";
  lp.frequency.value = 320;
  bp.type = "bandpass";
  bp.Q.value = 0.8;
  ng.gain.value = 0.5;
  src.connect(bp);
  bp.connect(ng);
  ng.connect(g);
  lp.connect(g);
  g.connect(pan);
  pan.connect(master);
  g.connect(room.in);
  src.start(base + t0);
  src.stop(end);
  g.gain.setValueAtTime(0.0001, base + t0);
  const where = t => {
    const s = shipAt(sc, id, t),
      c = camAt(sc, t);
    return { s, d: Math.hypot(s.x - c.x, s.y - c.y, s.z - c.h), p: cutPlace(sc, t, s.x, s.y, s.z) };
  };
  for (let t = t0; t <= sc.dur; t += 0.05) {
    const w = where(t),
      w2 = where(t + 0.05),
      vr = (w2.d - w.d) / 0.05, // cells a second away from the camera
      shift = 1 - clamp(vr * 0.012, -0.25, 0.25),
      v = w.s.vis ? clamp(8 / (w.d + 4), 0, 1) ** 1.6 * 0.5 * shipPower(sc, id, t) : 0,
      at = base + t;
    g.gain.linearRampToValueAtTime(Math.max(0.0001, v), at);
    pan.pan.linearRampToValueAtTime(w.p.pan, at);
    for (const [o, f] of oscs) o.frequency.linearRampToValueAtTime(f * shift, at);
    bp.frequency.linearRampToValueAtTime(700 * shift, at);
  }
}
// space itself: a deep, slow drone and the faint hiss of the suit's radio
function cutSpaceAmbience(C, master, s0, end) {
  const bed = C.createGain();
  bed.gain.setValueAtTime(0.0001, s0);
  bed.gain.exponentialRampToValueAtTime(0.5, s0 + 1.5);
  bed.connect(master);
  for (const [f, v] of [
    [33, 0.05],
    [41.2, 0.025],
    [66.3, 0.01],
  ]) {
    const o = C.createOscillator(),
      gn = C.createGain();
    o.frequency.value = f;
    gn.gain.value = v;
    o.connect(gn);
    gn.connect(bed);
    o.start(s0);
    o.stop(end);
  }
  const nb = C.createBuffer(1, C.sampleRate * 2, C.sampleRate),
    nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const src = C.createBufferSource(),
    hp = C.createBiquadFilter(),
    hg = C.createGain();
  src.buffer = nb;
  src.loop = true;
  hp.type = "highpass";
  hp.frequency.value = 3500;
  hg.gain.value = 0.008;
  src.connect(hp);
  hp.connect(hg);
  hg.connect(bed);
  src.start(s0);
  src.stop(end);
}
